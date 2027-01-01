// The rules of the arena games that are more than a car fight: Police Chase, Floor Falls, Color Clash, Capture the Flag and Traffic Rush. sim/brawl.js drives the cars and asks here what counts.
// Plain numbers only. pack/take: what a friend's game has to know (sim/brawlnet.js). tools/check-modes.mjs plays whole rounds of each.
import {clamp,wrap} from '../core/util.js';
const PI=Math.PI,G=22,team=c=>c.i%2,sgn=t=>t?-1:1/* team 0 starts at -z and plays towards +z */,near=(L,x,z)=>L.reduce((m,o)=>{const d=Math.hypot(o.x-x,o.z-z);return!m||d<m.d?{o,d}:m},null);
const place=(b,c,k)=>{const P=b.A.spawn[k%b.A.spawn.length];Object.assign(c,{x:P[0],z:P[1],y:0,vx:0,vz:0,vy:0,w:0,yaw:b.face(P[0],P[1]),air:false,loose:0,stun:0,na:0,ram:0,over:0,whirl:0,mag:0,st:'on',stuck:0,jump:0});c.ai.rv=0;c.ai.st=0;c.ai.back=0};
// keeps a car inside the walls, also when it jumps
const box=(b,hw,hd)=>{for(const c of b.c){if(c.st!=='on')continue;const m=1.3;if(Math.abs(c.x)>hw-m){c.x=Math.sign(c.x)*(hw-m);c.vx*=-.3}const d=hd-m;if(Math.abs(c.z)>d){c.z=Math.sign(c.z)*d;c.vz*=-.3}}};
const teamRank=(b,s)=>{const w=s[0]===s[1]?-1:s[0]>s[1]?0:1;for(const c of b.c)c.lives=team(c)===w?1:0/* a draw has no winner */;return[...b.c].sort((x,y)=>y.lives-x.lives||y.outs-x.outs||y.dealt-x.dealt)};
const drive=(b,c,tx,tz,dt,o=null,ram=false)=>b.nav(c,tx,tz,ram,Math.hypot(tx-c.x,tz-c.z),o,dt);
// computer drivers think as often as their level allows
const slow=(b,c,dt)=>{const I=c.ai;I.p=0;I.t-=dt;if(I.t>0)return false;I.t=b.lv.see*(.7+b.rnd()*.6);I.er=(b.rnd()-.5)*b.lv.aim;I.go-=1;return true};
// ---- every tile holds three times: it cracks, cracks again, and then it drops
const falls={calm:.62,lives:1,
 init(b){for(const c of b.c){c.lives=1;c.on=-1}},
 step(b,dt){const A=b.A,n=A.n;for(const c of b.c){if(c.st!=='on'||c.air||b.t<1.2)continue;const i=Math.floor(c.x/A.s+n/2),j=Math.floor(c.z/A.s+n/2),k=j*n+i;if(i<0||j<0||i>=n||j>=n)continue;/* standing still does not help */c.wt=k===c.on?(c.wt||0)+dt:0;if(k===c.on&&c.wt<.8)continue;c.on=k;c.wt=0;const q=b.tl[k];if(q.k)continue;if(q.c>1||b.t>50){q.k=1;q.t=.8}else q.c=(q.c||0)+1}
  b.tl.forEach((q,i)=>{if(q.k===1&&(q.t-=dt)<=0){q.k=2;b.say('tile',{i})}})},
 guest(b,dt){for(const q of b.tl)if(q.k===1)q.t-=dt},
 // tries some curves in the mind and takes the one with the most floor under it
 think(b,c,dt){const I=c.ai,A=b.A,at=(x,z)=>{const i=Math.floor(x/A.s+A.n/2),j=Math.floor(z/A.s+A.n/2);return i<0||j<0||i>=A.n||j>=A.n?-1:j*A.n+i};if(slow(b,c,dt)||I.dv==null){let bs=-1e9;const D=.1,far=2.9-b.lv.see*2.4;for(const V of[13,7])for(const e of[0,.35,-.35,.7,-.7,1,-1]){let x=c.x,z=c.z,a=c.yaw,v=c.vf||0,ux=c.vx,uz=c.vz,s=0,t=0,w=c.w;for(;t<far;t+=D){v+=clamp(V-v,-2.4,1.5);w+=(e*clamp(v/7,-1,1)*(3.05-.95*clamp(v/30,0,1))-w)*.65;a+=w*D;ux+=(Math.sin(a)*v-ux)*.45;uz+=(Math.cos(a)*v-uz)*.45;x+=ux*D;z+=uz*D;const k=at(x,z),q=k<0?null:b.tl[k];if(!q||q.k===2||q.k===1&&q.t<t+.25){s-=40/(t+.25);break}s+=q.k?.1:q.c>1?.45:q.c?.8:1}s-=Math.hypot(x,z)*.12+Math.abs(e)*.3;for(const o of b.foes(c))if(Math.hypot(o.x-x,o.z-z)<4)s-=2;s+=(b.rnd()-.5)*b.lv.aim*5;if(s>bs){bs=s;I.dv=e;I.V=V}}}const v=c.vf||0;return{steer:I.dv,th:v<I.V?1:0,br:v>I.V+2.5?1:0,nitro:false,power:false}}};
