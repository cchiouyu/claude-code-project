/* 工讀生貓熊今天忙什麼。走路和畫面在 grow.js 的 aideStep，這裡決定牠下一件事。
   先後順序：快賣完的先補 → 招呼等很久的客人 → 撿滾掉的紙膠帶 → 掃地拖地 → 跟進門的客人打招呼
             → 跟在逛的客人推薦商品（一天三次）→ 架上剩一半就補 → 整理架子。
   嚕嚕正在處理的牠不會來搶。牠掃地不加口碑，嚕嚕自己掃才加。
   h.work：正在做、要分好幾次做完的事（例如掃三下）。 */
const AIDHI = ['歡迎光臨！', '慢慢看喔～', '外面熱不熱？'], AIDTEA = ['馬上就好喔！', '先喝杯茶～', '快輪到你了！', '再等一下下喔'], AIDREC = ['最近賣得很好喔', '這個我自己也有買', '摸摸看，很好用', '這個很多人回頭買'];
const aideTool = { mop: once(() => mopModel()), broom: once(() => broomModel()) };
const aided = k => { D[k] = (D[k] || 0) + 1; };

/* 站到旁邊：不擋到嚕嚕，也走得到 */
function aideBy(h, o, r = 0.62) {
  const l = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = o.x + Math.sin(a) * r, z = o.z + Math.cos(a) * r; if (free(x, z) && Math.hypot(P.x - x, P.z - z) > 0.45) l.push([x, z, Math.hypot(x - h.x, z - h.z)]); }
  return l.sort((a, b) => a[2] - b[2]).find(q => path(h.x, h.z, q[0], q[1]));
}
const aideShelf = z => { const p = ZP[z]; return [[LAT[z][0] * 0.42, LAT[z][1] * 0.42], [-LAT[z][0] * 0.42, -LAT[z][1] * 0.42], [0, 0]].map(o => [p.x + o[0], p.z + o[1]]).find(q => free(q[0], q[1])) || [p.x, p.z]; };
const aideDone = (h, t = 0.7) => { h.work = null; h.t = t; if (!h.box) setHand(h.a, null); };

