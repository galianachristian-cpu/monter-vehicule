/* Tournée des calendriers : secteurs par commune, équipe de chaque secteur, sorties avec la somme, maisons où repasser.
   Chargé après le script principal (S, ACT, ico, sheet, Store…).
   Un fichier par tournée dans le dépôt de données privé : calendriers/<année du calendrier>.json
     { annee, secteurs: { id: { commune, nom, rues: [noms], rud, eq: [noms], eqd, st, par, date, sor: { id: { d, e, par } }, abs: { id: { t, par, date } } } } }
     (sor : une ligne par sortie, d = jour, e = euros ; abs : maisons où repasser)
   Chaque geste est une petite opération gardée sur le téléphone, puis rejouée sur la dernière version du fichier :
   deux équipes peuvent donc travailler en même temps, même sans réseau. Rien de tout ça ne va dans l'appli publique. */

IC.cal = '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M8 15l2.7 2.7L16 12.8"/>';

const CAL_COMMUNES = ['Cruzy', 'Quarante'];
const CAL_ST = { todo: { l: 'À faire', c: '' }, cours: { l: 'En cours', c: 'warn' }, fait: { l: 'Fait', c: 'ok' } };
const CAL = { t: 0, v: 0, pull: false, flush: false };

// la tournée de l'automne 2026 distribue le calendrier 2027 ; on change de tournée en septembre
const calAnnee = (d = new Date()) => d.getFullYear() + (d.getMonth() >= 8 ? 1 : 0);
const calSaison = (d = new Date()) => d.getMonth() >= 9 || d.getMonth() === 0;
const calPath = () => `calendriers/${calAnnee()}.json`;
const calCle = n => `mv.cal.${n}.` + (S.cfg && S.cfg.demo ? 'demo' : S.cfg ? S.cfg.o + '/' + S.cfg.r : '');
const calOps = () => LS.get(calCle('ops'), []);
// identifiant stable (sans la coupe à 32 caractères de slug : deux longs noms ne doivent pas se confondre)
const calSlug = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const calId = (...t) => t.map(calSlug).join('_');

