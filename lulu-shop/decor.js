/* 擺飾：晚上在「添購」買小東西擺在店裡，想放哪就放哪（之後要搬、收起來在「佈置」，tidy.js）。每樣都有魅力，魅力每 10 點，每天多一位客人。
   S.dc：擺著的，{t 種類, x, z, r 轉幾個直角}。地毯可以踩，其他的會擋路，所以要留路給客人走。
   店裡每個角落都能擺，買下來的地也是：有新賣場時，新買的先幫你放在那邊，按「回本店」「去新賣場」就換邊（sideGo）。
   拖曳、轉向、放下沿用擺貨架那一套（grow.js 的 GH），GH.dec 表示現在擺的是小東西。 */
const kpaw = (b, x, z, s, c) => { b.ball(x, 0.006, z + s * 0.14, s * 0.3, 0.005, s * 0.24, c, { seg: 20, n: 4 }); for (const [a, q] of [[-0.36, -0.1], [-0.13, -0.32], [0.13, -0.32], [0.36, -0.1]]) b.ball(x + a * s, 0.006, z + q * s, s * 0.105, 0.005, s * 0.14, c, { seg: 14, n: 4 }); };
const disc = (b, r, y, h, c, seg = 40) => b.lathe(0, y, 0, [[r, 0], [r, h * 0.6], [r - 0.012, h]], c, { seg, crease: -1 });
const pot = (b, r, h, c) => { b.lathe(0, 0, 0, [[r * 0.72, 0], [r * 0.95, h * 0.85], [r, h * 0.86], [r, h], [r * 0.86, h], [r * 0.8, h * 0.86]], col(c), { seg: 26, crease: 0.2 }); b.cyl(0, h * 0.8, 0, r * 0.84, h * 0.06, col('#4a2f1e'), { seg: 20 }); };
const KNICK = [
  { n: '小盆栽', p: 300, c: 1, w: 0.3, d: 0.3, f: b => { pot(b, 0.12, 0.2, '#c8704c'); for (let i = 0; i < 9; i++) { push(0, 0.18, 0, i * 2.4, 0.25 + (i % 3) * 0.24); b.ball(0, 0.13, 0, 0.034, 0.12, 0.013, col(i % 2 ? '#6d9a58' : '#547f47'), { seg: 10, n: 8 }); pop(); } } },
  { n: '傘桶', p: 500, c: 1, w: 0.32, d: 0.32, f: b => { b.lathe(0, 0, 0, [[0.13, 0], [0.145, 0.42], [0.133, 0.42], [0.12, 0.05]], col('#4d7f86'), { seg: 26, crease: 0.2 }); b.lathe(0, 0.2, 0, [[0.139, 0], [0.1415, 0.045]], col('#f4e3b8'), { seg: 26, cap: 0 }); [['#c8302a', 0.05, 0.2], ['#e8b13c', -0.05, 1.7], ['#3f6f9a', 0.02, 3.4]].forEach(([c, x, r], i) => { push(x, 0.06, 0.03 - i * 0.03, r, 0.12); b.lathe(0, 0, 0, [[0.012, 0], [0.032, 0.16], [0.03, 0.42], [0.012, 0.52]], col(c), { seg: 10, cap: 0 }); b.tube([[0, 0.52, 0], [0, 0.66, 0], [0.02, 0.69, 0], [0.045, 0.68, 0], [0.05, 0.65, 0]], 0.009, col('#7a4a2a'), 7); pop(); }); } },
  { n: '腳掌圓地毯', p: 600, c: 2, w: 1.5, d: 1.5, rug: 1, f: b => { disc(b, 0.75, 0, 0.01, col('#f1dfbb')); disc(b, 0.7, 0.002, 0.011, col('#c8573f')); disc(b, 0.66, 0.003, 0.012, col('#f7ecd4')); push(0, 0.012, 0, Math.PI); kpaw(b, 0, 0, 0.8, col('#c8573f')); pop(); } },
  { n: '格子地毯', p: 900, c: 2, w: 1.9, d: 1.25, rug: 1, f: b => { b.box(0, 0, 0, 1.9, 0.012, 1.25, col('#f3e8cf'), { r: 0.004, step: 2 }); for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) b.box(-0.8 + i * 0.2, 0.003, -0.5 + j * 0.2, 0.2, 0.012, 0.2, col('#7f9f8c'), { r: 0, step: 2, skip: ['bottom'] }); for (const s of [-1, 1]) for (let i = 0; i < 22; i++) b.box(s * 0.975, 0, -0.6 + i * 0.057, 0.05, 0.006, 0.02, col('#f3e8cf'), { r: 0, step: 2 }); } },
  { n: '懶骨頭', p: 1000, c: 3, w: 0.72, d: 0.72, f: b => { b.lathe(0, 0, 0, [[0.26, 0], [0.35, 0.06], [0.355, 0.16], [0.3, 0.27], [0.16, 0.36], [0.05, 0.42], [0.03, 0.45], [0, 0.455]], col('#d8894a'), { seg: 34, cap: 0, crease: -1 }); push(0, 0.2, 0.2, 0, -0.5); b.ball(0, 0.06, 0.05, 0.15, 0.11, 0.05, col('#f4e3b8'), { seg: 18, n: 10 }); pop(); } },
  { n: '立燈', p: 1500, c: 3, w: 0.36, d: 0.36, glow: [0, 1.32], f: b => { b.lathe(0, 0, 0, [[0.16, 0], [0.16, 0.02], [0.03, 0.045]], col('#5a3a24'), { seg: 26, cap: 0 }); b.cyl(0, 0.03, 0, 0.013, 1.2, col('#5a3a24'), { seg: 10 }); b.lathe(0, 1.16, 0, [[0.2, 0], [0.125, 0.27]], col('#ffe6b0', 1.5), { seg: 28, cap: 0 }); b.lathe(0, 1.16, 0, [[0.123, 0.268], [0.198, 0.002]], col('#ffd9a0', 1.9), { seg: 28, cap: 0 }); } },
  { n: '小圓桌和熱茶', p: 1600, c: 3, w: 0.62, d: 0.62, f: b => { b.lathe(0, 0.42, 0, [[0.27, 0], [0.3, 0.012], [0.3, 0.03], [0.285, 0.038]], col('#b98350'), { seg: 34, bot: 1 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; b.tube([[Math.sin(a) * 0.14, 0.42, Math.cos(a) * 0.14], [Math.sin(a) * 0.22, 0, Math.cos(a) * 0.22]], [0.02, 0.014], col('#8a5a34'), 8); } b.lathe(0.02, 0.458, 0.02, [[0.05, 0], [0.09, 0.03], [0.088, 0.09], [0.05, 0.125], [0.03, 0.13]], col('#4d7f86'), { seg: 22, crease: -1 }); b.ball(0.02, 0.594, 0.02, 0.014, 0.012, 0.014, col('#f4e3b8'), { seg: 10, n: 6 }); b.tube([[0.1, 0.5, 0.02], [0.15, 0.53, 0.02], [0.16, 0.57, 0.02]], [0.016, 0.012, 0.009], col('#4d7f86'), 8); for (const [x, z] of [[-0.15, 0.08], [-0.06, -0.17]]) { b.lathe(x, 0.458, z, [[0.024, 0], [0.036, 0.045], [0.032, 0.045], [0.02, 0.01]], col('#fbf3df'), { seg: 16 }); b.cyl(x, 0.488, z, 0.031, 0.002, col('#a8652a'), { seg: 14 }); } } },
  { n: '大龜背芋', p: 1800, c: 3, w: 0.5, d: 0.5, f: b => { for (const n of ['mon.pot', 'mon.leaf', 'mon.stem']) b.model(n, { s: 1.15 }); } },
  { n: '金魚缸', p: 3500, c: 5, w: 0.62, d: 0.4, f: b => { b.box(0, 0, 0, 0.56, 0.5, 0.34, col('#9a6a40'), { r: 0.012 }); for (const x of [-0.14, 0.14]) { b.box(x, 0.06, 0.171, 0.25, 0.38, 0.012, col('#b98350'), { r: 0.006 }); b.ball(x + (x < 0 ? 0.09 : -0.09), 0.25, 0.184, 0.012, 0.012, 0.01, col('#e8c25a'), { seg: 10, n: 6 }); } b.box(0, 0.51, 0, 0.52, 0.03, 0.3, col('#d8c39a'), { r: 0.004 }); b.box(0, 0.54, 0, 0.5, 0.22, 0.28, col('#8fc9d6'), { r: 0.02 }); b.box(0, 0.76, 0, 0.52, 0.02, 0.3, col('#5a3a24'), { r: 0.004 }); for (const [x, y, z, r, c] of [[-0.12, 0.66, 0.142, 1, '#e8622c'], [0.1, 0.61, 0.142, -1, '#e8622c'], [0.02, 0.69, 0.142, 1, '#fff3e4']]) { b.ball(x, y, z, 0.034, 0.02, 0.007, col(c), { seg: 14, n: 8 }); b.ball(x - r * 0.042, y, z, 0.016, 0.02, 0.005, col(c), { seg: 10, n: 6 }); b.ball(x + r * 0.02, y + 0.005, z + 0.006, 0.004, 0.004, 0.003, col('#20120c'), { seg: 6, n: 4 }); } for (const x of [-0.2, 0.19]) for (let i = 0; i < 3; i++) b.ball(x + i * 0.02 - 0.02, 0.6 + i * 0.016, 0.141, 0.009, 0.06, 0.004, col('#4f8a4c'), { seg: 8, n: 8 }); } },
  { n: '留聲機', p: 5000, c: 6, w: 0.5, d: 0.5, f: b => { b.box(0, 0, 0, 0.42, 0.5, 0.42, col('#7a4a2a'), { r: 0.014 }); b.box(0, 0.12, 0.212, 0.3, 0.28, 0.01, col('#9a6238'), { r: 0.006 }); b.box(0, 0.5, 0, 0.36, 0.09, 0.36, col('#a8693a'), { r: 0.012 }); b.cyl(0, 0.59, 0, 0.145, 0.012, col('#221a1c'), { seg: 34 }); b.cyl(0, 0.602, 0, 0.045, 0.004, col('#c8302a'), { seg: 20 }); b.tube([[-0.13, 0.59, -0.13], [-0.14, 0.76, -0.14], [-0.09, 0.86, -0.11], [-0.03, 0.9, -0.03]], [0.014, 0.016, 0.024, 0.032], col('#d9a23a'), 10); push(-0.03, 0.9, -0.03, 0.72, 1.05); b.lathe(0, 0, 0, [[0.03, 0], [0.05, 0.1], [0.095, 0.19], [0.175, 0.26], [0.2, 0.275], [0.17, 0.262], [0.088, 0.192], [0.04, 0.1], [0, 0.06]], col('#e6b44a'), { seg: 30, cap: 0, crease: -1 }); pop(); } },
  { n: '嚕嚕木雕', p: 8000, c: 8, w: 0.5, d: 0.5, f: b => { const w = col('#c98f56'), l = col('#e8c795'), k = col('#4a2a18'); b.lathe(0, 0, 0, [[0.23, 0], [0.23, 0.12], [0.215, 0.135]], col('#8a5a34'), { seg: 34 }); b.box(0, 0.035, 0.226, 0.2, 0.06, 0.012, col('#e6b44a'), { r: 0.004 }); b.ball(0, 0.32, -0.01, 0.15, 0.19, 0.135, w, { seg: 26, n: 16 }); b.ball(0, 0.3, 0.05, 0.1, 0.14, 0.09, l, { seg: 20, n: 12 }); b.ball(0, 0.6, 0.02, 0.17, 0.155, 0.15, w, { seg: 28, n: 18 }); for (const s of [-1, 1]) { b.ball(s * 0.075, 0.555, 0.1, 0.07, 0.06, 0.06, l, { seg: 16, n: 10 }); push(s * 0.115, 0.72, 0, 0, 0, -s * 0.35); b.lathe(0, -0.02, 0, [[0.055, 0], [0.034, 0.07], [0.004, 0.125]], w, { seg: 14, cap: 0, sz: 0.55, crease: -1 }); pop(); b.ball(s * 0.068, 0.625, 0.158, 0.017, 0.02, 0.01, k, { seg: 12, n: 8 }); b.ball(s * 0.08, 0.16, 0.11, 0.05, 0.035, 0.07, l, { seg: 14, n: 8 }); } b.ball(0, 0.575, 0.166, 0.05, 0.04, 0.035, l, { seg: 16, n: 10 }); b.ball(0, 0.596, 0.2, 0.019, 0.013, 0.012, k, { seg: 12, n: 8 }); b.ball(0.02, 0.36, -0.15, 0.055, 0.055, 0.05, w, { seg: 14, n: 9 }); } },
  { n: '許願樹', p: 12000, c: 10, w: 0.8, d: 0.8, glow: [0, 1.52], f: b => { b.lathe(0, 0, 0, [[0.18, 0], [0.22, 0.2], [0.2, 0.2], [0.17, 0.05]], col('#b8271f'), { seg: 28 }); b.cyl(0, 0.17, 0, 0.19, 0.02, col('#4a2f1e'), { seg: 22 }); b.cyl(0, 0.15, 0, 0.045, 0.2, col('#6b4527'), { seg: 12 }); for (const [y, r, h] of [[0.3, 0.38, 0.46], [0.58, 0.31, 0.42], [0.86, 0.235, 0.38], [1.1, 0.155, 0.34]]) b.lathe(0, y, 0, [[r * 0.55, 0.04], [r, 0], [r * 0.6, h * 0.42], [0.01, h]], col('#4f8256'), { seg: 26, cap: 0, crease: 0.3 }); const C = ['#f2c14a', '#e8607a', '#fff3dc', '#4d83b8']; for (let i = 0; i < 26; i++) { const t = i / 26, a = i * 2.4, r = lerp(0.36, 0.1, t); b.ball(Math.sin(a) * r, 0.34 + t * 0.92, Math.cos(a) * r, 0.027, 0.027, 0.027, col(C[i % 4], i % 4 ? 1 : 1.5), { seg: 10, n: 7 }); } push(0, 1.5, 0); for (let i = 0; i < 5; i++) { push(0, 0, 0, 0, 0, i / 5 * TAU); b.lathe(0, 0, 0, [[0.034, 0], [0.003, 0.1]], col('#ffcf4a', 1.7), { seg: 8, cap: 0, sz: 0.45 }); pop(); } pop(); } },
  /* 第幾個會存進紀錄，新的一律加在最後面；買的畫面照價錢排 */
  { n: '休息角落', p: 6500, c: 7, w: 1.7, d: 1.4, glow: [0.7, 1.22, -0.55], at: { x: 1.125, z: 5.75, r: 2 }, f: restCorner }];
