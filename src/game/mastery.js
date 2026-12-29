// Mastery: totals that go up level after level and never end. S.ms={id:level that has been paid}.
import {S,save} from './store.js';
const st=k=>+S.st?.[k]||0;
// b: what the first level needs, g: how much further each next level is, f: reads the total
export const LADDERS=[
 {id:'dist',n:'Road eater',d:'Kilometres driven',ic:'road',unit:'km',b:20,g:1.5,f:()=>st('dist')/1000},
 {id:'races',n:'Never tired',d:'Events finished',ic:'flag',unit:'',b:5,g:1.45,f:()=>st('races')},
 {id:'wins',n:'Winner',d:'Races won',ic:'cup',unit:'',b:3,g:1.5,f:()=>st('wins')},
 {id:'drift',n:'Smoke machine',d:'Drift points',ic:'drift',unit:'',b:10000,g:1.5,f:()=>st('drift')},
 {id:'tricks',n:'Show-off',d:'Tricks landed',ic:'spin',unit:'',b:10,g:1.5,f:()=>st('tricks')},
 {id:'combos',n:'Mixer',d:'Named combos landed',ic:'star',unit:'',b:5,g:1.5,f:()=>S.combos&&typeof S.combos==='object'?Object.values(S.combos).reduce((a,v)=>a+(+v||0),0):0},
 {id:'jumps',n:'Kangaroo',d:'Jumps landed',ic:'jump',unit:'',b:20,g:1.5,f:()=>st('jumps')},
 {id:'air',n:'Head in the clouds',d:'Minutes in the air',ic:'air',unit:'min',b:1,g:1.5,f:()=>st('air')/60},
 {id:'bull',n:'Sharp shooter',d:'Target Jump points',ic:'eye',unit:'',b:5000,g:1.5,f:()=>st('bull')},
 {id:'fight',n:'Last one standing',d:'Car fights won',ic:'crash',unit:'',b:3,g:1.5,f:()=>+S.arena?.win||0},
 {id:'tag',n:'Catch me',d:'Rounds of Tag won',ic:'tag',unit:'',b:3,g:1.5,f:()=>st('tagw')},
 {id:'pst',n:'Quick feet',d:'Perfect starts',ic:'time',unit:'',b:5,g:1.45,f:()=>st('pst')}];
// down to a number that is easy to read. The steps of this list are closer together than any g, so no two levels are the same
const EASY=[1,1.2,1.5,2,2.5,3,4,5,6,8];
const nice=v=>{const e=10**Math.floor(Math.log10(v)+1e-9),q=v/e+1e-9;let r=1;for(const x of EASY)if(x<=q)r=x;return e<10&&e>=1&&r%1&&r*e%1?Math.floor(r):+(r*e).toPrecision(3)};
// the total that level l needs
export const needOf=(L,l)=>l<1?0:l===1?L.b:L.b*L.g**(l-1)<10?Math.round(L.b+(l-1)*Math.max(1,L.b*.5)):nice(L.b*L.g**(l-1));
export const payOf=l=>100+25*(Math.max(1,l)-1);
const val=L=>{const v=L.f();return Number.isFinite(v)&&v>0?v:0},reach=L=>{const v=val(L);let l=0;while(l<400&&v>=needOf(L,l+1))l++;return l};
// a brand-new player starts at nothing and is paid from the first level on
if(S.ms&&(typeof S.ms!=='object'||Array.isArray(S.ms)))delete S.ms;if(!S.ms&&!st('races')&&!S.arena?.n)S.ms={};
const paid=L=>{const l=S.ms?.[L.id];return S.ms?Number.isInteger(l)&&l>0?l:0:reach(L)};
export const ladder=id=>{const L=LADDERS.find(l=>l.id===id);if(!L)return null;const lv=paid(L),v=val(L),from=needOf(L,lv),to=needOf(L,lv+1);return{lv,v:L.unit?Math.floor(v*10)/10:Math.floor(v),from,to,p:Math.max(0,Math.min(1,(v-from)/(to-from))),cr:payOf(lv+1)}};
export const LUMP=3000;
// pays every new level. The first time for somebody who played before: all levels at once for one sum
export function levelUps(){const out=[];if(!S.ms){S.ms={};let sum=0,all=0;for(const L of LADDERS){const l=S.ms[L.id]=reach(L);all+=l;for(let i=1;i<=l;i++)sum+=payOf(i)}if(all){const cr=Math.min(LUMP,sum);S.cr+=cr;out.push({n:'Everything so far',lv:all,cr})}save();return out}
 for(const L of LADDERS){const a=paid(L),b=reach(L);if(b<=a)continue;let cr=0;for(let i=a+1;i<=b;i++)cr+=payOf(i);S.ms[L.id]=b;S.cr+=cr;out.push({id:L.id,n:L.n,lv:b,cr})}if(out.length)save();return out}
export const masterySum=()=>LADDERS.reduce((a,L)=>a+paid(L),0);
