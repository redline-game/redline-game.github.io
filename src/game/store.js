const K='redline.v2';const D={name:'Driver',car:'kestrel',paint:{rf180:0,strada:0,kestrel:0,solenne:0,vortex:0,ironvale:0,norden:0,arden:0},best:{},friends:{},xp:0,cr:0,up:{},st:{races:0,wins:0,dist:0,time:0,drift:0,air:0,jumps:0,falls:0,top:0},ch:{},log:[],dh:{},set:{quality:'auto',volume:.6,sfx:1,mus:.6,rumble:true,auto:true,driftAssist:true,abs:true,tc:false,units:'km/h',motion:1,steady:false,touch:'wheel',autogas:true,bikeCam:.5}};
let s;try{s=JSON.parse(localStorage.getItem(K))}catch{}
export const S={...structuredClone(D),...(s||{})};S.set={...D.set,...S.set};S.paint={...D.paint,...S.paint};S.st={...D.st,...S.st};
// the circuits were rebuilt: ghosts from the old roads no longer fit them, so only their times are kept, in S.old
// docks and foundry then got their true lap length, so times from the short laps are set aside too
if(S.geo!==5){const gone=S.geo===4?/^(docks|foundry)\|/:/^(skyline|lagoon|twins|docks|works|crown|foundry)\|/;for(const n of['best','friends'])for(const k in S[n])if(gone.test(k)){if(n==='best')(S.old||(S.old={}))[k]={time:S[n][k].time,score:S[n][k].score,pos:S[n][k].pos};delete S[n][k]}S.geo=5}
// the floating wheel replaced the arrows as the standard way to steer by touch
if(!S.set.tv){S.set.tv=2;S.set.touch='wheel'}
delete S.street;if(!['kestrel','solenne','vortex','strada','ironvale','rf180','norden','arden'].includes(S.car))S.car='kestrel';
// new players get a made-up name; they can change it in Profile
const A=['Swift','Turbo','Drifty','Lucky','Midnight','Rapid','Silver','Wild','Neon','Dusty','Royal','Sharp','Velvet','Rogue','Sunny','Loud'],B=['Falcon','Fox','Comet','Badger','Viper','Otter','Rocket','Lynx','Raven','Moose','Shark','Panda','Wolf','Gecko','Tiger','Hornet'];
export const randomName=()=>{const r=a=>a[Math.random()*a.length|0];return`${r(A)}${r(B)}${10+(Math.random()*90|0)}`};
// touch screens: the car speeds up by itself, no pedals. Set once for everyone; the pedals can be turned on in Settings
// the player's own camera behind the car: height, distance and how far it looks down. .5 is the usual place
for(const k of['camH','camD','camT'])if(!(S.set[k]>=0&&S.set[k]<=1))S.set[k]=.5;
if(S.set.ped!==3){S.set.ped=3;S.set.autogas=true;S.set.touch='arrows'}
if(!S.name||S.name==='Driver'){S.name=randomName();try{localStorage.setItem(K,JSON.stringify(S))}catch{}}
export function save(){try{localStorage.setItem(K,JSON.stringify(S));return true}catch{return false}}
export const bestKey=(r,m)=>r+'|'+m;
export const better=(m,a,b)=>!b||(m==='drift'?a.score>b.score:m==='clock'?a.far>b.far:m==='race'?(a.pos<b.pos||a.pos===b.pos&&a.time<b.time):a.time<b.time);
