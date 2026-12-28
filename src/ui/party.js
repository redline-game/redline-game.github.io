// The page of the party modes, and the page after the driving school.
import './party.css';import {PARTY} from '../game/party.js';import {RINGS,routeOf} from '../game/routes.js';import {S,save,bestKey} from '../game/store.js';import {choices,choose,chosen,paceOf,num} from '../game/skill.js';import {owned} from '../game/career.js';import {CARS} from '../sim/car.js';import {ORDER} from './menucars.js';import {ico,pic,pick,val} from './menukit.js';
export const PartyPage={
 party(id){const p=this.py||(this.py={m:'bomb',r:'neon',n:'4'});if(id)p.m=id;const M=PARTY[p.m],K=M.road?'race':'fight',cars=ORDER.filter(owned),R=routeOf(p.r),b=M.road&&S.best[bestKey(p.r,p.m==='bomb'?'clock':'race')+'|'+p.m],re=()=>this.keep(()=>this.party());if(!owned(p.c))p.c=S.car;
  this.page('party','modes',`<div class="two"><div class="side"><div class="list">${Object.entries(PARTY).map(([k,m])=>`<button class="row rt ${k===p.m?'on':''}" data-a="m" data-v="${k}" aria-pressed="${k===p.m}">${pic(m.art)}<span><b>${m.n}</b><small>${m.s}</small></span></button>`).join('')}</div></div>
  <section class="det"><div class="ph">${pic(M.road?'c_'+p.r:M.art)}<h2>${M.n}</h2></div><p class="tip">${M.tip}</p>${M.road?pick('Track','r',Object.fromEntries(RINGS.map(r=>[r.id,r.name])),p.r):''}${pick(p.m==='swap'?'First car':'Car','c',Object.fromEntries(cars.map(k=>[k,CARS[k].name])),p.c)}${p.m==='bomb'?'':pick('Rivals','n',{2:'2',3:'3',4:'4',5:'5'},p.n)+pick('Difficulty','k',choices(K),chosen(K))}${b?`<p class="yb">Your best: <b>${val(p.m==='bomb'?'clock':'race',b)}</b></p>`:''}<div class="acts"><button class="btn pri big" data-a="go">Start${ico('go')}</button></div></section></div>`,
  {m:v=>{p.m=v;re()},r:v=>{p.r=v;re()},c:v=>{p.c=v;re()},n:v=>{p.n=v;re()},k:v=>{choose(K,v);re()},back:()=>this.up(),go:()=>{if(!M.road)return this.arena.go({mode:'tag',rule:p.m,arena:M.arena,car:p.c,n:+p.n,lives:3,level:num('fight',chosen('fight'))});
   this.go({route:p.r,weather:R.weather,car:p.c,party:p.m,key:'|'+p.m,...(p.m==='bomb'?{mode:'clock',bomb:true}:{mode:'race',swap:true,n:+p.n,lv:chosen('race'),k:paceOf(num('race',chosen('race')))})})}},'',null,{art:M.art,title:'Party modes'})},
 // eight short lessons in the usual car
 learn(){this.go({route:'stunt',mode:'stunt',car:S.car,weather:'day',free:true,school:0,basics:true})},
 // done, or left early: straight to the start page, where a small card asks for a name without stopping anybody
 learned(){S.tut=1;S.nmq=1;save();this.home()}
};
