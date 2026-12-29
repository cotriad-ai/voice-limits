import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const port = Number(process.env.PORT || 4174);
const types = { '.json': 'application/json', '.html': 'text/html', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

createServer(async ({ url }, response) => {
  const path = url.split('?')[0];
  const file = path === '/' ? '/index.html' : path;
  if (/^\/examples\/[a-z-]+\.json$/.test(file) || file === '/data/providers.json' || file === '/index.html' || /^\/assets\/[a-z-]+\.(?:woff2|svg)$/.test(file) || /^\/src\/[a-z-]+\.(?:mjs|css)$/.test(file)) {
    try {
      const data = await readFile(new URL('.' + file, import.meta.url));
      response.writeHead(200, { 'Content-Type': types[extname(file)] + '; charset=utf-8', 'Cache-Control': 'no-cache' });
      return response.end(data);
    } catch { /* Unknown asset. */ }
  }
  response.writeHead(404).end('Not found');
}).listen(port, 'localhost', () => console.log('Voice limits calculator at http://localhost:' + port));
