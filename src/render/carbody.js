// Turns a car model with dozens of small parts into one or a few meshes, all drawn by one shader:
// wheels, steering, rear wing, lamps, paint finish, stripes and crash marks are handled inside that shader.
import {like} from '../sim/editions.js';import * as THREE from 'three';
import {model,noiseTex} from './assets.js';import {matte} from './cheap.js';import {LITE,ECO} from '../core/quality.js';import {bend,build as bolt} from './kit.js';import {blank} from './designs.js';import {cockpit,ownCabin} from './cockpit.js';
const V3=THREE.Vector3,M4=THREE.Matrix4,WN=['FL','FR','RL','RR'];
// what a corner belongs to (attribute aW): 0 body, 1-4 wheels, 5-8 brake calipers, 9 steering wheel, 10 rear wing, 11 cabin that is swapped for a better one in first person
export const STEER=9,WING=10,CABIN=11;
// kinds of surface (attribute aK.z, times 10): 0 plain, 1 tail lamp, 2 head lamp, 3 wheel rim, 4 smoked lamp panel
const TAIL=1,HEAD=2,RIM=3,SMOKE=4;
// c colour, r roughness, m metal, p paint, k kind, a see-through (goes to the glass mesh), t keep its picture, b picture becomes corner colours, w part
const K={red:{c:[.16,.004,.008],r:.16,m:0,k:TAIL},lens:{c:[.55,.58,.62],r:.05,m:0,a:.16},mirror:{c:[.16,.17,.20],r:.07,m:1},black:{c:[.012,.012,.014],r:.32,m:0},tyre:{c:[.017,.017,.019],r:.82,m:0}};
// the usual surfaces of a car
const STD={CarPaint:{p:1},Windows:{c:[.012,.014,.018],r:.04,m:0,a:.8,win:1},Taillight:K.red,amber:{c:[.5,.12,.01],r:.15,m:0},HeadAlpha:K.lens,LedWhite:{c:[.8,.84,.9],r:.2,m:0,k:HEAD},mirror:K.mirror,Tyre:K.tyre,trim_gloss:K.black,trim_matte:{c:[.02,.02,.022],r:.7,m:0},panel_gap:{c:[.006,.006,.007],r:.8,m:0},carbon:{c:[.022,.023,.026],r:.35,m:.2},chrome:{c:[.4,.41,.44],r:.24,m:.95},rim_paint:{c:[.05,.05,.056],r:.35,m:.7,k:RIM},rim_machined:{c:[.62,.63,.67],r:.25,m:.9,k:RIM},Disc:{c:[.3,.3,.32],r:.35,m:.9},Caliper:{c:[.2,.006,.012],r:.3,m:.1},Cabin:{c:[.03,.028,.034],r:.8,m:0,w:CABIN}};
const STRAIGHT=new Set(['razor','pearl','channel','hotrod','estate','flow','grand']);// front wheels already point ahead
const VD=(rim,cal=[.2,.006,.012],second=[.05,.05,.056])=>({...STD,Second:{c:second,r:.25,m:.1},Accent:{c:[.23,.115,.04],r:.3,m:.8},LampDark:{c:[.05,.004,.007],r:.14,m:0,k:SMOKE},Wing:{c:[.022,.023,.026],r:.35,m:.2,w:WING},rim_paint:{c:rim,r:.28,m:.85,k:RIM},rim_dark:{c:[.05,.05,.056],r:.4,m:.6},Caliper:{c:cal,r:.3,m:.1}});
const RULES={
 // the cars from tools/vinish-car.mjs: two paints, wheels in their own metal
 razor:VD([.03,.03,.034],[.5,.01,.012],[.05,.05,.056]),pearl:VD([.55,.56,.6]),channel:VD([.12,.125,.14]),flow:VD([.55,.56,.6],[.6,.36,.02]),estate:VD([.23,.115,.04],[.6,.36,.02]),hotrod:VD([.62,.63,.67],[.35,.008,.015],[.72,.66,.50]),grand:VD([.62,.63,.67],[.2,.2,.21],[.012,.014,.03]),
 coupe:{'car-body':{t:1,mask:1},interior:{b:1,w:CABIN},media:{c:[.01,.012,.018],r:.2,m:0,w:CABIN},mechanics:{b:1},'front-grille-texture':K.black,'black-metal':K.black,'Glass_ext-tinted':{c:[.012,.014,.018],r:.04,m:0,a:.8,win:1},Glass_ext:{c:[.012,.014,.018],r:.04,m:0,a:.5,win:1},'Glass_-_Clear_-_Ridged':{c:[.6,.63,.68],r:.15,m:.5,k:HEAD},'Glass_-_Clear':K.lens,'Glass_-_Clear_-_Bumps':{c:[.6,.63,.68],r:.2,m:.4,k:HEAD},mirror:K.mirror,'Glass_-_Clear_-_Ridged_-_UV':{c:[.05,.006,.008],r:.2,m:0},'Glass_-_Red':K.red,'Glass_-_Red_-_Rough':K.red,'Rubber_-_Black':K.black,wipers:K.black,'wheel-brake-disc':{t:2,k:RIM},'tire-low.001':K.tyre},
 goblin:{SuperBody:{t:1},SuperPaint:{p:1},Glass_ext_S:{c:[.012,.014,.018],r:.03,m:0,a:.6,win:1},Tyre_S:K.tyre},
 hyper:{CarPaint_H:{p:1},Glass_ext_H:{c:[.012,.014,.018],r:.03,m:0,a:.66,win:1},Taillight_H:K.red,HeadAlpha_H:K.lens,LedWhite:{c:[.8,.84,.9],r:.2,m:0,k:HEAD},TrimDark:{r:.5,m:0},TrimMetal:{r:.28,m:.95}},
 vortex:{CarPaint:{p:1},Windows:{c:[.012,.014,.018],r:.04,m:0,a:.82,win:1},Taillight:K.red,HeadAlpha:K.lens,LedWhite:{c:[.8,.84,.9],r:.2,m:0,k:HEAD},Rims_Dark:{k:RIM},Tyre:K.tyre},
 egt:{CarPaint:{p:1},Windows:{c:[.012,.014,.018],r:.04,m:0,a:.8,win:1},Taillight:K.red,HeadAlpha:K.lens,LedWhite:{c:[.8,.84,.9],r:.2,m:0,k:HEAD},mirror:K.mirror,Tyre:K.tyre,trim_gloss:K.black,trim_matte:{c:[.02,.02,.022],r:.7,m:0},panel_gap:{c:[.006,.006,.007],r:.8,m:0},reflector:{c:[.55,.56,.6],r:.2,m:.9},rim_paint:{c:[.05,.05,.056],r:.35,m:.7,k:RIM},rim_machined:{c:[.62,.63,.67],r:.25,m:.9,k:RIM},Cabin:{c:[.03,.028,.034],r:.8,m:0,w:CABIN}},
 rally:{CarPaint:{p:1},Livery:{p:1},Windows:{c:[.012,.014,.018],r:.04,m:0,a:.8,win:1},Taillight:K.red,amber:{c:[.5,.12,.01],r:.15,m:0},LedWhite:{c:[.8,.84,.9],r:.2,m:0,k:HEAD},mirror:K.mirror,Tyre:K.tyre,trim_gloss:K.black,trim_matte:{c:[.02,.02,.022],r:.7,m:0},panel_gap:{c:[.006,.006,.007],r:.8,m:0},reflector:{c:[.55,.56,.6],r:.2,m:.9},rim_paint:{c:[.62,.63,.66],r:.35,m:.4,k:RIM},rim_machined:{c:[.7,.71,.74],r:.28,m:.8,k:RIM},Cabin:{c:[.03,.028,.034],r:.8,m:0,w:CABIN},cage:{c:[.3,.3,.32],r:.5,m:.4,w:CABIN}},
 wedge:{CarPaint:{p:1},Windows:{c:[.012,.014,.018],r:.04,m:0,a:.8,win:1},Taillight:K.red,amber:{c:[.5,.12,.01],r:.15,m:0},HeadAlpha:K.lens,LedWhite:{c:[.8,.84,.9],r:.2,m:0,k:HEAD},mirror:K.mirror,Tyre:K.tyre,trim_gloss:K.black,trim_matte:{c:[.02,.02,.022],r:.7,m:0},panel_gap:{c:[.006,.006,.007],r:.8,m:0},carbon:{c:[.022,.023,.026],r:.35,m:.2},chrome:{c:[.3,.3,.32],r:.3,m:.9},rim_paint:{c:[.05,.05,.056],r:.35,m:.7,k:RIM},Cabin:{c:[.03,.028,.034],r:.8,m:0,w:CABIN}},
 tourer:{CarPaint:{p:1},Windows:{c:[.012,.014,.018],r:.04,m:0,a:.7,win:1},Taillight:K.red,amber:{c:[.5,.12,.01],r:.15,m:0},LedWhite:{c:[.8,.84,.9],r:.2,m:0,k:HEAD},mirror:K.mirror,Tyre:K.tyre,trim_gloss:K.black,trim_matte:{c:[.02,.02,.022],r:.7,m:0},panel_gap:{c:[.006,.006,.007],r:.8,m:0},chrome:{c:[.62,.63,.66],r:.16,m:1},reflector:{c:[.55,.56,.6],r:.2,m:.9},rim_paint:{c:[.4,.41,.44],r:.35,m:.6,k:RIM},rim_machined:{c:[.66,.67,.7],r:.22,m:.95,k:RIM},Cabin:{c:[.16,.075,.035],r:.75,m:0,w:CABIN}},
 fast:{CarPaint:{p:1},Second:{c:[.62,.61,.64],r:.3,m:0},Windows:{c:[.012,.014,.018],r:.04,m:0,a:.7,win:1},Taillight:K.red,amber:{c:[.5,.12,.01],r:.15,m:0},LedWhite:{c:[.8,.84,.9],r:.2,m:0,k:HEAD},mirror:K.mirror,Tyre:K.tyre,trim_gloss:K.black,trim_matte:{c:[.02,.02,.022],r:.7,m:0},panel_gap:{c:[.006,.006,.007],r:.8,m:0},chrome:{c:[.62,.63,.66],r:.16,m:1},reflector:{c:[.55,.56,.6],r:.2,m:.9},rim_paint:{c:[.05,.05,.056],r:.35,m:.7,k:RIM},rim_machined:{c:[.66,.67,.7],r:.22,m:.95,k:RIM},Cabin:{c:[.03,.028,.034],r:.75,m:0,w:CABIN}},
 buggy:{CarPaint:{p:1},Second:{c:[.16,.006,.012],r:.4,m:.1},Frame:{c:[.11,.11,.125],r:.42,m:.75},titanium:{c:[.3,.3,.32],r:.35,m:.8},trim_matte:{c:[.02,.02,.022],r:.7,m:0},trim_gloss:K.black,chrome:{c:[.62,.63,.66],r:.16,m:1},Taillight:K.red,LedWhite:{c:[.8,.84,.9],r:.2,m:0,k:HEAD},Tyre:K.tyre,rim_paint:{c:[.05,.05,.056],r:.35,m:.7,k:RIM},rim_machined:{c:[.5,.51,.54],r:.25,m:.9,k:RIM},Cabin:{c:[.03,.028,.034],r:.8,m:0},Helmet:{c:[.6,.6,.63],r:.2,m:0,w:CABIN},Visor:{c:[.01,.01,.014],r:.06,m:.3,w:CABIN},Suit:{c:[.03,.03,.04],r:.8,m:0,w:CABIN}},
 apex:{CarPaint:{p:1},Second:{c:[.62,.61,.64],r:.3,m:0},Accent:{c:[.03,.03,.036],r:.3,m:.2},Taillight:K.red,mirror:K.mirror,Tyre:K.tyre,trim_gloss:K.black,trim_matte:{c:[.02,.02,.022],r:.7,m:0},panel_gap:{c:[.006,.006,.007],r:.8,m:0},carbon:{c:[.022,.023,.026],r:.38,m:.2},chrome:{c:[.3,.3,.32],r:.3,m:.9},titanium:{c:[.25,.25,.27],r:.35,m:.8},rim_paint:{c:[.05,.05,.056],r:.35,m:.7,k:RIM},rim_machined:{c:[.5,.51,.54],r:.25,m:.9,k:RIM},Helmet:{c:[.6,.6,.63],r:.2,m:0,w:CABIN},Visor:{c:[.01,.01,.014],r:.06,m:.3,w:CABIN},Suit:{c:[.03,.03,.04],r:.8,m:0,w:CABIN}},
 ironvale:{SuperPaintTex:{t:1,mask:2},CabinTex:{b:1,w:CABIN},DriveTex:{b:1},TrimTex:{t:2},RollTex:{t:3,k:RIM},Windows:{c:[.012,.014,.018],r:.05,m:0,a:.8,win:1},HeadAlpha:K.lens,Taillight:K.red},
};
// corrections for single triangles. c: centre, col: colour of the picture there, t: lowest and highest corner. Returns a new rule or nothing
const inner=(M,x,y,z0,z1)=>(N,c,col,lo,hi)=>!/^(CarPaint|Windows|Cabin|car-body)$/.test(N)&&lo[0]>-x&&hi[0]<x&&lo[1]>.2&&hi[1]<y&&lo[2]>z0&&hi[2]<z1?{...(RULES[M][N]||{}),w:CABIN}:0;
const FIX={
 ...Object.fromEntries([['razor',.93],['pearl',.98],['channel',.93],['flow',.93],['estate',1.12,.32],['hotrod',1.05,.28],['grand',1.05,.3]].map(([k,y,z=.95])=>[k,k==='pearl'?(N,c,col,lo,hi)=>/* from inside, the black edge of its glass would hide the road */N==='trim_gloss'&&c[1]>.68&&c[2]>-.45&&c[2]<1.25&&Math.abs(c[0])<.74?{...RULES.pearl[N],w:CABIN}:inner(k,.8,y,-.85,z)(N,c,col,lo,hi):inner(k,.8,y,-.85,z)])),
 // the lamp strips above the dark panels were white, and so were the exhaust ends between them. The panes of those panels become red lamp glass
 goblin:(N,c,col,lo,hi)=>{const x=Math.abs(c[0]);if(N==='Glass_ext_S')return c[2]<-1.6?{c:[.16,.002,.004],r:.3,m:0,a:.9,k:TAIL}:0;if(N!=='SuperBody')return;if(lo[1]>.855&&hi[1]<.915&&lo[2]>-2.13&&hi[2]<-1.785)return{t:1,w:WING};
  if(lo[0]>-.78&&hi[0]<.78&&lo[1]>.24&&hi[1]<.87&&lo[2]>-.44&&hi[2]<1.13)return{t:1,w:CABIN};if(c[2]>-1.7)return;if(x>.47&&x<.91&&c[1]>.55&&c[1]<.745&&c[2]<-1.8&&Math.max(...col)<.0025)return{c:[.045,.004,.006],r:.14,m:0,k:SMOKE};if(x>.43&&x<.86&&c[1]>.62&&c[1]<.86&&c[2]<-1.85&&Math.min(...col)>.12)return K.red;if(x<.40&&c[1]>.5&&c[1]<.76&&Math.min(...col)>.3)return{c:[.10,.10,.115],r:.3,m:.95}},
 vortex:(N,c,col,lo,hi)=>inner('vortex',.8,.93,-.7,1.05)(N,c,col,lo,hi)||(N==='Cabin'&&hi[1]<.86&&lo[2]>-.7?{c:[.03,.028,.034],r:.8,m:0,w:CABIN}:N==='Carbon'&&lo[1]>.845&&hi[2]<-1.9||N==='CarPaint'&&lo[1]>1.06&&hi[2]<-2.2?{...(RULES.vortex[N]||{}),w:WING}:N==='Metal'&&hi[2]<-1.8?{c:[.10,.10,.115],r:.3,m:.95}:0),
 // painted all over, only the roof and its scoop are black
 rally:(N,c)=>N==='Livery'&&c[1]>1.21?{c:[.02,.02,.024],r:.24,m:.2}:0,
 // the front indicators share their glass with the tail lamps
 ironvale:(N,c)=>{if(N==='Taillight'&&c[2]>0)return{c:[.5,.12,.01],r:.15,m:0}},
 // vents, stalks and pedals of the model's own cockpit make room for the driver's cabin
 wedge:(N,c,col,lo,hi)=>!/^(CarPaint|Windows|Cabin)$/.test(N)&&lo[0]>-.8&&hi[0]<.8&&lo[1]>.22&&hi[1]<.97&&lo[2]>-.75&&hi[2]<1?{...(RULES.wedge[N]||{}),w:CABIN}:0,
 tourer:(N,c,col,lo,hi)=>!/^(CarPaint|Windows|Cabin)$/.test(N)&&lo[0]>-.74&&hi[0]<.74&&lo[1]>.22&&hi[1]<.93&&lo[2]>-1.5&&hi[2]<.2?{...(RULES.tourer[N]||{}),w:CABIN}:0,
 fast:(N,c,col,lo,hi)=>!/^(CarPaint|Windows|Cabin)$/.test(N)&&lo[0]>-.74&&hi[0]<.74&&lo[1]>.22&&hi[1]<.99&&lo[2]>-1.6&&hi[2]<.62?{...(RULES.fast[N]||{}),w:CABIN}:0,
};
const pics=new Map();
// a small copy of a picture whose points can be read
function pixels(t){if(!t?.image)return null;if(pics.has(t))return pics.get(t);const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(t.image,0,0,n,n);const d=x.getImageData(0,0,n,n).data;const r=(u,v,k)=>d[(Math.min(n-1,(v-Math.floor(v))*n|0)*n+Math.min(n-1,(u-Math.floor(u))*n|0))*4+k]/255;pics.set(t,r);return r}
const done={};
// {parts:[{geo,tex,mask}],glass:geo,wheels:[[x,y,z]],box,sw,far}
export const carBody=S=>done[S.id]||(done[S.id]=build(S).catch(e=>{delete done[S.id];throw e}));
async function build(S){const root=await model(S.model);root.updateMatrixWorld(true);const R=RULES[S.model],fix=FIX[S.model],all=[];root.traverse(o=>{if(!o.isMesh||o.material.name==='T_twig')return;let w=0,q=o;for(;q;q=q.parent){const m=/^X_(wheel|caliper)_(..)/.exec(q.name||'');if(m){w=WN.indexOf(m[2])+(m[1]==='wheel'?1:5);break}if(/^X_steerwheel/.test(q.name||'')){w=STEER;break}}all.push({o,w})});
 // axles, and how far the front wheels were turned when the model was made
 const v=new V3(),n=new V3(),box=WN.map(()=>new THREE.Box3()),sb=new THREE.Box3();for(const{o,w}of all)if(w>0&&w<5)box[w-1].expandByObject(o);else if(w===STEER)sb.expandByObject(o);const ax=box.map(b=>b.getCenter(new V3())),zs=S.wb[0]-ax[0].z,rad=box.map(b=>(b.max.y-b.min.y)/2),at=ax.map((c,i)=>[c.x,c.y,i<2?S.wb[0]:-S.wb[1]]);
 const yaw=ax.map((c,i)=>{if(i>1||STRAIGHT.has(S.model))return 0;let xx=0,zz=0,xz=0;for(const{o,w}of all)if(w===i+1){const A=o.geometry.attributes.position;for(let k=0;k<A.count;k+=3){v.fromBufferAttribute(A,k).applyMatrix4(o.matrixWorld).sub(c);xx+=v.x*v.x;zz+=v.z*v.z;xz+=v.x*v.z}}return .5*Math.atan2(2*xz,zz-xx)});
 const G=new Map(),grp=k=>{let g=G.get(k);if(!g)G.set(k,g={P:[],N:[],C:[],K:[],W:[],U:[],I:[]});return g};
 for(const{o,w}of all){const g=o.geometry,A=g.attributes.position,B=g.attributes.normal,T=g.attributes.uv,Q=g.attributes.color,mt=o.material,rule=R[mt.name]||{};/* a legend with a wing of its own does not need the one of the car */if(mt.name==='Wing'&&S.d?.kit?.wing)continue;const ix=g.index,cnt=ix?ix.count:A.count,nm=new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
  const cp=pixels(rule.t&&!fix?null:mt.map),rp=rule.b?pixels(mt.roughnessMap||mt.metalnessMap):null,seen=new Map(),lin=x=>x**2.2;
  const wi=w>4&&w<9?w-5:w>0&&w<5?w-1:-1,cs=wi>=0?Math.cos(-yaw[wi]):1,sn=wi>=0?Math.sin(-yaw[wi]):0;
  const P=new Float32Array(A.count*3);for(let i=0;i<A.count;i++){v.fromBufferAttribute(A,i).applyMatrix4(o.matrixWorld);if(wi>=0){v.sub(ax[wi]);const x=v.x*cs+v.z*sn;v.z=-v.x*sn+v.z*cs;v.x=x+at[wi][0];v.y+=at[wi][1];v.z+=at[wi][2]}else v.z+=zs;P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z}
  for(let i=0;i<cnt;i+=3){const t=[0,1,2].map(e=>ix?ix.getX(i+e):i+e);let r=rule;if(fix){const q3=[0,1,2].map(e=>t.map(j=>P[j*3+e]-(e===2?zs:0))),c=q3.map(a=>(a[0]+a[1]+a[2])/3);let col=[0,0,0];if(cp&&T){const u=(T.getX(t[0])+T.getX(t[1])+T.getX(t[2]))/3,q=(T.getY(t[0])+T.getY(t[1])+T.getY(t[2]))/3;col=[0,1,2].map(k=>lin(cp(u,q,k)))}r=!w&&fix(mt.name,c,col,q3.map(a=>Math.min(...a)),q3.map(a=>Math.max(...a)))||rule}if(!w&&r.w==null&&!r.win&&pokes(S.id,t.map(k=>[P[k*3],P[k*3+1],P[k*3+2]])))r={...r,w:CABIN};
   const key=r.a?'glass':r.t?'t'+r.t:'flat',b=grp(key);if(r.t){b.tex=mt;b.mask=r.mask||b.mask||0}
   for(const j of t){const id=j+(r===rule?0:r.k||r.w?(r.w||0)*1e7+1e7:3e8);let q=seen.get(id);if(q===undefined){q=b.P.length/3;seen.set(id,q);b.P.push(P[j*3],P[j*3+1],P[j*3+2]);n.fromBufferAttribute(B,j).applyMatrix3(nm);if(wi>=0){const x=n.x*cs+n.z*sn;n.z=-n.x*sn+n.z*cs;n.x=x}n.normalize();b.N.push(n.x*127,n.y*127,n.z*127,0);
     let c=r.c||[mt.color.r,mt.color.g,mt.color.b],ro=r.r??mt.roughness,me=r.m??mt.metalness;if(!r.c&&Q)c=[c[0]*Q.getX(j),c[1]*Q.getY(j),c[2]*Q.getZ(j)];if(r.b&&T){const u=T.getX(j),y=T.getY(j);if(cp)c=c.map((x,k)=>x*lin(cp(u,y,k)));if(rp){ro*=rp(u,y,1);me*=rp(u,y,2)}}
     b.C.push(...c.map(x=>Math.sqrt(Math.min(1,x))*255),(r.a??(r.p?1:0))*255);b.K.push(ro*255,me*255,(r.k||0)*25.5,r.t?255:0);b.W.push(w||r.w||0);b.U.push(T?T.getX(j):0,T?T.getY(j):0)}b.I.push(q)}}}
 // the legends: the finished body is bent into its new shape, then wings and the rest are bolted on
 let kit=null,bd=null,own=null;if(S.d){own=new THREE.Box3();const h=[...G.values()].reduce((m,b)=>{for(let i=1;i<b.P.length;i+=3)if(b.P[i]>m)m=b.P[i];return m},0);bd=bend(S.d,S.wb,h);const tris=[];for(const[k,b]of G){for(let i=0;i<b.W.length;i++){const w=b.W[i];if(w>0&&w<9)continue;const p=bd([b.P[i*3],b.P[i*3+1],b.P[i*3+2]]);b.P[i*3]=p[0];b.P[i*3+1]=p[1];b.P[i*3+2]=p[2];own.expandByPoint(v.set(...p))}if(k!=='glass')for(const i of b.I)if(!b.W[i])tris.push(b.P[i*3],b.P[i*3+1],b.P[i*3+2])}
  if(S.d.kit){kit=bolt(S.d.kit,tris,{hw:Math.min(own.max.x,1.12),z0:own.min.z,z1:own.max.z},S.wb);const b=grp('flat'),o=b.P.length/3;for(const k of['P','N','C','K','W','U'])b[k]=b[k].concat(kit[k]);b.I=b.I.concat(kit.I.map(i=>i+o))}}
 // parts that only need colours ride along with the first picture, so they cost no extra draw
 const keys=[...G.keys()].filter(k=>k[0]==='t').sort();if(G.has('flat')&&keys.length){const a=G.get(keys[0]),f=G.get('flat'),o=a.P.length/3;for(const k of['P','N','C','K','W','U'])a[k]=a[k].concat(f[k]);a.I=a.I.concat(f.I.map(i=>i+o));G.delete('flat')}
 const bb=new THREE.Box3(),parts=[];let glass=null;for(const[k,b]of G){const g=pack(b,k[0]==='t');if(k==='glass')glass=g;else{parts.push({geo:g,tex:b.tex,mask:b.mask||0});bb.union(g.boundingBox)}}
 const sw=sb.isEmpty()?null:sb.getCenter(new V3());if(sw)sw.z+=zs;let far=null;try{far=farBody(await model(S.model+'_far'),zs,at,bd,kit)}catch{}
 return{parts,glass,wheels:at,rad,zs,box:own||bb,sw,tilt:OWN[S.model]||.41,far,bend:bd}}
