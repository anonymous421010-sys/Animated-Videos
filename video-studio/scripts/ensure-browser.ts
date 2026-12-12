import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {resolve} from 'node:path';

const studio = resolve(process.cwd());
process.env.AWS_LAMBDA_JS_RUNTIME ??= '20.x';
const chromiumPackage = await import('@sparticuz/chromium');
const chromium = chromiumPackage.default ?? chromiumPackage;
if ('inflate' in chromiumPackage && 'setupLambdaEnvironment' in chromiumPackage) {
  const libraryRoot = await chromiumPackage.inflate(join(studio, 'node_modules', '@sparticuz', 'chromium', 'bin', 'al2023.tar.br'));
  chromiumPackage.setupLambdaEnvironment(join(libraryRoot, 'lib'));
}
const path = await chromium.executablePath();
if (!existsSync(path)) throw new Error(`Chromium was not extracted to ${path}`);
console.log(`Browser ready: ${path}`);
