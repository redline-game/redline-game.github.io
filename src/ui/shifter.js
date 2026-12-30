// The gear stick on computers: an open metal gate as in old supercars, in a round dial like the map and the speed beside it. Number keys move it, or the mouse drags it
// through the slots: out of a gear, along the middle, into the next one. Out of gear the engine turns freely. Phones have two paddles instead (touch.js). Looks: party.css, .gs
const P=34,R=28,LANE=8,HY=108; // distance of the columns, length of a slot, half of the middle lane, height of the middle lane in the dial (200 units wide)
const LIFT=30; // how far the knob stands above the gate
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
export class Shifter{
 constructor(n,input,buzz){this.n=n;this.i=input;this.buzz=buzz;this.N=0;this.id=null;this.x=this.y=0;
  n.addEventListener('pointerdown',e=>this.down(e));addEventListener('pointermove',e=>{if(e.pointerId===this.id)this.move(e)});for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId===this.id)this.up(t==='pointerup')})}
 // where a gear sits: 1 top left, 2 under it, 3 beside 1. Reverse has the last free place at the bottom
 at(g){if(g<0)g=this.N%2?this.N+1:this.N+2;return[(g-1>>1)*P,g%2?-R:R]}
 gear(x,y){const g=Math.round(x/P)*2+(y<0?1:2);return g<=this.N?g:g===(this.N%2?this.N+1:this.N+2)?-1:0}
 build(N){this.N=N;const C=this.C=Math.ceil((N+1)/2),HX=this.HX=100-(C-1)*P/2,X=c=>HX+c*P,slot=[];this.w=200;for(let c=0;c<C;c++){const t=this.gear(c*P,-1),b=this.gear(c*P,1);slot.push(`M${X(c)} ${HY-(t?R:0)}V${HY+(b?R:0)}`)}slot.push(`M${X(0)} ${HY}H${X(C-1)}`);const s=slot.join('');
  const num=[...Array(N)].map((_,i)=>i+1).concat(-1).map(g=>{const[x,y]=this.at(g);return`<text class="s-n" data-n="${g}" x="${HX+x}" y="${HY+y+(y<0?-17:27)}">${g<0?'R':g}</text>`}).join('');
  this.n.innerHTML=`<svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="sg" gradientUnits="userSpaceOnUse" x1="40" y1="62" x2="160" y2="156"><stop offset="0" stop-color="#f6f4fb"/><stop offset=".3" stop-color="#b3aec4"/><stop offset=".46" stop-color="#e8e5f0"/><stop offset=".7" stop-color="#8d88a1"/><stop offset="1" stop-color="#c9c5d6"/></linearGradient><linearGradient id="sc" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#4f4a63"/><stop offset=".3" stop-color="#fff"/><stop offset=".55" stop-color="#bdb8cc"/><stop offset="1" stop-color="#3a354e"/></linearGradient><radialGradient id="sk" cx=".36" cy=".26" r=".82"><stop offset="0" stop-color="#fff"/><stop offset=".26" stop-color="#eceaf4"/><stop offset=".66" stop-color="#a7a2ba"/><stop offset="1" stop-color="#4d4762"/></radialGradient><radialGradient id="sd" cx=".5" cy=".4" r=".62"><stop offset="0" stop-color="#2a2640"/><stop offset="1" stop-color="#110f1f"/></radialGradient></defs>
  <circle class="s-p" cx="100" cy="100" r="97" fill="url(#sd)"/><circle class="s-e" cx="100" cy="100" r="97"/>
  <path class="s-b" d="${s}"/><path class="s-g" d="${s}" stroke="url(#sg)"/><path class="s-r" d="${s}"/><path class="s-h" d="${s}"/>${num}<ellipse class="s-w" rx="15" ry="9"/><path class="s-s" fill="url(#sc)"/><ellipse class="s-c" rx="7" ry="5" fill="url(#sc)"/><g class="s-k"><circle r="17" fill="url(#sk)"/><circle class="s-o" r="16.600"/><text y="6.500"></text></g></svg>`;
  const q=k=>this.n.querySelector(k);this.K=q('.s-k');this.T=q('.s-k text');this.B=q('.s-c');this.A=q('.s-s');this.W=q('.s-w');this.L=Object.fromEntries([...this.n.querySelectorAll('.s-n')].map(e=>[e.dataset.n,e]))}
 // the stick leans: its foot is in the slot, the knob stands above it and moves further than the foot
 draw(){const m=(this.C-1)*P/2,bx=this.HX+this.x,by=HY+this.y,kx=bx+(this.x-m)*.13,ky=by-LIFT+this.y*.2,dx=kx-bx,dy=ky-by,l=Math.hypot(dx,dy)||1,px=-dy/l,py=dx/l,f=v=>v.toFixed(1);this.K.setAttribute('transform',`translate(${f(kx)} ${f(ky)})`);this.B.setAttribute('cx',f(bx));this.B.setAttribute('cy',f(by));this.W.setAttribute('cx',f(kx+9));this.W.setAttribute('cy',f(by+5));this.A.setAttribute('d',`M${f(bx-px*3.4)} ${f(by-py*3.4)}L${f(kx-px*4.6)} ${f(ky-py*4.6)}L${f(kx+px*4.6)} ${f(ky+py*4.6)}L${f(bx+px*3.4)} ${f(by+py*3.4)}z`)}
 // finger on the screen to a place in the gate
 pt(e){const b=this.n.getBoundingClientRect(),k=this.w/b.width;return[(e.clientX-b.left)*k-this.HX,(e.clientY-b.top)*k-HY]}
 down(e){e.preventDefault();if(this.id!=null||!this.c)return;cancelAnimationFrame(this.f);const[x,y]=this.pt(e);this.id=e.pointerId;this.p0=[x,y];this.o=[this.x,this.y];this.far=0;this.n.classList.add('held')}
 move(e){const[x,y]=this.pt(e),dx=x-this.p0[0],dy=y-this.p0[1];this.far=Math.max(this.far,Math.hypot(dx,dy));if(this.far<5)return;const tx=cl(this.o[0]+dx,0,(this.C-1)*P),ty=cl(this.o[1]+dy*1.15,-R,R),inn=Math.abs(this.y)>LANE;
  // inside a slot the stick only goes up and down. In the middle, or when the finger has crossed it, the nearest column counts
  if(!inn||ty*this.y<=0||Math.abs(ty)<=LANE)this.x=Math.abs(ty)<=LANE?tx:Math.round(tx/P)*P;this.y=ty;if(Math.abs(this.y)>LANE&&!this.gear(this.x,this.y))this.y=Math.sign(this.y)*LANE;
  const g=Math.abs(this.y)>R*.72?this.gear(this.x,this.y):0;if(g&&(g!==this.g||this.out))this.put(g);if(this.id==null)return;this.out=Math.abs(this.y)<R*.5;this.i.touch.cl=this.out;this.draw()}
 up(ok){this.id=null;this.out=false;this.i.touch.cl=false;this.n.classList.remove('held');if(ok&&this.far<5){/* a tap: on a number, or anywhere in its corner of the gate */const[x,y]=this.p0,k=[this.x+(this.x-(this.C-1)*P/2)*.13,this.y*1.2-LIFT];if(Math.hypot(x-k[0],y-k[1])>19){const g=this.gear(cl(x,0,(this.C-1)*P),y);if(g&&(g!==this.g||g<0))this.put(g)}}
  else if(Math.abs(this.y)>LANE){const g=this.gear(this.x,this.y);if(g&&g!==this.g)this.put(g)}this.home()}
 // asks the gearbox. It says no to a gear that would tear the engine apart
 put(g){this.out=false;if(this.c.setGear(g)){if(g!==this.g||g<0)this.buzz();this.g=g;this.label()}else{this.id=null;this.i.touch.cl=false;this.no();this.home()}}
 no(){this.n.classList.remove('held','no');void this.n.offsetWidth;this.n.classList.add('no')}
 // the stick finds its own way through the gate: out of the slot, along the middle, into the slot of the gear that is in
 home(){cancelAnimationFrame(this.f);const[X,Y]=this.at(this.g),W=[[this.x,this.y]];if(Math.abs(X-this.x)>1){if(Math.abs(this.y)>1)W.push([this.x,0]);W.push([X,0])}W.push([X,Y]);let L=0;const D=W.slice(1).map((p,i)=>{const d=Math.hypot(p[0]-W[i][0],p[1]-W[i][1]);L+=d;return d});if(L<.5)return;const T=60+L*1.1,t0=performance.now(),f=t=>{let u=cl((t-t0)/T,0,1);u=(1-(1-u)**2)*L;let i=0;while(i<D.length-1&&u>D[i])u-=D[i++];const k=D[i]?Math.min(1,u/D[i]):1;this.x=W[i][0]+(W[i+1][0]-W[i][0])*k;this.y=W[i][1]+(W[i+1][1]-W[i][1])*k;this.draw();if(t-t0<T)this.f=requestAnimationFrame(f)};this.f=requestAnimationFrame(f)}
 label(){this.T.textContent=this.g<0?'R':this.g;for(const k in this.L)this.L[k].classList.toggle('on',+k===this.g)}
 // every frame: which gear is in, and which number should light up red because it is time for it
 step(c){if(this.n.hidden)return;this.c=c;if(this.N!==c.s.gears.length){this.build(c.s.gears.length);this.g=null;this.hot=0}if(c.gear!==this.g&&this.id==null){const first=this.g==null;this.g=c.gear;this.label();if(first){[this.x,this.y]=this.at(this.g);this.draw()}else this.home()}
  const q=c.rpm/c.s.red,h=c.gear>0&&c.gear<this.N&&q>.9&&c.thr>.2?c.gear+1:c.gear>1&&q<.42&&!c.air?c.gear-1:0;if(h!==this.hot){this.L[this.hot]?.classList.remove('hot');this.L[h]?.classList.add('hot');this.hot=h}}
 // the race is over or paused: let go
 drop(){if(this.id!=null)this.up(false);this.i.touch.cl=false}
}
