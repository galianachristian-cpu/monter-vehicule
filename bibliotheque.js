/* Bibliothèque numérique : doctrine SDIS 34, FOD / NOD, GDO, GTO.
   Reprend le mur de QR codes du centre. Chargé après le script principal (S, ACT, ico, sheet, saveConf…).
   Liste par défaut ci-dessous ; les changements du responsable vont dans config.json → biblio { id: fiche | { suppr: true } }.
   PDF joints (facultatifs) : bibliotheque/<id>.pdf dans le dépôt de données, gardés hors ligne pour les favoris. */

IC.book = '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h7M9 11h5"/>';
IC.star = '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>';
IC.ext = '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14L21 3"/>';
IC.search = '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>';
IC.off = '<path d="M12 2v13M7 10l5 5 5-5"/><path d="M5 21h14"/>';

const BIB_RUB = [
  { k: 'sdis', t: 'Doctrine SDIS 34', s: 'Référentiels et guides départementaux', c: '#3d8bff' },
  { k: 'fod', t: 'FOD et NOD', s: 'Fiches et notes opérationnelles départementales', c: '#e5232c' },
  { k: 'gdo', t: 'GDO', s: 'Guides de doctrine opérationnelle (national)', c: '#9aa1ad' },
  { k: 'gto', t: 'GTO', s: 'Guides de techniques opérationnelles (national)', c: '#ff8a3c' }
];
const BIB_INC = ['FPT', 'FMOGP'], BIB_FDF = ['CCF', 'CCFHP', 'CCFU', 'CCGC'];
const bibF = id => id ? 'https://drive.google.com/file/d/' + id + '/view' : '';
const BIB_DOSSIER_FOD = 'https://drive.google.com/drive/folders/1aTxYAKDgDbGNfTJJ8G5E5MaCaRB16Ngg';

