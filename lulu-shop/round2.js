/* 第二輪：六個燈都亮過一次之後開始（S.over 記的是結局那一天）。
   目標換成六個更難的，達成一個，招牌就有一盞燈變成金色（S.gold）。
   客人一天比一天多、耐心一天比一天少，還有兩種新的奧客：
   坐著不走（read）：擋住一個架子。戴耳機，罵他聽不到，要先用膠帶把耳機砸掉。
   一直試寫（pen）：把原子筆寫到沒水，不能再賣。手腳快，膠帶很難丟中，用罵的比較有用。 */
const lv = () => S.over && !S.vent ? S.day - S.over : 0;
/* n 客人多幾位，b 多買一樣的機會，w 耐心剩幾成，r 奧客幾個。人不再越來越多，一天才不會越拖越長 */
const hard = () => { const l = lv(); return l ? { n: 1, b: 0.15 * Math.min(4, l), w: Math.max(0.55, 0.95 - 0.05 * l), r: Math.ceil(Math.min(9, 5 + (l >> 1)) * (has('u_lights') ? 0.5 : 1)) } : { n: 0, w: 1, r: 0, b: 0 }; };
const day0 = () => ({ in: 0, out: S.d0 || 0, buy: S.b0 || 0, served: 0, solved: 0, left: 0, tape: 0, yell: 0, oops: 0, kids: 0, loss: 0, mop: 0, slip: 0, talk: 0, tkr: 0, chg: 0, bad: 0, rep0: S.rep, got: [] });

/* ---- 目標 ---- */
const GOALS2 = [
  { t: '一天處理 5 個奧客', v: () => D.tape + D.yell + (D.tkr || 0) || 0, n: 5, s: () => '教訓走、勸好都算，殺價的和家長也算' },
  { t: '蓋章連續 3 次正中間', v: () => S.streak || 0, n: 3, s: () => '沒蓋正就重算，可以跨天' },
  { t: '一整天找錢都沒找錯', end: 1, no: () => D.bad, v: () => D.bad ? 0 : D.chg || 0, n: 3, s: () => D.bad ? `今天找錯 ${D.bad} 次，明天再挑戰` : '找多找少都算錯，至少要找 3 次' },
  { t: '一整天沒有客人氣走', end: 1, no: () => D.left, v: () => D.left ? 0 : D.served || 0, n: 10, s: () => D.left ? `今天氣走 ${D.left} 位，明天再挑戰` : '至少要結帳 10 位' },
  { t: '一天收進 $10,000', v: () => D.in || 0, n: 10000, f: v => cash(v) },
  { t: '店裡 16 樣東西買齊', v: () => S.ups.length, n: 16 }];
const goalSet = () => S.over ? GOALS2 : GOALS, goalGot = () => S.over ? S.gold : S.signs;
const goalNote = g => g.no && g.no() ? '今天沒過' : goalV(g);
function goldUI() { discs.forEach((d, i) => { d.gold.visible = (S.gold || []).includes(i); }); }

/* ---- 每天早上的說明 ---- */
const NEWS2 = { 1: '第二輪開始。今天會有人把店裡當圖書館，坐在架子前面不走，客人過不去。他戴耳機罵不到，先用膠帶丟他，或走過去勸。', 2: '今天會有人一直試寫又不買，把原子筆寫到沒水。他手腳很快，膠帶很難丟中，罵他比較有用。' };
const news2 = () => { const h = hard(); return lv() ? [NEWS2[lv()], `第二輪第 ${lv()} 天：客人多 ${h.n} 位、買得更多，耐心少 ${Math.round((1 - h.w) * 100)}%，大約 ${h.r} 個奧客。`] : []; };

