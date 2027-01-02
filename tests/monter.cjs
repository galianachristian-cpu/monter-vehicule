// Vérifie Montée en véhicule comme le ferait un pompier ou le responsable, dans un vrai navigateur, avec un faux
// dépôt de données et des personnes inventées (voir faux-github.cjs). Le vrai dépôt n'est jamais contacté.
// Lancer : node tests/monter.cjs          (tout)
//          node tests/monter.cjs réseau   (seulement les essais dont le titre contient ce mot)
const fs = require('fs'), path = require('path');
const F = require('./faux-github.cjs');
const essais = [], essai = (titre, f, options) => essais.push({ titre, f, options });
const verifier = (ok, message) => { if (!ok) throw new Error(message); };
const contient = (texte, attendu, ou) => verifier(texte.includes(attendu), `« ${attendu} » introuvable ${ou || ''} : ${texte.replace(/\s+/g, ' ').slice(0, 300)}`);

let navigateur, site;
const ZOE = 'Exemple Zoé';
const appli = page => page.innerText('#app');
const feuille = page => page.innerText('#layer');
const agir = (page, act, plus = '') => page.click(`[data-act="${act}"]${plus}`);
const aller = async (page, vue) => { await agir(page, 'nav', `[data-v="${vue}"]`); return appli(page); };
const cassé = t => /undefined|NaN|\[object Object\]|Invalid Date/.test(t);
const auRepos = page => page.waitForFunction(() => !S.syncing && !S.flushing);
// attend que tout soit envoyé au dépôt de données
const envoye = page => page.waitForFunction(() => !S.syncing && !S.flushing && !S.outbox.length && S.online);

async function seNommer(page, nom = ZOE) { await auRepos(page); await page.fill('#lg-nom', nom); await agir(page, 'lgeq', '[data-e="2"]'); await agir(page, 'login'); await page.waitForSelector('nav.nav'); }
// téléphone tout neuf : lien d'activation du responsable, puis le nom
async function relier(a, nom) { const page = await a.ouvrir(site.url + F.lien()); await seNommer(page, nom); await envoye(page); return page; }
async function rouvrir(a, page) { await page.close(); const p = await a.ouvrir(site.url); return p; }
async function responsable(page, code = F.CODE) { await aller(page, 'reglages'); await agir(page, 'adminAsk'); await page.fill('#pin', code); await agir(page, 'adminOk'); await page.waitForFunction(() => S.admin); }
async function commencer(page, vid, mode) { await aller(page, 'home'); await agir(page, 'veh', `[data-id="${vid}"]`); await agir(page, 'start', `[data-id="${vid}"]`); await agir(page, 'startMode', `[data-m="${mode}"]`); }
const etape = page => page.innerText('.wz-top .st');
async function rapide(page, vid, km, niveaux) {
  await commencer(page, vid, 'rapide'); if (/connus/.test(await etape(page))) await agir(page, 'wNext');
  await page.fill('#in-km', String(km)); await agir(page, 'wNext');
  for (const [k, n] of Object.entries(niveaux)) await agir(page, 'lvl', `[data-k="${k}"][data-n="${n}"]`);
  await agir(page, 'wNext'); await agir(page, 'wSend'); await page.waitForSelector('.done');
}
async function signaler(page, vid, titre, grav = 'mineur') {
  await aller(page, 'defauts'); await agir(page, 'anoNew'); await page.selectOption('#an-v', vid); await page.fill('#an-t', titre); await agir(page, 'anGrav', `[data-g="${grav}"]`); await agir(page, 'anSend');
}
// petite photo inventée, passée par le vrai bouton « appareil photo »
const PHOTO = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFUlEQVR4nGP8z8Dwn4GBgYEJRIAxAB8FAgFq9Q5FAAAAAElFTkSuQmCC', 'base64');
async function photographier(page, act, plus) { const [c] = await Promise.all([page.waitForEvent('filechooser'), agir(page, act, plus)]); await c.setFiles({ name: 'essai.png', mimeType: 'image/png', buffer: PHOTO }); }

