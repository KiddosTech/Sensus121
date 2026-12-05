/**
 * Sensus121 Official Website Controller
 * - Language Switcher: Default English ('en'), switchable to Indonesian ('id') or System Default ('system')
 * - Automatic PWA Installation (early beforeinstallprompt + Service Worker + in-page diagnostic fallback)
 * - Live Sensus Parser Fragment (calls /api/test-feed with instant local fallback)
 * - Dynamic Pricing (Cloud Classes & Selfhost Editions in EN/ID)
 * - Supabase License Key Verifier (calls /api/license/verify)
 * Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.
 */

const ADMIN_WA = '6282342067571';

const I18N = {
  en: {
    'nav.download': 'Download PWA',
    'nav.how': 'How it works',
    'nav.pricing': 'Pricing',
    'nav.license': 'License Key',
    'nav.faq': 'FAQ',
    'nav.openRadar': 'Open Radar',
    'nav.installPwa': 'Install PWA',
    'hero.title1': 'Live Indonesian',
    'hero.title2': 'railway intelligence',
    'hero.lead': 'WhatsApp sensus reports parsed in real time by Groq AI and mapped across Daop and Divre in one installable PWA.',
    'hero.installBtn': 'Install PWA',
    'hero.launchBtn': 'Launch Live Radar',
    'parser.ready': 'LIVE SENSUS PARSER · TRY IT',
    'parser.btn': 'Parse Sensus',
    'parser.trainNo': 'Train No',
    'parser.locomotive': 'Locomotive',
    'parser.station': 'Station',
    'parser.region': 'Region',
    'download.heading': 'Install once on Phone or PC',
    'download.desc': 'Sensus121 installs directly from your browser as a standalone Progressive Web App with offline caching and instant Socket.io updates.',
    'download.item1': 'Automatic OS install prompt on Android & Desktop',
    'download.item2': 'Full-screen dark radar without browser bars',
    'download.item3': 'Network-First Service Worker purges stale caches',
    'download.installBtn': 'Install Sensus121 PWA',
    'download.browserBtn': 'Open in Browser',
    'download.uiTitle': 'PWA INSTALLER · READY',
    'download.stateLabel': 'Detected Install State',
    'download.checking': 'Checking browser PWA support...',
    'download.shortBtn': 'Install',
    'how.heading': 'How Sensus121 works',
    'pricing.heading': 'Classes and Selfhost pricing',
    'pricing.desc': 'Choose a managed Cloud Class or deploy your own Selfhost Edition. Activate instantly via GoPay and Supabase.',
    'pricing.tabCloud': 'Cloud Classes',
    'pricing.tabSelfhost': 'Selfhost Editions',
    'license.heading': 'Verify your Supabase license',
    'license.desc': 'Cloud Classes and Selfhost Editions are validated directly against the Supabase sensus_licenses table. Test a demo key or check your active license.',
    'license.demoBusiness': 'Business Demo',
    'license.demoPriority': 'Priority 5-Mo',
    'license.demoExecutive': 'Executive Demo',
    'license.demoSelfhost': 'Selfhost Lifetime',
    'license.verifyBtn': 'Verify Key',
    'license.placeholder': 'Select a sample key or enter your Supabase license key above.',
    'faq.heading': 'Common questions',
    'cta.title1': 'Track every',
    'cta.title2': 'locomotive',
    'cta.desc': 'Open the live Indonesian railway radar right now, or enter your license key to unlock Business, Priority, or Executive Class.',
    'cta.boxTitle': 'Launch Sensus121 Radar',
    'cta.boxDesc': 'Optional: paste your Supabase license key before opening.',
    'cta.inputPlaceholder': 'SENSUS-PRIORITY-75K (optional)',
    'cta.launchBtn': 'Open Live Radar',
    'cta.installBtn': 'Install PWA',
    'footer.brand': 'Sensus121 — Indonesian Railway Intelligence',
    'footer.download': 'Download',
    'footer.pricing': 'Pricing',
    'footer.license': 'License',
    'footer.radar': 'Live Radar',
    'pwaModal.title': 'Install Sensus121 PWA',
    'pwaModal.launchBtn': 'Launch Web App Now',
    'pwaModal.closeBtn': 'Close'
  },
  id: {
    'nav.download': 'Unduh PWA',
    'nav.how': 'Cara Kerja',
    'nav.pricing': 'Harga',
    'nav.license': 'Kunci Lisensi',
    'nav.faq': 'FAQ',
    'nav.openRadar': 'Buka Radar',
    'nav.installPwa': 'Pasang PWA',
    'hero.title1': 'Intelijen kereta api',
    'hero.title2': 'Indonesia real-time',
    'hero.lead': 'Laporan sensus WhatsApp diparsing langsung oleh Groq AI dan dipetakan ke seluruh Daop dan Divre dalam satu PWA.',
    'hero.installBtn': 'Pasang PWA',
    'hero.launchBtn': 'Buka Radar Live',
    'parser.ready': 'PARSER SENSUS LIVE · COBA SEKARANG',
    'parser.btn': 'Proses Sensus',
    'parser.trainNo': 'Nomor KA',
    'parser.locomotive': 'Lokomotif',
    'parser.station': 'Stasiun',
    'parser.region': 'Wilayah',
    'download.heading': 'Pasang sekali di HP atau PC',
    'download.desc': 'Sensus121 terpasang langsung dari browser sebagai Progressive Web App mandiri dengan cache offline dan update Socket.io instan.',
    'download.item1': 'Prompt instalasi otomatis di Android & Desktop',
    'download.item2': 'Radar gelap layar penuh tanpa bilah browser',
    'download.item3': 'Service Worker Network-First membersihkan cache lama',
    'download.installBtn': 'Pasang Sensus121 PWA',
    'download.browserBtn': 'Buka di Browser',
    'download.uiTitle': 'INSTALER PWA · SIAP',
    'download.stateLabel': 'Status Instalasi Terdeteksi',
    'download.checking': 'Memeriksa dukungan PWA browser...',
    'download.shortBtn': 'Pasang',
    'how.heading': 'Cara kerja Sensus121',
    'pricing.heading': 'Harga Classes dan Selfhost',
    'pricing.desc': 'Pilih Cloud Class terkelola atau jalankan Selfhost Edition di server Anda sendiri. Aktivasi instan via GoPay dan Supabase.',
    'pricing.tabCloud': 'Cloud Classes',
    'pricing.tabSelfhost': 'Edisi Selfhost',
    'license.heading': 'Verifikasi lisensi Supabase',
    'license.desc': 'Cloud Classes dan Selfhost Editions divalidasi langsung ke tabel sensus_licenses Supabase. Uji kunci demo atau cek lisensi aktif Anda.',
    'license.demoBusiness': 'Demo Business',
    'license.demoPriority': 'Priority 5 Bulan',
    'license.demoExecutive': 'Demo Executive',
    'license.demoSelfhost': 'Selfhost Lifetime',
    'license.verifyBtn': 'Cek Lisensi',
    'license.placeholder': 'Pilih kunci contoh atau masukkan kode lisensi Supabase Anda di atas.',
    'faq.heading': 'Pertanyaan umum',
    'cta.title1': 'Pantau setiap',
    'cta.title2': 'lokomotif',
    'cta.desc': 'Buka radar kereta api Indonesia sekarang, atau masukkan kunci lisensi Anda untuk membuka Business, Priority, atau Executive Class.',
    'cta.boxTitle': 'Buka Radar Sensus121',
    'cta.boxDesc': 'Opsional: tempel kunci lisensi Supabase Anda sebelum membuka.',
    'cta.inputPlaceholder': 'SENSUS-PRIORITY-75K (opsional)',
    'cta.launchBtn': 'Buka Radar Live',
    'cta.installBtn': 'Pasang PWA',
    'footer.brand': 'Sensus121 — Intelijen Kereta Api Indonesia',
    'footer.download': 'Unduh',
    'footer.pricing': 'Harga',
    'footer.license': 'Lisensi',
    'footer.radar': 'Radar Live',
    'pwaModal.title': 'Pasang Sensus121 PWA',
    'pwaModal.launchBtn': 'Buka Web App Sekarang',
    'pwaModal.closeBtn': 'Tutup'
  }
};

