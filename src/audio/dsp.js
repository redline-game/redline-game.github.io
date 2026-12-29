// Sound workshop, plain arithmetic with no browser parts: it runs in a worker while the menu is open, and in node for tests.
// Cars and the world are built only from the recordings in public/snd (see ASSETS.md). Menu sounds are synthesised here, music in score.js.
import {like} from '../sim/editions.js';
export const SR=32000;
const TAU=Math.PI*2,clamp=(x,a,b)=>x<a?a:x>b?b:x;
export const rnd=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
// second-order filters (the usual cookbook forms), applied in place
export function biquad(a,type,f,Q=.7,dB=0){f=Math.min(f,SR*.47);const w=TAU*f/SR,c=Math.cos(w),s=Math.sin(w),al=s/(2*Q),A=10**(dB/40);let b0,b1,b2,a0,a1,a2;
 if(type==='lp'){b1=1-c;b0=b2=b1/2;a0=1+al;a1=-2*c;a2=1-al}else if(type==='hp'){b0=b2=(1+c)/2;b1=-(1+c);a0=1+al;a1=-2*c;a2=1-al}else if(type==='bp'){b0=al;b1=0;b2=-al;a0=1+al;a1=-2*c;a2=1-al}
 else if(type==='pk'){b0=1+al*A;b1=a1=-2*c;b2=1-al*A;a0=1+al/A;a2=1-al/A}else{const q=2*Math.sqrt(A)*al;b0=A*(A+1-(A-1)*c+q);b1=2*A*(A-1-(A+1)*c);b2=A*(A+1-(A-1)*c-q);a0=A+1+(A-1)*c+q;a1=-2*(A-1+(A+1)*c);a2=A+1+(A-1)*c-q}
 b0/=a0;b1/=a0;b2/=a0;a1/=a0;a2/=a0;let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<a.length;i++){const x=a[i]+1e-18,y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;a[i]=y}return a}
export const rms=a=>{let s=0;for(const v of a)s+=v*v;return Math.sqrt(s/a.length)||1e-9};
const gain=(a,g)=>{for(let i=0;i<a.length;i++)a[i]*=g;return a},add=(o,a,g=1,at=0)=>{for(let i=0;i<a.length&&i+at<o.length;i++)o[i+at]+=a[i]*g;return o};
// how loud it seems: low notes count for less than the middle, as in the ear
const loud=a=>rms(biquad(biquad(a.slice(),'hp',160,.6),'pk',2600,.6,4));
const level=(a,t)=>gain(a,t/loud(a));
const soft=(a,d,asym=0)=>{const z=Math.tanh(asym);for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*d+asym)-z;return a};
const peak=(a,p)=>{let m=0;for(const v of a)m=Math.max(m,Math.abs(v));return m>p?gain(a,p/m):a};
// read a recording at another speed. It repeats with a cross-fade, and is dulled first when sped up so nothing folds back.
export function read(rec,speed,off,n,loop=true){const r=speed*rec.rate/SR;let a=rec.a;if(r>1.15){const k='l'+r.toFixed(2);rec.c||={};if(!rec.c[k]){const b=a.slice(),f=SR*.44/r;biquad(biquad(b,'lp',f,.54),'lp',f,1.3);rec.c={[k]:b}}a=rec.c[k]}
 const M=a.length,F=loop?Math.min(rec.rate*.12,M*.2)|0:0,P=M-F,o=new Float32Array(n),at=x=>{const k=x|0,f=x-k;return(a[k%M]||0)*(1-f)+(a[(k+1)%M]||0)*f};let p=off*rec.rate%P;for(let i=0;i<n;i++){if(!loop&&p>=M-1)break;let v=at(p);if(p<F){const w=p/F*Math.PI/2;v=v*Math.sin(w)+at(p+P)*Math.cos(w)}o[i]=v;p+=r;if(loop&&p>=P)p-=P}return o}
