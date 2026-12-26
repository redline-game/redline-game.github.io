// Is there a complete loading screen for everything you can start? Every road with every mode and every event, every fighting place. Also the bar and the size of the pictures.
// node tools/check-loading.mjs
import {existsSync,statSync,readFileSync} from 'node:fs';import {registerHooks} from 'node:module';
registerHooks({load:(u,c,n)=>u.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:n(u,c)});
let touch=false;globalThis.document={body:{classList:{contains:c=>c==='touch'&&touch}}};
const L=await import('../src/ui/loading.js'),R=await import('../src/game/routes.js'),{ARENAS,POWERS}=await import('../src/sim/brawl.js'),{CARS}=await import('../src/sim/car.js'),{TAG_ROUTES}=await import('../src/game/tagrules.js'),{CIRCUITS}=await import('../src/world/ring.js');
const root=new URL('../',import.meta.url);Object.assign(R.PACE,JSON.parse(readFileSync(new URL('public/ghosts/index.json',root))));let bad=0,n=0;const seen=new Map(),fail=(w,t)=>{bad++;console.log('FAIL',w,t)};
const text=h=>h.replace(/<svg[\s\S]*?<\/svg>/g,' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function look(w,h,steps){n++;const t=text(h);for(const x of['undefined','NaN','null','Infinity','[object'])if(h.replaceAll('onerror=null','').includes(x))fail(w,'has '+x);if(h.includes('<b>Max'))fail(w,'a name is not made safe');
 for(const m of h.matchAll(/<img[^>]* src="([^"]+)"/g)){const f=new URL('public/'+m[1],root);if(!existsSync(f))fail(w,'no picture '+m[1]);else if(/l_/.test(m[1])&&statSync(f).size>62e3)fail(w,`${m[1]} is ${(statSync(f).size/1024).toFixed(0)} KB`)}
 if(!/src="img\/l_/.test(h))fail(w,'no own picture');const tip=/class="lx-tip">[\s\S]*?<\/div><\/div>/.exec(h)?.[0]||'',P=[...tip.matchAll(/<p>([^<]+)<\/p>/g)].map(m=>m[1]);if(!P.length||P.some(p=>p.length<12||p.length>120))fail(w,'tip: '+P.join(' / '));
 const g=/class="lx-o">([^<]*)</.exec(h)?.[1]||'';if(g.length<12)fail(w,'no goal');if(!/class="lx-map/.test(h)||!/<dt>/.test(h))fail(w,'no map or facts');if((h.match(/<i class="(on)?"><\/i>/g)||[]).length<steps.length)fail(w,'bar parts');if(touch&&/\bSpace\b/.test(t))fail(w,'says Space on a touch screen');return{t,P}}
const players=Object.keys(CARS).slice(0,8).map((car,i)=>({id:i,name:i?'Friend '+i:'<b>Max & Co',car}));
for(touch of[false,true]){
 for(const r of R.ALL){for(const mode of r.ring?['race','time','drift','clock']:['time','drift']){const o={route:r.id,mode,n:3,k:.9,car:'kestrel'},v=look(`${r.id} ${mode}`,L.loading(o,r),L.raceSteps(o,r));if(!touch){const k=v.P.join('|');if(seen.has(k))fail(`${r.id} ${mode}`,'same tips as '+seen.get(k));seen.set(k,`${r.id} ${mode}`)}}
  for(const mode of['time','drift',...(TAG_ROUTES.includes(r.id)?['tag']:[])]){const o={route:r.id,mode,net:true,car:'rf180',dur:18e4};look(`${r.id} ${mode} with friends`,L.loading(o,r,{players}),L.raceSteps(o,r))}
  if(TAG_ROUTES.includes(r.id)){const o={route:r.id,mode:'tag',n:4,dur:18e4,title:'Tag',tip:r.name};look(`${r.id} tag`,L.loading(o,r),L.raceSteps(o,r))}}
 R.LEVELS.forEach((l,i)=>{const r=R.routeOf(l.r),o={route:l.r,mode:l.m,level:i,n:l.n,k:l.k,tip:l.tip,title:l.name};const v=look(`event ${i+1}`,L.loading(o,r),L.raceSteps(o,r));if(!v.t.includes(l.name))fail(`event ${i+1}`,'name missing')});
 for(const a in ARENAS)for(const car in POWERS){const p={arena:a,car,n:3,lives:2,level:'normal'};look(`fight ${a} ${car}`,L.fightLoading(p),L.fightSteps(4))}}
// the numbers are the ones of the road
for(const c of CIRCUITS){const loops=Object.values(c.on).flat().filter(q=>/^(loop|coil|lean|wings)$/.test(q[0])).length,f=L.facts(R.routeOf(c.id),'race').find(q=>/^Loop/.test(q[0]));if((f?.[1]||0)!==loops)fail(c.id,`shows ${f?.[1]} loops, the road has ${loops}`)}
// the bar moves on real steps only, one part each, and ends full
{const el=()=>({textContent:'',className:''}),I=[el(),el(),el(),el(),el()],b=el(),t=el(),node={querySelectorAll:()=>I,querySelector:s=>s.endsWith('b')?b:t,isConnected:true};let go;const g={gfx:{setWeather:async()=>{},prime:async()=>{}},ring:()=>new Promise(r=>go=r),road:async()=>{},setCar:async()=>{},prime:async()=>{}};L.watch(g);const o={mode:'race',n:3},r=R.routeOf('neon');L.follow(node,L.raceSteps(o,r),{race:true,ring:true,id:'neon'});
 const full=()=>I.filter(i=>i.className==='ok').length,step=(w,k)=>{if(full()!==k)fail('bar '+w,`${full()} parts full, not ${k}`)};const p=g.ring('neon');await new Promise(r=>setTimeout(r,60));step('while the road loads',0);go();await p;await 0;step('road is there',1);const c=g.setCar();step('light is set',2);await c;await 0;step('car is there',3);const q=g.prime();step('grid is full',4);await q}
console.log(`${n} screens, ${seen.size} different pairs of tips, ${bad} problems`);process.exit(bad?1:0);
