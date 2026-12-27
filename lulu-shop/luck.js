/* 讓人想再開一天的事，一：
   每天早上三選一（LUCK）：只有當天有效，大多有好處也有壞處。
   連續好評（S.combo）：結帳沒找錯、也沒讓客人等到生氣，就加一位。跨天繼續算，每 5 位拿一次小費，每 20 位多一包貼紙。
   有人氣走或找錯錢就從頭算。
   明天預告：打烊時先決定明天的天氣和活動（S.evDay），寫在打烊單下面。
   貼紙包和收集冊在 album.js，熟客在 fans.js。三個檔案的紀錄都在 joy0()。 */
/* 新的聲音在 audio.js；還沒有的話先用舊的（f） */
const snd = (n, f, ...a) => Snd[n] ? Snd[n](...a) : f && f();
const joy0 = () => ({ combo: 0, cbest: 0, luck: '', luckDay: 0, lk3: [], lkDay: 0, evDay: 0, packs: 0, first: 0, alb: {}, dust: 0, bad6: {}, fans: {}, flv: {}, mail: [], fansD: 0, albY: 0, albT: 0, rv: null, fes: null });
KEEP.push(...Object.keys(joy0()));
function joyNew() { Object.assign(S, joy0(), { rv: rv0(), fes: fes0() }); joyCount(); reprice(); }
/* 舊紀錄沒有這些欄位，補上去 */
function joyFix() { const d = joy0(); for (const k in d) if (S[k] == null) S[k] = d[k]; if (!S.rv) S.rv = rv0(S.served); fesFix(); joyCount(); reprice(); }

/* ---- 每天早上三選一 ----
   卡片上寫的：h 選了會怎樣（大字），g 好處再說清楚一點，b 代價（紅字），s 營業時掛在旁邊的提醒，k 是哪一類。
   g 和 b 拿到的 e 是 luckEst 估的錢，用今天會來幾位客人、架上賣多少算出來的。no() 是 true 就不會出現。
   效果：add 客人多幾位，w 耐心乘幾倍，z 哪幾種賣得好，price 每件多賣多少，zp 某一種多賣多少，cost 進貨打幾折，
   rep 口碑漲幾倍，rude 多幾個奧客，hunt 趕走奧客的賞金，tip 又快又準的小費，odds 勸導成功多幾 %，talk 勸好一位給多少，mop 清一處給多少，dirt 多髒幾處，love 心意幾倍，pack 多幾包貼紙 */
