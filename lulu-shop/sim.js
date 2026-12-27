/* 經營的規則：商品、客人、問題、錢、口碑、目標 */
const PRICE = [60, 40, 120, 30, 150, 50, 280, 220], COST = [24, 16, 48, 12, 60, 20, 110, 90], FACE = [-HP, -HP, 0, HP, Math.PI, HP, -HP, 0], LAT = [[0, 1], [0, 1], [1, 0], [0, 1], [1, 0], [0, 1], [0, 1], [1, 0]];
const UPS = [
  { id: 'u_board', n: '小黑板', p: 300, d: '路過的人看得到，每天多兩位客人', at: [4.98, 0.6, 0.55], v: [Math.PI + 0.35, 0.12] },
  { id: 'u_tiger', n: '老虎抱枕', p: 400, d: '嚕嚕休息得好，走路快 30%', at: [5.55, 0.7, 6.72], v: [Math.PI + 0.3, 0.2] },
  { id: 'u_flower', n: '乾燥花束', p: 500, d: '櫃台漂亮，排隊的客人願意多等 50% 時間', at: [4.91, 1, 5.35], v: [0.4, 0.3] },
  { id: 'u_ladder', n: '木梯展示架', p: 700, d: '每種商品的架上可以多放 4 件', at: [1.86, 0.4, 0.36], v: [0.3, 0.3] },
  { id: 'u_fan', n: '電扇', p: 800, d: '店裡涼涼的，需要幫忙的客人願意多等 50% 時間', at: [2.78, 0.6, 6.1], v: [Math.PI + 0.5, 0.15] },
  { id: 'u_maneki', n: '黃色招財貓', p: 1000, d: '客人常常會多買一件', at: [2.8, 1.3, 3.54], v: [Math.PI + 0.3, 0.15] },
  { id: 'u_gacha', n: '印章扭蛋機', p: 1300, d: '每位客人結完帳會轉一顆，多收 $30', at: [1.6, 0.7, 2.62], v: [Math.PI + 0.45, 0.2] },
  { id: 'u_cards', n: '明信片牆', p: 1500, d: '來拍照的人變多，口碑漲得快 50%', at: [6.3, 1.6, 5.7], v: [-HP, 0.05], yw: -1.25 },
  /* 玩幾天之後才會進的。dy：第幾天上架；need：要先有什麼 */
  { id: 'u_notice', dy: 3, n: '「請牽好您的小孩」告示牌', p: 600, d: '放任小孩的家長少 50%，來了也講一次就聽', at: [2.36, 0.7, 0.44], v: [Math.PI + 0.3, 0.12] },
  { id: 'u_lights', dy: 3, n: '星星燈串', p: 900, d: '氣氛變好，奧客少 50%', at: [3.2, 1.6, 3.2], v: [Math.PI + 0.3, 0.5] },
  { id: 'u_room', dy: 4, n: '打通左邊小房間', ok: '小房間打通了', p: 2400, d: '店面多一間，客人多一位，也會多買一點，還能再放新家具', at: [-1.7, 0.7, 5.7], v: [HP - 0.45, 0.12] },
  { id: 'u_tote', dy: 4, need: 'u_room', n: '布包架', p: 1400, d: '開始賣布包，一個賣 $280。先送 4 個', at: [-3.6, 0.8, 4.75], v: [Math.PI - 0.5, 0.2] },
  { id: 'u_bigtape', dy: 5, n: '特大捲膠帶', p: 1000, d: '丟出去的膠帶變大捲，砸一下抵兩下。門口也擺一卷', at: [1.1, 0.4, -0.52], v: [Math.PI + 0.6, 0.35] },
  { id: 'u_mug', dy: 5, need: 'u_room', n: '馬克杯櫃', p: 1800, d: '開始賣馬克杯，一個賣 $220。先送 4 個', at: [-2.35, 0.8, 6.8], yw: 0.75, v: [Math.PI + 0.35, 0.15] },
  { id: 'u_desk', dy: 6, need: 'u_room', n: '手作長桌', p: 2200, d: '晚上開手帳課，每天打烊多收 $300', at: [-1.72, 0.6, 4.78], v: [Math.PI + 0.4, 0.4] },
  { id: 'u_helper', dy: 6, n: '請貓熊來當工讀生', ok: '貓熊來上班了', p: 3000, d: '補貨、掃地、招呼等很久的客人，還會推銷。進貨的錢照算', at: [2.1, 0.6, 6.5], v: [0.4, 0.1] }];
const isOpen = u => S.day >= (u.dy || 1) && (!u.need || S.ups.includes(u.need)), zs = () => [0, 1, 2, 3, 4, 5, ...(S.ups.includes('u_tote') ? [6] : []), ...(S.ups.includes('u_mug') ? [7] : []), ...(S.sh || []).map((s, i) => CATS[s.t].kiosk ? 0 : 8 + i).filter(i => i)], hitP = () => S.ups.includes('u_bigtape') ? 2 : 1;
const GOALS = [
  { t: '幫 5 位客人結帳', v: () => S.served, n: 5 }, { t: '解決 5 個客人的問題', v: () => S.solved, n: 5 }, { t: '一天收進 $1,200', v: () => S.best, n: 1200, f: v => cash(v) },
  { t: '添購 4 樣店裡的東西', v: () => S.ups.length, n: 4 }, { t: '口碑升到 4 顆星', v: () => Math.floor(S.rep * 10 + 0.001) / 10, n: 4 }, { t: '添購 8 樣店裡的東西', v: () => S.ups.length, n: 8 }];
