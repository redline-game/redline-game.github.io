import {LITE,ECO} from '../core/quality.js';import {Batch,rest} from './cheap.js';
// Renderer, sky, sun, fog and post-processing.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';

// Fog that glows towards the sun and thins with height, shared by every material.
export const fogU={uSunDir:{value:new THREE.Vector3(0,1,0)},uSunFog:{value:new THREE.Color(1,.6,.3)},uFogH:{value:new THREE.Vector2(0,.004)},uFogC:{value:new THREE.Color()}};
// light from the sky and the ground, summed up once per weather, for materials without reflections
export const ambU={uSky:{value:new THREE.Color()},uGnd:{value:new THREE.Color()}};
THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif';
THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvec4 fw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nfw=instanceMatrix*fw;\n#endif\nvFogW=(modelMatrix*fw).xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;uniform float fogDensity;uniform vec3 uSunDir;uniform vec3 uSunFog;uniform vec2 uFogH;varying vec3 vFogW;\n#endif';
THREE.ShaderChunk.fog_fragment=`#ifdef USE_FOG
 vec3 fd=vFogW-cameraPosition;float fl=length(fd);fd/=max(fl,.001);
 float hh=uFogH.y*fd.y; float ha=exp(-max(0.,cameraPosition.y-uFogH.x)*uFogH.y);
 float od=fogDensity*ha*(abs(hh)>1e-5?(1.-exp(-clamp(hh*fl,-6.,30.)))/hh:fl);
 float ff=1.-exp(-od);

#ifdef FAR_PEAK
 ff=min(ff,.66);/* mountains keep their rock and snow in the haze */
#endif
 float sd=max(0.,dot(fd,uSunDir));
 vec3 fc=fogColor+uSunFog*(pow(sd,6.)*.55+pow(sd,40.)*.7);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);
#endif`;
if(ECO)THREE.ShaderChunk.fog_fragment=`#ifdef USE_FOG
 vec3 fd=vFogW-cameraPosition;float fl=length(fd);fd/=max(fl,.001);float ff=1.-exp(-fogDensity*fl*.85);
#ifdef FAR_PEAK
 ff=min(ff,.66);/* mountains keep their rock and snow in the haze */
#endif
float sd=max(0.,dot(fd,uSunDir));sd*=sd;sd*=sd;vec3 fc=fogColor+uSunFog*sd*sd*.7;
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);
#endif`;
if(LITE){// straight to the screen: tone mapping happens after fog, inside each material
 THREE.ShaderChunk.fog_pars_fragment=THREE.ShaderChunk.fog_pars_fragment.replace('uniform vec3 fogColor;','uniform vec3 fogColor;uniform vec3 uFogC;');
 THREE.ShaderChunk.fog_fragment=THREE.ShaderChunk.fog_fragment.replace('vec3 fc=fogColor','vec3 fc=uFogC');
 const fog=THREE.ShaderChunk.fog_fragment;THREE.ShaderChunk.fog_fragment='';THREE.ShaderChunk.tonemapping_fragment=fog+'\n'+THREE.ShaderChunk.tonemapping_fragment;
 THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping(vec3 color){color*=toneMappingExposure*1.02;color=clamp((color*(2.51*color+.03))/(color*(2.43*color+.59)+.14),0.,1.);float l=dot(color,vec3(.2126,.7152,.0722));color=mix(vec3(l),color,1.17);color=mix(color,color*color*(3.-2.*color),.6);return max(color*mix(vec3(.93,.94,1.07),vec3(1.05,1.,.94),smoothstep(.1,.8,l)),0.);}`)}
const patched=new WeakSet();
export function fogPatch(scene){scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){if(patched.has(m)||m.fog===false||m.isShaderMaterial)continue;patched.add(m);
  const p=Object.hasOwn(m,'onBeforeCompile')?m.onBeforeCompile:null;m.onBeforeCompile=(s,r)=>{Object.assign(s.uniforms,fogU);p&&p.call(m,s,r);if(m.isMeshLambertMaterial){Object.assign(s.uniforms,ambU);s.uniforms.uAmb={value:m.userData.amb??1};s.fragmentShader='#undef USE_ENVMAP\nuniform vec3 uSky,uGnd;uniform float uAmb;\n'+s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*mix(uGnd,uSky,.5+.5*(normal.x*viewMatrix[1][0]+normal.y*viewMatrix[1][1]+normal.z*viewMatrix[1][2]))*uAmb;')}};const key=p?p.toString().length+':'+m.uuid:'';m.customProgramCacheKey=()=>key;m.needsUpdate=true}})}

import {painted,paintSky,starField} from './skies.js';
export const WEATHER={
 shop:{name:'Workshop',hdr:'shop',rot:130*Math.PI/180,sun:0xe9ecff,sunI:1.1,el:74,env:.62,bg:.4,fog:0x1a1d33,sunFog:0x000000,den:0,exp:LITE?1:1.35,wet:0,grip:1,lift:[.004,.004,.016],gain:[1,.99,1.03],sat:1.04},
 golden:{name:'Golden hour',bl:.08,hdr:'golden',sun:0xffb066,sunI:5.2,el:13,env:1.0,bg:.85,fog:0xc08a70,sunFog:0xff8a34,den:.00052,exp:1.1,wet:.26,grip:1,lift:[.012,.006,.018],gain:[1.05,1,.95],sat:1.02},
 day:{name:'Clear',hdr:'day',sun:0xfff1dc,sunI:5.2,el:42,env:.98,bg:.74,fog:0x9dbbdc,sunFog:0x665840,den:.00025,exp:.92,wet:0,grip:1,lift:[0,.004,.012],gain:[1.02,1,.98],sat:1.08},
 overcast:{name:'Mist',hdr:'overcast',sun:0xdfe6f0,sunI:1.1,el:50,env:.95,bg:.8,fog:0xb4bcc8,sunFog:0x101010,den:.0016,exp:1,wet:.45,grip:.86,lift:[0,.004,.012],gain:[.98,1,1.04],sat:.95},
 rain:{name:'Rain',hdr:'overcast',sun:0xc8d4e6,sunI:.6,el:55,env:.62,bg:.5,fog:0x7f8a9c,sunFog:0x050505,den:.0036,exp:.98,wet:1,grip:.72,rain:1,lift:[0,.004,.014],gain:[.95,1,1.06],sat:.9},
 dusk:{name:'Blue hour',hdr:'dusk',sun:0xff9468,sunI:3.4,el:9,env:.62,bg:.62,fog:0x3a3a58,sunFog:0xa04a2c,den:.0007,exp:1.08,wet:.42,grip:.98,night:.6,lift:[.01,.008,.028],gain:[1,.97,1.06],sat:1.02},
 night:{name:'Night',hdr:'dusk',sun:0x9db4e8,sunI:.95,el:38,env:.24,bg:.05,fog:0x0b1020,sunFog:0x080c18,den:.0012,exp:1.3,wet:.35,grip:.95,night:1,lift:[.004,.006,.02],gain:[.98,1,1.06],sat:.95},
 desert:{name:'Desert sun',hdr:'day',sun:0xffd9a8,sunI:5.6,el:31,env:.62,bg:.66,fog:0xd9b295,sunFog:0x8a5a30,den:.00029,exp:.95,wet:0,grip:1,lift:[.010,.004,.010],gain:[1.04,1,.96],sat:1.0},
 snow:{name:'Snow light',hdr:'overcast',sun:0xfff2e4,sunI:3.2,el:24,env:.60,bg:.80,fog:0xbecbdc,sunFog:0x4a4038,den:.00075,exp:.92,wet:0,grip:.88,lift:[.002,.006,.016],gain:[.99,1,1.04],sat:1.0},
 ember:{name:'Violet dusk',hdr:'dusk',sun:0xff8460,sunI:2.6,el:12,env:.55,bg:.42,fog:0x3c2450,sunFog:0x74301f,den:.0010,exp:1.14,wet:.18,grip:1,night:.5,lift:[.012,.004,.026],gain:[1.02,.97,1.05],sat:1.08},
 cloud:{name:'Above the clouds',hdr:'golden',sun:0xffc79a,sunI:4.4,el:20,env:.80,bg:.60,fog:0xb39c94,sunFog:0x8a5a34,den:.00024,exp:.95,wet:0,grip:1,lift:[.008,.006,.018],gain:[1.02,1,1],sat:1.06},
 jungle:{name:'Jungle haze',hdr:'overcast',sun:0xfff0cc,sunI:3.0,el:40,env:.72,bg:.72,fog:0x92a88e,sunFog:0x4a4520,den:.0021,exp:1.0,wet:.30,grip:.97,lift:[.002,.008,.006],gain:[1,1.02,.96],sat:1.0},
 dunes:{name:'Dune sunset',hdr:'golden',sun:0xffb878,sunI:5.6,el:15,env:.74,bg:.72,fog:0xd2a27a,sunFog:0x9a5a2c,den:.0006,exp:.98,wet:0,grip:1,lift:[.012,.005,.012],gain:[1.04,1,.95],sat:1.0},
 salt:{name:'Salt glare',hdr:'day',sun:0xfff1dc,sunI:4.2,el:27,env:.80,bg:.80,fog:0xc6d6e6,sunFog:0x5a5040,den:.00036,exp:.82,wet:.16,grip:1,lift:[0,.004,.012],gain:[1.01,1,1.01],sat:1.08},
 toxic:{name:'Toxic night',hdr:'toxic',sun:0xc6b4ff,sunI:2.3,el:34,env:.95,bg:1,fog:0x2a3622,sunFog:0x141c0a,den:.0014,exp:1.12,wet:.5,grip:1,night:.8,lift:[.004,.012,.004],gain:[.99,1.03,.95],sat:1.06},
 moon:{name:'Open space',hdr:'moon',stars:2600,sun:0xfffaf0,sunI:7.5,el:19,env:3.0,bg:1,fog:0x000000,sunFog:0x000000,den:0,exp:1.0,wet:0,grip:1,lift:[.002,.002,.006],gain:[1,1,1.02],sat:1.02},
 aurora:{name:'Northern lights',hdr:'aurora',stars:900,sun:0x9cc8ff,sunI:1.8,el:42,env:1.2,bg:1,fog:0x14303e,sunFog:0x04100c,den:.0009,exp:1.14,wet:.24,grip:.94,night:.9,lift:[.002,.010,.018],gain:[.97,1.02,1.05],sat:1.10},
 deep:{name:'Deep water',hdr:'deep',sun:0xc4f0ff,sunI:2.4,el:62,env:.72,bg:1,fog:0x0d4d6c,sunFog:0x0a2a30,den:.0050,exp:1.02,wet:.2,grip:1,night:.32,lift:[0,.010,.022],gain:[.92,1.02,1.07],sat:1.06},
 // the eight worlds that came later
 savanna:{name:'Dry season',hdr:'dry',sun:0xffe2b0,sunI:5.6,el:43,env:.80,bg:1,fog:0xdcc79c,sunFog:0x8a6a34,den:.00029,exp:.95,wet:0,grip:1,lift:[.008,.005,.006],gain:[1.02,1.0,.96],sat:.98},
 sunset:{name:'African sunset',hdr:'africa',sun:0xffb478,sunI:5.0,el:10,env:.90,bg:1,fog:0xc88a64,sunFog:0x9a5420,den:.00056,exp:1.19,wet:0,grip:1,lift:[.018,.006,.014],gain:[1.03,1,.96],sat:1.0},
 evening:{name:'Warm evening',hdr:'evening',sun:0xffc286,sunI:5.0,el:11,env:.90,bg:1,fog:0xdcb8a0,sunFog:0x8a5020,den:.00034,exp:.98,wet:.10,grip:1,lift:[.010,.005,.014],gain:[1.04,1,.96],sat:1.12},
 fields:{name:'Spring day',hdr:'azure',sun:0xfff4dc,sunI:5.0,el:46,env:.85,bg:1,fog:0xb9d2e4,sunFog:0x4a4430,den:.00024,exp:.96,wet:0,grip:1,lift:[0,.004,.010],gain:[1.02,1,.98],sat:1.04},
 bamboo:{name:'Morning mist',hdr:'overcast',sun:0xfff0c8,sunI:3.6,el:32,env:.80,bg:.80,fog:0xb4c4a8,sunFog:0x6a6030,den:.0030,exp:1.0,wet:.22,grip:.98,lift:[.002,.008,.004],gain:[1.01,1.02,.94],sat:1.0},
 lantern:{name:'Lantern light',hdr:'dusk',sun:0x9fb0ff,sunI:1.0,el:36,env:.34,bg:.26,fog:0x1c2438,sunFog:0x0a0c18,den:.0022,exp:1.20,wet:.35,grip:.98,night:.9,lift:[.006,.008,.024],gain:[1.0,1.0,1.03],sat:1.06},
 fungi:{name:'Glowing night',hdr:'fungi',stars:700,sun:0xa8dcff,sunI:2.4,el:44,env:1.6,bg:1,fog:0x0d2a34,sunFog:0x041014,den:.0016,exp:1.24,wet:.35,grip:1,night:.85,lift:[.002,.010,.018],gain:[.97,1.02,1.05],sat:1.12},
 spore:{name:'Violet night',hdr:'spore',stars:900,sun:0xdcb8ff,sunI:2.4,el:40,env:1.25,bg:1,fog:0x22123c,sunFog:0x0c0418,den:.0015,exp:1.14,wet:.35,grip:1,night:.85,lift:[.008,.004,.024],gain:[1.02,.98,1.06],sat:1.12},
 cave:{name:'Crystal light',hdr:'cave',sun:0xd8c8ff,sunI:1.7,el:66,env:.70,bg:1,fog:0x171026,sunFog:0x000000,den:.0036,exp:1.08,wet:.22,grip:1,night:.45,lift:[.006,.004,.022],gain:[1.01,.98,1.07],sat:1.10},
 amber:{name:'Amber light',hdr:'amber',sun:0xffd6a4,sunI:2.0,el:66,env:.80,bg:1,fog:0x20140c,sunFog:0x000000,den:.0036,exp:1.20,wet:.22,grip:1,night:.45,lift:[.014,.008,.006],gain:[1.05,1,.93],sat:1.08},
 mars:{name:'Martian day',hdr:'mars',sun:0xffe6cc,sunI:4.8,el:27,env:.95,bg:1,fog:0xc98a5c,sunFog:0x2a3a50,den:.00085,exp:.98,wet:0,grip:1,lift:[.012,.005,.006],gain:[1.01,1,.99],sat:.90},
 phobos:{name:'Martian night',hdr:'phobos',stars:2200,sun:0xcdb8ff,sunI:2.6,el:30,env:.60,bg:1,fog:0x24121a,sunFog:0x0a0408,den:.0006,exp:1.18,wet:0,grip:1,night:.8,lift:[.010,.004,.018],gain:[1.03,.98,1.02],sat:1.06},
 candy:{name:'Sugar sky',hdr:'candy',sun:0xfff0dc,sunI:4.6,el:40,env:.85,bg:1,fog:0xe6c0da,sunFog:0x4a3020,den:.00024,exp:.90,wet:0,grip:1,lift:[.006,.004,.012],gain:[1.02,1,1.01],sat:1.10},
 sherbet:{name:'Pink evening',hdr:'sherbet',sun:0xffb090,sunI:4.4,el:14,env:.85,bg:1,fog:0xd88ab0,sunFog:0x8a4a20,den:.0007,exp:1.0,wet:.15,grip:1,lift:[.012,.004,.020],gain:[1.04,.98,1.03],sat:1.10},
 marble:{name:'Sea breeze',hdr:'azure',sun:0xfff6e4,sunI:5.6,el:46,env:.85,bg:1,fog:0xb4d2e4,sunFog:0x4a4430,den:.00020,exp:.90,wet:0,grip:1,lift:[0,.004,.012],gain:[1.02,1.01,.98],sat:0.98},
 neon:{name:'Neon night',hdr:'neon',sun:0xa98cff,sunI:1.5,el:44,env:2.0,bg:1,fog:0x1c1140,sunFog:0x100a20,den:.0011,exp:1.3,wet:.5,grip:1,night:1,lift:[.008,.004,.026],gain:[1.02,.97,1.08],sat:1.12},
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
 if(sp>.0005){col=vec3(0.);float j=h(gl_FragCoord.xy);for(int i=0;i<6;i++)col+=min(texture2D(tDiffuse,uv-c*sp*(float(i)+j)/6.).rgb,vec3(40.));col/=6.;}else{col=texture2D(tDiffuse,uv).rgb;vec2 px=1./vec2(textureSize(tDiffuse,0));vec3 a=min(texture2D(tDiffuse,uv+vec2(px.x,0.)).rgb,8.),b=min(texture2D(tDiffuse,uv-vec2(px.x,0.)).rgb,8.),d=min(texture2D(tDiffuse,uv+vec2(0.,px.y)).rgb,8.),e=min(texture2D(tDiffuse,uv-vec2(0.,px.y)).rgb,8.);vec3 m=min(col,8.);vec3 lo=min(m,min(min(a,b),min(d,e))),hi=max(m,max(max(a,b),max(d,e)));col+=clamp(m+(m*4.-a-b-d-e)*.16,lo,hi)-m;}
 if(uRay>.01){vec2 d=(uSun.xy-uv)/18.;vec2 p=uv+d*h(gl_FragCoord.xy+uT);float a=0.;float w=1.;for(int i=0;i<18;i++){vec3 s=texture2D(tDiffuse,clamp(p,0.,1.)).rgb;a+=smoothstep(1.6,5.,dot(s,vec3(.33)))*w;w*=.93;p+=d;}
  float fall=1.-smoothstep(.1,1.1,length((uSun.xy-uv)*vec2(uAsp,1.)));col+=vec3(1.,.62,.32)*a/18.*uRay*fall;}
 col=aces(col*uExp);
 col=pow(col,vec3(1./2.2));
 col=col*uGain+uLift*(1.-col);
 float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,uSat);
 col=mix(col,col*col*(3.-2.*col),.46);
 col*=1.-.20*smoothstep(.35,1.,length(c*vec2(1.,.85))*1.25);
 col+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.008;
 gl_FragColor=vec4(col,1.);}`};
