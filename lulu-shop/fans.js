/* 讓人想再開一天的事，二：熟客。
   每種動物有名字、喜歡的東西（z 是 ZONES 的編號）和五封信。結帳、幫忙、等久了去安撫都會加心意（S.fans），
   滿了就升一級（S.flv），當天晚上收到一封信和禮物。S.mail 是還沒看的信。
   來亂的奧客就算長得一樣，也是別人（c.fan 是 0），不加心意，也不會叫出名字。 */
const LVUP = [5, 18, 45, 90, 160], PERK = ['知道名字和喜好', '不插隊、不殺價', '願意多等 30% 時間', '有時多買一件喜歡的', '每天早上送你 $100'], GIFT = ['送你 $50', '送你 $100', '送你 1 包貼紙', '送你 $300', '送你自己的貼紙'];
const FANS = [
  { n: '棉棉', z: 0, l: ['我叫棉棉。每次來都不好意思說話，因為你一直搖尾巴，我怕我會笑出來。', '我有一本日記，每天貼一小段紙膠帶。今天貼的是柴犬那一卷。', '昨天心情不好，本來不想寫日記。後來想到店裡的燈還亮著，就寫了一行。', '日記本快用完了。我翻回第一頁，貼的就是在這裡買的第一卷紙膠帶。', '新的日記本，第一頁想留給你。請幫我蓋一個腳印，蓋歪也沒關係。'] },
  { n: '阿竹', z: 5, l: ['我是阿竹，最近在找工作。履歷寫了七張，每一張都有錯字。', '今天去面試，對方問我專長。我說很會搬東西，也很會睡午覺。', '沒有上。可是在這裡買的筆很好寫，我決定再寫一張。', '面試的人說我的字很好看。我跟他說，是筆好。', '我錄取了！第一天上班，我把那支筆別在口袋上。謝謝你每次都等我慢慢挑。'] },
  { n: '雪球', z: 3, l: ['我是雪球。阿嬤住很遠，我每個禮拜寄一張明信片給她。', '阿嬤不太會寫字，她寄回來一片壓乾的葉子。我猜是說她很好。', '阿嬤把這裡的明信片全部貼在冰箱上。她說打開冰箱，心情就會好。', '阿嬤問這家店是誰開的。我說是一隻狗，她笑了好久。', '下個月阿嬤要來找我，第一站就是這裡。那天請你把圍裙燙一下。'] },
  { n: '大福', z: 1, l: ['我是大福，在巷口做麵包。袋子的封口我都用貼紙，客人說捨不得撕。', '今天烤焦一整盤。我貼上草莓貼紙送給鄰居，他們說焦的也好吃。', '有個小朋友每天來買麵包，其實是在收集貼紙。我裝作不知道。', '我做了一款新麵包，耳朵尖尖的，尾巴捲捲的。你猜是誰？', '嚕嚕麵包賣完了，隊伍排到你們店門口。我留了一個給你，沒有放巧克力。'] },
  { n: '墨墨', z: 4, l: ['我叫墨墨，寫小說的。第一章寫了三年，現在還在第一章。', '我在店裡站很久，不是在挑筆記本，是在偷聽大家說話。這叫取材。', '第二章開始了！主角是一隻不會說話，可是什麼都懂的狗。', '編輯說主角太可愛了，不像真的。我請他自己來店裡看。', '書寫完了。最後一頁只有一句話：那天晚上，文具店的燈還亮著。'] },
  { n: '小楓', z: 0, l: ['我是小楓，學畫畫的。老師說我用的顏色太吵，我覺得剛剛好。', '我用紙膠帶貼了一幅畫，沒有用到半滴顏料。手指黏到晚上。', '比賽落選了。評審寫「很有想法」。我把那張紙條貼在牆上，旁邊貼滿星星。', '我在畫你們的店。窗戶很難畫，你的尾巴更難，它都不停下來。', '那幅畫得獎了！名字叫《下班前的文具店》。頒獎那天，我要穿跟你一樣的圍裙。'] },
  { n: '阿虎', z: 2, l: ['我是阿虎。大家看到我就讓路。我沒有生氣，臉長這樣而已。', '我在蒐集印章。去過的地方都蓋在一本本子裡，你們這一頁已經蓋了四次。', '今天有個小朋友怕我。我在手背上蓋一隻小貓給他看，他就不怕了。', '鄰居說我最近比較愛笑。我去照鏡子，跟以前一樣啊。', '本子蓋滿了。女兒從頭翻到尾，說最喜歡文具店這一頁。我也是。'] },
  { n: '栗子', z: 4, l: ['我叫栗子！功課本又用完了，因為我都在後面畫你。', '老師沒收我的本子。下課的時候他說畫得很像，又還給我了。', '我存了十二天的零用錢，只買一本。請不要跟別人說我數了三次。', '我當上班長了。第一件事，是規定大家要愛惜鉛筆。', '作文題目是「我長大以後」。我寫我要開一家文具店，店長還是你。'] }];
