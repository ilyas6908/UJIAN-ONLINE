const CACHE_NAME = 'cbt-spensago-github-v2.6-2026-12-10';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('fetch', e => e.respondWith(fetch(e.request).catch(() => caches.match(e.request))));