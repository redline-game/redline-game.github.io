// Saves the whole game under a code, so it comes back on a new phone, in another browser or in the Home Screen app.
// The code never leaves the device: a key made from it locks the game first, and the server only holds the locked text. Whoever has the code has the game.
import {base} from './link.js';import {key} from './board.js';import {S,save,sound,put} from '../game/store.js';
const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',te=new TextEncoder();
export const tidy=c=>String(c||'').toUpperCase().replace(/O/g,'0').replace(/[^A-Z0-9]/g,'').replace(/0/g,'Q').replace(/[1I]/g,'L').slice(0,16),pretty=c=>c.match(/.{1,4}/g)?.join('-')||'';
const fresh=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>A[b%32]).join('');
const keys=async c=>{const k=await crypto.subtle.importKey('raw',te.encode('redline '+c),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('redline frontier save'),iterations:150000},k,384));return{id:[...b.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join(''),k:await crypto.subtle.importKey('raw',b.slice(16),'AES-GCM',false,['encrypt','decrypt'])}};
let mem={};const get=async c=>mem.c===c?mem.q:(mem={c,q:await keys(c)}).q;
const pipe=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new T('gzip'))).arrayBuffer()),b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},un64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
export async function lock(o,c){const{k}=await get(c),raw=te.encode(JSON.stringify(o)),z=typeof CompressionStream==='function',u=z?await pipe(raw,CompressionStream):raw,iv=crypto.getRandomValues(new Uint8Array(12)),e=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,u)),w=new Uint8Array(13+e.length);w[0]=z?1:0;w.set(iv,1);w.set(e,13);return b64(w)}
export async function unlock(t,c){const{k}=await get(c),w=un64(t),u=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:w.slice(1,13)},k,w.slice(13)));return sound(JSON.parse(new TextDecoder().decode(w[0]?await pipe(u,DecompressionStream):u)))}
const ask=async(a,o,ms=15000)=>{const B=base();if(!B)throw Error('No connection.');const r=await fetch(B+'/share',{method:'POST',body:JSON.stringify({a,...o,k:key()}),headers:{'Content-Type':'text/plain'},signal:AbortSignal.timeout(ms)});let j={};try{j=await r.json()}catch{}if(!r.ok){const e=Error('server '+r.status);e.code=r.status;e.j=j;throw e}return j};
// recorded drives are the largest part. When a game gets too large for the server they stay behind, everything else goes along
const lean=o=>{const q=structuredClone(o);for(const n of['best','friends'])for(const k in q[n]||{})for(const g of[].concat(q[n][k]))if(g&&typeof g==='object'){delete g.data;delete g.code}return q};
const mark=()=>JSON.stringify([S.xp,S.cr,S.st,S.own,S.up,S.tr?.n,S.tr?.got,S.on,S.name,S.paint,S.set]).length+'.'+[S.xp,S.cr,S.tr?.n,S.st?.races,(S.own||[]).length,(S.on?.fr||[]).length].join('.');
let last='',busy=null,when=0;
// S.keep={c: code, r: revision on the server, t: time, w: 1 when another device has saved something newer}
export const kept=()=>S.keep&&typeof S.keep==='object'&&S.keep.c?S.keep:null;
export const store=(force=false)=>busy||(busy=(async()=>{const c=kept()?.c||fresh(),{id}=await get(c),o={...S};delete o.keep;let d=await lock(o,c);if(d.length>1.3e6)d=await lock(lean(o),c);try{const j=await ask('keep',{i:id,d,r:kept()?.r||0,...(force?{f:1}:{})});S.keep={c,r:j.r,t:j.t};last=mark();when=Date.now();save();return S.keep}catch(e){if(e.code===409&&kept()){S.keep.w=1;save()}throw e}})().finally(()=>{busy=null}));
// is there a game behind this code? Gives a few facts to show before anything is replaced
export async function look(code){const c=tidy(code);if(c.length!==16){const e=Error('The code has 16 letters and numbers.');e.code=1;throw e}const{id}=await get(c),j=await ask('fetch',{i:id}),o=await unlock(j.d,c);if(!o||typeof o!=='object'||Array.isArray(o)||!o.st)throw Error('broken');return{c,r:j.r,t:j.t,o}}
// takes it: the game on this device is put aside first (redline.v2.before), then the page starts again
export function take(q){put({...q.o,keep:{c:q.c,r:q.r,t:q.t}});location.reload()}
// quietly in the background: after something was earned, every few minutes at most, and when the page is left
export function tick(now=false){if(!kept()||S.keep.w||busy||!base())return;const m=mark();if(m===last||!now&&Date.now()-when<18e4)return;store().catch(()=>{when=Date.now()})}
// at the start: did another device save something newer? on(): tell the player
export async function check(on){const k=kept();if(!k||!base())return;last=mark();when=Date.now();try{const{id}=await get(k.c),j=await ask('rev',{i:id});if(j.r>k.r){S.keep.w=1;save();on()}else if(S.keep.w){delete S.keep.w;save()}}catch(e){if(e.code===404){S.keep.r=0;save();store().catch(()=>{})}}}
export async function drop(){const k=kept();if(!k)return;const{id}=await get(k.c);await ask('unkeep',{i:id});delete S.keep;save()}