const KMAX = 2, kSell = t => Math.round(KNICK[t].p / 2);
let DCM = [];
const kplaced = s => { const c = KNICK[s.t], o = s.r % 2, w = o ? c.d : c.w, d = o ? c.w : c.d; return { x0: s.x - w / 2, x1: s.x + w / 2, z0: s.z - d / 2, z1: s.z + d / 2 }; };

/* ---- 模型 ---- */
function knickModel(t) {
  const c = KNICK[t], b = new Batch(), g = new T.Group(), m = lit(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, envMapIntensity: 0.08 })); c.f(b); const q = new T.Mesh(b.geo(), m); q.castShadow = !c.rug; q.receiveShadow = true; g.add(q); g.uP = m.userData.uP; if (!c.rug) { const s = blob(c.w * 1.5, c.d * 1.5, 0.42); s.position.y = 0.014; g.add(s); }
  if (c.glow) { const h = new T.Sprite(new T.SpriteMaterial({ map: haloT(), color: col('#ffb964'), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); h.position.set(c.glow[0], c.glow[1], c.glow[2] || 0); h.scale.setScalar(1.5); g.add(h); g.halo = h; } return g;
}
/* 擺出來。applyUps 每次都會重新算一次會擋路的東西 */
function applyKnick() {
  if (!S.dc) S.dc = []; const old = DCM; DCM = S.dc.map(s => { const i = old.findIndex(m => m && m.t === s.t), m = i < 0 ? knickModel(s.t) : old.splice(i, 1)[0]; m.t = s.t; m.position.set(s.x, KNICK[s.t].rug ? 0.004 + (s.t % 2) * 0.003 : 0, s.z); m.rotation.y = s.r * HP; m.visible = true; probeAt(s.x, s.z, m.uP.value); scene.add(m); if (!KNICK[s.t].rug) SOL.push({ ...kplaced(s), kn: 1 }); return m; }); old.forEach(m => scene.remove(m));
}
let kni = 0; const knickStep = () => { if (!DCM.length) return; const m = DCM[kni++ % DCM.length]; probeAt(m.position.x, m.position.z, m.uP.value); if (m.halo) m.halo.material.opacity = 0.1 + 0.4 * ss(0.4, 1, S.tod); };
const knickIcon = t => { const id = 'kn' + t; if (icons[id]) return icons[id]; const c = KNICK[t], m = knickModel(t), f = m.children[0]; m.clear(); m.add(f); f.material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }); const b = new T.Box3().setFromObject(m), o = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length() / 2; icons[id] = shoot(m, 160, 160, r / Math.sin(0.2) * (c.rug ? 0.82 : 1), o.y, 0.45, c.rug ? 0.75 : 0.24); size(); return icons[id]; };

