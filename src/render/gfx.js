import {LITE,SLOW} from '../core/quality.js';
// Renderer, sky, sun, fog and post-processing.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';

// Fog that glows towards the sun and thins with height, shared by every material.
export const fogU={uSunDir:{value:new THREE.Vector3(0,1,0)},uSunFog:{value:new THREE.Color(1,.6,.3)},uFogH:{value:new THREE.Vector2(0,.004)},uFogC:{value:new THREE.Color()}};
THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif';
THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvec4 fw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nfw=instanceMatrix*fw;\n#endif\nvFogW=(modelMatrix*fw).xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;uniform float fogDensity;uniform vec3 uSunDir;uniform vec3 uSunFog;uniform vec2 uFogH;varying vec3 vFogW;\n#endif';
THREE.ShaderChunk.fog_fragment=`#ifdef USE_FOG
 vec3 fd=vFogW-cameraPosition;float fl=length(fd);fd/=max(fl,.001);
 float hh=uFogH.y*fd.y; float ha=exp(-max(0.,cameraPosition.y-uFogH.x)*uFogH.y);
 float od=fogDensity*ha*(abs(hh)>1e-5?(1.-exp(-clamp(hh*fl,-6.,30.)))/hh:fl);
 float ff=1.-exp(-od);
 float sd=max(0.,dot(fd,uSunDir));
 vec3 fc=fogColor+uSunFog*(pow(sd,6.)*.55+pow(sd,40.)*.7);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);
#endif`;
if(LITE){// straight to the screen: tone mapping happens after fog, inside each material
 THREE.ShaderChunk.fog_pars_fragment=THREE.ShaderChunk.fog_pars_fragment.replace('uniform vec3 fogColor;','uniform vec3 fogColor;uniform vec3 uFogC;');
 THREE.ShaderChunk.fog_fragment=THREE.ShaderChunk.fog_fragment.replace('vec3 fc=fogColor','vec3 fc=uFogC');
 const fog=THREE.ShaderChunk.fog_fragment;THREE.ShaderChunk.fog_fragment='';THREE.ShaderChunk.tonemapping_fragment=fog+'\n'+THREE.ShaderChunk.tonemapping_fragment;
 THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping(vec3 color){color*=toneMappingExposure*1.02;color=clamp((color*(2.51*color+.03))/(color*(2.43*color+.59)+.14),0.,1.);float l=dot(color,vec3(.2126,.7152,.0722));color=mix(vec3(l),color,1.2);color=mix(color,color*color*(3.-2.*color),.34);return max(color*mix(vec3(.93,.94,1.07),vec3(1.05,1.,.94),smoothstep(.1,.8,l)),0.);}`)}
// Light renderer: one filtered shadow lookup instead of five, and dull surfaces (ground, concrete, trees) skip all highlight and reflection maths.
if(LITE){const C=THREE.ShaderChunk,cut=(k,a,b)=>{const t=C[k],n=t.replace(a,b);if(n===t)console.warn('shader part not found: '+k);C[k]=n};
 cut('shadowmap_pars_fragment',/vec2 texelSize = vec2\( 1\.0 \) \/ shadowMapSize;[\s\S]*?\) \* 0\.2;/,'shadow = texture( shadowMap, shadowCoord.xyz );');
 cut('lights_physical_pars_fragment',/(void RE_Direct_Physical\([^{]*\{)/,'$1\n#ifdef MATTE\nreflectedLight.directDiffuse += saturate( dot( geometryNormal, directLight.direction ) ) * directLight.color * BRDF_Lambert( material.diffuseContribution );\n#else');
 cut('lights_physical_pars_fragment',/(irradiance \* diffuseBRDF \* \( 1\.0 - F \);)/,'$1\n#endif');
 cut('lights_physical_pars_fragment',/(void RE_IndirectSpecular_Physical\([^{]*\{)([\s\S]*?reflectedLight\.indirectSpecular \+= indirectSpecular;)/,'$1\n#ifndef MATTE$2\n#endif');
 cut('lights_fragment_maps',/#if defined\( USE_ENVMAP \) && defined\( RE_IndirectSpecular \)/,'#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular ) && ! defined( MATTE )')}
const dull=m=>LITE&&m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&!m.metalness&&m.roughness>=.8&&!m.roughnessMap&&!m.transparent&&!m.userData.gloss;
const patched=new WeakSet();
export function fogPatch(scene){scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){if(patched.has(m)||m.fog===false||m.isShaderMaterial)continue;patched.add(m);if(dull(m))(m.defines||={}).MATTE='';
  const p=Object.hasOwn(m,'onBeforeCompile')?m.onBeforeCompile:null;m.onBeforeCompile=(s,r)=>{Object.assign(s.uniforms,fogU);p&&p.call(m,s,r)};const key=p?p.toString().length+':'+m.uuid:'';m.customProgramCacheKey=()=>key;m.needsUpdate=true}})}

export const WEATHER={
 shop:{name:'Workshop',hdr:'shop',rot:130*Math.PI/180,sun:0xe9ecff,sunI:1.1,el:74,env:.62,bg:.4,fog:0x1a1d33,sunFog:0x000000,den:0,exp:LITE?1:1.35,wet:0,grip:1,lift:[.004,.004,.016],gain:[1,.99,1.03],sat:1.04},
 golden:{name:'Golden hour',hdr:'golden',sun:0xffb066,sunI:5.2,el:13,env:1.0,bg:.85,fog:0xc08a70,sunFog:0xff8a34,den:.0007,exp:1.1,wet:.26,grip:1,lift:[.012,.006,.018],gain:[1.05,1,.95],sat:1.08},
 day:{name:'Clear',hdr:'day',sun:0xfff1dc,sunI:5.2,el:42,env:.7,bg:.7,fog:0x9dbbdc,sunFog:0x665840,den:.00042,exp:.92,wet:0,grip:1,lift:[0,.004,.012],gain:[1.02,1,.98],sat:1.08},
 overcast:{name:'Mist',hdr:'overcast',sun:0xdfe6f0,sunI:1.1,el:50,env:.95,bg:.8,fog:0xb4bcc8,sunFog:0x101010,den:.0032,exp:1,wet:.45,grip:.86,lift:[0,.004,.012],gain:[.98,1,1.04],sat:.95},
 rain:{name:'Rain',hdr:'overcast',sun:0xc8d4e6,sunI:.6,el:55,env:.62,bg:.5,fog:0x7f8a9c,sunFog:0x050505,den:.0036,exp:.98,wet:1,grip:.72,rain:1,lift:[0,.004,.014],gain:[.95,1,1.06],sat:.9},
 dusk:{name:'Blue hour',hdr:'dusk',sun:0xff9468,sunI:3.4,el:9,env:.62,bg:.62,fog:0x4a4680,sunFog:0xd0604a,den:.00085,exp:1.08,wet:.42,grip:.98,night:.6,lift:[.01,.008,.028],gain:[1,.97,1.06],sat:1.02},
 night:{name:'Night',hdr:'dusk',sun:0x9db4e8,sunI:.42,el:38,env:.09,bg:.05,fog:0x0b1020,sunFog:0x080c18,den:.0012,exp:1.15,wet:.35,grip:.95,night:1,lift:[.004,.006,.02],gain:[.98,1,1.06],sat:.95},
 neon:{name:'Neon night',hdr:'neon',sun:0xa98cff,sunI:1.5,el:44,env:1.5,bg:1,fog:0x1c1140,sunFog:0x100a20,den:.0011,exp:1.12,wet:.5,grip:1,night:1,lift:[.008,.004,.026],gain:[1.02,.97,1.08],sat:1.12},
};
const Final={uniforms:{tDiffuse:{value:null},uT:{value:0},uLift:{value:new THREE.Vector3()},uGain:{value:new THREE.Vector3(1,1,1)},uSat:{value:1},uExp:{value:1},uSun:{value:new THREE.Vector3()},uRay:{value:0},uSpeed:{value:0},uRain:{value:0},uAsp:{value:1.7}},
vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform float uT,uSat,uExp,uRay,uSpeed,uRain,uAsp;uniform vec3 uLift,uGain,uSun;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 rrt(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);return clamp(B*rrt(A*(c/.6)),0.,1.);}
void main(){vec2 uv=vUv;
 if(uRain>.01){vec2 g=vec2(uAsp,1.)*9.;for(int i=0;i<2;i++){vec2 p=uv*g*(1.+float(i)*.9)+float(i)*3.7;vec2 id=floor(p);float r=h(id);float life=fract(uT*.25*(.4+r)+r*7.);vec2 c=vec2(.3+.4*h(id+1.3),.3+.4*h(id+2.1));vec2 d=fract(p)-c;float rad=.13*r*(1.-life);float m=smoothstep(rad,rad*.4,length(d))*step(.55,r);uv-=d*m*.35*uRain/g*3.;}}
 vec2 c=uv-.5;vec3 col;
 float sp=uSpeed*dot(c,c)*.09;
 if(sp>.0005){col=vec3(0.);float j=h(gl_FragCoord.xy);for(int i=0;i<6;i++)col+=min(texture2D(tDiffuse,uv-c*sp*(float(i)+j)/6.).rgb,vec3(40.));col/=6.;}else col=texture2D(tDiffuse,uv).rgb;
 if(uRay>.01){vec2 d=(uSun.xy-uv)/18.;vec2 p=uv+d*h(gl_FragCoord.xy+uT);float a=0.;float w=1.;for(int i=0;i<18;i++){vec3 s=texture2D(tDiffuse,clamp(p,0.,1.)).rgb;a+=smoothstep(1.6,5.,dot(s,vec3(.33)))*w;w*=.93;p+=d;}
  float fall=1.-smoothstep(.1,1.1,length((uSun.xy-uv)*vec2(uAsp,1.)));col+=vec3(1.,.62,.32)*a/18.*uRay*fall;}
 col=aces(col*uExp);
 col=pow(col,vec3(1./2.2));
 col=col*uGain+uLift*(1.-col);
 float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,uSat);
 col=mix(col,col*col*(3.-2.*col),.22);
 col*=1.-.42*smoothstep(.25,.95,length(c*vec2(1.,.85))*1.25);
 col+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.018;
 gl_FragColor=vec4(col,1.);}`};
