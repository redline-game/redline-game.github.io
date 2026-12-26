// Can every nitro bottle be reached? A car drives at each one from 120 m before it, at five speeds and on three lines, holding the lane the bottle is in.
// Prints the bottles that hardly any of the 15 tries gets, and how far off the closest one was. node tools/check-cans.mjs [track,track]
import {Car,CARS} from '../src/sim/car.js';import {Ring,CIRCUITS,RingDriver,HALF} from '../src/world/ring.js';import {hits,settle} from '../src/world/cans.js';
const H=1/240,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),MIN=6;let bad=0,all=0;
for(const d of CIRCUITS){if(process.argv[2]&&!process.argv[2].split(',').includes(d.id))continue;const W=new Ring(d),C=settle(W),got=C.map(()=>0),near=C.map(()=>9);
 const run=(from,len,t,v)=>{const c=new Car(CARS.kestrel);c.as.drift=true;const s0=W.s0+from;W.stand(c,s0,t);const a=W.at(s0);c.v=a.T.map(x=>x*v);for(const w of c.wh)w.om=v/c.s.R;c.gear=3;c.oe=300;const D=new RingDriver(W,c,1.3),seen=new Set();const at=W.at;let last=W.lapS(s0),k=0;
  for(let i=0;i<240*14&&k<len;i++){const o=D;/* aim at a line beside the middle */W.at=s=>{const A=at.call(W,s);A.p=[0,1,2].map(e=>A.p[e]+A.L[e]*t);return A};const inp=o.input(c);W.at=at;if(c.stick)inp.steer=clamp((t-c.tq.t)*.5,-1,1);if(!c.stick&&!c.air&&c.speed<v)inp.throttle=1;if(c.speed>v+3){inp.throttle=0}c.step(H,inp,W);const l=W.lapS(c.tq.s);let q=l-last;if(q<-W.len/2)q+=W.len;if(q>W.len/2)q-=W.len;k+=q;last=l;
   if(i%4===0)for(let j=0;j<C.length;j++){if(seen.has(j))continue;const p=C[j].p,x=p[0]-c.p[0],y=p[1]-c.p[1],z=p[2]-c.p[2],D2=x*x+y*y+z*z;if(D2>200)continue;near[j]=Math.min(near[j],Math.sqrt(D2));if(hits(C[j],c,H*4)){seen.add(j);got[j]++}}}};
 const G=[];C.forEach((c,j)=>{const l=W.lapS(c.s),g=G.find(g=>g.kind===c.kind&&Math.abs(g.t-c.t)<.5&&Math.abs(g.l-l)<45);g?g.e=Math.max(g.e,l):G.push({kind:c.kind,t:c.t,l,e:l})});
 for(const g of G){const M=c=>clamp(c,-HALF+1.6,HALF-1.6);for(const v of[28,38,48,58,68])for(const o of[0,-1,1])run(g.l-120,g.e-g.l+150,M(g.t+o),v)}
 const K={};C.forEach((c,j)=>{const k=K[c.kind]||(K[c.kind]=[0,0,0]);k[0]++;k[2]+=got[j];if(got[j]<MIN){k[1]++;bad++}all++});console.log(d.id.padEnd(9),Object.entries(K).map(([k,[n,b,g]])=>`${k} ${n-b}/${n} (${(g/n).toFixed(1)} tries)`).join(', '));
 if(process.argv[3])C.forEach((c,j)=>{if(got[j]<MIN)console.log('   ',c.kind,'s',Math.round(W.lapS(c.s)),'t',c.t.toFixed(1),'h',c.h.toFixed(1),'got',got[j],'nearest',near[j].toFixed(1))})}
console.log(bad?`${bad} of ${all} bottles are hard to reach`:`all ${all} bottles can be reached`);process.exit(bad?1:0);
