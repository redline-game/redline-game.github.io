// What the menus say about each car. The numbers come from the same figures the physics use, so a longer bar really is a faster car.
import {CARS} from '../sim/car.js';import {S} from '../game/store.js';import {fmtInt} from '../core/util.js';
export const ORDER=['kestrel','rf180','marlow','norden','harrow','ironvale','strada','brannock','arden','corvane','vortex','solenne','halden'];
const memo=new Map();
// u: upgrade steps. The steps are worth the same as in game.js: 3.5% torque, 2% grip, 12% nitro each
export function perf(id,u=S.up[id]||{}){const e=u.e||0,g=u.g||0,n=u.n||0,key=[id,e,g,n].join();if(memo.has(key))return memo.get(key);const s=CARS[id],kT=1+.035*e,mu=s.mu.map(v=>v*(1+.02*g));
 const tq=r=>{const t=s.tq;if(r<=t[0][0])return t[0][1]*kT;for(let i=1;i<t.length;i++)if(r<t[i][0])return kT*(t[i-1][1]+(t[i][1]-t[i-1][1])*(r-t[i-1][0])/(t[i][0]-t[i-1][0]));return 0};
 // a full-throttle run on a flat road: grip limit, automatic gearbox, drag and rolling losses
 const cl=s.cl[0]+s.cl[1],hold=v=>(s.m*9.81*(s.drive==='AWD'?(mu[0]+mu[1])/2:mu[1]*.6)+.5*v*v*s.cl[1]*mu[1])*.93;let v=0,t=0,t100=0,G=0,cut=0,top=0;const dt=.02;while(t<60){const r=Math.max(v*1.03/s.R*s.gears[G]*s.fd*9.549,s.tq[0][0]+900);if(r>s.red-250&&G<s.gears.length-1&&cut<=0){G++;cut=s.shift}const F=cut>0?0:r>s.red+90?0:Math.min(tq(r)*s.gears[G]*s.fd*.92/s.R,hold(v));cut-=dt;v=Math.max(0,v+(F-1.2*v*v*s.cd-.00024*v*(s.m*9.81+1.08*v*v*cl))/s.m*dt);t+=dt;top=Math.max(top,v);if(!t100&&v>=27.78)t100=t}v=top;
 const f=s.feel||{},lat=v=>(mu[0]+mu[1])/2*(1+.6*v*v*(s.cl[0]+s.cl[1])*.5/(s.m*9.81))*(f.turn||1);
 // easy to slide: little rear grip, much steering lock, a car that hangs out far and does not snap back
 const drift=(f.slide||1)*2.6+s.steer*2.2+(1.8-mu[1])*2.2-(s.drive==='AWD'?1.1:0)-((f.calm||1)-1)*1.1;
 const o={top:v,t100,g:lat(27.78),drift,power:Math.round(s.power*kT/10)*10,tank:3.4*(1+.12*n)};memo.set(key,o);return o}
const lin=(x,a,b)=>Math.max(.06,Math.min(1,(x-a)/(b-a)));
export const speed=v=>Math.round(v*(S.set.units==='mph'?2.237:3.6));
// [label, share of the bar, text]
export function bars(id,u){const p=perf(id,u);return[['Top speed',lin(p.top,52,116),`${speed(p.top)} ${S.set.units}`],['0 to 100',lin(6.4-p.t100,.3,4.9),`${p.t100.toFixed(1)} s`],['Grip',lin(p.g,.65,2.1),`${p.g.toFixed(2)} g`],['Drift',lin(p.drift,2,7),`${(10*lin(p.drift,2,7)).toFixed(1)} / 10`]]}
export const hp=(id,u)=>`${fmtInt(perf(id,u).power)} hp`;
