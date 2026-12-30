// The event of the day and of the week. Everybody gets the same road, light and car, and that car has no upgrades.
// Which event it is follows from the date alone (days and weeks change at midnight UTC), so the game and the leaderboard server (server/board.js) agree without asking each other. No page code here.
import {ROADS,SLOW,WEEKS} from './eventdata.js';
export const DAY=864e5,WEEK=7*DAY,/* a Monday */T0=Date.UTC(2026,11,21);
const PC='0123456789abcdefghijklmno',SKY=['golden','day','overcast','dusk','night'],OWN=['jungle','dunes','salt','toxic','moon','aurora','reef','cloud','frost','canyon','lions','acacia','tulip','mills','bamboo','mist','glowcap','spores','cavern','shaft','mars','phobos','sugar','lolly','marble','olive','pocket','needle','runway','plunge','avalanche','coaster','leap','flip','knot','marathon'];
export const rnd=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return(s>>>8)/16777216};
// every road comes once before one comes again. n: number of the day
const deal=(L,n,salt)=>{const k=Math.floor(n/L.length),r=rnd(k*7919+salt),A=[...L];r();r();for(let i=A.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[A[i],A[j]]=[A[j],A[i]]}return A[((n%L.length)+L.length)%L.length]};
const G=[1.6,1.27,1.07];
// the daily Bullseye (id b12): one idea a day for all eight shots. al: steepness of the ramps, v: take-off speed in m/s, dy: how much higher or lower the target is, r: size of the target from the first shot to the last. The islands themselves: daily.js
export const BULL={hoops:{n:'Hoop Hunt',t:'Two hoops on every shot',hoops:2,names:['Double','Two rings','Thread it','Line up','Eye to eye','Twins','Ring ring','Both or nothing']},
 posts:{n:'Needle Work',t:'Squeeze between the posts',posts:1,names:['Wide enough','Breathe in','Paint job','Keyhole','Letterbox','Hairline','Do not blink','Needle eye']},
 move:{n:'Moving Day',t:'The targets slide. Time your jump',move:[3.5,6],r:[12,9],names:['Catch it','Drifting','Too slow','Wait for it','Run away','Side step','Hold still','Last bus']},
 tiny:{n:'Tiny Targets',t:'Small targets, big points',r:[8.5,5.5],names:['Dinner plate','Coaster','Coin','Button','Postage stamp','Pea','Crumb','Pin head']},
 dive:{n:'High Dive',t:'The targets are far below you',dy:[-27,-15],v:[31,38],names:['Look down','Free fall','Basement','Drop zone','Deep end','Stone','No parachute','Bottom floor']},
 climb:{n:'Rooftop Rise',t:'Every target is above you',dy:[4,11],al:[27,35],v:[36,43],names:['Upstairs','Top shelf','Attic','Ladder','Higher','Balcony','Cloud door','Summit']},
 far:{n:'Long Haul',t:'Flat out. Use your nitro',v:[42,50],al:[20,28],r:[14,11],names:['Long way','Air mail','Next town','Postcard','Border','Far out','Red eye','Other side']},
 mix:{n:'Mixed Bag',t:'A bit of everything',names:['Starter','Surprise','Third time','Odd one','Half way','Curveball','Almost','Grand finale']}};
