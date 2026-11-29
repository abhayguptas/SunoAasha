import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const rootDir = process.cwd();
const tmpAudioRunner = path.join(rootDir, 'node_modules/.cache/generateAudio.mjs');

mkdirSync(path.dirname(tmpAudioRunner), { recursive: true });
await build({
  entryPoints: [path.join(rootDir, 'scripts/generateAudio.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: tmpAudioRunner,
});

execFileSync(process.execPath, [tmpAudioRunner], { stdio: 'inherit' });
rmSync(tmpAudioRunner, { force: true });

mkdirSync(path.join(rootDir, 'out'), { recursive: true });

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const remotionBin = path.join(rootDir, 'node_modules/.bin/remotion');
const args = [
  'render',
  'video/index.ts',
  'SunoAshaLaunchReel',
  'out/sunoasha-launch-reel.mp4',
  '--codec=h264',
  '--pixel-format=yuv420p',
  '--audio-codec=aac',
  '--crf=18',
];
if (existsSync(chromePath)) {
  args.push(`--browser-executable=${chromePath}`);
}

execFileSync(remotionBin, args, { stdio: 'inherit' });
