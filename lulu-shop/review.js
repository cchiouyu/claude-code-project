/* 讓人想再開一天的事，四：地圖上的評價。
   客人離開時，noteRv 記下他今天遇到什麼（D.rv）。打烊後 rvNight 挑幾位出來寫評價，嚕嚕可以一則一則回。
   回好評：對方的心意多一點。跟負評道歉：他明天會再來，那天讓他滿意，舊的負評就改成五顆星。奧客亂寫的可以檢舉，會被移除。
   S.rv：n 是一到五顆星各幾則（一開始的 8 則是前任店長留下的，平均 2 顆星），log 是最近的評價，day 是今天還沒看的，back 是答應再來的，lv 是店的稱號，tx 是最近用過的句子。
   打烊時沒回完就關掉遊戲的話，隔天早上 rvDawn 會先拿出來補看。
   評分跟口碑（S.rep）是兩回事：口碑很快就滿，評分要靠很多好評慢慢拉上去。 */
const RANK = [{ r: 3, n: 14, t: '巷口的小店', p: 1 }, { r: 3.4, n: 20, t: '會想再來的小店', p: 1 }, { r: 3.7, n: 28, t: '附近的好評店', p: 2 }, { r: 4, n: 40, t: '口袋名單', p: 2 }, { r: 4.1, n: 55, t: '人氣文具店', p: 2 }, { r: 4.2, n: 75, t: '特地來也值得的店', p: 3 }, { r: 4.3, n: 100, t: '大家都在傳的店', p: 3 }, { r: 4.4, n: 130, t: '街上的驕傲', p: 3 }, { r: 4.5, n: 170, t: '傳說中的文具店', p: 5 }];
const rv0 = (served = 0) => { const g = Math.round(served * 0.26), a = Math.round(g * 0.8), b = Math.round(g * 0.12); return { n: [3, 3, 1, 1 + b + (g - a - b), a], log: [], day: [], back: [], lv: 0, id: 0, tx: [] }; };
/* 一種遭遇一組，同一句近期不會重複。x 開頭是奧客寫的 */
const RVT = {
  rage: ['等到天黑都沒有人理我。店長很可愛，可是店長沒有理我。', '站到腳麻。文具很好，我的腳不好。', '排了很久，氣到直接走掉。回家才想起來，我本來要買什麼也忘了。', '我舉手舉了五分鐘，還以為自己在上課。', '等待的時間，夠我把架上的東西全部取一遍名字。', '店長一直在忙，從我面前跑過去七次。', '我只是有一個小問題，等到變成大問題。', '生氣了，走到巷口又有點想回去。'],
  gone: ['想買的剛好賣完了。我摸摸空空的架子就回家了。', '白跑一趟。架子很乾淨，因為上面沒有東西。', '排隊的人太多，我又走出來了。', '只差一點點就買到了。那一點點叫作有貨。', '什麼都沒買到，倒是跟店長對看了很久。'],
  dear: ['東西很好，價錢也很好…好高。我先回家存錢。', '拿起來，看了標價，又輕輕放回去。', '比想像中貴了一點。下次特價請叫我。', '我的零用錢說不行。'],
  cheap: ['遇到特價，本來買一個，最後買三個。', '這個價錢，店長是不是算錯了？我趕快結帳。', '特價的牌子好大一個，我就走進來了。'],
  hurt: ['我什麼都沒做，就被店長誤會了。耳朵到現在還是垂的。', '店長好像把我認成別人。我平常很乖的。', '莫名其妙挨了一下。我只是在挑東西。', '我長得很像壞人嗎？回家照了好久的鏡子。', '本來想跟店長說哈囉，結果我先嚇一跳。'],
  short: ['少找我錢，後來有補給我。店長的手是肉球，我可以理解。', '找錢找錯了。文具一百分，數學再加油。', '拿到零錢的時候，我數了三次。'],
  slip: ['地上有奶茶，我滑了一跤，屁股印還留在那邊。', '地板太滑，我是坐著滑到收銀台的。', '滑倒了。大家都在問我痛不痛，只有我在找我的面子。', '建議門口寫「小心奶茶」。', '我摔倒的姿勢很好看，可惜沒有人給分數。'],
  warn: ['等得有點久，還好店裡很好逛。', '隊伍很長，我把招牌上的字讀了三遍。', '東西很好，動作再快一點就更好了。', '排隊的時候看完一整面紙膠帶，就當作免費參觀。'],
  slow: ['結帳等到我把購物清單重寫了一遍。東西很好，隊伍不好。', '在收銀台前面想了一下人生。想完了，還沒輪到我。', '耐心用完了，幸好零用錢還在。東西有買到，心情沒有。', '店長跑來跑去很辛苦。我站著不動，也很辛苦。', '等結帳的時候，我跟前後的客人都變成朋友了。'],
  yuck: ['地板黏黏的，我走路到現在還有聲音。', '踩到泥巴了。下雨天難免啦，記得拖一下。', '東西都很喜歡，只有地板不太喜歡我的鞋子。', '帶了貼紙回家，也帶了一點地板回家。'],
  find: ['跟店長說要找什麼，牠聞一聞就帶我過去了。', '我找了十分鐘的東西，店長兩秒就找到。鼻子真的有差。', '忘了那個東西叫什麼，用比的，店長也看得懂。'],
  out: ['架上賣完了，店長馬上去搬一整箱出來。那個箱子比牠還高。', '本來缺貨，等一下就補好了。看牠搬東西，心都軟了。'],
  spill: ['我把紙膠帶撞得滿地都是，店長一卷一卷撿回來。對不起，也謝謝。', '打翻東西，沒有人罵我。店長還撿得很開心。'],
  lost: ['東西掉在店裡，店長趴在地上一路聞，真的找到了。', '我掉的東西，牠用鼻子找回來。這是哪一種服務？'],
  gift: ['不知道該送什麼，問店長就對了。朋友打開的時候一直笑。', '幫我挑的禮物，對方說「你怎麼知道」。我不知道，是狗知道。'],
  stamp: ['店長示範蓋印章，一次就蓋正。我回家練了二十次。', '看牠蓋印章，比看比賽還緊張。'],
  good: ['我很在意封面，店長陪我挑到一本完全沒有傷痕的。', '挑筆記本挑了很久，店長都沒有催我。'],
  talk: ['今天我不太乖。店長沒有兇我，只是坐在旁邊看著我，我就不好意思了。', '本來很生氣，店長走過來先搖尾巴。我就忘了在氣什麼。', '別家店會趕人，這家店會先跟你講道理。用汪的。', '牠汪了兩聲，我聽懂了：慢慢來，大家都會輪到。', '店長好好跟我說，我就好好買東西了。原來這麼簡單。'],
  rich: ['店長好大方，還多找錢給我。（應該是算錯了）', '回家發現零錢變多了。我會再來花掉的，店長別難過。'],
  fast: ['結帳好快，我的皮夾都還沒收好。', '算錢又快又準，比我家的計算機可靠。', '從排隊到走出門，一首歌都還沒唱完。'],
  many: ['本來只要買一樣，最後提了一整袋回家。', '說好只看看的。我的錢包不同意，可是我很快樂。'],
  z0: ['紙膠帶多到我站在牆前面不會動。', '買了一卷紙膠帶，回家把整張桌子都貼了。'], z1: ['貼紙太可愛，每一張都想撕，每一張都捨不得撕。', '貼紙貼在水壺上，同事問了一整天。'], z2: ['印章蓋起來很清楚，邊邊也沒有糊。', '買了印章以後，家裡沒有一張紙是空白的。'], z3: ['明信片買了三張，有一張是寄給自己的。', '寄出去的明信片，朋友說捨不得收進抽屜。'],
  z4: ['筆記本的紙很好寫，不會透到後面。', '新筆記本的第一頁最難寫，我先寫了這家店的名字。'], z5: ['這支筆很順，我拿它寫了這則評價，寫完才想到要用手機。', '筆很好寫，字還是一樣醜。這不是筆的問題。'], z6: ['布包很耐裝，今天裝了三顆橘子和一本書。', '背著布包走在路上，有人問我在哪裡買的。'], z7: ['用新的馬克杯喝水，水變好喝了。', '馬克杯放在公司，大家都知道那是我的。'],
/* 擴店以後的商品 */ g0: ['買了一瓶水，結果站在冰箱前面選了五分鐘。', '逛到口渴，剛好有飲料。這家店很懂我。'], g1: ['零食放在文具旁邊，太危險了，我每次都多拿一包。', '說好是買給小孩的。小孩說他沒有吃到。'], g2: ['色鉛筆削出來的木屑都捨不得丟。', '新的色鉛筆，第一枝用完的是藍色，因為一直畫天空。'], g3: ['鉛筆終於有家了，書包裡面安靜很多。', '鉛筆盒的拉鍊很順，上課一直拉，被老師看了一眼。'], g4: ['繪本買給孩子，結果我先看哭。', '睡前唸了三遍，唸的人先睡著。'], g5: ['玩偶買回家，床上又少一個位子。', '牠在架上看著我，我就知道今天要多帶一隻回家。'], g6: ['買了傘以後，連續五天都是好天氣。', '傘很好撐，風大也沒有開花。'], g7: ['新書包背起來，走路都比較快。', '書包很耐裝，連我的藉口都裝得下。'], g8: ['積木蓋了一整個下午，最後蓋出一家文具店。', '本來是買給小孩的，現在是我每天晚上在蓋。'], g9: ['鋼筆寫起來很順，連購物清單都寫得像情書。', '存了三個月買的鋼筆，每天都想找東西來寫。'],
  back: ['昨天的評價我改掉了。今天店長看到我，尾巴搖到我看不清楚。', '店長請我再來，我就來了。這次完全不一樣，改成五顆星。', '本來還在生氣，進門三秒就不氣了。更新評價。', '會道歉的店，值得五顆星。', '我原諒牠了。牠用眼睛跟我說對不起，很難不原諒。', '上次不算，重新打分數。這次什麼都好。', '再去了一次，才知道上次只是牠太忙了。', '把舊的評價刪掉了。誰沒有手忙腳亂的時候呢。'],
  xmess: ['翻幾下東西而已，就被膠帶追著跑。', '東西掉到地上，是地板的問題。', '我在幫忙整理架子，只是整理的方向不一樣。', '一家文具店，膠帶怎麼可以用飛的？'], xcut: ['我只是站在前面看風景，就被趕出來。', '隊伍前面空空的，我才站過去的。後面有人？沒注意。', '我趕時間。大家也趕時間？那不一樣，我的時間是我的。', '排隊好麻煩，建議店家以後只排我一個。'], xhag: ['不能殺價，一塊錢也不行。店長還是一隻狗。', '我說了三次「算便宜一點」，牠歪頭看我三次。', '我出一半的價錢，牠汪了一聲。我覺得牠是同意的意思。', '別家都有送袋子、送筆、送貼紙。別家在哪裡？我忘了。'], xread: ['站著看完一本也不行？我才看到第九頁。', '椅子不舒服，看書的時候一直有人看我。', '書很好看，還沒看到結局就被請出去了，請告訴我兇手是誰。', '這裡沒有冷飲，也沒有靠枕，當圖書館不太及格。'], xpen: ['試寫了四十支筆，每一支都能寫。扣一顆星。', '紙上寫滿了，才跟我說要買。', '我只是在試寫，寫的剛好是我的小說第一章。', '筆都很好寫，所以我不用買，記得就好。']
};
/* 熟客買到喜歡的東西 */
const RVF = ['我的日記又多了一卷新的紙膠帶。店長記得我喜歡哪一種。', '面試用的筆在這裡買的。會不會上不知道，字很漂亮。', '這禮拜的明信片買好了，阿嬤應該會貼在冰箱最上面。', '麵包袋的封口又有新貼紙了。今天的麵包特別好賣。', '買了筆記本，第三章有地方寫了。店長有看懂，牠點頭了。', '紙膠帶當顏料用，這家的顏色最吵，我最喜歡。', '又蓋了一頁。我的本子裡，這家店已經比車站還多了。', '我用自己的零用錢買的！老師說筆記本不可以畫畫，我畫在封面裡面。'];
const RVO = { help: '不過店長有幫我的忙，多給一顆星。', talk: '不過店長有過來安撫我，多給一顆星。', fast: '不過結帳很快，多給一顆星。' };
const RVW = ['汪！', '汪汪！（謝謝你，尾巴在搖了）', '汪。（下次再來，幫你留好位子）', '嗚汪！（看到了，好開心）', '汪？汪！（有你真好）'], RVS = '嗚…（對不起，請再給我們一次機會）';

