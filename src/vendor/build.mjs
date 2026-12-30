// 重新打包浏览器端 JSCPP：node src/vendor/build.mjs
// 生成的 IIFE 会由 worker-entry.js 显式把 JSCPP 挂到 self.JSCPP，便于在 Web Worker 中用 importScripts 加载。
// 注意不能使用 esbuild 的 globalName: 'JSCPP'：浏览器入口同样会写 window.JSCPP，两个同名全局会互相覆盖成 undefined。
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const entry = path.join(here, 'worker-entry.js');
const outfile = process.env.CPP_JSCPP_OUT || path.join(root, 'docs', 'vendor', 'jscpp.bundle.js');
if (!fs.existsSync(path.join(root, 'node_modules', 'JSCPP'))) {
  console.error('未找到 node_modules/JSCPP，请先运行 npm ci。');
  process.exit(1);
}
fs.mkdirSync(path.dirname(outfile), { recursive: true });
await build({
  entryPoints: [entry],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  define: { 'process.env.NODE_ENV': '"production"' },
  minify: true,
  target: ['es2020'],
  outfile,
  alias: {
    fs: path.join(here, 'empty-shim.cjs'),
    stream: path.join(here, 'stream-shim.cjs'),
    util: path.join(here, 'util-shim.cjs')
  },
  logLevel: 'info'
});
const size = fs.statSync(outfile).size;
console.log(`✓ 已重新打包 ${path.relative(root, outfile)}（${(size / 1024).toFixed(1)} KB）`);
