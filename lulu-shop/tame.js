/* 右下的兩顆按鈕：教訓客人、勸導客人。
   教訓：按一下，手上先拿好上次用的那一招，旁邊跳出半透明的四招可以換；再點要教訓誰。選好一招、點了人或點旁邊，四招就收起來。結帳的時候不用點人。
         四招怎麼打在 rude.js、yell.js、mark.js，這裡只管按鈕。馬上有用，趕走有獎金，旁邊的客人會拍手；可是他什麼都不買，弄錯人會掉口碑。
   勸導：嚕嚕走過去好好講，每個人只能勸一次，弄錯人也沒關係。會不會聽，先寫在他頭上的綠色牌子：
         等得不耐煩、還沒變奧客的：一定聽，耐心補回 40%。
         奧客、殺價的、不管小孩的家長：照 ODDS 的機會，口碑超過 2 顆星以後，每多一顆星加 5%。
           奧客聽了就變回一般客人，買完東西才走，還會寫好評；殺價的照原價付；家長收好東西，帶小孩走。不聽就只能教訓了。
         小偷：勸不聽。
   c.tlk：勸過了。c.nice：勸成功（寫評價用）。D.talk：今天勸好幾位，D.tkr：其中幾位是奧客。 */
const ODDS = { rage: 80, read: 70, cut: 60, mess: 50, pen: 50, hag: 50, pa: 50 }, CALM = 0.4;
const oddsOf = k => k === 'pa' && has('u_notice') ? 100 : ODDS[k] ? Math.min(95, ODDS[k] + Math.floor(Math.max(0, S.rep - 2)) * 5 + lk('odds')) : 0;
const SOFTL = { calm: ['快輪到你了，再等我一下', '對不起，今天人好多', '我有看到你，馬上來'], rage: ['對不起，讓你久等了', '是我太慢了，不要生氣好不好'], cut: ['大家都在排，我們一起排好嗎？', '後面的位子比較寬喔'], mess: ['慢慢看，看完放回去好嗎？', '它們也會痛，輕輕拿'], read: ['地板很冰，書帶回家看好嗎？', '喜歡的話，它可以跟你回家'], pen: ['好寫嗎？喜歡就帶一支回家', '再寫下去，它就沒水了'], hag: ['這個價錢，已經很實在了', '便宜的話，我就沒有飯吃了'] };
const YESL = { calm: ['好啦，等你', '沒關係，慢慢來', '你好可愛，我等'], rage: ['…好吧，我再等一下', '看你這麼可愛，算了'], cut: ['啊，不好意思，我去後面排', '好啦，我去排隊'], mess: ['對不起，我收好', '好，我輕輕拿'], read: ['好，我買回家看', '腳也麻了，我起來了'], pen: ['好，我買一支', '不好意思，寫太久了'] };
const NOL = ['不要！', '你又不會講人話', '我就要這樣', '我聽不懂狗話', '汪什麼汪'];

