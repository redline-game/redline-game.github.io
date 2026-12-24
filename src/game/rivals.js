// Computer rivals. Each one drives a recorded lap line at its own pace, in its own lane, and makes room for the player.
import {Ghost} from './ghost.js';import {clamp,lerp,smooth,damp} from '../core/util.js';
export const NAMES=['Mika Sato','Dario Vance','Priya Nair','Leo Brandt','Sofia Marsh','Theo Okafor','Ines Duarte','Kai Lindqvist'];
export class Rival{
 // k: how much slower than the recording (1 = same pace), slot: place on the grid
 constructor(world,meta,index,{name,k,slot,lane}){this.W=world;this.g=index(meta);this.name=name;this.k=k;this.lane=lane;this.off=lane;const W=world,s0=W.lapS(W.slot(0))-W.len;this.d0=W.slot(0)-W.slot(slot);this.start=s0;this.prog=s0-this.d0;this.seen=true;this.time=meta.time/k;this.wob=slot*2.1;this.lag=0;this.lp=null;this.done=false}
 step(t,dt,p,me,finish,all){/* nobody moves before the start */if(t<=0){this.off=this.lane;this.lag=0;all=null;me=null}const W=this.W,g=this.g,E=8,k2=(g.meta.time-E)/(this.time-E),gt=t<E?Math.max(0,t):E+(t-E)*k2;// they launch as hard as anyone, then settle to their own pace
 const a=this.tmp||(this.tmp={p:[0,0,0],q:[0,0,0,1]});const n=g.n,f=clamp(gt*20,0,n-1.001),i=Math.floor(f);let pr=lerp(g.s[i],g.s[i+1],f-i)-this.d0*(1-smooth(0,14,t));this.done=gt>=(n-1)/20;
  if(this.done){this.end=(this.end||0)+dt;pr=g.s[n-1]+Math.min(this.end*14,60)}// hold back instead of driving through whoever is in front
  let hold=0;if(all&&!this.done)for(const o of all){if(o===this)continue;const d=o.prog-(pr-this.lag),w=2.25,len=5.6;if(d>.4&&d<len&&Math.abs(o.off-this.off)<w)hold=Math.max(hold,len-d)}if(hold)this.lag=Math.min(this.lag+Math.min(hold,45*dt),260);else this.lag=Math.max(0,this.lag-(this.lag>12?7:4)*dt);pr-=this.lag;this.prog=pr;
  // open up the lane when the player is alongside or right ahead
  let want=this.lane+Math.sin(t*.23+this.wob)*.35*smooth(0,10,t);if(me){const d=me.prog-pr;if(d>-6&&d<12&&Math.abs(me.off-this.off)<(2.5))want=me.off+(this.off>=me.off?1:-1)*(2.9)}const lim=3.9;this.off=damp(this.off,clamp(want,-lim,lim),1.6,dt);
  if(pr<=g.s[0]+.05||this.done){const A=W.at(W.s0+pr);this.flat(A,p)}else{g.at(g.timeAt(pr),p);const A=W.at(W.s0+pr);for(let e=0;e<3;e++)p.p[e]+=A.L[e]*this.off}
  if(this.lp&&dt>0){const k=1/dt;for(let e=0;e<3;e++)p.v[e]=clamp((p.p[e]-this.lp[e])*k,-90,90)}this.lp=p.p.slice();
  return p}
 flat(A,p){const h=Math.atan2(A.T[0],A.T[2]),W=this.W;for(let e=0;e<3;e++)p.p[e]=A.p[e]+A.L[e]*this.off+A.N[e]*(p.s.cg-.01);p.q=[0,Math.sin(h/2),0,Math.cos(h/2)];}
}
