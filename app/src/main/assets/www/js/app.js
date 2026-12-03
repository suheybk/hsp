import {
  LANGS, lang, setLang, t, pick, applyDir, store, esc, fmtSize, docUrl, viewerUrl,
  docsMeta, saveDocsMeta, loadPdfjs, docParams, putPages, dropPages, searchPages,
} from './common.js';
import { CATALOG, findStd } from './catalog.js';

const N = window.Native || null;
const $ = (id) => document.getElementById(id);
const top = $('top');
const view = $('view');
const tabs = $('tabs');
const strip = $('strip');

const downloads = new Map(); // docId -> {name, got, total}
let indexState = null;       // {id, a, b}
let indexQueue = [];
let indexing = false;
let searchSeq = 0;

// ------------------------------------------------------------------- documents

function reconcile() {
  let list = docsMeta();
  if (N) {
    let files = [];
    try { files = JSON.parse(N.listDocs()); } catch (e) { files = []; }
    const onDisk = new Map(files.map((f) => [f.id, f.size]));
    for (const d of list) if (!onDisk.has(d.id)) dropPages(d.id).catch(() => {});
    list = list.filter((d) => onDisk.has(d.id));
    for (const [id, size] of onDisk) {
      if (!list.some((d) => d.id === id)) {
        const cut = id.lastIndexOf('-');
        list.push({ id, std: id.slice(0, cut), name: id + '.pdf', size, added: Number(id.slice(cut + 1)) || Date.now(), pages: 0, indexed: false });
      }
    }
    saveDocsMeta(list);
  }
  return list;
}

function docsOf(std) {
  return docsMeta().filter((d) => d.std === std).sort((a, b) => b.added - a.added);
}

function updateDoc(id, patch) {
  const list = docsMeta();
  const d = list.find((x) => x.id === id);
  if (d) { Object.assign(d, patch); saveDocsMeta(list); }
}

function removeDoc(id) {
  if (N) N.deleteDoc(id);
  saveDocsMeta(docsMeta().filter((d) => d.id !== id));
  store.set('bookmarks', store.get('bookmarks', []).filter((b) => b.doc !== id));
  const pos = store.get('pos', {});
  delete pos[id];
  store.set('pos', pos);
  indexQueue = indexQueue.filter((x) => x !== id);
  dropPages(id).catch(() => {});
}

// -------------------------------------------------------------------- indexing

function queueIndex() {
  for (const d of docsMeta()) {
    if (!d.indexed && !indexQueue.includes(d.id)) indexQueue.push(d.id);
  }
  runIndex();
}

async function runIndex() {
  if (indexing) return;
  indexing = true;
  try {
    while (indexQueue.length) {
      const id = indexQueue.shift();
      if (!docsMeta().some((d) => d.id === id)) continue;
      try {
        await indexDoc(id);
      } catch (e) {
        updateDoc(id, { indexed: true, failed: true });
      }
      indexState = null;
      paintStrip();
      softRefresh();
    }
  } finally {
    indexing = false;
  }
}

async function indexDoc(id) {
  const lib = await loadPdfjs();
  const task = lib.getDocument(docParams(docUrl(id)));
  const doc = await task.promise;
  try {
    const total = doc.numPages;
    updateDoc(id, { pages: total });
    await dropPages(id);
    let rows = [];
    let chars = 0;
    for (let p = 1; p <= total; p++) {
      if (!docsMeta().some((d) => d.id === id)) return; // deleted meanwhile
      const page = await doc.getPage(p);
      const tc = await page.getTextContent();
      let text = '';
      for (const it of tc.items) {
        if (typeof it.str !== 'string') continue;
        text += it.str + (it.hasEOL ? ' ' : (it.str.endsWith(' ') ? '' : ' '));
      }
      text = text.replace(/\s+/g, ' ').trim();
      page.cleanup();
      if (text) { rows.push({ doc: id, page: p, text }); chars += text.length; }
      if (rows.length >= 20) { await putPages(rows); rows = []; }
      if (p % 3 === 0 || p === total) {
        indexState = { id, a: p, b: total };
        paintStrip();
      }
    }
    if (rows.length) await putPages(rows);
    updateDoc(id, { indexed: true, failed: false, noText: chars < 40 });
  } finally {
    await task.destroy();
  }
}

// ---------------------------------------------------------------- native events

