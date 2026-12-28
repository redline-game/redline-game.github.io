// The fighting arenas: a bowl of worn concrete high above the ground, a low wall with gaps, and in one of them a hole in the middle.
import * as THREE from 'three';import {pbr} from '../render/assets.js';import {fogPatch} from '../render/gfx.js';import {ECO,LITE} from '../core/quality.js';import {wrap} from '../core/util.js';
import {buildMap,moveMap,loadFor,joinStill,freeMap} from './arenamaps.js';
const PI=Math.PI;
export class Arena{
 constructor(A,sim,kind){this.kind=kind;this.uT={value:0};this.A=A;this.sim=sim;this.scene=new THREE.Group();this.own=[]}
 mesh(P,U,I,m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(U)g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.receiveShadow=true;this.scene.add(o);this.own.push(g);return o}
 // a band that follows the floor, from radius r0 to r1 and angle a0 to a1
 band(r0,r1,a0,a1,m,up=.025,nr=1,uv=0){const na=Math.max(2,Math.ceil((a1-a0)*(ECO?14:22))),P=[],U=[],I=[];for(let i=0;i<=nr;i++)for(let j=0;j<=na;j++){const r=r0+(r1-r0)*i/nr,a=a0+(a1-a0)*j/na,x=Math.sin(a)*r,z=Math.cos(a)*r;P.push(x,this.sim.h(x,z)+up,z);U.push(uv?x/uv:0,uv?z/uv:0)}for(let i=0;i<nr;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+1,c=a+na+1,d=c+1;I.push(a,c,b,b,c,d)}return this.mesh(P,U,I,m)}
 async load(){this.M=await loadFor(this.kind);return this}
 move(dt,eye){moveMap(this,this.kind,this.sim,dt,eye)}
 build(){if(this.A.floor){buildMap(this,this.kind,this.M);fogPatch(this.scene);return this}const A=this.A,T=2*PI,flat=c=>new THREE.MeshBasicMaterial({color:c}),floor=pbr('concrete',{color:0xe2dfea}),top=A.rise;
  this.band(A.pit||.01,A.R+.35,0,T,floor,0,ECO?14:22,7).name='floor';
  // rings painted on the floor, violet inside, red at the edge
  const paint=c=>pbr('concrete',{color:c,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),vio=paint(0x7a4fd8),red=paint(0xe0203c),pale=paint(0xffffff),seam=paint(0x4a4756);/* joints between the slabs */for(let r=A.pit?A.pit+7:3.2;r<A.R-1;r+=5.3)this.band(r,r+.09,0,T,seam,.015,1,7);for(let i=0;i<16;i++)this.band(A.pit?A.pit+3.7:6.7,A.R,i*T/16+.1,i*T/16+.1035,seam,.015,ECO?6:10,7);this.band(A.flat-.7,A.flat,0,T,vio,.025,1,7);this.band(A.pit?A.pit+3.4:6.4,A.pit?A.pit+3.7:6.7,0,T,pale,.025,1,7);
  if(A.pit)for(let i=0;i<18;i++)this.band(A.pit+.1,A.pit+1.5,i*T/18,i*T/18+T/36,red,.025,1,7);else for(let i=0;i<4;i++)this.band(6.9,A.flat-1,i*PI/2+PI/4-.012,i*PI/2+PI/4+.012,pale,.025,3,7);
  // the open gaps are marked in red, so nobody drives out by mistake
  for(const[m,w]of A.gaps){const n=Math.max(3,Math.round(w*14));for(let i=0;i<n;i++)this.band(A.R-3.1,A.R+.3,m-w+2*w*i/n,m-w+2*w*(i+.55)/n,red,.03,3,7)}
  // the wall between the gaps: concrete with a lit edge on top
  const cuts=[...A.gaps].sort((a,b)=>a[0]-b[0]),wall=[pbr('concrete',{color:0xd42038}),pbr('concrete',{color:0xf1eff6})],lit=[flat(0x8a4bff),flat(0xff2a48)];cuts.forEach(([m,w],i)=>{const q=cuts[(i+1)%cuts.length],a0=m+w,a1=(i+1<cuts.length?q[0]:q[0]+T)-q[1];if(a1-a0<.05)return;const n=Math.ceil((a1-a0)*(ECO?12:20)),P=[],U=[],II=[[],[]],H=1.5,prof=[[A.R,-.3],[A.R+.12,H],[A.R+.75,H],[A.R+.85,-.9]];
   for(let j=0;j<=n;j++){const a=a0+(a1-a0)*j/n;prof.forEach(([r,y],k)=>{P.push(Math.sin(a)*r,top+y,Math.cos(a)*r);U.push(a*A.R/4,k*.5)})}/* red and white blocks, like the barriers on the circuits */for(let j=0;j<n;j++)for(let k=0;k<3;k++){const a=j*4+k,b=a+1,c=a+4,d=c+1;II[(j>>1)%2].push(a,b,c,b,d,c)}/* ends */for(const j of[0,n]){const a=j*4,I=II[(Math.max(0,j-1)>>1)%2];j?I.push(a,a+1,a+2,a,a+2,a+3):I.push(a,a+2,a+1,a,a+3,a+2)}II.forEach((I,k)=>{if(!I.length)return;wall[k].side=THREE.DoubleSide;const o=this.mesh(P,U,I,wall[k]);o.castShadow=!LITE});
   const hP=[],hI=[];for(let j=0;j<=n;j++){const a=a0+(a1-a0)*j/n;for(const r of[A.R+.2,A.R+.62])hP.push(Math.sin(a)*r,top+H+.02,Math.cos(a)*r)}for(let j=0;j<n;j++){const a=j*2;hI.push(a,a+2,a+1,a+1,a+2,a+3)}lit[i%2].side=THREE.DoubleSide;this.mesh(hP,null,hI,lit[i%2])});
  // the sides, the shaft of the hole, and the ground far below
  const tube=(r0,y0,r1,y1,m,side)=>{const g=new THREE.CylinderGeometry(r0,r1,y0-y1,ECO?40:72,1,true);g.translate(0,(y0+y1)/2,0);m.side=side;const o=new THREE.Mesh(g,m);this.scene.add(o);this.own.push(g);return o};
  const dark=pbr('concrete',{color:0x8a8798});tube(A.R+.35,top,A.R-9,-20,dark,THREE.FrontSide);if(A.pit){const s=pbr('concrete',{color:0x2a2838});tube(A.pit,0,A.pit+.4,-20,s,THREE.BackSide);const g=new THREE.CircleGeometry(A.pit+.4,32).rotateX(-PI/2).translate(0,-12,0),o=new THREE.Mesh(g,flat(0x12060c));this.scene.add(o);this.own.push(g)}
  const gg=new THREE.CircleGeometry(900,48).rotateX(-PI/2).translate(0,-20,0),gu=gg.attributes.uv;for(let i=0;i<gu.count;i++)gu.setXY(i,gu.getX(i)*70,gu.getY(i)*70);const G=new THREE.Mesh(gg,pbr(A.land||'rock',{color:0xb9b4c8}));this.scene.add(G);this.own.push(G.geometry);joinStill(this);fogPatch(this.scene);return this}
 dispose(){freeMap(this)}
}
