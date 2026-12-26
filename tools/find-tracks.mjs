// Looks for circuits: a fixed set of stunts in a random order with random bends between them, kept only when the road is free and a good length.
// node tools/find-tracks.mjs <name> <stunts> <min metres> <max metres> <seed> [seconds]     prints the best ones as letters (see PIECES in src/game/mytrack.js)
import {build} from '../src/game/mytrack.js';import {rng} from '../src/core/util.js';
const[name,must,lo,hi,seed,sec=40]=process.argv.slice(2),R=rng(+seed),end=Date.now()+sec*1000,out=[];let n=0;const pick=s=>s[Math.floor(R()*s.length)];
while(Date.now()<end){n++;const M=[...must].sort(()=>R()-.5);let p='',side=R()<.5?0:1;for(const m of M){p+=m;const k=R();if(k<.80)p+=pick(['LltBL','RryCR'][R()<.8?side:1-side]);if(k<.22)p+=pick('sSlr')}
 const t={name:'x',place:0,laps:2,parts:p},b=build(t);if(b.bad||b.len<lo||b.len>hi)continue;const bx=b.r.box,w=bx[2]-bx[0],h=bx[3]-bx[1],home=(b.len-b.w.len)/b.len,bends=[...p].filter(c=>/[lrLRtyuvBC]/.test(c)),both=/[lLtBu]/.test(p)&&/[rRyCv]/.test(p);
 out.push([(both?1:0)+Math.min(w,h)/Math.max(w,h)+Math.min(1,bends.length/8)-home*3-(w*h>1.6e6?1:0),p,Math.round(b.len),Math.round(w)+'x'+Math.round(h),home.toFixed(2)])}
out.sort((a,b)=>b[0]-a[0]);console.log(name,'tried',n,'free',out.length);for(const o of out.slice(0,4))console.log('  ',o[0].toFixed(2),...o.slice(1));
