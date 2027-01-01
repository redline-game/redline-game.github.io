// Moving pieces on the circuits. Where each one is depends only on the race clock (W.mt, seconds since Go), so every lap can be learned,
// ghosts stay fair and friends in one race see the same thing. Without a clock (W.mt undefined) the pieces do nothing.
//  lift:   a steel plate across the whole road that rises into a ramp and sinks again
//  plough: a wedge on rails that slides from side to side; a car that hits it is thrown aside
//  ball:   a wrecking ball that swings across the road
//  rider:  a boost pad that slides from side to side
import {clamp,smooth} from '../core/util.js';import {FALL} from '../sim/car.js';
export const LIFT={len:23,h:2.5,hw:8.25,T:9},PLOUGH={hw:3,nose:5.2,tail:1,A:2.9,T:6.5,h:1.25},BALL={r:1.35,L:12.6,low:.45,A:.62,T:4.3},RIDER={len:20,A:4.3,T:7,v:58};
// [kind, metres from the start line, phase 0..1]
export const MOVERS={
 skyline:[['rider',2030,0]],
 lagoon:[['rider',480,0],['ball',1795,0]],
 twins:[['rider',965,.3],['rider',3190,0]],
 docks:[['plough',305,0],['plough',367,.4],['ball',1545,0],['plough',2015,.25]],
 crown:[['lift',3098,0],['ball',985,.2],['rider',675,0]],
 pier:[['plough',1652,0],['plough',1712,.4],['ball',1905,.3]],
 foundry:[['ball',2797,0],['ball',2829,.5]],
 neon:[['lift',1792,.1],['plough',2160,0],['plough',2222,.4],['rider',2770,0]],
 tide:[['lift',938,.4],['plough',1320,.2]],
 canyon:[['ball',560,0],['ball',592,.33],['ball',624,.66],['lift',3392,.2]],
 frost:[['lift',646,0],['ball',1885,0],['ball',1920,.5]],
 caldera:[['plough',1182,0],['plough',1240,.4],['ball',2435,.1]],
 cloud:[['plough',2000,0],['plough',2062,.4],['lift',5022,.5]],
 jungle:[['ball',1120,0],['ball',1155,.4],['lift',3612,0],['plough',3790,0],['plough',3855,.4],['rider',3910,.2]],
 dunes:[['plough',2680,0],['plough',2745,.4],['lift',2835,.2],['ball',2995,0],['ball',3029,.33],['ball',3063,.66],['rider',3110,0],['lift',3200,.7]],
 salt:[['lift',1762,0],['plough',2430,0],['plough',2495,.4],['ball',3075,0],['ball',3110,.5],['rider',3430,0]],
 toxic:[['lift',3345,.3],['ball',3500,0],['ball',3534,.5],['plough',1585,0]],
 moon:[['lift',3888,0],['plough',2845,0],['plough',2910,.4]],
 aurora:[['plough',3095,0],['plough',3160,.4],['lift',3240,.2],['ball',3398,0],['ball',3432,.5]],
 reef:[['plough',2553,0],['plough',2615,.4],['rider',1850,0]]};
const TAU=Math.PI*2,lip=t=>t*t*(1.55-.55*t);
// height of the lip of a lift, side place of the others, at clock time t
export const place=(m,t)=>{const T=m.T,p=(((t/T+m.ph)%1)+1)%1;if(m.k==='lift')return LIFT.h*(smooth(0,.16,p)-smooth(.62,.78,p));if(m.k==='ball')return BALL.L*Math.sin(BALL.A*Math.sin(TAU*p));return(m.k==='plough'?PLOUGH:RIDER).A*Math.sin(TAU*p)};
export const swing=(m,t)=>BALL.A*Math.sin(TAU*(t/m.T+m.ph));
const high=m=>BALL.low+BALL.r+BALL.L*(1-Math.cos(m));// middle of the ball above the road
// a player's track brings its own (W.mvi: places on the road), the built-in ones have the list above
export function setMovers(W){const D=W.mvi?.length?W.mvi:(MOVERS[W.id]||[]).map(([k,at,ph])=>[k,(W.s0+at)%W.len,ph]);W.mv=D.map(([k,s,ph])=>({k,s,ph,T:{lift:LIFT,plough:PLOUGH,ball:BALL,rider:RIDER}[k].T}));
 for(const m of W.mv)if(m.k==='lift'){const r=m.r={s0:m.s,len:LIFT.len,h:LIFT.h,t:0,hw:LIFT.hw,m},id=W.rr.push(r)-1;for(let s=m.s-2;s<=m.s+LIFT.len+2;s+=2)W.rI[Math.floor(((s%W.len)+W.len)%W.len/2)%W.n]=id;for(let q=0;q<3;q++)W.cans.push({kind:'lift',s:m.s+LIFT.len+10+q*8,t:0,h:1.9})}}
