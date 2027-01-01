import {STEP} from '../world/track.js';import {clamp} from '../core/util.js';import {CIRCUITS,circuitOf,addCircuit,heights} from '../world/ring.js';import {FIRST_TRACK} from '../world/firsttrack.js';import {S,save} from './store.js';
// s0/s1 are metres along the pass; a route with s1<s0 is driven downhill.
export const ROUTES=[
 {id:'cedar',name:'Cedar Climb',s0:60,s1:1560,weather:'golden',text:'Two hairpins and a fast run through the trees.'},
 {id:'hairpin',name:'Hairpin Run',s0:3000,s1:1000,weather:'day',text:'Downhill. Brake early, the corners tighten.'},
 {id:'mountain',name:'Mountain Drift',s0:60,s1:5860,weather:'golden',text:'The whole pass, bottom to top.'},
 {id:'night',name:'Night Descent',s0:5900,s1:3400,weather:'night',text:'Headlights, wet leaves and no second chances.'}
];
// stunt circuits: closed laps, len is one lap in metres
const RL={neon:[3780,'neon',162],tide:[3868,'neon',193],crown:[4726,'day',218],pier:[3030,'night',213],foundry:[3166,'overcast',155],skyline:[4632,'dusk',226],lagoon:[3690,'golden',171],twins:[3412,'day',208],docks:[3080,'golden',143],works:[2592,'dusk',214],canyon:[4456,'desert',189],frost:[4172,'snow',182],caldera:[3982,'ember',172],cloud:[5700,'cloud',220]};
// the far worlds bring their own light, and their length comes with the circuit
const FARW={jungle:'jungle',dunes:'dunes',salt:'salt',toxic:'toxic',moon:'moon',aurora:'aurora',reef:'deep'};
// ---- Medal goals. They all come from the recorded computer laps (public/ghosts/index.json, filled into PACE when the game loads), so they stay right when a road
// changes and the laps are recorded again. tools/check-goals.mjs drives a clumsy, a medium and a good driver to check them.
//  time:  recorded Kestrel time x 1.62 (bronze), x 1.29 (silver), x 1.085 (gold). Mountain roads have no stunts that carry you along: x 1.76, 1.35, 1.13
//  clock: metres = average speed of the recorded laps x 25 s, 55 s, 140 s
//  drift: roads: recorded drift score x .10, .42, .80. Circuits: slideScore() below, the score of made-up drivers who slide through the bends that are tight enough for them.
//         It follows the simulated drivers of the check tool closely; the goals ask for about three quarters of what those reach, bronze for a fifth of silver.
export const PACE={};
const REC={cedar:45.3,hairpin:60.4,mountain:172.9,night:73.7},DRE={cedar:3340,hairpin:6890,mountain:16200,night:7040};
const TF=[1.62,1.29,1.085],TR=[1.76,1.35,1.13],CF=[25,55,140],DF=[.1,.42,.8],nice=v=>{const q=v<2000?100:v<10000?250:1000;return Math.max(q,Math.round(v/q)*q)};
// seconds the computer needs for the whole event
export const recorded=r=>PACE[r.id+'|time']?.kestrel?.time||(r.my?r.lap*r.laps/36:r.ring?RL[r.id]?.[2]||r.lap*r.laps/42:REC[r.id]);
// a: angle in degrees. part: how much of a bend is a slide, falling from full at radius r0 to nothing at r1 (wide bends are too quick to slide). The chain grows as in drift.js
function slideScore(c,laps,{a,part,r0,r1}){const P=c.c,n=P.length,B=P.map((b,i)=>{const p=P[(i+n-1)%n],q=P[(i+1)%n],h=Math.atan2(b[0]-p[0],b[1]-p[1]),g=Math.atan2(q[0]-b[0],q[1]-b[1]),t=Math.abs(Math.atan2(Math.sin(g-h),Math.cos(g-h)));return{r:b[2],m:t*b[2],k:b[2]*Math.tan(Math.min(1.4,t/2)),d:Math.hypot(b[0]-p[0],b[1]-p[1])}});let sum=0,run=0,gap=9;
 for(let l=0;l<laps;l++)for(let j=0;j<n;j++){const b=B[j],v=Math.min(34,Math.sqrt(11*b.r)),w=part*clamp((r1-b.r)/(r1-r0),0,1);gap+=Math.max(0,b.d-b.k-B[(j+n-1)%n].k)/38;if(w<=.02){gap+=b.m/v;continue}if(gap>2)run=0;let t=b.m*w/v;gap=b.m*(1-w)/v;for(;t>0;t-=.05){sum+=v*3.6*a*.12*Math.min(5,1+Math.floor(run/2))*Math.min(.05,t);run+=.05}}return sum}