window.__native = (evt, p) => {
  if (evt === 'download-start') {
    downloads.set(p.docId, { name: p.name, got: 0, total: -1 });
    paintStrip();
  } else if (evt === 'download-progress') {
    const d = downloads.get(p.docId);
    if (d) { d.got = p.got; d.total = p.total; paintStrip(); }
  } else if (evt === 'download-done') {
    downloads.delete(p.docId);
    const list = docsMeta();
    if (!list.some((d) => d.id === p.docId)) {
      list.push({ id: p.docId, std: p.stdId, name: p.name || (p.docId + '.pdf'), size: p.size, added: Date.now(), pages: 0, indexed: false });
      saveDocsMeta(list);
    }
    toast(t('saved', { name: p.name }));
    paintStrip();
    softRefresh();
    queueIndex();
  } else if (evt === 'download-error') {
    downloads.delete(p.docId);
    const m = String(p.message || '');
    let why = t('errNet');
    if (m === 'not-pdf' || m === 'empty') why = t('errNotPdf');
    else if (m === 'too-large') why = t('errLarge');
    toast(t('dlError') + ' — ' + why, 5000);
    paintStrip();
  } else if (evt === 'browser-closed') {
    softRefresh();
  }
};

function paintStrip() {
  let text = '';
  let pct = 0;
  if (downloads.size) {
    const d = downloads.values().next().value;
    text = t('downloading', { name: d.name });
    if (d.total > 0) { pct = Math.min(100, (d.got / d.total) * 100); text += '  ' + Math.round(pct) + '%'; }
    else if (d.got > 0) text += '  ' + fmtSize(d.got);
  } else if (indexState) {
    text = t('indexing', { a: indexState.a, b: indexState.b });
    pct = (indexState.a / indexState.b) * 100;
  }
  if (!text) { strip.hidden = true; return; }
  strip.hidden = false;
  strip.innerHTML = esc(text) + '<i style="width:' + pct.toFixed(1) + '%"></i>';
}

// --------------------------------------------------------------------- UI bits

let toastTimer = 0;
function toast(msg, ms) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms || 2600);
}

function confirmSheet(message, yesLabel, onYes) {
  const m = $('modal');
  m.innerHTML = '<div class="sheet"><p>' + esc(message) + '</p><div class="two">'
    + '<button class="btn" data-no>' + esc(t('cancel')) + '</button>'
    + '<button class="btn danger primary" data-yes>' + esc(yesLabel) + '</button></div></div>';
  m.hidden = false;
  m.onclick = (e) => {
    if (e.target === m || e.target.closest('[data-no]')) { m.hidden = true; return; }
    if (e.target.closest('[data-yes]')) { m.hidden = true; onYes(); }
  };
}

