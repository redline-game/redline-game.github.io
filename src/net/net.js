// Client side of a friend room: clock sync, lobby state and smooth remote cars.
import {lerp} from '../core/util.js';import {safeName} from '../core/names.js';import {link} from './link.js';
// names from the server are checked again here, so a changed server cannot show bad ones
const named=p=>{if(p&&typeof p==='object'&&p.name!=null)p.name=safeName(p.name,'Driver '+(Math.abs(p.id|0)%1000))};
export class Net{
 constructor(on){this.on=on;this.room=null;this.id=0;this.rem=new Map();this.off=0;this.rtt=1e9;this.res=new Map()}
 join({code,name,car,paint}){this.leave();let mine=null,open=false;const J=this.jn=(this.jn||0)+1;return new Promise((ok,no)=>{let to=0;const end=()=>{clearTimeout(to);if(this.ln!==mine||!mine)return;clearInterval(this.iv);this.ln=null;const had=this.room;this.room=null;this.rem.clear();if(had)this.on('closed');else no(Error('Could not reach the room server.'))};
  const clock=(c,s)=>{const n=Date.now(),r=n-c;if(r<=this.rtt+4){this.rtt=Math.min(this.rtt,r);this.off=s+r/2-n}this.lat=r};
  const msg=m=>{if(this.ln!==mine)return;named(m);for(const l of[m.players,m.table])if(Array.isArray(l))l.forEach(named);if(m.t==='pong'){if(this.ln.kind!=='web')clock(m.c,m.s);return}
   if(m.t==='err'){if(!open){clearTimeout(to);this.leave();no(Error(m.m))}else this.on('err',m.m);return}
   if(m.t==='you')this.id=m.id;else if(m.t==='room'){this.room=m;for(const k of this.rem.keys())if(!m.players.some(p=>p.id===k))this.rem.delete(k);if(!open){open=true;clearTimeout(to);ok(m)}this.on('room',m)}
   else if(m.t==='go'){this.res.clear();this.rem.clear();this.on('go',m.at,m)}else if(m.t==='fin'){m.name=this.room?.players.find(p=>p.id===m.id)?.name;/* known even after they leave */this.res.set(m.id,m);this.on('fin',m)}else if(m.t==='s')this.push(m.id,m.d);else this.on(m.t,m)};
  link({msg,end,clock}).then(l=>{if(J!==this.jn)return l.close();mine=this.ln=l;this.rtt=1e9;this.send({t:'join',code,name,car,paint,lk:this.look?.(car)});for(let i=0;i<5;i++)setTimeout(()=>this.ping(),i*120);this.iv=setInterval(()=>this.ping(),3000);to=setTimeout(()=>{if(!open){this.leave();no(Error('The room server did not answer.'))}},7000)},no)})}
 get host(){return this.room?.host===this.id}
 now(){return Date.now()+this.off}
 ping(){this.send({t:'ping',c:Date.now()})}
 send(m){this.ln?.send(m)}
 leave(){const l=this.ln;this.ln=null;this.jn=(this.jn||0)+1;this.room=null;this.rem.clear();if(l){clearInterval(this.iv);l.close()}}
 // state: time, position, rotation, velocity, steer, brake, progress
 state(c,brake,prog,trick=0,turn=0){const r=v=>Math.round(v*1000)/1000,q=v=>Math.round(v*1e5)/1e5;this.send({t:'s',d:[Math.round(this.now()),...c.p.map(r),...c.q.map(q),...c.v.map(r),r(c.steer),/* one number: brake light, which trick, how far round */(brake?1:0)+(trick?2*(trick*128+Math.round(Math.min(1,Math.max(0,turn))*127)):0),r(prog)]})}
 push(id,d){let b=this.rem.get(id);if(!b)this.rem.set(id,b=[]);const l=b[b.length-1];if(l&&d[0]<=l[0])return;/* how far behind the car must be shown so that the next news always comes in time: grows at once, shrinks slowly */if(l){const w=Math.min(700,this.now()-l[0]+25);const g=b.lag||120;b.lag=w>g?w:Math.max(120,g-(g-w)*.02)}b.push(d);if(b.length>30)b.shift()}
 sample(id,o){const b=this.rem.get(id);if(!b?.length)return null;const T=performance.now(),dt=Math.min(100,T-(b.tm||T));b.tm=T;b.sl??=b.lag||120;/* slides over to the new delay, never jumps */{const w=(b.lag||120)-b.sl;b.sl+=Math.sign(w)*Math.min(Math.abs(w),dt*.25)}const t=this.now()-b.sl;let i=b.length-1;while(i>0&&b[i][0]>t)i--;const a=b[i],n=b[i+1];if(n&&a[0]<=t){const w=(t-a[0])/(n[0]-a[0]);for(let k=0;k<3;k++){o.p[k]=lerp(a[1+k],n[1+k],w);o.v[k]=lerp(a[8+k],n[8+k],w)}let dt=0;for(let k=0;k<4;k++)dt+=a[4+k]*n[4+k];const s=dt<0?-1:1;let l=0;for(let k=0;k<4;k++){o.q[k]=lerp(a[4+k],n[4+k]*s,w);l+=o.q[k]**2}l=1/Math.sqrt(l);for(let k=0;k<4;k++)o.q[k]*=l;o.steer=lerp(a[11],n[11],w);o.prog=lerp(a[13],n[13],w)}
  else{const e=Math.min(.3,Math.max(0,(t-a[0])/1000));for(let k=0;k<3;k++){o.p[k]=a[1+k]+a[8+k]*e;o.v[k]=a[8+k]}for(let k=0;k<4;k++)o.q[k]=a[4+k];o.steer=a[11];o.prog=a[13]}{const u=a[12]>>1,w=n?n[12]>>1:0;o.brake=a[12]&1;o.trick=u>>7;o.turn=(u&127)/127;if(o.trick&&w>>7===o.trick&&(w&127)>=(u&127)&&n[0]>a[0])o.turn=lerp(o.turn,(w&127)/127,Math.min(1,Math.max(0,(t-a[0])/(n[0]-a[0]))))}o.stale=t-a[0]>2500;return o}
}