// skies are kept as small pictures (tools/make-skies.mjs) and turned back into real light levels here
const skies={},LUT=new Uint16Array(256*8);for(let j=0;j<2048;j++){const i=j/8;LUT[j]=THREE.DataUtils.toHalfFloat(Math.min(65504,i<=200?(i/200)**2.2:2**((i-200)/55*16)))}
// soft skies: neighbours that are almost the same shade are averaged, in steps finer than the picture has, so no blocks or bands show
const smooth=(s,W,H,r=7,lim=5)=>{const n=2*r+1,o=new Uint16Array(W*H*4),row=new Uint16Array(W*H);for(let k=0;k<3;k++){for(let y=0;y<H;y++){const a=y*W;let q=0;for(let x=-r;x<=r;x++)q+=s[(a+(x+W)%W)*4+k];for(let x=0;x<W;x++){row[a+x]=q;q+=s[(a+(x+r+1)%W)*4+k]-s[(a+(x-r+W)%W)*4+k]}}for(let x=0;x<W;x++){let q=0;for(let y=-r;y<=r;y++)q+=row[(y<0?0:y)*W+x];for(let y=0;y<H;y++){const i=(y*W+x)*4+k,m=q/(n*n),c=s[i],d=Math.abs(m-c);o[i]=Math.round((d<lim?m+(c-m)*d/lim:c)*8);q+=row[Math.min(H-1,y+r+1)*W+x]-row[Math.max(0,y-r)*W+x]}}}return o};
const ONE_=THREE.DataUtils.toHalfFloat(1);
const sky=n=>skies[n]||(skies[n]=(async()=>{const r=await fetch(`sky/${n}.webp`);if(!r.ok)throw Error('sky '+n);const b=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),W=b.width,H=b.height,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);b.close?.();const s=smooth(x.getImageData(0,0,W,H).data,W,H),d=new Uint16Array(W*H*4);for(let i=0;i<s.length;i+=4){d[i]=LUT[s[i]];d[i+1]=LUT[s[i+1]];d[i+2]=LUT[s[i+2]];d[i+3]=ONE_}
 const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat,THREE.HalfFloatType);t.colorSpace=THREE.LinearSRGBColorSpace;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.flipY=true;t.mapping=THREE.EquirectangularReflectionMapping;t.needsUpdate=true;return t})().catch(e=>{delete skies[n];throw e}));
