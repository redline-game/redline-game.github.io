// The music, written for this game: notes and instruments as code, rendered once to short loops that audio.js lays end to end.
// D minor. The race plays at 148 beats a minute, the menu is the same harmony, slow and calm at 84.
import {SR,biquad,saw,rnd,rms} from './dsp.js';
const TAU=Math.PI*2,hz=m=>440*2**((m-69)/12);
export const BPM={race:148,menu:84};
export const barLen=k=>Math.round(240/BPM[k]*SR);   // samples in one bar of four beats
// chords: [bass note, four notes above it]. One entry is one bar.
const Dm=[38,[53,57,60,64]],Bb=[34,[50,53,57,62]],F=[41,[52,55,57,60]],C=[36,[52,55,60,62]],Ce=[40,[52,55,60,62]],Bb9=[34,[53,57,60,62]],C6=[36,[52,55,57,62]],Am=[33,[52,55,60,64]],Ds=[38,[50,57,62,64]],As=[33,[50,55,57,64]],Gm=[31,[53,57,58,62]];
const PROG={A:[Dm,Dm,Bb,Bb,F,F,C,Ce],B:[Bb9,C6,Am,Dm,Bb9,C6,Ds,As],M:[Dm,Bb,F,C,Dm,Bb,Gm,As]};
// tunes: [bar, beat, note, length in beats]
const TUNE={A:[[1,2,69,1.5],[1,3.5,72,.5],[2,0,69,3],[3,2,65,1],[3,3,67,1],[4,0,69,3.5],[5,2,72,1],[5,3,69,1],[6,0,67,3],[7,2,64,1],[7,3,67,.9]],
 B:[[0,0,69,1.5],[0,1.5,72,.5],[0,2,74,2],[1,0,76,1],[1,1,74,.5],[1,1.5,72,2],[1,3.5,69,.5],[2,0,72,1.5],[2,1.5,76,.5],[2,2,76,1],[2,3,74,1],[3,0,69,3.4],[4,0,69,1.5],[4,1.5,72,.5],[4,2,74,1],[4,3,77,1],[5,0,76,1.5],[5,1.5,74,.5],[5,2,72,1],[5,3,76,1],[6,0,74,3],[6,3.5,72,.5],[7,0,76,2],[7,2,74,1.8]],
 K:[[0,0,69,1],[0,1,72,1],[0,2.5,76,1.5],[1,.5,74,1],[1,2,69,2],[2,0,67,1],[2,1,69,1],[2,2.5,72,1.5],[3,.5,67,1],[3,2,64,2],[4,0,69,1],[4,1,72,1],[4,2.5,77,1.5],[5,.5,76,1],[5,2,74,2],[6,0,70,1],[6,1.5,69,1],[6,3,65,1],[7,0,64,1.5],[7,2,62,2]],
 L:[[0,1,64,1],[0,3,60,1],[1,1,62,2],[2,1,60,1],[2,3,57,1],[3,1,62,2.5],[4,1,64,1],[4,2.5,65,1.5],[5,1,69,2.5],[6,1,70,1],[6,2.5,69,1.5],[7,1,64,2.5]]};
