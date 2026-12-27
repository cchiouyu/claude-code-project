/* 客人的脾氣、奧客，和丟膠帶。
   等到一半：擺臭臉。快沒耐心：冒青筋、跺腳。等完了：變奧客，大吵大鬧。
   天生的奧客：亂丟架上的東西（mess）、插隊（cut）、結帳時亂殺價（c.hag）。
   教訓他有四招：丟膠帶、罵人（yell.js）、蓋印章和貼貼紙（mark.js），也可以走過去勸導；右下那兩顆按鈕在 tame.js。膠帶隨時能丟，要自己點人：砸奧客 3 下就跑（殺價的 2 下），被砸到會跳開；砸到好客人，口碑會掉。 */
const RUDE = { mess: { b: '亂丟東西', n: '在亂丟架上的東西', t: 21 }, cut: { b: '插隊', n: '在插隊', t: 24 }, rage: { b: '大吵大鬧', n: '等太久，氣到大吵大鬧', t: 17 } };
let tapes = [];
const rudes = () => custs.filter(c => c.st === 'rude'), noisy = () => custs.some(c => c.st === 'rude' && !RUDE[c.rk].q) ? 1.7 : kidOn() ? 1.3 : 1;
const calmDown = a => { if (a.cap) { a.hd.remove(a.cap); a.cap = null; } if (a.ear) { a.hd.remove(a.ear); a.ear = null; } a.sit = a.sitA = 0; a.rage = a.panic = a.hit = a.madT = 0; a.base = 'smile'; wipe(a); };

/* ---- 今天有哪些奧客 ---- */
function planRude(n) {
  if (lv()) return planHard();
  const k = S.day === 1 ? ['mess'] : S.day === 2 ? ['mess'] : S.day === 3 ? ['cut', 'mess'] : [any(['mess', 'cut']), ...(n > 8 ? [any(['mess', 'cut'])] : []), ...(n > 11 && R2() < 0.5 ? ['cut'] : [])];
  return k.filter(() => !has('u_lights') || R2() < 0.5).map((rk, i) => ({ t: S.len * (S.day === 1 ? 0.6 : 0.24 + 0.56 * (i + R2() * 0.7) / k.length), i: 99, rk }));
}
const planHag = i => S.day === 2 ? i === 3 : S.day > 2 && i > 0 && R2() < (has('u_lights') ? 0.065 : 0.13) * (lv() ? 1.5 : 1);

/* ---- 生氣 ---- */
function temper(c) {
  const a = c.a; if (c.st === 'rude') { const q = RUDE[c.rk].q; a.rage = q ? c.rk === 'pen' && c.hp < 3 ? 2 : 0 : 2; a.base = q && c.hp > 2 ? 'smile' : 'angry'; return; } if (c.st !== 'queue' && c.st !== 'prob') { if (!c.out && !(pay && pay.c === c)) { a.rage = 0; if (a.base === 'angry') a.base = 'smile'; } return; }
  const k = c.pat / c.max, l = k < 0.3 ? 2 : k < 0.55 ? 1 : 0; if (l > (a.rage || 0)) { burst(c.x, 1.25, c.z, '#ffffff', 8); Snd.growl(l); } a.rage = l; if (c.st === 'queue') c.face = l > 1 ? Math.atan2(P.x - c.x, P.z - c.z) : 0; a.base = l ? 'angry' : c.st === 'prob' ? 'sad' : 'smile';
}
/* 這位客人手上的事全部收掉 */
function ditch(c) { const p = c.prob; if (p && p.t === 'spill' && p.on) { rolls.forEach(dropRoll); rolls = []; } if (track && track.c === c) endTrack(); if (p && p.found) setHand(lulu, null); if (ask && ask.c === c) closeAsk(); if (P.go && P.go.c === c) P.go = null; c.prob = null; }
function blowUp(c, why) { ditch(c); D.left++; rep(-0.2); Snd.play('huh', 0.9, 0.6); startRude(c, 'rage', why); }

