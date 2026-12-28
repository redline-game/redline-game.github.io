// The shared leaderboard of the daily and weekly events. It keeps, per event and browser: a made-up name, the best result, the car and the driven line of the fastest.
// No accounts, no addresses, no cookies. key: a random word the browser made up for itself; it is never given to anybody else.
// The rivals of each circuit (ids r-neon) live here too: any car, no end, and every row keeps its driven line, because each driver is somebody's next rival.
// Those lines stay in the store and a row in memory only says g:1.
// store: load(e) -> rows, line(e,key) -> driven line, save(e,row), cut(e,key), drop(keepList), forget(key). worker.js keeps them in the database of Cloudflare, rooms.js in memory.
import {eventOf,idAt,parkAt,bullAt,before,cmp,possible,RIVALS} from '../src/game/events.js';import {safeName} from '../src/core/names.js';import {trace} from '../src/game/ghostlink.js';
const TOP=50,GHOSTS=10,FULL=20000,RFULL=1000,LATE=20*6e4;
export const memory=()=>{const M=new Map();return{load:e=>[...(M.get(e)?.values()||[])].map(r=>({...r,g:e[1]==='-'&&r.g?1:r.g})),line:(e,k)=>M.get(e)?.get(k)?.g||'',save(e,r){(M.get(e)||M.set(e,new Map()).get(e)).set(r.k,{...r})},cut(e,k){M.get(e)?.delete(k)},drop(L){for(const e of M.keys())if(!L.includes(e))M.delete(e)},forget(k){for(const m of M.values())m.delete(k)}}};
export function makeBoard(store,clock=Date.now){const E=new Map(),hits=new Map();let swept=0;
 // this week and the four before it, today and the seven days before it, the same for the park
 const kept=t=>{const L=[];for(const[at,n]of[[idAt(false,t),8],[idAt(true,t),5],[parkAt(t),8],[bullAt(t),8]]){let id=at;for(let i=0;i<n&&id;i++){L.push(id);id=before(id)}}return[...L,...RIVALS]};
 const rows=id=>{let R=E.get(id);if(!R){const e=eventOf(id);R=store.load(id).sort((a,b)=>cmp(e,a.v,b.v)||a.t-b.t);E.set(id,R)}return R};
 // at most 60 questions a minute from one address. The address is only counted, never written down
 const busy=(ip,t)=>{if(hits.size>5000)hits.clear();const m=Math.floor(t/6e4),h=hits.get(ip);if(!h||h.m!==m){hits.set(ip,{m,n:1});return false}return++h.n>60};
 const list=(e,k,t)=>{const R=rows(e.id),show=(r,i)=>({p:i+1,n:r.n,v:r.v,id:r.i,...(r.g?{g:1}:{}),...(r.k===k?{me:1}:{})}),at=k?R.findIndex(r=>r.k===k):-1;return{s:t,n:R.length,top:R.slice(0,TOP).map(show),me:at<0?null:show(R[at],at),near:at>=TOP?R.slice(at-2,at+3).map((r,i)=>show(r,at-2+i)):[]}};
 /* the driver just ahead of time v: the slowest one who is still quicker. Without a time: the slowest of all */
 const ahead=(R,k,v)=>{for(let i=R.length-1;i>=0;i--)if(R[i].k!==k&&R[i].g&&(v==null||R[i].v<v))return{p:i+1,id:R[i].i,n:R[i].n,v:R[i].v,t:R[i].t};return null};
 return{size:id=>rows(id).length,call(b,ip=''){const t=clock();if(busy(ip,t))return[429,{}];if(!b||typeof b!=='object')return[400,{}];const k=/^[0-9a-f]{24}$/.test(b.k)?b.k:'',L=kept(t);
  if(t-swept>36e5){swept=t;store.drop(L);for(const id of E.keys())if(!L.includes(id))E.delete(id)}
  if(b.a==='del'){if(!k)return[400,{}];store.forget(k);for(const R of E.values()){const i=R.findIndex(r=>r.k===k);if(i>=0)R.splice(i,1)}return[200,{ok:1}]}
  // all circuits where this browser is on the list: its place, and who came past last
  if(b.a==='rivs'){if(!k)return[400,{}];const out=[];for(const id of RIVALS){const R=rows(id),i=R.findIndex(r=>r.k===k);if(i<0)continue;let q=null;for(let j=0;j<i;j++)if(!q||R[j].t>q.t)q=R[j];out.push({e:id,p:i+1,of:R.length,v:R[i].v,...(q?{by:{n:q.n,v:q.v,t:q.t}}:{})})}return[200,{s:t,all:out}]}
  const e=L.includes(b.e)?eventOf(b.e):null;if(!e)return[404,{s:t}];
  if(b.a==='top')return[200,list(e,k,t)];
  if(b.a==='riv'){if(!e.rival)return[400,{}];const R=rows(e.id),v=b.v>0&&Number.isFinite(b.v)?b.v:null;return[200,{...list(e,k,t),up:ahead(R,k,v)}]}
  if(b.a==='ghost'){const r=rows(e.id).find(r=>r.i===b.id),g=r?.g?(r.g===1?store.line(e.id,r.k):r.g):'';return g?[200,{g}]:[404,{s:t}]}
  if(b.a!=='run'||!k)return[400,{}];if(t>e.end+LATE)return[410,{s:t}];
  const v=e.mode!=='time'?Math.round(b.v):Math.round(b.v*1000)/1000;if(!possible(e,v))return[422,{s:t}];
  // a time counts only together with the line that was driven, and that line must be a whole run of this event in this car
  if(e.mode==='time'){const g=typeof b.g==='string'&&b.g.length<=(e.rival?6000:12000)?trace(b.g):null;if(!g||e.car&&g.car!==e.car||Math.abs(g.time-v)>.002||(e.week?g.track.split('.')[0]!==e.track:g.route!==e.route)||g.far<e.len*.97||g.top>(e.rival?145:130))return[422,{s:t}]}
  const R=rows(e.id),i=R.findIndex(r=>r.k===k),old=R[i],n=safeName(b.n,'Driver');if(!old&&e.rival&&R.length>=RFULL){/* a full list lets its slowest driver go */const z=R[R.length-1];if(cmp(e,v,z.v)>=0)return[200,list(e,k,t)];R.pop();store.cut(e.id,z.k)}if(!old&&R.length>=FULL)return[507,{s:t}];
  /* the daily Bullseye is one try: the first result stays */if(!old||!e.bull&&cmp(e,v,old.v)<0){if(old)R.splice(i,1);const r={i:old?.i||R.reduce((a,q)=>Math.max(a,q.i),0)+1,k,n,v,t,g:''};let p=R.findIndex(q=>cmp(e,v,q.v)<0);if(p<0)p=R.length;if(e.mode==='time'&&(p<GHOSTS||e.rival))r.g=b.g;R.splice(p,0,r);store.save(e.id,r);if(e.rival)r.g=1;const out=e.rival?null:R[GHOSTS];if(out?.g){out.g='';store.save(e.id,out)}}
  else if(old.n!==n){old.n=n;store.save(e.id,old.g===1?{...old,g:store.line(e.id,k)}:old)}
  return[200,list(e,k,t)]}}}