function pack(b,uv){const g=new THREE.BufferGeometry(),n=b.P.length/3,q=(a,T,s,norm)=>new THREE.BufferAttribute(T.from(a,x=>Math.round(x)),s,norm);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b.P),3));g.setAttribute('normal',q(b.N,Int8Array,4,true));g.setAttribute('color',q(b.C,Uint8Array,4,true));g.setAttribute('aK',q(b.K,Uint8Array,4,true));const W=new Uint8Array(n*4);for(let i=0;i<n;i++)W[i*4]=b.W[i];g.setAttribute('aW',new THREE.BufferAttribute(W,4,false));if(uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(b.U),2));g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(b.I):new Uint16Array(b.I),1));g.computeBoundingBox();g.computeBoundingSphere();return g}
// the simple car for further away (tools/make-far.mjs), given the same corner data as the full one
function farBody(root,zs,at,bd,kit){let m;root.traverse(o=>{if(o.isMesh)m=o});const g=m.geometry,A=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,R=g.attributes.uv,X=g.attributes.uv1,b={P:[],N:[],C:[],K:[],W:[],U:[],I:Array.from(g.index.array)};for(let i=0;i<A.count;i++){const wh=X.getX(i)>0,x=A.getX(i),z=A.getZ(i),k=wh?(X.getY(i)>0?0:2)+(x>0?0:1):-1,c=[C.getX(i),C.getY(i),C.getZ(i)],tail=c[0]>.4&&c[1]<.2&&R.getY(i)>.9&&C.getW(i)<.1;b.P.push(x,A.getY(i),wh?z-X.getY(i)+at[k][2]:z+zs);b.N.push(N.getX(i)*127,N.getY(i)*127,N.getZ(i)*127,0);b.C.push(...(tail?[.4,.063,.09]:c).map(v=>v*255),C.getW(i)*255);b.K.push(R.getX(i)*255,tail?0:R.getY(i)*255,tail?25.5:0,0);b.W.push(k+1)}if(bd)for(let i=0;i<b.W.length;i++)if(!b.W[i]){const p=bd([b.P[i*3],b.P[i*3+1],b.P[i*3+2]]);b.P[i*3]=p[0];b.P[i*3+1]=p[1];b.P[i*3+2]=p[2]}if(kit){const o=b.P.length/3;for(const k of['P','N','C','K','W'])b[k]=b[k].concat(kit[k]);b.I=b.I.concat(kit.I.map(i=>i+o))}return pack(b,false)}

