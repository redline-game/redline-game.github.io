import {clamp} from '../core/util.js';
// Points while sliding: speed (km/h) x angle (deg) x 0.12 x chain, per second. A crash loses the chain that is not banked yet.
export class DriftScore{
 constructor(){this.reset()}
 reset(){this.total=0;this.chain=0;this.mult=1;this.time=0;this.grace=0;this.active=false;this.angle=0;this.best=0;this.lost=0;this.bankT=0;this.ev=null}
 step(dt,c,road){const kmh=c.speed*3.6,a=Math.abs(c.beta)*57.2958;this.angle=a;const on=!c.air&&kmh>30&&a>10&&a<100&&c.vf>0&&road;this.active=on;
  if(c.hit>4.4){if(this.chain>50){this.lost=this.chain;this.ev=['lost',this.chain]}this.chain=0;this.mult=1;this.time=0;this.grace=0;return}
  if(on){this.time+=dt;this.grace=2.5;this.mult=Math.min(5,1+Math.floor(this.time/2));this.chain+=kmh*Math.min(a,60)*.12*this.mult*dt}
  else if(this.chain>0){this.grace-=dt;if(this.grace<=0)this.bank()}}
 bank(){if(this.chain>0){const v=Math.round(this.chain);this.total+=v;this.best=Math.max(this.best,v);this.ev=['bank',v]}this.chain=0;this.mult=1;this.time=0;this.grace=0}
 get score(){return this.total+Math.round(this.chain)}
}