const HURRY = '客人等不久就會生氣，手腳要快';
const LUCK = [
  { id: 'flyer', n: '發傳單', ic: '3-3', k: '賺錢', h: '今天多 3 位客人', g: e => `大約多賺 ${e}`, b: () => HURRY, s: '多 3 位客人', add: 3, w: 0.8 },
  { id: 'slow', n: '慢慢逛', ic: 'u_fan', k: '輕鬆', h: '客人很有耐心，不容易生氣', g: () => '等的時間多 50%，可以慢慢來', b: e => `少 2 位客人，大約少賺 ${e}`, s: '客人不急', add: -2, w: 1.5 },
  { id: 'wrap', n: '漂亮包裝', ic: '4-4', k: '賺錢', h: '每樣東西都多賣 $10', g: e => `大約多賺 ${e}`, b: () => HURRY, s: '每件多 $10', price: 10, w: 0.8 },
  { id: 'whole', n: '批發日', ic: 'u_ladder', k: '省錢', h: '今天進貨便宜 30%', g: e => `把架上補滿，大約省 ${e}`, s: '進貨便宜 30%', cost: 0.7 },
  { id: 'hunt', n: '抓奧客', ic: 'roar', k: '賺錢', h: '趕走一個奧客，拿 $120', g: e => `全部趕走，大約拿 ${e}`, b: () => '奧客會多來 2 個。用勸的沒有獎金', s: '奧客一個 $120', rude: 2, hunt: 120 },
  { id: 'tip', n: '小費罐', ic: 'u_maneki', k: '賺錢', h: '快又沒找錯，多拿 $30', g: e => `手腳快的話，大約拿 ${e}`, s: '快又準 +$30', tip: 30 },
  { id: 'talk', n: '好好說', ic: 'soft', k: '口碑', h: '勸導客人，成功多 20%', g: () => '勸好一位，再多拿 $60', s: '勸好一位 +$60', odds: 20, talk: 60 },
  { id: 'clean', n: '大掃除', ic: 'mop', k: '賺錢', h: '掃地可以賺錢', g: e => `掃乾淨一處拿 $40，大約拿 ${e}`, b: () => '地板會多髒 3 處', s: '掃一處 $40', mop: 40, dirt: 3 },
  { id: 'love', n: '熟客日', ic: 'fan-0', k: '熟客', h: '跟客人變熟的速度加倍', g: () => '愛心滿一格，就會收到信和禮物', no: () => FANS.every((_, i) => flv(i) > 4), s: '愛心加倍', love: 2 },
  { id: 'pack', n: '貼紙日', ic: '1-0', k: '貼紙', h: '打烊多拿 1 包貼紙', g: () => '一包三張，每張都讓店變強', b: e => `少 2 位客人，大約少賺 ${e}`, s: '多 1 包貼紙', add: -2, pack: 1 },
  { id: 'washi', n: '紙膠帶祭', ic: '0-2', k: '賺錢', h: '紙膠帶每卷多賣 $60', g: e => `很多人來買，大約多賺 ${e}。紙膠帶先補滿`, s: '紙膠帶 +$60', z: [0], zp: { 0: 60 } },
  { id: 'stamps', n: '蓋章活動', ic: '2-0', k: '賺錢', h: '印章每個多賣 $40', g: e => `很多人來買，大約多賺 ${e}。印章先補滿`, s: '印章 +$40', z: [2], zp: { 2: 40 } },
  { id: 'smile', n: '笑一個', ic: 'lulu', k: '口碑', h: '口碑漲得快一倍', g: () => '口碑越高，每天客人越多', b: e => `每樣少賣 $10，大約少賺 ${e}`, no: () => S.rep > 4.7, s: '口碑漲兩倍', rep: 2, price: -10 }];
