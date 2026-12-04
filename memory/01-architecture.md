# Sensus121 System Architecture & Technical Specifications

## 1. System Overview
**Sensus121** is a proprietary commercial railway intelligence platform engineered for Indonesian railfans. It delivers live locomotive coordinates, route tracking, station statuses, and automated WhatsApp sensus feed parsing across all 9 Operational Regions (Daop 1 - 9) in Java and Regional Divisions (Divre I - IV) in Sumatra.

```mermaid
flowchart TD
    subgraph DataSources["Data Sources & Ingestion"]
        WA[WhatsApp Web Channels / Groups]
        MANUAL[Simulated Feed Ingestion]
    end

    subgraph BackendEngine["Sensus121 Node.js Core (Render.com)"]
        BAILEYS["Baileys Multi-Device Client\n(@whiskeysockets/baileys)"]
        FILTER["Channel Keyword Filter\n['sensus','daop','spoor','ka',...]"]
        PARSER["Dual AI & Regex Parser\n(Groq GPT OSS 20B / Qwen 3.8 27B / Heuristic)"]
        GEO["Indonesian Stations Geo-DB\n(Daop 1-9 & Divre)"]
        API["Express REST API & Keep-Alive Cron"]
        WS["Socket.io Real-Time Broadcast Server"]
    end

    subgraph StorageAuth["Cloud Database & Licensing"]
        SUPABASE[("Supabase PostgreSQL")]
        LIC[("License Tier & AI Quota\n(FREE 12/mo | BUSINESS | PRIORITY | EXECUTIVE | SELFHOST)")]
        GOPAY["Manual GoPay Admin Workflow"]
    end

    subgraph FrontendPWA["Frontend PWA (Cloudflare Pages)"]
        VUE["Vue 3 Reactive Dashboard\n(Dark railway-950 Palette)"]
        LEAFLET["Leaflet Map Engine"]
        ORM["OpenRailwayMap Standard Rail Layer"]
        OSM["CartoDB Dark Matter Base Tiles"]
        SEARCH["Global Locomotive & Station Search"]
        AD["Dynamic Web Ad Banner\n(Hidden on Paid & Selfhost)"]
    end

    WA --> BAILEYS
    MANUAL --> API
    BAILEYS --> FILTER --> PARSER
    PARSER <--> GEO
    PARSER --> WS
    PARSER --> SUPABASE
    API <--> SUPABASE
    GOPAY --> LIC --> SUPABASE
    WS --> VUE
    API --> VUE
    VUE --> LEAFLET
    LEAFLET --> ORM
    LEAFLET --> OSM
    VUE --> SEARCH
    VUE --> AD
```

---

## 2. Component Breakdown

### Frontend PWA Layer
- **Tech Stack**: HTML5, Tailwind CSS (CDN custom palette `railway-950`), Vue 3, Leaflet.js, FontAwesome 6, Socket.io client.
- **PWA Features**: Service Worker (`sw.js`), Web App Manifest (`manifest.json`), standalone launch, responsive on mobile devices and desktop.
- **Mapping**: Dual-layer system combining CartoDB Dark Matter tiles with the official OpenRailwayMap vector/raster infrastructure layer (`https://{s}.tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png`).
- **Monetization**: In-app license verification against Supabase; Free tier displays a promotional ad banner with a 1-click upgrade button, which disappears automatically once Pro/VIP is verified.

### Backend & WhatsApp Automation Layer
- **WhatsApp Client**: Baileys multi-device socket with support for:
  - Phone-number Pairing Code (8-character code sent to web UI).
  - Terminal & DataURL QR Code streaming.
  - Auto-reconnect and session persistence in `baileys_auth_info/`.
- **Channel Auto-Filtering**: Automatic detection and whitelisting of groups matching keywords: `["sensus", "census", "daop", "divre", "spoor", "railway", "kereta api", "ka"]`.
- **Parser Engine**:
  - Primary: Groq API supporting **GPT OSS 20B** (`openai/gpt-oss-20b`) and **Qwen 3.8 27B** (`qwen-3.8-27b`) with **12 Usage/Month** quota on the Free tier and Unlimited AI on Paid Classes & Selfhost Editions.
  - Secondary/Fallback: Robust Indonesian railway regex rules capturing locomotive formats (`CC 201`, `CC 203`, `CC 206`, `BB 304`, etc.), train designations (`KA 424`, `Argo Bromo Anggrek`), station codes (`GMR`, `PSE`, `YK`, `SGU`), and operational status (`Ls`, `Bho`, `Lepas`, `Masuk`).
- **Uptime Keep-Alive**: Background cron schedule running every 10 minutes to ping `/api/health`, preventing sleep mode on Render.com free tier.

### Licensing & Copyright
- **Application Core**: Proprietary & Closed-Source. Copyright © Ahmad Ilham Kurniawan 2026.
- **Attributed Open Source Libraries**:
  - Leaflet.js: BSD-2-Clause
  - Tailwind CSS: MIT
  - Baileys (@whiskeysockets/baileys): MPL-2.0
  - Vue 3: MIT
  - OpenRailwayMap & OpenStreetMap: ODbL
