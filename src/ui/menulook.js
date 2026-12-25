// How a player's car looks beyond its colour: finish of the paint, stripes or a second colour, and wheels.
// Works on the car that is already loaded. A car without any of these keeps its own materials and costs nothing extra.
import * as THREE from 'three';import {PAINTS} from '../render/carview.js';import {S} from '../game/store.js';
// more colours for every car, after its own six
const MORE=[['Pearl',0xe6e3e8],['Silver',0x9a9ca8],['Graphite',0x33363f],['Black',0x0c0d12],['Midnight',0x151b3a],['Indigo',0x25306e],['Lake',0x1f5a86],['Ice',0x9dbdd2],['Lavender',0x7d72b4],['Violet',0x4b2a86],['Orchid',0x8e2f74],['Rose',0xc06a94],['Wine',0x7a0f1c],['Racing red',0x9a0c14],['Champagne',0xa98f62],['Sage',0x66786a],['Racing green',0x17402f],['Teal',0x1c5f62]];
for(const id in PAINTS)for(const m of MORE)if(!PAINTS[id].some(p=>p[0]===m[0]))PAINTS[id].push(m);
// [name, roughness, metal, clear coat]
export const FINISH=[['Gloss',null],['Metallic',.3,.82,1],['Satin',.46,.5,.12],['Matte',.78,.05,.01],['Chrome',.07,1,1]];
export const STRIPE=['None','Twin stripes','Centre stripe','Side stripe','Two-tone'];
export const STRIPE_COL=[['White',0xe9e6ea],['Black',0x0b0c10],['Violet',0x5a2cc0],['Lavender',0x8d7fd0],['Gold',0xb8965a],['Red',0x9a0c14],['Slate',0x46506a],['Ice',0x9dbdd2]];
export const RIM=[['Standard',null],['Silver',0xd9dbe4],['Black',0x15161c],['Bronze',0x8a6238],['Gold',0xc09a55],['White',0xf0eef4],['Violet',0x5a2cc0],['Lavender',0x8d7fd0]];
export const look=id=>({f:0,s:0,c:0,r:0,...(S.look?.[id]||{})});
export function setLook(id,o){S.look||={};S.look[id]={...look(id),...o}}
const isPaint=/^(car-body|SuperPaintTex|SuperPaint|CarPaint|CarPaint_H)$/;
// where each corner of the body sits on the car, once per model: [side, height, length]
function bodyPos(v){v.g.updateMatrixWorld(true);const inv=v.body.matrixWorld.clone().invert(),m=new THREE.Matrix4(),p=new THREE.Vector3(),b=new THREE.Box3();v.src.traverse(o=>{if(!o.isMesh||!isPaint.test(o.material.name))return;const A=o.geometry.attributes.position;m.multiplyMatrices(inv,o.matrixWorld);const D=o.geometry.attributes.aCar?null:new Float32Array(A.count*3);for(let i=0;i<A.count;i++){p.fromBufferAttribute(A,i).applyMatrix4(m);b.expandByPoint(p);if(D){D[i*3]=p.x;D[i*3+1]=p.y;D[i*3+2]=p.z}}if(D)o.geometry.setAttribute('aCar',new THREE.BufferAttribute(D,3))});return b}
function dress(v){const b=bodyPos(v),U=v.lk={uFin:{value:new THREE.Vector3(0,0,0)},uSt:{value:0},uSc:{value:new THREE.Color()},uBox:{value:new THREE.Vector4(b.min.y,b.max.y,b.min.z,b.max.z)}};
 for(const k in v.mats){const m=v.mats[k];if(!isPaint.test(k)||!m.isMeshStandardMaterial)continue;const old=m.onBeforeCompile,key=m.customProgramCacheKey?.call(m)||'',coat=m.clearcoat;(v.coat||=[]).push([m,coat]);
  m.onBeforeCompile=function(s,r){old?.call(m,s,r);Object.assign(s.uniforms,U);const own=s.fragmentShader.includes('float gPaint');s.vertexShader='attribute vec3 aCar;varying vec3 vCar;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCar=aCar;');
   s.fragmentShader='varying vec3 vCar;uniform vec3 uFin,uSc;uniform vec4 uBox;uniform float uSt;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`{float gk=${own?'gPaint':'1.'},ax=abs(vCar.x),hy=(vCar.y-uBox.x)/(uBox.y-uBox.x),e=fwidth(ax)+.002,q=0.;vec3 fn=normalize(cross(dFdx(vCar),dFdy(vCar)));float up=smoothstep(.12,.3,abs(fn.y)+abs(fn.z)*.75);
 if(uSt>3.5)q=1.-smoothstep(.40,.408,hy);else if(uSt>2.5)q=(smoothstep(.27,.275,hy)-smoothstep(.335,.34,hy))*(1.-up*.0)*smoothstep(.55,.6,ax);else if(uSt>1.5)q=(1.-smoothstep(.2-e,.2+e,ax))*up;else if(uSt>.5)q=smoothstep(.07-e,.07+e,ax)*(1.-smoothstep(.27-e,.27+e,ax))*up;
 diffuseColor.rgb=mix(diffuseColor.rgb,uSc,q*gk);if(uFin.x>0.){roughnessFactor=mix(roughnessFactor,uFin.x,gk);metalnessFactor=mix(metalnessFactor,uFin.y,gk);}}
#include <normal_fragment_begin>`)};m.customProgramCacheKey=()=>key+'|look';m.needsUpdate=true}
 return U}
// wheels: their own copies of the metal, so the body keeps its trim
function rims(v){const c=new Map();v.rim=[];for(const w of v.wh)w.spin.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(/tyre|tire|disc$|^D(out|black|blackin)$/i.test(m.name)&&m.name!=='wheel-brake-disc')return;let n=c.get(m);if(!n){n=m.clone();n.name=m.name;const own=Object.hasOwn(m,'onBeforeCompile')?m.onBeforeCompile:null;if(own){n.onBeforeCompile=own;n.customProgramCacheKey=m.customProgramCacheKey}c.set(m,n);v.rim.push([n,m.color.clone(),m.metalness,m.roughness])}o.material=n})}
export function applyLook(v,id=v.s.id){const L=look(id);if(v.setLook)return v.setLook(FINISH[L.f]||FINISH[0],L.s,(STRIPE_COL[L.c]||STRIPE_COL[0])[1],(RIM[L.r]||RIM[0])[1]);if(!v.src)return;
 if((L.f||L.s)&&!v.lk)dress(v);if(v.lk){const F=FINISH[L.f]||FINISH[0],U=v.lk;U.uFin.value.set(F[1]||0,F[2]||0,0);for(const[m,c]of v.coat)if(c!==undefined)m.clearcoat=F[1]===null?c:F[3];U.uSt.value=L.s;U.uSc.value.set((STRIPE_COL[L.c]||STRIPE_COL[0])[1])}
 if(L.r&&!v.rim)rims(v);if(v.rim){const R=RIM[L.r]||RIM[0];for(const[m,c,me,ro]of v.rim){if(R[1]===null){m.color.copy(c);m.metalness=me;m.roughness=ro}else{m.color.set(R[1]);if(m.map){m.color.multiplyScalar(2.6)}else{m.metalness=Math.min(me,.8);m.roughness=Math.max(.24,Math.min(ro,.4))}}}}}
