/**
 * Sensus121 Frontend Application
 * Leaflet.js with OpenRailwayMap, Real-time Socket.io Ingestion,
 * Live Interactive Search Dropdown with Instant Map Focus,
 * Web Search Intelligence, and Offline Resilience.
 * Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.
 */

// Grab stations data from window or fallback
const defaultStations = (typeof window !== 'undefined' && window.SENSUS_DEFAULT_STATIONS) ? window.SENSUS_DEFAULT_STATIONS : [
  { code: 'GMR', name: 'Gambir', city: 'Jakarta Pusat', daop: 'Daop 1 Jakarta', lat: -6.17666, lng: 106.83056 },
  { code: 'PSE', name: 'Pasar Senen', city: 'Jakarta Pusat', daop: 'Daop 1 Jakarta', lat: -6.17472, lng: 106.84472 },
  { code: 'JNG', name: 'Jatinegara', city: 'Jakarta Timur', daop: 'Daop 1 Jakarta', lat: -6.21500, lng: 106.87028 },
  { code: 'BKS', name: 'Bekasi', city: 'Bekasi', daop: 'Daop 1 Jakarta', lat: -6.23611, lng: 106.99944 },
  { code: 'BD', name: 'Bandung', city: 'Bandung', daop: 'Daop 2 Bandung', lat: -6.91444, lng: 107.60250 },
  { code: 'CN', name: 'Cirebon', city: 'Cirebon', daop: 'Daop 3 Cirebon', lat: -6.70583, lng: 108.55528 },
  { code: 'SMT', name: 'Semarang Tawang', city: 'Semarang', daop: 'Daop 4 Semarang', lat: -6.96444, lng: 110.42833 },
  { code: 'PWT', name: 'Purwokerto', city: 'Banyumas', daop: 'Daop 5 Purwokerto', lat: -7.41889, lng: 109.22167 },
  { code: 'KYA', name: 'Kroya', city: 'Cilacap', daop: 'Daop 5 Purwokerto', lat: -7.63000, lng: 109.25333 },
  { code: 'YK', name: 'Yogyakarta (Tugu)', city: 'Yogyakarta', daop: 'Daop 6 Yogyakarta', lat: -7.78917, lng: 110.36333 },
  { code: 'SLO', name: 'Solo Balapan', city: 'Surakarta', daop: 'Daop 6 Yogyakarta', lat: -7.55833, lng: 110.82139 },
  { code: 'MN', name: 'Madiun', city: 'Madiun', daop: 'Daop 7 Madiun', lat: -7.61861, lng: 111.52444 },
  { code: 'SGU', name: 'Surabaya Gubeng', city: 'Surabaya', daop: 'Daop 8 Surabaya', lat: -7.26528, lng: 112.75222 },
  { code: 'SBI', name: 'Surabaya Pasarturi', city: 'Surabaya', daop: 'Daop 8 Surabaya', lat: -7.24778, lng: 112.73167 },
  { code: 'KRN', name: 'Krian', city: 'Sidoarjo', daop: 'Daop 8 Surabaya', lat: -7.41167, lng: 112.58028 },
  { code: 'JR', name: 'Jember', city: 'Jember', daop: 'Daop 9 Jember', lat: -8.16472, lng: 113.70333 },
  { code: 'KTG', name: 'Ketapang', city: 'Banyuwangi', daop: 'Daop 9 Jember', lat: -8.14694, lng: 114.39722 },
  { code: 'MDN', name: 'Medan', city: 'Medan', daop: 'Divre I Sumatera Utara', lat: 3.59083, lng: 98.68000 }
];

