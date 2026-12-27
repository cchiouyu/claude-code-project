/* 突發事件：小偷和停電。一天最多一件，隔一天以上才會再有，點燈節不會有；有事件的那天少一個奧客，所以不會更忙。
   小偷（第 5 天起）：挑貴的東西一件一件塞進綠色布袋，拿夠了就往門口跑。打中三下就抓到，東西全部拿回來，還有獎金；跑出門就拿不回來。
     他是奧客的一種（rk 是 'thief'），所以四招都能用，勸導沒用。偷到的東西放在 c.cart，抓到時 leave() 會自己放回架上。
   停電（第 7 天起）：全店停下來等，客人不再進門，也不會更不耐煩。去倉庫門旁邊拉總開關就好；拖太久，客人會一位一位走掉。
     有請貓熊的話，等一下他會自己去拉。
   S.inc：{ d: 上一次是第幾天, l: 上一次是哪一種, th: 小偷來過幾次, dk: 停電過幾次 }。
   當天的事放在 D：thG 抓到幾個、thN 被偷幾件、thV 值多少、dk 停過電、dkN 走掉幾位、dkV 少收多少。 */
const THF = { day: 5, gap: 3, run: 1.9 }, DKT = { day: 7, first: 15, next: 10, panda: 8, max: 60 }, SWB = { x: 0.5, y: 1.4 };
const thfMax = () => S.lots ? 5 : 4, thfPay = () => S.lots ? 800 : 300;
let INC = { k: '', t: 0 }, dark = null, swEl = null;
Object.assign(RUDE, { thief: { b: '偷東西', t: 999, q: 1 } }); Object.assign(GLT, { thief: 2.8, dark: 2.8 }); Object.assign(GLN, { thief: '有小偷！', dark: '停電了！' });
SCOLD.thief = ['把東西放下！', '小偷，站住！', '那個還沒結帳！', '袋子打開給我看！'];
RVT.dark = ['逛到一半停電，什麼都看不到，我就先走了。', '停電了。我站在黑黑的店裡，分不清哪個是印章、哪個是店長。', '燈暗了好久都沒有亮，我摸著牆壁走出來的。'];

/* ---- 今天會不會有事 ---- */
/* 第一次遇到的，早上先說一聲 */
const incDue = () => { const i = S.inc || {}; return S.ev === 'lamp' || S.day - (i.d || 0) < 2 ? '' : S.day >= THF.day && !i.th ? 'thief' : S.day >= DKT.day && !i.dk ? 'dark' : ''; };
const incNews = () => ({ thief: '聽說附近有小偷。看到有人把東西塞進綠色布袋，就按「教訓客人」，小偷勸不聽。跑出門就追不回來了。', dark: '附近在修電線，今天可能會停電。停電的時候，去倉庫門旁邊拉總開關。' }[incDue()] || '');
function incToday() { const d = incDue(); if (d || S.day < THF.day || S.ev === 'lamp' || S.day - (S.inc.d || 0) < 2 || R2() > 0.4) return d; return S.day >= DKT.day && R2() < (S.inc.l === 'thief' ? 0.65 : 0.35) ? 'dark' : 'thief'; }
/* 開店時決定。l 是今天的奧客，有事件就少來一個 */
function incPlan(l) { if (S.day >= DKT.day - 1) swBox(); INC = { k: incToday(), t: S.len * rr2(0.3, 0.55) }; if (INC.k) { const i = l.map(o => o.rk !== 'read').lastIndexOf(true); if (i >= 0) l.splice(i, 1); } return l; }
const incSeen = k => { const i = S.inc, n = k === 'thief' ? 'th' : 'dk'; S.inc = { ...i, d: S.day, l: k, [n]: (i[n] || 0) + 1 }; INC.k = ''; return S.inc[n]; };
/* 時間到了，等店裡沒有別的麻煩才開始。快打烊了還沒機會，今天就算了 */
function incStep() {
  if (!INC.k || S.vent || S.st !== 'open' || S.clock < INC.t) return; if (S.clock > S.len * 0.82) { INC.k = ''; return; } if (rudes().length || kidOn() || custs.some(c => c.rk)) return;
  if (INC.k === 'thief') { if (thfPick() !== undefined && spawn({ i: 99, rk: 'thief' }) !== false) incSeen('thief'); }
  else if (staying().length > 1 && !P.box && !track && !rolls.length && !S.aim && !press && !gl) startDark();
}
function incOff() { INC = { k: '', t: 0 }; dark = null; if (swEl) place(swEl, false); }
/* 先用嚕嚕的眼睛看過去，把該知道的寫在上面；正在忙、切不過去就寫在下面。看過兩次以後就不用看那麼久 */
function incTell(c, k, p, n) { if (!glance(c, k, p, n < 3 ? 5.5 : 2.8)) toast(p.join(''), 6500); }
/* 有小偷的時候先處理小偷，再來是會吵的奧客，最後是安靜的 */
const badRank = c => c.rk === 'thief' ? -1 : +!!RUDE[c.rk].q;

