"""python bake-hall.py <資料夾> <取樣數> [1,2,…,6,s]。算新賣場六種大小和貨架的光，每一組存成 <資料夾>/<組>.npz；全部都有了就輸出 ../light3.bin。
跟 bake.py 一樣：每個頂點 6 個位元組（白天 RGB、晚上 RGB，存 sqrt(亮度/3)），每種大小後面接角色用的光格點。"""
import bpy, json, sys, os, time, numpy as np, math
D, SPP = sys.argv[1], int(sys.argv[2]); HERE = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(f'{D}/hall.json')); KEYS = sys.argv[3].split(',') if len(sys.argv) > 3 else [*'123456', 's']; HX, LW, RD, HD, RH, DW = (J[k] for k in ('hx', 'lw', 'rd', 'hd', 'rh', 'dw')); pr = J['probe']
B = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1); AVG = dict(tile=.93, wall=.88, wood=.8, cloth=.62, paper=.8, gloss=.8, metal=.8, print=.62); DAY, NIGHT = (1, .93, .82), (1, .84, .62)
def load(k): f = lambda c, t: np.fromfile(f'{D}/{k}{c}.bin', t).reshape(-1, 3); return f('p', '<f4'), f('n', '<f4'), f('c', '<f4'), f('x', '<u4').astype(int), J['cfg'][k]['order']
def bake_cfg(key):
    big = '6' if key == 's' else key; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.max_bounces = 7; cy.diffuse_bounces = 6; cy.caustics_reflective = cy.caustics_refractive = False; cy.use_adaptive_sampling = False; cy.sample_clamp_indirect = 6
    mat = bpy.data.materials.new('m'); mat.use_nodes = True; nt = mat.node_tree; bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Roughness'].default_value = 1; bs.inputs['Specular IOR Level'].default_value = 0; at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'Alb'; nt.links.new(at.outputs['Color'], bs.inputs['Base Color'])
    def mesh(name, p, x, c, n=None):
        me = bpy.data.meshes.new(name); me.vertices.add(len(p)); me.vertices.foreach_set('co', B(p).astype('f4').ravel()); me.loops.add(len(x) * 3); me.loops.foreach_set('vertex_index', x.ravel().astype('i4')); me.polygons.add(len(x)); me.polygons.foreach_set('loop_start', np.arange(len(x), dtype='i4') * 3); me.update(calc_edges=True)
        if n is not None: me.polygons.foreach_set('use_smooth', np.ones(len(x), bool)); me.normals_split_custom_set_from_vertices(B(n).tolist())
        a = me.color_attributes.new('Alb', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f4').ravel()); b = me.color_attributes.new('Bake', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = b; me.materials.append(mat); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
    def alb(C, order):
        a = np.zeros_like(C); v = 0
        for n, c, _ in order: a[v:v + c] = np.clip(C[v:v + c] * AVG[n.split('/')[-1]], 0, .9); v += c
        return a
    def box(x0, x1, y0, y1, z0, z1, col): q = np.array([[x, y, z] for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], float); f = np.array([[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]]); return mesh('b', q, f, np.tile(col, (8, 1)))
    P, N, C, X, O = load(big); hall = mesh('hall', P, X, alb(C, O), N); objs = [hall]
    if key == 's': P, N, C, X, O = load('s'); objs = [mesh('shelf', P, X, alb(C, O), N)]
    cfg = J['cfg'][big]; n = int(big); X1 = HX + min(3, n) * LW
    # 本店那一側（從門洞看過去是暖暖暗暗的）、地面、屋頂
    dk = (.34, .26, .19); box(-.2, 6.1, -.05, RH + .1, -.1, RD + .1, dk); box(6.05, 6.48, -.02, RH + .1, -.1, DW['a'] - .05, dk); box(6.05, 6.48, -.02, RH + .1, DW['b'] + .05, RD + .1, dk); box(6.05, 6.48, DW['h'] + .06, RH + .1, DW['a'] - .06, DW['b'] + .06, dk); box(-20, 40, -.2, -.1, -20, 40, (.18, .3, .26))
    for l in cfg['lots']: box(l['x0'] - .02, l['x1'] + .12, RH + .055, RH + .12, l['z0'] - .12, l['z1'] + .12, (.4, .4, .4))
    if key != 's':
        PP, PX, PN = [], [], []; e = .012
        for y in (.4, .85):
            for j in range(pr['nz']):
                for i in range(pr['nx']):
                    c = np.array([pr['x0'] + i * pr['s'], y, pr['z0'] + j * pr['s']])
                    for f in range(6):
                        a, s = f // 2, 1 - 2 * (f % 2); m = np.zeros(3); m[a] = s; u = np.roll(np.array([1., 0, 0]), a + 1); w = np.cross(m, u); o = len(PP); PP += [c + m * e + (u * p + w * q) * e * .5 for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; PN += [m] * 4; PX += [[o, o + 1, o + 2], [o, o + 2, o + 3]]
        prb = mesh('probe', np.array(PP), np.array(PX), np.full((len(PP), 3), .5), np.array(PN)); prb.visible_shadow = prb.visible_diffuse = False; objs.append(prb)
    from mathutils import Vector
    def light(kind, loc, colr, dirv=None, size=None, size_y=None, **kw):
        l = bpy.data.lights.new('l', kind); l.energy = 1; l.color = colr
        if kind == 'AREA': l.shape = 'RECTANGLE'; l.size = size; l.size_y = size_y or size
        for k, v in kw.items(): setattr(l, k, v)
        o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = B(np.array([loc], float))[0]
        if dirv is not None: o.rotation_euler = Vector(B(np.array([dirv], float))[0]).to_track_quat('-Z', 'Y').to_euler()
        return o
    lamps = [light('AREA', (x, 2.176, z), DAY, (0, -1, 0), .3) for x, z in cfg['lamps']]; up = [light('POINT', (x, 2.62, z), DAY, shadow_soft_size=.1) for x, z in cfg['lamps']]; door = light('AREA', (6.13, 1.1, (DW['a'] + DW['b']) / 2), (1, .8, .56), (1, 0, 0), .9, 2.0); sun = light('SUN', (0, 5, 0), (1, .86, .67), (.8, -8.4, 12), angle=.02)
    for i in range(min(3, n)): p_ = light('AREA', (HX + LW * i + 2.5, 1.28, -.14), (1, 1, 1), (0, 0, 1), 4.6, 1.8); p_.data.cycles.is_portal = True
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; bg = next(q for q in wd.node_tree.nodes if q.type == 'BACKGROUND')
    def setup(sky, lp, u, dr, su, c):
        bg.inputs[0].default_value = (*sky[0], 1); bg.inputs[1].default_value = sky[1]
        for l, e in [(o, lp) for o in lamps] + [(o, u) for o in up] + [(door, dr), (sun, su)]: l.data.energy = e; l.hide_render = e == 0
        for o in lamps + up: o.data.color = c
    bk = sc.render.bake; bk.target = 'VERTEX_COLORS'; bk.use_pass_color = False; t0 = time.time()
    def bake(direct, spp):
        cy.samples = spp; bk.use_pass_direct = direct; bk.use_pass_indirect = True; out = []
        for o in list(bpy.context.selected_objects): o.select_set(False)
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.bake(type='DIFFUSE')
        for o in objs: a = np.empty(len(o.data.vertices) * 4, 'f4'); o.data.color_attributes['Bake'].data.foreach_get('color', a); out.append(a.reshape(-1, 4)[:, :3].copy())
        return out
    setup(((.80, .90, 1), 1.5), 9, 1.4, 2, 0, DAY); a = bake(True, SPP); setup(((0, 0, 0), 0), 0, 0, 0, 1.6 * math.pi, DAY); s = bake(False, max(16, SPP // 2)); setup(((.24, .32, .62), .2), 13, 2.0, 5, 0, NIGHT); ng = bake(True, SPP)
    E = np.vstack([X[:, [0, 1]], X[:, [1, 2]], X[:, [2, 0]]]); E = np.unique(np.sort(E, 1), axis=0); ok = ((N[E[:, 0]] * N[E[:, 1]]).sum(1) > .8) & (np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1) < .32); E = E[ok]
    def soft(v):
        s = v * 2; w = np.full(len(v), 2.)
        for a, b in ((0, 1), (1, 0)): np.add.at(s, E[:, a], v[E[:, b]]); np.add.at(w, E[:, a], 1)
        return s / w[:, None]
    r = dict(d=soft(a[0] + s[0]), n=soft(ng[0]))
    if key != 's':
        q = lambda v: v.reshape(2, -1, 6, 4, 3).mean(3).mean(0); dp, np_ = q(a[1] + s[1]), q(ng[1]); nx, nz = pr['nx'], pr['nz']; good = np.zeros(nx * nz, bool)
        for k in range(nx * nz):
            x, z = pr['x0'] + k % nx * pr['s'], pr['z0'] + k // nx * pr['s']; good[k] = any(l['x0'] < x < l['x1'] and l['z0'] <= z < l['z1'] for l in cfg['lots']) and not any(b['x0'] - .04 < x < b['x1'] + .04 and b['z0'] - .04 < z < b['z1'] + .04 for b in cfg['solid'])
        while not good.all():
            g2 = good.copy()
            for k in np.where(~good)[0]:
                nb = [k + d for d, c in ((-1, k % nx > 0), (1, k % nx < nx - 1), (-nx, k >= nx), (nx, k < nx * (nz - 1))) if c and good[k + d]]
                if nb: dp[k] = dp[nb].mean(0); np_[k] = np_[nb].mean(0); g2[k] = True
            good = g2
        r.update(dp=dp, np=np_)
    np.savez(f'{D}/{key}.npz', **r); v = 0; print(key, len(P), 'verts', round(time.time() - t0), 's', flush=True)
    for m, c, _ in O:
        if m in ('hi0/tile', 'hb0/wall', 'hr0/wall', 'hr2/wall', 'hf0/wall', 'hc0/wood', 'hb0/print', '0/print', '1/wood', '9/wood'): print('  ', m, 'D', r['d'][v:v + c].mean(0).round(2), 'N', r['n'][v:v + c].mean(0).round(2), flush=True)
        v += c
    if key != 's': print('   probe D', r['dp'].reshape(-1, 3).mean(0).round(2), 'N', r['np'].reshape(-1, 3).mean(0).round(2), flush=True)
for k in KEYS: k and bake_cfg(k)
if all(os.path.exists(f'{D}/{k}.npz') for k in [*'123456', 's']):
    K = .56     # 新賣場牆和地板都是淺色的，整體壓暗一點才不會白成一片
    enc = lambda v, k=1: np.round(np.sqrt(np.clip(v * K * k, 0, 3) / 3) * 255).astype('u1'); H, body, o, seen = {}, [], 0, {}
    for k in [*'123456', 's']:
        r = np.load(f'{D}/{k}.npz'); H[k] = {}; v = 0; al = np.concatenate([enc(r['d']), enc(r['n'])], 1)
        for m, c, _ in J['cfg'][k]['order']:     # 跟前一種大小幾乎一樣的，就共用同一份，檔案才不會太大
            q = al[v:v + c]; v += c; w = [e for e in seen.get(m, []) if np.abs(e[1].astype(int) - q).mean() < 3 and np.percentile(np.abs(e[1].astype(int) - q), 98) < 14]
            if w: H[k][m] = [w[0][0], c]; continue
            H[k][m] = [o, c]; seen.setdefault(m, []).append((o, q)); body.append(q.tobytes()); o += c * 6
        if k != 's': H[k]['probe'] = [o]; b = np.concatenate([enc(r['dp'], .8), enc(r['np'], .8)], 2).tobytes(); body.append(b); o += len(b)
    h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(os.path.join(HERE, '..', 'light3.bin'), 'wb').write(np.array([len(h)], '<u4').tobytes() + h + b''.join(body)); print('light3.bin', 4 + len(h) + o)
