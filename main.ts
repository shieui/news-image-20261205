// news-image-20261205: a copy-only entry (Node 22, standard library only).
// The image was pre-rendered in-session and ships beside this file as
// entry.png; this program just copies it to the output directory, so both
// runs write identical bytes. No network, no drawing at judging time.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const src = new URL('./entry.png', import.meta.url);
const dst = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });

// Validate the source image before copying: it must exist, be non-empty,
// and start with the 8-byte PNG signature. Fail loudly on any problem.
let srcSize;
try {
  srcSize = statSync(src).size;
} catch {
  console.error('entry.png is missing');
  process.exit(1);
}
const srcBytes = readFileSync(src);
const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (srcSize === 0 || srcBytes.length === 0) {
  console.error('entry.png is empty');
  process.exit(1);
}
if (!pngSignature.every((v, i) => srcBytes[i] === v)) {
  console.error('entry.png does not start with the PNG signature');
  process.exit(1);
}

copyFileSync(src, dst);

// Local gate self-check: the image must be a whole PNG of at most 1 MiB
// and at most 1024x1024 px. Problems are reported on stderr; the copy
// itself is still written.
const bytes = readFileSync(src);
const size = statSync(src).size;
const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = bytes.length >= 24 && pngSig.every((v, i) => bytes[i] === v);
if (!isPng) console.error('entry.png is not a PNG');
if (size > 1048576) console.error(`entry.png is ${size} bytes (max 1048576)`);
if (isPng) {
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    console.error(`entry.png is ${width}x${height} px (max 1024x1024)`);
  }
}
