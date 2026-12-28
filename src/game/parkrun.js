// A round in Stunt World: what counts, the letters, the goals and the clock. The chain itself is the same Combo as on the circuits.
import {Bullseye} from './bullseye.js';import {BASICS,BPAY} from './tutor.js';import {PARKS as LAY,lift} from '../world/park.js';import {S} from './store.js';import {clamp} from '../core/util.js';
export const ROUND=180,LETTER=500,WORD=3000;
const ALLF=[...LAY.stunt.FEATS,...LAY.roofs.FEATS],NAMES=new Set(ALLF.map(f=>f.name)),GAP=Object.fromEntries(ALLF.filter(f=>f.g).map(f=>[f.name,f.g]));
// big combos made of different things in ONE chain. T: what is in the chain so far, one entry each: a ramp name, 'loop', 'trick', 'drift', 'long'
const cnt=(T,k)=>T.filter(x=>x===k).length,ramps=T=>new Set(T.filter(x=>NAMES.has(x))).size,gaps=T=>new Set(T.filter(x=>GAP[x])).size;
const LINES_=[
 ['Rollercoaster','Three loops',600,T=>cnt(T,'loop')>2],
 ['Dizzy spell','Six loops',1500,T=>cnt(T,'loop')>5],
 ['Gap hunter','Two different gaps',500,T=>gaps(T)>1],
 ['Sky bridge','Three different gaps',1000,T=>gaps(T)>2],
 ['Double eruption','The Volcano and The Crater',800,T=>T.includes('The Volcano')&&T.includes('The Crater')],
 ['Full house','A loop, a ramp, a drift and a trick',700,T=>T.includes('loop')&&T.includes('drift')&&T.includes('trick')&&ramps(T)>0],
 ['Island hopper','Five different ramps',1200,T=>ramps(T)>4],
 ['Astronaut','Three jumps of 3 seconds each',900,T=>cnt(T,'long')>2],
 ['Trick storm','Twelve tricks',900,T=>cnt(T,'trick')>11],
 ['Unstoppable','Twenty-five links',2000,(T,n)=>n>24]];
const roofs=T=>new Set(T.filter(x=>x[0]==='#')).size;
const pickL=(...n)=>LINES_.filter(l=>n.includes(l[0]));
const SKY=[['Roof runner','Land on three different roofs',600,T=>roofs(T)>2],['City tour','Land on six different roofs',2000,T=>roofs(T)>5],['Night shift','Cross three different streets',900,T=>gaps(T)>2],['There and back','To the tower and back again',1500,T=>T.includes('Leap of faith')&&T.includes('The way back')],['Penthouse','A loop, a street and a trick',500,T=>T.includes('loop')&&T.includes('trick')&&gaps(T)>0],...pickL('Astronaut').map(l=>['Moonwalk',...l.slice(1)]),...pickL('Trick storm').map(l=>['Trick shower','Fifteen tricks',1300,T=>cnt(T,'trick')>14])];
export const linesOf=id=>id==='roofs'?SKY:LINES_;export const LINES=LINES_;
export const doneLines=()=>S.park&&typeof S.park==='object'&&S.park.lines||{};
// fourteen goals, each pays credits once. ok(run) looks at the round so far
const GOALS_=[
 {id:'loops',n:'Round and round',d:'Drive three different loops in one round',cr:300,ok:p=>p.loops.size>2},
 {id:'mega',n:'Over the Mega gap',d:'Jump the Mega gap from side to side',cr:300,ok:p=>p.done.has('Mega gap')},
 {id:'crater',n:'Eruption',d:'Do a trick in a jump off the Volcano',cr:400,ok:p=>p.crater},
 {id:'chain',n:'Long chain',d:'Reach combo x12',cr:500,ok:p=>p.mult>11},
 {id:'letters',n:'Spell it',d:'Collect S, T, U, N and T in one round',cr:600,ok:p=>p.got.size===5},
 {id:'air',n:'Hang time',d:'Stay in the air for 4 seconds',cr:500,ok:p=>p.long>=4},
 {id:'ten',n:'Trick machine',d:'Land 25 tricks in one round',cr:400,ok:p=>p.g.tricks>24},
 {id:'drift',n:'Smoke on the floor',d:'One drift worth 2,000 points',cr:400,ok:p=>p.slide>=2000},
 {id:'tour',n:'Grand tour',d:'Use 10 different ramps and 3 loops in one round',cr:1200,ok:p=>p.loops.size>2&&p.done.size>9},
 {id:'alley',n:'Loop alley',d:'Drive the three loops in a row without a break',cr:600,ok:p=>p.row>2},
 {id:'giant',n:'Meet the giant',d:'Drive the giant loop',cr:400,ok:p=>p.loops.has(6)},
 {id:'giga',n:'Over the Giga gap',d:'Jump the 90 metre gap',cr:700,ok:p=>p.done.has('Giga gap')},
 {id:'lines',n:'Combo artist',d:'Land 4 different park combos in one round',cr:1500,ok:p=>p.lines.size>3},
 {id:'big',n:'Showstopper',d:'Land one combo worth 40,000 points',cr:1500,ok:p=>p.g.cb.best>=40000}];