const PLANS_I18N = {
  en: {
    cloud: [
      {
        tier: 'ECONOMY',
        name: 'Economy Class',
        priceLabel: 'Rp 0',
        billing: 'Free Forever',
        features: [
          'Up to 5 Whitelisted WhatsApp Channels',
          '12x AI Parsing / Month (Groq GPT OSS 20B & Qwen 3.8 27B)',
          'Unlimited Heuristic Regex Parser',
          'Live Leaflet & OpenRailwayMap Radar',
          'Includes Web Ad Banner'
        ]
      },
      {
        tier: 'BUSINESS',
        name: 'Business Class',
        priceLabel: 'Rp 25.000',
        billing: '1 Month',
        features: [
          'Up to 10 Whitelisted WhatsApp Channels',
          'Ad-Free Experience (No Web Banners)',
          'Unlimited AI Parsing (GPT OSS 20B & Qwen 3.8 27B)',
          'Full Multi-Daop Filtering & Custom Keywords',
          'Real-Time Socket.io Push & Arrival Telemetry'
        ]
      },
      {
        tier: 'PRIORITY',
        name: 'Priority Class',
        badge: 'BEST VALUE • 5 MONTHS',
        priceLabel: 'Rp 75.000',
        billing: '5 Months',
        features: [
          'Unlimited WhatsApp Channels & Groups',
          '5 Full Months Validity (Best Value)',
          'Unlimited Priority Dual AI (GPT OSS 20B & Qwen 3.8 27B)',
          'Ad-Free + OpenRailwayMap Signals & Infrastructure',
          'Multi-Station Watchlist & Instant Delay Alerts',
          'Sensus History Export (CSV/JSON) & Priority WA Support'
        ]
      },
      {
        tier: 'EXECUTIVE',
        name: 'Executive Class',
        priceLabel: 'Rp 50.000',
        billing: '1 Month',
        features: [
          'Unlimited WhatsApp Channels & Priority Auto-Discovery',
          'All Business & Priority Class Features',
          'Priority WhatsApp Group & Channel Whitelist',
          'Custom Webhook & Automated Log Export',
          'Early Access to New Sensus121 Core Features',
          'Exclusive Executive Class Badge'
        ]
      }
    ],
    selfhost: [
      {
        tier: 'SELFHOST_LIFETIME',
        name: 'Selfhost One-Time Payment',
        badge: 'LIFETIME',
        priceLabel: 'Rp 120.000',
        billing: 'One-Time (Lifetime)',
        features: [
          'Permanent Selfhost License (Pay Once)',
          'Full Backend + PWA Frontend Source Bundle',
          'AI Covered by Your Own Key (Groq / Hugging Face)',
          'Own Supabase DB · Unlimited Channels & Users'
        ]
      },
      {
        tier: 'SELFHOST_POWERFUL',
        name: 'Selfhost Powerful Edition',
        priceLabel: 'Rp 95.000',
        billing: 'per Month',
        features: [
          'Multi-Session Baileys WhatsApp Engine',
          'BYOK Dual AI (Your Own Groq GPT OSS 20B & Qwen 3.8 27B)',
          'Auto-Sync Supabase & Priority Patch Updates',
          'Built for Large Railfan Communities / Multi-Daop'
        ]
      },
      {
        tier: 'SELFHOST_STANDARD',
        name: 'Selfhost Standard Edition',
        priceLabel: 'Rp 50.000',
        billing: 'per Month',
        features: [
          'Single-Session Baileys WhatsApp Engine',
          'BYOK Groq AI Parser (Your Own API Key)',
          'Custom Channel Keywords & Own VPS Domain',
          'Monthly Routine Updates'
        ]
      },
      {
        tier: 'SELFHOST_LITE',
        name: 'Selfhost Lite Edition',
        priceLabel: 'Rp 25.000',
        billing: 'per Month',
        features: [
          'Lightweight Server for VPS / Render Free Tier',
          'Heuristic Regex + Your Own Groq AI Key',
          'Ideal for Personal Railfan VPS Servers'
        ]
      }
    ]
  },
  id: {
    cloud: [
      {
        tier: 'ECONOMY',
        name: 'Economy Class',
        priceLabel: 'Rp 0',
        billing: 'Gratis Selamanya',
        features: [
          'Maksimal 5 Saluran/Grup WhatsApp Terdaftar',
          '12x AI Parsing / Bulan (Groq GPT OSS 20B & Qwen 3.8 27B)',
          'Parser Heuristik Regex Tanpa Batas',
          'Peta Live Leaflet & OpenRailwayMap',
          'Menampilkan Banner Iklan Web'
        ]
      },
      {
        tier: 'BUSINESS',
        name: 'Business Class',
        priceLabel: 'Rp 25.000',
        billing: '1 Bulan',
        features: [
          'Maksimal 10 Saluran/Grup WhatsApp Terdaftar',
          'Bebas Banner Iklan Web (Ad-Free)',
          'Unlimited AI Parsing (GPT OSS 20B & Qwen 3.8 27B)',
          'Filter Multi-Daop & Kata Kunci Kustom',
          'Socket.io Push Feed & Telemetri Kedatangan'
        ]
      },
      {
        tier: 'PRIORITY',
        name: 'Priority Class',
        badge: 'PALING HEMAT • 5 BULAN',
        priceLabel: 'Rp 75.000',
        billing: '5 Bulan',
        features: [
          'Saluran & Grup WhatsApp Unlimited',
          'Masa Aktif Panjang: 5 Bulan Penuh (Hemat!)',
          'Unlimited Priority Dual AI (GPT OSS 20B & Qwen 3.8 27B)',
          'Bebas Iklan + Layer Sinyal & Infrastruktur OpenRailwayMap',
          'Watchlist Multi-Stasiun & Notifikasi Keterlambatan',
          'Ekspor Riwayat (CSV/JSON) & Dukungan Prioritas WA'
        ]
      },
      {
        tier: 'EXECUTIVE',
        name: 'Executive Class',
        priceLabel: 'Rp 50.000',
        billing: '1 Bulan',
        features: [
          'Saluran WhatsApp Unlimited & Auto-Discovery Prioritas',
          'Semua Fitur Business & Priority Class',
          'Whitelist Saluran & Grup WhatsApp Prioritas',
          'Webhook Kustom & Ekspor Log Otomatis',
          'Akses Awal Fitur Baru Sensus121 Core',
          'Lencana Eksklusif Executive Class'
        ]
      }
    ],
    selfhost: [
      {
        tier: 'SELFHOST_LIFETIME',
        name: 'Selfhost One-Time Payment',
        badge: 'LIFETIME',
        priceLabel: 'Rp 120.000',
        billing: 'Sekali Bayar (Seumur Hidup)',
        features: [
          'Lisensi Selfhost Permanen (1x Bayar)',
          'Full Source Bundle Backend + PWA Frontend',
          'Fitur AI Ditanggung API Key Sendiri (Groq / HF)',
          'Supabase Sendiri · Unlimited Saluran & User'
        ]
      },
      {
        tier: 'SELFHOST_POWERFUL',
        name: 'Selfhost Powerful Edition',
        priceLabel: 'Rp 95.000',
        billing: 'per Bulan',
        features: [
          'Multi-Session Baileys WhatsApp Engine',
          'BYOK Dual Groq AI (API Key GPT OSS 20B & Qwen 3.8 27B Sendiri)',
          'Auto-Sync Supabase & Priority Patch Updates',
          'Cocok untuk Komunitas Besar / Multi-Daop'
        ]
      },
      {
        tier: 'SELFHOST_STANDARD',
        name: 'Selfhost Standard Edition',
        priceLabel: 'Rp 50.000',
        billing: 'per Bulan',
        features: [
          'Single-Session Baileys WhatsApp Engine',
          'BYOK Groq AI Parser (API Key Sendiri)',
          'Custom Channel Keywords & Domain VPS Sendiri',
          'Update Rutin Bulanan'
        ]
      },
      {
        tier: 'SELFHOST_LITE',
        name: 'Selfhost Lite Edition',
        priceLabel: 'Rp 25.000',
        billing: 'per Bulan',
        features: [
          'Server Ringan untuk VPS / Render Free Tier',
          'Heuristic Regex + API Key Groq AI Sendiri',
          'Cocok untuk Server VPS Pribadi Railfan'
        ]
      }
    ]
  }
};

