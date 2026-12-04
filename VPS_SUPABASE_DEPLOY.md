# Deploying Sensus121 on a Debian 13 VPS + Supabase (Production Guide)

This guide covers deploying **Sensus121** on your **Debian 13 (Trixie) VPS** with **Supabase** for licensing/logs, **HTTPS (required for automatic PWA installation)**, and **Selfhost BYOK AI** (where AI API usage is covered directly by the Selfhost user's own `GROQ_API_KEY` or `HF_API_KEY`).

---

## 1. How Selfhost AI Works (Covered by Selfhost User)

- On **Selfhost Editions** (`SELFHOST_LIFETIME`, `SELFHOST_POWERFUL`, `SELFHOST_STANDARD`, `SELFHOST_LITE`), Sensus121 enforces **no monthly AI usage cap** (`isPaidOrSelfhostTier(tier)` in `server/src/parser.js`).
- All AI parsing requests (`GPT OSS 20B` / `Qwen 3.8 27B` via Groq, or Hugging Face fallback) use **your own `GROQ_API_KEY`** configured in `server/.env` on your VPS.
- If `GROQ_API_KEY` is omitted or rate-limited, Sensus121 automatically falls back to the built-in Indonesian railway heuristic regex engine.

---

## 2. Set Up Supabase First

1. Create a project at [Supabase](https://supabase.com).
2. Open **SQL Editor → New Query**, paste `supabase/schema.sql`, and click **Run**.
3. Copy from **Project Settings → API**:
   - `SUPABASE_URL`
   - `service_role` secret (`SUPABASE_SERVICE_ROLE_KEY`)

---

## 3. Prepare Your Debian 13 (Trixie) VPS

```bash
# Update system packages and install prerequisites
sudo apt update && sudo apt upgrade -y
sudo apt install -y ca-certificates curl gnupg git nginx certbot python3-certbot-nginx ufw

# Install Node.js 20 LTS (NodeSource)
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | sudo gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg
echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_20.x nodistro main" | sudo tee /etc/apt/sources.list.d/nodesource.list
sudo apt update
sudo apt install -y nodejs

# Install PM2 process manager
sudo npm install -g pm2

# Open HTTP/HTTPS/SSH ports in UFW firewall
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable
```

---

## 4. Clone & Configure Sensus121 on the VPS

```bash
# 1. Clone repository
git clone https://github.com/YOUR_ORG/sensus121.git /var/www/sensus121
cd /var/www/sensus121

# 2. Install backend dependencies
npm install --prefix server

# 3. Create production environment file
cp server/.env.example server/.env
nano server/.env
```

Set the following in `server/.env`:

```env
PORT=4000
NODE_ENV=production
APP_URL=https://sensus121.yourdomain.com

# WhatsApp Baileys
AUTO_RECONNECT=true
CHANNEL_KEYWORDS=sensus,census,daop,divre,spoor,railway,kereta api,ka

# AI Features (Covered by Selfhost User's own API Key)
GROQ_API_KEY=gsk_your_groq_api_key_here
GROQ_MODEL_KEY=gpt-oss-20b
GROQ_MODEL=openai/gpt-oss-20b
HF_API_KEY=

# Supabase Production Credentials
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ_your_service_role_key_here
ALLOW_DEMO_KEYS=false

# Admin Secret (for /api/license/activate, /list, /revoke)
ADMIN_SECRET_KEY=replace-with-strong-random-secret
```

Deploy your initial Selfhost & Class license keys to Supabase from the VPS:

```bash
npm run license:deploy -- --seed
```

---

## 5. Run with PM2 (Auto-Restart on Reboot)

```bash
pm2 start server/src/index.js --name sensus121
pm2 save
pm2 startup
```

Verify the backend is running locally:

```bash
curl http://localhost:4000/api/health
```

---

## 6. Configure Nginx Reverse Proxy + HTTPS (Required for PWA Install)

Browsers require **HTTPS** (outside `localhost`) to fire `beforeinstallprompt` for automatic PWA installation on Phone & PC.

Create `/etc/nginx/sites-available/sensus121`:

```nginx
server {
    listen 80;
    server_name sensus121.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;

        # Required for Socket.io WebSockets
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site and issue a free Let's Encrypt SSL certificate:

```bash
sudo ln -s /etc/nginx/sites-available/sensus121 /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d sensus121.yourdomain.com
```

---

## 7. Verify Production Deployment

1. Open `https://sensus121.yourdomain.com` in Chrome/Edge or Android Chrome → click **Install PWA** to install Sensus121 onto Phone or PC.
2. Check `https://sensus121.yourdomain.com/api/health` → confirm `"status": "ONLINE"` and `"supabaseConnected": true`.
3. Open `https://sensus121.yourdomain.com/#license` and verify your Supabase license key (`SENSUS-SELFHOST-120K` or your custom deployed key).
4. Pair WhatsApp in `/app.html` (stored persistently in `server/auth_info_baileys/` on your VPS disk).
