// Shared helpers: language, storage, text folding, page-text index, pdf.js loading.

export const LANGS = ['tr', 'en', 'ar'];
export const PDFJS = '/assets/vendor/pdfjs/';

const S = {
  appName: { tr: 'Saha Kütüphanesi', en: 'Field Library', ar: 'مكتبة الميدان' },
  tagline: {
    tr: 'İnsani yardım standartları için çevrimdışı okuyucu',
    en: 'Offline reader for humanitarian standards',
    ar: 'قارئ بلا إنترنت للمعايير الإنسانية',
  },
  navLibrary: { tr: 'Kütüphane', en: 'Library', ar: 'المكتبة' },
  navSearch: { tr: 'Ara', en: 'Search', ar: 'بحث' },
  navBookmarks: { tr: 'Yer imleri', en: 'Bookmarks', ar: 'العلامات' },
  navAbout: { tr: 'Hakkında', en: 'About', ar: 'حول' },
  docsCount: { tr: '{n} belge cihazda', en: '{n} on device', ar: '{n} على الجهاز' },
  noDocs: { tr: 'Henüz indirilmedi', en: 'Not downloaded yet', ar: 'لم يُنزَّل بعد' },
  publisher: { tr: 'Yayıncı', en: 'Publisher', ar: 'الناشر' },
  readOnline: { tr: 'Çevrimiçi oku', en: 'Read online', ar: 'اقرأ على الإنترنت' },
  getPdf: { tr: 'Resmî sayfadan PDF indir', en: 'Get the PDF from the official page', ar: 'نزّل الملف من الصفحة الرسمية' },
  getTr: { tr: 'Resmî Türkçe baskıyı indir', en: 'Download the official Turkish edition', ar: 'نزّل الطبعة التركية الرسمية' },
  importPdf: { tr: 'Cihazdan PDF ekle', en: 'Add a PDF from this device', ar: 'أضف ملف PDF من الجهاز' },
  getPdfHint: {
    tr: 'Resmî sayfa açılır. Oradaki PDF bağlantısına dokunduğunuzda dosya bu kütüphaneye kaydedilir ve internetsiz okunur.',
    en: 'The official page opens. Tap a PDF link there and the file is saved to this library for offline reading.',
    ar: 'تُفتح الصفحة الرسمية. اضغط على رابط PDF هناك ليُحفظ الملف في هذه المكتبة ويُقرأ بلا إنترنت.',
  },
  onDevice: { tr: 'Cihazdaki belgeler', en: 'Documents on this device', ar: 'الملفات على الجهاز' },
  open: { tr: 'Aç', en: 'Open', ar: 'افتح' },
  del: { tr: 'Sil', en: 'Delete', ar: 'احذف' },
  cancel: { tr: 'Vazgeç', en: 'Cancel', ar: 'إلغاء' },
  delAsk: { tr: 'Bu belge cihazdan silinsin mi?', en: 'Delete this document from the device?', ar: 'هل يُحذف هذا الملف من الجهاز؟' },
  pages: { tr: '{n} sayfa', en: '{n} pages', ar: '{n} صفحة' },
  indexing: { tr: 'Arama için hazırlanıyor… {a}/{b}', en: 'Preparing for search… {a}/{b}', ar: 'جارٍ التجهيز للبحث… {a}/{b}' },
  notIndexed: { tr: 'Arama için sırada', en: 'Queued for search', ar: 'في انتظار التجهيز للبحث' },
  noText: { tr: 'Metin bulunamadı (taranmış PDF olabilir)', en: 'No text found (may be a scanned PDF)', ar: 'لا يوجد نص (قد يكون ملفًا ممسوحًا)' },
  downloading: { tr: 'İndiriliyor: {name}', en: 'Downloading: {name}', ar: 'جارٍ التنزيل: {name}' },
  saved: { tr: 'Kaydedildi: {name}', en: 'Saved: {name}', ar: 'تم الحفظ: {name}' },
  dlError: { tr: 'İndirilemedi', en: 'Download failed', ar: 'تعذّر التنزيل' },
  errNotPdf: { tr: 'Bu bağlantı bir PDF değil.', en: 'That link is not a PDF.', ar: 'هذا الرابط ليس ملف PDF.' },
  errNet: { tr: 'Bağlantı hatası. İnterneti kontrol edip yeniden deneyin.', en: 'Connection error. Check the internet and try again.', ar: 'خطأ في الاتصال. تحقق من الإنترنت وحاول مجددًا.' },
  errLarge: { tr: 'Dosya çok büyük.', en: 'The file is too large.', ar: 'الملف كبير جدًا.' },
  searchPh: { tr: 'Tüm belgelerde ara', en: 'Search all documents', ar: 'ابحث في كل الملفات' },
  searchEmpty: {
    tr: 'Cihazdaki belgelerin içinde arar. En az 2 harf yazın.',
    en: 'Searches inside the documents on this device. Type at least 2 letters.',
    ar: 'يبحث داخل الملفات الموجودة على الجهاز. اكتب حرفين على الأقل.',
  },
  searchNone: { tr: 'Sonuç yok.', en: 'No results.', ar: 'لا نتائج.' },
  searchNoDocs: { tr: 'Aranacak belge yok. Önce kütüphaneden bir belge indirin.', en: 'Nothing to search yet. Download a document from the library first.', ar: 'لا ملفات للبحث. نزّل ملفًا من المكتبة أولًا.' },
  results: { tr: '{n} sonuç', en: '{n} results', ar: '{n} نتيجة' },
  resultsMore: { tr: 'İlk {n} sonuç gösteriliyor', en: 'Showing the first {n} results', ar: 'تُعرض أول {n} نتيجة' },
  page: { tr: 'Sayfa {n}', en: 'Page {n}', ar: 'صفحة {n}' },
  bmEmpty: { tr: 'Yer imi yok. Okurken ☆ düğmesiyle sayfa işaretleyin.', en: 'No bookmarks. Mark a page with ☆ while reading.', ar: 'لا علامات. ضع علامة على الصفحة بزر ☆ أثناء القراءة.' },
  bmAdded: { tr: 'Yer imi eklendi', en: 'Bookmark added', ar: 'أُضيفت العلامة' },
  bmRemoved: { tr: 'Yer imi kaldırıldı', en: 'Bookmark removed', ar: 'أُزيلت العلامة' },
  note: { tr: 'Not (isteğe bağlı)', en: 'Note (optional)', ar: 'ملاحظة (اختياري)' },
  save: { tr: 'Kaydet', en: 'Save', ar: 'حفظ' },
  remove: { tr: 'Kaldır', en: 'Remove', ar: 'إزالة' },
  language: { tr: 'Dil', en: 'Language', ar: 'اللغة' },
  aboutBody: {
    tr: 'Saha Kütüphanesi bağımsız, gayriresmî bir okuyucudur. Sphere, Humanitarian Standards Partnership (HSP) veya standartları yayımlayan kuruluşlarla bir bağı yoktur ve onlar tarafından onaylanmamıştır.',
    en: 'Field Library is an independent, unofficial reader. It is not affiliated with or endorsed by Sphere, the Humanitarian Standards Partnership (HSP) or the organisations that publish the standards.',
    ar: 'مكتبة الميدان قارئ مستقل وغير رسمي. لا علاقة له بـ Sphere أو شراكة المعايير الإنسانية (HSP) أو الجهات الناشرة للمعايير، وليس معتمدًا منها.',
  },
  aboutRights: {
    tr: 'Uygulamanın içinde hiçbir el kitabı metni bulunmaz. Belgeleri siz, yayıncının kendi sitesinden cihazınıza indirirsiniz; telif hakları yayıncılarına aittir.',
    en: 'The app ships with no handbook text. You download each document to your device from its publisher’s own site; copyright remains with the publishers.',
    ar: 'لا يحتوي التطبيق على أي نص من الأدلة. أنت تنزّل كل ملف إلى جهازك من موقع ناشره، وحقوق النشر محفوظة للناشرين.',
  },
  aboutPrivacy: {
    tr: 'Belgeler, yer imleri ve arama dizini yalnızca bu cihazda tutulur. Uygulama veri toplamaz.',
    en: 'Documents, bookmarks and the search index stay on this device. The app collects no data.',
    ar: 'تبقى الملفات والعلامات وفهرس البحث على هذا الجهاز فقط. التطبيق لا يجمع أي بيانات.',
  },
  aboutPdfjs: {
    tr: 'PDF görüntüleme: PDF.js (Mozilla, Apache 2.0 lisansı).',
    en: 'PDF rendering: PDF.js (Mozilla, Apache 2.0 licence).',
    ar: 'عرض ملفات PDF: مكتبة PDF.js (موزيلا، رخصة Apache 2.0).',
  },
  version: { tr: 'Sürüm', en: 'Version', ar: 'الإصدار' },
  loading: { tr: 'Açılıyor…', en: 'Opening…', ar: 'جارٍ الفتح…' },
  openError: { tr: 'Belge açılamadı.', en: 'The document could not be opened.', ar: 'تعذّر فتح الملف.' },
  findPh: { tr: 'Belgede ara', en: 'Find in document', ar: 'ابحث في الملف' },
  findNone: { tr: 'Bulunamadı', en: 'Not found', ar: 'غير موجود' },
  contents: { tr: 'İçindekiler', en: 'Contents', ar: 'المحتويات' },
  noOutline: { tr: 'Bu belgede içindekiler tablosu yok.', en: 'This document has no table of contents.', ar: 'لا يوجد جدول محتويات في هذا الملف.' },
  goToPage: { tr: 'Sayfaya git', en: 'Go to page', ar: 'اذهب إلى صفحة' },
  go: { tr: 'Git', en: 'Go', ar: 'اذهب' },
  back: { tr: 'Geri', en: 'Back', ar: 'رجوع' },
  noNative: {
    tr: 'Önizleme modu: indirme ve dosya ekleme yalnızca Android uygulamasında çalışır.',
    en: 'Preview mode: downloading and importing only work inside the Android app.',
    ar: 'وضع المعاينة: التنزيل والإضافة يعملان داخل تطبيق أندرويد فقط.',
  },
};

