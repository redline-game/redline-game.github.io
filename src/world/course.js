// Descent course definition + ground/wall queries used by the bike simulation.
import {clamp,lerp,smooth,wrap} from '../core/util.js';
export const DS=.5;
// len m, turn deg (+left), drop m, w width, k surface kind, L/R what stands at each side: h house, w low wall (view), t tall stone wall,
// r rail, o nothing (you can ride off), b rooftops below. up: how steep a kicker ends, hi: metres of air under the deck
const D1=[
 {l:9,t:0,d:.2,w:3.7,k:'wood',L:'r',R:'r'},           // start platform
 {l:13,t:0,d:3.6,w:3.7,k:'wood',L:'r',R:'r'},         // start ramp
 {l:16,t:0,d:1.5,w:5.7,k:'pave',L:'h',R:'w'},
 {l:18,t:-52,d:1.6,w:5.9,k:'pave',L:'h',R:'h'},
 {l:24,t:0,d:5.6,w:5.1,k:'stair',L:'h',R:'h'},
 {l:16,t:46,d:1.6,w:5.5,k:'pave',L:'h',R:'h'},
 {l:22,t:0,d:1.8,w:5.3,k:'pave',L:'h',R:'h'},
 {l:7,t:0,d:-.75,w:3.9,k:'wood',L:'r',R:'r',lip:1},   // kicker
 {l:6.5,t:0,d:2.3,w:4.3,k:'gap',L:'o',R:'o',id:'Alley gap'},
 {l:20,t:0,d:5.6,w:5.8,k:'pave',L:'h',R:'w',land:1},
 {l:22,t:-78,d:2.0,w:6.1,k:'pave',L:'h',R:'t'},
 {l:26,t:0,d:6.4,w:4.9,k:'stair',L:'h',R:'w'},
 {l:18,t:58,d:1.8,w:5.7,k:'pave',L:'h',R:'h'},
 {l:14,t:0,d:1.2,w:5.3,k:'pave',L:'h',R:'h'},
 {l:20,t:-34,d:2.2,w:4.9,k:'pave',L:'h',R:'h'},
 {l:14,t:0,d:1.2,w:4.9,k:'pave',L:'h',R:'h'},
 {l:6,t:0,d:-.55,w:3.9,k:'wood',L:'r',R:'r',lip:1},
 {l:7.5,t:0,d:2.9,w:4.3,k:'gap',L:'o',R:'o',id:'Rooftop gap'},
 {l:22,t:0,d:6.0,w:6,k:'wood',L:'r',R:'r',land:1},
 {l:12,t:0,d:1.0,w:5.7,k:'pave',L:'w',R:'w'},
 {l:24,t:84,d:2.4,w:6.3,k:'pave',L:'h',R:'t'},
 {l:22,t:0,d:5.2,w:5.1,k:'stair',L:'h',R:'h'},
 {l:16,t:-40,d:1.4,w:5.7,k:'pave',L:'h',R:'h'},
 {l:18,t:0,d:1.8,w:5.5,k:'pave',L:'h',R:'w'},
 {l:7,t:0,d:-.7,w:3.9,k:'wood',L:'r',R:'r',lip:1},
 {l:9,t:0,d:3.5,w:4.5,k:'gap',L:'o',R:'o',id:'Harbour jump'},
 {l:24,t:0,d:6.6,w:6.1,k:'pave',L:'w',R:'w',land:1},
 {l:16,t:30,d:.9,w:7.0,k:'pave',L:'h',R:'w'},
 {l:34,t:0,d:.4,w:9.0,k:'pave',L:'h',R:'w'},
];
// Rooftop Run: narrow decks over the roofs
const S0=[{l:9,t:0,d:.2,w:3.7,k:'wood',L:'r',R:'r'},{l:13,t:0,d:3.6,w:3.5,k:'wood',L:'r',R:'r',hi:3}],W=(l,t,d,w,o={})=>({l,t,d,w,k:'wood',L:'r',R:'r',hi:6,...o}),V=(l,t,d,w,o={})=>({l,t,d,w,k:'pave',L:'h',R:'h',...o}),K=(l,up,w=3.4)=>({l,t:0,d:-.5,w,k:'wood',L:'r',R:'r',lip:1,up,hi:6}),J=(l,d,id)=>({l,t:0,d,w:4,k:'gap',L:'o',R:'o',id}),P=(l,t,d,w,L='t',R='o',o={})=>({l,t,d,w,k:'dirt',L,R,...o}),ST=(l,d,w,L='h',R='h')=>({l,t:0,d,w,k:'stair',L,R});
const D2=[...S0,
 W(16,0,1.0,3.0),K(6,.26),J(6.5,2.2,'First roof'),W(18,0,5.2,4.2,{land:1}),
 W(18,-50,1.4,3.2),W(16,0,1.2,2.1,{L:'o',R:'o'}),W(18,54,1.4,3.2),
 W(12,0,1.0,2.8),K(6,.30),J(8,2.9,'Chimney gap'),W(20,0,6.2,4.2,{land:1}),
 W(20,62,1.6,3.3),W(14,0,.9,2.0,{L:'o',R:'o'}),W(18,-46,1.4,2.9),W(12,0,1.4,1.9,{L:'o',R:'o'}),
 W(12,0,1.0,3.0),K(7,.34),J(9.5,3.6,'Long gap'),W(22,0,7.4,4.4,{land:1}),
 W(22,-70,1.8,3.5),W(12,0,1.0,2.6),K(6,.28),J(7,2.6,'Double, one'),W(17,0,5.4,3.8,{land:1}),W(9,0,.5,3.2),K(6,.28),J(7,2.8,'Double, two'),W(20,0,6.2,4.0,{land:1,hi:3}),
 V(20,40,1.6,4.2),ST(20,4.6,3.6),V(16,-34,1.2,4.4),V(32,0,.6,8,{R:'w'})];
