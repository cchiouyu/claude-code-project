/* 工具：貼圖集、幾何批次 */
const T = THREE, TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let seed = 7; const R = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + R() * (b - a), pk = a => a[R() * a.length | 0];
const col = (h, k = 1) => { const c = new T.Color(h).convertSRGBToLinear(); return k === 1 ? c : c.multiplyScalar(k); };
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (f) f(c.getContext('2d', { willReadFrequently: false }), w, h); return c; };
const tx = (c, rep, aniso = 4) => { const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = aniso; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

/* ---- 貼圖集 ---- */
const AT = (() => {
  const S = 2048, c = cv(S, S), g = c.getContext('2d'); let x = 0, y = 0, h = 0;
  const add = (w, hh, draw) => { if (x + w + 8 > S) { x = 0; y += h; h = 0; } if (y + hh + 8 > S) { console.warn('atlas full'); return [0, 0, 0, 0]; } const X = x + 4, Y = y + 4; g.save(); g.translate(X, Y); g.beginPath(); g.rect(-3, -3, w + 6, hh + 6); g.clip(); draw(g, w, hh); g.restore(); x += w + 8; h = Math.max(h, hh + 8); return [X / S, 1 - (Y + hh) / S, (X + w) / S, 1 - Y / S]; };
  const white = add(16, 16, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(-4, -4, w + 8, h + 8); });
  return { c, add, white, used: () => (y + h) / S };
})();

