// Tracks made by players: a list of pieces becomes the same kind of circuit as the built-in ones (world/ring.js), and the way back to the start is found by itself.
// A track is {name,place,laps,parts}; parts is a string with one letter per piece, so a whole track fits into a link. No page code here: tools/check-mytrack.mjs tests it.
import {Ring,RingDriver,shape,dive,heights,JUMP,MEGA,KICK,SWERVE} from '../world/ring.js';import {Car,CARS,FALL} from '../sim/car.js';import {addRoute,routeOf,PACE,ALL} from './routes.js';import {circuitOf} from '../world/ring.js';import {MAPS} from './maps.js';import {Recorder} from './ghost.js';import {S,save} from './store.js';import {dropBoard} from './boards.js';import {checkName} from '../core/names.js';import {clamp,lerp,smooth} from '../core/util.js';
const PI=Math.PI,D2=PI/180;
export const MAX=40,FAR=9000,WIDE=2300,KEEP=30;
// where the track is: the look of a built-in circuit, and how high the start lies
export const PLACES=[['skyline','Dusk hills',5],['lagoon','Islands',5],['twins','Autumn wood',5],['crown','Blossom hills',5],['neon','Neon city',5],['tide','Night sea',5],['canyon','Red desert',9],['frost','Snow peaks',7],['caldera','Lava crater',9],['cloud','Clouds',16],['jungle','Rainforest',9],['dunes','Golden dunes',9],['salt','Salt flats',5],['toxic','Toxic marsh',5],['moon','The Moon',9],['aurora','Aurora ice',9],['reef','Sea floor',9],['lions','Savanna',9],['tulip','Tulip fields',5],['bamboo','Bamboo forest',9],['glowcap','Giant mushrooms',9],['cavern','Crystal cave',9],['mars','Mars',9],['sugar','Candy land',5],['marble','Marble coast',9]];
// ---- pieces. A bend: a degrees (left is +), R metres, k bank. A straight: L metres, on: what stands on it (as in ring.js), dy: [from,to,metres up,kind]
const jEnd=J=>{const D=2*J.th*J.v*J.v/FALL,top=J.th*(J.up/2+J.hold);return Math.ceil(J.up+J.hold+D+(top-J.th*J.land/2)/J.th+J.land)};
const helixX=tn=>{const m=Math.round(328*tn+62),e=62/m,E=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10)},ks=2*PI*tn/(m*(1-e));let x=0,h=0;for(let j=0;j<=m;j++){h+=E(0,e,j/m)*(1-E(1-e,1,j/m))*ks;x+=Math.cos(h)}return Math.round(x)+1};
const bend=(n,a,R,k)=>({n,a,R,k}),str=(n,ic,L,on=[],dy=[],h='')=>({n,ic,L,on,dy,h});
const shp=(n,ic,t,v,g,h,lead,tail,pads,hint)=>{const o=shape({t,v,g,h}),need=lead+o.x+tail,L=Math.ceil(Math.max(need,Math.abs(o.z)*10+70)),at=lead+Math.round((L-need)/2);return str(n,ic,L,[...pads.map(([b,q])=>['pad',at-b,q]),[t,at,v,g,h]],[],hint)};
const HX=helixX(2);
export const PIECES={
 s:str('Straight','road',90),S:str('Long straight','road',220,[['pad',60,54]]),
 l:bend('Soft left',45,90,18),r:bend('Soft right',-45,90,18),L:bend('Left',90,60,14),R:bend('Right',-90,60,14),t:bend('Tight left',90,36,8),y:bend('Tight right',-90,36,8),u:bend('U-turn left',180,52,14),v:bend('U-turn right',-180,52,14),B:bend('Big banked left',90,110,38),C:bend('Big banked right',-90,110,38),
 h:str('Hill up','up',130,[],[[5,125,12,'s']]),d:str('Hill down','hill',130,[],[[5,125,-12,'s']]),D:str('Big drop','air',240,[['drop',20,190]],[[20,210,-32,'d']]),x:str('Spiral up','again',HX+100,[['helix',50,2,1]],[[50,50,30,'x']]),z:str('Spiral down','again',HX+100,[['helix',50,2,-1]],[[50,50,-30,'x']]),
 j:str('Jump','jump',jEnd(JUMP)+60,[['pad',8,54],['jump',40]]),m:str('Mega jump','jump',jEnd(MEGA)+110,[['pad',8,55],['pad',46,58],['mega',75]]),k:str('Bump','jump',150,[['kick',20]]),w:str('Waves','hill',240,[['waves',20,3]]),
 o:shp('Loop','loop','loop',38,1,0,64,60,[[50,50]]),O:shp('Giant loop','loop','loop',90,1,0,130,70,[[118,54],[70,60]]),c:shp('Double loop','loop','coil',2,1,24,70,60,[[56,56]]),e:shp('Leaning loop','loop','lean',56,-1,45,110,100,[[96,56]]),W:shp('Twin wings','loop','wings',56,1,42,110,100,[[96,56]]),
 q:str('Corkscrew','spin',270,[['pad',8,50],['roll',50]]),Q:str('Double corkscrew','spin',370,[['pad',8,54],['roll',55,2]]),a:str('Wall ride left','drift',400,[['pad',10,52],['wall',85,230,1]]),b:str('Wall ride right','drift',400,[['pad',10,52],['wall',85,230,-1]]),f:str('Upside down','again',470,[['pad',10,54],['over',85,300]]),
 n:str('Swerves','drift',270,[['swerve',20,3,6.5]]),T:str('Tunnel','road',170,[['tunnel',20,130]]),H:str('Upper lane','up',210,[['high',20,170,1]]),i:str('Ice','ice',130,[['ice',25,80]]),
 // moving pieces (world/movers.js): ['mv', at, kind, phase]
 A:str('Lift ramp','up',175,[['mv',30,'lift',0]]),G:str('Wrecking balls','spin',170,[['mv',50,'ball',0],['mv',84,'ball',.33],['mv',118,'ball',.66]]),P:str('Sliding ploughs','near',200,[['mv',60,'plough',0],['mv',126,'plough',.4]]),E:str('Sliding boost','bolt',150,[['mv',20,'rider',0],['mv',90,'rider',.5]]),
 // only for the experimental circuits (tools/make-newtracks.mjs), the track maker does not offer them. p: over the edge and 80 m down. F: a mountain side. N: a roller coaster. U: a gap half as wide again. K: the long way up
 p:str('Plunge','air',310,[['drop',30,215]],[[30,245,-80,'d']]),F:str('Ski slope','air',440,[['pad',385,60]],[[10,345,-95,'s']]),N:str('Roller coaster','hill',760,[['pad',20,54],['pad',270,54],['pad',510,54]],[0,1,2].flatMap(i=>[[20+i*240,140+i*240,19,'s'],[140+i*240,260+i*240,-19,'s']])),U:str('Ultra jump','jump',jEnd(MEGA)+230,[['pad',10,58],['pad',52,62],['pad',94,64],['mega',125,66]]),K:str('Long climb','up',520,[['pad',30,58],['pad',190,58],['pad',350,58]],[[10,510,70,'s']])};