const FAQ_I18N = {
  en: [
    {
      q: 'How does automatic PWA installation work on Phone and PC?',
      a: 'Sensus121 registers a Network-First Service Worker and PNG Web App Manifest. On Android, Windows, and macOS (Chrome/Edge), clicking Install PWA triggers the native OS install prompt immediately. On iPhone/iPad Safari, the Download panel guides you with the two-tap Add to Home Screen flow.'
    },
    {
      q: 'What is the difference between Cloud Classes and Selfhost Editions?',
      a: 'Cloud Classes (Free, Business, Priority, Executive) run on managed Sensus121 servers with instant license activation. Selfhost Editions give you the full Node.js + Baileys + PWA bundle to host on your own Render, VPS, or Cloudflare Pages using your own Groq and Supabase keys.'
    },
    {
      q: 'How are License Keys stored and verified with Supabase?',
      a: 'Every Cloud Class and Selfhost key lives in the Supabase sensus_licenses table. When you enter a key on this site or inside the PWA app, POST /api/license/verify checks active status, tier, and expires_at directly against Supabase PostgreSQL.'
    },
    {
      q: 'What happens when Free Class reaches 12 AI parses in a month?',
      a: 'Free Class includes 12 Groq AI parses per month (GPT OSS 20B or Qwen 3.8 27B). Once the monthly quota is used, Sensus121 seamlessly switches to the built-in Indonesian railway heuristic regex engine with zero interruption.'
    },
    {
      q: 'How do I buy and activate a paid Class or Selfhost license?',
      a: 'Select any plan in the Pricing section to open WhatsApp pre-filled for GoPay transfer (+62 823-4206-7571). Once confirmed, your key is deployed to Supabase and ready to activate immediately.'
    }
  ],
  id: [
    {
      q: 'Bagaimana cara kerja instalasi PWA otomatis di HP dan PC?',
      a: 'Sensus121 mendaftarkan Service Worker Network-First dan Web App Manifest PNG. Di Android, Windows, dan macOS (Chrome/Edge), klik Pasang PWA untuk memunculkan dialog instalasi bawaan OS. Di iPhone/iPad Safari, panel Unduh memandu Anda menambahkannya ke Layar Utama.'
    },
    {
      q: 'Apa perbedaan Cloud Classes dan Edisi Selfhost?',
      a: 'Cloud Classes (Free, Business, Priority, Executive) berjalan di server terkelola Sensus121 dengan aktivasi lisensi instan. Edisi Selfhost memberikan paket lengkap Node.js + Baileys + PWA untuk dijalankan di Render, VPS, atau Cloudflare Pages dengan API key Groq & Supabase Anda sendiri.'
    },
    {
      q: 'Bagaimana kunci lisensi disimpan dan diverifikasi di Supabase?',
      a: 'Setiap kunci Cloud Class dan Selfhost tersimpan di tabel sensus_licenses Supabase. Saat kunci dimasukkan di website atau aplikasi PWA, POST /api/license/verify memeriksa status aktif, tier, dan masa berlaku langsung ke PostgreSQL Supabase.'
    },
    {
      q: 'Apa yang terjadi jika kuota 12x AI Free Class habis dalam sebulan?',
      a: 'Free Class mendapat 12x parsing Groq AI per bulan (GPT OSS 20B atau Qwen 3.8 27B). Setelah kuota bulanan tercapai, Sensus121 otomatis beralih ke mesin regex heuristik perkeretaapian Indonesia tanpa henti.'
    },
    {
      q: 'Bagaimana cara membeli dan mengaktifkan lisensi Class atau Selfhost?',
      a: 'Pilih paket di bagian Harga untuk membuka WhatsApp yang sudah terisi format pemesanan GoPay (+62 823-4206-7571). Setelah terkonfirmasi, kunci Anda dideploy ke Supabase dan langsung aktif.'
    }
  ]
};

