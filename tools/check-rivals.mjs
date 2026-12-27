// Tests the rivals of each circuit without a browser: the server's list, the driven lines, who came past, and the choice of the next rival. node tools/check-rivals.mjs
import {readFileSync} from 'node:fs';globalThis.localStorage={d:{},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v},removeItem(k){delete this.d[k]}};
import {eventOf,RIVALS} from '../src/game/events.js';import {makeBoard,memory} from '../server/board.js';import {encode,roadOf,trace} from '../src/game/ghostlink.js';
import {Ring,RingDriver,circuitOf} from '../src/world/ring.js';import {Car,CARS} from '../src/sim/car.js';import {Recorder,Ghost} from '../src/game/ghost.js';import {routeOf,PACE,RINGS} from '../src/game/routes.js';
let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'BAD ',n)};
ok('every circuit has a list',RINGS.every(r=>RIVALS.includes('r-'+r.id))&&RIVALS.every(id=>eventOf(id).len>0));
const drive=(id,car,sk)=>{const R=routeOf(id),W=new Ring(circuitOf(id)),c=new Car(CARS[car]),H=1/240,K=new Recorder();c.as.drift=true;W.stand(c,W.slot(0),2.5);for(let i=0;i<300;i++)c.step(H,{throttle:0,brake:1,steer:0,hb:true},W);const D=new RingDriver(W,c,sk);let t=0,last=W.lapS(c.tq.s),d=last-W.len;
 while(d<W.len*R.laps&&t<600){W.mt=t;const n=D.input(c);c.step(H,n,W);t+=H;K.sample(t,c,n.brake>.1);const l=W.lapS(c.tq.s);let q=l-last;if(q<-W.len/2)q+=W.len;if(q>W.len/2)q-=W.len;d+=q;last=l}const run=K.pack({route:id,car,mode:'time',time:t,score:0,name:'Test Driver',weather:'day'});return{t:run.time,g:encode(run,roadOf(W,R)),run}};
