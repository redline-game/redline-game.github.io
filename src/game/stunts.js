// Stunt combos: tricks in one jump make a named combo, and everything stylish that follows soon after keeps the chain alive.
// pay of a trick (see TRICKS in render/feel.js) x 100 = points. The chain is worth its points x its length, and is lost in a crash.
const W=7,MAX=8;
// [name, the tricks it is made of in any order, extra pay]. A group name (roll) stands for left or right; rollL and rollR for one side only
export const COMBOS=[['Zigzag',['rollL','rollR'],.5],['Blender',['spin','roll'],.5],['Whirlwind',['spin','back'],.5],['Boomerang',['spin','front'],.5],['Cyclone',['back','roll'],.6],['Avalanche',['front','roll'],.6],['Yo-yo',['back','front'],.7],['Drill',['cork','roll'],.8],['Hurricane',['cork','back'],.8],['Comet',['cork','front'],.8],['Mirror',['corkL','corkR'],1],['Tornado',['twist','roll'],1],['Supernova',['twist','cork'],1.4],['Lift-off',['heli','back'],.8],['Meteor',['storm','front'],1.2],['Earthquake',['storm','back'],1.2],['Vortex',['storm','cork'],1.6],['Skyfall',['heli','twist'],1.6],['Black hole',['storm','heli'],1.8],['Big bang',['storm','twist'],2]];
export const MORE=[['Hat trick','The same trick three times in one jump',1.2],['Triple threat','Three different tricks in one jump',1.5],['Grand slam','Four different tricks in one jump',2.5],['No gravity','Six tricks in one jump',3]];
export const ALLC=[...COMBOS.map(c=>c[0]),...MORE.map(c=>c[0])];
const grp=k=>k.replace(/\d?[LR]?$/,'');
export function named(J){const n=J.length;if(n===6)return MORE[3];if(n>3&&new Set(J.slice(-4).map(grp)).size===4)return MORE[2];if(n>2){const G=J.slice(-3).map(grp);if(G.every(g=>g===G[0]))return MORE[0];if(new Set(G).size===3)return MORE[1]}if(n<2)return null;const a=J[n-2],b=J[n-1],is=(k,p)=>k===p||grp(k)===p;return COMBOS.find(([,[p,q]])=>is(a,p)&&is(b,q)||is(a,q)&&is(b,p))||null}
export class Combo{
 constructor(){this.w=W;this.mx=MAX;this.reset()}
 reset(){this.total=0;this.best=0;this.made=[];this.clear()}
 clear(){this.jump=[];this.n=0;this.pts=0;this.t=0;this.end=false}
 get mult(){return Math.min(this.mx,Math.max(1,this.n))}
 get worth(){return Math.round(this.pts*this.mult/10)*10}
 // a finished trick. k: which one, name and pay from TRICKS. Returns what to show and what it is worth in nitro
 trick(k,name,pay){const J=this.jump,same=J.length&&J[J.length-1]===k,again=J.includes(k);J.push(k);const c=named(J);let run=1;for(let i=J.length-2;i>=0&&J[i]===k;i--)run++;const p=pay*(again?.7:1+.2*(J.length-1))+(c?c[2]:0);this.n++;this.pts+=p*100;this.t=this.w;if(c)this.made.push(c[0]);return{label:c?c[0]:same&&run===2?'Double '+name.toLowerCase():name,combo:c?c[0]:null,pay:p,mult:this.mult,worth:this.worth}}
 // the wheels are down: the next jump starts a new list. A trick that is still turning belongs to this jump
 land(turning){if(turning)this.end=true;else{this.jump=[];this.end=false}}
 done(){if(this.end){this.jump=[];this.end=false}}
 // a perfect landing or a loop: one more link. small: a barrel or a close pass only keeps the chain alive
 link(p=.5,small=false){if(!this.n)return false;if(!small)this.n++;this.pts+=p*100;this.t=this.w;return true}
 // Stunt World: a big jump, a loop or a drift counts by itself and can begin a chain
 add(pts){this.n++;this.pts+=pts;this.t=this.w;return this.worth}
 // hold: the clock stands still in the air and inside loops. Returns the points when the chain ends
 step(dt,hold){if(!this.n||hold)return 0;this.t-=dt;return this.t<=0?this.bank():0}
 bank(){const w=this.worth;this.total+=w;this.best=Math.max(this.best,w);this.clear();return w}
 drop(){const w=this.worth;this.clear();return w}
}