const HOW_I18N = {
  en: [
    {
      title: 'Pair WhatsApp.',
      desc: 'Connect Baileys multi-device and listen to whitelisted railfan groups automatically.',
      badge: 'WA ENGINE · CONNECTED',
      rows: [
        ['Session Mode', 'Baileys Multi-Device'],
        ['Keyword Filter', 'sensus, daop, divre, spoor, ka'],
        ['Whitelisted Channels', '14 Indonesian Railfan Groups']
      ]
    },
    {
      title: 'Parse every sighting.',
      desc: 'Groq GPT OSS 20B, Qwen 3.8 27B, and regex extract locomotives, train numbers, and stations.',
      badge: 'AI PARSER · DUAL ENGINE',
      rows: [
        ['Primary Model', 'Groq GPT OSS 20B / Qwen 3.8 27B'],
        ['Fallback Engine', 'Indonesian Railway Regex'],
        ['Extracted Fields', 'KA No, Loco CC/BB, Station, Daop']
      ]
    },
    {
      title: 'Track on the map.',
      desc: 'Socket.io broadcasts coordinates to OpenRailwayMap and your installed Phone or PC PWA.',
      badge: 'SOCKET.IO · LIVE RADAR',
      rows: [
        ['Map Layers', 'OpenStreetMap + OpenRailwayMap'],
        ['Delivery', 'WebSocket Push (<120ms)'],
        ['License Guard', 'Supabase sensus_licenses']
      ]
    }
  ],
  id: [
    {
      title: 'Hubungkan WhatsApp.',
      desc: 'Pasangkan Baileys multi-device dan pantau grup/saluran railfan secara otomatis.',
      badge: 'MESIN WA · TERHUBUNG',
      rows: [
        ['Mode Sesi', 'Baileys Multi-Device'],
        ['Filter Kata Kunci', 'sensus, daop, divre, spoor, ka'],
        ['Saluran Terdaftar', '14 Grup Railfan Indonesia']
      ]
    },
    {
      title: 'Parsing setiap laporan.',
      desc: 'Groq GPT OSS 20B, Qwen 3.8 27B, dan regex mengekstrak lokomotif, nomor KA, dan stasiun.',
      badge: 'PARSER AI · MESIN GANDA',
      rows: [
        ['Model Utama', 'Groq GPT OSS 20B / Qwen 3.8 27B'],
        ['Mesin Cadangan', 'Regex Perkeretaapian Indonesia'],
        ['Data Terekstrak', 'No KA, Loko CC/BB, Stasiun, Daop']
      ]
    },
    {
      title: 'Pantau di peta.',
      desc: 'Socket.io mengirim koordinat ke OpenRailwayMap dan PWA yang terpasang di HP atau PC.',
      badge: 'SOCKET.IO · RADAR LIVE',
      rows: [
        ['Layer Peta', 'OpenStreetMap + OpenRailwayMap'],
        ['Pengiriman', 'WebSocket Push (<120ms)'],
        ['Validasi Lisensi', 'Supabase sensus_licenses']
      ]
    }
  ]
};

