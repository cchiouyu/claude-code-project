/* 擴店的規則：買隔壁的地、擺貨架、請員工、打廣告，跟城裡其他文具店比誰賺得多。
   貨架是「商品區」的延伸：第 i 座貨架就是第 8+i 區，補貨、客人、泡泡都沿用原本那一套。 */
let SHM = [], crew = [], GH = null, sub = 'land';
const RP = [], SPOOL = {}, GI = {}, MAXT = t => CATS[t].pack ? 1 : CATS[t].kiosk ? 2 : 3;
const AD = [{ id: 'fly', n: '傳單', p: 400, d: 1, c: 3, t: '今天多 3 位客人' }, { id: 'news', n: '報紙廣告', p: 2500, d: 3, c: 4, t: '連續 3 天，每天多 4 位客人' }, { id: 'tv', n: '電視廣告', p: 8000, d: 5, c: 6, t: '連續 5 天，每天多 6 位客人' }, { id: 'web', n: '網路廣告', p: 3000, d: 3, c: 0, web: 1, t: '連續 3 天，網路訂單每天多 6 張' }];
/* 城裡的文具店（都是虛構的）：一天最多收進多少 */
const RIV = [['河馬紙行', 900], ['刺蝟文具', 1100], ['水獺筆店', 1350], ['企鵝卡片屋', 1650], ['長頸鹿書局', 2000], ['浣熊雜貨', 2450], ['樹懶文具', 3000], ['羊駝紙品', 3650], ['海豹貼紙店', 4450], ['犀牛文具', 5450], ['孔雀禮品', 6650], ['袋鼠書包行', 8100], ['獵豹文具', 9900], ['無尾熊畫材', 12100], ['鯨魚文具城', 14800], ['老鷹量販', 18100], ['大象文具百貨', 22100], ['獅子文具總店', 27000], ['恐龍文具大樓', 33000]];
const CITY = ['基隆', '台北', '新北', '桃園', '新竹市', '新竹縣', '苗栗', '台中', '彰化', '南投', '雲林', '嘉義市', '嘉義縣', '台南', '高雄', '屏東', '宜蘭', '花蓮', '台東', '澎湖', '金門', '連江'];
const brP = () => Math.round(60000 * Math.pow(1.06, S.br.length) / 1000) * 1000, BRV = 2500, ranking = () => RIV.filter(r => r[1] >= S.best).length + 1, adN = () => AD.reduce((s, a) => s + ((S.ads || {})[a.id] > 0 ? a.c : 0), 0), shelfN = () => S.sh.filter(s => !CATS[s.t].kiosk).length, PAID = ['cash', 'clean', 'stock', 'pack'], wages = () => PAID.reduce((s, k) => s + (S.staff[k] ? CREW[k].w : 0), 0);

/* ================= 貨架變成商品區 ================= */
const placed = s => { const a = s.r * HP, sn = Math.round(Math.sin(a)), cs = Math.round(Math.cos(a)), c = CATS[s.t], w = sn ? c.d : c.w, d = sn ? c.w : c.d; return { a, sn, cs, x0: s.x - w / 2, x1: s.x + w / 2, z0: s.z - d / 2, z1: s.z + d / 2, sx: s.x + sn * (c.d / 2 + 0.4), sz: s.z + cs * (c.d / 2 + 0.4) }; };
function shelfName(i) { const t = S.sh[i].t, l = S.sh.filter(s => s.t === t); return CATS[t].n + (l.length > 1 ? ' ' + (l.indexOf(S.sh[i]) + 1) : ''); }
function applyShelves() {
  if (!S.sh) S.sh = []; const n0 = 8, used = {}; for (const a of [ZONES, ZP, PRICE, COST, FACE, LAT, USE]) a.length = n0; SHM.forEach(m => scene.remove(m)); SHM = [];
  S.sh.forEach((s, i) => {
    const c = CATS[s.t], q = placed(s), z = n0 + i, k = used[s.t] = (used[s.t] || 0) + 1, l = SPOOL[s.t] = SPOOL[s.t] || [], key = [s.x, s.z, s.r, S.lots] + ''; let m = l[k - 1]; if (!m) m = l[k - 1] = shelfModel(s.t); if (m.key !== key) { m.key = key; lightShelf(m, s.t, s.x, s.z); } m.position.set(s.x, 0, s.z); m.rotation.y = q.a; scene.add(m); SHM.push(m);
    ZONES[z] = ['g' + s.t, shelfName(i), c.u || '']; ZP[z] = { x: q.sx, z: q.sz }; PRICE[z] = c.sell || 0; COST[z] = c.cost || 0; FACE[z] = q.a + Math.PI; LAT[z] = [q.cs, -q.sn]; USE[z] = c.use || ''; SOL.push({ x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1 }); if (!c.kiosk) { goodIcons(s.t); for (let k = 0; k < 6; k++) icons[z + '-' + k] = GI[s.t][k]; }
  }); while (S.stock.length > n0 + S.sh.length) S.stock.pop(); while (S.stock.length < n0 + S.sh.length) S.stock.push(0);
  for (let i = rings.length - 1; i >= 0; i--) if (rings[i].z > 7) { scene.remove(rings[i]); rings.splice(i, 1); } S.sh.forEach((s, i) => { if (CATS[s.t].kiosk) return; const z = n0 + i, nm = ZONES[z][1]; if (!RP[i] || RP[i].nm !== nm) { RP[i] = zoneRing(z); RP[i].nm = nm; } const m = RP[i]; m.position.set(ZP[z].x, 0.008, ZP[z].z); m.n = -1; ringNum(m, S.stock[z]); scene.add(m); rings.push(m); });
  while (chips.length > n0 + S.sh.length) chips.pop().remove(); for (let z = n0; z < n0 + S.sh.length; z++) { if (!chips[z]) mkChip(z); chips[z].firstChild.textContent = ZONES[z][1]; chips[z].n = -1; }
  BASE.p.length = BASE.c.length = n0; S.sh.forEach(s => { BASE.p.push(CATS[s.t].sell || 0); BASE.c.push(CATS[s.t].cost || 0); }); reprice();
}
function goodIcons(t) { if (GI[t]) return; const D = [[0.68, 0.12, 0.3, 0.08], [0.72, 0.105, 0.25, 0.05], [0.7, 0.1, 0.3, 0.08], [0.6, 0.05, 0.3, 0.25], [0.72, 0.105, 0.35, 0.06], [0.82, 0.12, 0.3, 0.06], [1.15, 0.2, 0.4, 0.05], [0.85, 0.12, 0.35, 0.08], [0.72, 0.1, 0.45, 0.15], [0.66, 0.1, 0.25, 0.05]][t]; GI[t] = [0, 1, 2, 3, 4, 5].map(k => shoot(makeGood(t, k), 132, 132, ...D)); size(); }
/* 評價裡的商品照片：擴店的商品記成 g種類-款式，貨架賣掉了也還看得到 */
const goodPic = z => { if (z[0] !== 'g') return icons[z]; const [t, k] = z.slice(1).split('-'); goodIcons(+t); return GI[t][k]; };
function shelfIcon(t) { const id = 'sh' + t; if (!icons[id]) { icons[id] = shoot(shelfModel(t), 160, 160, [5.9, 5.0, 5.0, 5.4, 5.0, 5.4, 5.8, 5.2, 5.0, 5.0, 4.2, 4.6][t], [0.95, 0.76, 0.74, 0.88, 0.8, 0.86, 0.9, 0.82, 0.76, 0.62, 0.76, 0.66][t], 0.45, 0.22); size(); } return icons[id]; }
/* 同一種商品有兩座架子：這座賣完了，換另一座 */
const sib = z => z < 8 ? undefined : zs().find(q => q > 7 && q !== z && S.stock[q] > 0 && S.sh[q - 8].t === S.sh[z - 8].t);