// the nine buttons of the track maker: name, icon (or the bend itself), the pieces behind it. The first one that fits is added, the rest are offered as a change
export const TILES=[['Left','L','LltuB'],['Straight','road','sSnTHi'],['Right','R','RryvC'],['Up','up','hx'],['Down','hill','dDz'],['Jump','jump','jkmw'],['Loop','loop','ocOeW'],['Stunt','spin','qabfQ'],['Moving','bolt','AGPE']];
export const tileOf=c=>TILES.findIndex(t=>t[2].includes(c));
// what a button would add behind piece at: the first of its pieces that leaves a road which closes. '' when none does
export const tries=k=>[...TILES[k][2]].slice(0,k<3?4:3);
export const fits1=(t,at,c)=>t.parts.length<MAX&&!build({...t,parts:t.parts.slice(0,at+1)+c+t.parts.slice(at+1)}).bad;
export const fits=(t,at,k)=>tries(k).find(c=>fits1(t,at,c))||'';
// a track out of nothing: some bends to come round, and always a loop, a jump and something that moves
export async function surprise(t,rnd,wait){for(let go=0;go<6;go++){let p='';const want=['o','j','AGPE'[rnd()*4|0],'qabfOceWm'[rnd()*9|0],rnd()<.5?'h':'n'].sort(()=>rnd()-.5),sd=rnd()<.5?'LlBt':'RrCy';let turn=0;for(const c of want){for(const q of[c,turn<270?sd[rnd()*3|0]:'s']){if(wait&&await wait()===false)return null;if(!build({...t,parts:p+q}).bad){p+=q;if(sd.includes(q))turn+=Math.abs(PIECES[q].a)}}}
 if([...want].filter(c=>p.includes(c)).length>=4&&p.length>=7&&/[AGPE]/.test(p))return p}return'oLhLjdL'}