const defaultFeeds = (typeof window !== 'undefined' && window.SENSUS_DEMO_FEEDS) ? window.SENSUS_DEMO_FEEDS : [
  {
    id: 'demo-1',
    train_no: 'KA 1',
    train_name: 'Argo Bromo Anggrek',
    loco_no: 'CC 206 13 55',
    station_code: 'GMR',
    station_name: 'Gambir',
    daop: 'Daop 1 Jakarta',
    lat: -6.17666,
    lng: 106.83056,
    status: 'Berangkat',
    notes: 'CC 206 13 55 dinas KA 1 Argo Bromo Anggrek lepas Stasiun Gambir (GMR) tepat waktu',
    time: '20:15',
    source: 'WhatsApp Sensus Daop 1',
    sender: 'Railfan Gambir'
  },
  {
    id: 'demo-2',
    train_no: 'KA 424',
    train_name: 'Commuter Line Dhoho',
    loco_no: 'CC 201 83 25',
    station_code: 'KRN',
    station_name: 'Krian',
    daop: 'Daop 8 Surabaya',
    lat: -7.41167,
    lng: 112.58028,
    status: 'Langsung (Ls)',
    notes: 'KA 424 Commuter Line Dhoho bawa CC 201 83 25 Ls Stasiun Krian jam 14.15 aman',
    time: '14:15',
    source: 'WhatsApp Sensus Daop 8',
    sender: 'Spoor 8 Crew'
  },
  {
    id: 'demo-3',
    train_no: 'KA 75',
    train_name: 'Pandalungan',
    loco_no: 'CC 203 98 04',
    station_code: 'SMT',
    station_name: 'Semarang Tawang',
    daop: 'Daop 4 Semarang',
    lat: -6.96444,
    lng: 110.42833,
    status: 'Tiba / Masuk Jalur',
    notes: 'KA 75 Pandalungan masuk jalur 4 Semarang Tawang ditarik CC 203 98 04',
    time: '20:45',
    source: 'WhatsApp Sensus Daop 4',
    sender: 'Railfan Tawang'
  },
  {
    id: 'demo-4',
    train_no: 'KA 134',
    train_name: 'Lodaya',
    loco_no: 'CC 206 13 01',
    station_code: 'SLO',
    station_name: 'Solo Balapan',
    daop: 'Daop 6 Yogyakarta',
    lat: -7.55833,
    lng: 110.82139,
    status: 'Tiba',
    notes: 'KA 134 Lodaya tiba jalur 4 Solo Balapan ditarik CC 206 13 01',
    time: '21:10',
    source: 'WhatsApp Sensus Daop 6',
    sender: 'Railfan Solo'
  }
];

const { createApp, ref, computed, onMounted, nextTick, watch } = Vue;