// skies are kept as small pictures (tools/make-skies.mjs) and turned back into real light levels here
const skies={},LUT=new Uint16Array(256*8);for(let j=0;j<2048;j++){const i=j/8;LUT[j]=THREE.DataUtils.toHalfFloat(Math.min(65504,i<=200?(i/200)**2.2:2**((i-200)/55*16)))}
// soft skies: neighbours that are almost the same shade are averaged, in steps finer than the picture has, so no blocks or bands show
const smooth=(s,W,H,r=7,lim=5)=>{const n=2*r+1,o=new Uint16Array(W*H*4),row=new Uint16Array(W*H);for(let k=0;k<3;k++){for(let y=0;y<H;y++){const a=y*W;let q=0;for(let x=-r;x<=r;x++)q+=s[(a+(x+W)%W)*4+k];for(let x=0;x<W;x++){row[a+x]=q;q+=s[(a+(x+r+1)%W)*4+k]-s[(a+(x-r+W)%W)*4+k]}}for(let x=0;x<W;x++){let q=0;for(let y=-r;y<=r;y++)q+=row[(y<0?0:y)*W+x];for(let y=0;y<H;y++){const i=(y*W+x)*4+k,m=q/(n*n),c=s[i],d=Math.abs(m-c);o[i]=Math.round((d<lim?m+(c-m)*d/lim:c)*8);q+=row[Math.min(H-1,y+r+1)*W+x]-row[Math.max(0,y-r)*W+x]}}}return o};
const ONE_=THREE.DataUtils.toHalfFloat(1);
const sky=n=>skies[n]||(skies[n]=(async()=>{const r=await fetch(`sky/${n}.webp`);if(!r.ok)throw Error('sky '+n);const b=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),W=b.width,H=b.height,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);b.close?.();const s=smooth(x.getImageData(0,0,W,H).data,W,H),d=new Uint16Array(W*H*4);for(let i=0;i<s.length;i+=4){d[i]=LUT[s[i]];d[i+1]=LUT[s[i+1]];d[i+2]=LUT[s[i+2]];d[i+3]=ONE_}
 const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat,THREE.HalfFloatType);t.colorSpace=THREE.LinearSRGBColorSpace;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.flipY=true;t.mapping=THREE.EquirectangularReflectionMapping;t.needsUpdate=true;return t})().catch(e=>{delete skies[n];throw e}));
