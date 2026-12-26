/* 衣櫃：帽子、眼鏡、脖子、背後、圍裙。嚕嚕和店員都能穿，買一次大家都有。
   買了就加魅力，不用真的穿著。S.wr：買過的；S.fit：誰穿什麼（沒寫是原本的樣子，空字串是不戴）。
   尺寸從模型上量（fitOf），換了模型也戴得住。 */
const SLOTS = [['hat', '頭'], ['face', '臉'], ['neck', '脖子'], ['back', '背後'], ['apron', '圍裙']];
const CLOTH = {}; // 圍裙的顏色和花樣：[布, 口袋, 字, 花樣]

/* ---- 每一件。f(b, q)：b 是幾何，q 是量好的尺寸。頭的原點在頭頂，其他都用模型本來的座標 ---- */
const beret = (b, c) => { b.lathe(0, 0, 0, [[0.115, 0.006], [0.15, 0], [0.168, 0.018], [0.165, 0.045], [0.12, 0.075], [0.05, 0.09], [0, 0.092]], col(c), { cap: 0, seg: 26, crease: -1 }); b.tube([[0, 0.088, 0], [0.004, 0.112, 0]], [0.006, 0.008], col(c), 7); };
const ring = (b, r, y, z, w, c, n = 28) => { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; p.push([Math.sin(a) * r, y, z + Math.cos(a) * r]); } b.tube(p, w, c, 8); };
const collar = (b, q, w, c, o = 0) => { const p = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU; p.push([Math.sin(a) * (q.nr + 0.03 + o), q.ny + 0.03 - Math.cos(a) * 0.014, q.nz + Math.cos(a) * (q.nr + 0.03 + o)]); } b.tube(p, w, c, 9); };
const lens = (b, q, c, r, f) => { for (const s of [-1, 1]) f(s, s * q.ex, q.ey, q.ez + 0.056 - Math.abs(q.ex) * 0.2); b.tube([[-0.04, q.ey + 0.008, q.ez + 0.05], [0, q.ey + 0.014, q.ez + 0.056], [0.04, q.ey + 0.008, q.ez + 0.05]], 0.0045, c, 5); for (const s of [-1, 1]) b.tube([[s * (q.ex + r - 0.004), q.ey + 0.008, q.ez + 0.032], [s * (q.hw - 0.045), q.ey + 0.012, q.ez - 0.075], [s * (q.hw - 0.012), q.ey + 0.016, q.ez - 0.17]], 0.004, c, 5); };
const heart = (b, x, y, z, s, c, ry = 0) => { push(x, y, z, ry); for (const k of [-1, 1]) { push(k * s * 0.32, s * 0.12, 0, 0, 0, -k * 0.62); b.ball(0, 0, 0, s * 0.44, s * 0.72, s * 0.2, c, { seg: 14, n: 9 }); pop(); } pop(); };
const WEAR = [
  { id: 'clip', s: 'hat', n: '小花髮夾', p: 200, c: 1, f: b => { push(0.12, -0.012, 0.075, 0.4, 0, -0.5); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.ball(Math.sin(a) * 0.033, Math.cos(a) * 0.033, 0, 0.026, 0.026, 0.012, col('#fff6ee'), { seg: 12, n: 7 }); } b.ball(0, 0, 0.008, 0.018, 0.018, 0.012, col('#f0b63a'), { seg: 12, n: 7 }); pop(); } },
  { id: 'beret', s: 'hat', n: '紅色畫家帽', p: 400, c: 1, at: [0.035, -0.035, 0, -0.1, -0.22], f: b => beret(b, '#b8271f') },
  { id: 'cap', s: 'hat', n: '店員帽', p: 500, c: 1, at: [0, -0.05, 0.005, -0.08, 0], f: b => { b.lathe(0, 0, 0, [[0.15, 0], [0.158, 0.035], [0.143, 0.075], [0.09, 0.105], [0, 0.112]], col('#2f6f62'), { cap: 0, seg: 28, crease: -1 }); b.ball(0, 0.008, 0.15, 0.105, 0.011, 0.085, col('#24574d'), { seg: 22, n: 8 }); ring(b, 0.152, 0.012, 0, 0.008, col('#f4e3b8')); b.ball(0, 0.114, 0, 0.012, 0.008, 0.012, col('#f4e3b8'), { seg: 10, n: 6 }); b.ball(0, 0.058, 0.149, 0.026, 0.022, 0.009, col('#fbf3df'), { seg: 14, n: 8 }); } },
  { id: 'straw', s: 'hat', n: '草帽', p: 800, c: 2, at: [0, -0.045, 0, -0.12, 0.05], f: b => { b.lathe(0, 0, 0, [[0.12, 0.012], [0.2, -0.002], [0.245, 0.006], [0.243, 0.016], [0.2, 0.01], [0.135, 0.022], [0.128, 0.07], [0.105, 0.094], [0, 0.1]], col('#e2b765'), { cap: 0, seg: 30, crease: 0.2 }); ring(b, 0.134, 0.036, 0, 0.0125, col('#b8271f')); } },
  { id: 'party', s: 'hat', n: '派對帽', p: 900, c: 2, at: [0.02, -0.02, 0, -0.08, -0.14], f: b => { const p = []; for (let i = 0; i <= 8; i++) p.push([0.09 * (1 - i / 8) + 0.002, i * 0.026]); b.lathe(0, 0, 0, p, 0, { cap: 0, seg: 24, smooth: 0, cf: k => col(k % 2 ? '#fff3dc' : '#4d83b8') }); b.ball(0, 0.212, 0, 0.026, 0.026, 0.026, col('#e8607a'), { seg: 12, n: 8 }); } },
  { id: 'bunny', s: 'hat', n: '兔耳髮箍', p: 1200, c: 2, at: [0, -0.02, 0.01, -0.05, 0], f: b => { const p = []; for (let i = 0; i <= 16; i++) { const a = -1.25 + i / 16 * 2.5; p.push([Math.sin(a) * 0.17, Math.cos(a) * 0.17 - 0.155, 0]); } b.tube(p, 0.011, col('#fff6ee'), 8); for (const s of [-1, 1]) { push(s * 0.055, 0.02, 0, 0, 0, -s * 0.16); b.ball(0, 0.105, 0, 0.034, 0.115, 0.017, col('#fffaf4'), { seg: 16, n: 12 }); b.ball(0, 0.1, 0.009, 0.019, 0.085, 0.012, col('#f0a4a8'), { seg: 14, n: 10 }); pop(); } } },
  { id: 'santa', s: 'hat', n: '聖誕帽', p: 1500, c: 3, at: [0, -0.04, 0, -0.08, 0], f: b => { b.tube([[0, 0.0, 0], [0.004, 0.06, 0], [0.03, 0.12, 0], [0.085, 0.16, 0], [0.145, 0.155, 0.01], [0.18, 0.115, 0.02]], [0.142, 0.125, 0.09, 0.055, 0.032, 0.014], col('#c8302a'), 22); ring(b, 0.137, 0.008, 0, 0.028, col('#fffaf2')); b.ball(0.186, 0.1, 0.02, 0.034, 0.034, 0.034, col('#fffaf2'), { seg: 14, n: 9 }); } },
  { id: 'crown', s: 'hat', n: '金色皇冠', p: 12000, c: 6, at: [0.01, -0.03, 0, -0.06, -0.06], gl: 1, f: b => { b.lathe(0, 0, 0, [[0.104, 0], [0.112, 0.042], [0.107, 0.042], [0.099, 0]], col('#e6a92c'), { cap: 0, seg: 32, smooth: 0 }); ring(b, 0.105, 0.003, 0, 0.009, col('#f4c653')); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, x = Math.sin(a) * 0.111, z = Math.cos(a) * 0.111; b.lathe(x, 0.034, z, [[0.027, 0], [0.004, 0.056]], col('#e6a92c'), { seg: 10, cap: 0 }); b.ball(x * 1.01, 0.095, z * 1.01, 0.0115, 0.0115, 0.0115, col('#f7d778'), { seg: 10, n: 7 }); const c = a + TAU / 14; b.ball(Math.sin(c) * 0.109, 0.021, Math.cos(c) * 0.109, 0.0105, 0.0105, 0.0105, col(i % 2 ? '#2f7f9a' : '#c8302a'), { seg: 10, n: 7 }); } } },
  { id: 'round', s: 'face', n: '圓框眼鏡', p: 300, c: 1, f: (b, q) => { const c = col('#3a2620'); lens(b, q, c, 0.058, (s, x, y, z) => { const p = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, u = x + Math.cos(a) * 0.058; p.push([u, y + Math.sin(a) * 0.056, z + 0.018 - (Math.abs(u) - q.ex) * 0.24]); } b.tube(p, 0.005, c, 6); }); } },
  { id: 'shade', s: 'face', n: '墨鏡', p: 1000, c: 2, gl: 1, f: (b, q) => { const c = col('#1c1718'); lens(b, q, c, 0.05, (s, x, y, z) => { push(x, y - 0.002, z + 0.014, s * 0.24); b.ball(0, 0, 0, 0.062, 0.05, 0.012, c, { seg: 20, n: 10 }); b.box(0, 0.028, 0.002, 0.122, 0.014, 0.014, c, { r: 0.006 }); pop(); }); } },
  { id: 'love', s: 'face', n: '愛心眼鏡', p: 1800, c: 3, gl: 1, f: (b, q) => { const c = col('#d8304f'); lens(b, q, c, 0.05, (s, x, y, z) => heart(b, x, y - 0.004, z + 0.012, 0.078, c, s * 0.24)); } },
  { id: 'scarf', s: 'neck', n: '紅圍巾', p: 400, c: 1, f: (b, q) => { const c = col('#b8271f'); collar(b, q, 0.034, c, 0.012); push(0.055, q.ny + 0.03, q.nz + q.nr + 0.03, 0.2, 0, -0.12); b.box(0, -0.17, 0, 0.066, 0.18, 0.02, c, { r: 0.009 }); for (let i = 0; i < 5; i++) b.box(-0.026 + i * 0.013, -0.195, 0, 0.006, 0.03, 0.01, col('#8f1c16'), { r: 0.002 }); pop(); } },
  { id: 'kerch', s: 'neck', n: '藍色領巾', p: 500, c: 1, f: (b, q) => { const c = col('#3f6f9a'); collar(b, q, 0.019, c, 0.006); push(0, q.ny + 0.018, q.nz + q.nr + 0.034, 0, 0.2); for (let i = 0; i < 6; i++) b.box(0, -0.018 - i * 0.017, 0.002 * i, 0.15 - i * 0.024, 0.02, 0.012, c, { r: 0.005 }); b.ball(0, 0, 0.012, 0.022, 0.018, 0.016, col('#fbf3df'), { seg: 12, n: 8 }); pop(); } },
  { id: 'bow', s: 'neck', n: '領結', p: 600, c: 1, f: (b, q) => { const c = col('#2b2b30'); collar(b, q, 0.011, c); push(0, q.ny + 0.012, q.nz + q.nr + 0.042); for (const s of [-1, 1]) { push(s * 0.046, 0, 0, 0, 0, s * 0.1); b.ball(0, 0, 0, 0.044, 0.032, 0.017, c, { seg: 14, n: 9 }); pop(); } b.ball(0, 0, 0.007, 0.016, 0.018, 0.016, col('#c8302a'), { seg: 12, n: 8 }); pop(); } },
  { id: 'pearl', s: 'neck', n: '珍珠項鍊', p: 5000, c: 4, gl: 1, f: (b, q) => { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = q.nr + 0.034; b.ball(Math.sin(a) * r, q.ny + 0.022 - Math.max(0, Math.cos(a)) * 0.035, q.nz + Math.cos(a) * (r + 0.008), 0.0165, 0.0165, 0.0165, col('#fff7ea'), { seg: 12, n: 8 }); } } },
  { id: 'pack', s: 'back', n: '小書包', p: 700, c: 2, f: (b, q) => { const c = col('#c98a1c'), d = col('#8f5f10'), z = q.bz - 0.095; b.box(0, 0.35, z, 0.21, 0.23, 0.1, c, { r: 0.04 }); b.box(0, 0.37, z - 0.055, 0.13, 0.1, 0.03, d, { r: 0.014 }); for (const s of [-1, 1]) b.tube([[s * 0.075, 0.6, q.bz + 0.03], [s * 0.088, 0.632, 0], [s * 0.1, 0.59, 0.09], [s * 0.116, 0.46, 0.13], [s * 0.14, 0.38, 0.05], [s * 0.1, 0.37, z + 0.07]], 0.012, d, 6); } },
  { id: 'cape', s: 'back', n: '英雄披風', p: 2000, c: 3, f: (b, q) => { const c = col('#b8271f'), d = col('#93201a'); collar(b, q, 0.016, c, 0.004); for (let i = -4; i <= 4; i++) { const a = Math.PI + i * 0.235; push(Math.sin(a) * (q.nr + 0.03), q.ny + 0.035, q.nz + Math.cos(a) * (q.nr + 0.03), a, -0.3); b.box(0, -0.46, 0.012, 0.072 + 0.018, 0.47, 0.012, i % 2 ? c : d, { r: 0.005 }); pop(); } } },
  { id: 'loon', s: 'back', n: '紅氣球', p: 2500, c: 3, gl: 1, f: (b, q) => { b.tube([[0.04, 0.42, q.bz - 0.02], [0.1, 0.62, q.bz - 0.1], [0.17, 0.95, q.bz - 0.13], [0.2, 1.17, q.bz - 0.12]], 0.0032, col('#fbf6ec'), 5); b.ball(0.205, 1.34, q.bz - 0.12, 0.128, 0.155, 0.128, col('#d8302a'), { seg: 24, n: 16 }); b.lathe(0.203, 1.165, q.bz - 0.12, [[0.02, 0], [0.006, 0.026]], col('#a8231e'), { seg: 10 }); } },
  { id: 'wing', s: 'back', n: '天使翅膀', p: 9000, c: 5, f: (b, q) => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { push(s * 0.05, 0.47 - i * 0.012, q.bz - 0.03 - i * 0.006, -s * 0.35, 0, -s * (0.5 + i * 0.33)); b.ball(0, 0.145 - i * 0.014, 0, 0.042 - i * 0.003, 0.15 - i * 0.016, 0.015, col(i % 2 ? '#f6efe2' : '#fffdf8'), { seg: 14, n: 10 }); pop(); } } },
  { id: 'a_green', s: 'apron', n: '墨綠圍裙', p: 300, c: 1, k: ['#3f6b57', '#345a49', '#f4e3b8'] },
  { id: 'a_denim', s: 'apron', n: '丹寧圍裙', p: 400, c: 1, k: ['#4a6788', '#3d5673', '#fbf3df'] },
  { id: 'a_pink', s: 'apron', n: '櫻花圍裙', p: 700, c: 2, k: ['#e6a9ae', '#db959b', '#6b2230', 'dot'] },
  { id: 'a_stripe', s: 'apron', n: '藍白條紋圍裙', p: 900, c: 2, k: ['#f6efe0', '#3f6f9a', '#23415f', 'stripe'] },
  { id: 'a_check', s: 'apron', n: '紅格子圍裙', p: 1100, c: 2, k: ['#f3e4cf', '#b8362d', '#4c1812', 'check'] },
  { id: 'a_gold', s: 'apron', n: '黑底金字圍裙', p: 6000, c: 4, k: ['#29242a', '#38313a', '#f0c25a', 'gold'] }];
