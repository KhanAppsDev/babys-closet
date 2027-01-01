// Keeps a full copy of the app on the phone. The only thing it ever goes online for is version.json,
// and, when that shows a new version number, the new app files.
const PRE = 'babys-closet-', META = PRE + 'meta', KEY = new URL('active-version', self.registration.scope).href;

async function active() { const r = await (await caches.open(META)).match(KEY); return r ? r.text() : null; }

let busy = null;
function update() { return busy ||= run().finally(() => busy = null); }
async function run() {
  const res = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
  if (!res.ok) throw new Error('version ' + res.status);
  const { version, files } = await res.json(), have = await active();
  if (version === have) {
    for (const k of await caches.keys()) if (k.startsWith(PRE) && k !== META && k !== PRE + version) await caches.delete(k);
    return false;
  }
  const got = await Promise.all(files.map(async f => {
    const r = await fetch(f + '?v=' + version, { cache: 'reload' });
    if (!r.ok) throw new Error(f + ' ' + r.status);
    return [f, r];
  }));
  // The page must carry the same version number, otherwise the site is still mid-publish: try again next time.
  const page = await got.find(([f]) => f === 'index.html')[1].clone().text();
  if (!page.includes(`name="version" content="${version}"`)) throw new Error('site still publishing');
  const c = await caches.open(PRE + version);
  await Promise.all(got.map(([f, r]) => c.put(new URL(f, self.registration.scope).href, r)));
  await (await caches.open(META)).put(KEY, new Response(version));
  return !!have;
}

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(update()); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  if (e.data !== 'check') return;
  // Replies with the version now stored on the phone; the page offers a refresh if its own is different
  e.waitUntil(update().then(fresh => ({ ok: true, fresh }), () => ({ ok: false, fresh: false }))
    .then(async r => e.source && e.source.postMessage({ ...r, version: await active() })));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const v = await active();
    if (v) {
      const key = e.request.mode === 'navigate' ? new URL('index.html', self.registration.scope).href : url.origin + url.pathname;
      const hit = await (await caches.open(PRE + v)).match(key);
      if (hit) return hit;
    }
    return fetch(e.request);
  })());
});
