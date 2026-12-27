/* 店員的能力：訓練和加薪。按鈕在晚上「擴店」的「員工」頁。
   每位店員有三種能力，1～5 級。1 級就是還沒有能力以前的樣子，所以舊紀錄裡的店員不會變弱。天生的在 TALENT，每個人不一樣。
     速度：走路、做事，每一級快 10%。
     體力：忙的時候（crBusy）自己衝刺 ZIPT 秒，快 70%，跟被丟膠帶「打起精神」一樣。2 級一天 1 次，每一級多 1 次。
     親和力：客人等得不耐煩，幫嚕嚕安撫，耐心補回 40%（跟嚕嚕勸的一樣，可是不加口碑）。2 級一天 1 位，每一級多 1 位。收銀員用在殺價的客人，會讓他照原價付。
   訓練：按 + 加一級，付一次，一直有效，不請了再請回來也不會忘。學費看 TRP，錢夠就能一直加。今晚加的按 − 全額退錢；睡覺以後就不能退了。
   加薪：每天打烊時付，每加一次三種能力都 +1，最多兩次（可以超過 5），隨時能調回來。每加一次多半份薪水；貓熊不用薪水，加一次 200。
   這些都不會直接多賺錢，是讓嚕嚕比較輕鬆，也是後期花錢的地方。
   S.cr[誰] = { t: [練了幾級…], r: 加薪幾次, n: [第 d 天晚上加了幾級…], d: 哪一天 }。D.cw[誰] = [今天衝刺幾次, 安撫幾位]。 */
const ABN = ['速度', '體力', '親和力'], ABMAX = 5, PAYMAX = 2, TRP = [0, 800, 2000, 5000, 12000]; // TRP[n]：從 n 級練到 n + 1 級
const TALENT = { help: [1, 3, 2], cash: [2, 1, 2], clean: [3, 1, 1], stock: [1, 3, 1], pack: [2, 1, 2] }, HELPD = '補貨、掃地、招呼客人，什麼都會一點';
const crRec = k => { const a = S.cr || (S.cr = {}); return a[k] || (a[k] = { t: [0, 0, 0], r: 0, n: [0, 0, 0], d: 0 }); };
/* 練到幾級；加上加薪以後，實際有幾級 */
const crLv = (k, i) => Math.min(ABMAX, TALENT[k][i] + crRec(k).t[i]), crEf = (k, i) => crLv(k, i) + crRec(k).r;
const crewSpd = k => 1 + (crEf(k, 0) - 1) * 0.1, crewHas = k => k === 'help' ? has('u_helper') : !!S.staff[k];
const wageUp = k => k === 'help' ? 200 : CREW[k].w / 2, wageOf = (k, r = crRec(k).r) => (CREW[k].w || 0) + r * wageUp(k);
/* 讀檔時檢查 */
function fixCrew(o) { for (const k in o) { const q = o[k]; if (!TALENT[k] || !q || !Array.isArray(q.t)) { delete o[k]; continue; } const n = (v, m) => Number.isFinite(v) ? clamp(Math.floor(v), 0, m) : 0; const t = [0, 1, 2].map(i => n(q.t[i], ABMAX - TALENT[k][i])); o[k] = { t, r: n(q.r, PAYMAX), n: t.map((m, i) => n((q.n || [])[i], m)), d: n(q.d, 1e6) }; } }

