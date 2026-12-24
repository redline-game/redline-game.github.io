// The workshop behind the menus: a photographed garage projected onto walls and floor, with the real vehicles standing in it.
import * as THREE from 'three';import {clone as skin} from 'three/addons/utils/SkeletonUtils.js';import {model} from '../render/assets.js';import {PAINTS} from '../render/carview.js';import {S} from '../game/store.js';import {LITE} from '../core/quality.js';import {damp} from '../core/util.js';
const EYE=1.62,R=15,RAD=Math.PI/180;
const vs='varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
// the picture covers 176 x 112 degrees seen from the point where it was taken
const fs=`varying vec3 w;uniform sampler2D map;uniform float hq,al;void main(){vec3 d=normalize(w-vec3(0.,${EYE},0.));vec2 u=vec2(atan(-d.x,d.z)/${(176*RAD).toFixed(5)}+.5,(asin(d.y)+${(62*RAD).toFixed(5)})/${(112*RAD).toFixed(5)});vec3 c=texture2D(map,u).rgb;
 float far=length(w.xz);c*=mix(vec3(.80,.80,.95),vec3(.62,.60,.78),smoothstep(3.,15.,far));float pool=exp(-dot(w.xz-vec2(-1.,6.),w.xz-vec2(-1.,6.))*.035);if(w.y<.05)c*=.72+.5*pool;
 float a=al<1.?al-(1.-al)*1.6*smoothstep(5.,13.,far)*0.:1.;if(hq>.5)c=pow(c,vec3(2.2))*1.05;gl_FragColor=vec4(c,a);}`;
