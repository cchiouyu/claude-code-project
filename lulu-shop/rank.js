/* 城裡的排行榜。主畫面上面那顆「第 N 名」隨時可以點；營業中打開，時間會停。
   四種排法，對手各有各的強項（數字在 grow.js 的 RIV）。S.ppl 是一天最多接待幾位客人，S.tops 是領過第一名禮物的排法。
   收入第一名可以開分店（round2.js 發證書），其他三種送貼紙包。 */
const TOPN = 5, asset = () => S.money + sumP(LOTP.slice(0, lots())) + sumP(S.sh.map(s => CATS[s.t].p)) + sumP(UPS.filter(u => has(u.id)).map(u => u.p)) + sumP((S.dc || []).map(s => KNICK[s.t].p)) + sumP((S.bx || []).map(q => (q.k ? KNICK : CATS)[q.t].p)) + sumP((S.wr || []).map(w => (wearOf(w) || { p: 0 }).p)) + sumP((S.br || []).map((b, i) => brP(i)));
function sumP(l) { return l.reduce((a, b) => a + b, 0); }
const RKS = [
  { k: 'in', n: '收入', c: 1, v: () => S.best, f: cash, up: 10, d: '比一天最多收進多少錢。', to: v => `一天收進 ${v}` },
  { k: 'rv', n: '評價', c: 2, v: () => Math.floor(rvAvg() * 100 + 0.001) / 100, f: v => v.toFixed(2) + ' 顆星', up: 0.01, d: '比客人評價的平均星數。', to: v => `平均到 ${v}` },
  { k: 'ppl', n: '人氣', c: 3, v: () => S.ppl, f: v => v + ' 位', up: 1, d: '比一天最多接待幾位客人。', to: v => `一天接待 ${v}` },
  { k: 'all', n: '總資產', c: 4, v: asset, f: cash, up: 10, d: '手上的錢，加上買過的地、貨架、設備、佈置和衣服。', to: v => `到 ${v}` }
];
const rankOf = r => { const v = r.v(); return RIV.filter(o => o[r.c] >= v).length + 1; }, rankWin = r => r.k !== 'in' && !S.tops.includes(r.k) && rankOf(r) === 1;
let rkT = 0, rkLast = 0;
/* br：1 是選分店要開在哪 */
function openRank(br) {
  if (S.st !== 'rank') { if (!['open', 'prep', 'night'].includes(S.st)) return; paused = S.st; S.st = 'rank'; const w = RKS.findIndex(rankWin); rkT = w < 0 ? 0 : w; } Snd.paper(); $('rankt').hidden = !!br; $('rankgo').textContent = br ? '回去' : '知道了'; $('rankl').className = br ? 'cities' : 'rankl';
  if (br) { $('rankh').textContent = '要去哪裡開分店？'; $('rankp').textContent = `下一間 ${cash(brP())}。每間分店每天匯回 ${cash(BRV)}。你有 ${cash(S.money)}`; $('rankl').innerHTML = CITY.map((c, i) => `<li><button data-c="${i}"${S.br.includes(i) || S.money < brP() ? ' disabled' : ''} class="${S.br.includes(i) ? 'on' : ''}">${c}</button></li>`).join(''); }
  ui('rank'); if (!br) drawRank(); $('rankgo').focus({ preventScroll: true });
}
function drawRank() {
  const r = RKS[rkT], n = rankOf(r), win = rankWin(r), next = RIV.filter(o => o[r.c] >= r.v()).sort((a, b) => a[r.c] - b[r.c])[0];
  if (win) { S.tops.push(r.k); S.packs += TOPN; if (paused !== 'open') save(); snd('rank', () => Snd.cheer()); }
  const prize = r.k === 'in' ? S.top ? '' : '第一名可以到別的縣市開分店。' : S.tops.includes(r.k) ? '' : `第一名送 ${TOPN} 包貼紙。`;
  $('rankh').textContent = '城裡的文具店排行'; $('rankp').textContent = r.d + (win ? `你是第一名！送你 ${TOPN} 包貼紙，晚上在收集冊拆。` : next ? `${r.to(r.f(next[r.c] + r.up))}，就贏過「${next[0]}」。${prize}` : '你是第一名！');
  $('rankt').innerHTML = RKS.map((q, i) => `<button role="tab" data-i="${i}" aria-selected="${i === rkT}"${rankWin(q) ? ' class="new"' : ''}>${q.n}<small>第 ${rankOf(q)} 名</small></button>`).join('');
  $('rankl').innerHTML = [...RIV.map(o => ({ n: o[0], v: o[r.c] })), { n: '陸陸文具所', v: r.v(), me: 1 }].sort((a, b) => b.v - a.v || (a.me ? 1 : -1)).map((o, i) => `<li class="${o.me ? 'me' : ''}"><i>${i + 1}</i><b>${o.n}</b><em>${r.f(o.v)}</em></li>`).join('');
  const me = $('rankl').querySelector('.me'); $('rankl').scrollTop = me.offsetTop - $('rankl').offsetTop - 90; rankChip();
}
function rankTab(i) { rkT = i; Snd.pop(); drawRank(); $('rankt').children[i].focus({ preventScroll: true }); }
function closeRank() { if (S.st !== 'rank') return; Snd.back(); S.st = paused || 'prep'; paused = null; ui(S.st); if (S.st === 'prep') drawPrep(); }
/* 主畫面的小牌子寫收入的名次；別的排法拿到第一名、禮物還沒領，就亮紅點。營業中收入贏過別家，跳出來說一聲 */
function rankChip() {
  const r = ranking(), e = $('rkb'); e.hidden = !!S.vent; $('rkn').textContent = r; e.setAttribute('aria-label', `城裡排行榜，收入第 ${r} 名`); e.classList.toggle('new', RKS.some(rankWin));
  if (r < rkLast && inDay()) { e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); toast(`今天的收入贏過「${RIV[RIV.length - r][0]}」，城裡第 ${r} 名了！`, 2600); snd('rankUp', () => Snd.find()); } rkLast = r;
}
/* 窄的視窗用滑鼠玩時，獎盃在左邊第三排：客人的泡泡最高只能到它下面。手機的獎盃在搖桿上面，不用讓 */
let bubT = 170;
function bubFit() { const r = $('rkb').getBoundingClientRect(); bubT = S.st === 'open' && !touch && r.top > 100 ? r.bottom + 62 : 170; }
addEventListener('resize', bubFit);