/* ---------- données ---------- */
// rejouer deux fois la même opération ne change rien ; une opération plus ancienne n'écrase pas une plus récente
function calApply(j, op) {
  if (!j.secteurs) j.secteurs = {};
  const r = j.secteurs[op.rid];
  if (op.k === 'add') { if (!r) j.secteurs[op.rid] = { commune: op.commune, nom: op.nom, rues: op.rues || [], rud: op.date, st: 'todo', eq: op.eq || [], eqd: op.date, par: '', date: '', sor: {}, abs: {} }; return j; }
  if (!r) return j;
  if (op.k === 'del') delete j.secteurs[op.rid];
  if (op.k === 'st' && (!r.date || r.date <= op.date)) Object.assign(r, { st: op.st, par: op.par, date: op.date });
  if (op.k === 'eq' && (!r.eqd || r.eqd <= op.date)) Object.assign(r, { eq: op.eq, eqd: op.date });
  if (op.k === 'rues' && (!r.rud || r.rud <= op.date)) Object.assign(r, { rues: op.rues, rud: op.date });
  if (op.k === 'sor') { (r.sor = r.sor || {})[op.sid] = { d: op.d, e: op.e, par: op.par }; if (r.st === 'todo') Object.assign(r, { st: 'cours', par: op.par, date: op.date }); }
  if (op.k === 'sorDel' && r.sor) delete r.sor[op.sid];
  if (op.k === 'abs') (r.abs = r.abs || {})[op.aid] = { t: op.t, par: op.par, date: op.date };
  if (op.k === 'vu' && r.abs && r.abs[op.aid] && r.abs[op.aid].date <= op.date) delete r.abs[op.aid];
  return j;
}
function calData() {
  const c = LS.get(calCle('data'), null), p = calPath();
  const j = c && c.p === p && c.j ? c.j : { annee: calAnnee(), secteurs: {} };
  calOps().filter(o => o.p === p).forEach(o => calApply(j, o));
  return j;
}
function calSects() {
  return Object.entries(calData().secteurs || {}).map(([id, r]) => Object.assign({ id, eq: [], rues: [] }, r, { sorL: Object.entries(r.sor || {}).map(([a, x]) => Object.assign({ id: a }, x)).sort((a, b) => a.d.localeCompare(b.d)), absL: Object.entries(r.abs || {}).map(([a, x]) => Object.assign({ id: a }, x)).sort((a, b) => a.t.localeCompare(b.t, 'fr', { numeric: true })) }))
    .sort((a, b) => a.commune.localeCompare(b.commune, 'fr') || a.nom.localeCompare(b.nom, 'fr', { numeric: true }));
}
// « GALIANA. C » ou « TORRENTELLE. J.F » (affiche du centre) -> le nom complet de la liste des pompiers, s'il n'y a qu'une personne possible
function calNom(t) {
  t = t.trim().replace(/\s+/g, ' ');
  const m = t.match(/^(.+?)[. ]+((?:[A-Za-zÀ-ÿ][. -]*){1,3})$/); if (!m || /[a-zà-ÿ]{2}|[A-ZÀ-Þ]{2}/.test(m[2])) return t;
  const nom = calSlug(m[1]), ini = m[2].replace(/[^A-Za-zÀ-ÿ]/g, '').toLowerCase();
  const l = pompiers().map(p => p.nom).filter(n => {
    const c = calSlug(n); if (!c.startsWith(nom + '-')) return false;
    const pre = c.slice(nom.length + 1).split('-').map(x => x[0]).join('');
    return pre.startsWith(ini);
  });
  return l.length === 1 ? l[0] : m[1].toLowerCase().replace(/(^|[ -])[a-zà-ÿ]/g, x => x.toUpperCase()) + ' ' + ini.toUpperCase().split('').join('.') + '.';
}
// texte collé : « # Commune » puis « Secteur : équipe | rues », tout après le nom du secteur est facultatif
function calLire(txt, commune) {
  const out = [], liste = (t, sep) => [...new Set((t || '').split(sep).map(x => x.trim()).filter(Boolean))];
  for (const brut of txt.split('\n')) {
    const x = brut.trim().replace(/\s+/g, ' '); if (!x) continue;
    if (x[0] === '#') { commune = x.slice(1).trim(); continue; }
    const [g, ...ru] = x.split('|'), [nom, ...e] = g.split(':');
    if (!calSlug(nom) || !calSlug(commune)) continue;
    out.push({ k: 'add', rid: calId(commune, nom), commune, nom: nom.trim().slice(0, 80), eq: liste(e.join(' '), /[,;/]/).map(calNom), rues: liste(ru.join(','), /[,;]/) });
  }
  return out;
}
const calSomme = r => r.sorL.reduce((t, x) => t + Math.round((x.e || 0) * 100), 0) / 100;
const calEur = n => n.toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
const calMien = r => r.eq.some(n => norm(n) === norm(S.user.nom));
const calJour = d => d.slice(8, 10) + '/' + d.slice(5, 7);
const calPl = (n, t, p) => `${n} ${n > 1 ? (p || t + 's') : t}`;
const calGarde = (p, m) => LS.set(calCle('data'), { p, s: m ? m.s : '', j: m ? m.j : null });