const wearOf = id => WEAR.find(w => w.id === id);
/* 圍裙的花樣：畫在布上、口袋下面 */
function apronPat(g, k) {
  g.save(); g.globalAlpha = 1; if (k === 'dot') { g.fillStyle = '#fff4f0'; for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) { el(g, x * 74 + (y % 2) * 37, y * 72, 11); g.fill(); } }
  if (k === 'stripe') { g.fillStyle = '#5b87ad'; for (let x = 0; x < 1024; x += 92) g.fillRect(x, 0, 40, 1024); }
  if (k === 'check') { g.fillStyle = '#c23a30'; g.globalAlpha = 0.55; for (let i = 0; i < 1024; i += 128) { g.fillRect(i, 0, 64, 1024); g.fillRect(0, i, 1024, 64); } }
  if (k === 'gold') { g.strokeStyle = '#e0aa3c'; g.lineWidth = 9; g.strokeRect(54, 54, 916, 916); } g.restore();
}

/* ---- 量尺寸 ---- */
const FIT = {};
function fitOf(a) {
  if (FIT[a.id]) return FIT[a.id]; const m = MOD[a.id], h = [], t = [], st = MOD[a.id + '.rest'] && a.shiny !== undefined; // 店員：身體有一部分平常被衣服蓋住，另外存在 .rest
  for (const m of [MOD[a.id], st && MOD[a.id + '.rest']]) if (m) for (let i = 0; i < m.v; i++) { let w = 0, j = 0; for (let q = 0; q < 4; q++) if (m.w[i * 4 + q] > w) { w = m.w[i * 4 + q]; j = m.j[i * 4 + q]; } const n = MOD[a.id].bones[j][0], v = [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]]; if (n === 'head') h.push(v); if (/^(head|chest|hips)$/.test(n)) t.push(v); }
  const top = h.reduce((b, v) => Math.abs(v[0]) < 0.05 && v[1] > b[1] ? v : b, [0, 0, 0]), cut = (l, y, d = 0.015) => l.filter(v => Math.abs(v[1] - y) < d); let ny = 0.6, nr = 9, nz = 0; for (let y = 0.52; y < 0.62; y += 0.01) { const s = cut(t, y); if (!s.length) continue; const r = Math.max(...s.map(v => Math.abs(v[0]))); if (r < nr) { nr = r; ny = y; const z = s.map(v => v[2]); nz = (Math.max(...z) + Math.min(...z)) / 2; } }
  const [ex, ey, ec] = m.ec, sd = cut(h, ey, 0.02), bk = cut(t, 0.4, 0.03); return FIT[a.id] = { top: top[1], tz: top[2], ny, nr: st ? Math.min(nr + 0.02, 0.155) : nr < 9 ? nr : 0.08, nz, ex, ey, ez: ec - 0.02, hw: sd.length ? Math.max(...sd.map(v => Math.abs(v[0]))) : 0.27, bz: bk.length ? Math.min(...bk.map(v => v[2])) : -0.14 };
}
const STDFIT = { top: 1.046, tz: 0.02, ny: 0.55, nr: 0.14, nz: 0, ex: 0.1, ey: 0.8, ez: 0.228, hw: 0.28, bz: -0.16 };
function wearMesh(w, q, mt, c) { const b = new Batch(); w.f(b, q, c); const o = new T.Mesh(b.geo(), mt), g = new T.Group(); o.castShadow = true; g.add(o); if (w.s === 'hat') { const [x, y, z, rx, rz] = w.at || [0, 0, 0, 0, 0]; o.position.set(x, q.top + y, q.tz + z); o.rotation.set(rx, 0, rz); if (w.id !== 'clip') o.scale.setScalar(1.18); } return g; }

