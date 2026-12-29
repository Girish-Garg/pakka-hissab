// Keeps a copy of the app on the phone, so it opens when the server is off.
// The rows and the waiting changes are not here. They are in localStorage (phoneStore.js).

const CACHE = 'pakka-hissab';
const GIVE_UP = 2000; // milliseconds. A sleeping computer may never answer.

// Everything the app needs to open. If you add a picture, a font or a script, add it here too.
const FILES = [
  '/',
  '/assets/index.js',
  '/assets/index.css',
  '/assets/anek-devanagari-devanagari-wght-normal.woff2',
  '/assets/anek-devanagari-latin-wght-normal.woff2',
  '/faces/1.svg',
  '/faces/2.svg',
  '/faces/3.svg',
  '/faces/4.svg',
  '/faces/5.svg',
  '/faces/6.svg',
  '/icon.svg',
  '/manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== location.origin || pathname.startsWith('/api/')) return;
  // Every page address, like /labourers, is the same index.html.
  event.respondWith(networkFirst(request, request.mode === 'navigate' ? '/' : pathname));
});

// The server's file if it answers, and the copy is refreshed. Otherwise the copy.
async function networkFirst(request, name) {
  const cache = await caches.open(CACHE);
  try {
    const answer = await fetch(request, { signal: AbortSignal.timeout(GIVE_UP) });
    if (answer.ok) await cache.put(name, answer.clone());
    return answer;
  } catch {
    return (await cache.match(name)) ?? Response.error();
  }
}