const LOOKS = [{ id: 'sheep', n: '綿羊' }, { id: 'panda', n: '貓熊' }, { id: 'white', n: '白兔' }, { id: 'bear', n: '棕熊' }, { id: 'grey', n: '灰虎斑貓' }, { id: 'fox', n: '狐狸' }, { id: 'tora', n: '老虎大叔' }, { id: 'mouse', n: '小灰鼠' }]; // 2026-12-26 照角色設計包
const PROB = { find: { d: 1, b: '找不到', n: '找不到想要的東西' }, gift: { d: 2, b: '挑禮物', n: '不知道該送什麼' }, stamp: { d: 2, b: '試印章', n: '想看印章怎麼蓋' }, spill: { d: 3, b: '打翻了', n: '把紙膠帶打翻了' }, lost: { d: 4, b: '掉東西', n: '東西掉在店裡了' }, good: { d: 5, b: '幫我挑', n: '想要一本沒有傷痕的筆記本' }, out: { d: 999, b: '賣完了', n: '想買的東西賣完了' } };
const NEWS = { 1: '第一天，客人不多。客人頭上冒出橘色泡泡，就是需要你；紅色的是要結帳。聽說有奧客會來，右下有兩顆按鈕：教訓他，或走過去勸他。地板髒了要去拖。', 2: '收銀機不會再告訴你要找多少，自己算清楚。今天開始會有人來挑禮物、想看印章怎麼蓋。也會有人結帳時亂殺價，還有家長放任小孩在店裡搗亂。', 3: '紙膠帶會滾。有客人打翻時，過去把它們撿回來。今天還會有人插隊。', 4: '有客人會把東西掉在店裡。嚕嚕的鼻子很靈，按「嗅嗅」就知道方向。', 5: '有客人很在意封面，會請你挑一本沒有傷痕的筆記本。', 6: '有客人拿手機照片來找東西，可是拍得太近了，看仔細再挑。' };
const EVS = { no: { t: '' }, rain: { t: '外面下雨，客人會少兩位，不過大家比較不急。地板容易有泥腳印。', n: -2, w: 1.35, g: [6], gt: '雨傘會賣得特別快。' }, exam: { t: '學校段考結束，貼紙和原子筆會賣得特別好。', z: [1, 5], g: [3, 7], gt: '鉛筆盒和書包也是。' }, mail: { t: '附近郵局出了新郵票，明信片和印章會賣得特別好。', z: [3, 2] }, fair: { t: '隔壁巷子有市集，會多兩位客人。', n: 2, g: [0, 1], gt: '飲料和零食會賣得特別快。' }, lamp: { get t() { return fesT(); }, n: 2 } };
const BUB = '<span></span><u><i></i></u><svg viewBox="-32 -32 64 64" aria-hidden="true"><path d="M7 24Q8 8 24 7M-24 7Q-8 8-7 24M-7-24Q-8-8-24-7M24-7Q8-8 7-24"/><path d="M7 24Q8 8 24 7M-24 7Q-8 8-7 24M-7-24Q-8-8-24-7M24-7Q8-8 7-24"/></svg>', LOSTN = ['鑰匙', '零錢包', '小花髮夾'];
let D = {}, arr = [], cast = [], uid = 0, castI = 0, rolls = [], track = null, pay = null, ask = null, stamp = null, shut = 0;
const R2 = Math.random, any = a => a[R2() * a.length | 0], shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = R2() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, cash = v => '$' + Math.round(v).toLocaleString('en-US');
const has = u => S.ups.includes(u), cap = () => has('u_ladder') ? 12 : 8, name = it => KINDS[it.k][1] + ZONES[it.z][1], EV = () => EVS[S.ev] || EVS.no, MODAL = ['pay', 'ask', 'stamp', 'zone', 'kid'], look = c => LOOKS[c.ci].n + nick(c);

/* ---- 存檔 ---- */
const KEEP = ['day', 'money', 'rep', 'stock', 'ups', 'served', 'solved', 'best', 'signs', 'perf', 'over', 'ev', 'fund', 'tape', 'yell', 'gold', 'over2', 'streak', 'r2seen', 'dseen', 'lots', 'sh', 'staff', 'ads', 'br', 'top', 'all', 'xseen', 'wr', 'fit', 'dc', 'ngt', 'nseen', 'pz', 'pzseen', 'web', 'eve', 'ppl', 'tops', 'inc', 'bx', 'cr'];
function save() { const o = {}; KEEP.forEach(k => o[k] = S[k]); writeSave(o); }
function newGame() { Object.assign(S, { day: 1, money: 600, rep: 2, stock: [4, 4, 4, 4, 4, 4, 0, 0], ups: [], served: 0, solved: 0, best: 0, signs: [], perf: 0, tape: 0, yell: 0, over: 0, ev: 'no', fund: 0, gold: [], over2: 0, streak: 0, r2seen: 0, dseen: 1, lots: 0, sh: [], staff: {}, ads: {}, br: [], top: 0, all: 0, xseen: 1, wr: [], fit: {}, dc: [], bx: [], ngt: 0, eve: 0, nseen: 0, pz: {}, pzseen: 0, web: { g: [] }, ppl: 0, tops: [], inc: {}, cr: {} }); joyNew(); lulu.marks = []; lulu.redraw(); save(); }

/* ---- 錢、口碑、目標 ---- */
function earn(v) { S.money += v; D.in += v; S.best = Math.max(S.best, D.in); hud(); }
function rep(v) { if (v > 0) v *= clamp((5.4 - S.rep) / 2.8, 0.2, 1.2) * (has('u_cards') ? 1.5 : 1) * lk('rep', 1); /* 越高越難升 */ S.rep = clamp(S.rep + v, 0, 5); hud(); }
/* 「一整天」的目標（g.end）打烊時才算，結果寫在打烊單上 */
function goals(end) { const two = !!S.over, got = goalGot(); goalSet().forEach((g, i) => { if (got.includes(i) || (g.end && !end) || (g.no && g.no()) || g.v() < g.n) return; got.push(i); two ? goldUI() : discs[i].on = 1; D.got && D.got.push(i); after(end ? 0.3 : 0.7, () => { Snd.light(); Snd.play('bark2', 0.6); lulu.happy = 1.6; if (S.st !== 'day') toast(`目標達成：${g.t}！招牌${two ? '變金色' : '亮'}了`, 3400); hud(i); }); }); }