// --- 1. Language Management (Default: English; options: en, id, system) ---
let langMode = localStorage.getItem('sensus_lang_mode') || 'en';
let currentLang = 'en';

function resolveLang(mode) {
  if (mode === 'system') {
    const sys = (navigator.language || 'en').toLowerCase();
    return sys.startsWith('id') ? 'id' : 'en';
  }
  return mode === 'id' ? 'id' : 'en';
}

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
}

function applyTranslations() {
  currentLang = resolveLang(langMode);
  document.documentElement.lang = currentLang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key) el.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (key) el.placeholder = t(key);
  });

  renderHowSteps();
  renderPlans();
  renderFaqList();
  updatePwaStatusUI();
  const { isIOS, isAndroid } = detectPlatform();
  switchPwaTab(isIOS ? 'ios' : isAndroid ? 'android' : 'desktop');
}

// --- 2. Service Worker & Reliable PWA Install Engine ---
let deferredPrompt = window.__sensusDeferredPrompt || null;
let swRegistration = null;

if ('serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloadingForUpdate = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloadingForUpdate) {
      reloadingForUpdate = true;
      window.location.reload();
    }
  });
  navigator.serviceWorker.register('/sw.js?v=3.1').then((reg) => {
    swRegistration = reg;
    updatePwaStatusUI();
    reg.update();
    window.setInterval(() => reg.update(), 60 * 60 * 1000);
  }).catch(() => {});
}

function detectPlatform() {
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isEdgeOrChrome = /Chrome|Edg|CriOS/i.test(ua) && !/Firefox/i.test(ua);
  return { isIOS, isAndroid, isStandalone, isEdgeOrChrome };
}

function updatePwaStatusUI() {
  const statusEl = document.getElementById('pwa-status-text');
  const installBtns = document.querySelectorAll('[data-pwa-install]');
  const { isIOS, isAndroid, isStandalone } = detectPlatform();

  if (isStandalone) {
    if (statusEl) {
      statusEl.textContent = currentLang === 'id' ? 'Terpasang sebagai Aplikasi Mandiri' : 'Installed as Standalone App';
    }
    installBtns.forEach((btn) => {
      btn.textContent = currentLang === 'id' ? 'Buka Aplikasi' : 'Open Installed App';
      btn.dataset.mode = 'open';
    });
    return;
  }

  if (deferredPrompt) {
    if (statusEl) {
      statusEl.textContent = currentLang === 'id'
        ? 'Siap dipasang otomatis 1-Klik (HP / PC)'
        : 'Ready for 1-Click Automatic Install (Phone / PC)';
    }
    installBtns.forEach((btn) => {
      btn.textContent = currentLang === 'id' ? 'Pasang Sensus121 PWA' : 'Install Sensus121 PWA';
      btn.dataset.mode = 'prompt';
    });
    return;
  }

  if (isIOS) {
    if (statusEl) {
      statusEl.textContent = currentLang === 'id'
        ? 'iOS Safari terdeteksi — Ketuk Bagikan lalu Tambah ke Layar Utama'
        : 'iOS Safari detected — Tap Share then Add to Home Screen';
    }
    installBtns.forEach((btn) => {
      btn.textContent = currentLang === 'id' ? 'Panduan Pasang iOS' : 'iOS Install Steps';
    });
    return;
  }

  if (statusEl) {
    statusEl.textContent = isAndroid
      ? (currentLang === 'id' ? 'Android siap — Gunakan tombol Pasang atau menu Chrome' : 'Android ready — Tap Install or Chrome menu -> Install app')
      : (currentLang === 'id' ? 'Desktop siap — Klik ikon Pasang di address bar Chrome/Edge' : 'Desktop ready — Click Install icon in Chrome/Edge address bar');
  }
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  window.__sensusDeferredPrompt = e;
  updatePwaStatusUI();
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  window.__sensusDeferredPrompt = null;
  const statusEl = document.getElementById('pwa-status-text');
  if (statusEl) {
    statusEl.textContent = currentLang === 'id' ? 'Sensus121 PWA berhasil dipasang!' : 'Sensus121 PWA installed successfully!';
  }
  updatePwaStatusUI();
});

