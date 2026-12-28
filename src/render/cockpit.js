// The driver's place in first person: dashboard, live instruments, steering wheel and the driver's own hands. Everything is built here, no model is loaded.
// All numbers are metres seen from the driver's eye: x to the left, y up, z ahead. ex: how far the eye sits left of the middle of the car
import * as THREE from 'three';import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';import {LITE} from '../core/quality.js';import {S} from '../game/store.js';
const V3=THREE.Vector3,M4=THREE.Matrix4,PI=Math.PI,cos=Math.cos,sin=Math.sin,min=Math.min,max=Math.max;
// ---- the turn of the wheel ----
// small steering shows fully, a full lock stops a little before a quarter turn, as in a racing car, so the hands never have to let go
export const wheelTurn=s=>1.35*Math.tanh(s*4.6/1.35);
export class Turn{constructor(){this.a=this.v=0;this.t=0}
 // a soft spring: the hands follow the steering without steps or shaking, at any frame rate
 to(s,now=performance.now()){const want=wheelTurn(s);let dt=(now-this.t)/1000;this.t=now;if(!(dt<.25)){this.a=want;this.v=0;return want}while(dt>0){const h=min(dt,.008);dt-=h;this.v+=((want-this.a)*520-this.v*44)*h;this.a+=this.v*h}return this.a}}