const SKYG=[
 {id:'r-first',n:'First crossing',d:'Jump over a street to another roof',cr:200,ok:p=>p.roofs.size>1},
 {id:'r-streets',n:'All four streets',d:'Jump over all four streets in one round',cr:600,ok:p=>['First Street','Second Street','Canal Street','Market Street'].every(n=>p.done.has(n))},
 {id:'r-leap',n:'Leap of faith',d:'Jump to the tower behind the north roof',cr:500,ok:p=>p.done.has('Leap of faith')},
 {id:'r-back',n:'Home again',d:'Jump back from the tower',cr:600,ok:p=>p.done.has('The way back')},
 {id:'r-loops',n:'Loops in the sky',d:'Drive three different loops in one round',cr:500,ok:p=>p.loops.size>2},
 {id:'r-word',n:'Written in the sky',d:'Collect R, O, O, F and S in one round',cr:800,ok:p=>p.got.size===5},
 {id:'r-clean',n:'Never look down',d:'Finish a round with 15,000 points and no fall',cr:900,ok:p=>p.over>0&&!p.g.falls&&p.score>=15000},
 {id:'r-tour',n:'Know the city',d:'Land on all ten roofs in one round',cr:1500,ok:p=>p.roofs.size>9},
 {id:'r-lines',n:'City artist',d:'Land 3 different park combos in one round',cr:1200,ok:p=>p.lines.size>2},
 {id:'r-big',n:'Headline news',d:'Land one combo worth 20,000 points',cr:1500,ok:p=>p.g.cb.best>=20000}];