/* ================= 擺放 ================= */
const CLEAR = [[HX, 3.6, 7.5, 7.0], [DX - 0.75, 0, DX + 0.75, 1.15]]; // 門口和走道不能擋
const cross = (a, b, m = 0) => a.x0 < b.x1 - m && a.x1 > b.x0 + m && a.z0 < b.z1 - m && a.z1 > b.z0 + m;
/* 能不能放：回傳不能放的理由，沒問題就回傳空字串 */
function badSpot(s, skip) {
  const q = placed(s); for (const x of [q.x0 - 0.02, (q.x0 + q.x1) / 2, q.x1 + 0.02]) for (const z of [q.z0 - 0.02, (q.z0 + q.z1) / 2, q.z1 + 0.02]) if (!onLot(x, z)) return '超出店面了'; for (const b of hallSolids(S.lots)) if (cross(q, b, 0.01)) return '會撞到牆或盆栽'; for (const [x0, z0, x1, z1] of CLEAR) if (cross(q, { x0, z0, x1, z1 }, 0.01)) return '會擋住門口'; const o = S.sh.filter((p, i) => i !== skip).map(placed); for (const p of o) if (cross(q, p, 0.01)) return '跟別的貨架疊在一起'; if ((S.dc || []).some(d => !KNICK[d.t].rug && cross(q, kplaced(d), 0.01))) return '跟擺著的小東西疊在一起';
  if (o.some(p => cross(facing(p), q, 0.02))) return '會擋住別座貨架前面'; const f = facing(q); if ([...o, ...hallSolids(S.lots)].some(b => cross(f, b, 0.02))) return '架子前面要留地方站';
  const w = skip === undefined ? null : placed(S.sh[skip]), rest = SOL.filter(b => !(w && b.x0 === w.x0 && b.z0 === w.z0 && b.x1 === w.x1 && b.z1 === w.z1)), at = p => ({ x: p.sx, z: p.sz }), [was, now] = navTry(rest, [{ x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1 }], [at(q), { x: DOOR3.x + 0.2, z: DOOR3.z }, { x: DX, z: 0.7 }, { x: 7.1, z: 4.4 }, ...o.map(at)]), k = now.findIndex((ok, i) => !ok && (!i || was[i]));
  return !k ? '架子前面要留地方站' : k > 3 ? '別座貨架會走不到' : k > 0 ? '會把路堵住' : '';
}
/* 貨架正面要空出來給人站的那一塊 */
const facing = p => { const e = 0.6, m = 0.08; return p.sn ? { x0: p.sn > 0 ? p.x1 : p.x0 - e, x1: p.sn > 0 ? p.x1 + e : p.x0, z0: p.z0 + m, z1: p.z1 - m } : { x0: p.x0 + m, x1: p.x1 - m, z0: p.cs > 0 ? p.z1 : p.z0 - e, z1: p.cs > 0 ? p.z1 + e : p.z0 }; };
/* 買了新的地，柱子和盆栽可能剛好在貨架的位置：把那座貨架挪開一點，回傳挪了幾座 */
function hallFix() {
  let n = 0; S.sh.forEach((s, i) => { if (!hallSolids(S.lots).some(b => cross(placed(s), b, 0.01))) return; const l = []; for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) l.push([a / 8, b / 8]); l.sort((p, q) => Math.hypot(...p) - Math.hypot(...q)); const p = l.map(([a, b]) => ({ x: s.x + a, z: s.z + b, r: s.r })).find(p => !badSpot({ t: s.t, ...p }, i)) || findSpot(s.t, i); if (p) { Object.assign(s, p); n++; applyUps(); } }); return n;
}
/* 站的地方剛好太窄的話，改站旁邊一點，店員才不會卡在兩座架子中間 */
function standFix() { for (let i = 0; i < S.sh.length; i++) { const p = ZP[8 + i]; if (free(p.x, p.z)) continue; let b = null, bd = 9; for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) { const d = Math.hypot(a, c) * 0.08; if (d < bd && free(p.x + a * 0.08, p.z + c * 0.08)) { bd = d; b = [a * 0.08, c * 0.08]; } } if (b) { p.x += b[0]; p.z += b[1]; } } }
/* 幫你先找一個放得下的位置：先靠後面的牆，再往前排 */
function findSpot(t, skip) { const X = hallX(), c = CATS[t], rows = [[RD - c.d / 2 - 0.06, 2, 0], ...(S.lots > 3 ? [[HD - c.d / 2 - 0.06, 2, 3]] : []), [5.0, 2, 0], [3.0, 2, 0], ...(S.lots > 3 ? [[9.6, 2, 3]] : [])]; for (const [z0, r, lot] of rows) { const x1 = lot ? HX + (S.lots - 3) * LW : X, z = lot || z0 > 6 ? z0 : Math.round(z0 * 4) / 4; if (z0 > 6 && !lot && S.lots > 3) continue; for (let x = HX + 1; x < x1; x += 0.25) if (!badSpot({ t, x, z, r }, skip)) return { x, z, r }; } for (let r = 0; r < 4; r++) for (let z = 0.5; z < (S.lots > 3 ? HD : RD); z += 0.5) for (let x = HX + 0.5; x < X; x += 0.25) if (!badSpot({ t, x, z, r }, skip)) return { x, z, r }; return null; }
function openPlace(t, i, at) {
  const s = i === undefined ? { t, ...(at || findSpot(t)) } : { ...S.sh[i] }; if (i !== undefined) SHM[i].visible = false; const g = new T.Group(), m = shelfModel(t); lightShelf(m, t, s.x, s.z); m.position.y = 0.03; g.add(m); const c = CATS[t], pl = (w, d, z, o) => { const q = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ transparent: true, opacity: o, depthWrite: false })); q.rotation.x = -HP; q.position.set(0, 0.012, z); q.renderOrder = 2; g.add(q); return q; }; GH = { s, i, g, mat: [pl(c.w + 0.16, c.d + 0.16, 0, 0.6), pl(0.72, 0.62, c.d / 2 + 0.42, 0.75)], cam: { x: s.x, z: s.z }, drag: null }; { const tx_ = arrT(); GH.mat[1].material.map = tx_; } scene.add(g); S.st = 'place'; $('pls').hidden = i === undefined; $('pls').textContent = i === undefined ? '' : `賣掉 +${cash(sellV(i))}`; $('plh').textContent = (i === undefined ? '擺' : '搬') + c.n; $('plgo').dataset.p = i === undefined ? c.p : ''; ui('place'); moveGhost(s.x, s.z); $('plgo').focus({ preventScroll: true });
}
const arrT = once(() => tx(cv(128, 128, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(64, 22); g.lineTo(108, 74); g.lineTo(80, 74); g.lineTo(80, 108); g.lineTo(48, 108); g.lineTo(48, 74); g.lineTo(20, 74); g.fill(); }))), sellV = i => { const s = S.sh[i], c = CATS[s.t]; return Math.round(c.p / 2) + S.stock[8 + i] * (c.cost || 0); };
/* 靠牆會吸過去，其他地方一格 25 公分 */
function moveGhost(x, z) {
  if (GH.dec) return moveKnick(x, z);
  const s = GH.s, q = placed({ ...s, x: 0, z: 0 }), hw = q.x1, hd = q.z1, X = hallX(), Z = S.lots > 3 ? HD : RD; x = clamp(Math.round(x * 4) / 4, HX + hw + 0.05, X - hw - 0.02); z = clamp(Math.round(z * 4) / 4, hd + 0.02, Z - hd); if (X - x - hw < 0.2) x = X - hw - 0.05; const row = z > RD && x < HX + Math.max(0, S.lots - 3) * LW || S.lots <= 3 ? Z : RD; if (row - z - hd < 0.2 && z < row) z = row - hd - 0.06; if (z - hd < 0.2) z = hd + 0.06; if (S.lots > 3) { const lx = HX + (S.lots - 3) * LW; if (x + hw > lx && z + hd > RD - 0.2) z = RD - hd - 0.06; }
  s.x = x; s.z = z; const why = GH.bad = badSpot(s, GH.i); GH.g.position.set(x, 0, z); GH.g.rotation.y = s.r * HP; const c = col(why ? '#e2402f' : '#4fb06a'); GH.mat.forEach(m => m.material.color.copy(c)); $('plt').textContent = why ? `這裡不行：${why}` : `綠色就能放。箭頭那一面是${CATS[s.t].pack ? '包貨的人' : '客人'}站的地方`; $('plt').classList.toggle('no', !!why); $('plgo').disabled = !!why; const p = +$('plgo').dataset.p; $('plgo').textContent = p ? `放這裡　−${cash(p)}` : '放這裡';
}
function closePlace(q) { if (!GH) return; scene.remove(GH.g); const l = GH.dec ? DCM : SHM; if (GH.i !== undefined && l[GH.i]) l[GH.i].visible = true; GH = null; S.st = 'prep'; ui('prep'); if (!q) drawPrep(); }
function turnGhost() { if (!GH) return; Snd.pop(); GH.s.r = (GH.s.r + 1) % 4; if (GH.dec) return moveKnick(GH.s.x, GH.s.z); moveGhost(GH.s.x, GH.s.z); }
function putGhost() {
  if (GH && GH.dec) return putKnick();
  if (!GH || GH.bad) return; const { s, i } = GH, c = CATS[s.t], o = { t: s.t, x: +s.x.toFixed(3), z: +s.z.toFixed(3), r: s.r }; if (i === undefined) { if (S.money < c.p) return; S.money -= c.p; S.b0 += c.p; S.sh.push(o); S.stock.push(c.kiosk ? 0 : 4); S.pb.push(0); } else S.sh[i] = o; closePlace(1); applyUps(); S.focus = { u: { at: [s.x, 0.8, s.z], id: 'shelf' }, t: 2.6 }; peek(1); snd('place', () => Snd.find()); lulu.happy = 1.4; burst(s.x, 1.2, s.z, '#ffd36a', 26); if (c.pack && i === undefined) webStart(); toast(i === undefined ? c.pack ? '網路商店開張了！先幫你上架三樣，在「網店」可以換' : c.kiosk ? `${c.n}擺好了，買完的客人會自己去結帳` : `${c.n}擺好了，每天多一位客人。先送 4 ${c.u}` : `${c.n}搬好了`, 3000); drawPrep(); save();
}
function sellGhost() { if (!GH || GH.i === undefined) return; if (GH.dec) return sellKnick(); const i = GH.i, v = sellV(i), n = CATS[S.sh[i].t].n; if (CATS[S.sh[i].t].pack) S.staff.pack = 0; closePlace(1); S.sh.splice(i, 1); S.stock.splice(8 + i, 1); S.pb.splice(8 + i, 1); S.money += v; S.b0 -= v; applyUps(); Snd.drawer(); toast(`${n}賣掉了，拿回 ${cash(v)}`, 2400); drawPrep(); save(); }
/* 拖到畫面邊緣時，鏡頭跟著移 */
function placeStep(dt) { if (!GH) return; const g = GH, d = g.drag; if (d) { const w = innerWidth, h = innerHeight, e = 0.16, ex = d[0] < w * e ? 1 : d[0] > w * (1 - e) ? -1 : 0, ez = d[1] < h * e ? 1 : d[1] > h * (1 - e) - 60 ? -1 : 0; if (ex || ez) { g.cam.x = clamp(g.cam.x + ex * dt * 3.4, g.dec ? kLim()[0] : HX, g.dec ? kLim()[2] : hallX()); g.cam.z = clamp(g.cam.z + ez * dt * 3.4, 0, S.lots > 3 ? HD : RD); ghostAt(d[0], d[1]); } } else { const k = 1 - Math.exp(-dt * 3); g.cam.x = lerp(g.cam.x, g.s.x, k); g.cam.z = lerp(g.cam.z, g.s.z, k); } }
function ghostAt(x, y) { const r = new T.Raycaster(); r.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, cam); const p = r.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3()); if (!p) return; const a = Math.round(p.x * 8) + '|' + Math.round(p.z * 8); if (a === GH.at) return; GH.at = a; const o = GH.s.x + '|' + GH.s.z; moveGhost(p.x, p.z); if (o !== GH.s.x + '|' + GH.s.z) Snd.tick && Snd.tick(10); }

