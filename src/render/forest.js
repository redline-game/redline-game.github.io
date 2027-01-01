// Instanced trees: full mesh near, light mesh mid, camera-facing impostors far. Impostors are rendered from the real trees at start-up.
import * as THREE from 'three';
import {tex} from './assets.js';
import {LITE,ECO} from '../core/quality.js';import {matte} from './cheap.js';
/* one tree far away is two triangles: on Chromebooks fewer, bigger groups cost less than skipping some */const CH=ECO?1500:LITE?700:220,VIEWS=8,W=192,HH=384;
export class Forest{
 constructor(gfx,treesScene,items){ // items: {x,y,z,s,r,k}  k = 0 fir,1 sapling a,2 sapling b
  this.items=items;this.g=new THREE.Group();const get=n=>treesScene.getObjectByName(n);
  const twig=matte({map:tex('twig_c',true),alphaTest:.42,side:THREE.DoubleSide,roughness:.8,envMapIntensity:LITE?2.8:1.5});twig.color.setRGB(1.5,1.62,1.1);
  twig.onBeforeCompile=s=>{s.uniforms.uT=this.uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;
   #ifdef USE_INSTANCING
   vec3 ip=instanceMatrix[3].xyz;float ph=ip.x*.3+ip.z*.2;float sw=position.y*position.y*.0009;transformed.x+=sin(uT*1.1+ph)*sw+sin(uT*3.3+position.y*1.7+ph)*.018;transformed.z+=cos(uT*.9+ph)*sw;
   #endif`);
   // light leaking through needles
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS>0
   float tr=pow(max(0.,dot(-normalize(vViewPosition),directionalLights[0].direction)),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(1.,.9,.45)*tr*.35;
   #endif`)};
  this.uT={value:0};
  const tm=n=>matte({map:tex(n,true),roughness:.95,envMapIntensity:.7});const M={twig,trunk:tm('trunk_c'),bark:tm('bark_c'),sbark:tm('sbark_c')};
  const parts=[[[['firA_trunk0','trunk'],['firA_branch0','bark'],['firA_twig0','twig']],[['firA_trunk1','trunk'],['firA_twig1','twig']]],[[['sapA_branch0','sbark'],['sapA_twig0','twig']],[['sapA_branch1','sbark'],['sapA_twig1','twig']]],[[['sapB_branch0','sbark'],['sapB_twig0','twig']],[['sapB_branch1','sbark'],['sapB_twig1','twig']]]];
  this.H=[19.5,9.3,8.2];this.WD=[8.2,6.4,5.4];const cap=[[34,34,34],[150,130,130]];
  const geo=n=>{const o=get(n);o.updateWorldMatrix(true,false);const g=o.geometry.clone();
   // unpack quantised attributes to floats so transforms are exact
   for(const k of Object.keys(g.attributes)){const a=g.attributes[k],f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)f[i*a.itemSize+j]=a.getComponent(i,j);g.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize))}g.applyMatrix4(o.matrixWorld);return g};
  this.lod=parts.map((t,k)=>t.map((l,j)=>l.map(([n,m])=>{const im=new THREE.InstancedMesh(geo(n),M[m],cap[j][k]);im.count=0;im.frustumCulled=false;im.receiveShadow=!LITE;this.g.add(im);return im})));
  this.bake(gfx,parts,geo,M);
  // spatial grid
  this.cell=40;this.grid=new Map();items.forEach((t,i)=>{const c=Math.floor(t.x/40)*9973+Math.floor(t.z/40);let a=this.grid.get(c);if(!a)this.grid.set(c,a=[]);a.push(i)});
  this.imps(items);this.last=new THREE.Vector3(1e9,0,0)}
 bake(gfx,parts,geo,M){const r=gfx.r;const rt=this.rt=new THREE.WebGLRenderTarget(W*VIEWS,HH*3,{type:THREE.UnsignedByteType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:4});
  const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera();const bm={};for(const k in M)bm[k]=new THREE.ShaderMaterial({uniforms:{m:{value:M[k].map}},side:THREE.DoubleSide,vertexShader:'varying vec2 u;varying vec3 p;void main(){u=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;varying vec3 p;uniform sampler2D m;void main(){vec4 c=texture2D(m,u);if(c.a<.35)discard;float ao=${k==='twig'?'mix(.62,1.08,smoothstep(.2,2.8,length(p.xz)))':'.7'};gl_FragColor=vec4(c.rgb*ao${k==='twig'?'*vec3(.87,.91,.82)':''},1.);}`});
  const oc=new THREE.Color();r.getClearColor(oc);const oa=r.getClearAlpha();r.setRenderTarget(rt);r.setClearColor(0x1c2412,0);r.clear();r.autoClear=false;
  parts.forEach((t,k)=>{const g=new THREE.Group();for(const[n,m]of t[0])g.add(new THREE.Mesh(geo(n),bm[m]));sc.add(g);const h=this.H[k],w=this.WD[k];cam.left=-w/2;cam.right=w/2;cam.top=h;cam.bottom=0;cam.near=.1;cam.far=60;cam.updateProjectionMatrix();
   for(let v=0;v<VIEWS;v++){const a=v/VIEWS*Math.PI*2;cam.position.set(Math.sin(a)*25,0,Math.cos(a)*25);cam.lookAt(0,0,0);rt.viewport.set(v*W,k*HH,W,HH);rt.scissor.set(v*W,k*HH,W,HH);rt.scissorTest=true;r.setRenderTarget(rt);r.clear(true,true);r.render(sc,cam)}sc.remove(g)});
  rt.scissorTest=false;rt.viewport.set(0,0,W*VIEWS,HH*3);r.setRenderTarget(null);r.autoClear=true;r.setClearColor(oc,oa)}
 imps(items){const q=new THREE.PlaneGeometry(1,1);q.translate(0,.5,0);
  const mat=matte({map:this.rt.texture,alphaTest:.4,roughness:.9,side:THREE.DoubleSide,envMapIntensity:LITE?2.8:1.5});mat.color.setRGB(1.6,1.7,1.25);this.uN={value:115};this.uS={value:new THREE.Vector3(0,1,0)};
  const vs=(shadow)=>s=>{s.uniforms.uN=this.uN;s.uniforms.uS=this.uS;s.vertexShader='attribute vec4 inst;attribute vec2 kd;uniform float uN;uniform vec3 uS;\n'+(shadow?'':'varying vec3 vNW;\n')+s.vertexShader
   .replace('#include <uv_vertex>',`vec3 ip=inst.xyz;vec3 cd=${shadow?'uS':'cameraPosition-ip'};float cl=length(cd.xz);cd=vec3(cd.x/cl,0.,cd.z/cl);vec3 rt2=vec3(cd.z,0.,-cd.x);
    float an=atan(cd.x,cd.z)-kd.y;float vw=mod(floor(an/6.2831853*${VIEWS}.+.5),${VIEWS}.);
    vMapUv=vec2((uv.x+vw)/${VIEWS}.,(uv.y+kd.x)/3.);`)
   .replace('#include <begin_vertex>',`float hh=kd.x<.5?19.5:kd.x<1.5?9.3:8.2;float ww=kd.x<.5?8.2:kd.x<1.5?6.4:5.4;vec3 transformed=ip+rt2*position.x*ww*inst.w+vec3(0.,position.y*hh*inst.w,0.);
    ${shadow?'':'if(length(cameraPosition.xz-ip.xz)<uN)transformed=vec3(0.,-9999.,0.);vNW=normalize(cd*.45+rt2*(uv.x-.5)*1.7+vec3(0.,.45,0.));'}`);
   if(!shadow){s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);');s.fragmentShader='varying vec3 vNW;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize((viewMatrix*vec4(vNW,0.)).xyz);vec3 nonPerturbedNormal=normal;').replace('#include <map_fragment>',`#include <map_fragment>
     diffuseColor.a=smoothstep(.15,.6,diffuseColor.a*1.25);diffuseColor.rgb/=max(.55,sampledDiffuseColor.a);`)}};
  mat.onBeforeCompile=vs(false);const dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:this.rt.texture,alphaTest:.4,side:THREE.DoubleSide});dep.onBeforeCompile=vs(true);
  // chunked for culling
  const ch=new Map();items.forEach(t=>{const c=Math.floor(t.x/CH)+','+Math.floor(t.z/CH);let a=ch.get(c);if(!a)ch.set(c,a=[]);a.push(t)});
  this.chunks=[];for(const a of ch.values()){const g=new THREE.InstancedBufferGeometry();g.index=q.index;g.attributes={...q.attributes};const I=new Float32Array(a.length*4),K=new Float32Array(a.length*2);const box=new THREE.Box3();a.forEach((t,i)=>{I.set([t.x,t.y,t.z,t.s],i*4);K.set([t.k,t.r],i*2);box.expandByPoint(new THREE.Vector3(t.x,t.y,t.z));box.expandByPoint(new THREE.Vector3(t.x,t.y+22,t.z))});
   g.setAttribute('inst',new THREE.InstancedBufferAttribute(I,4));g.setAttribute('kd',new THREE.InstancedBufferAttribute(K,2));g.instanceCount=a.length;g.boundingSphere=box.getBoundingSphere(new THREE.Sphere());g.boundingBox=box;const m=new THREE.Mesh(g,mat);m.castShadow=true;m.customDepthMaterial=dep;this.g.add(m);this.chunks.push(m)}}
 update(p,dt,sd,q='high'){this.uT.value+=dt;this.uS.value.copy(sd);const NR={eco:0,lite:0,low:0,medium:22,high:36,ultra:50}[q],MR={eco:18,lite:26,low:45,medium:80,high:110,ultra:130}[q];
  if((p.x-this.last.x)**2+(p.z-this.last.z)**2<9&&this.lq===q)return;this.last.copy(p);this.lq=q;
  const cnt=[[0,0,0],[0,0,0]],m=new THREE.Matrix4(),R=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),P=new THREE.Vector3(),S=new THREE.Vector3();const cx=Math.floor(p.x/40),cz=Math.floor(p.z/40),n=Math.ceil(MR/40);const L=[];
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const a=this.grid.get((cx+i)*9973+cz+j);if(a)for(const k of a){const t=this.items[k];const d=Math.hypot(t.x-p.x,t.z-p.z);if(d<MR)L.push([d,t])}}
  L.sort((a,b)=>a[0]-b[0]);let lim=MR;
  for(const[d,t]of L){let l=d<NR?0:1;if(l===0&&cnt[0][t.k]>=this.lod[t.k][0][0].instanceMatrix.count)l=1;if(l===1&&cnt[1][t.k]>=this.lod[t.k][1][0].instanceMatrix.count){lim=Math.min(lim,d);break}
   const i=cnt[l][t.k]++;m.compose(P.set(t.x,t.y,t.z),R.setFromAxisAngle(Y,t.r),S.setScalar(t.s));for(const im of this.lod[t.k][l])im.setMatrixAt(i,m)}
  this.uN.value=lim;for(let l=0;l<2;l++)for(let k=0;k<3;k++)for(const im of this.lod[k][l]){im.count=cnt[l][k];im.visible=im.count>0;im.instanceMatrix.needsUpdate=true}}
}