export function lang() {
  let l = null;
  try { l = localStorage.getItem('sk.lang'); } catch (e) { /* ignore */ }
  if (!LANGS.includes(l)) {
    const n = (navigator.language || 'tr').slice(0, 2).toLowerCase();
    l = LANGS.includes(n) ? n : 'en';
  }
  return l;
}

export function setLang(l) {
  if (!LANGS.includes(l)) return;
  try { localStorage.setItem('sk.lang', l); } catch (e) { /* ignore */ }
}

export function t(key, vars) {
  const e = S[key];
  let s = e ? (e[lang()] || e.en) : key;
  if (vars) for (const k of Object.keys(vars)) s = s.split('{' + k + '}').join(String(vars[k]));
  return s;
}

/** Picks the current language from a {tr,en,ar} object. */
export function pick(o) {
  if (!o) return '';
  if (typeof o === 'string') return o;
  return o[lang()] || o.en || '';
}

export function applyDir() {
  const l = lang();
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
}

export const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem('sk.' + k);
      return v ? JSON.parse(v) : d;
    } catch (e) { return d; }
  },
  set(k, v) {
    try { localStorage.setItem('sk.' + k, JSON.stringify(v)); } catch (e) { /* ignore */ }
  },
};

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function fmtSize(n) {
  if (!n || n < 0) return '';
  if (n < 1024 * 1024) return Math.max(1, Math.round(n / 1024)) + ' KB';
  return (n / 1024 / 1024).toFixed(1) + ' MB';
}

