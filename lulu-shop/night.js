/* 晚上：打烊、看完評價、拆完貼紙之後的休息時間。沒有客人，也不趕時間。
   花錢的事都在晚上做（衣櫃、佈置、添購、擴店），早上只要進貨、開門。
   S.ngt = 1：這一晚還沒睡（存檔裡也有，關掉再開會回到晚上）。S.day 這時候已經是明天的天數。 */
const NTAB = { wear: 5, buy: 1, grow: 3 }, NTT = { 5: '衣櫃', 1: '添購', 3: '擴店' }; // 「佈置」沒有清單，直接在店裡搬（tidy.js）
/* 大家圍著坐下來。who：衣櫃裡正在換衣服的，站到最前面 */
const SEAT = { lulu: [3.2, 1.62], help: [2.36, 1.34], cash: [4.06, 1.34], clean: [2.0, 0.78], stock: [4.42, 0.8], pack: [4.86, 1.5] };
function seats(who) {
  for (const k in SEAT) {
    const l = k === 'lulu', h = l ? null : crewOf(k), a = l ? lulu : h && h.a; if (!a) continue; const f = k === who, [x, z] = f ? [3.2, 1.3] : who && l ? SEAT[who] : SEAT[k], ry = f ? Math.PI : Math.atan2(3.2 - x, -0.9 - z); a.sit = f ? 0 : 1; a.base = 'smile';
    if (l) Object.assign(P, { x, z, ry, face: ry, go: null }); else Object.assign(h, { x, z, ry, face: ry, path: null, job: null, work: null, t: 1 });
  }
}
function night() {
  clearShop(); dropMid(); S.ngt = 1; S.eve = 0; S.pb = ZONES.map(() => 0); S.d0 = 0; S.b0 = 0; tab = 5; WD.k = 'lulu'; WD.t = null; discs.forEach((d, i) => d.on = S.signs.includes(i) ? 1 : 0); lulu.marks = []; lulu.redraw(); staffIn(); applyUps(); knickFix(); goldUI(); setTod(1); CAM.fp = 0; Object.assign(CAM, { yaw: 0, pitch: cam.aspect < 0.8 ? 0.86 : 0.72, dist: 6.2 }); D = day0(); reprice(); joyFix(); faces(); joyBtns(); save(); hub(); if (!S.nseen) { S.nseen = 1; save(); }
}
/* 休息時的主畫面 */
function hub() {
  tab = 0; S.st = 'night'; seats(); wearClear(); $('night').classList.remove('look'); ui('night'); $('nighth').textContent = `第 ${S.day - 1} 天，晚上`; const fr = fresh().filter(u => !has(u.id)), f = fr.filter(u => !GROWU.includes(u.id)), fg = fr.filter(u => GROWU.includes(u.id)), need = zs().reduce((s, z) => s + (cap() - S.stock[z]) * BASE.c[z], 0), can = devs().filter(u => !has(u.id) && isOpen(u) && S.money >= u.p).length, L = S.lots < MAXL && S.money >= LOTP[S.lots];
  const tip = S.nseen && !store.get('tidy', 0), tip2 = !tip && Object.keys(TALENT).some(crewHas) && !store.get('crew', 0); store.set('tidy', 1); if (tip2) store.set('crew', 1); $('nightt').textContent = tip2 ? '新的：「擴店」的「員工」可以訓練店員、幫他們加薪。店員越強，嚕嚕越輕鬆。' : tip ? '新的：買設備、貨架、擺飾都在「添購」。「佈置」可以直接在店裡拖貨架。' : S.nseen ? [`明天${TMR[S.ev] || TMR.no}。`, fesTmr()].filter(Boolean).join('') : '打烊了，休息一下。這時候沒有客人，慢慢逛、慢慢買，想睡再睡。'; $('nightm').innerHTML = `你有 <b>${cash(S.money)}</b>。明天把架子補滿大約要 <b>${cash(need)}</b>` + (S.money < need ? '，今晚先別花太多' : '');
  const c = charm(), T_ = [['wear', '衣櫃', S.wr.length ? `有 ${S.wr.length} 件，換一套吧` : '幫大家買衣服和制服', 'w_beret'], ['deco', '佈置', S.sh.length + S.dc.length ? `直接拖店裡的${S.sh.length ? '貨架' : ''}${S.sh.length && S.dc.length ? '和' : ''}${S.dc.length ? '擺飾' : ''}` : '買了東西，在這裡搬位置', 'kn0'], ['buy', '添購', f.length ? `新到：${f.map(u => u.n)[0].replace(/^「.*?」/, '')}` : can ? `設備有 ${can} 樣買得起` : '設備、貨架、擺飾', 'u_maneki', f.length], ['grow', '擴店', fg.length ? fg[0].id === 'u_helper' ? '可以請工讀生了' : '可以打通小房間了' : L ? '可以買下隔壁了' : webRoom() ? `網店還能上架 ${webRoom()} 種` : crewCan() ? '可以訓練店員了' : S.lots ? `城裡第 ${ranking()} 名` : `存到 ${cash(LOTP[0])} 買隔壁`, 'grow', L || fg.length || tip2], ['album', '收集冊', S.packs ? `有 ${S.packs} 包沒拆` : S.albY ? `今天幫你多賺 ${cash(S.albY)}` : `${albGot()}／${ALL}`, '1-0', S.packs], ['fans', '熟客', '看大家寫的信', 'lulu']];
  wearIcon(wearOf('beret')); knickIcon(0); $('nightg').innerHTML = T_.map(([k, n, d, ic, nw]) => `<button data-n="${k}"${nw ? ' class="new"' : ''}><img src="${icons[ic]}" alt=""><span><b>${n}</b><small>${d}</small></span></button>`).join(''); $('sleep').textContent = `睡覺，到第 ${S.day} 天`; hud();
}
function nightGo(k) { if (S.st !== 'night') return; if (k === 'album' || k === 'fans') { Snd.pop(); bookB = 'night'; return k === 'fans' ? openFans() : S.packs ? openPack(hub) : openAlbum(); } Snd.paper(); if (k === 'deco') return arOpen(); S.st = 'prep'; tab = NTAB[k]; if (tab === 5) { WD.t = null; WD.msg = ''; CAM.yaw = 0; seats(WD.k); } ui('prep'); drawPrep(); $('plist').scrollTop = 0; }
/* 從衣櫃、添購那些回來。從佈置過來買東西的，回到佈置 */
function nightBack() { if (martB) { Snd.back(); return arOpen(); } if (WD.t) { WD.t = null; wearShow(); } Snd.back(); save(); hub(); }
/* 沒有面板，好好看看店裡。點誰，誰就回你一句 */
function nightLook(on) { $('night').classList.toggle('look', on); on ? Snd.pop() : Snd.back(); off2(); }
const NSAY = { pack: ['今天寄了好多箱', '膠帶黏到耳朵了', '有人從很遠的地方訂耶'], lulu: ['汪～', '（今天好充實）', '（肚子餓了）', '（尾巴停不下來）'], help: ['今天站好久喔～', '竹子時間！', '明天也要加油', '收集冊借我看'], cash: ['今天沒有算錯錢！', '數錢數到手軟～', '下班最開心了'], clean: ['地板亮亮的，舒服', '拖把也要休息', '誰又踩腳印…'], stock: ['箱子好重喔', '倉庫我最熟', '明天多進一點貨吧'] };
function nightTap(x, y) {
  let b = null, n = 74; for (const k in SEAT) { const l = k === 'lulu', h = l ? null : crewOf(k); if (!l && (!h || !h.a.root.visible)) continue; const o = l ? P : h, [u, v] = scr(o.x, 0.45, o.z), d = Math.hypot(u - x, v - y); if (d < n) { n = d; b = [k, l ? lulu : h.a, l ? LU : h]; } }
  if (!b) return; b[1].happy = 1.2; b[1].wave = 1; if (b[0] === 'lulu') Snd.play('bark', 0.6, 1.05); else Snd.pop(); say(b[2], any(NSAY[b[0]]), 2.2);
}
/* 睡覺：畫面暗下來，寫「晚安」，再亮就是早上 */
function sleep() { if (S.st !== 'night') return; S.ngt = 0; S.st = 'wait'; ui('wait'); fade(1); snd('panel', Snd.pop); save(); const e = $('zz'); e.innerHTML = '<b>晚安，嚕嚕</b>'; e.hidden = false; snd('sleep', () => Snd.play('whine', 0.25, 0.8)); const b = S.b0, d = calm ? 300 : 900; setTimeout(() => { e.innerHTML = `<b>第 ${S.day} 天，早上</b>`; }, d); setTimeout(() => { faces(); prep(); S.b0 = b; D.buy = b; e.hidden = true; fade(0); }, d * 2); }
