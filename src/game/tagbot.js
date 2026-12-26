// Computer drivers for Tag. They keep to the road's recorded line, choose their own speed and lane, chase when they are "it" and dodge when they are not.
import {clamp,damp,lerp} from '../core/util.js';import {Shove} from './contact.js';import {HALF} from '../world/ring.js';import {dodge,hop,lifted} from '../world/movers.js';
const PACE=[.75,.85,.93,.99,1.05];// by level, see skill.js
import {at5} from './skill.js';
// the recorded car was not always in the middle of the road: how far to the side it was, so that off is the real place on the road
const side=(W,g)=>{const o=new Float32Array(g.n);for(let i=0;i<g.n;i++){const A=W.at(W.s0+g.s[i]);let x=0;for(let e=0;e<3;e++)x+=(g.a[i*9+e]-A.p[e])*A.L[e];o[i]=clamp(x,-6,6)}return o};
export class TagBot{
 constructor(G,meta,index,{id,name,slot,level}){this.G=G;this.W=G.world;this.g=index(meta);this.id=id;this.name=name;this.slot=slot;this.base=at5(PACE,level??1);this.h=Math.min(1,(level??1)/4);this.lat=side(this.W,this.g);this.reset()}
 reset(){const W=this.W;this.prog=W.lapS(W.slot(this.slot))-W.len;this.v=0;this.vo=0;this.na=0;this.yaw=0;this.off=this.lane=this.slot%2?-2.5:2.5;this.dash=0;this.wait=2+Math.random()*3;this.slip=9+Math.random()*12;this.lp=null;this.seen=true;(this.sv||(this.sv=new Shove())).reset()}
 // signed distance from a to b along the lap, shortest way
 gap(a,b){const L=this.W.len;return((b-a+L*1.5)%L+L)%L-L/2}
 step(t,dt,p,me){const G=this.G,W=this.W,g=this.g,L=W.len,T=G.tag;const pr=L+((this.prog%L)+L)%L,tg=g.timeAt(pr),n=g.n;const i=clamp(Math.floor(tg*20),0,n-6);const line=clamp((g.s[i+5]-g.s[i])*4,10,90);
  if(me&&T&&dt>0){const now=G.tagNow(),field=G.tagField().filter(o=>o.id!==this.id);let want=line*(this.base-.04),lane=this.lane;const lim=3.4;
   if((this.slip-=dt)<-1.1)this.slip=10+Math.random()*14;const err=this.slip<0?.74+.2*this.h:1;
   if(T.it===this.id){if(now<T.free)want=line*.5;else{let q=null,qd=1e9;for(const o of field){let d=this.gap(this.prog,o.prog);if(d<-3)d+=L;if(d<qd){qd=d;q=o}}if(q){want=line*(this.base+.05+clamp(qd/160,0,.2));if(qd<30){want=Math.min(Math.max(want,q.v+4),line*1.12);lane=q.off}}}}
   else{const o=field.find(o=>o.id===T.it);if(o){const d=this.gap(o.prog,this.prog);// above 0: I am ahead of the chaser
     const other=o.off>0?-lim*.85:lim*.85;if(d>=0&&d<70){want=line*(this.base+.03);if(d<20)lane=other}
     else if(d<0&&d>-75){if(this.dash>0){this.dash-=dt;want=line*1.05;lane=other}else{want=Math.min(line*this.base,Math.max(0,o.v+(-d-27)*.6));if((this.wait-=dt)<0){this.wait=3+Math.random()*4;this.dash=3.6}}}else this.dash=0}}
   // never drive through the car in front
   for(const o of field){if(o.id===T.it||T.it===this.id)continue;const d=this.gap(this.prog,o.prog);if(d>0&&d<7&&Math.abs(o.off-this.off)<2.1){want=Math.min(want,o.v*.96);lane=this.off+(this.off>=o.off?1.6:-1.6)}}
   want*=err;
   // nitro: a burst when it dashes past, closes in, or has to get away
   {const o=T.it===this.id?null:field.find(o=>o.id===T.it),d=o?this.gap(o.prog,this.prog):99,hot=now>T.free&&(this.dash>0||want>line*1.02||d>0&&d<28);this.fuel=clamp((this.fuel??.6)+dt*(hot&&this.fuel>.02?-.3:.07),0,1);this.lit=hot&&(this.fuel>.35||this.lit&&this.fuel>.03);this.na=damp(this.na,this.lit?1:0,this.lit?7:4,dt);want*=1+.06*this.na}this.v+=clamp(want-this.v,-15*dt,9.5*dt);this.v=Math.max(0,this.v);this.prog+=this.v*dt;
   // clear of side ramps, and never two cars in one place unless one of them is "it"
   let go=clamp(lane+Math.sin(t*.31+this.slot*2.1)*.25,-lim,lim);if(Math.abs(go)>2.4&&W.rampBy(W.s0+this.prog-6,46+this.v*.7,Math.sign(go)))go=Math.sign(go)*2.4;const Z=this.z||(this.z={}),dg=dodge(W,W.s0+this.prog,this.off,this.v,Z);if(dg)go=clamp(go,Z.lo,Z.hi);const was=this.off;this.off=damp(this.off,go,dg?3.5:1.5,dt);this.vo=damp(this.vo,(this.off-was)/dt,12,dt);this.yaw=damp(this.yaw,clamp(this.vo/Math.max(this.v,14)*1.15,-.16,.16),8,dt);
   if(T.it!==this.id)for(const o of field){if(o.id===T.it||o.id===G.meId)continue;const d=this.gap(this.prog,o.prog);if(d>0&&d<4.9&&Math.abs(o.off-this.off)<2.05)this.prog-=Math.min(4.9-d,14*dt)}}
  const sv=this.sv;if(dt>0){this.prog+=sv.step(dt,p,W.at(W.s0+this.prog),this.off,HALF-1.9)}
  const q2=L+((this.prog%L)+L)%L,T2=g.timeAt(q2),l=clamp(T2*20,0,n-1.001),k0=Math.floor(l),x=this.off+sv.x-lerp(this.lat[k0],this.lat[k0+1],l-k0);g.at(T2,p);p.na=this.na;const A=W.at(W.s0+q2);for(let e=0;e<3;e++)p.p[e]+=A.L[e]*x;const y=sv.y;sv.y=y+this.yaw;sv.turn(p.q);sv.y=y;hop(W,this,W.s0+q2,this.v,dt);lifted(this,p,A.N);
  if(this.lp&&dt>0){const k=1/dt;for(let e=0;e<3;e++)p.v[e]=clamp((p.p[e]-this.lp[e])*k,-90,90)}else if(!this.lp)p.v[0]=p.v[1]=p.v[2]=0;this.lp=p.p.slice();
  return p}
}
