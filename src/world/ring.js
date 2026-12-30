// Closed stunt circuits. A lap is a chain of frames (position, forward, up, left) every 2 m, so the road can climb, bank, roll and go upside down.
import {LAND} from './landforms.js';import {clamp,lerp,smooth,fbm,ridge} from '../core/util.js';const NOISE={fbm,ridge,smooth,lerp};
import {FALL} from '../sim/car.js';import {FAR_TRACKS} from './newtracks.js';import {setMovers,place,knock,dodge} from './movers.js';
export const STEP=2,HALF=8.5;
// the sides of a loop: up to SAFE the car keeps its line, beyond it slides outwards by itself, slowly at the bottom and faster the more the road leans, and at EDGE the outer wheels are off the road and it falls
export const SAFE=5.6,EDGE=7.9,slip=t=>{const o=Math.abs(t)-SAFE;return o>0?Math.sign(t)*(1.5+o*2.5):0};
// the car keeps the line it is on. Steering moves that line over, and so does the slippery edge when nobody steers back. Gives the sideways push
export const lane=(c,t,vl,st,up,dt)=>{const u=up<.8?Math.abs(st)>.15&&st*t<0?0:slip(t)*Math.min(1,(.8-up)*1.1):0,go=c.lgo=st*6.5+u;c.ln=c.wasLn?c.ln+go*dt:t;c.wasLn=1;if(Math.abs(c.ln-t)>3)c.ln=t+Math.sign(c.ln-t)*3;return(c.ln-t)*26+(go-vl)*9};
const G=9.81;
// corners: [x, z, radius, bank deg, height]. on: things placed on the straight that leaves a corner, at metres from its start.
export const CIRCUITS=[
 {id:'skyline',name:'Skyline Spiral',laps:2,cols:'single',masts:1,hill:{a:95,b:12,f:.0031},text:'Jump, climb two turns round the tower, then fall off the ridge into the tunnel.',seed:3.1,
  c:[[0,-360,80,18,3],[0,520,80,20,3],[480,520,70,20,36],[470,215,46,10,36],[320,150,46,10,35],[250,-25,50,12,35],[430,-130,60,16,35],[960,-130,90,34,4],[960,-520,80,30,4],[260,-500,70,18,3]],
  on:{0:[['swerve',85,2,6],['pad',262,54],['jump',292]],1:[['helix',70,2,-1]],3:[['kick',30]],6:[['drop',40,175],['tunnel',245,110]],7:[['pad',6,46]],8:[['pad',40,52],['roll',90,2]]}},
 {id:'lagoon',name:'Lagoon Flyer',laps:2,cols:'single',look:'coast',hill:{sea:.10},text:'Fly from island to island, cross your own road on the bridge and ride the sea wall sideways.',seed:9.4,
  c:[[0,-430,95,20,3],[0,420,85,24,4],[-300,470,80,26,6],[-340,230,70,20,14],[430,230,80,24,14],[470,-50,70,20,7],[770,-70,80,24,4],[790,-460,90,0,4]],
  on:{0:[['pad',90,55],['pad',128,58],['mega',155,40]],3:[['high',30,190,-1],['swerve',300,3,7]],6:[['pad',10,50],['wall',150,292,1]],7:[['pad',110,50],['jump',140],['pad',430,46],['kick',470]]}},
 {id:'twins',name:'Twin Loops',laps:2,look:'autumn',hill:{y:.85,a:120},text:'A small loop, then two big ones side by side without a break. Climb through the wood and dive back down.',seed:5.7,
  c:[[0,-370,70,16,4],[0,360,70,16,4],[200,440,60,14,9],[320,260,50,12,15],[240,60,46,12,21],[400,-60,50,14,25],[560,70,50,16,25],[700,-90,60,24,24],[660,-500,80,34,6],[240,-460,50,12,5]],
  on:{0:[['pad',75,48],['loop',125,38],['pad',255,56],['coil',300,2,1,27],['kick',440]],4:[['kick',14]],7:[['drop',30,165]],8:[['tunnel',50,90],['pad',160,46],['kick',180]]}},
 {id:'docks',name:'Harbor Docks',laps:2,place:'docks',text:'Slide between the containers, race out round the ship and leap back over the water.',seed:2.2,quay:408,
  c:[[0,-250,30,0,2.6],[0,300,50,6,2.6],[130,310,34,0,2.6],[135,170,28,0,2.6],[250,165,28,0,2.6],[255,265,40,0,2.6],[545,265,60,12,7],[625,-250,60,14,7],[130,-250,40,0,2.6],[130,-95,30,0,2.6],[255,-90,30,0,2.6],[255,45,28,0,2.6],[62,45,28,0,2.6],[62,-250,30,0,2.6]],
  on:{0:[['high',95,170,1],['pad',330,50]],6:[['pad',20,48],['swerve',90,3,7]],7:[['pad',0,54],['jump',22,38]],8:[['kick',10]],12:[['kick',90]]}},
 {id:'works',name:'Industrial Circuit',laps:2,cols:'steel',masts:1,place:'works',text:'Corkscrew through the inside of a giant pipe, then short corners under the plant.',seed:7.9,
  c:[[0,-270,40,6,2.6],[0,340,46,6,2.6],[115,350,36,0,2.6],[130,190,28,0,2.6],[235,170,28,0,2.6],[255,335,36,4,2.6],[400,335,46,8,2.6],[400,65,34,0,2.6],[290,40,28,0,2.6],[285,-75,28,0,2.6],[405,-95,34,0,2.6],[405,-280,44,8,2.6],[205,-280,34,0,2.6],[190,-125,28,0,2.6],[95,-115,26,0,2.6],[85,-270,38,0,2.6]],
  on:{0:[['kick',74],['pad',176,54],['roll',205,2,2]],6:[['high',8,170,-1]],11:[['tunnel',14,90]],12:[['kick',2]]}},
 {id:'crown',name:'Triple Crown',laps:2,cols:'single',look:'blossom',hill:{y:.9,a:150},text:'Over the hills, a long jump, then three loops along the ridge. The last one is 140 metres tall.',seed:7.3,
  c:[[0,-430,85,22,4],[0,540,90,26,6],[260,650,70,16,12],[420,490,50,12,18],[560,630,50,12,24],[810,600,80,26,28],[810,-400,90,34,28],[530,-400,60,16,28],[480,-90,55,14,28],[240,-60,55,14,28],[185,-430,80,24,5]],
  on:{0:[['waves',95,3],['pad',330,57],['mega',365]],5:[['pad',12,50],['loop',75,36],['pad',190,54],['loop',240,58],['pad',400,60],['loop',470,140,1]],8:[['kick',20]],9:[['drop',24,185]]}},
 {id:'pier',name:'Midnight Pier',laps:2,cols:'pile',masts:1,place:'docks',text:'Timber boards over black water. Lean on the wall of the great turn, then jump back to the quay.',seed:3.7,quay:408,
  c:[[470,-345,48,10,4],[470,330,60,14,4],[770,330,90,0,5],[770,30,44,6,5],[610,5,44,6,8],[600,-140,44,6,8],[765,-170,44,8,6],[765,-460,75,20,5],[165,-450,60,12,3],[165,-235,38,4,3],[285,-220,34,4,3],[300,-335,34,4,3]],
  on:{0:[['waves',110,3],['pad',330,50],['kick',370]],1:[['pad',6,46],['wall',74,287,1]],3:[['kick',4]],7:[['pad',116,54],['jump',148,40]]}},
 {id:'foundry',name:'Foundry Drop',laps:2,cols:'steel',place:'works',text:'Climb over the plant, fall off the top and shoot through the tunnel into a corkscrew.',seed:6.6,
  c:[[0,-390,56,12,4],[0,330,54,12,4],[170,350,42,8,11],[190,165,36,6,18],[330,150,36,6,25],[350,335,42,8,31],[530,340,60,20,38],[530,-440,60,16,5],[365,-430,50,8,5],[345,-150,40,6,5],[205,-140,40,6,5],[185,-390,56,10,4]],
  on:{0:[['pad',100,52],['jump',130],['pad',425,50],['kick',455]],6:[['drop',20,190],['tunnel',225,130],['pad',372,50],['roll',405]],8:[['high',18,150,1]]}},
 {id:'neon',name:'Neon Heights',laps:2,cols:'single',neon:'city',text:'Three loops in one go between the towers, straight into a corkscrew, then over the flyover and back underneath it.',seed:4.1,
  c:[[0,-300,60,14,4],[0,530,70,16,5],[250,530,70,16,15],[250,160,60,14,22],[640,160,70,20,22],[640,490,60,16,22],[430,490,50,16,22],[430,-300,60,14,5]],
  on:{0:[['pad',95,56],['coil',150,3,1,20],['roll',255,2],['pad',560,50]],2:[['kick',60]],6:[['drop',20,175],['pad',330,50],['jump',362]],7:[['swerve',70,2,6]]}},
 {id:'tide',name:'Midnight Tide',laps:2,cols:'single',neon:'sea',text:'Glowing road over black water. Lean through the great turn, climb, then two turns down to the waves.',seed:8.8,
  c:[[0,-370,80,18,5],[0,400,80,0,6],[570,400,80,20,28],[570,60,60,16,30],[930,60,60,16,5],[930,-370,90,30,5]],
  on:{0:[['swerve',85,3,7],['pad',380,50],['wall',540,266,-1]],1:[['kick',150]],3:[['helix',70,2,-1]],4:[['waves',24,3]],5:[['pad',50,50],['jump',80],['pad',385,52],['roll',430,2]]}},
 {id:'canyon',name:'Redrock Canyon',laps:2,theme:'desert',text:'Ride a canyon wall sideways, sweep through giant bowls, then let a loop throw you across the gorge.',seed:12.3,
  c:[[0,-450,95,38,9],[0,450,95,42,9],[400,540,70,20,13],[560,260,60,15,18],[430,70,48,12,20],[640,-40,62,22,19],[900,470,90,42,17],[960,-500,105,46,9],[480,-540,60,12,8],[400,-280,48,10,9],[250,-270,48,10,9],[205,-480,55,14,9]],
  on:{0:[['pad',90,52],['wall',135,220,1],['pad',425,54],['kick',480]],1:[['swerve',50,2,7]],2:[['high',20,150,-1]],6:[['pad',62,56],['loop',100,52,1],['mega',172]],7:[['waves',50,2]],8:[['kick',20]]}},
 {id:'frost',name:'Frostbite Peak',laps:2,theme:'snow',text:'Climb the frozen switchbacks, watch for ice, then dive off the peak and jump the glacier.',seed:15.8,
  c:[[0,-650,75,24,6],[0,340,70,22,10],[170,410,45,12,16],[245,240,40,10,22],[390,250,40,10,28],[430,440,50,16,34],[640,470,72,28,40],[710,190,60,14,40],[560,50,46,12,40],[730,-70,55,18,40],[800,-760,95,45,7],[400,-790,60,14,7],[330,-550,46,10,8],[200,-540,46,10,8],[160,-690,46,12,6]],
  on:{0:[['pad',110,52],['over',155,300],['pad',520,54],['kick',580]],1:[['ice',30,60]],5:[['ice',30,70]],9:[['drop',30,200],['pad',242,54],['jump',268]],10:[['ice',90,80]],11:[['waves',20,1]]}},
 {id:'caldera',name:'Violet Caldera',laps:2,theme:'ember',text:'Lean out over the lava on the crater wall, tip over into a slanted loop and dive through the rock.',seed:19.1,
  c:[[0,-430,85,32,9],[0,520,85,34,9],[290,590,72,26,14],[440,370,60,20,20],[660,410,72,28,24],[790,150,72,28,26],[620,-20,50,14,22],[800,-180,64,24,18],[760,-560,95,46,10],[390,-500,58,14,9],[310,-270,46,10,9],[175,-280,46,10,9],[150,-450,48,14,9]],
  on:{0:[['pad',90,54],['wall',130,210,-1],['pad',390,56],['lean',440,88,-1,45]],4:[['swerve',30,2,6]],7:[['tunnel',50,110],['pad',170,48]],8:[['kick',50]],9:[['swerve',10,2,6]]}},
 {id:'cloud',name:'Cloud Nine',laps:2,theme:'sky',text:'A road in the sky. The longest jump of all, two loops that lean apart like wings, a stretch upside down and a drop through the clouds.',seed:23.5,
  c:[[0,-740,110,48,16],[0,540,110,50,16],[440,570,92,40,21],[450,230,60,16,27],[660,170,62,18,33],[730,500,85,36,38],[1060,480,110,50,42],[1060,-600,110,50,14],[630,-600,70,22,14],[570,-330,55,14,15],[340,-310,55,14,15],[285,-770,70,22,15]],
  on:{0:[['pad',62,54],['pad',100,58],['mega',125],['pad',488,56],['wings',545,62,1,42]],1:[['swerve',30,2,7]],6:[['pad',10,54],['over',50,320],['drop',420,190],['pad',640,52],['kick',690]],7:[['waves',40,2]],9:[['swerve',10,1,6]]}}];
