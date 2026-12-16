// 오프라인에서도 열리도록 파일을 저장해 두는 서비스 워커
// 페이지를 고친 뒤 올릴 때는 아래 버전 숫자를 하나 올려 주세요.
const CACHE = "ypc-v31";
const FILES = [
  "./",
  "./index.html",
  "./app.js",
  "./member.js",
  "./member-config.js",
  "./offline.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./network/",
  "./store/",
  "./blog/",
  "./blog/blog.css",
  "./blog/post.html",
  "./blog/posts/desk-stretch.html",
  "./blog/posts/yoga-vs-pilates.html",
  "./blog/posts/gyrotonic-first.html",
  "./blog/posts/choose-mat.html",
  "./blog/posts/props-guide.html",
  "./blog/posts/breath-5min.html",
  "./blog/posts/kids-movement.html",
  "./blog/posts/class-wear.html"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate" && new URL(req.url).search) return;
  if (req.mode === "navigate") {
    // 페이지: 최신 내용을 먼저 받고, 오프라인이면 저장본을 보여 줌
    e.respondWith(
      fetch(req)
        .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })
        .catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match("./offline.html")))
    );
    return;
  }
  // 아이콘 등: 저장본을 먼저 사용
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
