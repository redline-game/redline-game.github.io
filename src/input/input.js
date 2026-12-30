// Keys, controller and touch become one set of answers. Every key can be changed: see ACTIONS, keys(), bind(), capture() and resetKeys().
import {clamp,damp} from '../core/util.js';import {S,save} from '../game/store.js';
// id, name for the settings page, keys it has at first. ev: sent to the menus and the game as this key code, whatever the player chose.
export const ACTIONS=[
 {id:'up',name:'Gas',keys:['KeyW','ArrowUp']},{id:'down',name:'Brake and reverse',keys:['KeyS','ArrowDown']},{id:'left',name:'Steer left',keys:['KeyA','ArrowLeft']},{id:'right',name:'Steer right',keys:['KeyD','ArrowRight']},
 {id:'hb',name:'Handbrake, drift and tricks',keys:['Space']},{id:'nitro',name:'Nitro',keys:['ShiftLeft','ShiftRight','KeyN']},{id:'back',name:'Look back',keys:['KeyV']},{id:'reset',name:'Back on the road',keys:['KeyR','KeyT'],ev:'KeyR'},{id:'cam',name:'Change camera',keys:['KeyC'],ev:'KeyC'},
 {id:'gup',name:'Gear up',keys:['KeyE'],ev:'KeyE'},{id:'gdn',name:'Gear down',keys:['KeyQ'],ev:'KeyQ'},{id:'clutch',name:'Clutch',keys:['KeyX']},{id:'map',name:'Whole map',keys:['KeyM'],ev:'KeyM'},{id:'again',name:'Restart',keys:['Backspace'],ev:'Backspace'},{id:'pause',name:'Pause (Esc always works)',keys:['KeyP'],ev:'KeyP'},{id:'hide',name:'Hide the buttons',keys:['KeyH'],ev:'KeyH'}];
