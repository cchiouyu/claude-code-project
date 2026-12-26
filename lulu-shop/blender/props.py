"""店裡的軟東西和小擺設。輸出 ../props.bin；座標是各自的原點（底面在 y=0）"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import time, math
RNG = np.random.default_rng(5); pk = Pack(); PI = math.pi; U = 8.0
wht, blk, red, brass, yel, org, pink = map(lin, ('#f3eee4', '#17151a', '#b3262a', '#c49a4c', '#ecd684', '#c06c28', '#e9b3b6'))
def put(name, o, c=None, mat='gloss', uv=False):
    p, n, t, u = read(o); c = np.tile(wht if c is None else c, (len(p), 1)) if c is None or np.ndim(c) == 1 else c
    pk.mesh(name, p, n, t, c, uv=np.clip(u / U, 0, 1) if uv else None, mat=mat, **({'us': U} if uv else {}))
def blob(name, parts, lo, hi, s, k=.01, mat='gloss', paint=None, sm=2, dec=.55):
    """好幾塊柔軟的形狀揉在一起；每塊有自己的顏色"""
    def f(p):
        d = None
        for q, *_ in parts: e = q(p); d = e if d is None else smin(d, e, k)
        return d
    P, F = grid(f, lo, hi, s); o = decimate(smooth(obj(name, P, F), sm, .4), dec); p, n, t, _ = read(o); D = np.stack([q(p) for q, *_ in parts], 1); w = np.exp(-(D - D.min(1, keepdims=True)) / (s * .3)); w /= w.sum(1, keepdims=True); c = w @ np.stack([x[1] for x in parts]); c = paint(p, c) if paint else c; pk.mesh(name, p, n, t, c, mat=mat)
E_ = lambda c, r, **a: (lambda p: ell(rot(p, c, **a), (0, 0, 0), r))
MM = lambda c, r, **a: (lambda p: ell(rot(mirror(p), c, **a), (0, 0, 0), r))
spot = lambda p, c, q, r, col_: mix(c, col_, ss(r * 1.15, r * .85, np.linalg.norm((p - np.array(q[:3])) / np.array(q[3] if len(q) > 3 else (1, 1, 1)), axis=1)))

def drape(name, w, d, h, drop, mat='cloth', seg=.032, floor=None, t=36):
    """桌布：一塊平的布蓋在箱子上，自己垂下來"""
    reset(); W, D = w + 2 * drop, d + 2 * drop; nx, nz = int(W / seg), int(D / seg); xs = np.linspace(-W / 2, W / 2, nx); zs = np.linspace(-D / 2, D / 2, nz); P = np.array([[x, h + .02 + .004 * math.sin(x * 9 + z * 7), z] for z in zs for x in xs]); F = [[j * nx + i, (j + 1) * nx + i, (j + 1) * nx + i + 1, j * nx + i + 1] for j in range(nz - 1) for i in range(nx - 1)]
    uv = np.array([[(x + W / 2) / .42, (z + D / 2) / .42] for z in zs for x in xs]); c = obj(name, P, F, uv); bpy.ops.mesh.primitive_cube_add(size=1); b = bpy.context.object; b.scale = (w, d, h); b.location = (0, 0, h / 2); bpy.ops.object.transform_apply(location=True, scale=True); m = b.modifiers.new('b', 'BEVEL'); m.width = .012; m.segments = 2; bpy.ops.object.modifier_add(type='COLLISION'); b.collision.thickness_outer = .006; b.collision.cloth_friction = 30
    vg = c.vertex_groups.new(name='pin'); vg.add([i for i, q in enumerate(P) if abs(q[0]) < w / 2 - .03 and abs(q[2]) < d / 2 - .03], 1, 'REPLACE'); active(c); bpy.ops.object.modifier_add(type='CLOTH'); m = c.modifiers[-1]; s = m.settings; s.quality = 7; s.mass = .35; s.tension_stiffness = 25; s.compression_stiffness = 25; s.shear_stiffness = 12; s.bending_stiffness = 1.2; s.vertex_group_mass = 'pin'; s.air_damping = 2; m.collision_settings.distance_min = .004; m.collision_settings.use_self_collision = True; m.collision_settings.self_distance_min = .004; m.point_cache.frame_end = t; sc = bpy.context.scene
    if floor is not None: bpy.ops.mesh.primitive_plane_add(size=9, location=(0, 0, floor)); bpy.ops.object.modifier_add(type='COLLISION')
    for f in range(1, t + 1): sc.frame_set(f)
    apply_all(c); smooth(c, 1, .3); put(name, c, lin('#ffffff'), mat, True)
def counter(): drape('cloth_counter', 2.3, .86, .815, .80, floor=.0)
def island(): drape('cloth_island', 2.64, 1.14, .30, .27, seg=.03)
def curtain():
    reset(); nx, ny = 150, 30; P = []; uv = []
    for j in range(ny):
        v = j / (ny - 1)
        for i in range(nx): u = i / (nx - 1); a = u * 2 * PI * 9.5; am = .026 + .012 * v; x = (u - .5) * (.74 - .06 * math.sin(v * PI)) + math.cos(a) * .012; z = math.sin(a + .5 * math.sin(u * 14 + v * 2)) * am + .012 * math.sin(u * 21) * v; P.append((x, 2.06 * (1 - v), z)); uv.append((u * 1.6 / .42, v * 2.06 / .42))
    F = [[j * nx + i, (j + 1) * nx + i, (j + 1) * nx + i + 1, j * nx + i + 1] for j in range(ny - 1) for i in range(nx - 1)]; o = obj('c', P, F, np.array(uv)); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .004; put('curtain', apply_all(o), lin('#efe7d6'), 'cloth', True)
def blanket():
    reset(); nx, ny = 70, 44; P = []; uv = []
    for j in range(ny):
        v = j / (ny - 1)
        for i in range(nx): u = i / (nx - 1); x = (u - .5) * .66 * (1 - .10 * v); fz = .012 * math.sin(u * 30 + 2 * math.sin(v * 5)) * v + .02 * math.sin(u * 13 + 1) * v; y = -.78 * v; P.append((x, y + (.0 if v > 0 else 0), .02 + fz + .03 * ss(0, .1, v))); uv.append((u * .66 / .42, v * .78 / .42))
    F = [[j * nx + i, (j + 1) * nx + i, (j + 1) * nx + i + 1, j * nx + i + 1] for j in range(ny - 1) for i in range(nx - 1)]; o = obj('c', P, F, np.array(uv)); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .008; put('blanket', apply_all(o), lin('#d9cfc2'), 'cloth', True)
    fr = [[(x, -.775, .045), (x + rx, -.81, .05), (x + rx * 2, -.845, .045)] for x, rx in zip(np.linspace(-.29, .29, 46), RNG.uniform(-.004, .004, 46))]; put('blanket.fringe', curve('f', fr, .0028, 1), lin('#e6ddcf'), 'paper')
def tiger():
    reset(); st = lin('#6b3416')
    def paint(p, c):
        s = ss(.35, .75, np.sin(np.arctan2(p[:, 0], p[:, 2] + .3) * 26) * np.cos(p[:, 1] * 10)) * ss(.1, .2, p[:, 1]) * (p[:, 2] < .1); c = mix(c, st, s * .85)
        for x in (-.0, -.03, .03): c = mix(c, st, ss(.008, .004, np.abs(p[:, 0] - x)) * ss(.268, .275, p[:, 1]) * ss(.09, .1, p[:, 2]) * (p[:, 1] < .325))
        for s_ in (-1, 1): c = spot(p, c, (s_ * .062, .215, .155, (1, 1.15, 1.6)), .0135, blk); c = spot(p, c, (s_ * .062 - .004, .221, .172, (1, 1, 1.4)), .0045, wht)
        return spot(p, c, (0, .188, .205, (1.5, .9, 1.5)), .012, lin('#4a2418'))
    blob('tiger', [(E_((0, .15, -.03), (.21, .15, .16)), org), (E_((0, .215, .08), (.135, .115, .105)), org), (MM((.095, .315, .06), (.034, .036, .02)), org), (E_((0, .178, .165), (.05, .035, .04)), lin('#f4e3c6')), (MM((.12, .06, .15), (.05, .045, .07)), org), (E_((.16, .12, -.16), (.03, .09, .03), az=.6), org)], (-.26, -.02, -.24), (.26, .39, .27), .0095, .02, 'paper', paint)
def cats():
    reset(); ink = blk
    def eyes(p, c, y, z, dx=.05, w=.0035):
        for s_ in (-1, 1): q = p - np.array([s_ * dx, y, z]); c = mix(c, ink, ss(w * 1.5, w * .8, np.abs(np.hypot(q[:, 0], q[:, 1] * 1.05) - .02)) * (q[:, 1] > .002) * ss(-.05, -.02, q[:, 2]))
        return c
    navy = lin('#22305e')
    def pc(p, c):
        c = eyes(p, c, .232, .13, .047); c = spot(p, c, (0, .222, .158, (1.3, .9, 3)), .0085, red); c = spot(p, c, (-.075, .31, .04, (1, 1, 1.4)), .05, org); c = spot(p, c, (.085, .305, .02, (1, 1, 1.4)), .045, lin('#3a3230'))
        for s_ in (-1, 1): c = spot(p, c, (s_ * .085, .20, .13, (1.4, .8, 2)), .013, lin('#f0a9a0'))
        return c
    blob('luckycat', [(E_((0, .085, 0), (.125, .1, .105)), navy), (E_((0, .235, .035), (.118, .095, .1)), wht), (MM((.075, .325, .03), (.03, .038, .018), az=-.3), wht), (MM((.065, .035, .105), (.034, .028, .04)), wht), (E_((0, .13, .1), (.055, .06, .022)), red), (E_((0, .1, .122), (.018, .018, .014)), brass), (E_((.11, .05, -.09), (.03, .03, .06), ay=.6), org)], (-.17, -.015, -.17), (.17, .39, .19), .0072, .008, 'gloss', pc)
    o_ = lambda p: ell(p, (0, .02, 0), (.18, .035, .16)); P, F = grid(lambda p: smax(o_(p), np.maximum(np.abs(p[:, 0]) - .15, np.abs(p[:, 2]) - .135) , .03), (-.2, -.03, -.18), (.2, .07, .18), .009); put('luckycat.pad', smooth(obj('x', P, F), 2), lin('#a81d24'), 'paper')
    def pm(p, c):
        c = eyes(p, c, .325, .15, .055, .004); c = spot(p, c, (0, .31, .172, (1.3, .9, 3)), .009, red); m_ = np.abs(p[:, 1] - .298 + .5 * np.abs(p[:, 0])) ; c = mix(c, blk, ss(.004, .002, np.abs(p[:, 1] - (.292 + np.abs(np.abs(p[:, 0]) - .016) * .5))) * (np.abs(p[:, 0]) < .03) * (p[:, 2] > .13) * .9)
        for s_ in (-1, 1): c = spot(p, c, (s_ * .1, .295, .14, (1.4, .8, 2)), .016, lin('#e9a06a'))
        return c
    blob('maneki', [(E_((0, .13, 0), (.155, .15, .13)), yel), (E_((0, .33, .035), (.145, .115, .12)), yel), (MM((.09, .44, .03), (.036, .046, .02), az=-.3), yel), (MM((.075, .03, .1), (.05, .035, .06)), yel), (lambda p: chain(p, [(.13, .17, .03), (.185, .27, .06), (.17, .40, .08)], [.042, .038, .04]), yel), (E_((-.08, .16, .11), (.035, .06, .035), az=.3), yel), (lambda p: np.abs(ell(p, (0, .235, .02), (.128, .1, .115))) * .6 + np.abs(p[..., 1] - .232) - .013, red), (E_((0, .215, .135), (.022, .022, .018)), brass), (E_((.03, .13, .122), (.04, .055, .016), az=-.15), brass)], (-.2, -.015, -.17), (.25, .52, .22), .0085, .009, 'gloss', pm)
    # 三隻小玩偶
    for i, (c1, e) in enumerate(((lin('#f2cfc9'), (.022, .05)), (lin('#b98a5e'), (.026, .024)), (lin('#cfd8de'), (.024, .03)))):
        def pp(p, c): 
            for s_ in (-1, 1): c = spot(p, c, (s_ * .02, .083, .052, (1, 1.2, 3)), .0055, blk); c = spot(p, c, (s_ * .034, .072, .046, (1.4, .8, 3)), .0075, lin('#ec9a90'))
            return spot(p, c, (0, .074, .06, (1.3, .8, 3)), .004, blk)
        blob(f'plush{i}', [(E_((0, .035, 0), (.042, .04, .036)), c1), (E_((0, .082, .006), (.05, .042, .044)), c1), (MM((.03, .118 + e[1] * .4, 0), (e[0] * .75, e[1], .011), az=-.2), c1), (MM((.036, .035, .025), (.014, .02, .014)), c1), (MM((.02, .01, .03), (.016, .012, .02)), c1), (E_((0, .07, .044), (.018, .013, .012)), wht)], (-.07, -.01, -.06), (.07, .2, .08), .0052, .008, 'paper', pp)
def wicker():
    reset(); rows, sg = 15, 72; paths = []
    for j in range(rows):
        v = j / (rows - 1); r = .122 + .068 * v ** .8; y = .012 + .205 * v; paths.append([(math.sin(a) * (r + .0062 * math.cos(a * 12 + j * PI)), y + .002 * math.sin(a * 3 + j), math.cos(a) * (r + .0062 * math.cos(a * 12 + j * PI)) * .86) for a in np.linspace(0, 2 * PI, sg, endpoint=False)])
    b = lin('#a26c38'); o = curve('b', paths, .0078, 1, True, 1); p, n, t, _ = read(o); j = np.clip((p[:, 1] / .22 * rows), 0, rows).astype(int); c = mix(np.tile(b, (len(p), 1)), lin('#7e4f24'), (np.sin(p[:, 0] * 90 + j * 1.7) * .5 + .5) * .5); pk.mesh('basket', p, n, t, c, mat='paper')
    st = [[(math.sin(a) * r, y, math.cos(a) * r * .86) for r, y in ((.0, .008), (.115, .01), (.15, .1), (.186, .205))] for a in np.linspace(0, 2 * PI, 24, endpoint=False)]; rim = [[(math.sin(a) * (.194 + .005 * math.cos(a * 20 + k * PI)), .222 + .005 * math.sin(a * 20 + k * PI), math.cos(a) * (.194 + .005 * math.cos(a * 20 + k * PI)) * .86) for a in np.linspace(0, 2 * PI, 80, endpoint=False)] for k in (0, 1)]; put('basket.st', curve('s', st, .0042, 1), lin('#8a5a2a'), 'paper'); put('basket.rim', curve('r', rim, .0075, 1, True, 1), lin('#955f2e'), 'paper')
    P = [(0, .006, 0)] + [(math.sin(a) * .13, .006, math.cos(a) * .112) for a in np.linspace(0, 2 * PI, 32, endpoint=False)]; put('basket.bot', obj('b', P, [[0, i + 1, (i + 1) % 32 + 1] for i in range(32)]), lin('#7e4f24'), 'paper')
def lamp():
    reset(); n = 112; prof = [(.118, .245), (.112, .262), (.082, .36), (.058, .425), (.052, .43)]; P = [((r + (.0042 if i % 2 else -.0042)) * math.sin(i / n * 2 * PI), y, (r + (.0042 if i % 2 else -.0042)) * math.cos(i / n * 2 * PI)) for r, y in prof for i in range(n)]; F = [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(len(prof) - 1) for i in range(n)]; put('lamp.shade', obj('s', P, F, smooth=False), lin('#fff0d2'), 'shade')
    pr = [(.0, 0), (.088, 0), (.092, .006), (.088, .014), (.05, .022), (.02, .034), (.012, .05), (.011, .14), (.017, .15), (.017, .158), (.01, .168), (.009, .29), (0, .29)]; m = 32; P = [(r * math.sin(i / m * 2 * PI), y, r * math.cos(i / m * 2 * PI)) for r, y in pr for i in range(m)]; F = [[j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i] for j in range(len(pr) - 1) for i in range(m)]; put('lamp.stem', obj('t', P, F), brass, 'metal')
def fan():
    reset(); cy = .92; w = lin('#eeebe4'); g = []
    for i in range(40): a = i / 40 * 2 * PI; c, s = math.cos(a), math.sin(a); tw = .35; g.append([(math.cos(a + tw * k) * r, cy + math.sin(a + tw * k) * r, z) for k, (r, z) in enumerate(((.03, .118), (.10, .122), (.175, .108), (.222, .062)))]); g.append([(c * r, cy + s * r, z) for r, z in ((.222, .055), (.19, -.005), (.1, -.03), (.05, -.03))])
    put('fan.cage', curve('c', g, .0017, 1), w, 'metal'); rg = [[(math.cos(a) * r, cy + math.sin(a) * r, z) for a in np.linspace(0, 2 * PI, 48, endpoint=False)] for r, z in ((.224, .058), (.17, .112), (.1, .124))]; put('fan.ring', curve('r', rg, .0042, 2, True, 1), w, 'metal')
    P, F = [], []
    for b in range(5):
        o0 = len(P); a0 = b / 5 * 2 * PI
        for i in range(9):
            r = .03 + .165 * i / 8
            for j in range(9): t = j / 8 - .5; a = a0 + t * (1.0 if i > 1 else .5) * (1 - .18 * (i / 8 - .5)) - .35 * i / 8; P.append((math.cos(a) * r, cy + math.sin(a) * r, .04 + t * .055 * (.4 + .6 * i / 8)))
        F += [[o0 + i * 9 + j, o0 + i * 9 + j + 1, o0 + (i + 1) * 9 + j + 1, o0 + (i + 1) * 9 + j] for i in range(8) for j in range(8)]
    o = obj('b', P, F); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .003; put('fan.blade', apply_all(o), lin('#bcd0d4'), 'gloss')
    blob('fan.body', [(E_((0, cy, -.06), (.078, .082, .1)), w), (E_((0, cy, .075), (.034, .034, .03)), w), (lambda p: cap(p, (0, .06, -.03), (0, .84, -.04), .024, .021), w), (lambda p: np.maximum(np.hypot(p[..., 0], p[..., 2]) - .185 + np.maximum(p[..., 1] - .02, 0) * 2.2, np.abs(p[..., 1] - .025) - .022), w), (E_((0, .62, -.01), (.045, .06, .035)), w)], (-.22, -.02, -.22), (.22, 1.03, .22), .0125, .012, 'gloss', lambda p, c: mix(c, lin('#8fa4aa'), ss(.035, .03, np.abs(p[:, 1] - .635)) * (p[:, 2] > .018) * (np.abs(p[:, 0]) < .028)))
def chair():
    reset(); be = lin('#d8ccb8')
    seat = lambda p: smax(ell(p, (0, .53, 0), (.265, .075, .25)), -ell(p, (0, .64, .02), (.25, .1, .24)), .03); back = lambda p: smax(ell(p, (0, .70, -.03), (.275, .235, .235)), smax(-ell(p, (0, .72, .02), (.245, .25, .225)), p[..., 2] - .06 + (p[..., 1] - .6) * .35, .03), .03)
    blob('chair', [(seat, be), (back, be), (E_((0, .515, .02), (.225, .045, .21)), lin('#b9a88e'))], (-.32, .4, -.32), (.32, .98, .32), .0135, .02, 'paper'); legs = [[(0, .12, 0), (math.sin(a) * .13, .09, math.cos(a) * .13), (math.sin(a) * .25, .062, math.cos(a) * .25)] for a in np.linspace(0, 2 * PI, 5, endpoint=False)]; put('chair.leg', curve('l', legs + [[(0, .1, 0), (0, .3, 0), (0, .47, 0)]], .019, 3), lin('#d6d3cc'), 'metal'); blob('chair.wheel', [(E_((math.sin(a) * .25, .028, math.cos(a) * .25), (.03, .03, .022), ay=a), blk) for a in np.linspace(0, 2 * PI, 5, endpoint=False)], (-.3, -.01, -.3), (.3, .07, .3), .0095, .001)
def gacha():
    reset(); w = lin('#f1ede6')
    def bx(name, x, y, z, a, b, c, r, col_, mat='gloss'): bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = (a, c, b); o.location = B(np.array([[x, y + b / 2, z]]))[0]; bpy.ops.object.transform_apply(location=True, scale=True); m = o.modifiers.new('b', 'BEVEL'); m.width = r; m.segments = 4; apply_all(o); o.data.shade_smooth(); put(name, o, col_, mat)
    bx('gacha.base', 0, 0, 0, .44, .6, .42, .03, w); bx('gacha.top', 0, 1.02, 0, .45, .07, .43, .025, lin('#b3262a')); bx('gacha.face', 0, .30, .2, .3, .22, .03, .02, lin('#ddd6ca')); bx('gacha.chute', 0, .08, .2, .2, .15, .03, .02, lin('#2a2629'))
    for i, (x, z) in enumerate(((-.2, -.19), (.2, -.19), (-.2, .19), (.2, .19))): bx(f'gacha.p{i}', x, .58, z, .03, .46, .03, .008, w)
    bx('gacha.floor', 0, .59, 0, .42, .02, .4, .006, lin('#d9d2c4')); P, N, T_, C = [], [], [], []; bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=.043); s = bpy.context.object; s.data.shade_smooth(); p0, n0, t0, _ = read(s); hue = [lin(h) for h in ('#d9534f', '#e9b93f', '#5f9e8f', '#6f8fc4', '#e59aa8', '#8cb36a')]; k = 0
    for ly in range(4):
        for ix in range(4):
            for iz in range(4):
                if ly == 3 and RNG.random() < .45: continue
                c = np.array([-.14 + ix * .092 + (ly % 2) * .02 + RNG.uniform(-.008, .008), .655 + ly * .075, -.135 + iz * .088 + RNG.uniform(-.008, .008)]); a = RNG.uniform(0, 6, 3); q = rot(p0, (0, 0, 0), *a); m = rot(n0, (0, 0, 0), *a); P.append(q + c); N.append(m); T_.append(t0 + k * len(p0)); h = hue[RNG.integers(6)]; C.append(np.where((p0[:, 1] > -.004)[:, None], h, wht)); k += 1
    pk.mesh('gacha.caps', np.vstack(P), np.vstack(N), np.vstack(T_), np.vstack(C), mat='gloss')
    P, F = [], []; n = 28; pr = [(0, 0), (.066, 0), (.072, .006), (.07, .018), (.05, .024), (0, .024)]; P = [(r * math.sin(i / n * 2 * PI), r * math.cos(i / n * 2 * PI), z) for r, z in pr for i in range(n)]; F = [[j * n + (i + 1) % n, j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n] for j in range(len(pr) - 1) for i in range(n)]; o = obj('k', P, F); o.location = B(np.array([[0, .41, .215]]))[0]; bpy.context.view_layer.update(); put('gacha.knob', o, brass, 'metal'); blob('gacha.bar', [(E_((0, .41, .245), (.055, .013, .014)), lin('#8d6a2c'))], (-.07, .38, .22), (.07, .44, .27), .005, .001, 'metal')
def plants():
    reset()
    def leaves(name, L, mat='paper'):
        P, F, C = [], [], []
        for (x, y, z, yaw, tilt, ln, wd, c1, bend) in L:
            o0 = len(P); m, n = 7, 5; mid = np.array([math.sin(yaw), 0, math.cos(yaw)]); sd = np.array([math.cos(yaw), 0, -math.sin(yaw)])
            for i in range(m):
                t = i / (m - 1); a = tilt + bend * t; w = wd * math.sin(PI * min(1, t * .92 + .08)) ** .8; c = np.array([x, y, z]) + mid * ln * t * math.cos(a) + np.array([0, ln * t * math.sin(a), 0])
                for j in range(n): u = j / (n - 1) - .5; P.append(c + sd * u * w + np.array([0, abs(u) * w * .5, 0])); C.append(c1 * (.75 + .4 * t) * (1.15 if j == 2 else 1))
            F += [[o0 + i * n + j, o0 + i * n + j + 1, o0 + (i + 1) * n + j + 1, o0 + (i + 1) * n + j] for i in range(m - 1) for j in range(n - 1)]
        o = obj(name, P, F); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .0016; apply_all(o); p, n_, t, _ = read(o); C = np.array(C); pk.mesh(name, p, n_, t, np.vstack([C, C])[:len(p)] if len(p) >= len(C) * 2 else np.tile(lin('#4f7d4e'), (len(p), 1)), mat=mat)
    g = [lin('#4c7a48'), lin('#6a9a55'), lin('#3d6a45')]
    leaves('pot', [(0, .1, 0, i * 2.4, .25 + .9 * (i / 13), .13 + .05 * RNG.random(), .048, g[i % 3], -.9) for i in range(14)])
    # 乾燥花束
    P, N, T_, C = [], [], [], []; k = 0; cs = [lin(h) for h in ('#b8573a', '#d49a86', '#dfb45c', '#ecd3b4', '#a8443c')]
    pe, pn, pt, _ = (lambda o: read(o))(smooth(obj('p', *grid(lambda p: smax(ell(p, (0, .012, .006), (.012, .016, .006)), -ell(p, (0, .016, -.002), (.01, .014, .006)), .002), (-.016, -.008, -.004), (.016, .032, .016), .0046)), 1))
    for f in range(11):
        a = f * 2.4; r = .02 + .075 * math.sqrt(f / 11); c0 = np.array([math.sin(a) * r, .20 + .06 * (1 - r / .095) + RNG.uniform(-.012, .012), math.cos(a) * r]); s = RNG.uniform(.95, 1.5); h = cs[f % 5]
        for ring, (cnt, op, sc) in enumerate(((4, .1, .75), (6, .45, .95), (8, .95, 1.1))):
            for i in range(cnt): b = i / cnt * 2 * PI + ring; q = rot(pe * sc * s, (0, 0, 0), ax=-op); q = rot(q, (0, 0, 0), ay=-b); m = rot(rot(pn, (0, 0, 0), ax=-op), (0, 0, 0), ay=-b); q = q + np.array([math.sin(b), 0, math.cos(b)]) * .005 * ring * s; q = rot(q, (0, 0, 0), ax=-math.cos(a) * r * 6, az=math.sin(a) * r * 6); P.append(q + c0); N.append(m); T_.append(pt + k); C.append(np.tile(h * (1.1 - .18 * ring), (len(pe), 1))); k += len(pe)
    pk.mesh('bouquet', np.vstack(P), np.vstack(N), np.vstack(T_), np.vstack(C), mat='paper'); put('bouquet.stem', curve('s', [[(0, .06, 0), (math.sin(a) * r * .5, .14, math.cos(a) * r * .5), (math.sin(a) * r, .22 + h, math.cos(a) * r)] for a, r, h in zip(np.arange(26) * 2.4, RNG.uniform(.03, .13, 26), RNG.uniform(-.02, .1, 26))], .0022, 1), lin('#9a7a42'), 'paper'); leaves('bouquet.leaf', [(math.sin(i * 1.9) * .03, .15, math.cos(i * 1.9) * .03, i * 1.9, .6, .11, .02, lin(pk_), -.3) for i, pk_ in enumerate(('#7f8a63', '#a9975f', '#6d7a55') * 5)])
    pr = [(0, 0), (.055, 0), (.07, .02), (.078, .06), (.072, .11), (.058, .135), (.063, .148), (.056, .148), (.052, .13), (0, .1)]; m = 28; PP = [(r * math.sin(i / m * 2 * PI), y, r * math.cos(i / m * 2 * PI)) for r, y in pr for i in range(m)]; F = [[j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i] for j in range(len(pr) - 1) for i in range(m)]; put('vase', obj('v', PP, F), lin('#8d9594'), 'gloss')
    # 小樹＋毛球
    parts = [(E_((math.sin(i * 2.4) * .062 * math.sqrt(i / 9), .06 + .045 * (1 - i / 9) + .012 * (i % 3), math.cos(i * 2.4) * .062 * math.sqrt(i / 9)), (.042, .036, .042)), g[i % 3] * .8) for i in range(10)] + [(E_((math.sin(i * 1.7) * .07, .095 + .02 * (i % 2), math.cos(i * 1.7) * .07), (.018, .018, .018)), c) for i, c in enumerate((red, yel, wht, red, pink))]; blob('tree', parts, (-.13, -.01, -.13), (.13, .17, .13), .0072, .005, 'paper')
def horse():
    reset(); c = lin('#7a4a28'); blob('horse', [(E_((0, .125, 0), (.09, .046, .038)), c), (lambda p: chain(p, [(.06, .14, 0), (.1, .2, 0), (.115, .23, 0)], [.036, .028, .025]), c), (E_((.142, .222, 0), (.038, .021, .019), az=-.35), c), (lambda p: np.minimum.reduce([cap(p, (x, .1, z), (x * 1.12, .008, z * 1.1), .017, .012) for x, z in ((.058, .02), (.058, -.02), (-.062, .02), (-.062, -.02))]), c), (lambda p: chain(p, [(-.085, .135, 0), (-.115, .11, 0), (-.12, .06, 0)], [.014, .016, .008]), lin('#3a2114')), (lambda p: chain(p, [(.035, .19, 0), (.07, .23, 0), (.1, .258, 0)], [.012, .013, .01]), lin('#3a2114')), (lambda p: np.minimum(cap(p, (.105, .25, .009), (.102, .275, .012), .008, .003), cap(p, (.105, .25, -.009), (.102, .275, -.012), .008, .003)), c)], (-.15, -.015, -.06), (.2, .3, .06), .0062, .01, 'gloss')
J = [counter, island, curtain, blanket, tiger, cats, wicker, lamp, fan, chair, gacha, plants, horse]
if len(sys.argv) > 2:
    import pickle; globals()[sys.argv[1]](); pickle.dump((pk.h, bytes(pk.b)), open(sys.argv[2], 'wb'))
else:
    import subprocess, tempfile, pickle; from concurrent.futures import ThreadPoolExecutor
    d = tempfile.mkdtemp(); run = lambda n: (time.time(), subprocess.run([sys.executable, __file__, n, f'{d}/{n}'], capture_output=True, text=True), time.time()); out = Pack(); names = [j.__name__ for j in J]
    with ThreadPoolExecutor(4) as ex: res = list(ex.map(run, names))
    for n, (a, r, b_) in zip(names, res):
        if r.returncode: print(n, 'FAILED', r.stderr[-900:]); continue
        h, b = pickle.load(open(f'{d}/{n}', 'rb')); o = out.put(np.frombuffer(b, 'u1')); print(n, round(b_ - a, 1), 's', {k: (e['v'], e['t'] // 3) for k, e in h.items()})
        for k, e in h.items():
            for q in 'pnicujw':
                if q in e: e[q] += o
            out.h[k] = e
    out.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'props.bin'))
