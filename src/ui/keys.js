// The key guide at the left edge. It shows on the grid and for the first seconds, then fades. H brings it back and keeps it.
import {S,save} from '../game/store.js';
// [actions, what they do]. The letters come from the player's own key choices.
const END=[['back'],'Look back'],R=[['reset'],'Reset'],C=[['cam'],'View'],ST=[['left','right'],'Steer'],EV={reset:'KeyR',cam:'KeyC',hide:'KeyH'};
const SETS={
 car:[[['up','down'],'Gas, brake'],ST,[['hb'],'Hold to drift'],[['nitro'],'Nitro'],R,C,END],
 cararena:[[['up','down'],'Gas, brake'],ST,[['hb'],'Power'],[['nitro'],'Nitro']],
 carair:[[['hb'],'360 spin'],[['hb','left','right'],'Barrel roll'],[['hb','down'],'Backflip']],
 bike:[[['up','down'],'Pedal, brake'],ST,[['hb'],'Hop'],[['nitro'],'Wheelie'],R,C,END],
 bikeair:[[['down'],'Hold: backflip'],[['up'],'Hold: frontflip'],[['left','right'],'Tilt']]};
export class Keys{
 constructor(input,press){this.i=input;this.press=press;const n=this.n=document.createElement('div');n.id='hkeys';document.body.append(n);this.set=this.want='';this.until=0;this.pin=false;this.used={};this.airs=0;
  const held=new Map();n.addEventListener('pointerdown',e=>{const k=e.target.closest('button')?.dataset.k;if(!k)return;e.preventDefault();if(EV[k])this.press(EV[k]);else{input.k[k]=true;held.set(e.pointerId,k)}});
  const up=e=>{const k=held.get(e.pointerId);if(k){input.k[k]=false;held.delete(e.pointerId)}};addEventListener('pointerup',up);addEventListener('pointercancel',up)}
 // show the guide for a while (a new race). quiet: another hint is teaching right now
 begin(ms=7000){this.used={};this.until=S.set.keys===false?0:performance.now()+ms}
 // H: put it away, or bring it back until H is pressed again
 toggle(){if(this.set){this.pin=false;this.until=0;S.set.keys=false}else{this.pin=true;S.set.keys=true}this.set='';this.n.classList.remove('on');save()}
 // name of the set that fits this moment, or '' to hide
 show(set){const b=set.startsWith('bike'),now=performance.now();if(b&&!this.want)this.begin();if(set==='bikeair'&&this.want!==set&&++this.airs<7&&S.set.keys!==false)this.until=Math.max(this.until,now+1800);this.want=set;const air=set.endsWith('air');if(set&&!this.pin&&(now>this.until||this.quiet||set==='carair'))set='';
  if(set!==this.set){this.set=set;if(!set)this.n.classList.remove('on');else{this.n.className='on'+(air?' air':'')+(this.pin?' pin':'');this.n.innerHTML=[...SETS[set],...(air?[]:[[['hide'],'Hide']])].map(([k,t])=>`<div>${k.map(a=>`<button tabindex="-1" data-k="${a}"></button>`).join('')}<span>${t}</span></div>`).join('');for(const b of this.n.querySelectorAll('button'))b.textContent=this.i.label(b.dataset.k);this.b=[...this.n.querySelectorAll('button')]}}
  if(set)for(const b of this.b){const k=b.dataset.k,v=!!this.i.k[k];if(b.v!==v){b.v=v;b.classList.toggle('dn_',v);if(v&&!this.pin&&!this.used[k]){this.used[k]=1;if(this.used.up&&(this.used.left||this.used.right))this.until=Math.min(this.until,now+900)}}}}
}
