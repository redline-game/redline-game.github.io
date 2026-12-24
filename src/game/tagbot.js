// Computer drivers for Tag. They keep to the road's recorded line, choose their own speed and lane, chase when they are "it" and dodge when they are not.
import {clamp,damp} from '../core/util.js';
const PACE={easy:.74,normal:.83,hard:.92};
export class TagBot{
 constructor(G,meta,index,{id,name,slot,level}){this.G=G;this.W=G.world;this.g=index(meta);this.id=id;this.name=name;this.slot=slot;this.base=PACE[level]||.83;this.a={p:[0,0,0],q:[0,0,0,1]};this.reset()}
 reset(){const W=this.W;this.prog=W.lapS(W.slot(this.slot))-W.len;this.v=0;this.off=this.lane=this.slot%2?-2.5:2.5;this.dash=0;this.wait=2+Math.random()*3;this.slip=9+Math.random()*12;this.lp=null;this.seen=true}
 // signed distance from a to b along the lap, shortest way
 gap(a,b){const L=this.W.len;return((b-a+L*1.5)%L+L)%L-L/2}
 step(t,dt,p,me){const G=this.G,W=this.W,g=this.g,L=W.len,T=G.tag;const pr=L+((this.prog%L)+L)%L,tg=g.timeAt(pr),n=g.n;const i=clamp(Math.floor(tg*20),0,n-6);const line=clamp((g.s[i+5]-g.s[i])*4,10,90);
  if(me&&T&&dt>0){const now=G.tagNow(),field=G.tagField().filter(o=>o.id!==this.id);let want=line*(this.base-.04),lane=this.lane;const lim=3.4;
   if((this.slip-=dt)<-1.1)this.slip=10+Math.random()*14;const err=this.slip<0?.74:1;
   if(T.it===this.id){if(now<T.free)want=line*.5;else{let q=null,qd=1e9;for(const o of field){let d=this.gap(this.prog,o.prog);if(d<-3)d+=L;if(d<qd){qd=d;q=o}}if(q){want=line*(this.base+.05+clamp(qd/160,0,.2));if(qd<30){want=Math.min(Math.max(want,q.v+4),line*1.12);lane=q.off}}}}
   else{const o=field.find(o=>o.id===T.it);if(o){const d=this.gap(o.prog,this.prog);// above 0: I am ahead of the chaser
     const other=o.off>0?-lim*.85:lim*.85;if(d>=0&&d<70){want=line*(this.base+.03);if(d<20)lane=other}
     else if(d<0&&d>-75){if(this.dash>0){this.dash-=dt;want=line*1.05;lane=other}else{want=Math.min(line*this.base,Math.max(0,o.v+(-d-27)*.6));if((this.wait-=dt)<0){this.wait=3+Math.random()*4;this.dash=3.6}}}else this.dash=0}}
   // never drive through the car in front
   for(const o of field){if(o.id===T.it||T.it===this.id)continue;const d=this.gap(this.prog,o.prog);if(d>0&&d<(7)&&Math.abs(o.off-this.off)<(2.1)){want=Math.min(want,o.v*.96);lane=this.off+(this.off>=o.off?1.6:-1.6)}}
   want*=err;this.v+=clamp(want-this.v,-(15)*dt,(9.5)*dt);this.v=Math.max(0,this.v);this.prog+=this.v*dt;this.off=damp(this.off,clamp(lane+Math.sin(t*.31+this.slot*2.1)*.25,-lim,lim),1.5,dt)}
  const q2=L+((this.prog%L)+L)%L;g.at(g.timeAt(q2),p);const A=W.at(W.s0+q2);for(let e=0;e<3;e++)p.p[e]+=A.L[e]*this.off;
  if(this.lp&&dt>0){const k=1/dt;for(let e=0;e<3;e++)p.v[e]=clamp((p.p[e]-this.lp[e])*k,-90,90)}else if(!this.lp)p.v[0]=p.v[1]=p.v[2]=0;this.lp=p.p.slice();
  return p}
}
