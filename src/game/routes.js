import {STEP} from '../world/track.js';import {clamp} from '../core/util.js';import {CIRCUITS} from '../world/ring.js';
// s0/s1 are metres along the pass; a route with s1<s0 is driven downhill.
export const ROUTES=[
 {id:'cedar',name:'Cedar Climb',s0:60,s1:1560,weather:'golden',text:'Two hairpins and a fast run through the trees.',drift:[2500,7000,14000],time:[58,50,46]},
 {id:'hairpin',name:'Hairpin Run',s0:3000,s1:1000,weather:'day',text:'Downhill. Brake early, the corners tighten.',drift:[5000,13000,26000],time:[76,66,60]},
 {id:'mountain',name:'Mountain Drift',s0:60,s1:5860,weather:'golden',text:'The whole pass, bottom to top.',drift:[10000,26000,50000],time:[220,191,174]},
 {id:'night',name:'Night Descent',s0:5900,s1:3400,weather:'night',text:'Headlights, wet leaves and no second chances.',drift:[7000,18000,36000],time:[94,81,74]}
];
// stunt circuits: closed laps, len is one lap in metres
const RL={neon:[3050,'neon',[209,181,165]],tide:[3752,'neon',[247,214,195]],crown:[4678,'day',[299,259,236]],pier:[2284,'night',[274,237,217]],foundry:[2862,'overcast',[200,173,158]],skyline:[4274,'dusk',[291,252,230]],lagoon:[3524,'golden',[219,190,174]],twins:[2540,'day',[281,243,222]],docks:[2282,'golden',[183,159,145]],works:[2096,'dusk',[275,238,218]]};
export const RINGS=CIRCUITS.map(c=>({id:c.id,name:c.name,ring:true,laps:c.laps,lap:RL[c.id][0],weather:RL[c.id][1],text:c.text,drift:[4000,11000,24000],time:RL[c.id][2]}));
export const ALL=[...RINGS,...ROUTES];
export const routeOf=id=>ALL.find(r=>r.id===id)||ROUTES[0];
// The career. id never changes, because saved race results use it. Every level states one clear goal; k is the pace of the quickest rival (1 = the computer's best lap).
// Later levels in a chapter raise the pace or add rivals, and each chapter opens with an easier one in a new skill.
export const CHAPTERS=['First laps','Finding grip','Ramps and air','Street circuits','Big stunts','The pass at night','New ground','Beat the clock','Drift school','Neon nights'];
export const LEVELS=[
 {id:0,ch:0,r:'cedar',m:'time',name:'First Drive',tip:'Brake before the hairpins, then use full throttle once the car points at the exit.'},
 {id:34,ch:0,r:'works',m:'time',name:'Ramp School',tip:'The side ramps sit on the outside of the corners. Run wide on the way out and you are already lined up.'},
 {id:2,ch:0,r:'twins',m:'race',n:3,k:.80,name:'Loop the Loop',tip:'Stay on the boost pads before each loop and hold the throttle all the way round.'},
 {id:3,ch:1,r:'cedar',m:'drift',name:'Side On',tip:'Turn, then hold Space to slide. Steer to change the line, let go of Space to straighten up.'},
 {id:4,ch:1,r:'docks',m:'drift',goal:[5500,13000,23000],name:'Harbor Slide',tip:'Link one corner to the next. The multiplier only grows while the chain is alive.'},
 {id:5,ch:1,r:'works',m:'race',n:3,k:.84,name:'Shift Change',tip:'Short straights: brake late, turn once, and use nitro only when the car is straight.'},
 {id:35,ch:2,r:'docks',m:'race',n:5,k:.86,name:'Harbor Hop',tip:'In the air, tap Space for a spin, with A or D for a roll, with S for a backflip. Each one refills nitro.'},
 {id:36,ch:2,r:'skyline',m:'time',name:'Air Traffic',tip:'Weave through the strips in the corkscrews. Hit them all and the way out throws you forward.'},
 {id:8,ch:2,r:'lagoon',m:'race',n:3,k:.87,name:'Three Jumps',tip:'Hit each pad straight. Land with the wheels pointing down the road.'},
 {id:9,ch:3,r:'docks',m:'race',n:4,k:.90,name:'Dockside',tip:'The wide exits reward an early throttle.'},
 {id:10,ch:3,r:'works',m:'drift',goal:[7500,18000,32000],name:'Pipe Dream',tip:'Seventeen corners. Swing from left to right and never let the chain drop.'},
 {id:11,ch:3,r:'hairpin',m:'time',name:'Hairpin Run',tip:'Downhill the brakes need longer. Lift early.'},
 {id:12,ch:4,r:'skyline',m:'race',n:4,k:.90,name:'Skyline',tip:'The esses decide this one. Give up the first corner to be straight for the last.'},
 {id:37,ch:4,r:'pier',m:'race',n:5,k:.90,name:'Pier Pressure',tip:'Rivals stay on the road. Take the ramps, spin, and pass them with the nitro you earned.'},
 {id:14,ch:4,r:'twins',m:'race',n:4,k:.92,name:'Twin Loops Final',tip:'Save nitro for the straight after the second loop.'},
 {id:15,ch:5,r:'night',m:'time',name:'Night Descent',tip:'Wet leaves outside the racing line. Stay in the dry tracks.'},
 {id:16,ch:5,r:'mountain',m:'drift',name:'Mountain Drift',tip:'Six kilometres. Bank a chain before a corner you are unsure of.'},
 {id:17,ch:5,r:'skyline',m:'race',n:5,k:.945,name:'Frontier Final',tip:'Every rival is on the limit here. A clean run beats a wild one.'},
 {id:18,ch:6,r:'foundry',m:'race',n:4,k:.88,name:'Foundry Drop',tip:'Brake before the tunnel ends. The road drops and turns right after it.'},
 {id:19,ch:6,r:'pier',m:'drift',goal:[7000,17000,30000],name:'Pier After Dark',tip:'Swing through the swerves without lifting. Barrels cost nothing and give back nitro.'},
 {id:20,ch:6,r:'crown',m:'race',n:5,k:.92,name:'Triple Crown',tip:'Hit every pad before the three loops, and stay straight over the big jump.'},
 {id:21,ch:7,r:'docks',m:'clock',name:'Ticking Docks',tip:'Every gate adds time, but never quite enough. Drift, jump and hit barrels to earn the rest.'},
 {id:22,ch:7,r:'foundry',m:'clock',name:'Overtime',tip:'Bank a drift before the next corner. A lost chain earns nothing.'},
 {id:38,ch:7,r:'tide',m:'clock',name:'High Tide',tip:'Tricks and loops pay in seconds. Take every ramp you can.'},
 {id:24,ch:7,r:'crown',m:'clock',name:'Three Loops to Go',tip:'Long flights pay well here. Use nitro on the climbs.'},
 {id:25,ch:8,r:'twins',m:'drift',name:'Tight and Twisty',tip:'Small, slow slides count too. Keep the chain alive for the multiplier.'},
 {id:26,ch:8,r:'lagoon',m:'drift',name:'Lagoon Slalom',tip:'Keep Space held and swing the wheel the other way: the slide swaps sides.'},
 {id:27,ch:8,r:'skyline',m:'drift',name:'Sideways Skyline',tip:'The esses are one long drift if you never lift.'},
 {id:28,ch:8,r:'crown',m:'drift',goal:[5000,14000,30000],name:'Crown Drifter',tip:'Save the biggest angle for the widest corners.'},
 {id:29,ch:9,r:'neon',m:'race',n:3,k:.86,name:'City Lights',tip:'Straighten up before the loop. The pad gives you all the speed you need.'},
 {id:30,ch:9,r:'tide',m:'time',name:'Midnight Tide',tip:'The spiral drops ten metres. Stay on the inside and let the bank carry you.'},
 {id:31,ch:9,r:'neon',m:'drift',name:'Neon Slide',tip:'The three swerves near the end of the lap link into one long drift.'},
 {id:32,ch:9,r:'tide',m:'race',n:5,k:.92,name:'Black Water',tip:'Keep the car straight over the jump. The corkscrew starts soon after you land.'},
 {id:33,ch:9,r:'neon',m:'clock',name:'Lights Out',tip:'Drift the esses for extra seconds before the long jump.'}];
// Beat the clock: metres to reach for each medal, from how fast the course is
const clockGoals=r=>{const v=r.lap*r.laps/r.time[2];return[50,105,190].map(t=>Math.round(v*t/100)*100)};
// eight gates a lap. Each gives a bit less time than a quick driver needs, and slightly less every time.
export const CLOCK={start:25,gates:8,add:(r,n)=>r.lap/8/(r.lap*r.laps/r.time[2])*Math.max(.45,.95-.012*n)};
export const MEDALS=['Bronze','Silver','Gold'];
export const goals=(id,mode,lv)=>lv?.goal||(mode==='race'?[3,2,1]:mode==='clock'?clockGoals(routeOf(id)):routeOf(id)[mode]);
export const medal=(id,mode,run,lv)=>{if(!run)return 0;const t=goals(id,mode,lv);return t.filter(v=>mode==='drift'?run.score>=v:mode==='clock'?run.far>=v:mode==='race'?run.pos<=v:run.time<=v).length};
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
