/**
 * Sensus121 Backend Main Entry Point
 * Express Server, Baileys WhatsApp Engine, Socket.io Broadcast, Uptime Cron Keep-Alive.
 * Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.
 */

import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import cron from 'node-cron';

import { apiRouter } from './routes/api.ts';
import { whatsAppService } from './whatsapp.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

// Socket.io for low-latency live map and sensus feeds
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

whatsAppService.setSocketIO(io);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// REST API routes
app.use('/api', apiRouter);

// Serve Frontend static files if running together
const frontendPath = path.resolve(__dirname, '../../frontend');
app.use(express.static(frontendPath));

// Serve App route (/app or /app.html)
app.get(['/app', '/app/'], (req, res) => {
  res.sendFile(path.join(frontendPath, 'app.html'));
});

// Fallback to index.html for Website SPA routing
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
    return next();
  }
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`[Socket.io] Client connected: ${socket.id}`);

  // Send current WhatsApp status upon connection
  socket.emit('whatsapp:status', whatsAppService.getStatus());

  socket.on('disconnect', () => {
    console.log(`[Socket.io] Client disconnected: ${socket.id}`);
  });
});

// Render.com Free Tier Keep-Alive Ping (Runs every 10 minutes)
const appUrl = process.env.APP_URL;
if (appUrl && appUrl.startsWith('http')) {
  console.log(`[Cron] Initializing anti-sleep keep-alive ping for ${appUrl}`);
  cron.schedule('*/10 * * * *', async () => {
    try {
      const res = await fetch(`${appUrl}/api/health`);
      if (res.ok) {
        console.log(`[Cron Ping] Uptime ping successful at ${new Date().toISOString()}`);
      }
    } catch (err) {
      console.warn(`[Cron Ping] Uptime ping notice: ${err.message}`);
    }
  });
}

// Start WhatsApp connection if auto-reconnect or phone number configured
if (process.env.AUTO_RECONNECT === 'true' || process.env.PHONE_NUMBER) {
  whatsAppService.initSocket().catch((err) => {
    console.error('[WhatsApp] Auto-init error:', err);
  });
}

// Start HTTP & WebSocket Server
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`
===========================================================
  Sensus121 Core Server running on http://localhost:${PORT}
  Environment: ${process.env.NODE_ENV || 'development'}
  Platform: Indonesian Railway Intelligence & Monitoring
  Copyright (c) Ahmad Ilham Kurniawan 2026
===========================================================
  `);
});
