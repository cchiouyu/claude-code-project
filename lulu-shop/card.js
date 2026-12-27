/* 收集冊的卡片：收集冊和貼紙包都用 cardFace() 畫，兩邊才會一樣。
   一張卡分三層：底圖（cardBg，每頁一種場景、每種稀有度一種外框）→ 商品或角色的大圖（cardPic）→ 名字和好處（網頁文字，字才清楚）。
   底圖用 300×420 畫：星星 y 6～40、圖 40～300、名牌 304～408。
   好處那一行由 album.js 的 cardNote(s) 給字，沒有就不顯示。 */
const CW = 300, CH = 420, CARDC = { // 每一頁的顏色：[亮, 中, 深]
  lulu: ['#fff0cf', '#f6b56a', '#a8501f'], washi: ['#fdeee6', '#eda39a', '#a34a44'], stamp: ['#fbe9df', '#dd8272', '#8c2f28'], sticker: ['#fff3c9', '#f2b84b', '#9a6410'], card: ['#e2f3f8', '#86c1d6', '#2f6681'], note: ['#eef4df', '#a3c088', '#4d6d3a'], out: ['#f3ecdf', '#c9a77c', '#735236'], shop: ['#fdebd0', '#d99a5b', '#7a441f'], bad: ['#e9e0f3', '#9d86bd', '#4b3867'], fans: ['#ffe9ec', '#ee9dac', '#a2415a'] };
const heartP = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.1, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.8, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); };
const starP = (g, x, y, r, k = 0.46, n = 5) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
/* 固定的亂數，同一張卡每次畫都一樣 */
const cardRnd = n => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };

