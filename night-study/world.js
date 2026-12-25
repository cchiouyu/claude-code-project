/* world.js：校舍、道具、石像、「她」。全部由程式生成 */
const T = THREE;
T.ColorManagement.legacyMode = false;
const H = 3, FONT = '"LXGW WenKai TC","BiauKai","DFKai-SB","KaiTi",serif';
let seed_ = 32;
const R = () => { seed_ = (seed_ * 1664525 + 1013904223) >>> 0; return seed_ / 4294967296; };
const rr = (a, b) => a + R() * (b - a);

/* ================= 貼圖 ================= */
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function tx(c, rep = true, srgb = true) { const t = new T.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
function blot(g, x, y, r, col, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'transparent'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }
function speck(g, w, h, n, cols, a, s0 = 1, s1 = 2.5) { for (let i = 0; i < n; i++) { g.globalAlpha = a * R(); g.fillStyle = cols[R() * cols.length | 0]; const s = rr(s0, s1); g.fillRect(R() * w, R() * h, s, s); } g.globalAlpha = 1; }
function crack(g, x, y, l, col) { g.strokeStyle = col; g.lineWidth = rr(0.6, 1.8); g.beginPath(); g.moveTo(x, y); let a = R() * 6.3; for (let i = 0; i < l; i++) { a += rr(-0.7, 0.7); x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); }

const TX = {};
function makeTextures() {
  // 上白下綠的牆，四公尺 x 三公尺
  TX.wall = tx(cv(1024, 768, (g, w, h) => {
    g.fillStyle = '#c4c1b1'; g.fillRect(0, 0, w, h);
    const y = h - 1.15 * 256; g.fillStyle = '#59796a'; g.fillRect(0, y, w, h - y);
    for (let i = 0; i < 46; i++) blot(g, R() * w, R() * h, rr(40, 190), R() > 0.5 ? '#3a382c' : '#7c7252', 0.13);
    speck(g, w, h, 9000, ['#000', '#fff', '#4a4432'], 0.14);
    for (let i = 0; i < 15; i++) { const x = R() * w, l = rr(60, 380), q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, '#3b3020'); q.addColorStop(1, 'transparent'); g.globalAlpha = 0.26; g.fillStyle = q; g.fillRect(x, 0, rr(3, 26), l); } g.globalAlpha = 1;
    for (let i = 0; i < 34; i++) { // 剝落的油漆
      const x = R() * w, yy = rr(y + 6, h - 14), r = rr(5, 30); g.fillStyle = ['#a9a593', '#8d8a78', '#6e6a5a'][R() * 3 | 0]; g.beginPath();
      for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; g.lineTo(x + Math.cos(a) * r * rr(0.5, 1.2), yy + Math.sin(a) * r * rr(0.4, 1)); } g.fill(); g.strokeStyle = 'rgba(20,28,22,.5)'; g.lineWidth = 1.2; g.stroke();
    }
    g.fillStyle = '#33483e'; g.fillRect(0, y - 5, w, 6);
    for (let i = 0; i < 9; i++) crack(g, R() * w, R() * h * 0.7, rr(6, 26), 'rgba(30,26,18,.55)');
    const q = g.createLinearGradient(0, h - 130, 0, h); q.addColorStop(0, 'transparent'); q.addColorStop(1, 'rgba(12,12,8,.82)'); g.fillStyle = q; g.fillRect(0, h - 130, w, 130);
    const q2 = g.createLinearGradient(0, 0, 0, 90); q2.addColorStop(0, 'rgba(14,12,8,.6)'); q2.addColorStop(1, 'transparent'); g.fillStyle = q2; g.fillRect(0, 0, w, 90);
    g.fillStyle = '#2b2721'; g.fillRect(0, h - 26, w, 26);
  }));
  // 磨石子地
  TX.floor = tx(cv(1024, 1024, (g, w, h) => {
    g.fillStyle = '#6d6a60'; g.fillRect(0, 0, w, h);
    speck(g, w, h, 26000, ['#c9c4b4', '#2e2b26', '#8c5f48', '#9aa08c', '#e6e0cc'], 0.75, 1.5, 5);
    for (let i = 0; i < 30; i++) blot(g, R() * w, R() * h, rr(50, 220), '#15130e', 0.34);
    for (let i = 0; i < 5; i++) crack(g, R() * w, R() * h, 28, 'rgba(12,10,8,.7)');
    g.fillStyle = '#3a3226'; for (let i = 0; i < 4; i++) { g.fillRect(i * 256, 0, 4, h); g.fillRect(0, i * 256, w, 4); }
  }));
  TX.rough = tx(cv(512, 512, (g, w, h) => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) blot(g, rr(60, 450), rr(60, 450), rr(30, 90), '#161616', 0.95); speck(g, w, h, 5000, ['#fff', '#000'], 0.18); }), true, false);
  TX.ceil = tx(cv(512, 512, (g, w, h) => { g.fillStyle = '#8e8b7f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) blot(g, R() * w, R() * h, rr(30, 130), R() > 0.6 ? '#241c10' : '#57503a', 0.35); speck(g, w, h, 5000, ['#000', '#fff'], 0.12); for (let i = 0; i < 6; i++) crack(g, R() * w, R() * h, 20, 'rgba(20,16,10,.7)'); }));
  TX.wood = tx(cv(512, 512, (g, w, h) => { g.fillStyle = '#7d6748'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.globalAlpha = rr(0.05, 0.3); g.strokeStyle = R() > 0.5 ? '#33261a' : '#a38c68'; g.lineWidth = rr(0.5, 3); g.beginPath(); const y = R() * h; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + rr(-9, 9), w * 0.6, y + rr(-9, 9), w, y); g.stroke(); } g.globalAlpha = 1; for (let i = 0; i < 12; i++) blot(g, R() * w, R() * h, rr(20, 90), '#1a0f06', 0.35); for (let i = 0; i < 16; i++) crack(g, R() * w, R() * h, 5, 'rgba(25,14,6,.8)'); }));
  TX.tile = tx(cv(512, 512, (g, w, h) => { g.fillStyle = '#47514c'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const k = rr(0.78, 1); g.fillStyle = `rgb(${176 * k | 0},${188 * k | 0},${178 * k | 0})`; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); if (R() > 0.93) crack(g, x * 64 + 30, y * 64 + 30, 5, '#222'); } for (let i = 0; i < 20; i++) blot(g, R() * w, R() * h, rr(30, 120), '#2f2a14', 0.4); }));
  TX.grime = tx(cv(256, 256, (g, w, h) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) blot(g, R() * w, R() * h, rr(20, 90), '#1b1710', 0.2); speck(g, w, h, 2500, ['#000', '#fff', '#5d4021'], 0.22); }));
  TX.books = tx(cv(1024, 512, (g, w, h) => { g.fillStyle = '#0c0906'; g.fillRect(0, 0, w, h); for (let s = 0; s < 4; s++) { let x = 2; while (x < w - 6) { if (R() > 0.94) { x += rr(20, 70); continue; } const bw = rr(10, 27), bh = rr(82, 112), y = s * 128 + 122 - bh, c = ['#5b2a22', '#26394a', '#6b5a35', '#33452f', '#4a2c44', '#8a8270', '#2a2a2e'][R() * 7 | 0]; g.fillStyle = c; g.fillRect(x, y, bw, bh); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x, y, 2, bh); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + bw - 3, y, 3, bh); g.fillStyle = 'rgba(225,212,170,.55)'; g.fillRect(x + bw * 0.3, y + 14, bw * 0.4, bh * 0.4); x += bw + 1; } g.fillStyle = '#3f2a17'; g.fillRect(0, s * 128 + 121, w, 7); } }));
  TX.facade = tx(cv(512, 512, (g, w, h) => { g.fillStyle = '#57564c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { const x = R() * w; g.globalAlpha = 0.25; g.fillStyle = '#16140e'; g.fillRect(x, 0, rr(3, 20), h); } g.globalAlpha = 1; for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) { g.fillStyle = '#0a0f12'; g.fillRect(x * 170 + 22, y * 256 + 60, 126, 124); g.strokeStyle = '#7d7f78'; g.lineWidth = 5; g.strokeRect(x * 170 + 22, y * 256 + 60, 126, 124); g.beginPath(); g.moveTo(x * 170 + 85, y * 256 + 60); g.lineTo(x * 170 + 85, y * 256 + 184); g.stroke(); } }));
  TX.night = tx(cv(256, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#28394a'); q.addColorStop(1, '#0b1219'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.globalAlpha = rr(0.1, 0.4); g.fillStyle = R() > 0.4 ? '#7f9bb0' : '#05090d'; g.fillRect(R() * w, R() * h, rr(1, 2), rr(8, 60)); } }));
}

/* ================= 材質：全部共用一小段「天光」運算 ================= */
const U = { moon: { value: 1 }, flash: { value: 0 }, time: { value: 0 }, amb: { value: 1 } };
function sky(m, extraV = '') {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uMoon: U.moon, uFlash: U.flash, uTime: U.time });
    s.vertexShader = 'varying vec3 vWp;uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + extraV + '\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vWp;uniform float uMoon,uFlash;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec2 q=max(abs(vWp.xz-vec2(23.5,18.))-vec2(10.5,5.),0.); float d=length(q);
        float o=exp(-d*.62)*(d>3.05?.22:1.); float hgt=mix(1.,smoothstep(3.2,.2,vWp.y),step(.05,d)*step(vWp.y,3.01));
        totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.10,.17,.27)*uMoon*.42*o*(.35+.65*hgt)+vec3(.62,.75,1.)*uFlash*(o*1.1+.045)); }`);
  };
  m.customProgramCacheKey = () => 'sky' + extraV; return m;
}
const M = {};
function makeMaterials() {
  const L = o => sky(new T.MeshLambertMaterial(o));
  M.wall = L({ map: TX.wall }); M.ceil = L({ map: TX.ceil }); M.wood = L({ map: TX.wood, vertexColors: true });
  M.floor = sky(new T.MeshStandardMaterial({ map: TX.floor, roughnessMap: TX.rough, roughness: 0.9, metalness: 0 }));
  M.tile = sky(new T.MeshPhongMaterial({ map: TX.tile, specular: 0x222a26, shininess: 40 }));
  M.paint = L({ map: TX.grime, vertexColors: true }); M.books = L({ map: TX.books });
  M.metal = sky(new T.MeshPhongMaterial({ map: TX.grime, vertexColors: true, specular: 0x2a2f2c, shininess: 28 }));
  M.facade = L({ map: TX.facade });
  M.glass = new T.MeshPhongMaterial({ color: 0x0b1216, transparent: true, opacity: 0.2, specular: 0x99aabb, shininess: 90, depthWrite: false });
  M.night = sky(new T.MeshBasicMaterial({ map: TX.night, color: 0x3a4450 }));
}

/* ================= 幾何批次 ================= */
class Batch {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.ix = []; }
  face(a, b, c, d, n, uv, col, m) {
    const s = this.p.length / 3, v = new T.Vector3(), nn = new T.Vector3(...n); if (m) nn.transformDirection(m);
    [a, b, c, d].forEach((q, i) => { v.set(...q); if (m) v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); this.n.push(nn.x, nn.y, nn.z); this.u.push(uv[i][0], uv[i][1]); this.c.push(col.r, col.g, col.b); });
    this.ix.push(s, s + 1, s + 2, s, s + 2, s + 3);
  }
  // k：貼圖一格代表幾公尺
  box(x0, y0, z0, x1, y1, z1, hex = 0xffffff, m = null, ku = 1, kv = 1) {
    const c = new T.Color(hex), U2 = (a, b, y, yy) => [[a / ku, y / kv], [b / ku, y / kv], [b / ku, yy / kv], [a / ku, yy / kv]];
    this.face([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], U2(-z1, -z0, y0, y1), c, m);
    this.face([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], U2(z0, z1, y0, y1), c, m);
    this.face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], U2(x0, x1, y0, y1), c, m);
    this.face([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], U2(-x1, -x0, y0, y1), c, m);
    this.face([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], U2(x0, x1, -z1, -z0), c, m);
    this.face([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], U2(x0, x1, z0, z1), c, m);
  }
  geo(g, m, hex = 0xffffff) {
    const c = new T.Color(hex), s = this.p.length / 3, q = g.clone(); if (m) q.applyMatrix4(m);
    const P = q.attributes.position, N = q.attributes.normal, V = q.attributes.uv;
    for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.u.push(V.getX(i), V.getY(i)); this.c.push(c.r, c.g, c.b); }
    if (q.index) for (let i = 0; i < q.index.count; i++) this.ix.push(s + q.index.getX(i)); else for (let i = 0; i < P.count; i++) this.ix.push(s + i);
  }
  mesh(mat, shadow = true) {
    const g = new T.BufferGeometry(), F = (a, k) => new T.Float32BufferAttribute(a, k);
    g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('uv', F(this.u, 2)); g.setAttribute('color', F(this.c, 3)); g.setIndex(this.ix);
    const o = new T.Mesh(g, mat); o.castShadow = shadow; o.receiveShadow = true; return o;
  }
}
const mat4 = (x, y, z, ry = 0, rx = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(s, s, s));
const CYL = new T.CylinderGeometry(1, 1, 1, 10), SPH = new T.SphereGeometry(1, 18, 14);
const cyl = (b, x, y, z, r, h, col, rx = 0, rz = 0, ry = 0) => b.geo(CYL, mat4(x, y, z, ry, rx, rz).multiply(new T.Matrix4().makeScale(r, h, r)), col);
const sph = (b, x, y, z, r, col, sy = 1) => b.geo(SPH, mat4(x, y, z).multiply(new T.Matrix4().makeScale(r, r * sy, r)), col);

/* ================= 平面圖 ================= */
const ROOMS = [
  { id: 'c1', name: '二年一班', x0: 10, z0: 2, x1: 19, z1: 10 }, { id: 'c2', name: '二年二班', x0: 19, z0: 2, x1: 28, z1: 10 }, { id: 'c3', name: '二年三班', x0: 28, z0: 2, x1: 37, z1: 10 },
  { id: 'music', name: '音樂教室', x0: 2, z0: 10, x1: 10, z1: 18 }, { id: 'wc', name: '廁所', x0: 2, z0: 18, x1: 10, z1: 26 },
  { id: 'health', name: '保健室', x0: 37, z0: 10, x1: 45, z1: 18 }, { id: 'store', name: '體育器材室', x0: 37, z0: 18, x1: 45, z1: 26 },
  { id: 'office', name: '教務處', x0: 10, z0: 26, x1: 19, z1: 34 }, { id: 'lobby', name: '川堂', x0: 19, z0: 26, x1: 26, z1: 34 }, { id: 'lib', name: '圖書室', x0: 26, z0: 26, x1: 37, z1: 34 },
  { id: 'yard', name: '中庭', x0: 13, z0: 13, x1: 34, z1: 23 }
];
const roomAt = (x, z) => ROOMS.find(r => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);

const world = { solids: [], sight: [], nav: [], doors: [], lockers: [], spots: {}, batt: [], tick: [], decals: {}, ev: {} };

function buildWorld(scene) {
  const B = {}; ['wall', 'ceil', 'floor', 'wood', 'tile', 'paint', 'books', 'metal', 'facade', 'glass', 'night'].forEach(k => B[k] = new Batch());
  // h：高度。高於 1.4 擋視線；nav：她會不會繞
  const solid = (x0, z0, x1, z1, h = 1, nav = false) => { const o = { x0, z0, x1, z1, h }; world.solids.push(o); if (h > 1.4) world.sight.push(o); if (nav) world.nav.push(o); return o; };
  const solidM = (m, sx, sz, h) => { const a = [[-sx, -sz], [sx, -sz], [sx, sz], [-sx, sz]].map(p => new T.Vector3(p[0], 0, p[1]).applyMatrix4(m)); solid(Math.min(...a.map(v => v.x)), Math.min(...a.map(v => v.z)), Math.max(...a.map(v => v.x)), Math.max(...a.map(v => v.z)), h); };
  const plane = (c, w, h, x, y, z, ry, o = {}) => { const t = tx(c, false); const m = new T.Mesh(new T.PlaneGeometry(w, h), o.glow ? new T.MeshBasicMaterial({ map: t }) : sky(new T.MeshLambertMaterial({ map: t, transparent: !!o.a, depthWrite: !o.a, polygonOffset: true, polygonOffsetFactor: -1 }))); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m; };

  /* ---- 牆 ---- */
  const TH = 0.1;
  function wall(ax, at, a, b, ops = [], kind = 'wall') {
    const bx = (s, e, y0, y1, bt = B[kind], hex = 0xffffff, t = TH) => { if (e - s < 0.01) return; ax === 'x' ? bt.box(s, y0, at - t, e, y1, at + t, hex, null, 4, 3) : bt.box(at - t, y0, s, at + t, y1, e, hex, null, 4, 3); };
    const so = (s, e, h, nav) => { if (e - s < 0.01) return; ax === 'x' ? solid(s, at - TH, e, at + TH, h, nav) : solid(at - TH, s, at + TH, e, h, nav); };
    let p = a;
    ops.sort((m, n) => m.a - n.a).forEach(o => {
      bx(p, o.a, 0, H); so(p, o.a, 3, true);
      if (o.t === 'open') bx(o.a, o.b, o.h || 2.3, H);
      if (o.t === 'door') { bx(o.a, o.b, 2.1, H); bx(o.a - 0.05, o.a + 0.03, 0, 2.15, B.wood, 0x9a8a70, 0.13); bx(o.b - 0.03, o.b + 0.05, 0, 2.15, B.wood, 0x9a8a70, 0.13); bx(o.a - 0.05, o.b + 0.05, 2.08, 2.16, B.wood, 0x9a8a70, 0.13); mkDoor(ax, at, o); }
      if (o.t === 'win' || o.t === 'ext') {
        const y0 = o.y0 || 1, y1 = o.y1 || 2.3; bx(o.a, o.b, 0, y0); bx(o.a, o.b, y1, H); so(o.a, o.b, o.t === 'ext' ? 3 : 1, true);
        const n = Math.max(2, Math.round((o.b - o.a) / 0.95)); for (let i = 0; i <= n; i++) { const q = o.a + (o.b - o.a) * i / n; bx(q - 0.022, q + 0.022, y0, y1, B.metal, 0x7c8781, 0.05); }
        bx(o.a, o.b, y0, y0 + 0.05, B.metal, 0x7c8781, 0.13); bx(o.a, o.b, y1 - 0.04, y1, B.metal, 0x7c8781, 0.05); bx(o.a, o.b, 1.92, 1.95, B.metal, 0x7c8781, 0.04);
        bx(o.a, o.b, y0, y1, o.t === 'ext' ? B.night : B.glass, 0xffffff, 0.012);
      }
      p = o.b;
    });
    bx(p, b, 0, H); so(p, b, 3, true);
  }
  function mkDoor(ax, at, o) {
    const w = o.b - o.a, d = new Batch(), col = o.iron ? 0x5a625e : 0x6d8274;
    d.box(-w / 2, 0.02, -0.025, w / 2, 2.08, 0.025, col, null, 1.3, 1.3);
    if (!o.iron) { d.box(-w / 2 + 0.1, 0.12, -0.034, w / 2 - 0.1, 0.8, 0.034, 0x5c6f63); d.box(-w / 2 + 0.16, 1.25, -0.03, w / 2 - 0.16, 1.85, 0.03, 0x11181c); }
    else for (let i = 0; i < 6; i++) d.box(-w / 2 + 0.08, 0.2 + i * 0.32, -0.04, w / 2 - 0.08, 0.24 + i * 0.32, 0.04, 0x4a514e);
    d.box(w / 2 - 0.13, 0.95, -0.05, w / 2 - 0.08, 1.15, 0.05, 0x25231f);
    const m = d.mesh(M.metal), mid = (o.a + o.b) / 2, off = o.off || 0.14;
    if (ax === 'x') m.position.set(mid, 0, at + off); else { m.position.set(at + off, 0, mid); m.rotation.y = -Math.PI / 2; }
    scene.add(m);
    const box = ax === 'x' ? { x0: o.a, z0: at - 0.1, x1: o.b, z1: at + 0.17, h: 2.1 } : { x0: at - 0.1, z0: o.a, x1: at + 0.17, z1: o.b, h: 2.1 };
    if (off < 0) { if (ax === 'x') { box.z0 = at - 0.17; box.z1 = at + 0.1; } else { box.x0 = at - 0.17; box.x1 = at + 0.1; } }
    world.doors.push({ m, ax, mid, x: ax === 'x' ? mid : at, z: ax === 'x' ? at : mid, slide: (o.s || 1) * (w - 0.1), box, open: 0, want: 0, w, iron: !!o.iron });
  }
  const D = (a, s, x) => ({ t: 'door', a, b: a + 1, s, ...x }), Wn = (a, b, x) => ({ t: 'win', a, b, ...x }), E = (a, b) => ({ t: 'ext', a, b });

  // 走廊外圈
  wall('x', 10, 10, 37, [10, 19, 28].flatMap(x => [D(x + 0.7, 1), Wn(x + 2.7, x + 6.3), D(x + 7.3, -1)]));
  wall('x', 26, 10, 37, [D(11, 1, { off: -0.14 }), Wn(13.2, 16.2), D(17.3, -1, { off: -0.14 }), { t: 'open', a: 19.5, b: 25.5, h: 2.5 }, D(27, 1, { off: -0.14 }), Wn(29.2, 33.8), D(35, -1, { off: -0.14 })]);
  wall('z', 10, 10, 26, [D(11, 1), Wn(13.2, 14.8), D(16, -1), { t: 'open', a: 21.4, b: 22.6, h: 2.2 }]);
  wall('z', 37, 10, 26, [D(11, 1, { off: -0.14 }), Wn(13.2, 14.8), D(16, -1, { off: -0.14 }), { t: 'door', a: 21.3, b: 22.7, s: 1, iron: 1, off: -0.14 }]);
  // 外牆與隔間
  wall('x', 2, 10, 37, [10, 19, 28].map(x => E(x + 2.5, x + 8.2)));
  [10, 19, 28, 37].forEach(x => wall('z', x, 2, 10));
  wall('x', 34, 10, 37, [E(11, 13.4), { t: 'open', a: 21, b: 24, h: 2.6 }, E(28, 35)]);
  [10, 19, 26, 37].forEach(x => wall('z', x, 26, 34));
  wall('z', 2, 10, 26, [E(11.5, 16.5)]); wall('x', 10, 2, 10); wall('x', 18, 2, 10); wall('x', 26, 2, 10);
  wall('z', 45, 10, 26, [E(11.5, 16.5)]); wall('x', 10, 37, 45); wall('x', 18, 37, 45); wall('x', 26, 37, 45);

  // 中庭矮牆、柱子、樑
  const para = (ax, at, a, b) => { const q = ax === 'x' ? [a, at - 0.1, b, at + 0.1] : [at - 0.1, a, at + 0.1, b]; B.wall.box(q[0], 0, q[1], q[2], 0.95, q[3], 0xffffff, null, 4, 3); B.paint.box(q[0] - 0.03, 0.95, q[1] - 0.05, q[2] + 0.03, 1.02, q[3] + 0.05, 0x77766a); solid(q[0], q[1], q[2], q[3], 1, true); };
  para('x', 13, 13, 22.5); para('x', 13, 24.5, 34); para('x', 23, 13, 21.5); para('x', 23, 23.5, 34); para('z', 13, 13, 23); para('z', 34, 13, 23);
  const pil = (x, z) => { B.wall.box(x - 0.2, 0, z - 0.2, x + 0.2, H, z + 0.2, 0xffffff, null, 4, 3); solid(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 3, true); };
  [13, 17.6, 22.3, 24.7, 29.4, 34].forEach(x => pil(x, 13)); [13, 17.2, 21.3, 23.7, 28.8, 34].forEach(x => pil(x, 23)); [16.4, 19.7].forEach(z => { pil(13, z); pil(34, z); });
  B.wall.box(13, 2.62, 12.85, 34, H, 13.15, 0xffffff, null, 4, 3); B.wall.box(13, 2.62, 22.85, 34, H, 23.15, 0xffffff, null, 4, 3); B.wall.box(12.85, 2.62, 13, 13.15, H, 23, 0xffffff, null, 4, 3); B.wall.box(33.85, 2.62, 13, 34.15, H, 23, 0xffffff, null, 4, 3);
  // 樓上外牆
  B.facade.box(12.8, 3, 12.6, 34.2, 10, 12.9, 0xffffff, null, 6, 7); B.facade.box(12.8, 3, 23.1, 34.2, 10, 23.4, 0xffffff, null, 6, 7); B.facade.box(12.6, 3, 12.8, 12.9, 10, 23.2, 0xffffff, null, 6, 7); B.facade.box(34.1, 3, 12.8, 34.4, 10, 23.2, 0xffffff, null, 6, 7);
  // 地板與天花板
  const slab = (x0, z0, x1, z1) => B.ceil.box(x0, H, z0, x1, H + 0.1, z1, 0xffffff, null, 3, 3);
  slab(10, 2, 37, 13); slab(10, 23, 37, 34); slab(2, 10, 13, 26); slab(34, 10, 45, 26);
  B.floor.box(1.5, -0.2, 1.5, 45.5, 0, 34.5, 0xffffff, null, 4, 4);
  B.floor.box(20, -0.2, 34.4, 25, -0.01, 40, 0xffffff, null, 4, 4);

  /* ---- 燈管 ---- */
  world.tubes = [];
  const tube = (x, z, along) => { const s = along ? [0.62, 0.08] : [0.08, 0.62]; B.metal.box(x - s[0], 2.86, z - s[1], x + s[0], 2.95, z + s[1], 0x8f948c); const m = new T.Mesh(new T.BoxGeometry(along ? 1.16 : 0.045, 0.045, along ? 0.045 : 1.16), new T.MeshBasicMaterial({ color: 0x3a3f3c })); m.position.set(x, 2.83, z); scene.add(m); world.tubes.push({ m, x, z, on: 0 }); };
  for (let x = 12; x < 37; x += 5.6) { tube(x, 11.5, 1); tube(x, 24.5, 1); } [15, 21].forEach(z => { tube(11.5, z, 0); tube(35.5, z, 0); });
  [[14.5, 6], [23.5, 6], [32.5, 6], [6, 14], [6, 22], [41, 14], [41, 22], [14.5, 30], [22.5, 30], [31.5, 30]].forEach(p => tube(p[0], p[1], 1));

  /* ---- 教室家具 ---- */
  function desk(m, chair = true, b = B) {
    b.wood.box(-0.31, 0.71, -0.21, 0.31, 0.745, 0.21, 0xd9c29c, m, 1.2, 1.2); b.metal.box(-0.28, 0.58, -0.18, 0.28, 0.71, 0.19, 0x50605a, m);
    for (const x of [-0.27, 0.27]) for (const z of [-0.17, 0.17]) b.metal.box(x - 0.014, 0, z - 0.014, x + 0.014, 0.6, z + 0.014, 0x6b7772, m);
    if (chair) stool(m.clone().multiply(mat4(0, 0, 0.4)), b);
  }
  function stool(m, b = B) {
    b.wood.box(-0.19, 0.42, -0.18, 0.19, 0.45, 0.18, 0xcbb48c, m, 1.2, 1.2); b.wood.box(-0.19, 0.6, 0.16, 0.19, 0.84, 0.185, 0xcbb48c, m, 1.2, 1.2);
    for (const x of [-0.17, 0.17]) { b.metal.box(x - 0.012, 0, 0.15, x + 0.012, 0.82, 0.175, 0x6b7772, m); b.metal.box(x - 0.012, 0, -0.16, x + 0.012, 0.42, -0.135, 0x6b7772, m); }
  }
  const Q = Math.PI / 2;
  const board = (id, x, z, w, draw) => { const c = cv(1024, 300, g => { g.fillStyle = '#1f3a30'; g.fillRect(0, 0, 1024, 300); for (let i = 0; i < 40; i++) blot(g, Math.random() * 1024, Math.random() * 300, 40 + Math.random() * 130, '#9fb3a6', 0.07); draw && draw(g); }); const m = plane(c, w, w * 0.293, x + 0.035, 1.65, z, Q); B.wood.box(x - 0.02, 1.65 - w * 0.1465 - 0.05, z - w / 2 - 0.05, x + 0.028, 1.65 + w * 0.1465 + 0.05, z + w / 2 + 0.05, 0x8d6f4c); B.metal.box(x, 1.65 - w * 0.1465 - 0.09, z - w / 2, x + 0.11, 1.65 - w * 0.1465 - 0.06, z + w / 2, 0x7c8781); world.decals[id] = m; return m; };
  const chalk = (g, s, x, y, size, a = 0.88, rot = 0, col = '#e9efe6') => { g.save(); g.translate(x, y); g.rotate(rot); g.font = `700 ${size}px ${FONT}`; g.fillStyle = col; g.globalAlpha = a; g.fillText(s, 0, 0); g.globalAlpha = a * 0.25; g.fillText(s, 1.5, 1.5); g.restore(); };
  world.chalk = (id, draw) => { const m = world.decals[id], g = m.material.map.image.getContext('2d'); g.globalAlpha = 1; g.fillStyle = '#1f3a30'; g.fillRect(0, 0, 1024, 300); for (let i = 0; i < 40; i++) blot(g, Math.random() * 1024, Math.random() * 300, 40 + Math.random() * 130, '#9fb3a6', 0.07); draw(g, chalk); m.material.map.needsUpdate = true; };
  const podium = x => { B.wood.box(x + 1.1, 0, 5.3, x + 1.65, 1.0, 6.7, 0x9c7a50, null, 1.5, 1.5); B.wood.box(x + 1.05, 1.0, 5.25, x + 1.7, 1.04, 6.75, 0xc7a878, null, 1.5, 1.5); B.wood.box(x + 0.1, 0, 3, x + 2.2, 0.001, 9, 0x8a7a60); solid(x + 1.1, 5.3, x + 1.65, 6.7, 1.1); };
  const cols = [3.15, 4.4, 5.65, 6.9, 8.15], rows = [3.1, 4.05, 5, 5.95, 6.9];
  const bulletin = (x, z, ry, title) => plane(cv(768, 384, (g, w, h) => { g.fillStyle = '#4b6b52'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7d5f3a'; g.lineWidth = 16; g.strokeRect(0, 0, w, h); g.font = `700 50px ${FONT}`; g.fillStyle = '#efe3b8'; g.textAlign = 'center'; g.fillText(title, w / 2, 72); g.textAlign = 'left'; for (let i = 0; i < 10; i++) { g.save(); g.translate(60 + (i % 5) * 134, 104 + (i / 5 | 0) * 128); g.rotate(rr(-0.09, 0.09)); g.fillStyle = ['#d9d3bd', '#cfc3a2', '#d8c3b9', '#bdc9c4'][R() * 4 | 0]; g.fillRect(0, 0, 108, 108); g.fillStyle = 'rgba(30,26,20,.55)'; for (let k = 0; k < 6; k++) g.fillRect(10, 16 + k * 14, rr(30, 88), 3); g.restore(); } for (let i = 0; i < 12; i++) blot(g, R() * w, R() * h, 110, '#120f08', 0.4); }), 2.8, 1.4, x, 1.65, z, ry);

  // 二年一班：被推倒的桌椅
  board('b1', 10.1, 6, 4.2, g => { for (let i = 0; i < 34; i++) chalk(g, '安靜', rr(-10, 960), rr(40, 295), rr(24, 74), rr(0.25, 0.9), rr(-0.2, 0.2)); });
  podium(10); bulletin(18.88, 6, -Q, '學習園地');
  world.spots.c1 = [[11.4, 1.045, 6.2], [15.1, 0.76, 8.15]]; desk(mat4(15.1, 0, 8.15, Q)); solidM(mat4(15.1, 0, 8.15, Q), 0.31, 0.24, 0.9);
  for (let i = 0; i < 22; i++) { const x = rr(13.6, 17.9), z = rr(2.7, 6.4), k = R(), m = k > 0.66 ? mat4(x, 0.75, z, rr(0, 6), Math.PI, 0) : k > 0.33 ? mat4(x, 0.31, z, rr(0, 6), 0, Q) : mat4(x, 0, z, rr(0, 6)); desk(m, R() > 0.5); if (z < 5.4 && R() > 0.4) desk(mat4(x + rr(-0.2, 0.2), 0.75, z, rr(0, 6), rr(-0.3, 0.3), rr(-0.2, 0.2)), false); solidM(mat4(x, 0, z, 0), 0.38, 0.38, 1.2); }

  // 二年二班：醒來的地方。椅子有兩種版本
  board('b2', 19.1, 6, 4.2);
  podium(19); bulletin(27.88, 4.8, -Q, '二年二班　榮譽榜');
  const cA = { wood: new Batch(), metal: new Batch() }, cB = { wood: new Batch(), metal: new Batch() };
  rows.forEach(rx => cols.forEach(cz => { const x = 19 + rx, m = mat4(x, 0, cz, Q); desk(m, false); solidM(m, 0.31, 0.21, 0.9); solidM(mat4(x + 0.44, 0, cz, Q), 0.17, 0.14, 0.9); stool(mat4(x + 0.4, 0, cz, Q), cA); const f = mat4(x + 0.42, 0, cz, Math.atan2(26.9 - x - 0.42, 3.15 - cz) + Math.PI); stool(f, cB); }));
  world.chairsA = [cA.wood.mesh(M.wood), cA.metal.mesh(M.metal)]; world.chairsB = [cB.wood.mesh(M.wood), cB.metal.mesh(M.metal)];
  world.chairsA.forEach(m => scene.add(m)); world.chairsB.forEach(m => { m.visible = false; scene.add(m); });
  // 最後面多出來的那張桌子
  desk(mat4(26.95, 0, 3.15, Q)); solidM(mat4(26.95, 0, 3.15, Q), 0.31, 0.21, 0.9); desk(mat4(26.95, 0, 6.9, Q)); solidM(mat4(26.95, 0, 6.9, Q), 0.31, 0.21, 0.9);
  world.seat32 = [26.95, 3.15]; world.roll = [20.35, 1.05, 6];

  // 二年三班：花
  board('b3', 28.1, 6, 4.2, g => { for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) chalk(g, '對不起', 22 + i * 112 + (j % 2) * 20, 56 + j * 56, 32, rr(0.3, 0.8)); });
  podium(28); bulletin(36.88, 6, -Q, '公布欄');
  rows.forEach((rx, i) => cols.forEach((cz, j) => { const m = mat4(28 + rx, 0, cz, Q); desk(m); solidM(m, 0.31, 0.21, 0.9); solidM(mat4(28 + rx + 0.44, 0, cz, Q), 0.17, 0.14, 0.9); }));
  { const x = 28 + rows[2], z = cols[2]; cyl(B.paint, x, 0.85, z, 0.045, 0.2, 0xa9b4b8); for (let i = 0; i < 8; i++) { const a = i * 0.8, r = 0.05 + R() * 0.05, y = 1.05 + R() * 0.13; cyl(B.paint, x + Math.cos(a) * r * 0.5, 0.98, z + Math.sin(a) * r * 0.5, 0.004, 0.2, 0x3b4a30); sph(B.paint, x + Math.cos(a) * r, y, z + Math.sin(a) * r, 0.032, 0xe9e6dc, 0.7); } }
  world.spots.c3 = [[28 + rows[2], 0.76, cols[2] + 0.17], [29.4, 1.045, 6.3], [28 + rows[4], 0.76, cols[4]]]; world.spots.c1.push([11.4, 1.045, 5.6]);

  // 音樂教室
  B.metal.box(2.15, 0, 13.2, 2.75, 1.25, 14.8, 0x14110f); B.metal.box(2.75, 0.62, 13.2, 3.1, 0.72, 14.8, 0x14110f); B.paint.box(2.77, 0.72, 13.28, 3.08, 0.735, 14.72, 0xe4dfcf); for (let i = 0; i < 26; i++) if (![2, 6].includes(i % 7)) B.paint.box(2.77, 0.735, 13.3 + i * 0.0546, 2.96, 0.752, 13.325 + i * 0.0546, 0x0a0a0a); [13.25, 14.72].forEach(z => B.metal.box(2.95, 0, z, 3.06, 0.62, z + 0.05, 0x14110f)); solid(2.1, 13.2, 3.1, 14.8, 1.25);
  B.wood.box(3.5, 0, 13.7, 3.85, 0.5, 14.3, 0x4c3420); solid(3.5, 13.7, 3.85, 14.3, 0.5); world.piano = [2.9, 1, 14];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) if (R() > 0.12) { const x = 5.6 + i * 1.05, z = 11.7 + j * 1.45, m = mat4(x, 0, z, Q + rr(-0.35, 0.35)); stool(m); solidM(m, 0.2, 0.2, 0.9); }
  [[4.7, 12.4], [4.8, 15.6]].forEach(p => { cyl(B.metal, p[0], 0.55, p[1], 0.014, 1.1, 0x202020); B.metal.box(-0.23, -0.16, -0.01, 0.23, 0.16, 0.01, 0x1c1c1c, mat4(p[0], 1.15, p[1], Q, -0.35)); [0, 2.1, 4.2].forEach(a => cyl(B.metal, p[0] + Math.cos(a) * 0.13, 0.06, p[1] + Math.sin(a) * 0.13, 0.01, 0.3, 0x202020, 0, 1.2, -a)); });
  [4, 5.6, 7.2].forEach((x, i) => plane(cv(256, 320, (g, w, h) => { g.fillStyle = '#2a1c10'; g.fillRect(0, 0, w, h); const q = g.createRadialGradient(128, 130, 10, 128, 150, 170); q.addColorStop(0, '#6a5739'); q.addColorStop(1, '#17100a'); g.fillStyle = q; g.fillRect(18, 18, 220, 284); g.fillStyle = '#120d0a'; g.beginPath(); g.ellipse(128, 300, 96, 88, 0, 0, 7); g.fill(); g.fillStyle = '#b89b78'; g.beginPath(); g.ellipse(128, 140, 42, 56, 0, 0, 7); g.fill(); g.fillStyle = ['#cfc9bb', '#3a2a1c', '#6e6354'][i]; for (let k = 0; k < 60; k++) { const a = Math.PI + k / 60 * Math.PI; g.beginPath(); g.arc(128 + Math.cos(a) * 50, 128 + Math.sin(a) * 56, rr(8, 17), 0, 7); g.fill(); } g.fillStyle = '#0a0705'; [108, 148].forEach(e => { g.beginPath(); g.ellipse(e, 136, 11, 8, 0, 0, 7); g.fill(); }); g.fillStyle = '#e8dcc0'; [110, 150].forEach(e => g.fillRect(e, 134, 3, 3)); g.strokeStyle = '#4c2c1c'; g.lineWidth = 3; g.beginPath(); g.moveTo(112, 172); g.quadraticCurveTo(128, i === 1 ? 184 : 168, 146, 172); g.stroke(); for (let k = 0; k < 6; k++) blot(g, R() * w, R() * h, 90, '#000', 0.4); g.strokeStyle = '#6d5228'; g.lineWidth = 18; g.strokeRect(6, 6, w - 12, h - 12); }), 0.62, 0.78, x, 1.85, 10.115, 0));
  B.wood.box(7.4, 0, 10.2, 9.6, 0.3, 10.9, 0x7a5c38); world.spots.music = [[2.45, 1.26, 13.6], [7.7, 0.46, 13.15], [2.95, 0.76, 14.4]]; solid(7.4, 10.2, 9.6, 10.9, 0.3); world.spots.music[1] = [8.6, 0.31, 10.6];

  // 廁所
  const tw = (x0, z0, x1, z1, n) => { const w = Math.hypot(x1 - x0, z1 - z0); B.tile.face([x0, 0, z0], [x1, 0, z1], [x1, 2, z1], [x0, 2, z0], n, [[0, 0], [w / 1.2, 0], [w / 1.2, 1.67], [0, 1.67]], new T.Color(1, 1, 1)); };
  tw(2.12, 25.88, 2.12, 18.12, [1, 0, 0]); tw(2.12, 18.12, 9.88, 18.12, [0, 0, 1]); tw(9.88, 25.88, 2.12, 25.88, [0, 0, -1]); tw(9.88, 18.12, 9.88, 21.4, [-1, 0, 0]); tw(9.88, 22.6, 9.88, 25.88, [-1, 0, 0]);
  B.tile.face([2.1, 0.012, 25.9], [9.9, 0.012, 25.9], [9.9, 0.012, 18.1], [2.1, 0.012, 18.1], [0, 1, 0], [[0, 0], [6.5, 0], [6.5, 6.5], [0, 6.5]], new T.Color(0.6, 0.62, 0.6));
  world.stalls = [];
  for (let i = 0; i < 4; i++) {
    const z = 18.9 + i * 1.5; B.metal.box(2.1, 0.12, z - 0.02, 3.8, 2, z + 0.02, 0x6f8a86, null, 1.2, 1.2); solid(2.1, z - 0.04, 3.8, z + 0.04, 2);
    B.paint.box(2.45, 0.012, z + 0.5, 3.15, 0.16, z + 1, 0xc9cbc2); B.paint.box(2.55, 0.1, z + 0.6, 3.05, 0.165, z + 0.9, 0x101211); B.paint.box(2.12, 0.5, z + 0.5, 2.32, 0.9, z + 1, 0xc9cbc2);
    B.metal.box(3.76, 0.12, z, 3.8, 2, z + 0.35, 0x6f8a86, null, 1.2, 1.2); B.metal.box(3.76, 0.12, z + 1.15, 3.8, 2, z + 1.5, 0x6f8a86, null, 1.2, 1.2); solid(3.74, z, 3.82, z + 0.35, 2); solid(3.74, z + 1.15, 3.82, z + 1.5, 2);
    const d = new Batch(); d.box(-0.018, 0.12, 0, 0.018, 1.95, 0.8, 0x7d9a95, null, 1.2, 1.2); d.box(-0.04, 1, 0.68, 0.05, 1.06, 0.74, 0x222222); const m = d.mesh(M.metal); m.position.set(3.78, 0, z + 0.35); scene.add(m);
    const s = { m, i, x: 3.8, z: z + 0.75, open: i === 1 ? 1 : 0, want: i === 1 ? 1 : 0, box: { x0: 3.72, z0: z + 0.35, x1: 3.84, z1: z + 1.15, h: 2 } }; m.rotation.y = s.open * 1.5; world.stalls.push(s);
  }
  B.metal.box(2.1, 0.12, 24.88, 3.8, 2, 24.92, 0x6f8a86, null, 1.2, 1.2); solid(2.1, 24.86, 3.8, 24.94, 2);
  B.tile.box(5, 0.75, 18.12, 9, 0.87, 18.65, 0xffffff, null, 1.2, 1.2); B.tile.box(5, 0, 18.12, 9, 0.75, 18.35, 0xffffff, null, 1.2, 1.2); solid(5, 18.1, 9, 18.65, 0.9); [5.6, 6.6, 7.6, 8.5].forEach(x => { B.paint.box(x - 0.2, 0.872, 18.25, x + 0.2, 0.876, 18.58, 0x2b3130); cyl(B.metal, x, 0.97, 18.22, 0.014, 0.2, 0xaab0ac); B.metal.box(x - 0.012, 1.05, 18.22, x + 0.012, 1.07, 18.36, 0xaab0ac); });
  world.decals.mirror = plane(cv(1024, 300, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#1c2624'); q.addColorStop(0.5, '#2e3b38'); q.addColorStop(1, '#141b1a'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) blot(g, R() * w, R() * h, rr(20, 120), '#000', 0.4); g.strokeStyle = '#69736f'; g.lineWidth = 10; g.strokeRect(0, 0, w, h); }), 4, 1.17, 7, 1.68, 18.135, 0);
  world.spots.wc = [[2.22, 0.92, 18.9 + 4.5 + 0.75], [8.05, 0.88, 18.42]]; world.sink = [6.6, 0.9, 18.4];
  cyl(B.paint, 9.3, 0.16, 25.3, 0.16, 0.32, 0x3b5a78); cyl(B.wood, 9.45, 0.7, 25.55, 0.014, 1.35, 0x9c8460, 0.2, 0.12);

  // 保健室
  const bed = z => { B.metal.box(42.3, 0.42, z - 0.45, 44.6, 0.48, z + 0.45, 0x9aa39f); [[42.32, z - 0.43], [44.55, z - 0.43], [42.32, z + 0.4], [44.55, z + 0.4]].forEach(p => B.metal.box(p[0], 0, p[1], p[0] + 0.04, 0.95, p[1] + 0.04, 0x9aa39f)); B.paint.box(42.35, 0.48, z - 0.43, 44.55, 0.62, z + 0.43, 0xb5b8ae); B.paint.box(44, 0.62, z - 0.25, 44.5, 0.73, z + 0.25, 0xcfd0c5); solid(42.3, z - 0.46, 44.8, z + 0.46, 0.9); };
  bed(12); bed(14.6); const cur = (z, x0, x1) => { for (let x = x0; x < x1; x += 0.11) { const w = Math.sin(x * 16) * 0.035; B.paint.box(x, 0.35, z + w - 0.006, x + 0.115, 2.15, z + w + 0.006, 0x8fa8a0); } B.metal.box(41.9, 2.15, z - 0.012, 44.9, 2.175, z + 0.012, 0xaab0ac); }; cur(13.3, 42.4, 44.9); cur(10.9, 43.8, 44.9); cur(15.9, 43.2, 44.9);
  { const s = new Batch(); [[42.6, 0.1, 0.16], [42.95, 0.13, 0.2], [43.4, 0.16, 0.26], [43.85, 0.15, 0.27], [44.25, 0.13, 0.14]].forEach(p => s.geo(SPH, mat4(p[0], 0.62, 14.6).multiply(new T.Matrix4().makeScale(0.32, p[1] * 1.5, p[2] * 1.25)), 0xc9cabf)); world.body = s.mesh(M.paint); scene.add(world.body); }
  B.wood.box(38, 0.7, 14, 38.7, 0.74, 15.5, 0xb39a70); B.wood.box(38.05, 0, 14.05, 38.65, 0.7, 14.5, 0x7a6040); B.wood.box(38.05, 0, 15.4, 38.65, 0.7, 15.45, 0x7a6040); solid(38, 14, 38.7, 15.5, 0.8); stool(mat4(39.1, 0, 14.8, -Q - 0.4)); solid(38.95, 14.6, 39.3, 15, 0.8);
  B.metal.box(39.6, 0, 17.4, 41.4, 1.75, 17.88, 0xb5bab4); B.night.box(39.7, 0.95, 17.38, 41.3, 1.65, 17.4); for (let i = 0; i < 14; i++) cyl(B.paint, 39.85 + i * 0.1, 1.04, 17.34, 0.03, rr(0.1, 0.18), [0x5a3a1e, 0xb8b4a0, 0x3c5148][i % 3]); solid(39.6, 17.3, 41.4, 17.9, 1.75);
  plane(cv(256, 512, (g, w, h) => { g.fillStyle = '#cfcab8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1814'; const dirs = [0, 1, 2, 3]; [120, 84, 60, 46, 34, 26, 20].reduce((y, s, r) => { const n = Math.min(1 + r, 5); for (let i = 0; i < n; i++) { g.save(); g.translate(w / 2 + (i - (n - 1) / 2) * s * 1.5, y + s / 2); g.rotate(dirs[R() * 4 | 0] * Q); const u = s / 5; g.fillRect(-s / 2, -s / 2, u, s); [0, 2, 4].forEach(k => g.fillRect(-s / 2, -s / 2 + k * u, s, u)); g.restore(); } return y + s + 14; }, 24); for (let i = 0; i < 9; i++) blot(g, R() * w, R() * h, 120, '#2b2010', 0.35); }), 0.55, 1.1, 41, 1.65, 10.115, 0);
  world.spots.health = [[38.35, 0.745, 14.35], [43, 0.625, 12.1]];

  // 體育器材室
  const lv = (y, c) => B.wood.box(-0.7, y, -0.45, 0.7, y + 0.2, 0.45, c, mat4(43.4, 0, 20, Q), 1.5, 1.5); [0, 0.22, 0.44, 0.66].forEach((y, i) => lv(y, 0xb39a70)); B.paint.box(-0.72, 0.87, -0.47, 0.72, 0.98, 0.47, 0x7d5638, mat4(43.4, 0, 20, Q)); solid(42.93, 19.28, 43.87, 20.72, 1);
  for (let i = 0; i < 5; i++) B.paint.box(41.6 + rr(-0.05, 0.05), i * 0.13, 24, 44.6 + rr(-0.05, 0.05), i * 0.13 + 0.12, 25.6, i % 2 ? 0x46597a : 0x3d4e6b); solid(41.6, 24, 44.6, 25.6, 0.7);
  const cage = [38.2, 24.3]; for (let i = 0; i <= 6; i++) { B.metal.box(cage[0] + i * 0.2, 0.15, cage[1], cage[0] + i * 0.2 + 0.015, 0.95, cage[1] + 0.015, 0x8d958f); B.metal.box(cage[0] + i * 0.2, 0.15, cage[1] + 1.2, cage[0] + i * 0.2 + 0.015, 0.95, cage[1] + 1.215, 0x8d958f); B.metal.box(cage[0], 0.15, cage[1] + i * 0.2, cage[0] + 0.015, 0.95, cage[1] + i * 0.2 + 0.015, 0x8d958f); B.metal.box(cage[0] + 1.2, 0.15, cage[1] + i * 0.2, cage[0] + 1.215, 0.95, cage[1] + i * 0.2 + 0.015, 0x8d958f); } [0.15, 0.93].forEach(y => { B.metal.box(cage[0], y, cage[1], cage[0] + 1.21, y + 0.02, cage[1] + 0.02, 0x8d958f); B.metal.box(cage[0], y, cage[1] + 1.2, cage[0] + 1.21, y + 0.02, cage[1] + 1.22, 0x8d958f); }); solid(38.2, 24.3, 39.4, 25.5, 1); for (let i = 0; i < 13; i++) sph(B.paint, 38.4 + (i % 4) * 0.26 + rr(0, 0.05), 0.3 + (i / 8 | 0) * 0.22, 24.55 + (i % 3) * 0.32, 0.12, [0xa4562a, 0xc4bda8, 0x8d3a2c][i % 3]);
  [0.4, 1, 1.6].forEach(y => B.wood.box(38.4, y, 18.12, 42, y + 0.04, 18.62, 0x7a6248)); [38.4, 40.2, 41.96].forEach(x => B.metal.box(x, 0, 18.14, x + 0.04, 1.9, 18.6, 0x59625e)); solid(38.4, 18.1, 42, 18.65, 1.9); for (let i = 0; i < 13; i++) { const x = rr(38.6, 41.8), y = [0.44, 1.04, 1.64][i % 3]; i % 2 ? B.paint.box(x, y, 18.2, x + 0.35, y + rr(0.12, 0.3), 18.5, 0x7a6a4a) : cyl(B.paint, x, y + 0.1, 18.36, 0.13, 0.22, 0x9b4a2a); }
  plane(cv(1024, 512, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 105; i++) { const y = rr(46, 500); chalk(g, '有', rr(0, 980), y, rr(22, 78), rr(0.45, 0.95), rr(-0.35, 0.35), R() > 0.9 ? '#8a2318' : y < 300 ? '#1d1712' : '#ded8c6'); } g.strokeStyle = 'rgba(34,26,20,.8)'; for (let i = 0; i < 40; i++) { g.lineWidth = rr(1, 3); const x = rr(0, 1000), y = rr(150, 340); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-30, 30), y + rr(60, 170)); g.stroke(); } }), 4, 2, 44.88, 1.4, 22.5, -Q, { a: 1 });
  world.spots.store = [[43.4, 0.985, 20.2], [42.4, 0.655, 24.6]]; world.ballAt = [38.9, 0.12, 21.9];

  // 教務處
  const od = (x, z, f) => { B.metal.box(x - 0.7, 0.7, z - 0.38, x + 0.7, 0.74, z + 0.38, 0x8a9088); B.metal.box(x - 0.68, 0, z - 0.36, x - 0.3, 0.7, z + 0.36, 0x737b75); B.metal.box(x + 0.64, 0, z - 0.36, x + 0.68, 0.7, z + 0.36, 0x737b75); solid(x - 0.7, z - 0.4, x + 0.7, z + 0.4, 0.9); B.paint.box(x - 0.2, 0.76, z - 0.16, x + 0.2, 1.1, z + 0.18, 0x8e8b7c); B.night.box(x - 0.16, 0.8, z + f * 0.185 - 0.006, x + 0.16, 1.06, z + f * 0.185 + 0.006); for (let i = 0; i < 4; i++) B.paint.box(x + 0.3 + rr(0, 0.08), 0.74 + i * 0.03, z - 0.2, x + 0.58, 0.77 + i * 0.03, z + 0.15, [0xb9b29a, 0x5e6f86, 0x8c4c3c][i % 3]); };
  [12.6, 14.1, 15.6].forEach(x => { od(x, 29.6, -1); od(x, 30.4, 1); stool(mat4(x + 0.1, 0, 28.9, Math.PI + rr(-0.5, 0.5))); stool(mat4(x, 0, 31.1, rr(-0.5, 0.5))); });
  for (let i = 0; i < 5; i++) { const z = 27.3 + i * 0.52; B.metal.box(10.12, 0, z, 10.7, 1.35, z + 0.5, 0x7c857f); for (let k = 0; k < 4; k++) B.metal.box(10.7, 0.06 + k * 0.33, z + 0.03, 10.715, 0.35 + k * 0.33, z + 0.47, 0x6b746e); } solid(10.1, 27.3, 10.75, 29.9, 1.35);
  B.metal.box(17.6, 0, 32.6, 18.88, 0.85, 33.88, 0x525a56); B.metal.box(17.7, 0.85, 33.3, 18.8, 1.3, 33.85, 0x2f3432); for (let i = 0; i < 9; i++) cyl(B.paint, 17.82 + i * 0.11, 1.12, 33.28, 0.02, 0.03, i === 4 ? 0xb03020 : 0x9a9a90, Q); cyl(B.metal, 18.1, 1, 32.95, 0.009, 0.3, 0x1a1a1a, 0.3); sph(B.metal, 18.1, 1.15, 33, 0.035, 0x1a1a1a); solid(17.6, 32.6, 18.9, 33.9, 1.3);
  B.metal.box(14.9, 1.2, 33.75, 15.6, 1.95, 33.89, 0x6d7a5e); world.keybox = [15.25, 1.5, 33.7];
  world.decals.keybox = plane(cv(384, 420, (g, w, h) => { g.fillStyle = '#6d7a5e'; g.fillRect(0, 0, w, h); g.fillStyle = '#e4dcc0'; g.fillRect(70, 26, 244, 70); g.font = `700 48px ${FONT}`; g.fillStyle = '#1e1a12'; g.textAlign = 'center'; g.fillText('鑰匙箱', w / 2, 78); g.fillStyle = '#22261f'; g.fillRect(112, 130, 160, 220); g.fillStyle = '#101a10'; g.fillRect(126, 142, 132, 34); for (let i = 0; i < 12; i++) { g.fillStyle = '#b9b7a6'; g.fillRect(128 + (i % 3) * 45, 190 + (i / 3 | 0) * 38, 38, 30); } for (let i = 0; i < 6; i++) blot(g, R() * w, R() * h, 120, '#120f08', 0.4); }), 0.7, 0.76, 15.25, 1.575, 33.735, Math.PI);

  // 川堂
  const gate = new Batch(); for (let i = 0; i <= 15; i++) gate.box(-1.5 + i * 0.2 - 0.014, 0, -0.03, -1.5 + i * 0.2 + 0.014, 2.6, 0.03, 0x4c5350); [0.12, 0.9, 1.7, 2.5].forEach(y => gate.box(-1.5, y, -0.036, 1.5, y + 0.04, 0.036, 0x4c5350)); for (let i = 0; i < 15; i++) { gate.box(-0.012, -0.44, -0.015, 0.012, 0.44, 0.015, 0x5b6460, mat4(-1.4 + i * 0.2, 1.32, 0, 0, 0, 0.24)); }
  world.gate = gate.mesh(M.metal); world.gate.position.set(22.5, 0, 34); scene.add(world.gate); world.gateBox = solid(21, 33.92, 24, 34.08, 1, true); world.gateBox.gate = 1; world.gatePos = [22.5, 1.1, 33.9];
  const ch = new Batch(); for (let i = 0; i < 13; i++) ch.geo(new T.TorusGeometry(0.032, 0.009, 5, 9), mat4(22.32 + i * 0.03, 1.12 - Math.sin(i / 12 * Math.PI) * 0.07, 33.93, i % 2 ? 1.3 : 0, 0, 0.6), 0x9a8f7a); ch.box(22.45, 0.93, 33.88, 22.57, 1.04, 33.94, 0x8f7430); world.chain = ch.mesh(M.metal); scene.add(world.chain);
  plane(cv(512, 170, (g, w, h) => { g.fillStyle = '#0a6b41'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9ffe9'; g.font = `700 92px ${FONT}`; g.textAlign = 'center'; g.fillText('緊急出口', w / 2 + 40, 118); g.fillStyle = '#d9ffe9'; g.beginPath(); g.arc(66, 40, 13, 0, 7); g.fill(); g.lineWidth = 15; g.strokeStyle = '#d9ffe9'; g.lineCap = 'round'; g.beginPath(); g.moveTo(62, 62); g.lineTo(54, 98); g.lineTo(78, 116); g.moveTo(54, 98); g.lineTo(30, 132); g.moveTo(62, 66); g.lineTo(92, 80); g.moveTo(60, 66); g.lineTo(34, 80); g.stroke(); }), 0.9, 0.3, 22.5, 2.8, 33.88, Math.PI, { glow: 1 });
  B.metal.box(19.12, 0, 28.6, 19.6, 2, 32.2, 0x5f5140); B.night.box(19.6, 0.3, 28.7, 19.615, 1.9, 32.1); solid(19.1, 28.6, 19.65, 32.2, 2, true); for (let i = 0; i < 6; i++) { const z = 28.95 + i * 0.56; cyl(B.metal, 19.64, 1.08, z, 0.03, 0.001, 0xb08a3a); }
  bulletin(25.88, 30, -Q, '本月　榮譽榜'); B.wood.box(24.9, 0.4, 28.6, 25.35, 0.45, 31.4, 0x9c7a50); [28.8, 31.1].forEach(z => B.metal.box(24.95, 0, z, 25.3, 0.4, z + 0.05, 0x59625e)); solid(24.9, 28.6, 25.35, 31.4, 0.5);

  // 圖書室
  [28.7, 30.35, 32, 33.65].forEach((x, i) => { B.wood.box(x - 0.24, 0, 27.9, x + 0.24, 2.05, 32.4, 0x6b4c2e, null, 1.5, 1.5); solid(x - 0.25, 27.9, x + 0.25, 32.4, 2.05, true); for (const s of [-1, 1]) { const q = x + s * 0.246, a = s > 0 ? 32.36 : 27.94, b = s > 0 ? 27.94 : 32.36; B.books.face([q, 0.08, a], [q, 0.08, b], [q, 1.98, b], [q, 1.98, a], [s, 0, 0], [[i * 0.13, 0], [i * 0.13 + 1.3, 0], [i * 0.13 + 1.3, 1], [i * 0.13, 1]], new T.Color(1, 1, 1)); } });
  B.wood.box(35, 0.7, 29.4, 36.4, 0.75, 31.4, 0xa2814f); [[35.05, 29.45], [36.28, 29.45], [35.05, 31.28], [36.28, 31.28]].forEach(p => B.wood.box(p[0], 0, p[1], p[0] + 0.07, 0.7, p[1] + 0.07, 0x7a5c38)); solid(35, 29.4, 36.4, 31.4, 0.8);
  world.spots.lib = [[35.7, 0.76, 30.4], [27.1, 0.76, 33.3]]; B.wood.box(26.4, 0.7, 32.9, 27.6, 0.75, 33.7, 0xa2814f); B.wood.box(26.45, 0, 32.95, 26.55, 0.7, 33.65, 0x7a5c38); B.wood.box(27.45, 0, 32.95, 27.55, 0.7, 33.65, 0x7a5c38); solid(26.4, 32.9, 27.6, 33.7, 0.8);

  /* ---- 門牌 ---- */
  const sign = (s, x, z, ry) => { const c = cv(384, 128, (g, w, h) => { g.fillStyle = '#d3cdb6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2c4a3d'; g.lineWidth = 9; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#1d2c25'; g.font = `700 ${s.length > 4 ? 60 : 72}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 4); blot(g, 40, 100, 120, '#1a1408', 0.5); }); plane(c, 0.72, 0.24, x, 2.42, z, ry); plane(c, 0.72, 0.24, x, 2.42, z, ry + Math.PI); };
  sign('二年一班', 12.1, 10.5, Q); sign('二年二班', 21.1, 10.5, Q); sign('二年三班', 30.1, 10.5, Q); sign('音樂教室', 10.5, 12.4, 0); sign('廁所', 10.5, 21, 0); sign('保健室', 36.5, 12.4, 0); sign('體育器材室', 36.5, 21, 0); sign('教務處', 12.4, 25.5, Q); sign('圖書室', 28.4, 25.5, Q); sign('川堂', 19.2, 25.5, Q);

  /* ---- 掃具櫃（躲藏點） ---- */
  const lockerB = (x, z, dir) => {
    const ry = [0, Q, Math.PI, -Q][dir], m = mat4(x, 0, z, ry); B.metal.box(-0.4, 0, -0.25, 0.4, 1.9, 0.25, 0x73807a, m); B.metal.box(-0.37, 0.06, 0.25, -0.01, 1.84, 0.27, 0x7f8d86, m); B.metal.box(0.01, 0.06, 0.25, 0.37, 1.84, 0.27, 0x7f8d86, m); for (const s of [-0.19, 0.19]) for (let i = 0; i < 6; i++) B.metal.box(s - 0.12, 1.42 + i * 0.055, 0.268, s + 0.12, 1.44 + i * 0.055, 0.276, 0x1a1f1c, m); B.metal.box(0.03, 0.95, 0.27, 0.05, 1.1, 0.3, 0x2a2a28, m); solidM(m, 0.4, 0.27, 1.9);
    const f = new T.Vector3(0, 0, 1).applyAxisAngle(new T.Vector3(0, 1, 0), ry); world.lockers.push({ x, z, fx: f.x, fz: f.z, ox: x + f.x * 0.62, oz: z + f.z * 0.62 });
  };
  lockerB(19, 10.37, 0); lockerB(28, 10.37, 0); lockerB(18.88, 25.63, 2); lockerB(26.3, 25.63, 2); lockerB(10.37, 18.6, 1); lockerB(36.63, 18.6, 3);
  lockerB(27.4, 2.37, 0); lockerB(18.4, 8.6, 3); lockerB(36.62, 3, 3); lockerB(9.62, 14, 3); lockerB(44.4, 17.63, 2); lockerB(10.38, 32.6, 1); lockerB(36.62, 27.4, 3); lockerB(37.4, 19.4, 1);

  /* ---- 走廊雜物 ---- */
  B.metal.box(16.6, 0, 25.45, 17.05, 1.15, 25.88, 0xa5aca6); B.paint.box(16.66, 0.72, 25.43, 16.99, 0.98, 25.45, 0x1a2024); solid(16.6, 25.4, 17.05, 25.9, 1.15);
  B.metal.box(36.72, 0.6, 14.98, 36.9, 1.4, 15.6, 0x8a2a20); B.metal.box(10.1, 0.6, 14.98, 10.28, 1.4, 15.6, 0x8a2a20);
  const pot = (x, z) => { cyl(B.paint, x, 0.16, z, 0.17, 0.32, 0x7a4630); for (let i = 0; i < 9; i++) { const a = i * 0.7; B.paint.box(-0.02, 0, -0.004, 0.02, rr(0.4, 0.75), 0.004, 0x2f3b24, mat4(x, 0.3, z, a, rr(0.2, 0.75))); } solid(x - 0.17, z - 0.17, x + 0.17, z + 0.17, 0.7); };
  [[15.3, 12.6], [27, 12.6], [31.6, 12.6], [16, 23.4], [31, 23.4], [12.6, 18], [34.4, 18]].forEach(p => pot(...p));
  const clock = (x, y, z, ry) => plane(cv(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = '#c9c4b2'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#2a2a28'; g.stroke(); g.fillStyle = '#1a1814'; g.font = '700 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) g.fillText(i, 128 + Math.sin(i / 6 * Math.PI) * 94, 128 - Math.cos(i / 6 * Math.PI) * 94); const hand = (a, l, w) => { g.lineWidth = w; g.strokeStyle = '#1a1814'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); g.stroke(); }; hand((10 + 32 / 60) / 6 * Math.PI, 56, 9); hand(32 / 30 * Math.PI, 84, 6); }), 0.4, 0.4, x, y, z, ry, { a: 1 });
  clock(19.14, 2.6, 6, Q); clock(24.5, 2.72, 10.115, 0); clock(22.5, 2.75, 26.115, 0);
  plane(cv(256, 340, (g, w, h) => { g.fillStyle = '#d5ceb8'; g.fillRect(0, 0, w, h); g.fillStyle = '#8f2f24'; g.font = `700 44px ${FONT}`; g.textAlign = 'center'; g.fillText('輕聲慢步', w / 2, 70); g.fillStyle = '#222'; g.font = `400 26px ${FONT}`; ['走廊不可奔跑', '她會聽見'].forEach((s, i) => { g.globalAlpha = i ? 0.5 : 1; g.fillText(s, w / 2, 160 + i * 60); }); g.globalAlpha = 1; blot(g, 30, 300, 200, '#241a08', 0.6); }), 0.5, 0.66, 36.88, 1.6, 20.3, -Q);

  /* ---- 中庭：榕樹、石像、雨 ---- */
  B.paint.box(13.1, 0.002, 13.1, 33.9, 0.006, 22.9, 0x2b3327, null, 3, 3); B.paint.box(21.7, 0.006, 13, 24.2, 0.012, 23, 0x5c5c52, null, 2, 2);
  const tree = [29, 18]; cyl(B.paint, tree[0], 1.6, tree[1], 0.42, 3.2, 0x3b3226); for (let i = 0; i < 9; i++) { const a = i * 0.7; cyl(B.paint, tree[0] + Math.cos(a) * 0.42, 1.3, tree[1] + Math.sin(a) * 0.42, rr(0.09, 0.2), 2.8, 0x352c21, Math.sin(a) * 0.13, -Math.cos(a) * 0.13); cyl(B.paint, tree[0] + Math.cos(a) * 1.3, 3.7, tree[1] + Math.sin(a) * 1.3, 0.12, 2.6, 0x32291f, Math.sin(a) * 1, -Math.cos(a) * 1); }
  for (let i = 0; i < 26; i++) { const a = R() * 6.3, r = rr(0.3, 3.4); sph(B.paint, tree[0] + Math.cos(a) * r, rr(4.2, 5.8), tree[1] + Math.sin(a) * r, rr(0.8, 1.4), [0x1b2616, 0x222e1a, 0x161f13][i % 3], 0.6); }
  for (let i = 0; i < 70; i++) { const a = R() * 6.3, r = rr(0.6, 3.1), l = rr(0.8, 2.8); B.paint.box(tree[0] + Math.cos(a) * r, 4.2 - l, tree[1] + Math.sin(a) * r, tree[0] + Math.cos(a) * r + 0.018, 4.4, tree[1] + Math.sin(a) * r + 0.018, 0x2c251b); }
  cyl(B.paint, tree[0], 0.2, tree[1], 1.25, 0.4, 0x5b594e); solid(tree[0] - 1.05, tree[1] - 1.05, tree[0] + 1.05, tree[1] + 1.05, 3, true);

  const st = new T.Group(), sb = new Batch(), sh = new Batch(), sc = 0x9b9c92;
  sb.box(-0.42, 0, -0.42, 0.42, 0.85, 0.42, 0x77786e); sb.box(-0.48, 0.85, -0.48, 0.48, 0.95, 0.48, 0x808177);
  const prof = (pts, sz, col, y) => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 32); if (y) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.sin(a * 13) * 0.07 * Math.max(0, 0.75 - p.getY(i)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); } sb.geo(g, mat4(0, 0.95, 0).multiply(new T.Matrix4().makeScale(1, 1, sz)), col); };
  prof([[0, 0], [0.24, 0], [0.25, 0.06], [0.24, 0.3], [0.19, 0.62], [0.142, 0.8]], 0.8, sc, 1); prof([[0.142, 0.78], [0.15, 0.92], [0.17, 1.06], [0.165, 1.14], [0.1, 1.2], [0.046, 1.23], [0.042, 1.34]], 0.66, sc);
  [-1, 1].forEach(s => { cyl(sb, s * 0.185, 1.93, 0.05, 0.04, 0.3, sc, -0.4, s * 0.14); cyl(sb, s * 0.135, 1.81, 0.2, 0.031, 0.27, sc, -1.45, s * 0.42); sph(sb, s * 0.09, 1.83, 0.32, 0.038, sc); sb.box(0, -0.13, -0.01, 0.17 * s, 0.12, 0.01, 0xb4b5a9, mat4(0, 1.9, 0.36, 0, -0.75, 0)); });
  sh.geo(headGeo(false), mat4(0, 0.13, 0.01, 0, 0.12, 0, 1.12), sc); sh.geo(new T.SphereGeometry(0.128, 24, 16, 0, 6.3, 0, 1.45), mat4(0, 0.14, -0.012, 0, -0.42, 0), 0x7f8077); sph(sh, 0, 0.1, -0.055, 0.105, 0x7f8077, 1.25); [-1, 1].forEach(s => { cyl(sh, s * 0.1, -0.02, 0.015, 0.022, 0.26, 0x7f8077, 0, s * 0.12); sph(sh, s * 0.118, -0.15, 0.02, 0.026, 0x7f8077, 1.4); });
  st.add(sb.mesh(M.paint)); const shm = sh.mesh(M.paint); shm.position.set(0, 2.18, 0); st.add(shm); st.position.set(18, 0, 18); st.rotation.y = 0; scene.add(st); world.statue = { g: st, head: shm, x: 18, z: 18 }; world.statueBox = solid(17.55, 17.55, 18.45, 18.45, 3, true);

  { // 雨絲
    const n = 1100, p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = 13 + Math.random() * 21, z = 13 + Math.random() * 10, y = Math.random() * 10; p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('e', new T.BufferAttribute(e, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(23.5, 5, 18), 16);
    const m = new T.LineSegments(g, new T.ShaderMaterial({ uniforms: { t: U.time, f: U.flash }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float e;uniform float t;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*11.,10.)+e*.42;p.x+=e*.03;a=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float f;varying float a;void main(){gl_FragColor=vec4(vec3(.05,.07,.09)*(1.+f*9.)*a,1.);}' })); scene.add(m);
  }
  // 樓上唯一亮著的窗
  world.window2 = plane(cv(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 6, 64, 64, 90); q.addColorStop(0, '#7d6b3c'); q.addColorStop(1, '#2a2110'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); g.fillStyle = '#050403'; g.beginPath(); g.ellipse(64, 62, 13, 17, 0, 0, 7); g.fill(); g.fillRect(46, 74, 36, 60); g.beginPath(); g.ellipse(64, 84, 21, 15, 0, 0, 7); g.fill(); g.fillStyle = '#4a4b45'; g.fillRect(62, 0, 5, 128); }), 1.5, 1.5, 28, 5.7, 12.93, 0, { glow: 1 }); world.window2.visible = false;

  const cast = { wall: 1, wood: 1, metal: 1, paint: 1, books: 1 };
  for (const k in B) if (B[k].ix.length) { const m = B[k].mesh(M[k], !!cast[k]); m.matrixAutoUpdate = false; if (k === 'glass') { m.receiveShadow = false; m.renderOrder = 3; } scene.add(m); }

  world.batt = [[14.1, 0.77, 29.85], [21.9 + 0.2, 0.76, 8.15], [8.9, 0.88, 18.4], [36.1, 0.76, 29.7], [40.3, 1.05, 18.5], [38.3, 0.76, 15.2], [3, 0.76, 13.5], [29.35, 1.05, 5.6], [25.1, 0.46, 29.2]];
  world.waypoints = [[11.5, 11.5], [17, 11.5], [23.5, 11.5], [30, 11.5], [35.5, 11.5], [35.5, 18], [35.5, 24.5], [29, 24.5], [22.5, 24.5], [16, 24.5], [11.5, 24.5], [11.5, 18], [14, 8.8], [23.5, 8.9], [32.5, 8.9], [6, 13.5], [7, 22], [40, 13], [40, 22], [14.2, 28], [22.5, 29], [29.5, 33], [27.2, 28.5], [34.5, 28], [23, 18]];
  buildNav();
}