// make a loop without a seam: the end is faded into what comes before the start
const seam=(a,n)=>{const F=a.length-n,o=a.slice(0,n);for(let i=0;i<F;i++){const w=i/F*Math.PI/2;o[i]=a[i]*Math.sin(w)+a[i+n]*Math.cos(w)}return o};
const FD=SR*.09|0;

// ---- engines ----
// ord: which firing orders are heard, [order, share, recording]. An engine with n cylinders fires n/2 times a turn, so a twelve sings at order 6
// and a big old eight throbs at order 4 with an uneven beat (lope: [order, depth]). form: fixed resonances of the exhaust, [Hz, Q, dB].
// r8, v10, v12: real sports cars held at one pitch. A fourth entry says in which speeds of the engine it is heard: LO an engine pulling from
// low down, HI one screaming near the red line. grit: how much of the growl of two big V8s lies over it.
const LO=[1,1,.9,.5,.25],HI=[0,.35,.75,1,1];
export const VOICES={
 // flat six with one big turbo
 falkner:{ord:[[3,1,'engine'],[3,.6,'r8'],[1.5,.55,'low'],[3,.4,'v10',HI]],grit:.35,lope:[[.5,.1],[1.5,.1]],drive:2,asym:.3,form:[[260,1.1,6],[1050,1.7,8],[2500,1.3,4]],rasp:.55,lp:6600,hp:70,whis:.38,pop:.95},
 // straight six with two turbos: hoarse, then howling
 kaido:{ord:[[3,1,'engine'],[3,.7,'v10',HI],[1.5,.4,'low'],[6,.3,'engine']],grit:.3,lope:[[1.5,.07]],drive:1.9,asym:.22,form:[[300,1.1,5],[1250,1.9,10],[2900,1.3,5]],rasp:.45,lp:7600,hp:78,whis:.42,pop:.85},
 ravento:{ord:[[3,1,'v12'],[3,.9,'v10',HI],[6,.7,'engine'],[3,.3,'low']],grit:.12,lope:[[1.5,.05]],drive:1.7,asym:.1,form:[[540,1,3],[2000,1.4,9],[4400,1.3,8]],lp:10500,hp:95,whis:0,hum:.08,pop:1},
 castellan:{sub:.15,ord:[[3,1,'v12'],[3,.6,'engine'],[1.5,.5,'low'],[6,.4,'v10',HI]],grit:.15,lope:[[1.5,.05]],drive:1.5,asym:.14,form:[[320,1.1,5],[1300,1.5,7],[3000,1.2,4]],lp:7200,hp:75,whis:0,pop:.5},
 seraph:{sub:.3,ord:[[1.5,1,'engine'],[3,.8,'r8'],[1.5,.5,'v10',HI],[3,.4,'low']],grit:.3,lope:[[.5,.1]],drive:2,asym:.24,form:[[180,1,7],[620,1.4,6],[1700,1.6,5]],rasp:.4,lp:6800,hp:75,whis:.3,hum:.3,pop:.4},
 monarch:{sub:.4,ord:[[4,1,'r8',LO],[2,.9,'v10',HI],[4,.6,'engine'],[4,.4,'low']],grit:.6,lope:[[1,.16],[2,.12]],drive:2.8,asym:.24,form:[[210,1.1,7],[1100,2,9],[2700,1.2,3]],rasp:.55,lp:7800,hp:85,whis:.22,pop:1},
 brannock:{ord:[[4,.8,'r8'],[4,.4,'engine'],[2,.95,'low'],[2,.4,'v10',HI]],grit:.9,lope:[[.5,.22],[1.5,.2],[1,.1]],drive:2.4,asym:.35,form:[[190,1,6],[420,1.2,5],[1300,1.4,4]],rasp:0.7,lp:6800,hp:58,whis:0,pop:1},
 harrow:{ord:[[2,1,'engine'],[1,.4,'low'],[4,.4,'engine'],[2,.4,'v10',HI]],grit:.5,lope:[[.5,.12]],drive:2.2,asym:.3,form:[[320,1.1,5],[1200,1.5,8],[2900,1.3,4]],rasp:0.35,lp:7200,hp:80,whis:.12,pop:.9},
 rf180:{ord:[[2,.9,'engine'],[4,.4,'r8'],[2,.6,'v10',HI],[2,.45,'low']],grit:.25,lope:[[.5,.10],[1,.08]],drive:1.5,asym:.25,form:[[330,1.1,5],[950,1.6,6],[2300,1.4,3]],rasp:0.4,lp:6400,hp:75,whis:.34,pop:.35},
 strada:{so:2.5,ord:[[5,1,'r8',LO],[2.5,1.1,'v10',HI],[5,.35,'engine'],[2.5,.25,'low']],lope:[[.5,.05]],drive:1.7,asym:.15,form:[[420,1,3],[880,1.6,9],[2200,1,-5],[4200,1.6,4]],rasp:0.75,lp:9500,hp:90,whis:0,pop:.5},
 kestrel:{ord:[[3,.8,'v12'],[3,.95,'v10',HI],[6,.55,'engine'],[3,.35,'low']],lope:[[1.5,.05]],drive:1.35,asym:.08,form:[[600,.9,1],[2100,1.2,7],[4300,1.3,7]],lp:10000,hp:95,whis:0,pop:.8},
 solenne:{ord:[[3,.6,'engine'],[3,.9,'r8',LO],[1.5,.6,'v10',HI],[3,.4,'low']],grit:.3,lope:[[1.5,.10],[.5,.05]],drive:1.9,asym:.3,form:[[135,1,7],[520,1.4,6],[1050,1.2,-7],[2700,2,4]],rasp:0.55,lp:6800,hp:80,whis:.26,hum:.16,pop:.25},
 vortex:{sub:.4,ord:[[4,.9,'r8',LO],[2,1,'v10',HI],[4,.5,'engine'],[4,.3,'low']],grit:.45,lope:[[1,.2],[2,.16]],drive:2.7,asym:.2,form:[[230,1.1,7],[1450,2.4,11],[3000,1.1,-6]],rasp:0.4,lp:7500,hp:100,whis:.12,pop:.6},
 norden:{ord:[[2,.9,'engine'],[4,.5,'r8'],[2,.6,'v10',HI],[2,.4,'low']],grit:.45,lope:[[.5,.14],[1,.1]],drive:2.1,asym:.3,form:[[280,1.1,6],[1150,1.8,9],[2600,1.3,4]],lp:6000,hp:80,whis:.45,pop:1},
 // straight six, smooth and a little hoarse
 marlow:{ord:[[3,.8,'engine'],[3,.7,'r8'],[1.5,.4,'low'],[3,.3,'v10',HI]],grit:.2,lope:[[.5,.09],[1,.06]],drive:1.6,asym:.28,form:[[240,1.1,6],[780,1.5,7],[1900,1.4,2]],rasp:0.5,lp:6200,hp:65,whis:0,pop:.55},
 corvane:{ord:[[3,1,'v12'],[3,.6,'v10',HI],[6,.6,'engine'],[3,.3,'low']],grit:.2,lope:[[1.5,.07]],drive:1.8,asym:.12,form:[[480,1,4],[1700,1.4,8],[3600,1.3,6]],lp:9000,hp:90,whis:0,pop:.9},
 halden:{ord:[[3,1,'v10'],[3,.5,'engine'],[6,.4,'engine']],lope:[[1.5,.04]],drive:1.9,asym:.1,form:[[700,1,3],[1900,1.3,9],[4000,1.2,6]],lp:9500,hp:130,whis:.3,pop:.7},
 // electric: no firing beats, only a clean, thin motor note that climbs with speed
 arden:{ord:[[1.5,1,'engine'],[3,.7,'engine']],lope:[],drive:.7,asym:.02,form:[[900,2.4,10],[1800,3,8],[260,1,-12]],lp:5200,hp:240,whis:.12,hum:.42,pop:0},
 ironvale:{ord:[[2,1.25,'low'],[4,.8,'r8'],[4,.35,'engine'],[2,.35,'v10',HI]],grit:1,lope:[[.5,.26],[1.5,.24],[1,.12]],drive:2.2,asym:.4,form:[[150,1,6],[300,1.2,5],[720,1.3,3]],rasp:0.7,lp:6200,hp:55,whis:0,pop:1}};