async function calPull(force) {
  if (!S.cfg || CAL.pull || CAL.flush || (!force && Date.now() - CAL.t < 30000)) return;
  CAL.pull = true; CAL.t = Date.now();
  const v = CAL.v, p = calPath();
  try { const m = await Store().getMeta(p); if (v === CAL.v) { calGarde(p, m); calPaint(); } }
  catch (e) { /* hors ligne : on garde la dernière version connue */ }
  finally { CAL.pull = false; }
}
function calDo(...ops) {
  const base = { p: calPath(), par: S.user.nom, date: new Date().toISOString() };
  const l = calOps().concat(ops.map(o => Object.assign({ n: Date.now().toString(36) + Math.random().toString(36).slice(2, 8) }, base, o)));
  if (!LS.set(calCle('ops'), l)) { toast('Mémoire du téléphone pleine : non enregistré', true); return false; }
  calPaint(true); calFlush(); return true;
}
async function calFlush() {
  if (!S.cfg || CAL.flush || !calOps().length) return;
  CAL.flush = true;
  const cle = calCle('ops'), st = Store();
  try {
    for (let essai = 0, l; (l = LS.get(cle, [])).length && essai < 4;) {
      const p = l[0].p, lot = l.filter(o => o.p === p), m = await st.getMeta(p);
      const j = lot.reduce(calApply, m ? m.j : { annee: +p.match(/\d{4}/)[0], secteurs: {} });
      let s = null;
      try { s = await st.putJSON(p, j, 'Tournée des calendriers', m ? m.s : undefined); }
      catch (e) { if (/refus/i.test(e.message) || !navigator.onLine) throw e; }
      // quelqu'un a écrit entre-temps : on relit et on recommence
      if (!s || s === 'deja') { essai++; await sleep(300 + Math.random() * 700); continue; }
      const faits = new Set(lot.map(o => o.n));
      CAL.v++;
      if (p === calPath()) LS.set(cle.replace('.ops.', '.data.'), { p, s, j });
      LS.set(cle, LS.get(cle, []).filter(o => !faits.has(o.n)));
      treeAdd(p, s); essai = 0;
    }
  } catch (e) { console.warn('calendriers', e); if (navigator.onLine && /refus/i.test(e.message)) toast(e.message, true); }
  CAL.flush = false; calPaint();
}

