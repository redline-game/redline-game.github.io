// The showroom behind the menus: a terrace by the sea at sunset, made in Blender (tools/deck.py), laid as one picture onto walls and floor. The real car stands in it.
import * as THREE from 'three';import {S} from '../game/store.js';import {LITE} from '../core/quality.js';import {damp,clamp} from '../core/util.js';import {WEATHER} from '../render/gfx.js';import {applyLook,burn} from '../ui/menulook.js';
// lamps overhead and clear reflections in the paint
Object.assign(WEATHER.shop,{sunI:1.7,env:.8,el:64});
// the garages to choose from. p: price, tro: trophies it asks for. deck: made by tools/deck.py, the others by tools/rooms.py from the same point, so the car stands right in all of them
export const ROOMS={shop:{n:'Tuning shop',d:'Tools, tyres and neon',p:0},deck:{n:'Sunset terrace',d:'High above the sea',p:0},loft:{n:'City loft',d:'The whole town at your feet',p:15000},ice:{n:'Ice hall',d:'Under the northern lights',p:35000},vault:{n:'The vault',d:'Where the rare ones sleep',p:90000,tro:1000}};
const file=id=>`img/${id==='deck'?'deck':'g_'+id}${LITE?'_lite':''}.webp`,load=async id=>{const t=await new THREE.TextureLoader().loadAsync(file(id));t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;return t};
const EYE=1.62,R=15,RAD=Math.PI/180;
const vs='varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
// the picture covers 176 x 112 degrees seen from the point where it was taken
const fs=`varying vec3 w;uniform sampler2D map;uniform float hq,al,fd,tn;void main(){vec3 d=normalize(w-vec3(0.,${EYE},0.));vec2 u=vec2(atan(-d.x,d.z)/${(176*RAD).toFixed(5)}+.5,(asin(d.y)+${(62*RAD).toFixed(5)})/${(112*RAD).toFixed(5)});vec3 c=texture2D(map,u).rgb;
 // the start page: the room in the colours of the game, violet in the shade and red where the evening sky lights it
 float l=dot(c,vec3(.3,.59,.11));l=l*l*(3.-2.*l);vec3 t=mix(vec3(.05,.03,.12),vec3(.33,.13,.68),smoothstep(0.,.5,l));float sky=smoothstep(-.04,.1,d.y)*smoothstep(.62,.1,d.y);t=mix(t,mix(vec3(.62,.42,1.),vec3(1.,.27,.38),sky),smoothstep(.34,.95,l));c=mix(c,t,tn);
 float a=al;if(hq>.5)c=pow(c,vec3(2.2))*.86;gl_FragColor=vec4(c*fd,a);}`;
