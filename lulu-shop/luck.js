/* 讓人想再開一天的事，一：
   每天早上三選一（LUCK）：只有當天有效，大多有好處也有壞處。
   連續好評（S.combo）：結帳沒找錯、也沒讓客人等到生氣，就加一位。跨天繼續算，每 5 位拿一次小費，每 20 位多一包貼紙。
   有人氣走或找錯錢就從頭算。
   明天預告：打烊時先決定明天的天氣和活動（S.evDay），寫在打烊單下面。
   貼紙包和收集冊在 album.js，熟客在 fans.js。三個檔案的紀錄都在 joy0()。 */
/* 新的聲音在 audio.js；還沒有的話先用舊的（f） */
const snd = (n, f, ...a) => Snd[n] ? Snd[n](...a) : f && f();
const joy0 = () => ({ combo: 0, cbest: 0, luck: '', luckDay: 0, lk3: [], lkDay: 0, evDay: 0, packs: 0, first: 0, alb: {}, dust: 0, bad6: {}, fans: {}, flv: {}, mail: [], fansD: 0, rv: null, fes: null });
KEEP.push(...Object.keys(joy0()));
function joyNew() { Object.assign(S, joy0(), { rv: rv0(), fes: fes0() }); joyCount(); reprice(); }
/* 舊紀錄沒有這些欄位，補上去 */
function joyFix() { const d = joy0(); for (const k in d) if (S[k] == null) S[k] = d[k]; if (!S.rv) S.rv = rv0(S.served); fesFix(); joyCount(); reprice(); }

/* ---- 每天早上三選一 ----
   n 客人多幾位，w 耐心乘幾倍，z 哪幾種賣得好，price 每件多賣多少，zp 某一種多賣多少，cost 進貨打幾折，
   rep 口碑漲幾倍，rude 多幾個奧客，hunt 趕走奧客的賞金，tip 又快又準的小費，jig 一起跳舞給多少，mop 清一處給多少，dirt 多髒幾處，love 心意幾倍，pack 多幾包貼紙 */
const LUCK = [
  { id: 'flyer', n: '發傳單', ic: '3-3', g: '多 3 位客人', b: '客人比較急，耐心少兩成', add: 3, w: 0.8 },
  { id: 'slow', n: '慢慢逛', ic: 'u_fan', g: '客人的耐心多一半', b: '少 2 位客人', add: -2, w: 1.5 },
  { id: 'wrap', n: '漂亮包裝', ic: '4-4', g: '每件多賣 $10', b: '客人比較急，耐心少兩成', price: 10, w: 0.8 },
  { id: 'whole', n: '批發日', ic: 'u_ladder', g: '今天進貨全部打七折', cost: 0.7 },
  { id: 'hunt', n: '抓奧客', ic: 'roar', g: '趕走一個奧客，賞 $120', b: '奧客多 2 個', rude: 2, hunt: 120 },
  { id: 'tip', n: '小費罐', ic: 'u_maneki', g: '結帳又快又準，多拿 $30', tip: 30 },
  { id: 'dance', n: '跳舞日', ic: 'dance', g: '跟著跳舞的客人，每位給 $30', jig: 30 },
  { id: 'clean', n: '大掃除', ic: 'mop', g: '清乾淨一處，拿 $40', b: '地板多髒 3 處', mop: 40, dirt: 3 },
  { id: 'love', n: '熟客日', ic: 'fan-0', g: '客人的心意加倍', love: 2 },
  { id: 'pack', n: '貼紙日', ic: '1-0', g: '打烊多拿 1 包貼紙', b: '少 2 位客人', add: -2, pack: 1 },
  { id: 'washi', n: '紙膠帶祭', ic: '0-2', g: '紙膠帶賣得特別好，每卷多賣 $20', z: [0], zp: { 0: 20 } },
  { id: 'stamps', n: '蓋章活動', ic: '2-0', g: '印章賣得特別好，每個多賣 $20', z: [2], zp: { 2: 20 } },
  { id: 'smile', n: '笑一個', ic: 'lulu', g: '口碑漲得快一倍', b: '每件少賣 $10', rep: 2, price: -10 }];
