/* 讓人想再開一天的事，四：點燈節（第 8 天開始，每 7 天一次）。
   點燈節前四天，每天早上有一位熟客來拜託一件事：要多少東西（z、n），還要做到一件顧店的事（k、m）。
   東西在開店前的「點燈節」那一頁裝箱，從倉庫拿，照進貨價算；顧店的事在營業時累積，可以跨天。
   兩樣都好了就亮一盞燈籠，點燈節那天就有一個好處（e）。晚上收回貨款，四盞都亮的話，店裡會留下一盞。
   S.fes：d 哪一天是點燈節，n 辦過幾次，k 留下幾盞，o 這次的四件事（i 誰，g 裝了幾個，f 前幾天做了幾次，ok 燈亮了，s 信看過了） */
const FT = {
  help: ['幫客人解決問題', '個', d => d.solved], mop: ['把髒地板清乾淨', '處', d => d.mop], ink: ['蓋章蓋在正中間', '次', d => d.ink], chg: ['找錢沒找錯', '次', d => d.chg],
  talk: ['把客人勸好', '位', d => d.talk], rude: ['處理奧客', '個', d => d.tape + d.yell + (d.tkr || 0)] }; // talk：右下的「勸導客人」；rude：教訓走、勸好都算
const FX = { w: { v: 1.3, t: '客人的耐心多 30%', s: '耐心多 30%' }, add: { v: 2, t: '多 2 位客人', s: '再多 2 位' }, tip: { v: 20, t: '每位客人多給 $20', s: '每位多給 $20' }, love: { v: 2, t: '客人的心意加倍', s: '心意加倍' } }; // s 是短的寫法
/* 照 FANS 的順序。t 是第一次和第二次來拜託時說的話 */
const ORD = [
  { z: 0, n: 14, k: 'talk', m: 2, e: 'love', c: '#e8839a', t: ['我想在每根電線桿上綁一圈紙花。花我自己做，綁的時候要用很多紙膠帶。', '上次的紙花，有人拿回家當項鍊。這次我多做一點，讓大家都可以戴。'] },
  { z: 1, n: 14, k: 'mop', m: 3, e: 'w', c: '#5f9f6a', t: ['我來管隊伍，先發號碼牌就不會吵架。號碼牌我想用貼紙做。', '上次號碼牌發到一半就沒了，我只好用喊的。這次先做多一點。'] },
  { z: 3, n: 18, k: 'ink', m: 2, e: 'tip', c: '#6fa8dc', t: ['我想寄邀請卡給巷子裡的每一戶。字我來寫，明信片可以拜託你嗎？', '上次有兩戶沒收到邀請卡，阿嬤唸了我三天。這次每個信箱都要放。'] },
  { z: 1, n: 14, k: 'help', m: 5, e: 'w', c: '#f0a03c', t: ['巷子裡要辦點燈節了！那天我會烤熱麵包，袋子的封口想用你們家的貼紙。', '上次的麵包半小時就沒了，還有人來聞空袋子。這次我要烤兩倍。'] },
  { z: 4, n: 6, k: 'chg', m: 4, e: 'love', c: '#8f7cc0', t: ['我負責出燈謎，猜對的人送一本筆記本。題目很難，應該送不完。', '上次的燈謎沒有人猜對。編輯叫我出簡單一點，所以筆記本要多準備。'] },
  { z: 0, n: 14, k: 'mop', m: 4, e: 'add', c: '#d9534a', t: ['點燈節要有一塊大招牌。我想整塊用紙膠帶貼，晚上照到燈會亮亮的。', '上次的招牌被說太小。這次我要貼到二樓高，你先不要跟房東講。'] },
  { z: 2, n: 6, k: 'rude', m: 3, e: 'tip', c: '#4fa7a5', t: ['我想辦集章活動，把整條巷子走完，就能蓋滿一張。印章要耐用一點的。', '上次有人集滿之後，又從頭走了一遍。這次我想多放幾個點。'] },
  { z: 5, n: 14, k: 'help', m: 5, e: 'add', c: '#e6c13a', t: ['我們全班都要來！老師說要寫觀察日記，可是大家的筆都沒水了。', '上次的觀察日記，全班都在寫你的尾巴。這次隔壁班也要來。'] }];
