/* 讓人想再開一天的事，三：貼紙包和收集冊。
   每天打烊至少拿一包，一包三張。r：0 普通、1 閃卡、2 隱藏版。
   拆到重複的會換成貼紙點（S.dust），用點數可以直接換還沒有的（PRICE_），所以一定收得完。照模擬，全部集滿大約要開店 40 天。
   奧客圖鑑（趕走幾次就會有）和熟客（五顆心）不在貼紙包裡。
   每一頁一種好處，分三級：收集到 t 張就升一級，數字換成 v 的下一個，一直有效。boon(id) 是現在的數字，還沒有就是 0。
   賣東西多收的錢記在 D.alb，打烊單和收集冊會寫出來，才知道收集有沒有用。S.alb 是貼紙包拆到的，S.bad6 是各種奧客趕走幾次。 */
const ware = (z, k, r) => ({ n: KINDS[k][1] + ZONES[z][1], ic: z + '-' + k, r }), gem = (id, r) => ({ n: UPS.find(u => u.id === id).n, ic: id, r });
const tenth = v => ['', '一', '兩', '三'][v / 10] + '成';
const PAGES = [
  { id: 'lulu', n: '嚕嚕', ic: 'lulu', l: '嚕嚕跑得快', u: tenth, v: [10, 20, 30], s: [{ n: '揮手嚕嚕', ic: 'l-wave', r: 0 }, { n: '坐好嚕嚕', ic: 'l-sit', r: 0 }, { n: '委屈嚕嚕', ic: 'l-sad', r: 0 }, { n: '生氣嚕嚕', ic: 'roar', r: 1 }, { n: '跳跳嚕嚕', ic: 'dance', r: 1 }, { n: '傳說店長嚕嚕', ic: 'l-boss', r: 2 }] },
  { id: 'washi', n: '紙膠帶', ic: '0-0', l: '紙膠帶每卷多賣', u: cash, v: [10, 20, 30], s: [ware(0, 4, 0), ware(0, 3, 0), ware(0, 5, 0), ware(0, 1, 1), ware(0, 2, 1), ware(0, 0, 2)] },
  { id: 'stamp', n: '印章', ic: '2-0', l: '印章每個多賣', u: cash, v: [20, 40, 60], s: [ware(2, 3, 0), ware(2, 4, 0), ware(2, 5, 0), ware(2, 1, 1), ware(2, 2, 1), ware(2, 0, 2)] },
  { id: 'sticker', n: '貼紙', ic: '1-1', l: '貼紙每張多賣', u: cash, v: [10, 20, 30], s: [ware(1, 5, 0), ware(1, 4, 0), ware(1, 3, 0), ware(1, 2, 1), ware(1, 0, 1), ware(1, 1, 2)] },
  { id: 'card', n: '明信片', ic: '3-4', l: '明信片每張多賣', u: cash, v: [10, 20, 30], s: [ware(3, 1, 0), ware(3, 2, 0), ware(3, 3, 0), ware(3, 5, 1), ware(3, 4, 1), ware(3, 0, 2)] },
  { id: 'note', n: '筆記本', ic: '4-0', l: '筆記本每本多賣', u: cash, v: [20, 50, 80], s: [ware(4, 5, 0), ware(4, 0, 0), ware(4, 4, 0), ware(4, 3, 1), ware(4, 1, 1), ware(4, 2, 2)] },
  { id: 'out', n: '布包和馬克杯', ic: '6-0', l: '布包、馬克杯多賣', u: cash, v: [40, 80, 120], s: [ware(6, 3, 0), ware(7, 4, 0), ware(6, 5, 0), ware(7, 1, 1), ware(6, 2, 1), ware(7, 0, 2)] },
  { id: 'shop', n: '店裡的寶貝', ic: 'u_maneki', l: '客人的耐心多', u: tenth, v: [10, 20, 30], s: [gem('u_flower', 0), gem('u_fan', 0), gem('u_tiger', 0), gem('u_gacha', 1), gem('u_desk', 1), gem('u_maneki', 2)] },
  { id: 'bad', n: '奧客圖鑑', ic: 'b-mess', l: '每趕走一個奧客拿', u: cash, v: [30, 60, 100], t: [2, 4, 7], s: [
    { n: '亂丟東西', k: 'mess', c: 3, ic: 'b-mess', q: '架上的東西都被翻過一遍，最後什麼也沒買。' }, { n: '插隊', k: 'cut', c: 3, ic: 'b-cut', q: '「我只是站在這裡看風景。」' }, { n: '殺價', k: 'hag', c: 3, ic: 'b-hag', q: '什麼都要半價，連袋子也要。' }, { n: '大吵大鬧', k: 'rage', c: 3, ic: 'b-rage', q: '等太久就會變成這樣。下次早點過去幫忙。' }, { n: '不管小孩', k: 'kid', c: 3, ic: 'kid', q: '「他還小嘛。」' }, { n: '坐著不走', k: 'read', c: 2, ic: 'b-read', q: '看完三本書了，地板還是溫的。第二輪才會來。' }, { n: '一直試寫', k: 'pen', c: 2, ic: 'b-pen', q: '寫滿一整本，全部都是「永」。第二輪才會來。' }] },
  { id: 'fans', n: '熟客', ic: 'fan-0', l: '熟客每天送來', u: cash, v: [100, 300, 600], t: [1, 3, 8], s: FANS.map((f, i) => ({ n: LOOKS[i].n + f.n, ic: 'fan-' + i })) }];
