// A whole time trial in a link short enough for a chat message. Not the car's place in the world is stored but its place on the road:
// how far, how far to the side, how high and which way it points, two and a half times a second. The road itself fills in the rest.
import {clamp,wrap} from '../core/util.js';import {CARS} from '../sim/car.js';import {checkName} from '../core/names.js';import {Ghost,packRun} from './ghost.js';
const EVERY=8,HZ=20,DT=EVERY/HZ,QD=.15,QT=.1,QH=.08,QY=Math.PI/64;
// --- numbers to bits: common values take a fraction of a bit, the model learns while it writes
const model=()=>{const P={};return k=>P[k]||(P[k]={p:.5,n:0})};
const learn=(m,b)=>{m.n++;m.p=clamp(m.p+((b?1:0)-m.p)/Math.min(m.n+1.6,26),.004,.996)};
class Enc{constructor(){this.lo=0;this.hi=0xffffffff;this.o=[]}
 bit(m,b){const x=this.lo+Math.floor((this.hi-this.lo)*m.p);b?this.hi=x:this.lo=x+1;learn(m,b);while(((this.lo^this.hi)>>>24)===0){this.o.push(this.hi>>>24);this.lo=(this.lo<<8)>>>0;this.hi=((this.hi<<8)|255)>>>0}}
 end(){/* the fewest bytes that still lie between the two borders */this.o.push(((this.lo>>>24)+1)&255);return this.o}}
class Dec{constructor(u){this.u=u;this.i=4;this.lo=0;this.hi=0xffffffff;this.x=0;for(let k=0;k<4;k++)this.x=((this.x<<8)|(u[k]||0))>>>0}
 bit(m){const x=this.lo+Math.floor((this.hi-this.lo)*m.p),b=this.x<=x;b?this.hi=x:this.lo=x+1;learn(m,b);while(((this.lo^this.hi)>>>24)===0){this.lo=(this.lo<<8)>>>0;this.hi=((this.hi<<8)|255)>>>0;this.x=((this.x<<8)|(this.u[this.i++]||0))>>>0}return b}}
// one whole number, in context c: zero or not, sign, size, then the digits. io(m,b): writes b, or reads and gives it
function num(io,M,c,v){if(!io(M(c+'z'),v===0?0:1))return 0;const s=io(M(c+'s'),v<0?1:0),a=Math.abs(v||0);let n=0;if(v!==undefined)n=31-Math.clz32(a);let k=0;while(k<16&&io(M(c+'n'+k),k<n?1:0))k++;let r=1;for(let i=k-1;i>=0;i--)r=r*2+(io(M(c+'d'+k+(i>=k-2?'.'+r:'_'+i)),(a>>i)&1)?1:0);return s?-r:r}
const cls=v=>{v=Math.abs(v);return v<1?0:v<3?1:v<8?2:3};
// all rows [distance, side, height, direction], as differences from what was to be expected
function rows(io,n,R){const M=model(),out=[];let p=[0,0,0,0],d=[0,0,0,0],e=[0,0,0,0];for(let i=0;i<n;i++){const q=[];for(let k=0;k<4;k++){const g=k===0?p[0]+d[0]:k===1?p[1]+Math.round(d[1]*.6):p[k],x=num(io,M,k+'c'+cls(e[k])+(k===2?cls(p[2]):''),R?R[i][k]-g:undefined);q[k]=g+x;e[k]=x;d[k]=q[k]-p[k]}p=q;out.push(q)}return out}
const A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const to64=u=>{let s='';for(let i=0;i<u.length;i+=3){const v=(u[i]<<16)|((u[i+1]||0)<<8)|(u[i+2]||0),n=Math.min(3,u.length-i)+1;for(let k=0;k<n;k++)s+=A64[(v>>(18-6*k))&63]}return s};
const from64=s=>{const o=[];for(let i=0;i<s.length;i+=4){let v=0,n=Math.min(4,s.length-i);for(let k=0;k<4;k++)v=v<<6|(k<n?A64.indexOf(s[i+k]):0);for(let k=0;k<n-1;k++)o.push((v>>(16-8*k))&255)}return Uint8Array.from(o)};
const sum=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(Math.imul(h,33)^s.charCodeAt(i))>>>0;return(h%46656).toString(36).padStart(3,'0')};
// --- the road under a car. ring: a circuit; otherwise the mountain road, r: its route
export const roadOf=(world,r)=>r.ring?{len:world.len,find(p,h){const o=world.project(p[0],p[1],p[2],h);return{i:o.i,s:world.lapS(o.s),t:o.t,h:o.h,F:o.T,L:o.L,N:o.N}},at(d){return world.at(world.s0+d)}}
 :{len:0,find(p,h){const T=world.track||world,o=T.project(p[0],p[2],h),A=this.at(o.s);return{i:o.i,s:o.s,t:o.t,h:p[1]-A.p[1],F:A.T,L:A.L,N:A.N}},at(s){const T=world.track||world,a=T.at(s),y=T.at(s+2).y-T.at(s-2).y,l=Math.hypot(4,y);return{p:[a.x,a.y,a.z],T:[Math.sin(a.h)*4/l,y/l,Math.cos(a.h)*4/l],L:[Math.cos(a.h),0,-Math.sin(a.h)],N:[0,1,0]}}};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],fwd=q=>[2*(q[0]*q[2]+q[1]*q[3]),2*(q[1]*q[2]-q[0]*q[3]),1-2*(q[0]*q[0]+q[1]*q[1])];