const PLN=['row','cross','stairs','arrow','back'],BWX=['cloud','aurora','golden','dusk','day','ember','night'],BCAR=['kestrel','solenne','vortex','strada','rf180','norden','corvane','falkner','kaido','ravento','seraph','monarch'];
// what an event is. id: d12 or w3
// the park challenge: one park, one car, and a twist that says what pays. Points, so more is better
const TW=['loops','tricks','one','gaps','drift'],PG={stunt:[15000,50000,130000],roofs:[9000,30000,70000]},PW={stunt:['day','golden','dusk'],roofs:['neon','ember']};
// Rivals: one list per circuit that never ends, any car, with upgrades. id: r-neon
/* cars that came later stay out of the draw, so the events of past and coming days keep their cars */const DEALT=Object.keys(SLOW).filter(c=>c!=='castellan');
const FAST=Math.min(...Object.values(SLOW));export const RIVALS=Object.keys(ROADS).map(r=>'r-'+r);
// The world lists: x-t trophies, x-c best stage of the Climb, x-m levels, and cw3 the best stage of week 3 (the same week as w3). More is better in all of them. The rules: server/board.js
export const WORLD=['x-t','x-c','x-m'];
export function eventOf(id){{const w=/^(?:x-([tcm])|c(w\d{1,5}))$/.exec(id);if(w){const n=w[2]?+w[2].slice(1):0,start=w[2]?T0+n*WEEK:0;return{id,world:w[1]||'cw',week:false,n,name:'',mode:'world',start,end:w[2]?start+WEEK:Infinity,car:null,wx:null,goal:[]}}}if(RIVALS.includes(id)){const route=id.slice(2),[len,k]=ROADS[route],sec=k*FAST;return{id,rival:true,week:false,n:0,name:'',start:0,end:Infinity,route,mode:'time',car:null,wx:null,len,sec,goal:G.map(f=>Math.round(sec*f))}}const m=/^([dwpb])(\d{1,5})$/.exec(id);if(!m)return null;const n=+m[2];
 if(m[1]==='b'){const idea=deal(Object.keys(BULL),n,41),start=T0+n*DAY;return{id,week:false,bull:true,n,idea,name:BULL[idea].n,plan:deal(PLN,n,43),start,end:start+DAY,route:'day'+n,mode:'stunt',car:deal(BCAR,n,47),wx:deal(BWX,n,53),len:0,sec:180,drift:null,goal:[2000,4000,6500]}}
 if(m[1]==='p'){const route=n%2?'roofs':'stunt',tw=deal(TW,n,23),k=tw==='one'?.3:1,start=T0+n*DAY;return{id,week:false,park:true,n,name:'',start,end:start+DAY,route,mode:'stunt',car:deal(DEALT,n,29),wx:PW[route][n%PW[route].length],tw,len:0,sec:180,drift:null,goal:PG[route].map(v=>Math.round(v*k/500)*500)}}
 if(m[1]==='w'){const[name,place,parts,car,lap,sec]=WEEKS[n%WEEKS.length],start=T0+n*WEEK;return{id,week:true,n,name,start,end:start+WEEK,mode:'time',car,place,parts,laps:2,track:PC[place]+2+parts,wx:null,len:lap*2,sec,goal:G.map(f=>Math.round(sec*f))}}
 /* twenty-six roads came on 4 January 2027: the days before keep the road they had */const route=deal(n<14?Object.keys(ROADS).slice(0,21):Object.keys(ROADS),n,3),car=deal(DEALT,n,11),[len,k,drift]=ROADS[route],/* a drift day needs a road with enough tight bends */mode=n%3===2&&drift[2]>=4000?'drift':'time',sec=k*SLOW[car],start=T0+n*DAY;
 return{id,week:false,n,name:'',start,end:start+DAY,route,mode,car,wx:OWN.includes(route)?null:SKY[Math.floor(rnd(n*31+5)()*997)%SKY.length],len,sec,goal:mode==='drift'?drift:G.map(f=>Math.round(sec*f))}}
export const idAt=(week,t)=>(week?'w':'d')+Math.max(0,Math.floor((t-T0)/(week?WEEK:DAY)));
export const parkAt=t=>'p'+Math.max(0,Math.floor((t-T0)/DAY));
export const bullAt=t=>'b'+Math.max(0,Math.floor((t-T0)/DAY));
export const climbAt=t=>'c'+idAt(true,t);
export const before=id=>{const n=+id.slice(1);return n>0?id[0]+(n-1):null};
export const valueOf=(e,r)=>e.mode==='stunt'?r.pts:e.mode==='drift'?r.score:r.time;
// under 0: a is better than b
export const cmp=(e,a,b)=>e.mode!=='time'?b-a:a-b;
export const medalOf=(e,v)=>e.goal.filter(g=>e.mode!=='time'?v>=g:v<=g).length;
// results nobody can drive. Twice as fast as the test driver, or far more points than gold
export const possible=(e,v)=>Number.isFinite(v)&&(e.bull?v>0&&v<=8*(1000+600+4*250)&&v%50===0:e.mode==='stunt'?v>0&&v<=2e6:e.mode==='drift'?v>0&&v<=Math.max(1e5,e.goal[2]*12):v>=e.sec*.55&&v<900);
