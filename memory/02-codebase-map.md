# Sensus121 Codebase Map

```
sensus121/
├── memory/
│   ├── 01-architecture.md         # Full architecture diagram & specifications
│   ├── 02-codebase-map.md           # Tree map of directories and files
│   └── 03-current-state.md          # State of milestones, completed items, next steps
├── server/
│   ├── src/
│   │   ├── data/
│   │   │   └── indonesianStations.js # Daop 1-9 & Sumatra stations geo-database
│   │   ├── routes/
│   │   │   └── api.js              # REST endpoints (health, pair, license, feeds)
│   │   ├── index.js                # Express & Socket.io server, keep-alive cron
│   │   ├── parser.js               # Groq AI & heuristic Indonesian railway parser
│   │   ├── supabase.js             # Supabase client & in-memory fallback store
│   │   └── whatsapp.js             # Baileys multi-device socket & auto-filter
│   ├── test/
│   │   └── parser.test.js          # Automated unit test suite (Node.js test runner)
│   ├── .env.example                # Example environment variables
│   └── package.json                # Backend dependencies and scripts
├── frontend/
│   ├── src/
│   │   ├── app.js                  # Vue 3 reactive dashboard, Leaflet & Socket.io logic
│   │   └── style.css               # "railway-950" dark palette, pulsing loco markers
│   ├── index.html                  # Main PWA HTML, CDN loaders, modals, panels
│   ├── manifest.json               # Progressive Web App manifest
│   └── sw.js                       # Service worker for offline caching & install
├── .gitignore                      # Git ignore patterns
├── cloudflare.toml                 # Cloudflare Pages deployment configuration
├── package.json                    # Root monorepo workspace configuration
├── README.md                       # Documentation, quick start, demo keys, copyright
└── render.yaml                     # Render.com free-tier Web Service definition
```
