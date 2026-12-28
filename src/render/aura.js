// Effects that go with the player's car: an aura of a few small lights, a glow on the ground, and coloured tyre smoke. All of them stay low and small, so the road is always clear to see.
// The lights are moved by the shader alone: each one has a random start and repeats its own short life.
import * as THREE from 'three';import {LITE,ECO} from '../core/quality.js';
// [name, price, first colour, last colour, {n lights, r lives a second, up metres it rises, sw swirl, sz size, k shape: 0 dot 1 star 2 smoke 3 flash 4 petal, add glowing}, how to earn it]
export const AURAS=[['None',0],['Embers',0,0xffb04a,0xff2a0c,{n:34,r:.7,up:.75,sw:.25,sz:.075,k:0,add:1}],['Frost',2500,0xe8fbff,0x5fc8ff,{n:34,r:.4,up:.4,sw:.5,sz:.1,k:1,add:1}],['Fireflies',2500,0xe8ff7a,0x6be84a,{n:20,r:.25,up:.35,sw:1.1,sz:.1,k:0,add:1}],['Petals',4000,0xffc2dc,0xff7ab8,{n:26,r:.35,up:.55,sw:.9,sz:.13,k:4}],['Storm',6000,0xffffff,0x6a7cff,{n:22,r:1.6,up:.25,sw:.1,sz:.3,k:3,add:1}],['Shadow',6000,0x1a0f2e,0x000000,{n:26,r:.45,up:.5,sw:.35,sz:.6,k:2}],['Stardust',9000,0xffe9a8,0xb98cff,{n:42,r:.35,up:.6,sw:1.4,sz:.11,k:1,add:1}],['Royal gold',0,0xfff0b0,0xd9a441,{n:42,r:.5,up:.85,sw:.7,sz:.12,k:1,add:1},'legend']];
export const GLOWS=[['Off',0],['Violet',0,0x7a2cff],['Red',0,0xff1c34],['Ice',1500,0x4fc3ff],['Green',1500,0x2bff88],['Pink',1500,0xff3fa4],['Gold',3000,0xffb52e],['Rainbow',6000,null]];
export const SMOKES=[['Normal',0],['Violet',800,0x8a4dff],['Red',800,0xff3040],['Blue',800,0x3f9dff],['Green',800,0x3fdf7a],['Pink',800,0xff6ab8],['Gold',2000,0xffc040],['Black',2000,0x15141c]];
export const tint=new THREE.Vector4(1,1,1,0);
const seeds=n=>{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647,a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=r();return a};
function lights(A,b){const[,,c1,c2,o]=A,n=ECO?Math.ceil(o.n*.5):o.n,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('sd',new THREE.BufferAttribute(seeds(n),4));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{t:{value:0},v:{value:0},px:{value:600},fade:{value:1},b:{value:new THREE.Vector4(b.hw,b.z0,b.z1,o.sz)},q:{value:new THREE.Vector4(o.r,o.up,o.sw,o.k)},c1:{value:new THREE.Color(c1)},c2:{value:new THREE.Color(c2)}},
  vertexShader:`attribute vec4 sd;uniform float t,v,px;uniform vec4 b,q;varying float a,f;varying vec2 r;void main(){float T=t*q.x*(.7+.6*sd.w)+sd.x,k=floor(T);a=fract(T);f=fract(sd.z*7.+k*.37);
   /* start: somewhere on the outline of the car, a new place in every life */float g=(sd.y+fract(k*.618))*6.2832,w=(sd.z-.5)*2.;vec3 p=vec3(sign(cos(g))*pow(abs(cos(g)),.45)*(b.x+.08),.12+.45*f,mix(b.y,b.z,.5+.5*sin(g)));
   p.y+=q.y*a;p.x+=sin(t*1.3+sd.w*20.)*q.z*.12*(1.+a)+sign(p.x)*.12*a;p.z+=cos(t*1.1+sd.x*20.)*q.z*.12-a*min(v*.09,2.4);
   r=vec2(cos(t*(w*2.)+sd.x*6.),sin(t*(w*2.)+sd.x*6.));vec4 e=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;gl_PointSize=min(90.,b.w*(.8+.9*sd.w)*(q.w==2.?1.+a:1.)*px/max(.4,-e.z));}`,
  fragmentShader:`uniform vec4 q;uniform vec3 c1,c2;uniform float fade;varying float a,f;varying vec2 r;void main(){vec2 u=(gl_PointCoord-.5)*2.;u=mat2(r.x,-r.y,r.y,r.x)*u;float d=length(u),o;
   if(q.w==1.)o=max(0.,1.-d)*.35+smoothstep(.10,.0,abs(u.x)*(.35+abs(u.y)*2.))*max(0.,1.-abs(u.y))+smoothstep(.10,.0,abs(u.y)*(.35+abs(u.x)*2.))*max(0.,1.-abs(u.x));
   else if(q.w==2.)o=smoothstep(1.,.0,d)*.42;
   else if(q.w==3.){float z=.22*sin(u.y*9.+f*30.)+.12*sin(u.y*21.+f*50.);o=(smoothstep(.13,.0,abs(u.x-z))+smoothstep(.5,.0,abs(u.x-z))*.25)*smoothstep(1.,.6,abs(u.y))*step(.62,fract(f*13.+floor(a*7.)*.41));}
   else if(q.w==4.)o=smoothstep(1.,.85,length(vec2(u.x*1.7+u.y*u.y*.5,u.y)));
   else o=smoothstep(1.,.0,d);o*=q.w==3.?1.:smoothstep(0.,.18,a)*smoothstep(1.,.5,a);o*=fade;if(o<.01)discard;gl_FragColor=vec4(mix(c1,c2,a),min(1.,o));
   #include <colorspace_fragment>
  }`});
 const P=new THREE.Points(g,m);P.frustumCulled=false;P.renderOrder=6;return P}
