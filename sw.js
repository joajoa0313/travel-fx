// 오프라인 지원 (담당: Claude)
// 화면 파일(css, 아이콘, html)을 바꿔서 올릴 때는 VERSION 숫자를 하나 올려야 폰에 새 버전이 반영된다.
const VERSION = 1;
const CACHE = `fx-shell-v${VERSION}`;
const SHELL = [
  "./",
  "index.html",
  "css/style.css",
  "js/data.js",
  "js/hangul.js",
  "js/flags.js",
  "js/app.js",
  "manifest.webmanifest",
  "icons/icon.svg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 같은 사이트 파일: 캐시를 먼저 보여주고 뒤에서 새 파일로 갱신. 환율 API(다른 사이트)는 건드리지 않는다.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      const network = fetch(e.request)
        .then((res) => { if (res.ok) cache.put(e.request, res.clone()); return res; })
        .catch(() => cached);
      return cached || network;
    })
  );
});
