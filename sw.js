const prefix = 'poonam-portfolio-';
const version = prefix + 'v7';
const shell = [
  './', 'style.css', 'site.js', 'extras.js', 'cinematic.css', 'cinematic.js', 'app-experience.css', 'app-experience.js?v=7', 'spatial.css?v=7', 'spatial.js', 'resume.html', 'hero.png', 'poonam-arya-resume.txt',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
];
const scope = self.registration.scope;
const page = new URL('./', scope).href;
const assets = new Set(shell.map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => {
    return cache.addAll(shell.map(path => new Request(new URL(path, scope), { cache: 'reload' })));
  }).then(()=>self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== version)
    .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  if (request.mode === 'navigate' && (url.pathname === new URL(page).pathname || url.pathname === new URL('index.html', scope).pathname)) {
    event.respondWith(fetch(request).catch(async () => (await caches.open(version)).match(page)));
    return;
  }
  if (assets.has(request.url)) {
    event.respondWith(fetch(request).catch(async () => (await caches.open(version)).match(request)));
  }
});
