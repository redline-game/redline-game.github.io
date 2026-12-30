// Small building blocks for the menu pages: icons, medals, maps, sliders and switches. One look for all of them.
import {stormAt} from '../world/storm.js';import {MAPS} from '../game/maps.js';import {routeOf,lenOf,MEDALS} from '../game/routes.js';import {fmtTime,fmtInt} from '../core/util.js';
export const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
export const WX={change:'Changing',golden:'Golden hour',day:'Clear day',overcast:'Overcast',rain:'Rain',dusk:'Dusk',night:'Night',neon:'Neon night',desert:'Desert sun',snow:'Snow',ember:'Violet dusk',cloud:'Above the clouds',jungle:'Jungle haze',dunes:'Dune sunset',salt:'Salt glare',toxic:'Toxic night',moon:'Open space',aurora:'Northern lights',deep:'Deep water',savanna:'Dry season',sunset:'African sunset',evening:'Warm evening',fields:'Spring day',bamboo:'Morning mist',lantern:'Lantern light',fungi:'Glowing night',spore:'Violet night',cave:'Crystal light',amber:'Amber light',mars:'Martian day',phobos:'Martian night',candy:'Sugar sky',sherbet:'Pink evening',marble:'Sea breeze'};
// the choices for one road: no storms where there is no air
export const wxOf=R=>{const o={};for(const k in WX)if(k!=='change'||stormAt(R))if(!LATE.has(k)||k===R.weather)o[k]=WX[k];return o};
/* the light of the newest worlds is offered at home only, or the list would never end */const LATE=new Set(['savanna','sunset','evening','fields','bamboo','lantern','fungi','spore','cave','amber','mars','phobos','candy','sherbet','marble']);
export const MODES={time:'Time trial',drift:'Drift',race:'Race',tag:'Tag',clock:'Beat the clock',stunt:'Stunts'};
export const km=v=>(v/1000).toFixed(2)+' km',ORD=n=>n+(['','st','nd','rd'][n%100>10&&n%100<14?0:n%10]||'th'),dist=r=>(lenOf(r)/1000).toFixed(1)+' km';
export const val=(m,g)=>m==='clock'?km(g.far):m==='stunt'?fmtInt(g.pts):m==='drift'?fmtInt(g.score):m==='race'?`${ORD(g.pos)} place`:fmtTime(g.time);
export const GOAL=(m,v)=>m==='clock'?km(v):m==='drift'||m==='stunt'?`${fmtInt(v)} points`:m==='race'?(v===1?'Win':`${ORD(v)} or better`):`Under ${fmtTime(v).replace(/\.0+$/,'')}${v<60?' s':''}`;
import {ico} from './icons.js';export {ico};
export const MICO={time:'time',drift:'drift',race:'flag',tag:'tag',clock:'time',stunt:'jump'};
export const LOGO='<span class="logo"><span>REDLINE<br>FRONTIER</span><svg viewBox="0 0 26 22" aria-hidden="true"><path d="M0 22h10L26 0H16z"/></svg></span>';
export const cr=n=>`<span class="cr">${fmtInt(n)}<small>CR</small></span>`;
// bronze, silver and gold discs; an open ring is one you can still win
export const discs=n=>`<span class="mds" role="img" aria-label="${n?MEDALS[n-1]+' medal':'No medal yet'}">${[1,2,3].map(k=>`<i class="md ${n>=k?'m'+k:''}"></i>`).join('')}</span>`;
export const bar=(k,next)=>`<i class="xp">${next!=null&&next>k?`<u style="width:${(100*next).toFixed(1)}%"></u>`:''}<i style="width:${(100*Math.max(0,Math.min(1,k))).toFixed(1)}%"></i></i>`;
// a player's track shows the picture of the place it was built in
const art=id=>/^c_my/.test(id)?'c_'+(routeOf(id.slice(2)).base||'skyline'):id;
export const pic=(id,cls='')=>`<img class="${cls}" src="img/${art(id)}.webp" alt="" draggable="false">`;
// course outline seen from above (the game's x axis points left)
const memo={};
export const mapSvg=id=>memo[id]||(memo[id]=(()=>{const P=MAPS[id],xs=P.map(p=>-p[0]),ys=P.map(p=>-p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),k=100/Math.max(x1-x0,y1-y0,1),ox=50-(x0+x1)/2*k,oy=50-(y0+y1)/2*k,f=p=>[(-p[0]*k+ox).toFixed(1),(-p[1]*k+oy).toFixed(1)],s=f(P[0]);return`<svg class="map" viewBox="-6 -6 112 112" aria-hidden="true"><path d="M${P.map(p=>f(p).join(' ')).join('L')}${routeOf(id).ring?'Z':''}"/><circle cx="${s[0]}" cy="${s[1]}" r="4"/></svg>`})());
export const climb=id=>{const h=MAPS[id].map(p=>p[2]);return Math.round(Math.max(...h)-Math.min(...h))};
export const elev=id=>{const h=MAPS[id].map(p=>p[2]),a=Math.min(...h),b=Math.max(...h),k=30/Math.max(12,b-a);return`<svg class="elev" viewBox="0 0 220 38" preserveAspectRatio="none" aria-hidden="true"><path d="M0 38L${h.map((v,i)=>`${(i*220/(h.length-1)).toFixed(1)} ${(35-(v-a)*k).toFixed(1)}`).join('L')}L220 38Z"/></svg>`};
// one value out of a long list: arrows on both sides
export const cycle=(a,o,cur)=>{const K=Object.keys(o),i=Math.max(0,K.indexOf(String(cur))),n=K.length;return`<div class="cyc"><button data-a="${a}" data-v="${esc(K[(i+n-1)%n])}" aria-label="Previous" ${n<2?'disabled':''}>${ico('back')}</button><b>${o[K[i]]}</b><button data-a="${a}" data-v="${esc(K[(i+1)%n])}" aria-label="Next" ${n<2?'disabled':''}>${ico('go')}</button></div>`};
export const flip=(a,on,label)=>`<button class="swt" role="switch" aria-checked="${!!on}" aria-label="${label}" data-a="${a}" data-v="${on?0:1}"><i></i></button>`;
export const slide=(k,v,label,max=1)=>`<span class="sld"><input type="range" data-s="${k}" min="0" max="${max}" step="0.05" value="${v}" aria-label="${label}" style="--v:${(100*v/max).toFixed(0)}%"><b>${Math.round(100*v/max)}%</b></span>`;
export const left=ms=>{const m=Math.max(1,Math.round(ms/6e4)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?`${d} d ${h} h`:h?`${h} h ${m%60} min`:`${m} min`};
// level badge: a ring that fills with experience, its metal follows the level
export const badge=(r,cls='')=>`<span class="bdg ${r.l>=20?'g':r.l>=10?'s':r.l>=5?'b':''} ${cls}" role="img" aria-label="Level ${r.l}"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21"/><circle class="f" cx="24" cy="24" r="21" pathLength="100" stroke-dasharray="${(100*r.xp/r.need).toFixed(0)} 100"/></svg><b>${r.l}</b></span>`;
// the picture shown while a race is getting ready
export const loading=(o,R)=>`<main class="scr ldg"><div class="art">${pic('c_'+R.id)}</div><div class="lbox"><small>${o.net?'With friends':MODES[o.mode]}, ${R.name}</small><h2>${esc(o.title||R.name)}</h2><p>${esc(o.tip||TIPS[Math.random()*TIPS.length|0])}</p><i class="lbar"><i></i></i><p class="ld">Loading</p></div><div class="lmap">${mapSvg(R.id)}</div></main>`;
export const TIPS=['Hold Space to drift. Steer the other way to swing the car over.','Sliding fills the nitro tank faster than waiting does.','Brake in a straight line, then turn.','Press V to look back.','Lost? Press R to get back on the road where you are.','Barrels cost no speed and give a little nitro.','Tap Space in the air for a spin.'];
// ---- shared parts, looks in kit.css ----
// section title with the bent line; extra sits at the right end
export const sec=(t,extra='')=>`<h3 class="k-sec"><span>${t}</span>${extra}</h3>`;
// label and value with arrows. o: {key:text}; sends data-a=a with the previous or next key. one: only a forward arrow, as when the list is short
export const pick=(label,a,o,cur)=>{const K=Object.keys(o),i=Math.max(0,K.indexOf(String(cur))),n=K.length,b=(d,t,ic)=>`<button class="k-ar" data-a="${a}" data-v="${esc(K[(i+d+n)%n])}" aria-label="${label}, ${t}" ${n<2?'disabled':''}>${ico(ic)}</button>`;return`<div class="k-pick"><span><small>${label}</small><b>${o[K[i]]}</b></span>${b(-1,'previous','back')}${b(1,'next','go')}</div>`};
export const kbar=(k,next,cls='')=>`<i class="k-bar ${cls}">${next>k?`<u style="width:${(100*next).toFixed(1)}%"></u>`:''}<i style="width:${(100*Math.max(0,Math.min(1,k))).toFixed(1)}%"></i></i>`;
export const num=(label,v,unit='')=>`<div class="k-num"><small>${label}</small><b>${v}${unit?`<em>${unit}</em>`:''}</b></div>`;
export const tabs=(a,o,cur)=>`<div class="k-tabs">${Object.entries(o).map(([k,t])=>`<button data-a="${a}" data-v="${esc(k)}" class="${k===cur?'on':''}" aria-pressed="${k===cur}">${t}</button>`).join('')}</div>`;
