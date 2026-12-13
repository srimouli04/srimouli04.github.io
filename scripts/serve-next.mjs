import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('out');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.txt': 'text/plain', '.xml': 'application/xml', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://127.0.0.1');
    const resolved = path.resolve(root, `.${decodeURIComponent(url.pathname)}`);
    if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) { response.writeHead(403).end(); return; }
    let filename = resolved;
    if ((await fs.stat(filename)).isDirectory()) filename = path.join(filename, 'index.html');
    const data = await fs.readFile(filename);
    response.writeHead(200, { 'Content-Type': types[path.extname(filename)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(data);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/html' });
    response.end(await fs.readFile(path.join(root, '404.html')).catch(() => 'Not found'));
  }
}).listen(3000, '127.0.0.1', () => console.log('Static Next.js preview: http://127.0.0.1:3000'));
