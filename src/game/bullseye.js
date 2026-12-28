// Bullseye: eight trick shots in Stunt World. Fly off a ramp and land as close to the middle of the target as you can.
// Hoops in the air and flips on the way pay extra. The later shots are tighter: narrow posts before the ramp and smaller hoops.
// Places were measured with a test car that drives each ramp at every speed, so every middle can be reached.
import * as THREE from 'three';import {ISLES} from '../world/park.js';
// at: start [x, z, degrees], to: target [x, z], r: radius of the target, hoop: [x, y, z, radius], posts: solid posts [x, z] to squeeze through
const GROUND=[
 {n:'Warm up',v:122,at:[0,-184,0],to:[0,-50],r:15},
 {n:'Easy does it',v:108,at:[62,-165,0],to:[62,-52],r:13,tip:'Not too fast'},
 {n:'Through the hoop',v:122,at:[122,-150,0],to:[122,14],r:14,hoop:[122,26.3,-32,5.5]},
 {n:'Short hop',v:90,at:[60,90,45],to:[120,150],r:10,hoop:[103.8,7.9,133.8,4.6]},
 {n:'Squeeze',v:147,at:[-128,-110,0],to:[-128,98],r:14,hoop:[-128,26.5,33,5.2],posts:[[-131.4,-62],[-124.6,-62]],tip:'Flat out, between the posts'},
 {n:'Over the volcano',v:111,at:[0,-62,0],to:[0,58],r:11,hoop:[0,17.7,14.6,4.2]},
 {n:'The giant',v:143,at:[-262,-150,0],to:[-262,74],r:14,hoop:[-262,32,6,4.6],posts:[[-265.1,-98],[-258.9,-98]],tip:'Use your nitro'},
 {n:'Final trick shot',v:142,at:[122,-150,0],to:[122,30],r:12,hoop:[122,27.6,-24,3.8],posts:[[118.9,-122],[125.1,-122]],tip:'Hoop and a flip for the big points'}];
