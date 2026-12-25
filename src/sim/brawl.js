// Car fights: up to six cars in a bowl with open edges. Ram the others, push them over the edge, use your car's own power.
// Everything here is plain numbers, so a whole fight can be tried out without drawing it. Angles: yaw 0 looks along +z, steer +1 is left.
import {CARS} from './car.js';import {clamp,damp,wrap} from '../core/util.js';
const PI=Math.PI,G=22,CR=1.12,OFF=1.2,rad=d=>d*PI/180;
// R: edge, flat: level middle, rise: how high the edge is, gaps: [middle, half width] in radians where there is no wall, pit: hole in the middle
export const ARENAS={
 bowl:{name:'The Bowl',tip:'Four gaps in the wall. Shove them through.',R:36,flat:19,rise:4.6,pit:0,gaps:[45,135,225,315].map(a=>[rad(a),.21])},
 edge:{name:'Open Edge',tip:'Hardly any wall. One good hit and you are gone.',land:'forest',R:33,flat:22,rise:1.7,pit:0,gaps:[0,90,180,270].map(a=>[rad(a),.52])},
 pit:{name:'The Pit',tip:'Everything rolls towards the hole in the middle.',R:38,flat:13,rise:5.6,pit:7.2,gaps:[[rad(0),.16],[rad(180),.16]]}};
// every car's own power. d: what it does, in a few words
export const POWERS={
 kestrel:{k:'ram',n:'Ram',d:'A burst forward that hits almost twice as hard'},rf180:{k:'whirl',n:'Tail whip',d:'One fast turn on the spot that throws everyone close'},
 norden:{k:'slam',n:'Slam',d:'Jump, and land with a shock wave'},ironvale:{k:'shield',n:'Iron body',d:'For a few seconds nobody can push you'},
 strada:{k:'magnet',n:'Magnet',d:'Pulls rivals in, then throws them away'},arden:{k:'shock',n:'Shock',d:'Cuts the engines of everyone near'},
 vortex:{k:'over',n:'Overdrive',d:'Three seconds of far more speed'},solenne:{k:'blast',n:'Blast',d:'A wave that pushes everyone away'}};