const a=drive('twins','kestrel',1.2),b=drive('twins','rf180',1),c=drive('twins','halden',1.2);console.log('times',a.t.toFixed(1),b.t.toFixed(1),c.t.toFixed(1),'letters',a.g.length,b.g.length,'top',trace(c.g).top.toFixed(0));
let t=Date.UTC(2026,11,27);const st=memory(),B=makeBoard(st,()=>t),K=i=>i.toString(16).padStart(24,'0'),ask=(o,X=B)=>X.call(o,'x'+Math.random()),run=(k,x,o={})=>ask({a:'run',e:'r-twins',k:K(k),n:'Fox '+k,v:x.t,g:x.g,...o});
const L=[a,b,c].sort((p,q)=>q.t-p.t);let r=ask({a:'riv',e:'r-twins'});ok('an empty list has no rival',r[0]===200&&r[1].up===null&&r[1].n===0);
r=run(1,L[0]);ok('any car counts',r[0]===200&&r[1].me.p===1);t+=1e3;run(2,L[1]);t+=1e3;run(3,L[2]);r=ask({a:'riv',e:'r-twins',k:K(1),v:L[0].t});ok('the rival is the one just ahead',r[1].up.n==='Fox 2'&&r[1].up.p===2&&r[1].me.p===3);
ok('without a time: the slowest',ask({a:'riv',e:'r-twins'})[1].up.n==='Fox 1');ok('nobody ahead of the fastest',ask({a:'riv',e:'r-twins',k:K(3),v:L[2].t})[1].up===null);
let g=ask({a:'ghost',e:'r-twins',id:r[1].up.id});ok('its driven line comes along',g[0]===200&&g[1].g===L[1].g);ok('secret words stay secret',!JSON.stringify([r,g]).includes(K(2)));
r=ask({a:'rivs',k:K(1)});ok('who came past last',r[1].all.length===1&&r[1].all[0].p===3&&r[1].all[0].by.n==='Fox 3');ok('not for strangers',ask({a:'rivs'})[0]===400&&ask({a:'rivs',k:K(9)})[1].all.length===0);
ok('no line, wrong circuit, wrong time: refused',run(4,a,{g:undefined})[0]===422&&run(4,a,{e:'r-neon'})[0]===422&&run(4,a,{v:a.t-3})[0]===422);
run(2,L[1],{n:'New Name'});const B2=makeBoard(st,()=>t);g=ask({a:'top',e:'r-twins'},B2)[1];ok('a new name keeps the line, also after a restart',g.top.some(x=>x.n==='New Name')&&ask({a:'ghost',e:'r-twins',id:g.top.find(x=>x.n==='New Name').id},B2)[1].g===L[1].g);
t+=400*864e5;ok('the lists do not end',ask({a:'top',e:'r-twins'},B2)[1].n===3);ok('daily events still have their own rules',ask({a:'riv',e:'d1'},B2)[0]===404);
for(let i=0;i<1100;i++)run(100+i,L[0]);r=ask({a:'top',e:'r-twins'})[1];ok('a full list stays at 1000: '+r.n,r.n===1000);r=run(5000,L[2]);ok('and still lets a quicker driver in',r[1].me?.p===2&&r[1].n===1000);
ok('deleting removes the runs',ask({a:'del',k:K(3)})[0]===200&&ask({a:'top',e:'r-twins',k:K(3)})[1].me===null);
// the player's side
globalThis.location={hostname:'x',host:'x',protocol:'http:',hash:'',search:''};Object.assign(PACE,JSON.parse(readFileSync(new URL('../public/ghosts/index.json',import.meta.url),'utf8')));
let on=true;const st2=memory(),sv=makeBoard(st2,()=>t),real=Date.now;Date.now=()=>t;globalThis.fetch=async(u,o)=>{if(!on)throw Error('off');if(!/event$/.test(u))return{ok:true,status:200,json:async()=>({})};const[s,x]=sv.call(JSON.parse(o.body),'z'+Math.random());return{ok:s===200,status:s,json:async()=>x}};
const N=await import('../src/net/rivals.js'),{S,bestKey}=await import('../src/game/store.js'),{key,forget}=await import('../src/net/board.js');
let v=null,n=0,q;const seen=[];while((q=N.cpu('twins',v))){seen.push(q.v);v=q.v;n++}ok(`computer drivers: ${n}, from ${seen[0]} to ${seen.at(-1)} s, always quicker`,n===N.CPU.length&&seen.every((x,i)=>!i||x<seen[i-1]));ok('all circuits have them',RINGS.every(x=>N.cpu(x.id,null)));
ok('the closer one is next, the real one when equal',N.pickRival('twins',{n:'A',v:seen[0]+5},null).n==='A'&&N.pickRival('twins',{n:'A',v:seen[2]-.1},seen[1]).cpu===1&&N.pickRival('twins',{n:'A',v:seen[2]},seen[1]).n==='A'&&N.pickRival('twins',null,1)===null);
const me=L[0];S.best[bestKey('twins','time')]={time:me.t};on=false;N.hold('twins',me.t,me.g);await N.send('twins').catch(()=>{});ok('without a connection the run waits',!!S.riv.twins.q);on=true;await N.late();ok('and is sent later',!S.riv.twins.q&&S.riv.twins.p===1);
t+=5e6;sv.call({a:'run',e:'r-twins',k:K(7),n:'Mia',v:L[1].t,g:L[1].g},'q');ok('it notices who came past',await N.look()&&N.news[0]?.n==='Mia'&&Math.abs(N.news[0].gap-(L[0].t-L[1].t))<.01);await N.ask('twins');N.seen('twins');t+=5e6;ok('and says it once',!(await N.look())&&!N.news.length&&S.riv.twins.p===2);
await forget();ok('remove mine removes this too',!Object.keys(S.riv).length&&sv.call({a:'top',e:'r-twins'},'q')[1].n===1);
// the slower playback of the computer drivers
{const G=new Ghost(a.run),Z=new Ghost({...a.run,slow:1.5,time:a.t*1.5}),o={p:[],q:[]},z={p:[],q:[]};G.at(20,o);Z.at(30,z);ok('a slowed ghost is at the same place later',Math.hypot(o.p[0]-z.p[0],o.p[2]-z.p[2])<.01);Z.at(a.t*1.5+.2,z);ok('and ends on time',z.done)}
console.log(bad?bad+' BAD':'all right');process.exit(bad?1:0);