/* ───────── Ouverture ───────── */
essai('ouverture : téléphone neuf, lien d’activation, puis accueil', async ({ a }) => {
  const page = await relier(a), t = await appli(page);
  for (const x of ['VSAV 001', 'CCF 002', 'Groupe 003', 'Chef Garde4', '41 000'.replace(' ', '\u202f')]) contient(t, x, 'sur l’accueil');
  verifier(!cassé(t), 'texte cassé sur l’accueil'); verifier(!page.url().includes('activer'), 'le jeton reste dans l’adresse');
});
essai('ouverture : téléphone qui a déjà servi', async ({ a }) => {
  let page = await relier(a); page = await rouvrir(a, page); await envoye(page); contient(await appli(page), 'VSAV 001', 'à la deuxième ouverture');
});
essai('ouverture : réglages et montées d’une ancienne version', async ({ a, g }) => {
  // avant la v28 : pas de gardes, pompiers en simple liste de noms, pas de niveaux ni d'essais dans les montées, brouillon sans gravités d'armement
  const c = F.reglages(); delete c.gardes; delete c.cycle; delete c.fin; delete c.qrAnciens; c.pompiers = ['Exemple Zoé', 'Modèle Léo']; g.poser('config.json', c);
  const [p, j] = F.montee('20261227-090000', 'vsav-001', 41100); for (const k of ['niveaux', 'plein', 'essais', 'armement', 'soucis', 'photos', 'regles']) delete j[k]; g.poser(p, j);
  const vide = await a.ouvrir(site.url + 'manifest.webmanifest');
  await vide.evaluate(([cfg, t0]) => { localStorage.setItem('mv.cfg', JSON.stringify(cfg)); localStorage.setItem('mv.user', '{"nom":"Exemple Zoé","equipe":"2"}');
    localStorage.setItem('mv.draft', JSON.stringify({ vid: 'vsav-001', t0, step: 1, km: '41200', hp: '', lu: false, photoCpt: null, niv: {}, plein: {}, ess: {}, arm: { on: null, it: {}, notes: {}, open: 0 }, sou: [], obs: '', anc: {} })); }, [F.ACTIVATION, Date.parse('2027-01-02T09:00:00+01:00')]);
  await vide.close(); const page = await a.ouvrir(site.url); await envoye(page); contient(await appli(page), 'Montée en cours : VSAV 001', 'brouillon');
  await aller(page, 'historique'); await agir(page, 'ctrl', `[data-p="${p}"]`); await page.waitForSelector('#layer h3:has-text("VSAV 001")'); verifier(!cassé(await feuille(page)), 'fiche cassée'); await agir(page, 'close', '.btn');
  await aller(page, 'home'); await agir(page, 'start', '[data-id="vsav-001"]'); for (let i = 0; i < 3; i++) await agir(page, 'wNext'); contient(await etape(page), 'Armement', 'après reprise');
});
essai('ouverture : mémoire du téléphone abîmée, l’appli s’ouvre quand même', async ({ a }) => {
  const cles = ['mv.conf', 'mv.tree', 'mv.files', 'mv.outbox', 'mv.drafts', 'mv.draft', 'mv.evdraft', 'mv.pinfail', 'mv.mailq', 'mv.bibFav', 'mv.bibRecent', 'mv.bibOff', 'mv.theme', 'mv.lastNom']; const pannes = [];
  for (const [nom, v] of [['coupée', '{"a":[1'], ['null', 'null'], ['autre forme', '"x"']]) for (const k of nom === 'coupée' ? ['toutes'] : cles) {
    const vide = await a.ouvrir(site.url + 'manifest.webmanifest');
    await vide.evaluate(([cfg, k, v, cles]) => { localStorage.clear(); for (const c of k === 'toutes' ? cles : [k]) localStorage.setItem(c, v); localStorage.setItem('mv.cfg', JSON.stringify(cfg)); localStorage.setItem('mv.user', '{"nom":"Exemple Zoé","equipe":"2"}'); }, [F.ACTIVATION, k, v, cles]); await vide.close();
    const page = await a.ouvrir(site.url), avant = a.erreurs.length;
    const ok = await page.waitForFunction(() => S.conf && S.conf.centre === 'Centre Essai' && !S.syncing && !S.flushing && /VSAV 001/.test(document.getElementById('app').innerText), null, { timeout: 2000 }).catch(() => null);
    if (ok) await aller(page, 'biblio').catch(() => {});
    if (!ok || a.erreurs.length) pannes.push(`${k} (${nom})`); a.erreurs.length = 0; await page.close();
  }
  verifier(!pannes.length, 'appli bloquée avec : ' + pannes.join(', '));
}, { bugConnu: 'mémoire locale illisible : l’appli peut rester blanche' });
essai('ouverture : QR code d’un engin', async ({ a }) => {
  let page = await relier(a); await page.close(); page = await a.ouvrir(site.url + '#engin=ccf-002'); await page.waitForSelector('[data-act="startMode"]'); contient(await feuille(page), 'Montée du CCF 002');
});
essai('ouverture : lien reçu alors que l’appli est déjà ouverte', async ({ a }) => {
  const page = await relier(a); await page.evaluate(() => { location.hash = '#engin=ccf-002'; }); await page.waitForSelector('[data-act="startMode"]', { timeout: 4000 }); contient(await feuille(page), 'Montée du CCF 002');
}, { bugConnu: 'un lien d’engin ou d’activation est ignoré si l’appli est déjà ouverte' });
essai('ouverture : le nom tapé reste là quand les données arrivent', async ({ a, g }) => {
  let lacher; const attente = new Promise(f => { lacher = f; }); g.avant = async (m, r) => { if (r.startsWith('/git/trees')) await attente; };
  const page = await a.ouvrir(site.url + F.lien()); await page.fill('#lg-nom', 'Exemple Zo'); await agir(page, 'lgeq', '[data-e="3"]'); lacher(); await auRepos(page);
  verifier(await page.inputValue('#lg-nom') === 'Exemple Zo', 'le nom tapé a été effacé'); verifier(await page.evaluate(() => document.activeElement.id === 'lg-nom' || !!document.querySelector('#lg-eq button.on')), 'équipe perdue');
  verifier(await page.$('#lg-eq button.on[data-e="3"]'), 'équipe choisie perdue');
}, { bugConnu: 'première connexion : le nom et l’équipe s’effacent à l’arrivée des données' });
essai('ouverture : jeton refusé expliqué, puis accès rétabli', async ({ a, g }) => {
  let page = await relier(a); g.refus = true; page = await rouvrir(a, page); await auRepos(page); contient(await appli(page), 'Accès aux données refusé'); contient(await appli(page), 'VSAV 001', 'données gardées');
  g.refus = false; await agir(page, 'sync'); await envoye(page); verifier(!(await appli(page)).includes('refusé'), 'le message reste affiché');
});
essai('ouverture : mode démo sans rien envoyer', async ({ a, g }) => {
  const page = await a.ouvrir(site.url); await agir(page, 'demo'); await seNommer(page, 'Essai Démo'); await auRepos(page);
  await rapide(page, 'groupe-electrogene', 12, { carburant: 5 }); await auRepos(page); await aller(page, 'home'); await aller(page, 'historique'); contient(await appli(page), 'Essai Démo', 'historique'); verifier(!g.journal.length && !g.mails.length, 'la démo a contacté le dépôt');
});

