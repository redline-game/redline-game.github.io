// Cheaper materials and fewer, bigger meshes for the light renderers.
import * as THREE from 'three';import {LITE,ECO} from '../core/quality.js';
const plain=o=>{const{roughness,metalness,envMapIntensity=1,roughnessMap,aoMap,...r}=o;const m=new THREE.MeshLambertMaterial(r);m.userData.amb=envMapIntensity;return m};
// ground, concrete, trees: no reflections to lose, so the light renderer draws them without any
export const matte=o=>LITE?plain(o):new THREE.MeshStandardMaterial(o);
// road, metal, water: keep their shine, except on Chromebooks
export const shiny=o=>ECO?plain(o):new THREE.MeshStandardMaterial(o);
// joins still meshes that share a material into one per square of the map. cell(name) says how big the squares are, 0 for one mesh
export function mergeStill(list,cell=()=>0){const B=new Map(),c=new THREE.Vector3(),v=new THREE.Vector3(),N=new THREE.Matrix3(),out=[];for(const m of list){m.updateWorldMatrix(true,false);const s=cell(m);m.geometry.computeBoundingBox();m.geometry.boundingBox.getCenter(c).applyMatrix4(m.matrixWorld);const k=m.material.uuid+(s?`,${Math.floor(c.x/s)},${Math.floor(c.z/s)}`:'')+(m.castShadow?1:0)+(m.receiveShadow?1:0);let a=B.get(k);if(!a)B.set(k,a=[]);a.push(m)}
 for(const a of B.values()){let nv=0,ni=0;for(const m of a){nv+=m.geometry.attributes.position.count;ni+=m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count}const uv=a.some(m=>m.geometry.attributes.uv),P=new Float32Array(nv*3),Q=new Int8Array(nv*4),U=uv?new Float32Array(nv*2):null,I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let o=0,q=0;
  for(const m of a){const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv;N.getNormalMatrix(m.matrixWorld);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);P[(o+i)*3]=v.x;P[(o+i)*3+1]=v.y;P[(o+i)*3+2]=v.z;if(n){v.fromBufferAttribute(n,i).applyMatrix3(N).normalize();Q[(o+i)*4]=Math.round(v.x*127);Q[(o+i)*4+1]=Math.round(v.y*127);Q[(o+i)*4+2]=Math.round(v.z*127)}if(t){U[(o+i)*2]=t.getX(i);U[(o+i)*2+1]=t.getY(i)}}
   if(g.index)for(let i=0;i<g.index.count;i++)I[q++]=g.index.getX(i)+o;else for(let i=0;i<p.count;i++)I[q++]=i+o;o+=p.count}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Q,4,true));if(U)g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();const m=new THREE.Mesh(g,a[0].material);m.name=a[0].name;m.castShadow=a[0].castShadow;m.receiveShadow=a[0].receiveShadow;out.push(m)}return out}
// parts that never move need no new position each frame
export const still=o=>{o.updateWorldMatrix(true,true);o.traverse(q=>{if(q.isMesh||q.isPoints)q.matrixAutoUpdate=false});return o};
// gives back the memory of a whole circuit
export function dispose(root){const seen=new Set();root.traverse(o=>{if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose()}for(const m of o.material?[].concat(o.material):[])if(!seen.has(m)){seen.add(m);m.dispose()}if(o.isInstancedMesh)o.dispose()})}
// hidden parts and everything under them need no new position while nobody sees them; they catch up in the frame they are shown again
{const P=THREE.Object3D.prototype,up=P.updateMatrixWorld;P.updateMatrixWorld=function(f){if(this.visible===false&&this.parent!==null){this._late=true;return}if(this._late){this._late=false;f=true}up.call(this,f)}}
// Shapes that never change after they reached the graphics chip are not checked for changes in every frame: three.js walks through the listed (enumerable) attributes only.
// Safe by design: it starts after a shape was really drawn, and any change, copy or removal wakes it again.
const calm=new WeakSet();
function settle(g){if(calm.has(g))return;const A=g.attributes,K=Object.keys(A),B=[];for(const k of K){const a=A[k],b=a.isInterleavedBufferAttribute?a.data:a;if(b.usage!==THREE.StaticDrawUsage)return;B.push(b)}calm.add(g);
 const show=v=>{for(const k of K)if(A[k])Object.defineProperty(A,k,{enumerable:v})};const wake=()=>{if(!calm.delete(g))return;show(true);for(const k of['dispose','clone','setAttribute','deleteAttribute'])delete g[k]};
 for(const b of B){if(!b._wake){b._wake=[];Object.defineProperty(b,'needsUpdate',{configurable:true,set(v){for(const w of b._wake.splice(0))w();if(v)b.version++}})}b._wake.push(wake)}
 for(const k of['dispose','clone','setAttribute','deleteAttribute'])g[k]=function(...a){wake();return g[k](...a)};show(false)}
