/* 網路商店：買一張包貨桌擺進新賣場就開張。晚上選三樣東西放上網，隔天訂單會一張一張進來，包好寄出去才收錢。
   嚕嚕自己走到桌子前面按三下就包好一箱；請了白兔包貨員，牠會自己去架上拿、回來包。打烊前沒包完的，客人會取消，口碑掉一點。
   一天幾張訂單（webN）：基本 5 張，加上魅力、評價、網路廣告。賣的是架上的東西，價錢跟店裡一樣，所以特價在網路上也有用。
   S.web：{ g: 上架的種類（跟訂價的 pzKey 一樣）, n: 一共寄出幾箱 }。
   當天的事放在 D：op 還沒進來的訂單時間、oq 等著包的訂單、ow 寄出幾張、oi 收入、ox 被取消幾張。
   一張訂單：{ k: 種類, n: 幾個, i: 款式, z: 從哪一架拿的, s: 1 東西已經拿來了, p: 包到第幾下 } */
const WEBT = CATS.findIndex(c => c.pack), WEBMAX = 3, WB = { g: null, pile: [], box: null, n: 0, el: null };
const webI = () => S.vent || !S.sh ? -1 : S.sh.findIndex(s => s.t === WEBT), webOn = () => webI() >= 0, webAt = () => ZP[8 + webI()], webFace = () => FACE[8 + webI()];
const webG = () => (S.web && S.web.g || []).filter(k => zs().some(z => pzKey(z) === k)), webLeft = () => webOn() && D.oq ? D.oq.length : 0;
/* 這一種從哪一架拿：夠 n 個的裡面，剩最多的那一座 */
const webZ = (k, n) => zs().filter(z => pzKey(z) === k && S.stock[z] >= n).sort((a, b) => S.stock[b] - S.stock[a])[0];
const webW = k => { const z = zs().find(z => pzKey(z) === k); return wantOf(z) * pzW(z) * pzKeep(z); };
function webN() { if (!webOn() || !webG().length) return 0; return 5 + Math.min(5, Math.floor(charm() / 20)) + Math.max(0, Math.floor((rvAvg() - 2) * 1.5)) + (S.ads.web > 0 ? 6 : 0); }
/* 照現在上架的東西，網路上一天大約賺多少（進貨的錢已經扣掉） */
function webEst() { const g = webG(), w = g.map(webW), s = w.reduce((a, b) => a + b, 0) || 1; return webN() * 1.25 * g.reduce((a, k, i) => { const z = zs().find(z => pzKey(z) === k); return a + w[i] / s * (PRICE[z] - COST[z]); }, 0); }

