/* 打烊後的「佈置」：直接在店裡搬，不用從清單一個一個選。
   能搬的東西腳下有黃框：自己買的貨架、自助結帳機、包貨桌（S.sh）和擺飾（S.dc）。本店原本那幾座和添購的設備是固定的，搬不動。
   按住就能拖；點一下可以轉向、收起來、賣掉。放得下是綠色，放開就算搬好；放不下是紅色，會寫為什麼，換別的或按「好了」就回到原位。
   拖空的地方看別處，兩指放大縮小。每改一步都記在 AR.hist，可以一直還原到打開佈置的時候。
   能不能放的規則跟買東西時一樣（grow.js 的 badSpot、decor.js 的 knickBad），拿在手上的也一樣是 GH。
   S.bx：收起來的，{k: 0 貨架／1 擺飾, t 種類, n 架上剩幾件}。不算客人、不算魅力，隨時可以擺回去。 */
let AR = null;
const arList = () => [...S.sh.map((s, i) => ({ k: 0, i, s })), ...S.dc.map((s, i) => ({ k: 1, i, s }))];
const arBox = q => q.k ? kplaced(q.s) : placed(q.s), arMod = (k, i) => (k ? DCM : SHM)[i], arName = (k, i) => k ? KNICK[S.dc[i].t].n : shelfName(i), arK = () => GH.dec ? 1 : 0;
/* 東西多高，點的時候才點得準。量一次就記住 */
const ARH = {}, arTall = q => { const id = q.k + '-' + q.s.t; if (!ARH[id]) { let h = 0.1; arMod(q.k, q.i).traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); h = Math.max(h, o.geometry.boundingBox.max.y); }); ARH[id] = h; } return ARH[id]; };
const arRay = (x, y) => { const r = new T.Raycaster(); r.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, cam); return r.ray; };
const arHit = (r, o, h) => { const v = r.intersectBox(new T.Box3(new T.Vector3(o.x0, 0, o.z0), new T.Vector3(o.x1, h, o.z1)), new T.Vector3()); return v ? v.distanceTo(r.origin) : 0; };
/* 手指點到哪一個：先看有沒有真的碰到，沒有的話找很靠近的小東西。地毯讓給擺在上面的 */
function arPick(x, y) {
  const r = arRay(x, y); let b = null, n = 1e9; for (const q of arList()) {
    const me = GH && arK() === q.k && GH.i === q.i, rug = q.k && KNICK[q.s.t].rug; if (me) q.s = GH.s; let d = arHit(r, arBox(q), arTall(q)); if (d) d += rug ? 50 : me ? -99 : 0; else { const [u, w, back] = scr(q.s.x, 0.3, q.s.z), l = Math.hypot(u - x, w - y); if (back || l > (touch ? 34 : 18)) continue; d = 200 + l; }
    if (d < n) { n = d; b = q; }
  } return b;
}

/* ---- 開始、結束 ---- */
function arOpen(k, i) {
  const l = arList(), c = l.length ? { x: l.reduce((s, q) => s + q.s.x, 0) / l.length, z: l.reduce((s, q) => s + q.s.z, 0) / l.length } : { x: 3.2, z: 2.6 };
  martB = 0; AR = { cam: c, hist: [], dist: CAM.dist, pads: new T.Group(), dn: 0, pan: null, oy: 0 }; CAM.yaw = 0; CAM.dist = 7.2; scene.add(AR.pads); S.st = 'place'; $('place').classList.add('ar'); ui('place'); arPads(); arUI(); AR.oy = innerHeight > 480 ? $('arc').offsetHeight * 0.45 : 0; off2(); if (i !== undefined) { arSel({ k, i }); Object.assign(c, { x: GH.s.x, z: GH.s.z }); }
}
function arShut() { arKeep(1); scene.remove(AR.pads); CAM.dist = AR.dist; AR = null; $('place').classList.remove('ar'); S.st = 'night'; }
function arDone() { if (!AR) return; arShut(); nightBack(); }
function arBuy() { if (!AR) return; arShut(); martB = 1; mart = S.lots ? 'shelf' : 'knick'; nightGo('buy'); }