function route() {
  const h = location.hash.replace(/^#/, '');
  if (h.startsWith('s/')) return { name: 'std', id: h.slice(2) };
  if (h === 'q') return { name: 'search' };
  if (h === 'b') return { name: 'bookmarks' };
  if (h === 'a') return { name: 'about' };
  return { name: 'library' };
}

function paintTop(r) {
  const langs = '<div class="langs">' + LANGS.map((l) => (
    '<button data-lang="' + l + '" aria-pressed="' + (l === lang()) + '">' + l + '</button>')).join('') + '</div>';
  if (r.name === 'std') {
    const s = findStd(r.id);
    top.innerHTML = '<button class="back" data-back aria-label="' + esc(t('back')) + '">&#8592;</button>'
      + '<div class="ttl"><h1>' + esc(s.abbr === '+' ? pick(s.title) : s.abbr) + '</h1></div>';
  } else {
    top.innerHTML = '<div class="ttl"><h1>' + esc(t('appName')) + '</h1><div class="sub">' + esc(t('tagline')) + '</div></div>' + langs;
  }
}

function paintTabs(r) {
  const items = [
    ['library', '', '&#9776;', 'navLibrary'],
    ['search', 'q', '&#8981;', 'navSearch'],
    ['bookmarks', 'b', '&#9734;', 'navBookmarks'],
    ['about', 'a', '&#9432;', 'navAbout'],
  ];
  const cur = r.name === 'std' ? 'library' : r.name;
  tabs.innerHTML = items.map(([name, hash, ic, key]) => (
    '<button data-tab="' + hash + '"' + (name === cur ? ' aria-current="page"' : '') + '><span class="ic">' + ic + '</span>' + esc(t(key)) + '</button>')).join('');
}

function badge(s) {
  return '<span class="badge' + (s.abbr === '+' ? ' plus' : '') + '" style="background:' + s.color + '">' + esc(s.abbr) + '</span>';
}

// ----------------------------------------------------------------------- views

function viewLibrary() {
  const metas = docsMeta();
  let html = N ? '' : '<div class="notice">' + esc(t('noNative')) + '</div>';
  for (const s of CATALOG) {
    const n = metas.filter((d) => d.std === s.id).length;
    html += '<button class="card" data-std="' + s.id + '">' + badge(s)
      + '<span class="body"><span class="name">' + esc(pick(s.title)) + '</span>'
      + '<span class="meta' + (n ? ' has' : '') + '" style="display:block">' + esc(n ? t('docsCount', { n }) : (s.id === 'other' ? pick(s.desc) : t('noDocs'))) + '</span></span>'
      + '<span class="chev">&#8250;</span></button>';
  }
  view.innerHTML = html;
}

function docRow(d) {
  let meta = [fmtSize(d.size)];
  if (d.pages) meta.push(t('pages', { n: d.pages }));
  if (indexState && indexState.id === d.id) meta.push(t('indexing', { a: indexState.a, b: indexState.b }));
  else if (!d.indexed) meta.push(t('notIndexed'));
  else if (d.noText || d.failed) meta.push(t('noText'));
  return '<div class="doc"><button class="open" data-open="' + esc(d.id) + '"><span class="name">' + esc(d.name) + '</span>'
    + '<span class="meta" style="display:block">' + esc(meta.filter(Boolean).join(' · ')) + '</span></button>'
    + '<button class="x" data-del="' + esc(d.id) + '" aria-label="' + esc(t('del')) + '">&#128465;</button></div>';
}

function viewStd(id) {
  const s = findStd(id);
  const docs = docsOf(s.id);
  let html = '<div class="hero"><div class="row">' + badge(s) + '<div><h2>' + esc(pick(s.title)) + '</h2>'
    + (s.official ? '<div class="official" dir="ltr">' + esc(s.official) + '</div>' : '') + '</div></div>'
    + '<p>' + esc(pick(s.desc)) + '</p>'
    + (s.publisher ? '<div class="pub">' + esc(t('publisher')) + ': <span dir="ltr">' + esc(s.publisher) + '</span></div>' : '') + '</div>';
  html += '<div class="actions">';
  if (s.trPdf) html += '<button class="btn primary" data-tr="' + s.id + '">&#8681; ' + esc(t('getTr')) + '</button>';
  if (s.page) html += '<button class="btn' + (s.trPdf ? '' : ' primary') + '" data-get="' + s.id + '">&#8681; ' + esc(t('getPdf')) + '</button>';
  if (s.online) html += '<button class="btn" data-online="' + s.id + '">' + esc(t('readOnline')) + '</button>';
  html += '<button class="btn' + (s.page ? '' : ' primary') + '" data-import="' + s.id + '">' + esc(t('importPdf')) + '</button></div>';
  if (s.page) html += '<div class="hint">' + esc(t('getPdfHint')) + '</div>';
  if (docs.length) {
    html += '<h3 class="sec">' + esc(t('onDevice')) + '</h3>' + docs.map(docRow).join('');
  }
  view.innerHTML = html;
}

function viewSearch() {
  const q = store.get('q', '');
  view.innerHTML = '<div class="searchbar"><input id="q" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'
    + esc(t('searchPh')) + '" value="' + esc(q) + '"></div><div id="res"></div>';
  const input = $('q');
  let timer = 0;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { store.set('q', input.value); runSearch(input.value); }, 280);
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); });
  runSearch(q);
}

async function runSearch(q) {
  const res = $('res');
  if (!res) return;
  const seq = ++searchSeq;
  const metas = docsMeta();
  if (!metas.length) { res.innerHTML = '<div class="empty">' + esc(t('searchNoDocs')) + '</div>'; return; }
  if (q.trim().length < 2) { res.innerHTML = '<div class="empty">' + esc(t('searchEmpty')) + '</div>'; return; }
  let out;
  try { out = await searchPages(q, 80); } catch (e) { out = { hits: [], more: false }; }
  if (seq !== searchSeq || !$('res')) return;
  if (!out.hits.length) { res.innerHTML = '<div class="empty">' + esc(t('searchNone')) + '</div>'; return; }
  const byId = new Map(metas.map((d) => [d.id, d]));
  let html = '<div class="count">' + esc(out.more ? t('resultsMore', { n: out.hits.length }) : t('results', { n: out.hits.length })) + '</div>';
  for (const h of out.hits) {
    const d = byId.get(h.doc);
    if (!d) continue;
    const s = findStd(d.std);
    html += '<button class="hit" data-open="' + esc(h.doc) + '" data-page="' + h.page + '" data-q="' + esc(q.trim()) + '">'
      + '<span class="where" style="display:block">' + esc((s.abbr === '+' ? d.name : s.abbr) + ' · ' + t('page', { n: h.page })) + '</span>'
      + '<span class="snip" dir="auto" style="display:block">…' + esc(h.before) + '<mark>' + esc(h.hit) + '</mark>' + esc(h.after) + '…</span></button>';
  }
  res.innerHTML = html;
}

