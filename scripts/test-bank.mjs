// 用与网页沙箱相同的 JSCPP 解释器离线验证每份参考解答。
import { createRequire } from 'node:module';
import bank from './bank.mjs';
const require = createRequire(import.meta.url);
const JSCPP = require('JSCPP');
const normalize = (s) => s.replace(/\r\n/g, '\n').trim().split('\n').map((l) => l.replace(/[ \t]+$/g, '')).join('\n').replace(/\n{3,}/g, '\n\n');
let pass = 0, fail = 0;
for (const q of bank.questions.filter((q) => q.type === 'code')) {
  let ok = 0;
  for (const t of q.tests) {
    let out = '';
    try {
      JSCPP.run(q.reference, t.input, { stdio: { write: (s) => { out += s; } }, maxTimeout: 2500 });
      if (normalize(out) === normalize(t.output)) ok++;
      else { console.error(`  WA ${q.id} ${q.title} input=${JSON.stringify(t.input)} expected=${JSON.stringify(normalize(t.output))} got=${JSON.stringify(normalize(out))}`); }
    } catch (e) {
      console.error(`  ERR ${q.id} ${q.title} input=${JSON.stringify(t.input)}: ${e.message.split('\n').slice(0, 4).join(' | ')}`);
    }
  }
  console.log(`${ok === q.tests.length ? '✓ AC' : '✗ FAIL'} ${q.id} ${q.title} (${ok}/${q.tests.length})`);
  pass += ok; fail += q.tests.length - ok;
}
console.log(`\n参考解测试点：${pass} 通过，${fail} 失败`);
process.exit(fail ? 1 : 0);
