/* 膠帶、罵人、印章、貼紙也能用在店員身上（按法跟對付奧客一樣：先選一招，再點他）。
   一天前兩下是「打起精神」，動作快很多；第三下起會生悶氣，停下來不做事。不影響口碑。
   印泥和貼紙會留在身上，打烊才清掉。h.pk：今天被弄幾下；h.zip：精神好還剩幾秒；h.sulk：生氣還剩幾秒。 */
const ZIPT = 20, SULKT = 10, ZIPK = 1.7;
const POKE = [['哇！醒了醒了！', '馬上做、馬上做！', '好！衝了！', '收到！'], ['好痛！我在動了啦', '又來？好啦好啦', '最後一次喔！']], SULK = ['哼。', '我要休息一下。', '一直弄人家…', '不想做了。'], CREWYELL = ['動作快一點！', '別發呆，客人在等！', '打起精神來！', '再五分鐘就休息！'];
SCOLD.crew = CREWYELL;
const crewOn = h => !!h.aid && crew.includes(h) && h.a.root.visible && S.st === 'open', there = c => custs.includes(c) || crewOn(c), mob = () => S.st === 'open' ? [...custs, ...crew.filter(crewOn)] : custs;
const crewName = h => CREW[h.k].me || CREW[h.k].n, crewPace = h => h.sulk > 0 || (darkOn() && h.k !== 'help') ? 0 : (h.zip > 0 ? ZIPK : 1) * crewSpd(h.k);
function pokeCrew(h, w) {
  const n = crewName(h); if (h.sulk > 0) { say(h, '……', 1.4); Snd.play('huh', 0.5, 0.8); return; } h.pk = (h.pk || 0) + 1; D.poke = (D.poke || 0) + 1; Snd.play('huh', 0.7, 1.4);
  if (h.pk < 3) { h.zip = ZIPT; h.own = 0; h.a.happy = 0.9; say(h, any(POKE[h.pk - 1]), 1.8); burst(h.x, 1.1, h.z, '#ffd36a', 16); snd('zip', () => Snd.cheer()); toast(`${n}打起精神了！${ZIPT} 秒內動作快很多` + (h.pk > 1 ? '。今天別再弄他了' : ''), 2800); return; }
  h.sulk = SULKT; h.zip = 0; h.a.happy = 0; h.a.sit = h.k === 'cash' ? 0 : 1; h.a.base = 'angry'; say(h, any(SULK), 2.2); Snd.sad(); toast(`${n}生悶氣，${SULKT} 秒不做事。一天弄兩下就好`, 3200);
}
/* 每一格：倒數，氣消了就站起來 */
function pokeStep(dt) { for (const h of crew) { if (h.zip > 0) h.zip = Math.max(0, h.zip - dt); if (h.sulk > 0 && (h.sulk -= dt) <= 0) { h.sulk = 0; h.a.sit = 0; h.a.base = 'smile'; say(h, '好啦，繼續。', 1.6); } } }
function pokeHome(h) { h.pk = h.zip = h.sulk = 0; h.a.sit = 0; h.a.base = 'smile'; h.a.hit = 0; wipe(h.a); }
/* 店員頭上的準心和小牌子 */
function crewEl(h) { if (h.el) return h.el; const e = h.el = document.createElement('button'); e.className = 'bub'; e.hidden = true; e.innerHTML = BUB; e.onclick = ev => { if (S.aim) aimEl(ev, h); }; $('bubs').appendChild(e); return e; }
function crewOver() {
  for (const h of crew) {
    const e = crewEl(h), on = crewOn(h) && !h.a.root.userData.off; if (on && S.aim && can(h)) { if (!h.no) h.no = [1, 2, 3, 4, 5, 6, 7, 8, 9].find(i => !mob().some(q => q.no === i)) || 10; const t = touch || h.no > 9 ? '' : String(h.no), [x, y, o] = chest(h); if (e.tx !== '@' + S.aim + t) { e.tx = '@' + S.aim + t; e.firstChild.textContent = t; e.className = 'bub aim'; e.setAttribute('aria-label', WAY[S.aim].v + crewName(h)); } place(e, !o, x, y); continue; }
    const s = h.sulk > 0, z = !s && h.zip > 0; if (!on || S.aim || (!s && !z) || says.some(q => q.c === h)) { place(e, false); continue; } const t = s ? '生悶氣' : h.own ? '衝刺中' : '精神好'; if (e.tx !== t) { e.tx = t; e.className = 'bub zip' + (s ? ' sulk' : ''); e.firstChild.textContent = t; } e.children[1].firstChild.style.transform = `scaleX(${(s ? h.sulk / SULKT : h.zip / ZIPT).toFixed(3)})`; const [x, y, o] = scr(h.x, h.a.sit ? 1.0 : 1.3, h.z); place(e, !o, x, y, '-100%');
  }
}