// tracks made by players (game/mytrack.js) are added here while the game runs
const MINE=new Map();export const addCircuit=d=>MINE.set(d.id,d),circuitOf=id=>CIRCUITS.find(c=>c.id===id)||MINE.get(id);
const hump=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// a jump face is a curve that gets steeper up to the lip
const lip=t=>t*t*(1.55-.55*t);
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=1/Math.hypot(...a);return[a[0]*l,a[1]*l,a[2]*l]};
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10)};
export const JUMP={th:.17,up:40,hold:44,v:50,gap:30,land:128},WAVE=66,SWERVE=74,MEGA={th:.22,up:60,hold:36,v:50,gap:46,land:170},KICK={th:.11,up:28,hold:3,v:42,s:.0908,land:46},RAMP={len:15,h:1.65,hw:2.32},DECK={up:26,h:1.7,hw:2.45,t:5.85};
// a drop: over the edge, steep, then a long soft bottom. 0..1 along it gives 0..1 of the height
export const dive=u=>{u=clamp(u,0,1);const A=.33,B=.50,q=.585;return(u<A?u*u/(2*A):u<B?A/2+u-A:A/2+B-A+(1-B)/2-(1-u)**2/(2*(1-B)))/q};
// Shapes that are built as one piece in their own axes (x along the road, y up, z left) and then set down on the straight. Each gives points, ups and how far on it ends.
//  loop:  an upright loop of any height with a straight way in and out.      ['loop',at,height,side]
//  coil:  several turns side by side, like a spring lying across the road.   ['coil',at,turns,side,radius]
//  lean:  the road rolls onto one side and the whole loop stands at a slant. ['lean',at,height,side,degrees]
//  wings: a loop leaning one way, then over to the other side for a second.  ['wings',at,height,side,degrees]
export const SHAPES=['loop','coil','lean','wings'];const LANE=22,AX=4.6,TIP=78;
export function shape(q){const P=[],U=[],sd=q.g||1,al=(q.h||40)*Math.PI/180;let x=0,y=0,z=0,a=0;const at=()=>[0,Math.cos(a),Math.sin(a)],put=(p,u)=>{P.push(p);U.push(u)};
 // tip the road over about a line at roof height, so the car stays where it is
 const tip=(b,L)=>{const a0=a,y0=y+AX*Math.cos(a),z0=z+AX*Math.sin(a);for(let j=0;j<L;j++){a=lerp(a0,b,ease(0,1,(j+1)/L));const u=at();x++;y=y0-AX*u[1];z=z0-AX*u[2];put([x,y,z],u)}};
 // ph(j) is how far round the car is after j of m metres. Meanwhile the road moves w metres sideways, so it never meets itself
 const turn=(m,ph,w,part)=>{const u=at(),x0=x,y0=y,z0=z;let f=0,h=0;for(let j=1;j<=m;j++){const c=ph(j-.5),e=ph(j);f+=Math.cos(c);h+=Math.sin(c);const v=part?part(j,e):ease(0,1,j/m);put([x0+f,y0+h*u[1],z0+h*u[2]+w*v],[-Math.sin(e),u[1]*Math.cos(e),u[2]*Math.cos(e)])}x=x0+f;y=y0+h*u[1];z=z0+h*u[2]+w};
 const loop=(H,w)=>{const m=Math.round(H*3.83);turn(m,j=>Math.PI*(1-Math.cos(Math.PI*j/m)),w)};
 if(q.t==='loop')loop(q.v,sd*LANE);
 if(q.t==='coil'){const n=q.v,R=q.h||24,e=R*3.4,m=Math.round(2*Math.PI*n*R+e),A=[0];for(let j=0;j<m*2;j++){const c=(j+.5)/2;A.push(A[j]+.5*smooth(0,e,c)*smooth(0,e,m-c))}const k=2*Math.PI*n/A[m*2];turn(m,j=>A[Math.round(j*2)]*k,sd*n*LANE,(j,p)=>p/(2*Math.PI*n))}
 if(q.t==='lean'){tip(sd*al,TIP);loop(q.v,sd*LANE/Math.cos(al));tip(0,TIP)}
 if(q.t==='wings'){tip(sd*al,TIP);loop(q.v,sd*LANE/Math.cos(al));tip(-sd*al,TIP*1.7);loop(q.v,-sd*LANE/Math.cos(al));tip(0,TIP)}
 return{P,U,x:Math.round(x),z}}
// heights written down piece by piece: hz.A has both ends of every bend, hz.G [length, height, [[from, to, metres up, kind], ...]] of every straight
const RISE={s:u=>u*u*(3-2*u),d:u=>dive(u),x:u=>u>0?1:0,l:u=>u};
export const heights=({A,G})=>(i,k,u)=>{if(!k)return lerp(A[i][0],A[i][1],u);const g=G[i],x=u*g[0];let y=g[1];for(const[a,b,v,q]of g[2])y+=v*(q==='x'?(x>a?1:0):RISE[q](clamp((x-a)/(b-a),0,1)));return y};
for(const d of FAR_TRACKS)CIRCUITS.push(Object.assign(d,{hy:heights(d.hz)}));
function plan(d){const hy=d.hy; // flat outline: straights joined by arcs, 1 m samples, softened so steering never has to jump
 const n=d.c.length,P=[],B=[],Y=[],edge=[];for(let i=0;i<n;i++){const a=d.c[(i+n-1)%n],c=d.c[i],b=d.c[(i+1)%n];const u=nrm([c[0]-a[0],0,c[1]-a[1]]),v=nrm([b[0]-c[0],0,b[1]-c[1]]);const ang=Math.acos(clamp(dot(u,v),-1,1)),sg=Math.sign(u[2]*v[0]-u[0]*v[2]),R=c[2],q=R*Math.tan(ang/2);
  const s=[c[0]-u[0]*q,0,c[1]-u[2]*q],l=[u[2]*sg,0,-u[0]*sg],o=add(s,l,R),m=Math.max(2,Math.round(R*ang));for(let k=0;k<m;k++){const t=ang*k/m;P.push(add(add(o,l,-R*Math.cos(t)),u,R*Math.sin(t)));B.push(sg*c[3]*Math.PI/180);Y.push(hy?hy(i,0,k/m):c[4])}
  const e=[c[0]+v[0]*q,0,c[1]+v[2]*q],nx=d.c[(i+1)%n],w=nrm([d.c[(i+2)%n][0]-nx[0],0,d.c[(i+2)%n][1]-nx[1]]),q2=nx[2]*Math.tan(Math.acos(clamp(dot(v,w),-1,1))/2),L=Math.hypot(nx[0]-c[0],nx[1]-c[1])-q-q2;edge[i]={i0:P.length,L};const mm=Math.round(L);for(let k=0;k<mm;k++){P.push(add(e,v,L*k/mm));B.push(0);Y.push(hy?hy(i,1,k/mm):lerp(c[4],nx[4],smooth(0,1,k/mm)))}}
 // a spiral changes height by itself, so its straight stays level on both sides
 if(!hy)for(const k in d.on)for(const[t,at,v]of d.on[k])if(t==='helix'||t==='drop'){const e=edge[k],mm=Math.round(e.L),ya=d.c[k][4],yb=d.c[(+k+1)%n][4];for(let j=0;j<mm;j++)Y[e.i0+j]=j<at?ya:t==='drop'?lerp(ya,yb,dive((j-at)/v)):yb}
 const N=P.length,soft=(A,r)=>{const o=[];for(let i=0;i<N;i++){let s=0;for(let j=-r;j<=r;j++)s+=A[(i+j+N)%N];o.push(s/(2*r+1))}return o};let X=P.map(p=>p[0]),Z=P.map(p=>p[2]);for(let k=0;k<2;k++){X=soft(X,9);Z=soft(Z,9)}
 const Ys=soft(soft(Y,16),12);for(const k in d.on)for(const[t,at]of d.on[k])if(t==='helix')for(let j=-40;j<40;j++){const e=edge[k].i0+at,q=e+j;Ys[q]=j<0?Y[e-1]:Y[e+1]}
 return{N,X,Z,B:soft(soft(B,14),10),Y:Ys,Y0:Y,edge}}
