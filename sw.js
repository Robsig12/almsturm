// Lädt beim ersten Besuch alle Dateien auf das Gerät. Bei jeder Änderung am Spiel VERSION erhöhen.
const VERSION = 'almsturm-2';
const FILES = ['./', 'index.html', 'style.css', 'manifest.json', 'js/main.js', 'js/engine.js', 'js/levels.js', 'js/world.js', 'js/save.js', 'js/models.js', 'js/kit.js', 'js/people.js', 'vendor/three.module.min.js', 'js/sound.js', 'fonts/fredoka.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('almsturm-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