/* [id, rubrique, sigle, titre, lien, mots-clés, engins, remarque] */
const BIB_DEFAUT = [
  ['sdis-manoeuvres', 'sdis', 'Référentiel', 'Manœuvres incendies', bibF('1dAnS_Fq0X7uw_xXhrmYsxeJvKoM8iOlO'), 'établissement lance tuyau division manoeuvre', [...BIB_INC, ...BIB_FDF]],
  ['sdis-sauvetages', 'sdis', 'Référentiel', 'Sauvetages et mises en sécurité', bibF('1Sqwrbrzy89VZ7zLljI24tf0c5nY4b18L'), 'sauvetage mise en sécurité victime', [...BIB_INC, 'VSRTU']],
  ['sdis-echelles', 'sdis', 'Référentiel', 'Échelles portables', bibF('1s8X8KnhnyhnDcQF1iYeeGSOReZVgQaCk'), 'échelle à coulisse crochets', BIB_INC],
  ['sdis-suap', 'sdis', 'Référentiel technique', 'Secours d’urgence aux personnes', bibF('1Y8RfxB7JeCw743jLeTi3ukvWA7CIaqJr'), 'suap secourisme rcp bilan victime', ['VSAV']],
  ['sdis-fli', 'sdis', 'Guide technique', 'Feu de liquides inflammables', bibF('12bbgHGiaOfhwhlb3mQexCcq6iMziCVn-'), 'fli mousse hydrocarbure émulseur', [...BIB_INC, 'CCGC']],
  ['sdis-vehicules', 'sdis', 'Guide opérationnel', 'Urgence sur les véhicules', bibF('1CJecOK3lHPk2KcUszETBwN9VTFjewpzR'), 'avp désincarcération véhicule électrique hybride gpl', ['VSRTU', ...BIB_INC]],
  ['sdis-deci', 'sdis', 'Référentiel', 'Défense extérieure contre l’incendie', bibF('1YtKPfcirML0XNbnn1-o7pFzNEYLKYmMw'), 'deci poteau bouche hydrant point d’eau citerne', [...BIB_INC, ...BIB_FDF]],
  ['sdis-lot-sauvetage', 'sdis', 'Référentiel', 'Lot de sauvetage et de protection contre les chutes', '', 'lspcc harnais corde chute', [...BIB_INC, 'VSRTU'], 'En cours de conception au SDIS 34'],
  ['sdis-binomes', 'sdis', 'Référentiel', 'Engagement des binômes', bibF('1yIZsAFTnqrFqdBk4JQCROV3Oxyn25ZL8'), 'binôme ari reconnaissance', BIB_INC],

  ['fod-dossier', 'fod', 'Dossier', 'Toutes les FOD et NOD', BIB_DOSSIER_FOD, 'dossier complet fiches notes', []],
  ['fod-violences', 'fod', 'FOD', 'Violence urbaine / SDI', BIB_DOSSIER_FOD, 'violences urbaines agression sdi', []],
  ['nod-msr-vea', 'fod', 'NOD', 'MSR VEA', BIB_DOSSIER_FOD, 'véhicule électrique batterie mise en sécurité', ['VSRTU', ...BIB_INC]],
  ['fod-feu-vea', 'fod', 'FOD', 'Feu VEA', BIB_DOSSIER_FOD, 'feu véhicule électrique batterie lithium', [...BIB_INC, 'VSRTU']],
  ['fod-attentats', 'fod', 'FOD', 'Attentats', BIB_DOSSIER_FOD, 'attentat tuerie nombreuses victimes', []],
  ['fod-hymenopteres', 'fod', 'FOD', 'Destruction hyménoptères', BIB_DOSSIER_FOD, 'guêpes frelons abeilles nid insectes', []],
  ['fod-helico', 'fod', 'FOD', 'Engagement hélico', BIB_DOSSIER_FOD, 'hélicoptère dragon hélitreuillage dz', ['VSAV']],
  ['fod-sinus', 'fod', 'FOD', 'SINUS', BIB_DOSSIER_FOD, 'sinus victimes nombreuses identification', ['VSAV']],
  ['fod-grand-froid', 'fod', 'FOD', 'Grand froid', BIB_DOSSIER_FOD, 'froid hypothermie sans abri', ['VSAV']],
  ['fod-fuite-gaz', 'fod', 'FOD', 'Fuite de gaz', BIB_DOSSIER_FOD, 'gaz fuite odeur explosion grdf', BIB_INC],
  ['fod-groupes', 'fod', 'FOD', 'Groupes constitués', BIB_DOSSIER_FOD, 'groupe colonne renfort', []],
  ['fod-infectieux', 'fod', 'FOD', 'Risque infectieux 2019', BIB_DOSSIER_FOD, 'infectieux covid épidémie protection', ['VSAV']],
  ['fod-ascenseurs', 'fod', 'FOD', 'Ascenseurs', BIB_DOSSIER_FOD, 'ascenseur cabine bloquée', [...BIB_INC, 'VSRTU']],
  ['fod-fli', 'fod', 'FOD', 'FLI', BIB_DOSSIER_FOD, 'feu liquides inflammables mousse', [...BIB_INC, 'CCGC']],
  ['fod-bouteilles-gaz', 'fod', 'FOD', 'Bouteilles de gaz', BIB_DOSSIER_FOD, 'bouteille gaz butane propane acétylène', BIB_INC],
  ['fod-drones', 'fod', 'FOD', 'Drones', BIB_DOSSIER_FOD, 'drone', []],
  ['fod-alim-fdf', 'fod', 'FOD', 'Mise en œuvre du groupe alim FDF', BIB_DOSSIER_FOD, 'feu de forêt alimentation groupe alim ccgc', BIB_FDF],
  ['fod-photovoltaique', 'fod', 'FOD', 'Panneaux photovoltaïques', BIB_DOSSIER_FOD, 'photovoltaïque solaire panneaux électricité toiture', BIB_INC],
  ['fod-moyens-lourds', 'fod', 'FOD', 'Mise en œuvre des moyens lourds FDF', BIB_DOSSIER_FOD, 'feu de forêt engins lourds bulldozer', BIB_FDF],
  ['fod-gaffe', 'fod', 'FOD', 'Gaffe isolante', BIB_DOSSIER_FOD, 'gaffe isolante électricité électrisation', [...BIB_INC, 'VSRTU']],

  ['gdo-structures', 'gdo', 'GDO', 'Les incendies de structures', bibF('1KlHeq7MTYANdUPIxoKIbMCrXRK41U7pE'), 'incendie bâtiment structure feu', BIB_INC],
  ['gdo-gaz', 'gdo', 'GDO', 'Intervention en présence de gaz', '', 'gaz fuite explosion', BIB_INC],
  ['gdo-electricite', 'gdo', 'GDO', 'Intervention en présence d’électricité', '', 'électricité transformateur électrisation', [...BIB_INC, 'VSRTU', 'GE']],
  ['gdo-ffen', 'gdo', 'GDO', 'Feu de forêt et d’espaces naturels', bibF('1uefUTZ3AUWUIF2ZysvEXSSBOhHMegs_9'), 'feu de forêt fdf espaces naturels végétation', BIB_FDF],
  ['gdo-fumees', 'gdo', 'GDO', 'Toxicité des fumées', bibF('1gfraapPl5mwFWrs-ROdLn9RTfAmeC7_l'), 'fumées toxicité décontamination cancer', BIB_INC],
  ['gdo-agricole', 'gdo', 'GDO', 'Intervention en milieu agricole', bibF('15Oe30N49_uffM_X2lhyxU8bdeibm31hn'), 'agricole ferme tracteur animaux vendanges co2', []],
  ['gdo-silos', 'gdo', 'GDO', 'Intervention dans les silos', bibF('17O4F_9lyeboujg6arsGXqM2fOYGIY6XX'), 'silo céréales poussières explosion', []],
  ['gdo-ssuap', 'gdo', 'GDO', 'Secours et soins d’urgence aux personnes', bibF('1ITqZ-v343LvLDX-Ks9xrkZfLdB7veXt9'), 'suap secourisme victime', ['VSAV']],
  ['gdo-commandement', 'gdo', 'GDO', 'Commandement et conduite des opérations', bibF('1t6NbrC7aZC6Ht_ChW09CUfIW-MFeJ8JN'), 'commandement soiec message chef d’agrès', []],
  ['gdo-ulm', 'gdo', 'GDO', 'Intervention sur les ULM', bibF('1HLwkz1FpFfCDywW6jVCYRhkpU54tGYBz'), 'ulm avion aéronef parachute', []],
  ['godr-vehicules', 'gdo', 'GODR', 'Intervention d’urgence sur les véhicules', bibF('1QqR3QWQ93yIU_Nnoyg62TiKwhTmEy7bF'), 'avp désincarcération véhicule électrique', ['VSRTU']],
  ['gdo-sncf', 'gdo', 'GDO', 'Modalités d’intervention sur le réseau SNCF', bibF('1A1q3VPN0BynbDDRcZRb9EwP6bepw5Ddw'), 'sncf train ferroviaire voie caténaire', []],

  ['gto-ffen', 'gto', 'GTO', 'Feux de forêts et d’espaces naturels', '', 'feu de forêt fdf espaces naturels', BIB_FDF, 'Titre à vérifier sur le mur'],
  ['gto-engagement', 'gto', 'GTO', 'Engagement en milieu vicié', bibF('1kauUKq3hm-22rTQPMa4QiruPJxb6fGXU'), 'ari engagement milieu vicié fumées', BIB_INC, 'Titre à vérifier sur le mur'],
  ['gto-etablissements', 'gto', 'GTO', 'Établissements et techniques d’extinction', '', 'établissement lance extinction tuyau', [...BIB_INC, ...BIB_FDF]],
  ['gto-sauvegarde', 'gto', 'GTO', 'Sauvegarde opérationnelle', '', 'sauvegarde bâches protection biens', BIB_INC],
  ['gto-sauvetages', 'gto', 'GTO', 'Sauvetages et mises en sécurité', '', 'sauvetage mise en sécurité', [...BIB_INC, 'VSRTU']]
].map(([id, rub, sigle, titre, url, mots, types, note]) => ({ id, rub, sigle, titre, url, mots, types, note: note || '' }));

