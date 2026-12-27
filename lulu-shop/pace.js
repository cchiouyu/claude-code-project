/* 快轉：沒有事要嚕嚕做的時候，店裡走 3 倍快；有事就自動慢下來，做完再繼續快。
   按一次就一直開著（store 的 ff），下次開店也記得。 */
const FF = 3; let ffOn = 0, ffRun = 0, ffIdle = 0;
/* 現在有事要玩家做，或玩家正在動手 */
const needMe = () => !!(darkOn() || P.go || P.box || track || rolls.length || S.aim || S.dance || S.sx || S.sy || keys.w || keys.a || keys.s || keys.d || kidOn() || CAM.fp || glanceOn() || (lulu.mop || 0) > 0
  || custs.some(c => c.role || c.st === 'rude' || hot(c)) || (!arr.length && !custs.length && dirt.length && !S.staff.clean) || (webLeft() && (!S.staff.pack || S.t < (S.pkT || 0) + 1)) || (!S.staff.stock && !has('u_helper') && zs().some(z => S.stock[z] < 1 && canFill(z) > 0)));
function pace(dt) {
  const calm_ = S.st === 'open' && !S.vent && !needMe(), run = ffOn && calm_ ? 1 : 0, b = $('ff'); if (b.hidden !== !!S.vent) b.hidden = !!S.vent; if (run !== ffRun) { ffRun = run; b.classList.toggle('run', !!run); }
  /* 第一次閒下來的時候說一聲 */
  if (!ffOn && calm_ && (S.day > 1 || S.served > 1) && !store.get('ff', 0)) { ffIdle += dt; if (ffIdle > 5) { store.set('ff', 1); b.classList.add('tip'); setTimeout(() => b.classList.remove('tip'), 6000); toast('沒事做的時候，按右上角的 ▶▶ 可以快轉', 5000); } } else ffIdle = 0;
  if (!run) return step(dt); for (let i = 0; i < 2; i++) step(dt * FF / 2);
}
function ffShow() { const b = $('ff'); b.classList.toggle('on', !!ffOn); b.setAttribute('aria-pressed', !!ffOn); }
function ffBtn() { if (S.st !== 'open' || S.vent) return; ffOn = ffOn ? 0 : 1; store.set('ff', ffOn ? 2 : 1); ffShow(); Snd.pop(); toast(ffOn ? '快轉：沒事的時候走 3 倍快，有事會自動慢下來' : '恢復正常速度', 2600); }
ffOn = store.get('ff', 0) === 2 ? 1 : 0;