function under(G,b){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{c:{value:new THREE.Color(G[2]??0xff0000)},t:{value:0},rb:{value:G[2]==null?1:0},fade:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform vec3 c;uniform float t,rb,fade;void main(){vec2 p=(u-.5)*2.;p=sign(p)*max(abs(p)-vec2(.42,.62),0.)/vec2(.58,.38);float o=pow(max(0.,1.-length(p)),2.2)*.85*fade;vec3 k=rb>.5?.5+.5*cos(6.2832*(t*.25+u.y*.8+vec3(0.,.33,.67))):c;gl_FragColor=vec4(k,o);
   #include <colorspace_fragment>
  }`});const o=new THREE.Mesh(new THREE.PlaneGeometry((b.hw+.75)*2,b.z1-b.z0+1.5).rotateX(-Math.PI/2),m);o.position.set(0,.045,(b.z0+b.z1)/2);o.frustumCulled=false;o.renderOrder=2;return o}
const W=new THREE.Vector3(),size=new THREE.Vector2();
// v: the drawn car. a, g, s: numbers in the lists above
export function wear(v,a,g,s){/* -1: the car of somebody else, the smoke stays as it is */const c=SMOKES[s]?.[2];if(s<0);else if(c==null)tint.w=0;else{const C=new THREE.Color(c);tint.set(C.r*1.25,C.g*1.25,C.b*1.25,1)}
 const key=a+'|'+g;if(v.fxk===key)return;v.fxk=key;v.fxo?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});v.fxo?.removeFromParent();v.fxo=null;if(!AURAS[a]?.[4]&&(!g||!GLOWS[g]))return;const X=v.box||{},b={hw:Math.min(1.05,X.max?.x||.95),z0:X.min?.z??-2.2,z1:X.max?.z??2.2},G=v.fxo=new THREE.Group();G.name='fx';v.g.add(G);const L=[];if(AURAS[a]?.[4])L.push(lights(AURAS[a],b));if(g&&GLOWS[g])L.push(under(GLOWS[g],b));for(const o of L)G.add(o);
 /* time and speed come from the car itself. High in the air the light on the ground goes out */const st={t:0,x:new THREE.Vector3(),v:0,n:0};for(const o of L)o.onBeforeRender=(r,sc,cam)=>{const n=performance.now()/1000,d=n-st.n,U=o.material.uniforms;if(d>.004){W.setFromMatrixPosition(v.g.matrixWorld);const q=d<.3?W.distanceTo(st.x)/d:0;st.v+=((q>150?st.v:q)-st.v)*Math.min(1,d*6);st.x.copy(W);st.n=n}U.t.value=n%1000;if(U.v){U.v.value=st.v;r.getDrawingBufferSize(size);U.px.value=size.y/2*cam.projectionMatrix.elements[5];U.fade.value=v.inside?0:1-.45*Math.min(1,st.v/70)}else U.fade.value=v.aloft?0:1}}
