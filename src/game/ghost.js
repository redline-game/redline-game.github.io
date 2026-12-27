// Recorded runs: 20 samples a second, packed small enough to save locally or send to a friend as a file.
import {clamp,lerp} from '../core/util.js';import {CARS} from '../sim/car.js';
const HZ=20,B=22;
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const un=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
// rows of [x,y,z, four of the turn, steering, brake] as text
export function packRun(buf){const u=new Uint8Array(buf.length*B),d=new DataView(u.buffer);buf.forEach((a,i)=>{const o=i*B;for(let k=0;k<3;k++)d.setFloat32(o+k*4,a[k],true);for(let k=0;k<4;k++)d.setInt16(o+12+k*2,Math.round(clamp(a[3+k],-1,1)*32767),true);d.setInt8(o+20,Math.round(clamp(a[7],-1,1)*127));d.setInt8(o+21,a[8])});return{n:buf.length,data:b64(u)}}
export class Recorder{
 constructor(){this.reset()}
 reset(){this.buf=[];this.n=0;this.splits=[]}
 sample(t,c,brake){while(this.n<=t*HZ&&this.n<HZ*900){this.buf.push([...c.p,...c.q,c.steer,brake?1:0]);this.n++}}
 pack(meta){return{v:1,...meta,splits:this.splits,...packRun(this.buf)}}
}
export class Ghost{
 constructor(g){this.meta=g;/* above 1: played back slower than it was driven, for the easier computer rivals */this.sl=g.slow||1;const u=un(g.data);const n=this.n=Math.floor(u.length/B),d=new DataView(u.buffer);this.a=new Float32Array(n*9);for(let i=0;i<n;i++){const o=i*B,k=i*9;for(let j=0;j<3;j++)this.a[k+j]=d.getFloat32(o+j*4,true);for(let j=0;j<4;j++)this.a[k+3+j]=d.getInt16(o+12+j*2,true)/32767;this.a[k+7]=d.getInt8(o+20)/127;this.a[k+8]=d.getInt8(o+21)}}
 // progress at every sample, so the gap can be shown in seconds at the same place on the road
 index(track,prog){let h=-1;this.s=new Float32Array(this.n);let m=-1e9;for(let i=0;i<this.n;i++){const o=track.project(this.a[i*9],this.a[i*9+2],h,this.a[i*9+1]);h=o.i;m=Math.max(m,prog(o.s));this.s[i]=m}return this}
 at(t,o){const f=clamp(t/this.sl*HZ,0,this.n-1),i=Math.min(Math.floor(f),this.n-2),w=f-i,a=this.a,k=Math.max(0,i)*9,l=k+9;for(let j=0;j<3;j++)o.p[j]=lerp(a[k+j],a[l+j],w);let dot=0;for(let j=0;j<4;j++)dot+=a[k+3+j]*a[l+3+j];const s=dot<0?-1:1;let q=0;for(let j=0;j<4;j++){o.q[j]=lerp(a[k+3+j],a[l+3+j]*s,w);q+=o.q[j]**2}q=1/Math.sqrt(q);for(let j=0;j<4;j++)o.q[j]*=q;o.steer=lerp(a[k+7],a[l+7],w);o.brake=a[k+8];o.done=f>=this.n-1;return o}
 timeAt(p){const s=this.s;if(!s||p<=s[0])return 0;if(p>=s[this.n-1])return this.meta.time;let a=0,b=this.n-1;while(b-a>1){const m=(a+b)>>1;if(s[m]<=p)a=m;else b=m}return(a+(p-s[a])/Math.max(1e-4,s[b]-s[a]))/HZ*this.sl}
}
// Files from friends are untrusted: check every field before using them.
export function validGhost(g){return!!g&&g.v===1&&typeof g.data==='string'&&g.data.length<900000&&/^[A-Za-z0-9+/=]+$/.test(g.data)&&typeof g.route==='string'&&Object.hasOwn(CARS,g.car)&&['time','drift','race'].includes(g.mode)&&Number.isFinite(g.time)&&g.time>1&&g.time<900&&Number.isFinite(g.score??0)&&g.n>20&&g.n<20000&&atobLen(g.data)===g.n*B&&finite(g)}
const atobLen=s=>s.length/4*3-(s.endsWith('==')?2:s.endsWith('=')?1:0);
const finite=g=>{try{return new Ghost(g).a.every(v=>Number.isFinite(v)&&Math.abs(v)<20000)}catch{return false}};