export class Ring{
 // plan: only the line of the road, without the ground around it (quick, for the track maker)
 constructor(d,plan1){this.def=d;this.id=d.id;this.name=d.name;const b=plan(d),N=b.N,mod=i=>((i%N)+N)%N;this.pads=[];
  const items=[];for(const k in d.on)for(const[t,at,v,g,h]of d.on[k])items.push({t,i:b.edge[k].i0+at,v,g,h,at,E:b.edge[k],L:b.edge[k].L-at});items.sort((a,b)=>a.i-b.i);this.items=items;
  const off=new Float64Array(N),dy=new Float64Array(N),gap=new Uint8Array(N),bk=new Float64Array(N);
  for(const q of items){if(q.t==='swerve'){const n=q.v,A=q.g,L=n*SWERVE;q.end=L;q.lip=0;for(let j=0;j<=L;j++){const h=Math.min(n-1,Math.floor(j/SWERVE)),e=ease(0,30,j)*(1-ease(L-30,L,j)),a=A*(h%2?-1:1)*(1-.22*((h*7+d.id.length*3)%3)/2),w=Math.PI/SWERVE;off[mod(q.i+j)]+=a*e*Math.sin(w*j-h*Math.PI);bk[mod(q.i+j)]-=a*e*Math.sin(w*j-h*Math.PI)*w*w*7}}
   if(q.t==='waves'){q.end=q.v*WAVE;q.lip=0;for(let j=0;j<=q.end;j++)dy[mod(q.i+j)]+=.85*(1-Math.cos(2*Math.PI*j/WAVE))}
   if(q.t==='kick'){/* a rounded crest without an edge: slow cars roll over it, quick ones float */const K=KICK,c=14.5/(K.v*K.v),D=(K.th+K.s)/c;q.lip=K.up+K.hold;q.end=Math.round(q.lip+D+K.land);let h=0;for(let j=0;j<=q.end;j++){dy[mod(q.i+j)]+=Math.max(0,h);h+=j<K.up?K.th*ease(0,K.up,j):j<q.lip?K.th:j<q.lip+D?K.th-c*(j-q.lip):-K.s*(1-ease(0,K.land,j-q.lip-D))}}
   if(q.t==='tunnel'||q.t==='drop'||q.t==='high'){q.end=q.v;q.lip=0}
   // these end some lanes to the side. The whole straight runs at a slight angle to make up for it, so the way in and out is dead straight
   if(SHAPES.includes(q.t)){const o=q.o=shape(q),L=Math.floor(q.E.L),r=60,k=o.z/(L-r);let y=0;for(let j=0;j<=L;j++){off[mod(q.E.i0+j)]+=(j>q.at+o.x/2?o.z:0)-y*k;y+=ease(0,r,j)*(1-ease(L-r,L,j))}if(q.t==='lean'||q.t==='wings')for(let j=-90;j<=o.x+90;j++)dy[mod(q.i+j)]+=5.2*ease(-90,0,j)*(1-ease(o.x,o.x+90,j))}
   if(q.t==='wall'||q.t==='over'){/* the road's edges dip while it turns over, so the whole piece stands higher */const L=q.v;for(let j=-72;j<=L+72;j++)dy[mod(q.i+j)]+=4.4*ease(-72,0,j)*(1-ease(L,L+72,j))}
   if(q.t==='jump'||q.t==='mega'){const J=q.J={...(q.t==='mega'?MEGA:JUMP),...(q.v?{gap:q.v}:{})},D=2*J.th*J.v*J.v/FALL;let h=0,sl=0;const top=J.th*(J.up/2+J.hold),flat=(top-J.th*J.land/2)/J.th;q.lip=J.up+J.hold;q.end=q.lip+D+flat+J.land;for(let j=0;j<=q.end;j++){sl=j<J.up?J.th*ease(0,J.up,j):j<q.lip?J.th:j<q.lip+D?J.th*(1-2*(j-q.lip)/D):j<q.lip+D+flat?-J.th:-J.th*(1-ease(0,J.land,j-q.lip-D-flat));dy[mod(q.i+j)]+=h;h+=sl;if(j>q.lip&&j<q.lip+J.gap)gap[mod(q.i+j)]=1}q.rest=h}}
  const C=[],U=[],F=[],T=[];const at=(i,o=0)=>{const j=mod(i),a=mod(i-1),c=mod(i+1);const t=nrm([b.X[c]-b.X[a],0,b.Z[c]-b.Z[a]]),l=[t[2],0,-t[0]];const y=b.Y[j]+dy[j];return{p:[b.X[j]+l[0]*(off[j]+o),y,b.Z[j]+l[2]*(off[j]+o)],l,t,b:b.B[j]+bk[j]}};
  const put=(p,u,f=0)=>{C.push(p);U.push(u);F.push(f)};const plain=(i,o=0)=>{const a=at(i,o);put(a.p,add([0,Math.cos(a.b),0],a.l,Math.sin(a.b)),gap[mod(i)])};
  let i=0,k=0;while(i<N){const q=items[k];if(q&&i>=q.i){k++;q.s=C.length;if(q.t==='pad'||q.t==='mv'){q.C=C.length;continue}if(q.t==='ice'){q.C=C.length;q.end=q.v;q.lip=0;continue}if(['jump','mega','swerve','waves','tunnel','kick','drop','high'].includes(q.t)){q.C=C.length;continue}
    if(q.o){const o=q.o,a=at(i).p,b=at(i-3).p,e=at(i+o.x).p,t=nrm([a[0]-b[0],0,a[2]-b[2]]),l=[t[2],0,-t[0]],W=v=>add(add([0,v[1],0],t,v[0]),l,v[2]),m=o.P.length,rest=add(e,add(a,W(o.P[m-1])),-1);q.C=C.length;put(a,[0,1,0],2);for(let j=0;j<m;j++)put(add(add(a,W(o.P[j])),rest,ease(0,1,(j+1)/m)),W(o.U[j]),2);q.e=C.length;i+=o.x+1;continue}
    const a=at(i);
    // roll: right round. wall: up on its side, along, and down again (g is the side). over: half a turn, along upside down, the other half
    if(q.t==='roll'||q.t==='wall'||q.t==='over'){const tn=q.v||1,L=q.t==='roll'?tn>1?265:175:q.v,r=4.6;q.C=C.length;for(let j=0;j<=L;j++){const g=at(i+j),u0=j/L,e0=.24;const f=q.t==='wall'?q.g*1.40*ease(0,.34,u0)*(1-ease(.66,1,u0)):q.t==='over'?Math.PI*(ease(0,.36,u0)+ease(.64,1,u0)):2*Math.PI*tn*(u0<e0?u0*u0/(2*e0):u0>1-e0?1-e0-(1-u0)**2/(2*e0):u0-e0/2)/(1-e0);const u=add([0,Math.cos(f),0],g.l,Math.sin(f));put(add(add(g.p,[0,1,0],r),u,-r),u,2)}q.e=C.length;i+=L+1;continue}
    if(q.t==='helix'){const y0=b.Y0[mod(q.i-1)],y1=b.Y0[mod(q.i+1)];a.p[1]=y0;const up=y1-y0,tn=q.v||1,sd=q.g||1,m=Math.round(328*tn+62),L=m,e=62/m;let x=0,z=0,h=0;const area=1-e,ks=2*Math.PI*tn/(L*area);q.C=C.length;const bank=.36;for(let j=0;j<=m;j++){const w=ease(0,e,j/m)*(1-ease(1-e,1,j/m));const f=nrm(add([0,0,0],a.t,Math.cos(h)));const l=add([a.l[0]*sd*Math.cos(h),0,a.l[2]*sd*Math.cos(h)],a.t,-Math.sin(h));put([a.p[0]+a.t[0]*x+a.l[0]*z*sd,a.p[1]+up*lerp(j/m,ease(0,1,j/m),tn>1?.25:1),a.p[2]+a.t[2]*x+a.l[2]*z*sd],add([0,Math.cos(bank*w),0],l,Math.sin(bank*w)),0);h+=w*ks*L/m;x+=Math.cos(h)*L/m;z+=Math.sin(h)*L/m}q.e=C.length;i+=Math.round(x)+1;continue}}
   plain(i);i++}
  // the joins left by loops and spirals are smoothed, then everything is resampled evenly
  const M=C.length,wr=j=>((j%M)+M)%M;let Q=C;for(let r=0;r<3;r++)Q=Q.map((p,j)=>{const a=Q[wr(j-1)],c=Q[wr(j+1)];return[0,1,2].map(v=>(a[v]+2*p[v]+c[v])/4)});
  const S=[0];for(let j=1;j<=M;j++){const a=Q[j-1],c=Q[j%M];S.push(S[j-1]+Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]))}
  const n=this.n=Math.round(S[M]/STEP);this.len=n*STEP;const sc=S[M]/this.len;const A=()=>new Float64Array(n*3);this.C=A();this.T=A();this.N=A();this.L=A();this.F=new Uint8Array(n);this.K=new Float64Array(n);this.kn=new Float64Array(n);let j=0;const sOf=c=>S[Math.min(M,c)]/sc;
  for(let v=0;v<n;v++){const s=v*STEP*sc;while(S[j+1]<s)j++;const w=(s-S[j])/(S[j+1]-S[j]||1),a=Q[j],c=Q[(j+1)%M];for(let e=0;e<3;e++){this.C[v*3+e]=lerp(a[e],c[e],w);this.N[v*3+e]=lerp(U[j][e],U[(j+1)%M][e],w)}this.F[v]=F[j]===1||F[(j+1)%M]===1?1:F[j]}
  const g=(A,v)=>{v=((v%n)+n)%n;return[A[v*3],A[v*3+1],A[v*3+2]]};this.g=g;for(let v=0;v<n;v++){const t=nrm(add(g(this.C,v+1),g(this.C,v-1),-1));let u=g(this.N,v);u=nrm(add(u,t,-dot(u,t)));const l=cross(u,t);this.T.set(t,v*3);this.N.set(u,v*3);this.L.set(l,v*3)}
  for(let v=0;v<n;v++){const d=add(g(this.T,v+1),g(this.T,v-1),-1);this.K[v]=dot(d,g(this.L,v))/(2*STEP);this.kn[v]=dot(d,g(this.N,v))/(2*STEP)}
  for(const q of items)if(q.t==='pad')this.pads.push({s0:sOf(q.C),s1:sOf(q.C)+22,v:q.v});
  this.ice=items.filter(q=>q.t==='ice').map(q=>({s0:sOf(q.C),s1:sOf(q.C+q.v)}));this.mvi=items.filter(q=>q.t==='mv').map(q=>[q.v,sOf(q.C),q.g||0]);this.feat=items.filter(q=>q.t!=='pad'&&q.t!=='ice'&&q.t!=='mv').map(q=>({t:q.t==='mega'?'jump':q.o?'loop':q.t,...(q.o?{k:q.t,tn:q.t==='coil'?q.v:1}:{}),...(q.J?{gap:q.J.gap}:{}),...(q.g?{g:q.g}:{}),...(q.t==='helix'?{tn:q.v||1}:{}),s0:sOf(q.C),s1:q.end?sOf(q.C+Math.round(q.end)):sOf(q.e),lip:q.end?sOf(q.C+Math.round(q.lip)):0}));
  // boost strips to weave between inside loops and corkscrews, side ramps on the free straights, and nitro bottles
  this.strips=[];this.ramps=[];this.decks=[];this.rr=[];this.cans=[];this.rI=new Int8Array(n).fill(-1);{for(const f of this.feat){const l=f.s1-f.s0;if(f.t==='loop'){const n=Math.max(4,Math.round(l/85));for(let i=0;i<n;i++){const s=f.s0+l*(.14+.72*i/(n-1));this.strips.push({s0:s-8,s1:s+8,t:i%2?-3.7:3.7,i,of:n})}}
     if(f.t==='roll'){const m=l>220?4:3;for(let i=0;i<m;i++){const s=f.s0+l*(.16+.68*i/(m-1));this.strips.push({s0:s-8,s1:s+8,t:i%2?-3.7:3.7,i,of:m})}}
     if(f.t==='wall'||f.t==='over'){const m=4;for(let i=0;i<m;i++){const s=f.s0+l*(.2+.6*i/(m-1));this.strips.push({s0:s-8,s1:s+8,t:i%2?-3.7:3.7,i,of:m})}for(let i=0;i<3;i++){const s=f.s0+l*(.24+.19*i),y=this.L[(Math.floor(s/STEP)%n)*3+1];/* a little down the bank, where a car sinks to */this.cans.push({kind:'wall',s,t:Math.abs(y)>.5?-2.6*Math.sign(y):0,h:1})}}
     if(f.t==='swerve')for(let k=0;k*SWERVE<l-20;k++){const s=f.s0+k*SWERVE+37,sd=-Math.sign(this.K[Math.floor(s/STEP)%n])||1;for(let q=-1;q<2;q++)this.cans.push({kind:'swerve',s:s+q*7,t:sd*4.6,h:.95})}
     if(f.t==='jump')for(let q=0;q<3;q++)this.cans.push({kind:'jump',s:f.lip+12+q*8,t:0,h:1.5});if(f.t==='kick')for(let q=0;q<2;q++)this.cans.push({kind:'kick',s:f.lip+24+q*8,t:3.2,h:2})}
   // upper lanes: a raised deck along one side with its own boost pads. Climb on, stay on, fly off the end
   for(const q of items)if(q.t==='high'){const s0=sOf(q.C),t=(q.g||1)*DECK.t,r={s0,len:q.v,up:DECK.up,h:DECK.h,t,hw:DECK.hw},id=this.rr.push(r)-1;this.decks.push(r);for(let s=s0-STEP;s<=s0+r.len+STEP;s+=STEP)this.rI[Math.floor(s/STEP)%n]=id;for(const a of[30,q.v*.62])this.pads.push({s0:s0+a,s1:s0+a+22,v:62,t,h:DECK.h});for(let a=0;a<4;a++)this.cans.push({kind:'deck',s:s0+56+a*(q.v-70)/4,t,h:DECK.h+1})}
   const used=new Set(Object.keys(d.on).map(Number));let k=0;for(let e=0;e<b.edge.length;e++){if(used.has(e)||b.edge[e].L<56)continue;const s0=sOf(this.cIdx(C,b,b.edge[e].i0+Math.round(3+b.edge[e].L*.1))),kb=this.K[(Math.floor(s0/STEP)-9+n)%n],t=(Math.abs(kb)>.004?-Math.sign(kb):k++%2?-1:1)*6.05,r={s0,len:RAMP.len,h:RAMP.h,t,hw:RAMP.hw};/* no ramp where a car is still coming out of a wall ride or a roll: nobody could steer onto it */if(this.feat.some(f=>['loop','roll','wall','over'].includes(f.t)&&((s0+r.len+30-f.s0)%this.len+this.len)%this.len<f.s1-f.s0+r.len+60))continue;this.ramps.push(r);const id=this.rr.push(r)-1;for(let s=s0-STEP;s<=s0+r.len+STEP;s+=STEP)this.rI[Math.floor(s/STEP)%n]=id;for(let q=0;q<3;q++)this.cans.push({kind:'ramp',s:s0+r.len+9+q*7,t,h:2.5-q*.25})}}
  // how steep each piece of road climbs, where a climb may slow a car: less on the run up to a gap (below 0 here). And how high each loop is: the low ones need speed
  this.up=new Float32Array(n);{let g=999;for(let k=2*n-1;k>=0;k--){const i=k%n;g=this.F[i]===1?0:g+1;this.up[i]=this.F[i]===0?Math.max(0,this.T[i*3+1])*(g>110?1:-1):0}}for(const f of this.feat)if(f.t==='loop'){let lo=1e9,hi=-1e9;for(let s=f.s0;s<f.s1;s+=STEP){const y=this.C[(Math.floor(s/STEP)%n)*3+1];lo=Math.min(lo,y);hi=Math.max(hi,y)}f.h=hi-lo;f.need=f.h<58?24+f.h*.1:0}
  // start line a little way down the first straight, behind it the grid
  this.s0=sOf(b.edge[0].i0+(d.at0||0))+70;this.box=[1e9,1e9,-1e9,-1e9];for(let v=0;v<n;v++){this.box[0]=Math.min(this.box[0],this.C[v*3]);this.box[1]=Math.min(this.box[1],this.C[v*3+2]);this.box[2]=Math.max(this.box[2],this.C[v*3]);this.box[3]=Math.max(this.box[3],this.C[v*3+2])}
  setMovers(this);this.mh=1/240;
  this.o={i:0,s:0,t:0,h:0,C:[0,0,0],N:[0,1,0],L:[1,0,0],T:[0,0,1]};if(!plan1)this.land()}
 // index of the lap sample nearest to a point of the flat plan
 cIdx(C,b,i){const x=b.X[i%b.N],z=b.Z[i%b.N],y=b.Y[i%b.N];let m=1e18,o=0;for(let j=0;j<C.length;j++){const q=(C[j][0]-x)**2+(C[j][2]-z)**2+(C[j][1]-y)**2;if(q<m){m=q;o=j}}return o}
 icy(s){for(const f of this.ice){const d=((s-f.s0)%this.len+this.len)%this.len;if(d<f.s1-f.s0)return true}return false}
 // is there a side ramp on side sd between s and s+a?
 rampBy(s,a,sd){for(let k=0;k<=a;k+=6){const i=this.rI[Math.floor((((s+k)%this.len)+this.len)%this.len/STEP)%this.n];if(i>=0&&this.rr[i].t*sd>0)return true}return false}
 // landing: the fall is slowed evenly over the last quarter metre and the whole spring travel, so it ends exactly when the springs are used up:
 // no stop in one picture, no body under the road, no bounce. The springs already carry their part of it
 firm(c,dt){let W=null,on=0;for(const w of c.wh){if(!(w.dp>-9)||w.dp<-1||w.sy===undefined)continue;on+=w.on?w.fz:0;if(!W||w.dp>W.dp)W=w}if(!W)return;const v=c.v,p=c.p,x=W.sx,y=W.sy,z=W.sz,vn=v[0]*x+v[1]*y+v[2]*z,rem=-W.dp+Math.min(0,vn)*dt;if(rem>c.s.travel+.28)return;
  if(vn<-.05){const need=vn*vn/(2*Math.max(rem,.012)),have=Math.max(0,on/c.s.m-FALL*y),a=Math.min(need-have,900);if(need>3&&a>0){const k=Math.min(a*dt,-vn);v[0]+=x*k;v[1]+=y*k;v[2]+=z*k}}
  if(rem<0){const g=Math.min(-rem,.25);p[0]+=x*g;p[1]+=y*g;p[2]+=z*g}}
 // a car either takes a side ramp with all four wheels or passes beside it. In front of the ramp the way the car is heading decides, up to the foot:
 // whoever steers towards it is helped on, and nobody is pushed away from it who wants up. On the ramp the choice stands
 rampSide(c,dt){const q=c.tq;if(q.f||c.speed<2)return;let r=null,u=0;for(const a of[0,8,16]){const k=this.rI[Math.floor((((q.s+a)%this.len)+this.len)%this.len/STEP)%this.n];if(k>=0){r=this.rr[k];u=(((q.s-r.s0)%this.len)+this.len)%this.len;if(u>this.len/2)u-=this.len;break}}if(!r||u<-16||u>r.len+2)return;
  const sd=Math.sign(r.t),e=(q.t*sd)-(Math.abs(r.t)-r.hw),li=c.ti*3,hw=c.s.box[2]+.2+Math.min(1,Math.abs(c.R[2]*this.L[li]+c.R[5]*this.L[li+1]+c.R[8]*this.L[li+2])*c.s.box[0]);if(Math.abs(e)>=hw)return;const on=u>1&&c.wh.some(W=>W.rk>=0),V=(c.v[0]*this.L[li]+c.v[1]*this.L[li+1]+c.v[2]*this.L[li+2])*sd,free=u<r.len*.2;let up;if(on&&c.rs?.r===r&&c.rs.on)up=c.rs.up;else if(free){/* where it will be at the foot */const x=e+V*Math.max(0,-u)/Math.max(6,c.speed);up=V>.6?x>-hw*1.15:V<-.6?e>0&&x>-hw*.5:e>0}else up=on&&e>-hw*.5;c.rs={r,up,on:u>=r.len*.2&&on};if(u<=0&&!up&&(u<-5||V>.6||e>0))return;/* still in front of it: nobody is pushed away */
  const go=((up?hw:-hw)-e)*sd,L=c.ti*3,Lx=this.L[L],Ly=this.L[L+1],Lz=this.L[L+2],m=clamp(go,-9*dt,9*dt),vl=c.v[0]*Lx+c.v[1]*Ly+c.v[2]*Lz;c.p[0]+=Lx*m;c.p[1]+=Ly*m;c.p[2]+=Lz*m;if(vl*go<0){const k=-vl*Math.min(1,dt*30);c.v[0]+=Lx*k;c.v[1]+=Ly*k;c.v[2]+=Lz*k}}
 // height and slope of a side ramp at s, 0 when there is none
 ramp(o){const k=this.rI[o.i];if(k<0)return null;const r=this.rr[k],x=((o.s-r.s0)%this.len+this.len)%this.len,u=x/r.len;if(u>1||Math.abs(o.t-r.t)>r.hw)return null;const q=this._r||(this._r={});q.k=k;if(r.m){/* a lift: its height now */const h=this.mt===undefined?0:place(r.m,this.mt);if(h<.012)return null;q.H=h*lip(u);q.d=h/r.len*(3.1*u-1.65*u*u)}else if(r.up){const e=Math.min(1,x/r.up);q.H=r.h*e*e*(3-2*e);q.d=6*r.h*e*(1-e)/r.up}else{q.H=r.h*lip(u);q.d=r.h/r.len*(3.1*u-1.65*u*u)}q.r=r;return q}
 // --- valley floor: lake inside, low shore under the road, hills outside
 land(){const LB=[];// the foot of every loop, with its run-in and run-out: the ground is banked up to meet the road there
  for(const f of this.feat||[])if(f.t==='loop')for(const[a,b]of[[f.s0-46,f.s0+66],[f.s1-66,f.s1+46]])for(let s=a;s<b;s+=6){const i=((Math.round(s/STEP)%this.n)+this.n)%this.n;if(this.N[i*3+1]>.8)LB.push([this.C[i*3],this.C[i*3+2],this.C[i*3+1]])}
  const n=this.n,d=this.def,g=this.gs=12,m=420;this.x0=this.box[0]-m;this.z0=this.box[1]-m;const gx=this.gx=Math.ceil((this.box[2]+m-this.x0)/g)+1,gz=this.gz=Math.ceil((this.box[3]+m-this.z0)/g)+1,H=this.H=new Float32Array(gx*gz),D=this.D=new Float32Array(gx*gz);const pts=[];for(let i=0;i<n;i+=4)pts.push([this.C[i*3],this.C[i*3+2],Math.min(this.C[i*3+1],this.C[i*3+1]-Math.abs(this.L[i*3+1])*(HALF+.9)-(this.N[i*3+1]<-.2?(d.own?5:4):0)),this.C[i*3+1]]);const ty=d.theme,hl=d.hill||{},sd=this.def.seed,nr=900;if(d.quay)this.x0=d.quay-g*Math.ceil((d.quay-this.x0)/g);
  for(let j=0;j<gz;j++)for(let i=0;i<gx;i++){const x=this.x0+i*g,z=this.z0+j*g;let b=1e18,lo=1e9,ws=0,wy=0;for(const p of pts){const q=(p[0]-x)**2+(p[1]-z)**2;if(q<b)b=q;if(q<nr&&p[2]<lo)lo=p[2];if(ty||hl.y){const w=1/(q*q+3000);ws+=w;wy+=w*p[3]}}b=Math.sqrt(b);D[j*gx+i]=b;const out=Math.max(this.box[0]-x,x-this.box[2],this.box[1]-z,z-this.box[3],0);
   let h=1.6+fbm(x*.009+sd,z*.009-sd,4)*7+smooth(20,130,b)*(out>0?0:-6.5)+smooth(25,400,out)*((hl.b??28)+(hl.a??150)*ridge(x*(hl.f??.0022)+sd,z*(hl.f??.0022)+sd,5));
   // hill.y: hillsides that carry the road. hill.sea: open water with a few islands instead of a ring of mountains
   if(hl.y){const y=wy/ws;h=lerp(h,y-3.2+fbm(x*.010+sd,z*.010-sd,4)*8+smooth(24,150,b)*(fbm(x*.004-sd,z*.004+sd,3)*46-6),hl.y)+smooth(40,420,out)*(hl.a??150)*.6*ridge(x*.0022+sd,z*.0022+sd,5)*hl.y}
   if(hl.sea)h=1.4+fbm(x*.009+sd,z*.009-sd,4)*6-smooth(16,78,b)*10+smooth(70,190,b)*Math.max(0,fbm(x*.0046+sd,z*.0046-sd,4)-hl.sea)*190;
   h=Math.max(h,-9);if(lo<1e8)h=Math.min(h,lo-.9);
   // new worlds: mesas and a dry canyon floor, snow slopes that climb with the road, a crater, or nothing but cloud
   if(ty){const y=wy/ws,f=fbm(x*.008+sd,z*.008-sd,4);if(ty==='desert'){const m=fbm(x*.0042+sd,z*.0042+sd,3),k=smooth(26,80,b);h=-1.5+f*4+k*(smooth(.02,.09,m)*(20+30*smooth(-.1,.3,f))+smooth(.2,.26,m)*22)+smooth(60,420,out)*(20+110*ridge(x*.0022+sd,z*.0022+sd,5))}
    if(ty==='snow'||ty==='aurora'){h=y-3.4+f*6+smooth(20,120,b)*(f*26-4)+smooth(25,420,out)*(20+190*ridge(x*.0022+sd,z*.0022+sd,5));h=Math.max(h,-9)}
    if(ty==='ember'){h=y-3.6+f*5+(out>0?smooth(20,160,b)*(10+f*22)+smooth(60,420,out)*150*ridge(x*.0026+sd,z*.0026+sd,5):-smooth(18,62,b)*(y+7));h=Math.max(h,-8)}
    // far worlds: steep green hills with rivers, dunes with sharp crests, a flat white floor, mud between pools, craters, the bottom of the sea
    if(ty==='jungle'){const m=fbm(x*.0052+sd,z*.0052-sd,3);h=y-3.4+f*5+smooth(18,105,b)*(f*26-11+smooth(.06,.17,m)*(26+44*smooth(-.1,.3,f)))+smooth(40,420,out)*(26+130*ridge(x*.0026+sd,z*.0026+sd,5));h=Math.max(h,-8)}
    if(ty==='dunes'){const w=x*.0125+z*.0052+f*2.6,c=1-Math.abs(Math.sin(w)),q=1-Math.abs(Math.sin(x*.0046-z*.0098+f*2));h=y-3.8+f*3+smooth(18,95,b)*(c**1.7*17+q*q*13-9)+smooth(30,420,out)*(c*c*9+q*q*30)}
    if(ty==='salt')h=2.12+f*.42+smooth(150,420,out)*(4+60*ridge(x*.0022+sd,z*.0022+sd,5));
    if(ty==='toxic')h=Math.max(-8,lerp(Math.min(y-3.4,4)+f*3,-3.6+f*17,smooth(16,58,b))+smooth(60,420,out)*(12+120*ridge(x*.0026+sd,z*.0026+sd,5)));
    if(ty==='moon'){let k=0;const i0=Math.floor(x/150),j0=Math.floor(z/150);for(let a=-1;a<2;a++)for(let e=-1;e<2;e++){const u=i0+a,v=j0+e,q=Math.sin(u*127.1+v*311.7+sd)*43758.5,r1=q-Math.floor(q),r2=r1*97.3%1,r3=r1*31.7%1,R=24+r3*r3*62,D2=Math.hypot(x-(u+r1)*150,z-(v+r2)*150)/R;if(D2<1.7)k+=R*(D2<1?.30*D2*D2-.20:.10*(1-smooth(1,1.7,D2)))}h=y-3.4+f*5+smooth(16,46,b)*k+smooth(20,140,b)*(f*16-3)+smooth(60,420,out)*(6+95*ridge(x*.0022+sd,z*.0022+sd,5))}
    if(ty==='deep'){const m=fbm(x*.006+sd,z*.006+sd,3);h=y-3.6+f*6+smooth(20,120,b)*(f*34-7+smooth(.08,.2,m)*30)+smooth(30,420,out)*(14+90*ridge(x*.003+sd,z*.003+sd,5))}
    if(LAND[ty])h=LAND[ty]({x,z,y,f,b,out,sd,F:NOISE});
    if(ty==='sky')h=-60;if(lo<1e8)h=Math.min(h,lo-.9)}
   if(d.place){h=2.3+smooth(70,420,out)*(24+120*ridge(x*.0022+sd,z*.0022+sd,5));if(d.quay&&x>d.quay+1)h=-9;h=Math.min(h,lo-.6)}
   if(d.neon==='city')h=Math.min(2.3,lo-.6);if(d.neon==='sea')h=out>230?2.3:-9;
   if(LB.length&&b<90&&ty!=='sky'){let q=1e18,y=0;for(const p of LB){const e=(p[0]-x)**2+(p[1]-z)**2;if(e<q){q=e;y=p[2]}}const t=Math.min(y,lo)-.95;if(t>h)h=lerp(t,h,smooth(20,72,Math.sqrt(q)))}
   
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
  if(q.f!==1&&Math.abs(q.t)<HALF+.6&&q.h>-1&&q.h<6){o.h=q.h;o.nx=q.N[0];o.ny=q.N[1];o.nz=q.N[2];o.mu=this.ice.length&&this.icy(q.s)?.5:1.04;o.rr=.012;o.k=q.f===2?4:0;o.y=y-q.h*q.N[1];const r=q.f?null:this.ramp(q);if(!r)W.rk=-1;else if(W.rk===r.k||q.h-r.H>(r.H<.3?-.3:-.02)){W.rk=r.k;const l=1/Math.hypot(1,r.d);o.h-=r.H;o.h*=l;o.y+=r.H;o.nx=(q.N[0]-q.T[0]*r.d)*l;o.ny=(q.N[1]-q.T[1]*r.d)*l;o.nz=(q.N[2]-q.T[2]*r.d)*l}}
  else{W.rk=-1;const e=2,h=this.height(x,z);let nx=(h-this.height(x+e,z))/e,nz=(h-this.height(x,z+e))/e;const l=1/Math.hypot(nx,1,nz);o.nx=nx*l;o.ny=l;o.nz=nz*l;o.h=(y-h)*l;o.mu=.5;o.rr=.3;o.k=2;o.y=h}}
 // loops and corkscrews hold the car while it is on the road and quick enough. Over the side it falls
 
 hold(c,dt,inp){if(c.drop)return;const p=c.p,v=c.v,w=c.w,q=this.project(p[0],p[1],p[2],c.ti??-1);c.ti=q.i;if(q.f!==2||Math.abs(q.h)>7||Math.abs(q.t)>HALF+3){c.held=0;return}c.held=1;const N=q.N,L=q.L,T=q.T,R=c.R;
  /* near the floor the kerb still leads the car, higher up the side of the road is open */const open=N[1]<.8,lim=open?99:HALF-1.6;if(open&&Math.abs(q.t)>EDGE&&!c.weak){const g=Math.sign(q.t),o=v[0]*L[0]+v[1]*L[1]+v[2]*L[2];/* it loses its pace and drops. Wherever it lands, it starts again in front of the loop, so falling is never a short cut */for(let e=0;e<3;e++)v[e]=(v[e]-L[e]*o)*.4+L[e]*g*5+N[e]*2;v[1]=Math.min(v[1],6);c.lowT=0;c.drop=dt;c.off=1;c.stick=false;c.ev2=['edge'];return}
  const hi=c.s.cg+.04,lo=c.s.cg-.24,vn=v[0]*N[0]+v[1]*N[1]+v[2]*N[2],vl=v[0]*L[0]+v[1]*L[1]+v[2]*L[2],vt=v[0]*T[0]+v[1]*T[1]+v[2]*T[2];let dn=0,dl=0;/* in a twist its weight must not carry a car off that drives straight */if(open&&c.wasLn&&!c.weak)dl=(c.lgo+(c.ln-q.t)*9-vl)*Math.min(1,dt*22);
  if(q.h>hi){const g=Math.min(q.h-hi,18*dt);for(let e=0;e<3;e++)p[e]-=N[e]*g;if(vn>-1)dn=-1-vn}else if(q.h<lo){const g=Math.min(lo-q.h,30*dt);for(let e=0;e<3;e++)p[e]+=N[e]*g;if(vn<0)dn=-vn}if(Math.abs(q.t)>lim){const o=q.t-Math.sign(q.t)*lim,g=clamp(o,-12*dt,12*dt);for(let e=0;e<3;e++)p[e]-=L[e]*g;if(vl*o>0)dl=-vl}
  // enough pace to get round, and no more than the bend can take
  const gas=!inp||inp.throttle>.2||inp.nitro&&c.nitro>0,way=vt<-1&&(c.weak||!gas)?-1:1,s=vt*way;let dt_=0;/* upside down or on a wall only pace keeps the car up. Without gas it slows down, and too slow means it falls */if(N[1]<.3&&!c.weak){const kn=this.kn[q.i],min=kn>.004?clamp(Math.sqrt(FALL*Math.max(.35,-N[1])/kn),12,24):17;c.lowT=s<(gas?6:min)?(c.lowT||0)+dt:0;if(c.lowT>.12){c.lowT=0;c.drop=dt;c.stick=false;c.ev2=['drop'];return}}else c.lowT=0;/* too slow into a low loop and no gas: it climbs a little, stops and rolls back down, wheels on the road. Nitro can still save it */if(c.weak){const k=c.weak;k.v=Math.max(-17,k.v+(c.na>.5?30-FALL*Math.max(0,T[1]):-FALL*Math.max(.35,T[1]))*dt);if(k.v>k.need)c.weak=null;dt_=k.v-vt}else if(s<30&&gas)dt_=(c.dr?80:34)*dt*way;else if(s>96)dt_=-(s-96)*Math.min(1,dt*3)*way;/* a slide that reaches the edge turns along it and keeps its pace */if(c.dr&&dl&&gas&&!c.weak&&s>4&&s<80)dt_+=(Math.sqrt(vt*vt+vl*vl)-s)*way;for(let e=0;e<3;e++)v[e]+=N[e]*dn+L[e]*dl+T[e]*dt_;
  // never let the nose swing into the rail
  {const e=Math.atan2((R[2]*L[0]+R[5]*L[1]+R[8]*L[2])*way,(R[2]*T[0]+R[5]*T[1]+R[8]*T[2])*way);const lm=c.dr?.62:.16;if(Math.abs(e)>lm&&Math.abs(e)<2){const wy=w[0]*R[1]+w[1]*R[4]+w[2]*R[7],o=e-Math.sign(e)*lm,want=-o*12;if((want-wy)*e<0){const a=(want-wy)*Math.min(1,dt*40);w[0]+=R[1]*a;w[1]+=R[4]*a;w[2]+=R[7]*a}}}
  // wheels to the road
  const ux=R[1],uy=R[4],uz=R[7],up=ux*N[0]+uy*N[1]+uz*N[2];if(up<.985){let x=uy*N[2]-uz*N[1],y=uz*N[0]-ux*N[2],z=ux*N[1]-uy*N[0],l=Math.hypot(x,y,z);if(l<1e-3){x=T[0];y=T[1];z=T[2];l=1}const a=Math.acos(clamp(up,-1,1)),k=Math.min(1,dt*30),r=clamp(a*14,0,9)/l,kn=this.kn[q.i]*vt;/* the road itself turns under the car */
   const tx=x*r-L[0]*kn,ty=y*r-L[1]*kn,tz=z*r-L[2]*kn,wy=w[0]*ux+w[1]*uy+w[2]*uz;w[0]+=(tx+ux*wy-w[0])*k;w[1]+=(ty+uy*wy-w[1])*k;w[2]+=(tz+uz*wy-w[2])*k}}
 // A fast car would fly over the landing and into the scenery. So each flight gets one pull (see car.js) and an upward speed that is eased, over the
 // first moments, to what brings it down on the landing side; after that it is a plain free fall that keeps following the road
 flight(c,q,dt){const v=c.v,T=q.T,L=q.L,N=q.N,g=c.pull||FALL;let vt=v[0]*T[0]+v[1]*T[1]+v[2]*T[2];
  if(c.airT<=dt*1.5){c.up=null;for(const f of this.feat)if(f.t==='jump'){const d=((q.s-f.lip+30)%this.len+this.len)%this.len-30;if(d<f.gap){/* a car that rolls slowly over the edge gets a push, so nobody can miss a gap by going carefully. Fast cars never notice it */const need=f.gap>=40?36:31,slow=vt>3&&vt<need;if(slow){const k=need-vt;for(let e=0;e<3;e++)v[e]+=T[e]*k;vt=need}const x=f.gap+(f.gap>40?50:38)-d,t=x/Math.max(20,vt),y=this.at(q.s+x).p[1]+c.s.cg-c.p[1];/* and always clear of the far edge */const te=(f.gap+3-d)/Math.max(20,vt),lo=(this.at(q.s+f.gap+3-d).p[1]+c.s.cg+.7-c.p[1])/te+.5*g*te;c.up=Math.max(y/t+.5*g*t,lo);c.lo=slow?lo:Math.min(lo,v[1]+3+Math.max(0,45-vt)*.8)}}}
  if(c.airT<.6){const j=c.up!=null,u=j?v[1]-c.up+g*c.airT:v[0]*N[0]+v[1]*N[1]+v[2]*N[2]-6;if(u>0){const k=u*Math.min(1,dt/.1);if(j)v[1]-=k;else for(let e=0;e<3;e++)v[e]-=N[e]*k}if(j&&c.airT<.12&&v[1]<c.lo-g*c.airT)v[1]+=(c.lo-g*c.airT-v[1])*Math.min(1,dt/.03)}
  const vl=v[0]*L[0]+v[1]*L[1]+v[2]*L[2],/* and it may not drift out over a barrier */out=vl*q.t>0?smooth(3.5,6.5,Math.abs(q.t))*vl*Math.min(1,dt*9):0,a=clamp(vt*vt*this.K[q.i],-420,420)*dt-out;for(let e=0;e<3;e++)v[e]+=L[e]*a}
 // boost pads, grip in loops, steering in the air and bodywork touching the ground
 stunt(c,inp,dt,f){const S=c.s,F=f.F,T=f.T,R=c.R,v=c.v,w=c.w,p=c.p;F[0]=F[1]=F[2]=T[0]=T[1]=T[2]=0;const q=this.project(p[0],p[1],p[2],c.ti??-1);c.ti=q.i;c.tq=c.tq||{};c.tq.s=q.s;c.tq.t=q.t;c.tq.h=q.h;c.tq.f=q.f;c.tq.ny=q.N[1];
  const ux=R[1],uy=R[4],uz=R[7],fx=R[2],fy=R[5],fz=R[8];const on=!c.air&&Math.abs(q.h)<2.5&&q.f!==1;c.stick=!c.drop&&Math.abs(q.h)<3&&Math.abs(q.t)<HALF+1&&q.f===2;/* fell out of a loop: free until the wheels are on something level again */if(c.drop){c.drop+=dt;if(!c.air&&q.N[1]>.6&&R[4]>.5&&c.drop>.3&&!c.off)c.drop=0}c.airT=c.air?c.airT+dt:0;if(c.air&&!c.stick&&!c.drop)this.flight(c,q,dt);const m=S.m,N=q.N;const tor=(ax,ay,az,k)=>{T[0]+=ax*k;T[1]+=ay*k;T[2]+=az*k};
  // a climb pulls a slow car back; a fast one hardly notices
  if(on&&!c.stick){const g=this.up[q.i],a=Math.abs(g);if(a>.04&&c.vf>3){const k=FALL*a*1.5*(g<0?.6*clamp((c.vf-26)/8,0,1):clamp((c.vf-3)/7,0,1))*clamp((54-c.vf)/20,.3,1)*(c.na>.5?.4:1)*m;F[0]-=q.T[0]*k;F[1]-=q.T[1]*k;F[2]-=q.T[2]*k}}
  // a slide that runs wide is led along the barrier instead of into it, and keeps its pace
  c.edge=0;if(on&&c.dr&&!c.stick&&inp.throttle>.2&&Math.abs(q.t)>1.6){const L=q.L,X=q.T,m=S.m,vl=v[0]*L[0]+v[1]*L[1]+v[2]*L[2],vt=v[0]*X[0]+v[1]*X[1]+v[2]*X[2];if(vl*q.t>0&&vt>4){const e0=c.edge=smooth(1.6,4.6,Math.abs(q.t)),a=-Math.sign(vl)*Math.min(Math.abs(vl)*7*e0,2.1*Math.hypot(vt,vl)),b=-a*vl/vt;for(let e=0;e<3;e++)F[e]+=(L[e]*a+X[e]*b)*m}}
  c.bst=Math.max(0,(c.bst||0)-dt);if(on)for(const b of this.pads){const d=q.s-b.s0;if(d>0&&d<b.s1-b.s0&&(b.t?Math.abs(q.t-b.t)<2.4&&q.h>1.4:Math.abs(q.t)<4.4)){const vf=c.vf;if(vf>2){const a=vf<b.v?34:vf<b.v+14?9:0;F[0]+=fx*a*m;F[1]+=fy*a*m;F[2]+=fz*a*m;if(!c.bst)c.pad=1;c.bst=.5}}}
  // strips: each one shoves the car on; the way out of a loop is a slingshot, stronger with every strip hit
  if(c.stick){if(!c.wasSt){c.wasSt=1;c.sn=0;c.so=0;c.sk=null;const f=this.feat.find(f=>f.need&&q.s>=f.s0-4&&q.s<f.s0+30),a=v[0]*q.T[0]+v[1]*q.T[1]+v[2]*q.T[2];/* with the gas down every car gets round, a slow one just takes longer. Rolling in without gas it comes back down; the second try always gets through */if(f&&!c.lh&&a>2&&a<f.need&&!(c.na>.5)&&!(inp.throttle>.2)){c.weak={v:a,need:f.need};c.ev2=['slow',f.need]}}if(c.sk&&(q.s<c.sk.s0-2||q.s>c.sk.s1+2))c.sk=null;for(const b of this.strips)if(q.s>b.s0&&q.s<b.s1&&Math.abs(q.t-b.t)<2.6&&c.sk!==b){c.sk=b;c.sn++;c.so=b.of;c.sb=.26;c.ev2=['strip',c.sn,b.of]}}
  else if(c.wasSt){c.wasSt=c.wasLn=0;c.lh=c.weak?1:0;if(c.weak)for(let e=0;e<3;e++)v[e]*=.35;c.weak=null;if(on&&c.vf>20){c.sb=.3+.09*Math.min(5,c.sn);c.ev2=['sling',c.sn,c.so]}}
  if(c.sb>0){c.sb-=dt;if(c.vf<100){const a=36*m;F[0]+=fx*a;F[1]+=fy*a;F[2]+=fz*a}}
  if(c.stick){for(let e=0;e<3;e++)F[e]-=N[e]*m*(c.air?16:11);{const r2=w[0]*fx+w[1]*fy+w[2]*fz;const s2=N[0]*R[0]+N[1]*R[3]+N[2]*R[6];const a=this.g(this.N,q.i+3),b=this.g(this.N,q.i),dr=(a[0]-b[0])*R[0]+(a[1]-b[1])*R[3]+(a[2]-b[2])*R[6];tor(fx,fy,fz,S.I[0]*clamp((-dr/(3*STEP)*c.vf-r2)*9-s2*40,-40,40))}// hold the nose along the track; steering still moves the car sideways
   const L=q.L,tx=q.T;{const vl=v[0]*L[0]+v[1]*L[1]+v[2]*L[2],a=lane(c,q.t,vl,inp.steer,q.N[1],dt);/* the tyres do it, see demand() in car.js */c.al=L[0]*R[0]+L[1]*R[3]+L[2]*R[6]<0?-a:a}const e=Math.atan2(fx*L[0]+fy*L[1]+fz*L[2],fx*tx[0]+fy*tx[1]+fz*tx[2]);const st=c.dr?c.ds*Math.min(.5,c.da)*(L[0]*R[0]+L[1]*R[3]+L[2]*R[6]<0?-1:1):inp.steer*.1,r=w[0]*ux+w[1]*uy+w[2]*uz;tor(ux,uy,uz,S.I[1]*clamp((st-e)*(Math.abs(e)>.2?70:34)-r*8,-44,44))}
  if(c.air&&c.airT>.06&&!c.stick&&!c.drop){const sp=Math.hypot(v[0],v[1],v[2]);if(sp>6){const k=1/sp;const dx=v[0]*k,dy=v[1]*k,dz=v[2]*k;// nose follows the flight path, wheels turn towards the landing
     const ex=fy*dz-fz*dy,ey=fz*dx-fx*dz,ez=fx*dy-fy*dx;const gx=uy*N[2]-uz*N[1],gy=uz*N[0]-ux*N[2],gz=ux*N[1]-uy*N[0];const I=S.I[1];const A=5.5,B=8,D=4.2;T[0]+=I*(ex*A+gx*B-w[0]*D);T[1]+=I*(ey*A+gy*B-w[1]*D+inp.steer*1.6);T[2]+=I*(ez*A+gz*B-w[2]*D);
     const a=inp.steer*5*m;F[0]+=R[0]*a;F[1]+=R[3]*a;F[2]+=R[6]*a}}
  // never let it roll onto its roof: past a steep lean something pushes it back onto its wheels
  if(!c.stick&&(c.drop||Math.abs(q.h)<30)){const N=c.drop?UP:q.N,up=ux*N[0]+uy*N[1]+uz*N[2];if(up<.82){let gx=uy*N[2]-uz*N[1],gy=uz*N[0]-ux*N[2],gz=ux*N[1]-uy*N[0],l=Math.hypot(gx,gy,gz);if(l<.05){gx=fx;gy=fy;gz=fz;l=1}const k=S.I[1]*(14+34*(.82-up))/l,wy=w[0]*ux+w[1]*uy+w[2]*uz,D=S.I[1]*5;T[0]+=gx*k-(w[0]-ux*wy)*D;T[1]+=gy*k-(w[1]-uy*wy)*D;T[2]+=gz*k-(w[2]-uz*wy)*D}}
  if(c.air||ux*N[0]+uy*N[1]+uz*N[2]<.7){for(const[bx,by,bz]of BODY){const rx=R[0]*bx+R[1]*by+R[2]*bz,ry=R[3]*bx+R[4]*by+R[5]*bz,rz=R[6]*bx+R[7]*by+R[8]*bz;const x=p[0]+rx,y=p[1]+ry,z=p[2]+rz;const o=this.project(x,y,z,c.ti);let h,n;if(o.f!==1&&Math.abs(o.t)<HALF+.4&&o.h>-1.2){h=o.h;n=o.N}else{h=y-this.height(x,z);n=UP}if(h>0||h<-3)continue;
    const vx=v[0]+w[1]*rz-w[2]*ry,vy=v[1]+w[2]*rx-w[0]*rz,vz=v[2]+w[0]*ry-w[1]*rx,vn=vx*n[0]+vy*n[1]+vz*n[2];const J=clamp(-h*90000-vn*7000,0,70000);const vt=Math.hypot(vx,vy,vz)+.5,g=J*.45/vt;const gx=n[0]*J-vx*g,gy=n[1]*J-vy*g,gz=n[2]*J-vz*g;F[0]+=gx;F[1]+=gy;F[2]+=gz;T[0]+=ry*gz-rz*gy;T[1]+=rz*gx-rx*gz;T[2]+=rx*gy-ry*gx;if(vn<-3&&-vn*.6>c.hit)c.hit=-vn*.6}}}
 // barriers on both sides of the deck
 walls(c,dt){const S=c.s,R=c.R,p=c.p,v=c.v,w=c.w;if(this.mt!==undefined&&this.mv.length){this.mh=dt;knock(this,c)}if(c.tq&&(!c.air||c.tq.h<2.2))this.rampSide(c,dt);if(c.tq&&!c.tq.f)this.firm(c,dt);c.scrape=0;c.wallT=Math.max(0,(c.wallT||0)-dt);/* a slide inside a loop is held by the road itself, see hold(). High up in a loop there is no barrier, and nothing catches a car that falls */if(c.stick&&(c.dr||c.tq&&c.tq.ny<.8)||c.drop)return;const[bf,bb,hw]=S.box;for(let i=0;i<4;i++){const a=i<2?bf:-bb,b=i%2?hw:-hw;const rx=R[0]*b+R[2]*a,ry=R[3]*b+R[5]*a,rz=R[6]*b+R[8]*a;const o=this.project(p[0]+rx,p[1]+ry,p[2]+rz,c.wh[i].hint);if(o.h<-1.3||o.h>(c.air?90:3))continue;const E=HALF-.2,rp=this.rI[o.i]>=0&&!o.f?this.ramp(o):null;let d=Math.abs(o.t)-E,s=-Math.sign(o.t);if(rp&&rp.H>.5&&o.h<rp.H-.12&&c.wh[i].rk!==rp.k){const e=Math.abs(o.t)-(Math.abs(rp.r.t)-rp.r.hw);if(e>0&&d<=0&&o.t*rp.r.t>0){s=-Math.sign(rp.r.t);d=e}}if(d<=0||d>(c.air?40:7))continue;const nx=o.L[0]*s,ny=o.L[1]*s,nz=o.L[2]*s,k=Math.min(d*.6,.5);if(o.h<1.6&&o.f!==1){c.wallT=.25;if(i<2)c.wn=[nx,ny,nz,...o.T]}
   p[0]+=nx*k;p[1]+=ny*k;p[2]+=nz*k;const vx=v[0]+w[1]*rz-w[2]*ry,vy=v[1]+w[2]*rx-w[0]*rz,vz=v[2]+w[0]*ry-w[1]*rx,vn=vx*nx+vy*ny+vz*nz;if(vn>=0)continue;const ux=R[1],uy=R[4],uz=R[7];const cr=(x,y,z)=>(ry*z-rz*y)*ux+(rz*x-rx*z)*uy+(rx*y-ry*x)*uz;const rn=cr(nx,ny,nz),K=1/S.m+rn*rn/S.I[1],j=-1.2*vn/K;const tx=o.T[0],ty=o.T[1],tz=o.T[2],vt=vx*tx+vy*ty+vz*tz,rt=cr(tx,ty,tz),jt=clamp(-vt/(1/S.m+rt*rt/S.I[1]),-.16*j,.16*j);
   v[0]+=(nx*j+tx*jt)/S.m;v[1]+=(ny*j+ty*jt)/S.m;v[2]+=(nz*j+tz*jt)/S.m;/* a hit turns the car, but never whips it round */const wy=w[0]*ux+w[1]*uy+w[2]*uz,q0=(rn*j+rt*jt)/S.I[1],q=q0>0?Math.max(0,Math.min(q0,2.8-wy)):Math.min(0,Math.max(q0,-2.8-wy));w[0]+=ux*q;w[1]+=uy*q;w[2]+=uz*q;c.scrape=Math.max(c.scrape,Math.abs(vt));if(-vn>c.hit)c.hit=-vn;(c.hp||(c.hp=[0,0,0]))[0]=p[0]+rx;c.hp[1]=p[1]+ry;c.hp[2]=p[2]+rz}}
 // stand a car on the inside of a loop or corkscrew, whichever way up the road is there
 cling(c,s,t){const a=this.stand(c,s,t),L=a.L,N=a.N,T=a.T,m=[L[0],N[0],T[0],L[1],N[1],T[1],L[2],N[2],T[2]],tr=m[0]+m[4]+m[8];let q;if(tr>0){const k=Math.sqrt(tr+1)*2;q=[(m[7]-m[5])/k,(m[2]-m[6])/k,(m[3]-m[1])/k,k/4]}else if(m[0]>m[4]&&m[0]>m[8]){const k=Math.sqrt(1+m[0]-m[4]-m[8])*2;q=[k/4,(m[1]+m[3])/k,(m[2]+m[6])/k,(m[7]-m[5])/k]}else if(m[4]>m[8]){const k=Math.sqrt(1+m[4]-m[0]-m[8])*2;q=[(m[1]+m[3])/k,k/4,(m[5]+m[7])/k,(m[2]-m[6])/k]}else{const k=Math.sqrt(1+m[8]-m[0]-m[4])*2;q=[(m[2]+m[6])/k,(m[5]+m[7])/k,k/4,(m[3]-m[1])/k]}
  const l=Math.hypot(...q);c.q=q.map(x=>x/l);const h=c.s.cg+.02;for(let e=0;e<3;e++)c.p[e]=a.p[e]+L[e]*t+N[e]*h;c.rot();c.stick=true;return a}
 // stand a car on the road at distance s, t metres left of the middle
 stand(c,s,t=0){const a=this.at(s),h=Math.atan2(a.T[0],a.T[2]);c.place(a.p[0]+a.L[0]*t,a.p[1]+a.L[1]*t,a.p[2]+a.L[2]*t,h,Math.asin(clamp(a.T[1],-1,1)));c.p[1]+=.05;for(const w of c.wh)w.hint=a.i;c.ti=a.i;return a}
 // last safe place before s: never inside a gap, a loop or a roll, and with room to build speed again
 safe(s){let r=s-6;/* one thing can start right behind another, so look again from the new place */for(let k=0;k<4;k++){const f=this.feat.find(f=>{const d=((r+6-f.s0)%this.len+this.len)%this.len,L=f.s1-f.s0;return!['helix','swerve','waves','tunnel','drop','high'].includes(f.t)&&d<L+4&&!(f.t==='jump'&&d>f.lip-f.s0+f.gap+8)});if(!f)break;r=f.s0-95}return((r%this.len)+this.len)%this.len}
 // where a car carries on after R or a roll: right where it is, unless that is inside a loop, a corkscrew or a gap
 spot(s,t=0){/* not under a lift or against a moving piece */if(this.mt!==undefined)for(const m of this.mv){if(m.k==='rider')continue;const d=((s-m.s+30)%this.len+this.len)%this.len-30;if(d>-9&&d<(m.k==='lift'?m.r.len+2:3))s=m.s-10}for(const f of this.feat){const d=((s-f.s0)%this.len+this.len)%this.len,L=f.s1-f.s0;if(['loop','roll','wall','over'].includes(f.t)&&d<L)return{s,t:clamp(t,-HALF+3,HALF-3),v:46,loop:1};if(f.t==='jump'){/* on the way up to a jump: same spot, with enough speed to clear it. Over the gap: the first road behind it */const a=f.lip-f.s0,u=clamp(t,-HALF+3,HALF-3);if(d<=a-1)return{s,t:u,v:Math.sqrt(Math.max(400,(f.gap>40?56:48)**2-6*(a-d))),loop:1};if(d<a+f.gap+5)return{s:f.lip+f.gap+5,t:u,v:16}}}return{s,t:clamp(t,-HALF+2.4,HALF-2.4),v:0}}
 slot(k){return this.s0-7-Math.floor(k/2)*8}
}
const UP=[0,1,0],BODY=[[.7,.72,.5],[-.7,.72,.5],[.65,.72,-.9],[-.65,.72,-.9],[.85,-.12,2.1],[-.85,-.12,2.1],[.85,-.08,-2],[-.85,-.08,-2]];
// Computer driver for tests, pace ghosts and rolling to a stop after the flag
export class RingDriver{
 constructor(r,c,skill=1){this.r=r;const n=r.n,V=this.V=new Float64Array(n);const a=c.s.mu[0]*G*.8*skill;for(let i=0;i<n;i++){let k=0;for(let j=-2;j<=2;j++)k=Math.max(k,Math.abs(r.K[(i+j+n)%n]));V[i]=r.F[i]===2?68:Math.min(68,Math.sqrt(a*(1+1.2*Math.max(0,1-r.N[i*3+1])*6)/Math.max(k,1e-4)))}for(let l=0;l<2;l++)for(let i=n-1;i>=0;i--)V[i]=Math.min(V[i],Math.sqrt(V[(i+1)%n]**2+2*7*STEP))}
 input(c){const r=this.r,o=r.project(c.p[0],c.p[1],c.p[2],c.ti??-1),i=o.i,sp=c.speed,la=7+sp*.4;const A=r.at(o.s+la),z0=this.z||(this.z={});if(!c.air&&dodge(r,o.s,o.t,sp,z0)){const m=(z0.lo+z0.hi)/2,e0=Math.min(.8,(z0.hi-z0.lo)/2),g=clamp(o.t,Math.min(m,z0.lo+e0),Math.max(m,z0.hi-e0)),x=clamp(g+(g-o.t)*1.6,-6.4,6.4);for(let e=0;e<3;e++)A.p[e]+=A.L[e]*x}const d=[A.p[0]-c.p[0],A.p[1]-c.p[1],A.p[2]-c.p[2]],R=c.R;const x=d[0]*R[0]+d[1]*R[3]+d[2]*R[6],z=d[0]*R[2]+d[1]*R[5]+d[2]*R[8];const e=Math.atan2(x,Math.max(z,1));const lim=Math.min(c.s.steer,Math.atan((c.s.wb[0]+c.s.wb[1])*13/Math.max(sp*sp,9))+.185);const v=this.V[(i+2)%r.n];
  return{steer:c.air?0:clamp(e*1.9/lim*.55,-1,1),throttle:sp<v?clamp((v-sp)*.6,.15,1):0,brake:sp>v+.8?clamp((sp-v)*.35,0,1):0,hb:false,analog:true}}}