/* ---- 能不能放 ---- */
const KDOOR = [2.55, -0.2, 3.85, 1.25];
/* 店裡每個要走得到的地方：商品前面、排隊的位子、倉庫、收銀機、店員站的地方 */
const mustGo = () => [...zs().map(z => ZP[z]), ...QUE, DOOR2, DESK, { x: PASPOT[0], z: PASPOT[1] }, ...Object.keys(CREW).filter(k => CREW[k].on()).map(k => CREW[k]), ...(S.lots ? [{ x: DOOR3.x + 0.2, z: DOOR3.z }, { x: 7.1, z: 4.4 }] : [])];
function knickBad(s, skip) {
  const c = KNICK[s.t], q = kplaced(s), m = c.rug ? 0.06 : 0; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const x = lerp(q.x0 + m, q.x1 - m, i / 4), z = lerp(q.z0 + m, q.z1 - m, j / 4); if (shut0(x, z) && !(z < 0.24 && z > 0.02 && x > 0.05 && x < RW - 0.05 && shut0(x, 0.3) === false)) return S.lots && q.x0 < HX && q.x1 > RW - 0.24 ? '這裡是中間的牆，再拖過去一點就好' : '超出店面了'; } if (c.rug) return S.dc.some((o, i) => i !== skip && KNICK[o.t].rug && cross(q, kplaced(o), 0.05)) ? '跟別的地毯疊在一起' : '';
  const own = skip === undefined ? null : kplaced(S.dc[skip]), rest = SOL.filter(b => !(own && b.kn && b.x0 === own.x0 && b.z0 === own.z0)); const hit = rest.find(b => cross(q, b, 0.01)); if (hit) return !hit.hall ? '跟別的東西疊在一起' : q.x0 < HX && q.x1 > RW - 0.24 ? '這裡是中間的牆，再拖過去一點就好' : '碰到牆、柱子或盆栽了'; if (cross(q, { x0: KDOOR[0], z0: KDOOR[1], x1: KDOOR[2], z1: KDOOR[3] }, 0.01)) return '會擋住門口';
  const [was, now] = navTry(rest, [q], mustGo()); return now.some((ok, i) => !ok && was[i]) ? '會把路擋住' : '';
}
/* 擺了這些小東西，客人從門口走到商品前面，最多比什麼都沒擺多走幾公尺。s：想再擺的那一件（可以不寫）；skip：正在挪的是第幾個 */
function knickFar(s, skip) { const l = S.dc.filter((d, i) => i !== skip && !KNICK[d.t].rug); if (s) l.push(s); return navTry(SOL.filter(b => !b.kn), l.map(kplaced), zs().map(z => ZP[z]), 1)[2]; }
const kLim = () => [has('u_room') ? XR.x0 : 0, 0, S.lots ? hallX() : RW, S.lots > 3 ? HD : RD];
/* 先幫你找一個放得下的位置：靠牆、靠家具的角落，離門口不遠、不擋路，也不要讓客人繞遠路（多走不到 1 公尺）。at：從這裡往外找；skip：正在挪的是第幾個。
   side：1 只找新賣場、0 只找本店；沒寫的話，買了地就先找新賣場，擺不下才找本店 */
