"""python bake.py <資料夾> <取樣數> [all|night|room]。room 只算打通後的隔壁房間，輸出 ../light2.bin。
用 Cycles 算整間店的光：白天（天光＋日燈＋陽光反彈）與晚上（室內燈＋招牌）。輸出 ../light.bin
每個頂點 6 個位元組：白天 RGB、晚上 RGB，存 sqrt(亮度/3)。最後面接角色用的光格點。"""
import bpy, json, sys, os, time, numpy as np, math
D, SPP = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 256; HERE = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(f'{D}/scene.json')); P, N, C = (np.fromfile(f'{D}/{k}.f32', '<f4').reshape(-1, 3) for k in 'pnc'); ONLY = sys.argv[3] if len(sys.argv) > 3 else 'all'; ROOM = ONLY == 'room'; X = np.fromfile(f'{D}/{"xc" if ROOM else "x"}.u32', '<u4').reshape(-1, 3).astype(int); RW, RD, RH = J['rw'], J['rd'], J['rh']
B = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.max_bounces = 7; cy.diffuse_bounces = 6; cy.caustics_reflective = cy.caustics_refractive = False; cy.use_adaptive_sampling = False; cy.sample_clamp_indirect = 6
mat = bpy.data.materials.new('m'); mat.use_nodes = True; nt = mat.node_tree; bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Roughness'].default_value = 1
for k in ('Specular IOR Level',):
    if k in bs.inputs: bs.inputs[k].default_value = 0
