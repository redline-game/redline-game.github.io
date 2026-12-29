// The screen while a race or a fight is getting ready, like the title of a film: the picture, what you play and where. No goals and tips to read here: the goal comes with the flight over the road (game/flyover.js). Looks: loading.css.
// The bar has one part per real step of the game (watch() below listens to them). Nothing in here waits or runs on a timer.
import {CARS} from '../sim/car.js';
import './loading.css';
import {LEVELS,lvRoute} from '../game/routes.js';import {S} from '../game/store.js';import {PLACES} from '../sim/brawl.js';import {esc,MODES} from './menukit.js';import {aim} from './aim.js';import {PARTY} from '../game/party.js';
// ---- parts
const pic=(id,old)=>`<img class="lx-a" src="img/l_${id}.webp" alt="" decoding="async" fetchpriority="high" draggable="false" onerror="this.onerror=null;this.src='img/${old}.webp'">`;
// a small line for what you play, a big title, and a few words only where no flight over the road follows
const words=(tag,t,goal,more='')=>`<div class="lx-w"><p class="lx-k">${tag}</p><h2><span>${esc(t)}</span></h2>${goal?`<p class="lx-o">${esc(goal)}</p>`:''}${more}</div>`;
const foot=steps=>`<footer class="lx-b"><div class="lx-p"><p role="status"><b>${steps[0][1]}</b><span>1 of ${steps.length}</span></p><div class="lx-s">${steps.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div></div></footer>`;
export const raceSteps=(o,R)=>[['road',(R.base||R.id)==='sky'?'Floating the islands':R.id==='roofs'?'Building the city':R.park?'Building the park':R.ring?'Building the circuit':'Building the mountain road'],['sky','Setting the light'],['car','Rolling out your car'],...(o.net?[['field','Bringing in your friends']]:o.mode==='tag'||o.mode==='race'&&R.ring?[['field',o.mode==='tag'?'Bringing in the drivers':'Lining up the grid']]:o.ghost?[['field','Calling the ghost']]:[]),['draw','Drawing the first picture']];
export const fightSteps=n=>[['sky','Setting the light'],...Array.from({length:n},(_,i)=>['car','Bringing in the cars']),['draw','Drawing the first picture']];
// o: the event as given to Game.start. players: who is in the room
export function loading(o,R0,room){const lv=o.lvl||LEVELS[o.level],R=lv&&!o.lvl?lvRoute(lv):R0,m=MODES[o.mode]?o.mode:'time',net=!!o.net,k=net&&m!=='tag'?'net':m;
 const name=net?(o.ko?'Knockout':m==='tag'?'Tag':m==='stunt'?'Stunts':m==='drift'?'Drift':'Race'):o.climb?'The Climb':o.day||o.bull?'Target Jump':o.lvl?o.lvl.kind:o.rv?'Rival race':o.ko?'Knockout':o.party?PARTY[o.party].n:o.basics?'Driving school':o.school!=null?'Tricks school':o.test?'Test drive':o.free?'Free ride':m==='stunt'?'Stunts':MODES[m],title=lv?lv.name:o.test?CARS[o.car].name:R.name,fly=!net&&!R.park&&m!=='stunt'&&!o.test;
 // with friends: only the names of who is in the room
 const who=net?`<p class="lx-n">${(room?.players||[]).slice(0,8).map(p=>`<b>${esc(p.name)}</b>`).join('')}</p>`:'';
 return`<main class="scr lx x-${k}" data-r="${R.id}">${o.bl===2?pic('sky2','c_sky2'):pic(R.base||R.id,'c_'+(R.base||R.id))}${words(name,title,fly?'':aim({...o,mode:m},R),who)}${foot(raceSteps(o,R))}</main>`}
