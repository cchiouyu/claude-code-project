/* 看客人：手機畫面小，看不清楚誰在做什麼。
   一、沒事的客人頭上也有小牌子（逛貼紙、去排隊、買好了）。二、點任何一位，或按「看客人」，鏡頭湊到他身邊，
   上面的卡片寫他在做什麼、手上有什麼、還能等多久，左右鍵換下一位。遊戲照常進行；一走動就回到原本的畫面。 */
let eyeC = null;
icons.see = cv(160, 160, g => { g.lineCap = 'round'; for (const [c, w] of [['#fffdf6', 34], ['#7a4a2c', 20]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(106, 104); g.lineTo(138, 136); g.stroke(); } el(g, 70, 68, 56); g.fillStyle = '#e8f1ee'; g.fill(); g.strokeStyle = '#b8271f'; g.lineWidth = 12; g.stroke(); motif(g, 'cat', 70, 70, 84); }).toDataURL();
const eyeing = () => eyeC && S.st === 'open' && !CAM.fp ? eyeC : null, seeAble = c => c && custs.includes(c) && c.st !== 'show' && c.z > -0.9;
const toLine = c => c.slot >= 0, happyOut = c => c.a.base !== 'sad' && !c.a.panic;
/* 頭上的小牌子：[圖, 字]。有事的客人本來就有大泡泡，不用再掛 */
function tagOf(c) {
  if (c.role || c.st === 'rude' || c.st === 'show' || c.st === 'queue' || c.st === 'pay' || (c.st === 'prob' && c.prob)) return null; if (c.out) return c.z < 0 ? null : happyOut(c) ? ['2-5', '買好了', 1] : ['', '走了', 2];
  if (toLine(c)) return ['', '去排隊']; const z = c.list[0]; return z === undefined ? ['', c.wait ? '等排隊' : '想一想'] : [z + '-0', '逛' + ZONES[z][1]];
}
/* 卡片上的一句話 */
function doing(c) {
  const p = c.prob, z = c.list[0], Z = z === undefined ? '' : ZONES[z][1]; if (c.role === 'kid') return '在店裡搗亂，要找家長'; if (c.role) return KD && KD.hits ? '被你盯上了，開始怕了' : '一直滑手機，沒在看小孩';
  if (c.st === 'rude') return { mess: '在亂丟架上的東西', cut: '插隊，還不肯走', rage: '等太久，正在大吵大鬧', read: `坐在${Z}架前面看書，不買也不走`, pen: '一直試寫，把筆寫到沒水' }[c.rk] + `。還要 ${c.hp} 下`;
  if (c.out) return c.a.panic ? '被你趕跑了' : happyOut(c) ? c.a.rage ? '買好了，但還在氣等太久' : '買好了，開心回家' : '沒買成，難過地走了'; if (c.hold > 0 && c.slip && c.a.sit) return '滑倒了，坐在地上';
  if (c.st === 'prob' && p) return p.found ? '東西找到了，等你拿去還' : p.t === 'out' ? `想買${ZONES[p.z][1]}，可是賣完了` : track && track.c === c ? `東西不見了，等你找${LOSTN[p.w]}` : PROB[p.t].n;
  if (c.st === 'queue') return c.slot ? `在排隊，前面還有 ${c.slot} 位` : '輪到他了，等你結帳'; if (toLine(c)) return '挑好了，正要去排隊'; if (z === undefined) return c.wait ? '隊伍太長，先在旁邊等' : '在想還要不要買'; return c.st === 'browse' ? `正在看${Z}，挑喜歡的` : `要去看${Z}`;
}
const bagOf = c => c.role || c.st === 'rude' ? '' : c.cart.length ? '拿了 ' + c.cart.map(name).join('、') : c.out ? '' : '還沒拿東西';
/* 卡片上的按鈕：現在能幫他做什麼 */
const helpOf = c => c.role ? kidOn() ? ['找家長', openKid] : null : c.st === 'rude' || c.out ? null : hot(c) ? [c.st === 'queue' ? '去結帳' : c.prob.t === 'out' ? '去補貨' : c.prob.found ? '拿去還' : '去幫他', () => tapCust(c)] : null;

function eyeOn(c) { if (S.st !== 'open' || S.vent || !seeAble(c)) return; if (CAM.fp) view(); if (S.dance) danceOff(); eyeC = c; $('toast').classList.remove('on'); }
function eyeOff() { eyeC = null; }
/* 換人：有急事的排前面，其他照進門順序 */
function eyeNext(d = 1) { const l = custs.filter(seeAble); if (!l.length) { eyeOff(); return toast('店裡現在沒有客人', 1500); } if (!eyeC) return eyeOn(l.slice().sort((a, b) => rush(b) - rush(a))[0]); eyeOn(l[(l.indexOf(eyeC) + d + l.length) % l.length]); }
const rush = c => c.st === 'rude' ? 3 : c.role ? 2.5 : hot(c) ? 2 - c.pat / c.max : c.out ? -1 : 0;
const eyeBtn = () => { Snd.pop(); eyeC ? eyeOff() : eyeNext(); };

/* 每格更新；l 是這一格要排的泡泡，小牌子跟它們一起錯開 */
function eyeStep(l, show, w, h) {
  if (eyeC && (S.st !== 'open' || CAM.fp || !custs.includes(eyeC) || eyeC.z < -0.9)) eyeOff(); if (eyeC && (S.sx || S.sy || keys.w || keys.a || keys.s || keys.d)) eyeOff();
  for (const c of custs) { const t = show && !S.aim && !S.vent && c !== eyeC && !says.some(q => q.c === c) && tagOf(c); let e = c.sg; if (!t) { if (e) { place(e, false); e.up = undefined; } continue; } if (!e) { e = c.sg = document.createElement('button'); e.className = 'sg'; e.innerHTML = '<img alt=""><span></span>'; e.hidden = true; e.onclick = q => { if (S.aim) return q.detail ? aimTap(q.clientX, q.clientY) : aimAt(c); Snd.pop(); eyeOn(c); }; $('bubs').appendChild(e); }
    if (e.tx !== t[1]) { e.tx = t[1]; e.lastChild.textContent = t[1]; e.firstChild.hidden = !t[0]; if (t[0]) e.firstChild.src = icons[t[0]]; e.classList.toggle('ok', t[2] === 1); e.classList.toggle('no', t[2] === 2); e.setAttribute('aria-label', `${look(c)}：${t[1]}，點一下看他`); } const [x, y, b] = scr(c.x, headY(c), c.z); if (b || x < -30 || x > w + 30 || y < 60 || y > h) { place(e, false); e.up = undefined; continue; } if (!e.on) { e.on = true; e.hidden = false; } l.push({ e, x: clamp(x, 44, w - 44), y }); }
  if (eyeing()) for (const q of l.slice()) if (q.e === eyeC.el || (!q.e.classList.contains('sg') && (q.x <= 54 || q.x >= w - 54 || q.y <= 170 || q.y >= h - 120))) { l.splice(l.indexOf(q), 1); q.e.on = false; q.e.hidden = true; q.e.up = undefined; } /* 湊近看的時候，畫面外的泡泡先不要擠在邊邊 */
  for (const e of [...$('bubs').getElementsByClassName('sg')]) if (!custs.some(c => c.sg === e)) e.remove();
  const c = eyeing(), k = $('eye'), n = custs.filter(seeAble).length; if (k.on !== !!c) { k.on = !!c; k.hidden = !c; document.body.classList.toggle('eyeing', !!c); } const bt = $('see'), a = !!c; if (bt.was !== a) { bt.was = a; bt.classList.toggle('aim', a); $('seel').textContent = a ? '看全店' : '看客人'; bt.setAttribute('aria-pressed', a); } if (!c) return;
  const q = helpOf(c), s = [c.id, look(c), doing(c), bagOf(c), q && q[0], n].join('|'); if (k.tx !== s) { k.tx = s; $('eyei').src = icons['fan-' + c.ci]; $('eyen').textContent = look(c) + (c.role === 'kid' ? '的小孩' : ''); $('eyed').textContent = doing(c); $('eyeb').textContent = bagOf(c); $('eyeb').hidden = !bagOf(c); $('eyego').hidden = !q; if (q) $('eyego').textContent = q[0]; $('eyel').hidden = $('eyer').hidden = n < 2; k.classList.toggle('bad', c.st === 'rude' || !!c.role); }
  const wt = !c.role && (c.st === 'queue' || c.st === 'prob'), v = wt ? clamp(c.pat / c.max, 0, 1) : 0; $('eyep').hidden = !wt; if (wt) { $('eyep').firstElementChild.style.transform = `scaleX(${v.toFixed(3)})`; $('eyep').classList.toggle('low', v < 0.3); }
}
/* 點畫面：離手指最近的客人 */
function eyeTap(x, y) { let b = null, l = touch ? 46 : 36; for (const c of custs) if (seeAble(c)) for (const h of [0.35, 0.95]) { const [u, v, o] = scr(c.x, h, c.z), d = Math.hypot(u - x, v - y); if (!o && d < l) { l = d; b = c; } } if (!b || b === eyeC) return false; Snd.pop(); eyeOn(b); return true; }
