// 把最新的 main 合進目前的分支。用法：node tools/merge.mjs [分支，預設 origin/main]
// 程式常常一個功能就是一整行，git 預設逐行比，兩個人改同一行的不同地方也會算衝突。
// 這裡先在 ; { } , 後面斷開再比，只有真的改到同一小段才算衝突；合完還會檢查語法。
// 解衝突時，記號前後多出來的換行可以留著；如果剛好斷在字串中間，要接回去。
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
const me = fileURLToPath(import.meta.url), run = (c, a, o = {}) => spawnSync(c, a, { encoding: 'utf8', maxBuffer: 1 << 28, ...o });

if (process.argv[2] === '--driver') {
  const [base, ours, theirs, name] = process.argv.slice(3), NL = '\u0001', d = fs.mkdtempSync(path.join(os.tmpdir(), 'merge-'));
  const split = f => fs.readFileSync(f, 'utf8').replace(/\n/g, NL + '\n').replace(/([;{},])(?=[^\n])/g, '$1\n');
  const files = [ours, base, theirs].map((f, i) => { const p = path.join(d, String(i)); fs.writeFileSync(p, split(f)); return p; });
  const r = run('git', ['merge-file', '-p', '-L', '我的', '-L', '原本', '-L', '對方', ...files]); if (r.status < 0 || r.status > 127) process.exit(2);
  // 接回原本的長行；真的打架的那一小段才留衝突記號，記號自己一行
  const text = r.stdout.replace(/^(<<<<<<< 我的|=======|>>>>>>> 對方)$/gm, NL + '$1' + NL).replace(/\n/g, '').replaceAll(NL, '\n'), out = path.join(d, 'out.js'); fs.writeFileSync(out, text);
  let ok = r.status === 0; if (ok && name.endsWith('.js') && run(process.execPath, ['--check', out]).status) { ok = false; console.log(`${name}：每一段都合得起來，但合完語法不對，請人工看一下`); }
  fs.writeFileSync(ours, text);
  fs.rmSync(d, { recursive: true }); process.exit(ok ? 0 : 1);
}

const ref = process.argv[2] || 'origin/main', io = { stdio: 'inherit' };
if (ref.startsWith('origin/')) run('git', ['fetch', 'origin', ref.slice(7)], io);
const r = run('git', ['-c', `merge.words.driver="${process.execPath}" "${me}" --driver %O %A %B %P`, 'merge', '--no-edit', ref], io);
const bins = run('git', ['diff', '--name-only', '--diff-filter=U']).stdout.split('\n').filter(f => f.endsWith('.bin'));
if (bins.length) console.log(`\n${bins.join('、')} 兩邊都改過，要選一份：\n  用我的：git checkout --ours <檔案>　用對方的：git checkout --theirs <檔案>\n再跑 node tools/pack.mjs，然後 git add、git commit。`);
process.exit(r.status ?? 1);