const FSET = [[3, 5, 2, 4], [7, 0, 6, 1]], fesSet = n => FSET[n % 2].map(i => ({ i, g: 0, f: 0, ok: 0, s: 0 }));
/* 第一次在第 8 天。接著舊紀錄玩的話，至少留兩天準備 */
function fes0(day = 1) { let d = 8; while (d - day < 2) d += 7; return { d, n: 0, k: 0, o: fesSet(0) }; }
/* 紀錄裡沒有，或是日子已經過了，就排下一次 */
function fesFix() { const f = S.fes; if (!f || !Array.isArray(f.o) || f.o.length !== 4) S.fes = fes0(S.day); else if (f.d < S.day) S.fes = { ...fes0(S.day), n: f.n, k: f.k, o: fesSet(f.n) }; }
const fesIn = j => S.day >= S.fes.d - 4 + j, fesOn = () => !!S.fes && fesIn(0), fesLit = () => S.fes.o.filter(o => o.ok).length;
/* 辦越多次，要的越多。第一次少一點，那幾天錢還要拿去買店裡的東西 */
const fesN = o => Math.round(ORD[o.i].n * (S.fes.n ? Math.min(2.5, 1 + 0.3 * S.fes.n) : 0.65)), fesM = o => Math.round(ORD[o.i].m * Math.min(2.4, 1 + 0.35 * S.fes.n));
const fesF = o => Math.min(fesM(o), o.f + (S.vent || D.fc ? 0 : FT[ORD[o.i].k][2](D) || 0));
/* 點燈節當天的好處，沒有的話回傳 d */
const fes = (k, d) => S.ev === 'lamp' && !S.vent && S.fes && S.fes.o.some(o => o.ok && ORD[o.i].e === k) ? FX[k].v : d;
const fesW = i => flv(i) ? FANS[i].n : LOOKS[i].n; // 還不熟的時候不知道名字
const rollEv = () => S.fes && S.day === S.fes.d ? 'lamp' : any(['no', 'rain', 'exam', 'mail', 'fair']);
function fesT() { const l = S.fes ? S.fes.o.filter(o => o.ok).map(o => FX[ORD[o.i].e].s) : []; return `今天是點燈節，會多兩位客人。${l.length ? `燈籠亮了 ${l.length} 盞：${l.join('、')}。` : ''}`; }

/* ---- 早上來拜託的信、點燈節晚上的信（紙是 fans.js 的） ---- */
function fesMorn(go) {
  if (S.vent || !S.fes) return false; const z = S.mail.findIndex(m => m[0] === 'z'), j = S.fes.o.findIndex((o, j) => !o.s && !o.ok && fesIn(j)); if (z < 0 && j < 0) return false;
  openMail(z < 0 ? ['o', j] : S.mail.splice(z, 1)[0], () => { if (z < 0) S.fes.o[j].s = 1; S.st = 'prep'; ui('prep'); save(); go(); }); return true;
}
/* 回傳標題、內容、下面那一行、圖、按鈕 */
function fesMail([k, a, b, c]) {
  if (k === 'z') return [a ? `亮了 ${a} 盞燈籠` : '點燈節結束了', ['這次沒有燈籠亮，大家拿手機照路，還是走完了整條巷子。下次再一起準備。', '只亮了一盞，大家都擠在那盞下面聊天，聊到很晚才回家。', '巷子亮了一半。有人說這樣剛剛好，另一半可以看星星。', '三盞都亮了。最後一盞的位置，有人放了一支手電筒。', '四盞燈籠都亮了，整條巷子像白天一樣。大家說好，下次還要在你們店門口集合。'][a], [b ? `收到貨款 ${cash(b)}` : '', c ? `貼紙包 ${c} 包` : '', a > 3 ? '一盞燈籠留在店裡' : ''].filter(Boolean).join('、') || `下一次點燈節是第 ${S.fes.d} 天`, icons.lulu, '收下'];
  const o = S.fes.o[a], q = ORD[o.i], [, w, u] = ZONES[q.z], f = FT[q.k]; return [`${fanName(o.i)}來拜託你`, q.t[S.fes.n >> 1 & 1], `第 ${S.fes.d} 天點燈節以前，準備${w} ${fesN(o)} ${u}，再${f[0]} ${fesM(o)} ${f[1]}。燈籠亮了，那天${FX[q.e].t}。裝箱的錢晚上會還你，再多給 50%。`, icons['fan-' + o.i], '好，交給我'];
}

