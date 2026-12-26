"""隔壁房間的擺設和新商品。輸出 ../room.bin；座標是各自的原點（底面在 y=0，除非另外寫）"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import math
RNG = np.random.default_rng(11); pk = Pack(); PI = math.pi; U = 8.0; W = lin('#ffffff')
def put(name, o, c=None, mat='gloss', uv=False):
    p, n, t, u = read(o); c = np.tile(W if c is None else c, (len(p), 1)) if c is None or np.ndim(c) == 1 else c
    pk.mesh(name, p, n, t, c, uv=np.clip(u / U, 0, 1) if uv else None, mat=mat, **({'us': U} if uv else {})); print(name, len(p), len(t))
def revolve(pr, m=28): return [(r * math.sin(i / m * 2 * PI), y, r * math.cos(i / m * 2 * PI)) for r, y in pr for i in range(m)], [[j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i] for j in range(len(pr) - 1) for i in range(m)]

def tote():
    """帆布袋：掛著的樣子，袋口在 y=0，往下 0.34；正面朝 +z。會有自然的鼓起和垂墜的皺摺"""
    reset(); nx, ny = 22, 20; P, uv, C = [], [], []
    for s in (1, -1):
        for j in range(ny):
            v = j / (ny - 1)
            for i in range(nx):
                u = i / (nx - 1); q = 2 * u - 1; edge = 1 - abs(q) ** 3.2; full = math.sin(min(1, v * 1.12) * PI * .62) ** 1.3
                fold = .0045 * math.sin(q * 9 + 1.2 * math.sin(v * 4)) * (1 - v) * edge + .003 * math.sin(q * 5 - v * 7) * edge; z = s * (.004 + edge * (.030 * full * (1 - .85 * ss(.82, 1, v)))) + fold
                P.append((q * .148 * (1 - .035 * math.sin(v * PI)), -.34 * v - .006 * (1 - q * q) * (1 - v), z)); uv.append(((u * .3 + .3) / .42, (v * .34) / .42)); C.append(1 - .16 * ss(.02, 0, v) - .1 * (abs(q) > .95) - .12 * ss(.94, 1, v))
    F = []
    for k in range(2):
        for j in range(ny - 1):
            for i in range(nx - 1): a, b, c, d = (k * nx * ny + q for q in (j * nx + i, (j + 1) * nx + i, (j + 1) * nx + i + 1, j * nx + i + 1)); F.append([a, b, c, d] if k == 0 else [d, c, b, a])
    o = obj('t', P, F, np.array(uv)); p, n, t, u = read(o); pk.mesh('tote', p, n, t, np.array(C)[:, None] * np.ones(3), uv=np.clip(u / U, 0, 1), mat='cloth', us=U); print('tote', len(p), len(t))
    put('tote.strap', curve('s', [([(x, -.012, s * .007), (x, .05, s * .009), (x * .72, .125, s * .006), (0, .152, s * .003), (-x * .72, .125, s * .006), (-x, .05, s * .009), (-x, -.012, s * .007)], None) for s in (-1, 1) for x in (.07,)], .0062, 1, ru=2), W * .86, 'paper')
def mug():
    """馬克杯：杯口在上，把手朝 +x"""
    reset(); P, F = revolve([(0, .004), (.034, .004), (.036, 0), (.041, .005), (.044, .02), (.0445, .088), (.0435, .0925), (.041, .0915), (.040, .085), (.0385, .02), (.03, .012), (0, .011)], 26); put('mug', obj('m', P, F), W)
    put('mug.ear', curve('e', [[(.040, .074, 0), (.058, .078, 0), (.074, .066, 0), (.076, .044, 0), (.062, .024, 0), (.040, .020, 0)]], .0062, 2, ru=4), W)
def plant():
    """大盆龜背芋，高約 1.25"""
    reset(); pr = [(0, .0), (.13, 0), (.155, .02), (.18, .16), (.185, .29), (.178, .30), (.166, .29), (.16, .25), (0, .25)]; P, F = revolve(pr, 34); o = obj('p', P, F); p, n, t, _ = read(o); c = np.tile(lin('#e9e2d4'), (len(p), 1)); c[p[:, 1] < .11] = lin('#c98a5a'); c[(p[:, 1] > .24) & (np.hypot(p[:, 0], p[:, 2]) < .163)] = lin('#4a3222'); pk.mesh('mon.pot', p, n, t, c, mat='paper')
    gs = [lin(h) for h in ('#3f7a47', '#4f8f4f', '#2f6a42', '#6aa357')]; PP, FF, CC, st = [], [], [], []
    for k in range(13):
        a = k * 2.4 + .3; hgt = .52 + .62 * (1 - (k / 13) ** 1.2) + RNG.uniform(-.05, .05); r = .10 + .30 * (k / 13) ** .7; L = .30 + .10 * RNG.random(); base = np.array([math.sin(a) * r, hgt, math.cos(a) * r]); d = np.array([math.sin(a), 0, math.cos(a)]); sd = np.array([math.cos(a), 0, -math.sin(a)]); st.append([(math.sin(a) * .03, .25, math.cos(a) * .03), (math.sin(a) * r * .35, .25 + (hgt - .25) * .62, math.cos(a) * r * .35), tuple(base)])
        m, nn = 19, 11; o0 = len(PP); tilt = .15 + .35 * RNG.random()
        for i in range(m):
            q = i / (m - 1); w = L * .47 * (math.sin(PI * q ** .62)) ** .62 * (1 - .25 * q); bend = tilt - 1.5 * q; c0 = base + d * L * (q - .16) * .95 + np.array([0, L * (.33 * q * tilt * 2 - .55 * q * q), 0])
            for j in range(nn): u = 2 * j / (nn - 1) - 1; PP.append(c0 + sd * u * w + d * (-.10 * L * abs(u) ** 1.5 * (q < .3)) + np.array([0, -.10 * L * u * u + .012 * L * abs(u), 0])); CC.append(gs[k % 4] * (.82 + .25 * q) * (1.28 if j == nn // 2 else 1.06 if (i % 3 == 1) else .95))
        for i in range(m - 1):
            for j in range(nn - 1):
                e = abs(2 * (j + .5) / (nn - 1) - 1)
                if i % 3 == 2 and e > .42 and 3 < i < m - 2: continue       # 葉子上的裂口
                FF.append([o0 + i * nn + j, o0 + i * nn + j + 1, o0 + (i + 1) * nn + j + 1, o0 + (i + 1) * nn + j])
    o = obj('l', PP, FF); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .0022; apply_all(o); p, n, t, _ = read(o); C = np.array(CC); pk.mesh('mon.leaf', p, n, t, np.vstack([C, C])[:len(p)] if len(p) >= 2 * len(C) else np.vstack([C, C * .85, C])[:len(p)], mat='paper'); print('mon.leaf', len(p), len(C)); put('mon.stem', curve('s', st, .0065, 1, ru=3), lin('#5f8f4e'), 'paper')
def pendant():
    """藤編吊燈：燈口在 y=0，往上收"""
    reset(); rows, sg = 17, 80; paths = []
    for j in range(rows): v = j / (rows - 1); r = .30 * math.cos(v * 1.28) ** .8 + .03; y = .30 * math.sin(v * 1.5); paths.append([(math.sin(a) * (r + .007 * math.cos(a * 14 + j * PI)), y, math.cos(a) * (r + .007 * math.cos(a * 14 + j * PI))) for a in np.linspace(0, 2 * PI, sg, endpoint=False)])
    o = curve('b', paths, .0085, 1, True, 1); p, n, t, _ = read(o); c = mix(np.tile(lin('#c79352'), (len(p), 1)), lin('#9a6a34'), np.sin(p[:, 0] * 80 + p[:, 1] * 160) * .5 + .5); pk.mesh('pend', p, n, t, c, mat='paper'); print('pend', len(p)); ribs = [[(math.sin(a) * (.30 * math.cos(v * 1.28) ** .8 + .03), .30 * math.sin(v * 1.5), math.cos(a) * (.30 * math.cos(v * 1.28) ** .8 + .03)) for v in np.linspace(0, 1, 6)] for a in np.linspace(0, 2 * PI, 28, endpoint=False)]; put('pend.rib', curve('r', ribs, .0045, 1, ru=2), lin('#8a5c2c'), 'paper')
def noren():
    """門簾：四片，上緣在 y=0，寬 1.36，朝 +z"""
    reset(); P, F, uv = [], [], []
    for k in range(4):
        o0 = len(P); nx, ny = 15, 12; x0 = -.68 + k * .342
        for j in range(ny):
            v = j / (ny - 1)
            for i in range(nx): u = i / (nx - 1); P.append((x0 + u * .334 * (1 - .02 * v), -.46 * v - .006 * math.sin(u * PI) * v, (.012 * math.sin(u * 7 + k * 1.7 + v) + .018 * math.sin(u * 3.1 + k * 2.3)) * (.25 + v))); uv.append(((k * .34 + u * .334) / .42, v * .46 / .42))
        F += [[o0 + j * nx + i, o0 + (j + 1) * nx + i, o0 + (j + 1) * nx + i + 1, o0 + j * nx + i + 1] for j in range(ny - 1) for i in range(nx - 1)]
    o = obj('n', P, F, np.array(uv)); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .004; put('noren', apply_all(o), W, 'cloth', True)
def cushion():
    """方抱枕，立著，0.4 見方"""
    reset(); f = lambda p: (np.abs(p[:, 0]) ** 3.4 / .195 ** 3.4 + np.abs(p[:, 1]) ** 3.4 / .195 ** 3.4) ** (1 / 3.4) - 1 + np.abs(p[:, 2]) ** 1.6 / (.085 ** 1.6)
    P, F = grid(lambda p: f(p) * .08 + .0025 * np.sin(p[:, 0] * 30 + np.sin(p[:, 1] * 22)), (-.23, -.23, -.11), (.23, .23, .11), .021); o = smooth(obj('c', P, F), 2, .4); put('cushion', o, W, 'paper')
for f in (tote, mug, plant, pendant, noren, cushion): f()
pk.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'room.bin'))
