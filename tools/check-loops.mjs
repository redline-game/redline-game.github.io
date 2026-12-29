// Loops, corkscrews and wall rides: whoever drives straight with the gas down gets round, whoever enters at the side or keeps steering falls off.
import {Ring,CIRCUITS} from '../src/world/ring.js';import {Car,CARS} from '../src/sim/car.js';
const H=1/120;let bad=0;const ids=['kestrel','norden','harrow'];const only=process.argv[2];
for(const d of CIRCUITS){if(only&&d.id!==only)continue;const W=new Ring(d);for(const f of W.feat){if(!['loop','roll','wall','over'].includes(f.t))continue;const R=[];
 for(const [name,st,ts] of [['mid',()=>0,[-3.5,0,3.5]],['side',()=>0,[-7,-6.4,6.4,7]],['weave',t=>Math.sign(Math.sin(t*5)),[0]],['tap',t=>t%1.2<.18?1:0,[-4]],['hold',()=>1,[0]],['holdL',()=>-1,[0]]]){let ok=0,edge=0,slow=0,oth=0,dm=0;
 for(const id of ids)for(const v of[30,45,65])for(const t0 of ts){const c=new Car(CARS[id]);W.stand(c,((f.s0-14)%W.len+W.len)%W.len,t0);for(let i=0;i<30;i++)c.step(H,{throttle:0,brake:0,steer:0,hb:false},W);const F=c.fwd;c.v=F.map(e=>e*v);for(const w of c.wh)w.om=v/c.s.R;let r='';for(let t=0;t<6+(f.s1-f.s0)/28;t+=H){c.step(H,{throttle:1,brake:0,steer:st(t),hb:false},W);if(c.ev2){if(c.ev2[0]==='edge'||c.ev2[0]==='drop'){r=c.ev2[0];break}c.ev2=null}if(name==='mid'&&c.stick)dm=Math.max(dm,Math.abs(c.tq.t-t0));const s=((c.ti*2-f.s0)%W.len+W.len)%W.len;if(s>f.s1-f.s0+10&&s<W.len/2){r='ok';break}}
  r==='ok'?ok++:r==='edge'?edge++:r==='drop'?slow++:oth++}if((name==='mid'||name==='weave'&&f.s1-f.s0<500&&f.t==='loop')&&ok!==ids.length*3*ts.length||(name==='side'||name==='hold'||name==='holdL')&&ok)bad++;R.push(`${name} ok${ok} edge${edge}${slow?' slow'+slow:''}${oth?' OTHER'+oth:''}${name==='mid'?' drift'+dm.toFixed(1):''}`)}
 console.log(d.id,f.k||f.t,Math.round(f.s0),Math.round(f.s1-f.s0)+'m','|',R.join(' | '))}}

console.log(bad?bad+' WRONG':'all right');process.exit(bad?1:0)
