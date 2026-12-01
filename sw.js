// 自動で作るファイル（scripts/build-sw.mjs）。手で書き換えない
const VERSION = "a424be971a6d";
const CACHE = 'witness-' + VERSION;
const FILES = [
  "./",
  "./assets/index-BJrRlB-O.css",
  "./assets/index-DKKc21pp.js",
  "./assets/web-5gXWlb4G.js",
  "./assets/web-BAJXYlwj.js",
  "./assets/web-CR605wy2.js",
  "./assets/web-IMOf154f.js",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./index.html",
  "./manifest.webmanifest"
];

// 入れるとき：全部のファイルを保存場所に入れてから、すぐに新しい版にする
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

// 新しい版になったら、古い版の保存場所を消す
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('witness-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// 読み込み：保存場所にあればそれを使う（ネットにつながっていなくても動く）。なければネットから
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(request, { ignoreSearch: true });
      if (hit) return hit;
      if (request.mode === 'navigate') {
        const index = await cache.match('./index.html');
        if (index) return index;
      }
      return fetch(request);
    }),
  );
});
