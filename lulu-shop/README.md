# 陸陸文具所

網址：https://cchiouyu.github.io/claude-code-project/lulu-shop/

- 用瀏覽器打開只會看到「加到主畫面」的教學（`install.js`），從主畫面打開才會載入遊戲。由 `index.html` 開頭那段判斷，只管 github.io；在本機開直接就能玩。
- 改了任何檔案，`index.html` 開頭的 `V` 要加一（例如 `?v=2` → `?v=3`），不然手機可能拿舊檔案配新檔案。
- `img/`：圖示和店徽跟店裡的收銀系統同一套。`icon-mask.png` 給 Android 用（會被切成圓形，所以臉小一點）。
- 模型和光怎麼重做，看 `blender/README.md`。
- 擴店的價錢都在程式裡：地是 `hall.js` 的 `LOTP`，貨架是 `hall.js` 的 `CATS`，薪水、廣告、排行榜的對手是 `grow.js` 最上面和 `CREW`。

| 檔案 | 內容 |
| --- | --- |
| `kit.js`、`art.js`、`shop.js`、`room.js` | 幾何工具、貼圖、店面、隔壁房間 |
| `models.js`、`game.js`、`audio.js` | 角色、畫面和走路、聲音 |
| `sim.js` | 客人、進貨、添購、現在最急的事 |
| `rude.js`、`yell.js`、`kid.js` | 奧客和丟膠帶、罵人、放任小孩的家長 |
| `round2.js` | 第二輪：更難的目標、每天的難度（`hard`）、兩種新奧客、煙火結局、證書 |
| `chore.js` | 每天的雜事：弄髒地板、拖地掃地、滑倒，還有跳舞 |
| `hall.js` | 擴店蓋出來的新賣場：六塊地的牆和地板、十種貨架、拿在手上的新商品、讀光（`light3.bin`） |
| `grow.js` | 擴店的規則：買地、擺貨架、員工、廣告、自助結帳、城裡排名、分店 |
| `play.js` | 畫面流程和操作 |
