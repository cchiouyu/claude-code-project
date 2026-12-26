"""共用工具：曲面函數 → 網格、Blender 物件轉換、打包成遊戲讀的 .bin
座標一律用遊戲的（Y 朝上、+Z 是正面）；進 Blender 時才轉成 Z 朝上。"""
import bpy, json, struct, numpy as np
from mathutils import Vector

def lin(h, k=1.0):
    h = h.lstrip('#'); c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4) * k
def srgb(c):
    c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): t = np.clip(t, 0, 1)[..., None]; return a * (1 - t) + b * t
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * 0.25
def smax(a, b, k): return -smin(-a, -b, k)
def ell(p, c, r):
    q = (p - np.array(c)) / np.array(r); k = np.linalg.norm(q, axis=-1); g = np.linalg.norm(q / np.array(r), axis=-1)
    return np.where(g < 1e-6, -min(r), k * (k - 1) / np.maximum(g, 1e-9))
def cap(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb; a = np.array(a, float); b = np.array(b, float); d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def chain(p, pts, rs, k=0.02):
    d = None
    for i in range(len(pts) - 1): e = cap(p, pts[i], pts[i + 1], rs[i], rs[i + 1]); d = e if d is None else smin(d, e, k)
    return d
def rot(p, c, ax=0, ay=0, az=0):
    q = p - np.array(c)
    for a, (i, j) in ((ax, (1, 2)), (ay, (2, 0)), (az, (0, 1))):
        if a: s, k = np.sin(a), np.cos(a); u, v = q[..., i].copy(), q[..., j].copy(); q = q.copy(); q[..., i] = u * k + v * s; q[..., j] = -u * s + v * k
    return q
def mirror(p): q = p.copy(); q[..., 0] = np.abs(q[..., 0]); return q

def grid(f, lo, hi, s):
    """surface nets：均勻的四邊形網格"""
    lo = np.array(lo, float); hi = np.array(hi, float); n = np.ceil((hi - lo) / s).astype(int) + 1
    ax = [lo[i] + np.arange(n[i]) * s for i in range(3)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1); V = f(P.reshape(-1, 3)).reshape(n)
    ins = V < 0; cs = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]; m = tuple(n - 1)
    cor = {c: V[c[0]:c[0] + m[0], c[1]:c[1] + m[1], c[2]:c[2] + m[2]] for c in cs}; acc = np.zeros(m + (3,)); cnt = np.zeros(m)
    for a in cs:
        for ax_ in range(3):
            if a[ax_]: continue
            b = list(a); b[ax_] = 1; b = tuple(b); va, vb = cor[a], cor[b]; x = (va < 0) != (vb < 0); t = np.where(x, va / np.where(x, va - vb, 1), 0)
            for e in range(3): acc[..., e] += np.where(x, a[e] + (t if e == ax_ else 0), 0)
            cnt += x
    act = cnt > 0; idx = -np.ones(m, int); idx[act] = np.arange(act.sum()); ii = np.argwhere(act); pts = lo + (ii + acc[act] / cnt[act][:, None]) * s; F = []
    for a in range(3):
        b, c = (a + 1) % 3, (a + 2) % 3; sl = [slice(1, -1)] * 3; A = ins[tuple(sl)]; sh = [slice(1, -1)] * 3; sh[a] = slice(2, None); B = ins[tuple(sh)]
        for q in np.argwhere(A != B) + 1:
            if np.any(q >= np.array(m)): continue
            eb = np.eye(3, dtype=int)[b]; ec = np.eye(3, dtype=int)[c]; w = [idx[tuple(q - eb - ec)], idx[tuple(q - ec)], idx[tuple(q)], idx[tuple(q - eb)]]
            if min(w) < 0: continue
            F.append(w if ins[tuple(q)] else w[::-1])
    return pts, F

B = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1)   # 遊戲 → Blender
G = lambda p: np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1)   # Blender → 遊戲
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def obj(name, pts, faces, uv=None, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(B(np.asarray(pts, float)).tolist(), [], [list(map(int, f)) for f in faces]); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if smooth: me.shade_smooth()
    if uv is not None:
        l = me.uv_layers.new(name='uv'); vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); l.data.foreach_set('uv', np.asarray(uv, float)[vi].ravel())
    return o
