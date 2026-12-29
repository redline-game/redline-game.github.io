// The speed gauge: speed and gear in the middle, engine revs round it, the nitro tank as a thick ring outside.
// One small canvas, painted only when a number or a ring has moved, so it costs the page no layout at all.
import {ECO} from '../core/quality.js';
const A=.75*Math.PI,B=1.5*Math.PI,C=100,F='"Barlow Semi Condensed",system-ui,sans-serif';
const BOTTLE=new Path2D('M10 2.500h4M10.500 2.500v3.200C8.600 6.600 7.500 8.200 7.500 10.500V19a2.500 2.500 0 0 0 2.500 2.500h4a2.500 2.500 0 0 0 2.500-2.500v-8.500c0-2.300-1.100-3.900-3-4.800V2.500M7.500 12.500h9M7.500 17h9');
export class Gauge{
 constructor(box){this.box=box;const c=this.c=document.createElement('canvas');box.append(c);this.x=c.getContext('2d');this.key='';addEventListener('resize',()=>{this.sz=0});document.fonts?.ready.then(()=>{this.sz=0})}
 // the parts that never change are painted once per size
 size(){const w=this.box.clientWidth;if(!w)return false;this.dash=document.body.classList.contains('dash');if(this.dash)return this.dashSize(w);const pr=ECO?Math.min(1.5,Math.max(1,devicePixelRatio||1)):Math.min(3,Math.max(1.5,devicePixelRatio||1)),W=this.sz=Math.round(w*pr);this.c.width=this.c.height=W;this.key='';const f=this.f=document.createElement('canvas');f.width=f.height=W;const x=f.getContext('2d');x.scale(W/200,W/200);
  // flat dark dial; the engine arc is grey to white and turns red at the limit
  x.fillStyle=document.body.classList.contains('touch')?'rgba(24,24,28,.55)':'rgba(24,24,28,.85)';x.beginPath();x.arc(C,C,98,0,7);x.fill();
  this.arc(x,89,6,'rgba(255,255,255,.13)',0,1);this.arc(x,74,6,'rgba(255,255,255,.13)',0,1);this.arc(x,74,6,'rgba(229,20,47,.5)',.88,1);
  {const g=this.g=this.x.createLinearGradient(26,130,176,100);g.addColorStop(0,'#8d8d96');g.addColorStop(.45,'#b9b9c1');g.addColorStop(.75,'#e6e6ea');g.addColorStop(1,'#ffffff')}
  x.save();x.translate(C-10,152);x.scale(.92,.92);x.strokeStyle='#9fd8ff';x.lineWidth=2;x.lineCap=x.lineJoin='round';x.stroke(BOTTLE);x.restore();return true}
 // phones held sideways: one big number, the gear beside it and a slim bar of engine revs under them (200 x 84 units)
 dashSize(w){const pr=ECO?Math.min(2,Math.max(1,devicePixelRatio||1)):Math.min(3,Math.max(1.5,devicePixelRatio||1)),k=this.sk=w*pr/200;this.sz=1;this.key='';this.c.width=Math.round(200*k);this.c.height=Math.round(84*k);const f=this.f=document.createElement('canvas');f.width=this.c.width;f.height=this.c.height;const x=f.getContext('2d');x.scale(k,k);this.band(x,1,.34);return true}
 // the slanted blocks of the bar; the last four are red
 band(x,b,o){const N=20;for(let i=0;i<N;i++){if((i+.5)/N>b)break;const a=8+i*9;x.fillStyle=o<1?(i>=N-4?'rgba(190,24,48,.6)':'rgba(12,10,26,.5)'):i>=N-4?'#ff3350':'#fff';x.beginPath();x.moveTo(a+3,68);x.lineTo(a+10,68);x.lineTo(a+7,78);x.lineTo(a,78);x.fill()}}
 dashDraw(kmh,unit,gear,rev){if(!this.sz&&!this.size())return;const r=Math.round(rev*60),k=kmh+unit+gear+'|'+r;if(k===this.key)return;this.key=k;const x=this.x,q=r/60,hot=q>.87;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,this.c.width,this.c.height);x.drawImage(this.f,0,0);x.setTransform(this.sk,0,0,this.sk,0,0);this.band(x,q,1);
  x.shadowColor='rgba(8,6,20,.75)';x.shadowBlur=5*this.sk;x.shadowOffsetY=1.5*this.sk;x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle='#fff';x.font=`italic 700 66px ${F}`;const t=String(kmh),w=x.measureText(t).width;x.fillText(t,7,58);x.font=`600 16px ${F}`;x.fillStyle='#e4e2ee';x.fillText(unit,13+w,58);x.textAlign='right';x.fillStyle=hot?'#ff4a60':'#fff';x.font=`italic 700 36px ${F}`;x.fillText(gear,192,57);x.shadowColor='transparent';x.shadowBlur=x.shadowOffsetY=0}
 arc(x,r,w,col,a,b){if(b<=a)return;x.beginPath();x.arc(C,C,r,A+B*a,A+B*b);x.lineWidth=w;x.strokeStyle=col;x.stroke()}
 draw(kmh,unit,gear,rev,nitro,burn){const D=document.body.classList.contains('dash');if(D!==this.dash)this.sz=0;if(D)return this.dashDraw(kmh,unit,gear,rev);if(!this.sz&&!this.size())return;const r=Math.round(rev*40),n=Math.round(nitro*80),b=burn>.1?1:0,k=kmh+unit+gear+'|'+r+'|'+n+b;if(k===this.key)return;this.key=k;const x=this.x,W=this.sz;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,W);x.drawImage(this.f,0,0);x.setTransform(W/200,0,0,W/200,0,0);
  const hot=r>35;this.arc(x,89,6,b?'#e4f5ff':n>78?'#8fd6ff':'#58b4f5',0,n/80);x.strokeStyle='#0c0c0f';x.lineWidth=3;for(const q of[1/3,2/3]){const a=A+B*q;x.beginPath();x.moveTo(C+Math.cos(a)*83,C+Math.sin(a)*83);x.lineTo(C+Math.cos(a)*95,C+Math.sin(a)*95);x.stroke()}
  this.arc(x,74,6,hot?'#e5142f':this.g,0,r/40);
  x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=hot?'#ff4a60':'#b4b4bc';x.font=`italic 700 22px ${F}`;x.fillText(gear,C,73);x.fillStyle=b?'#c9ebff':'#fff';x.font=`italic 700 52px ${F}`;x.fillText(kmh,C-1,118);x.fillStyle='#b4b4bc';x.font=`600 14px ${F}`;x.fillText(unit,C,133);}
}