/* ───────── Montées ───────── */
essai('montée : rapide, compteur et niveaux, enregistrée et visible', async ({ a, g }) => {
  const page = await relier(a); await rapide(page, 'vsav-001', 41250, { gasoil: 2, adblue: 6 }); await envoye(page);
  const l = g.liste('controles/2027/01/'); verifier(l.length === 1 && /_vsav-001_ok_41250_exemple-zoe\.json$/.test(l[0]), 'fichier : ' + l);
  const j = g.lire(l[0]); verifier(j.rapide && j.compteur.valeur === 41250 && j.niveaux.gasoil === 2 && Object.values(j.essais).every(e => e.etat === 'nv'), 'montée mal enregistrée');
  const t = await aller(page, 'home'); contient(t, '1/3', 'compteur de montées'); contient(t, 'Gasoil 2/6', 'niveau bas');
  await agir(page, 'veh', '[data-id="vsav-001"]'); await page.clock.fastForward(60e3); await agir(page, 'pleinFait'); await envoye(page); verifier(g.liste('pleins/').length === 1, 'plein non enregistré'); verifier(!(await aller(page, 'home')).includes('Gasoil 2/6'), 'alerte encore là');
});
essai('montée : complète, avec essai en défaut, manque d’armement, souci et photos', async ({ a, g }) => {
  const page = await relier(a); await commencer(page, 'vsav-001', 'complete');
  await page.fill('#in-km', '41300'); await agir(page, 'wNext'); await agir(page, 'lvl', '[data-k="gasoil"][data-n="5"]'); await agir(page, 'plein', '[data-k="adblue"]'); await agir(page, 'wNext');
  await page.locator('[data-act="ess"][data-s="def"]').first().click(); await page.fill('[data-in="essNote"]', 'Grésille'); await photographier(page, 'essPh'); await page.waitForSelector('.phs img'); await agir(page, 'hygT'); await agir(page, 'essAll'); await agir(page, 'wNext');
  await agir(page, 'armOn'); await agir(page, 'armIt', '[data-k="0-0"][data-s="ko"]'); await agir(page, 'wNext');
  await agir(page, 'souAdd'); await page.fill('[data-in="souT"]', 'Rayure portière'); await agir(page, 'souGrav', '[data-g="majeur"]'); await photographier(page, 'souPh'); await page.waitForSelector('.phs img'); await page.fill('[data-in="obs"]', 'Mot d’essai'); await agir(page, 'wNext');
  contient(await appli(page), 'Nouveaux défauts signalés'.toUpperCase(), 'récapitulatif'); await agir(page, 'wSend'); await envoye(page);
  const c = g.lire(g.liste('controles/2027/01/')[0]), d = g.liste('anomalies/ouvertes/').map(p => g.lire(p));
  verifier(c.statut === 'def' && c.hygiene2 && c.observation === 'Mot d’essai' && c.armement.manquants.length === 1 && c.plein.adblue, 'contrôle mal enregistré'); verifier(d.length === 3 && d.some(x => x.titre === 'Rayure portière' && x.gravite === 'majeur' && x.photos.length === 1) && d.some(x => x.detail === 'Grésille'), 'défauts : ' + JSON.stringify(d.map(x => x.titre)));
  verifier(g.liste('photos/').length === 2 && g.fichiers.get(g.liste('photos/')[0]).b.length > 50, 'photos non envoyées'); verifier(g.liste('hygiene/').length === 1, 'protocole hygiène absent');
  await aller(page, 'home'); await aller(page, 'historique'); await page.locator('[data-act="ctrl"]').first().click(); await page.waitForSelector('#layer .gal img[src^="blob:"]'); const t = await feuille(page); contient(t, 'Rayure portière', 'fiche'); verifier(!cassé(t), 'fiche cassée');
});
essai('montée : chaque type d’engin du centre, jusqu’au récapitulatif', async ({ a, g }) => {
  const types = ['VSAV', 'FPT', 'VSRTU', 'CCF', 'CCFHP', 'CCFU', 'CCGC', 'FMOGP', 'GE'], c = F.reglages(); c.vehicules = types.map(t => ({ id: 'e-' + t.toLowerCase(), nom: 'Engin ' + t, type: t, plaque: '', niveaux: ['gasoil'], compteur: 'km', heures: true, actif: true })); g.poser('config.json', c);
  const page = await relier(a); for (const t of types) {
    await commencer(page, 'e-' + t.toLowerCase(), 'complete'); await page.fill('#in-km', '100');
    for (let i = 0; i < 9 && !/Validation/.test(await etape(page)); i++) { if (await page.$('[data-act="armOn"]')) await agir(page, 'armOn'); verifier(!cassé(await appli(page)), t + ' : texte cassé à ' + await etape(page)); await agir(page, 'wNext'); }
    contient(await etape(page), 'Validation', t); await agir(page, 'wSend'); await page.waitForSelector('.done'); await agir(page, 'nav', '[data-v="home"]');
  }
  await envoye(page); verifier(g.liste('controles/2027/01/').length === types.length, 'montées manquantes');
});
essai('montée : brouillon repris après fermeture, photo comprise', async ({ a, g }) => {
  let page = await relier(a); await commencer(page, 'ccf-002', 'complete'); await page.fill('#in-km', '15100'); for (let i = 0; i < 2; i++) await agir(page, 'wNext');
  await page.locator('[data-act="ess"][data-s="def"]').first().click(); await photographier(page, 'essPh'); await page.waitForSelector('.phs img'); await page.waitForFunction(() => (localStorage.getItem('mv.draft') || '').includes('idb:'));
  page = await rouvrir(a, page); await auRepos(page); await agir(page, 'start', '[data-id="ccf-002"]'); await page.waitForSelector('.phs img[src^="data:"]'); await agir(page, 'wPrev'); await agir(page, 'wPrev'); verifier(await page.inputValue('#in-km') === '15100', 'compteur perdu');
  for (let i = 0; i < 6 && !/Validation/.test(await etape(page)); i++) { if (await page.$('[data-act="armOff"]')) await agir(page, 'armOff'); await agir(page, 'wNext'); } await agir(page, 'wSend'); await envoye(page); verifier(g.liste('photos/').length === 1, 'photo perdue');
});
essai('montée : deux engins commencés en même temps', async ({ a }) => {
  const page = await relier(a); await commencer(page, 'ccf-002', 'rapide'); await page.fill('#in-km', '15111'); await page.waitForTimeout(450); await agir(page, 'wQuit'); await commencer(page, 'vsav-001', 'rapide'); await page.fill('#in-km', '41222'); await agir(page, 'wQuit');
  const t = await appli(page); contient(t, 'Montée en cours : VSAV 001'); contient(t, 'Montée en cours : CCF 002'); await agir(page, 'start', '[data-id="ccf-002"]'); verifier(await page.inputValue('#in-km') === '15111', 'compteurs mélangés');
});
essai('montée : un défaut signalé ailleurs ne fait pas sauter d’étape', async ({ a, g }) => {
  const d = g.poser(...F.defaut('20261230-110000', 'vsav-001', 'mineur', 'Ampoule')), page = await relier(a); await commencer(page, 'vsav-001', 'rapide'); contient(await etape(page), 'connus'); await agir(page, 'wNext'); contient(await etape(page), 'Compteur');
  g.fichiers.delete(d); await page.evaluate(() => sync(true)); await auRepos(page); contient(await etape(page), 'Compteur', 'après l’actualisation : étape sautée');
}, { bugConnu: 'une étape (le compteur) peut être sautée quand un défaut est réglé ailleurs pendant la montée' });
essai('montée : la saisie n’est pas coupée par une actualisation', async ({ a }) => {
  const page = await relier(a); await commencer(page, 'vsav-001', 'rapide'); await page.click('#in-km'); await page.keyboard.type('412'); await page.evaluate(() => sync(true)); await auRepos(page); await page.keyboard.type('50');
  verifier(await page.inputValue('#in-km') === '41250', 'clavier coupé en pleine saisie : ' + await page.inputValue('#in-km'));
}, { bugConnu: 'le clavier se ferme en pleine saisie quand l’appli s’actualise' });