const luckOf = () => (!S.vent && S.luckDay === S.day && LUCK.find(l => l.id === S.luck)) || {}, lk = (k, d = 0) => luckOf()[k] ?? d;
/* 客人多幾位：早上選的，加上收集冊的好處 */
const joyN = () => S.vent ? 0 : lk('add') + (page('out') ? 1 : 0) + fes('add', 0);
/* 耐心和熱賣的東西，疊在當天的天氣活動上面 */
for (const k in EVS) { const { w = 1, z = [] } = EVS[k]; Object.defineProperties(EVS[k], { w: { get: () => S.vent ? w : w * lk('w', 1) * (page('shop') ? 1.2 : 1) * fes('w', 1) }, z: { get: () => z.concat(lk('z', [])) } }); }
/* 售價和進價：原價加上今天的主意和收集冊的好處。永遠是 10 的倍數，才好找錢 */
const BASE = { p: PRICE.slice(), c: COST.slice() };
function reprice() { const l = luckOf(), up = { 0: page('washi') ? 10 : 0, 2: page('stamp') ? 20 : 0, 4: page('note') ? 20 : 0 }; BASE.p.forEach((p, z) => { PRICE[z] = Math.max(10, p + (l.price || 0) + ((l.zp || {})[z] || 0) + (up[z] || 0)); COST[z] = Math.round(BASE.c[z] * (l.cost || 1)); }); }
/* 開店前：先選今天的主意，選好才進貨。go：接著要做的事 */
let luckGo = null;
function morning(go) {
  joyFix(); faces(); joyBtns(); chipsN(); if (rvDawn(() => morning(go)) || fesMorn(() => morning(go))) return; if (S.day < 2 || S.luckDay === S.day) return go(); luckGo = go;
  if (S.lkDay !== S.day) { S.lk3 = shuffle(LUCK.filter(l => !S.lk3.includes(l.id))).slice(0, 3).map(l => l.id); S.lkDay = S.day; save(); }
  $('luckh').textContent = `第 ${S.day} 天，今天要做什麼？`; $('luckt').textContent = [EVS[S.ev]?.t, '選一個，只有今天有效。'].filter(Boolean).join(' ');
  $('luckg').innerHTML = S.lk3.map(i => LUCK.find(l => l.id === i)).map(l => `<button data-l="${l.id}"><img src="${icons[l.ic]}" alt=""><span><b>${l.n}</b><em>${l.g}</em>${l.b ? `<small>${l.b}</small>` : ''}</span></button>`).join('');
  S.st = 'luck'; ui('luck'); snd('deal', () => Snd.paper()); $('luckg').firstChild.focus({ preventScroll: true });
}
function pickLuck(id) { if (S.st !== 'luck') return; const l = LUCK.find(l => l.id === id); if (!l) return; S.luck = id; S.luckDay = S.day; reprice(); snd('choose', () => Snd.stamp(2)); lulu.happy = 1; S.st = 'prep'; ui('prep'); drawPrep(); toast(`今天是「${l.n}」：${l.g}`, 3000); const f = luckGo; luckGo = null; f && f(); }

/* ---- 開店：多的奧客、多的髒地板 ---- */
let seen = {};
function joyOpen() {
  const l = luckOf(); D.lk = l.id; D.tip = 0; D.pk = 0; seen = { D, left: 0, jig: 0, mop: 0 };
  for (let i = 0; i < (l.rude || 0); i++) arr.push({ t: S.len * (0.22 + 0.36 * i + R2() * 0.14), i: 99, rk: any(['mess', 'cut']) }); arr.sort((a, b) => a.t - b.t);
  shuffle(Array.from({ length: D.n }, (_, i) => i).filter(i => i && !D.plan[i])).slice(0, l.dirt || 0).forEach(i => { D.plan[i] = any(['mud', 'drink', 'paper']); });
  if (page('fans') && S.fansD !== S.day) { S.fansD = S.day; earn(200); D.tip += 200; }
}
const tipIn = (v, at) => { earn(v); D.tip = (D.tip || 0) + v; at && pow({ x: at.x, y: 1.3, z: at.z }, '+' + cash(v)); };

