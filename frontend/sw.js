/**
 * Sensus121 PWA Service Worker (v2.1 - Network-First Cache Purger)
 * Always prioritizes live updates and purges stale caches.
 * Copyright © Ahmad Ilham Kurniawan 2026. All rights reserved.
 */

const CACHE_NAME = 'sensus121-cache-v3.1';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(['/', '/app.html', '/manifest.json']).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Purge all old caches immediately
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[SW] Purging stale cache:', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Don't intercept API, Socket.io, or Map tiles
  if (
    event.request.url.includes('/api/') ||
    event.request.url.includes('socket.io') ||
    event.request.url.includes('tile.openrailwaymap.org') ||
    event.request.url.includes('tile.openstreetmap.org') ||
    event.request.url.includes('cartocdn.com')
  ) {
    return;
  }

  // Network-First strategy: Always fetch newest version from network!
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // Fallback to cache only when truly offline
        return caches.match(event.request).then((cached) => {
          return cached || (event.request.destination === 'document' ? caches.match('./index.html') : null);
        });
      })
  );
});
