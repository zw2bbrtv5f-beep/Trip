/* 오프라인용: 앱 파일을 휴대폰에 저장해 두고, 인터넷이 안 될 때 저장본으로 연다 */
const CACHE = 'yjd-travel-v15'; // 글꼴(fonts/)은 처음 열 때 받아서 함께 저장됨
const FILES = ['./', './index.html', './style.css', './app.js', './manifest.webmanifest',
  './icons/odi-180.png', './icons/odi-192.png', './icons/odi-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // 인터넷이 되면 새 판을 먼저 쓰고, 3초 안에 안 오면(중국 등) 저장해 둔 판을 쓴다
  e.respondWith(caches.open(CACHE).then(async cache => {
    // cache: 'no-cache' — GitHub가 10분 동안 옛 파일을 주는 것을 막고, 바뀌었는지 서버에 꼭 물어봄 (안 바뀌었으면 짧은 답만 옴)
    // 화면 열기 요청(navigate)은 옵션을 붙이면 오류가 나서 주소로만 다시 요청
    const net = fetch(req.mode === 'navigate' ? req.url : req, { cache: 'no-cache' }).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    const quick = await Promise.race([net, new Promise(r => setTimeout(() => r(null), 3000))]);
    if (quick) return quick;
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    return res || (req.mode === 'navigate' ? cache.match('./index.html') : Response.error());
  }));
});
