"""每位角色的衣服、鞋子、配件和手上的小道具（照設計包）。animals.py 會叫到 wear()；最後面是嚕嚕的圍裙"""
from lib import *
A3 = lambda *a: np.array(a, float)

def wear(name, o, Kt, g):
    from animals import tube, ball, solid, turn, rbox, torus
    torso, arm, leg, feet, headf, zat, HX, HN, EL, ARM, fat, HD = (g[k] for k in ('torso', 'arm', 'leg', 'feet', 'headf', 'zat', 'HX', 'HN', 'EL', 'ARM', 'fat', 'HD')); HY = HD[1]; add = Kt.add; cov = []; res = {}
    def piece(f, lo, hi, c, s=.0125, to='cloth', bone=None, sm=2, cover=True, keep=.4): add(solid(f, lo, hi, s, sm, keep), c, to, bone); cov.append(f) if cover else None; return f
    U = lambda p: (A3(*ARM[2]) - A3(*ARM[0])) @ (A3(*ARM[2]) - A3(*ARM[0])); along = lambda p: ((mirror(p) - A3(*ARM[0])) @ (A3(*ARM[2]) - A3(*ARM[0]))) / U(p)     # 0 肩膀 → 1 手腕
    ang = lambda p: np.arctan2(p[:, 0], p[:, 2])
    def top_(t, y0, y1, slv, ta=None, k=.012):     # 上衣：貼著身體、袖子到 slv
        ta = t if ta is None else ta; return lambda p: smin(smax(smax(torso(p) - t, y0 - p[:, 1], k), p[:, 1] - y1, k), smax(arm(p, ta), along(p) - slv, k), .02)
    def skirt(y0, y1, r0, r1, wave=.007, n=9, sz=.93):
        def f(p):
            t = np.clip((y1 - p[:, 1]) / (y1 - y0), 0, 1.1); r = np.hypot(p[:, 0], p[:, 2] / sz); R = (r0 + (r1 - r0) * t ** .8) * fat / 1.05 + wave * t * np.sin(ang(p) * n); d = (r - R) * .85; return smax(smax(d, y0 - p[:, 1], .014), p[:, 1] - y1, .014)
        return f
    def front(f, x, y): return A3(x, y, zat(f, x, y))
    def button(f, x, y, r, c, to='gloss', bone='chest'): z = front(f, x, y); add(ball(z + A3(0, 0, .002), (r, r, r * .45), 12, 7), c, to, bone)
    def line(f, pts, r, c, up=.0015, to='cloth', bone=None): add(tube([front(f, x, y) + A3(0, 0, up) for x, y in pts], r, 6, 3), c, to, bone)
    def shoes(c, sole, kind='mary', strap=None):
        for s in (-1, 1):
            F = 'footL' if s > 0 else 'footR'; cx = s * (HX + .002); body = lambda p: smax(ell(p, (cx, .056, .032), (.1, .069, .127)), -p[:, 1] + .012, .014)
            if kind == 'boot': f = lambda p: smin(body(p), smax(cap(p, (cx, .05, -.01), (cx, .17, -.012), .086, .092), p[:, 1] - .165, .012), .03)
            elif kind == 'mary': f = lambda p: smax(body(p), -ell(p, (cx, .122, .015), (.06, .05, .066)), .012)
            else: f = lambda p: smin(body(p), smax(cap(p, (cx, .05, -.012), (cx, .105, -.018), .084, .08), p[:, 1] - .098, .012), .025)
            piece(f, (cx - .13, 0, -.14), (cx + .13, .2, .19), c, .0105, 'gloss', F); add(solid(lambda p: smax(smax(ell(p, (cx, .03, .032), (.106, .062, .134)), p[:, 1] - .026, .006), -p[:, 1] + .002, .004), (cx - .13, -.01, -.14), (cx + .13, .05, .19), .0105, 1), sole, 'gloss', F)
            if kind == 'boot': add(tube([(cx + np.sin(t) * .092, .163, -.012 + np.cos(t) * .092) for t in np.linspace(0, 6.4, 18)], .009, 7, 1), c, 'gloss', F)
            if strap: add(tube([(cx - .074, .07, .02), (cx - .045, .104, .045), (cx, .114, .055), (cx + .045, .104, .045), (cx + .074, .07, .02)], .0095, 7, 3), strap, 'gloss', F)
            if kind == 'lace':
                for j in range(3): z = .045 + j * .024; h = zat_top(f, cx, z); add(tube([(cx - .032, h - .006, z), (cx, h + .003, z + .004), (cx + .032, h - .006, z)], .0055, 6, 3), '#fbf4e6', 'gloss', F)
    def zat_top(f, x, z):
        y = .22
        for _ in range(90):
            d = float(f(A3(x, y, z)[None])[0])
            if d < .0004: break
            y -= max(d * .8, .0005)
        return y
    def socks(c, y1=.16): piece(lambda p: smax(leg(p, .009), p[:, 1] - y1, .01), (-.32, .03, -.3), (.32, .2, .3), c)
    def cuffs(c, u=.93, t=.014, r=.012, to='cloth'):
        d = A3(*ARM[2]) - A3(*ARM[1]); d /= np.linalg.norm(d); a = A3(*ARM[0]) + (A3(*ARM[2]) - A3(*ARM[0])) * u; c0 = A3(*ARM[1]) + d * max((a - A3(*ARM[1])) @ d, .0); e1 = np.cross(d, [0, 0, 1]); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1)
        for s in (-1, 1): add(tube([(lambda v: (v[0] * s, v[1], v[2]))(c0 + (e1 * np.cos(t_) + e2 * np.sin(t_)) * (.053 + t)) for t_ in np.linspace(0, 2 * np.pi, 15)], r, 7, 2), c, to, ('foreL' if s > 0 else 'foreR') if u > .6 else ('armL' if s > 0 else 'armR'))
    def collar(f, c, r=.052):           # 圓領：左右兩片
        for s in (-1, 1): add(tube([front(f, s * .012, .545) + A3(0, .01, .008), front(f, s * .05, .535) + A3(0, .004, .008), front(f, s * .095, .55) + A3(0, 0, .006), (s * .135, .568, .05), (s * .13, .575, -.03), (s * .06, .575, -.1), (0, .575, -.115)], [.018, .027, .025, .02, .018, .018, .018], 9, 4), c, 'cloth', 'chest')
    def strings(f, c, x=.035, y1=.44):
        for s in (-1, 1): add(tube([front(f, s * x * .8, .54) + A3(0, .004, .008), front(f, s * x, .5) + A3(0, 0, .007), front(f, s * x * 1.1, y1) + A3(0, 0, .007)], .0055, 7, 4), c, 'cloth', 'chest'); add(ball(front(f, s * x * 1.1, y1 - .006) + A3(0, 0, .007), (.007, .012, .007), 8, 6), c, 'gloss', 'chest')
    def hood(c, inn, big=1.0): piece(lambda p: smax(smin(torus(p, (0, .575, -.03), .135 * big, .036, .95), ell(p, (0, .57, -.15), (.13 * big, .05, .075)), .04), -p[:, 1] + .53, .02), (-.23, .5, -.27), (.23, .66, .15), c, .0125, bone='chest', cover=False); add(solid(lambda p: ell(p, (0, .598, -.145), (.1 * big, .03, .05)), (-.14, .55, -.22), (.14, .65, -.07), .0125), inn, 'cloth', 'chest')
    def paw_mark(f, x, y, r, c, bone='chest', to='cloth', n3=None):
        for dx, dy, a, b in ((0, -.25, .62, .5), (-.72, .3, .24, .3), (-.27, .72, .25, .33), (.27, .72, .25, .33), (.72, .3, .24, .3)): z = front(f, x + dx * r, y + dy * r); add(ball(z, (a * r, b * r, .004), 12, 7), c, to, bone)
    plaid = lambda b, l, n=13: (lambda p: mix(mix(np.tile(lin(b), (len(p), 1)), lin(l), ss(.55, .85, np.abs(np.sin(ang(p) * n))) * .55), lin(l), ss(.55, .85, np.abs(np.sin(p[:, 1] * 62))) * .55))
    hm = lambda m, **k: turn(m, (0, 0, 0), **k)          # 手上的東西：原點在兩手中間

    if name == 'shiba':
        add(tube([(np.sin(t) * .142, .578 - np.cos(t) * .012, np.cos(t) * .135 + .008) for t in np.linspace(0, 2 * np.pi, 25)], .019, 9, 1), '#d9482b', 'gloss', 'chest'); b = A3(0, .545, .165)
        add(ball(b, .031, 18, 12), '#eeb03a', 'gloss', 'chest'); add(tube([b + A3(np.sin(t) * .031, .002, np.cos(t) * .031) for t in np.linspace(0, 6.3, 21)], .0036, 6, 1), '#b87716', 'gloss', 'chest'); add(ball(b + A3(0, -.014, .0265), (.006, .006, .005), 10, 6), '#4a2a10', 'gloss', 'chest'); add(ball(b + A3(0, -.021, .0215), (.0026, .011, .005), 8, 6), '#4a2a10', 'gloss', 'chest')
        res['cover'] = None; return res

    res['slv'] = dict(grey=.95, bear=.95, fox=.88, panda=.9, mouse=.95, tora=.55, white=.1, sheep=.35).get(name, 1.3)
    if name == 'grey':
        sh = piece(top_(.014, .34, .56, .93, .012), (-.46, .22, -.24), (.46, .6, .24), '#fbf2e2'); cuffs('#f3e6d0'); sk = skirt(.155, .44, .178, .262, .006, 10); f = lambda p: smin(sk(p), smax(torso(p) - .026, np.maximum(p[:, 1] - .5, .38 - p[:, 1]), .012), .02); piece(f, (-.34, .13, -.34), (.34, .53, .34), plaid('#8fb3a0', '#f3ead2'), .0095, bone='skirt', keep=1)
        for s in (-1, 1): add(tube([front(f, s * .085, .485) + A3(0, 0, .003), front(sh, s * .1, .53) + A3(0, 0, .004), (s * .105, .575, .06), (s * .1, .58, -.04), (s * .085, .5, -.14)], .015, 8, 4), '#8fb3a0', 'cloth', 'chest')
        add(tube([(np.sin(t) * .15, .562 + np.sin(t * 2 + 1) * .008, np.cos(t) * .142 + .01) for t in np.linspace(0, 2 * np.pi, 21)], .042, 11, 2), '#86cfb4', 'cloth', 'chest'); add(tube([(np.sin(t) * .158, .592, np.cos(t) * .148 + .01) for t in np.linspace(-.6, 2.5, 12)], .028, 9, 2), '#9adcc3', 'cloth', 'chest')
        ta = lambda p: rbox(rot(p, (-.2, .43, .09), az=-.18), (0, 0, 0), (.042, .115, .014), .013); add(solid(ta, (-.3, .28, .04), (-.1, .58, .14), .0095), lambda p: mix(np.tile(lin('#86cfb4'), (len(p), 1)), lin('#67b498'), ss(.2, .8, np.sin(p[:, 0] * 260)) * .5), 'cloth', 'chest')
        for j in range(5): add(tube([(-.254 + j * .018, .318 + j * .0028, .09), (-.258 + j * .018, .282 + j * .0028, .092)], .006, 6, 1), '#86cfb4', 'cloth', 'chest')
        shoes('#ead6ac', '#d8bf8e', 'mary', '#ead6ac'); EX, EY, EW, EH = o['eye']; ez = zat(headf, EX, EY + HY) + .043; r = .072
        for s in (-1, 1): add(tube([(s * EX + np.cos(t) * r, EY + HY + np.sin(t) * r, ez - (abs(EX + np.cos(t) * r) - EX) * .3) for t in np.linspace(0, 2 * np.pi, 29)], .0052, 7, 1), '#c99a45', 'gloss', 'head'); add(tube([(s * (EX + r), EY + HY + .008, ez - r * .3), (s * .235, EY + HY + .018, .1), (s * .262, EY + HY + .02, .02)], .0042, 6, 3), '#c99a45', 'gloss', 'head')
        add(tube([(-.028, EY + HY + .012, ez + .03 - .001), (0, EY + HY + .024, ez + .038), (.028, EY + HY + .012, ez + .03 - .001)], .0045, 6, 3), '#c99a45', 'gloss', 'head')
        M = dict(az=-.2, ax=-.25); bk = lambda m, c: add(hm(m, **M), c, 'prop'); bk(solid(lambda p: rbox(p, (0, 0, 0), (.082, .108, .014), .008), (-.1, -.13, -.03), (.1, .13, .03), .009, 1), '#f7ecd2'); bk(solid(lambda p: rbox(p, (.056, 0, 0), (.007, .11, .0165), .003), (.03, -.13, -.03), (.08, .13, .03), .006, 1), '#7cc4a6')
        for s in (-1, 1): bk(ball((-.012 + s * .0095, -.004, .0145), (.013, .013, .004), 10, 6), '#7cc4a6')
        bk(turn(ball((0, 0, 0), (.0125, .0125, .004), 10, 6), (0, 0, 0), by=(-.012, -.014, .0145)), '#7cc4a6'); [bk(tube([(-.082 + np.cos(t) * .011, -.085 + j * .034, np.sin(t) * .018) for t in np.linspace(0, 6.3, 9)], .0028, 5, 1), '#b9b2a4') for j in range(6)]; add(hm(tube([(.115, -.03, .02), (.13, .09, .02)], [.0095, .0095], 8, 1)), '#7cc4a6', 'prop'); add(hm(tube([(.13, .09, .02), (.134, .125, .02)], [.008, .003], 8, 1)), '#4f9c80', 'prop'); res.update(skirt=.6, hold=.78)

    if name == 'white':
        b = piece(top_(.015, .36, .565, .0, .012), (-.3, .3, -.22), (.3, .6, .22), '#f6b99c', bone='skirt'); sl = lambda p: ell(mirror(p), (.155 * fat, .485, .004), (.072, .062, .075)); piece(sl, (-.27, .4, -.11), (.27, .58, .11), '#f8c0a4'); sk = piece(skirt(.165, .43, .165, .252, .009, 9), (-.34, .14, -.34), (.34, .46, .34), '#f6b99c', bone='skirt')
        add(tube([(np.sin(t) * .187, .42, np.cos(t) * .172) for t in np.linspace(0, 6.3, 25)], .011, 8, 1), '#f2ab8c', 'cloth', 'chest'); collar(b, '#fffaf0'); [button(b, 0, .505 - j * .032, .0085, '#fff3e2') for j in range(3)]
        for s in (-1, 1): line(b, [(s * .032, .53), (s * .034, .48), (s * .034, .43)], .0035, '#eda184', bone='chest')
        shoes('#f0b592', '#d99a75', 'mary', '#eca982'); socks('#fffaf0')
        # 草帽（兩隻耳朵從帽簷上面穿出去）
        hq = lambda p: rot(p, (0, HY + .098, .02), ax=-.16, az=-.05); wv = lambda p: mix(np.tile(lin('#e2b468'), (len(p), 1)), lin('#b98436'), (ss(.2, .9, np.sin(hq(p)[:, 1] * 300 + np.hypot(p[:, 0], p[:, 2]) * 260)) * .5 + .25 * ss(0, .8, np.sin(ang(p) * 46))))
        hat = lambda p: (lambda q: smax(smin(smax(ell(q, (0, .035, -.015), (.245, .16, .235)), -q[:, 1] - .005, .02), smax(np.abs(q[:, 1] + .012 + (np.hypot(q[:, 0], q[:, 2]) - .2) * .22) - .009, np.hypot(q[:, 0], q[:, 2] / .97) - .325, .01), .02), -ell(q, (0, -.06, -.01), (.2, .1, .19)), .008))(hq(p)); add(solid(hat, (-.36, HY - .02, -.34), (.36, HY + .34, .4), .0115, 2, .7), wv, 'cloth', 'head')
        T = lambda x, y, z: tuple(-rot(-A3(x, y, z)[None], (0, 0, 0))[0]); inv = lambda v: (lambda m: m[0][0])(turn((A3(*v)[None], A3(0, 1, 0)[None], None), (0, 0, 0), ax=-.16, az=-.05)) + A3(0, HY + .098, .02)
        for dy in (.0, .014, .028): add(tube([inv((np.sin(t) * (.249 - dy * .2), .022 + dy, -.015 + np.cos(t) * (.239 - dy * .2))) for t in np.linspace(0, 6.3, 29)], .0105, 7, 1), '#7dbb8e', 'cloth', 'head')
        c = inv((-.13, .03, .18)); [add(turn(ball((0, 0, 0), (.045, .03, .018), 12, 8), (0, 0, 0), az=s * .35 + .1, ay=-.5, by=c + A3(s * .042, s * .012 + .006, .012 + s * .012)), '#8ac79a', 'cloth', 'head') for s in (-1, 1)]; add(ball(c + A3(0, .004, .022), .0165, 10, 8), '#6dab7f', 'cloth', 'head'); [add(tube([c + A3(0, 0, .016), c + A3(s * .02 - .012, -.035, .02), c + A3(s * .034 - .02, -.062, .018)], [.009, .012, .013], 7, 3), '#7dbb8e', 'cloth', 'head') for s in (-1, 1)]
        basket(lambda m, c: add(m, c, 'prop'), tube, ball, solid, turn, rbox); res.update(skirt=.6, hold=.8)

    if name == 'bear':
        h = piece(top_(.017, .32, .565, .92, .014), (-.46, .2, -.26), (.46, .6, .26), '#fbf1dc'); cuffs('#f1e2c4'); hood('#fbf1dc', '#ead9b8', 1.08); strings(h, '#fffaf0')
        def ov(p): t = p[:, 1]; bib = smax(torso(p) - .028, np.maximum(np.abs(p[:, 0]) - np.interp(t, [.36, .43, .52], [.3, .15, .105]), t - .505), .014); bib = np.where(p[:, 2] < 0, smax(torso(p) - .028, t - np.interp(np.abs(p[:, 0]), [0, .12, .25], [.5, .46, .38]), .014), bib); return smin(smax(smin(bib, leg(p, .022), .03), .118 - t, .012), smax(torso(p) - .028, t - .37, .012), .015)
        f = piece(ov, (-.3, .1, -.26), (.3, .54, .28), '#2f8580', bone='skirt'); shoes('#c9873f', '#fbf0da', 'lace'); socks('#fbf1dc', .13)
        for s in (-1, 1): add(tube([(s * HX + np.sin(t) * .11, .124, np.cos(t) * .11) for t in np.linspace(0, 6.3, 21)], .0125, 8, 1), '#3d968f', 'cloth', 'legL' if s > 0 else 'legR'); add(tube([front(f, s * .082, .478) + A3(0, 0, .002), front(h, s * .1, .525) + A3(0, 0, .008), (s * .115, .57, .06), (s * .115, .585, -.04), (s * .09, .48, -.17)], .016, 8, 4), '#2a7a76', 'cloth', 'chest'); button(f, s * .082, .478, .0165, '#c68a4a')
        py = [(-.072, .43), (-.07, .36), (-.05, .335), (.05, .335), (.07, .36), (.072, .43), (-.072, .43)]; line(f, [(x, y - .015) for x, y in py], .003, '#79bdb4', bone='hips'); line(f, [(-.072, .402), (0, .402), (.072, .402)], .006, '#2a7a76', bone='hips')
        bag = lambda p: smin(rbox(p, (0, .42, -.255), (.135, .14, .065), .055), rbox(p, (0, .355, -.325), (.1, .065, .03), .028), .012); piece(bag, (-.2, .24, -.4), (.2, .6, -.16), '#eab03c', .0125, bone='chest', cover=False)
        for s in (-1, 1): piece(lambda p: rbox(p, (s * .155, .36, -.25), (.028, .055, .045), .022), (s * .155 - .05, .28, -.32), (s * .155 + .05, .44, -.18), '#d9992c', .011, bone='chest', cover=False); add(tube([(s * .1, .55, -.2), (s * .135, .575, -.1), (s * .15, .58, .0), (s * .165, .53, .1), (s * .185, .43, .115), (s * .2, .36, .04), (s * .17, .34, -.12), (s * .13, .33, -.2)], .017, 8, 4), '#c98a2a', 'cloth', 'chest')
        for j, (x, c) in enumerate(((.14, '#6d7fb0'), (.157, '#d9684a'), (.172, '#5f9f88'))): add(tube([(x, .4, -.25), (x + .003, .475 - j * .012, -.25)], .008, 7, 1), c, 'gloss', 'chest')
        add(tube([(-.03, .555, -.25), (-.022, .595, -.25), (.022, .595, -.25), (.03, .555, -.25)], .009, 7, 3), '#c98a2a', 'cloth', 'chest'); add(tube([(-.1, .46, -.325), (0, .468, -.33), (.1, .46, -.325)], .005, 6, 3), '#b87a20', 'gloss', 'chest')

    if name == 'fox':
        t = piece(top_(.012, .3, .56, .1, .01), (-.32, .28, -.3), (.32, .59, .3), '#fbeccd'); paw_mark(t, 0, .455, .026, '#e8a35a'); gap = lambda p: np.where(p[:, 2] > 0, np.interp(p[:, 1], [.3, .5, .57], [.085, .06, .045]) - np.abs(p[:, 0]), -1)
        J = lambda p: smin(smax(smax(smax(torso(p) - .03, .285 - p[:, 1], .012), p[:, 1] - .572, .012), gap(p), .012), smax(arm(p, .02), along(p) - .84, .012), .02); piece(J, (-.46, .22, -.24), (.46, .61, .24), '#3a6ea5'); cuffs('#4a7fb6', .8, .022, .015); add(tube([(np.sin(a) * .216, .292, np.cos(a) * .198) for a in np.linspace(.5, 5.78, 21)], .0125, 8, 1), '#4a7fb6', 'cloth', 'hips')
        for s in (-1, 1):
            add(tube([(s * .05, .515, .158), (s * .085, .555, .15), (s * .13, .582, .07), (s * .13, .59, -.03), (s * .06, .588, -.115), (0, .586, -.125)], [.016, .03, .027, .024, .022, .022], 9, 4), '#4a7fb6', 'cloth', 'chest'); [button(J, s * .098, y, .0075, '#e8d6a8') for y in (.48, .42, .36)]; line(J, [(s * .115, .458), (s * .15, .455), (s * .17, .45)], .0075, '#2f5f94', bone='chest'); line(J, [(s * .112, .47), (s * .115, .4), (s * .14, .39), (s * .168, .4)], .0028, '#7fabd4', bone='chest')
        piece(lambda p: smax(smin(leg(p, .026), smax(torso(p) - .016, p[:, 1] - .32, .01), .03), .148 - p[:, 1], .012), (-.32, .13, -.3), (.32, .35, .3), '#e8cd9f', bone='skirt'); [add(tube([(s * HX + np.sin(a) * .115, .156, np.cos(a) * .115) for a in np.linspace(0, 6.3, 21)], .0095, 8, 1), '#dcbd8a', 'cloth', 'legL' if s > 0 else 'legR') for s in (-1, 1)]
        shoes('#2f5a92', '#fbf4e6', 'lace'); socks('#fffaf0', .118); P = lambda m, c: add(hm(m, az=-.12, ax=.1), c, 'prop'); P(solid(lambda p: rbox(p, (0, 0, .02), (.13, .056, .045), .042), (-.15, -.08, -.05), (.15, .08, .09), .0105), '#ea8f98'); P(tube([(-.115, .036, .045), (0, .046, .052), (.115, .036, .045)], .0045, 6, 4), '#c9606e'); P(tube([(.118, .035, .045), (.135, .0, .055), (.135, -.035, .055)], .003, 5, 3), '#e8c070'); P(ball((.135, -.052, .055), .017, 12, 8), '#fff3e2')
        for dx, dy, a in ((0, -.004, .0125), (-.014, .009, .006), (0, .015, .006), (.014, .009, .006)): P(ball((.078 + dx, -.022 + dy, .0655), (a, a * .85, .004), 10, 6), '#fff3e2')
        res['hold'] = .7

    if name == 'panda':
        Y = '#f6c52c'; co = lambda p: smin(smax(smax(smin(torso(p) - .03, skirt(.185, .47, .175, .258, .004, 7)(p), .03), p[:, 1] - .57, .012), .185 - p[:, 1], .014), smax(arm(p, .027), along(p) - .86, .012), .025); f = piece(co, (-.46, .16, -.34), (.46, .6, .34), Y, .012, 'gloss'); cuffs('#fbe9b8', .8, .029, .017, 'gloss')
        hd = lambda p: smax(smin(torus(p, (0, .572, -.045), .165, .042, .95), ell(p, (0, .57, -.17), (.17, .07, .09)), .04), -p[:, 1] + .52, .02); add(solid(hd, (-.27, .49, -.31), (.27, .68, .17), .0125), '#f8cd3c', 'gloss', 'chest'); add(solid(lambda p: ell(p, (0, .612, -.165), (.13, .035, .06)), (-.16, .56, -.25), (.16, .67, -.08), .0125), '#d9a418', 'gloss', 'chest')
        cp = lambda p: smax(smax(headf(p) - .024, -rot(p, (0, HY + .155, -.09), ax=.5)[:, 1], .012), ell(p, (0, HY + .22, -.1), (.19, .2, .2)), .015); add(solid(cp, (-.2, HY + .08, -.28), (.2, HY + .3, .2), .0125), Y, 'gloss', 'head'); add(tube([(-.1, HY + .222, .0), (0, HY + .243, .012), (.1, HY + .222, .0)], .008, 7, 4), '#e0a91c', 'gloss', 'head')
        [button(f, .0, y, .0145, '#fff6e2') for y in (.485, .4, .315)]; line(f, [(.026, .54), (.028, .4), (.03, .22)], .003, '#dba51a', to='gloss'); strings(f, '#fff6e2', .05, .465)
        for s in (-1, 1): line(f, [(s * .1, .34), (s * .13, .318), (s * .16, .285)], .0065, '#dba51a', to='gloss')
        shoes(Y, '#e0a91c', 'boot'); res.update(skirt=.55, nocull=1)

    if name == 'mouse':
        f = piece(top_(.022, .285, .565, .93, .017), (-.46, .2, -.24), (.46, .6, .24), '#a9d3dd'); cuffs('#95c4d0', .92, .017, .013); add(tube([(np.sin(a) * .213, .293, np.cos(a) * .192) for a in np.linspace(0, 6.3, 25)], .0135, 8, 1), '#95c4d0', 'cloth', 'hips'); hood('#a9d3dd', '#8dbcc8'); strings(f, '#e4f1f2'); line(f, [(-.08, .39), (-.1, .335), (-.1, .312), (.1, .312), (.1, .335), (.08, .39), (-.08, .39)], .0045, '#8dbcc8')
        piece(lambda p: smax(smin(leg(p, .025), smax(torso(p) - .012, p[:, 1] - .31, .01), .03), .152 - p[:, 1], .012), (-.32, .13, -.3), (.32, .34, .3), '#33507e', bone='skirt'); shoes('#d13a32', '#fbf4e6', 'lace'); socks('#fffaf0', .118); hp = lambda p: rot(p, (.02, HY + .125, .01), ax=-.1, az=-.12)
        ct = lambda p: (lambda q: smax(ell(q, (0, .0, -.01), (.226, .16, .228)), -q[:, 1] - .05, .012))(hp(p)); add(solid(ct, (-.26, HY + .05, -.28), (.3, HY + .34, .27), .0125), lambda p: mix(np.tile(lin('#d8362e'), (len(p), 1)), lin('#a8241f'), ss(.93, .985, np.abs(np.cos(np.arctan2(hp(p)[:, 0], hp(p)[:, 2]) * 3)))), 'gloss', 'head'); vz = lambda p: (lambda q: smax(np.abs(q[:, 1] - .008 + (q[:, 2] - .15) * .32 + q[:, 0] ** 2 * 1.3) - .009, np.hypot(q[:, 0] / 1.2, q[:, 2] - .175) - .15, .01))(hp(p)); add(solid(lambda p: np.maximum(vz(p), .06 - hp(p)[:, 2]), (-.26, HY + .0, .06), (.3, HY + .26, .4), .0105), '#b92a25', 'gloss', 'head'); add(ball((.036, HY + .278, .01), (.018, .011, .018), 10, 7), '#fbf4e6', 'gloss', 'head')
        Q = lambda m, c: add(m, c, 'prop'); c0 = A3(-.19, .15, .04); Q(tube([(-.185, -.05, .035), tuple(c0)], .006, 7, 1), '#fff6e6'); Q(ball(c0 + A3(0, .035, 0), (.052, .052, .0155), 20, 10), '#fbe3d8'); [Q(tube([c0 + A3(np.cos(t) * r_(t), .035 + np.sin(t) * r_(t), s * .0145) for t in np.linspace(0, 13, 40)], .0056, 6, 1), '#ec5f72') for s in (-1, 1) for r_ in [lambda t: .006 + t * .0031]]; res['hold'] = 'R'

    if name == 'sheep':
        V = '#c3a3e0'; b = piece(top_(.016, .36, .565, .3, .02), (-.3, .3, -.22), (.3, .6, .22), V); piece(skirt(.16, .42, .172, .245, .005, 8), (-.34, .14, -.34), (.34, .45, .34), V, bone='skirt'); add(tube([(np.sin(t) * .192, .408, np.cos(t) * .176) for t in np.linspace(0, 6.3, 25)], .0135, 8, 1), '#b18fd2', 'cloth', 'chest'); collar(b, '#fffaf0'); [button(b, 0, .5 - j * .035, .0085, '#8f6fb5') for j in range(2)]; [add(tube([front(b, 0, .528) + A3(0, 0, .012), front(b, s * .028, .508) + A3(0, 0, .012), front(b, s * .022, .488) + A3(0, 0, .009)], [.007, .009, .006], 7, 3), '#a884cc', 'cloth', 'chest') for s in (-1, 1)]
        shoes('#d9a273', '#b9804f', 'mary', '#cf9563'); socks('#fffaf0'); bg = A3(HN[0] + .02, .24, .085); q_ = lambda m, c: add(m, c, 'cloth', 'foreL'); q_(solid(lambda p: rbox(p - bg, (0, 0, 0), (.085, .09, .026), .02), tuple(bg - .12), tuple(bg + .12), .0115), '#f6e3bd'); [q_(tube([bg + A3(-.045, .085, s * .018), bg + A3(-.042, .16, s * .016), bg + A3(-.02, .205, s * .01), bg + A3(.01, .2, s * .012), bg + A3(.045, .085, s * .018)], .0065, 7, 4), '#ead09c') for s in (-1, 1)]; z = .0275
        q_(ball(bg + A3(.004, -.012, z), (.032, .028, .004), 14, 8), '#e0b27c'); [q_(ball(bg + A3(.004 + s * .024, .014, z - .001), (.011, .011, .004), 10, 6), '#e0b27c') for s in (-1, 1)]; q_(ball(bg + A3(.004, -.021, z + .003), (.013, .01, .003), 10, 6), '#fbeed4'); [q_(ball(bg + A3(.004 + x, y, z + .004), r, 8, 6), '#5a3a26') for x, y, r in ((-.011, -.007, .0032), (.011, -.007, .0032), (0, -.016, .0036))]
        for x, y, r in ((-.05, .045, .0085), (.055, .03, .0065), (-.052, -.055, .0065)): [q_(ball(bg + A3(x + np.cos(t) * r, y + np.sin(t) * r, z), (r * .7, r * .7, .003), 8, 5), '#a987d6') for t in np.arange(5) * 1.2566]; q_(ball(bg + A3(x, y, z + .002), (r * .4, r * .4, .003), 8, 5), '#fbe38a')
        res.update(skirt=.6)

    if name == 'tora':
        t = piece(top_(.012, .3, .56, .1, .01), (-.32, .28, -.3), (.32, .59, .3), '#fbf4e6'); gap = lambda p: np.where(p[:, 2] > 0, np.interp(p[:, 1], [.3, .5, .57], [.1, .072, .045]) - np.abs(p[:, 0]), -1); G_ = '#5a5450'
        J = lambda p: smin(smax(smax(smax(torso(p) - .032, .275 - p[:, 1], .012), p[:, 1] - .572, .012), gap(p), .012), smax(arm(p, .024), along(p) - .5, .012), .02); piece(J, (-.46, .2, -.26), (.46, .61, .26), G_); piece(lambda p: smax(smin(leg(p, .022), smax(torso(p) - .014, p[:, 1] - .32, .01), .03), .075 - p[:, 1], .012), (-.28, .05, -.24), (.28, .35, .24), '#4a3733', bone='skirt'); shoes('#4b3222', '#2f1f16', 'boot2')
        cuffs('#6b6460', .47, .028, .014)
        for s in (-1, 1): add(tube([(s * .062, .5, .17), (s * .1, .55, .155), (s * .145, .582, .07), (s * .14, .59, -.03), (s * .06, .588, -.12), (0, .586, -.13)], [.016, .031, .028, .024, .022, .022], 9, 4), '#6b6460', 'cloth', 'chest'); line(J, [(s * .135, .45), (s * .16, .447), (s * .185, .44)], .0075, '#4a4542', bone='chest'); [button(J, s * .11, y, .0075, '#2f2a28') for y in (.46, .4, .34)]
        res['hold'] = 'X'
    c = lambda p: np.min([f(p) for f in cov], axis=0) if cov else None
    res['cover'] = (lambda p: np.maximum(c(p), .0)) if res.get('nocull') else c; return res