/* ───────── Défauts ───────── */
essai('défaut : signalé, indisponible, e-mail envoyé, puis réglé', async ({ a, g }) => {
  const c = F.reglages(); c.alerteMail = 'essai@example.org'; g.poser('config.json', c); const page = await relier(a); await signaler(page, 'ccf-002', 'Pompe hors service', 'indispo'); await envoye(page);
  contient(await aller(page, 'home'), 'CCF 002 indisponible'); await page.waitForFunction(() => !JSON.parse(localStorage.getItem('mv.mailq') || '[]').length); verifier(g.mails.length === 1 && g.mails[0].email === 'essai@example.org' && /CCF 002/.test(g.mails[0].sujet), 'e-mails : ' + g.mails.length);
  await aller(page, 'defauts'); await agir(page, 'ano'); await page.fill('#res-note', 'Réparée'); await agir(page, 'anoResolve'); await envoye(page); verifier(!g.liste('anomalies/ouvertes/').length, 'défaut encore ouvert'); const r = g.lire(g.liste('anomalies/resolues/')[0]); verifier(r.resolution.note === 'Réparée' && r.resolution.par === ZOE, 'règlement mal noté');
  await agir(page, 'anoTab', '[data-t="res"]'); contient(await appli(page), 'Pompe hors service', 'dans Réglés');
});
essai('défaut : deux engins indisponibles de suite, deux e-mails', async ({ a, g }) => {
  const c = F.reglages(); c.alerteMail = 'essai@example.org'; g.poser('config.json', c); let n = 0; g.avantMail = () => n++ ? null : new Promise(f => setTimeout(f, 1500));
  const page = await relier(a); await signaler(page, 'ccf-002', 'Pompe', 'indispo'); await envoye(page); await signaler(page, 'vsav-001', 'Frein', 'indispo'); await envoye(page); await page.waitForFunction(() => !mailRetry.run); await page.waitForTimeout(200);
  verifier(g.mails.length === 2, g.mails.length + ' e-mail envoyé sur 2');
}, { bugConnu: 'alerte e-mail perdue si deux engins deviennent indisponibles coup sur coup' });
essai('défaut : réglé, mais GitHub en panne au mauvais moment', async ({ a, g }) => {
  g.poser(...F.defaut('20261230-110000', 'ccf-002', 'majeur', 'Fuite')); const page = await relier(a); g.avant = m => m === 'DELETE' ? { status: 503, json: {} } : null; await page.evaluate(() => { const v = setTimeout; window.setTimeout = (f, t) => v(f, Math.min(t, 50)); });
  await aller(page, 'defauts'); await agir(page, 'ano'); await agir(page, 'anoResolve'); await auRepos(page); g.avant = null; await page.evaluate(() => sync(true)); await envoye(page); verifier(!g.liste('anomalies/ouvertes/').length, 'le défaut réglé est resté ouvert pour tout le monde');
}, { bugConnu: 'un défaut réglé peut rester ouvert si GitHub est en panne au moment de l’effacer' });
essai('défaut : déjà connu, constaté réglé pendant la montée', async ({ a, g }) => {
  g.poser(...F.defaut('20261230-110000', 'vsav-001', 'mineur', 'Ampoule')); const page = await relier(a); await commencer(page, 'vsav-001', 'rapide'); contient(await appli(page), 'Ampoule'); await agir(page, 'anc', '[data-s="regle"]'); await agir(page, 'wNext'); await page.fill('#in-km', '41260'); await agir(page, 'wNext'); await agir(page, 'wNext'); await agir(page, 'wSend'); await envoye(page);
  verifier(!g.liste('anomalies/ouvertes/').length && g.liste('anomalies/resolues/').length === 1 && g.lire(g.liste('controles/2027/01/')[0]).regles[0] === 'Ampoule', 'mal réglé');
});