function findKnick(t, at, skip, side) {
  const [x0, z0, x1, z1] = kLim(), c = KNICK[t], hall = side ?? S.lots, mx = hall ? HX + 2.2 : 3.2, mz = hall ? 3.4 : 2, far = hall ? 1.1 : 0.5, r0 = Math.max(c.w, c.d) / 2 + 0.3, l = [], wall = (x, z) => { let n = 0; if (!c.rug) for (let i = 0; i < 8; i++) if (!free(x + Math.sin(i / 8 * TAU) * r0, z + Math.cos(i / 8 * TAU) * r0)) n++; return n; };
  if (c.at && !at && !hall && !knickBad({ t, ...c.at }, skip) && knickFar({ t, ...c.at }, skip) < 1) return { ...c.at }; // 本店有最適合的位置，空著就先放那裡
  for (let x = Math.ceil(x0 * 4) / 4 + 0.25; x < x1; x += 0.25) for (let z = z0 + 0.25; z < z1; z += 0.25) if (side === undefined || x > RW === !!side) l.push([x, z, at ? Math.hypot(x - at.x, z - at.z) : Math.hypot(x - mx, z - mz) * far - wall(x, z) * 0.3 + (x > RW === !!hall ? 0 : 99)]);
  l.sort((a, b) => a[2] - b[2]); let best = null, bd = 1e9, n = 0; for (const [x, z] of l) for (const r of at ? [at.r, at.r + 1 & 3] : [2, 1]) { const p = { x, z, r }; if (knickBad({ t, ...p }, skip)) continue; const d = c.rug ? 0 : knickFar({ t, ...p }, skip); if (d < 1) return p; if (d < bd) { bd = d; best = p; } if (++n > 30) return best; } return best;
}
/* 後來才買的設備、柱子可能蓋到擺好的小東西，或是把路擋住：挪到旁邊；真的沒地方放就全額退錢 */
function knickFix() {
  const says = [], move = i => { const s = S.dc[i], p = findKnick(s.t, s, i); if (p) Object.assign(s, p); else { S.dc.splice(i, 1); S.money += KNICK[s.t].p; } says.push([KNICK[s.t].n, p]); applyUps(); };
  for (let i = (S.dc || []).length - 1; i >= 0; i--) { const s = S.dc[i], q = kplaced(s); if (!KNICK[s.t].rug && SOL.some(b => !b.kn && cross(q, b, 0.01))) move(i); }
  for (let n = 0; n < 8; n++) {
    const pts = mustGo(), bad = pts.find(p => !nearFree(p)); if (!bad) break; const l = S.dc.map((s, i) => [Math.hypot(s.x - bad.x, s.z - bad.z), i]).filter(([, i]) => !KNICK[S.dc[i].t].rug).sort((a, b) => a[0] - b[0]);
    const f = l.find(([, i]) => { const o = kplaced(S.dc[i]); return navTry(SOL.filter(b => !(b.kn && b.x0 === o.x0 && b.z0 === o.z0)), [], [bad])[1][0]; }); if (!f) break; move(f[1]);
  }
  if (says.length) { save(); after(3.5, () => toast(says.map(([n, p]) => p ? `${n}擋到了，幫你挪開` : `${n}沒地方放，錢退你`).slice(0, 2).join('。'), 3600)); }
}

