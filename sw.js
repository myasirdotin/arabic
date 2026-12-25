/* Offline copy of the site. Pages, styles and scripts are fetched fresh when there is a connection
   and served from the saved copy when there is not; recordings and fonts are saved once and reused.
   The list of files to save is offline-files.json (regenerate it when files are added). */
var CORE = 'arabic-core-v1', MEDIA = 'arabic-media-v1', LIST = 'offline-files.json';

function getList() {
  return fetch(LIST, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (l) {
    return caches.open(CORE).then(function (c) { c.put(LIST, new Response(JSON.stringify(l), { headers: { 'Content-Type': 'application/json' } })); return l; });
  }).catch(function () {
    return caches.match(LIST).then(function (r) { return r ? r.json() : { core: [], media: [] }; });
  });
}
// Save every file that is not saved yet, a few at a time. Safe to call again and again.
function fill() {
  return getList().then(function (l) {
    var jobs = l.core.map(function (u) { return [CORE, u]; }).concat(l.media.map(function (u) { return [MEDIA, u]; }));
    var done = 0, i = 0;
    function one() {
      if (i >= jobs.length) return Promise.resolve();
      var j = jobs[i++];
      return caches.open(j[0]).then(function (c) {
        return c.match(j[1], { ignoreSearch: true }).then(function (hit) {
          if (hit) { done++; return; }
          return fetch(j[1], { cache: 'no-cache' }).then(function (r) { if (r.ok) { done++; return c.put(j[1], r); } });
        });
      }).catch(function () {}).then(one);
    }
    return Promise.all([one(), one(), one(), one()]).then(function () { return { saved: done, total: jobs.length }; });
  });
}
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return /^arabic-/.test(k) && k !== CORE && k !== MEDIA; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) {
  if (e.data === 'fill') e.waitUntil(fill().then(function (s) { if (e.source) e.source.postMessage({ offline: s }); }));
});

function ranged(req, res) {
  var m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m) return res;
  return res.arrayBuffer().then(function (buf) {
    var start = +m[1], end = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
    return new Response(buf.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers: {
      'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': 'bytes ' + start + '-' + end + '/' + buf.byteLength,
      'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
  });
}
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  var own = url.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!own && !font) return;
  if (own && url.pathname.endsWith('/' + LIST)) return;
  var media = font || /\/(audio|fonts)\//.test(url.pathname);
  if (media) {
    // Saved copy first. For versioned own-origin URLs (e.g. ?v=3), match the exact URL first so
    // updated recordings are fetched fresh; fall back to an unversioned cached copy when offline.
    var hasVersion = own && !!url.search;
    e.respondWith(caches.match(req, { ignoreSearch: own && !hasVersion }).then(function (hit) {
      if (hit) return ranged(req, hit);
      return fetch(req).then(function (r) {
        if (r.status === 200 || r.type === 'opaque') { var copy = r.clone(); caches.open(MEDIA).then(function (c) { c.put(req, copy); }); }
        return r;
      }).catch(function () {
        if (hasVersion) {
          return caches.match(req, { ignoreSearch: true }).then(function (fallback) {
            return fallback ? ranged(req, fallback) : Response.error();
          });
        }
        return Response.error();
      });
    }));
    return;
  }
  // pages, styles, scripts: fresh when online (so updates arrive), saved copy when offline or slow
  e.respondWith(new Promise(function (resolve) {
    var settled = false;
    function fallback() {
      if (settled) return; settled = true;
      caches.match(req).then(function (hit) { return hit || caches.match(req, { ignoreSearch: true }); }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('index.html').then(function (h) { return h || Response.error(); });
        return Response.error();
      }).then(resolve);
    }
    var timer = setTimeout(fallback, 4000);
    fetch(req).then(function (r) {
      clearTimeout(timer);
      if (r.ok) { var copy = r.clone(); caches.open(CORE).then(function (c) { c.put(req, copy); }); }
      if (!settled) { settled = true; resolve(r); }
    }).catch(function () { clearTimeout(timer); fallback(); });
  }));
});