export const goalsOf=id=>id==='roofs'?SKYG:GOALS_;export const GOALS=GOALS_;
// the daily park challenge has a twist: one kind of stunt pays double, or only the best single combo counts
export const TWIST={loops:['Loop day','Every loop pays double'],tricks:['Trick day','Every trick pays double'],gaps:['Jump day','Every jump pays double'],drift:['Drift day','Every drift pays double'],one:['One shot','Only your best single combo counts']};
export const doneGoals=()=>S.park&&typeof S.park==='object'&&S.park.goals||{};
export class ParkRun{
 constructor(g){this.g=g;this.P=g.world.P;this.tw=g.o.tw||'';this.roofs=new Set();this.rf=-1;this.LN=linesOf(this.P.id);this.sc=g.o.school!=null?new School(this,g.o.school,g.o.basics):null;this.sent=-1;this.st=0;this.got=new Set();this.done=new Set();this.loops=new Set();this.times={};this.mult=0;this.long=0;this.slide=0;this.crater=false;this.bank=0;this.from='';this.over=0;this.lines=new Set();this.chain=[];this.hot=new Set();this.row=0;this.lt=-99;g.cb.w=9;g.cb.mx=12;this.last=6;this.new=[];const had=doneGoals();this.open=g.o.bull?[]:goalsOf(this.P.id).filter(q=>!had[q.id]);g.world.bull?.dispose();this.bs=g.o.bull?new Bullseye(this):null;for(const s of g.world.lt||[])s.visible=!this.bs}
 // the wheels leave the ground: which ramp was it?
 up(c){if(c.stick)return;const[x,,z]=c.p;let b=null,h=.5;for(const f of this.P.FEATS){const q=lift(f,x-c.v[0]*.05,z-c.v[2]*.05);if(q>h){h=q;b=f}}this.from=b?.name||'';this.x=x;this.z=z;this.tr=this.g.tricks}
 // back on the wheels after T seconds. A ramp pays less each time it is used again
 down(c,T){if(this.bs)return this.bs.down(T);if(c.stick||T<.6)return;const g=this.g,n=this.from;this.from='';if(T>=3)this.put('long');this.long=Math.max(this.long,T);const far=Math.hypot(c.p[0]-this.x,c.p[2]-this.z),ok=n&&(!GAP[n]||far>GAP[n]*.9);let pts=T*110;if(ok){const k=this.times[n]=(this.times[n]||0)+1;pts+=(GAP[n]?GAP[n]*5:120)/k;this.done.add(n);this.put(n);if(n==='The Volcano'&&(g.tricks>this.tr||c.tr))this.crater=true}if(this.tw==='gaps')pts*=2;pts=Math.round(pts/10)*10;this.sc?.did('jump',T);g.cb.add(pts);g.on('jump',{name:ok?n:'',T,far,pts})}
 // out of a loop at full speed
 loop(i){const k=this.times['l'+i]=(this.times['l'+i]||0)+1;this.loops.add(i);const t=this.g.t;const A=this.P.alley,al=A&&i>=A[0]&&i<=A[1];this.row=al&&t-this.lt<7&&this.li!==i?this.row+1:al?1:0;this.sc?.did('loop');this.li=i;this.lt=t;this.put('loop');this.g.cb.add(Math.round((i===this.P.giant?40:20)*(this.tw==='loops'?2:1)/k)*10)}
 // one more thing in the running chain; a list that ended starts again
 put(k){const c=this.g.cb;if(!c.n){this.chain=[];this.hot.clear()}this.chain.push(k)}
 look(){const c=this.g.cb;if(!c.n){if(this.chain.length&&!this.g.car.air){this.chain=[];this.hot.clear()}return}for(const[n,d,p,ok]of this.LN)if(!this.hot.has(n)&&ok(this.chain,c.n)){this.hot.add(n);this.lines.add(n);c.add(p);this.g.on('line',{n,p,mult:c.mult});break}}
 get score(){if(this.bs)return this.bs.score;const c=this.g.cb;return this.tw==='one'?c.best:c.total}
 get pts(){if(this.bs)return this.bs.score;const c=this.g.cb;return this.tw==='one'?Math.max(c.best,c.worth):c.total+c.worth}
 // roofs: which one the car stands on, and what happens to a car that misses
 sky(c){const g=this.g,W=g.world,r=W.roof(c.p[0],c.p[2]),i=r?this.P.roofs.indexOf(r):-1;if(i>=0&&!c.air&&!c.stick&&c.p[1]>r.y-.5){if(i!==this.rf){this.rf=i;this.roofs.add(i);if(g.cb.n)this.chain.push('#'+i)}return}if(i>=0&&c.p[1]>r.y-1)return;let y=this.rf>=0?this.P.roofs[this.rf].y:0;for(const q of this.P.roofs)if(Math.abs(c.p[0]-q.x)<q.a+45&&Math.abs(c.p[2]-q.z)<q.b+45)y=Math.min(y,q.y);if(c.p[1]<y-13){g.falls++;c.tr=null;g.airMax=0;this.from='';g.on('fall','Missed the roof');g.back2(12)}}
 // once per picture. Returns true when the round is over
 tell(dt){const g=this.g;if(g.o.net&&(this.st-=dt)<=0){this.st=.4;const v=this.pts;if(v!==this.sent){this.sent=v;g.net.send({t:'pts',v})}}}
 step(dt){const g=this.g,c=g.car,d=g.score.total;if(this.bs){this.tell(dt);return this.bs.step(dt)}if(this.P.roofs)this.sky(c);this.sc?.step(dt);
  /* friends see the points as they come */this.tell(dt);
  if(d>this.bank){const v=d-this.bank;this.bank=d;this.slide=Math.max(this.slide,v);if(v>=150)this.put('drift');if(v>=150){g.cb.add(Math.min(500,Math.round(v/60)*10)*(this.tw==='drift'?2:1));this.sc?.did('drift')}}
  if(g.tricks>(this.tn||0)){for(let i=this.tn||0;i<g.tricks;i++){this.chain.push('trick');this.sc?.did('trick')}this.tn=g.tricks}this.look();if(g.cb.n)this.mult=Math.max(this.mult,g.cb.mult);
  this.P.LETTERS.forEach(([l,x,y,z],i)=>{if(this.got.has(i)||Math.hypot(c.p[0]-x,(c.p[1]-y)*.8,c.p[2]-z)>4.6)return;this.got.add(i);const s=g.world.lt?.[i];if(s)s.visible=false;const all=this.got.size===5;if(!g.o.free)g.cb.total+=LETTER+(all?WORD:0);c.nitro=1;g.on('letter',{l,n:this.got.size,all});if(all&&g.o.free){this.got.clear();for(const q of g.world.lt||[])q.visible=true}});
  if(g.o.free)return false;for(const q of this.open)if(!q.hit&&!this.new.includes(q)&&q.ok(this)){this.new.push(q);g.on('goal',q)}
  /* with friends everybody has the same clock */g.left=g.o.net?Math.max(0,ROUND-(g.net.now()-g.goAt)/1000):Math.max(0,g.left-Math.min(dt,.1));const n=Math.ceil(g.left);if(n<this.last&&n>0&&n<=5)g.audio.play('ui.tick',.6,1,{ui:1});this.last=n||this.last;if(g.left>0)return false;
  /* a jump, a trick or a loop that has begun may still end */if(!this.over)g.on('late');this.over+=dt;return!(c.air||c.tr||c.stick)||this.over>5}
 // the last combo is in: pay for the goals of this round
 end(){this.over=1;for(const q of this.open)if(!this.new.includes(q)&&q.ok(this))this.new.push(q);if(this.new.length){const P=S.park&&typeof S.park==='object'?S.park:S.park={};P.goals={...P.goals};for(const q of this.new){P.goals[q.id]=1;S.cr+=q.cr}}const L=[...this.lines],had=doneLines(),fresh=L.filter(n=>!had[n]);if(L.length){const P=S.park&&typeof S.park==='object'?S.park:S.park={};P.lines={...P.lines};for(const n of L)P.lines[n]=(P.lines[n]||0)+1;S.cr+=fresh.length*250}return{lines:L,fresh,goals:this.new,got:[...this.got],ramps:this.done.size+this.loops.size,mult:this.mult,long:this.long}}
}
// the computer's way through the park, for tests and pictures: over every ramp and through both loops
const SCHOOL_AT=[[0,-184,0],[0,-184,0],[24,72,90],[-60,-150,90],[0,-184,0]];
export const LESSONS=[
 {id:'jump',n:'Jump',say:{k:'Hold {up} and drive straight over the ramp',g:'Hold <kbd>RT</kbd> and drive straight over the ramp',t:'Hold Gas and drive straight over the ramp'}},
 {id:'trick',n:'Flip',say:{k:'In the air, hold {down} and tap {hb}',g:'In the air, hold <kbd>LT</kbd> and tap <kbd>A</kbd>',t:'In the air, tap Brake'}},
 {id:'loop',n:'Loop',say:{k:'Hold {up} all the way round the loop',g:'Hold <kbd>RT</kbd> all the way round the loop',t:'Hold Gas all the way round the loop'}},
 {id:'drift',n:'Drift',say:{k:'Get fast, then hold {hb} and steer for two seconds',g:'Get fast, then hold <kbd>A</kbd> and steer for two seconds',t:'Get fast, then steer and hold Brake for two seconds'}},
 {id:'combo',n:'Combo',say:{k:'Do stunts without a long break until you reach combo x4',g:'Do stunts without a long break until you reach combo x4',t:'Do stunts without a long break until you reach combo x4'}}];
