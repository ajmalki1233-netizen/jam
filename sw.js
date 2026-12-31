// Keeps files that carry a version (?v=) so a game is downloaded once, not after every site update.
// Anything without one goes to the network as usual.
self.oninstall = () => skipWaiting()
self.onactivate = e => e.waitUntil(clients.claim())
self.onfetch = e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.searchParams.has('v')) return
  e.respondWith(caches.open('jam').then(async c => {
    const hit = await c.match(e.request); if (hit) return hit
    const r = await fetch(e.request)
    if (r.status === 200) {
      const copy = r.clone()
      e.waitUntil(c.keys().then(all => Promise.all(all.filter(k => new URL(k.url).pathname === u.pathname).map(k => c.delete(k)))).then(() => c.put(e.request, copy)).catch(() => {}))
    }
    return r
  }).catch(() => fetch(e.request)))
}
