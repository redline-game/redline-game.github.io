// Stunt World: one big open park instead of a road. The ground is a plain height above every point, so nothing has a side to crash into; only the
// loops and the outer rail are solid. Rules only, no drawing (parkworld.js). It answers the same questions as a circuit (ring.js), so the car, the
// tricks, the camera and replays work here too.
import {Ring,HALF,lane} from './ring.js';import {FALL} from '../sim/car.js';import {clamp,smooth} from '../core/util.js';
const D=Math.PI/180,{hypot,abs,min,max,sin,cos,sqrt,sign,PI}=Math;
export const R0=330,RR=36,RA=50*D,EDGE=36;// floor, then a bank that bends up to 50 degrees, then the rail
export const bank=u=>{if(u<=0)return 0;const e=RR*sin(RA);return u<e?RR-sqrt(RR*RR-u*u):RR*(1-cos(RA))+(u-e)*Math.tan(RA)};
// a curved take-off: d metres after its foot, bend radius r, up to angle a; straight on from there
export const arc=(d,r,a)=>{if(d<=0)return 0;const e=r*sin(a);return d<e?r-sqrt(r*r-d*d):r*(1-cos(a))+(d-e)*Math.tan(a)};
export const SIDE=.75;// how steep the sides of a ramp are
// k: kind, x z: where, a: which way it points (degrees), w: half width of the top. Lengths in metres along the way it points
const F=(k,name,x,z,a,w,o)=>({k,name,x,z,a:a*D,w,...o,sn:sin(a*D),cs:cos(a*D)});
// two take-offs facing each other: a jump both ways. g: the gap between the lips
const pair=(name,x,z,a,w,r,deg,g,back)=>{const s=sin(a*D),c=cos(a*D),h=g/2;return[F('kick',name,x-s*h,z-c*h,a,w,{r,al:deg*D,back,g}),F('kick',name,x+s*h,z+c*h,a+180,w,{r,al:deg*D,back,g})]};
export const FEATS=[...pair('South gap',0,-108,0,9,34,29,34,1.1),...pair('North gap',0,108,0,9,34,29,34,1.1),
 ...pair('Mega gap',-128,12,0,11,62,33,62,1.2),
 F('spine','The Spine',122,-72,0,22,{r:24,al:44*D}),F('pyr','Pyramid',62,-104,0,7,{r:32,al:29*D}),F('pyr','Flat top',98,128,45,9,{r:32,al:26*D}),
 F('cone','The Volcano',0,0,0,13,{r:44,al:28*D,run:9}),F('waves','Rollers',-62,98,0,9,{n:5,l:17,h:1.5}),
 /* the outer ring: bigger and wilder */
 ...pair('Giga gap',-262,0,0,12,70,36,90,1.3),...pair('Corner gap',195,195,135,10,46,31,48,1.1),...pair('Last gap',115,-255,75,9,40,30,40,1.1),
 ...pair('Half-pipe',-186,-143,52,34,28,52,-60,1.2),F('spine','The Skyscraper',0,268,90,24,{r:34,al:50*D}),F('cone','The Crater',255,-20,0,18,{r:60,al:30*D,run:14}),
 F('waves','Dragon back',-184,184,45,11,{n:4,l:34,h:3.6}),F('pyr','The Temple',190,-190,45,14,{r:40,al:30*D})];
const prep=L=>{for(const f of L){const e=f.r?f.r*sin(f.al):0;f.e=e;f.H=f.k==='waves'?f.h:f.k==='cone'?arc(e+f.run,f.r,f.al):arc(e,f.r,f.al);f.reach=f.k==='kick'?hypot(e+f.H,f.w+f.H/SIDE):f.k==='spine'?hypot(e,f.w+f.H/SIDE):f.k==='pyr'?(f.w+e)*1.42:f.k==='cone'?f.w+e+f.run:hypot(f.n*f.l/2,f.w+f.H/SIDE)}return L};prep(FEATS);
// height of one ramp above the floor
export function lift(f,x,z){const dx=x-f.x,dz=z-f.z,e=f.reach;if(dx>e||dx<-e||dz>e||dz<-e)return 0;const d=hypot(dx,dz);if(d>=e)return 0;if(f.k==='cone'){const o=f.w+f.e+f.run-d;return d>=f.w?arc(o,f.r,f.al):f.H-5.2*(1-(d/f.w)**2)**1.4}
 const u=dx*f.sn+dz*f.cs,v=dx*f.cs-dz*f.sn;if(f.k==='pyr')return min(f.H,arc(f.w+f.e-max(abs(u),abs(v)),f.r,f.al));const side=(f.w-abs(v))*SIDE+f.H;if(side<=0)return 0;
 /* the point (x, z) of a take-off is its lip */const h=f.k==='kick'?u<=0?arc(u+f.e,f.r,f.al):max(0,f.H-u*f.back):f.k==='spine'?arc(f.e-abs(u),f.r,f.al):abs(u)<f.n*f.l/2?f.h*(1-cos(2*PI*(u/f.l+f.n/2)))/2:0;return max(0,min(h,side))}