/* ---- 連續好評 ---- */
function joyPaid(c, fast, bad) {
  c.fast = fast; c.sh = !!pay.short; c.lostm = !!pay.lost; // 寫評價時會用到
  like(c, c.cart.some(i => FANS[c.ci] && i.z === FANS[c.ci].z) ? 3 : 2); let m = ''; if (fast && lk('tip')) { tipIn(lk('tip')); m = `小費 +${cash(lk('tip'))}`; } if (fes('tip', 0)) { tipIn(fes('tip', 0)); m += `點燈節 +${cash(fes('tip', 0))}`; } if (bad) return comboOff(), m; if (c.warn) return m;
  S.combo++; S.cbest = Math.max(S.cbest, S.combo); D.cmax = Math.max(D.cmax || 0, S.combo); if (S.combo % 5) return snd('combo', null, S.combo), m;
  const v = Math.min(100, S.combo * 4) * (page('lulu') ? 2 : 1), k = S.combo % 20 === 0; tipIn(v); if (k) { S.packs++; D.pk = (D.pk || 0) + 1; } after(0.3, () => { snd('combo', () => Snd.cheer(), S.combo); toast(`連續好評 ${S.combo} 位！小費 ${cash(v)}` + (k ? '，再多一包貼紙' : ''), 3000); }); return m;
}
function comboOff() { if (S.combo > 2) { const e = $('combo'); e.classList.remove('off'); void e.offsetWidth; e.classList.add('off'); snd('comboBreak'); } S.combo = 0; }
function comboUI() {
  const on = !S.vent && S.st === 'open' && (S.combo > 0 || D.cmax > 0 || !!luckOf().n), k = on ? S.combo + '|' + S.luck + S.day : ''; if (comboUI.k === k) return; const up = on && S.combo > (comboUI.n || 0) && comboUI.k; comboUI.k = k; comboUI.n = S.combo; $('combo').hidden = !on; if (!on) return;
  $('combob').textContent = S.combo; $('combop').innerHTML = [0, 1, 2, 3, 4].map(i => `<i class="${i < S.combo % 5 || (S.combo && S.combo % 5 === 0) ? 'on' : ''}"></i>`).join(''); $('combol').textContent = luckOf().n ? `今天：${luckOf().n}` : ''; $('combo').setAttribute('aria-label', `連續好評 ${S.combo} 位，每 5 位有小費`); if (up) { const e = $('combo'); e.classList.remove('up', 'off'); void e.offsetWidth; e.classList.add('up'); }
}
/* 每一格：有人氣走就斷掉；跳舞和打掃的獎金 */
function joyStep() {
  if (D !== seen.D) { seen = { D, left: D.left || 0, jig: D.jig || 0, mop: D.mop || 0 }; joyCount(); reprice(); rvAgain(); } // 換了一天，或是從營業到一半接著玩
  if (!S.vent) { if (D.left > seen.left) { seen.left = D.left; comboOff(); } if (D.jig > seen.jig) { const v = (D.jig - seen.jig) * lk('jig'); seen.jig = D.jig; if (v) { tipIn(v, P); Snd.coin(); } } if (D.mop > seen.mop) { const v = (D.mop - seen.mop) * lk('mop'); seen.mop = D.mop; if (v) { tipIn(v, P); Snd.coin(); } } }
  comboUI(); fesStep();
}

/* ---- 打烊：貼紙包、明天預告 ---- */
const TMR = { no: '是平常的一天', rain: '會下雨，客人少，地板容易髒', exam: '學校段考結束，貼紙和原子筆先多進一點', mail: '郵局出新郵票，明信片和印章會賣得好', fair: '隔壁巷子有市集，客人會變多', lamp: '就是點燈節，客人會變多' };
/* 在 S.day 已經加一之後呼叫 */
function joyNight() {
  const l = LUCK.find(l => l.id === D.lk) || {}, nice = !D.left && D.served >= 5, n = 1 + (nice ? 1 : 0) + (l.pack || 0); S.packs += n; S.mailN = 0; S.keep = 0; fansNight(); rvNight(); fesNight(); S.ev = rollEv(); S.evDay = S.day;
  const L = $('daylist'); if (D.tip) L.firstElementChild.insertAdjacentHTML('afterend', rows([['其中小費和獎金', cash(D.tip)]]));
  L.insertAdjacentHTML('afterbegin', rows([...(D.cmax ? [['連續好評', `${S.combo} 位` + (S.combo < S.cbest ? `，最高 ${S.cbest} 位` : '，新紀錄')]] : []), ['拿到的貼紙包', `${n + (D.pk || 0)} 包` + (nice ? '（沒人氣走 +1）' : '')], ...fesRow()]));
  const nw = UPS.filter(u => u.dy === S.day && !has(u.id)).map(u => u.n), near = fanNear(); $('dayn3').textContent = [`明天${TMR[S.ev]}。`, nw.length ? `會進新東西：${nw.join('、')}。` : '', fesTmr(), near].filter(Boolean).join(''); if (!S.fin) $('daygo').textContent = S.rv.day.length ? '看今天的評價' : S.mail.length ? '看今天收到的信' : '拆貼紙包'; setTimeout(() => S.st === 'day' && snd('tomorrow'), 1100);
}
/* 按「準備明天」之前，先看信、拆貼紙包。還有東西要看就回傳 true */
function gifts() { if (S.fin) return false; if (S.rv.day.length) { openRv(1); return true; } const i = S.mail.findIndex(m => m[0] !== 'f' || S.mailN < 2); if (i >= 0) { openMail(S.mail.splice(i, 1)[0]); return true; } if (S.packs > 0 && !S.keep) { openPack(() => { S.st = 'day'; nextDay(); }); return true; } return false; }
