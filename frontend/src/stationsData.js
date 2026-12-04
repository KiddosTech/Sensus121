/**
 * Embedded Indonesian Railway Station Geo-Database
 * Daop 1 to Daop 9 Java & Divre I to IV Sumatra
 * Provides 100% offline and standalone capability for Sensus121 PWA
 * Pure Browser Vanilla JS (No syntax errors on file:// or http://)
 * Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.
 */

const DEFAULT_STATIONS = [
  // DAOP 1 JAKARTA
  { code: 'GMR', name: 'Gambir', city: 'Jakarta Pusat', daop: 'Daop 1 Jakarta', lat: -6.17666, lng: 106.83056 },
  { code: 'PSE', name: 'Pasar Senen', city: 'Jakarta Pusat', daop: 'Daop 1 Jakarta', lat: -6.17472, lng: 106.84472 },
  { code: 'JNG', name: 'Jatinegara', city: 'Jakarta Timur', daop: 'Daop 1 Jakarta', lat: -6.21500, lng: 106.87028 },
  { code: 'BKS', name: 'Bekasi', city: 'Bekasi', daop: 'Daop 1 Jakarta', lat: -6.23611, lng: 106.99944 },
  { code: 'CKP', name: 'Cikampek', city: 'Karawang', daop: 'Daop 1 Jakarta', lat: -6.41917, lng: 107.45806 },
  { code: 'BOO', name: 'Bogor', city: 'Bogor', daop: 'Daop 1 Jakarta', lat: -6.59583, lng: 106.79056 },
  { code: 'SI', name: 'Sukabumi', city: 'Sukabumi', daop: 'Daop 1 Jakarta', lat: -6.92444, lng: 106.92889 },

  // DAOP 2 BANDUNG
  { code: 'BD', name: 'Bandung', city: 'Bandung', daop: 'Daop 2 Bandung', lat: -6.91444, lng: 107.60250 },
  { code: 'KAC', name: 'Kiaracondong', city: 'Bandung', daop: 'Daop 2 Bandung', lat: -6.92500, lng: 107.64694 },
  { code: 'CCL', name: 'Cicalengka', city: 'Bandung', daop: 'Daop 2 Bandung', lat: -6.98083, lng: 107.83750 },
  { code: 'PWK', name: 'Purwakarta', city: 'Purwakarta', daop: 'Daop 2 Bandung', lat: -6.55444, lng: 107.44528 },
  { code: 'CPN', name: 'Cipendeuy', city: 'Garut', daop: 'Daop 2 Bandung', lat: -7.08639, lng: 108.06778 },
  { code: 'TSM', name: 'Tasikmalaya', city: 'Tasikmalaya', daop: 'Daop 2 Bandung', lat: -7.32222, lng: 108.22389 },
  { code: 'BJR', name: 'Banjar', city: 'Banjar', daop: 'Daop 2 Bandung', lat: -7.37111, lng: 108.54111 },

  // DAOP 3 CIREBON
  { code: 'CN', name: 'Cirebon', city: 'Cirebon', daop: 'Daop 3 Cirebon', lat: -6.70583, lng: 108.55528 },
  { code: 'CNP', name: 'Cirebon Prujakan', city: 'Cirebon', daop: 'Daop 3 Cirebon', lat: -6.72167, lng: 108.56306 },
  { code: 'JTB', name: 'Jatibarang', city: 'Indramayu', daop: 'Daop 3 Cirebon', lat: -6.47417, lng: 108.30750 },
  { code: 'BBK', name: 'Babakan', city: 'Cirebon', daop: 'Daop 3 Cirebon', lat: -6.86194, lng: 108.72111 },

  // DAOP 4 SEMARANG
  { code: 'SMT', name: 'Semarang Tawang', city: 'Semarang', daop: 'Daop 4 Semarang', lat: -6.96444, lng: 110.42833 },
  { code: 'SMC', name: 'Semarang Poncol', city: 'Semarang', daop: 'Daop 4 Semarang', lat: -6.97333, lng: 110.41500 },
  { code: 'PK', name: 'Pekalongan', city: 'Pekalongan', daop: 'Daop 4 Semarang', lat: -6.88972, lng: 109.66444 },
  { code: 'TG', name: 'Tegal', city: 'Tegal', daop: 'Daop 4 Semarang', lat: -6.86861, lng: 109.14167 },
  { code: 'CU', name: 'Cepu', city: 'Blora', daop: 'Daop 4 Semarang', lat: -7.15111, lng: 111.58972 },
  { code: 'NGN', name: 'Ngrombo', city: 'Grobogan', daop: 'Daop 4 Semarang', lat: -7.09444, lng: 110.90167 },

  // DAOP 5 PURWOKERTO
  { code: 'PWT', name: 'Purwokerto', city: 'Banyumas', daop: 'Daop 5 Purwokerto', lat: -7.41889, lng: 109.22167 },
  { code: 'KYA', name: 'Kroya', city: 'Cilacap', daop: 'Daop 5 Purwokerto', lat: -7.63000, lng: 109.25333 },
  { code: 'CP', name: 'Cilacap', city: 'Cilacap', daop: 'Daop 5 Purwokerto', lat: -7.73778, lng: 109.00694 },
  { code: 'GB', name: 'Gombong', city: 'Kebumen', daop: 'Daop 5 Purwokerto', lat: -7.60833, lng: 109.51389 },
  { code: 'KM', name: 'Kebumen', city: 'Kebumen', daop: 'Daop 5 Purwokerto', lat: -7.67833, lng: 109.66250 },
  { code: 'KTA', name: 'Kutoarjo', city: 'Purworejo', daop: 'Daop 5 Purwokerto', lat: -7.72472, lng: 109.91278 },

  // DAOP 6 YOGYAKARTA
  { code: 'YK', name: 'Yogyakarta (Tugu)', city: 'Yogyakarta', daop: 'Daop 6 Yogyakarta', lat: -7.78917, lng: 110.36333 },
  { code: 'LPN', name: 'Lempuyangan', city: 'Yogyakarta', daop: 'Daop 6 Yogyakarta', lat: -7.79056, lng: 110.37556 },
  { code: 'SLO', name: 'Solo Balapan', city: 'Surakarta', daop: 'Daop 6 Yogyakarta', lat: -7.55833, lng: 110.82139 },
  { code: 'PWS', name: 'Purwosari', city: 'Surakarta', daop: 'Daop 6 Yogyakarta', lat: -7.56306, lng: 110.79861 },
  { code: 'SK', name: 'Solo Jebres', city: 'Surakarta', daop: 'Daop 6 Yogyakarta', lat: -7.55972, lng: 110.84139 },
  { code: 'KT', name: 'Klaten', city: 'Klaten', daop: 'Daop 6 Yogyakarta', lat: -7.71250, lng: 110.60333 },
  { code: 'WT', name: 'Wates', city: 'Kulon Progo', daop: 'Daop 6 Yogyakarta', lat: -7.85917, lng: 110.15833 },
  { code: 'WNG', name: 'Wonogiri', city: 'Wonogiri', daop: 'Daop 6 Yogyakarta', lat: -7.81889, lng: 110.92556 },

  // DAOP 7 MADIUN
  { code: 'MN', name: 'Madiun', city: 'Madiun', daop: 'Daop 7 Madiun', lat: -7.61861, lng: 111.52444 },
  { code: 'KTS', name: 'Kertosono', city: 'Nganjuk', daop: 'Daop 7 Madiun', lat: -7.59167, lng: 112.09444 },
  { code: 'KD', name: 'Kediri', city: 'Kediri', daop: 'Daop 7 Madiun', lat: -7.81833, lng: 112.01639 },
  { code: 'TA', name: 'Tulungagung', city: 'Tulungagung', daop: 'Daop 7 Madiun', lat: -8.06417, lng: 111.90306 },
  { code: 'BL', name: 'Blitar', city: 'Blitar', daop: 'Daop 7 Madiun', lat: -8.10083, lng: 112.16444 },
  { code: 'JG', name: 'Jombang', city: 'Jombang', daop: 'Daop 7 Madiun', lat: -7.55861, lng: 112.23306 },

  // DAOP 8 SURABAYA
  { code: 'SGU', name: 'Surabaya Gubeng', city: 'Surabaya', daop: 'Daop 8 Surabaya', lat: -7.26528, lng: 112.75222 },
  { code: 'SBI', name: 'Surabaya Pasarturi', city: 'Surabaya', daop: 'Daop 8 Surabaya', lat: -7.24778, lng: 112.73167 },
  { code: 'WO', name: 'Wonokromo', city: 'Surabaya', daop: 'Daop 8 Surabaya', lat: -7.30139, lng: 112.73667 },
  { code: 'KRN', name: 'Krian', city: 'Sidoarjo', daop: 'Daop 8 Surabaya', lat: -7.41167, lng: 112.58028 },
  { code: 'MR', name: 'Mojokerto', city: 'Mojokerto', daop: 'Daop 8 Surabaya', lat: -7.46472, lng: 112.43806 },
  { code: 'SDA', name: 'Sidoarjo', city: 'Sidoarjo', daop: 'Daop 8 Surabaya', lat: -7.45278, lng: 112.71778 },
  { code: 'ML', name: 'Malang', city: 'Malang', daop: 'Daop 8 Surabaya', lat: -7.97722, lng: 112.63778 },
  { code: 'MLK', name: 'Malang Kotalama', city: 'Malang', daop: 'Daop 8 Surabaya', lat: -7.99444, lng: 112.63722 },
  { code: 'BG', name: 'Bangil', city: 'Pasuruan', daop: 'Daop 8 Surabaya', lat: -7.59917, lng: 112.77583 },
  { code: 'BBN', name: 'Babat', city: 'Lamongan', daop: 'Daop 8 Surabaya', lat: -7.11278, lng: 112.16361 },

  // DAOP 9 JEMBER
  { code: 'JR', name: 'Jember', city: 'Jember', daop: 'Daop 9 Jember', lat: -8.16472, lng: 113.70333 },
  { code: 'PB', name: 'Probolinggo', city: 'Probolinggo', daop: 'Daop 9 Jember', lat: -7.74361, lng: 113.21611 },
  { code: 'PS', name: 'Pasuruan', city: 'Pasuruan', daop: 'Daop 9 Jember', lat: -7.64333, lng: 112.90944 },
  { code: 'KK', name: 'Klakah', city: 'Lumajang', daop: 'Daop 9 Jember', lat: -8.00167, lng: 113.25056 },
  { code: 'KBR', name: 'Kalisat', city: 'Jember', daop: 'Daop 9 Jember', lat: -8.12500, lng: 113.81167 },
  { code: 'BW', name: 'Banyuwangi Kota', city: 'Banyuwangi', daop: 'Daop 9 Jember', lat: -8.21972, lng: 114.34861 },
  { code: 'KTG', name: 'Ketapang', city: 'Banyuwangi', daop: 'Daop 9 Jember', lat: -8.14694, lng: 114.39722 },

  // SUMATRA (DIVRE I - IV)
  { code: 'MDN', name: 'Medan', city: 'Medan', daop: 'Divre I Sumatera Utara', lat: 3.59083, lng: 98.68000 },
  { code: 'TBI', name: 'Tebing Tinggi', city: 'Tebing Tinggi', daop: 'Divre I Sumatera Utara', lat: 3.32833, lng: 99.16278 },
  { code: 'RAP', name: 'Rantau Prapat', city: 'Labuhanbatu', daop: 'Divre I Sumatera Utara', lat: 2.09750, lng: 99.82861 },
  { code: 'PD', name: 'Padang', city: 'Padang', daop: 'Divre II Sumatera Barat', lat: -0.94139, lng: 100.37056 },
  { code: 'KPT', name: 'Kertapati', city: 'Palembang', daop: 'Divre III Palembang', lat: -3.01361, lng: 104.75778 },
  { code: 'LLG', name: 'Lubuk Linggau', city: 'Lubuklinggau', daop: 'Divre III Palembang', lat: -3.29528, lng: 102.86111 },
  { code: 'TNK', name: 'Tanjung Karang', city: 'Bandar Lampung', daop: 'Divre IV Tanjungkarang', lat: -5.40917, lng: 105.25833 },
  { code: 'KB', name: 'Kotabumi', city: 'Lampung Utara', daop: 'Divre IV Tanjungkarang', lat: -4.82528, lng: 104.88722 }
];

const DEMO_FEEDS = [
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

// Attach cleanly to window global
if (typeof window !== 'undefined') {
  window.SENSUS_DEFAULT_STATIONS = DEFAULT_STATIONS;
  window.SENSUS_DEMO_FEEDS = DEMO_FEEDS;
}
