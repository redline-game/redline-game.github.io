import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {LITE,ECO} from '../core/quality.js';import {matte} from './cheap.js';
import {noise} from '../core/util.js';
const LM=['barrel','coupe','goblin','hyper','vortex','ironvale','egt','rally','wedge','tourer','apex','fast','buggy','razor','pearl','channel','hotrod','estate','flow','grand','props'];
const gl=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),tl=new THREE.TextureLoader(),cache={},mc={};
// Files of points and triangles travel packed (tools/pack-dist.mjs writes a .gz next to each): about half the size. Old browsers take the plain one.
export async function small(u){if(import.meta.env?.PROD&&globalThis.DecompressionStream)try{const r=await fetch(u+'.gz');if(r.ok&&r.body)return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}catch{}const r=await fetch(u);if(!r.ok)throw Error('missing '+u);return r.arrayBuffer()}
export const model=n=>mc[n]||(mc[n]=small(`models/${n}${LITE&&LM.includes(n)?'_lite':''}.glb`).then(b=>gl.parseAsync(b,'models/')).then(g=>g.scene));
export const forget=n=>{delete mc[n]};
export function tex(n,srgb=false,aniso=8){if(cache[n])return cache[n];const t=tl.load(`${LITE?'tex_lite':'tex'}/${n}.webp`);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return cache[n]=t}
// scanned material: colour, normal, and AO/roughness/metal
export function pbr(n,o={}){if(LITE){const q={map:tex(n+'_c',true),roughness:.92,metalness:0,...o};if(!ECO&&(n==='asphalt'||n==='stonewall'))q.normalMap=tex(n+'_n');return n==='asphalt'&&!ECO?new THREE.MeshStandardMaterial(q):matte(q)}const m=new THREE.MeshStandardMaterial({map:tex(n+'_c',true),normalMap:tex(n+'_n'),roughnessMap:tex(n+'_a'),aoMap:tex(n+'_a'),roughness:1,metalness:0,...o});return m}
export const texReady=async(list,ms=15000)=>{await Promise.all(list.map(t=>t.image?.complete||t.image?.width?0:new Promise(r=>{const i=setInterval(()=>{if(t.image?.width){clearInterval(i);r()}},40);setTimeout(()=>{clearInterval(i);r()},ms)})))};
export const allTex=()=>Object.values(cache);

// Tileable noise lookup (64 units wide): R single octave, G four octaves. Replaces costly per-pixel noise maths.
let nt;export function noiseTex(){if(nt)return nt;const N=LITE?512:1024,K=N/64,d=new Uint8Array(N*N*2);const L=(x,y,p)=>{const i=((x%p)+p)%p,j=((y%p)+p)%p;let n=Math.imul(i,374761393)+Math.imul(j+p*7,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
 const tab=[1,2,4,8].map(o=>{const p=64*o,a=new Float32Array(p*p);for(let j=0;j<p;j++)for(let i=0;i<p;i++)a[j*p+i]=L(i,j,p);return[p,a,o]});const V=([p,a,o],u,v)=>{u*=o;v*=o;const i=Math.floor(u),j=Math.floor(v);let f=u-i,g=v-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const i1=(i+1)%p,j1=(j+1)%p;const x=a[j*p+i]+(a[j*p+i1]-a[j*p+i])*f,y=a[j1*p+i]+(a[j1*p+i1]-a[j1*p+i])*f;return x+(y-x)*g};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/K,v=y/K,a=V(tab[0],u,v);d[(y*N+x)*2]=a*255;d[(y*N+x)*2+1]=(a*.5+V(tab[1],u,v)*.25+V(tab[2],u,v)*.125+V(tab[3],u,v)*.0625)*255}
 nt=new THREE.DataTexture(d,N,N,THREE.RGFormat);nt.wrapS=nt.wrapT=THREE.RepeatWrapping;nt.magFilter=THREE.LinearFilter;nt.minFilter=THREE.LinearMipmapLinearFilter;nt.generateMipmaps=true;nt.needsUpdate=true;return nt}
