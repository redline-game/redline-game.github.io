// Who is playing right now, friends and invitations. No accounts: a player is the random word of the browser (k), others only ever see an id made from it.
// Nothing is kept for longer than somebody is online. Friend lists live in the browsers: two players are friends when each has the other on their list.
import {checkName} from '../src/core/names.js';
export const GONE=130e3,HOLD=180e3;// away after this long without a sign of life, and how long a message waits
const KEY=/^[0-9a-f]{24}$/,ID=/^[2-9A-HJ-NP-Z]{10}$/,AB='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',CARS=/^[a-z0-9]{3,12}$/,ST=['menu','race','room'];
export const idOf=async k=>{const h=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('redline:'+k)));let s='';for(let i=0;i<10;i++)s+=AB[h[i]&31];return s};
const ids=(L,n)=>Array.isArray(L)?[...new Set(L.filter(x=>typeof x==='string'&&ID.test(x)))].slice(0,n):[];
// store: all() gives the saved players, put(id,player), del(id). A server that sleeps in between finds them again
export const store1=()=>({all:()=>[],put(){},del(){}});
export function makeOnline(store,now=()=>Date.now()){const P=new Map(),ips=new Map();let loaded=false,swept=0;
 const load=()=>{if(loaded)return;loaded=true;for(const[id,p]of store.all())if(p&&ID.test(id))P.set(id,p)};
 const live=p=>now()-p.t<GONE,put=p=>{p.w=now();store.put(p.id,p)};
 const sweep=()=>{const t=now();if(t-swept<5e3)return;swept=t;for(const[id,p]of P)if(!live(p)){P.delete(id);store.del(id)}for(const[i,b]of ips)if(t-b.t>6e4)ips.delete(i)};
 // a flood from one address is refused. A whole school can share one, so the limit is wide
 const busy=ip=>{const t=now();let b=ips.get(ip);if(!b||t-b.t>6e4)ips.set(ip,b={t,n:0});return++b.n>1500};
 const drop=(p,from,t)=>{p.in=p.in.filter(m=>!(m.id===from&&(!t||m.t===t)))};
 const tell=(p,m)=>{drop(p,m.id,m.t);p.in.push({...m,q:++p.q,at:now()});if(p.in.length>12)p.in.shift();put(p)};
 const show=p=>({id:p.id,n:p.n,c:p.c,st:p.st}),of=(a,b)=>P.get(a)?.f.includes(b);
 return{size:()=>P.size,async call(b,ip=''){load();sweep();if(!b||typeof b!=='object'||!KEY.test(b.k))return[400,{}];if(busy(ip))return[429,{}];const id=await idOf(b.k),t=now();let p=P.get(id);
  if(b.a==='bye'){if(p){P.delete(id);store.del(id)}return[200,{}]}
  if(b.a==='hi'){const c=checkName(b.n),n=c.ok?c.name:'Driver',o={n,c:CARS.test(b.c)?b.c:'kestrel',st:ST.includes(b.st)?b.st:'menu',h:!!b.h,f:ids(b.f,60),no:ids(b.no,100)};let ch=!p;
   if(!p){if(P.size>=5000)return[503,{}];p={id,in:[],q:0,t,w:0,j:t,s:[]};P.set(id,p)}
   if(JSON.stringify([p.n,p.c,p.st,p.h,p.f,p.no])!==JSON.stringify([o.n,o.c,o.st,o.h,o.f,o.no]))ch=true;Object.assign(p,o);p.t=t;
   const k=p.in.length;p.in=p.in.filter(m=>!(m.q<=b.q)&&t-m.at<HOLD&&!p.no.includes(m.id));if(ch||k!==p.in.length||t-p.w>45e3)put(p);
   const fr=p.f.map(x=>P.get(x)).filter(x=>x&&live(x)&&x.f.includes(id)&&!x.no.includes(id)).map(show),out={me:id,n:[...P.values()].filter(live).length,fr,in:p.in.map(({t,id,n,code,q})=>({t,id,n,code,q})),s:t};
   // the list of other players: only when the friends page is open. Those who hide are counted, not shown
   if(b.l)out.all=[...P.values()].filter(x=>x!==p&&live(x)&&!x.h&&!p.f.includes(x.id)&&!p.no.includes(x.id)&&!x.no.includes(id)).sort((x,y)=>y.j-x.j).slice(0,40).map(show);
   return[200,out]}
  if(!p||!live(p))return[409,{}];
  if(!ID.test(b.id)||b.id===id)return[400,{}];const o=P.get(b.id);if(!o||!live(o)||o.no.includes(id))return[404,{}];
  // at most 15 requests or invitations in five minutes
  const few=()=>{p.s=(p.s||[]).filter(x=>t-x<3e5);if(p.s.length>=15)return false;p.s.push(t);return true};
  if(b.a==='add'){if(o.f.includes(id)||p.in.some(m=>m.id===o.id&&m.t==='add')){drop(p,o.id,'add');if(!p.f.includes(o.id))p.f.push(o.id);put(p);if(!o.f.includes(id))o.f.push(id);tell(o,{t:'yes',id,n:p.n});return[200,{both:1,n:o.n}]}
   if(o.h)return[404,{}];if(!few())return[429,{}];tell(o,{t:'add',id,n:p.n});return[200,{n:o.n}]}
  if(b.a==='inv'){if(!of(o.id,id)||!p.f.includes(o.id))return[403,{}];if(!/^[A-Z]{4}$/.test(b.code))return[400,{}];if(!few())return[429,{}];tell(o,{t:'inv',id,n:p.n,code:b.code});return[200,{}]}
  return[400,{}]}}}