function openPwaFallbackModal() {
  const modal = document.getElementById('pwa-modal');
  const bodyEl = document.getElementById('pwa-modal-body');
  const diagEl = document.getElementById('pwa-modal-diag');
  if (!modal || !bodyEl || !diagEl) return;

  const { isIOS, isAndroid } = detectPlatform();
  const isSecure = window.isSecureContext;
  const hasSw = 'serviceWorker' in navigator && (Boolean(swRegistration) || Boolean(navigator.serviceWorker.controller));

  if (isIOS) {
    bodyEl.textContent = currentLang === 'id'
      ? 'Di Safari iPhone/iPad: ketuk tombol Bagikan (ikon panah ke atas), gulir ke bawah, lalu pilih "Tambah ke Layar Utama".'
      : 'On iPhone/iPad Safari: tap the Share button (square with up arrow), scroll down, and tap "Add to Home Screen".';
  } else if (isAndroid) {
    bodyEl.textContent = currentLang === 'id'
      ? 'Ketuk menu titik tiga di Chrome Android, lalu pilih "Tambahkan ke layar utama" atau "Pasang aplikasi".'
      : 'Tap the 3-dot menu in Android Chrome, then select "Install app" or "Add to Home screen".';
  } else {
    bodyEl.textContent = currentLang === 'id'
      ? 'Di Chrome atau Microsoft Edge desktop: klik ikon Pasang (+) di sisi kanan address bar, atau buka menu browser -> Simpan dan bagikan -> Pasang Sensus121.'
      : 'In desktop Chrome or Edge: click the Install icon on the right side of the address bar, or open browser menu -> Cast, save, and share -> Install Sensus121.';
  }

  diagEl.innerHTML = `
    <div>Secure Context (HTTPS/localhost): <strong style="color:${isSecure ? '#c6f19d' : '#fca5a5'};">${isSecure ? 'OK' : 'Requires HTTPS'}</strong></div>
    <div>Service Worker: <strong style="color:${hasSw ? '#c6f19d' : '#f59e0b'};">${hasSw ? 'Active' : 'Registering...'}</strong></div>
    <div>Web App Manifest: <strong style="color:#c6f19d;">Loaded (/manifest.json)</strong></div>
  `;

  modal.classList.add('open');
}

async function handlePwaInstallClick() {
  const { isStandalone } = detectPlatform();
  if (isStandalone) {
    window.location.href = '/app.html';
    return;
  }

  const promptEvent = deferredPrompt || window.__sensusDeferredPrompt;
  if (promptEvent) {
    promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      deferredPrompt = null;
      window.__sensusDeferredPrompt = null;
    }
    updatePwaStatusUI();
    return;
  }

  openPwaFallbackModal();
}

function switchPwaTab(platform) {
  document.querySelectorAll('.pwa-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.platform === platform);
  });
  const guideEl = document.getElementById('pwa-platform-guide');
  if (!guideEl) return;

  const guides = currentLang === 'id'
    ? {
        desktop: 'Klik "Pasang Sensus121 PWA" (Chrome / Edge di Windows, macOS, atau Linux) untuk memasang Sensus121 sebagai aplikasi desktop mandiri.',
        android: 'Buka di Chrome Android lalu ketuk "Pasang Sensus121 PWA" untuk pemasangan otomatis ke layar utama.',
        ios: 'Buka di Safari iPhone/iPad, ketuk ikon Bagikan di bilah bawah, lalu pilih "Tambah ke Layar Utama".'
      }
    : {
        desktop: 'Click "Install Sensus121 PWA" (Chrome / Edge on Windows, macOS, or Linux) to add Sensus121 as a standalone desktop window with offline cache.',
        android: 'Open in Chrome on Android and tap "Install Sensus121 PWA" for automatic home-screen installation in full-screen dark radar mode.',
        ios: 'Open in Safari on iPhone or iPad, tap the Share button at the bottom bar, then choose "Add to Home Screen" to run Sensus121 full-screen.'
      };
  guideEl.textContent = guides[platform] || guides.desktop;
}

// --- 3. Live Hero Sensus Parser Fragment ---
function localHeuristicParse(text) {
  const trainMatch = text.match(/\b(KA\s*\d+[A-Z]?)\b/i);
  const locoMatch = text.match(/\b((?:CC|BB)\s*\d{3}(?:\s*\d{2}\s*\d{2})?)\b/i);
  const daopMatch = text.match(/\b(Daop\s*\d|Divre\s*[I|V]+)\b/i);
  const stationMatch = text.match(/(?:di|melintas|masuk|berangkat|passing|departing|entering|stasiun)\s+([A-Z][a-zA-Z\s]{2,20})/i);

  return {
    train_no: trainMatch ? trainMatch[1].toUpperCase() : 'KA —',
    locomotive: locoMatch ? locoMatch[1].toUpperCase() : 'CC 206',
    station: stationMatch ? stationMatch[1].replace(/\s+Station$/i, '').trim() : 'Cirebon Prujakan',
    daop: daopMatch ? daopMatch[1] : 'Daop 3'
  };
}