/* ---- 奧客 ---- */
function startRude(c, k, why = '等太久') { c.st = 'rude'; c.rk = k; c.hp = 3; c.rt = 0; c.path = null; c.nx = 1.2; c.drop = c.drop || []; temper(c); if (k === 'thief') return startThief(c); if (RUDE[k].q) { startNew(c); glance(c, 'rude'); return; } Snd.rude(); burst(c.x, 1.25, c.z, '#ff6a4a', 14); toast(k === 'rage' ? `${look(c)}${why}，變成奧客了！右下可以勸他，或教訓他` : `奧客來了！${look(c)}在${RUDE[k].b}。右下可以勸他，或教訓他`, 4200); glance(c, 'rude'); }
function cutIn(c) {
  let s = [0, 1, 2, 3, 4].find(s => !custs.some(q => q !== c && q.slot === s && (q.st === 'pay' || q.st === 'auto' || q.st === 'rude' || (stamp && stamp.c === q)))); if (s === undefined) return startRude(c, 'cut');
  for (const q of custs) if (q !== c && q.slot >= s) { if (q.slot === QUE.length - 1) { q.slot = -1; q.st = 'browse'; q.t = 1.5; q.wait = 1; q.list = []; } else stand(q, q.slot + 1); }
  c.slot = s; walk(c, QUE[s].x, QUE[s].z, () => { c.face = 0; startRude(c, 'cut'); });
}
function rudeStep(dt) {
  for (const c of rudes()) {
    c.rt += dt; if (RUDE[c.rk].q) newStep(c, dt); if (c.rk === 'mess' && (c.nx -= dt) <= 0) { c.nx = 2.6; if (c.drop.length < 4) knock(c); } if (c.rk === 'cut' && c.slot === 1 && !custs.some(q => q !== c && q.slot === 0)) { c.slot = 0; c.x = lerp(c.x, QUE[0].x, 1); c.z = QUE[0].z; }
    if (!RUDE[c.rk].q && Math.floor(c.rt / 3.4) !== c.yell) { c.yell = Math.floor(c.rt / 3.4); Snd.growl(2); burst(c.x, 1.3, c.z, '#ffffff', 9); }
    if (c.rt > RUDE[c.rk].t) { const n = c.drop.length; rep(-0.15); toast(c.rk === 'read' ? `${look(c)}坐到飽才走，口碑掉了` : c.rk === 'pen' ? `${look(c)}試完就走，一支也沒買，寫壞 ${n} 支筆，口碑掉了` : `${look(c)}鬧夠才走，口碑掉了` + (n ? `，還弄壞 ${n} 件東西` : ''), 3400); clearDrop(c); Snd.sad(); leave(c, 0); c.a.base = 'smile'; }
  }
}
function knock(c) { const z = c.list[0]; if (z === undefined || S.stock[z] < 1) return; let x, w; for (let i = 0; i < 60; i++) { x = c.x + rr2(-1.1, 1.1); w = c.z + rr2(-1.1, 1.1); if (free(x, w) && Math.hypot(x - c.x, w - c.z) > 0.45) break; } S.stock[z]--; chipsN(); const kd = R2() * 6 | 0, g = new T.Group(), m = makeItem(z, kd); m.position.y = -0.04; g.add(m); g.scale.setScalar(1.15); scene.add(g); c.drop.push({ g, s: z, k: kd, x, z: w, x0: c.x, z0: c.z, t: 0, r: rr2(-3, 3), flat: z !== 0 && z !== 2 }); Snd.paper(); Snd.knock(); c.a.thr = 0.34; }
const rr2 = (a, b) => a + R2() * (b - a);
function clearDrop(c) { (c.drop || []).forEach(d => scene.remove(d.g)); c.drop = []; clearInk(c); }
function beaten(c, w = 1) {
  const n = look(c), k = c.rk, d = c.drop.length, z = c.list[0], loot = c.cart.length; const y = w === 2; if (y) { S.yell = (S.yell || 0) + 1; D.yell++; } else { S.tape = (S.tape || 0) + 1; D.tape++; w > 2 ? coverAll(c.a, w) : capOn(c.a); } caught(k); rep(0.07); Snd.flee(); lulu.happy = 1.2; ditch(c); clearDrop(c); leave(c, 0); c.sp = 3.3; if (!rudes().length) S.aim = 0; if (w > 2 && S.st === 'open') showOff(c); c.a.panic = 1; c.a.base = 'sad'; if (d && k !== 'pen') { S.stock[z] = Math.min(cap(), S.stock[z] + d); chipsN(); backIn(z); }
  custs.forEach(q => { if (q === c || q.out || q.role || q.st === 'rude') return; q.a.happy = 0.9; q.pat = Math.min(q.max, q.pat + q.max * 0.25); }); after(0.25, () => Snd.cheer());
  if (k === 'thief') return thiefGot(c, loot); toast(`${n}被${['砸', '罵', '蓋滿印章，', '貼滿貼紙，'][w - 1]}跑了！` + (k === 'pen' ? d ? `寫壞的 ${d} 支筆不能賣了，` : '' : k === 'read' ? '架子空出來了，' : d ? `亂丟的 ${d} 件都放回架上，` : '') + '其他客人拍手叫好', 3200);
}
/* 膠帶卡在頭上跑出去 */
function capOn(a) { if (a.cap) a.hd.remove(a.cap); const m = makeItem(0, R2() * 6 | 0), y = { white: 1.115, mouse: 1.075, sheep: 1.09 }[a.id] || 1.045; m.scale.setScalar(1.7); m.position.set(0.02, y, 0.01); m.rotation.set(0.12, 0, -0.2); a.hd.add(m); a.cap = m; }

