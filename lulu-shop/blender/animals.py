"""嚕嚕與八種客人：一體成形的身體、骨架自動權重、布料模擬的圍裙。輸出 ../animals.bin"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import time
HY, HZ = 0.835, 0.02
KINDS = {
 'shiba':   dict(k='shiba',  c=('#d2985a', '#f8eddc', '#a9713f')),
 'calico':  dict(k='cat',    c=('#f3ece2', '#fffaf2', '#3a302c'), patch='#cf8440'),
 'grey':    dict(k='cat',    c=('#8d929c', '#eef0f3', '#5c616b'), stripe=1),
 'white':   dict(k='rabbit', c=('#eee4d8', '#fffdf8', '#e6d8c8')),
 'brown':   dict(k='rabbit', c=('#a87a58', '#f1dfca', '#7c5238')),
 'bear':    dict(k='bear',   c=('#875636', '#e2c29a', '#5e3820')),
 'polar':   dict(k='bear',   c=('#efe7da', '#fffdf8', '#d8ccba')),
 'fox':     dict(k='fox',    c=('#b8602e', '#f6ebdd', '#3a2620')),
 'panda':   dict(k='bear',   c=('#f2ede6', '#fbf8f2', '#2a2729'), panda=1),
}
E = {'shiba': ((.125, .150, -.015), .088, .125, .036), 'fox': ((.13, .150, -.015), .09, .165, .034), 'cat': ((.128, .142, -.01), .082, .115, .032)}

# 嚕嚕的臉：頭、臉頰、口鼻、耳朵、眼睛（位置都從頭的中心算起）
LK = dict(c=('#eda55e', '#fff8ea', '#d08a45'), head=(.22, .194, .186), cheek=((.104, -.062, .056), (.104, .092, .112)), puff=((.146, -.07, .004), (.066, .07, .078)), mz=((0, -.056, .178), (.07, .05, .07)), lip=(.028, -.066, .218),
          ear=((.13, .148, -.012), .084, .122, .036), eye=(.09, .008), er=(.028, .033), nose=(.026, .0185), ny=-.03, brow=(.078, .078, .025, .016), my=-.064, mw=.046, open=1)
KINDS['shiba']['c'] = LK['c']; E['shiba'] = LK['ear']

def build(o):
    k = o['k']; sb = k in ('shiba', 'fox'); lu = LK if k == 'shiba' else None
    def ear(p):
        q = mirror(p) - np.array([0, HY, HZ])
        if k == 'rabbit':
            r = rot(q, (.068, .165, -.01), az=-.16, ax=-.1); d = ell(r, (0, .13, 0), (.045, .165, .03)); return smax(d, -ell(r, (0, .14, .03), (.026, .125, .02)), .012)
        if k == 'bear':
            r = rot(q, (.15, .145, -.02), az=-.5); d = ell(r, (0, .02, 0), (.07, .068, .04)); return smax(d, -ell(r, (0, .022, .04), (.043, .042, .028)), .012)
        (cx, cy, cz), w, h, th = E[k]; r = rot(q, (cx, cy, cz), az=-.22, ay=.28); t = np.clip(r[..., 1] / h, -.5, 1); W = w * (1 - np.clip(t, 0, 1) ** 1.15) + .006
        d = np.maximum((np.sqrt((r[..., 0] / W) ** 2 + (r[..., 2] / (th * (1 - .55 * np.clip(t, 0, 1)))) ** 2) - 1) * np.minimum(W, th) * .8, r[..., 1] - h); d = smax(d, -r[..., 1] - .07, .02)
        ic = np.maximum((np.sqrt((r[..., 0] / (W * .6)) ** 2 + ((r[..., 2] - th * .9) / (th * .75)) ** 2) - 1) * .02, r[..., 1] - h * .78); return smax(d, -ic, .01)
    mz = {'shiba': LK['mz'], 'fox': ((0, -.056, .18), (.06, .048, .115)), 'cat': ((0, -.05, .172), (.066, .044, .052)), 'rabbit': ((0, -.048, .165), (.062, .046, .05)), 'bear': ((0, -.05, .172), (.076, .06, .07))}[k]
    def headf(p):
        q = p - np.array([0, HY, HZ]); a = mirror(q)
        if lu: return smin(smin(smin(smin(ell(q, (0, .005, 0), lu['head']), ell(a, *lu['cheek']), .07), ell(a, *lu['puff']), .05), ell(q, *mz), .05), ell(a, lu['lip'], (.03, .024, .026)), .024)
        d = ell(q, (0, .005, 0), (.218, .192, .186)); d = smin(d, ell(a, (.108, -.06, .055), (.112, .098, .118)), .07)
        if sb: d = smin(d, ell(a, (.165, -.075, .0), (.075, .08, .085)), .05)       # 蓬蓬的臉頰毛
        d = smin(d, ell(q, *mz), .05); d = smin(d, ell(a, (.026, -.058, .2 if not sb else .235), (.034, .028, .03)), .022)   # 嘴邊的兩塊肉
        d = smin(d, ell(a, (.075, .075, .15), (.045, .026, .03)), .035)               # 眉骨
        return d
    fat = 1.13 if k == 'bear' else 1.0
    def bodyf(p):
        q = p.copy(); a = mirror(p); d = ell(q, (0, .335, -.005), (.158 * fat, .165, .142 * fat)); d = smin(d, ell(q, (0, .355, .035), (.135 * fat, .13, .125 * fat)), .06); d = smin(d, ell(q, (0, .53, .0), (.118 * fat, .115, .105 * fat)), .1); d = smin(d, cap(q, (0, .58, 0), (0, .70, .01), .098, .1), .07)
        arm = chain(a, [(.11 * fat, .575, 0), (.182 * fat, .475, .015), (.218 * fat, .365, .05)], [.05, .046, .043], .03); arm = smin(arm, ell(a, (.222 * fat, .345, .057), (.05, .047, .054)), .025)
        for t in (-.022, 0, .022): arm = smin(arm, ell(a, (.222 * fat + t, .318, .078), (.0165, .02, .022)), .009)
        d = smin(d, arm, .03); leg = chain(a, [(.082 * fat, .27, 0), (.09 * fat, .15, .005), (.092 * fat, .075, .002)], [.078, .066, .056], .04); leg = smin(leg, ell(a, (.093 * fat, .043, .032), (.06, .044, .08)), .03)
        for t in (-.027, 0, .027): leg = smin(leg, ell(a, (.093 * fat + t, .03, .098), (.02, .027, .026)), .011)
        return smin(d, leg, .035)
    if k == 'shiba': T_ = [(0, .27, -.12), (0, .295, -.185), (0, .365, -.23), (0, .445, -.215), (0, .475, -.155), (0, .435, -.118), (0, .395, -.14)]; TR = [.034, .05, .06, .064, .058, .046, .03]
    elif k == 'fox': T_ = [(0, .3, -.12), (0, .27, -.2), (0, .3, -.3), (0, .39, -.36), (0, .5, -.37)]; TR = [.03, .055, .08, .075, .02]
    elif k == 'cat': T_ = [(0, .29, -.12), (0, .28, -.2), (0, .33, -.27), (0, .43, -.285), (0, .53, -.26)]; TR = [.028, .028, .028, .028, .026]
    else: T_ = [(0, .3, -.13), (0, .315, -.165)]; TR = [.05, .05]
    tailf = lambda p: chain(p, T_, TR, .02)
    def innerf(p):   # 耳朵內側
        q = mirror(p) - np.array([0, HY, HZ])
        if k == 'rabbit': r = rot(q, (.068, .165, -.01), az=-.16, ax=-.1); return np.where(r[..., 2] > .0, ell(r, (0, .13, .0), (.027, .135, .06)), 1)
        if k == 'bear': r = rot(q, (.15, .145, -.02), az=-.5); return np.where(r[..., 2] > .0, ell(r, (0, .02, 0), (.043, .043, .08)), 1)
        (cx, cy, cz), w, h, th = E[k]; r = rot(q, (cx, cy, cz), az=-.22, ay=.28); t = np.clip(r[..., 1] / h, 0, 1); return np.where(r[..., 2] > .0, np.maximum(np.abs(r[..., 0]) - w * (1 - t ** 1.15) * .56, r[..., 1] - h * .74), 1)
    f = lambda p: smin(smin(smin(headf(p), bodyf(p), .045), ear(p), .03), tailf(p), .025)
    hi = 1.36 if k == 'rabbit' else 1.18; pts, F = grid(f, (-.36, -.03, -.47 if k in ('fox', 'cat') else -.33), (.36, hi, .37), .0145 if lu else .019); ob = smooth(obj(o['name'], pts, F), 2, .4); P, N, tri, _ = read(ob)
    # 顏色
    base, light, dark = map(lin, o['c']); q = P - np.array([0, HY, HZ]); a = mirror(q); C = np.tile(base, (len(P), 1)); y, z = P[:, 1], P[:, 2]; hd = ss(.66, .70, y) if k != 'x' else 0
    ih = headf(P) < .02; ea = ear(P) < .012
    if lu:       # 白色的臉頰和口鼻、兩顆豆豆眉、淡淡的腮紅
        bx_, by_, bw, bh = lu['brow']; ex, ey = lu['eye']; (cx, cy, cz), (rx, ry, rz) = lu['cheek']
        t = np.maximum.reduce([ss(.012, -.012, ell(q, (0, mz[0][1] - .012, .19), (mz[1][0] * 1.3, mz[1][1] * 1.32, .12))), ss(.012, -.012, ell(rot(a, (cx + .012, cy - .02, cz + .03), az=.25), (0, 0, 0), (rx * .92, ry * .92, rz * 1.1))), ss(.005, -.005, ell(rot(a, (bx_, by_, .165), az=-.3), (0, 0, 0), (bw, bh, .07))), ss(-.075, -.105, q[:, 1]) * ss(.0, .06, z)])
        C = mix(C, light, t * (y > .6)); C = mix(C, lin('#f79d8c'), ss(1.25, .1, np.hypot((a[:, 0] - ex - .052) / .036, (q[:, 1] - ey + .058) / .024)) * (z > .05) * .4)
    elif sb:
        t = np.maximum.reduce([ss(.03, -.02, ell(q, (0, -.062, .19), (.088, .066, .11))), ss(.03, -.025, ell(a, (.125, -.1, .07), (.085, .08, .12))), ss(.012, -.004, ell(a, (.078, .088, .165), (.034, .019, .06))), ss(-.13, -.18, q[:, 1]) * ss(-.02, .06, z)]); C = mix(C, light, t * (y > .6)); br = ss(.02, -.02, ell(q, (0, .02, .2), (.03, .09, .1))) * .25; C = mix(C, dark, br * (t < .5))
    elif not o.get('panda'): t = np.maximum(ss(.02, -.025, ell(q, mz[0], np.array(mz[1]) * 1.12)), ss(-.12, -.17, q[:, 1]) * ss(0, .06, z)); C = mix(C, light, t * (y > .6))
    if o.get('patch'):
        for c0, r0, cc in (((-.13, .1, .05), (.13, .13, .17), dark), ((.15, .13, -.03), (.12, .13, .17), lin(o['patch']))): C = mix(C, cc, ss(.015, -.015, ell(q, c0, r0)))
        for c0, r0, cc in (((.1, .4, -.1), (.1, .11, .1), dark), ((-.1, .28, -.1), (.1, .1, .1), lin(o['patch']))): C = mix(C, cc, ss(.02, -.01, ell(P, c0, r0)))
    if o.get('stripe'):
        st = ss(.35, .8, np.sin(P[:, 1] * 75 + np.abs(P[:, 0]) * 14)) * ss(.02, -.05, z) * .75; C = mix(C, dark, st); fr = ss(.55, .9, np.cos(q[:, 0] * 95)) * ss(.08, .11, q[:, 1]) * ss(.0, .06, q[:, 2]) * (np.abs(q[:, 0]) < .08) * .8; C = mix(C, dark, fr)
    belly = ss(.03, .1, z - np.abs(P[:, 0]) * .45) * ss(.66, .58, y) * ss(.17, .24, y) * (0 if o.get('panda') else 1); C = mix(C, light, belly)
    am = np.abs(P[:, 0]); paw = np.maximum(ss(.40, .345, y) * ss(.17, .185, am) * ss(.27, .3, y), ss(.13, .07, y)); C = mix(C, light if not o.get('panda') else dark, paw * (0.95 if sb or o.get('panda') else .55))
    if k == 'fox': C = mix(C, dark, np.maximum(paw * .95, 0)); C = mix(C, light, ss(.42, .47, y) * ss(-.28, -.31, z)); C = mix(C, dark, ea * ss(.23, .28, q[:, 1]) * .9)
    if k == 'shiba': tc = np.linalg.norm(P[:, 1:] - np.array([.385, -.17]), axis=1); C = mix(C, light, ss(-.10, -.115, z) * ss(.31, .33, y) * ss(.075, .035, tc))
    if o.get('panda'):
        C = mix(C, dark, np.maximum.reduce([ss(.02, -.012, ell(rot(a, (.09, .02, .165), az=.5), (0, 0, 0), (.05, .062, .07))), ss(.03, .015, ear(P)) * ss(.12, .15, q[:, 1]), ss(.60, .56, y) * ss(.44, .49, y), ss(.5, .56, y) * 0 + ss(.12, .15, am) * ss(.3, .33, y) * ss(.62, .58, y), ss(.22, .17, y)]))
    inner = ss(.008, -.006, innerf(P)) * ss(.12, .16, q[:, 1]) * (ear(P) < .02); C = mix(C, lin('#eab2a4') if not sb else mix(light, lin('#e9b7a6'), np.array(.35)), inner * (.75 if not o.get('panda') else .0))
    def zat(x, yy):
        z0 = np.full(1, .45)
        for _ in range(60): d = f(np.array([[x, yy + HY, z0[0] + HZ]])); z0 -= np.maximum(d * .8, .0004) if d > 0 else 0
        return float(z0[0])
    EX, EY = lu['eye'] if lu else (.088, .028); EZ = zat(EX, EY)
    # 毛的長度（存在 alpha）：臉中間短、臉頰和尾巴長
    L = np.full(len(P), .62); L = np.where(ih, .55, L); L = np.maximum(L, 1.0 * ss(.0, .05, headf(P) * -1 + .03) * ss(.12, .2, a[:, 0]) * ss(.02, -.05, q[:, 1]) if sb else 0); L = np.where(tailf(P) < .01, 1.0 if k != 'cat' else .6, L)
    fz = ss(.02, -.02, ell(q, (0, -.05, .21), (.05, .045, .08))); L = L * (1 - .75 * fz); 
    for s in (-1, 1): L = L * (1 - .92 * ss(.034, .014, np.linalg.norm(q - np.array([s * EX, EY, EZ]), axis=1) - .02))
    if lu:
        rr_ = np.hypot((a[:, 0] - EX) / (lu['er'][0] + .008), (q[:, 1] - EY) / (lu['er'][1] + .008)); L = np.where(ih & (z > .06), L * (1 - .55 * ss(.17, .08, a[:, 0])), L); L = L * (1 - .93 * ss(1.35, .85, rr_) * (z > .06))
        L = L * (1 - .85 * ss(1.5, .8, np.hypot(q[:, 0] / (lu['mw'] + .012), (q[:, 1] - lu['my'] + .012) / .036)) * (z > .1))
    L = np.where(ea, .4, L); L = L * (1 - .6 * ss(.35, .3, y) * ss(.2, .21, am)); L = np.clip(L, .06, 1)
    # 骨架
    arm_ = bpy.data.armatures.new('a'); ao = bpy.data.objects.new('a', arm_); bpy.context.scene.collection.objects.link(ao); active(ao); bpy.ops.object.mode_set(mode='EDIT'); fx = fat
    BN = [('hips', None, (0, .28, 0), (0, .38, 0)), ('chest', 'hips', (0, .44, 0), (0, .58, 0)), ('head', 'chest', (0, .665, .005), (0, 1.0, .02)),
          ('armL', 'chest', (.12 * fx, .57, 0), (.182 * fx, .475, .015)), ('foreL', 'armL', (.182 * fx, .475, .015), (.225 * fx, .33, .06)), ('armR', 'chest', (-.12 * fx, .57, 0), (-.182 * fx, .475, .015)), ('foreR', 'armR', (-.182 * fx, .475, .015), (-.225 * fx, .33, .06)),
          ('legL', 'hips', (.085 * fx, .235, 0), (.092 * fx, .08, 0)), ('footL', 'legL', (.092 * fx, .075, 0), (.093 * fx, .035, .09)), ('legR', 'hips', (-.085 * fx, .235, 0), (-.092 * fx, .08, 0)), ('footR', 'legR', (-.092 * fx, .075, 0), (-.093 * fx, .035, .09)),
          ('tail1', 'hips', T_[0], T_[1]), ('tail2', 'tail1', T_[1], T_[-1] if k != 'shiba' else T_[4]), ('earL', 'head', (.12, HY + .13, 0), (.15 if k != 'rabbit' else .1, HY + (.42 if k == 'rabbit' else .26), -.02)), ('earR', 'head', (-.12, HY + .13, 0), (-.15 if k != 'rabbit' else -.1, HY + (.42 if k == 'rabbit' else .26), -.02))]
    for n, par, h, t in BN:
        b = arm_.edit_bones.new(n); b.head = B(np.array([h]))[0]; b.tail = B(np.array([t]))[0]; b.parent = arm_.edit_bones[par] if par else None
    bpy.ops.object.mode_set(mode='OBJECT'); active(ob); ao.select_set(True); bpy.context.view_layer.objects.active = ao; bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    names = [b[0] for b in BN]; W = np.zeros((len(P), len(names)))
    for v in ob.data.vertices:
        for g in v.groups: W[v.index, names.index(ob.vertex_groups[g.group].name)] = g.weight
    # 頭要硬一點：臉不要跟著身體變形
    hw = ss(.665, .735, y) * (tailf(P) > .02); W *= (1 - hw)[:, None]; ei = [names.index('earL'), names.index('earR')]; W[:, names.index('head')] += hw
    for s, i in ((1, ei[0]), (-1, ei[1])): e = ss(.15, .24, q[:, 1]) * ea * (P[:, 0] * s > 0) * .85; W *= (1 - e)[:, None]; W[:, i] += e
    ti = [names.index('tail1'), names.index('tail2')]; tw = ss(.012, -.004, tailf(P)) * ss(-.12, -.16, z); far = ss(.0, .5, np.linalg.norm(P - np.array(T_[1]), axis=1) / .14) if len(T_) > 2 else np.zeros(len(P)); W *= (1 - tw)[:, None]; W[:, ti[0]] += tw * (1 - far); W[:, ti[1]] += tw * far
    W /= np.maximum(W.sum(1, keepdims=True), 1e-6)
    def top4(W): J = np.argsort(-W, axis=1)[:, :4]; w = np.take_along_axis(W, J, 1); w /= np.maximum(w.sum(1, keepdims=True), 1e-9); return J, w
    J, w4 = top4(W); pk_.mesh(o['name'], P, N, tri, np.c_[C, L], j=J, w=w4, bones=[[n, par, [round(float(x), 4) for x in h]] for n, par, h, t in BN], kind=k)
    print(o['name'], len(P), 'verts', len(tri), 'tris')
    # 臉：沿著頭的表面放
    face = dict(ez=round(EZ, 4), nz=round(zat(0, lu['ny'] if lu else mz[0][1] + .03), 4)); face.update(dict(eye=[EX, EY, *lu['er']], nose=[lu['ny'], *lu['nose']], laugh=lu['open']) if lu else {}); parts = {}
    ln = lambda pts: [(x, yy + HY, zat(x, yy) + HZ + .011) for x, yy in pts]; my = lu['my'] if lu else mz[0][1] - .008; mw = lu['mw'] if lu else .05; ms = mw / .05
    smile = [ln([(s * t * mw, my - (np.sin(t * np.pi) * .017 - t * .012) * ms) for t in np.linspace(0, 1, 9)]) for s in (-1, 1)]; sad = [ln([(t * .036, my - .014 - t * t * .012) for t in np.linspace(-1, 1, 11)])]; brow = [ln([(s * EX + t * .02 * s, EY + .064 - t * .010) for t in np.linspace(-1, 1, 5)]) for s in (-1, 1)]
    ink = lin('#2e1a14')
    for nm, pa, r in (('smile', smile, .0036), ('sad', sad, .0036), ('brow', brow, .0048)):
        c = curve(nm, pa, r, 2); p_, n_, t_, _ = read(c); pk_.mesh(o['name'] + '.' + nm, p_, n_, t_, np.tile(ink, (len(p_), 1)))
    arc = [[(s * .088 + np.cos(t) * .026, HY + .022 + np.sin(t) * .02, face['ez'] + HZ + .009 - (s * .088 + np.cos(t) * .026) ** 2 * 1.1 + .0085) for t in np.linspace(.15, np.pi - .15, 9)] for s in (-1, 1)]; arc = [ln([(s * EX + np.cos(t) * lu['er'][0] * .92, EY - .012 + np.sin(t) * .026) for t in np.linspace(.1, np.pi - .1, 9)]) for s in (-1, 1)] if lu else arc; c = curve('joy', arc, .0052, 3); p_, n_, t_, _ = read(c); pk_.mesh(o['name'] + '.joy', p_, n_, t_, np.tile(ink, (len(p_), 1)))
    # 張嘴笑：凹進去的嘴巴和舌頭
    if lu:       # 嚕嚕：咧嘴笑，舌頭軟軟地垂出來
        w_, h_ = max(mw * .85, .031), max(mw * .85, .031) * .98; zc = HZ + zat(0, my - h_ * .4); top = HY + my - .001; bend = lambda p: np.stack([p[..., 0], p[..., 1], p[..., 2] + p[..., 0] ** 2 * 5], -1)
        inn = lambda p: smax(ell(bend(p), (0, top, zc + .002), (w_, h_, .012)), p[..., 1] - top + .003 - np.abs(p[..., 0]) * .12, .006)
        ton = lambda p: smax(ell(p, (0, top - h_ * .82, zc + .008), (w_ * .52, h_ * .56, .012)), -ell(p, (0, top - h_ * .8, zc + .021), (.0022, h_ * .4, .004)), .003)
        ps, ns, ts, cs = [], [], [], []; n0 = 0
        for g_, cc in ((inn, '#7a2430'), (ton, '#f58f95')):
            a_, b_ = grid(g_, (-.07, top - .09, zc - .03), (.07, top + .02, zc + .04), .0034); p_, n_, t_, _ = read(smooth(obj('m', a_, b_), 2)); ps.append(p_); ns.append(n_); ts.append(t_ + n0); cs.append(np.tile(lin(cc), (len(p_), 1))); n0 += len(p_)
        pk_.mesh(o['name'] + '.open', *map(np.concatenate, (ps, ns, ts, cs))); pk_.h[o['name']].update(face); return ob, ao, W, names, P, lambda p: smin(headf(p), bodyf(p), .045), fat
    mo = lambda p: smax(ell(p, (0, HY + my - .02, HZ + zat(0, my - .02) - .004), (.031, .024, .016)), p[..., 1] - (HY + my - .006), .006); a_, b_ = grid(mo, (-.05, HY + my - .06, HZ + .1), (.05, HY + my + .02, HZ + .34), .0042); m_ = smooth(obj('m', a_, b_), 1); p_, n_, t_, _ = read(m_); tg = ss(HY + my - .022, HY + my - .03, p_[:, 1]); pk_.mesh(o['name'] + '.open', p_, n_, t_, mix(np.tile(lin('#6b1f1c'), (len(p_), 1)), lin('#ee8b84'), tg))
    pk_.h[o['name']].update(face); return ob, ao, W, names, P, lambda p: smin(headf(p), bodyf(p), .045), fat

def cloth(ob, f, rows):  # rows: (y, 半角, 離身體多遠, 寬度倍率)
    pass

def apron(ob, W, names, P, f):
    """圍裙：先貼著身體放，裙襬多留一點布，再讓它垂下來"""
    nu, nv = 40, 44; ys = np.linspace(.605, .165, nv); pts = np.zeros((nv, nu, 3)); body = lambda p: f(p)
    def rad(a, y):
        r = .34
        for _ in range(60):
            d = body(np.array([[np.sin(a) * r, y, np.cos(a) * r]]))[0]
            if d < .0005: break
            r -= max(d * .7, .0008)
        return r
    for j, y in enumerate(ys):
        hw = np.interp(-y, [-.605, -.50, -.455, -.42, -.165], [.62, .72, 1.18, 1.5, 1.62]); yy = max(y, .30); base = np.array([rad(a, yy) if abs(a) < 1.7 else .15 for a in np.linspace(-hw, hw, nu)]); arms = .165 if y > .3 else .17; base = np.minimum(base, arms + .012); fl = max(0, .40 - y)
        for i, a in enumerate(np.linspace(-hw, hw, nu)): r = base[i] + .020 + fl * .20 + fl * .10 * np.sin(a * 9 + .6) + fl * .035 * np.sin(a * 17); pts[j, i] = (np.sin(a) * r, y, np.cos(a) * r)
    F = [[j * nu + i, (j + 1) * nu + i, (j + 1) * nu + i + 1, j * nu + i + 1] for j in range(nv - 1) for i in range(nu - 1)]; uv = np.array([[i / (nu - 1), 1 - j / (nv - 1)] for j in range(nv) for i in range(nu)]); ap = obj('apron', pts.reshape(-1, 3), F, uv)
    # 碰撞體：身體（不含手臂），免得布卡在手上
    bf = lambda p: smin(smin(ell(p, (0, .335, -.005), (.158, .165, .142)), ell(p, (0, .355, .035), (.135, .13, .125)), .06), smin(ell(p, (0, .53, 0), (.118, .115, .105)), chain(mirror(p), [(.082, .27, 0), (.09, .15, .005), (.092, .05, .012)], [.078, .066, .06], .04), .02), .06); cp, cF = grid(bf, (-.22, -.02, -.2), (.22, .7, .22), .016); co = obj('col', cp, cF); active(co); bpy.ops.object.modifier_add(type='COLLISION'); co.collision.thickness_outer = .012; co.collision.cloth_friction = 12
    vg = ap.vertex_groups.new(name='pin')
    for j in range(nv):
        for i in range(nu):
            y = ys[j]; w = 1.0 if j < 2 else (1.0 if abs(y - .43) < .008 else (.35 if y > .43 else 0)); 
            if w: vg.add([j * nu + i], w, 'REPLACE')
    active(ap); bpy.ops.object.modifier_add(type='CLOTH'); m = ap.modifiers[-1]; s = m.settings; s.quality = 10; s.mass = .25; s.tension_stiffness = 18; s.compression_stiffness = 18; s.shear_stiffness = 6; s.bending_stiffness = .35; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1; s.time_scale = .8; m.collision_settings.distance_min = .006; m.collision_settings.use_self_collision = False; m.point_cache.frame_end = 40
    sc = bpy.context.scene; sc.frame_end = 40
    for fr in range(1, 41): sc.frame_set(fr); bpy.context.view_layer.update()
    apply_all(ap); sub = ap.modifiers.new('s', 'SUBSURF'); sub.levels = 1; so = ap.modifiers.new('t', 'SOLIDIFY'); so.thickness = .006; so.offset = 1; apply_all(ap); p_, n_, t_, uv_ = read(ap)
    # 權重從身體借，但不跟手臂走
    W2 = W.copy()
    for n in ('armL', 'armR', 'foreL', 'foreR'): i = names.index(n); W2[:, names.index('chest')] += W2[:, i]; W2[:, i] = 0
    def near(p_):
        out = np.zeros((len(p_), W.shape[1]))
        for i0 in range(0, len(p_), 512): d = ((p_[i0:i0 + 512, None] - P[None]) ** 2).sum(-1); ix = np.argpartition(d, 8, axis=1)[:, :8]; w = 1 / (np.take_along_axis(d, ix, 1) + 1e-5); w /= w.sum(1, keepdims=True); out[i0:i0 + 512] = (W2[ix] * w[..., None]).sum(1)
        k = ss(.36, .2, p_[:, 1]) * .55; out *= (1 - k)[:, None]; out[:, names.index('hips')] += k; return out
    def put(nm, o, c, **kw):
        p, n, t, u = read(o); w = near(p); J = np.argsort(-w, axis=1)[:, :4]; w4 = np.take_along_axis(w, J, 1); w4 /= w4.sum(1, keepdims=True); pk_.mesh(nm, p, n, t, np.tile(c, (len(p), 1)), uv=u if kw.get('uv') else None, j=J, w=w4)
    put('apron', ap, lin('#ffffff'), uv=True); print('apron', len(p_))
    # 頸帶、腰帶、背後蝴蝶結
    st = lin('#a88f66'); by = -.156
    ne = curve('neck', [[(-.062, .57, .136), (-.07, .6, .131), (-.098, .632, .085), (-.112, .652, .02), (-.1, .655, -.05), (-.05, .648, -.098), (0, .645, -.108), (.05, .648, -.098), (.1, .655, -.05), (.112, .652, .02), (.098, .632, .085), (.07, .6, .131), (.062, .57, .136)]], .0105, 3)
    wa = curve('waist', [[(np.sin(a) * (rad(a, .43) if abs(abs(a) - np.pi) < 1.2 else .176) + np.sin(a) * .013, .43, np.cos(a) * (rad(a, .43) if abs(abs(a) - np.pi) < 1.2 else .17) + np.cos(a) * .013) for a in np.linspace(1.42, 2 * np.pi - 1.42, 17)]], .0095, 3)
    bx = .07; by = -.142
    bow = curve('bow', [[(x + bx, y, z) for x, y, z in pa] for pa in [[(0, .43, by), (.03, .455, by - .02), (.07, .462, by - .022), (.082, .437, by - .02), (.045, .425, by - .022), (0, .43, by - .012)], [(0, .43, by), (-.03, .455, by - .02), (-.07, .462, by - .022), (-.082, .437, by - .02), (-.045, .425, by - .022), (0, .43, by - .012)], [(0, .43, by - .01), (.018, .385, by - .02), (.035, .33, by - .016)], [(0, .43, by - .01), (-.022, .39, by - .02), (-.03, .345, by - .014)]]], .0085, 3)
    for n, c in (('neck', ne), ('waist', wa), ('bow', bow)): put('apron.' + n, c, st)

HERE = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 2:      # 子程序：做一種動物，存成暫存檔
    import pickle; pk_ = Pack(); n = sys.argv[1]; reset(); r = build(dict(KINDS[n], name=n))
    if n == 'shiba': apron(r[0], r[2], r[3], r[4], r[5])
    pickle.dump((pk_.h, bytes(pk_.b)), open(sys.argv[2], 'wb'))
else:                      # 主程序：四個一起跑，再合併
    import subprocess, tempfile, pickle; from concurrent.futures import ThreadPoolExecutor
    d = tempfile.mkdtemp(); run = lambda n: subprocess.run([sys.executable, __file__, n, f'{d}/{n}'], capture_output=True, text=True)
    out = Pack(); names = sys.argv[1:] or list(KINDS); BIN = os.path.join(HERE, '..', 'animals.bin')
    if sys.argv[1:]:       # 只重做指定的動物，其他的從舊檔原封不動搬過來
        b = open(BIN, 'rb').read(); n, = struct.unpack('<I', b[:4]); old = json.loads(b[4:4 + n]); b = b[4 + n:]
        for k, e in old.items():
            if k.split('.')[0] in names or (k.split('.')[0] == 'apron' and 'shiba' in names): continue
            for a, z in dict(p=6 * e['v'], n=3 * e['v'], i=e['t'] * (2 if e['v'] < 65536 else 4), c=4 * e['v'], u=4 * e['v'], j=4 * e['v'], w=4 * e['v']).items():
                if a in e: e[a] = out.put(np.frombuffer(b[e[a]:e[a] + z], 'u1'))
            out.h[k] = e
    with ThreadPoolExecutor(4) as ex: res = list(ex.map(run, names))
    for n, r in zip(names, res):
        if r.returncode: print(n, r.stderr[-1500:]); continue
        h, b = pickle.load(open(f'{d}/{n}', 'rb')); o = out.put(np.frombuffer(b, 'u1'))
        for k, e in h.items():
            for a in 'pnicujw':
                if a in e: e[a] += o
            out.h[k] = e
    out.save(BIN)