const START=str('Start','flag',150,[['pad',112,50]]);
// ---- one road through start, pieces and way back
const SH={s:u=>u*u*(3-2*u),d:dive,x:u=>u>0?1:0,l:u=>u};
class Way{constructor(){this.x=0;this.z=0;this.h=0;this.y=0;this.S=[];this.len=0}
 go(L,on=[],dy=[]){if(L<=0)return;const S=this.S,p=S.at(-1);let s=p&&!p.a?p:null;if(!s)S.push(s={L:0,on:[],dy:[],y0:this.y});for(const[t,at,...r]of on)s.on.push([t,Math.round(at+s.L),...r]);for(const[a,b,v,k]of dy){s.dy.push([a+s.L,b+s.L,v,k]);this.y+=v}s.L+=L;this.len+=L;this.x+=Math.sin(this.h)*L;this.z+=Math.cos(this.h)*L}
 turn(a,R,k,up){const n=Math.max(1,Math.ceil(Math.abs(a)/(100*D2)));for(let i=0;i<n;i++){const t=a/n,q=R*Math.tan(Math.abs(t)/2),L=R*Math.abs(t),y0=this.y;if(up)this.y=up(L);this.S.push({a:t,R,k,y0,y1:this.y,c:[this.x+Math.sin(this.h)*q,this.z+Math.cos(this.h)*q]});const s=Math.sign(t),lx=Math.cos(this.h)*s,lz=-Math.sin(this.h)*s,ox=this.x+lx*R,oz=this.z+lz*R;this.h+=t;this.x=ox-Math.cos(this.h)*s*R;this.z=oz+Math.sin(this.h)*s*R;this.len+=L}}
 piece(p){p.a?this.turn(p.a*D2,p.R,p.k):this.go(p.L,p.on,p.dy)}
 copy(){const w=Object.assign(new Way(),this);w.S=this.S.map(s=>s.a?s:{...s,on:[...s.on],dy:[...s.dy]});return w}}
// the six shortest ways from one place and direction to another with turns of one radius
const m2=a=>{a%=2*PI;return a<-1e-7?a+2*PI:Math.max(0,a)};
function ways(x,z,h,X,Z,H,R){const dx=X-x,dz=Z-z,d=Math.hypot(dx,dz)/R,th=Math.atan2(dx,dz),a=m2(h-th),b=m2(H-th),sa=Math.sin(a),sb=Math.sin(b),ca=Math.cos(a),cb=Math.cos(b),cab=Math.cos(a-b),o=[],put=(t,p,q,k)=>o.push([[k[0],m2(t)],[k[1],k[1]?m2(p):p],[k[2],m2(q)]]);let p2,t;
 p2=2+d*d-2*cab+2*d*(sa-sb);if(p2>=0){t=Math.atan2(cb-ca,d+sa-sb);put(-a+t,Math.sqrt(p2),b-t,[1,0,1])}
 p2=2+d*d-2*cab+2*d*(sb-sa);if(p2>=0){t=Math.atan2(ca-cb,d-sa+sb);put(a-t,Math.sqrt(p2),-b+t,[-1,0,-1])}
 p2=-2+d*d+2*cab+2*d*(sa+sb);if(p2>=0){const p=Math.sqrt(p2);t=Math.atan2(-ca-cb,d+sa+sb)-Math.atan2(-2,p);put(-a+t,p,-b+t,[1,0,-1])}
 p2=d*d-2+2*cab-2*d*(sa+sb);if(p2>=0){const p=Math.sqrt(p2);t=Math.atan2(ca+cb,d-sa-sb)-Math.atan2(2,p);put(a-t,p,b-t,[-1,0,1])}
 let c=(6-d*d+2*cab+2*d*(sa-sb))/8;if(Math.abs(c)<=1){const p=m2(2*PI-Math.acos(c));t=m2(a-Math.atan2(ca-cb,d-sa+sb)+p/2);put(t,p,a-b-t+p,[-1,1,-1])}
 c=(6-d*d+2*cab+2*d*(sb-sa))/8;if(Math.abs(c)<=1){const p=m2(2*PI-Math.acos(c));t=m2(-a-Math.atan2(ca-cb,d+sa-sb)+p/2);put(t,p,m2(b)-a-t+p,[1,-1,1])}
 return o}
