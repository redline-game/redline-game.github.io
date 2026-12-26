// Nitro bottles: where they hang and when a car has one. Shared by the picture (action.js) and by tools/check-cans.mjs
export function settle(w){return w.cans.map(c=>{const a=w.at(c.s);return{s:c.s,t:c.t,h:c.h,kind:c.kind||'?',p:[0,1,2].map(e=>a.p[e]+a.L[e]*c.t+a.N[e]*c.h),n:a.N,off:0}})}
export function hits(c,me,dt){const p=me.p,v=me.v,x=c.p[0]-p[0],y=c.p[1]-p[1],z=c.p[2]-p[2],d2=x*x+y*y+z*z;if(d2>160)return false;const sp=Math.hypot(v[0],v[1],v[2])+1e-3,a=(x*v[0]+y*v[1]+z*v[2])/sp;return Math.abs(a)<=sp*dt+1.9&&d2-a*a<6.8}/* anything the bodywork passes within arm's length of */
