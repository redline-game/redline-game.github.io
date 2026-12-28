// Who is playing right now, friends and invitations. No accounts: a player is the random word of the browser (k), others only ever see an id made from it.
// Friend lists live in the browsers: two players are friends when each has the other on their list.
// The book (store.book) keeps the made-up name and the car of everybody who was here in the last 60 days and wants to be seen, so a friend can be found by name while away.
// Requests to somebody who is away wait there too: rq from others, ok from those who said yes.
import {checkName} from '../src/core/names.js';
export const GONE=130e3,HOLD=180e3;// away after this long without a sign of life, and how long a message waits
const KEY=/^[0-9a-f]{24}$/,ID=/^[2-9A-HJ-NP-Z]{10}$/,AB='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',CARS=/^[a-z0-9]{3,12}$/,ST=['menu','race','room'];
export const idOf=async k=>{const h=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('redline:'+k)));let s='';for(let i=0;i<10;i++)s+=AB[h[i]&31];return s};
const ids=(L,n)=>Array.isArray(L)?[...new Set(L.filter(x=>typeof x==='string'&&ID.test(x)))].slice(0,n):[];
// store: all() gives the saved players, put(id,player), del(id). A server that sleeps in between finds them again
export const store1=()=>({all:()=>[],put(){},del(){},book:()=>[],note(){},rip(){}});
const DAYS=60*864e5,BOOK=20000,low=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
export function makeOnline(store,now=()=>Date.now()){const P=new Map(),ips=new Map();let loaded=false,swept=0;const B=new Map();
 const load=()=>{if(loaded)return;loaded=true;for(const[id,p]of store.all())if(p&&ID.test(id))P.set(id,p);for(const[id,b]of store.book?.()||[])if(b&&ID.test(id)&&now()-b.t<DAYS)B.set(id,b);else store.rip?.(id)};
 const note=(id,b)=>{B.set(id,b);store.note?.(id,b)},rip=id=>{if(B.delete(id))store.rip?.(id)};
 const live=p=>now()-p.t<GONE,put=p=>{p.w=now();store.put(p.id,p)};
 const sweep=()=>{const t=now();if(t-swept<5e3)return;swept=t;for(const[id,p]of P)if(!live(p)){P.delete(id);store.del(id)}for(const[i,b]of ips)if(t-b.t>6e4)ips.delete(i)};
 // a flood from one address is refused. A whole school can share one, so the limit is wide
 const busy=ip=>{const t=now();let b=ips.get(ip);if(!b||t-b.t>6e4)ips.set(ip,b={t,n:0});return++b.n>1500};
 const drop=(p,from,t)=>{p.in=p.in.filter(m=>!(m.id===from&&(!t||m.t===t)))};
 const tell=(p,m)=>{drop(p,m.id,m.t);p.in.push({...m,q:++p.q,at:now()});if(p.in.length>12)p.in.shift();put(p)};
 const show=p=>({id:p.id,n:p.n,c:p.c,st:p.st}),of=(a,b)=>P.get(a)?.f.includes(b);
 return{size:()=>P.size,async call(b,ip=''){load();sweep();if(!b||typeof b!=='object'||!KEY.test(b.k))return[400,{}];if(busy(ip))return[429,{}];const id=await idOf(b.k),t=now();let p=P.get(id);
  if(b.a==='bye'||b.a==='gone'){if(p){P.delete(id);store.del(id)}if(b.a==='gone')rip(id);return[200,{}]}
  if(b.a==='hi'){const c=checkName(b.n),n=c.ok?c.name:'Driver',o={n,c:CARS.test(b.c)?b.c:'kestrel',st:ST.includes(b.st)?b.st:'menu',h:!!b.h,f:ids(b.f,60),no:ids(b.no,100)};let ch=!p;const fresh=!p;
   if(!p){if(P.size>=5000)return[503,{}];p={id,in:[],q:0,t,w:0,j:t,s:[]};P.set(id,p)}
   if(JSON.stringify([p.n,p.c,p.st,p.h,p.f,p.no])!==JSON.stringify([o.n,o.c,o.st,o.h,o.f,o.no]))ch=true;Object.assign(p,o);p.t=t;
   /* the book: written when something changed or once a day. Whoever hides is not in it, except for answers that still wait */{const q=B.get(id),e={n,c:o.c,t,h:o.h?1:0,rq:(q?.rq||[]).filter(r=>!o.f.includes(r.id)&&!o.no.includes(r.id)&&t-r.at<DAYS/4),ok:fresh?[]:q?.ok||[]};if(fresh&&q){for(const r of e.rq)tell(p,{t:'add',id:r.id,n:r.n});for(const r of q.ok||[])tell(p,{t:'yes',id:r.id,n:r.n})}if(!q||q.n!==e.n||q.c!==e.c||q.h!==e.h||q.rq.length!==e.rq.length||(q.ok||[]).length!==e.ok.length||t-q.t>864e5){if(!q&&B.size>=BOOK){let z=null;for(const[i,x]of B)if(!z||x.t<z[1])z=[i,x.t];rip(z[0])}note(id,e)}}
   const k=p.in.length;p.in=p.in.filter(m=>!(m.q<=b.q)&&t-m.at<HOLD&&!p.no.includes(m.id));if(ch||k!==p.in.length||t-p.w>45e3)put(p);
   const fr=p.f.map(x=>P.get(x)).filter(x=>x&&live(x)&&x.f.includes(id)&&!x.no.includes(id)).map(show),out={me:id,n:[...P.values()].filter(live).length,fr,in:p.in.map(({t,id,n,code,q})=>({t,id,n,code,q})),s:t};
   // the list of other players: only when the friends page is open. Those who hide are counted, not shown
   if(b.l)out.all=[...P.values()].filter(x=>x!==p&&live(x)&&!x.h&&!p.f.includes(x.id)&&!p.no.includes(x.id)&&!x.no.includes(id)).sort((x,y)=>y.j-x.j).slice(0,40).map(show);
   return[200,out]}
  if(!p||!live(p))return[409,{}];
  // at most 15 requests or invitations in five minutes
  const few=()=>{p.s=(p.s||[]).filter(x=>t-x<3e5);if(p.s.length>=15)return false;p.s.push(t);return true};
  // players whose name begins with or holds these letters: online first, then who was here last
  if(b.a==='find'){const q=low(b.n).slice(0,16);if(q.length<2)return[400,{}];const out=[];for(const[i,x]of B){if(i===id||x.h||p.no.includes(i))continue;const o=P.get(i),on=!!o&&live(o);if(on&&(o.h||o.no.includes(id)))continue;const l=low(x.n),k=l.indexOf(q);if(k<0)continue;out.push([l===q?0:k?2:1,on?0:1,-x.t,on?{...show(o),on:1}:{id:i,n:x.n,c:x.c,st:''}])}out.sort((a,z)=>a[0]-z[0]||a[1]-z[1]||a[2]-z[2]);return[200,{all:out.slice(0,20).map(x=>x[3])}]}
  if(!ID.test(b.id)||b.id===id)return[400,{}];
  if(b.a==='no'){const q=B.get(id);drop(p,b.id,'add');put(p);if(q?.rq.some(r=>r.id===b.id))note(id,{...q,rq:q.rq.filter(r=>r.id!==b.id)});return[200,{}]}
  const o=P.get(b.id),z=B.get(b.id);if(b.a==='add'&&(!o||!live(o))&&z){/* not here right now: the request, or the yes, waits */const me=B.get(id);
   if(me?.rq.some(r=>r.id===b.id)){note(id,{...me,rq:me.rq.filter(r=>r.id!==b.id)});drop(p,b.id,'add');if(!p.f.includes(b.id))p.f.push(b.id);put(p);note(b.id,{...z,ok:[...(z.ok||[]).filter(r=>r.id!==id),{id,n:p.n,at:t}].slice(-20)});return[200,{both:1,n:z.n}]}
   if(z.h)return[404,{}];if(z.rq.some(r=>r.id===id))return[200,{n:z.n,wait:1}];if(!few())return[429,{}];note(b.id,{...z,rq:[...z.rq,{id,n:p.n,at:t}].slice(-20)});return[200,{n:z.n,wait:1}]}
  if(!o||!live(o)||o.no.includes(id))return[404,{}];
  if(b.a==='add'){if(o.f.includes(id)||p.in.some(m=>m.id===o.id&&m.t==='add')||B.get(id)?.rq.some(r=>r.id===o.id)){const me=B.get(id);if(me?.rq.length)note(id,{...me,rq:me.rq.filter(r=>r.id!==o.id)});drop(p,o.id,'add');if(!p.f.includes(o.id))p.f.push(o.id);put(p);if(!o.f.includes(id))o.f.push(id);tell(o,{t:'yes',id,n:p.n});return[200,{both:1,n:o.n}]}
   if(o.h)return[404,{}];if(!few())return[429,{}];tell(o,{t:'add',id,n:p.n});/* kept until it is answered, in case it is missed */if(z&&!z.rq.some(r=>r.id===id))note(b.id,{...z,rq:[...z.rq,{id,n:p.n,at:t}].slice(-20)});return[200,{n:o.n}]}
  if(b.a==='inv'){if(!of(o.id,id)||!p.f.includes(o.id))return[403,{}];if(!/^[A-Z]{4}$/.test(b.code))return[400,{}];if(!few())return[429,{}];tell(o,{t:'inv',id,n:p.n,code:b.code});return[200,{}]}
  return[400,{}]}}}
