import {existsSync, readdirSync} from 'node:fs';
import {join, resolve} from 'node:path';

const root = resolve(process.cwd(), '..');
const candidates = ['src', 'app', 'pages', 'public', 'package.json', 'vite.config.ts', 'next.config.js'];
const hits = candidates.filter((entry) => existsSync(join(root, entry)));
const webglFiles: string[] = [];
const walk = (dir: string) => {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name.startsWith('.')) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (/\.(tsx?|jsx?|html)$/.test(entry.name)) webglFiles.push(path.replace(`${root}/`, ''));
  }
};
walk(root);
console.log(JSON.stringify({repositoryRoot: root, detectedTopLevelEntries: hits, detectedWebFiles: webglFiles.slice(0, 200), webglStatus: webglFiles.length ? 'inspect-with-capture-adapter' : 'not-present-in-checkout'}, null, 2));
