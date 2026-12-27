/* 教訓奧客的另外兩招：拿印章蓋他（S.aim 3）、拿貼紙貼他（S.aim 4）。先選一招，再點人，跟丟膠帶一樣（rude.js 的 grab）。
   印章：嚕嚕要走到他旁邊才蓋得到，一定蓋得中，一下抵兩下。貼紙：遠遠就能貼，他閃不掉，一下算一下，但出手比較慢。
   印泥和貼紙真的會留在客人身上，跟著他一起動，一路帶到門外；下一次來店裡才會乾淨（calmDown → wipe）。 */
/* v 是動詞，n 是按鈕上的名字，ic 是圖。每一招的好處和代價寫在 index.html 的 #tray；5 是勸導 */
const WAY = [, { v: '丟', n: '丟膠帶', ic: '0-0' }, { v: '罵', n: '罵人', ic: 'roar' }, { v: '蓋', n: '蓋印章', ic: '2-1' }, { v: '貼', n: '貼貼紙', ic: '1-0' }, { v: '勸', n: '勸導', ic: 'soft' }];
const powOf = k => k === 3 ? 2 : k === 4 || k === 2 ? 1 : hitP();
const stampBtn = () => trick(3), stickBtn = () => trick(4);

/* ---- 圖：紅印泥 8 款、貼紙 12 款 ---- */
const MK = { n: 0 };
function markArt() {
  if (MK.ink) return; const ci = cv(1024, 512), cs = cv(1024, 768); MK.ink = tx(ci, 0, 1); MK.ink.generateMipmaps = false; MK.ink.minFilter = T.LinearFilter; MK.stk = tx(cs);
  const draw = () => { drawInk(ci.getContext('2d')); drawStk(cs.getContext('2d')); MK.ink.needsUpdate = MK.stk.needsUpdate = true; }; draw(); /* 字型要用到才下載，抓到再畫一次 */ document.fonts.load('40px Iansui', '奧客退貨吵不行拒絕哼壞NG').then(draw).catch(() => { });
}
function drawInk(g) {
  g.clearRect(0, 0, 1024, 512); g.strokeStyle = g.fillStyle = '#000'; const C = '#000', bold = (s, y, z, o) => { txt(g, s, 0, y, z, C, o); g.lineWidth = z * 0.07; g.lineJoin = 'round'; g.strokeText(s, 0, y); }, box = (r, s = 104) => { for (const [d, w] of [[0, 17]]) { g.lineWidth = w; g.beginPath(); g.roundRect(-s + d, -s + d, (s - d) * 2, (s - d) * 2, Math.max(4, r - d)); g.stroke(); } }, ring = () => { for (const [r, w] of [[105, 17]]) { g.lineWidth = w; el(g, 0, 0, r); g.stroke(); } };
  const paw = () => { el(g, 0, 26, 50, 41); g.fill(); for (const [x, y, r] of [[-60, -14, 18], [-23, -52, 20], [23, -52, 20], [60, -14, 18]]) { el(g, x, y, r, r * 1.25); g.fill(); } };
  const F = [() => { g.lineWidth = 15; g.beginPath(); g.roundRect(-116, -64, 232, 128, 20); g.stroke(); bold('奧客', 3, 98); }, () => { ring(); paw(); }, () => { ring(); bold('NG', 7, 104, { f: F2 }); }, () => { box(24); bold('退', -43, 92); bold('貨', 47, 92); }, () => { ring(); bold('吵', 4, 134); }, () => { box(24); bold('拒', -43, 92); bold('絕', 47, 92); }, () => { ring(); bold('哼', 4, 134); }, () => { ring(); paw(); }];
  F.forEach((f, i) => { g.save(); g.translate(128 + i % 4 * 256, 128 + (i >> 2) * 256); f(); g.restore(); }); /* 印泥沒沾勻的小白點 */ g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 620; i++) { g.globalAlpha = 0.3 + Math.random() * 0.5; el(g, Math.random() * 1024, Math.random() * 512, 1 + Math.random() * 3.4); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
/* 每張貼紙外面留一圈白邊，像照著圖案剪下來的 */
function drawStk(g) {
  g.clearRect(0, 0, 1024, 768); const word = (s, bg, z) => o => { el(o, 0, 0, 43); o.fillStyle = bg; o.fill(); txt(o, s, 0, 3, z, '#fffaf0'); }, star = o => { o.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - HP, r = i % 2 ? 22 : 46; o.lineTo(Math.cos(a) * r, Math.sin(a) * r); } o.closePath(); o.lineJoin = 'round'; o.lineWidth = 7; o.fillStyle = o.strokeStyle = '#f2b632'; o.fill(); o.stroke(); }, heart = o => { o.fillStyle = '#e8607a'; o.fill(new Path2D('M0 40C-62-4-40-42-18-38C-8-36-2-28 0-22C2-28 8-36 18-38C40-42 62-4 0 40Z')); };
  const F = [...KINDS.map(k => o => { if (k[0] === 'rabbit') o.translate(0, 11); o.scale(0.92, 0.92); motif(o, k[0], 0, 0, 100); }), star, word('哼', '#4d83b8', 60), heart, word('NG', '#c8382e', 46), word('壞', '#5f8f55', 60), word('吵', '#d9822b', 60)];
  F.forEach((f, i) => { const c = cv(256, 256, o => { o.translate(128, 128); o.scale(2.05, 2.05); f(o); }), w = cv(256, 256, o => { o.drawImage(c, 0, 0); o.globalCompositeOperation = 'source-in'; o.fillStyle = '#fffdf6'; o.fillRect(0, 0, 256, 256); }), x = i % 4 * 256, y = (i / 4 | 0) * 256; for (let a = 0; a < 28; a++) g.drawImage(w, x + Math.cos(a / 28 * TAU) * 11, y + Math.sin(a / 28 * TAU) * 11); g.drawImage(c, x, y); });
}
/* 一張微微彎起來的貼紙，貼在圓圓的身上才不會翹出去 */
function stkGeo(i) { const L = MK.geo ||= []; if (L[i]) return L[i]; const g = new T.PlaneGeometry(1, 1, 5, 5), p = g.attributes.position, u = g.attributes.uv; for (let q = 0; q < p.count; q++) { p.setZ(q, -(p.getX(q) ** 2 + p.getY(q) ** 2) * 0.34); u.setXY(q, (i % 4 + u.getX(q)) / 4, 1 - ((i / 4 | 0) + 1 - u.getY(q)) / 3); } g.computeVertexNormals(); return L[i] = g; }

