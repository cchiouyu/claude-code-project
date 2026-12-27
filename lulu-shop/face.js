/* 角色的臉：眼睛和嘴巴是一張一張畫出來的圖，貼在頭的曲面上（曲面在 animals.bin 的 xxx.eye、xxx.mouth），換表情就是換圖。
   EYES[形狀]＝眼睛怎麼畫；座標以眼睛半徑為 1、嘴巴以 mw 為 1，y 往上。 */
const FACET = {};
const LOOKAT = { shiba: { e: 'almond', ink: '#3a1d12', brow: 0 }, tora: { e: 'grump', ink: '#2a1812', iris: '#8a4a1c', brow: '#3b2519' }, grey: { ink: '#33231c', brow: '#6b6259' }, white: { ink: '#33201a', brow: '#d9b7a4' }, bear: { ink: '#2a1710', brow: '#6d3f22' }, fox: { ink: '#2a1710', brow: '#a9531a' }, panda: { ink: '#120d0c', brow: 0 }, mouse: { ink: '#2a1b17', brow: '#6a625d' }, sheep: { ink: '#2a1a14', brow: '#c9a58c' } };
/* 嚕嚕的眼睛：圓一點的杏仁形，幾乎整顆是深棕色，下半圈透出暖暖的棕光；白眼珠只在外側眼角露一點點，不然會像在瞪人。
   大光點在左上、小光點在右下。gz＝往哪邊看（-1 畫面左、0 前面、1 畫面右） */