/* ================= 路徑格 ================= */
const NG = { s: 0.5, w: 94, h: 82, g: null };
function buildNav() {
  NG.g = new Uint8Array(NG.w * NG.h); const r = 0.22;
  for (let j = 0; j < NG.h; j++) for (let i = 0; i < NG.w; i++) { const x = (i + 0.5) * NG.s, z = (j + 0.5) * NG.s; const inb = x > 2 && x < 45 && z > 2 && z < 34; NG.g[j * NG.w + i] = inb && !world.nav.some(b => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) ? 1 : 0; }
}
const cell = (x, z) => [Math.max(0, Math.min(NG.w - 1, x / NG.s | 0)), Math.max(0, Math.min(NG.h - 1, z / NG.s | 0))];
const free = (i, j) => i >= 0 && j >= 0 && i < NG.w && j < NG.h && NG.g[j * NG.w + i] === 1;
function near(x, z) { const [a, b] = cell(x, z); for (let r = 0; r < 6; r++) { let best = null, bd = 1e9; for (let j = b - r; j <= b + r; j++) for (let i = a - r; i <= a + r; i++) if (free(i, j)) { const d = ((i + 0.5) * NG.s - x) ** 2 + ((j + 0.5) * NG.s - z) ** 2; if (d < bd) { bd = d; best = [i, j]; } } if (best) return best; } return null; }
function findPath(x0, z0, x1, z1) {
  const A = near(x0, z0), Z = near(x1, z1); if (!A || !Z) return null; const W = NG.w, N = W * NG.h, gs = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), heap = [], s = A[1] * W + A[0], e = Z[1] * W + Z[0];
  const push = (f, n) => { heap.push([f, n]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let a = i * 2 + 1; if (a >= heap.length) break; if (a + 1 < heap.length && heap[a + 1][0] < heap[a][0]) a++; if (heap[i][0] <= heap[a][0]) break; [heap[a], heap[i]] = [heap[i], heap[a]]; i = a; } } return r; };
  const hf = n => { const dx = Math.abs(n % W - Z[0]), dz = Math.abs((n / W | 0) - Z[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  gs[s] = 0; push(hf(s), s);
  while (heap.length) {
    const [f, n] = pop(); if (n === e) break; if (f - hf(n) > gs[n] + 1e-3) continue; const i = n % W, j = n / W | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj || !free(i + di, j + dj)) continue; if (di && dj && (!free(i + di, j) || !free(i, j + dj))) continue; const m = n + dj * W + di, c = gs[n] + (di && dj ? 1.414 : 1); if (c < gs[m]) { gs[m] = c; from[m] = n; push(c + hf(m), m); } }
  }
  if (from[e] < 0 && e !== s) return null; const o = []; for (let n = e; n >= 0; n = from[n]) { o.push([(n % W + 0.5) * NG.s, ((n / W | 0) + 0.5) * NG.s]); if (n === s) break; } o.reverse(); o.len = gs[e] * NG.s; return o;
}
function segBox(x0, z0, x1, z1, b) { let a = 0, c = 1; const dx = x1 - x0, dz = z1 - z0; for (const [p, d, lo, hi] of [[x0, dx, b.x0, b.x1], [z0, dz, b.z0, b.z1]]) { if (Math.abs(d) < 1e-7) { if (p < lo || p > hi) return false; } else { let m = (lo - p) / d, n = (hi - p) / d; if (m > n) [m, n] = [n, m]; a = Math.max(a, m); c = Math.min(c, n); if (a > c) return false; } } return true; }
function clear(x0, z0, x1, z1) {
  for (const b of world.sight) if (segBox(x0, z0, x1, z1, b)) return false;
  for (const d of world.doors) if (d.open < 0.6 && segBox(x0, z0, x1, z1, d.box)) return false;
  for (const d of world.stalls) if (d.open < 0.5 && segBox(x0, z0, x1, z1, d.box)) return false; return true;
}

