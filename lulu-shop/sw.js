/* 沒網路也能開。首頁：先問網路，4 秒沒回應或斷線才用手機裡那一版（net.js 的 keepApp 存的）。
   有版本號的檔案（?v=）內容不會變，手機裡有就直接用。模型（.bin）由 net.js 自己管。 */
const APP = 'lulu-app';
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
async function page(q) {
  const old = await (await caches.open(APP)).match('./'); if (!old) return fetch(q);
  return Promise.race([fetch(q).then(r => r.ok ? r : old), new Promise(r => setTimeout(r, 4000, old))]).catch(() => old);
}
async function file(q, v) {
  const c = await caches.open(APP), hit = await c.match(q); if (hit) return hit;
  const r = await fetch(q); if (r.status !== 200) return r;
  const b = await r.arrayBuffer(), h = { 'content-type': r.headers.get('content-type'), 'last-modified': r.headers.get('last-modified') };
  // 剛更新時可能拿到上一版的檔案，那種不存。同一次更新，各檔案的時間會差個一兩秒，所以留 30 秒
  if (v && Date.parse(h['last-modified']) / 1000 >= +v - 30) await c.put(q, new Response(b, { headers: h })).catch(() => { });
  return new Response(b, { headers: h });
}
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), v = u.searchParams.get('v');
  if (q.method !== 'GET' || u.origin !== location.origin || q.headers.has('range') || u.pathname.endsWith('.bin')) return;
  if (q.mode === 'navigate') e.respondWith(page(q));
  else if (v || /\/img\/logo/.test(u.pathname)) e.respondWith(file(q, v));
});
