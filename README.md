# Sensus121 - Railway Intelligence & Monitoring Platform

**Sensus121** adalah platform intelijen dan pemantauan pergerakan kereta api dan lokomotif secara real-time yang dirancang khusus untuk komunitas Railfans Indonesia. Mengintegrasikan pemrosesan pesan saluran WhatsApp otomatis via **Baileys**, ekstraksi entitas berbasis **AI (Groq / Hugging Face)**, pemetaan rel interaktif dengan layer **OpenRailwayMap & Leaflet**, serta model monetisasi berjenjang (**Free / Pro / VIP**) berbasis **Supabase**.

---

## 🛠 Arsitektur & Tech Stack (100% Free-Tier Architecture)

1. **Frontend / PWA**:
   - HTML5, Tailwind CSS (CDN), Vue 3, Leaflet.js (dengan layer OpenStreetMap & OpenRailwayMap).
   - Palet tema gelap *"railway-950"* (#070b12) yang dioptimalkan untuk visibilitas malam hari di stasiun/lintas.
   - PWA Standalone (didukung `manifest.json` dan `sw.js` Service Worker).
   - Siap dideploy pada **Cloudflare Pages**.

2. **Backend & Otomasi**:
   - Node.js ESM dengan library **@whiskeysockets/baileys** untuk integrasi multi-device WhatsApp Web.
   - Otomasi pemindaian & filtering saluran/grup dengan kata kunci: `sensus`, `census`, `daop`, `divre`, `spoor`, `railway`, `kereta api`, `ka`.
   - Engine parsing ganda: **AI Groq Llama 3** + Mesin Aturan Heuristik Regex Sintaks Perkeretaapian Indonesia.
   - WebSocket (**Socket.io**) untuk transmisi koordinat lokomotif secara instan ke frontend.
   - Siap dideploy pada **Render.com Web Service** dengan endpoint keep-alive `/api/health` pencegah sleep mode.

3. **Database & Lisensi**:
   - **Supabase (PostgreSQL)** untuk manajemen akun pengguna, verifikasi kunci lisensi, dan log sensus.
   - Model lisensi:
     - **Free**: Terdapat banner promosi/iklan web.
     - **Pro**: Bebas banner iklan, pembaruan rute real-time tanpa jeda.
     - **VIP**: Akses prioritas, filter multi-daop, dan dukungan penuh.
   - Alur aktivasi mandiri via transfer GoPay manual ke admin (+62 823-4206-7571 a.n. Ahmad Ilham Kurniawan).

4. **Web Search & Railway Intelligence**:
   - Modul pencarian web terpadu: Google Railfan, Wikipedia KAI, OpenRailwayMap, dan KAI Jadwal/Booking.
   - 1-Klik shortcut spesifikasi armada lokomotif (CC 206 13 55, CC 201 83 25, CC 203 98 04), semboyan kereta api, dan depo induk.

---

## 🚀 Panduan Memulai Cepat (Quick Start)

### 1. Prasyarat
- Node.js versi 18+ (atau v20+)
- Koneksi internet

### 2. Instalasi Dependensi
```bash
# Dari root project
npm install --prefix server
```

### 3. Konfigurasi Lingkungan (.env)
Salin berkas contoh konfigurasi:
```bash
cp server/.env.example server/.env
```
Sesuaikan variabel berikut jika diperlukan:
- `PORT`: Port server (default: `4000`)
- `CHANNEL_KEYWORDS`: Kata kunci filter WhatsApp
- `GROQ_API_KEY`: Kunci API Groq Llama 3 (opsional, tersedia mesin parser bawaan)
- `SUPABASE_URL` & `SUPABASE_KEY`: Kredensial Supabase (opsional, tersedia in-memory fallback)

### 4. Menjalankan Server & PWA
```bash
# Menjalankan server backend & serving PWA
npm start

# Buka peramban di:
# http://localhost:4000
```

---

## 📜 Kunci Lisensi Demo untuk Pengujian Cepat
Untuk memverifikasi sistem monetisasi dan aktivasi seketika:
- **Paket PRO**: `SENSUS-DEMO-PRO`
- **Paket VIP**: `SENSUS-VIP-ACCESS`

---

## ⚖️ Lisensi & Hak Cipta
- Hak Cipta Aplikasi Inti & Desain Sensus121 dilindungi:  
  **Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.**  
  Nomor Admin GoPay / WhatsApp: **+62 823-4206-7571**
- Atribusi Pustaka Sumber Terbuka (Open Source):
  - Leaflet.js – BSD 2-Clause License
  - Tailwind CSS – MIT License
  - Baileys (@whiskeysockets/baileys) – Mozilla Public License 2.0 (MPL-2.0)
  - Vue.js 3 – MIT License
  - OpenRailwayMap & OpenStreetMap Contributors (ODbL / CC-BY-SA 2.0)