/* ---- 白天 ---- */
function webOpen() { const n = webN(); D.oq = []; D.op = Array.from({ length: n }, (_, i) => S.len * (0.05 + 0.75 * (i + R2() * 0.6) / n)); WB.n = 0; webPile(); const h = crewOf('pack'); if (h) h.ord = null; }
function webStep() {
  if (!webOn() || !D.op) return; while (D.op.length && S.clock > D.op[0]) {
    D.op.shift(); const g = webG(), w = g.map(webW); if (!g.length) continue; let s = w.reduce((a, b) => a + b, 0) * R2(), i = 0; while (i < g.length - 1 && (s -= w[i]) > 0) i++; const o = { k: g[i], n: R2() < 0.25 ? 2 : 1, i: R2() * 6 | 0 }; D.oq.push(o); snd('order', () => { Snd.beep(); setTimeout(() => Snd.beep(), 140); });
    if (!(D.oN = (D.oN || 0) + 1, D.oN > 1)) { const z = zs().find(z => pzKey(z) === o.k); toast(`叮咚！${any(CITY)}的客人在網路上訂了 ${o.n} ${ZONES[z][2]}${goodName(o.k)}` + (S.staff.pack ? '' : '。有空去包貨桌包起來'), 3400); }
  }
}
const goodName = k => k[0] === 'g' ? CATS[+k.slice(1)].n : ZONES[+k][1];
/* 嚕嚕去包：白兔正在包的那一張不搶 */
const webMine = () => { const h = crewOf('pack'); return (D.oq || []).filter(o => !(h && S.staff.pack && h.ord === o)); }, atWeb = () => { const t = webAt(); return Math.hypot(t.x - P.x, t.z - P.z) < 0.55; };
function webAct() {
  if (!webOn()) return null; const n = webMine().length; if (!n) return null; const at = atWeb() && !P.go; if (!at && S.staff.pack && n < 4) return null; const end = !arr.length && !custs.length;
  return { why: end ? `要打烊了，還有 ${n} 張網路訂單沒包` : `網路訂單 ${n} 張等著包，包好就收錢`, label: at ? '包貨' : '去包貨', f: at ? webTap : webGo, at: webAt(), half: at && webMine().some(o => o.p) };
}
function webGo() { if (S.st !== 'open' || S.aim) return; if (atWeb() && !P.go) return webTap(); task(() => { const t = webAt(); goTo(t.x, t.z, () => { P.face = webFace(); webTap(); }); }); }
function webTap() {
  if (S.st !== 'open' || S.t < (S.pkT || 0)) return; if (P.box) return toast('先把手上這箱放好', 1500); const o = webMine().sort((a, b) => (b.p || 0) - (a.p || 0) || (webZ(b.k, b.n) !== undefined) - (webZ(a.k, a.n) !== undefined))[0]; if (!o) return; S.pkT = S.t + 0.26; P.face = webFace();
  if (!o.s) { const z = webZ(o.k, o.n); if (z === undefined) return toast(`${goodName(o.k)}不夠了，先補貨才能寄`, 2200); S.stock[z] -= o.n; o.s = 1; o.z = z; chipsN(); }
  o.p = (o.p || 0) + 1; lulu.nodT = 0.3; snd('wrap', () => Snd.paper(), o.p); const t = webAt(); burst(t.x + Math.sin(webFace()) * 0.45, 0.95, t.z + Math.cos(webFace()) * 0.45, '#e8c48a', 6); if (o.p > 2) webShip(o, lulu);
}
function webShip(o, a) {
  D.oq = D.oq.filter(q => q !== o); const z = zs().find(z => pzKey(z) === o.k), v = z === undefined ? 0 : PRICE[z] * o.n, t = webAt(), f = webFace(); earn(v); D.ow = (D.ow || 0) + 1; D.oi = (D.oi || 0) + v; S.web.n = (S.web.n || 0) + 1; a.happy = 0.7; Snd.drawer(); pow({ x: t.x + Math.sin(f) * 0.4, y: 1.25, z: t.z + Math.cos(f) * 0.4 }, '寄出 +' + cash(v)); if (z !== undefined && ALBZ[z]) albGain(ALBZ[z], boon(ALBZ[z]) * o.n, t); WB.n = WB.n % 8 + 1; webPile(); goals();
}
/* 打烊：沒包完的取消 */
function webClose() { const l = D.oq || []; if (!l.length) return; for (const o of l) if (o.s && S.stock[o.z] !== undefined) S.stock[o.z] = Math.min(cap(), S.stock[o.z] + o.n); D.ox = l.length; rep(-0.03 * Math.min(5, l.length)); D.oq = []; }
const webSum = () => [...(D.ow ? [['網路訂單', `寄出 ${D.ow} 箱，收 ${cash(D.oi)}`]] : []), ...(D.ox ? [['來不及包、被取消的訂單', `${D.ox} 張`]] : [])];

/* 白兔：去架上拿 → 回桌子 → 包四下 */
function packJob(h) {
  const q = D.oq || [], T_ = webAt(), i = webI(); if (h.ord && !q.includes(h.ord)) { h.ord = null; setHand(h.a, null); }
  if (!h.ord) { const near = atWeb() && !P.go; h.ord = q.find(o => !(near && o.p) && (o.s || webZ(o.k, o.n) !== undefined)) || null; if (!h.ord) return goHome(h); }
  const o = h.ord; if (!o.s) { const z = webZ(o.k, o.n); if (z === undefined) { h.ord = null; return; } const s = aideShelf(z); return h.go(s[0], s[1], () => { h.face = FACE[z]; h.t = 0.4; if (h.ord !== o || o.s || !D.oq.includes(o)) return; if (S.stock[z] < o.n) { h.ord = null; return; } S.stock[z] -= o.n; o.s = 1; o.z = z; chipsN(); const m = makeItem(z, o.i); m.scale.setScalar(0.8); m.position.y = -0.04; setHand(h.a, m); }); }
  if (Math.hypot(h.x - T_.x, h.z - T_.z) > 0.3) return h.go(T_.x, T_.z, () => { h.face = FACE[8 + i]; h.t = 0.3; });
  h.face = FACE[8 + i]; if (h.a.holdT) setHand(h.a, null); o.p = (o.p || 0) + 1; h.t = 0.55; h.a.nodT = 0.3; if (Math.hypot(P.x - h.x, P.z - h.z) < 4) Snd.paper(); if (o.p > 3) { h.ord = null; webShip(o, h.a); }
}