/* ---- 客人離開時記一筆 ---- */
function noteRv(c, ok) {
  if (S.vent || c.role || c.out || !S.rv) return; const L = D.rv = D.rv || [], it = c.cart[0], o = { i: c.ci, s: 5 };
  if (c.nice && ok && (!c.fan || c.hag)) { L.push({ i: c.ci, s: 5, k: 'talk', ...(c.fc >= 0 ? { m: c.fc } : {}) }); return; } // 奧客被勸好，付了錢才走
  if (!c.fan || (c.hag && ok)) { const k = c.fan ? 'hag' : c.rk; if (RVT['x' + k]) L.push({ i: { mess: 5, cut: 4, hag: 3, read: 2, pen: 7 }[k], s: 1, x: 1, k: 'x' + k }); return; }
  const zk = z => z > 7 ? 'g' + S.sh[z - 8].t : 'z' + z; if (it) o.z = (it.z > 7 ? zk(it.z) : it.z) + '-' + it.k; const help = c.did && RVT[c.did] ? c.did : '';
  if (!ok) Object.assign(o, c.dark ? { s: 2, k: 'dark' } : c.hurt ? { s: 1, k: 'hurt' } : c.rk === 'rage' ? { s: 1, k: c.warn ? 'rage' : 'short' } : c.dear && !c.slip ? { s: 3, k: 'dear' } : { s: 2, k: c.slip ? 'slip' : 'gone' });
  else {
    const B = [c.hurt && ['hurt', 3], c.slip && ['slip', 2], c.sh && ['short', 2], c.wt > 2 && ['slow', 2], c.wt === 2 && ['warn', 1], c.yuck && ['yuck', 1]].filter(Boolean);
    const lose = B.reduce((a, b) => a + b[1], 0), nice = help ? 'help' : c.nice ? 'talk' : c.fc === 0 ? 'fast' : ''; if (c.fc >= 0) o.m = c.fc; // 小毛病遇到幫忙、安撫或結帳很快，就不扣了。結完帳的表情也記著
    if (lose > (nice ? 1 : 0)) { o.k = B[0][0]; if (nice) o.o = nice; o.s = clamp(5 - lose + (nice ? 1 : 0), 1, 4); }
    else o.k = any([help, help, c.nice && 'talk', c.lostm && 'rich', c.wt === 0 && R2() < 0.5 && 'fast', c.sale && 'cheap', c.cart.length > 2 && 'many', flv(c.ci) && c.cart.some(i => i.z === FANS[c.ci]?.z) && 'fan', it && zk(it.z)].filter(Boolean)) || 'fast';
  }
  L.push(o);
}

