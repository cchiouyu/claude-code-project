/* 每天的雜事：打掃地板，還有跳舞。
   地板：客人會踩泥腳印（下雨天最多）、灑出珍珠奶茶、掉紙屑。走過去按三下弄乾淨，口碑加一點。
   放著不管：踩過去的客人會嫌髒，奶茶還會讓人滑倒，口碑都會掉。打烊前會停下來等你弄乾淨。
   跳舞：隨時能按，再按換一招，一走路就停。在逛的客人會跟著跳，每個人第一次跳口碑加一點點。 */
const DIRT = { mud: { b: '腳印', v: '拖', n: '泥腳印', t: '踩了一地泥腳印' }, drink: { b: '奶茶灑了', v: '拖', n: '打翻的奶茶', t: '把珍珠奶茶灑在地上' }, paper: { b: '紙屑', v: '掃', n: '紙屑', t: '掉了一地紙屑' } };
let dirt = [], wiped = [], mopG = null, mopB = null;

/* ---- 哪位客人會弄髒（key 是第幾位客人） ---- */
function planDirt(n) {
  const o = {}; if (S.day === 1) return { 2: 'mud' }; const rain = S.ev === 'rain', k = clamp(Math.round(n * 0.24), 2, 5 + (S.lots || 0)) + (rain ? 2 : 0), l = rain ? ['mud', 'drink', 'mud', 'mud', 'paper', 'mud', 'mud'] : shuffle(['mud', 'drink', 'paper']).concat(shuffle(['drink', 'paper'])); while (l.length < k) l.push(any(['mud', 'drink', 'paper']));
  for (let i = 0; i < k; i++) o[Math.min(n - 1, (i + 0.15 + R2() * 0.7) * n / k | 0)] = l[i]; return o;
}
const okSpot = (x, z) => x > 0.45 && z > 0.45 && free(x, z) && free(x + 0.16, z) && free(x - 0.16, z) && dirt.every(d => Math.hypot(d.x - x, d.z - z) > 0.75) && ZP.every(p => Math.hypot(p.x - x, p.z - z) > 0.42);
function dirtSpot(c, r0, r1) { for (let i = 0; i < 50; i++) { const a = R2() * TAU, r = rr2(r0, r1), x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; if (okSpot(x, z) && path(P.x, P.z, x, z)) return [x, z]; } return null; }

