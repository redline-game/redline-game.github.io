// The shape of the ground in the newer worlds. Plain numbers, so the tests and the physics use it too.
// a: x, z, y: height of the road nearby, f: soft noise -1..1, b: metres to the road, out: metres outside the box of the lap, sd: seed, F: noise tools
export const LAND={
 // wide grass plains with a few low rises
 savanna:({x,z,y,f,b,out,sd,F})=>y-3.4+f*4+F.smooth(20,130,b)*(f*11-1.5)+F.smooth(80,420,out)*(3+52*F.ridge(x*.0022+sd,z*.0022+sd,5)),
 // land as flat as a table, cut by straight canals
 tulip:({x,z,y,f,b,out,F})=>{const c=Math.abs((((x/264)%1+1)%1)-.5)*264,h=.7+f*.7;return F.lerp(F.lerp(-7,h,F.smooth(9,21,c)),Math.min(y-3.4,h),F.smooth(44,20,b))+F.smooth(200,420,out)*4},
 // steep green hills with a stream at the bottom
 bamboo:({x,z,y,f,b,out,sd,F})=>Math.max(-8,y-3.4+f*4+F.smooth(18,110,b)*(f*32-5)+F.smooth(40,420,out)*(16+120*F.ridge(x*.0026+sd,z*.0026+sd,5))),
 fungi:({x,z,y,f,b,out,sd,F})=>Math.max(-8,y-3.5+f*5+F.smooth(18,100,b)*(f*30-8)+F.smooth(60,420,out)*(10+80*F.ridge(x*.003+sd,z*.003+sd,5))),
 // the floor of a cave, with walls that close in all around
 cave:({x,z,y,f,b,out,sd,F})=>Math.max(-8,y-3.6+f*6+F.smooth(18,95,b)*(f*28-9)+F.smooth(24,210,out)*(120+90*F.ridge(x*.006+sd,z*.006+sd,4))),
 // craters and table mountains
 mars:({x,z,y,f,b,out,sd,F})=>{let k=0;const i0=Math.floor(x/190),j0=Math.floor(z/190);for(let a=-1;a<2;a++)for(let e=-1;e<2;e++){const u=i0+a,v=j0+e,q=Math.sin(u*127.1+v*311.7+sd)*43758.5,r1=q-Math.floor(q),r2=r1*97.3%1,r3=r1*31.7%1,R=26+r3*r3*60,D=Math.hypot(x-(u+r1)*190,z-(v+r2)*190)/R;if(D<1.7)k+=R*(D<1?.26*D*D-.17:.09*(1-F.smooth(1,1.7,D)))}const m=F.fbm(x*.0036+sd,z*.0036-sd,3);return y-3.4+f*5+F.smooth(16,46,b)*k+F.smooth(50,130,b)*(F.smooth(.10,.17,m)*(26+f*20)+F.smooth(.26,.31,m)*24)+F.smooth(60,420,out)*(8+100*F.ridge(x*.0022+sd,z*.0022+sd,5))},
 // round hills like scoops of ice cream
 candy:({x,z,y,f,b,out,sd,F})=>{let k=0;const i0=Math.floor(x/120),j0=Math.floor(z/120);for(let a=-1;a<2;a++)for(let e=-1;e<2;e++){const u=i0+a,v=j0+e,q=Math.sin(u*127.1+v*311.7+sd)*43758.5,r1=q-Math.floor(q),r2=r1*97.3%1,r3=r1*31.7%1,R=30+r3*42,D=Math.hypot(x-(u+r1)*120,z-(v+r2)*120)/R;if(D<1)k=Math.max(k,R*.62*Math.sqrt(1-D*D))}return Math.max(-8,y-3.4+f*3+F.smooth(24,90,b)*(k-7+f*8)+F.smooth(80,420,out)*k*.9)},
 // white cliffs that end in the sea
 marble:({x,z,y,f,b,out,sd,F})=>{const m=F.fbm(x*.0062+sd,z*.0062-sd,4);return Math.max(-9,y-3.4+f*4+F.smooth(20,85,b)*(F.smooth(-.03,.05,m)*(16+f*26)-y*F.smooth(.05,-.05,m)-6*F.smooth(.05,-.05,m))-F.smooth(30,170,out)*(y+22)+F.smooth(200,420,out)*Math.max(0,m-.12)*160)}};