/* ---------- liste effective (défaut + changements du responsable) ---------- */
function bibDocs() {
  const o = (S.conf && S.conf.biblio && typeof S.conf.biblio === 'object') ? S.conf.biblio : {};
  const out = BIB_DEFAUT.filter(d => !(o[d.id] && o[d.id].suppr)).map(d => o[d.id] ? Object.assign({}, d, o[d.id], { id: d.id }) : d);
  Object.keys(o).forEach(id => { if (!BIB_DEFAUT.some(d => d.id === id) && o[id] && !o[id].suppr && o[id].titre) out.push(Object.assign({ id, rub: 'sdis', sigle: '', url: '', mots: '', types: [], note: '' }, o[id], { id })); });
  return out;
}
const bibDoc = id => bibDocs().find(d => d.id === id);
const bibRub = k => BIB_RUB.find(r => r.k === k) || BIB_RUB[0];
const bibFavs = () => LS.get('mv.bibFav', []);
const bibIsFav = id => bibFavs().includes(id);
const bibNorm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[’']/g, ' ');
const bibDriveId = u => { const m = String(u || '').match(/\/(?:file\/d|folders)\/([A-Za-z0-9_-]{10,})/); return m ? m[1] : ''; };
const bibOk = d => !!(d.url || d.fichier);
function bibMatch(d, q) {
  const words = bibNorm(q).split(/\s+/).filter(Boolean); if (!words.length) return true;
  const hay = bibNorm([d.titre, d.sigle, bibRub(d.rub).t, d.mots, d.note].join(' '));
  return words.every(w => hay.includes(w));
}

/* ---------- hors ligne (PDF joints) ---------- */
const BIB_CACHE = 'mv-biblio';
const bibCacheKey = (p, s) => new URL('bib-cache/' + p + '?s=' + encodeURIComponent(s || ''), location.href).href;
const bibSha = p => { const t = S.tree.find(x => x.p === p); return t ? t.s : ''; };
const bibOff = () => LS.get('mv.bibOff', {});            // chemin du PDF -> sha gardé
async function bibCached(p) {
  if (!p || !('caches' in window)) return null;
  const s = bibOff()[p]; if (s === undefined) return null;
  try { const r = await (await caches.open(BIB_CACHE)).match(bibCacheKey(p, s)); return r ? await r.blob() : null; } catch (e) { return null; }
}
async function bibFetchPdf(p) {
  const u = await Store().imageUrl(p);
  const b = await (await fetch(u)).blob();
  if (u.startsWith('blob:')) URL.revokeObjectURL(u);
  return new Blob([b], { type: 'application/pdf' });
}
async function bibKeep(p) {
  if (!p || !('caches' in window)) return false;
  const s = bibSha(p) || 'x', off = bibOff();
  if (off[p] === s && await bibCached(p)) return true;
  const b = await bibFetchPdf(p), c = await caches.open(BIB_CACHE);
  if (off[p] !== undefined) await c.delete(bibCacheKey(p, off[p]));
  await c.put(bibCacheKey(p, s), new Response(b, { headers: { 'Content-Type': 'application/pdf' } }));
  off[p] = s; LS.set('mv.bibOff', off); return true;
}
async function bibDrop(p) {
  const off = bibOff(); if (off[p] === undefined) return;
  try { await (await caches.open(BIB_CACHE)).delete(bibCacheKey(p, off[p])); } catch (e) {}
  delete off[p]; LS.set('mv.bibOff', off);
}
let bibWarmBusy = false;
async function bibWarm() {                     // garde à jour les PDF des favoris
  if (bibWarmBusy || !navigator.onLine || !S.cfg) return; bibWarmBusy = true;
  const favs = bibFavs(), docs = bibDocs(); let n = 0;
  for (const d of docs) if (d.fichier && favs.includes(d.id)) { try { if (bibOff()[d.fichier] !== (bibSha(d.fichier) || 'x')) { await bibKeep(d.fichier); n++; } } catch (e) {} }
  bibWarmBusy = false;
  if (n && S.view === 'biblio') bibPaint();
}

/* ---------- ouverture ---------- */
async function bibOpen(id) {
  const d = bibDoc(id); if (!d) return;
  if (!bibOk(d)) { toast(d.note || 'Lien pas encore renseigné', true); return; }
  const recent = LS.get('mv.bibRecent', []).filter(x => x !== id); recent.unshift(id); LS.set('mv.bibRecent', recent.slice(0, 6));
  if (d.fichier) {
    const w = window.open('', '_blank');                  // ouvert tout de suite (sinon bloqué par le téléphone)
    try {
      let b = await bibCached(d.fichier);
      if (!b && d.url && navigator.onLine) { if (w) w.location.href = d.url; else location.href = d.url; return; }
      if (!b) { b = await bibFetchPdf(d.fichier); if (bibIsFav(id)) bibKeep(d.fichier).catch(() => {}); }
      const u = URL.createObjectURL(b);
      if (w) w.location.href = u; else location.href = u;
      setTimeout(() => URL.revokeObjectURL(u), 60000);
    } catch (e) {
      if (w) w.close();
      if (d.url && navigator.onLine) window.open(d.url, '_blank', 'noopener');
      else toast(navigator.onLine ? 'Document illisible' : 'Hors ligne : document pas gardé sur ce téléphone', true);
    }
    return;
  }
  if (!navigator.onLine) toast('Hors ligne : ce lien demande du réseau', true);
  window.open(d.url, '_blank', 'noopener');
}

/* ---------- vues ---------- */
function bibRow(d, opt = {}) {
  const r = bibRub(d.rub), fav = bibIsFav(d.id), ok = bibOk(d), off = d.fichier && bibOff()[d.fichier] !== undefined;
  const sub = !ok ? `<span class="bib-warn">${esc(d.note || 'Lien à compléter')}</span>`
    : [opt.rub ? r.t : '', d.url && d.url.includes('/folders/') && d.id !== 'fod-dossier' ? 'Dans le dossier FOD / NOD' : '', d.note].filter(Boolean).map(esc).join(' · ');
  return `<div class="bib-li${ok ? '' : ' dim'}" style="--rc:${r.c}">
    <button class="bib-main" data-act="bibOpen" data-id="${esc(d.id)}">
      ${d.sigle ? `<span class="bib-sig">${esc(d.sigle)}</span>` : ''}
      <span class="lt">${esc(d.titre)}</span>
      ${sub || off ? `<span class="ls">${off ? `<span class="bib-off">${ico('off')} hors ligne</span> ` : ''}${sub}</span>` : ''}
    </button>
    <button class="bib-star${fav ? ' on' : ''}" data-act="bibFav" data-id="${esc(d.id)}" aria-label="${fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}">${ico('star')}</button>
  </div>`;
}
function bibListHtml() {
  const docs = bibDocs(), q = (S.bibQ || '').trim(), rub = S.bibRub || 'all', favs = bibFavs();
  if (q) {
    const hits = docs.filter(d => bibMatch(d, q));
    return hits.length ? `<div class="sec-t"><b>${hits.length} résultat${hits.length > 1 ? 's' : ''}</b><span class="ln"></span></div><div class="list">${hits.map(d => bibRow(d, { rub: true })).join('')}</div>`
      : `<div class="empty">${ico('search')}<div class="big">Rien trouvé</div><div class="small">Essaie un autre mot : gaz, silo, photovoltaïque, ARI…</div></div>`;
  }
  if (S.bibType) {
    const t = S.bibType, ds = docs.filter(d => (d.types || []).includes(t));
    return `<div class="sec-t"><b>Pour ${esc(TYPES[t] || t)}</b><span class="ln"></span>${ds.length}</div><div class="list">${ds.map(d => bibRow(d, { rub: true })).join('')}</div>
      <button class="btn ghost block" style="margin-top:10px" data-act="bibRub" data-k="all">Toute la bibliothèque</button>`;
  }
  if (rub === 'fav') {
    const f = docs.filter(d => favs.includes(d.id));
    return f.length ? `<div class="list" style="margin-top:14px">${f.map(d => bibRow(d, { rub: true })).join('')}</div>
      <p class="small muted" style="margin:10px 2px 0">Les PDF joints par le responsable sont gardés sur le téléphone pour les favoris. Les liens Drive demandent du réseau.</p>`
      : `<div class="empty">${ico('star')}<div class="big">Pas encore de favoris</div><div class="small">Touche l’étoile d’une fiche pour la retrouver ici.</div></div>`;
  }
  return BIB_RUB.filter(r => rub === 'all' || rub === r.k).map(r => {
    const ds = docs.filter(d => d.rub === r.k); if (!ds.length) return '';
    return `<div class="sec-t" style="--rc:${r.c}"><i class="bib-dot"></i><b>${esc(r.t)}</b><span class="ln"></span>${ds.length}</div>
      ${rub === r.k ? `<p class="small muted" style="margin:-6px 2px 10px">${esc(r.s)}</p>` : ''}
      <div class="list">${ds.map(d => bibRow(d)).join('')}</div>`;
  }).join('');
}
function viewBiblio() {
  const rub = S.bibRub || 'all', nf = bibFavs().length;
  const recent = LS.get('mv.bibRecent', []).map(bibDoc).filter(Boolean).slice(0, 3);
  setTimeout(bibWarm, 800);
  return `<div class="wz-h" style="margin-top:6px">Bibliothèque</div>
  <p class="small muted" style="margin:0 2px 12px">Le mur de QR codes du centre, sans avoir à scanner.</p>
  <label class="bib-q">${ico('search')}<input id="bib-q" type="search" placeholder="Rechercher : gaz, silo, photovoltaïque…" value="${esc(S.bibQ || '')}" autocomplete="off"></label>
  <div class="chips" style="margin-top:10px">
    <button class="chip ${rub === 'all' ? 'on' : ''}" data-act="bibRub" data-k="all">Tout</button>
    <button class="chip ${rub === 'fav' ? 'on' : ''}" data-act="bibRub" data-k="fav">★ Favoris${nf ? ' ' + nf : ''}</button>
    ${BIB_RUB.map(r => `<button class="chip ${rub === r.k ? 'on' : ''}" data-act="bibRub" data-k="${r.k}">${esc(r.t)}</button>`).join('')}
  </div>
  ${recent.length && rub === 'all' && !S.bibQ && !S.bibType ? `<div class="sec-t"><b>Consultés récemment</b><span class="ln"></span></div><div class="list">${recent.map(d => bibRow(d, { rub: true })).join('')}</div>` : ''}
  <div id="bib-list">${bibListHtml()}</div>
  <div style="height:30px"></div>`;
}
function bibPaint() { const l = document.getElementById('bib-list'); if (l) l.innerHTML = bibListHtml(); else if (S.view === 'biblio') render(); }

/* sur la fiche d'un engin */
function bibVehBlock(v) {
  const ds = bibDocs().filter(d => (d.types || []).includes(v.type) && d.id !== 'fod-dossier');
  if (!ds.length) return '';
  const favs = bibFavs(); ds.sort((a, b) => (favs.includes(b.id) - favs.includes(a.id)) || (bibOk(b) - bibOk(a)));
  const show = ds.slice(0, 5);
  return `<div class="sec-t"><b>Documentation</b><span class="ln"></span>${ds.length}</div>
  <div class="list">${show.map(d => bibRow(d, { rub: true })).join('')}</div>
  <button class="btn ghost block" style="margin-top:8px" data-act="bibVeh" data-t="${esc(v.type)}">${ico('book')} ${ds.length > show.length ? `Les ${ds.length} documents pour ce type d’engin` : 'Ouvrir la bibliothèque'}</button>`;
}

/* ---------- espace responsable ---------- */
function bibAdmSheet() {
  const docs = bibDocs(), vides = docs.filter(d => !bibOk(d)).length;
  sheet(`<h3>Bibliothèque</h3>
  <p class="muted small" style="margin-top:0">${docs.length} fiches${vides ? ` · <b class="bad">${vides} lien${vides > 1 ? 's' : ''} à compléter</b>` : ''}. Les changements s’appliquent à tous les téléphones.</p>
  ${BIB_RUB.map(r => { const ds = docs.filter(d => d.rub === r.k); return `<div class="sec-t" style="--rc:${r.c};margin-top:16px"><i class="bib-dot"></i><b>${esc(r.t)}</b><span class="ln"></span>${ds.length}</div>
    <div class="list">${ds.map(d => `<button class="li" data-act="bibEdit" data-id="${esc(d.id)}"><div class="grow" style="min-width:0"><div class="lt" style="white-space:normal">${d.sigle ? `<span class="bib-sig">${esc(d.sigle)}</span> ` : ''}${esc(d.titre)}</div><div class="ls">${bibOk(d) ? (d.fichier ? 'PDF joint' + (d.url ? ' + lien' : '') : esc(d.url.replace(/^https?:\/\//, '').slice(0, 42) + '…')) : '<span class="bib-warn">Lien à compléter</span>'}</div></div>${ico('chev', 'chev')}</button>`).join('')}</div>`; }).join('')}
  <button class="btn block" style="margin-top:14px" data-act="bibEdit" data-id="">${ico('plus')} Ajouter une fiche</button>
  ${S.conf.biblio && Object.keys(S.conf.biblio).length ? `<button class="btn ghost block" style="margin-top:8px" data-act="bibReset">Remettre la liste d’origine</button>` : ''}
  <button class="btn ghost block" style="margin-top:8px" data-act="close">Fermer</button>`);
}
let BE = null;                                   // fiche en cours de modification
function bibEditSheet(id) {
  if (id !== undefined) { const d = id ? bibDoc(id) : null; BE = d ? JSON.parse(JSON.stringify(d)) : { id: '', rub: S.bibRub && BIB_RUB.some(r => r.k === S.bibRub) ? S.bibRub : 'sdis', sigle: '', titre: '', url: '', mots: '', types: [], note: '' }; BE.isNew = !d; BE.pdf = null; }
  const d = BE;
  sheet(`<h3>${d.isNew ? 'Nouvelle fiche' : 'Modifier la fiche'}</h3>
  <label class="fld"><span>Rubrique</span><select class="inp" id="be-rub">${BIB_RUB.map(r => `<option value="${r.k}" ${d.rub === r.k ? 'selected' : ''}>${esc(r.t)}</option>`).join('')}</select></label>
  <label class="fld"><span>Sigle (facultatif : FOD, NOD, GDO, Référentiel…)</span><input class="inp" id="be-sig" value="${esc(d.sigle)}"></label>
  <label class="fld"><span>Titre</span><input class="inp" id="be-tit" value="${esc(d.titre)}"></label>
  <label class="fld"><span>Lien (adresse du QR code, Drive…)</span><input class="inp" id="be-url" type="url" inputmode="url" placeholder="https://…" value="${esc(d.url)}"></label>
  <button class="btn sm ghost" data-act="bibScanUrl" style="margin:-6px 0 12px">${ico('qr')} Scanner le QR code du mur</button>
  <label class="fld"><span>Mots-clés pour la recherche</span><input class="inp" id="be-mots" value="${esc(d.mots)}" placeholder="gaz, fuite, explosion…"></label>
  <label class="fld"><span>Remarque (facultatif)</span><input class="inp" id="be-note" value="${esc(d.note)}" placeholder="En cours de conception…"></label>
  <div class="fld"><span>Afficher sur la fiche de ces engins</span><div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${Object.keys(TYPES).map(t => `<button class="chip ${(d.types || []).includes(t) ? 'on' : ''}" data-act="bibType" data-t="${t}">${esc(t)}</button>`).join('')}</div></div>
  <div class="fld"><span>PDF joint (pour la lecture hors ligne)</span>
    ${d.pdf ? `<div class="card small">${ico('note')} ${esc(d.pdf.name)} · ${(d.pdf.size / 1048576).toFixed(1)} Mo <b>(envoyé à l’enregistrement)</b></div>`
      : d.fichier ? `<div class="card small">${ico('check')} PDF joint · <button class="btn sm ghost" data-act="bibPdfDel">Retirer</button></div>` : ''}
    <button class="btn sm" style="margin-top:6px" data-act="bibPdf">${ico('dl')} ${d.fichier || d.pdf ? 'Remplacer le PDF' : 'Joindre un PDF'}</button></div>
  <button class="btn red block" data-act="bibSave">${ico('check')} Enregistrer</button>
  ${d.isNew ? '' : `<button class="btn ghost block" style="margin-top:8px;color:var(--badT)" data-act="bibDel">${ico('trash')} Supprimer cette fiche</button>`}
  <button class="btn ghost block" style="margin-top:8px" data-act="bibAdm">Retour à la liste</button>`);
}
function bibReadForm() {
  if (!BE) return; const g = id => { const el = document.getElementById(id); return el ? el.value : null; };
  [['rub', 'be-rub'], ['sigle', 'be-sig'], ['titre', 'be-tit'], ['url', 'be-url'], ['mots', 'be-mots'], ['note', 'be-note']].forEach(([k, id]) => { const v = g(id); if (v !== null) BE[k] = v.trim(); });
}
async function bibSaveOverride(id, val) {
  const o = Object.assign({}, S.conf.biblio || {});
  if (val === null) delete o[id]; else o[id] = val;
  return saveConf(Object.assign({}, S.conf, { biblio: o }));
}
function bibDiff(d) {                         // ne garde que ce qui change par rapport à la liste d'origine
  const base = BIB_DEFAUT.find(x => x.id === d.id), keys = ['rub', 'sigle', 'titre', 'url', 'mots', 'types', 'note', 'fichier'];
  const out = {}; keys.forEach(k => { const v = d[k] === undefined ? (k === 'types' ? [] : '') : d[k]; if (!base || JSON.stringify(base[k] === undefined ? (k === 'types' ? [] : '') : base[k]) !== JSON.stringify(v)) out[k] = v; });
  return base && !Object.keys(out).length ? null : out;
}

/* ---------- actions ---------- */
Object.assign(ACT, {
  bibRub(el) { S.bibRub = el.dataset.k; S.bibQ = ''; S.bibType = null; render(); },
  bibOpen(el) { bibOpen(el.dataset.id); },
  bibVeh(el) { S.bibRub = 'all'; S.bibQ = ''; S.bibType = el.dataset.t; closeSheet(); go('biblio'); },
  async bibFav(el) {
    const id = el.dataset.id, f = bibFavs(), on = !f.includes(id);
    LS.set('mv.bibFav', on ? [...f, id] : f.filter(x => x !== id));
    el.classList.toggle('on', on); if (navigator.vibrate) navigator.vibrate(8);
    const d = bibDoc(id);
    if (d && d.fichier) {
      if (on) { try { await bibKeep(d.fichier); toast('Favori gardé hors ligne'); } catch (e) { toast('Favori ajouté (PDF à télécharger avec du réseau)'); } }
      else bibDrop(d.fichier);
    } else toast(on ? 'Ajouté aux favoris' : 'Retiré des favoris');
    if (S.view === 'biblio' && (S.bibRub === 'fav' || !S.bibQ)) { const y = window.scrollY; render(); window.scrollTo(0, y); }
  },
  bibAdm() { if (!S.admin) return; bibAdmSheet(); },
  bibEdit(el) { if (!S.admin) return; bibEditSheet(el.dataset.id); },
  bibType(el) { bibReadForm(); const t = el.dataset.t, ts = BE.types || []; BE.types = ts.includes(t) ? ts.filter(x => x !== t) : [...ts, t]; bibEditSheet(); },
  bibPdf() {
    bibReadForm();
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/pdf,.pdf';
    inp.onchange = () => { const f = inp.files && inp.files[0]; if (!f) return;
      if (f.size > 25 * 1048576) { toast('PDF trop lourd (25 Mo maximum)', true); return; }
      BE.pdf = f; if (!BE.titre) BE.titre = f.name.replace(/\.pdf$/i, ''); bibEditSheet(); };
    inp.click();
  },
  bibPdfDel() { bibReadForm(); BE.fichierOld = BE.fichier; BE.fichier = ''; bibEditSheet(); },
  bibScanUrl() { bibReadForm(); S.bibScan = true; openQrScan('bib'); },
  async bibSave(el) {
    bibReadForm(); const d = BE;
    if (!d.titre) { toast('Il faut un titre', true); return; }
    if (d.url && !/^https?:\/\//i.test(d.url)) d.url = 'https://' + d.url;
    if (d.isNew) d.id = slug(d.titre).slice(0, 24) + '-' + Date.now().toString(36);
    el.disabled = true; el.innerHTML = ico('sync') + ' Enregistrement…';
    try {
      if (d.pdf) {
        const path = 'bibliotheque/' + d.id + '.pdf';
        const b64 = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = ko; r.readAsDataURL(d.pdf); });
        const st = Store(), prev = bibSha(path);
        if (st === GH) { const s = await GH.put(path, b64, 'Bibliothèque : ' + d.titre, prev && prev !== 'local' ? prev : undefined); treeAdd(path, s); }
        else { await st.putImage(path, 'data:application/pdf;base64,' + b64); treeAdd(path, 'img'); }
        d.fichier = path;
      }
      if (d.fichierOld && !d.fichier) { const s = bibSha(d.fichierOld); bibDrop(d.fichierOld); if (s) try { await Store().del(d.fichierOld, s, 'Bibliothèque : PDF retiré'); treeDel(d.fichierOld); } catch (e) {} }
      const ok = await bibSaveOverride(d.id, bibDiff(d));
      if (ok) { if (d.fichier && bibIsFav(d.id)) bibKeep(d.fichier).catch(() => {}); BE = null; bibAdmSheet(); }
      else { el.disabled = false; el.innerHTML = ico('check') + ' Enregistrer'; }
    } catch (e) { toast(e.message || 'Envoi impossible', true); el.disabled = false; el.innerHTML = ico('check') + ' Enregistrer'; }
  },
  async bibDel() {
    if (!BE || !confirm('Supprimer « ' + BE.titre + ' » de la bibliothèque ?')) return;
    const isBase = BIB_DEFAUT.some(x => x.id === BE.id);
    if (await bibSaveOverride(BE.id, isBase ? { suppr: true } : null)) { BE = null; bibAdmSheet(); }
  },
  async bibReset() {
    if (!confirm('Remettre la liste d’origine ? Les liens modifiés et les fiches ajoutées seront perdus (les PDF joints restent dans le dépôt).')) return;
    if (await saveConf(Object.assign({}, S.conf, { biblio: {} }))) bibAdmSheet();
  }
});