const TABN = { out: '布包杯子', shop: '寶貝', bad: '奧客' }; PAGES.forEach(p => { p.ic = 't-' + p.id; }); // 分類圖示和下面的短名字（card.js 的 EMB）
const BAD = PAGES.findIndex(p => p.id === 'bad'), FANP = BAD + 1, POOL = [[], [], []]; PAGES.forEach((p, a) => p.s.forEach((s, i) => { s.id = p.id + '-' + i; s.p = a; if (s.r !== undefined) POOL[s.r].push(s); }));
const badN = k => (S.bad6 || {})[k] || 0, owns = s => s.k ? badN(s.k) >= s.c : s.r === undefined ? flv(+s.id.split('-')[1]) > 4 : !!(S.alb || {})[s.id];
let pageLv = {}; const page = id => pageLv[id] || 0, tierOf = p => p.t || [2, 4, 6], unit = (p, k) => (p.u === cash ? ' ' : '') + p.u(p.v[k]), perkAt = (p, k) => p.l + unit(p, k); // 第幾級。常常會問，所以先算好
const boon = id => { const l = page(id); return l ? PAGES.find(p => p.id === id).v[l - 1] : 0; };
function joyCount() { PAGES.forEach(p => { const n = p.s.filter(owns).length; pageLv[p.id] = tierOf(p).filter(t => n >= t).length; }); }
/* 再幾張有下一個好處 */
const nextTier = p => { const l = page(p.id); return l > 2 ? null : { need: tierOf(p)[l] - p.s.filter(owns).length, k: l }; };
const albGot = () => PAGES.reduce((a, p) => a + p.s.filter(owns).length, 0), ALL = PAGES.reduce((a, p) => a + p.s.length, 0);
/* 拿到新的一張之後：這一頁升級了嗎 */
function pageDone(a) { const p = PAGES[a], was = page(p.id); joyCount(); if (page(p.id) > was) { reprice(); return true; } return false; }
const upText = p => `「${p.n}」收集到 ${tierOf(p)[page(p.id) - 1]} 張！從現在起，${perkAt(p, page(p.id) - 1)}`;

/* ---- 趕走奧客 ---- */
function caught(k) {
  if (S.vent) return; const b = boon('bad'), h = k === 'kid' ? 0 : lk('hunt'); if (b + h) after(0.5, () => { tipIn(b + h, P); D.alb = (D.alb || 0) + b; D.lkE = (D.lkE || 0) + h; Snd.coin(); });
  const i = PAGES[BAD].s.findIndex(s => s.k === k); if (i < 0) return; S.bad6[k] = badN(k) + 1; if (S.bad6[k] === PAGES[BAD].s[i].c) { S.mail.push(['b', i]); if (pageDone(BAD)) S.mail.push(['p', BAD]); }
}