/* ---------- vues ---------- */
function calStats(l) { return { n: l.length, fait: l.filter(r => r.st === 'fait').length, cours: l.filter(r => r.st === 'cours').length, abs: l.reduce((t, r) => t + r.absL.length, 0), e: l.reduce((t, r) => t + Math.round(calSomme(r) * 100), 0) / 100 }; }
const calBar = s => `<div class="cal-bar"><i style="width:${s.n ? Math.round(100 * s.fait / s.n) : 0}%"></i></div>`;
function calHomeCard() {
  const s = calStats(calSects()); if (!s.n && !calSaison()) return '';
  return `<div id="calHome"><div class="sec-t"><b>Calendriers ${calAnnee()}</b><span class="ln"></span></div>
  <button class="li" data-act="nav" data-v="calend"><div class="lic">${ico('cal')}</div><div class="grow"><div class="lt">Tournée des calendriers</div>
    <div class="ls">${s.n ? `${calPl(s.fait, 'secteur fait', 'secteurs faits')} sur ${s.n}${s.abs ? ` · ${calPl(s.abs, 'maison')} où repasser` : ''}` : 'Secteurs, équipes, repasses et sommes'}</div>${s.n ? calBar(s) : ''}</div>${ico('chev', 'chev')}</button></div>`;
}
function viewCalend() {
  setTimeout(() => calPull(), 0);
  return `<button class="btn sm ghost" data-act="nav" data-v="home" style="margin-left:-10px">${ico('back')} Accueil</button>
  <h2 class="wz-h" style="margin-top:6px">Calendriers ${calAnnee()}</h2>
  <div id="calBody" style="margin-top:14px">${calBody()}</div>`;
}
function calBody() {
  const all = calSects(), communes = [...new Set(all.map(r => r.commune))], pend = calOps().length;
  if (!all.length) return `<div class="card empty">${ico('cal', 'cal-big')}<div class="big">Aucun secteur pour l’instant</div>
    ${S.admin ? '<p>Ajoute les secteurs de la tournée avec leur équipe.</p><button class="btn red block" data-act="calAdd">Ajouter des secteurs</button>' : '<p>Le responsable ajoute les secteurs et les équipes ici, après avoir ouvert l’Espace responsable dans Réglages.</p>'}</div>`;
  if (S.calCom && !communes.includes(S.calCom)) S.calCom = '';
  const ici = all.filter(r => !S.calCom || r.commune === S.calCom), s = calStats(ici), f = S.calF || 'all';
  const T = { all: () => true, moi: calMien, todo: r => r.st === 'todo', cours: r => r.st === 'cours', abs: r => r.absL.length, fait: r => r.st === 'fait' };
  const l = ici.filter(T[f]), nb = k => ici.filter(T[k]).length;
  const filtres = [['all', 'Tous'], ...(nb('moi') || f === 'moi' ? [['moi', 'Les miens']] : []), ['todo', 'À faire'], ['cours', 'En cours'], ['abs', 'À repasser'], ['fait', 'Faits']];
  return `<div class="card"><div class="row"><div class="grow"><b class="cal-nb">${s.fait} / ${s.n}</b> <span class="muted">secteurs faits</span></div>${S.admin ? `<b class="cal-nb">${calEur(s.e)}</b>` : ''}</div>${calBar(s)}
    ${s.abs ? `<div class="small cal-abs" style="margin-top:10px">${calPl(s.abs, 'maison')} où repasser</div>` : ''}
    ${pend ? `<div class="small muted" style="margin-top:10px">${calPl(pend, 'changement')} en attente d’envoi, gardé${pend > 1 ? 's' : ''} sur le téléphone</div>` : ''}</div>
  ${communes.length > 1 ? `<div class="chips" style="margin-top:12px">${['', ...communes].map(c => `<button data-act="calCom" data-c="${esc(c)}" class="chip ${(S.calCom || '') === c ? 'on' : ''}">${esc(c || 'Tout')}</button>`).join('')}</div>` : ''}
  <div class="chips" style="margin-top:12px">${filtres.map(([k, t]) => `<button class="chip ${f === k ? 'on' : ''}" data-act="calF" data-k="${k}">${t} ${nb(k)}</button>`).join('')}</div>
  ${l.length ? [...new Set(l.map(r => r.commune))].map(c => `<div class="day-h">${esc(c)}</div><div class="list">${l.filter(r => r.commune === c).map(calRow).join('')}</div>`).join('') : '<div class="empty">Aucun secteur ici</div>'}
  ${S.admin ? '<button class="btn block" style="margin:18px 0 30px" data-act="calAdd">Ajouter des secteurs</button>' : ''}`;
}
function calRow(r) {
  const st = CAL_ST[r.st] || CAL_ST.todo, n = r.sorL.length;
  return `<button class="li" data-act="calSect" data-id="${esc(r.id)}"><div class="grow"><div class="lt">${esc(r.nom)}</div>
    <div class="ls">${r.eq.length ? esc(r.eq.join(', ')) : 'Pas encore d’équipe'}</div>
    ${n ? `<div class="ls">${calPl(n, 'sortie')} · ${calEur(calSomme(r))}</div>` : ''}${r.absL.length ? `<div class="ls cal-abs">Repasser : ${r.absL.map(a => esc(a.t)).join(', ')}</div>` : ''}</div><span class="pill ${st.c}">${st.l}</span></button>`;
}
// met à jour l'écran sans couper la personne qui est en train de taper
function calPaint(moi) {
  const b = $('#calBody'), h = $('#calHome'), f = $('#cal-sect');
  if (b) b.innerHTML = calBody();
  if (h) h.outerHTML = calHomeCard();
  if (f && (moi || !(document.activeElement && document.activeElement.matches('#cal-sect input')))) calSectSheet(f.dataset.id);
}
function calSectSheet(id) {
  const r = calSects().find(x => x.id === id); if (!r) { closeSheet(); return; }
  const old = $('#cal-sect'), garde = old && old.dataset.id === id ? [...old.querySelectorAll('input')].map(i => [i.id, i.value]) : [], y = old && $('.sheet') ? $('.sheet').scrollTop : 0;
  sheet(`<div id="cal-sect" data-id="${esc(id)}"><div class="small muted">${esc(r.commune)}</div><h3 style="margin:0 0 12px">${esc(r.nom)}</h3>
    <div class="seg">${Object.entries(CAL_ST).map(([k, x]) => `<button data-act="calSt" data-id="${esc(id)}" data-k="${k}" class="${r.st === k ? 'on def' : ''}">${x.l}</button>`).join('')}</div>
    ${r.rues.length || S.admin ? `<details class="cal-rues"${S.calRuesO ? ' open' : ''}><summary>${r.rues.length ? calPl(r.rues.length, 'rue') : 'Pas encore de rues'}</summary><div>${r.rues.map(esc).join('<br>')}</div>${S.admin ? `<button class="btn sm" style="margin-top:10px" data-act="calRues" data-id="${esc(id)}">Changer les rues</button>` : ''}</details>` : ''}
    <div class="sec-t"><b>Équipe</b><span class="ln"></span></div>
    <div class="row"><div class="grow">${r.eq.length ? r.eq.map(esc).join('<br>') : '<span class="muted">Pas encore d’équipe</span>'}</div>${S.admin ? `<button class="btn sm" data-act="calEq" data-id="${esc(id)}">Changer</button>` : ''}</div>
    <div class="sec-t"><b>Sorties</b><span class="ln"></span>${r.sorL.length ? `<b>${calEur(calSomme(r))}</b>` : ''}</div>
    ${r.sorL.length ? `<div class="list" style="margin-bottom:12px">${r.sorL.map(x => `<div class="li"><div class="grow"><div class="lt">${calEur(x.e || 0)}</div><div class="ls">Le ${calJour(x.d)} · noté par ${esc(x.par)}</div></div>${S.admin || norm(x.par) === norm(S.user.nom) ? `<button class="btn sm ghost" data-act="calSorDel" data-id="${esc(id)}" data-s="${esc(x.id)}" aria-label="Supprimer cette sortie">${ico('x')}</button>` : ''}</div>`).join('')}</div>` : ''}
    <div class="row"><input class="inp" style="flex:1.2;min-width:0" type="date" id="cal-d" value="${planIso(new Date())}" aria-label="Jour de la sortie"><input class="inp" style="flex:1;min-width:0" id="cal-e" inputmode="decimal" maxlength="9" placeholder="Somme €" autocomplete="off"></div>
    <button class="btn block" style="margin-top:8px" data-act="calSor" data-id="${esc(id)}">Ajouter la sortie</button>
    <div class="sec-t"><b>Maisons où repasser</b><span class="ln"></span></div>
    ${r.absL.length ? `<div class="list" style="margin-bottom:12px">${r.absL.map(a => `<div class="li"><div class="grow"><div class="lt">${esc(a.t)}</div><div class="ls">Noté le ${fDate(new Date(a.date))} · ${esc(a.par)}</div></div><button class="btn sm" data-act="calVu" data-id="${esc(id)}" data-a="${esc(a.id)}">${ico('check')} Vu</button></div>`).join('')}</div>` : ''}
    <div class="row"><input class="inp grow" id="cal-num" maxlength="120" placeholder="ex. 12 rue de la Gare" autocomplete="off"><button class="btn" data-act="calAbs" data-id="${esc(id)}">Ajouter</button></div>
    <div class="small muted" style="margin:8px 2px 0">L’adresse seulement, sans le nom des habitants. Plusieurs à la fois : sépare par une virgule.</div>
    ${S.admin ? `<button class="btn ghost block" style="margin-top:14px;color:var(--badT)" data-act="calDel" data-id="${esc(id)}">Supprimer ce secteur</button>` : ''}
    <button class="btn ghost block" style="margin-top:8px" data-act="close">Fermer</button></div>`);
  garde.forEach(([i, v]) => { const e = document.getElementById(i); if (e) e.value = v; });
  $('.sheet').scrollTop = y;
}
function calRuesSheet(id) {
  const r = calSects().find(x => x.id === id); if (!r) return;
  sheet(`<div class="small muted">${esc(r.commune)} · ${esc(r.nom)}</div><h3 style="margin:0 0 12px">Rues du secteur</h3>
    <label class="fld"><span>Une rue par ligne</span><textarea class="inp" id="cal-rl" style="min-height:240px">${esc(r.rues.join('\n'))}</textarea></label>
    <button class="btn red block" data-act="calRuesOk" data-id="${esc(id)}">Enregistrer les rues</button>
    <button class="btn ghost block" style="margin-top:8px" data-act="calSect" data-id="${esc(id)}">Annuler</button>`);
}
let CE = null;                                 // équipe en cours de modification { id, eq }
function calEqSheet() {
  const r = calSects().find(x => x.id === CE.id); if (!r) { closeSheet(); return; }
  const noms = [...new Set([...CE.eq, ...pompiers().map(p => p.nom)])];
  sheet(`<div class="small muted">${esc(r.commune)} · ${esc(r.nom)}</div><h3 style="margin:0 0 12px">Équipe du secteur</h3>
    ${noms.length ? `<div class="cal-noms">${noms.map(n => `<button class="chip ${CE.eq.includes(n) ? 'on' : ''}" data-act="calEqT" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}
    <div class="row" style="margin-top:14px"><input class="inp grow" id="cal-nom" maxlength="60" placeholder="Autre nom" autocomplete="off"><button class="btn" data-act="calEqN">Ajouter</button></div>
    <button class="btn red block" style="margin-top:14px" data-act="calEqOk">Enregistrer l’équipe</button>
    <button class="btn ghost block" style="margin-top:8px" data-act="calSect" data-id="${esc(CE.id)}">Annuler</button>`);
}
function calAddSheet() {
  const com = [...new Set([...CAL_COMMUNES, ...calSects().map(r => r.commune)])], cur = S.calCom || com[0];
  sheet(`<h3 style="margin:0 0 12px">Ajouter des secteurs</h3>
    <label class="fld"><span>Commune</span><input class="inp" id="cal-com" maxlength="40" autocomplete="off" value="${esc(cur)}"></label>
    <div class="seg" style="margin:-4px 0 14px">${com.map(c => `<button data-act="calComSet" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <label class="fld"><span>Un secteur par ligne. Équipe après « : », rues après « | »</span><textarea class="inp" id="cal-txt" style="min-height:170px" placeholder="Secteur 1 : Nom Prénom, Nom Prénom | Rue de la Mairie, Grand-Rue&#10;Secteur 2"></textarea></label>
    <button class="btn red block" data-act="calAddOk">Ajouter</button>
    <button class="btn ghost block" style="margin-top:8px" data-act="close">Annuler</button>`);
}

/* ---------- actions ---------- */
Object.assign(ACT, {
  calCom(el) { S.calCom = el.dataset.c; calPaint(); },
  calF(el) { S.calF = el.dataset.k; calPaint(); },
  calSect(el) { calSectSheet(el.dataset.id); },
  calSt(el) { calDo({ k: 'st', rid: el.dataset.id, st: el.dataset.k }); },
  calAbs(el) {
    const l = $('#cal-num').value.split(/[,;\n]+/).map(x => x.trim().replace(/\s+/g, ' ')).filter(x => calSlug(x));
    if (!l.length) { toast('Indique au moins une adresse', true); return; }
    const txt = $('#cal-num').value; $('#cal-num').value = '';
    if (!calDo(...l.map(t => ({ k: 'abs', rid: el.dataset.id, aid: calSlug(t), t })))) $('#cal-num').value = txt;
  },
  calVu(el) { calDo({ k: 'vu', rid: el.dataset.id, aid: el.dataset.a }); },
  calSor(el) {
    const t = $('#cal-e').value.replace(/[\s€]/g, '').replace(',', '.'), d = $('#cal-d').value;
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(t)) { toast('Indique la somme, ex. 125,50 (ou 0)', true); return; }
    if (!d) { toast('Indique le jour de la sortie', true); return; }
    const v = $('#cal-e').value; $('#cal-e').value = '';
    if (calDo({ k: 'sor', rid: el.dataset.id, sid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), d, e: +t })) toast('Sortie ajoutée'); else $('#cal-e').value = v;
  },
  calSorDel(el) { if (confirm('Supprimer cette sortie et sa somme ?')) calDo({ k: 'sorDel', rid: el.dataset.id, sid: el.dataset.s }); },
  calEq(el) { const r = calSects().find(x => x.id === el.dataset.id); if (!S.admin || !r) return; CE = { id: r.id, eq: r.eq.slice() }; calEqSheet(); },
  calEqT(el) { const n = el.dataset.n, on = !CE.eq.includes(n); CE.eq = on ? [...CE.eq, n] : CE.eq.filter(x => x !== n); el.classList.toggle('on', on); },
  calEqN() { const n = $('#cal-nom').value.trim().replace(/\s+/g, ' '); if (n.length < 2) { toast('Indique un nom', true); return; } if (!CE.eq.includes(n)) CE.eq.push(n); calEqSheet(); },
  calRues(el) { if (S.admin) calRuesSheet(el.dataset.id); },
  calRuesOk(el) { const id = el.dataset.id, rues = [...new Set($('#cal-rl').value.split('\n').map(x => x.trim()).filter(Boolean))]; if (calDo({ k: 'rues', rid: id, rues })) { calSectSheet(id); toast('Rues enregistrées'); } },
  calEqOk() { const { id, eq } = CE; if (calDo({ k: 'eq', rid: id, eq })) { calSectSheet(id); toast('Équipe enregistrée'); } },
  calDel(el) { if (S.admin && confirm('Supprimer ce secteur, ses sorties et ses sommes pour tout le centre ?')) { closeSheet(); calDo({ k: 'del', rid: el.dataset.id }); } },
  calAdd: calAddSheet,
  calComSet(el) { $('#cal-com').value = el.dataset.c; },
  calAddOk() {
    const commune = $('#cal-com').value.trim().replace(/\s+/g, ' '), deja = calData().secteurs, vus = new Set();
    if (!calSlug(commune)) { toast('Indique la commune', true); return; }
    const l = calLire($('#cal-txt').value, commune).filter(o => !deja[o.rid] && !vus.has(o.rid) && vus.add(o.rid));
    if (!l.length) { toast('Aucun nouveau secteur à ajouter', true); return; }
    if (calDo(...l)) { closeSheet(); toast(l.length > 1 ? `${l.length} secteurs ajoutés` : 'Secteur ajouté'); }
  }
});

/* envoi et lecture en même temps que le reste de l'appli */
const calFlushOrig = flush;
flush = function () {
  const t = S.tree.find(x => x.p === calPath()), c = LS.get(calCle('data'), null);
  if (calOps().length) calFlush(); else if (t && t.s !== 'local' && (!c || c.p !== t.p || c.s !== t.s)) calPull(true);
  return calFlushOrig();
};
setInterval(() => { if (S.view === 'calend' && !document.hidden && navigator.onLine) { if (calOps().length) calFlush(); else calPull(); } }, 60000);

document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('.cal-rues')) S.calRuesO = e.target.open; }, true);

/* ---------- styles ---------- */
(function () {
  const st = document.createElement('style');
  st.textContent = `
.cal-bar{height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin-top:10px}
.cal-bar i{display:block;height:100%;border-radius:99px;background:var(--grn);transition:width .4s}
.cal-nb{font:800 26px/1 var(--cond)}
.cal-rues{margin-top:14px;padding:12px 14px;border-radius:14px;background:var(--panel);border:1px solid var(--line)}
.cal-rues summary{font-weight:700;cursor:pointer}
.cal-rues div{margin-top:8px;font-size:15px;line-height:1.6}
.cal-noms{display:flex;flex-wrap:wrap;gap:8px}
.cal-abs{color:var(--warnT)!important;font-weight:600}
.cal-big{width:44px;height:44px;margin:0 auto}`;
  document.head.appendChild(st);
})();
if (S.cfg && S.user && S.view === 'home') render();