/* ---- 開店 ---- */
/* 今天會來幾位客人 */
const crowd = add => clamp(Math.round(4 + Math.min(S.day, 5) + (S.rep - 2)) + (has('u_board') ? 2 : 0) + (has('u_room') ? 1 : 0) + (EV().n || 0) + hard().n, 4, (has('u_room') ? 18 : 14) + hard().n) + shelfN() + adN() + charmN() + pzN() + add;
function openShop() {
  clearShop(); D = day0(); S.shutW = 0;
  do S.kci = R2() * cast.length | 0; while (hired(S.kci) || S.kci === 7); /* 小灰鼠自己是小孩，不當家長 */ kidOf(S.kci); S.d0 = S.b0 = 0; S.clock = 0; S.len = (has('u_room') ? 172 : 150) + (hard().n + joyN()) * 8 + (shelfN() + adN() + charmN() + Math.max(0, pzN())) * 4.2; shut = 0; goals();
  const n = crowd(joyN()); D.n = n; D.plan = planDirt(n); arr = Array.from({ length: n }, (_, i) => ({ t: 1.2 + (S.len * 0.84) * i / n + (i ? rr(-2, 2) : 0), i })).concat(incPlan(planRude(n)), planKid()).sort((a, b) => a.t - b.t); joyOpen(); webOpen();
  Object.assign(P, { x: 4.56, z: 6.36, ry: Math.PI, go: null, box: null, next: null }); setTod(0.15); S.st = 'open'; ui('open'); Snd.bell(); after(0.4, () => { Snd.play('bark', 0.7); lulu.happy = 0.9; }); toast(S.day === 1 ? '開門了！第一位客人馬上來' : `第 ${S.day} 天開門！大約 ${n} 位客人`, 2600);
}
function clearShop() { incOff(); clearKid(); clearDirt(); aideHome(); S.aim = 0; tapes.forEach(q => scene.remove(q.g)); tapes = []; cast.forEach(calmDown); custs.forEach(c => { clearDrop(c); c.a.root.visible = c.a.sh.visible = false; c.el.remove(); }); custs = []; lulu.sit = 0; rolls.forEach(dropRoll); rolls = []; endTrack(); arr = []; pay = ask = stamp = null; payG.clear(); setHand(lulu, null); P.go = P.box = P.next = null; tasks.length = 0; }
const dropRoll = r => { scene.remove(r.g); r.el.remove(); };

