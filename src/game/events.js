// The event of the day and of the week. Everybody gets the same road, light and car, and that car has no upgrades.
// Which event it is follows from the date alone (days and weeks change at midnight UTC), so the game and the leaderboard server (server/board.js) agree without asking each other. No page code here.
import {ROADS,SLOW,WEEKS} from './eventdata.js';
export const DAY=864e5,WEEK=7*DAY,/* a Monday */T0=Date.UTC(2026,11,21);
const PC='0123456789abcdefghij',SKY=['golden','day','overcast','dusk','night'],OWN=['jungle','dunes','salt','toxic','moon','aurora','reef','cloud','frost','canyon'];
const rnd=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return(s>>>8)/16777216};
// every road comes once before one comes again. n: number of the day
const deal=(L,n,salt)=>{const k=Math.floor(n/L.length),r=rnd(k*7919+salt),A=[...L];r();r();for(let i=A.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[A[i],A[j]]=[A[j],A[i]]}return A[((n%L.length)+L.length)%L.length]};
const G=[1.6,1.27,1.07];
// what an event is. id: d12 or w3
// the park challenge: one park, one car, and a twist that says what pays. Points, so more is better
const TW=['loops','tricks','one','gaps','drift'],PG={stunt:[15000,50000,130000],roofs:[9000,30000,70000]},PW={stunt:['day','golden','dusk'],roofs:['neon','ember']};
// Rivals: one list per circuit that never ends, any car, with upgrades. id: r-neon
const FAST=Math.min(...Object.values(SLOW));export const RIVALS=Object.keys(ROADS).map(r=>'r-'+r);
export function eventOf(id){if(RIVALS.includes(id)){const route=id.slice(2),[len,k]=ROADS[route],sec=k*FAST;return{id,rival:true,week:false,n:0,name:'',start:0,end:Infinity,route,mode:'time',car:null,wx:null,len,sec,goal:G.map(f=>Math.round(sec*f))}}const m=/^([dwp])(\d{1,5})$/.exec(id);if(!m)return null;const n=+m[2];
 if(m[1]==='p'){const route=n%2?'roofs':'stunt',tw=deal(TW,n,23),k=tw==='one'?.3:1,start=T0+n*DAY;return{id,week:false,park:true,n,name:'',start,end:start+DAY,route,mode:'stunt',car:deal(Object.keys(SLOW),n,29),wx:PW[route][n%PW[route].length],tw,len:0,sec:180,drift:null,goal:PG[route].map(v=>Math.round(v*k/500)*500)}}
 if(m[1]==='w'){const[name,place,parts,car,lap,sec]=WEEKS[n%WEEKS.length],start=T0+n*WEEK;return{id,week:true,n,name,start,end:start+WEEK,mode:'time',car,place,parts,laps:2,track:PC[place]+2+parts,wx:null,len:lap*2,sec,goal:G.map(f=>Math.round(sec*f))}}
 const route=deal(Object.keys(ROADS),n,3),car=deal(Object.keys(SLOW),n,11),[len,k,drift]=ROADS[route],/* a drift day needs a road with enough tight bends */mode=n%3===2&&drift[2]>=4000?'drift':'time',sec=k*SLOW[car],start=T0+n*DAY;
 return{id,week:false,n,name:'',start,end:start+DAY,route,mode,car,wx:OWN.includes(route)?null:SKY[Math.floor(rnd(n*31+5)()*997)%SKY.length],len,sec,goal:mode==='drift'?drift:G.map(f=>Math.round(sec*f))}}
export const idAt=(week,t)=>(week?'w':'d')+Math.max(0,Math.floor((t-T0)/(week?WEEK:DAY)));
export const parkAt=t=>'p'+Math.max(0,Math.floor((t-T0)/DAY));
export const before=id=>{const n=+id.slice(1);return n>0?id[0]+(n-1):null};
export const valueOf=(e,r)=>e.mode==='stunt'?r.pts:e.mode==='drift'?r.score:r.time;
// under 0: a is better than b
export const cmp=(e,a,b)=>e.mode!=='time'?b-a:a-b;
export const medalOf=(e,v)=>e.goal.filter(g=>e.mode!=='time'?v>=g:v<=g).length;
// results nobody can drive. Twice as fast as the test driver, or far more points than gold
export const possible=(e,v)=>Number.isFinite(v)&&(e.mode==='stunt'?v>0&&v<=2e6:e.mode==='drift'?v>0&&v<=Math.max(1e5,e.goal[2]*12):v>=e.sec*.55&&v<900);
