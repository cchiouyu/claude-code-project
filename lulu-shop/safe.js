/* 穩定：存檔檢查、營業到一半的紀錄、出錯與黑畫面的救援、畫質自動調整 */

/* ================= 存檔 ================= */
/* 讀檔時補齊壞掉或缺少的欄位；主檔讀不到就用前一天的備份（shop-bak） */
const SAVE_NUM = { money: 0, rep: 2, served: 0, solved: 0, best: 0, perf: 0, tape: 0, yell: 0, fund: 0, streak: 0, combo: 0, cbest: 0, packs: 0, dust: 0, albY: 0, albT: 0, lots: 0, top: 0, all: 0, xseen: 0, ngt: 0, eve: 0, nseen: 0, pzseen: 0, ppl: 0 }, SAVE_ARR = ['ups', 'signs', 'gold', 'lk3', 'mail', 'sh', 'br', 'wr', 'dc', 'tops', 'bx'], SAVE_OBJ = ['staff', 'ads', 'fit', 'pz', 'web', 'inc', 'cr'];
function fixSave(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.stock) || !(s.day >= 1)) return null;
  if (!Number.isFinite(s.ppl)) s.ppl = Math.round((s.served || 0) / Math.max(1, s.day - 1)); /* 舊紀錄沒記一天最多幾位客人，先用平均 */
  for (const k in SAVE_NUM) if (!Number.isFinite(s[k])) s[k] = SAVE_NUM[k];
  for (const k of SAVE_ARR) if (!Array.isArray(s[k])) s[k] = [];
  for (const k of SAVE_OBJ) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {};
  fixCrew(s.cr);
  /* 「跳舞日」換成「好好說」了 */ s.lk3 = s.lk3.map(i => i === 'dance' ? 'talk' : i); if (s.luck === 'dance') s.luck = 'talk';
  s.stock = s.stock.map(v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0); return s;
}
const readSave = () => fixSave(store.get('shop', null)) || fixSave(store.get('shop-bak', null));
let saveBad = 0;
function writeSave(o) {
  if (!Number.isFinite(o.money) || !Number.isFinite(o.rep) || !(o.day >= 1)) { console.error('存檔數字不對，這次不存', o); return; } // 不拿壞的蓋掉好的
  const old = store.get('shop', null); if (old && old.day !== o.day && fixSave(old)) store.set('shop-bak', old);
  if (store.set('shop', o) === false && !saveBad++) toast('手機空間不夠，存不了檔。清出一點空間再玩', 5000);
}

/* 營業到一半：切到別的 App、鎖螢幕、每 10 秒各記一次。被手機關掉的話，下次從那個時間接著開店 */
const inDay = () => { if (!window.game) return false; const st = S.st === 'how' || S.st === 'goals' || S.st === 'rank' ? (paused === 'menu' ? S.was : paused) : S.st === 'menu' ? S.was : S.st; return !S.vent && S.clock > 0 && ['open', 'scene', 'bill', ...MODAL].includes(st); };
function saveMid() {
  if (!inDay()) return; const s = {}; KEEP.forEach(k => s[k] = S[k]); s.stock = S.stock.slice(); let back = 0;
  // 客人手上還沒結帳的、嚕嚕和工讀生正在搬的，都先放回架上；店裡的客人等一下重新進來
  for (const c of custs) { if (c.out || (pay && pay.c === c && pay.stage === 'end')) continue; if (!c.role && c.st !== 'rude' && !c.rk) back++; for (const i of [...(c.cart || []), ...(c.drop || []).map(d => ({ z: d.s }))]) if (s.stock[i.z] >= 0) s.stock[i.z]++; }
  for (const b of [P.box, ...crew.map(h => h.box)]) if (b) s.stock[b.z] += b.n;
  // 架上放不下的，照進貨價退錢，跟補貨時一樣
  let v = 0; s.stock = s.stock.map((n, z) => { const m = Math.min(n, cap()); v += (n - m) * COST[z]; return m; }); s.money += v;
  store.set('mid', { day: S.day, clock: S.clock, len: S.len, back, d: v ? { ...D, out: D.out - v } : D, s });
}
function dropMid() { store.set('mid', null); }
function readMid(s) { const m = s && store.get('mid', null); return m && m.day === s.day && m.clock > 0 && m.d && fixSave(m.s) ? m : null; }
const midClock = m => { const t = Math.min(540, m.clock / (m.len || 150) * 540) / 10 | 0; return `${10 + (t / 6 | 0)}:${t % 6}0`; };
function resumeDay(m) {
  faces(); // 收集冊的大頭照要在客人進來之前拍好
  Object.assign(S, m.s, { pb: m.s.stock.map(() => 0), d0: 0, b0: 0, evDay: S.day }); lulu.marks = []; lulu.redraw(); staffIn(); applyUps(); goldUI(); discs.forEach((d, i) => d.on = S.signs.includes(i) ? 1 : 0);
  Object.assign(CAM, { fp: 0, yaw: 0, pitch: cam.aspect < 0.8 ? 1.02 : 0.86, dist: 6.6 }); openShop();
  const now = D; D = { ...now, ...m.d, plan: now.plan, n: now.n }; if (D.lk === 'dance') D.lk = 'talk'; S.clock = m.clock; arr = Array.from({ length: m.back || 0 }, (_, i) => ({ t: S.clock + 0.6 + i * 2.5, i: 90 + i })).concat(arr.filter(a => a.t > S.clock)).sort((a, b) => a.t - b.t); hud(); toast(`接著剛剛的 ${midClock(m)} 繼續顧店`, 3200);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) saveMid(); }); addEventListener('pagehide', saveMid); setInterval(() => { if (!document.hidden) saveMid(); }, 10000);