/* ================= 新面孔：把原本的動物換毛色 ================= */
const MOREL = [{ id: 'cat2', n: '黑貓' }, { id: 'fox2', n: '雪狐' }, { id: 'rab2', n: '粉兔' }, { id: 'bear2', n: '奶茶熊' }, { id: 'sheep2', n: '黑綿羊' }, { id: 'tora2', n: '白虎' }];
const DYE = { cat2: ['grey', '#211e22', '#57525a'], fox2: ['fox', '#c3ccd6', '#fdfdfd'], rab2: ['white', '#e59aa4', '#fbe3e3'], bear2: ['bear', '#c19468', '#f1dcbd'], sheep2: ['sheep', '#4a4247', '#8d8086'], tora2: ['tora', '#6f7684', '#fbfaf6'], cat3: ['grey', '#d9772b', '#fbdcae'] }; // 從誰染的、深色、淺色
/* 照原本的深淺換成新顏色。衣服底下的身體（.rest）也要一起染，其他零件（臉、衣服、手上的東西）照用 */
function dye(id) {
  if (MOD[id]) return; const [s, a, b] = DYE[id], A_ = col(a), B = col(b), L = (m, i) => Math.sqrt(m.c[i * 4] * 0.3 + m.c[i * 4 + 1] * 0.59 + m.c[i * 4 + 2] * 0.11); let lo = 9, hi = 0; for (let i = 0; i < MOD[s].v; i++) { const l = L(MOD[s], i); lo = Math.min(lo, l); hi = Math.max(hi, l); }
  const paint = m => { const c = new Float32Array(m.c); for (let i = 0; i < m.v; i++) { const t = ss(0.1, 0.9, (L(m, i) - lo) / (hi - lo || 1)); c[i * 4] = lerp(A_.r, B.r, t); c[i * 4 + 1] = lerp(A_.g, B.g, t); c[i * 4 + 2] = lerp(A_.b, B.b, t); } return { ...m, c }; };
  for (const k in MOD) if (k.startsWith(s + '.')) MOD[id + k.slice(s.length)] = k === s + '.rest' ? paint(MOD[k]) : MOD[k]; MOD[id] = { ...paint(MOD[s]), kin: s }; if (id === 'cat3') { MOD[id + '.sprop'] = MOD['panda.sprop']; MOD[id].sh = 'R'; } LOOKAT[id] = LOOKAT[s];
}
/* 店變大，客人的種類也變多；第一次擴店才做 */
function moreCast() { if (!S.lots || cast.length > 8) return; for (const l of MOREL) { dye(l.id); LOOKS.push(l); const a = makeAnimal(l.id, { layers: touch ? 5 : 7 }); a.sh = blob(0.62, 0.62, 0.5); scene.add(a.sh); scene.add(a.root); a.root.scale.setScalar(1.05); a.hold = a.holdT = 0; a.root.visible = a.sh.visible = false; cast.push(a); } }

