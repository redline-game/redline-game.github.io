// The rules of Tag, shared by the game and the room server. Times are milliseconds since the start signal.
export const TAG_ROUTES=['works','docks','pier','twins','neon'],TAG_MINS=[2,3,5];
export const HEAD=5000,GRACE=3000; // head start at the beginning, and after every tag
export class TagRound{
 constructor(ids,dur,it=ids[Math.random()*ids.length|0]){this.sum=new Map(ids.map(i=>[i,0]));this.dur=dur;this.it=it;this.since=0;this.free=HEAD;this.last=null}
 // from touched to: true if it counts
 tag(from,to,now){if(from!==this.it||from===to||!this.sum.has(to)||now<this.free||now>=this.dur)return false;this.hand(to,now);this.last=from;return true}
 hand(to,now){this.sum.set(this.it,(this.sum.get(this.it)||0)+Math.max(0,now-this.since));this.it=to;this.since=now;this.free=now+GRACE}
 // a player left; whoever is left carries on
 leave(id,now){if(id===this.it){const rest=[...this.sum.keys()].filter(k=>k!==id);if(rest.length)this.hand(rest[Math.random()*rest.length|0],now)}this.sum.delete(id)}
 time(id,now){return(this.sum.get(id)||0)+(id===this.it?Math.max(0,Math.min(now,this.dur)-this.since):0)}
 // least time as "it" first
 table(now){return[...this.sum.keys()].map(id=>({id,ms:Math.round(this.time(id,now))})).sort((a,b)=>a.ms-b.ms)}
 pack(){return{it:this.it,since:this.since,free:this.free,sum:[...this.sum]}}
 sync(m){this.it=m.it;this.since=m.since;this.free=m.free;this.sum=new Map(m.sum)}
}
