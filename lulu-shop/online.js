/* 網路商店：買一張包貨桌擺進新賣場就開張。晚上選幾種東西放上網，隔天訂單會一張一張進來，包好寄出去才收錢。
   嚕嚕自己走到桌子前面按一下，進度條跑滿就包好一箱；請了白兔包貨員，牠會自己去架上拿、回來包。打烊前沒包完的，客人會取消，口碑掉一點。
   一天幾張訂單（webN）：基本 5 張，加上魅力、評價、網路廣告。賣的是架上的東西，價錢跟店裡一樣，所以特價在網路上也有用。
   能上架幾種看網店等級：開張是 1 級、3 種，一共寄出的箱數到 WEBUP 就升一級，每級多 1 種，最多 8 種。
   第 4 種開始是「順便買」：訂單的主角還是最貴的 3 種，其他每一種都有機會（webAdd）一起放進同一箱。所以上架越多一定越賺，訂單和要包的箱數不會變多。
   S.web：{ g: 上架的種類（跟訂價的 pzKey 一樣）, n: 一共寄出幾箱 }。
   當天的事放在 D：op 還沒進來的訂單時間、oq 等著包的訂單、ow 寄出幾張、oi 收入、oa 順便多買幾樣、ou 升到幾級、ox 被取消幾張。
   一張訂單：{ k: 種類, n: 幾個, x: [順便買的種類], i: 款式, z: 從哪一架拿的, s: 1 東西已經拿來了, p: 包到哪裡，0～1 } */
const WEBT = CATS.findIndex(c => c.pack), WEBL0 = 3, WEBUP = [30, 80, 160, 280, 450], WB = { g: null, pile: [], box: null, n: 0, el: null, job: null, k: 0 }; // job：嚕嚕正在包的訂單，k：響到第幾聲
const webI = () => S.vent || !S.sh ? -1 : S.sh.findIndex(s => s.t === WEBT), webOn = () => webI() >= 0, webAt = () => ZP[8 + webI()], webFace = () => FACE[8 + webI()];
const webG = () => (S.web && S.web.g || []).filter(k => zs().some(z => pzKey(z) === k)), webLeft = () => webOn() && D.oq ? D.oq.length : 0;
/* 網店幾級、可以上架幾種、再寄幾箱升級（滿級是 0） */
const webSent = () => S.web && S.web.n || 0, webLv = () => 1 + WEBUP.filter(n => webSent() >= n).length, webMax = () => WEBL0 + webLv() - 1, webNeed = () => webLv() > WEBUP.length ? 0 : WEBUP[webLv() - 1] - webSent();
/* 這一種從哪一架拿：夠 n 個的裡面，剩最多的那一座 */
const webZ = (k, n) => zs().filter(z => pzKey(z) === k && S.stock[z] >= n).sort((a, b) => S.stock[b] - S.stock[a])[0];
const webZ1 = k => zs().find(z => pzKey(z) === k), webW = k => { const z = webZ1(k); return wantOf(z) * pzW(z) * pzKeep(z); };
function webN() { if (!webOn() || !webG().length) return 0; return 5 + Math.min(5, Math.floor(charm() / 20)) + Math.max(0, Math.floor((rvAvg() - 2) * 1.5)) + (S.ads.web > 0 ? 6 : 0); }
/* 上架的由貴到便宜。前 3 種是訂單的主角，後面的是順便買；webAdd：一張訂單順便買這一種的機會，大約 10%～20% */
const webTop = () => webG().sort((a, b) => PRICE[webZ1(b)] - PRICE[webZ1(a)]), webMain = () => webTop().slice(0, WEBL0), webMore = () => webTop().slice(WEBL0), webAdd = k => Math.min(0.35, webW(k) * 0.07), webGain = k => { const z = webZ1(k); return PRICE[z] - COST[z]; };
/* 照現在上架的東西，網路上一天大約賺多少（進貨的錢已經扣掉） */
function webEst() { const g = webMain(), w = g.map(webW), s = w.reduce((a, b) => a + b, 0) || 1; return webN() * (1.25 * g.reduce((a, k, i) => a + w[i] / s * webGain(k), 0) + webMore().reduce((a, k) => a + webAdd(k) * webGain(k), 0)); }

