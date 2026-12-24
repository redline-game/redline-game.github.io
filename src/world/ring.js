// Closed stunt circuits. A lap is a chain of frames (position, forward, up, left) every 2 m, so the road can climb, bank, roll and go upside down.
import {clamp,lerp,smooth,fbm,ridge} from '../core/util.js';
import {FALL} from '../sim/car.js';
export const STEP=2,HALF=8.5;
const G=9.81;
// corners: [x, z, radius, bank deg, height]. on: things placed on the straight that leaves a corner, at metres from its start.
export const CIRCUITS=[
 {id:'skyline',name:'Skyline Loop',laps:2,text:'A loop, a corkscrew, a double corkscrew, a spiral and a long jump, linked by fast esses.',seed:3.1,
  c:[[0,-200,70,14,3],[0,640,60,18,3],[108,658,42,9,5],[150,540,38,8,8],[246,522,38,8,7],[268,640,40,8,4],[352,650,40,8,3],[345,330,46,3,4],[766,330,44,8,5],[802,214,42,8,7],[890,186,48,10,7],[890,-330,72,30,13],[345,-330,56,8,5],[326,-205,38,7,6],[224,-192,38,7,5],[204,-318,46,8,3],[92,-300,64,8,3]],
  on:{0:[['swerve',95,2,6],['pad',255,54],['loop',330],['pad',470,54],['roll',525]],4:[['pad',14,35]],6:[['swerve',14,2,6]],7:[['pad',18,47],['jump',42]],10:[['pad',36,52],['roll',84,2],['tunnel',352,52]],11:[['helix',30],['kick',250]]}},
 {id:'lagoon',name:'Lagoon Flyer',laps:2,text:'A loop and three long jumps, a switchback by the water, then a corkscrew home.',seed:9.4,
  c:[[0,-400,95,20,3],[0,420,95,20,4],[440,420,50,8,5],[474,306,38,7,7],[348,282,42,7,6],[330,130,50,8,3],[738,130,46,8,4],[770,22,42,8,6],[870,-4,60,12,4],[870,-400,95,20,6],[420,-445,120,6,4]],
  on:{0:[['pad',150,48],['jump',172],['pad',500,54],['loop',560]],1:[['pad',6,46],['swerve',70,3,7]],5:[['pad',2,46],['swerve',48,3,7]],8:[['pad',20,50],['roll',62]],9:[['pad',4,47],['jump',26]],10:[['pad',10,46],['jump',30]]}},
 {id:'twins',name:'Twin Loops',laps:3,text:'Two loops back to back, then tight corners made for drifting.',seed:5.7,
  c:[[0,-240,52,12,3],[0,520,42,0,3],[118,538,34,3,4],[128,414,28,3,6],[222,398,30,3,6],[247,516,32,4,4],[347,500,34,4,3],[336,350,34,3,4],[230,334,36,4,4],[230,-135,36,5,3],[130,-116,32,3,4],[106,-244,38,5,3]],
  on:{0:[['pad',110,54],['loop',180],['pad',385,54],['loop',455],['kick',582]],3:[['kick',4]],8:[['pad',18,47],['jump',42],['tunnel',312,70]]}},
 {id:'docks',name:'Harbor Docks',laps:2,place:'docks',text:'A loop off the start, swerves between the containers and a jump over the loading bay.',seed:2.2,quay:408,
  c:[[0,-200,44,0,2.6],[-14,245,38,0,2.6],[105,275,34,0,2.6],[125,130,26,0,2.6],[212,108,30,0,2.6],[238,282,38,0,2.6],[365,262,42,4,2.6],[365,-160,38,2,2.6],[272,-178,30,0,2.6],[238,20,34,0,2.6],[150,45,26,0,2.6],[120,-85,40,0,2.6],[85,-215,38,0,2.6]],
  on:{0:[['pad',40,54],['loop',112],['swerve',212,2,7]],4:[['kick',8]],6:[['pad',10,48],['jump',34]],8:[['kick',30]],10:[['kick',9]]}},
 {id:'works',name:'Industrial Circuit',laps:3,place:'works',text:'A loop on the main straight, then ramp after ramp through the corners under the pipes.',seed:7.9,
  c:[[0,-175,38,0,2.6],[-18,185,32,0,2.6],[82,222,30,0,2.6],[112,82,24,0,2.6],[192,58,28,0,2.6],[205,215,38,3,2.6],[300,262,40,3,2.6],[372,180,36,0,2.6],[340,75,26,0,2.6],[258,62,22,0,2.6],[270,-30,24,0,2.6],[362,-62,30,0,2.6],[338,-190,36,2,2.6],[222,-168,28,0,2.6],[196,-66,26,0,2.6],[112,-88,28,0,2.6],[92,-200,32,0,2.6]],
  on:{0:[['pad',45,54],['loop',112],['kick',222]],2:[['kick',3]],4:[['kick',8]],11:[['pad',10,32]]}},
 {id:'crown',name:'Triple Crown',laps:2,text:'Three loops in a row, a climb through the esses, then a double corkscrew and a flight on the way down.',seed:7.3,
  c:[[0,-300,80,16,4],[0,760,80,16,6],[190,790,62,12,9],[215,590,46,8,13],[345,560,46,8,17],[375,710,46,8,20],[525,725,56,10,23],[545,430,50,8,26],[790,400,62,24,28],[800,-420,92,20,5],[420,-440,58,8,4],[385,-150,46,8,6],[215,-130,46,8,6],[190,-310,50,8,5]],
  on:{0:[['pad',100,55],['loop',180],['pad',385,55],['loop',460],['pad',665,55],['loop',740]],6:[['waves',30,2]],7:[['pad',8,44],['kick',40]],2:[['kick',10]],8:[['pad',30,52],['roll',70,2],['pad',346,46],['jump',368]],9:[['swerve',22,2,7]],10:[['kick',60]]}},
 {id:'pier',name:'Midnight Pier',laps:3,place:'docks',text:'A loop between the containers, swerves under the cranes and a jump along the water.',seed:3.7,quay:408,
  c:[[0,-250,48,8,3],[0,300,46,6,3],[118,318,32,4,3],[132,190,30,3,4],[238,172,30,3,4],[256,300,36,4,3],[350,300,38,5,3],[350,-150,38,5,3],[245,-165,32,3,3],[228,-20,30,3,4],[122,-6,30,3,4],[108,-250,38,4,3]],
  on:{0:[['pad',100,54],['loop',176],['swerve',282,2,6]],6:[['pad',8,48],['jump',30]],10:[['swerve',12,2,5]]}},
 {id:'foundry',name:'Foundry Drop',laps:2,place:'works',text:'Climb over the plant, dive through the tunnel, with two loops and a corkscrew on the lap.',seed:6.6,
  c:[[0,-290,54,10,4],[0,360,54,10,4],[150,378,42,6,9],[168,215,36,5,13],[285,196,36,5,17],[304,356,42,6,21],[450,366,48,20,23],[462,-70,50,10,5],[335,-86,36,5,4],[318,50,34,4,5],[205,40,36,4,5],[192,-300,48,8,4]],
  on:{0:[['pad',95,50],['roll',150],['pad',345,54],['loop',404]],2:[['pad',10,42]],4:[['kick',1]],6:[['tunnel',50,150],['pad',208,50],['kick',228]],10:[['pad',20,54],['loop',96]]}},
 {id:'neon',name:'Neon Heights',laps:2,neon:'city',text:'A loop and a double corkscrew between the towers, then a tunnel that opens onto a long jump.',seed:4.1,
  c:[[0,-260,60,14,4],[0,560,60,14,5],[170,575,44,8,7],[185,430,38,6,10],[300,415,38,6,12],[315,560,40,8,14],[450,575,50,20,16],[450,-60,44,8,6],[330,-75,36,6,5],[315,90,36,6,5],[190,75,36,6,5],[175,-260,50,10,4]],
  on:{0:[['pad',100,55],['loop',176],['pad',370,55],['roll',425,2]],6:[['tunnel',24,140],['pad',186,50],['jump',212]],8:[['kick',4]],10:[['swerve',14,3,6]]}},
 {id:'tide',name:'Midnight Tide',laps:2,neon:'sea',text:'Glowing road over black water. Swerves into a loop, a jump into a double corkscrew, then a spiral down.',seed:8.8,
  c:[[0,-380,80,18,4],[0,420,80,18,6],[260,420,60,12,8],[275,250,44,8,9],[420,235,44,8,10],[435,420,50,10,10],[650,430,60,12,10],[650,-380,72,30,14],[300,-380,44,8,4],[285,-235,38,6,4],[170,-225,38,6,4],[155,-380,44,8,4]],
  on:{0:[['swerve',50,3,7],['pad',325,55],['loop',398],['kick',530]],1:[['kick',22]],5:[['kick',14]],6:[['pad',10,50],['jump',34],['pad',330,52],['roll',378,2]],7:[['helix',50]]}}];
