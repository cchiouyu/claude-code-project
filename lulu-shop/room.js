/* 打通隔壁：房間、裡面的家具、後來才進的東西，還有工讀生。
   房間蓋在左牆（x < 0）外面，光另外算在 light2.bin，沒買之前全部收起來。 */
const XR = { x0: -4.2, z0: 3.7, a: 5.6, b: 7.1, h: 2.1 }, GX = {}, PR2 = { nx: 9, nz: 8, x0: -4.0, z0: 3.8, s: 0.5, d: null };
const hr = n => GX[n] || (GX[n] = { wood: new Batch(0.95), cloth: new Batch(0.42), wall: new Batch(1.4), paper: new Batch(), gloss: new Batch(), metal: new Batch(), glow: new Batch(0, 0) });
const inRoom = x => x < -0.05;

function roomArt() {
  const s0 = seed; seed = 77; const M = A.misc;
  M.noren = AT.add(150, 118, (g, w, h) => { bg(g, w, h, '#2f5a55'); g.fillStyle = '#fff6e2'; txt(g, '手作間', w / 2, h / 2 + 3, 46, '#fff6e2'); });
  M.notice = AT.add(172, 240, (g, w, h) => {
    bg(g, w, h, '#fbf3df'); g.strokeStyle = '#c8302a'; g.lineWidth = 7; g.strokeRect(9, 9, w - 18, h - 18); txt(g, '請牽好', w / 2, 44, 36, '#b8271f'); txt(g, '您的小孩', w / 2, 82, 34, '#b8271f'); g.lineCap = 'round';
    for (const [x, y, k, c] of [[62, 128, 1, '#33506e'], [116, 150, 0.68, '#e0a030']]) { g.fillStyle = g.strokeStyle = c; el(g, x, y, 15 * k); g.fill(); g.beginPath(); g.roundRect(x - 16 * k, y + 19 * k, 32 * k, 40 * k, 12 * k); g.fill(); g.lineWidth = 9 * k; g.beginPath(); g.moveTo(x - 7 * k, y + 54 * k); g.lineTo(x - 7 * k, y + 76 * k); g.moveTo(x + 7 * k, y + 54 * k); g.lineTo(x + 7 * k, y + 76 * k); g.stroke(); }
    g.strokeStyle = '#33506e'; g.lineWidth = 7; g.beginPath(); g.moveTo(74, 154); g.lineTo(92, 176); g.stroke(); g.strokeStyle = '#e0a030'; g.lineWidth = 6; g.beginPath(); g.moveTo(108, 168); g.lineTo(93, 177); g.stroke();
  }); seed = s0;
}