const EVC=new Set(ACTIONS.filter(a=>a.ev).flatMap(a=>a.keys)),BY=Object.fromEntries(ACTIONS.map(a=>[a.id,a])),FIXED=/^(Escape|Enter|NumpadEnter|Tab|Meta.*|OS.*|F\d+|ContextMenu|Unidentified|)$/;
const NAMES={Space:'Space',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',ShiftLeft:'Shift',ShiftRight:'Right Shift',ControlLeft:'Ctrl',ControlRight:'Right Ctrl',AltLeft:'Alt',AltRight:'Right Alt',Backspace:'Backspace',Delete:'Delete',CapsLock:'Caps Lock',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',Backquote:'`'};
export const keyName=c=>!c?'None':NAMES[c]||c.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ');
export class Input{
 constructor(){this.k={};this.st=0;this.ev=()=>{};this.gp={};this.touch={};this.override=null;this.rb={a:0,b:0,t:0};this.hm=[0,0];this.sent=0;this.map();
  addEventListener('keydown',e=>{if(this.cap){e.preventDefault();e.stopPropagation();if(e.repeat)return;const f=this.cap;if(e.code==='Escape'){this.cap=null;f(null)}else if(!FIXED.test(e.code)){this.cap=null;f(e.code)}return}if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const a=this.m[e.code];if(a){if(!BY[a].ev)this.k[a]=true;if(this.live&&!e.metaKey&&!e.ctrlKey)e.preventDefault()}
   this.pad=false;if(!e.repeat){const c=this.code(e.code,a);if(c)this.ev(c,e)}});
  addEventListener('keyup',e=>{const a=this.m[e.code];if(a)this.k[a]=false;});addEventListener('blur',()=>this.k={})}
 // ---- choosing keys ----
 // changed actions are kept in S.set.binds as {action:[key codes]}; the rest use the keys above
 keys(id){const b=S.set.binds?.[id];return Array.isArray(b)?b.filter(c=>typeof c==='string'):BY[id].keys}
 label(id){return keyName(this.keys(id)[0])}
 map(){this.m={};for(const a of ACTIONS)for(const c of this.keys(a.id))this.m[c]=a.id}
 // give an action a new first key. If another action had it, that one gets the old key in exchange. Answers {ok,swap:action or null}.
 bind(id,code){if(!BY[id]||FIXED.test(code||''))return{ok:false,swap:null};const B={...S.set.binds},mine=this.keys(id),other=this.m[code];let swap=null;if(other===id)B[id]=[code,...mine.filter(c=>c!==code)];else{if(other){const L=this.keys(other).filter(c=>c!==code);if(!L.length){L.push(mine[0]);swap=other}B[other]=L}B[id]=[code,...mine.slice(1)]}S.set.binds=B;save();this.k={};this.map();return{ok:true,swap}}
 resetKeys(){delete S.set.binds;save();this.k={};this.map()}
 // the next key pressed goes to f (null when Esc is pressed). Returns a function that stops waiting.
 capture(f){this.cap=f;return()=>{if(this.cap===f)this.cap=null}}
 // what the rest of the game hears for a key: its own code, or the usual code of the action it was given
 code(c,a){if(!this.live)return c;if(a&&BY[a].ev)return BY[a].keys.includes(c)?c:BY[a].ev;return EVC.has(c)?null:c}
 // ---- controller ----
 pads(){const p=navigator.getGamepads?.()||[];for(const g of p)if(g&&g.mapping==='standard')return g;return null}
 // a short shake: heavy motor, light motor (0 to 1), milliseconds
 rumble(a,b,ms){const t=performance.now(),r=this.rb;if(t<r.t&&r.a+r.b>a+b)return;this.rb={a,b,t:t+ms};this.send(true)}
 // a steady shake that lasts until it is changed; called about 30 times a second while driving
 hum(a,b){this.hm[0]=a;this.hm[1]=b;this.send(false)}
 send(now){const t=performance.now(),r=this.rb,on=t<r.t,a=clamp(Math.max(on?r.a:0,this.hm[0]),0,1),b=clamp(Math.max(on?r.b:0,this.hm[1]),0,1);if(!now&&t-this.sent<95)return;const g=this.pad&&S.set.rumble!==false?this.pads():null,v=g?.vibrationActuator;if(a+b<.03||!g){if(this.shook){this.shook=false;this.sent=t;try{(v||this.pads()?.vibrationActuator)?.reset?.()?.catch?.(()=>{})}catch{}}return}
  this.sent=t;this.shook=true;const ms=Math.max(140,on?r.t-t:0);try{if(v?.playEffect)v.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:a,weakMagnitude:b})?.catch?.(()=>{});else g.hapticActuators?.[0]?.pulse?.(Math.max(a,b*.7),ms)?.catch?.(()=>{})}catch{}}
 // v: speed. air: off the ground, where the touch Brake button does the tricks
 read(dt,v=0,air=false){if(this.override)return this.override;const k=this.k,T=this.touch;let s=(k.left?1:0)-(k.right?1:0),th=k.up?1:0,br=k.down?1:0,hb=!!k.hb,ni=!!k.nitro,an=false;const g=this.pads();
  if(g){const x=g.axes[0],a=Math.abs(x)<.1?0:(Math.abs(x)-.1)/.9;if(a){s=-Math.sign(x)*a**1.5;an=true}th=Math.max(th,g.buttons[7].value);br=Math.max(br,g.buttons[6].value);hb=hb||g.buttons[0].pressed;ni=ni||g.buttons[1].pressed;if(a||g.buttons.some(b=>b.pressed))this.pad=true;const ed=(i,c)=>{const d=g.buttons[i]?.pressed;if(d&&!this.gp[i])this.ev(c);this.gp[i]=d};ed(5,'KeyE');ed(4,'KeyQ');ed(3,'KeyC');ed(8,'KeyR');ed(9,'Escape')}
  this.back=!!k.back||!!T.bk||!!g?.buttons[2]?.pressed;if(T.k)s=T.k;if(T.s){s=T.s;an=true}if(T.th)th=1;if(!T.br)T.dr=false;else if(!T.slide)br=1;else if(air){/* in the air: Brake flips, with the wheel it rolls, with Nitro it flips forward */hb=true;br=T.n||T.k||Math.abs(T.s||0)>.3?0:1}else{/* Brake with the wheel turned is a drift, and stays one until Brake is let go or the car is slow */if(v<6)T.dr=false;else if(v>9&&(T.k||Math.abs(T.s||0)>.3))T.dr=true;if(T.dr){/* realistic: a pull on the handbrake, then a little gas holds the slide */T.dt=(T.dt||0)+dt;hb=S.set.drift!=='real'||T.dt<.45;th=Math.max(th,.85)}else br=1}if(!T.dr)T.dt=0;/* Gas pressed again in the air: a flat spin, with the wheel a twisting backflip */{const gas=!!T.th&&!T.n&&!T.br;if(!air)T.ga=gas;else if(!gas)T.ga=false;else if(!T.ga&&T.slide){hb=true;br=T.k||Math.abs(T.s||0)>.3?1:0}}if(T.hb)hb=true;
  // keys ramp in quickly and centre faster, so taps are small corrections
  this.st=an?damp(this.st,s,26,dt):damp(this.st,s,s?Math.max(12,20-Math.max(0,v-55)*.2):22,dt);return{steer:clamp(this.st,-1,1),throttle:th,brake:br,hb,nitro:ni||!!T.n,clutch:!!k.clutch||!!T.cl,analog:an}}
}
