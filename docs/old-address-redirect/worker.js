// The OLD app address (https://lumen.sabin-sanjay.workers.dev) after the app was
// renamed to Seen. It sends every visitor to the same page on the new address:
//   lumen.sabin-sanjay.workers.dev/case/123  ->  seen.sabin-sanjay.workers.dev/case/123
// Printed safety-card QR codes keep working (the private part after "#" is kept by the browser).
//
// Phones that installed the old app have its pages saved offline. When they check
// for an app update (/sw.js) they get a tiny "clean-up" worker instead: it removes
// the old saved copy and reloads, so they land on the new address.
//
// Publish (from this folder):  npx wrangler deploy
const NEW_HOST = 'seen.sabin-sanjay.workers.dev'

const CLEANUP = `
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) await caches.delete(k)
  await self.registration.unregister()
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url)
})()))
`

export default {
  async fetch(request) {
    const url = new URL(request.url)
    if (url.pathname === '/sw.js') {
      return new Response(CLEANUP, { headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' } })
    }
    url.hostname = NEW_HOST
    return Response.redirect(url.toString(), 301)
  },
}