/* ───────── Réseau ───────── */
essai('réseau : montée et défaut sans réseau, appli fermée, envoyés au retour', async ({ a, g }) => {
  let page = await relier(a); g.panne = true; await rapide(page, 'vsav-001', 41400, { gasoil: 6, adblue: 6 }); await auRepos(page); contient(await appli(page), 'dès que le réseau'); await agir(page, 'nav', '[data-v="home"]');
  await aller(page, 'defauts'); await agir(page, 'anoNew'); await page.fill('#an-t', 'Feu arrière'); await photographier(page, 'anPh'); await page.waitForSelector('#layer .phs img'); await agir(page, 'anSend'); await page.waitForFunction(() => (localStorage.getItem('mv.outbox') || '').includes('idb:'));
  page = await rouvrir(a, page); await auRepos(page); contient(await appli(page), '2 contrôles en attente'); contient(await appli(page), '1/3', 'montée visible sans réseau'); verifier(!g.liste('controles/2027/').length, 'déjà parti ?');
  g.panne = false; await page.evaluate(() => window.dispatchEvent(new Event('online'))); await envoye(page); verifier(g.liste('controles/2027/01/').length === 1 && g.liste('anomalies/ouvertes/').length === 1 && g.liste('photos/').length === 1, 'envoi incomplet');
});
essai('réseau : coupure au milieu de l’envoi, rien en double', async ({ a, g }) => {
  const page = await relier(a); let n = 0; g.avant = m => { if (m === 'PUT' && ++n === 2) { g.panne = true; return { status: 500, json: {} }; } }; await page.evaluate(() => { const v = setTimeout; window.setTimeout = (f, t) => v(f, Math.min(t, 50)); });
  await signaler(page, 'ccf-002', 'Premier'); await auRepos(page); await signaler(page, 'vsav-001', 'Second'); await auRepos(page); g.panne = false; await page.evaluate(() => flush()); await envoye(page);
  verifier(g.liste('anomalies/ouvertes/').length === 2, g.liste('anomalies/ouvertes/').length + ' défauts au lieu de 2');
});
essai('réseau : connexion qui ne répond plus, l’appli s’en remet', async ({ a, g }) => {
  const page = await relier(a); g.muet = true; await page.evaluate(() => { sync(true); }); await page.clock.fastForward(5 * 60e3); await page.waitForTimeout(300); g.muet = false; await page.evaluate(() => sync(true)); await page.waitForFunction(() => !S.syncing && S.online, null, { timeout: 3000 });
}, { bugConnu: 'une connexion qui ne répond plus bloque les envois jusqu’au redémarrage de l’appli' });
essai('réseau : un envoi refusé ne bloque pas les suivants', async ({ a, g }) => {
  const page = await relier(a); g.avant = (m, r) => m === 'PUT' && /ccf-002/.test(r) ? { status: 413, json: {} } : null; await signaler(page, 'ccf-002', 'Bloqué'); await auRepos(page); await signaler(page, 'vsav-001', 'Important'); await page.evaluate(() => flush()); await auRepos(page); await page.evaluate(() => flush()); await auRepos(page);
  verifier(g.liste('anomalies/ouvertes/').some(p => /vsav-001/.test(p)), 'le défaut suivant n’est jamais parti'); verifier(await page.evaluate(() => S.outbox.length) === 1, 'l’envoi refusé a été jeté');
  g.avant = null; await page.evaluate(() => flush()); await envoye(page); verifier(g.liste('anomalies/ouvertes/').length === 2, 'l’envoi refusé n’est pas reparti');
}, { bugConnu: 'un seul envoi refusé bloque tous les suivants' });
essai('réseau : une montée envoyée pendant l’actualisation reste affichée', async ({ a, g }) => {
  const page = await relier(a); await commencer(page, 'vsav-001', 'rapide'); await page.fill('#in-km', '41500'); await agir(page, 'wNext'); await agir(page, 'wNext');
  let lacher; const attente = new Promise(f => { lacher = f; }), vieille = [...g.fichiers].map(([p, f]) => ({ path: p, type: 'blob', sha: f.s })); g.avant = async (m, r) => { if (r.startsWith('/git/trees')) { await attente; return { status: 200, json: { tree: vieille } }; } };
  await page.evaluate(() => { sync(true); }); await agir(page, 'wSend'); await page.waitForFunction(() => !S.outbox.length && !S.flushing); lacher(); await auRepos(page); await agir(page, 'nav', '[data-v="home"]'); contient(await appli(page), '1/3', 'la montée qui vient de partir a disparu');
}, { bugConnu: 'une montée tout juste envoyée peut disparaître de l’écran jusqu’à l’actualisation suivante' });
essai('réseau : appli ouverte sans réseau grâce à la copie du téléphone', async ({ a, g }) => {
  let page = await relier(a); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(async () => { for (const k of await caches.keys()) if (await (await caches.open(k)).match('./calendriers.js')) return true; });
  g.panne = true; site.etat.panne = 503; try { await a.ctx.setOffline(true); page = await rouvrir(a, page); await auRepos(page); contient(await appli(page), 'VSAV 001', 'hors ligne'); } finally { site.etat.panne = 0; await a.ctx.setOffline(false); }
}, { copieAppli: true });
essai('réseau : site en panne, la copie du téléphone n’est pas remplacée par la page d’erreur', async ({ a }) => {
  let page = await relier(a); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(async () => navigator.serviceWorker.controller && (await caches.match('./index.html')));
  try { site.etat.panne = 503; page = await rouvrir(a, page); contient(await page.innerText('body'), 'VSAV 001', 'pendant la panne du site'); } finally { site.etat.panne = 0; }
}, { copieAppli: true, bugConnu: 'si le site est en panne, la page d’erreur remplace la copie de l’appli gardée sur le téléphone' });