// speeds of the engine each loop is made for, as a share of the red line
export const BANDS=[.13,.25,.42,.66,.96];
const REC={engine:[88,2],low:[70.3,2],idle:[43,2],r8:[172,5],v10:[290,2.5],v12:[140,3]};
// one loop of one car at one engine speed
like(VOICES);
export function engine(R,id,b,red,ch=0){const V=VOICES[id],rpm=red*BANDS[b],cyc=120/rpm,n=Math.round(Math.max(1,Math.round(1.5/cyc))*cyc*SR),N=n+FD,o=new Float32Array(N),rev=rpm/60;
 V.ord.forEach(([k,g,s,w],i)=>{if(b===0&&s==='low')s='idle';g*=w?w[b]:1;if(!g||!R[s])return;const f=REC[s][0],r=rev*k/f;const x=read(R[s],r,.31+i*.77+ch*1.13,N);add(o,gain(x,g/rms(x)))});
 // the rough edge of gas and metal that does not change pitch with the engine
 {const x=biquad(read(R.engine,1.25,1.7+ch,N),'hp',1400,.7);add(o,gain(x,(.10+b*.035)/rms(x)))}
 if(V.grit&&R.v8){const x=biquad(read(R.v8,.72+.55*BANDS[b],.2+ch*.9,N),'hp',260,.6);add(o,x,V.grit*(.62-.25*BANDS[b])/rms(x))}
 for(const[k,d]of V.lope){const w=TAU*k*rev/SR,p=k*2.1+ch*.7,D=d*(1.25-BANDS[b]*.75);for(let i=0;i<N;i++)o[i]*=1+D*Math.sin(w*i+p)}
 gain(o,.6);soft(o,V.drive*(.8+BANDS[b]*.45),V.asym);biquad(o,'hp',V.hp,.7);for(const[f,q,d]of V.form)biquad(o,'pk',f,q,d);
 // exhaust rasp: the edge that small laptop speakers can play, stronger towards the red line
 if(V.rasp){const z=biquad(o.slice(),'hp',480,.7);gain(z,1.7/rms(z));soft(z,1,.35);biquad(z,'hp',1500,.7);add(o,z,V.rasp*(.16+.34*BANDS[b])*rms(o)/rms(z))}
 biquad(o,'lp',V.lp*(.62+.38*BANDS[b]),.6);
 return peak(level(seam(o,n),.085+.045*BANDS[b]),.92)}