const hump=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function dirt(q,add){const u=q.v,g=q.g||0; // [length, height at x]
 if(q.t==='table'||q.t==='double'){const up=u*4.6,dn=u*6.4;const top=g;q.end=up+top+dn;for(let j=0;j<=q.end;j++){const x=j;let h=x<up?u*lip(x/up):x<up+top?(q.t==='double'?u*(1-.55*Math.sin(Math.PI*(x-up)/top)):u):u*(1-hump(x,up+top,q.end));add(j,h)}q.lip=up}
 if(q.t==='whoops'){const w=7;q.end=w*u;q.lip=0;for(let j=0;j<=q.end;j++)add(j,.27*(1-Math.cos(2*Math.PI*j/w)))}}
// a jump face is a curve that gets steeper up to the lip
const lip=t=>t*t*(1.55-.55*t);
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=1/Math.hypot(...a);return[a[0]*l,a[1]*l,a[2]*l]};
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10)};
export const JUMP={th:.17,up:40,hold:44,v:50,gap:30,land:128},WAVE=66,SWERVE=74,KICK=[24,12,50,1.75],RAMP={len:15,h:1.65,hw:2.32};
function plan(d){ // flat outline: straights joined by arcs, 1 m samples, softened so steering never has to jump
 const n=d.c.length,P=[],B=[],Y=[],edge=[];for(let i=0;i<n;i++){const a=d.c[(i+n-1)%n],c=d.c[i],b=d.c[(i+1)%n];const u=nrm([c[0]-a[0],0,c[1]-a[1]]),v=nrm([b[0]-c[0],0,b[1]-c[1]]);const ang=Math.acos(clamp(dot(u,v),-1,1)),sg=Math.sign(u[2]*v[0]-u[0]*v[2]),R=c[2],q=R*Math.tan(ang/2);
  const s=[c[0]-u[0]*q,0,c[1]-u[2]*q],l=[u[2]*sg,0,-u[0]*sg],o=add(s,l,R),m=Math.max(2,Math.round(R*ang));for(let k=0;k<m;k++){const t=ang*k/m;P.push(add(add(o,l,-R*Math.cos(t)),u,R*Math.sin(t)));B.push(sg*c[3]*Math.PI/180);Y.push(c[4])}
  const e=[c[0]+v[0]*q,0,c[1]+v[2]*q],nx=d.c[(i+1)%n],w=nrm([d.c[(i+2)%n][0]-nx[0],0,d.c[(i+2)%n][1]-nx[1]]),q2=nx[2]*Math.tan(Math.acos(clamp(dot(v,w),-1,1))/2),L=Math.hypot(nx[0]-c[0],nx[1]-c[1])-q-q2;edge[i]={i0:P.length,L};const mm=Math.round(L);for(let k=0;k<mm;k++){P.push(add(e,v,L*k/mm));B.push(0);Y.push(lerp(c[4],nx[4],smooth(0,1,k/mm)))}}
 // a spiral changes height by itself, so its straight stays level on both sides
 for(const k in d.on)for(const[t,at]of d.on[k])if(t==='helix'){const e=edge[k],mm=Math.round(e.L);for(let j=0;j<mm;j++)Y[e.i0+j]=j<at?d.c[k][4]:d.c[(+k+1)%n][4]}
 const N=P.length,soft=(A,r)=>{const o=[];for(let i=0;i<N;i++){let s=0;for(let j=-r;j<=r;j++)s+=A[(i+j+N)%N];o.push(s/(2*r+1))}return o};let X=P.map(p=>p[0]),Z=P.map(p=>p[2]);for(let k=0;k<2;k++){X=soft(X,9);Z=soft(Z,9)}
 const Ys=soft(soft(Y,16),12);for(const k in d.on)for(const[t,at]of d.on[k])if(t==='helix')for(let j=-40;j<40;j++){const q=edge[k].i0+at+j;Ys[q]=j<0?d.c[k][4]:d.c[(+k+1)%n][4]}
 return{N,X,Z,B:soft(soft(B,14),10),Y:Ys,Y0:Y,edge}}