const stereo=n=>[new Float32Array(n),new Float32Array(n)];
// every note's tail runs over the end of the loop into its beginning, so a loop has no seam
const put=(o,i,v)=>{const n=o.length;o[i>=n?i%n:i]+=v};
// ducking: everything soft makes room for the kick drum on each beat
const duck=(o,beat,d)=>{for(let i=0;i<o.length;i++){const x=(i%beat)/beat;o[i]*=1-d*Math.exp(-x*5.5)*Math.min(1,.2+x*40)}return o};
// run an effect twice round the loop and keep the second time, so its tail is already there at the start
const wrap=(a,f)=>{const n=a.length,b=new Float32Array(n*2);b.set(a);b.set(a,n);f(b);a.set(b.subarray(n));return a};
const hall=(o,mix,seed)=>wrap(o,b=>{const n=b.length,w=new Float32Array(n);for(const d of[1557,1617,1491,1422]){const D=Math.round((d+seed*23)*1.35*SR/44100),q=new Float32Array(D);let l=0;for(let i=0,k=0;i<n;i++){const y=q[k];l+=(y-l)*.42+1e-18;q[k]=b[i]+l*.82;w[i]+=y*.25;if(++k===D)k=0}}for(const d of[556,441]){const D=Math.round((d+seed*7)*SR/44100),q=new Float32Array(D);for(let i=0,k=0;i<n;i++){const y=q[k],x=w[i];q[k]=x+y*.5;w[i]=y-x*.5;if(++k===D)k=0}}for(let i=0;i<n;i++)b[i]+=w[i]*mix});
// echo that swaps sides, three sixteenths apart
const echo=([L,R],step,fb,mix)=>{const n=L.length,A=new Float32Array(step),B=new Float32Array(step);let la=0,lb=0,k=0;const x=[L.slice(),R.slice()];for(let i=0;i<n*2;i++){const j=i%n,a=A[k],b=B[k];la+=(a-la)*.5+1e-18;lb+=(b-lb)*.5+1e-18;A[k]=(x[0][j]+x[1][j])*.5+lb*fb;B[k]=la*fb*1.05;if(i>=n){L[j]=x[0][j]+a*mix;R[j]=x[1][j]+b*mix}if(++k===step)k=0}};
// a chord of detuned saws behind two gentle filters
function pad(P,bar,cut,open=.35){const n=bar*P.length,O=stereo(n),N=bar+(bar*.35|0),b=new Float32Array(N);P.forEach(([,ms],i)=>{if(i&&P[i-1]===P[i])return;let len=1;while(P[i+len]===P[i])len++;const M=len*bar+(bar*.3|0);for(let c=0;c<2;c++){const v=M===b.length?b.fill(0):new Float32Array(M);ms.forEach((m,q)=>{for(const d of c?[-.11,.02,.13]:[-.14,-.03,.10]){const dp=hz(m+d)/SR;let p=((q*.31+d*3+c*.4)%1+1)%1;const g=q===0?1.1:.85;for(let k=0;k<M;k++){v[k]+=g*saw(p,dp);p+=dp;if(p>=1)p--}}});
  let l1=0,l2=0;const at=bar*.16,rl=bar*.3;for(let k=0;k<M;k++){const f=cut*(1+open*Math.sin(TAU*(k+i*bar)/(bar*4)-1.2)),a=1-Math.exp(-TAU*f/SR);l1+=(v[k]-l1)*a;l2+=(l1-l2)*a;const e=Math.min(1,k/at)*(k>M-rl?(M-k)/rl:1);put(O[c],i*bar+k,l2*e*e*(3-2*e))}}});for(const o of O)wrap(o,x=>biquad(x,'hp',170,.6));return O}
