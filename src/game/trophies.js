// Trophies: every finished event wins some, from Gold up a last place loses a few. They move the player along the Trophy Road, a line of rewards without an end.
// S.tr={n:now,hi:highest ever,got:{step:1},day:day of the last first win,k:last event,r:times in a row}. Rewards look at the highest ever, so losing trophies never takes one away.
import {CARS} from '../sim/car.js';import {S,save} from './store.js';import {medal,routeOf} from './routes.js';import {levelOf,num,at5} from './skill.js';import {COST,owned,today,isWin,played} from './career.js';import {clamp,fmtInt} from '../core/util.js';
export const LEAGUES=[{n:'Rookie',at:0,c:0x8a86a8},{n:'Bronze',at:400,c:0xc98b62},{n:'Silver',at:1200,c:0xb4bace},{n:'Gold',at:2800,c:0xdcc391},{n:'Crystal',at:5000,c:0xb7a4ee},{n:'Master',at:8000,c:0x8e4bff},{n:'Legend',at:12000,c:0xff3352}];
// after Legend come Legend 2, 3 and so on, each 500 trophies longer than the one before
const LAST=LEAGUES.length-1,LC=[0xff3352,0xe8173a,0x8e4bff,0xb7a4ee,0xdcc391],legendAt=k=>12000+2500*k+250*k*(k-1);
// how strong the rivals should be and how far one can fall: the older steps, players do not see them
export const tierOf=n=>{n=Math.max(0,+n||0);if(n<LEAGUES[LAST].at){let i=0;while(n>=LEAGUES[i+1].at)i++;const L=LEAGUES[i];return{i,n:L.n,at:L.at,to:LEAGUES[i+1].at,c:L.c}}let k=Math.max(0,Math.floor((-2250+Math.sqrt(2250**2+1000*(n-12000)))/500));while(n>=legendAt(k+1))k++;while(k&&n<legendAt(k))k--;return{i:LAST+k,n:k?'Legend '+(k+1):'Legend',at:legendAt(k),to:legendAt(k+1),c:LC[k%LC.length]}};
// ---- Frontiers: every 1,000 trophies the car on the road gets its next part. Every part has one colour and one picture, so it is known at a glance, and pays credits once. After the last one they turn to gold
export const FRONT=1000,FRONTIERS=[['Wheels','wheel',0x8d88ad],['Springs','spring',0x4a93d6],['Gears','gear',0xd9a53a],['Exhaust','pipes',0xd9743a],['Engine','engine',0xdc3850],['Turbo','turbo',0x2fae98],['Nitro','nitro',0x35b4dc],['Wing','wing',0x8554f0],['Brakes','disc',0xd9589a],['Speed','speed',0x74b84a],['Fire','fire',0xf0622a],['Chrome','star',0xb9bccd]];
const LASTF=FRONTIERS.length-1;
export const frontier=i=>{const[n,ic,c]=i>LASTF?[`Gold ${i-LASTF}`,'cup',0xd8b04a]:FRONTIERS[i];return{i,n,ic,c,at:i*FRONT,to:(i+1)*FRONT,pay:i?1000+500*i:0}};
export const leagueOf=n=>frontier(Math.floor(Math.max(0,Math.min(+n||0,1e9))/FRONT));
const whole=v=>Number.isFinite(+v)?Math.max(0,Math.floor(+v)):0;
// somebody who played before there were trophies starts with some, 400 at most. A damaged entry is put right in the same way
export const seed=()=>{const s=S.st||{},a=S.arena||{};return Math.min(400,Math.round(whole(s.races)+whole(s.wins)*4+whole(s.medals)*2+whole(s.tagw)*3+whole(a.n)+whole(a.win)*3))};
function T(){let t=S.tr;if(!t||typeof t!=='object'||Array.isArray(t)||!Number.isFinite(t.n)||t.n<0){const n=seed();t=S.tr={n,hi:Math.max(n,whole(t?.hi)),got:t?.got||{},day:''}}if(!Number.isFinite(t.hi)||t.hi<t.n)t.hi=t.n;if(!t.got||typeof t.got!=='object')t.got={};return t}
// the credits of every Frontier that was reached, once each. t.fr: the last one that was paid
function arrive(t){const to=leagueOf(t.hi).i;let c=0;for(let i=whole(t.fr)+1;i<=to;i++)c+=frontier(i).pay;if(to>whole(t.fr)){t.fr=to;S.cr+=c}return c}
arrive(T());
export const trophies=()=>T().n,topTrophies=()=>T().hi;
// ---- what an event is worth
const PAY=[.8,1,1.25,1.5,1.8],/* how good the rivals should be in each league. Against much weaker ones a win is worth less, half at the least */WANT=[0,0,.5,1,1.5,2,2.5],MED=[3,5,7.5,10],/* how much of all this is paid: the road starts gently and is quick from 1,000 trophies on */PACE=n=>2+2.4*clamp(n/1000,0,1);
const levelIn=o=>{const k=o.mode==='tag'?'tag':o.mode==='fight'?'fight':'race',l=o.mode==='tag'?o.level2??o.lv:o.lv;let x=typeof l==='number'?l:o.mode==='race'&&Number.isFinite(o.k)?levelOf(o.k):l!=null?num(k,l):1;return Number.isFinite(x)?clamp(x,-1,4.5):1};
function worth(o,res,lg){const vs=o.mode==='race'||o.mode==='tag'||o.mode==='fight';
 if(!vs){const v=o.mode==='stunt'?res.pts:o.mode==='drift'?res.score:o.mode==='clock'?res.far-400:res.time;if(!(v>0))return 0;return MED[routeOf(o.route).my&&!o.ev?1:medal(o.route,o.mode,res,o.lvl)]}
 const n=Math.max(whole(res.n)||(res.table?.length||0),1),pos=whole(res.pos)||n,x=levelIn(o),l=Math.min(lg.i,LAST),net=!!o.net,k=net?1.1:at5(PAY,x)*clamp(1-(WANT[l]-x)*.15,.7,1);
 // friends in a room: res.n says how many there are. It is not always known, so nobody loses anything there
 if(net&&n<2)return res.n?2:pos===1?8:Math.max(2,7-pos);
 const p=n>1?Math.min(1,(pos-1)/(n-1)):0,size=clamp(.8+(n-2)*.1,.8,1.2);if(pos===1)return n>1?10*k*size:3;
 if(p<1)return Math.max(4,8*(1-p)*k*size);if(l<3)return 2;if(net||o.climb||o.boss!=null)return 0;return-l/Math.max(.8,k)}