// ---- building with corner colours ----
const C=new THREE.Color(),lin=h=>{C.set(h);return[C.r,C.g,C.b]};
class Pile{constructor(){this.g={}}
 // kind: soft (leather and cloth), hard (metal, gloss), trim (the colour of the car), glow (lit by itself)
 add(kind,geo,col=0xffffff,m,shade){const a=this.g[kind]||(this.g[kind]={P:[],N:[],C:[],U:[],I:[]}),G=m?geo.applyMatrix4(m):geo,p=G.attributes.position,n=G.attributes.normal,u=G.attributes.uv,c=lin(col),o=a.P.length/3;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=shade?shade(x,y,z):1;a.P.push(x,y,z);a.N.push(n.getX(i),n.getY(i),n.getZ(i));a.C.push(c[0]*k,c[1]*k,c[2]*k);/* grain runs evenly over every part */const ny=Math.abs(n.getY(i));a.U.push(x*20,(ny>.6?z:y)*20)}if(G.index)for(let i=0;i<G.index.count;i++)a.I.push(G.index.getX(i)+o);else for(let i=0;i<p.count;i++)a.I.push(i+o);geo.dispose();return this}
 done(){const o={};for(const k in this.g){const a=this.g[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(a.N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(a.C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(a.U,2));g.setIndex(a.I);o[k]=g}return o}}
const at=(x,y,z,rx=0,ry=0,rz=0)=>new M4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(1,1,1));
const box=(w,h,d,r=.004,s=2)=>new RoundedBoxGeometry(w,h,d,s,min(r,w/2-1e-4,h/2-1e-4,d/2-1e-4));
const cyl=(r,h,n=20,r2=r)=>new THREE.CylinderGeometry(r2,r,h,n).rotateX(PI/2);
// a tube along a list of points, thickness by place
function tube(pts,rad,n=8,closed=false,caps=true){const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p)),closed),k=pts.length*3,F=c.computeFrenetFrames(k,closed),P=[],N=[],I=[],q=new V3(),v=new V3();for(let i=0;i<=k;i++){c.getPoint(i/k,q);const r=typeof rad==='function'?rad(i/k):rad;for(let j=0;j<=n;j++){const a=j/n*2*PI;v.copy(F.normals[i]).multiplyScalar(cos(a)).addScaledVector(F.binormals[i],sin(a));P.push(q.x+v.x*r,q.y+v.y*r,q.z+v.z*r);N.push(v.x,v.y,v.z)}}const w=n+1;for(let i=0;i<k;i++)for(let j=0;j<n;j++){const a=i*w+j,b=a+w;I.push(a,a+1,b,b,a+1,b+1)}
 if(caps&&!closed)for(const e of[0,k]){const r=typeof rad==='function'?rad(e/k):rad,T=F.tangents[e],s=e?1:-1;c.getPoint(e/k,q);let o=P.length/3;const R=3;for(let h=0;h<=R;h++){const b=h/R*PI/2;for(let j=0;j<=n;j++){const a=j/n*2*PI;v.copy(F.normals[e]).multiplyScalar(cos(a)*cos(b)).addScaledVector(F.binormals[e],sin(a)*cos(b)).addScaledVector(T,s*sin(b));P.push(q.x+v.x*r,q.y+v.y*r,q.z+v.z*r);N.push(v.x,v.y,v.z)}}for(let h=0;h<R;h++)for(let j=0;j<n;j++){const a=o+h*w+j,b=a+w;e?I.push(a,a+1,b,b,a+1,b+1):I.push(a,b,a+1,b,b+1,a+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g}
const plate=(shape,d,bev=.0015)=>new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:10}).translate(0,0,-d/2);
// ---- materials, shared by all cars ----
let MT;
function grain(){const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;const H=new Float32Array(n*n).fill(1);/* small leather cells */const P=Array.from({length:260},()=>[R()*n,R()*n]);for(let y=0;y<n;y++)for(let i=0;i<n;i++){let a=99,b=99;for(const p of P){let u=Math.abs(p[0]-i),v=Math.abs(p[1]-y);u=min(u,n-u);v=min(v,n-v);const q=u*u+v*v;if(q<a){b=a;a=q}else if(q<b)b=q}H[y*n+i]=min(1,(Math.sqrt(b)-Math.sqrt(a))/2.2)}for(let i=0;i<n*n;i++){const v=214+H[i]*32+R()*9;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.anisotropy=4;return t}
const mats=()=>{if(MT)return MT;const lit=(o,r,m,e)=>LITE?Object.assign(new THREE.MeshLambertMaterial({...o,side:THREE.DoubleSide}),{userData:{amb:e}}):new THREE.MeshStandardMaterial({...o,side:THREE.DoubleSide,roughness:r,metalness:m,envMapIntensity:e});return MT={soft:lit({vertexColors:true,map:grain()},.74,0,1.5),hard:lit({vertexColors:true},.3,.55,1.5),glow:new THREE.MeshBasicMaterial({vertexColors:true}),trim:()=>lit({vertexColors:true},.28,.25,1.4)}};
// ---- colours ----
const INK=0x3b3a47,INK2=0x2b2a35,LINE=0x3a3844,SILVER=0x8f919e,DARK=0x5a5b69,RED=0xff2a3c,VIO=0x7b3cff,WHITE=0xf1eef4;
const STY={
 // race: flat-bottomed wheel and one wide screen
 gt:{dash:INK,low:INK2,seam:0xb3202e,rim:0x3d3c48,grip:0x2c2b34,flat:1},
 // seventies and before: thin round wheel, metal spokes, round dials
 old:{dash:0x37322f,low:0x4d3a31,seam:0xa8683c,rim:0x6e4a34,grip:0x6e4a34,classic:1},
 // rally: round suede wheel, switches in reach
 rally:{dash:INK2,low:INK2,seam:0xb3202e,rim:0x45424d,grip:0x45424d,rally:1}};
const OLD=new Set(['marlow','falkner','brannock','duchess','grim']),RALLY=new Set(['norden','viper']);
export const styleOf=id=>OLD.has(id)?'old':RALLY.has(id)?'rally':'gt';
// ---- steering wheel ---- around its own middle, its face looks to -z
const RIM={gt:[.172,.0155],rally:[.176,.0155],old:[.186,.0112]};
function rimAt(sty,a){const r=RIM[sty][0];let x=cos(a)*r,y=sin(a)*r;if(sty==='gt'){const f=-.128;if(y<f)y=f-(f-y)*.12;/* the corners at the bottom are a little fuller */if(sin(a)<-.45&&sin(a)>-.9)x*=1.03}return[x,y,0]}
const EM=()=>{const s=new THREE.Shape();s.moveTo(-.013,.0085);s.lineTo(0,-.0095);s.lineTo(.013,.0085);s.lineTo(.0065,.0085);s.lineTo(0,-.001);s.lineTo(-.0065,.0085);s.closePath();return s};
function wheel(p,sty){const s=STY[sty],[R,T]=RIM[sty],N=36,pts=[...Array(N)].map((_,i)=>rimAt(sty,i/N*2*PI));
 const g=tube(pts,t=>{const a=t*2*PI,side=Math.abs(cos(a));return sty==='old'?T:T*(1+.13*max(0,side-.8)*5*(sin(a)>-.3?1:0))},12,true);p.add('soft',g,s.rim,null,(x,y)=>sty!=='old'&&Math.abs(y)<.075?.82:1);
 if(sty!=='old'){/* the red mark that shows where straight ahead is */{const m=[...Array(5)].map((_,i)=>rimAt(sty,PI/2+(i-2)*.032));p.add('glow',tube(m,T*1.045,12,false,false),0xb3121f)}
  /* a row of stitches on the inside of the rim */const st=[];for(let i=0;i<104;i++){const a=i/104*2*PI;if(Math.abs(a-PI/2)<.09)continue;const q=rimAt(sty,a),k=1-T*.93/Math.hypot(q[0],q[1]);p.add('soft',box(.0055,.0016,.0016,.0005,1),0xd02a38,at(q[0]*k,q[1]*k,-T*.38,0,0,a+PI/2+.35))}}
 if(sty==='old'){for(const a of[PI,0,-PI/2]){const h=new THREE.Shape(),w0=.017,w1=.0125,L=R-.004;h.moveTo(.03,-w0);h.lineTo(L,-w1);h.lineTo(L,w1);h.lineTo(.03,w0);h.closePath();for(const[x,r]of[[.068,.0085],[.098,.0075],[.126,.0065]]){const o=new THREE.Path();o.absarc(x,0,r,0,2*PI,true);h.holes.push(o)}p.add('hard',plate(h,.0025,.0012),0xd8d9e0,at(0,0,.012,0,0,a))}
  p.add('hard',cyl(.036,.012,32),0xd8d9e0,at(0,0,.006));p.add('soft',cyl(.030,.018,32),0x17161a,at(0,0,.000));p.add('glow',plate(EM(),.001,0),0xd5202f,at(0,-.001,-.0098));/* rivets that hold the wood */for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;p.add('hard',cyl(.0028,.003,8),0xe4e4ea,at(cos(a)*R,sin(a)*R,-T*.95))}return}
 // spokes: brushed metal with a dark inlay, two to the sides and a pair to the bottom
 for(const k of[-1,1]){const h=new THREE.Shape();h.moveTo(k*.034,.026);h.quadraticCurveTo(k*.09,.030,k*(R-.004),.034);h.lineTo(k*(R-.004),-.002);h.quadraticCurveTo(k*.10,-.018,k*.034,-.030);h.closePath();p.add('hard',plate(h,.007),DARK,at(0,0,.004));
  const q=new THREE.Shape();q.moveTo(k*.05,.017);q.quadraticCurveTo(k*.09,.021,k*.140,.024);q.lineTo(k*.140,.006);q.quadraticCurveTo(k*.09,-.006,k*.05,-.014);q.closePath();p.add('soft',plate(q,.004,.001),0x141319,at(0,0,-.0015));
  // buttons
  for(const[x,y,c]of[[.066,.006,0x54535f],[.086,.010,0x54535f],[.106,.0135,k<0?RED:VIO]])p.add(c===0x54535f?'hard':'glow',cyl(.0058,.004,14),c,at(k*x,y,-.0055));
  if(sty==='gt'){const b=new THREE.Shape();b.moveTo(k*.016,-.026);b.lineTo(k*.034,-.026);b.lineTo(k*.046,-.128);b.lineTo(k*.028,-.128);b.closePath();p.add('hard',plate(b,.006),DARK,at(0,0,.006));}
  // shift paddles behind the rim
  const f=new THREE.Shape();f.moveTo(k*.07,.022);f.quadraticCurveTo(k*.11,.062,k*.138,.074);f.quadraticCurveTo(k*.152,.04,k*.142,-.004);f.lineTo(k*.07,-.006);f.closePath();p.add('hard',plate(f,.003),sty==='gt'?0x7e1220:0x55565f,at(0,0,.032))}
 if(sty==='rally'){const b=new THREE.Shape();b.moveTo(-.017,-.026);b.lineTo(.017,-.026);b.lineTo(.013,-.172);b.lineTo(-.013,-.172);b.closePath();p.add('hard',plate(b,.006),DARK,at(0,0,.006))}
 // the middle
 {const h=new THREE.Shape(),w=.046,t=.036,b=-.040;h.moveTo(-w+.012,t);h.lineTo(w-.012,t);h.quadraticCurveTo(w,t,w,t-.012);h.lineTo(w*.80,b+.012);h.quadraticCurveTo(w*.70,b,w*.70-.012,b);h.lineTo(-w*.70+.012,b);h.quadraticCurveTo(-w*.70,b,-w*.80,b+.012);h.lineTo(-w,t-.012);h.quadraticCurveTo(-w,t,-w+.012,t);p.add('soft',plate(h,.016,.004),0x33323d,at(0,0,-.004),(x,y)=>.95+y*5);p.add('hard',cyl(.0195,.004,28),0x9b9da9,at(0,.002,-.0158));p.add('soft',cyl(.0172,.005,28),0x111015,at(0,.002,-.0162));p.add('glow',plate(EM(),.001,0),0xf02436,at(0,.0025,-.0192));p.add('soft',cyl(.030,.07,18),0x111015,at(0,0,.05))}}