/* 請手機不要自己清掉紀錄 */
const askKeep = () => { try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => { }); } catch { } };

/* ================= 救援 ================= */
/* 重新打開：進度先存好。一分鐘內救兩次還不行，就停下來讓人自己按 */
function rescue(why) {
  if (rescue.on) return; rescue.on = 1; saveMid(); let n = []; try { n = JSON.parse(sessionStorage.getItem('lulu-re') || '[]').filter(t => Date.now() - t < 60000); } catch { }
  if (why === 'gl' && n.length < 2) { try { sessionStorage.setItem('lulu-re', JSON.stringify([...n, Date.now()])); } catch { } return location.reload(); }
  const e = document.createElement('section'); e.className = 'pan'; e.style.zIndex = 9; e.innerHTML = `<div class="card" role="alertdialog"><h2>遊戲卡住了</h2><p>進度已經存好，重新打開就能接著玩。</p><p style="font-size:13px;color:var(--soft);margin-top:10px;overflow-wrap:anywhere">${esc(why === 'gl' ? '畫面中斷' : why || '')}</p><div class="row"><button class="btn">重新打開</button></div></div>`; e.querySelector('button').onclick = () => location.reload(); document.body.appendChild(e);
}
/* 偶爾一格出錯就跳過，連續出錯才停下來救 */
let oops = 0; const seenErr = new Set();
function onErr(e, now) { const m = String(e && e.message || e); if (!seenErr.has(m)) { seenErr.add(m); console.error(e); store.set('err', { m, s: String(e && e.stack || '').slice(0, 600), v: V, st: S.st, day: S.day }); } if (now || ++oops > 40) rescue(m); }
function guard(f, a) { try { f(a); oops = Math.max(0, oops - 0.05); } catch (e) { onErr(e); } }
/* 換場時出錯會停在全黑，直接救 */
addEventListener('error', e => { if (window.game && e.error) onErr(e.error, S.st === 'wait'); });
/* 手機把 3D 畫面收走（常見於切出去很久）：回來時自動重開，接著玩 */
function watchGL() { let lost = 0; const go = () => { if (lost && !document.hidden) rescue('gl'); }; $('c').addEventListener('webglcontextlost', e => { e.preventDefault(); lost = 1; saveMid(); go(); }); document.addEventListener('visibilitychange', go); }
/* 開機失敗：分清楚是網路還是手機的問題 */
function bootFail(e) {
  console.error(e); const net = NOJS || (e && e.net); $('loadt').textContent = net ? '網路不穩，遊戲沒有載完。' : '這台裝置打不開 3D 畫面。請更新手機系統，或換一個瀏覽器再試一次。'; $('loadb').parentNode.hidden = true;
  const b = document.createElement('button'); b.className = 'btn'; b.textContent = '再試一次'; b.onclick = () => location.reload(); $('load').appendChild(b);
}

/* ================= 畫質 ================= */
/* 跑不順就降一級，記住這台手機適合哪一級；下次從好一級的開始試 */
const LEVEL = [{ s: 1 }, { s: 0.78 }, { s: 0.78, fur: 1 }, { s: 0.61, fur: 1 }, { s: 0.52, fur: 1, sh: 1024 }];
const Q = { lv: 0, fm: [], slow: 24, locked: 0 };
function setLevel(n) {
  Q.lv = n; const l = LEVEL[n], m = l.sh || 2048; scale = l.s; thinFur(!!l.fur);
  if (sun.shadow.mapSize.x !== m) { sun.shadow.mapSize.set(m, m); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } size();
}
function tuneStart() { const o = store.get('tune', null); if (!o || !(o.lv >= 0) || window.NOTIER) return; if (o.cap) { Q.slow = 42; Q.cap = 1; } const n = clamp(o.lv - 1, 0, LEVEL.length - 1); if (n) setLevel(n); }
function tune(ms) {
  if (ms > 400 || window.NOTIER) return; Q.fm.push(ms); if (Q.fm.length < 50) return;
  const a = Q.fm.sort((x, y) => x - y), m = a[25], steady = m > 31.5 && m < 35 && a[40] - a[10] < 3; Q.fm = [];
  if (Q.cap && m < 24) { Q.cap = 0; Q.slow = 24; store.set('tune', { lv: Q.lv }); }
  if (m <= Q.slow) return; Q.locked = steady ? Q.locked + 1 : 0;
  if (Q.lv < LEVEL.length - 1) { setLevel(Q.lv + 1); store.set('tune', { lv: Q.lv, cap: Q.cap }); }
  // 一路降到底都剛好每秒 30 格：是省電模式鎖住的，不是跑不動。把畫質還回去
  else if (Q.locked > 3 && !Q.cap) { Q.cap = 1; Q.slow = 42; setLevel(0); store.set('tune', { lv: 0, cap: 1 }); }
}