/* ---- 穿上 ---- */
/* 原本的樣子：大家都是卡其圍裙、不戴帽子 */
const bodyOf = k => k === 'lulu' ? lulu : (crewOf(k) || {}).a, OWNAP = ['#dcc19a', '#d6b98f', '#d6432c'], apronOf = id => id ? wearOf(id).k : OWNAP;
/* 灰貓的眼鏡、白兔的蝴蝶結跟鞋子是同一塊模型。戴了別的眼鏡或帽子，就只把頭上那部分藏起來 */
function bareHead(a, off) {
  const g = a.shiny.geometry; if (!a.shinyI) { const h = MOD[a.id].bones.findIndex(b => b[0] === 'head'), w = g.attributes.skinWeight.array, j = g.attributes.skinIndex.array, on = i => [0, 1, 2, 3].some(q => w[i * 4 + q] > 0.5 && j[i * 4 + q] === h), i = g.index.array, k = []; for (let t = 0; t < i.length; t += 3) if (!on(i[t])) k.push(i[t], i[t + 1], i[t + 2]); a.shinyI = [g.index, new T.BufferAttribute(new i.constructor(k), 1)]; }
  g.setIndex(a.shinyI[off ? 1 : 0]);
}
/* 幫一隻動物換裝。only：試穿時暫時蓋掉一格 [格子, 編號] */
function dress(k, only) {
  const a = bodyOf(k); if (!a) return; const f = { ...((S.fit || {})[k] || {}) }; if (only) f[only[0]] = only[1]; const q = fitOf(a); a.wear = a.wear || {};
  if (!a.wM) { a.wM = [0.95, 0.35].map((r, i) => { const m = lit(new T.MeshStandardMaterial({ vertexColors: true, roughness: r, envMapIntensity: i ? 0.5 : 0.05, side: 2 })); m.userData.uP = a.uP; return m; }); }
  for (const [s] of SLOTS) {
    if (s === 'apron') { const p = apronOf(f.apron), n = p.join(); if (a.wear.apron !== n) { a.wear.apron = n; a.tint(p[0], p[1], p[2], p[3] && (g => apronPat(g, p[3]))); } continue; }
    const id = f[s] || '', o = a.wear[s]; if (o && o.id === id) continue; if (o && o.m) { o.m.removeFromParent(); o.m.children[0].geometry.dispose(); } const w = wearOf(id); a.wear[s] = { id, m: w && wearMesh(w, q, a.wM[w.gl || 0]) }; if (w) (s === 'hat' || s === 'face' ? a.hd : a.ch).add(a.wear[s].m);
  }
  if (a.shiny) bareHead(a, { grey: f.face, white: f.hat }[MOD[a.id].kin || a.id]);
  if (a.collar) a.collar.visible = !(a.wear.neck && a.wear.neck.id); // 戴了別的，原本的項圈先收起來
}
const dressAll = () => { S.wr = S.wr || []; S.fit = S.fit || {}; webTidy(); dress('lulu'); crew.forEach(h => dress(h.k)); };
const wearC = () => (S.wr || []).reduce((s, i) => s + (wearOf(i) || { c: 0 }).c, 0);
/* 圖示：單獨拍一張 */
function wearIcon(w) {
  const id = 'w_' + w.id; if (icons[id]) return icons[id]; if (w.k) return icons[id] = cv(140, 140, g => { const [b, p, t, k] = w.k; g.translate(70, 72); g.save(); g.beginPath(); g.moveTo(-26, -52); g.quadraticCurveTo(0, -40, 26, -52); g.lineTo(30, -16); g.quadraticCurveTo(50, -6, 50, 8); g.lineTo(46, 56); g.lineTo(-46, 56); g.lineTo(-50, 8); g.quadraticCurveTo(-50, -6, -30, -16); g.closePath(); g.clip(); g.fillStyle = b; g.fillRect(-60, -60, 120, 120); g.save(); g.translate(-60, -60); g.scale(120 / 1024, 120 / 1024); apronPat(g, k); g.restore(); g.fillStyle = p; g.beginPath(); g.roundRect(-26, 12, 52, 30, 4); g.fill(); g.restore(); txt(g, '陸陸', 0, -14, 24, t); g.strokeStyle = w.k[2]; g.lineWidth = 5; g.beginPath(); g.moveTo(-26, -52); g.quadraticCurveTo(0, -84, 26, -52); g.stroke(); }).toDataURL();
  const m = wearMesh(w, STDFIT, new T.MeshStandardMaterial({ vertexColors: true, roughness: w.gl ? 0.35 : 0.9, side: 2 })), b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length() / 2; icons[id] = shoot(m, 140, 140, r / Math.sin(0.2), c.y, w.s === 'back' ? Math.PI - 0.5 : 0.35, w.s === 'hat' ? 0.22 : 0.08, c.x, c.z); size(); return icons[id];
}

