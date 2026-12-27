// Neon circuits: the rails, road edges and frames are the light source, and a city of one draw call stands around them.
// Everything glows through the materials, so there are no extra lamps to pay for on a small computer.
import * as THREE from 'three';
import {tex,pbr,noiseTex} from '../render/assets.js';import {LITE,ECO} from '../core/quality.js';import {matte,shiny} from '../render/cheap.js';import {rng} from '../core/util.js';
// one colour field over the whole place, so rail, road and windows next to each other always agree
const PAL={city:['1.,.16,.62','.42,.22,1.','.10,.72,1.'],sea:['.06,.82,.92','.24,.34,1.','.78,.22,1.']};
const field=k=>{const[a,b,c]=PAL[k];return`vec3 nc(vec3 p){float a=.5+.5*sin(p.x*.0085+p.z*.0062+p.y*.02),b=.5+.5*sin(p.z*.0105-p.x*.0047+2.);return mix(mix(vec3(${a}),vec3(${b}),smoothstep(.15,.8,a)),vec3(${c}),smoothstep(.45,.95,b));}\n`};
const world=s=>{s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;')};
const glow=LITE?1.05:2.1;
export function neonMats(w,M){const k=w.def.neon,F=field(k),std=shiny,lit=(o,amt)=>{const m=std(o);m.onBeforeCompile=s=>{world(s);s.fragmentShader='varying vec3 vW;\n'+F+s.fragmentShader.replace('#include <emissivemap_fragment>',`totalEmissiveRadiance=nc(vW)*${amt.toFixed(2)};`)};m.customProgramCacheKey=()=>'nl'+k+amt;return m};
 // road: dark and damp, a tube of light along each side that spills over the tarmac, light running with the traffic
 const r0=M.road.onBeforeCompile;M.road.envMapIntensity=.8;M.road.onBeforeCompile=s=>{r0(s);world(s);s.uniforms.uT=w.uT;s.fragmentShader='varying vec3 vW;uniform float uT;\n'+F+s.fragmentShader.replace(ECO?'#include <emissivemap_fragment>':'#include <roughnessmap_fragment>',`#include <${ECO?'emissivemap':'roughnessmap'}_fragment>
  {diffuseColor.rgb*=vec3(.40,.38,.50);vec3 q=nc(vW);float t=abs(vR.y),fw=fwidth(vR.y);float ed=smoothstep(.13+fw,.06,abs(t-8.02))*min(1.,.16/max(fw,.16));float run=.72+.6*pow(.5+.5*sin(vR.x*.105-uT*9.),6.);
   float dash=smoothstep(.10+fw,.04,t)*step(fract(vR.x/9.),.36)*min(1.,.1/max(fw,.1));float sp=exp(-(8.4-t)*.55)+pud*.35*exp(-(8.4-t)*.16);float sheen=.5+.8*texture2D(nT,vR*vec2(.03,.6)/64.*4.).g;
   totalEmissiveRadiance=q*(ed*run*${(glow*1.15).toFixed(2)}+dash*.8+sp*.34*sheen+diffuseColor.rgb*.5);}`)};
 M.road.customProgramCacheKey=()=>'nr'+k;
 // barrier: dark panels that catch the light of the rail above
 const conc=pbr('concrete');conc.color.setRGB(.15,.14,.22);const c0=M.conc.onBeforeCompile;conc.onBeforeCompile=s=>{c0.call(conc,s);world(s);s.fragmentShader='varying vec3 vW;\n'+F+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=nc(vW)*(diffuseColor.rgb*.9+.012);')};
 const land=matte({roughness:.55});land.onBeforeCompile=s=>{world(s);s.uniforms.aC={value:tex('asphalt_worn_c',true)};s.uniforms.nT={value:noiseTex()};s.fragmentShader='varying vec3 vW;uniform sampler2D aC,nT;\n'+F+s.fragmentShader.replace('#include <map_fragment>',`vec2 p=vW.xz;float n=texture2D(nT,p*.05/64.).g;diffuseColor.rgb=texture2D(aC,p/6.).rgb*vec3(.42,.40,.55)*(.6+.7*n);`).replace('#include <emissivemap_fragment>',`{vec2 g=(fract(vW.xz/${CELL}.)-.5)*${CELL}.;vec2 e=${CELL/2}.-abs(g);float f=fwidth(vW.x)+fwidth(vW.z);
  /* streets between the blocks: kerb light, and lamps every 15 metres */
  float d=min(e.x,e.y);float l=(e.x<e.y?vW.z:vW.x);float lamp=exp(-pow((fract(l/15.)-.5)*15.,2.)*.06-pow(d-5.,2.)*.12);totalEmissiveRadiance=diffuseColor.rgb*mix(vec3(1.,.74,.50),nc(vW)*1.6,.45)*lamp*2.4*exp(-f*.25)+diffuseColor.rgb*nc(vW)*.22;}`)};
 conc.customProgramCacheKey=()=>'nc'+k;land.customProgramCacheKey=()=>'ng'+k;
 return Object.assign(M,{conc,land,trim:lit({color:0x14121d,roughness:.4},glow),glow:lit({color:0x14121d,roughness:.4},glow*1.2),rose:lit({color:0x1a1626,roughness:.4},.9),pad:lit({color:0x1a1626,roughness:.4},glow*1.25),line:std({color:0x8d88a0,roughness:.7}),kerb:lit({color:0x2a2440,roughness:.6},.5),steel:std({color:0x1b1b29,roughness:.42,metalness:.55}),seat:std({color:0x1d1a2c,roughness:.6})})}
// city blocks on a street grid. Windows are drawn by the shader in metres, so every tower has floors of the same height.
export const CELL=62;
export function city(w){const R=rng(17),k=w.def.neon,sea=k==='sea',L=[],col=[],b=w.box,W=(w.gx-1)*w.gs,H=(w.gz-1)*w.gs,cx=w.x0+W/2,cz=w.z0+H/2;
 for(let i=Math.floor(w.x0/CELL)+1;i<(w.x0+W)/CELL-1;i++)for(let j=Math.floor(w.z0/CELL)+1;j<(w.z0+H)/CELL-1;j++){const x=(i+.5)*CELL,z=(j+.5)*CELL;const out=Math.max(b[0]-x,x-b[2],b[1]-z,z-b[3],0);
  if(sea&&out<275)continue;let d=1e9;for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)d=Math.min(d,w.bil(w.D,x+u*20,z+v*20));if(!sea&&d<24)continue;if(R()<(sea?.25:.12))continue;
  // low next to the road, tall behind, one landmark now and then
  const far=Math.min(1,d/260),h=(16+R()*26+far*(30+R()*95))*(R()<.07?1.7:1),a=18+R()*22,c=18+R()*22,seed=R(),two=R()<.55&&h>45;const put=(x,z,a,h,c,y=1.8)=>{L.push([x,y+h/2,z,a,h,c]);col.push(seed)};
  if(two){put(x,z,a,h*.62,c);put(x+(R()-.5)*5,z+(R()-.5)*5,a*.68,h*.4,c*.68,1.8+h*.6)}else put(x,z,a,h,c);if(h>95)put(x,z,1.1,18+R()*16,1.1,h)}
 /* houses that are part of the playground (roof park): [x, middle height, z, width, height, depth] */for(const e of w.extra||[]){L.push(e);col.push(R())}
 const g=new THREE.BoxGeometry(1,1,1);g.setAttribute('aS',new THREE.InstancedBufferAttribute(new Float32Array(col),1));const m=shiny({color:0x232131,roughness:.38,metalness:.2});
 m.customProgramCacheKey=()=>'nb'+k;
 m.onBeforeCompile=s=>{s.vertexShader='attribute float aS;varying vec3 vW,vN2,vH,vK;varying float vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 k=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vH=position*k;vK=k*.5;vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vN2=normal;vS=aS;}');
  s.fragmentShader='varying vec3 vW,vN2,vH,vK;varying float vS;\n'+field(k)+`float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n`+s.fragmentShader.replace('#include <emissivemap_fragment>',`if(abs(vN2.y)<.5){vec3 E=vK-abs(vH);bool fx=abs(vN2.x)>.5;float u=fx?vW.z:vW.x,e=fx?E.z:E.x;float ww=1.5+1.1*fract(vS*13.7);vec2 c=vec2(u/ww,vW.y/3.3),id=floor(c),q=fract(c),f=fwidth(c);
   float on=.10+.26*fract(vS*7.3),fl=step(.86,h2(vec2(id.y,vS*91.)));/* some whole floors stay lit */float r=h2(id+vS*37.+(fx?5.:0.));float lit=max(step(1.-on,r),fl*step(.25,r));lit*=step(1.2,e);
   vec2 a=smoothstep(vec2(.10,.30)-f,vec2(.10,.30)+f,q)*smoothstep(vec2(.90,.82)+f,vec2(.90,.82)-f,q);float win=a.x*a.y;float far=smoothstep(.35,1.1,max(f.x,f.y));float v=mix(win*lit*(.18+.95*pow(fract(r*17.),1.6))*(.7+.5*q.y),on*.20,far);
   vec3 tint=mix(vec3(1.,.72,.44),vec3(.62,.78,1.),step(.62,fract(vS*3.7+r*.35)));totalEmissiveRadiance+=tint*v*.62;diffuseColor.rgb*=1.-.55*win*(1.-far);
   float st=step(.60,fract(vS*5.1)),w1=.22+fwidth(e);totalEmissiveRadiance+=nc(vW)*(st*smoothstep(w1,w1*.5,e)*min(1.,.3/w1)+step(.45,fract(vS*9.7))*smoothstep(.32,.18,abs(E.y-1.))*step(0.,vH.y)*step(vN2.y,.5)*step(0.,vW.y-14.))*1.15;
   totalEmissiveRadiance+=nc(vW)*diffuseColor.rgb*.9*exp(-vW.y*.045);}else diffuseColor.rgb*=.4;`)};
 const im=new THREE.InstancedMesh(g,m,L.length),t=new THREE.Matrix4();L.forEach((a,i)=>im.setMatrixAt(i,t.makeScale(a[3],a[4],a[5]).setPosition(a[0],a[1],a[2])));im.frustumCulled=false;im.matrixAutoUpdate=false;return im}
