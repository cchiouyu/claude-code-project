/* 罵人：跟丟膠帶一樣，先選「罵人」再自己點要罵誰。
   一定罵得到、不會被閃掉，但奧客和家長可能頂嘴（不會連續頂兩次），旁邊的客人也會嚇到。
   嚕嚕只會汪汪叫，括號裡是牠的意思。 */
const SCOLD = {
  mess: ['東西給我放回去！', '這裡不是你家！', '弄壞的你要賠嗎？', '手在癢是不是！'], cut: ['去後面排隊！', '大家都在排，你憑什麼？', '排隊很難嗎？', '你趕時間，別人不趕？'], rage: ['吵什麼吵！', '大聲就贏了嗎？', '不爽可以不要買！', '我只有四隻腳！'],
  read: ['這裡不是圖書館！', '不買就起來！', '你擋到人了！', '要看書回家看！'], pen: ['寫夠了沒！', '那是要賣的！', '你寫壞的要買！', '不買就放下！'],
  hag: ['要殺價去菜市場！', '一塊都不能少！', '買不起就放回去！'], pa: ['手機放下，顧好你的小孩！', '這裡不是遊樂場！', '他是你的小孩還是我的？', '弄壞的你要賠嗎？', '你是來滑手機的嗎？', '自己的小孩自己管！', '看看地上！看看架上！', '帶他回家！現在！'],
  kid: ['不可以亂丟！', '坐好！', '那個不能碰！'], ok: ['看什麼看！', '不買就別摸！', '今天不想做生意！', '你很煩耶！', '站那麼近幹嘛！'] };
const BACK = ['我是客人耶！', '你什麼態度！', '叫你們店長出來！', '我要給一顆星！', '客人最大好嗎！', '你敢罵我？！'], MEEK = ['呃…', '兇什麼兇…', '我、我只是…', '好啦好啦…'], SHAME = ['蛤？你在跟我講話？', '有必要這麼兇嗎…', '大家都在看…', '好啦，我收手機', '我沒注意到嘛…', '不要再罵了…', '我知道錯了…', '走、我們走！'];
const LU = { lu: 1, get x() { return S.st === 'pay' ? 4.83 : P.x; }, get z() { return S.st === 'pay' ? 5.74 : P.z; } };
let lastLine = ''; const line = k => { let t; do t = any(SCOLD[k]); while (t === lastLine); return lastLine = t; };
const yellBtn = () => trick(2);
/* 頂嘴：三次大概一次，不會連續兩次 */
const sass = o => { if (!o.sass && R2() < 0.34) return o.sass = 1; o.sass = 0; return 0; };

