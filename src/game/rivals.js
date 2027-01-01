// Computer rivals. The road position comes from a recorded lap, so they are cheap and always drive a lap that is possible.
// On top of that each one has a character: its own pace through the race, line, nerve, nitro habits and mistakes.
import {Shove} from './contact.js';import {clamp,lerp,smooth,damp} from '../core/util.js';import {dodge,hop,lifted} from '../world/movers.js';
// launch: first seconds. pace(u): faster or slower at u of the race. cut: how far into a corner. wide: how far out before it. duck: how long it sits in a slipstream.
// pass: 0..1 how soon it goes for a gap. defend: 0..1. slip: seconds between mistakes. nerve: how much a car behind hurries the next mistake. shot: seconds of nitro in one go
export const CHARS={
 aggressive:{launch:1,pace:u=>.006,cut:1.25,wide:.3,duck:.5,pass:1,defend:.95,slip:30,nerve:.6,shot:1.7,weave:.2,err:['late','wide','slide']},
 clean:{launch:.985,pace:u=>.004,cut:1,wide:1,duck:1.3,pass:.7,defend:.3,slip:75,nerve:.2,shot:2.4,weave:.08,err:['wide']},
 nervous:{launch:.95,pace:u=>-.004,cut:.45,wide:.2,duck:2.2,pass:.4,defend:.55,slip:17,nerve:3.2,shot:1.1,weave:.55,err:['slide','miss','wide','late']},
 starter:{launch:1.07,pace:u=>.045*(1-smooth(.05,.4,u))-.008*smooth(.4,.7,u),cut:.9,wide:.5,duck:.8,pass:.8,defend:.8,slip:36,nerve:1,shot:2,weave:.2,err:['wide','miss']},
 charger:{launch:.955,pace:u=>-.03*(1-smooth(.3,.6,u))+.012*smooth(.5,.8,u),cut:.85,wide:1.15,duck:1.6,pass:.95,defend:.2,slip:50,nerve:.3,shot:2.6,weave:.15,err:['late','wide']}};
// a name always drives the same way, so you get to know them
export const DRIVERS=[['Dario Vance','aggressive'],['Mika Sato','clean'],['Leo Brandt','starter'],['Priya Nair','charger'],['Theo Okafor','nervous'],['Sofia Marsh','clean'],['Kai Lindqvist','aggressive'],['Ines Duarte','charger'],['Rafael Costa','starter'],['Hana Kobayashi','clean'],['Milo Petrov','nervous'],['Amara Diallo','aggressive'],['Jonas Weber','charger'],['Lena Fischer','starter'],['Omar Haddad','clean'],['Yuki Tanaka','aggressive'],['Clara Bennett','nervous'],['Marco Bellini','starter'],['Anya Volkova','charger'],['Sam Whitlock','clean'],['Nia Mensah','aggressive'],['Felix Moreau','nervous'],['Tara Quinn','charger'],['Diego Salas','starter'],['Elif Demir','clean'],['Noah Lindgren','nervous']];
export const NAMES=DRIVERS.map(d=>d[0]);
// who lines up: seed picks the drivers, everyone with a different character while there are enough. k: pace of the quickest (1 = the recorded lap)
// h: how tough they are, 0 easy to 1 insane: fewer mistakes, more nitro, less waiting for a player who is behind
export function lineup(n,k,seed=0,h=0){const L=[],N=DRIVERS.length;for(let max=1;L.length<n&&max<9;max++)for(let i=0;i<N&&L.length<n;i++){const d=DRIVERS[(seed*7+i)%N];if(L.some(q=>q.name===d[0])||L.filter(q=>q.kind===d[1]).length>=max)continue;L.push({name:d[0],kind:d[1]})}
 const step=(.030-.0022*n)*(1-.45*h);return L.map((d,i)=>({...d,h,k:k/(1+i*step),slot:i,lane:i%2?-2.5:2.5,/* the last two never run away, not even on the hardest level: nobody drives alone at the back */tail:n>3&&i>=n-2}))}
