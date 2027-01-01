// Experience, credits, challenges and records. Everything is kept in this browser only.
import {EDITIONS,like} from '../sim/editions.js';import {S,save,bestKey} from './store.js';import {LEVELS,CHAPTERS,medal,routeOf,recorded} from './routes.js';import {fmtInt} from '../core/util.js';import {learn,num,pays,careerPay} from './skill.js';import {ALLC} from './stunts.js';
export const lvKey=i=>{const l=LEVELS[i];return bestKey(l.r,l.m)+(l.m==='race'?'|'+i:'')};
// results from before a road was rebuilt still count for the career
export const lvMedal=i=>{const l=LEVELS[i],k=lvKey(i),o=S.old?.[k],m=medal(l.r,l.m,S.best[k],l);return o?Math.max(m,medal(l.r,l.m,o,l)):m};
const need=l=>300+(l-1)*120;
export function rank(xp=S.xp){let l=1;while(xp>=need(l)&&l<99){xp-=need(l);l++}return{l,xp,need:need(l)}}
// challenges are counted from a snapshot of the lifetime totals taken when they were handed out
const POOL={day:[['races',3,'Finish 3 events',300],['jumps',12,'Land 12 jumps',300],['drift',20000,'Score 20,000 drift points',350],['dist',15000,'Drive 15 km',300],['wins',1,'Win a race',400],['air',15,'Spend 15 seconds in the air',300],['medals',2,'Earn 2 medals',350],['clean',2,'Finish 2 events without a crash',350]],
 week:[['races',15,'Finish 15 events',1200],['wins',5,'Win 5 races',1500],['drift',150000,'Score 150,000 drift points',1400],['dist',90000,'Drive 90 km',1200],['jumps',80,'Land 80 jumps',1200],['golds',3,'Earn 3 gold medals',1600]]};