export const learnt=()=>S.park&&typeof S.park==='object'&&S.park.school||{};export const PAYS=300;
// one lesson after the other. A lesson starts at the right place and ends as soon as the stunt has worked once
class School{constructor(p,i,basics){this.p=p;this.i=i;this.t=0;this.ok=0;this.cr=0;this.f=0;this.m={};this.basics=basics;this.L=basics?BASICS:LESSONS}
 get now(){return this.L[this.i]}
 place(){const g=this.p.g,L=this.now,[x,z,a]=L.at||SCHOOL_AT[this.i];g.car.tr=null;g.cb.clear();g.dropChain();g.world.put(g.car,x,z,a*Math.PI/180);g.settle();g.car.nitro=L.tank??1;g.car.nx=0;g.airMax=0;g.snap=true;this.t=0;this.ok=0;this.f=0;this.m={}}
 did(k,T=0){const L=this.now;if(!this.ok&&(L?.did||L?.id)===k&&(k!=='jump'||T>=1))this.pass()}
 pass(){const g=this.p.g,L=this.now,P=S.park&&typeof S.park==='object'?S.park:S.park={};let c=0;P.school||={};if(!P.school[L.id]){P.school[L.id]=1;c=this.basics?BPAY:PAYS;S.cr+=c;this.cr+=c}this.f=1;this.ok=this.basics?1.7:2.4;g.on('lesson',{n:L.n,cr:c,i:this.i,last:this.i===this.L.length-1})}
 skip(){if(!this.ok)this.ok=.01}
 step(dt){this.t+=dt;const g=this.p.g,L=this.now;if(!this.ok){if(L.go){this.f=Math.max(this.f,Math.min(1,L.go(g,dt,this.m)));if(this.f>=1)this.pass()}else if(L.id==='combo'&&g.cb.mult>=4)this.pass();return}/* the stunt may end first */if((this.ok-=dt)>0||g.car.stick)return;this.i++;if(this.i>=this.L.length){this.i=this.L.length-1;this.ok=1e9;g.on('school',this.cr);return}this.place()}}