const none=THREE.Object3D.prototype.onAfterRender;
export function rest(root){root.traverse(o=>{const g=o.geometry;if(!g||calm.has(g)||g.isInstancedBufferGeometry||o.isSprite||o.onAfterRender!==none)return;o.onAfterRender=()=>{delete o.onAfterRender;settle(g)}})}
// Lamp glows and the soft shadows under cars: many tiny pictures, drawn together in one go instead of one by one. The originals stay in place as markers for position, colour and visibility.
const seen=o=>{for(let p=o;p;p=p.parent){if(!p.visible)return false;if(p.isScene)return true}return false};
export class Batch{
 constructor(scene,patch){this.scene=scene;this.patch=patch;this.sets=new Map();const f=scene.onBeforeRender;scene.onBeforeRender=(...a)=>{f?.apply(scene,a);this.step()}}
 // looks for new ones; called while loading
 scan(){const same=new Map();this.scene.traverse(o=>{const m=o.material;if(!m)return;/* see-through and two-sided parts would be prepared and drawn twice in every frame */if(LITE&&m.transparent&&m.side===THREE.DoubleSide)m.forceSinglePass=true;if(o.geometry)same.set(o.geometry,(same.get(o.geometry)||0)+1)});
  this.scene.traverse(o=>{const m=o.material;if(!m||!m.map||o.layers.mask===0)return;const lamp=o.isSprite&&m.blending===THREE.AdditiveBlending&&m.sizeAttenuation&&!m.rotation,shade=!lamp&&o.isMesh&&!o.isInstancedMesh&&m.isMeshBasicMaterial&&m.polygonOffsetFactor===-4&&o.renderOrder===1&&(same.get(o.geometry)>2||this.sets.get(m.map.uuid+o.geometry.uuid));if(!lamp&&!shade)return;const k=m.map.uuid+(lamp?'':o.geometry.uuid);let s=this.sets.get(k);if(!s)this.sets.set(k,s={lamp,map:m.map,list:[],n:0,src:o});if(s.lamp===lamp){s.list.push(o);o.layers.mask=0}});
  for(const s of this.sets.values()){s.list=s.list.filter(o=>o.parent);if(s.n<s.list.length)this.make(s)}}
 make(s){if(s.mesh){s.mesh.removeFromParent();s.mesh.geometry.dispose();s.mesh.material.dispose();s.mesh.dispose?.()}const n=s.n=Math.ceil(s.list.length/16)*16;let o;
  if(s.lamp){const q=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);s.a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage);s.b=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage);g.setAttribute('pa',s.a);g.setAttribute('pb',s.b);g.instanceCount=0;
   o=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{map:{value:s.map}},vertexShader:'attribute vec4 pa,pb;varying vec2 u;varying vec4 c;void main(){u=uv;c=pb;vec4 p=viewMatrix*vec4(pa.xyz,1.);p.xy+=position.xy*pa.w;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying vec4 c;uniform sampler2D map;void main(){gl_FragColor=texture2D(map,u)*c;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));o.renderOrder=2}
  else{o=new THREE.InstancedMesh(s.src.geometry.clone(),s.src.material.clone(),n);s.b=new THREE.InstancedBufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage);o.geometry.setAttribute('aO',s.b);o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);const m=o.material;m.opacity=1;m.onBeforeCompile=h=>{h.vertexShader='attribute float aO;varying float vO;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=aO;');h.fragmentShader='varying float vO;\n'+h.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=vO;')};o.count=0;o.renderOrder=1}
  o.frustumCulled=false;o.matrixAutoUpdate=false;s.mesh=o;this.scene.add(o);this.patch(o)}
 step(){for(const s of this.sets.values()){let i=0;for(const o of s.list){const m=o.material;if(!o.visible||m.opacity<=0||!seen(o))continue;if(s.lamp){const e=o.matrixWorld.elements,c=m.color;s.a.setXYZW(i,e[12],e[13],e[14],Math.hypot(e[0],e[1],e[2]));s.b.setXYZW(i,c.r,c.g,c.b,m.opacity)}else{s.mesh.setMatrixAt(i,o.matrixWorld);s.b.setX(i,m.opacity)}i++}
   s.mesh.visible=i>0;if(s.lamp){s.mesh.geometry.instanceCount=i;if(i)s.a.needsUpdate=s.b.needsUpdate=true}else{s.mesh.count=i;if(i)s.mesh.instanceMatrix.needsUpdate=s.b.needsUpdate=true}}}
}
