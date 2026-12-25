// Four places that each look like nothing else in the game: a red canyon, a frozen peak, a glowing crater and a road above the clouds.
// Every look is made by recolouring the shared scanned textures, so a new place costs no extra downloads.
import * as THREE from 'three';
import {tex,noiseTex,model} from '../render/assets.js';import {LITE,ECO} from '../core/quality.js';import {matte,shiny} from '../render/cheap.js';import {rng,fbm} from '../core/util.js';
const G=`vec3 grey(vec3 c){return vec3(dot(c,vec3(.33,.45,.22)));}\n`;
export const THEMES={
 desert:{trees:0,water:'none',cars:1,rocks:[560,.8,3.4,0xc98a6c],dust:0,
  // layered sandstone: bands of light and dark that follow the height, sand where it is flat
  land:`vec3 sand=grey(texture2D(vC,p/5.).rgb)*vec3(2.15,1.30,.86)*(.62+.5*n2);vec3 dune=grey(texture2D(fC,p/9.).rgb)*vec3(3.0,1.72,1.10);vec3 g=mix(sand,dune,smoothstep(.40,.66,n1)*.55);
   vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/13.).rgb);float bd=vP.y*.30+n1*2.2;float b1=texture2D(nT,vec2(bd*.9,.37)/8.).r,b2=smoothstep(.45,.6,fract(bd*.31));c*=mix(vec3(1.75,.86,.56),vec3(2.35,1.45,1.02),b1)*(.80+.34*b2);g=mix(g,c,smoothstep(.90,.70,N.y+.16*(n1-.5)));`,
  conc:'diffuseColor.rgb*=vec3(1.12,.90,.76);',road:'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.21,.14),smoothstep(.50,.72,texture2D(nT,vR*vec2(.10,.34)/64.*3.).g+smoothstep(5.5,8.5,at)*.17)*.55);',
  peak:'{float bd=vP.y*.012+n*1.4;vec3 k=mix(vec3(.46,.20,.13),vec3(.62,.36,.25),smoothstep(.3,.7,fract(bd)));diffuseColor.rgb=k*(.5+1.1*n);}'},
 snow:{trees:1,treeTint:[1.75,1.95,2.05],water:'ice',rocks:[260,.8,2.6,0x9aa3b5],flakes:'snow',
  land:`vec3 g=vec3(.80,.85,.93)*(.86+.22*n2)*(.93+.12*n1);vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/12.).rgb)*vec3(.80,.88,1.06);g=mix(g,c,smoothstep(.80,.62,N.y+.20*(n1-.5)));`,
  conc:'diffuseColor.rgb*=vec3(.94,1.,1.12);',road:'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.72,.80),smoothstep(.52,.70,texture2D(nT,vR*vec2(.13,.42)/64.*3.).g+smoothstep(5.8,8.6,at)*.20)*.72);',
  peak:'diffuseColor.rgb=mix(vec3(.80,.85,.94),r*vec3(1.05,1.15,1.35),smoothstep(.66,.40,N.y+n*.2));'},
 ember:{trees:0,water:'lava',rocks:[520,.8,3.2,0x4a4358],flakes:'ember',
  // cooled rock with thin glowing cracks near the crater
  land:`vec3 k=grey(texture2D(cC,p/9.).rgb);vec3 g=k*mix(vec3(.30,.26,.36),vec3(.46,.40,.52),n1);vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/10.).rgb)*vec3(.42,.36,.50);g=mix(g,c,smoothstep(.88,.70,N.y));`,
  glow:`{float a=texture2D(nT,vP.xz*.42/64.).g,b=texture2D(nT,vP.xz*.42/64.+.37).g;float k=1.-smoothstep(.0,.030,abs(a-b));float low=smoothstep(7.,-3.,vP.y);totalEmissiveRadiance+=vec3(1.,.20,.62)*k*low*1.5+vec3(.55,.09,.42)*smoothstep(3.,-5.,vP.y)*.35;}`,
  conc:'diffuseColor.rgb*=vec3(.46,.42,.54);',road:'diffuseColor.rgb*=vec3(.80,.77,.90);',
  peak:'diffuseColor.rgb=r*vec3(.50,.42,.66)+vec3(.02,.012,.03);'},
 sky:{trees:0,water:'cloud',rocks:null,peakY:-900,land:'vec3 g=vec3(.8);',conc:'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.73,.80),.55);',road:'',peak:'diffuseColor.rgb=mix(r*vec3(.62,.52,.78)+vec3(.03,.02,.05),vec3(.80,.74,.86),smoothstep(.55,.85,N.y+n*.3)*.8);'}
};
// Colours only: the same valley with its own season. The road, hills and lap times stay exactly as they were.
export const LOOKS={
 autumn:{tree:[7.0,2.7,.6],water:0x2a2c33,land:'g=mix(g,grey(g)*mix(vec3(1.34,1.10,.62),vec3(1.16,.78,.52),smoothstep(.35,.65,n1)),smoothstep(.70,.88,N.y)*.72);'},
 coast:{tree:null,water:0x1f8f9c,land:'vec3 sandC=grey(texture2D(vC,p/5.).rgb)*vec3(1.45,1.16,.80)*(.7+.4*n2);g=mix(g,sandC,smoothstep(.70,.88,N.y)*smoothstep(15.,5.,vP.y+n1*9.));'},
 blossom:{tree:[7.0,3.3,5.3],water:0x3a3358,land:'g=mix(g,grey(g)*mix(vec3(1.15,.92,1.72),vec3(1.0,1.12,.85),smoothstep(.40,.60,n1)),smoothstep(.70,.88,N.y)*.8);'}
};
// the surface below: ice, lava or a sea of cloud. Returns null where the ground is dry
export function lowPlane(w){const k=w.th.water;if(k==='none')return null;const X=(w.gx-1)*w.gs,Z=(w.gz-1)*w.gs,big=k==='cloud'?16000:0,y=k==='cloud'?-34:k==='lava'?-3.2:-3.4;
 const m=k==='ice'?shiny({color:0xa9c4dc,roughness:.16,metalness:.05,envMapIntensity:1.1}):k==='lava'?matte({color:0x0c0710,roughness:1}):new THREE.MeshBasicMaterial({color:0xffffff});
 m.onBeforeCompile=s=>{s.uniforms.nT={value:noiseTex()};s.uniforms.uT=w.uT;s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 vP;uniform sampler2D nT;uniform float uT;\n'+s.fragmentShader;
  if(k==='ice')s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`float a=texture2D(nT,vP.xz*.30/64.).g,b=texture2D(nT,vP.xz*.30/64.+.41).g;float cr=1.-smoothstep(.0,.018,abs(a-b));float sn=smoothstep(.50,.62,texture2D(nT,vP.xz*.07/64.+.2).g);diffuseColor.rgb=mix(diffuseColor.rgb*(.62+.5*a),vec3(.82,.88,.95),max(cr*.55,sn*.8));`);
  if(k==='lava')s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`{vec2 q=vP.xz*.16/64.;float f=texture2D(nT,q*2.+uT*.0016).g;float a=texture2D(nT,q+vec2(f*.05,uT*.0010)).g,b=texture2D(nT,q*1.9-vec2(uT*.0014,f*.04)).g;float h=smoothstep(.30,.0,abs(a-.5)*3.2)*.85+smoothstep(.52,.70,b)*.8;h*=.75+.25*sin(uT*.7+a*18.);totalEmissiveRadiance+=mix(vec3(.10,.015,.12),mix(vec3(1.05,.10,.55),vec3(1.7,.72,1.0),smoothstep(.7,1.35,h)),smoothstep(.12,.75,h));}`);
  if(k==='cloud')s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`{vec2 q=vP.xz+uT*2.;float d=length(vP.xz-cameraPosition.xz);float a=texture2D(nT,q*.09/64.).g*.62+texture2D(nT,q*.31/64.+.3).g*.38,b=texture2D(nT,(q+vec2(26.,40.))*.09/64.).g*.62+texture2D(nT,(q+vec2(26.,40.))*.31/64.+.3).g*.38;float l=clamp(.5+(a-b)*5.2,0.,1.);float v=smoothstep(.30,.70,a);diffuseColor.rgb=mix(vec3(.20,.18,.36),vec3(.86,.62,.64),clamp(l*.55+v*.55,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.44,.50),smoothstep(900.,6500.,d));}`)};
 const g=new THREE.PlaneGeometry(big||X,big||Z);g.rotateX(-Math.PI/2);g.translate(w.x0+X/2,y,w.z0+Z/2);const o=new THREE.Mesh(g,m);o.receiveShadow=false;if(big)o.frustumCulled=false;return o}
