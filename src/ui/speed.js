// What speed and nitro do to the screen: streaks at the edges when going fast and a light blue wash while nitro burns.
import {clamp} from '../core/util.js';import {S} from '../game/store.js';
// thin streaks running out from the middle, drawn once and then only moved, so it costs almost nothing
const streaks=()=>{const c=document.createElement('canvas');c.width=960;c.height=540;const x=c.getContext('2d');x.translate(480,270);for(let i=0;i<120;i++){const a=Math.random()*6.283,r=330+Math.random()*150,l=60+Math.random()*190,w=.004+Math.random()*.006,g=x.createLinearGradient(Math.cos(a)*r,Math.sin(a)*r*.62,Math.cos(a)*(r+l),Math.sin(a)*(r+l)*.62);g.addColorStop(0,'rgba(226,240,255,0)');g.addColorStop(1,'rgba(226,240,255,.6)');x.fillStyle=g;x.beginPath();x.moveTo(Math.cos(a)*r,Math.sin(a)*r*.62);x.lineTo(Math.cos(a-w)*(r+l),Math.sin(a-w)*(r+l)*.62);x.lineTo(Math.cos(a+w)*(r+l),Math.sin(a+w)*(r+l)*.62);x.fill()}return c};
export class Speed{
 constructor(hud){const t=this.t=document.createElement('div');t.id='nfx';const l=this.l=streaks();l.id='sfx';hud.before(l,t);l.hidden=t.hidden=true;this.k=0;this.v=0;
  this.d=hud.querySelector('.hd-g')}
 off(){if(!this.on)return;this.on=false;this.l.hidden=this.t.hidden=true;this.d.style.transform='';this.z=''}
 frame(dt,c){this.on=true;const m=S.set.motion,na=c.na,top=78,f=clamp((c.speed-top*.42)/(top*.58),0,1),s=clamp(f*.75+na*.5,0,1)*m;
  // the wash stays on with camera motion turned down: it is how you see that nitro is burning
  this.t.hidden=na<.02;if(!this.t.hidden)this.t.style.opacity=(na*.28).toFixed(2);
  this.l.hidden=s<.03;if(!this.l.hidden){this.l.style.opacity=(s*.4).toFixed(2);this.k-=dt;if(this.k<=0){this.k=.045;const i=this.v=(this.v+1)%4;this.l.style.transform=`scale(${(i&1?-1:1)*(1+Math.random()*.16)},${(i&2?-1:1)*(1+Math.random()*.16)})`}}
  // the gauge grows a little with speed and nitro
  const z=(1+(f*.05+na*.07)*m).toFixed(2);if(z!==this.z)this.d.style.transform=`scale(${this.z=z})`}
}
