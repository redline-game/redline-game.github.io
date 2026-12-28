// The daily Bullseye: every day (it changes at midnight UTC) eight new floating islands, one car, one sky and one idea, the same for everybody.
// Nothing is stored anywhere: the number of the day is the seed. A test car flies every jump first and the target is put where it came down, so every middle can be reached.
import {eventOf,rnd,BULL} from './events.js';import {Park,PARKS,sky3} from '../world/park.js';import {Car,CARS} from '../sim/car.js';
const D=Math.PI/180,H=1/240,mix=(a,b,k)=>a+(b-a)*k;
// where the eight jumps stand: [x, z, which way, height] of the middle of each take-off island, for jump i. s: a number from -1 to 1
const PLAN={
 row:(i,s)=>[(i-3.5)*86,i%2?100:-100,i%2?180:0,s*9],
 cross:(i,s)=>{const d=i%4,o=(i<4?-1:1)*50,r=152,[X,Z]=[[o,r],[r,-o],[-o,-r],[-r,o]][d];return[X,Z,d*90,i*3-10+s*2]},
 stairs:(i,s)=>[(i-3.5)*80,-150+i*18,0,i*6.5-22+s],
 arrow:(i,s)=>[(i-3.5)*82,-60-Math.abs(i-3.5)*38,0,18-Math.abs(i-3.5)*9+s*2],
 back:(i,s)=>[(i%4-1.5)*104,i<4?92:-92,i<4?0:180,s*7+(i<4?6:-6)]};
export const PLANS=Object.keys(PLAN);
// one flight. Gives the points of the path from the lip on, as [metres along, height], and the speed at the lip
/* a message comes back sooner than a timer, and the page still gets its turn */const rest=()=>new Promise(r=>{if(typeof document==='undefined')return r();const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});let slice=0;const breathe=async()=>{if(performance.now()-slice<20)return;await rest();slice=performance.now()};
async function fly(id,l,y,k,v){let n=0;const P=sky3([{x:0,z:0,a:0,y,w:14,l,...k}]),W=new Park('stunt');W.P=P;const c=new Car(CARS[id]);W.put(c,0,9-l,0);const I={throttle:0,brake:1,steer:0,hb:true};for(let i=0;i<120;i++)c.step(H,I,W);c.nitro=1;const h0=c.p[1]-y,lip=P.FEATS[0].z,o=[];let vl=0;
 for(let t=0;t<16;t+=H){if(!(++n%60))await breathe();const s=c.speed;c.step(H,{throttle:s>v?0:1,brake:s>v+1?.4:0,steer:0,hb:false,nitro:v>40&&s<v-1,analog:true},W);if(c.p[2]<lip)vl=c.speed;else o.push([c.p[2],c.p[1]-h0]);if(c.p[1]<y-45)break}return{o,vl}}
// gives the finished park. Asked twice it is worked out once. b7: the seventh day. Numbers from 20000 on are rounds between friends
const made=new Map();export const build=id=>{let p=made.get(id);if(!p){p=make(id);made.set(id,p);p.catch(()=>made.delete(id));if(made.size>6)for(const k of made.keys())if(k!==id&&made.size>6){made.delete(k);delete PARKS['day'+k.slice(1)]}}return p.then(P=>(PARKS['day'+eventOf(id).n]=P))};
async function make(id){const e=eventOf(id),R=rnd(e.n*7331+97),T=BULL[e.idea],I=[],S=[];R();R();
 for(let i=0;i<8;i++){const g=i/7,s=R()*2-1,[x,z,a,y0]=PLAN[e.plan](i,s),y=Math.round(y0*2)/2,k={r:Math.round(mix(40,52,R())),al:Math.round(mix(T.al?.[0]??18,T.al?.[1]??31,R())),back:1},l=62+Math.round(R()*4);
  let v=mix(T.v?.[0]??34,T.v?.[1]??41,(g+R())/2),f=await fly(e.car,l,y,k,v);/* the car can not go that fast here: leave some room */if(f.vl<v-1.2)f=await fly(e.car,l,y,k,v=f.vl*.95);
  const top=f.o.reduce((m,q,j)=>q[1]>f.o[m][1]?j:m,0),dy=Math.round(Math.min(f.o[top][1]-y-6,mix(T.dy?.[0]??-9,T.dy?.[1]??6,R()))*2)/2,ty=y+dy;let q=f.o.findIndex((p,j)=>j>top&&p[1]<=ty);if(q<0)q=f.o.length-1;const far=f.o[q][0];
  const r=Math.round(mix(T.r?.[0]??13,T.r?.[1]??9,g)*2)/2,mv=T.move?mix(T.move[0],T.move[1],g):e.idea==='mix'&&i%3===2?4:0,hr=mix(5.4,T.hoops===2?4.4:4,g),n=T.hoops??(i>1?1:0),at=n===2?[.3,.72]:n?[mix(.35,.62,R())]:[],po=T.posts||e.idea==='mix'&&i%4===3?mix(3.7,3,g):0,sn=Math.round(Math.sin(a*D)),cs=Math.round(Math.cos(a*D)),P=(u,w=0)=>[x+u*sn+w*cs,z+u*cs-w*sn];
  I.push({x,z,a,y,w:12,l,...k,to:{u:far,y:ty,w:Math.max(12,r+mv+2.5),l:Math.max(16,r+7)}});
  const lip=f.o[0][0];S.push({n:T.names[i%T.names.length],v:Math.round(v*3.6),at:[...P(9-l),a],to:P(far),r,...(at.length?{hoops:at.map(k=>{const p=f.o[Math.round(q*k)];return[...((m)=>[m[0],p[1]+.6,m[1]])(P(p[0])),hr]})}:{}),...(po?{posts:[P(lip-46,-po),P(lip-46,po)]}:{}),move:mv,tip:i?'':T.t,isle:i})}
 const P=sky3(I);P.SHOTS=S;P.name=e.name;return P}