/* ───────── Bilan et pages ───────── */
essai('pages : toutes s’ouvrent, avec et sans données', async ({ a, g }) => {
  g.poser(...F.defaut('20261230-110000', 'vsav-001', 'majeur', 'Ampoule')); let page = await relier(a);
  for (let i = 0; i < 2; i++) {
    for (const v of ['home', 'defauts', 'historique', 'biblio', 'reglages']) { const t = await aller(page, v); verifier(t.length > 80 && !cassé(t), 'page cassée : ' + v); } await aller(page, 'home'); await agir(page, 'nav', '[data-v="calend"]'); verifier(!cassé(await appli(page)), 'calendriers'); await aller(page, 'biblio');
    for (const k of ['controles/', 'anomalies/']) for (const p of g.liste(k)) g.fichiers.delete(p); await page.evaluate(() => sync(true)); await envoye(page);
  }
});
essai('bilan : garde en cours et garde précédente, à cheval sur deux mois', async ({ a, g }) => {
  g.poser(...F.montee('20270101-200000', 'vsav-001', 41200)); const page = await relier(a); await agir(page, 'bilan'); await page.waitForSelector('[data-act="bilanShare"]'); contient(await feuille(page), 'du 01/01 au 08/01'); contient(await feuille(page), '1/3');
  await agir(page, 'bilanNav', '[data-o="-1"]'); await page.waitForSelector('[data-act="bilanShare"]'); const t = await feuille(page); contient(t, 'du 25/12 au 01/01', 'garde précédente'); contient(t, '41\u202f000', 'montée du 26 décembre');
}, { bugConnu: 'le bilan de la garde précédente est faux quand elle est à cheval sur deux mois' });

