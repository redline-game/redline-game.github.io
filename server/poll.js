// A player without a WebSocket: some networks (schools, offices, hotels) close those, but let normal web requests through.
// up:   POST /room/up   {k,m:[...]}   what the player did, several messages in one request
// down: POST /room/down {k,a}         waits up to 20 seconds until there is news, then answers. a = last number received, so nothing gets lost
// The first call has no key; the answer brings one. No cookies, no accounts; a silent player is gone after 25 seconds.
const WAIT=20000,GONE=25000,MAX=400;
export function pollRooms(R){const P=new Map();
 const key=()=>[...crypto.getRandomValues(new Uint8Array(18))].map(b=>b.toString(16).padStart(2,'0')).join('');
 const make=()=>{if(P.size>=MAX)return null;const s={k:key(),q:[],n:0,seen:Date.now(),wake:null};s.p=R.open({send(m){
   // of every car the four newest places are enough
   if(m.t==='s'){const o=s.q.filter(e=>!e.sent&&e.m.t==='s'&&e.m.id===m.id);if(o.length>3)s.q.splice(s.q.indexOf(o[0]),1)}
   if(m.t==='fw'||m.t==='fi'){const o=s.q.filter(e=>!e.sent&&e.m.t===m.t&&e.m.id===m.id);if(o.length>1)s.q.splice(s.q.indexOf(o[0]),1)}
   s.q.push({n:++s.n,m});if(s.q.length>300)return drop(s);s.wake?.()}});P.set(s.k,s);return s};
 const drop=s=>{if(!P.delete(s.k))return;s.wake?.();s.p.bye()};
 const sweep=()=>{const t=Date.now();for(const s of P.values())if(t-s.seen>GONE)drop(s)};
 const pack=s=>({k:s.k,m:s.q.map(e=>{e.sent=true;return[e.n,e.m]})});
 return{sweep,size:()=>P.size,async call(way,b,gone){sweep();if(!b||typeof b!=='object')return[400,{}];
  if(way==='up'){const s=b.k?P.get(b.k):make();if(!s)return[b.k?410:503,{}];s.seen=Date.now();if(Array.isArray(b.m))for(const m of b.m.slice(0,40)){if(m&&typeof m==='object'){if(m.t==='bye'){drop(s);break}s.p.msg(m)}}return[200,{k:s.k,s:Date.now()}]}
  if(way==='down'){const s=P.get(b.k);if(!s)return[410,{}];s.seen=Date.now();const a=+b.a||0;s.q=s.q.filter(e=>e.n>a);if(!s.q.length){s.wake?.();await new Promise(r=>{const t=setTimeout(r,WAIT);s.wake=()=>{clearTimeout(t);r()};gone?.(s.wake)});s.wake=null;s.seen=Date.now()}return P.has(s.k)?[200,pack(s)]:[410,{}]}
  return[404,{}]}}}
export const CORS={'Access-Control-Allow-Origin':'*','Cache-Control':'no-store','Content-Type':'application/json'};