/* ---- 樣子 ---- */
const decal = (t, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -HP; m.renderOrder = 2; return m; };
const once = f => { let t; return () => t || (t = f()); };
const mudT = once(() => tx(cv(256, 512, g => { g.fillStyle = '#5a3a20'; for (let i = 0; i < 6; i++) { g.save(); g.translate(i % 2 ? 176 : 80, 470 - i * 84); g.rotate(i % 2 ? 0.14 : -0.14); g.globalAlpha = 0.92 - i * 0.07; el(g, 0, 10, 29, 24); g.fill(); for (let k = 0; k < 4; k++) { el(g, (k - 1.5) * 21, -22 - (k % 3 ? 11 : 0), 9.5, 12.5); g.fill(); } g.restore(); } g.globalAlpha = 0.5; for (let i = 0; i < 34; i++) { el(g, 20 + (i * 73) % 216, 14 + (i * 131) % 484, 2 + i % 4); g.fill(); } })));
const teaT = once(() => tx(cv(384, 384, g => { const blobs = (d, c) => { g.fillStyle = c; for (const [x, y, r, q] of [[180, 190, 112, 92], [262, 226, 72, 60], [112, 250, 66, 50], [214, 116, 62, 50], [92, 150, 34, 28], [318, 150, 20, 17], [300, 306, 24, 18], [60, 312, 14, 11]]) { el(g, x, y, Math.max(0, r + d), Math.max(0, q + d)); g.fill(); } }; blobs(5, '#8a5a34'); blobs(0, '#c99763'); g.globalAlpha = 0.5; blobs(-13, '#dcb07c'); g.globalAlpha = 1; for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 20 + i * 7, x = 190 + Math.cos(a) * r, y = 200 + Math.sin(a) * r * 0.75; g.fillStyle = '#2a1610'; el(g, x, y, 11); g.fill(); g.fillStyle = '#ffffffb0'; el(g, x - 3.5, y - 4, 2.8); g.fill(); } g.strokeStyle = '#fff6e2c0'; g.lineCap = 'round'; g.lineWidth = 7; for (const [x, y, r, a] of [[180, 190, 84, 3.6], [262, 226, 50, 4.0], [112, 250, 42, 3.4]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, a, a + 0.75); g.stroke(); } })));
function cupModel() { const b = new Batch(); b.lathe(0, 0, 0, [[0, 0], [0.05, 0], [0.068, 0.19]], col('#c9925c'), { seg: 24, cap: 0 }); b.lathe(0, 0.187, 0, [[0.072, 0], [0.072, 0.014], [0, 0.016]], col('#fbf4e4'), { seg: 24 }); b.lathe(0, 0.055, 0, [[0.0575, 0], [0.064, 0.075]], col('#b8271f'), { seg: 24, cap: 0 }); b.tube([[0.012, 0.12, 0], [0.03, 0.3, 0.01]], 0.0095, col('#2f6fb5'), 8); const g = solo(b, MAT.itemG); g.children[0].rotation.set(HP, 0, 0); g.children[0].position.y = 0.07; return g; }
/* 紙屑分三堆，掃一下少一堆 */
function scraps() { const o = new T.Group(), c = ['#fbf4e4', '#f3c25e', '#e2705f', '#8fbf9a', '#fbf4e4', '#8fb4d8', '#fbf4e4']; for (let k = 0; k < 3; k++) { const b = new Batch(); for (let i = 0; i < 8; i++) { const a = R2() * TAU, r = 0.05 + R2() * 0.34; push(Math.cos(a) * r, 0.012 + R2() * 0.02, Math.sin(a) * r, R2() * TAU, rr2(-0.35, 0.35)); b.box(0, 0, 0, rr2(0.05, 0.11), 0.004, rr2(0.035, 0.08), col(c[(i + k * 3) % 7]), { r: 0.001 }); pop(); } const q = new T.Mesh(b.geo(), MAT.itemP); q.castShadow = true; o.add(q); } return o; }
function mopModel() { const b = new Batch(); b.tube([[-0.27, 0.16, -0.02], [-0.02, -0.02, 0.05], [0.2, -0.19, 0.12]], 0.015, col('#c98d4e'), 8); /* 木柄灰布，照設計包 */ push(0.21, -0.2, 0.12, 0, -0.2); b.box(0, -0.01, 0, 0.15, 0.045, 0.055, col('#c98d4e'), { r: 0.014 }); for (let i = 0; i < 13; i++) { const x = (i - 6) * 0.012; b.tube([[x, -0.03, 0], [x * 1.7, -0.11, 0.025 * Math.sin(i * 2)], [x * 2.7, -0.19, 0.05 * Math.sin(i * 2.4)]], [0.014, 0.02, 0.017], col(i % 2 ? '#c9c2ba' : '#aba39b'), 6); } pop(); return solo(b, MAT.itemP); }

