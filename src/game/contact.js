// Car-to-car contact. Each player's own machine moves only its own car, so both sides take their half of the bump.
import {clamp} from '../core/util.js';
const C0=[1.35,0,-1.35],R0=.92;
// are two machines touching, with a little reach added?
export function touch(a,b,reach=.4){const C=a.s.seg||C0,R=a.s.rad||R0;if(Math.abs(a.p[1]-b.p[1])>1.8)return false;const dir=q=>[2*(q[0]*q[2]+q[1]*q[3]),1-2*(q[0]*q[0]+q[1]*q[1])],u=dir(a.q),v=dir(b.q);for(const i of C)for(const j of C)if(Math.hypot(a.p[0]+u[0]*i-b.p[0]-v[0]*j,a.p[2]+u[1]*i-b.p[2]-v[1]*j)<R*2+reach)return true;return false}
// solid: the other car is driven by the computer on this machine, so its half of the bump is handed to it in o.imp (speed) and o.sh (place)
export function bump(c,o,solid){let hit=0;const C=c.s.seg||C0,R=c.s.rad||R0;const f=c.fwd,q=o.q;const ox=2*(q[0]*q[2]+q[1]*q[3]),oz=1-2*(q[0]*q[0]+q[1]*q[1]);if(Math.abs(o.p[1]-c.p[1])>1.6||(o.p[0]-c.p[0])**2+(o.p[2]-c.p[2])**2>36)return 0;const I=o.imp||(o.imp=[0,0]),H=o.sh||(o.sh=[0,0]);
 // only the deepest pair of circles counts, so one touch is one clean push instead of nine small ones
 let pen=0,nx=0,nz=0,rx=0,rz=0;for(const a of C)for(const b of C){const x=f[0]*a,z=f[2]*a,dx=c.p[0]+x-o.p[0]-H[0]-ox*b,dz=c.p[2]+z-o.p[2]-H[1]-oz*b,d=Math.hypot(dx,dz);if(d>=R*2||d<1e-4||R*2-d<=pen)continue;pen=R*2-d;nx=dx/d;nz=dz/d;rx=x-nx*R;rz=z-nz*R}if(!pen)return 0;
 const k=Math.min(pen*.5,.12);c.p[0]+=nx*k;c.p[2]+=nz*k;if(solid){H[0]-=nx*k;H[1]-=nz*k}
 const vx=c.v[0]+c.w[1]*rz-o.v[0]-I[0],vz=c.v[2]-c.w[1]*rx-o.v[2]-I[1],vn=vx*nx+vz*nz;if(vn>=0)return 0;const rn=rz*nx-rx*nz,m=c.s.m,mo=o.s?.m||m,/* the heavier car gives way less */K=1/m+1/mo+rn*rn/c.s.I[1],j=-(-vn>2.5?1.42:1.05)*vn/K;
 c.v[0]+=nx*j/m;c.v[2]+=nz*j/m;c.w[1]+=clamp(rn*j/c.s.I[1]*.5,-1.1,1.1);if(solid){I[0]-=nx*j/mo;I[1]-=nz*j/mo;o.spun=(o.spun||0)+clamp((ox*-nz+oz*nx)*-vn*.03*Math.sign((c.p[0]-o.p[0])*ox+(c.p[2]-o.p[2])*oz),-.3,.3)}
 (c.hp||(c.hp=[0,0,0]))[0]=c.p[0]+rx;c.hp[1]=c.p[1];c.hp[2]=c.p[2]+rz;return-vn}
// a computer car answers a push: it is shoved aside or ahead, turned a little, and works its way back to its own line
export class Shove{
 constructor(){this.reset()}
 reset(){this.x=0;this.vx=0;this.vf=0;this.y=0;this.vy=0}
 // A: road frame, off: the lane it wants. Returns metres gained along the road this frame
 step(dt,p,A,off,lim){const I=p.imp,H=p.sh;if(I){this.vx+=I[0]*A.L[0]+I[1]*A.L[2];this.vf+=I[0]*A.T[0]+I[1]*A.T[2];this.x+=H[0]*A.L[0]+H[1]*A.L[2];const g=H[0]*A.T[0]+H[1]*A.T[2];I[0]=I[1]=H[0]=H[1]=0;this.g=g}else this.g=0;if(p.spun){this.vy+=p.spun*5;p.spun=0}
  this.vx=clamp(this.vx,-16,16);this.vf=clamp(this.vf,-30,18);this.x+=this.vx*dt;const o=off+this.x;if(Math.abs(o)>lim){this.x=Math.sign(o)*lim-off;if(this.vx*o>0)this.vx*=-.35}
  this.vx-=(this.vx*3.4+this.x*1.6)*dt;const f=this.vf*dt+this.g;this.vf*=Math.exp(-1.5*dt);this.vy-=(this.y*46+this.vy*8)*dt;this.y=clamp(this.y+this.vy*dt,-.5,.5);return f}
 turn(q){const s=Math.sin(this.y/2),c=Math.cos(this.y/2);if(Math.abs(s)<1e-4)return;const[x,y,z,w]=q;q[0]=x*c-z*s;q[1]=y*c+w*s;q[2]=z*c+x*s;q[3]=w*c-y*s}
}