const hash=s=>{let a=2166136261,b=5381;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b,33)+s.charCodeAt(i)|0}return(a>>>0).toString(36)+(b>>>0).toString(36)};
export const idOf=t=>'my'+hash(`${t.place}.${t.laps}.${t.parts}`);
// turn a finished way into a circuit for Ring
function circuit(t,w,min){const S=w.S.slice(),f={...S[0],on:[...S[0].on],dy:[...S[0].dy]},e=S.at(-1);S[0]=f;let at0=0;if(!e.a&&S.length>1){S.pop();at0=Math.round(e.L);f.y0=e.y0;f.on=[...e.on,...f.on.map(([k,a,...r])=>[k,a+at0,...r])];f.dy=[...e.dy,...f.dy.map(([a,b,...r])=>[a+at0,b+at0,...r])];f.L+=e.L}
 const A=[],G=[];S.forEach((s,i)=>{if(s.a){A.push(s);if(!S[i+1]||S[i+1].a)G.push(i===S.length-1?f:{L:0,on:[],dy:[],y0:s.y1})}else if(i)G.push(s)});A.unshift(A.pop());G.unshift(G.pop());
 const pl=PLACES[t.place],b=circuitOf(pl[0]),up=pl[2]-min,on={};G.forEach((g,i)=>{if(g.on.length)on[i]=g.on});const id=idOf(t);
 return{id,name:t.name||'My track',base:pl[0],laps:t.laps,...(t.w?{w:t.w}:{}),cols:b.cols,masts:b.masts,hill:b.hill,look:b.look,neon:b.neon,theme:b.theme,text:'A track made by a player.',seed:2+parseInt(id.slice(2,6),36)%977/11,at0,on,c:A.map(s=>[s.c[0],s.c[1],s.R,s.k,s.y0+up]),
  hz:{A:A.map(s=>[up+s.y0,up+s.y1]),G:G.map(g=>[g.L,up+g.y0,g.dy])},get hy(){return heights(this.hz)}}}
// ---- does the road run into itself? Every place on the lap against every other one: its own space is the width of the road and a car's height above it
export function clash(r,gap=r.hw*2+.6){const n=r.n,C=r.C,N=r.N,G=new Map(),key=(x,z)=>Math.floor(x/24)*4096+Math.floor(z/24),id=new Int16Array(n).fill(-1);r.feat.forEach((f,q)=>{if(['loop','roll','wall','over','helix'].includes(f.t))for(let s=f.s0-8;s<f.s1+8;s+=2)id[((Math.floor(s/2)%n)+n)%n]=q});for(let i=0;i<n;i+=2){const k=key(C[i*3],C[i*3+2]);(G.get(k)||G.set(k,[]).get(k)).push(i)}
 for(let i=0;i<n;i+=2){const x=C[i*3],y=C[i*3+1],z=C[i*3+2];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const L=G.get(key(x+a*24,z+b*24));if(L)for(const j of L){if(j<=i)continue;const d=Math.min(j-i,n-j+i);if(d<22||id[i]>=0&&id[i]===id[j])continue;const X=C[j*3]-x,Y=C[j*3+1]-y,Z=C[j*3+2]-z,h=X*N[i*3]+Y*N[i*3+1]+Z*N[i*3+2];if(h<-6.2||h>7.2)continue;const e=X*X+Y*Y+Z*Z-h*h;/* the two ends of a loop stand side by side */if(e<(d<60?144:gap*gap))return[i,j]}}}return null}