// ---- the shader ----
export const carUniforms=B=>({uW:{value:[0,1,2,3].map(()=>new THREE.Vector4())},uA:{value:B.wheels.map(p=>new V3(...p))},uB:{value:new M4()},/* middle of the steering wheel and how far its top leans to the front */uSw:{value:B.sw?new THREE.Vector4(B.sw.x,B.sw.y,B.sw.z,B.tilt||.4):new THREE.Vector4()},uWg:{value:new THREE.Vector4(0,1,0,0)},/* tail, head, steering, cabin swapped */uL:{value:new THREE.Vector4(.3,.3,0,0)},uPaint:{value:new THREE.Color(0x8e2f74)},uFin:{value:new THREE.Vector4(...GLOSS)},uSt:{value:0},uSc:{value:new THREE.Color(1,1,1)},uRim:{value:new THREE.Vector4(0,0,0,0)},uBox:{value:new THREE.Vector2(B.box.min.y,B.box.max.y)},/* marks: left, right, front, back */uDm:{value:new THREE.Vector4()},uNz:{value:null},/* the design: its picture; on, metal, glow, roughness; colour; time */uDt:{value:blank()},uDs:{value:new THREE.Vector4()},uDc:{value:new THREE.Color(1,1,1)},uTm:{value:0}});
const VP=`attribute vec4 aK,aW;varying vec4 vC,vK;varying vec3 vP,vNo;uniform vec4 uW[4],uL,uWg;uniform vec3 uA[4];uniform vec4 uSw;uniform mat4 uB;
vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
`;
const FP=`varying vec4 vC,vK;varying vec3 vP,vNo;uniform sampler2D uDt;uniform vec4 uDs;uniform vec3 uDc;uniform float uTm;float gD=0.;uniform vec4 uL,uFin,uRim,uDm;uniform vec3 uPaint,uSc;uniform vec2 uBox;uniform float uSt;uniform sampler2D uNz;float gP,gK,gS;
`;
// standard paint: roughness, metal, clear coat, pearl
export const GLOSS=[.34,.6,1,0];
const ids={};
// one material per car and picture. Cars of the same kind of material share the compiled program
export function carMaterial(U,{tex=null,mask=0,glass=false}={}){const hi=!LITE,o={vertexColors:true,roughness:1,metalness:1,envMapIntensity:glass?1.7:1.2,side:THREE.DoubleSide};if(tex&&!glass){o.map=tex.map;if(tex.normalMap&&!ECO)o.normalMap=tex.normalMap;if(tex.roughnessMap||tex.metalnessMap){o.roughnessMap=tex.roughnessMap;o.metalnessMap=tex.metalnessMap}}
 if(glass){o.transparent=true;o.depthWrite=false}const phys=hi&&!glass;if(phys){o.clearcoat=1;o.clearcoatRoughness=.045}const m=phys?new THREE.MeshPhysicalMaterial(o):new THREE.MeshStandardMaterial(o);m.forceSinglePass=true;m.name=glass?'car-glass':'car';if(glass)m.userData.win=true;U.uNz.value||=noiseTex();
 const kind=['car',glass?1:0,mask,o.map?1:0,o.normalMap?1:0,o.roughnessMap?1:0].join('');m.uuid=ids[kind]||(ids[kind]=THREE.MathUtils.generateUUID());
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=VP+s.vertexShader.replace('#include <color_vertex>','vC=color;vK=aK;vP=position;vNo=normal;int wi=int(aW.x+.5);int wk=wi>0&&wi<9?(wi-1)%4:-1;').replace('#include <beginnormal_vertex>',`vec3 objectNormal=normal;
if(wk>=0){if(wi<5)objectNormal=rx(objectNormal,uW[wk].x);objectNormal=mat3(uB)*ry(objectNormal,uW[wk].y);}else if(wi==9)objectNormal=rx(rz(rx(objectNormal,-uSw.w),uL.z),uSw.w);else if(wi==10)objectNormal=rx(objectNormal,uWg.x);`).replace('#include <begin_vertex>',`vec3 transformed=position;
if(wk>=0){vec3 q=position-uA[wk];if(wi<5)q=rx(q,uW[wk].x);q=ry(q,uW[wk].y)+uA[wk];q.y+=uW[wk].z;transformed=(uB*vec4(q,1.)).xyz;}else if(wi==9)transformed=uSw.xyz+rx(rz(rx(position-uSw.xyz,-uSw.w),uL.z),uSw.w);else if(wi==10)transformed=vec3(0.,uWg.yz)+rx(position-vec3(0.,uWg.yz),uWg.x);`).replace('#include <fog_vertex>','#include <fog_vertex>\nif(uL.w>.5&&(wi==9&&uL.w<1.5||wi==11))gl_Position=vec4(2.,2.,2.,1.);');
  s.fragmentShader=FP+(glass?glassFrag(s.fragmentShader):bodyFrag(s.fragmentShader,mask,hi))};m.customProgramCacheKey=()=>kind;return m}