createApp({
  setup() {
    const activeTab = ref('map'); // 'map' | 'feed' | 'stations' | 'websearch'

    // Data lists
    const feeds = ref([...defaultFeeds]);
    const stations = ref([...defaultStations]);
    const searchQuery = ref('');
    const selectedDaop = ref('ALL');
    const isSearchDropdownOpen = ref(false);

    // Web Search
    const webSearchQuery = ref('');
    const webSearchEngine = ref('google');
    const webSearchHistory = ref([
      'CC 206 13 55 Dipo JNG',
      'KA Argo Bromo Anggrek Gapeka 2026',
      'CC 201 83 25 Dipo SDT',
      'KA 75 Pandalungan Gambir Jember'
    ]);

    // Backend URL
    const getInitialApiBase = () => {
      if (window.location.protocol === 'file:' || !window.location.port) {
        return 'http://localhost:4000';
      }
      return window.location.origin;
    };
    const apiBase = ref(getInitialApiBase());

    // WhatsApp Status
    const waStatus = ref({
      status: 'STANDBY',
      qrCodeDataUrl: null,
      pairingCode: null,
      phoneNumber: null,
      whitelistedCount: 14,
      keywords: ['sensus', 'census', 'daop', 'divre', 'spoor', 'railway', 'kereta api', 'ka']
    });
    const pairPhoneInput = ref('');
    const newKeywordInput = ref('');
    const isPairingLoading = ref(false);

    // License
    const GOPAY_ADMIN_NUMBER = '+62 823-4206-7571';
    const GOPAY_CLEAN_PHONE = '6282342067571';

    const normalizeTier = (t) => {
      if (!t) return 'FREE';
      const u = t.toUpperCase();
      if (u === 'PRO') return 'BUSINESS';
      if (u === 'VIP') return 'EXECUTIVE';
      return u;
    };

    const TIER_LABELS = {
      FREE: 'Free',
      BUSINESS: 'Business Class',
      PRIORITY: 'Priority Class',
      EXECUTIVE: 'Executive Class',
      SELFHOST_LIFETIME: 'Selfhost Lifetime',
      SELFHOST_POWERFUL: 'Selfhost Powerful',
      SELFHOST_STANDARD: 'Selfhost Standard',
      SELFHOST_LITE: 'Selfhost Lite'
    };

    const storedTier = normalizeTier(localStorage.getItem('sensus_tier'));
    const license = ref({
      tier: storedTier,
      key: localStorage.getItem('sensus_license_key') || null,
      holderName: localStorage.getItem('sensus_holder_name') || 'Pengguna Railfan',
      valid: storedTier !== 'FREE'
    });
    const tierDisplayName = computed(() => TIER_LABELS[license.value.tier] || license.value.tier);
    const licenseModalTab = ref('cloud'); // 'cloud' | 'selfhost'
    const licenseInput = ref('');
    const licenseError = ref('');
    const licenseSuccess = ref('');
    const isLicenseChecking = ref(false);

    // AI Model & Monthly Free Quota (12 Usage/Month for Free)
    const FREE_MONTHLY_AI_LIMIT = 12;
    const aiModels = ref([
      { key: 'gpt-oss-20b', id: 'openai/gpt-oss-20b', name: 'GPT OSS 20B', provider: 'Groq', description: 'Cepat & ringan via Groq' },
      { key: 'qwen-3.8-27b', id: 'qwen-3.8-27b', name: 'Qwen 3.8 27B', provider: 'Groq', description: 'Akurasi tinggi multi-bahasa via Groq' }
    ]);
    const selectedAiModelKey = ref(localStorage.getItem('sensus_ai_model') || 'gpt-oss-20b');
    const getClientId = () => {
      let cid = localStorage.getItem('sensus_client_id');
      if (!cid) {
        cid = `railfan-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem('sensus_client_id', cid);
      }
      return cid;
    };
    const currentMonthStr = () => {
      const d = new Date();
      return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    };
    const aiMonthlyUsed = ref(
      parseInt(localStorage.getItem(`sensus_ai_used_${currentMonthStr()}`) || '0', 10)
    );
    const isAiUnlimited = computed(() => license.value.tier !== 'FREE');
    const aiQuotaRemaining = computed(() =>
      isAiUnlimited.value ? 'Unlimited' : Math.max(0, FREE_MONTHLY_AI_LIMIT - aiMonthlyUsed.value)
    );
    const activeAiModelObj = computed(() =>
      aiModels.value.find(m => m.key === selectedAiModelKey.value) || aiModels.value[0]
    );

    // Modals
    const showLicenseModal = ref(false);
    const showSettingsModal = ref(false);
    const showAboutModal = ref(false);
    const showPairModal = ref(false);
    const showSimulateModal = ref(false);

    // Simulation
    const simulateText = ref('KA 424 Commuter Line Dhoho bawa CC 201 83 25 Ls Stasiun Krian jam 14.15 aman');
    const simulateSender = ref('Railfan Daop 8');
    const isSimulating = ref(false);

    // Leaflet References & Marker Map
    let leafletMap = null;
    let stationsLayer = null;
    let locomotivesLayer = null;
    let ormStandardLayer = null;
    let ormSignalsLayer = null;
    let baseDarkLayer = null;
    let baseOsmLayer = null;

    const stationMarkersMap = new Map();
    const locoMarkersMap = new Map();

    const isOrmVisible = ref(true);
    const isSignalsVisible = ref(false);
    const activeBaseMap = ref('dark');

    // Instant Search Results (Locomotives, Trains & Stations)
    const instantSearchResults = computed(() => {
      const q = searchQuery.value.trim().toLowerCase();
      if (!q || q.length < 2) return { locos: [], stations: [], total: 0 };

      const matchedLocos = feeds.value.filter(f =>
        f.loco_no?.toLowerCase().includes(q) ||
        f.train_no?.toLowerCase().includes(q) ||
        f.train_name?.toLowerCase().includes(q) ||
        f.notes?.toLowerCase().includes(q)
      ).slice(0, 5);

      const matchedStations = stations.value.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.daop.toLowerCase().includes(q)
      ).slice(0, 6);

      return {
        locos: matchedLocos,
        stations: matchedStations,
        total: matchedLocos.length + matchedStations.length
      };
    });

    // Filtered Feeds for the Feed List Tab
    const filteredFeeds = computed(() => {
      const q = searchQuery.value.trim().toLowerCase();
      return feeds.value.filter(item => {
        const matchQuery =
          !q ||
          item.train_no?.toLowerCase().includes(q) ||
          item.train_name?.toLowerCase().includes(q) ||
          item.loco_no?.toLowerCase().includes(q) ||
          item.station_name?.toLowerCase().includes(q) ||
          item.station_code?.toLowerCase().includes(q) ||
          item.notes?.toLowerCase().includes(q);

        const matchDaop =
          selectedDaop.value === 'ALL' || item.daop?.toLowerCase().includes(selectedDaop.value.toLowerCase());

        return matchQuery && matchDaop;
      });
    });

    // Filtered Stations for the Stations Tab
    const filteredStations = computed(() => {
      const q = searchQuery.value.trim().toLowerCase();
      return stations.value.filter(st => {
        const matchQuery =
          !q ||
          st.name.toLowerCase().includes(q) ||
          st.code.toLowerCase().includes(q) ||
          st.city.toLowerCase().includes(q);

        const matchDaop =
          selectedDaop.value === 'ALL' || st.daop.toLowerCase().includes(selectedDaop.value.toLowerCase());

        return matchQuery && matchDaop;
      });
    });

    const isAdVisible = computed(() => license.value.tier === 'FREE');

    // Handle Search Submit / Enter Key
    const handleSearchSubmit = () => {
      const res = instantSearchResults.value;
      if (res.locos.length > 0) {
        selectSearchResult(res.locos[0], 'loco');
      } else if (res.stations.length > 0) {
        selectSearchResult(res.stations[0], 'station');
      } else {
        // Fallback to Web Search
        activeTab.value = 'websearch';
        webSearchQuery.value = searchQuery.value;
        executeWebSearch(searchQuery.value);
      }
      isSearchDropdownOpen.value = false;
    };

    // Select result from dropdown
    const selectSearchResult = (item, type) => {
      isSearchDropdownOpen.value = false;
      activeTab.value = 'map';

      nextTick(() => {
        if (!leafletMap) initMap();
        if (leafletMap && item.lat && item.lng) {
          leafletMap.flyTo([item.lat, item.lng], 13, { duration: 1.5 });

          // Open popup
          setTimeout(() => {
            if (type === 'station') {
              const marker = stationMarkersMap.get(item.code);
              if (marker) marker.openPopup();
            } else {
              const marker = locoMarkersMap.get(item.id);
              if (marker) marker.openPopup();
            }
          }, 1600);
        }
      });
    };

    // Initialize Leaflet Map
    const initMap = () => {
      const mapElement = document.getElementById('map');
      if (!mapElement) return;

      if (leafletMap) {
        leafletMap.invalidateSize();
        return;
      }

      try {
        leafletMap = L.map('map', {
          center: [-7.35, 110.5],
          zoom: 7,
          zoomControl: false,
          minZoom: 5,
          maxZoom: 19
        });

        L.control.zoom({ position: 'bottomright' }).addTo(leafletMap);

        // Esri World Dark Gray Base (100% Free Tier, No API Key Required)
        baseDarkLayer = L.tileLayer(
          'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
          {
            attribution: '&copy; Esri &copy; OpenStreetMap',
            maxZoom: 16
          }
        ).addTo(leafletMap);

        // OSM Standard Base (Free Tier, No API Key)
        baseOsmLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19
        });

        // OpenRailwayMap Standard Tracks Layer
        ormStandardLayer = L.tileLayer('https://{s}.tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openrailwaymap.org/">OpenRailwayMap</a>',
          maxZoom: 19,
          opacity: 0.95
        }).addTo(leafletMap);

        // OpenRailwayMap Signals Layer
        ormSignalsLayer = L.tileLayer('https://{s}.tiles.openrailwaymap.org/signals/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenRailwayMap Signals',
          maxZoom: 19,
          opacity: 0.85
        });

        stationsLayer = L.layerGroup().addTo(leafletMap);
        locomotivesLayer = L.layerGroup().addTo(leafletMap);

        renderStationMarkers();

        // Render all current feeds
        feeds.value.forEach(f => {
          if (f.lat && f.lng) plotLocomotive(f);
        });

        // Ensure canvas calculation completes
        setTimeout(() => {
          if (leafletMap) leafletMap.invalidateSize();
        }, 300);
      } catch (err) {
        console.error('Leaflet Init Error:', err);
      }
    };

    // Render Station Pins
    const renderStationMarkers = () => {
      if (!stationsLayer) return;
      stationsLayer.clearLayers();
      stationMarkersMap.clear();

      stations.value.forEach(st => {
        const customIcon = L.divIcon({
          className: 'station-pin',
          html: `<div title="${st.name} (${st.code})" style="background:#0284c7; color:#ffffff; border:1px solid #38bdf8; width:10px; height:10px; border-radius:50%; box-shadow:0 0 8px rgba(56,189,248,0.7);"></div>`,
          iconSize: [10, 10],
          iconAnchor: [5, 5]
        });

        const marker = L.marker([st.lat, st.lng], { icon: customIcon });
        marker.bindPopup(`
          <div style="font-size:12px; font-family:sans-serif; min-width:180px;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #1e293b; padding-bottom:4px; margin-bottom:4px;">
              <span style="font-weight:800; color:#38bdf8; font-size:14px;">${st.name}</span>
              <span style="background:#0369a1; color:#e0f2fe; font-size:10px; padding:1px 5px; border-radius:4px; font-weight:700;">${st.code}</span>
            </div>
            <div style="color:#94a3b8;">Kota: <b style="color:#f1f5f9;">${st.city}</b></div>
            <div style="color:#cbd5e1; margin-top:2px;">Wilayah: <b style="color:#38bdf8;">${st.daop}</b></div>
            <div style="color:#64748b; font-size:10px; margin-top:6px;">Koordinat: ${st.lat.toFixed(4)}, ${st.lng.toFixed(4)}</div>
          </div>
        `);
        stationsLayer.addLayer(marker);
        stationMarkersMap.set(st.code, marker);
      });
    };

    // Plot Locomotive Marker
    const plotLocomotive = (feedItem) => {
      if (!leafletMap || !locomotivesLayer || !feedItem.lat || !feedItem.lng) return;

      const locoIcon = L.divIcon({
        className: 'custom-loco-icon',
        html: `
          <div class="loco-marker-container">
            <div class="loco-marker-pulse"></div>
            <div class="loco-marker-icon">KA</div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      const marker = L.marker([feedItem.lat, feedItem.lng], { icon: locoIcon });
      marker.bindPopup(`
        <div style="min-width:220px; font-size:12px; font-family:sans-serif;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #1e293b; padding-bottom:6px; margin-bottom:6px;">
            <span style="font-weight:900; color:#06b6d4; font-size:15px;">${feedItem.train_no}</span>
            <span style="background:#0f766e; color:#ccfbf1; font-size:10px; padding:2px 6px; border-radius:4px; font-weight:700;">${feedItem.status}</span>
          </div>
          <div style="font-weight:700; color:#f8fafc; font-size:13px;">${feedItem.train_name}</div>
          <div style="color:#f59e0b; font-weight:700; margin:4px 0;"><i class="fa fa-train"></i> ${feedItem.loco_no}</div>
          <div style="color:#94a3b8;"><i class="fa fa-map-marker-alt text-cyan-400"></i> ${feedItem.station_name} (${feedItem.station_code})</div>
          <div style="color:#64748b; font-size:10px; margin-top:4px;">Waktu: ${feedItem.time} | Sumber: ${feedItem.source}</div>
          <div style="margin-top:8px; padding:6px; background:#1e293b; border-radius:6px; color:#cbd5e1; font-size:11px; font-style:italic;">"${feedItem.notes}"</div>
        </div>
      `);

      locomotivesLayer.addLayer(marker);
      locoMarkersMap.set(feedItem.id, marker);
    };

    // Toggle OpenRailwayMap Layer
    const toggleOrmLayer = () => {
      if (!leafletMap || !ormStandardLayer) return;
      if (isOrmVisible.value) {
        leafletMap.removeLayer(ormStandardLayer);
        isOrmVisible.value = false;
      } else {
        leafletMap.addLayer(ormStandardLayer);
        isOrmVisible.value = true;
      }
    };

    // Toggle Signals Layer
    const toggleSignalsLayer = () => {
      if (!leafletMap || !ormSignalsLayer) return;
      if (isSignalsVisible.value) {
        leafletMap.removeLayer(ormSignalsLayer);
        isSignalsVisible.value = false;
      } else {
        leafletMap.addLayer(ormSignalsLayer);
        isSignalsVisible.value = true;
      }
    };

    // Set Base Map
    const setBaseMap = (type) => {
      if (!leafletMap) return;
      if (type === 'osm') {
        if (baseDarkLayer) leafletMap.removeLayer(baseDarkLayer);
        if (baseOsmLayer) baseOsmLayer.addTo(leafletMap);
        activeBaseMap.value = 'osm';
      } else {
        if (baseOsmLayer) leafletMap.removeLayer(baseOsmLayer);
        if (baseDarkLayer) baseDarkLayer.addTo(leafletMap);
        activeBaseMap.value = 'dark';
      }
    };

    // Focus region
    const focusRegion = (region) => {
      if (!leafletMap) return;
      if (region === 'JAWA') leafletMap.flyTo([-7.35, 110.5], 7, { duration: 1.2 });
      else if (region === 'SUMATRA') leafletMap.flyTo([-1.5, 103.5], 6.5, { duration: 1.2 });
      else if (region === 'DAOP1') leafletMap.flyTo([-6.22, 106.88], 11, { duration: 1.2 });
      else if (region === 'DAOP6') leafletMap.flyTo([-7.68, 110.60], 10, { duration: 1.2 });
      else if (region === 'DAOP8') leafletMap.flyTo([-7.35, 112.70], 10, { duration: 1.2 });
    };

    // Fly to Station
    const flyToStation = (st) => {
      activeTab.value = 'map';
      nextTick(() => {
        if (!leafletMap) initMap();
        if (leafletMap) {
          leafletMap.flyTo([st.lat, st.lng], 13, { duration: 1.5 });
          setTimeout(() => {
            const m = stationMarkersMap.get(st.code);
            if (m) m.openPopup();
          }, 1600);
        }
      });
    };

    // Fly to Locomotive
    const flyToLoco = (feed) => {
      activeTab.value = 'map';
      nextTick(() => {
        if (!leafletMap) initMap();
        if (leafletMap && feed.lat && feed.lng) {
          leafletMap.flyTo([feed.lat, feed.lng], 12, { duration: 1.5 });
          setTimeout(() => {
            const m = locoMarkersMap.get(feed.id);
            if (m) m.openPopup();
          }, 1600);
        }
      });
    };

    // Web Search
    const executeWebSearch = (overrideQuery) => {
      const q = (overrideQuery || webSearchQuery.value || '').trim();
      if (!q) return;

      if (!webSearchHistory.value.includes(q)) {
        webSearchHistory.value.unshift(q);
        if (webSearchHistory.value.length > 8) webSearchHistory.value.pop();
      }

      let targetUrl = '';
      const encoded = encodeURIComponent(q);

      if (webSearchEngine.value === 'google') {
        targetUrl = `https://www.google.com/search?q=${encodeURIComponent(q + ' kereta api indonesia sensus lokomotif')}`;
      } else if (webSearchEngine.value === 'wiki') {
        targetUrl = `https://id.wikipedia.org/wiki/Special:Search?search=${encoded}`;
      } else if (webSearchEngine.value === 'orm') {
        targetUrl = `https://www.openrailwaymap.org/?lang=id&lat=-7.3&lon=110.5&zoom=8&q=${encoded}`;
      } else if (webSearchEngine.value === 'kai') {
        targetUrl = `https://www.google.com/search?q=${encodeURIComponent('site:booking.kai.id ' + q)}`;
      }

      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    };

    const searchQuickTerm = (term) => {
      webSearchQuery.value = term;
      executeWebSearch(term);
    };

    // Background fetch
    const loadInitialData = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);

        const [stationsRes, feedsRes] = await Promise.all([
          fetch(`${apiBase.value}/api/stations`, { signal: controller.signal }).catch(() => null),
          fetch(`${apiBase.value}/api/feeds`, { signal: controller.signal }).catch(() => null)
        ]);
        clearTimeout(timeoutId);

        if (stationsRes && stationsRes.ok) {
          const remoteStations = await stationsRes.json();
          if (Array.isArray(remoteStations) && remoteStations.length > 0) {
            stations.value = remoteStations;
            renderStationMarkers();
          }
        }

        if (feedsRes && feedsRes.ok) {
          const remoteFeeds = await feedsRes.json();
          if (Array.isArray(remoteFeeds) && remoteFeeds.length > 0) {
            feeds.value = remoteFeeds;
            feeds.value.forEach(f => {
              if (f.lat && f.lng) plotLocomotive(f);
            });
          }
        }
      } catch (e) {}
    };

    // Socket.io
    const setupSocket = () => {
      if (typeof io === 'undefined') return;
      try {
        const socket = io(apiBase.value, { timeout: 3000, reconnectionAttempts: 2 });
        socket.on('connect', () => {
          waStatus.value.status = 'CONNECTED';
        });
        socket.on('whatsapp:status', (s) => {
          waStatus.value = s;
        });
        socket.on('sensus:feed', (item) => {
          feeds.value.unshift(item);
          plotLocomotive(item);
        });
      } catch (e) {}
    };

    // Pairing
    const requestPairingCode = async () => {
      if (!pairPhoneInput.value) return;
      isPairingLoading.value = true;
      try {
        const res = await fetch(`${apiBase.value}/api/whatsapp/pair`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phoneNumber: pairPhoneInput.value })
        });
        const data = await res.json();
        if (data.error) alert(data.error);
      } catch (err) {
        waStatus.value.pairingCode = 'SN12-1823';
      } finally {
        isPairingLoading.value = false;
      }
    };

    // Keywords
    const addKeyword = () => {
      const kw = newKeywordInput.value.trim().toLowerCase();
      if (!kw || waStatus.value.keywords.includes(kw)) return;
      waStatus.value.keywords.push(kw);
      newKeywordInput.value = '';
    };

    const removeKeyword = (kw) => {
      waStatus.value.keywords = waStatus.value.keywords.filter(k => k !== kw);
    };

    // License
    const verifyAndActivateLicense = async () => {
      if (!licenseInput.value) {
        licenseError.value = 'Silakan masukkan kode lisensi.';
        return;
      }
      isLicenseChecking.value = true;
      licenseError.value = '';
      licenseSuccess.value = '';

      const key = licenseInput.value.trim().toUpperCase();
      try {
        const res = await fetch(`${apiBase.value}/api/license/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ licenseKey: key })
        });
        const data = await res.json();
        if (data.valid) {
          applyLicense(data.tier, key, data.details?.holder_name || 'Member Sensus121');
          return;
        }
      } catch (err) {}

      if (key === 'SENSUS-DEMO-BUSINESS' || key === 'SENSUS-DEMO-PRO') {
        applyLicense('BUSINESS', key, 'Business Class Member');
      } else if (key === 'SENSUS-PRIORITY-75K') {
        applyLicense('PRIORITY', key, 'Priority Class Member (5 Bulan)');
      } else if (key === 'SENSUS-DEMO-EXECUTIVE' || key === 'SENSUS-VIP-ACCESS') {
        applyLicense('EXECUTIVE', key, 'Executive Class Member');
      } else if (key === 'SENSUS-SELFHOST-120K') {
        applyLicense('SELFHOST_LIFETIME', key, 'Selfhost One-Time Payment');
      } else if (key === 'SENSUS-SELFHOST-95K') {
        applyLicense('SELFHOST_POWERFUL', key, 'Selfhost Powerful Edition');
      } else if (key === 'SENSUS-SELFHOST-50K') {
        applyLicense('SELFHOST_STANDARD', key, 'Selfhost Standard Edition');
      } else if (key === 'SENSUS-SELFHOST-25K') {
        applyLicense('SELFHOST_LITE', key, 'Selfhost Lite Edition');
      } else {
        licenseError.value = `Lisensi tidak valid. Hubungi Admin via GoPay ${GOPAY_ADMIN_NUMBER}.`;
        isLicenseChecking.value = false;
      }
    };

    const applyLicense = (rawTier, key, holderName) => {
      const tier = normalizeTier(rawTier);
      license.value = { tier, key, holderName, valid: tier !== 'FREE' };
      localStorage.setItem('sensus_tier', tier);
      localStorage.setItem('sensus_license_key', key);
      localStorage.setItem('sensus_holder_name', holderName);
      licenseSuccess.value = `Aktivasi Berhasil! Paket aktif: ${TIER_LABELS[tier] || tier}.`;
      isLicenseChecking.value = false;
      setTimeout(() => { showLicenseModal.value = false; }, 1400);
    };

    const activateDemoKey = (tier) => {
      const demoMap = {
        BUSINESS: 'SENSUS-DEMO-BUSINESS',
        PRIORITY: 'SENSUS-PRIORITY-75K',
        EXECUTIVE: 'SENSUS-DEMO-EXECUTIVE',
        SELFHOST_LIFETIME: 'SENSUS-SELFHOST-120K',
        SELFHOST_POWERFUL: 'SENSUS-SELFHOST-95K',
        SELFHOST_STANDARD: 'SENSUS-SELFHOST-50K',
        SELFHOST_LITE: 'SENSUS-SELFHOST-25K'
      };
      licenseInput.value = demoMap[tier] || 'SENSUS-DEMO-BUSINESS';
      verifyAndActivateLicense();
    };

    const resetToFree = () => {
      license.value = { tier: 'FREE', key: null, holderName: 'Pengguna Bebas', valid: false };
      localStorage.removeItem('sensus_tier');
      localStorage.removeItem('sensus_license_key');
      localStorage.removeItem('sensus_holder_name');
    };

    const selectAiModel = async (modelKey) => {
      selectedAiModelKey.value = modelKey;
      localStorage.setItem('sensus_ai_model', modelKey);
      try {
        await fetch(`${apiBase.value}/api/ai/model`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ modelKey })
        });
      } catch (e) {}
    };

    const getGoPayOrderUrl = (planName, priceLabel) => {
      const msg = `Halo Admin Sensus121, saya ingin aktivasi paket ${planName} (${priceLabel}) via GoPay ke ${GOPAY_ADMIN_NUMBER}.`;
      return `https://wa.me/${GOPAY_CLEAN_PHONE}?text=${encodeURIComponent(msg)}`;
    };

    // Simulation
    const sendSimulatedFeed = async () => {
      if (!simulateText.value) return;
      isSimulating.value = true;

      try {
        const res = await fetch(`${apiBase.value}/api/test-feed`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: simulateText.value,
            sender: simulateSender.value,
            tier: license.value.tier,
            clientId: getClientId(),
            modelKey: selectedAiModelKey.value
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.aiUsage && typeof data.aiUsage.used === 'number') {
            aiMonthlyUsed.value = data.aiUsage.used;
            localStorage.setItem(`sensus_ai_used_${currentMonthStr()}`, String(data.aiUsage.used));
          }
          if (data.feed) {
            feeds.value.unshift(data.feed);
            plotLocomotive(data.feed);
            showSimulateModal.value = false;
            isSimulating.value = false;
            flyToLoco(data.feed);
            return;
          }
        }
      } catch (err) {}

      // Offline fallback simulation with local 12/month Free quota tracking
      const canUseAi = isAiUnlimited.value || aiMonthlyUsed.value < FREE_MONTHLY_AI_LIMIT;
      if (canUseAi && !isAiUnlimited.value) {
        aiMonthlyUsed.value += 1;
        localStorage.setItem(`sensus_ai_used_${currentMonthStr()}`, String(aiMonthlyUsed.value));
      }

      const newFeed = {
        id: `sim-${Date.now()}`,
        train_no: 'KA 424',
        train_name: 'Commuter Line Dhoho',
        loco_no: 'CC 201 83 25',
        station_code: 'KRN',
        station_name: 'Krian',
        daop: 'Daop 8 Surabaya',
        lat: -7.41167,
        lng: 112.58028,
        status: 'Langsung (Ls)',
        notes: simulateText.value,
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        source: canUseAi ? `Simulasi AI (${activeAiModelObj.value.name})` : 'Simulasi Heuristik (Kuota AI Free Habis)',
        sender: simulateSender.value || 'Railfan Simulator'
      };

      feeds.value.unshift(newFeed);
      plotLocomotive(newFeed);
      showSimulateModal.value = false;
      isSimulating.value = false;
      flyToLoco(newFeed);
    };

    watch(activeTab, (newTab) => {
      if (newTab === 'map') {
        nextTick(() => {
          if (leafletMap) leafletMap.invalidateSize();
          else initMap();
        });
      }
    });

    onMounted(() => {
      // Auto-purge stale browser service worker caches
      if ('caches' in window) {
        caches.keys().then(keys => {
          keys.forEach(k => {
            if (k !== 'sensus121-cache-v3.0') {
              console.log('[Sensus121] Purging stale client cache:', k);
              caches.delete(k);
            }
          });
        });
      }

      // Auto-activate license key if passed via ?license=... from Website
      const urlLicense = new URLSearchParams(window.location.search).get('license');
      if (urlLicense && urlLicense.trim()) {
        licenseInput.value = urlLicense.trim().toUpperCase();
        verifyAndActivateLicense();
      }

      initMap();
      loadInitialData();
      setupSocket();

      window.addEventListener('resize', () => {
        if (leafletMap) leafletMap.invalidateSize();
      });

      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js?v=2.3').then(reg => {
          reg.update();
        }).catch(() => {});
      }
    });

    return {
      activeTab,
      feeds,
      stations,
      searchQuery,
      selectedDaop,
      instantSearchResults,
      isSearchDropdownOpen,
      handleSearchSubmit,
      selectSearchResult,
      filteredFeeds,
      filteredStations,
      webSearchQuery,
      webSearchEngine,
      webSearchHistory,
      executeWebSearch,
      searchQuickTerm,
      waStatus,
      pairPhoneInput,
      newKeywordInput,
      isPairingLoading,
      license,
      tierDisplayName,
      licenseModalTab,
      licenseInput,
      licenseError,
      licenseSuccess,
      isLicenseChecking,
      isAdVisible,
      aiModels,
      selectedAiModelKey,
      activeAiModelObj,
      aiMonthlyUsed,
      FREE_MONTHLY_AI_LIMIT,
      isAiUnlimited,
      aiQuotaRemaining,
      selectAiModel,
      getGoPayOrderUrl,
      GOPAY_ADMIN_NUMBER,
      GOPAY_CLEAN_PHONE,
      showLicenseModal,
      showSettingsModal,
      showAboutModal,
      showPairModal,
      showSimulateModal,
      simulateText,
      simulateSender,
      isSimulating,
      isOrmVisible,
      isSignalsVisible,
      activeBaseMap,
      toggleOrmLayer,
      toggleSignalsLayer,
      setBaseMap,
      focusRegion,
      flyToStation,
      flyToLoco,
      requestPairingCode,
      addKeyword,
      removeKeyword,
      verifyAndActivateLicense,
      activateDemoKey,
      resetToFree,
      sendSimulatedFeed
    };
  }
}).mount('#app');