/* ---- 丟膠帶 ---- */
const mark = c => c && there(c) && !c.out && c.z > -0.4 && c.role !== 'kid' && c.st !== 'show' && (S.st !== 'pay' || !pay || c === pay.c || c.slot >= 0);
/* 選好一招只是拿在手上，要自己點一個人才會出手。每個人身上的準心都長一樣，誰是奧客要自己認。
   S.aim：1 膠帶，2 罵人，3 印章，4 貼紙，5 勸導（tame.js，只有勸得動的人頭上有牌子） */
const tapeBtn = () => trick(1), can = c => S.aim === 5 ? mark(c) && !!softK(c) : mark(c) || (S.aim === 2 && c.role === 'kid' && kidOn()), aimAt = c => { trayOff(); S.aim === 5 ? softTo(c) : S.aim === 2 ? scold(c) : S.aim === 3 ? stampHim(c) : throwAt(c); };
/* 點到客人的泡泡或準心 */
const aimEl = (e, c) => e.detail && S.aim < 5 ? aimTap(e.clientX, e.clientY) : aimAt(c);
function grab(k) {
  if (S.st === 'kid') closeKid(); if (S.st !== 'open' && S.st !== 'pay') return; if (S.aim === k) { S.aim = 0; Snd.back(); return; } if (pay && ['end', 'wait'].includes(pay.stage)) return;
  if (!mob().some(mark)) { lulu.tiltT = 0.8; Snd.play('huh', 0.6); return toast(S.vent ? '下一組馬上來，先瞄準門口' : `店裡沒有客人可以${WAY[k].v}`, 1600); } aimOn(k); Snd.pop(); if (pay) toast(`點一下要${WAY[k].v}誰`, 2200);
}
function aimOn(k = 1) { $('toast').classList.remove('on'); S.aim = k; S.aimT = 14; custs.concat(crew).forEach(c => { c.no = 0; }); }
/* 直接點奧客：先把上次那一招拿好，再點一下就出手 */
const needTape = () => { if (S.aim) return; tameBtn(); if (S.aim) toast(`${WAY[S.aim].n}拿好了，再點他一下。也可以換一招，或按「勸導客人」`, 2800); };
/* 點畫面：離手指最近的人；沒點到人就丟到地上（四招還開著的話，先收起來） */
function aimTap(x, y, floor) {
  const t = trayOff(), so = S.aim === 5; let b = null, n = touch ? 54 : 44; for (const c of mob()) if (so ? can(c) : mark(c) || (c.role === 'kid' && !c.out)) { const [u, v, o] = chest(c), d = Math.hypot(u - x, v - y) + (c.role === 'kid' ? 14 : 0); if (!o && d < n) { n = d; b = c; } }
  if (so && b) return softTo(b); if (!b && (so || t)) { S.aim = 0; return Snd.back(); } if (S.aim === 2) return b && scold(b); if (S.aim === 3) return b && stampHim(b); if (b && b.role === 'kid') { S.aimT = 14; Snd.back(); return toast(`小孩不懂事，不能${S.aim > 3 ? '貼' : '砸'}。找家長算帳`, 2200); } if (b) throwAt(b); else if (floor) throwAt(null, floor);
}
const chest = c => scr(c.x, S.st === 'pay' ? 0.92 : c.a.sit ? 0.46 : 0.62, c.z);
function throwAt(c, to) {
  if (c && c.role === 'kid') c = KD.p; if (c && c.role && !kidOn()) return;
  if ((c ? !mark(c) : !to) || S.t < (S.thrT || 0) || (pay && ['end', 'wait'].includes(pay.stage))) return; const w = S.aim === 4 ? 4 : 1; S.thrT = S.t + (w > 1 ? 0.55 : 0.3); S.aimT = 14; const g = new T.Group(), m = w > 1 ? stkFan() : makeItem(0, R2() * 6 | 0), py = S.st === 'pay', f = c ? 0.26 : 0, e = c ? [c.x, c.a.sit ? 0.66 : 0.92, c.z, Math.sin(c.ry) * f, Math.cos(c.ry) * f] : [to.x, 0.09, to.z, 0, 0], d = Math.hypot(e[0] - P.x, e[2] - P.z); m.position.y = -0.0425; g.add(m); g.scale.setScalar((py ? 1.05 : 1.7) * (w > 1 ? 0.75 : has('u_bigtape') ? 1.6 : 1)); scene.add(g);
  const s = Math.sin(CAM.yaw), o = Math.cos(CAM.yaw), a = py ? [4.86, 1.08, 6.05] : CAM.fp ? [P.x - s * 0.4 - o * 0.2, 1.12, P.z + o * 0.4 - s * 0.2] : [P.x, 1.0, P.z]; tapes.push({ g, c, w, a, e, t: 0, d: py ? 0.24 : clamp(0.24 + d * 0.06, 0.28, 0.56), h: py ? 0.07 : 0.22 + d * 0.09, air: 1, life: py ? 1.6 : 2.4 });
  lulu.thr = 0.34; lulu.madT = 0.9; if (!P.go) P.face = Math.atan2(e[0] - P.x, e[2] - P.z); Snd.whoosh(); if (w < 2 && c && c.st === 'rude' && c.rk === 'pen' && !c.path && R2() < 0.6) after(0.05, () => { if (c.st === 'rude') dodge(c); });
}
/* 膠帶飛到丟出去那一刻的位置：人走開就會落空，旁邊剛好有人就砸到旁邊的人 */
function landed(q) {
  const [x, , z] = q.e, far = c => Math.hypot(c.x - x, c.z - z), c = q.c && there(q.c) && !q.c.out && far(q.c) < 0.42 ? q.c : mob().filter(c => mark(c) && far(c) < 0.34).sort((a, b) => far(a) - far(b))[0]; if (c) { if (q.w > 1) q.life = 0; return bonk(c, q.g.position, q.w); }
  Snd.step(0.9); if (q.c && !q.c.out) { S.miss = (S.miss || 0) + 1; pow(q.g.position, '落空'); if (S.miss < 4 || S.miss % 5 === 0) toast(q.c.st === 'rude' && q.c.rk === 'pen' ? '他手腳很快，閃掉了。罵他比較有用' : q.c.st === 'rude' ? '被他閃掉了。等他站定再丟' : '他走開了，沒砸到', 1800); }
}
/* 奧客被砸到會跳開（排在隊伍裡的沒地方躲） */
function dodge(c) { if (c.slot >= 0 || c.a.sit) return; for (let i = 0; i < 40; i++) { const a = R2() * TAU, r = rr2(0.8, 1.35), x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; if (free(x, z) && free(c.x + Math.sin(a) * r / 2, c.z + Math.cos(a) * r / 2) && Math.hypot(x - P.x, z - P.z) > 0.6 && !custs.some(q => q !== c && Math.hypot(q.x - x, q.z - z) < 0.55)) { c.path = [[x, z]]; return; } } }
function tapeStep(dt) {
  if (S.aim && !S.vent && (S.aimT -= dt) <= 0) S.aim = 0;
  for (const q of tapes.slice()) { const p = q.g.position; if (q.air) { if (q.c && q.c.aid) { q.e[0] = q.c.x; q.e[2] = q.c.z; } /* 店員不會躲 */ q.t += dt / q.d; const k = Math.min(1, q.t); p.set(lerp(q.a[0], q.e[0] + q.e[3], k), lerp(q.a[1], q.e[1], k) + Math.sin(k * Math.PI) * q.h, lerp(q.a[2], q.e[2] + q.e[4], k)); q.g.rotation.set(k * 9, 0, k * 13); if (k === 1) { q.air = 0; const dx = p.x - q.a[0], dz = p.z - q.a[2], l = Math.hypot(dx, dz) || 1; q.v = [-dx / l * 0.7 + rr2(-0.7, 0.7), 1.9, -dz / l * 0.7 + rr2(-0.4, 0.4)]; landed(q); } }
    else { q.life -= dt; q.v[1] -= dt * 7; p.x += q.v[0] * dt; p.y += q.v[1] * dt; p.z += q.v[2] * dt; q.g.rotation.x += dt * 7; if (p.y < 0.08) { p.y = 0.08; if (Math.abs(q.v[1]) > 0.7) Snd.step(0.7); q.v[1] *= -0.4; q.v[0] *= 0.7; q.v[2] *= 0.7; q.g.rotation.set(0, q.g.rotation.y, 0); } if (q.life < 0.3) q.g.scale.setScalar(Math.max(0.01, q.life * 5)); if (q.life <= 0) { scene.remove(q.g); tapes = tapes.filter(o => o !== q); } } }
  markStep(dt); for (const c of custs) for (const d of c.drop || []) if (d.t < 1) { d.t = Math.min(1, d.t + dt * 1.7); const k = d.t; d.g.position.set(lerp(d.x0, d.x, k), 0.05 + Math.sin(k * Math.PI) * 0.7 + (1 - k) * 0.6, lerp(d.z0, d.z, k)); d.g.rotation.set(d.flat ? -HP * k : 0, d.r * k, k < 1 ? k * 5 : 0); }
}
function bonk(c, p, w = 1) {
  const n = powOf(w); c.a.hit = w > 3 ? 0.25 : 0.45; if (w > 3) { stuck(c, p); snd('sticker', () => Snd.paper()); } else if (w < 3) { Snd.bonk(); burst(p.x, p.y, p.z, '#ffd36a', 14); } pow(w > 2 ? { x: p.x, y: p.y + 0.55, z: p.z } : p, ['啪！', '', '蓋！', '貼！'][w - 1]); if (c.aid) return pokeCrew(c, w); if (!custs.includes(c) || c.out) return; if (c.role) return bonkPa(c, w);
  if (c.st === 'rude') { if (c.ear) earOff(c); if ((c.hp -= n) <= 0) beaten(c, w); else { Snd.play('huh', 0.7, 1.35); if (w < 2) dodge(c); } } else if (pay && pay.c === c && pay.stage === 'haggle') { Snd.play('huh', 0.8, 1.4); if ((pay.hp -= n) <= 0) scared(w); else payMsg(`「你、你幹嘛！」再${w > 3 ? '貼' : '砸'}一下他就乖了`); } else hurt(c, w);
}
function hurt(c, w = 1) {
  const n = look(c); lulu.happy = 0.5; D.oops++; rep(-0.2); if (!c.hurt) { c.hurt = 1; c.a.happy = 0; c.a.sadT = 2; if (c.max > 1) c.pat = Math.max(c.max * 0.12, c.pat - c.max * 0.25); Snd.play('whine', 0.5, 1.2); return toast(c.a.rage ? `${n}只是等太久，還不是奧客。口碑掉了` : `${n}不是奧客，${['被砸得', '', '被亂蓋章，', '被亂貼貼紙，'][w - 1]}好委屈。口碑掉了`, 3000); }
  cry(c);
}
/* 好客人第二次被欺負：哭著走 */
function cry(c, how = '哭著') {
  const n = look(c); D.left++; if (pay && pay.c === c) dropPay(); ditch(c); clearDrop(c); Snd.sad(); Snd.play('whine', 0.7); leave(c, 0); c.sp = 2.4; toast(`${n}${how}跑掉了。好客人被欺負兩次就會走`, 3200);
}
function pow(p, s = '啪！', big) { const [x, y, b] = scr(p.x, p.y + 0.12, p.z); if (b) return; const e = document.createElement('b'); e.className = big ? 'pow big' : 'pow'; e.textContent = s; e.style.left = clamp(x, 40, innerWidth - 40) + 'px'; e.style.top = clamp(y, 90, innerHeight - 60) + 'px'; $('bubs').appendChild(e); setTimeout(() => e.remove(), big ? 1100 : 520); }
function dropPay() { pay.items.forEach(q => q.el.remove()); payG.clear(); pay = null; S.st = 'open'; ui('open'); }

