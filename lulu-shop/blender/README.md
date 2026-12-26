# 陸陸文具所的模型與光

遊戲本身不需要建置，直接開 `../index.html`（要用網頁伺服器，不能直接點檔案）。
只有改模型或搬動店裡的東西時，才需要重跑這裡的程式。

需要：Python 的 `bpy`（Blender 5.3）和 `numpy`；匯出店面需要 Node 和 Playwright。

| 要改什麼 | 指令 | 產生 |
| --- | --- | --- |
| 嚕嚕和客人 | `python animals.py` | `../animals.bin` |
| 只有嚕嚕（其他動物照舊） | `python animals.py shiba`，臉的尺寸都在 `LK` | `../animals.bin` |
| 桌布、公仔、植物等小擺設 | `python props.py` | `../props.bin` |
| 隔壁房間的擺設、布包、馬克杯 | `python room.py` | `../room.bin` |
| 店裡的光（搬動過家具就要重算） | `node export.js <資料夾>`，再 `python bake.py <資料夾> 160` | `../light.bin` |
| 隔壁房間的光（`../room.js` 改過就要重算） | 先跑同一個 `export.js`，再 `python bake.py <資料夾> 112 room` | `../light2.bin` |

- 光是照頂點順序存的。店面的形狀一改，舊的 `light.bin` 就對不上，要重算。`light2.bin` 也一樣，它接在 `light.bin` 後面，只管 `room.js` 蓋的東西。
- 只想重算晚上：`python bake.py <資料夾> 160 night`（同一個資料夾要先完整算過一次）。
- 四核心電腦算一次整間店大約 11 分鐘，隔壁房間大約 5 分鐘。
- 做完模型或光，最後跑一次 `node ../../tools/pack.mjs` 把 `.bin` 壓小（大約剩四成，內容一個位元都不變）。已經壓過的會跳過。