/* ---- 圖框裡的場景。座標：x 16～284、y 40～300 ---- */
const SCENE = {
  lulu(g, [a, b]) { rays(g, 150, 190, b, 0.34, 16); g.fillStyle = '#b8452e'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(16 + i * 45, 40); g.lineTo(60 + i * 45, 40); g.lineTo(60 + i * 45, 72); g.quadraticCurveTo(38 + i * 45, 84, 16 + i * 45, 72); g.fill(); } floor(g, '#e2a266', '#c98548'); },
  washi(g, [a, b, c]) { const col3 = [b, '#a9cdb6', '#f3d08a', '#b9c9e6']; for (let i = 0; i < 6; i++) { g.save(); g.translate(150, 170); g.rotate(-0.42); g.translate(0, -150 + i * 62); g.globalAlpha = 0.6; g.fillStyle = col3[i % 4]; g.fillRect(-240, 0, 480, 34); g.globalAlpha = 0.75; g.fillStyle = '#fff'; for (let x = -230; x < 240; x += 26) { if (i % 3 === 0) { el(g, x, 17, 5); g.fill(); } else if (i % 3 === 1) g.fillRect(x, 0, 8, 34); else { heartP(g, x, 16, 6); g.fill(); } } g.restore(); } },
  stamp(g, [a, b, c]) { const R = cardRnd(7); g.strokeStyle = g.fillStyle = b; for (const [x, y, r, k] of [[62, 92, 34, 'shiba'], [240, 84, 30, 'flower'], [52, 226, 30, 'leaf'], [250, 232, 34, 'cat']]) { g.save(); g.globalAlpha = 0.42; g.translate(x, y); g.rotate(R() * 0.8 - 0.4); g.lineWidth = 4; el(g, 0, 0, r); g.stroke(); g.lineWidth = 1.5; el(g, 0, 0, r - 6); g.stroke(); motif(g, k, 0, 0, r * 1.25, b); g.restore(); } floor(g, '#f0d5c4', '#dfb8a2'); },
  sticker(g, [a, b]) { const R = cardRnd(11), C = ['#f08f7f', '#8fc7b0', '#8db4df', '#fff', b]; rays(g, 150, 180, '#fff', 0.5, 12); for (let i = 0; i < 34; i++) { const x = 24 + R() * 252, y = 48 + R() * 244, s = 5 + R() * 8; g.save(); g.globalAlpha = 0.75; g.fillStyle = C[i % 5]; g.translate(x, y); g.rotate(R() * 6); i % 3 ? starP(g, 0, 0, s) : el(g, 0, 0, s * 0.6); g.fill(); g.restore(); } },
  card(g, [a, b, c]) { const s = g.createLinearGradient(0, 40, 0, 300); s.addColorStop(0, '#8ec9e3'); s.addColorStop(0.7, '#e8f6f4'); g.fillStyle = s; g.fillRect(16, 40, 268, 260); g.fillStyle = '#fff3b8'; el(g, 226, 92, 25); g.fill(); g.fillStyle = '#fff'; for (const [x, y, k] of [[72, 92, 1], [190, 146, 0.7], [40, 170, 0.6]]) { for (const [u, v, r] of [[0, 0, 20], [22, -8, 24], [46, 0, 18]]) { el(g, x + u * k, y + v * k, r * k); g.fill(); } g.fillRect(x, y, 46 * k, 19 * k); } g.fillStyle = '#a9d0a0'; el(g, 70, 312, 150, 72); g.fill(); g.fillStyle = '#86b985'; el(g, 236, 322, 140, 76); g.fill(); },
  note(g, [a, b, c]) { g.fillStyle = '#fffdf3'; g.fillRect(16, 40, 268, 260); g.strokeStyle = '#a9c4d8'; g.lineWidth = 1.5; for (let y = 66; y < 300; y += 22) { g.beginPath(); g.moveTo(16, y); g.lineTo(284, y); g.stroke(); } g.strokeStyle = '#e59a94'; g.beginPath(); g.moveTo(52, 40); g.lineTo(52, 300); g.stroke(); for (const [x, y, r, k] of [[262, 70, 0.35, '#e8a53e'], [36, 226, -0.3, '#7fae9b']]) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = k; g.fillRect(-7, -34, 14, 74); g.fillStyle = '#f3d9b0'; g.beginPath(); g.moveTo(-7, 40); g.lineTo(7, 40); g.lineTo(0, 60); g.fill(); g.fillStyle = '#4a3a30'; g.beginPath(); g.moveTo(-2.5, 53); g.lineTo(2.5, 53); g.lineTo(0, 60); g.fill(); g.fillStyle = '#e58a8a'; g.fillRect(-7, -46, 14, 12); g.restore(); } g.fillStyle = b; g.globalAlpha = 0.35; for (const [x, y] of [[80, 74], [226, 258], [92, 274]]) { heartP(g, x, y, 9); g.fill(); } g.globalAlpha = 1; },
  out(g, [a, b]) { g.fillStyle = '#fffaf0'; g.fillRect(16, 40, 268, 260); g.fillStyle = b; g.globalAlpha = 0.3; for (let i = 0; i < 9; i++) { if (i % 2) continue; g.fillRect(16 + i * 30, 40, 30, 260); g.fillRect(16, 40 + i * 30, 268, 30); } g.globalAlpha = 1; },
  shop(g, [a, b, c]) { rays(g, 150, 170, '#fff', 0.28, 14); g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(16, 56); g.quadraticCurveTo(150, 104, 284, 56); g.stroke(); for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7, x = 16 + t * 268, y = 56 + 96 * t * (1 - t); g.fillStyle = '#ffdf7e55'; el(g, x, y + 9, 15); g.fill(); g.fillStyle = '#ffe9a6'; el(g, x, y + 8, 6.5, 8); g.fill(); } floor(g, '#b87840', '#965c2c'); },
  bad(g, [a, b, c]) { rays(g, 150, 175, c, 0.42, 20); g.fillStyle = '#ffffff66'; for (let y = 48; y < 300; y += 15) for (let x = 24 + (y / 15 & 1) * 7; x < 284; x += 15) { const d = Math.hypot(x - 150, y - 170); if (d > 105) { el(g, x, y, Math.min(4.5, (d - 100) / 14)); g.fill(); } } floor(g, '#8570a4', '#6b568b'); },
  fans(g, [a, b, c]) { const R = cardRnd(5); rays(g, 150, 180, '#fff', 0.55, 12); for (let i = 0; i < 20; i++) { g.save(); g.globalAlpha = 0.3 + R() * 0.4; g.fillStyle = i % 3 ? b : '#fff'; heartP(g, 28 + R() * 244, 50 + R() * 200, 5 + R() * 8); g.fill(); g.restore(); } floor(g, '#f3c6cd', '#e3a5b1'); }
};
function rays(g, x, y, c, k, n) { g.save(); g.globalAlpha = k; g.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * TAU, w = Math.PI / n / 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - w) * 330, y + Math.sin(a - w) * 330); g.lineTo(x + Math.cos(a + w) * 330, y + Math.sin(a + w) * 330); g.fill(); } g.restore(); }
function floor(g, c, d) { g.fillStyle = c; g.fillRect(16, 252, 268, 48); g.fillStyle = d; g.fillRect(16, 252, 268, 4); g.globalAlpha = 0.35; g.fillRect(16, 275, 268, 2); g.globalAlpha = 1; }