def basket(add, tube, ball, solid, turn, rbox):
    """白兔的編織籃，掛在前面"""
    by = -.075; wv = lambda p: mix(np.tile(lin('#d99a4a'), (len(p), 1)), lin('#9a6222'), ss(-.2, .8, np.sin(np.arctan2(p[:, 0], p[:, 2] - .035) * 22) * np.sign(np.sin((p[:, 1] - by) * 150))) * .6)
    E = lambda p, k=1.: np.hypot(p[:, 0], (p[:, 2] - .035) * 1.45); f = lambda p: smax(smax(smax(E(p) - (.135 + (p[:, 1] - by) * .35), by - .052 - p[:, 1], .014), p[:, 1] - by - .048, .008), -np.maximum(E(p) - (.118 + (p[:, 1] - by) * .35), by - .035 - p[:, 1]), .006)
    add(solid(f, (-.19, by - .07, -.09), (.19, by + .07, .17), .0095, 1, 1), wv)
    for y, r in ((.046, .152), (.036, .149), (-.05, .118)): add(tube([(np.sin(t) * r, by + y, .035 + np.cos(t) * r / 1.45) for t in np.linspace(0, 6.3, 29)], .009, 7, 1), '#cf8d3c')
    for x, z, h, c, a, w in ((-.02, .04, .085, '#86b9b5', .1, .042), (.05, .045, .062, '#7fae9b', -.18, .034)): add(turn(solid(lambda p: rbox(p, (0, 0, 0), (w, h, .012), .006), (-w - .02, -h - .02, -.03), (w + .02, h + .02, .03), .009, 1), (0, 0, 0), az=a, ax=-.2, by=(x, by + .06, z)), c)
    for x, z, y, c, a in ((-.075, .055, .11, '#c9984a', .3), (-.05, .075, .085, '#fff3e2', .15), (.085, .03, .125, '#fff3e2', -.22), (.105, .045, .11, '#f0c94e', -.3), (-.02, .085, .065, '#f08fa0', .12)): add(tube([(x, by, z), (x - np.sin(a) * y, by + y, z)], .0105, 8, 1), c); add(tube([(x - np.sin(a) * y, by + y, z), (x - np.sin(a) * (y + .02), by + y + .02, z)], [.009, .003], 8, 1), c)