/* 照平常的樣子過一天，扣掉進貨大約賺多少 */
function dayEst(l) {
  const A_ = zs(), up = albUp(), hz = (EV().z || []).concat(l.z || []), w = z => wantOf(z) * (hz.includes(z) || (z > 7 && (EV().g || []).includes(S.sh[z - 8].t)) ? 2.4 : 1) * pzW(z), sum = A_.reduce((a, z) => a + w(z), 0), n = crowd(l.add || 0), k = 1.84 + (has('u_maneki') ? 0.55 : 0) + (has('u_room') ? 0.4 : 0) + hard().b + (shelfN() > 3 ? 0.4 : 0) + (shelfN() > 9 ? 0.4 : 0);
  const q = A_.map(z => 1 - (1 - w(z) / sum) ** k), t = 0.95 * k / q.reduce((a, v) => a + v, 0), per = A_.reduce((a, z, i) => a + Math.min(1, q[i] * t) * pzKeep(z) * (Math.max(10, BASE.p[z] + pzAdd(z) + (l.price || 0) + ((l.zp || {})[z] || 0) + (up[z] || 0)) - BASE.c[z]), 0); // 同一種一個人只買一樣，進貨的錢先扣掉
  return n * per + n * 0.7 * (l.tip || 0) + (clamp(Math.round(n * 0.24), 2, 5) + (l.dirt || 0)) * (l.mop || 0) + ((lv() ? hard().r : 2) + (l.rude || 0)) * (l.hunt || 0);
}
function luckEst(l) { const v = l.cost ? zs().reduce((a, z) => a + (cap() - S.stock[z]) * BASE.c[z], 0) * (1 - l.cost) : Math.abs(dayEst(l) - dayEst({})), q = v < 300 ? 10 : 50; return cash(Math.max(q, Math.round(v / q) * q)); }
const luckOf = () => (!S.vent && S.luckDay === S.day && LUCK.find(l => l.id === S.luck)) || {}, lk = (k, d = 0) => luckOf()[k] ?? d;
/* 客人多幾位：早上選的，加上點燈節 */
const joyN = () => S.vent ? 0 : lk('add') + fes('add', 0);
/* 耐心和熱賣的東西，疊在當天的天氣活動上面 */
for (const k in EVS) { const { w = 1, z = [] } = EVS[k]; Object.defineProperties(EVS[k], { w: { get: () => S.vent ? w : w * lk('w', 1) * (1 + boon('shop') / 100) * fes('w', 1) }, z: { get: () => z.concat(lk('z', [])) } }); }
/* 售價和進價：原價加上今天的主意和收集冊的好處。永遠是 10 的倍數，才好找錢 */
const BASE = { p: PRICE.slice(), c: COST.slice() };
const ALBZ = { 0: 'washi', 1: 'sticker', 2: 'stamp', 3: 'card', 4: 'note', 6: 'out', 7: 'out' }, albUp = () => { const o = {}; for (const z in ALBZ) o[z] = boon(ALBZ[z]); return o; }; // 收集冊讓每一種多賣多少
function reprice() { const l = luckOf(), up = albUp(); BASE.p.forEach((p, z) => { PRICE[z] = Math.max(10, p + pzAdd(z) + (l.price || 0) + ((l.zp || {})[z] || 0) + (up[z] || 0)); COST[z] = Math.round(BASE.c[z] * (l.cost || 1)); }); pzShow(); }
/* 開店前：先選今天的主意，選好才進貨。go：接著要做的事 */
let luckGo = null;
function morning(go) {
  joyFix(); faces(); joyBtns(); chipsN(); if (rvDawn(() => morning(go)) || fesMorn(() => morning(go))) return; if (S.day < 2 || S.luckDay === S.day) return go(); luckGo = go;
  if (S.lkDay !== S.day) { S.lk3 = shuffle(LUCK.filter(l => !S.lk3.includes(l.id) && !(l.no && l.no()))).slice(0, 3).map(l => l.id); S.lkDay = S.day; save(); }
  $('luckh').textContent = `第 ${S.day} 天，今天要做什麼？`; $('luckt').textContent = [EVS[S.ev]?.t, '選一個，今天有效。'].filter(Boolean).join(' ');
  $('luckg').innerHTML = S.lk3.map(i => LUCK.find(l => l.id === i)).map(l => `<button data-l="${l.id}"><img src="${icons[l.ic]}" alt=""><span><i>${l.n}<u>${l.k}</u></i><b>${l.h}</b><em>${l.g(luckEst(l))}</em>${l.b ? `<small>${l.b(luckEst(l))}</small>` : ''}</span></button>`).join('');
  S.st = 'luck'; ui('luck'); snd('deal', () => Snd.paper()); $('luckg').firstChild.focus({ preventScroll: true });
}
function pickLuck(id) { if (S.st !== 'luck') return; const l = LUCK.find(l => l.id === id); if (!l) return; S.luck = id; S.luckDay = S.day; reprice(); snd('choose', () => Snd.stamp(2)); lulu.happy = 1; S.st = 'prep'; ui('prep'); drawPrep(); toast(`今天是「${l.n}」。${l.h}`, 3000); const f = luckGo; luckGo = null; f && f(); }