/* ---- 幾何批次 ---- */
const _v = new T.Vector3(), _n = new T.Vector3(), _c = new T.Vector3();
class Batch {
  constructor(tile = 0, bake = 1) { this.p = []; this.n = []; this.u = []; this.c = []; this.x = []; this.tile = tile; this.bake = bake; }
  vert(x, y, z, nx, ny, nz, u, v, c) { _v.set(x, y, z).applyMatrix4(Batch.M); _n.set(nx, ny, nz).transformDirection(Batch.M); this.p.push(_v.x, _v.y, _v.z); this.n.push(_n.x, _n.y, _n.z); this.u.push(u, v); this.c.push(c.r, c.g, c.b); return this.p.length / 3 - 1; }
  // y 是底面高度；r 是圓角；uv 指定貼圖貼在哪一面
  box(x, y, z, w, h, d, c, o = {}) {
    const H = [w / 2, h / 2, d / 2], r = Math.min(o.r ?? 0.006, H[0], H[1], H[2]), cy = y + h / 2, t = this.tile, ou = R() * 5, ov = R() * 5, W = AT.white, step = o.step || 0.24;
    const line = q => { const a = r > 0 ? [-q, -q + r] : [-q], L = 2 * (q - r), k = Math.max(1, Math.ceil(L / step)); for (let i = 1; i < k; i++) a.push(-q + r + L * i / k); a.push(...(r > 0 ? [q - r, q] : [q])); return a; };
    const F = [['right', 0, 1, 2, 1], ['left', 0, 1, 2, -1], ['top', 1, 2, 0, 1], ['bottom', 1, 2, 0, -1], ['front', 2, 0, 1, 1], ['back', 2, 0, 1, -1]];
    for (const [nm, a, b, e, s] of F) {
      if (o.skip && o.skip.includes(nm)) continue; const U = line(H[b]), V = line(H[e]), id = [], img = o.uv && (o.f || 'front').split(' ').includes(nm) ? o.uv : null, cc = img ? (o.ic || Batch.W) : c;
      for (const v of V) for (const u of U) {
        const p = [0, 0, 0]; p[a] = s * H[a]; p[b] = u; p[e] = v; const q = [0, 1, 2].map(i => clamp(p[i], -H[i] + r, H[i] - r)); let n = [0, 0, 0];
        if (r > 0) { n = [p[0] - q[0], p[1] - q[1], p[2] - q[2]]; const l = Math.hypot(...n) || 1; n = n.map(k => k / l); for (let i = 0; i < 3; i++) p[i] = q[i] + n[i] * r; } else n[a] = s;
        let uu, vv; if (t) { const lx = [p[0] / t, p[1] / t, p[2] / t], g = o.g ?? (H[0] >= H[1] && H[0] >= H[2] ? 0 : H[1] >= H[2] ? 1 : 2); if (o.flat) { uu = p[0] / t; vv = p[2] / t; } else { uu = lx[g === a ? b : g] + ou; vv = lx[[0, 1, 2].find(i => i !== a && i !== (g === a ? b : g))] + ov; } }
        else if (img) { // 每面都以「從外面看、上面朝上」對齊
          const fx = nm === 'front' ? p[0] / w + 0.5 : nm === 'back' ? 0.5 - p[0] / w : nm === 'right' ? 0.5 - p[2] / d : nm === 'left' ? p[2] / d + 0.5 : p[0] / w + 0.5, fy = nm === 'top' ? 0.5 - p[2] / d : nm === 'bottom' ? p[2] / d + 0.5 : p[1] / h + 0.5; uu = lerp(img[0], img[2], fx); vv = lerp(img[1], img[3], fy); }
        else { uu = (W[0] + W[2]) / 2; vv = (W[1] + W[3]) / 2; }
        id.push(this.vert(x + p[0], cy + p[1], z + p[2], n[0], n[1], n[2], uu, vv, cc));
      }
      const m = U.length; for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < m - 1; i++) { const A = id[j * m + i], B = id[j * m + i + 1], D = id[(j + 1) * m + i], E = id[(j + 1) * m + i + 1]; s > 0 ? this.x.push(A, B, E, A, E, D) : this.x.push(A, E, B, A, D, E); }
    }
    return this;
  }
  // 平貼的一張紙；朝 +z
  quad(x, y, z, w, h, uv, o = {}) { const c = o.c || Batch.W, a = o.rz || 0, s = Math.sin(a), k = Math.cos(a), P = (u, v) => [x + u * k - v * s, y + u * s + v * k], id = [[-w / 2, -h / 2, 0, 1], [w / 2, -h / 2, 2, 1], [w / 2, h / 2, 2, 3], [-w / 2, h / 2, 0, 3]].map(([u, v, i, j]) => { const q = P(u, v); return this.vert(q[0], q[1], z, 0, 0, 1, uv[i], uv[j], c); }); this.x.push(id[0], id[1], id[2], id[0], id[2], id[3]); return this; }
  // 旋轉體；prof = [[半徑, 高度], …]；uv 貼在側面，top 貼在頂面
  lathe(x, y, z, prof, c, o = {}) {
    const sg = o.seg || 16, W = AT.white, wu = (W[0] + W[2]) / 2, wv = (W[1] + W[3]) / 2, uv = o.uv, sm = o.smooth ?? 1, y0 = prof[0][1], y1 = prof[prof.length - 1][1]; let acc = 0;
    for (let k = 0; k < prof.length - 1; k++) {
      const [r0, h0] = prof[k], [r1, h1] = prof[k + 1], dl = Math.hypot(r1 - r0, h1 - h0) || 1; const nn = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, me = nn(prof[k], prof[k + 1]);
      const sf = (j) => { const i = j; if (!sm || i <= 0 || i >= prof.length - 1) return me; const a = nn(prof[i - 1], prof[i]), b = nn(prof[i], prof[i + 1]); if (a[0] * b[0] + a[1] * b[1] < (o.crease ?? 0.5)) return me; const l = Math.hypot(a[0] + b[0], a[1] + b[1]); return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; }, n0 = sf(k), n1 = sf(k + 1), cc = o.cf ? o.cf(k) : c, id = [];
      for (let i = 0; i <= sg; i++) { const a = i / sg * TAU, s = Math.sin(a), q = Math.cos(a), sx = o.sx || 1, sz = o.sz || 1; const U = f => { if (this.tile) return [a * Math.max(r0, r1) / this.tile, (acc + (f ? dl : 0)) / this.tile]; if (uv && (o.at === undefined || o.at === k)) return [lerp(uv[0], uv[2], (i / sg * (o.rep || 1)) % 1.0001), lerp(uv[1], uv[3], o.at === k ? f : ((f ? h1 : h0) - y0) / (y1 - y0))]; return [wu, wv]; }; const u0 = U(0), u1 = U(1), ic = uv && (o.at === undefined || o.at === k) ? (o.ic || Batch.W) : cc;
        id.push(this.vert(x + s * r0 * sx, y + h0, z + q * r0 * sz, s * n0[0], n0[1], q * n0[0], u0[0], u0[1], ic), this.vert(x + s * r1 * sx, y + h1, z + q * r1 * sz, s * n1[0], n1[1], q * n1[0], u1[0], u1[1], ic)); }
      for (let i = 0; i < sg; i++) { const a = id[i * 2], b = id[i * 2 + 1], d = id[i * 2 + 2], e = id[i * 2 + 3]; this.x.push(a, d, e, a, e, b); } acc += dl;
    }
    const cap = (r, h, up, uvt, cc) => { if (r < 1e-3) return; const ce = this.vert(x, y + h, z, 0, up, 0, uvt ? (uvt[0] + uvt[2]) / 2 : wu, uvt ? (uvt[1] + uvt[3]) / 2 : wv, uvt ? Batch.W : cc); let pv = -1; for (let i = 0; i <= sg; i++) { const a = i / sg * TAU, s = Math.sin(a), q = Math.cos(a), id = this.vert(x + s * r * (o.sx || 1), y + h, z + q * r * (o.sz || 1), 0, up, 0, uvt ? lerp(uvt[0], uvt[2], 0.5 + s / 2) : wu, uvt ? lerp(uvt[1], uvt[3], 0.5 - q / 2) : wv, uvt ? Batch.W : cc); if (pv >= 0) up > 0 ? this.x.push(ce, pv, id) : this.x.push(ce, id, pv); pv = id; } };
    if (o.cap !== 0) { cap(prof[prof.length - 1][0], y1, y1 >= y0 ? 1 : -1, o.top, o.tc || c); if (o.bot) cap(prof[0][0], y0, -1, null, c); }
    return this;
  }
  cyl(x, y, z, r, h, c, o = {}) { return this.lathe(x, y, z, [[r, 0], [r, h]], c, { smooth: 0, ...o }); }
  ball(x, y, z, rx, ry, rz, c, o = {}) { const n = o.n || 8, p = []; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; p.push([Math.cos(a) * rx, ry + Math.sin(a) * ry]); } return this.lathe(x, y - ry, z, p, c, { seg: o.seg || 14, sz: rz / rx, cap: 0, crease: -1, ...o }); }
  tube(pts, r, c, sg = 6) { let pv = null; for (let k = 0; k < pts.length; k++) { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new T.Vector3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(), w = d.clone().cross(u), id = [], q = typeof r === 'number' ? r : r[k], W = AT.white; for (let i = 0; i <= sg; i++) { const t = i / sg * TAU, s = Math.sin(t), e = Math.cos(t), n = [u.x * e + w.x * s, u.y * e + w.y * s, u.z * e + w.z * s]; id.push(this.vert(pts[k][0] + n[0] * q, pts[k][1] + n[1] * q, pts[k][2] + n[2] * q, ...n, (W[0] + W[2]) / 2, (W[1] + W[3]) / 2, c)); } if (pv) for (let i = 0; i < sg; i++) this.x.push(pv[i], pv[i + 1], id[i + 1], pv[i], id[i + 1], id[i]); pv = id; } return this; }
  // Blender 做的模型
  // 貼圖集的材質沒有布紋可以貼，用 flat 只上顏色
  model(name, o = {}) { const m = MOD[name], k = o.flat ? 0 : m.us || 0, W = AT.white, wu = (W[0] + W[2]) / 2, wv = (W[1] + W[3]) / 2, b = this.p.length / 3, c = o.c, v = { r: 0, g: 0, b: 0 }, s = o.s || 1; for (let i = 0; i < m.v; i++) { v.r = m.c[i * 4]; v.g = m.c[i * 4 + 1]; v.b = m.c[i * 4 + 2]; if (c) { v.r *= c.r; v.g *= c.g; v.b *= c.b; } this.vert(m.p[i * 3] * s, m.p[i * 3 + 1] * s, m.p[i * 3 + 2] * s, m.n[i * 3], m.n[i * 3 + 1], m.n[i * 3 + 2], k ? m.u[i * 2] * k : wu, k ? m.u[i * 2 + 1] * k : wv, v); } for (const q of m.i) this.x.push(b + q); return this; }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.x); return g; }
}
Batch.W = new T.Color(1, 1, 1); Batch.M = new T.Matrix4(); const MS = [];
const push = (x, y, z, ry = 0, rx = 0, rz = 0) => { MS.push(Batch.M.clone()); const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')); m.setPosition(x, y, z); Batch.M.multiply(m); }, pop = () => Batch.M.copy(MS.pop());

const mixc = (a, b, t) => a.clone().lerp(b, clamp(t, 0, 1));
