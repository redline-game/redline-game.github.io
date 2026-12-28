// The shop: twelve parts for every car, five stages each. One list for the physics and for the pages, so what the shop says is what the car does.
// Off in friend races and car fights, so those stay even.
import {EDITIONS} from '../sim/editions.js';import {CARS} from '../sim/car.js';import {S} from './store.js';
export const STEPS=5;
// g: shelf, n: name, d: what it does, i: icon, v: where the garage camera looks, w: price factor
export const PARTS={
 e:{g:'Power',n:'Engine block',d:'More power at every speed',i:'block',v:'e',w:1.1},t:{g:'Power',n:'Turbo',d:'More push in the upper half of the revs',i:'turbo',v:'e',w:1},p:{g:'Power',n:'Strong pistons',d:'The engine revs higher in every gear',i:'engine',v:'e',w:1},x:{g:'Power',n:'Exhaust',d:'More pull before the revs peak',i:'pipes',v:'n',w:.7},
 b:{g:'Drive',n:'Gearbox',d:'Changes gear faster',i:'gear',v:'e',w:.7},w:{g:'Drive',n:'Light body',d:'Less weight: quicker in everything',i:'light',v:'cars',w:1.2},a:{g:'Drive',n:'Aero kit',d:'Cuts the wind and presses the car down',i:'wing',v:'cars',w:.9},
 g:{g:'Handling',n:'Tyres',d:'Hold more in corners',i:'wheel',v:'g',w:1},s:{g:'Handling',n:'Suspension',d:'Turns in quicker and stays flatter',i:'spring',v:'g',w:.8},k:{g:'Handling',n:'Brakes',d:'Stop in less road',i:'disc',v:'g',w:.7},
 n:{g:'Nitro',n:'Nitro tank',d:'Nitro lasts longer',i:'nitro',v:'n',w:.8},o:{g:'Nitro',n:'Nitro pump',d:'Nitro pushes harder',i:'bolt',v:'n',w:1}};
const PRICE=[400,800,1500,2500,4000];
// stage l (0 to 4) of part k
export const price=(k,l)=>Math.round(PRICE[l]*PARTS[k].w/50)*50;
export const stage=(id,k)=>S.up[id]?.[k]||0;
// 0 to 60 stages
export const fitted=id=>Object.keys(PARTS).reduce((a,k)=>a+stage(id,k),0);
// plain-looking cars hide a strength. It works from the first metre, but the garage only tells after one finished event in that car.
// gd: nitro from drifting, gs: nitro that comes back by itself, ga: nitro a second in the air, gb: nitro a second while braking hard
export const SECRET={
 rf180:{n:'Slide charger',d:'Drifting fills the nitro twice as fast',f:o=>{o.gd=2}},
 marlow:{n:'Old lightning',d:'Nitro pushes 40% harder',f:o=>{o.np=(o.np||1)*1.4}},
 norden:{n:'Second wind',d:'Nitro comes back by itself three times as fast',f:o=>{o.gs=3}},
 harrow:{n:'Air scoop',d:'Every second in the air fills a third of the nitro',f:o=>{o.ga=.34}},
 ironvale:{n:'Hidden blower',d:'18% more power near the red line',f:(o,s)=>{const r=o.red||s.red;o.tq=(o.tq||s.tq).map(([n,t])=>[n,t*(1+.18*Math.min(1,Math.max(0,(n/r-.5)/.2)))])}},
 brannock:{n:'Second tank',d:'Nitro lasts 60% longer',f:o=>{o.tank=(o.tank||1)*1.6}},
 falkner:{n:'Widowmaker boost',d:'Nitro pushes 25% harder and lasts 25% longer',f:o=>{o.np=(o.np||1)*1.25;o.tank=(o.tank||1)*1.25}},
 kaido:{n:'Night runner',d:'Drifting fills the nitro faster, and it comes back by itself twice as fast',f:o=>{o.gd=1.6;o.gs=2}},
 castellan:{n:'Long legs',d:'The nitro tank lasts 40% longer',f:o=>{o.tank=(o.tank||1)*1.4}},
 arden:{n:'Storm battery',d:'Hard braking fills the nitro',f:o=>{o.gb=.3}}};
for(const id in EDITIONS){const x=SECRET[EDITIONS[id].of];if(x)SECRET[id]=x}
export const known=id=>!!(SECRET[id]&&S.seen?.[id]);
// after an event: true the first time a secret comes out
export const reveal=id=>{if(!SECRET[id]||known(id))return false;(S.seen||(S.seen={}))[id]=1;return true};
// what the bought parts change in the numbers of a car
export function parts(id,u=S.up[id]||{},secret=true){const s=CARS[id],q=k=>Math.min(STEPS,u[k]||0),o={};const X=secret&&SECRET[id];if(!Object.keys(PARTS).some(q)){if(X)X.f(o,s);return o}const E=1+.035*q('e'),r=1+.012*q('p');
 if(q('e')||q('t')||q('x')||q('p'))o.tq=s.tq.map(([n,t])=>{const h=n/s.red;return[n*r,t*E*(1+.03*q('t')*Math.min(1,Math.max(0,(h-.35)/.3))+.03*q('x')*Math.min(1,Math.max(0,(1.02-h)/.25)))]});
 if(q('p'))o.red=s.red*r;if(q('b'))o.shift=s.shift*(1-.12*q('b'));if(q('w')){const m=1-.014*q('w');o.m=s.m*m;o.I=s.I.map(v=>v*m)}
 if(q('a')){o.cd=s.cd*(1-.02*q('a'));o.cl=s.cl.map(v=>v*(1+.05*q('a')))}if(q('g'))o.mu=s.mu.map(v=>v*(1+.02*q('g')));
 if(q('s')||q('g'))o.feel={...s.feel,g:s.feel.g*(1+.008*q('s')+.006*q('g')),quick:s.feel.quick*(1+.03*q('s')),lean:s.feel.lean*(1-.06*q('s'))};
 if(q('k')){o.brake=s.brake.map(v=>v*(1+.06*q('k')));o.bg=1+.03*q('k')}o.tank=1+.12*q('n');o.np=1+.05*q('o');if(X)X.f(o,s);return o}