/* ---- 弄髒 ---- */
function makeDirt(k, x, z, ry, c) {
  const g = new T.Group(), e = document.createElement('button'), d = { k, x, z, g, c, t: 0, hp: 3, a: 0, n: 0, el: e }; if (k === 'paper') g.add(d.bits = scraps()); else g.add(d.m = decal(k === 'mud' ? mudT() : teaT(), k === 'mud' ? 0.62 : 0.86, k === 'mud' ? 1.2 : 0.86)); if (k === 'drink') { d.cup = cupModel(); d.cup.position.set(0.3, 0, 0.26); d.cup.rotation.y = 2.5; g.add(d.cup); }
  g.position.set(x, 0.009, z); g.rotation.y = k === 'mud' ? ry + Math.PI : R2() * TAU; scene.add(g); e.className = 'dot dirty'; e.hidden = true; e.setAttribute('aria-label', `${DIRT[k].b}，點一下去${DIRT[k].v}地`); e.onclick = () => { e.blur(); if (S.aim) return; Snd.pop(); mop(d); }; $('bubs').appendChild(e); dirt.push(d);
  D.dn = (D.dn || 0) + 1; Snd[{ mud: 'squish', drink: 'splash', paper: 'paper' }[k]](); if (c) { if (k === 'drink') { c.a.sadT = 1.2; say(c, '啊，灑了…', 1.6); } toast(`${look(c)}${DIRT[k].t}了${k === 'drink' ? '，會害人滑倒' : ''}。有空去${DIRT[k].v}乾淨`, 2800); } return d;
}
function choreStep(dt) {
  if (S.vent) return; for (const c of custs) {
    if (c.mess && !c.out && dirt.length < 5 + Math.min(3, S.lots || 0)) { const k = c.mess; if (k === 'mud') { const r = Math.hypot(c.x - (c.dx || 3.2), c.z - 0.62); if (c.z > 0.7 && (r > c.md || c.st === 'browse')) { const p = okSpot(c.x, c.z) ? [c.x, c.z] : c.st === 'browse' ? dirtSpot(c, 0.4, 1) : 0; if (p) { c.mess = 0; makeDirt(k, p[0], p[1], c.ry, c); } else if (c.st === 'browse') c.mess = 0; } } else if (c.st === 'browse' && c.t < 1.1 && c.x > 0.4) { const p = dirtSpot(c, 0.42, 0.9); c.mess = 0; if (p) makeDirt(k, p[0], p[1], 0, c); } }
    if (c.role === 'kid' || c.st !== 'go' || !c.path || c.hold > 0) continue; for (const d of dirt) { if (d.hp < 1 || (c === d.c && d.t < 5) || Math.hypot(c.x - d.x, c.z - d.z) > (d.k === 'mud' ? 0.3 : 0.34)) continue; if (d.k === 'drink') { if (d.t > 1.5 && !c.slip) { slip(c, d); break; } } else if (d.t > 6 && !c.yuck) yuck(c, d); }
  } for (const d of dirt) d.t += dt;
}
/* 踩到奶茶：一屁股坐下去，過一下自己站起來 */
function slip(c, d) {
  const a = c.a, w = glance(c, 'slip') ? 0.45 : 0; c.slip = 1; c.hold = 2.5 + w; D.slip++; if (d.n++ < 4) rep(-0.06); const on = () => custs.includes(c);
  const fall = () => { a.sit = 1; a.fall = 0.6; a.happy = 0; a.sadT = 2.2; Snd.slip(); burst(c.x, 0.5, c.z, '#ffffff', 12); if (!glanceOn()) pow({ x: c.x - Math.cos(CAM.yaw) * 0.75, y: 0.5, z: c.z - Math.sin(CAM.yaw) * 0.75 }, '滑倒！'); };
  if (w) after(w, () => on() && fall()); else fall(); /* 等畫面切過去再滑，才看得到 */
  after(w + 0.3, () => on() && say(c, any(['哎喲！', '好滑！', '我的屁股…']), 1.5)); after(w + 2.2, () => { if (on() && c.st !== 'rude') a.sit = 0; }); toast(`${look(c)}踩到奶茶滑倒了，口碑掉了一點。快去拖乾淨`, 3000);
}
function yuck(c, d) { c.yuck = 1; if (glance(c, 'dirt')) c.hold = 1.9; c.a.sadT = 1.4; if (d.n++ < 4) rep(-0.03); say(c, any(d.k === 'mud' ? ['地板好髒…', '踩到泥巴了'] : ['地上都是紙屑…', '地板好髒…']), 1.7); if ((S.yk = (S.yk || 0) + 1) < 4) toast(`${look(c)}嫌地板髒，口碑掉了一點。有空就去${DIRT[d.k].v}乾淨`, 2600); }

