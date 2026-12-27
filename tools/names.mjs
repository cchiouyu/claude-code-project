// 找撞名：所有程式檔共用同一組全域名稱，兩個檔案都寫 function 同名，後載入的會悄悄蓋掉前面的，不會報錯。
// 用法：node tools/names.mjs。合併或新增檔案後跑一次，沒有撞名就什麼都不印。
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { fileURLToPath } from 'url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../lulu-shop'), html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const list = html.match(/\['net', 'three\.min'[^\]]*\]/)[0].match(/[\w.]+(?=')/g).filter(n => n !== 'three.min'), seen = {}; let bad = 0;
for (const f of list) for (const [, n] of fs.readFileSync(path.join(dir, f + '.js'), 'utf8').matchAll(/^(?:async )?function\*? (\w+)/gm)) { if (seen[n]) { bad = 1; console.log(`撞名：${n}（${seen[n]}.js 和 ${f}.js）`); } seen[n] = f; }
try { new vm.Script(list.map(f => fs.readFileSync(path.join(dir, f + '.js'), 'utf8')).join('\n;')); } catch (e) { bad = 1; console.log(e.message); }
process.exit(bad);