/* ---- 答應再來的客人 ---- */
function rvBack(rk) { if (rk || S.vent || !S.rv) return undefined; const b = S.rv.back.find(b => b.d !== S.day && b.i !== S.kci && !hired(b.i) && !custs.some(c => c.ci === b.i)); if (!b) return undefined; b.d = S.day; return b.i; }
function rvHello(c) { const b = c.fan && !S.vent && S.rv && S.rv.back.find(b => b.i === c.ci && b.d === S.day && !b.c); if (!b) return; b.c = 1; after(1.4, () => custs.includes(c) && toast(`${look(c)}又來了！讓他滿意，負評就會改成五顆星`, 3600)); }

/* ---- 打烊：挑幾位寫評價。在 S.day 已經加一之後呼叫 ---- */
const rvAll = () => S.rv.n.reduce((a, b) => a + b, 0), rvAvg = () => S.rv.n.reduce((a, b, i) => a + b * (i + 1), 0) / Math.max(1, rvAll());
/* 沒用過的先用；都用過了，就用最久以前的那一句 */
function rvText(k, i, z) { const age = t => { const n = S.rv.tx.indexOf(t.slice(0, 8)); return n < 0 ? 99 : n; }; if (k === 'fan' && age(RVF[i]) < 99) k = z ? (z[0] === 'g' ? '' : 'z') + z.split('-')[0] : 'many'; const L = k === 'fan' ? [RVF[i]] : RVT[k] || RVT.fast, /* 舊紀錄裡可能有已經拿掉的（跳舞） */ old = Math.max(...L.map(age)), t = any(L.filter(t => age(t) === old)); S.rv.tx = [t.slice(0, 8), ...S.rv.tx].slice(0, 44); return t; }
function rvNight() {
  const V = S.rv, P = shuffle((D.rv || []).slice()), used = new Set(), tags = new Set(), out = []; rvFile();
  const add = o => { if (used.has(o.i) && !o.x) return; if (!o.x) used.add(o.i); tags.add(o.k); const r = { id: ++V.id, d: S.day - 1, i: o.i, s: o.s, t: rvText(o.k, o.i, o.z) + (RVO[o.o] || '') }; if (o.z) r.z = o.z; if (o.m >= 0) r.m = o.m; if (o.x) r.x = o.k.slice(1); if (o.k === 'back') { r.ed = 1; r.s = 5; } V.n[r.s - 1]++; V.day.push(r); out.push(r); };
  V.back = V.back.filter(b => { const got = P.filter(o => o.i === b.i && !o.x); if (!got.length) return S.day - b.t < 4; if (got.every(o => o.s > 3)) { if (V.n[b.s - 1] > 0) V.n[b.s - 1]--; const old = V.log.find(r => r.id === b.id); if (old) old.g = 2; add({ i: b.i, k: 'back', z: got[0].z }); } return false; });
  const max = clamp(Math.round(P.length / 3), 2, 6), low = P.filter(o => !o.x && o.s < 4).sort((a, b) => a.s - b.s), bad = low.slice(0, low.length > 3 ? 2 : 1), troll = R2() < 0.6 ? P.filter(o => o.x).slice(0, 1) : [];
  bad.forEach(add); troll.forEach(add); const good = P.filter(o => !o.x && o.s > 3); good.sort((a, b) => tags.has(a.k) - tags.has(b.k)); for (const o of good) if (out.length < max && !tags.has(o.k)) add(o); for (const o of good) if (out.length < Math.min(max, 3)) add(o);
  V.day.sort((a, b) => (b.ed || 0) - (a.ed || 0) || a.id % 3 - b.id % 3);
}

