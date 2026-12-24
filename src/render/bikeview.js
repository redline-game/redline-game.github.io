// Downhill race bike: turning fork that really slides, swingarm, spinning wheels and cranks, and a rider who pedals, crouches, hangs off the back and leans.
import * as THREE from 'three';import {model} from './assets.js';import {Rider,vertexPaint} from './rider.js';import {clamp,damp,lerp} from '../core/util.js';import {LITE} from '../core/quality.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),R=.348,HA=29.5*Math.PI/180,AX=V(0,Math.cos(HA),-Math.sin(HA)),HEAD=V(0,.99,.275),BB=V(0,.333,-.12),PV=V(0,.40,-.10),REAR=V(0,R,-.575),FRONT=V(0,R,.68),CR=.135,A0=.598,GRIP=V(.375,1.025,.285);
export class BikeView{
 constructor(){this.g=new THREE.Group();this.g.rotation.order='YXZ'}
 async load(plain){const src=(await model('dh')).clone(true);src.updateMatrixWorld(true);const mat=this.mat=vertexPaint(THREE.DoubleSide,1.3);const part=(n,at,p)=>{const o=src.getObjectByName(n);o.updateWorldMatrix(true,false);const m=o.matrixWorld.clone();m.premultiply(new THREE.Matrix4().makeTranslation(-at.x,-at.y,.68-at.z));o.removeFromParent();m.decompose(o.position,o.quaternion,o.scale);const s=new THREE.Group();s.add(o);p.add(s);s.position.copy(at);o.traverse(q=>{if(q.isMesh){q.material=mat;q.castShadow=true;q.receiveShadow=true;q.frustumCulled=false}});return s};
  const g=this.g;part('DH_bd',V(0,0,0),g);this.swing=part('DH_sw',PV,g);this.crank=part('DH_cr',BB,g);this.rear=part('DH_wr',REAR,this.swing);this.rear.position.sub(PV);const st=this.steer=new THREE.Group();st.position.copy(HEAD);g.add(st);const a=(n,at)=>{const s=part(n,at,st);s.position.sub(HEAD);return s};a('DH_st',V(0,0,0));this.low=a('DH_lo',V(0,0,0));this.front=a('DH_wf',FRONT);this.l0=this.low.position.clone();this.f0=this.front.position.clone();
  // light renderer: a plain ring throws the shadow of each wheel, the detailed wheel does not
  if(LITE)for(const w of[this.front,this.rear]){w.traverse(q=>{if(q.isMesh)q.castShadow=false});const t=new THREE.Mesh(new THREE.TorusGeometry(R-.03,.03,4,22).rotateY(Math.PI/2),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));t.castShadow=true;w.add(t)}
  const arms=this.arms=new THREE.Group();g.add(arms);this.home=arms;if(!plain){this.r=await new Rider().load();arms.add(this.r.g);const s=this.s={st:.5,cr:0,bk:0,sd:0,lk:0,air:0};this.t=0;this.body(0,{})}
  return this}
 paint(h){this.mat.userData.p.value.set(h);this.r?.paint.value.set(h)}
 ghost(m){this.g.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=false}})}
 // s: {x,y,z,yaw,pitch,lean,steer,fx,rx,roll,crank}
 pose(s){const g=this.g;g.position.set(s.x,s.y,s.z);g.rotation.set(-s.pitch,s.yaw,-s.lean);this.tk=s.steer;this.steer.quaternion.setFromAxisAngle(AX,s.steer);const f=clamp(s.fx-.06,-.05,.17);this.low.position.copy(this.l0).addScaledVector(AX,f);this.front.position.copy(this.f0).addScaledVector(AX,f);this.front.rotation.x=this.rear.rotation.x=s.roll%6.2832;const y=clamp(s.rx-.06,-.04,.12);this.swing.rotation.x=y/.475;this.ph=(s.crank||0)-A0*0;this.crank.rotation.x=this.ph-A0;this.squat=f+y}
 // what the rider is doing. i: {v,pedal,brake,lean,steer,air,pull,pr,fell}
 body(dt,i){if(!this.r)return;const s=this.s,a=i.air>.06?1:0,ped=i.pedal||0;this.t+=dt;const sq=clamp((this.squat||0)*3.4,-.4,1);s.air=damp(s.air,a,10,dt);s.st=damp(s.st,ped>.05?.75:clamp((i.v||0)/6,.35,1),5,dt);s.cr=damp(s.cr,clamp(sq*.9+(i.v>10&&!ped?.35:.12)+(a?(Math.abs(i.pr||0)>2.5?1:.3):0)+(i.hop||0),0,1.1),14,dt);s.bk=damp(s.bk,clamp((i.brake||0)*.85+(i.pull?1:0)+(a?.25:0)-(ped>.05?.45:0),-.6,1.1),8,dt);s.sd=damp(s.sd,clamp(-(i.lean||0)*.8,-.6,.6),9,dt);s.lk=damp(s.lk,clamp((i.steer||0)*1.4,-.7,.7),7,dt);
  const ph=this.ph||0,bob=ped>.05?Math.sin(ph*2)*.018:0,hips=V(s.sd*.12+(ped>.05?Math.sin(ph)*.03:0),1.10+s.st*.06-s.cr*.20-Math.max(0,s.bk)*.07+bob,-.40-s.bk*.17-s.cr*.05);const q=[];const feet=[1,-1].map(k=>{const p=ph+(k>0?Math.PI:0);q.push(ped>.05?-.03*Math.sin(p):.025);return V(k*.135,BB.y-CR*Math.sin(p)+.135,BB.z+CR*Math.cos(p)-.09)});
  const grips=[1,-1].map(k=>V(GRIP.x*k,GRIP.y,GRIP.z).sub(HEAD).applyAxisAngle(AX,this.tk||0).add(HEAD));const bend=.55+s.cr*.32+Math.max(0,-s.bk)*.15-Math.max(0,s.bk)*.02;this.r.pose({hips,bend,curl:-.16+s.cr*.10,side:s.sd*.32,look:s.lk,nod:.02+s.cr*.06,grips,feet,toe:q})}
 // thrown off: the rider leaves the bike and tumbles on their own
 toss(scene){const r=this.r;if(!r||this.off)return;this.off=1;scene.attach(this.arms)}
 back(){if(!this.off)return;this.off=0;this.g.add(this.arms);this.arms.position.set(0,0,0);this.arms.quaternion.identity();this.arms.scale.setScalar(1)}
}