/* ---- 大頭照：第一次要用的時候才拍。只能在店裡沒有客人的時候呼叫 ---- */
let faced = 0;
function faces() {
  if (faced === cast.length) return; const was = faced; faced = cast.length; const F = (a, pose, big, undo) => { const r = a.root, v = r.visible, y = r.rotation.y, p = r.position.clone(); r.visible = true; r.position.set(0, 0, 0); r.rotation.y = 0; pose(a); for (let i = 0; i < 14; i++) animate(a, 0.05, 0, 1); const s = shoot(r, 320, 320, ...(big ? [3.5, big, 0.3, 0.08] : [1.95, 0.86, 0.25, 0.05])); undo && undo(a); a.base = 'smile'; a.dance = a.sit = a.rage = a.dA = a.sitA = 0; a.hold = a.holdT = 0; for (let i = 0; i < 14; i++) animate(a, 0.05, 0, 1); r.visible = v; r.rotation.y = y; r.position.copy(p); scene.add(r); return s; };
  const bad = (i, pose, big) => F(cast[i], a => { a.base = 'angry'; pose && pose(a); }, big, a => { calmDown(a); setHand(a, null); });
  cast.forEach((a, i) => { if (i >= was) icons['fan-' + i] = F(a, () => { }); }); if (was) { size(); return; } /* 擴店後多出來的客人，只補他們的。拍照會改畫布大小，拍完一定要改回來 */ icons['l-sad'] = F(lulu, a => { a.base = 'sad'; }); icons['l-wave'] = F(lulu, a => { a.base = 'joy'; a.dance = 2; a.beat = 0.5; }, 0.72); icons['l-sit'] = F(lulu, a => { a.sit = 1; }, 0.5); icons['l-boss'] = F(lulu, a => { a.base = 'joy'; a.dance = 1; a.beat = 0.5; }, 0.72);
  icons['b-mess'] = bad(5, a => { a.base = 'joy'; a.panic = 1; }); icons['b-cut'] = bad(4); icons['b-hag'] = bad(3, a => { a.rage = 1; }); icons['b-rage'] = bad(0, a => { a.rage = 2; }, 0.72); icons['b-read'] = bad(2, a => { a.base = 'smile'; a.sit = 1; a.ear = earModel(a); a.hd.add(a.ear); setHand(a, bookModel()); a.hold = 1; }, 0.5); icons['b-pen'] = bad(7, a => { a.base = 'smile'; setHand(a, makeItem(5, 2)); a.hold = 1; }, 0.72); size();
}