/* ================= 小偷 ================= */
/* 挑一種貴的、架上還有兩件以上的 */
const thfPick = () => any(zs().filter(z => S.stock[z] > 1).sort((a, b) => PRICE[b] - PRICE[a]).slice(0, 3)), thfSum = c => c.cart.reduce((s, i) => s + PRICE[i.z], 0);
function sackModel() { const b = new Batch(), g = col('#4f8a5b'), w = col('#f3ecd8'); b.ball(0, -0.02, 0, 0.115, 0.115, 0.1, g, { seg: 18, n: 12 }); b.lathe(0, 0.075, 0, [[0.045, 0], [0.03, 0.03], [0.055, 0.075], [0, 0.07]], g, { seg: 14 }); b.lathe(0, 0.094, 0, [[0.036, 0], [0.036, 0.018]], w, { seg: 14, cap: 0 }); for (let i = 0; i < 7; i++) { const a = i * 2.4, h = -0.07 + i * 0.018, r = Math.sqrt(Math.max(0, 1 - (h / 0.115) ** 2)); b.ball(Math.sin(a) * 0.112 * r, h - 0.02, Math.cos(a) * 0.098 * r, 0.018, 0.018, 0.018, w, { seg: 8, n: 6 }); } return solo(b, MAT.itemP); }
function startThief(c) {
  const z = c.list[0], m = Math.min(thfMax(), S.stock[z] - 1); if (m < 1) { const q = thfPick(); c.list = q === undefined ? [] : [q]; return visit(c); } /* 這一架剛好被買光，換一架 */
  c.sz = z; c.nx = 1; c.bag = sackModel(); setHand(c.a, c.bag); snd('thief', () => Snd.rude()); burst(c.x, 1.25, c.z, '#ff6a4a', 14);
  incTell(c, 'thief', [`${look(c)}在偷${ZONES[c.sz][1]}。勸導沒用，直接教訓他，打中 3 下就抓到，獎金 ${cash(thfPay())}。`, `讓他跑出門，偷走的東西就拿不回來，最多 ${m} 件，值 ${cash(m * PRICE[z])}。`], S.inc.th || 1);
}
function stealOne(c) { const z = c.sz; if (S.stock[z] < 2 || c.cart.length >= thfMax()) return false; S.stock[z]--; c.cart.push({ z, k: R2() * 6 | 0 }); chipsN(); c.a.thr = 0.34; c.bag.scale.setScalar(1 + c.cart.length * 0.13); Snd.paper(); if (!glanceOn()) pow({ x: c.x, y: 1.0, z: c.z }, '偷走 ' + cash(PRICE[z])); return true; }
function thiefStep(c, dt) {
  if (c.rt > 75) return thiefOut(c); if (c.path) return; const ex = S.lots && c.x > HX + 0.3 ? DX : 3.2;
  if (c.run) { if (Math.hypot(c.x - ex, c.z - 0.62) < 0.3) return thiefOut(c); const p = path(c.x, c.z, ex, 0.62); c.path = p && p.length ? p : [[ex, 0.62]]; return; }
  if ((c.nx -= dt) > 0) return; c.nx = THF.gap; if (stealOne(c)) return; c.run = 1; snd('thiefRun', () => Snd.rude()); toast(`${look(c)}往門口跑了！快攔住他`, 3000);
}
const thfTag = c => c.run ? '要跑了 ' + cash(thfSum(c)) : c.cart.length ? '偷了 ' + cash(thfSum(c)) : '偷東西';
const thfWhy = c => (c.cart.length ? `抓小偷！${look(c)}偷了 ${c.cart.length} 件，值 ${cash(thfSum(c))}，跑出門就沒了。` : `抓小偷！${look(c)}在偷${ZONES[c.sz][1]}。`) + `還要打中 ${c.hp} 下`;
/* 抓到了。n：袋子裡有幾件（這時已經放回架上） */
function thiefGot(c, n) { const v = thfPay(); D.thG = (D.thG || 0) + 1; D.thP = (D.thP || 0) + v; snd('thiefGot', () => Snd.find()); after(0.5, () => tipIn(v, P)); toast(`抓到小偷了！${n ? `偷的 ${n} 件都放回架上，` : '什麼都沒被偷走，'}獎金 ${cash(v)}`, 4200); }
function thiefOut(c) { const n = c.cart.length, v = thfSum(c); D.thN = (D.thN || 0) + n; D.thV = (D.thV || 0) + v; c.cart = []; rep(-0.08); ditch(c); if (!rudes().some(q => q !== c)) S.aim = 0; leave(c, 0); c.sp = 2.6; c.a.base = 'smile'; setHand(c.a, c.bag); snd('thiefGone', () => Snd.sad()); lulu.tiltT = 0.8; toast(n ? `小偷跑掉了，被偷走 ${n} 件${ZONES[c.sz][1]}，值 ${cash(v)}` : '小偷跑掉了，還好什麼都沒被偷走', 4200); }

