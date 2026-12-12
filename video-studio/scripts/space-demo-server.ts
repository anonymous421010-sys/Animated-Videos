import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';

const port = Number(process.env.PORT ?? 4173);
const file = join(process.cwd(), 'public', 'index.html');
const server = createServer(async (req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, {'content-type': 'application/json'});
    res.end(JSON.stringify({ok: true, app: 'space-atlas'}));
    return;
  }
  try {
    const html = await readFile(file);
    res.writeHead(200, {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'});
    res.end(html);
  } catch {
    res.writeHead(404, {'content-type': 'text/plain'});
    res.end('Space Atlas app not found');
  }
});
server.listen(port, '0.0.0.0', () => console.log(`SPACE_APP_READY http://127.0.0.1:${port}`));