/* ---- 貼紙包 ---- */
let opened = null; const dup = s => s.r * s.r + 1;
function drawThree() {
  const o = [], one = r => any(POOL[r].filter(s => !o.includes(s)));
  for (let i = 0; i < 3; i++) o.push(one(!S.first && i === 2 ? 1 : R2() < 0.03 ? 2 : R2() < 0.175 ? 1 : 0)); S.first = 1; return o;
}
/* then：全部拆完或先留著之後，回到哪裡 */
function openPack(then) {
  if (S.packs < 1) return; faces(); S.st = 'pack'; opened = { then, c: null }; $('packh').textContent = '貼紙包'; $('packt').textContent = S.packs > 1 ? `有 ${S.packs} 包` : '一包三張，看看今天拆到什麼'; $('packw').innerHTML = `<button id="packb" aria-label="撕開貼紙包"><img src="${packArt(0)}" alt=""><img src="${packArt(1)}" alt=""></button>`; $('packgo').textContent = '撕開'; $('packgo').disabled = false; $('packno').hidden = false; ui('pack'); $('packgo').focus({ preventScroll: true });
}
function tear() {
  if (!opened || opened.c) return; S.packs--; opened.c = drawThree().map(s => { const old = owns(s); if (old) S.dust += dup(s); else S.alb[s.id] = 1; return { s, old, up: 0, end: !old && pageDone(s.p) }; }); save(); $('packb').classList.add('rip'); $('packno').hidden = true; $('packgo').disabled = true; snd('pack', () => { Snd.paper(); Snd.slide(); }); const o = opened;
  setTimeout(() => { if (opened !== o) return; $('packw').innerHTML = opened.c.map(({ s, old }, i) => `<button class="cd r${s.r}" data-c="${i}" aria-label="第 ${i + 1} 張，點一下翻開"><span class="in"><span class="bk" style="background-image:url(${cardBack()})"></span><span class="ft">${cardFace(s, 1)}<i>${old ? `有了，+${dup(s)} 點` : '新的！'}</i></span></span></button>`).join(''); $('packt').textContent = '點一下翻開'; $('packgo').textContent = '全部翻開'; $('packgo').disabled = false; $('packgo').focus({ preventScroll: true }); }, calm ? 60 : 430);
}
function flip(i) {
  const c = opened && opened.c && opened.c[i], e = $('packw').children[i]; if (!c || c.up) return; c.up = 1; e.classList.add('up'); if (!c.old) e.classList.add('nw'); e.setAttribute('aria-label', `${c.s.n}，${c.old ? '已經有了' : '新的'}`); snd('flip', () => Snd.paper()); setTimeout(() => { snd('sticker', () => c.s.r > 1 ? Snd.cheer() : c.s.r ? Snd.find() : c.old ? 0 : Snd.pop(), c.s.r); if (c.s.r > 1) Snd.play('bark2', 0.6); }, 180);
  if (opened.c.every(q => q.up)) { const f = opened.c.find(q => q.end), ups = [...new Set(opened.c.filter(q => q.end).map(q => PAGES[q.s.p]))], near = opened.c.filter(q => !q.old).map(q => PAGES[q.s.p]).filter(nextTier).sort((a, b) => nextTier(a).need - nextTier(b).need)[0]; $('packt').textContent = f ? ups.map(upText).join('。') : near ? `「${near.n}」再 ${nextTier(near).need} 張：${perkAt(near, nextTier(near).k)}` : `收集冊 ${albGot()}／${ALL}，貼紙點 ${S.dust}`; if (f) setTimeout(() => snd('page', () => Snd.cheer()), 500); $('packgo').textContent = S.packs ? `再拆一包（剩 ${S.packs}）` : '收進收集冊'; $('packgo').disabled = false; $('packgo').focus({ preventScroll: true }); }
}
function packGo() { if (!opened) return; if (!opened.c) return tear(); if (!$('packw').querySelector('.cd')) return; if (opened.c.some(q => !q.up)) { const o = opened; $('packgo').disabled = true; o.c.forEach((_, i) => setTimeout(() => opened === o && flip(i), calm ? 0 : i * 260)); return; } /* 翻完才能按，連點也不會翻到下一包 */ const t = opened.then; Snd.pop(); if (S.packs) return openPack(t); opened = null; t(); }
function packNo() { if (!opened || opened.c) return; const t = opened.then; S.keep = 1; opened = null; Snd.back(); t(); }
/* 貼紙包的圖：0 是下面的袋子，1 是撕掉的封口 */
const packArt = (() => { const c = []; return n => c[n] || (c[n] = cv(300, 400, g => {
  const Z = 34, body = (y0, y1, top, bot) => { g.beginPath(); g.moveTo(20, y0); for (let i = 0; i < 13; i++) { g.lineTo(20 + (i + 0.5) * 20, y0 - (top ? 9 : 0)); g.lineTo(20 + (i + 1) * 20, y0); } g.lineTo(280, y1); for (let i = 12; i >= 0; i--) { g.lineTo(20 + (i + 0.5) * 20, y1 + (bot ? 9 : 0)); g.lineTo(20 + i * 20, y1); } g.closePath(); };
  if (n) { body(16, 16 + Z, 1, 0); g.fillStyle = '#8f1c16'; g.fill(); g.fillStyle = '#ffffff2b'; for (let x = 26; x < 280; x += 12) g.fillRect(x, 20, 4, Z - 6); return; }
  body(16 + Z, 384, 0, 1); g.save(); g.clip(); g.fillStyle = '#b8271f'; g.fillRect(0, 0, 300, 400); g.fillStyle = '#c93a2f'; for (let x = -400; x < 400; x += 44) { g.beginPath(); g.moveTo(x, 400); g.lineTo(x + 22, 400); g.lineTo(x + 372, 50); g.lineTo(x + 350, 50); g.fill(); } g.fillStyle = '#fbf4e4'; el(g, 150, 196, 98); g.fill(); g.strokeStyle = '#f3c25e'; g.lineWidth = 7; el(g, 150, 196, 88); g.stroke(); motif(g, 'shiba', 150, 198, 128); txt(g, '陸陸貼紙包', 150, 78, 38, '#fff6e2'); txt(g, '一包三張', 150, 326, 27, '#f3c25e'); const s = g.createLinearGradient(20, 0, 280, 0); [[0, '#0003'], [0.08, '#fff5'], [0.16, '#fff0'], [0.84, '#0000'], [1, '#0004']].forEach(([a, b]) => s.addColorStop(a, b)); g.fillStyle = s; g.fillRect(0, 0, 300, 400); g.restore();
}).toDataURL()); })();