export const BASE=33;
const flag={time:180,to:3,teams:true,
 init(b){b.sc=[0,0];b.fl=[0,1].map(t=>({t,x:0,z:-sgn(t)*BASE,by:null,away:0}))},
 home(b,f){f.x=0;f.z=-sgn(f.t)*BASE;f.by=null;f.away=0},
 drop(b,c){for(const f of b.fl)if(f.by===c){f.by=null;f.away=7;f.x=c.x;f.z=c.z;c.cd.flag=b.t+1;b.say('flag',{c,k:1})}},
 // a real hit from the other team shakes the flag loose
 hit(b,a,c,v){if(team(a)===team(c)||v<6)return;for(const q of[a,c])if(b.fl.some(f=>f.by===q)&&b.t>(q.cd.keep||0)){this.drop(b,q);(q===a?c:a).dealt+=10}},
 step(b,dt){box(b,b.A.hw,b.A.hd);for(const f of b.fl){if(f.by){const c=f.by;f.x=c.x;f.z=c.z;if(c.st!=='on'){this.drop(b,c);continue}const t=team(c);if(Math.hypot(c.x,c.z+sgn(t)*BASE)<4.6){b.sc[t]++;c.outs++;this.home(b,f);b.say('flag',{c,k:2})}continue}
   if(f.away>0&&(f.away-=dt)<=0){this.home(b,f);b.say('flag',{c:b.c[f.t],k:3});continue}for(const c of b.c){if(c.st!=='on'||c.y>2||b.t<(c.cd.flag||0)||Math.hypot(c.x-f.x,c.z-f.z)>3)continue;if(team(c)!==f.t){f.by=c;f.away=0;c.cd.keep=b.t+1;b.say('flag',{c,k:0});break}else if(f.away>0){this.home(b,f);b.say('flag',{c,k:3});break}}}
  for(const c of b.c)c.slow=b.fl.some(f=>f.by===c)?.88:1},
 guest(b){for(const f of b.fl)if(f.by){f.x=f.by.x;f.z=f.by.z}},
 done(b){return b.sc[0]>=this.to||b.sc[1]>=this.to||b.t>this.time},
 rank:b=>teamRank(b,b.sc),
 think(b,c,dt){const I=c.ai,t=team(c),mine=b.fl[t],foe=b.fl[1-t];slow(b,c,dt);const F=near(b.c.filter(q=>team(q)!==t&&q.st==='on'),c.x,c.z);if(foe.by===c)return drive(b,c,0,-sgn(t)*BASE,dt,F?.o);const mates=b.c.filter(q=>team(q)===t),def=mates.indexOf(c)%2===1;
  if(mine.by&&(def||foe.by)){const o=mine.by,d=Math.hypot(o.x-c.x,o.z-c.z),l=Math.min(1,d/28);return drive(b,c,o.x+o.vx*l,o.z+o.vz*l,dt,o,true)}if(mine.away>0&&(def||Math.hypot(mine.x-c.x,mine.z-c.z)<18))return drive(b,c,mine.x,mine.z,dt,F?.o);
  if(foe.by){/* a friend has it: keep the others off */if(F)return drive(b,c,F.o.x,F.o.z,dt,F.o,true)}if(def&&F&&Math.hypot(F.o.x,F.o.z+sgn(t)*BASE)<24)return drive(b,c,F.o.x+F.o.vx*.4,F.o.z+F.o.vz*.4,dt,F.o,true);return drive(b,c,foe.x,foe.z,dt,F?.o)},
 pack:b=>[b.sc[0],b.sc[1],...b.fl.flatMap(f=>[f.by?f.by.i:-1,f.x,f.z,Math.max(0,f.away)])],size:()=>10,
 take(b,n){b.sc=[n(),n()];for(const f of b.fl){f.by=b.c[n()]||null;f.x=n();f.z=n();f.away=n()}for(const c of b.c)c.slow=b.fl.some(f=>f.by===c)?.88:1}};
