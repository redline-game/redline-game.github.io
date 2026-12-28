// How a player's car looks beyond its colour: finish of the paint, stripes or a second colour, and wheels.
// Works on the car that is already loaded. A car without any of these keeps its own materials and costs nothing extra.
import {EDITIONS} from '../sim/editions.js';import {DESIGNS,INKS,designOf,inkOf} from '../render/designs.js';import * as THREE from 'three';import {PAINTS} from '../render/carview.js';import {S} from '../game/store.js';import {AURAS,GLOWS,wear as wearFx} from '../render/aura.js';import {schooled} from '../game/tutor.js';import {goalsOf,doneGoals} from '../game/parkrun.js';
// more colours for every car, after its own six
const MORE=[['Pearl',0xe6e3e8],['Silver',0x9a9ca8],['Graphite',0x33363f],['Black',0x0c0d12],['Midnight',0x151b3a],['Indigo',0x25306e],['Lake',0x1f5a86],['Ice',0x9dbdd2],['Lavender',0x7d72b4],['Violet',0x4b2a86],['Orchid',0x8e2f74],['Rose',0xc06a94],['Wine',0x7a0f1c],['Racing red',0x9a0c14],['Champagne',0xa98f62],['Sage',0x66786a],['Racing green',0x17402f],['Teal',0x1c5f62],/* earned in the stunt parks */['Lava',0x5e0a08],['City night',0x101a3c],['Old gold',0x8a6a24],['Emerald',0x0c5140],/* earned with days in a row of the daily Bullseye */['Bullseye red',0xff1730],['Solar',0xffb000]];
// what has to be done for a look: a goal in a stunt park, the tricks school, or a medal. Everything not named here is free
export const LOCK={Lava:['mega','paint'],'City night':['r-streets','paint'],'Old gold':['big','paint'],Emerald:['r-tour','paint'],'Satin chrome':['lines','finish'],Crimson:['alley','wheels'],Champagne:['giga','wheels'],Petrol:['r-loops','wheels'],Moss:['r-leap','wheels'],'Violet fire':['school','nitro'],'White heat':['ten','nitro'],'Red flame':['crater','nitro'],'Green flame':['r-first','nitro'],'Gold flame':['r-big','nitro'],'Ice flame':['s3','nitro'],'Bullseye red':['s7','paint'],'Rainbow flame':['s14','nitro'],Solar:['s30','paint']};
// the longest row of days with a daily Bullseye so far
export const ROW=[3,7,14,30],rowBest=()=>Math.max(S.ev?.btop||0,S.ev?.brow||0);export const rowGift=d=>Object.keys(LOCK).find(k=>LOCK[k][0]==='s'+d);
export const won=d=>ROW.includes(d)&&d>=rowBest()?`${rowGift(d)} ${LOCK[rowGift(d)][1]==='nitro'?'for your nitro':'paint for every car'}`:'';const inRow=n=>/^s(\d+)$/.exec(LOCK[n]?.[0]);
const ALLG=[...goalsOf('stunt').map(g=>[g,'Stunt World']),...goalsOf('roofs').map(g=>[g,'Rooftops'])];
export const gift=id=>{const e=Object.entries(LOCK).find(([,v])=>v[0]===id);return e?`${e[0]} ${e[1][1]==='nitro'?'for your nitro':e[1][1]}`:''};
export const free=n=>!LOCK[n]||!!S.vip||(inRow(n)?rowBest()>=+inRow(n)[1]:LOCK[n][0]==='school'?schooled():!!doneGoals()[LOCK[n][0]]);
export const how=n=>{if(inRow(n))return`Play the daily Bullseye ${inRow(n)[1]} days in a row. Your best so far: ${rowBest()}.`;if(LOCK[n][0]==='school')return'Finish the tricks school.';const[g,p]=ALLG.find(x=>x[0].id===LOCK[n][0]);return`${g.d} (${p}).`};
// the flame out of the pipes: colour near the pipe and at its end
export const NIT=[['Blue',0x6a7cff,[.75,.85,2.2],[.38,.3,1.6]],['Violet fire',0x9a4dff,[1.5,.8,2.4],[.75,.12,1.7]],['White heat',0xf2f0ff,[1.9,1.9,2.2],[.75,.8,1.2]],['Red flame',0xe5142f,[2.3,.75,.7],[1.7,.06,.14]],['Green flame',0x1fbf7a,[.7,2.1,1.2],[.04,1.2,.55]],['Gold flame',0xd9b25a,[2.2,1.8,.9],[1.3,.8,.16]],['Ice flame',0x5fe6ff,[1.5,2.3,2.4],[.1,1.3,1.6]],['Rainbow flame',null,[1.9,1.9,1.9],[1.4,.2,1.4]]];
// the rainbow turns through every colour while it burns
const hue=(h,k)=>[0,2,4].map(o=>k*Math.max(0,Math.min(1,Math.abs(((h*6+o)%6+6)%6-3)-1)));
export const burn=(v,t)=>{if(S.nit===7&&v?.nitro){const a=hue(t*.55,1.9),b=hue(t*.55+.28,1.7);v.nitro(a.map(x=>x+.5),b)}};
for(const id in PAINTS)for(const m of MORE)if(!PAINTS[id].some(p=>p[0]===m[0]))PAINTS[id].push(m);
// [name, roughness, metal, clear coat]
export const FINISH=[['Gloss',null],['Metallic',.3,.82,1],['Satin',.46,.5,.12],['Matte',.78,.05,.01],['Chrome',.07,1,1],['Satin chrome',.3,1,.1]];
export const STRIPE=['None','Twin stripes','Centre stripe','Side stripe','Two-tone'];
export const STRIPE_COL=[['White',0xe9e6ea],['Black',0x0b0c10],['Violet',0x5a2cc0],['Lavender',0x8d7fd0],['Gold',0xb8965a],['Red',0x9a0c14],['Slate',0x46506a],['Ice',0x9dbdd2]];
export const RIM=[['Standard',null],['Silver',0xd9dbe4],['Black',0x15161c],['Bronze',0x8a6238],['Gold',0xc09a55],['White',0xf0eef4],['Violet',0x5a2cc0],['Lavender',0x8d7fd0],['Crimson',0x8e1020],['Champagne',0xcdb98a],['Petrol',0x1c4a66],['Moss',0x3f5a3a]];
const plainLook=id=>{const a=EDITIONS[id]?.art;return{f:0,s:0,c:0,r:a?Math.max(0,RIM.findIndex(r=>r[0]===a[2])):0,d:a?designOf(a[0]):0,e:a?inkOf(a[1]):0}};export const look=id=>({...plainLook(id),...(S.look?.[id]||{})});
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
// aura, light under the car and smoke belong to the driver and go with every car
export const fx=()=>({a:0,g:0,s:0,...(S.fx||{})});
// the look of a car as nine small numbers for the friends in a room, and back. Whatever comes in is checked: it was written by another computer
export const packLook=id=>{const L=look(id),F=fx();return[L.f,L.s,L.c,L.r,L.d,L.e,F.a,F.g,S.nit||0].map(v=>v|0)};
export function wearLook(v,p){const n=(i,m)=>{const x=Array.isArray(p)?p[i]:0;return Number.isInteger(x)&&x>=0&&x<m?x:0};if(!Array.isArray(p)){if(v.lkd)applyLook(v,v.s.id,plainLook(v.s.id),{a:0,g:0,s:-1,n:0});return}v.lkd=true;applyLook(v,v.s.id,{f:n(0,FINISH.length),s:n(1,STRIPE.length),c:n(2,STRIPE_COL.length),r:n(3,RIM.length),d:n(4,DESIGNS.length),e:n(5,INKS.length)},{a:n(6,AURAS.length),g:n(7,GLOWS.length),s:-1,n:n(8,NIT.length)})}
export function applyLook(v,id=v.s.id,L=look(id),F=fx()){wearFx(v,F.a,F.g,F.s);const N=NIT[F.n??S.nit]||NIT[0];v.nitro?.(N[2],N[3]);v.art?.(DESIGNS[L.d]?.[0]||'',L.e||0);if(v.setLook)return v.setLook(FINISH[L.f]||FINISH[0],L.s,(STRIPE_COL[L.c]||STRIPE_COL[0])[1],(RIM[L.r]||RIM[0])[1]);if(!v.src)return;
 if((L.f||L.s)&&!v.lk)dress(v);if(v.lk){const F=FINISH[L.f]||FINISH[0],U=v.lk;U.uFin.value.set(F[1]||0,F[2]||0,0);for(const[m,c]of v.coat)if(c!==undefined)m.clearcoat=F[1]===null?c:F[3];U.uSt.value=L.s;U.uSc.value.set((STRIPE_COL[L.c]||STRIPE_COL[0])[1])}
 if(L.r&&!v.rim)rims(v);if(v.rim){const R=RIM[L.r]||RIM[0];for(const[m,c,me,ro]of v.rim){if(R[1]===null){m.color.copy(c);m.metalness=me;m.roughness=ro}else{m.color.set(R[1]);if(m.map){m.color.multiplyScalar(2.6)}else{m.metalness=Math.min(me,.8);m.roughness=Math.max(.24,Math.min(ro,.4))}}}}}