/* ================= 晚上：訓練、加薪 ================= */
let crSel = '';
/* 今晚加了幾級：[速度, 體力, 親和力]。按 − 只能退今晚加的，睡覺過了一天就算學會了 */
const crNew = k => { const q = crRec(k); if (q.d !== S.day || !q.n) { q.d = S.day; q.n = [0, 0, 0]; } return q.n; };
const crCan = k => crewHas(k) && ABN.some((_, i) => crLv(k, i) < ABMAX && S.money >= TRP[crLv(k, i)]), crewCan = () => Object.keys(TALENT).some(crCan);
/* 一行：名字、−、現在幾級、＋、最右邊是再加一級要多少錢 */
function crLine(g, v, t, now, dn, up, cost) {
  const b = (s, on, n) => `<button data-g="${g}" data-v="${v}.${s}" aria-label="${t}${n}"${on ? '' : ' disabled'}>${s === '-' ? '−' : '+'}</button>`;
  return `<div class="ct"><b>${t}</b><div class="stp">${b('-', dn, '減一級')}<b>${now}</b>${b('+', up, '加一級')}</div>${cost}</div>`;
}
function crewPanel(k) {
  const q = crRec(k), nw = crNew(k), me = CREW[k].me || CREW[k].n;
  return `<li class="wide cr">${ABN.map((t, i) => { const n = crLv(k, i), mx = n >= ABMAX, ok = !mx && S.money >= TRP[n]; return crLine('tr', k + '.' + i, t, n + (q.r ? `<i>+${q.r}</i>` : ''), nw[i] > 0, ok, mx ? '<em>練滿了</em>' : `<em${ok ? '' : ' class="no"'}>${cash(TRP[n])}</em>`); }).join('')}`
    + crLine('pay', k, k === 'help' ? '零用錢' : '加薪', q.r, q.r > 0, q.r < PAYMAX, q.r < PAYMAX ? `<em>每天 ${cash(wageUp(k))}</em>` : '<em>加滿了</em>')
    + `<details><summary>這些能做什麼</summary><p>速度：走路、做事，每一級快 10%。</p><p>體力：忙的時候自己衝刺 ${ZIPT} 秒。2 級一天 1 次，每一級多 1 次。</p><p>親和力：幫你${k === 'cash' ? '安撫不耐煩的客人、說服殺價的客人' : '安撫不耐煩的客人'}。2 級一天 1 位，每一級多 1 位。</p><p>${k === 'help' ? '零用錢' : '加薪'}：每加一次，三種能力都多 1 級。每天打烊時付，隨時能調回來。</p></details>`
    + (k === 'help' ? '' : `<button class="lay" data-g="hire" data-v="${k}">不請${me}了（練過的不會忘）</button>`) + '</li>';
}
function crewRow(li, k) {
  const c = CREW[k], hp = k === 'help', on = crewHas(k), no = !hp && (!S.lots || (k === 'pack' && !webOn())), ab = ABN.map((t, i) => `<span>${t} ${crLv(k, i)}</span>`).join('、'), op = on && crSel === k, w = wageOf(k);
  return li(crewIcon(k), c.n, `${w ? `每天 ${cash(w)}` : '不用薪水'}${op ? '' : `。${on ? '' : (c.d || HELPD) + '。'}${ab}`}`, no ? `<em>${S.lots ? '先開網店' : '還沒開放'}</em>` : on ? `<button class="btn sm${crCan(k) && !op ? '' : ' pl'}" data-g="cr" data-v="${k}" aria-expanded="${op}">${op ? '收起來' : '訓練'}</button>` : `<button class="btn sm" data-g="hire" data-v="${k}">請他來</button>`, no ? ' lock' : '') + (op ? crewPanel(k) : '');
}
function crewRows(li) {
  if (S.ngt) $('prepn').textContent = '按 + 訓練，付一次就一直有效。今晚加錯了，按 − 會退錢。';
  return (has('u_helper') ? crewRow(li, 'help') : GROWR('u_helper')) + `<li class="hd">${S.lots ? `下面這幾位每天打烊時付薪水。現在全部一天 ${cash(wages())}` : '下面這幾位，要先買下隔壁的地才需要'}</li>` + PAID.map(k => crewRow(li, k)).join('');
}
function crewOpen(k) { crSel = crSel === k ? '' : k; crSel ? Snd.pop() : Snd.back(); drawPrep(); crewFocus('cr', k); if (crSel) crewSee(); }
/* 打開的那一塊下面被切到的話，往上捲，讓那位店員在最上面 */
function crewSee() { const l = $('plist'), c = l.querySelector('.cr'); if (!c) return; const r = l.getBoundingClientRect(), up = c.previousElementSibling || c; if (c.getBoundingClientRect().bottom > r.bottom) l.scrollTop += up.getBoundingClientRect().top - r.top; }
/* 按完重畫，焦點留在同一顆按鈕；那顆不能按了就回到「收起來」 */
const crewFocus = (g, v) => { const f = (g, v) => $('plist').querySelector(`[data-g="${g}"][data-v="${v}"]:not([disabled])`), e = f(g, v) || f('cr', v.split('.')[0]); e && e.focus({ preventScroll: true }); };
function crewDraw(g, v) { const l = $('plist'), t = l.scrollTop, o = l.querySelector('.cr details'), op = o && o.open; drawPrep(); const d = l.querySelector('.cr details'); if (d) d.open = !!op; l.scrollTop = t; crewFocus(g, v); }
const crewYay = k => { const h = makeCrew(k); h.a.happy = 1.6; h.a.wave = 1.2; burst(h.x, 1.1, h.z, '#ffd36a', 22); };
/* v：'cash.0.+'，誰、哪一種能力、加還是減 */
function crewTrain(v) {
  const [k, j, s] = v.split('.'); if (!crewHas(k)) return; const i = +j, q = crRec(k), nw = crNew(k), n = crLv(k, i), m = crewName(makeCrew(k));
  if (s === '-') { if (nw[i] < 1) return; const p = TRP[n - 1]; S.money += p; S.b0 = Math.max(0, S.b0 - p); q.t[i]--; nw[i]--; Snd.back(); toast(`${m}的${ABN[i]}改回 ${n - 1} 級，${cash(p)} 退給你`, 2200); }
  else { const p = TRP[n], e = crEf(k, i); if (n >= ABMAX || S.money < p) return; S.money -= p; S.b0 += p; q.t[i]++; nw[i]++; crewYay(k); snd('learn', () => Snd.find()); toast(`${m}的${ABN[i]}練到 ${n + 1} 級了！` + (i === 0 ? `做事快 ${e * 10}%` : i === 1 ? `一天會自己衝刺 ${e} 次` : `一天會幫你安撫 ${e} 位客人`), 2600); }
  crewDraw('tr', v); save();
}
function crewPay(v) {
  const [k, s] = v.split('.'), q = crRec(k), r = q.r + (s === '+' ? 1 : -1); if (!crewHas(k) || r < 0 || r > PAYMAX) return; q.r = r; const m = crewName(makeCrew(k)), w = wageOf(k); if (s === '+') { crewYay(k); snd('raise', () => Snd.drawer()); } else Snd.back();
  toast(r ? `${m}每天 ${cash(w)}，三種能力都 +${r}` : `${m}改回${w ? `每天 ${cash(w)}` : '不用零用錢'}，加薪的能力也收回`, 2600); crewDraw('pay', v); save();
}