// ---- every car paints the floor it drives over; a power paints everything round it
const paint={time:75,
 init(b){const n=b.A.n;b.own=new Int8Array(n*n).fill(-1);b.cnt=b.c.map(()=>0)},
 dab(b,x,z,r,i){const A=b.A,n=A.n,f=v=>clamp(Math.floor(v/A.s+n/2),0,n-1);for(let q=f(z-r);q<=f(z+r);q++)for(let p=f(x-r);p<=f(x+r);p++)if(r<3||Math.hypot((p-(n-1)/2)*A.s-x,(q-(n-1)/2)*A.s-z)<r)b.own[q*n+p]=i},
 wave(b,c){this.dab(b,c.x,c.z,9.5,c.i)},
 run(b){for(const c of b.c)if(c.st==='on'&&!c.air)this.dab(b,c.x,c.z,1.5,c.i)},
 count(b){b.cnt.fill(0);for(const o of b.own)if(o>=0)b.cnt[o]++;b.c.forEach((c,i)=>c.outs=Math.round(100*b.cnt[i]/b.own.length))},
 step(b){box(b,b.A.hw,b.A.hd);this.run(b);if((b.tk=(b.tk||0)+1)%12===0)this.count(b)},
 guest(b){this.run(b)},done(b){return b.t>this.time},
 rank(b){this.count(b);const L=[...b.c].sort((x,y)=>b.cnt[y.i]-b.cnt[x.i]);L.forEach((c,i)=>c.lives=i?0:1);return L},
 think(b,c,dt){const I=c.ai,A=b.A,n=A.n;if(slow(b,c,dt)&&(!I.run||Math.hypot(I.run[0]-c.x,I.run[1]-c.z)<4||b.rnd()<.06)){const top=b.cnt.indexOf(Math.max(...b.cnt));let bs=-1e9;for(let k=0;k<9;k++){const x=(b.rnd()*2-1)*(A.hw-4),z=(b.rnd()*2-1)*(A.hd-4),d=Math.hypot(x-c.x,z-c.z);if(d<5||!b.ok(x,z,2))continue;let s=-Math.abs(wrap(Math.atan2(x-c.x,z-c.z)-c.yaw))*3-Math.max(0,d-22)*.2+b.rnd()*b.lv.aim*12;for(let t=1;t<=6;t++){const i=clamp(Math.floor((c.x+(x-c.x)*t/6)/A.s+n/2),0,n-1),j=clamp(Math.floor((c.z+(z-c.z)*t/6)/A.s+n/2),0,n-1),o=b.own[j*n+i];s+=o===c.i?0:o===top?3:2}if(s>bs){bs=s;I.run=[x,z]}}}const F=near(b.foes(c),c.x,c.z);return drive(b,c,...(I.run||[0,0]),dt,F?.o)},
 pack(b){const o=[];for(let i=0;i<b.own.length;i+=8){let v=0;for(let j=0;j<8&&i+j<b.own.length;j++)v+=(b.own[i+j]+1)*8**j;o.push(v)}return o},size:b=>Math.ceil(b.own.length/8),
 take(b,n){for(let i=0;i<b.own.length;i+=8){let v=n();for(let j=0;j<8&&i+j<b.own.length;j++){b.own[i+j]=Math.min(b.c.length,v%8)-1;v=Math.floor(v/8)}}this.count(b)}};
