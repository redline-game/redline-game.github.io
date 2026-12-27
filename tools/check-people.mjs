// Tests who is online, friends and invitations without a browser: node tools/check-people.mjs
import {makeOnline,store1,idOf,GONE} from '../server/online.js';let t=1e12,bad=0,n=0;const ok=(s,v)=>{n++;if(!v)bad++;console.log(v?'ok  ':'BAD ',s)};
const K=i=>i.toString(16).padStart(24,'0'),D=new Map(),store={all:()=>[...D].map(([k,v])=>[k,JSON.parse(v)]),put:(k,v)=>D.set(k,JSON.stringify(v)),del:k=>D.delete(k)};let O=makeOnline(store,()=>t);
const I=[];for(let i=0;i<6;i++)I.push(await idOf(K(i)));const F=[[],[],[],[],[],[]],hi=async(i,o={})=>(await O.call({a:'hi',k:K(i),n:'Fox '+i,c:'kestrel',st:'menu',f:F[i],...o},'1'))[1],act=async(i,a,j,o={})=>O.call({a,k:K(i),id:I[j],...o},'1');
ok('one player, one online',(await hi(0)).n===1);let r=await hi(1,{l:1});ok('two online, and the list shows the other one',r.n===2&&r.all.length===1&&r.all[0].n==='Fox 0');ok('the secret word is never shown',!JSON.stringify(r).includes(K(0))&&r.all[0].id===I[0]);
ok('a bad name is not shown',(await hi(2,{n:'f_ck'}),(await hi(1,{l:1})).all.find(x=>x.id===I[2]).n==='Driver'));
ok('no invitation to strangers',(await act(0,'inv',1,{code:'ABCD'}))[0]===403);ok('a request goes out',(await act(0,'add',1))[0]===200);r=await hi(1);ok('and arrives',r.in.length===1&&r.in[0].t==='add'&&r.in[0].n==='Fox 0'&&r.fr.length===0);
ok('asking twice is one message',(await act(0,'add',1),(await hi(1)).in.length===1));ok('not friends before the yes',(await hi(0,{f:[I[1]]})).fr.length===0);
r=await act(1,'add',0);ok('yes makes both friends',r[1].both===1);F[1].push(I[0]);r=await hi(0);ok('the other one hears it',r.in.some(m=>m.t==='yes'&&m.id===I[1]));F[0].push(I[1]);const q=Math.max(...r.in.map(m=>m.q));r=await hi(0,{q});ok('a message that was read is gone',r.in.length===0);ok('friends see each other',r.fr.length===1&&r.fr[0].st==='menu');
await hi(1,{st:'race'});ok('and what they do',(await hi(0)).fr[0].st==='race');ok('invitation',(await act(0,'inv',1,{code:'ABCD'}))[0]===200&&(await hi(1)).in.some(m=>m.t==='inv'&&m.code==='ABCD'));ok('a wrong code is refused',(await act(0,'inv',1,{code:'<b>'}))[0]===400);
O=makeOnline(store,()=>t);r=await hi(1);ok('a server that slept still knows everybody',r.n===3&&r.fr.length===1&&r.in.length===1);
ok('hidden: counted, not listed, friends still see it',(await hi(0,{h:1}),r=await hi(2,{l:1}),r.n===3&&!r.all.some(x=>x.id===I[0]))&&(await hi(1)).fr.length===1);ok('no requests to hidden players',(await act(2,'add',0))[0]===404);
await hi(1,{no:[I[2]]});ok('blocked: no request, not in the list',(await act(2,'add',1))[0]===404&&!(await hi(2,{l:1})).all.some(x=>x.id===I[1]));
await hi(1,{f:[]});ok('a removed friend no longer sees me',(await hi(0)).fr.length===0);
let c=0;await hi(3);for(let i=0;i<20;i++)if((await act(3,'add',2))[0]===429)c++;ok('at most 15 requests in five minutes',c===5);ok('nobody can ask themselves',(await act(3,'add',3))[0]===400);
t+=GONE+1;ok('who is silent is gone',(await hi(0)).n===1&&D.size===1);ok('without a hello nothing works',(await act(1,'add',0))[0]===409);await hi(1);await O.call({a:'bye',k:K(1)});ok('bye',(await hi(0)).n===1);
ok('nonsense is refused',(await O.call(null))[0]===400&&(await O.call({a:'hi',k:'x'}))[0]===400&&(await O.call({a:'x',k:K(0),id:I[1]}))[0]===404);
{const t0=performance.now(),M=makeOnline(store1(),()=>t);for(let i=0;i<400;i++)await M.call({a:'hi',k:K(i),n:'Fox '+i,l:1},'i'+i);r=(await M.call({a:'hi',k:K(1),n:'Fox',l:1},'z'))[1];ok(`400 players: count ${r.n}, list ${r.all.length}, ${((performance.now()-t0)/400).toFixed(2)} ms each`,r.n===400&&r.all.length===40);let w=0;for(let i=0;i<1600;i++)if((await M.call({a:'hi',k:K(1),n:'Fox'},'flood'))[0]===429)w++;ok('a flood is refused',w===100)}
console.log(bad?bad+' BAD':'all right, '+n);process.exit(bad?1:0);