/* ---- 開店前的「點燈節」那一頁 ---- */
let fesSeen = 0;
/* 還能裝幾個。架上快空的時候留一點錢進貨，不然會開不了店 */
const fesCan = o => { const c = COST[ORD[o.i].z], keep = S.stock.reduce((a, b) => a + b) < 12 ? 300 : 0; return clamp(Math.floor((S.money - keep) / c), 0, fesN(o) - o.g); };
function fesTab() {
  const on = fesOn(), e = $('tab2'); if (!on && tab === 2) tab = 0; e.hidden = !on; if (!on) return; if (tab === 2) fesSeen = S.day; e.setAttribute('aria-selected', tab === 2); e.classList.toggle('new', tab !== 2 && fesSeen !== S.day && S.fes.o.some((o, j) => fesIn(j) && o.g < fesN(o)));
}
function fesList() {
  const left = S.fes.d - S.day; return `<li class="fh"><p>${left ? `第 ${S.fes.d} 天是點燈節，還有 ${left} 天。` : `今天就是點燈節！${fesLit() < 4 ? '現在裝箱還來得及。' : ''}`}東西和事情都做到，就亮一盞燈籠。</p><p class="fb">裝箱的錢，點燈節晚上會還你。燈籠亮了，再多給 50%。</p></li>` + S.fes.o.map((o, j) => {
    if (!fesIn(j)) return `<li class="fo lock"><i style="--c:#b9a889"></i><div><b>？</b><small>第 ${S.fes.d - 4 + j} 天早上會有人來</small></div></li>`;
    const q = ORD[o.i], [, w, u] = ZONES[q.z], f = FT[q.k], N = fesN(o), M = fesM(o), v = fesF(o), can = fesCan(o), dot = (d, t) => `<small${d ? ' class="ok"' : ''}>${t}</small>`;
    return `<li class="fo${o.ok ? ' lit' : ''}"><i style="--c:${q.c}"></i><div><b>${fanName(o.i)}</b>${o.ok ? dot(1, '燈籠亮了') : dot(o.g >= N, `${w} ${o.g}／${N} ${u}`) + dot(v >= M, `${f[0]} ${v}／${M} ${f[1]}`)}<small>${o.ok ? '點燈節那天，' : '亮了：'}${FX[q.e].t}</small></div>${o.ok || o.g >= N ? `<em>${o.ok ? '' : '裝好了'}</em>` : `<button class="btn sm" data-o="${j}"${can ? '' : ' disabled'}>${can ? `裝 ${can} ${u}<br>−${cash(can * COST[q.z])}` : S.money < COST[q.z] ? '錢不夠' : '先把架上補滿'}</button>`}</li>`;
  }).join('');
}
function fesPack(j) { const o = S.fes.o[j]; if (S.st !== 'prep' || !o || o.ok || !fesIn(j)) return; const n = fesCan(o), v = n * COST[ORD[o.i].z]; if (n < 1) return; o.g += n; S.money -= v; S.d0 += v; Snd.paper(); Snd.give(); fesStep(); drawPrep(); save(); }

/* ---- 燈籠亮了沒有（每一格看一次） ---- */
function fesStep() {
  fesDraw(); if (S.vent || !S.fes || !['prep', 'open', 'zone', 'day'].includes(S.st) || !fesOn()) return;
  S.fes.o.forEach((o, j) => {
    if (o.ok || !fesIn(j)) return; const v = fesF(o), q = ORD[o.i], done = v >= fesM(o), full = o.g >= fesN(o);
    if (done && full) { o.ok = 1; const n = fesW(o.i); fesDraw(); Snd.light(); lulu.happy = 1.6; const at = LAMPS.now[j].position; burst(at.x, at.y, at.z, '#ffd36a', 24); if (S.st !== 'day') toast(`${n}的燈籠亮了！點燈節那天，${FX[q.e].t}`, 4200); if (S.st === 'prep') { S.focus = { u: { at: [at.x, at.y, at.z] }, t: 2.6 }; peek(1); } return; }
    if (S.st === 'open' && done && !D['fd' + j] && o.f < fesM(o)) { D['fd' + j] = 1; Snd.find(); toast(`${fesW(o.i)}拜託的事做到了，還差${ZONES[q.z][1]} ${fesN(o) - o.g} ${ZONES[q.z][2]}，明天早上裝箱`, 3400); }
  });
}
/* 還沒做到的事，也寫在目標那張紙上 */
const fesGoals = () => !fesOn() || S.vent ? '' : S.fes.o.map((o, j) => { if (!fesIn(j) || o.ok) return ''; const q = ORD[o.i], f = FT[q.k], v = fesF(o), M = fesM(o), N = fesN(o); return `<li class="fg"><i style="--c:${q.c}"></i><div><b>${f[0]}</b><span class="bar"><u style="transform:scaleX(${v / M})"></u></span><small>${fesW(o.i)}的燈籠，${o.g < N ? `還差${ZONES[q.z][1]} ${N - o.g} ${ZONES[q.z][2]}` : '東西裝好了'}</small></div><em>${v}／${M}</em></li>`; }).join('');

