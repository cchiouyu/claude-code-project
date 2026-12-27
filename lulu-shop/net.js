/* 抓檔案：模型和光（.bin）存在手機裡，內容沒變就不重抓；斷線自己重試；沒網路也能開（配合 sw.js） */
const NET = (() => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), BOX = 'lulu-bin', APP = 'lulu-app';

  /* 失敗會再試三次；都不行就丟出 e.net，讓開機畫面知道是網路的問題 */
  async function get(u, o = {}, tries = 4, ms = 60000) {
    for (let n = 0; ; n++) {
      const a = new AbortController(), t = setTimeout(() => a.abort(), ms);
      try {
        const r = await fetch(u, { ...o, signal: a.signal });
        if (!r.ok) throw Error(`${r.status} ${u}`);
        return { r, b: await r.arrayBuffer() };
      } catch (e) {
        if (n >= tries - 1) { const x = Error(`抓不到 ${u}（${e.message}）`); x.net = 1; throw x; }
        await wait(600 * 2 ** n);
      } finally { clearTimeout(t); }
    }
  }

  /* gzip 檔的最後 8 個位元組就是內容的檢查碼。每次更新網站，先只抓這 8 個來比，一樣就用手機裡的 */
  const gz = b => { const h = new Uint8Array(b, 0, 2); return h[0] === 31 && h[1] === 139; };
  const tail = b => new Uint8Array(b, b.byteLength - 8).join();
  async function same(u, b) {
    if (!gz(b)) return false;
    const { r, b: t } = await get(u + V, { headers: { range: 'bytes=-8' }, cache: 'no-store' }, 1, 5000);
    return r.status === 206 && t.byteLength === 8 && tail(t) === tail(b);
  }
  async function raw(u, fresh) {
    let box, hit;
    if (SITE) try { box = await caches.open(BOX); hit = fresh ? null : await box.match(u); } catch { }
    const keep = b => { if (box) box.put(u, new Response(b.slice(0), { headers: { 'x-v': V } })).catch(() => { }); return b; };
    if (hit) {
      const b = await hit.arrayBuffer();
      if (V && hit.headers.get('x-v') === V) return b;
      try { if (await same(u, b)) return keep(b); } catch { return b; /* 沒網路：先用手機裡的 */ }
    }
    return keep((await get(u + V)).b);
  }

  /* tools/pack.mjs 壓過的檔案：開頭是 LULU，接著一張表，再來是「跟前一個差多少」。把它加回去 */
  function undelta(b) {
    const d = new DataView(b); if (b.byteLength < 8 || d.getUint32(0) !== 0x4c554c55) return b;
    const n = d.getUint32(4, true), parts = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), src = new Uint8Array(b, 8 + n), out = src.slice();
    for (const [o, count, size, step] of parts) {
      const rows = count / step, mask = size > 3 ? 0xffffffff : (1 << 8 * size) - 1;
      for (let c = 0; c < step; c++) for (let i = 0, v = 0; i < rows; i++) {
        const k = c * rows + i; let q = 0; for (let s = 0; s < size; s++) q |= src[o + s * count + k] << 8 * s;
        v = (v + q) & mask; const w = o + (i * step + c) * size; for (let s = 0; s < size; s++) out[w + s] = v >>> 8 * s;
      }
    }
    return out.buffer;
  }
  const open_ = async b => undelta(gz(b) ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b);

  const got = {};
  /* 手機裡那份壞掉就丟掉重抓 */
  const bin = u => got[u] || (got[u] = raw(u).then(b => open_(b).catch(() => raw(u, 1).then(open_))));

  /* 字型的清單不擋畫面；最多等 4 秒，等不到就用手機內建的字 */
  const fonts = () => { const l = document.getElementById('fonts'); return !l || l.dataset.ok ? Promise.resolve() : new Promise(r => { l.addEventListener('load', r); l.addEventListener('error', r); }); };

  /* 成功開機後，把這一版的程式存起來。先存程式、最後才換首頁，所以手機裡永遠是完整的一版 */
  async function keepApp() {
    if (!SITE || WEB || !V || !navigator.serviceWorker) return;
    await navigator.serviceWorker.register('sw.js');
    const c = await caches.open(APP), old = await c.match('./'), ver = r => Date.parse(r.headers.get('last-modified')) / 1000, me = +V.slice(3);
    const put = async (u, r) => c.put(u, new Response(await r.arrayBuffer(), { headers: { 'content-type': r.headers.get('content-type'), 'last-modified': r.headers.get('last-modified') } }));
    if (old && ver(old) === me) return;
    const page = await fetch('./', { cache: 'no-cache' }); if (!page.ok || ver(page) !== me) return; // 剛好又更新了：下次再存
    const have = new Set((await c.keys()).map(q => q.url)), urls = [...document.scripts].map(s => s.src).filter(Boolean).concat([...document.querySelectorAll('#load img'), ...Object.values(PHOTO)].map(i => i.src));
    for (const u of urls) { if (u.includes(V) && have.has(u)) continue; const r = await fetch(u, { cache: 'force-cache' }); if (!r.ok || (u.includes(V) && ver(r) < me - 30)) return; await put(u, r); }
    await put('./', page); // 上面的 30：同一次更新，各檔案的時間會差個一兩秒
    for (const q of await c.keys()) { const s = new URL(q.url).search; if (s && s !== V) c.delete(q); }
  }
  return { bin, get, fonts, keepApp, undelta };
})();
/* 程式還在下載時，就先開始抓模型 */
for (const n of ['animals', 'props', 'room', 'light', 'light2']) NET.bin(n + '.bin').catch(() => { });
/* 地板和木架的木紋照片（Poly Haven，CC0）。抓不到就用 art.js 畫的 */
const PHOTO = {}; for (const n of ['floor', 'wood']) { PHOTO[n] = new Image(); PHOTO[n].src = `img/${n}.webp${V}`; }