/* ---- 客人 ---- */
const WANT = [3, 3, 2, 2.4, 1.6, 2.4, 1.9, 1.7], wantOf = z => z < 8 ? WANT[z] : CATS[S.sh[z - 8].t].wt || 0; // 每一種有多少人想買
function plan(i, rk) {
  if (rk) return { list: [rk === 'thief' ? thfPick() : rk === 'mess' ? S.stock.indexOf(Math.max(...S.stock)) : rk === 'pen' ? 5 : any(rk === 'read' ? [0, 1, 3, 4].filter(z => !blockedBy(z)) : [0, 1, 3, 5])] };
  const A_ = zs(), w = [...WANT, ...S.sh.map(s => CATS[s.t].wt || 0)].map((v, z) => v * ((z < 8 ? (EV().z || []).includes(z) : (EV().g || []).includes(S.sh[z - 8].t)) ? 2.4 : 1) * pzW(z)), kd = shelfN(), same = (a, b) => a === b || ZONES[a][0] === ZONES[b][0], used = z => list.some(q => same(q, z)), list = []; let n = 1 + (R2() < 0.62 ? 1 : 0) + (R2() < 0.22 ? 1 : 0) + (has('u_maneki') && R2() < 0.55 ? 1 : 0) + (R2() < hard().b ? 1 : 0) + (has('u_room') && R2() < 0.4 ? 1 : 0) + (kd > 3 && R2() < 0.4 ? 1 : 0) + (kd > 9 && R2() < 0.4 ? 1 : 0); n = Math.min(kd ? 5 : 4, n);
  while (n--) { let s = A_.reduce((a, z) => a + (used(z) ? 0 : w[z]), 0) * R2(), z = 0; for (z of A_) { if (used(z)) continue; s -= w[z]; if (s <= 0) break; } if (!list.includes(z)) list.push(z); } let t = null; const can = Object.keys(PROB).filter(k => PROB[k].d <= S.day), now = can.filter(k => PROB[k].d === S.day);
  if (S.day === 1) { if (i === 0) return { list: [1] }; if (i === 1 || i === 3) t = 'find'; } else if (i >= 1 && i <= now.length) t = now[i - 1]; else if (R2() < (lv() ? 0.6 : 0.5) * Math.min(1, 21 / D.n)) t = any(S.day > 2 ? [...can, 'find', 'gift'] : can); /* 挑東西的問法最多種，多問一點 */
  if (['spill', 'lost'].includes(t) && custs.some(c => c.prob && c.prob.t === t)) t = 'find'; let p = null; if (t) { const ok = A_.filter(z => z < 8 && S.stock[z] > 0), z = t === 'stamp' ? 2 : t === 'spill' ? 0 : t === 'good' ? 4 : t === 'lost' ? list[0] : any(ok.length ? ok : [1]); p = { t, z, k: R2() * 6 | 0 }; const j = list.findIndex(q => same(q, z)); if (j >= 0) list.splice(j, 1); list.unshift(z); if (list.length > (kd > 3 ? 4 : 3)) list.pop(); } return { list, p };
}
/* 找一位現在可以上門的：不在店裡、不是今天帶小孩的家長、沒有來當店員。大家都在店裡就回傳 undefined，等有人走了再來 */
function whoNext(rk) { for (let n = 0; n < cast.length; n++) { const ci = castI++ % cast.length; if (!(custs.some(c => c.ci === ci) || ci === S.kci || hired(ci) || (KD && ci === 7) || (rk && skipFan(ci)))) return ci; } }
function spawn({ i, rk, kid }) {
  if (kid) return kidCome(S.kci);   const ci = rvBack(rk) ?? whoNext(rk); if (ci === undefined) return false; const a = cast[ci], q = favor(ci, plan(i, rk), rk), dx = q.list[0] > 7 && R2() < 0.75 ? DX : 3.2, el = document.createElement('button'), c = { id: ++uid, ci, a, dx, x: dx + rr(-0.12, 0.12), z: -1.3, ry: 0, list: q.list, prob: q.p, rk, fan: !rk, hag: !rk && !chum(ci) && planHag(i), mess: rk ? 0 : (D.plan || {})[i], md: rr2(0.4, 2.2), cart: [], slot: -1, pat: 1, max: 1, t: 0, sp: 1.35, el };
  calmDown(a); a.root.visible = a.sh.visible = true; Object.assign(a, { hold: 0, holdT: 0, happy: 0, sadT: 0, wave: 0, tilt: 0, base: 'smile' }); setHand(a, null); el.className = 'bub'; el.hidden = true; el.innerHTML = BUB; el.onclick = e => { if (S.aim) return aimEl(e, c); if (c.st === 'rude') return needTape(); snd('cust', Snd.pop); tapCust(c); }; $('bubs').appendChild(el); custs.push(c); c.fan && chum(ci) ? snd('regular', Snd.bell) : Snd.bell(); rvHello(c); c.path = [[dx, -0.5], [dx, 0.62]]; c.st = 'go'; c.next = () => visit(c);
}
const free = (x, z) => { const i = Math.floor((x - NV.x0) / NV.s), j = (z - NV.z0) / NV.s | 0; return i >= 0 && j >= 0 && i < NV.w && j < NV.h && !NV.g[j * NV.w + i]; };
/* 嚕嚕站得到這一點附近嗎（擺了東西以後，有些牆角進不去） */
const reach = (x, z, r) => { for (let i = -r; i <= r; i += 0.15) for (let j = -r; j <= r; j += 0.15) if (Math.hypot(i, j) <= r && free(x + i, z + j)) return true; return false; };
function spot(z, c) { for (const o of [0, 0.58, -0.58, 1.1, -1.1]) { const x = ZP[z].x + LAT[z][0] * o, q = ZP[z].z + LAT[z][1] * o; if (free(x, q) && !custs.some(p => p !== c && p.at && Math.hypot(p.at.x - x, p.at.z - q) < 0.42)) return { x, z: q }; } return ZP[z]; }
function walk(c, x, z, next) { c.at = { x, z }; c.path = path(c.x, c.z, x, z) || [[x, z]]; c.st = 'go'; c.next = next; }
function visit(c) { if (!c.list.length) return c.rk === 'cut' ? cutIn(c) : c.cart.length ? toQueue(c) : leave(c, 0); const z = c.list[0], s = spot(z, c); walk(c, s.x, s.z, () => { c.st = 'browse'; c.t = rr(1.3, 2.6); c.face = FACE[z]; }); }
function pickup(c) {
  const z = c.list[0]; if (S.stock[z] < 1 && sib(z) !== undefined && (!c.prob || c.prob.on || c.prob.z !== z)) { c.list[0] = sib(z); return visit(c); } if (c.rk === 'mess' || c.rk === 'read' || c.rk === 'thief' || (c.rk === 'pen' && S.stock[5] > 0)) return startRude(c, c.rk); if (!c.rk && squeeze(c)) return; if (c.rk && S.stock[z] < 1) { c.list = []; return visit(c); } if (c.prob && !c.prob.on) { if (c.prob.t !== 'lost' && S.stock[z] < 1) c.prob = null; else return trouble(c, c.prob); }
  if (S.stock[z] < 1) return trouble(c, { t: 'out', z, k: 0 }); if (tooDear(c, z)) return; take(c, { z, k: R2() * 6 | 0 }); }