// plucked string-like note: a filter that opens and closes at once
function pluck(O,at,m,len,v,cut,pan){const n=Math.min(SR*1.2,len*3)|0,dp=hz(m)/SR,dq=hz(m+.07)/SR;let p=.2,q=.6,l1=0,l2=0;const gl=v*Math.cos((pan+1)*Math.PI/4),gr=v*Math.sin((pan+1)*Math.PI/4);for(let k=0;k<n;k++){const x=k/SR,a=1-Math.exp(-TAU*(260+cut*Math.exp(-x/.075))/SR),s=saw(p,dp)*.6+saw(q,dq)*.5;p+=dp;if(p>=1)p--;q+=dq;if(q>=1)q--;l1+=(s-l1)*a;l2+=(l1-l2)*a;const e=Math.min(1,x/.003)*Math.exp(-x/(len/SR*.9))*(1-k/n);put(O[0],at+k,l2*e*gl);put(O[1],at+k,l2*e*gr)}}
// soft lead voice: slides a little into each note and starts to waver when held
function lead(o,T,bar,oct=0,cut=1900){const beat=bar/4;let last=0;for(const[b,t,m,d]of T){const at=Math.round((b*4+t)*beat),n=Math.round(d*beat+SR*.16),f1=hz(m+oct),f0=last||f1;last=f1;let p=0,q=.3,l1=0,l2=0;for(let k=0;k<n;k++){const x=k/SR,f=(f1+(f0-f1)*Math.exp(-x/.028))*(1+.0045*Math.sin(TAU*5.1*x)*Math.min(1,Math.max(0,x-.22)*4)),dp=f/SR,a=1-Math.exp(-TAU*cut*(.6+.6*Math.exp(-x/.25))/SR);const s=saw(p,dp)*.45+Math.sin(TAU*p)*.55+saw(q,dp*1.004)*.35;p+=dp;if(p>=1)p--;q+=dp*1.004;if(q>=1)q--;l1+=(s-l1)*a;l2+=(l1-l2)*a;const r=n-k,e=Math.min(1,x/.018)*(r<SR*.16?r/(SR*.16):1);put(o,at+k,l2*e*(.82+.18*Math.exp(-x/.3)))}}}
// electric piano: a sine whose edge fades first
function keys(O,at,m,v,pan){const f=hz(m),n=SR*2|0,gl=v*(1-pan*.4),gr=v*(1+pan*.4);for(let k=0;k<n;k++){const x=k/SR,s=Math.sin(TAU*f*x+1.1*Math.exp(-x/.35)*Math.sin(TAU*f*x*2))+.12*Math.exp(-x/.09)*Math.sin(TAU*f*7*x),e=Math.min(1,x/.005)*Math.exp(-x/.75)*(1-k/n),w=1+.12*Math.sin(TAU*4.2*x);put(O[0],at+k,s*e*gl*w);put(O[1],at+k,s*e*gr*(2-w))}}
function bass(o,P,bar,pat){const st=bar/16;P.forEach(([r],i)=>{for(const[s,l,up,v]of pat){const at=Math.round(i*bar+s*st),n=Math.round(l*st),R=SR*.02,f=hz((r<34?r+12:r)+(up||0)),dp=f/SR;let p=0,l1=0,l2=0,l3=0;for(let k=0;k<n+R;k++){const x=k/SR,a=1-Math.exp(-TAU*(190+780*v*Math.exp(-x/.085))/SR),sq=p<.5?1:-1,s0=saw(p,dp)*.7+sq*.16;l1+=(s0-l1)*a;l2+=(l1-l2)*a;l3+=(l2-l3)*.6;const e=Math.min(1,x/.004)*(k>n?1-(k-n)/R:1);put(o,at+k,(l3*1.15+.42*Math.sin(TAU*p))*e*v);p+=dp;if(p>=1)p--}}});for(let i=0;i<o.length;i++)o[i]=Math.tanh(o[i]*1.5)*.7}
// the bass of the race: two saws that rub against each other, pushed hard, with a clean deep note below
function growl(o,P,bar,pat){const st=bar/16,g=new Float32Array(o.length),u=new Float32Array(o.length);P.forEach(([r],i)=>{for(const[s,l,up,v]of pat){const at=Math.round(i*bar+s*st),n=Math.round(l*st),R=SR*.015,f=hz((r<34?r+12:r)+(up||0)),d1=f*1.006/SR,d2=f*.994/SR,d3=f/SR;let p=.1,q=.6,z=0;for(let k=0;k<n+R;k++){const x=k/SR,e=Math.min(1,x/.004)*(k>n?1-(k-n)/R:1);put(g,at+k,(saw(p,d1)+saw(q,d2))*.5*e*v*(.55+.45*Math.exp(-x/.12)));put(u,at+k,Math.sin(TAU*z)*e*v);p=(p+d1)%1;q=(q+d2)%1;z=(z+d3)%1}}});for(let i=0;i<g.length;i++)g[i]=Math.tanh(g[i]*4);wrap(g,x=>{biquad(x,'lp',1700,.8);biquad(x,'pk',620,1.2,5);biquad(x,'hp',130,.7)});for(let i=0;i<o.length;i++)o[i]+=g[i]*.5+u[i]*.85}
// drums
const kick=(o,at,v)=>{let p=0;const n=SR*.34|0;for(let k=0;k<n;k++){const x=k/SR;p+=TAU*(47+92*Math.exp(-x/.028)+130*Math.exp(-x/.006))/SR;put(o,at+k,v*Math.tanh(1.5*Math.sin(p))*Math.exp(-x/.115)*Math.min(1,x/.0012)*(1-k/n))}};
const clap=(o,at,v,r)=>{const n=SR*.3|0,b=new Float32Array(n);for(let k=0;k<n;k++){const x=k/SR,e=(x<.024?Math.exp(-(x%.008)/.005)*.7:Math.exp(-(x-.024)/.07));b[k]=(r()*2-1)*e}biquad(b,'bp',1500,.75);biquad(b,'lp',5200,.7);let p=0;for(let k=0;k<n;k++){const x=k/SR;p+=TAU*(176+50*Math.exp(-x/.02))/SR;put(o,at+k,v*(b[k]*1.5+.30*Math.sin(p)*Math.exp(-x/.055))*(1-k/n))}};
const hat=(o,at,v,d,r)=>{const n=SR*Math.min(.3,d*6)|0,b=new Float32Array(n);for(let k=0;k<n;k++)b[k]=(r()*2-1)*Math.exp(-k/SR/d);biquad(b,'hp',6200,.8);biquad(b,'lp',11500,.6);for(let k=0;k<n;k++)put(o,at+k,v*b[k]*(1-k/n)*Math.min(1,k/24))};
const snare=(o,at,v,r)=>{const n=SR*.26|0,b=new Float32Array(n);let p=0;for(let k=0;k<n;k++){const x=k/SR;b[k]=(r()*2-1)*(Math.exp(-x/.055)+.5*Math.exp(-x/.012))}biquad(b,'hp',900,.7);biquad(b,'pk',3200,.8,5);for(let k=0;k<n;k++){const x=k/SR;p+=TAU*(185+120*Math.exp(-x/.012))/SR;put(o,at+k,v*Math.tanh(1.8*(b[k]*.6+.75*Math.sin(p)*Math.exp(-x/.075)))*(1-k/n))}};
const tom=(o,at,f,v)=>{let p=0;const n=SR*.3|0;for(let k=0;k<n;k++){const x=k/SR;p+=TAU*f*(1+.5*Math.exp(-x/.03))/SR;put(o,at+k,v*Math.sin(p)*Math.exp(-x/.09)*Math.min(1,x/.002)*(1-k/n))}};
function drums(kind,bar){const bars=4,o=new Float32Array(bar*bars),st=bar/16,r=rnd(kind.length*31+kind.charCodeAt(0));for(let b=0;b<bars;b++){const a=s=>Math.round(b*bar+s*st),fill=b===3;
 if(kind==='light'){for(let s=0;s<16;s++)hat(o,a(s),s%4===2?.15:.07+.03*r(),s%4===2?.045:.018,r);kick(o,a(0),.38);if(b%2)kick(o,a(10),.24);continue}
 if(kind==='menu'){kick(o,a(0),.42);if(b%2)kick(o,a(7),.22);clap(o,a(8),.13,r);for(let s=0;s<16;s+=2)hat(o,a(s+(s%4?.24:0)),.05+.03*(s%4===2),.02,r);continue}
 for(const s of kind==='full'?[0,3,6,10]:b%2?[0,6,10]:[0,6,11])if(!(fill&&s===10))kick(o,a(s),s?.74:.92);snare(o,a(4),.78,r);snare(o,a(12),.82,r);if(b%2)snare(o,a(9),.16,r);if(kind==='full')snare(o,a(7),.13,r);if(fill)clap(o,a(15),.15,r);
 for(let s=0;s<16;s++){const off=s%4===2;hat(o,a(s+(s%2?.10:0)),off?.21:(.06+.05*r()),off?.05:.017,r)}
 if(kind==='full'){for(let s=0;s<16;s+=2)hat(o,a(s),.075,.10,r);for(const[s,f]of[[3,196],[6,147],[11,196]])tom(o,a(s),f,.12);if(fill)for(const[s,f]of[[12,220],[13,185],[14,147]])tom(o,a(s),f,.26)}}
 return o}
