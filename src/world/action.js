// Things to hit on a circuit: side ramps, the boost strips inside loops and corkscrews, and nitro bottles. One draw call for each kind.
import * as THREE from 'three';import {pbr} from '../render/assets.js';import {LITE} from '../core/quality.js';import {matte,shiny} from '../render/cheap.js';import {RAMP} from './ring.js';import {settle,hits} from './cans.js';import {MoverView} from './moverview.js';
const lip=t=>t*t*(1.55-.55*t);
class G{constructor(){this.p=[];this.u=[]}
 quad(a,b,c,d,ua=[0,0],ub=[1,0],uc=[1,1],ud=[0,1]){this.p.push(...a,...b,...c,...a,...c,...d);this.u.push(...ua,...ub,...uc,...ua,...uc,...ud)}
 done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.computeVertexNormals();return g}}
let hs=null;const highSign=()=>{if(hs)return hs;const c=document.createElement('canvas');c.width=512;c.height=112;const x=c.getContext('2d');x.fillStyle='#14122c';x.fillRect(0,0,512,112);x.fillStyle='#e8173a';x.beginPath();x.moveTo(0,0);x.lineTo(118,0);x.lineTo(92,112);x.lineTo(0,112);x.fill();x.strokeStyle='#fff';x.lineWidth=13;x.lineJoin='miter';for(const y of[64,92]){x.beginPath();x.moveTo(20,y);x.lineTo(50,y-34);x.lineTo(80,y);x.stroke()}x.fillStyle='#fff';x.font='italic 700 74px "Barlow Semi Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('HIGH ROAD',308,60);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return hs=new THREE.MeshBasicMaterial({map:t})};
export class Action{
 constructor(w){this.w=w;this.g=new THREE.Group();this.t=0;const neon=!!w.def.neon;
  // point on the road: s along, t to the left, h above
  const at=(s,t,h)=>{const a=w.at(s);return[0,1,2].map(e=>a.p[e]+a.L[e]*t+a.N[e]*h)};
  const pad=this.pad=shiny({color:neon?0x9fdcff:0x6a35e8,emissive:neon?0x58c4ff:0x5a22e0,emissiveIntensity:.9,roughness:.45,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  this.uT={value:0};pad.onBeforeCompile=s=>{s.uniforms.uT=this.uT;s.vertexShader='varying vec2 vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=uv;');s.fragmentShader='varying vec2 vS;uniform float uT;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=.45+1.5*pow(.5+.5*sin(vS.x*1.2-uT*11.),4.);')};
  const P=new G(),chev=(s,t,hw,h=()=>.035)=>{for(const k of[1,-1]){const a=[s+1.5,t],b=[s,t+k*hw],c=[s-1,t+k*hw],d=[s+.5,t],q=[a,b,c,d].map(([x,y])=>at(x,y,h(x))),u=[a,b,c,d].map(([x])=>[x,0]);k>0?P.quad(...q,...u):P.quad(q[3],q[2],q[1],q[0],u[3],u[2],u[1],u[0])}};
  for(const b of w.strips)for(let s=b.s0+1;s<b.s1-1;s+=3)chev(s,b.t,2.1);
  // ramps: curved steel plate with skirts, painted edges and arrows
  const D=new G(),E=new G(),S=new G(),N=8;for(const r of w.ramps){const H=u=>r.h*lip(u);for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,sa=r.s0+a*r.len,sb=r.s0+b*r.len,ha=H(a)+.02,hb=H(b)+.02,L=r.t+r.hw,R=r.t-r.hw,e=.22;
     D.quad(at(sa,L-e,ha),at(sa,R+e,ha),at(sb,R+e,hb),at(sb,L-e,hb),[0,a*r.len],[4,a*r.len],[4,b*r.len],[0,b*r.len]);
     for(const[x,y]of[[L,L-e],[R+e,R]])E.quad(at(sa,x,ha+.03),at(sa,y,ha+.03),at(sb,y,hb+.03),at(sb,x,hb+.03));
     E.quad(at(sa,L,ha-.10),at(sa,L,ha+.03),at(sb,L,hb+.03),at(sb,L,hb-.10));E.quad(at(sa,R,ha+.03),at(sa,R,ha-.10),at(sb,R,hb-.10),at(sb,R,hb+.03));
     S.quad(at(sa,L-.05,-.05),at(sa,L-.05,ha-.06),at(sb,L-.05,hb-.06),at(sb,L-.05,-.05),[sa,0],[sa,ha],[sb,hb],[sb,0]);S.quad(at(sa,R+.05,ha-.06),at(sa,R+.05,-.05),at(sb,R+.05,-.05),at(sb,R+.05,hb-.06),[sa,ha],[sa,0],[sb,0],[sb,hb])}
    const e=r.s0+r.len,h=H(1),L=r.t+r.hw,R=r.t-r.hw;S.quad(at(e,L-.05,-.05),at(e,L-.05,h),at(e,R+.05,h),at(e,R+.05,-.05),[0,0],[0,h],[4,h],[4,0]);E.quad(at(e+.01,L,h-.16),at(e+.01,L,h+.05),at(e+.01,R,h+.05),at(e+.01,R,h-.16));
    for(let s=r.s0+2.5;s<e-1.6;s+=3)chev(s,r.t,1.25,x=>H((x-r.s0)/r.len)+.03)}
  // high roads: a raised lane along one side. Five old circuits have the lane in their model file, here every one gets bright edges, arrows and a sign, so it is seen in time
  const HE=new G(),baked=!w.def.own&&['lagoon','docks','works','foundry','canyon'].includes(w.id||w.def.id);for(const r of w.decks||[]){const H=x=>{const e=Math.min(1,Math.max(0,x/r.up));return r.h*e*e*(3-2*e)},L=r.t+r.hw,R=r.t-r.hw,q=[];for(let x=0;x<r.up;x+=2)q.push(x);for(let x=r.up;x<r.len;x+=4)q.push(x);q.push(r.len);
   for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],sa=r.s0+a,sb=r.s0+b,ha=H(a)+.03,hb=H(b)+.03;if(!baked){D.quad(at(sa,L,ha),at(sa,R,ha),at(sb,R,hb),at(sb,L,hb),[0,a],[5,a],[5,b],[0,b]);S.quad(at(sa,L,-.05),at(sa,L,ha),at(sb,L,hb),at(sb,L,-.05),[sa,0],[sa,ha],[sb,hb],[sb,0]);S.quad(at(sa,R,ha),at(sa,R,-.05),at(sb,R,-.05),at(sb,R,hb),[sa,ha],[sa,0],[sb,0],[sb,hb])}
     for(const[x,y]of[[L,L-.26],[R+.26,R]])HE.quad(at(sa,x,ha+.05),at(sa,y,ha+.05),at(sb,y,hb+.05),at(sb,x,hb+.05));for(const[x,k]of[[L+.02,1],[R-.02,0]]){const c=[at(sa,x,ha-.22),at(sa,x,ha+.05),at(sb,x,hb+.05),at(sb,x,hb-.22)];k?HE.quad(...c):HE.quad(c[1],c[0],c[3],c[2])}}
   const e=r.s0+r.len,h=H(r.len)+.03;if(!baked)S.quad(at(e,L,-.05),at(e,L,h),at(e,R,h),at(e,R,-.05),[0,0],[0,h],[4,h],[4,0]);for(let x=3;x<r.up+14;x+=4.5)chev(r.s0+x,r.t,1.5,y=>H(y-r.s0)+.07);
   // the sign over the foot of the lane
   const A=w.at(r.s0-3),p=at(r.s0-3,r.t,0),n=new THREE.Group(),pole=new THREE.CylinderGeometry(.09,.11,5.9,8),steel=shiny({color:0x2c2f45,roughness:.5,metalness:.5});for(const k of[2.75,-2.75]){const m=new THREE.Mesh(pole,steel);m.position.set(k,2.95,0);n.add(m)}const b=new THREE.Mesh(new THREE.BoxGeometry(5.7,1.25,.14),[steel,steel,steel,steel,steel,highSign()]);b.position.y=5.3;n.add(b);n.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(...A.L),new THREE.Vector3(...A.N),new THREE.Vector3(...A.T)).setPosition(...p));this.g.add(n)}
  const plate=pbr('concrete',{color:neon?0x2b2c44:0x4a4d63,roughness:.55,metalness:.35}),edge=shiny({color:0xd9d3e6,roughness:.5}),side=shiny({color:neon?0x191a2b:0x2c2f45,roughness:.6,metalness:.4,side:THREE.DoubleSide});
  if(neon){edge.emissive.set(0x58c4ff);edge.emissiveIntensity=LITE?.8:1.3}
  const add=(g,m,cast)=>{if(!g.p.length)return;const o=new THREE.Mesh(g.done(),m);o.castShadow=cast&&!LITE;o.receiveShadow=true;o.frustumCulled=false;this.g.add(o)};add(D,plate,true);add(E,edge,false);add(S,side,true);add(P,pad,false);add(HE,new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,.10,.24),side:THREE.DoubleSide}),false);
  // bottles: a steel cylinder with a collar and valve, turned on a lathe
  const pf=[[0,-.42],[.10,-.42],[.135,-.38],[.14,-.33],[.14,.16],[.13,.24],[.095,.31],[.05,.35],[.05,.40],[.075,.40],[.075,.455],[.03,.47],[.03,.53],[0,.53]].map(([x,y])=>new THREE.Vector2(x,y)),bg=new THREE.LatheGeometry(pf,LITE?14:24);
  const bm=shiny({color:0xffffff,roughness:.26,metalness:.8,envMapIntensity:1.6});bm.onBeforeCompile=s=>{s.vertexShader='varying float vY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvY=position.y;');s.fragmentShader='varying float vY;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float b=step(-.16,vY)*step(vY,.06),n=step(.33,vY);diffuseColor.rgb=mix(mix(vec3(.03,.10,.62),vec3(.62,.56,.78),b),vec3(.78,.56,.22),n);}').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*.38;')};
  this.mv=new MoverView(w,pad);this.g.add(this.mv.g);
  this.c=settle(w);this.m=new THREE.InstancedMesh(bg,bm,Math.max(1,this.c.length));this.m.count=this.c.length;this.m.frustumCulled=false;this.g.add(this.m);this.X=new THREE.Matrix4();this.Q=new THREE.Quaternion();this.q2=new THREE.Quaternion();this.V=new THREE.Vector3();this.K=new THREE.Vector3();this.U=new THREE.Vector3(0,1,0);this.Z=new THREE.Vector3(1,0,.2).normalize();this.spin()}
 reset(){for(const c of this.c)c.off=0}
 night(n){this.pad.emissiveIntensity=n>.3?1.5:.9}
 spin(){this.q2.setFromAxisAngle(this.U,this.t*2.4).multiply(this.Q.setFromAxisAngle(this.Z,.32));this.c.forEach((c,i)=>{const k=c.off?0:1.55;this.m.setMatrixAt(i,this.X.compose(this.V.set(c.p[0],c.p[1]+Math.sin(this.t*2+i)*.08,c.p[2]),this.q2,this.K.set(k,k,k)))});this.m.instanceMatrix.needsUpdate=true}
 // moves the bottles; returns how many the player picked up this frame
 step(dt,me){this.t+=dt;this.uT.value=this.t;let n=0;const p=me.p;for(const c of this.c){if(c.off){c.off+=dt;if(c.off>12&&(c.p[0]-p[0])**2+(c.p[1]-p[1])**2+(c.p[2]-p[2])**2>40000)c.off=0;continue}if(hits(c,me,dt)){c.off=1e-3;n++}}this.spin();return n}
}
