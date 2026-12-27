/* 客人結完帳的表情：愛心、笑臉、哭臉、生氣臉。看他從排隊到結完帳等了多久，寫評價的時候也看這個。
   k 是剩下的耐心，從 1（完全沒等）往下掉，跟泡泡裡那條線是同一個數字：
     75% 以上  愛心：五顆星，還會抵掉一個小缺點（地板髒之類的）
     55% 以上  笑臉：五顆星
     30% 以上  哭臉：少一顆星（泡泡角落冒青筋的時候）
     不到 30%  生氣臉：少兩顆星（線變紅、泡泡會抖的時候）
   店員結帳也一樣看他排了多久。自助結帳機不用排隊，幾乎都是愛心。
   暫停、看突發狀況、停電的時候 simStep 不會跑，所以不算在等。 */
const MOODN = ['愛心', '笑臉', '哭臉', '生氣臉'], MOODK = [0.75, 0.55, 0.3], MOODP = (() => {
  const dot = (y, r = 2) => `<circle cx="14" cy="${y}" r="${r}" fill="#3b2720"/><circle cx="26" cy="${y}" r="${r}" fill="#3b2720"/>`, ln = d => `<path d="${d}" fill="none" stroke="#3b2720" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`, head = c => `<circle cx="20" cy="20" r="17" fill="${c}" stroke="#3b2720" stroke-width="1.6"/>`;
  return ['<path d="M20 35.5C7.5 27 3.5 20.5 3.5 13.8 3.5 8.6 7.4 5 12 5c3.4 0 6.4 1.9 8 5 1.6-3.1 4.6-5 8-5 4.6 0 8.5 3.6 8.5 8.8 0 6.7-4 13.2-16.5 21.7z" fill="#e5304a"/><path d="M11 10q-2.6 1.2-2.6 4.4" fill="none" stroke="#ffd9de" stroke-width="2.4" stroke-linecap="round"/>',
    head('#ffd257') + ln('M10.8 17.5q3-4 6 0M23.2 17.5q3-4 6 0') + '<path d="M11.5 23h17a8.5 8.5 0 0 1-17 0z" fill="#a8362a" stroke="#3b2720" stroke-width="1.6" stroke-linejoin="round"/>',
    head('#93c8ef') + dot(18.5) + ln('M9.5 14.5l6-3M30.5 14.5l-6-3M13.5 30q5-5 10 0') + '<path d="M30 21c2.4 3.4 3.4 4.8 3.4 6.5a3.4 3.4 0 0 1-6.8 0c0-1.7 1-3.1 3.4-6.5z" fill="#fffdf6" stroke="#2b6aa5" stroke-width="1.4"/>',
    head('#f0603f') + dot(20.5) + ln('M9 13l8 4M31 13l-8 4M13 30.5q7-6 14 0')].map(s => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="80" height="80">${s}</svg>`));
})();
MOODP.forEach((p, i) => { icons['mood-' + i] = p; });
const moodImg = m => MOODP[m] ? `<img class="mi" src="${MOODP[m]}" alt="${MOODN[m]}">` : '';

/* 每一步：記住他等到最沒耐心的時候剩多少（lo）、排不進隊伍等了多久（wq）、店員刷了多久（ct，嚕嚕結帳的話在 joyPaid 記） */
function moodStep(c, dt) {
  if (c.st === 'queue') c.lo = Math.min(c.lo ?? 1, clamp(c.pat / c.max, 0, 1)); else if (c.st === 'auto') c.ct = (c.ct || 0) + dt; else if (c.st === 'browse' && c.wait) c.wq = (c.wq || 0) + dt * 0.5;
}
/* 結完帳要走了：決定表情。c.wt 只看等多久（評價用），c.fc 是畫出來的（少找錢、被誤會、殺價沒成功的人，最好也只有哭臉） */
function moodSet(c) {
  if (S.vent || c.role) return; const slow = Math.min(0.5, Math.max(0, (c.ct || 0) - 8 - c.cart.length * 3) / 60), k = (c.lo ?? 1) - (c.wq || 0) / 44 - slow, n = MOODK.findIndex(v => k >= v);
  c.wt = n < 0 ? 3 : n; c.fc = Math.max(c.wt, c.sh || c.a.cap || (c.hag && !c.off) ? 2 : c.hag ? 1 : 0); D.moods = D.moods || [0, 0, 0, 0]; D.moods[c.fc]++;
  if (c.fc > 1) { c.a.happy = c.a.wave = 0; c.a.base = c.fc > 2 ? 'angry' : 'sad'; }
}
/* 打烊單的一行：每種表情幾位 */
const moodSum = () => D.moods ? [['結完帳的表情', D.moods.map((n, i) => n ? moodImg(i) + n : '').join('')]] : [];