// ---- build: gives {d: circuit, r: its line, w: end of the pieces, len, bad: reason or ''}
export const BAD={self:'The road runs into itself here. Take the last piece away, or go over it with a hill.',back:'There is no way back to the start from here. Turn toward the start first.',long:'This track is too long. Take a piece away.',wide:'This track is too wide. Turn back toward the start.',steep:'The road is too high to come back down. Add a drop.'};
const pts=(w)=>{const o=[];let q=new Way();for(const s of w.S){const n=Math.max(1,Math.round((s.a?Math.abs(s.a)*s.R:s.L)/12));for(let i=0;i<n;i++){if(s.a){const c=new Way();Object.assign(c,{x:q.x,z:q.z,h:q.h});c.turn(s.a*i/n||1e-9,s.R,0);o.push([c.x,c.z,lerp(s.y0,s.y1,i/n)])}else{const x=s.L*i/n;let y=s.y0;for(const[a,b,v,k]of s.dy)y+=v*(k==='x'?(x>a?1:0):SH[k](clamp((x-a)/(b-a),0,1)));o.push([q.x+Math.sin(q.h)*x,q.z+Math.cos(q.h)*x,y])}}if(s.a){const y=q.y;q.turn(s.a,s.R,0);q.y=y}else q.go(s.L)}return o};
export function build(t){const w=new Way();w.piece(START);const ends=[[w.x,w.z,w.y]];for(const c of t.parts){w.piece(PIECES[c]);ends.push([w.x,w.z,w.y])}const own=pts(w),out={w,ends,own,len:w.len,bad:''};if(w.len>FAR)return{...out,bad:'long'};let lo=0;for(const p of own)lo=Math.min(lo,p[2]);
 // ways home: every turn size, with or without a straight before and after, on the ground or as a bridge. The shortest one that is free wins
 const L=[];for(const R of[95,70,52])for(const a of[0,90,220])for(const b of[0,90,220])for(const W of ways(w.x+Math.sin(w.h)*a,w.z+Math.cos(w.h)*a,w.h,0,-b,0,R)){const n=a+b+R*(W[0][1]+W[1][1]+W[2][1]),dn=Math.abs(w.y);if(n<dn*7||w.len+n>FAR+1500)continue;for(const up of[0,15])if(!up||n>dn*7+330)L.push({R,a,b,W,n,up,c:n+up*22+(R<60?60:0)})}
 if(!L.length)return{...out,bad:Math.abs(w.y)>40?'steep':'back'};L.sort((p,q)=>p.c-q.c);const y0=w.y;let full=0,first=null;
 const near=(P,k)=>{for(let i=0;i<P.length;i++)for(let j=0;j<own.length;j++){if(Math.abs(P[i][2]-own[j][2])>8.5)continue;if(k&&(i<3&&j>own.length-6||i>P.length-4&&j<5))continue;if((P[i][0]-own[j][0])**2+(P[i][1]-own[j][1])**2<((t.w||8.5)*2+4)**2)return true}return false};
 for(const q of L){const v=w.copy(),end=w.len,Y=l=>{const u=clamp((l-end)/q.n,0,1);return lerp(y0,0,smooth(.03,.97,u))+q.up*smooth(.04,.38,u)*(1-smooth(.62,.96,u))};
  const go=l=>{const n=Math.max(1,Math.round(l/40)),D=[];let y=v.y;for(let i=0;i<n;i++){const e=Y(v.len+l*(i+1)/n);D.push([l*i/n,l*(i+1)/n,e-y,'l']);y=e}v.go(l,[],D)},tn=(s,a)=>{if(a*q.R>.6)v.turn(s*a,q.R,q.R>80?20:14,l=>Y(v.len+l))},k0=v.S.length;
  go(q.a);for(const[s,a]of q.W)if(s)tn(s,a);else go(a*q.R);go(q.b);if(Math.hypot(v.x,v.z)>3||v.S.filter(s=>s.a).length<3)continue;const all=pts(v),P=all.slice(own.length);if(near(P,1))continue;
  let mn=lo;for(const p of all)mn=Math.min(mn,p[2]);const d=circuit(t,v,mn),r=new Ring(d,true),hit=clash(r);if(!first)first={d,r,hit};if(!hit){first={d,r,hit:null};break}if(++full>5)break}
 // nothing is free: show the shortest way anyway, so the player sees where it fails
 if(!first){const q=L[0],v=w.copy(),go=l=>v.go(l,[],[[0,l,-y0*l/q.n,'l']]);go(q.a);for(const[s,a]of q.W)if(s)v.turn(s*a,q.R,14,l=>v.y-y0*l/q.n);else go(a*q.R);go(q.b);if(v.S.filter(s=>s.a).length<3)return{...out,bad:'back'};const d=circuit(t,v,Math.min(0,lo)),r=new Ring(d,true);first={d,r,hit:clash(r)||[0,0]}}
 const{d,r,hit}=first,bx=r.box,bad=hit?'self':bx[2]-bx[0]>WIDE||bx[3]-bx[1]>WIDE?'wide':r.len>FAR+600?'long':'';return{...out,d,r,len:r.len,hit,bad}}