/* ---- 身上哪裡可以留記號：直接從模型的表面挑點 ---- */
const PLACE = {};
/* 身體加上衣服、鞋子：記號要留在最外面那一層。v0 之前是毛，之後是布 */
function skinMesh(id) { const L = [MOD[id], MOD[id + '.cloth'], MOD[id + '.gloss']].filter(Boolean), join = (k, n) => { const A = new (L[0][k].constructor)(L.reduce((s, q) => s + q.v * n, 0)); let o = 0; for (const q of L) { A.set(q[k], o); o += q.v * n; } return A; }; return { v0: L[0].v, v: L.reduce((s, q) => s + q.v, 0), bones: L[0].bones, p: join('p', 3), n: join('n', 3), c: join('c', 4), j: join('j', 4), w: join('w', 4) }; }
function skinOf(a) {
  if (PLACE[a.id]) return PLACE[a.id]; const m = skinMesh(a.id), O = { m, abs: {}, bone: [], ok: [] }; m.bones.forEach(b => { O.abs[b[0]] = b[2]; }); O.at = i => { const p = [0, 1, 2].map(q => m.p[i * 3 + q]), n = new T.Vector3(m.n[i * 3], m.n[i * 3 + 1], m.n[i * 3 + 2]).normalize(); return { p, n, b: O.bone[i], fur: i < m.v0 ? m.c[i * 4 + 3] : 0.2 }; };
  for (let i = 0; i < m.v; i++) { let w = 0, b = 0; for (let q = 0; q < 4; q++) if (m.w[i * 4 + q] > w) { w = m.w[i * 4 + q]; b = m.j[i * 4 + q]; } const n = O.bone[i] = m.bones[b][0], x = Math.abs(m.p[i * 3]), y = m.p[i * 3 + 1], z = m.p[i * 3 + 2]; if (!/^(tail|foot|ear)/.test(n) && y > 0.1 && !(y > 0.53 && y < 0.62) && !(z > 0 && x < 0.17 && y > 0.65 && y < 0.88) && m.n[i * 3 + 1] > -0.5) O.ok.push(i); }
  return PLACE[a.id] = O;
}
/* 最靠近 (x,y,z) 的表面 */
function nearSkin(a, x, y, z) { const O = skinOf(a), m = O.m; let b = 0, l = 9; for (let i = 0; i < m.v; i++) { const d = (m.p[i * 3] - x) ** 2 + (m.p[i * 3 + 1] - y) ** 2 + (m.p[i * 3 + 2] - z) ** 2; if (d < l && !/^(ear|tail)/.test(O.bone[i])) { l = d; b = i; } } return O.at(b); }
/* 貼在法線 n 上、正面大致朝上，再歪一點點 */
function lay(n, r) { const y = new T.Vector3(0, 1, 0).addScaledVector(n, -n.y); if (y.lengthSq() < 0.05) y.set(0, 0, n.y > 0 ? -1 : 1).addScaledVector(n, n.z * (n.y > 0 ? 1 : -1)); y.normalize().applyAxisAngle(n, r); return [new T.Vector3().crossVectors(y, n), y]; }
const worldOf = (a, s, up = 0) => { const h = skinOf(a).abs[s.b]; return a.bones[s.b].localToWorld(new T.Vector3(s.p[0] - h[0], s.p[1] - h[1], s.p[2] - h[2]).addScaledVector(s.n, up)); };