export class Gfx{
 constructor(canvas){
  const r=this.r=new THREE.WebGLRenderer({canvas,antialias:LITE,powerPreference:'high-performance',stencil:false});
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;this.lite=LITE;if(LITE){r.toneMapping=THREE.CustomToneMapping;r.outputColorSpace=THREE.SRGBColorSpace;r.shadowMap.autoUpdate=false}r.info.autoReset=false;
  // after sleep the browser can drop the graphics; sky light and baked cards cannot be restored in place, so start fresh
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
  this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(60,1,.08,14000);this.scene.fog=new THREE.FogExp2(0xffffff,.001);
  const s=this.sun=new THREE.DirectionalLight(0xffffff,4);s.castShadow=true;s.shadow.bias=-.0004;s.shadow.normalBias=.06;this.scene.add(s,s.target);
  this.dyn=1;try{this.dyn=Math.min(1,Math.max(.55,+localStorage.getItem('redline.sharp')||1))}catch{}this.ft=16;this.q='high';this.hdr={};this.pm=new THREE.PMREMGenerator(r);this.t=0;this.fov=60;
  if(LITE){this.fin={uniforms:THREE.UniformsUtils.clone(Final.uniforms)};this.setQuality('lite');addEventListener('resize',()=>this.resize());return}
  this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});
  this.comp=new EffectComposer(r,this.rt);this.rp=new RenderPass(this.scene,this.cam);this.bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.22,.7,1.4);this.fin=new ShaderPass(Final);
  this.comp.addPass(this.rp);this.comp.addPass(this.bloom);this.comp.addPass(this.fin);this.fin.renderToScreen=true;
  this.setQuality('high');addEventListener('resize',()=>this.resize());
 }
 setQuality(q){this.q=q;const c={lite:[1,1024,0],low:[.6,1024,0],medium:[.85,2048,2],high:[1,3072,4],ultra:[1.5,4096,4]}[q];this.base=c[0];this.sun.shadow.mapSize.set(c[1],c[1]);this.sun.shadow.map?.dispose();this.sun.shadow.map=null;
  if(LITE)return this.resize();for(const t of[this.comp.renderTarget1,this.comp.renderTarget2]){t.samples=c[2];t.dispose()}this.resize()}
 resize(){const w=Math.max(innerWidth,320),h=Math.max(innerHeight,240);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();const pr=LITE?Math.min(devicePixelRatio,2,Math.sqrt((SLOW?.95e6:1.5e6)/(w*h)))*this.dyn:Math.min(Math.min(devicePixelRatio,2)*this.base,Math.sqrt(3.4e6/(w*h)))*this.dyn;
  this.r.setPixelRatio(pr);this.r.setSize(w,h,false);if(LITE)return;this.comp.setPixelRatio(pr);this.comp.setSize(w,h);this.fin.uniforms.uAsp.value=w/h}
 adapt(dt){ // sharpness follows the computer: drop within a second when frames are late, climb back after a calm spell. If a drop does not help, the graphics are not the problem, so the sharp picture comes back.
  const ms=dt*1000,lim=LITE?19:22;this.nf=(this.nf||0)+1;if(ms>lim)this.late=(this.late||0)+1;this.ac=(this.ac||0)+dt;this.rest=(this.rest||0)-dt;if(this.ac<.7||this.nf<14)return;const f=(this.late||0)/this.nf,av=this.ac/this.nf;this.ac=this.nf=this.late=0;if(this.noAdapt)return;
  if(this.skip){this.skip=0;return}/* the change itself costs a frame or two */
  if(this.was){const w=this.was;this.was=null;if(f>.25&&av>w.av*.93){this.set(w.dyn);this.rest=25;return}}
  if(f>.25&&this.rest<=0&&this.dyn>.55){if(this.rose)this.wait=Math.min(60,(this.wait||6)*2);this.rose=false;this.calm=0;this.was={av,dyn:this.dyn};this.set(Math.max(.55,this.dyn-.15))}
  else if(f<.05){this.calm=(this.calm||0)+.7;if(this.calm>=(this.wait||6)&&this.dyn<1){this.calm=0;this.rose=true;this.set(Math.min(1,this.dyn+.1))}}else this.calm=0}
 set(d){this.dyn=d;this.skip=1;this.resize();try{localStorage.setItem('redline.sharp',d.toFixed(2))}catch{}}
 // night sky over a city: stars, violet haze at the horizon and soft patches of coloured light that show up in the paint of the cars
 neonSky(lit){const c=document.createElement('canvas'),K=lit?.5:2;c.width=1024*K;c.height=512*K;const x=c.getContext('2d');x.scale(K,K);const g=x.createLinearGradient(0,0,0,512);for(const[a,b]of lit?[[0,'#5a5486'],[.3,'#453f70'],[.46,'#6a4a94'],[.53,'#2a2440'],[1,'#1b1828']]:[[0,'#05040f'],[.30,'#0a0720'],[.43,'#1a0f3a'],[.495,'#36195c'],[.52,'#160d2c'],[1,'#080612']])g.addColorStop(a,b);x.fillStyle=g;x.fillRect(0,0,1024,512);
  let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<(lit?0:420);i++){x.fillStyle=`rgba(225,220,255,${(.12+.5*r()*r()).toFixed(2)})`;const z=r()<.06?.9:.5;x.fillRect((r()*2048|0)/2,(r()*410|0)/2,z,z)}
  x.globalCompositeOperation='lighter';for(const[u,q,w,h,col]of[[120,250,130,26,'255,60,160'],[350,246,150,30,'70,90,255'],[560,250,120,24,'30,190,255'],[790,247,160,30,'200,60,255'],[960,250,90,22,'255,70,140']]){x.save();x.translate(u,q);x.scale(w,h);const e=x.createRadialGradient(0,0,0,0,0,1);e.addColorStop(0,`rgba(${col},${lit?.95:.34})`);e.addColorStop(1,`rgba(${col},0)`);x.fillStyle=e;x.fillRect(-1,-1,2,2);x.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.mapping=THREE.EquirectangularReflectionMapping;t.userData.az=0;return t}
 warmSky(k){const h=WEATHER[k]?.hdr;if(h&&h!=='neon'&&!this.hdr[h])sky(h).catch(()=>{})}
 async setWeather(k,az=null){const w=this.w=WEATHER[k];this.wk=k;
  if(!this.hdr.neon&&w.hdr==='neon'){const t=this.neonSky(),l=this.neonSky(true);this.hdr.neon={t,env:this.pm.fromEquirectangular(l).texture};l.dispose()}
  if(!this.hdr[w.hdr]){const t=await sky(w.hdr);if(this.wk!==k&&this.hdr[w.hdr])return;
   // locate the sun in the sky image so light and sky agree
   const d=t.image.data,W=t.image.width,H=t.image.height;let b=-1,bi=0;const half=d instanceof Uint16Array;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const i=(y*W+x)*4;const v=half?THREE.DataUtils.fromHalfFloat(d[i])+THREE.DataUtils.fromHalfFloat(d[i+1]):d[i]+d[i+1];if(v>b){b=v;bi=y*W+x}}
   const u=(bi%W+.5)/W,th=(u-.5)*2*Math.PI;t.userData.az=Math.atan2(Math.cos(th),Math.sin(th));/* dir=(cos th,.,sin th) */
   this.hdr[w.hdr]={t,env:this.pm.fromEquirectangular(t).texture}}
  const H=this.hdr[w.hdr],S=this.scene;const az2=az??2.2;const rot=w.rot??az2-H.t.userData.az; // rotate sky so that its sun is at az
  S.background=H.t;S.environment=H.env;S.backgroundRotation.set(0,rot,0);S.environmentRotation.set(0,rot,0);S.backgroundIntensity=w.bg;S.environmentIntensity=w.env;
  const el=w.el*Math.PI/180;this.sd=new THREE.Vector3(Math.sin(az2)*Math.cos(el),Math.sin(el),Math.cos(az2)*Math.cos(el));
  fogU.uSunDir.value.copy(this.sd);fogU.uSunFog.value.set(w.sunFog);S.fog.color.set(w.fog);fogU.uFogC.value.set(w.fog);S.fog.density=w.den;
  this.sun.color.set(w.sun);this.sun.intensity=w.sunI;const f=this.fin.uniforms;f.uLift.value.fromArray(w.lift);f.uGain.value.fromArray(w.gain);f.uSat.value=w.sat;f.uExp.value=w.exp;f.uRain.value=w.rain?1:0;if(LITE)this.r.toneMappingExposure=w.exp}
 shadowAt(p,fwd,range=70){const s=this.sun,c=s.shadow.camera;const k=range*2/s.shadow.mapSize.x*4;const x=Math.round((p.x+fwd.x*range*.62)/k)*k,z=Math.round((p.z+fwd.z*range*.62)/k)*k;
  s.target.position.set(x,p.y,z);s.position.copy(s.target.position).addScaledVector(this.sd,260);if(c.right!==range){c.left=c.bottom=-range;c.right=c.top=range;c.near=20;c.far=620;c.updateProjectionMatrix()}s.target.updateMatrixWorld()}
 // shaders are prepared in the background while the loading text is up
 async prime(root){const t=this.r.getRenderTarget();if(!LITE)this.r.setRenderTarget(this.rt);let p;try{p=this.r.compileAsync(root,this.cam,this.scene)}finally{this.r.setRenderTarget(t)}await Promise.race([p,new Promise(r=>setTimeout(r,12000))])}
 render(dt,speed=0){this.t+=dt;const f=this.fin.uniforms;f.uT.value=this.t%100;f.uSpeed.value=speed;
  const v=this._v||(this._v=new THREE.Vector3());v.copy(this.cam.position).addScaledVector(this.sd,1000).project(this.cam);const front=this.cam.getWorldDirection(new THREE.Vector3()).dot(this.sd);f.uSun.value.set(v.x*.5+.5,v.y*.5+.5,0);f.uRay.value=front>0&&!this.w.night&&this.w.sunI>2?.55*Math.min(1,front*1.6):0;
  this.r.info.reset();if(LITE){this.fr=(this.fr||0)+1;if(this.fr%2)this.r.shadowMap.needsUpdate=true;this.r.render(this.scene,this.cam);return}this.comp.render(dt)}
}