// where every piece ends on the finished road, in metres from the line behind the start: [end of the start piece, end of piece 1, ...]
export function marks(b){const r=b.r,z=r.s0-70,y0=r.at(z).p[1],o=[];let s=0,p=[0,0,0];for(const e of b.ends){const from=s+Math.max(0,Math.hypot(e[0]-p[0],e[1]-p[1])*.6);let bs=from,bd=1e9;for(let q=from;q<r.len;q+=2){const a=r.at(z+q).p,d=Math.hypot(a[0]-e[0],a[2]-e[1])+Math.abs(a[1]-y0-e[2]);if(d<bd){bd=d;bs=q}else if(bd<6&&d>bd+12)break}o.push(s=bs);p=e}return o}
// takes out as few pieces as it can until the road closes again
export function mend(t){let p=t.parts;while(p){if(!build({...t,parts:p}).bad)return p;for(let i=p.length-1;i>=0;i--){const q=p.slice(0,i)+p.slice(i+1);if(!build({...t,parts:q}).bad)return q}p=p.slice(0,-1)}return p}
// ---- the line for the maps
export function outline(r,n=110){const L=[];for(let i=0;i<n;i++){const p=r.at(r.s0+r.len*i/n).p;L.push([Math.round(p[0]),Math.round(p[2]),+p[1].toFixed(1)])}return L}
// ---- make it a road of the game
export function register(t,b=build(t)){if(b.bad)return null;const d=b.d;d.name=t.name;MAPS[d.id]=outline(b.r);const r=addRoute(d,Math.round(b.r.len),routeOf(d.base).weather);r.code=pack(t);if(t.t&&!PACE[d.id+'|time'])PACE[d.id+'|time']=Object.fromEntries(Object.entries(t.t).map(([c,v])=>[c,{v:1,route:d.id,car:c,mode:'time',time:v,score:0,name:'Pace car',pace:true}]));return r}
// ---- the computer drives the whole race once with two cars. That proves the track can be driven, and gives rivals and medal times.
// wait: called now and then so the page can draw; it returns false to stop
export async function drive(id,wait,cars=['kestrel','solenne']){const R=routeOf(id),W=new Ring(circuitOf(id)),H=1/240,all=W.len*R.laps,out={};let done=0;for(const c0 of cars){let best=null;for(const v of[1.2,1]){const c=new Car(CARS[c0]);c.as.drift=true;W.stand(c,W.slot(0),2.5);for(let i=0;i<300;i++)c.step(H,{throttle:0,brake:1,steer:0,hb:true},W);const D=new RingDriver(W,c,v),K=new Recorder();let t=0,last=W.lapS(c.tq.s),d=last-W.len,off=0,m=0,mt=0;
   while(d<all){W.mt=t;const n=D.input(c);c.step(H,n,W);t+=H;K.sample(t,c,n.brake>.1);const l=W.lapS(c.tq.s);let q=l-last;if(q<-W.len/2)q+=W.len;if(q>W.len/2)q-=W.len;d+=q;last=l;if(d>m+5){m=d;mt=t}if(Math.abs(c.tq.t)>11||c.tq.h<-3||t-mt>9){off=1;break}if(wait&&!(Math.round(t*240)%400)&&await wait((done+Math.max(0,d)/all)/cars.length)===false)return null}
   if(!off){best={...K.pack({route:id,car:c0,mode:'time',time:t,score:0,name:'Pace car',pace:true})};break}best=null;out.at=W.lapS(c.tq.s)}if(!best)return{ok:false,at:out.at};out[c0]=best;done++}
 PACE[id+'|time']=out;return{ok:true,time:Object.fromEntries(cars.map(c=>[c,+out[c].time.toFixed(3)]))}}
