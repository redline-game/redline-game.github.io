// Builds the sounds away from the game's own thread. Ask with {id,kind,name,...}, the answer is {id,ch,rate}.
import {SR,engine,CARFX,UI} from './dsp.js';import {STEMS} from './score.js';
let R={};
export function build(q,rec=R){const{kind:k,name:n}=q;const o=k==='car'?(q.wide?[0,1]:[0]).map(c=>engine(rec,n,q.band,q.red,c)):k==='fx'?CARFX[n](rec):k==='ui'?UI[n]():STEMS[n]();return Array.isArray(o)?o:[o]}
if(typeof WorkerGlobalScope!=='undefined')onmessage=e=>{const q=e.data;if(q.rec){R=q.rec;return}try{const ch=build(q);postMessage({id:q.id,ch,rate:SR},ch.map(c=>c.buffer))}catch(x){postMessage({id:q.id,err:String(x?.stack||x)})}};
