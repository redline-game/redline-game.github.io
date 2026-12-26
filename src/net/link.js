// The line to the room server. A WebSocket is tried first; where a network blocks it, the same messages travel as normal web requests (a little slower).
const FAIL='Could not reach the room server.';
// the address of the room server: this site itself, or VITE_ROOMS (set when building) for the web version
const HOME=(import.meta.env?.VITE_ROOMS||'').replace(/\/$/,'');
// the web version's own room server (Cloudflare, server/worker.js)
const WEB='https://redline-rooms.iron-renaissance.workers.dev';
export const base=()=>HOME||(/\.github\.io$/.test(location.hostname)?WEB:`${location.protocol}//${location.host}`);
// link(on): on.msg(message), on.end(). Gives {send,close,kind} once the line works
export async function link(on){const B=base();if(!B)throw Error('Friend rooms need the game’s own server, so they don’t work on this web version yet. Everything else does.');
 const only=new URLSearchParams(location.search).get('net');let first=null;if(only!=='web')try{return await socket(B,on)}catch(e){first=e}if(only==='ws')throw first;return await web(B,on)}
const socket=(B,on)=>new Promise((ok,no)=>{const w=new WebSocket(B.replace(/^http/,'ws')+'/room');let up=false;const t=setTimeout(()=>{w.close();no(Error(FAIL))},3500);
 // some networks let the line open and then swallow everything, so it counts only when an answer has come back
 w.onopen=()=>w.send('{"t":"ping","c":0}');w.onmessage=e=>{if(!up){up=true;clearTimeout(t);ok({kind:'ws',send:m=>{if(w.readyState===1)w.send(JSON.stringify(m))},close:()=>w.close()});return}on.msg(JSON.parse(e.data))};
 w.onerror=w.onclose=()=>{clearTimeout(t);up?on.end():no(Error(FAIL));w.onerror=w.onclose=null}});
async function web(B,on){let k='',last=0,live=true,Q=[],busy=false;const stop=()=>{if(live){live=false;on.end()}};
 const post=async(way,b,ms)=>{const r=await fetch(`${B}/room/${way}`,{method:'POST',body:JSON.stringify(b),headers:{'Content-Type':'text/plain'},signal:AbortSignal.timeout(ms)});if(!r.ok){const e=Error(FAIL);e.gone=r.status===410;throw e}return r.json()};
 try{k=(await post('up',{m:[]},7000)).k}catch{throw Error(FAIL)}
 // one request at a time goes up; what is new meanwhile waits for the next. Of the car's own places the newest four are enough
 const flush=async()=>{if(busy)return;busy=true;let bad=0;while(live&&Q.length){const m=Q;Q=[];try{const t=Date.now(),r=await post('up',{k,m},8000);on.clock(t,r.s);bad=0;await new Promise(r=>setTimeout(r,Math.max(0,90-Date.now()+t)))}catch(e){if(e.gone||++bad>3){stop();break}Q=[...m.filter(x=>!['s','fw','fi'].includes(x.t)),...Q];await new Promise(r=>setTimeout(r,250*bad))}}busy=false};
 (async()=>{let bad=0;while(live){try{const r=await post('down',{k,a:last},30000);bad=0;for(const[n,m]of r.m)if(live&&n>last){last=n;on.msg(m)}}catch(e){if(!live)return;if(e.gone||++bad>4)return stop();await new Promise(r=>setTimeout(r,300*bad))}}})();
 const away=()=>end();const end=()=>{if(!live)return;live=false;globalThis.removeEventListener?.('pagehide',away);fetch(`${B}/room/up`,{method:'POST',keepalive:true,body:JSON.stringify({k,m:[{t:'bye'}]})}).catch(()=>{})};globalThis.addEventListener?.('pagehide',away);
 return{kind:'web',send(m){if(!live)return;if(m.t==='s'){const o=Q.filter(x=>x.t==='s');if(o.length>3)Q.splice(Q.indexOf(o[0]),1)}else if(m.t==='fw'||m.t==='fi')Q=Q.filter(x=>x.t!==m.t);Q.push(m);flush()},close:end}}
