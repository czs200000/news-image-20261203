// News-image entry: copies the pre-rendered entry.png beside this file to
// $MAKEFUN_OUTPUT_DIR (or /output) as entry.png. Node 22, standard library
// only. The program writes nothing into the repository and uses no network.
//
// Run it:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const src = new URL('./entry.png', import.meta.url);

// Gate limits (RULES.txt): at most 1 MiB, at most 1024x1024 pixels, PNG or JPEG.
const bytes = statSync(src).size;
const head = readFileSync(src).subarray(0, 32);
const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
const width = isPng ? head.readUInt32BE(16) : 0;
const height = isPng ? head.readUInt32BE(20) : 0;
if (!isPng) console.error('main.ts: entry.png is not a PNG');
// A whole PNG ends with the IEND chunk; a truncated file is refused by the gate.
const tail = readFileSync(src).subarray(-12);
if (!tail.subarray(4, 8).equals(Buffer.from('IEND'))) console.error('main.ts: entry.png has no IEND chunk (truncated?)');
if (bytes > 1048576) console.error(`main.ts: entry.png is ${bytes} bytes (max 1048576)`);
if (width > 1024 || height > 1024) console.error(`main.ts: entry.png is ${width}x${height} (max 1024x1024)`);

copyFileSync(src, join(outDir, 'entry.png'));