export class Garage{
 constructor(gfx){this.gfx=gfx;this.scene=new THREE.Group();this.grip=1;this.t=0;this.k=0;this.pull=0;this.view='car';this.track={project:()=>({i:0,s:0,t:0,y:0})}}
 async build(){this.rm=this.first||'deck';const map=await load(this.rm).catch(()=>load(this.rm='deck'));this.tex={[this.rm]:map};this.pic={value:map};this.fd={value:1};this.tn={value:1};this.want=this.rm;const u=()=>({map:this.pic,fd:this.fd,tn:this.tn,hq:{value:LITE?0:1},al:{value:1}});
  // walls and ceiling at arm's length of the camera point, floor flattened to the ground
  const P=[],I=[],A=88,B=48;for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=(-87.5+175*i/A)*RAD,e=(-88+137.5*j/B)*RAD/* below -62 the edge of the picture is stretched: plain dark floor */,c=Math.cos(e);let x=-Math.sin(a)*c,y=Math.sin(e),z=Math.cos(a)*c;let k=R;if(y<0)k=Math.min(R,EYE/-y);P.push(x*k,y*k+EYE,z*k)}for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+1,c=a+A+1,d=c+1;I.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const back=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u(),side:THREE.DoubleSide,depthWrite:false,fog:false}));back.renderOrder=-10;back.frustumCulled=false;this.scene.add(back);
  // plain dark floor behind the point where the picture was taken
  const near=new THREE.Mesh(new THREE.PlaneGeometry(60,24).rotateX(-Math.PI/2).translate(0,-.012,-11.9),new THREE.MeshBasicMaterial({color:0x1d1830,fog:false,depthWrite:false}));near.renderOrder=-9;this.scene.add(near);
  // polished concrete: the same picture laid thinly over upside-down copies of the vehicles
  const fu=u();fu.al.value=.84;const floor=new THREE.Mesh(new THREE.PlaneGeometry(16,12).rotateX(-Math.PI/2).translate(-1,0,8),new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:fu,transparent:true,depthWrite:false,fog:false}));floor.renderOrder=.5;this.scene.add(floor);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(16,12).rotateX(-Math.PI/2).translate(-1,.004,8),new THREE.ShadowMaterial({opacity:.34,color:0x080a18}));sh.receiveShadow=true;sh.renderOrder=.8;this.scene.add(sh);
  this.mir=new THREE.Group();this.mir.scale.y=-1;this.scene.add(this.mir);
  this.dirty=true;return this}
 // another garage: the old picture goes dark, the new one lights up. The last two stay in memory
 async room(id){if(!ROOMS[id]||this.want===id)return;this.want=id;let t=this.tex[id];if(!t)try{t=await load(id)}catch{this.want=this.rm;return}this.tex[id]=t;if(this.want!==id)return;this.rm=id;this.next=t;if(CALM){this.pic.value=t;this.next=null}for(const k in this.tex)if(k!==id&&this.tex[k]!==this.pic.value){this.tex[k].dispose();delete this.tex[k]}}
 weather(){}
 ground(x,z,w,o){o.y=0;o.nx=0;o.ny=1;o.nz=0;o.mu=1;o.rr=.012;o.k=0}
 update(){}
 // where the chosen vehicle stands
 place(c){c.place(CX,.55,CZ,H0,0)}
 show(v){if(this.v!==v&&!CALM)this.k=1;this.v=v;applyLook(v);this.dirty=2}
 // the paint, stripes or wheels were changed: the reflection in the floor needs the new materials
 relook(){if(this.v){applyLook(this.v);this.dirty=2}}
 mirror(){this.mir.clear();for(const v of[this.v]){const ao=v.ao,p=ao.parent;ao.removeFromParent();const o=v.g.clone(true);p.add(ao);o.visible=true;const kill=[];o.traverse(m=>{m.castShadow=false;if(m.isLight||m.isSprite)kill.push(m);if(m.isMesh&&m.material?.transparent)m.renderOrder=-1});for(const m of kill)m.removeFromParent();this.mir.add(o);this.copy=o}}
 // stage: the free part of the screen the car should fill, as [left, top, right, bottom] from 0 to 1. view: which side or part to look at
 stage(r,view='car'){this.box=r||[0,0,1,1];if(view!==this.view){this.view=view;this.turn=0}}
 // the player turns the car with a finger or the mouse
 drag(dx){this.turn=(this.turn||0)+dx;this.idle=0}
 // pages with their own full picture cover the workshop, so it need not be drawn
 rest(b){this.off=b}
 camera(C,dt){dt=Math.min(dt,.05);const on=!this.off;if(this.scene.visible!==on||this.v&&this.v.g.visible!==on){this.scene.visible=on;if(this.v)this.v.g.visible=on}if(!on)return;/* the change of the room */if(this.next){this.fd.value-=dt*6;if(this.fd.value<=.02){this.fd.value=.02;this.pic.value=this.next;this.next=null}}else if(this.fd.value<1)this.fd.value=Math.min(1,this.fd.value+dt*3.4);this.tn.value=damp(this.tn.value,this.view==='front'?1:0,7,dt);const V=VIEWS[this.view]||VIEWS.car,B=this.box||[0,0,1,1],A=innerWidth/innerHeight,m=CALM?0:S.set.motion>0?1:0;this.t+=dt;this.idle=(this.idle||0)+dt;if(this.dirty&&--this.dirty<=0||this.dirty===true){this.dirty=0;if(this.v)this.mirror()}
  this.k=damp(this.k,0,3.4,dt);if(V.spin&&this.idle>1.2)this.turn=(this.turn||0)+V.spin*m*dt;
  const w=Math.max(.2,B[2]-B[0]),h=Math.max(.2,B[3]-B[1]),up=A<.8&&V.w>4.5,vw=up?V.w*.84:V.w,tf=clamp(vw/2/(w*A)/10.2,Math.tan(FOV/2*RAD),.56),want={h:V.h+(up?.34:0)+(V.sway||0)*Math.sin(this.t*.22)*m+(this.turn||0),
   // far enough away that the car fits the free space both ways
   d:clamp(Math.max(vw/2/(w*A*tf),V.t/2/(h*tf)),2.7,10.5),y:V.y,px:V.p[0],py:V.p[1],pz:V.p[2],sx:B[0]+B[2]-1,sy:1-B[1]-B[3]},c=this.c||(this.c={...want});for(const n in want)c[n]=damp(c[n],want[n],n==='h'&&this.idle<.3?18:4.2,dt);
  const H=c.h-this.k*.55,g=this.v?.g;if(g){this.q||=new THREE.Quaternion();this.q.setFromAxisAngle(UP,H-H0);g.quaternion.premultiply(this.q);if(this.copy){this.copy.quaternion.copy(g.quaternion);this.copy.position.copy(g.position)}}
  // the part of the car to look at, turned with it
  /* the nitro page shows the flame */const fl=this.view==='nit';if(this.v?.fl&&(fl||this.lit))for(const f of this.v.fl){f.visible=fl;if(fl)f.scale.set(1.4,1.4,1.15+.12*Math.sin(this.t*31)+.08*Math.sin(this.t*47))}this.lit=fl;if(fl)burn(this.v,this.t);const x=CX+c.px*Math.cos(H)+c.pz*Math.sin(H),z=CZ-c.px*Math.sin(H)+c.pz*Math.cos(H);C.position.set(x*.55+CX*.45+.35,c.y,z-c.d*(1+this.k*.12));C.up.set(0,1,0);C.fov=2*Math.atan(tf)/RAD;C.lookAt(x,c.py,z);C.rotateY(Math.atan(c.sx*A*tf));C.rotateX(-Math.atan(c.sy*tf));C.updateProjectionMatrix()}
}
const CX=-1.15,CZ=6.7,H0=2.42,FOV=36,UP=new THREE.Vector3(0,1,0),CALM=!!globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
// h: which way the nose points, w and t: metres that must fit across and up, y: camera height, p: the point on the car to look at
const VIEWS={room:{h:2.36,sway:.35,w:9.4,t:4.3,y:1.5,p:[0,1.25,0]},front:{h:2.36,sway:.2,w:6.5,t:2.6,y:1.35,p:[0,.62,0]},car:{h:2.36,sway:.2,w:5.3,t:2.1,y:1.15,p:[0,.5,0]},cars:{h:2.36,spin:.1,w:5,t:2.1,y:1.2,p:[0,.5,0]},paint:{h:2.1,spin:.16,w:5.2,t:2,y:1.35,p:[0,.5,0]},dsg:{h:1.72,sway:.3,w:5.3,t:2,y:1.25,p:[0,.5,0]},stripe:{h:2.75,sway:.25,w:5,t:2.3,y:2.1,p:[0,.45,.3]},rim:{h:1.72,sway:.1,w:2.7,t:1.25,y:.8,p:[.85,.4,1.25]},nit:{h:.42,sway:.16,w:3.6,t:1.7,y:1.05,p:[0,.45,-1.7]},e:{h:.72,sway:.12,w:4,t:1.8,y:1.75,p:[0,.55,-1]},g:{h:1.35,sway:.08,w:2.8,t:1.2,y:.75,p:[.85,.4,-1.2]},n:{h:.3,sway:.14,w:3.4,t:1.6,y:.95,p:[0,.5,-1.7]}};
