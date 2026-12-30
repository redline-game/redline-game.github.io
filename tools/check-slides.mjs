// Realistic drifting on every circuit: a driver with arrow keys pulls the handbrake in the bends, stays on the gas and holds the slide. The car must slide, come back, stay upright and get round.
// node tools/check-slides.mjs [circuit]
const {Ring,CIRCUITS}=await import('../src/world/ring.js');const {Car,CARS}=await import('../src/sim/car.js');
const H=1/120,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),deg=180/Math.PI;let bad=0;
for(const d of CIRCUITS){if(process.argv[2]&&d.id!==process.argv[2])continue;const W=new Ring(d);for(const id of['kestrel','norden','harrow','rf180']){const row=[];let base=0;for(const real of[false,true]){const c=new Car(CARS[id]);c.real=real;c.as.drift=true;W.stand(c,20,0);
 let trav=0,ls=20,sl=0,spin=0,flip=0,wall=0,A=[],pull=0,cool=0,st=0,stuck=0;for(let t=0;t<60;t+=H){const o=W.project(...c.p,c.ti),v=c.speed;let ds=o.s-ls;if(ds>W.len/2)ds-=W.len;if(ds<-W.len/2)ds+=W.len;trav+=ds;ls=o.s;
  const at=m=>W.K[Math.round(o.i+m/W.len*W.n+W.n)%W.n],k=(at(v*.35)+at(v*.55)+at(v*.2))/3,V=c.v[0]*o.L[0]+c.v[1]*o.L[1]+c.v[2]*o.L[2],vf=Math.max(v,5);
  // keys: how much tighter or wider the path must become
  const want=k*vf-(o.t*.28+V*.5)/2.2,e=want-c.wc;let key,hb=false;cool-=H;
  if(!c.dr&&!pull&&cool<0&&v>19&&Math.abs(k)>.011&&!c.air&&!c.stick){pull=.32}
  if(pull>0){pull=Math.max(0,pull-H);hb=true;key=Math.sign(k);if(!pull)cool=1.6}else if(c.dr)key=real?(e>.1?1:e<-.1?-1:e*8):e>.1?1:e<-.1?-1:e*8;else key=cl((cl(-o.t*1.2,-6,6)-V)*.14+k*v*v*.02,-1,1);
  if(!real&&c.dr&&Math.abs(k)>.008)hb=true;st+=(key-st)*(1-Math.exp(-14*H));c.step(H,{throttle:v>46&&Math.abs(k)>.01?.2:1,brake:0,steer:st,hb,nitro:false},W);
  const b=Math.abs(c.beta)*deg;if(c.dr&&!c.air&&v>8){sl+=H;A.push(b)}if(c.vf<-3)spin+=H;if(c.R[4]*0+c.R[1]*W.N[o.i*3]+c.R[4]*W.N[o.i*3+1]+c.R[7]*W.N[o.i*3+2]<.3&&!c.air)flip+=H;if(c.wallT>.2)wall+=H;if(v<3&&t>4)stuck+=H}
 A.sort((a,b)=>a-b);const q=p=>A.length?A[Math.floor(p*(A.length-1))].toFixed(0):'-';row.push(`${(trav/60*3.6).toFixed(0).padStart(3)} km/h slide ${sl.toFixed(0).padStart(2)}s angle ${q(.5).padStart(2)}/${q(.95).padStart(2)} wall ${wall.toFixed(0).padStart(2)}s back ${spin.toFixed(1)} roof ${flip.toFixed(1)} stand ${stuck.toFixed(1)}`);/* a jump this driver cannot clear stops it in both ways of drifting */if(!real)base=stuck;if(real&&(spin>2||flip>1||stuck>base+3)){bad++;row.push('WRONG')}}
 console.log(d.id.padEnd(9),id.padEnd(8),row.join(' || '))}}
console.log(bad?bad+' WRONG':'all right');process.exit(bad?1:0)