function take(c, it) { S.stock[it.z]--; onSale(c, it.z); c.cart.push(it); c.list.shift(); const m = makeItem(it.z, it.k); m.scale.setScalar(0.8); m.position.y = -0.04; setHand(c.a, m); Snd.pop(); chipsN(); visit(c); }
function trouble(c, p) {
  c.prob = p; p.on = 1; c.warn = 0; c.st = 'prob'; c.max = c.pat = ({ out: 48, lost: 100, spill: 70 }[p.t] || 56) * (S.day === 1 ? 1 : 0.82); c.max = c.pat = c.max * (has('u_fan') ? 1.5 : 1) * (EV().w || 1) * hard().w * dear(c); c.a.base = 'sad'; quizFor(p); Snd.talk?.(c, '不好意思？');
  if (p.t === 'spill') { const pts = []; for (let n = 0; n < 400 && pts.length < 5; n++) { const x = rr(0.5, 3.6), z = rr(0.4, 2.4); if (free(x, z) && Math.hypot(x - c.x, z - c.z) > 0.5 && path(3.2, 1.4, x, z) && pts.every(q => Math.hypot(q[0] - x, q[1] - z) > 0.5)) pts.push([x, z]); } pts.forEach(([x, z], i) => { const g = new T.Group(), m = makeItem(0, i), el = document.createElement('button'); m.position.y = -0.04; g.add(m); g.scale.setScalar(1.25); scene.add(g); el.className = 'dot'; el.setAttribute('aria-label', '撿紙膠帶'); const r = { g, x, z, x0: c.x, z0: c.z, t: -i * 0.08, el }; el.onclick = () => { Snd.pop(); tapRoll(r); }; $('bubs').appendChild(el); rolls.push(r); }); Snd.roll(); }
  if (p.t === 'lost') { const F = LOST.map((l, i) => i).filter(i => LOST[i][1] < 0.05 && Math.hypot(LOST[i][0] - c.x, LOST[i][2] - c.z) > 2 && reach(LOST[i][0], LOST[i][2], 0.75)); p.i = F.length ? any(F) : 13; p.w = R2() * 3 | 0; }
}
function solved(c, more) { const p = c.prob; if (!p) return; /* 幫忙到一半被膠帶砸走了 */ c.prob = null; c.did = p.t; c.a.base = 'smile'; c.a.happy = 1.1; S.solved++; D.solved++; like(c, 2); rep(p.miss ? 0.05 : 0.09); burst(c.x, 1.1, c.z, '#ffb84a', 18); Snd.give(); lulu.happy = 0.8; toast(more || `解決了！${look(c)}很開心`, 2400); if (['find', 'gift', 'stamp', 'good'].includes(p.t)) S.stock[p.z] > 0 ? take(c, { z: p.z, k: p.k }) : trouble(c, { t: 'out', z: p.z, k: p.k }); /* 幫忙的時候最後一件可能被買走 */ else c.st = 'browse', c.t = 0.6; goals(); }
function toQueue(c) { if (!c.cart.length) return leave(c, 0); /* 空手的不用結帳 */ if (!c.hag && !c.rk && c.cart.length) { const i = freeKiosk(); if (i >= 0) return selfPay(c, i); } const s = 1 + Math.max(-1, ...custs.map(q => q === c ? -1 : q.slot)); if (s >= QUE.length) { c.st = 'browse'; c.t = 1.2; c.list = []; c.wait = 1; return; } c.wait = 0; stand(c, s); }
function stand(c, s) { c.slot = s; walk(c, QUE[s].x, QUE[s].z, () => { c.st = 'queue'; c.face = s ? HP : 0; if (c.inq) return; c.inq = 1; c.warn = 0; c.max = c.pat = (S.day === 1 ? 60 : 44) * (has('u_flower') ? 1.5 : 1) * (EV().w || 1) * hard().w * dear(c); }); }
function leave(c, ok) { if (ok) moodSet(c); noteRv(c, ok); c.a.sit = 0; c.st = 'go'; c.slot = -1; c.at = null; c.prob = null; c.el.hidden = true; c.out = 1; if (!ok) { const back = c.cart; back.forEach(i => S.stock[i.z] = Math.min(cap(), S.stock[i.z] + 1)); c.cart = []; setHand(c.a, null); c.a.base = 'sad'; chipsN(); back.forEach(i => backIn(i.z)); } const ex = S.lots && c.x > HX + 0.3 ? DX : 3.2; c.kz = -1; c.path = [...(path(c.x, c.z, ex, 0.62) || []), [ex, -0.5], [ex, -1.7]]; c.next = () => { c.a.root.visible = c.a.sh.visible = false; c.el.remove(); custs = custs.filter(q => q !== c); }; }
const behind = () => custs.filter(c => c.slot > 0 && !c.out).length, front = () => custs.find(c => c.slot === 0 && c.st === 'queue'), hot = c => c.st === 'prob' || (c.st === 'queue' && c.slot === 0 && (c.hag || !cashOn()));

/* ---- 嚕嚕去做事 ---- */
function task(f) { if (P.box) { P.next = f; toast('放好這箱就過去', 1500); } else f(); }
function goTo(x, z, cb, c) { const p = path(P.x, P.z, x, z); if (!p) return false; P.go = { path: p.length ? p : [[P.x, P.z]], cb, c }; return true; }
/* 站到 o 旁邊 r 遠的地方：圍一圈，挑走過去最近的。ok 可以再排除一些位置 */
function nearBy(f, o, r, ok) {
  const l = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = o.x + Math.sin(a) * r, z = o.z + Math.cos(a) * r; if (free(x, z) && (!ok || ok(x, z))) l.push([x, z, Math.hypot(x - f.x, z - f.z)]); }
  let b = null; for (const [x, z, d] of l.sort((a, b) => a[2] - b[2])) { if (b && d >= b.l) break; const p = path(f.x, f.z, x, z); if (!p) continue; let n = 0, u = [f.x, f.z]; for (const q of p) { n += Math.hypot(q[0] - u[0], q[1] - u[1]); u = q; } if (!b || n < b.l) b = { x, z, l: n }; } return b;
}
function beside(c, cb) {
  const b = nearBy(P, c, 0.62, (x, z) => !custs.some(q => q !== c && Math.hypot(q.x - x, q.z - z) < 0.35)), d = Math.hypot(c.x - P.x, c.z - P.z), done = () => { P.face = Math.atan2(c.x - P.x, c.z - P.z); cb(); };
  /* 隔著桌子就在旁邊，或被別的客人擋住：不用繞過去，直接講。隔著牆不行 */ if (!b || (d < 1.25 && b.l > d + 0.8 && P.x > 0 === c.x > 0)) { P.go = null; return done(); } goTo(b.x, b.z, done, c);
}
function tapCust(c) { if (darkNo()) return; if (c.slot > 0) c = front() || c; /* 點隊伍裡的誰都一樣，從第一位開始結 */ if (S.st !== 'open' || !hot(c)) return; task(() => {
  if (c.st === 'queue') return goTo(DESK.x, DESK.z, () => { P.face = Math.PI; if (c.st === 'queue' && c.slot === 0) openPay(c); }, c); const p = c.prob; if (!p) return; if (p.t === 'out') return openZone(p.z, 1); if (p.t === 'spill') return nextRoll();
  beside(c, () => { if (c.prob !== p) return; if (p.t === 'lost') { if (p.found) return giveBack(c); startTrack(c); } else openHelp(c); }); }); }
