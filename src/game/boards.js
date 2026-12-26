// Leaderboards: the ten best runs of every road and mode, kept in this browser only. No page code here, so Node can test it (tools/check-boards.mjs).
import {ALL,LEVELS,PACE,recorded,routeOf} from './routes.js';import {S} from './store.js';
export const KEY='redline.boards.v1',TOP=10;
// raise a road's number when its shape changes: its board starts empty again and the old runs are put aside. A road that is not named here counts as 1
export const TRACK_V={...Object.fromEntries(ALL.map(r=>[r.id,r.ring?2:1]))};
const tv=id=>TRACK_V[id]||1;
// what counts, and which way round. lap: the best single lap, from any mode on a circuit
const VAL={time:'time',race:'time',lap:'time',drift:'score',clock:'far'},MORE=new Set(['drift','clock']);
export const BMODES={race:'Race',time:'Time trial',lap:'Best lap',drift:'Drift',clock:'Clock'};
export const modesOf=id=>routeOf(id).ring?['race','time','lap','drift','clock']:['time','drift'];
export const valueOf=(m,e)=>e[VAL[m]];
// laps only matter where the finish depends on them
export const lapsFor=(id,m,laps)=>m==='lap'||m==='clock'?0:laps||routeOf(id).laps||1;
export const idOf=q=>`${q.route}|${q.mode}|${lapsFor(q.route,q.mode,q.laps)}`;
// under 0: a stands before b. Level: the run that was there first stays in front, except that in a race a better place wins
export const order=(m,a,b)=>{const d=valueOf(m,a)-valueOf(m,b);return(MORE.has(m)?-d:d)||(m==='race'?(a.pos||99)-(b.pos||99):0)||0};
// twice the average speed of the computer's recorded lap is out of reach for every car
const FAST=.5;
export function possible(q,e){const r=ALL.find(x=>x.id===q.route),v=valueOf(q.mode,e);if(!r||!modesOf(q.route).includes(q.mode)||!Number.isFinite(v)||v<=0)return false;if(q.mode==='drift')return true;
 const all=r.laps||1,lap=recorded(r)/all;if(q.mode==='clock')return e.time>0&&v/e.time<r.lap/lap/FAST;return v>=FAST*lap*(q.mode==='lap'?1:lapsFor(q.route,q.mode,q.laps))}
// ---- the file. b: boards by id, each {tv,last,list}. old: boards from before a road was rebuilt
const num=v=>Number.isFinite(v)?v:0,str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const entry=e=>e&&typeof e==='object'?{id:num(e.id),name:str(e.name,16),car:str(e.car,16),time:num(e.time),score:num(e.score),far:num(e.far),pos:num(e.pos),laps:num(e.laps),wx:str(e.wx,12),date:num(e.date)}:null;
const fresh=()=>({v:1,n:0,imp:false,b:{},old:{}}),obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
let mem=null,stuck=false;
function read(){if(stuck&&mem)return mem;let d;try{d=JSON.parse(localStorage.getItem(KEY))}catch{}const o=fresh();if(!obj(d)||d.v!==1)return mem&&d===undefined?mem:o;o.n=num(d.n);o.imp=d.imp===true;if(obj(d.old))o.old=d.old;
 if(obj(d.b))for(const k in d.b){const m=/^([a-z0-9]+)\|(\w+)\|(\d+)$/.exec(k),B=d.b[k];if(!m||!obj(B)||!Array.isArray(B.list))continue;const q={route:m[1],mode:m[2],laps:+m[3]};const own=/^my/.test(q.route);if(!own&&!ALL.some(r=>r.id===q.route)||!VAL[q.mode])continue;
  const list=B.list.map(entry).filter(e=>e&&(/* a player's track may not be built yet */own||possible(q,e))).sort((a,b)=>order(q.mode,a,b)).slice(0,TOP),t=num(B.tv)||1;if(t!==tv(q.route)){if(list.length)o.old[`${k}@${t}`]=list}else o.b[k]={tv:t,last:num(B.last),list}}
 for(const k in o.b)for(const e of o.b[k].list)o.n=Math.max(o.n,e.id);return o}
