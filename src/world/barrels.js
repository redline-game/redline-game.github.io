// Barrels standing on the circuits. Any car that touches one sends it flying; they stand up again a little later, out of sight.
import * as THREE from 'three';import {HALF} from './ring.js';import {rng} from '../core/util.js';import {LITE} from '../core/quality.js';
const R=.34,Hh=.46;
export class Barrels{
 constructor(w,src){this.w=w;const r=rng(9),L=[];const put=(s,t)=>{const a=w.at(s);if(a.f||a.N[1]<.9)return;L.push([0,1,2].map(i=>a.p[i]+a.L[i]*t))};
  for(const f of w.feat){const L0=f.s1-f.s0;if(f.t==='swerve')for(let k=0;k*74<L0;k++){const s=f.s0+k*74+37,i=Math.floor(s/2)%w.n,sd=Math.sign(w.K[i])||1;for(let q=0;q<5;q++)put(s-8+q*4,sd*(HALF-1.5-(q%2)*1.1))}
   if(f.t==='waves')for(let q=0;q<3;q++){const sd=r()<.5?1:-1;put(f.s0+33+q*66,sd*(HALF-1.4));put(f.s0+34.2+q*66,sd*(HALF-2.4))}}
  // small groups at the outside of some corners
  let last=-200;for(let i=0;i<w.n;i++){if(i*2-last<260||Math.abs(w.K[i])<.02||w.F[i])continue;last=i*2;const sd=-Math.sign(w.K[i]);for(let q=0;q<4;q++)put(i*2+q*1.3,sd*(HALF-1.2-(q%2)*.8))}
  this.b=L.map(p=>({h:p,p:[...p],v:[0,0,0],w:0,ax:[1,0,0],t:0,q:new THREE.Quaternion()}));
  src.updateWorldMatrix(true,true);let M;src.traverse(o=>{if(o.isMesh)M=o});const g=M.geometry.clone().applyMatrix4(M.matrixWorld);g.computeBoundingBox();const bb=g.boundingBox,k=.92/(bb.max.y-bb.min.y);g.translate(-(bb.min.x+bb.max.x)/2,-(bb.min.y+bb.max.y)/2,-(bb.min.z+bb.max.z)/2);g.scale(k,k,k);
  this.m=new THREE.InstancedMesh(g,M.material,Math.max(1,L.length));this.m.count=0;this.see=new Int32Array(L.length).fill(-1);this.at=-1;this.m.castShadow=!LITE;this.m.receiveShadow=true;this.m.frustumCulled=false;this.X=new THREE.Matrix4();this.V=new THREE.Vector3();this.one=new THREE.Vector3(1,1,1);this.dq=new THREE.Quaternion();this.reset()}
 /* only the barrels near the car are drawn: see[i] is the drawing slot of barrel i, or -1 */
 cull(p){const L=[],far=LITE?19600:62500;this.b.forEach((b,i)=>{const x=b.p[0]-p[0],y=b.p[1]-p[1],z=b.p[2]-p[2];this.see[i]=-1;if(x*x+y*y+z*z<far){this.see[i]=L.length;L.push(i)}});this.m.count=L.length;this.m.visible=L.length>0;for(const i of L)this.set(i)}
 set(i){const b=this.b[i],k=this.see[i];if(k<0)return;this.m.setMatrixAt(k,this.X.compose(this.V.set(b.p[0],b.p[1]+Hh,b.p[2]),b.q,this.one));this.m.instanceMatrix.needsUpdate=true}
 reset(){this.b.forEach((b,i)=>{b.p=[...b.h];b.v=[0,0,0];b.t=0;b.q.identity();this.set(i)});this.at=-1}
 // returns how hard the player hit something this frame, or 0
 step(dt,me,others){let hit=0;const cp=this.eye||me.p;this.at-=dt;if(this.at<0||Math.abs(cp[0]-this.lx)+Math.abs(cp[2]-this.lz)>30){this.at=.25;this.lx=cp[0];this.lz=cp[2];this.cull(cp)}const near=c=>{const p=c.p,v=c.v,sp=Math.hypot(v[0],v[1],v[2]);if(sp<3)return;for(const b of this.b){if(b.t)continue;const dx=b.p[0]-p[0],dy=b.p[1]-p[1],dz=b.p[2]-p[2],d2=dx*dx+dz*dz;if(d2>30||dy>1.6||dy<-1.8)continue;const l=Math.hypot(v[0],v[2])||1,fx=v[0]/l,fz=v[2]/l,a=dx*fx+dz*fz,s=dx*fz-dz*fx;if(a<-2.2||a>2.3+sp*dt||Math.abs(s)>1.15+R)continue;
     const k=.75+Math.random()*.35;b.v=[v[0]*k+fz*s*3,2.2+sp*.07+Math.random()*1.5,v[2]*k-fx*s*3];b.ax=[fz,Math.random()*.4,-fx];b.w=4+sp*.25;b.t=1e-3;if(c===me){hit=Math.max(hit,sp);v[0]*=.988;v[2]*=.988}}};
  near(me);if(others)for(const r of others.values())if(r.seen)near(r.p);
  this.b.forEach((b,i)=>{if(!b.t)return;b.t+=dt;if(b.t>9){const dx=b.h[0]-me.p[0],dz=b.h[2]-me.p[2];if(dx*dx+dz*dz>14400){b.p=[...b.h];b.t=0;b.q.identity();this.set(i)}return}
   b.v[1]-=14*dt;for(let e=0;e<3;e++)b.p[e]+=b.v[e]*dt;const q=this.w.project(b.p[0],b.p[1],b.p[2],b.i??-1);b.i=q.i;let g=-1e9;if(q.f!==1&&Math.abs(q.t)<HALF+.3&&q.h>-1.5&&q.h<30)g=b.p[1]-q.h;g=Math.max(g,this.w.height(b.p[0],b.p[2]));
   if(Math.abs(q.t)>HALF-.4&&Math.abs(q.t)<HALF+1&&q.h<1){const vn=b.v[0]*q.L[0]+b.v[2]*q.L[2];if(vn*q.t>0){b.v[0]-=1.5*vn*q.L[0];b.v[2]-=1.5*vn*q.L[2]}}
   if(b.p[1]<g-.1){b.p[1]=g-.1;if(b.v[1]<0)b.v[1]*=-.35;const f=Math.exp(-2.2*dt);b.v[0]*=f;b.v[2]*=f;b.w*=f}
   if(b.w>.05){this.V.set(...b.ax).normalize();b.q.premultiply(this.dq.setFromAxisAngle(this.V,b.w*dt))}this.set(i)});return hit}
}