/* ================= 員工 ================= */
/* 讀進度之後：新面孔和請好的店員先準備好 */
function staffIn() { moreCast(); for (const k in S.staff) if (S.staff[k] && CREW[k]) makeCrew(k); crew.forEach(homeCrew); }
/* 制服照角色設計包：米色襯衫、卡其圍裙，手上各有自己的工具。ci 是平常當客人時的編號；橘貓是用灰虎斑貓染的，拿貓熊的掃碼槍 */
const CREW = {
  help: { n: '貓熊', id: 'panda', ci: 1, x: 2.1, z: 6.5, on: () => has('u_helper') },
  cash: { n: '橘貓收銀員', me: '橘貓', id: 'cat3', w: 600, x: 3.86, z: 6.38, d: '站在收銀機前，自動幫客人結帳。遇到殺價的會請你過去，等太久他就自己打八折', on: () => S.staff.cash },
  clean: { n: '狐狸清潔員', me: '狐狸', id: 'fox', ci: 5, w: 400, x: 7.12, z: 5.45, d: '哪裡髒了，自己跑過去拖乾淨', on: () => S.staff.clean },
  stock: { n: '灰貓補貨員', me: '灰貓', id: 'grey', ci: 4, w: 500, x: 7.12, z: 6.75, d: '架上剩兩件以下，自己去倉庫補。進貨的錢照算', on: () => S.staff.stock },
  pack: { n: '白兔包貨員', me: '白兔', id: 'white', ci: 2, w: 500, get x() { return webOn() ? webAt().x : 3.2; }, get z() { return webOn() ? webAt().z : 1.6; }, d: '網路訂單來了，自己去架上拿、包好、寄出去', on: () => S.staff.pack && webOn() } };
