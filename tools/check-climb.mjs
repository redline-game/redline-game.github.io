// The rules of the Climb: stages follow from the number alone, it gets harder without end, lives, leaving a race, weeks and damaged saved games.
// node tools/check-climb.mjs
const mem={};globalThis.localStorage={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]}};
const {S}=await import('../src/game/store.js'),X=await import('../src/game/climb.js'),{RINGS}=await import('../src/game/routes.js'),{WX}=await import('../src/ui/menukit.js'),{paceOf}=await import('../src/game/skill.js');
let bad=0,n=0;const ok=(t,v)=>{n++;if(!v){bad++;console.log('WRONG',t)}},J=JSON.stringify,saved=()=>JSON.parse(mem['redline.v2']).cl;
// ---- stages
const seen=new Set();for(const seed of[0,1,77,123456789,4294967295]){const A=Array.from({length:500},(_,i)=>X.stage(i+1,seed));
 // asked in another order, and after another run was looked at
 X.stage(40,9);ok('same again '+seed,J(X.stage(500,seed))===J(A[499])&&J(X.stage(3,seed))===J(A[2]));for(let i=0;i<500;i+=37)ok('single '+i,J(X.stage(i+1,seed))===J(A[i]));
 A.forEach((s,i)=>{const m=i+1,at=`stage ${m} seed ${seed}`;seen.add(s.route);ok(at+' road',RINGS.some(r=>r.id===s.route));ok(at+' sky '+s.weather,!!WX[s.weather]);ok(at+' pace',s.k>0&&(!i||s.k>A[i-1].k));ok(at+' kind',s.kind===(m%5===0?'boss':m%5===3?'ko':m%5===4?'swap':'race'));ok(at+' need',s.need===(s.kind==='boss'||m>=20?1:m>=10?2:3));ok(at+' rivals',s.kind==='boss'?s.rivals===1&&!!s.boss.name:s.kind!=='ko'&&(s.rivals===6||s.rivals===7)||s.kind==='ko'&&s.rivals===5);
  for(let j=Math.max(0,i-7);j<i;j++)ok(`${at} repeats ${s.route}`,A[j].route!==s.route);if(m<6)ok(at+' dry',s.weather===RINGS.find(r=>r.id===s.route).weather||!['rain','change','overcast'].includes(s.weather))})}