export class Garage{
 constructor(gfx){this.gfx=gfx;this.scene=new THREE.Group();this.grip=1;this.t=0;this.k=0;this.pull=0;this.track={project:()=>({i:0,s:0,t:0,y:0})}}
 async build(){const map=await new THREE.TextureLoader().loadAsync(`img/garage${LITE?'_lite':''}.webp`);map.minFilter=THREE.LinearMipmapLinearFilter;map.anisotropy=4;const u=()=>({map:{value:map},hq:{value:LITE?0:1},al:{value:1}});
  // walls and ceiling at arm's length of the camera point, floor flattened to the ground
  const P=[],I=[],A=88,B=48;for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=(-87.5+175*i/A)*RAD,e=(-61.5+111*j/B)*RAD,c=Math.cos(e);let x=-Math.sin(a)*c,y=Math.sin(e),z=Math.cos(a)*c;let k=R;if(y<0)k=Math.min(R,EYE/-y);P.push(x*k,y*k+EYE,z*k)}for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+1,c=a+A+1,d=c+1;I.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const back=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u(),side:THREE.DoubleSide,depthWrite:false,fog:false}));back.renderOrder=-10;back.frustumCulled=false;this.scene.add(back);
  // polished concrete: the same picture laid thinly over upside-down copies of the vehicles
  const fu=u();fu.al.value=.84;const floor=new THREE.Mesh(new THREE.PlaneGeometry(16,12).rotateX(-Math.PI/2).translate(-1,0,8),new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:fu,transparent:true,depthWrite:false,fog:false}));floor.renderOrder=.5;this.scene.add(floor);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(16,12).rotateX(-Math.PI/2).translate(-1,.004,8),new THREE.ShadowMaterial({opacity:.34,color:0x080a18}));sh.receiveShadow=true;sh.renderOrder=.8;this.scene.add(sh);
  this.mir=new THREE.Group();this.mir.scale.y=-1;this.scene.add(this.mir);
  // what stands around
  const put=async(n,x,z,h,k=1,y=0)=>{const o=(await model(n)).clone(true);o.position.set(x,y,z);o.rotation.y=h;o.scale.setScalar(k);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});this.scene.add(o);(this.props||=[]).push(o);return o};
  const ty=async(x,z,n)=>{const src=await model('old_tyre'),b=new THREE.Box3().setFromObject(src),s=b.getSize(new THREE.Vector3()),flat=s.x<s.z?'x':'z',t=Math.min(s.x,s.z),D=s.y,k=.66/D;for(let i=0;i<n;i++){const q=new THREE.Group(),o=src.clone(true);const c=b.getCenter(new THREE.Vector3());o.position.sub(c);const r=new THREE.Group();r.add(o);if(flat==='x')r.rotation.z=Math.PI/2;else r.rotation.x=Math.PI/2;q.add(r);q.scale.setScalar(k);q.rotation.y=i*1.7;q.position.set(x+Math.sin(i*4)*.03,t*k*(i+.5),z+Math.cos(i*3)*.03);q.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});this.scene.add(q);(this.props||=[]).push(q)}};
  await Promise.all([ty(2.35,9.5,4),ty(3.1,9.9,3),this.banner()]);this.dirty=true;return this}
 async banner(){try{await document.fonts.load('700 104px "Barlow Semi Condensed"')}catch{}const c=document.createElement('canvas');c.width=1024;c.height=300;const x=c.getContext('2d');x.fillStyle='#1a1d33';x.fillRect(0,0,1024,300);for(let i=0;i<9;i++){const g=x.createLinearGradient(i*128-40,0,i*128+60,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(0,0,0,.10)');x.fillStyle=g;x.fillRect(i*128-40,0,120,300)}x.fillStyle='#ece9f4';x.font='700 104px "Barlow Semi Condensed",sans-serif';x.letterSpacing='4px';x.fillText('REDLINE',150,138);x.fillText('FRONTIER',150,240);x.fillStyle='#d873b4';x.beginPath();const e=150+x.measureText('FRONTIER').width+22;x.moveTo(e,240);x.lineTo(e+30,240);x.lineTo(e+82,164);x.lineTo(e+52,164);x.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=LITE?THREE.NoColorSpace:THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(3.9,1.14),new THREE.MeshBasicMaterial({map:t,fog:false,toneMapped:false,color:0x9c99b2}));this.ban=m;m.position.set(-2.35,2.62,12.6);m.rotation.y=Math.PI;this.scene.add(m)}
 weather(){}
 ground(x,z,w,o){o.y=0;o.nx=0;o.ny=1;o.nz=0;o.mu=1;o.rr=.012;o.k=0}
 update(){}
 // where the chosen vehicle stands
 place(c){const x=-1.15,z=6.7,h=2.42;c.place(x,.55,z,h,0)}
 show(v){this.v=v;this.dirty=2;if(!matchMedia('(prefers-reduced-motion:reduce)').matches)this.k=1}
 mirror(){this.mir.clear();for(const v of[this.v]){if(!v)continue;const ao=v.ao,p=ao.parent;ao.removeFromParent();const o=v.rg?skin(v.g):v.g.clone(true);p.add(ao);o.visible=true;const kill=[];o.traverse(m=>{m.castShadow=false;if(m.isLight||m.isSprite)kill.push(m);if(m.isMesh&&m.material?.transparent)m.renderOrder=-1});for(const m of kill)m.removeFromParent();if(v.rg){o.traverse(m=>{if(m.isSkinnedMesh)m.visible=false})}this.mir.add(o)}}
 camera(C,dt){this.t+=dt;const m=S.set.motion,A=innerWidth/innerHeight;if(this.dirty&&--this.dirty<=0||this.dirty===true){this.dirty=0;if(this.v)this.mirror()}this.k=damp(this.k,0,3.2,dt);this.pull=damp(this.pull,this.close?1:0,3,dt);const s=this.t*m,wide=Math.max(0,1.5-A)*3.2;
  C.position.set(.25+Math.sin(s*.13)*.55-this.k*1.7,1.22+Math.sin(s*.09)*.07+this.k*.25,.35+Math.sin(s*.075)*.3-wide+this.pull*.5-this.k*.5);C.up.set(0,1,0);C.fov=38;C.lookAt(-.1+(A<1?-.95:0),0.92-(1-this.pull)*.34,6.1);C.updateProjectionMatrix()}
}