export class Ring{
 constructor(d){this.def=d;this.id=d.id;this.name=d.name;const b=plan(d),N=b.N,mod=i=>((i%N)+N)%N;this.pads=[];
  const items=[];for(const k in d.on)for(const[t,at,v,g]of d.on[k])items.push({t,i:b.edge[k].i0+at,v,g,L:b.edge[k].L-at});items.sort((a,b)=>a.i-b.i);this.items=items;
  const off=new Float64Array(N),dy=new Float64Array(N),gap=new Uint8Array(N),bk=new Float64Array(N);const SH=HALF*2+4;
  for(const q of items){if(d.mx)dirt(q,(j,h)=>{dy[mod(q.i+j)]+=h});if(q.t==='swerve'){const n=q.v,A=q.g,L=n*SWERVE;q.end=L;q.lip=0;for(let j=0;j<=L;j++){const h=Math.min(n-1,Math.floor(j/SWERVE)),e=ease(0,30,j)*(1-ease(L-30,L,j)),a=A*(h%2?-1:1)*(1-.22*((h*7+d.id.length*3)%3)/2),w=Math.PI/SWERVE;off[mod(q.i+j)]+=a*e*Math.sin(w*j-h*Math.PI);bk[mod(q.i+j)]-=a*e*Math.sin(w*j-h*Math.PI)*w*w*7}}
   if(q.t==='waves'){q.end=q.v*WAVE;q.lip=0;for(let j=0;j<=q.end;j++)dy[mod(q.i+j)]+=.85*(1-Math.cos(2*Math.PI*j/WAVE))}
   if(q.t==='kick'){const[a,m,z,hh]=KICK;q.lip=a;q.end=a+m+z;for(let j=0;j<=q.end;j++)dy[mod(q.i+j)]+=j<a?hh*lip(j/a):j<a+m?hh:hh*(1-hump(j,a+m,q.end))}
   if(q.t==='tunnel'){q.end=q.v;q.lip=0}
   if(q.t==='loop')for(let j=0;j<=75;j++){off[mod(q.i-j)]-=SH/2*(1-ease(0,75,j));}
   if(q.t==='jump'){const J=JUMP,D=2*J.th*J.v*J.v/FALL;let h=0,sl=0;const top=J.th*(J.up/2+J.hold),flat=(top-J.th*J.land/2)/J.th;q.lip=J.up+J.hold;q.end=q.lip+D+flat+J.land;for(let j=0;j<=q.end;j++){sl=j<J.up?J.th*ease(0,J.up,j):j<q.lip?J.th:j<q.lip+D?J.th*(1-2*(j-q.lip)/D):j<q.lip+D+flat?-J.th:-J.th*(1-ease(0,J.land,j-q.lip-D-flat));dy[mod(q.i+j)]+=h;h+=sl;if(j>q.lip&&j<q.lip+J.gap)gap[mod(q.i+j)]=1}q.rest=h}}
  // after a loop the straight continues one lane to the side; it eases back over 75 m
  const C=[],U=[],F=[],T=[];const at=(i,o=0)=>{const j=mod(i),a=mod(i-1),c=mod(i+1);const t=nrm([b.X[c]-b.X[a],0,b.Z[c]-b.Z[a]]),l=[t[2],0,-t[0]];const y=b.Y[j]+dy[j];return{p:[b.X[j]+l[0]*(off[j]+o),y,b.Z[j]+l[2]*(off[j]+o)],l,t,b:b.B[j]+bk[j]}};
  const put=(p,u,f=0)=>{C.push(p);U.push(u);F.push(f)};const plain=(i,o=0)=>{const a=at(i,o);put(a.p,add([0,Math.cos(a.b),0],a.l,Math.sin(a.b)),gap[mod(i)])};
  let i=0,k=0,post=null;while(i<N){const q=items[k];if(q&&i>=q.i){k++;q.s=C.length;if(q.t==='pad'){q.C=C.length;continue}if(['jump','swerve','waves','tunnel','kick'].includes(q.t)||d.mx){q.C=C.length;continue}
    const a=at(i);if(q.t==='loop'){const L=230,m=230;let x=0,y=0;q.C=C.length;const o0=a.p;for(let j=0;j<=m;j++){const ph=Math.PI*(1-Math.cos(Math.PI*j/m));put(add(add(add(o0,a.t,x),[0,1,0],y),a.l,SH*ease(0,1,j/m)),add([0,Math.cos(ph),0],a.t,-Math.sin(ph)),2);const pm=Math.PI*(1-Math.cos(Math.PI*(j+.5)/m));x+=Math.cos(pm)*L/m;y+=Math.sin(pm)*L/m}q.e=C.length;post={i:i+Math.round(x),s:SH/2};i=post.i+1;for(let j=0;j<=75;j++)off[mod(post.i+j)]+=SH/2*(1-ease(0,75,j));continue}
    if(q.t==='roll'){const tn=q.v||1,L=tn>1?265:175,r=4.6;q.C=C.length;for(let j=0;j<=L;j++){const g=at(i+j),u0=j/L,e0=.24;const f=2*Math.PI*tn*(u0<e0?u0*u0/(2*e0):u0>1-e0?1-e0-(1-u0)**2/(2*e0):u0-e0/2)/(1-e0);const u=add([0,Math.cos(f),0],g.l,Math.sin(f));put(add(add(g.p,[0,1,0],r),u,-r),u,2)}q.e=C.length;i+=L+1;continue}
    if(q.t==='helix'){const y0=b.Y0[mod(q.i-1)],y1=b.Y0[mod(q.i+1)];a.p[1]=y0;q.v=y1-y0;const L=390,m=390,e=.16;let x=0,z=0,h=0;const area=1-e,ks=2*Math.PI/(L*area);q.C=C.length;const bank=.36;for(let j=0;j<=m;j++){const w=ease(0,e,j/m)*(1-ease(1-e,1,j/m));const f=nrm(add([0,0,0],a.t,Math.cos(h)));const l=add([a.l[0]*Math.cos(h),0,a.l[2]*Math.cos(h)],a.t,-Math.sin(h));put([a.p[0]+a.t[0]*x+a.l[0]*z,a.p[1]+q.v*ease(0,1,j/m),a.p[2]+a.t[2]*x+a.l[2]*z],add([0,Math.cos(bank*w),0],l,Math.sin(bank*w)),0);h+=w*ks*L/m;x+=Math.cos(h)*L/m;z+=Math.sin(h)*L/m}q.e=C.length;i+=Math.round(x)+1;continue}}
   plain(i);i++}
  // the joins left by loops and spirals are smoothed, then everything is resampled evenly
  const M=C.length,wr=j=>((j%M)+M)%M;let Q=C;for(let r=0;r<3;r++)Q=Q.map((p,j)=>{const a=Q[wr(j-1)],c=Q[wr(j+1)];return[0,1,2].map(v=>(a[v]+2*p[v]+c[v])/4)});
  const S=[0];for(let j=1;j<=M;j++){const a=Q[j-1],c=Q[j%M];S.push(S[j-1]+Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]))}
  const n=this.n=Math.round(S[M]/STEP);this.len=n*STEP;const sc=S[M]/this.len;const A=()=>new Float64Array(n*3);this.C=A();this.T=A();this.N=A();this.L=A();this.F=new Uint8Array(n);this.K=new Float64Array(n);this.kn=new Float64Array(n);let j=0;const sOf=c=>S[Math.min(M,c)]/sc;
  for(let v=0;v<n;v++){const s=v*STEP*sc;while(S[j+1]<s)j++;const w=(s-S[j])/(S[j+1]-S[j]||1),a=Q[j],c=Q[(j+1)%M];for(let e=0;e<3;e++){this.C[v*3+e]=lerp(a[e],c[e],w);this.N[v*3+e]=lerp(U[j][e],U[(j+1)%M][e],w)}this.F[v]=F[j]===1||F[(j+1)%M]===1?1:F[j]}
  const g=(A,v)=>{v=((v%n)+n)%n;return[A[v*3],A[v*3+1],A[v*3+2]]};this.g=g;for(let v=0;v<n;v++){const t=nrm(add(g(this.C,v+1),g(this.C,v-1),-1));let u=g(this.N,v);u=nrm(add(u,t,-dot(u,t)));const l=cross(u,t);this.T.set(t,v*3);this.N.set(u,v*3);this.L.set(l,v*3)}
  for(let v=0;v<n;v++){const d=add(g(this.T,v+1),g(this.T,v-1),-1);this.K[v]=dot(d,g(this.L,v))/(2*STEP);this.kn[v]=dot(d,g(this.N,v))/(2*STEP)}
  for(const q of items)if(q.t==='pad')this.pads.push({s0:sOf(q.C),s1:sOf(q.C)+22,v:q.v});
  this.feat=items.filter(q=>q.t!=='pad').map(q=>({t:q.t,s0:sOf(q.C),s1:q.end?sOf(q.C+Math.round(q.end)):sOf(q.e),lip:q.end?sOf(q.C+Math.round(q.lip)):0}));
  // boost strips to weave between inside loops and corkscrews, side ramps on the free straights, and nitro bottles
  this.strips=[];this.ramps=[];this.cans=[];this.rI=new Int8Array(n).fill(-1);if(!d.mx){for(const f of this.feat){const l=f.s1-f.s0;if(f.t==='loop')[.16,.40,.62,.85].forEach((u,i)=>this.strips.push({s0:f.s0+l*u-8,s1:f.s0+l*u+8,t:i%2?-3.7:3.7,i,of:4}));
     if(f.t==='roll'){const m=l>220?4:3;for(let i=0;i<m;i++){const s=f.s0+l*(.16+.68*i/(m-1));this.strips.push({s0:s-8,s1:s+8,t:i%2?-3.7:3.7,i,of:m})}}
     if(f.t==='swerve')for(let k=0;k*SWERVE<l-20;k++){const s=f.s0+k*SWERVE+37,sd=-Math.sign(this.K[Math.floor(s/STEP)%n])||1;for(let q=-1;q<2;q++)this.cans.push({s:s+q*7,t:sd*4.6,h:.95})}
     if(f.t==='jump')for(let q=0;q<3;q++)this.cans.push({s:f.lip+12+q*8,t:0,h:1.5});if(f.t==='kick')for(let q=0;q<2;q++)this.cans.push({s:f.lip+24+q*8,t:3.2,h:2})}
   const used=new Set(Object.keys(d.on).map(Number));let k=0;for(let e=0;e<b.edge.length;e++){if(used.has(e)||b.edge[e].L<56)continue;const s0=sOf(this.cIdx(C,b,b.edge[e].i0+Math.round(3+b.edge[e].L*.1))),kb=this.K[(Math.floor(s0/STEP)-9+n)%n],t=(Math.abs(kb)>.004?-Math.sign(kb):k++%2?-1:1)*6.05,r={s0,len:RAMP.len,h:RAMP.h,t,hw:RAMP.hw};const id=this.ramps.push(r)-1;for(let s=s0-STEP;s<=s0+r.len+STEP;s+=STEP)this.rI[Math.floor(s/STEP)%n]=id;for(let q=0;q<3;q++)this.cans.push({s:s0+r.len+9+q*7,t,h:2.5-q*.25})}}
  // start line a little way down the first straight, behind it the grid
  this.s0=sOf(b.edge[0].i0)+(d.mx?48:70);this.box=[1e9,1e9,-1e9,-1e9];for(let v=0;v<n;v++){this.box[0]=Math.min(this.box[0],this.C[v*3]);this.box[1]=Math.min(this.box[1],this.C[v*3+2]);this.box[2]=Math.max(this.box[2],this.C[v*3]);this.box[3]=Math.max(this.box[3],this.C[v*3+2])}
  this.o={i:0,s:0,t:0,h:0,C:[0,0,0],N:[0,1,0],L:[1,0,0],T:[0,0,1]};this.land()}
 // index of the lap sample nearest to a point of the flat plan
 cIdx(C,b,i){const x=b.X[i%b.N],z=b.Z[i%b.N],y=b.Y[i%b.N];let m=1e18,o=0;for(let j=0;j<C.length;j++){const q=(C[j][0]-x)**2+(C[j][2]-z)**2+(C[j][1]-y)**2;if(q<m){m=q;o=j}}return o}
 // height and slope of a side ramp at s, 0 when there is none
 ramp(o){const k=this.rI[o.i];if(k<0)return null;const r=this.ramps[k],u=(((o.s-r.s0)%this.len+this.len)%this.len)/r.len;if(u>1||Math.abs(o.t-r.t)>r.hw)return null;const q=this._r||(this._r={});q.k=k;q.H=r.h*lip(u);q.d=r.h/r.len*(3.1*u-1.65*u*u);q.r=r;return q}
 // --- valley floor: lake inside, low shore under the road, hills outside
 land(){const LB=[];// the foot of every loop, with its run-in and run-out: the ground is banked up to meet the road there
  for(const f of this.feat||[])if(f.t==='loop')for(const[a,b]of[[f.s0-46,f.s0+66],[f.s1-66,f.s1+46]])for(let s=a;s<b;s+=6){const i=((Math.round(s/STEP)%this.n)+this.n)%this.n;if(this.N[i*3+1]>.8)LB.push([this.C[i*3],this.C[i*3+2],this.C[i*3+1]])}
  const n=this.n,d=this.def,g=this.gs=d.mx?7:12,m=d.mx?230:420;this.x0=this.box[0]-m;this.z0=this.box[1]-m;const gx=this.gx=Math.ceil((this.box[2]+m-this.x0)/g)+1,gz=this.gz=Math.ceil((this.box[3]+m-this.z0)/g)+1,H=this.H=new Float32Array(gx*gz),D=this.D=new Float32Array(gx*gz);const pts=[];for(let i=0;i<n;i+=4)pts.push([this.C[i*3],this.C[i*3+2],this.C[i*3+1]]);const sd=this.def.seed,nr=d.mx?150:900;if(d.quay)this.x0=d.quay-g*Math.ceil((d.quay-this.x0)/g);
  for(let j=0;j<gz;j++)for(let i=0;i<gx;i++){const x=this.x0+i*g,z=this.z0+j*g;let b=1e18,lo=1e9,ws=0,wy=0;for(const p of pts){const q=(p[0]-x)**2+(p[1]-z)**2;if(q<b)b=q;if(q<nr&&p[2]<lo)lo=p[2];if(d.mx){const w=1/(q*q+400);ws+=w;wy+=w*p[2]}}b=Math.sqrt(b);D[j*gx+i]=b;const out=Math.max(this.box[0]-x,x-this.box[2],this.box[1]-z,z-this.box[3],0);
   let h=1.6+fbm(x*.009+sd,z*.009-sd,4)*7+smooth(20,130,b)*(out>0?0:-6.5)+smooth(25,400,out)*(28+150*ridge(x*.0022+sd,z*.0022+sd,5));h=Math.max(h,-9);if(lo<1e8)h=Math.min(h,lo-.9);
   if(d.place){h=2.3+smooth(70,420,out)*(24+120*ridge(x*.0022+sd,z*.0022+sd,5));if(d.quay&&x>d.quay+1)h=-9}
   if(d.neon==='city')h=2.3;if(d.neon==='sea')h=out>230?2.3:-9;
   if(LB.length&&b<90){let q=1e18,y=0;for(const p of LB){const e=(p[0]-x)**2+(p[1]-z)**2;if(e<q){q=e;y=p[2]}}const t=Math.min(y,lo)-.95;if(t>h)h=lerp(t,h,smooth(20,72,Math.sqrt(q)))}
   if(d.mx){h=wy/ws-.5+smooth(9,30,b)*(1.1+fbm(x*.03+sd,z*.03-sd,3)*2.6)+smooth(15,230,out)*(12+74*ridge(x*.005+sd,z*.005+sd,5));if(lo<1e8)h=Math.min(h,lo-.55)}
   H[j*gx+i]=h}}
 bil(A,x,z){const u=clamp((x-this.x0)/this.gs,0,this.gx-1.001),v=clamp((z-this.z0)/this.gs,0,this.gz-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,n=this.gx;return lerp(lerp(A[j*n+i],A[j*n+i+1],a),lerp(A[(j+1)*n+i],A[(j+1)*n+i+1],a),b)}
 height(x,z){return this.bil(this.H,x,z)}
 // nearest place on the lap, walking from the last known one; hint<0 searches everywhere
 project(x,y,z,hint=-1){const C=this.C,n=this.n,D=i=>(C[i*3]-x)**2+(C[i*3+1]-y)**2+(C[i*3+2]-z)**2;let i=hint,d;if(i<0){d=1e18;for(let j=0;j<n;j++){const q=D(j);if(q<d){d=q;i=j}}}else{d=D(i);for(let g=0;g<40;g++){const a=(i+1)%n,b=(i+n-1)%n;let q=D(a);if(q<d){d=q;i=a;continue}q=D(b);if(q<d){d=q;i=b;continue}break}}
  const o=this.o,T=this.T,N=this.N,L=this.L;const a=(x-C[i*3])*T[i*3]+(y-C[i*3+1])*T[i*3+1]+(z-C[i*3+2])*T[i*3+2];const j=a>=0?(i+1)%n:(i+n-1)%n,w=Math.min(1,Math.abs(a)/STEP),bow=-this.kn[i]*w*(1-w)*STEP*STEP*.5;
  for(let e=0;e<3;e++){const p=i*3+e,q=j*3+e;o.N[e]=N[p]+(N[q]-N[p])*w;o.L[e]=L[p]+(L[q]-L[p])*w;o.T[e]=T[p]+(T[q]-T[p])*w;o.C[e]=C[p]+(C[q]-C[p])*w}
  const k=1/Math.hypot(o.N[0],o.N[1],o.N[2]);o.N[0]*=k;o.N[1]*=k;o.N[2]*=k;const dx=x-o.C[0],dy=y-o.C[1],dz=z-o.C[2];o.h=dx*o.N[0]+dy*o.N[1]+dz*o.N[2]-bow;o.t=dx*o.L[0]+dy*o.L[1]+dz*o.L[2];o.i=i;o.f=this.F[i];o.s=(i*STEP+clamp(a,-STEP,STEP)+this.len)%this.len;return o}
 at(s){s=((s%this.len)+this.len)%this.len;const f=s/STEP,i=Math.floor(f)%this.n,j=(i+1)%this.n,w=f-Math.floor(f),l=(A,e)=>lerp(A[i*3+e],A[j*3+e],w);return{i,p:[l(this.C,0),l(this.C,1),l(this.C,2)],T:[l(this.T,0),l(this.T,1),l(this.T,2)],N:[l(this.N,0),l(this.N,1),l(this.N,2)],L:[l(this.L,0),l(this.L,1),l(this.L,2)],f:this.F[i]}}
 // distance driven from the start line on this lap, 0..len
 lapS(s){return((s-this.s0)%this.len+this.len)%this.len}

 // --- physics
 get d3(){return true}
 ground(x,y,z,W,o){const q=this.project(x,y,z,W.hint);W.hint=q.i;
  if(q.f!==1&&Math.abs(q.t)<HALF+.6&&q.h>-1&&q.h<6){o.h=q.h;o.nx=q.N[0];o.ny=q.N[1];o.nz=q.N[2];o.mu=1.04;o.rr=.012;o.k=q.f===2?4:0;o.y=y-q.h*q.N[1];const r=q.f?null:this.ramp(q);if(!r)W.rk=-1;else if(W.rk===r.k||q.h-r.H>-.02){W.rk=r.k;const l=1/Math.hypot(1,r.d);o.h-=r.H;o.h*=l;o.y+=r.H;o.nx=(q.N[0]-q.T[0]*r.d)*l;o.ny=(q.N[1]-q.T[1]*r.d)*l;o.nz=(q.N[2]-q.T[2]*r.d)*l}}
  else{W.rk=-1;const e=2,h=this.height(x,z);let nx=(h-this.height(x+e,z))/e,nz=(h-this.height(x,z+e))/e;const l=1/Math.hypot(nx,1,nz);o.nx=nx*l;o.ny=l;o.nz=nz*l;o.h=(y-h)*l;o.mu=.5;o.rr=.3;o.k=2;o.y=h}}
 // loops and corkscrews hold the car: it can slide from side to side but never leave the road, tip over or stall halfway
 hold(c,dt){const p=c.p,v=c.v,w=c.w,q=this.project(p[0],p[1],p[2],c.ti??-1);c.ti=q.i;if(q.f!==2||Math.abs(q.h)>7||Math.abs(q.t)>HALF+3){c.held=0;return}c.held=1;const N=q.N,L=q.L,T=q.T,R=c.R;
  const lim=HALF-2.4,hi=c.s.cg+.04,lo=c.s.cg-.24,vn=v[0]*N[0]+v[1]*N[1]+v[2]*N[2],vl=v[0]*L[0]+v[1]*L[1]+v[2]*L[2],vt=v[0]*T[0]+v[1]*T[1]+v[2]*T[2];let dn=0,dl=0;
  if(q.h>hi){const g=Math.min(q.h-hi,18*dt);for(let e=0;e<3;e++)p[e]-=N[e]*g;if(vn>-1)dn=-1-vn}else if(q.h<lo){const g=Math.min(lo-q.h,30*dt);for(let e=0;e<3;e++)p[e]+=N[e]*g;if(vn<0)dn=-vn}if(Math.abs(q.t)>lim){const o=q.t-Math.sign(q.t)*lim,g=clamp(o,-12*dt,12*dt);for(let e=0;e<3;e++)p[e]-=L[e]*g;if(vl*o>0)dl=-vl}
  // enough pace to get round, and no more than the bend can take
  const way=vt<-1?-1:1,s=vt*way;let dt_=0;if(s<30)dt_=34*dt*way;else if(s>96)dt_=-(s-96)*Math.min(1,dt*3)*way;for(let e=0;e<3;e++)v[e]+=N[e]*dn+L[e]*dl+T[e]*dt_;
  // never let the nose swing into the rail
  {const e=Math.atan2((R[2]*L[0]+R[5]*L[1]+R[8]*L[2])*way,(R[2]*T[0]+R[5]*T[1]+R[8]*T[2])*way);if(Math.abs(e)>.16&&Math.abs(e)<2){const wy=w[0]*R[1]+w[1]*R[4]+w[2]*R[7],o=e-Math.sign(e)*.16,want=-o*12;if((want-wy)*e<0){const a=(want-wy)*Math.min(1,dt*40);w[0]+=R[1]*a;w[1]+=R[4]*a;w[2]+=R[7]*a}}}
  // wheels to the road
  const ux=R[1],uy=R[4],uz=R[7],up=ux*N[0]+uy*N[1]+uz*N[2];if(up<.985){let x=uy*N[2]-uz*N[1],y=uz*N[0]-ux*N[2],z=ux*N[1]-uy*N[0],l=Math.hypot(x,y,z);if(l<1e-3){x=T[0];y=T[1];z=T[2];l=1}const a=Math.acos(clamp(up,-1,1)),k=Math.min(1,dt*30),r=clamp(a*14,0,9)/l,kn=this.kn[q.i]*vt;/* the road itself turns under the car */
   const tx=x*r-L[0]*kn,ty=y*r-L[1]*kn,tz=z*r-L[2]*kn,wy=w[0]*ux+w[1]*uy+w[2]*uz;w[0]+=(tx+ux*wy-w[0])*k;w[1]+=(ty+uy*wy-w[1])*k;w[2]+=(tz+uz*wy-w[2])*k}}
 // boost pads, grip in loops, steering in the air and bodywork touching the ground
 stunt(c,inp,dt,f){const S=c.s,F=f.F,T=f.T,R=c.R,v=c.v,w=c.w,p=c.p;F[0]=F[1]=F[2]=T[0]=T[1]=T[2]=0;const q=this.project(p[0],p[1],p[2],c.ti??-1);c.ti=q.i;c.tq=c.tq||{};c.tq.s=q.s;c.tq.t=q.t;c.tq.h=q.h;c.tq.f=q.f;
  const ux=R[1],uy=R[4],uz=R[7],fx=R[2],fy=R[5],fz=R[8];const on=!c.air&&Math.abs(q.h)<2.5&&q.f!==1;c.stick=Math.abs(q.h)<3&&Math.abs(q.t)<HALF+1&&q.f===2;c.airT=c.air?c.airT+dt:0;const m=S.m,N=q.N;const tor=(ax,ay,az,k)=>{T[0]+=ax*k;T[1]+=ay*k;T[2]+=az*k};
  c.bst=Math.max(0,(c.bst||0)-dt);if(on)for(const b of this.pads){const d=q.s-b.s0;if(d>0&&d<b.s1-b.s0&&Math.abs(q.t)<4.4){const vf=c.vf;if(vf>2){const a=vf<b.v?34:vf<b.v+14?9:0;F[0]+=fx*a*m;F[1]+=fy*a*m;F[2]+=fz*a*m;if(!c.bst)c.pad=1;c.bst=.5}}}
  // strips: each one shoves the car on; the way out of a loop is a slingshot, stronger with every strip hit
  if(c.stick){if(!c.wasSt){c.wasSt=1;c.sn=0;c.so=0;c.sk=null}if(c.sk&&(q.s<c.sk.s0-2||q.s>c.sk.s1+2))c.sk=null;for(const b of this.strips)if(q.s>b.s0&&q.s<b.s1&&Math.abs(q.t-b.t)<2.6&&c.sk!==b){c.sk=b;c.sn++;c.so=b.of;c.sb=.26;c.ev2=['strip',c.sn,b.of]}}
  else if(c.wasSt){c.wasSt=0;if(on&&c.vf>20){c.sb=.3+.09*c.sn;c.ev2=['sling',c.sn,c.so]}}
  if(c.sb>0){c.sb-=dt;if(c.vf<100){const a=36*m;F[0]+=fx*a;F[1]+=fy*a;F[2]+=fz*a}}
  if(c.stick){for(let e=0;e<3;e++)F[e]-=N[e]*m*(c.air?16:11);{const r2=w[0]*fx+w[1]*fy+w[2]*fz;const s2=N[0]*R[0]+N[1]*R[3]+N[2]*R[6];const a=this.g(this.N,q.i+3),b=this.g(this.N,q.i),dr=(a[0]-b[0])*R[0]+(a[1]-b[1])*R[3]+(a[2]-b[2])*R[6];tor(fx,fy,fz,S.I[0]*clamp((-dr/(3*STEP)*c.vf-r2)*9-s2*40,-40,40))}// hold the nose along the track; steering still moves the car sideways
   const L=q.L,tx=q.T;{const vl=v[0]*L[0]+v[1]*L[1]+v[2]*L[2],a=clamp((inp.steer*5.7-q.t)*(inp.steer?9:2.5)-vl*5.2,-46,46)*m;F[0]+=L[0]*a;F[1]+=L[1]*a;F[2]+=L[2]*a}const e=Math.atan2(fx*L[0]+fy*L[1]+fz*L[2],fx*tx[0]+fy*tx[1]+fz*tx[2]);const st=clamp(inp.steer*.09-clamp(q.t*.012,-.06,.06),-.12,.12),r=w[0]*ux+w[1]*uy+w[2]*uz;tor(ux,uy,uz,S.I[1]*clamp((st-e)*(Math.abs(e)>.2?70:34)-r*8,-44,44))}
  if(c.air&&c.airT>.06&&!c.stick){const sp=Math.hypot(v[0],v[1],v[2]);if(sp>6){const k=1/sp;const dx=v[0]*k,dy=v[1]*k,dz=v[2]*k;// nose follows the flight path, wheels turn towards the landing
     const ex=fy*dz-fz*dy,ey=fz*dx-fx*dz,ez=fx*dy-fy*dx;const gx=uy*N[2]-uz*N[1],gy=uz*N[0]-ux*N[2],gz=ux*N[1]-uy*N[0];const I=S.I[1];const A=5.5,B=8,D=4.2;T[0]+=I*(ex*A+gx*B-w[0]*D);T[1]+=I*(ey*A+gy*B-w[1]*D+inp.steer*1.6);T[2]+=I*(ez*A+gz*B-w[2]*D);
     const a=inp.steer*5*m;F[0]+=R[0]*a;F[1]+=R[3]*a;F[2]+=R[6]*a}}
  // never let it roll onto its roof: past a steep lean something pushes it back onto its wheels
  if(!c.stick&&Math.abs(q.h)<30){const up=ux*N[0]+uy*N[1]+uz*N[2];if(up<.82){let gx=uy*N[2]-uz*N[1],gy=uz*N[0]-ux*N[2],gz=ux*N[1]-uy*N[0],l=Math.hypot(gx,gy,gz);if(l<.05){gx=fx;gy=fy;gz=fz;l=1}const k=S.I[1]*(14+34*(.82-up))/l,wy=w[0]*ux+w[1]*uy+w[2]*uz,D=S.I[1]*5;T[0]+=gx*k-(w[0]-ux*wy)*D;T[1]+=gy*k-(w[1]-uy*wy)*D;T[2]+=gz*k-(w[2]-uz*wy)*D}}
  if(c.air||ux*N[0]+uy*N[1]+uz*N[2]<.7){for(const[bx,by,bz]of BODY){const rx=R[0]*bx+R[1]*by+R[2]*bz,ry=R[3]*bx+R[4]*by+R[5]*bz,rz=R[6]*bx+R[7]*by+R[8]*bz;const x=p[0]+rx,y=p[1]+ry,z=p[2]+rz;const o=this.project(x,y,z,c.ti);let h,n;if(o.f!==1&&Math.abs(o.t)<HALF+.4&&o.h>-1.2){h=o.h;n=o.N}else{h=y-this.height(x,z);n=UP}if(h>0||h<-3)continue;
    const vx=v[0]+w[1]*rz-w[2]*ry,vy=v[1]+w[2]*rx-w[0]*rz,vz=v[2]+w[0]*ry-w[1]*rx,vn=vx*n[0]+vy*n[1]+vz*n[2];const J=clamp(-h*90000-vn*7000,0,70000);const vt=Math.hypot(vx,vy,vz)+.5,g=J*.45/vt;const gx=n[0]*J-vx*g,gy=n[1]*J-vy*g,gz=n[2]*J-vz*g;F[0]+=gx;F[1]+=gy;F[2]+=gz;T[0]+=ry*gz-rz*gy;T[1]+=rz*gx-rx*gz;T[2]+=rx*gy-ry*gx;if(vn<-3&&-vn*.6>c.hit)c.hit=-vn*.6}}}
 // barriers on both sides of the deck
 walls(c,dt){const S=c.s,R=c.R,p=c.p,v=c.v,w=c.w;c.scrape=0;c.wallT=Math.max(0,(c.wallT||0)-dt);const[bf,bb,hw]=S.box;for(let i=0;i<4;i++){const a=i<2?bf:-bb,b=i%2?hw:-hw;const rx=R[0]*b+R[2]*a,ry=R[3]*b+R[5]*a,rz=R[6]*b+R[8]*a;const o=this.project(p[0]+rx,p[1]+ry,p[2]+rz,c.wh[i].hint);if(o.h<-1.3||o.h>(c.air?90:3))continue;const E=HALF-.2,rp=this.rI[o.i]>=0&&!o.f?this.ramp(o):null;let d=Math.abs(o.t)-E,s=-Math.sign(o.t);if(rp&&rp.H>.5&&o.h<rp.H-.12&&c.wh[i].rk!==rp.k){const e=Math.abs(o.t)-(Math.abs(rp.r.t)-rp.r.hw);if(e>0&&d<=0&&o.t*rp.r.t>0){s=-Math.sign(rp.r.t);d=e}}if(d<=0||d>(c.air?40:7))continue;const nx=o.L[0]*s,ny=o.L[1]*s,nz=o.L[2]*s,k=Math.min(d*.6,.5);if(o.h<1.6&&o.f!==1){c.wallT=.25;if(i<2)c.wn=[nx,ny,nz,...o.T]}
   p[0]+=nx*k;p[1]+=ny*k;p[2]+=nz*k;const vx=v[0]+w[1]*rz-w[2]*ry,vy=v[1]+w[2]*rx-w[0]*rz,vz=v[2]+w[0]*ry-w[1]*rx,vn=vx*nx+vy*ny+vz*nz;if(vn>=0)continue;const ux=R[1],uy=R[4],uz=R[7];const cr=(x,y,z)=>(ry*z-rz*y)*ux+(rz*x-rx*z)*uy+(rx*y-ry*x)*uz;const rn=cr(nx,ny,nz),K=1/S.m+rn*rn/S.I[1],j=-1.2*vn/K;const tx=o.T[0],ty=o.T[1],tz=o.T[2],vt=vx*tx+vy*ty+vz*tz,rt=cr(tx,ty,tz),jt=clamp(-vt/(1/S.m+rt*rt/S.I[1]),-.16*j,.16*j);
   v[0]+=(nx*j+tx*jt)/S.m;v[1]+=(ny*j+ty*jt)/S.m;v[2]+=(nz*j+tz*jt)/S.m;const q=(rn*j+rt*jt)/S.I[1];w[0]+=ux*q;w[1]+=uy*q;w[2]+=uz*q;c.scrape=Math.max(c.scrape,Math.abs(vt));if(-vn>c.hit)c.hit=-vn}}
 // stand a car on the road at distance s, t metres left of the middle
 stand(c,s,t=0){const a=this.at(s),h=Math.atan2(a.T[0],a.T[2]);c.place(a.p[0]+a.L[0]*t,a.p[1]+a.L[1]*t,a.p[2]+a.L[2]*t,h,Math.asin(clamp(a.T[1],-1,1)));c.p[1]+=.05;for(const w of c.wh)w.hint=a.i;c.ti=a.i;return a}
 // last safe place before s: never inside a gap, a loop or a roll, and with room to build speed again
 safe(s){let r=s-6;for(const f of this.feat){const d=((s-f.s0)%this.len+this.len)%this.len;const L=f.s1-f.s0;if(!['helix','swerve','waves','tunnel'].includes(f.t)&&d<L+4&&!(f.t==='jump'&&d>f.lip-f.s0+JUMP.gap+8))r=f.s0-95}return((r%this.len)+this.len)%this.len}
 // where a car carries on after R or a roll: right where it is, unless that is inside a loop, a corkscrew or a gap
 spot(s,t=0){for(const f of this.feat){const d=((s-f.s0)%this.len+this.len)%this.len,L=f.s1-f.s0;if((f.t==='loop'||f.t==='roll')&&d<L)return{s:f.s0-14,t:0,v:50};if(f.t==='jump'){const a=f.lip-f.s0;if(d>a-14&&d<a+JUMP.gap+10)return{s:f.lip+JUMP.gap+14,t:0,v:16}}}return{s,t:clamp(t,-HALF+2.4,HALF-2.4),v:0}}
 slot(k){return this.s0-7-Math.floor(k/2)*8}
}
const UP=[0,1,0],BODY=[[.7,.72,.5],[-.7,.72,.5],[.65,.72,-.9],[-.65,.72,-.9],[.85,-.12,2.1],[-.85,-.12,2.1],[.85,-.08,-2],[-.85,-.08,-2]];
// Computer driver for tests, pace ghosts and rolling to a stop after the flag
export class RingDriver{
 constructor(r,c,skill=1){this.r=r;const n=r.n,V=this.V=new Float64Array(n);const a=c.s.mu[0]*G*.8*skill;for(let i=0;i<n;i++){let k=0;for(let j=-2;j<=2;j++)k=Math.max(k,Math.abs(r.K[(i+j+n)%n]));V[i]=r.F[i]===2?68:Math.min(68,Math.sqrt(a*(1+1.2*Math.max(0,1-r.N[i*3+1])*6)/Math.max(k,1e-4)))}for(let l=0;l<2;l++)for(let i=n-1;i>=0;i--)V[i]=Math.min(V[i],Math.sqrt(V[(i+1)%n]**2+2*7*STEP))}
 input(c){const r=this.r,o=r.project(c.p[0],c.p[1],c.p[2],c.ti??-1),i=o.i,sp=c.speed,la=7+sp*.4;const A=r.at(o.s+la),d=[A.p[0]-c.p[0],A.p[1]-c.p[1],A.p[2]-c.p[2]],R=c.R;const x=d[0]*R[0]+d[1]*R[3]+d[2]*R[6],z=d[0]*R[2]+d[1]*R[5]+d[2]*R[8];const e=Math.atan2(x,Math.max(z,1));const lim=Math.min(c.s.steer,Math.atan((c.s.wb[0]+c.s.wb[1])*13/Math.max(sp*sp,9))+.185);const v=this.V[(i+2)%r.n];
  return{steer:c.air?0:clamp(e*1.9/lim*.55,-1,1),throttle:sp<v?clamp((v-sp)*.6,.15,1):0,brake:sp>v+.8?clamp((sp-v)*.35,0,1):0,hb:false,analog:true}}}
