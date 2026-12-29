// Side ramps: a player who steers towards one gets on, also late, and nobody in the middle is pulled over. node tools/check-ramps.mjs
const root=process.argv[2]||'..';const {Ring,CIRCUITS}=await import(root+'/src/world/ring.js');const {Car,CARS}=await import(root+'/src/sim/car.js');
const H=1/120,T={},M={};let flips=0,runs=0;const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
// from: where the car drives, D: metres before the ramp where the player starts to steer to line b
const Q=[['steer on, 40 m before',0,40,5.9],['steer on, 28 m before',1,28,5.9],['steer on, 20 m before',2,20,5.9],['steer on, 14 m before',3,14,5.9],['stay in the middle',0,99,0],['stay at 1.5',1.5,99,1.5],['stay at 2.4',2.4,99,2.4],['steer off, 20 m before',5,20,1],['stay on the ramp line',5.9,99,5.9]];
for(const d of CIRCUITS){const W=new Ring(d);for(const r of W.rr){if(r.m)continue;const sd=Math.sign(r.t);
 for(const [k,a,D,b] of Q)for(const v of[22,33,45])for(const id of['kestrel','norden','harrow']){
  const c=new Car(CARS[id]),s0=((r.s0-60)%W.len+W.len)%W.len;W.stand(c,s0,a*sd);for(let i=0;i<20;i++)c.step(H,{throttle:0,brake:0,steer:0,hb:false},W);c.v=c.fwd.map(e=>e*v);for(const w of c.wh)w.om=v/c.s.R;
  let got=0,flip=0,tf=null,um=-99;for(let t=0;t<5;t+=H){const o=W.project(...c.p,c.ti);let u=((o.s-r.s0)%W.len+W.len)%W.len;if(u>W.len/2)u-=W.len;if(u>14)break;if(tf===null&&u>=0)tf=o.t*sd;const tg=(u>-D?b:a)*sd,V=c.v[0]*o.L[0]+c.v[1]*o.L[1]+c.v[2]*o.L[2],k0=W.K[(o.i+4)%W.n];const st=cl((cl((tg-o.t)*2,-7,7)-V)*.14+(process.env.KS?+process.env.KS:0)*k0*v*v*.02,-1,1);c.step(H,{throttle:c.speed<v?.6:.1,brake:0,steer:st,hb:false,analog:true},W);if(u>5&&c.wh.filter(w=>w.rk>=0).length>=3)got=1}for(let t=0;t<1.5;t+=H){c.step(H,{throttle:.3,brake:0,steer:0,hb:false},W);if(c.R[4]<.3)flip=1}
  runs++;flips+=flip;for(const m of[k,...(d.id==='twins'?['  twins: '+k]:[])]){(T[m]||={y:0,n:0,t:0});T[m].n++;T[m].y+=got;T[m].t+=tf??0}}}}
for(const k of Object.keys(T).sort((a,b)=>a.startsWith(' ')-b.startsWith(' ')))console.log(k.padEnd(34),'on ramp',String(Math.round(100*T[k].y/T[k].n)).padStart(3)+'%','line at foot',(T[k].t/T[k].n).toFixed(1));console.log('flips',flips,'of',runs);
const low=Q.slice(0,4).filter(q=>T[q[0]].y/T[q[0]].n<.92);console.log(low.length||flips?'WRONG':'all right');process.exit(low.length||flips?1:0)