// ---- a gloved hand around the rim ---- side k: 1 left, -1 right. (ox,oy) is the rim there
function hand(p,k,ox,oy,T,palm,back){const f=(x,y,z)=>[ox+k*x,oy+y,z];/* four fingers: from the knuckles over the far side of the rim, tips come round to the inside */const g=T+.0085;
 for(let i=0;i<4;i++){const y=.030-i*.0195,r=[.0086,.0091,.0090,.0078][i],L=[.96,1.06,1.02,.84][i],P=[];for(let j=0;j<=6;j++){const a=-.95+j/6*3.2*L;/* 0 is outside, half a turn is inside */P.push(f(cos(a)*g*(j<2?1.12:1),y+(j-2)*-.0006,sin(a)*g))}p.add('soft',tube(P,t=>r*(1.05-.16*t),8),palm,null,(x,Y,z)=>z>0?.7:1);/* a seam on each knuckle */p.add('soft',box(.012,.010,.006,.003),back,at(ox+k*(g+.0035),oy+y,-g*.62,0,k*.9,0))}
 // back of the hand and the palm: a soft wedge outside the rim, on the driver's side
 const B=new THREE.SphereGeometry(1,18,14);p.add('soft',B,palm,at(ox+k*(T+.017),oy-.002,-T-.010,0,k*.62,k*-.10).multiply(new M4().makeScale(.030,.047,.0175)),(x,y,z)=>.92+(y-oy)*2);
 p.add('soft',box(.024,.040,.004,.0018),back,at(ox+k*(T+.0195),oy+.002,-T-.0262,0,k*.62,k*-.10));
 // thumb: along the front of the rim, pointing up
 p.add('soft',tube([f(.020,-.028,-T-.010),f(.006,-.010,-T-.0125),f(-.0065,.012,-T-.009),f(-.0125,.034,-T-.004)],t=>.0112-.0028*t,9),palm);
 // wrist and cuff
 const w=wrist(k,ox,oy,T);p.add('soft',tube([f(.030,-.018,-T-.014),[w.x,w.y,w.z]],t=>.0245+.001*t,12),palm);
 p.add('trim',new THREE.TorusGeometry(.0262,.0042,8,20),0xffffff,new M4().compose(w,new THREE.Quaternion().setFromUnitVectors(new V3(0,0,1),new V3(...f(.030,-.018,-T-.014)).sub(w).normalize()),new V3(1,1,1)))}