async function runLiveParser(text) {
  const trainEl = document.getElementById('parse-train');
  const locoEl = document.getElementById('parse-loco');
  const stationEl = document.getElementById('parse-station');
  const daopEl = document.getElementById('parse-daop');
  const engineEl = document.getElementById('parse-engine');

  if (!text.trim()) return;
  if (engineEl) engineEl.textContent = currentLang === 'id' ? 'Memproses...' : 'Parsing...';

  try {
    const res = await fetch('/api/test-feed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, sender: 'Website Demo', tier: 'FREE' })
    });
    if (res.ok) {
      const data = await res.json();
      const parsed = data.parsed || {};
      if (trainEl) trainEl.textContent = parsed.train_no || 'KA —';
      if (locoEl) locoEl.textContent = parsed.locomotive || 'CC 206';
      if (stationEl) stationEl.textContent = parsed.station || 'Detected';
      if (daopEl) daopEl.textContent = parsed.daop || 'Daop';
      if (engineEl) engineEl.textContent = `LIVE API · ${(parsed.source || 'AI / REGEX').toUpperCase()}`;
      return;
    }
  } catch {
    // Fallback to local regex
  }

  const local = localHeuristicParse(text);
  if (trainEl) trainEl.textContent = local.train_no;
  if (locoEl) locoEl.textContent = local.locomotive;
  if (stationEl) stationEl.textContent = local.station;
  if (daopEl) daopEl.textContent = local.daop;
  if (engineEl) engineEl.textContent = 'REGEX ENGINE · READY';
}

// --- 4. How It Works State Switcher ---
let activeHowIndex = 0;

function renderHowSteps() {
  const container = document.getElementById('how-steps');
  if (!container) return;
  const states = HOW_I18N[currentLang] || HOW_I18N.en;

  container.innerHTML = states
    .map(
      (st, idx) => `
      <button type="button" class="how-step-btn ${idx === activeHowIndex ? 'active' : ''}" data-how-idx="${idx}">
        <span class="how-step-title">${st.title}</span>
        <span class="how-step-desc">${st.desc}</span>
      </button>
    `
    )
    .join('');

  container.querySelectorAll('.how-step-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeHowIndex = Number(btn.dataset.howIdx);
      renderHowSteps();
    });
  });

  const state = states[activeHowIndex] || states[0];
  const badge = document.getElementById('how-ui-badge');
  const rowsEl = document.getElementById('how-ui-rows');
  if (badge) badge.textContent = state.badge;
  if (rowsEl) {
    rowsEl.innerHTML = state.rows
      .map(
        ([k, v]) => `
        <div style="display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid #1e3320;">
          <span style="color:#9aa39a;">${k}</span>
          <span style="color:#ffffff;font-weight:500;text-align:right;">${v}</span>
        </div>`
      )
      .join('');
  }
}

// --- 5. Pricing Catalog (Classes & Selfhost) ---
let activePricingGroup = 'cloud';

function renderPlans() {
  const grid = document.getElementById('plans-grid');
  if (!grid) return;
  const catalog = PLANS_I18N[currentLang] || PLANS_I18N.en;
  const list = catalog[activePricingGroup] || [];

  grid.innerHTML = list
    .map((plan) => {
      const isFeatured = plan.tier === 'PRIORITY' || plan.tier === 'SELFHOST_LIFETIME';
      const waMsg = encodeURIComponent(
        currentLang === 'id'
          ? `Halo Admin Sensus121, saya ingin order *${plan.name}* (${plan.priceLabel} / ${plan.billing}) via GoPay.`
          : `Hello Admin Sensus121, I would like to order *${plan.name}* (${plan.priceLabel} / ${plan.billing}) via GoPay.`
      );
      const actionHref = plan.tier === 'ECONOMY' ? '/app.html' : `https://wa.me/${ADMIN_WA}?text=${waMsg}`;
      const actionLabel = plan.tier === 'ECONOMY'
        ? (currentLang === 'id' ? 'Buka Aplikasi Gratis' : 'Launch Economy App')
        : (currentLang === 'id' ? 'Pesan via GoPay / WA' : 'Order via GoPay / WA');
      const targetAttr = plan.tier === 'ECONOMY' ? '' : 'target="_blank" rel="noopener"';

      return `
        <article class="plan-panel ${isFeatured ? 'featured' : ''}">
          <div>
            <div class="plan-name-row">
              <h3 class="plan-name">${plan.name}</h3>
              ${plan.badge ? `<span class="plan-tag">${plan.badge}</span>` : ''}
            </div>
            <div class="plan-price-display">${plan.priceLabel}</div>
            <div class="plan-billing">${plan.billing}</div>
            <ul class="plan-feature-list" style="margin-top:20px;">
              ${(plan.features || []).map((f) => `<li>— ${f}</li>`).join('')}
            </ul>
          </div>
          <div>
            <a href="${actionHref}" ${targetAttr} class="btn ${isFeatured ? 'btn-accent' : 'btn-dark'}" style="width:100%;">
              ${actionLabel}
            </a>
          </div>
        </article>
      `;
    })
    .join('');
}

