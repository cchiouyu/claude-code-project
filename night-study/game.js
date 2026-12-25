/* game.js：操作、她的行為、點名、事件、結局 */
{
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerpA = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('wzx-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('wzx-' + k, JSON.stringify(v)); } catch { } }, del(k) { try { localStorage.removeItem('wzx-' + k); } catch { } } };

/* ================= 文本 ================= */
const NOTE = { t: '二年二班　晚自習守則', b: '一、晚自習到九點半。時間到就跟大家一起走，不要一個人留下來。\n二、停電可以用手電筒，電池要省著用。不要跑，走廊會把聲音傳得很遠。\n三、鐘聲響起就是要點名。關燈，站好，不要動，等它數完。\n四、走廊上哼歌的人是她。聽得到歌聲，她就沒有在看你。歌聲停了，就找掃具櫃躲起來。\n五、本班應到三十一人。', p: '（最下面有人用鉛筆補了一行）\n六、我有到。' };
const PAGES = [
  { t: '點名簿，缺頁之一', b: '三十二號　許＿＿\n\n九月才轉來。點名簿開學前就印好了，只印到三十一號。\n老師說，先用鉛筆寫在最下面。' },
  { t: '點名簿，缺頁之二', b: '（夾著一頁週記）\n\n今天點名又跳過我。我舉手，老師說啊，抱歉。大家都笑了。\n媽媽說我出生那天下大雨，所以名字最後一個字是雨。\n下雨的時候，我都覺得有人在叫我。' },
  { t: '點名簿，缺頁之三', b: '晚自習紀錄　十月三十日\n應到三十一，實到三十一。\n門窗已鎖。器材室已鎖。明日起颱風停課三天。', p: '（背面，鉛筆，字很抖）\n我只是去還球。\n他們把燈關了。' },
  { t: '點名簿，缺頁之四', b: '（一張傳來傳去的紙條）\n\n「那天放學有敲門聲，你也有聽到對不對。」\n「不要再講了。」\n「她叫什麼？我想不起來。」\n「中間那個字，是想念的念。」', p: '點名簿還放在二年二班的講台上。\n最後一格，到現在都是空的。' }
];
const NAMES = ['許念慈', '林念雨', '許念雨', '許思雨'];
const DIFF = [
  { n: '膽小', d: '她走得比較慢，躲進櫃子一定安全，被抓到可以一直重來，還會告訴你缺頁在哪一間。', sp: 0.84, see: 0.65, lives: 99, near: 0, bat: 330, rc: [110, 150] },
  { n: '普通', d: '被她點到三次就結束。', sp: 1, see: 1, lives: 3, near: 2, bat: 250, rc: [80, 115] },
  { n: '惡夢', d: '只有一次機會。她更快，電池更少，沒有任何提示。', sp: 1.13, see: 1.4, lives: 1, near: 4, bat: 150, rc: [60, 85] }
];
const ENDS = {
  out: ['放學', '你跑出校門，一路沒有回頭。\n\n隔天晚上，二年二班照常晚自習。\n老師點名：應到三十一，實到三十一。\n你舉手說，老師，少唸一個。\n\n沒有人看你。'],
  name: ['有', '「三十二號，許念雨。」\n「有。」\n\n天亮以後，警衛發現大門是開著的。\n點名簿補回了四頁，最後一格寫著她的名字。\n\n應到三十二，實到三十二。'],
  lost: ['缺席', '颱風過後，學校重新開門。\n黑板上的字又被人改過。\n\n應到三十二，實到三十三。']
};

/* ================= 狀態 ================= */
const set = Object.assign({ vol: 0.8, sens: 1, bri: 1.3, calm: matchMedia('(prefers-reduced-motion:reduce)').matches, cue: true, diff: 1 }, store.get('set', {}));
const G = { st: 'load', ui: null, t: 0, run: null, tasks: [], rc: 0, nextRC: 1e9, fear: 0, shake: 0, hit: 0, flash: 0, nextL: 9, seen: -99, noise: 0, stuck: 0 };
const P = { x: 22.75, z: 5.03, yaw: 1.9, pitch: -0.1, vx: 0, vz: 0, bob: 0, stam: 1, tired: 0, light: true, hide: null, sp: 0, dist: 0, eye: 1.55 };
const newRun = d => { const r = ['c1', 'c3', 'music', 'wc', 'health', 'lib'].sort(() => Math.random() - 0.5), at = [r[0], r[1], 'store', r[2]]; return { diff: d, at: at.map(k => [k, Math.random() * world.spots[k].length | 0]), got: [0, 0, 0, 0], code: Array.from({ length: 4 }, () => 1 + (Math.random() * 9 | 0)).join(''), key: 0, lives: DIFF[d].lives, bat: 1, bt: world.batt.map(() => d === 2 ? +(Math.random() > 0.6) : 0), fl: {}, vis: {}, time: 0, died: 0 }; };
const nPages = () => G.run ? G.run.got.reduce((a, b) => a + b, 0) : 0, D = () => DIFF[G.run ? G.run.diff : 1];
const save = () => { if (G.run) store.set('save', G.run); };
const after = (s, f) => G.tasks.push({ t: G.t + s, f });

/* ================= 畫面 ================= */
let hemi, ren, scene, cam, spot, tubeL, exitL, rim, scareL, ghost, rt, post, postCam, postMesh, scale = 1, dust, pages = [], batts = [], rollM, noteM, ball;
const mobile = matchMedia('(pointer:coarse)').matches;
function initGL() {
  ren = new T.WebGLRenderer({ canvas: $('cv'), antialias: false, powerPreference: 'high-performance' });
  ren.outputEncoding = T.LinearEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.setPixelRatio(1);
  scene = new T.Scene(); scene.background = new T.Color(0x05080c); scene.fog = new T.FogExp2(0x05080b, 0.045);
  cam = new T.PerspectiveCamera(72, 1, 0.06, 60); cam.rotation.order = 'YXZ'; scene.add(cam);
  hemi = new T.HemisphereLight(0x5a7088, 0x1c1a16, 0.13); scene.add(hemi);
  spot = new T.SpotLight(0xfff0da, 3.9, 25, 0.58, 0.6, 1.05); spot.castShadow = true; spot.shadow.mapSize.set(mobile ? 512 : 1024, mobile ? 512 : 1024); spot.shadow.camera.near = 0.2; spot.shadow.camera.far = 22; spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.02;
  spot.map = tx(cv(256, 256, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); const q = g.createRadialGradient(128, 128, 4, 128, 128, 126); [[0, '#e8dcc8'], [0.22, '#efe2cc'], [0.32, '#c4b59b'], [0.4, '#d3c3a8'], [0.62, '#7d705c'], [0.9, '#2b251d'], [1, '#000']].forEach(s => q.addColorStop(...s)); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }), false);
  scene.add(spot, spot.target);
  tubeL = new T.PointLight(0xc8e0d2, 0, 8, 1.6); exitL = new T.PointLight(0x2fdc8a, 0.42, 7, 1.5); exitL.position.set(22.5, 2.6, 33.4); rim = new T.PointLight(0x8fa8c4, 0, 5, 1.4); scareL = new T.PointLight(0xffd9c4, 0, 3, 1); scene.add(tubeL, exitL, rim, scareL);
  const n = 260, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = Math.random() * 6; const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(p, 3)); dg.boundingSphere = new T.Sphere(new T.Vector3(), 1e5);
  dust = new T.Points(dg, new T.ShaderMaterial({ uniforms: { c: { value: new T.Vector3() }, t: U.time, k: { value: 0 }, s: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'uniform vec3 c;uniform float t,s;varying float a;void main(){vec3 p=position+vec3(t*.05,-t*.03,t*.04);p=mod(p-c,6.)-3.+c;vec4 v=viewMatrix*vec4(p,1.);float d=length(v.xy/v.z);a=smoothstep(.62,.0,d)*smoothstep(3.,1.,-v.z)*smoothstep(.15,.5,-v.z);gl_Position=projectionMatrix*v;gl_PointSize=s*2.4/max(.3,-v.z);}', fragmentShader: 'uniform float k;varying float a;void main(){gl_FragColor=vec4(vec3(.5,.46,.38)*a*k,1.);}' })); scene.add(dust);

  const hf = ren.capabilities.isWebGL2 && (ren.extensions.has('EXT_color_buffer_float') || ren.extensions.has('EXT_color_buffer_half_float'));
  rt = new T.WebGLRenderTarget(4, 4, { type: hf ? T.HalfFloatType : T.UnsignedByteType, samples: mobile ? 0 : 4 });
  postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  post = new T.ShaderMaterial({ depthTest: false, uniforms: { t: { value: rt.texture }, time: U.time, fear: { value: 0 }, hit: { value: 0 }, bri: { value: 1 }, white: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D t;uniform float time,fear,hit,bri,white;varying vec2 v;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){vec2 c=v-.5;float r=dot(c,c);vec2 u=.5+c*(1.-.05+r*(.14+fear*.12));u.x+=sin(v.y*28.+time*9.)*.0022*fear+hit*(h(vec2(floor(v.y*34.),floor(time*22.)))-.5)*.07;
    float k=.002+fear*.009+hit*.02;vec3 q=vec3(texture2D(t,u+c*k).r,texture2D(t,u).g,texture2D(t,u-c*k).b)*bri*1.55;
    q=(q*(2.51*q+.03))/(q*(2.43*q+.59)+.14);q=pow(clamp(q,0.,1.),vec3(1./2.2));
    float l=dot(q,vec3(.3,.59,.11));q=mix(vec3(l),q,.74-fear*.34);q=mix(q,q*vec3(.9,1.02,1.04),1.-l);
    q+=(h(v*vec2(917.,613.)+fract(time)*7.)-.5)*(.055+fear*.05);q*=1.-smoothstep(.12,.62,r*(1.05+fear*.75));q=mix(q,vec3(.93,.94,.92),white);gl_FragColor=vec4(q,1.);}` });
  postMesh = new T.Mesh(new T.PlaneGeometry(2, 2), post); postMesh.frustumCulled = false;
  addEventListener('resize', size); size();
}
function size() { const w = innerWidth || 800, h = innerHeight || 600, d = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.5) * scale; ren.setSize(Math.round(w * d), Math.round(h * d), false); rt.setSize(Math.round(w * d), Math.round(h * d)); cam.aspect = w / h; cam.fov = clamp(2 * Math.atan(Math.tan(0.72) / Math.max(cam.aspect, 0.2)) * 57.3, 68, 92); cam.updateProjectionMatrix(); dust.material.uniforms.s.value = h * d / 500; G.fov = cam.fov; }
let ft = 16, slow = 0;
function adapt(ms) { ft += (ms - ft) * 0.05; if (document.hidden || G.t < 3 || G.noAdapt) return; if (ft > 30) { slow += ms; if (slow > 1500 && scale > 0.45) { scale = Math.max(0.45, scale - 0.15); slow = 0; ft = 20; size(); } } else slow = 0; }

/* ================= 介面 ================= */
const placeName = () => { const r = roomAt(P.x, P.z); return r ? r.name : P.z < 13 ? '北側走廊' : P.z > 23 ? '南側走廊' : P.x < 13 ? '西側走廊' : '東側走廊'; };
// 找太久就給線索：膽小馬上給，普通要找一陣子，惡夢不給
function hintRoom() {
  const r = G.run; if (!r || nPages() >= 4 || !r.fl.note || r.diff === 2 || (r.diff === 1 && r.time - (r.last || 0) < 60)) return null;
  if (!r.hint || r.got[r.hint - 1]) { const d = r.at.map(([k], i) => { const m = ROOMS.find(q => q.id === k); return r.got[i] ? 1e9 : Math.hypot((m.x0 + m.x1) / 2 - P.x, (m.z0 + m.z1) / 2 - P.z); }); r.hint = d.indexOf(Math.min(...d)) + 1; }
  return ROOMS.find(q => q.id === r.at[r.hint - 1][0]);
}
function goalText() {
  const r = G.run, n = nPages(), h = hintRoom(); if (!r.fl.note) return ['看桌上那張紙', '走近後按互動'];
  if (r.key) return ['用鑰匙打開大門', '大門在川堂，要按住才能開鎖']; if (n >= 4) return ['去教務處開鑰匙箱', '或是回二年二班，翻講台上的點名簿'];
  return [`找點名簿缺頁 ${n} / 4`, h ? `${h.name}好像有東西` : '一間一間找，書包裡有地圖'];
}
function goal() { if (!G.run) return; const t = [...goalText(), '你在' + placeName()], k = t.join('|'); if (goal.k === k) return; const nw = goal.g !== t[0]; goal.k = k; goal.g = t[0]; const e = $('obj'); e.children[0].textContent = t[0]; e.children[1].textContent = t[1]; e.children[2].textContent = t[2]; e.classList.add('on'); if (nw) { e.classList.remove('new'); void e.offsetWidth; e.classList.add('new'); } }
const sub = (s, sec = 3, pa) => { const e = $('sub'); e.textContent = s; e.classList.toggle('pa', !!pa); e.classList.add('on'); G.subEnd = G.t + sec; };
const black = (v, s = 1.2) => { $('black').style.transitionDuration = s + 's'; $('black').style.opacity = v; };
function lock() { if (mobile || document.body.classList.contains('touch')) return; try { const r = $('cv').requestPointerLock?.(); r?.catch?.(() => { }); } catch { } }
function open(id) { if (G.ui) $(G.ui).classList.remove('on'); G.ui = id; G.openT = performance.now(); $(id).classList.add('on'); keys.clear(); T0.run = false; $('bR').classList.remove('on'); if (document.pointerLockElement) document.exitPointerLock(); const b = $(id).querySelector('.go'); b && setTimeout(() => b.focus({ preventScroll: true }), 30); }
function close() { if (!G.ui) return; $(G.ui).classList.remove('on'); const id = G.ui, f = G.onClose; G.ui = null; G.onClose = null; document.activeElement?.blur?.(); if (id === 'pause') Snd.pause(false); f && f(); if (G.st === 'play') lock(); }
function showNote(o, n, f) { $('nT').textContent = o.t; $('nB').textContent = o.b; $('nP').textContent = o.p || ''; $('nN').textContent = n || ''; $('nN').style.display = n ? '' : 'none'; G.onClose = f || null; Snd.paper(); const keep = G.onClose; open('note'); G.onClose = keep; }
function showBag() {
  const h = hintRoom(), extra = { office: '鑰匙箱', lobby: '大門' }, label = r => { const L = r.name.length > 4 ? ['體育', '器材室'] : [r.name], x = (r.x0 + r.x1) / 2; if (h === r) L.push('有東西'); else if (extra[r.id]) L.push(extra[r.id]); const y = (r.z0 + r.z1) / 2 + 0.65 - (L.length - 1) * 1.15; return L.map((t, i) => `<text x="${x}" y="${y + i * 2.3}"${i && !(r.name.length > 4 && i === 1) ? ' class="x"' : ''}>${t}</text>`).join(''); };
  const me = roomAt(P.x, P.z), v = G.run.vis; $('bg').textContent = goalText().join('。') + '。'; let s = '<rect x="10" y="10" width="27" height="16"/>';
  ROOMS.forEach(r => { const c = [r.id === 'yard' ? 'y' : '', v[r.id] ? 'v' : '', me === r ? 'me' : '', h === r ? 'h' : ''].join(' '); s += `<rect class="${c}" x="${r.x0}" y="${r.z0}" width="${r.x1 - r.x0}" height="${r.z1 - r.z0}"/>${label(r)}`; });
  if (!me || me.id === 'yard') s += `<circle class="me" cx="${P.x}" cy="${P.z}" r=".75"/>`; $('map').innerHTML = s;
  $('pgs').innerHTML = PAGES.map((p, i) => G.run.got[i] ? `<button data-p="${i}">之${'一二三四'[i]}<b>${G.run.code[i]}</b></button>` : `<button disabled>之${'一二三四'[i]}<br>還沒找到</button>`).join(''); open('bag');
}
$('pgs').onclick = e => { const b = e.target.closest('[data-p]'); if (b) showNote(PAGES[b.dataset.p], G.run.code[b.dataset.p], showBag); };
let code = '';
$('kp').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, '清除', 0, '確定'].map(k => `<button data-k="${k}">${k}</button>`).join('');
const led = () => { $('led').textContent = code.padEnd(4, '_'); $('led').classList.remove('bad'); };
function press(k) {
  if (k === '清除') { code = ''; Snd.beep(420); return led(); }
  if (k === '確定' || (code.length === 3 && /\d/.test(k))) { if (k !== '確定') code += k; led(); if (code === G.run.code) { G.run.key = 1; save(); Snd.beep(1320, 0.3); close(); Snd.rattle(); sub('拿到大門鑰匙。', 3); goal(); after(2.4, hunt); } else { $('led').classList.add('bad'); Snd.beep(150, 0.4); G.noise = 16; code = ''; setTimeout(led, 700); } return; }
  if (code.length < 4) { code += k; Snd.beep(880); led(); }
}
$('kp').onclick = e => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); };
$('names').innerHTML = NAMES.map(n => `<button>${n}</button>`).join('');
$('names').onclick = e => { const b = e.target.closest('button'); if (!b) return; Snd.paper(); if (b.textContent === '許念雨') { close(); endName(); } else { close(); sub('「不是。」', 3, true); Snd.whisper([P.x, 1.5, P.z - 0.6]); after(1.2, () => { spawnAway(7, 13); chase(); }); } };
$('hX').onclick = $('nX').onclick = $('kX').onclick = $('rX').onclick = $('bX').onclick = $('pX').onclick = () => { if (performance.now() - G.openT < 280) return; Snd.init(); close(); };
$('bP').onclick = () => pause();
function pause() { if (G.st !== 'play' || G.ui) return; open('pause'); Snd.pause(true); }
$('pQ').onclick = () => { save(); G.st = 'title'; close(); toTitle(); };
const applySet = () => { Snd.setVol(set.vol); post.uniforms.bri.value = set.bri; store.set('set', set); };
[['sV', 'vol'], ['sS', 'sens'], ['sB', 'bri']].forEach(([i, k]) => { $(i).value = set[k]; $(i).oninput = e => { set[k] = +e.target.value; applySet(); }; }); $('sC').checked = set.cue; $('sC').onchange = e => { set.cue = e.target.checked; applySet(); }; $('sF').checked = set.calm; $('sF').onchange = e => { set.calm = e.target.checked; applySet(); };
const showDiff = () => { document.querySelectorAll('#diff button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === set.diff)); $('dd').textContent = DIFF[set.diff].d; };
$('diff').onclick = e => { const b = e.target.closest('button'); if (b) { set.diff = +b.dataset.d; store.set('set', set); showDiff(); } };
const how = (label, f) => { $('hX').textContent = label; open('how'); G.onClose = f || null; };
$('start').onclick = () => { Snd.init(); const go = () => { store.set('how', 1); G.run = newRun(set.diff); save(); begin(true); }; store.get('how', 0) ? go() : how('知道了，開始', go); };
$('hB').onclick = () => { Snd.init(); how('知道了'); }; $('pH').onclick = () => { $('pause').classList.remove('on'); G.ui = null; how('回到暫停', () => { G.ui = null; pause(); }); };
$('cont').onclick = () => { Snd.init(); G.run = store.get('save', null) || newRun(set.diff); begin(false); };
$('eA').onclick = () => { Snd.init(); $('end').classList.remove('on', 'dawn'); G.run = newRun(set.diff); save(); begin(true); };
$('eQ').onclick = () => { $('end').classList.remove('on', 'dawn'); toTitle(); };

/* ================= 輸入 ================= */
const keys = new Set(), T0 = { joy: null, look: null, jx: 0, jy: 0, run: false }; let hadLock = false, holdE = false;
const turn = (dx, dy, k) => { P.yaw -= dx * k * set.sens; P.pitch = clamp(P.pitch - dy * k * set.sens, -1.35, 1.35); };
addEventListener('keydown', e => {
  if (e.target.type === 'range') return; const k = e.code;
  if (G.ui) { if (k === 'Escape' || ((k === 'KeyE' || k === 'Tab') && G.ui !== 'pad')) { e.preventDefault(); close(); } if (G.ui === 'pad') { if (/^(Digit|Numpad)\d$/.test(k)) press(k.slice(-1)); if (k === 'Backspace') press('清除'); } return; }
  if (G.st !== 'play') return; if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault(); if (e.repeat) return; keys.add(k);
  if (k === 'KeyE' || k === 'Space') { holdE = true; use(); } if (k === 'KeyF') toggle(); if (k === 'Tab' || k === 'KeyB' || k === 'KeyM') showBag(); if (k === 'Escape' || k === 'KeyP') pause();
});
addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'KeyE' || e.code === 'Space') holdE = false; }); addEventListener('blur', () => { keys.clear(); holdE = false; });
document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (hadLock && !l && G.st === 'play' && !G.ui) pause(); hadLock = l; });
document.addEventListener('pointerlockerror', () => { if (G.st === 'play' && !lock.told) { lock.told = 1; after(8, () => sub('按住滑鼠拖曳可以轉頭。', 4)); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G.st === 'play' && !G.ui) pause(); else Snd.pause(true); } else if (G.ui !== 'pause') Snd.pause(false); });
const cvs = $('cv');
addEventListener('pointerdown', e => { document.body.classList.toggle('touch', e.pointerType === 'touch'); }, true);
cvs.addEventListener('pointerdown', e => {
  if (G.st !== 'play' || G.ui) return;
  if (e.pointerType !== 'touch') { if (!document.pointerLockElement) lock(); else if (e.button === 0) { holdE = true; use(); } T0.look = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; }
  try { cvs.setPointerCapture(e.pointerId); } catch { }
  if (e.clientX < innerWidth * 0.45 && !T0.joy) { T0.joy = { id: e.pointerId, x: e.clientX, y: e.clientY }; const j = $('joy'); j.style.left = e.clientX - 62 + 'px'; j.style.bottom = innerHeight - e.clientY - 62 + 'px'; } else T0.look = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
addEventListener('pointermove', e => {
  if (G.st !== 'play' || G.ui) return; if (document.pointerLockElement) return turn(clamp(e.movementX, -120, 120), clamp(e.movementY, -120, 120), 0.0021);
  if (T0.joy?.id === e.pointerId) { const dx = e.clientX - T0.joy.x, dy = e.clientY - T0.joy.y, l = Math.hypot(dx, dy), m = Math.min(l, 50) / (l || 1); T0.jx = dx * m / 50; T0.jy = dy * m / 50; $('joy').firstChild.style.transform = `translate(${dx * m}px,${dy * m}px)`; }
  else if (T0.look?.id === e.pointerId) { turn(e.clientX - T0.look.x, e.clientY - T0.look.y, e.pointerType === 'touch' ? 0.0062 : 0.004); T0.look.x = e.clientX; T0.look.y = e.clientY; }
});
const up = e => { if (e.pointerType !== 'touch') { holdE = false; T0.look = null; } if (T0.joy?.id === e.pointerId) { T0.joy = null; T0.jx = T0.jy = 0; const j = $('joy'); j.style.left = j.style.bottom = ''; j.firstChild.style.transform = ''; } if (T0.look?.id === e.pointerId) T0.look = null; };
addEventListener('pointerup', up); addEventListener('pointercancel', up); cvs.addEventListener('contextmenu', e => e.preventDefault());
const tb = (id, dn, u) => { $(id).addEventListener('touchstart', e => e.preventDefault(), { passive: false }); $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); dn(); }); if (u) ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => $(id).addEventListener(k, u)); };
tb('bE', () => { holdE = true; use(); }, () => holdE = false); tb('bF', () => toggle()); tb('bR', () => { T0.run = !T0.run; $('bR').classList.toggle('on', T0.run); }); tb('bB', () => showBag());
function toggle() { if (P.hide) return; P.light = !P.light; Snd.click(); }

/* ================= 互動 ================= */
let cur = null, hold = 0;
function targets() {
  const o = [], add = (x, y, z, label, fn, r = 1.75, h = 0) => o.push({ x, y, z, label, fn, r, hold: h }), r = G.run;
  if (P.hide) return [{ label: GH.st === 'look' || GH.st === 'chase' || (GH.st === 'patrol' && !P.far && GH.d < 16) ? '出去（她在附近）' : '出去', fn: () => { if (G.t - P.hideT > 0.6) unhide(); }, r: 9, force: 1 }]; // 連按兩下不會又跑出來
  pages.forEach((m, i) => m.visible && add(m.position.x, m.position.y, m.position.z, '撿起缺頁', () => takePage(i), 1.9));
  batts.forEach((m, i) => m.visible && add(m.position.x, m.position.y, m.position.z, '拿電池', () => { m.visible = false; r.bt[i] = 1; r.bat = Math.min(1, r.bat + 0.55); r.fl.bat = 1; Snd.click(900); sub('手電筒電量補充了。', 2.2); save(); }, 1.9));
  if (noteM.visible) add(noteM.position.x, 0.76, noteM.position.z, '看守則', () => showNote(NOTE, '', () => { if (!r.fl.note) { r.fl.note = 1; save(); r.last = r.time; goal(); if (!document.body.classList.contains('touch')) sub('W A S D 走路　Shift 跑　F 手電筒　Tab 書包', 6); } }), 1.9);
  add(rollM.position.x, 1.07, rollM.position.z, '翻點名簿', () => { if (nPages() < 4) showNote({ t: '二年二班　點名簿', b: '一號到三十一號，每一格都蓋了章。\n\n三十二號那一格是空的。\n後面有四頁被撕掉了。' }); else { Snd.paper(); open('rollb'); } }, 1.8);
  world.doors.forEach(d => add(d.x, 1.2, d.z, d.want ? '關門' : '開門', () => { if (d.iron && G.stuck > G.t) { Snd.knock([d.x, 1.2, d.z], 2); sub('門從外面卡住了。', 2); return; } d.want = d.want ? 0 : 1; Snd.door([d.x, 1.2, d.z]); G.noise = Math.max(G.noise, 7); }, 1.7));
  world.stalls.forEach(s => add(s.x, 1.1, s.z, s.want ? '關上' : '推開', () => { s.want = s.want ? 0 : 1; Snd.door([s.x, 1.1, s.z]); if (s.i === 3 && s.want && !r.fl.stall) { r.fl.stall = 1; after(0.7, () => { Snd.whisper([s.x - 1, 1.2, s.z]); sub('「……有人。」', 2.4); }); } }, 1.5));
  const tooNear = watched(); world.lockers.forEach(l => add(l.x + l.fx * 0.25, 1.35, l.z + l.fz * 0.25, tooNear ? '躲進去（她太近，會被看到）' : '躲進去', () => hide(l), 1.5));
  add(world.gatePos[0], 1.1, world.gatePos[2], r.key ? '開鎖（按住）' : '檢查大門', () => { if (!r.key) { Snd.rattle([22.5, 1.1, 34]); if (!r.fl.gate) { r.fl.gate = 1; save(); wake(); } sub('鐵鍊上了鎖。鑰匙在教務處的鑰匙箱裡。', 3.4); G.noise = 8; } }, 1.9, r.key ? 3.6 : 0);
  if (!r.key) add(world.keybox[0], 1.5, world.keybox[2], '鑰匙箱', () => { if (!r.fl.box) { r.fl.box = 1; save(); wake(); } $('kc').textContent = r.got.map((v, i) => v ? r.code[i] : '＿').join('　'); code = ''; led(); open('pad'); }, 1.8);
  add(world.piano[0], 1, world.piano[2], '按一個鍵', () => { Snd.piano(pick([0, 3, 7, -5]), world.piano, 0.6); G.noise = 12; }, 1.5);
  add(world.sink[0], 1, world.sink[2], '照鏡子', () => { if (!r.fl.mir) { r.fl.mir = 1; sub('鏡子裡的你，慢了一拍才抬頭。', 3.5); Snd.swell(1.2); G.shake = 0.3; } else sub('你決定不要再看一次。', 2.5); }, 1.5);
  add(world.statue.x, 1.9, world.statue.z, '看石像', () => sub(nPages() < 2 ? '讀書的女孩。底座刻著：畢業生敬贈。' : '書頁上刻的字變了：有。', 3), 2);
  add(18.1, 1.2, 33, '廣播麥克風', () => { sub('「……還有誰沒有到？」', 3, true); Snd.num(32, 0.6, 0.8); G.noise = 10; }, 1.5);
  return o;
}
function scan() {
  const fx = -Math.sin(P.yaw) * Math.cos(P.pitch), fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * Math.cos(P.pitch); let b = null, bs = -1;
  for (const o of targets()) { if (o.force) { b = o; break; } const dx = o.x - P.x, dy = o.y - P.eye, dz = o.z - P.z, d = Math.hypot(dx, dz); if (d > o.r) continue; const l = Math.hypot(d, dy) || 1, s = (dx * fx + dy * fy + dz * fz) / l; if (s < (d < 0.7 ? 0.55 : 0.8)) continue; const q = s - d * 0.05; if (q > bs) { bs = q; b = o; } }
  const lb = b && b.label; if (lb !== scan.l) { scan.l = lb; $('tip').classList.toggle('on', !!b); $('bE').classList.toggle('on', !!b); if (b) { $('tip').innerHTML = `<kbd>E</kbd>${lb}`; $('bE').textContent = lb.replace(/（.*/, ''); $('tip').classList.toggle('bad', lb.includes('她')); } } cur = b;
}
function use() { if (G.st === 'play' && !G.ui && cur && !cur.hold) cur.fn(); }
function takePage(i) {
  const r = G.run; r.got[i] = 1; pages[i].visible = false; save(); const n = nPages(), sr = r.at[i][0] === 'store';
  showNote(PAGES[i], r.code[i], () => {
    wake(); r.last = r.time; goal(); setStage(); if (n === 1) after(1.5, () => sub('頁角的紅色數字，是鑰匙箱的密碼。', 4));
    if (n === 1) G.nextRC = G.t + 32; else if (G.nextRC < G.t + 18) G.nextRC = G.t + 18;
    if (sr) { const d = world.doors.find(d => d.iron); after(0.5, () => { d.want = 0; d.open = Math.min(d.open, 0.25); Snd.door([d.x, 1.2, d.z], true); G.stuck = G.t + 8; G.shake = 0.5; if (!set.calm) P.flick = 7; }); after(3, () => Snd.knock([44.6, 1, 23], 3)); after(5, () => { Snd.knock([44.6, 1, 22], 4); sub('敲門聲是從裡面傳來的。', 3); }); }
  });
}
// 只有她就在你背後、眼睜睜看著你關門，躲進去才會被拖出來；膽小永遠安全
const watched = () => GH.st === 'chase' && Math.hypot(GH.x - P.x, GH.z - P.z) < D().near && clear(GH.x, GH.z, P.x, P.z);
function hide(l) { const saw = watched(), hunted = GH.st === 'chase' || GH.st === 'look'; P.hideT = G.t; P.far = 0; P.hide = l; P.wasLight = P.light; P.light = false; P.bx = l.ox; P.bz = l.oz; Snd.door([l.x, 1.2, l.z]); $('slat').classList.add('on'); P.yaw = Math.atan2(-l.fx, -l.fz); P.pitch = 0; if (GH.st === 'chase') { GH.saw = saw; if (!saw) search(l); } P.x = l.x + l.fx * 0.1; P.z = l.z + l.fz * 0.1; if (hunted && !saw) sub('躲好了。等她哼著歌走遠，再出來。', 4); else if (!saw && !G.run.fl.hid) { G.run.fl.hid = 1; sub('躲在裡面，她就找不到你。', 3.5); } }
function unhide() { const l = P.hide; P.hide = null; P.outT = G.t; P.grace = P.far ? G.t + 4 : 0; P.x = l.ox; P.z = l.oz; P.light = P.wasLight; Snd.door([l.x, 1.2, l.z]); $('slat').classList.remove('on'); G.noise = 5; }

/* ================= 玩家 ================= */
function collide(r = 0.22) {
  const f = b => { const cx = clamp(P.x, b.x0, b.x1), cz = clamp(P.z, b.z0, b.z1), dx = P.x - cx, dz = P.z - cz, d = dx * dx + dz * dz; if (d >= r * r) return; if (d > 1e-8) { const l = Math.sqrt(d); P.x = cx + dx / l * r; P.z = cz + dz / l * r; } else { const e = [P.x - b.x0, b.x1 - P.x, P.z - b.z0, b.z1 - P.z], m = e.indexOf(Math.min(...e)); if (m === 0) P.x = b.x0 - r; if (m === 1) P.x = b.x1 + r; if (m === 2) P.z = b.z0 - r; if (m === 3) P.z = b.z1 + r; } };
  for (let k = 0; k < 2; k++) { for (const b of world.solids) if (Math.abs(P.x - (b.x0 + b.x1) / 2) < (b.x1 - b.x0) / 2 + 1 && Math.abs(P.z - (b.z0 + b.z1) / 2) < (b.z1 - b.z0) / 2 + 1) f(b); for (const d of world.doors) if (d.open < 0.55) f(d.box); for (const d of world.stalls) if (d.open < 0.5) f(d.box); }
}
function player(dt) {
  const r = G.run;
  if (keys.has('ArrowLeft')) P.yaw += dt * 2.1; if (keys.has('ArrowRight')) P.yaw -= dt * 2.1;
  let mx = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0) + T0.jx, mz = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) + T0.jy; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
  if (P.hide) { mx = mz = 0; P.yaw = lerpA(P.yaw, Math.atan2(-P.hide.fx, -P.hide.fz), clamp(dt * 2, 0, 1)); }
  const want = (keys.has('ShiftLeft') || keys.has('ShiftRight') || T0.run) && l > 0.3; if (P.stam <= 0) P.tired = 1; if (P.stam > 0.3) P.tired = 0; const run = want && !P.tired && !P.hide;
  P.stam = clamp(P.stam + (run ? -dt / 6.5 : dt / 9), 0, 1); $('stam').classList.toggle('on', P.stam < 0.98); $('stam').firstChild.style.width = P.stam * 100 + '%';
  const sp = run ? 4.3 : 2.35, s = Math.sin(P.yaw), c = Math.cos(P.yaw), tx_ = (mx * c + mz * s) * sp, tz_ = (-mx * s + mz * c) * sp, k = 1 - Math.exp(-dt * 11);
  P.vx += (tx_ - P.vx) * k; P.vz += (tz_ - P.vz) * k; const ox = P.x, oz = P.z; if (!P.hide) { P.x += P.vx * dt; P.z += P.vz * dt; collide(); }
  const mv = Math.hypot(P.x - ox, P.z - oz); P.sp = mv / Math.max(dt, 1e-3); P.dist += mv; P.bob += mv * (run ? 2.5 : 3.1);
  const yard = P.x > 13 && P.x < 34 && P.z > 13 && P.z < 23, stride = run ? 1.25 : 0.85;
  if (P.dist > stride) { P.dist = 0; Snd.step(run, null, yard); G.noise = Math.max(G.noise, run ? 12 : 3); if (G.echo > 0) { G.echo--; const bx = P.x + s * 3, bz = P.z + c * 3; after(0.3, () => Snd.step(false, [bx, 0.1, bz])); if (!G.echo) { after(0.75, () => Snd.step(false, [bx, 0.1, bz])); after(1.2, () => Snd.step(false, [bx, 0.1, bz])); } } }
  if (P.sp < 0.3 && G.echo > 0) { const bx = P.x + s * 2.4, bz = P.z + c * 2.4; G.echo = 0; after(0.35, () => Snd.step(false, [bx, 0.1, bz])); after(0.85, () => Snd.step(false, [bx, 0.1, bz])); }
  if (P.light) r.bat = Math.max(0, r.bat - dt / D().bat); const n = Math.ceil(r.bat * 5); if (n !== player.n) { player.n = n; $('bat').innerHTML = [0, 1, 2, 3, 4].map(i => `<i class="${i < n ? '' : 'off'}"></i>`).join(''); $('bat').classList.toggle('low', n <= 1); if (n === 1) sub('電池快沒了。先關燈省電，找橘紅色的電池。', 4); }
  if (r.bat < 0.72 && !r.fl.bat) { r.fl.bat = 1; save(); sub('手電筒會耗電。桌上和洗手台找得到電池，不用時先關掉。', 5); }
  $('bF').classList.toggle('on', P.light);
  const rm = roomAt(P.x, P.z); if (rm && !r.vis[rm.id]) { r.vis[rm.id] = 1; enter(rm.id, true); } if (rm !== P.room) { P.room = rm; if (rm) enter(rm.id, false); }
  if (cur && cur.hold && (holdE)) { hold += dt; if (Math.random() < dt * 5) Snd.rattle([22.5, 1.1, 34]); if (hold > cur.hold) { hold = 0; endOut(); } } else hold = Math.max(0, hold - dt * 1.5); $('hold').style.display = hold > 0 ? 'block' : 'none'; $('hold').firstChild.style.width = (cur?.hold ? hold / cur.hold : 0) * 100 + '%';
}

/* ================= 她 ================= */
const GH = { x: 23.5, z: 24.5, yaw: 0, st: 'off', path: null, pi: 0, rep: 0, no: 0, lost: 0, wait: 0, tgt: null, n: 0, step: 0, saw: false, gone: 0 };
function wake() { if (GH.st !== 'off') return; spawnAway(14, 30); GH.st = 'patrol'; GH.path = null; if (G.nextRC > 1e8) G.nextRC = G.t + 70; }
function vis(v) { ghost.root.visible = v; }
function spawnAway(a, b) { let best = null, bs = -1e9; for (let i = 0; i < 26; i++) { const w = pick(world.waypoints), x = w[0] + rnd(-1, 1), z = w[1] + rnd(-1, 1), n = near(x, z); if (!n) continue; const px = (n[0] + 0.5) * 0.5, pz = (n[1] + 0.5) * 0.5, d = Math.hypot(px - P.x, pz - P.z), s = (d >= a && d <= b ? 10 : -Math.abs(d - (a + b) / 2)) - (clear(px, pz, P.x, P.z) ? 6 : 0) + Math.random(); if (s > bs) { bs = s; best = [px, pz]; } } GH.x = best[0]; GH.z = best[1]; GH.path = null; GH.no = 0; vis(true); }
function chase() { if (GH.st === 'chase') return; GH.st = 'chase'; GH.lost = 0; GH.saw = false; GH.path = null; GH.rep = 0; Snd.sting(1); G.shake = 0.5; vis(true); if (!G.run.fl.ch) { G.run.fl.ch = 1; sub(D().near ? '跑！先甩開她，再躲進掃具櫃。' : '跑，找掃具櫃躲起來。', 3.4); } }
function hunt() { spawnAway(12, 24); GH.st = 'look'; GH.tgt = [P.x, P.z]; GH.path = null; GH.wait = 0; Snd.whisper(); sub('「你要去哪裡？」', 3, true); if (!set.calm) flash(1); }
function search(l) { GH.st = 'look'; GH.tgt = l && Math.random() < 0.5 ? [l.ox + l.fx * 0.5, l.oz + l.fz * 0.5] : [P.x + rnd(-2.5, 2.5), P.z + rnd(-2.5, 2.5)]; GH.path = null; GH.n = l ? 1 : 2; GH.wait = 0; GH.saw = false; GH.no = Math.min(GH.no, 0.4); } // 不降下來的話，下一瞬間又會當成看到你
function sees() { if (P.hide || G.t < (P.grace || 0)) return 0; const dx = P.x - GH.x, dz = P.z - GH.z, d = Math.hypot(dx, dz), R_ = P.light ? 15 : 6; if (d > R_) return 0; const f = (dx * Math.sin(GH.yaw) + dz * Math.cos(GH.yaw)) / (d || 1); if (f < 0.25 && d > 1.8) return 0; if (!clear(GH.x, GH.z, P.x, P.z)) return 0; return (1.25 - d / R_) * (P.light ? 1.4 : 0.8); }
function follow(dt, sp) {
  if (!GH.path || GH.pi >= GH.path.length) return true; let left = sp * dt;
  for (const d of world.doors) if (!d.want && Math.hypot(d.x - GH.x, d.z - GH.z) < 0.95) { d.want = 1; Snd.door([d.x, 1.2, d.z], GH.st === 'chase'); GH.stall = GH.st === 'chase' ? 0.45 : 0.9; }
  if (GH.stall > 0) { GH.stall -= dt; return false; }
  while (left > 0 && GH.pi < GH.path.length) { const p = GH.path[GH.pi], dx = p[0] - GH.x, dz = p[1] - GH.z, d = Math.hypot(dx, dz); if (d < 0.02) { GH.pi++; continue; } const m = Math.min(left, d); GH.x += dx / d * m; GH.z += dz / d * m; left -= m; GH.yaw = lerpA(GH.yaw, Math.atan2(dx, dz), clamp(dt * 9, 0, 1)); if (m >= d - 1e-4) GH.pi++; } return GH.pi >= GH.path.length;
}
function goTo(x, z) { GH.path = findPath(GH.x, GH.z, x, z); GH.pi = GH.path && GH.path.length > 1 ? 1 : 0; return !!GH.path; }
function her(dt) {
  const n = nPages(), d = Math.hypot(P.x - GH.x, P.z - GH.z), df = D(); GH.d = d;
  if (GH.st === 'off' || GH.st === 'pose' || GH.st === 'gone') {
    const pass = GH.st === 'off' && G.t < G.humT, sx = 32 - (8 - (G.humT - G.t)) * 2.1;
    if (pass) { GH.step += dt; if (GH.step > 0.62) { GH.step = 0; Snd.step(false, [sx, 0.1, 11.3], true); } Snd.humTick(true, sx, 1.5, 11.3, false); } else Snd.humTick(GH.st === 'pose' && !!G.humPose, GH.x, 1.5, GH.z, false, 1.5);
    return;
  }
  const s = sees(), nz = G.noise, blocked = !clear(GH.x, GH.z, P.x, P.z);
  if (GH.st === 'patrol') {
    if (!GH.path) { if (GH.wait > 0) GH.wait -= dt; else { let w = pick(world.waypoints); if (P.hide || G.t - (P.outT || -99) < 12) w = pick(world.waypoints.filter(q => Math.hypot(q[0] - P.x, q[1] - P.z) > 14)) || w; else if (Math.random() < 0.42 + n * 0.08) w = world.waypoints.filter(q => Math.hypot(q[0] - P.x, q[1] - P.z) < 13).sort(() => Math.random() - 0.5)[0] || w; goTo(w[0], w[1]); } }
    else if (GH.no < 0.4 && follow(dt, (1.25 + n * 0.07) * df.sp * (P.hide && GH.d < 16 ? 1.45 : 1))) { GH.path = null; GH.wait = rnd(0.6, 2.6); }
    GH.no = clamp(GH.no + (s > 0 ? s * dt * 1.15 * df.see : -dt * 0.5), 0, 1); if (GH.no > 0.4) GH.yaw = lerpA(GH.yaw, Math.atan2(P.x - GH.x, P.z - GH.z), clamp(dt * 3, 0, 1));
    if (GH.no >= 1) chase(); else if (nz > 0 && d < nz * (blocked ? 0.8 : 1) && !P.hide) { GH.st = 'look'; GH.tgt = [P.x + rnd(-1, 1), P.z + rnd(-1, 1)]; GH.path = null; GH.n = 1; GH.wait = 0; }
    GH.gone = d > 24 ? GH.gone + dt : 0; if (GH.gone > 14 && blocked) { GH.gone = 0; spawnAway(13, 20); }
  } else if (GH.st === 'look') {
    if (!GH.path && GH.tgt) { goTo(...GH.tgt); GH.tgt = null; if (!GH.path) GH.st = 'patrol'; }
    if (GH.path && follow(dt, (1.95 + n * 0.12) * df.sp)) { GH.path = null; GH.wait = rnd(2, 3.4); }
    if (!GH.path && !GH.tgt) { GH.wait -= dt; GH.yaw += Math.sin(G.t * 1.7) * dt * 1.5; if (GH.wait <= 0) { if (GH.n-- > 0) GH.tgt = [GH.x + rnd(-5, 5), GH.z + rnd(-5, 5)]; else { GH.st = 'patrol'; GH.wait = 0; } } }
    GH.no = clamp(GH.no + (s > 0 ? s * dt * 2.4 * df.see : -dt * 0.35), 0, 1); if (GH.no >= 0.85) chase(); if (nz > 0 && d < nz && !P.hide && Math.random() < dt * 6) { GH.tgt = [P.x, P.z]; GH.path = null; }
  } else if (GH.st === 'chase') {
    GH.lost = blocked && !(P.hide && GH.saw) ? GH.lost + dt : 0; GH.rep -= dt; if (GH.rep <= 0 && GH.lost < 2.4) { GH.rep = 0.28; const t = P.hide ? [P.hide.ox, P.hide.oz] : [P.x, P.z]; if (!goTo(...t)) GH.lost += 1; }
    const v = (3.2 + n * 0.14 + (G.run.key ? 0.15 : 0)) * df.sp; if (follow(dt, v) && !P.hide && !blocked && d < 1.8) { GH.x += (P.x - GH.x) / d * v * dt; GH.z += (P.z - GH.z) / d * v * dt; }
    if (GH.lost > 5.2) search(); if ((d < 0.92 && !blocked && !P.hide) || (P.hide && GH.saw && d < 1.35)) return caught(P.hide && GH.saw);
  }
  // 說「可以出來」就要真的可以：她看不到櫃子前面，而且已經離開一段路
  if (P.hide && !P.far) { P.clr = GH.st === 'patrol' && GH.no < 0.4 && G.t - P.hideT > 3 && (d > 16 || (d > 7 && !clear(GH.x, GH.z, P.hide.ox, P.hide.oz))) ? (P.clr || 0) + dt : 0; if (P.clr > 0.8) { P.far = 1; sub('她哼著歌走遠了，可以出來。', 3); } }
  GH.step += dt; if (GH.st === 'chase' && GH.step > 0.27) { GH.step = 0; Snd.step(true, [GH.x, 0.1, GH.z], true); } else if (GH.st !== 'chase' && GH.path && GH.no < 0.4 && GH.step > 0.62) { GH.step = 0; Snd.step(false, [GH.x, 0.1, GH.z], true); }
  const sing = GH.st === 'patrol' && GH.no < 0.4; if (GH.sing && !sing && d < 20) { Snd.gasp([GH.x, 1.5, GH.z]); G.hushT = G.t + 2; } GH.sing = sing;
  Snd.humTick(GH.st === 'patrol' && GH.no < 0.4, GH.x, 1.5, GH.z, blocked);
}
const inView = (x, z, y = 1.4, m = 0.95) => { const v = inView.v || (inView.v = new T.Vector3()); v.set(x, y, z).project(cam); return v.z < 1 && Math.abs(v.x) < m && Math.abs(v.y) < 1.1 && (x - P.x) * -Math.sin(P.yaw) + (z - P.z) * -Math.cos(P.yaw) > 0; };

/* ---- 點名 ---- */
function rollCall() {
  const r = G.run; G.rc = 1; GH.st = 'gone'; vis(false); G.nextRC = 1e9; const bl = Snd.bell() || 6.5; sub('（鐘聲）', 4, true); if (!set.calm) flash(0.6);
  if (r.diff === 0 || !r.fl.rc) after(3.2, () => sub('守則第三條：關燈，站好，不要動。', 4)); r.fl.rc = 1;
  let t = bl; after(t, () => sub('「現在開始點名。」', 1.6, true)); t += 1.8; const Z = n => { const u = '零一二三四五六七八九', a = n / 10 | 0, b = n % 10; return (a > 1 ? u[a] : '') + (a ? '十' : '') + (b ? u[b] : ''); };
  for (let i = 1; i <= 31; i++) { const gap = i < 4 ? 0.62 : i < 29 ? 0.15 : 0.8; after(t, () => { sub(Z(i) + '號', 1.2, true); Snd.num(i, i < 4 || i > 28 ? 1 : 2.6, i > 28 ? 0.9 : 1); }); t += gap; }
  t += 1; after(t, () => { sub('「三　十　二　號。」', 4.4, true); Snd.num(32, 0.42, 0.7); }); after(t + 0.6, () => { G.rc = 2; stand(); }); after(t + 4.8, () => { if (G.rc !== 2) return; G.rc = 0; rim.intensity = 0; vis(false); sub('「……缺席。」', 2.6, true); if (!set.calm) flash(0.35); GH.st = 'patrol'; spawnAway(15, 28); G.nextRC = G.t + rnd(...D().rc); });
}
function stand() { // 你站著不動的時候，她就站在你面前
  if (P.hide) return; for (const [r, a] of [[2.3, 0], [2, 0.3], [2, -0.3], [1.6, 0], [1.5, 0.6], [1.5, -0.6]]) { const x = P.x - Math.sin(P.yaw + a) * r, z = P.z - Math.cos(P.yaw + a) * r; if (world.solids.some(b => x > b.x0 - 0.2 && x < b.x1 + 0.2 && z > b.z0 - 0.2 && z < b.z1 + 0.2) || !clear(P.x, P.z, x, z)) continue; after(0.9, () => { if (G.rc !== 2) return; GH.st = 'pose'; GH.x = x; GH.z = z; GH.yaw = Math.atan2(P.x - x, P.z - z); vis(true); rim.position.set(x + Math.cos(GH.yaw) * 0.7, 2.1, z - Math.sin(GH.yaw) * 0.7); rim.intensity = 0.3; Snd.whisper([x, 1.5, z]); G.fear = 1; }); return; }
}
function rollCheck() { if (G.rc !== 2) return; if (P.hide || (!P.light && P.sp < 0.35)) return; G.rc = 0; rim.intensity = 0; sub('「……有。」', 2.4, true); spawnAway(8, 14); chase(); G.nextRC = G.t + rnd(...D().rc); }

/* ================= 事件 ================= */
function flash(k) { if (set.calm) { G.flash = Math.max(G.flash, 0.16 * k); return; } G.flash = k; after(0.11, () => G.flash = 0.12 * k); after(0.19, () => G.flash = 0.85 * k); }
// 第一次看見她：先聽到歌聲，閃電一亮，唱歌的人就站在對面；然後歌聲突然斷掉
function firstSight() {
  const r = G.run, st = GH.st, W = world; let n = null; // 站在中庭的雨裡，就在你看的方向；避開銅像和榕樹
  for (const d of [6.5, 5.5, 7.5, 8.5, 4.8]) { for (const a of [0, 0.14, -0.14, 0.28, -0.28]) { const x = P.x - Math.sin(P.yaw + a) * d, z = P.z - Math.cos(P.yaw + a) * d; if (x > 14 && x < 33 && z > 14.2 && z < 21.8 && Math.hypot(x - W.statue.x, z - W.statue.z) > 1.9 && Math.hypot(x - 29, z - 18) > 2.4) { n = [x, z]; break; } } if (n) break; }
  if (!n) return;
  if (st !== 'off' && st !== 'patrol') return; r.fl.app = 1; G.nextL = G.t + 30; const ox = GH.x, oz = GH.z; Object.assign(GH, { st: 'pose', x: n[0], z: n[1], yaw: Math.atan2(P.x - n[0], P.z - n[1]) }); vis(false); G.humPose = 1; sub('（中庭有人在哼歌）', 3);
  after(2.4, () => { vis(true); rim.position.set(n[0] + (P.x - n[0]) * 0.22, 2.3, n[1] + (P.z - n[1]) * 0.22); rim.intensity = 1.5; flash(1); Snd.thunder(0.5); sub('唱歌的人是她。', 3); });
  after(5.6, () => { G.humPose = 0; Snd.gasp([n[0], 1.5, n[1]]); G.hushT = G.t + 2.5; sub('歌聲停了。她看到你了。', 3); });
  after(7, () => { rim.intensity = 0; flash(0.5); Object.assign(GH, { st, x: ox, z: oz, path: null }); vis(st !== 'off'); });
}
function lightning() {
  G.nextL = G.t + rnd(14, 34); const k = rnd(0.5, 1.1); flash(k); Snd.thunder(1.6 - k); const r = G.run, lookYard = inView(23.5, 18, 1.4, 0.7) && !(roomAt(P.x, P.z)) && G.rc === 0;
  if (lookYard && (GH.st === 'off' || (GH.st === 'patrol' && GH.d > 15)) && r.fl.app && Math.random() < 0.35) { // 對面走廊站著一個人
    const n = P.z < 13 ? [clamp(P.x + rnd(-3, 3), 15, 32), 24.2] : P.z > 23 ? [clamp(P.x + rnd(-3, 3), 15, 32), 11.8] : P.x < 13 ? [35.2, clamp(P.z, 14, 22)] : [11.8, clamp(P.z, 14, 22)]; const old = { ...GH }; r.fl.app = 1; Object.assign(GH, { st: 'pose', x: n[0], z: n[1], yaw: Math.atan2(P.x - n[0], P.z - n[1]) }); vis(true); rim.position.set(n[0], 2.4, n[1]); rim.intensity = 0.5; Snd.swell(1.3);
    after(1.5, () => { if (GH.st !== 'pose') return; rim.intensity = 0; flash(0.5); Object.assign(GH, { st: old.st, x: old.x, z: old.z, path: null }); vis(old.st !== 'off'); Snd.sting(0.45); });
  }
}
function enter(id, first) {
  const r = G.run, n = nPages();
  if (id === 'music' && first) { [0, 3, 2].forEach((s, i) => after(1 + i * 0.7, () => Snd.piano(s - 2, world.piano, 0.4))); after(3.4, () => sub('琴椅還是溫的。', 2.6)); }
  if (id === 'wc') { P.drip = G.t; if (first) after(4, () => { const s = world.stalls[3]; if (!s.want) { Snd.knock([s.x, 1.1, s.z], 3); } }); }
  if (id === 'health' && n >= 2 && !r.fl.body && r.fl.bodySeen) { r.fl.body = 1; world.body.visible = false; after(0.8, () => { sub('床上的人不見了。', 3); Snd.swell(1.5); }); } if (id === 'health') r.fl.bodySeen = 1;
  if (id === 'c2' && n >= 2 && !r.fl.turn) { r.fl.turn = 1; after(0.3, () => { Snd.sting(0.6); sub('所有的椅子，都轉向了最後一排。', 3.5); }); }
  if (id === 'store' && first) after(1.4, () => sub('牆上寫滿了同一個字。', 3)); if (id === 'c3' && first) after(1.6, () => sub('有人在這張桌上放了花。', 3));
  if (id === 'yard' && first) after(1, () => Snd.whisper([29, 1.6, 18]));
}
function setStage() { // 隨著缺頁變多，學校也跟著改變
  const n = nPages(); const t = n >= 2; world.chairsA.forEach(m => m.visible = !t); world.chairsB.forEach(m => m.visible = t); world.window2.visible = n >= 1; world.body.visible = !G.run.fl.body;
  world.chalk('b2', (g, ck) => { if (n < 2) { ck(g, '晚自習', 60, 172, 104, 0.8); ck(g, '應到　31', 440, 118, 72, 0.9); ck(g, '實到　32', 440, 216, 72, 0.98, -0.02, '#ee7f6a'); ck(g, '十月三十日　星期四', 760, 60, 28, 0.7); ck(g, '保持安靜', 836, 260, 34, 0.55); } else if (n < 4) ck(g, '你是幾號？', 180, 190, 130, 0.92, -0.03); else { ck(g, '唸我的名字', 180, 190, 130, 0.95, 0.02, '#e58a78'); } });
}
function statue() { const s = world.statue; if (inView(s.x, s.z, 1.6, 1.25) && Math.hypot(P.x - s.x, P.z - s.z) < 30 && !P.hide) return; const a = Math.atan2(P.x - s.x, P.z - s.z), n = nPages(); s.head.rotation.y = clamp(Math.atan2(Math.sin(a - s.g.rotation.y), Math.cos(a - s.g.rotation.y)), -1.9, 1.9) * (n ? 1 : 0.4);
  if (n >= 2 && G.t > (s.nx || 0) && Math.hypot(P.x - s.x, P.z - s.z) > 9) { s.nx = G.t + rnd(40, 75); const c = [[12, 12], [35, 12], [35, 24], [12, 24], [18, 18], [20.2, 27.2], [22.9, 14.2], [25, 24.9]].filter(p => { const d = Math.hypot(p[0] - P.x, p[1] - P.z); return d > 8 && d < 24 && !clear(p[0], p[1], P.x, P.z); }); if (c.length) { const p = pick(c); s.x = p[0]; s.z = p[1]; s.g.position.set(p[0], 0, p[1]); s.g.rotation.y = Math.atan2(P.x - p[0], P.z - p[1]); s.head.rotation.y = 0; Object.assign(world.statueBox, { x0: p[0] - 0.45, x1: p[0] + 0.45, z0: p[1] - 0.45, z1: p[1] + 0.45 }); } } }
// 歌聲提示：波紋在哪一側，她就在哪一側；停了就變紅
function cue() {
  const e = $('hum'), sing = GH.st === 'patrol' && GH.no < 0.4, hunt_ = GH.st === 'chase' || GH.st === 'look' || (GH.st === 'patrol' && GH.no >= 0.4), on = set.cue && G.run.diff < 2 && G.rc === 0 && ((sing && GH.d < 19) || (hunt_ && GH.d < 17));
  e.classList.toggle('on', on); if (!on) return; const dx = GH.x - P.x, dz = GH.z - P.z, l = Math.hypot(dx, dz) || 1, sx = (dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / l, fw = (-dx * Math.sin(P.yaw) - dz * Math.cos(P.yaw)) / l;
  e.classList.toggle('bad', !sing); e.style.setProperty('--x', (cue.x = (cue.x || 0) + (sx - (cue.x || 0)) * 0.15).toFixed(3)); e.style.setProperty('--n', clamp(1.25 - l / 19, 0.35, 1).toFixed(2));
  const t = sing ? (fw < -0.35 ? '她在你身後哼歌' : '她在哼歌') + (l < 7 ? '，很近' : '') : GH.st === 'chase' ? '她看到你了' : '歌聲停了'; if (cue.t !== t) { cue.t = t; e.lastElementChild.textContent = t; }
  const f = G.run.fl; if (sing && l < 14 && !f.h1) { f.h1 = 1; sub('她在附近哼歌，還沒發現你。別跑，慢慢繞開。', 4.5); } if (!sing && GH.st !== 'chase' && (f.h2 || 0) < 2 && cue.w) { f.h2 = (f.h2 || 0) + 1; sub('歌聲停了，快找掃具櫃躲起來。', 3); } cue.w = sing;
}
function director(dt) {
  const r = G.run; r.time += dt; goal(); cue(); if (P.room?.id === 'c2' && G.rc === 0 && (G.t | 0) !== director.s) { director.s = G.t | 0; Snd.tick([19.14, 2.6, 6], director.s % 2); } if (G.t > G.nextL) lightning(); if (G.t > G.nextRC && G.rc === 0 && !G.ui && (GH.st === 'patrol')) rollCall(); rollCheck();
  if (!r.fl.app && r.fl.note && G.rc === 0 && G.t > (G.humT || 0) && !roomAt(P.x, P.z) && inView(23.5, 18, 1.4, 0.6)) firstSight();
  if (Math.random() < dt / 38 && !roomAt(P.x, P.z) && P.sp > 1.5 && GH.st !== 'chase' && !G.echo && r.fl.app) G.echo = 5 + (Math.random() * 4 | 0);
  if (P.room?.id === 'wc' && Math.random() < dt * 0.8) Snd.drip([rnd(5.5, 8.5), 0.9, 18.4]); if (Math.random() < dt / 55 && GH.st === 'patrol') { const a = Math.random() * 6.3; Snd.whisper([P.x + Math.cos(a) * 1.2, 1.5, P.z + Math.sin(a) * 1.2]); } if (Math.random() < dt / 70 && !r.key && GH.st !== 'chase') Snd.piano(pick([-7, 0, 3]), world.piano, 0.35);
  if (r.key && GH.st === 'patrol' && Math.random() < dt / 9) { GH.st = 'look'; GH.tgt = [P.x, P.z]; GH.path = null; GH.n = 1; }
}

/* ================= 流程 ================= */
function reset() { G.tasks = []; G.humPose = 0; G.humT = 0; G.hushT = 0; GH.sing = false; P.outT = -99; P.grace = 0; G.rc = 0; G.stuck = 0; G.echo = 0; G.noise = 0; G.fear = 0; G.hit = 0; G.shake = 0; hold = 0; rim.intensity = 0; scareL.intensity = 0; post.uniforms.white.value = 0; GH.st = 'off'; GH.no = 0; vis(false); ghost.face(false); ghost.body.scale.setScalar(1); P.hide = null; $('slat').classList.remove('on'); Object.assign(P, { x: 22.75, z: 5.03, yaw: 2.05, pitch: -0.32, vx: 0, vz: 0, stam: 1, light: true, sp: 0, room: null, flick: 0, dist: 0 }); player.n = -1; scan.l = 0; world.doors.forEach(d => d.want = d.open = 0); world.tubes.forEach(t => t.on = 0); keys.clear(); holdE = false; T0.jx = T0.jy = 0; }
function begin(fresh) {
  $('title').classList.remove('on'); black(1, 0.5); const r = G.run;
  setTimeout(() => {
    reset(); G.st = 'play'; $('hud').classList.add('on'); r.at.forEach(([k, i], n) => { const p = world.spots[k][i % world.spots[k].length]; pages[n].position.set(p[0], p[1] + 0.006, p[2]); pages[n].visible = !r.got[n]; }); batts.forEach((m, i) => m.visible = !r.bt[i]); world.statue.x = 18; world.statue.z = 18; world.statue.g.position.set(18, 0, 18); Object.assign(world.statueBox, { x0: 17.55, x1: 18.45, z0: 17.55, z1: 18.45 }); world.gate.position.x = 22.5; setStage(); goal.k = goal.g = ''; goal(); r.vis.c2 = 1; G.nextL = G.t + (fresh ? 17 : 6); G.nextRC = 1e9;
    if (fresh) { G.humT = 0; if (!set.calm) flash(0.8); Snd.thunder(0.35); after(5.2, () => Snd.door([27, 1.2, 25.9], true)); after(9, () => { G.humT = G.t + 8; sub('（有人從教室外面走過去，邊走邊哼歌）', 5); }); sub('……', 2); after(2.2, () => sub('你在教室裡醒來。其他人都走了。', 4)); } else resume();
    black(0, 3); lock();
  }, 600);
}
function resume() { const r = G.run, n = nPages(); if (n || r.fl.gate || r.fl.box) { after(9, wake); G.nextRC = G.t + 60; } goal(); }
function caught(dragged) {
  if (G.st !== 'play') return; const r = G.run; G.st = 'dead'; G.deadT = 0; G.tasks = []; G.rc = 0; $('slat').classList.remove('on'); $('hud').classList.remove('on'); $('hum').classList.remove('on'); Snd.humTick(false, 0, 0, 0); Snd.mix({ chase: 0 }); Snd.scream(); ghost.face(true); vis(true); r.lives--; r.died++; save();
  setTimeout(() => { black(1, 0.02); scareL.intensity = 0; }, 1350);
  setTimeout(() => { if (G.st !== 'dead') return; if (r.lives <= 0) return ending('lost'); reset(); G.st = 'play'; $('hud').classList.add('on'); G.nextL = G.t + 8; r.bat = Math.max(r.bat, 0.45); setStage(); black(0, 3); if (dragged) after(5, () => sub('剛才她就在你背後，看著你躲進櫃子。下次先拉開距離再躲。', 5)); sub(r.diff ? `你又回到教室裡。她還會再點你${['', '最後一', '兩'][r.lives]}次。` : '你又回到教室裡。', 4.5); resume(); }, 3600);
}
function endOut() { G.st = 'end'; G.tasks = []; $('hud').classList.remove('on'); vis(false); Snd.mix({ chase: 0, drone: 0 }); Snd.rattle(); Snd.door(null, true); G.white = 1; setTimeout(() => ending('out'), 2600); }
function endName() {
  G.tasks = []; G.rc = 0; G.nextRC = 1e9; G.nextL = 1e9; G.st = 'scene'; $('obj').classList.remove('on'); $('hum').classList.remove('on'); $('hud').classList.add('on'); $('tip').classList.remove('on'); $('bE').classList.remove('on'); const [sx, sz] = world.seat32; Object.assign(P, { x: 20.0, z: 6, light: false }); P.lookAt = [sx, sz]; Snd.mix({ chase: 0 }); GH.st = 'pose'; GH.x = sx + 0.42; GH.z = sz; GH.yaw = -Math.PI / 2; vis(true); rim.position.set(sx - 0.6, 2.2, sz + 0.6); rim.intensity = 0.4; Snd.swell(2);
  after(1.8, () => sub('「三十二號，許念雨。」', 3.4)); after(5.4, () => { sub('「……有。」', 3.6); Snd.pad([0, 3, 7, 12], 8); world.tubes.forEach(t => { if (Math.hypot(t.x - 23.5, t.z - 6) < 2) t.on = 1; }); rim.intensity = 0.9; G.raise = 1; }); after(8, () => Snd.bell(true)); after(10, () => { vis(false); rim.intensity = 0; Snd.pad([0, 4, 7, 11, 14], 9, 0.08); G.white = 0.28; }); after(14, () => ending('name'));
}
function ending(k) {
  G.st = 'end'; const r = G.run, en = store.get('ends', {}); en[k] = 1; store.set('ends', en); store.del('save'); document.exitPointerLock?.(); $('hud').classList.remove('on'); $('eT').textContent = ENDS[k][0]; $('eB').textContent = ENDS[k][1]; const m = r.time / 60 | 0, s = r.time % 60 | 0; $('eS').textContent = `難度${D().n}，用了 ${m} 分 ${s} 秒，被點到 ${r.died} 次。結局 ${Object.keys(en).length} / 3。` + (k === 'out' ? '門外不是唯一的出口：她要的是有人唸對她的名字。' : ''); $('end').classList.toggle('dawn', k === 'name'); $('end').classList.add('on'); Snd.mix({ rain: k === 'name' ? 0.04 : 0.1, drone: k === 'name' ? 0 : 0.3, chase: 0 }); Snd.humTick(false, 0, 0, 0); G.run = null; G.raise = 0; $('eA').focus({ preventScroll: true });
}
function toTitle() { reset(); G.st = 'title'; G.run = null; G.white = 0; P.lookAt = null; $('hud').classList.remove('on'); black(0, 1.6); $('title').classList.add('on'); $('cont').hidden = !store.get('save', null); const e = Object.keys(store.get('ends', {})).length; $('unl').textContent = e ? `　已看過 ${e} / 3 個結局。` : ''; showDiff(); world.tubes.forEach(t => t.on = 0); Snd.mix({ chase: 0, drone: 0.25, rain: 0.2 }); }

/* ================= 每一格 ================= */
function logic(dt) {
  G.t += dt; for (let i = 0; i < G.tasks.length; i++) if (G.tasks[i].t <= G.t) { const f = G.tasks[i].f; G.tasks.splice(i--, 1); f(); }
  if (G.st !== 'play' || G.ui) return; player(dt); if (G.st === 'play') her(dt); if (G.st === 'play') { director(dt); scan(); statue(); } G.noise = 0;
  // 手電筒照到的距離：貼近牆面時調暗，避免過曝
  const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); let w = 0.4; for (; w < 3.4; w += 0.3) if (!clear(P.x, P.z, P.x + fx * w, P.z + fz * w)) break; frame.dw += (w - frame.dw) * clamp(dt * 6, 0, 1);
}
const tmp = new T.Vector3(), lookS = new T.Vector3(0, 0, -1);
function frame(now) {
  requestAnimationFrame(frame); const ms = Math.min(now - (frame.l || now), 200); frame.l = now; const dt = Math.min(ms / 1000, 0.05); adapt(ms); const live = !G.ui && !(document.hidden);
  if (live) logic(dt); else if (G.st === 'play') Snd.humKeep();
  if (G.st === 'play' && live && Snd.ok && !Snd.live && now - (frame.w || 0) > 5000) { frame.w = now; sub('點一下畫面，把聲音打開。', 3); }
  if (live) { U.time.value = G.t % 1000; U.moon.value += ((G.st === 'title' ? 2.1 : G.st === 'play' && !P.light ? (P.hide ? 3 : 1.9) : 1) - U.moon.value) * clamp(dt * 1.6, 0, 1); hemi.intensity = 0.09 + U.moon.value * 0.05; }
  if (G.subEnd && G.t > G.subEnd) { $('sub').classList.remove('on'); G.subEnd = 0; }
  // 門
  world.doors.forEach(d => { if (Math.abs(d.want - d.open) > 0.001) { d.open += clamp(d.want - d.open, -dt * 2.6, dt * 2.6); const p = d.mid + d.slide * d.open; d.ax === 'x' ? d.m.position.x = p : d.m.position.z = p; } else if (d.ax === 'x' ? d.m.position.x !== d.mid + d.slide * d.open : d.m.position.z !== d.mid + d.slide * d.open) { const p = d.mid + d.slide * d.open; d.ax === 'x' ? d.m.position.x = p : d.m.position.z = p; } });
  world.stalls.forEach(d => { d.open += clamp(d.want - d.open, -dt * 2, dt * 2); d.m.rotation.y = -d.open * 1.45; });

  { const k = 0.5 + 0.5 * Math.sin(G.t * 3.2); batts.forEach(m => m.visible && (m.material.emissiveIntensity = 0.25 + k * 0.5)); pages.forEach(m => m.visible && (m.material.emissiveIntensity = 0.28 + k * 0.4)); }
  // 恐懼值
  const near_ = G.st === 'play' && ghost.root.visible ? clamp(1.15 - GH.d / 13, 0, 1) : 0, want = G.st === 'play' ? Math.max(near_ * (GH.st === 'chase' ? 1 : 0.6), GH.st === 'chase' ? 0.55 : 0, G.rc === 2 ? 0.8 : G.rc ? 0.35 : 0) : 0; G.fear += (want - G.fear) * clamp(dt * 2, 0, 1);
  if (G.st === 'play' && live) { G.hb = (G.hb || 0) - dt; if (G.fear > 0.18 && G.hb <= 0) { Snd.heart(0.35 + G.fear * 0.85); G.hb = 1.15 - G.fear * 0.68; } if (ghost.root.visible && GH.st !== 'pose' && GH.d < 13 && inView(GH.x, GH.z) && clear(P.x, P.z, GH.x, GH.z)) { if (G.t - G.seen > 14) { Snd.sting(clamp(1 - GH.d / 18, 0.3, 0.8)); G.shake = 0.35; } G.seen = G.t; } }
  if (Snd.ok && (G.mx = (G.mx || 0) - dt) < 0 && !['end'].includes(G.st)) { G.mx = 0.15; const inR = roomAt(P.x, P.z), y = inR?.id === 'yard'; const singing = GH.st === 'patrol' && GH.no < 0.4, early = GH.st === 'off' ? 1.5 : singing && GH.d < 20 ? 0.5 + clamp((GH.d - 12) / 16, 0, 0.5) : 1; if (G.st === 'title') Snd.mix({ rain: 0.42, drone: 0.25, chase: 0 }); else Snd.mix({ rain: G.rc === 2 || G.t < (G.hushT || 0) ? 0.05 : y ? 0.55 : (inR ? 0.2 : 0.3) * early, drone: G.rc === 2 ? 0.05 : 0.32 + G.fear * 0.5, chase: G.st === 'play' && GH.st === 'chase' ? clamp(0.5 - GH.lost * 0.06, 0.12, 0.42) : 0 }); Snd.fear(G.fear); }

  // 攝影機
  let ex = P.x, ez = P.z, ey = 1.55 + Math.sin(P.bob * 2) * 0.022 * clamp(P.sp / 2, 0, 1.6), yaw = P.yaw, pit = P.pitch;
  G.shake = Math.max(0, G.shake - dt * 1.2); const sk = (G.shake * 0.02 + G.fear * 0.0035) * (set.calm ? 0.4 : 1);
  if (G.st === 'title' || G.st === 'load') { ex = 34.6; ez = 11.75; yaw = Math.PI / 2 - 0.05 + Math.sin(G.t * 0.13) * 0.03; pit = -0.01 + Math.sin(G.t * 0.21) * 0.01; ey = 1.5; const on = G.t % 9; GH.x = 24.2; GH.z = 11.5; GH.yaw = Math.PI / 2; vis(on > 1.2 && on < 8.4); P.flick = 0; Snd.humTick(false, GH.x, 1.5, GH.z, false); }
  if (G.st === 'scene' && P.lookAt) { P.yaw = lerpA(P.yaw, Math.atan2(-(P.lookAt[0] - P.x), -(P.lookAt[1] - P.z)), clamp(dt * 2.2, 0, 1)); P.pitch += (-0.03 - P.pitch) * clamp(dt * 2, 0, 1); yaw = P.yaw; pit = P.pitch; }
  if (G.st === 'dead') { G.deadT += dt; const k = clamp(G.deadT / 0.16, 0, 1); pit = P.pitch * (1 - k); }
  cam.position.set(ex, ey, ez); cam.rotation.set(pit + (Math.random() - 0.5) * sk, yaw + (Math.random() - 0.5) * sk, Math.sin(P.bob) * 0.004 * clamp(P.sp, 0, 3)); P.eye = ey; cam.updateMatrixWorld();
  Snd.listener(ex, ey, ez, -Math.sin(yaw), -Math.cos(yaw));

  // 她
  if (ghost.root.visible) {
    if (G.st === 'dead') { const t = G.deadT, c = set.calm ? 0.3 : 1, dd = 0.62 - clamp(t / 0.9, 0, 1) * 0.27, jx = (Math.random() - 0.5) * 0.035 * c, jy = (Math.random() - 0.5) * 0.035 * c, y = P.yaw; ghost.root.position.set(ex - Math.sin(y) * dd + Math.cos(y) * jx, ey - 1.56 + jy, ez - Math.cos(y) * dd - Math.sin(y) * jx); ghost.root.rotation.y = y; ghost.body.rotation.set(0, 0, 0); ghost.body.position.set(0, 0, 0); ghost.head.rotation.set(0.02, (Math.random() - 0.5) * 0.12 * c, Math.sin(t * 34) * 0.1 * c); ghost.arms.forEach(a => { a.up.rotation.set(-0.95, 0, a.s * 0.3); a.lo.rotation.x = -1.35; a.hand.rotation.set(0.5 + Math.random() * 0.3, 0, 0); }); scareL.position.set(ex - Math.sin(y) * 0.05, ey - 0.22, ez - Math.cos(y) * 0.05); scareL.intensity = (set.calm ? 0.8 : Math.random() < 0.14 ? 0.12 : rnd(0.7, 1.1)); G.hit = (t < 0.12 ? 0.5 : 0.09) * c; }
    else { ghost.root.position.set(GH.x, 0, GH.z); ghost.root.rotation.y = GH.yaw; ghost.pose(G.t, GH.st === 'chase' ? 'chase' : 'idle'); if (GH.st === 'pose' && !G.raise) { ghost.head.rotation.x = 0.1; } if (G.raise) { ghost.arms[1].up.rotation.set(-2.85, 0, 0.12); ghost.arms[1].lo.rotation.x = -0.1; ghost.head.rotation.set(-0.04, 0, 0); } }
  }
  G.hit = G.st === 'dead' ? G.hit : Math.max(0, G.hit - dt * 2);

  // 燈光
  let li = 0; if (G.st === 'play' && P.light) { const b = G.run.bat; li = b <= 0 ? 0.2 : b < 0.16 ? (Math.random() < 0.1 ? 0.25 : 0.72) : 1; if (ghost.root.visible && GH.d < 7 && Math.random() < (set.calm ? 0.02 : 0.16)) li *= rnd(0.1, 0.6); if (P.flick > 0) { P.flick -= dt; li *= Math.random() < 0.45 ? 0.12 : 0.7; } if (G.rc === 1 && !set.calm && Math.random() < 0.08) li *= 0.4; }
  frame.li = (frame.li ?? 0) + (li - (frame.li ?? 0)) * clamp(dt * 40, 0, 1); spot.intensity = 3.9 * frame.li * clamp(0.45 + frame.dw * 0.2, 0.5, 1); spot.visible = frame.li > 0.01; dust.material.uniforms.k.value = frame.li * 0.5; dust.material.uniforms.c.value.copy(cam.position);
  cam.getWorldDirection(tmp); lookS.lerp(tmp, clamp(dt * 13, 0, 1)).normalize(); spot.position.set(ex + Math.cos(yaw) * 0.2, ey - 0.2 + Math.sin(P.bob) * 0.008, ez - Math.sin(yaw) * 0.2); spot.target.position.copy(cam.position).addScaledVector(lookS, 6); spot.target.updateMatrixWorld();
  U.flash.value += (G.flash - U.flash.value) * clamp(dt * 30, 0, 1); G.flash = Math.max(0, G.flash - dt * 1.4); if (G.st === 'title' && G.t > G.nextL) { G.nextL = G.t + rnd(7, 16); flash(0.6); Snd.thunder(1.2); } scene.background.setRGB(0.0016 + U.flash.value * 0.16, 0.0026 + U.flash.value * 0.2, 0.004 + U.flash.value * 0.27);
  { // 會閃的燈管：廁所、標題畫面、最後的教室
    let tb_ = null; if (G.st === 'title') tb_ = world.tubes.find(t => Math.abs(t.x - 23.2) < 0.2 && t.z === 11.5); else if (G.st === 'scene') tb_ = world.tubes.find(t => t.on); else if (P.x < 13 && P.z > 17) tb_ = world.tubes.find(t => t.x === 6 && t.z === 22); else if (P.x > 30 && P.z < 18) tb_ = world.tubes.find(t => t.x === 35.5 && t.z === 15);
    if (tb_ !== frame.tb) { if (frame.tb) frame.tb.m.material.color.set(0x3a3f3c); frame.tb = tb_; } let v = 0; if (tb_ && G.rc !== 2) { frame.fk = Math.random() < (set.calm ? 0.01 : 0.12) ? rnd(0, 1) : frame.fk ?? 1; v = G.st === 'scene' ? 1 : (Math.sin(G.t * 1.7) + Math.sin(G.t * 0.63) > -0.7 ? 0.35 + frame.fk * 0.65 : 0.05); if (G.st === 'title') v = GH.st && (G.t % 9 < 1.2 || G.t % 9 > 8.4) ? 0.04 : v; tubeL.position.set(tb_.x, 2.6, tb_.z); tb_.m.material.color.setRGB(0.05 + v * 1.4, 0.06 + v * 1.55, 0.05 + v * 1.45); Snd.buzz(tb_.x, tb_.z, v * 0.05); } else Snd.buzz(0, 0, 0); tubeL.intensity = v * 0.85;
  }
  if (G.white > post.uniforms.white.value) post.uniforms.white.value = Math.min(G.white, post.uniforms.white.value + dt * 0.45);
  frame.zm = G.st === 'scene' ? (frame.zm ?? 0) + (0.56 - (frame.zm ?? 0)) * clamp(dt * 0.45, 0, 1) : 0; cam.fov = G.fov * (1 - frame.zm) + (GH.st === 'chase' && G.st === 'play' ? 5 : 0) * G.fear; cam.updateProjectionMatrix();
  post.uniforms.fear.value = G.fear * (set.calm ? 0.4 : 0.85); post.uniforms.hit.value = G.hit; ren.setRenderTarget(rt); ren.render(scene, cam); ren.setRenderTarget(null); ren.render(postMesh, postCam);
}

frame.dw = 3;
async function boot() {
  try { initGL(); } catch (e) { $('lt').textContent = '這個瀏覽器無法顯示 3D 畫面，請換一個瀏覽器或開啟硬體加速。'; return; }
  const chars = '晚自習應到實席安靜對不起你是幾號唸我的名字有緊急出口鑰匙箱二年一班三音樂教室廁所保健體育器材務處圖書川堂榮譽榜學園地公布欄本月輕聲慢步走廊可奔跑她會聽見十星期四持';
  try { await Promise.race([Promise.all([document.fonts.load('700 40px "LXGW WenKai TC"', chars), document.fonts.load('400 40px "LXGW WenKai TC"', chars)]), new Promise(r => setTimeout(r, 4500))]); } catch { }
  makeTextures(); makeMaterials(); buildWorld(scene); ghost = makeGhost(); scene.add(ghost.root);
  for (let i = 0; i < 4; i++) { const m = makePage(); m.visible = false; m.rotation.z = rnd(-0.6, 0.6); scene.add(m); pages.push(m); } world.batt.forEach(p => { const m = makeBattery(); m.position.set(...p); m.rotation.y = rnd(0, 6); scene.add(m); batts.push(m); }); rollM = makeRoll(); rollM.position.set(...world.roll); rollM.rotation.y = Math.PI / 2 + 0.2; scene.add(rollM); noteM = makePage(); noteM.position.set(22.1, 0.752, 5.68); noteM.rotation.z = Math.PI / 2 + 0.1; scene.add(noteM);
  if (mobile) document.body.classList.add('touch'); applySet(); toTitle(); requestAnimationFrame(frame); $('title').style.visibility = 'hidden'; $('load').classList.add('ok'); $('lt').textContent = '點一下，走進學校'; $('enter').disabled = false; $('enter').focus({ preventScroll: true });
  $('enter').onclick = () => { Snd.init(); G.t = Math.ceil(G.t / 9) * 9 + 1; G.nextL = G.t + 0.4; $('title').style.visibility = ''; $('enter').disabled = true; $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 900); };
}
window.game = { logic, sees, keys, targets, use, unhide, clear, findPath, roomAt, GHO: () => ghost, info: () => ren.info, rim: () => rim, G, P, GH, set, world, wake, chase, caught, rollCall, takePage, endName, endOut, flash, hide, spawnAway, setStage, goTo, close, showBag };
try { window.claude?.hot?.snapshot?.(() => ({ run: G.run })); window.claude?.hot?.ready?.(d => { if (d?.run) store.set('save', d.run); }); } catch { }
boot();
}