/* ---- 勸導 ---- */
/* 這個人現在要勸什麼；不用勸就是空的 */
function softK(c) { if (!c || c.aid || c.out) return ''; if (c.role) return kidOn() ? 'pa' : ''; if (c.st === 'rude') return c.rk; return !S.vent && ['queue', 'prob'].includes(c.st) && c.a.rage > 0 ? 'calm' : ''; }
const softOk = c => { const k = softK(c); return !!k && k !== 'thief' && (S.vent || !(c.role ? KD.talk : c.tlk)); };
/* 頭上綠色牌子的字 */
const softT = c => { const k = softK(c); return k === 'thief' ? '勸不聽' : !softOk(c) ? '勸過了' : S.vent ? '勸勸看' : k === 'calm' ? '安撫他' : oddsOf(k) + '% 會聽'; };
const softL = () => custs.filter(c => softK(c) && mark(c)), tipOnce = (k, t, ms = 4600) => { if (store.get('tip-' + k, 0)) return; store.set('tip-' + k, 1); toast(t, ms); };
/* 只有一位可以勸，就直接走過去；好幾位才要點 */
function softBtn() {
  if (S.st === 'pay') return softHag(); if (S.st !== 'open' || darkNo()) return; if (S.aim === 5) { S.aim = 0; return Snd.back(); } S.aim = 0;
  const l = softL(), ok = l.filter(softOk); if (!ok.length) { lulu.tiltT = 0.8; Snd.play('huh', 0.6); return toast(l.some(c => c.rk === 'thief') ? '小偷勸不聽，要用「教訓客人」' : l.length ? '勸過了，他不聽。改用「教訓客人」' : '現在沒有人需要勸', 2200); }
  if (ok.length < 2) softTo(ok[0]); else { aimOn(5); Snd.pop(); } tipOnce('soft', '嚕嚕走過去好好講。他聽了會乖乖買東西，還會寫好評；不聽就只能教訓');
}
function softTo(c) {
  if (c && c.role === 'kid') c = KD && KD.p; S.aim = 0; if (!softK(c)) return; if (!softOk(c)) { Snd.back(); return toast(softK(c) === 'thief' ? '小偷勸不聽，要用「教訓客人」' : '勸過了，他不聽。改用「教訓客人」', 2200); } Snd.pop();
  task(() => c.role ? beside(c, () => { if (kidOn() && KD.p === c && S.st === 'open') doTalk(); }) : softGo(c, 0));
}
/* 走到他旁邊。路上他可能走掉或氣消了 */
function softGo(c, n) {
  const l = Math.hypot(c.x - P.x, c.z - P.z); if (S.st !== 'open' || !there(c) || !softOk(c)) return; if (l < (n ? 1.7 : 1)) return softSay(c); if (n > 3) return toast('他一直走來走去，等他站定再勸', 1800); beside(c, () => softGo(c, n + 1));
}
function softSay(c) {
  const k = softK(c), ok = k === 'calm' || R2() * 100 < oddsOf(k); c.tlk = 1; P.go = null; P.face = aim2(P, c); c.hold = Math.max(c.hold || 0, 1.4); if (!c.a.sit && c.slot < 0) c.face = aim2(c, P);
  /* 講話的時候他先停手，時間不會吃虧 */ if (c.st === 'rude') { c.rt = Math.max(0, c.rt - 1.3); c.nx = Math.max(c.nx || 0, 1.6); } else c.pat = Math.max(c.pat, 3);
  lulu.nodT = 0.9; snd('soft', () => Snd.play('bark2', 0.5, 0.9)); say(LU, '汪～', 1.6, `（${any(SOFTL[k])}）`);
  after(1.25, () => { if (!custs.includes(c) || c.out || (k === 'calm' ? !['queue', 'prob'].includes(c.st) : c.st !== 'rude' || c.rk !== k)) return; k === 'calm' ? softCalm(c) : ok ? softYes(c, k) : softNo(c); });
}
const softWin = (c, k) => { c.nice = 1; D.talk = (D.talk || 0) + 1; if (k !== 'calm') D.tkr = (D.tkr || 0) + 1; lulu.happy = 1.1; c.a.rage = c.a.madT = 0; c.a.base = 'smile'; c.a.happy = 1; burst(c.x, 1.25, c.z, '#ff8fa0', 14); snd('softYes', () => Snd.give()); };
/* 還沒變奧客的：再等一下。表情和評價也照補回來的耐心算 */
function softCalm(c) {
  softWin(c, 'calm'); c.pat = Math.min(c.max, c.pat + c.max * CALM); if (c.st === 'queue') c.lo = c.pat / c.max; c.warn = 0; like(c, 1); rep(0.03); say(c, any(YESL.calm), 1.8); toast(`${look(c)}氣消了，願意再等一下`, 2200);
}
/* 奧客聽進去了：東西收好，變回一般客人 */
function softYes(c, k) {
  const a = c.a, n = look(c), d = c.drop.length, z = c.list[0]; softWin(c, k); caught(k, 1); rep(k === 'rage' ? 0.2 : 0.12); if (k === 'rage') { D.left = Math.max(0, D.left - 1); seen.left = D.left; } /* 沒有被氣走，不算 */
  clearDrop(c); if (a.ear) { a.hd.remove(a.ear); a.ear = null; } c.ear = 0; a.sit = 0; if (k === 'read' || k === 'pen') setHand(a, null); if (d && k !== 'pen') { S.stock[z] = Math.min(cap(), S.stock[z] + d); chipsN(); backIn(z); }
  Object.assign(c, { rk: 0, warn: 0, path: null, hold: 0.9 }); say(c, any(YESL[k]), 2); if (!rudes().length) S.aim = 0;
  if (k === 'rage' && c.slot >= 0) { c.st = 'queue'; c.face = 0; c.pat = c.max * 0.6; c.lo = 0.6; } else { c.slot = -1; if (k === 'cut') toQueue(c); else { c.list = c.list.filter(z => S.stock[z] > 0); visit(c); } }
  const go = c.out; if (go) a.base = 'smile'; toast(`${n}聽進去了，` + (k === 'rage' ? '願意再等一下' : k === 'cut' ? '自己去後面排隊' : (d ? k === 'pen' ? `寫壞的 ${d} 支筆不能賣了，` : `亂丟的 ${d} 件都放回架上，` : '') + (go ? '乖乖走了' : '買完東西才走')) + '。口碑變好了', 3200);
}
function softNo(c) { lulu.tiltT = 0.8; say(c, any(NOL), 1.9); snd('softNo', () => Snd.growl(2)); burst(c.x, 1.25, c.z, '#ff6a4a', 10); toast(`${look(c)}勸不聽，改用「教訓客人」`, 2600); }
/* 殺價的：在結帳畫面勸。聽了照原價付，走的時候心情也好 */
function softHag() {
  if (!pay || pay.stage !== 'haggle' || pay.c.tlk) return; const p = pay, c = p.c, ok = R2() * 100 < oddsOf('hag'); c.tlk = 1; S.aim = 0; p.stage = 'wait'; payUI(); lulu.nodT = 0.9; snd('soft', () => Snd.play('bark2', 0.5, 0.9)); say(LU, '汪～', 1.5, `（${any(SOFTL.hag)}）`);
  after(1.25, () => { if (pay !== p) return; if (!ok) { p.stage = 'haggle'; payUI(); snd('softNo', () => Snd.growl(2)); return payMsg('「我不管，算我半價！」勸不聽'); } softWin(c, 'hag'); c.off = 1; caught('hag', 1); rep(0.06); payNext(); toast('「說得也是。」他照原價付，心情也變好了', 2400); });
}