/* ---- 白天 ---- */
function webOpen() { const n = webN(); D.oq = []; D.op = Array.from({ length: n }, (_, i) => S.len * (0.05 + 0.75 * (i + R2() * 0.6) / n)); WB.n = 0; WB.job = null; webPile(); const h = crewOf('pack'); if (h) h.ord = null; }
function webStep() {
  if (!webOn() || !D.op) return; while (D.op.length && S.clock > D.op[0]) {
    D.op.shift(); const g = webMain(), w = g.map(webW); if (!g.length) continue; let s = w.reduce((a, b) => a + b, 0) * R2(), i = 0; while (i < g.length - 1 && (s -= w[i]) > 0) i++; const o = { k: g[i], n: R2() < 0.25 ? 2 : 1, x: webMore().filter(k => R2() < webAdd(k)), i: R2() * 6 | 0 }; D.oq.push(o); snd('order', () => { Snd.beep(); setTimeout(() => Snd.beep(), 140); });
    if (!(D.oN = (D.oN || 0) + 1, D.oN > 1)) { const z = zs().find(z => pzKey(z) === o.k); few('order', `叮咚！${any(CITY)}的客人訂了 ${o.n} ${ZONES[z][2]}${goodName(o.k)}` + (S.staff.pack ? '' : '，去包貨桌包'), 3000, 5); }
  }
}
const goodName = k => k[0] === 'g' ? CATS[+k.slice(1)].n : ZONES[+k][1];
/* 嚕嚕去包：走到桌子前面按一下「包貨」，WPT 秒後進度條跑滿就寄出，沒有別的事就接著包下一張。走開就停下來，包到一半的會留著。
   白兔手上那一張排最後；只剩那一張的時候，按下去嚕嚕會接過來包 */
const WPT = 0.7, atWeb = () => { const t = webAt(); return Math.hypot(t.x - P.x, t.z - P.z) < 0.55; };
const webTaken = o => { const h = crewOf('pack'); return h && S.staff.pack && h.ord === o ? 1 : 0; }, webCan = o => o.s || webZ(o.k, o.n) !== undefined;
const webNext = () => (D.oq || []).filter(webCan).sort((a, b) => webTaken(a) - webTaken(b) || (b.p || 0) - (a.p || 0))[0];
function webAct() {
  if (!webOn()) return null; const n = webLeft(); if (!n) return null; if (WB.job) return { why: `包貨中，網路訂單還有 ${n} 張`, label: '包貨中…', f: webTap, at: webAt(), half: 1, pk: 1 };
  const at = atWeb() && !P.go, end = !arr.length && !custs.length, o = webNext(); if (!at && S.staff.pack && n < 4 && (o || !end)) return null;
  if (!o) { const k = D.oq[0].k, z = zs().filter(z => pzKey(z) === k).sort((a, b) => S.stock[b] - S.stock[a])[0]; return z === undefined ? null : { why: `網路訂單 ${n} 張，${goodName(k)}不夠，補貨才能包`, label: '補' + goodName(k), f: () => openZone(z), at: ZP[z] }; }
  return { why: end ? `要打烊了，還有 ${n} 張網路訂單沒包` : `網路訂單 ${n} 張等著包`, label: at ? '包貨' : '去包貨', f: at ? webTap : webGo, at: webAt() };
}
function webGo() { if (S.st !== 'open' || S.aim) return; if (atWeb() && !P.go) return webTap(); task(() => { const t = webAt(); goTo(t.x, t.z, webTap); }); }
function webTap() {
  if (S.st !== 'open' || WB.job) return; if (P.box) return toast('先把手上這箱放好', 1500); const o = webNext(); if (o) return webTake(o); const q = (D.oq || [])[0]; if (q) toast(`${goodName(q.k)}不夠了，先補貨才能寄`, 2200);
}
function webTake(o) {
  if (webTaken(o)) { const h = crewOf('pack'); h.ord = h.path = h.cb = null; h.t = 0.8; setHand(h.a, null); say(h, '好，換你包！', 1.4); }
  if (!o.s) { const z = webZ(o.k, o.n); S.stock[z] -= o.n; o.s = 1; o.z = z; chipsN(); } WB.job = o; WB.k = 0; P.face = webFace();
}
/* 每一步：進度條往前跑。中間分兩段，各點一次頭、響一聲，後面那聲（wrap 3）是拉膠帶封箱。
   手機跑不動的時候遊戲時間會變慢（loop 一格最多算 0.05 秒），用 S.lag 補回來，才會真的是 WPT 秒 */