let aide = null; // 貓熊也在 crew 裡，牠做什麼看 helper.js
const hired = ci => { for (const k in CREW) if (CREW[k].ci === ci) return !!CREW[k].on(); return false; }, crewOf = k => crew.find(h => h.k === k), cashOn = () => !!(S.staff && S.staff.cash) && !S.vent; // 常客來上班，就不會再當客人
function makeCrew(k) { let h = crewOf(k); if (h) return h; const c = CREW[k]; if (DYE[c.id]) dye(c.id); const a = dressLulu(makeAnimal(c.id, { layers: touch ? 4 : 7, bare: 1 })); a.sh = blob(0.52, 0.52, 0.45); scene.add(a.sh); scene.add(a.root); a.root.scale.setScalar(0.84); a.hold = a.holdT = 0; a.root.visible = a.sh.visible = false; h = { k, a, aid: 1 }; crew.push(h); homeCrew(h); dress(k); return h; }
const makeAide = () => { aide = makeCrew('help'); aide.ci = 1; return aide; };
function homeCrew(h) { const c = CREW[h.k]; Object.assign(h, { x: c.x, z: c.z, ry: Math.PI, face: Math.PI, path: null, cb: null, job: null, work: null, box: null, c: null, d: null, t: 1 }); setHand(h.a, null); h.a.happy = 0; h.a.mop = 0; pokeHome(h); }
function aideHome() { crew.forEach(homeCrew); }
/* 該補哪一架：剩 top 件以下、至少補得進 min 件；有人正在搬的不算 */
const lowZ = (top = 2, min = 1) => zs().filter(z => S.stock[z] <= top && canFill(z) >= min && !(P.box && P.box.z === z) && !crew.some(h => h.job === z || (h.box && h.box.z === z))).sort((a, b) => S.stock[a] - S.stock[b])[0];
/* 兩個倉庫門，走近的那一個 */
const storeDoor = (o, z) => { const f = d => Math.hypot(d.x - o.x, d.z - o.z) + Math.hypot(d.x - ZP[z].x, d.z - ZP[z].z); return S.lots && f(DOOR3) < f(DOOR2) ? DOOR3 : DOOR2; };
function aideStep(dt) {
  const busy = S.st === 'open' || MODAL.includes(S.st); for (const h of crew) {
    const C = CREW[h.k], on = C.on() && !S.vent && !OUT.includes(S.st) && S.st !== 'day', hide = h.k === 'cash' && (S.st === 'pay' || (S.st === 'stamp' && stamp && !stamp.demo)); h.a.root.visible = h.a.sh.visible = on && !hide; if (!on) continue; let v = 0; const pc = crewPace(h);
    h.go = (x, z, f) => { h.path = path(h.x, h.z, x, z) || [[x, z]]; h.cb = f; h.face = null; }; if (h.path) { if (busy && pc) { v = (h.k === 'clean' ? 2.1 : 1.7) * pc; if (follow(h, v, dt)) { h.path = null; const f = h.cb; h.cb = null; f && f(); } } } else if (h.k === 'cash') cashJob(h, busy ? dt * pc * (S.st === 'open' ? 1 : 0.35) : 0); else if (busy && (h.t -= dt * pc) <= 0 && pc) { h.t = 0.6; if (h.k === 'help') { h.t = 0.7; aideJob(h, h.go) || goHome(h); } else h.k === 'clean' ? cleanJob(h) : h.k === 'pack' ? packJob(h) : stockJob(h); }
    h.ry = turn(h.ry, h.path ? h.want ?? h.ry : h.face ?? h.ry, 1 - Math.exp(-dt * 10)); const a = h.a; a.root.position.set(h.x, 0, h.z); a.root.rotation.y = h.ry; a.sh.position.set(h.x, 0.004, h.z); a.hold = lerp(a.hold, a.holdT, 1 - Math.exp(-dt * 9)); a.hand.rotation.y = a.mop > 0 && h.k === 'help' ? Math.sin(a.mop / 0.4 * TAU) * 0.55 : 0; probeAt(h.x, h.z, a.uP.value); animate(a, dt, v, S.t);
  }
}
const goHome = h => { const c = CREW[h.k]; if (Math.hypot(h.x - c.x, h.z - c.z) > 0.3) h.go(c.x, c.z, () => h.face = Math.PI); };
function stockJob(h) { const z = lowZ(2) ?? (S.money > 800 ? lowZ(cap() / 2, 3) : undefined); z === undefined ? goHome(h) : aideFill(h, h.go, z); }
function cleanJob(h) {
  const d = h.d && dirt.includes(h.d) ? h.d : dirt.slice().sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0]; if (!d) { h.d = null; if (h.a.holdT) setHand(h.a, null); return goHome(h); } h.d = d;
  if (Math.hypot(d.x - h.x, d.z - h.z) > 0.85) { let b = null; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = d.x + Math.sin(a) * 0.52, z = d.z + Math.cos(a) * 0.52, l = Math.hypot(x - h.x, z - h.z); if (free(x, z) && (!b || l < b.l) && path(h.x, h.z, x, z)) b = { x, z, l }; } const m = d.k === 'paper' ? broomModel() : mopModel(); setHand(h.a, m); return h.go((b || d).x, (b || d).z, () => { h.face = aim2(h, d); h.t = 0.15; }); }
  h.face = aim2(h, d); h.t = 0.55; h.a.mop = 0.4; if (!swipe(d)) return; h.a.happy = 0.7; h.d = null; pow({ x: d.x, y: 0.2, z: d.z }, '乾淨！');
}
/* 收銀員：排第一位的自動結帳。會殺價的留給玩家 */
function cashJob(h, dt) {
  h.face = Math.PI; if (h.c && (h.c.st !== 'auto' || !custs.includes(h.c))) h.c = null; if (!dt) return; if (!h.c) { const c = front(); if (!c || (P.go && P.go.c === c)) return; if (c.hag) { if (!c.hs) { c.hs = 14; Snd.play('huh', 0.5, 1.2); toast(`${CREW.cash.me}：「這位客人一直殺價，請你過來一下！」`, 3000); } c.hs = Math.max(0.01, c.hs - dt); if (c.hs > 0.02) return; c.off = 0.8; /* 等太久，收銀員就自己算便宜 */ toast(`${CREW.cash.me}說不過他，打了八折`, 2200); } h.c = c; c.st = 'auto'; c.a.rage = 0; c.a.base = 'smile'; h.t = h.t0 = 2.6 + c.cart.length * 1.1; h.n = 0; return; }
  h.t -= dt; const n = Math.floor((1 - h.t / h.t0) * (h.c.cart.length + 0.5)); if (n > h.n && n <= h.c.cart.length) { h.n = n; Snd.beep(); h.a.nodT = 0.3; } if (h.t <= 0) { const c = h.c; h.c = null; h.a.happy = 0.6; autoPaid(c); }
}
/* 不經過玩家的結帳 */
function autoPaid(c) { const v0 = c.cart.reduce((s, i) => s + PRICE[i.z], 0) + (has('u_gacha') ? 30 : 0), v = Math.round(v0 * (c.off || 1) / 10) * 10; earn(v); S.served++; D.served++; D.auto = (D.auto || 0) + 1; D.chg++; /* 收銀員和機器找的也算沒找錯，熟客拜託的事才做得到 */ rep(c.warn ? 0.01 : 0.035); Snd.drawer(); pow({ x: c.x, y: 1.1, z: c.z }, '+' + cash(v)); const b = bagModel(); b.scale.setScalar(0.85); b.position.y = -0.1; setHand(c.a, b); c.a.happy = 1; c.a.wave = 1.2; leave(c, 1); c.hold = 0.8; goals(); }
/* 自助結帳機 */
const freeKiosk = () => S.sh ? S.sh.findIndex((s, i) => CATS[s.t].kiosk && !CATS[s.t].pack && !custs.some(c => c.kz === i)) : -1;
function selfPay(c, i) { c.kz = i; const p = ZP[8 + i]; walk(c, p.x, p.z, () => { c.st = 'self'; c.face = FACE[8 + i]; c.t = 5 + c.cart.length * 1.4; }); }

