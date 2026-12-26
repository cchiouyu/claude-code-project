"""擴店之後新貨架賣的東西。輸出 ../goods.bin；座標是各自的原點（底面在 y=0，除非另外寫），正面朝 +z"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import math
pk = Pack(); PI = math.pi; W = lin('#ffffff')
def put(name, o, c=None, mat='gloss'):
    p, n, t, _ = read(o); c = np.tile(W if c is None else c, (len(p), 1)) if c is None or np.ndim(c) == 1 else c
    pk.mesh(name, p, n, t, c, mat=mat); print(name, len(p), len(t))
def revolve(pr, m=24): return [(r * math.sin(i / m * 2 * PI), y, r * math.cos(i / m * 2 * PI)) for r, y in pr for i in range(m)], [[j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i] for j in range(len(pr) - 1) for i in range(m)]
def shade(o, f):
    p, n, t, _ = read(o); return f(p, n)

def snack():
    """零食包：鼓起來的枕頭袋，上下有壓紋和鋸齒"""
    reset(); nx, ny = 15, 19; P, C, F = [], [], []
    for s in (1, -1):
        for j in range(ny):
            v = j / (ny - 1)
            for i in range(nx):
                u = 2 * i / (nx - 1) - 1; e = max(0, 1 - abs(u) ** 2.6) ** .6; k = ss(.05, .24, v) * ss(.95, .76, v); puff = .034 * e * k ** .8
                wr = .0035 * math.sin(u * 11 + s) * (1 - abs(2 * v - 1)) * 0 + .003 * math.sin(u * 14 + 2 * s) * ss(.34, .1, min(v, 1 - v)) * k; zig = .004 * (1 if i % 2 else -1) if j in (0, ny - 1) else 0
                P.append((u * .083 * (1 - .07 * k * (1 - abs(2 * v - 1))), v * .23 + zig, s * (.0012 + puff + wr))); C.append(.74 if (v < .07 or v > .93) else 1 - .1 * abs(u) ** 3)
    for q in range(2):
        for j in range(ny - 1):
            for i in range(nx - 1): a = q * nx * ny + j * nx + i; f = [a, a + 1, a + nx + 1, a + nx]; F.append(f if q == 0 else f[::-1])
    o = obj('s', P, F); put('snack', o, np.array(C)[:, None] * np.ones(3))
def case():
    """鉛筆袋：軟軟的長方包，拉鍊在上面"""
    reset(); f = lambda p: ((np.abs(p[:, 0] / .125) ** 5 + np.abs((p[:, 1] - .052) / .054) ** 3.2) ** .28 - 1) * .05 + (np.abs(p[:, 2]) - .036 * (1 - .45 * ((p[:, 1] - .03) / .08).clip(0, 1) ** 2)).clip(-.02, 9)
    P, F = grid(lambda p: smax((np.abs(p[:, 0] / .125) ** 5 + np.abs((p[:, 1] - .052) / .054) ** 3.2 - 1) * .03, np.abs(p[:, 2]) - .04 + .024 * ((p[:, 1] - .02) / .085).clip(0, 1) ** 2, .02), (-.14, -.012, -.055), (.14, .118, .055), .0125); o = smooth(obj('c', P, F), 2, .4); p, *_ = read(o); put('case', o, mix(np.tile(W, (len(p), 1)), W * .72, ss(.02, 0, p[:, 1])), 'paper')
    put('case.zip', curve('z', [[(-.108, .088, 0), (-.095, .102, 0), (0, .108, 0), (.095, .102, 0), (.108, .088, 0)]], .0055, 1, ru=4), lin('#e9dcc0'), 'paper'); put('case.pull', curve('q', [[(.088, .106, .004), (.098, .092, .02), (.1, .07, .026)]], .0045, 1, ru=2), lin('#c99b4b'), 'metal')
def pack():
    """雙肩書包：高 0.33"""
    reset(); bx = lambda p, c, r, k: (np.sum(np.abs((p - np.array(c)) / np.array(r)) ** k, 1) ** (1 / k) - 1) * min(r)
    body = lambda p: bx(p, (0, .165, 0), (.128, .165, .07), 4.2); pocket = lambda p: bx(p, (0, .095, .072), (.092, .07, .034), 4.5); flap = lambda p: np.maximum(bx(p, (0, .245, .012), (.134, .092, .078), 4.2), -(p[:, 1] - .2))
    P, F = grid(lambda p: smin(body(p), pocket(p), .012), (-.15, -.01, -.09), (.15, .35, .13), .0165); o = smooth(obj('b', P, F), 1, .3); p, *_ = read(o); put('pack', o, mix(np.tile(W, (len(p), 1)), W * .74, ss(.03, 0, p[:, 1])), 'paper')
    P, F = grid(flap, (-.16, .18, -.1), (.16, .36, .12), .0165); o = smooth(obj('f', P, F), 1, .3); put('pack.flap', o, W * .86, 'paper')
    put('pack.trim', curve('t', [([(s * .055, .325, -.03), (s * .062, .35, -.05), (s * .07, .3, -.1), (s * .085, .2, -.125), (s * .088, .1, -.105), (s * .08, .035, -.07)], None) for s in (-1, 1)] + [([(-.03, .33, 0), (-.024, .362, 0), (.024, .362, 0), (.03, .33, 0)], None)] + [([(s * .055, .235, .088), (s * .055, .19, .098), (s * .055, .15, .112)], None) for s in (-1, 1)], .0095, 1, ru=2), lin('#6b4527'), 'paper')
    put('pack.pin', curve('p', [[(s * .055 - .012, y, z), (s * .055 + .012, y, z)] for s in (-1, 1) for y, z in ((.158, .118), (.176, .113))], .006, 1, ru=1), lin('#d8b45a'), 'metal')
def umbrella():
    """收好的長傘（握把朝上）、撐開的傘（傘尖朝上，中心在 y=0）"""
    reset(); m, h = 32, 15; P, C = [], []
    for j in range(h):
        v = j / (h - 1)
        for i in range(m): a = i / m * 2 * PI + v * .9; r = (.007 + .03 * math.sin(min(1, v * 1.25) * PI * .5) ** .8) * (1 - .55 * ss(.86, 1, v)) * (1 + .2 * math.cos(a * 8)); P.append((r * math.sin(a), .05 + v * .43, r * math.cos(a))); C.append(.82 + .18 * math.cos(a * 8))
    F = [[j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i] for j in range(h - 1) for i in range(m)]; put('umb', obj('u', P, F), np.array(C)[:, None] * np.ones(3), 'paper')
    put('umb.h', curve('h', [[(0, .46, 0), (0, .56, 0), (0, .62, 0), (.012, .652, 0), (.04, .655, 0), (.054, .625, 0), (.052, .6, 0)]], .0095, 2, ru=4), lin('#8a5a34')); put('umb.t', curve('t', [([(0, 0, 0), (0, .06, 0)], [.5, 1])], .007, 1, ru=1), lin('#d8d2c4'), 'metal')
    k, ns, nr = 8, 6, 9; P, F, C = [], [], []
    for q in range(k):
        o0 = len(P)
        for j in range(nr):
            v = j / (nr - 1)
            for i in range(ns + 1):
                u = i / ns; a = (q + u) / k * 2 * PI; sag = math.sin(u * PI); r = .5 * v * (1 - .075 * sag * v); y = .20 * (1 - v ** 1.9) - .018 * sag * v * (1 - .3 * v); P.append((r * math.sin(a), y, r * math.cos(a))); C.append((1 if q % 2 else .8) * (1 - .1 * (i in (0, ns))))
        F += [[o0 + j * (ns + 1) + i, o0 + (j + 1) * (ns + 1) + i, o0 + (j + 1) * (ns + 1) + i + 1, o0 + j * (ns + 1) + i + 1] for j in range(nr - 1) for i in range(ns)]
    o = obj('o', P, F); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .003; apply_all(o); n = len(o.data.vertices); c = np.array(C * 2)[:n]; put('umbo', o, c[:, None] * np.ones(3), 'paper')
    put('umbo.s', curve('s', [([(0, .25, 0), (0, -.46, 0)], None)] + [([(0, -.02, 0), (.25 * math.sin(a), .1, .25 * math.cos(a))], None) for a in [q / k * 2 * PI for q in range(k)]], .005, 1, ru=1), lin('#7d6a52'), 'metal')
def teddy():
    """坐著的小熊玩偶，高 0.3；鼻子周圍顏色淺"""
    reset(); f = lambda p: smin(smin(smin(ell(p, (0, .085, 0), (.075, .085, .066)), ell(p, (0, .205, .008), (.078, .07, .068)), .02), np.minimum(ell(mirror(p), (.058, .268, 0), (.028, .028, .018)), cap(mirror(p), (.062, .135, .012), (.1, .075, .05), .026, .024)), .012), smin(cap(mirror(p), (.045, .032, .03), (.075, .03, .115), .033, .034), ell(p, (0, .188, .066), (.034, .026, .022)), .004), .01)
    P, F = grid(f, (-.15, -.012, -.09), (.15, .31, .165), .0155); o = smooth(obj('t', P, F), 1, .35); p, *_ = read(o); c = np.tile(W, (len(p), 1)); lt = ((np.linalg.norm((p - np.array([0, .188, .078])) / np.array([.036, .028, .03]), axis=1) < 1) | (np.hypot(p[:, 1] - .03, np.abs(p[:, 0]) - .076) < .024) & (p[:, 2] > .132)); c[lt] = lin('#fff3dc') * 1.0; c[~lt] *= (.8 + .2 * ss(0, .06, p[~lt, 1]))[:, None]; put('teddy', o, c, 'paper')
    q = []; r = []
    for cx, cy, cz, s in ((-.027, .216, .071, .0085), (.027, .216, .071, .0085), (0, .197, .0885, .0105)):
        P, F = revolve([(0, -1), (.7, -.7), (1, 0), (.7, .7), (0, 1)], 10); o0 = len(q); q += [(cx + x * s, cy + y * s, cz + z * s * .6) for x, y, z in P]; r += [[o0 + i for i in fc] for fc in F]
    put('teddy.eye', obj('e', q, r), lin('#1c100c'))
for f in (snack, case, pack, umbrella, teddy): f()
pk.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'goods.bin'))
