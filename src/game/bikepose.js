// How the downhill rider moves: one foot down before the start, standing sprints, a low attack position at speed, hips to the outside of a bend,
// legs that soak up landings, eyes on the next corner, and a fist in the air at the finish. It only tells the rider model where hips, hands and feet go.
import {Vector3} from 'three';import {clamp,damp,lerp,smooth} from '../core/util.js';
const V=(x,y,z)=>new Vector3(x,y,z),HA=29.5*Math.PI/180,AX=V(0,Math.cos(HA),-Math.sin(HA)),HEAD=V(0,.99,.275),BB=V(0,.333,-.12),CR=.135,GRIP=V(.375,1.025,.285);
export class Pose{
 constructor(view){this.v=view;this.reset()}
 reset(){this.t=0;this.s={cr:.3,bk:0,sd:0,lk:0,air:0,ped:0,foot:1,joy:0,ben:.6};this.y=0;this.vy=0;this.was=0}
 // the bike rocks from side to side under a sprinting rider, and rests to the left while a foot is down
 rock(crank,v){return Math.sin(crank)*.085*this.s.ped*(1-.6*smooth(7,14,v))+this.s.foot*.085}
 // i: {v, pedal, brake, lean, pitch, air, pr, pull, hop, ahead: angle to the road in front, rough, wait: standing at the start, done}
 step(dt,i){const r=this.v.r;if(!r)return;const s=this.s,to=(k,x,l)=>s[k]=damp(s[k],x,l,dt),a=i.air>.06,flip=Math.abs(i.pr||0)>2.3,fast=smooth(5,14,i.v),pd=(i.pedal||0)>.05&&!a,L=clamp(i.lean||0,-.9,.9);this.t+=dt;const t=this.t;
  to('ped',pd?1:0,6);to('foot',i.wait?1:0,i.wait?5:7);to('joy',i.done?1:0,3);to('air',a?1:0,9);
  to('cr',flip?1.05:a?.12:clamp((pd?.12:.34)+.36*fast+Math.abs(L)*.4+(i.brake||0)*.12+(i.hop||0),0,1.05)*(1-s.joy*.8),a?7:9);
  to('bk',clamp((i.brake||0)*.85+(i.pull?1.05:0)+(a?.3:0)+clamp(-(i.pitch||0)*1.2,0,.5)-(pd?.6:0),-.65,1.15),8);to('sd',clamp(-L*1.05,-.75,.75),8);to('lk',clamp((i.ahead||0)*1.15,-.85,.85),5);
  // knees as springs: long legs in the air, a deep dip on touching down, rattling on the steps
  if(!a&&this.was>.12)this.vy-=clamp(1+this.was*2.6,0,3.6);this.was=a?i.air:0;this.vy+=(-this.y*150-this.vy*15)*dt;this.y=clamp(this.y+this.vy*dt,-.24,.08);const rt=a?0:(i.rough||0)*clamp(i.v/9,0,1)*(1-s.foot),shake=(Math.sin(t*47)+Math.sin(t*71+1))*.0065*rt;
  const ph=this.v.ph||0,f=s.foot,w=s.ped*(1-f),breath=Math.sin(t*1.9)*.006*(f+s.joy);
  const hips=V(s.sd*.19-Math.sin(ph)*.05*w+f*.035,lerp(1.17-s.cr*.23-Math.max(0,s.bk)*.06+s.air*.03+Math.sin(ph*2)*.022*w,1.0,f)+this.y+shake+breath+s.joy*.05,lerp(-.36-s.bk*.18-s.cr*.05+w*.05,-.42,f));
  const feet=[],toe=[];for(const k of[1,-1]){const p=ph+(k>0?Math.PI:0),q=V(k*.135,BB.y-CR*Math.sin(p)+.135,BB.z+CR*Math.cos(p)-.09);let d=lerp(.03+s.bk*.03,-.045*Math.sin(p),w);if(k>0&&f>.001){q.lerp(V(.36,.115,-.06),f);d*=1-f}feet.push(q);toe.push(d)}
  const grips=[1,-1].map(k=>V(GRIP.x*k,GRIP.y,GRIP.z).sub(HEAD).applyAxisAngle(AX,this.v.tk||0).add(HEAD));if(s.joy>.01)grips[1].lerp(V(-.36,2.02+Math.sin(t*9)*.05,-.02),smooth(.25,.95,s.joy));
  const bend=lerp(.55+s.cr*.42+Math.max(0,-s.bk)*.22+w*.1-this.y*.8,.42,Math.max(f,s.joy*.8));to('ben',bend,14);
  r.pose({hips,bend:s.ben,curl:-.16+s.cr*.12,side:s.sd*.5+Math.sin(ph)*.07*w,look:clamp(s.lk+s.joy*-.25+(f?Math.sin(t*.45)*.22*f:0),-.95,.95),nod:clamp((Math.abs(i.pitch||0)<1?(i.pitch||0)*.65:0)+s.cr*.05-s.joy*.12,-.5,.35)+shake*2,grips,feet,toe})}
 // thrown off: arms reach out, legs kick, then everything goes slack
 fall(dt,ft){const r=this.v.r;if(!r)return;this.t+=dt;const k=Math.exp(-ft*1.5),w=Math.sin(ft*11)*k,u=Math.cos(ft*9)*k;r.pose({hips:V(0,1.05,-.35),bend:.45+.4*k+w*.12,curl:.1,side:w*.25,look:u*.4,nod:.1+.2*k,grips:[V(.5+.1*w,1.2+.35*k+.12*u,.12+.1*k),V(-.52+.1*u,1.12+.45*k-.12*w,.05+.16*k)],feet:[V(.17,.32+.1*u,-.2-.18*w),V(-.2,.26-.12*u,-.34+.2*w)],toe:[-.05,-.05]})}
}