/* ---- 教訓：四招的小盤子 ---- */
let trayOn = 0, duoK = '';
const lastTrick = () => clamp(store.get('trk', 1) | 0, 1, 4), trayOff = () => { const t = trayOn; trayOn = 0; return t; };
/* 先幫忙拿好上次那一招。戴耳機的罵不到，一直試寫的膠帶丟不中，這兩種換一招 */
function bestTrick() { const k = lastTrick(), b = rudes().sort((a, b) => badRank(a) - badRank(b))[0]; return b && b.ear && k === 2 ? 1 : b && b.rk === 'pen' && k === 1 ? 2 : k; }
function tameBtn() {
  if (S.st === 'pay') return payTame(); if (S.st !== 'open') return; if (trayOn) { trayOn = 0; S.aim = 0; return Snd.back(); } if (S.aim && S.aim < 5) { trayOn = 1; S.aimT = 14; return Snd.pop(); }
  S.aim = 0; grab(bestTrick()); if (!S.aim) return; trayOn = 1; tipOnce('tame', `${WAY[S.aim].n}拿好了，點要教訓誰。也可以換另外三招`);
}
/* 選一招（也是鍵盤 F、R、G、H）。記住，下次先拿這一招 */
function trick(k) { if (S.st === 'pay') return pay && pay.tm ? payHit(k) : payTame(); const t = trayOff(); if (S.aim === k && !t) return grab(k); if (S.aim) { aimOn(k); Snd.pop(); } else grab(k); if (S.aim === k) store.set('trk', k); }
/* 結帳的時候不用選人：按「教訓」、選一招，就直接對眼前這位客人用。p.tm 記住是在哪一步打開的，換到下一步就自己收起來。
   只有殺價的該教訓；其他人先寫清楚口碑會掉，「不教訓了」放在最明顯的地方 */
function payTame() { const p = pay; if (!p || ['end', 'wait'].includes(p.stage)) return; p.tm = p.tm ? 0 : p.stage; p.tm ? Snd.pop() : Snd.back(); payUI(); }
function payHit(k) { const p = pay; if (!p || !p.tm || ['end', 'wait'].includes(p.stage)) return; store.set('trk', k); S.aim = k; aimAt(p.c); S.aim = 0; }
const payTricks = () => { const bad = pay.stage === 'haggle'; return [1, 2, 3, 4].map(k => `<button class="btn${bad ? '' : ' pl'}" data-h="${k + 1}">${WAY[k].n}</button>`).join('') + `<button class="btn${bad ? ' pl' : ''}" data-h="8">不教訓了</button>`; };
/* 每一格：按鈕上的字、要不要亮。字沒變就不動 */
function duo() {
  const a = S.aim > 0 && S.aim < 5 ? S.aim : 0; if (!a) trayOn = 0; if (S.st !== 'open') { if (duoK) { duoK = ''; trayOn = 0; $('tray').hidden = true; } return; }
  const l = softL().filter(softOk), hot = l.some(c => softK(c) !== 'calm' || c.a.rage > 1) ? 1 : 0, t = l.length > 1 ? `${l.length} 位可以勸` : l.length ? softT(l[0]) : '走過去講', bad = rudes().length ? 1 : 0, k = [a, S.aim, trayOn, bad, hot, t, lastTrick()].join(); if (k === duoK) return; duoK = k;
  const e = $('tame'), o = $('soft'), w = WAY[a || lastTrick()]; $('tray').hidden = !trayOn; for (const b of $('tray').children) b.setAttribute('aria-pressed', +b.dataset.t === a);
  $('tamel').textContent = trayOn ? '收起來' : a ? '換一招' : '教訓客人'; $('tames').textContent = w.n; $('tamei').src = icons[a ? w.ic : 'roar']; e.classList.toggle('aim', !!a); e.classList.toggle('hot', !!bad && !a); e.setAttribute('aria-expanded', !!trayOn);
  $('softl').textContent = S.aim === 5 ? '收起來' : '勸導客人'; $('softs').textContent = S.aim === 5 ? '點綠色牌子' : t; o.classList.toggle('aim', S.aim === 5); o.classList.toggle('hot', !!hot && S.aim !== 5); o.classList.toggle('dim', !l.length);
}