/* ---- 拖著擺 ---- */
/* 拿在手上的小東西。i：正在搬的是第幾個，新買的沒有 */
function knickGhost(s, i) {
  if (i !== undefined) DCM[i].visible = false; const c = KNICK[s.t], g = new T.Group(), m = knickModel(s.t); m.position.y = 0.02; g.add(m); const q = new T.Mesh(new T.PlaneGeometry(c.w + 0.14, c.d + 0.14), new T.MeshBasicMaterial({ transparent: true, opacity: 0.6, depthWrite: false })); q.rotation.x = -HP; q.position.y = 0.012; q.renderOrder = 2; g.add(q);
  GH = { dec: 1, s, i, g, m, mat: [q], cam: { x: s.x, z: s.z }, drag: null }; g.position.set(s.x, 0, s.z); g.rotation.y = s.r * HP; probeAt(s.x, s.z, m.uP.value); scene.add(g);
}
function openKnick(t, at) { knickGhost({ t, ...at }); S.st = 'place'; $('plc').classList.toggle('two', S.lots > 0); $('plh').textContent = '擺' + KNICK[t].n; $('plgo').dataset.p = KNICK[t].p; ui('place'); moveKnick(at.x, at.z); $('plgo').focus({ preventScroll: true }); }
function moveKnick(x, z) {
  const s = GH.s, c = KNICK[s.t], [x0, z0, x1, z1] = kLim(), o = s.r % 2, hw = (o ? c.d : c.w) / 2, hd = (o ? c.w : c.d) / 2, m = c.rug ? 0.2 : 0.25, g = v => Math.round(v * 8) / 8; s.x = clamp(g(x), x0 + hw + m, x1 - hw - m); s.z = clamp(g(z), z0 + hd + 0.04, z1 - hd - m); const why = GH.bad = knickBad(s, GH.i), slow = !why && !c.rug && knickFar(s, GH.i) - (GH.far ??= knickFar(0, GH.i)) > 3 ? '能放，但客人會繞遠路' : ''; GH.g.position.set(s.x, 0, s.z); GH.g.rotation.y = s.r * HP; probeAt(s.x, s.z, GH.m.uP.value); GH.mat[0].material.color.copy(col(why ? '#e2402f' : '#4fb06a')); sideUI(); if (AR) return arSay(why, slow);
  $('plt').textContent = why ? `這裡不行：${why}` : slow || (c.rug ? '綠色就能放。地毯可以踩，不會擋路' : '綠色就能放') + (S.lots ? '。買下的地都能擺，拖到畫面邊邊會往旁邊移' : ''); $('plt').classList.toggle('no', !!why); $('plgo').disabled = !!why; const p = +$('plgo').dataset.p; $('plgo').textContent = p ? `放這裡　−${cash(p)}` : '放這裡';
}
/* 買了地以後，店分成本店和新賣場兩邊，一個畫面看不完：這顆按鈕換到另一邊，手上拿著擺飾就一起帶過去。
   貨架只能擺在新賣場，拿著貨架時不用換 */