def apron(pk_, torso, leg, arm, weigh, top4):
    """嚕嚕的圍裙：先貼著身體放，裙襬多留一點布，再讓它垂下來"""
    from animals import tube, ball
    nu, nv = 40, 44; Y1, Y0 = .535, .15; ys = np.linspace(Y1, Y0, nv); pts = np.zeros((nv, nu, 3)); body = lambda p: smin(torso(p), leg(p), .03)
    def rad(a, y):
        r = .36
        for _ in range(60):
            d = body(np.array([[np.sin(a) * r, y, np.cos(a) * r]]))[0]
            if d < .0005: break
            r -= max(d * .7, .0008)
        return r
    for j, y in enumerate(ys):
        hw = np.interp(-y, [-Y1, -.47, -.42, -.385, -Y0], [.60, .74, 1.1, 1.42, 1.5]); yy = max(y, .315); al = np.linspace(-hw, hw, nu); base = np.array([rad(a, yy) for a in al]); fl = max(0, .37 - y)
        for i, a in enumerate(al): r = base[i] + .016 + fl * .13 + fl * .025 * np.sin(a * 6 + .6); pts[j, i] = (np.sin(a) * r, y, np.cos(a) * r)
    F = [[j * nu + i, (j + 1) * nu + i, (j + 1) * nu + i + 1, j * nu + i + 1] for j in range(nv - 1) for i in range(nu - 1)]; uv = np.array([[i / (nu - 1), 1 - j / (nv - 1)] for j in range(nv) for i in range(nu)]); ap = obj('apron', pts.reshape(-1, 3), F, uv)
    cp, cF = grid(body, (-.24, -.02, -.22), (.24, .66, .24), .016); co = obj('col', cp, cF); active(co); bpy.ops.object.modifier_add(type='COLLISION'); co.collision.thickness_outer = .012; co.collision.cloth_friction = 12
    vg = ap.vertex_groups.new(name='pin')
    for j in range(nv):
        for i in range(nu):
            y = ys[j]; w = 1.0 if j < 2 else (1.0 if abs(y - .385) < .008 else (.35 if y > .385 else 0))
            if w: vg.add([j * nu + i], w, 'REPLACE')
    active(ap); bpy.ops.object.modifier_add(type='CLOTH'); m = ap.modifiers[-1]; s = m.settings; s.quality = 10; s.mass = .25; s.tension_stiffness = 18; s.compression_stiffness = 18; s.shear_stiffness = 6; s.bending_stiffness = .5; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1; s.time_scale = .8; m.collision_settings.distance_min = .006; m.collision_settings.use_self_collision = False; m.point_cache.frame_end = 40
    sc = bpy.context.scene; sc.frame_end = 40
    for fr in range(1, 41): sc.frame_set(fr); bpy.context.view_layer.update()
    apply_all(ap); sub = ap.modifiers.new('s', 'SUBSURF'); sub.levels = 1; so = ap.modifiers.new('t', 'SOLIDIFY'); so.thickness = .007; so.offset = 1; apply_all(ap); p_, n_, t_, uv_ = read(ap)
    def put(nm, p, n, t, c, uv=None): W = weigh(p, True, .55); q = ('armL', 'armR', 'foreL', 'foreR'); W[:, 1] += W[:, [3, 4, 5, 6]].sum(1); W[:, 3:7] = 0; J, w4 = top4(W); pk_.mesh(nm, p, n, t, np.tile(c, (len(p), 1)), uv=uv, j=J, w=w4)
    put('apron', p_, n_, t_, lin('#ffffff'), uv_); st = lin('#d3b083'); fr = lambda a, y, u=.018: (np.sin(a) * (rad(a, y) + u), y, np.cos(a) * (rad(a, y) + u))
    parts = []
    for sg in (-1, 1): parts += [tube([fr(sg * .52, .505, .022), fr(sg * .6, .535, .02), (sg * .115, .578, .075), (sg * .118, .592, -.01), (sg * .085, .57, -.1), (sg * .05, .5, -.145), (sg * .1, .4, -.165)], [.0145, .0145, .0135, .013, .013, .013, .013], 8, 4)]
    cat = lambda L: (np.concatenate([x[0] for x in L]), np.concatenate([x[1] for x in L]), np.concatenate([x[2] + sum(len(y[0]) for y in L[:i]) for i, x in enumerate(L)]))
    put('apron.neck', *cat(parts), st); put('apron.waist', *tube([fr(a, .39, .014) for a in np.linspace(1.36, 2 * np.pi - 1.36, 19)], .0125, 8, 3), st)
    b = rad(np.pi, .39); by = -b - .014; put('apron.bow', *cat([tube([(0, .39, by), (s * .03, .42, by - .018), (s * .075, .425, by - .02), (s * .085, .395, by - .018), (s * .045, .382, by - .02), (0, .39, by - .012)], .0105, 7, 4) for s in (-1, 1)] + [tube([(0, .39, by - .01), (s * .02, .345, by - .018), (s * .036, .3, by - .016)], .0095, 7, 3) for s in (-1, 1)]), st)
    put('apron.btn', *cat([ball(np.array(fr(s * .52, .505, .036)), (.0185, .0185, .008), 16, 9) for s in (-1, 1)]), lin('#d2903f'))