/* ---- 桌上的箱子、桌子上方的牌子 ---- */
function parcel(k) { const b = new Batch(), c = col(['#c39a66', '#b98a56', '#cda878'][k % 3]); b.box(0, 0, 0, 0.19, 0.13, 0.16, c, { r: 0.005 }); b.box(0, 0.13, 0, 0.032, 0.0015, 0.162, col('#efe3c4'), { r: 0 }); b.quad(0.05, 0.075, 0.0815, 0.06, 0.06, A.mini[k % 6]); return solo(b, MAT.itemP); }
function webPile() {
  if (!WB.g) { WB.g = new T.Group(); for (let i = 0; i < 8; i++) { const m = parcel(i); m.position.set(0.32 + (i % 2) * 0.205, 0.765 + (i >> 1 & 1) * 0.133, i > 3 ? 0.1 : -0.1); m.rotation.y = (i * 7 % 5 - 2) * 0.05; WB.g.add(m); WB.pile.push(m); } WB.box = parcel(1); WB.box.position.set(-0.12, 0.765, 0.12); WB.g.add(WB.box); scene.add(WB.g); }
  WB.pile.forEach((m, i) => m.visible = i < WB.n);
}
function webPost(show) {
  const i = webI(), on = i >= 0 && !!SHM[i]; if (on && !WB.g) webPile(); if (WB.g) WB.g.visible = on && SHM[i].visible; if (on) { WB.g.position.copy(SHM[i].position); WB.g.rotation.y = SHM[i].rotation.y; const p = (D && D.oq || []).reduce((m, o) => Math.max(m, o.p || 0), 0); WB.box.visible = p > 0; WB.box.scale.set(1, 0.4 + 0.2 * Math.min(3, p), 1); }
  if (!WB.el) { const b = WB.el = document.createElement('button'); b.className = 'chip'; b.id = 'webq'; b.innerHTML = '<span>網路訂單</span><b></b>'; b.hidden = true; b.on = false; b.onclick = () => { b.blur(); Snd.pop(); webGo(); }; $('zones').appendChild(b); }
  const n = on ? webLeft() : 0; if (WB.el.n !== n) { WB.el.n = n; WB.el.lastChild.textContent = n; } const p = on && SHM[i].position, [x, y, b] = on ? scr(p.x, 1.35, p.z) : [0, 0, 1]; place(WB.el, !!(show && n && !S.aim && !b), x, y);
}

/* ---- 晚上：擴店裡的「網店」 ---- */
function webTidy() { S.pz = S.pz || {}; S.web = S.web || {}; if (!Array.isArray(S.web.g)) S.web.g = []; }
/* 剛開張：先幫你上架最貴的三樣 */
function webStart() { webTidy(); if (!S.web.g.length) S.web.g = pzKinds().sort((a, b) => PRICE[b] - PRICE[a]).slice(0, WEBMAX).map(pzKey); }
function webPick(k) { webTidy(); const g = S.web.g = webG(), i = g.indexOf(k); if (i >= 0) g.splice(i, 1); else if (g.length < WEBMAX) g.push(k); else { Snd.play('huh', 0.5); return toast(`一次最多上架 ${WEBMAX} 樣，先拿下來一樣`, 2200); } i >= 0 ? Snd.back() : Snd.stamp(1); const t = $('plist').scrollTop; drawPrep(); $('plist').scrollTop = t; save(); }
function webList(li, btn) {
  const c = CATS[WEBT]; if (!S.lots) return `<li class="hd">先買下隔壁的地，才有地方擺包貨桌</li>` + li(shelfIcon(WEBT), '開網路商店', c.t, `<em>${cash(c.p)}</em>`, ' lock');
  if (!webOn()) return li(shelfIcon(WEBT), '開網路商店', '擺一張包貨桌就開張。網友下單，包好寄出去就收錢', boxN(0, WEBT) ? '<em>到「佈置」擺回去</em>' : '<button class="btn sm" data-g="mart" data-v="shelf">去買包貨桌</button>');
  const g = webG(), n = webN(), e = webEst(), q = e < 300 ? 10 : 50; return `<li class="hd">${g.length ? `明天大約 ${n} 張訂單，大約賺 ${cash(Math.round(e / q) * q)}` : '還沒有東西上架，不會有訂單'}</li><li class="wide"><div class="mine cl">${pzKinds().sort((a, b) => PRICE[b] - PRICE[a]).map(z => { const k = pzKey(z), on = g.includes(k); return `<button data-g="web" data-v="${k}" class="${on ? 'on' : ''}" aria-pressed="${on}"><img src="${icons[z + '-' + (z + S.day) % 6]}" alt=""><span>${goodName(k)}</span><em>${on ? '上架中' : cash(PRICE[z])}</em></button>`; }).join('')}</div></li><li class="hd">最多上架 ${WEBMAX} 樣。魅力越高、評價越好，訂單越多</li>`
    + staffRow(li, 'pack') + adRow(li, btn, AD.find(a => a.web));
}