function webPack(dt) {
  const o = WB.job; if (!o || S.st !== 'open') return; if (!(D.oq || []).includes(o) || !atWeb() || P.go || P.box) { WB.job = null; return; }
  o.p = Math.min(1, (o.p || 0) + dt * (S.lag || 1) / WPT); S.pkT = S.t; const k = o.p < 0.5 ? 1 : 3;
  if (k > WB.k) { WB.k = k; lulu.nodT = 0.3; P.face = webFace(); snd('wrap', () => Snd.paper(), k); const t = webAt(); burst(t.x + Math.sin(webFace()) * 0.45, 0.95, t.z + Math.cos(webFace()) * 0.45, '#e8c48a', 6); }
  if (o.p < 1) return; WB.job = null; webShip(o, lulu); const q = webNext(); if (q && !webTaken(q) && !custs.some(hot) && !rudes().length && !kidOn() && !darkOn() && !S.aim) webTake(q);
}
function webShip(o, a) {
  D.oq = D.oq.filter(q => q !== o); const z = zs().find(z => pzKey(z) === o.k), t = webAt(), f = webFace(), lv = webLv(); let v = z === undefined ? 0 : PRICE[z] * o.n;
  /* 順便買的，寄出時架上有才放進去，沒有就算了，不會卡住訂單 */
  for (const k of o.x || []) { const q = webZ(k, 1); if (q === undefined) continue; S.stock[q]--; v += PRICE[q]; D.oa = (D.oa || 0) + 1; if (ALBZ[q]) albGain(ALBZ[q], boon(ALBZ[q])); chipsN(); tipOnce('webx', `網路客人順便多買了${goodName(k)}`); }
  earn(v); D.ow = (D.ow || 0) + 1; D.oi = (D.oi || 0) + v; S.web.n = (S.web.n || 0) + 1; a.happy = 0.7; Snd.drawer(); goldPop({ x: t.x + Math.sin(f) * 0.4, z: t.z + Math.cos(f) * 0.4 }, v); if (z !== undefined && ALBZ[z]) albGain(ALBZ[z], boon(ALBZ[z]) * o.n); WB.n = WB.n % 8 + 1; webPile(); if (webLv() > lv) { D.ou = webLv(); snd('webUp', () => Snd.find()); toast(`網店 ${webLv()} 級了！今晚可以上架 ${webMax()} 種`, 3000); } goals();
}
/* 打烊：沒包完的取消 */
function webClose() { const l = D.oq || []; if (!l.length) return; for (const o of l) if (o.s && S.stock[o.z] !== undefined) S.stock[o.z] = Math.min(cap(), S.stock[o.z] + o.n); D.ox = l.length; rep(-0.03 * Math.min(5, l.length)); D.oq = []; }
const webSum = () => [...(D.ow ? [['網路訂單', `寄出 ${D.ow} 箱，收 ${cash(D.oi)}` + (D.oa ? `，順便多買 ${D.oa} 樣` : '')]] : []), ...(D.ou ? [['網店升級了', `現在可以上架 ${webMax()} 種`]] : []), ...(D.ox ? [['來不及包、被取消的訂單', `${D.ox} 張`]] : [])];