// the islands. H: the top of a good flight [y, z] and the speed that brings it there in km/h, measured in the same way
const H=[[6.6,83,143],[17.2,87,133],[13.6,97.7,130],[15.8,77.6,153],[16.3,107,160],[32.1,98.2,154],[15.2,121.8,166],[34.9,129.3,187]];
const isle=(i,n,o={})=>{const[x,,w,l,,,,z,,tw,tl]=ISLES[i],[y,hz,v]=H[i];return{n,v,at:[x,9-l,0],to:[x,z],r:o.r||Math.min(tw,tl)-1.5,...(o.hoop?{hoop:[x,y,hz,o.hoop]}:{}),...(o.posts?{posts:[[x-o.posts,-14],[x+o.posts,-14]]}:{}),move:o.move||0,tip:o.tip,isle:i}};
const SKY=[isle(0,'First flight',{tip:'Do not fall into the clouds'}),isle(1,'Level hop'),isle(2,'Up a step',{hoop:5.4}),isle(3,'The long drop',{hoop:5.2}),isle(4,'Needle',{hoop:5,posts:3.3}),isle(5,'High dive',{hoop:4.8}),isle(6,'Narrow road',{hoop:4.6,posts:3.1}),isle(7,'Leap of faith',{hoop:4.6,tip:'Everything you have, nitro too'})];
const NIGHT=[isle(1,'It moves',{r:11,move:5,tip:'The target slides. Time your jump'}),isle(3,'Slow drift',{r:10,hoop:4.6,move:5}),isle(0,'Tight start',{r:9,hoop:4.4,posts:3}),isle(5,'Falling star',{r:9,hoop:4.2,move:4}),isle(2,'Threaded',{r:9,hoop:4,posts:3,move:5}),isle(4,'Blink',{r:8.5,hoop:3.9,move:5}),isle(6,'Knife edge',{r:8.5,hoop:3.8,posts:2.9,move:3}),isle(7,'Northern star',{r:9,hoop:3.8,posts:2.9,move:4,tip:'Hoop, flip, moving target'})];
export const LEVEL=[{n:'Stunt World',route:'stunt',wx:'day',S:GROUND,goal:[2000,4000,6500]},{n:'Sky Islands',route:'sky',wx:'cloud',S:SKY,goal:[2000,4000,6500]},{n:'Northern Lights',route:'sky',wx:'aurora',S:NIGHT,goal:[2000,4200,7000]}];
export const keyOf=i=>LEVEL[i].route+'|stunt|bull'+(i?i+1:'');
// a medal opens the next level
export const isOpen=(i,best)=>!i||(best[keyOf(i-1)]?.pts||0)>=LEVEL[i-1].goal[0];
export const ZONES=[[.2,1000,'Bullseye'],[.45,600,'Great shot'],[.72,350,'Good shot'],[1,150,'On the target']],HOOP=300,FLIP=250,TIME=18;
const ring=(W,x,z,a,b,m)=>{const n=48,P=[],I=[];for(let i=0;i<=n;i++)for(const r of[a,b]){const t=i/n*Math.PI*2,X=x+Math.sin(t)*r,Z=z+Math.cos(t)*r;P.push(X,W.height(X,Z)+.06,Z)}for(let i=0;i<n;i++){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);return new THREE.Mesh(g,m)};
export class Bullseye{
 constructor(p){this.p=p;this.S=LEVEL[p.g.o.bl||0].S;this.i=0;this.score=0;this.list=[];const W=p.g.world;this.W=W;this.G=new THREE.Group();W.scene.add(this.G);W.bull=this;W.P.LEG0||=W.P.LEGS;
  const m=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,depthWrite:o===1});this.M={red:m(0xe8173a),white:m(0xffffff),hoop:m(0xffc94d),got:m(0x3fe08a),beam:new THREE.MeshBasicMaterial({color:0xff4056,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false,fog:false}),post:m(0x7a2cff)}}
 // the posts and the pictures belong to this round only: the park is given back as it was
 dispose(){this.wipe();this.G.removeFromParent();for(const k in this.M)this.M[k].dispose();this.W.P.LEGS=this.W.P.LEG0;if(this.W.bull===this)this.W.bull=null}
 wipe(){this.G.traverse(o=>o.geometry?.dispose());this.G.clear()}
 get now(){return this.S[this.i]}
 place(){const g=this.p.g,W=this.W,L=this.now,M=this.M,[x,z,a]=L.at,c=g.car;this.wipe();this.T=new THREE.Group();this.G.add(this.T);this.tx=L.to[0];this.ph=0;const Z=ZONES.map(q=>q[0]*L.r);[0,...Z].slice(0,-1).forEach((r,k)=>this.T.add(ring(W,L.to[0],L.to[1],r,Z[k],k%2?M.white:M.red)));
  const add=(q,m,x,y,z,f)=>{const o=new THREE.Mesh(q,m);o.position.set(x,y,z);f?.(o);this.G.add(o);return o};this.T.add(add(new THREE.CylinderGeometry(.5,.5,46,10,1,true),M.beam,L.to[0],W.height(...L.to)+23,L.to[1]));
  this.hoop=null;if(L.hoop){const[X,Y,Q,r]=L.hoop;this.hoop=add(new THREE.TorusGeometry(r+.35,.32,10,40),M.hoop,X,Y,Q,o=>o.rotation.y=a*Math.PI/180)}W.P.LEGS=[...W.P.LEG0,...(L.posts||[]).map(([X,Q])=>{add(new THREE.CylinderGeometry(.34,.34,5,12),M.post,X,W.height(X,Q)+2.5,Q);return[X,Q,0]})];
  c.tr=null;g.cb.clear();g.dropChain();W.put(c,x,z,a*Math.PI/180);this.y0=W.height(x,z);g.settle();c.nitro=1;c.nx=0;g.airMax=0;g.snap=true;this.t=TIME;this.tr0=g.tricks;this.flew=false;this.thru=false;this.end=0;this.land=null;this.fell=false;this.last=null;this.sd=Math.sin(a*Math.PI/180);this.cd=Math.cos(a*Math.PI/180);g.on('shot',{i:this.i,of:this.S.length,n:L.n,tip:L.tip})}
 // the wheels are down after T seconds in the air
 down(T){if(this.land||T<.9)return;const c=this.p.g.car,L=this.now;this.land=Math.hypot(c.p[0]-this.tx,c.p[2]-L.to[1]);this.end=.55;if(this.land<=L.r)this.p.g.cheer(this.land<=L.r*ZONES[0][0])}
 pay(){const g=this.p.g,L=this.now,d=this.land,z=d==null?null:ZONES.find(q=>d<=q[0]*L.r),fl=z?Math.min(4,g.tricks-this.tr0):0,pts=z?z[1]+(this.thru?HOOP:0)+fl*FLIP:0;this.score+=pts;this.list.push(pts);if(z?.[1]===1000)this.best=(this.best||0)+1;g.on('shotend',{t:z?z[2]:this.fell?'Into the clouds':d==null?'Out of time':'Missed',pts,d,hoop:z&&this.thru,fl});this.end=0;this.wait=this.fell?1.1:1.9}
 step(dt){const g=this.p.g,c=g.car,L=this.now,h=L.hoop;g.left=this.t;
  if(this.wait>0){if((this.wait-=dt)>0)return false;this.i++;if(this.i>=this.S.length){this.i=this.S.length-1;return true}this.place();return false}
  if(this.end>0){if((this.end-=dt)<=0)this.pay();return false}
  /* the target slides from side to side and stands still once the car is down */if(L.move&&!(this.end>0)){this.ph+=dt;this.tx=L.to[0]+Math.sin(this.ph*1.15)*L.move;this.T.position.x=this.tx-L.to[0]}
  if(this.W.P.roofs&&c.p[1]<Math.min(this.y0,this.W.height(...L.to))-7){this.fell=true;this.land=null;c.tr=null;this.pay();return false}
  if(!c.air)this.t=Math.max(0,this.t-dt);
  /* through the hoop: the middle of the car crosses its plane inside the ring */if(h){const s=(c.p[0]-h[0])*this.sd+(c.p[2]-h[2])*this.cd,o=(c.p[0]-h[0])*this.cd-(c.p[2]-h[2])*this.sd;if(this.last!=null&&this.last<0&&s>=0&&!this.thru&&Math.hypot(o,c.p[1]-h[1])<h[3]){this.thru=true;this.hoop.material=this.M.got;g.on('hoop',HOOP)}this.last=s}
  if(this.t<=0&&!c.air)this.pay();return false}
}
