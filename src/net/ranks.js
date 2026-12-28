// The world lists: trophies, the Climb (ever and this week) and levels. The player's side of the world lists in server/board.js.
import {post,key,cur} from './board.js';import {S,save} from '../game/store.js';import {trophies} from '../game/trophies.js';import {climb} from '../game/climb.js';
// the order matters: the Climb of all time goes first, because the server compares the week with it
export const KINDS=['t','c','cw'];
export const idFor=kind=>kind==='cw'?'c'+cur(true):'x-'+kind;
const NOW={/* trophies that were a gift do not count here */t:()=>trophies()-(S.vip?.t||0),c:()=>climb()?.best,cw:()=>climb()?.week};
export const mine=kind=>{try{return Math.max(0,Math.floor(+NOW[kind]()||0))}catch{return 0}};
// S.rk: {k: the word it was sent with, n: the name, s: {list: the value the server has}}
const kept=()=>{let m=S.rk;if(!m||typeof m!=='object'||Array.isArray(m)||!m.s||typeof m.s!=='object')m=S.rk={k:'',n:'',s:{}};
 /* the player had everything removed: what is there now counts as sent, so only something new puts them on a list again */if(m.k&&m.k!==S.ev?.k){m.s={};for(const q of KINDS)m.s[idFor(q)]=mine(q);m.k='';m.n=S.name;save()}return m};
// ---- reading. A list is good for a minute; o.k: with another word (or none) it is somebody else's view
const L={},ask={};const keep=(id,o)=>L[id]={...o,id,at:Date.now(),k:S.ev?.k||''};
export const peek=kind=>{const o=L[idFor(kind)];return o&&o.k===(S.ev?.k||'')?o:null};
export const list=async kind=>{const id=idFor(kind),o=peek(kind);if(o&&Date.now()-o.at<6e4)return o;return ask[id]||(ask[id]=post({a:'top',e:id,...(S.ev?.k?{k:S.ev.k}:{})}).then(o=>keep(id,o)).finally(()=>delete ask[id]))};
// ---- sending
const GAP=2e4;let last=-1e9,quiet=0,bad=0,timer=0,busy=null;
const later=ms=>{clearTimeout(timer);timer=setTimeout(share,ms);timer.unref?.()};
const todo=()=>{const m=kept();return KINDS.map(q=>[q,idFor(q),mine(q)]).filter(([,id,v])=>id in m.s?v!==m.s[id]||m.k&&m.n!==S.name:v>0)};
async function send(){let any=false;const T=todo(),m=S.rk,name=S.name;if(!T.length)return false;last=Date.now();
 for(const[,id,v]of T){const go=v=>post({a:'run',e:id,k:key(),n:name,c:S.car,v}).then(o=>{m.k=S.ev.k;m.s[id]=v;keep(id,o);any=true});
  try{await go(v)}catch(x){/* more than the server believes at once: the highest it takes now, the rest with the next races */if(x.code===422){const o=x.max;if(o>(m.s[id]||0)&&o<v)await go(o)}else throw x}}
 m.n=name;for(const id in m.s)if(/^cw/.test(id)&&id!==idFor('cw'))delete m.s[id];bad=0;return any}
// sends what changed, at most every 20 seconds. Gives true when the server took something; never throws. Without a connection it tries again by itself
export function share(){if(busy)return busy;let wait;try{if(!todo().length)return Promise.resolve(false);wait=Math.max(last+GAP,quiet)-Date.now()}catch{return Promise.resolve(false)}
 if(wait>0){later(wait+50);return Promise.resolve(false)}
 return busy=send().catch(x=>{/* 404: a server from before these lists. Asking it once in ten minutes is enough */const ms=x?.code===404?6e5:Math.min(6e5,3e4*2**bad++);quiet=Date.now()+ms;later(ms+50);return false}).finally(()=>{busy=null;try{save()}catch{}})}
