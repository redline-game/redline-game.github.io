// What players share: clips (gone after one day), tracks they built, and crews with points for the week.
// No accounts, no typed messages, no video files: a clip is the recorded drive itself, checked number by number in src/game/tape.js.
// key: a random word the browser made up for itself, never given to anybody else.
// store: all(t) -> [[k,value]], get(t,k), put(t,k,value), del(t,k). worker.js keeps it in the database of Cloudflare, rooms.js in memory.
import {openClip} from '../src/game/tape.js';import {trace} from '../src/game/ghostlink.js';import {checkName,safeName} from '../src/core/names.js';import {idAt} from '../src/game/events.js';import {CARS} from '../src/sim/car.js';
export const DAY=864e5,CLIPS=600,TRACKS=3000,CREW=10,REPORTS=3;
export const store0=()=>{const M={},T=t=>M[t]||(M[t]=new Map());return{all:t=>[...T(t)].map(([k,v])=>[k,JSON.parse(v)]),get:(t,k)=>{const v=T(t).get(k);return v===undefined?null:JSON.parse(v)},put(t,k,v){T(t).set(k,JSON.stringify(v))},del(t,k){T(t).delete(k)}}};
// a player's track as its short code: known letters only, and a name that keeps the rules
export function trackOf(c){const m=/^([0-9a-j])([1-5])([A-Za-z]{3,40})\.([\w-]{2,90})$/.exec(typeof c==='string'?c:'');if(!m)return null;let n='';try{n=new TextDecoder().decode(Uint8Array.from(atob(m[4].replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0)))}catch{return null}const k=checkName(n);return k.ok&&k.name===n?{id:m[1]+m[2]+m[3],name:n,place:m[1],laps:+m[2],parts:m[3].length}:null}
const LET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',word=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>LET[b%32]).join('');
export function makeShare(st,clock=Date.now){const load=t=>new Map(st.all(t)),C=load('clip'),K=load('track'),W=load('crew'),V=new Map()/* item -> Map(key -> value): likes, stars, reports */,hits=new Map();let n=0,swept=0;
 for(const[k,v]of st.all('vote')){const i=k.lastIndexOf('|'),a=k.slice(0,i);(V.get(a)||V.set(a,new Map()).get(a)).set(k.slice(i+1),v)}
 const votes=i=>V.get(i)||new Map(),vote=(i,k,v)=>{const m=V.get(i)||V.set(i,new Map()).get(i);if(v==null){m.delete(k);st.del('vote',i+'|'+k)}else if(m.has(k)||m.size<5000){m.set(k,v);st.put('vote',i+'|'+k,v)}},drop=i=>{for(const k of votes(i).keys())st.del('vote',i+'|'+k);V.delete(i)};
 const gone=i=>{C.delete(i);st.del('clip',i);st.del('film',i);drop('c'+i);drop('x'+i)},lost=i=>{K.delete(i);st.del('track',i);drop('t'+i);drop('y'+i)};
 const sweep=t=>{for(const[i,c]of C)if(t-c.t>=DAY)gone(i)};
 // questions a minute from one address; posts a day. Addresses are only counted, never written down
 const busy=(ip,what,max,ms,t)=>{if(hits.size>8000)hits.clear();const m=Math.floor(t/ms),id=what+ip,h=hits.get(id);if(!h||h.m!==m){hits.set(id,{m,n:1});return false}return++h.n>max};
 const clip=(i,c,k)=>({i,n:c.n,car:c.car,r:c.r,...(c.my?{my:c.my}:{}),w:c.w,len:c.len,top:c.top,ago:Math.round((clock()-c.t)/1e3),l:votes('c'+i).size,...(k&&votes('c'+i).has(k)?{on:1}:{}),...(c.k===k?{me:1}:{})});
 const stars=i=>{const v=[...votes('t'+i).values()],s=v.reduce((a,b)=>a+b,0);return[v.length?s/v.length:0,v.length,/* few votes pull toward the middle, so one friend can not make a track the best */(s+3*4)/(v.length+4)]};
 const track=(i,c,k)=>{const[a,m]=stars(i);return{i,c:c.c,name:c.name,n:c.n,len:c.len,time:c.time,car:c.car,plays:c.p||0,s:Math.round(a*10)/10,v:m,...(k&&votes('t'+i).has(k)?{my:votes('t'+i).get(k)}:{}),...(c.k===k?{me:1}:{})}};
 const crewOf=k=>{for(const[i,c]of W)if(c.m.some(x=>x.k===k))return[i,c];return null},week=(c,w)=>c.w===w?c.m.reduce((a,m)=>a+(m.p||0),0)+(c.x||0):0,turn=(c,w)=>{if(c.w!==w){c.last=c.w===idAt(true,clock()-7*DAY)?week(c,c.w):0;c.w=w;c.x=0;for(const m of c.m)m.p=0}};
 const crew=(k,w)=>{const o=crewOf(k),L=[...W].map(([i,c])=>[i,c.name,week(c,w),c.m.length]).filter(x=>x[2]>0).sort((a,b)=>b[2]-a[2]),top=L.slice(0,20).map((x,j)=>({p:j+1,name:x[1],pts:x[2],m:x[3],...(o&&x[0]===o[0]?{me:1}:{})}));if(!o)return{top};const[i,c]=o,at=L.findIndex(x=>x[0]===i);return{top,me:{name:c.name,code:c.code,pts:week(c,w),last:c.last||0,p:at<0?0:at+1,of:L.length,m:c.m.map(m=>({n:m.n,pts:c.w===w?m.p||0:0,...(m.k===k?{me:1}:{})})).sort((a,b)=>b.pts-a.pts)}}};
 return{sizes:()=>[C.size,K.size,W.size],call(b,ip=''){const t=clock(),w=idAt(true,t);if(busy(ip,'q',120,6e4,t))return[429,{}];if(!b||typeof b!=='object')return[400,{}];const k=/^[0-9a-f]{24}$/.test(b.k)?b.k:'',i=typeof b.i==='string'&&b.i.length<50?b.i:'';if(t-swept>3e5){swept=t;sweep(t)}
  const fresh=c=>c&&t-c.t<DAY;
  if(b.a==='feed'){const L=[...C].filter(([,c])=>fresh(c));/* newest first, a like lifts a clip by about a quarter of an hour */L.sort((x,y)=>y[1].t+Math.min(40,votes('c'+y[0]).size)*9e5-x[1].t-Math.min(40,votes('c'+x[0]).size)*9e5);return[200,{clips:L.slice(0,100).map(([i,c])=>clip(i,c,k))}]}
  if(b.a==='clip'){const c=C.get(i);return fresh(c)?[200,{c:st.get('film',i)}]:[404,{}]}
  if(b.a==='tracks'){const L=[...K].map(([i,c])=>[i,c,stars(i)[2]*1.2+Math.log10(1+(c.p||0))]);L.sort(b.s==='new'?(x,y)=>y[1].t-x[1].t:(x,y)=>y[2]-x[2]);return[200,{n:K.size,tracks:L.slice(0,60).map(x=>track(x[0],x[1],k))}]}
  if(!k)return[400,{}];
  if(b.a==='post'){if([...C.values()].filter(c=>c.k===k&&fresh(c)).length>=10||busy(ip,'p',30,DAY,t))return[429,{}];const p=openClip(b.c,r=>/^[a-z]{2,12}$/.test(r||''),c=>trackOf(c)?.id||'');if(!p)return[422,{}];while(C.size>=CLIPS)gone(C.keys().next().value);const id=t.toString(36)+String(n++%1000).padStart(3,'0'),m=p.cars[0],c={k,t,n:m.name,car:m.car,r:p.route,...(p.track?{my:trackOf(p.track).name}:{}),w:p.say,len:Math.round(p.len*10)/10,top:Math.round(p.top)};C.set(id,c);st.put('clip',id,c);st.put('film',id,b.c);return[200,{i:id}]}
  if(b.a==='like'){if(!fresh(C.get(i)))return[404,{}];vote('c'+i,k,b.on?1:null);return[200,{l:votes('c'+i).size}]}
  if(b.a==='report'){const x=b.w==='track'?['y',K,lost]:['x',C,gone];if(!x[1].has(i))return[200,{ok:1}];vote(x[0]+i,k,1);if(votes(x[0]+i).size>=REPORTS)x[2](i);return[200,{ok:1}]}
  if(b.a==='del'){if(C.get(i)?.k===k)gone(i);return[200,{ok:1}]}
  if(b.a==='untrack'){if(K.get(i)?.k===k)lost(i);return[200,{ok:1}]}
  if(b.a==='forget'){for(const[i,c]of C)if(c.k===k)gone(i);for(const[i,c]of K)if(c.k===k)lost(i);for(const m of[...V.keys()])if(V.get(m).has(k))vote(m,k,null);leave(k);return[200,{ok:1}]}
  if(b.a==='share'){const q=trackOf(b.c),g=typeof b.g==='string'&&b.g.length<=12000?trace(b.g):null;if(!q||!g||g.track!==b.c||!Object.hasOwn(CARS,g.car)||g.top>130||g.far<400)return[422,{}];if(K.has(q.id))return[409,{}];if([...K.values()].filter(c=>c.k===k).length>=10||K.size>=TRACKS||busy(ip,'t',12,DAY,t))return[429,{}];const c={k,t,c:b.c,name:q.name,n:safeName(b.n,'Driver'),len:Math.round(g.far/q.laps),time:g.time,car:g.car,p:0};K.set(q.id,c);st.put('track',q.id,c);return[200,{i:q.id}]}
  if(b.a==='rate'){const c=K.get(i);if(!c)return[404,{}];if(c.k===k||![1,2,3,4,5].includes(b.s))return[422,{}];vote('t'+i,k,b.s);return[200,track(i,c,k)]}
  if(b.a==='played'){const c=K.get(i);if(!c)return[404,{}];if(!busy(ip+i,'d',3,DAY,t)){c.p=(c.p||0)+1;st.put('track',i,c)}return[200,{}]}
  // crews
  if(b.a==='crew')return[200,crew(k,w)];
  if(b.a==='found'){if(crewOf(k))return[409,{why:'You are already in a crew.'}];const q=checkName(b.name);if(!q.ok)return[422,{why:q.why}];if([...W.values()].some(c=>c.name.toLowerCase()===q.name.toLowerCase()))return[409,{why:'That name is taken.'}];if(busy(ip,'f',5,DAY,t))return[429,{why:'Too many new crews today. Try again tomorrow.'}];let code;do code=word(6);while([...W.values()].some(c=>c.code===code));const id=word(10),c={name:q.name,code,t,w,x:0,m:[{k,n:safeName(b.n,'Driver'),p:0}]};W.set(id,c);st.put('crew',id,c);return[200,crew(k,w)]}
  if(b.a==='join'){if(crewOf(k))return[409,{why:'You are already in a crew.'}];if(busy(ip,'j',20,36e5,t))return[429,{why:'Too many tries. Wait a little.'}];const o=[...W].find(([,c])=>c.code===String(b.c||'').toUpperCase().trim());if(!o)return[404,{why:'No crew has this code.'}];const[id,c]=o;if(c.m.length>=CREW)return[409,{why:'This crew is full.'}];turn(c,w);c.m.push({k,n:safeName(b.n,'Driver'),p:0});st.put('crew',id,c);return[200,crew(k,w)]}
  if(b.a==='leave'){leave(k);return[200,crew(k,w)]}
  if(b.a==='pts'){const o=crewOf(k);if(!o)return[200,{}];const[id,c]=o,m=c.m.find(m=>m.k===k),p=Math.round(b.p);if(!(p>0))return[400,{}];turn(c,w);/* what a race can honestly bring, and no faster than races take */const since=t-(m.t||0);m.n=safeName(b.n,m.n);if(since>=25e3){m.t=t;m.p=Math.min(5000,(m.p||0)+Math.min(100,p))}st.put('crew',id,c);return[200,{pts:week(c,w)}]}
  return[404,{}]}};
 // points already collected stay with the crew; an empty crew is gone
 function leave(k){const o=crewOf(k);if(!o)return;const[id,c]=o,w=idAt(true,clock());turn(c,w);const j=c.m.findIndex(m=>m.k===k);c.x=(c.x||0)+(c.m[j].p||0);c.m.splice(j,1);if(c.m.length)st.put('crew',id,c);else{W.delete(id);st.del('crew',id)}}}
