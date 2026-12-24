// Small outlines of every course for the menus and the driving map: [x, z, height] every few metres. node tools/make-maps.mjs
import {writeFileSync} from 'node:fs';import {Pass} from '../src/world/pass.js';import {Ring,CIRCUITS} from '../src/world/ring.js';import {ALL} from '../src/game/routes.js';
const P=new Pass();P.prep();const out={};for(const r of ALL){const n=110,L=[];if(r.ring){const W=new Ring(CIRCUITS.find(c=>c.id===r.id));for(let i=0;i<n;i++){const p=W.at(W.s0+W.len*i/n).p;L.push(p)}}else for(let i=0;i<n;i++){const o=P.track.at(r.s0+(r.s1-r.s0)*i/(n-1));L.push([o.x,o.y,o.z])}
 out[r.id]=L.map(p=>[Math.round(p[0]),Math.round(p[2]),+p[1].toFixed(1)])}
writeFileSync('src/game/maps.js','// Course outlines, written by tools/make-maps.mjs\nexport const MAPS='+JSON.stringify(out)+';\n');for(const k in out)console.log(k,out[k].length,out[k][0].join(),out[k][60].join());
