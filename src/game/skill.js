// How good the computer drivers are. Inside the game a level is a number: 0 easy, 1 normal, 2 hard, 3 expert, 4 insane, and anything between.
// "My level" is such a number too. It is kept for races, Tag and fights apart, and moves after every event so the next one is close.
import {S,save} from './store.js';import {clamp} from '../core/util.js';
export const LEVELS5={easy:'Easy',normal:'Normal',hard:'Hard',expert:'Expert',insane:'Insane'},KEYS=Object.keys(LEVELS5),TOP=4.5,LOW=-1.5;
// the value of a list of five at level x; past the last one it goes on in the same direction
export const at5=(L,x)=>{const i=clamp(Math.floor(x),0,3);return L[i]+(L[i+1]-L[i])*(x-i)};
// pace of the quickest rival in a race, 1 = the computer's recorded lap
const PACE5=[.80,.89,.95,1,1.05];
export const paceOf=x=>at5(PACE5,x);
export const levelOf=k=>{let i=0;while(i<3&&k>PACE5[i+1])i++;return i+(k-PACE5[i])/(PACE5[i+1]-PACE5[i])};
if(!S.sk||typeof S.sk!=='object')S.sk={};if(!S.lvp||typeof S.lvp!=='object')S.lvp={};
for(const k of['race','tag','fight']){if(!(S.sk[k]>=LOW&&S.sk[k]<=TOP))S.sk[k]=1;if(S.lvp[k]!=='me'&&!KEYS.includes(S.lvp[k]))S.lvp[k]='normal'}
export const chosen=k=>S.lvp[k];export const choose=(k,v)=>{S.lvp[k]=v;save()};
// name of a level, or 'me' -> number
export const num=(k,v)=>v==='me'?S.sk[k]:Math.max(0,KEYS.indexOf(v));
// shown to the player from 1 to 10: normal is 4.8, insane 9.3
export const shown=x=>(1+(x-LOW)*1.5).toFixed(1);
export const choices=k=>({...LEVELS5,me:`My level ${shown(S.sk[k])}`});
export const nameOf=(k,v)=>v==='me'?'my level':LEVELS5[v].toLowerCase();
// better rivals pay more
export const pays=x=>at5([.8,1,1.3,1.6,2],clamp(x,-.5,TOP));
// after an event. pos of n, or null when it was not driven on "My level": then only the time counts. own: the level the player's time was worth (races).
// A win never lowers the level and a last place never raises it.
export function learn(k,pos,n,own=null){const a=S.sk[k],t=own!=null&&Number.isFinite(own);let d=t?clamp((own-a)*.5,-.4,.5):0;if(pos!=null){d+=(.5-(n>1?(pos-1)/(n-1):0))*(t?.3:.7);if(pos===1)d=Math.max(d,.15);else if(pos===n)d=Math.min(d,-.15)}S.sk[k]=clamp(Math.round((a+d)*100)/100,LOW,TOP);save();return{from:a,to:S.sk[k]}}