/* ================= 營業：衝刺、安撫 ================= */
const DASHL = ['換我衝一波！', '交給我！', '我來加速！', '這裡我來！'], crUse = k => { const a = D.cw || (D.cw = {}); return a[k] || (a[k] = [0, 0]); };
const crReady = h => crewHas(h.k) && CREW[h.k].on() && h.a.root.visible && !(h.sulk > 0);
/* 忙不忙：看他自己的工作堆了多少 */
const crLow = () => zs().filter(z => S.stock[z] < 3 && canFill(z) > 0).length;
const crBusy = k => k === 'cash' ? custs.filter(c => c.st === 'queue').length > 2 : k === 'clean' ? dirt.length > 1 : k === 'stock' ? crLow() > 1 : k === 'pack' ? webLeft() > 1 : custs.filter(hot).length > 1 || dirt.length > 1 || crLow() > 1;
let crT = 0;
function crewAble(dt) {
  crewDust(dt); if (S.vent || darkOn() || (crT -= dt) > 0) return; crT = 0.4;
  for (const h of crew) { if (!crReady(h) || h.zip > 0 || S.t < (h.zw || 0) || crUse(h.k)[0] >= crEf(h.k, 1) - 1 || !crBusy(h.k)) continue; crewDash(h); break; }
  /* 正在跟嚕嚕講話、嚕嚕正要過去的不搶。每位客人店員只安撫一次，之後嚕嚕還是可以勸 */
  const mine = c => (P.go && P.go.c === c) || [ask, pay, stamp, track].some(q => q && q.c === c), c = custs.filter(c => softK(c) === 'calm' && !c.tlk && !c.sth && !mine(c)).sort((a, b) => a.pat / a.max - b.pat / b.max)[0]; if (!c) return;
  const h = crew.filter(h => crReady(h) && crUse(h.k)[1] < crEf(h.k, 2) - 1).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0]; if (h) crewCalm(h, c);
}
/* 自己衝刺。不算被弄，隔一陣子才會再衝 */
function crewDash(h) {
  crUse(h.k)[0]++; h.zip = ZIPT; h.own = 1; h.zw = S.t + ZIPT + 15; h.a.happy = 0.9; say(h, any(DASHL), 1.8); burst(h.x, 1.1, h.z, '#ffd36a', 16); snd('dash', () => Snd.pop()); tipOnce('dash', `${crewName(h)}看到很忙，自己衝刺 ${ZIPT} 秒！體力越高，一天衝越多次`);
}
function crewCalm(h, c) {
  crUse(h.k)[1]++; c.sth = 1; h.a.nodT = 0.4; say(h, any(SOFTL.calm), 1.9); snd('crewCalm', () => Snd.pop()); c.pat = Math.min(c.max, c.pat + c.max * CALM); if (c.st === 'queue') c.lo = c.pat / c.max; c.warn = 0; c.a.rage = c.a.madT = 0; c.a.base = 'smile'; c.a.happy = 0.7; burst(c.x, 1.25, c.z, '#ff9db0', 14);
  after(1, () => { if (custs.includes(c) && !c.out && ['queue', 'prob'].includes(c.st)) say(c, any(YESL.calm), 1.7); }); tipOnce('crewCalm', `${crewName(h)}幫你安撫了客人。親和力越高，一天能安撫越多位`);
}
/* 收銀員說服殺價的客人照原價付。回傳 true：說服了 */
function crewHag(h, c) {
  if (c.hs || crUse(h.k)[1] >= crEf(h.k, 2) - 1) return false; crUse(h.k)[1]++; D.cwh = (D.cwh || 0) + 1; c.off = 1; h.a.nodT = 0.4; say(h, any(SOFTL.hag), 2); after(1, () => { if (custs.includes(c)) say(c, '說得也是。', 1.6); }); snd('crewCalm', () => Snd.pop()); toast(`${crewName(h)}說服了殺價的客人，照原價付`, 2400); return true;
}
/* 跑得快的店員，腳邊有灰塵；衝刺的時候是金色的 */
function crewDust(dt) { if (S.st !== 'open') return; for (const h of crew) { if (!h.path || !h.a.root.visible || h.sulk > 0) continue; const z = h.zip > 0, s = crewSpd(h.k); if (!z && s < 1.15) continue; if ((h.dst = (h.dst || 0) - dt) > 0) continue; h.dst = z ? 0.22 : 0.62 - s * 0.2; burst(h.x, 0.06, h.z, z ? '#ffd36a' : '#fff3dc', 2); } }
/* 打烊單的一行 */
function crewSum() { let a = 0, b = 0; for (const k in D.cw || {}) { a += D.cw[k][0]; b += D.cw[k][1]; } const g = D.cwh || 0; b -= g; const t = [a && `衝刺 ${a} 次`, b && `安撫 ${b} 位`, g && `說服殺價的 ${g} 位`].filter(Boolean).join('、'); return t ? [['店員自己處理', t]] : []; }