// loops: in at (x, z), out LANE metres to the left of it
export const RL=15,LANE=21,mkLoops=L=>L.map(([x,z,a,R=15,y=0])=>({x,z,R,y,a:a*D,F:[sin(a*D),0,cos(a*D)],L:[cos(a*D),0,-sin(a*D)]}));
export const LOOPS=mkLoops([[74,72,90],[-56,-98,270],/* Loop alley: three in a row */[-75,-205,90],[-25,-226,90],[25,-247,90],/* the giant */[-70,262,270,23]]);
export const swing=t=>{const u=clamp(t/(2*PI),0,1);return LANE*u*u*(3-2*u)},swing1=t=>{const u=clamp(t/(2*PI),0,1);return LANE*6*u*(1-u)/(2*PI)};
// the steel legs that carry the loops: [x, z]. They are solid
const mkLegs=L=>L.flatMap(l=>[[1,PI/2],[-1,PI*1.5]].flatMap(([e,t])=>[-1,1].map(k=>{const a=e*(l.R+1.5),v=swing(t)+k*(HALF+.1);return[l.x+l.F[0]*a+l.L[0]*v,l.z+l.F[2]*a+l.L[2]*v,l.y]})));export const LEGS=mkLegs(LOOPS);
const mkPads=L=>L.map(([x,z,a])=>({x,z,a:a*D,sn:sin(a*D),cs:cos(a*D),w:3.4,l:6}));
export const PADS=mkPads([[0,-160,0],[0,160,180],[44,72,90],[-28,-98,270],[-128,-86,0],[-128,110,180],[122,-112,0],[122,-32,180],[0,-52,0],[0,52,180],[-262,-122,0],[-262,122,180],[-122,-205,90],[-45,262,270],[255,-100,0],[-255,125,45],[70,-267,75],[148,242,135],[242,148,315],[52,268,270],[146,-146,135],[-170,-226,90]]);
// S T U N T: one letter in the middle of each big stunt
export const LETTERS=[['S',0,9.5,-108],['T',74,2*RL-1.7,72-LANE/2],['U',-262,31,0],['N',255,23,-20],['T',0,bank(26)+1.3,R0+26]];
// ---- the second park: nine roofs and one tower in a city at night. Streets of 26 m between them; every street has a take-off each way, side by side with the landing
// x and z of the middle, half length and half width, height
const STEP=176,HS=75,LV={'-1,-1':3,'0,-1':0,'1,-1':-2,'-1,0':2,'0,0':0,'1,0':-3,'-1,1':-1,'0,1':2,'1,1':0};
export const ROOFS=[...Object.entries(LV).map(([k,y])=>{const[i,j]=k.split(',');return{x:i*STEP,z:j*STEP,a:HS,b:HS,y}}),/* the tower behind the north roof */{x:0,z:2*HS+STEP+55,a:60,b:70,y:-12}];
export const STREET=-64;
// machines on the corners of the roofs, solid: middle x, floor y, middle z, width, height, depth
export const BOXES=ROOFS.flatMap((r,k)=>[[-1,-1],[1,1],[1,-1]].slice(0,2+k%2).map(([i,j],n)=>n%2?[r.x+i*(r.a-6.5),r.y,r.z+j*(r.b-5),5.6,2.4,3.4]:[r.x+i*(r.a-7),r.y,r.z+j*(r.b-5.5),7,2.8,4.2]));
const roofIn=(L,x,z,m=0)=>L.find(r=>abs(x-r.x)<=r.a+m&&abs(z-r.z)<=r.b+m);
const cross=()=>{const L=[],O={r:50,al:17*D,back:.8,g:30},lip=HS-4.4;for(let j=-1;j<2;j++)for(let i=-1;i<1;i++){const n=i<0?'First Street':'Second Street',x=i*STEP,z=j*STEP;L.push(F('kick',n,x+lip,z+42,90,7,O),F('kick',n,x+STEP-lip,z-42,270,7,O))}
 for(let i=-1;i<2;i++)for(let j=-1;j<1;j++){const n=j<0?'Canal Street':'Market Street',x=i*STEP,z=j*STEP;L.push(F('kick',n,x-42,z+lip,0,7,O),F('kick',n,x+42,z+STEP-lip,180,7,O))}return L};