/* 印章：依序蓋額頭、肚子、背、兩頰、後腦、腿和手；同一個客人最多 10 個，印在毛和衣服上（models.js 的 INK 會畫） */
const INKAT = [[0, 0.96, 0.24], [0, 0.36, 0.3], [-0.03, 0.36, -0.3], [-0.24, 0.71, 0.2], [0.24, 0.71, 0.2], [0, 0.84, -0.32], [-0.1, 0.17, 0.2], [0.26, 0.44, 0.1], [0.1, 0.17, -0.2], [-0.26, 0.44, 0.06]];
const inkSpot = a => { const L = a.inkS ||= INKAT.map(p => nearSkin(a, ...p)); return L[a.fm.userData.mk.n.value % 10]; };
function inkOn(a, s) {
  markArt(); const u = a.fm.userData.mk, i = u.n.value; if (i > 9) return; const z = [0.25, 0.24, 0.24, 0.15, 0.15, 0.24, 0.13, 0.12, 0.13, 0.12][i], [x, y] = lay(s.n, i ? rr2(-0.3, 0.3) : rr2(-0.12, 0.12)), k = [0, 1, 2, 4, 6, 3, 7, 2, 1, 4][i]; u.t.value = MK.ink; u.k.value.set([...s.p, k, x.x, x.y, x.z, 1 / z, y.x, y.y, y.z, 0], i * 12); u.n.value = i + 1;
}
/* 貼紙：一次 n 張。to 是畫面上看得到的那一面，挑離別張最遠的地方貼 */
function stickOn(a, n, to) {
  markArt(); const O = skinOf(a), L = a.stk ||= []; if (!a.stM) { a.stM = lit(new T.MeshStandardMaterial({ map: MK.stk, color: 0xc9c9c9, alphaTest: 0.5, roughness: 0.8, envMapIntensity: 0.05, side: 2 })); a.stM.userData.uP = a.uP; }
  for (let i = 0; i < n && L.length < 46; i++) {
    let b = null, l = -9; for (let t = 0; t < 26; t++) { const s = O.at(O.ok[R2() * O.ok.length | 0]); if (to && s.n.dot(to) < 0.35) continue; const d = Math.min(1, ...L.map(q => Math.hypot(q.p[0] - s.p[0], q.p[1] - s.p[1], q.p[2] - s.p[2]))); if (d > l) { l = d; b = s; } } if (!b) continue;
    const big = /head|chest|hips/.test(b.b), z = (big ? 0.15 : 0.1) * rr2(0.9, 1.12), k = (L.length * 5 + (a.stk0 ??= R2() * 12 | 0)) % 12, h = O.abs[b.b], [x, y] = lay(b.n, rr2(-0.5, 0.5)), m = new T.Mesh(stkGeo(k), a.stM); m.position.set(b.p[0] - h[0], b.p[1] - h[1], b.p[2] - h[2]).addScaledVector(b.n, 0.024 * b.fur + 0.004 + L.length * 0.0002); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, b.n)); m.scale.setScalar(0.001); a.bones[b.b].add(m); L.push({ m, p: b.p, z, t: -i * (n > 9 ? 0.15 : 0.05) });
  }
}
function wipe(a) { if (a.fm) a.fm.userData.mk.n.value = 0; (a.stk || []).forEach(q => q.m.removeFromParent()); a.stk = []; a.mkN = (a.mkN || 0) + 1; }
/* 趕跑的那一刻：蓋好蓋滿、貼好貼滿 */
function coverAll(a, k) { const id = a.mkN; if (k === 4) return stickOn(a, 36); for (let i = 0; i < 9; i++) after(0.08 + i * 0.07, () => { if (a.mkN === id && a.fm.userData.mk.n.value < 10) { inkOn(a, inkSpot(a)); Snd.stamp(0); } }); }

