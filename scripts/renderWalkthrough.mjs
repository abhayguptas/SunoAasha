import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import esbuild from 'esbuild';

const root = process.cwd();
const outDir = path.join(root, 'out');
const cacheDir = path.join(root, 'node_modules', '.cache');
const audioScriptBundled = path.join(cacheDir, 'generateWalkthroughAudio.mjs');
mkdirSync(outDir, { recursive: true });
mkdirSync(cacheDir, { recursive: true });

console.log('Step 1/2: Generating 115s walkthrough audio + SFX + voiceover WAV...');
esbuild.buildSync({
  entryPoints: [path.join(root, 'scripts', 'generateWalkthroughAudio.ts')],
  outfile: audioScriptBundled,
  bundle: true,
  platform: 'node',
  format: 'esm',
});
execFileSync(process.execPath, [audioScriptBundled], { stdio: 'inherit' });

console.log('Step 2/2: Rendering SunoAshaWalkthrough (1920x1080 @ 30fps, 3450 frames)...');
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const remotionArgs = [
  'remotion',
  'render',
  'video/index.ts',
  'SunoAshaWalkthrough',
  'out/sunoasha-product-walkthrough.mp4',
  '--codec=h264',
  '--pixel-format=yuv420p',
  '--audio-codec=aac',
  '--crf=18',
  ...(existsSync(chromePath) ? [`--browser-executable=${chromePath}`] : []),
];

execFileSync('npx', remotionArgs, { stdio: 'inherit' });
console.log('Rendered: out/sunoasha-product-walkthrough.mp4');