const T1=ROOFS[9],RF=prep([...cross(),F('kick','Leap of faith',34,STEP+HS-4.4,0,9,{r:50,al:17*D,back:.8,g:60}),F('kick','The way back',-34,T1.z-T1.b+9,180,9,{r:44,al:33*D,back:1.1,g:60}),
 F('pyr','The Skylight',0,-STEP,0,7,{r:26,al:24*D}),F('spine','The Vent',STEP,0,0,16,{r:30,al:23*D}),F('cone','The Water Tank',-STEP,0,0,8,{r:32,al:22*D,run:7}),F('waves','Air ducts',STEP,-STEP,0,9,{n:3,l:14,h:1.5}),F('pyr','The Glass House',STEP,STEP,45,8,{r:28,al:22*D})]);
for(const f of RF)f.y=roofIn(ROOFS,f.x,f.z).y;
const RLP=mkLoops([[0,10.5,90,15,0],[-STEP,-STEP+10.5,90,15,3],[0,STEP+10.5,90,21,2],[-STEP,STEP+10.5,270,15,-1]].map(l=>l[2]===270?[l[0],l[1]-21,270,l[3],l[4]]:l));
// ---- the third park, for Bullseye: islands that float above the clouds, two for each shot. One to fly from, with a take-off at its end, and one to land on.
// [x, y of the start, half width, half length of the start, take-off: bend radius, angle, back, then the target island: z of its middle, y, half width, half length]
export const ISLES=[[-280,0,13,60,50,17,.8,126,-4,18,28],[-200,6,12,60,44,24,1,127,6,17,26],[-120,-4,11,62,40,30,1.1,134,4,16,26],[-40,10,11,60,50,17,.8,140,-12,16,26],[40,0,10,64,46,26,1,159,4,15,24],[120,14,10,62,42,30,1.1,162,4,14,22],[200,-6,9,66,46,28,1,158,10,13,22],[280,8,9,66,40,33,1.1,212,8,14,24]];
export const sky=I=>{const roofs=[],K=[];I.forEach(([x,y,w,l,r,al,back,z,ty,tw,tl],i)=>{roofs.push({x,z:0,a:w,b:l,y});if(z!=null)roofs.push({x,z,a:tw,b:tl,y:ty});K.push(F('kick','Isle '+(i+1),x,l-r*(1-cos(al*D))/back-1.4,0,w-2.6,{r,al:al*D,back,g:60}))});prep(K);K.forEach((f,i)=>f.y=I[i][1]);return{id:'sky',name:'Sky Islands',roofs,boxes:[],FEATS:K,LOOPS:[],LEGS:[],PADS:[],LETTERS:[],start:[I[0]?.[0]||0,-40,0],size:400,giant:-1}};
// the same from any side, for the daily Bullseye (game/daily.js): x z the middle of a take-off island, a which way it points (0, 90, 180, 270), to: the target, u metres ahead
export const sky3=I=>{const roofs=[],K=[];for(const q of I){const sn=Math.round(sin(q.a*D)),cs=Math.round(cos(q.a*D)),turn=sn?1:0,u=q.l-q.r*(1-cos(q.al*D))/q.back-1.4;roofs.push({x:q.x,z:q.z,a:turn?q.l:q.w,b:turn?q.w:q.l,y:q.y});if(q.to)roofs.push({x:q.x+q.to.u*sn,z:q.z+q.to.u*cs,a:turn?q.to.l:q.to.w,b:turn?q.to.w:q.to.l,y:q.to.y});K.push(F('kick','Isle '+(K.length+1),q.x+u*sn,q.z+u*cs,q.a,q.w-2.6,{r:q.r,al:q.al*D,back:q.back,g:60,y:q.y}))}prep(K);return{id:'sky',name:'Sky Islands',roofs,boxes:[],FEATS:K,LOOPS:[],LEGS:[],PADS:[],LETTERS:[],start:[I[0].x,I[0].z,I[0].a*D],size:420,giant:-1}};
export const PARKS={
 sky:sky(ISLES),
 stunt:{id:'stunt',name:'Stunt World',R0,EDGE,FEATS,LOOPS,LEGS,PADS,LETTERS,start:[0,-184,0],size:R0+EDGE,alley:[3,5],giant:6},
 roofs:{id:'roofs',name:'Rooftops',roofs:ROOFS,FEATS:RF,LOOPS:RLP,LEGS:mkLegs(RLP),PADS:mkPads([[-42,-STEP-6,0],[42,STEP+6,180],[STEP+6,-42,270],[-STEP-6,42,90],[6,42,90],[-6,-42,270],[-42,6,0],[42,-6,180],[34,STEP+34,0],[-34,T1.z+18,180]]),
  LETTERS:[['R',-42,8.5,-STEP/2],['O',0,2*RL-1.7,0],['O',-STEP,9.5,0],['F',34,11,STEP+HS+22],['S',STEP,9,0]],start:[0,-STEP-62,0],size:STEP*2+HS,giant:3}};
