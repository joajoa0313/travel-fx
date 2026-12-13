// 오프라인 지원 (담당: Claude)
// 화면 파일(css, 아이콘, html)을 바꿔서 올릴 때는 VERSION 숫자를 하나 올려야 폰에 새 버전이 반영된다.
const VERSION = 6;
const CACHE = `fx-shell-v${VERSION}`;
const SHELL = [
  "./",
  "index.html",
  "css/style.css",
  "css/expenses.css",
  "css/install.css",
  "js/data.js",
  "js/hangul.js",
  "js/flags.js",
  "js/category-icons.js",
  "js/app.js",
  "js/expenses.js",
  "js/install.js",
  "manifest.webmanifest",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  "icons/flags/ae.svg",
  "icons/flags/al.svg",
  "icons/flags/am.svg",
  "icons/flags/ar.svg",
  "icons/flags/at.svg",
  "icons/flags/au.svg",
  "icons/flags/az.svg",
  "icons/flags/ba.svg",
  "icons/flags/bd.svg",
  "icons/flags/be.svg",
  "icons/flags/bg.svg",
  "icons/flags/bh.svg",
  "icons/flags/bn.svg",
  "icons/flags/bo.svg",
  "icons/flags/br.svg",
  "icons/flags/bt.svg",
  "icons/flags/ca.svg",
  "icons/flags/ch.svg",
  "icons/flags/cl.svg",
  "icons/flags/cn.svg",
  "icons/flags/co.svg",
  "icons/flags/cr.svg",
  "icons/flags/cu.svg",
  "icons/flags/cy.svg",
  "icons/flags/cz.svg",
  "icons/flags/de.svg",
  "icons/flags/dk.svg",
  "icons/flags/do.svg",
  "icons/flags/ec.svg",
  "icons/flags/ee.svg",
  "icons/flags/eg.svg",
  "icons/flags/es.svg",
  "icons/flags/et.svg",
  "icons/flags/fi.svg",
  "icons/flags/fj.svg",
  "icons/flags/fr.svg",
  "icons/flags/gb.svg",
  "icons/flags/ge.svg",
  "icons/flags/gr.svg",
  "icons/flags/gu.svg",
  "icons/flags/hk.svg",
  "icons/flags/hr.svg",
  "icons/flags/hu.svg",
  "icons/flags/id.svg",
  "icons/flags/ie.svg",
  "icons/flags/il.svg",
  "icons/flags/in.svg",
  "icons/flags/is.svg",
  "icons/flags/it.svg",
  "icons/flags/jm.svg",
  "icons/flags/jo.svg",
  "icons/flags/jp.svg",
  "icons/flags/ke.svg",
  "icons/flags/kg.svg",
  "icons/flags/kh.svg",
  "icons/flags/kr.svg",
  "icons/flags/kw.svg",
  "icons/flags/kz.svg",
  "icons/flags/la.svg",
  "icons/flags/lk.svg",
  "icons/flags/lt.svg",
  "icons/flags/lu.svg",
  "icons/flags/lv.svg",
  "icons/flags/ma.svg",
  "icons/flags/mc.svg",
  "icons/flags/me.svg",
  "icons/flags/mm.svg",
  "icons/flags/mn.svg",
  "icons/flags/mo.svg",
  "icons/flags/mp.svg",
  "icons/flags/mt.svg",
  "icons/flags/mv.svg",
  "icons/flags/mx.svg",
  "icons/flags/my.svg",
  "icons/flags/nc.svg",
  "icons/flags/nl.svg",
  "icons/flags/no.svg",
  "icons/flags/np.svg",
  "icons/flags/nz.svg",
  "icons/flags/om.svg",
  "icons/flags/pa.svg",
  "icons/flags/pe.svg",
  "icons/flags/pf.svg",
  "icons/flags/ph.svg",
  "icons/flags/pk.svg",
  "icons/flags/pl.svg",
  "icons/flags/pt.svg",
  "icons/flags/py.svg",
  "icons/flags/qa.svg",
  "icons/flags/ro.svg",
  "icons/flags/rs.svg",
  "icons/flags/ru.svg",
  "icons/flags/sa.svg",
  "icons/flags/se.svg",
  "icons/flags/sg.svg",
  "icons/flags/si.svg",
  "icons/flags/sk.svg",
  "icons/flags/th.svg",
  "icons/flags/tn.svg",
  "icons/flags/tr.svg",
  "icons/flags/tw.svg",
  "icons/flags/tz.svg",
  "icons/flags/ua.svg",
  "icons/flags/us.svg",
  "icons/flags/uy.svg",
  "icons/flags/uz.svg",
  "icons/flags/va.svg",
  "icons/flags/vn.svg",
  "icons/flags/za.svg",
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