/* ================= 停電 ================= */
const darkOn = () => !!dark, staying = () => custs.filter(c => !c.out && !c.role && !c.rk && c.z > 0.4 && ['go', 'browse', 'queue', 'prob', 'self'].includes(c.st)), wantV = c => c.cart.reduce((s, i) => s + PRICE[i.z], 0) + c.list.reduce((s, z) => s + PRICE[z], 0);
/* 牆上的電箱。拉桿往上是有電 */
const swBox = once(() => { const g = new T.Group(), b = new Batch(), m = new Batch(); b.box(0, -0.24, 0.05, 0.36, 0.48, 0.1, col('#8e9896'), { r: 0.012 }); b.box(0, -0.21, 0.102, 0.31, 0.42, 0.008, col('#dfe4e0'), { r: 0.003 }); b.box(0, 0.11, 0.108, 0.22, 0.07, 0.006, col('#f3c25e'), { r: 0.002 }); b.box(0, -0.18, 0.108, 0.06, 0.25, 0.006, col('#3b3f42'), { r: 0.002 }); m.box(0, -0.025, 0.035, 0.17, 0.05, 0.07, col('#c8302a'), { r: 0.012 }); g.lv = solo(m, MAT.itemG); g.lv.position.set(0, 0.03, 0.11); g.add(solo(b, MAT.itemP), g.lv); g.position.set(SWB.x, SWB.y, RD); g.rotation.y = Math.PI; GR.b.add(g); return g; });
function startDark() {
  const l = staying(), c = l.sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0], n = incSeen('dark'), v = Math.max(10, Math.round(l.reduce((s, c) => s + wantV(c), 0) / l.length / 10) * 10); P.go = null; dark = { t: 0, s: S.t, nx: DKT.first, mx: DKT.first, n: 0, v: 0 }; D.dk = 1; swBox().lv.position.y = -0.12; snd('powerOff', () => Snd.slide());
  incTell(c, 'dark', [`收銀機不能用，客人都在等。去倉庫門旁邊拉「總開關」${has('u_helper') ? '，不去的話貓熊等一下也會去' : ''}。`, `${DKT.first} 秒後開始有客人走掉，每 ${DKT.next} 秒走一位，一位大約少收 ${cash(v)}。`], n); after((gl ? gl.len : 0) + 0.6, () => l.slice(0, 3).forEach((c, i) => after(i * 0.5, () => darkOn() && custs.includes(c) && say(c, any(['停電了？', '好暗喔…', '咦，燈呢？']), 1.8))));
}
/* 每一步。回傳 true＝還在停電，店裡的時間先停 */
function darkStep(dt) {
  if (!dark) return false; dark.t += dt; const l = staying();
  if ((dark.nx -= dt) <= 0 && l.length) { dark.nx = dark.mx = DKT.next; const c = l.sort((a, b) => a.pat / a.max - b.pat / b.max)[0], v = wantV(c); dark.n++; dark.v += v; D.dkN = (D.dkN || 0) + 1; D.dkV = (D.dkV || 0) + v; rep(-0.05); ditch(c); c.dark = 1; leave(c, 0); Snd.sad(); toast(`太暗了，${look(c)}先走了，少收 ${cash(v)}`, 2600); }
  if (dark.t > DKT.max || !staying().length) powerOn(2); return true;
}
/* k：1 貓熊拉的，2 沒人去拉，電自己來了 */
function powerOn(k = 0) {
  const d = dark; if (!d) return; dark = null; swBox().lv.position.y = 0.03; if (swEl) place(swEl, false); snd('powerOn', () => Snd.light()); if (!k) { lulu.happy = 1.3; lulu.nodT = 0.4; burst(SWB.x, SWB.y, RD - 0.2, '#ffd36a', 22); }
  custs.forEach(q => { if (q.out || q.role || q.st === 'rude') return; q.a.happy = 0.9; q.pat = Math.min(q.max, q.pat + q.max * 0.3); }); if (!d.n && k < 2) { rep(0.06); after(0.25, () => Snd.cheer()); }
  after(0.15, () => toast(['', '貓熊把總開關拉起來了，', '沒有人去拉開關，過了好久'][k] + '電來了！' + (d.n ? `走掉 ${d.n} 位客人，少收 ${cash(d.v)}` : k < 2 ? '客人都還在，大家拍手叫好' : ''), 3600));
}
const atSw = () => !P.go && Math.hypot(P.x - DOOR2.x, P.z - DOOR2.z) < 0.6, swFace = o => Math.atan2(SWB.x - o.x, RD - o.z);
function swPull() { if (!dark || S.st !== 'open') return; P.face = swFace(P); snd('switch', () => Snd.knock()); powerOn(); }
function swGo() { if (!dark || S.st !== 'open') return; if (atSw()) return swPull(); goTo(DOOR2.x, DOOR2.z, swPull); }
const darkAct = () => ({ why: `停電了！去倉庫門旁邊拉總開關。再 ${Math.max(1, Math.ceil(dark.nx))} 秒會走一位客人` + (dark.n ? `（已經走 ${dark.n} 位，少收 ${cash(dark.v)}）` : ''), label: atSw() ? '拉開關' : '去拉開關', f: swGo, at: DOOR2 });
/* 停電時不能結帳、補貨、幫忙 */
function darkNo() { if (!dark) return false; Snd.back(); toast('停電了，先去倉庫門旁邊拉總開關', 2000); return true; }
/* 貓熊：先愣一下，還沒有人去拉就自己去 */
function darkJob(h, go) { if (dark.t < DKT.panda) { h.t = 0.4; return true; } say(h, '我去開燈！', 1.6); go(DOOR2.x, DOOR2.z, () => { h.face = swFace(h); h.t = 1; if (dark) powerOn(1); }); return true; }
/* 畫面暗多少。剛停的時候閃一下 */
const darkDim = () => { if (!dark) return 0; const u = S.t - dark.s; return !calm && u > 0.16 && u < 0.34 ? 0.12 : 0.6; };
/* 「總開關」的泡泡：線是離下一位客人走掉還有多久。在畫面外就貼在邊邊 */
function incPost(l, show, w, h) {
  if (!dark || !show || S.aim) { if (swEl) { place(swEl, false); swEl.up = undefined; } return; } let e = swEl; if (!e) { e = swEl = document.createElement('button'); e.className = 'bub pay'; e.innerHTML = BUB; e.firstChild.textContent = e.tx = '總開關'; e.setAttribute('aria-label', '去拉總開關'); e.onclick = () => { e.blur(); Snd.pop(); swGo(); }; } if (!e.isConnected) $('bubs').appendChild(e);
  const k = clamp(dark.nx / dark.mx, 0, 1), [x, y, b] = scr(SWB.x, SWB.y + 0.4, RD - 0.1); e.children[1].firstChild.style.transform = `scaleX(${k.toFixed(3)})`; e.classList.toggle('low', k < 0.3); if (e.on !== true) { e.on = true; e.hidden = false; e.up = undefined; } l.push({ e, x: clamp(b ? w - x : x, 58, w - 58), y: clamp(b ? h : y, bubT, h - 120) });
}

/* ---- 打烊單 ---- */
const incSum = () => [...(D.thG ? [['抓到小偷', `獎金 ${cash(D.thP)}`]] : []), ...(D.thN ? [['被小偷偷走的', `${D.thN} 件，值 ${cash(D.thV)}`]] : []), ...(D.dk ? [['停電時走掉的客人', D.dkN ? `${D.dkN} 位，少收 ${cash(D.dkV)}` : '沒有人走']] : [])];
/* 測試用：現在就來一件。k 是 'thief' 或 'dark' */
const alarmNow = k => { INC = { k, t: 0 }; };
