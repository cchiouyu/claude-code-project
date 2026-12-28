/* 晚上的「添購」：要花錢買東西都來這裡，分三類。
   設備（sim.js 的 UPS，買了就擺在固定的位置）、貨架（hall.js 的 CATS，自己擺）、擺飾（decor.js 的 KNICK，自己擺，加魅力）。
   請工讀生、打通小房間雖然也在 UPS，但是放在「擴店」的「員工」和「土地」（GROWU）。
   買好以後要搬、轉向、收起來、賣掉，都在「佈置」（tidy.js）。martB：從佈置過來買的，買完直接回去佈置。 */
const MART = [['dev', '設備'], ['shelf', '貨架'], ['knick', '擺飾']], GROWU = ['u_room', 'u_helper'], devs = () => UPS.filter(u => !GROWU.includes(u.id));
let mart = 'dev', martB = 0;
/* 收起來的有幾個（S.bx，tidy.js）。k：0 貨架，1 擺飾 */
const boxN = (k, t) => (S.bx || []).filter(q => q.k === k && q.t === t).length, boxT = n => n ? `，${n} 個收起來了` : '';
/* 一排小分頁：a 是按鈕要做的事（growClick） */
const subTabs = (a, l, on) => `<li class="wide"><div class="subs" role="tablist">${l.map(([k, t]) => `<button role="tab" data-g="${a}" data-v="${k}" aria-selected="${on === k}">${t}</button>`).join('')}</div></li>`;
/* UPS 的一列 */
function upRow(u) {
  const own = has(u.id), open = isOpen(u), g = GROWU.includes(u.id); return `<li class="up${own ? ' own' : open ? '' : ' lock'}"><img src="${icons[u.id]}" alt=""><div><b>${u.n}${u.dy === S.day && !own ? '<i>新</i>' : ''}</b><small>${u.d}</small></div>${own ? `<em>${u.id === 'u_helper' ? '上班中' : u.id === 'u_room' ? '打通了' : '已經有了'}</em>` : !open ? `<em>${S.day < (u.dy || 1) ? `第 ${u.dy} 天${g ? '開放' : '進貨'}` : '先打通小房間'}</em>` : `<button class="btn sm" data-u="${u.id}"${S.money >= u.p ? '' : ' disabled'}>${S.money >= u.p ? cash(u.p) + (g ? '' : ' 買') : '還差 ' + cash(u.p - S.money)}</button>`}</li>`;
}
const GROWR = id => upRow(UPS.find(u => u.id === id));
function shelfRows() {
  return CATS.map((c, t) => ({ c, t })).sort((a, b) => a.c.p - b.c.p).map(({ c, t }) => {
    const b = boxN(0, t), k = S.sh.filter(s => s.t === t).length + b, d = c.kiosk ? c.t : `一${c.u}賣 ${cash(c.sell)}，進貨 ${cash(c.cost)}。${c.t}`;
    return `<li class="up${S.lots ? '' : ' lock'}"><img src="${shelfIcon(t)}" alt=""><div><b>${c.kiosk ? c.n : c.n + '架'}${k ? `<i class="n">有 ${k} 座${boxT(b)}</i>` : ''}</b><small>${d}</small></div>${!S.lots ? `<em>${cash(c.p)}</em>` : k >= MAXT(t) ? '<em>買滿了</em>' : btn('buy', t, c.p, cash(c.p) + ' 買')}</li>`;
  }).join('');
}
const knickRows = () => KNICK.map((c, t) => t).sort((a, b) => KNICK[a].p - KNICK[b].p).map(t => { const c = KNICK[t], b = boxN(1, t), n = S.dc.filter(s => s.t === t).length + b; return `<li class="up${n >= KMAX ? ' own' : ''}"><img src="${knickIcon(t)}" alt=""><div><b>${c.n}${n ? `<i class="n">有 ${n} 個${boxT(b)}</i>` : ''}</b><small>魅力 +${c.c}${c.rug ? '，可以踩' : ''}</small></div>${n >= KMAX ? '<em>買滿了</em>' : `<button class="btn sm" data-k="buy" data-v="${t}"${S.money >= c.p ? '' : ' disabled'}>${S.money >= c.p ? cash(c.p) + ' 買' : '還差 ' + cash(c.p - S.money)}</button>`}</li>`; }).join('');
function martList() {
  $('prepn').innerHTML = mart === 'knick' ? charmLine() + (S.lots ? '買下的地都能擺。' : '') : mart === 'shelf' ? S.lots ? '買了就自己挑位置擺。每多一座賣東西的架子，每天多一位客人。' : '先到「擴店」買下隔壁的地，才有地方擺新貨架。' : '買一次就一直有用。';
  return subTabs('mart', MART, mart) + (mart === 'shelf' ? shelfRows() : mart === 'knick' ? knickRows() : devs().sort((a, b) => rank(a) - rank(b)).map(upRow).join(''));
}
/* 直接打開添購的某一頁 */
function martGo(k) { mart = k; tab = 1; Snd.pop(); drawPrep(); $('plist').scrollTop = 0; const e = $('plist').querySelector(`[data-g="mart"][data-v="${k}"]`); e && e.focus({ preventScroll: true }); }
