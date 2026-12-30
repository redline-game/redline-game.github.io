// Looks for things that poke into the space cars use: valley floor above the deck, barrels inside side ramps, one road through another. node tools/check-clash.mjs [id]
import {Ring,CIRCUITS} from '../src/world/ring.js';let bad=0;
for(const d of CIRCUITS){if(process.argv[2]&&d.id!==process.argv[2])continue;const r=new Ring(d);const fl=(x,z)=>{const u=Math.min(Math.max((x-r.x0)/r.gs,0),r.gx-1.01),v=Math.min(Math.max((z-r.z0)/r.gs,0),r.gz-1.01),i=u|0,j=v|0,a=u-i,b=v-j,q=(i,j)=>r.H[j*r.gx+i];return(q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b};
 const HALF=r.hw;let worst=0,at='',n=0;for(let i=0;i<r.n;i++){if(r.F[i]===1)continue;for(const t of[-HALF-.3,-HALF/2,0,HALF/2,HALF+.3]){const e=i*3,x=r.C[e]+r.L[e]*t,y=r.C[e+1]+r.L[e+1]*t,z=r.C[e+2]+r.L[e+2]*t,h=fl(x,z)-y;if(h>-.05){n++;if(h>worst||!at){worst=h;at=`${i*2} m, ${t} across`}}}}
 let road=0,ra='';for(let i=0;i<r.n;i+=2)for(let j=i+20;j<r.n;j+=2){if(r.n-(j-i)<20||r.F[i]===2||r.F[j]===2)continue;const h=Math.hypot(r.C[i*3]-r.C[j*3],r.C[i*3+2]-r.C[j*3+2]);if(h<HALF*2+1&&Math.abs(r.C[i*3+1]-r.C[j*3+1])<6.5){road++;ra=`${i*2}/${j*2}`}}
 const ok=!n&&!road;if(!ok)bad++;console.log(d.id.padEnd(9),ok?'clean':`ground through road at ${n} spots, worst ${worst.toFixed(2)} m at ${at}${road?`; roads too close ${road} at ${ra}`:''}`)}
console.log(bad?bad+' CIRCUITS CLASH':'NOTHING CLASHES');