const flv = i => (S.flv || {})[i] || 0, chum = i => flv(i) > 1, fanName = i => LOOKS[i].n + (flv(i) ? FANS[i].n : ''), nick = c => c.fan && flv(c.ci) && FANS[c.ci] ? FANS[c.ci].n : '', dear = c => c.fan && flv(c.ci) > 2 ? 1.3 : 1;
/* 還有別人可以當奧客時，就不要找常客來演 */
const skipFan = i => chum(i) && LOOKS.some((_, j) => !chum(j) && j !== S.kci && !hired(j) && !custs.some(c => c.ci === j));
/* 熟了之後，有時會多買自己喜歡的 */
function favor(i, q, rk) { const f = FANS[i], l = flv(i); if (!rk && f && l && !q.list.includes(f.z) && S.stock[f.z] > 0 && q.list.length < 4 && R2() < (l > 3 ? 0.4 : 0.2)) q.list.push(f.z); return q; }
function likeBy(i, n) { if (!FANS[i]) return 0; const v = S.fans[i] = (S.fans[i] || 0) + n, l = flv(i); if (l > 4 || v < LVUP[l]) return 0; S.flv[i] = l + 1; S.mail.push(['f', i, l + 1]); if (l > 3 && pageDone(FANP)) S.mail.push(['p', FANP]); return l + 1; }
function like(c, n) {
  if (S.vent || !c.fan || !FANS[c.ci]) return; burst(c.x, 1.25, c.z, '#ff8fa0', 6); const was = fanName(c.ci), l = likeBy(c.ci, n * lk('love', 1) * fes('love', 1)); if (!l) return;
  after(1.7, () => { snd('heart', () => Snd.find()); toast(l < 2 ? `跟${was}變熟了，原來名字叫${FANS[c.ci].n}。晚上會收到信` : `${fanName(c.ci)}的心意滿了一格，晚上會收到信`, 3200); });
}
/* 來上班的工讀生沒有機會當客人，每天算一次心意 */
function fansNight() { LOOKS.forEach((_, i) => { if (FANS[i] && hired(i)) likeBy(i, 5); }); }
/* 打烊時說一聲：誰快要升級了 */
function fanNear() { const l = FANS.map((f, i) => ({ i, d: flv(i) > 4 ? 99 : LVUP[flv(i)] - (S.fans[i] || 0) })).filter(o => o.d < 5 && (S.fans[o.i] || 0) > 0 && !hired(o.i)).sort((a, b) => a.d - b.d)[0]; return l ? `${fanName(l.i)}再來一兩次，就會寫信給你。` : ''; }

