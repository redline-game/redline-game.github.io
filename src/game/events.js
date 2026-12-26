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
export function eventOf(id){const m=/^([dw])(\d{1,5})$/.exec(id);if(!m)return null;const n=+m[2];
 if(m[1]==='w'){const[name,place,parts,car,lap,sec]=WEEKS[n%WEEKS.length],start=T0+n*WEEK;return{id,week:true,n,name,start,end:start+WEEK,mode:'time',car,place,parts,laps:2,track:PC[place]+2+parts,wx:null,len:lap*2,sec,goal:G.map(f=>Math.round(sec*f))}}
 const route=deal(Object.keys(ROADS),n,3),car=deal(Object.keys(SLOW),n,11),[len,k,drift]=ROADS[route],/* a drift day needs a road with enough tight bends */mode=n%3===2&&drift[2]>=4000?'drift':'time',sec=k*SLOW[car],start=T0+n*DAY;
 return{id,week:false,n,name:'',start,end:start+DAY,route,mode,car,wx:OWN.includes(route)?null:SKY[Math.floor(rnd(n*31+5)()*997)%SKY.length],len,sec,goal:mode==='drift'?drift:G.map(f=>Math.round(sec*f))}}
export const idAt=(week,t)=>(week?'w':'d')+Math.max(0,Math.floor((t-T0)/(week?WEEK:DAY)));
export const before=id=>{const n=+id.slice(1);return n>0?id[0]+(n-1):null};
export const valueOf=(e,r)=>e.mode==='drift'?r.score:r.time;
// under 0: a is better than b
export const cmp=(e,a,b)=>e.mode==='drift'?b-a:a-b;
export const medalOf=(e,v)=>e.goal.filter(g=>e.mode==='drift'?v>=g:v<=g).length;
// results nobody can drive. Twice as fast as the test driver, or far more points than gold
export const possible=(e,v)=>Number.isFinite(v)&&(e.mode==='drift'?v>0&&v<=Math.max(1e5,e.goal[2]*12):v>=e.sec*.55&&v<900);