const ARP={A:[0,2,1,3,2,4,1,3,0,2,4,3,1,2,3,4],B:[0,3,2,4,1,3,2,5,0,3,4,2,5,3,4,2]};
function arp(P,bar,pat,oct,cut,lift){const n=bar*P.length,O=stereo(n),st=bar/16;P.forEach(([,ms],i)=>{for(let s=0;s<16;s++){if(!lift&&(s===5||s===13||s===10))continue;const d=pat[(s+i*3)%16],m=ms[d%4]+12*(d>>2)+oct,ac=s%4===0?1:s%4===2?.78:.56,build=.8+.2*Math.sin(TAU*(i*16+s)/(P.length*16)-1.3);pluck(O,Math.round(i*bar+s*st),m,st*(s%4===0?1.7:1.1),ac*build*.5,cut*build*(.7+.5*ac),(s%3-1)*.45)}});echo(O,Math.round(st*3),.42,.38);return O}
const lvl=(C,t)=>{let s=0;for(const c of C)s+=rms(c)**2;const g=t/Math.sqrt(s/C.length);for(const c of C)for(let i=0;i<c.length;i++)c[i]*=g;return C};
// the loops: name -> channels, one after another so none of them takes long
const b=barLen('race'),m=barLen('menu'),E=[[0,1.6,0,1],[2,1.3,0,.62],[3,.9,12,.5],[4,1.4,0,.8],[6,1.4,0,.72],[8,1.6,0,.95],[10,1.3,0,.62],[11,.9,12,.5],[12,1.4,0,.8],[14,1.7,0,.78]],E2=[[0,1.7,0,1],[2,1.5,0,.7],[4,1.5,0,.85],[6,.9,12,.6],[7,.9,0,.6],[8,1.7,0,.95],[10,1.5,0,.7],[12,1.5,0,.85],[14,1.5,12,.62]];
const mono=(n,f)=>{const o=new Float32Array(n);f(o);return o};
export const STEMS={
 'menu.pad':()=>{const O=pad(PROG.M,m,620,.3);O.forEach((o,i)=>hall(o,.55,i));return lvl(O,.062)},
 'menu.keys1':()=>{const O=stereo(m*8);for(const[b0,t,n,d]of TUNE.K)keys(O,Math.round((b0*4+t)*m/4),n,.34,(n%3-1)*.6);PROG.M.forEach(([r],i)=>keys(O,i*m,r<34?r+24:r+12,.26,0));echo(O,Math.round(m/16*3),.35,.28);O.forEach((o,i)=>hall(o,.35,i+2));return lvl(O,.045)},
 'menu.keys2':()=>{const O=stereo(m*8);for(const[b0,t,n,d]of TUNE.L)keys(O,Math.round((b0*4+t)*m/4),n+(n<63?12:0),.30,(n%3-1)*.6);PROG.M.forEach(([r,ms],i)=>{keys(O,i*m,r<34?r+24:r+12,.26,0);ms.forEach((q,k)=>keys(O,Math.round(i*m+m/2+k*SR*.022),q,.12,k%2?.5:-.5))});echo(O,Math.round(m/16*3),.35,.28);O.forEach((o,i)=>hall(o,.35,i+2));return lvl(O,.043)},
 'menu.beat':()=>{const d=drums('menu',m),o=new Float32Array(m*8);for(let i=0;i<o.length;i++)o[i]=d[i%d.length]*.5;const s=new Float32Array(o.length);bass(s,PROG.M,m,[[0,6,0,.55],[7,1.5,0,.35],[10,4,0,.42]]);wrap(s,x=>biquad(x,'lp',420,.6));for(let i=0;i<o.length;i++)o[i]+=s[i]*.38;return lvl([o],.054)},
 'race.drums':()=>lvl([drums('main',b)],.112),'race.full':()=>lvl([drums('full',b)],.122),'race.light':()=>lvl([drums('light',b)],.045),
 'race.bassA':()=>lvl([mono(b*8,o=>{growl(o,PROG.A,b,E);duck(o,b/4,.45)})],.100),'race.bassB':()=>lvl([mono(b*8,o=>{growl(o,PROG.B,b,E2);duck(o,b/4,.45)})],.104),
 'race.padA':()=>{const O=pad(PROG.A,b,950,.4);O.forEach((o,i)=>{duck(o,b/4,.5);hall(o,.3,i)});return lvl(O,.030)},
 'race.padB':()=>{const O=pad(PROG.B,b,1350,.35);O.forEach((o,i)=>{duck(o,b/4,.5);hall(o,.3,i)});return lvl(O,.036)},
 'race.arpA':()=>{const O=arp(PROG.A,b,ARP.A,12,1900,false);O.forEach((o,i)=>{wrap(o,x=>biquad(x,'hp',260,.6));hall(o,.14,i)});return lvl(O,.034)},
 'race.arpB':()=>{const O=arp(PROG.B,b,ARP.B,12,2500,true);O.forEach((o,i)=>{wrap(o,x=>biquad(x,'hp',260,.6));hall(o,.14,i)});return lvl(O,.036)},
 'race.leadA':()=>lvl([mono(b*8,o=>{lead(o,TUNE.A,b,0,1500);hall(o,.4,3)})],.040),
 'race.leadB':()=>lvl([mono(b*8,o=>{lead(o,TUNE.B,b,0,2100);const q=o.slice(),D=Math.round(b/16*3);for(let i=0;i<o.length;i++)o[i]+=.26*q[(i-D+o.length)%o.length]+.13*q[(i-2*D+o.length)%o.length];hall(o,.35,3)})],.054),
 // heard only while the nitro burns: the chords in fast high notes
 'race.sparkA':()=>lvl([mono(b*8,o=>{const O=arp(PROG.A,b,ARP.B,24,3200,true);for(let i=0;i<o.length;i++)o[i]=O[0][i]+O[1][i];wrap(o,x=>biquad(biquad(x,'hp',500,.6),'lp',5600,.6))})],.030),
 'race.sparkB':()=>lvl([mono(b*8,o=>{const O=arp(PROG.B,b,ARP.A,24,3200,true);for(let i=0;i<o.length;i++)o[i]=O[0][i]+O[1][i];wrap(o,x=>biquad(biquad(x,'hp',500,.6),'lp',5600,.6))})],.030)};
