// An update must never take anything from a player: node tools/check-saves.mjs
// Starts the real store with a full save from before and compares everything the player owns. Run it before every publish.
let bad=0;const ok=(s,v)=>{if(!v)bad++;console.log(v?'ok  ':'BAD ',s)};
const M=new Map();globalThis.localStorage={getItem:k=>M.has(k)?M.get(k):null,setItem:(k,v)=>M.set(k,String(v)),removeItem:k=>M.delete(k)};
const old={name:'Ruben',car:'castellan',geo:6,own:['kestrel','castellan','seraph'],xp:4321,cr:98765,up:{kestrel:{engine:3}},paint:{kestrel:4},rooms:['shop','night'],dsg:['flames'],eng:{dragon:1},tut:1,tr:{n:812,hi:900,got:{1:1,2:1},day:'2026-12-28'},on:{fr:[{id:'aa11',n:'Fox 1'},{id:'bb22',n:'Fox 2'}],no:['cc33'],h:0},net:{k:'0123456789abcdef01234567'},st:{races:50,wins:20},best:{'crown|race':{time:61.2,pos:1}},friends:{'crown|race':[{name:'Fox 1',time:60}]},my:[{id:'t1'}],crew:{c:'ABCD'},ch:{a:1},log:[{r:'crown'}],set:{units:'mph',cam:3},made_by_a_later_version:{keep:1}};
const same=(a,b)=>a!==null&&typeof a==='object'?b&&Object.keys(a).every(k=>same(a[k],b[k])):a===b;let i=0;const start=async()=>(await import('../src/game/store.js?'+ ++i)).S,K='redline.v2';
M.set(K,JSON.stringify(old));let S=await start();for(const k in old)if(k!=='set')ok('kept: '+k,same(old[k],S[k]));ok('kept: settings',S.set.units==='mph'&&S.set.cam===3);ok('a second copy exists',same(old.on,JSON.parse(M.get(K+'.copy')).on));
M.set(K,'{"name":"Rub');S=await start();ok('a broken save: friends and cars come from the copy',same(old.on,S.on)&&same(old.own,S.own)&&S.cr===old.cr);
M.delete(K);S=await start();ok('a missing save: the same',same(old.on,S.on)&&S.xp===old.xp);
M.clear();S=await start();ok('a new player starts at nothing',S.xp===0&&!S.on);console.log(bad?bad+' problems':'nothing is lost');process.exit(bad?1:0)
