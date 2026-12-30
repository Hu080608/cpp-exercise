// 零依赖本地静态服务器：npm run serve [-- --port 8090]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs');
const argv = process.argv.slice(2);
const portIndex = argv.indexOf('--port');
const port = Number(portIndex >= 0 ? argv[portIndex + 1] : process.env.PORT || 8080);
const host = '127.0.0.1';
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8'
};

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('端口无效。用法：npm run serve -- --port 8090');
  process.exit(1);
}

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, `http://${host}:${port}`);
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch (err) { res.writeHead(400); res.end('Bad Request'); return; }
    const candidate = path.resolve(ROOT, '.' + pathname);
    if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
    let filePath = candidate;
    let stat;
    try { stat = fs.statSync(filePath); } catch (err) { stat = null; }
    if (!stat) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('404 Not Found'); return; }
    if (stat.isDirectory()) {
      if (!url.pathname.endsWith('/')) { res.writeHead(302, { Location: url.pathname + '/' + url.search }); res.end(); return; }
      filePath = path.join(filePath, 'index.html');
      try { stat = fs.statSync(filePath); } catch (err) { stat = null; }
      if (!stat) { res.writeHead(404); res.end('404 Not Found'); return; }
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    if (req.method === 'HEAD') { res.end(); return; }
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('500 Internal Server Error');
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') console.error(`端口 ${port} 已被占用。请用 npm run serve -- --port 8090 指定其他端口。`);
  else console.error('本地服务启动失败：' + err.message);
  process.exit(1);
});
server.listen(port, host, () => {
  console.log(`码上过 · 本地预览：http://localhost:${port}/`);
  console.log(`静态根目录：${ROOT}`);
  console.log('按 Ctrl+C 停止。');
});
