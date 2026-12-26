// 把模型和光的 .bin 壓小（遊戲開起來時由 net.js 還原，一個位元都不會變）。
// 用法：node tools/pack.mjs            壓 lulu-shop 裡所有還沒壓的 .bin
//       node tools/pack.mjs a.bin …    只壓指定的；已經壓過的會跳過
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'lulu-shop');
const files = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(dir).filter(f => f.endsWith('.bin')).map(f => path.join(dir, f));

/* 模型檔開頭有 JSON 目錄，照目錄把每一段改成「跟前一個差多少」，高低位元組分開放，會好壓很多 */
function parts(b) {
  const n = b.readUInt32LE(0); let h; try { h = JSON.parse(b.subarray(4, 4 + n).toString()); } catch { return []; } // 光的檔案沒有目錄
  const o = 4 + n, out = [];
  for (const e of Object.values(h)) for (const [k, size, step] of [['p', 2, 3], ['n', 1, 3], ['c', 1, 4], ['u', 2, 2], ['j', 1, 4], ['w', 1, 4], ['i', e.v < 65536 ? 2 : 4, 3]])
    if (e[k] !== undefined) out.push([o + e[k], k === 'i' ? e.t : e.v * step, size, step]);
  return out;
}
function delta(b, list) {
  const out = Buffer.from(b);
  for (const [o, count, size, step] of list) { const rows = count / step; for (let c = 0; c < step; c++) for (let i = 0, pv = 0; i < rows; i++) { const v = b.readUIntLE(o + (i * step + c) * size, size), d = v - pv; pv = v; for (let s = 0; s < size; s++) out[o + s * count + c * rows + i] = d >> 8 * s; } }
  return out;
}
export function pack(b) {
  const list = parts(b); if (!list.length) return zlib.gzipSync(b, { level: 9 });
  const j = Buffer.from(JSON.stringify(list)), h = Buffer.alloc(8); h.write('LULU', 0, 'latin1'); h.writeUInt32LE(j.length, 4);
  return zlib.gzipSync(Buffer.concat([h, j, delta(b, list)]), { level: 9 });
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) for (const f of files) {
  const b = fs.readFileSync(f); if (b[0] === 31 && b[1] === 139) { console.log(path.basename(f), '已經壓過了'); continue; }
  const z = pack(b); fs.writeFileSync(f, z); console.log(path.basename(f), b.length, '→', z.length);
}
