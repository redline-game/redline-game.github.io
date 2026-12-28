// Car fights between friends. One player (the host) works out the whole fight and sends it round 20 times a second. Everyone else runs the same fight
// at home, so their own car answers at once, and lets the host's news put it right. Only flat lists of numbers travel. No page code: tools/check-fightnet.mjs tests it.
import {Brawl,ITEMS} from './brawl.js';import {clamp,wrap} from '../core/util.js';/* tiles travel nine to a number */const TW=9,tz=n=>Math.ceil(n/TW);
const ST=['on','fall','wreck','dead'],IK=Object.keys(ITEMS),PK=['ram','whirl','slam','shield','magnet','shock','over','blast'],EV=['hit','wall','wave','boom','pick','pad','break','power','out','back','flag','near','cop','star'],G=22*1.25;
const r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000,HEAD=10,CAR=33,EVN=7,IDLE={steer:0,th:0,br:0,nitro:false,power:false};
export const MAXCARS=6,EVERY=.05;
// ---- the host's side
export function host(b,hum){for(const c of b.c)if(hum(c)){c.hum=true;c.q={...IDLE};c.ack=0;c.ackT=0;c.np=0}
 // it goes on when the host is out, but not when only computer cars are left
 b.done=L=>L.length<=1||!L.some(c=>c.me||c.hum)||b.t>210;return b}
// d: [the friend's own clock, steer, gas, brake, nitro, how often the power button was pressed]
export function hear(b,i,d){const c=b.c[i];if(!c?.hum||!Array.isArray(d)||d.length!==6||!d.every(Number.isFinite)||d[0]<c.ack)return;c.q={steer:clamp(d[1],-1,1),th:clamp(d[2],0,1),br:clamp(d[3],0,1),nitro:d[4]>0,power:c.q.power||d[5]>c.np};c.np=Math.max(c.np,d[5]);c.ack=d[0];c.ackT=b.t}
// a friend left: the car is out
export function gone(b,i){const c=b.c[i];if(!c?.hum)return;c.q={...IDLE};c.hum=false;c.left=true;/* in the games with teams a computer driver takes over */if(b.rule==='flag')return;c.lives=Math.min(c.lives,1);if(c.st==='on')b.down(c,'wreck')}
export function pack(b,ts){const o=[Math.round(ts),r3(b.t),b.ring,b.warn?1:0,r3(b.ba),r2(b.bw||0),b.c.length,b.spots.length,b.shots.length,b.bar.length];
 for(const c of b.c){if(c.hum&&b.t-c.ackT>1.5)c.q={...IDLE};o.push(r2(c.x),r2(c.z),r2(c.y),r2(c.vx),r2(c.vz),r2(c.vy),r3(c.yaw),r2(c.w),r2(c.hp),c.lives,r2(c.nitro),r3(c.pw),ST.indexOf(c.st),...[c.loose,c.stun,c.safe,c.ram,c.whirl,c.shield,c.mag,c.over,c.ice,c.big,c.fire].map(v=>v>0?r2(v):0),c.item?IK.indexOf(c.item)+1:0,r2(c.steer),r2(c.thr),r2(c.brk),r2(c.na),c.air?1:0,c.outs,c.ack||0,Math.round((b.t-(c.ackT||0))*1000))}
 for(const p of b.spots)o.push(p.t>0?0:IK.indexOf(p.k)+1);for(const s of b.shots)o.push(r2(s.x),r2(s.z),r2(s.a),s.tg?s.tg.i:-1);for(const s of b.bar)o.push(r2(s.x),r2(s.z),r2(s.t));if(b.tl)for(let i=0;i<b.tl.length;i+=TW){let v=0;for(let j=0;j<TW&&i+j<b.tl.length;j++){const t=b.tl[i+j];v+=(t.k||(t.c?2+t.c:0))*5**j}o.push(v)}if(b.M?.pack)o.push(...b.M.pack(b).map(r2));return o}