const sideAt = () => (GH ? GH.s.x : AR ? AR.cam.x : 0) > RW;
function sideUI() { const e = $(AR ? 'arside' : 'plside'); e.hidden = !S.lots || !!GH && !GH.dec; e.textContent = sideAt() ? '回本店' : '去新賣場'; }
function sideGo() {
  const to = sideAt() ? 0 : 1; if (!GH) { Snd.pop(); Object.assign(AR.cam, to ? { x: HX + 2.4, z: 3.4 } : { x: 3.2, z: 2.6 }); return sideUI(); }
  const { t } = GH.s, p = findKnick(t, null, GH.i, to); if (!p) { Snd.play('huh', 0.6); return toast(`${to ? '新賣場' : '本店'}放不下了，先挪出空位`, 2400); } snd('lift', Snd.pop); GH.s.r = p.r; moveKnick(p.x, p.z); Object.assign(GH.cam, { x: p.x, z: p.z }); if (AR) arKeep();
}
function putKnick() {
  if (!GH || GH.bad) return; const { s } = GH, c = KNICK[s.t], n = charmN(); if (S.money < c.p) return; S.money -= c.p; S.b0 += c.p; S.dc.push({ t: s.t, x: +s.x.toFixed(3), z: +s.z.toFixed(3), r: s.r }); closePlace(1); applyUps(); snd('place', () => Snd.find()); lulu.happy = 1.2; burst(s.x, 0.8, s.z, '#ffd36a', 22); charmUp(c.n, c.c, n); save();
  if (martB) return arOpen(1, S.dc.length - 1); S.focus = { u: { at: [s.x, 0.5, s.z], id: 'knick' }, t: 2.4 }; peek(1); drawPrep();
}
/* 「添購」裡按了買 */
function knickClick(b) { const v = +b.dataset.v; Snd.pop(); if (S.money < KNICK[v].p) return; const at = findKnick(v); if (!at) return toast('放不下了，先到「佈置」搬開別的東西', 2800); openKnick(v, at); }

/* ================= 魅力 ================= */
/* 買過的衣服、擺出來的小東西，加起來就是魅力。每 10 點，每天多一位客人 */
const charm = () => wearC() + (S.dc || []).reduce((s, d) => s + KNICK[d.t].c, 0), charmN = () => Math.floor(charm() / 10);
const charmLine = () => { const c = charm(), n = charmN(); return `<b class="chm">魅力 ${c}</b>${n ? `每天多 ${n} 位客人。` : '每 10 點，每天多一位客人。'}再 ${10 - c % 10} 點${n ? '又' : '就'}多一位。`; };
function charmUp(n, c, was) { const k = charmN(); toast(k > was ? `魅力 +${c}！現在每天多 ${k} 位客人` : `魅力 +${c}，再 ${10 - charm() % 10} 點每天多一位客人`, 2800); if (k > was) after(0.4, () => Snd.play('bark3', 0.7)); }