const away=(W,a,b)=>{let d=(a-b)%W.len;if(d<-W.len/2)d+=W.len;if(d>W.len/2)d-=W.len;return d};
const WEDGE=[[-PLOUGH.nose,0],[0,PLOUGH.hw],[PLOUGH.tail,PLOUGH.hw],[PLOUGH.tail,-PLOUGH.hw],[0,-PLOUGH.hw]];
// how deep a circle at (z,x) with radius r sits in the wedge, and which way out: [depth, nz, nx]
function wedge(z,x,r){let best=1e9,nz=0,nx=0,inside=true;for(let i=0;i<5;i++){const a=WEDGE[i],b=WEDGE[(i+1)%5],ez=b[0]-a[0],ex=b[1]-a[1],l2=ez*ez+ex*ex,u=clamp(((z-a[0])*ez+(x-a[1])*ex)/l2,0,1),dz=z-a[0]-ez*u,dx=x-a[1]-ex*u,d=Math.hypot(dz,dx),l=Math.sqrt(l2),oz=-ex/l,ox=ez/l,side=(z-a[0])*oz+(x-a[1])*ox;const out=side*WS>0;if(out)inside=false;if(d<best){best=d;if(d>1e-4&&out){nz=dz/d;nx=dx/d}else{nz=oz*WS;nx=ox*WS}}}
 return[inside?r+best:r-best,nz,nx]}
// a car that meets the nose head on is turned to one side, never stopped dead: in front only the slanted faces count
const FL=Math.hypot(PLOUGH.nose,PLOUGH.hw),nosed=(P,z,x,open)=>{if(P[0]>0&&z<.2&&Math.abs(x)<PLOUGH.hw+.6){const g=Math.abs(x)<.45?open:Math.sign(x);P[1]=-PLOUGH.hw/FL;P[2]=g*PLOUGH.nose/FL}return P};
const WS=(()=>{const a=WEDGE[0],b=WEDGE[1],ez=b[0]-a[0],ex=b[1]-a[1];return(.5-a[0])*-ex+(0-a[1])*ez>0?-1:1})();
const C0=[1.35,0,-1.35];
// ploughs and balls against the player's car, called every physics step
export function knock(W,c){const q=c.tq;if(!q||c.stick||c.drop)return;for(const m of W.mv){if(m.k==='lift')continue;const ds=away(W,q.s,m.s);
  if(m.k==='rider'){const x=place(m,W.mt);if(!c.air&&ds>0&&ds<RIDER.len&&Math.abs(q.t-x)<2.6&&c.vf>2){const S=c.s,a=c.vf<RIDER.v?34:c.vf<RIDER.v+14?9:0,k=a*W.mh;for(let e=0;e<3;e++)c.v[e]+=c.R[e*3+2]*k;if(!c.bst)c.pad=1;c.bst=.5}continue}
  if(ds<-9||ds>7||q.h>4.2)continue;const L=W.at(m.s),x0=place(m,W.mt),xv=(place(m,W.mt+.005)-place(m,W.mt-.005))/.01,R=c.R,rad=c.s.rad||.92,ball=m.k==='ball',hy=ball?high(swing(m,W.mt)):0;if(ball?hy-BALL.r>q.h+.75:q.h-c.s.cg>PLOUGH.h)continue;
  const fz=R[2]*L.T[0]+R[5]*L.T[1]+R[8]*L.T[2],fx=R[2]*L.L[0]+R[5]*L.L[1]+R[8]*L.L[2];let pen=0,nz=0,nx=0,cz=0;for(const a of c.s.seg||C0){const z=ds+fz*a,x=q.t+fx*a-x0;let P;if(ball){const d=Math.hypot(z,x),dy=hy-q.h,r=Math.sqrt(Math.max(0,BALL.r**2-dy*dy*.8));P=[r+rad-d,z/(d||1),x/(d||1)]}else P=nosed(wedge(z,x,rad),z,x,x0>0?-1:1);if(P[0]>pen){pen=P[0];nz=P[1];nx=P[2];cz=a}}
  if(!pen)continue;const N=[0,1,2].map(e=>L.T[e]*nz+L.L[e]*nx),k=Math.min(pen*.6,.16),v=c.v,p=c.p;for(let e=0;e<3;e++)p[e]+=N[e]*k;
  const rx=R[2]*cz-N[0]*rad,rz=R[8]*cz-N[2]*rad,vx=v[0]+c.w[1]*rz,vz=v[2]-c.w[1]*rx,vn=vx*N[0]+v[1]*N[1]+vz*N[2]-xv*nx;if(vn>=0)continue;const rn=rz*N[0]-rx*N[2],M=c.s.m,I=c.s.I[1],j=-1.15*vn/(1/M+rn*rn/I);for(let e=0;e<3;e++)v[e]+=N[e]*j/M;c.w[1]=clamp(c.w[1]+clamp(rn*j/I*.4,-1,1),-2.6,2.6);c.hit=Math.max(c.hit,Math.min(-vn,16));m.hitT=W.mt;(c.hp||(c.hp=[0,0,0]))[0]=p[0]+rx;c.hp[1]=p[1];c.hp[2]=p[2]+rz}}
