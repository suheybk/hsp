// Catalogue of the standards. Titles are the publishers' own; the Turkish and Arabic
// titles and all descriptions are our own short summaries. No handbook text is included.
// `online` = read-online page, `page` = the publisher's official download page,
// `trPdf` = the publisher's own Turkish edition, where one exists.

export const CATALOG = [
  {
    id: 'sphere', abbr: 'Sphere', color: '#0E6B5C',
    official: 'The Sphere Handbook: Humanitarian Charter and Minimum Standards in Humanitarian Response',
    title: { tr: 'Sphere Rehberi', en: 'The Sphere Handbook', ar: 'دليل اسفير' },
    publisher: 'Sphere',
    desc: {
      tr: 'İnsani Şart, Koruma İlkeleri ve su-sanitasyon-hijyen, gıda güvenliği ve beslenme, barınma ve sağlık alanlarındaki asgari standartlar.',
      en: 'The Humanitarian Charter, the Protection Principles and minimum standards for WASH, food security and nutrition, shelter and health.',
      ar: 'الميثاق الإنساني ومبادئ الحماية والمعايير الدنيا في المياه والإصحاح والنظافة، والأمن الغذائي والتغذية، والمأوى، والصحة.',
    },
    online: 'https://handbook.hspstandards.org/en/sphere/',
    page: 'https://www.spherestandards.org/handbook/editions/',
    trPdf: 'https://www.spherestandards.org/wp-content/uploads/Sphere-Handbook-2018-Turkish.pdf',
  },
  {
    id: 'chs', abbr: 'CHS', color: '#B5651D',
    official: 'Core Humanitarian Standard on Quality and Accountability',
    title: { tr: 'Temel İnsani Standart', en: 'Core Humanitarian Standard', ar: 'المعيار الإنساني الأساسي' },
    publisher: 'CHS Alliance · Groupe URD · Sphere',
    desc: {
      tr: 'Kaliteli ve hesap verebilir insani yardım için kuruluşların ve çalışanların üstlendiği taahhütler.',
      en: 'The commitments organisations and staff make for quality, accountable humanitarian action.',
      ar: 'الالتزامات التي تتعهد بها المنظمات والعاملون من أجل عمل إنساني جيد وخاضع للمساءلة.',
    },
    online: 'https://handbook.spherestandards.org/chs',
    page: 'https://www.corehumanitarianstandard.org/languages',
  },
  {
    id: 'cpms', abbr: 'CPMS', color: '#C0392B',
    official: 'Minimum Standards for Child Protection in Humanitarian Action',
    title: { tr: 'İnsani Eylemde Çocuk Koruma Asgari Standartları', en: 'Child Protection Minimum Standards', ar: 'المعايير الدنيا لحماية الطفل في العمل الإنساني' },
    publisher: 'The Alliance for Child Protection in Humanitarian Action',
    desc: {
      tr: 'Kriz ortamlarında çocukların korunması için program ve uygulama standartları.',
      en: 'Programme and practice standards for protecting children in crisis settings.',
      ar: 'معايير البرامج والممارسات لحماية الأطفال في أوضاع الأزمات.',
    },
    online: 'https://handbook.hspstandards.org/en/cpms/',
    page: 'https://alliancecpha.org/en/CPMS_home',
  },
  {
    id: 'inee', abbr: 'INEE', color: '#1F6FB2',
    official: 'INEE Minimum Standards for Education: Preparedness, Response, Recovery',
    title: { tr: 'Eğitim için Asgari Standartlar', en: 'Minimum Standards for Education', ar: 'المعايير الدنيا للتعليم' },
    publisher: 'Inter-agency Network for Education in Emergencies (INEE)',
    desc: {
      tr: 'Acil durumlarda eğitime hazırlık, müdahale ve toparlanma için standartlar.',
      en: 'Standards for education preparedness, response and recovery in emergencies.',
      ar: 'معايير الجاهزية والاستجابة والتعافي في التعليم أثناء الطوارئ.',
    },
    online: 'https://inee.org/minimum-standards',
    page: 'https://inee.org/resources/inee-minimum-standards',
  },
  {
    id: 'his', abbr: 'HIS', color: '#7D3C98',
    official: 'Humanitarian inclusion standards for older people and people with disabilities',
    title: { tr: 'Yaşlılar ve Engelliler için İnsani Kapsayıcılık Standartları', en: 'Humanitarian Inclusion Standards', ar: 'معايير الإدماج الإنساني لكبار السن وذوي الإعاقة' },
    publisher: 'Age and Disability Capacity Programme (ADCAP)',
    desc: {
      tr: 'Yaşlıların ve engellilerin insani yardıma eşit erişimi için temel eylemler.',
      en: 'Key actions so older people and people with disabilities get equal access to assistance.',
      ar: 'إجراءات أساسية لضمان وصول متكافئ لكبار السن وذوي الإعاقة إلى المساعدة.',
    },
    online: 'https://handbook.hspstandards.org/en/his/',
    page: 'https://www.cbmuk.org.uk/cbminaction/helping-humanitarian-organisations-include-older-disabled-people-age-disability-capacity-programme/',
  },
  {
    id: 'camp', abbr: 'MSCM', color: '#2E7D32',
    official: 'Minimum Standards for Camp Management',
    title: { tr: 'Kamp Yönetimi Asgari Standartları', en: 'Minimum Standards for Camp Management', ar: 'المعايير الدنيا لإدارة المخيمات' },
    publisher: 'CCCM Cluster',
    desc: {
      tr: 'Kamp ve yerleşim alanlarının yönetimi, katılım ve kurumlar arası eşgüdüm için asgari eylemler.',
      en: 'Minimum actions for managing sites, community participation and coordination between agencies.',
      ar: 'الحد الأدنى من الإجراءات لإدارة المواقع ومشاركة المجتمع والتنسيق بين الجهات.',
    },
    online: 'https://handbook.hspstandards.org/en/camp/',
    page: 'https://cccmcluster.org/resources/minimum-standards-camp-management',
  },
  {
    id: 'legs', abbr: 'LEGS', color: '#8D6E63',
    official: 'Livestock Emergency Guidelines and Standards',
    title: { tr: 'Acil Durumlarda Hayvancılık Rehberi ve Standartları', en: 'Livestock Emergency Guidelines and Standards', ar: 'الإرشادات والمعايير الخاصة بالثروة الحيوانية في الطوارئ' },
    publisher: 'LEGS',
    desc: {
      tr: 'Yem, su, veterinerlik desteği, barınak ve hayvan dağıtımı gibi hayvancılık temelli müdahaleler.',
      en: 'Livestock-based responses such as feed, water, veterinary support, shelter and restocking.',
      ar: 'استجابات قائمة على الثروة الحيوانية مثل العلف والماء والدعم البيطري والمأوى وإعادة التزويد.',
    },
    online: 'https://handbook.hspstandards.org/en/legs/2023/',
    page: 'https://www.livestock-emergency.net/download-legs/',
  },
  {
    id: 'mers', abbr: 'MERS', color: '#00838F',
    official: 'Minimum Economic Recovery Standards',
    title: { tr: 'Ekonomik Toparlanma Asgari Standartları', en: 'Minimum Economic Recovery Standards', ar: 'المعايير الدنيا للإنعاش الاقتصادي' },
    publisher: 'The SEEP Network',
    desc: {
      tr: 'Afet sonrasında geçim kaynaklarını ve piyasaları destekleyen ekonomik yardımın kalitesi için standartlar.',
      en: 'Standards for the quality of economic assistance that supports livelihoods and markets after a crisis.',
      ar: 'معايير لجودة المساعدة الاقتصادية الداعمة لسبل العيش والأسواق بعد الأزمات.',
    },
    online: 'https://handbook.hspstandards.org/en/mers/',
    page: 'https://hspstandards.org/wp/mers/#section-2',
  },
  {
    id: 'misma', abbr: 'MISMA', color: '#AD1457',
    official: 'Minimum Standard for Market Analysis',
    title: { tr: 'Piyasa Analizi Asgari Standardı', en: 'Minimum Standard for Market Analysis', ar: 'المعيار الأدنى لتحليل السوق' },
    publisher: 'CALP Network',
    desc: {
      tr: 'Hangi araç kullanılırsa kullanılsın, müdahale öncesi piyasa analizinin sağlaması gereken asgari düzey.',
      en: 'The minimum a market analysis should meet before a response, whichever tool is used.',
      ar: 'الحد الأدنى الذي ينبغي أن يحققه تحليل السوق قبل الاستجابة أيًّا كانت الأداة المستخدمة.',
    },
    online: 'https://handbook.hspstandards.org/en/misma/',
    page: 'https://www.calpnetwork.org/publication/minimum-standard-for-market-analysis-misma-2/',
  },
  {
    id: 'seads', abbr: 'SEADS', color: '#558B2F',
    official: 'Standards for Supporting Crop-related Livelihoods in Emergencies',
    title: { tr: 'Acil Durumlarda Tarımsal Geçim Kaynaklarını Destekleme Standartları', en: 'Standards for Supporting Crop-related Livelihoods in Emergencies', ar: 'معايير دعم سبل العيش المرتبطة بالمحاصيل في الطوارئ' },
    publisher: 'SEADS',
    desc: {
      tr: 'Bitkisel üretime dayalı kriz müdahalelerinin tasarımı, uygulanması ve değerlendirilmesi.',
      en: 'Designing, implementing and evaluating crop-related crisis responses.',
      ar: 'تصميم وتنفيذ وتقييم الاستجابات للأزمات المرتبطة بالمحاصيل.',
    },
    online: 'https://handbook.hspstandards.org/en/seads/2022/',
    page: 'https://seads-standards.org/handbook',
  },
  {
    id: 'uls', abbr: 'ULS', color: '#455A64',
    official: 'Universal Logistics Standards',
    title: { tr: 'Evrensel Lojistik Standartları', en: 'Universal Logistics Standards', ar: 'المعايير اللوجستية العالمية' },
    publisher: 'ul-standards.org',
    desc: {
      tr: 'İnsani tedarik zinciri ve lojistik için kalite ve hesap verebilirlik standartları.',
      en: 'Quality and accountability standards for humanitarian supply chains and logistics.',
      ar: 'معايير الجودة والمساءلة لسلاسل الإمداد واللوجستيات الإنسانية.',
    },
    online: '',
    page: 'https://ul-standards.org/final-version.html',
  },
  {
    id: 'other', abbr: '+', color: '#6D6A62',
    official: '',
    title: { tr: 'Diğer belgeler', en: 'Other documents', ar: 'ملفات أخرى' },
    publisher: '',
    desc: {
      tr: 'Kendi PDF’lerinizi ekleyin: kurum içi rehberler, çeviriler, eğitim notları.',
      en: 'Add your own PDFs: internal guidance, translations, training notes.',
      ar: 'أضف ملفاتك: إرشادات داخلية، ترجمات، ملاحظات تدريبية.',
    },
    online: '',
    page: '',
  },
];

export function findStd(id) {
  return CATALOG.find((s) => s.id === id) || CATALOG[CATALOG.length - 1];
}