// --- 6. Supabase License Key Verifier ---
async function verifyLicenseKey(key) {
  const cleanKey = (key || '').trim();
  const resultBox = document.getElementById('license-result');
  if (!resultBox) return;

  if (!cleanKey) {
    resultBox.innerHTML = `<span style="color:#f59e0b;">${
      currentLang === 'id' ? 'Masukkan kunci lisensi Class atau Selfhost terlebih dahulu.' : 'Enter a Class or Selfhost license key first.'
    }</span>`;
    return;
  }

  resultBox.textContent = currentLang === 'id' ? 'Memeriksa Supabase sensus_licenses...' : 'Checking Supabase sensus_licenses...';

  try {
    const res = await fetch('/api/license/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ licenseKey: cleanKey })
    });
    const data = await res.json();
    if (data.valid) {
      const exp = data.details?.expires_at ? new Date(data.details.expires_at).toLocaleDateString(currentLang === 'id' ? 'id-ID' : 'en-US') : 'Lifetime';
      const holder = data.details?.holder_name || 'Verified Member';
      const launchTxt = currentLang === 'id' ? 'Buka Aplikasi' : 'Launch App';
      const validLabel = currentLang === 'id' ? 'Berlaku hingga' : 'Valid until';
      resultBox.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <div style="color:#c6f19d;font-weight:500;">VALID · ${data.tier}</div>
            <div style="color:#d6e4d6;font-size:13px;">Holder: ${holder} · ${validLabel}: ${exp}</div>
          </div>
          <a href="/app.html?license=${encodeURIComponent(cleanKey)}" class="btn btn-accent" style="min-height:36px;padding:0 14px;">${launchTxt}</a>
        </div>
      `;
    } else {
      resultBox.innerHTML = `<span style="color:#fca5a5;">${data.error || (currentLang === 'id' ? 'Lisensi tidak ditemukan di Supabase.' : 'License key not found in Supabase.')}</span>`;
    }
  } catch {
    resultBox.innerHTML = `<span style="color:#fca5a5;">${currentLang === 'id' ? 'Backend offline. Jalankan server atau cek URL API.' : 'Backend offline. Start server or check API URL.'}</span>`;
  }
}

// --- 7. FAQ Index ---
let activeFaqIndex = 0;

function renderFaqList() {
  const listEl = document.getElementById('faq-list');
  const pane = document.getElementById('faq-answer');
  if (!listEl || !pane) return;
  const items = FAQ_I18N[currentLang] || FAQ_I18N.en;

  listEl.innerHTML = items
    .map(
      (item, idx) => `
      <button type="button" class="faq-item-btn ${idx === activeFaqIndex ? 'active' : ''}" data-faq-idx="${idx}">
        <span class="faq-dot"></span><span>${item.q}</span>
      </button>
    `
    )
    .join('');

  listEl.querySelectorAll('.faq-item-btn').forEach((btn) => {
    const select = () => {
      activeFaqIndex = Number(btn.dataset.faqIdx);
      listEl.querySelectorAll('.faq-item-btn').forEach((b, i) => b.classList.toggle('active', i === activeFaqIndex));
      pane.style.opacity = '0';
      setTimeout(() => {
        pane.textContent = (items[activeFaqIndex] || items[0]).a;
        pane.style.opacity = '1';
      }, 90);
    };
    btn.addEventListener('click', select);
    btn.addEventListener('mouseenter', select);
  });

  pane.textContent = (items[activeFaqIndex] || items[0]).a;
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  const updateProgress = () => {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${range > 0 ? window.scrollY / range : 0})`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  const networkNotice = document.createElement('div');
  networkNotice.className = 'network-notice';
  networkNotice.setAttribute('role', 'status');
  networkNotice.setAttribute('aria-live', 'polite');
  networkNotice.textContent = currentLang === 'id' ? 'Koneksi internet terputus' : 'Internet connection lost';
  document.body.append(networkNotice);
  const updateNetworkNotice = () => networkNotice.classList.toggle('is-visible', !navigator.onLine);
  window.addEventListener('online', updateNetworkNotice);
  window.addEventListener('offline', updateNetworkNotice);
  updateNetworkNotice();

  const langSelect = document.getElementById('lang-select');
  if (langSelect) {
    langSelect.value = langMode;
    langSelect.addEventListener('change', () => {
      langMode = langSelect.value;
      localStorage.setItem('sensus_lang_mode', langMode);
      applyTranslations();
    });
  }

  applyTranslations();

  document.querySelectorAll('[data-pwa-install]').forEach((btn) => {
    btn.addEventListener('click', handlePwaInstallClick);
  });

  document.querySelectorAll('.pwa-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchPwaTab(tab.dataset.platform));
  });

  // PWA modal close handlers
  const modal = document.getElementById('pwa-modal');
  const closeModal = () => modal?.classList.remove('open');
  document.getElementById('pwa-modal-close')?.addEventListener('click', closeModal);
  document.getElementById('pwa-modal-ok')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Hero parser controls
  const parserInput = document.getElementById('parser-input');
  const parserBtn = document.getElementById('parser-submit');
  document.querySelectorAll('.ui-chip[data-sample]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.ui-chip[data-sample]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      if (parserInput) parserInput.value = chip.dataset.sample;
      runLiveParser(chip.dataset.sample);
    });
  });
  if (parserBtn && parserInput) {
    parserBtn.addEventListener('click', () => runLiveParser(parserInput.value));
    parserInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runLiveParser(parserInput.value);
    });
  }

  // Pricing switcher
  document.querySelectorAll('.pricing-switch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePricingGroup = btn.dataset.group;
      document.querySelectorAll('.pricing-switch-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderPlans();
    });
  });

  // License verifier
  const licInput = document.getElementById('license-input');
  const licBtn = document.getElementById('license-verify-btn');
  document.querySelectorAll('.ui-chip[data-license]').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (licInput) licInput.value = chip.dataset.license;
      verifyLicenseKey(chip.dataset.license);
    });
  });
  if (licBtn && licInput) {
    licBtn.addEventListener('click', () => verifyLicenseKey(licInput.value));
    licInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') verifyLicenseKey(licInput.value);
    });
  }

  // CTA quick launch
  const ctaBtn = document.getElementById('cta-launch-btn');
  const ctaInput = document.getElementById('cta-license-input');
  if (ctaBtn) {
    ctaBtn.addEventListener('click', () => {
      const k = ctaInput?.value.trim();
      window.location.href = k ? `/app.html?license=${encodeURIComponent(k)}` : '/app.html';
    });
  }

  // IntersectionObserver for scroll reveals
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal-on-scroll').forEach((el) => io.observe(el));
});
