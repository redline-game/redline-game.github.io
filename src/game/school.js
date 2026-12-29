// Runs the course of tutor.js inside Stunt World: checks what the player does, and shows the way to the next ramp with an arrow over the car.
import * as THREE from 'three';import {S,save} from './store.js';import {COURSE,lessonsHere,learnt,FIRST,BPAY,PAYS} from './tutor.js';import {TRICKS} from '../render/feel.js';
const {hypot,min,max,abs,sin,cos,atan2,PI}=Math,RUN=80;
export class School{
 constructor(p,i,basics){this.p=p;this.L=lessonsHere(COURSE);this.i=min(i||0,this.L.length-1);this.basics=basics;this.cr=0;this.goal=null;this.begin();
  // run-up, take-off and heading of every ramp that is good for tricks; both sides of a pair, so one is always close
  this.R=p.P.FEATS.filter(f=>f.k==='kick'&&f.g>=30&&f.g<=65).map(f=>({x:f.x,z:f.z,sn:f.sn,cs:f.cs,e:f.e}));this.O=p.P.LOOPS.slice(0,2).map(l=>({x:l.x,z:l.z,sn:l.F[0],cs:l.F[2],e:4,loop:1}));
  const s=new THREE.Shape();[[0,1.5],[1.15,0],[.45,0],[.45,-1.2],[-.45,-1.2],[-.45,0],[-1.15,0]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));const g=new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false});g.rotateX(PI/2);
  this.arrow=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffc94d,transparent:true,opacity:.95,fog:false,depthTest:false}));this.arrow.visible=false;this.arrow.scale.setScalar(.5);this.arrow.renderOrder=9;
  const b=new THREE.CylinderGeometry(3,3,60,24,1,true),c=[];for(let k=0;k<b.attributes.position.count;k++){const a=max(0,.5-b.attributes.position.getY(k)/60);c.push(a,a,a)}b.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  this.beam=new THREE.Mesh(b,new THREE.MeshBasicMaterial({color:0x8a5a10,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,fog:false}));this.beam.visible=false;p.g.world.sch?.end();p.g.world.sch=this;p.g.world.scene.add(this.arrow,this.beam)}
 // only once, at the start of the ride
 place(){const g=this.p.g;if(this.now.to&&this.i){this.aim(true);const q=this.goal,d=q.loop?48:RUN-6;g.world.put(g.car,q.x-q.sn*d,q.z-q.cs*d,atan2(q.sn,q.cs))}else g.world.put(g.car,-60,-150,PI/2);g.settle();g.car.nitro=this.now.tank??.7;g.car.nx=0;g.airMax=0;g.snap=true}
 get now(){return this.L[this.i]}
 get slow(){return this.sl}
 begin(){this.t=0;this.ok=0;this.f=0;this.m={};this.miss='';this.mt=0;this.near=0;const c=this.p.g.car,k=this.now.tank;if(k!=null&&c)c.nitro=k;if(this.now.id==='b-fill'&&c)c.nitro=min(c.nitro,.1)}
 did(k,T=0){if(!this.ok&&this.now.did===k&&(k!=='jump'||T>=.7))this.pass();else if(!this.ok&&k==='jump'&&this.now.to==='ramp'&&T<1&&!this.mt_())this.hint()}
 mt_(){return this.miss&&this.mt>0}
 // a hop that was too short
 hint(){this.miss='Too slow for a big jump. Use nitro before the ramp';this.mt=5}
 // a trick was finished. J: all tricks of this jump
 trick(k,J){const L=this.now;if(this.ok)return;const g=k.replace(/3?[LR]$|3$/,'');if(L.two){if(J.length>1)this.pass();else{this.miss='Good. Now tap again before the first trick ends';this.mt=4}}else if(L.trick){if(L.trick.includes(g)||L.trick.includes(k))this.pass();else{this.miss=`That was a ${TRICKS[k].name.toLowerCase()}. ${TRICKS[L.trick[0]]?.need||TRICKS[L.trick[0]+'L']?.need?'Jump faster and press sooner':'Try again'}`;this.mt=5}}}
 pass(){const g=this.p.g,L=this.now,P=S.park&&typeof S.park==='object'?S.park:S.park={};let c=0;P.school||={};if(!P.school[L.id]){P.school[L.id]=1;c=COURSE.indexOf(L)<FIRST?BPAY:PAYS;S.cr+=c;this.cr+=c}if(L.also)P.school[L.also]=1;if(L.trick)P.school.trick=1;this.f=1;this.ok=1.1;this.sl=false;g.on('lesson',{n:L.n,cr:c,i:this.i,last:this.i===this.L.length-1})}
 skip(){if(!this.ok)this.ok=.01}
 leave(){this.i=this.L.length-1;this.ok=.01}
 // the reset key: in front of a ramp when the lesson needs one. Answers false when the usual reset should happen
 back(){const L=this.now;if(!L.to)return false;if(!this.goal)this.aim(true);const q=this.goal,g=this.p.g,W=g.world,c=g.car,d=q.loop?48:RUN-6,h=atan2(q.sn,q.cs),v=q.loop?18:24;c.tr=null;W.put(c,q.x-q.sn*d,q.z-q.cs*d,h);c.v=[q.sn*v,0,q.cs*v];for(const w of c.wh)w.om=v/c.s.R;c.gear=2;c.oe=v/c.s.R*c.s.gears[1]*(c.s.fd||1);c.pp=c.pq=null;c.nitro=max(c.nitro,.8);g.dropChain();g.snap=true;if(L.id==='b-reset')this.pass();return true}
 // the handiest ramp: close, and not behind the car. It stays the same one unless another is much better
 aim(now){const c=this.p.g.car,f=c.fwd,best=q=>{const u=(c.p[0]-q.x)*q.sn+(c.p[2]-q.z)*q.cs,v=(c.p[0]-q.x)*q.cs-(c.p[2]-q.z)*q.sn,a=f[0]*q.sn+f[2]*q.cs;if(u<-q.e-8&&u>-170&&abs(v)<16)return-u*.4+(1-a)*50;const X=q.x-q.sn*RUN-c.p[0],Z=q.z-q.cs*RUN-c.p[2],d=hypot(X,Z)||1;return 40+d+(1-(X*f[0]+Z*f[2])/d)*35+(1-a)*25};let b=null,n=1e9;for(const q of this.now.to==='loop'?this.O:this.R){const k=best(q)-(q===this.goal&&!now?35:0);if(k<n){n=k;b=q}}this.goal=b}
 step(dt){this.t+=dt;const g=this.p.g,L=this.now,c=g.car;if((this.mt-=dt)<0)this.miss='';
  // time runs slower in the air until a trick has been started, so there is a moment to find the keys
  this.sl=!this.ok&&!!(L.trick||L.two)&&c.air&&!c.stick&&!c.tr&&c.airT>.08&&(this.up||(this.up=g.flightCar(c)>.75));if(!c.air)this.up=false;
  if(L.to&&!c.air)c.nitro=max(c.nitro,.5);
  if(!this.ok){if(L.go){this.f=max(L.id==='combo'?0:this.f,min(1,L.go(g,dt,this.m)));if(this.f>=1)this.pass()}}
  else if((this.ok-=dt)<=0&&!c.stick&&!c.tr){if(++this.i>=this.L.length){this.i=this.L.length-1;this.ok=1e9;this.over=true;g.on('school',this.cr)}else this.begin()}
  this.show(dt,c)}
 show(dt,c){/* the lesson about the reset button is not about the ramp: no arrow */const on=!!this.now.to&&!this.now.quiet&&!this.ok,A=this.arrow,B=this.beam;if(on&&!c.air&&((this.at=(this.at||0)-dt)<0||!this.goal||!!this.goal.loop!==(this.now.to==='loop'))){this.at=.5;this.aim()}const q=on&&this.goal;A.visible=!!q&&!c.air&&!c.stick;B.visible=!!q&&this.near>16;if(!q)return;
  const u=(c.p[0]-q.x)*q.sn+(c.p[2]-q.z)*q.cs,v=(c.p[0]-q.x)*q.cs-(c.p[2]-q.z)*q.sn,ready=u<-q.e-4&&abs(v)<(this.ready?20:13);
  const back=ready?0:RUN,X=q.x-q.sn*back-c.p[0],Z=q.z-q.cs*back-c.p[2],h=atan2(X,Z);this.h=this.h==null?h:this.h+atan2(sin(h-this.h),cos(h-this.h))*min(1,dt*9);/* on the side of the car that points to the ramp, drawn over everything */A.position.set(c.p[0]+sin(this.h)*3.3,c.p[1]+.75+.08*sin(this.t*5),c.p[2]+cos(this.h)*3.3);A.rotation.set(0,this.h,0);A.material.color.setHex(ready?0x7dffb0:0xffc94d);B.position.set(ready?q.x:c.p[0]+X,30,ready?q.z:c.p[2]+Z);B.material.color.setHex(ready?0x1c7a45:0x8a5a10);this.near=Math.round(hypot(X,Z));this.ready=ready}
 // the school is over, the ride goes on
 end(){if(this.p.g.world.sch===this)this.p.g.world.sch=null;for(const o of[this.arrow,this.beam]){o.removeFromParent();o.geometry.dispose();o.material.dispose()}save()}
}
