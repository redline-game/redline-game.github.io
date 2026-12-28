// Car fights: up to six cars in a bowl with open edges. Ram the others, push them over the edge, use your car's own power.
// Everything here is plain numbers, so a whole fight can be tried out without drawing it. Angles: yaw 0 looks along +z, steer +1 is left.
import {CARS} from './car.js';import {clamp,damp,wrap} from '../core/util.js';
const PI=Math.PI,G=22,CR=1.12,OFF=1.2,rad=d=>d*PI/180,DR=22,DZ=31,Q4=[[1,0],[-1,0],[0,1],[0,-1],[0,0]],polar=(n,r,o=0)=>Array.from({length:n},(_,i)=>[Math.sin((i+o)*2*PI/n)*r,Math.cos((i+o)*2*PI/n)*r]);
// R: edge, flat: level middle, rise: how high the edge is, gaps: [middle, half width] in radians where there is no wall, pit: hole in the middle
export const ARENAS={
 bowl:{name:'The Bowl',sub:'Four gaps',tip:'Four gaps in the wall. Shove them through.',R:36,flat:19,rise:4.6,pit:0,gaps:[45,135,225,315].map(a=>[rad(a),.21])},
 pit:{name:'The Pit',sub:'Big hole',tip:'Everything rolls towards the hole in the middle.',R:38,flat:13,rise:5.6,pit:7.2,gaps:[[rad(0),.16],[rad(180),.16]]},
 // the ones below have their own shape: floor says where there is something to stand on (m: how far from its edge)
 ice:{name:'Thin Ice',sub:'Breaks apart',tip:'Slippery, and the ice breaks away from the outside in.',R:36,flat:999,rise:0,pit:0,gaps:[],slip:1,rings:[36,31,26,21,16],first:16,every:13,floor:(b,x,z,m)=>Math.hypot(x,z)<b.R-m-(m>0&&b.warn?5:0),spawn:polar(6,12),spots:polar(5,9,.5)},
 roof:{name:'Rooftop',sub:'Jump pads',tip:'High over the city. The blue pads throw you into the air.',R:44,flat:999,rise:0,pit:0,gaps:[],hw:34,hd:25,floor:(b,x,z,m)=>Math.abs(x)<34-m&&Math.abs(z)<25-m,
  pads:[[-14,0],[14,0]],boxes:[{x:0,z:0,w:3.1,d:3.1,h:3,k:'unit'},{x:-23,z:-13,w:1.25,d:3.05,h:2.6,k:'box',a:.5},{x:23,z:13,w:1.25,d:3.05,h:2.6,k:'box',a:.5},{x:20,z:-14,w:2.6,d:1.7,h:2.2,k:'unit'},{x:-20,z:14,w:2.6,d:1.7,h:2.2,k:'unit'},
   ...[[-24,-25],[24,-25],[-24,25],[24,25]].map(([x,z])=>({x,z:z*1.012,w:9,d:.35,h:1.1,k:'wall'})),...[[-34,-15],[34,-15],[-34,15],[34,15]].map(([x,z])=>({x:x*1.01,z,w:.35,d:6.5,h:1.1,k:'wall'}))],
  spawn:[[-26,0],[26,0],[-9,17],[9,-17],[9,17],[-9,-17]],spots:[[0,8],[0,-8],[-28,18],[28,-18],[-14,-20],[14,20]]},
 docks:{name:'Two Ships',sub:'Two bridges',tip:'Two round decks over the sea. Fight for the bridges.',R:50,flat:999,rise:0,pit:0,gaps:[],floor:(b,x,z,m)=>Math.hypot(x,Math.abs(z)-DZ)<DR-m||Math.abs(Math.abs(x)-8.5)<4.6-m&&Math.abs(z)<18,
  boxes:[...[1,-1].flatMap(e=>[-130,-92,-54,54,92,130].map(q=>{const a=rad(q);return{x:Math.sin(a)*(DR-.2),z:e*(DZ+Math.cos(a)*(DR-.2)),w:3.6,d:.4,h:1.1,k:'wall',a:e*a}})),...[1,-1].map(e=>({x:0,z:e*DZ,w:1.25,d:3.05,h:2.6,k:'box',a:.8*e}))],
  spawn:[[-11,DZ],[11,-DZ],[11,DZ],[-11,-DZ],[0,DZ+12],[0,-DZ-12]],spots:[[8.5,0],[-8.5,0],[0,DZ+9],[0,-DZ-9],[13,DZ-5],[-13,-DZ+5]]},
 steel:{name:'Steelworks',sub:'Spinning beam',tip:'A steel beam sweeps the floor, faster and faster. Do not drive into the hot pools.',R:38,flat:999,rise:0,pit:0,gaps:[],hw:29,hd:29,beam:17.5,pools:[[19,19],[-19,19],[19,-19],[-19,-19]],pr:4.6,floor:(b,x,z,m)=>!(Math.hypot(Math.abs(x)-19,Math.abs(z)-19)<4.6+m),
  posts:[{x:0,z:0,r:2}],boxes:[...[1,-1].flatMap(e=>[{x:0,z:e*29.5,w:30,d:.5,h:1.6,k:'wall'},{x:e*29.5,z:0,w:.5,d:29,h:1.6,k:'wall'}])],spawn:[[0,23],[23,0],[0,-23],[-23,0],[10,23],[-10,-23]],spots:[[0,11],[0,-11],[11,0],[-11,0],[25,25],[-25,-25]]},
 tiles:{name:'Falling Floor',sub:'Tiles drop away',tip:'Red tiles are about to fall. Keep moving, and push them into the holes.',R:46,boxes:[...[1,-1].flatMap(e=>[{x:0,z:e*30.6,w:21.5,d:.45,h:1.3,k:'wall'},{x:e*30.6,z:0,w:.45,d:21.5,h:1.3,k:'wall'}])],flat:999,rise:0,pit:0,gaps:[],n:7,s:8.6,floor:(b,x,z,m)=>{if(!m)return b.tile(x,z)<2;for(const[i,j]of Q4)if(b.tile(x+i*m,z+j*m)>0)return false;return true},
  spawn:polar(6,17),spots:[[0,0],[17.2,17.2],[-17.2,17.2],[17.2,-17.2],[-17.2,-17.2]]}};