// ---- the police come one after the other and drive better and better. Boxed in or wrecked: busted
export const EACH=13,stars=b=>Math.min(5,1+Math.floor(b.t/22));
const chase={time:240,items:true,lives:1,
 init(b){for(const c of b.c){c.bust=0;if(c.cop){c.st='dead';c.lives=99;c.wait=2+(c.i-b.c.findIndex(q=>q.cop))*EACH;c.pw=0}else c.lives=1}},
 dmg(b,a,c,d){return c.cop?a&&!a.cop?d*1.5:d*.8:a?.cop?d*(.32+.05*stars(b)):d*.3},
 step(b,dt){box(b,b.A.hw,b.A.hd);const S=stars(b),P=b.c.filter(c=>!c.cop&&c.st==='on');if(S>(b.star||1))b.say('star',{c:b.c[0],k:S});b.star=S;
  for(const c of b.c){if(c.cop){c.pw=0;c.lives=99;c.slow=.84+.05*S;if(c.st==='dead'&&(c.wait-=dt)<=0){let w=null,d0=-1;for(const p of b.A.spots.concat(b.A.gates)){const d=Math.min(...P.map(q=>Math.hypot(q.x-p[0],q.z-p[1])),99);if(d>d0){d0=d;w=p}}Object.assign(c,{st:'on',hp:55,x:w[0],z:w[1],yaw:Math.atan2(-w[0],-w[1]),y:0,vx:0,vz:0,air:false,safe:0});b.say('cop',{c})}continue}
   if(c.st!=='on')continue;const n=b.c.filter(q=>q.cop&&q.st==='on'&&Math.hypot(q.x-c.x,q.z-c.z)<6.5).length;c.bust=clamp(c.bust+(n&&(c.sp||0)<5?dt*(.45+.2*n):-dt*.7),0,1);if(c.bust>=1){c.byT=0;b.down(c,'wreck')}}},
 done(b){return b.t>this.time||!b.c.some(c=>!c.cop&&c.st!=='dead')||!b.stay&&b.c.some(c=>c.me&&c.st==='dead')&&!b.c.some(c=>c.hum)},
 rank(b){for(const c of b.c)if(!c.cop&&c.st==='dead')c.lives=0;const L=[...b.c].sort((x,y)=>!!x.cop-!!y.cop||(y.goneAt??1e9)-(x.goneAt??1e9)||y.outs-x.outs);L.forEach((c,i)=>c.lives=i||c.cop?0:1);return L},
 think(b,c,dt){const I=c.ai;slow(b,c,dt);if(c.cop){const T=near(b.c.filter(q=>!q.cop&&q.st==='on'),c.x,c.z);if(!T)return drive(b,c,0,0,dt);/* some drive at the car, others to where it will be */const k=[.35,.9,.6,1.3,.2][c.i%5],l=Math.min(1.3,T.d/26)*k;return drive(b,c,clamp(T.o.x+T.o.vx*l,4-b.A.hw,b.A.hw-4),clamp(T.o.z+T.o.vz*l,4-b.A.hd,b.A.hd-4),dt,T.o,true)}
  if(!I.run||Math.hypot(I.run[0]-c.x,I.run[1]-c.z)<8||b.rnd()<.004){let bs=-1e9;for(let i=0;i<8;i++){const p=[(b.rnd()*2-1)*(b.A.hw-6),(b.rnd()*2-1)*(b.A.hd-6)];if(!b.ok(p[0],p[1],2.5))continue;let s=-Math.abs(Math.hypot(p[0]-c.x,p[1]-c.z)-30)*.4;for(const o of b.c)if(o.cop&&o.st==='on')s+=Math.min(35,Math.hypot(o.x-p[0],o.z-p[1]))*.5;if(s>bs){bs=s;I.run=p}}}return drive(b,c,...(I.run||[0,0]),dt,near(b.c.filter(q=>q.cop&&q.st==='on'),c.x,c.z)?.o)},
 pack:b=>b.c.map(c=>c.bust||0),size:b=>b.c.length,take(b,n){for(const c of b.c)c.bust=n();b.star=stars(b)}};