// Ramp Street: six tall ramps with long landings, made for flips
const D3=[...S0,
 V(16,0,1.4,5.4),K(8,.46,4.2),J(10,2.6,'Ramp one'),V(28,0,11.2,5.8,{land:1}),
 V(22,34,1.6,5.6),V(14,0,1.6,5.2),K(8,.50,4.2),J(11,2.8,'Ramp two'),V(28,0,11.6,5.8,{land:1,R:'w'}),
 V(24,-52,1.8,5.8),V(14,0,1.8,5.2),K(8.5,.54,4.2),J(11,3.2,'Ramp three'),V(30,0,12.8,5.8,{land:1}),
 V(24,44,1.6,5.8),V(24,0,1.4,5.6),V(14,0,1.6,5.2),K(8.5,.54,4.2),J(12,3.0,'Ramp four'),V(30,0,12.8,5.8,{land:1}),
 V(24,-40,1.6,5.8,{R:'t'}),V(16,0,2.0,5.2),K(9,.60,4.4),J(13,3.4,'The big one'),V(34,0,15.4,6.2,{land:1}),
 V(22,30,1.0,6.6),V(36,0,.5,8.6,{R:'w'})];
// Cliff Path: a dirt track cut into the hill, wall on one side and nothing on the other
const D4=[...S0,
 P(18,0,2.0,3.2,'w','w'),P(24,-44,2.4,3.0),P(16,0,2.0,2.5),P(26,64,2.6,3.2,'o','t'),P(18,0,2.8,2.4,'o','t'),
 P(24,-72,2.4,3.4),P(12,0,1.0,2.8),{...K(6,.26,3.0),L:'o',R:'o',hi:0},J(6,2.0,'Washed-out bridge'),P(18,0,5.4,3.8,'t','w',{land:1}),
 P(20,50,2.2,3.0,'o','t'),W(14,0,1.0,1.8,{L:'o',R:'o',hi:3}),P(22,-58,2.4,3.0),P(20,0,4.4,2.6),P(26,84,2.6,3.5,'o','t'),
 P(16,0,2.0,2.4,'o','t'),{...K(6,.30,3.0),L:'o',R:'o',hi:0},J(7.5,2.8,'Ravine'),P(20,0,6.4,3.8,'t','w',{land:1}),P(24,-66,2.4,3.2),W(12,0,.8,1.7,{L:'o',R:'o',hi:3}),
 P(20,42,1.8,3.0,'w','w'),P(18,0,1.6,3.2,'w','w'),V(34,0,.6,8,{L:'w',R:'w'})];
