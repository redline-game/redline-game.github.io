// Leaderboards: order in every mode, the limit of ten, level runs, lap counts apart, damaged and blocked storage, the one-time import, rebuilt roads.
// node tools/check-boards.mjs
let bad=0,store={},block=false;const ok=(n,b,x='')=>{if(!b)bad++;console.log(b?'ok  ':'FAIL',n,b?'':x)};
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store[k]??null,setItem:(k,v)=>{if(block)throw new Error('full');store[k]=String(v)},removeItem:k=>{delete store[k]}}});
const run0={v:1,car:'kestrel',date:1700000000000};
store['redline.v2']=JSON.stringify({name:'Tester',geo:6,ord:1,best:{'crown|time':{...run0,time:200,score:5,name:'Old Me',weather:'day'},'crown|race':{pos:2,time:210,car:'vortex',date:5},'neon|race|0':{pos:1,time:90,car:'kestrel',date:6},'docks|clock':{far:9000,time:200,car:'kestrel',date:7},'cedar|drift':{...run0,time:60,score:4000,name:'Old Me'},'tide|time':{...run0,time:1,name:'Cheat'},'gone|time':{...run0,time:50}}});
const {S}=await import('../src/game/store.js'),R=await import('../src/game/routes.js'),B=await import('../src/game/boards.js');for(const k in B.TRACK_V)B.TRACK_V[k]=1;delete store[B.KEY];const D=B.device,top=(route,mode,laps)=>D.top({route,mode,laps}).list,wipe=()=>{delete store[B.KEY]};
const go=(route,mode,o={})=>D.submit({route,mode,laps:R.routeOf(route).laps,name:'A',car:'kestrel',wx:'day',date:Date.now(),time:200,score:0,far:0,pos:0,...o});
// one-time import
ok('import: time, race, clock and drift',top('crown','time')[0]?.time===200&&top('crown','race')[0]?.pos===2&&top('docks','clock')[0]?.far===9000&&top('cedar','drift')[0]?.score===4000,store[B.KEY]);
ok('import: old name kept, else the name of now',top('crown','time')[0].name==='Old Me'&&top('crown','race')[0].name==='Tester');
ok('import: the one-lap career race has its own board',top('neon','race',1).length===1&&top('neon','race').length===0);ok('import: impossible time and unknown road left out',!top('tide','time').length&&!store[B.KEY].includes('gone'));
ok('import: nothing is marked as the newest run',D.top({route:'crown',mode:'time'}).last===0);S.best['works|time']={...run0,time:150,name:'Late'};top('works','time');ok('import: only once',!top('works','time').length);delete S.best['works|time'];S.best={};
// order
wipe();for(const t of[205,199.5,220])go('crown','time',{time:t});ok('time: fastest first',top('crown','time').map(e=>e.time).join()==='199.5,205,220');
for(const s of[500,9000,3000])go('crown','drift',{score:s});ok('drift: most points first',top('crown','drift').map(e=>e.score).join()==='9000,3000,500');
for(const f of[4000,12000,8000])go('crown','clock',{far:f,time:200});ok('clock: farthest first',top('crown','clock').map(e=>e.far).join()==='12000,8000,4000');
for(const[t,p]of[[210,1],[205,3],[205,2]])go('crown','race',{time:t,pos:p});ok('race: fastest first, place decides when level',top('crown','race').map(e=>e.time+'/'+e.pos).join()==='205/2,205/3,210/1');
let r=go('crown','time',{time:201,lap:62});ok('best lap goes on its own board',r.lap===1&&top('crown','lap')[0].time===62);ok('no lap board on a mountain road',go('cedar','time',{time:50,lap:50}).lap===undefined&&!top('cedar','lap').length);
// ties, limit, place
wipe();go('crown','time',{name:'First',time:200});r=go('crown','time',{name:'Second',time:200.0001});ok('level: the first run stays in front',r.place===2&&top('crown','time')[0].name==='First');
wipe();for(let i=0;i<14;i++)go('crown','time',{time:200+i});ok('ten runs at most',top('crown','time').length===10&&top('crown','time')[9].time===209);r=go('crown','time',{time:300});ok('too slow for the ten: place 0, not marked',r.place===0&&D.top({route:'crown',mode:'time'}).last===0);
r=go('crown','time',{time:204.5});ok('new run marked, last one drops out',r.place===6&&D.top({route:'crown',mode:'time'}).last===r.id&&top('crown','time').length===10&&top('crown','time')[9].time===208);
// laps
wipe();go('neon','race',{laps:1,time:90,pos:1});go('neon','race',{time:180,pos:1});ok('lap counts apart',top('neon','race',1).length===1&&top('neon','race',2).length===1&&top('neon','race')[0].laps===2);ok('both can be chosen',B.lapChoices('neon','race').join()==='2,1',B.lapChoices('neon','race'));
// runs that do not count
wipe();for(const[n,m,o]of[['too fast','time',{time:20}],['no time','time',{time:0}],['not a number','time',{time:NaN}],['no points','drift',{score:0}],['clock without distance','clock',{far:0}],['clock too far','clock',{far:90000,time:60}],['tag','tag',{time:9}],['lap by hand','lap',{time:60}]])ok('left out: '+n,go('crown',m,o)===null);ok('left out: unknown road',D.submit({route:'x',mode:'time',time:99})===null);
for(const x of R.ALL){const t=R.recorded(x);if(!B.possible({route:x.id,mode:'time'},{time:t*.75}))ok('a very good run counts on '+x.id,false)}
// computer row
R.PACE['crown|time']={kestrel:{car:'kestrel',time:202},solenne:{car:'solenne',time:198}};wipe();go('crown','time',{time:195});go('crown','time',{time:215});const L=B.rows({route:'crown',mode:'time'});ok('computer row: labelled, between, no place',L.map(e=>e.pace?'pc':e.place).join()==='1,pc,2'&&/computer/.test(L[1].name)&&L[1].time===198);
R.PACE['neon|time']={kestrel:{car:'kestrel',time:160}};ok('computer row: not beside another lap count or a race',!B.paceRow({route:'neon',mode:'time',laps:1})&&!B.paceRow({route:'crown',mode:'race'}));
// rebuilt road
B.TRACK_V.crown=2;ok('rebuilt road starts empty',!top('crown','time').length);r=go('crown','time',{time:190});const F=JSON.parse(store[B.KEY]);ok('old runs are put aside',r.place===1&&F.old['crown|time|'+R.routeOf('crown').laps+'@1']?.length===2,store[B.KEY]);
wipe();S.best={'crown|time':{...run0,time:200},'docks|time':{...run0,time:150}};ok('import skips a rebuilt road',!top('crown','time').length&&top('docks','time').length===1);S.best={};B.TRACK_V.crown=1;
// damaged storage. Each text is what a broken save could look like
for(const t of['{oops','null','[]','5','"x"','{"v":9}','{"v":1,"b":[]}','{"v":1,"imp":true,"b":{"crown|time|2":{"tv":1,"list":[null,5,{"time":"fast"},{"time":-3},{"name":{},"time":201}]},"crown|time|2|x":{},"__proto__|time|1":{"list":[]},"bad":7}}']){store[B.KEY]=t;let e=null,l=[];try{l=top('crown','time');go('crown','time',{time:230})}catch(x){e=x}ok('damaged: '+t.slice(0,34),!e&&top('crown','time').some(x=>x.time===230)&&l.every(x=>x.time>0&&typeof x.name==='string'),e)}
// storage that is full or switched off
wipe();block=true;r=go('crown','time',{time:222});ok('full storage: run still shown, said honestly',r.place===1&&r.saved===false&&!B.kept()&&top('crown','time')[0].time===222);block=false;r=go('crown','time',{time:221});ok('space again: both are saved',r.saved&&B.kept()&&JSON.parse(store[B.KEY]).b['crown|time|'+R.routeOf('crown').laps].list.length===2);
console.log(bad?bad+' FAILED':'all good');process.exit(bad?1:0);
