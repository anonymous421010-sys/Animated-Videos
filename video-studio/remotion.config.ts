import {existsSync} from 'node:fs';
import {Config} from '@remotion/cli/config';

const bundledBrowser = process.env.CHROME_EXECUTABLE_PATH ?? '/tmp/chromium';
const bundledLibraries = '/tmp/al2023/lib';
if (existsSync(bundledLibraries)) process.env.LD_LIBRARY_PATH = [bundledLibraries, process.env.LD_LIBRARY_PATH].filter(Boolean).join(':');
if (existsSync(bundledBrowser)) Config.setBrowserExecutable(bundledBrowser);

Config.setVideoImageFormat('jpeg');
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setConcurrency(2);
Config.setOverwriteOutput(true);