// run: a recorded time trial with data. Gives the code, or '' when this run can not be sent
export function encode(run,road,track=''){if(run.mode!=='time'||!run.data)return'';const g=new Ghost(run),n=Math.floor((g.n-1)/EVERY)+2,R=[];let h=-1,last=null,d=0;
 for(let j=0,i=0;i<g.n;i++){const a=g.a.subarray(i*9,i*9+9),o=road.find(a,h);h=o.i;if(last===null)d=road.len&&o.s>road.len/2?o.s-road.len:o.s;else{let q=o.s-last;if(road.len){if(q<-road.len/2)q+=road.len;if(q>road.len/2)q-=road.len}d+=q}last=o.s;
  if(i===j*EVERY||i===g.n-1){const f=fwd([a[3],a[4],a[5],a[6]]),row=[d/QD,clamp(o.t,-14,14)/QT,clamp(o.h,-10,40)/QH,Math.atan2(dot(f,o.L),dot(f,o.F))/QY].map(Math.round);R.push(row);if(i===j*EVERY)j++;if(i===g.n-1&&R.length<n)R.push(row)}}
 const E=new Enc();rows((m,b)=>{E.bit(m,b);return b},n,R);const s=['1',track?'my'+track.replace('.','!'):run.route,run.car,/^[a-z]+/.exec(run.weather||'')?.[0]||'day',Math.round(run.time*1000).toString(36),g.n.toString(36),to64(new TextEncoder().encode(String(run.name||'').slice(0,16))),to64(E.end())].join('~');return s+'~'+sum(s)}
// What a link says about itself, every field checked: it was written by somebody else. null: not a ghost link, or a part is missing
export function peek(code){const s=String(code||''),k=s.lastIndexOf('~');if(s.length>12000||k<0||sum(s.slice(0,k))!==s.slice(k+1))return null;const m=/^1~([\w!-]{2,160})~([a-z0-9]{2,12})~([a-z]{2,12})~([0-9a-z]{1,6})~([0-9a-z]{1,4})~([\w-]{0,70})~([\w-]{8,11000})~/.exec(s);if(!m||!Object.hasOwn(CARS,m[2]))return null;
 const time=parseInt(m[4],36)/1000,n=parseInt(m[5],36);if(!(time>5&&time<900)||Math.abs(n-time*HZ)>4)return null;let name='';try{name=new TextDecoder().decode(from64(m[6]))}catch{}const c=checkName(name),my=/^my\d/.test(m[1]);return{v:1,code:s,route:my?'':m[1],track:my?m[1].slice(2).replace('!','.'):'',car:m[2],weather:m[3],mode:'time',time,score:0,n,name:c.ok?c.name:'A friend'}}