// ---- other car sounds, all from the recordings ----
const env=(a,at,d,p=1)=>{const A=at*SR;for(let i=0;i<a.length;i++){const t=(i-A)/SR;a[i]*=i<A?i/A:Math.exp(-t/d)**p}const F=Math.min(400,a.length>>2);for(let i=0;i<F;i++)a[a.length-1-i]*=i/F;return a};
const S=s=>Math.round(s*SR);
export const CARFX={
 // police siren: one slow wail up and down, rounded off so it stays in the background. A whole number of waves, so the loop has no seam
 siren:R=>{const n=S(2.4),o=new Float32Array(n);let p=0;const W=[];for(let i=0;i<n;i++){const f=880-300*Math.cos(TAU*i/n);p+=f/SR;W.push(p)}const k=Math.round(p)/p;for(let i=0;i<n;i++){const x=TAU*W[i]*k;o[i]=Math.sin(x)+.34*Math.sin(2*x)+.2*Math.sin(3*x)}return level(o,.1)},
 // a pot of paint hits the floor: a wet slap, then drops
 splat:R=>{const n=S(.55),o=new Float32Array(n),r=rnd(23),a=biquad(env(read(R.bump,1.1,0,n,false),.001,.05),'lp',1100,.8);add(o,a,.13/rms(a));const w=env(read(R.skid,1.5,.5,n),.004,.05);biquad(biquad(w,'bp',900,1.2),'lp',2600,.7);add(o,w,.07/rms(w),S(.006));for(let k=0;k<9;k++){const m=S(.05),f=380+r()*900,d=new Float32Array(m);let p=0;for(let i=0;i<m;i++){const t=i/m;p+=f*(1+1.1*t)/SR;d[i]=Math.sin(TAU*p)*Math.sin(Math.PI*t)**2}add(o,d,.09+.1*r(),S(.05+k*.035+r()*.03))}return peak(level(o,.1),.8)},
 // a tile breaks off and drops: a crack, then a low knock
 tile:R=>{const n=S(.6),o=new Float32Array(n),c=biquad(env(read(R.crash,1.5,.03,n,false),.001,.035),'hp',700,.7);add(o,c,.05/rms(c));const a=biquad(env(read(R.bump,.62,0,n,false),.002,.12),'lp',620,.8);add(o,a,.13/rms(a),S(.03));return peak(level(o,.1),.8)},
 // boost whistle: wind, sped up and squeezed through a narrow opening
 whis:R=>{const n=S(2),N=n+FD,o=biquad(biquad(read(R.wind,9,1,N),'bp',2300,7),'bp',2500,5);add(o,biquad(read(R.wind,7,4,N),'hp',1500,.7),.35);return level(seam(o,n),.1)},
 // electric motor: one thin partial of the engine recording
 hum:R=>{const n=S(2),N=n+FD,o=biquad(biquad(read(R.engine,1.6,.4,N),'bp',838,24),'bp',838,18);add(o,biquad(biquad(read(R.engine,1.6,2,N),'bp',1604,30),'bp',1604,20),.5);return level(seam(o,n),.09)},
 // blow-off valve: the flutter and rush of a real turbo, with some air under it
 dump:R=>{const n=S(R.turbo?1.1:.55),o=biquad(read(R.wind,8,2,n),'hp',700,.7);biquad(o,'pk',2600,1,8);for(let i=0;i<n;i++)o[i]*=1+.5*Math.sin(TAU*24*i/SR);if(R.turbo){env(o,.012,.13);const t=biquad(read(R.turbo,1,0,n,false),'hp',1300,.8);biquad(t,'pk',4200,1,5);add(gain(o,.45/(rms(o)*3)),t,.62/rms(t)*.5);const F=S(.25);for(let i=0;i<F;i++)o[n-1-i]*=i/F;return peak(level(o,.045),.85)}return peak(level(env(o,.012,.13),.05),.8)},
 // nitro: a wide rush of gas with a hard, bright engine under it
 rush:R=>{const n=S(2.4),N=n+FD,o=biquad(read(R.wind,8,1,N),'hp',420,.7);gain(o,1/rms(o));const h=biquad(read(R.wind,13,5,N),'bp',3400,.8);add(o,h,.55/rms(h));const e=biquad(soft(gain(read(R.engine,3.1,1,N),30),2.2,.2),'bp',620,.8);add(o,e,.5/rms(e));return level(seam(gain(o,.2),n),.13)},
 ignite:R=>{const n=S(1.1),o=new Float32Array(n),a=env(read(R.bump,.62,0,n,false),.002,.2);add(o,a,.8/ (rms(a)*9));const w=biquad(read(R.wind,9,3,n),'hp',500,.7);gain(w,1/rms(w));for(let i=0;i<n;i++){const t=i/SR;w[i]*=t<.09?(t/.09)**2:Math.exp(-(t-.09)/.28)}add(o,w,.17);return peak(env(o,.001,2),.85)},
 // something close goes by: the wind recording swells and falls, dark to bright to dark
 whsh:R=>{const n=S(.75),o=new Float32Array(n);for(const[sp,f,q,w]of[[3.2,320,.8,1],[7,1300,.7,.8],[11,3400,.8,.35]]){const x=biquad(read(R.wind,sp,1+sp*.3,n),'bp',f,q),g=1/rms(x);for(let i=0;i<n;i++){const t=(i/n-.42)/(f>1000?.13:.2);o[i]+=x[i]*g*w*Math.exp(-t*t)}}return peak(level(o,.10),.9)},
 // a hard backfire: one sharp bang with a short tail, like a shot
 crack0:R=>crack(R,1.05,3,0),crack1:R=>crack(R,.82,8,.4),
 // gear lever and gears, a dry knock with a little metal in it
 shift:R=>{const n=S(.2),o=biquad(env(read(R.bump,1.7,0,n,false),.001,.035),'hp',170,.7);const m=biquad(env(read(R.crash,1.9,.02,n,false),.001,.03),'hp',1300,.8);gain(o,.5/rms(o)*.12);add(o,m,.05/rms(m));return peak(o,.7)},
 // unburnt fuel popping in the exhaust when the gas is released
 pop0:R=>pops(R,1,[0,.09,.15,.27,.41],.8),pop1:R=>pops(R,2,[0,.06,.18,.24,.33,.5],1.4),pop2:R=>pops(R,3,[0,.12,.19]),
 // landings: body weight, tyres taking the load, loose metal
 land:R=>{const n=S(.9),o=new Float32Array(n);const a=biquad(env(read(R.bump,.7,0,n,false),.001,.16),'lp',900,.7);add(o,a,.13/rms(a));const s=biquad(env(read(R.skid,.8,.3,n),.012,.07),'lp',2600,.7);add(o,s,.045/rms(s),S(.02));const m=biquad(env(read(R.crash,1.3,0,n,false),.002,.09),'hp',900,.7);add(o,m,.022/rms(m),S(.035));return peak(o,.92)},
 // metal dragged along a barrier: hundreds of tiny pieces of the crash recording over a low tyre groan
 scrape:R=>{const n=S(2.2),N=n+FD,o=new Float32Array(N),r=rnd(5),G=S(.075);for(let k=0;k<330;k++){const g=read(R.crash,.8+r()*1.5,r()*.12,G,false);for(let i=0;i<G;i++)g[i]*=Math.sin(Math.PI*i/G)**2;const l=rms(g);add(o,g,(.4+r()*.6)/Math.max(l,1e-4)*.1,r()*(N-G)|0)}biquad(o,'hp',620,.8);biquad(o,'pk',2100,1.4,6);biquad(o,'pk',3900,2,4);gain(o,1/rms(o));const s=biquad(read(R.skid,.42,.1,N),'lp',900,.7);add(o,s,.45/rms(s));return peak(level(seam(gain(o,.16),n),.12),.9)},
 // ribbed kerb under the tyres
 kerb:R=>{const n=S(1.5),o=new Float32Array(n),G=S(.05);for(let k=0;k<36;k++){const g=read(R.bump,1.15+.1*Math.sin(k*2.4),0,G,false);for(let i=0;i<G;i++)g[i]*=1-i/G;for(let i=0,p=Math.round(k*n/36);i<G;i++)o[(p+i)%n]+=g[i]*(.8+.2*Math.sin(k*1.7))}biquad(o,'lp',1500,.7);return peak(level(o,.1),.9)}};