const stamp=k=>{const d=new Date();if(k==='week')d.setDate(d.getDate()-(d.getDay()+6)%7);return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
export function challenges(){let ch=false;const out={};for(const k of['day','week']){const id=stamp(k);let c=S.ch[k];if(!c||c.id!==id){let h=0;for(const x of k+id)h=(h*31+x.charCodeAt(0))>>>0;const P=POOL[k].map((_,i)=>i),pick=[];while(pick.length<3){h=(Math.imul(h,1664525)+1013904223)>>>0;pick.push(P.splice((h>>>8)%P.length,1)[0])}c=S.ch[k]={id,pick,from:{...S.st},got:[]};ch=true}out[k]=c.pick.map(i=>{const[s,n,t,r]=POOL[k][i];return{i,k:s,t,n,r,v:Math.min(n,Math.max(0,(S.st[s]||0)-(c.from[s]||0))),done:c.got.includes(i)}})}if(ch)save();return out}
// when new challenges are handed out, in milliseconds from now
export const nextIn=k=>{const d=new Date();d.setHours(24,0,0,0);if(k==='week')d.setDate(d.getDate()+(8-d.getDay())%7);return d-Date.now()};
// THE reward rule, used by award(), pay() and every page that shows a reward: [credits, experience].
// m: medal 0 to 3, had: the medal before, pos: place in a race or a round of Tag, tricks and score: points that add a little more
export function reward(mode,m=0,had=0,pos=0,{tricks=0,score=0}={}){const tg=mode==='tag',rc=mode==='race',win=pos===1&&(tg||rc);
 return[100+Math.min(400,Math.round(tricks/20))+m*100+(win?150:0)+(m>had?(m-had)*250:0),60+m*50+(rc?Math.max(0,120-pos*25):0)+(tg?Math.max(0,110-pos*25):0)+Math.min(120,Math.round((score+tricks*4)/250))+(m>had?80:0)]}
// the first win of a day pays double. A win: first place against somebody, or a gold medal where one drives alone. days are the player's own, not those of the server
export const today=()=>stamp('day');
export const isWin=(o,res)=>o.mode==='race'||o.mode==='tag'||o.mode==='fight'?res.pos===1&&(res.n?res.n>1:!!o.net||o.boss!=null||(res.table?.length||0)>1):!routeOf(o.route).my&&medal(o.route,o.mode,res,o.lvl||(o.level!=null?LEVELS[o.level]:null))===3;
export const firstWin=()=>S.fw!==today();
// true once a day, for the win that gets it
export const useFirst=()=>firstWin()&&!!(S.fw=today());
// totals for the accomplishments that are the same for races and car fights: days with a game, days in a row, events with friends, party modes
export function played(o,res){const s=S.st,add=k=>s[k]=(s[k]||0)+1,d=today();if(s.day!==d){const y=new Date();y.setDate(y.getDate()-1);s.row=s.day===`${y.getFullYear()}-${y.getMonth()+1}-${y.getDate()}`?(s.row||0)+1:1;s.rowb=Math.max(s.rowb||0,s.row);s.day=d;add('days')}if(o.net)add('net');if(o.ev)add('evs');const p=o.party||o.rule;if(p){if(!S.pm||typeof S.pm!=='object')S.pm={};S.pm[p]=(S.pm[p]||0)+1;if(o.mode!=='stunt'&&o.mode!=='clock'&&res.pos===1)add('pw')}}
// after an event: totals, rewards and any finished challenge
export function award(o,res){const st=S.st,before=rank(),lv=o.lvl||(o.level!=null?LEVELS[o.level]:null),tg=o.mode==='tag',m=tg||o.boss!=null&&res.pos>1?0:medal(o.route,o.mode,res,lv),/* a player's own track: no extra for a first medal, and short events pay less, so building tiny tracks is not a way to get rich */own=!!routeOf(o.route).my&&!o.ev,had=own?m:res.old?medal(o.route,o.mode,res.old,lv):0;challenges();st.races++;{const id=res.run?.car||S.car;S.use||={};S.use[id]=(S.use[id]||0)+1}st.dist+=Math.round(res.dist);st.time+=Math.round(res.time);st.drift+=res.score|0;st.air=+((st.air||0)+res.air).toFixed(1);st.jumps+=res.jumps;st.falls+=res.falls;st.top=Math.max(st.top,res.top);if(!res.falls)st.clean=(st.clean||0)+1;if(m&&!own)st.medals=(st.medals||0)+1;if(m===3&&!own)st.golds=(st.golds||0)+1;if(o.mode==='race'&&res.pos===1)st.wins++;
 const lk=tg?'tag':'race',mul=o.cv&&!o.net?careerPay(o.cv):o.lv&&!o.net?pays(num(lk,o.lv)):1;const part=!lv&&o.part>0&&o.part<1?o.part:1;/* a race with fewer laps pays its part */let[cr,xp]=reward(o.mode,m,had,res.pos,{tricks:res.stunt||0,score:res.score});const ln=o.long?1.6:1;/* Endurance pays more */cr=Math.round(cr*mul*part*ln/10)*10;xp=Math.round(xp*mul*part*ln);
 // how good the next rivals are, and combos landed for the first time
 const sk=!o.net&&(tg||o.mode==='race')&&(o.lv==='me'||res.own!=null)?learn(lk,o.lv==='me'?res.pos:null,res.table?.length||1,res.own??null):null,nw=[];{const T=S.combos&&typeof S.combos==='object'?S.combos:S.combos={};for(const c of res.made||[]){if(!T[c]&&ALLC.includes(c)){nw.push(c);cr+=200;xp+=60}T[c]=(T[c]||0)+1}}st.combo=Math.max(st.combo||0,res.combo||0);st.tricks=(st.tricks||0)+(res.tricks||0);/* takedowns pay by the piece, up to ten in a race */if(res.tds){st.tds=(st.tds||0)+res.tds;cr+=100*Math.min(10,res.tds)}if(res.ccs)st.ccs=(st.ccs||0)+res.ccs;if(own){const k=ownPay(res.time);cr=Math.round(cr*k);xp=Math.round(xp*k)}const first=isWin(o,res)&&useFirst();if(first)cr*=2;cr=Math.round(cr*boost()/10)*10;const ch=[];const all=challenges();for(const k of['day','week'])for(const c of all[k])if(!c.done&&c.v>=c.n){S.ch[k].got.push(c.i);ch.push(c.t);cr+=c.r;xp+=c.r>>1}
 const sc=!o.net&&!o.ev&&reveal(res.run.car)?res.run.car:null;S.xp+=xp;S.cr+=cr;if(!(o.ev&&routeOf(o.route).my))S.log=[{r:o.route,m:o.mode,t:+res.time.toFixed(3),s:(res.pts??res.score)|0,f:res.far||0,p:o.mode==='race'||tg?res.pos:0,g:m,d:Date.now(),c:res.run.car},...S.log].slice(0,12);save();const after=rank();return{xp,cr,ch,nw,sc,sk:o.lv==='me'?sk:null,medal:m,first,up:after.l>before.l?after.l:0}}
import {STEPS,price,reveal} from './upgrades.js';
export function buy(id,k){const u=S.up[id]||(S.up[id]={}),l=u[k]||0;if(l>=STEPS||S.cr<price(k,l))return false;S.cr-=price(k,l);u[k]=l+1;S.st.parts=(S.st.parts||0)+1;save();return true}

// what an event pays the next time it is finished with this medal: [credits, experience], without the extra for tricks and drifts
// the most a gold medal in Quick race can bring, without tricks: the same sums as award() below
const ownPay=t=>Math.min(1,t/100);
export function offer(id,mode){const R=routeOf(id);if(R.my){const k=ownPay(mode==='clock'?60:recorded(R)),w=mode==='race';return[Math.round((400+(w?150:0))*k*boost()),Math.round((210+(w?95:0))*k)]}const had=medal(id,mode,S.best[bestKey(id,mode)]),up=3-had,r=mode==='race';return[Math.round((400+(r?150:0)+up*250)*boost()/10)*10,210+(r?95:0)+(up?80:0)]}
export function pay(i,m){const l=LEVELS[i];return reward(l.m,m,lvMedal(i),l.m==='race'?m?4-m:4:0)}
// Chapters open with medals. An event you have already driven, or the one right after it, is always open, so an older saved game loses nothing.
const NEED=[0,1,3,4,7,9,11,14,17,20,24,28,33,40,48,30];
export const medals=()=>LEVELS.reduce((a,_,i)=>a+lvMedal(i),0);
export const chNeed=c=>NEED[c]||0;
export const evOpen=(i,n=medals())=>!!S.vip||n>=chNeed(LEVELS[i].ch)||!!S.best[lvKey(i)]||i>0&&!!S.best[lvKey(i-1)];
// Cars are bought with credits. The Kestrel is free, and every car can be tried in a quick race before you buy it.
export const COST={kestrel:0,rf180:1500,marlow:2000,norden:2500,harrow:3000,ironvale:3500,strada:5000,brannock:7000,arden:8500,corvane:10000,vortex:12000,solenne:16000,halden:20000,falkner:4000,kaido:4500,ravento:14000,seraph:18000,monarch:26000,castellan:7800};for(const id in EDITIONS)COST[id]=EDITIONS[id].cost;
// designs for the paint, bought once and good for every car. A legend brings its own
export const hasDesign=(k,price)=>!price||!!S.dsg?.includes(k),buyDesign=(k,price)=>{if(hasDesign(k,price)||S.cr<price)return false;S.cr-=price;(S.dsg||=[]).push(k);save();return true};
// a saved game from before cars had a price keeps every car it ever used
if(!Array.isArray(S.own)){const o=new Set(['kestrel',S.car]);for(const k in S.up)if(Object.values(S.up[k]||{}).some(Boolean))o.add(k);for(const k in S.paint)if(S.paint[k])o.add(k);for(const l of S.log)o.add(l.c);for(const k in S.best)o.add(S.best[k]?.car);S.own=[...o].filter(k=>k in COST);save()}
export const owned=id=>S.own.includes(id);
// the ultra rare cars also ask for trophies. They are not spent: it is enough to have had that many once
// every part of the car on the Trophy Road (1,000 trophies) makes all events pay 5% more, 60% at most
export const BOOST=5,boostAt=n=>Math.min(12,Math.floor(Math.max(0,+n||0)/1000))*BOOST,boost=()=>1+boostAt(S.tr?.hi)/100;
export const needTro=id=>EDITIONS[id]?.tro||0,troOk=id=>(S.tr?.hi||0)>=needTro(id),canBuy=id=>S.cr>=COST[id]&&troOk(id);
export function buyCar(id){if(owned(id)||!canBuy(id))return false;S.cr-=COST[id];S.own.push(id);S.car=id;save();return true}
// the garages: which ones the player has and which one is in use
export const hasRoom=(id,p)=>!p||!!S.rooms?.includes(id),buyRoom=(id,p,tro=0)=>{if(hasRoom(id,p)||S.cr<p||(S.tr?.hi||0)<tro)return false;S.cr-=p;(Array.isArray(S.rooms)?S.rooms:S.rooms=[]).push(id);S.room=id;save();return true};
export const favourite=()=>{const u=S.use||{};let b=null;for(const k in u)if(k in COST&&(!b||u[k]>u[b]))b=k;return b||S.car};
