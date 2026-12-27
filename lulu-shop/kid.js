/* 放任小孩的家長：小孩滿店跑、亂丟東西、在地上畫畫，家長只顧著滑手機。
   怎麼處理由玩家選（ACTS）。膠帶只會砸到家長，小孩不會被打。
   「我要發洩」（S.vent）：一組接一組來，不扣口碑、不存檔，怒氣歸零就結束。 */
let KD = null, says = [], tws = []; const KIDS = {}, PASPOT = [2.25, 1.15];
const kidOn = () => !!KD && !KD.over && !KD.busy && KD.p.st === 'pa', planKid = () => S.day === 2 || (S.day > 2 && R2() < (has('u_notice') ? 0.25 : 0.5) * (lv() ? 1.4 : 1)) ? [{ t: S.len * rr2(0.28, 0.6), i: 99, kid: 1 }] : [];
const tw = (d, f, done) => tws.push({ t: 0, d, f, done }), aim2 = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

/* ---- 小模型 ---- */
function phoneModel() { const b = new Batch(), s = new Batch(); b.box(0, 0, 0, 0.088, 0.16, 0.012, col('#22262e'), { r: 0.005 }); b.ball(0.024, 0.135, 0.007, 0.009, 0.009, 0.003, col('#7d8794'), { seg: 10, n: 6 }); push(0, 0.08, -0.0068, Math.PI); s.quad(0, 0, 0, 0.076, 0.142, AT.white, { c: col('#bfe6ff', 1.3) }); pop(); const g = solo(b, MAT.itemG), o = new T.Group(); g.add(new T.Mesh(s.geo(), MAT.glow)); g.rotation.x = -0.75; g.position.set(0, -0.02, 0.02); o.add(g); return o; }
function whistleModel() { const b = new Batch(), y = col('#e8b02e'), r = col('#c8302a'); b.ball(0, 0, 0.03, 0.034, 0.034, 0.026, y, { seg: 16, n: 10 }); b.box(0, 0.006, 0.0, 0.026, 0.02, 0.07, y, { r: 0.004 }); b.box(0, 0.026, 0.004, 0.018, 0.004, 0.016, col('#4a2f22')); const p = []; for (let i = 0; i <= 14; i++) p.push([Math.sin(i / 14 * TAU) * 0.02, -0.03 + Math.cos(i / 14 * TAU) * 0.02, 0.05]); b.tube(p, 0.004, r, 6); return solo(b, MAT.itemG); }
function broomModel() { const b = new Batch(), w = col('#b98a56'); b.tube([[0.03, 0.42, -0.1], [0, 0.0, 0.1], [-0.02, -0.2, 0.2]], 0.014, w, 8); push(-0.02, -0.2, 0.2, 0, -0.44); b.box(0, -0.03, 0, 0.16, 0.05, 0.05, col('#b8271f'), { r: 0.012 }); for (let i = 0; i < 9; i++) b.tube([[(i - 4) * 0.018, -0.03, 0], [(i - 4) * 0.029, -0.18, rr2(-0.02, 0.02)]], [0.013, 0.016], col(i % 2 ? '#dcb45f' : '#cfa24c'), 5); pop(); return solo(b, MAT.itemP); }
const bandModel = (k, y, rx, rz, z) => { const b = new Batch(); b.lathe(0, y, z, [[1, 0], [1, 0.075]], Batch.W, { seg: 30, cap: 0, smooth: 0, uv: A.washi[k], rep: 4, sx: rx, sz: rz }); return solo(b, MAT.itemG); };
const BANDS = [[0.05, 0.27, 0.36, 0.13], [0.15, 0.275, 0.365, 0.13], [0.25, 0.275, 0.36, 0.13], [0.35, 0.26, 0.345, 0.13], [0.5, 0.225, 0.2, 0], [0.6, 0.205, 0.185, 0]], bandAt = i => bandModel((i * 2 + 1) % 6, ...BANDS[i]);
const artT = (() => { const c = []; return i => c[i] || (c[i] = tx(cv(256, 256, g => { const p = ['#e2402f', '#2f6fb5', '#e58a1f', '#3f8d5a'], a = p[i], b = p[(i + 1) % 4]; motif(g, KINDS[[0, 1, 2, 3][i]][0], 122, 138, 170, a); g.lineCap = 'round'; g.lineWidth = 7; g.strokeStyle = b; g.beginPath(); for (let t = 0; t < 26; t++) { const r = 4 + t * 1.25, x = 206 + Math.cos(t * 0.9) * r, y = 48 + Math.sin(t * 0.9) * r; t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.beginPath(); for (let t = 0; t <= 16; t++) g.lineTo(18 + t * 14, 236 + (t % 2 ? -13 : 9)); g.stroke(); }))); })();

/* 家長帶來的小孩：設計包裡的小灰鼠，小一號、頭大一點 */
function kidOf() { if (KIDS.k) return KIDS.k; const a = makeAnimal('mouse', { layers: touch ? 4 : 6 }); a.root.scale.setScalar(0.68); a.bones.head.scale.setScalar(1.15); a.sh = blob(0.42, 0.42, 0.5); a.root.visible = a.sh.visible = false; scene.add(a.root); scene.add(a.sh); a.hold = a.holdT = 0; return KIDS.k = a; }
function shootKid() {
  const p = cast[3], k = kidOf(3), g = new T.Group(); for (const a of [p, k]) { a.root.visible = true; a.root.position.set(0, 0, 0); a.root.rotation.y = 0; } k.base = 'joy'; animate(k, 0.016, 0, 1); icons.kid = shoot(k.root, 320, 320, 1.5, 0.6, 0.3, 0.05); p.base = 'sad'; animate(p, 0.016, 0, 1); k.root.position.z = 0.27; g.add(p.root, k.root); BANDS.forEach((_, i) => g.add(bandAt(i))); icons.glue = shoot(g, 208, 208, 3.0, 0.56, 0.5, 0.15); for (const a of [p, k]) { a.root.visible = false; a.base = 'smile'; animate(a, 0.016, 0, 1); scene.add(a.root); } k.root.position.z = 0;
  icons.whistle = shoot(whistleModel(), 160, 160, 0.36, 0, 0.9, 0.3, 0, 0.02); icons.mop = shoot(mopModel(), 160, 160, 2.1, 0.02, 0.9, 0.15, 0, 0.05); icons.broom = shoot(broomModel(), 160, 160, 2.1, 0.02, 0.9, 0.15, 0, 0.05); lulu.setMood('angry'); lulu.F.open.visible = true; icons.roar = shoot(lulu.root, 320, 320, 1.95, 0.86, 0.25, 0.05); lulu.F.open.visible = false; lulu.setMood('smile'); scene.add(lulu.root);
  icons.bill = cv(160, 160, g => { g.translate(80, 80); g.rotate(-0.08); g.fillStyle = '#d8c5a0'; g.fillRect(-41, -66, 88, 138); g.fillStyle = '#fffdf7'; g.beginPath(); g.moveTo(-45, -70); g.lineTo(43, -70); g.lineTo(43, 62); for (let i = 0; i < 8; i++) g.lineTo(43 - (i + 0.5) * 11, i % 2 ? 62 : 70); g.lineTo(-45, 62); g.fill(); g.fillStyle = '#b9a98c'; for (let i = 0; i < 4; i++) { g.fillRect(-33, -52 + i * 15, 38, 5); g.fillRect(17, -52 + i * 15, 16, 5); } txt(g, '$', 0, 36, 50, '#b8271f', { f: F2 }); }).toDataURL();
}

/* ---- 進門、搗亂 ---- */
function actor(ci, a, o) { const el = document.createElement('button'), c = { id: ++uid, ci, a, x: 3.2, z: -1.3, ry: 0, list: [], cart: [], drop: [], slot: -1, pat: 1, max: 1, t: 0, sp: 1.3, el, face: Math.PI, ...o }; calmDown(a); a.root.visible = a.sh.visible = true; Object.assign(a, { hold: 0, holdT: 0, happy: 0, sadT: 0, wave: 0, tilt: 0, nod: 0, base: 'smile' }); setHand(a, null); el.className = 'bub'; el.hidden = true; el.innerHTML = BUB; el.onclick = e => { if (S.aim) return aimEl(e, c); Snd.pop(); openKid(); }; $('bubs').appendChild(el); custs.push(c); return c; }
function kidCome(ci) {
  const p = actor(ci, cast[ci], { role: 'pa', x: 3.08 }), k = actor(ci, kidOf(ci), { role: 'kid', x: 3.42, z: -1.1, sp: 2.9, t: 1e9 }); KD = { p, k, hits: 0, talk: 0, n: 0, left: 48, art: [], junk: [], bands: null, ph: null }; Snd.bell(); after(0.5, () => Snd.giggle()); k.a.base = 'joy';
  p.path = [[3.08, -0.5], [3.08, 0.62]]; p.st = 'go'; p.next = () => walk(p, ...PASPOT, () => { p.at = null; p.st = 'pa'; p.face = Math.PI; p.lx = 0.42; KD.ph = phoneModel(); setHand(p.a, KD.ph); p.tag = '滑手機'; k.tag = '搗亂'; toast(S.vent ? '家長在滑手機，小孩在搗亂。想怎麼處理都可以' : `${look(p)}帶小孩來了。家長只顧著滑手機，小孩開始搗亂`, 3800); glance(k, 'kid'); });
  k.path = [[3.42, -0.5], [3.42, 0.62]]; k.st = 'go'; k.next = kidNext;
}
const kidGo = (x, z, what, t) => { const k = KD.k; walk(k, x, z, () => { k.at = null; k.st = 'kid'; k.what = what; k.t = t; k.t0 = 0; }); k.at = null; };
function kidNext() {
  if (!KD || KD.busy || KD.over) return; const k = KD.k, z = shuffle([0, 1, 2, 3, 4, 5]).find(z => S.stock[z] > 0), n = KD.n++; k.a.nod = 0;
  if (n % 3 === 2 && KD.art.length < 4) for (let i = 0; i < 80; i++) { const x = rr2(1.1, 4.9), w = rr2(0.85, 1.85); if (free(x, w) && Math.hypot(x - KD.p.x, w - KD.p.z) > 0.6 && KD.art.every(a => Math.hypot(a.x - x, a.z - w) > 0.62)) return kidGo(x, w, 'draw', 1.5); }
  if (z !== undefined && k.drop.length < 8) { k.list = [z]; return kidGo(ZP[z].x, ZP[z].z, 'drop', 1.05); }
  const x = rr2(1.2, 4.8), w = rr2(0.9, 1.8); kidGo(x, w, 'jump', 0.5);
}
function kidAct() { const k = KD.k; if (k.what === 'draw') { const i = KD.art.length % 4, m = new T.Mesh(new T.PlaneGeometry(0.72, 0.72), new T.MeshBasicMaterial({ map: artT(i), transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.set(-HP, 0, Math.PI + rr2(-0.5, 0.5)); m.position.set(k.x, 0.008, k.z); m.renderOrder = 2; scene.add(m); KD.art.push({ m, x: k.x, z: k.z }); k.a.nod = 0.75; Snd.scribble(); return; } if (k.what === 'drop') { knock(k); k.a.thr = 0; k.a.tip = 0.95; flingPaper(k.x + Math.sin(k.ry) * 0.25, k.z + Math.cos(k.ry) * 0.25); } else k.a.happy = 0.8; Snd.giggle(); }
function kidStep(dt) {
  if (S.vent && !KD && S.st === 'open' && (S.vt -= dt) <= 0) return S.anger > 0 ? kidCome([3, 1, 5, 4, 2, 6][S.vn++ % 6]) : calmDay(); if (!KD) return; const { p, k } = KD;
  if (KD.over) { if (!custs.includes(p)) clearKid(); return; } if (KD.busy) return;
  if (k.st === 'kid') { if (!k.t0) { k.t0 = 1; kidAct(); } if ((k.t -= dt) <= 0) kidNext(); }
  if (!S.vent && p.st === 'pa' && S.st === 'open' && (KD.left -= dt) <= 0) { const n = k.drop.length; KD.over = 1; p.tag = k.tag = ''; rep(-0.15); clearDrop(k); KD.art.forEach(a => a.gone = 1); setHand(p.a, null); kidLeave(1.5, 2); p.a.base = 'smile'; Snd.sad(); toast(`${look(p)}終於帶小孩走了，弄壞 ${n} 件東西，口碑掉了`, 3600); }
}
/* 每一格最後：補間、黏在一起跳、哨子、塗鴉 */
function kidPost(dt) {
  actPost(dt); if (KD) { const { p } = KD, z = p.st === 'pa' && !KD.busy && !KD.over && !KD.glue && KD.ph; p.a.sit = z ? 1 : 0; if (z) p.a.base = 'phone'; else if (p.a.base === 'phone') p.a.base = 'smile'; }
  if (S.shake > 0) S.shake = Math.max(0, S.shake - dt); for (const q of tws.slice()) { q.t = Math.min(1, q.t + dt / q.d); q.f(q.t); if (q.t === 1) { tws = tws.filter(o => o !== q); q.done && q.done(); } } if (!KD) return; const { p, k } = KD;
  if (KD.glue) { const s = Math.sin(p.ry), c = Math.cos(p.ry), h = KD.over ? Math.abs(Math.sin(S.t * 9)) * 0.13 : 0; k.x = p.x + s * 0.27; k.z = p.z + c * 0.27; k.ry = p.ry; k.a.root.position.set(k.x, h, k.z); k.a.root.rotation.y = p.ry; k.a.sh.position.set(k.x, 0.004, k.z); p.a.root.position.y = h; KD.bands.position.set(p.x, h, p.z); KD.bands.rotation.y = p.ry; if (KD.over && h < 0.012 && !KD.hp) { KD.hp = 1; Snd.step(1.6); } if (h > 0.05) KD.hp = 0; }
  if (KD.mv) { KD.mv(dt); if (!KD) return; } if (KD.blow !== undefined && (KD.blow -= dt) <= 0) { KD.blow = 0.8; Snd.whistle(clamp(1.1 - Math.max(0, -k.z) * 0.5, 0.2, 1)); k.a.happy = 0.5; burst(k.x, 0.6, k.z, '#ffe9a8', 5); }
  for (const a of KD.art) a.m.material.opacity = lerp(a.m.material.opacity, a.gone ? 0 : 0.88, 1 - Math.exp(-dt * (a.gone ? 5 : 2.4)));
}
function clearKid() {
  says.forEach(q => q.el.remove()); says = []; tws = []; S.shake = 0; if (lulu) { lulu.rage = 0; lulu.root.scale.setScalar(1.05); } if (!KD) return; const { p, k } = KD; KD.art.forEach(a => { scene.remove(a.m); a.m.geometry.dispose(); a.m.material.dispose(); }); KD.junk.forEach(o => scene.remove(o)); if (KD.bands) scene.remove(KD.bands); if (KD.wh) k.a.hd.remove(KD.wh); clearDrop(k);
  for (const c of [p, k]) { c.a.root.visible = c.a.sh.visible = false; c.a.root.rotation.set(0, 0, 0); c.a.nod = 0; calmDown(c.a); c.el.remove(); } custs = custs.filter(c => c !== p && c !== k); KD = null; S.kci = -1; S.vt = 0.9;
}

/* ---- 說話泡泡 ---- */
function say(c, t, s = 2.4, sub) { says = says.filter(q => q.c !== c || (q.el.remove(), false)); const el = document.createElement('div'); el.className = 'say'; el.textContent = t; if (sub) { const m = document.createElement('small'); m.textContent = sub; el.appendChild(m); } $('bubs').appendChild(el); says.push({ c, el, t: S.t + s }); Snd.talk?.(c, t); }
function drawSays() { const cd = says.length && ['kid', 'bill'].includes(S.st) && $(S.st).firstElementChild.getBoundingClientRect(); for (const q of says.slice()) { if (S.t > q.t || (!q.c.lu && !q.c.aid && !custs.includes(q.c))) { q.el.remove(); says = says.filter(o => o !== q); continue; } q.w = q.w || q.el.offsetWidth / 2 + 10; const c = q.c, side = c.role === 'kid' && KD && (KD.glue || KD.ride); let [x, y] = scr(c.x, headY(c), c.z); if (c.lu) { x = clamp(x, q.w, innerWidth - q.w); if (S.st === 'open' && says.some(o => o !== q && o.sx !== undefined && Math.abs(o.sx - x) < q.w + o.w && Math.abs(o.sy - y) < 70)) y = scr(c.x, 0, c.z)[1] + 96; } q.sx = x; q.sy = y; if (side) { x += q.w + 34; y += 34; } x = clamp(x, q.w, innerWidth - q.w); y = clamp(y, S.st === 'open' && bubT > 170 ? bubT : 120, innerHeight - 90);
  if (cd && x + q.w > cd.left && x - q.w < cd.right && y > cd.top - 10) { if (cd.top > 100) y = cd.top - 10; else x = Math.max(q.w, cd.left - q.w); } // 別蓋住帳單和選單
  q.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } }
const topOf = c => { const m = MOD[c.role === 'kid' ? 'mouse' : LOOKS[c.ci].id]; return m.top * (c.role === 'kid' ? 0.76 : 1.05 * m.scale); }, headY = c => { if (c.lu) return S.st === 'pay' ? 0.86 : 1.45; if (c.aid) return MOD[c.a.id].top * c.a.root.scale.y + 0.17 - (c.a.sit ? 0.15 : 0); return topOf(c) + 0.17 - (c.a.sit ? 0.15 : 0) + (c.role === 'kid' ? KD && KD.ride ? 0.3 : 0 : c.role ? Math.max(0, (KD.caps || 0) - 1) * 0.145 : 0); };

/* ---- 怎麼處理 ---- */
const EXCUSE = ['小孩子嘛，活潑一點很正常', '他還小，不懂事啦', '又沒有怎樣，幹嘛這麼兇', '你們店不就是開給人逛的嗎', '他平常很乖的啦', '等一下，我回個訊息'], HITS = ['欸！誰丟的！', '你怎麼可以這樣！', '我要給你們一顆星！', '小孩子就好玩嘛…', '不要再丟了啦！', '好好好，我知道了', '我錯了，我錯了！', '走、我們走！'], hitN = () => S.vent ? 8 : 3;
const ACTS = [
  { ic: 'lulu', n: '好好跟家長講', d: () => KD.talk ? '剛剛講過了，沒用' : S.vent ? '講一次可能沒用' : `勸導，${oddsOf('pa')}% 會聽`, f: doTalk }, { ic: 'bill', n: '帳單拿給他', d: () => '弄壞的都要賠', f: doBill },
  { ic: '0-0', n: '膠帶砸家長', d: () => `砸 ${Math.ceil((hitN() - KD.hits) / hitP())} 下就跑`, f: () => { closeKid(); aimOn(); throwAt(KD.p); } }, { ic: 'glue', n: '黏在一起', d: () => '這下就顧得住了', f: doGlue },
  { ic: 'roar', n: '大吼一聲', d: () => '全店都會安靜', f: doRoar }, { ic: 'whistle', n: '送小孩哨子', d: () => '帶回家慢慢吹', f: doWhistle },
  { ic: 'broom', n: '掃地出門', d: () => '用掃把，真的掃', f: doSweep }, { ic: 'kid', n: '請小孩收拾', d: () => '收完送一張貼紙', f: doTidy }];
function openKid() { if (!kidOn() || S.st !== 'open') return; const c = KD.p; task(() => beside(c, () => { if (kidOn() && KD.p === c && S.st === 'open') showKid(); })); }
function showKid(note) {
  S.st = 'kid'; KD.busy = 0; P.go = null; P.face = aim2(P, KD.p); Snd.paper(); const n = KD.k.drop.length, a = KD.art.length, m = [n ? `弄亂 ${n} 件東西` : '', a ? `在地上畫了 ${a} 幅畫` : ''].filter(Boolean).join('，'); $('kidh').textContent = `${look(KD.p)}的小孩在搗亂`; $('kidt').textContent = note || (m ? m + '。' : '') + (KD.hits ? '家長還是不肯走。' : '家長還在滑手機。');
  $('kidg').innerHTML = ACTS.map((o, i) => `<button data-i="${i}"><img src="${icons[o.ic]}" alt=""><span><b>${o.n}</b><small>${o.d()}</small></span></button>`).join(''); ui('kid'); $('kidg').firstChild.focus({ preventScroll: true });
}
function closeKid() { if (S.st === 'kid') { S.st = 'open'; ui('open'); } }
function pickKid(i) { if (S.st !== 'kid' || !KD || !ACTS[i]) return; Snd.pop(); ACTS[i].f(); }
/* 演出開始：小孩先停手 */
function scene_(st = 'scene') { const { p, k } = KD; KD.busy = 1; k.path = null; k.st = 'kid'; k.a.nod = 0; k.what = 0; p.tag = k.tag = ''; P.go = null; P.face = aim2(P, p); k.face = aim2(k, P); $('toast').classList.remove('on'); S.st = st; ui(st); return KD; }
function dropPhone() { if (!KD || !KD.ph) return; const { p } = KD, o = KD.ph, x = p.x + Math.sin(p.ry) * 0.27, z = p.z + Math.cos(p.ry) * 0.27, dx = rr2(0.35, 0.6) * (R2() < 0.5 ? -1 : 1), dz = rr2(-0.35, -0.1); KD.ph = null; p.lx = 0; setHand(p.a, null); scene.add(o); KD.junk.push(o); tw(0.6, u => { o.position.set(x + dx * u, lerp(0.42, 0.03, u) + Math.sin(u * Math.PI) * 0.55, z + dz * u); o.rotation.set(u * TAU * 2 - 0.8 * u, u * 5, 0); }, () => Snd.knock()); }
function kidLeave(a, b) { const { p, k } = KD; leave(p, 0); p.sp = a; leave(k, 0); k.sp = b; k.a.base = 'smile'; k.a.nod = p.a.nod = 0; p.lx = 0; }
/* 處理完：東西歸位、塗鴉擦掉、大家拍手 */
function kidDone(t, r, pts, lost) {
  const { p, k } = KD, d = k.drop.slice(); KD.over = 1; p.tag = k.tag = ''; if (!lost) d.forEach(q => { S.stock[q.s] = Math.min(cap(), S.stock[q.s] + 1); burst(q.x, 0.15, q.z, '#ffd36a', 5); }); clearDrop(k); KD.art.forEach(a => a.gone = 1); if (S.st !== 'open') { S.st = 'open'; ui('open'); } chipsN(); if (S.vent) ease(pts); else { D.kids++; caught('kid'); rep(r); if (!lost) d.forEach(q => backIn(q.s)); }
  custs.forEach(q => { if (q.role || q.out || q.st === 'rude') return; q.a.happy = 1.2; q.pat = Math.min(q.max, q.pat + q.max * 0.2); }); lulu.rage = 0; lulu.happy = 1.5; after(0.2, () => Snd.cheer()); toast(t, 3600);
}

/* 1 好好講 */
/* 也是「勸導客人」用在家長身上的時候（tame.js）。照機會，只能勸一次；發洩的時候第一次一定沒用 */
function doTalk() {
  if (KD.talk && !S.vent) { Snd.back(); $('kidt').textContent = '勸過了，他不聽。換一個辦法吧。'; return; }
  const { p, k } = scene_(); Snd.play('bark2', 0.55, 0.9); lulu.nodT = 0.9; k.a.happy = 3; const sg = has('u_notice') && !S.vent, ok = S.vent ? KD.talk : R2() * 100 < oddsOf('pa'); if (ok) { const v = S.vent; after(0.9, () => { say(p, sg ? '喔…門口有寫，抱歉抱歉' : v ? '好啦好啦，走就走。服務態度有夠差' : '啊，對不起，我帶他去收東西', 2.6); p.a.base = v ? 'angry' : 'sad'; if (v) Snd.growl(1); }); after(3.1, () => { if (!v) { D.talk = (D.talk || 0) + 1; D.tkr = (D.tkr || 0) + 1; } kidDone(`${sg ? `${look(p)}看到告示牌，講一次就聽了` : v ? `講了兩次，${look(p)}才肯走` : `${look(p)}聽進去了，道歉以後帶小孩走了`}。東西都收回架上了`, v ? 0.03 : 0.12, 12); kidLeave(1.6, 2.2); p.a.base = v ? 'angry' : 'smile'; }); return; }
  after(0.9, () => { say(p, any(EXCUSE), 2.9); Snd.play('huh', 0.5, 0.8); }); after(1.9, () => { lulu.madT = 1.9; lulu.rage = 2; Snd.growl(2); if (S.vent) ease(-5); }); after(3.6, () => { lulu.rage = 0; KD.talk = 1; showKid('講了沒用，他繼續滑手機。換一個辦法？'); });
}
/* 2 帳單 */
function doBill() {
  const { p, k } = scene_('bill'), L = k.drop.map(d => [name({ z: d.s, k: d.k }), PRICE[d.s]]); if (KD.art.length) L.push([`地板塗鴉 ${KD.art.length} 幅`, 50 * KD.art.length]); L.push(['店裡滑手機場地費', 30], ['大家的耳朵', S.vent ? 200 : 20], ['嚕嚕的精神損失', S.vent ? 999 : 50]); const tot = L.reduce((s, l) => s + l[1], 0); KD.tot = tot; KD.ready = 0;
  $('billh').textContent = `給${look(p)}的帳單`; $('bille').innerHTML = ''; $('billt').textContent = '$0'; $('billgo').disabled = true; $('billgo').textContent = '印帳單中…'; let sum = 0; L.forEach((l, i) => after(0.35 + i * 0.27, () => { sum += l[1]; Snd.beep(); $('bille').insertAdjacentHTML('beforeend', `<li><span>${l[0]}</span><b>${cash(l[1])}</b></li>`); $('bille').scrollTop = 9999; $('billt').textContent = cash(sum); if (i === 1) { p.lx = 0.1; } }));
  after(0.6 + L.length * 0.27, () => { KD.ready = 1; Snd.rude(); dropPhone(); p.a.panic = 1; p.face = aim2(p, P); burst(p.x, 1.3, p.z, '#ffffff', 14); say(p, '這、這麼多？！', 9); $('billgo').disabled = false; $('billgo').textContent = `收下 ${cash(tot)}`; $('billgo').focus({ preventScroll: true }); });
}
function billPay() { if (S.st !== 'bill' || !KD || !KD.ready) return; KD.ready = 0; const p = KD.p, v = KD.tot; Snd.drawer(); burst(P.x, 1.1, P.z, '#ffd36a', 20); says.forEach(q => q.t = 0); if (S.vent) { S.money += v; } else earn(v); kidDone(`${look(p)}乖乖賠了 ${cash(v)}`, 0.05, 28, 1); if (!S.vent) goals(); kidLeave(2.2, 2.4); p.a.panic = 0; }
/* 3 膠帶砸家長（bonk 會叫到這裡） */
function bonkPa(p, w = 1) {
  if (!KD || KD.over || KD.busy) return; const f = !KD.hits, cn = KD.caps = (KD.caps || 0) + (w < 2), pw = powOf(w), n = KD.hits = Math.min(hitN(), KD.hits + pw), m = hitN(), last = n >= m; if (last && !S.vent && !rudes().length) S.aim = 0; if (f) dropPhone(); p.face = aim2(p, P); p.a.base = f ? 'angry' : 'sad'; if (S.vent) { S.vtape++; ease(4); } if (w > 1) { if (last) { coverAll(p.a, w); if (S.st === 'open') showOff(p); } } else if (p.a.cap) { const o = makeItem(0, R2() * 6 | 0); o.position.set(rr2(-0.012, 0.012), (cn - 1) * 0.085, rr2(-0.012, 0.012)); p.a.cap.add(o); } else capOn(p.a);
  Snd.play('huh', 0.7, 1.2 + n * 0.05); say(p, last ? HITS[7] : HITS[n - 1], 1.7); p.tag = last ? '' : `再 ${Math.ceil((m - n) / pw)} 下就跑`; if (!last) return; if (!S.vent) { S.tape = (S.tape || 0) + 1; D.tape++; } Snd.flee(); kidDone(`${look(p)}${w > 1 ? w > 3 ? '全身貼滿貼紙' : '全身蓋滿印章' : `頂著 ${cn} 卷膠帶`}跑了，小孩覺得很好玩`, 0.07, 8); kidLeave(3.0, 3.1); p.a.panic = 1; KD.k.a.base = 'joy';
}
/* 4 用膠帶把家長和小孩黏在一起 */
function doGlue() {
  const { p, k } = scene_(), x0 = k.x, z0 = k.z, s = Math.sin(p.ry), c = Math.cos(p.ry), a0 = Math.atan2(P.x - p.x, P.z - p.z); KD.bands = new T.Group(); scene.add(KD.bands); k.a.base = 'joy'; k.face = p.ry; Snd.giggle();
  tw(0.45, u => { k.x = lerp(x0, p.x + s * 0.27, u); k.z = lerp(z0, p.z + c * 0.27, u); }, () => { KD.glue = 1; }); setHand(lulu, makeItem(0, 3));
  after(0.5, () => { KD.lsp = 3; const cx = p.x + s * 0.13, cz = p.z + c * 0.13; tw(2.1, u => { const a = a0 + u * TAU * 2, x = cx + Math.sin(a) * 0.72, z = cz + Math.cos(a) * 0.72; P.want = Math.atan2(x - P.x, z - P.z); P.x = x; P.z = z; }, () => { KD.lsp = 0; P.face = aim2(P, p); setHand(lulu, null); collide(P); }); });
  BANDS.forEach((_, i) => after(0.6 + i * 0.32, () => { const b = bandAt(i); KD.bands.add(b); Snd.rip(); tw(0.2, u => b.scale.set(lerp(1.7, 1, u), 1, lerp(1.7, 1, u))); burst(p.x, 0.5, p.z, '#ffd36a', 5); if (i === 1) { dropPhone(); p.a.base = 'sad'; say(p, '欸！放開我！', 2); } if (i === 4) say(k, '再繞一圈！', 2); }));
  after(3.1, () => { kidDone('黏好了。這下他一定顧得住小孩', 0.08, 32); leave(p, 0); p.sp = 1.35; p.still = k.still = 1; k.st = 'kid'; });
}
/* 5 大吼 */
function doRoar() {
  const { p, k } = scene_(); lulu.madT = 1.6; Snd.inhale(); tw(0.75, u => lulu.root.scale.setScalar(1.05 + u * 0.2)); after(0.8, () => {
    lulu.madT = 1.2; lulu.setMood('angry'); lulu.F.open.visible = true; Snd.roar(); S.shake = 0.7; dropPhone(); pow({ x: P.x, y: 1.35, z: P.z }, '汪！！！', 1); for (let i = 0; i < 3; i++) burst(P.x, 0.9, P.z, '#ffffff', 16); tw(0.35, u => lulu.root.scale.setScalar(1.25 - u * 0.2)); custs.forEach(c => { c.a.hit = 0.45; c.a.happy = 0; }); p.face = aim2(p, P); k.face = aim2(k, P); p.a.panic = k.a.panic = 1; k.a.base = p.a.base = 'sad';
    for (const c of [p, k]) { const a = aim2(P, c), x0 = c.x, z0 = c.z; let d = 0.7; while (d > 0.1 && !free(x0 + Math.sin(a) * d, z0 + Math.cos(a) * d)) d -= 0.1; tw(0.4, u => { const e = 1 - (1 - u) * (1 - u); c.x = x0 + Math.sin(a) * d * e; c.z = z0 + Math.cos(a) * d * e; }); } });
  after(1.4, () => { lulu.F.open.visible = false; }); after(2.0, () => { p.a.panic = k.a.panic = 0; p.a.nod = 0.6; k.a.nod = 0.5; say(p, '對、對不起！我會看好他…', 2.4); Snd.play('whine', 0.5, 1.3); });
  after(4.1, () => { const b = !S.vent && S.stock[4] > 0; if (b) { S.stock[4]--; earn(PRICE[4]); goals(); } kidDone(b ? `全店安靜。${look(p)}道歉，還買了一本筆記本賠罪 +${cash(PRICE[4])}` : `全店安靜。${look(p)}道歉，牽著小孩走了`, 0.07, 32); kidLeave(1.7, 1.8); k.a.base = 'sad'; });
}
/* 6 送小孩一支哨子 */
function doWhistle() {
  const { p, k } = scene_(), w = whistleModel(), { nz: z, my } = MOD.mouse; setHand(lulu, whistleModel()); k.a.base = 'smile'; Snd.give(); after(0.8, () => { setHand(lulu, null); w.position.set(0, HY0 + my - 0.02, z + 0.06); w.scale.setScalar(1.25); k.a.hd.add(w); KD.wh = w; k.face = p.face; say(k, '哇！', 1); KD.blow = 0.5; });
  after(1.7, () => { dropPhone(); p.a.panic = 1; p.a.base = 'sad'; say(p, '不要吹了！拜託！', 2); }); after(3.9, () => { kidDone('小孩超喜歡哨子。今晚他們家會很熱鬧', 0.07, 32); kidLeave(2.1, 2.15); p.a.panic = 1; k.a.base = 'smile'; });
}
/* 7 掃地出門 */
function doSweep() {
  const { p, k } = scene_(); setHand(lulu, broomModel()); Snd.play('bark2', 0.6); after(0.55, () => {
    dropPhone(); p.a.base = 'sad'; p.a.panic = 1; k.a.base = 'joy'; KD.ride = 1; KD.lsp = 2; say(p, '等、等一下！', 1.6); after(0.9, () => say(k, '好好玩！再一次！', 2)); const w = { x: p.x, z: p.z, path: [...(path(p.x, p.z, 3.2, 0.62) || []), [3.2, -0.5], [3.2, -2]] }; let t = 0, n = 0;
    KD.mv = dt => { t += dt; const d = follow(w, 1.9, dt), a = w.want ?? Math.PI, s = Math.sin(a), c = Math.cos(a); p.x = w.x; p.z = w.z; p.a.root.position.set(p.x, 0.16, p.z); p.a.root.rotation.set(-1.35, a + Math.sin(t * 5) * 0.5, 0, 'YXZ'); p.a.sh.position.set(p.x, 0.004, p.z); k.x = p.x; k.z = p.z; k.a.root.position.set(p.x - s * 0.2, 0.32 + Math.abs(Math.sin(t * 8)) * 0.03, p.z - c * 0.2); k.a.root.rotation.y = a; k.a.sh.position.set(p.x, -1, p.z); k.a.panic = 1;
      if (w.z > 0.05) { P.x = lerp(P.x, p.x - s * 0.72, 1 - Math.exp(-dt * 9)); P.z = lerp(P.z, p.z - c * 0.72, 1 - Math.exp(-dt * 9)); P.want = a; } else { KD.lsp = 0; P.face = Math.PI; } lulu.hand.rotation.set(0, Math.sin(t * 13) * 0.45, 0); if (t > n) { n += 0.16; burst(p.x - s * 0.3, 0.08, p.z - c * 0.3, '#d9c7a4', 5); if (w.z > -0.2) Snd.sweep(); }
      if (d) { KD.mv = null; lulu.hand.rotation.set(0, 0, 0); setHand(lulu, null); collide(P); Snd.slide(); kidDone('掃地出門，店裡乾乾淨淨', 0.07, 32); clearKid(); } }; });
}
/* 8 請小孩收拾 */
function doTidy() {
  const { p, k } = scene_(), l = k.drop.slice(); Snd.play('bark2', 0.45, 1.15); k.a.happy = 0.8; k.a.base = 'smile'; say(k, '我會收！', 1.2); let t = 0.8; l.forEach(d => { after(t, () => { const x = k.x, z = k.z; k.a.happy = 0; tw(0.3, u => { k.x = lerp(x, d.x, u); k.z = lerp(z, d.z, u); k.face = Math.atan2(d.x - x, d.z - z); }, () => { scene.remove(d.g); k.drop = k.drop.filter(q => q !== d); S.stock[d.s] = Math.min(cap(), S.stock[d.s] + 1); chipsN(); Snd.pop(); burst(d.x, 0.2, d.z, '#ffd36a', 8); }); }); t += 0.42; });
  KD.art.forEach(a => { after(t, () => { const x = k.x, z = k.z; tw(0.3, u => { k.x = lerp(x, a.x, u); k.z = lerp(z, a.z, u); }, () => { a.gone = 1; Snd.sweep(); }); }); t += 0.5; });
  after(t * 0.6 + 0.3, () => { p.lx = 0; setHand(p.a, null); KD.ph = null; p.a.base = 'sad'; say(p, '啊…不好意思，都沒注意到', 2.4); }); after(t + 0.1, () => { const x = k.x, z = k.z, x1 = p.x - 0.5; tw(0.4, u => { k.x = lerp(x, x1, u); k.z = lerp(z, p.z - 0.05, u); k.face = Math.atan2(x1 - x, p.z - z); }); }); after(t + 0.6, () => { setHand(k.a, makeItem(1, 0)); k.face = aim2(k, P); k.a.happy = 1.6; Snd.give(); say(k, '謝謝嚕嚕！', 1.6); }); after(t + 2.3, () => { kidDone('小孩全部收好，還拿到一張貼紙。家長很不好意思', 0.14, 22); kidLeave(1.4, 1.5); setHand(k.a, makeItem(1, 0)); p.a.base = 'smile'; k.a.wave = 1.4; });
}

/* ---- 我要發洩 ---- */
function ease(n) { const v = S.anger; S.anger = clamp(S.anger - n, 0, 100); $('angerb').style.transform = `scaleX(${S.anger / 100})`; if (n < 0 || v !== S.anger) { $('anger').classList.remove('up'); void $('anger').offsetWidth; $('anger').classList.add('up'); } }
function openVent() {
  clearShop(); S.vent = 1; document.body.classList.add('vent'); Object.assign(S, { stock: [8, 8, 8, 8, 8, 8, 0, 0], money: 0, clock: 40, len: 150, vn: 0, vt: 0.6, vtape: 0, vyell: 0, anger: 100, vk: 0 }); D = { mop: 0, slip: 0, talk: 0, tkr: 0, in: 0, out: 0, buy: 0, served: 0, solved: 0, left: 0, tape: 0, yell: 0, oops: 0, kids: 0, loss: 0, rep0: S.rep, got: null }; ease(0); Object.assign(P, { x: 3.3, z: 1.75, ry: Math.PI, go: null, box: null, next: null, face: Math.PI }); CAM.fp = 0; Object.assign(CAM, { yaw: 0, pitch: cam.aspect < 0.8 ? 0.95 : 0.74, dist: cam.aspect < 0.8 ? 5.6 : 4.7 }); setTod(0.35);
  [[0, 4.25, 1.55, -1.7], [6, 1.15, 1.75, 1.9]].forEach(([ci, x, z, r]) => { const c = actor(ci, cast[ci], { x, z, ry: r, face: r, st: 'show' }); c.el.onclick = null; }); S.st = 'open'; ui('open'); Snd.play('bark', 0.7); toast('這裡不扣口碑、不花錢，也不會存檔', 2600);
}
function calmDay() { S.st = 'calm'; P.go = null; Snd.find(); lulu.happy = 3; custs.forEach(c => c.a.happy = 3); $('calml').innerHTML = rows([['處理掉的家長', `${S.vn} 組`], ...(S.vtape ? [['砸中的膠帶', `${S.vtape} 卷`]] : []), ...(S.vyell ? [['罵了', `${S.vyell} 句`]] : []), ...(S.money ? [['要回來的錢', cash(S.money)]] : [])]); ui('calm'); $('calmgo').focus({ preventScroll: true }); }
function moreVent() { if (S.st !== 'calm') return; Snd.pop(); S.anger = 100; ease(0); S.vt = 0.4; S.st = 'open'; ui('open'); }
