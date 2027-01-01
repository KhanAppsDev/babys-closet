// Keeps a full copy of the app on the phone, and answers from that copy.
// It goes online twice only: the first time the app is opened, to make the copy,
// and when someone says yes to an update.
const PRE = 'babys-closet-', META = PRE + 'meta', KEY = new URL('active-version', self.registration.scope).href;

async function active() { const r = await (await caches.open(META)).match(KEY); return r ? r.text() : null; }

let busy = null;
function update() { return busy ||= run().finally(() => busy = null); }
async function run() {
  const res = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
  if (!res.ok) throw new Error('version ' + res.status);
  const { version, files } = await res.json(), have = await active();
  if (version === have) return;
  const got = await Promise.all(files.map(async f => {
    const r = await fetch(f + '?v=' + version, { cache: 'reload' });
    if (!r.ok) throw new Error(f + ' ' + r.status);
    return [f, r];
  }));
  // The page must carry the same version number, otherwise the site is still mid-publish
  const page = await got.find(([f]) => f === 'index.html')[1].clone().text();
  if (!page.includes(`name="version" content="${version}"`)) throw new Error('site still publishing');
  const c = await caches.open(PRE + version);
  await Promise.all(got.map(([f, r]) => c.put(new URL(f, self.registration.scope).href, r)));
  await (await caches.open(META)).put(KEY, new Response(version));
}
async function tidy() {
  const v = await active();
  if (v) for (const k of await caches.keys()) if (k.startsWith(PRE) && k !== META && k !== PRE + v) await caches.delete(k);
}

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(active().then(v => v ? null : update())); // never changes the version of an app already on the phone
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  const to = e.ports[0] || e.source;
  if (e.data === 'tidy') return e.waitUntil(tidy());
  // 'check' comes from versions 1.2.0 and older, which looked for updates by themselves
  if (e.data !== 'update' && e.data !== 'check') return;
  e.waitUntil(update().then(() => true, () => false).then(async ok => to && to.postMessage({ ok, version: await active() })));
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