/* ---- 底圖：page 頁、r 稀有度、own 收集到了沒 ---- */
const cardBg = (() => { const C = {}; return (page, r, own) => C[page + r + own] ||= cv(CW, CH, g => {
  const P = CARDC[page] || CARDC.lulu, [a, b, c] = P, rr = (x, y, w, h, q) => { g.beginPath(); g.roundRect(x, y, w, h, q); }, lin = (l, x = CW, y = CH) => { const s = g.createLinearGradient(0, 0, x, y); l.forEach((k, i) => s.addColorStop(i / (l.length - 1), k)); return s; };
  /* 外框的底：普通是米白紙、閃卡是珠光、隱藏版是金箔 */
  g.fillStyle = !own ? '#e9dcc0' : r > 1 ? lin(['#b9781a', '#ffe9a3', '#d9972a', '#fff3c4', '#c98620', '#ffe08a', '#a8690f']) : r ? lin(['#f6c9d8', '#fdf3cd', '#c9eadb', '#cfe0fa', '#e6d2f7', '#fbd9e2']) : lin(['#fffaf0', '#f3e6ca']); g.fillRect(0, 0, CW, CH);
  const line = !own ? '#c4b08a' : r > 1 ? '#8a5510' : r ? '#8d7fae' : c;
  /* 圖 */
  g.save(); rr(16, 40, 268, 260, 14); g.clip();
  if (own) { g.fillStyle = lin([a, b], 0, 520); g.fillRect(16, 40, 268, 260); SCENE[page](g, P); const w = g.createRadialGradient(150, 176, 20, 150, 176, 150); w.addColorStop(0, '#fffdf4e6'); w.addColorStop(0.55, '#fffdf480'); w.addColorStop(1, '#fffdf400'); g.fillStyle = w; g.fillRect(16, 40, 268, 260); g.fillStyle = '#3b272030'; el(g, 150, 276, 84, 12); g.fill(); const v = g.createLinearGradient(0, 40, 0, 66); v.addColorStop(0, '#3b272040'); v.addColorStop(1, '#3b272000'); g.fillStyle = v; g.fillRect(16, 40, 268, 26); }
  else { g.fillStyle = '#f5ecd6'; g.fillRect(16, 40, 268, 260); g.save(); g.globalAlpha = 0.16; SCENE[page](g, P); g.restore(); g.fillStyle = '#f5ecd6a8'; g.fillRect(16, 40, 268, 260); }
  g.restore();
  /* 線 */
  g.strokeStyle = line; g.lineWidth = 4; rr(16, 40, 268, 260, 14); if (!own) g.setLineDash([11, 8]); g.stroke(); g.setLineDash([]); if (own) { g.strokeStyle = '#fffc'; g.lineWidth = 2; rr(20, 44, 260, 252, 11); g.stroke(); }
  g.strokeStyle = line; g.lineWidth = 2.5; g.globalAlpha = 0.75; rr(6, 6, CW - 12, CH - 12, 17); g.stroke(); g.globalAlpha = 1;
  /* 名牌 */
  g.fillStyle = !own ? '#f5ecd6' : '#fffaf0'; rr(16, 308, 268, 98, 13); g.fill(); g.strokeStyle = line; g.lineWidth = 2.5; g.stroke(); if (own) { g.lineWidth = 1.2; g.globalAlpha = 0.5; rr(21, 313, 258, 88, 9); g.stroke(); g.globalAlpha = 1; }
  /* 四個角的小花（閃卡以上是寶石） */
  if (own) for (const [x, y] of [[20, 44], [280, 44], [20, 296], [280, 296]]) { if (r) { g.fillStyle = '#fff'; starP(g, x, y, 15, 0.5, 4); g.fill(); g.fillStyle = r > 1 ? '#c2372c' : '#9f8fd0'; starP(g, x, y, 11, 0.5, 4); g.fill(); g.fillStyle = '#fffb'; el(g, x - 2, y - 2, 2.4); g.fill(); } else { g.fillStyle = '#fffaf0'; el(g, x, y, 9); g.fill(); g.fillStyle = b; el(g, x, y, 6); g.fill(); } }
  /* 上面的星星：幾顆就是多稀有。熟客是愛心，奧客是驚嘆號 */
  const n = page === 'fans' || page === 'bad' ? 1 : r + 1, W = 30 + n * 27; g.fillStyle = !own ? '#e9dcc0' : r > 1 ? '#8f1c16' : r ? '#6f5f9c' : c; rr(150 - W / 2, 8, W, 44, 22); g.fill(); g.strokeStyle = own ? '#fffaf0' : '#c4b08a'; g.lineWidth = 3; g.stroke();
  for (let i = 0; i < n; i++) { const x = 150 + (i - (n - 1) / 2) * 27; g.fillStyle = own ? '#ffd968' : '#c4b08a'; if (page === 'fans') { g.fillStyle = own ? '#ffc4cf' : '#c4b08a'; heartP(g, x, 30, 11); } else if (page === 'bad') { txt(g, '!', x, 31, 34, g.fillStyle, { w: 700 }); continue; } else starP(g, x, 31, 13.5, 0.5); g.fill(); }
}).toDataURL('image/jpeg', 0.92); })();