const glassFrag=f=>f.replace('#include <color_fragment>','diffuseColor=vec4(vC.rgb*vC.rgb,vC.a);').replace('#include <roughnessmap_fragment>','float roughnessFactor=vK.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;').replace('#include <emissivemap_fragment>','if(floor(vK.z*10.+.5)==1.)totalEmissiveRadiance+=vec3(1.,.004,.010)*uL.x*.9;')
 // red lamp glass stays red: a full mirror of a bright sky made it look white
 .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nif(floor(vK.z*10.+.5)==1.){reflectedLight.indirectSpecular*=.2;reflectedLight.directSpecular*=.5;}')
 // glass is clear when you look straight through it and a mirror at a flat angle
 .replace('#include <opaque_fragment>','{float g=1.-saturate(abs(dot(normal,normalize(vViewPosition))));diffuseColor.a=clamp(diffuseColor.a+(1.-diffuseColor.a)*g*g*g*.8,0.,1.);}\n#include <opaque_fragment>');
const SKY=`float hz=1.;
#ifdef USE_FOG
 if(fogDensity>1e-6){vec3 rw=normalize((vec4(reflect(-geometryViewDir,geometryNormal),0.)*viewMatrix).xyz);vec2 hp=vFogW.xz+rw.xz/max(.12,length(rw.xz))*17.;float n0=texture2D(uNz,hp*.11/64.*4.).g,n1=texture2D(uNz,hp*.42/64.*4.).g;float top=.03+max(0.,n0-.40)*1.15+.10*n1;hz=mix(.20,1.16,smoothstep(top-.035,top+.035,rw.y));hz=mix(hz,.10+.10*n1,smoothstep(-.02,-.30,rw.y));}
#endif
 float eg=hz*mix(.2,1.,smoothstep(.04,.32,nv));float pmx=max(.02,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))),psa=1.-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b))/pmx;vec3 ptn=mix(vec3(1.),diffuseColor.rgb/pmx,.55*gP*smoothstep(.4,.85,psa));/* on strong colours the sky in the lacquer takes on some of the paint's own colour. Greys stay neutral */reflectedLight.indirectSpecular*=eg*ptn;`;