const wrist=(k,ox,oy,T)=>new V3(ox+k*.052,oy-.052,-T-.034);
// ---- the dashboard ----
function dash(p,sty,ex){const s=STY[sty],W=.74,c=-ex;/* the shape from the window down, [height, distance, colour, kind] */
 const Q=[[-.185,1.32,s.dash,.5],[-.176,1.08,s.dash,.85],[-.176,.93,s.dash,1],[-.181,.845,s.dash,1.05],[-.190,.812,s.dash,1.1],[-.204,.800,s.dash,.9],[-.216,.808,s.dash,.55],[-.222,.830,s.dash,.4],[-.232,.836,s.low,.5],[-.342,.822,s.low,.9],[-.352,.806,s.low,1.1],[-.372,.782,s.low,1.15],[-.400,.776,s.low,1],[-.440,.790,s.low,.7],[-.62,.86,s.low,.25]],n=28,P=[],I=[],K=[],cr=lin(0xffffff);
 const bow=x=>{const u=(x-c)/W;return[-.018*u*u,-.10*Math.abs(u)**3.4]};
 for(let i=0;i<=n;i++){const x=c+W*(i/n*2-1),[dy,dz]=bow(x);for(const q of Q)P.push(x,q[0]+dy,q[1]+dz)}const m=Q.length;for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;I.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 // top and bottom have colours of their own
 {const top=[],low=[];for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;(j<8?top:low).push(a,a+1,b,b,a+1,b+1)}const sh=(x,y)=>{return 1};for(const[L,col]of[[top,s.dash],[low,s.low]]){const h=g.clone();h.setIndex(L);const q=h.attributes.position;let z=0;p.add('soft',h,col,null,()=>Q[z++%m][3])}}
 const band=(x0,x1,y0,y1,out,kind,col,r=.004)=>{/* a strip that follows the bend of the dashboard */const N=max(2,Math.round((x1-x0)/.05)),A=[],J=[];const prof=[[y1,0],[y1-r,-out],[y0+r,-out],[y0,0]];for(let i=0;i<=N;i++){const x=x0+(x1-x0)*i/N,[dy,dz]=bow(x);for(const[y,o]of prof){A.push(x,y+dy,.830+dz-(y+.232)*.02+o)}}for(let i=0;i<N;i++)for(let j=0;j<3;j++){const a=i*4+j,b=a+4;J.push(a,a+1,b,b,a+1,b+1)}const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(A,3));h.setIndex(J);const f=h.toNonIndexed();f.computeVertexNormals();p.add(kind,f,col,null,(x,y,z)=>{const u=(y-bow(x)[0]-y0)/(y1-y0);return kind==='trim'?.55+.75*u*u:1})};
 const L=c+W,Rr=c-W,mid=c-.02;
 // panel in the colour of the car in front of the passenger, and a small one beside the door
 band(Rr+.05,mid-.17,-.335,-.250,.006,'trim',0xffffff);band(.235,L-.05,-.335,-.250,.006,'trim',0xffffff);
 if(sty!=='old')for(const[a,b]of[[Rr+.05,mid-.17],[.235,L-.05]])band(a,b,-.3185,-.3150,.0085,'hard',0xc4c6d2,.001);
 // a thin line of light under the lip
 if(sty!=='old')band(Rr+.02,L-.02,-.2335,-.2290,.004,'glow',0xc01c30,.001);else band(Rr+.02,L-.02,-.345,-.341,.008,'hard',SILVER,.001);
 // seam along the edge
 for(let i=0;i<110;i++){const x=c+W*(i/109*2-1)*.985,[dy,dz]=bow(x);p.add('soft',box(.0075,.0014,.0014,.0004,1),s.seam,at(x,-.1805+dy,.846+dz,0,0,0))}
 // round air vents
 const vent=(x,y)=>{const[dy,dz]=bow(x),M=at(x,y+dy,.822+dz);p.add('hard',new THREE.TorusGeometry(.030,.0048,10,30),sty==='old'?0xd8d9e0:0x8a8c99,M);p.add('soft',cyl(.028,.012,24),0x08080b,at(x,y+dy,.832+dz));for(let i=0;i<9;i++){const a=i/9*2*PI;p.add('soft',box(.0205,.0032,.007,.0008,1),0x3b3a45,M.clone().multiply(at(cos(a)*.0155,sin(a)*.0155,.002,0,0,a)).multiply(at(0,0,0,.7,0,0)))}p.add('hard',cyl(.0062,.012,14),sty==='old'?0xd8d9e0:0xa31a28,at(x,y+dy,.818+dz))};
 vent(.292,-.292);vent(L-.09,-.292);vent(mid+.115,-.385);vent(mid-.115,-.385);vent(Rr+.10,-.292);
 // the hood over the instruments
 {const w=.163,h=[];for(let i=0;i<=12;i++){const a=PI*i/12;h.push([cos(a)*w,-.232+sin(a)**.55*.052,0])}const P=[],J=[];const Z=[.688,.694,.726,.86],k=[1.0,1.045,1.075,1.08];for(const[zi,z]of Z.entries())for(const q of h)P.push(q[0]*k[zi],-.232+(q[1]+.232)*k[zi]+(zi===0?-.004:0),z+Math.abs(q[0])*.05);const ww=h.length;for(let a=0;a<Z.length-1;a++)for(let i=0;i<ww-1;i++){const x=a*ww+i,y=x+ww;J.push(x,x+1,y,y,x+1,y+1)}const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g2.setIndex(J);g2.computeVertexNormals();p.add('soft',g2,s.dash,null,()=>1.1);}
 // frame of the instruments
 p.add('soft',box(.318,.142,.03,.012,3),0x0b0b0f,at(0,-.268,.762,.24));
 // the screen in the middle, turned to the driver
 p.add('soft',box(.212,.122,.016,.009,3),0x0b0b0f,at(mid,-.268,.768,.18,.24));p.add('hard',box(.216,.126,.008,.010,3),0x6d6f7b,at(mid,-.268,.774,.18,.24));
 // turning knobs and switches under it
 for(let i=0;i<3;i++){const x=mid+(i-1)*.058;p.add('hard',cyl(.0165,.016,24,.0185),SILVER,at(x,-.436,.772,.1));p.add('soft',cyl(.0125,.020,20),0x15141a,at(x,-.4365,.7695,.1));p.add('glow',box(.0018,.008,.002,.0005,1),RED,at(x,-.429,.7585,.1))}
 if(sty==='rally')for(let i=0;i<5;i++){const x=.205-i*0+.0,y=-.36;p.add('hard',cyl(.003,.022,8),SILVER,at(.24+i*.024,-.372,.770,-.5));p.add('glow',cyl(.0028,.003,8),i===1?RED:0x5b5a66,at(.24+i*.024,-.352,.772))}
 // column behind the wheel
 p.add('soft',box(.085,.075,.26,.02,3),INK2,at(0,-.405,.70,-.12));
 for(const k of[-1,1])p.add('soft',tube([[k*.03,-.318,.66],[k*.10,-.302,.655],[k*.155,-.292,.645]],t=>.0062+.002*t,8),0x2c2b34);
 // sills of the doors with a panel in the colour of the car
 for(const k of[-1,1]){const x=c+k*(W+.015);p.add('soft',box(.10,.05,1.35,.02,3),s.dash,at(x,-.268,.16));p.add('soft',box(.05,.34,1.35,.015,2),s.low,at(x+k*.02,-.44,.16),(X,Y)=>max(.3,1+(Y+.30)*3));p.add('trim',box(.012,.055,.62,.005,2),0xffffff,at(x-k*.012,-.345,.34))}}