// Skyfall: everything at once, and longer
const D5=[...S0,
 W(12,0,1.0,2.6),K(7,.36),J(8.5,2.8,'Drop in'),W(24,0,8.6,4.2,{land:1}),W(18,-56,1.4,3.0),W(18,0,1.4,1.8,{L:'o',R:'o'}),W(18,52,1.4,3.0),
 W(12,0,1.4,3.0),K(8,.50,3.8),J(9.5,3.2,'Crane jump'),W(28,0,11.6,4.6,{land:1,hi:3}),V(22,-48,1.8,4.4),ST(24,6.4,3.4),V(20,64,1.8,4.2),V(12,0,1.2,3.6),
 K(6,.28,3.2),J(7,2.6,'Twin, one'),V(17,0,5.8,4.0,{land:1}),V(10,0,.6,3.6),K(6,.30,3.2),J(7.5,2.8,'Twin, two'),V(20,0,6.8,4.2,{land:1}),
 P(24,-76,2.4,3.4),P(16,0,2.0,2.3),P(24,58,2.4,3.0,'o','t'),W(14,0,1.0,1.7,{L:'o',R:'o',hi:4}),W(14,0,1.8,3.0,{hi:4}),K(9,.60,4.0),J(13,3.4,'Skyfall'),V(34,0,15.4,5.4,{land:1,R:'w'}),
 V(24,-44,1.6,5.0),V(12,0,1.0,4.2),K(7,.40,3.6),J(9.5,3.2,'Last call'),V(26,0,9.2,5.2,{land:1}),V(34,0,.6,8.6,{R:'w'})];
export const SPOTS={
 d1:{name:'Harbor Steps',text:'Stairs, alleys and three jumps down to the water.',def:D1,h0:2.4,top:74,time:[54,47,42],wx:'golden'},
 d2:{name:'Rooftop Run',text:'Narrow wooden decks over the roofs. Some have no rail.',def:D2,h0:.7,top:92,time:[56, 48, 43],wx:'day'},
 d3:{name:'Ramp Street',text:'Five tall ramps with long landings. Made for flips.',def:D3,h0:3.4,top:118,time:[62, 55, 49],wx:'golden'},
 d4:{name:'Cliff Path',text:'A dirt track barely wider than the bike, with a wall on one side and a drop on the other.',def:D4,h0:1.4,top:88,time:[58, 49, 43.5],wx:'overcast'},
 d5:{name:'Skyfall',text:'Roofs, stairs, cliffs and the tallest ramp in town.',def:D5,h0:5.2,top:132,time:[76, 65, 57.5],wx:'dusk'}};