// lets the page draw now and then while the computer drives. say(0..1) hears how far it is; go() false stops it
export function breather(say,go){let t=performance.now();return async k=>{if(go&&!go())return false;if(performance.now()-t>12){say?.(k);await new Promise(r=>setTimeout(r));t=performance.now()}return true}}
// ---- links and saving
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),un=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const PC='0123456789abcdefghijklmno';export const pack=t=>`${PC[t.place]}${t.laps}${t.parts}.${b64(t.name)}`;
export const tidyName=(s,alt='My track')=>{const c=checkName(s);return c.ok?c.name:alt};
// links come from strangers: only known pieces, places and lap counts get through, and names follow the name rules
export function unpack(s){const m=/^([0-9a-o])([1-5])([A-Za-z]{1,40})\.([\w-]{0,90})$/.exec(String(s||''));if(!m||!PLACES[PC.indexOf(m[1])]||![...m[3]].every(c=>Object.hasOwn(PIECES,c)))return null;let n='';try{n=un(m[4])}catch{}return{name:tidyName(n,'Shared track'),place:PC.indexOf(m[1]),laps:+m[2],parts:m[3]}}
const ok=t=>t&&typeof t==='object'&&typeof t.parts==='string'?unpack(`${PC[t.place]}${t.laps}${t.parts}.${b64(String(t.name||''))}`):null;
export const mine=()=>(Array.isArray(S.my)?S.my:[]).map(t=>{const o=ok(t);if(o&&t.t&&typeof t.t==='object'){const q={};for(const c in t.t)if(Object.hasOwn(CARS,c)&&t.t[c]>1&&t.t[c]<3000)q[c]=+t.t[c];if(q.kestrel)o.t=q}return o}).filter(Boolean);
export function keep(t,old){const L=mine().filter(x=>idOf(x)!==idOf(t)&&(!old||idOf(x)!==old));if(L.length>=KEEP)return false;const was=S.my;S.my=[{name:t.name,place:t.place,laps:t.laps,parts:t.parts,...(t.t?{t:t.t}:{})},...L];if(save())return true;S.my=was;return false}
// the times driven on a track go with it when it is deleted or its road is changed
export function wipe(id){for(const n of['best','friends'])for(const k in S[n])if(k.startsWith(id+'|'))delete S[n][k];S.log=S.log.filter(l=>l.r!==id);dropBoard(id)}
export function forget(id){S.my=mine().filter(t=>idOf(t)!==id);wipe(id);save()}
export const myRoutes=()=>mine().filter(t=>t.t).map(t=>ALL.find(r=>r.id===idOf(t))||register(t)).filter(Boolean);
// something to start from
// name, pieces, place, what is on it
export const IDEAS=[['Loop the loop','oLhLjdL',0,'A loop and a jump'],['Air show','jLkLmL',11,'Three jumps'],['Upside down','fLqBL',4,'Drive on your head'],['Wrecking yard','GLsLPL',6,'Balls and ploughs'],['Lift off','ALjLEL',14,'Lift ramp and boosts'],['The big one','oLAqLGjL',8,'A bit of everything']];