at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'Alb'; nt.links.new(at.outputs['Color'], bs.inputs['Base Color'])
def mesh(name, p, x, c, n=None):
    me = bpy.data.meshes.new(name); me.vertices.add(len(p)); me.vertices.foreach_set('co', B(p).astype('f4').ravel()); me.loops.add(len(x) * 3); me.loops.foreach_set('vertex_index', x.ravel().astype('i4')); me.polygons.add(len(x)); me.polygons.foreach_set('loop_start', np.arange(len(x), dtype='i4') * 3); me.update(calc_edges=True)
    if n is not None: me.polygons.foreach_set('use_smooth', np.ones(len(x), bool)); me.normals_split_custom_set_from_vertices(B(n).tolist())
    a = me.color_attributes.new('Alb', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f4').ravel()); b = me.color_attributes.new('Bake', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = b; me.materials.append(mat); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
AVG = dict(floor=.13, tz=.36, wall=.88, wood=.8, cloth=.56, paper=.72, gloss=.8, metal=.8); alb = np.zeros_like(C); own = np.zeros(len(P), int); v = 0; t = 0; main_x = []; up_x = []; room_x = []; dec = None; isup = np.zeros(len(P), bool)
for i, (n, c, x0_, x1_) in enumerate(J['order']):
    x = x1_ if ROOM else x0_; new = i >= J['room']; k = n.split('/')[-1]; alb[v:v + c] = np.clip(C[v:v + c] * AVG[k] * (.04 if n == 'ceil/wall' else 1), 0, .9); X_ = X[t // 3:(t + x) // 3]
    if new and ROOM and (n[0] == 'x' or n.startswith('u_room')): room_x.append(X_)
    elif new != ROOM and n.startswith('u_') or new and not ROOM: pass      # 這一輪用不到
    elif n == 'f/paper': dec = (v, c, X_ - v)
    elif n.startswith('u_'): up_x.append(X_); isup[v:v + c] = True     # 之後才買的東西：不能先在地上留影子
    else: main_x.append(X_)
    v += c; t += x
def part(name, x): u, inv = np.unique(x, return_inverse=True); o = mesh(name, P[u], inv.reshape(-1, 3), alb[u], N[u]); o['n'] = len(u); return o, u
(main, mi), (upg, ui) = part('main', np.vstack(main_x)), part('up', np.vstack(up_x)); room, ri = part('room', np.vstack(room_x)) if ROOM else (None, None); d_ = mesh('decal', P[dec[0]:dec[0] + dec[1]], dec[2], alb[dec[0]:dec[0] + dec[1]], N[dec[0]:dec[0] + dec[1]]); d_.visible_shadow = d_.visible_diffuse = False
# 擋光：門、屋頂、牆外側
def box(x0, x1, y0, y1, z0, z1, col): q = np.array([[x, y, z] for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], float); f = np.array([[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]]); return mesh('b', q, f, np.tile(col, (8, 1)))
box(2.1, 4.3, .04, 2.11, -.105, -.057, (.3, .22, .14)); box(-.16, RW + .16, RH + .06, RH + .12, -.12, RD + .16, (.4, .4, .4)); box(-.16, -.11, 0, RH + .1, 0, 3.6 if ROOM else RD + .1, (.5, .5, .5)); box(RW + .11, RW + .16, 0, RH + .1, 0, RD + .1, (.5, .5, .5)); box(-20, 26, -.2, -.1, -20, 26, (.18, .3, .26))
# 光格點：每點六個方向的小方片
if ROOM:
    g_ = (.5, .5, .5); box(-4.4, .0, RH + .06, RH + .12, 3.5, RD + .16, g_); box(-4.4, -.1, 0, RH + .1, 3.5, 3.59, g_); box(-4.4, -.1, 0, RH + .1, RD + .11, RD + .16, g_); [box(-4.36, -4.31, y0, y1, z0, z1, g_) for y0, y1, z0, z1 in ((0, RH + .1, 3.5, 5.7), (0, RH + .1, 7.1, RD + .16), (0, .88, 5.7, 7.1), (2.12, RH + .1, 5.7, 7.1))]
pr = J['probe2' if ROOM else 'probe']; PP, PX, PN = [], [], []; e = .012
for y in (.4, .85):
    for j in range(pr['nz']):
        for i in range(pr['nx']):
            c = np.array([pr['x0'] + i * pr['s'], y, pr['z0'] + j * pr['s']])
            for f in range(6):
                a, s = f // 2, 1 - 2 * (f % 2); n = np.zeros(3); n[a] = s; u = np.roll(np.array([1., 0, 0]), a + 1); w = np.cross(n, u); o = len(PP); PP += [c + n * e + (u * p + w * q) * e * .5 for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; PN += [n] * 4; PX += [[o, o + 1, o + 2], [o, o + 2, o + 3]]
prb = mesh('probe', np.array(PP), np.array(PX), np.full((len(PP), 3), .5), np.array(PN)); prb.visible_shadow = prb.visible_diffuse = False
# 燈
def light(kind, loc, power, colr, size=None, size_y=None, dirv=None, **kw):
    l = bpy.data.lights.new('l', kind); l.energy = power; l.color = colr
    if kind == 'AREA': l.shape = 'RECTANGLE'; l.size = size; l.size_y = size_y or size
    for k, val in kw.items(): setattr(l, k, val)
    o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = B(np.array([loc], float))[0]
    if dirv is not None: from mathutils import Vector; o.rotation_euler = Vector(B(np.array([dirv], float))[0]).to_track_quat('-Z', 'Y').to_euler()
    return o
panels = [light('AREA', (x, RH - .045, z), 1, (1, .86, .66), .55, dirv=(0, -1, 0)) for x in (1.6, 4.6) for z in (2, 5.2)]; lamp = light('POINT', (3.42, .824 + .3, 5.25), 1, (1, .66, .34), shadow_soft_size=.03); sign = [light('AREA', (6.62, 2.62 - i * .375, -.86), 1, (1, .55, .17), .26, dirv=(0, 0, -1)) for i in range(6)]; sun = light('SUN', (0, 5, 0), 1, (1, .86, .67), dirv=(.8, -8.4, 12), angle=.02)
for x, w in ((1.1, 1.72), (5.3, 1.78)): p_ = light('AREA', (x, 1.08, -.13), 1, (1, 1, 1), w, 2.06, (0, 0, 1)); p_.data.cycles.is_portal = True
p_ = light('AREA', (3.2, 2.36, -.13), 1, (1, 1, 1), 5.9, .36, (0, 0, 1)); p_.data.cycles.is_portal = True
rl = []
if ROOM: p_ = light('AREA', (-4.27, 1.5, 6.4), 1, (1, 1, 1), 1.28, 1.18, (1, 0, 0)); p_.data.cycles.is_portal = True; rl = [light('POINT', (-2.0, 1.84, 5.5), 1, (1, .72, .42), shadow_soft_size=.12), light('AREA', (-2.1, RH - .17, 5.5), 1, (1, .9, .74), 2.2, dirv=(0, -1, 0))]
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; bg = next(n for n in wd.node_tree.nodes if n.type == 'BACKGROUND')
def setup(sky, pan, lp, sg, su): bg.inputs[0].default_value = (*sky[0], 1); bg.inputs[1].default_value = sky[1]; [setattr(o.data, 'energy', pan) or setattr(o, 'hide_render', pan == 0) for o in panels]; lamp.data.energy = lp; lamp.hide_render = lp == 0; [setattr(o.data, 'energy', sg) or setattr(o, 'hide_render', sg == 0) for o in sign]; sun.data.energy = su; sun.hide_render = su == 0
bk = sc.render.bake; bk.target = 'VERTEX_COLORS'; bk.use_pass_color = False
def pend(a, b):
    for o, e in zip(rl, (a, b)): o.data.energy = e; o.hide_render = e == 0
def bake(objs, direct, spp):
    cy.samples = spp; bk.use_pass_direct = direct; bk.use_pass_indirect = True; t = time.time(); out = []
    for o in list(bpy.context.selected_objects): o.select_set(False)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.bake(type='DIFFUSE')
    for o in objs: a = np.empty(len(o.data.vertices) * 4, 'f4'); o.data.color_attributes['Bake'].data.foreach_get('color', a); out.append(a.reshape(-1, 4)[:, :3].copy())
    print('pass', len(objs), round(time.time() - t, 1), 's', flush=True); return out
def run(direct, spp):
    v = np.zeros_like(P)
    if ROOM: upg.hide_render = True; v[ri], pb = bake((room, prb), direct, spp); upg.hide_render = False; v[ui] = bake((upg,), direct, spp)[0]; return v, pb
    upg.hide_render = True; m, d, pb = bake((main, d_, prb), direct, spp); v[mi] = m; v[dec[0]:dec[0] + dec[1]] = d; upg.hide_render = False; v[ui] = bake((upg,), direct, spp)[0]; return v, pb
DAY, NIGHT = (1, .94, .84), (1, .85, .64)
def panel(c): [setattr(o.data, 'color', c) for o in panels]
if ONLY != 'night':
    panel(DAY); setup(((.80, .90, 1), 2.7), 24, 1.6, 0, 0); pend(4, 34); a0, a1 = run(True, SPP); pend(0, 0); setup(((0, 0, 0), 0), 0, 0, 0, 2.0 * math.pi); s0, s1 = run(False, SPP // 2); np.savez(f'{D}/{"room" if ROOM else "day"}.npz', v=a0 + s0, p=a1 + s1)
panel(NIGHT); setup(((.24, .32, .62), .22), 26, 7, 9, 0); pend(20, 16); n0, n1 = run(True, SPP)
_d = np.load(f'{D}/{"room" if ROOM else "day"}.npz'); day, dp, ngt, np_ = _d['v'], _d['p'], n0, n1
# 平滑一次去雜點：同一塊網格上相鄰的頂點、法線接近才平均
E = np.vstack([X[:, [0, 1]], X[:, [1, 2]], X[:, [2, 0]]]); E = np.unique(np.sort(E, 1), axis=0); ok = ((N[E[:, 0]] * N[E[:, 1]]).sum(1) > .8) & (np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1) < .16); E = E[ok]
def soft(v):
    s = v * 2; w = np.full(len(v), 2.)
    for a, b in ((0, 1), (1, 0)): np.add.at(s, E[:, a], v[E[:, b]]); np.add.at(w, E[:, a], 1)
    return s / w[:, None]
day, ngt = soft(day), soft(ngt); q = lambda v: v.reshape(2, -1, 6, 4, 3).mean(3).mean(0); dp, np_ = q(dp), q(np_)
# 家具裡面的格點拿旁邊的來補
nx, nz = pr['nx'], pr['nz']; good = np.ones(nx * nz, bool)
for k in range(nx * nz):
    x, z = pr['x0'] + k % nx * pr['s'], pr['z0'] + k // nx * pr['s']
    wall = (x < -4.08 or x > -.12 or z < 3.8 or z > RD - .12) if ROOM else (x < .12 or x > RW - .12 or z < .1 or z > RD - .12)
    if z > -.15 and (wall or any('up' not in s and s['x0'] - .06 < x < s['x1'] + .06 and s['z0'] - .06 < z < s['z1'] + .06 for s in J['solid'])): good[k] = False
while not good.all():
    g2 = good.copy()
    for k in np.where(~good)[0]:
        nb = [k + d for d, c in ((-1, k % nx > 0), (1, k % nx < nx - 1), (-nx, k >= nx), (nx, k < nx * (nz - 1))) if c and good[k + d] and ((k + d) // nx * pr['s'] + pr['z0'] > -.15) == (k // nx * pr['s'] + pr['z0'] > -.15)]
        if nb: dp[k] = dp[nb].mean(0); np_[k] = np_[nb].mean(0); g2[k] = True
    if (g2 == good).all(): break
    good = g2
V0 = sum(o[1] for o in J['order'][:J['room']]); cut = slice(V0, None) if ROOM else slice(0, V0); OUT = 'light2.bin' if ROOM else 'light.bin'
enc = lambda v: np.round(np.sqrt(np.clip(v, 0, 3) / 3) * 255).astype('u1'); st = lambda n, v: print(n, 'mean', v.mean(0).round(3), 'p95', np.percentile(v, 95).round(2), flush=True); v = 0
for n, c, *_ in J['order']:
    if n[0] == 'x' or n in ('floor', 'l/wall', 'b/wall', 'in/cloth', 'in/wood', 'tz', 'ext/wall', 'f/wood'): st(n + ' D', day[v:v + c]); st(n + ' N', ngt[v:v + c])
    v += c
st('probe D', dp.reshape(-1, 3)); st('probe N', np_.reshape(-1, 3)); body = np.concatenate([enc(day), enc(ngt)], 1)[cut].tobytes() + np.concatenate([enc(dp), enc(np_)], 2).tobytes(); open(os.path.join(HERE, '..', OUT), 'wb').write(np.array([len(P[cut])], '<u4').tobytes() + body); print(OUT, len(body) + 4)