/* ================= 買地 ================= */
function buyLot() { const n = lots(), p = LOTP[n]; if (n >= MAXL || S.money < p) return; S.money -= p; S.b0 += p; S.lots = n + 1; moreCast(); applyUps(); const mv = hallFix(); knickFix(); setTod(S.tod); const l = LOT(n); snd('build', () => Snd.find()); lulu.happy = 1.8; S.focus = { u: { at: [(l.x0 + l.x1) / 2, 0.6, (l.z0 + l.z1) / 2], id: 'lot' }, t: 4.5 }; peek(1); burst((l.x0 + l.x1) / 2, 1.2, (l.z0 + l.z1) / 2, '#ffd36a', 40); after(0.5, () => Snd.play('bark3', 0.8)); toast(n ? mv ? '店又變大了！剛好在柱子那邊的貨架，幫你挪開了' : '店又變大了！可以再擺更多貨架' : '隔壁是你的了！牆打通了，去「貨架」買新的架子來擺', 4600); if (!n) sub = 'shelf'; drawPrep(); save(); }
function hire(k) { if (!S.lots) return; S.staff[k] = S.staff[k] ? 0 : 1; if (S.staff[k]) { const h = makeCrew(k); homeCrew(h); if (S.ngt) seats(); h.a.happy = 1.6; h.a.wave = 1.6; snd('hire', () => Snd.find()); toast(`${CREW[k].n}來上班了，每天薪水 ${cash(CREW[k].w)}`, 2600); } else { Snd.back(); toast(`${CREW[k].me}先回家休息了`, 2000); } drawPrep(); save(); }
function buyAd(id) { const a = AD.find(a => a.id === id); if (!a || S.money < a.p || S.ads[id] > 0 || (a.web && !webOn())) return; S.money -= a.p; S.b0 += a.p; S.ads[id] = a.d; Snd.find(); toast(`${a.n}發出去了，${a.t}`, 2600); drawPrep(); save(); }
/* 打烊時付薪水。付不出來的那幾位隔天不來 */
function payday() { const o = { w: 0, off: [], br: S.br.length * BRV }; for (const k of PAID) if (S.staff[k]) { if (S.money >= CREW[k].w) { S.money -= CREW[k].w; o.w += CREW[k].w; } else { S.staff[k] = 0; o.off.push(CREW[k].me); } } if (o.br) S.money += o.br; for (const a of AD) if (S.ads[a.id] > 0) S.ads[a.id]--; return o; }

