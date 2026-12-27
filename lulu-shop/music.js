/* 配樂。樂器（烏克麗麗、木琴、音樂盒、口哨…）是載入時用程式算出來的短聲音，沒有音檔；
   再照下面的譜（SONGS）一個音一個音排進時間裡。

   換曲：scene() 看遊戲現在的狀態決定要放哪一首，在小節線上接過去。
   改旋律：譜的一格是半拍，- 是延長，. 是休止，| 分小節。和弦一格一小節，用逗號就是半小節換一次。
   試聽：window.Music.force('rain') 固定放某一首，force(null) 還給遊戲決定。 */
const Music = (() => {
  const R = 32000, TAU_ = Math.PI * 2, f0 = m => 440 * Math.pow(2, (m - 69) / 12);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, nz = () => rnd() * 2 - 1;

  /* ---- 做聲音的零件 ---- */
  const buf = d => new Float32Array(R * d | 0);
  const norm = (o, v = 0.9) => { let p = 0; for (const x of o) p = Math.max(p, Math.abs(x)); if (p) for (let i = 0; i < o.length; i++) o[i] *= v / p; return o; };
  /* 開頭那一下調成一樣大聲，每個音高才會平均 */
  const level = (o, v = 0.24) => { const n = Math.min(o.length, R * 0.14 | 0); let e = 0, p = 0; for (let i = 0; i < n; i++) e += o[i] * o[i]; for (const x of o) p = Math.max(p, Math.abs(x)); const g = Math.min(v / Math.sqrt(e / n || 1), 0.98 / (p || 1)); for (let i = 0; i < o.length; i++) o[i] *= g; return o; };
  const tail = (o, d = 0.03) => { const n = Math.min(o.length, R * d | 0); for (let i = 0; i < n; i++) o[o.length - 1 - i] *= i / n; return o; };
  const low = (o, f, k = 1) => { const a = 1 - Math.exp(-TAU_ * f / R); while (k--) { let y = 0; for (let i = 0; i < o.length; i++) o[i] = y += a * (o[i] - y); } return o; };
  const high = (o, f) => { const a = 1 - Math.exp(-TAU_ * f / R); let y = 0; for (let i = 0; i < o.length; i++) { y += a * (o[i] - y); o[i] -= y; } return o; };
  /* 共鳴：把某個頻率附近加強，像琴身 */
  const reson = (o, f, q, g) => { const w = TAU_ * f / R, r = Math.exp(-w / 2 / q), a1 = 2 * r * Math.cos(w), a2 = -r * r, k = (1 - r) * g; let y1 = 0, y2 = 0; for (let i = 0; i < o.length; i++) { const y = o[i] * k + a1 * y1 + a2 * y2; y2 = y1; y1 = y; o[i] += y; } return o; };
  /* 撥弦：一小段雜音在弦上來回跑，每跑一趟就悶一點 */
  function pluck(f, d, { t60 = 1.6, s = 0.4, br = 5000, pos = 0.17 }) {
    const P = R / f, N = Math.floor(P - s - 0.1), fr = P - s - N, a = (1 - fr) / (1 + fr), g = Math.pow(0.001, 1 / (f * t60)), o = buf(d), e = new Float32Array(N);
    for (let i = 0; i < N; i++) e[i] = nz(); low(e, br); const q = Math.max(1, N * pos | 0), D = new Float32Array(N); let m = 0; for (let i = 0; i < N; i++) m += D[i] = e[i] - e[(i + N - q) % N]; m /= N; for (let i = 0; i < N; i++) D[i] -= m;
    let i = 0, l = 0, px = 0, py = 0; for (let k = 0; k < o.length; k++) { const x = D[i], v = (1 - s) * x + s * l, y = a * v + px - a * py; l = x; px = v; py = y; D[i] = y * g; o[k] = x; if (++i === N) i = 0; } return o;
  }
  /* 敲擊：幾個會各自消失的泛音疊起來。modes：[倍率, 大小, 多久消失] */
  function modal(f, d, modes, click = 0, cf = 3000) {
    const o = buf(d); for (const [r, amp, t] of modes) { const w = TAU_ * f * r / R; if (w > 2.7) continue; const g = Math.pow(0.001, 1 / (R * t)), c1 = 2 * g * Math.cos(w), c2 = -g * g; let y1 = 0, y2 = -amp * Math.sin(w) / g; for (let i = 0; i < o.length; i++) { const y = c1 * y1 + c2 * y2; y2 = y1; y1 = y; o[i] += y; } }
    if (click) { const e = buf(0.02); for (let i = 0; i < e.length; i++) e[i] = nz() * Math.pow(1 - i / e.length, 3); low(e, cf); for (let i = 0; i < e.length; i++) o[i] += e[i] * click; } return o;
  }
  /* 吹奏：泛音固定，加抖音和開頭的滑音。h：各泛音大小 */
  function blow(f, d, h, { vib = 0.006, vr = 5.4, att = 0.03, scoop = 0, air = 0 }) {
    const o = buf(d), n = air ? low(high(buf(d).map(nz), f * 0.7), f * 1.6) : null; let p = 0; for (let i = 0; i < o.length; i++) { const t = i / R, v = Math.min(1, t / 0.45); p += TAU_ * f * (1 + vib * v * Math.sin(TAU_ * vr * t) - scoop * Math.exp(-t * 34)) / R; let y = 0; for (let k = 0; k < h.length; k++) if (h[k] && f * (k + 1) < R * 0.45) y += h[k] * Math.sin(p * (k + 1)); o[i] = (y + (n ? n[i] * air : 0)) * Math.min(1, t / att); } return o;
  }
  const hit = (d, p, f) => { const o = buf(d); for (let i = 0; i < o.length; i++) o[i] = nz() * Math.pow(1 - i / o.length, p); return f ? f(o) : o; };
  const sweep = (d, a, b, k, dec) => { const o = buf(d); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / R; p += TAU_ * (b + (a - b) * Math.exp(-t * k)) / R; o[i] = Math.sin(p) * Math.exp(-t * dec); } return o; };

  /* ---- 樂器。r：音域，st：每幾個半音算一個，v：音量，p：左右，w：殘響，rel：放開後多久消失 ---- */
  const INS = {
    uke: { r: [60, 84], st: 3, v: 0.17, p: -0.25, w: 0.18, rel: 0.09, mk: f => tail(reson(reson(pluck(f, 1.5, { t60: 2.2, s: 0.34, br: 4200, pos: 0.22 }), 390, 2.2, 0.8), 780, 3, 0.5), 0.2) },
    bass: { r: [33, 57], st: 4, v: 0.62, p: 0, w: 0.03, rel: 0.09, mk: f => { const o = low(pluck(f, 1.6, { t60: 1.8, s: 0.5, br: 900, pos: 0.3 }), 900), b = modal(f, 1.6, [[1, 1, 1.5], [2, 0.3, 0.8]]); norm(o, 0.5); return tail(o.map((x, i) => x + b[i] * 0.7), 0.2); } },
    mari: { r: [55, 91], st: 4, v: 0.34, p: 0.28, w: 0.22, rel: 0.4, mk: f => tail(modal(f, 1.4, [[1, 1, 1.35], [3.93, 0.28, 0.3], [9.3, 0.07, 0.09]], 0.12, 1800), 0.2) },
    box: { r: [67, 99], st: 4, v: 0.2, p: 0.18, w: 0.4, rel: 0.9, mk: f => modal(f, 2.0, [[1, 1, 2.2], [2.01, 0.16, 1.2], [5.42, 0.2, 0.5], [8.9, 0.06, 0.2]], 0.07, 6000) },
    piano: { r: [38, 88], st: 5, v: 0.36, p: -0.08, w: 0.26, rel: 0.22, mk: f => { const h = []; for (let k = 1; k < 11; k++) { const r = k * Math.sqrt(1 + 0.0004 * k * k), a = Math.pow(k, -1.25) * Math.exp(-k * f / 5200) * (k === 7 ? 0.3 : 1), t = 3.2 / (1 + k * 0.45) * Math.pow(220 / f, 0.35); h.push([r, a, t], [r * 1.0011, a * 0.6, t * 1.5]); } return tail(modal(f, 2.2, h, 0.22, 700), 0.3); } },
    ep: { r: [56, 72], st: 4, v: 0.26, p: -0.15, w: 0.24, rel: 0.2, mk: f => { const o = buf(2.4); for (let i = 0; i < o.length; i++) { const t = i / R, w = TAU_ * f * t; o[i] = (Math.sin(w + 1.1 * Math.exp(-t * 3.4) * Math.sin(w)) * Math.exp(-t * 1.5) + 0.1 * Math.sin(w * 9) * Math.exp(-t * 16)) * (1 + 0.16 * Math.sin(TAU_ * 4.6 * t)) * Math.min(1, t / 0.004); } return tail(o, 0.3); } },
    whis: { r: [75, 91], st: 4, v: 0.21, p: 0.06, w: 0.42, rel: 0.07, sus: 1, mk: f => blow(f, 2.2, [1, 0.05, 0.02], { vib: 0.009, vr: 5.6, att: 0.035, scoop: 0.045, air: 1.1 }) },
    clar: { r: [63, 87], st: 4, v: 0.25, p: 0.2, w: 0.24, rel: 0.05, sus: 1, mk: f => low(blow(f, 1.6, [1, 0.05, 0.5, 0.06, 0.3, 0.05, 0.16, 0.03, 0.08], { vib: 0.004, att: 0.018, scoop: 0.02, air: 0.12 }), 3800) },
    pad: { r: [60, 72], st: 4, v: 0.055, p: 0, w: 0.5, rel: 0.5, sus: 1, mk: f => { const o = buf(3.4), ph = [0.1, 0.4, 0.7]; for (let i = 0; i < o.length; i++) { let y = 0; for (let k = 0; k < 3; k++) { ph[k] = (ph[k] + f * (1 + (k - 1) * 0.0045) / R) % 1; y += ph[k] * 2 - 1; } o[i] = y * Math.min(1, i / R / 0.35); } return tail(low(o, 1100, 2), 0.4); } },
    pizz: { r: [45, 81], st: 4, v: 0.3, p: -0.2, w: 0.24, rel: 0.12, mk: f => tail(reson(reson(pluck(f, 0.6, { t60: 0.6, s: 0.45, br: 2600, pos: 0.3 }), 280, 2, 1), 520, 3, 0.7), 0.1) },
    gtr: { r: [40, 52], st: 3, v: 0.25, p: -0.2, w: 0.1, rel: 0.05, mk: f => { const a = pluck(f, 1.6, { t60: 3, br: 6000 }), b = pluck(f * 1.4983, 1.6, { t60: 3, br: 6000 }), c = pluck(f * 2, 1.6, { t60: 3, br: 6000 }), o = a.map((x, i) => x + b[i] + c[i] * 0.7); norm(o, 1); return tail(high(low(o.map(x => Math.tanh(x * 9)), 3000, 2), 90), 0.2); } },
    lead: { r: [59, 88], st: 4, v: 0.21, p: 0.15, w: 0.28, rel: 0.06, sus: 1, mk: f => low(blow(f, 1.6, [1, 0.5, 0.42, 0.3, 0.24, 0.17, 0.14, 0.1, 0.08], { vib: 0.007, att: 0.012, scoop: 0.03 }), 4200) },
    kick: { one: 1, v: 0.6, p: 0, w: 0, mk: () => sweep(0.28, 150, 48, 30, 14) },
    brush: { one: 1, v: 0.2, p: 0.1, w: 0.16, mk: () => hit(0.2, 2.4, o => high(low(o, 6500), 900)) },
    snare: { one: 1, v: 0.36, p: 0.05, w: 0.14, mk: () => { const a = hit(0.22, 3, o => high(low(o, 7500), 700)), b = sweep(0.22, 260, 180, 40, 22); return a.map((x, i) => x + b[i] * 0.7); } },
    shake: { one: 1, v: 0.11, p: 0.35, w: 0.06, mk: () => { const o = hit(0.075, 1.6, o => high(o, 5200)); for (let i = 0; i < 500; i++) o[i] *= i / 500; return o; } },
    hat: { one: 1, v: 0.12, p: -0.3, w: 0.04, mk: () => hit(0.05, 3, o => high(o, 7000)) },
    clap: { one: 1, v: 0.3, p: 0, w: 0.22, mk: () => { const o = buf(0.2); [0, 0.011, 0.023].forEach((t, k) => { const h = hit(k === 2 ? 0.16 : 0.012, 2.6); for (let i = 0; i < h.length; i++) o[i + (t * R | 0)] += h[i]; }); return low(high(o, 900), 3600); } },
    snap: { one: 1, v: 0.26, p: 0.3, w: 0.3, mk: () => { const a = hit(0.09, 6, o => high(low(o, 5200), 1500)), b = modal(1900, 0.09, [[1, 1, 0.045]]); return a.map((x, i) => x + b[i] * 0.4); } },
    wood: { one: 1, v: 0.22, p: 0.4, w: 0.18, mk: () => modal(880, 0.16, [[1, 1, 0.1], [2.6, 0.4, 0.05]], 0.2, 4000) },
    tamb: { one: 1, v: 0.13, p: 0.3, w: 0.1, mk: () => { const a = hit(0.16, 2.2, o => high(o, 6000)), b = modal(6900, 0.16, [[1, 1, 0.12], [1.21, 0.8, 0.1], [1.43, 0.7, 0.09]]); return a.map((x, i) => x * 0.8 + b[i] * 0.3); } }
  };
  const bank = {}, todo = []; for (const k in INS) { const q = INS[k]; bank[k] = {}; if (k === 'gtr' || k === 'lead') continue; /* 只有「我要發洩」用到，到時候再算 */ if (q.one) todo.push([k, 0]); else for (let m = q.r[0]; m <= q.r[1]; m += q.st) todo.push([k, m]); }
  const wrap = o => { const b = new AudioBuffer({ length: o.length, numberOfChannels: 1, sampleRate: R }); b.copyToChannel(o, 0); return b; };
  function make(k, m) { if (!bank[k][m]) bank[k][m] = wrap(m ? level(INS[k].mk(f0(m))) : norm(INS[k].mk())); return bank[k][m]; }
  /* 趁空檔一個一個算，不要卡住畫面 */
  function warm() { const t = performance.now(); while (todo.length && performance.now() - t < 6) make(...todo.shift()); if (todo.length) setTimeout(warm, 12); }
  if (window.AudioBuffer) setTimeout(warm, 60);

  /* ---- 接到喇叭 ---- */
  let c = null, bus = {}, mute = null, tone = null, next = 0;
  let hall = null; function room(sr) { if (hall && hall.sampleRate === sr) return hall; const n = sr * 1.3 | 0; hall = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: sr }); for (let ch = 0; ch < 2; ch++) { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = nz() * Math.pow(1 - i / n, 3.2) * Math.min(1, i / 300); hall.copyToChannel(low(o, 3800), ch); } return hall; }
  function attach(ctx, out, dry) {
    c = ctx; bus = {}; tone = c.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 18000; tone.Q.value = 0.3; mute = c.createGain(); mute.connect(tone); tone.connect(out);
    const cv = c.createConvolver(), ir = room(c.sampleRate); cv.buffer = ir;
    const back = c.createGain(); back.gain.value = 0.7; cv.connect(back); back.connect(mute); const cd = c.createConvolver(); cd.buffer = ir; const bd = c.createGain(); bd.gain.value = 0.7; cd.connect(bd); bd.connect(dry);
    /* 每種樂器兩條線：m 走配樂音量，s 走音效音量（音效也會借樂器來用） */
    for (const k in INS) { const q = INS[k]; bus[k] = {}; for (const [w, dst, rv] of [['m', mute, cv], ['s', dry, cd]]) { const g = c.createGain(); g.gain.value = q.v; let e = g; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = q.p; g.connect(p); e = p; } e.connect(dst); if (q.w) { const s = c.createGain(); s.gain.value = q.w; e.connect(s); s.connect(rv); } bus[k][w] = g; } } next = c.currentTime + 0.12;
  }
  /* 放一個音：樂器、音高、時間、長度（秒）、大小 */
  let vol = 1;
  function note(k, m, t, d, v = 1, w = 'm') {
    if (!c || !bus[k]) return; if (w === 'm') v *= vol; const q = INS[k]; let r = 1, s = 0; if (!q.one) { s = q.r[0] + Math.round((m - q.r[0]) / q.st) * q.st; s = Math.max(q.r[0], Math.min(q.r[0] + Math.floor((q.r[1] - q.r[0]) / q.st) * q.st, s)); r = Math.pow(2, (m - s) / 12); } else r = m || 1;
    const b = make(k, s), o = c.createBufferSource(), g = c.createGain(), L = b.duration / r; o.buffer = b; o.playbackRate.value = r; g.gain.setValueAtTime(v, t); const e = q.one ? L : Math.min(L, d); if (e < L) { g.gain.setValueAtTime(v, t + e); g.gain.setTargetAtTime(0, t + e, q.rel / 3); } o.connect(g); g.connect(bus[k][w]); o.start(t); o.stop(t + (e < L ? Math.min(L, e + q.rel * 2) : L));
  }

  /* ---- 和弦：根音、烏克麗麗按法（G C E A 四條弦）---- */
  const CH = { C: [48, [67, 60, 64, 72]], Cmaj7: [48, [67, 60, 64, 71]], C6: [48, [67, 60, 64, 69]], C7: [48, [67, 60, 64, 70]], E7: [40, [68, 62, 64, 71]], Am7: [45, [67, 60, 64, 69]], Am: [45, [69, 60, 64, 72]], F: [41, [69, 60, 65, 69]], Fmaj7: [41, [69, 64, 65, 72]], Fm6: [41, [68, 62, 65, 72]], Dm7: [50, [69, 62, 65, 72]], Dm: [50, [69, 62, 65, 69]], G7: [43, [67, 62, 65, 71]], Em7: [40, [67, 62, 64, 71]], Em: [40, [67, 64, 67, 71]], A7: [45, [67, 61, 64, 69]], D7: [50, [69, 62, 66, 72]], D: [50, [69, 62, 66, 69]], B7: [47, [69, 63, 66, 71]], F7: [41, [69, 63, 65, 69]], Gm7: [43, [67, 62, 65, 70]], C11: [48, [67, 62, 65, 70]], Bbmaj7: [46, [70, 62, 65, 69]], Bbm6: [46, [67, 61, 65, 70]] };
  const NN = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, midi = s => { const q = /^([A-G])([#b]?)(\d)$/.exec(s); if (!q) throw new Error('看不懂的音：' + s); return 12 * (+q[3] + 1) + NN[q[1].toLowerCase()] + (q[2] === '#' ? 1 : q[2] === 'b' ? -1 : 0); };
  function score(txt, n) { const bars = txt.trim().split('|').map(s => s.trim().split(/\s+/)), a = []; bars.forEach((b, i) => { if (b.length !== n) throw new Error(`第 ${i + 1} 小節有 ${b.length} 格，要 ${n} 格：${b.join(' ')}`); a.push(...b); }); return a.map((s, i) => { if (s === '-' || s === '.') return null; let d = 1; while (a[i + d] === '-') d++; return [midi(s), d]; }); }
  const chords = txt => txt.trim().split('|').map(s => s.trim().split(',').map(n => { if (!CH[n]) throw new Error('沒有這個和弦：' + n); return CH[n]; }));
  /* 旋律底下配一個和弦裡的音 */
  const under = (m, ch) => { let b = 0; for (const x of ch[1]) for (let y = x - 24; y < m - 2; y += 12) b = Math.max(b, y); return b || m - 12; };
  const inv = (ch, lo) => [...new Set(ch[1].map(x => { while (x < lo) x += 12; while (x >= lo + 12) x -= 12; return x; }))].sort((a, b) => a - b);

  /* ---- 伴奏的手法。x：這一格的資料（t 時間、s 一格幾秒、i 小節裡第幾格、ch 和弦、bar 第幾小節、pass 第幾遍）---- */
  const hum = v => v * (0.9 + Math.random() * 0.2), jit = () => Math.random() * 0.008;
  const strum = (x, up, v, d = 1.6) => { const a = up ? x.ch[1].slice().reverse().slice(0, 3) : x.ch[1]; a.forEach((m, k) => note('uke', m, x.t + k * 0.013 + jit(), x.s * d, hum(v) * (up ? 0.8 : 1))); };
  const bass = (x, m, d, v = 1) => note('bass', m < 36 ? m + 12 : m, x.t + jit() / 2, x.s * d, hum(v));
  const drum = (x, k, v = 1, r = 1) => note(k, r, x.t + jit() / 2, 0, hum(v));
  const fifth = ch => ch[0] + 7 > 52 ? ch[0] - 5 : ch[0] + 7;
  const mel = (x, k, { o = 0, v = 1, h = 0, l = 1 } = {}) => { if (!x.m) return; const d = x.s * x.m[1] * l; note(k, x.m[0] + o, x.t + jit(), d, hum(v)); if (h) note(k, under(x.m[0], x.ch) + o, x.t + jit(), d, hum(v) * h); };

  const TH = 'C | E7 | Am7 | C7 | F | Fm6 | C,A7 | Dm7,G7 | C | E7 | Am7 | C7 | F | Fm6 | Dm7,G7 | C6 | Fmaj7 | G7 | Em7 | A7 | Dm7 | Fm6 | C | G7 | C | E7 | Am7 | C7 | F | Fm6 | Dm7,G7 | C6';
  const A1 = 'G4 G4 . E4 E4 . C5 - | B4 - . G#4 B4 - - . | A4 A4 . E4 E4 . C5 - | Bb4 - . G4 Bb4 - - . | A4 - C5 - F5 - E5 D5 | D5 - C5 - Ab4 - - .', A2 = 'E4 G4 C5 - E5 - C#5 - | D5 - - A4 B4 - G4 .', A3 = 'D5 F5 . E5 D5 . B4 - | C5 - - - . . . .';
  const SONGS = {
    /* 標題、打烊：晚上點燈的圓舞曲，跟開店曲是同一個主題 */
    title: {
      bpm: 126, vol: 1.25, n: 6, ch: chords('C | E7 | Am7 | C7 | F | Fm6 | C | G7 | C | E7 | Am7 | C7 | F | Fm6 | G7 | C | Am7 | Em7 | Fmaj7 | C | Dm7 | G7 | Em7 | A7 | Dm7 | G7 | C | Am7 | D7 | D7 | G7 | G7'),
      mel: score(`G4 - G4 - E4 - | E4 - G#4 - B4 - | A4 - A4 - E4 - | Bb4 - - - G4 - | A4 - C5 - F5 - | D5 - C5 - Ab4 - | G4 - C5 - E5 - | D5 - - - . . |
        G5 - G5 - E5 - | E5 - D5 - B4 - | C5 - C5 - A4 - | Bb4 - C5 - E5 - | F5 - E5 - A4 - | Ab4 - C5 - D5 - | D5 - B4 - G4 - | C5 - - - . . |
        E5 - - D5 C5 - | B4 - - - G4 - | A4 - - B4 C5 - | G4 - - - . . | F4 - A4 - D5 - | F5 - E5 - D5 - | G5 - - E5 D5 - | C#5 - - - . . |
        D5 - - E5 F5 - | D5 - - - B4 - | E5 - - D5 C5 - | A4 - - - . . | F#4 - A4 - C5 - | E5 - D5 - C5 - | B4 - - - D5 - | G4 - - - . .`, 6),
      play(x) { const full = x.id === 'finale', { i, bar, pass } = x, p = inv(x.ch, 60); if (i === 0) { bass(x, x.ch[0], 5, 0.8); if (full || bar > 15) x.ch[1].forEach(m => note('pad', m, x.t, x.s * 6, 0.8)); } if (i === 2 || i === 4) { if (full) strum(x, i === 4, 0.7, 1.4); else p.slice(0, 3).forEach(m => note('piano', m, x.t + jit(), x.s * 1.7, hum(0.3))); }
        if (bar < 16 && !(pass % 2)) { mel(x, 'box', { o: 12, l: 2 }); if (full) mel(x, 'whis', { o: 12, v: 0.8 }); } else { mel(x, 'piano', { o: 12, v: 0.72, h: 0.6, l: 1.5 }); if (full) mel(x, 'box', { o: 12, v: 0.7, l: 2 }); } if (full) { if (i === 0) drum(x, 'kick', 0.5); if (i === 2 || i === 4) drum(x, 'brush', 0.7); if (i % 2) drum(x, 'shake', 0.6); } }
    },
    /* 早上進貨：慢慢來，鋼琴分散和弦 */
    morning: {
      bpm: 88, vol: 1.35, n: 8, ch: chords('Fmaj7 | Em7 | Dm7 | Cmaj7 | Fmaj7 | Em7,A7 | Dm7,G7 | C | Fmaj7 | Em7 | Dm7 | Cmaj7 | Fmaj7 | Fm6 | C,A7 | Dm7,G7'),
      mel: score(`. . A4 C5 E5 - - - | . . G4 B4 D5 - - - | . . F4 A4 C5 - B4 A4 | G4 - - - . . G4 G4 | A4 - A4 C5 E5 - F5 E5 | D5 - B4 - C#5 - - - | D5 D5 . C5 B4 . A4 B4 | C5 - - - - - . . |
        . . C5 E5 A5 - G5 - | G5 - - E5 D5 - - - | . . A4 C5 F5 - E5 D5 | E5 - - - . . G4 G4 | A4 - C5 - E5 - C5 - | D5 - C5 - Ab4 - - - | G4 - C5 E5 D5 - C#5 - | D5 - - - B4 - - -`, 8),
      play(x) { const { i, bar, pass } = x, p = inv(x.ch, 55); if (i === 0) { note('piano', x.ch[0], x.t, x.s * 7, hum(0.55)); } note('piano', p[[0, 2, 1, 3, 2, 1, 3, 1][i] % p.length], x.t + jit(), x.s * 2.4, hum(i % 2 ? 0.2 : 0.27)); if (i === 4 && x.half) note('piano', x.ch[0], x.t, x.s * 4, hum(0.45));
        if (pass % 2) { mel(x, 'whis', { o: 12, v: 0.7 }); if (i === 0) strum(x, 0, 0.5, 4); } else mel(x, 'box', { o: 12, l: 2 }); if (bar > 7 && i % 4 === 2) drum(x, 'shake', 0.6); if (bar > 7 && i === 0) bass(x, x.ch[0], 6, 0.5); }
    },
    /* 開店：口哨加烏克麗麗。客人多或快打烊時（rush）加鈴鼓、變快一點 */
    open: {
      bpm: 106, sw: 0.17, n: 8, ch: chords(TH),
      mel: score(`${A1} | ${A2} | ${A1} | ${A3} | A4 - . C5 E5 - C5 - | B4 - . D5 F5 - D5 - | G5 - - E5 B4 - D5 - | C#5 - - . A4 B4 C#5 - | D5 D5 . A4 A4 . F5 - | F5 - . D5 Ab4 - C5 - | E5 - - D5 C5 - G4 - | A4 - B4 - D5 - - . | ${A1} | ${A3}`, 8),
      play(x) {
        const { i, bar, pass, rush } = x, B = bar >> 3, p = inv(x.ch, 67), solo = (pass * 4 + B) % 12;
        if (i === 0) bass(x, x.ch[0], 2.6); if (i === 4) bass(x, x.half ? x.ch[0] : fifth(x.ch), 2.2, 0.85); if (i === 7 && bar % 4 === 3) bass(x, x.nx[0] - 1, 0.9, 0.7);
        if (i === 0) strum(x, 0, 0.75, 1.5); if (i === 2) strum(x, 0, 1, 0.8); if (i === 3) strum(x, 1, 0.7); if (i === 5) strum(x, 1, 0.75); if (i === 6) strum(x, 0, 0.9, 0.8); if (i === 7) strum(x, 1, 0.65, 0.8);
        drum(x, 'shake', i % 2 ? 0.95 : 0.55); if (i === 0 || (i === 4 && rush)) drum(x, 'kick', 0.55); if (i === 2 || i === 6) drum(x, 'brush', 0.8); if (rush && i % 4 === 2) drum(x, 'tamb', 0.9);
        /* 主角輪流：口哨 → 木琴 → 口哨加木琴 → 鋼琴 */
        if (solo < 3 || solo === 11) mel(x, 'whis', { o: 12 }); else if (solo < 6) mel(x, 'mari', { o: 12, h: 0.55, l: 2 }); else if (solo < 9) { mel(x, 'whis', { o: 12, v: 0.85 }); mel(x, 'mari', { v: 0.6, l: 2 }); } else mel(x, 'piano', { o: 12, v: 0.8, h: 0.6, l: 1.3 });
        if ((solo < 3 || solo === 11) && (i === 1 || i === 3 || i === 6)) note('mari', p[(i + bar) % p.length], x.t + jit(), 0.5, hum(0.4)); if (B === 2 && i === 0) x.ch[1].slice(1, 3).forEach(m => note('pad', m, x.t, x.s * 7.5, 0.55)); if (B === 3 && i % 4 === 0) note('box', p[p.length - 1] + 12, x.t, 1.5, hum(0.45));
      }
    },
    /* 下雨天：電鋼琴、慢一點 */
    rain: {
      bpm: 78, vol: 1.3, sw: 0.2, n: 8, ch: chords('Am7 | Fmaj7 | Dm7 | E7 | Am7 | Fmaj7 | Dm7,G7 | Cmaj7 | Fmaj7 | G7 | Em7 | Am7 | Dm7 | E7 | Am7 | Am7'),
      mel: score(`E5 - - C5 A4 - - - | C5 - - A4 E4 - G4 - | F4 A4 C5 - E5 - D5 - | B4 - - - G#4 - - - | E5 - - C5 A4 - - - | A5 - - G5 E5 - C5 - | D5 - F5 - E5 D5 B4 - | C5 - - - - - . . |
        . A4 C5 E5 - - G5 - | . G4 B4 D5 - - F5 - | E5 - - D5 B4 - G4 - | A4 - - - . . A4 B4 | C5 - - A4 F4 - A4 - | G#4 - B4 - D5 - - - | C5 - B4 - A4 - - - | . . . . . . . .`, 8),
      play(x) {
        const { i, bar, pass } = x, p = inv(x.ch, 57); if (i === 0 || (i === 4 && x.half)) { p.forEach((m, k) => note('ep', m, x.t + k * 0.012, x.s * (x.half ? 3.6 : 5), hum(0.42))); bass(x, x.ch[0], 3, 0.85); } if (i === 5 && !x.half) p.slice(1).forEach(m => note('ep', m, x.t, x.s * 2.4, hum(0.28))); if (i === 6 && !x.half) bass(x, fifth(x.ch), 1.6, 0.6);
        if (i === 0 || i === 5) drum(x, 'kick', 0.5); if (i === 2 || i === 6) drum(x, 'brush', 0.75); drum(x, 'hat', i % 2 ? 0.3 : 0.5); mel(x, ['mari', 'piano', 'whis'][pass % 3], { o: pass % 3 ? 12 : 0, v: pass % 3 === 1 ? 0.62 : 0.8, l: pass % 3 === 2 ? 1 : 2.2 }); if (bar % 4 === 3 && i === 4) note('box', p[p.length - 1] + 24, x.t, 2, hum(0.4));
      }
    },
    /* 晚上休息：主題放慢、換到 F 調，沒有鼓。會待很久，所以旋律時有時無，不要膩 */
    night: {
      bpm: 66, vol: 1.15, n: 8, ch: chords('Fmaj7 | Dm7 | Bbmaj7 | Bbm6 | Am7 | Dm7 | Gm7 | C11,C7 | Fmaj7 | Dm7 | Bbmaj7 | Bbm6 | Am7,D7 | Gm7,C7 | Fmaj7 | Fmaj7 | Bbmaj7 | C7 | Am7 | Dm7 | Gm7 | C7 | Fmaj7 | F7 | Bbmaj7 | Bbm6 | Am7 | D7 | Gm7 | C11 | Fmaj7 | Fmaj7'),
      mel: score(`C5 C5 . A4 A4 - - - | F5 - - - E5 - C5 - | D5 - - - - - . . | Db5 - - - Bb4 - G4 - | C5 C5 . A4 A4 - - - | A4 - C5 - F5 - E5 - | D5 - - - - - Bb4 - | C5 - - - - - . . |
        C5 C5 . A4 A4 - - - | F5 - - - G5 - A5 - | F5 - - - D5 - - - | Db5 - - - F5 - - - | E5 - - - C5 - A4 - | Bb4 - D5 - E5 - D5 - | C5 - - - - - - - | . . . . . . . . |
        D5 - - - F5 - A5 - | G5 - - - E5 - - - | G5 - E5 - C5 - - - | F5 - - - - - . . | Bb4 - D5 - F5 - - - | E5 - - - D5 - C5 - | A4 - - - C5 - - - | Eb5 - - - - - . . |
        D5 - - - F5 - A5 - | G5 - - - F5 - Db5 - | C5 - - - E5 - - - | D5 - C5 - A4 - - - | Bb4 - - - A4 - G4 - | C5 - - - D5 - - - | C5 - - - - - - - | . . . . . . . .`, 8),
      play(x) {
        const { i, bar, pass } = x, B = bar >> 3, p = inv(x.ch, 57), k = pass % 3, u = x.ch[1]; if (i === 0 || (i === 4 && x.half)) { p.forEach((m, j) => note('ep', m, x.t + j * 0.03, x.s * (x.half ? 3.8 : 7.4), hum(0.44))); bass(x, x.ch[0], x.half ? 3.6 : 7, 0.75); }
        /* 烏克麗麗一根一根撥；每一遍換人唱，中間那遍前半只有伴奏 */
        if (k !== 1 || B > 1) note('uke', u[[1, 2, 0, 3, 2, 0, 3, 0][i]], x.t + jit(), x.s * 3, hum(i % 4 ? 0.55 : 0.72)); if (k === 0) mel(x, 'piano', { o: 0, v: 0.7, l: 1.5 }); if (k === 1 && B > 1) mel(x, 'mari', { o: 0, v: 0.62, l: 2.5 }); if (k === 2) mel(x, 'whis', { o: 12, v: 0.55 });
        if ((k === 1 && B < 2 && i === 4 && bar % 2) || (bar % 16 === 15 && i % 2 === 0)) note('box', p[(i >> 1) % p.length] + 24, x.t, 2, hum(0.42)); if (B === 2 && i === 0) u.slice(1, 3).forEach(m => note('pad', m, x.t, x.s * 7.6, 0.6));
      }
    },
    /* 奧客來了：躡手躡腳 */
    sneak: {
      bpm: 104, vol: 1.1, sw: 0.18, n: 8, ch: chords('Am | Am | Dm | Am | F | E7 | Am | E7 | Am | Am | Dm | Am | F | E7 | Am | Am'),
      mel: score(`A4 . C5 . E5 . D#5 E5 | C5 . A4 . . . . . | D5 . F5 . A5 . G#5 A5 | E5 . C5 . . . . . | F5 . F5 E5 D5 . C5 . | B4 . G#4 . E4 . . . | A4 C5 . E5 . D#5 E5 . | E5 . B4 . G#4 . E4 . |
        A4 . C5 . E5 . D#5 E5 | A5 . E5 . . . C5 . | D5 . F5 . A5 . G#5 A5 | C6 . A5 . . . E5 . | F5 . E5 D5 C5 . A4 . | G#4 . B4 . D5 . E5 . | A4 . C5 . B4 . G#4 . | A4 . . . . . . .`, 8),
      play(x) {
        const { i, bar, pass } = x, r = x.ch[0], p = inv(x.ch, 64); if (i % 2 === 0) note('pizz', [r, fifth(x.ch), r, i === 6 ? x.nx[0] - 1 : r][i >> 1] + (r < 44 ? 12 : 0), x.t, 0.4, hum(0.9)); if (i === 0) bass(x, r, 1, 0.7); if (i === 2 || i === 6) { drum(x, 'snap', 0.95); p.slice(0, 3).forEach(m => note('pizz', m, x.t + jit(), 0.3, hum(0.34))); }
        if (i % 2) drum(x, 'shake', 0.5); if (i === 7 && bar % 2) drum(x, 'wood', 0.8, 1); if (i === 5 && bar % 4 === 1) { drum(x, 'wood', 0.7, 1.25); } mel(x, 'clar', { v: 1, l: 0.75 }); if (pass % 2 || bar > 7) mel(x, 'mari', { o: 12, v: 0.5 });
      }
    },
    /* 停電：店裡的音樂停了，只剩時鐘滴答和踮腳尖的撥弦，是主題的小調版 */
    dark: {
      bpm: 100, vol: 1.1, n: 8, ch: chords('Am | Am | Dm | E7 | Am | F | Dm,E7 | Am'),
      mel: score(`E4 E4 . C4 C4 . A4 - | . . . . . . . . | F4 F4 . D4 D4 . A4 - | G#4 - . . . . . . | E4 E4 . C4 C4 . A4 - | C5 - . A4 - . F4 - | D4 - F4 - E4 - G#4 - | A4 - - . . . . .`, 8),
      play(x) { const { i, bar } = x; if (i % 2 === 0) note('wood', i % 4 ? 1.3 : 1.65, x.t, 0, i % 4 ? 0.34 : 0.46); if (i === 0) { bass(x, x.ch[0], 3, 0.45); x.ch[1].slice(1).forEach(m => note('pad', m, x.t, x.s * 7, 0.6)); } mel(x, 'pizz', { v: 0.85 }); if (bar % 4 === 1 && i === 4) note('box', 88, x.t, 1.2, hum(0.35)); }
    },
    /* 小孩滿店跑：馬戲團 */
    kid: {
      bpm: 126, n: 8, ch: chords('C | C | G7 | C | F | C | D7 | G7 | C | C | G7 | Am7 | F | C | D7,G7 | C'),
      mel: score(`E5 C5 G4 C5 E5 C5 G4 . | E5 F5 F#5 G5 . . G5 . | F5 D5 B4 D5 F5 D5 B4 . | E5 D#5 E5 C5 . . . . | A5 F5 C5 F5 A5 F5 C5 . | G5 F#5 G5 E5 . . C5 . | F#5 D5 A4 D5 F#5 A5 . . | G5 . F5 . D5 . B4 . |
        E5 C5 G4 C5 E5 C5 G4 . | E5 F5 F#5 G5 . . C6 . | B5 G5 F5 D5 B4 D5 G5 . | C6 B5 A5 E5 . . . . | A5 F5 C5 F5 A5 F5 C5 . | G5 E5 C5 E5 G5 E5 C5 . | D5 F#5 A5 F#5 G5 F5 D5 B4 | C5 . G5 . C5 . . .`, 8),
      play(x) {
        const { i, bar } = x, p = inv(x.ch, 60); if (i === 0) bass(x, x.ch[0], 1.4); if (i === 4) bass(x, x.half ? x.ch[0] : fifth(x.ch), 1.4, 0.9); if (i === 2 || i === 6) p.slice(0, 3).forEach(m => note('pizz', m, x.t + jit(), 0.25, hum(0.55))); if (i === 0 || i === 4) drum(x, 'kick', 0.6); if (i === 2 || i === 6) drum(x, 'brush', 0.9); drum(x, 'shake', i % 2 ? 0.7 : 0.4);
        mel(x, 'mari', { o: 0, v: 0.95 }); if (bar > 7) mel(x, 'clar', { o: 0, v: 0.65, l: 0.7 }); else if (bar % 2) mel(x, 'box', { o: 12, v: 0.6 }); if (bar % 8 === 7 && i > 5) drum(x, 'wood', 0.8, i === 6 ? 1 : 1.3);
      }
    },
    /* 我要發洩：把主題彈成搖滾 */
    vent: {
      bpm: 138, vol: 0.95, n: 8, ch: chords('Em | D | Em | D | C | D | Em | B7 | Em | D | Em | D | C | D | Em | Em'),
      mel: score(`B4 B4 . G4 G4 . E5 - | D5 - . B4 D5 - - . | E5 E5 . B4 B4 . G5 - | F#5 - . D5 F#5 - - . | E5 - G5 - C6 - B5 A5 | A5 - F#5 - D5 - - . | B4 E5 G5 - F#5 - E5 - | D#5 - - F#5 B4 - - . |
        B4 B4 . G4 G4 . E5 - | D5 - . B4 D5 - - . | E5 E5 . B4 B4 . G5 - | F#5 - . D5 F#5 - - . | E5 - G5 - C6 - B5 A5 | A5 - F#5 - D5 - F#5 - | G5 - F#5 E5 D#5 - B4 - | E5 - - - - - . .`, 8),
      play(x) {
        const { i, bar, pass } = x, r = x.ch[0] > 47 ? x.ch[0] - 12 + (x.ch[0] - 12 < 40 ? 12 : 0) : x.ch[0]; if (i === 0 || i === 3) note('gtr', r, x.t, x.s * 1.7, hum(0.95)); else if (i !== 1 && i !== 4) note('gtr', r, x.t, x.s * 0.42, hum(0.7)); bass(x, x.ch[0], 0.9, i % 2 ? 0.5 : 0.7);
        if (i === 0 || i === 3 || i === 5) drum(x, 'kick', 1); if (i === 2 || i === 6) drum(x, 'snare', 1); drum(x, 'hat', i % 2 ? 0.7 : 1.1); if (bar % 8 === 7 && i > 3) drum(x, 'snare', 0.5 + i * 0.07, 1.3 - i * 0.05); if (bar % 8 === 0 && i === 0) drum(x, 'tamb', 1.6, 0.6);
        if (pass || bar > 7 || bar % 4 < 4) mel(x, 'lead', { h: bar > 7 ? 0.7 : 0 });
      }
    }
  };
  SONGS.finale = { ...SONGS.title, bpm: 132, vol: 1.05 }; SONGS.day = { ...SONGS.title, bpm: 108 };
  for (const k in SONGS) { const s = SONGS[k]; if (s.mel.length !== s.ch.length * s.n) throw new Error(`${k}：旋律 ${s.mel.length / s.n} 小節，和弦 ${s.ch.length} 小節`); }

  /* ---- 看遊戲狀態選曲 ---- */
  let forced = null; const PAUSE = ['menu', 'goals', 'how'], WHERE = { title: 'title', end: 'finale', cert: 'finale', day: 'day', calm: 'day', mail: 'day', pack: 'day', prep: 'morning', luck: 'morning' }, SHOP = ['open', 'pay', 'ask', 'stamp', 'zone', 'kid', 'scene', 'bill'];
  function scene() {
    if (forced) return forced; if (typeof S === 'undefined' || !S.st || S.st === 'load') return 'title'; const st = S.st; if (S.ngt && !['title', 'end', 'cert', 'load'].includes(st)) return 'night'; if (WHERE[st]) return WHERE[st]; if (!SHOP.includes(st)) return cur || 'title'; /* 選單、換場、沒看過的畫面：照放原來那首 */
    if (S.vent) return 'vent'; if (typeof darkOn !== 'undefined' && darkOn()) return 'dark';
    try { if (rudes().length) return 'sneak'; if (KD && !KD.over) return 'kid'; } catch { } return S.ev === 'rain' ? 'rain' : 'open';
  }
  const busy = () => { try { return S.clock / S.len > 0.72 || custs.length > 5; } catch { return false; } };
  const FAST = ['sneak', 'kid', 'vent', 'finale', 'day', 'dark'];

  /* ---- 排譜 ---- */
  let cur = null, pos = 0, total = 0, sd = 0.28, rush = false, dance = false, off = false, soft = -1; const memo = {};
  function start(id) { if (cur) memo[cur] = pos; cur = id; const s = SONGS[id], L = s.ch.length * s.n; /* 回到同一首時從上次那一段接著，不要每次都從頭 */ pos = ['open', 'rain', 'night'].includes(id) && memo[id] ? Math.ceil(memo[id] / (s.n * 8)) * s.n * 8 % (L * 12) : 0; total = Math.ceil(total / 8) * 8; }
  /* 跳舞：不管現在哪一首，都疊上鼓和跳跳的貝斯；關掉配樂時也聽得到 */
  function groove(x) { const { i, t } = x, b = x.n === 6 ? i % 2 === 0 : i % 2 === 0; if (b) note('kick', 1, t, 0, 1, 's'); if (i % 4 === 2) { note('clap', 1, t, 0, 1, 's'); } note('hat', 1, t, 0, i % 2 ? 1.3 : 0.7, 's'); if (i % 2) note('bass', x.ch[0] < 40 ? x.ch[0] + 24 : x.ch[0] + 12, t, x.s * 0.7, 0.55, 's'); if (i === 7) note('tamb', 1, t, 0, 1.2, 's'); }
  function step(t) {
    const want = scene(), s0 = SONGS[cur]; if (want !== cur && (!cur || pos % (cur === 'dark' ? 1 : FAST.includes(want) || cur === 'night' ? 2 : s0.n) === 0)) start(want); const s = SONGS[cur], L = s.ch.length, bar = Math.floor(pos / s.n) % L, i = pos % s.n; if (i === 0) rush = cur === 'open' && !forced && busy() || forced === 'open' && forceRush; sd = 60 / (s.bpm * (rush ? 1.08 : 1)) / 2;
    const cs = s.ch[bar], ch = cs.length > 1 && i >= s.n / 2 ? cs[1] : cs[0], nx = i < s.n / 2 && cs.length > 1 ? cs[1] : s.ch[(bar + 1) % L][0], x = { id: cur, n: s.n, t: t + (i % 2 ? sd * (s.sw || 0) : 0), s: sd, i, bar, pass: Math.floor(pos / s.n / L), ch, nx, half: cs.length > 1, rush, m: s.mel[bar * s.n + i] };
    vol = s.vol || 1; if (!off) s.play(x); if (dance) groove(x); pos++; total++; return sd;
  }
  let forceRush = false;
  function tick(ahead = 0.42) { if (!c || !tone) return; const n = c.currentTime; if (next < n - 0.3) next = n + 0.06; while (next < n + ahead) next += step(next); mood(n); }
  /* 暫停時配樂悶在隔壁房間；說話或結帳畫面小聲一點 */
  function mood(n) { let v = 0; try { v = forced ? 0 : PAUSE.includes(S.st) && cur !== 'title' ? 2 : ['scene', 'ask', 'kid', 'bill', 'stamp'].includes(S.st) ? 1 : 0; } catch { } if (v === soft) return; soft = v; tone.frequency.setTargetAtTime([18000, 9000, 850][v], n, 0.12); mute.gain.setTargetAtTime([1, 0.75, 0.6][v], n, 0.15); }
  /* 大聲的音效（怒吼、煙火）出來時，配樂讓一下 */
  function duck(v = 0.35, d = 0.8) { if (!c) return; const n = c.currentTime; mute.gain.cancelScheduledValues(n); mute.gain.setTargetAtTime(v, n, 0.03); mute.gain.setTargetAtTime([1, 0.75, 0.6][Math.max(0, soft)], n + d, 0.35); }

  return {
    attach(...a) { attach(...a); soft = -1; }, tick, duck, SONGS,
    /* 借樂器做音效：樂器、音高、晚幾秒、多長、大小 */
    hit(k, m, d = 0, len = 1, v = 1) { if (c) note(k, m, c.currentTime + d, len, v, 's'); },
    /* 第幾拍（跳舞的動作對拍子用） */
    get beat() { return c ? (total - (next - c.currentTime) / sd) / 2 : 0; }, set dance(v) { dance = !!v; }, set off(v) { off = !!v; }, get now() { return cur; },
    force(id, r) { forced = id && SONGS[id] ? id : null; forceRush = !!r; if (forced) { cur = null; memo[forced] = 0; } },
    /* 一次排好幾秒，錄試聽檔用 */
    write(sec) { while (next < sec) next += step(next); }, make: () => { while (todo.length) make(...todo.shift()); }, raw: (k, m) => bank[k][m], INS
  };
})();
window.Music = Music;
