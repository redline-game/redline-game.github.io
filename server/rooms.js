// Friend rooms on a Node server, over WebSocket and over plain web requests. The rules are in core.js.
import {WebSocketServer} from 'ws';import {makeRooms} from './core.js';import {pollRooms,CORS} from './poll.js';import {makeBoard,memory} from './board.js';import {makeShare,store0} from './share.js';
export function attach(server){const R=makeRooms(),poll=pollRooms(R),/* on this server the event results live until it stops */B=makeBoard(memory(),()=>Date.now()+(+process.env.EVENT_SHIFT||0)/* for tests: another date */),H=makeShare(store0()),wss=new WebSocketServer({noServer:true,maxPayload:4096});
 server.on('upgrade',(q,sock,head)=>{if(new URL(q.url,'http://x').pathname!=='/room')return;if(process.env.NO_WS)return sock.destroy();/* for tests */wss.handleUpgrade(q,sock,head,w=>wss.emit('connection',w))});
 wss.on('connection',ws=>{const p=R.open({send(m){if(ws.readyState===1&&ws.bufferedAmount<200000)ws.send(JSON.stringify(m))}});ws.on('message',d=>p.msg(String(d)));ws.on('close',()=>p.bye());ws.on('error',()=>ws.close());ws.alive=true;ws.on('pong',()=>ws.alive=true)});
 const iv=setInterval(()=>{poll.sweep();for(const w of wss.clients){if(!w.alive){w.terminate();continue}w.alive=false;w.ping()}},15000);iv.unref?.();server.on('close',()=>clearInterval(iv));
 // true when the request was for a room
 const handle=(q,r)=>{const m=new URL(q.url,'http://x').pathname.match(/^\/(?:room\/(up|down)|event|share)$/);if(!m)return false;if(q.method!=='POST'){r.writeHead(405,CORS);r.end();return true}
  let s='',n=0;q.setEncoding('utf8');q.on('data',d=>{n+=d.length;if(n>49152){q.destroy();return}s+=d});q.on('end',async()=>{let b=null;try{b=JSON.parse(s)}catch{}const[c,o]=m[1]?await poll.call(m[1],b,f=>r.on('close',f)):/share$/.test(m[0])?H.call(b,q.socket.remoteAddress):B.call(b,q.socket.remoteAddress);if(r.destroyed)return;r.writeHead(c,CORS);r.end(JSON.stringify(o))});return true};
 return{wss,rooms:R.rooms,poll,handle}}
