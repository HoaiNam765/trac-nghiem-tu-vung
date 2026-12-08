/* Lưu trang để mở được khi không có mạng. Trang chính: lấy bản mới từ mạng trước, mất mạng thì dùng bản đã lưu. */
const CACHE = 'tuvung-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === location.origin) {
    /* cache: 'no-cache' = luôn hỏi lại máy chủ, nên bản mới hiện ngay thay vì chờ bộ nhớ đệm 10 phút của GitHub Pages */
    e.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req).then(m => m || caches.match('./index.html')))
    );
    return;
  }

  /* Phông chữ, thư viện tài khoản (đã ghi rõ phiên bản) và dữ liệu từ điển: dùng bản đã lưu nếu có.
     File âm thanh .mp3 và các yêu cầu tới máy chủ tài khoản không lưu. */
  const cacheable = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) ||
    (url.hostname === 'cdn.jsdelivr.net' && url.pathname.startsWith('/npm/@supabase/supabase-js@')) ||
    (url.hostname === 'api.dictionaryapi.dev' && url.pathname.startsWith('/api/'));
  if (!cacheable) return;
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