/* 白兔：去架上拿 → 回桌子 → 包四下。嚕嚕正在包的那一張不搶 */
function packJob(h) {
  const q = D.oq || [], T_ = webAt(), i = webI(); if (h.ord && !q.includes(h.ord)) { h.ord = null; setHand(h.a, null); }
  if (!h.ord) { h.ord = q.find(o => o !== WB.job && webCan(o)) || null; if (!h.ord) return goHome(h); }
  const o = h.ord; if (!o.s) { const z = webZ(o.k, o.n); if (z === undefined) { h.ord = null; return; } const s = aideShelf(z); return h.go(s[0], s[1], () => { h.face = FACE[z]; h.t = 0.4; if (h.ord !== o || o.s || !D.oq.includes(o)) return; if (S.stock[z] < o.n) { h.ord = null; return; } S.stock[z] -= o.n; o.s = 1; o.z = z; chipsN(); const m = makeItem(z, o.i); m.scale.setScalar(0.8); m.position.y = -0.04; setHand(h.a, m); }); }
  if (Math.hypot(h.x - T_.x, h.z - T_.z) > 0.3) return h.go(T_.x, T_.z, () => { h.face = FACE[8 + i]; h.t = 0.3; });
  h.face = FACE[8 + i]; if (h.a.holdT) setHand(h.a, null); o.p = (o.p || 0) + 0.25; h.t = 0.3; h.a.nodT = 0.3; if (Math.hypot(P.x - h.x, P.z - h.z) < 4) Snd.paper(); if (o.p > 0.99) { h.ord = null; webShip(o, h.a); }
}

/* ---- 桌上的箱子、桌子上方的牌子 ---- */
function parcel(k) { const b = new Batch(), c = col(['#c39a66', '#b98a56', '#cda878'][k % 3]); b.box(0, 0, 0, 0.19, 0.13, 0.16, c, { r: 0.005 }); b.box(0, 0.13, 0, 0.032, 0.0015, 0.162, col('#efe3c4'), { r: 0 }); b.quad(0.05, 0.075, 0.0815, 0.06, 0.06, A.mini[k % 6]); return solo(b, MAT.itemP); }
function webPile() {
  if (!WB.g) { WB.g = new T.Group(); for (let i = 0; i < 8; i++) { const m = parcel(i); m.position.set(0.32 + (i % 2) * 0.205, 0.765 + (i >> 1 & 1) * 0.133, i > 3 ? 0.1 : -0.1); m.rotation.y = (i * 7 % 5 - 2) * 0.05; WB.g.add(m); WB.pile.push(m); } WB.box = parcel(1); WB.box.position.set(-0.12, 0.765, 0.12); WB.g.add(WB.box); scene.add(WB.g); }
  WB.pile.forEach((m, i) => m.visible = i < WB.n);
}
function webPost(show) {
  const i = webI(), on = i >= 0 && !!SHM[i]; if (on && !WB.g) webPile(); if (WB.g) WB.g.visible = on && SHM[i].visible; if (on) { WB.g.position.copy(SHM[i].position); WB.g.rotation.y = SHM[i].rotation.y; const p = (D && D.oq || []).reduce((m, o) => Math.max(m, o.p || 0), 0); WB.box.visible = p > 0; WB.box.scale.set(1, 0.4 + 0.6 * Math.min(1, p), 1); }
  if (!WB.el) { const b = WB.el = document.createElement('button'); b.className = 'chip'; b.id = 'webq'; b.innerHTML = '<span>網路訂單</span><b></b><u><i></i></u>'; b.hidden = true; b.on = false; b.onclick = () => { b.blur(); Snd.pop(); webGo(); }; $('zones').appendChild(b); }
  const n = on ? webLeft() : 0; if (WB.el.n !== n) { WB.el.n = n; WB.el.children[1].textContent = n; }
  /* 進度條：嚕嚕在包就跑嚕嚕的，牌子和右下的按鈕都有；白兔在包，只有牌子上有 */
  const h = crewOf('pack'), o = WB.job || (n && h && S.staff.pack && h.ord && h.ord.p ? h.ord : null), v = o ? Math.min(1, o.p || 0).toFixed(3) : 0, me = !!(WB.job && act && act.pk); WB.el.classList.toggle('pk', !!o); if (o) WB.el.lastChild.firstChild.style.transform = `scaleX(${v})`; $('act').classList.toggle('pk', me); if (me) $('act').style.setProperty('--p', v);
  const p = on && SHM[i].position, [x, y, b] = on ? scr(p.x, 1.35, p.z) : [0, 0, 1]; place(WB.el, !!(show && n && !S.aim && !b), x, y);
}

