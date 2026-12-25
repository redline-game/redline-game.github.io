// Short callouts above the speed gauge: a jump, a boost pad, a close pass. The newest is at the bottom, next to the gauge, and a running one counts up.
import {ico} from './icons.js';
export class Feats{
 constructor(hud){this.n=document.createElement('div');this.n.className='hd-f';hud.append(this.n);this.live={};this.L=[]}
 clear(){this.n.replaceChildren();this.live={};this.L=[]}
 row(k,name){const e=document.createElement('div');e.className='k-'+k;e.innerHTML=`${ico(k)}<span></span><b></b>`;const b=e.lastChild;e.children[1].textContent=name;this.n.append(e);const r={e,b,t:2,v:''};this.L.unshift(r);while(this.L.length>3)this.L.pop().e.remove();return r}
 add(k,name,v=''){const r=this.row(k,name);r.b.textContent=v;return r}
 // a value that is still growing: on says whether it is running
 run(id,on,k,name,v){let r=this.live[id];if(on){if(!r||!this.L.includes(r))r=this.live[id]=this.row(k,name);r.t=2;if(r.v!==v)r.b.textContent=r.v=v}else if(r)this.live[id]=null}
 step(dt){for(let i=this.L.length-1;i>=0;i--){const r=this.L[i];r.t-=dt;if(r.t<.3&&!r.o){r.o=1;r.e.classList.add('out')}if(r.t<=0){r.e.remove();this.L.splice(i,1)}}}
}