// ---- live instruments ----
const F=(n,w=700)=>`italic ${w} ${n}px "Barlow Semi Condensed",sans-serif`;
class Dials{constructor(sty,s){this.old=sty==='old';this.s=s;const c=this.c=document.createElement('canvas');c.width=512;c.height=384;this.x=c.getContext('2d');this.t=new THREE.CanvasTexture(c);this.t.colorSpace=THREE.SRGBColorSpace;this.t.generateMipmaps=false;this.t.minFilter=THREE.LinearFilter;this.t.anisotropy=4;this.last=0;this.key='';this.r=0;this.gx=this.gz=0;this.mat=new THREE.MeshBasicMaterial({map:this.t});this.draw(0,0,'1',0,0,0,0)}
 // two pictures in one: rows 0-223 for the driver, below that the screen in the middle
 face(w,h,v0,v1,u1=1){const g=new THREE.PlaneGeometry(w,h).rotateY(PI),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*u1,1-(v0+(1-u.getY(i))*(v1-v0)));return g}
 step(c,now){const wait=LITE?110:60;if(now-this.last<wait&&now>=this.last)return;const dt=min(.3,max(0,(now-this.last)/1000));this.last=now;const r=min(1,(c.rpm||0)/this.s.red),f=c.fwd||[0,0,1],v=c.v||[0,0,0],k=1-Math.exp(-dt*9);if(this.pv&&dt>0){const ax=(v[0]-this.pv[0])/dt,az=(v[2]-this.pv[2])/dt;this.gz+=(min(20,max(-20,ax*f[0]+az*f[2]))/9.81-this.gz)*k;this.gx+=(min(25,max(-25,ax*f[2]-az*f[0]))/9.81-this.gx)*k}this.pv=[v[0],v[1],v[2]];
  const sp=Math.round(Math.abs(c.vf||0)*(S.set.units==='mph'?2.237:3.6)),g=c.gear<0?'R':String(c.gear||1),key=[sp,g,Math.round(r*80),Math.round((c.nitro||0)*50),Math.round(this.gx*20),Math.round(this.gz*20),c.na>.1].join();if(key===this.key)return;this.key=key;this.draw(r,sp,g,c.nitro||0,this.gx,this.gz,c.na||0);this.t.needsUpdate=true}
 draw(r,sp,g,n,gx,gz,na){const x=this.x;x.fillStyle='#07070f';x.fillRect(0,0,512,384);this.old?this.dials(x,r,sp,g):this.wide(x,r,sp,g,n);this.mid(x,gx,gz,n,na)}
 wide(x,r,sp,g,n){const B=x.createLinearGradient(20,0,492,0);B.addColorStop(0,'#7b3cff');B.addColorStop(.7,'#ff2a4c');B.addColorStop(1,'#ff2a3c');
  // lights that say: change gear now
  const on=Math.floor(max(0,r-.62)/.36*10);for(let i=0;i<10;i++){x.beginPath();x.arc(256+(i-4.5)*30,20,8,0,7);x.fillStyle=i<on?(r>.965?'#fff':i<4?'#9d6bff':i<7?'#ff4f8a':'#ff2436'):'#1c1b2b';x.fill()}
  // revs as leaning bars
  for(let i=0;i<40;i++){const u=i/39,X=26+i*11.6,h=26+u*24;x.fillStyle=u<=r?B:'#1a1930';x.beginPath();x.moveTo(X+6,92-h);x.lineTo(X+14,92-h);x.lineTo(X+8,92);x.lineTo(X,92);x.fill()}
  x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=r>.965?'#ff2a3c':'#fff';x.font=F(122,700);x.fillText(g,256,206);
  x.fillStyle='#fff';x.font=F(74,700);x.textAlign='right';x.fillText(sp,176,176);x.font=F(26,600);x.fillStyle='#a7a4c4';x.fillText(S.set.units==='mph'?'MPH':'KM/H',176,206);
  x.textAlign='left';x.font=F(26,600);x.fillText('NITRO',336,146);x.fillStyle='#1a1930';x.fillRect(336,160,148,18);const V=x.createLinearGradient(336,0,484,0);V.addColorStop(0,'#7b3cff');V.addColorStop(1,'#ff2a4c');x.fillStyle=V;x.fillRect(336,160,148*n,18);x.fillStyle='#fff';x.font=F(26,700);x.fillText(Math.round(n*100)+'%',336,206)}
 dials(x,r,sp,g){const top=S.set.units==='mph'?200:320,D=(X,R,v,N,lab,red,name)=>{const a0=PI*.78,a1=PI*2.22,A=u=>a0+(a1-a0)*u;const q=x.createRadialGradient(X,112,10,X,112,R);q.addColorStop(0,'#15131a');q.addColorStop(1,'#0a090d');x.fillStyle=q;x.beginPath();x.arc(X,112,R,0,7);x.fill();x.lineWidth=5;x.strokeStyle='#c9cad3';x.stroke();if(red){x.strokeStyle='#e0202f';x.lineWidth=7;x.beginPath();x.arc(X,112,R-13,A(.88),A(1));x.stroke()}x.strokeStyle='#efe8da';x.fillStyle='#efe8da';x.textAlign='center';x.textBaseline='middle';x.font=F(21,600);for(let i=0;i<=N*2;i++){const a=A(i/N/2),b=i%2;x.lineWidth=b?2:4;x.beginPath();x.moveTo(X+cos(a)*(R-9),112+sin(a)*(R-9));x.lineTo(X+cos(a)*(R-(b?16:21)),112+sin(a)*(R-(b?16:21)));x.stroke();if(!b)x.fillText(lab(i/2),X+cos(a)*(R-37),112+sin(a)*(R-37))}x.font=F(19,600);x.fillStyle='#b9b2a4';x.fillText(name,X,112+R*.42);const a=A(min(1.02,v));x.strokeStyle='#ff2a3c';x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(X-cos(a)*16,112-sin(a)*16);x.lineTo(X+cos(a)*(R-24),112+sin(a)*(R-24));x.stroke();x.lineCap='butt';x.fillStyle='#c9cad3';x.beginPath();x.arc(X,112,9,0,7);x.fill()};
  const k=Math.ceil(this.s.red/1000)+1;D(132,102,sp/top,S.set.units==='mph'?10:8,i=>i*(S.set.units==='mph'?20:40),false,S.set.units==='mph'?'MPH':'KM/H');D(380,102,r*this.s.red/1000/k,k,i=>i,true,'RPM x1000');x.fillStyle='#fff';x.font=F(46,700);x.fillText(g,256,186)}
 // forces on the car, the way racing drivers watch their tyres, and the nitro tank
 mid(x,gx,gz,n,na){const X=78,Y=304,R=60;x.save();x.beginPath();x.rect(0,224,302,160);x.clip();x.strokeStyle='#45416e';x.lineWidth=2.5;for(const k of[1,.5]){x.beginPath();x.arc(X,Y,R*k,0,7);x.stroke()}x.beginPath();x.moveTo(X-R,Y);x.lineTo(X+R,Y);x.moveTo(X,Y-R);x.lineTo(X,Y+R);x.stroke();const m=Math.hypot(gx,gz),q=min(1,m/2)/(m||1);x.fillStyle='#ff2a3c';x.beginPath();x.arc(X+gx*q*R,Y+gz*q*R,11,0,7);x.fill();x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle='#b9b6d6';x.font=F(24,600);x.fillText('G-FORCE',158,264);x.fillStyle='#fff';x.font=F(52,700);x.fillText(m.toFixed(1),158,310);x.fillStyle=na>.1?'#ff2a4c':'#b9b6d6';x.font=F(24,600);x.fillText('NITRO',158,342);for(let i=0;i<8;i++){x.fillStyle=i<Math.round(n*8)?(i<4?'#7b3cff':'#ff2a4c'):'#24223d';x.fillRect(158+i*16,351,12,15)}x.restore()}}