const MARKS = /[̀-ًͯ-ٰٟـ]/g;

/** Case- and accent-insensitive form used for matching (Turkish and Arabic aware). */
export function fold(s) {
  return String(s).toLowerCase().normalize('NFKD').replace(MARKS, '')
    .replace(/ı/g, 'i').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');
}

/** Folds a string and keeps, for every folded character, its position in the original. */
export function foldMap(s) {
  let out = '';
  const map = [];
  for (let i = 0; i < s.length; i++) {
    const f = fold(s[i]);
    for (let j = 0; j < f.length; j++) { out += f[j]; map.push(i); }
  }
  return { folded: out, map };
}

export function docUrl(id) { return '/docs/' + id + '.pdf'; }

export function viewerUrl(id, page, query) {
  let u = '/assets/viewer.html#d=' + encodeURIComponent(id);
  if (page) u += '&p=' + page;
  if (query) u += '&q=' + encodeURIComponent(query);
  return u;
}

export function docsMeta() { return store.get('docs', []); }
export function saveDocsMeta(list) { store.set('docs', list); }

let pdfjsPromise = null;
export function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import(PDFJS + 'build/pdf.min.mjs').then((lib) => {
      globalThis.pdfjsLib = lib;
      lib.GlobalWorkerOptions.workerSrc = PDFJS + 'build/pdf.worker.min.mjs';
      return lib;
    });
  }
  return pdfjsPromise;
}

export function docParams(url) {
  return {
    url,
    cMapUrl: PDFJS + 'cmaps/',
    cMapPacked: true,
    standardFontDataUrl: PDFJS + 'standard_fonts/',
    wasmUrl: PDFJS + 'wasm/',
    iccUrl: PDFJS + 'iccs/',
    isEvalSupported: false,
    disableRange: true,
    enableXfa: false,
  };
}

// ---------------------------------------------------------------- page-text index

let dbPromise = null;
function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const r = indexedDB.open('sk', 1);
      r.onupgradeneeded = () => {
        const os = r.result.createObjectStore('pages', { keyPath: ['doc', 'page'] });
        os.createIndex('doc', 'doc');
      };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  return dbPromise;
}

export async function putPages(rows) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction('pages', 'readwrite');
    const os = tx.objectStore('pages');
    for (const row of rows) os.put(row);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function dropPages(doc) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction('pages', 'readwrite');
    const req = tx.objectStore('pages').index('doc').openKeyCursor(IDBKeyRange.only(doc));
    req.onsuccess = () => {
      const c = req.result;
      if (c) { tx.objectStore('pages').delete(c.primaryKey); c.continue(); }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** Scans every indexed page; returns up to `limit` hits as {doc, page, before, hit, after}. */
export async function searchPages(query, limit) {
  const q = fold(query).trim();
  const hits = [];
  if (q.length < 2) return { hits, more: false };
  const d = await db();
  let more = false;
  await new Promise((resolve, reject) => {
    const tx = d.transaction('pages', 'readonly');
    const req = tx.objectStore('pages').openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (!c) return;
      const row = c.value;
      if (fold(row.text).includes(q)) {
        if (hits.length >= limit) { more = true; return; }
        const { folded, map } = foldMap(row.text);
        const at = folded.indexOf(q);
        if (at >= 0) {
          const a = map[at];
          const b = map[at + q.length - 1] + 1;
          hits.push({
            doc: row.doc,
            page: row.page,
            before: row.text.slice(Math.max(0, a - 60), a),
            hit: row.text.slice(a, b),
            after: row.text.slice(b, b + 90),
          });
        }
      }
      c.continue();
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return { hits, more };
}
