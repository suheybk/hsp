import { t, applyDir, store, esc, docUrl, docsMeta, loadPdfjs, docParams, PDFJS } from './common.js';

applyDir();
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.hash.slice(1));
const docId = params.get('d') || '';
const startQuery = params.get('q') || '';
const meta = docsMeta().find((d) => d.id === docId);
const container = $('container');

$('title').textContent = meta ? meta.name : '';
$('fq').placeholder = t('findPh');
$('tocTitle').textContent = t('contents');
$('back').setAttribute('aria-label', t('back'));

let viewer = null;
let eventBus = null;
let linkService = null;
let pdf = null;
let fit = true;
let outlineLoaded = false;

function goBack() {
  if (history.length > 1) history.back(); else location.href = '/assets/index.html';
}
$('back').onclick = goBack;

let toastTimer = 0;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2000);
}

function fail() {
  $('progress').hidden = true;
  $('msg').hidden = false;
  $('msg').textContent = t('openError');
}

function setProgress(f) {
  $('progress').firstElementChild.style.width = Math.round(f * 100) + '%';
}

// ------------------------------------------------------------------ bookmarks

function bookmarks() { return store.get('bookmarks', []); }
function markAt(page) { return bookmarks().find((b) => b.doc === docId && b.page === page); }

function paintMark() {
  if (!viewer) return;
  const on = !!markAt(viewer.currentPageNumber);
  $('bMark').innerHTML = on ? '&#9733;' : '&#9734;';
  $('bMark').classList.toggle('on', on);
}

function sheet(html, onSubmit) {
  const s = $('sheet');
  s.innerHTML = '<form class="box">' + html + '</form>';
  s.hidden = false;
  const form = s.firstElementChild;
  const input = form.querySelector('input');
  if (input) setTimeout(() => input.focus(), 50);
  const close = () => { s.hidden = true; s.innerHTML = ''; };
  s.onclick = (e) => { if (e.target === s || e.target.closest('[data-no]')) { e.preventDefault(); close(); } };
  form.onsubmit = (e) => { e.preventDefault(); const v = input ? input.value : ''; close(); onSubmit(v); };
}

$('bMark').onclick = () => {
  if (!viewer) return;
  const page = viewer.currentPageNumber;
  const existing = markAt(page);
  if (existing) {
    store.set('bookmarks', bookmarks().filter((b) => !(b.doc === docId && b.page === page)));
    paintMark();
    toast(t('bmRemoved'));
    return;
  }
  sheet('<label>' + esc(t('page', { n: page })) + ' — ' + esc(t('note')) + '</label><input type="text" maxlength="140">'
    + '<div class="two"><button type="button" class="btn" data-no>' + esc(t('cancel')) + '</button>'
    + '<button type="submit" class="btn primary">' + esc(t('save')) + '</button></div>', (note) => {
    const list = bookmarks();
    list.push({ doc: docId, page, note: note.trim(), t: Date.now() });
    store.set('bookmarks', list);
    paintMark();
    toast(t('bmAdded'));
  });
};

// ----------------------------------------------------------------------- pages

function paintPage() {
  if (!viewer || !pdf) return;
  $('pNum').textContent = viewer.currentPageNumber + ' / ' + pdf.numPages;
  paintMark();
}

$('pPrev').onclick = () => { if (viewer && viewer.currentPageNumber > 1) viewer.currentPageNumber -= 1; };
$('pNext').onclick = () => { if (viewer && pdf && viewer.currentPageNumber < pdf.numPages) viewer.currentPageNumber += 1; };
$('pNum').onclick = () => {
  if (!viewer || !pdf) return;
  sheet('<label>' + esc(t('goToPage')) + ' (1–' + pdf.numPages + ')</label><input type="number" inputmode="numeric" min="1" max="' + pdf.numPages + '">'
    + '<div class="two"><button type="button" class="btn" data-no>' + esc(t('cancel')) + '</button>'
    + '<button type="submit" class="btn primary">' + esc(t('go')) + '</button></div>', (v) => {
    const n = Math.round(Number(v));
    if (n >= 1 && n <= pdf.numPages) viewer.currentPageNumber = n;
  });
};

function zoomBy(f) {
  if (!viewer) return;
  fit = false;
  viewer.currentScale = Math.max(0.3, Math.min(6, viewer.currentScale * f));
}
$('zIn').onclick = () => zoomBy(1.25);
$('zOut').onclick = () => zoomBy(0.8);

// two-finger pinch: applied when the fingers lift
let pinch = null;
container.addEventListener('touchstart', (e) => {
  if (e.touches.length === 2) pinch = { d: dist(e.touches), r: 1 };
}, { passive: true });
container.addEventListener('touchmove', (e) => {
  if (pinch && e.touches.length === 2) {
    pinch.r = dist(e.touches) / pinch.d;
    $('pdfv').style.transform = 'scale(' + pinch.r + ')';
    $('pdfv').style.transformOrigin = '50% ' + (container.scrollTop + container.clientHeight / 2) + 'px';
    e.preventDefault();
  }
}, { passive: false });
function endPinch() {
  if (!pinch) return;
  const r = pinch.r;
  pinch = null;
  $('pdfv').style.transform = '';
  if (Math.abs(r - 1) > 0.05) zoomBy(r);
}
container.addEventListener('touchend', endPinch, { passive: true });
container.addEventListener('touchcancel', endPinch, { passive: true });
function dist(ts) {
  return Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY) || 1;
}

