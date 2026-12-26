// The circuits of the seven far worlds are written as pieces (see PIECES in src/game/mytrack.js) and turned into the same data as the hand-made ones.  node tools/make-newtracks.mjs   -> src/world/newtracks.js
import {writeFileSync} from 'node:fs';import {build} from '../src/game/mytrack.js';
// place 0 starts 5 m above the ground, place 6 starts 9 m above it
const T=[
 ['jungle','Emerald Run','jungle',6,'xRSjRsHylqRrDRwyS','single','Climb above the trees, roll through a corkscrew and drop back down to the river.'],
 ['dunes','Golden Dunes','dunes',6,'aRBCwymLrwBr','single','Ride the sand wall, float over the waves and fly from one dune to the next.'],
 ['salt','Mirror Flats','salt',0,'mLrSloLrklcLSlS','single','White salt and thin water as flat as glass. Fast from start to end.'],
 ['toxic','Toxic Marsh','toxic',0,'bCSTylnRsekCrjyl','steel','Steel roads over glowing green pools, a leaning loop and a dark tunnel.'],
 ['moon','Lunar Rim','moon',6,'fRSkRWRlmRSORl','steel','Craters below, Earth above. A stretch upside down, twin wings and a giant loop.'],
 ['aurora','Aurora Ridge','aurora',6,'itoyhRlDCljCSfl','single','Ice and giant crystals under the northern lights. Keep it straight on the pale patches.'],
 ['reef','Sunken Reef','deep',6,'wlzLrQtoLTrsxLl','single','A road on the sea floor. Two turns down, a double corkscrew, and two turns back up.']];
const n3=v=>+v.toFixed(3),out=[];T.forEach(([id,name,theme,place,parts,cols,text],i)=>{const b=build({name,place,laps:2,parts});if(b.bad)throw Error(id+' '+b.bad);const d=b.d;out.push({id,name,laps:2,own:1,cols,masts:1,theme,text,seed:4.3+i*2.7,lap:Math.round(b.r.len),at0:d.at0,on:d.on,c:d.c.map(a=>a.map(n3)),hz:{A:d.hz.A.map(a=>a.map(n3)),G:d.hz.G.map(([L,y,q])=>[n3(L),n3(y),q.map(([a,e,v,k])=>[n3(a),n3(e),n3(v),k])])}});console.log(id,Math.round(b.r.len),'m')});
writeFileSync('src/world/newtracks.js','// Circuits of the far worlds, written by tools/make-newtracks.mjs\nexport const FAR_TRACKS='+JSON.stringify(out)+';\n');