// average light a surface facing up and one facing down receives from a sky picture
function skyLight(t){let d=t.image.data,W=t.image.width,H=t.image.height,lin;if(!d){d=t.image.getContext('2d').getImageData(0,0,W,H).data;lin=v=>(v/255)**2.2}else lin=THREE.DataUtils.fromHalfFloat;const o=[[0,0,0],[0,0,0]],w=[0,0];const sx=Math.max(1,W>>6),sy=Math.max(1,H>>6);for(let y=0;y<H;y+=sy){const a=Math.PI*(.5-(y+.5)/H),k=Math.abs(Math.sin(a))*Math.cos(a),h=a>0?0:1;for(let x=0;x<W;x+=sx){const i=(y*W+x)*4;for(let e=0;e<3;e++)o[h][e]+=Math.min(12,lin(d[i+e]))*k;w[h]+=k}}return o.map((c,h)=>c.map(v=>v/w[h]))}
const PHONE=!!globalThis.matchMedia?.('(pointer:coarse)').matches;
export class Gfx{
 constructor(canvas){
  const r=this.r=new THREE.WebGLRenderer({canvas,antialias:LITE&&!ECO,powerPreference:'high-performance',stencil:false});
  r.shadowMap.enabled=!ECO;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;this.lite=LITE;if(LITE){r.toneMapping=THREE.CustomToneMapping;r.outputColorSpace=THREE.SRGBColorSpace;r.shadowMap.autoUpdate=false}r.info.autoReset=false;
  // after sleep the browser can drop the graphics; sky light and baked cards cannot be restored in place, so start fresh
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
  this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(60,1,.08,14000);this.scene.fog=new THREE.FogExp2(0xffffff,.001);
  const s=this.sun=new THREE.DirectionalLight(0xffffff,4);s.castShadow=!ECO;s.shadow.bias=-.0004;s.shadow.normalBias=.06;this.scene.add(s,s.target);
  this.batch=new Batch(this.scene,fogPatch);this.dyn=1;this.ft=16;this.q='high';this.hdr={};this.pm=new THREE.PMREMGenerator(r);this.t=0;this.fov=60;
  if(LITE){this.fin={uniforms:THREE.UniformsUtils.clone(Final.uniforms)};this.setQuality(ECO?'eco':'lite');addEventListener('resize',()=>this.resize());return}
  this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});
  this.comp=new EffectComposer(r,this.rt);this.rp=new RenderPass(this.scene,this.cam);this.bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.22,.7,1.4);/* the raw sun is thousands of times brighter than the road: without a limit its glow whites out the whole picture */{const m=this.bloom.materialHighPassFilter;m.fragmentShader=m.fragmentShader.replace('0.0, 65504.0 )','0.0, 2.4 )')}this.fin=new ShaderPass(Final);
  this.comp.addPass(this.rp);this.comp.addPass(this.bloom);this.comp.addPass(this.fin);this.fin.renderToScreen=true;
  this.setQuality('high');addEventListener('resize',()=>this.resize());
 }
 setQuality(q){this.q=q;const c={eco:[1,512,0],lite:[1,1024,0],low:[.6,1024,0],medium:[.85,2048,2],high:[1,3072,4],ultra:[1.5,4096,4]}[q];this.base=c[0];this.sun.shadow.mapSize.set(c[1],c[1]);this.sun.shadow.map?.dispose();this.sun.shadow.map=null;
  if(LITE)return this.resize();for(const t of[this.comp.renderTarget1,this.comp.renderTarget2]){t.samples=c[2];t.dispose()}this.resize()}
 resize(){const w=Math.max(innerWidth,320),h=Math.max(innerHeight,240);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();const pr=LITE?Math.min(devicePixelRatio,2,Math.sqrt((ECO?.72e6:2.1e6)/(w*h)))*(ECO?1:this.dyn):Math.min(Math.min(devicePixelRatio,2)*this.base,Math.sqrt(5.6e6/(w*h)))*this.dyn;
  this.r.setPixelRatio(pr);this.r.setSize(w,h,false);this.part=0;ECO?this.crop():this.dots();if(LITE)return;this.comp.setPixelRatio(pr);this.comp.setSize(w,h);this.fin.uniforms.uAsp.value=w/h}
 // Chromebooks: a smaller picture is drawn into one corner of the canvas, which is then stretched over the screen. Making the canvas itself smaller stops the game for a moment, this does not.
 crop(){const k=this.dyn;if(k===this.part)return;this.part=k;const w=Math.max(innerWidth,320),h=Math.max(innerHeight,240),st=this.r.domElement.style;this.r.setViewport(0,0,w*k,h*k);st.transformOrigin='0 100%';st.transform=k<1?`scale(${1/k})`:'';this.dots()}
 // points are measured in pixels of the picture, so they follow its size
 dots(){const k=ECO?this.dyn:1,H=this.r.domElement.height*k;this.scene.traverse(o=>{const m=o.material;if(!m)return;if(m.isPointsMaterial&&m.sizeAttenuation){m.userData.px??=m.size;m.size=m.userData.px*k}else if(m.uniforms?.uH)m.uniforms.uH.value=H})}
 // a standing picture (pause): full sharpness while it lasts, then back to what the race needed
 sharp(on){if(on===!!this.still)return;this.still=on;if(on)this.was=this.dyn;this.dyn=on?1:this.was??this.dyn;ECO?this.crop():this.resize()}
 // dynamic resolution: a smaller picture when many frames are late, back up after a calm spell. A clearly smaller picture that is hardly faster means the processor is the brake: then the sharp picture comes back and stays for a good while.
 // The judgement waits for a clear drop in size, because a screen shows 60, 30 or 20 pictures a second and small gains stay hidden between those.
 // right after a road was built many frames are late for a moment. That says nothing about the phone, so the picture stays sharp for the first seconds
 settle(){this.nf=this.late=this.ac=0;this.hold=Math.max(this.hold||0,4);if(!ECO&&this.dyn<1&&!this.still){this.dyn=Math.min(1,this.dyn+.16);this.resize()}}
 adapt(dt){const ms=dt*1000,lim=LITE?18.6:22,/* phones: never so coarse that the edges turn into steps */lo=ECO?.5:PHONE?.74:.55;this.nf=(this.nf||0)+1;if(ms>lim)this.late=(this.late||0)+1;this.ac=(this.ac||0)+dt;if(this.ac<(ECO?.9:1.5))return;const f=(this.late||0)/this.nf,mean=this.ac/this.nf;this.ac=this.nf=this.late=0;if(this.noAdapt||this.still)return;this.hold=(this.hold||0)-1;
  const go=k=>{this.dyn=Math.min(1,Math.max(lo,k));this.calm=0;ECO?this.crop():this.resize()};
  /* still late with the smallest picture: the page may offer leaner graphics */if(f>.5&&this.dyn<=lo+.01)this.slow=(this.slow||0)+1;
  if(f>.3){if(this.rose){this.wait=Math.min(60,(this.wait||8)*2);this.rose=false}const b=this.from;
   if(b&&b.dyn-this.dyn>=.3&&mean>b.mean*.9){this.from=null;this.hold=this.rest=Math.min(300,(this.rest||30)*2);go(b.dyn)}
   else if(this.dyn>lo&&!(this.hold>0)){this.from||={mean,dyn:this.dyn};go(this.dyn-(f>.7?.16:.08))}}
  else if(f<.06){this.from=null;this.calm=(this.calm||0)+1;if(this.calm>=(this.wait||8)&&this.dyn<1){go(this.dyn+.08);this.rose=true}else if(this.calm>2)this.rose=false}else this.calm=0}
 // night sky over a city: stars, violet haze at the horizon and soft patches of coloured light that show up in the paint of the cars
 neonSky(lit){const c=document.createElement('canvas'),K=lit?.5:2;c.width=1024*K;c.height=512*K;const x=c.getContext('2d');x.scale(K,K);const g=x.createLinearGradient(0,0,0,512);for(const[a,b]of lit?[[0,'#5a5486'],[.3,'#453f70'],[.46,'#6a4a94'],[.53,'#2a2440'],[1,'#1b1828']]:[[0,'#05040f'],[.30,'#0a0720'],[.43,'#1a0f3a'],[.495,'#36195c'],[.52,'#160d2c'],[1,'#080612']])g.addColorStop(a,b);x.fillStyle=g;x.fillRect(0,0,1024,512);
  let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<(lit?0:420);i++){x.fillStyle=`rgba(225,220,255,${(.12+.5*r()*r()).toFixed(2)})`;const z=r()<.06?.9:.5;x.fillRect((r()*2048|0)/2,(r()*410|0)/2,z,z)}
  x.globalCompositeOperation='lighter';for(const[u,q,w,h,col]of[[120,250,130,26,'255,60,160'],[350,246,150,30,'70,90,255'],[560,250,120,24,'30,190,255'],[790,247,160,30,'200,60,255'],[960,250,90,22,'255,70,140']]){x.save();x.translate(u,q);x.scale(w,h);const e=x.createRadialGradient(0,0,0,0,0,1);e.addColorStop(0,`rgba(${col},${lit?.95:.34})`);e.addColorStop(1,`rgba(${col},0)`);x.fillStyle=e;x.fillRect(-1,-1,2,2);x.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.mapping=THREE.EquirectangularReflectionMapping;t.userData.az=0;return t}
 warmSky(k){const h=WEATHER[k]?.hdr;if(h&&h!=='neon'&&!painted(h)&&!this.hdr[h])sky(h).catch(()=>{})}
 keep(n,t){
   // locate the sun in the sky image so light and sky agree
   const d=t.image.data,W=t.image.width,H=t.image.height;let b=-1,bi=0;const half=d instanceof Uint16Array;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const i=(y*W+x)*4;const v=half?THREE.DataUtils.fromHalfFloat(d[i])+THREE.DataUtils.fromHalfFloat(d[i+1]):d[i]+d[i+1];if(v>b){b=v;bi=y*W+x}}
   const u=(bi%W+.5)/W,th=(u-.5)*2*Math.PI;t.userData.az=Math.atan2(Math.cos(th),Math.sin(th));/* dir=(cos th,.,sin th) */
   this.hdr[n]={t,amb:skyLight(t),env:this.pm.fromEquirectangular(t).texture}}
 // the grey sky that puddles and paint mirror in a storm
 async greySky(){if(ECO)return null;if(!this.hdr.overcast){const t=await sky('overcast');if(!this.hdr.overcast)this.keep('overcast',t)}const o=this.hdr.overcast,l=a=>a[0]*.3+a[1]*.55+a[2]*.15;return{env:o.env,m:l(this.hdr[this.w.hdr].amb[0])/Math.max(.01,l(o.amb[0]))}}
 async setWeather(k,az=null){const w=this.w=WEATHER[k];this.wk=k;if(this.storm){this.storm.view.set(null);this.storm=null}
  if(!this.hdr.neon&&w.hdr==='neon'){const t=this.neonSky(),l=this.neonSky(true);this.hdr.neon={t,amb:skyLight(l),env:this.pm.fromEquirectangular(l).texture};l.dispose()}
  if(!this.hdr[w.hdr]&&painted(w.hdr)){const t=paintSky(w.hdr),l=paintSky(w.hdr,true);this.hdr[w.hdr]={t,amb:skyLight(l),env:this.pm.fromEquirectangular(l).texture};l.dispose()}
  if(!this.hdr[w.hdr]){const t=await sky(w.hdr);if(this.wk!==k&&this.hdr[w.hdr])return;
   this.keep(w.hdr,t)}
  const H=this.hdr[w.hdr],S=this.scene;const az2=az??2.2;const rot=w.rot??az2-H.t.userData.az; // rotate sky so that its sun is at az
  S.background=H.t;S.environment=H.env;S.backgroundRotation.set(0,rot,0);S.environmentRotation.set(0,rot,0);S.backgroundIntensity=w.bg;S.environmentIntensity=w.env;
  const el=w.el*Math.PI/180;this.sd=new THREE.Vector3(Math.sin(az2)*Math.cos(el),Math.sin(el),Math.cos(az2)*Math.cos(el));
  if(this.stars){this.stars.removeFromParent();this.stars.geometry.dispose();this.stars.material.dispose();this.stars=null}if(w.stars){this.stars=starField(LITE?w.stars*.6|0:w.stars,-.05,az2+Math.PI*.4,.52);S.add(this.stars);this.dots?.()}fogU.uSunDir.value.copy(this.sd);fogU.uSunFog.value.set(w.sunFog);S.fog.color.set(w.fog);fogU.uFogC.value.set(w.fog);S.fog.density=w.den;if(this.bloom)this.bloom.strength=w.bl??.22;
  ambU.uSky.value.fromArray(H.amb[0]).multiplyScalar(w.env);ambU.uGnd.value.fromArray(H.amb[1]).multiplyScalar(w.env);this.sun.color.set(w.sun);this.sun.intensity=w.sunI;const f=this.fin.uniforms;f.uLift.value.fromArray(w.lift);f.uGain.value.fromArray(w.gain);f.uSat.value=w.sat;f.uExp.value=w.exp;f.uRain.value=w.rain?1:0;if(LITE)this.r.toneMappingExposure=w.exp*(k==='shop'?1:w.sunI>4?.9:.96);
  // the light without a storm. The evening that falls during a race changes these numbers (life.js), a storm is laid over them (tint)
  this.L={sun:w.sunI,bg:w.bg,env:w.env,sky:ambU.uSky.value.clone(),gnd:ambU.uGnd.value.clone(),fog:new THREE.Color(w.fog),den:w.den}}
 // light = this.L with a storm of strength k over it. q: one of STORMS (storm.js), fl: brightness of a flash
 tint(){const L=this.L;if(!L)return;const T=this.storm,k=T?.k||0,q=T?.q,S=this.scene,fl=(T?.fl||0)*k,s=k?1-k*q.sky:1;this.sun.intensity=L.sun*(k?1-k*q.sun:1);S.backgroundIntensity=L.bg;S.environmentIntensity=L.env*s+fl*.25;{const G=T?.grey,H=this.hdr[this.w.hdr];if(G&&k>.42){/* the change of mirror image hides in a short dip */S.environment=G.env;S.environmentIntensity*=G.m}else if(H&&S.environment!==H.env)S.environment=H.env;if(G)S.environmentIntensity*=1-.35*Math.max(0,1-Math.abs(k-.42)/.2)}
  ambU.uSky.value.copy(L.sky);ambU.uGnd.value.copy(L.gnd).multiplyScalar(s);const F=S.fog.color.copy(L.fog);if(k){const a=ambU.uSky.value,m=(a.r+a.g+a.b)/3,c=this._c||(this._c=new THREE.Color());a.lerp(c.setRGB(m*q.tint[0],m*q.tint[1],m*q.tint[2]),k*.7).multiplyScalar(s).addScalar(fl*.18);const l=(F.r*.3+F.g*.55+F.b*.15)*q.lum+.006;F.lerp(c.setRGB(l*q.tint[0],l*q.tint[1],l*q.tint[2]),Math.min(.9,k*1.35))}
  fogU.uFogC.value.copy(F);fogU.uSunFog.value.set(this.w.sunFog).multiplyScalar(1-k*.9);S.fog.density=L.den+(k?k*q.den:0);this.fin.uniforms.uRain.value=this.w.rain?1:q?.flash&&!q.round?k*.8:0}
 shadowAt(p,fwd,range=70){const s=this.sun,c=s.shadow.camera;const k=range*2/s.shadow.mapSize.x*4;const x=Math.round((p.x+fwd.x*range*.62)/k)*k,z=Math.round((p.z+fwd.z*range*.62)/k)*k;
  s.target.position.set(x,p.y,z);s.position.copy(s.target.position).addScaledVector(this.sd,260);if(c.right!==range){c.left=c.bottom=-range;c.right=c.top=range;c.near=20;c.far=620;c.updateProjectionMatrix()}s.target.updateMatrixWorld()}
 // shaders are prepared in the background while the loading text is up
 async prime(root){this.batch.scan();this.dots();rest(this.scene);const t=this.r.getRenderTarget();if(!LITE)this.r.setRenderTarget(this.rt);let p;try{p=this.r.compileAsync(root,this.cam,this.scene)}finally{this.r.setRenderTarget(t)}await Promise.race([p,new Promise(r=>setTimeout(r,12000))])}
 // light renderer: a soft glow round the sun, one picture drawn into the sky. Hills in front of it hide it
 halo(front){if(ECO)return;let g=this.glo;if(!g){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=x.createRadialGradient(128,128,0,128,128,128);for(const[a,o]of[[0,1],[.05,.92],[.09,.5],[.2,.24],[.42,.09],[.7,.025],[1,0]])r.addColorStop(a,`rgba(255,255,255,${o})`);x.fillStyle=r;x.fillRect(0,0,256,256);g=this.glo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false,toneMapped:false}));g.renderOrder=3;g.frustumCulled=false;g.matrixAutoUpdate=true;this.scene.add(g)}
  const w=this.w,o=w.night===1||w.sunI<2?0:Math.min(1,w.sunI/4.5)*Math.min(1,Math.max(0,front*1.5))*(1-(this.storm?.k||0));g.visible=o>.02;if(!g.visible)return;const D=5200;g.position.copy(this.cam.position).addScaledVector(this.sd,D);g.scale.setScalar(D*(w.el<20?1.15:.8));g.material.color.set(w.sun).multiplyScalar(o*.85);g.updateMatrix();g.updateMatrixWorld(true)}
 render(dt,speed=0){this.t+=dt;const f=this.fin.uniforms;f.uT.value=this.t%100;f.uSpeed.value=speed;
  const v=this._v||(this._v=new THREE.Vector3());v.copy(this.cam.position).addScaledVector(this.sd,1000).project(this.cam);const front=this.cam.getWorldDirection(this._d||(this._d=new THREE.Vector3())).dot(this.sd);f.uSun.value.set(v.x*.5+.5,v.y*.5+.5,0);f.uRay.value=front>0&&!this.w.night&&this.w.sunI>2?.24*Math.min(1,front*1.6)*(1-(this.storm?.k||0)):0;
  this.r.info.reset();if(LITE){this.halo(front);this.fr=(this.fr||0)+1;if(this.fr%2&&!ECO)this.r.shadowMap.needsUpdate=true;this.r.render(this.scene,this.cam);return}this.comp.render(dt)}
}