function crack(R,sp,seed,at){const n=S(.42),o=new Float32Array(n),r=rnd(seed);for(const[t,g]of[[0,1],[.055+r()*.02,.5],[.12+r()*.03,.28]]){const a=env(read(R.bump,sp*(1+r()*.2),0,S(.2),false),.0005,.045);add(o,a,g*.3/rms(a),S(t));const c=biquad(env(read(R.crash,1.6*sp,.01,S(.1),false),.0005,.018),'hp',1500,.7);add(o,c,g*.16/rms(c),S(t))}if(R.pops){const x=biquad(cut(R.pops,at,.4),'hp',170,.7);gain(o,.55);add(o,x,.9/peakOf(x)*peakOf(o)*1.5)}soft(o,2.6,.15);biquad(o,'pk',240,1,5);biquad(o,'lp',7500,.7);return peak(level(env(o,.0005,.16),.09),.95)}
const peakOf=a=>{let m=1e-9;for(const v of a)m=Math.max(m,Math.abs(v));return m};
// one piece of a recording, from second a, d seconds long
const cut=(rec,a,d)=>read({a:rec.a.subarray(a*rec.rate|0,(a+d)*rec.rate|0),rate:rec.rate},1,0,S(d),false);
function pops(R,seed,T,at){const n=S(.75),o=new Float32Array(n),r=rnd(seed*77);for(const t of T){const g=env(read(R.bump,1.5+r()*1.3,0,S(.09),false),.0006,.012+r()*.014);const l=rms(g);add(o,g,(.35+.65*r())*.16/l,S(t+r()*.02))}if(R.pops&&at!==undefined){const x=biquad(cut(R.pops,at,at>1?.5:.6),'hp',220,.7);gain(o,.4);add(o,x,.8/peakOf(x))}soft(o,2.2,.2);biquad(o,'hp',130,.7);biquad(o,'pk',520,1,5);biquad(o,'lp',R.pops?6500:3800,.7);return peak(level(o,.05),.85)}