/* ---- 信（奧客圖鑑多一張、集滿一頁，也用這張紙） ---- */
let mailNow = null, mailThen = null;
/* then：看完要做的事，沒有的話就接著準備明天 */
function openMail(m, then) {
  mailNow = m; mailThen = then || null; faces(); const [k, a, b] = m; let h, t, g, im, go = '收下'; if (k === 'z' || k === 'o') [h, t, g, im, go] = fesMail(m); if (k === 'f') { S.mailN++; h = `${fanName(a)}的信`; t = FANS[a].l[b - 1]; g = `${GIFT[b - 1]}。從現在起：${PERK[b - 1]}`; im = icons['fan-' + a]; if (b === 3) S.packs++; else if (b < 5) S.money += [50, 100, 0, 300][b - 1]; }
  if (k === 'b') { const s = PAGES[BAD].s[a]; h = `奧客圖鑑：${s.n}`; t = s.q; joyCount(); g = `收集冊多了一張：每趕走一個奧客，現在多拿 ${cash(boon('bad'))}`; im = icons[s.ic]; } if (k === 'p') { const p = PAGES[a]; joyCount(); h = `「${p.n}」變強了！`; t = `從現在起，${p.d(boon(p.id))} ${p.z >= 0 ? '' : p.u(boon(p.id))}。`; g = '收集冊的好處，會一直有效'; im = icons[p.ic]; } S.st = 'mail'; save(); $('mailh').textContent = h; $('mailt').textContent = t; $('mailg').textContent = g; $('mailgo').textContent = go; $('maili').src = im; $('mail').classList.toggle('bad', k === 'b'); ui('mail'); k === 'p' || (k === 'z' && a) ? snd('page', () => Snd.cheer()) : snd(k === 'b' ? 'sticker' : 'letter', () => { Snd.paper(); Snd.give(); }, 1); if (k === 'f') after(0.5, () => snd('gift')); $('mailgo').focus({ preventScroll: true });
}
function closeMail() { if (S.st !== 'mail') return; mailNow = null; const f = mailThen; mailThen = null; if (f) return f(); S.st = 'day'; nextDay(); }

/* ---- 熟客名單 ---- */
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.4 2.5 12 2.5 8.4 2.5 5.5 4.7 3.5 7.2 3.5c2 0 3.7 1.1 4.8 3 1.1-1.9 2.8-3 4.8-3 2.5 0 4.7 2 4.7 4.9 0 3.6-2.5 7-9.5 12.6z"/></svg>';
let fanSel = -1;
function drawFans() {
  const i = fanSel, one = i >= 0; $('fanh').textContent = one ? fanName(i) : '熟客'; $('fanback').hidden = !one; $('fant').textContent = one ? '收到的信' : '結帳、幫忙、等久了去安撫，心意就會增加。買到喜歡的東西，加更多。';
  $('fanl').innerHTML = one ? FANS[i].l.slice(0, flv(i)).map((t, k) => S.mail.some(m => m[0] === 'f' && m[1] === i && m[2] === k + 1) ? '' : `<li class="ltr"><p>${t}</p><small>第 ${k + 1} 封。${PERK[k]}</small></li>`).join('') || '<li class="ltr"><p>還沒有收到信。</p></li>'
    : FANS.map((f, i) => { const l = flv(i), v = S.fans[i] || 0, a = l ? LVUP[l - 1] : 0, k = l > 4 ? 0 : clamp((v - a) / (LVUP[l] - a), 0, 1); return `<li><button data-f="${i}"><img src="${icons['fan-' + i]}" alt=""><span><b>${fanName(i)}${hired(i) ? '（來上班了）' : ''}</b><u aria-label="${l} 顆心">${LVUP.map((_, n) => `<i style="--k:${n < l ? 1 : n === l ? k.toFixed(2) : 0}">${HEART}${HEART}</i>`).join('')}</u><small>${l ? `喜歡${ZONES[f.z][1]}。` : '還不熟。'}${l > 4 ? '一輩子的熟客' : `下一顆心：${PERK[l]}`}</small></span></button></li>`; }).join(''); $('fanl').scrollTop = 0;
}
function openFans() { bookFrom(); faces(); fanSel = -1; S.st = 'fans'; drawFans(); ui('fans'); Snd.paper(); $('fanx').focus({ preventScroll: true }); }