// ---- put together ----
const built={};const geos=(k,f)=>built[k]||(built[k]=(()=>{const p=new Pile();f(p);return p.done()})());
const mesh=(G,trim,to)=>{const M=mats();for(const k in G){const m=new THREE.Mesh(G[k],k==='trim'?trim:M[k]);m.frustumCulled=false;to.add(m)}};
const FA=new V3(),FB=new V3(),FQ=new THREE.Quaternion(),UPZ=new V3(0,0,1);
// hands and arms for any wheel. turn: the group that spins, root: where the arms belong to, eye: the driver's eye in it, sty and R choose the grip
export class Hands{constructor(turn,root,eye,sty,trim,hold,T=.0155){this.turn=turn;this.root=root;const H=hold||[1,-1].map(k=>rimAt(sty,k>0?.17:PI-.17)),key='h'+H.flat().map(v=>v.toFixed(3))+T;mesh(geos(key,p=>{H.forEach((q,i)=>hand(p,i?-1:1,q[0],q[1],T,0x4a4958,0xb01c2b))}),trim,turn);
  // the sleeves: from the wrist to an elbow that stays where it is
  this.w=H.map((q,i)=>wrist(i?-1:1,q[0],q[1],T));this.e=[1,-1].map(k=>new V3(eye[0]+k*.34,eye[1]-.66,eye[2]+.10));const g=geos('arm',p=>{const N=20;p.add('soft',tube([[0,0,-.004],[0,0,.25],[0,0,.6],[0,0,1]],t=>.0262+.026*t,14),0x3a3948);p.add('trim',tube([[0,.0262,0],[0,.0345,.3],[0,.0465,.7],[0,.0535,1]],.0042,6),0xffffff)});
  this.a=[0,1].map(()=>{const o=new THREE.Group();mesh(g,trim,o);root.add(o);return o})}
 step(){this.turn.updateWorldMatrix(true,false);const I=this.inv||(this.inv=new M4());I.copy(this.root.matrixWorld).invert().multiply(this.turn.matrixWorld);for(let i=0;i<2;i++){FA.copy(this.w[i]).applyMatrix4(I);const o=this.a[i];o.position.copy(FA);FB.copy(this.e[i]).sub(FA);const L=FB.length();o.quaternion.copy(FQ.setFromUnitVectors(UPZ,FB.divideScalar(L)));o.scale.set(1,1,L)}}}
