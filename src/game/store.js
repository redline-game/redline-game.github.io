const K='redline.v2';const D={name:'Driver',car:'kestrel',paint:{rf180:0,strada:0,kestrel:0,solenne:0,vortex:0,ironvale:0},best:{},friends:{},xp:0,cr:0,up:{},st:{races:0,wins:0,dist:0,time:0,drift:0,air:0,jumps:0,falls:0,top:0},ch:{},log:[],dh:{},set:{quality:'auto',volume:.6,auto:true,driftAssist:true,abs:true,tc:false,units:'km/h',motion:1,steady:false,touch:'arrows',bikeCam:.5}};
let s;try{s=JSON.parse(localStorage.getItem(K))}catch{}
export const S={...structuredClone(D),...(s||{})};S.set={...D.set,...S.set};S.paint={...D.paint,...S.paint};S.st={...D.st,...S.st};
// the circuits were rebuilt: ghosts from the old roads no longer fit them, so only their times are kept, in S.old
if(S.geo!==5){for(const n of['best','friends'])for(const k in S[n])if(/^(skyline|lagoon|twins|docks|works|crown|foundry|pier|neon|tide)\|/.test(k)){if(n==='best')(S.old||(S.old={}))[k]={time:S[n][k].time,score:S[n][k].score,pos:S[n][k].pos};delete S[n][k]}S.geo=5}
delete S.street;if(!['kestrel','solenne','vortex','strada','ironvale','rf180'].includes(S.car))S.car='kestrel';
// new players get a made-up name; they can change it in Profile
const A=['Swift','Turbo','Drifty','Lucky','Midnight','Rapid','Silver','Wild','Neon','Dusty','Royal','Sharp','Velvet','Rogue','Sunny','Loud'],B=['Falcon','Fox','Comet','Badger','Viper','Otter','Rocket','Lynx','Raven','Moose','Shark','Panda','Wolf','Gecko','Tiger','Hornet'];
export const randomName=()=>{const r=a=>a[Math.random()*a.length|0];return`${r(A)}${r(B)}${10+(Math.random()*90|0)}`};
if(!S.name||S.name==='Driver'){S.name=randomName();try{localStorage.setItem(K,JSON.stringify(S))}catch{}}
export function save(){try{localStorage.setItem(K,JSON.stringify(S));return true}catch{return false}}
export const bestKey=(r,m)=>r+'|'+m;
export const better=(m,a,b)=>!b||(m==='drift'?a.score>b.score:m==='clock'?a.far>b.far:m==='race'?(a.pos<b.pos||a.pos===b.pos&&a.time<b.time):a.time<b.time);