window.addEventListener('resize', () => {
  if (viewer && fit) viewer.currentScaleValue = 'page-width';
});

// ------------------------------------------------------------------------ find

function find(type, previous) {
  if (!eventBus) return;
  eventBus.dispatch('find', {
    source: window,
    type,
    query: $('fq').value,
    caseSensitive: false,
    entireWord: false,
    highlightAll: true,
    findPrevious: !!previous,
    matchDiacritics: false,
  });
}

function showFind(show) {
  $('findbar').hidden = !show;
  if (show) {
    $('fq').focus();
  } else {
    $('fq').value = '';
    $('fcount').textContent = '';
    find('');
  }
}

$('bFind').onclick = () => showFind($('findbar').hidden);
$('fClose').onclick = () => showFind(false);
$('fNext').onclick = () => find('again', false);
$('fPrev').onclick = () => find('again', true);
let findTimer = 0;
$('fq').addEventListener('input', () => { clearTimeout(findTimer); findTimer = setTimeout(() => find(''), 300); });
$('fq').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); find('again', false); $('fq').blur(); } });

function paintCount(mc, state) {
  if (!$('fq').value) { $('fcount').textContent = ''; return; }
  if (mc && mc.total) $('fcount').textContent = mc.current + ' / ' + mc.total;
  else if (state === 1) $('fcount').textContent = t('findNone');
}

// --------------------------------------------------------------------- outline

async function showToc() {
  $('toc').hidden = false;
  if (outlineLoaded || !pdf) return;
  outlineLoaded = true;
  const list = $('tocList');
  let outline = null;
  try { outline = await pdf.getOutline(); } catch (e) { outline = null; }
  if (!outline || !outline.length) {
    list.innerHTML = '<div class="none">' + esc(t('noOutline')) + '</div>';
    return;
  }
  const flat = [];
  const walk = (items, level) => {
    for (const it of items) {
      flat.push({ title: it.title, dest: it.dest, level });
      if (it.items && it.items.length && level < 3) walk(it.items, level + 1);
    }
  };
  walk(outline, 0);
  list.innerHTML = flat.map((it, i) => '<button class="l' + it.level + '" data-i="' + i + '" dir="auto">' + esc(it.title) + '</button>').join('');
  list.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const it = flat[Number(b.dataset.i)];
    $('toc').hidden = true;
    if (it && it.dest) linkService.goToDestination(it.dest);
  };
}
$('bToc').onclick = showToc;
$('tocClose').onclick = () => { $('toc').hidden = true; };
$('toc').onclick = (e) => { if (e.target === $('toc')) $('toc').hidden = true; };

// ------------------------------------------------------------------------ open

async function open() {
  if (!/^[a-z0-9]{1,24}-[0-9]{1,16}$/.test(docId)) { fail(); return; }
  $('msg').hidden = false;
  $('msg').textContent = t('loading');
  const lib = await loadPdfjs();
  const V = await import(PDFJS + 'web/pdf_viewer.mjs');

  eventBus = new V.EventBus();
  linkService = new V.PDFLinkService({ eventBus, externalLinkTarget: V.LinkTarget.BLANK });
  const findController = new V.PDFFindController({ eventBus, linkService });
  viewer = new V.PDFViewer({
    container,
    viewer: $('pdfv'),
    eventBus,
    linkService,
    findController,
    imageResourcesPath: PDFJS + 'web/images/',
    maxCanvasPixels: 8388608,
  });
  linkService.setViewer(viewer);

  eventBus.on('pagesinit', () => {
    viewer.currentScaleValue = 'page-width';
    const want = Number(params.get('p')) || store.get('pos', {})[docId] || 1;
    if (want > 1 && want <= pdf.numPages) viewer.currentPageNumber = want;
    paintPage();
    if (startQuery) {
      $('findbar').hidden = false;
      $('fq').value = startQuery;
      find('');
    }
  });
  eventBus.on('pagechanging', (e) => {
    paintPage();
    const pos = store.get('pos', {});
    pos[docId] = e.pageNumber;
    store.set('pos', pos);
  });
  eventBus.on('updatefindmatchescount', (e) => paintCount(e.matchesCount, 0));
  eventBus.on('updatefindcontrolstate', (e) => paintCount(e.matchesCount, e.state));

  const task = lib.getDocument(docParams(docUrl(docId)));
  task.onProgress = (p) => { if (p && p.total) setProgress(Math.min(1, p.loaded / p.total)); };
  pdf = await task.promise;
  $('msg').hidden = true;
  $('progress').hidden = true;
  viewer.setDocument(pdf);
  linkService.setDocument(pdf, null);
}

open().catch((e) => { console.error(e); fail(); });
