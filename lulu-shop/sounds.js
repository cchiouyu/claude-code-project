/* 音效第二份：借 music.js 的樂器做的音效、新玩法的音效、客人說話的聲音、下雨和蟲鳴。
   第一份在 audio.js。這裡同名的會蓋過那邊的，拿掉這個檔案遊戲照樣能跑。 */
(() => {
  const { tone, noise, slide, now } = Snd.kit, H = Music.hit, put = o => { for (const k in o) Snd[k] = (...a) => { if (Snd.kit.ctx) try { o[k](...a); } catch (e) { console.warn('音效', k, e); } }; }, any_ = a => a[Math.random() * a.length | 0];
  const run = (k, ms, gap, len = 0.6, v = 1, d = 0) => ms.forEach((m, i) => H(k, m, d + i * gap, len, v)), strum = (ms, d = 0, len = 0.9, v = 1) => run('uke', ms, 0.018, len, v * 1.5, d);
  const C = [60, 64, 67, 72], G = [62, 67, 71, 74], F = [60, 65, 69, 72];
  let roll = 0;

  put({
    /* ---- 原本就有的，換成跟配樂同一組樂器 ---- */
    bell() { const [a, b] = any_([[91, 88], [88, 84], [96, 91]]); H('box', a, 0, 1.2, 1.1); H('box', b, 0.17, 1.6, 1); },
    give() { run('mari', [72, 76, 79], 0.06, 0.7, 0.9); H('box', 84, 0.18, 1, 0.8); },
    find() { strum([60, 64, 67, 72, 76]); run('box', [84, 88, 91, 96], 0.07, 1.4, 0.9, 0.08); },
    sad() { [[67, 0, 0.17], [63, 0.19, 0.17], [60, 0.38, 0.5]].forEach(([m, t, d]) => H('clar', m, t, d, 0.95)); },
    shine() { run('box', [91, 96, 100, 103], 0.05, 0.9, 0.6); },
    light() { H('mari', 60, 0, 1, 1); H('mari', 67, 0.03, 1, 0.8); run('box', [84, 91], 0.07, 2, 1, 0.05); },
    beep() { tone(1760, now(), 0.09, 0.16, 'square'); },
    tick(v = 10) { if (v >= 100) { noise(now(), 0.12, 0.3, 3200, 0.7); noise(now() + 0.05, 0.07, 0.2, 5200, 1.2); return H('mari', 79, 0, 0.3, 0.6); } const m = v >= 50 ? 91 : v >= 10 ? 95 : v >= 5 ? 98 : 101; H('box', m, 0, 0.22, 1.1); H('box', m + 5, 0.035, 0.16, 0.7); noise(now(), 0.03, 0.16, 6000, 1.4); },
    drawer() { noise(now(), 0.06, 0.5, 900, 0.9); H('wood', 0.7, 0, 0, 0.8); H('box', 91, 0.05, 1.2, 1.4); H('box', 96, 0.05, 1.2, 1.1); H('tamb', 1.2, 0.05, 0, 1); noise(now() + 0.1, 0.2, 0.2, 700, 0.8); },
    stamp(q) { tone(150, now(), 0.16, 0.6, 'sine', undefined, 52); noise(now(), 0.07, 0.5, 900); if (q > 1) { strum(C, 0.12); run('box', [79, 84, 88, 91], 0.055, 1.2, 1, 0.12); } else if (q) run('mari', [76, 79], 0.08, 0.6, 0.8, 0.12); else H('pizz', 51, 0.12, 0.3, 1); },

    step(v = 1) { noise(now(), 0.05, 0.26 * v, 380 + Math.random() * 120, 0.8); },

    /* ---- 連續好評：一個比一個高，每五個來一下大的 ---- */
    combo(n = 1) { const P = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96], m = P[Math.min(P.length - 1, Math.max(0, n - 1))]; H('mari', m, 0, 0.7, 1); H('box', m + 12 > 99 ? m : m + 12, 0.03, 0.9, 0.6 + Math.min(n, 8) * 0.05); if (n > 0 && n % 5 === 0) { strum(n % 10 ? G : C, 0.05); run('box', [84, 88, 91, 96], 0.05, 1.2, 0.9, 0.08); H('tamb', 1, 0.05, 0, 1.4); } },
    comboBreak() { run('pizz', [67, 63, 60, 55], 0.075, 0.25, 0.95); H('wood', 0.6, 0.34, 0, 0.7); },
    /* ---- 早上三選一 ---- */
    deal() { [0, 0.13, 0.26].forEach((t, i) => { noise(now() + t, 0.09, 0.3, 2600 + i * 500, 0.7); H('wood', 1.1 + i * 0.15, t + 0.05, 0, 0.5); H('mari', [67, 71, 74][i], t + 0.05, 0.5, 0.6); }); },
    choose() { strum([60, 64, 67, 72], 0, 1.1, 1.1); run('box', [88, 91, 96], 0.06, 1.2, 0.9, 0.05); H('tamb', 1, 0.02, 0, 1); },
    /* ---- 貼紙包 ---- */
    pack() { noise(now(), 0.1, 0.4, 4200, 0.8); for (let i = 0; i < 7; i++) noise(now() + 0.08 + i * 0.03 + Math.random() * 0.012, 0.045, 0.3 + i * 0.035, 3000 + i * 420, 1.3); noise(now() + 0.31, 0.2, 0.5, 5200, 0.8); },
    flip() { slide(900, 2600, 0.11, 0.2); H('wood', 1.35, 0.08, 0, 0.55); },
    sticker(r = 0) {
      if (r < 1) { H('mari', 79, 0, 0.6, 0.9); return H('box', 84, 0.06, 0.9, 0.8); }
      if (r < 2) { strum(F, 0); run('box', [77, 81, 84, 89, 93, 96], 0.055, 1.4, 0.95, 0.03); return H('tamb', 1.1, 0, 0, 1.3); }
      Music.duck(0.15, 1.9); for (let i = 0; i < 9; i++) H('snap', 0.8 + i * 0.05, i * 0.045, 0, 0.35 + i * 0.05); run('box', [72, 76, 79, 84, 88, 91, 96, 99], 0.06, 2, 1.1, 0.42); [60, 64, 67, 72].forEach(m => H('pad', m, 0.42, 1.5, 2.2)); strum([60, 67, 72, 76], 0.42, 1.4, 1.2); H('kick', 1, 0.42, 0, 1); H('tamb', 1, 0.42, 0, 1.8); strum([64, 67, 72, 76], 0.9, 1.4, 1.2); setTimeout(() => Snd.play('bark2', 0.6, 1.1), 1000);
    },
    /* 集滿一頁：嚕嚕主題的第一句 */
    page() { Music.duck(0.1, 2.6); const b = 0.2; [[67, 0], [67, 1], [64, 3], [64, 4], [72, 6], [76, 7.5], [79, 9]].forEach(([m, t], i) => { H('whis', m + 12, t * b, i > 3 ? (i > 5 ? 0.9 : 0.28) : 0.17, 1.2); H('mari', m, t * b, 0.6, 0.9); H('box', m + 12, t * b, 1.2, 0.6); }); strum(C, 0); strum(C, 3 * b); strum(F, 6 * b); strum(G, 7.5 * b); strum([60, 64, 67, 72, 76], 9 * b, 1.6, 1.2); [0, 3, 6, 9].forEach(t => H('kick', 1, t * b, 0, 0.9)); [1.5, 4.5, 7.5, 9].forEach(t => H('clap', 1, t * b, 0, 0.8)); run('box', [91, 96, 100, 103], 0.06, 1.6, 0.7, 9 * b + 0.05); },
    /* ---- 熟客 ---- */
    regular() { H('box', 91, 0, 1, 1); [[79, 0.18], [79, 0.3], [76, 0.5], [76, 0.62]].forEach(([m, t]) => { H('mari', m, t, 0.4, 0.85); }); H('box', 88, 0.62, 1.2, 0.6); },
    letter() { noise(now(), 0.14, 0.24, 3400, 0.6); noise(now() + 0.12, 0.08, 0.16, 4600, 0.8); run('box', [88, 91], 0.13, 1.3, 0.9, 0.16); },
    gift() { run('mari', [72, 76, 79, 84], 0.07, 0.7, 0.9); run('box', [88, 91, 96, 100], 0.06, 1.3, 0.8, 0.26); H('tamb', 1.2, 0.26, 0, 1); },
    heart() { H('kick', 1.7, 0, 0, 0.35); H('kick', 1.9, 0.13, 0, 0.28); H('box', 96, 0.05, 0.6, 0.55); H('box', 100, 0.14, 0.8, 0.5); },
    /* ---- 明天預告 ---- */
    tomorrow() { run('box', [77, 80, 84, 86, 91], 0.11, 1.8, 0.8); [65, 68, 72].forEach(m => H('pad', m, 0, 1.1, 1.5)); },
    /* ---- 打烊後的客人評價（review.js）。reply 會每 0.42 秒連著播，所以很短 ---- */
    review() { noise(now(), 0.12, 0.2, 3400, 0.6); H('box', 84, 0.05, 0.8, 0.7); H('box', 91, 0.15, 1.1, 0.6); },
    reply() { Snd.play('bark', 0.36, 1.18 + Math.random() * 0.16); const m = any_([84, 86, 88]); H('mari', m, 0.12, 0.25, 0.8); H('box', m + 7, 0.19, 0.4, 0.75); },
    sorry() { Snd.play('whine', 0.3, 1.45); H('clar', 67, 0.08, 0.13, 0.8); H('clar', 64, 0.25, 0.3, 0.75); },
    report() { slide(500, 2400, 0.14, 0.22); tone(170, now() + 0.15, 0.24, 0.75, 'sine', undefined, 44); noise(now() + 0.15, 0.09, 0.7, 800, 0.8); H('snare', 0.8, 0.15, 0, 0.9); H('clap', 1, 0.15, 0, 0.9); strum([60, 67, 72, 76], 0.32, 0.7, 1.1); H('mari', 84, 0.34, 0.6, 0.9); H('mari', 91, 0.42, 0.8, 0.9); },
    /* 新稱號：小鼓滾一下，主題第一句，最後整隊一起收 */
    rank() {
      Music.duck(0.06, 3.6); const b = 0.19, t0 = 0.5, end = t0 + 9 * b; for (let i = 0; i < 11; i++) H('snare', 1.1, i * 0.045, 0, 0.12 + i * 0.04);
      [[67, 0], [67, 1], [64, 3], [64, 4], [72, 6], [76, 7.5]].forEach(([m, t], i) => { const d = i > 3 ? 0.27 : 0.16; H('clar', m, t0 + t * b, d, 0.8); H('whis', m + 12, t0 + t * b, d, 1); H('mari', m + 12, t0 + t * b, 0.6, 0.8); }); strum(C, t0); strum(C, t0 + 3 * b); strum(F, t0 + 6 * b); strum(G, t0 + 7.5 * b);
      [0, 3, 6, 7.5].forEach(t => H('kick', 1, t0 + t * b, 0, 0.9)); [1.5, 4.5].forEach(t => H('clap', 1, t0 + t * b, 0, 0.8));
      H('clar', 72, end, 1.1, 0.8); H('whis', 91, end, 1.1, 1); H('mari', 91, end, 1, 0.9); [60, 64, 67, 72].forEach(m => H('pad', m, end, 1.2, 2)); strum([60, 64, 67, 72, 76], end, 1.6, 1.2); H('kick', 1, end, 0, 1); H('snare', 1, end, 0, 0.7); H('tamb', 1, end, 0, 1.8); run('box', [84, 88, 91, 96, 100, 103], 0.055, 1.8, 0.8, end + 0.04); for (let i = 0; i < 12; i++) H('clap', 0.85 + Math.random() * 0.4, end + 0.3 + i * 0.075 + Math.random() * 0.04, 0, 0.3); setTimeout(() => Snd.play('bark2', 0.55, 1.08), (end + 0.35) * 1000);
    },
    /* ---- 晚上：睡覺、買衣服、擺東西 ---- */
    sleep() { Music.duck(0.02, 1.5); H('wood', 0.75, 0, 0, 0.6); Snd.play('whine', 0.2, 0.72); [[84, 0.12], [81, 0.42], [77, 0.76]].forEach(([m, t]) => H('box', m, t, 1.4, 0.85)); [60, 65, 69].forEach(m => H('pad', m, 0.1, 0.9, 1.5)); H('box', 72, 1.16, 1.6, 0.6); },
    wear() { slide(1800, 4200, 0.13, 0.13); slide(4200, 1600, 0.17, 0.11); noise(now() + 0.1, 0.09, 0.2, 4600, 0.8); run('mari', [77, 81, 84], 0.065, 0.6, 0.8, 0.17); run('box', [89, 93, 96], 0.07, 1.3, 0.75, 0.25); },
    place() { tone(128, now(), 0.15, 0.5, 'sine', undefined, 58); noise(now(), 0.06, 0.42, 620, 0.9); H('wood', 0.62, 0.01, 0, 1.1); H('mari', 72, 0.13, 0.5, 0.8); H('mari', 79, 0.22, 0.8, 0.85); H('box', 91, 0.24, 1.1, 0.5); },
    /* 店員打起精神 */
    zip() { slide(500, 2600, 0.16, 0.14); run('mari', [72, 76, 79, 84], 0.045, 0.4, 0.9, 0.06); H('clap', 1.1, 0.26, 0, 0.8); H('clap', 1.1, 0.4, 0, 0.9); H('box', 96, 0.26, 0.9, 0.6); },
    /* ---- 訂價（price.js）：標價機喀嚓一下 ---- */
    price() { noise(now(), 0.025, 0.5, 2600, 1.4); H('wood', 1.5, 0, 0, 0.7); noise(now() + 0.075, 0.04, 0.42, 1500, 1.1); H('wood', 1.05, 0.075, 0, 0.9); H('mari', 84, 0.11, 0.35, 0.75); },
    /* ---- 網路商店（online.js）。order：手機震兩下再叮咚；wrap(n)：包第 n 下，第 3 下拉膠帶封箱（撕貼紙包是 pack，不要用錯） ---- */
    order() { for (const t of [0, 0.13]) { tone(158, now() + t, 0.085, 0.12, 'square'); noise(now() + t, 0.08, 0.1, 420, 1); } H('box', 88, 0.27, 0.7, 1); H('mari', 88, 0.27, 0.5, 0.6); H('box', 95, 0.4, 1.2, 0.95); H('mari', 95, 0.4, 0.6, 0.5); },
    wrap(n = 1) { if (n > 2) { slide(1500, 3800, 0.22, 0.2); noise(now() + 0.03, 0.17, 0.32, 3200, 1.6); tone(140, now() + 0.23, 0.12, 0.5, 'sine', undefined, 62); noise(now() + 0.23, 0.06, 0.4, 700, 0.9); return H('wood', 0.7, 0.23, 0, 1); } noise(now(), 0.11, 0.3, 1900 + n * 500, 0.7); noise(now() + 0.07, 0.07, 0.24, 3600, 1); tone(150 + n * 25, now() + 0.02, 0.08, 0.3, 'sine', undefined, 80); H('mari', n > 1 ? 76 : 72, 0.05, 0.3, 0.6); },
    /* ---- 點客人（cust），需求、結帳、小孩搗亂的畫面打開（panel）。像翻開一張小卡片，一天會聽幾十次，所以很短很小聲。使用者選的，不要跟佈置用同一個 ---- */
    cust() { noise(now(), 0.025, 0.24, 1500, 1.2); },
    panel() { slide(700, 2100, 0.13, 0.15); noise(now() + 0.12, 0.04, 0.28, 1100, 0.9); H('wood', 0.85, 0.12, 0, 0.35); },
    /* ---- 佈置（tidy.js、grow.js）：像推有小輪子的貨架。lift 按住、drag 每移一格、turn 轉向、drop 放好。使用者選的。手指拖很快時 drag 會太密，隔不到 0.06 秒的跳過 ---- */
    lift() { H('wood', 1.25, 0, 0, 0.5); },
    drag() { const t = now(); if (t >= roll && t - roll < 0.06) return; roll = t; const r = 1.55 + Math.random() * 0.2; H('wood', r, 0, 0, 0.24); H('wood', r * 1.14, 0.045, 0, 0.18); noise(t, 0.07, 0.12, 2200, 1.1); },
    turn() { [0, 0.07, 0.14].forEach((t, i) => { H('wood', 1.5 + i * 0.12, t, 0, 0.3); noise(now() + t, 0.06, 0.12, 2200, 1.1); }); },
    drop() { H('wood', 1.05, 0, 0, 0.8); H('wood', 0.8, 0.07, 0, 0.9); noise(now() + 0.07, 0.05, 0.3, 800, 0.9); },
    /* ---- 勸導客人（tame.js）：嚕嚕好好說 → 聽進去了，或勸不聽 ---- */
    soft() { Snd.play('bark2', 0.42, 0.92); run('uke', [60, 64, 69], 0.06, 0.9, 1, 0.2); },
    softYes() { strum(F, 0, 0.5, 0.9); strum(C, 0.24, 1.2, 1); H('box', 88, 0.3, 1, 0.6); H('box', 91, 0.4, 1.2, 0.6); },
    softNo() { Snd.growl(2); H('pizz', 55, 0.36, 0.2, 0.9); H('pizz', 50, 0.5, 0.4, 1); },
    /* ---- 店員（train.js）：訓練升一級、加薪、自己衝刺、安撫客人。前兩個會連著按，所以很短 ---- */
    learn() { H('wood', 1.1, 0, 0, 0.4); run('mari', [67, 71, 74], 0.06, 0.4, 0.8); H('box', 86, 0.18, 0.8, 0.55); },
    raise() { H('box', 95, 0, 0.22, 1); H('box', 98, 0.07, 0.22, 0.9); noise(now(), 0.03, 0.14, 6000, 1.4); H('mari', 79, 0.15, 0.4, 0.7); H('clap', 1.1, 0.22, 0, 0.45); },
    dash() { slide(600, 2600, 0.16, 0.15); for (let i = 0; i < 4; i++) noise(now() + 0.1 + i * 0.055, 0.04, 0.2, 620 + (i % 2) * 260, 1.2); },
    crewCalm() { H('mari', 76, 0, 0.4, 0.5); H('mari', 72, 0.12, 0.6, 0.5); },
    /* 網店升級（online.js）。跟寄出的收銀聲同時，所以晚一點才開始 */
    webUp() { Music.duck(0.3, 1.3); run('mari', [72, 76, 79, 84], 0.08, 0.6, 0.9, 0.3); run('box', [84, 88, 91, 96], 0.08, 1.2, 0.8, 0.34); strum([60, 64, 67, 72, 76], 0.66, 1.3, 1.1); H('tamb', 1, 0.66, 0, 1.3); },
    /* ---- 小偷（alarm.js）。偷東西的時候配樂會自己換成 sneak ---- */
    thief() { Music.duck(0.2, 1.3); noise(now(), 0.1, 0.24, 2400, 0.8); run('pizz', [57, 60, 64, 63], 0.17, 0.2, 1.15, 0.04); noise(now() + 0.4, 0.12, 0.2, 2900, 0.8); H('pizz', 51, 0.8, 0.5, 1.3); H('clar', 63, 0.8, 0.14, 0.7); H('clar', 69, 0.98, 0.4, 0.8); },
    thiefRun() { Music.duck(0.4, 0.8); for (let i = 0; i < 9; i++) noise(now() + i * 0.07, 0.045, 0.36, 640 + (i % 2) * 280, 1.3); run('pizz', [64, 65, 67, 68, 70, 71, 73, 75], 0.07, 0.14, 1.05); H('clar', 79, 0.58, 0.09, 0.95); H('clar', 79, 0.72, 0.26, 1); },
    thiefGot() { Music.duck(0.15, 1.5); slide(800, 2600, 0.12, 0.22); tone(170, now() + 0.12, 0.2, 0.65, 'sine', undefined, 50); noise(now() + 0.12, 0.08, 0.5, 800, 0.8); H('wood', 0.6, 0.12, 0, 1); strum([60, 64, 67, 72, 76], 0.28, 1.2, 1.1); run('mari', [72, 76, 79, 84], 0.065, 0.7, 0.95, 0.28); run('box', [88, 91, 96, 100], 0.065, 1.3, 0.85, 0.34); [0.28, 0.54, 0.67].forEach(t => H('clap', 1, t, 0, 0.8)); H('tamb', 1, 0.28, 0, 1.4); setTimeout(() => Snd.play('bark2', 0.55, 1.08), 760); },
    thiefGone() { Music.duck(0.2, 1.7); for (let i = 0; i < 7; i++) noise(now() + i * 0.075, 0.045, 0.34 - i * 0.042, 600 + (i % 2) * 260, 1.3); [[67, 0.5, 0.17], [66, 0.7, 0.17], [65, 0.9, 0.17], [64, 1.1, 0.6]].forEach(([m, t, d]) => H('clar', m, t, d, 0.95)); H('pizz', 52, 1.1, 0.5, 1.1); setTimeout(() => Snd.play('whine', 0.24, 1.3), 1500); },
    /* ---- 停電（alarm.js）。配樂一起斷掉，過一下換成 music.js 的 dark。switch 和 powerOn 會同時叫，所以 powerOn 晚一點才開始 ---- */
    powerOff() { Music.duck(0, 1.5); noise(now(), 0.05, 0.55, 700, 0.9); H('wood', 0.55, 0, 0, 1.2); tone(120, now() + 0.17, 0.14, 0.09, 'square'); noise(now() + 0.17, 0.05, 0.2, 4200, 1.4); tone(340, now() + 0.32, 1.1, 0.34, 'triangle', undefined, 40); tone(512, now() + 0.32, 0.8, 0.07, 'sawtooth', undefined, 58); tone(95, now() + 0.34, 0.2, 0.5, 'sine', undefined, 42); H('pizz', 56, 1.12, 0.3, 1); H('pizz', 51, 1.3, 0.5, 1.1); },
    switch() { noise(now(), 0.03, 0.36, 1900, 1.4); H('wood', 0.95, 0, 0, 0.8); tone(130, now() + 0.09, 0.17, 0.7, 'sine', undefined, 46); noise(now() + 0.09, 0.07, 0.6, 850, 0.9); H('wood', 0.52, 0.09, 0, 1.5); noise(now() + 0.13, 0.05, 0.16, 5200, 1.5); },
    powerOn() { Music.duck(0, 0.95); tone(58, now() + 0.2, 0.75, 0.24, 'triangle', undefined, 232); [0, 1, 2, 3].forEach(i => { const t = 0.28 + i * 0.13; noise(now() + t, 0.03, 0.24, 3600 + i * 400, 1.4); H('wood', 1.4 + i * 0.08, t, 0, 0.45); H('mari', [60, 64, 67, 72][i], t, 0.8, 0.85); H('box', [84, 88, 91, 96][i], t + 0.02, 1.5, 0.85); }); strum([60, 64, 67, 72, 76], 0.84, 1.3, 1); H('tamb', 1, 0.84, 0, 1.1); },
    /* ---- 擴店、請人、排行榜 ---- */
    build() { [0, 0.2, 0.4].forEach((t, i) => { H('wood', 0.55 + i * 0.05, t, 0, 1.6); noise(now() + t, 0.06, 0.6, 1200, 0.9); tone(140, now() + t, 0.09, 0.4, 'sine', undefined, 70); }); strum([60, 64, 67, 72, 76], 0.68); run('box', [84, 88, 91, 96], 0.07, 1.4, 1, 0.72); },
    hire() { Snd.bell(); strum(F, 0.32); strum(C, 0.55, 1.2); },
    rankUp() { Music.duck(0.3, 1.2); for (let i = 0; i < 8; i++) H('snare', 1.1, i * 0.05, 0, 0.18 + i * 0.05); [[67, 0.42], [72, 0.56], [76, 0.7], [79, 0.84]].forEach(([m, t]) => { H('clar', m, t, t > 0.8 ? 0.6 : 0.12, 1); H('mari', m + 12, t, 0.8, 0.9); }); strum(C, 0.84, 1.4, 1.2); H('kick', 1, 0.84, 0, 0.9); H('tamb', 1, 0.84, 0, 1.6); }
  });

  /* ---- 客人說話：不是真的字，是照動物大小發出來的小小聲「嘰哩咕嚕」 ---- */
  const VOICE = { sheep: [1, 1.12], grey: [1, 0.92], fox: [1, 0.8], white: [2, 1.1], mouse: [2, 1.22], panda: [0, 1.25], bear: [0, 1.02], tora: [0, 0.78], cat3: [1, 1], rab3: [2, 0.9], bear3: [0, 1.06] }, BASE = [[128, 0.86], [330, 1.12], [500, 1.36]], AIUEO = [[800, 1250, 2700], [320, 2300, 3000], [350, 1200, 2400], [500, 1900, 2600], [500, 900, 2500]], R = 32000, syl = {};
  function voice(z, a) {
    const id = z + '-' + a; if (syl[id]) return syl[id]; const [f0, k] = BASE[z], n = R * 0.15 | 0, o = new Float32Array(n), F = AIUEO[a], y = [[0, 0], [0, 0], [0, 0]]; let p = 0, lp = 0, pk = 0;
    for (let i = 0; i < n; i++) { const t = i / R; p = (p + f0 * (1.05 - 0.55 * t + 0.03 * Math.sin(t * 90)) / R) % 1; lp += 0.35 * ((p < 0.45 ? Math.sin(p / 0.45 * Math.PI) : 0) - 0.28 + (Math.random() - 0.5) * 0.05 - lp); let s = 0; const op = Math.min(1, 0.45 + t / 0.035 * 0.55); for (let j = 0; j < 3; j++) { const f = Math.min(9000, F[j] * k * (j < 2 ? op : 1)), w = 2 * Math.PI * f / R, r = Math.exp(-Math.PI * [110, 160, 240][j] / R), q = y[j], v = lp * (1 - r) * [6, 4, 2.2][j] + 2 * r * Math.cos(w) * q[0] - r * r * q[1]; q[1] = q[0]; q[0] = v; s += v; } o[i] = s * Math.min(1, t / 0.008) * Math.pow(Math.max(0, 1 - i / n), 0.7); }
    for (const x of o) pk = Math.max(pk, Math.abs(x)); for (let i = 0; i < n; i++) o[i] *= 0.9 / pk; const b = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: R }); b.copyToChannel(o, 0); return syl[id] = b;
  }
  let hush = 0;
  function talk(c, t) {
    const { ctx, sfx } = Snd.kit; if (!ctx || !c || c.lu || !t || ctx.currentTime < hush) return; const [z, r0] = VOICE[(LOOKS[c.ci] || (typeof CREW !== 'undefined' && CREW[c.k]) || {}).id] || [1, 1], kid = c.role === 'kid' ? 1.4 : 1, w = t.replace(/[^\p{L}\p{N}]/gu, ''), n = Math.max(2, Math.min(9, w.length)), loud = /[！!]/.test(t), ask = /[？?]\s*$/.test(t), gap = (z ? 0.082 : 0.1) * (loud ? 0.88 : 1); hush = ctx.currentTime + 0.3;
    for (let i = 0; i < n; i++) { const h = w.charCodeAt(i % w.length) || 7, at = ctx.currentTime + 0.02 + i * gap, k = i / (n - 1), r = r0 * kid * (1 + ((h % 7) - 3) * 0.022) * (ask ? 1 + 0.22 * k * k : 1.05 - 0.12 * k) * (loud ? 1.08 : 1), s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = voice(z, h % 5); s.playbackRate.value = r; g.gain.value = (loud ? 0.26 : 0.17) * (z ? 1 : 1.9) * (i === n - 1 ? 0.85 : 1); s.connect(g); g.connect(sfx); s.start(at); }
  }
  put({ talk });

  /* ---- 休息選單裡的兩個音量按鈕 ---- */
  const NAME = { sndm: ['m', '配樂'], snds: ['s', '音效'] }, show = () => { for (const id in NAME) { const e = document.getElementById(id), [k, n] = NAME[id]; if (e) e.textContent = `${n}：${['關', '小聲', '大聲'][Snd.level(k)]}`; } }; Snd.show = show;
  for (const id in NAME) { const e = document.getElementById(id); if (e) e.addEventListener('click', () => { Snd.cycle(NAME[id][0]); hud(); Snd.pop(); }); }

  /* ---- 環境聲：下雨、晚上的蟲、早上的鳥 ---- */
  let amb = null, bird = 0; const loops = {};
  function loop(k) {
    if (loops[k]) return loops[k]; const d = k === 'rain' ? 5 : 4.2, n = R * d | 0, f = R * 0.5 | 0, o = new Float32Array(n + f);
    if (k === 'rain') { let a = 0, b = 0; for (let i = 0; i < o.length; i++) { const x = Math.random() * 2 - 1; a += 0.32 * (x - a); b += 0.035 * (a - b); o[i] = (a - b) * 0.32; } for (let i = 0; i < n; i++) o[i] *= i < f ? i / f : 1; for (let i = 0; i < f; i++) o[i] += o[n + i] * (1 - i / f); for (let j = 0; j < 240; j++) { const s = Math.random() * n | 0, w = 2 * Math.PI * (1100 + Math.random() * 2600) / R, v = 0.05 + Math.random() * 0.14, l = 260 + Math.random() * 500 | 0; for (let i = 0; i < l; i++) o[(s + i) % n] += Math.sin(i * w * (1 + i / l * 0.15)) * v * Math.pow(1 - i / l, 2); } }
    else for (const [at, w, v] of [[0.2, 4350, 1], [1.25, 4350, 0.9], [2.3, 4350, 1], [3.3, 4350, 0.8], [0.9, 3720, 0.4], [2.75, 3720, 0.45]]) for (let i = 0; i < R * 0.5; i++) { const t = i / R; o[(at * R | 0) + i] += Math.sin(2 * Math.PI * w * t) * Math.pow(Math.max(0, Math.sin(2 * Math.PI * 17 * t)), 2) * Math.sin(t / 0.5 * Math.PI) * v * 0.3; }
    const b = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: R }); b.copyToChannel(o.subarray(0, n), 0); return loops[k] = b;
  }
  Snd.air = () => {
    const { ctx, sfx } = Snd.kit; if (!ctx || typeof S === 'undefined') return; const out = ['title', 'end', 'cert'].includes(S.st), rain = S.ev === 'rain' && !S.vent && !S.ngt && !out && /* 晚上的 S.ev 是明天的天氣 */ !['load', 'day', 'calm', 'mail', 'pack'].includes(S.st), want = { rain: rain ? 0.34 : 0, bug: out ? 0.05 : S.ngt ? 0.022 : 0 };
    if (!amb || amb.ctx !== ctx) amb = { ctx }; for (const k in want) { let a = amb[k]; if (!a) { if (!want[k]) continue; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = loop(k); s.loop = true; g.gain.value = 0; s.connect(g); g.connect(sfx); s.start(); a = amb[k] = { g, v: 0, s }; } if (a.v !== want[k]) { a.v = want[k]; a.g.gain.cancelScheduledValues(ctx.currentTime); a.g.gain.setTargetAtTime(a.v, ctx.currentTime, 0.6); a.end = a.v ? 0 : ctx.currentTime + 4; } if (a.end && ctx.currentTime > a.end) { a.s.stop(); delete amb[k]; } }
    if (S.st === 'prep' && !S.ngt && !rain && ctx.currentTime > bird) { if (bird) { const f = 2500 + Math.random() * 900, n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) tone(f * (1 + (i % 2) * 0.12), ctx.currentTime + i * 0.13, 0.09, 0.03, 'sine', undefined, f * 1.35); } bird = ctx.currentTime + 2.5 + Math.random() * 5; }
  };

  /* ---- 快轉（pace.js）：店裡走 3 倍快，一樣的聲音會擠在一起。太密的跳過，其他照常；平常不受影響。數字是最少隔幾秒 ---- */
  const GAP = { order: 1.2, dash: 1, crewCalm: 1, step: 0.22, bell: 1.1, slide: 1.1, pop: 0.3, paper: 0.45, beep: 0.22, drawer: 0.9, give: 0.9, shine: 0.7, mop: 0.35, sweep: 0.35, light: 1, heart: 1.2, combo: 0.6, talk: 1.1 }, last = {}, fast = () => typeof ffRun !== 'undefined' && ffRun;
  for (const k in GAP) { const f = Snd[k]; if (f) Snd[k] = (...a) => { const x = Snd.kit.ctx; if (x) { if (fast() && x.currentTime - (last[k] ?? -9) < GAP[k]) return; last[k] = x.currentTime; } return f(...a); }; }

  /* ---- 打烊後（打烊單、評價、信、貼紙包、晚上到睡覺）點任何選項，都跟點開客人一樣是翻開小卡片，不用營業時的 pop 和 paper。
     同一下會叫兩次的只響一次 ---- */
  let leaf = 0; const late = () => typeof S !== 'undefined' && (S.ngt || ['day', 'rv', 'mail', 'pack', 'cert'].includes(S.st));
  for (const k of ['pop', 'paper']) { const f = Snd[k]; Snd[k] = (...a) => { const x = Snd.kit.ctx; if (!x || !late()) return f(...a); const t = x.currentTime; if (t >= leaf && t - leaf < 0.1) return; leaf = t; Snd.panel(); }; }
})();