/* ---- 衣櫃的畫面（晚上） ---- */
const WD = { k: 'lulu', s: 'hat', t: null, msg: '' }; // t：正在試穿、還沒買的；msg：剛買完要說的話，寫在面板上，不跳提示，才不會擋到臉
const wearWho = () => [['lulu', '嚕嚕'], ...Object.keys(CREW).filter(k => CREW[k].on()).map(k => [k, CREW[k].me || CREW[k].n])];
const wearNow = () => (S.fit[WD.k] || {})[WD.s];
function wearList() {
  if (!wearWho().some(w => w[0] === WD.k)) WD.k = 'lulu'; const on = WD.t || wearNow(), cell = (id, img, n, t, c = '') => `<button data-w="${id}" class="${c}" aria-pressed="${c.includes('on')}">${img ? `<img src="${img}" alt="">` : '<i class="no"></i>'}<span>${n}</span><em>${t}</em></button>`;
  const t = WD.t && wearOf(WD.t); $('prepn').innerHTML = WD.msg ? `<b class="chm">${WD.msg}</b>` : t ? `試穿「${t.n}」，買下來魅力 +${t.c}` : `<b class="chm">魅力 ${charm()}</b>再 ${10 - charm() % 10} 點，多一位客人`; const all = !t && WD.s === 'apron' && wearWho().length > 1; $('fill').hidden = !t && !all; $('fill').disabled = !!t && S.money < t.p; if (all) $('fill').textContent = '全店都穿這件'; if (t) $('fill').textContent = S.money < t.p ? `還差 ${cash(t.p - S.money)}` : `${cash(t.p)} 買下`;
  return `<li class="wide"><div class="subs">${wearWho().map(([k, n]) => `<button data-wk="${k}" aria-selected="${k === WD.k}">${n}</button>`).join('')}</div></li><li class="wide"><div class="subs sl">${SLOTS.map(([k, n]) => `<button data-ws="${k}" aria-selected="${k === WD.s}">${n}</button>`).join('')}</div></li>`
    + `<li class="wide"><div class="mine cl">${cell('_own', 0, WD.s === 'apron' ? '原本的' : '不戴', '', on ? '' : 'on')}${WEAR.filter(w => w.s === WD.s).map(w => { const h = S.wr.includes(w.id), o = on === w.id; return cell(w.id, wearIcon(w), w.n, h ? o ? '穿著' : '有了' : cash(w.p), (o ? 'on' : '') + (h ? '' : ' buy')); }).join('')}</div></li>`;
}
function wearShow() { dress(WD.k, WD.t ? [WD.s, WD.t] : null); }
function wearPut(id) { const f = S.fit[WD.k] = S.fit[WD.k] || {}; if (id === undefined) delete f[WD.s]; else f[WD.s] = id; WD.t = null; wearShow(); bodyOf(WD.k).happy = 1; save(); drawPrep(); }
function wearClick(b) {
  WD.msg = ''; const d = b.dataset, top = $('plist').scrollTop, sx = document.querySelector('#plist .cl').scrollLeft; if (d.wk || d.ws) { WD.t = null; wearShow(); if (d.wk) { WD.k = d.wk; seats(WD.k); } else WD.s = d.ws; Snd.pop(); drawPrep(); return; } const i = d.w;
  if (i === '_own') { Snd.back(); return wearPut(undefined); }
  if (S.wr.includes(i)) { Snd.paper(); wearPut(wearNow() === i ? undefined : i); } else { WD.t = WD.t === i ? null : i; Snd.pop(); wearShow(); if (WD.t) bodyOf(WD.k).nodT = 0.4; drawPrep(); } $('plist').scrollTop = top; document.querySelector('#plist .cl').scrollLeft = sx;
}
function wearAll() { const v = wearNow(); for (const [k] of wearWho()) { const f = S.fit[k] = S.fit[k] || {}; if (v === undefined) delete f.apron; else f.apron = v; dress(k); bodyOf(k).happy = 1.4; } snd('wear', () => Snd.find()); WD.msg = v ? `全店都換上${wearOf(v).n}了` : '大家都換回原本的圍裙了'; drawPrep(); save(); }
/* 衣櫃的鏡頭：把正在換衣服的那位放在「上面的按鈕」和「下面的面板」中間，臉一定看得到。頭、臉、脖子湊近看上半身，背後和圍裙看全身。
   面板的高度每次重新量，換一格、換手機大小都會跟著調 */