// scanned boulders, big ones away from the road, sunk into the slope
export async function rocks(w){const c=w.th.rocks;if(!c)return;const[n,lo,hi,tint]=c,g0=(await model('props')).getObjectByName('boulder'),R=rng(31),W=(w.gx-1)*w.gs,Z=(w.gz-1)*w.gs,L=[],N=LITE?n*.6|0:n;let far=null;g0.updateWorldMatrix(true,true);const parts=[];g0.traverse(o=>{if(o.isMesh)parts.push(o)});
 for(let i=0;i<40000&&L.length<N;i++){const x=w.x0+R()*W,z=w.z0+R()*Z,d=w.bil(w.D,x,z);if(d<17||d>190||R()>.15+.85*Math.exp(-(d-17)/70))continue;if(fbm(x*.02+9,z*.02,3)<-.05)continue;const s=(lo+(hi-lo)*R()**2.2)*Math.min(1,(d-10)/14);const y=w.height(x,z);if(y<(w.th.water==='none'?-90:-2.6))continue;L.push([x,y,z,s])}
 // one batch for each square of the map, so rocks out of sight cost nothing
 const B=new Map();for(const a of L){const k=Math.floor(a[0]/380)+','+Math.floor(a[2]/380);(B.get(k)||B.set(k,[]).get(k)).push(a)}
 const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();for(const p of parts){const g=p.geometry.clone();for(const k of Object.keys(g.attributes)){const a=g.attributes[k],f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)f[i*a.itemSize+j]=a.getComponent(i,j);g.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize))}g.applyMatrix4(p.matrixWorld);const m=matte({map:p.material.map,roughness:.95,color:tint});
  for(const a of B.values()){const im=new THREE.InstancedMesh(g,m,a.length);a.forEach(([x,y,z,s],i)=>im.setMatrixAt(i,M.compose(new THREE.Vector3(x,y-.18*s,z),q.setFromEuler(e.set(R()*.5-.25,R()*6.28,R()*.5-.25)),new THREE.Vector3(s*(.8+R()*.5),s*(.7+R()*.7),s*(.8+R()*.5)))));im.computeBoundingSphere();im.castShadow=!LITE;im.receiveShadow=!LITE;w.scene.add(im)}}}
