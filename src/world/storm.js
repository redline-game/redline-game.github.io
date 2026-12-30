// Weather that changes while you race: when it comes, when it goes and what it does to the road.
// Everything follows from one number (the seed) and the race clock, so friends in a room get the same storm at the same moment.
import {clamp,smooth} from '../core/util.js';
// loss: share of the grip that is gone when the road is as bad as it gets. tint: colour of the air. den: extra haze. v: how the drops fly (metres a second). len: seconds of flight seen as one streak. wide: metres. dust: colour the road takes on
export const STORMS={
 rain:{name:'Rain',loss:.15,wet:1,sun:.88,sky:.40,tint:[.80,.95,1.14],lum:.62,den:.0017,v:[2.5,-19,1.5],len:.028,wide:.019,col:[1.15,1.24,1.4],a:.85,n:1,flash:1,dust:null,news:[['Rain is coming','The road gets slippery'],['The road is wet','Brake earlier'],['The rain stops','The road dries slowly'],['The road is dry','Full grip again']]},
 snow:{name:'Snowstorm',loss:.13,wet:.12,sun:.80,sky:.25,tint:[.94,1,1.08],lum:.95,den:.0032,v:[9,-4.2,5],len:.004,wide:.055,col:[.94,.96,1],a:.8,n:.8,round:1,dust:[.72,.78,.86,.62],news:[['A snowstorm is coming','The road gets slippery'],['Snow on the road','Brake earlier'],['The snow stops','The road clears slowly'],['The road is clear','Full grip again']]},
 sand:{name:'Sandstorm',loss:.10,wet:0,sun:.72,sky:.30,tint:[1.20,.96,.70],lum:.80,den:.0042,v:[21,-1.2,9],len:.018,wide:.015,col:[1,.80,.56],a:.5,n:.9,dust:[.50,.35,.21,.5],news:[['A sandstorm is coming','You will see less'],['Sand on the road','Brake earlier'],['The wind drops','The sand blows away'],['The road is clear','Full grip again']]},
 ash:{name:'Ash storm',loss:.10,wet:0,sun:.45,sky:.05,tint:[1.10,.84,1.06],lum:1.25,den:.0026,v:[7,-3,-4],len:.004,wide:.045,col:[.56,.48,.62],a:.75,n:.7,round:1,flash:1,dust:[.17,.14,.20,.6],news:[['Ash is coming down','The road gets slippery'],['Ash on the road','Brake earlier'],['The ash stops','The road clears slowly'],['The road is clear','Full grip again']]}};
const KIND={frost:'snow',aurora:'snow',canyon:'sand',dunes:'sand',salt:'sand',caldera:'ash',moon:'',reef:'',lions:'sand',mars:'sand',phobos:'sand',acacia:'sand',cavern:'',shaft:'',glowcap:'',spores:'',sugar:'',lolly:''};
// what kind of storm a road gets, or '' where there is no air for one
export const stormAt=r=>KIND[r?.like||r?.base||r?.id]??'rain';
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const UP=13,DOWN=15,WET=17,DRY=32;
export class Storm{
 // dur: about how many seconds the race takes. way: 0 it comes, 1 it passes through, 2 it is there at the start and leaves
 constructor(kind,seed,dur=120){this.q=STORMS[kind];this.kind=kind;const s=Math.floor(Math.abs(seed))%4294967291,R=rnd(s|0),d=clamp(dur,60,300);R();const w=R();this.way=w<.4?0:w<.72?1:2;
  this.a=this.way===2?-1e4:d*(.12+.16*R());this.b=this.way===0?1e6:this.way===1?Math.max(this.a+UP+16,d*(.52+.10*R())):d*(.26+.16*R());this.top=.86+.14*R();
  // flashes of light, seldom and never in quick succession
  this.fl=[];if(this.q.flash){let t=Math.max(0,this.a)+UP*.7+R()*6;for(;t<Math.min(this.b,600);t+=11+R()*17)this.fl.push([t,.5+.5*R(),R()*6.28])}
  const N=this.q.news;this.news=[];if(this.way!==2)this.news.push([this.a+.5,...N[0]],[this.a+WET*.8+3,...N[1]]);if(this.way!==0)this.news.push([this.b+1.5,...N[2]],[this.b+4+DRY*.92,...N[3]])}
 // how strong it is at second t, 0 to 1
 k(t){return(this.way===2?1:smooth(this.a,this.a+UP,t))*(1-smooth(this.b,this.b+DOWN,t))*this.top}
 // how bad the road is: it takes a while to get wet and longer to dry
 wet(t){return(this.way===2?1:clamp((t-this.a-3)/WET,0,1))*(1-clamp((t-this.b-4)/DRY,0,1))}
 grip(t){return 1-this.q.loss*this.wet(t)}
 flash(t){for(const f of this.fl){const d=t-f[0];if(d<0)break;if(d<.9)return{v:f[1]*Math.exp(-d*5.5),d,a:f[2],f}}return null}}
