// First-minutes teaching: one short hint at a time, the first time it is useful. It goes away once done, and all hints can be skipped.
import {S,save} from '../game/store.js';import {ico} from './icons.js';
const K=c=>`<kbd>${c}</kbd>`;
// what to press, for keys (k), a gamepad (g) and fingers (t)
const H={
 steer:{h:'Drive',k:`{up} gas {left}{right} steer`,g:`${K('RT')} gas ${K('Left stick')} steer`,t:()=>(S.set.touch==='arrows'?'Press the arrows to steer. ':'Turn the wheel with your left thumb. ')+'Hold Gas to go.'},
 nitro:{h:'Nitro',k:`Hold {nitro} on a straight`,g:`Hold ${K('B')} on a straight`,t:()=>'Hold the Nitro button on a straight.'},
 drift:{h:'Drift',k:`Hold {hb} in the corner and steer`,g:`Hold ${K('A')} in the corner and steer`,t:()=>'Steer into the corner and hold Brake.'},
 gear:{h:'Gears',k:`Press the number of the gear that lights up red`,g:`${K('RB')} next gear, ${K('LB')} lower gear`,t:()=>'Tap the arrow when it lights up red.'},
 air:{h:'Air tricks',k:`Tap {hb} now to spin. Add {left} or {right} to roll, {down} to flip. Tap again for a combo`,g:`Tap ${K('A')} now to spin. Steer to roll, ${K('LT')} to flip. Tap again for a combo`,t:()=>'Tap Brake now to flip. Steer too for a roll. Tap again for a combo.'},
 stuck:{h:'Stuck?',k:`{reset} puts you back on the road`,g:`${K('Back')} puts you back on the road`,t:()=>`Tap <kbd class="rs_">${ico('again')}</kbd> to put the car back on the road`}};
// the first ride (routes.js, 'first'): what to press, right when the road asks for it. on: from when, off: until when. pt: the button that blinks on a phone
const RIDE=[
 {h:'Go',on:()=>true,off:g=>g.car.speed>16,k:'Hold {up}',g:`Hold ${K('RT')}`,t:()=>'Hold <kbd>Gas</kbd>',pt:'th'},
 {h:'Steer',on:g=>g.prog>45,off:g=>g.prog>335,k:'Steer with {left} and {right}',g:`Steer with ${K('Left stick')}`,t:()=>S.set.touch==='arrows'?'Steer with the arrows':'Turn the wheel with your left thumb',pt:''},
 {h:'Nitro',on:g=>g.prog>340&&!g.car.air,off:(g,s)=>s.nt>.7||g.prog>520,k:'Now hold {nitro}',g:`Now hold ${K('B')}`,t:()=>'Now hold <kbd>Nitro</kbd>',pt:'n'},
 {h:'Flip',on:g=>g.car.air&&g.car.airT>.15&&g.prog>380&&g.prog<800,off:(g,s)=>s.tr||g.prog>800,k:'Tap {hb}',g:`Tap ${K('A')}`,t:()=>'Tap <kbd>Brake</kbd>',pt:'br'},
 {h:'Drift',on:g=>g.prog>760&&!g.car.air,off:(g,s)=>s.dr>.8||g.prog>985,k:'Steer and hold {hb}',g:`Steer and hold ${K('A')}`,t:()=>'Steer and hold <kbd>Brake</kbd>',pt:'br'},
 {h:'Loop',on:g=>g.prog>990,off:g=>g.prog>1130,k:'Keep holding {up}',g:`Keep holding ${K('RT')}`,t:()=>'Keep holding <kbd>Gas</kbd>',pt:'th'}];