// things that lie on the floor. Drive over one, then use it with the same button as your power
export const ITEMS={rocket:{n:'Rocket',d:'Flies after the car in front of you'},barrel:{n:'Barrel',d:'Drop it behind you. It blows up when somebody touches it'},ice:{n:'Freeze',d:'Everyone near slides about without grip'},big:{n:'Giant',d:'Twice as big and heavy for five seconds'},fire:{n:'Fire trail',d:'Leaves a burning trail behind you'},fix:{n:'Repair',d:'Gives you health back'}};
const IK=Object.keys(ITEMS);
// every car's own power. d: what it does, in a few words
export const POWERS={
 kestrel:{k:'ram',n:'Ram',d:'A burst forward that hits almost twice as hard'},rf180:{k:'whirl',n:'Tail whip',d:'One fast turn on the spot that throws everyone close'},
 norden:{k:'slam',n:'Slam',d:'Jump, and land with a shock wave'},ironvale:{k:'shield',n:'Iron body',d:'For a few seconds nobody can push you'},
 strada:{k:'magnet',n:'Magnet',d:'Pulls rivals in, then throws them away'},arden:{k:'shock',n:'Shock',d:'Cuts the engines of everyone near'},
 vortex:{k:'over',n:'Overdrive',d:'Three seconds of far more speed'},solenne:{k:'blast',n:'Blast',d:'A wave that pushes everyone away'},
 // these three share a power with an older car
 marlow:{k:'whirl',n:'Tail whip',d:'One fast turn on the spot that throws everyone close'},corvane:{k:'ram',n:'Ram',d:'A burst forward that hits almost twice as hard'},halden:{k:'over',n:'Overdrive',d:'Three seconds of far more speed'},
 brannock:{k:'ram',n:'Ram',d:'A burst forward that hits almost twice as hard'},harrow:{k:'slam',n:'Slam',d:'Jump, and land with a shock wave'},
 falkner:{k:'whirl',n:'Tail whip',d:'One fast turn on the spot that throws everyone close'},kaido:{k:'magnet',n:'Magnet',d:'Pulls rivals in, then throws them away'},ravento:{k:'over',n:'Overdrive',d:'Three seconds of far more speed'},seraph:{k:'shock',n:'Shock',d:'Cuts the engines of everyone near'},monarch:{k:'blast',n:'Blast',d:'A wave that pushes everyone away'}};
