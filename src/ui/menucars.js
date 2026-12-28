// What the menus say about each car. The numbers come from the same figures the physics use, so a longer bar really is a faster car.
import {EDITIONS,LEGENDS} from '../sim/editions.js';import {CARS} from '../sim/car.js';import {S} from '../game/store.js';import {PARTS,parts,known} from '../game/upgrades.js';import {fmtInt} from '../core/util.js';import {COST,needTro,troOk} from '../game/career.js';
export const ORDER=['kestrel','rf180','marlow','norden','harrow','ironvale','falkner','kaido','strada','brannock','castellan','arden','corvane','vortex','ravento','solenne','seraph','halden','monarch',...LEGENDS];
// what the button to buy a car says: the price, or what is missing
export const deal=id=>troOk(id)?S.cr<COST[id]?['lock',`${fmtInt(COST[id])} credits`]:['car',`Buy for ${fmtInt(COST[id])}`]:['cup',`Reach ${fmtInt(needTro(id))} trophies`];
const memo=new Map();
// u: stages of the parts from the shop, see game/upgrades.js
export function perf(id,u=S.up[id]||{}){const key=id+known(id)+Object.keys(PARTS).map(k=>u[k]||0).join();if(memo.has(key))return memo.get(key);const b=CARS[id],s={...b,...parts(id,u,known(id))},mu=s.mu,peak=L=>Math.max(...L.map(([r,t])=>r*t));
 const tq=r=>{const t=s.tq;if(r<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(r<t[i][0])return t[i-1][1]+(t[i][1]-t[i-1][1])*(r-t[i-1][0])/(t[i][0]-t[i-1][0]);return 0};
 // a full-throttle run on a flat road: grip limit, automatic gearbox, drag and rolling losses
 const cl=s.cl[0]+s.cl[1],hold=v=>(s.m*9.81*(s.drive==='AWD'?(mu[0]+mu[1])/2:mu[1]*.6)+.5*v*v*s.cl[1]*mu[1])*.93;let v=0,t=0,t100=0,t200=0,G=0,cut=0,top=0;const dt=.02;while(t<60){const r=Math.max(v*1.03/s.R*s.gears[G]*s.fd*9.549,s.tq[0][0]+900);if(r>s.red-250&&G<s.gears.length-1&&cut<=0){G++;cut=s.shift}const F=cut>0?0:r>s.red+90?0:Math.min(tq(r)*s.gears[G]*s.fd*.92/s.R,hold(v));cut-=dt;v=Math.max(0,v+(F-1.2*v*v*s.cd-.00024*v*(s.m*9.81+1.08*v*v*cl))/s.m*dt);t+=dt;top=Math.max(top,v);if(!t100&&v>=27.78)t100=t;if(!t200&&v>=55.56)t200=t}v=top;
 const f=s.feel||{},lat=v=>(mu[0]+mu[1])/2*(1+.6*v*v*(s.cl[0]+s.cl[1])*.5/(s.m*9.81))*(f.g/(b.feel?.g||f.g||1)||1);
 // easy to slide: little rear grip, much steering lock, a car that hangs out far and does not snap back
 const drift=(f.slide||1)*2.6+s.steer*2.2+(1.8-mu[1])*2.2-(s.drive==='AWD'?1.1:0)-((f.calm||1)-1)*1.1;
 const o={top:v,t100,t200,g:lat(27.78),drift,power:Math.round(b.power*peak(s.tq)/peak(b.tq)),tank:3.4*(s.tank||1),m:s.m,red:s.red,shift:s.shift,stop:771/(2*Math.min(9.81*(mu[0]+mu[1])/2*1.05*(s.bg||1),2*(s.brake[0]+s.brake[1])/s.R/s.m)),push:s.np||1};memo.set(key,o);return o}
const lin=(x,a,b)=>Math.max(.06,Math.min(1,(x-a)/(b-a)));
export const speed=v=>Math.round(v*(S.set.units==='mph'?2.237:3.6));
// [label, share of the bar, text]
export function bars(id,u){const p=perf(id,u);return[['Top speed',lin(p.top,52,116),`${speed(p.top)} ${S.set.units}`],['0 to 100',lin(6.4-p.t100,.3,4.9),`${p.t100.toFixed(1)} s`],['Grip',lin(p.g,.65,2.1),`${p.g.toFixed(2)} g`],['Drift',lin(p.drift,2,7),`${(10*lin(p.drift,2,7)).toFixed(1)} / 10`]]}
// the same for the shop, with power and braking instead of drifting
export function shopBars(id,u){const p=perf(id,u),B=bars(id,u);return[['Power',lin(p.power,150,1800),`${fmtInt(p.power)} hp`],B[0],B[1],B[2],['100 to 0',lin(48-p.stop,4,30),`${p.stop.toFixed(1)} m`]]}
// what the next stage of one part gives, in numbers
export function gain(id,k,u){const l=u[k]||0,a=perf(id,u),b=perf(id,{...u,[k]:l+1}),t=(x,y,e)=>`${x} to ${y}${e}`,h=t(fmtInt(a.power),fmtInt(b.power),' hp');return{e:()=>h,t:()=>h,p:()=>`${h}, ${fmtInt(Math.round(b.red/50)*50)} rpm`,x:()=>`100 to 200: ${t((a.t200-a.t100).toFixed(2),(b.t200-b.t100).toFixed(2),' s')}`,b:()=>`Gear change: ${t(Math.round(a.shift*1e3),Math.round(b.shift*1e3),' ms')}`,w:()=>t(fmtInt(Math.round(a.m)),fmtInt(Math.round(b.m)),' kg'),a:()=>speed(a.top)===speed(b.top)?`At speed: ${5*(l+1)}% more hold`:t(speed(a.top),speed(b.top),' '+S.set.units),g:()=>`Grip: ${t(a.g.toFixed(2),b.g.toFixed(2),' g')}`,s:()=>`Turns in ${3*(l+1)}% quicker`,k:()=>`100 to 0: ${t(a.stop.toFixed(1),b.stop.toFixed(1),' m')}`,n:()=>t(a.tank.toFixed(1),b.tank.toFixed(1),' s of nitro'),o:()=>`Nitro push: +${5*(l+1)}%`}[k]()}
export const hp=(id,u)=>`${fmtInt(perf(id,u).power)} hp`;
