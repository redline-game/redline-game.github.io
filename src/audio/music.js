// Plays the score: loops from score.js laid end to end in blocks of eight bars, so a race hears two minutes before anything repeats.
import {BPM} from './score.js';
const Q={
 race:[['main','bassA','padA','arpA'],['main','bassA','padA','arpA','leadA'],['main','bassB','padB','arpB','leadB'],['full','bassB','padB','arpB','leadB'],['light','padA','arpA'],['full','bassA','padA','arpA','leadA'],['full','bassB','padB','arpB','leadB'],['light','bassB','padB','leadB']],
 bike:[['light','padA','arpA'],['light','bassA','padA','arpA','leadA'],['light','bassB','padB','arpB'],['main','bassB','padB','leadB']],
 wait:[['light','padA']],
 menu:[['pad','keys1'],['pad','keys1','beat'],['pad','keys2','beat'],['pad','keys2'],['pad','beat']]};
const file=(k,n)=>k==='menu'?'menu.'+n:'race.'+(n==='main'?'drums':n);
// what each kind of music needs, most important first
export const NEED={menu:['pad','keys1','beat','keys2'].map(n=>'menu.'+n),race:['padA','light','drums','bassA','arpA','bassB','padB','arpB','leadB','full','leadA','sparkA','sparkB'].map(n=>'race.'+n)};
export class Music{
 constructor(ctx,out,get){this.c=ctx;this.get=get;this.on=[];this.kind='';this.i=0;this.t=0;this.push=false;
  this.f=ctx.createBiquadFilter();this.f.type='lowpass';this.f.frequency.value=16000;this.f.Q.value=.4;this.g=ctx.createGain();this.g.gain.value=1;this.f.connect(this.g).connect(out);this.sp=ctx.createGain();this.sp.gain.value=0;this.sp.connect(this.f);this.ld=ctx.createGain();this.ld.connect(this.f)}
 bar(k=this.kind){return 240/BPM[k==='menu'?'menu':'race']}
 // change to another piece. cut: start on the spot instead of fading over
 play(kind,cut){if(this.kind===kind&&!cut)return;const t=this.c.currentTime;this.end(t,cut?.12:kind?1.1:1.6);this.kind=kind;this.i=0;this.push=false;this.t=t+(cut?.02:.35);this.late=0;if(kind)this.tick()}
 end(t,fade){for(const s of this.on){s.g.gain.cancelScheduledValues(t);s.g.gain.setValueAtTime(s.v?.(t)??1,t);s.g.gain.setTargetAtTime(0,t,fade/3);try{s.s.stop(t+fade*1.7)}catch{}}this.on=[]}
 // called a few times a second: lays down the next block shortly before the last one ends
 tick(){const c=this.c,t=c.currentTime;if(!this.kind)return;this.on=this.on.filter(s=>s.end>t);if(t<this.t-1.4)return;let L=Q[this.kind][this.i%Q[this.kind].length];if(this.push)L=['full','bassB','padB','arpB','leadB'];
  const have=L.filter(n=>this.get(file(this.kind,n)));if(!have.length||this.i===0&&have.length<L.length&&!this.on.length&&(this.late+=1)<14){this.t=Math.max(this.t,t+.12);return}
  const at=Math.max(this.t,t+.02),len=8*this.bar();if(this.kind!=='menu'&&this.kind!=='wait'){const s='spark'+(L.includes('padB')?'B':'A');if(this.get('race.'+s))have.push(s)}
  for(const n of have){const s=c.createBufferSource(),g=c.createGain();s.buffer=this.get(file(this.kind,n));s.loop=true;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(1,at+.012);g.gain.setValueAtTime(1,at+len);g.gain.linearRampToValueAtTime(0,at+len+.05);s.connect(g).connect(n.startsWith('spark')?this.sp:n.startsWith('lead')?this.ld:this.f);s.start(at);s.stop(at+len+.07);this.on.push({s,g,end:at+len+.07,v:x=>x<at?0:1})}
  this.t0=at;this.t=at+len;this.i++}
 // last lap: on the next bar the full chorus comes in and stays
 lift(){if(this.push||this.kind!=='race')return;this.push=true;const t=this.c.currentTime,b=this.bar(),at=this.t0+Math.ceil((t+.08-this.t0)/b)*b;for(const s of this.on){s.g.gain.cancelScheduledValues(at);s.g.gain.setValueAtTime(1,at);s.g.gain.linearRampToValueAtTime(0,at+.04);try{s.s.stop(at+.06)}catch{}}this.t=at;this.on=this.on.map(s=>({...s,end:at+.06}));const k=this.t;this.tick();if(this.t===k)this.t=k}
 // nitro 0..1 opens the sound up and lets the high notes through
 heat(x){if(Math.abs(x-(this.hx??-1))<.02)return;this.hx=x;const t=this.c.currentTime;this.sp.gain.setTargetAtTime(x,t,x?.12:.5);this.ld.gain.setTargetAtTime(1+.25*x,t,.2)}
 // paused: quiet and far away
 hush(on){const t=this.c.currentTime;this.g.gain.setTargetAtTime(on?.38:1,t,.18);this.f.frequency.setTargetAtTime(on?620:16000,t,on?.12:.25)}
 // steps back for a moment while a medal or the finish is heard
 duck(d,len){const t=this.c.currentTime,g=this.g.gain;g.cancelScheduledValues(t);g.setTargetAtTime(d,t,.08);g.setTargetAtTime(1,t+len,.6)}
}