const loc=(b,x,z)=>{const s=Math.sin(b.a||0),k=Math.cos(b.a||0),X=x-b.x,Z=z-b.z;return[X*k-Z*s,X*s+Z*k]};
// how good the computer cars are, for level 0 easy, 1 normal, 2 hard, 3 expert, 4 insane and anything between: seconds to react, how far off they aim, how hard their hits are, how often they use a power in time
const LV5={see:[.38,.19,.12,.08,.05],aim:[.45,.2,.1,.05,.02],hit:[.65,.9,1.02,1.16,1.3],pw:[.4,.75,1,1,1]},NAMED=['easy','normal','hard','expert','insane'];
export const LEVEL=l=>{const x=typeof l==='number'?Math.max(-.7,l):Math.max(0,NAMED.indexOf(l)),i=Math.max(0,Math.min(3,Math.floor(x))),o={};for(const k in LV5){const L=LV5[k];o[k]=Math.max(k==='see'?.04:.01,L[i]+(L[i+1]-L[i])*(x-i))}o.pw=Math.min(1,o.pw);return o};
export class Brawl{
 // cars: [{id,name,me}]
 constructor({arena='bowl',cars,lives=2,level='normal',rnd=Math.random,rule=''}){this.rule=rule;/* Fire Trails: how much fire lies on every 2 m square, so the computer drivers see it without looking at each flame */this.hot=rule==='trail'?new Uint8Array(4096):null;this.A=ARENAS[arena];this.lv=LEVEL(level);this.rnd=rnd;this.t=0;this.ev=[];this.over=false;this.lives=lives;this.R=this.A.R;this.ring=0;this.warn=false;this.ba=0;this.shots=[];this.bar=[];this.fires=[];this.tl=this.A.n?Array.from({length:this.A.n**2},()=>({k:0,t:0})):null;this.nt=6;
  this.spots=(this.A.spots||polar(5,this.A.pit?this.A.pit+7:12,.5)).map(([x,z],i)=>({x,z,k:IK[(i*2+(rnd()*6|0))%6],t:rule?1e9:0,i}));const n=cars.length,r=this.A.pit?this.A.pit+13:this.A.flat*.55+3;
  this.c=cars.map((q,i)=>{const P=this.A.spawn?.[i%this.A.spawn.length],s=CARS[q.id],a=i*2*PI/n+(this.A.gaps[0]?.[0]||0)+PI/n;return{i,id:q.id,name:q.name,me:!!q.me,s,m:Math.max(.8,s.m/1450),/* a very light car is not thrown further than this */P:POWERS[q.id].k,top:25+clamp((s.power-300)/900,0,1)*3,acc:16+clamp((s.power/s.m-.25)/.6,0,1)*3,x:P?P[0]:Math.sin(a)*r,z:P?P[1]:Math.cos(a)*r,y:0,vy:0,yaw:P?this.face(P[0],P[1]):wrap(a+PI+(this.A.pit?.95:0)),item:null,ice:0,big:0,sc:1,fire:0,ft:0,bt:0,vx:0,vz:0,w:0,hp:100,lives,nitro:.6,na:0,pw:1,loose:0,stun:0,by:null,byT:0,st:'on',kt:0,safe:2.5,ram:0,whirl:0,shield:0,mag:0,over:0,air:false,jump:0,steer:0,thr:0,brk:0,outs:0,dealt:0,ko:0,seen:[],cd:{},ai:{t:0,go:0,tg:null,s:0,th:1,b:0,n:0,p:0,back:0},stuck:0}})}
 h(x,z){const A=this.A,r=Math.hypot(x,z);if(r<=A.flat)return 0;const u=(Math.min(r,A.R)-A.flat)/(A.R-A.flat);return A.rise*u*u}
 // which way to look from a starting place: along the middle, not straight at an obstacle
 face(x,z){if(this.A===ARENAS.docks)return wrap(Math.atan2(-x,Math.sign(z)*DZ-z)+.75);return wrap(Math.atan2(-x,-z)+(this.A.boxes||this.A.posts?.55:.2))}
 tile(x,z){const A=this.A,i=Math.floor(x/A.s+A.n/2),j=Math.floor(z/A.s+A.n/2);return i<0||j<0||i>=A.n||j>=A.n?3:this.tl[j*A.n+i].k}
 // somewhere to stand, m metres from every edge and obstacle
 ok(x,z,m=1.4){const A=this.A;if(this.hot&&this.lit(x,z))return false;if(!A.floor){const r=Math.hypot(x,z);return r<A.R-m&&r>(A.pit?A.pit+m:0)}if(!A.floor(this,x,z,m))return false;for(const b of A.boxes||[]){const[u,v]=loc(b,x,z);if(Math.abs(u)<b.w+m&&Math.abs(v)<b.d+m)return false}for(const p of A.posts||[])if(Math.hypot(x-p.x,z-p.z)<p.r+m)return false;return true}
 sq(x,z){return(clamp(x/2+32|0,0,63)<<6)+clamp(z/2+32|0,0,63)}
 lit(x,z){const h=this.hot;return h[this.sq(x,z)]>0||h[this.sq(x+1.3,z)]>0||h[this.sq(x-1.3,z)]>0||h[this.sq(x,z+1.3)]>0||h[this.sq(x,z-1.3)]>0}
 gap(a){return this.A.gaps.some(([m,w])=>Math.abs(wrap(a-m))<w)}
 alive(){return this.c.filter(c=>c.st!=='dead')}
 foes(c){return this.c.filter(o=>o!==c&&o.st==='on')}
 say(t,o){this.ev.push({t,...o})}
 push(c,nx,nz,v,turn=0){const k=1/(c.shield>0?4:c.big>0?c.m*2.4:c.m);c.vx+=nx*v*k;c.vz+=nz*v*k;if(c.shield<=0){c.w+=turn;c.loose=Math.max(c.loose,Math.min(.75,Math.abs(v)*.032))}}
 // damage from a to b. Also remembers who did it, so a fall a moment later still counts for them
 hurt(a,b,d){if(b.st!=='on'||b.safe>0||d<=0)return 0;if(this.t>120)d*=2;if(a&&!a.me&&!a.hum)d*=this.lv.hit;if(b.shield>0)d*=.3;if(this.rule)d=0;d=Math.min(d,b.hp);b.hp-=d;b.pw=Math.min(1,b.pw+d*.004);if(a&&a!==b){b.by=a;b.byT=3.5;a.dealt+=d;a.pw=Math.min(1,a.pw+d*.008);a.nitro=Math.min(1,a.nitro+d*.006)}if(b.hp<=.01)this.down(b,'wreck');return d}
 down(c,how){if(c.st!=='on')return;c.st=how==='wreck'?'wreck':'fall';c.kt=0;c.lives--;c.hp=how==='wreck'?0:c.hp;c.ram=c.whirl=c.shield=c.mag=c.over=c.ice=c.big=c.fire=0;c.item=null;const by=c.byT>0&&c.by!==c?c.by:null;if(by){by.outs++;by.nitro=1;by.hp=Math.min(100,by.hp+18)}c.last=by;this.say('out',{c,by,how})}
 use(c){if(c.st!=='on'||c.stun>0)return false;if(c.item)return this.item(c);if(c.pw<1||c.air)return false;c.pw=0;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);this.say('power',{c,k:c.P});
  if(c.P==='ram'){c.ram=1.2;c.vx+=s*15;c.vz+=k*15}else if(c.P==='whirl'){c.whirl=.75;c.seen=[]}else if(c.P==='slam'){c.vy=11;c.air=true;c.jump=1;c.vx+=s*4;c.vz+=k*4}else if(c.P==='shield')c.shield=2.5;else if(c.P==='magnet')c.mag=1.9;else if(c.P==='over')c.over=3;
  else if(c.P==='shock')this.wave(c,14,0,7,1.7);else if(c.P==='blast')this.wave(c,15,24,11,0);return true}

 item(c){const k=c.item,s=Math.sin(c.yaw),q=Math.cos(c.yaw);c.item=null;this.say('power',{c,k,item:true});
  if(k==='rocket'){let b=null,bs=1e9;for(const o of this.foes(c)){const d=Math.hypot(o.x-c.x,o.z-c.z),a=Math.abs(wrap(Math.atan2(o.x-c.x,o.z-c.z)-c.yaw)),v=d*(1+a*2.2);if(v<bs){bs=v;b=o}}this.shots.push({x:c.x+s*2.6,z:c.z+q*2.6,y:c.y+.8,a:c.yaw,t:0,by:c,tg:b})}
  else if(k==='barrel')this.bar.push({x:c.x-s*3.6,z:c.z-q*3.6,t:0,by:c});else if(k==='ice'){for(const o of this.foes(c))if(Math.hypot(o.x-c.x,o.z-c.z)<18&&o.shield<=0&&o.safe<=0){o.ice=3.2;o.by=c;o.byT=4;this.hurt(c,o,5)}this.say('wave',{c,R:18,k:'ice'})}else if(k==='big')c.big=5;else if(k==='fire')c.fire=3.2;return true}
 // something blows up at x,z
 boom(x,z,by,R,v,d){for(const o of this.c){if(o===by||o.st!=='on'||o.safe>0)continue;const X=o.x-x,Z=o.z-z,l=Math.hypot(X,Z)||1;if(l>R)continue;const f=1-.5*l/R;this.push(o,X/l,Z/l,v*f,(this.rnd()-.5)*9);o.by=by;o.byT=3.5;this.hurt(by,o,d*f)}this.say('boom',{x,z,y:this.h(x,z)})}
 // the arena itself: pickups, rockets, barrels, fire, and whatever moves or falls
 world(dt){const A=this.A;for(const p of this.spots){if(p.t>0){p.t-=dt;if(p.t<=0){p.k=IK[this.rnd()*6|0];if(!A.floor||A.floor(this,p.x,p.z,0))this.say('spot',{p});else p.t=1}continue}if(A.floor&&!A.floor(this,p.x,p.z,0)){p.t=1;continue}
   for(const c of this.c)if(c.st==='on'&&(p.k==='fix'||!c.item)&&Math.hypot(c.x-p.x,c.z-p.z)<2.7&&c.y<2){if(p.k==='fix')c.hp=Math.min(100,c.hp+40);else c.item=p.k;p.t=7+this.rnd()*4;this.say('pick',{c,k:p.k,x:p.x,z:p.z});break}}
  this.shots=this.shots.filter(o=>{o.t+=dt;const g=o.tg;if(g&&g.st==='on')o.a=wrap(o.a+clamp(wrap(Math.atan2(g.x-o.x,g.z-o.z)-o.a),-3.1*dt,3.1*dt));o.x+=Math.sin(o.a)*44*dt;o.z+=Math.cos(o.a)*44*dt;o.y=damp(o.y,this.h(o.x,o.z)+.8,9,dt);let hit=o.t>2.6;for(const c of this.c)if(c!==o.by&&c.st==='on'&&Math.hypot(c.x-o.x,c.z-o.z)<2.1*c.sc&&Math.abs(c.y-o.y)<2.2)hit=true;for(const b of A.boxes||[]){const[u,v]=loc(b,o.x,o.z);if(b.h>.9&&Math.abs(u)<b.w+.2&&Math.abs(v)<b.d+.2)hit=true}for(const p of A.posts||[])if(Math.hypot(o.x-p.x,o.z-p.z)<p.r)hit=true;if(!A.floor&&Math.hypot(o.x,o.z)>A.R-.4&&!this.gap(Math.atan2(o.x,o.z)))hit=true;if(hit)this.boom(o.x,o.z,o.by,5.5,21,25);return!hit});
  this.bar=this.bar.filter(o=>{o.t+=dt;if(o.t<.45)return true;if(A.floor?!A.floor(this,o.x,o.z,0):!this.ok(o.x,o.z,0))return false;for(const c of this.c)if(c.st==='on'&&c.y<1.5&&(c!==o.by||o.t>1.2)&&Math.hypot(c.x-o.x,c.z-o.z)<2*c.sc){this.boom(o.x,o.z,c===o.by?null:o.by,6.5,20,26);return false}return o.t<30});
  if(this.hot)this.trails(dt);else for(const f of this.fires){f.t-=dt;for(const c of this.c)if(c!==f.by&&c.st==='on'&&c.safe<=0&&c.y<1&&Math.hypot(c.x-f.x,c.z-f.z)<1.9&&this.t>c.bt){c.bt=this.t+.25;this.hurt(f.by,c,6)}}if(!this.hot)this.fires=this.fires.filter(f=>f.t>0);
  if(A.rings){const k=this.ring+1,T=A.first+A.every*this.ring;this.warn=k<A.rings.length&&this.t>T-3;if(k<A.rings.length&&this.t>T){this.ring=k;this.R=A.rings[k];this.warn=false;this.say('break',{k})}}
  if(this.tl){this.nt-=dt;if(this.nt<=0){this.nt=Math.max(.7,2-this.t*.012);const L=this.tl.map((_,i)=>i).filter(i=>!this.tl[i].k);if(L.length>this.tl.length*.76){const q=this.tl[L[this.rnd()*L.length|0]];q.k=1;q.t=2.4}}this.tl.forEach((q,i)=>{if(q.k&&(q.t-=dt)<=0){if(q.k===1){q.k=2;q.t=7;this.say('tile',{i})}else q.k=0}})}
  if(A.beam){const w=this.bw=Math.min(2,.6+this.t*.012);this.ba=wrap(this.ba+w*dt);const s=Math.sin(this.ba),k=Math.cos(this.ba);for(const c of this.c){if(c.st!=='on'||c.y>1.5||c.safe>0)continue;const al=c.x*s+c.z*k,pe=c.x*k-c.z*s;if(Math.abs(al)>A.beam+.6||Math.abs(pe)>.6+CR*c.sc+.35)continue;/* moving side of the beam: + for the far end, - for the near end */const e=Math.sign(al)||1,nx=k*e,nz=-s*e;if(this.t>(c.cd.beam||0)){c.cd.beam=this.t+.8;const v=7+w*Math.abs(al)*.8;this.push(c,nx,nz,v,(this.rnd()-.5)*6);const d=this.hurt(null,c,5+w*2.5);this.say('hit',{a:c,b:c,v,d,x:c.x,z:c.z,beam:true})}const o=Math.sign(pe)||1,dp=.6+CR*c.sc+.35-Math.abs(pe);c.x+=k*o*dp;c.z-=s*o*dp}}
  for(const[x,z]of A.pads||[])for(const c of this.c)if(c.st==='on'&&!c.air&&Math.hypot(c.x-x,c.z-z)<2.6&&this.t>(c.cd.pad||0)){c.cd.pad=this.t+1;c.vy=12.5;c.air=true;c.vx+=Math.sin(c.yaw)*5;c.vz+=Math.cos(c.yaw)*5;this.say('pad',{c})}}
 // Fire Trails: everybody burns a line behind them all the time, and whoever drives into one is out
 trails(dt){for(const c of this.c){if(c.st!=='on'||c.air||c.safe>0||(c.sp||0)<3)continue;c.ft-=dt;if(c.ft>0)continue;c.ft=.07;const f={x:c.x-Math.sin(c.yaw)*2.3,z:c.z-Math.cos(c.yaw)*2.3,t:3.4,by:c,c:c.i};this.fires.push(f);this.hot[f.q=this.sq(f.x,f.z)]++}
  for(const f of this.fires){f.t-=dt;if(f.t<=0){this.hot[f.q]--;continue}for(const c of this.c)if(c.st==='on'&&c.safe<=0&&c.shield<=0&&c.y<1&&(c!==f.by||f.t<2.7)&&Math.abs(c.x-f.x)<1.5&&Math.abs(c.z-f.z)<1.5){if(f.by!==c){c.by=f.by;c.byT=1}else c.byT=0;this.down(c,'wreck')}}
  this.fires=this.fires.filter(f=>f.t>0)}
 // a ring around c: v pushes away, d hurts, stun cuts engines
 wave(c,R,v,d,stun){for(const o of this.foes(c)){const x=o.x-c.x,z=o.z-c.z,l=Math.hypot(x,z)||1;if(l>R||o.safe>0)continue;const f=1-.55*l/R;if(v)this.push(o,x/l,z/l,v*f,(this.rnd()-.5)*7);if(stun&&o.shield<=0)o.stun=Math.max(o.stun,stun);o.by=c;o.byT=3.5;this.hurt(c,o,d*f)}this.say('wave',{c,R})}
 step(dt,inp){if(this.over)return;this.t+=dt;
  for(const c of this.c){for(const k of['loose','stun','byT','safe','ram','shield','over','ice','big','fire'])if(c[k]>0)c[k]=Math.max(0,c[k]-dt);
   c.sc=damp(c.sc,c.big>0?1.6:1,7,dt);if(c.st==='dead')continue;if(c.st!=='on'){this.lost(c,dt);continue}
   const q=c.me&&inp?inp:c.hum?c.q:this.think(c,dt);/* hum: a friend drives it */if(q.power){this.use(c);if(c.hum)q.power=false}this.drive(c,q,dt);this.edge(c)}
  for(let i=0;i<this.c.length;i++)for(let j=i+1;j<this.c.length;j++)this.touch(this.c[i],this.c[j]);
  this.world(dt);
  const L=this.alive();if(this.done(L)){this.over=true;const rank=[...this.c].sort((a,b)=>(b.st!=='dead')-(a.st!=='dead')||b.lives-a.lives||(b.goneAt??1e9)-(a.goneAt??1e9)||b.hp-a.hp);this.rank=rank;this.say('over',{rank})}}
 done(L){return L.length<=1||this.c.find(c=>c.me)?.st==='dead'||this.t>210}
 drive(c,q,dt){const A=this.A,s=Math.sin(c.yaw),k=Math.cos(c.yaw);let vf=c.vx*s+c.vz*k,vl=c.vx*k-c.vz*s;const on=!c.air,free=c.stun<=0,hold=c.loose>0?.25:1;c.pw=Math.min(1,c.pw+dt/9);const gr=c.ice>0?.12:A.slip?.34:1;
  const ni=on&&free&&q.nitro&&c.nitro>.01;c.na=damp(c.na,ni?1:0,9,dt);c.nitro=ni?Math.max(0,c.nitro-dt/1.9):Math.min(1,c.nitro+dt*.075);
  const fast=c.over>0?1.5:c.ram>0?1.55:1,top=c.top*fast*(1+.42*c.na),th=free?q.th:0,br=free?q.br:0;c.thr=th;c.brk=br;c.steer=damp(c.steer,q.steer,12,dt);
  if(on){if(th>0&&vf<top)vf+=(gr<1?.75:1)*c.acc*(c.over>0?1.7:1)*(1+1.1*c.na)*th*(1-Math.max(0,vf)/top*.55)*dt*(c.loose>0?.5:1);if(c.ram>0)vf+=26*dt;if(br>0)vf+=vf>.5?-30*br*dt:vf>-10?-13*br*dt:0;if(vf>top)vf=damp(vf,top,1.8,dt);vf*=Math.exp(-(th?.1:.55)*dt);
   vl*=Math.exp(-(c.loose>0?1.5:6.5)*gr*dt);if(c.fire>0){c.ft-=dt;if(c.ft<=0&&this.fires.length<70){c.ft=.085;this.fires.push({x:c.x-s*2.2,z:c.z-k*2.2,t:3.4,by:c})}}const turn=q.steer*clamp(vf/7,-1,1)*(3.05-.95*clamp(vf/30,0,1));if(c.whirl>0){c.whirl-=dt;c.w=-2*PI/.75}else c.w=c.loose>0?damp(c.w,turn,2.4,dt):damp(c.w,turn,11,dt)*hold+turn*(1-hold)}
  c.yaw=wrap(c.yaw+c.w*dt);c.vx=s*vf+k*vl;c.vz=k*vf-s*vl;
  // down the slope
  const r=Math.hypot(c.x,c.z)||1e-6;if(on&&r>A.flat&&r<A.R+1){const dh=2*A.rise*(r-A.flat)/(A.R-A.flat)**2;c.vx-=c.x/r*G*dh*dt*.8;c.vz-=c.z/r*G*dh*dt*.8}
  if(A.pit&&on&&r<A.flat){const p=3.2*dt;c.vx-=c.x/r*p;c.vz-=c.z/r*p}
  c.x+=c.vx*dt;c.z+=c.vz*dt;c.sp=Math.hypot(c.vx,c.vz);c.vf=vf;c.vl=vl;
  const g=this.h(c.x,c.z);if(c.air){c.vy-=G*1.25*dt;c.y+=c.vy*dt;if(c.y<=g&&c.vy<0){c.y=g;c.air=false;c.vy=0;if(c.jump){c.jump=0;this.wave(c,15,30,28,0);this.say('land',{c})}}}else c.y=g;
  if(c.whirl>0)for(const o of this.foes(c)){const x=o.x-c.x,z=o.z-c.z,l=Math.hypot(x,z);if(l<7.4&&!c.seen.includes(o)&&o.safe<=0){c.seen.push(o);this.push(o,x/l,z/l,25,(this.rnd()-.5)*8);const d=this.hurt(c,o,18);this.say('hit',{a:c,b:o,v:20,d,x:o.x-x*.4,z:o.z-z*.4})}}
  if(c.mag>0){c.mag-=dt;for(const o of this.foes(c)){const x=c.x-o.x,z=c.z-o.z,l=Math.hypot(x,z);if(l<24&&l>3.4&&o.shield<=0&&o.safe<=0){o.vx+=x/l*34*dt;o.vz+=z/l*34*dt;o.loose=Math.max(o.loose,.1);o.by=c;o.byT=3}}if(c.mag<=0)this.wave(c,11,31,27,0)}}
 edge(c){const A=this.A,r=Math.hypot(c.x,c.z);if(A.floor){this.solid(c);return}if(A.pit&&r<A.pit-.4&&!c.air||r>A.R+.5){this.down(c,'fall');return}
  if(c.air)return;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);let hit=0;for(const e of[1,-1]){const x=c.x+s*OFF*e,z=c.z+k*OFF*e,q=Math.hypot(x,z),lim=A.R-CR-.15;if(q<=lim||this.gap(Math.atan2(x,z)))continue;const nx=x/q,nz=z/q;c.x-=nx*(q-lim);c.z-=nz*(q-lim);const vn=c.vx*nx+c.vz*nz;if(vn>0){hit=Math.max(hit,vn);c.vx-=nx*vn*1.35;c.vz-=nz*vn*1.35;/* the nose is turned along the wall, so nobody stays stuck against it */const side=Math.sign(s*nz-k*nx)||1;c.w+=side*-e*Math.min(3.2,vn*.32)}}
  if(hit>7){const d=c.byT>0&&c.loose>0?this.hurt(c.by,c,(hit-6)*1.1):0;this.say('wall',{c,v:hit,d})}
  // nose against the wall for a while: swing round
  if(c.st==='on'){const q=(c.x*s+c.z*k)/(r||1);if(r>A.R-4&&q>.35&&Math.abs(c.vf)<3)c.stuck+=1/120;else c.stuck=0;if(c.stuck>.25){c.yaw=wrap(c.yaw+(s*c.z-k*c.x>0?-1:1)*.045);c.vx-=c.x/r*.25;c.vz-=c.z/r*.25}}}
 // obstacles and edges of the arenas with their own shape
 solid(c){const A=this.A;if(!c.air&&!A.floor(this,c.x,c.z,0)){this.down(c,'fall');return}const s=Math.sin(c.yaw),k=Math.cos(c.yaw),R=CR*c.sc;let hit=0,nose=false;const out=(nx,nz,dp,e)=>{c.x+=nx*dp;c.z+=nz*dp;const vn=-(c.vx*nx+c.vz*nz);if(vn>0){hit=Math.max(hit,vn);c.vx+=nx*vn*1.35;c.vz+=nz*vn*1.35;const sd=Math.sign(k*nx-s*nz)||1;c.w+=sd*e*Math.min(3.2,vn*.32)}if(e>0&&s*nx+k*nz<-.35)nose=[nx,nz]};
  for(const e of[1,-1]){for(const b of A.boxes||[]){if(c.y>b.h)continue;const x=c.x+s*OFF*c.sc*e,z=c.z+k*OFF*c.sc*e,[u,v]=loc(b,x,z);if(Math.abs(u)>b.w+R||Math.abs(v)>b.d+R)continue;const S=Math.sin(b.a||0),K=Math.cos(b.a||0);let nu,nv,dp;const cu=clamp(u,-b.w,b.w),cv=clamp(v,-b.d,b.d),l=Math.hypot(u-cu,v-cv);if(l>1e-4){if(l>=R)continue;nu=(u-cu)/l;nv=(v-cv)/l;dp=R-l}else if(b.w-Math.abs(u)<b.d-Math.abs(v)){nu=Math.sign(u)||1;nv=0;dp=R+b.w-Math.abs(u)}else{nu=0;nv=Math.sign(v)||1;dp=R+b.d-Math.abs(v)}out(nu*K+nv*S,-nu*S+nv*K,dp,e)}
   for(const p of A.posts||[]){const x=c.x+s*OFF*e-p.x,z=c.z+k*OFF*e-p.z,l=Math.hypot(x,z)||1;if(l<p.r+R)out(x/l,z/l,p.r+R-l,e)}}
  if(hit>7){const d=c.byT>0&&c.loose>0?this.hurt(c.by,c,(hit-6)*1.1):0;this.say('wall',{c,v:hit,d})}
  if(c.st!=='on')return;if(nose&&Math.abs(c.vf)<3)c.stuck+=1/120;else c.stuck=Math.max(0,c.stuck-1/60);if(c.stuck>.25&&nose){c.yaw=wrap(c.yaw+(k*nose[0]-s*nose[1]>0?1:-1)*.045);c.vx+=nose[0]*.25;c.vz+=nose[1]*.25}}
 lost(c,dt){c.kt+=dt;if(c.st==='fall'){c.vy-=G*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;c.y+=c.vy*dt;c.yaw+=c.w*dt}else{const e=Math.exp(-2.4*dt);c.vx*=e;c.vz*=e;c.w*=e;if(this.ok(c.x+c.vx*dt,c.z+c.vz*dt,2)){c.x+=c.vx*dt;c.z+=c.vz*dt}c.yaw+=c.w*dt;c.y=this.h(c.x,c.z)}
  if(c.kt<1.7)return;if(c.lives<=0){c.st='dead';c.goneAt=this.t;return}
  // back in from above, at the free spot farthest from the others
  let best=null,bd=-1;const A=this.A,P=A.floor?A.spawn.concat(A.n?this.tl.flatMap((q,i)=>q.k?[]:[[(i%A.n-(A.n-1)/2)*A.s,(Math.floor(i/A.n)-(A.n-1)/2)*A.s]]):[]).filter(p=>this.ok(p[0],p[1],2)):polar(12,A.pit?A.pit+8:11);for(const[x,z]of P.length?P:[[0,A.posts?8:0]]){let d=99;const a=Math.atan2(x,z);for(const o of this.foes(c))d=Math.min(d,Math.hypot(o.x-x,o.z-z));if(d>bd){bd=d;best=[x,z,a]}}Object.assign(c,{st:'on',x:best[0],z:best[1],yaw:A.floor?this.face(best[0],best[1]):wrap(best[2]+PI/2),pw:Math.max(c.pw,.6),vx:0,vz:0,w:0,y:7,vy:0,air:true,jump:0,hp:100,safe:2,loose:0,stun:0,byT:0,by:null,nitro:Math.max(c.nitro,.6),na:0,stuck:0});c.cd={};this.say('back',{c})}
 touch(a,b){if(a.st!=='on'||b.st!=='on')return;const dx=b.x-a.x,dz=b.z-a.z;const RR=CR*(a.sc+b.sc);if(dx*dx+dz*dz>22*Math.max(a.sc,b.sc)**2||Math.abs(a.y-b.y)>1.5)return;let best=null,deep=0;const S=[a,b].map(c=>[Math.sin(c.yaw)*OFF*c.sc,Math.cos(c.yaw)*OFF*c.sc]);
  for(const e of[1,-1])for(const f of[1,-1]){const x=b.x+S[1][0]*f-a.x-S[0][0]*e,z=b.z+S[1][1]*f-a.z-S[0][1]*e,l=Math.hypot(x,z),p=RR-l;if(p>deep){deep=p;best=[l>1e-4?x/l:1,l>1e-4?z/l:0,e,f]}}if(!best)return;
  const[nx,nz,e,f]=best,ma=a.shield>0?3.2:a.big>0?a.m*2.4:a.m,mb=b.shield>0?3.2:b.big>0?b.m*2.4:b.m,T=ma+mb;a.x-=nx*deep*mb/T;a.z-=nz*deep*mb/T;b.x+=nx*deep*ma/T;b.z+=nz*deep*ma/T;
  const px=a.x+S[0][0]*e+nx*CR*a.sc,pz=a.z+S[0][1]*e+nz*CR*a.sc,ra=[px-a.x,pz-a.z],rb=[px-b.x,pz-b.z],va=a.vx*nx+a.vz*nz,vb=b.vx*nx+b.vz*nz,vn=va-vb+a.w*(ra[1]*nx-ra[0]*nz)-b.w*(rb[1]*nx-rb[0]*nz);if(vn<=0)return;
  const In=1.9,ca=ra[1]*nx-ra[0]*nz,cb=rb[1]*nx-rb[0]*nz,j=1.45*vn/(1/ma+1/mb+ca*ca/(In*ma)+cb*cb/(In*mb));a.vx-=nx*j/ma;a.vz-=nz*j/ma;b.vx+=nx*j/mb;b.vz+=nz*j/mb;if(a.shield<=0)a.w=clamp(a.w-ca*j/(In*ma),-9,9);if(b.shield<=0)b.w=clamp(b.w+cb*j/(In*mb),-9,9);
  const key=b.i;if(vn<4||this.t<(a.cd[key]||0))return;a.cd[key]=this.t+.3;
  // whoever drove into the other did the work: they hurt more and are thrown back less
  const A=Math.max(0,va),B=Math.max(0,-vb),sum=A+B||1,base=Math.min(22,(vn-3.5)*.82),pow=c=>c.shield>0?.75:c.ram>0?2.15:c.big>0?1.6:c.over>0?1.7:c.na>.4?1.2:1,sa=A/sum,sb=B/sum,extra=vn*.5;
  if(sa>.12)this.push(b,nx,nz,extra*sa*pow(a),0);if(sb>.12)this.push(a,-nx,-nz,extra*sb*pow(b),0);b.loose=b.shield>0?0:Math.max(b.loose,sa*Math.min(.8,vn*.034));a.loose=a.shield>0?0:Math.max(a.loose,sb*Math.min(.8,vn*.034));
  const side=(c,x,z)=>Math.abs(Math.cos(c.yaw)*x-Math.sin(c.yaw)*z)>.7?1.25:1,db=this.hurt(a,b,base*sa*pow(a)*side(b,nx,nz)),da=this.hurt(b,a,base*sb*pow(b)*side(a,nx,nz));this.say('hit',{a:sa>=sb?a:b,b:sa>=sb?b:a,v:vn,d:sa>=sb?db:da,x:px,z:pz})}
 // ---- computer drivers: pick somebody, line up, hit, get out, come again
 think(c,dt){const I=c.ai,A=this.A,L=this.lv;I.t-=dt;I.p=0;if(I.t<=0){I.t=L.see*(.7+this.rnd()*.6);const F=this.foes(c).filter(o=>o.safe<=0);if(!F.length){I.tg=null}else{const load=o=>this.c.filter(q=>q!==c&&q.st==='on'&&q.ai.tg===o&&!q.me&&!q.hum).length;let b=null,bs=-1e9;for(const o of F){const d=Math.hypot(o.x-c.x,o.z-c.z),rr=Math.hypot(o.x,o.z)/A.R,s=-d*.6+(100-o.hp)*.1+rr*9-load(o)*13+(o===I.tg?5:0)-(o.shield>0?25:0);if(s>bs){bs=s;b=o}}I.tg=b}I.sp=null;if(!c.item){let bd=17;for(const p of this.spots){const d=Math.hypot(p.x-c.x,p.z-c.z);if(p.t<=0&&d<bd&&(p.k!=='fix'||c.hp<70)){bd=d;I.sp=p}}if(I.sp&&this.rnd()>.55+L.pw*.3)I.sp=null}I.er=(this.rnd()-.5)*L.aim;I.go-=1}
  const o=I.tg,s=Math.sin(c.yaw),k=Math.cos(c.yaw),r=Math.hypot(c.x,c.z)||1;let tx=0,tz=0,ram=false,d=99;if(I.back>0){I.back-=dt;tx=I.bx;tz=I.bz}else if(o){d=Math.hypot(o.x-c.x,o.z-c.z);const lead=Math.min(.7,d/Math.max(12,c.sp||0));tx=o.x+o.vx*lead;tz=o.z+o.vz*lead;/* come from the inside, so the hit goes outwards */const R=Math.hypot(o.x,o.z);if(d>11&&R>9&&r>R*.8){tx*=.55;tz*=.55}ram=true;if(d<4.6&&(c.sp||0)<9){I.back=.8+this.rnd()*.6;const a=this.rnd()*6.28,q=A.pit?A.pit+9:9;I.bx=Math.sin(a)*q;I.bz=Math.cos(a)*q;if(A.floor){const p=A.spawn[this.rnd()*A.spawn.length|0];I.bx=p[0];I.bz=p[1]}}if(I.sp&&I.back<=0&&I.sp.t<=0){tx=I.sp.x;tz=I.sp.z;ram=false}}
  if(A.floor)return this.nav(c,tx,tz,ram,d,o,dt);
  // the edge: look ahead and turn away from a gap or the hole
  const ah=.5,fx=c.x+c.vx*ah,fz=c.z+c.vz*ah,fr=Math.hypot(fx,fz);let safe=true;if(fr>A.R-3.4&&this.gap(Math.atan2(fx,fz))){tx=tz=0;safe=false}if(A.pit){const px=c.x+s*6,pz=c.z+k*6;if((fr<A.pit+2.6||Math.hypot(px,pz)<A.pit+1.6)&&r<A.pit+9){const t=c.x*k-c.z*s>0?1:-1;tx=c.x+c.x/r*8+k*t*7;tz=c.z+c.z/r*8-s*t*7;safe=false}else{/* do not aim through the hole */const l=Math.hypot(tx-c.x,tz-c.z)||1,u=clamp(-((c.x)*(tx-c.x)+(c.z)*(tz-c.z))/(l*l),0,1),nx=c.x+(tx-c.x)*u,nz=c.z+(tz-c.z)*u,q=Math.hypot(nx,nz);if(q<A.pit+3&&u>0&&u<1){const m=(A.pit+6)/(q||1);tx=nx*m+(q<.5?k*12:0);tz=nz*m-(q<.5?s*12:0)}}}
  let a=wrap(Math.atan2(tx-c.x,tz-c.z)-c.yaw)+(safe?I.er||0:0);const steer=clamp(a*2.4,-1,1),slow=!safe&&(c.sp||0)>12;let th=slow?.2:Math.abs(a)>1.9&&(c.sp||0)>9?.3:1,br=slow&&Math.abs(a)>.8?1:0;if(br)th=0;const nitro=ram&&safe&&Math.abs(a)<.2&&d<26&&d>5&&c.nitro>(c.na>.3?.03:.45);
  this.pow(c,o,a,d,safe);
  return{steer,th,br,nitro,power:!!I.p}}
 // use the power, or what was picked up, when it would do something
 pow(c,o,a,d,safe){const I=c.ai,L=this.lv;if(!safe||!o||I.go>0)return;if(c.item){const y={rocket:d<34&&Math.abs(a)<.6,barrel:d<11&&Math.abs(a)>1.6||d<5,ice:d<13,big:d<16,fire:d<13}[c.item];if(y&&this.rnd()<L.pw)I.p=1;if(y&&!I.p)I.go=3;return}
  if(c.pw>=1){const near=this.foes(c).filter(q=>Math.hypot(q.x-c.x,q.z-c.z)<9).length,y={ram:d<17&&Math.abs(a)<.18,whirl:d<6.6,slam:d<13&&d>4&&Math.abs(a)<.4||near>1,shield:d<8,magnet:d<17,shock:d<11,over:d>8&&Math.abs(a)<.5,blast:d<9}[c.P];if(y&&this.rnd()<L.pw){I.p=1}I.go=y?0:0;if(y&&!I.p)I.go=3}}
 // finding the way round holes and obstacles: try the straight line first, then more and more to the side
 nav(c,tx,tz,ram,d,o,dt){const I=c.ai,A=this.A,sp=c.sp||0;if(A===ARENAS.docks&&c.z*tz<0&&Math.abs(c.z)>12){/* over the nearer bridge */const x=Math.abs(tx+c.x)<1?8.5:Math.sign(tx+c.x)*8.5;tx=x;tz=Math.sign(c.z)*(Math.abs(c.x-x)<2.4?-4:13)}
  const L=this.hot?20:Math.min(15,Math.max(3,Math.hypot(tx-c.x,tz-c.z))),a0=Math.atan2(tx-c.x,tz-c.z);const run=a=>{const s=Math.sin(a),k=Math.cos(a);for(let q=2;q<=L;q+=1.6)if(!this.ok(c.x+s*q,c.z+k*q,1.5))return q;return 99};
  let ba=a0,bs=-1;for(const e of[0,.32,-.32,.65,-.65,1,-1,1.45,-1.45,2,-2,2.7,-2.7]){const q=run(a0+e);if(q>bs+.01){bs=q;ba=a0+e}if(q>90)break}
  /* where the car will be in a moment: brake if that is over an edge */const ah=A.slip||c.ice>0?.95:.38+sp*.014,vx=c.x+c.vx*ah,vz=c.z+c.vz*ah;let safe=!(bs<99&&bs<sp*.5)&&A.floor(this,vx,vz,1.4)&&A.floor(this,c.x+c.vx*ah*.5,c.z+c.vz*ah*.5,.9);if(!A.floor(this,c.x,c.z,.6)){safe=false;ba=Math.atan2(-c.x,-(c.z-(A===ARENAS.docks?Math.sign(c.z)*DZ:0)));if(A.pools){const p=A.pools.reduce((m,q)=>Math.hypot(q[0]-c.x,q[1]-c.z)<Math.hypot(m[0]-c.x,m[1]-c.z)?q:m);ba=Math.atan2(c.x-p[0],c.z-p[1])}}
  if(A.beam&&ram===false&&0)safe=true;const a=wrap(ba-c.yaw)+(safe&&bs>90?I.er||0:0),steer=clamp(a*2.4,-1,1),slow=!safe&&sp>9;let th=slow?0:Math.abs(a)>1.7&&sp>8?.3:1,br=slow&&(c.vf||0)>4?1:0;/* among the trails nobody drives flat out: there has to be room to turn */if(this.hot&&sp>(bs>90?19:13)){th=0;br=bs<sp*.7?1:0}
  /* nose against something: back out */if(Math.abs(c.vf||0)<1.6&&th>.5&&c.loose<=0)I.st=(I.st||0)+dt;else I.st=Math.max(0,(I.st||0)-dt);if(I.st>.7){I.st=0;I.rv=.8}if(I.rv>0){I.rv-=dt;return{steer:-steer,th:0,br:1,nitro:false,power:false}}
  const nitro=!this.hot&&ram&&safe&&bs>90&&Math.abs(a)<.2&&d<24&&d>5&&c.nitro>(c.na>.3?.03:.45);this.pow(c,o,o?wrap(Math.atan2(o.x-c.x,o.z-c.z)-c.yaw):9,d,safe);return{steer,th,br,nitro,power:!!I.p}}
}
