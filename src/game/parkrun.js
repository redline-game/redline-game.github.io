// A round in Stunt World: what counts, the letters, the goals and the clock. The chain itself is the same Combo as on the circuits.
import {FEATS,LETTERS,lift} from '../world/park.js';import {S} from './store.js';import {clamp} from '../core/util.js';
export const ROUND=180,LETTER=500,WORD=3000;
const NAMES=[...new Set(FEATS.map(f=>f.name))],GAP=Object.fromEntries(FEATS.filter(f=>f.g).map(f=>[f.name,f.g]));
// big combos made of different things in ONE chain. T: what is in the chain so far, one entry each: a ramp name, 'loop', 'trick', 'drift', 'long'
const cnt=(T,k)=>T.filter(x=>x===k).length,ramps=T=>new Set(T.filter(x=>NAMES.includes(x))).size,gaps=T=>new Set(T.filter(x=>GAP[x])).size;
export const LINES=[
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
export const doneLines=()=>S.park&&typeof S.park==='object'&&S.park.lines||{};
// fourteen goals, each pays credits once. ok(run) looks at the round so far
export const GOALS=[
 {id:'loops',n:'Round and round',d:'Drive three different loops in one round',cr:300,ok:p=>p.loops.size>2},
 {id:'mega',n:'Over the Mega gap',d:'Jump the Mega gap from side to side',cr:300,ok:p=>p.done.has('Mega gap')},
 {id:'crater',n:'Eruption',d:'Do a trick in a jump off the Volcano',cr:400,ok:p=>p.crater},
 {id:'chain',n:'Long chain',d:'Reach combo x12',cr:500,ok:p=>p.mult>11},
 {id:'letters',n:'Spell it',d:'Collect S, T, U, N and T in one round',cr:600,ok:p=>p.got.size===LETTERS.length},
 {id:'air',n:'Hang time',d:'Stay in the air for 4 seconds',cr:500,ok:p=>p.long>=4},
 {id:'ten',n:'Trick machine',d:'Land 25 tricks in one round',cr:400,ok:p=>p.g.tricks>24},
 {id:'drift',n:'Smoke on the floor',d:'One drift worth 2,000 points',cr:400,ok:p=>p.slide>=2000},
 {id:'tour',n:'Grand tour',d:'Use 10 different ramps and 3 loops in one round',cr:1200,ok:p=>p.loops.size>2&&p.done.size>9},
 {id:'alley',n:'Loop alley',d:'Drive the three loops in a row without a break',cr:600,ok:p=>p.row>2},
 {id:'giant',n:'Meet the giant',d:'Drive the giant loop',cr:400,ok:p=>p.loops.has(6)},
 {id:'giga',n:'Over the Giga gap',d:'Jump the 90 metre gap',cr:700,ok:p=>p.done.has('Giga gap')},
 {id:'lines',n:'Combo artist',d:'Land 4 different park combos in one round',cr:1500,ok:p=>p.lines.size>3},
 {id:'big',n:'Showstopper',d:'Land one combo worth 40,000 points',cr:1500,ok:p=>p.g.cb.best>=40000}];
export const doneGoals=()=>S.park&&typeof S.park==='object'&&S.park.goals||{};
export class ParkRun{
 constructor(g){this.g=g;this.got=new Set();this.done=new Set();this.loops=new Set();this.times={};this.mult=0;this.long=0;this.slide=0;this.crater=false;this.bank=0;this.from='';this.over=0;this.lines=new Set();this.chain=[];this.hot=new Set();this.row=0;this.lt=-99;g.cb.w=9;g.cb.mx=12;this.last=6;this.new=[];const had=doneGoals();this.open=GOALS.filter(q=>!had[q.id]);for(const s of g.world.lt||[])s.visible=true}
 // the wheels leave the ground: which ramp was it?
 up(c){if(c.stick)return;const[x,,z]=c.p;let b=null,h=.5;for(const f of FEATS){const q=lift(f,x-c.v[0]*.05,z-c.v[2]*.05);if(q>h){h=q;b=f}}this.from=b?.name||'';this.x=x;this.z=z;this.tr=this.g.tricks}
 // back on the wheels after T seconds. A ramp pays less each time it is used again
 down(c,T){if(c.stick||T<.6)return;const g=this.g,n=this.from;this.from='';if(T>=3)this.put('long');this.long=Math.max(this.long,T);const far=Math.hypot(c.p[0]-this.x,c.p[2]-this.z),ok=n&&(!GAP[n]||far>GAP[n]*.9);let pts=T*110;if(ok){const k=this.times[n]=(this.times[n]||0)+1;pts+=(GAP[n]?GAP[n]*5:120)/k;this.done.add(n);this.put(n);if(n==='The Volcano'&&(g.tricks>this.tr||c.tr))this.crater=true}pts=Math.round(pts/10)*10;g.cb.add(pts);g.on('jump',{name:ok?n:'',T,far,pts})}
 // out of a loop at full speed
 loop(i){const k=this.times['l'+i]=(this.times['l'+i]||0)+1;this.loops.add(i);const t=this.g.t;this.row=i>2&&i<6&&t-this.lt<7&&this.li!==i?this.row+1:i>2&&i<6?1:0;this.li=i;this.lt=t;this.put('loop');this.g.cb.add(Math.round((i===6?40:20)/k)*10)}
 // one more thing in the running chain; a list that ended starts again
 put(k){const c=this.g.cb;if(!c.n){this.chain=[];this.hot.clear()}this.chain.push(k)}
 look(){const c=this.g.cb;if(!c.n){if(this.chain.length&&!this.g.car.air){this.chain=[];this.hot.clear()}return}for(const[n,d,p,ok]of LINES)if(!this.hot.has(n)&&ok(this.chain,c.n)){this.hot.add(n);this.lines.add(n);c.add(p);this.g.on('line',{n,p,mult:c.mult});break}}
 get pts(){const c=this.g.cb;return c.total+c.worth}
 // once per picture. Returns true when the round is over
 step(dt){const g=this.g,c=g.car,d=g.score.total;if(d>this.bank){const v=d-this.bank;this.bank=d;this.slide=Math.max(this.slide,v);if(v>=150)this.put('drift');if(v>=150)g.cb.add(Math.min(500,Math.round(v/60)*10))}
  if(g.tricks>(this.tn||0)){for(let i=this.tn||0;i<g.tricks;i++)this.chain.push('trick');this.tn=g.tricks}this.look();if(g.cb.n)this.mult=Math.max(this.mult,g.cb.mult);
  LETTERS.forEach(([l,x,y,z],i)=>{if(this.got.has(i)||Math.hypot(c.p[0]-x,(c.p[1]-y)*.8,c.p[2]-z)>4.6)return;this.got.add(i);const s=g.world.lt?.[i];if(s)s.visible=false;const all=this.got.size===LETTERS.length;if(!g.o.free)g.cb.total+=LETTER+(all?WORD:0);c.nitro=1;g.on('letter',{l,n:this.got.size,all});if(all&&g.o.free){this.got.clear();for(const q of g.world.lt||[])q.visible=true}});
  if(g.o.free)return false;for(const q of this.open)if(!q.hit&&!this.new.includes(q)&&q.ok(this)){this.new.push(q);g.on('goal',q)}
  g.left=Math.max(0,g.left-Math.min(dt,.1));const n=Math.ceil(g.left);if(n<this.last&&n>0&&n<=5)g.audio.play('ui.tick',.6,1,{ui:1});this.last=n||this.last;if(g.left>0)return false;
  /* a jump, a trick or a loop that has begun may still end */if(!this.over)g.on('late');this.over+=dt;return!(c.air||c.tr||c.stick)||this.over>5}
 // the last combo is in: pay for the goals of this round
 end(){for(const q of this.open)if(!this.new.includes(q)&&q.ok(this))this.new.push(q);if(this.new.length){const P=S.park&&typeof S.park==='object'?S.park:S.park={};P.goals={...P.goals};for(const q of this.new){P.goals[q.id]=1;S.cr+=q.cr}}const L=[...this.lines],had=doneLines(),fresh=L.filter(n=>!had[n]);if(L.length){const P=S.park&&typeof S.park==='object'?S.park:S.park={};P.lines={...P.lines};for(const n of L)P.lines[n]=(P.lines[n]||0)+1;S.cr+=fresh.length*250}return{lines:L,fresh,goals:this.new,got:[...this.got],ramps:this.done.size+this.loops.size,mult:this.mult,long:this.long}}
}
// the computer's way through the park, for tests and pictures: over every ramp and through both loops
export const TOUR=[[0,-150],[0,-40],[0,0],[0,60],[0,150],[30,268],[0,268],[-45,262],[-120,280],[-200,235],[-250,130],[-262,60],[-262,-60],[-262,-150],[-225,-205],[-120,-205],[-40,-226],[10,-247],[60,-268],[115,-255],[170,-240],[262,-150],[255,-60],[255,60],[245,145],[195,195],[130,240],[60,200],[98,128],[125,60],[122,-72],[122,-150],[62,-165],[62,-60],[20,72],[60,72],[115,95],[60,120],[0,170],[-62,150],[-62,40],[-128,-60],[-128,80],[-186,143]];
