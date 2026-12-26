/* 設計包「動作圖」裡的動作：付錢、跺腳冒煙、小灰鼠翻抽屜、坐在地上滑手機。
   models.js 的 animate 每一格會叫 actPose；平常不做這些動作時幾乎不花時間。
   a.give：1 遞錢、2 遞手機（每一格都要重設）；a.tip：翻抽屜還剩幾秒。 */
const puffT = once(() => tx(cv(64, 64, g => { for (const [x, y, r] of [[24, 38, 15], [40, 38, 15], [32, 26, 16], [32, 40, 16]]) { const G = g.createRadialGradient(x, y - 3, 1, x, y, r); G.addColorStop(0, 'rgba(255,252,246,1)'); G.addColorStop(0.75, 'rgba(244,234,222,.95)'); G.addColorStop(1, 'rgba(226,210,194,0)'); g.fillStyle = G; g.fillRect(0, 0, 64, 64); } })));
const coinModel = once(() => { const b = new Batch(), y = col('#e9b53a'), d = col('#c98a1e'); for (const [x, h, z, r] of [[0, 0, 0, 0.3], [0.034, -0.044, 0.012, -0.5], [0.004, -0.092, 0.02, 0.9]]) { push(x, h, z, r, 0.35); b.lathe(0, -0.004, 0, [[0, 0], [0.033, 0], [0.035, 0.002], [0.035, 0.008], [0.033, 0.01], [0, 0.01]], y, { seg: 18 }); b.lathe(0, 0.0065, 0, [[0.022, 0], [0.025, 0]], d, { seg: 16, cap: 0 }); pop(); } return solo(b, MAT.itemG); });
const drawerModel = once(() => { const b = new Batch(), w = col('#d79a52'), i = col('#b97b3a'); b.box(0, 0, 0, 0.34, 0.012, 0.2, i); for (const s of [-1, 1]) { b.box(0, 0, s * 0.1, 0.36, 0.13, 0.018, w, { r: 0.005 }); b.box(s * 0.172, 0, 0, 0.018, 0.13, 0.2, w, { r: 0.005 }); } b.ball(0, 0.065, 0.118, 0.018, 0.018, 0.014, col('#f0d9a8'), { seg: 12, n: 8 }); return solo(b, MAT.itemP); });

function actPose(a, b, dt, t, H) {
  const rg = a.rage || 0, still = a.amp < 0.2;
  /* 付錢：右手伸出來 */
  const G = a.gv = lerp(a.gv || 0, a.give ? 1 : 0, 1 - Math.exp(-dt * 9)); if (a.give && a.gk !== a.give) { a.gk = a.give; a.gm && a.gm.removeFromParent(); a.gm = a.give > 1 ? phoneModel() : coinModel().clone(); a.gm.position.set(0.02, a.give > 1 ? 0.02 : -0.055, a.give > 1 ? 0 : 0.015); a.gh ||= (g => { b.foreR.add(g); g.position.set(-0.1, -0.155, 0.1); return g; })(new T.Group()); a.gh.add(a.gm); } a.give = 0;
  if (a.gh) { a.gh.visible = G > 0.1; if (G > 0.01) { const [u, f] = a.pay, m = (o, r) => { o.rotation.x = lerp(o.rotation.x, r[0], G); o.rotation.y = lerp(o.rotation.y, r[1], G); o.rotation.z = lerp(o.rotation.z, r[2], G); }; m(b.armR, u); m(b.foreR, f); b.foreR.rotation.x += Math.sin(t * 3) * 0.03 * G; b.chest.rotation.x += 0.05 * G; a.gh.quaternion.copy(b.chest.quaternion).premultiply(Q0.copy(b.armR.parent.quaternion).multiply(b.armR.quaternion).multiply(b.foreR.quaternion).invert()); } }
  /* 跺腳：每踩一下，腳邊冒三團煙 */
  const on = rg && still && !a.sit && !a.out; if (on || a.puffs) {
    if (!a.puffs) a.puffs = [0, 1, 2, 3].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: puffT(), transparent: true, depthWrite: false })); a.root.add(s); return s; });
    const w = rg > 1 ? 13 : 8, u = ((t * w + a.ph - Math.PI) / TAU % 1 + 1) % 1; a.puffs.forEach((s, i) => { const q = u * 1.7, v = on && !calm && q < 1; s.visible = v; if (!v) return; const e = i * 1.25 - 2.2, r = 0.13 + q * 0.24; s.position.set(-0.11 + Math.cos(e) * r, 0.045 + q * 0.09, 0.09 + Math.sin(e + 2.2) * r * 0.7); s.scale.setScalar((0.1 + q * 0.17) * (rg > 1 ? 1.15 : 0.85)); s.material.opacity = 0.9 * (1 - q); });
  }
  /* 小灰鼠翻抽屜：跪著，一手掀抽屜、一手往上甩 */
  if (a.tip > 0 || a.tk > 0.01) {
    a.tip = Math.max(0, (a.tip || 0) - dt); const K = a.tk = lerp(a.tk || 0, a.tip > 0 ? 1 : 0, 1 - Math.exp(-dt * 12)), d = a.dw ||= (g => { a.root.add(g); return g; })(drawerModel().clone()), s = Math.sin(t * 11); d.visible = K > 0.3; d.position.set(-0.13, 0.15 + Math.abs(s) * 0.03, 0.36); d.rotation.set(0.75 + s * 0.12, -0.35, -0.28); if (a.prop) a.prop.visible = false;
    b.hips.position.y = lerp(b.hips.position.y, 0.17, K); b.hips.rotation.x = lerp(b.hips.rotation.x, 0.12, K); for (const n of ['legL', 'legR']) b[n].rotation.x = lerp(b[n].rotation.x, 1.35, K); b.chest.rotation.x += 0.2 * K; b.head.rotation.x = lerp(b.head.rotation.x, -0.12, 0.4 * K); b.head.rotation.z += 0.12 * K; const [ul, fl] = a.up[0]; b.armL.rotation.set(lerp(b.armL.rotation.x, ul[0], K), ul[1] * K, ul[2] * K + s * 0.15 * K); b.foreL.rotation.set(lerp(b.foreL.rotation.x, fl[0], K), fl[1] * K, fl[2] * K); b.armR.rotation.set(lerp(b.armR.rotation.x, -0.95, K), 0, -0.1 * K); b.foreR.rotation.set(lerp(b.foreR.rotation.x, -0.5, K), 0, 0);
  }
}
const Q0 = new T.Quaternion();