function nextRoll() { const r = rolls.slice().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (r) tapRoll(r); }
function tapRoll(r) { task(() => goTo(r.x, r.z)); }
function pickRoll(r, a = lulu) { dropRoll(r); rolls = rolls.filter(q => q !== r); Snd.pop(); a.nodT = 0.4; const c = custs.find(c => c.prob && c.prob.t === 'spill' && c.prob.on); if (!rolls.length && c) solved(c, '紙膠帶都撿回來了！'); else toast(`還有 ${rolls.length} 卷`, 1200); }
/* 掉東西：嗅嗅 */
function startTrack(c) { const p = c.prob, [x, , z] = LOST[p.i], g = lostModel(p.w); g.position.set(x, 0, z); scene.add(g); track = { c, p, g, x, z, t: 0, near: 9 }; toast(`${look(c)}的${LOSTN[p.w]}掉了，按「嗅嗅」找方向`, 3200); Snd.play('huh', 0.7, 1.2); }
function endTrack() { if (track) scene.remove(track.g); track = null; }
function sniff() { if (!track) return; S.sniffT = 2.6; Snd.sniff(); }
function foundIt() { const { c, p, x, z } = track; p.found = 1; endTrack(); burst(x, 0.3, z, '#ffb84a', 20); Snd.find(); Snd.play('bark2', 0.6); toast(`找到${LOSTN[p.w]}了！拿去還給${look(c)}`, 2600); setHand(lulu, lostModel(p.w)); beside(c, () => giveBack(c)); }
function giveBack(c) { if (!c.prob || c.prob.t !== 'lost') return; const w = LOSTN[c.prob.w]; setHand(lulu, null); solved(c, `${w}找回來了，${look(c)}鬆了一口氣`); }
/* 補貨 */
const canFill = z => Math.max(0, Math.min(5, cap() - S.stock[z], Math.floor(S.money / COST[z])));
function restock(z) { const n = canFill(z); if (!n || darkNo()) return; task(() => { few('fetch', '去倉庫拿貨', 1300); { const d = storeDoor(P, z); goTo(d.x, d.z, () => { const m = canFill(z); if (!m) return; const v = m * COST[z]; S.money -= v; D.out += v; hud(); Snd.slide(); P.box = { z, n: m }; setHand(lulu, boxModel(z)); goTo(ZP[z].x, ZP[z].z); }); } }); }
/* 架上又有貨了：等這一種的客人自己拿 */
function backIn(z) { custs.forEach(c => { if (c.st === 'prob' && c.prob.t === 'out' && c.prob.z === z && S.stock[z] > 0) { c.prob = null; c.did = 'out'; c.a.base = 'smile'; c.a.happy = 0.8; rep(0.05); take(c, { z, k: R2() * 6 | 0 }); } }) }
function deliver() { const { z, n: m } = P.box, n = Math.min(m, cap() - S.stock[z]); S.stock[z] += n; if (n < m) { const v = (m - n) * COST[z]; S.money += v; D.out -= v; hud(); } /* 放不下的退錢 */ P.box = null; P.go = null; P.face = FACE[z]; setHand(lulu, null); Snd.paper(); Snd.give(); chipsN(); few('fill', `${ZONES[z][1]}補了 ${n} ${ZONES[z][2]}`, 1800); backIn(z); const f = P.next; P.next = null; f && f(); }

/* ---- 現在最急的事 ---- */
const by = c => { if (P.go) return false; const a = c.st === 'queue' ? DESK : c; return Math.hypot(a.x - P.x, a.z - P.z) < 0.95; }; // 已經走到他旁邊了
function urgent() {
  if (darkOn() && !S.aim) return darkAct(); if (S.aim === 5) return { why: '點頭上有綠色牌子的人，嚕嚕會走過去勸他' }; const bad = rudes().sort((a, b) => badRank(a) - badRank(b))[0], hits = bad && Math.ceil(bad.hp / powOf(S.aim || 1)); if (S.aim) return { why: `點要${WAY[S.aim].v}誰。` + (bad ? `${bad.rk === 'thief' ? '小偷' : '奧客'}是${look(bad)}，` + (S.aim === 2 && bad.ear ? '他戴耳機聽不到，換一招' : `還要 ${hits} 下`) : kidOn() ? `不管小孩的是${look(KD.p)}` : S.vent ? '家長還沒進門' : '店裡沒有奧客喔') };
  const hit = why => ({ why, label: '教訓他', f: tameBtn, at: bad, now: 1 }), say_ = bad && (softOk(bad) ? '。勸他或教訓他' : '。勸不聽，教訓他'); if (bad && bad.rk === 'thief') return hit(thfWhy(bad));
  if (bad && bad.ear) return hit(`${look(bad)}戴耳機坐著不走，罵不到` + say_); if (bad && bad.rk === 'pen') return hit(`${look(bad)}一直試寫不買，膠帶很難丟中` + say_);
  if (bad) return hit(`${look(bad)}在${RUDE[bad.rk].b}` + say_);
  if (P.box) return { why: `把箱子送到${ZONES[P.box.z][1]}區`, label: '送過去', f: () => goTo(ZP[P.box.z].x, ZP[P.box.z].z), at: ZP[P.box.z] }; const wait = custs.filter(c => hot(c) && !(track && track.c === c)); if (track && !wait.some(c => c.pat / c.max < 0.45)) /* 找東西時，別人快等不下去了就先去顧 */ return { why: `找${LOSTN[track.p.w]}：按「嗅嗅」看方向，走過去`, label: '嗅嗅', f: sniff, c: track.c };
  if (kidOn()) return { why: `${look(KD.p)}的小孩在搗亂，家長不管`, label: '去處理', f: openKid, at: KD.p, c: KD.p }; if (S.vent) return { why: KD && KD.over ? '處理好了' : '下一組要進門了' };
  const own = c => (c.prob && c.prob.found ? 2 : 0) + (by(c) ? 1 : 0), l = wait.sort((a, b) => own(b) - own(a) || a.pat - b.pat), c = l[0], dn = dirtNear(); if (dn && (!c || (dn.hp < 3 && atDirt(dn) && !P.go))) return dirtAct(dn); const w = webAct(); if (w && (!c || w.half)) return w; if (!c) { const nz = P.go ? undefined : zs().find(z => Math.hypot(ZP[z].x - P.x, ZP[z].z - P.z) < 0.6 && S.stock[z] < cap() - 1 && canFill(z) > 0); if (nz !== undefined) return { why: `${ZONES[nz][1]}架上剩 ${S.stock[nz]} ${ZONES[nz][2]}`, label: '補' + ZONES[nz][1], f: () => openZone(nz) }; const z = zs().find(z => S.stock[z] < 1); if (z !== undefined) return { why: `${ZONES[z][1]}賣完了，去倉庫補貨`, label: '補' + ZONES[z][1], f: () => openZone(z), at: ZP[z] }; return { why: custs.length ? '客人在逛，現在沒事' : arr.length ? '等客人上門' : '準備打烊' }; }
  const n = look(c); if (c.st === 'queue' && cashOn()) return { why: `${n}一直殺價，收銀員請你過去`, label: by(c) ? '處理' : '去處理', f: () => tapCust(c), at: DESK, c }; if (c.st === 'queue') return { why: `${n}要結帳` + (behind() ? `，後面還有 ${behind()} 位` : ''), label: by(c) ? '結帳' : '去結帳', f: () => tapCust(c), at: DESK, c }; if (c.prob.t === 'spill' && rolls.length) return { why: `把滾掉的紙膠帶撿回來（剩 ${rolls.length} 卷）`, label: '撿膠帶', f: nextRoll, c };
  if (c.prob.found) return { why: `把${LOSTN[c.prob.w]}拿去還給${n}`, label: '拿去還', f: () => tapCust(c), at: c, c }; return { why: `${n}${probT(c.prob).n}`, label: c.prob.t === 'out' ? '去補貨' : by(c) ? '幫忙' : '去幫忙', f: () => tapCust(c), at: c, c };
}

