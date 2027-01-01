// Runs of other people for the grid of a normal race. They come from the Rivals lists (src/net/rivals.js), where a driver's name and lap are public anyway.
import {post,ghost} from './board.js';
const kept=new Map();
// -> [{n: name, g: driven line}], at most three, never the player's own. Asked once per circuit and visit; after an error once more
export const realRuns=id=>{if(kept.has(id))return kept.get(id);const p=(async()=>{const o=await post({a:'top',e:'r-'+id,...key()}),L=(o.top||[]).filter(r=>r.g&&!r.me&&r.id);/* not always the same people */for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}const out=[];for(const r of L.slice(0,3))try{const g=await ghost('r-'+id,r.id);if(g)out.push({n:r.n,g})}catch{}return out})().catch(()=>{setTimeout(()=>kept.delete(id),3e4);return[]});kept.set(id,p);return p};
import {S} from '../game/store.js';const key=()=>S.ev?.k?{k:S.ev.k}:{};