// snow or embers that drift around the camera: one draw call, moved by the shader
export function flakes(w){const k=w.th.flakes;if(!k)return;const n=ECO?260:LITE?420:900,P=new Float32Array(n*3),R=rng(3);for(let i=0;i<n*3;i++)P[i]=R();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));const sn=k==='snow';
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:sn?THREE.NormalBlending:THREE.AdditiveBlending,uniforms:{uT:w.uT},vertexShader:`uniform float uT;varying float vA;void main(){vec3 B=vec3(46.,20.,46.);vec3 p=position*B+vec3(sin(uT*.7+position.y*20.)*1.2,uT*${sn?'-3.2':'1.7'}*(.6+position.x),cos(uT*.6+position.x*17.)*1.2);p=mod(p-cameraPosition,B)-B*.5+cameraPosition;vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;vA=smoothstep(1.,4.,d)*smoothstep(23.,14.,d)${sn?'*.75':'*(.35+.65*fract(position.z*31.+uT*.6))'};gl_PointSize=clamp(${sn?'95.':'62.'}*(.5+position.z)/max(d,1.),1.5,${sn?'9.':'6.'});gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying float vA;void main(){float r=length(gl_PointCoord-.5);float a=vA*smoothstep(.5,.18,r);if(a<.02)discard;gl_FragColor=vec4(${sn?'vec3(.92,.95,1.)':'vec3(1.,.42,.74)'},a);}`});
 const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=5;w.scene.add(o)}
// soft clouds that stand beside and below the road
export function clouds(w){if(w.th.water!=='cloud')return;const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),R=rng(8);for(let i=0;i<150;i++){const a=R()*6.28,d=Math.sqrt(R()),px=256+Math.cos(a)*d*165,py=150+Math.sin(a)*d*52-(1-Math.abs(Math.cos(a)*d))*32,r=22+R()*40,l=Math.min(1,Math.max(0,(200-py)/130)),g=x.createRadialGradient(px,py,0,px,py,r);const col=[96+140*l,84+104*l,134+62*l].map(Math.round).join();g.addColorStop(0,`rgba(${col},.32)`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const P=[],n=LITE?64:110,X=(w.gx-1)*w.gs,Z=(w.gz-1)*w.gs;for(let i=0;i<6000&&P.length<n;i++){const px=w.x0+R()*X,pz=w.z0+R()*Z,d=w.bil(w.D,px,pz);if(d<62)continue;const s=(55+R()*120)*Math.min(1.5,.6+d/220);P.push([px,-30+R()*46-s*.08,pz,s])}
 // columns under the road fade into cloud, so a few low ones sit right below it too
 const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,.5);g.index=q.index;g.attributes={...q.attributes};P.sort((a,b)=>b[3]-a[3]);g.setAttribute('inst',new THREE.InstancedBufferAttribute(new Float32Array(P.flat()),4));g.instanceCount=P.length;
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:t}},vertexShader:`attribute vec4 inst;varying vec2 u;varying float f;void main(){u=uv;vec3 d=cameraPosition-inst.xyz;float l=length(d.xz);vec3 r=vec3(d.z,0.,-d.x)/max(l,1.);vec3 p=inst.xyz+r*position.x*inst.w+vec3(0.,position.y*inst.w,0.);f=smoothstep(45.,130.,l)*smoothstep(3200.,1500.,l);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(f<.01)gl_Position=vec4(2.,2.,2.,1.);}`,fragmentShader:'uniform sampler2D m;varying vec2 u;varying float f;\n#include <common>\nvoid main(){vec4 c=texture2D(m,u);c.a*=f*.9;if(c.a<.02)discard;gl_FragColor=c;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=3;w.scene.add(o)}
export {G as GREY};