/* ================= 她 ================= */
function headGeo(open) {
  const g = new T.SphereGeometry(1, 56, 44), p = g.attributes.position; const G = (a, b, s) => Math.exp(-(a * a + b * b) / s);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 1;
    if (z > 0) { r -= 0.17 * (G(Math.abs(x) - 0.36, y - 0.08, 0.026)); r += 0.13 * Math.exp(-(x * x / 0.007 + (y + 0.13) ** 2 / 0.035)); r += 0.05 * G(Math.abs(x) - 0.48, y + 0.2, 0.04); r += 0.05 * Math.exp(-((y - 0.27) ** 2 / 0.01 + x * x / 0.3)); r -= (open ? 0.42 : 0.03) * Math.exp(-(x * x / (open ? 0.05 : 0.04) + (y + 0.56) ** 2 / (open ? 0.05 : 0.002))); }
    const jaw = y < 0 ? 1 - 0.36 * Math.min(1, -y) : 1; x *= r * jaw; z *= r * (y < 0 ? 1 - 0.12 * -y : 1); y *= r; if (open && y < -0.35) y = -0.35 + (y + 0.35) * 1.5; p.setXYZ(i, x * 0.094, y * 0.132, z * 0.108);
  }
  g.computeVertexNormals(); return g;
}
function faceTex(open) {
  return tx(cv(2048, 1024, (g, w, h) => {
    g.fillStyle = '#a9aca3'; g.fillRect(0, 0, w, h); const X = u => 512 + Math.asin(Math.max(-1, Math.min(1, u))) * 326, Y = v => 512 - Math.asin(v) * 326;
    for (let i = 0; i < 80; i++) blot(g, rr(80, 940), rr(180, 900), rr(20, 110), ['#5a6a66', '#c8c9bd', '#6d5a5c', '#3f4b4a'][i % 4], 0.22);
    g.lineWidth = 1.4; for (let i = 0; i < 46; i++) crack(g, rr(230, 800), rr(280, 800), rr(6, 18), 'rgba(52,58,78,.4)');
    for (const s of [-1, 1]) {
      const ex = X(0.36 * s), ey = Y(0.08); blot(g, ex, ey, 150, '#1a1214', 0.95); blot(g, ex, ey, 100, '#070405', 1); blot(g, ex, ey, 74, '#000', 1); g.fillStyle = '#020101'; g.beginPath(); g.ellipse(ex, ey, 56, open ? 52 : 40, 0, 0, 7); g.fill();
      g.fillStyle = '#d8dcd4'; g.beginPath(); g.arc(ex - s * 5, ey + 3, open ? 9 : 7, 0, 7); g.fill(); blot(g, ex - s * 5, ey + 3, 26, '#aab2ae', 0.45);
      for (let k = 0; k < 7; k++) { const x = ex + rr(-34, 34), l = rr(80, 260), q = g.createLinearGradient(0, ey, 0, ey + l); q.addColorStop(0, 'rgba(8,4,5,.95)'); q.addColorStop(1, 'rgba(8,4,5,0)'); g.fillStyle = q; g.fillRect(x, ey + 26, rr(3, 9), l); }
    }
    blot(g, X(0), Y(-0.22), 34, '#2b2526', 0.7); const my = Y(-0.56);
    if (open) { g.fillStyle = '#050102'; g.beginPath(); g.ellipse(512, my, 96, 118, 0, 0, 7); g.fill(); blot(g, 512, my, 190, '#1b0a0c', 0.9); g.fillStyle = '#050102'; g.beginPath(); g.ellipse(512, my, 90, 112, 0, 0, 7); g.fill(); g.fillStyle = '#8d8672'; for (let i = 0; i < 9; i++) { g.fillRect(446 + i * 15, my - 98 + Math.abs(i - 4) * 7, 12, rr(18, 30)); g.fillRect(452 + i * 14, my + 74 - Math.abs(i - 4) * 6, 11, rr(14, 24)); } }
    else { g.strokeStyle = '#160a0c'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(404, my + 4); g.quadraticCurveTo(512, my + 30, 620, my + 4); g.stroke(); g.lineWidth = 2.4; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(420 + i * 23, my - 13); g.lineTo(424 + i * 23, my + 36); g.stroke(); } blot(g, 512, my + 10, 130, '#1b0f12', 0.6); }
  }));
}
function makeGhost() {
  const root = new T.Group(), body = new T.Group(); root.add(body);
  const skin = 0x9ea29a, L = o => sky(new T.MeshLambertMaterial(o));
  const cloth = tx(cv(512, 512, (g, w, h) => { g.fillStyle = '#b9bab0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) blot(g, R() * w, R() * h, rr(20, 120), ['#3a3526', '#5d563d', '#20211c'][i % 3], 0.35); for (let i = 0; i < 30; i++) { g.globalAlpha = 0.28; g.fillStyle = '#23211a'; g.fillRect(R() * w, 0, rr(2, 8), h); } g.globalAlpha = 1; }));
  const skirtT = tx(cv(512, 256, (g, w, h) => { g.fillStyle = '#1a2230'; g.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.45)' : 'rgba(120,140,170,.09)'; g.fillRect(i * 21.4, 0, 11, h); } for (let i = 0; i < 14; i++) blot(g, R() * w, R() * h, 70, '#0a0a08', 0.5); }));
  const lathe = (pts, sz, mat) => { const m = new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 28), mat); m.scale.z = sz; m.castShadow = true; return m; };
  const mCloth = L({ map: cloth, side: 2 }), mSkirt = L({ map: skirtT, side: 2 }), mSkin = L({ color: skin, map: TX.grime });
  const skirt = lathe([[0.27, 0.42], [0.25, 0.55], [0.2, 0.8], [0.145, 1.0], [0.135, 1.04]], 0.74, mSkirt); { const p = skirt.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + Math.sin(a * 14) * 0.05 * (1.04 - p.getY(i)) * 2; p.setX(i, x * k); p.setZ(i, z * k); p.setY(i, p.getY(i) - (p.getY(i) < 0.5 ? Math.abs(Math.sin(a * 5)) * 0.06 : 0)); } skirt.geometry.computeVertexNormals(); }
  body.add(skirt, lathe([[0.15, 0.98], [0.14, 1.08], [0.155, 1.2], [0.17, 1.32], [0.15, 1.4], [0.06, 1.45], [0.045, 1.46]], 0.62, mCloth));
  const cy = (r0, r1, l, mat) => { const m = new T.Mesh(new T.CylinderGeometry(r0, r1, l, 9), mat); m.position.y = -l / 2; m.castShadow = true; const g = new T.Group(); g.add(m); return g; };
  const neck = cy(0.036, 0.042, 0.16, mSkin); neck.position.set(0, 1.55, 0.005); body.add(neck);
  const arms = [-1, 1].map(s => {
    const up = cy(0.05, 0.034, 0.36, mSkin); up.position.set(s * 0.17, 1.38, 0); const sl = new T.Mesh(new T.CylinderGeometry(0.066, 0.08, 0.22, 12, 1, true), mCloth); sl.position.y = -0.09; up.add(sl);
    const lo = cy(0.031, 0.02, 0.4, mSkin); lo.position.y = -0.35; up.add(lo); const hand = new T.Group(); hand.position.y = -0.4; lo.add(hand); const palm = new T.Mesh(new T.SphereGeometry(0.034, 10, 8), mSkin); palm.scale.set(0.9, 1.4, 0.5); palm.position.y = -0.035; hand.add(palm);
    for (let i = 0; i < 5; i++) { const f1 = cy(0.0085, 0.007, i ? 0.075 : 0.05, mSkin); f1.position.set((i - 2) * 0.014, -0.07 + (i ? 0 : 0.03), 0); f1.rotation.set(-0.25 - i * 0.04, 0, (i - 2) * 0.11); const f2 = cy(0.0068, 0.0025, i ? 0.085 : 0.05, mSkin); f2.position.y = i ? -0.073 : -0.048; f2.rotation.x = -0.45; f1.add(f2); hand.add(f1); }
    body.add(up); return { up, lo, hand, s };
  });
  [-1, 1].forEach(s => { const l = cy(0.045, 0.028, 0.44, mSkin); l.position.set(s * 0.075, 0.5, 0); l.rotation.x = 0.06; body.add(l); const ft = new T.Mesh(new T.SphereGeometry(0.045, 10, 8), s > 0 ? L({ color: 0x141414 }) : mSkin); ft.scale.set(0.8, 0.55, 1.9); ft.position.set(s * 0.075, 0.07, 0.06); ft.rotation.x = 0.5; body.add(ft); });

  const head = new T.Group(); head.position.set(0, 1.58, 0.02); body.add(head);
  const calm = new T.Mesh(headGeo(false), L({ map: faceTex(false) })), wide = new T.Mesh(headGeo(true), L({ map: faceTex(true) })); wide.visible = false; calm.castShadow = wide.castShadow = true; head.add(calm, wide);
  // 頭髮：一條一條的緞帶
  const hb = new Batch(), up = new T.Vector3(0, 1, 0);
  const ribbon = (a, len, w, spread, lift = 0, hb_ = hb) => {
    const pts = [[0.012, 0.143], [0.06, 0.135], [0.098, 0.098], [0.112, 0.03], [0.116, -0.07], [0.122 + spread * 0.4, -0.2], [0.128 + spread, -0.2 - len * 0.5], [0.124 + spread * 1.3, -0.2 - len]], ws = [0.6, 1, 1.2, 1.2, 1.15, 1, 0.75, 0.12]; let pv = null; const wob = rr(-0.12, 0.12);
    pts.forEach((p, i) => { const an = a + wob * i / 7, r = p[0] + lift, c = new T.Vector3(Math.sin(an) * r, p[1], Math.cos(an) * r * 1.08), t = new T.Vector3(Math.cos(an), 0, -Math.sin(an)).multiplyScalar(w * ws[i] / 2), l = c.clone().sub(t), q = c.clone().add(t); if (pv) hb_.face(pv[0].toArray(), pv[1].toArray(), q.toArray(), l.toArray(), [Math.sin(an), 0.25, Math.cos(an)], [[0, 0], [1, 0], [1, 1], [0, 1]], new T.Color(1, 1, 1)); pv = [l, q]; });
  };
  for (let i = 0; i < 120; i++) { let a = i / 120 * 6.283; const f = Math.min(a, 6.283 - a); if (f < 0.55) continue; ribbon(a, rr(0.4, 0.62), rr(0.022, 0.05), rr(-0.01, 0.03), rr(-0.002, 0.007)); }
  const fb = new Batch(); [-0.6, -0.48, -0.38, -0.27, 0.04, 0.4, 0.52, 0.64].forEach((a, i) => ribbon(a, rr(0.3, 0.5), rr(0.011, 0.024), rr(-0.005, 0.015), 0.006 + i * 0.0006, fb));
  const hairM = sky(new T.MeshPhongMaterial({ color: 0x050506, specular: 0x23282c, shininess: 34, side: 2 }), 'float hk=clamp((.05-position.y)*1.6,0.,1.);transformed.x+=sin(uTime*2.3+position.y*7.+position.z*9.)*.014*hk;transformed.z+=cos(uTime*1.7+position.x*22.)*.012*hk;');
  [-0.5, -0.33, 0.3, 0.44].forEach((a, i) => ribbon(a, rr(0.3, 0.45), 0.007, 0.004, 0.005 + i * 0.0006)); const hair = hb.mesh(hairM), bangs = fb.mesh(hairM); head.add(hair, bangs);
  const cap = new T.Mesh(new T.SphereGeometry(0.112, 24, 14, 0, 6.3, 0, 1.42), hairM); cap.scale.set(0.93, 1.2, 1.06); cap.position.set(0, 0.0, -0.012); cap.rotation.x = -0.34; head.add(cap);
  // 制服上的學號
  const num = new T.Mesh(new T.PlaneGeometry(0.085, 0.036), sky(new T.MeshLambertMaterial({ map: tx(cv(256, 108, g => { g.fillStyle = '#c7c4b2'; g.fillRect(0, 0, 256, 108); g.fillStyle = '#7a1f1a'; g.font = '700 84px serif'; g.textAlign = 'center'; g.fillText('2232', 128, 84); }), false) }))); num.position.set(0.075, 1.3, 0.104); num.rotation.set(-0.12, 0.2, 0); body.add(num);
  root.visible = false;
  let last = 0, tilt = 0, tw = 0;
  const gh = {
    root, body, head, arms, calm, wide,
    face(open) { calm.visible = !open; wide.visible = open; bangs.visible = !open; },
    pose(t, mode, sp) { // 十格動畫，不順才可怕
      if (t - last < 0.09) return; last = t; const j = k => (Math.random() - 0.5) * k, ch = mode === 'chase';
      if (Math.random() < 0.08) tilt = j(ch ? 1.4 : 0.8); tw += (tilt - tw) * 0.5; head.rotation.set((ch ? -0.1 : 0.32) + j(0.05), j(0.08), tw);
      const w = Math.sin(t * (ch ? 9 : 3)); arms.forEach(a => { a.up.rotation.set(ch ? -1.35 + j(0.18) + w * a.s * 0.14 : 0.05 + w * 0.05 * a.s, 0, a.s * (ch ? 0.12 : 0.07) + j(0.03)); a.lo.rotation.x = ch ? -0.25 + j(0.2) : -0.12; a.hand.rotation.set(ch ? 0.5 : -0.1, 0, j(0.12)); });
      body.rotation.set(ch ? 0.2 : 0.03, j(0.03), Math.sin(t * 2.1) * 0.025); body.position.y = 0.02 + (ch ? Math.abs(w) * 0.05 : Math.sin(t * 1.6) * 0.015);
    }
  };
  return gh;
}

/* ================= 小道具 ================= */
function makePage() { const c = cv(256, 352, (g, w, h) => { g.fillStyle = '#d6cba6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,90,110,.5)'; for (let y = 40; y < h; y += 24) { g.beginPath(); g.moveTo(10, y); g.lineTo(w - 10, y); g.stroke(); } g.fillStyle = 'rgba(30,25,20,.75)'; for (let y = 36; y < h - 60; y += 24) for (let x = 18; x < w - 40; x += 20) if (Math.random() > 0.25) g.fillRect(x, y - 12, 12, 11); g.strokeStyle = '#a8281c'; g.lineWidth = 6; g.beginPath(); g.arc(w - 46, h - 46, 26, 0, 7); g.stroke(); }); const m = new T.Mesh(new T.PlaneGeometry(0.24, 0.33), new T.MeshLambertMaterial({ map: tx(c, false), side: 2, emissive: 0x4a4430, emissiveIntensity: 0.32 })); m.rotation.set(-Math.PI / 2, 0, 0.4); return m; }
function makeBattery() { const b = new Batch(); [-0.035, 0.035].forEach(x => { cyl(b, x, 0.03, 0, 0.028, 0.11, 0xb8482a, Math.PI / 2); cyl(b, x, 0.03, 0.062, 0.012, 0.02, 0xd0cfc4, Math.PI / 2); cyl(b, x, 0.03, -0.035, 0.0285, 0.035, 0x1c1c1c, Math.PI / 2); }); const m = b.mesh(new T.MeshLambertMaterial({ vertexColors: true, emissive: 0xc8451c, emissiveIntensity: 0.4 })); m.scale.setScalar(1.35); return m; }
function makeRoll() { const g = new T.Group(), b = new Batch(); b.box(-0.17, 0, -0.12, 0.17, 0.018, 0.12, 0x27463a); b.box(-0.16, 0.018, -0.112, 0.16, 0.026, 0.112, 0xd6cba6); g.add(b.mesh(new T.MeshLambertMaterial({ vertexColors: true, emissive: 0x2a2618, emissiveIntensity: 0.25 }))); return g; }
