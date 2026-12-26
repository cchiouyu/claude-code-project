'use strict';
// 用瀏覽器打開網站時只顯示這一頁：教怎麼加到主畫面。從主畫面打開才會載入遊戲，由 index.html 開頭那段判斷。
(() => {
  const UA = navigator.userAgent, NAME = '嚕嚕顧店';
  const HOME = location.origin + location.pathname;
  const ipad = /iPad/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  const ios = ipad || /iPhone|iPod/.test(UA), android = /Android/.test(UA), phone = ios || android;
  // 在別的 App 裡面打開的（LINE、臉書…）：那裡沒有「加到主畫面」，要先換到瀏覽器
  const inApp = /\bLine\//i.test(UA) ? 'LINE' : /Instagram/.test(UA) ? 'Instagram' : /FBAN|FBAV|FB_IAB/.test(UA) ? 'Facebook' : /MicroMessenger/.test(UA) ? 'WeChat'
    : android && /; wv\)/.test(UA) ? '別的 App' : ios && !/Safari\//.test(UA) ? '別的 App' : '';
  const chromeIos = ios && /CriOS/.test(UA);
  const otherIos = ios && !inApp && !chromeIos && (!/Version\/\d+/.test(UA) || /EdgiOS|FxiOS|OPT\/|OPiOS|DuckDuckGo|GSA\//.test(UA));   // iPhone 上 Safari、Chrome 以外的瀏覽器
  const samsung = /SamsungBrowser/.test(UA);
  const vendor = android && !inApp && /MiuiBrowser|HeyTapBrowser|VivoBrowser|HuaweiBrowser|UCBrowser|OPR\/|DuckDuckGo/.test(UA);       // 手機廠自己的瀏覽器：加了也只是捷徑
  // Safari 的分享鈕每一代放的地方不一樣：27 在網址列左邊的選單裡、26 在右邊的「⋯」裡、更早的直接在下面中間
  const safari = +(UA.match(/Version\/(\d+)/)?.[1] || 0);
  const kind = ipad ? 'ipad' : chromeIos ? 'chrome' : ios && safari && safari < 26 ? 'old' : ios && safari === 26 ? 's26' : 's27';

  // LINE 官方的參數：網址後面加 openExternalBrowser=1 就會換到手機的瀏覽器打開
  const OUT = HOME + '?openExternalBrowser=1';
  const tried = /openExternalBrowser=1/.test(location.search);
  if (inApp === 'LINE' && !tried) location.replace(OUT);
  // 網址後面不留東西（換瀏覽器用的參數、舊的設定連結）
  if (inApp !== 'LINE' && (location.search || location.hash)) history.replaceState(null, '', location.pathname);

  const svg = (d, s = 22, w = 2) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    share: '<path d="M12 15V3M8.2 6.6 12 2.8l3.8 3.8M7.5 9.5H6A1.8 1.8 0 0 0 4.2 11.3v7.9A1.8 1.8 0 0 0 6 21h12a1.8 1.8 0 0 0 1.8-1.8v-7.9A1.8 1.8 0 0 0 18 9.5h-1.5"/>',
    plus: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/>',
    page: '<rect x="4" y="4.5" width="16" height="6.5" rx="2"/><path d="M4 15.5h16M4 20h10"/>',
    dots: '<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g>',
    kebab: '<g fill="currentColor" stroke="none"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></g>',
    lines: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
    back: '<path d="m14.5 5-7 7 7 7"/>', fwd: '<path d="m9.5 5 7 7-7 7"/>',
    tabs: '<rect x="8" y="3.5" width="12.5" height="12.5" rx="3"/><path d="M16 16v1.5a3 3 0 0 1-3 3H6.5a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3H8"/>',
    book: '<path d="M12 6.5C10 5 7.5 4.5 3.5 4.5v13.5c4 0 6.5.5 8.5 2 2-1.5 4.5-2 8.5-2V4.5c-4 0-6.5.5-8.5 2zM12 6.5V20"/>',
    reload: '<path d="M19 12a7 7 0 1 1-2.1-5M19 3.5V7.5h-4"/>', home: '<path d="M4 11 12 4l8 7v8.5H4z"/>', add: '<path d="M12 5v14M5 12h14"/>',
    dl: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7.5v6.5M9 11.5l3 3 3-3"/>',
  };
  const chip = (d, w) => `<span class="k">${svg(d, 17, w)}</span>`;     // 句子中間的小按鈕圖
  const n = i => `<i class="n">${i}</i>`;
  const bar = (w, c = '') => `<span class="gb ${c}" style="width:${w}px"></span>`;       // 其他選項：灰條代替
  const lead = kind === 'old' ? '' : 'lead';     // 新版 iOS 的選單圖示在文字左邊，舊版在右邊
  const row = (w, d) => `<div class="mr">${bar(w)}${d ? `<span class="mi">${svg(d, 18, 1.7)}</span>` : bar(15, 'sq')}</div>`;
  const hit = (t, d, i = '') => `<div class="mr hit">${t}<span class="mi">${svg(d, 19, 2)}</span>${i ? n(i) : ''}</div>`;
  const url = `<span class="u">cchiouyu.github.io</span>`;
  const icon = s => `<img src="img/icon-192.png" alt="" width="${s}" height="${s}">`;

  /* ---- 每一步的示意圖 ---- */
  const PIC = {
    // iPhone 第一步
    s27: `<div class="pic bot"><div class="menu lead">${hit('分享', I.share, 2)}${row(92)}${row(70)}</div>
      <div class="bbar"><span class="rb">${svg(I.back, 20)}</span><span class="cap"><b class="tap">${svg(I.lines, 18, 2)}${n(1)}</b>${url}${svg(I.reload, 15, 1.9)}</span><span class="rb">${svg(I.tabs, 18, 1.8)}</span></div></div>`,
    s26: `<div class="pic bot"><div class="menu r lead">${hit('分享', I.share, 2)}${row(92)}${row(70)}</div>
      <div class="bbar"><span class="rb">${svg(I.back, 20)}</span><span class="cap">${svg(I.page, 18, 1.9)}${url}${svg(I.reload, 15, 1.9)}</span><span class="rb tap">${svg(I.dots, 20)}${n(1)}</span></div></div>`,
    old: `<div class="pic bot"><div class="obar"><span class="cap">${url}</span><div class="five"><span>${svg(I.back, 22)}</span><span class="dim">${svg(I.fwd, 22)}</span><span class="tap">${svg(I.share, 23)}</span><span>${svg(I.book, 22, 1.8)}</span><span>${svg(I.tabs, 21, 1.8)}</span></div></div></div>`,
    ipad: `<div class="pic top"><div class="bbar"><span class="rb">${svg(I.back, 20)}</span><span class="cap">${url}${svg(I.reload, 15, 1.9)}</span><span class="rb tap">${svg(I.share, 19)}</span><span class="rb">${svg(I.add, 19)}</span></div></div>`,
    chrome: `<div class="pic top"><div class="bbar"><span class="cap">${url}<b class="tap">${svg(I.share, 18, 1.9)}</b></span></div></div>`,
    sheet: `<div class="pic"><div class="list ${lead}">${row(84)}${hit('加入主畫面', I.plus)}${row(112)}</div></div>`,
    add: `<div class="pic"><div class="dlg"><div class="dh">${kind === 'old' ? '<span class="blue">取消</span>' : `<span class="x">${svg('<path d="M6 6l12 12M18 6 6 18"/>', 14, 2.6)}</span>`}<b>加入主畫面</b><span class="${kind === 'old' ? 'blue' : 'pill'} tap">加入</span></div>
      <div class="da">${icon(38)}<span><b>${NAME}</b><small>cchiouyu.github.io</small></span></div>${kind === 'old' ? '' : `<div class="dt">以網頁 App 開啟<span class="sw"></span></div>`}</div></div>`,
    // Android
    and1: `<div class="pic top"><div class="abar">${svg(I.home, 20, 1.8)}<span class="cap">${url}</span>${svg(I.add, 20, 1.8)}<span class="cnt">1</span><span class="tap">${svg(I.kebab, 21)}</span></div></div>`,
    and2: `<div class="pic"><div class="list and">${row(96, I.add)}${hit('加到主畫面', I.dl)}${row(74, I.book)}</div></div>`,
    and3: `<div class="pic"><div class="dlg and"><div class="da">${icon(38)}<span><b>${NAME}</b><small>cchiouyu.github.io</small></span></div><div class="opt hit">安裝</div><div class="opt off">建立捷徑</div></div></div>`,
    sam1: `<div class="pic bot"><div class="obar"><div class="five"><span>${svg(I.back, 22)}</span><span class="dim">${svg(I.fwd, 22)}</span><span>${svg(I.home, 21, 1.8)}</span><span>${svg(I.book, 22, 1.8)}</span><span>${svg(I.tabs, 21, 1.8)}</span><span class="tap">${svg(I.lines, 22)}</span></div></div></div>`,
    sam2: `<div class="pic"><div class="list and">${hit('新增網頁至', I.add, 1)}${hit('主畫面', I.dl, 2)}</div></div>`,
    sam3: `<div class="pic"><div class="dlg and"><div class="da">${icon(38)}<span><b>${NAME}</b><small>cchiouyu.github.io</small></span></div><div class="opt hit">新增</div></div></div>`,
    done: `<div class="pic grid">${'<span class="ph"></span>'.repeat(3)}<span class="app">${icon(52)}<small>${NAME}</small></span></div>`,
  };
  const NEW_IOS = '跟圖不一樣？看得到 ' + chip(I.share) + ' 就直接按它；沒有的話<b>長按網址列</b>，裡面也有「分享」。';
  const first = {
    s27: [`按網址列左邊的 ${chip(I.lines)}，再按「分享」`, NEW_IOS],
    s26: [`按網址列右邊的 ${chip(I.dots)}，再按「分享」`, NEW_IOS],
    old: [`按下面中間的分享鈕 ${chip(I.share)}`, '看不到的話，把畫面稍微往下拉就會出現。'],
    ipad: [`按右上角的分享鈕 ${chip(I.share)}`, ''],
    chrome: [`按網址列右邊的分享鈕 ${chip(I.share)}`, ''],
  };
  const STEPS = {
    iphone: [
      [...first[kind], PIC[kind]],
      ['往下滑，按「加入主畫面」', kind === 'old' ? '沒看到的話，滑到最下面按「編輯動作」加進來。' : '沒看到的話，先按「檢視更多」。', PIC.sheet],
      ['按右上角的「加入」', kind === 'old' ? '' : '「以網頁 App 開啟」要開著，不然打開還是瀏覽器。', PIC.add],
    ],
    android: samsung ? [
      [`按右下角的 ${chip(I.lines)}`, '', PIC.sam1], ['按「新增網頁至」，再按「主畫面」', '', PIC.sam2], ['按「新增」', '', PIC.sam3],
    ] : [
      [`按網址列右邊的 ${chip(I.kebab)}`, '', PIC.and1],
      ['按「加到主畫面」', '有的手機寫「安裝並建立捷徑」或「安裝應用程式」，一樣按下去。', PIC.and2],
      ['按「安裝」', '不要選「建立捷徑」，那樣打開還是瀏覽器。', PIC.and3],
    ],
  };

  let tab = android ? 'android' : 'iphone', ask = null, done = false;
  const card = ([t, hint, pic], i) => `<section class="card">${i ? '' : '<img class="dog" src="img/dog.webp" alt="">'}<h2><i class="no">${i + 1}</i><span>${t}</span></h2>${pic}${hint ? `<p class="hint">${hint}</p>` : ''}</section>`;
  // 二維碼：https://cchiouyu.github.io/claude-code-project/lulu-shop/?openExternalBrowser=1（先算好的）
  const QR = '<svg viewBox="-1 -1 39 39" shape-rendering="crispEdges"><path d="M0 0h7v1h-7zM8 0h2v1h-2zM11 0h1v1h-1zM13 0h1v1h-1zM16 0h1v1h-1zM22 0h1v1h-1zM25 0h2v1h-2zM30 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h2v1h-2zM11 1h3v1h-3zM19 1h1v1h-1zM24 1h2v1h-2zM28 1h1v1h-1zM30 1h1v1h-1zM36 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h1v1h-1zM10 2h1v1h-1zM13 2h1v1h-1zM15 2h1v1h-1zM19 2h3v1h-3zM23 2h4v1h-4zM30 2h1v1h-1zM32 2h3v1h-3zM36 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h3v1h-3zM14 3h1v1h-1zM16 3h2v1h-2zM20 3h2v1h-2zM24 3h4v1h-4zM30 3h1v1h-1zM32 3h3v1h-3zM36 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM14 4h1v1h-1zM16 4h5v1h-5zM25 4h2v1h-2zM28 4h1v1h-1zM30 4h1v1h-1zM32 4h3v1h-3zM36 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM9 5h1v1h-1zM12 5h3v1h-3zM18 5h1v1h-1zM20 5h2v1h-2zM23 5h4v1h-4zM30 5h1v1h-1zM36 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM30 6h7v1h-7zM9 7h3v1h-3zM13 7h3v1h-3zM18 7h2v1h-2zM23 7h1v1h-1zM25 7h1v1h-1zM0 8h1v1h-1zM3 8h6v1h-6zM11 8h3v1h-3zM15 8h5v1h-5zM23 8h1v1h-1zM26 8h1v1h-1zM29 8h1v1h-1zM32 8h1v1h-1zM34 8h3v1h-3zM2 9h1v1h-1zM5 9h1v1h-1zM7 9h3v1h-3zM11 9h2v1h-2zM14 9h1v1h-1zM19 9h1v1h-1zM21 9h3v1h-3zM25 9h1v1h-1zM27 9h2v1h-2zM32 9h1v1h-1zM34 9h2v1h-2zM4 10h1v1h-1zM6 10h1v1h-1zM9 10h3v1h-3zM14 10h1v1h-1zM18 10h1v1h-1zM22 10h2v1h-2zM25 10h1v1h-1zM27 10h6v1h-6zM34 10h1v1h-1zM36 10h1v1h-1zM0 11h1v1h-1zM3 11h1v1h-1zM5 11h1v1h-1zM9 11h4v1h-4zM15 11h1v1h-1zM17 11h1v1h-1zM19 11h1v1h-1zM23 11h1v1h-1zM27 11h1v1h-1zM31 11h1v1h-1zM33 11h4v1h-4zM0 12h2v1h-2zM3 12h1v1h-1zM5 12h2v1h-2zM9 12h2v1h-2zM12 12h1v1h-1zM16 12h1v1h-1zM19 12h2v1h-2zM22 12h3v1h-3zM30 12h2v1h-2zM36 12h1v1h-1zM0 13h3v1h-3zM8 13h2v1h-2zM12 13h2v1h-2zM15 13h4v1h-4zM23 13h6v1h-6zM32 13h2v1h-2zM0 14h2v1h-2zM5 14h3v1h-3zM10 14h1v1h-1zM12 14h1v1h-1zM15 14h2v1h-2zM19 14h1v1h-1zM21 14h2v1h-2zM24 14h2v1h-2zM27 14h1v1h-1zM29 14h1v1h-1zM32 14h5v1h-5zM1 15h3v1h-3zM7 15h1v1h-1zM14 15h3v1h-3zM23 15h2v1h-2zM26 15h1v1h-1zM29 15h3v1h-3zM33 15h4v1h-4zM0 16h2v1h-2zM3 16h1v1h-1zM6 16h1v1h-1zM8 16h1v1h-1zM11 16h6v1h-6zM18 16h1v1h-1zM22 16h4v1h-4zM27 16h1v1h-1zM30 16h2v1h-2zM34 16h1v1h-1zM36 16h1v1h-1zM2 17h3v1h-3zM11 17h1v1h-1zM13 17h2v1h-2zM16 17h1v1h-1zM19 17h4v1h-4zM27 17h2v1h-2zM31 17h1v1h-1zM33 17h2v1h-2zM0 18h2v1h-2zM3 18h1v1h-1zM5 18h2v1h-2zM10 18h1v1h-1zM13 18h3v1h-3zM19 18h1v1h-1zM23 18h2v1h-2zM27 18h8v1h-8zM36 18h1v1h-1zM3 19h2v1h-2zM9 19h1v1h-1zM13 19h2v1h-2zM22 19h1v1h-1zM25 19h1v1h-1zM29 19h1v1h-1zM36 19h1v1h-1zM0 20h2v1h-2zM3 20h1v1h-1zM5 20h2v1h-2zM8 20h3v1h-3zM15 20h1v1h-1zM17 20h1v1h-1zM19 20h1v1h-1zM24 20h1v1h-1zM26 20h2v1h-2zM29 20h5v1h-5zM0 21h2v1h-2zM3 21h1v1h-1zM5 21h1v1h-1zM7 21h1v1h-1zM10 21h2v1h-2zM13 21h3v1h-3zM18 21h2v1h-2zM21 21h3v1h-3zM26 21h2v1h-2zM32 21h1v1h-1zM34 21h1v1h-1zM0 22h1v1h-1zM2 22h1v1h-1zM6 22h3v1h-3zM10 22h3v1h-3zM15 22h1v1h-1zM17 22h2v1h-2zM21 22h3v1h-3zM27 22h5v1h-5zM33 22h1v1h-1zM36 22h1v1h-1zM0 23h2v1h-2zM7 23h1v1h-1zM9 23h2v1h-2zM16 23h2v1h-2zM20 23h1v1h-1zM22 23h2v1h-2zM26 23h2v1h-2zM31 23h5v1h-5zM2 24h2v1h-2zM5 24h5v1h-5zM14 24h6v1h-6zM21 24h1v1h-1zM23 24h1v1h-1zM30 24h2v1h-2zM35 24h1v1h-1zM0 25h1v1h-1zM7 25h2v1h-2zM10 25h1v1h-1zM12 25h2v1h-2zM16 25h1v1h-1zM18 25h1v1h-1zM23 25h1v1h-1zM26 25h3v1h-3zM32 25h3v1h-3zM0 26h2v1h-2zM3 26h1v1h-1zM6 26h2v1h-2zM9 26h1v1h-1zM11 26h1v1h-1zM13 26h1v1h-1zM16 26h1v1h-1zM19 26h2v1h-2zM22 26h1v1h-1zM24 26h2v1h-2zM27 26h1v1h-1zM35 26h2v1h-2zM0 27h1v1h-1zM2 27h1v1h-1zM8 27h1v1h-1zM10 27h2v1h-2zM15 27h1v1h-1zM18 27h2v1h-2zM24 27h1v1h-1zM27 27h1v1h-1zM30 27h6v1h-6zM0 28h1v1h-1zM2 28h1v1h-1zM6 28h3v1h-3zM12 28h3v1h-3zM16 28h1v1h-1zM19 28h1v1h-1zM22 28h1v1h-1zM25 28h1v1h-1zM28 28h7v1h-7zM8 29h1v1h-1zM13 29h1v1h-1zM15 29h1v1h-1zM18 29h3v1h-3zM22 29h1v1h-1zM25 29h2v1h-2zM28 29h1v1h-1zM32 29h1v1h-1zM34 29h2v1h-2zM0 30h7v1h-7zM8 30h2v1h-2zM11 30h1v1h-1zM13 30h1v1h-1zM15 30h1v1h-1zM19 30h1v1h-1zM22 30h3v1h-3zM28 30h1v1h-1zM30 30h1v1h-1zM32 30h1v1h-1zM36 30h1v1h-1zM0 31h1v1h-1zM6 31h1v1h-1zM8 31h4v1h-4zM13 31h2v1h-2zM16 31h5v1h-5zM24 31h5v1h-5zM32 31h1v1h-1zM35 31h1v1h-1zM0 32h1v1h-1zM2 32h3v1h-3zM6 32h1v1h-1zM8 32h1v1h-1zM10 32h1v1h-1zM12 32h3v1h-3zM19 32h1v1h-1zM23 32h1v1h-1zM25 32h8v1h-8zM35 32h1v1h-1zM0 33h1v1h-1zM2 33h3v1h-3zM6 33h1v1h-1zM8 33h2v1h-2zM11 33h1v1h-1zM13 33h2v1h-2zM16 33h1v1h-1zM18 33h2v1h-2zM21 33h1v1h-1zM23 33h1v1h-1zM26 33h5v1h-5zM33 33h1v1h-1zM36 33h1v1h-1zM0 34h1v1h-1zM2 34h3v1h-3zM6 34h1v1h-1zM12 34h2v1h-2zM15 34h3v1h-3zM20 34h4v1h-4zM27 34h3v1h-3zM32 34h2v1h-2zM36 34h1v1h-1zM0 35h1v1h-1zM6 35h1v1h-1zM9 35h1v1h-1zM11 35h2v1h-2zM14 35h1v1h-1zM16 35h2v1h-2zM19 35h1v1h-1zM22 35h2v1h-2zM29 35h1v1h-1zM32 35h5v1h-5zM0 36h7v1h-7zM8 36h2v1h-2zM11 36h3v1h-3zM15 36h2v1h-2zM18 36h3v1h-3zM23 36h2v1h-2zM28 36h4v1h-4zM36 36h1v1h-1z"/></svg>';

  function page() {
    const browser = ios ? 'Safari' : '瀏覽器';
    let body;
    const fin = `<section class="card fin"><h2><i class="no ok">${svg('<path d="m5.5 12.5 4.3 4.3L18.5 8"/>', 15, 3.2)}</i><span>${done && !phone ? '點這個圖示打開' : done ? '從主畫面點這個圖示打開' : '完成！從主畫面點這個圖示打開'}</span></h2>${PIC.done}${done ? '<p class="hint">圖示可能要等幾秒才會出現。</p>' : ''}</section>`;
    if (done) body = fin;
    else if (inApp || otherIos || vendor) {
      const line = inApp === 'LINE';
      body = `<section class="card out"><h2><span>先用 ${ios ? 'Safari' : 'Chrome'} 打開這一頁</span></h2>
        <p>${inApp ? `你現在是在 ${inApp} 裡面打開的，這裡不能加到主畫面。` : `複製網址，貼到 ${ios ? 'Safari' : 'Chrome'} 的網址列打開，再照步驟加到主畫面。`}</p>
        ${line ? `<a class="btn" href="${OUT}">用${browser === 'Safari' ? ' Safari ' : browser}打開</a><p class="hint">按了沒反應？按右上角或右下角的 ${chip(I.dots)}，選「用預設瀏覽器開啟」，或複製網址貼到 ${ios ? 'Safari' : 'Chrome'}。</p>`
          : inApp ? `<p>按右上角的 ${chip(I.dots)}，選「在${browser === 'Safari' ? ' Safari ' : browser}開啟」；沒有的話，複製網址貼到 ${ios ? 'Safari' : 'Chrome'}。</p>` : ''}
        <button class="btn ${line ? 'sub' : ''}" data-copy>複製網址</button><p class="url">${HOME}</p></section>`;
    } else {
      const list = STEPS[tab];
      body = `${phone ? '' : `<section class="card pc"><div class="qr">${QR}</div><div><h2><span>用手機玩</span></h2><p>用手機的相機掃描，再照下面的步驟加到主畫面。</p></div></section>
          <section class="card"><h2><span>用這台電腦玩</span></h2>${ask ? '<button class="btn" data-install>安裝到這台電腦</button>' : '<p class="hint">用 Chrome 或 Edge 打開這一頁，按網址列右邊的安裝圖示，裝好就能玩。</p>'}</section>`}
        <div class="seg" role="tablist">${[['iphone', 'iPhone'], ['android', 'Android']].map(([k, t]) => `<button role="tab" aria-selected="${tab === k}" data-tab="${k}">${t}</button>`).join('')}</div>
        ${list.map(card).join('')}
        ${fin}
        ${tab === 'android' && !samsung ? `<p class="foot">用三星瀏覽器：右下角 ${chip(I.lines)} →「新增網頁至」→「主畫面」→「新增」</p>` : ''}`;
    }
    return `<header><img class="hero" src="img/shop.jpg" alt="遊戲畫面：晚上的陸遛ㄦ文具所，柴犬嚕嚕站在門口"><div class="ic">${icon(76)}</div><h1>${done ? '裝好了！' : '先加到主畫面，才能玩'}</h1><p>${done ? phone ? `到主畫面點「${NAME}」就可以玩了` : `從桌面或應用程式清單打開「${NAME}」` : `「${NAME}」要從主畫面打開，做一次就好`}</p></header>${body}
      ${done ? '' : `<p class="foot">已經加好了？直接從主畫面的「${NAME}」圖示打開。${phone && !inApp && !otherIos && !vendor ? `<br>點了還是這一頁？把圖示刪掉，照上面重加一次。` : ''}</p>`}`;
  }

  const CSS = `
    :root { --paper: #fbf4e4; --paper2: #f1e5cb; --ink: #3b2720; --soft: #75604f; --red: #b8271f; --red2: #8f1c16; --green: #2f6f62; --t: Iansui, "PingFang TC", serif; --b: Huninn, "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif; }
    html { background: #f1e5cb; } body { margin: 0; min-height: 100vh; } body > :not(#install) { display: none !important; }
    #install { --o: #d5241a; max-width: 460px; margin: 0 auto; padding: calc(env(safe-area-inset-top) + 16px) 16px calc(env(safe-area-inset-bottom) + 40px); color: var(--ink); font: 400 16px/1.55 var(--b); -webkit-text-size-adjust: 100%; }
    #install, #install * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; } #install button { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; } #install button:focus-visible, #install a:focus-visible { outline: 3px solid #2b6fd0; outline-offset: 3px; } #install img { display: block; }
    #install header { text-align: center; margin-bottom: 26px; } #install .hero { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 12px; } #install .ic { position: relative; display: inline-block; margin-top: -40px; border-radius: 18px; overflow: hidden; box-shadow: 0 8px 22px rgba(90,50,30,.2); }
    #install h1 { font: 400 32px/1.25 var(--t); margin: 8px 0 4px; } #install header p { margin: 0; color: var(--soft); font-size: 16px; }
    #install .card { position: relative; background: #fffdf6; border-radius: 10px; padding: 16px; margin: 0 0 12px; box-shadow: 0 2px 10px rgba(80,50,20,.12); }
    #install h2 { display: flex; gap: 10px; align-items: flex-start; font: 400 18px/1.45 var(--b); margin: 0; } #install h2 span { min-width: 0; }
    #install .no { flex: none; width: 25px; height: 25px; border-radius: 50%; background: var(--red); color: #fff8ea; font: 400 15px/25px var(--b); text-align: center; font-style: normal; } #install .no.ok { background: var(--green); display: grid; place-items: center; }
    #install .hint { margin: 10px 0 0; font-size: 14px; color: var(--soft); line-height: 1.6; } #install .hint b { color: var(--ink); }
    #install .k { display: inline-grid; place-items: center; width: 27px; height: 23px; border-radius: 8px; background: #eceef1; vertical-align: -5px; margin: 0 1px; }
    #install .hint .k, #install .foot .k { height: 20px; width: 24px; vertical-align: -5px; border-radius: 7px; } #install .k svg { width: 17px; height: 17px; } #install .hint .k svg, #install .foot .k svg { width: 14px; height: 14px; } #install .foot .k { background: #fff; }
    #install .seg { position: relative; display: flex; width: 220px; background: #fffdf6; border-radius: 10px; padding: 4px; margin: 0 0 14px; box-shadow: 0 2px 10px rgba(80,50,20,.12); }
    #install .seg button { flex: 1; height: 44px; border-radius: 7px; font-size: 16px; padding: 0; color: var(--soft); } #install .seg button[aria-selected="true"] { background: var(--ink); color: #fff8ea; }
    #install .dog { position: absolute; right: 8%; bottom: 100%; height: 74px; width: auto; margin-bottom: -3px; z-index: 2; pointer-events: none; }
    #install .btn { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 50px; margin-top: 14px; border-radius: 7px; background: var(--red); color: #fff8ea; font-size: 18px; text-decoration: none; box-shadow: inset 0 0 0 2px #fff8ea55, 0 2px 0 var(--red2); } #install .btn:active { transform: translateY(2px); } #install .btn.sub { background: var(--paper2); color: var(--ink); box-shadow: 0 2px 0 #cbb48a; }
    #install .out p, #install .pc p { margin: 8px 0 0; } #install .pc { display: flex; gap: 16px; align-items: center; } #install .pc p { color: var(--soft); font-size: 15px; } #install .qr { flex: none; width: 116px; height: 116px; } #install .qr svg { display: block; width: 100%; height: 100%; }
    #install .url { text-align: center; font-size: 13px; color: var(--soft); word-break: break-all; user-select: all; -webkit-user-select: all; }
    #install .dock { position: fixed; z-index: 5; left: 0; right: 0; bottom: 0; padding: 14px 16px calc(env(safe-area-inset-bottom) + 16px); background: linear-gradient(rgba(241,229,203,0), #f1e5cb 34%); } #install .dock .btn { display: flex; max-width: 428px; margin: 0 auto; } #install:has(.dock) { padding-bottom: 110px; }
    #install .foot { text-align: center; font-size: 14px; color: var(--soft); margin: 16px 8px 0; }
    /* 示意圖 */
    #install .pic { position: relative; margin-top: 12px; border-radius: 8px; background: #e8ecf1; padding: 14px; display: flex; flex-direction: column; font-size: 14px; user-select: none; -webkit-user-select: none; }
    #install .bbar, #install .abar { display: flex; align-items: center; gap: 8px; color: #30313a; }
    #install .rb { position: relative; flex: none; width: 40px; height: 40px; border-radius: 50%; background: #fff; display: grid; place-items: center; box-shadow: 0 2px 8px rgba(30,40,60,.1); }
    #install .cap { position: relative; flex: 1; min-width: 0; height: 40px; border-radius: 20px; background: #fff; display: flex; align-items: center; gap: 8px; padding: 0 13px; box-shadow: 0 2px 8px rgba(30,40,60,.1); } #install .u { flex: 1; min-width: 0; text-align: center; color: #62626a; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #install .tap { position: relative; display: grid; place-items: center; color: #0c0c0d; } #install .tap::after { content: ''; position: absolute; inset: -4px; border: 3px solid var(--o); border-radius: 999px; animation: inPulse 1.6s ease-in-out infinite; }
    #install b.tap::after { inset: -8px; } #install .five .tap::after, #install .abar .tap::after { inset: -9px; }
    #install .n { position: absolute; z-index: 1; right: -11px; top: -13px; width: 19px; height: 19px; border-radius: 50%; background: var(--o); color: #fff; font: 800 11.5px/19px Inter, -apple-system, sans-serif; font-style: normal; text-align: center; } #install .rb .n { right: -7px; top: -8px; } #install .cap b .n { right: -15px; top: -15px; }
    #install .menu, #install .list, #install .dlg { background: #fff; border-radius: 14px; box-shadow: 0 4px 16px rgba(30,40,60,.13); } #install .menu { width: 176px; margin-bottom: 14px; padding: 5px; } #install .menu.r { align-self: flex-end; } #install .list { padding: 5px; }
    #install .mr { position: relative; display: flex; align-items: center; justify-content: space-between; height: 36px; padding: 0 11px; font-weight: 600; color: #0c0c0d; } #install .mr .mi { display: grid; color: #b4bac4; } #install .mr.hit .mi { color: #0c0c0d; }
    #install .gb { display: block; height: 9px; border-radius: 5px; background: #dfe3e9; } #install .gb.sq { height: 15px; border-radius: 4px; }
    #install .hit { position: relative; } #install .hit::after { content: ''; position: absolute; inset: 0; border: 3px solid var(--o); border-radius: 11px; animation: inPulse 1.6s ease-in-out infinite; } #install .mr.hit .n { right: -8px; top: -8px; }
    #install .lead .mr, #install .list.and .mr { flex-direction: row-reverse; justify-content: flex-end; gap: 12px; }
    #install .obar .cap { flex: none; margin-bottom: 12px; } #install .five { display: flex; justify-content: space-between; padding: 6px 10px; color: #2f7af6; } #install .five span { display: grid; } #install .five .dim { opacity: .35; } #install .five .tap { color: #2f7af6; }
    #install .abar { background: #fff; border-radius: 12px; padding: 7px 12px; gap: 11px; box-shadow: 0 2px 8px rgba(30,40,60,.1); } #install .abar .cap { background: #eceef1; box-shadow: none; height: 34px; } #install .cnt { width: 19px; height: 19px; border: 2px solid; border-radius: 5px; font: 700 11px/15px Inter, sans-serif; text-align: center; }
    #install .dlg { padding: 12px 14px; } #install .dh { position: relative; display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; } #install .blue { color: #2f7af6; } #install .dh b { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; } #install .x { width: 28px; height: 28px; border-radius: 50%; background: #eef0f3; color: #62626a; display: grid; place-items: center; } #install .blue.tap::after { inset: -5px -10px; } #install .pill { background: #2f7af6; color: #fff; font-weight: 700; border-radius: 15px; padding: 4px 13px; }
    #install .da { display: flex; align-items: center; gap: 11px; } #install .da img { border-radius: 9px; } #install .da span { line-height: 1.3; } #install .da b { display: block; } #install .da small { color: #8b909b; font-size: 12px; }
    #install .dt { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #edf0f3; margin-top: 12px; padding-top: 10px; font-weight: 600; } #install .sw { position: relative; width: 46px; height: 27px; border-radius: 14px; background: #34c759; } #install .sw::after { content: ''; position: absolute; right: 2px; top: 2px; width: 23px; height: 23px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.2); }
    #install .opt { margin-top: 10px; height: 38px; border-radius: 11px; background: #f3f5f8; display: grid; place-items: center; font-weight: 700; } #install .opt.off { color: #a7adb8; text-decoration: line-through; font-weight: 500; }
    #install .grid { flex-direction: row; justify-content: space-between; gap: 12px; padding: 16px 20px 12px; background: linear-gradient(135deg, #cfe3f7, #f6d9cd); } #install .ph { flex: 0 1 52px; aspect-ratio: 1; align-self: flex-start; border-radius: 13px; background: rgba(255,255,255,.55); }
    #install .app { position: relative; flex: none; width: 52px; text-align: center; } #install .app img { border-radius: 13px; box-shadow: 0 0 0 3px var(--o), 0 4px 12px rgba(60,40,30,.2); } #install .app small { display: block; margin: 7px -10px 0; font-size: 12px; font-weight: 600; white-space: nowrap; }
    #install .msg { position: fixed; left: 50%; bottom: calc(env(safe-area-inset-bottom) + 34px); transform: translateX(-50%); z-index: 6; background: rgba(12,12,13,.92); color: #fff; border-radius: 20px; padding: 10px 18px; font-size: 14px; white-space: nowrap; }
    @keyframes inPulse { 50% { opacity: .35; } } @media (prefers-reduced-motion: reduce) { #install *, #install *::after { animation: none !important; } }`;

  document.getElementById('css').remove();      // 遊戲的樣式這裡用不到，留著會跟下面的撞名
  const el = document.createElement('main');
  el.id = 'install';
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
  document.body.prepend(el);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#f1e5cb');
  const draw = () => { el.innerHTML = page() + (ask && android && tab === 'android' ? '<div class="dock"><button class="btn" data-install>直接安裝到主畫面</button></div>' : ''); };
  const say = t => { document.querySelector('#install .msg')?.remove(); el.insertAdjacentHTML('beforeend', `<div class="msg" role="status">${t}</div>`); setTimeout(() => document.querySelector('#install .msg')?.remove(), 2200); };
  el.addEventListener('click', async e => {
    const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; draw(); return; }
    if (e.target.closest('[data-copy]')) {
      let ok = true;
      try { await navigator.clipboard.writeText(HOME); } catch {
        getSelection().selectAllChildren(document.querySelector('#install .url'));
        try { ok = document.execCommand('copy'); } catch { ok = false; }
      }
      say(ok ? '已複製網址' : '長按下面的網址來複製');
      return;
    }
    if (e.target.closest('[data-install]') && ask) { const p = ask; ask = null; p.prompt(); try { await p.userChoice; } catch {} draw(); }
  });
  // Chrome 允許時（Android 和電腦），直接給一顆安裝按鈕
  if (!ios) addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; draw(); });
  addEventListener('appinstalled', () => { ask = null; done = true; draw(); scrollTo(0, 0); });
  // 電腦上安裝後，這個分頁會變成 App 視窗：重新載入就是 App
  matchMedia('(display-mode: standalone)').addEventListener?.('change', e => { if (e.matches) location.reload(); });
  draw();
})();