/* 給你看成果：鏡頭湊近，他愣在原地轉一圈，才跑掉 */
let mkShow = null;
function showOff(c) { mkShow = { c, t: 0, d: 2.5 }; if (c.role) return; c.hold = 1.9; c.a.rage = c.a.madT = 0; c.a.sadT = 4; c.ry = Math.atan2(cam.position.x - c.x, cam.position.z - c.z); c.a.sitA = 0; }
function showStep(dt) { const m = mkShow; if (!m) return; m.t += dt; const a = m.c.a; if (!m.c.role) a.spin = calm ? 0 : ss(0.55, 1.8, m.t) * TAU; if (m.t > m.d || !custs.includes(m.c) || S.st !== 'open') { a.spin = 0; mkShow = null; } }

/* ---- 出手 ---- */
let press = null;
function stampHim(c, n = 0) {
  if (c && c.role === 'kid') { S.aimT = 14; Snd.back(); return toast('小孩不懂事，不能蓋。找家長算帳', 2200); } if (!c || !mark(c) || (c.role && !kidOn()) || press || (pay && ['end', 'wait'].includes(pay.stage))) return; S.aimT = 14;
  if (S.st === 'pay' || Math.hypot(c.x - P.x, c.z - P.z) < 0.85) return slam(c); if (n > 3) return toast('他一直走來走去，等他站定再蓋', 1800); if (P.box) return toast('先把手上這箱放好', 1500);
  if (!n) { Snd.pop(); toast('拿著印章走過去…', 1100); } beside(c, () => { if (S.st === 'open' && there(c) && !c.out) Math.hypot(c.x - P.x, c.z - P.z) < (n ? 1.7 : 1) /* 擠不過去就伸長手 */ ? slam(c) : stampHim(c, n + 1); });
}
function slam(c) { const a = c.a, g = new T.Group(), m = makeItem(2, 1); markArt(); m.scale.setScalar(S.st === 'pay' ? 1.25 : 1.5); g.add(m); scene.add(g); if (S.st === 'open') { P.go = null; P.face = aim2(P, c); if (!c.path && !a.sit) { c.face = aim2(c, P); } } c.hold = Math.max(c.hold || 0, 0.45); press = { g, c, s: inkSpot(a), t: 0, a: S.st === 'pay' ? new T.Vector3(4.86, 1.05, 6.05) : new T.Vector3(P.x, 1.15, P.z) }; lulu.thr = 0.34; lulu.madT = 0.9; Snd.whoosh(); }
function markStep(dt) {
  showStep(dt);
  for (const c of custs.concat(crew)) for (const q of c.a.stk || []) if (q.t < 1) { q.t = Math.min(1, q.t + dt * 5); const k = Math.max(0, q.t); q.m.scale.setScalar(Math.max(0.001, q.z * (k < 0.6 ? k / 0.6 * 1.35 : 1.35 - (k - 0.6) / 0.4 * 0.35))); }
  const p = press; if (!p) return; const { c, g, s } = p, t0 = p.t; p.t += dt; const e = worldOf(c.a, s, 0.012), up = s.n.clone().transformDirection(c.a.bones[s.b].matrixWorld), k = p.t < 0.16 ? p.t / 0.16 : p.t < 0.34 ? 1 : 1 - (p.t - 0.34) / 0.2; if (p.t > 0.54 || !there(c)) { scene.remove(g); press = null; return; }
  g.position.lerpVectors(p.a, e.addScaledVector(up, (1 - k) * 0.25), ss(0, 1, k)); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), up); if (t0 < 0.16 && p.t >= 0.16 && !c.out) { inkOn(c.a, s); Snd.stamp(0); bonk(c, g.position, 3); }
}
/* 貼紙飛過去的樣子：三張一把 */
function stkFan() { markArt(); const g = new T.Group(), k = R2() * 12 | 0, m = MK.fly ||= new T.MeshBasicMaterial({ map: MK.stk, alphaTest: 0.5, side: 2 }); for (let i = 0; i < 3; i++) { const q = new T.Mesh(stkGeo((k + i * 5) % 12), m); q.position.set((i - 1) * 0.07, 0.0425 + (i % 2) * 0.05, i * 0.012); q.rotation.z = (1 - i) * 0.4; q.scale.setScalar(0.13); g.add(q); } return g; }
/* 從鏡頭看過去，客人身上看得到的那一面 */
const seenSide = c => new T.Vector3(cam.position.x - c.x, 0.4, cam.position.z - c.z).normalize().applyAxisAngle(new T.Vector3(0, 1, 0), -c.a.root.rotation.y);
function stuck(c, p) { stickOn(c.a, 5, seenSide(c)); burst(p.x, p.y, p.z, any(['#f2b632', '#e8607a', '#4d83b8']), 14); }