/* ---- 畫面 ---- */
const PADG = once(() => { const g = new T.PlaneGeometry(1, 1), m = c => new T.MeshBasicMaterial({ color: col(c), transparent: true, opacity: 0.95, depthWrite: false }); return [[g, m('#3b2720'), 0.36], [g, m('#ffc21f'), 0.24]]; });
/* 能搬的東西腳下的黃框。外面一圈深色，擴店後的黃綠格子地板上才看得出來 */
function arPads() { AR.pads.clear(); for (const q of arList()) { if (GH && arK() === q.k && GH.i === q.i) continue; const o = arBox(q); PADG().forEach(([g, mt, w], j) => { const m = new T.Mesh(g, mt); m.rotation.x = -HP; m.position.set((o.x0 + o.x1) / 2, 0.01 + j * 0.002, (o.z0 + o.z1) / 2); m.scale.set(o.x1 - o.x0 + w, o.z1 - o.z0 + w, 1); m.renderOrder = 1 + j * 0.5; AR.pads.add(m); }); } }
function arText(t, no) { $('art').textContent = t; $('art').classList.toggle('no', !!no); }
function arUI() {
  const on = !!GH, k = on && arK(), n = arList().length; $('arh').textContent = on ? arName(k, GH.i) : '佈置'; $('arz').disabled = !AR.hist.length && !(on && GH.bad); $('arbuy').hidden = on; for (const e of ['arturn', 'arbox', 'arsell']) $(e).hidden = !on; $('arb').hidden = on || !S.bx.length; sideUI();
  if (on) { $('arsellp').textContent = '+' + cash(k ? kSell(GH.s.t) : sellV(GH.i)); arText(GH.bad ? `這裡不行：${GH.bad}。換個地方，或按「還原」` : k ? `按住拖到新的位置${S.lots ? '，買下的地都能擺' : ''}。魅力 +${KNICK[GH.s.t].c}` : `按住拖到新的位置。箭頭那一面是${CATS[GH.s.t].pack ? '包貨的人' : '客人'}站的地方`, GH.bad); }
  else { arText(n ? '有黃框的都能搬：按住就能拖，點一下可以轉向或收起來。拖空的地方看別處' : S.bx.length ? '東西都收起來了，點下面的擺回去' : '店裡還沒有能搬的東西，先按「買新的」'); $('arb').innerHTML = S.bx.map((q, j) => `<button data-j="${j}"><img src="${q.k ? knickIcon(q.t) : shelfIcon(q.t)}" alt=""><span>擺出${(q.k ? KNICK : CATS)[q.t].n}</span></button>`).join(''); }
}
/* 拖的時候每動一格就會叫（moveGhost、moveKnick） */
const arSay = why => { arText(why ? `這裡不行：${why}` : S.lots ? '綠色就放得下。拖到畫面邊邊會往旁邊移' : '綠色就放得下', why); $('arz').disabled = !why && !AR.hist.length; };

/* ---- 選、拖、放 ---- */
function arSel(q) {
  arKeep(1); if (q) { const s = { ...(q.k ? S.dc : S.sh)[q.i] }; q.k ? knickGhost(s, q.i) : shelfGhost(s, q.i); GH.cam = AR.cam; GH.bad = ''; GH.mat.forEach(m => m.material.color.copy(col('#4fb06a'))); }
  arPads(); arUI();
}
/* 放得下就真的搬過去。end：換別的、結束的時候，放不下的回到原位；hush：已經有別的聲音了，不用再放「放好」 */
function arKeep(end, hush) {
  if (!GH) return; const k = arK(), i = GH.i, l = k ? S.dc : S.sh, s = GH.s, o = l[i], same = Math.abs(o.x - s.x) + Math.abs(o.z - s.z) < 0.002 && o.r === s.r;
  if (!GH.bad && !same) { arSnap(); l[i] = { t: s.t, x: +s.x.toFixed(3), z: +s.z.toFixed(3), r: s.r }; arFix(); if (!hush) snd('place', () => Snd.knock()); }
  if (!end) return arUI(); scene.remove(GH.g); arMod(k, i).visible = true; if (GH.bad) toast('放不下，先擺回原位', 1800); GH = null;
}
/* 店裡重新算一次：哪裡能走、客人站哪裡 */
function arFix() { applyUps(); if (GH) arMod(arK(), GH.i).visible = false; arPads(); save(); }
function arTurn() {
  if (!GH) return; const { x, z } = GH.s; snd('turn', Snd.pop); GH.s.r = (GH.s.r + 1) % 4; moveGhost(x, z);
  /* 轉過去剛好卡到：在旁邊找一個放得下的 */
  if (GH.bad) { const d = GH.dec ? 0.125 : 0.25, l = []; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) l.push([a * d, b * d]); l.sort((p, q) => Math.hypot(...p) - Math.hypot(...q)); if (!l.some(([a, b]) => { moveGhost(x + a, z + b); return !GH.bad; })) moveGhost(x, z); } arKeep(0, 1);
}

