// Everything the player hears. Loops made from recordings (dsp.js) follow the car; the music lies underneath (music.js).
// Loops that are silent are stopped, so they cost nothing. Nothing here runs more than about 30 times a second.
import {like} from '../sim/editions.js';import {clamp,damp} from '../core/util.js';import {S} from '../game/store.js';import {rank} from '../game/career.js';import {ECO} from '../core/quality.js';import {VOICES,BANDS} from './dsp.js';import {Music,NEED} from './music.js';
// how loud single effects are beside the engine: crashes lowest (the owner: they were too loud)
const FXV={crash:.4,smash:.36,bump:.42,'fx.ignite':.36};
const RAW=['engine','idle','low','squeal','skid','drift','wind','crash','bump','smash','r8','v10','v12','v8','turbo','pops'],sm=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)},R=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0];
const BACK=/^(back|esc|on|quit|leave|home)$/;
// a loop that only exists while it can be heard
class Loop{
 constructor(A,key,out){this.A=A;this.k=key;this.o=out;this.q=0}
 set(g,r=1,tc=.05,pan){const A=this.A,c=A.ctx,t=c.currentTime;if(g<.002){if(!this.s)return;if(this.v)this.g.gain.setTargetAtTime(0,t,tc);this.v=0;this.q||=t;if(t-this.q>tc*7+.2){this.s.stop();this.g.disconnect();this.p?.disconnect();this.s=this.g=this.p=null}return}
  this.q=0;if(!this.s){const b=A.buf(this.k);if(!b)return;const s=this.s=c.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=r;this.g=c.createGain();this.g.gain.value=0;s.connect(this.g);if(pan!==undefined&&c.createStereoPanner){this.p=c.createStereoPanner();this.p.pan.value=pan;this.g.connect(this.p).connect(this.o)}else this.g.connect(this.o);s.start(0,Math.random()*b.duration)}
  this.v=g;this.g.gain.setTargetAtTime(g,t,tc);this.s.playbackRate.setTargetAtTime(clamp(r,.25,4),t,.04);if(this.p&&pan!==undefined)this.p.pan.setTargetAtTime(clamp(pan,-1,1),t,.06)}
 off(tc=.06){this.set(0,1,tc)}}