/* le scanner QR de l'appli sert aussi à lire l'adresse d'une fiche du mur */
const bibOnQrOrig = onQr;
onQr = async function (txt) {
  if (QRS.mode === 'bib' && BE) {
    closeQr(); S.bibScan = false;
    if (/^https?:\/\//i.test(String(txt).trim())) { BE.url = String(txt).trim(); toast('Lien lu ✔'); } else toast('Ce QR code ne contient pas de lien', true);
    bibEditSheet(); return;
  }
  // un QR code du mur scanné depuis l'accueil : on propose la fiche
  const t = String(txt).trim(), d = t && bibDocs().find(x => x.url && (x.url === t || bibDriveId(x.url) && bibDriveId(x.url) === bibDriveId(t)));
  if (d && QRS.mode !== 'assoc') {
    if (navigator.vibrate) navigator.vibrate(60);
    closeQr();
    sheet(`<h3>Fiche de la bibliothèque</h3><div class="list">${bibRow(d, { rub: true })}</div>
      <button class="btn ghost block" style="margin-top:10px" data-act="nav" data-v="biblio">${ico('book')} Toute la bibliothèque</button>
      <button class="btn ghost block" style="margin-top:8px" data-act="close">Fermer</button>`);
    return;
  }
  return bibOnQrOrig(txt);
};

document.addEventListener('input', e => {
  if (e.target.id === 'bib-q') { S.bibQ = e.target.value; S.bibType = null; bibPaint(); }
});

/* ---------- styles ---------- */
(function () {
  const st = document.createElement('style');
  st.textContent = `
.bib-q{display:flex;align-items:center;gap:10px;min-height:50px;padding:0 14px;border-radius:14px;background:var(--field);border:1px solid var(--line2)}
.bib-q:focus-within{border-color:var(--red2);box-shadow:0 0 0 3px rgba(229,35,44,.2)}
.bib-q .ico{color:var(--mut);flex:none}
.bib-q input{flex:1;min-width:0;background:none;border:0;outline:none;font-size:16px;color:var(--txt);height:48px}
.bib-li{display:flex;align-items:stretch;border-radius:16px;background:var(--panel);border:1px solid var(--line);border-left:4px solid var(--rc);overflow:hidden}
.bib-li.dim{opacity:.62}
.bib-main{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:11px 12px;text-align:left}
.bib-main:active{background:var(--panel2)}
.bib-main .lt{font-weight:700;white-space:normal;line-height:1.25}
.bib-main .ls{font-size:12.5px;color:var(--mut)}
.bib-sig{display:inline-block;font:800 10.5px/1 var(--cond);letter-spacing:.08em;text-transform:uppercase;color:var(--rc,var(--mut));margin-bottom:2px}
.bib-star{flex:none;width:52px;display:grid;place-items:center;color:var(--mut2);border-left:1px solid var(--line)}
.bib-star .ico{width:22px;height:22px}
.bib-star.on{color:#ffc21f}
.bib-star.on .ico{fill:#ffc21f}
.bib-warn{color:var(--warnT);font-weight:600}
.bib-off{color:var(--okT);font-weight:700;display:inline-flex;align-items:center;gap:3px}
.bib-off .ico{width:13px;height:13px}
.sec-t .bib-dot{width:10px;height:10px;border-radius:3px;background:var(--rc);flex:none}
.nav .in{grid-template-columns:repeat(5,1fr)!important}`;
  document.head.appendChild(st);
})();

if (S.view === 'veh' || S.view === 'biblio') render();