/* ---- 結帳時殺價 ---- */
function payNext() {
  if (!pay) return; const a = pay.c.a; if (pay.c.hag && !pay.hd) { pay.hd = 1; pay.hp = 2; pay.no = 0; pay.stage = 'haggle'; a.base = 'angry'; a.rage = 2; Snd.rude(); payUI(); return; }
  pay.stage = pay.how === 'phone' ? 'phone' : pay.change ? 'cash' : 'exact'; Snd[pay.how === 'phone' ? 'pop' : 'paper'](); payUI();
}
const flat = (v, note, d) => { pay.total = pay.paid = pay.got = v; pay.how = null; pay.change = 0; $('rec').insertAdjacentHTML('beforeend', `<li><span>${note}</span><b>${d}</b></li>`); $('rec').scrollTop = 999; };
function deal(k) {
  if (!pay || pay.stage !== 'haggle') return; const a = pay.c.a; if (k) { const v = Math.max(10, Math.floor(pay.total / 20) * 10); flat(v, '算他半價', '−' + cash(pay.total - v)); pay.c.off = 0.5; /* 殺價成功，走的時候心情比較好（mood.js） */ a.rage = 0; a.base = 'smile'; a.happy = 1; Snd.back(); return payNext(); }
  pay.no++; pay.stage = 'wait'; payUI(); Snd.growl(2); payMsg(pay.no < 2 ? '「小氣！別家都有打折！」' : '「哼，原價就原價！」'); after(1.3, () => { if (!pay) return; if (pay.no < 2) { pay.stage = 'haggle'; payUI(); } else { a.rage = 0; a.base = 'sad'; payNext(); } });
}
function scared(w = 1) { S.aim = 0; const a = pay.c.a, v = Math.ceil((pay.total + 1) / 50) * 50; S.tape = (S.tape || 0) + 1; D.tape++; caught('hag'); rep(0.05); w > 2 ? coverAll(a, w) : capOn(a); a.rage = 0; a.base = 'sad'; lulu.happy = 1; Snd.play('whine', 0.6, 1.4); after(0.2, () => Snd.cheer()); flat(v, '他說不用找了', '+' + cash(v - pay.total)); pay.stage = 'exact'; payUI(); payMsg(`「對、對不起！${cash(v)}，不用找了！」`); }