/* ---- 收集冊 ---- */
let bookP = -1, bookS = -1, bookB = 'prep'; // bookP：-1 是總表，0 以上是哪一頁
/* 收集冊和熟客名單可以從開店前或選單打開，關掉要回到原本的地方 */
function bookFrom() { if (['prep', 'menu', 'night'].includes(S.st)) bookB = S.st; }
function bookBack() { Snd.back(); if (S.st === 'fans' && fanSel >= 0) { fanSel = -1; return drawFans(); } if (S.st === 'album' && bookP >= 0) { bookP = bookS = -1; return drawAlbum(); } if (bookB === 'night') { joyBtns(); return hub(); } S.st = bookB; ui(S.st); if (S.st === 'prep') drawPrep(); joyBtns(); }
const PRICE_ = [15, 40, 100];
function openAlbum() { bookFrom(); faces(); S.st = 'album'; bookP = bookS = -1; drawAlbum(); ui('album'); Snd.paper(); $('albx').focus({ preventScroll: true }); }
/* 總表：每一頁現在有什麼好處，再幾張有下一個 */
function drawPerks() {
  const y = S.albY || 0; $('albh').textContent = '收集冊'; $('albk').hidden = true; $('albt').hidden = $('albd').hidden = true; $('albr').innerHTML = `<b>貼紙收進來，店就會變強</b>同一種集到 2 張開始有用，一直有效。${y ? `昨天幫你多賺了 <u>${cash(y)}</u>。` : ''}`;
  $('albg').className = 'ls'; $('albg').innerHTML = PAGES.map((p, i) => { const l = page(p.id), n = p.s.filter(owns).length, x = nextTier(p); return `<button data-go="${i}" class="pk${l ? ' on' : ''}"><img src="${icons[p.ic]}" alt=""><span><b>${l ? perkAt(p, l - 1) : p.l + '…'}</b><small>${x ? `再 ${x.need} ${p.id === 'fans' ? '位' : '張'}${l ? '變' : '就有'}${unit(p, x.k)}` : '已經是最高級'}</small></span><i>${n}／${p.s.length}</i></button>`; }).join('');
  $('albm').textContent = `貼紙點 ${S.dust}。點一種進去看，也可以用點數換`;
}
function drawAlbum() {
  $('albn').textContent = `${albGot()}／${ALL}`; $('albp').hidden = !(S.packs > 0 && bookB === 'prep'); $('albp').textContent = `拆貼紙包（${S.packs}）`; if (bookP < 0) return drawPerks();
  const p = PAGES[bookP], n = p.s.filter(owns).length, s = p.s[bookS], l = page(p.id); $('albh').textContent = '收集冊'; $('albk').hidden = $('albt').hidden = $('albd').hidden = false; $('albt').innerHTML = PAGES.map((q, i) => `<button role="tab" data-p="${i}" aria-selected="${i === bookP}" aria-label="${q.n}"${page(q.id) > 2 ? ' class="ok"' : ''}><img src="${icons[q.ic]}" alt=""><small>${TABN[q.id] || q.n}</small></button>`).join('');
  $('albr').innerHTML = `<b>${p.n}　${n}／${p.s.length}</b>${p.l}<span class="tr">${p.v.map((v, k) => `<span${k < l ? ' class="on"' : ''}>${tierOf(p)[k]} ${p.id === 'fans' ? '位' : '張'}<b>${p.u(v)}</b></span>`).join('')}</span>`;
  $('albg').className = p.s.length > 6 ? 'w' : 'cds'; $('albg').innerHTML = p.s.map((q, i) => { const o = owns(q); return `<button data-s="${i}" class="st${i === bookS ? ' sel' : ''}" aria-label="${o || q.k ? q.n : '還沒有的貼紙'}">${cardFace(q, o, q.k && !o ? `${badN(q.k)}／${q.c}` : '')}</button>`; }).join('');
  let t = '點一張貼紙看看', b = ''; if (s) { const o = owns(s), c = PRICE_[s.r]; if (s.k) t = o ? s.q : `趕走 ${s.c} 次就會有，現在 ${badN(s.k)} 次。` + (['read', 'pen'].includes(s.k) ? '第二輪才會來。' : ''); else if (s.r === undefined) t = o ? '一輩子的熟客' : '五顆心都滿了就會有'; else if (o) t = ['普通', '閃卡', '隱藏版'][s.r] + '，已經收進來了'; else { t = `${['普通', '閃卡', '隱藏版'][s.r]}。拆貼紙包會拿到，也可以用貼紙點換。`; b = `<button class="btn sm" id="albswap"${S.dust >= c ? '' : ' disabled'}>${S.dust >= c ? `用 ${c} 點換` : `還差 ${c - S.dust} 點`}</button>`; } }
  $('albd').innerHTML = `<p>${t}</p>${b}`; $('albm').textContent = `貼紙點 ${S.dust}。拆到重複的貼紙會變成點數`;
}
function swap() { const s = PAGES[bookP].s[bookS]; if (!s || s.r === undefined || owns(s) || S.dust < PRICE_[s.r]) return; S.dust -= PRICE_[s.r]; S.alb[s.id] = 1; const f = pageDone(s.p); if (bookB !== 'menu') save(); /* 開店開到一半不要存 */ snd('sticker', () => Snd.find(), s.r); drawAlbum(); if (f) { snd('page', () => Snd.cheer()); toast(upText(PAGES[s.p]), 3600); } }
/* 開店前的兩個小按鈕 */
function joyBtns() { $('albbn').textContent = `${albGot()}／${ALL}`; $('albb').classList.toggle('new', S.packs > 0); }

