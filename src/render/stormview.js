// What a storm looks like: clouds that close over the sky, drops, flakes or sand in the air, and distant lightning. Two draw calls.
import * as THREE from 'three';import {noiseTex} from './assets.js';import {fogU} from './gfx.js';import {LITE,ECO} from '../core/quality.js';import {S} from '../game/store.js';
const N=ECO?620:LITE?1000:2200,BX=[34,18,34];
export class StormView{
 constructor(scene){const g=this.g=new THREE.Group();g.visible=false;scene.add(g);
  // a lid of cloud in front of the sky and behind everything else
  const cu=this.cu={nT:{value:noiseTex()},uT:{value:0},k:{value:0},fl:{value:new THREE.Vector4()},cF:fogU.uFogC,cB:{value:new THREE.Color()},cD:{value:new THREE.Color()}};
  this.sky=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,uniforms:cu,
   vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}',
   fragmentShader:`varying vec3 d;uniform sampler2D nT;uniform float uT,k;uniform vec4 fl;uniform vec3 cF,cD,cB;
void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec2 p=n.xz/(y+.16);float a=texture2D(nT,p*.020+vec2(uT*.0011,uT*.0006)).g,b=texture2D(nT,p*.057-vec2(uT*.0019,-uT*.0008)).g,c=a*.66+b*.34;
 float o=smoothstep(.70-k*.82,.92-k*.82,c)*smoothstep(0.,.06,k);
 vec3 col=mix(cD,cB*1.12,smoothstep(.34,.64,c)*.72);col=mix(col,cF,exp(-y*7.));o=mix(o,smoothstep(0.,.8,k),exp(-y*9.));
 float s=max(0.,dot(normalize(vec3(n.x,.25,n.z)),fl.xyz));col+=vec3(.62,.70,1.)*fl.w*(.15+s*s*s*1.1)*(.35+c);
 gl_FragColor=vec4(col,o);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}));this.sky.frustumCulled=false;this.sky.renderOrder=-1;g.add(this.sky);
  // the drops: thin cards that lie along their way through the air as the camera sees it
  const G=new THREE.InstancedBufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));G.setIndex([0,1,2,2,1,3]);const I=new Float32Array(N*4);for(let i=0;i<I.length;i++)I[i]=Math.random();G.setAttribute('inst',new THREE.InstancedBufferAttribute(I,4));G.instanceCount=N;
  const u=this.u={uP:{value:new THREE.Vector3()},uC:{value:new THREE.Vector3()},uS:{value:new THREE.Vector3()},uW:{value:.01},uR:{value:0},uN:{value:0},uA:{value:0},uK:{value:new THREE.Color()}};
  this.fall=new THREE.Mesh(G,new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,fog:false,uniforms:u,
   vertexShader:`attribute vec4 inst;uniform vec3 uP,uC,uS;uniform float uW,uR,uN,uA;varying vec2 q;varying float f;
void main(){vec3 B=vec3(${BX.map(x=>x.toFixed(1)).join()});vec3 p=mod(inst.xyz*B+uP*(.82+.36*inst.w)-uC,B)-B*.5+uC;vec3 a=(viewMatrix*vec4(p,1.)).xyz,b=(viewMatrix*vec4(p-uS*(.6+.8*inst.w),1.)).xyz;q=position.xy;f=0.;
 gl_Position=vec4(2.,2.,2.,1.);if(inst.w>uN||a.z>-1.1||b.z>-.6)return;
 vec2 t=b.xy/-b.z-a.xy/-a.z;float l=length(t);t=l>1e-5?t/l:vec2(0.,1.);vec2 s=vec2(-t.y,t.x);float w=max(uW*(.6+.8*inst.x),-a.z*.0014);
 vec3 v=mix(a,b,position.y);if(uR>.5)v.xy+=t*w*(position.y*2.-1.);v.xy+=s*position.x*w;
 f=uA*smoothstep(1.1,3.,-a.z)*smoothstep(26.,15.,-a.z);gl_Position=projectionMatrix*vec4(v,1.);}`,
   fragmentShader:`uniform vec3 uK;uniform float uR;varying vec2 q;varying float f;void main(){float r=uR>.5?smoothstep(1.,.35,length(vec2(q.x,q.y*2.-1.))):(1.-q.x*q.x)*smoothstep(0.,.35,q.y)*smoothstep(1.,.5,q.y);float a=f*r;if(a<.01)discard;gl_FragColor=vec4(uK,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}));this.fall.frustumCulled=false;this.fall.renderOrder=6;g.add(this.fall);
  this.lp=new THREE.Vector3();this.vel=new THREE.Vector3();this.t=0}
 set(q){this.q=q;this.warm=false;this.g.visible=!!q;if(!q)return;this.t=0;this.lp.set(0,0,0);this.u.uW.value=q.wide;this.u.uR.value=q.round?1:0;this.u.uP.value.set(0,0,0)}
 // k strength, fl flash, roof: 1 inside a tunnel
 step(dt,cam,k,flash,roof){const q=this.q,u=this.u,c=this.cu;if(!q)return;this.g.visible=!this.warm||k>.004;this.t+=dt;c.uT.value=this.t;c.k.value=k;{const F=fogU.uFogC.value,l=F.r*.3+F.g*.55+F.b*.15;c.cB.value.setRGB(l*q.tint[0],l*q.tint[1],l*q.tint[2]);c.cD.value.copy(c.cB.value).multiplyScalar(.34)}
  const m=S.set.motion>0?1:.25;if(flash)c.fl.value.set(Math.sin(flash.a),.25,Math.cos(flash.a),flash.v*m*.9);else c.fl.value.w=0;
  const v=this.vel,p=cam.position;if(dt>0){const j=p.distanceTo(this.lp);if(j<12&&dt<.12)v.copy(p).sub(this.lp).divideScalar(dt).clampLength(0,95);this.lp.copy(p)}
  const P=u.uP.value,B=BX;P.x+=q.v[0]*dt;P.y+=q.v[1]*dt;P.z+=q.v[2]*dt;/* the way is multiplied per drop, so it is taken back seldom, when it has gone far */if(Math.abs(P.y)>4000||Math.abs(P.x)>4000)P.set(0,0,0);
  const f=cam.getWorldDirection(this._f||(this._f=new THREE.Vector3()));u.uC.value.copy(p).addScaledVector(f,B[0]*.36);
  u.uS.value.set(q.v[0]-v.x*.8,q.v[1]-v.y*.8,q.v[2]-v.z*.8).multiplyScalar(q.len);u.uN.value=k*q.n;u.uA.value=q.a*Math.min(1,k*2)*(1-(this.rf=(this.rf||0)+(roof-(this.rf||0))*Math.min(1,dt*9)));
  const F=fogU.uFogC.value,l=Math.max(.035,(F.r+F.g+F.b)/3)*2.1;u.uK.value.setRGB(q.col[0]*l,q.col[1]*l,q.col[2]*l);this.fall.visible=!this.warm||u.uA.value>.01}
}
