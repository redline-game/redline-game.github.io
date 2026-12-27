// Every car over every jump of every circuit: rolling slowly, starting right before the edge, and flat out. Nobody may fall short.
// node tools/check-gaps.mjs [first circuit] [last circuit]   (parts can run side by side)
import {Car,CARS} from '../src/sim/car.js';import {Ring,CIRCUITS} from '../src/world/ring.js';const H=1/240,[P0=0,P1=99]=process.argv.slice(2).map(Number);let bad=0;
for(const d of CIRCUITS.slice(P0,P1)){const W=new Ring(d);let n=0;const out=[];for(const f of W.feat){if(f.t!=='jump'&&f.t!=='kick')continue;for(const id of Object.keys(CARS))for(const[from,v]of[['s0',10],['s0',14],['lip',5],['lip',13],['s0',24],['s0',42],['s0',55]]){const c=new Car(CARS[id]);c.as.drift=true;const A=W.stand(c,((f[from]-20)%W.len+W.len)%W.len,0);c.v=A.T.map(e=>e*v);for(const w of c.wh)w.om=v/c.s.R;let mn=9,ok=false;n++;
 for(let t=0;t<16;t+=H){c.step(H,{throttle:1,brake:0,steer:0,hb:false},W);const s=((c.tq.s-f.lip+400)%W.len+W.len)%W.len-400;if(c.tq.f!==1)mn=Math.min(mn,c.tq.h);if(s>(f.gap||40)+25){ok=!c.fell&&mn>-1.5;break}}if(!ok){bad++;out.push(`${id} ${from}${v} ${mn.toFixed(1)}`)}}}
 console.log(d.id,n,out.length?'FELL '+out.join(', '):'ok')}
console.log(bad?bad+' wrong':'all right');process.exit(bad?1:0);