/* ---- 按鈕 ---- */
{
  const on = (i, f) => $(i).addEventListener('click', f), pick = (i, a, f) => $(i).addEventListener('click', e => { const b = e.target.closest(`[data-${a}]`); if (b) f(b.dataset[a]); });
  pick('luckg', 'l', pickLuck); on('mailgo', () => { Snd.pop(); closeMail(); }); on('packgo', packGo); on('packno', packNo); $('packw').addEventListener('click', e => { if (e.target.closest('#packb')) return tear(); const b = e.target.closest('[data-c]'); if (b) flip(+b.dataset.c); });
  for (const i of ['albb', 'albm2']) on(i, () => { Snd.pop(); openAlbum(); }); for (const i of ['fanb', 'fanm2']) on(i, () => { Snd.pop(); openFans(); }); on('albx', bookBack); on('fanx', () => { fanSel = -1; bookBack(); }); on('fanback', bookBack);
  pick('albt', 'p', i => { bookP = +i; bookS = -1; Snd.paper(); drawAlbum(); }); on('albk', bookBack); pick('albg', 'go', i => { bookP = +i; bookS = -1; Snd.paper(); drawAlbum(); $('albg').scrollTop = 0; }); pick('albg', 's', i => { bookS = +i; Snd.pop(); drawAlbum(); }); $('albd').addEventListener('click', e => { if (e.target.closest('#albswap')) swap(); }); on('albp', () => { Snd.pop(); openPack(() => { S.keep = 0; S.st = bookB = S.ngt ? 'night' : 'prep'; if (!S.ngt) { ui('prep'); drawPrep(); } openAlbum(); }); }); pick('fanl', 'f', i => { fanSel = +i; Snd.paper(); drawFans(); });
  addEventListener('keydown', e => { if (e.code === 'Escape' && ['album', 'fans'].includes(S.st)) { e.stopImmediatePropagation(); bookBack(); } }, true);
}