/* ───────── Responsable ───────── */
essai('responsable : mauvais code, verrouillage, puis bon code', async ({ a }) => {
  const page = await relier(a); await aller(page, 'reglages'); await agir(page, 'adminAsk'); for (let i = 1; i <= 5; i++) { await page.fill('#pin', 'faux-' + i); await agir(page, 'adminOk'); await page.waitForFunction(n => (JSON.parse(localStorage.getItem('mv.pinfail') || '{}').n || 0) === n, i); }
  await page.fill('#pin', F.CODE); await agir(page, 'adminOk'); contient(await page.innerText('.toast'), 'Trop d’essais'); await page.clock.fastForward(40e3); await agir(page, 'adminOk'); await page.waitForFunction(() => S.admin);
});
essai('responsable : chaque écran s’ouvre', async ({ a }) => {
  const page = await relier(a); await responsable(page); for (const x of ['admVeh', 'admPomp', 'evList', 'bibAdm', 'admCentre', 'admLink', 'admPlan', 'admLabels', 'admExport', 'admConn']) { await agir(page, x); await page.waitForFunction(() => !document.querySelector('#layer .sk') && document.getElementById('layer').innerText.length > 30).catch(() => { throw new Error('écran vide : ' + x); }); verifier(!cassé(await feuille(page)), 'écran cassé : ' + x); await page.locator('#layer [data-act="close"].btn').last().click(); }
});
essai('responsable : ajout d’un pompier pendant qu’un autre appareil change les réglages', async ({ a, g }) => {
  const page = await relier(a); await responsable(page); const c = g.lire('config.json'); c.alerteMail = 'essai@example.org'; c.vehicules[0].plaque = 'BB-999-BB'; g.poser('config.json', c);
  await agir(page, 'admPomp'); await page.fill('#pp-nom', 'Inventé Max'); await agir(page, 'ppAdd'); await page.waitForFunction(() => /Inventé Max/.test(document.getElementById('pp-list').innerText)); const r = g.lire('config.json'); verifier(r.pompiers.length === 3, 'pompier non ajouté'); verifier(r.alerteMail === 'essai@example.org' && r.vehicules[0].plaque === 'BB-999-BB', 'les réglages faits sur l’autre appareil ont été effacés');
}, { bugConnu: 'deux responsables en même temps : le second efface les réglages du premier' });
essai('responsable : réglages pas encore reçus, le code du centre ne peut pas être remplacé', async ({ a, g }) => {
  let coupe = true; g.avant = (m, r) => coupe && r.startsWith('/git/trees') ? { status: 500, json: {} } : null; const page = await a.ouvrir(site.url + F.lien()); await seNommer(page); await auRepos(page); await aller(page, 'reglages'); await agir(page, 'adminAsk'); await page.fill('#pin', 'pirate-01'); await agir(page, 'adminOk'); await page.waitForSelector('.toast'); await page.waitForTimeout(600);
  const c = g.lire('config.json'); verifier(c.centre === 'Centre Essai' && c.pompiers.length === 2, 'tous les réglages du centre ont été remplacés par ceux d’origine'); verifier(c.pin === F.reglages().pin && !(await page.evaluate(() => S.admin)), 'code du responsable remplacé');
}, { bugConnu: 'sur un téléphone qui n’a pas encore reçu les réglages, n’importe qui peut remplacer le code et tous les réglages' });
essai('responsable : premier code d’un centre tout neuf', async ({ a, g }) => {
  g.fichiers.clear(); const page = await relier(a); await responsable(page, 'nouveau-01'); verifier(/^v2\$/.test(g.lire('config.json').pin), 'code non enregistré en empreinte');
});
essai('responsable : réservation de véhicule, mois suivant et export', async ({ a, g }) => {
  const page = await relier(a); await responsable(page); await agir(page, 'admPlan'); await agir(page, 'planRange'); await page.fill('#pr-nom', 'Modèle Léo'); await page.fill('#pr-a', '2027-01-30'); await page.fill('#pr-b', '2027-02-02'); await agir(page, 'planRangeSave'); await page.waitForSelector('#pl-list');
  verifier(Object.keys(g.lire('planning/2027-01.json').jours).join() === '30,31' && Object.keys(g.lire('planning/2027-02.json').jours).join() === '1,2', 'jours mal répartis'); await agir(page, 'planUpcoming'); await page.waitForSelector('[data-act="planOpen"]'); contient(await feuille(page), 'du Sam 30 janvier'); await agir(page, 'planBack'); await page.waitForSelector('[data-act="planPrintMenu"]'); await agir(page, 'planPrintMenu');
  const [d] = await Promise.all([page.waitForEvent('download'), agir(page, 'planCsvGo')]); contient(fs.readFileSync(await d.path(), 'utf8'), 'Modèle Léo', 'export');
});
essai('responsable : export des montées', async ({ a }) => {
  const page = await relier(a); await responsable(page); await agir(page, 'admExport'); const [d] = await Promise.all([page.waitForEvent('download'), agir(page, 'doExport')]); const t = fs.readFileSync(await d.path(), 'utf8'); contient(t, '41000', 'export'); verifier(!cassé(t), 'export cassé');
});
essai('responsable : évaluation conducteur, de l’ouverture à l’enregistrement', async ({ a, g }) => {
  const page = await relier(a); await responsable(page); await agir(page, 'evList'); await agir(page, 'evHist', '[data-n="Modèle Léo"]'); await agir(page, 'evNew'); for (const k of await page.$$eval('[data-act="evSoc"][data-v="a"]', l => l.map(x => x.dataset.k))) await agir(page, 'evSoc', `[data-k="${k}"][data-v="a"]`);
  for (let i = 0; i < 3; i++) await agir(page, 'evNext'); await agir(page, 'evSend'); await envoye(page); const l = g.liste('evaluations/'); verifier(l.length === 1 && g.lire(l[0]).decision === 'apte', 'évaluation non enregistrée'); await agir(page, 'evOpen'); await page.waitForSelector('[data-act="evPrint"]'); verifier(!cassé(await feuille(page)), 'fiche cassée');
});