const trimOf=()=>{const m=mats().trim();return m};
// the whole place. eye: where the driver looks from, in the car
export function cockpit(s,eye,k=1){const sty=styleOf(s.id),g=new THREE.Group(),trim=trimOf(),D=new Dials(sty,s);g.position.set(...eye);g.scale.setScalar(k);const ex=eye[0]/k;
 mesh(geos('d'+sty+ex.toFixed(2),p=>dash(p,sty,ex)),trim,g);
 const face=(w,h,a,b,m,u)=>{const q=new THREE.Mesh(D.face(w,h,a,b,u),D.mat);q.applyMatrix4(m);q.frustumCulled=false;g.add(q)};face(.300,.1312,0,224/384,at(0,-.268,.762,.24).multiply(at(0,0,-.0185)));face(.200,.106,224/384,1,at(mid(ex),-.268,.768,.18,.24).multiply(at(0,0,-.0110)),302/512);
 const tilt=new THREE.Group(),turn=new THREE.Group();tilt.position.set(0,-.318,.545);tilt.rotation.x=.40;tilt.add(turn);g.add(tilt);mesh(geos('w'+sty,p=>wheel(p,sty)),trim,turn);const H=new Hands(turn,g,[0,0,0],sty,trim,null,RIM[sty][1]);
 return{g,trim,step(c,a,now){turn.rotation.z=-a;H.step();D.step(c,now)}}}
const mid=ex=>-ex-.02;
// only hands, for cars that keep the cabin of their own model. at: middle of the wheel, hold: how far left and right the hands are
export function onlyHands(at0,tilt,eye,hold,T,spin){const g=new THREE.Group(),t=new THREE.Group(),turn=new THREE.Group(),trim=trimOf();t.position.set(...at0);t.rotation.x=tilt;t.add(turn);g.add(t);const H=new Hands(turn,g,eye,'gt',trim,[[hold[0],hold[1],0],[-hold[0],hold[1],0]],T);return{g,trim,own:!spin,step(c,a){turn.rotation.z=-a;H.step();if(spin)spin.rotation.z=-a}}}