export class Park{
 constructor(id='stunt'){const P=this.P=PARKS[id],{LOOPS}=P;this.d3=this.park=true;this.id=id;this.name=P.name;const n=1+LOOPS.length;this.n=n;this.T=new Float64Array(n*3);this.N=new Float64Array(n*3);this.L=new Float64Array(n*3);for(let i=0;i<n;i++)this.N[i*3+1]=1;this.K=new Float64Array(n);this.kn=new Float64Array(n);for(let i=1;i<n;i++)this.kn[i]=1/LOOPS[i-1].R;this.up=new Float64Array(n);
  this.F=[0,...LOOPS.map(()=>2)];this.feat=[];this.pads=[];this.strips=[];this.mv=[];this.ice=[];this.s0=0;this.len=1;this.grip=1;this.lp=0;this.aim=0;this.rv=false;this.o={N:[0,1,0],L:[1,0,0],T:[0,0,1],C:[0,0,0]};this.nn=[0,1,0]}
 // the roof below a point, or nothing over a street
 roof(x,z){return this.P.roofs?roofIn(this.P.roofs,x,z):null}
 height(x,z){const P=this.P;let h=0,y=0;if(P.roofs){const r=roofIn(P.roofs,x,z);if(!r)return STREET;y=r.y}else h=bank(hypot(x,z)-R0);for(const f of P.FEATS){const q=lift(f,x,z);if(q>h)h=q}return y+h}
 normal(x,z,o=this.nn){const e=.06;let a,b;if(this.P.roofs){/* at the edge of a roof the slope is that of the roof, not of the drop beside it */const h=this.height(x,z),q=(u,v)=>{const k=this.height(u,v);return abs(k-h)>1?h:k};a=(q(x-e,z)-q(x+e,z))/(2*e);b=(q(x,z-e)-q(x,z+e))/(2*e)}else{a=(this.height(x-e,z)-this.height(x+e,z))/(2*e);b=(this.height(x,z-e)-this.height(x,z+e))/(2*e)}const l=1/hypot(a,1,b);o[0]=a*l;o[1]=l;o[2]=b*l;return o}
 g(A,i){i=min(this.n-1,max(0,i))*3;return[A[i],A[i+1],A[i+2]]}
 /* friends start side by side: slot 0 to 7 */lapS(){return 0}slot(k){return k}
 at(){const[x,z]=this.P.start;return{p:[x,this.height(x,z),z],T:[0,0,1],N:[0,1,0],L:[1,0,0],i:0}}
 // where in loop k a point is. The way in and the way out touch the floor side by side, so the side tells them apart
 inLoop(k,x,y,z){const l=this.P.LOOPS[k-1];y-=l.y;const dx=x-l.x,dz=z-l.z,a=dx*l.F[0]+dz*l.F[2],v=dx*l.L[0]+dz*l.L[2];const RL=l.R;let t=Math.atan2(a,RL-y);if(abs(t)<.9){if(v>LANE/2)t+=2*PI}else if(t<0)t+=2*PI;const o=this.o,c=cos(t),s=sin(t),w=swing1(t)/RL,m=1/sqrt(1+w*w);
  for(let e=0;e<3;e++){const U=e===1?1:0;o.T[e]=(l.F[e]*c+U*s+l.L[e]*w)*m;o.N[e]=-l.F[e]*s+U*c;o.L[e]=(l.L[e]-(l.F[e]*c+U*s)*w)*m}o.h=RL-hypot(a,RL-y);o.t=(v-swing(t))*m;/* driven from the other side: forward is always the way the car goes */if(this.rv&&k===this.lp){o.t=-o.t;for(let e=0;e<3;e++){o.T[e]=-o.T[e];o.L[e]=-o.L[e]}}o.s=t*RL;o.th=t;o.i=k;o.f=2;return o}
 project(x,y,z,hint=0){if(hint>0&&hint===this.lp)return this.inLoop(hint,x,y,z);const o=this.o;this.normal(x,z,o.N);o.h=(y-this.height(x,z))*o.N[1];o.t=0;o.s=0;o.i=0;o.f=0;o.T[0]=o.T[1]=o.T[2]=o.L[0]=o.L[1]=o.L[2]=0;return o}
 ground(x,y,z,W,o){const k=this.lp||this.aim;if(k){const q=this.inLoop(k,x,y,z);if(abs(q.t)<HALF+.6&&q.th>0&&q.th<2*PI&&(this.lp||q.th<.9||q.th>5.38)){o.h=q.h;o.nx=q.N[0];o.ny=q.N[1];o.nz=q.N[2];o.mu=1.04;o.rr=.012;o.k=4;o.y=y-q.h*q.N[1];return}}
  const h=this.height(x,z),n=this.normal(x,z);o.nx=n[0];o.ny=n[1];o.nz=n[2];o.h=(y-h)*n[1];o.mu=1.04;o.rr=.012;o.k=0;o.y=h}
 // which loop the car drives into or is in
 gate(c){const p=c.p,v=c.v;if(this.lp){const q=this.inLoop(this.lp,p[0],p[1],p[2]);if(c.drop||q.th<=0||q.th>=2*PI||abs(q.h)>6){this.lp=0;this.aim=0}return}this.aim=0;if(c.drop)return;
  this.P.LOOPS.forEach((l,j)=>{if(abs(p[1]-l.y)>3.5)return;const dx=p[0]-l.x,dz=p[2]-l.z,a=dx*l.F[0]+dz*l.F[2],t=dx*l.L[0]+dz*l.L[2],s=v[0]*l.F[0]+v[2]*l.F[2],d=t>LANE/2?-1:1,u=a*d,sp=hypot(v[0],v[2]);if(abs(t-(d<0?LANE:0))>7.7||u<-14||u>5||s*d<max(1,sp*.55))return;this.aim=j+1;if(u>0&&(!c.air||p[1]-l.y<1.8)){this.lp=this.lq=j+1;this.rv=d<0}})}
 stunt(c,inp,dt,f){const m=c.s.m,X=f.F,Q=f.T,R=c.R,v=c.v,w=c.w,p=c.p;X.fill(0);Q.fill(0);this.gate(c);const q=this.project(p[0],p[1],p[2],this.lp),i=q.i*3;c.ti=q.i;c.tq=c.tq||{};c.tq.s=q.s;c.tq.t=q.t;c.tq.h=q.h;c.tq.f=q.f;c.tq.i=q.i;for(let e=0;e<3;e++){this.N[i+e]=q.N[e];this.T[i+e]=q.T[e];this.L[i+e]=q.L[e]}
  const N=q.N,ux=R[1],uy=R[4],uz=R[7],fx=R[2],fy=R[5],fz=R[8];c.stick=!c.drop&&q.f===2&&abs(q.h)<3;if(c.drop){c.drop+=dt;if(!c.air&&N[1]>.6&&uy>.5&&c.drop>.3&&!c.off)c.drop=0}c.airT=c.air?c.airT+dt:0;c.edge=0;
  /* no flight goes higher or further than the park */if(c.air&&!c.stick&&c.airT<=dt*1.5){if(v[1]>24)v[1]=24;const h=hypot(v[0],v[2]);if(h>66){v[0]*=66/h;v[2]*=66/h}}
  c.bst=max(0,(c.bst||0)-dt);if(!c.air&&!c.stick)for(const b of this.P.PADS){const dx=p[0]-b.x,dz=p[2]-b.z;if(abs(dx*b.sn+dz*b.cs)>b.l||abs(dx*b.cs-dz*b.sn)>b.w+.6||c.vf<2)continue;const a=c.vf<52?36:0;X[0]+=fx*a*m;X[1]+=fy*a*m;X[2]+=fz*a*m;if(!c.bst)c.pad=1;c.bst=.5}
  if(c.stick){if(!c.wasSt){c.wasSt=1;c.sn=0;c.so=0;c.sb=.3}}else if(c.wasSt){c.wasSt=c.wasLn=0;c.weak=null;if(!c.drop&&c.vf>14){c.sb=.34;c.ev2=['sling',0,0]}}
  /* close to the mouth of a loop and pointing at it: the road leads the car in, as long as the driver does not steer away */
  if(!c.stick&&!c.drop&&abs(inp.steer)<.6)for(const l of this.P.LOOPS){if(abs(p[1]-l.y)>4)continue;const dx=p[0]-l.x,dz=p[2]-l.z,a=dx*l.F[0]+dz*l.F[2],s=v[0]*l.F[0]+v[2]*l.F[2],d=s<0?-1:1,u=a*d,e=dx*l.L[0]+dz*l.L[2]-(d<0?LANE:0),sp=hypot(v[0],v[2]);if(u<-46||u>1||abs(e)>4||sp<12||s*d<sp*.88)continue;const g=1-abs(inp.steer)/.6,vl=v[0]*l.L[0]+v[2]*l.L[2],k=clamp((-e*.8-vl)*4,-14,14)*m*g,q=clamp(-e*.012,-.05,.05),X0=l.F[0]*d+l.L[0]*q,Z0=l.F[2]*d+l.L[2]*q,I=c.s.I[1];X[0]+=l.L[0]*k;X[2]+=l.L[2]*k;Q[1]+=I*g*clamp((fz*X0-fx*Z0)*46-w[1]*9,-30,30);break}
  if(c.sb>0){c.sb-=dt;if(c.vf<80)for(let e=0;e<3;e++)X[e]+=[fx,fy,fz][e]*34*m}
  if(c.stick){const L=q.L,T=q.T,I=c.s.I[1];for(let e=0;e<3;e++)X[e]-=N[e]*m*(c.air?16:11);const vl=v[0]*L[0]+v[1]*L[1]+v[2]*L[2],vt=v[0]*T[0]+v[1]*T[1]+v[2]*T[2],back=vt<0?-1:1,a=lane(c,q.t,vl,inp.steer*back,N[1],dt);c.al=L[0]*R[0]+L[1]*R[3]+L[2]*R[6]<0?-a:a;const e=Math.atan2((fx*L[0]+fy*L[1]+fz*L[2])*back,(fx*T[0]+fy*T[1]+fz*T[2])*back),r=w[0]*ux+w[1]*uy+w[2]*uz,k=I*clamp(-e*(abs(e)>.2?70:34)-r*8,-44,44);Q[0]+=ux*k;Q[1]+=uy*k;Q[2]+=uz*k}
  else if(c.air&&c.airT>.05&&!c.drop){/* the nose follows the flight, the wheels turn towards what is below */const sp=hypot(...v);if(sp>6){const k=1/sp,g=1-smooth(2,7,q.h),nx=N[0]*g,ny=N[1]*g+1-g,nz=N[2]*g,dx=v[0]*k,dy=v[1]*k,dz=v[2]*k,I=c.s.I[1],A=5.5,B=8,D=4.2;Q[0]+=I*((fy*dz-fz*dy)*A+(uy*nz-uz*ny)*B-w[0]*D);Q[1]+=I*((fz*dx-fx*dz)*A+(uz*nx-ux*nz)*B-w[1]*D+inp.steer*1.6);Q[2]+=I*((fx*dy-fy*dx)*A+(ux*ny-uy*nx)*B-w[2]*D);const a=inp.steer*8*m,l=1/max(.2,hypot(R[0],R[6]));X[0]+=R[0]*l*a;X[2]+=R[6]*l*a}}
  if(!c.stick){const up=ux*N[0]+uy*N[1]+uz*N[2];if(up<.82&&(!c.air||q.h<6||c.drop)){const M=c.drop?[0,1,0]:N;let gx=uy*M[2]-uz*M[1],gy=uz*M[0]-ux*M[2],gz=ux*M[1]-uy*M[0],l=hypot(gx,gy,gz);if(l<.05){gx=fx;gy=fy;gz=fz;l=1}const k=c.s.I[1]*(14+34*(.82-up))/l,wy=w[0]*ux+w[1]*uy+w[2]*uz,D=c.s.I[1]*5;Q[0]+=gx*k-(w[0]-ux*wy)*D;Q[1]+=gy*k-(w[1]-uy*wy)*D;Q[2]+=gz*k-(w[2]-uz*wy)*D}
   if(c.air||up<.7)for(const[bx,by,bz]of BODY){const rx=R[0]*bx+R[1]*by+R[2]*bz,ry=R[3]*bx+R[4]*by+R[5]*bz,rz=R[6]*bx+R[7]*by+R[8]*bz,x=p[0]+rx,z=p[2]+rz,h=p[1]+ry-this.height(x,z);if(h>0||h<-3)continue;const n=this.normal(x,z),vx=v[0]+w[1]*rz-w[2]*ry,vy=v[1]+w[2]*rx-w[0]*rz,vz=v[2]+w[0]*ry-w[1]*rx,vn=vx*n[0]+vy*n[1]+vz*n[2],J=clamp(-h*n[1]*90000-vn*7000,0,70000),g=J*.3/(hypot(vx,vy,vz)+.5),gx=n[0]*J-vx*g,gy=n[1]*J-vy*g,gz=n[2]*J-vz*g;X[0]+=gx;X[1]+=gy;X[2]+=gz;Q[0]+=ry*gz-rz*gy;Q[1]+=rz*gx-rx*gz;Q[2]+=rx*gy-ry*gx}}}
 hold(c,dt,inp){if(this.lp)Ring.prototype.hold.call(this,c,dt,inp);if(c.drop){this.lp=0;c.ti=0}}
 // solid things: the rail around the park, and the feet of the loops for everybody who is not driving into them
 solid(x,y,z){const{LOOPS,LEGS,roofs}=this.P;if(roofs){const o=this.edge(x,y,z);if(o)return o}else{const r=hypot(x,z),d=r-(R0+EDGE-.6);if(d>0)return[-x/r,-z/r,d]}for(const[a,b,h]of LEGS){if(y-h>24||y<h-1)continue;const dx=x-a,dz=z-b,q=hypot(dx,dz);if(q<.75&&q>1e-3)return[dx/q,dz/q,.75-q]}for(let j=0;j<LOOPS.length;j++){if(this.lp===j+1||this.aim===j+1)continue;const l=LOOPS[j];if(y-l.y>4||y<l.y-1)continue;const dx=x-l.x,dz=z-l.z,a=dx*l.F[0]+dz*l.F[2],t=dx*l.L[0]+dz*l.L[2];for(const e of[1,-1]){const v=t-(e<0?LANE:0),u=a*e,A=u-.6,B=8.4-u,C=HALF+.5-abs(v);if(A<=0||B<=0||C<=0)continue;const g=sign(v)||1;if(C<=A&&C<=B)return[l.L[0]*g,l.L[2]*g,C];return B<A?[l.F[0]*e,l.F[2]*e,B]:[-l.F[0]*e,-l.F[2]*e,A]}}return null}
 // roofs: a low rail keeps a driving car on its roof, a flying car clears it. From outside the house itself is solid
 edge(x,y,z){const r=roofIn(this.P.roofs,x,z);if(!r)return null;const dx=x-r.x,dz=z-r.z,u=r.a-abs(dx),v=r.b-abs(dz),d=min(u,v),X=u<v?sign(dx):0,Z=u<v?0:sign(dz);if(y<r.y-.7)return d<9?[X,Z,d]:null;for(const[a,b,c,w,h,e]of this.P.boxes||BOXES){const p=w/2-abs(x-a),q=e/2-abs(z-c);if(p>0&&q>0&&y<b+h&&y>b-1)return p<q?[sign(x-a),0,p]:[0,sign(z-c),q]}return d<.55&&y<r.y+1.15&&this.height(x,z)-r.y<.6?[-X,-Z,.55-d]:null}
 walls(c,dt){if(!this.lp)Ring.prototype.firm.call(this,c,dt);const S=c.s,R=c.R,p=c.p,v=c.v,w=c.w,[bf,bb,hw]=S.box;c.scrape=0;c.wallT=max(0,(c.wallT||0)-dt);if(this.lp)return;
  for(let i=0;i<4;i++){const a=i<2?bf:-bb,b=i%2?hw:-hw,rx=R[0]*b+R[2]*a,ry=R[3]*b+R[5]*a,rz=R[6]*b+R[8]*a,o=this.solid(p[0]+rx,p[1]+ry,p[2]+rz);if(!o)continue;const[nx,nz,d]=o,k=min(d*.6,.6);p[0]+=nx*k;p[2]+=nz*k;const tx=nz,tz=-nx;c.wallT=.25;if(i<2)c.wn=[nx,0,nz,tx,0,tz];
   const vx=v[0]+w[1]*rz-w[2]*ry,vz=v[2]+w[0]*ry-w[1]*rx,vn=vx*nx+vz*nz;if(vn>=0)continue;const rn=rz*nx-rx*nz,j=-1.2*vn/(1/S.m+rn*rn/S.I[1]),vt=vx*tx+vz*tz,rt=rz*tx-rx*tz,jt=clamp(-vt/(1/S.m+rt*rt/S.I[1]),-.16*j,.16*j);v[0]+=(nx*j+tx*jt)/S.m;v[2]+=(nz*j+tz*jt)/S.m;const q=clamp((rn*j+rt*jt)/S.I[1],-2.8,2.8);w[1]=clamp(w[1]+q,-3,3);c.scrape=max(c.scrape,abs(vt));if(-vn>c.hit)c.hit=-vn;(c.hp||(c.hp=[0,0,0]))[0]=p[0]+rx;c.hp[1]=p[1]+ry;c.hp[2]=p[2]+rz}}
 // on its wheels at a point, looking along h
 put(c,x,z,h){this.lp=this.aim=0;c.drop=0;c.stick=false;c.wasSt=0;c.weak=null;const n=this.normal(x,z,[0,1,0]),pit=Math.atan2(-(n[0]*sin(h)+n[2]*cos(h)),n[1]);c.place(x,this.height(x,z),z,h,pit);c.p[1]+=.05;c.ti=0}
 stand(c,s=0){const[x,z,h]=this.P.start;this.put(c,x+(s?(s+1>>1)*6*(s%2?1:-1):0),z,h);return this.at()}
 // a level place near x, z where a lost car can stand again
 free(x,z){const{LOOPS,roofs,start}=this.P;if(roofs){/* the nearest roof */let q=null,b=1e9;for(const o of roofs){const d=hypot(max(0,abs(x-o.x)-o.a),max(0,abs(z-o.z)-o.b));if(d<b){b=d;q=o}}x=clamp(x,q.x-q.a+14,q.x+q.a-14);z=clamp(z,q.z-q.b+14,q.z+q.b-14)}const r=roofs?0:hypot(x,z);if(r>R0-8){x*=(R0-8)/r;z*=(R0-8)/r}for(let k=0;k<60;k++){const a=k*2.4,d=k*1.6,X=x+cos(a)*d,Z=z+sin(a)*d;const y=roofs?this.roof(X,Z)?.y:0,lv=(a,b,e)=>abs(this.height(a,b)-y)<e;if(y!==undefined&&(roofs||hypot(X,Z)<R0-6)&&lv(X,Z,.05)&&lv(X+4,Z,.6)&&lv(X-4,Z,.6)&&lv(X,Z+4,.6)&&lv(X,Z-4,.6)&&!(roofs&&BOXES.some(b=>abs(X-b[0])<b[3]/2+3&&abs(Z-b[2])<b[5]/2+3))&&!LOOPS.some(l=>{const dx=X-l.x,dz=Z-l.z,A=dx*l.F[0]+dz*l.F[2],T=dx*l.L[0]+dz*l.L[2];return abs(A)<l.R-2&&T>-13&&T<LANE+13}))return[X,Z]}return[start[0],start[1]]}
}
const BODY=[[.7,.72,.5],[-.7,.72,.5],[.65,.72,-.9],[-.65,.72,-.9],[.85,-.12,2.1],[-.85,-.12,2.1],[.85,-.08,-2],[-.85,-.08,-2]];
// computer driver for tests and films: from point to point
export class ParkDriver{constructor(w,c,L){this.w=w;this.c=c;this.L=L;this.i=0}input(c){const t=this.L[this.i%this.L.length],p=c.p,d=hypot(t[0]-p[0],t[1]-p[2]);if(d<14)this.i++;const f=[c.R[2],c.R[8]],h=Math.atan2(t[0]-p[0],t[1]-p[2]);let e=h-Math.atan2(f[0],f[1]);e-=2*PI*Math.round(e/(2*PI));/* nose against a wall: back out first */this.w0=c.speed<1.5&&!c.air?(this.w0||0)+1:0;if(this.w0>250)this.rv=430;if(this.rv>0){this.rv--;this.w0=0;return{throttle:0,brake:1,steer:-Math.sign(e)||1,hb:false}}return{throttle:c.speed>(t[2]||45)?.2:1,brake:abs(e)>1&&c.speed>22?.7:0,steer:c.stick?0:clamp(e*2.2,-1,1),hb:c.air&&!c.stick&&c.airT>.12&&!c.tr&&(this.k=(this.k||0)+1)%2>0,nitro:!!t[3]}}}