export const LEVEL={easy:{see:.42,aim:.5,hit:.62,pw:.35},normal:{see:.22,aim:.24,hit:.85,pw:.7},hard:{see:.12,aim:.1,hit:1,pw:1}};
export class Brawl{
 // cars: [{id,name,me}]
 constructor({arena='bowl',cars,lives=2,level='normal',rnd=Math.random}){this.A=ARENAS[arena];this.lv=LEVEL[level];this.rnd=rnd;this.t=0;this.ev=[];this.over=false;this.lives=lives;const n=cars.length,r=this.A.pit?this.A.pit+13:this.A.flat*.55+3;
  this.c=cars.map((q,i)=>{const s=CARS[q.id],a=i*2*PI/n+(this.A.gaps[0]?.[0]||0)+PI/n;return{i,id:q.id,name:q.name,me:!!q.me,s,m:s.m/1450,P:POWERS[q.id].k,top:25+clamp((s.power-300)/900,0,1)*3,acc:16+clamp((s.power/s.m-.25)/.6,0,1)*3,x:Math.sin(a)*r,z:Math.cos(a)*r,y:0,vy:0,yaw:wrap(a+PI+(this.A.pit?.95:0)),vx:0,vz:0,w:0,hp:100,lives,nitro:.6,na:0,pw:.35,loose:0,stun:0,by:null,byT:0,st:'on',kt:0,safe:2.5,ram:0,whirl:0,shield:0,mag:0,over:0,air:false,jump:0,steer:0,thr:0,brk:0,outs:0,dealt:0,ko:0,seen:[],cd:{},ai:{t:0,go:0,tg:null,s:0,th:1,b:0,n:0,p:0,back:0},stuck:0}})}
 h(x,z){const A=this.A,r=Math.hypot(x,z);if(r<=A.flat)return 0;const u=(Math.min(r,A.R)-A.flat)/(A.R-A.flat);return A.rise*u*u}
 gap(a){return this.A.gaps.some(([m,w])=>Math.abs(wrap(a-m))<w)}
 alive(){return this.c.filter(c=>c.st!=='dead')}
 foes(c){return this.c.filter(o=>o!==c&&o.st==='on')}
 say(t,o){this.ev.push({t,...o})}
 push(c,nx,nz,v,turn=0){const k=1/(c.shield>0?4:c.m);c.vx+=nx*v*k;c.vz+=nz*v*k;if(c.shield<=0){c.w+=turn;c.loose=Math.max(c.loose,Math.min(.75,Math.abs(v)*.032))}}
 // damage from a to b. Also remembers who did it, so a fall a moment later still counts for them
 hurt(a,b,d){if(b.st!=='on'||b.safe>0||d<=0)return 0;if(this.t>120)d*=2;if(a&&!a.me)d*=this.lv.hit;if(b.shield>0)d*=.3;d=Math.min(d,b.hp);b.hp-=d;b.pw=Math.min(1,b.pw+d*.004);if(a&&a!==b){b.by=a;b.byT=3.5;a.dealt+=d;a.pw=Math.min(1,a.pw+d*.008);a.nitro=Math.min(1,a.nitro+d*.006)}if(b.hp<=.01)this.down(b,'wreck');return d}
 down(c,how){if(c.st!=='on')return;c.st=how==='wreck'?'wreck':'fall';c.kt=0;c.lives--;c.hp=how==='wreck'?0:c.hp;c.ram=c.whirl=c.shield=c.mag=c.over=0;const by=c.byT>0&&c.by!==c?c.by:null;if(by){by.outs++;by.nitro=1;by.hp=Math.min(100,by.hp+18)}c.last=by;this.say('out',{c,by,how})}
 use(c){if(c.st!=='on'||c.pw<1||c.stun>0||c.air)return false;c.pw=0;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);this.say('power',{c,k:c.P});
  if(c.P==='ram'){c.ram=1.2;c.vx+=s*15;c.vz+=k*15}else if(c.P==='whirl'){c.whirl=.75;c.seen=[]}else if(c.P==='slam'){c.vy=11;c.air=true;c.jump=1;c.vx+=s*6;c.vz+=k*6}else if(c.P==='shield')c.shield=2.5;else if(c.P==='magnet')c.mag=1.9;else if(c.P==='over')c.over=3;
  else if(c.P==='shock')this.wave(c,14,0,7,1.7);else if(c.P==='blast')this.wave(c,15,25,14,0);return true}
 // a ring around c: v pushes away, d hurts, stun cuts engines
 wave(c,R,v,d,stun){for(const o of this.foes(c)){const x=o.x-c.x,z=o.z-c.z,l=Math.hypot(x,z)||1;if(l>R||o.safe>0)continue;const f=1-.55*l/R;if(v)this.push(o,x/l,z/l,v*f,(this.rnd()-.5)*7);if(stun&&o.shield<=0)o.stun=Math.max(o.stun,stun);o.by=c;o.byT=3.5;this.hurt(c,o,d*f)}this.say('wave',{c,R})}
 step(dt,inp){if(this.over)return;this.t+=dt;
  for(const c of this.c){for(const k of['loose','stun','byT','safe','ram','shield','over'])if(c[k]>0)c[k]=Math.max(0,c[k]-dt);
   if(c.st==='dead')continue;if(c.st!=='on'){this.lost(c,dt);continue}
   const q=c.me&&inp?inp:this.think(c,dt);if(q.power)this.use(c);this.drive(c,q,dt);this.edge(c)}
  for(let i=0;i<this.c.length;i++)for(let j=i+1;j<this.c.length;j++)this.touch(this.c[i],this.c[j]);
  const L=this.alive(),me=this.c.find(c=>c.me);if(L.length<=1||me?.st==='dead'||this.t>210){this.over=true;const rank=[...this.c].sort((a,b)=>(b.st!=='dead')-(a.st!=='dead')||b.lives-a.lives||(b.goneAt??1e9)-(a.goneAt??1e9)||b.hp-a.hp);this.rank=rank;this.say('over',{rank})}}
 drive(c,q,dt){const A=this.A,s=Math.sin(c.yaw),k=Math.cos(c.yaw);let vf=c.vx*s+c.vz*k,vl=c.vx*k-c.vz*s;const on=!c.air,free=c.stun<=0,hold=c.loose>0?.25:1;c.pw=Math.min(1,c.pw+dt/15);
  const ni=on&&free&&q.nitro&&c.nitro>.01;c.na=damp(c.na,ni?1:0,9,dt);c.nitro=ni?Math.max(0,c.nitro-dt/1.9):Math.min(1,c.nitro+dt*.075);
  const fast=c.over>0?1.5:c.ram>0?1.55:1,top=c.top*fast*(1+.42*c.na),th=free?q.th:0,br=free?q.br:0;c.thr=th;c.brk=br;c.steer=damp(c.steer,q.steer,12,dt);
  if(on){if(th>0&&vf<top)vf+=c.acc*(c.over>0?1.7:1)*(1+1.1*c.na)*th*(1-Math.max(0,vf)/top*.55)*dt*(c.loose>0?.5:1);if(c.ram>0)vf+=26*dt;if(br>0)vf+=vf>.5?-30*br*dt:vf>-10?-13*br*dt:0;if(vf>top)vf=damp(vf,top,1.8,dt);vf*=Math.exp(-(th?.1:.55)*dt);
   vl*=Math.exp(-(c.loose>0?1.5:6.5)*dt);const turn=q.steer*clamp(vf/7,-1,1)*(3.05-.95*clamp(vf/30,0,1));if(c.whirl>0){c.whirl-=dt;c.w=-2*PI/.75}else c.w=c.loose>0?damp(c.w,turn,2.4,dt):damp(c.w,turn,11,dt)*hold+turn*(1-hold)}
  c.yaw=wrap(c.yaw+c.w*dt);c.vx=s*vf+k*vl;c.vz=k*vf-s*vl;
  // down the slope
  const r=Math.hypot(c.x,c.z)||1e-6;if(on&&r>A.flat&&r<A.R+1){const dh=2*A.rise*(r-A.flat)/(A.R-A.flat)**2;c.vx-=c.x/r*G*dh*dt*.8;c.vz-=c.z/r*G*dh*dt*.8}
  if(A.pit&&on&&r<A.flat){const p=3.2*dt;c.vx-=c.x/r*p;c.vz-=c.z/r*p}
  c.x+=c.vx*dt;c.z+=c.vz*dt;c.sp=Math.hypot(c.vx,c.vz);c.vf=vf;c.vl=vl;
  const g=this.h(c.x,c.z);if(c.air){c.vy-=G*1.25*dt;c.y+=c.vy*dt;if(c.y<=g&&c.vy<0){c.y=g;c.air=false;c.vy=0;if(c.jump){c.jump=0;this.wave(c,13,26,24,0);this.say('land',{c})}}}else c.y=g;
  if(c.whirl>0)for(const o of this.foes(c)){const x=o.x-c.x,z=o.z-c.z,l=Math.hypot(x,z);if(l<7.4&&!c.seen.includes(o)&&o.safe<=0){c.seen.push(o);this.push(o,x/l,z/l,29,(this.rnd()-.5)*8);const d=this.hurt(c,o,24);this.say('hit',{a:c,b:o,v:20,d,x:o.x-x*.4,z:o.z-z*.4})}}
  if(c.mag>0){c.mag-=dt;for(const o of this.foes(c)){const x=c.x-o.x,z=c.z-o.z,l=Math.hypot(x,z);if(l<24&&l>3.4&&o.shield<=0&&o.safe<=0){o.vx+=x/l*34*dt;o.vz+=z/l*34*dt;o.loose=Math.max(o.loose,.1);o.by=c;o.byT=3}}if(c.mag<=0)this.wave(c,10,27,20,0)}}
 edge(c){const A=this.A,r=Math.hypot(c.x,c.z);if(A.pit&&r<A.pit-.4&&!c.air||r>A.R+.5){this.down(c,'fall');return}
  if(c.air)return;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);let hit=0;for(const e of[1,-1]){const x=c.x+s*OFF*e,z=c.z+k*OFF*e,q=Math.hypot(x,z),lim=A.R-CR-.15;if(q<=lim||this.gap(Math.atan2(x,z)))continue;const nx=x/q,nz=z/q;c.x-=nx*(q-lim);c.z-=nz*(q-lim);const vn=c.vx*nx+c.vz*nz;if(vn>0){hit=Math.max(hit,vn);c.vx-=nx*vn*1.35;c.vz-=nz*vn*1.35;/* the nose is turned along the wall, so nobody stays stuck against it */const side=Math.sign(s*nz-k*nx)||1;c.w+=side*-e*Math.min(3.2,vn*.32)}}
  if(hit>7){const d=c.byT>0&&c.loose>0?this.hurt(c.by,c,(hit-6)*1.1):0;this.say('wall',{c,v:hit,d})}
  // nose against the wall for a while: swing round
  if(c.st==='on'){const q=(c.x*s+c.z*k)/(r||1);if(r>A.R-4&&q>.35&&Math.abs(c.vf)<3)c.stuck+=1/120;else c.stuck=0;if(c.stuck>.25){c.yaw=wrap(c.yaw+(s*c.z-k*c.x>0?-1:1)*.045);c.vx-=c.x/r*.25;c.vz-=c.z/r*.25}}}
 lost(c,dt){c.kt+=dt;if(c.st==='fall'){c.vy-=G*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;c.y+=c.vy*dt;c.yaw+=c.w*dt}else{const e=Math.exp(-2.4*dt);c.vx*=e;c.vz*=e;c.w*=e;const r=Math.hypot(c.x,c.z);if(r<this.A.R-2.4&&(!this.A.pit||r>this.A.pit+2)){c.x+=c.vx*dt;c.z+=c.vz*dt}c.yaw+=c.w*dt;c.y=this.h(c.x,c.z)}
  if(c.kt<1.7)return;if(c.lives<=0){c.st='dead';c.goneAt=this.t;return}
  // back in from above, at the free spot farthest from the others
  let best=null,bd=-1;for(let i=0;i<12;i++){const a=i*PI/6,r=this.A.pit?this.A.pit+8:11,x=Math.sin(a)*r,z=Math.cos(a)*r;let d=99;for(const o of this.foes(c))d=Math.min(d,Math.hypot(o.x-x,o.z-z));if(d>bd){bd=d;best=[x,z,a]}}Object.assign(c,{st:'on',x:best[0],z:best[1],yaw:wrap(best[2]+PI/2),vx:0,vz:0,w:0,y:7,vy:0,air:true,jump:0,hp:100,safe:2,loose:0,stun:0,byT:0,by:null,nitro:Math.max(c.nitro,.6),na:0,stuck:0});c.cd={};this.say('back',{c})}
 touch(a,b){if(a.st!=='on'||b.st!=='on')return;const dx=b.x-a.x,dz=b.z-a.z;if(dx*dx+dz*dz>22||Math.abs(a.y-b.y)>1.5)return;let best=null,deep=0;const S=[a,b].map(c=>[Math.sin(c.yaw)*OFF,Math.cos(c.yaw)*OFF]);
  for(const e of[1,-1])for(const f of[1,-1]){const x=b.x+S[1][0]*f-a.x-S[0][0]*e,z=b.z+S[1][1]*f-a.z-S[0][1]*e,l=Math.hypot(x,z),p=2*CR-l;if(p>deep){deep=p;best=[l>1e-4?x/l:1,l>1e-4?z/l:0,e,f]}}if(!best)return;
  const[nx,nz,e,f]=best,ma=a.shield>0?3.2:a.m,mb=b.shield>0?3.2:b.m,T=ma+mb;a.x-=nx*deep*mb/T;a.z-=nz*deep*mb/T;b.x+=nx*deep*ma/T;b.z+=nz*deep*ma/T;
  const px=a.x+S[0][0]*e+nx*CR,pz=a.z+S[0][1]*e+nz*CR,ra=[px-a.x,pz-a.z],rb=[px-b.x,pz-b.z],va=a.vx*nx+a.vz*nz,vb=b.vx*nx+b.vz*nz,vn=va-vb+a.w*(ra[1]*nx-ra[0]*nz)-b.w*(rb[1]*nx-rb[0]*nz);if(vn<=0)return;
  const In=1.9,ca=ra[1]*nx-ra[0]*nz,cb=rb[1]*nx-rb[0]*nz,j=1.45*vn/(1/ma+1/mb+ca*ca/(In*ma)+cb*cb/(In*mb));a.vx-=nx*j/ma;a.vz-=nz*j/ma;b.vx+=nx*j/mb;b.vz+=nz*j/mb;if(a.shield<=0)a.w=clamp(a.w-ca*j/(In*ma),-9,9);if(b.shield<=0)b.w=clamp(b.w+cb*j/(In*mb),-9,9);
  const key=b.i;if(vn<4||this.t<(a.cd[key]||0))return;a.cd[key]=this.t+.3;
  // whoever drove into the other did the work: they hurt more and are thrown back less
  const A=Math.max(0,va),B=Math.max(0,-vb),sum=A+B||1,base=Math.min(22,(vn-3.5)*.82),pow=c=>c.shield>0?.75:c.ram>0?2.15:c.over>0?1.45:c.na>.4?1.2:1,sa=A/sum,sb=B/sum,extra=vn*.5;
  if(sa>.12)this.push(b,nx,nz,extra*sa*pow(a),0);if(sb>.12)this.push(a,-nx,-nz,extra*sb*pow(b),0);b.loose=b.shield>0?0:Math.max(b.loose,sa*Math.min(.8,vn*.034));a.loose=a.shield>0?0:Math.max(a.loose,sb*Math.min(.8,vn*.034));
  const side=(c,x,z)=>Math.abs(Math.cos(c.yaw)*x-Math.sin(c.yaw)*z)>.7?1.25:1,db=this.hurt(a,b,base*sa*pow(a)*side(b,nx,nz)),da=this.hurt(b,a,base*sb*pow(b)*side(a,nx,nz));this.say('hit',{a:sa>=sb?a:b,b:sa>=sb?b:a,v:vn,d:sa>=sb?db:da,x:px,z:pz})}
 // ---- computer drivers: pick somebody, line up, hit, get out, come again
 think(c,dt){const I=c.ai,A=this.A,L=this.lv;I.t-=dt;I.p=0;if(I.t<=0){I.t=L.see*(.7+this.rnd()*.6);const F=this.foes(c).filter(o=>o.safe<=0);if(!F.length){I.tg=null}else{const load=o=>this.c.filter(q=>q!==c&&q.st==='on'&&q.ai.tg===o&&!q.me).length;let b=null,bs=-1e9;for(const o of F){const d=Math.hypot(o.x-c.x,o.z-c.z),rr=Math.hypot(o.x,o.z)/A.R,s=-d*.6+(100-o.hp)*.1+rr*9-load(o)*13+(o===I.tg?5:0)-(o.shield>0?25:0);if(s>bs){bs=s;b=o}}I.tg=b}I.er=(this.rnd()-.5)*L.aim;I.go-=1}
  const o=I.tg,s=Math.sin(c.yaw),k=Math.cos(c.yaw),r=Math.hypot(c.x,c.z)||1;let tx=0,tz=0,ram=false,d=99;if(I.back>0){I.back-=dt;tx=I.bx;tz=I.bz}else if(o){d=Math.hypot(o.x-c.x,o.z-c.z);const lead=Math.min(.7,d/Math.max(12,c.sp||0));tx=o.x+o.vx*lead;tz=o.z+o.vz*lead;/* come from the inside, so the hit goes outwards */const R=Math.hypot(o.x,o.z);if(d>11&&R>9&&r>R*.8){tx*=.55;tz*=.55}ram=true;if(d<4.6&&(c.sp||0)<9){I.back=.8+this.rnd()*.6;const a=this.rnd()*6.28,q=A.pit?A.pit+9:9;I.bx=Math.sin(a)*q;I.bz=Math.cos(a)*q}}
  // the edge: look ahead and turn away from a gap or the hole
  const ah=.5,fx=c.x+c.vx*ah,fz=c.z+c.vz*ah,fr=Math.hypot(fx,fz);let safe=true;if(fr>A.R-3.4&&this.gap(Math.atan2(fx,fz))){tx=tz=0;safe=false}if(A.pit){const px=c.x+s*6,pz=c.z+k*6;if((fr<A.pit+2.6||Math.hypot(px,pz)<A.pit+1.6)&&r<A.pit+9){const t=c.x*k-c.z*s>0?1:-1;tx=c.x+c.x/r*8+k*t*7;tz=c.z+c.z/r*8-s*t*7;safe=false}else{/* do not aim through the hole */const l=Math.hypot(tx-c.x,tz-c.z)||1,u=clamp(-((c.x)*(tx-c.x)+(c.z)*(tz-c.z))/(l*l),0,1),nx=c.x+(tx-c.x)*u,nz=c.z+(tz-c.z)*u,q=Math.hypot(nx,nz);if(q<A.pit+3&&u>0&&u<1){const m=(A.pit+6)/(q||1);tx=nx*m+(q<.5?k*12:0);tz=nz*m-(q<.5?s*12:0)}}}
  let a=wrap(Math.atan2(tx-c.x,tz-c.z)-c.yaw)+(safe?I.er||0:0);const steer=clamp(a*2.4,-1,1),slow=!safe&&(c.sp||0)>12;let th=slow?.2:Math.abs(a)>1.9&&(c.sp||0)>9?.3:1,br=slow&&Math.abs(a)>.8?1:0;if(br)th=0;const nitro=ram&&safe&&Math.abs(a)<.2&&d<26&&d>5&&c.nitro>(c.na>.3?.03:.45);
  if(c.pw>=1&&safe&&o&&I.go<=0){const near=this.foes(c).filter(q=>Math.hypot(q.x-c.x,q.z-c.z)<9).length,y={ram:d<17&&Math.abs(a)<.18,whirl:d<6.6,slam:d<13&&d>4&&Math.abs(a)<.4||near>1,shield:d<8,magnet:d<17,shock:d<11,over:d>8&&Math.abs(a)<.5,blast:d<9}[c.P];if(y&&this.rnd()<L.pw){I.p=1}I.go=y?0:0;if(y&&!I.p)I.go=3}
  return{steer,th,br,nitro,power:!!I.p}}
}
