// Who is online, friends and invitations: the player's side of server/online.js. The friend list lives in this browser only (S.on).
import {base} from './link.js';import {key} from './board.js';import {S,save} from '../game/store.js';import {safeName} from '../core/names.js';
if(!S.on||typeof S.on!=='object'||Array.isArray(S.on))S.on={};const V=S.on;for(const k of['fr','no'])if(!Array.isArray(V[k]))V[k]=[];
// n: players online (0 = not known), fr: friends who are online now, all: other players, msgs: requests and invitations that wait
export const O={n:0,me:'',fr:[],all:null,msgs:[],sent:new Set(),off:false};
let q=0,timer=0,busy=null,want=false,on=()=>{},where=()=>['menu',false],stopped=true;
const nm=x=>({...x,n:safeName(x.n,'Driver')});
const post=async b=>{const r=await fetch(base()+'/online',{method:'POST',body:JSON.stringify({k:key(),...b}),headers:{'Content-Type':'text/plain'},signal:AbortSignal.timeout(8000)});if(!r.ok){const e=Error('server '+r.status);e.code=r.status;throw e}return r.json()};
export const friends=()=>V.fr.map(f=>({...f,...O.fr.find(x=>x.id===f.id),on:O.fr.some(x=>x.id===f.id)})).sort((a,b)=>b.on-a.on||a.n.localeCompare(b.n));
export const isFriend=id=>V.fr.some(f=>f.id===id);
const befriend=(id,n)=>{V.no=V.no.filter(x=>x!==id);const f=V.fr.find(f=>f.id===id);if(f)f.n=n;else if(V.fr.length<60)V.fr.push({id,n});save()};
// one sign of life. list: also ask who else is online
export const beat=()=>busy||(busy=(async()=>{const[st,list]=where(),was=JSON.stringify([O.n,O.fr,O.all,O.msgs.length,O.off]);
 try{const o=await post({a:'hi',n:S.name,c:S.car,st,h:V.h?1:0,f:V.fr.map(f=>f.id),no:V.no,q,l:list?1:0});O.off=false;O.n=o.n;O.me=o.me;O.fr=(o.fr||[]).map(nm);if(o.all)O.all=o.all.map(nm);for(const f of O.fr){const m=V.fr.find(x=>x.id===f.id);if(m&&m.n!==f.n){m.n=f.n;save()}}
  for(const m of o.in||[]){if(m.q<=q)continue;q=m.q;const x={...nm(m),at:Date.now()};if(m.t==='yes'){befriend(m.id,x.n);want=true}else if(m.t==='add'&&isFriend(m.id))continue;O.msgs=O.msgs.filter(y=>!(y.id===m.id&&y.t===m.t));O.msgs.push(x)}}
 catch{O.off=true;O.n=0}
 O.msgs=O.msgs.filter(m=>m.t==='add'||Date.now()-m.at<18e4);const ch=was!==JSON.stringify([O.n,O.fr,O.all,O.msgs.length,O.off]);if(ch)on()})().finally(()=>{busy=null;next()}));
// often on the friends page and in a room, seldom in a race. The free server counts every call
const next=()=>{clearTimeout(timer);if(stopped||document.hidden)return;const[st,list]=where();timer=setTimeout(beat,want?(want=false,300):O.off?6e4:list?7e3:st==='race'?6e4:V.fr.length?2e4:45e3)};
export const nudge=()=>{clearTimeout(timer);timer=setTimeout(beat,150)};
export function start(change,at){on=change;where=at;if(!base())return;stopped=false;document.addEventListener('visibilitychange',()=>{document.hidden?clearTimeout(timer):nudge()});addEventListener('pagehide',()=>{if(O.me)try{navigator.sendBeacon(base()+'/online',JSON.stringify({a:'bye',k:key()}))}catch{}});timer=setTimeout(beat,1500)}
export const done=(m,no)=>{O.msgs=O.msgs.filter(x=>x!==m);if(no)post({a:'no',id:m.id}).catch(()=>{})};
// looks for a name. A server from before the book answers 400: then only those who are online can be found
export async function find(t){const low=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');try{return(await post({a:'find',n:t})).all.map(nm)}catch(e){if(e.code!==400)throw e}await beat();return[...O.fr,...(O.all||[])].filter(x=>low(x.n).includes(low(t))).map(x=>({...x,on:1}))}
// asks somebody, or says yes when they asked first. Gives true when both are friends now
export async function add(id,n){const r=await post({a:'add',id});if(r.both){befriend(id,safeName(r.n,n));O.msgs=O.msgs.filter(m=>!(m.id===id&&m.t==='add'));if(O.all)O.all=O.all.filter(x=>x.id!==id);nudge();return true}O.sent.add(id);return false}
export const invite=(id,code)=>post({a:'inv',id,code});
export const remove=(id,block)=>{V.fr=V.fr.filter(f=>f.id!==id);O.fr=O.fr.filter(f=>f.id!==id);O.msgs=O.msgs.filter(m=>m.id!==id);if(O.all)O.all=O.all.filter(x=>x.id!==id);O.sent.delete(id);if(block&&!V.no.includes(id)){V.no.push(id);if(V.no.length>100)V.no.shift()}save();nudge()};
export const hide=h=>{V.h=h?1:0;save();nudge()},hidden=()=>!!V.h;
export async function wipe(){try{await post({a:'gone'})}catch{try{await post({a:'bye'})}catch{}}V.fr=[];V.no=[];O.fr=[];O.msgs=[];O.all=null;O.me='';save()}