export const TOUR=[[0,-150],[0,-40],[0,0],[0,60],[0,150],[30,268],[0,268],[-45,262],[-120,280],[-200,235],[-250,130],[-262,60],[-262,-60],[-262,-150],[-225,-205],[-120,-205],[-40,-226],[10,-247],[60,-268],[115,-255],[170,-240],[262,-150],[255,-60],[255,60],[245,145],[195,195],[130,240],[60,200],[98,128],[125,60],[122,-72],[122,-150],[62,-165],[62,-60],[20,72],[60,72],[115,95],[60,120],[0,170],[-62,150],[-62,40],[-128,-60],[-128,80],[-186,143]];
export const TOURS={stunt:TOUR,roofs:[[0,-215,20],[-30,-195,20],[-42,-170,45],[-42,-105,45],[-42,-20,40],[-42,15,22],[-22,40,20],[5,42,45],[70,42,45],[140,42,40],[180,42,22],[206,34,20],[218,10,40],[218,-70,45],[218,-140,40],[216,-185,20],[200,-212,20],[170,-218,45],[106,-218,45],[40,-218,40],[0,-218,22],[-30,-205,20],[-42,-175,45],[-42,-105,45],[-42,-20,45],[-42,70,45],[-42,140,30],[-25,165,18],[0,172,18],[24,185,20],[34,205,60],[34,250,60],[34,340,45],[30,400,22],[10,435,20],[-20,432,20],[-34,405,30],[-34,350,60],[-34,240,45],[-36,190,22],[-48,150,20],[-70,134,45],[-140,134,35],[-185,138,20],[-210,165,20],[-200,200,20],[-165,205,20],[-138,175,30],[-134,106,45],[-134,40,45],[-134,-70,45],[-134,-140,40],[-140,-185,20],[-165,-215,20],[-200,-205,20],[-212,-170,20],[-190,-140,20],[-165,-134,45],[-106,-134,45],[-40,-134,40],[0,-130,22],[25,-150,20],[20,-190,20],[-10,-205,20],[-36,-190,20],[-42,-160,45],[-42,-105,45],[-42,-20,40],[-42,15,22],[-22,40,20],[5,42,45],[70,42,45],[140,42,40],[180,42,22],[206,34,20],[218,10,40],[218,-70,45],[218,-140,40],[216,-185,20],[200,-212,20],[170,-218,45],[106,-218,45],[40,-218,40],[0,-218,22],[-30,-205,20],[-42,-175,45],[-42,-105,45],[-42,-20,45],[-42,70,45]]};
