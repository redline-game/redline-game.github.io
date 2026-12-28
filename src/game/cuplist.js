// the games of a tournament, and how many lives they give there. police: how many cars chase
export const CUP=['falls','paint','flag','sumo','rush','trail','fight','chase'],cupLives={sumo:2,trail:2,fight:1},police=n=>Math.max(3,Math.min(5,9-n));
export const cupList=(n,rnd=Math.random)=>{const o=[];while(o.length<n){const L=CUP.filter(k=>k!==o[o.length-1]&&(o.length>=CUP.length||!o.includes(k)));o.push(L[rnd()*L.length|0])}return o};