const MID={a:14,part:.8,r0:30,r1:65},GOOD={a:21,part:1.2,r0:20,r1:80};
const times=r=>(r.ring?TF:TR).map(f=>{const t=recorded(r)*f;return Math.round(t)}),drifts=r=>r.ring?(c=>{const m=slideScore(c,r.laps,MID);return[nice(m*.2),nice(m),nice(Math.max(m*1.8,slideScore(c,r.laps,GOOD)))]})(circuitOf(r.id)):DF.map(f=>nice((PACE[r.id+'|drift']?.kestrel?.score||DRE[r.id])*f));
const goalsOf=r=>Object.defineProperties(r,{time:{get(){return times(r)}},drift:{get(){return drifts(r)}}});
ROUTES.forEach(goalsOf);
export const RINGS=CIRCUITS.map(c=>goalsOf({id:c.id,name:c.name,ring:true,laps:c.laps,lap:c.lap||RL[c.id][0],weather:c.wx||FARW[c.id]||RL[c.id][1],own:!!c.own,like:c.like,text:c.text}));
export const ALL=[...RINGS,...ROUTES];
// a track made by a player: from now on it is a circuit like the others, only not in the lists of built-in roads
export function addRoute(d,lap,weather){addCircuit(d);let r=ALL.find(x=>x.id===d.id);if(!r)ALL.push(r=goalsOf({id:d.id,ring:true,my:true}));return Object.assign(r,{name:d.name,base:d.base,laps:d.laps,lap,weather,text:d.text})}
// the open park has no road and no laps, so it stands in none of the lists above
export const PARK={id:'stunt',name:'Stunt World',ring:true,park:true,laps:1,lap:1,weather:'day',text:'One big open park. Jump, flip, loop and drift.',stunt:[10000,40000,120000]};
export const ROOFS={id:'roofs',name:'Rooftops',ring:true,park:true,laps:1,lap:1,weather:'neon',text:'Ten roofs high over the city at night. Jump from house to house.',stunt:[7000,25000,60000]};export const PARKS={stunt:PARK,roofs:ROOFS};
// only for Bullseye, so it stands in none of the lists
export const ISLANDS={id:'sky',name:'Sky Islands',ring:true,park:true,laps:1,lap:1,weather:'cloud',text:'Islands that float above the clouds.',stunt:[2000,4000,6500]};
/* the islands of one day, for the daily Bullseye (daily.js) */const DAYS={},dayOf=id=>DAYS[id]||(DAYS[id]={...ISLANDS,id,base:'sky',name:'Target Jump'});
/* the first ride of a new player. It stands in none of the lists either */addCircuit(Object.assign(FIRST_TRACK,{hy:heights(FIRST_TRACK.hz)}));export const FIRSTR=goalsOf({id:'first',name:FIRST_TRACK.name,ring:true,laps:1,lap:FIRST_TRACK.lap,weather:FIRST_TRACK.wx,own:true,like:FIRST_TRACK.like,text:FIRST_TRACK.text});
export const routeOf=id=>id==='sky'?ISLANDS:id==='first'?FIRSTR:/^day\d+$/.test(id)?dayOf(id):Object.hasOwn(PARKS,id)?PARKS[id]:ALL.find(r=>r.id===id)||ROUTES[0];
// The career. Every level states one clear goal; k is the pace of the quickest rival (1 = the computer's best lap).
// Later levels in a chapter raise the pace or add rivals, and each chapter opens with an easier one in a new skill.
export const CHAPTERS=['First laps','Finding grip','Air time','Street circuits','Big stunts','The pass at night','New ground','Beat the clock','Drift school','Neon nights','Far places','Other worlds','Wild lands','After dark','Strange worlds','Experiments'];
// laps: fewer laps than usual. lvRoute(level) is the road with the right number of laps
export const LEVELS=[
 {ch:0,r:'neon',m:'race',laps:1,n:3,k:.66,name:'First Night',tip:'Hold the gas and stay in the race. Let go of it in a loop and the car falls off.'},
 {ch:0,r:'cedar',m:'time',name:'First Drive',tip:'Brake before the hairpins, then use full throttle once the car points at the exit.'},
 {ch:0,r:'twins',m:'race',n:3,k:.83,name:'Loop the Loop',tip:'Stay on the boost pads before each loop and hold the throttle all the way round.'},
 {ch:1,r:'cedar',m:'drift',name:'Side On',tip:'Turn, then hold Space to slide. Steer to change the line, let go of Space to straighten up.'},
 {ch:1,r:'docks',m:'drift',name:'Harbor Slide',tip:'Link one corner to the next. The multiplier only grows while the chain is alive.'},
 {ch:1,r:'works',m:'race',n:3,k:.87,name:'Shift Change',tip:'Short straights: brake late, turn once, and use nitro only when the car is straight.'},
 {ch:2,r:'lagoon',m:'race',n:3,k:.9,name:'Island Hop',tip:'Hit each pad straight. Land with the wheels pointing down the road.'},
 {ch:3,r:'docks',m:'race',n:4,k:.93,name:'Dockside',tip:'The wide exits reward an early throttle.'},
 {ch:3,r:'works',m:'drift',name:'Pipe Dream',tip:'Short corners all the way. Swing from left to right and never let the chain drop.'},
 {ch:3,r:'hairpin',m:'time',name:'Hairpin Run',tip:'Downhill the brakes need longer. Lift early.'},
 {ch:4,r:'skyline',m:'race',n:4,k:.93,name:'Skyline',tip:'Stay high on the spiral. Leave it straight and the ridge is yours.'},
 {ch:4,r:'twins',m:'race',n:4,k:.95,name:'Twin Loops Final',tip:'Save nitro for the straight after the double loop.'},
 {ch:5,r:'night',m:'time',name:'Night Descent',tip:'Wet leaves outside the racing line. Stay in the dry tracks.'},
 {ch:5,r:'mountain',m:'drift',name:'Mountain Drift',tip:'Six kilometres. Bank a chain before a corner you are unsure of.'},
 {ch:5,r:'skyline',m:'race',n:5,k:.975,name:'Frontier Final',tip:'Every rival is on the limit here. A clean run beats a wild one.'},
 {ch:6,r:'foundry',m:'race',n:4,k:.91,name:'Foundry Drop',tip:'The road falls away at the top. Keep it straight, the tunnel starts at the bottom.'},
 {ch:6,r:'pier',m:'drift',name:'Pier After Dark',tip:'Swing over the waves without lifting. Barrels cost nothing and give back nitro.'},
 {ch:6,r:'crown',m:'race',n:5,k:.95,name:'Triple Crown',tip:'Hit every pad before the three loops, and stay straight over the big jump.'},
 {ch:7,r:'docks',m:'clock',name:'Ticking Docks',tip:'Every gate adds time, but never quite enough. Drift, jump and hit barrels to earn the rest.'},
 {ch:7,r:'foundry',m:'clock',name:'Overtime',tip:'Bank a drift before the next corner. A lost chain earns nothing.'},
 {ch:7,r:'crown',m:'clock',name:'Three Loops to Go',tip:'Long flights pay well here. Use nitro on the climbs.'},
 {ch:8,r:'twins',m:'drift',name:'Tight and Twisty',tip:'Small, slow slides count too. Keep the chain alive for the multiplier.'},
 {ch:8,r:'lagoon',m:'drift',name:'Lagoon Slalom',tip:'Keep Space held and swing the wheel the other way: the slide swaps sides.'},
 {ch:8,r:'skyline',m:'drift',name:'Sideways Skyline',tip:'The spiral is one long drift if you never lift.'},
 {ch:8,r:'crown',m:'drift',name:'Crown Drifter',tip:'Save the biggest angle for the widest corners.'},
 {ch:9,r:'neon',m:'race',n:3,k:.89,name:'City Lights',tip:'Straighten up before the loops. The pad gives you all the speed you need.'},
 {ch:9,r:'tide',m:'time',name:'Midnight Tide',tip:'The spiral goes round twice on the way down. Stay on the inside and let the bank carry you.'},
 {ch:9,r:'neon',m:'drift',name:'Neon Slide',tip:'The swerves near the end of the lap link into one long drift.'},
 {ch:9,r:'tide',m:'race',n:5,k:.95,name:'Black Water',tip:'Keep the car straight over the jump. The corkscrew starts soon after you land.'},
 {ch:9,r:'neon',m:'clock',name:'Lights Out',tip:'Jump far, then drift the swerves for extra seconds.'},
 {ch:10,r:'canyon',m:'race',n:3,k:.87,name:'Red Rock Run',tip:'Hold the throttle on the canyon wall. Speed is what keeps you up there.'},
 {ch:10,r:'frost',m:'time',name:'Cold Start',tip:'The pale patches are ice. Turn before them, never on them.'},
 {ch:10,r:'caldera',m:'race',n:4,k:.91,name:'Rim of Fire',tip:'The road tips toward the crater. Let it carry you round.'},
 {ch:10,r:'cloud',m:'race',n:4,k:.91,name:'Head in the Clouds',tip:'Take both boost pads before the long jump and keep the car straight.'},
 {ch:10,r:'canyon',m:'drift',name:'Dust Devil',tip:'The wide bowls hold one slide from entry to exit.'},
 {ch:10,r:'frost',m:'race',n:5,k:.95,name:'Avalanche',tip:'Rivals slow down for the ice too. Pass them on the climb after it.'},
 {ch:10,r:'cloud',m:'clock',name:'Falling Sky',tip:'Bottles in the upside-down stretch pay for the next jump.'},
 {ch:10,r:'caldera',m:'race',n:5,k:.975,name:'Last One Out',tip:'Everything you have learned, on one lap. No mistakes.'},
 {ch:11,r:'jungle',m:'race',n:3,k:.87,name:'Into the Green',tip:'Hold the inside line on the way up the spiral.'},
 {ch:11,r:'dunes',m:'time',name:'Sand Sea',tip:'Stay on the gas over the waves. The car floats, then settles.'},
 {ch:11,r:'salt',m:'race',n:4,k:.91,name:'Glass Road',tip:'Long straights. Save your nitro for them.'},
 {ch:11,r:'toxic',m:'drift',name:'Green Glow',tip:'The swerves link into one long chain.'},
 {ch:11,r:'aurora',m:'race',n:4,k:.93,name:'Northern Lights',tip:'Turn before the ice, never on it.'},
 {ch:11,r:'reef',m:'time',name:'Deep Dive',tip:'Two turns down, two turns up. Keep to the inside on both.'},
 {ch:11,r:'moon',m:'race',n:5,k:.96,name:'One Giant Loop',tip:'Hit both pads before the giant loop and keep the wheel straight.'},
 {ch:12,r:'lions',m:'race',n:3,k:0.87,name:'On Safari',tip:'Hold the outside line in the long bends and let the bank carry you.'},
 {ch:12,r:'tulip',m:'time',name:'Full Bloom',tip:'Flat out nearly all the way. Save nitro for the straight before the wings.'},
 {ch:12,r:'mills',m:'race',n:4,k:0.9,name:'Dutch Wind',tip:'Watch the wrecking balls swing twice before you go through.'},
 {ch:12,r:'marble',m:'race',n:4,k:0.91,name:'Sea View',tip:'Keep your speed up on both walls. Slow cars slide down.'},
 {ch:12,r:'acacia',m:'drift',name:'Dust and Sunset',tip:'The swerves after the double loop make the longest chain.'},
 {ch:12,r:'olive',m:'time',name:'Hairpin Harvest',tip:'Brake in a straight line, turn once, then full throttle.'},
 {ch:12,r:'lions',m:'clock',name:'Outrun the Sun',tip:'The waves and the loop pay extra seconds. Hit both clean.'},
 {ch:12,r:'mills',m:'race',n:5,k:0.95,name:'Windmill Final',tip:'Two spirals. Stay on the inside of both.'},
 {ch:13,r:'bamboo',m:'race',n:3,k:0.88,name:'Green Tunnel',tip:'Tight bends all the way. Slow in, fast out.'},
 {ch:13,r:'glowcap',m:'time',name:'Follow the Glow',tip:'Stay on the gas over the big drop and keep the wheel straight.'},
 {ch:13,r:'mist',m:'race',n:4,k:0.92,name:'Lantern Run',tip:'The lanterns on the wall show you where the road bends.'},
 {ch:13,r:'cavern',m:'race',n:4,k:0.92,name:'Going Under',tip:'You drive upside down for a while. Speed keeps you up.'},
 {ch:13,r:'spores',m:'drift',name:'Spore Drift',tip:'Start the slide early in the big banked bends.'},
 {ch:13,r:'shaft',m:'time',name:'Gold Rush',tip:'The spiral up is long. Use nitro as soon as you leave it.'},
 {ch:13,r:'glowcap',m:'clock',name:'Lights Out Soon',tip:'The corkscrew and the drop give the most time back.'},
 {ch:13,r:'cavern',m:'race',n:5,k:0.96,name:'Mountain Heart',tip:'Rivals brake for the tunnel. You do not have to.'},
 {ch:14,r:'sugar',m:'race',n:3,k:0.88,name:'Sugar Rush Hour',tip:'The bumps throw you up. Land straight before the next one.'},
 {ch:14,r:'mars',m:'race',n:4,k:0.92,name:'First on Mars',tip:'Both pads, then the giant jump. Do not steer in the air.'},
 {ch:14,r:'lolly',m:'time',name:'Sweet Tooth',tip:'The double corkscrew needs speed. Do not lift before it.'},
 {ch:14,r:'marble',m:'drift',name:'Temple Slide',tip:'Link the bends along the coast into one chain.'},
 {ch:14,r:'phobos',m:'race',n:4,k:0.94,name:'Two Moon Race',tip:'The wings lean left and right. Stay in the middle of the road.'},
 {ch:14,r:'mars',m:'clock',name:'Last Oxygen',tip:'The giant loop pays well. Take it every lap.'},
 {ch:14,r:'lolly',m:'race',n:5,k:0.96,name:'Candy Crown',tip:'Two kinds of loop on one lap. Hit every pad.'},
 {ch:14,r:'phobos',m:'race',n:5,k:0.98,name:'Far Side of Mars',tip:'The fastest rivals so far. One clean lap wins it.'},
 {ch:15,r:'pocket',m:'race',n:3,k:0.88,name:'Blink and Miss It',tip:'Five tiny laps. The inside line wins it.'},
 {ch:15,r:'runway',m:'race',n:5,k:0.9,name:'Wide Open',tip:'There is room for everybody. Use the whole road and cut the bends.'},
 {ch:15,r:'coaster',m:'time',name:'Hold Your Stomach',tip:'Stay on the gas over the hills. The car floats, then settles.'},
 {ch:15,r:'needle',m:'race',n:3,k:0.9,name:'Thread the Needle',tip:'You cannot pass just anywhere. Wait for a straight and use nitro.'},
 {ch:15,r:'leap',m:'race',n:4,k:0.92,name:'Mind the Gap',tip:'Keep the car straight before each jump and let it fly.'},
 {ch:15,r:'plunge',m:'race',n:4,k:0.93,name:'Over the Edge',tip:'Do not brake on the way down. The road catches you.'},
 {ch:15,r:'knot',m:'time',name:'Untie Me',tip:'The road crosses itself all the time. Watch the arrow, not the other roads.'},
 {ch:15,r:'avalanche',m:'drift',name:'Snow Slide',tip:'Start one long slide in the swerves after the slope.'},
 {ch:15,r:'flip',m:'race',n:4,k:0.95,name:'Wrong Way Up',tip:'Speed keeps you on the ceiling. Never lift up there.'},
 {ch:15,r:'marathon',m:'race',n:5,k:0.97,name:'The Long Way Home',tip:'One lap, almost eight kilometres. Save your nitro for the end.'}];