/* ---- 晚上：擴店裡的「網店」 ---- */
function webTidy() { S.pz = S.pz || {}; S.web = S.web || {}; if (!Array.isArray(S.web.g)) S.web.g = []; }
/* 剛開張：先幫你上架最貴的幾種 */
function webStart() { webTidy(); if (!S.web.g.length) S.web.g = pzKinds().sort((a, b) => PRICE[b] - PRICE[a]).slice(0, webMax()).map(pzKey); }
function webPick(k) { webTidy(); const g = S.web.g = webG(), i = g.indexOf(k); if (i >= 0) g.splice(i, 1); else if (g.length < webMax()) g.push(k); else { Snd.play('huh', 0.5); return toast(`最多上架 ${webMax()} 種，先拿下來一種`, 2200); } i >= 0 ? Snd.back() : Snd.stamp(1); const t = $('plist').scrollTop; drawPrep(); $('plist').scrollTop = t; save(); }
/* 還能再上架幾種（店裡要有那麼多種可以放） */
const webRoom = () => webOn() ? Math.max(0, Math.min(webMax(), pzKinds().length) - webG().length) : 0;
/* 網店等級：現在幾種，再寄幾箱多一種 */
function webLvUI() { const l = webLv(), a = l > 1 ? WEBUP[l - 2] : 0, n = webNeed(), s = webSent(); return `<li class="wide wlv"><b>網店 ${l} 級，可以上架 ${webMax()} 種</b>` + (n ? `<span class="bar"><u style="transform:scaleX(${((s - a) / (WEBUP[l - 1] - a)).toFixed(3)})"></u></span><small>已經寄出 ${s} 箱，再寄 ${n} 箱就能多上架 1 種</small>` : `<small>已經是最高級了，一共寄出 ${s} 箱</small>`) + '</li>'; }
function webList(li, btn) {
  const c = CATS[WEBT]; if (!S.lots) return `<li class="hd">先買下隔壁的地，才有地方擺包貨桌</li>` + li(shelfIcon(WEBT), '開網路商店', c.t, `<em>${cash(c.p)}</em>`, ' lock');
  if (!webOn()) return li(shelfIcon(WEBT), '開網路商店', '擺一張包貨桌就開張。網友下單，包好寄出去就收錢', boxN(0, WEBT) ? '<em>到「佈置」擺回去</em>' : '<button class="btn sm" data-g="mart" data-v="shelf">去買包貨桌</button>');
  const g = webG(), n = webN(), e = webEst(), q = e < 300 ? 10 : 50; return webLvUI() + `<li class="hd">${g.length ? `明天大約 ${n} 張訂單，大約賺 ${cash(Math.round(e / q) * q)}` : '還沒有東西上架，不會有訂單'}${g.length && webRoom() ? `。還能再選 ${webRoom()} 種` : ''}</li><li class="wide"><div class="mine cl">${pzKinds().sort((a, b) => PRICE[b] - PRICE[a]).map(z => { const k = pzKey(z), on = g.includes(k); return `<button data-g="web" data-v="${k}" class="${on ? 'on' : ''}" aria-pressed="${on}"><img src="${icons[z + '-' + (z + S.day) % 6]}" alt=""><span>${goodName(k)}</span><em>${on ? '上架中' : cash(PRICE[z])}</em></button>`; }).join('')}</div></li><li class="hd">上架越多種，客人越常順便多買。魅力越高、評價越好，訂單越多</li>`
    + crewRow(li, 'pack') + adRow(li, btn, AD.find(a => a.web));
}