/* ================= 開店前的「擴店」 ================= */
const SUBS = [['land', '土地'], ['shelf', '貨架'], ['staff', '員工'], ['ad', '廣告'], ['web', '網店']];
function planImg(n = lots()) { return cv(208, 208, g => { const k = 7.9, X = x => 206 - (x + (has('u_room') ? 4.4 : 0.6)) * k, Y = z => 160 - z * k, bx = (x0, z0, x1, z1, f, s, d) => { g.fillStyle = f; g.strokeStyle = s; g.lineWidth = 4; g.setLineDash(d || []); const a = [X(x1), Y(z1), X(x0) - X(x1), Y(z0) - Y(z1)]; g.fillRect(...a); g.strokeRect(...a); return [a[0] + a[2] / 2, a[1] + a[3] / 2]; }; if (has('u_room')) bx(-4.2, 3.7, 0, 7.4, '#cfd8c6', '#7a5230'); for (let i = 5; i >= 0; i--) { const l = LOT(i), c = i < n ? bx(l.x0, l.z0, l.x1, l.z1, '#8fbf9a', '#2f6f62') : bx(l.x0, l.z0, l.x1, l.z1, i === n ? '#fbe3b0' : '#efe5cc', i === n ? '#c8302a' : '#c9b28a', [9, 7]); if (i === n) txt(g, '買', c[0], c[1] + 2, 30, '#c8302a'); } const c = bx(0, 0, 6.4, 7.4, '#f0b544', '#7a5230'); txt(g, '本店', c[0], c[1] + 2, 20, '#4a1c10'); }).toDataURL(); }
const btn = (a, v, p, t) => `<button class="btn sm" data-g="${a}" data-v="${v}"${S.money >= p ? '' : ' disabled'}>${S.money >= p ? t : '還差 ' + cash(p - S.money)}</button>`;
const staffRow = (li, k) => { const c = CREW[k], no = !S.lots || (k === 'pack' && !webOn()); return li(crewIcon(k), c.n, `每天 ${cash(c.w)}。${c.d}`, no ? `<em>${S.lots ? '先開網店' : '還沒開放'}</em>` : `<button class="btn sm${S.staff[k] ? ' pl' : ''}" data-g="hire" data-v="${k}">${S.staff[k] ? '不請了' : '請他來'}</button>`, no ? ' lock' : ''); };
const adRow = (li, btn, a) => { const no = !S.lots || (a.web && !webOn()); return li(adImg(a.id), a.n, a.t, no ? `<em>${S.lots ? '先開網店' : cash(a.p)}</em>` : S.ads[a.id] > 0 ? `<em>還有 ${S.ads[a.id]} 天</em>` : btn('ad', a.id, a.p, cash(a.p) + ' 買'), no ? ' lock' : ''); };
const nextRiv = () => RIV.find(r => r[1] >= S.best);
function growList() {
  const n = lots(), r = ranking(), nr = nextRiv(), li = (img, h, d, b, c = '') => `<li class="up${c}">${img ? `<img src="${img}" alt="">` : '<span></span>'}<div><b>${h}</b><small>${d}</small></div>${b}</li>`; let o = `<li class="wide"><button class="rk" data-g="rank"><i>${r}</i><span><b>城裡第 ${r} 名</b><small>${nr ? `一天收進超過 ${cash(nr[1])}，就贏過「${nr[0]}」` : '你是城裡賺最多的文具店'}</small></span><u>看排行</u></button></li><li class="wide"><div class="subs" role="tablist">${SUBS.map(([k, t]) => `<button role="tab" data-g="sub" data-v="${k}" aria-selected="${sub === k}">${t}</button>`).join('')}</div></li>`;
  if (sub === 'land') { const p = LOTP[n]; o += n < MAXL ? li(planImg(), n ? `第 ${n + 1} 塊地` : '隔壁空店面', n ? `再多 ${n > 2 ? 25 : 37} 平方公尺，可以再擺更多貨架` : '打通隔壁，店面大一倍。買了才能擺新貨架、請員工', btn('lot', n, p, cash(p) + ' 買')) : li(planImg(), '六塊地都是你的了', '這條街整排都是陸陸文具所', '<em>已經有了</em>'); if (S.top) o += S.br.length < 22 ? li(icons.lulu, `開分店（${S.br.length}／22 縣市）`, `每間分店每天匯回 ${cash(BRV)}`, `<button class="btn sm" data-g="br">選縣市</button>`) : li(icons.lulu, '全台灣 22 縣市都有分店', `每天一共匯回 ${cash(22 * BRV)}`, '<em>全部開完</em>'); else o += li(icons.lulu, '開分店', '先拿下城裡第一名，就能到別的縣市開分店', '<em>還沒開放</em>', ' lock'); }
  if (sub === 'shelf') { if (S.sh.length) o += `<li class="hd">店裡的貨架（點一下可以搬或賣掉）</li><li class="wide"><div class="mine">${S.sh.map((s, i) => `<button data-g="mv" data-v="${i}"><img src="${shelfIcon(s.t)}" alt=""><span>${shelfName(i)}</span></button>`).join('')}</div></li><li class="hd">買新的</li>`; o += CATS.map((c, t) => ({ c, t })).sort((a, b) => a.c.p - b.c.p).map(({ c, t }) => { const k = S.sh.filter(s => s.t === t).length, d = c.kiosk ? c.t : `一${c.u}賣 ${cash(c.sell)}，進貨 ${cash(c.cost)}。${c.t}`; return li(shelfIcon(t), (c.kiosk ? c.n : c.n + '架') + (k ? `<i class="n">有 ${k} 座</i>` : ''), d, !n ? `<em>${cash(c.p)}</em>` : k >= MAXT(t) ? '<em>擺滿了</em>' : btn('buy', t, c.p, cash(c.p) + ' 買'), n ? '' : ' lock'); }).join(''); if (!n) o = o.replace('<li class="up lock">', '<li class="hd">先買下隔壁的地，才有地方擺</li><li class="up lock">'); }
  if (sub === 'staff') { if (!n) o += '<li class="hd">先買下隔壁的地，才需要請人</li>'; else o += `<li class="hd">每天打烊時付薪水。現在一天 ${cash(wages())}</li>`; for (const k of PAID) o += staffRow(li, k); }
  if (sub === 'ad') { if (!n) o += '<li class="hd">先買下隔壁的地，店夠大再打廣告</li>'; for (const a of AD) o += adRow(li, btn, a); }
  if (sub === 'web') o += webList(li, btn); return o;
}
function crewIcon(k) { const id = 'cr' + k; if (!icons[id]) { const h = makeCrew(k), r = h.a.root, v = r.visible, p = r.position.clone(), y = r.rotation.y; r.visible = true; r.position.set(0, 0, 0); r.rotation.y = 0; animate(h.a, 0.016, 0, 1); icons[id] = shoot(r, 160, 160, 3.1, 0.62, 0.35, 0.05); r.visible = v; r.position.copy(p); r.rotation.y = y; scene.add(r); size(); } return icons[id]; }
const adImg = id => icons['ad' + id] || (icons['ad' + id] = cv(120, 120, g => { g.translate(60, 60); if (id === 'fly') { for (const [a, c] of [[-0.3, '#f6d5d2'], [0.02, '#cfe0e6'], [0.28, '#fbf3df']]) { g.save(); g.rotate(a); g.fillStyle = c; g.strokeStyle = '#7a5230'; g.lineWidth = 3; g.beginPath(); g.roundRect(-30, -42, 60, 82, 4); g.fill(); g.stroke(); g.restore(); } g.rotate(0.28); motif(g, 'shiba', 0, -10, 46); g.fillStyle = '#b8271f'; g.fillRect(-20, 20, 40, 6); g.fillRect(-14, 30, 28, 4); } else if (id === 'web') { g.fillStyle = '#3a4048'; g.beginPath(); g.roundRect(-30, -52, 60, 104, 11); g.fill(); g.fillStyle = '#fffaf0'; g.fillRect(-24, -40, 48, 78); motif(g, 'shiba', 0, -14, 44); g.fillStyle = '#b8271f'; g.beginPath(); g.roundRect(-18, 14, 36, 14, 5); g.fill(); g.fillStyle = '#e8c48a'; el(g, 0, 45, 4); g.fill(); } else if (id === 'news') { g.fillStyle = '#f4efe2'; g.strokeStyle = '#5a4a3a'; g.lineWidth = 3; g.beginPath(); g.roundRect(-48, -44, 96, 88, 4); g.fill(); g.stroke(); txt(g, '日報', 0, -28, 24, '#3a2620'); g.fillStyle = '#cfc4ad'; for (let i = 0; i < 5; i++) g.fillRect(4, -10 + i * 10, 36, 4); motif(g, 'shiba', -22, 14, 42); } else { g.strokeStyle = '#3a2620'; g.lineWidth = 4; g.beginPath(); g.moveTo(-18, -54); g.lineTo(0, -34); g.lineTo(18, -54); g.stroke(); g.fillStyle = '#7a5230'; g.beginPath(); g.roundRect(-52, -36, 104, 78, 10); g.fill(); g.fillStyle = '#cfe6ee'; g.beginPath(); g.roundRect(-43, -28, 70, 62, 8); g.fill(); motif(g, 'shiba', -8, 4, 48); g.fillStyle = '#f3c25e'; el(g, 39, -14, 6); g.fill(); el(g, 39, 6, 6); g.fill(); } }).toDataURL());
function growClick(b) {
  const g = b.dataset.g, v = b.dataset.v; if (g === 'sub') { sub = v; Snd.pop(); drawPrep(); $('plist').scrollTop = 0; const e = $('plist').querySelector(`[data-g="sub"][data-v="${v}"]`); e && e.focus({ preventScroll: true }); return; } if (g === 'lot') return buyLot(); if (g === 'hire') return hire(v); if (g === 'ad') return buyAd(v); if (g === 'web') return webPick(v); if (g === 'rank') return openRank(0); if (g === 'br') return openRank(1); Snd.pop(); if (g === 'mv') return openPlace(S.sh[+v].t, +v); if (g === 'buy') { if (S.money < CATS[v].p) return; const at = findSpot(+v); if (!at) return toast('店裡擺不下了，先再買一塊地，或搬動別的貨架', 3200); openPlace(+v, undefined, at); }
}