function luluEye(mood, side, gz = 0) {
  const ink = '#3a1a10', asp = MOD.shiba.er[1] / MOD.shiba.er[0];
  return cv(256, 256, g => {
    g.translate(128, 128); g.scale(60, -58); g.lineCap = g.lineJoin = 'round';
    const line = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); }, dot = (x, y, r, a = 1) => { g.globalAlpha = a; g.fillStyle = '#fffdf8'; g.beginPath(); g.ellipse(x, y, r, r / asp, 0, 0, TAU); g.fill(); g.globalAlpha = 1; };
    /* 粗細會變的弧線：中間粗、兩頭細 */
    const arc = (P, w0, w1, c = ink) => { const n = 28, at = t => { const u = 1 - t; return [0, 1].map(i => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]); }; g.fillStyle = c; for (let i = 0; i <= n * 4; i++) { const t = i / n / 4, [x, y] = at(t), r = lerp(w0, w1, Math.sin(Math.PI * Math.pow(t, 0.8))) / 2; g.beginPath(); g.ellipse(x, y, r, r / Math.sqrt(asp), 0, 0, TAU); g.fill(); } };
    if (mood === 'joy') return arc([[-0.88, -0.3], [-0.55, 0.85], [0.55, 0.85], [0.92, -0.22]], 0.17, 0.36);
    if (mood === 'blink') return arc([[-0.86, 0.02], [-0.45, -0.62], [0.45, -0.62], [0.94, 0.14]], 0.15, 0.3);
    /* 上眼皮的高度：平常全開 */
    const top = mood === 'sleepy' ? [0.02, 0.12, 0.1, -0.02] : mood === 'angry' ? [-0.05, 0.22, 0.75, 0.7] : mood === 'sad' ? [0.2, 1.1, 0.7, -0.1] : [0, 1.16, 1.2, 0.26], low = mood === 'sleepy' ? -0.98 : mood === 'smile' ? -0.98 : -1.04;
    const T4 = [[-0.9, top[0]], [-0.68, top[1]], [0.52, top[2]], [0.96, top[3]]], body = () => { g.beginPath(); g.moveTo(...T4[0]); g.bezierCurveTo(...T4[1], ...T4[2], ...T4[3]); g.bezierCurveTo(0.9, low * 0.86, 0.42, low, 0, low); g.bezierCurveTo(-0.5, low, -0.86, low * 0.7, ...T4[0]); g.closePath(); };
    const X = gz * side * 0.17, ix = -0.05 + X, iy = -0.02, rx = 0.84, ry = 0.98;
    g.save(); body(); g.fillStyle = '#fff3e4'; g.fill(); g.clip();
    g.fillStyle = '#2a120b'; g.beginPath(); g.ellipse(ix, iy, rx, ry, 0, 0, TAU); g.fill();
    { const G = g.createRadialGradient(ix, iy - 0.62, 0.02, ix, iy - 0.42, 0.82); G.addColorStop(0, '#b5622b'); G.addColorStop(0.45, '#7a3c1c'); G.addColorStop(1, 'rgba(42,18,11,0)'); g.fillStyle = G; g.beginPath(); g.ellipse(ix, iy, rx * 0.93, ry * 0.94, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#160906'; g.beginPath(); g.ellipse(ix, iy + 0.12, rx * 0.56, ry * 0.58, 0, 0, TAU); g.fill();
    { const G = g.createLinearGradient(0, 0.95, 0, 0.1); G.addColorStop(0, 'rgba(20,8,5,.75)'); G.addColorStop(1, 'rgba(20,8,5,0)'); g.fillStyle = G; g.fillRect(-1.2, 0.1, 2.4, 1.2); }
    const hy = mood === 'sleepy' ? -0.2 : mood === 'angry' ? 0.12 : mood === 'sad' ? 0.24 : 0.36; dot(ix - side * 0.3, iy + hy, mood === 'sleepy' ? 0.15 : mood === 'angry' ? 0.18 : 0.265); dot(ix + side * 0.32, iy - 0.44, 0.115, 0.85); if (mood === 'sad') dot(ix - side * 0.05, iy - 0.62, 0.09, 0.8); g.restore();
    /* 下緣只淡淡一條，上眼皮才是主線，外側尾巴微微翹 */
    line('rgba(74,34,20,.7)', 0.075, () => { g.moveTo(...T4[3]); g.bezierCurveTo(0.9, low * 0.86, 0.42, low, 0, low); g.bezierCurveTo(-0.5, low, -0.86, low * 0.7, ...T4[0]); });
    arc([T4[0], T4[1], T4[2], [T4[3][0] + 0.12, T4[3][1] + (mood === 'smile' ? 0.1 : 0.02)]], 0.1, 0.24);
    if (mood === 'angry') arc([[-0.95, 0.72], [-0.4, 1.3], [0.2, 1.55], [0.9, 1.62]], 0.12, 0.26, '#7a3515'); if (mood === 'sad') arc([[-0.65, 1.78], [-0.2, 1.75], [0.25, 1.6], [0.6, 1.3]], 0.1, 0.2, '#7a3515');
  });
}
function eyeArt(id, mood, side) {
  const L = LOOKAT[id], al = L.e === 'almond', gr = L.e === 'grump', m = MOD[id], asp = m.er[1] / m.er[0];
  return cv(256, 256, g => {
    g.translate(128, 128); g.scale(64, -64); g.lineCap = g.lineJoin = 'round'; const line = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); };
    /* 外形：x 正的那邊是外側眼角 */
    const shape = () => { g.beginPath(); if (al || gr) { g.moveTo(-1, -0.12); g.bezierCurveTo(-0.7, 0.75, 0.25, 1.15, 1, gr ? 0.45 : 0.42); g.bezierCurveTo(0.95, -0.5, 0.35, -1, -0.15, -0.95); g.bezierCurveTo(-0.6, -0.9, -0.85, -0.5, -1, -0.12); } else g.ellipse(0, 0, 0.97, 0.97, 0, 0, TAU); g.closePath(); };
    if ((mood === 'joy' && al) || mood === 'blink') { const u = mood === 'joy' ? 1 : -0.75; line(L.ink, al ? 0.34 : 0.2, () => { g.moveTo(-0.85, -0.2 * u); g.quadraticCurveTo(0, 0.95 * u, 0.85, -0.2 * u); }); if (m.lash) line(L.ink, 0.09, () => { g.moveTo(0.85, -0.2 * u); g.lineTo(1.15, 0.05); }); }
    else {
      g.save(); shape(); g.fillStyle = al || gr ? '#fff6ea' : '#f6e6d6'; g.fill(); g.clip();
      const ix = al ? 0.02 : gr ? 0 : -0.07, iy = al || gr ? 0.02 : 0, rx = al ? 0.8 : gr ? 0.6 : 0.92, ry = al || gr ? rx / asp : 0.94, G = g.createRadialGradient(ix, iy - ry * 0.45, 0.05, ix, iy, Math.max(rx, ry)); G.addColorStop(0, L.iris || '#6e3f22'); G.addColorStop(0.6, L.iris ? '#5a2c12' : '#3a1d12'); G.addColorStop(1, '#170b08'); g.fillStyle = G; g.beginPath(); g.ellipse(ix, iy, rx, ry, 0, 0, TAU); g.fill(); g.fillStyle = '#0d0605'; g.beginPath(); g.ellipse(ix, iy + 0.05, rx * 0.6, ry * 0.62, 0, 0, TAU); g.fill();
      /* 光點：兩隻眼睛都在畫面的左上 */ g.fillStyle = '#fff'; const hx = -side * rx * 0.36; g.beginPath(); g.ellipse(ix + hx, iy + ry * 0.36, rx * 0.21, rx * 0.21 / asp, 0, 0, TAU); g.fill(); g.globalAlpha = 0.55; g.beginPath(); g.ellipse(ix - hx * 1.1, iy - ry * 0.42, rx * 0.1, rx * 0.1 / asp, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.restore();
      shape(); g.strokeStyle = L.ink; g.lineWidth = al || gr ? 0.13 : 0.07; g.stroke();
      /* 眼皮：生氣往鼻子斜下去，難過和想睡往外垂 */
      const lid = mood === 'angry' ? [-0.02, 0.8] : mood === 'sleepy' ? [0.12, 0.02] : mood === 'sad' ? [0.95, 0.45] : mood === 'phone' ? [0.28, 0.2] : gr ? mood === 'joy' ? [0.55, 0.42] : [0.12, 0.62] : null;
      if (lid) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(-1.6, lid[0] - (lid[1] - lid[0]) * 0.3); g.lineTo(1.6, lid[1] + (lid[1] - lid[0]) * 0.3); g.lineTo(1.6, 1.9); g.lineTo(-1.6, 1.9); g.fill(); g.globalCompositeOperation = 'source-over'; line(L.ink, al || gr ? 0.2 : 0.14, () => { g.moveTo(-0.95, lid[0]); g.lineTo(1.0, lid[1]); }); }
      else if (al) line(L.ink, 0.17, () => { g.moveTo(-0.98, -0.08); g.bezierCurveTo(-0.7, 0.75, 0.25, 1.15, 1.02, 0.45); });
      else if (m.lash) line(L.ink, 0.085, () => { g.moveTo(0.62, 0.76); g.quadraticCurveTo(0.85, 0.82, 0.98, 1); g.moveTo(0.82, 0.52); g.quadraticCurveTo(1.02, 0.55, 1.18, 0.7); });
    }
    /* 眼淚：下眼皮含著一汪，外側掛一滴 */
    if (mood === 'sad' && !al) { const drop = (x, y, r) => { g.beginPath(); g.moveTo(x, y + r * 1.9); g.bezierCurveTo(x + r * 0.5, y + r, x + r, y + r * 0.5, x + r, y); g.arc(x, y, r, 0, Math.PI, true); g.bezierCurveTo(x - r, y + r * 0.5, x - r * 0.5, y + r, x, y + r * 1.9); g.closePath(); }, wet = f => { f(); g.fillStyle = 'rgba(222,238,246,.92)'; g.fill(); g.strokeStyle = 'rgba(122,160,184,.75)'; g.lineWidth = 0.05; g.stroke(); }, sh = (x, y, a, b) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }, k = gr ? 0.75 : 1;
      wet(() => { g.beginPath(); g.moveTo(-0.75, -0.6 * k); g.quadraticCurveTo(0, -1.05 * k, 0.85, -0.5 * k); g.bezierCurveTo(1.2, -0.75, 1.0, -1.2, 0.55, -1.15); g.quadraticCurveTo(0.2, -1.12, 0, -1.2); g.bezierCurveTo(-0.5, -1.35, -1.0, -1.0, -0.75, -0.6 * k); g.closePath(); }); sh(-0.45, -0.95, 0.13, 0.08); sh(0.72, -0.86, 0.12, 0.08); wet(() => drop(0.72, -1.62, 0.2)); sh(0.66, -1.58, 0.06, 0.08); }
    /* 眉毛 */
    const bc = L.brow || (mood === 'angry' || mood === 'sad' ? (id === 'panda' ? '#8d8078' : '#7a3515') : 0), h = al ? 1.5 : gr ? 1.25 : 1.5; if (bc) line(bc, gr || mood === 'angry' ? 0.24 : 0.13, () => { if (gr && (mood === 'joy' || mood === 'sad')) { const u = mood === 'joy' ? 0 : 1; g.moveTo(-0.8, h - 0.25 + 0.4 * u); g.quadraticCurveTo(0, h + 0.15, 0.9, h - 0.05 - 0.35 * u); } else if (mood === 'angry' || gr) { const k = mood === 'angry' ? 1 : 0.65; g.moveTo(-0.95, h - 0.75 * k); g.quadraticCurveTo(-0.1, h - 0.1, 0.9, h + 0.15); } else if (mood === 'sad') { g.moveTo(-0.7, h + 0.25); g.quadraticCurveTo(0, h + 0.12, 0.55, h - 0.2); } else { g.moveTo(-0.45, h); g.quadraticCurveTo(0.05, h + 0.3, 0.55, h + 0.02); } });
  });
}
function mouthArt(id, mood) {
  const m = MOD[id], L = LOOKAT[id], W = m.mw, s = 256 / 1.35, big = !!m.laugh;
  return cv(512, 436, g => {
    g.translate(256, 218); g.scale(s, -s); g.translate(0, 0.12); g.lineCap = g.lineJoin = 'round'; const C = L.ink, line = (w, f) => { g.strokeStyle = C; g.lineWidth = w; g.beginPath(); f(); g.stroke(); }, ny = (m.nose[0] - HY0 - m.my - m.nose[2] * 0.7) / W, w = 0.075;
    const top = (d = 1) => { g.moveTo(-0.82 * d, 0.2); g.quadraticCurveTo(-0.55 * d, -0.13, -0.27 * d, -0.1); g.quadraticCurveTo(-0.06, -0.08, 0, 0.08); g.quadraticCurveTo(0.06, -0.08, 0.27 * d, -0.1); g.quadraticCurveTo(0.55 * d, -0.13, 0.82 * d, 0.2); };
    line(w, () => { g.moveTo(0, ny); g.lineTo(0, 0.06); });
    const mouth = (hw, d) => { const p = () => { g.beginPath(); g.moveTo(-hw, -0.02); g.quadraticCurveTo(-hw * 0.5, -0.12, 0, 0.04); g.quadraticCurveTo(hw * 0.5, -0.12, hw, -0.02); g.bezierCurveTo(hw * 0.95, -d * 0.85, hw * 0.45, -d * 1.05, 0, -d * 1.05); g.bezierCurveTo(-hw * 0.45, -d * 1.05, -hw * 0.95, -d * 0.85, -hw, -0.02); g.closePath(); }; g.save(); p(); g.fillStyle = '#7e221c'; g.fill(); g.save(); g.clip(); g.fillStyle = '#ee6b60'; g.beginPath(); g.ellipse(0, -d * 0.98, hw * 0.72, d * 0.5, 0, 0, TAU); g.fill(); if (id === 'mouse') { g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(-0.13, -0.24, 0.26, 0.3, 0.05); g.fill(); } g.restore(); p(); g.strokeStyle = '#4a1512'; g.lineWidth = w * 0.8; g.stroke(); g.restore(); };
    if (mood === 'yawn') { const o = () => { g.beginPath(); g.ellipse(0, -0.4, 0.4, 0.52, 0, 0, TAU); }; o(); g.fillStyle = '#7e221c'; g.fill(); g.save(); g.clip(); g.fillStyle = '#ee6b60'; g.beginPath(); g.ellipse(0, -0.82, 0.34, 0.3, 0, 0, TAU); g.fill(); g.restore(); o(); g.strokeStyle = '#4a1512'; g.lineWidth = 0.06; g.stroke(); }
    else if (mood === 'sad') line(w * 1.2, () => { g.moveTo(-0.36, -0.26); g.quadraticCurveTo(0, 0.12, 0.36, -0.26); });
    else if (mood === 'angry' || (id === 'tora' && mood === 'smile')) line(w * 1.25, () => { const k = mood === 'angry' ? 1 : 0.6; g.moveTo(-0.62, -0.1 - 0.24 * k); g.quadraticCurveTo(-0.3, 0.03, 0, 0.03); g.quadraticCurveTo(0.3, 0.03, 0.62, -0.1 - 0.24 * k); });
    else if (mood === 'open') { mouth(0.56, 0.95); line(w, top); }
    else if (mood === 'joy' && id === 'grey') line(w, () => top(1.05)); else if (mood === 'joy' && id === 'tora') { mouth(0.85, 1.05); line(w * 1.2, () => top(1.25)); } else if (mood === 'joy') { mouth(big ? 0.6 : 0.5, big ? 0.92 : 0.7); line(w, () => top(big ? 1 : 0.8)); }
    else { if (big) mouth(0.52, 0.64); line(w, () => top(big ? 1 : 0.72)); }
  });
}
const HY0 = 0.8, faceTex = (id, what, mood, side = 1) => FACET[id + what + mood + side] ||= tx(what === 'eye' ? id === 'shiba' ? luluEye(mood[0] === '@' ? 'smile' : mood, side, mood[0] === '@' ? +mood.slice(1) : 0) : eyeArt(id, mood, side) : mouthArt(id, mood), 0, 4);
/* 裝上臉。回傳的 F.open.visible、setMood 用法跟以前一樣 */
function makeFace(A, id, hd, M) {
  const m = MOD[id], F = A.F = {}, eyes = [], mat = t => M(lit(new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.75, envMapIntensity: 0.05 })));
  for (const s of [1, -1]) { const mt = mat(faceTex(id, 'eye', 'smile', s)), e = new T.Mesh(geoOf(MOD[id + '.eye']), mt); e.position.set(m.ec[0] * s, m.ec[1], m.ec[2]); e.scale.x = s; e.renderOrder = 2; e.userData.s = s; hd.add(e); eyes.push(e); }
  const mo = new T.Mesh(geoOf(MOD[id + '.mouth']), mat(faceTex(id, 'mouth', 'smile'))); mo.renderOrder = 2; hd.add(mo); let mouth, eye, shut = false, open = false, gz = 0;
  const put = () => { const q = shut && eye !== 'joy' ? 'blink' : eye; eyes.forEach(e => e.material.map = faceTex(id, 'eye', q === 'smile' && gz ? '@' + gz : q, e.userData.s)); mo.material.map = faceTex(id, 'mouth', open ? 'open' : mouth); };
  F.open = { get visible() { return open; }, set visible(v) { open = v; put(); } }; A.blinkOn = v => { if (v !== shut) { shut = v; put(); } }; A.gaze = v => { if (v !== gz) { gz = v; put(); } };
  A.setMood = s => { A.mood = s; open = false; eye = s; mouth = s === 'sleepy' ? 'yawn' : s === 'phone' ? 'smile' : s; A.bl.opacity = s === 'angry' ? 0.85 : s === 'sad' ? 0.25 : 0; put(); };
  /* 鼻子 */ const [y, w, h, z] = m.nose, n = new T.Mesh(FUR.ball, M(lit(new T.MeshStandardMaterial({ color: col({ dark: '#2a1a15', pink: '#ee9088', red: '#e0665a', brick: '#c4604a' }[m.no]), roughness: 0.28, envMapIntensity: 0.4 })))); n.position.set(0, y, z + 0.004); n.scale.set(w, h, 0.019); hd.add(n);
  if (id === 'mouse') { const b = new Batch(); for (const s of [-1, 1]) for (const v of [-0.12, 0.05, 0.22]) b.tube([[s * 0.07, 0.725, 0.215], [s * 0.24, 0.725 + v * 0.24, 0.19]], [0.0016, 0.0007], col('#f4ece2'), 4); hd.add(new T.Mesh(b.geo(), M(lit(new T.MeshStandardMaterial({ vertexColors: true }))))); }
  /* 生氣時臉更紅 */ const [bx, by, bz, br] = m.blush, c = tx(cv(64, 64, g => { const G = g.createRadialGradient(32, 32, 2, 32, 32, 31); G.addColorStop(0, 'rgba(255,255,255,1)'); G.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = G; g.fillRect(0, 0, 64, 64); })); A.bl = new T.MeshBasicMaterial({ color: col('#e8412f'), alphaMap: c, map: c, transparent: true, opacity: 0, depthWrite: false }); for (const s of [-1, 1]) { const q = new T.Mesh(new T.PlaneGeometry(br * 3.3, br * 2.8), A.bl); q.position.set(s * bx, by, bz + 0.016); q.rotation.y = s * 0.72; q.renderOrder = 1; hd.add(q); }
  A.setMood('smile');
}
