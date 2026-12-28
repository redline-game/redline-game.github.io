// Bullseye: eight trick shots in Stunt World. Fly off a ramp and land as close to the middle of the target as you can.
// Hoops in the air and flips on the way pay extra. The later shots are tighter: narrow posts before the ramp and smaller hoops.
// Places were measured with a test car that drives each ramp at every speed, so every middle can be reached.
import * as THREE from 'three';
// at: start [x, z, degrees], to: target [x, z], r: radius of the target, hoop: [x, y, z, radius], posts: solid posts [x, z] to squeeze through
export const SHOTS=[
 {n:'Warm up',at:[0,-184,0],to:[0,-50],r:15},
 {n:'Easy does it',at:[62,-165,0],to:[62,-52],r:13,tip:'Not too fast'},
 {n:'Through the hoop',at:[122,-150,0],to:[122,14],r:14,hoop:[122,26.3,-32,5.5]},
 {n:'Short hop',at:[60,90,45],to:[120,150],r:10,hoop:[103.8,7.9,133.8,4.6]},
 {n:'Squeeze',at:[-128,-110,0],to:[-128,98],r:14,hoop:[-128,26.5,33,5.2],posts:[[-131.4,-62],[-124.6,-62]],tip:'Flat out, between the posts'},
 {n:'Over the volcano',at:[0,-62,0],to:[0,58],r:11,hoop:[0,17.7,14.6,4.2]},
 {n:'The giant',at:[-262,-150,0],to:[-262,74],r:14,hoop:[-262,32,6,4.6],posts:[[-265.1,-98],[-258.9,-98]],tip:'Use your nitro'},
 {n:'Final trick shot',at:[122,-150,0],to:[122,30],r:12,hoop:[122,27.6,-24,3.8],posts:[[118.9,-122],[125.1,-122]],tip:'Hoop and a flip for the big points'}];
export const ZONES=[[.2,1000,'Bullseye'],[.45,600,'Great shot'],[.72,350,'Good shot'],[1,150,'On the target']],HOOP=300,FLIP=250,TIME=18,GOAL=[2000,4000,6500];
const ring=(W,x,z,a,b,m)=>{const n=48,P=[],I=[];for(let i=0;i<=n;i++)for(const r of[a,b]){const t=i/n*Math.PI*2,X=x+Math.sin(t)*r,Z=z+Math.cos(t)*r;P.push(X,W.height(X,Z)+.06,Z)}for(let i=0;i<n;i++){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);return new THREE.Mesh(g,m)};
export class Bullseye{
 constructor(p){this.p=p;this.i=0;this.score=0;this.list=[];const W=p.g.world;this.W=W;this.G=new THREE.Group();W.scene.add(this.G);W.bull=this;W.P.LEG0||=W.P.LEGS;
  const m=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,depthWrite:o===1});this.M={red:m(0xe8173a),white:m(0xffffff),hoop:m(0xffc94d),got:m(0x3fe08a),beam:new THREE.MeshBasicMaterial({color:0xff4056,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false,fog:false}),post:m(0x7a2cff)}}
 // the posts and the pictures belong to this round only: the park is given back as it was
 dispose(){this.wipe();this.G.removeFromParent();for(const k in this.M)this.M[k].dispose();this.W.P.LEGS=this.W.P.LEG0;if(this.W.bull===this)this.W.bull=null}
 wipe(){for(const o of[...this.G.children]){o.geometry.dispose();o.removeFromParent()}}
 get now(){return SHOTS[this.i]}
 place(){const g=this.p.g,W=this.W,L=this.now,M=this.M,[x,z,a]=L.at,c=g.car;this.wipe();const Z=ZONES.map(q=>q[0]*L.r);[0,...Z].slice(0,-1).forEach((r,k)=>this.G.add(ring(W,L.to[0],L.to[1],r,Z[k],k%2?M.white:M.red)));
  const add=(q,m,x,y,z,f)=>{const o=new THREE.Mesh(q,m);o.position.set(x,y,z);f?.(o);this.G.add(o);return o};add(new THREE.CylinderGeometry(.5,.5,46,10,1,true),M.beam,L.to[0],W.height(...L.to)+23,L.to[1]);
  this.hoop=null;if(L.hoop){const[X,Y,Q,r]=L.hoop;this.hoop=add(new THREE.TorusGeometry(r+.35,.32,10,40),M.hoop,X,Y,Q,o=>o.rotation.y=a*Math.PI/180)}W.P.LEGS=[...W.P.LEG0,...(L.posts||[]).map(([X,Q])=>{add(new THREE.CylinderGeometry(.34,.34,5,12),M.post,X,W.height(X,Q)+2.5,Q);return[X,Q,0]})];
  c.tr=null;g.cb.clear();g.dropChain();W.put(c,x,z,a*Math.PI/180);g.settle();c.nitro=1;c.nx=0;g.airMax=0;g.snap=true;this.t=TIME;this.tr0=g.tricks;this.flew=false;this.thru=false;this.end=0;this.land=null;this.last=null;this.sd=Math.sin(a*Math.PI/180);this.cd=Math.cos(a*Math.PI/180);g.on('shot',{i:this.i,n:L.n,tip:L.tip})}
 // the wheels are down after T seconds in the air
 down(T){if(this.land||T<.9)return;const c=this.p.g.car,L=this.now;this.land=Math.hypot(c.p[0]-L.to[0],c.p[2]-L.to[1]);this.end=.55}
 pay(){const g=this.p.g,L=this.now,d=this.land,z=d==null?null:ZONES.find(q=>d<=q[0]*L.r),fl=z?Math.min(4,g.tricks-this.tr0):0,pts=z?z[1]+(this.thru?HOOP:0)+fl*FLIP:0;this.score+=pts;this.list.push(pts);if(z?.[1]===1000)this.best=(this.best||0)+1;g.on('shotend',{t:z?z[2]:d==null?'Too slow':'Missed',pts,d,hoop:z&&this.thru,fl});this.end=0;this.wait=1.9}
 step(dt){const g=this.p.g,c=g.car,L=this.now,h=L.hoop;g.left=this.t;
  if(this.wait>0){if((this.wait-=dt)>0)return false;this.i++;if(this.i>=SHOTS.length){this.i=SHOTS.length-1;return true}this.place();return false}
  if(this.end>0){if((this.end-=dt)<=0)this.pay();return false}
  if(!c.air)this.t=Math.max(0,this.t-dt);
  /* through the hoop: the middle of the car crosses its plane inside the ring */if(h){const s=(c.p[0]-h[0])*this.sd+(c.p[2]-h[2])*this.cd,o=(c.p[0]-h[0])*this.cd-(c.p[2]-h[2])*this.sd;if(this.last!=null&&this.last<0&&s>=0&&!this.thru&&Math.hypot(o,c.p[1]-h[1])<h[3]){this.thru=true;this.hoop.material=this.M.got;g.on('hoop',HOOP)}this.last=s}
  if(this.t<=0&&!c.air)this.pay();return false}
}
