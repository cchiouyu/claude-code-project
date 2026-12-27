/* 訂價：每一種商品三種價錢，開店前在「訂價」那一頁選，選了就一直照那個價錢賣，直到你改。
   特價：便宜 10%（至少便宜 10 元），想買的人多一倍，每一種多吸引一位客人（最多三位）。
   貴一點：多賺 20%，但是十位有幾位會嫌貴放回去（評價越好，嫌的人越少）；每兩種就少一位客人。
   今天搶手的東西（天氣、活動、早上選的主意）賣貴一點沒有人嫌。
   S.pz：{ 種類: -1 或 1 }，沒寫的就是平常價。種類是 0～7，擴店的貨架是 g 加編號，同一種貨架價錢一樣。 */
/* 「怎麼玩」裡的小圖：一張吊牌 */
icons.tag = cv(160, 160, g => { g.translate(80, 84); g.rotate(-0.3); g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = '#7a4a2c'; g.beginPath(); g.moveTo(-46, 58); g.lineTo(-46, -26); g.lineTo(-20, -58); g.lineTo(20, -58); g.lineTo(46, -26); g.lineTo(46, 58); g.closePath(); g.fillStyle = '#fbe3a4'; g.fill(); g.stroke(); g.beginPath(); g.arc(0, -34, 9, 0, 7); g.fillStyle = '#fffdf6'; g.fill(); g.stroke(); g.fillStyle = '#d8543f'; g.font = '900 62px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, 20); }).toDataURL();
const PZDAY = 3, PZN = { '-1': '特價', 0: '平常', 1: '貴一點' };
const pzKey = z => z < 8 ? String(z) : 'g' + (S.sh[z - 8] || {}).t, pzOn = () => !S.vent && S.day >= PZDAY, pzOf = z => pzOn() && (S.pz || {})[pzKey(z)] || 0;
/* 跟平常價差多少：特價少 10%，貴一點多 20%，湊成整十元 */
const pzGap = (z, k) => k ? k * Math.max(10, Math.round(BASE.p[z] * (k > 0 ? 0.02 : 0.01)) * 10) : 0, pzAdd = z => pzGap(z, pzOf(z));
const pzHot = z => z < 8 ? (EV().z || []).includes(z) : (EV().g || []).includes(S.sh[z - 8].t);
const dearN = () => { const r = rvAvg(); return r >= 4.2 ? 1 : r >= 3.5 ? 2 : 3; }; // 十位客人有幾位嫌貴
const pzW = z => pzOf(z) < 0 ? 2 : 1, pzKeep = z => pzOf(z) > 0 && !pzHot(z) ? 1 - dearN() / 10 : 1;
/* 每一種只列一次，兩座一樣的貨架算一種 */
const pzKinds = () => zs().filter((z, i, l) => l.findIndex(q => pzKey(q) === pzKey(z)) === i);
/* 客人多幾位、少幾位 */
const pzN = () => { if (!pzOn()) return 0; const l = pzKinds(); return Math.min(3, l.filter(z => pzOf(z) < 0).length) - Math.floor(l.filter(z => pzOf(z) > 0 && !pzHot(z)).length / 2); };

/* ---- 客人的反應 ---- */
/* 走到架子前面，嫌貴就不買了。回傳 true：他放回去了 */
function tooDear(c, z) {
  if (c.rk || c.prob || !c.fan || pzOf(z) < 1 || R2() < pzKeep(z)) return false; c.list.shift(); c.dear = 1; D.dear = (D.dear || 0) + 1; c.a.sadT = 1.6; say(c, any(['有點貴…', '再想想好了', '下次再買吧']), 1.8); if (D.dear === 1) few('dear', `${look(c)}嫌${ZONES[z][1]}貴，沒有買`, 2400, 5); after(1.1, () => custs.includes(c) && c.st === 'browse' && visit(c)); c.t = 9; return true;
}
function onSale(c, z) { if (pzOf(z) > -1 || c.sale || c.rk) return; c.sale = 1; if (R2() < 0.4) say(c, any(['特價耶！', '好便宜！', '賺到了！']), 1.5); }

/* ---- 架子上的牌子 ---- */
const pzTag = once(() => tx(cv(160, 160, g => { g.translate(80, 80); for (const [c, r] of [['#fff6e2', 76], ['#c8302a', 67]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, q = i % 2 ? r * 0.81 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); } g.rotate(-0.14); txt(g, '特價', 0, 4, 48, '#fff6e2'); })));
let pzTags = [];
function pzShow() {
  pzTags.forEach(s => s.visible = false); if (!pzOn() || S.ngt) return; zs().filter(z => ZP[z] && pzOf(z) < 0).forEach((z, i) => { let s = pzTags[i]; if (!s) { s = pzTags[i] = new T.Sprite(new T.SpriteMaterial({ map: pzTag(), transparent: true, depthWrite: false })); s.scale.setScalar(0.4); scene.add(s); } const p = ZP[z], f = FACE[z]; s.position.set(p.x + Math.sin(f) * 0.42, 1.5, p.z + Math.cos(f) * 0.42); s.visible = true; });
}

/* ---- 開店前的「訂價」 ---- */
/* 換一組價錢，今天大約賺多少 */
function pzEst(pz) { const o = S.pz; S.pz = pz; const v = dayEst(luckOf()); S.pz = o; return v; }
const pzRound = v => { const q = Math.abs(v) < 300 ? 10 : 50; return Math.round(v / q) * q; };
function pzLine() {
  const v = pzRound(dayEst(luckOf())), d = pzRound(v - pzEst({})), n = pzN(); return `照這樣賣，今天大約賺 <b class="pzv">${cash(v)}</b>${d ? `，比平常價${d > 0 ? '多' : '少'} ${cash(Math.abs(d))}` : ''}。${n ? `客人${n > 0 ? '多' : '少'} ${Math.abs(n)} 位。` : ''}`;
}
function pzNote(z) { const k = pzOf(z), h = pzHot(z); return k > 0 ? h ? '<i class="up">今天搶手，沒有人嫌貴</i>' : `10 位有 ${dearN()} 位嫌貴` : k < 0 ? '想買的人多一倍' : h ? '<i class="up">今天搶手！</i>' : `進貨 ${cash(COST[z])}`; }
function priceList() {
  $('prepn').innerHTML = pzLine(); const at = (z, k) => PRICE[z] + pzGap(z, k) - pzAdd(z);
  return pzKinds().map(z => `<li class="pz"><img src="${icons[z + '-' + (z + S.day) % 6]}" alt=""><div><b>${z < 8 ? ZONES[z][1] : CATS[S.sh[z - 8].t].n}</b><small>${pzNote(z)}</small></div><div class="seg" role="group">${[-1, 0, 1].map(k => `<button data-pz="${pzKey(z)}" data-k="${k}" aria-pressed="${k === pzOf(z)}">${PZN[k]}<b>${cash(Math.max(10, at(z, k)))}</b></button>`).join('')}</div></li>`).join('') + `<li class="hd">特價：每一種多來 1 位客人，最多 3 位。貴一點：每 2 種少來 1 位。店的評價越好，嫌貴的人越少。</li>`;
}
/* 分頁的開關。看訂價時，上面那行字換成今天大約賺多少，離開再換回來 */
let pzMsg = '';
function pzTab() { const e = $('tab6'), on = pzOn() && !S.ngt; e.hidden = !on; if (!on && tab === 6) tab = 0; e.classList.toggle('new', on && S.pzseen !== 1); if (tab === 6) { if (!pzMsg) pzMsg = $('prepn').innerHTML; if (S.pzseen !== 1) { S.pzseen = 1; e.classList.remove('new'); } } else if (pzMsg) { $('prepn').innerHTML = pzMsg; pzMsg = ''; } }
function setPrice(key, k) { const o = S.pz = S.pz || {}; if (k) o[key] = k; else delete o[key]; reprice(); pzShow(); if (k) snd('price', () => Snd.stamp(1)); else Snd.pop(); const t = $('plist').scrollTop; drawPrep(); $('plist').scrollTop = t; const b = $('plist').querySelector(`[data-pz="${key}"][data-k="${k}"]`); b && b.focus({ preventScroll: true }); save(); }