ok('every circuit is used',seen.size===RINGS.length);ok('runs differ',J(Array.from({length:12},(_,i)=>X.stage(i+1,5).route))!==J(Array.from({length:12},(_,i)=>X.stage(i+1,6).route)));
for(const[m,l]of[[6,1],[10,2],[15,3],[20,4]])ok('level at '+m,Math.abs(X.stage(m,1).k-paceOf(l))<1e-9);ok('easy start',X.stage(1,1).k<.76);ok('far up',X.stage(99999,1).k>X.stage(50000,1).k);
// ---- pay
ok('pay',X.pays(1)===160&&X.pays(500)===1500);for(let i=1;i<200;i++)ok('milestone '+i,!!X.mileAt(i)===([5,10,15,20,25,30].includes(i)||i>30&&i%10===0));
// ---- a run
const go=pos=>{const o=X.options();ok('begin',X.begin(o.climb));return X.done(o,{pos})};let cr=S.cr,d;
ok('nothing yet',X.climb().run===null&&X.climb().best===0&&X.options()===null);X.startRun(42);ok('three lives',J(X.climb().run)===J({n:1,lives:3,seed:42}));
{const o=X.options();ok('options',o.climb===1&&o.car===S.car&&o.key==='|climb'&&o.level===undefined&&o.boss===undefined&&o.lv===undefined&&o.cv===undefined&&o.ev===undefined);ok('not begun, not counted',X.done(o,{pos:1})===null)}
d=go(3);ok('3rd passes',d.pass&&d.best&&d.week&&d.lives===3&&d.cr===160&&S.cr===cr+160&&X.climb().run.n===2&&X.climb().best===1);
d=go(4);ok('4th fails',!d.pass&&d.lives===2&&d.was===3&&!d.over&&X.climb().run.n===2&&!d.best);ok('only once',X.done({climb:2},{pos:1})===null);
d=go(1);d=go(1);ok('swap',X.options().party==='swap'&&X.options().swap);d=go(1);
{const o=X.options();ok('boss',o.climb===5&&o.n===1&&!!o.foe.name&&o.boss===undefined)}cr=S.cr;d=go(1);ok('boss gives a life',d.life&&d.lives===3&&d.mile.cr===500&&S.cr===cr+320+500);
X.startRun(1);S.cl.best=0;for(let i=0;i<4;i++)go(1);d=go(2);ok('2nd is not enough for a boss',!d.pass&&d.lives===2);d=go(1);ok('life back, never over three',d.lives===3);
// ---- leaving
X.begin(6);ok('driving: nothing lost yet',X.climb().run.lives===3);ok('kept in the browser',saved().run.on===6);d=X.settle();ok('leaving costs a life',d.n===6&&d.lives===2&&!d.over&&X.settle()===null&&X.climb().run.lives===2);
// a reload: the module starts again with what was saved
X.begin(6);const Y=await import('../src/game/climb.js?again');ok('after a reload the life is gone',Y.climb().run.lives===1&&Y.climb().run.n===6);ok('looking at it again takes nothing more',Y.climb().run.lives===1);d=Y.settle();ok('written once',d.lives===1&&saved().run.lives===1&&saved().run.on===0&&Y.settle()===null);
Y.begin(6);X.settle();ok('last life',X.climb().run===null&&X.climb().best===5&&saved().run===null);
X.startRun(3);d=go(9);d=go(9);d=go(9);ok('three failures',d.over&&d.lives===0&&d.n===1&&X.climb().run===null&&!d.next);X.startRun(3);ok('give up',X.giveUp()===1&&X.climb().run===null&&X.climb().best===5);
// ---- weeks
S.cl.wk={id:'w0',best:4};ok('last week does not count',X.climb().week===0||new Date()<Date.UTC(2026,11,28));X.startRun(8);d=go(1);ok('new week begins',X.climb().week>=1&&X.climb().best===5&&!d.best);
// ---- damaged saves
for(const v of[null,undefined,0,'x',[],[1],{run:5},{run:[]},{run:{}},{run:{n:'9',lives:3}},{run:{n:NaN,lives:3},best:4},{run:{n:4,lives:'a'},best:9},{run:{n:4,lives:-2},best:9},{run:{n:1e99,lives:99,seed:-5,on:1e99},best:3},{run:{n:2.7,lives:2.5,seed:'q'},best:1e99,wk:{id:'<b>',best:9},runs:-1},{best:-4,wk:7,runs:{}},{best:Infinity,wk:{id:'w1',best:NaN}}]){S.cl=v;try{const c=X.climb(),r=c.run;ok('damaged '+J(v),Number.isInteger(c.best)&&c.best>=0&&Number.isInteger(c.week)&&(r===null||Number.isInteger(r.n)&&r.n>=1&&r.n<=c.best+1&&r.lives>=1&&r.lives<=3&&Number.isInteger(r.seed)));X.settle();if(!X.climb().run)X.startRun();ok('still plays '+J(v),X.options().k>0&&X.begin(X.options().climb)&&J(S.cl)===J(saved()));X.done(X.options(),{pos:1});X.giveUp()}catch(e){ok(`damaged ${J(v)} ${e.message}`,false)}}
S.cl=null;X.startRun(1);X.begin(1);ok('a result without a place is a failure',X.done({climb:1},{}).pass===false);
console.log(bad?`${bad} of ${n} WRONG`:`${n} checks, all right`);process.exit(bad?1:0);
