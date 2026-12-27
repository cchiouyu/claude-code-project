/* 讓收集冊的用處看得到。好處有哪些、加多少在 album.js 的 PAGES，這裡只管怎麼告訴玩家：
     卡片上一行短字（cardNote）→ 貼紙包翻開時寫哪裡變強、從多少變多少（packPerks）→ 營業時一直有金色數字（goldPop、perkHud）、
     嚕嚕跑起來有金光（perkRun）、客人泡泡的線多出來的那段會發亮（play.js 的 .plus）→ 打烊單一塊金色的（perkDay）→ 收集冊一打開先看到一共幫了多少（perkTop）。
   多賺的錢都從 albGain 記：D.alb 是今天，D.albP 是今天每一頁各多少，S.albT 是從頭到現在。 */
function albGain(id, v, at) { if (!v || S.vent) return; D.alb = (D.alb || 0) + v; D.albP = D.albP || {}; D.albP[id] = (D.albP[id] || 0) + v; S.albT = (S.albT || 0) + v; if (at) goldPop(at, v); }
/* 金色的小牌子，從 o 頭上冒出來 */
function goldPop(o, v, t = '收集冊') {
  if (!v) return; const [x, y, b] = scr(o.x, 1.42, o.z); if (b) return; const e = document.createElement('b'); e.className = 'gpop'; e.innerHTML = `<img src="${icons['1-0']}" alt="">${t} +${cash(v)}`; e.style.left = clamp(x, 84, innerWidth - 84) + 'px'; e.style.top = clamp(y - 58, 130, innerHeight - 60) + 'px'; $('bubs').appendChild(e); setTimeout(() => e.remove(), 1300);
}
/* 營業時「好評」下面那一行：今天收集冊多賺多少 */
function perkHud() { const e = $('comboa'), v = D.alb || 0; e.textContent = v ? `收集冊 +${cash(v)}` : ''; if (v > (perkHud.v || 0)) { e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); } perkHud.v = v; }
/* 嚕嚕跑得快：腳邊有金光，加越多越密 */
let perkT = 0;
function perkRun(dt, sp) { const v = boon('lulu'); if (!v || sp < 2.4 || CAM.fp || S.st !== 'open' || (perkT -= dt) > 0) return; perkT = 0.36 - v * 0.005; burst(P.x, 0.06, P.z, '#ffd36a', 2); }

/* ---- 文字 ---- */
/* 卡片上的短字：這一張加多少 */
const cardNote = s => `${PAGES[s.p].c} ${PAGES[s.p].u(valOf(s))}`;
/* 從 a 變成 b。h：變成的那個數字放大（貼紙包用） */
function perkStep(p, a, b, h) { const f = p.z >= 0 ? v => cash(BASE.p[p.z] + v) : p.u, to = f(b); return `${p.c} ${a || p.z >= 0 ? f(a) + ' → ' : ''}${h ? `<b>${to}</b>` : to}`; }
const perkFirst = p => `第 1 ${p.id === 'fans' ? '位' : '張'}：${cardNote(p.s[0])}`, perkDots = p => `<i class="dots">${p.s.map(s => `<u${owns(s) ? ' class="on"' : ''}></u>`).join('')}</i>`;
/* 收集冊最上面：總表寫一共幫了多少，每一頁寫這一頁現在多少 */
function perkTop() {
  const t = S.albT || 0, y = S.albY || 0, n = albGot();
  return `<span class="hero"><small>${t ? '收集冊一共幫你多賺' : '每一張卡都會讓店變強'}</small><b${t ? '' : ' class="t"'}>${t ? cash(t) : n ? `${n} 張有效中` : '拆貼紙包拿卡'}</b>${y ? `<em>${S.ngt ? '今天' : '昨天'} +${cash(y)}</em>` : ''}</span>${t ? '<span class="htip">每一張卡都會讓店變強，收到就一直有效</span>' : ''}`;
}
function perkPage(p) {
  const v = boon(p.id), n = p.s.filter(owns).length, w = p.id === 'fans' ? '位' : '張';
  return `<span class="hero"><small>${p.n}　${n}／${p.s.length}</small><b>${v ? p.u(v) : '還沒有'}</b><em>${p.d(v)}</em></span><span class="htip">${n < p.s.length ? `再 ${p.s.length - n} ${w}就集滿，那時是 ${p.u(p.s.reduce((a, s) => a + valOf(s), 0))}` : '集滿了！'}</span>`;
}

/* ---- 貼紙包：翻開一張，就寫哪裡變強了 ---- */
function packPerks() {
  const m = new Map(), full = opened.c.find(q => q.up && q.end); for (const q of opened.c) if (q.up && !q.old) { const o = m.get(q.s.p) || q; m.set(q.s.p, { a: Math.min(o.a, q.a), b: Math.max(o.b, q.b) }); }
  if (m.size) { $('packh').textContent = full ? `「${PAGES[full.s.p].n}」集滿了！` : '店變強了！'; $('packt').innerHTML = [...m].map(([i, o]) => `<span class="pup"><img src="${icons[PAGES[i].ic]}" alt=""><span>${perkStep(PAGES[i], o.a, o.b, 1)}</span></span>`).join(''); }
  else if (opened.c.every(q => q.up)) $('packt').textContent = `都有了，換成貼紙點，現在有 ${S.dust} 點。可以在收集冊換還沒有的卡`;
}

/* ---- 打烊單：今天多賺多少，是哪幾種 ---- */
function perkDay() {
  if (!D.alb) return ''; const l = Object.entries(D.albP || {}).sort((a, b) => b[1] - a[1]).slice(0, 4);
  return `<div class="adl"><dt>收集冊幫你多賺</dt><dd>+${cash(D.alb)}</dd><p>${l.map(([id, v]) => { const p = PAGES.find(p => p.id === id); return `<span><img src="${icons[p.ic]}" alt="${p.n}">${cash(v)}</span>`; }).join('')}</p></div>`;
}
