/* 突發狀況：奧客來了、小孩搗亂、有人滑倒或踩到髒東西，畫面換成嚕嚕的眼睛，看著那個人幾秒，再回到原本的角度。
   看的時候客人的耐心、時間都先停住，不會吃虧；點一下畫面（或按任何鍵）就跳過。
   GLT：看幾秒。看完 6 秒內不再切；踩到髒東西常常有，至少隔 25 秒。正在忙（結帳、回答、拿著膠帶、跳舞……）就不切，
   奧客、小孩和小偷會等嚕嚕忙完再看，超過 8 秒就算了。小偷和停電的標題、秒數、說明文字在 alarm.js。 */
const GLT = { rude: 2.8, kid: 3, slip: 3, dirt: 2 }, GLN = { rude: '奧客來了', kid: '小孩在搗亂', slip: '有人滑倒了', dirt: '有人踩到髒東西' };
let gl = null, glWait = null, glNext = 0, glDirt = 0;
const glanceOn = () => !!gl && S.st === 'open', glBusy = () => S.st !== 'open' || S.vent || S.aim || S.dance || CAM.fp || mkShow || press || S.t < glNext;
/* 開始看 c；有真的切過去才回傳 true。p 是要寫在畫面上的幾行字，len 是看幾秒（不給就照 GLT） */
function glance(c, k, p, len) {
  if (S.vent || gl) return false; if (glBusy()) { if (['rude', 'kid', 'thief'].includes(k)) glWait = { c, k, p, len, t: S.t }; return false; } if (k === 'dirt' && S.t < glDirt) return false;
  glWait = null; if (k === 'dirt') glDirt = S.t + 25; const [x, z, y] = glEye(c); gl = { c, k, t: 0, x, y, z, face: c.face, len: len || GLT[k] }; if (k === 'rude' && !RUDE[c.rk].q) c.face = Math.atan2(x - c.x, z - c.z);
  $('gln').textContent = GLN[k]; $('glp').hidden = !p; $('glp').innerHTML = p ? p.map(s => `<i>${s}</i>`).join('') : ''; $('gl').hidden = false; document.body.classList.add('glance'); if (p) $('toast').classList.remove('on'); /* 忙的時候已經先用提示說過一次，不要重複 */ return true;
}
/* 眼睛的位置：站在嚕嚕那裡看。中間有架子或牆擋住，就沿著同一個方向往前移到擋住的東西前面；離太遠也往前移，才看得清楚 */
function glEye(c) {
  const dx = P.x - c.x, dz = P.z - c.z, l = Math.hypot(dx, dz) || 1, ux = l > 0.05 ? dx / l : 0, uz = l > 0.05 ? dz / l : -1; let d = Math.min(l, 3);
  for (let t = 0.45; t < d; t += 0.08) { const x = c.x + ux * t, z = c.z + uz * t; if (SOL.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1)) { d = t - 0.15; break; } }
  const near = d < 1.25; if (near) d = 1.25; /* 太近會只看到毛：退一點、從高一點的地方往下看 */ return [c.x + ux * d, c.z + uz * d, near ? 1.9 : 1.32];
}
function glanceOff() { if (!gl) return; const { c, k, face } = gl; if ((k === 'rude' || k === 'thief') && c.st === 'rude') c.face = face; gl = null; glNext = S.t + 6; $('gl').hidden = true; document.body.classList.remove('glance'); }
/* 每一步。回傳 true＝正在看，店裡的時間先停 */
function glanceStep(dt) {
  if (!gl) { if (glWait) { const { c, k, p, len, t } = glWait; if (S.t - t > 8 || !custs.includes(c) || (k === 'kid' ? !kidOn() : c.st !== 'rude' || (k === 'thief' && c.hp < 3))) glWait = null; else if (!glBusy()) glance(c, k, p, len); } if (!gl) return false; }
  const c = gl.c; if (S.st !== 'open' || !custs.includes(c) || (gl.t += dt) > gl.len) { glanceOff(); return false; }
  if (gl.k === 'slip' || gl.k === 'dirt') c.ry = turn(c.ry, Math.atan2(gl.x - c.x, gl.z - c.z), 1 - Math.exp(-dt * 8));
  if (gl.k === 'rude' && c.rk === 'mess' && gl.t > 0.7 && !gl.did) { gl.did = 1; c.nx = 2.6; knock(c); }
  if (gl.k === 'thief' && gl.t > 0.9 && !gl.did) { gl.did = 1; stealOne(c); }
  if (gl.k === 'thief' && gl.t > 1.5) c.face = Math.atan2(gl.x - c.x, gl.z - c.z); /* 偷完心虛地轉過來，才看得到臉和布袋 */
  if (gl.k === 'kid') { const left = KD.left; kidStep(dt); if (KD) KD.left = left; }
  return true;
}
/* 鏡頭：回傳視野（度），人遠就縮小視野，讓他在畫面裡差不多大 */
function glanceCam(p, t) {
  const c = gl.c, y = gl.k === 'kid' ? 0.5 : c.a.sit ? 0.42 : gl.k === 'dirt' ? 0.5 : 0.66; p.set(gl.x, gl.y, gl.z); t.set(c.x, y, c.z);
  return clamp(2 * Math.atan((cam.aspect < 0.8 ? 1.15 : 0.85) / Math.hypot(gl.x - c.x, gl.y - y, gl.z - c.z)) / Math.PI * 180, 20, 66);
}
$('gl').addEventListener('pointerdown', e => { e.preventDefault(); if (gl && gl.t > 0.35) { Snd.back(); glanceOff(); } });