// for the leaderboard server, which has no roads: how far a link's car got and its highest speed over two seconds, in m/s. null: not a real run
export function trace(code){const g=peek(code),m=g&&/~([\w-]+)~\w+$/.exec(g.code);if(!m)return null;const n=Math.floor((g.n-1)/EVERY)+2,D=new Dec(from64(m[1]));let R;try{R=rows(mm=>D.bit(mm),n)}catch{return null}let top=0;for(let i=0;i<n;i++){if(!R[i].every(Number.isFinite)||Math.abs(R[i][1])>150||Math.abs(R[i][2])>520)return null;if(i>=5)top=Math.max(top,(R[i][0]-R[i-5][0])*QD/(5*DT))}/* standing still for the first half second, as every car does at Go */if(Math.abs(R[0][0])*QD>80||(R[1][0]-R[0][0])*QD>25)return null;return{...g,far:(R[n-1][0]-R[0][0])*QD,top}}
// The drawn lap: puts a checked link back on the road. len: how far this event goes. null when the run in it is not a real one
export function expand(g,road,len){const m=/~([\w-]+)~\w+$/.exec(g.code);if(!m)return null;const n=Math.floor((g.n-1)/EVERY)+2,D=new Dec(from64(m[1])),R=rows(mm=>D.bit(mm),n);
 for(let i=1;i<n;i++)if(!(Math.abs(R[i][0]-R[i-1][0])*QD<150)||Math.abs(R[i][1])>150||Math.abs(R[i][2])>520)return null;if(!(Math.abs(R[n-1][0]-R[0][0])*QD>len*.97))return null;
 /* the last row belongs to the end of the run, not to the next step */const tEnd=(g.n-1)/HZ,T=i=>i===n-1?tEnd:i*DT;for(let i=1;i<n;i++)R[i][3]=R[i-1][3]+Math.round(wrap((R[i][3]-R[i-1][3])*QY)/QY);
 const at=(k,i,w)=>{const a=R[Math.max(0,i-1)][k],b=R[i][k],c=R[Math.min(n-1,i+1)][k],e=R[Math.min(n-1,i+2)][k];/* a car that was put back did not glide there */if(k===0&&Math.abs(c-b)*QD>50)return w<.5?b:c;return b+.5*w*(c-a+w*(2*a-5*b+4*c-e+w*(3*(b-c)+e-a)))};
 const buf=[];let pv=0;for(let j=0;j<g.n;j++){const t=j/HZ,i=Math.min(n-2,Math.floor(t/DT)),w=clamp((t-T(i))/Math.max(.02,T(i+1)-T(i)),0,1),A=road.at(at(0,i,w)*QD),x=at(1,i,w)*QT,h=at(2,i,w)*QH,y=at(3,i,w)*QY,p=[0,1,2].map(e=>A.p[e]+A.L[e]*x+A.N[e]*h),c=Math.cos(y),s=Math.sin(y);
  const F=[0,1,2].map(e=>A.T[e]*c+A.L[e]*s),l=Math.hypot(...F)||1;F.forEach((v,e)=>F[e]=v/l);let N=A.N;const X=[N[1]*F[2]-N[2]*F[1],N[2]*F[0]-N[0]*F[2],N[0]*F[1]-N[1]*F[0]],lx=Math.hypot(...X)||1;X.forEach((v,e)=>X[e]=v/lx);N=[F[1]*X[2]-F[2]*X[1],F[2]*X[0]-F[0]*X[2],F[0]*X[1]-F[1]*X[0]];
  const v=(at(0,Math.min(n-2,i+1),0)-at(0,i,0))*QD/DT,br=v<pv-2.5?1:0;if(w<.13)pv=v;buf.push([...p,...quat(X,N,F),clamp(Math.sin(y)*-2,-1,1),br])}
 return{...g,...packRun(buf)}}
// columns x, y, z to a turn
function quat(X,Y,Z){const t=X[0]+Y[1]+Z[2];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(Y[2]-Z[1])/s,(Z[0]-X[2])/s,(X[1]-Y[0])/s,s/4]}else if(X[0]>Y[1]&&X[0]>Z[2]){const s=Math.sqrt(1+X[0]-Y[1]-Z[2])*2;q=[s/4,(Y[0]+X[1])/s,(Z[0]+X[2])/s,(Y[2]-Z[1])/s]}else if(Y[1]>Z[2]){const s=Math.sqrt(1+Y[1]-X[0]-Z[2])*2;q=[(Y[0]+X[1])/s,s/4,(Z[1]+Y[2])/s,(Z[0]-X[2])/s]}else{const s=Math.sqrt(1+Z[2]-X[0]-Y[1])*2;q=[(Z[0]+X[2])/s,(Z[1]+Y[2])/s,s/4,(X[1]-Y[0])/s]}const l=Math.hypot(...q)||1;return q.map(v=>v/l)}
