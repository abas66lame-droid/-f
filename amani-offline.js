/* مراقبة أعمال الشركة — يفتح صفحة النظام بدون إنترنت.
   النت أولاً دائماً: ما يعرض النسخة المحفوظة إلا إذا النت مقطوع أو بطيء جداً. ما يلمس البيانات ولا الفيديوهات. */
var CACHE = 'amani-offline-v1', SHELL = '/', LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return Promise.all([
    c.add(new Request(SHELL, { cache: 'reload' })),
    fetch(LIB, { mode: 'cors' }).then(function(r){ if (r.ok) return c.put(LIB, r); })
  ]); }));
});
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
function netFirst(req, key, ms){
  return caches.open(CACHE).then(function(c){
    return c.match(key).then(function(old){
      var net = fetch(req).then(function(r){ if (r.ok) c.put(key, r.clone()).catch(function(){}); return r; });
      if (!old) return net;
      return Promise.race([net, new Promise(function(ok){ setTimeout(function(){ ok(old); }, ms); })]).catch(function(){ return old; });
    });
  });
}
self.addEventListener('fetch', function(e){
  var r = e.request; if (r.method !== 'GET') return;
  if (r.url === LIB) { e.respondWith(netFirst(new Request(LIB, { mode: 'cors' }), LIB, 5000)); return; }
  var u = new URL(r.url);
  if (r.mode === 'navigate' && u.origin === self.location.origin && (u.pathname === '/' || u.pathname === '/index.html') && u.searchParams.get('trial') !== '1') e.respondWith(netFirst(r, SHELL, 8000));
});
