// Boss races: one against one. Medals open them, and whoever beats a boss drives away in the boss's car.
import {S,save} from './store.js';import {COST,owned} from './career.js';
// need: career medals, k: pace (1 = the computer's best lap), kind: how they drive, see CHARS in rivals.js
export const BOSSES=[
 {name:'Nico Falk',nick:'Sidewinder',car:'rf180',r:'docks',need:3,k:.85,kind:'aggressive',say:'Nice car. Shame about the driver.',tip:'Nico blocks the inside. Go round the outside and use nitro on the way out.'},
 {name:'Greta Holm',nick:'The Ice Queen',car:'norden',r:'frost',need:8,k:.88,kind:'clean',say:'The ice is my friend. It is not yours.',tip:'Greta never makes mistakes. Turn before the pale ice, never on it.'},
 {name:'Walt Mercer',nick:'Ironhand',car:'ironvale',r:'foundry',need:14,k:.91,kind:'aggressive',say:'I built this engine before you could walk.',tip:'Keep straight over the drop and pass Walt inside the tunnel.'},
 {name:'Zara Quill',nick:'Dust Fox',car:'harrow',r:'dunes',need:20,k:.92,kind:'charger',say:'You will only see my dust.',tip:'Zara starts slowly and gets faster and faster. Build a lead early.'},
 {name:'Silas Reed',nick:'Old Thunder',car:'brannock',r:'canyon',need:28,k:.94,kind:'starter',say:'Seven litres. No waiting.',tip:'Silas flies off the start. Stay calm, he slows down later.'},
 {name:'Dr. Ada Volt',nick:'The Professor',car:'arden',r:'aurora',need:38,k:.96,kind:'clean',say:'I have already worked out how you lose.',tip:'Land tricks on every jump. The nitro they give is what beats her.'},
 {name:'Valentina Cruz',nick:'Blade',car:'corvane',r:'neon',need:50,k:.98,kind:'aggressive',say:'This city is mine at night.',tip:'Save a full nitro for the last straight.'},
 {name:'Axel Stern',nick:'The Champion',car:'halden',r:'crown',need:64,k:1,kind:'charger',say:'Nobody has ever beaten me here.',tip:'He is hardly ever wrong. Upgrade your car, hit every pad and keep your combo alive.'}];
export const beaten=i=>!!S.boss?.[i];
export const wins=()=>BOSSES.filter((_,i)=>beaten(i)).length;
// the options of the race
export const bossRace=i=>{const b=BOSSES[i];return{route:b.r,mode:'race',boss:i,n:1,k:b.k,key:'|b'+i,title:`${b.name}, ${b.nick}`,tip:b.tip,weather:null,ghost:null}};
// after the race: what the player won, or null. The car, or half its price for somebody who already has it
export function beat(o,res){const b=BOSSES[o.boss];if(!b||res.pos!==1||beaten(o.boss))return null;(S.boss||(S.boss={}))[o.boss]=Date.now();const had=owned(b.car),cr=had?COST[b.car]/2:0;if(had)S.cr+=cr;else S.own.push(b.car);save();return{name:b.name,car:b.car,cr}}
