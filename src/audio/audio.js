// Recorded car sounds: loops are pitched to the engine speed and cross-faded, tyres follow slip, wind follows speed.
import {clamp} from '../core/util.js';
const L=['engine','idle','low','squeal','skid','drift','wind','hub'],ONE=['crash','bump','start'];
export class GameAudio{
 constructor(){this.ctx=null;this.b={};this.v=.6;}
 // sounds come in quietly behind the menu
 fetch(){return this.raw||(this.raw=Promise.all([...L,...ONE].map(async n=>{try{const r=await fetch(`snd/${n}.flac`);if(r.ok)this.b[n]=await r.arrayBuffer()}catch{}})))}
 async start(vol=.6){this.v=vol;if(this.ctx){this.ctx.resume();this.setVolume(vol);return}const c=this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.master=c.createGain();this.master.gain.value=vol*1.1;const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=4;this.bus=c.createGain();this.bus.connect(cp).connect(this.master).connect(c.destination);await this.fetch();for(const n in this.b)this.b[n]=await c.decodeAudioData(this.b[n]);
  // engine loops go through one tone control: closed throttle is duller than full power
  this.tone=c.createBiquadFilter();this.tone.type='lowpass';this.tone.frequency.value=2000;this.warm=c.createBiquadFilter();this.warm.type='lowshelf';this.warm.frequency.value=190;this.warm.gain.value=5;this.dt=c.createBiquadFilter();this.dt.type='lowpass';this.dt.frequency.value=700;this.dt.connect(this.bus);this.ds=0;this.eg=c.createGain();this.eg.gain.value=0;this.tone.connect(this.warm).connect(this.eg).connect(this.bus);this.n={};for(const k of L){if(!this.b[k])continue;const s=c.createBufferSource();s.buffer=this.b[k];s.loop=true;const g=c.createGain();g.gain.value=0;s.connect(g).connect(['engine','idle','low'].includes(k)?this.tone:k==='drift'?this.dt:this.bus);s.start(0,Math.random()*s.buffer.duration);this.n[k]={s,g}}
  this.rum=c.createGain();this.rum.gain.value=0;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=240;if(this.b.skid){const s=c.createBufferSource();s.buffer=this.b.skid;s.loop=true;s.playbackRate.value=.35;s.connect(f).connect(this.rum).connect(this.bus);s.start()}this.on=true}
 set(k,g,r){const n=this.n[k];if(!n)return;const t=this.ctx.currentTime;n.g.gain.setTargetAtTime(g,t,.04);if(r)n.s.playbackRate.setTargetAtTime(clamp(r,.25,4),t,.03)}
 update(c,dt,off){if(!this.on)return;const t=this.ctx.currentTime,rpm=Math.max(700,c.rpm),k=clamp(rpm/c.spec.redline,0,1.05),th=c.throttle,big=c.spec.big?.86:1;const w=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};
  const idle=1-w(1200,2100,rpm),hi=w(1900,3300,rpm),mid=Math.sqrt(Math.max(0,1-idle*idle-hi*hi));const cut=rpm>c.spec.redline*.985?.45+Math.random()*.55:1;
  this.set('idle',idle*.8,rpm/1290*big);this.set('low',mid*.75,(rpm/2094)**.92*big);this.set('engine',hi*.72,(rpm/2610)**.86*big)
  this.tone.frequency.setTargetAtTime(700+th*3600+k*(1200+th*5200),t,.05);this.eg.gain.setTargetAtTime((.26+th*.36+k*.14)*cut,t,.035);
  const sl=clamp((Math.abs(c.slipAngle)-.08)/.4,0,1)*clamp(c.speed/9,0,1),lk=c.locked?1:0,sp=c.wheelspin?.6:0,d=off?.12:1;
  // drift: a deep rubber growl that swells, opens up and climbs a little the longer the slide is held, with only a hint of squeal on top
  this.ds=c.drift?Math.min(1,this.ds+dt/2.6):Math.max(0,this.ds-dt/.5);const dg=c.drift?clamp(.3+sl*.34+this.ds*.2,0,.8):0;if(this.n.drift){const g=this.n.drift;g.g.gain.setTargetAtTime(dg*d,t,c.drift?.16:.22);g.s.playbackRate.setTargetAtTime(.84+sl*.1+this.ds*.2+c.speed*.0016,t,.14);this.dt.frequency.setTargetAtTime(600+sl*900+this.ds*2300,t,.12)}
  this.set('squeal',c.drift?this.ds*sl*.07*d:0,.7+c.speed*.002);this.set('skid',clamp(lk*.32,0,.32)*d,.72+c.speed*.003);
  const na=c.nitro||0;this.set('wind',clamp((c.speed/62)**1.7*.75+na*.45,0,1),.8+c.speed*.007+na*1.1);this.rum.gain.setTargetAtTime(off?clamp(c.speed/22,0,.9):clamp(c.speed/260,0,.14),t,.08)}
 // downhill bike: freewheel clicks when coasting, tyre rumble by surface, wind
 bike(o){if(!this.on)return;const t=this.ctx.currentTime;this.eg.gain.setTargetAtTime(0,t,.05);this.set('squeal',0);this.set('drift',0);this.set('hub',o.coast*clamp(o.v/5,0,1)*.42,.55+o.v*.055);this.set('skid',clamp(o.skid*.42,0,.42)+(o.v>.5?o.brake*o.gnd*.05:0),.75+o.v*.012);this.set('wind',clamp((o.v/17)**1.6*.7+(1-o.gnd)*.12,0,.9),.8+o.v*.03);this.rum.gain.setTargetAtTime(o.gnd*clamp(o.v/14,0,1)*(.25+o.rough*.75),t,.05)}
 quietBike(){this.silence();if(this.on)this.set('hub',0)}
 play(n,g=1,r=1){if(!this.on||!this.b[n])return;const s=this.ctx.createBufferSource(),v=this.ctx.createGain();s.buffer=this.b[n];s.playbackRate.value=r;v.gain.value=g;s.connect(v).connect(this.bus);s.start()}
 thud(x=1){if(!this.on||this.ctx.currentTime<(this.nx||0))return;this.nx=this.ctx.currentTime+.18;x>1.8?this.play('crash',clamp(x*.28,.3,1.3),.85+Math.random()*.25):this.play('bump',clamp(x*.5,.15,.8),.8+Math.random()*.3)}
 beep(f=880,d=.12,v=.1){if(!this.ctx)return;const c=this.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(this.bus);o.start(t);o.stop(t+d+.02)}
 silence(){if(!this.on)return;const t=this.ctx.currentTime;this.eg.gain.setTargetAtTime(0,t,.06);for(const k of['squeal','skid','drift','wind'])this.set(k,0);this.rum.gain.setTargetAtTime(0,t,.06)}
 setVolume(v){this.v=v;if(this.master)this.master.gain.value=v*1.1}
}
