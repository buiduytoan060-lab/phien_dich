// Giữ khung app để mở được cả khi mạng chập chờn. Trang chính lấy mạng trước (để luôn có bản mới),
// mất mạng thì dùng bản đã lưu. Bản dịch vẫn cần mạng.
const CACHE = "phien-dich-v1";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // không đụng tới API dịch
  e.respondWith(
    fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); return r; })
                    .catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
