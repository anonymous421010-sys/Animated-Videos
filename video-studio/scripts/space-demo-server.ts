import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';

const port = Number(process.env.PORT ?? 4173);
const file = join(process.cwd(), 'public', 'space-demo.html');
const server = createServer(async (_req, res) => {
  try {
    const html = await readFile(file);
    res.writeHead(200, {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'});
    res.end(html);
  } catch {
    res.writeHead(404, {'content-type': 'text/plain'});
    res.end('space-demo.html not found');
  }
});
server.listen(port, '127.0.0.1', () => console.log(`SPACE_DEMO_READY http://127.0.0.1:${port}`));