/* ---- 畫面 ---- */
let rvOn = 0, rvRun = 0, rvThen = null; const str = v => `<span class="str" style="--v:${v}" role="img" aria-label="${v} 顆星">★★★★★</span>`;
/* 看完的收進紀錄 */
function rvFile() { const V = S.rv; V.log = V.day.filter(r => !r.g).reverse().concat(V.log).slice(0, 24); V.day = []; }
const rvLeft = () => S.rv.day.filter(r => !r.r).length;
function drawRv() {
  const V = S.rv, a = rvAvg(), all = rvAll(), m = Math.max(...V.n, 1), k = RANK[V.lv], L = rvOn ? V.day : V.day.concat(V.log).filter(r => !r.g), ago = d => { const n = S.day - d - (rvOn && !rvThen ? 1 : 0); return n < 1 ? '今天' : n < 2 ? '昨天' : `${n} 天前`; };
  $('rva').textContent = star(a); $('rvs').innerHTML = str(a.toFixed(2)); $('rvc').textContent = `${all} 則評價`; $('rvb').innerHTML = [5, 4, 3, 2, 1].map(n => `<li><span>${n}</span><i style="--w:${(V.n[n - 1] / m * 100).toFixed(1)}%"></i></li>`).join('');
  $('rvk').textContent = V.lv ? RANK[V.lv - 1].t : '剛換店長的文具店'; if (!$('rvr').classList.contains('up')) $('rvr').textContent = k ? '下一個稱號：' + [all < k.n && `再 ${k.n - all} 則評價`, a < k.r && `評分到 ${k.r.toFixed(1)}`].filter(Boolean).join('，') : '最高的稱號，你做到了！';
  $('rvl').innerHTML = L.map((r, j) => { const l = r.x ? 0 : flv(r.i), who = r.x ? LOOKS[r.i].n : fanName(r.i); return `<li class="${r.g ? 'off' : ''}"><img src="${icons[r.x ? 'b-' + r.x : 'fan-' + r.i]}" alt=""><div><b>${who}</b><small>${[r.x ? '第一次來' : l ? `熟客，${l} 顆心` : '客人', ago(r.d), r.ed && '已更新'].filter(Boolean).join('・')}</small></div>${r.z ? `<img class="ph" src="${goodPic(r.z)}" alt="">` : ''}<p>${str(r.s)}${moodImg(r.m)} ${r.t}</p>${r.r ? `<q>${r.r}</q>` : rvOn ? `<button data-j="${j}">${r.x ? '檢舉' : r.s < 4 ? '道歉，請他再來' : '回覆'}</button>` : ''}</li>`; }).join('') || '<li><p>還沒有新的評價。打烊之後再來看。</p></li>';
  $('rvgo').hidden = !rvOn; $('rvx').hidden = !!rvOn; $('rvgo').disabled = !!rvRun; $('rvgo').textContent = rvLeft() ? '全部回覆' : rvThen ? '準備開店' : S.mail.length ? '看今天收到的信' : S.packs && !S.keep ? '拆貼紙包' : '準備明天';
}
function rvReply(j) {
  const V = S.rv, r = V.day[j]; if (!r || r.r) return; if (r.x) { r.g = 1; V.n[r.s - 1]--; r.r = '這則評價違反規定，已經移除'; snd('report', () => Snd.stamp(2)); } else if (r.s < 4) { r.r = RVS; V.back.push({ i: r.i, id: r.id, s: r.s, t: S.day, d: 0 }); snd('sorry', () => Snd.play('whine', 0.45, 1.1)); } else { r.r = any(RVW); if (!hired(r.i)) likeBy(r.i, 1); snd('reply', () => { Snd.pop(); Snd.play('bark', 0.35, 1.1); }); }
  rvRank(); save(); const y = $('rvl').scrollTop; drawRv(); $('rvl').scrollTop = y;
}
/* 評分和則數都到了，就拿到新稱號 */
function rvRank() { const V = S.rv; let n = 0; while (RANK[V.lv] && rvAll() >= RANK[V.lv].n && rvAvg() >= RANK[V.lv].r) n += RANK[V.lv++].p; if (!n) return; S.packs += n; $('rvr').classList.add('up'); $('rvr').textContent = `新稱號「${RANK[V.lv - 1].t}」！多 ${n} 包貼紙`; snd('rank', () => Snd.cheer()); }
function openRv(on, then) { faces(); rvOn = on ? 1 : 0; rvRun = 0; rvThen = then || null; if (!on) bookFrom(); $('rvi').src = icons['l-boss']; $('rvr').classList.remove('up'); S.st = 'rv'; if (on) rvRank(); drawRv(); ui('rv'); $('rvl').scrollTop = 0; snd('review', () => Snd.paper()); $(on ? 'rvgo' : 'rvx').focus({ preventScroll: true }); }
/* 早上：昨天還有沒回的，先補看。要看就回傳 true */
function rvDawn(go) { if (S.vent || !S.rv.day.length) return false; if (!rvLeft()) { rvFile(); return false; } openRv(1, () => { S.st = 'prep'; ui('prep'); go(); }); return true; }
/* 營業到一半重開：答應再來、還沒來得及離開的客人，今天會再進來一次 */
function rvAgain() { S.rv && S.rv.back.forEach(b => { if (b.d === S.day && !(D.rv || []).some(o => o.i === b.i && !o.x)) { b.d = 0; b.c = 0; } }); }
function rvGo() {
  if (S.st !== 'rv' || rvRun) return; if (!rvLeft()) { const f = rvThen; rvFile(); rvOn = 0; rvThen = null; if (f) return f(); S.st = 'day'; return nextDay(); }
  rvRun = 1; const go = () => { if (S.st !== 'rv') return; const j = S.rv.day.findIndex(r => !r.r); if (j < 0) { rvRun = 0; drawRv(); $('rvgo').focus({ preventScroll: true }); return; } rvReply(j); $('rvl').children[j].scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); setTimeout(go, calm ? 60 : 420); }; go();
}
$('rvgo').addEventListener('click', rvGo); $('rvl').addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (b && !rvRun) rvReply(+b.dataset.j); });
$('rvx').addEventListener('click', bookBack); $('rvm').addEventListener('click', () => { Snd.pop(); openRv(0); }); addEventListener('keydown', e => { if (e.code === 'Escape' && S.st === 'rv' && !rvOn) { e.stopImmediatePropagation(); bookBack(); } }, true);
