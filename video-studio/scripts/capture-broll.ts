import {existsSync} from 'node:fs';
import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {spawn, type ChildProcess} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';
import ffmpeg from '@ffmpeg-installer/ffmpeg';

type Curriculum = {topics: {id: string; subtopics: {id: string; objectId: string; route: string; camera: {position: number[]; target: number[]; fov: number}}[]}[]};
const studio = resolve(process.cwd());
const parseArgs = () => {
  const values = new Map<string, string>();
  for (let i = 2; i < process.argv.length; i += 1) if (process.argv[i].startsWith('--') && process.argv[i + 1]) values.set(process.argv[i].slice(2), process.argv[++i]);
  return {topic: values.get('topic') ?? 'solar-system', subtopic: values.get('subtopic') ?? 'saturn-rings', seconds: Number(values.get('seconds') ?? 4), fps: Number(values.get('fps') ?? 30)};
};

const waitForHttp = async (url: string, timeoutMs = 20000) => {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try { const response = await fetch(url); if (response.ok) return; } catch { /* server still starting */ }
    await delay(200);
  }
  throw new Error(`Timed out waiting for ${url}`);
};

const launchApp = async (): Promise<{baseUrl: string; process?: ChildProcess}> => {
  const port = Number(process.env.SPACE_APP_PORT ?? process.env.SPACE_DEMO_PORT ?? 4173);
  const externalUrl = process.env.SPACE_APP_URL ?? `http://127.0.0.1:${port}`;
  const command = process.env.SPACE_APP_COMMAND;
  if (command) {
    const child = spawn(command, {cwd: process.env.SPACE_APP_CWD ?? studio, shell: true, env: {...process.env, PORT: String(port)}, stdio: ['ignore', 'pipe', 'pipe']});
    child.stdout?.on('data', (chunk) => process.stdout.write(`[space-app] ${chunk}`));
    child.stderr?.on('data', (chunk) => process.stderr.write(`[space-app] ${chunk}`));
    await waitForHttp(externalUrl);
    return {baseUrl: externalUrl, process: child};
  }
  if (process.env.SPACE_APP_URL) { await waitForHttp(externalUrl); return {baseUrl: externalUrl}; }
  const runner = join(studio, 'node_modules', 'tsx', 'dist', 'cli.mjs');
  const script = join(studio, 'scripts', 'space-demo-server.ts');
  const child = spawn(process.execPath, [runner, script], {cwd: studio, env: {...process.env, PORT: String(port)}, stdio: ['ignore', 'pipe', 'pipe']});
  child.stdout?.on('data', (chunk) => process.stdout.write(`[space-demo] ${chunk}`));
  child.stderr?.on('data', (chunk) => process.stderr.write(`[space-demo] ${chunk}`));
  await waitForHttp(externalUrl);
  return {baseUrl: externalUrl, process: child};
};

const executable = async () => {
  if (process.env.CHROME_EXECUTABLE_PATH) return process.env.CHROME_EXECUTABLE_PATH;
  try {
    // @sparticuz/chromium ships the browser and its missing Linux libraries in npm.
    // The Lambda environment flag makes it extract the AL2023 library bundle locally.
    process.env.AWS_LAMBDA_JS_RUNTIME ??= '20.x';
    const chromiumPackage = await import('@sparticuz/chromium');
    const chromiumObject = chromiumPackage.default ?? chromiumPackage;
    if ('inflate' in chromiumPackage && 'setupLambdaEnvironment' in chromiumPackage) {
      const libraryRoot = await chromiumPackage.inflate(join(studio, 'node_modules', '@sparticuz', 'chromium', 'bin', 'al2023.tar.br'));
      chromiumPackage.setupLambdaEnvironment(join(libraryRoot, 'lib'));
    }
    if ('executablePath' in chromiumObject && typeof chromiumObject.executablePath === 'function') return await chromiumObject.executablePath();
  } catch (error) { console.warn(`Bundled Chromium lookup failed: ${(error as Error).message}`); }
  return undefined;
};

const encode = async (framesDir: string, output: string, fps: number) => {
  const binary = process.env.FFMPEG_PATH ?? ffmpeg.path;
  if (!binary) throw new Error('No ffmpeg encoder was found. Install ffmpeg or set FFMPEG_PATH.');
  await new Promise<void>((resolvePromise, reject) => {
    const child = spawn(binary, ['-y', '-hide_banner', '-loglevel', 'error', '-framerate', String(fps), '-i', join(framesDir, 'frame-%05d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', output], {stdio: 'inherit'});
    child.on('error', reject); child.on('exit', (code) => code === 0 ? resolvePromise() : reject(new Error(`ffmpeg exited with code ${code}`)));
  });
};

const main = async () => {
  const {topic, subtopic, seconds, fps} = parseArgs();
  const curriculum = JSON.parse(await (await import('node:fs/promises')).readFile(join(studio, 'curriculum.json'), 'utf8')) as Curriculum;
  const item = curriculum.topics.find((entry) => entry.id === topic)?.subtopics.find((entry) => entry.id === subtopic);
  if (!item) throw new Error(`Unknown curriculum item ${topic}/${subtopic}`);
  const app = await launchApp();
  const camera = encodeURIComponent(JSON.stringify(item.camera));
  const route = `${item.route}${item.route.includes('?') ? '&' : '?'}objectId=${encodeURIComponent(item.objectId)}&topic=${encodeURIComponent(topic)}&subtopic=${encodeURIComponent(subtopic)}&camera=${camera}&cleanUi=1&videoMode=1`;
  const url = new URL(route, app.baseUrl).toString();
  const browser = await chromium.launch({headless: true, executablePath: await executable(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--use-gl=swiftshader']});
  const page = await browser.newPage({viewport: {width: 1920, height: 1080}, deviceScaleFactor: 1});
  await page.goto(url, {waitUntil: 'networkidle'});
  await page.addStyleTag({content: '[data-video-ui],button,nav,header,footer,[aria-label="menu"]{display:none!important} body{cursor:none!important}'});
  await page.evaluate(() => document.documentElement.classList.add('video-capture'));
  const framesDir = await mkdtemp(join(tmpdir(), 'space-broll-'));
  const frameCount = Math.max(2, Math.round(seconds * fps));
  for (let frame = 0; frame < frameCount; frame += 1) {
    await page.evaluate((current) => { (window as unknown as {__VIDEO_FRAME__?: number}).__VIDEO_FRAME__ = current; window.dispatchEvent(new CustomEvent('video-frame', {detail: current})); }, frame);
    await page.screenshot({path: join(framesDir, `frame-${String(frame).padStart(5, '0')}.png`)});
  }
  const outputDir = join(studio, 'public', 'broll');
  await mkdir(outputDir, {recursive: true});
  const output = join(outputDir, `${subtopic}.mp4`);
  await encode(framesDir, output, fps);
  await browser.close();
  app.process?.kill('SIGTERM');
  await rm(framesDir, {recursive: true, force: true});
  console.log(`Captured ${frameCount} frames from ${url}`);
  console.log(`B-roll: ${output}`);
};

main().catch((error) => { console.error(error); process.exitCode = 1; });