/* ================= 排行榜、分店 ================= */
function openRank(br) {
  if (S.st !== 'prep' && S.st !== 'rank') return; S.st = 'rank'; Snd.paper(); $('rankh').textContent = br ? '要去哪裡開分店？' : '城裡的文具店排行'; $('rankp').textContent = br ? `下一間 ${cash(brP())}。每間分店每天匯回 ${cash(BRV)}。你有 ${cash(S.money)}` : '比一天最多收進多少錢。拿到第一名，就能到別的縣市開分店。'; $('rankgo').textContent = br ? '回去' : '知道了'; $('rankl').className = br ? 'cities' : 'rankl';
  if (br) $('rankl').innerHTML = CITY.map((c, i) => `<li><button data-c="${i}"${S.br.includes(i) || S.money < brP() ? ' disabled' : ''} class="${S.br.includes(i) ? 'on' : ''}">${c}</button></li>`).join(''); else { const a = [...RIV.map(r => ({ n: r[0], v: r[1] })), { n: '陸陸文具所', v: S.best, me: 1 }].sort((a, b) => b.v - a.v || (a.me ? 1 : -1)); $('rankl').innerHTML = a.map((r, i) => `<li class="${r.me ? 'me' : ''}"><i>${i + 1}</i><b>${r.n}</b><em>${cash(r.v)}</em></li>`).join(''); }
  ui('rank'); const me = $('rankl').querySelector('.me'); if (me) $('rankl').scrollTop = me.offsetTop - $('rankl').offsetTop - 90; $('rankgo').focus({ preventScroll: true });
}
function closeRank() { if (S.st !== 'rank') return; Snd.back(); S.st = 'prep'; ui('prep'); drawPrep(); }
function openBranch(i) { if (S.br.includes(i) || S.money < brP()) return; const p = brP(); S.money -= p; S.b0 += p; S.br.push(i); snd('rankUp', () => Snd.find()); Snd.play('bark2', 0.7); save(); if (S.br.length === 22 && !S.all) { S.all = 1; save(); return cut(() => certUI(3)); } openRank(1); toast(`${CITY[i]}分店開幕了！`, 2200); }