const bodyFrag=(f,mask,hi)=>f.replace('#include <color_fragment>',`gK=floor(vK.z*10.+.5);float tx=step(.5,vK.w);vec3 bc=vC.rgb*vC.rgb;
#ifdef USE_MAP
 vec3 pc=diffuseColor.rgb;diffuseColor.rgb=mix(bc,pc,tx);
#else
 diffuseColor.rgb=bc;
#endif
 gP=vC.a;${mask===1?'gP=max(gP,tx*smoothstep(.04,.14,diffuseColor.r-max(diffuseColor.g,diffuseColor.b)));':mask===2?'gP=max(gP,tx*smoothstep(.015,.045,diffuseColor.g-diffuseColor.r));':''}gS=0.;
 // coloured trim in the pictures (green on one car, red or green edges round the paint) turns grey, so only the chosen paint has colour
 ${mask===1?'diffuseColor.r=mix(diffuseColor.r,min(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)*1.15),tx);':'diffuseColor.g=mix(diffuseColor.g,min(diffuseColor.g,max(diffuseColor.r,diffuseColor.b)),tx);'}
 if(gP>.01){vec3 pt=uPaint;if(uSt>.5){vec3 fn=normalize(cross(dFdx(vP),dFdy(vP)));float ax=abs(vP.x),hy=(vP.y-uBox.x)/(uBox.y-uBox.x),e=fwidth(ax)+.002,up=smoothstep(.12,.3,abs(fn.y)+abs(fn.z)*.75),q;
  if(uSt>3.5)q=1.-smoothstep(.40,.408,hy);else if(uSt>2.5)q=(smoothstep(.27,.275,hy)-smoothstep(.335,.34,hy))*smoothstep(.55,.6,ax);else if(uSt>1.5)q=(1.-smoothstep(.2-e,.2+e,ax))*up;else q=smoothstep(.07-e,.07+e,ax)*(1.-smoothstep(.27-e,.27+e,ax))*up;pt=mix(pt,uSc,q);}
  /* the design lies on the sides seen from the side and on the top seen from above. Its edge is cut into the paint: dark on one side, light on the other */
  if(uDs.x>.5){float tp=smoothstep(.5,.62,abs(vNo.y)),zz=(vP.z+2.7)/5.4;vec2 us=vec2(zz,min(.443,(1.35-vP.y)/2.7)),ut=vec2(zz,.4445+abs(vP.x)/2.7);vec2 sh=vec2(.0006,.0014);float a=mix(texture2D(uDt,us).r,texture2D(uDt,ut).r,tp),b=mix(texture2D(uDt,us-sh).r,texture2D(uDt,ut-sh).r,tp);float fr=1.-smoothstep(.78,.93,abs(vNo.z));gD=a*fr;float cut=(b-a)*fr;pt=mix(pt,uDc,gD);pt*=1.-.55*max(0.,cut);pt+=vec3(.10)*max(0.,-cut)*(1.-uDs.z);}
  diffuseColor.rgb=mix(diffuseColor.rgb,pt,gP);}`)
 .replace('#include <roughnessmap_fragment>',`float roughnessFactor=vK.x;
#ifdef USE_ROUGHNESSMAP
 vec4 rmT=texture2D(roughnessMap,vRoughnessMapUv);roughnessFactor=mix(roughnessFactor,rmT.g,tx);
#endif
 roughnessFactor=mix(roughnessFactor,mix(uFin.x,uDs.w,gD),gP);`)
 .replace('#include <metalnessmap_fragment>',`float metalnessFactor=vK.y;
#ifdef USE_METALNESSMAP
 metalnessFactor=mix(metalnessFactor,rmT.b,tx);
#endif
 metalnessFactor=mix(metalnessFactor,mix(uFin.y,uDs.y,gD),gP);
 if(gK==3.&&uRim.w>.5){float rk=mix(1.,smoothstep(.3,.6,metalnessFactor),tx);diffuseColor.rgb=mix(diffuseColor.rgb,uRim.rgb,rk);roughnessFactor=mix(roughnessFactor,.3,rk);metalnessFactor=mix(metalnessFactor,.75,rk);}
 // crash marks: a few thin dark scuffs low on the side that was hit, and a little dust near the ground. Never a pattern over the whole car
 float dm=uDm.x+uDm.y+uDm.z+uDm.w;if(dm>.01){float hx=uDm.x*smoothstep(.45,.85,vP.x)+uDm.y*smoothstep(.45,.85,-vP.x)+uDm.z*smoothstep(1.1,1.9,vP.z)+uDm.w*smoothstep(1.1,1.9,-vP.z);
  vec2 su=vec2(vP.z*.35+vP.x*.35,vP.y*7.+vP.z*.22),sv=vP.zy*vec2(.9,1.4)+vP.x;float a=texture2D(uNz,su/64.*4.).g,b=texture2D(uNz,sv/64.*2.).g,low=1.-smoothstep(.15,.75,vP.y);
  gS=smoothstep(.66,.71,a+hx*.05)*smoothstep(.56,.38,b)*min(1.,hx)*smoothstep(.95,.6,vP.y)*.7;float du=clamp(min(1.,dm*.5)*(.25+low*.75)*smoothstep(.35,.7,b)*.75,0.,.6);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.25+vec3(.018),gS);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.115,.10),du);roughnessFactor=mix(roughnessFactor,.75,max(gS,du));metalnessFactor*=1.-max(gS*.6,du);gP*=1.-max(gS,du*.8);}`)
 .replace('#include <emissivemap_fragment>',`if(gK==1.)totalEmissiveRadiance+=vec3(1.,.004,.010)*uL.x;else if(gK==4.)totalEmissiveRadiance+=vec3(1.,.004,.010)*uL.x*.34*step(.42,fract(vP.y*34.));else if(gK==2.)totalEmissiveRadiance+=vec3(.92,.95,1.)*uL.y;else if(gK==5.)totalEmissiveRadiance+=uDc*2.2;
 if(gD*uDs.z>.01)totalEmissiveRadiance+=uDc*gD*gP*uDs.z*(1.15+.55*sin(vP.z*2.6-uTm*2.4));
 float nv=saturate(abs(dot(normal,normalize(vViewPosition))));
 // depth of colour: metal flakes look deeper towards the edge, pearl shifts to a neighbouring colour
 if(gP>.01){vec3 dp=diffuseColor.rgb*mix(.62,1.12,nv);dp=mix(dp,mix(dp,dp.brg*1.1+vec3(.05,.04,.08),.75),uFin.w*(1.-nv)*(1.-nv)*1.4);`+(hi?'':'dp=max(vec3(0.),mix(vec3(dot(dp,vec3(.3,.59,.11))),dp,1.18))*.8;')+`diffuseColor.rgb=mix(diffuseColor.rgb,dp,gP);}`)
 .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(hi?`if(uDs.x>.5&&gP>.5){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float hx=dFdx(gD),hy=dFdy(gD),dt=dot(sx,R1);normal=normalize(abs(dt)*normal+sign(dt)*(hx*R1+hy*R2)*.0035);}`:''))
 .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n'+(hi?'material.clearcoat*=gP*uFin.z;':''))
 .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+(hi?`{${SKY}
#ifdef USE_CLEARCOAT
 clearcoatSpecularIndirect*=eg*ptn;
#endif
}`:`{/* seen almost edge-on a panel would mirror the bare sky, although the body next to it is in the way: that made white dashes along the panel gaps */${SKY}float ck=gP*uFin.z;if(ck>.02){float fr=1.-nv;fr*=fr;fr=.045+.7*fr*fr;
#ifdef USE_ENVMAP
 vec3 cr=getIBLRadiance(geometryViewDir,geometryNormal,.06);
#else
 vec3 cr=vec3(0.);
#endif
 cr/=1.+dot(cr,vec3(.33))*.7;/* a bright sky must not wash the paint out to pink */reflectedLight.indirectSpecular/=1.+dot(reflectedLight.indirectSpecular,vec3(.33))*1.2*gP;reflectedLight.directDiffuse*=1.-fr*ck;reflectedLight.indirectDiffuse*=1.-fr*ck;reflectedLight.indirectSpecular*=1.-fr*ck;reflectedLight.indirectSpecular+=cr*ptn*fr*eg*ck;
#if NUM_DIR_LIGHTS>0
 float hs=saturate(dot(geometryNormal,normalize(directionalLights[0].direction+geometryViewDir)));hs*=hs;hs*=hs;hs*=hs;hs*=hs;float h2=hs*hs;h2*=h2;h2*=h2;h2*=h2;h2*=h2;reflectedLight.directSpecular+=directionalLights[0].color*(h2*1.6+hs*hs*.035)*ck;
#endif
}}`));
// glow around the lamps: four soft points in one draw, seen only from the side they shine to
export function lampGlow(tex,pts){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));const u={map:{value:tex},uO:{value:new THREE.Vector2()},uH:{value:400}};const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,vertexShader:`uniform vec2 uO;uniform float uH;varying vec4 c;void main(){bool t=position.z<0.;vec4 p=modelViewMatrix*vec4(position,1.);vec3 d=normalize(mat3(modelViewMatrix)*vec3(0.,0.,t?-1.:1.));float k=smoothstep(.05,.6,dot(d,normalize(-p.xyz)));p.xyz-=normalize(p.xyz)*.12;gl_Position=projectionMatrix*p;float s=t?.8:1.05;gl_PointSize=min(256.,s*projectionMatrix[1][1]*uH*.5/max(.1,gl_Position.w));c=vec4(t?vec3(1.,.02,.05):vec3(1.,.95,.86),k*(t?uO.x:uO.y));if(c.a<.01)gl_Position=vec4(2.,2.,2.,1.);}`,fragmentShader:'uniform sampler2D map;varying vec4 c;void main(){float a=texture2D(map,gl_PointCoord).a;gl_FragColor=vec4(c.rgb*a*a*c.a,1.);}'});const o=new THREE.Points(g,m);o.renderOrder=4;const z=new THREE.Vector2();o.onBeforeRender=r=>{u.uH.value=r.getDrawingBufferSize(z).y};o.userData.u=u;return o}
// height and side of a lamp are known; how far out it sits is read off the body
export function onSurface(parts,x,y,s){let b=0;for(const{geo}of parts){const A=geo.attributes.position,W=geo.attributes.aW;for(let i=0;i<A.count;i++)if(!W.getX(i)&&Math.abs(Math.abs(A.getX(i))-x)<.09&&Math.abs(A.getY(i)-y)<.07)b=Math.max(b,A.getZ(i)*s)}return s*(b+.02)}