/* a full grid: two more rivals than each line above says, seven at most. The quickest one stays as quick */for(const l of LEVELS)if(l.n)l.n=Math.min(7,l.n+2);
// A race is short: about a kilometre and a half a minute, so one lap of most circuits. Endurance (long) is the full number of laps.
export const shortLaps=r=>r.ring&&!r.park&&r.laps>1?clamp(Math.round(3600/r.lap),1,r.laps):r.laps||1;
export const shortRace=o=>o.mode==='race'&&!o.ko&&!o.long&&!o.rep&&!o.ev;
// the last race of a part of the career stays long
for(const n of['Frontier Final','Windmill Final','Candy Crown','The Long Way Home']){const l=LEVELS.find(l=>l.name===n);if(l)l.long=1}
for(const l of LEVELS)if(l.m==='race'&&!l.laps)l.laps=l.long?routeOf(l.r).laps:shortLaps(routeOf(l.r));
export const lvRoute=l=>{const r=routeOf(l.r);return l.laps?{...r,laps:l.laps}:r};
// The race for new players became the first event, so every later event moved up by one. Results of older saved games move along once.
if(S.ord!==1){for(const n of['best','friends','old']){const B=S[n];if(!B)continue;const N={};for(const k in B){const m=/^(\w+\|race\|)(\d+)$/.exec(k);N[m?m[1]+(+m[2]+1):k]=B[k]}S[n]=N}S.ord=1;save()}
const speedOf=r=>r.lap*r.laps/recorded(r),clockGoals=r=>CF.map(t=>Math.round(speedOf(r)*t/100)*100);
// eight gates a lap. Each gives a bit less time than a quick driver needs, and slightly less every time.
export const CLOCK={start:25,gates:8,add:(r,n)=>r.lap/8/speedOf(r)*1.017*(r.id==='jungle'?1.1:1)*Math.max(.45,.95-.012*n)};/* the jungle climbs right after the start */
export const MEDALS=['Bronze','Silver','Gold'];
export const goals=(id,mode,lv)=>lv?.goal||(mode==='race'?[3,2,1]:mode==='clock'?clockGoals(routeOf(id)):routeOf(id)[mode]);
export const medal=(id,mode,run,lv)=>{if(!run)return 0;const t=goals(id,mode,lv);return t.filter(v=>mode==='stunt'?run.pts>=v:mode==='drift'?run.score>=v:mode==='clock'?run.far>=v:mode==='race'?run.pos<=v:run.time<=v).length};
export const dirOf=r=>r.s1>r.s0?1:-1, lenOf=r=>r.ring?r.lap*r.laps:Math.abs(r.s1-r.s0);
export const progress=(r,s)=>(s-r.s0)*dirOf(r);
// starting grid: two abreast, rows behind the line
export function gridSlot(track,r,slot){const d=dirOf(r),row=Math.floor(slot/2),s=r.s0-d*(6+row*8),a=track.at(s),t=slot%2?-1.9:1.9;const h=a.h+(d<0?Math.PI:0);const y2=track.at(s+d*2).y,y1=track.at(s-d*2).y;return{x:a.x+Math.cos(a.h)*t,y:a.y+.05,z:a.z-Math.sin(a.h)*t,h,pitch:Math.atan2(y2-y1,4),s}}
export function onRoad(track,s,d,t=0){const a=track.at(s),y2=track.at(s+d*2).y,y1=track.at(s-d*2).y;return{x:a.x+Math.cos(a.h)*t,y:a.y+.05,z:a.z-Math.sin(a.h)*t,h:a.h+(d<0?Math.PI:0),pitch:Math.atan2(y2-y1,4),s}}
// Computer driver used for the pace ghost and for tests.
export class Driver{
 constructor(track,r,car,grip=1,skill=1){this.T=track;this.r=r;this.d=dirOf(r);const n=track.n,d=this.d;const a=car.s.mu[0]*9.81*grip*.72*skill,V=this.V=new Float64Array(n);for(let i=0;i<n;i++){let k=0;for(let j=-2;j<=2;j++)k=Math.max(k,Math.abs(track.K[clamp(i+j,0,n-1)]));V[i]=Math.min(70,Math.sqrt(a/Math.max(k,1e-4)))}
  const dec=6.2*grip*skill;if(d>0)for(let i=n-2;i>=0;i--)V[i]=Math.min(V[i],Math.sqrt(V[i+1]**2+2*dec*STEP));else for(let i=1;i<n;i++)V[i]=Math.min(V[i],Math.sqrt(V[i-1]**2+2*dec*STEP))}
 input(c,drift=0){const T=this.T,d=this.d,o=T.project(c.p[0],c.p[2],this.i??-1);this.i=o.i;const s=o.s,sp=c.speed,la=5+sp*.42;let k=0;for(let j=0;j<4;j++)k+=T.K[clamp(Math.round((s+d*(la*.6+j*4))/STEP),0,T.n-1)]*d/4;const off=clamp(k*38,-1.5,1.5)*d;const A=T.at(s+d*la);const x=A.x+Math.cos(A.h)*off,z=A.z-Math.sin(A.h)*off;const vh=Math.atan2(c.v[0],c.v[2]),fh=Math.atan2(c.fwd[0],c.fwd[2]);const th=Math.atan2(x-c.p[0],z-c.p[2]);const W=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const D=this.D||(this.D=c.s.super?{vm:1.3,k:30,pe:5,d:.9,th:.012}:{vm:1.2,k:24,pe:6,d:1.5,th:.012});const v=this.V[clamp(o.i+d*2,0,T.n-1)]*(drift?D.vm:1);
  if(!drift){const e=W(th-fh);const lim=Math.min(c.s.steer,Math.atan((c.s.wb[0]+c.s.wb[1])*13/Math.max(sp*sp,9))+.185);return{steer:clamp(e*1.9/lim*.55,-1,1),throttle:sp<v?clamp((v-sp)*.6,.15,1)*(Math.abs(c.beta)>.16?.35:1):0,brake:sp>v+.6?clamp((sp-v)*.35,0,1):0,hb:false,analog:true}}
  // drifting like a player: hold the drift key through each corner and steer tighter or wider to keep the slide on the road
  const n=T.n,Kat=q=>{let k=0;for(let j=-3;j<=3;j++)k+=T.K[clamp(Math.round(q/STEP)+j,0,n-1)]*d/7;return k},la2=6+sp*.45,A2=T.at(s+d*la2),ins=clamp(Kat(s+d*la2)*30,-1.3,1.3)*d;const pe=W(Math.atan2(A2.x+Math.cos(A2.h)*ins-c.p[0],A2.z-Math.sin(A2.h)*ins-c.p[2])-(sp>3?vh:fh)),want=2*Math.sin(pe)/la2*sp,e=want-c.wc;
  const lat=c.s.mu[0]*9.81*.72*(D.g||.9);let vm=70;for(let m=0;m<70;m+=4)vm=Math.min(vm,Math.sqrt(lat/Math.max(Math.abs(Kat(s+d*m)),1e-3)+11*m));const kn=Kat(s+d*(4+sp*.25)),start=Math.abs(kn)>.012&&!c.dr&&sp>11&&want*kn>0;
  this.hT=start?.2:Math.max(0,(this.hT||0)-1/240);const key=c.dr&&!this.hT?(e>.1?1:e<-.1?-1:e*8):start||this.hT?Math.sign(kn):clamp(e*5,-1,1);this.ks=(this.ks||0)+(key-(this.ks||0))*(1-Math.exp(-8/240));this.pw=((this.pw||0)+1/240)%.33;
  return{steer:this.ks,throttle:sp<vm?1:c.dr&&sp<vm*1.12&&this.pw>.16?1:0,brake:sp>vm*1.12+1?1:0,hb:start||this.hT>0||c.dr>0&&(Math.abs(kn)>.009||Math.abs(Kat(s+d*sp*.7))>.012),analog:false}}
}