function scold(c) {
  if (!c || !can(c) || S.t < (S.yellT || 0) || (pay && ['end', 'wait'].includes(pay.stage))) return; if (c.role && !kidOn()) return; S.yellT = S.t + 1.25; S.aimT = 14;
  const k = c.aid ? 'crew' : c.role ? c.role : c.st === 'rude' ? c.rk : pay && pay.c === c && pay.stage === 'haggle' ? 'hag' : 'ok'; if (!P.go && S.st === 'open') P.face = aim2(P, c);
  lulu.madT = 1.2; lulu.setMood('angry'); lulu.F.open.visible = true; after(0.6, () => { lulu.F.open.visible = false; }); Snd.play('bark', 0.9, 1.06); after(0.2, () => Snd.play('bark2', 0.9, 1)); after(0.42, () => Snd.play('bark3', 0.7, 1.05)); if (S.st === 'open') burst(P.x, 1.1, P.z, '#ffffff', 10); say(LU, '汪！汪汪！', 1.9, `（${line(k)}）`);
  c.a.hit = 0.45; after(0.62, () => { if (!there(c) || c.out) return; c.a.hit = 0.3; if (c.aid) return pokeCrew(c, 2); if (!c.role || c.role === 'pa') jolt(c); if (c.role === 'kid') scoldKid(c); else if (c.role) scoldPa(c); else if (c.st === 'rude') scoldBad(c); else if (pay && pay.c === c && pay.stage === 'haggle') scoldHag(c); else scoldGood(c); });
}
/* 旁邊的客人嚇一跳，少一點耐心 */
function jolt(c) { custs.forEach(q => { if (q === c || q.out || q.role || !['queue', 'prob'].includes(q.st) || Math.hypot(q.x - c.x, q.z - c.z) > 1.7) return; q.a.hit = 0.3; q.pat = Math.max(q.max * 0.05, q.pat - q.max * 0.06); }); }
function scoldBad(c) {
  if (c.ear) { say(c, any(['～♪', '嗯？', '（翻頁）']), 1.7); return toast(`${look(c)}戴著耳機，聽不到。先用別的辦法`, 2600); } if (sass(c)) { say(c, any(BACK), 1.9); Snd.rude(); burst(c.x, 1.25, c.z, '#ff6a4a', 10); return; } Snd.play('huh', 0.7, 1.35); if (--c.hp <= 0) return beaten(c, 2); say(c, any(MEEK), 1.6);
}
function scoldHag(c) {
  const a = c.a; if (sass(c)) { Snd.rude(); return payMsg(`「${any(BACK)}」他在頂嘴，再罵`); } Snd.play('huh', 0.8, 1.4); if (--pay.hp > 0) return payMsg('「兇、兇什麼…」再罵一下他就乖了'); S.aim = 0; S.yell = (S.yell || 0) + 1; D.yell++; caught('hag'); rep(0.03); a.rage = 0; a.base = 'sad'; lulu.happy = 1; after(0.2, () => Snd.cheer()); payNext(); toast('「好啦，原價就原價…」他乖乖付錢了', 2400);
}
function scoldGood(c) {
  const n = look(c); D.oops++; if (c.a.rage > 0 && c.st !== 'pay') { toast(`${n}本來就等得不耐煩，被你一罵…`, 1200); return blowUp(c, '被罵了'); }
  rep(-0.1); if (!c.hurt) { c.hurt = 1; c.a.happy = 0; c.a.sadT = 2; if (c.max > 1) c.pat = Math.max(c.max * 0.12, c.pat - c.max * 0.2); Snd.play('whine', 0.5, 1.2); say(c, '我怎麼了嗎…', 1.8); return toast(`${n}不是奧客，莫名其妙被罵。口碑掉了`, 2600); } cry(c, '被罵哭');
}
function scoldKid(k) { k.path = null; k.at = null; k.st = 'kid'; k.what = 0; k.t0 = 1; k.t = 5; k.a.happy = 0; k.a.nod = 0; k.a.base = 'sad'; k.a.sadT = 2; k.face = aim2(k, P); say(k, '喔…', 1.4); Snd.play('whine', 0.45, 1.5); after(1, () => { if (!kidOn() || KD.k !== k) return; say(KD.p, any(['欸，他還小耶！', '你幹嘛兇我小孩！', '小孩子懂什麼啦！']), 2.2); Snd.growl(1); }); after(4.9, () => { if (KD && KD.k === k && !KD.over) k.a.base = 'joy'; }); toast('小孩安靜了一下子。要有用，還是得罵家長', 2600); }
function scoldPa(p) {
  p.face = aim2(p, P); if (sass(p)) { say(p, any(EXCUSE), 2.2); p.a.base = 'angry'; Snd.growl(1); if (S.vent) ease(2); return; }
  const m = hitN(), n = KD.hits = Math.min(m, KD.hits + 1), last = n >= m; if (n === 1) dropPhone(); p.a.base = 'sad'; Snd.play('huh', 0.6, 1.2 + n * 0.05); if (S.vent) { S.vyell++; ease(4); } say(p, last ? SHAME[7] : SHAME[S.vent ? n - 1 : (n - 1) * 2], 1.8); p.tag = last ? '' : `再 ${m - n} 下就走`; if (!last) return;
  if (!S.vent) { S.yell = (S.yell || 0) + 1; D.yell++; if (!rudes().length) S.aim = 0; } Snd.flee(); kidDone(`${look(p)}被罵到牽著小孩走了`, 0.06, 8); kidLeave(2.7, 2.8); p.a.panic = 1; KD.k.a.base = 'sad';
}