// ---- four lanes, everybody drives the same way, one crash and you are out
export const LANES=[-7.5,-2.5,2.5,7.5],TRAFFIC=18;
const rush={time:240,lives:1,
 init(b){for(const c of b.c){c.lives=1;c.combo=0;c.ct=0;c.pts=0;c.safe=0}b.tr=Array.from({length:TRAFFIC},(_,i)=>({x:0,z:-999,v:0,k:0}));let z=70;for(const q of b.tr){this.put(b,q,z);z+=17+b.rnd()*9}},
 // never a wall of cars: two lanes stay open, later one
 put(b,q,z){const N=b.tr.filter(o=>o!==q&&Math.abs(o.z-z)<(b.t>45?15:21)),L=[0,1,2,3].filter(l=>!b.tr.some(o=>o!==q&&o.x===LANES[l]&&Math.abs(o.z-z)<17));if(new Set(N.map(o=>o.x)).size>=(b.t>45?3:2)||!L.length)return this.put(b,q,z+16);const l=L[b.rnd()*L.length|0];q.x=LANES[l];q.z=z;q.k=b.rnd()*8|0;q.v=12+(3-l)*1.6},
 roll(b,dt){for(const q of b.tr){let v=q.v;for(const c of b.c)if(c.st!=='dead'&&Math.abs(c.x-q.x)<2.6&&c.z>q.z&&c.z-q.z<13)v=Math.min(v,Math.max(0,(c.sp||0)-1));for(const o of b.tr)if(o!==q&&o.x===q.x&&o.z>q.z&&o.z-q.z<11)v=Math.min(v,o.v);q.z+=v*dt}},
 lane(b,dt){for(const c of b.c){if(c.st!=='on')continue;c.slow=Math.min(1.95,1.5+b.t*.006);const a=wrap(c.yaw);c.yaw=clamp(Math.abs(c.steer)<.15?a*Math.exp(-4.5*dt):a*Math.exp(-1.1*dt),-.34,.34);const m=b.A.hw-1.2;if(Math.abs(c.x)>m){c.x=Math.sign(c.x)*m;c.vx*=-.25;c.vz*=1-.6*dt;c.yaw*=.9}}},
 step(b,dt){this.lane(b,dt);this.roll(b,dt);const A=b.c.filter(c=>c.st==='on');if(!A.length)return;const f=Math.max(...A.map(c=>c.z)),l=Math.min(...A.map(c=>c.z));for(const q of b.tr)if(q.z<Math.max(l,f-150)-26)this.put(b,q,Math.max(f+185,...b.tr.map(o=>o.z+(b.t>45?9:13)))+b.rnd()*8);
  for(const c of A){c.ct=Math.max(0,c.ct-dt);if(!c.ct)c.combo=0;c.pts+=Math.max(0,(c.sp||0)-8)*dt;if(f-c.z>150){c.byT=0;b.down(c,'wreck');continue}for(const q of b.tr){const len=q.k>5?5.4:4.5,dx=Math.abs(q.x-c.x),dz=q.z-c.z;if(dx<2.02&&Math.abs(dz)<len&&c.y<1.4){c.byT=0;b.down(c,'wreck');break}
     if(dz<0&&dz>-3&&q.by!==c.i&&dx<3.7&&(c.sp||0)-q.v>9){q.by=c.i;c.combo=Math.min(9,c.combo+1);c.ct=3.5;c.pts+=25*c.combo;c.nitro=Math.min(1,c.nitro+.09);b.say('near',{c,k:c.combo})}else if(dz>6&&q.by===c.i)q.by=-1}c.outs=Math.round(c.pts)}},
 guest(b,dt){this.lane(b,dt);this.roll(b,dt)},
 done(b){return b.t>(b.c.length>1?100:this.time)||!b.c.some(c=>c.st!=='dead')||!b.stay&&b.c.some(c=>c.me&&c.st==='dead')&&!b.c.some(c=>c.hum)},
 rank(b){const L=[...b.c].sort((x,y)=>y.outs-x.outs);L.forEach((c,i)=>c.lives=i?0:1);return L},
 think(b,c,dt){const I=c.ai;if(slow(b,c,dt)||I.ln==null){let bs=-1e9;LANES.forEach((x,i)=>{let free=120;for(const q of b.tr){const dz=q.z-c.z;if(q.x===x&&dz>-5&&dz<free)free=dz}const s=Math.min(90,free)-Math.abs(x-c.x)*(2.2+b.lv.see*4)+b.rnd()*b.lv.aim*40;/* a lane next to a car cannot be reached */let shut=false;for(const q of b.tr)if(Math.abs(q.z-c.z)<9&&(q.x-c.x)*(x-c.x)>0&&Math.abs(q.x-c.x)<=Math.abs(x-c.x)+1)shut=true;if(!shut&&s>bs){bs=s;I.ln=x;I.fr=free}})}
  const dx=(I.ln??c.x)-c.x;let ah=99;for(const q of b.tr)if(Math.abs(q.x-c.x)<2.6&&q.z>c.z)ah=Math.min(ah,q.z-c.z);const hold=ah<16+(c.sp||0)*.22;return{steer:clamp((dx*.09-wrap(c.yaw))*5,-1,1),th:hold?0:1,br:hold&&ah<14?1:0,nitro:ah>70&&c.nitro>.6,power:false}},
 pack:b=>[...b.c.flatMap(c=>[c.combo]),...b.tr.flatMap(q=>[q.x,q.z,q.v,q.k])],size:b=>b.c.length+TRAFFIC*4,
 take(b,n,L){for(const c of b.c)c.combo=n();for(const q of b.tr){q.x=n();q.z=n();q.v=n();q.z+=q.v*L;q.k=n()}}};
export const MODES={falls,flag,paint,chase,rush};export const teamOf=team;