const LEN=5.4,WID=2.3,at=o=>o.sv?o.off+o.sv.x:o.off;
// road curvature, softened, shared by everyone on this circuit. Above 0 the road bends to +off
const bends=W=>{if(W.kr)return W.kr;const n=W.n,o=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=-4;j<=4;j++){const q=(i+j+n)%n;s+=W.F[q]?0:W.K[q]}o[i]=s/9}return W.kr=o};
export class Rival{
 constructor(world,meta,index,{name,kind='clean',k,h=0,slot,lane,fin,smoke,tail=false}){this.W=world;this.g=index(meta);this.name=name;this.kind=kind;this.c=CHARS[kind]||CHARS.clean;this.k0=this.k=k;this.h=h;this.c2=this.c.slip*(1+1.6*h);this.slot=slot;this.lane=lane;this.smoke=smoke;this.tail=tail;const W=world,g=this.g;this.d0=W.slot(0)-W.slot(slot)-.05;this.start=W.lapS(W.slot(0))-W.len;this.fin=Math.min(fin||1e9,g.s[g.n-1]-.6);this.seen=true;this.sv=new Shove();this.kr=bends(W);
  // the recorded car was not always in the middle: this is how far to the side it was, so that off is the real place on the road
  this.lat=new Float32Array(g.n);for(let i=0;i<g.n;i++){const A=W.at(W.s0+g.s[i]);let x=0;for(let e=0;e<3;e++)x+=(g.a[i*9+e]-A.p[e])*A.L[e];this.lat[i]=clamp(x,-6,6)}this.reset()}
 // back on the grid, with a slightly different day every time
 reset(){this.k=this.k0*(1+(Math.random()-.5)*.026);this.t=0;this.gt=0;this.back=this.d0;this.prog=this.start-this.d0;this.off=this.lane;this.vo=0;this.v=0;this.rate=this.c.launch;this.na=0;this.tank=.55+Math.random()*.3;this.shot=0;this.rest=this.kind==='starter'?1.4:7+Math.random()*6;this.err=null;this.next=this.c2*(.45+Math.random());this.hop=null;this.duck=0;this.guard=0;this.gc=3;this.yaw=0;this.lp=null;this.mh=this.mw=this.mp=0;this.done=false;this.at=null;this.mg=0;this.mad=0;this.pull=1;this.tx=null;this.rev=0;this.rt=Math.random()*9;this.wob=this.slot*2.1+Math.random();this.sv.reset();this.tk=null;this.imm=0;this.hi=null;this.hd=null}
 // knocked out of the race for two seconds: it spins to side s, loses most of its speed and drives on
 get ready(){return!this.tk&&!(this.imm>0)&&this.at==null&&this.t>3}
 wreck(s){this.tk={t:0,d:2.1,s};this.shot=0;this.hop=null;this.err=null;this.guard=0;this.mad=0;this.hi=null;this.mh=Math.max(this.mh||0,.03);this.mw=4.6}
 // time at the flag. Before that: what it will be if nothing else happens
 get time(){return this.at??this.t+Math.max(.02,(this.g.timeAt(this.fin)-this.gt)/Math.max(.5,this.k))}
 // out of a knockout race: roll to the side of the road and stop
 retire(){if(this.at==null){this.at=this.t;this.lane=this.off<0?-3.6:3.6;this.tx={s:this.prog,v:this.v,e:this.prog+Math.max(30,this.v*2.2)}}}
 bend(s){const n=this.W.n;return this.kr[((Math.floor((this.W.s0+s)/2)%n)+n)%n]}
 step(t,dt,p,me,finish,all){
  const W=this.W,g=this.g,C=this.c;if(t<=0){if(this.t>0)this.reset();this.grid(dt,p);return p}
  this.t=t;dt=Math.min(dt,.1);const n=g.n,i=clamp(Math.floor(this.gt*20),0,n-7),ls=Math.max(.4,(g.s[i+6]-g.s[i])/.3),pr=this.prog,off=at(this),u=clamp(pr/this.fin,0,1),free=W.F[((Math.floor((W.s0+pr)/2)%W.n)+W.n)%W.n]===0;
  if(dt>0&&this.at==null){
   // --- who is around: a in front in this lane, b behind, sq alongside
   let a=null,ad=1e9,b=null,bd=1e9,sq=null;if(all)for(const o of all){if(o===this||o.done)continue;const d=o.prog-pr,x=at(o)-off;if(Math.abs(d)<6.6&&Math.abs(x)<5)(sq||(sq=[])).push(o);if(d>0&&d<ad&&Math.abs(x)<2.9){ad=d;a=o}if(d<0&&-d<bd){bd=-d;b=o}}
   // --- pace: its own speed, then a little help or patience so the field stays together
   let base=lerp(C.launch,this.k*(1+C.pace(u)),smooth(3,11,t));if(me){const gap=me.prog-pr,soft=clamp((.99-this.k)/.2,.18,1),late=1-.55*smooth(.86,.97,u);
    // the player just went past: most of them want the place back at once, and have some nitro left for it
    if(t>8&&gap>0&&this.mg<0&&gap<30&&C.defend+this.h*.5>Math.random()*.9){this.mad=5+Math.random()*3;this.tank=Math.max(this.tank,.6);this.rest=Math.min(this.rest,.5+Math.random())}this.mg=gap;this.mad=Math.max(0,this.mad-dt);
    // behind: each one has its own distance from where it pushes harder, so they follow as a pack and not as a wall. How much harder depends on how fast the player really is
    if(gap>0){const far=6+this.slot*7,need=clamp(me.v/Math.max(ls*(W.pace||1),8),1,1.17);this.pull=damp(this.pull,need,.5,dt);base=lerp(base,Math.max(base,1.005+.06*this.h,this.pull*(1+.05*smooth(far*.6,far+60,gap))-.014),smooth(far,far+62,gap)*.94*late);if(this.mad>0)base*=1.03}
    else base*=1-(.07+.2*soft)*(1-(this.tail?.3:.85)*this.h)*smooth(8,Math.max(40,92-this.slot*9),-gap)*late*smooth(6,14,t)}
   // --- slipstream, nitro, mistakes
   const draft=a&&ad>5&&ad<30&&Math.abs(at(a)-off)<1.7&&this.v>28;this.duck=draft?this.duck+dt:Math.max(0,this.duck-dt*2);if(this.duck>.4)base*=1+.032*smooth(.4,1.4,this.duck);
   const kf=Math.max(Math.abs(this.bend(pr+15)),Math.abs(this.bend(pr+45)),Math.abs(this.bend(pr+75))),straight=kf<.0045;this.tank=Math.min(1,this.tank+dt*(.045+.03*this.h));this.rest-=dt;
   if(this.shot>0){this.shot-=dt;this.tank-=dt*.22;if(kf>.012||this.tank<=0||this.err)this.shot=0;if(this.shot<=0)this.rest=(5+Math.random()*7)*(1-.45*this.h)}
   else if(free&&straight&&this.rest<0&&this.tank>.4&&!this.err){const chase=a&&ad<45||me&&me.prog>pr&&me.prog-pr<90,hunted=b&&bd<16&&C.defend>.5;if(t<4||chase||hunted||u>.8||this.tank>.95)this.shot=C.shot*(.75+Math.random()*.5)}
   this.na=damp(this.na,this.shot>0?1:0,this.shot>0?7:4,dt);if(this.hi&&this.mh>1)base*=1.07;base*=(1+.105*this.na)*(W.pace||1);
   if(this.err){this.err.t+=dt;if(this.err.t>this.err.d){this.err=null;this.next=this.c2*(.6+Math.random()*.9)}}
   else if(t>7){this.next-=dt*(1+(b&&bd<14?C.nerve:0));if(this.next<0&&free){const K=this.bend(pr+8),kind=C.err[Math.random()*C.err.length|0];if(kind==='miss'?straight:Math.abs(K)>.01)this.err={kind,t:0,d:{wide:1.7,slide:1.5,late:1.6,miss:.7}[kind],s:Math.sign(K)||1}}}
   const e=this.err,eu=e?e.t/e.d:0;if(e)base*=e.kind==='late'?eu<.3?1.05:.87:e.kind==='miss'?.9:.89;
   // --- never drive into the car in front
   let vm=1e9;if(a&&ad<34&&Math.abs(at(a)-off)<WID)vm=Math.max(0,a.v+(ad-LEN-1.2)*1.3);
   const want=Math.min(base,vm/ls);this.rate=clamp(this.rate+clamp(want-this.rate,-dt*(vm<this.v?1.6:.5),dt*(this.na>.3?.4:.16)),0,1.25);this.gt+=dt*this.rate;
   if(this.imm>0)this.imm-=dt;if(this.tk){const q=this.tk;q.t+=dt;this.rate=q.t<1.3?damp(this.rate,.2,2.6,dt):this.rate;if(q.t>=q.d){this.tk=null;this.imm=7}else if(this.smoke&&q.t<1.5&&(this.sm=(this.sm||0)+dt)>.05){this.sm=0;this.smoke(p)}}
   // whoever stood further back on the grid makes that up over the first seconds
   if(this.back>0)this.back=Math.max(0,this.back-dt*1.25*smooth(8,25,ls));
   // --- where on the road: out, in, out, each in its own way
   const v=this.v,K=clamp(this.bend(pr+v*.18)*75,-1,1),F=clamp(this.bend(pr+18+v*.75)*70,-1,1),in_=Math.abs(K);let L=K*2.7*C.cut-F*2*C.wide*(1-in_)+this.lane*.42*(1-in_)+Math.sin(t*(.23+C.weave*.9)+this.wob)*(.25+C.weave);
   // tuck in behind, then pull out and go past
   if(a&&free&&!e){const ao=at(a),fast=this.k*ls-a.v;if(!(this.hop&&this.hop.o===a)&&(this.duck>C.duck||ad<13&&fast>-1.5&&Math.random()<C.pass*dt*(this.mad>0&&a===me?6:2.2))){const ok=s=>{const q=ao+s*3;if(Math.abs(q)>W.hw-3.6||Math.abs(q)>2.6&&W.rampBy(W.s0+pr,60,Math.sign(q)))return-9;let z=1.6-Math.abs(q-off)*.3+s*clamp(this.bend(pr+50)*60,-1,1);for(const o of all)if(o!==this&&o!==a&&!o.done&&Math.abs(o.prog-pr-6)<15&&Math.abs(at(o)-q)<2.4)z-=5;return z},l=ok(1),r=ok(-1);if(Math.max(l,r)>-1)this.hop={o:a,s:l>r?1:-1,t:3.6}}
    if(!this.hop&&ad>5&&ad<30&&v>25&&(C.duck>.4||ad>14))L=ao+Math.sin(t+this.wob)*.2}
   if(this.hop){const h=this.hop,d=h.o.prog-pr;h.t-=dt;if(h.t<0||d<-7||d>40||h.o.done)this.hop=null;else L=at(h.o)+h.s*2.95}
   // cover the lane of a car that comes from behind, one move at a time
   else if(b&&free&&!e){this.gc-=dt;if(this.guard>0){this.guard-=dt;if(bd>7.5)L=lerp(L,clamp(at(b),-3.6,3.6),.85)}else if(this.gc<0&&bd>8&&bd<24&&b.v>v-1.5){this.gc=5+Math.random()*4;if(Math.random()<C.defend)this.guard=1.5}}
   if(e&&e.kind!=='miss')L=-e.s*(e.kind==='slide'?1.6:Math.min(4.2,W.hw-3.4));
   // room for whoever is alongside, and clear of ramps and barriers
   let lo=3.6-W.hw,hi=W.hw-3.6,H=0;const see=46+v*.7;if(W.rampBy(W.s0+pr-6,see,1))hi=2.45+W.dw;if(W.rampBy(W.s0+pr-6,see,-1))lo=-2.45-W.dw;const tight=off>hi+.3||off<lo-.3;if(sq)for(const o of sq){const oo=at(o),left=oo>off||oo===off&&(o.slot??9)>this.slot;if(left)hi=Math.min(hi,oo-2.65);else lo=Math.max(lo,oo+2.65);const x=WID+.05-Math.abs(oo-off);if(x>0&&Math.abs(o.prog-pr)<LEN)H+=(left?-1:1)*x}
   /* the high road: some of them take it, each time they come to it they decide once */if(W.decks?.length&&!this.tk&&!e){if(!this.hi)for(const r of W.decks){let x=(r.s0-W.s0-pr)%W.len;if(x<0)x+=W.len;if(x<46+v*1.9&&x>24+v){if(this.hd!==r){this.hd=r;if(Math.random()<.1+C.pass*.38&&t>6&&!(sq&&sq.some(o=>(at(o)-off)*r.t>0)))this.hi=r}}else if(this.hd===r&&x>200)this.hd=null}const r=this.hi;if(r){let x=(W.s0+pr-r.s0)%W.len;if(x<-W.len/2)x+=W.len;if(x>W.len/2)x-=W.len;if(x>-5&&x<2&&Math.abs(off-r.t)>1)this.hi=null;else{L=r.t;lo=-6.2-W.dw;hi=6.2+W.dw;H=0;}}}
   /* moving pieces come first: be on the open side in time */const Z=this.z||(this.z={});let late=false;if(dodge(W,W.s0+pr,off,v,Z)){lo=Math.max(lo,Z.lo);hi=Math.min(hi,Z.hi);if(lo>hi){lo=Z.lo;hi=Z.hi}late=off<Z.lo-.2||off>Z.hi+.2}
   if(this.tk)L=this.off+this.tk.s*2.4;const go=lo>hi?(lo+hi)/2:clamp(L,lo,hi),rush=tight||late?2.2:1,vw=clamp((go-this.off)*2.1*rush,-4.2*rush,4.2*rush)*(free?1:.45)*smooth(4,16,v);this.vo+=clamp(vw-this.vo,-11*rush*dt,11*rush*dt);{const b=W.hw-(this.hi?2.3:3.1);this.off=clamp(this.off+(this.vo+clamp(H*7,-4,4))*dt,-b,b)};
   this.yaw=damp(this.yaw,clamp(this.vo/Math.max(v,14)*1.15,-.16,.16)+(!e?0:e.kind==='slide'?e.s*.42*Math.sin(Math.min(1,eu*1.15)*Math.PI*1.5)*(1-eu*.5):e.kind==='wide'?-e.s*.07*Math.sin(eu*Math.PI):0),8,dt);
   if(e?.kind==='slide'&&this.smoke&&eu<.75&&(this.sm=(this.sm||0)+dt)>.06){this.sm=0;this.smoke(p)}}
  // --- into the world
  const f=clamp(this.gt*20,0,n-1.001),j=Math.floor(f);let q=lerp(g.s[j],g.s[j+1],f-j)-this.back;
  // past the flag: ease off and roll to a stop, one behind the other
  if(this.at==null&&q>=this.fin){this.at=t;this.tx={s:q,v:Math.max(20,this.v),e:this.fin+116-this.slot*9}}
  if(this.at!=null&&dt>0){const x=this.tx;x.v=Math.max(0,Math.min(x.v-dt*5,(x.e-x.s)*.75));x.s+=x.v*dt;q=x.s;this.done=q>this.fin+4||this.at<this.t-2;this.off=damp(this.off,this.lane*1.3,.8,dt);this.yaw=damp(this.yaw,0,4,dt);this.na=damp(this.na,0,5,dt)}else if(this.at!=null)q=this.tx.s;
  const sv=this.sv;if(dt>0){const o=this.off+sv.x,lim=!this.hi&&Math.abs(o)>2.6&&W.rampBy(W.s0+q-4,30,Math.sign(o))?Math.max(2.6,Math.abs(o)-9*dt):W.hw-1.9,m=sv.step(dt,p,W.at(W.s0+q),this.off,lim);if(m&&this.at==null){this.gt=Math.max(0,this.gt+clamp(m/Math.max(8,ls),-.2,.2));q+=m}
   // last word: two computer cars are never in the same place
   if(all&&this.at==null)for(const o of all){if(o===this||o===me||o.done)continue;const d=o.prog-q;if(d>0&&d<LEN-.5&&Math.abs(at(o)-at(this))<WID-.25){const m=Math.min(LEN-.5-d,16*dt);q-=m;this.gt=Math.max(0,this.gt-m/Math.max(8,ls));this.rate=Math.min(this.rate,Math.max(.2,o.v/ls))}}
   this.v=damp(this.v,clamp((q-this.prog)/dt,0,110),14,dt)}
  this.prog=q;p.na=this.na;const A=W.at(W.s0+q);
  if(q<=g.s[0]+.05||q>=g.s[n-1]-.05)this.flat(A,p);else{const T=g.timeAt(q),l=clamp(T*20,0,n-1.001),k=Math.floor(l),x=this.off+sv.x-lerp(this.lat[k],this.lat[k+1],l-k);g.at(T,p);for(let e=0;e<3;e++)p.p[e]+=A.L[e]*x}
  const y=sv.y;{const k=this.tk,u=k?k.t/k.d:0;/* two full turns, quick at first */sv.y=y+this.yaw+(k?-k.s*Math.PI*4*(1-(1-u)**2.6):0);sv.turn(p.q);sv.y=y}hop(W,this,W.s0+q,this.v,dt);lifted(this,p,A.N);p.steer=clamp((p.steer||0)+this.vo*.05,-1,1);
  if(this.lp&&dt>0){const k=1/dt;for(let e=0;e<3;e++)p.v[e]=clamp((p.p[e]-this.lp[e])*k,-90,90)}else if(!this.lp)p.v[0]=p.v[1]=p.v[2]=0;this.lp=p.p.slice();return p}
 // on the grid: engines blip and the body rocks against the brakes. rev (0..1) is there for the sound
 grid(dt,p){this.sv.reset();const W=this.W;this.flat(W.at(W.s0+this.prog),p);this.rt+=dt;const T=2.1+this.slot*.37,x=(this.rt%T)/T,r=x<.12?x/.12:x<.42?1-(x-.12)/.3:0,s=x>.6&&x<.66?1:0;this.rev=Math.max(r*r*(3-2*r),s*.6);p.na=this.rev>.93?.22:0;const a=this.rev*.011+(this.rev>.3?Math.sin(this.rt*55)*.0012:0),sn=Math.sin(a/2),cs=Math.cos(a/2),[X,Y,Z,Q]=p.q;p.q=[X*cs+Y*sn,Y*cs-X*sn,Z*cs+Q*sn,Q*cs-Z*sn];p.v[0]=p.v[1]=p.v[2]=0;this.lp=null}
 flat(A,p){const h=Math.atan2(A.T[0],A.T[2]);for(let e=0;e<3;e++)p.p[e]=A.p[e]+A.L[e]*(this.off+this.sv.x)+A.N[e]*(p.s.cg-.01);p.q=[0,Math.sin(h/2),0,Math.cos(h/2)]}
}
