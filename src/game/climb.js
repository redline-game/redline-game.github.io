// The Climb: races without a last one. Every stage is a bit harder than the one before, a run has three lives, and it is kept until they are gone.
// What stage n is follows from n and the number of the run alone, so nothing about the coming stages has to be saved.
import {S,save} from './store.js';import {RINGS,shortLaps} from './routes.js';import {BOSSES} from './bosses.js';import {paceOf} from './skill.js';import {PARTY} from './party.js';import {stormAt} from '../world/storm.js';import {rng} from '../core/util.js';import {cur} from '../net/board.js';
export const LIVES=3,MAXN=99999;
// ---- the stages
// how good the rivals are, as a level of skill.js: easy for a beginner at first, normal at 6, hard at 10, expert at 15, insane at 20. After that it goes up more and more slowly, but it never stops
const RISE=[[1,-.7],[6,1],[10,2],[15,3],[20,4]];
export const levelAt=n=>{if(n>=20)return 4+.9*Math.log2(1+(n-20)/12);let i=0;while(n>=RISE[i+1][0])i++;const[a,x]=RISE[i],[b,y]=RISE[i+1];return x+(y-x)*(n-a)/(b-a)};
export const kindOf=n=>n%5===0?'boss':n%5===3?'ko':n%5===4?'swap':'race',KIND={race:'Race',ko:'Knockout',swap:'Shapeshift',boss:'Boss race'};
// the bosses come in the order of the boss races, each on the circuit they call their own, and then again
const bossAt=n=>BOSSES[(n/5-1)%BOSSES.length],need=(n,k)=>k==='boss'||n>=20?1:n>=10?2:3;
export const NEED={3:'Finish 3rd or better',2:'Finish 2nd or better',1:'Only a win counts'};
const len=r=>r.lap*r.laps,/* too hard for the first stages: very narrow, steep, or with long gaps */HARD=['pocket','needle','runway','plunge','avalanche','coaster','leap','flip','knot','marathon'],SHORT=RINGS.filter(r=>!HARD.includes(r.id)).sort((a,b)=>len(a)-len(b)).slice(0,12).map(r=>r.id),IDS=RINGS.map(r=>r.id),mix=(s,n)=>(Math.imul(s^0x9e3779b9,0x85ebca6b)+Math.imul(n,0xc2b2ae35))>>>0;
// circuits: none comes back within eight stages, the ones not seen for longest come first, and the first eight stages are on the short ones. One list is kept, for the run that is shown
let D={seed:null,L:['']};
function routeAt(n,seed){if(D.seed!==seed)D={seed,L:[''],last:{}};const{L,last}=D;while(L.length<=n){const i=L.length,near=new Set(L.slice(-8));let id;if(i%5===0)id=bossAt(i).r;else{for(let b=i-i%5+5;b<=i+8;b+=5)near.add(bossAt(b).r);const C=(i<=8?SHORT:IDS).filter(r=>!near.has(r)).sort((a,b)=>(last[a]||0)-(last[b]||0)),half=C.slice(0,Math.max(4,C.length>>1));id=half[rng(mix(seed,i))()*half.length|0]}last[id]=i;L.push(id)}return L[n]}
// far worlds keep their own light. Elsewhere clear skies first, slippery roads and storms only for drivers who got a few stages up
const FAR=['jungle','dunes','salt','toxic','moon','aurora','reef','cloud','frost','canyon','caldera','lions','acacia','tulip','mills','bamboo','mist','glowcap','spores','cavern','shaft','mars','phobos','sugar','lolly','marble','olive','pocket','needle','runway','plunge','avalanche','coaster','leap','flip','knot','marathon'];
function skyAt(n,R,r){if(n<3||r()<.4)return R.weather;if(n>8&&r()<.22&&stormAt(R))return'change';if(FAR.includes(R.id))return R.weather;const L=['golden','day','dusk','night',...(n>5?['overcast']:[]),...(n>9?['rain']:[])];return L[r()*L.length|0]}
export function stage(n,seed=0){n=Math.min(MAXN,Math.max(1,Math.floor(n)||1));seed=seed>>>0;const kind=kindOf(n),b=kind==='boss'?bossAt(n):null,route=routeAt(n,seed),R=RINGS.find(r=>r.id===route),r=rng(mix(seed,n)^0x5bd1e995);r();const w=need(n,kind);
 return{n,kind,route,weather:b?R.weather:skyAt(n,R,r),rivals:b?1:kind==='ko'?5:n>9||r()<.4?7:6,k:paceOf(levelAt(n)),need:w,/* the first stages are one quick lap */laps:kind==='ko'?R.laps:shortLaps(R),title:`Stage ${n}`,goal:b?`Beat ${b.name}.`:kind==='ko'?w===1?'Be the last car left.':`Be one of the last ${w===3?'three':'two'} cars.`:NEED[w]+'.',
  tip:b?`${b.name}: “${b.say}”`:kind==='ko'?'Every few seconds the last car is out. You only have to beat one car each time.':kind==='swap'?PARTY.swap.tip:n>=20?'Everybody is very quick up here. A clean race beats a wild one.':'Save nitro for the longest straight. A drift fills it again.',
  ...(b?{boss:{i:BOSSES.indexOf(b),name:b.name,nick:b.nick,car:b.car,kind:b.kind,say:b.say,tip:b.tip}}:{}),mile:mileAt(n),seed:mix(seed,n)||1}}
