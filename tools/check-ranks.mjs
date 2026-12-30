// Tests the world lists (trophies, the Climb, the Climb of the week, levels) without a browser: the server's rules and the player's side. node tools/check-ranks.mjs
globalThis.localStorage={d:{},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v},removeItem(k){delete this.d[k]}};
import {eventOf,idAt,climbAt,DAY,WEEK,T0,RIVALS,WORLD} from '../src/game/events.js';import {makeBoard,memory} from '../server/board.js';
let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'BAD ',n)},MIN=6e4;
let t=T0+3*WEEK+DAY;const M=memory();let dropped=null;const st={...M,drop(L){dropped=L;M.drop(L)}},K=i=>i.toString(16).padStart(24,'0');let B=makeBoard(st,()=>t);const ask=(o,X=B)=>X.call(o,'x'+Math.random()),run=(k,v,e='x-t',o={})=>ask({a:'run',e,k:K(k),n:'Fox '+k,v,...o}),top=(e,k)=>ask({a:'top',e,...(k?{k:K(k)}:{})})[1];
// order
ok('ids',eventOf('x-t').world==='t'&&eventOf('cw3').world==='cw'&&!eventOf('x-q')&&!eventOf('cw')&&climbAt(t)==='cw3'&&climbAt(t).slice(1)===idAt(true,t));
let r=run(1,100);ok('a first value counts',r[0]===200&&r[1].n===1&&r[1].me.p===1&&r[1].me.v===100);t+=1000;run(2,300,'x-t',{c:'vortex'});t+=1000;run(3,100);r=top('x-t',3);ok('more is better, and with the same the earlier one is ahead',r.top.map(x=>x.n).join()==='Fox 2,Fox 1,Fox 3'&&r.me.p===3);
ok('the car comes along, unknown ones do not',r.top[0].c==='vortex'&&run(4,5,'x-t',{c:'<b>'})[1].me.c==='kestrel'&&run(4,5,'x-t',{c:'ryujin'})[1].me.c==='ryujin');ok('nothing private in the answer',!JSON.stringify(r).includes(K(2))&&r.top.every(x=>Object.keys(x).every(k=>['p','n','v','id','c','me'].includes(k))));
ok('a bad name is replaced',run(5,7,'x-t',{n:'\u0066uck you'})[1].me.n==='Driver');ok('a new name with the same value',run(3,100,'x-t',{n:'Neo'})[1].me.n==='Neo'&&top('x-t',3).me.p===3);ok('nothing won yet: not listed',run(6,0)[0]===200&&!top('x-t',6).me);
// down and up
t+=10*MIN;ok('trophies may go down',run(2,250)[1].me.v===250);run(2,90);ok('and the place follows',top('x-t',2).me.p===3);run(1,100,'x-c');ok('too high a first stage is refused',run(1,61,'x-c')[0]===422);run(1,40,'x-c');t+=MIN*60;r=run(1,30,'x-c');ok('the Climb only goes up',r[0]===200&&r[1].me.v===40);run(1,20,'x-m');ok('levels too',run(1,19,'x-m')[1].me.v===20);
// limits
for(const[e,f]of[['x-t',6000],['x-c',60],['x-m',150]]){r=run(20,f+1,e);ok(`${e}: a first value over ${f} is refused, with the highest that would do`,r[0]===422&&r[1].max===f&&run(20,f,e)[0]===200)}
ok('half numbers, text, too much: refused',[1.5,-1,'9',NaN,null,undefined,Infinity,1e9,{},[5]].every(v=>run(21,v)[0]===422)&&!top('x-t',21).me);
ok('impossible even after years',(t+=900*DAY,run(20,200001)[0]===422));B=makeBoard(st,()=>t);
// speed: 240 trophies a minute, five minutes of slack that can be used only once
run(30,1000);t+=2*MIN;ok('a race later: a normal rise',run(30,1040)[0]===200);r=run(30,1040+2400);ok('too much at once: refused',r[0]===422&&r[1].max<1040+1680);
{let v=1040,n=0;for(let i=0;i<200;i++)if(run(30,v+20)[0]===200){v+=20;n++}ok('many small steps gain no more than one big one: '+v,v<=1000+(2+5)*240)}
t+=60*MIN;ok('an hour without a connection counts in full',run(30,1000+60*240)[0]===200);{t+=MIN;let v=15400;run(30,v-3000);const w=run(30,v+5000);ok('down and up again does not help',w[0]===422)}
run(31,60,'x-c');t+=4*MIN;ok('six stages in four minutes, not more',run(31,75,'x-c')[0]===422&&run(31,66,'x-c')[0]===200);{let v=66;while(run(31,v+1,'x-c')[0]===200)v++;ok('the end is near then: stage '+v,v<=60+Math.floor((4+5)*1.5))}
{const B2=makeBoard(st,()=>t),v=top('x-c',31).me.v;ok('a restarted server remembers all that',ask({a:'run',e:'x-c',k:K(31),n:'x',v:v+3},B2)[0]===422&&ask({a:'top',e:'x-c',k:K(31)},B2)[1].me.v===v)}
// a week
const w0=climbAt(t+WEEK);t=eventOf(w0).start+DAY;B=makeBoard(st,()=>t);ok('this week',run(1,12,w0)[1].me.v===12);ok('a run far beyond stage 60 can go on in a new week',(t+=200*MIN,run(31,200,'x-c')[0]===200&&run(31,200,w0)[0]===200)&&run(32,200,w0)[0]===422);
ok('next week is not open',run(1,5,'c'+'w'+(+w0.slice(2)+1))[0]===404);t=eventOf(w0).end+10*MIN;ok('ten minutes late still counts',run(33,9,w0)[0]===200);t+=20*MIN;ok('half an hour late does not',run(34,9,w0)[0]===410);ok('last week can be read',top(w0).n===3);
t+=2*3600e3;const w1=climbAt(t);run(1,3,w1);t+=WEEK;top('x-t');ok('two weeks later the old one is gone, the last one stays',ask({a:'top',e:w0})[0]===404&&M.load(w0).length===0&&top(w1).n===1);
ok('the lists without an end stay',top('x-t').n>5&&top('x-c').n>=3&&top('x-m').n===2);ok(`the sweep keeps every kind (${dropped.length} lists, a question may name 100)`,dropped.length<=100&&[...RIVALS,...WORLD,climbAt(t),w1,idAt(false,t),idAt(true,t)].every(x=>dropped.includes(x)));
// forget
ok('deleting removes every row',ask({a:'del',k:K(1)})[0]===200&&['x-t','x-c','x-m',w1].every(e=>!top(e,1).me)&&!M.load('x-t').some(x=>x.k===K(1)));
// damaged input, and the old ids
ok('nonsense',[null,5,[],{a:'x'},{a:'run',e:'x-t'},{a:'run',e:'x-t',k:'abc',v:5},{a:'run',e:'x-__proto__',k:K(1),v:5},{a:'ghost',e:'x-t',id:1},{a:'riv',e:'x-t',k:K(1)}].every(x=>ask(x)[0]>=400));
ok('events and rivals answer as before',ask({a:'top',e:idAt(false,t)})[0]===200&&ask({a:'top',e:idAt(true,t)})[0]===200&&ask({a:'riv',e:'r-neon'})[1].up===null&&ask({a:'run',e:idAt(true,t),k:K(1),v:100})[0]===422);
{const N=makeBoard(memory(),()=>t);for(let i=1;i<=20000;i++)N.call({a:'run',e:'x-m',k:K(i),n:'F',v:2+i%100},'i'+i);ok('at most 20000 rows',N.size('x-m')===20000);let r=N.call({a:'run',e:'x-m',k:K(90001),n:'Low',v:1},'q');ok('a full list: too low stays out',r[0]===200&&!r[1].me&&r[1].n===20000);r=N.call({a:'run',e:'x-m',k:K(90002),n:'High',v:140},'q');ok('a better one gets in, the last one goes',r[1].me.p===1&&r[1].n===20000);r=N.call({a:'top',e:'x-m',k:K(5)},'q')[1];ok('far below: own place and the neighbours',r.top.length===50&&r.me.p>50&&r.near.some(x=>x.me)&&r.near.length===5)}
// ---- the player's side
globalThis.location={hostname:'x',host:'x',protocol:'http:',hash:'',search:''};const real=Date.now;Date.now=()=>t;let on=true,calls=[],old=false;const sv=makeBoard(memory(),()=>t);
globalThis.fetch=async(u,o)=>{if(!on)throw Error('off');if(!/event$/.test(u))return{ok:true,status:200,json:async()=>({})};const b=JSON.parse(o.body);calls.push(b);const[c,x]=old&&/^(x-|cw)/.test(b.e)?[404,{s:t}]:sv.call(b,'z'+Math.random());return{ok:c===200,status:c,json:async()=>x}};
const R=await import('../src/net/ranks.js'),{S}=await import('../src/game/store.js'),{forget}=await import('../src/net/board.js'),T=await import('../src/game/trophies.js');
const give=n=>{S.tr={...(S.tr||{}),n,hi:Math.max(n,S.tr?.hi||0)};return T.trophies()===n},step=()=>{t+=25e3},sent=()=>calls.filter(b=>b.a==='run'&&b.e==='x-t');
ok('the ids fit',R.KINDS.map(R.idFor).join()===['x-t','x-c',climbAt(t)].join());ok('nothing won: nothing sent',await R.share()===false&&!sent().length);
if(!give(40))ok('trophies() reads S.tr.n',false);else{
 ok('sends what is new',await R.share()===true&&sent().length===1);ok('and only once',(step(),await R.share()===false)&&sent().length===1);let l=await R.list('t');ok('the list, from the last answer',l.me.v===40&&l.n===1&&!calls.some(b=>b.a==='top'));t+=61e3;await R.list('t');await R.list('t');ok('a list is good for a minute',calls.filter(b=>b.a==='top').length===1);
 give(60);await R.share();give(80);ok('at most every 20 seconds',await R.share()===false&&sent().length===2);step();ok('then the newest',await R.share()===true&&sent().at(-1).v===80);
 on=false;step();give(100);ok('without a connection: quiet',await R.share()===false);on=true;t+=40e3;ok('sent later',await R.share()===true&&S.rk.s['x-t']===100);give(90);step();await R.share();ok('a loss is sent too',(await R.list('t')).me.v===90);
 old=true;step();give(95);ok('an old server: quiet',await R.share()===false);let c=0;t+=61e3;try{await R.list('t')}catch(e){c=e.code}ok('and the page can tell',c===404);const n=calls.length;step();await R.share();ok('it is not asked again at once',calls.length===n);old=false;t+=11*MIN;ok('later it works',await R.share()===true);
 S.name='New Name';step();await R.share();ok('a new name is sent',(await R.list('t')).me.n==='New Name');
 await forget();step();ok('after removing everything nothing goes back by itself',await R.share()===false&&(await R.list('t')).n===0);give(130);step();ok('until something new is won',await R.share()===true&&(await R.list('t')).me.v===130);
 await forget();await R.share();give(4000);step();const o=await R.share();console.log(o?'ok   more than the server believes: the highest it takes, now '+(await R.list('t')).me.v:'NOTE src/net/board.js must hand on e.max (see post)');S.rk='x';ok('damaged memory',typeof await R.share()==='boolean')}
Date.now=real;console.log(bad?bad+' BAD':'all right');process.exit(bad?1:0);