/* ---- 打烊 ---- */
/* S.day 已經加一。先把今天做的記下來；今天是點燈節的話，算貨款、換下一次 */
function fesNight() {
  if (!S.fes) return; const F = S.fes, was = S.day - 1; if (was >= F.d - 4) F.o.forEach((o, j) => { if (was >= F.d - 4 + j) o.f = fesF(o); }); D.fc = 1; if (was < F.d) return;
  F.o.forEach(o => { if (o.g >= fesN(o) && o.f >= fesM(o)) o.ok = 1; }); const lit = fesLit(), pay = F.o.reduce((a, o) => a + o.g * BASE.c[ORD[o.i].z] * (o.ok ? 1.5 : 1), 0), v = Math.round(pay / 10) * 10, k = [0, 0, 1, 1, 3][lit];
  S.money += v; S.packs += k; S.mail.unshift(['z', lit, v, k]); S.fes = { d: F.d + 7, n: F.n + 1, k: Math.min(8, F.k + (lit > 3 ? 1 : 0)), o: fesSet(F.n + 1) };
}
/* 還缺的東西。打烊單和最後兩天早上會提醒，不然錢容易先花在別的地方 */
const fesLack = () => fesOn() ? S.fes.o.filter((o, j) => fesIn(j) && !o.ok && o.g < fesN(o)).map(o => `${ZONES[ORD[o.i].z][1]} ${fesN(o) - o.g} ${ZONES[ORD[o.i].z][2]}`).join('、') : '';
const fesHint = () => { const l = S.fes && S.fes.d - S.day < 2 ? fesLack() : ''; return l ? `點燈節還缺${l}，記得先裝箱。` : ''; };
/* 打烊單上的一行，和明天預告的一句 */
const fesRow = () => fesOn() && S.day - 1 >= S.fes.d - 4 ? [['點燈節', `還有 ${S.fes.d - S.day + 1} 天，燈籠亮了 ${fesLit()}／4`]] : [];
const fesTmr = () => S.fes && S.day >= S.fes.d - 4 && S.day < S.fes.d ? '明天早上有人要來拜託你一件事。' : '';

/* ---- 燈籠的模型 ----
   LAMPS.now：這次的四盞，掛在門口，做到了才亮。LAMPS.keep：留下來的，掛在櫃台後面的牆上 */
const LAMPS = { k: '', now: [], keep: [] };
function lampModel(h) {
  const G = new T.Group(), skin = [], body = (c, k) => { const b = new Batch(), n = 14; for (let i = 0; i < n; i++) { const a = -1.2 + 2.4 * i / n, e = -1.2 + 2.4 * (i + 1) / n; b.lathe(0, 0, 0, [[Math.cos(a) * 0.15, Math.sin(a) * 0.125], [Math.cos(e) * 0.15, Math.sin(e) * 0.125]], col(c, k * (i % 2 ? 0.82 : 1) * (1.12 - Math.abs(i - 6.5) * 0.045)), { seg: 18, cap: 0 }); } return b.geo(); };
  const f = new Batch(), red = col('#a8281e'), blk = col('#33261d'); for (const s of [-1, 1]) f.cyl(0, s * 0.128 - 0.011, 0, 0.062, 0.022, blk, { seg: 14, bot: 1 }); f.cyl(0, 0.13, 0, 0.004, 0.2, blk, { seg: 5 }); f.cyl(0, -0.2, 0, 0.004, 0.07, red, { seg: 5 }); f.cyl(0, -0.27, 0, 0.016, 0.075, red, { seg: 8, bot: 1 });
  G.add(new T.Mesh(f.geo(), MAT.softC), skin[0] = new T.Mesh(body('#cbbfa8', 0.8), MAT.softC), skin[1] = new T.Mesh(body(h, 1.5), MAT.glow)); const halo = skin[2] = new T.Sprite(new T.SpriteMaterial({ map: haloT(), color: col(h, 0.5), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); halo.scale.setScalar(0.62); G.add(halo);
  G.light = on => { skin[0].visible = !on; skin[1].visible = skin[2].visible = !!on; }; G.light(0); scene.add(G); return G;
}
/* 有變才重畫 */
function fesDraw() {
  if (!GR || !S.fes) return; const on = !S.vent && (fesOn() || S.fes.k > 0), k = on ? [S.fes.n, S.fes.k, fesOn(), ...S.fes.o.map(o => o.ok)].join() : ''; if (k === LAMPS.k) return; LAMPS.k = k; const show = on && fesOn();
  if (show && LAMPS.n !== S.fes.n) { LAMPS.now.forEach(g => scene.remove(g)); LAMPS.n = S.fes.n; LAMPS.now = S.fes.o.map((o, j) => { const g = lampModel(ORD[o.i].c); g.position.set(5.3 - j * 1.4, 2.02, -0.42); return g; }); }
  LAMPS.now.forEach((g, j) => { g.visible = show; g.light(show && S.fes.o[j].ok); }); while (LAMPS.keep.length < S.fes.k) { const j = LAMPS.keep.length, g = lampModel(ORD[FSET.flat()[j]].c); g.position.set(5.75 - j * 0.72, 2.32, 6.62); g.light(1); LAMPS.keep.push(g); } LAMPS.keep.forEach((g, j) => { g.visible = on && j < S.fes.k; });
}
