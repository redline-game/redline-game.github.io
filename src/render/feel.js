// What makes a car feel heavy, fast and solid: body movement on its springs, sparks, air rushing past, tricks, and rivals that fade when they block the view.
// Everything here is only drawn. Nothing changes how the car drives.
import {like} from '../sim/editions.js';import * as THREE from 'three';
import {clamp,damp,smooth} from '../core/util.js';import {LITE,ECO} from '../core/quality.js';
const V3=THREE.Vector3;
// how softly each car sits: soft old cars lean and dive a lot, hypercars stay flat. hz: how quickly the body swings back
// third: the same for diving and squatting
const SOFT=like({norden:[1.6,1.6,.3],arden:[1.1,2.3,.7],kestrel:[.95,2.3,.9],solenne:[.95,2.6,1.2],vortex:[.95,2.6,1],strada:[1.15,2.2,.6],ironvale:[1.7,1.7,.5],rf180:[1.3,1.9,.2],marlow:[1.5,1.7,.4],corvane:[.95,2.4,1],halden:[.7,2.8,1.4],brannock:[1.65,1.7,.5],harrow:[1.9,1.5,.2],falkner:[1.4,1.8,.4],kaido:[1.25,2,.4],ravento:[.95,2.5,1],seraph:[1,2.4,1],monarch:[.9,2.7,1.2],castellan:[1.5,1.9,.6]});
// a smooth shake: the same moment always gives the same value, so it never looks like single jumps
export const jitter=(t,k)=>(Math.sin(t*61+k*2.1)+Math.sin(t*97+k*4.7)*.7+Math.sin(t*139+k*7.3)*.4)/2.1;
export class Body{
 constructor(){this.reset()}
 reset(){this.r=this.rv=this.p=this.pv=this.h=this.hv=this.al=this.af=0;this.t=0;this.joint=null;this.bump=0}
 // hits from outside: a gear change, a landing, a crash
 nod(v){this.pv+=v} drop(v){this.hv-=v} lean(v){this.rv+=v}
 // returns how rough the road is under the car, 0..1
 step(dt,c,o){if(!(dt>0))return 0;dt=Math.min(dt,.05);this.t+=dt;const[soft,hz,sp]=SOFT[c.s.id]||[1,2.2,.7],R=c.R,on=!c.air&&o.run,k=1-Math.exp(-13*dt);
  const ax=c.dax||0,ay=c.day||0,az=c.daz||0,al=on?ax*R[0]+ay*R[3]+az*R[6]:0,af=on?ax*R[2]+ay*R[5]+az*R[8]:0;this.al+=(clamp(al,-44,44)-this.al)*k;this.af+=(clamp(af,-24,30)-this.af)*k;
  // the simulated car already leans, dives and squats; this only adds the last degree or two
  const tr=clamp(this.al*.00095*soft,-.042,.042),tp=clamp(-this.af*.0007*sp,-.018,.018),w=hz*6.283,z=2*w*.4;
  // small steps keep the springs steady on slow computers
  const n=Math.ceil(dt/.012),d=dt/n;for(let i=0;i<n;i++){this.rv+=((tr-this.r)*w*w-this.rv*z)*d;this.r+=this.rv*d;this.pv+=((tp-this.p)*w*w-this.pv*z)*d;this.p+=this.pv*d;this.hv+=(-this.h*w*w*1.3-this.hv*z*1.2)*d;this.h+=this.hv*d}
  this.r=clamp(this.r,-.105,.105);this.p=clamp(this.p,-.06,.068);this.h=clamp(this.h,-.05,.035);
  // grain of the road, the joints between road plates, and the rough strip at the edge
  let rough=0;if(on&&c.speed>4){const v=clamp(c.speed/60,0,1);if(o.s!=null){const j=Math.floor(o.s/40);if(this.joint!=null&&j!==this.joint&&!o.loop){this.hv+=.16*v;this.pv+=.10*v;this.bump=1}this.joint=j}
   if(o.edge)rough=v;const a=(.0022+rough*.006)*v;this.rx=Math.sin(this.t*83+1)*a;this.ry=(Math.sin(this.t*71)+Math.sin(this.t*113+2))*a*.6}else this.rx=this.ry=0;
  this.bump=damp(this.bump,0,14,dt);return Math.max(rough,this.bump*.5*clamp(c.speed/60,0,1))}
 put(b,k=1){b.rotation.z=(this.r+(this.rx||0)*.5)*k;b.rotation.x=this.p*k;b.position.y=(this.h+(this.ry||0))*k}
}
// rivals lean and dive too, from how their path bends
export function leanRival(p,b,dt){if(!(dt>0))return;const v=p.v,sp=Math.hypot(v[0],v[2]),h=sp>3?Math.atan2(v[0],v[2]):p.lh??0;let y=h-(p.lh??h);if(y>3)y-=6.283;if(y<-3)y+=6.283;const af=(sp-(p.lsp??sp))/dt;p.lh=h;p.lsp=sp;const s=(SOFT[p.s.id]||[1])[0];p.lr=damp(p.lr||0,clamp(y/dt*sp*.0027*s,-.08,.08),6,dt);p.lp2=damp(p.lp2||0,clamp(-af*.0026*s,-.035,.05),5,dt);b.rotation.z=p.lr;b.rotation.x=p.lp2}