/* ---- 幫忙：問題 ---- */
function openHelp(c) {
  const p = c.prob, n = look(c); if (p.t === 'stamp') return openStamp({ c, k: p.k, title: '示範蓋印章', demo: 1, done: q => { if (q) solved(c, '蓋得真漂亮！他決定買這顆印章'); else { p.miss = 1; c.pat -= c.max * 0.15; toast('歪掉了，再示範一次', 2000); } } });
  quiz(c);
}
function answer(i) { if (S.st !== 'ask' || !ask || ask.end) return; const q = ask.o[i], c = ask.c, b = $('askg').children[i]; if (!q || b.disabled) return; if (q.ok) { ask.end = 1; b.classList.add('yes'); Snd.pop(); after(0.35, () => { if (!ask) return; closeAsk(); if (c.prob) solved(c); }); } else { b.disabled = true; c.prob.miss = 1; c.pat -= c.max * 0.12; Snd.play('huh', 0.7); $('askm').textContent = ask.bad; lulu.tiltT = 0.8; } }
function closeAsk() { ask = null; if (S.st === 'ask') { S.st = 'open'; ui('open'); } }

/* ---- 結帳 ---- */
function openPay(c) {
  if (!c.cart.length) return leave(c, 0); /* 沒東西可以刷，開了就關不掉 */
  c.st = 'pay'; S.st = 'pay'; S.aim = 0; P.go = null; const total = c.cart.reduce((s, i) => s + PRICE[i.z], 0); payG.clear(); setHand(c.a, null); const n = c.cart.length, gap = Math.min(0.15, 0.42 / Math.max(1, n - 1));
  pay = { c, total, got: 0, stage: 'scan', t: 0, miss: 0, given: 0, items: c.cart.map((it, i) => { const o = makeItem(it.z, it.k); o.position.set(4.53 + (i - (n - 1) / 2) * gap, 0.842, 5.56 + (i % 2) * 0.03); o.scale.setScalar(0.92); payG.add(o); const el = document.createElement('button'); el.className = 'dot big'; el.setAttribute('aria-label', '刷' + name(it)); el.onclick = () => scan(i); $('bubs').appendChild(el); return { it, o, el, y: o.position.y }; }) }; const b = bagModel(); b.position.set(4.83, 0.84, 5.6); payG.add(b); pay.bag = b;
  snd('panel', Snd.paper); $('payh').textContent = `幫${look(c)}結帳`; $('rec').innerHTML = ''; ui('pay'); payUI(); }
function scan(i) { if (!pay || pay.stage !== 'scan') return; const q = i === undefined ? pay.items.find(q => !q.done) : pay.items[i]; if (!q || q.done) return; q.done = 1; q.el.remove(); q.fly = 0; q.from = q.o.position.clone(); pay.got += PRICE[q.it.z]; Snd.beep(); $('rec').insertAdjacentHTML('beforeend', `<li><span>${name(q.it)}</span><b>${cash(PRICE[q.it.z])}</b></li>`); if (pay.items.every(q => q.done)) { const T_ = pay.total, r = R2(); pay.stage = 'wait'; if (S.served === 0 && T_ < 100) pay.paid = 100; else if (r < 0.36) pay.how = 'phone'; else pay.paid = r < 0.5 ? T_ : r < 0.82 ? Math.ceil((T_ + 1) / 100) * 100 : T_ < 500 ? 500 : Math.ceil((T_ + 1) / 1000) * 1000; pay.change = (pay.paid || 0) - T_; after(0.5, () => { payNext(); }); } payUI(); }
/* 找錢沒有防呆：多找的自己賠；少找一次客人翻臉，再少找一次就變奧客 */
function coin(v) { if (!pay || pay.stage !== 'cash' || pay.given > 9000) return; pay.given += v; Snd.tick(v); payUI(); }
function coinBack() { if (!pay || pay.stage !== 'cash' || pay.given === (pay.gave || 0)) return; pay.given = pay.gave || 0; Snd.back(); payUI(); }
function handOver() {
  if (!pay || pay.stage !== 'cash' || pay.given === (pay.gave || 0)) return; const p = pay, c = p.c, d = p.given - p.change; if (d) D.bad++; else if (!p.short) D.chg++; p.stage = 'wait'; Snd.paper(); payUI(); if (d >= 0) { p.lost = d; payMsg(''); return after(0.35, paid); }
  p.miss++; p.gave = p.given; c.a.rage = 2; c.a.base = 'angry'; Snd.rude(); burst(c.x, 1.25, c.z, '#ff6a4a', 14); rep(-0.08); if (p.short) { payMsg('「又少找！你們是故意的吧！」'); return after(1.3, () => { if (pay !== p) return; dropPay(); blowUp(c, '錢一直找錯'); }); } p.short = -d; payMsg(`「少找我 ${cash(-d)} 吧？！」`); after(0.7, () => { if (pay === p) { p.stage = 'cash'; payUI(); } });
}
function paid() {
  if (!pay || pay.stage === 'end') return; const { c, total, t, miss, lost } = pay, fast = !miss && t < 7 + pay.items.length * 2.5; pay.stage = 'end'; earn(total); if (pay.lost) { D.loss += Math.min(S.money, pay.lost); S.money = Math.max(0, S.money - pay.lost); hud(); } S.served++; S.ppl = Math.max(S.ppl, ++D.served); rep(c.warn || pay.short ? 0.01 : fast ? 0.07 : 0.04); Snd.drawer(); burst(4.56, 1.0, 5.3, '#ffd36a', 14); let m = pay.lost ? `多找了 ${cash(pay.lost)}，這筆自己賠` : pay.short ? '補齊了，他還是有點不高興' : c.warn ? '他等很久了，口碑只加一點點' : fast ? '又快又準！' : '謝謝光臨！'; if (!c.a.cap) c.a.base = 'smile'; c.a.rage = 0; if (lost) { Snd.sad(); lulu.happy = 0; } { const j = joyPaid(c, fast, lost || pay.short); if (has('u_gacha')) { earn(30); m += '他還轉了一顆扭蛋 +$30' + (j ? '，' : ''); } m += j; } $('paym').textContent = ''; payUI(m);
  const st = S.served === 2 || (S.served > 2 && R2() < 0.3), p0 = pay; after(0.9, () => { if (pay !== p0) return; if (st) openStamp({ c, k: c.cart[0].k, title: `幫${look(c)}蓋集點卡`, done: q => { if (q === 2) { S.perf++; rep(0.04); } if (!q) { lulu.marks.push([KINDS[c.cart[0].k][0], rr(110, 400), rr(215, 400), rr(-0.6, 0.6)]); lulu.redraw(); Snd.play('whine', 0.5); } bye(c); } }); else bye(c); }); }
