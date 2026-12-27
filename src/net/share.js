// The player's side of server/share.js: clips, players' tracks and crews. The key is the same random word as on the event leaderboard.
import {base} from './link.js';import {key} from './board.js';import {S} from '../game/store.js';
export const online=()=>!!base();
export async function ask(a,o={},ms=9000){const B=base();if(!B)throw Error('No connection to the server.');const r=await fetch(B+'/share',{method:'POST',body:JSON.stringify({a,...o,k:key()}),headers:{'Content-Type':'text/plain'},signal:AbortSignal.timeout(ms)});let j={};try{j=await r.json()}catch{}if(!r.ok){const e=Error(j.why||'No connection to the server.');e.code=r.status;throw e}return j}
export const name=()=>S.name;