def active(o):
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
def apply_all(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); o.modifiers.clear(); o.data = me; return o
def smooth(o, n=6, f=0.5):
    m = o.modifiers.new('sm', 'LAPLACIANSMOOTH') if False else o.modifiers.new('sm', 'SMOOTH'); m.iterations = n; m.factor = f; return apply_all(o)
def read(o):
    """→ 頂點、法線、三角形、（每頂點）uv"""
    me = o.data; n = len(me.vertices); p = np.empty(n * 3); me.vertices.foreach_get('co', p); nm = np.empty(n * 3); me.vertices.foreach_get('normal', nm) if hasattr(me.vertices[0], 'normal') else None
    me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t); mw = np.array(o.matrix_world); p = p.reshape(-1, 3) @ mw[:3, :3].T + mw[:3, 3]; nm = nm.reshape(-1, 3) @ np.linalg.inv(mw[:3, :3]); nm /= np.maximum(np.linalg.norm(nm, axis=1, keepdims=True), 1e-9); uv = None
    if me.uv_layers:
        vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); u = np.empty(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', u); uv = np.zeros((n, 2)); uv[vi] = u.reshape(-1, 2)
    return G(p), G(nm), t.reshape(-1, 3), uv
def decimate(o, k): m = o.modifiers.new('d', 'DECIMATE'); m.ratio = k; return apply_all(o)
def curve(name, paths, r, res=4, cyclic=False, ru=3):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.resolution_u = ru; cu.use_fill_caps = True
    for pa in paths:
        rad = None
        if isinstance(pa, tuple): pa, rad = pa
        q = B(np.asarray(pa, float)); s = cu.splines.new('NURBS'); s.points.add(len(q) - 1); s.use_endpoint_u = not cyclic; s.use_cyclic_u = cyclic; s.order_u = min(4, len(q))
        for i, (P, c) in enumerate(zip(s.points, q)): P.co = (*c, 1); P.radius = 1 if rad is None else rad[i]
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); m = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(m); me.shade_smooth(); return m

class Pack:
    """[長度][JSON 目錄][資料]，位置 16 位元、法線與顏色 8 位元"""
    def __init__(s): s.h = {}; s.b = bytearray()
    def put(s, a): a = np.ascontiguousarray(a); s.b += b'\0' * (-len(s.b) % 4); o = len(s.b); s.b += a.tobytes(); return o
    def mesh(s, name, p, n, tri, c=None, uv=None, j=None, w=None, **meta):
        lo, hi = p.min(0), p.max(0); d = np.maximum(hi - lo, 1e-6); e = dict(v=len(p), t=int(len(tri) * 3), lo=[round(float(x), 5) for x in lo], d=[round(float(x), 5) for x in d]); e['p'] = s.put(np.round((p - lo) / d * 65535).astype('<u2')); e['n'] = s.put(np.round(np.clip(n, -1, 1) * 127).astype('i1')); e['i'] = s.put(tri.astype('<u2') if len(p) < 65536 else tri.astype('<u4'))
        if c is not None: q = np.ones((len(p), 4)); q[:, :3] = srgb(c[:, :3]); q[:, 3] = c[:, 3] if c.shape[1] > 3 else 1; e['c'] = s.put(np.round(np.clip(q, 0, 1) * 255).astype('u1'))
        if uv is not None: e['u'] = s.put(np.round(np.clip(uv, 0, 1) * 65535).astype('<u2'))
        if j is not None: e['j'] = s.put(j.astype('u1')); e['w'] = s.put(np.round(w * 255).astype('u1'))
        e.update(meta); s.h[name] = e
    def save(s, path):
        j = json.dumps(s.h, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(path, 'wb').write(struct.pack('<I', len(j)) + j + s.b); print(path, len(j) + len(s.b) + 4, 'bytes', len(s.h), 'meshes')