// ---- what it pays
export const pays=n=>Math.min(1500,120+40*n);
const POT={5:500,10:1000,15:1500,20:2000,25:2500,30:3500};
export const mileAt=n=>POT[n]||(n>30&&n%10===0?3500+(n-30)*50:0);
// ---- the run. S.cl={run:{n,lives,seed,on},best,wk:{id,best},runs}. on: the stage that was begun and is not finished yet
const int=(v,a,b,d=a)=>Number.isFinite(v)?Math.min(b,Math.max(a,Math.floor(v))):d;
// a saved game can hold anything: every number is checked before it is used
function C(){const o=S.cl&&typeof S.cl==='object'&&!Array.isArray(S.cl)?S.cl:{},r=o.run&&typeof o.run==='object'&&!Array.isArray(o.run)?o.run:null,w=o.wk&&typeof o.wk==='object'?o.wk:{},best=int(o.best,0,MAXN);let run=null;
 if(r&&Number.isFinite(r.n)&&r.lives>=1){/* nobody can stand higher than one stage above the best */const n=int(r.n,1,Math.min(MAXN,best+1));run={n,lives:int(r.lives,1,LIVES),seed:int(r.seed,0,4294967295),on:r.on===r.n?n:0}}
 return S.cl={run,best,wk:/^w\d{1,5}$/.test(w.id)?{id:w.id,best:int(w.best,0,best)}:{id:'',best:0},runs:int(o.runs,0,1e9)}}
// true while a stage is really being driven on this page
let live=false;
// a stage that was begun and left (quit, page closed) has cost a life. Nothing is written here, so every page may ask
export function climb(){const c=C(),r=c.run,left=!!r?.on&&!live,l=r?r.lives-(left?1:0):0;return{run:l>0?{n:r.n,lives:l,seed:r.seed}:null,best:c.best,week:c.wk.id===cur(true)?c.wk.best:0,runs:c.runs}}
// writes that down. Gives {n,lives,over} when a life went, else null
export function settle(){live=false;const c=C(),r=c.run;if(!r?.on)return null;const n=r.n;r.on=0;r.lives--;const lives=r.lives;if(lives<1)c.run=null;save();return{n,lives,over:lives<1}}
export function startRun(seed=Math.random()*4294967296){const c=C();live=false;c.run={n:1,lives:LIVES,seed:seed>>>0,on:0};c.runs++;save();return climb().run}
// the race of the current stage, for ui.go(). It is no career event, no boss race and not on "My level", so award() pays it as a plain race
export function options(){const r=C().run;if(!r)return null;const s=stage(r.n,r.seed),b=s.boss;return{climb:s.n,route:s.route,mode:'race',car:S.car,n:s.rivals,k:s.k,laps:s.laps,weather:s.weather,seed:s.seed,who:s.seed%99,key:'|climb',ghost:null,title:s.title,tip:s.tip,goal:s.goal,need:s.need,lvl:{name:s.title,kind:`The Climb, ${KIND[s.kind].toLowerCase()}`,tip:s.tip},...(s.kind==='ko'?{ko:true}:{}),...(s.kind==='swap'?{party:'swap',swap:true}:{}),/* who the one rival is. Not o.boss: that would give the car away */...(b?{foe:{name:b.name,kind:b.kind,car:b.car}}:{})}}
// the lights are about to go out: from now on leaving costs a life. Called when the race has loaded, so a race that does not load costs nothing
export function begin(n){const c=C();if(c.run?.n!==n)return false;c.run.on=n;live=true;save();return true}
// a stage is over. reach: the stage the run ended on, life: a life came back
export function done(o,res){const c=C(),r=c.run;if(!r||o?.climb!==r.n||r.on!==r.n)return null;live=false;const s=stage(r.n,r.seed),n=r.n,was=r.lives,pass=res?.pos>=1&&res.pos<=s.need,out={n,kind:s.kind,need:s.need,goal:s.goal,pass,was,life:false,over:false,best:false,week:false,cr:0,mile:null,foe:s.boss?.name||''};r.on=0;
 if(pass){const id=cur(true);if(n>c.best){c.best=n;out.best=true}if(c.wk.id!==id)c.wk={id,best:0};if(n>c.wk.best){c.wk.best=n;out.week=true}if(s.kind==='boss'&&r.lives<LIVES){r.lives++;out.life=true}out.cr=pays(n);if(s.mile)out.mile={n:`Stage ${n} reached`,cr:s.mile};S.cr=(S.cr||0)+out.cr+s.mile;r.n=Math.min(MAXN,n+1)}else{r.lives--;if(r.lives<1){out.over=true;c.run=null}}
 out.lives=r.lives;if(!out.over)out.next={n:r.n,kind:kindOf(r.n)};save();return out}
export function giveUp(){const c=C(),n=c.run?.n||0;live=false;c.run=null;save();return n}