export class Course{
 constructor(id='d1'){const sp=SPOTS[id]||SPOTS.d1;this.id=id;this.sp=sp;const def=sp.def,h0=sp.h0,top=sp.top;this.def=def;const X=[],Z=[],H=[],Y=[],W=[],S=[];let x=0,z=0,h=h0,y=top;const seg=this.seg=[];let acc=0;
  def.forEach((p,i)=>{const n=Math.round(p.l/DS);seg.push({...p,i0:X.length,i1:X.length+n,s0:acc,s1:acc+n*DS});acc+=n*DS;const prev=def[i-1],next=def[i+1];
   for(let j=0;j<n;j++){const u=(j+.5)/n;const e=p.t?Math.min(1,u/.25,(1-u)/.25)/.75:0;X.push(x);Z.push(z);H.push(h);W.push(p.w);S.push(i);
    // slope profile: kickers curve upwards, landings are straight ramps
    let g;if(p.lip)g=lerp(.1,-(p.up||.22),smooth(0,1,u));else g=p.d/p.l;Y.push(y);y-=g*DS;h+=e*p.t*Math.PI/180/p.l*DS;x+=Math.sin(h)*DS;z+=Math.cos(h)*DS}});
  this.n=X.length;this.len=(this.n-1)*DS;const f=a=>Float64Array.from(a);this.X=f(X);this.Z=f(Z);this.H=f(H);this.S=S;
  // smooth slope changes except at kicker lips
  const ys=Y.slice();for(let i=0;i<this.n;i++){const sg=def[S[i]];if(sg.k==='gap'||sg.lip)continue;let s=0,c=0;for(let j=-5;j<=5;j++){const k=clamp(i+j,0,this.n-1);if(def[S[k]].k==='gap'||(def[S[k]].lip&&j<0))continue;s+=Y[k];c++}ys[i]=s/c}this.Y=f(ys);
  const ws=W.map((_,i)=>{let s=0;for(let j=-4;j<=4;j++)s+=W[clamp(i+j,0,this.n-1)];return s/9});this.W=f(ws);this.out={};
  // the ground beneath a gap is a street far below; keep lip and landing heights for crash reasons
  this.gaps=seg.filter(s=>s.k==='gap').map(s=>({...s,lip:this.Y[s.i0-1],land:this.Y[s.i1]}));
  for(const g of this.gaps)for(let i=g.i0;i<g.i1;i++)this.Y[i]=g.land-5.5;
  this.splits=[.27,.52,.78].map(f=>f*this.len);this.fin=this.len-22;this.start=5}
 project(x,z,hint){let i=hint;if(i==null||i<0){let b=1e9;for(let k=0;k<this.n;k++){const d=(this.X[k]-x)**2+(this.Z[k]-z)**2;if(d<b){b=d;i=k}}}const D=j=>(this.X[j]-x)**2+(this.Z[j]-z)**2;let d=D(i);for(let g=0;g<40;g++){if(i+1<this.n&&D(i+1)<d){d=D(++i);continue}if(i>0&&D(i-1)<d){d=D(--i);continue}break}
  const h=this.H[i],dx=x-this.X[i],dz=z-this.Z[i];const a=clamp((dx*Math.sin(h)+dz*Math.cos(h))/DS,-1,1),j=clamp(i+(a>0?1:-1),0,this.n-1),w=Math.abs(a);const h2=h+wrap(this.H[j]-h)*w,cx=lerp(this.X[i],this.X[j],w),cz=lerp(this.Z[i],this.Z[j],w);const o=this.out;o.i=i;o.s=(i+a)*DS;o.t=(x-cx)*Math.cos(h2)-(z-cz)*Math.sin(h2);o.h=h2;o.w=lerp(this.W[i],this.W[j],w);const g=this.def[this.S[i]];
  o.y=(g.k==='gap')!==(this.def[this.S[j]].k==='gap')?this.Y[i]:lerp(this.Y[i],this.Y[j],w);o.k=g.k;{const G=q=>this.def[this.S[q]].k==='gap',i1=Math.min(i+1,this.n-1),i0=Math.max(0,i-1),a1=G(i1)===G(i)?i1:i,a0=G(i0)===G(i)?i0:i;o.g=a1>a0?(this.Y[a1]-this.Y[a0])/((a1-a0)*DS):0};o.seg=this.S[i];return o}
 at(s){const f=clamp(s/DS,0,this.n-1.001),i=Math.floor(f),w=f-i;return{x:lerp(this.X[i],this.X[i+1],w),z:lerp(this.Z[i],this.Z[i+1],w),y:lerp(this.Y[i],this.Y[i+1],w),h:this.H[i],i,w:this.W[i]}}
 // surface height for a wheel: stairs are felt as fast chatter
 ground(o,v){let y=o.y,r=0;if(o.k==='stair'){const p=(o.s%.42)/.42;r=(.5-Math.abs(p-.5))*.05}else if(o.k==='dirt')r=Math.sin(o.s*5.3)*.012+Math.sin(o.s*13.7+o.t*4)*.007;else if(o.k==='wood')r=((o.s%.2)<.02?-.004:0);else r=Math.sin(o.s*21)*.0022+Math.sin(o.s*8.3+o.t*5)*.003;return y+r}
}