export class GameAudio{
 constructor(){this.ctx=null;this.b={};this.v=.6;this.job=new Map();this.todo=[];this.lv=rank().l;
  if(typeof document==='undefined')return;
  // browsers allow sound only after the first press
  const go=()=>{this.start(S.set.volume);for(const k of['pointerdown','keydown','touchend'])removeEventListener(k,go,true)};for(const k of['pointerdown','keydown','touchend'])addEventListener(k,go,true);
  // quiet sounds for every menu button, wherever it is
  const menu=e=>e.target.closest?.('#ui button:not(:disabled)');let key=0,ov=null;addEventListener('keydown',e=>{if(/^Arrow|^Tab/.test(e.code))key=performance.now();else if(e.code==='Escape'&&document.querySelector('#ui button'))this.ui('back')},true);
  document.addEventListener('focusin',e=>{if(performance.now()-key<90&&menu(e))this.ui('move')});document.addEventListener('pointerover',e=>{const b=menu(e);if(b!==ov){ov=b;if(b&&e.pointerType==='mouse')this.ui('move')}});document.addEventListener('click',e=>{const b=menu(e);if(b)this.ui(BACK.test(b.dataset.a||'')?'back':'pick')},true);
  document.addEventListener('visibilitychange',()=>{if(!this.ctx)return;if(document.hidden)this.ctx.suspend?.();else this.ctx.resume?.()})}
 // ---- getting the sounds ready ----
 // recordings are fetched behind the menu, then handed to the worker that builds everything else
 fetch(){return this.raw||(this.raw=(async()=>{const O=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100);await Promise.all(RAW.map(async n=>{try{const r=await fetch(`snd/${n}.flac`,{priority:'low'});if(r.ok)this.b[n]=await O.decodeAudioData(await r.arrayBuffer())}catch{}}));
  const rec={};for(const n of['engine','idle','low','skid','wind','crash','bump','r8','v10','v12','v8','turbo','pops'])if(this.b[n])rec[n]={a:this.b[n].getChannelData(0).slice(),rate:this.b[n].sampleRate};const ask=q=>q.rec?0:this.local(rec,q);
  try{const w=this.w=new Worker(new URL('./work.js',import.meta.url),{type:'module'});w.onmessage=e=>this.got(e.data);w.onerror=()=>{this.w={postMessage:ask};const q=this.now;this.now=null;if(q){this.todo.unshift(q);this.next()}};w.postMessage({rec})}catch{this.w={postMessage:ask}}
  for(const n of['move','pick','back','count','go'])this.want('ui',n,3);this.next();setTimeout(()=>{this.bank(S.car,null,2);for(const n of NEED.menu)this.want('stem',n,1)},600)})())}
 async local(rec,q){const{build}=await import('./work.js');setTimeout(()=>{try{this.got({id:q.id,ch:build(q,rec),rate:32000})}catch(e){this.got({id:q.id,err:e})}},30)}
 // ask for a sound; the ones with a higher number are built first
 want(kind,name,pri=0,x={}){const id=kind+'.'+name;let j=this.job.get(id);if(!j){this.job.set(id,j={id,pri,q:{id,kind,name,...x}});this.todo.push(j);this.next()}else if(pri>j.pri)j.pri=pri;return j}
 next(){if(!this.w||this.now||!this.todo.length)return;let k=0;for(let i=1;i<this.todo.length;i++)if(this.todo[i].pri>this.todo[k].pri)k=i;const j=this.now=this.todo.splice(k,1)[0];this.w.postMessage(j.q)}
 got(m){const j=this.job.get(m.id);this.now=null;if(j&&m.ch){const b=j.b=new AudioBuffer({numberOfChannels:m.ch.length,length:m.ch[0].length,sampleRate:m.rate});m.ch.forEach((c,i)=>b.copyToChannel(c,i))}else if(m.err)console.warn('Sound not built:',m.id,m.err);this.next()}
 buf(k){return this.b[k]||this.job.get(k)?.b||null}
 // the five loops of one car
 bank(id,red,pri){if(!VOICES[id])id='kestrel';red||=RED[id];return BANDS.map((_,b)=>this.want('car',id+b,pri+(b===2?.5:0),{name:id,band:b,red,wide:!ECO}))}
 async start(vol=.6,ctx){this.v=vol;if(this.ctx){if(this.ctx.state==='suspended'&&!(typeof document!=='undefined'&&document.hidden))this.ctx.resume();this.setLevels();return}
  const c=this.ctx=ctx||new(window.AudioContext||window.webkitAudioContext)({latencyHint:ECO?'balanced':'interactive'}),G=(v=1)=>{const g=c.createGain();g.gain.value=v;return g},F=(t,f,q=.7)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b};
  this.master=G(0);const cp=this.cp=c.createDynamicsCompressor();cp.threshold.value=-9;cp.knee.value=8;cp.ratio.value=3.2;cp.attack.value=.012;cp.release.value=.16;// whatever happens at once, the sum never goes over the top
  const lim=c.createWaveShaper(),cv=new Float32Array(2049);for(let i=0;i<2049;i++){const x=(i/1024-1)*2,a=Math.abs(x);cv[i]=Math.sign(x)*(a<.7?a:.7+.28*Math.tanh((a-.7)/.28))}lim.curve=cv;const hf=G(.5);/* deep sounds go past the compressor, or they would push everything else down */this.deep=G();const dl=F('lowpass',150,.6);this.deep.connect(dl).connect(this.master);cp.connect(this.master).connect(hf).connect(lim).connect(c.destination);this.out=lim;
  this.sfx=G();this.sfx.connect(cp);this.bus=G();this.bus.connect(this.sfx);this.uiG=G();this.uiG.connect(this.sfx);this.mg=G();this.mg.connect(cp);this.music=new Music(c,this.mg,n=>this.buf('stem.'+n));
  this.tone=F('lowpass',2000,.5);this.eg=G(0);/* the engine goes through a gentle overdrive (growl under load) and a bass lift, so the gas can be heard and felt */const gr=c.createWaveShaper(),gc=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;gc[i]=Math.tanh(x*2.2)/1.35}gr.curve=gc;this.drv=G(.6);this.body=F('lowshelf',210);this.pres=F('peaking',2600,.8);const box=F('peaking',720,.7);box.gain.value=-6;this.ek=G();this.tone.connect(this.drv).connect(gr).connect(box).connect(this.body).connect(this.pres).connect(this.eg).connect(this.ek).connect(this.bus);
  /* the same engine an octave lower, only its bottom: what you feel in the chest */this.sf=F('lowpass',130,.8);this.sg=G(0);const sd=c.createWaveShaper(),sc=new Float32Array(513);for(let i=0;i<513;i++){const x=i/256-1;sc[i]=Math.tanh(x*9)}sd.curve=sc;this.sf.connect(sd).connect(this.sg).connect(this.deep);this.dt=F('lowpass',700);this.dt.connect(this.bus);this.rh=F('highpass',2300,.5);this.rh.connect(this.bus);this.gl=F('lowpass',520,.8);this.gl.connect(this.bus);this.rf=F('lowpass',240);this.rf.connect(this.bus);this.ds=0;
  // echo between the walls of a tunnel: two short delays that feed each other, only joined up inside one
  {const a=c.createDelay(.2),b=c.createDelay(.2),f=F('lowpass',2300),h=F('highpass',220),fb=G(.52);this.ec=G(0);a.delayTime.value=.043;b.delayTime.value=.071;this.ec.connect(h).connect(a);a.connect(f).connect(b);b.connect(fb).connect(a);this.eo=G(.62);if(c.createStereoPanner){const p=c.createStereoPanner(),q=c.createStereoPanner();p.pan.value=-.6;q.pan.value=.6;a.connect(p).connect(this.eo);b.connect(q).connect(this.eo)}else{a.connect(this.eo);b.connect(this.eo)}}
  const L=(k,o=this.bus)=>new Loop(this,k,o);this.n={squeal:L('squeal'),squeal2:L('squeal'),spin:L('squeal'),skid:L('skid'),drift:L('drift',this.dt),wind:L('wind'),rum:L('skid',this.rf),whis:L('fx.whis'),siren:L('fx.siren'),siren2:L('fx.siren'),hum:L('fx.hum'),rush:L('fx.rush'),scrape:L('fx.scrape'),kerb:L('fx.kerb'),esub:L('',this.sf),rain:L('wind',this.rh),gust:L('wind',this.gl)};this.eng=[];
  // two places for rivals driving past
  this.pv=[0,1].map(()=>{const f=F('lowpass',4000,.5);f.connect(this.bus);return{f,l:null,id:null}});
  this.setLevels();if(!ctx)this.tm=setInterval(()=>this.music.tick(),300);await this.fetch();for(const n of['shift','pop0','pop1','pop2','land','scrape','ignite','rush','kerb','dump','whis','hum','whsh','crack0','crack1','siren','splat','tile'])this.want('fx',n,1.5);for(const n of['tick','gate','lap','last','finish','m1','m2','m3','win','level','deny'])this.want('ui',n,.8);for(const n of NEED.race)this.want('stem',n,.5);this.on=true;if(this.mk===undefined)this.mk='menu';this.music.play(this.mk)}
 // vol: everything, sfx: car and world, mus: music, each 0 to 1. Without arguments they come from the settings.
 setLevels(o={}){const s=S.set,l=this.lv_={vol:o.vol??s.volume??.6,sfx:o.sfx??s.sfx??1,mus:o.mus??s.mus??.6};this.v=l.vol;if(!this.ctx)return;const t=this.ctx.currentTime;this.master.gain.setTargetAtTime(l.vol*1.1,t,.03);this.sfx.gain.setTargetAtTime(l.sfx**1.5,t,.03);this.mg.gain.setTargetAtTime(l.mus**1.5*1.7,t,.03)}
 setVolume(v){this.setLevels({vol:v})}
 // ---- single sounds ----
 // o: {g volume, r speed, off seconds into it, lp/hp filter in Hz, pan -1..1, at seconds from now}
 play(n,g=1,r=1,o={}){const b=this.on&&this.buf(n);if(!b)return;if(!o.ui)g*=FXV[n]||.6;const c=this.ctx,t=c.currentTime+(o.at||0),s=c.createBufferSource(),v=c.createGain();s.buffer=b;s.playbackRate.value=r;v.gain.value=g;if(o.off){v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.003)}let e=s;for(const k of['lp','hp'])if(o[k]){const f=c.createBiquadFilter();f.type=k==='lp'?'lowpass':'highpass';f.frequency.value=o[k];e=e.connect(f)}e=e.connect(v);if(o.pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(o.pan,-1,1);e=e.connect(p)}e.connect(o.ui?this.uiG:o.deep?this.deep:this.bus);s.start(t,o.off||0);return s}
 // police cars near the camera. L: [how loud, left or right, how fast it comes closer] of the two nearest
 sirens(L){if(!this.on)return;[this.n.siren,this.n.siren2].forEach((l,i)=>{const q=L[i];l.set(q?q[0]*(i?.055:.085):0,(i?1.09:1)*(q?q[2]:1),.18,q?q[1]:0)})}
 // the engine steps back for a moment, so what happens hits harder
 dip(to,len){const g=this.ek?.gain,t=this.ctx.currentTime;if(!g)return;g.cancelScheduledValues(t);g.setTargetAtTime(Math.max(.12,to),t,.008);g.setTargetAtTime(1,t+len,.09)}
 // air pushed aside: something big goes by close
 whoosh(g=1,pan=0,r=1){const t=this.ctx.currentTime;if(!this.on||t<(this.nw||0))return;this.nw=t+.22;const b=this.buf('fx.whsh');if(b)this.play('fx.whsh',g,r*R(.92,1.08),{pan})}
 ui(n,g=.55){if(!this.ctx)return;const t=performance.now();if(n==='move'&&t-(this.ut||0)<70)return;this.ut=t;this.play('ui.'+n,g,n==='move'?R(.97,1.03):1,{ui:1})}
 // a crash of strength x (metres a second into the wall), on the side where the car c was hit: never the same twice
 hit(x,c){if(!this.on)return;let pan=0;if(c?.hp){const P=c.p,Q=c.R,h=c.hp;pan=-clamp(((h[0]-P[0])*Q[0]+(h[1]-P[1])*Q[3]+(h[2]-P[2])*Q[6])*.6,-.7,.7)}const t=this.ctx.currentTime;if(t<(this.nx||0)&&x<(this.hx||0)*1.4)return;this.nx=t+.16;this.hx=x;const k=clamp((x-1)/16,0,1),p=clamp(pan+R(-.15,.15),-1,1);
  if(x<3.2){this.play('bump',.16+x*.09,R(.85,1.35),{lp:700+x*500,pan:p});this.play('crash',.05+x*.05,R(1.2,1.7),{hp:900,pan:p,off:R(0,.02)})}
  else{this.play('crash',.9+k*1.5,R(.98,1.22)-k*.32,{lp:2600+k*9000,pan:p,off:R(0,.018)});this.play('bump',.5+k*.6,R(.62,.9),{lp:500+k*900,at:R(0,.012),pan:p*.5});this.play('bump',.9+k*1.6,R(.3,.36),{deep:1});this.play('smash',.3+k*1.05,R(.94,1.1)-k*.12,{lp:3500+k*12000,pan:p*.6,off:R(0,.008)});this.dip(1-.4*k,.1+.2*k);if(k>.2)this.play('crash',.12+k*.3,R(1.35,1.9),{hp:1100,at:R(.05,.13),pan:-p*.6,off:R(0,.03)});if(k>.5)this.play('fx.scrape',.3*k,R(.7,.95),{off:R(0,1.2),at:.06,pan:p})?.stop(t+R(.35,.6));this.music?.duck(1-.45*k,.25)}
  this.shakePad(clamp(.25+x*.06,0,1),clamp(.2+x*.04,0,1),90+k*260)}
 // wheels back on the road after a seconds in the air
 land(a){const k=clamp((a-.15)/1.5,0,1);if(k<=0)return;if(k>.15)this.play('bump',.6+k*1.9,R(.32,.4),{deep:1});this.play('fx.land',.3+k*1.05,1.22-k*.42+R(-.05,.05),{lp:900+k*7000});this.shakePad(.25+k*.75,.15+k*.5,80+k*190)}
 thud(x=1,pad){if(!this.on||this.ctx.currentTime<(this.nt||0))return;if(pad)this.shakePad(clamp(x*.4,0,1),clamp(x*.25,0,1),80+x*50);this.nt=this.ctx.currentTime+.16;x>1.8?this.hit(x*2.2):this.play('bump',clamp(x*.42,.12,.7),R(.75,1.2),{lp:900+x*900,off:R(0,.004)})}
 // a soft note for small news on the screen
 beep(f=880,d=.12,v=.1){if(!this.ctx||this.st==='done'||f===760&&d===.3)return;/* the finish has its own sound; other notes are moved into the key of the music */{const m=Math.round(12*Math.log2(f/440))+69,k=[0,2,4,5,7,9,12];let b=99;for(const x of k){const e=x-m%12;if(Math.abs(e)<Math.abs(b))b=e}f=440*2**((m+b-69)/12)}const c=this.ctx,t=c.currentTime,g=c.createGain();g.connect(this.uiG);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.9,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d+.22);for(const[m,a]of[[1,1],[2,.22]]){const o=c.createOscillator(),q=c.createGain();o.frequency.value=f*m;q.gain.value=a;o.connect(q).connect(g);o.start(t);o.stop(t+d+.25)}}
 // three, two, one, go
 count(n){this.play(n>0?'ui.count':'ui.go',n>0?.7:.85,1,{ui:1});this.shakePad(n>0?.12:.35,n>0?.2:.5,n>0?60:160)}
 shakePad(a,b,ms){this.inp?.rumble?.(a,b,ms)}
 // far thunder: a recorded bump, slowed down until it rolls. Later when the flash was weak
 thunder(x=1){if(!this.on)return;const at=.7+(1-x)*2.4;for(const[d,g,r]of[[0,.9,.16],[.35,.7,.12],[.95,.5,.1]])this.play('bump',g*x,r*R(.9,1.1),{deep:1,at:at+d});this.play('crash',.16*x,.22,{lp:420,at,pan:R(-.6,.6)})}
 // ---- the car ----
 set(k,g,r,tc,pan){this.n[k].set(g,r,tc,pan)}
 engine(c,th,dt){const t=this.ctx.currentTime,id=VOICES[c.s.id]?c.s.id:'kestrel',V=VOICES[id],red=c.s.red;if(this.eid!==id){for(const l of this.eng)l.off();this.old=this.eng;this.eid=id;this.bank(id,red,5);this.eng=BANDS.map((_,b)=>new Loop(this,'car.'+id+b,this.tone));this.gear=c.gear;this.ld=0;this.n.esub.off();this.n.esub=new Loop(this,'car.'+id+2,this.sf)}
  if(this.old?.length){for(const l of this.old)l.off();this.old=this.old.filter(l=>l.s)}
  const rpm=Math.max(red*.1,c.rpm),k=rpm/red,sh=c.sh>0;let i=0;while(i<3&&k>BANDS[i+1])i++;const u=sm(.12,.88,Math.log(k/BANDS[i])/Math.log(BANDS[i+1]/BANDS[i]));
  const was=this.ld;this.ld=damp(this.ld,sh?.25:th,th>this.ld?22:9,dt);const ld=this.ld,na=c.na||0;if(this.bark>0)this.bark=Math.max(0,this.bark-dt/.28);const bk=this.bark||0;
  for(let b=0;b<5;b++){const w=b===i?Math.cos(u*Math.PI/2):b===i+1?Math.sin(u*Math.PI/2):0;this.eng[b].set(w,k/BANDS[b]*(1+na*.05+bk*.02),.035)}
  this.set('esub',ld>.05||k>.2?1:0,k/BANDS[2]*Math.min(.75,6000/red)/(V.so||V.ord[0][0]),.05);this.sf.frequency.setTargetAtTime(95+45*k,t,.05);this.sg.gain.setTargetAtTime(sh?.04:(.08+.40*ld+.14*na+.16*bk)*(V.sub||V.hp>200&&.6||clamp((V.hp-35)/60,.25,1)),t,sh?.012:.05);
  this.tone.frequency.setTargetAtTime(Math.min(15000,V.lp*(.14+.72*ld+.42*k*ld+na*.4)+320),t,.035);this.drv.gain.setTargetAtTime(.45+ld*.75+na*.5+bk*.5,t,.05);this.body.gain.setTargetAtTime((V.hp>=90?9:4)+6*ld*(1-k*.3),t,.06);this.pres.gain.setTargetAtTime(3.5*ld*k+bk*3,t,.06);
  // the limiter cuts the engine in quick, even bites
  let cut=1;if(k>.985&&th>.4){this.lm=((this.lm||0)+dt*13)%1;cut=this.lm<.5?.25:1}this.eg.gain.setTargetAtTime((.13+ld*(.26+.20*k)+k*.06+na*.12+bk*.16)*cut*(sh?.10:1),t,cut<1||sh?.012:.03);
  // gears
  if(c.gear!==this.gear){const up=c.gear>this.gear;this.gear=c.gear;if(this.st==='run'&&c.gear>0){if(up&&th>.5)this.bark=.55+.45*k;this.play('fx.shift',up?.8:.5,(up?1:.86)*R(.95,1.05));if(up&&th>.6)this.play('bump',.5+k*.8,R(.36,.42),{deep:1});if(up&&th>.6&&V.pop>.3&&k>.55){this.play(any(['fx.crack0','fx.crack1']),.95*V.pop,R(.9,1.15),{at:.05});if(V.whis>.2)this.play('fx.dump',.55,R(1.05,1.2),{at:.02})}if(!up){this.eng[Math.min(4,i+1)].set(.5,k/BANDS[Math.min(4,i+1)]*1.12,.02);this.ld=Math.max(this.ld,.6)}this.shakePad(up?.28:.12,.3,up?55:35)}}
  // gas released at high speed: the exhaust pops, the turbo lets go
  if(th<.15&&was>.6&&!sh)this.lift=k;if(this.lift&&ld<.35){if(this.lift>.5&&V.pop&&this.st==='run'){this.play(any(['fx.pop0','fx.pop1']),V.pop*(.5+.9*this.lift),R(.85,1.1),{pan:R(-.2,.2)});if(this.lift>.7)this.play(any(['fx.crack0','fx.crack1']),V.pop,R(.85,1.1),{at:R(.05,.14)});this.pn=V.pop>.7?2:V.pop>.4?1:0;this.pt=R(.45,.8)}if((this.bo||0)>.5&&V.whis>.2)this.play('fx.dump',1.0*this.bo,R(.92,1.08));this.lift=0}
  if(this.pn>0&&th<.15){this.pt-=dt;if(this.pt<0){this.pn--;this.pt=R(.4,.9);if(k>.35)this.play('fx.pop2',V.pop*R(.25,.5),R(.85,1.2),{pan:R(-.3,.3)})}}else if(th>.3)this.pn=0;
  this.bo=damp(this.bo||0,th*sm(.25,.75,k),th>.3?2.6:9,dt);this.set('whis',V.whis*2.1*this.bo*this.bo,.62+.55*this.bo+k*.12);this.set('hum',V.hum?V.hum*sm(1,9,c.speed)*(.55+.45*ld):0,.45+c.speed/52)}
 // called for every picture while driving; does its work about 30 times a second
 frame(G,dt,c,inp){if(!this.on)return;this.inp=G.input;this.ac=(this.ac||0)+dt;if(this.ac<.032)return;dt=this.ac;this.ac=0;this.sl=false;const st=G.state,t=this.ctx.currentTime;if(st!==this.st){const w=this.st;this.st=st;this.change(G,st,w)}
  let sl=0,lock=false;for(const w of c.wh){if(w.on&&w.slip>sl)sl=w.slip;if(w.on&&inp.brake>.3&&Math.abs(w.om)*c.s.R<c.speed*.4&&c.speed>4)lock=true}const run=st==='run',off=!G.isRing&&Math.abs(G.off)>4.9,d=off?.12:1,sp=c.speed,na=c.na||0,air=c.air,W=G.world;
  this.engine(c,c.thr,dt);
  // drift: a deep rubber growl that swells, opens up and climbs a little the longer the slide is held, with only a hint of squeal on top
  const dr=!air&&run&&(!!c.dr||Math.abs(c.beta)>.22&&sp>8),sd=sl>.35?clamp((Math.max(.12,Math.abs(c.beta))-.08)/.4,0,1)*clamp(sp/9,0,1):0;this.ds=dr?Math.min(1,this.ds+dt/2.6):Math.max(0,this.ds-dt/.5);const ds=this.ds;const bite=clamp(sp/24,.35,1),pan=clamp(-(c.beta||0)*1.1,-.5,.5);
  /* the slide starts with a chirp and ends with a short one when the tyres grip again */if(dr&&!this.wd&&sp>9&&t>(this.nc||0)){this.nc=t+.5;this.play('squeal',.34*d*bite,R(1.02,1.14),{off:R(.1,1.6),hp:500,pan}).stop?.(t+R(.2,.3))}if(!dr&&this.wd&&this.wl>.7&&!air&&run&&sp>9)this.play('squeal',.2*d*bite,R(1.16,1.3),{off:R(.1,1.6),hp:700}).stop?.(t+.13);this.wd=dr;this.wl=dr?(this.wl||0)+dt:0;
  /* rubber roar underneath, two screeches a little apart on top. They wander, so it never sounds like one held note */this.wb=(this.wb||0)+dt*(2.1+sd*2);const w1=Math.sin(this.wb)*.022+Math.sin(this.wb*2.7)*.012,w2=Math.sin(this.wb*1.3+2)*.026;
  this.set('drift',dr?clamp(.34+sd*.36+ds*.16,0,.85)*.9*d:0,.84+sd*.1+ds*.16+sp*.0016,dr?.07:.2);this.dt.frequency.setTargetAtTime(900+sd*1700+ds*2600,t,.09);
  this.set('squeal',dr?(.07+sd*.2+ds*.07)*bite*d:0,.8+sd*.09+sp*.0022+w1,dr?.06:.12,pan);this.set('squeal2',dr?(sd*.15+ds*.05)*bite*d:0,.66+sd*.07+sp*.0018+w2,dr?.09:.16,-pan*.6);
  /* wheels spinning at the start */{let sr=0;if(!dr&&!air&&run&&c.thr>.6&&sp<17)for(let q=2;q<4;q++)if(c.wh[q].on)sr=Math.max(sr,Math.abs(c.wh[q].om)*c.s.R-sp);this.set('spin',sr>1?clamp((sr-1)/9,0,1)*.24*(1-sp/20)*d:0,.9+clamp(sr/40,0,.25),.05)}
  this.set('skid',lock&&!air?.32*d:0,.72+sp*.003);this.set('wind',clamp((sp/58)**1.75*1.4+(air?.5:0),0,2.8),.8+sp*.007+na*.5);{const q=G.sky,s=(run||st==='count')&&q?G.stk||0:0,wet=q?.kind==='rain';this.set('rain',wet?s*(.5+.3*clamp(sp/60,0,1)):0,1.5,.3);this.set('gust',q&&!wet?s*(.8+.25*Math.sin(t*.7)*Math.sin(t*.31+1)):0,.62,.3)}this.set('rum',air?0:off?clamp(sp/22,0,.9):clamp(sp/150,0,.34),.35,.08);
  // nitro: gas and flame, building while it burns
  if(na>.25&&!this.wn&&run){this.play('fx.ignite',1.5,R(.94,1.06));this.play('bump',1.5,.26,{deep:1});this.dip(.6,.08);this.whoosh(.9,0,.8);this.shakePad(.7,.9,220)}if(na<=.25&&this.wn&&run){this.play('fx.dump',.9,.8);this.play('fx.pop1',.6*(VOICES[c.s.id]?.pop??.6),R(.85,1))}this.wn=na>.25;this.nb=na>.25?Math.min(1,(this.nb||0)+dt/2.2):0;this.set('rush',na>.03?na*(.85+.35*this.nb):0,.8+.2*na+.3*this.nb,na>.25?.06:.16);this.music.heat(na>.25&&run?1:0);
  // metal along the barrier, and the ribs of a kerb
  this.sc=Math.max(run&&c.wallT>.1?c.scrape||0:0,(this.sc||0)-dt*160);const sc=this.sc>4?clamp(this.sc/45,.12,1):0,side=c.tq?-Math.sign(c.tq.t)*.55:0;this.set('scrape',sc*.62,.72+this.sc/95,sc?.03:.07,side);
  let kb=0;if(c.tq&&!air&&!c.stick&&run&&sp>6){const q=c.tq,K=W.K?.[Math.max(0,c.ti|0)]||0;if(Math.abs(q.t)>6.6&&Math.abs(K)>.007&&q.t*K>0)kb=clamp(sp/30,.3,1)}this.set('kerb',kb*.8,sp/34,.03,side);
  // landings
  if(air)this.at=c.airT;else if(this.at){if(run&&this.at>.22&&c.time>1)this.land(this.at);this.at=0}
  {let on=false;if(W.feat&&c.tq)for(const f of W.feat)if(f.t==='tunnel'){const q=((c.tq.s-f.s0)%W.len+W.len)%W.len;if(q<f.s1-f.s0)on=true}if(on!==!!this.tn&&run&&sp>20)this.whoosh(clamp(sp/55,.3,1.3),0,on?.85:1.1);this.tn=on;this.echo(on)}
  this.rivals(G,c,dt);
  const I=this.inp;I?.hum?.(clamp((dr?.10+sd*.16+ds*.08:0)+na*.22+kb*.45+sc*.5+(lock?.15:0),0,.8),clamp((dr?.22+sd*.25:0)+na*.42+kb*.35+sc*.55+(run&&!air?sm(55,100,sp)*.10:0),0,.9));
  if(run&&G.isRing&&!G.pk&&G.o?.mode!=='clock'&&G.o?.mode!=='tag'){if(G.lap>(this.lap||1)){const L=G.r?.laps||1;if(G.lap===L){this.play('ui.last',.6,1,{ui:1});this.music.lift()}else this.play('ui.lap',.6,1,{ui:1})}this.lap=G.lap||1}else if(run&&(G.o?.mode==='clock'||G.pk&&!G.o.free)&&G.left<8&&G.left>0)this.music.lift()}
 // rivals that go past: the two nearest, from the side they are on, higher as they come and lower as they leave
 rivals(G,c,dt){const P=c.p,V=c.v,Q=c.R,N=[];for(const r of G.remote.values()){const p=r.p?.p;if(!p||r.seen===false||r.gone)continue;const x=p[0]-P[0],y=p[1]-P[1],z=p[2]-P[2],d=Math.sqrt(x*x+y*y+z*z);if(d<75)N.push([d,r,x,y,z])}N.sort((a,b)=>a[0]-b[0]);const live=this.st==='run'||this.st==='done';
  for(let i=0;i<2;i++){const v=this.pv[i],n=N.find(q=>q[1]===v.id)||null;let e=N.indexOf(n)<2&&n;if(!e){e=N.slice(0,2).find(q=>!this.pv.some(w=>w.id===q[1]))||null;const id=e?.[1]||null;if(id!==v.id){v.l?.off(.08);v.id=id;v.rp=0}}if(!e||!live){if(v.l)v.l.off(.12);continue}
   const[d,r,x,y,z]=e,s=r.p.s,k='car.'+(VOICES[s.id]?s.id:'kestrel')+3;if(v.k!==k){v.l?.off(.02);if(v.l?.s)try{v.l.s.stop()}catch{}v.k=k;v.l=new Loop(this,k,v.f);this.bank(s.id,s.red,.9)}
   const w=r.p.v||[0,0,0],sp=Math.hypot(w[0],w[1],w[2]),q=1/Math.max(d,1.5),near=((w[0]-V[0])*x+(w[1]-V[1])*y+(w[2]-V[2])*z)*q,dop=clamp(343/(343+clamp(near,-90,90)*1.35),.72,1.35);
   let g=0;const G_=s.gears;while(g<G_.length-1&&sp/s.R*G_[g]*s.fd*9.549>s.red*.93)g++;const rp=clamp(sp/s.R*G_[g]*s.fd*9.549/s.red,.3,1);v.rp=v.rp?damp(v.rp,rp,9,dt):rp;
   const pan=-(x*Q[0]+y*Q[3]+z*Q[6])*q,back=(x*Q[2]+y*Q[5]+z*Q[8])*q;/* side by side at different speed */if(v.bk!==undefined&&v.bk*back<0&&d<11&&Math.abs(near)+Math.hypot(w[0]-V[0],w[1]-V[1],w[2]-V[2])>7)this.whoosh(clamp(1.35-d/11,.25,1.1),pan);v.bk=back;v.f.frequency.setTargetAtTime(500+7500*Math.exp(-d/24)*(back<0?.7:1),this.ctx.currentTime,.06);v.l.set(1.5/(1+(d/8.5)**1.7)*clamp((75-d)/15,0,1),v.rp/BANDS[3]*dop,.06,clamp(pan*1.05,-.9,.9))}}
 echo(on){const t=this.ctx.currentTime;if(on){this.et=0;if(!this.eon){this.eon=true;this.bus.connect(this.ec);this.eo.connect(this.sfx)}this.ec.gain.setTargetAtTime(.5,t,.08)}else if(this.eon){this.ec.gain.setTargetAtTime(0,t,.12);this.et||=t;if(t-this.et>1.6){this.eon=false;this.bus.disconnect(this.ec);this.eo.disconnect(this.sfx)}}}
 // the race moved on: countdown, go, finish
 change(G,st,was){if(st==='count'){this.lap=1;this.sc=this.at=0;this.wn=false;this.piece('wait');for(const r of G.remote.values())if(r.p?.s)this.bank(r.p.s.id,r.p.s.red,.9)}else if(st==='run'&&was!=='pause'){this.lap=G.lap||1;this.piece('race',true)}else if(st==='done')this.finish(G.res,G.o,G.endCam?3150:1250)}
 finish(r,o,ms){const won=o?.mode==='race'&&r?.pos===1||o?.mode==='tag'&&r?.pos===1;this.inp?.hum?.(0,0);this.music.play('');this.mk='';this.play(won?'ui.win':'ui.finish',won?.8:.75,1,{ui:1});this.shakePad(.5,.7,350);const tk=this.ft=(this.ft||0)+1,dh=!r;
  setTimeout(()=>{if(this.ft!==tk||this.st!=='done')return;const m=dh?0:S.log[0]?.g||0,l=rank().l;if(m)this.play('ui.m'+m,.7,1,{ui:1});if(l>this.lv)this.play('ui.level',.65,1,{ui:1,at:m?1.5:.2});this.lv=l;this.piece('menu')},ms)}
 piece(k,cut){this.mk=k;if(this.on)this.music.play(k,cut)}
 // back in the menu
 menu(){this.silence();this.st='menu';this.ft=(this.ft||0)+1;this.lv=rank().l;this.piece('menu');this.music?.hush(false);this.bank(S.car,null,1.2)}
 pause(p){if(!this.on)return;if(p)this.silence();this.music.hush(p)}
 quiet(){this.silence();if(this.st!=='menu'){this.st='menu';this.ft=(this.ft||0)+1;this.piece('menu');this.music?.hush(false)}}
 silence(){this.inp?.hum?.(0,0);if(!this.on)return;const off=()=>{for(const k in this.n)this.n[k].off();for(const v of this.pv)v.l?.off(.08);for(const l of this.eng)l.off(.08)};this.eg.gain.setTargetAtTime(0,this.ctx.currentTime,.06);off();this.echo(false);this.music.heat(0);this.sl=true;
  // look again a little later: loops that have faded out are then really stopped
  clearTimeout(this.qt);this.qt=setTimeout(()=>{if(this.sl){off();this.echo(false)}},1900)}
}
const RED=like({rf180:7400,strada:7600,kestrel:8500,solenne:8300,vortex:8800,ironvale:6500,norden:7000,arden:15800,marlow:6800,corvane:8700,halden:11400,brannock:6700,harrow:7500,falkner:6800,kaido:7700,ravento:9000,seraph:8200,monarch:8400,castellan:7300});