// the free part of the road for a driver at s, side off, speed v: narrows [lo,hi] to pass whatever will be in the way when they get there
export function dodge(W,s,off,v,o,far=1.7){if(!W.mv?.length||W.mt===undefined)return false;let near=1e9,hit=false;for(const m of W.mv){if(m.k!=='plough'&&m.k!=='ball')continue;const d=away(W,m.s,s);if(d<-5||d>24+v*far||d>near)continue;const x=place(m,W.mt+Math.max(0,d-2)/Math.max(v,9)),w=(m.k==='ball'?BALL.r+.4:PLOUGH.hw)+1.5;if(m.k==='ball'&&Math.abs(x)>6.4)continue;near=d;const a=x+w,b=x-w,up=a<=5.4,dn=b>=-5.4;const left=up&&(!dn||(Math.abs(off-a)<Math.abs(off-b)||off>a)&&!(off<b));if(left){o.lo=a;o.hi=Math.max(a,5.4)}else{o.hi=b;o.lo=Math.min(b,-5.4)}hit=true}return hit}
// height and slope of a lift under a computer car, and its flight off the end. o keeps h and w (climb speed)
export function hop(W,o,s,v,dt){let H=0,d=0;if(W.mt!==undefined)for(const m of W.mv||[])if(m.k==='lift'){const x=away(W,s,m.s);if(x>=0&&x<=LIFT.len){const h=place(m,W.mt),u=x/LIFT.len;H=h*lip(u);d=h/LIFT.len*(3.1*u-1.65*u*u)}}
 /* on the high road */const r=o.hi;if(r){const x=away(W,s,r.s0);if(x>=0&&x<=r.len){const e=Math.min(1,x/r.up);H=r.h*e*e*(3-2*e);d=6*r.h*e*(1-e)/r.up}else if(x>r.len&&x<r.len+60)o.hi=null}
 if(!dt)return;const y=(o.mh||0)+(o.mw||0)*dt;if(H>=y-.02){o.mh=H;o.mw=H>.01?d*v:0;o.mp=Math.atan(d)}else{o.mh=y;o.mw-=FALL*clamp(1+(v-54)/38,1,3)*dt;o.mp=Math.atan2(o.mw,Math.max(v,12))*.7}if(o.mh<.005)o.mh=o.mw=o.mp=0}
export function lifted(o,p,N){if(!o.mh&&!o.mp)return;for(let e=0;e<3;e++)p.p[e]+=N[e]*o.mh;const a=-(o.mp||0)/2,s=Math.sin(a),c=Math.cos(a),[x,y,z,w]=p.q;p.q[0]=x*c+w*s;p.q[1]=y*c+z*s;p.q[2]=z*c-y*s;p.q[3]=w*c-x*s}
