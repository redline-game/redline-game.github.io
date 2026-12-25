// Client side of a friend room: clock sync, lobby state and smooth remote cars.
import {lerp} from '../core/util.js';import {safeName} from '../core/names.js';
// names from the server are checked again here, so a changed server cannot show bad ones
const named=p=>{if(p&&typeof p==='object'&&p.name!=null)p.name=safeName(p.name,'Driver '+(Math.abs(p.id|0)%1000))};
export class Net{
 constructor(on){this.on=on;this.room=null;this.id=0;this.rem=new Map();this.off=0;this.rtt=1e9;this.res=new Map()}
 join({code,name,car,paint}){this.leave();if(/\.github\.io$/.test(location.hostname))return Promise.reject(Error('Friend rooms need the game’s own server, so they don’t work on this web version yet. Everything else does.'));return new Promise((ok,no)=>{const w=this.ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/room`);let open=false;const to=setTimeout(()=>{if(!open){w.close();no(Error('The room server did not answer.'))}},6000);
  w.onopen=()=>{this.rtt=1e9;for(let i=0;i<5;i++)setTimeout(()=>this.ping(),i*120);this.iv=setInterval(()=>this.ping(),3000);this.send({t:'join',code,name,car,paint})};
  w.onerror=()=>no(Error('Could not reach the room server.'));w.onclose=()=>{clearTimeout(to);clearInterval(this.iv);if(this.ws===w){this.ws=null;const had=this.room;this.room=null;this.rem.clear();if(had)this.on('closed')}};
  w.onmessage=e=>{const m=JSON.parse(e.data);named(m);for(const l of[m.players,m.table])if(Array.isArray(l))l.forEach(named);if(m.t==='pong'){const n=Date.now(),r=n-m.c;if(r<=this.rtt+4){this.rtt=Math.min(this.rtt,r);this.off=m.s+r/2-n}this.lat=r;return}
   if(m.t==='err'){if(!open){clearTimeout(to);this.ws=null;w.close();no(Error(m.m))}else this.on('err',m.m);return}
   if(m.t==='you')this.id=m.id;else if(m.t==='room'){this.room=m;for(const k of this.rem.keys())if(!m.players.some(p=>p.id===k))this.rem.delete(k);if(!open){open=true;clearTimeout(to);ok(m)}this.on('room',m)}
   else if(m.t==='go'){this.res.clear();this.rem.clear();this.on('go',m.at,m)}else if(m.t==='fin'){this.res.set(m.id,m);this.on('fin',m)}else if(m.t==='s')this.push(m.id,m.d);else this.on(m.t,m)}})}
 get host(){return this.room?.host===this.id}
 now(){return Date.now()+this.off}
 ping(){this.send({t:'ping',c:Date.now()})}
 send(m){if(this.ws?.readyState===1)this.ws.send(JSON.stringify(m))}
 leave(){const w=this.ws;this.ws=null;this.room=null;this.rem.clear();if(w){clearInterval(this.iv);w.close()}}
 // state: time, position, rotation, velocity, steer, brake, progress
 state(c,brake,prog){const r=v=>Math.round(v*1000)/1000,q=v=>Math.round(v*1e5)/1e5;this.send({t:'s',d:[Math.round(this.now()),...c.p.map(r),...c.q.map(q),...c.v.map(r),r(c.steer),brake?1:0,r(prog)]})}
 push(id,d){let b=this.rem.get(id);if(!b)this.rem.set(id,b=[]);if(b.length&&d[0]<=b[b.length-1][0])return;b.push(d);if(b.length>30)b.shift()}
 sample(id,o){const b=this.rem.get(id);if(!b?.length)return null;const t=this.now()-120;let i=b.length-1;while(i>0&&b[i][0]>t)i--;const a=b[i],n=b[i+1];if(n&&a[0]<=t){const w=(t-a[0])/(n[0]-a[0]);for(let k=0;k<3;k++){o.p[k]=lerp(a[1+k],n[1+k],w);o.v[k]=lerp(a[8+k],n[8+k],w)}let dt=0;for(let k=0;k<4;k++)dt+=a[4+k]*n[4+k];const s=dt<0?-1:1;let l=0;for(let k=0;k<4;k++){o.q[k]=lerp(a[4+k],n[4+k]*s,w);l+=o.q[k]**2}l=1/Math.sqrt(l);for(let k=0;k<4;k++)o.q[k]*=l;o.steer=lerp(a[11],n[11],w);o.prog=lerp(a[13],n[13],w)}
  else{const e=Math.min(.3,Math.max(0,(t-a[0])/1000));for(let k=0;k<3;k++){o.p[k]=a[1+k]+a[8+k]*e;o.v[k]=a[8+k]}for(let k=0;k<4;k++)o.q[k]=a[4+k];o.steer=a[11];o.prog=a[13]}o.brake=a[12];o.stale=t-a[0]>2500;return o}
}