export class Teach{
 constructor(ui,box){this.ui=ui;this.box=box;const n=this.n=document.createElement('div');n.className='hd-h';n.innerHTML='<b></b><p></p><button tabindex="-1">Skip hints</button>';box.append(n);this.id='';this.gap=0;this.seen={};this.st=0;this.stop=0;n.lastChild.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();this.skip()});n.insertAdjacentHTML('beforeend','<button tabindex="-1" hidden>Leave school</button>');this.lv=n.lastChild;this.lv.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();this.ui.g.pk?.sc?.leave()});this.kb=[]}
 get D(){return S.teach||(S.teach={})}
 begin(){this.end();this.rs={nt:0,dr:0,tr:0,i:0};this.gap=0;this.st=0;this.stop=0;this.seen={}}
 // the hints are saved when the race is over: writing while driving can make the picture stop for a moment
 flush(){if(this.dirty){this.dirty=false;save()}}
 skip(){const s=this.ui.g.pk?.sc;if(s)return s.skip();if(this.ui.g.o?.first)return this.ui.first(0);this.D.off=1;this.dirty=true;this.end()}
 open(id){const u=this.ui,h=H[id],m=u.touch.on?'t':u.g.input.pads()?'g':'k';this.id=id;this.t=0;this.seen[id]=(this.seen[id]||0)+1;this.n.children[0].textContent=h.h;this.n.children[1].innerHTML=m==='t'?h.t():h[m].replace(/\{(\w+)\}/g,(_,a)=>K(u.g.input.label(a).replace(/[<&]/g,c=>`&#${c.charCodeAt(0)};`)));this.n.children[2].textContent=m==='k'?`${u.g.input.label('hide')}: skip hints`:'Skip hints';this.n.classList.add('on');this.box.classList.add('teach');u.touch.point(id==='air'||id==='drift'?'br':id==='nitro'?'n':id==='stuck'?'KeyR':'')}
 // the driving school: what to press in this lesson, for as long as it lasts. A key lights up while it is held
 lesson(s){const u=this.ui,m=u.touch.on?'t':u.g.input.pads()?'g':'k',n=this.n,c=n.children;{const f=s.now.go?Math.round(s.f*50)/50:0;if(f!==this.lf)n.style.setProperty('--f',this.lf=f)}
  const id='L'+s.i+m+(s.ok?1:0);if(this.id!==id){this.id=id;const L=s.now;if(s.ok){n.classList.remove('on','now','bad');this.box.classList.remove('teach');u.touch.point('');this.kb=[];return}
   c[0].textContent=L.n;const cap=(t,a)=>`<kbd${a?` data-a="${a}"`:''}>${t.replace(/[<&]/g,x=>`&#${x.charCodeAt(0)};`)}</kbd>`,say=L.say[m]||L.say.k;c[1].innerHTML=say.replace(/\{(\w+)\}/g,(_,a)=>cap(u.g.input.label(a),a)).replace('[Reset]',`<kbd class="rs_">${ico('again')}</kbd>`).replace(/\[([^\]]+)\]/g,(_,t)=>cap(t,{Gas:'up',RT:'up',Brake:'down',LT:'down',Nitro:'nitro',B:'nitro',A:'hb'}[t]))+`<small>${L.tip||''}</small>`;this.tipn=c[1].lastChild;this.tip=this.tv=L.tip||'';this.kb=[...c[1].querySelectorAll('[data-a]')];
   const skip=m==='k'?`${u.g.input.label('hide')}: skip`:'Skip';c[2].textContent=s.i<s.L.length-1?skip:'Finish';this.lv.hidden=s.i<2||s.i>=s.L.length-1;n.classList.add('on','les');this.box.classList.add('teach');u.touch.point(/go|jump|loop|spin|twist/.test(L.id)?'th':L.id==='b-turbo'?'n':/b-steer|combo/.test(L.id)?'':'br')}
  if(s.ok)return;const i=u.g.last||{},T=u.g.input.touch,t=m==='t',on={up:t?T.th&&!T.n:i.throttle>.3,down:t?T.br:i.brake>.3,hb:i.hb,nitro:i.nitro,left:i.steer>.3,right:i.steer<-.3};for(const k of this.kb)if(k.v!==!!on[k.dataset.a])k.classList.toggle('dn_',k.v=!!on[k.dataset.a]);
  const tip=s.miss||(s.now.to&&!s.ready&&!u.g.car.air&&s.near>25&&s.t>3?t?'Follow the arrow, or tap reset to go to the ramp':`Follow the arrow, or press ${m==='g'?'Back':u.g.input.label('reset')} to go to the ramp`:this.tip);if(tip!==this.tv){this.tv=tip;this.tipn.textContent=tip}n.classList.toggle('now',!!s.slow);n.classList.toggle('bad',!!s.miss)}
 // steering was switched while the steering hint is up
 redo(){if(this.id==='steer'&&this.ui.touch.on)this.n.children[1].innerHTML=H.steer.t()}
 end(ok){if(!this.id)return;if(ok&&this.id!=='stuck'){this.D[this.id]=1;this.dirty=true}this.id='';this.gap=1.2;this.lv.hidden=true;this.n.classList.remove('on','les','now','bad','ride');this.box.classList.remove('teach');this.ui.touch.point('')}
 done(id){if(this.id===id)this.end(true);else if(!this.D[id]){this.D[id]=1;this.dirty=true}}
 // the newest hint whose place on the road is reached; the ones before it are over
 ride(dt,g,c){const s=this.rs,u=this.ui;if(g.state!=='run'&&g.state!=='count')return this.id&&this.end();if(c.na>.3)s.nt+=dt;if(g.score.active)s.dr+=dt;if(c.tr)s.tr=1;while(s.i<RIDE.length&&RIDE[s.i].off(g,s))s.i++;for(let j=RIDE.length-1;j>s.i;j--)if(RIDE[j].on(g)&&!RIDE[j].off(g,s)){s.i=j;break}
  const r=RIDE[s.i],id=r&&r.on(g)?'R'+s.i:'';if(id===this.id)return;this.id=id;const n=this.n;if(!id){n.classList.remove('on','ride');this.box.classList.remove('teach');u.touch.point('');return}const m=u.touch.on?'t':u.g.input.pads()?'g':'k';n.children[0].textContent=r.h;n.children[1].innerHTML=m==='t'?r.t():r[m].replace(/\{(\w+)\}/g,(_,a)=>K(u.g.input.label(a).replace(/[<&]/g,x=>`&#${x.charCodeAt(0)};`)));n.children[2].textContent=m==='k'?`${u.g.input.label('hide')}: skip`:'Skip';n.classList.add('on','ride');this.box.classList.add('teach');u.touch.point(r.pt)}
 step(dt,g,c){if(g.o?.first)return this.ride(dt,g,c);if(g.pk?.sc&&g.state!=='done')return this.lesson(g.pk.sc);const D=this.D,i=g.last||{},run=g.state==='run';if(g.bot&&!g.teachBot||g.state==='done')return this.end();if(!run&&g.state!=='count')return;
  // using something counts as learned, hint or not
  if(run){if(Math.abs(i.steer)>.3&&i.throttle>.2)this.st+=dt;if(this.st>1&&!D.steer)this.done('steer');if(c.na>.3&&(this.nt=(this.nt||0)+dt)>.5&&!D.nitro)this.done('nitro');if(c.gear>2&&!c.auto&&!D.gear)this.done('gear');if(g.score.active&&g.score.time>.7&&!D.drift)this.done('drift');this.stop=c.speed<2&&g.t>3&&i.throttle>.2?this.stop+dt:0}
  if(this.id){this.t+=dt;const id=this.id;if(id==='air'?!c.air&&this.t>.5:id==='stuck'?c.speed>5:id==='drift'?this.t>5:this.t>9)this.end();return}
  if((this.gap-=dt)>0||D.off&&this.stop<2.5)return;const n=this.seen,ask=(id,on)=>!D[id]&&(n[id]||0)<2&&on&&(this.open(id),true);
  if(this.stop>2.5){if((n.stuck||0)<3)this.open('stuck');return}
  ask('steer',!run||g.t<20)||run&&ask('gear',!c.auto&&c.rpm>c.s.red*.93&&c.gear<3&&(this.gt=(this.gt||0)+dt)>.5)||run&&(ask('air',g.isRing&&c.air&&c.airT>.12&&!c.stick&&g.flightCar(c)>.6)||ask('drift',!c.air&&!c.stick&&c.speed>20&&Math.abs(i.steer)>.55&&(this.cr=(this.cr||0)+dt)>.3)||ask('nitro',g.t>5&&!c.air&&c.nitro>.4&&c.speed>14&&Math.abs(i.steer)<.2));if(Math.abs(i.steer)<.4)this.cr=0}
}