/* 卡背：紅底金框、海浪紋，中間是嚕嚕 */
const cardBack = (() => { let u; return () => u ||= cv(CW, CH, g => {
  g.fillStyle = '#fbf0d4'; g.fillRect(0, 0, CW, CH); g.save(); g.beginPath(); g.roundRect(12, 12, CW - 24, CH - 24, 14); g.clip(); g.fillStyle = '#a92219'; g.fillRect(0, 0, CW, CH);
  g.lineWidth = 2; for (let y = 0; y < CH + 40; y += 15) for (let x = (y / 15 & 1) * 30; x < CW + 60; x += 60) { for (const q of [30, 21, 12]) { el(g, x, y + 14, q); g.fillStyle = q === 21 ? '#b8332a' : '#a92219'; g.fill(); g.strokeStyle = '#e8a55e66'; g.stroke(); } }
  const v = g.createRadialGradient(150, 210, 60, 150, 210, 260); v.addColorStop(0, '#5a0d0800'); v.addColorStop(1, '#5a0d08a0'); g.fillStyle = v; g.fillRect(0, 0, CW, CH); g.restore();
  g.strokeStyle = '#d9a03a'; g.lineWidth = 4; g.beginPath(); g.roundRect(12, 12, CW - 24, CH - 24, 14); g.stroke(); g.lineWidth = 2; g.beginPath(); g.roundRect(22, 22, CW - 44, CH - 44, 9); g.stroke(); for (const [x, y] of [[24, 24], [276, 24], [24, 396], [276, 396]]) { g.fillStyle = '#f7d27a'; starP(g, x, y, 13, 0.5, 4); g.fill(); }
  g.fillStyle = '#d9a03a'; starP(g, 150, 200, 98, 0.9, 20); g.fill(); g.fillStyle = '#fbf0d4'; el(g, 150, 200, 82); g.fill(); g.strokeStyle = '#a92219'; g.lineWidth = 3; el(g, 150, 200, 74); g.stroke(); motif(g, 'shiba', 150, 202, 108);
  g.fillStyle = '#fbf0d4'; g.beginPath(); g.roundRect(72, 312, 156, 44, 22); g.fill(); g.strokeStyle = '#d9a03a'; g.lineWidth = 3; g.stroke(); txt(g, '陸陸文具所', 150, 335, 25, '#8f1c16');
}).toDataURL('image/jpeg', 0.92); })();

/* ---- 大圖：平常的圖示太小，放大會糊，第一次看到時才重拍 ---- */
const cardPic = (() => { const C = {}; return ic => { if (C[ic]) return C[ic]; const m = /^(\d)-(\d)$/.exec(ic), u = !m && UPS.find(q => q.id === ic); if (!m && !u) return icons[ic]; const o = m ? shoot(makeItem(+m[1], +m[2]), 320, 320, ...SHOT[+m[1]]) : shootUp(u, 320); size(); return C[ic] = o; }; })();

/* 整張卡的內容（放在 button 裡面）。半身照（bu）往下貼齊圖框，才不會浮在半空。own：收集到了；tip：右上角的小字，像 1／3 */
function cardFace(s, own, tip = '') {
  const p = PAGES[s.p], r = s.r || 0, n = own || s.k || p.id === 'fans' ? s.n : '？？？', t = typeof cardNote === 'function' ? cardNote(s, own) : '';
  return `<span class="kf r${r}${own ? '' : ' no'}${t ? ' nt' : ''}" style="background-image:url(${cardBg(p.id, r, own ? 1 : 0)})"><img src="${cardPic(s.ic)}" alt=""${/^(fan-\d+|l-sad|roar|kid|b-mess|b-cut|b-hag)$/.test(s.ic) ? ' class="bu"' : ''}><b${n.length > 6 ? ' class="s"' : ''}>${n}</b>${t ? `<em>${t}</em>` : ''}${tip ? `<u>${tip}</u>` : ''}</span>`;
}
