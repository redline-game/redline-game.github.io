// The Rivals page under Play, the card on the results screen and the line on the start page. Rules and sending: net/rivals.js, looks: rivals.css
import {owned} from '../game/career.js';
import './rivals.css';import {RINGS,routeOf} from '../game/routes.js';import {S,save} from '../game/store.js';import {CARS} from '../sim/car.js';import {fmtTime,fmtInt} from '../core/util.js';import {safeName} from '../core/names.js';import {peek} from '../game/ghostlink.js';import {ghost} from '../net/board.js';
import {at,best,info,ask,hold,send,late,look,news,seen,pickRival,cpuGhost,PAY} from '../net/rivals.js';import {ORDER} from './menucars.js';import {esc,ico,pic,pick,num,ORD,cr} from './menukit.js';
const nm=x=>x.cpu?x.n:safeName(x.n,'Driver'),of=(p,n)=>n<2?'First driver here':`${ORD(p)} of ${fmtInt(n)}`,sec=v=>v.toFixed(v<10?2:1)+' s';
const GHOSTS={};let card=null;
export const rvNow=()=>{const x=news[0];return x?`${esc(safeName(x.n,'Driver'))} beat you`:S.rivWon?`${S.rivWon} beaten so far`:'New'};
export const rvHome=()=>{const x=news[0];return x?`<button class="k-pan rv-n" data-a="riv" data-v="${x.r}"><b>${esc(safeName(x.n,'Driver'))} beat you by ${sec(x.gap)}</b><small>${esc(routeOf(x.r).name)}. Race back</small></button>`:''};
export const rvCard=()=>{const id='rv'+Date.now().toString(36);card?.then(h=>{const e=document.getElementById(id);if(e)e.innerHTML=h});return`<button class="lb-k ev-k" data-a="rvs" style="--d:.7s" id="${id}"><span class="lb-kh"><b>Looking for your next rival</b></span></button>`};
export const Rivals={
 // a finished rival race. Beating one pays once: the next one is always quicker than the own best time
 rvDone(o,d,w){const r=o.route,t=d.run.time;if(!this.g.fair){card=Promise.resolve('<span class="lb-kh"><b>This run does not count</b></span>');return}
  const fresh=!(d.old?.time<=o.rv.v)&&t<o.rv.v,c=fresh?PAY[o.rv.cpu?'cpu':'real']:0;if(c){S.cr+=c;w.cr+=c;S.rivWon=(S.rivWon||0)+1;save()}const nw=hold(r,Math.round(t*1000)/1000,d.run.code),pay=c?`<em>+${fmtInt(c)} CR, rival beaten</em>`:'';
  const say=(L,off)=>{const n=pickRival(r,L?.up);return`<span class="lb-kh"><b>${L?.me?of(L.me.p,L.n):off?'Rivals':'Your next rival'}</b>${ico('go')}</span>${pay}<small>${n?`Next: ${esc(nm(n))}${n.cpu?', computer driver':''}, ${fmtTime(n.v)}`:'Nobody is quicker than you here.'}${off?' No connection, your time is sent later.':''}</small>`};
  card=(async()=>{let no=0;try{if(nw)await send(r)}catch(x){no=!!x.no;if(!no)return say(null,1)}try{return say(await ask(r))+(no?'<small>The server did not accept this run.</small>':'')}catch{return say(null,!!at(r)?.q)}})()},
 rivals(r){const V=this.rvv||(this.rvv={}),T=ORDER.filter(owned),car=owned(this.pick.car)?this.pick.car:(this.pick.car=S.car);if(r)V.r=r;V.r||=RINGS[0].id;r=V.r;const R=routeOf(r),L=info[r],m=at(r),b=best(r),off=V.err&&V.err.r===r&&Date.now()-V.err.t<15000,wait=!L&&!off,n=wait?null:pickRival(r,L?.up),re=()=>{if(this.screen==='rivals')this.keep(()=>this.rivals())},back=news.find(x=>x.r===r);this.g.warm({route:r,mode:'time'});this.g.laps(r);
  const road=x=>{const q=at(x.id),t=best(x.id),nn=news.find(y=>y.r===x.id);return`<button class="lb-r ${x.id===r?'on':''}" data-a="route" data-v="${x.id}" aria-pressed="${x.id===r}">${pic('c_'+x.id)}<span><b>${esc(x.name)}</b><small>${nn?`${esc(safeName(nn.n,'Driver'))} beat you`:q?.p?of(q.p,q.of):t?fmtTime(t):'Not driven yet'}</small></span></button>`};
  const who=wait?'<div class="rv-v"><p>Looking for your rival</p></div>':n?`<div class="rv-v"><small>${n.cpu?'Computer driver':`Driver, ${of(n.p,L.n)}`}</small><h2>${esc(nm(n))}</h2><p>${b?`${sec(b-n.v)} ahead of you`:'Your first rival on this circuit'}</p></div>`:`<div class="rv-v"><small>${L?.me?of(L.me.p,L.n):''}</small><h2>You are the fastest</h2><p>Nobody is ahead of you here. Try another circuit.</p></div>`;
  const N=this.page('rivals','modes',`<div class="lbd rv"><div class="lb-s">${RINGS.map(road).join('')}</div><section class="lb-b">
   <div class="rv-p k-pan">${pic('c_'+r)}${who}</div>
   <div class="rv-f">${num('Your best',b?fmtTime(b):'No time yet')}${n?num('To beat',fmtTime(n.v)):''}${L?.me||m?.p?num('Your place',of(L?.me?.p||m.p,L?.me?L.n:m.of)):''}${n?num('Prize',fmtInt(PAY[n.cpu?'cpu':'real']),'CR'):''}</div>
   ${back?`<p class="rv-b">${esc(safeName(back.n,'Driver'))} beat your time by ${sec(back.gap)}.</p>`:''}
   <div class="rv-g">${pick('Car','car',Object.fromEntries(T.map(k=>[k,CARS[k].name])),car)}<button class="k-go" data-a="go" autofocus ${n?'':'disabled'}>${n?`Race ${esc(nm(n).split(' ')[0])}`:wait?'Loading':'No rival left'}</button></div>
   <div class="err" role="status">${off?'No connection. You can race computer drivers, and your time is sent later.':''}</div><footer>Any car you own, upgrades count. Your driver name, time and ghost are shown to everyone you race.</footer></section></div>`,
   {route:x=>{V.err=null;this.rivals(x)},car:x=>{this.pick.car=x;re()},back:()=>this.up(),go:async(_,B)=>{let g;if(n.cpu)g=cpuGhost(r,n);else{const k=r+n.id+n.v;B.disabled=true;B.textContent='Loading';try{g=GHOSTS[k]||(GHOSTS[k]=peek(await ghost('r-'+r,n.id)))}catch{}if(!B.isConnected)return;if(!g){delete GHOSTS[k];delete info[r];this.msg('This ghost could not be loaded. Try again.');B.disabled=false;B.textContent='Try again';return}g={...g,route:r}}
    this.go({route:r,mode:'time',weather:null,car,rv:{n:nm(n),v:n.v,cpu:!!n.cpu},vs:{name:nm(n),time:n.v},ghost:g})}},'',null,{art:'c_'+r,side:`<span class="acn">${S.rivWon||0} rival${S.rivWon===1?'':'s'} beaten</span>`});
  const s=N.querySelector('.lb-s'),o=s.querySelector('.on');if(o&&(o.offsetTop+o.offsetHeight>s.scrollTop+s.clientHeight||o.offsetTop<s.scrollTop))s.scrollTop=o.offsetTop-s.clientHeight/3;
  if(back)setTimeout(()=>{if(this.screen==='rivals'&&V.r===r)seen(r)},1500);
  if(!off&&V.busy!==r&&(!L||Date.now()-L.at>30000)){V.busy=r;late().then(()=>ask(r)).then(()=>{V.err=null},()=>{V.err={r,t:Date.now()}}).then(()=>{if(V.busy===r)V.busy=0;if(V.r===r)re()})}
  return N},
 // asks quietly who came past, and shows it on the page that is open
 rvLook(){look().then(ch=>{if(ch&&['home','modes'].includes(this.screen))this.keep(()=>this[this.screen]())}).catch(()=>{})}
};