export function gain(o,res){if(!o||!res||o.free||o.school!=null)return null;const t=T(),from=t.n,lg=tierOf(from),fr=leagueOf(from);if(o.mode==='fight')played(o,res);
 // the same road and kind again and again is worth a little less from the fourth time on, and so is something very short
 const key=[o.route||o.arena||'',o.mode,o.party||''].join('|');t.r=t.k===key?whole(t.r)+1:0;t.k=key;let d=worth(o,res,lg);if(!Number.isFinite(d))d=0;
 if(d>0){d*=Math.max(.5,.9**Math.max(0,t.r-2));if(Number.isFinite(res.time)&&o.mode!=='fight'&&!o.ko)d*=clamp(.4+res.time/75,.4,1);if(o.ev)d+=2;if(o.climb)d+=Math.min(6,whole(o.climb)/4);d=Math.max(1,d*PACE(from))}d=Math.round(d);
 const first=d>0&&isWin(o,res)&&t.day!==today();if(first){t.day=today();d*=2}
 t.n=Math.max(Math.min(Math.max(lg.at,fr.at),from),from+d);t.hi=Math.max(t.hi,t.n);const paid=arrive(t);save();const now=leagueOf(t.n);return{d:t.n-from,n:t.n,from,up:now.i>fr.i?{...now,paid}:null,first}}
