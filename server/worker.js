// The same friend rooms for Cloudflare Workers, so friends in different places can meet (see wrangler.toml). One Durable Object keeps all rooms in memory.
import {makeRooms} from './core.js';import {pollRooms,CORS} from './poll.js';
export class Lobby{constructor(){this.R=makeRooms();this.poll=pollRooms(this.R)}
 async fetch(q){const path=new URL(q.url).pathname;
  if(path==='/room'&&q.headers.get('Upgrade')==='websocket'){const[a,b]=Object.values(new WebSocketPair());b.accept();const p=this.R.open({send(m){try{b.send(JSON.stringify(m))}catch{}}});b.addEventListener('message',e=>{if(typeof e.data==='string'&&e.data.length<=4096)p.msg(e.data)});b.addEventListener('close',()=>p.bye());b.addEventListener('error',()=>p.bye());return new Response(null,{status:101,webSocket:a})}
  const m=path.match(/^\/room\/(up|down)$/);if(m&&q.method==='POST'){const s=await q.text();let b=null;if(s.length<=32768)try{b=JSON.parse(s)}catch{}const[c,o]=await this.poll.call(m[1],b,f=>q.signal?.addEventListener('abort',f));return new Response(JSON.stringify(o),{status:c,headers:CORS})}
  return new Response('Redline friend rooms',{status:path==='/'?200:404})}}
export default{fetch:(q,env)=>env.LOBBY.get(env.LOBBY.idFromName('all')).fetch(q)};