/* ---- 開店：多的奧客、多的髒地板 ---- */
let seen = {};
function joyOpen() {
  const l = luckOf(); D.lk = l.id; D.tip = 0; D.pk = 0; seen = { D, left: 0, talk: 0, mop: 0 };
  for (let i = 0; i < (l.rude || 0); i++) arr.push({ t: S.len * (0.22 + 0.36 * i + R2() * 0.14), i: 99, rk: any(['mess', 'cut']) }); arr.sort((a, b) => a.t - b.t);
  shuffle(Array.from({ length: D.n }, (_, i) => i).filter(i => i && !D.plan[i])).slice(0, l.dirt || 0).forEach(i => { D.plan[i] = any(['mud', 'drink', 'paper']); });
  const f = boon('fans'); if (f && S.fansD !== S.day) { S.fansD = S.day; earn(f); D.tip += f; albGain('fans', f); after(1.6, () => goldPop(P, f, '熟客送來')); }
}
const tipIn = (v, at) => { earn(v); D.tip = (D.tip || 0) + v; at && pow({ x: at.x, y: 1.3, z: at.z }, '+' + cash(v)); };

/* 這位客人買的東西，收集冊和今天的卡各多賺了多少。嚕嚕、收銀員、自助結帳都要算。回傳收集冊多賺的 */
function saleUp(c) { if (S.vent) return 0; const l = luckOf(), up = albUp(); let a = 0; for (const i of c.cart) { a += up[i.z] || 0; albGain(ALBZ[i.z], up[i.z] || 0); D.lkE = (D.lkE || 0) + (l.price || 0) + ((l.zp || {})[i.z] || 0); } return a; }

/* ---- 連續好評 ---- */
function joyPaid(c, fast, bad) {
  c.fast = fast; c.ct = pay.t; c.sh = !!pay.short; c.lostm = !!pay.lost; // 寫評價時會用到
  like(c, c.cart.some(i => FANS[c.ci] && i.z === FANS[c.ci].z) ? 3 : 2); const a = saleUp(c), ex = [], tip = fast ? lk('tip') : 0, ft = fes('tip', 0);
  D.lkE = (D.lkE || 0) + tip; if (a) ex.push(`收集冊 +${cash(a)}`); if (tip) { tipIn(tip); ex.push(`小費 +${cash(tip)}`); } if (ft) { tipIn(ft); ex.push(`點燈節 +${cash(ft)}`); } const m = ex.join('，'); if (bad) return comboOff(), m; if (c.warn) return m;
  S.combo++; S.cbest = Math.max(S.cbest, S.combo); D.cmax = Math.max(D.cmax || 0, S.combo); if (S.combo % 5) return snd('combo', null, S.combo), m;
  const v = Math.min(100, S.combo * 4), k = S.combo % 20 === 0; tipIn(v); if (k) { S.packs++; D.pk = (D.pk || 0) + 1; } after(0.3, () => { snd('combo', () => Snd.cheer(), S.combo); toast(`連續好評 ${S.combo} 位！小費 ${cash(v)}` + (k ? '，再多一包貼紙' : ''), 3000); }); return m;
}
function comboOff() { if (S.combo > 2) { const e = $('combo'); e.classList.remove('off'); void e.offsetWidth; e.classList.add('off'); snd('comboBreak'); } S.combo = 0; }
function comboUI() {
  const on = !S.vent && S.st === 'open' && (S.combo > 0 || D.cmax > 0 || D.alb > 0 || !!luckOf().n), k = on ? S.combo + '|' + S.luck + S.day + '|' + (D.alb || 0) : ''; if (comboUI.k === k) return; const up = on && S.combo > (comboUI.n || 0) && comboUI.k; comboUI.k = k; comboUI.n = S.combo; $('combo').hidden = !on; if (!on) return;
  $('combob').textContent = S.combo; $('combop').innerHTML = [0, 1, 2, 3, 4].map(i => `<i class="${i < S.combo % 5 || (S.combo && S.combo % 5 === 0) ? 'on' : ''}"></i>`).join(''); $('combol').textContent = luckOf().s || ''; perkHud(); $('combo').setAttribute('aria-label', `連續好評 ${S.combo} 位，每 5 位有小費`); if (up) { const e = $('combo'); e.classList.remove('up', 'off'); void e.offsetWidth; e.classList.add('up'); }
}
/* 每一格：有人氣走就斷掉；勸導和打掃的獎金 */
function joyStep() {
  if (D !== seen.D) { seen = { D, left: D.left || 0, talk: D.talk || 0, mop: D.mop || 0 }; joyCount(); reprice(); rvAgain(); } // 換了一天，或是從營業到一半接著玩
  if (!S.vent) { if (D.left > seen.left) { seen.left = D.left; comboOff(); } if (D.talk > seen.talk) { const v = (D.talk - seen.talk) * lk('talk'); seen.talk = D.talk; if (v) { tipIn(v, P); D.lkE = (D.lkE || 0) + v; Snd.coin(); } } if (D.mop > seen.mop) { const v = (D.mop - seen.mop) * lk('mop'); seen.mop = D.mop; if (v) { tipIn(v, P); D.lkE = (D.lkE || 0) + v; Snd.coin(); } } }
  comboUI(); fesStep();
}