// is the double for the first win of the day still to be had?
export const firstOpen=()=>T().day!==today();
// ---- the road. By hand to 1,500: [trophies, kind, what, big]. Cars by their id, looks by the name they have in render/aura.js and ui/menulook.js, engravings by their key. Never move a step: a save holds their numbers
const ROAD=[[4,'cr',200],[14,'cr',300],[28,'smoke','Turquoise'],[45,'smoke','Mint'],[60,'cr',400],[80,'car','marlow',1],[100,'paint','Electric lime'],[125,'glow','Turquoise'],[150,'nit','Toxic flame'],[175,'aura','Bubbles',1],[205,'car','norden',1],[235,'glow','Moonlight'],[265,'dsg','chequer',1],[300,'aura','Red petals',1],[335,'smoke','Orange'],[370,'car','rf180',1],[410,'car','falkner',1],[450,'smoke','Lilac'],[490,'glow','Sunset'],[530,'car','ironvale',1],[575,'aura','Confetti',1],[620,'nit','Ocean flame'],[660,'car','kaido',1],[700,'paint','Hot magenta'],[760,'cr',2000],[820,'car','brannock',1],[880,'dsg','laurel',1],[940,'aura','Toxic bubbles',1],[1000,'car','strada',1],[1070,'glow','Royal blue'],[1140,'car','castellan',1],[1220,'aura','Aurora',1],[1300,'nit','Plasma flame'],[1400,'paint','Plasma violet'],[1500,'car','oni',1]];
// after that every round of five steps ends with a car, each one better than the last. In the middle of a round lies a look nobody can buy, and in every second round one of the ultra rare cars
const FAR=['blackjack','corvane','vortex','kitsune','hexa','solenne','tide','nova','halden','wraith','monarch','tempest','ryujin','valkyrie','rune','circuit','aurum'],ULT={1:'leviathan',3:'prism',5:'infernal',7:'halo',9:'eclipse',11:'omega'},LOOK=[['aura','Red lightning'],['glow','Toxic'],['smoke','Sky'],['paint','Liquid copper'],['aura','Violet mist'],['nit','Solar flame'],['aura','Frozen stars'],['paint','Deep sea'],['smoke','Lava'],['aura','Golden rain'],['nit','Void flame'],['paint','Pure gold'],['glow','Heaven'],['aura','Supernova']],/* the second step in the rounds without an ultra rare car */EVEN={0:['smoke','Toxic'],2:['nit','Rose flame'],4:['paint','Frost'],6:['smoke','Midnight'],8:['nit','Ghost flame'],10:['paint','Neon coral']};
export const HAND=ROAD.length;/* some steps paid credits before. Whoever took the credits then (a 1) can still come for the new prize (a 2) */const FIRST1=new Set([2,5,7,9,12,14,16,18,20,22,26,28,31]),plain=i=>{const b=Math.floor((i-HAND)/5),r=(i-HAND)%5;return r===4?!FAR[b]:r===2?!LOOK[b]:r===1?!ULT[b]&&!EVEN[b]:true},swapped=i=>i<HAND?ROAD[i][1]!=='cr'&&!FIRST1.has(i):!plain(i),has=(t,i)=>swapped(i)?t.got[i]===2:!!t.got[i];
const DSG={chequer:'Chequered flag',laurel:'Hall of fame'},KIND={smoke:'tyre smoke',glow:'light under the car',aura:'aura',dsg:'engraving',paint:'paint',nit:'nitro'},money=v=>fmtInt(v)+' credits',carStep=(i,at,v)=>({i,at,kind:'car',v,n:CARS[v].name,big:true,alt:COST[v]/2});
// the steps of a round lie 100 trophies apart, 10 more after every fourth round. So the last car stands at END, and somebody who plays 100 to 300 events is half way there
const gapOf=b=>100+10*Math.floor(b/4),roundAt=b=>{const q=Math.floor(b/4);return 1500+5*(400*q+20*q*(q-1)+(b-4*q)*(100+10*q))};
export const END=roundAt(FAR.length);
export function step(i){i=Math.max(0,Math.floor(+i||0));if(i<HAND){const[at,kind,v,big]=ROAD[i];return kind==='car'?carStep(i,at,v):{i,at,kind,v,n:kind==='cr'?money(v):`${DSG[v]||v} ${KIND[kind]}`,big:!!big}}
 // for ever: five steps make a round, the last one is big. Every round pays more
 const m=i-HAND+1,b=Math.floor((m-1)/5),r=m-5*b,at=roundAt(b)+r*gapOf(b),big=r===5;if(big&&FAR[b])return carStep(i,at,FAR[b]);if(r===2&&ULT[b])return carStep(i,at,ULT[b]);const lk=r===3?LOOK[b]:r===2?EVEN[b]:null;if(lk){const[kind,v]=lk;return{i,at,kind,v,n:`${v} ${KIND[kind]}`,big:kind==='aura'}}const v=big?5000+500*b:1000+150*b;return{i,at,kind:'cr',v,n:money(v),big}}
// where a look lies on the road, in trophies
export const roadAt=(kind,v)=>{for(let i=0;i<HAND+5*FAR.length;i++){const s=step(i);if(s.kind===kind&&s.v===v)return s.at}return 0};
export const got=i=>has(T(),i);
// the next car that the road gives away
export const nextCar=()=>{const h=T().hi;for(let i=0;i<HAND+5*FAR.length;i++){const s=step(i);if(s.kind==='car'&&s.at>h&&!owned(s.v))return s}return null};
export const ready=()=>{const t=T(),out=[];for(let i=0;step(i).at<=t.hi;i++)if(!has(t,i))out.push(i);return out};
// takes the reward. A car the player already has turns into half its price
export function claim(i){const t=T();if(!Number.isInteger(i)||i<0||has(t,i))return null;const s=step(i);if(s.at>t.hi)return null;t.got[i]=swapped(i)?2:1;let out=s;
 if(s.kind==='car'){if(owned(s.v)){S.cr+=s.alt;out={...s,kind:'cr',v:s.alt,n:money(s.alt),car:s.v}}else S.own.push(s.v)}
 else if(s.kind==='cr')S.cr+=s.v;else if(s.kind==='dsg'){if(!S.eng||typeof S.eng!=='object')S.eng={};S.eng[s.v]||=Date.now()}
 else{const k=s.kind[0]+':'+s.v;if(!Array.isArray(S.fxo))S.fxo=[];if(!S.fxo.includes(k))S.fxo.push(k)}save();return out}
