// Faux dépôt de données pour les tests : tout se passe sur cet ordinateur, avec des personnes INVENTÉES.
// Ne jamais mettre ici un vrai nom, un vrai jeton ou un extrait du vrai dépôt de données : ce dépôt est public.
// Imite la partie de l'API GitHub dont l'appli se sert (liste, lecture, écriture avec « sha », suppression).
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { chromium } = require('playwright');

// MV_RACINE permet de tester une autre version de l'appli (ex. une ancienne, sortie de l'historique)
const RACINE = path.resolve(process.env.MV_RACINE || path.join(__dirname, '..'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.pdf': 'application/pdf' };
const MAINTENANT = '2027-01-02T10:00:00+01:00'; // un samedi, au lendemain de la relève du vendredi 1er janvier
const JETON = 'jeton-invente', CODE = 'essai-01';
const ACTIVATION = { o: 'centre-essai', r: 'donnees-essai', t: JETON, b: 'main' };
const lien = (c = ACTIVATION) => '#activer=' + Buffer.from(JSON.stringify(c)).toString('base64url');
const sha = b => crypto.createHash('sha1').update(b).digest('hex');
const empreinte = (pin, sel = '00112233445566778899aabbccddeeff') => 'v2$' + sel + '$' + crypto.pbkdf2Sync(pin, Buffer.from(sel, 'hex'), 200000, 32, 'sha256').toString('hex');
const CODE_EMPREINTE = empreinte(CODE);

// Réglages inventés : trois engins (un VSAV, un CCF, un groupe électrogène), deux pompiers
function reglages() {
  return {
    centre: 'Centre Essai', releve: 19, releveJour: 5, fin: 7, cycle: { ref: '2026-11-06T19:00', garde: 4, nb: 4 },
    gardes: [1, 2, 3, 4].map(n => ({ chef: 'Chef Garde' + n, adjoint: 'Adjoint Garde' + n })), pin: CODE_EMPREINTE, personnage: '', qrAnciens: {},
    pompiers: [{ nom: 'Exemple Zoé', grade: 'SGT', fdf: 'FDF 1', comp: ['COD 1'] }, { nom: 'Modèle Léo', grade: 'CAP', fdf: '', comp: [] }],
    vehicules: [
      { id: 'vsav-001', nom: 'VSAV 001', type: 'VSAV', plaque: 'AA-001-AA', niveaux: ['gasoil', 'adblue'], compteur: 'km', heures: false, actif: true },
      { id: 'ccf-002', nom: 'CCF 002', type: 'CCF', plaque: 'AA-002-AA', niveaux: ['gasoil', 'eau'], compteur: 'km', heures: true, actif: true },
      { id: 'groupe-003', nom: 'Groupe 003', type: 'GE', plaque: '', niveaux: ['carburant'], compteur: 'h', heures: false, actif: true }
    ]
  };
}
const NOMS = { 'vsav-001': 'VSAV 001', 'ccf-002': 'CCF 002', 'groupe-003': 'Groupe 003' };
// une montée déjà enregistrée ; quand = « AAAAMMJJ-HHMMSS » (heure de Paris, hiver)
function montee(quand, vid, km, plus = {}) {
  const q = quand.match(/\d\d/g), iso = new Date(`${q[0]}${q[1]}-${q[2]}-${q[3]}T${q[4]}:${q[5]}:${q[6]}+01:00`).toISOString();
  return [`controles/${quand.slice(0, 4)}/${quand.slice(4, 6)}/${quand}_${vid}_ok_${km}_modele-leo.json`, Object.assign({
    v: 1, vehicule: { id: vid, nom: NOMS[vid], type: 'VSAV', plaque: '' }, date: iso, auteur: { nom: 'Modèle Léo', equipe: '2', grade: 'CAP', fdf: '', comp: [] },
    compteur: { unite: 'km', valeur: km, heuresPompe: null, lu: false, photo: null }, niveaux: { gasoil: 5 }, plein: {}, essais: {}, armement: { fait: false }, soucis: [],
    defautsCrees: [], regles: [], defautsRestants: 0, observation: '', statut: 'ok', rapide: false, photos: []
  }, plus)];
}
function defaut(quand, vid, grav, titre) {
  const id = `${vid}_${quand}_1_${grav}`;
  return [`anomalies/ouvertes/${id}.json`, { v: 1, id, vehicule: { id: vid, nom: NOMS[vid] }, date: '2026-12-30T10:00:00.000Z', auteur: { nom: 'Modèle Léo', equipe: '2' }, titre, detail: '', gravite: grav, origine: 'signalement', photos: [], statut: 'ouvert' }];
}

class FauxGitHub {
  constructor() {
    this.fichiers = new Map(); this.mails = []; this.journal = [];
    this.panne = false;     // true : plus de réseau
    this.refus = false;     // true : jeton expiré
    this.muet = false;      // true : le réseau accepte la demande mais ne répond jamais
    this.avant = null;      // (méthode, chemin) => réponse imposée { status } ou attente (promesse)
    this.poser('config.json', reglages());
    this.poser(...montee('20261226-090000', 'vsav-001', 41000)); this.poser(...montee('20261219-090000', 'ccf-002', 15000));
  }
  poser(p, obj) { const b = Buffer.from(JSON.stringify(obj)); this.fichiers.set(p, { b, s: sha(b) }); return p; }
  lire(p) { const f = this.fichiers.get(p); return f ? JSON.parse(f.b) : null; }
  liste(debut) { return [...this.fichiers.keys()].filter(p => p.startsWith(debut)).sort(); }
  async repondre(methode, url, entetes, corps) {
    const u = new URL(url), base = `/repos/${ACTIVATION.o}/${ACTIVATION.r}`, non = status => ({ status, json: { message: 'refusé' } });
    if (this.refus || entetes.authorization !== 'Bearer ' + JETON) return non(401);
    if (!u.pathname.startsWith(base)) return non(404);
    const r = u.pathname.slice(base.length); this.journal.push(methode + ' ' + decodeURIComponent(r));
    if (this.avant) { const x = await this.avant(methode, decodeURIComponent(r)); if (x) return x; }
    if (r === '') return { status: 200, json: { default_branch: 'main', permissions: { push: true } } };
    if (r.startsWith('/git/trees/')) return { status: 200, json: { tree: [...this.fichiers].map(([p, f]) => ({ path: p, type: 'blob', sha: f.s })) } };
    const p = decodeURIComponent(r.replace(/^\/contents\//, '')), f = this.fichiers.get(p), q = corps ? JSON.parse(corps) : {};
    if (methode === 'GET') return !f ? non(404) : /raw/.test(entetes.accept) ? { status: 200, brut: f.b } : { status: 200, json: { sha: f.s, content: f.b.toString('base64') } };
    if (f && !q.sha) return non(422);
    if (f && q.sha !== f.s) return non(409);
    if (methode === 'DELETE') { if (!f) return non(404); this.fichiers.delete(p); return { status: 200, json: {} }; }
    const b = Buffer.from(q.content, 'base64'); this.fichiers.set(p, { b, s: sha(b) });
    return { status: f ? 200 : 201, json: { content: { sha: sha(b) } } };
  }
}

function servirFichiers() {
  const etat = { panne: 0 }; // panne = code d'erreur renvoyé par le site lui-même
  const s = http.createServer((q, r) => {
    if (etat.panne) { r.writeHead(etat.panne, { 'content-type': 'text/html' }); return r.end('<h1>Site en panne</h1>'); }
    const f = path.join(RACINE, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(RACINE + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok({ etat, url: 'http://localhost:' + s.address().port + '/', fermer: () => { s.closeAllConnections(); return new Promise(f => s.close(f)); } })));
}

// Navigateur incapable de joindre autre chose que cet ordinateur : même en cas d'erreur dans un test,
// le vrai dépôt de données et les vrais e-mails ne peuvent pas être touchés.
const ouvrirNavigateur = () => chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost'] });

// Un « téléphone » : ses propres données locales, gardées tant qu'il n'est pas fermé
async function telephone(navigateur, github, { copieAppli = false } = {}) {
  const ctx = await navigateur.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR', timezoneId: 'Europe/Paris', reducedMotion: 'reduce', acceptDownloads: true, serviceWorkers: copieAppli ? 'allow' : 'block' });
  ctx.setDefaultTimeout(8000);
  const a = { ctx, erreurs: [], dialogues: [], reponse: true };
  await ctx.route(u => u.hostname !== 'localhost', async r => {
    const q = r.request(), u = new URL(q.url()), cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };
    if (!['api.github.com', 'api.emailjs.com'].includes(u.hostname) || github.panne) return r.abort().catch(() => {});
    if (github.muet) return; // la demande reste sans réponse
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors }).catch(() => {});
    if (u.hostname === 'api.emailjs.com') {
      const x = github.avantMail && await github.avantMail(); if (x) return r.fulfill({ status: x, headers: cors }).catch(() => {});
      github.mails.push(JSON.parse(q.postData()).template_params); return r.fulfill({ status: 200, headers: cors, body: 'OK' }).catch(() => {});
    }
    const x = await github.repondre(q.method(), q.url(), q.headers(), q.postData());
    await r.fulfill({ status: x.status, headers: cors, ...(x.brut ? { body: x.brut, contentType: 'application/octet-stream' } : { body: JSON.stringify(x.json), contentType: 'application/json' }) }).catch(() => {});
  });
  await ctx.clock.install({ time: new Date(MAINTENANT) });
  a.ouvrir = async url => {
    const page = await ctx.newPage();
    page.on('pageerror', e => a.erreurs.push(e.message));
    page.on('dialog', d => { a.dialogues.push(d.message()); a.reponse ? d.accept() : d.dismiss(); });
    await page.goto(url, { waitUntil: 'load' });
    return page;
  };
  a.fermer = () => ctx.close();
  return a;
}

module.exports = { FauxGitHub, reglages, montee, defaut, servirFichiers, ouvrirNavigateur, telephone, lien, ACTIVATION, JETON, CODE };