/* ---- 新的奧客 ---- */
Object.assign(RUDE, { read: { b: '坐著不走', t: 45, q: 1 }, pen: { b: '一直試寫', t: 32, q: 1 } });
const READL = ['這裡好安靜', '冷氣好舒服～', '再看十頁就好', '有沒有插座？', '你們幾點關？'], PENL = ['這支不順…', '換一支', '這支也還好', '再試一支就好', '試試看而已，不買啦'];
/* 難纏的一天：種類輪流來，平均分散在整天 */
function planHard() { const n = hard().r, l = []; while (l.length < n) l.push(...shuffle(lv() < 2 ? ['mess', 'cut'] : ['pen', 'mess', 'cut'])); l.length = n; l[0] = 'read'; if (n > 3) l[3] = 'read'; if (lv() === 2) l[1] = 'pen'; return l.map((rk, i) => ({ t: S.len * (0.07 + 0.78 * (i + R2() * 0.6) / n), i: 99, rk })); }
const blockedBy = z => custs.find(c => c.st === 'rude' && c.rk === 'read' && c.list[0] === z);
/* 架子被坐著的人擋住：少買這一樣 */
function squeeze(c) { const z = c.list[0], b = blockedBy(z); if (!b) return false; if (c.prob && !c.prob.on && c.prob.z === z) c.prob = null; c.list.shift(); say(c, any(['過不去…算了', '他擋住了，不買了', '借過…不理我']), 1.8); D.blk = (D.blk || 0) + 1; c.a.sadT = 1.6; rep(-0.02); if (!b.told) { b.told = 1; toast(`${look(b)}擋住${ZONES[z][1]}，${look(c)}過不去，少買一樣`, 2800); } visit(c); return true; }
function startNew(c) {
  const a = c.a, z = c.list[0]; if (c.rk === 'read') { c.ear = 1; a.sit = 1; c.face = FACE[z] + Math.PI; a.ear = earModel(a); a.hd.add(a.ear); setHand(a, bookModel()); } else setHand(a, makeItem(5, R2() * 6 | 0)); Snd.play('huh', 0.7, 0.8); burst(c.x, 1.1, c.z, '#ff6a4a', 10);
  toast(c.rk === 'read' ? `${look(c)}坐在${ZONES[z][1]}架前面不走，要買的客人過不去。他戴耳機，罵他聽不到，先用膠帶丟他，或走過去勸` : `${look(c)}一直試寫又不買，把筆都寫到沒水。他手腳很快，膠帶很難丟中，罵他比較有用`, 6000);
}
function newStep(c, dt) {
  if (c.rk === 'thief') return thiefStep(c, dt);
  if ((c.nl = (c.nl ?? 1.6) - dt) <= 0) { c.nl = 5.2; if (!S.aim && S.st === 'open') say(c, any(c.rk === 'read' ? READL : PENL), 2); if (c.rk === 'read') Snd.paper(); }
  if (c.rk === 'pen' && !c.path && (c.nx -= dt) <= 0) { c.nx = 4; if (c.drop.length < 5 && S.stock[5] > 0) { knock(c); ink(c); } }
}
/* 耳機被砸掉 */
function earOff(c) { const a = c.a; c.ear = 0; a.base = 'angry'; if (!a.ear) return; const m = a.ear; a.ear = null; a.hd.remove(m); const g = new T.Group(); m.position.y = -HY0; g.add(m); g.position.set(c.x, 0.75, c.z); scene.add(g); tapes.push({ g, air: 0, life: 2.4, t: 1, v: [rr2(-0.8, 0.8), 2.1, rr2(-0.8, 0.8)] }); toast('耳機掉了！現在罵他也聽得到', 2400); }
function ink(c) { const x = c.x + rr2(-0.35, 0.35), z = c.z + rr2(-0.35, 0.35), m = new T.Mesh(new T.PlaneGeometry(0.66, 0.66), new T.MeshBasicMaterial({ map: inkT(c.drop.length % 3), transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.set(-HP, 0, Math.PI + rr2(-0.9, 0.9)); m.position.set(x, 0.009, z); m.renderOrder = 2; scene.add(m); (c.ink = c.ink || []).push(m); Snd.scribble(); }
function clearInk(c) { (c.ink || []).forEach(m => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); c.ink = []; }
const inkT = (() => { const c = []; return i => c[i] || (c[i] = tx(cv(256, 256, g => { const q = ['#24408e', '#b8271f', '#2b2b30']; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 5; for (let r = 0; r < 4; r++) { g.strokeStyle = q[(i + r) % 3]; g.beginPath(); const y = 44 + r * 54, a = 10 + ((i * 7 + r * 5) % 9); for (let t = 0; t <= 60; t++) { const k = t / 60; g.lineTo(26 + k * 200 + Math.cos(t * 0.9) * a, y + Math.sin(t * 0.9 * (r % 2 ? 1 : 0.6)) * a * 1.3); } g.stroke(); } txt(g, ['哈囉', '永', 'ABC'][i], [186, 60, 176][i], [60, 170, 200][i], 62, q[(i + 1) % 3]); }))); })();
function earModel(a) { const b = new Batch(), k = col('#2b2f3a'), r = col('#e2402f'), W = a.id === 'mouse' ? 0.315 : 0.285, y = HY0 + (a.id === 'mouse' ? -0.03 : 0), p = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * Math.PI, h = Math.sin(t) * 0.27; p.push([Math.cos(t) * W, y + h * (a.id === 'white' ? 1.3 : 1.02), -h * 0.32]); } b.tube(p, 0.017, k, 8); for (const s of [-1, 1]) { b.ball(s * W, y, 0, 0.034, 0.068, 0.068, r, { seg: 16, n: 10 }); b.ball(s * (W - 0.018), y, 0, 0.03, 0.078, 0.078, k, { seg: 16, n: 10 }); } return solo(b, MAT.itemG); }
function bookModel() { const b = new Batch(), o = new T.Group(); for (const s of [-1, 1]) { push(s * 0.064, 0.0, 0, s * 0.38, 0); b.box(0, 0, 0, 0.13, 0.17, 0.012, col('#ecdcb8'), { r: 0.003 }); b.box(0, 0.006, -0.011, 0.12, 0.158, 0.012, col('#fffaf0'), { r: 0.003 }); if (s < 0) { const h = col('#7cc4a6'); b.ball(-0.012, 0.102, 0.007, 0.017, 0.016, 0.004, h, { seg: 12, n: 6 }); b.ball(0.014, 0.102, 0.007, 0.017, 0.016, 0.004, h, { seg: 12, n: 6 }); b.ball(0.001, 0.085, 0.007, 0.019, 0.019, 0.004, h, { seg: 12, n: 6 }); } pop(); } const g = solo(b, MAT.itemP); g.rotation.x = 0.3; g.scale.setScalar(1.25); g.position.set(0, 0.055, 0.0); o.add(g); return o; }

/* ---- 第二個結局：放煙火 ---- */
let fw = null;
const FWC = ['#ffd36a', '#ff6a5a', '#8fe0ff', '#ffb0d0', '#a8f0a0', '#ffd36a'];
function fwGL() { const N = 900, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(N * 3).fill(-99), 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(N * 3), 3)); fw = new T.Points(g, new T.PointsMaterial({ map: haloT(), size: 0.17, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); fw.p = Array.from({ length: N }, () => ({ l: 0 })); fw.i = 0; fw.frustumCulled = false; scene.add(fw); }
function spark(x, y, z, v, c, l) { const q = fw.p[fw.i], i = fw.i; fw.i = (fw.i + 1) % fw.p.length; Object.assign(q, { v, c, l, m: l }); fw.geometry.attributes.position.setXYZ(i, x, y, z); }
function firework(n) {
  if (!fw) fwGL(); const x = [5.3, 3.4, 6.6, 4.2, 6.0, 4.9][n % 6] * (cam.aspect < 0.8 ? 0.7 : 1) + (cam.aspect < 0.8 ? 1.95 : 0), y = [5.0, 4.5, 4.4, 5.3, 5.2, 4.8][n % 6], c = col(FWC[n % 6], 2.2), c2 = col('#fff3c8', 2.2), go = () => { Snd.boom(); lulu.happy = 1.4; custs.forEach(q => q.a.happy = 1.2); for (let i = 0; i < 130; i++) { const a = i * 2.399963, h = 1 - 2 * (i + 0.5) / 130, r = Math.sqrt(1 - h * h), s = (i % 3 ? 1.9 : 1.15) * rr2(0.92, 1.08), v = [Math.cos(a) * r * s, h * s, Math.sin(a) * r * s * 0.6]; if (calm) spark(x + v[0] * 0.6, y + v[1] * 0.6, 1 + v[2] * 0.6, [0, 0, 0], i % 3 ? c : c2, 1.6); else spark(x, y, 1, v, i % 3 ? c : c2, rr2(1.2, 1.9)); } };
  if (calm) return go(); Snd.whoosh(); for (let i = 0; i < 16; i++) after(i * 0.028, () => spark(x, 2.9 + (y - 2.9) * i / 16, 1, [0, -0.3, 0], c2, 0.4)); after(0.46, go);
}
function fwStep(dt) { if (!fw || !fw.p.some(q => q.l > 0)) return; const p = fw.geometry.attributes.position, c = fw.geometry.attributes.color; fw.p.forEach((q, i) => { if (q.l <= 0) return; q.l -= dt; const d = Math.exp(-dt * 1.7); q.v[0] *= d; q.v[2] *= d; q.v[1] = calm ? 0 : q.v[1] * d - dt * 0.75; const k = clamp(q.l / q.m * 1.5, 0, 1); p.setXYZ(i, q.l > 0 ? p.getX(i) + q.v[0] * dt : -99, p.getY(i) + q.v[1] * dt, p.getZ(i) + q.v[2] * dt); c.setXYZ(i, q.c.r * k, q.c.g * k, q.c.b * k); }); p.needsUpdate = c.needsUpdate = true; }
/* 連奧客都來了：頭上還卡著膠帶 */
function ending2() {
  clearShop(); S.st = 'end'; S.fw = 0; S.gala = 1; discs.forEach(d => { d.on = 1; d.v = 1; }); goldUI(); setTod(1); Object.assign(P, { x: 5.55, z: -1.15, ry: Math.PI - 0.1 }); CAM.fp = 0;
  [[4.9, -1.2, 2.95, 0], [4.28, -0.95, 3.0, 1], [3.66, -1.3, 3.1, 0], [3.04, -0.95, 3.15, 1], [2.42, -1.25, 3.2, 0], [1.8, -1.0, 3.25, 0]].forEach(([x, z, r, cap], i) => { const a = cast[i], el = document.createElement('i'); a.root.visible = a.sh.visible = true; setHand(a, null); a.base = 'smile'; if (cap) capOn(a); custs.push({ ci: i, a, x, z, ry: r, face: r, st: 'show', el, slot: -1 }); });
  ui('end'); $('endmsg').textContent = '招牌全部變成金色了！大家來店門口看煙火，連奧客都來了。'; $('lit').hidden = false; $('lit').textContent = '放第 1 發煙火'; $('lit').focus({ preventScroll: true });
}
function lightFire() { if (S.st !== 'end' || S.fw >= 6 || S.t < (S.fwT || 0)) return; S.fwT = S.t + 0.12; firework(S.fw++); if (S.fw < 6) { $('lit').textContent = `放第 ${S.fw + 1} 發煙火`; return; } $('lit').hidden = true; S.over2 = 1; save(); $('endmsg').textContent = '嚕嚕，你是全世界最會顧店的狗！'; for (let i = 0; i < 6; i++) after(1.0 + i * 0.4, () => firework(i + 2)); after(1.2, () => Snd.play('bark3', 0.8)); after(4.8, () => certUI(1)); }

/* ---- 證書 ---- */
function certUI(two) {
  const big = two > 1; $('cert').classList.toggle('green', big); if (big) return certBig(two);
  S.st = 'cert'; $('cert').classList.toggle('gold', !!two); $('certh').textContent = two ? '金色店長證書' : '店長證書'; $('certp').textContent = two ? '柴犬嚕嚕把招牌全部變成金色了。' : '柴犬嚕嚕把陸陸文具所的招牌全部點亮了。'; $('certr').textContent = two ? '傳說店長' : S.day <= 10 ? '金牌店長' : '人氣店長';
  $('certn').innerHTML = rows([['營業天數', `${S.day - 1} 天`], ['結帳的客人', `${S.served} 位`], ['解決的問題', `${S.solved} 個`], ['完美蓋章', `${S.perf} 次`], ['趕走的奧客', `${(S.tape || 0) + (S.yell || 0)} 位`], ...(two ? [['一天最多收進', cash(S.best)]] : [])]);
  $('certx').textContent = two ? '十二個目標全部達成。店可以繼續開，紀錄也可以再刷新。' : '還沒結束：第二輪有六個更難的目標，達成了，招牌會變成金色。'; $('certgo').textContent = two ? '繼續經營' : '挑戰第二輪'; ui('cert'); $('certgo').focus({ preventScroll: true });
}
/* 擴店的兩張證書：城裡第一名、全台灣 22 縣市 */
function certBig(k) {
  const a = k > 2; S.st = 'cert'; $('cert').classList.remove('gold'); $('certh').textContent = a ? '全台灣最大的文具店' : '城裡第一名'; $('certp').textContent = a ? '柴犬嚕嚕在 22 個縣市都開了分店。' : '柴犬嚕嚕把小小的文具店，做成城裡賺最多的一家。'; $('certr').textContent = a ? '文具大王' : '連鎖店長';
  $('certn').innerHTML = rows([['營業天數', `${S.day - 1} 天`], ['一天最多收進', cash(S.best)], ['結帳的客人', `${S.served} 位`], ['買下的地', `${S.lots} 塊`], ['貨架', `${S.sh.length} 座`], ...(a ? [['分店', `${S.br.length} 間`]] : [])]);
  $('certx').textContent = a ? '全部都達成了。店可以繼續開，紀錄也可以再刷新。' : '還沒結束：現在可以到別的縣市開分店了，在「擴店」的「土地」裡。'; $('certgo').textContent = '繼續經營'; ui('cert'); $('certgo').focus({ preventScroll: true });
}
