// Engravings that cannot be bought. Legendary ones say what has to be done; secret ones only give a riddle.
// Three secrets lie in the parks as a small glowing diamond, three belong to something odd that a driver can do.
import * as THREE from 'three';import {S,save} from './store.js';import {DESIGNS} from '../render/designs.js';import {learnt,COURSE,lessonsHere} from './tutor.js';import {BOSSES,wins} from './bosses.js';import {hasDesign} from './career.js';
const st=k=>S.st[k]||0;
// what it takes, how far the player is, and how much is needed
export const LEGEND={phoenix:['Finish every lesson of the driving school',()=>{const L=lessonsHere(COURSE);return L.filter(l=>learnt()[l.id]).length},()=>lessonsHere(COURSE).length],meteor:['Land the Grand slam: four different tricks in one jump',()=>S.combos?.['Grand slam']?1:0,()=>1],wolf:['Win 25 races',()=>st('wins'),()=>25],clock:['Make 10 perfect starts',()=>st('pst'),()=>10],kraken:['Own 10 cars',()=>S.own.length,()=>10],crown:['Beat all eight bosses',wins,()=>BOSSES.length],
 /* road: given by hand when the player collects it, see trophies.js */chequer:['Collect it on the Trophy Road at 265 trophies',()=>S.tr?.hi||0,()=>265,'road'],laurel:['Collect it on the Trophy Road at 880 trophies',()=>S.tr?.hi||0,()=>880,'road'],peaks:['Reach stage 15 in the Climb',()=>S.cl?.best||0,()=>15],castle:['Reach stage 25 in the Climb',()=>S.cl?.best||0,()=>25]};
export const SECRETS={skulls:'It sleeps at the bottom of the biggest crater.',eye:'It watches Stunt World from high on the wall, far from every ramp.',ghosts:'After the last roof comes one more. Look in its far corner.',hole:'Two of the wildest tricks in one jump pull everything in.',maze:'Lost? Go back the way you came, and be quick about it. Do not turn round.',dream:'A stunt park is a strange place for a nap.'};
export const got=k=>!!S.eng?.[k];
// can this design be worn on every car?
export const mayUse=d=>d[3]?got(d[0]):hasDesign(d[0],d[2]);
export const give=k=>{if(got(k))return false;(S.eng&&typeof S.eng==='object'?S.eng:S.eng={})[k]=Date.now();save();return true};
// legendary ones reached since the last look, as names
export const reached=()=>{const out=[];for(const k in LEGEND)if(!got(k)&&!LEGEND[k][3]&&LEGEND[k][1]()>=LEGEND[k][2]()&&give(k))out.push(nameOf(k));if(S.combos?.['Black hole']&&give('hole'))out.push(nameOf('hole'));return out};
export const nameOf=k=>DESIGNS.find(d=>d[0]===k)?.[1]||k;
// where they lie: [design, x, z, metres above the ground]
const SPOT={stunt:[['skulls',255,-20,1.5],['eye',-252,236,1.5]],roofs:[['ghosts',50,376,1.5]]};
export class Hunt{
 constructor(p){this.p=p;this.L=[];const W=p.g.world;if(p.g.o.bull)return;for(const[k,x,z,h]of SPOT[p.P.id]||[]){if(got(k))continue;const m=new THREE.Mesh(new THREE.OctahedronGeometry(.75),new THREE.MeshBasicMaterial({color:0xff4fd8,fog:false})),r=new THREE.Mesh(new THREE.TorusGeometry(1.35,.05,6,40),new THREE.MeshBasicMaterial({color:0xffc94d,fog:false})),y=W.height(x,z)+h;m.scale.y=1.45;m.position.set(x,y,z);m.add(r);r.scale.y=1/1.45;W.scene.add(m);this.L.push({k,m,y})}W.hunt=this;this.b=this.n=0;this.t=0}
 find(k){if(give(k))this.p.g.on('engrave',nameOf(k))}
 step(dt){const g=this.p.g,c=g.car;this.t+=dt;for(let i=this.L.length;i--;){const{k,m,y}=this.L[i];m.rotation.y=this.t*1.6;m.position.y=y+.15*Math.sin(this.t*2);if(Math.hypot(c.p[0]-m.position.x,(c.p[1]-y)*.7,c.p[2]-m.position.z)<3.4){m.removeFromParent();this.L.splice(i,1);this.find(k)}}
  if(g.cb.made.includes('Black hole'))this.find('hole');/* 40 km/h backwards for two seconds */this.b=c.vf<-11.1&&!c.air?this.b+dt:0;if(this.b>2)this.find('maze');/* thirty quiet seconds */this.n=c.speed<.4&&!(g.last?.throttle>.1)&&!this.p.sc?this.n+dt:0;if(this.n>30)this.find('dream')}
 end(){for(const{m}of this.L)m.removeFromParent();this.L=[];if(this.p.g.world.hunt===this)this.p.g.world.hunt=null}
}