/* 回傳 true：找到事做了 */
function aideJob(h, go) {
  if (h.work) { h.work(); return true; }
  const z = lowZ(2); if (z !== undefined) return aideFill(h, go, z);
  const mine = c => (P.go && P.go.c === c) || [ask, pay, stamp, track].some(q => q && q.c === c), c = custs.filter(c => hot(c) && !c.tea && !mine(c) && c.pat / c.max < 0.45).sort((a, b) => a.pat / a.max - b.pat / b.max)[0], by = c && aideBy(h, c);
  if (by) return go(by[0], by[1], () => { h.face = aim2(h, c); h.t = 0.9; if (!custs.includes(c) || !hot(c) || c.tea) return; c.tea = 1; c.pat = Math.min(c.max, c.pat + c.max * 0.2); c.warn = 0; aided('aT'); c.a.happy = 0.5; h.a.nodT = 0.4; say(h, any(AIDTEA), 1.8); burst(c.x, 1.2, c.z, '#ff9db0', 8); Snd.pop(); }), true;
  const sp = rolls.length > 1 && custs.find(c => c.prob && c.prob.on && c.prob.t === 'spill'), r = sp && sp.pat / sp.max < 0.85 && rolls.filter(r => r.t >= 1).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0];
  if (r) return go(r.x, r.z, () => { h.t = 0.3; if (rolls.includes(r)) pickRoll(r, h.a); }), true;
  const d = dirt.filter(d => d.t > 3 && !atDirt(d) && !(P.go && P.go.d === d)).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0], bd = d && aideBy(h, d, 0.52);
  if (bd) return go(bd[0], bd[1], () => { h.face = aim2(h, d); h.t = 0.1; h.work = () => aideMop(h, d); }), true;
  const hi = custs.find(c => !c.hi && !c.out && !c.role && !c.rk && c.z < 1.6 && Math.hypot(c.x - h.x, c.z - h.z) < 3.4);
  if (hi) { hi.hi = 1; h.face = aim2(h, hi); h.a.happy = 0.6; h.t = 1.1; say(h, any(AIDHI), 1.6); return true; }
  const sell = zs().filter(z => S.stock[z] > 2), q = (D.aR || 0) < 3 && sell.length && custs.find(c => c.st === 'browse' && !c.rk && !c.role && !c.wait && !c.prob?.on && !c.rec && c.list.length && c.list.length + c.cart.length < 4), bq = q && aideBy(h, q, 0.7);
  if (bq) { q.rec = 1; return go(bq[0], bq[1], () => { h.face = aim2(h, q); h.t = 1.2; const z = any(sell.filter(z => S.stock[z] > 1 && !q.list.includes(z) && !q.cart.some(i => i.z === z))); if (!custs.includes(q) || q.st !== 'browse' || q.prob?.on || !q.list.length || z === undefined) return; q.list.push(z); q.t += 1; aided('aR'); h.a.nodT = 0.4; say(h, `${ZONES[z][1]}${any(AIDREC)}`, 2); after(1, () => custs.includes(q) && q.st === 'browse' && (q.a.happy = 0.6, say(q, any(['好，也買一個！', '真的耶，我要！']), 1.6))); }), true; }
  const more = arr.length + custs.length > 3 ? lowZ(cap() / 2, 3) : undefined; if (more !== undefined && S.money - 3 * COST[more] > 300) return aideFill(h, go, more);
  const t = shuffle(zs().filter(z => z !== h.last && Math.hypot(ZP[z].x - P.x, ZP[z].z - P.z) > 0.9 && custs.every(c => Math.hypot(ZP[z].x - c.x, ZP[z].z - c.z) > 0.7))).find(z => { const s = aideShelf(z); return path(h.x, h.z, s[0], s[1]); });
  if (t === undefined) return false; const s = aideShelf(t); h.last = t; go(s[0], s[1], () => { let n = 3; h.face = FACE[t]; h.t = 0.3; h.work = () => { h.a.nodT = 0.4; h.t = 0.7; if (--n < 1) { burst(h.x + Math.sin(h.face) * 0.4, 0.95, h.z + Math.cos(h.face) * 0.4, '#ffe9a8', 7); aideDone(h, 1.5 + R2() * 2); } }; }); return true;
}

/* 去倉庫搬一箱來補 */
function aideFill(h, go, z) {
  const o = storeDoor(h, z); h.job = z; go(o.x, o.z - (o === DOOR2 ? 0.02 : 0), () => {
    h.job = null; const n = canFill(z); if (!n) { h.t = 0.7; return; } S.money -= n * COST[z]; D.out += n * COST[z]; hud(); h.box = { z, n }; setHand(h.a, boxModel(z)); const s = aideShelf(z);
    go(s[0], s[1], () => { h.face = FACE[z]; h.box = null; const m = Math.min(n, cap() - S.stock[z]); S.stock[z] += m; S.money += (n - m) * COST[z]; D.out -= (n - m) * COST[z]; hud(); setHand(h.a, null); h.a.happy = 0.9; Snd.paper(); chipsN(); if (h.k === 'help') aided('aF'); if (!S.staff.stock) toast(`工讀生補了 ${m} ${ZONES[z][2]}${ZONES[z][1]}`, 1800); backIn(z); h.t = 0.9; });
  }); return true;
}

/* 掃三下 */
function aideMop(h, d) {
  if (!dirt.includes(d)) return aideDone(h, 0.4); if ((P.go && P.go.d === d) || (atDirt(d) && S.t < (S.mopT || 0) + 0.6)) return aideDone(h, 0.4); /* 嚕嚕自己來掃了 */
  const br = d.k === 'paper', m = aideTool[br ? 'broom' : 'mop'](); if (h.a.hand.children[0] !== m) setHand(h.a, m); h.a.mop = 0.4; h.t = 0.6; if (swipe(d)) { aided('aM'); h.a.happy = 0.6; h.work = () => aideDone(h, 0.5); }
}

/* 打烊單上的一行 */
const aideSum = () => [['aF', '補貨'], ['aM', '掃地'], ['aT', '招呼'], ['aR', '推銷']].filter(([k]) => D[k]).map(([k, a]) => `${a} ${D[k]}`).join('、');
