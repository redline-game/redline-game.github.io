// The player's side of the shared event leaderboard (server/board.js): asking, sending, and what is kept in this browser.
import {base} from './link.js';import {S,save} from '../game/store.js';import {eventOf,idAt,parkAt,bullAt,before,cmp,valueOf} from '../game/events.js';
if(!S.ev||typeof S.ev!=='object'||Array.isArray(S.ev))S.ev={};const V=S.ev;if(!V.r||typeof V.r!=='object')V.r={};
// a random word instead of an account. Only this browser and the server know it
export const key=()=>{if(!/^[0-9a-f]{24}$/.test(V.k||'')){V.k=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');save()}return V.k};
// the clock of the server decides which day it is, as soon as it has answered once
let off=0;export const now=()=>Date.now()+off,cur=week=>week==='park'?parkAt(now()):week==='bull'?bullAt(now()):idAt(week,now());
export const post=async b=>{const B=base();if(!B)throw Error('no server');const t=Date.now(),r=await fetch(B+'/event',{method:'POST',body:JSON.stringify(b),headers:{'Content-Type':'text/plain'},signal:AbortSignal.timeout(8000)});let o={};try{o=await r.json()}catch{}if(o.s>1e12)off=Math.abs(o.s-t)>15000?o.s-Math.round((t+Date.now())/2):0;if(!r.ok){const e=Error('server '+r.status);e.code=r.status;/* how much the list would take right now */e.max=o.max;throw e}return o};
export const lists={};const put=(id,o)=>{lists[id]={...o,at:Date.now()};const m=V.r[id];if(m&&o.me){m.p=o.me.p;m.n=o.n;save()}return lists[id]};
export const top=async id=>put(id,await post({a:'top',e:id,...(V.k?{k:V.k}:{})}));
export const ghost=async(id,i)=>(await post({a:'ghost',e:id,id:i})).g;
export const mine=id=>V.r[id]||null;
// keeps a result here. true: it is better than before
export function hold(e,run){const v=valueOf(e,run),m=V.r[e.id];if(m&&cmp(e,v,m.v)>=0)return false;V.r[e.id]={...(m||{}),v,g:e.mode==='time'?run.code||'':'',sent:0};save();return true}
// sends what the server does not have yet. Without a connection it waits in this browser until the next time
let line=Promise.resolve();
export const send=id=>line=line.catch(()=>{}).then(async()=>{const m=V.r[id],e=eventOf(id);if(!m||m.sent||e.mode==='time'&&!m.g)return null;const v=m.v;try{const o=await post({a:'run',e:id,k:key(),n:S.name,v,g:m.g||undefined});if(m.v===v){m.sent=1;delete m.no}save();return put(id,o)}catch(x){/* a server from before the daily Bullseye does not know its boards yet: the result waits */if(m.v===v&&[410,404,422].includes(x.code)&&!(e.bull&&x.code===404&&now()<e.end)){m.sent=2;m.no=x.code;save()}throw x}});
// gives true when something new was accepted
export const late=async()=>{let n=0;for(const id in V.r)if(!V.r[id].sent)try{if(await send(id))n++}catch{}return n>0};
export async function forget(){if(V.k){await post({a:'del',k:V.k});const r=await fetch(base()+'/share',{method:'POST',body:JSON.stringify({a:'forget',k:V.k}),headers:{'Content-Type':'text/plain'},signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error('server '+r.status);S.crew=0}S.riv={};{const k=await import('./keep.js');await k.drop()}{const o=await import('./online.js');await o.wipe()}for(const id in V.r)V.r[id].sent=2,delete V.r[id].p;for(const k in lists)delete lists[k];delete V.k;save();/* the second copy must not bring back what was just deleted */try{localStorage.removeItem('redline.v2.copy');localStorage.removeItem('redline.v2.before')}catch{}}
// results of events long gone are thrown away, with the ghosts that belong to them
export function tidy(){const L=new Set();for(const[w,n]of[[false,8],[true,5],['park',8],['bull',8]]){let id=cur(w);for(let i=0;i<n&&id;i++){L.add(id);id=before(id)}}let ch=0;const t=cur(false),u=cur(true),pk=cur('park'),bl=cur('bull');for(const id in V.r)if(!L.has(id)){delete V.r[id];ch=1}else if(id!==t&&id!==u&&V.r[id].sent&&V.r[id].g){V.r[id].g='';ch=1}for(const k in S.best){const m=/\|([dwpb]\d+)$/.exec(k);if(m&&m[1]!==t&&m[1]!==u&&m[1]!==pk&&m[1]!==bl){delete S.best[k];ch=1}}if(ch)save()}
// ---- pay: the first finish of an event, days in a row, and the place when it is over
export const FIRST={d:300,w:1000,p:300,b:400};
export const prize=(id,p,n)=>{const k=id[0]==='w'?3:1;return k*(n>=5&&p===1?1500:n>=5&&p<=3?1000:p<=10&&n>=5?600:p<=n/2?300:150)};
export function first(id){const m=V.r[id];if(!m||m.first)return 0;m.first=1;let c=FIRST[id[0]];if(id[0]==='d'){const n=+id.slice(1);V.row=V.last===n-1?Math.min(99,(V.row||0)+1):1;V.last=n;c+=50*Math.min(6,V.row-1)}if(id[0]==='b'){const n=+id.slice(1);V.brow=V.blast===n-1?Math.min(999,(V.brow||0)+1):1;V.blast=n;V.btop=Math.max(V.btop||0,V.brow);c+=100*Math.min(6,V.brow-1)}S.cr+=c;save();return c}
// days in a row with a daily Bullseye
export const brow=()=>{const n=+cur('bull').slice(1);return V.blast===n||V.blast===n-1?V.brow||0:0};
export const row=()=>{const n=+cur(false).slice(1);return V.last===n||V.last===n-1?V.row||0:0};
// pays once for the place in an event that has ended. Needs the last list from the server
export async function settle(id){const m=V.r[id];if(!m||m.paid||m.sent!==1||now()<eventOf(id).end+21*6e4)return null;const o=await top(id);if(!o.me||m.paid)return null;m.paid=prize(id,o.me.p,o.n);S.cr+=m.paid;save();return{id,p:o.me.p,n:o.n,cr:m.paid}}