// a car fight. p: {arena,car,n,lives,level}
export function fightLoading(p){const A=PLACES[p.arena];return`<main class="scr lx x-fight" data-r="a_${p.arena}">${pic('a_'+p.arena,'a_'+p.arena)}${words(p.cup?`Round ${p.cup.i} of ${p.cup.n}`:p.rule?A.name:'Car fight',p.rule?PARTY[p.rule].n:A.name,p.rule?PARTY[p.rule].s:'The last car left wins')}${foot(fightSteps(p.n+1))}</main>`}
// ---- the bar. The game's own functions are listened to, once; only the screen that is up now gets told
let cur=null;
export function watch(g){if(g.lxw)return;g.lxw=1;const tap=(o,k,before,after)=>{const f=o[k];if(typeof f!=='function')return;o[k]=function(...a){const c=cur;before?.(c,a);const p=f.apply(this,a);if(after&&p?.then)p.then(()=>{if(c&&c===cur)after(c,a)},()=>{});return p}};
 tap(g,'ring',null,(c,[id])=>{if(c.id===id)c.done('road')});tap(g,'road',null,c=>{if(!c.ring)c.done('road')});tap(g,'setCar',c=>{if(c?.race&&c.has('road'))c.done('sky')},c=>{if(c.race&&c.has('sky'))c.done('car')});tap(g,'prime',c=>{if(c?.race&&c.has('car'))c.done('field')});
 tap(g.gfx,'setWeather',null,c=>{if(!c.race)c.done('sky')});tap(g.gfx,'prime',c=>{if(c&&!c.race)c.all('car')})}
export function watchFight(a){if(a.lxw)return;a.lxw=1;const f=a.view;a.view=function(...x){const c=cur,p=f.apply(this,x);p.then(()=>{if(c&&c===cur&&!c.race)c.done('car')},()=>{});return p}}
// puts the bar of screen n to work. steps: [key, text], in the order they are shown
export function follow(n,steps,info){const I=[...n.querySelectorAll('.lx-s i')],b=n.querySelector('.lx-p b'),t=n.querySelector('.lx-p span'),ok=steps.map(()=>false);const show=()=>{const at=ok.indexOf(false),d=ok.filter(Boolean).length;I.forEach((e,i)=>{e.className=i<d?'ok':i===d?'on':''});if(at<0)return;if(b.textContent!==steps[at][1])b.textContent=steps[at][1];t.textContent=`${Math.min(d+1,ok.length)} of ${ok.length}`};
 return cur={...info,node:n,has:k=>steps.every(([q],i)=>q!==k||ok[i]),done(k){const i=steps.findIndex(([q],i)=>q===k&&!ok[i]);if(i>=0){ok[i]=true;show()}},all(k){steps.forEach(([q],i)=>{if(q===k)ok[i]=true});show()}}}
export const drop=()=>{cur=null;for(const e of document.querySelectorAll('body>.lx'))e.remove()};
// the race is ready: the screen leaves the menus and fades over the first pictures of the race. It takes no clicks meanwhile
export function leave(){const c=cur;drop();if(!c?.node.isConnected)return;const n=c.node;if(S.set.motion===0||matchMedia('(prefers-reduced-motion:reduce)').matches){n.remove();return}for(const e of n.querySelectorAll('.lx-s i'))e.className='ok';n.classList.add('bye');n.setAttribute('aria-hidden','true');document.body.append(n);n.addEventListener('animationend',e=>{if(e.target===n)n.remove()});setTimeout(()=>n.remove(),700)}
// something would not load
export function failed(n,home){const p=n.querySelector('.lx-p');if(!p)return;cur=null;p.innerHTML='<p role="alert"><b>This could not load. Check your internet.</b></p><div class="lx-x"><button class="k-btn k-redb" data-x="re">Reload the game</button><button class="k-btn" data-x="home">Main menu</button></div>';p.onclick=e=>{const k=e.target.closest('[data-x]')?.dataset.x;if(k==='re')location.reload();else if(k==='home')home()};p.querySelector('button').focus({preventScroll:true})}
// fetch the picture of the road that is chosen now, once the player stays on it for a moment
const got=new Set();let tm=0;export function early(id){clearTimeout(tm);if(!id||got.has(id))return;tm=setTimeout(()=>{got.add(id);const i=new Image();i.fetchPriority='low';i.src=`img/l_${id}.webp`},350)}
