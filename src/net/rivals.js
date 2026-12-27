// Rivals: on every circuit you race the ghost of the driver just ahead of you. The lists live on the event server (server/board.js, ids r-neon).
// Where no real driver is close ahead a computer driver takes the place, and is always called one.
import {post,key} from './board.js';import {S,save,bestKey} from '../game/store.js';import {PACE} from '../game/routes.js';
if(!S.riv||typeof S.riv!=='object'||Array.isArray(S.riv))S.riv={};
// S.riv[route]: {v: time the server has, p: my place, of: drivers, q: {v,g} a run that still has to be sent}; S.rivWon: rivals beaten
export const at=r=>S.riv[r]||null,best=r=>S.best[bestKey(r,'time')]?.time||null;
// computer drivers, from slow to quick: the recorded lap of the test driver, stretched
export const CPU=[['Nora Feld',1.5],['Theo Brink',1.38],['Ines Moreau',1.28],['Jonas Hale',1.19],['Sara Lindt',1.12],['Marek Olin',1.06],['Yuna Mori',1.01]];
export const cpu=(r,v)=>{const P=PACE[r+'|time']?.kestrel;if(!P)return null;for(const[n,f]of CPU){const t=Math.round(P.time*f*1000)/1000;if(v==null||t<v)return{cpu:1,n,v:t,f}}return null};
// the closer one of the two is next. With the same time the real driver
export const pickRival=(r,up,v=best(r))=>{const c=cpu(r,v);return up&&(!c||up.v>=c.v)?up:c};
// the ghost of a computer driver. The driven line is loaded by the game (game.js start)
export const cpuGhost=(r,c)=>{const P=PACE[r+'|time'].kestrel;return{...P,data:undefined,time:c.v,name:c.n,pace:false,slow:c.f,lent:1}};
export const PAY={real:300,cpu:150};
export const info={};const keep=(r,o)=>{info[r]={...o,at:Date.now()};if(o.me){const m=S.riv[r]||(S.riv[r]={});m.v=o.me.v;m.of=o.n;if(m.now)m.now=o.me.p;else m.p=o.me.p;save()}return info[r]};
export const ask=async r=>{const v=best(r);return keep(r,await post({a:'riv',e:'r-'+r,...(S.ev.k?{k:S.ev.k}:{}),...(v?{v}:{})}))};
// a finished run is kept until the server has it
export function hold(r,time,code){const m=S.riv[r]||(S.riv[r]={});if(!code||m.v&&time>=m.v||m.q&&time>=m.q.v)return false;m.q={v:time,g:code};save();return true}
let line=Promise.resolve();
export const send=r=>line=line.catch(()=>{}).then(async()=>{const m=S.riv[r],q=m?.q;if(!q)return null;try{const o=await post({a:'run',e:'r-'+r,k:key(),n:S.name,v:q.v,g:q.g});if(S.riv[r]?.q===q)delete S.riv[r].q;save();return keep(r,o)}catch(x){if([404,410,422].includes(x.code)&&S.riv[r]?.q===q){delete S.riv[r].q;save();x.no=1}throw x}});
export const late=async()=>{for(const r in S.riv)if(S.riv[r].q)try{await send(r)}catch{}};
// who came past since the last look: [{r,n,gap}], the newest first. Asked at most every two minutes
export const news=[];let last=0;
export async function look(){if(!S.ev?.k||!Object.values(S.riv).some(m=>m.v)||Date.now()-last<12e4)return false;last=Date.now();const o=await post({a:'rivs',k:S.ev.k});let ch=false;for(const x of o.all||[]){const r=x.e.slice(2),m=S.riv[r];if(!m)continue;const i=news.findIndex(q=>q.r===r);if(x.by&&m.p&&x.p>m.p&&x.by.v<x.v){if(i>=0)news.splice(i,1);news.unshift({r,n:x.by.n,gap:x.v-x.by.v,t:x.by.t});/* the old place stays until the player has seen it */m.now=x.p;ch=true}else if(!m.now)m.p=x.p;m.of=x.of;m.v=x.v}news.sort((a,b)=>b.t-a.t);save();return ch}
export const seen=r=>{const i=news.findIndex(q=>q.r===r);if(i>=0)news.splice(i,1);const m=S.riv[r];if(m?.now){m.p=m.now;delete m.now;save()}};
export const wipe=()=>{S.riv={};news.length=0;for(const k in info)delete info[k]};