/* ───────── Calendriers ───────── */
essai('calendriers : secteur, sortie sans réseau, deux téléphones en même temps', async ({ a, g, autre }) => {
  const page = await relier(a); await responsable(page); await aller(page, 'home'); await agir(page, 'nav', '[data-v="calend"]'); await agir(page, 'calAdd'); await page.fill('#cal-com', 'Ville-Essai'); await page.fill('#cal-txt', 'Secteur 1 : Exemple Zoé | Rue Inventée\nSecteur 2'); await agir(page, 'calAddOk'); await page.waitForFunction(() => !CAL.flush && !calOps().length);
  const b = await autre(), p2 = await relier(b, 'Modèle Léo'); await agir(p2, 'nav', '[data-v="calend"]'); await p2.waitForSelector('[data-act="calSect"]');
  g.panne = true; await agir(page, 'calSect', '[data-id="ville-essai_secteur-1"]'); await page.fill('#cal-e', '125,50'); await agir(page, 'calSor'); contient(await feuille(page), '125,50'); await page.waitForFunction(() => !CAL.flush); g.panne = false;
  await agir(p2, 'calSect', '[data-id="ville-essai_secteur-1"]'); await p2.fill('#cal-num', '1 rue Inventée'); await agir(p2, 'calAbs'); await p2.waitForFunction(() => !CAL.flush && !calOps().length); await page.evaluate(() => flush()); await page.waitForFunction(() => !CAL.flush && !calOps().length);
  const s = g.lire('calendriers/2027.json').secteurs['ville-essai_secteur-1']; verifier(Object.values(s.sor)[0].e === 125.5 && Object.keys(s.abs).length === 1, 'une des deux saisies a été perdue');
});

/* ───────── Publication ───────── */
essai('publication : numéros de version identiques, fichiers de l’appli tous gardés hors réseau', async () => {
  const lire = f => fs.readFileSync(path.join(process.env.MV_RACINE || path.join(__dirname, '..'), f), 'utf8'), html = lire('index.html'), sw = lire('sw.js');
  const v1 = /APP_BUILD = '(v\d+)/.exec(html)[1], v2 = /monter-vehicule-(v\d+)/.exec(sw)[1]; verifier(v1 === v2, `index.html dit ${v1}, sw.js dit ${v2}`);
  for (const [, f] of html.matchAll(/<script src="([^":]+)"/g)) contient(sw, './' + f, 'dans la liste CORE de sw.js');
  for (const [, f] of sw.matchAll(/'\.\/([^']+\.\w+)'/g)) verifier(fs.existsSync(path.join(process.env.MV_RACINE || path.join(__dirname, '..'), f)), 'fichier de sw.js introuvable : ' + f);
});

(async () => {
  const filtre = (process.argv[2] || '').toLowerCase(), choisis = essais.filter(e => e.titre.toLowerCase().includes(filtre)), echecs = []; let connus = 0;
  if (!choisis.length) { console.error('Aucun essai ne correspond à « ' + filtre + ' »'); process.exit(1); }
  site = await F.servirFichiers(); navigateur = await F.ouvrirNavigateur();
  for (const e of choisis) {
    const g = new F.FauxGitHub(), tels = [], autre = async () => { const t = await F.telephone(navigateur, g, e.options); tels.push(t); return t; }, a = await autre(); let pb = null;
    try { await e.f({ a, g, autre }); } catch (x) { pb = x.message.split('\n').slice(0, 3).join(' '); }
    const err = [...new Set(tels.flatMap(t => t.erreurs))]; if (err.length) pb = (pb ? pb + ' | ' : '') + 'erreur dans la page : ' + err.join(' ; ');
    for (const t of tels) await t.fermer();
    // Bug déjà signalé, pas encore corrigé : il ne bloque pas, mais le jour où il est corrigé il faut retirer la marque « bugConnu »
    const connu = e.options && e.options.bugConnu;
    if (connu && pb) { console.log('  CONNU  ' + e.titre + '\n           → ' + connu + '\n             (' + pb.slice(0, 260) + ')'); connus++; continue; }
    if (connu) pb = 'ce bug connu est corrigé : retirer « bugConnu » de cet essai';
    console.log((pb ? '  ÉCHEC  ' : '  ok     ') + e.titre + (pb ? '\n           → ' + pb : '')); if (pb) echecs.push(e.titre);
  }
  await navigateur.close(); await site.fermer();
  console.log(echecs.length ? `\n${echecs.length} échec(s) sur ${choisis.length} essais` : `\nTout est bon : ${choisis.length - connus} essais réussis${connus ? `, ${connus} bug(s) déjà connu(s)` : ''}`); process.exit(echecs.length ? 1 : 0);
})();
