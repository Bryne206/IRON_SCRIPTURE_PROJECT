/* Keeps a copy of the whole archive so the installed app opens without a connection.
   Pages, styles and scripts come from the network first, so a deploy shows up on the next open.
   Artwork and fonts come from the copy and refresh behind the scenes. */
const CACHE = 'ironhorn-1';
const PAGE = './';
const FILES = [
    PAGE, 'ironscripture.css', 'ironscripture.js', 'app.js', 'manifest.webmanifest',
    'assets/icons/icon.svg', 'assets/icons/icon-192.png',
    ...['cinzel', 'cormorant-garamond', 'cormorant-garamond-italic', 'ibm-plex-mono'].map(f => `assets/fonts/${f}.woff2`),
    ...['anvilcore', 'black-halo', 'gear-train', 'gravewalker', 'helion', 'iron-horns', 'obsidian-core', 'pyre', 'seraphim',
        'skyfall', 'stratos-lancer', 'titan-x', 'warden-core', 'warden-hull', 'warden-studies'].map(f => `assets/images/${f}.webp`)
];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('ironhorn-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
    const { request } = e, url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== location.origin) return;
    const home = new URL(PAGE, self.registration.scope).pathname;
    if (request.mode === 'navigate' && url.pathname !== home && url.pathname !== home + 'index.html') return;
    const key = request.mode === 'navigate' ? PAGE : request;

    const saved = caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true }));
    const fresh = fetch(request).then(async r => {
        if (r.status === 200 && !r.redirected) { const copy = r.clone(); await (await caches.open(CACHE)).put(key, copy); }
        return r;
    });
    e.waitUntil(fresh.catch(() => {}));

    if (url.pathname.includes('/assets/')) return e.respondWith(saved.then(r => r || fresh));
    // A stalled connection gets three seconds before the saved copy is used
    const slow = new Promise(done => setTimeout(done, 3000)).then(() => saved).then(r => r || fresh);
    e.respondWith(Promise.race([fresh, slow]).catch(() => saved.then(r => r || Response.error())));
});