/* ---- 翻抽屜時飛出來的紙 ---- */
let sheets = [];
const sheetT = once(() => ['#f8e6cf', '#f4b9b2', '#f6e9c8', '#cfe3d2'].map((c, i) => tx(cv(96, 96, g => { g.fillStyle = c; g.fillRect(0, 0, 96, 96); for (let k = 0; k < 13; k++) motif(g, i % 2 ? 'leaf' : 'flower', (k * 37) % 96, (k * 53) % 96, 24); }))));
function flingPaper(x, z) { if (calm) return; for (let i = 0; i < 7; i++) { const w = 0.1 + R2() * 0.05, m = new T.Mesh(new T.PlaneGeometry(w, w * 1.35, 3, 1), new T.MeshBasicMaterial({ map: sheetT()[i % 4], color: '#e9ddce', side: 2, transparent: true })); const p = m.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.cos(p.getX(k) / w * Math.PI) * 0.02); const a = R2() * TAU, v = 0.35 + R2() * 0.55; m.position.set(x, 0.25, z); scene.add(m); sheets.push({ m, v: [Math.cos(a) * v, 1.7 + R2() * 0.9, Math.sin(a) * v], r: [R2() * 6 - 3, R2() * 6 - 3, R2() * 4 - 2], t: 0 }); } }
function actPost(dt) { for (const q of sheets.slice()) { const p = q.m.position; q.t += dt; if (p.y > 0.012) { q.v[1] = Math.max(-0.75, q.v[1] - dt * 3.4); p.x += (q.v[0] + Math.sin(q.t * 6 + q.r[0]) * 0.2) * dt; p.y += q.v[1] * dt; p.z += q.v[2] * dt; q.m.rotation.x += q.r[0] * dt; q.m.rotation.y += q.r[1] * dt; q.m.rotation.z += q.r[2] * dt; if (p.y <= 0.012) { p.y = 0.012 + R2() * 0.004; q.m.rotation.set(-HP, 0, q.m.rotation.z); } } if (q.t > 2.6) q.m.material.opacity = Math.max(0, 1 - (q.t - 2.6) * 2); if (q.t > 3.1) { scene.remove(q.m); q.m.geometry.dispose(); q.m.material.dispose(); sheets.splice(sheets.indexOf(q), 1); } } }