// Sparks: bright streaks that fly back from the metal, fall and cool down. The graphics chip moves them, so they cost nothing between hits.
export class Sparks{
 constructor(n=ECO?48:LITE?80:150){this.n=n;this.i=0;this.live=0;const g=this.g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const a=(k,s)=>{const b=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b);return b};this.a=a('ip',4);this.b=a('iv',4);g.instanceCount=n;for(let i=0;i<n;i++)this.a.setW(i,-99);this.u={T:{value:0}};
  this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'attribute vec4 ip,iv;uniform float T;varying vec3 c;varying vec2 e;void main(){float t=T-ip.w,k=t/iv.w;e=vec2(position.x,position.y);if(k<0.||k>1.){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 v=iv.xyz*exp(-1.3*t)-vec3(0.,11.*t,0.);vec3 p=ip.xyz+iv.xyz*(1.-exp(-1.3*t))/1.3-vec3(0.,5.5*t*t,0.);vec4 a=viewMatrix*vec4(p-v*.026*position.y,1.);vec3 d=mat3(viewMatrix)*v;a.xyz+=normalize(cross(d,a.xyz)+vec3(1e-5))*position.x*(.010+.0011*-a.z);c=mix(vec3(2.2,1.75,1.25),vec3(1.5,.55,.22),k)*(1.-k*k);gl_Position=projectionMatrix*a;}',fragmentShader:'varying vec3 c;varying vec2 e;void main(){float a=(1.-e.x*e.x)*(1.-e.y);gl_FragColor=vec4(c*a,a);}'}));this.m.frustumCulled=false;this.m.visible=false;this.m.renderOrder=6}
 // p: where, v: speed of the car, n: how many, s: how wild, dir: which way they are thrown
 emit(p,v,n,s,dir){const T=this.u.T.value;for(let k=0;k<n;k++){const i=this.i=(this.i+1)%this.n,q=()=>(Math.random()-.5),m=.35+Math.random()*.45;this.a.setXYZW(i,p[0]+q()*.3,p[1]+q()*.35,p[2]+q()*.3,T-Math.random()*.02);this.b.setXYZW(i,v[0]*m+q()*s*2+(dir?dir[0]*s:0),v[1]*m+Math.random()*s*.9+(dir?dir[1]*s:0),v[2]*m+q()*s*2+(dir?dir[2]*s:0),.22+Math.random()*.5)}this.a.needsUpdate=this.b.needsUpdate=true;this.live=.75;this.m.visible=true}
 step(dt){this.u.T.value+=dt;if(this.live>0){this.live-=dt;if(this.live<=0)this.m.visible=false}}
}
// Dust and grit in the air that streaks past at speed. One small draw, moved by the graphics chip.
export class Rush{
 constructor(n=ECO?34:LITE?54:96){const P=[],A=[];for(let i=0;i<n;i++){const s=i%2?1:-1,x=s*(2.3+6.5*Math.random()**1.3),y=.12+3.4*Math.random()**2,z=Math.random();for(const[w,e]of[[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){P.push(x,y,z);A.push(w,e)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('we',new THREE.Float32BufferAttribute(A,2));
  this.u={O:{value:new V3()},F:{value:new V3()},S:{value:new V3()},U:{value:new V3()},d:{value:0},v:{value:0},a:{value:0},c:{value:new THREE.Color(0xded6ee)}};
  this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'attribute vec2 we;uniform vec3 O,F,S,U;uniform float d,v;varying float k;varying vec2 e;void main(){float z=mod(position.z*56.-d,56.)-6.;e=we;k=smoothstep(50.,26.,z)*smoothstep(-6.,1.,z);vec3 p=O+F*(z+we.y*v*.028)+S*position.x+U*position.y;vec4 a=viewMatrix*vec4(p,1.);vec3 f=mat3(viewMatrix)*F;a.xyz+=normalize(cross(f,a.xyz)+vec3(1e-5))*we.x*(.004+.0007*-a.z);gl_Position=projectionMatrix*a;}',fragmentShader:'varying float k;varying vec2 e;uniform float a;uniform vec3 c;void main(){float q=a*k*(1.-e.x*e.x)*e.y*(1.-e.y)*4.;if(q<.004)discard;gl_FragColor=vec4(c,q);}'}));this.m.frustumCulled=false;this.m.visible=false;this.m.renderOrder=5}
 // p: car, F/U: road direction and road up
 step(dt,p,F,U,v,na,motion){const a=(smooth(34,80,v)*.22+na*.16)*motion,u=this.u;u.a.value=damp(u.a.value,a,5,dt);if(u.a.value<.012){this.m.visible=false;return}this.m.visible=true;u.d.value=(u.d.value+v*dt)%56;u.v.value=v;u.O.value.copy(p);u.F.value.copy(F);u.U.value.copy(U);u.S.value.crossVectors(U,F).normalize()}
}
// A rival right in front of the camera turns see-through with a fine dot pattern instead of popping away.
// On light settings only its simple far model has to learn this.
export function fadeable(v){if(v.fade)return;v.fade={value:1};const seen=new Set(),dress=m=>{if(!m||seen.has(m)||m.isShaderMaterial||m.isSpriteMaterial)return;seen.add(m);const f=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=function(s,r){f.call(m,s,r);s.uniforms.uFade=v.fade;s.fragmentShader='uniform float uFade;\n'+s.fragmentShader.replace(/void main\(\)\s*\{/,'void main(){if(uFade<.985&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>uFade)discard;')};m.customProgramCacheKey=()=>k+'|fade';m.needsUpdate=true};
 if(v.lod)dress(v.lod.material);else v.g.traverse(o=>{if(o.isMesh&&!v.fl.includes(o)&&o!==v.ao)for(const m of[].concat(o.material))dress(m)})}
const L=new V3(),Q=new THREE.Quaternion();
// how much of this car should be seen from the camera: 1 normally, 0 when the camera is inside it
export function fadeNear(v,cam){if(!v.fade)return;const g=v.g,d2=g.position.distanceToSquared(cam.position);let f=1;if(d2<45){L.copy(cam.position).sub(g.position).applyQuaternion(Q.copy(g.quaternion).invert());const x=Math.max(0,Math.abs(L.x)-1.02),y=Math.max(0,L.y-1.3),z=Math.max(0,Math.abs(L.z)-2.35);f=smooth(.35,2.3,Math.hypot(x,y,z))}v.fade.value=f;if(f<.02){g.visible=false;return}if(f<.985){if(v.lod)v.far(true);v.ao.visible=f>.5;for(const l of[...v.tl,...v.hl])if(f<.6)l.visible=false}else v.ao.visible=true}

// Tricks: r turns about the length of the car, f about its width, s about its height, in full turns
export const TRICKS={
 spin:{name:'360 spin',s:1,pay:1},rollL:{name:'Barrel roll',r:-1,pay:1},rollR:{name:'Barrel roll',r:1,pay:1},back:{name:'Backflip',f:-1,pay:1.15},front:{name:'Frontflip',f:1,pay:1.15},
 corkL:{name:'Corkscrew',r:-1,s:1,pay:1.5,need:.62},corkR:{name:'Corkscrew',r:1,s:-1,pay:1.5,need:.62},twistL:{name:'Twisting backflip',f:-1,s:1,pay:1.7,need:.72},twistR:{name:'Twisting backflip',f:-1,s:-1,pay:1.7,need:.72},
 heli:{name:'Helicopter',s:2,pay:1.6,need:.7},stormL:{name:'Storm roll',r:-2,s:1,pay:2.2,need:.8},stormR:{name:'Storm roll',r:2,s:-1,pay:2.2,need:.8},
 /* Stunt World only, when there is a lot of air left. New ones go at the end: replays store the number of a trick */spin3:{name:'1080 spin',s:3,pay:2.6,big:1.25},roll3L:{name:'Triple roll',r:-3,pay:2.6,big:1.25},roll3R:{name:'Triple roll',r:3,pay:2.6,big:1.25},back2:{name:'Double backflip',f:-2,pay:2.5,big:1.15},front2:{name:'Double frontflip',f:2,pay:2.5,big:1.15}};
const BIG={spin:'spin3',rollL:'roll3L',rollR:'roll3R',back:'back2',front:'front2'};
// which trick the held keys ask for: steering rolls, the brake flips back, nitro flips forward, and steering with one of them mixes two
export function pickTrick(i,T,wild=false){const d=Math.abs(i.steer)>.25?(i.steer>0?'L':'R'):'';const bn=i.brake>.3&&i.nitro;let k=bn?d?'storm'+d:'heli':d?(i.brake>.3?'twist'+d:i.nitro?'cork'+d:'roll'+d):i.brake>.3?'back':i.nitro?'front':'spin';if((TRICKS[k].need||0)>T)k=d?'roll'+d:'back';return wild&&T>1.9&&BIG[k]||k}
const X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1),A=new THREE.Quaternion(),B=new THREE.Quaternion();
// slow start, quick middle, calm end
export const trickEase=u=>u*.42+u*u*(3-2*u)*.58-.045*Math.sin(6.2832*u);
// turn of the car at part u of the trick, in the car's own frame
export function trickTurn(r,u,out){const t=TRICKS[r.k],a=trickEase(u)*Math.PI*2*r.n;out.identity();if(t.f)out.multiply(A.setFromAxisAngle(X,a*t.f));if(t.s)out.multiply(B.setFromAxisAngle(Y,a*t.s));if(t.r)out.multiply(A.setFromAxisAngle(Z,a*t.r));/* a flat spin dips its nose and leans into the turn, so it is not a plate on a stick */if(t.s&&!t.f&&!t.r){const w=Math.sin(Math.PI*u);out.premultiply(A.setFromAxisAngle(X,.24*w)).multiply(B.setFromAxisAngle(Z,-.3*w*t.s))}return out}