/* ---- 打烊：貼紙包、明天預告 ---- */
const TMR = { no: '是平常的一天', rain: '會下雨，客人少，地板容易髒', exam: '學校段考結束，貼紙和原子筆先多進一點', mail: '郵局出新郵票，明信片和印章會賣得好', fair: '隔壁巷子有市集，客人會變多', lamp: '就是點燈節，客人會變多' };
/* 在 S.day 已經加一之後呼叫 */
function joyNight() {
  const l = LUCK.find(l => l.id === D.lk) || {}, nice = !D.left && D.served >= 5, n = 1 + (nice ? 1 : 0) + (l.pack || 0); S.packs += n; S.mailN = 0; S.keep = 0; fansNight(); rvNight(); fesNight(); S.ev = rollEv(); S.evDay = S.day;
  const e = l.cost ? D.out * (1 / l.cost - 1) : D.lkE || 0; S.albY = D.alb || 0;
  const L = $('daylist'); L.firstElementChild.insertAdjacentHTML('afterend', rows([...(D.tip ? [['其中小費和獎金', cash(D.tip)]] : [])]) + perkDay() + rows([...(l.n ? [[`早上選「${l.n}」`, e ? `${l.cost ? '省' : e < 0 ? '少賺' : '多賺'} ${cash(Math.abs(e))}` : l.s]] : [])]));
  L.insertAdjacentHTML('afterbegin', rows([...(D.cmax ? [['連續好評', `${S.combo} 位` + (S.combo < S.cbest ? `，最高 ${S.cbest} 位` : '，新紀錄')]] : []), ['拿到的貼紙包', `${n + (D.pk || 0)} 包` + (nice ? '（沒人氣走 +1）' : '')], ...fesRow()]));
  const nw = UPS.filter(u => u.dy === S.day && !has(u.id)).map(u => u.n), near = fanNear(); $('dayn3').textContent = [`明天${TMR[S.ev]}。`, nw.length ? `會進新東西：${nw.join('、')}。` : '', fesTmr(), near].filter(Boolean).join(''); if (!S.fin) $('daygo').textContent = S.rv.day.length ? '看今天的評價' : S.mail.length ? '看今天收到的信' : '拆貼紙包'; setTimeout(() => S.st === 'day' && snd('tomorrow'), 1100);
}
/* 按「準備明天」之前，先看信、拆貼紙包。還有東西要看就回傳 true */
function gifts() { if (S.fin) return false; if (S.rv.day.length) { openRv(1); return true; } const i = S.mail.findIndex(m => m[0] !== 'f' || S.mailN < 2); if (i >= 0) { openMail(S.mail.splice(i, 1)[0]); return true; } if (S.packs > 0 && !S.keep) { openPack(() => { S.st = 'day'; nextDay(); }); return true; } return false; }
