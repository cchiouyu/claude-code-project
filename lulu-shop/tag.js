/* 客人頭上的小泡泡：寫他現在在做什麼（逛卡片、去排隊），結完帳換成一個表情（mood.js），不用湊近也看得懂。只是看的，點了沒有作用。
   有事要找店長的客人本來就有大泡泡（play.js 的 overlay），不用再掛這個。 */
/* 回傳 [圖, 字, 樣子]；樣子 2 是灰的，3 是只有表情。擴店的貨架有兩座一樣的，名字後面的編號不用寫 */
function tagOf(c) {
  if (c.role || c.tag || ['rude', 'show', 'queue', 'pay'].includes(c.st) || (c.st === 'prob' && c.prob)) return null; if (c.hold > 0 && c.slip && c.a.sit) return ['', '滑倒了', 2];
  if (c.out) return c.z < 0 || c.rk === 'thief' ? null : c.fc >= 0 ? ['mood-' + c.fc, MOODN[c.fc], 3] : ['', '走了', 2];
  if (c.st === 'auto') return ['', '結帳中']; if (c.kz >= 0) return ['', c.st === 'self' ? '自助結帳中' : '去自助結帳']; if (c.slot >= 0) return ['', '去排隊'];
  const z = c.list[0]; return z === undefined ? ['', c.wait ? '等排隊' : '想一想'] : [z + '-0', '逛' + ZONES[z][1].replace(/ \d+$/, '')];
}
/* 每格更新；l 是這一格要排的泡泡，跟大泡泡一起錯開 */
function tagStep(l, show, w, h) {
  for (const c of custs) {
    const t = show && !S.aim && !S.vent && !says.some(q => q.c === c) && tagOf(c); let e = c.sg; if (!t) { if (e) { place(e, false); e.up = undefined; } continue; }
    if (!e) { e = c.sg = document.createElement('div'); e.className = 'sg'; e.innerHTML = '<img alt=""><span></span>'; e.hidden = true; $('bubs').appendChild(e); }
    if (e.tx !== t[1]) { e.tx = t[1]; e.lastChild.textContent = t[1]; const i = icons[t[0]]; e.firstChild.hidden = !i; if (i) e.firstChild.src = i; e.classList.toggle('no', t[2] === 2); e.classList.toggle('mood', t[2] === 3); }
    const [x, y, b] = scr(c.x, headY(c), c.z); if (b || x < -30 || x > w + 30 || y < 60 || y > h) { place(e, false); e.up = undefined; continue; } if (!e.on) { e.on = true; e.hidden = false; } l.push({ e, x: clamp(x, 44, w - 44), y });
  }
  for (const e of [...$('bubs').getElementsByClassName('sg')]) if (!custs.some(c => c.sg === e)) e.remove();
}
