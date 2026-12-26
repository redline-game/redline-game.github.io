// The same friend rooms for Cloudflare Workers, so friends in different places can meet (see wrangler.toml). One Durable Object keeps all rooms in memory.
import {makeRooms} from './core.js';import {pollRooms,CORS} from './poll.js';import {makeBoard} from './board.js';
export class Lobby{constructor(){this.R=makeRooms();this.poll=pollRooms(this.R)}
 async fetch(q){const path=new URL(q.url).pathname;
  if(path==='/room'&&q.headers.get('Upgrade')==='websocket'){const[a,b]=Object.values(new WebSocketPair());b.accept();const p=this.R.open({send(m){try{b.send(JSON.stringify(m))}catch{}}});b.addEventListener('message',e=>{if(typeof e.data==='string'&&e.data.length<=4096)p.msg(e.data)});b.addEventListener('close',()=>p.bye());b.addEventListener('error',()=>p.bye());return new Response(null,{status:101,webSocket:a})}
  const m=path.match(/^\/room\/(up|down)$/);if(m&&q.method==='POST'){const s=await q.text();let b=null;if(s.length<=32768)try{b=JSON.parse(s)}catch{}const[c,o]=await this.poll.call(m[1],b,f=>q.signal?.addEventListener('abort',f));return new Response(JSON.stringify(o),{status:c,headers:CORS})}
  return new Response('Redline friend rooms',{status:path==='/'?200:404})}}
// The leaderboard of the events has an object of its own, so a busy board never slows down a race between friends
export class Board{constructor(c){const Q=(s,...a)=>c.storage.sql.exec(s,...a);Q('CREATE TABLE IF NOT EXISTS runs(e TEXT,k TEXT,i INTEGER,n TEXT,v REAL,t INTEGER,g TEXT,PRIMARY KEY(e,k))');
  this.B=makeBoard({load:e=>Q('SELECT k,i,n,v,t,g FROM runs WHERE e=?',e).toArray(),save(e,r){Q('INSERT OR REPLACE INTO runs(e,k,i,n,v,t,g) VALUES(?,?,?,?,?,?,?)',e,r.k,r.i,r.n,r.v,r.t,r.g)},drop(L){Q(`DELETE FROM runs WHERE e NOT IN (${L.map(()=>'?').join()})`,...L)},forget(k){Q('DELETE FROM runs WHERE k=?',k)}})}
 async fetch(q){const s=await q.text();let b=null;if(s.length<=16384)try{b=JSON.parse(s)}catch{}const[c,o]=this.B.call(b,q.headers.get('CF-Connecting-IP')||'');return new Response(JSON.stringify(o),{status:c,headers:CORS})}}
export default{fetch(q,env){if(new URL(q.url).pathname==='/event')return q.method==='POST'?env.BOARD.get(env.BOARD.idFromName('all')).fetch(q):new Response(null,{status:405,headers:CORS});return env.LOBBY.get(env.LOBBY.idFromName('all')).fetch(q)}};