function viewBookmarks() {
  const bms = store.get('bookmarks', []).slice().sort((a, b) => b.t - a.t);
  const byId = new Map(docsMeta().map((d) => [d.id, d]));
  const rows = bms.filter((b) => byId.has(b.doc));
  if (!rows.length) { view.innerHTML = '<div class="empty">' + esc(t('bmEmpty')) + '</div>'; return; }
  view.innerHTML = rows.map((b) => {
    const d = byId.get(b.doc);
    const s = findStd(d.std);
    return '<button class="hit" data-open="' + esc(b.doc) + '" data-page="' + b.page + '">'
      + '<span class="where" style="display:block">' + esc((s.abbr === '+' ? '' : s.abbr + ' · ') + t('page', { n: b.page })) + '</span>'
      + (b.note ? '<span class="note" dir="auto" style="display:block">' + esc(b.note) + '</span>' : '')
      + '<span class="snip" style="display:block;color:#5F6B69">' + esc(d.name) + '</span></button>';
  }).join('');
}

function viewAbout() {
  view.innerHTML = '<div class="about"><div class="box"><p><b>' + esc(t('appName')) + '</b></p><p>' + esc(t('aboutBody')) + '</p><p>'
    + esc(t('aboutRights')) + '</p><p style="margin:0">' + esc(t('aboutPrivacy')) + '</p></div>'
    + '<div class="box"><p style="margin:0">' + esc(t('aboutPdfjs')) + '</p></div>'
    + '<div class="ver">' + esc(t('version')) + ' ' + esc(N ? N.version() : 'web') + ' · DİDA Tasarım Ajansı</div></div>';
}

function render() {
  applyDir();
  document.title = t('appName');
  const r = route();
  paintTop(r);
  paintTabs(r);
  if (r.name === 'std') viewStd(r.id);
  else if (r.name === 'search') viewSearch();
  else if (r.name === 'bookmarks') viewBookmarks();
  else if (r.name === 'about') viewAbout();
  else viewLibrary();
  view.scrollTop = 0;
}

/** Re-paints list screens after background changes without disturbing the search box. */
function softRefresh() {
  const r = route();
  if (r.name === 'search') return;
  const y = view.scrollTop;
  if (r.name === 'std') viewStd(r.id);
  else if (r.name === 'bookmarks') viewBookmarks();
  else if (r.name === 'library') viewLibrary();
  view.scrollTop = y;
}

// ---------------------------------------------------------------------- events

document.addEventListener('click', (e) => {
  const el = e.target.closest('button');
  if (!el) return;
  const d = el.dataset;
  if (d.lang) { setLang(d.lang); render(); return; }
  if ('back' in d) { if (history.length > 1) history.back(); else location.hash = ''; return; }
  if ('tab' in d) {
    const target = d.tab ? '#' + d.tab : '';
    if (location.hash.replace(/^#/, '') === d.tab) { view.scrollTop = 0; return; }
    if (route().name === 'library') location.hash = target; else location.replace(location.pathname + (target || '#'));
    return;
  }
  if (d.std) { location.hash = 's/' + d.std; return; }
  if (d.tr) {
    const s = findStd(d.tr);
    if (N && N.downloadPdf) N.downloadPdf(s.id, s.trPdf);
    else if (N) N.openBrowser(s.id, s.trPdf);
    else window.open(s.trPdf, '_blank', 'noopener');
    return;
  }
  if (d.get) { const s = findStd(d.get); if (N) N.openBrowser(s.id, s.page); else window.open(s.page, '_blank', 'noopener'); return; }
  if (d.online) { const s = findStd(d.online); if (N) N.openBrowser(s.id, s.online); else window.open(s.online, '_blank', 'noopener'); return; }
  if (d.import) { if (N) N.importPdf(d.import); else toast(t('noNative')); return; }
  if (d.open) { location.href = viewerUrl(d.open, d.page ? Number(d.page) : 0, d.q || ''); return; }
  if (d.del) {
    confirmSheet(t('delAsk'), t('del'), () => { removeDoc(d.del); softRefresh(); });
  }
});

window.addEventListener('hashchange', render);
window.addEventListener('pageshow', (e) => { if (e.persisted) { reconcile(); render(); queueIndex(); } });

reconcile();
render();
queueIndex();
