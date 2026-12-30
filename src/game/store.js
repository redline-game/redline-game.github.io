import {EDITIONS} from '../sim/editions.js';import {checkName} from '../core/names.js';
const K='redline.v2';const D={name:'Driver',car:'kestrel',paint:{rf180:0,strada:0,kestrel:0,solenne:0,vortex:0,ironvale:0,norden:0,arden:0,marlow:0,corvane:0,halden:0,brannock:0,harrow:0,falkner:0,kaido:0,ravento:0,seraph:0,monarch:0,castellan:0},best:{},friends:{},xp:0,cr:0,up:{},st:{races:0,wins:0,dist:0,time:0,drift:0,air:0,jumps:0,falls:0,top:0},ch:{},log:[],set:{quality:'auto',volume:.6,sfx:1,mus:.6,rumble:true,auto:true,drift:'normal',hbb:false,abs:true,tc:false,units:'km/h',motion:1,steady:false,touch:'wheel',clips:true}};
// what the player has (friends, cars, credits, times) lives here and an update never clears it. Rule for every new version: only add to it, never rename K and never drop a field; tools/check-saves.mjs watches this.
// A second copy is made at each start. If the first one is ever missing or broken, the game goes on from the copy
const good=x=>x&&typeof x==='object'&&!Array.isArray(x),get=k=>{try{const x=JSON.parse(localStorage.getItem(k));return good(x)?x:null}catch{return null}};
let s=get(K);if(s){try{localStorage.setItem(K+'.copy',JSON.stringify(s))}catch{}}else if(s=get(K+'.copy')){try{localStorage.setItem(K,JSON.stringify(s))}catch{}}
/* asks the browser not to tidy the save away when space runs low (Firefox would show a question for it) */try{if(!/Firefox/.test(globalThis.navigator?.userAgent||''))globalThis.navigator?.storage?.persist?.().catch(()=>{})}catch{}
// coming from the old address of the game: its saved progress arrives after the # and is used only if nothing has been earned here yet.
// Only plain numbers, switches and short simple words get through
const clean=(v,d=0)=>{if(typeof v==='number')return Number.isFinite(v)?v:0;if(typeof v==='boolean'||v===null)return v;if(typeof v==='string')return/^[\w |.,:#+-]{0,60}$/.test(v)?v:'';if(d>6||typeof v!=='object')return 0;if(Array.isArray(v))return v.slice(0,4000).map(x=>clean(x,d+1));const o={};for(const k in v)if(/^[\w|.:-]{1,60}$/.test(k)&&k!=='__proto__'&&k!=='constructor'&&k!=='prototype')o[k]=clean(v[k],d+1);return o};
// a whole saved game that comes back from the server (net/keep.js): plain data only, texts without signs that could become page code, ghosts may be long
export const sound=(v,d=0)=>{if(typeof v==='number')return Number.isFinite(v)?v:0;if(typeof v==='boolean'||v===null)return v;if(typeof v==='string')return v.length<3e6&&!/[<>"`\\]/.test(v)?v:'';if(d>9||typeof v!=='object')return 0;if(Array.isArray(v))return v.slice(0,20000).map(x=>sound(x,d+1));const o={};for(const k of Object.keys(v))if(/^[^<>"`\\]{1,200}$/.test(k)&&k!=='__proto__'&&k!=='constructor'&&k!=='prototype')o[k]=sound(v[k],d+1);return o};
export const put=o=>{const t=JSON.stringify(o),L=localStorage,old=JSON.stringify(S);/* room for the new one first: the second copy and the backup only when there is space */try{L.removeItem(K+'.copy');L.removeItem(K+'.before');L.setItem(K,t)}catch(e){try{L.setItem(K,old)}catch{}throw e}frozen=true;/* nothing of the old game may be written after this */try{L.setItem(K+'.before',old)}catch{}try{L.setItem(K+'.copy',t)}catch{}};let frozen=false;
const mv=/^#keep=(.+)$/.exec(globalThis.location?.hash||'');if(mv){try{const q=clean(JSON.parse(decodeURIComponent(escape(atob(mv[1])))));if(q&&typeof q==='object'&&!Array.isArray(q)&&!(s&&(s.xp>0||s.cr>0))){s=q;localStorage.setItem(K,JSON.stringify(q))}}catch{}try{history.replaceState(null,'',location.pathname+location.search)}catch{}}
export const S={...structuredClone(D),...(s||{})};S.set={...D.set,...S.set};S.paint={...D.paint,...S.paint};S.st={...D.st,...S.st};
// 6: nitro along the walls no longer wins and six circuits have new loops, so circuit times and ghosts start again. The old results stay in S.old, so medals already won in the career still count (career.js)
if(S.geo!==6){const gone=/^(skyline|lagoon|twins|docks|works|crown|pier|foundry|neon|tide|canyon|frost|caldera|cloud)\|/;for(const n of['best','friends'])for(const k in S[n])if(gone.test(k)){if(n==='best')(S.old||(S.old={}))[k]={time:S[n][k].time,score:S[n][k].score,pos:S[n][k].pos,far:S[n][k].far};delete S[n][k]}S.geo=6}
// the floating wheel replaced the arrows as the standard way to steer by touch
if(!S.set.tv){S.set.tv=2;S.set.touch='wheel'}
delete S.street;if(!['kestrel','solenne','vortex','strada','ironvale','rf180','norden','arden','marlow','corvane','halden','brannock','harrow','falkner','kaido','ravento','seraph','monarch','castellan'].includes(S.car)&&!EDITIONS[S.car])S.car='kestrel';for(const id in EDITIONS)S.paint[id]??=0;
// new players get a made-up name; they can change it in Profile
const A=['Swift','Turbo','Drifty','Lucky','Midnight','Rapid','Silver','Wild','Neon','Dusty','Royal','Sharp','Velvet','Rogue','Sunny','Loud'],B=['Falcon','Fox','Comet','Badger','Viper','Otter','Rocket','Lynx','Raven','Moose','Shark','Panda','Wolf','Gecko','Tiger','Hornet'];
export const randomName=()=>{const r=a=>a[Math.random()*a.length|0];return`${r(A)}${r(B)}${10+(Math.random()*90|0)}`};
// touch screens: the player gives gas, no car drives by itself. The hints about it are shown once more
// the player's own camera behind the car: height, distance and how far it looks down. .5 is the usual place
for(const k of['camH','camD','camT'])if(!(S.set[k]>=0&&S.set[k]<=1))S.set[k]=.5;
if(S.set.ped!==4){if(S.set.ped!==3)S.set.touch='arrows';S.set.ped=4;delete S.set.autogas;if(S.teach)delete S.teach.steer,delete S.teach.drift}
// a saved name that breaks the name rules is replaced too
if(!S.name||S.name==='Driver'||!checkName(S.name).ok){S.name=randomName();try{localStorage.setItem(K,JSON.stringify(S))}catch{}}
export function save(){if(frozen)return true;try{localStorage.setItem(K,JSON.stringify(S));return true}catch{return false}}
export const bestKey=(r,m)=>r+'|'+m;
export const better=(m,a,b)=>!b||(m==='stunt'?a.pts>b.pts:m==='drift'?a.score>b.score:m==='clock'?a.far>b.far:m==='race'?(a.pos<b.pos||a.pos===b.pos&&a.time<b.time):a.time<b.time);
