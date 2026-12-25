/* audio.js：所有聲音都是即時合成的，沒有音檔 */
const Snd = (() => {
  let c = null, master, bus, rev, pa, noise, vol = 0.8, held = false, hush = null;
  const L = {};
  const now = () => c.currentTime;

  // iPhone 側邊的靜音鍵會連網頁音效一起關掉，改用「播放」類別就不受影響
  function unmute() {
    try { if (navigator.audioSession) { navigator.audioSession.type = 'playback'; return; } } catch { }
    if (hush || !/iP(hone|ad|od)/.test(navigator.userAgent)) return;
    const n = 4000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), w = (o, s) => [...s].forEach((ch, i) => { b[o + i] = ch.charCodeAt(0); });
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
    hush = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); hush.loop = true; hush.play().catch(() => { hush = null; });
  }
  function kick() { if (c && !held && c.state !== 'running') c.resume().catch(() => {}); }
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(k => addEventListener(k, kick, true));

  function init() {
    held = false; unmute(); if (c) { kick(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    c = new AC();
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 8; comp.attack.value = 0.002; comp.release.value = 0.2;
    master = c.createGain(); master.gain.value = vol;
    master.connect(comp); comp.connect(c.destination);
    bus = c.createGain(); bus.connect(master);

    noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // 空走廊的殘響
    const len = c.sampleRate * 2.6, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const b = ir.getChannelData(ch); let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len, k = 0.55 - 0.45 * t;
        lp += ((Math.random() * 2 - 1) - lp) * k;
        b[i] = lp * Math.pow(1 - t, 3.2);
      }
    }
    rev = c.createConvolver(); rev.buffer = ir;
    const rg = c.createGain(); rg.gain.value = 0.9; rev.connect(rg); rg.connect(bus);

    // 老舊廣播喇叭
    pa = c.createGain();
    const hp = f('highpass', 420), lp2 = f('lowpass', 2600), sh = c.createWaveShaper();
    const cur = new Float32Array(512);
    for (let i = 0; i < 512; i++) { const x = i / 256 - 1; cur[i] = Math.tanh(x * 3.2); }
    sh.curve = cur;
    const pg = c.createGain(); pg.gain.value = 0.34;
    pa.connect(hp); hp.connect(sh); sh.connect(lp2); lp2.connect(pg); pg.connect(bus);
    const ps = c.createGain(); ps.gain.value = 0.5; pg.connect(ps); ps.connect(rev);

    loops(); kick();
  }

  function f(type, freq, q = 0.7) { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = freq; n.Q.value = q; return n; }
  function g(v = 0) { const n = c.createGain(); n.gain.value = v; return n; }
  function osc(type, freq, t0, t1) { const o = c.createOscillator(); o.type = type; o.frequency.value = freq; o.start(t0); if (t1) o.stop(t1); return o; }
  function nz(t0, dur, rate = 1) { const s = c.createBufferSource(); s.buffer = noise; s.loop = true; s.playbackRate.value = rate; s.start(t0, Math.random() * 2); if (dur) s.stop(t0 + dur); return s; }
  function env(n, t, a, peak, d) { n.gain.setValueAtTime(0.0001, t); n.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a); n.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function chain(...n) { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; }
  function setP(p, x, y, z) {
    if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; }
    else p.setPosition(x, y, z);
  }
  // 有座標就放進 3D 空間，沒有就貼在耳邊
  function dst(pos, wet = 0.35, ref = 2) {
    if (!pos) { const n = g(1); n.connect(bus); const s = g(wet); n.connect(s); s.connect(rev); return n; }
    const p = c.createPanner();
    p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = 1.5;
    setP(p, pos[0], pos[1] ?? 1.4, pos[2]);
    p.connect(bus); const s = g(wet); p.connect(s); s.connect(rev); return p;
  }

  function loops() {
    const t = now();
    // 雨
    L.rain = g(0); const r1 = f('bandpass', 1500, 0.4), r2 = f('lowpass', 5200); chain(nz(t), r1, r2, L.rain, bus);
    const r3 = g(0.8); chain(nz(t, 0, 0.4), f('lowpass', 320), r3, L.rain);
    // 低頻嗡鳴
    L.drone = g(0); L.dlp = f('lowpass', 160, 2);
    [36.7, 37.1, 55.2, 73.9].forEach((q, i) => { const o = osc(i > 1 ? 'triangle' : 'sawtooth', q, t), a = g(i > 1 ? 0.25 : 0.4); chain(o, a, L.dlp); });
    chain(L.dlp, L.drone, bus);
    // 追逐
    L.chase = g(0); const cf = f('lowpass', 900, 3), trem = g(0.5), lfo = osc('square', 7.3, t), la = g(0.45);
    chain(lfo, f('lowpass', 40), la); la.connect(trem.gain);
    [110, 116.6, 155.6, 164.9, 233.2].forEach(q => { const o = osc('sawtooth', q, t); chain(o, g(0.13), cf); });
    chain(cf, trem, L.chase, bus);
    // 她的歌聲
    L.pan = dst([0, 1.5, 0], 0.7, 5); L.pan.rolloffFactor = 1.1;
    L.hum = g(0); L.occ = f('lowpass', 2400);
    L.o1 = osc('sawtooth', 330, t); L.o2 = osc('triangle', 330, t);
    const vib = osc('sine', 5.1, t), va = g(4.5); vib.connect(va); va.connect(L.o1.frequency); va.connect(L.o2.frequency);
    L.note = g(0);
    const h1 = f('bandpass', 640, 2.2), h2 = f('bandpass', 1350, 5), a1 = g(1.4), a2 = g(0.8), a3 = g(0.6);
    chain(L.o1, h1, a1, L.note); chain(L.o1, h2, a2, L.note); chain(L.o2, a3, L.note);
    const br = g(0.03); chain(nz(t), f('bandpass', 1900, 1.5), br, L.note);
    chain(L.note, L.hum, L.occ, L.pan);
    // 日光燈
    L.buzz = g(0); L.bpan = dst([0, 2.8, 0], 0.1, 1.2);
    chain(osc('sawtooth', 120, t), f('bandpass', 2400, 2), L.buzz, L.bpan);
  }
  function ramp(p, v, s = 0.3) { if (c) p.setTargetAtTime(v, now(), s); }

  /* ---- 哼歌：原創小調旋律。要聽起來像一個人，不能像配樂 ----
     一句一句唱，句子之間換氣；音會往上滑、拍子不準、偶爾走音 */
  const TUNE = [
    [[0, 2], [3, 1], [2, 1], [0, 2], [-5, 3]], [[-2, 1], [0, 1], [2, 2], [0, 3]],
    [[3, 2], [5, 1], [3, 1], [2, 2], [-2, 3]], [[0, 1], [-2, 1], [-5, 2], [-7, 4]]
  ];
  let ph = 0, ti = 0, tn = 0, humOn = false, lastHum = null;
  function breath(t, d, v, out) { const a = g(0), b = f('bandpass', 1500, 1.6); b.frequency.setValueAtTime(1300, t); b.frequency.linearRampToValueAtTime(2700, t + d); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(v, t + d * 0.75); a.gain.exponentialRampToValueAtTime(0.0001, t + d); chain(nz(t, d + 0.05), b, a, out); }
  function humTick(on, x, y, z, blocked, gain = 1) {
    if (!c) return; lastHum = [on, x, y, z, blocked, gain];
    setP(L.pan, x, y, z);
    if (on !== humOn) { humOn = on; if (on) { ti = 0; tn = now() + 0.25; L.note.gain.setTargetAtTime(0, now(), 0.02); } ramp(L.hum.gain, on ? 1.7 * gain : 0, on ? 0.12 : 0.012); } // 停的時候是硬生生斷掉
    L.occ.frequency.setTargetAtTime(blocked ? 1700 : 4200, now(), 0.2);
    if (!on || now() < tn) return;
    const line = TUNE[ph], t = now();
    if (ti >= line.length) { L.note.gain.setTargetAtTime(0, t, 0.05); breath(t + 0.16, 0.55, 0.5, L.hum); ph = (ph + 1) % TUNE.length; ti = 0; tn = t + 0.86 + Math.random() * 0.25; return; }
    const [s, b] = line[ti++], d = b * 0.4 * (0.88 + Math.random() * 0.3), off = Math.random() < 0.12 ? -0.45 : (Math.random() - 0.5) * 0.3, q = 523.3 * Math.pow(2, (s - 2 + off) / 12), last = ti === line.length;
    for (const o of [L.o1, L.o2]) { o.frequency.cancelScheduledValues(t); o.frequency.setTargetAtTime(q * 0.955, t, 0.015); o.frequency.setTargetAtTime(q, t + 0.05, 0.06); if (last) o.frequency.setTargetAtTime(q * 0.93, t + d * 0.7, 0.18); }
    L.note.gain.cancelScheduledValues(t); L.note.gain.setTargetAtTime(0.1, t, 0.02); L.note.gain.setTargetAtTime(0.28 + Math.random() * 0.12, t + 0.05, 0.05); L.note.gain.setTargetAtTime(last ? 0.02 : 0.15, t + d * 0.6, last ? 0.2 : 0.12);
    tn = t + d;
  }
  function gasp(pos) { if (!c) return; const t = now(), d = dst(pos, 0.5, 4); breath(t + 0.08, 0.34, 1.9, d); const o = osc('sine', 58, t, t + 1), a = g(0); o.frequency.exponentialRampToValueAtTime(31, t + 0.8); env(a, t, 0.01, 0.7, 0.8); chain(o, a, bus); }

  /* ---- 廣播數數：用共振峰拼出國語數字 ---- */
  const DIG = {
    1: [[300, 2300], 0, 1, 0], 2: [[520, 1250], 0, 4, 0], 3: [[800, 1300], 0, 1, 5000], 4: [[400, 1400], 0, 4, 5200],
    5: [[330, 760], 0, 3, 0], 6: [[320, 2100], [500, 900], 4, 0], 7: [[300, 2300], 0, 1, 3600], 8: [[820, 1250], 0, 1, 900],
    9: [[300, 2200], [480, 850], 3, 3200], 10: [[390, 1600], 0, 2, 3000]
  };
  const TONE = { 1: [1.22, 1.22, 1.2], 2: [0.95, 1.05, 1.3], 3: [0.92, 0.74, 0.95], 4: [1.35, 1.1, 0.8] };
  function num(n, sp = 1, pitch = 1) {
    if (!c) return;
    const ten = Math.floor(n / 10), u = n % 10, s = [];
    if (ten > 1) s.push(ten); if (ten) s.push(10); if (u) s.push(u);
    let t = now() + 0.02; const d = 0.25 / sp;
    for (const k of s) {
      const [a, b, tn, cons] = DIG[k], base = 176 * pitch;
      const o = osc('sawtooth', base, t, t + d + 0.05), v = g(0), f1 = f('bandpass', a[0], 6), f2 = f('bandpass', a[1], 9), g2 = g(0.6);
      const w = TONE[tn]; o.frequency.setValueAtTime(base * w[0], t); o.frequency.linearRampToValueAtTime(base * w[1], t + d * 0.5); o.frequency.linearRampToValueAtTime(base * w[2], t + d);
      if (b) { f1.frequency.linearRampToValueAtTime(b[0], t + d); f2.frequency.linearRampToValueAtTime(b[1], t + d); }
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1.6, t + d * 0.2); v.gain.setValueAtTime(1.6, t + d * 0.7); v.gain.linearRampToValueAtTime(0, t + d);
      o.connect(f1); o.connect(f2); f1.connect(v); chain(f2, g2, v); v.connect(pa);
      if (cons) { const cg = g(0); env(cg, t, 0.01, 0.5, d * 0.25); chain(nz(t, d * 0.4), f('bandpass', Math.min(cons, 2500), 1.5), cg, pa); }
      t += d * 1.02;
    }
  }
  // 上下課鐘聲，走音版；inTune 給結局用
  function bell(inTune = false) {
    if (!c) return 0;
    const seq = [4, 0, 2, -5, null, -5, 2, 4, 0], step = inTune ? 0.62 : 0.72, t0 = now() + 0.05;
    seq.forEach((s, i) => {
      if (s === null) return;
      const t = t0 + i * step, q = 392 * Math.pow(2, (s + (inTune ? 0 : -3)) / 12), bend = inTune ? 1 : 1 - 0.012 * i;
      [1, 2.01, 3.02, 4.2].forEach((m, j) => {
        const o = osc('sine', q * m * bend, t, t + 2.4), a = g(0); env(a, t, 0.008, 0.42 / (j + 1), 2.1 / (1 + j * 0.5));
        if (!inTune) { const l = osc('sine', 0.7 + i * 0.1, t, t + 2.4), k = g(q * m * 0.012); l.connect(k); k.connect(o.frequency); }
        chain(o, a, inTune ? dst(null, 0.6) : pa);
      });
    });
    return seq.length * step;
  }

  /* ---- 單發音效 ---- */
  function step(run, pos, wet) {
    if (!c) return; const t = now(), d = dst(pos, 0.4), a = g(0), b = g(0), k = run ? 0.5 : 0.24;
    env(a, t, 0.004, k, 0.07); chain(nz(t, 0.12), f('lowpass', wet ? 2600 : 900 + Math.random() * 500), a, d);
    const o = osc('sine', 95, t, t + 0.12); o.frequency.exponentialRampToValueAtTime(48, t + 0.1); env(b, t, 0.004, k * 1.1, 0.09); chain(o, b, d);
  }
  function door(pos, slam) {
    if (!c) return; const t = now(), d = dst(pos, 0.5, 2.5), a = g(0), n = slam ? 0.18 : 0.6;
    const bp = f('bandpass', 500, 2); bp.frequency.linearRampToValueAtTime(slam ? 1400 : 900, t + n);
    env(a, t, n * 0.3, slam ? 0.9 : 0.35, n * 0.8); chain(nz(t, n + 0.2, 0.6), bp, a, d);
    for (let i = 0; i < (slam ? 2 : 6); i++) { const x = g(0), q = t + i * n / 6; env(x, q, 0.003, 0.16, 0.04); chain(nz(q, 0.07), f('bandpass', 1800, 4), x, d); }
    const h = g(0), o = osc('triangle', 130, t + n, t + n + 0.4); o.frequency.exponentialRampToValueAtTime(52, t + n + 0.25); env(h, t + n, 0.004, slam ? 1.3 : 0.4, 0.28); chain(o, h, d);
  }
  function knock(pos, n = 3) { if (!c) return; const d = dst(pos, 0.5, 2.5); for (let i = 0; i < n; i++) { const t = now() + i * 0.42, a = g(0), o = osc('triangle', 190, t, t + 0.2); o.frequency.exponentialRampToValueAtTime(80, t + 0.1); env(a, t, 0.003, 0.9, 0.12); chain(o, a, d); } }
  function paper() { if (!c) return; for (let i = 0; i < 5; i++) { const t = now() + i * 0.05 + Math.random() * 0.03, a = g(0); env(a, t, 0.01, 0.22, 0.09); chain(nz(t, 0.14), f('highpass', 2200 + Math.random() * 2000), a, dst(null, 0.1)); } }
  function click(q = 1900) { if (!c) return; const t = now(), a = g(0); env(a, t, 0.001, 0.3, 0.025); chain(nz(t, 0.05), f('bandpass', q, 3), a, dst(null, 0.05)); }
  function tick(pos, alt) { if (!c) return; const t = now(), a = g(0); env(a, t, 0.001, 1.1, 0.03); chain(nz(t, 0.06), f('bandpass', alt ? 2300 : 2900, 7), a, dst(pos, 0.5, 3)); }
  function beep(q, d = 0.09) { if (!c) return; const t = now(), a = g(0); env(a, t, 0.004, 0.12, d); chain(osc('square', q, t, t + d + 0.05), f('lowpass', 2600), a, dst(null, 0.1)); }
  function chain_(pos) { if (!c) return; const d = dst(pos, 0.4); for (let i = 0; i < 9; i++) { const t = now() + Math.random() * 0.55, a = g(0); env(a, t, 0.001, 0.2, 0.08); chain(osc('square', 1900 + Math.random() * 2600, t, t + 0.1), f('bandpass', 3400, 2), a, d); } }
  function thunder(dist = 1) {
    if (!c) return; const t = now() + 0.25 + dist * 0.9, a = g(0), lp = f('lowpass', 260 / (0.6 + dist * 0.5));
    a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(1.5 / (0.7 + dist), t + 0.08);
    for (let i = 1; i < 7; i++) a.gain.exponentialRampToValueAtTime((0.25 + Math.random()) / (i * (0.6 + dist * 0.5)), t + i * 0.4);
    a.gain.exponentialRampToValueAtTime(0.0001, t + 4.2); chain(nz(t, 4.4, 0.35), lp, a, dst(null, 0.5));
  }
  function sting(k = 1) {
    if (!c) return; const t = now(), d = dst(null, 0.7);
    [523, 554, 740, 784, 1109, 1175].forEach(q => { const o = osc('sawtooth', q * 0.94, t, t + 2), a = g(0); o.frequency.linearRampToValueAtTime(q * 1.03, t + 0.12); env(a, t, 0.012, 0.13 * k, 1.5); chain(o, f('lowpass', 3200), a, d); });
    const o = osc('sine', 72, t, t + 1), a = g(0); o.frequency.exponentialRampToValueAtTime(30, t + 0.8); env(a, t, 0.005, 1.1 * k, 0.9); chain(o, a, d);
  }
  function swell(sec = 1.6) { if (!c) return; const t = now(), a = g(0), bp = f('bandpass', 300, 1.2); bp.frequency.exponentialRampToValueAtTime(2600, t + sec); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(0.55, t + sec); a.gain.linearRampToValueAtTime(0, t + sec + 0.05); chain(nz(t, sec + 0.1), bp, a, dst(null, 0.5)); }
  function scream() {
    if (!c) return; const t = now(), sh = c.createWaveShaper(), cur = new Float32Array(256); for (let i = 0; i < 256; i++) cur[i] = Math.tanh((i / 128 - 1) * 5); sh.curve = cur;
    const a = g(0); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(0.95, t + 0.03); a.gain.setValueAtTime(0.95, t + 0.8); a.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
    [610, 647, 913, 1290].forEach((q, i) => {
      const o = osc('sawtooth', q, t, t + 1.8), m = osc('sine', 31 + i * 9, t, t + 1.8), k = g(q * 0.13), v = g(0.3);
      o.frequency.setValueAtTime(q * 0.6, t); o.frequency.exponentialRampToValueAtTime(q * 1.35, t + 0.1); o.frequency.linearRampToValueAtTime(q * 0.8, t + 1.6);
      m.connect(k); k.connect(o.frequency); chain(o, v, sh);
    });
    chain(nz(t, 1.8), f('bandpass', 2700, 1.4), g(0.9), sh);
    chain(sh, f('peaking', 1500, 1), a, dst(null, 0.4));
    const o = osc('sine', 90, t, t + 1.2), b = g(0); o.frequency.exponentialRampToValueAtTime(28, t + 1); env(b, t, 0.004, 1.5, 1.1); chain(o, b, bus);
  }
  function heart(k) { if (!c) return; [0, 0.17].forEach((dl, i) => { const t = now() + dl, a = g(0), o = osc('sine', 62, t, t + 0.25); o.frequency.exponentialRampToValueAtTime(36, t + 0.16); env(a, t, 0.008, k * (i ? 0.6 : 0.95), 0.16); chain(o, a, bus); }); }
  function whisper(pos) {
    if (!c) return; const d = dst(pos, 0.5, 1.4); let t = now();
    for (let i = 0; i < 6; i++) { const l = 0.09 + Math.random() * 0.13, a = g(0), b = f('bandpass', 1100 + Math.random() * 1900, 5); b.frequency.linearRampToValueAtTime(900 + Math.random() * 2200, t + l); env(a, t, l * 0.4, 2.8, l * 0.7); chain(nz(t, l + 0.1), b, a, d); t += l * 1.1; }
  }
  function piano(semi, pos, v = 0.5) {
    if (!c) return; const t = now(), q = 220 * Math.pow(2, semi / 12), d = dst(pos, 0.7, 3);
    [1, 2.003, 3.01, 4.03, 5.07].forEach((m, i) => { const a = g(0); env(a, t, 0.004, v / (1 + i * 1.3), 2.6 / (1 + i * 0.6)); chain(osc(i ? 'sine' : 'triangle', q * m * (1 + (Math.random() - 0.5) * 0.006), t, t + 3), a, d); });
  }
  function ball(pos, v) { if (!c) return; const t = now(), a = g(0), o = osc('sine', 170, t, t + 0.2), d = dst(pos, 0.6, 2.5); o.frequency.exponentialRampToValueAtTime(72, t + 0.09); env(a, t, 0.002, v, 0.15); chain(o, a, d); }
  function drip(pos) { if (!c) return; const t = now(), a = g(0), o = osc('sine', 900 + Math.random() * 500, t, t + 0.12); o.frequency.exponentialRampToValueAtTime(1900, t + 0.05); env(a, t, 0.002, 0.4, 0.07); chain(o, a, dst(pos, 0.9, 1.5)); }
  function pad(notes, dur = 6, v = 0.09) { if (!c) return; const t = now(), d = dst(null, 0.8); notes.forEach(n => { const a = g(0), o = osc('triangle', 220 * Math.pow(2, n / 12), t, t + dur + 0.2); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + dur * 0.4); a.gain.linearRampToValueAtTime(0, t + dur); chain(o, a, d); }); }

  function listener(x, y, z, fx, fz) {
    if (!c) return; const l = c.listener;
    if (l.positionX) { l.positionX.value = x; l.positionY.value = y; l.positionZ.value = z; l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; }
    else { l.setPosition(x, y, z); l.setOrientation(fx, 0, fz, 0, 1, 0); }
  }
  return {
    init, listener, humTick, gasp, tick, num, bell, step, door, knock, paper, click, beep, rattle: chain_, thunder, sting, swell, scream, heart, whisper, piano, ball, drip, pad,
    get ok() { return !!c; }, get live() { return !!c && c.state === 'running'; },
    humKeep() { if (lastHum) humTick(...lastHum); },
    setVol(v) { vol = v; if (c) master.gain.setTargetAtTime(v, now(), 0.05); },
    mix(o) { if (!c) return; for (const k in o) if (L[k] && L[k].gain) ramp(L[k].gain, o[k], 0.35); },
    fear(v) { if (c) ramp(L.dlp.frequency, 130 + v * 420, 0.5); },
    buzz(x, z, v) { if (!c) return; setP(L.bpan, x, 2.8, z); L.buzz.gain.setTargetAtTime(v, now(), 0.02); },
    pause(p) { held = p; if (c) (p ? c.suspend() : c.resume()).catch(() => {}); }
  };
})();