/* ---- 蓋房間 ---- */
function buildRoom() {
  const s0 = seed; seed = 4242; const W = Batch.W, M = A.misc, X0 = XR.x0, Z0 = XR.z0, XM = X0 / 2 - 0.05, wc = col('#cfd8c6'), oak = col('#cfa36c'), oakL = col('#dcb988'), tag = (up, a) => { solid(...a); SOL[SOL.length - 1].up = up; };
  const F = hr('xi'), L = hr('xl'), B = hr('xb'), N = hr('xf'), Q = hr('xr'), C = hr('xc'), D = hr('u_room');
  // 牆：左邊留一扇窗，右邊（跟原本店面共用的那道）留一個門洞
  const wb = (g, x, y, z, w, h, d) => g.wall.box(x, y, z, w, h, d, wc, { step: 0.1, r: 0 }), w0 = 5.75, w1 = 7.05;
  wb(L, X0 - 0.05, 0, (Z0 - 0.1 + w0) / 2, 0.1, RH, w0 - Z0 + 0.1); wb(L, X0 - 0.05, 0, (w1 + RD + 0.1) / 2, 0.1, RH, RD + 0.1 - w1); wb(L, X0 - 0.05, 0, (w0 + w1) / 2, 0.1, 0.9, w1 - w0); wb(L, X0 - 0.05, 2.1, (w0 + w1) / 2, 0.1, RH - 2.1, w1 - w0);
  wb(B, XM - 0.05, 0, RD + 0.05, -X0 + 0.0, RH, 0.1); wb(N, XM - 0.05, 0, Z0 - 0.05, -X0, RH, 0.1); wb(Q, -0.115, 0, (Z0 + XR.a) / 2, 0.02, RH, XR.a - Z0); wb(Q, -0.115, 0, (XR.b + RD) / 2, 0.02, RH, RD - XR.b); wb(Q, -0.115, XR.h, (XR.a + XR.b) / 2, 0.02, RH - XR.h, XR.b - XR.a);
  L.wood.box(X0 + 0.01, 0, (Z0 + RD) / 2, 0.02, 0.1, RD - Z0, K.whi); B.wood.box(XM - 0.05, 0, RD - 0.01, -X0, 0.1, 0.02, K.whi); N.wood.box(XM - 0.05, 0, Z0 + 0.01, -X0, 0.1, 0.02, K.whi);
  // 地板：一條一條的淺色木板
  for (let i = 0; i < 27; i++) { const z = Z0 + 0.0685 + i * 0.137; let x = X0; while (x < -0.06) { const w = Math.min(rr(0.9, 1.7), -0.05 - x); F.wood.box(x + w / 2, -0.02, z, w - 0.004, 0.02, 0.133, mixc(oak, oakL, R()), { r: 0.002, step: 0.1, skip: ['bottom'], ghost: 1 }); x += w; } }
  F.paper.box(XM - 0.05, -0.05, (Z0 + RD) / 2, -X0 + 0.2, 0.03, RD - Z0 + 0.2, col('#5a4330'), { r: 0 }); F.wood.box(-0.05, -0.018, (XR.a + XR.b) / 2, 0.14, 0.022, XR.b - XR.a, K.walD, { r: 0.004 });
  // 圓地毯
  { const rc = ['#efe3cb', '#c9574a', '#efe3cb', '#2f6f62', '#efe3cb', '#e3b04f', '#efe3cb', '#c9574a']; let r = 0; for (let i = 0; i < 8; i++) { const r1 = r + (i % 2 ? 0.055 : 0.17); F.cloth.lathe(-2.0, 0.002, 5.55, [[r1, 0.012], [r, 0.012]], col(rc[i]), { seg: 48, cap: 0, smooth: 0 }); r = r1; } F.cloth.lathe(-2.0, 0.002, 5.55, [[r, 0], [r, 0.012]], col('#a8443c'), { seg: 48, cap: 0, smooth: 0 }); }
  // 窗：白木框、十字窗格、窗台長椅
  for (const z of [w0 + 0.03, (w0 + w1) / 2, w1 - 0.03]) L.wood.box(X0 - 0.04, 0.9, z, 0.08, 1.2, 0.05, K.whi); for (const y of [0.9, 1.68, 2.05]) L.wood.box(X0 - 0.04, y, (w0 + w1) / 2, 0.08, 0.05, w1 - w0, K.whi); L.wood.box(X0 + 0.05, 0.87, (w0 + w1) / 2, 0.16, 0.03, w1 - w0 + 0.12, K.whi);
  F.wood.box(X0 + 0.24, 0, 6.4, 0.44, 0.4, 1.34, oakL, { r: 0.01 }); for (let i = 0; i < 3; i++) F.wood.box(X0 + 0.463, 0.05, 5.97 + i * 0.43, 0.012, 0.3, 0.4, oak, { r: 0.006 }), F.metal.ball(X0 + 0.478, 0.2, 5.97 + i * 0.43, 0.012, 0.012, 0.012, K.brass, { seg: 8, n: 6 }); F.cloth.box(X0 + 0.24, 0.4, 6.4, 0.42, 0.06, 1.3, col('#8a9a7c'), { r: 0.026, step: 0.1 }); solid(X0, 5.7, X0 + 0.46, 7.1);
  for (const [z, c, r] of [[5.98, '#e3b04f', 0.15], [6.3, '#c9574a', -0.12], [6.82, '#efe3cb', 0.1]]) { push(X0 + 0.13, 0.645, z, HP, -0.24, r); F.paper.model('cushion', { c: col(c) }); pop(); }
  for (const [z, s, n] of [[5.92, 0.8, 'tree'], [6.86, 0.72, 'pot']]) { push(X0 + 0.06, 0.9, z); if (n === 'pot') F.gloss.lathe(0, 0, 0, [[0.045, 0], [0.056, 0.05], [0.058, 0.09], [0.05, 0.09]], col('#d98a6a'), { seg: 18 }); mod(F, n, { s }); pop(); }
  // 後牆：長層板，上面放玩偶、書、相框；三角旗
  for (const [x, y, w] of [[-0.85, 1.42, 1.15], [-0.85, 1.86, 1.15]]) { B.wood.box(x, y, RD - 0.11, w, 0.026, 0.22, oakL); for (const s of [-1, 1]) B.metal.box(x + s * (w / 2 - 0.12), y - 0.09, RD - 0.02, 0.016, 0.09, 0.016, K.blk); }
  push(0, 0, RD, Math.PI); for (let i = 0; i < 5; i++) { push(0.4 + i * 0.135, 1.446, 0.11, rr(-0.3, 0.3)); mod(B, 'plush' + i % 3, { c: K.cute[(i * 2 + 1) % 7], s: 1.1 }); pop(); } { let x = 1.1; while (x < 1.36) { const w = rr(0.022, 0.04), h = rr(0.17, 0.23); B.gloss.box(x + w / 2, 1.446, 0.11, w, h, 0.15, col(pk(['#2f6f62', '#c9574a', '#e9dcc0', '#33506e', '#e3b04f'])), { r: 0.003 }); x += w + 0.003; } }
  for (const [x, w, h, u] of [[0.46, 0.2, 0.26, A.post[4]], [0.74, 0.26, 0.2, A.post[7]], [1.0, 0.18, 0.24, A.post[10]]]) { push(x, 1.886, 0.07, 0, -0.1); B.wood.box(0, 0, 0, w + 0.035, h + 0.035, 0.016, K.walD, { r: 0.004 }); B.paper.quad(0, h / 2 + 0.0175, 0.0095, w, h, u); pop(); } push(1.26, 1.886, 0.11); B.gloss.lathe(0, 0, 0, [[0.05, 0], [0.062, 0.05], [0.064, 0.1], [0.056, 0.1]], K.whi, { seg: 18 }); mod(B, 'pot', { s: 1.1 }); pop();
  for (const [x, y, w, u] of [[2.05, 2.28, 0.34, M.fu], [2.62, 2.2, 0.36, A.sticker[0]], [3.1, 2.3, 0.3, A.sticker[3]], [3.62, 1.55, 0.36, M.plants], [3.62, 2.12, 0.34, M.town]]) { const h = w * (u[3] - u[1]) / (u[2] - u[0]); B.wood.box(x, y - h / 2 - 0.02, 0.012, w + 0.04, h + 0.04, 0.02, oakL, { r: 0.004 }); B.paper.quad(x, y, 0.0235, w, h, u); } pop();
  { const p = [], q = i => { const t = i / 30; return [X0 + 0.06 + t * (-X0 - 0.2), 2.68 - Math.sin((t * 2 % 1) * Math.PI) * 0.17, RD - 0.05]; }; for (let i = 0; i <= 30; i++) p.push(q(i)); B.metal.tube(p, 0.004, K.whi, 4); const fc = ['#c9574a', '#efe3cb', '#e3b04f', '#2f6f62', '#e6a6a0'].map(c => col(c)); for (let i = 1; i < 30; i += 1.45) { const [x, y, z] = q(i), c = fc[Math.round(i / 1.45) % 5], uw = (AT.white[0] + AT.white[2]) / 2, vw = (AT.white[1] + AT.white[3]) / 2, v = (a, b) => B.paper.vert(x + a, y + b, z, 0, 0, -1, uw, vw, c), a = v(-0.065, 0), b = v(0.065, 0), d = v(0, -0.15); B.paper.x.push(a, b, d); } }
  // 龜背芋、吊燈
  push(-0.52, 0, 4.2, 0.6); for (const n of ['mon.pot', 'mon.leaf', 'mon.stem']) mod(F, n, { s: 1.08 }); pop(); solid(-0.76, 3.96, -0.28, 4.44);
  push(-2.0, 1.92, 5.5); mod(F, 'pend', { s: 1.05 }); mod(F, 'pend.rib', { s: 1.05 }); F.glow.ball(0, 0.1, 0, 0.055, 0.06, 0.055, col('#ffe0a8', 2), { seg: 14, n: 10 }); F.metal.cyl(0, 0.3, 0, 0.006, RH - 2.22, K.blk, { seg: 6 }); F.wood.cyl(0, 0.3, 0, 0.03, 0.05, K.walD, { seg: 12 }); pop();
  // 天花板與木樑
  C.wood.box(XM - 0.05, RH, (Z0 + RD) / 2, -X0 + 0.1, 0.05, RD - Z0, col('#efe6d6'), { r: 0, step: 0.3 }); for (let i = 0; i < 4; i++) C.wood.box(-0.7 - i * 0.95, RH - 0.11, (Z0 + RD) / 2, 0.09, 0.11, RD - Z0, oak);
  // 門洞木框與門簾
  for (const z of [XR.a, XR.b]) D.wood.box(-0.05, 0, z, 0.2, XR.h + 0.06, 0.09, K.wal, { r: 0.008 }); D.wood.box(-0.05, XR.h, (XR.a + XR.b) / 2, 0.2, 0.11, XR.b - XR.a + 0.2, K.wal, { r: 0.008 }); push(-0.05, XR.h - 0.02, (XR.a + XR.b) / 2, HP); D.cloth.model('noren', { c: col('#3f7a72') }); push(0, 0.012, -0.0); { const p = []; for (let i = 0; i <= 8; i++) p.push([-0.72 + i * 0.18, 0, 0]); D.wood.tube(p, 0.013, oak, 6); } pop(); for (const a of [0, Math.PI]) { push(0, -0.23, 0, a); D.paper.quad(0, 0, 0.045, 0.4, 0.315, M.noren); pop(); } pop();

  /* 布包架 */
  { const g = hr('u_tote'), x = -3.82, z0 = 4.02, z1 = 5.42, m = col('#2f2c2b'); for (const z of [z0, z1]) for (const s of [-1, 1]) g.metal.tube([[x + s * 0.2, 0, z], [x, 1.42, z]], 0.013, m, 8); g.metal.tube([[x, 1.42, z0 - 0.05], [x, 1.42, z1 + 0.05]], 0.014, m, 8); g.wood.box(x, 0.16, (z0 + z1) / 2, 0.38, 0.022, z1 - z0, oakL); const cs = ['#f3ead7', '#f3ead7', '#c9574a', '#f3ead7', '#3f6f66', '#f3ead7', '#e3b04f', '#f3ead7', '#33506e', '#f3ead7']; for (let i = 0; i < 10; i++) { const k = i % 6; push(x + rr(-0.02, 0.02), 1.265, z0 + 0.13 + i * 0.126, Math.PI + rr(-0.12, 0.12), 0, rr(-0.04, 0.04)); g.cloth.model('tote', { c: col(cs[i]), s: 1.12 }); mod(g, 'tote.strap', { c: col(cs[i]), s: 1.12 }); g.paper.quad(0, -0.21, 0.046, 0.18, 0.18, A.mini[k]); pop(); } for (let i = 0; i < 6; i++) { push(x + rr(-0.05, 0.05), 0.182, z0 + 0.16 + i * 0.22, HP + rr(-0.1, 0.1)); for (let j = 0; j < 3; j++) g.cloth.box(0, j * 0.03, 0, 0.19, 0.028, 0.27, col(cs[(i * 3 + j) % 10]), { r: 0.012 }); pop(); } tag('u_tote', [x - 0.24, z0 - 0.06, x + 0.24, z1 + 0.06]); }
  /* 馬克杯櫃 */
  { const g = hr('u_mug'), cx = -2.35, dz = RD - 0.21; push(cx, 0, dz, Math.PI); for (const s of [-1, 1]) g.wood.box(s * 0.76, 0, 0, 0.03, 1.62, 0.36, K.wal); g.wood.box(0, 0, -0.17, 1.52, 1.62, 0.016, K.walD); g.wood.box(0, 1.6, 0, 1.6, 0.03, 0.4, K.wal); for (const y of [0.52, 0.88, 1.24]) g.wood.box(0, y, 0, 1.5, 0.024, 0.34, K.wal); g.wood.box(0, 0.05, 0.0, 1.5, 0.47, 0.34, K.walD); for (let i = 0; i < 3; i++) { g.wood.box(-0.49 + i * 0.49, 0.09, 0.175, 0.46, 0.4, 0.016, K.wal, { r: 0.006 }); g.metal.ball(-0.49 + i * 0.49, 0.3, 0.19, 0.014, 0.014, 0.014, K.brass, { seg: 8, n: 6 }); } const cs = ['#fbf6ea', '#e9b7b0', '#fbf6ea', '#8fb0a4', '#fbf6ea', '#e6c06a', '#fbf6ea', '#7d93b5'].map(c => col(c)); for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { push(-0.63 + i * 0.18, 0.544 + r * 0.36, 0.07 + rr(-0.02, 0.02), rr(-0.25, 0.25)); const c = cs[(i * 3 + r * 5) % 8]; g.gloss.model('mug', { c, s: 1.32 }); g.gloss.model('mug.ear', { c, s: 1.32 }); mugArt(g.paper, (i + r * 2) % 6, 1.32); pop(); } for (const [x, s] of [[-0.55, 1], [0.5, 0.9]]) { push(x, 1.63, 0.02); mod(g, 'basket', { s }); mod(g, 'basket.rim', { s }); pop(); } push(0, 1.63, 0.05); mod(g, 'tree', { s: 1.3 }); pop(); pop(); tag('u_mug', [cx - 0.8, RD - 0.42, cx + 0.8, RD]); }
  /* 手作長桌 */
  { const g = hr('u_desk'), cx = -1.72, cz = 4.78, ty = 0.7; push(cx, 0, cz); g.wood.box(0, ty, 0, 1.6, 0.045, 0.72, oakL, { r: 0.012, step: 0.08 }); for (const x of [-0.72, 0.72]) for (const z of [-0.29, 0.29]) g.wood.box(x, 0, z, 0.055, ty, 0.055, oak); g.wood.box(0, ty - 0.09, 0, 1.44, 0.07, 0.56, oak); const y = ty + 0.045;
    for (const [x, z, c] of [[-0.42, -0.52, '#c9574a'], [0.42, -0.52, '#3f6f66'], [-0.42, 0.52, '#e3b04f'], [0.42, 0.52, '#c9574a']]) { g.wood.cyl(x, 0.4, z, 0.15, 0.03, oak, { seg: 22 }); g.cloth.lathe(x, 0.43, z, [[0.145, 0], [0.155, 0.02], [0.14, 0.045], [0.08, 0.055], [0, 0.056]], col(c), { seg: 22, cap: 0 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; g.wood.tube([[x + Math.sin(a) * 0.09, 0.4, z + Math.cos(a) * 0.09], [x + Math.sin(a) * 0.15, 0, z + Math.cos(a) * 0.15]], 0.014, oak, 6); } }
    for (const [x, z, a] of [[-0.42, -0.18, 0], [0.42, -0.18, 0], [-0.42, 0.18, Math.PI], [0.42, 0.18, Math.PI]]) { push(x, y, z, Math.PI + a + rr(-0.12, 0.12)); g.gloss.box(0, 0, 0, 0.42, 0.004, 0.28, col('#2f6f62'), { r: 0 }); g.paper.box(-0.075, 0.004, 0, 0.15, 0.012, 0.2, K.paperC, { r: 0.002 }); g.paper.box(0.075, 0.004, 0, 0.15, 0.012, 0.2, K.paperC, { r: 0.002, uv: pk(A.sticker), f: 'top' }); push(-0.075, 0.017, 0, 0, -HP); g.paper.quad(0, 0.02, 0, 0.09, 0.09, pk(A.mini)); for (let i = 0; i < 2; i++) g.paper.quad(0, -0.055 - i * 0.022, 0, 0.12, 0.016, pk(A.wash2)); pop(); push(0.18, 0.008, 0.06, 0.5, HP); g.gloss.cyl(0, 0, 0, 0.006, 0.15, pk(K.cute), { seg: 6 }); pop(); pop(); }
    for (let i = 0; i < 14; i++) roll(g.gloss, -0.13 + (i % 7) * 0.045 * 1.0, y + (i / 7 | 0) * 0.036, rr(-0.012, 0.012), 0.03, 0.034); g.gloss.cyl(0.74, y, 0.0, 0.04, 0.1, K.whi, { seg: 16 }); for (let i = 0; i < 8; i++) { push(0.74 + rr(-0.018, 0.018), y + 0.02, rr(-0.018, 0.018), 0, rr(-0.16, 0.16), rr(-0.16, 0.16)); g.gloss.cyl(0, 0, 0, 0.005, 0.17, pk(K.cute), { seg: 6 }); pop(); } push(-0.7, y, 0, 0.3); mod(g, 'plush1', { c: K.cute[1], s: 1.2 }); pop(); pop(); tag('u_desk', [cx - 0.8, cz - 0.5, cx + 0.8, cz + 0.5]); }

  /* 店裡後來才進的：告示牌、燈串、特大捲膠帶 */
  { const g = hr('u_notice'); push(2.36, 0, 0.44, Math.PI + 0.12); for (const s of [-1, 1]) { g.wood.box(s * 0.2, 0, 0, 0.034, 1.12, 0.034, K.pine); g.wood.box(s * 0.2, 0, 0, 0.05, 0.03, 0.3, K.pine); } push(0, 0.44, 0.02); g.wood.box(0, 0, 0, 0.46, 0.64, 0.022, K.pineL); for (const a of [0, Math.PI]) { push(0, 0.32, 0, a); g.paper.quad(0, 0, 0.0125, 0.42, 0.586, M.notice); pop(); } pop(); pop(); tag('u_notice', [2.18, 0.34, 2.54, 0.56]); }
  { const g = hr('u_lights'), cb = ['#ffd58a', '#ffb37a', '#ffe7b8'].map(c => col(c, 1.9)); for (const [ax, az, bx, bz] of [[0.05, 0.9, 6.35, 2.3], [6.35, 2.3, 0.05, 3.9], [0.05, 3.9, 6.35, 5.4]]) { const p = [], q = t => [lerp(ax, bx, t), 2.62 - Math.sin((t * 3 % 1) * Math.PI) * 0.2 - 0.02, lerp(az, bz, t)]; for (let i = 0; i <= 42; i++) p.push(q(i / 42)); g.metal.tube(p, 0.005, col('#3a2f28'), 4); for (let i = 1; i < 21; i++) { const [x, y, z] = q(i / 21); g.metal.cyl(x, y - 0.03, z, 0.012, 0.03, K.blk, { seg: 6 }); g.glow.ball(x, y - 0.058, z, 0.026, 0.032, 0.026, cb[i % 3], { seg: 8, n: 6 }); } } }
  { const g = hr('u_bigtape'), x = 1.1, z = -0.52, r = 0.32, h = 0.5; g.gloss.lathe(x, 0, z, [[0.17, 0], [r, 0], [r, h], [0.17, h]], W, { seg: 48, cap: 0, smooth: 0, uv: A.washi[4], at: 1, rep: 4, cf: k => k === 1 ? W : col('#ecdcc0') }); g.gloss.lathe(x, 0, z, [[0.17, h], [0.17, 0]], col('#c9ad80'), { seg: 48, cap: 0, smooth: 0 }); }
  // 牆擋路用的方塊；還沒打通時整間都不能進
  tag('u_room', [-0.13, Z0, 0, XR.a]); tag('u_room', [-0.13, XR.b, 0, RD]); tag('u_room', [-9, -2, -0.02, Z0]); seed = s0;
}
/* 杯子上的圖案：貼在圓弧上 */
function mugArt(b, k, s = 1) { const [u0, v0, u1, v1] = A.mini[k], r = 0.0452 * s, n = 7, id = []; for (let i = 0; i <= n; i++) { const t = i / n, a = (t - 0.5) * 1.5, x = Math.sin(a), z = Math.cos(a); id.push(b.vert(x * r, 0.018 * s, z * r, x, 0, z, lerp(u0, u1, t), v0, Batch.W), b.vert(x * r * 0.99, 0.08 * s, z * r * 0.99, x, 0, z, lerp(u0, u1, t), v1, Batch.W)); } for (let i = 0; i < n; i++) { const a = id[i * 2], c = id[i * 2 + 1], d = id[i * 2 + 2], e = id[i * 2 + 3]; b.x.push(a, d, e, a, e, c); } }

/* ---- 開牆、擋光、窗外 ---- */
const RX = {};
function finishRoom() {
  RX.o0 = LIGHT.order.length;   Object.assign(GR, finishShop(scene, MAT, GX)); const pick = (n, k, f) => { const b = GB[n][k], m = GR[n].children.find(q => q.name === n + '/' + k), x = []; for (let i = 0; i < b.x.length; i += 3) { const c = [0, 1, 2].map(q => (b.p[b.x[i] * 3 + q] + b.p[b.x[i + 1] * 3 + q] + b.p[b.x[i + 2] * 3 + q]) / 3); if (!f(c)) x.push(b.x[i], b.x[i + 1], b.x[i + 2]); } b.xc = x; return [m.geometry, m.geometry.index, new T.Uint32BufferAttribute(x, 1)]; };
  const hole = c => c[0] > -0.12 && c[0] < 0.06 && c[1] < XR.h && c[2] > XR.a && c[2] < XR.b; RX.cut = [pick('l', 'wall', hole), pick('l', 'wood', hole), pick('ext', 'gloss', c => c[0] < -1.2 && c[0] > -3.4 && c[2] > 3.5 && c[2] < 5.7)];
  const inv = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), g = RX.g = new T.Group(); for (const [x, y, z, w, h, d] of [[-2.15, RH + 0.05, 5.55, 4.3, 0.06, 3.9], [-2.15, 1.45, 3.62, 4.3, 2.9, 0.08], [-4.27, 1.45, 5.55, 0.06, 2.9, 3.9]]) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), inv); m.position.set(x, y, z); m.castShadow = true; g.add(m); }
  // 窗外：模糊的院子
  const vm = new T.MeshBasicMaterial({ fog: false, map: tx(cv(256, 256, (q, w, h) => { const d = q.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#dcebee'); d.addColorStop(0.55, '#eef0df'); d.addColorStop(1, '#a9c08d'); bg(q, w, h, d); q.filter = 'blur(7px)'; for (let i = 0; i < 26; i++) { q.fillStyle = ['#7fa46a', '#9dbb7c', '#5f8a57', '#c3d39a'][i % 4]; el(q, (i * 53) % 256, 150 + (i * 37) % 110, 26 + i % 5 * 6, 20 + i % 3 * 8); q.fill(); } })) }), v = new T.Mesh(new T.PlaneGeometry(1.5, 1.4), vm); v.rotation.y = HP; v.position.set(XR.x0 - 0.12, 1.5, 6.4); GR.xl.add(v); RX.view = vm;
  const s = new T.Mesh(new T.PlaneGeometry(6, 5.6), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: haloT(), color: 0x04120e, opacity: 0.7 })); s.rotation.x = -HP; s.position.set(-2.1, -0.076, 5.5); g.add(s); scene.add(g);
  for (const [id, x, z, w, d] of [['u_notice', 2.36, 0.44, 0.7, 0.5], ['u_bigtape', 1.1, -0.52, 0.95, 0.95], ['u_tote', -3.82, 4.72, 0.8, 1.9], ['u_mug', -2.35, 7.15, 2, 0.8], ['u_desk', -1.72, 4.78, 2.1, 1.5]]) { const b = blob(w, d, 0.4); b.position.set(x, 0.016, z); GR[id].add(b); }
}
/* 買了才開牆；太陽的影子範圍也跟著放大 */
function openRoom() {
  const on = has('u_room'); if (RX.on === on) return; RX.on = on; for (const [g, full, cut] of RX.cut) g.setIndex(on ? cut : full); RX.g.visible = on; const c = sun.shadow.camera, w = on ? 8.6 : 6.5; c.left = -w; c.right = w; c.updateProjectionMatrix();
}
/* 鏡頭在哪一邊，就收起擋住視線的牆 */
function cullRoom(q, out, mode) {
  const on = has('u_room') && !out, low = q.y < RH, inX = mode === 'fp' ? P.x < 0 : CAM.t.x < -0.05, ok = inX || q.x > 0; GR.xi.visible = on; GR.xl.visible = on && q.x > XR.x0; GR.xb.visible = on && q.z < RD; GR.xf.visible = on && q.z > XR.z0 && ok; GR.xr.visible = on && inX && q.x < -0.05; GR.xc.visible = on && low; GR.l.visible = q.x > 0 && !(on && inX && !low); GR.u_room.visible = on && ok; for (const u of ['u_tote', 'u_mug', 'u_desk']) GR[u].visible = has(u) && !out && (u !== 'u_mug' || q.z < RD); if (out) RX.g.visible = false; else RX.g.visible = has('u_room'); if (sky) RX.view.color.copy(sky.material.color);
}

/* ================= 工讀生 ================= */
const AIDE = { x: 2.1, z: 6.5, ci: 1 }, hired = ci => ci === AIDE.ci && has('u_helper'); // 貓熊來上班，就不會再當客人
let aide = null; // box = 牠手上那箱 {z, n}，錢已經付了
function makeAide() { const a = dressLulu(makeAnimal(LOOKS[AIDE.ci].id, { layers: touch ? 5 : 7, hat: '#c9574a' }), '#6f9080', '#5f7f70'); a.sh = blob(0.52, 0.52, 0.45); scene.add(a.sh); scene.add(a.root); a.root.scale.setScalar(0.84); a.hold = a.holdT = 0; a.root.visible = a.sh.visible = false; aide = { a, ci: AIDE.ci, aid: 1 }; aideHome(); }
function aideHome() { if (!aide) return; Object.assign(aide, { x: AIDE.x, z: AIDE.z,  ry: Math.PI, face: Math.PI, path: null, work: null, box: null, t: 1 }); setHand(aide.a, null); aide.a.happy = 0; }
const lowZ = (top, min = 1) => zs().filter(z => S.stock[z] <= top && canFill(z) >= min && !(P.box && P.box.z === z)).sort((a, b) => S.stock[a] - S.stock[b])[0];
function aideStep(dt) {
  if (!aide) return; const h = aide, on = has('u_helper') && !S.vent && !OUT.includes(S.st) && S.st !== 'day'; h.a.root.visible = h.a.sh.visible = on; if (!on) return; let v = 0; const busy = S.st === 'open' || MODAL.includes(S.st), go = (x, z, f) => { h.path = path(h.x, h.z, x, z) || [[x, z]]; h.cb = f; h.face = null; };
  if (h.path) { if (busy) { v = 1.7; if (follow(h, v, dt)) { h.path = null; const f = h.cb; h.cb = null; f && f(); } } }
  else if (busy && (h.t -= dt) <= 0) { h.t = 0.7; if (!aideJob(h, go) && Math.hypot(h.x - AIDE.x, h.z - AIDE.z) > 0.3) go(AIDE.x, AIDE.z, () => h.face = Math.PI); } /* 做什麼看 helper.js */
  h.ry = turn(h.ry, h.path ? h.want ?? h.ry : h.face ?? h.ry, 1 - Math.exp(-dt * 10)); const a = h.a; a.root.position.set(h.x, 0, h.z); a.root.rotation.y = h.ry; a.sh.position.set(h.x, 0.004, h.z); a.hold = lerp(a.hold, a.holdT, 1 - Math.exp(-dt * 9)); a.hand.rotation.y = a.mop > 0 ? Math.sin(a.mop / 0.4 * TAU) * 0.55 : 0; probeAt(h.x, h.z, a.uP.value); animate(a, dt, v, S.t);
}
