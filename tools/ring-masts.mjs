// Collects the lamp positions that tools/ring_blender.py wrote for each circuit. node tools/ring-masts.mjs
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {CIRCUITS} from '../src/world/ring.js';import {MASTS} from '../src/world/masts.js';
const o={};for(const c of CIRCUITS){const f=`tools/raw/ring/${c.id}_masts.json`;o[c.id]=existsSync(f)?JSON.parse(readFileSync(f)):MASTS[c.id]||[]}
writeFileSync('src/world/masts.js','// Lamp positions, written by tools/ring_blender.py and tools/ring-masts.mjs\nexport const MASTS='+JSON.stringify(o)+';\n');
