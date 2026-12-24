// Room relay for racing friends. Holds no accounts and stores nothing on disk.
import {WebSocketServer} from 'ws';import {TagRound,TAG_ROUTES,TAG_MINS} from '../src/game/tagrules.js';
const MAX=8,rooms=new Map();const ROUTES=['skyline','lagoon','twins','docks','works','crown','pier','foundry','neon','tide','cedar','hairpin','mountain','night'],CARS=['kestrel','solenne','vortex','strada','ironvale','rf180'],WX=['golden','day','overcast','rain','dusk','night','neon'];
const code=()=>{const a='ABCDEFGHJKMNPQRSTUVWXYZ';let c;do c=Array.from({length:4},()=>a[Math.random()*a.length|0]).join('');while(rooms.has(c));return c};
const num=(v,a,b)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):0;
const clean=s=>String(s??'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,16)||'Driver';
export function attach(server){
 const wss=new WebSocketServer({noServer:true,maxPayload:4096});
 server.on('upgrade',(q,sock,head)=>{if(new URL(q.url,'http://x').pathname!=='/room')return;wss.handleUpgrade(q,sock,head,w=>wss.emit('connection',w))});
 const send=(w,m)=>{if(w.readyState===1&&w.bufferedAmount<200000)w.send(JSON.stringify(m))};
 const all=(r,m,but)=>{for(const p of r.players)if(p!==but)send(p.ws,m)};
 const roster=r=>all(r,{t:'room',code:r.code,host:r.players[0]?.id,cfg:r.cfg,state:r.state,players:r.players.map(p=>({id:p.id,name:p.name,car:p.car,paint:p.paint,ready:p.ready,slot:p.slot,racing:p.racing}))});
 // Tag ends on the clock, or when only one player is left
 const endTag=r=>{if(!r.tag)return;const T=r.tag,now=Math.min(T.dur,Math.max(0,Date.now()-r.at));r.tag=null;all(r,{t:'tagend',table:T.table(now).map(p=>({...p,name:r.players.find(q=>q.id===p.id)?.name}))});r.state='lobby';for(const p of r.players){p.ready=false;p.racing=false}clearTimeout(r.timer);roster(r)};
 const checkEnd=r=>{if(r.state!=='race')return;if(r.tag){if(r.tag.sum.size<2)endTag(r);return}const run=r.players.filter(p=>p.racing);if(run.length&&run.some(p=>!p.res))return;r.state='lobby';for(const p of r.players){p.ready=false;p.racing=false}clearTimeout(r.timer);all(r,{t:'over'});roster(r)};
 wss.on('connection',ws=>{let me=null,room=null,tok=80,last=Date.now();
  ws.on('message',d=>{const now=Date.now();tok=Math.min(80,tok+(now-last)*.06);last=now;if(--tok<0)return;let m;try{m=JSON.parse(d)}catch{return}if(!m||typeof m!=='object')return;
   if(m.t==='ping')return send(ws,{t:'pong',c:num(m.c,0,1e15),s:now});
   if(m.t==='join'){if(room)return;let r;if(m.code){r=rooms.get(String(m.code).toUpperCase());if(!r)return send(ws,{t:'err',m:'No room with that code.'});if(r.players.length>=MAX)return send(ws,{t:'err',m:'That room is full.'})}else{if(rooms.size>200)return send(ws,{t:'err',m:'Too many rooms are open.'});r={code:code(),players:[],state:'lobby',cfg:{route:'skyline',mode:'time',weather:'dusk',contact:true,mins:3},next:1};rooms.set(r.code,r)}
    room=r;me={id:r.next++,ws,name:clean(m.name),car:CARS.includes(m.car)?m.car:'kestrel',paint:num(m.paint,0,5)|0,ready:false,racing:false,slot:0};r.players.push(me);send(ws,{t:'you',id:me.id});return roster(r)}
   if(!room)return;const host=room.players[0]===me;
   if(m.t==='me'){if(room.state!=='lobby')return;if(CARS.includes(m.car))me.car=m.car;me.paint=num(m.paint,0,5)|0;me.ready=!!m.ready;roster(room)}
   else if(m.t==='cfg'&&host&&room.state==='lobby'){const c=room.cfg;if(ROUTES.includes(m.route))c.route=m.route;if(['time','drift','tag'].includes(m.mode))c.mode=m.mode;if(c.mode==='tag'&&!TAG_ROUTES.includes(c.route))c.route='works';if(TAG_MINS.includes(m.mins))c.mins=m.mins;if(WX.includes(m.weather))c.weather=m.weather;c.contact=!!m.contact;roster(room)}
   else if(m.t==='start'&&host&&room.state==='lobby'){if(room.players.some(p=>p!==me&&!p.ready))return send(ws,{t:'err',m:'Everyone needs to be ready first.'});if(room.cfg.mode==='tag'&&room.players.length<2)return send(ws,{t:'err',m:'Tag needs at least two players.'});room.state='race';room.players.forEach((p,i)=>{p.slot=i;p.res=null;p.racing=true});roster(room);room.at=now+7500;if(room.cfg.mode==='tag'){const T=room.tag=new TagRound(room.players.map(p=>p.id),room.cfg.mins*60000);for(const p of room.players)p.pos=null;all(room,{t:'go',at:room.at,it:T.it,dur:T.dur});room.timer=setTimeout(()=>endTag(room),room.at-now+T.dur);return}all(room,{t:'go',at:room.at});room.timer=setTimeout(()=>{for(const p of room.players)if(p.racing&&!p.res){p.res={dnf:true};all(room,{t:'fin',id:p.id,dnf:true})}checkEnd(room)},900000)}
   else if(m.t==='s'&&me.racing&&Array.isArray(m.d)&&m.d.length===14&&m.d.every(Number.isFinite)){me.pos=[m.d[1],m.d[3]];all(room,{t:'s',id:me.id,d:m.d},me)}
   else if(m.t==='tag'&&me.racing&&room.tag){const o=room.players.find(p=>p.id===m.id&&p.racing);/* both must really be close; the margin covers delay at full speed */if(o&&me.pos&&o.pos&&Math.hypot(me.pos[0]-o.pos[0],me.pos[1]-o.pos[1])<45&&room.tag.tag(me.id,o.id,now-room.at))all(room,{t:'it',...room.tag.pack()})}
   else if(m.t==='fin'&&me.racing&&!room.tag&&!me.res&&now>room.at){me.res=m.dnf?{dnf:true}:{time:num(m.time,0,900),score:num(m.score,0,1e7)|0};all(room,{t:'fin',id:me.id,...me.res});checkEnd(room)}});
  const bye=()=>{if(!room)return;const r=room;room=null;r.players=r.players.filter(p=>p!==me);if(!r.players.length){clearTimeout(r.timer);rooms.delete(r.code)}else{all(r,{t:'left',id:me.id,name:me.name});if(r.tag&&me.racing){r.tag.leave(me.id,Math.max(0,Date.now()-r.at));all(r,{t:'it',...r.tag.pack()})}checkEnd(r);roster(r)}};ws.on('close',bye);ws.on('error',()=>ws.close());ws.alive=true;ws.on('pong',()=>ws.alive=true)});
 const iv=setInterval(()=>{for(const w of wss.clients){if(!w.alive){w.terminate();continue}w.alive=false;w.ping()}},15000);iv.unref?.();server.on('close',()=>clearInterval(iv));return{wss,rooms}}