// full or blocked storage: the boards live on in memory until the page is closed
function write(o){mem=o;try{localStorage.setItem(KEY,JSON.stringify(o));stuck=false}catch{stuck=true}return!stuck}
// puts one run on one board of o. place: 0 when it is not among the best ten
function put(o,q,e){const k=idOf(q),B=o.b[k]||(o.b[k]={tv:tv(q.route),last:0,list:[]}),L=B.list,i=L.findIndex(x=>order(q.mode,e,x)<0),at=i<0?L.length:i;e.id=++o.n;if(at<TOP){L.splice(at,0,e);L.length=Math.min(L.length,TOP)}B.last=at<TOP?e.id:0;return{place:at<TOP?at+1:0,of:L.length,id:B.last}}
// a player's track is gone: so are its boards
export function dropBoard(id){const o=load();let n=0;for(const k in o.b)if(k.startsWith(id+'|')){delete o.b[k];n++}if(n)write(o)}
const ms=t=>Math.round(num(t)*1000)/1000;
const make=(r,laps)=>entry({...r,time:ms(r.time),laps});
// once: the best runs from before there were leaderboards. A road that has been rebuilt since then starts empty
function load(){const o=read();if(o.imp)return o;o.imp=true;for(const k in S.best||{}){const m=/^([a-z0-9]+)\|(\w+)(?:\|(\d+))?$/.exec(k),b=S.best[k];if(!m||!obj(b)||m[2]==='lap'||tv(m[1])!==1)continue;const q={route:m[1],mode:m[2],laps:m[3]?LEVELS[+m[3]]?.laps:0};const e=make({...b,name:b.name||S.name,wx:b.weather},lapsFor(q.route,q.mode,q.laps));if(possible(q,e)){put(o,q,e);o.b[idOf(q)].last=0}}write(o);return o}
// ---- Where the boards live. Another place, such as a worldwide list, needs the same two functions and a name that says whose times they are:
//  submit(run) -> {place,of,id,lap,saved}   run: {route,mode,laps,name,car,time,score,far,pos,wx,date,lap}; place 0: not in the ten; null: the run does not count
//  top({route,mode,laps}) -> {list,last}    list: best first, last: id of the newest run when it is on this board
export const device={name:'Times on this device',
 submit(run){const q={route:run.route,mode:run.mode,laps:run.laps},e=make(run,lapsFor(run.route,run.mode,run.laps));if(run.mode==='lap'||!possible(q,e))return null;const o=load(),out=put(o,q,e),l={route:run.route,mode:'lap'},t=make({...run,time:run.lap},0);if(run.lap>0&&possible(l,t))out.lap=put(o,l,t).place;out.saved=write(o);return out},
 top(q){const B=load().b[idOf(q)];return B?{list:B.list.map(e=>({...e})),last:B.last}:{list:[],last:0}}};
export const boards=device;
// false when this browser does not let the game keep anything
export const kept=()=>!stuck;
// lap counts to choose from: the usual one first, then those of short career races and of runs already on a board
export function lapChoices(id,m){const r=routeOf(id);if(!r.ring||m==='lap'||m==='clock')return[];const L=new Set([r.laps]);for(const l of LEVELS)if(l.r===id&&l.m===m&&l.laps)L.add(l.laps);const o=load();for(const k in o.b){const[a,b,n]=k.split('|');if(a===id&&b===m&&o.b[k].list.length)L.add(+n)}return[...L]}
// the computer's recorded run, to compare with. Only where it drove exactly the same thing
export function paceRow(q){const r=routeOf(q.route);if(!['time','drift'].includes(q.mode)||lapsFor(q.route,q.mode,q.laps)!==(r.laps||1))return null;let b=null;for(const e of Object.values(PACE[`${q.route}|${q.mode}`]||{}))if(valueOf(q.mode,e)>0&&(!b||order(q.mode,e,b)<0))b=e;return b&&{pace:true,name:'Pace car (computer)',car:b.car,time:b.time,score:b.score}}
// the list for the screen: places filled in, the computer's row between the runs where it belongs, without a place of its own
export function rows(q,from=boards){const{list,last}=from.top(q),L=list.map((e,i)=>({...e,place:i+1,now:!!last&&e.id===last})),p=paceRow(q);if(p){const i=L.findIndex(e=>order(q.mode,p,e)<0);L.splice(i<0?L.length:i,0,p)}return L}
load();