// ---- menu and result sounds (synthesised) ----
const hz=m=>440*2**((m-69)/12);
// a soft mallet: round, no edge, short
function bell(o,m,t,v=.2,d=.35,br=1){const f=hz(m),a=S(t),n=Math.min(o.length-a,S(d*7));for(let i=0;i<n;i++){const x=i/SR,at=Math.min(1,x/.004),e=Math.exp(-x/d);o[a+i]+=v*at*(Math.sin(TAU*f*x)*e+.32*br*Math.sin(TAU*2*f*x)*Math.exp(-x/(d*.45))+.10*br*Math.sin(TAU*4.01*f*x)*Math.exp(-x/(d*.16)))}}
// a warm chord that swells and falls
function swell(o,ms,t,len,v,cut=1700){const n=S(len),a=S(t),b=new Float32Array(n);ms.forEach((m,k)=>{for(const d of[-.09,.08]){const dp=hz(m+d)/SR;let p=(k*.37+d+1)%1;for(let i=0;i<n;i++){b[i]+=saw(p,dp);p+=dp;if(p>=1)p--}}});biquad(biquad(b,'lp',cut,.6),'lp',cut*1.4,.6);for(let i=0;i<n;i++){const u=i/n;b[i]*=Math.min(1,u*9)*(1-u)**1.6}add(o,b,v/ms.length,a)}
export const saw=(p,d)=>{let v=2*p-1;if(p<d){const t=p/d;v-=t+t-t*t-1}else if(p>1-d){const t=(p-1)/d;v-=t*t+t+t+1}return v};
const thump=(o,t,v,f=64,d=.12)=>{const a=S(t),n=Math.min(o.length-a,S(d*6));let p=0;for(let i=0;i<n;i++){const x=i/SR;p+=TAU*(f+f*1.6*Math.exp(-x/.02))/SR;o[a+i]+=v*Math.min(1,x/.002)*Math.exp(-x/d)*Math.sin(p)}};
const out=(o,p=.7)=>{const F=600;for(let i=0;i<F;i++)o[o.length-1-i]*=i/F;return peak(o,p)};
// a small room, so the longer sounds do not stop dead
export function room(o,mix=.2,size=1,fb=.76){const n=o.length,w=new Float32Array(n);for(const d of[1116,1277,1422,1617]){const D=Math.round(d*size*SR/44100),b=new Float32Array(D);let l=0;for(let i=0,k=0;i<n;i++){const y=b[k];l+=(y-l)*.55+1e-18;b[k]=o[i]+l*fb;w[i]+=y*.25;if(++k===D)k=0}}for(const d of[556,341]){const D=Math.round(d*SR/44100),b=new Float32Array(D);for(let i=0,k=0;i<n;i++){const y=b[k],x=w[i];b[k]=x+y*.5;w[i]=y-x*.5;if(++k===D)k=0}}for(let i=0;i<n;i++)o[i]+=w[i]*mix;return o}
const make=(s,f,wet=.25,p=.7)=>{const o=new Float32Array(S(s));f(o);return out(wet?room(o,wet):o,p)};
export const UI={
 move:()=>make(.09,o=>bell(o,74,0,.07,.014,.4),0),
 pick:()=>make(.3,o=>{bell(o,69,0,.13,.035,.5);bell(o,76,.045,.12,.05,.5)},.12),
 back:()=>make(.3,o=>{bell(o,72,0,.11,.035,.4);bell(o,65,.05,.12,.05,.4)},.12),
 deny:()=>make(.25,o=>bell(o,53,0,.16,.05,.3),0),
 count:()=>make(.6,o=>{thump(o,0,.28,82,.07);bell(o,62,0,.30,.13,.8);bell(o,74,0,.16,.10,.5)},.2),
 go:()=>make(1.5,o=>{thump(o,0,.36,78,.12);for(const[m,v]of[[62,.24],[69,.21],[74,.21],[81,.12]])bell(o,m,0,v,.26,.8);swell(o,[50,57,62,69],0,1.1,.35,2300)},.25),
 tick:()=>make(.2,o=>{thump(o,0,.25,90,.03);bell(o,69,0,.12,.04,.4)},.1),
 gate:()=>make(.6,o=>{bell(o,69,0,.12,.09,.6);bell(o,74,.06,.12,.12,.6)},.2),
 lap:()=>make(1.1,o=>{bell(o,65,0,.14,.14,.6);bell(o,69,.1,.14,.14,.6);bell(o,76,.2,.14,.22,.6)},.25),
 last:()=>make(1.8,o=>{thump(o,0,.26,78,.12);[62,65,69,74].forEach((m,i)=>bell(o,m,i*.085,.16,.2,.8));swell(o,[50,57,62,65],0,1.6,.4,2000)},.25),
 finish:()=>make(2.2,o=>{thump(o,0,.28,74,.15);swell(o,[46,53,57,62],0,2,.6,2100);bell(o,69,0,.13,.3);bell(o,74,.13,.13,.34)},.3),
 m1:()=>make(1.7,o=>{[60,65,69].forEach((m,i)=>bell(o,m,i*.11,.17,.24,.7));swell(o,[53,57,60],.15,1.4,.3)},.28),
 m2:()=>make(2.1,o=>{[62,65,69,74].forEach((m,i)=>bell(o,m,i*.1,.17,.28,.8));swell(o,[50,57,62,65],.2,1.7,.38,2000)},.3),
 m3:()=>make(3.1,o=>{thump(o,.4,.28,74,.15);[60,65,69,72,77].forEach((m,i)=>bell(o,m,i*.1,.16,.32,.9));for(const m of[81,84])bell(o,m,.55,.07,.5,.6);swell(o,[41,53,57,60,64],.36,2.6,.62,2500)},.32),
 win:()=>make(4,o=>{thump(o,0,.28,74,.15);swell(o,[46,53,58,62],0,.95,.5,2200);thump(o,.62,.25,80,.14);swell(o,[48,55,60,64],.62,.95,.5,2400);thump(o,1.24,.32,70,.18);swell(o,[41,53,57,60,65],1.24,2.6,.7,2800);[65,69,72,77,81].forEach((m,i)=>bell(o,m,1.24+i*.085,.13,.4,.9));bell(o,74,0,.11,.25);bell(o,76,.62,.11,.25)},.32),
 level:()=>make(2.4,o=>{[57,62,64,69,74,76].forEach((m,i)=>bell(o,m,i*.07,.14,.26,.8));swell(o,[50,57,62,64],.3,1.9,.42,2600)},.32)};