/* ---- 打掃 ---- */
const dirtNear = () => { const f = d => Math.hypot(d.x - P.x, d.z - P.z); return P.go && dirt.includes(P.go.d) ? P.go.d : dirt.slice().sort((a, b) => f(a) - f(b))[0]; }, atDirt = d => Math.hypot(d.x - P.x, d.z - P.z) < 0.85;
function dirtAct(d) { const k = DIRT[d.k], end = !arr.length && !custs.length, at = atDirt(d) && !P.go; return { why: at ? `${k.v}掉${k.n}，再按 ${d.hp} 下就乾淨` : end ? `要打烊了，把地板弄乾淨（剩 ${dirt.length} 處）` : `地上有${k.n}，去${k.v}乾淨`, label: at ? k.v + '一下' : `去${k.v}地`, f: () => mop(d), at: d }; }
/* 站在髒的地方旁邊，不要踩在上面 */
function standBy(d) { return nearBy(P, d, 0.52) || d; }
function mop(d) {
  if (S.st !== 'open' || S.aim || !dirt.includes(d)) return; if (!atDirt(d)) return task(() => { const s = standBy(d); if (goTo(s.x, s.z, () => mop(d))) P.go.d = d; }); if (P.box) return toast('先把手上這箱放好', 1500);
  if (S.t < (S.mopT || 0)) return; S.mopT = S.t + 0.24; P.go = null; danceOff(); holdMop(d.k === 'paper'); P.face = aim2(P, d); if (CAM.fp) P.ry = P.face; lulu.mop = 0.4; if (swipe(d)) { rep(0.03); lulu.happy = 0.7; }
}
/* 掃一下。掃乾淨了就回傳 true（工讀生也用這個） */
function swipe(d) {
  d.hp--; Snd[d.k === 'paper' ? 'sweep' : 'mop'](); burst(d.x, 0.08, d.z, d.k === 'paper' ? '#ffe9a8' : '#bfe6ff', 7); if (d.hp) return false;
  dirt = dirt.filter(q => q !== d); wiped.push(d); d.el.remove(); D.mop++; after(0.12, () => Snd.shine()); burst(d.x, 0.15, d.z, '#ffffff', 16); pow({ x: d.x, y: 0.2, z: d.z }, '乾淨！'); if (!dirt.length && !arr.length && !custs.length) toast('地板全部乾淨，可以打烊了', 2200); return true;
}
function holdMop(br) { const o = lulu.hand.children[0]; S.mopOff = S.t + 1; if (mopG && o === mopG && mopG.br === br) return; if (o !== mopG || !mopG) mopB = o || null; mopG = br ? broomModel() : mopModel(); mopG.br = br; setHand(lulu, mopG); }
function dropMop() { if (!mopG) return; if (lulu.hand.children[0] === mopG) setHand(lulu, mopB); mopG = mopB = null; lulu.hand.rotation.set(0, 0, 0); }
/* 打烊前等你掃地。站著不動 15 秒就直接關門 */
function closing(dt) { if (!dirt.length && !webLeft()) return true; if (!P.go && lulu.amp < 0.2 && S.t > Math.max(S.mopT || 0, S.pkT || 0) + 0.8) S.shutW += dt; return S.shutW > 15; }
function dropDirt(d) { scene.remove(d.g); d.el.remove(); if (d.m) { d.m.geometry.dispose(); d.m.material.dispose(); } if (d.bits) d.bits.children.forEach(m => m.geometry.dispose()); }
function clearDirt() { dirt.concat(wiped).forEach(dropDirt); dirt = []; wiped = []; if (lulu) { dropMop(); danceOff(); } }
function chorePost(dt) {
  for (const d of dirt.concat(wiped)) { d.a = lerp(d.a, [0, 0.36, 0.68, 1][d.hp], 1 - Math.exp(-dt * 8)); if (d.m) d.m.material.opacity = d.a * 0.94; if (d.bits) d.bits.children.forEach((m, i) => { const v = clamp(d.a * 3.1 - i, 0, 1); m.visible = v > 0.05; m.scale.setScalar(Math.max(0.01, v)); }); if (d.cup) d.cup.scale.setScalar(Math.max(0.01, d.hp > 1 ? Math.min(1, d.a * 1.5) : d.a * 1.5)); } for (const d of wiped.slice()) if (d.a < 0.02) { dropDirt(d); wiped = wiped.filter(q => q !== d); }
  if (mopG) { if (lulu.mop > 0) lulu.hand.rotation.y = Math.sin(lulu.mop / 0.4 * TAU) * 0.55; else lulu.hand.rotation.y = 0; if (S.t > S.mopOff || S.st !== 'open' || lulu.hand.children[0] !== mopG) dropMop(); }
}

