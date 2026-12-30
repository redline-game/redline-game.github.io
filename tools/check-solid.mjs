// A reckless driver steers into walls on purpose. Reports how deep the bodywork gets into barriers and road, how often it leaves the track, and how long it is stuck.
import {Car,CARS} from '../src/sim/car.js';import {Ring,CIRCUITS} from '../src/world/ring.js';
const H=1/240;let bad=0;for(const d of CIRCUITS){if(process.argv[2]&&d.id!==process.argv[2])continue;const W=new Ring(d),HALF=W.hw,face=HALF-.18;for(const id of Object.keys(CARS)){let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const c=new Car(CARS[id]);c.as.drift=true;W.stand(c,W.slot(0),0);
 const B=c.s.body||[2.05,.86];let deep=0,at=0,low=0,lowAt=0,out=0,outs=[],stuck=0,ms=0,st=0,s={steer:0,throttle:1,brake:0,hb:false,nitro:false},next=0,was=false,long=0,cur=0;
 for(let t=0;t<100;t+=H){if(t>next){next=t+.25+rnd()*1.6;s={steer:rnd()<.45?0:rnd()<.5?1:-1,throttle:rnd()<.9?1:0,brake:rnd()<.06?1:0,hb:rnd()<.25,nitro:rnd()<.4}}
  c.step(H,s,W);const q=c.tq,on=Math.abs(q.t)<HALF+1&&q.h>-1.5&&q.h<16&&q.f!==1||q.f===1;/* letting go of the gas in a loop drops the car on purpose; the game puts it back after 1.5 s */if(c.drop){if(c.drop>1.5)W.stand(c,W.safe(q.s),0);cur=0;was=false;continue}if(!on){out+=H;cur+=H;if(!was)outs.push((q.s|0)+(q.h>1?'over':'')+'/'+c.speed.toFixed(0));was=true;if(cur>.9){W.stand(c,W.safe(q.s),0);cur=0}}else{was=false;cur=0}
  if(on&&!c.air&&q.h<2.5)for(const a of[B[0],0,-B[0]])for(const b of[B[1],-B[1]]){const R=c.R,o=W.project(c.p[0]+R[0]*b+R[2]*a,c.p[1]+R[3]*b+R[5]*a,c.p[2]+R[6]*b+R[8]*a,c.ti);if(o.f===1||Math.abs(o.h)>1.4)continue;const e=Math.abs(o.t)-face;if(e>deep){deep=e;at=o.s|0}}
  if(c.speed<1.5&&s.throttle){st+=H;if(st>stuck)stuck=st}else st=0}
 if(deep>.12||out>.2||stuck>3)bad++;console.log(d.id.padEnd(8),id.padEnd(8),'into barrier',deep.toFixed(2)+'m @'+at,' off track',out.toFixed(1)+'s',outs.slice(0,6).join(' '),' stuck',stuck.toFixed(1)+'s')}}
console.log(bad?bad+' PROBLEM RUNS':'ALL SOLID')