// ---- the driver's place in first person ----
// where the driver's eye sits (car metres) and how big the cockpit of render/cockpit.js is in this car
const CAB={brannock:[.95,[.37,1.02,-.58]],strada:[1,[.42,1.06,-.36]],rf180:[0.9,[0.335,0.93,-0.1]],kestrel:[.9,[.33,.92,.24]],vortex:[.86,[.35,.84,.1]],norden:[.95,[.37,1.1,-.2]],arden:[.98,[.37,1.02,-.32]],marlow:[.92,[.37,1.0,-.78]],corvane:[.9,[.36,.93,-.12]],ravento:[0.9,[0.335,0.91,0.06]],seraph:[0.9,[0.335,0.99,-0.08]],monarch:[0.9,[0.335,0.92,-0.02]],kaido:[0.9,[0.335,1.04,-0.45]],castellan:[0.9,[0.335,1.02,-0.45]],falkner:[0.9,[0.335,1.03,-0.38]]};like(CAB);
// true for a piece of the car's own model that would stick through the steering wheel or the dials: it is left out in first person
function pokes(id,t){const c=CAB[id];if(!c)return false;const[k,e]=c,q=t.map(p=>p.map((v,i)=>(v-e[i])/k));for(let i=0;i<3;i++){const v=q.map(p=>p[i]),lo=[-.27,-.5,.2][i],hi=[.27,-.115,.8][i];if(Math.max(...v)<lo||Math.min(...v)>hi)return false}for(let a=0;a<=8;a++)for(let b=0;a+b<=8;b++){const u=a/8,w=b/8,f=i=>q[0][i]*(1-u-w)+q[1][i]*u+q[2][i]*w;if(Math.abs(f(0))<.27&&f(1)<-.115&&f(1)>-.5&&f(2)>.2&&f(2)<.8)return true}return false}
// cars that keep the cabin of their own model: how far the top of the wheel leans to the front
const OWN={hyper:.36,apex:.21,buggy:.41};
export const cabin=async(S,B)=>{const c=CAB[S.id];if(c)return()=>cockpit(S,c[1],c[0]);if(OWN[S.model]&&B.sw)return()=>ownCabin();
 // the 1969 muscle car has a fine cabin of its own (tools/make-cabins.mjs)
 if(S.model==='ironvale')try{const src=await model('in_iv');src.updateMatrixWorld(true);return()=>{const g=new THREE.Group(),T=.39,c=[.428,.782,.124+B.zs];let r;const mats={};src.traverse(o=>{if(!o.isMesh)return;const geo=o.geometry.clone().applyMatrix4(o.matrixWorld),q=mats[o.material.name]||(mats[o.material.name]=matte({map:o.material.map,color:0xffffff,roughness:.72,metalness:0,side:THREE.DoubleSide}));geo.translate(0,0,B.zs);const m=new THREE.Mesh(geo,q);if(/^wheel/.test(o.name)){geo.translate(-c[0],-c[1],-c[2]).applyMatrix4(new M4().makeRotationX(-T));const t=new THREE.Group();r=new THREE.Group();t.position.set(...c);t.rotation.x=T;r.add(m);t.add(r);g.add(t)}else g.add(m)});return ownCabin(g,r)}}catch{}
 return null}