/* ---- 跳舞 ---- */
const MOVES = ['扭屁股', '揮揮手', '轉圈圈', '跳跳跳'];
function danceBtn() {
  if (S.st !== 'open') return; if (P.box) return toast('先把手上這箱放好', 1500); dropMop(); if (lulu.holdT) return toast('手上有東西，先拿去還給客人', 1800); S.aim = 0; P.go = null; if (CAM.fp) view(); const f = !S.dance; S.dance = (S.dance || S.dlast || 0) % 4 + 1; S.dlast = S.dance; S.dt = S.t; if (f) lulu.beat = 0; Snd.dance = true; Snd.pop(); lulu.base = 'joy'; lulu.madT = 0; unspin(lulu); pow({ x: P.x, y: 1.5, z: P.z }, MOVES[S.dance - 1] + '！');
  if (f) { $('toast').classList.remove('on'); const c = custs.filter(hot).sort((a, b) => a.pat - b.pat)[0]; if (c && !c.prob?.found) after(0.9, () => { if (S.dance && custs.includes(c) && hot(c)) say(c, any(c.a.rage ? ['還有心情跳舞？！', '先過來幫我啦！'] : ['好可愛，可是先幫我啦', '哈哈，輪到我了嗎？']), 2.2); }); }
}
const unspin = a => { if (a === lulu && a.spin) P.ry += a.spin; a.spin = 0; };
function danceOff() { if (!S.dance) return; S.dance = 0; Snd.dance = false; unspin(lulu); lulu.dance = 0; if (lulu.base === 'joy') lulu.base = 'smile'; custs.forEach(c => stopJig(c.a)); }
const stopJig = a => { if (!a.dance) return; a.dance = 0; a.spin = 0; if (a.base === 'joy') a.base = 'smile'; };
function danceStep(dt, sp) {
  if (!S.dance) return; if (sp || S.st !== 'open' || S.aim || P.box) return danceOff(); lulu.beat = Snd.live ? Snd.beat : lulu.beat + dt * 92 / 60; if (S.t - S.dt > 8) { S.dance = S.dlast = S.dance % 4 + 1; S.dt = S.t; unspin(lulu); }
  P.face = Math.atan2(Math.sin(CAM.yaw), -Math.cos(CAM.yaw)); jig(lulu, S.dance, lulu.beat); if (S.t - S.dt > 0.5 && Math.floor(lulu.beat) !== S.dbt) { S.dbt = Math.floor(lulu.beat); if (S.dbt % 2) burst(P.x, 0.15, P.z, '#ffd36a', 4); }
  for (const c of custs) { const on = c.st === 'browse' && !c.rk && !c.role && !c.wait && (c.jt || 0) < 4 && Math.hypot(c.x - P.x, c.z - P.z) < 3.6; if (!on) { stopJig(c.a); continue; } c.jt = (c.jt || 0) + dt; c.t += dt; c.face = aim2(c, P); c.a.base = 'joy'; jig(c.a, S.dance, lulu.beat); if (!c.jig) { c.jig = 1; D.jig = (D.jig || 0) + 1; like(c, 1); rep(0.02); say(c, any(['一起跳！', '好可愛！', '我也會！']), 1.6); } }
}
function jig(a, m, b) { a.dance = m; a.beat = b; a.spin = m === 3 ? ss(0, 2, b % 4) * TAU : 0; }
/* 接在 animate 最後面。b：骨架，k：跳得多投入（0～1），H：手上有沒有東西 */
function danceMove(a, b, k, H) {
  const p = a.beat * Math.PI, s = Math.sin(p), q = Math.abs(s), A_ = k * (1 - H), R = (o, x, y, z, w = k) => { o.rotation.x = lerp(o.rotation.x, x, w); o.rotation.y = lerp(o.rotation.y, y, w); o.rotation.z = lerp(o.rotation.z, z, w); }, hx = v => { b.hips.position.x = b.hips.userData.r.x + v * k; }, legs = (x, y, z = 0) => { R(b.legL, x, 0, -z); R(b.legR, y, 0, z); }; b.tail1.rotation.y = lerp(b.tail1.rotation.y, Math.sin(p * 2) * 0.7, k);
  const U = (y = 0, z = 0) => { const [l, r] = a.up; R(b.armL, ...l[0], A_); R(b.armR, ...r[0], A_); R(b.foreL, l[1][0] + y, l[1][1], l[1][2] + z, A_); R(b.foreR, r[1][0] + y, r[1][1], r[1][2] + z, A_); }; // 兩手舉高，照設計包的跳舞圖
  if (a.dm === 1) { hx(s * 0.06); b.hips.rotation.z += s * 0.24 * k; b.chest.rotation.z -= s * 0.3 * k; b.hips.position.y -= (1 - q) * 0.02 * k; b.head.rotation.z += s * 0.12 * k; legs(0, 0, 0.1); R(b.armL, -1.25 + s * 0.55, 0, -0.35, A_); R(b.armR, -1.25 - s * 0.55, 0, 0.35, A_); R(b.foreL, -1.1, 0, 0, A_); R(b.foreR, -1.1, 0, 0, A_); }
  if (a.dm === 2) { hx(s * 0.03); b.hips.position.y += q * 0.025 * k; b.chest.rotation.z += s * 0.16 * k; b.head.rotation.z += s * 0.2 * k; legs(-Math.max(0, s) * 0.7, -Math.max(0, -s) * 0.7); U(0, -s * 0.35); }
  if (a.dm === 3) { const f = a.beat % 4 < 2; hx(0); b.hips.position.y += q * 0.045 * k; legs(f ? -0.35 * q : 0, 0, 0.06); if (f) { R(b.armL, -0.3, 0, 1.0, A_); R(b.armR, -0.3, 0, -1.0, A_); R(b.foreL, -0.1, 0, 0, A_); R(b.foreR, -0.1, 0, 0, A_); } else { U(q * 0.3); } }
  if (a.dm === 4) { hx(0); b.hips.position.y += q * 0.13 * k; legs(-0.1, -0.1, q * 0.42); R(b.armL, -0.2, 0, 0.7, A_); R(b.armR, -0.2, 0, -0.7, A_); R(b.foreL, -0.15, 0, 0, A_); R(b.foreR, -0.15, 0, 0, A_); const A = A_ * q; for (const [i, l] of ['L', 'R'].entries()) { R(b['arm' + l], ...a.up[i][0], A); R(b['fore' + l], ...a.up[i][1], A); } }
}