const TALL = { clean: 1.38, pack: 1.52 }, WBOX = new T.Box3();
function wearView(o, fv) {
  const w = innerWidth, h = innerHeight, r = document.querySelector('#prep .card').getBoundingClientRect(), side = sideCard(), a = document.querySelector('.top').getBoundingClientRect().bottom + 8, b = side ? h - 12 : r.top - 8, hat = ((bodyOf(WD.k).wear || {}).hat || {}).m;
  const y1 = Math.max(TALL[WD.k] || 1.26, hat ? WBOX.setFromObject(hat).max.y + 0.03 : 0), y0 = ['hat', 'face', 'neck'].includes(WD.s) ? 0.42 : -0.05, y = (y0 + y1) / 2, d = clamp((y1 - y0) * 1.06 * h / Math.max(110, b - a) / (2 * Math.tan(fv * Math.PI / 360)), 1.7, 8);
  CAM.oy = h / 2 - (a + b) / 2; CAM.ox = side ? (w - r.left) / 2 : 0; wearClear(o, d); return [y, d];
}
/* 擺在鏡頭和他中間的小東西先收起來，才不會擋到臉；離開衣櫃（hub）就放回去 */
function wearClear(o, d) { for (const m of DCM) m.visible = !o || KNICK[m.t].rug || Math.abs(m.position.x - o.x) > 0.95 || m.position.z > o.z + 0.1 || m.position.z < o.z - d - 0.4; }
function wearBuy() { if (!WD.t && WD.s === 'apron') return wearAll(); const w = wearOf(WD.t); if (!w || S.money < w.p || S.wr.includes(w.id)) return; const n = charmN(); S.money -= w.p; S.b0 += w.p; S.wr.push(w.id); snd('wear', () => Snd.find()); const k = charmN(); WD.msg = k > n ? `買好了！現在每天多 ${k} 位客人` : `買好了！魅力 +${w.c}`; wearPut(w.id); const h = bodyOf(WD.k).root.position; burst(h.x, 1.2, h.z, '#ffd36a', 22); if (k > n) after(0.4, () => Snd.play('bark3', 0.7)); save(); }
