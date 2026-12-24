// The row of control buttons along the bottom while driving. Each one shows its key, lights up when used, and can be pressed with a mouse or finger.
import {S,save} from '../game/store.js';
const ST=[['left','A','Left'],['right','D','Right']],END=[['back','V','Look back'],['KeyR','R','Reset'],['KeyC','C','View']];
const SETS={
 car:[['up','W','Gas'],['down','S','Brake'],...ST,['hb','Space','Hold: drift'],['nitro','Shift','Nitro'],...END],
 carair:[['hb','Space','Tap: 360 spin'],['left','A','with Space: roll left'],['right','D','with Space: roll right'],['down','S','with Space: backflip']],
 bike:[['up','W','Pedal'],['down','S','Brake'],...ST,['hb','Space','Hop'],['nitro','Shift','Wheelie'],...END],
 bikeair:[['down','S','Hold: backflip'],['up','W','Hold: frontflip'],['left','A','Tilt left'],['right','D','Tilt right']]};
export class Keys{
 constructor(input,press){this.i=input;this.press=press;const n=this.n=document.createElement('div');n.id='keys';n.hidden=true;document.body.append(n);this.set='';
  const act=b=>b?.dataset.k,held=new Map();n.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const k=act(b);if(k.startsWith('Key'))this.press(k);else{input.k[k]=true;held.set(e.pointerId,k)}});
  const up=e=>{const k=held.get(e.pointerId);if(k){input.k[k]=false;held.delete(e.pointerId)}};addEventListener('pointerup',up);addEventListener('pointercancel',up)}
 toggle(){S.set.keys=S.set.keys===false;save()}
 // name of the set, or '' to hide
 show(set){if(set&&S.set.keys===false)set='';if(set!==this.set){this.set=set;this.n.hidden=!set;if(set){this.n.className=set.endsWith('air')?'air':'';this.n.innerHTML=SETS[set].map(([k,c,t])=>`<button tabindex="-1" data-k="${k}"><kbd>${c}</kbd><span>${t}</span></button>`).join('')+(set.endsWith('air')?'':'<button tabindex="-1" data-k="KeyH" class="hd"><kbd>H</kbd><span>Hide</span></button>');this.b=[...this.n.children]}}
  if(set)for(const b of this.b)b.classList.toggle('dn_',!!this.i.k[b.dataset.k])}
}