/* ---- 收起來、賣掉、擺回去、還原 ---- */
const arState = () => JSON.stringify({ sh: S.sh, dc: S.dc, bx: S.bx, stock: S.stock, pb: S.pb, money: S.money, b0: S.b0, pack: S.staff.pack || 0 }), arSnap = () => { AR.hist.push(arState()); if (AR.hist.length > 60) AR.hist.shift(); };
function arOff(sell) {
  if (!GH) return; const k = arK(), i = GH.i, t = GH.s.t, n = arName(k, i), v = sell ? k ? kSell(t) : sellV(i) : 0; arKeep(1); arSnap();
  if (k) S.dc.splice(i, 1); else { S.sh.splice(i, 1); const [q] = S.stock.splice(8 + i, 1); S.pb.splice(8 + i, 1); if (CATS[t].pack) S.staff.pack = 0; if (!sell) S.bx.push({ k, t, n: q }); } if (k && !sell) S.bx.push({ k, t }); S.money += v; S.b0 -= v; arFix(); arUI();
  if (sell) Snd.drawer(); else Snd.paper(); toast((sell ? `${n}賣掉了，拿回 ${cash(v)}` : `${n}收起來了`) + (k ? `，魅力 −${KNICK[t].c}` : CATS[t].pack ? '，網路商店先休息' : CATS[t].kiosk ? '' : '，每天少一位客人'), 2600);
}
function arTake(j) {
  const q = S.bx[j]; if (!q) return; const at = q.k ? findKnick(q.t) : findSpot(q.t); if (!at) { Snd.play('huh', 0.6); return toast('現在擺不下，先挪出一點空位', 2400); } arSnap(); S.bx.splice(j, 1); const o = { t: q.t, x: at.x, z: at.z, r: at.r }, l = q.k ? S.dc : S.sh; l.push(o); if (!q.k) { S.stock.push(q.n || 0); S.pb.push(0); } arFix(); if (!q.k && CATS[q.t].pack) webStart(); snd('place', () => Snd.find()); arSel({ k: q.k, i: l.length - 1 }); Object.assign(AR.cam, { x: o.x, z: o.z });
}
function arUndo() {
  if (!AR) return; if (GH && GH.bad) { Snd.back(); return arSel(); } if (!AR.hist.length) return; arKeep(1); const { pack, ...o } = JSON.parse(AR.hist.pop()); Object.assign(S, o); S.staff.pack = pack; arFix(); arUI(); Snd.back(); toast('還原了上一步', 1400);
}

/* ---- 手指和鍵盤（play.js 的 controls 會叫） ---- */
function arDown(x, y) { const q = arPick(x, y), p = floorAt(x, y); if (!q) { AR.pan = p && [x, y]; return; } if (!(GH && arK() === q.k && GH.i === q.i)) { snd('lift', Snd.pop); arSel(q); } AR.dn = 1; if (p) { GH.hx = GH.s.x - p.x; GH.hz = GH.s.z - p.z; } }
function arMove(x, y, mv) {
  if (AR.dn && GH) { if (mv > 6) { GH.drag = [x, y]; ghostAt(x, y); } return; } if (!AR.pan) return; const a = floorAt(...AR.pan), b = floorAt(x, y), [x0, z0, x1, z1] = kLim(); if (a && b) { AR.cam.x = clamp(AR.cam.x + a.x - b.x, x0, x1); AR.cam.z = clamp(AR.cam.z + a.z - b.z, z0, z1); sideUI(); } AR.pan = [x, y];
}
function arUp(x, y, mv) {
  const dn = AR.dn, pan = AR.pan; AR.dn = 0; AR.pan = null; if (GH) GH.drag = null; if (dn) { if (mv > 6) arKeep(); return; } if (mv > 6 || !pan) return; if (GH) { Snd.back(); return arSel(); }
  const r = arRay(x, y); if (SOL.all.some(o => (!o.up || has(o.up)) && Math.max(o.x1 - o.x0, o.z1 - o.z0) < 4 && arHit(r, o, 1))) toast('這個搬不動，有黃框的才能搬', 2000);
}
function arKey(e, k) {
  if (k) { e.preventDefault(); const dx = { a: 0.25, d: -0.25 }[k] || 0, dz = { w: 0.25, s: -0.25 }[k] || 0; if (GH) { moveGhost(GH.s.x + dx, GH.s.z + dz); arKeep(); } else { const [x0, z0, x1, z1] = kLim(); AR.cam.x = clamp(AR.cam.x + dx * 2, x0, x1); AR.cam.z = clamp(AR.cam.z + dz * 2, z0, z1); sideUI(); } }
  else if (e.code === 'KeyR' && !e.repeat) arTurn(); else if (e.code === 'KeyZ' && !e.repeat) arUndo(); else if (e.code === 'Escape') { if (GH) { Snd.back(); arSel(); } else arDone(); }
}
