// The very first ride of a new player: one lap of about 40 seconds with a giant jump and a loop.  node tools/make-firsttrack.mjs -> src/world/firsttrack.js
// Afterwards: node tools/make-pace.mjs first && node tools/split-pace.mjs tools/raw/pace_first.json
import {writeFileSync} from 'node:fs';import {build} from '../src/game/mytrack.js';
const n3=v=>+v.toFixed(3),b=build({name:'First Ride',place:6,laps:1,parts:'rlsmuoS'});if(b.bad)throw Error(b.bad);const d=b.d;
writeFileSync('src/world/firsttrack.js','// Written by tools/make-firsttrack.mjs\nexport const FIRST_TRACK='+JSON.stringify({id:'first',name:'First Ride',laps:1,own:1,wx:'marble',like:'marble',cols:'single',masts:1,theme:'marble',text:'One giant jump, one loop, and the sea.',seed:11.3,lap:Math.round(b.r.len),at0:d.at0,on:d.on,c:d.c.map(a=>a.map(n3)),hz:{A:d.hz.A.map(a=>a.map(n3)),G:d.hz.G.map(([L,y,q])=>[n3(L),n3(y),q.map(([a,e,v,k])=>[n3(a),n3(e),n3(v),k])])}})+';\n');console.log(Math.round(b.r.len),'m');