function bye(c) { pay.items.forEach(q => q.el.remove()); payG.clear(); pay = null; const b = bagModel(); b.scale.setScalar(0.85); b.position.y = -0.1; setHand(c.a, b); if (c.a.cap) { leave(c, 1); c.sp = 3; c.a.base = 'sad'; } else { c.a.happy = 1; c.a.wave = 1.4; leave(c, 1); c.hold = 1.0; } S.st = 'open'; ui('open'); goals(); }

/* ---- 店裡的時鐘 ----
   沒有人需要嚕嚕的時候走快一點，下一位客人早點來；空店更快。結帳、幫忙的時候走慢（simStep 的 run）。 */
const TICK = { quiet: 2.5, empty: 7 };
const quiet = () => !track && !rolls.length && !dirt.length && !P.box && !kidOn() && custs.length < 4 && !custs.some(c => c.role || ['queue', 'prob', 'pay', 'rude'].includes(c.st));
const tick = () => S.st !== 'open' ? 1 : !custs.length ? TICK.empty : quiet() ? TICK.quiet : 1;

/* ---- 每一步 ---- */
function simStep(dt) {
  const run = S.st === 'open' ? 1 : MODAL.includes(S.st) ? 0.35 : 0; if (!run || darkStep(dt * run)) return; if (!S.vent) S.clock += dt * run * tick(); if (pay && pay.stage !== 'end') pay.t += dt; if (pay && ['cash', 'exact', 'phone'].includes(pay.stage)) pay.c.a.give = pay.stage === 'phone' ? 2 : 1;
  if (arr.length && arr[0].t <= S.clock && custs.filter(c => !c.role).length < (touch ? 5 : 6) + Math.min(4, S.lots || 0) && spawn(arr[0]) !== false) arr.shift();
  rudeStep(dt * run); kidStep(dt * run); choreStep(dt * run); webStep(); webPack(dt * run); incStep(); const loud = noisy();
  for (const c of custs.slice()) { temper(c); moodStep(c, dt * run);
    if (c.st === 'browse') { c.t -= dt; if (c.t <= 0) c.wait ? toQueue(c) : pickup(c); } if (c.st === 'self' && (c.t -= dt * run) <= 0) { Snd.beep(); autoPaid(c); } if (c.st === 'queue') { const f = QUE.findIndex((_, s) => s < c.slot && !custs.some(q => q !== c && q.slot === s)); if (f >= 0) { if (!f) c.pat = Math.max(c.pat, c.max * 0.4); stand(c, f); } }
    if ((c.st === 'queue' || c.st === 'prob') && !(track && track.c === c && track.near < 1.2)) { const k = c.pat / c.max; c.pat -= dt * run * loud * (c.st === 'queue' && c.slot ? 0.5 : 1) * (P.go && P.go.c === c ? 0.3 : 1) * (S.st !== 'open' && ask && ask.c === c ? 0.6 : 1); if (k > 0.3 && c.pat / c.max <= 0.3 && !c.warn) { c.warn = 1; few('mad', `${look(c)}等到生氣了，再不理會變奧客`, 2600, 5); Snd.play('huh', 0.5, 0.7); } if (c.pat <= 0 && !(stamp && stamp.c === c)) blowUp(c); } }
  if (P.box && S.st === 'open' && Math.hypot(P.x - ZP[P.box.z].x, P.z - ZP[P.box.z].z) < (P.go ? 0.3 : 0.45)) deliver();
  for (const r of rolls.slice()) if (r.t >= 1 && S.st === 'open' && Math.hypot(r.x - P.x, r.z - P.z) < 0.36) pickRoll(r);
  if (track) { track.near = Math.hypot(track.x - P.x, track.z - P.z); track.t += dt; if (track.near < 0.9 && S.st === 'open') foundIt(); /* 0.9：牆角那個走到最近也有 0.85 遠 */ } if (S.st === 'open' && !S.vent && !arr.length && !custs.length && closing(dt)) { shut += dt; if (shut > 1) endDay(); }
}
