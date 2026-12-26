"""嚕嚕與八種客人，照 2026-12-26 的角色設計包做。輸出 ../animals.bin
每隻有：毛茸茸的身體（id）、布的衣服（id.cloth）、會反光的東西（id.gloss）、眼睛和嘴巴貼的曲面（id.eye、id.mouth）、
手上的小道具（id.prop，沒拿商品時才出現）。眼睛和嘴巴的圖在 ../face.js 畫。圍裙是布料模擬。
只重做一隻：python animals.py fox"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
HY, HZ = .80, .02                      # 頭的中心
A3 = lambda *a: np.array(a, float)
E0 = dict(eye=(.1, -.012, .045, .05), nose=(-.062, .02, .014), my=-.108, mw=.075, mz=((0, -.085, .19), (.09, .06, .075)), blush=(.168, -.088, .042), head=(.284, .246, .24), cheek=((.138, -.062, .035), (.133, .122, .15)), fat=1.15, ink='#3a221a')
KINDS = {
 'shiba': dict(k='shiba', c=('#ee8b42', '#fff0da', '#ee8b42'), eye=(.106, .0, .041, .036), nose=(-.046, .036, .027), my=-.104, mw=.08, mz=((0, -.088, .184), (.124, .08, .108)), blush=(.176, -.075, .046), head=(.284, .246, .24), cheek=((.146, -.066, .035), (.139, .126, .156)), ear=((.175, .17, -.02), .092, .18, .05), laugh=1),
 'grey':  dict(k='cat', c=('#a39a90', '#efe6da', '#5f574f'), ear=((.172, .168, -.02), .09, .16, .045), inner='#eba59a', lash=1, no='pink'),
 'white': dict(k='rabbit', c=('#fbf3e8', '#fffaf2', '#fbf3e8'), inner='#f2a79c', lash=1, no='pink', head=(.27, .238, .232)),
 'bear':  dict(k='bear', c=('#9c6238', '#f7dfb8', '#7a4a28'), eye=(.104, .014, .041, .045), nose=(-.032, .031, .022), my=-.084, mw=.064, mz=((0, -.074, .186), (.1, .08, .08)), inner='#e9b768', laugh=1, fat=1.22, no='dark'),
 'fox':   dict(k='fox', c=('#f0913c', '#fff0dc', '#4a2a1c'), eye=(.1, .0, .043, .049), nose=(-.058, .026, .02), my=-.098, mw=.06, mz=((0, -.085, .2), (.07, .05, .1)), ear=((.165, .16, -.025), .1, .26, .046), inner='#fff0dc', laugh=1, no='dark'),
 'panda': dict(k='bear', c=('#fbf2e6', '#fffaf0', '#2f2a2a'), eye=(.1, -.005, .041, .045), nose=(-.05, .025, .018), my=-.09, mw=.05, inner='#4a4342', panda=1, no='dark'),
 'mouse': dict(k='mouse', c=('#a8a09b', '#c9c1ba', '#8d8580'), eye=(.098, -.002, .043, .049), nose=(-.045, .02, .016), my=-.075, mw=.055, inner='#f4a79c', laugh=1, no='red', scale=.86),
 'sheep': dict(k='sheep', c=('#fff1dd', '#fff8ec', '#8a6a58'), eye=(.095, -.035, .043, .05), nose=(-.085, .018, .012), my=-.122, mw=.045, blush=(.15, -.105, .04), inner='#6d5244', no='pink', head=(.262, .232, .222)),
 'tora':  dict(k='tiger', c=('#ee9a3a', '#fff2dc', '#3b2519'), eye=(.105, .0, .058, .036), nose=(-.062, .034, .022), my=-.125, mw=.06, mz=((0, -.095, .185), (.1, .068, .08)), inner='#fff2dc', fat=1.2, no='brick'),
}
rbox = lambda p, c, h, r: (lambda q: np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r)(np.abs(p - A3(*c)) - A3(*h) + r)
torus = lambda p, c, R, r, sz=1: np.hypot(np.hypot(p[..., 0] - c[0], (p[..., 2] - c[2]) / sz) - R, p[..., 1] - c[1]) - r

def tube(pts, r, seg=8, sub=4):
    """沿著點拉一條圓管 → 頂點、法線、三角形"""
    P = np.asarray(pts, float); n = len(P); t = np.linspace(0, n - 1, (n - 1) * sub + 1); i = np.clip(t.astype(int), 0, n - 2); f = (t - i)[:, None]; g = lambda k: P[np.clip(k, 0, n - 1)]
    a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2); Q = .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3); R = np.interp(t, np.arange(n), np.broadcast_to(r, n)); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    u = np.cross(T[0], [0, 1, 0] if abs(T[0][1]) < .9 else [1, 0, 0]); U = []
    for v in T: u = u - v * (u @ v); u /= np.linalg.norm(u) + 1e-9; U.append(u)
    U = np.array(U); V = np.cross(T, U); an = np.arange(seg) / seg * 2 * np.pi; N = U[:, None] * np.cos(an)[None, :, None] + V[:, None] * np.sin(an)[None, :, None]; X = Q[:, None] + N * R[:, None, None]; m = len(Q); F = []
    for j in range(m - 1):
        for k in range(seg): p, q = j * seg + k, j * seg + (k + 1) % seg; F += [[p, q, p + seg], [q, q + seg, p + seg]]
    X = X.reshape(-1, 3); N = N.reshape(-1, 3); X = np.r_[X, Q[:1], Q[-1:]]; N = np.r_[N, -T[:1], T[-1:]]
    for k in range(seg): F += [[m * seg, (k + 1) % seg, k], [m * seg + 1, (m - 1) * seg + k, (m - 1) * seg + (k + 1) % seg]]
    F = np.array(F); fn = np.cross(X[F[0, 1]] - X[F[0, 0]], X[F[0, 2]] - X[F[0, 0]]); F = F if fn @ N[F[0, 0]] > 0 else F[:, ::-1]; return X, N, F
def band(pts, w, h, sub=5, out=None):
    """布條：扁的，貼著身體繞。w 半寬、h 半厚；out 指定朝外的方向，不給就是離開身體中心"""
    P = np.asarray(pts, float); n = len(P); t = np.linspace(0, n - 1, (n - 1) * sub + 1); i = np.clip(t.astype(int), 0, n - 2); f = (t - i)[:, None]; g = lambda k: P[np.clip(k, 0, n - 1)]; a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
    Q = .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3); W = np.interp(t, np.arange(n), np.broadcast_to(w, n)); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    O = np.tile(A3(*out), (len(Q), 1)) if out is not None else np.stack([Q[:, 0], np.maximum(0, Q[:, 1] - .5) * 2.2, Q[:, 2]], 1); O = O - T * (O * T).sum(1, keepdims=True); O /= np.linalg.norm(O, axis=1, keepdims=True) + 1e-9; S = np.cross(T, O); an = np.arange(10) / 10 * 2 * np.pi; co, si = np.cos(an), np.sin(an); co = np.sign(co) * np.abs(co) ** .6; si = np.sign(si) * np.abs(si) ** .8
    X = (Q[:, None] + S[:, None] * (co[None] * W[:, None])[..., None] + O[:, None] * (si * h)[None, :, None]); N = S[:, None] * (co * .35)[None, :, None] + O[:, None] * si[None, :, None]; N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9; m = len(Q); F = []
    for j in range(m - 1):
        for k in range(10): p, q = j * 10 + k, j * 10 + (k + 1) % 10; F += [[p, q, p + 10], [q, q + 10, p + 10]]
    X = np.r_[X.reshape(-1, 3), Q[:1], Q[-1:]]; N = np.r_[N.reshape(-1, 3), -T[:1], T[-1:]]
    for k in range(10): F += [[m * 10, (k + 1) % 10, k], [m * 10 + 1, (m - 1) * 10 + k, (m - 1) * 10 + (k + 1) % 10]]
    F = np.array(F); fn = np.cross(X[F[0, 1]] - X[F[0, 0]], X[F[0, 2]] - X[F[0, 0]]); return X, N, F if fn @ N[F[0, 0]] > 0 else F[:, ::-1]
def ball(c, r, seg=14, n=9):
    a, b = np.meshgrid(np.linspace(0, np.pi, n), np.linspace(0, 2 * np.pi, seg, endpoint=False), indexing='ij'); u = np.stack([np.sin(a) * np.cos(b), np.cos(a), np.sin(a) * np.sin(b)], -1).reshape(-1, 3); r = np.broadcast_to(A3(*np.atleast_1d(r)) if np.ndim(r) else float(r), 3); F = []
    for i in range(n - 1):
        for j in range(seg): p, q = i * seg + j, i * seg + (j + 1) % seg; F += [[p, q, p + seg], [q, q + seg, p + seg]]
    N = u / r; N /= np.linalg.norm(N, axis=1, keepdims=True); return u * r + A3(*c), N, np.array(F)
def solid(f, lo, hi, s, sm=2, keep=.4):
    a, F = grid(f, lo, hi, s); o = smooth(obj('s', a, F), sm, .4); p, n, t, _ = read(decimate(o, keep) if keep < 1 and len(a) > 500 else o); return p, n, t
def turn(m, c, ax=0, ay=0, az=0, by=None):
    """把一塊零件繞著 c 轉，再移到 by"""
    p, n, t = m; r = lambda v: -rot(-rot(v, (0, 0, 0)), (0, 0, 0)); M = np.eye(3)
    for a, i, j in ((ax, 1, 2), (ay, 2, 0), (az, 0, 1)): R = np.eye(3); R[i, i] = R[j, j] = np.cos(a); R[i, j] = -np.sin(a); R[j, i] = np.sin(a); M = R @ M
    return (p - A3(*c)) @ M.T + A3(*(c if by is None else by)), n @ M.T, t

class Kit:
    """衣服和配件一塊一塊收集起來，最後合成 cloth、gloss、prop 三個網格"""
    def __init__(s): s.p = dict(cloth=[], gloss=[], prop=[])
    def add(s, m, c, to='cloth', bone=None): p, n, t = m; c = lin(c) if isinstance(c, str) else c(p) if callable(c) else c; s.p[to].append((p, n, t, np.broadcast_to(c, (len(p), 3)), bone))
    def out(s, k, W, names):
        L = s.p[k]; o = 0; T = []
        if not L: return None
        for p, n, t, c, b in L: T.append(t + o); o += len(p)
        w = np.concatenate([W(p, b == 'skirt') if b in (None, 'skirt') else np.eye(len(names))[np.full(len(p), names.index(b))] for p, n, t, c, b in L]) if k != 'prop' else None
        return *(np.concatenate([x[i] for x in L]) for i in (0, 1)), np.concatenate(T), np.concatenate([x[3] for x in L]), w

def build(name):
    o = {**E0, **KINDS[name]}; k = o['k']; fat = o['fat']; HD = A3(0, HY, HZ); hr, (cc, cr), (mc, mr) = o['head'], o['cheek'], o['mz']; EX, EY, EW, EH = o['eye']
    if name == 'sheep': cc, cr = (.115, -.075, .04), (.13, .115, .14)
    # ---- 形狀 ----
    def headf(p):
        q = p - HD; a = mirror(q); d = smin(ell(q, (0, 0, 0), hr), ell(a, cc, cr), .09)
        if k == 'fox': d = smin(d, ell(rot(a, (.2, -.075, -.01), az=.5), (0, 0, 0), (.11, .055, .075)), .05)                  # 兩邊尖尖的臉頰毛
        if k == 'tiger': d = smin(d, ell(a, (.215, -.09, .0), (.075, .095, .08)), .04)
        d = smin(d, ell(q, mc, mr), .045 if k != 'bear' or o.get('panda') else .02); lx = mr[0] * .42
        return smin(d, ell(a, (lx, mc[1] - .004, mc[2] + mr[2] * .62), (mr[0] * .55, mr[1] * .62, mr[2] * .5)), .022) if name not in ('bear', 'sheep', 'mouse') else d
    def earq(p): return mirror(p) - HD
    def ears(p):
        q = p - HD; a = mirror(q)
        if k == 'rabbit':
            up = rot(q, (-.09, .2, -.03), az=.2); d1 = ell(up, (0, .14, 0), (.06, .185, .036)); d1 = smax(d1, -ell(up, (0, .15, .036), (.034, .14, .024)), .012)
            r = rot(q, (.09, .2, -.03), az=-.3); d2 = chain(r, [(0, 0, 0), (0, .16, 0), (.05, .235, .01), (.13, .22, .03), (.17, .15, .05)], [.045, .05, .05, .055, .05], .03); d2 = np.maximum(d2, np.abs(r[..., 2] - .2 * np.maximum(r[..., 0], 0)) - .034); return np.minimum(d1, d2)
        if k == 'bear': r = rot(a, (.205, .2, -.03), az=-.55); d = ell(r, (0, .02, 0), (.086, .082, .046)); return smax(d, -ell(r, (0, .026, .046), (.054, .052, .032)), .012)
        if k == 'tiger': r = rot(a, (.2, .195, -.03), az=-.5); d = ell(r, (0, .025, 0), (.082, .088, .044)); return smax(d, -ell(r, (0, .032, .046), (.052, .06, .034)), .012)
        if k == 'mouse': r = rot(a, (.235, .135, -.045), az=-.75, ay=.12); d = ell(r, (0, .075, 0), (.14, .145, .034)); return smax(d, -ell(r, (0, .08, .04), (.112, .116, .036)), .012)
        if k == 'sheep': r = rot(a, (.245, .015, -.0), az=-1.95); return ell(r, (0, .08, 0), (.056, .128, .04))
        (c, w, h, th) = o['ear']; r = rot(a, c, az=-.3 if k != 'fox' else -.26, ay=.25); t = r[..., 1] / h; tc = np.clip(t, 0, 1); W = w * (1 - tc ** 1.5) ** .8 + .012
        d = (np.sqrt((r[..., 0] / W) ** 2 + (r[..., 2] / (th * (1 - .45 * tc))) ** 2) - 1) * np.minimum(W, th) * .75; d = smax(d, r[..., 1] - h * .97, .03); d = smax(d, -r[..., 1] - .08, .02)
        i = smax((np.sqrt((r[..., 0] / (W * .62)) ** 2 + ((r[..., 2] - th * .95) / (th * .8)) ** 2) - 1) * .025, r[..., 1] - h * .78, .02); return smax(d, -i, .012)
    def inner(p):     # 耳朵內側（上色用）
        q = p - HD; a = mirror(q)
        if k == 'rabbit': up = rot(q, (-.09, .2, -.03), az=.2); r = rot(q, (.09, .2, -.03), az=-.3); return np.minimum(np.where(up[..., 2] > 0, ell(up, (0, .15, .02), (.036, .145, .06)), 1), np.where(r[..., 2] > .01, chain(r, [(0, .02, .03), (0, .15, .03), (.045, .2, .035)], [.02, .028, .01]), 1))
        if k == 'bear': r = rot(a, (.205, .2, -.03), az=-.55); return np.where(r[..., 2] > 0, ell(r, (0, .026, .02), (.056, .054, .06)), 1)
        if k == 'tiger': r = rot(a, (.2, .195, -.03), az=-.5); return np.where(r[..., 2] > 0, ell(r, (0, .034, .02), (.058, .064, .06)), 1)
        if k == 'mouse': r = rot(a, (.235, .135, -.045), az=-.75, ay=.12); return np.where(r[..., 2] > 0, ell(r, (0, .08, .02), (.115, .12, .06)), 1)
        if k == 'sheep': r = rot(a, (.245, .015, 0), az=-1.95); return np.where(r[..., 2] > 0, ell(r, (0, .09, .02), (.03, .095, .05)), 1)
        (c, w, h, th) = o['ear']; r = rot(a, c, az=-.3 if k != 'fox' else -.26, ay=.25); t = np.clip(r[..., 1] / h, 0, 1); return np.where(r[..., 2] > .0, np.maximum(np.abs(r[..., 0]) - (w * (1 - t ** 1.5) ** .8 + .012) * .62, r[..., 1] - h * .8), 1)
    rng = np.random.default_rng(4); fib = [(np.sqrt(1 - y * y) * np.cos(i * 2.399963), y, np.sqrt(1 - y * y) * np.sin(i * 2.399963)) for i in range(72) for y in [1 - 2 * (i + .5) / 72]]
    puffs = [(A3(x * .272, y * .25 + .02, z * .245 - .035) + rng.normal(0, .017, 3), rng.uniform(.05, .086)) for x, y, z in fib if not (z > .22 and y < .42 and abs(x) < .93) and y > -.62]
    def wool(p):      # 綿羊：一團一團的羊毛頭
        q = p - HD; d = ell(q, (0, .03, -.045), (.262, .245, .225)); d = smax(d, -(ell(q, (0, -.06, .26), (.215, .2, .22))), .03)
        for c, r in puffs: d = smin(d, np.linalg.norm(q - c, axis=-1) - r, .012)
        return smax(d, .02 - ell(rot(mirror(p) - HD, (.245, .015, -.0), az=-1.95), (0, .1, 0), (.05, .12, .036)), .015)
    HX = .1 * fat; SX = .125 * fat; EL = (.242 * fat, .425, .015); HN = (.325 * fat, .345, .05); ARM = [(SX, .505, 0), EL, HN]; AR = [.06, .056, .052]
    def torso(p): return smin(smin(ell(p, (0, .3, 0), (.176 * fat, .175, .16 * fat)), ell(p, (0, .465, 0), (.142 * fat, .13, .125 * fat)), .09), cap(p, (0, .5, 0), (0, .62, .01), .1, .11), .05)
    def arm(p, t=0): a = mirror(p); return chain(a, ARM, [r + t for r in AR], .03)
    def paws(p):
        a = mirror(p); d = ell(a, (HN[0] + .002, HN[1] - .018, HN[2] + .008), (.062, .06, .064))
        for t in (-.026, .0, .026): d = smin(d, ell(a, (HN[0] + t, HN[1] - .05, HN[2] + .034), (.0185, .024, .026)), .008)
        return d
    LEG = [(HX, .26, 0), (HX, .15, .0), (HX, .07, .0)]; LR = [.096, .088, .08]
    def leg(p, t=0): return chain(mirror(p), LEG, [r + t for r in LR], .03)
    def feet(p):
        a = mirror(p); d = ell(a, (HX + .002, .046, .035), (.082, .052, .102)); d = smax(d, -a[..., 1] + .003, .012)
        for t in (-.031, 0, .031): d = smin(d, ell(a, (HX + t * 1.15, .038, .112), (.025, .033, .029)), .007)
        return d
    TL = {'shiba': ([(0, .24, -.13), (.05, .19, -.2), (.12, .185, -.245), (.18, .245, -.25), (.19, .32, -.225), (.135, .335, -.215), (.105, .29, -.24)], [.04, .054, .064, .068, .062, .05, .034]),
          'fox': ([(0, .24, -.12), (.07, .175, -.2), (.16, .19, -.28), (.245, .29, -.32), (.3, .41, -.31), (.33, .53, -.28)], [.035, .07, .108, .118, .088, .018]),
          'cat': ([(0, .24, -.12), (-.07, .15, -.22), (-.17, .1, -.27), (-.28, .13, -.27), (-.35, .22, -.25)], [.034, .038, .04, .042, .042]),
          'tiger': ([(0, .24, -.13), (.09, .14, -.21), (.2, .12, -.25), (.29, .19, -.24), (.31, .3, -.22)], [.034, .034, .034, .035, .036]),
          'mouse': ([(0, .22, -.12), (-.08, .13, -.21), (-.2, .1, -.24), (-.28, .18, -.23), (-.33, .29, -.22), (-.38, .31, -.22)], [.016, .015, .013, .012, .01, .007]),
          'rabbit': ([(0, .3, -.15), (0, .315, -.19)], [.066, .07]), 'bear': ([(0, .3, -.13), (0, .305, -.14)], [.03, .03]), 'sheep': ([(0, .29, -.08), (0, .3, -.09)], [.04, .04])}[k]
    tail = (lambda p: chain(p, TL[0], TL[1], .03)) if k != 'mouse' else lambda p: np.full(len(p), 9.)      # 小灰鼠的細尾巴另外拉管子
    bodyf = lambda p: smin(smin(smin(torso(p), arm(p), .025), paws(p), .02), smin(leg(p), feet(p), .025), .03)
    whole = lambda p: smin(smin(smin(headf(p), ears(p), .025), bodyf(p), .03), tail(p), .022)
    full = whole if k != 'sheep' else lambda p: smin(whole(p), wool(p), .006)
    # ---- 骨架和權重（用位置直接算，衣服也用同一套，不會跟身體分開） ----
    BN = [('hips', None, (0, .28, 0)), ('chest', 'hips', (0, .42, 0)), ('head', 'chest', (0, .60, .005)), ('armL', 'chest', ARM[0]), ('foreL', 'armL', EL), ('armR', 'chest', (-ARM[0][0], *ARM[0][1:])), ('foreR', 'armR', (-EL[0], *EL[1:])),
          ('legL', 'hips', (HX, .235, 0)), ('footL', 'legL', (HX, .075, 0)), ('legR', 'hips', (-HX, .235, 0)), ('footR', 'legR', (-HX, .075, 0)), ('tail1', 'hips', TL[0][0]), ('tail2', 'tail1', TL[0][1] if len(TL[0]) < 4 else TL[0][2]), ('earL', 'head', (.16, HY + .17, 0)), ('earR', 'head', (-.16, HY + .17, 0))]
    names = [b[0] for b in BN]; I = names.index
    def weigh(p, cloth=False, skirt=0, noarm=False):
        W = np.zeros((len(p), len(names))); x, y = p[:, 0], p[:, 1]; s = x >= 0; a = mirror(p); W[:, I('chest')] = ss(.30, .46, y); W[:, I('hips')] = 1 - W[:, I('chest')]
        lg = ss(.27, .15, y) * (1 - skirt); sd = ss(-.03, .03, x); W *= (1 - lg)[:, None]; ft = ss(.095, .06, y); W[:, I('legL')] = lg * sd * (1 - ft); W[:, I('footL')] = lg * sd * ft; W[:, I('legR')] = lg * (1 - sd) * (1 - ft); W[:, I('footR')] = lg * (1 - sd) * ft
        da = np.minimum(arm(p), paws(p)); wa = (0 if noarm else 1) * (ss(.004, -.026, da - np.minimum(torso(p), leg(p))) if cloth else ss(.004, -.026, da - np.minimum(torso(p), leg(p)))) * ss(SX * .72, SX * 1.12, a[:, 0]) * (y < .6) * (y > .2); wa = wa * (ss(C_.get('slv', 1.3) + .1, C_.get('slv', 1.3), ((a - A3(*ARM[0])) @ (A3(*HN) - A3(*ARM[0]))) / ((A3(*HN) - A3(*ARM[0])) @ (A3(*HN) - A3(*ARM[0])))) if cloth else 1); d = A3(*HN) - A3(*ARM[0]); u = (a - A3(*ARM[0])) @ d / (d @ d); fo = ss(.36, .66, u); W *= (1 - wa)[:, None]
        for sg, A, F in ((s, 'armL', 'foreL'), (~s, 'armR', 'foreR')): W[:, I(A)] += wa * (1 - fo) * sg; W[:, I(F)] += wa * fo * sg
        if not cloth:
            h = np.maximum(ss(.02, -.02, np.minimum(headf(p), ears(p)) - np.minimum(torso(p), arm(p))) * ss(.53, .58, y), ss(.60, .64, y)); W *= (1 - h)[:, None]; W[:, I('head')] += h
            if k != 'sheep': e = ss(.17, .26, y - HY) * (ears(p) < .012); 
            else: e = ss(.27, .31, a[:, 0]) * (ears(p) < .015)
            for sg, n in ((s, 'earL'), (~s, 'earR')): v = e * sg * .85; W *= (1 - v)[:, None]; W[:, I(n)] += v
            tw = ss(.016, -.004, tail(p) - np.minimum(torso(p), leg(p)) * .3) * ss(-.12, -.16, p[:, 2]); far = ss(0, .6, np.linalg.norm(p - A3(*BN[I('tail2')][2]), axis=1) / .12) * (len(TL[0]) > 3) * (p[:, 2] < BN[I('tail2')][2][2] + .09); W *= (1 - tw)[:, None]; W[:, I('tail1')] += tw * (1 - far); W[:, I('tail2')] += tw * far
        return W / np.maximum(W.sum(1, keepdims=True), 1e-9)
    def top4(W): J = np.argsort(-W, axis=1)[:, :4]; w = np.take_along_axis(W, J, 1); return J, w / np.maximum(w.sum(1, keepdims=True), 1e-9)
    def zat(f, x, y, z=.5):          # 從正面打過去，碰到表面的 z
        for _ in range(90):
            d = float(f(A3(x, y, z)[None])[0])
            if d < .0004: break
            z -= max(d * .8, .0005)
        return z
    Kt = Kit(); G_ = dict(torso=torso, arm=arm, leg=leg, feet=feet, paws=paws, headf=headf, ears=ears, zat=zat, HX=HX, HN=HN, EL=EL, ARM=ARM, AR=AR, fat=fat, TL=TL, HD=HD); C_ = import_wear(name, o, Kt, G_); cover = C_['cover']
    if k == 'mouse': Kt.add(tube(TL[0], TL[1], 9, 5), '#e59a8c', 'cloth', 'tail1')
    # ---- 身體 ----
    s = .0125 if name in ('shiba', 'tora', 'grey') else .0135; lo, hi = (-.51, -.035, -.46), (.51, 1.16 if k not in ('rabbit', 'fox') else 1.42, .36)
    if k == 'sheep': lo, hi = (-.49, -.01, -.36), (.49, 1.2, .36)
    pts, F = grid(full, lo, hi, s); P, N, tri, _ = read(decimate(smooth(obj(name, pts, F), 2, .4), .85 if name == 'tora' else .62)); q = P - HD; a = mirror(q); y, z = P[:, 1], P[:, 2]; am = np.abs(P[:, 0]); base, light, dark = map(lin, o['c']); C = np.tile(base, (len(P), 1)); hd = (np.minimum(headf(P), ears(P)) < np.minimum(torso(P), arm(P))) & (y > .5); ea = ears(P) < .008; blob = lambda p, c, r, e=.02: ss(e, -e, ell(p, c, r))
    paw = ss(HN[1] + .045, HN[1] + .015, y) * (paws(P) < .012) * (y > .2); foot = ss(.125, .1, y)
    if k == 'shiba':
        t = np.maximum.reduce([blob(q, (0, -.09, .2), (.132, .088, .13)), blob(rot(a, (.16, -.115, .09), az=.35), (0, 0, 0), (.14, .088, .16)), ss(-.12, -.17, q[:, 1]) * ss(-.03, .05, z)]) * hd; t = np.maximum(t, blob(rot(a, (.088, .1, .2), az=-.25), (0, 0, 0), (.031, .025, .09), .007) * hd)
        C = mix(C, light, t); C = mix(C, light, np.maximum.reduce([paw, foot, blob(P, (0, .5, .14), (.1, .13, .09)) * ~hd])); C = mix(C, light, (tail(P) < .012) * (z < -.15) * blob(P, (.135, .325, -.22), (.085, .062, .085), .012) * ~hd)
    if k == 'cat':
        t = np.maximum(blob(q, (0, -.095, .2), (.1, .07, .1), .025), 0) * hd; C = mix(C, light, t); f = ss(.25, .7, np.sin(a[:, 0] * 88 + 1.57 + np.sin(q[:, 1] * 22) * .5)) * ss(.055, .1, q[:, 1]) * (a[:, 0] < .17); sd = ss(.2, .65, np.sin(q[:, 1] * 80 + a[:, 0] * 18)) * ss(.17, .22, a[:, 0]) * (q[:, 1] < .1) * ss(-.1, -.05, z); bk = ss(.15, .65, np.sin(a[:, 0] * 72 + 1.57 + np.sin(q[:, 1] * 26) * .7)) * ss(-.04, -.09, z) * ss(-.2, -.12, q[:, 1]) * (a[:, 0] < .235); f = f * ss(-.09, -.04, z); C = mix(C, dark, np.maximum.reduce([f, sd, bk]) * .72 * hd * ~ea)
        d = np.linalg.norm(P - A3(*TL[0][0]), axis=1); C = mix(C, dark, ss(.1, .6, np.sin(d * 95)) * (tail(P) < .012) * .85); C = mix(C, dark, ss(.0, .5, np.sin(y * 90)) * .4 * ~hd * (tail(P) > .02))
    if k == 'bear' and not o.get('panda'): C = mix(C, light, blob(q, (0, -.076, .2), (.098, .078, .095), .006) * hd)
    if k == 'fox':
        t = np.maximum.reduce([blob(q, (0, -.1, .2), (.1, .06, .13), .015), blob(rot(a, (.14, -.125, .08), az=.35), (0, 0, 0), (.14, .062, .15)), ss(-.14, -.18, q[:, 1]) * ss(-.03, .05, z)]) * hd; C = mix(C, light, t); C = mix(C, light, ss(.37, .43, y + .25 * (P[:, 0] - .3)) * (tail(P) < .014) * (z < -.15)); C = mix(C, dark, ea * np.maximum(ss(.3, .36, q[:, 1]), ss(.02, -.01, z + .02) * 0) * .95); C = mix(C, mix(base, dark, np.array(.35)), paw); C = mix(C, light, foot * (np.minimum(leg(P), feet(P)) < .02))
    if o.get('panda'):
        C = mix(C, dark, np.maximum.reduce([blob(rot(a, (.112, -.012, .17), az=.75), (0, 0, 0), (.062, .078, .12), .008) * hd, ss(.02, .005, ears(P)) * ss(.15, .175, q[:, 1]), (~hd) * ss(.6, .57, y) * ss(.14, .17, am) * ss(.21, .25, y), foot * (np.minimum(leg(P), feet(P)) < .02)]))
    if k == 'mouse': C = mix(C, light, blob(q, (0, -.09, .2), (.1, .07, .1), .03) * hd); pass
    if k == 'sheep': C = mix(C, dark, np.maximum(ea * ss(.245, .265, a[:, 0]), np.maximum(paw, 0))); C = mix(C, lin('#fff0d8'), (wool(P) < .006) * ~(ea & (a[:, 0] > .26)) * hd)
    if k == 'tiger':
        t = np.maximum.reduce([blob(q, (0, -.105, .19), (.125, .075, .12)), blob(rot(a, (.17, -.12, .06), az=.4), (0, 0, 0), (.09, .06, .12)), ss(-.15, -.19, q[:, 1]) * ss(-.03, .05, z), blob(a, (.1, .055, .19), (.04, .016, .06), .01) * .8]) * hd; C = mix(C, light, t)
        X, Y = a[:, 0], q[:, 1]; fr = ss(.012, .004, np.abs(X)) * ss(.055, .08, Y); band = lambda y0, x1, sl, w: ss(w, w * .35, np.abs(Y - y0 - sl * X)) * ss(x1, x1 * .75, X); fr = np.maximum.reduce([fr] + [band(y0, x1, sl, .0125) for y0, x1, sl in ((.075, .05, .5), (.115, .085, .42), (.155, .115, .3), (.195, .13, .2))]) * ss(-.05, .0, z)
        sd = np.maximum.reduce([ss(.0135, .005, np.abs(Y - y0 - .35 * (X - .27))) * ss(x0, x0 + .03, X) for y0, x0 in ((.05, .2), (-.005, .205), (-.06, .215))]) * (z < .17); bk = np.maximum.reduce([ss(.0165, .007, np.abs(Y - y0 + .42 * X + .9 * X * X)) * ss(x1, x1 * .8, X) for y0, x1 in ((.215, .12), (.15, .17), (.08, .2), (.01, .21), (-.065, .2), (-.135, .16))] + [ss(.014, .006, X) * ss(.02, .06, Y)]) * ss(-.03, -.08, z); C = mix(C, dark, np.maximum.reduce([fr, sd, bk]) * hd * ~ea)
        C = mix(C, dark, ss(.02, .0, z + .02) * 0 + ea * ss(.2, .23, Y) * (inner(P) > .004)); d = np.linalg.norm(P - A3(*TL[0][0]), axis=1); C = mix(C, dark, np.maximum(ss(.0, .5, np.sin(d * 80)), ss(.27, .3, y)) * (tail(P) < .012)); ax = np.linalg.norm(a[:, :] * 0 + mirror(P) - A3(*ARM[0]), axis=1); C = mix(C, dark, ss(.35, .75, np.sin(ax * 95)) * (arm(P) < .012) * ~hd * .95 * ss(HN[1] - .01, HN[1] + .02, y))
    C = mix(C, lin(o.get('inner', '#f0a090')), ss(.008, -.006, inner(P)) * ea * (1 if k != 'fox' else .95))
    if k == 'fox': C = mix(C, dark, ss(.0, .016, inner(P)) * ss(.035, .02, inner(P)) * ea * (z > -.03) * .9 * ss(.2, .24, q[:, 1]))
    bx, by, br = o['blush']; C = mix(C, lin('#ff7f72'), ss(1.15, .35, np.hypot((a[:, 0] - bx) / br, (q[:, 1] - by) / (br * .82))) * (z > .04) * hd * (.0 if k == 'tiger' else .8))
    if name in ('fox', 'tora', 'mouse'): C = mix(C, lin({'fox': '#d9bd8e', 'tora': '#3d2c29', 'mouse': '#2b446c'}[name]), ss(.08, .06, am) * ss(.3, .28, y) * ss(.1, .13, y) * (z > -.1))       # 褲管中間
    fz = headf
    mw, my = o['mw'] * 1.35, o['my']
    # 毛的長度：臉短、臉頰和尾巴長；衣服底下不長
    L = np.where(hd, .5, .55); L = np.maximum(L, ss(.17, .25, a[:, 0]) * ss(.03, -.05, q[:, 1]) * hd * (1.0 if k in ('shiba', 'fox', 'tiger') else .7)); L = np.where(tail(P) < .012, {'shiba': 1, 'fox': 1, 'mouse': .05}.get(k, .6), L); L = np.where(ea, .4, L)
    if k == 'sheep': L = np.where(wool(P) < .008, .75, L)
    er = np.hypot((a[:, 0] - EX) / (EW + .012), (q[:, 1] - EY) / (EH + .012)); L = L * (1 - .95 * ss(1.3, .85, er) * (z > .05) * hd); L = L * (1 - .9 * ss(1.35, .8, np.hypot(q[:, 0] / (mw * .85), (q[:, 1] - my + mw * .25) / (mw * .85))) * (z > .1) * hd); L = np.where((paws(P) < .01) | (feet(P) < .01), .16, L)
    if name != 'shiba': L = np.where(y < .21, L * .4, L)
    L0 = L; rest = None
    if k == 'rabbit': L = np.where(hd & ~ea & (q[:, 1] > .09), .04, L)      # 帽子底下
    if cover is not None: cv = cover(P); L = L * ss(-.004, .016, cv); keep = ~(cv[tri] < -.007).all(1) & ~((feet(P)[tri] < .02) & (P[tri][..., 1] < .072)).all(1); rest = tri[~keep & ~((feet(P)[tri] < .02) & (P[tri][..., 1] < .072)).all(1)] if name in ('grey', 'white') else tri[~keep] if name in STAFF else None; tri = tri[keep]
    if rest is not None:
        ur = np.unique(rest); rr = np.zeros(len(P), int); rr[ur] = np.arange(len(ur)); Jr, wr = top4(weigh(P)[ur]); pk_.mesh(name + '.rest', P[ur], N[ur], rr[rest], np.c_[C[ur], np.where(P[ur][:, 1] < .27, np.clip(L0[ur], .3, 1), .04)], j=Jr, w=wr)
    used = np.unique(tri); re = -np.ones(len(P), int); re[used] = np.arange(len(used)); tri = re[tri]; W = weigh(P)[used]; P, N, C, L = P[used], N[used], C[used], np.clip(L[used], .03, 1); J, w4 = top4(W)
    pk_.mesh(name, P, N, tri, np.c_[C, L], j=J, w=w4, bones=[[n, par, [round(float(x), 4) for x in h]] for n, par, h in BN], kind=k)
    # ---- 貼在臉上的曲面：眼睛、嘴巴 ----
    def patch(x0, y0, w, h, f, up, dome=0, nx=17, ny=15, lift=0, deep=.13):
        u, v = np.meshgrid(np.linspace(-1, 1, nx), np.linspace(-1, 1, ny)); X, Y = (x0 + u * w).ravel(), (y0 + v * h).ravel(); Z = np.full(len(X), .5)
        for _ in range(110): d = f(np.stack([X, Y + HY, Z], 1)); Z = np.where(d > .0004, Z - np.maximum(d * .8, .0005), Z); 
        Z = np.maximum(Z, Z.max() - deep).reshape(ny, nx)
        for _ in range(3): Z = np.pad(Z, 1, mode='edge'); Z = (Z[1:-1, 1:-1] * 2 + Z[:-2, 1:-1] + Z[2:, 1:-1] + Z[1:-1, :-2] + Z[1:-1, 2:]) / 6
        Z += up + lift * ss(.35, .8, v) + dome * np.clip(1 - 4 * u ** 2 - 4 * v ** 2, 0, 1); p = np.stack([X, Y + HY, Z.ravel()], 1); i = np.arange(nx * ny).reshape(ny, nx); t = np.concatenate([np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:]], -1).reshape(-1, 3), np.stack([i[:-1, :-1], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 3)])
        fn = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); n = np.zeros_like(p)
        for c in range(3): np.add.at(n, t[:, c], fn)
        return p, n / np.linalg.norm(n, axis=1, keepdims=True), t, np.stack([(u + 1) / 2, (v + 1) / 2], -1).reshape(-1, 2)
    p, n, t, u = patch(EX, EY, EW * 2, EH * 2, fz, .0045, .006, lift=.007); pc = A3(EX, EY + HY, zat(fz, EX, EY + HY)); pk_.mesh(name + '.eye', p - pc, n, t, uv=u)
    p, n, t, u = patch(0, my - mw * .12, mw, mw * .85, fz, .0075, 0, 15, 13, deep=.05); pk_.mesh(name + '.mouth', p, n, t, uv=u)
    ny, nw, nh = o['nose']; meta = dict(foot=round(HX + .002, 4), hand=[round(float(x), 4) for x in (HN[0] + .002, HN[1] - .018, HN[2] + .008)], my=my, mw=mw / 1.35, lash=o.get('lash', 0), ec=[round(float(x), 4) for x in pc], er=[EW, EH], nose=[round(ny + HY, 4), nw, nh, round(zat(fz, 0, ny + HY), 4)], nz=round(zat(fz, 0, ny + HY) - .02, 4), ez=round(float(pc[2]) - .02, 4), blush=[bx, by + HY, round(zat(fz, bx, by + HY), 4), br], laugh=o.get('laugh', 0), no=o.get('no', 'dark'), top=round(float(P[:, 1].max()), 3), scale=o.get('scale', 1), hold=C_.get('hold', 0)); pk_.h[name].update(meta)
    for part in ('cloth', 'gloss', 'prop'):
        r = Kt.out(part, lambda p, sk=False: weigh(p, True, C_.get('skirt', 0), sk), names)
        if not r: continue
        p, n, t, c, w = r
        if w is None: pk_.mesh(name + '.prop', p, n, t, c)
        else: J, w4 = top4(w); pk_.mesh(name + '.' + part, p, n, t, c, j=J, w=w4)
    if name in STAFF:             # 店員制服
        Ks = Kit(); C_ = import_staff(name, o, Ks, G_)
        for part in ('cloth', 'gloss', 'prop'):
            r = Ks.out(part, lambda p, sk=False: weigh(p, True, 0, sk), names)
            if r is None: continue
            p, n, t, c, w = r
            if w is None: pk_.mesh(name + '.sprop', p, n, t, c)
            else: J, w4 = top4(w); pk_.mesh(name + '.s' + part, p, n, t, c, j=J, w=w4)
    if name == 'shiba': apron(torso, leg, arm, weigh, top4)
    print(name, {k_: (e['v'], e['t'] // 3) for k_, e in pk_.h.items()})

from wear import wear as import_wear, apron as _ap
import_staff = lambda n, o, K, g: import_wear(n, o, K, g, True); STAFF = ('panda', 'grey', 'white', 'fox')      # 有店員制服的
apron = lambda *a: _ap(pk_, *a)

if __name__ == '__main__':
    HERE = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 2 and sys.argv[1] == '-1':      # 子程序：做一種動物，存成暫存檔
        import pickle; pk_ = Pack(); reset(); build(sys.argv[2]); pickle.dump((pk_.h, bytes(pk_.b)), open(sys.argv[3], 'wb'))
    else:                      # 主程序：四個一起跑，再合併。做過的留在 .cache，下次只重做指定的
        import subprocess, pickle; from concurrent.futures import ThreadPoolExecutor
        d = os.path.join(HERE, '.cache'); os.makedirs(d, exist_ok=True); names = sys.argv[1:] or list(KINDS); names += [n for n in KINDS if n not in names and not os.path.exists(f'{d}/{n}')]
        with ThreadPoolExecutor(4) as ex: res = list(ex.map(lambda n: subprocess.run([sys.executable, __file__, '-1', n, f'{d}/{n}'], capture_output=True, text=True), names))
        for n, r in zip(names, res): print(r.stdout[-700:] if not r.returncode else n + ' 失敗 ' + r.stderr[-1800:])
        out = Pack()
        for n in KINDS:
            if not os.path.exists(f'{d}/{n}'): continue
            h, b = pickle.load(open(f'{d}/{n}', 'rb')); o = out.put(np.frombuffer(b, 'u1'))
            for k, e in h.items():
                for a in 'pnicujw':
                    if a in e: e[a] += o
                out.h[k] = e
        out.save(os.path.join(HERE, '..', 'animals.bin'))