// what happened, for sounds, sparks and messages: seven numbers each
export function packEv(L){const o=[];for(const e of L){const t=EV.indexOf(e.t);if(t<0)continue;const c=e.c||e.a;o.push(t,c?c.i:-1,(e.t==='hit'?e.b:e.by)?.i??-1,e.t==='power'?e.item?20+IK.indexOf(e.k):PK.indexOf(e.k):e.t==='pick'?IK.indexOf(e.k):e.t==='break'?e.k:e.t==='wave'?e.k==='ice'?1:0:e.t==='out'?e.how==='fall'?1:0:['flag','near','star'].includes(e.t)?e.k:e.beam?1:0,r2(e.t==='out'?c.lives:e.t==='wave'?e.R:e.v||0),r2(e.x||0),r2(e.z||0))}return o}
export const packEnd=b=>[b.rank.length,...b.rank.flatMap(c=>[c.i,c.outs,Math.round(c.dealt),Math.max(0,c.lives)]),r2(b.t)];
// ---- a friend's side
export class Guest extends Brawl{
 constructor(o){super(o);this.ts=0;this.live=false;this.ct=1;this.hist=[];for(const c of this.c){c.hum=!c.me;c.q={...IDLE};c.seen=this.c;c.ox=c.oy=c.oz=c.oa=0}}
 // everything that decides something is left to the host
 get guest(){return true}
 done(){return false}use(){return false}hurt(){return 0}down(){}wave(){}boom(){}
 say(t,o){if((t==='hit'||t==='wall')&&((o.c||o.a).me||o.b?.me))super.say(t,o)}
 lost(c,dt){c.kt+=dt;if(c.st==='fall'){c.vy-=22*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;c.y+=c.vy*dt;c.yaw+=c.w*dt}else{const e=Math.exp(-2.4*dt);c.vx*=e;c.vz*=e;c.w*=e;c.x+=c.vx*dt;c.z+=c.vz*dt;c.yaw+=c.w*dt;c.y=this.h(c.x,c.z)}}
 world(dt){this.M?.guest?.(this,dt);this.ba=wrap(this.ba+(this.bw||0)*dt);for(const o of this.shots){const g=o.tg;if(g&&g.st==='on')o.a=wrap(o.a+clamp(wrap(Math.atan2(g.x-o.x,g.z-o.z)-o.a),-3.1*dt,3.1*dt));o.x+=Math.sin(o.a)*44*dt;o.z+=Math.cos(o.a)*44*dt;o.y=this.h(o.x,o.z)+.8}for(const o of this.bar)o.t+=dt;/* Fire Trails: every trail follows from where its car went, so nothing has to travel. Who is out, the host says */if(this.hot)return this.trails(dt);for(const f of this.fires)f.t-=dt;this.fires=this.fires.filter(f=>f.t>0)}
 step(dt,inp){if(!this.live)return;const B=this.c.map(c=>[c.x,c.z,c.st]);super.step(dt,inp);/* news can put a car into another one or into a wall for a moment: it is pushed out at once, the picture follows softly */this.c.forEach((c,i)=>{const x=c.x-B[i][0]-c.vx*dt,z=c.z-B[i][1]-c.vz*dt;if(c.st==='on'&&Math.hypot(x,z)>.1){c.ox-=x;c.oz-=z}});this.ct+=dt*1000;const c=this.c.find(c=>c.me);this.hist.push([this.ct,c.x,c.z,c.yaw,c.vx,c.vz,c.w]);if(this.hist.length>150)this.hist.shift();const k=Math.exp(-8*dt);for(const c of this.c){c.ox*=k;c.oy*=k;c.oz*=k;c.oa*=k}}
 // news from the host. L: how old it is, in seconds. True when it could be used
 take(d,L){if(!Array.isArray(d)||d.length<HEAD||!d.every(Number.isFinite))return false;const[ts,t,ring,warn,ba,bw,nc,ns,nh,nb]=d;if(ts<=this.ts||nc!==this.c.length||ns!==this.spots.length||nh<0||nb<0||nh>40||nb>40||d.length!==HEAD+nc*CAR+ns+nh*4+nb*3+(this.tl?tz(this.tl.length):0)+(this.M?.size?.(this)||0))return false;
  const first=!this.live;this.ts=ts;this.live=true;this.t=t+L;const rings=this.A.rings;if(rings){this.ring=clamp(ring|0,0,rings.length-1);this.R=rings[this.ring];this.warn=!!warn}this.ba=wrap(ba+bw*L);this.bw=bw;let p=HEAD;const n=()=>d[p++];
  for(const c of this.c){const o={x:n(),z:n(),y:n(),vx:n(),vz:n(),vy:n(),yaw:n(),w:n(),hp:n(),lives:n(),nitro:n(),pw:n(),st:ST[n()]||'on'},was=c.st,X=c.x,Y=c.y,Z=c.z,A=c.yaw;for(const k of['loose','stun','safe','ram','whirl','shield','mag','over','ice','big','fire'])c[k]=Math.max(0,n()-L);c.item=IK[n()-1]||null;const steer=n(),th=n(),br=n(),na=n(),air=n()>0,outs=n(),ack=n(),age=n();
   c.hp=o.hp;c.lives=o.lives;c.pw=o.pw;c.outs=outs;c.st=o.st;if(was!==o.st)c.kt=0;let hard=first||was!==o.st;
   if(c.me&&o.st==='on'&&!hard){const at=ack+age;let h=null;/* the host has not heard yet of what was driven since the last big correction */const soon=this.hist.length<2||this.hist[0][0]>at;for(let i=this.hist.length-1;i>=0;i--)if(this.hist[i][0]<=at){h=this.hist[i];break}
    if(soon)hard=Math.hypot(o.x+o.vx*L-c.x,o.z+o.vz*L-c.z)>9;else if(!h||Math.hypot(o.x-h[1],o.z-h[2])>7)hard=true;else{const e=[o.x-h[1],o.z-h[2],wrap(o.yaw-h[3]),o.vx-h[4],o.vz-h[5],o.w-h[6]].map(v=>v*.45);c.x+=e[0];c.z+=e[1];c.yaw=wrap(c.yaw+e[2]);c.vx+=e[3];c.vz+=e[4];c.w+=e[5];for(const q of this.hist)for(let i=0;i<6;i++)q[i+1]+=e[i]}c.nitro+=(o.nitro-c.nitro)*.25}
   if(!c.me||hard||o.st!=='on'){c.vx=o.vx;c.vz=o.vz;c.w=o.w;c.x=o.x+o.vx*L;c.z=o.z+o.vz*L;c.yaw=wrap(o.yaw+o.w*L);c.nitro=o.nitro;if(c.me)this.hist.length=0}
   if(!c.me){c.q={steer,th,br,nitro:na>.45,power:false};c.steer=steer;c.na=na}
   c.air=air&&o.st==='on';if(air||o.st!=='on'){c.vy=o.vy-G*L;c.y=o.y+o.vy*L-G*L*L/2;if(c.air){const g=this.h(c.x,c.z);if(c.y<g)c.y=g}}else c.y=this.h(c.x,c.z);
   // the picture slides over to the right place, it never jumps, unless the car really is somewhere else
   const j=first||was!=='on'&&o.st==='on'||Math.hypot(X-c.x,Z-c.z)>8;if(j)c.ox=c.oy=c.oz=c.oa=0;else{c.ox+=X-c.x;c.oy+=Y-c.y;c.oz+=Z-c.z;c.oa=wrap(c.oa+A-c.yaw)}}
  for(const s of this.spots){const k=IK[n()-1];s.t=k?0:1;if(k)s.k=k}this.shots=Array.from({length:nh},()=>{const x=n(),z=n(),a=n(),g=this.c[n()]||null;return{x:x+Math.sin(a)*44*L,z:z+Math.cos(a)*44*L,y:this.h(x,z)+.8,a,t:0,tg:g}});this.bar=Array.from({length:nb},()=>({x:n(),z:n(),t:n()}));if(this.tl)for(let i=0;i<this.tl.length;i+=TW){let v=n();for(let j=0;j<TW&&i+j<this.tl.length;j++){const q=this.tl[i+j],k=v%5;v=Math.floor(v/5);if(k===1&&q.k!==1)q.t=.7;q.k=k>2?0:k;q.c=k>2?k-2:k?2:0}}this.M?.take?.(this,n,L);return true}
 // events from the host as the game knows them. The hits of the own car were shown already
 events(d){const o=[];if(!Array.isArray(d)||d.length%EVN||!d.every(Number.isFinite))return o;for(let i=0;i<d.length;i+=EVN){const[t,ci,bi,k,v,x,z]=d.slice(i,i+EVN),n=EV[t],c=this.c[ci],b=this.c[bi]||null;if(!n||!c&&n!=='boom'&&n!=='break')continue;
   if(n==='hit'){if(!b||(c.me||b.me)&&!k)continue;o.push({t:n,a:c,b,v,d:0,x,z,beam:!!k})}else if(n==='wall'){if(!c.me)o.push({t:n,c,v,d:0})}else if(n==='wave')o.push({t:n,c,R:v,...(k?{k:'ice'}:{})});else if(n==='boom')o.push({t:n,x,z,y:this.h(x,z)});else if(n==='pick'){if(IK[k])o.push({t:n,c,k:IK[k],x,z})}else if(n==='break'){if(this.A.rings?.[k])o.push({t:n,k})}
   else if(n==='power'){const K=k>=20?IK[k-20]:PK[k];if(K)o.push({t:n,c,k:K,...(k>=20?{item:true}:{})})}else if(n==='flag'||n==='near'||n==='star')o.push({t:n,c,k});else if(n==='out'){c.lives=v;o.push({t:n,c,by:b,how:k?'fall':'wreck'})}else o.push({t:n,c})}return o}
 end(d){if(!Array.isArray(d)||!d.every(Number.isFinite)||d[0]!==this.c.length||d.length!==2+d[0]*4)return null;const R=[];for(let i=1;i<d.length-1;i+=4){const c=this.c[d[i]];if(!c||R.includes(c))return null;c.outs=d[i+1];c.dealt=d[i+2];c.lives=d[i+3];R.push(c)}this.t=d[d.length-1];this.over=true;this.rank=R;return R}
}
