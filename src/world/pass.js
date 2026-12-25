// Alpine Pass: 5.9 km climbing road, terrain, walls, guardrails, forest, peaks.
import * as THREE from 'three';import {matte,mergeStill,still} from '../render/cheap.js';
import {Track,STEP} from './track.js';
import {clamp,lerp,smooth,fbm,ridge,noise,rng} from '../core/util.js';
import {model,tex,pbr,noiseTex,texReady} from '../render/assets.js';
import {Forest} from '../render/forest.js';
import {fogPatch} from '../render/gfx.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {LITE,ECO} from '../core/quality.js';
const HALF=4.4,SH=1.5; // paved half width, shoulder
export class Pass{
 constructor(){this.id='pass';this.name='Alpine Pass';this.track=new Track();this.grip=1;this.scene=new THREE.Group();this.sf=null}
 // --- ground shared by physics and rendering
 prep(){const T=this.track;const G=this.gs=16;const x0=this.x0=Math.min(...T.X)-420,z0=this.z0=Math.min(...T.Z)-380,x1=Math.max(...T.X)+420,z1=Math.max(...T.Z)+520;this.gx=Math.ceil((x1-x0)/G)+1;this.gz=Math.ceil((z1-z0)/G)+1;
  // coarse field: smooth inverse-distance blend of road heights
  const pts=[];for(let i=0;i<T.n;i+=6)pts.push([T.X[i],T.Z[i],T.Y[i]]);const F=this.field=new Float32Array(this.gx*this.gz),D=this.dist=new Float32Array(this.gx*this.gz);
  for(let j=0;j<this.gz;j++)for(let i=0;i<this.gx;i++){const x=x0+i*G,z=z0+j*G;let s=0,w=0,b=1e18;for(const p of pts){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<b)b=d;const q=1/((d+260)**2);s+=q*p[2];w+=q}F[j*this.gx+i]=s/w;D[j*this.gx+i]=Math.sqrt(b)}}
 bil(A,x,z){const u=clamp((x-this.x0)/this.gs,0,this.gx-1.001),v=clamp((z-this.z0)/this.gs,0,this.gz-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,n=this.gx;return lerp(lerp(A[j*n+i],A[j*n+i+1],a),lerp(A[(j+1)*n+i],A[(j+1)*n+i+1],a),b)}
 near(x,z){return this.bil(this.dist,x,z)>58?-1:this.track.nearest(x,z,1)}
 natural(x,z){const d=this.bil(this.dist,x,z);let h=this.bil(this.field,x,z);const f=smooth(18,260,d);h+=f*(ridge(x*.0021+3.1,z*.0021-1.7,5)*190-55)+smooth(8,50,d)*fbm(x*.02,z*.02,4)*9+fbm(x*.11,z*.11,3)*1.1*smooth(6,14,d);return h}
 // terrain height including the road cut
 height(x,z,hint=-1){const T=this.track;const i=hint>=0?hint:this.near(x,z);const n=this.natural(x,z);if(i<0)return n;const o=T.project(x,z,i);const at=Math.abs(o.t);if(at>26)return n;
  const ry=o.y+clamp(o.t,-HALF-SH,HALF+SH)*-Math.tan(o.b);const up=n>ry;const e=HALF+SH;
  // uphill: steep rock cut. downhill: short verge then drop
  const w=up?smooth(e+.4,e+7,at):smooth(e+.9,e+13,at);const exag=up?1.25:1.35;const nn=ry+(n-ry)*exag;return lerp(ry-.06-(up?0:.12)*smooth(e,e+1,at),lerp(nn,n,smooth(12,26,at)),w)}
 ground(x,z,w,out){const T=this.track;const o=T.project(x,z,w.hint);w.hint=o.i;const at=Math.abs(o.t);const e=HALF+SH;
  if(at<e){const tb=Math.tan(-o.b);let y=o.y+o.t*tb;const sh=Math.sin(o.h),ch=Math.cos(o.h);// normal from grade and bank
   const g=o.g;let nx=-(g*sh+tb*ch),nz=-(g*ch-tb*sh);const l=1/Math.hypot(nx,1,nz);out.nx=nx*l;out.ny=l;out.nz=nz*l;out.y=y+noise(x*.9,z*.9)*.004;
   if(at>HALF){out.mu=.72;out.rr=.05;out.k=1;out.y+=noise(x*2.1,z*2.1)*.02-.02}else{out.mu=1;out.rr=.012;out.k=0}}
  else{const h=this.height(x,z,o.i),q=.7,a=this.height(x+q,z,o.i),b=this.height(x,z+q,o.i);let nx=(h-a)/q,nz=(h-b)/q;const l=1/Math.hypot(nx,1,nz);out.nx=nx*l;out.ny=l;out.nz=nz*l;out.y=h;out.mu=.5;out.rr=.12;out.k=2}}
 // barrier: returns push normal and depth
 wall(x,z,w){const o=this.track.project(x,z,w.hint);const L=HALF+SH-.35;if(o.t>L){return[-Math.cos(o.h),Math.sin(o.h),o.t-L,Math.sin(o.h),Math.cos(o.h)]}if(o.t<-L)return[Math.cos(o.h),-Math.sin(o.h),-L-o.t,Math.sin(o.h),Math.cos(o.h)];return null}
 async build(gfx,prog=()=>{}){this.gfx=gfx;this.prep();prog(.1,'Shaping the mountain');await 0;
  this.sideInfo();this.road();this.terrain();prog(.35,'Laying the road');await new Promise(r=>setTimeout(r));
  this.barriers();this.peaks();this.gallery();if(LITE){const L=this.scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.frustumCulled&&!o.geometry.attributes.aD&&o.material!==this.roadMat);this.scene.remove(...L);for(const m of mergeStill(L,()=>420))this.scene.add(m)}prog(.5,'Planting the forest');await new Promise(r=>setTimeout(r));
  const[tr,pr]=await Promise.all([model('trees'),model('props')]);await texReady(['twig_c','trunk_c','bark_c','sbark_c'].map(n=>tex(n,true)));this.plant(gfx,tr,pr);this.lamps(pr);prog(.75,'Setting the light');fogPatch(this.scene);still(this.scene);return this}
 sideInfo(){const T=this.track;this.up=new Int8Array(T.n);for(let i=0;i<T.n;i++){const h=T.H[i],c=Math.cos(h),s=Math.sin(h);const l=this.natural(T.X[i]+c*13,T.Z[i]-s*13),r=this.natural(T.X[i]-c*13,T.Z[i]+s*13);this.up[i]=l>r?1:-1}
  // remove flicker
  const u=this.up.slice();for(let i=0;i<T.n;i++){let s=0;for(let j=-14;j<=14;j++)s+=u[clamp(i+j,0,T.n-1)];this.up[i]=s>=0?1:-1}
  // open gallery on one long uphill straight
  this.gal=[];let best=0;for(let i=900;i<T.n-300;i++){let ok=0;for(let j=0;j<70&&Math.abs(T.K[i+j])<.0035&&this.up[i+j]===this.up[i];j++)ok++;if(ok>best){best=ok;this.gal=[i+4,i+ok-4]}}}
 strip(i0,i1,prof,uvS=1,close=false){// extrude a cross-section [t,y,v] along the road
  const T=this.track,n=i1-i0+1,m=prof.length,P=new Float32Array(n*m*3),U=new Float32Array(n*m*2),I=[];for(let a=0;a<n;a++){const i=i0+a,h=T.H[i],c=Math.cos(h),s=Math.sin(h),tb=Math.tan(-T.B[i]);prof.forEach(([t,y,v,o],b)=>{const k=a*m+b;const tt=clamp(t,-HALF-SH,HALF+SH);P[k*3]=T.X[i]+c*t;P[k*3+1]=T.Y[i]+tt*tb+y;P[k*3+2]=T.Z[i]-s*t;U[k*2]=i*STEP*uvS;U[k*2+1]=v})
   if(a)for(let b=0;b<m-1;b++){const k=a*m+b;I.push(k-m,k,k-m+1,k-m+1,k,k+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
 add(g,m,cast=true,rec=true){const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=rec;this.scene.add(o);return o}
 road(){const T=this.track;const m=this.roadMat=pbr('asphalt',{roughness:1});m.normalScale.set(.9,.9);this.uWet={value:0};
  m.onBeforeCompile=s=>{s.uniforms.uWet=this.uWet;s.uniforms.nT={value:noiseTex()};s.uniforms.wornC={value:tex('asphalt_worn_c',true)};s.uniforms.gravC={value:tex('gravel_c',true)};
   s.vertexShader='varying vec2 vR;varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=uv;vWp=position;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv='+(ECO?'':'vNormalMapUv=')+(LITE?'':'vRoughnessMapUv=vAoMapUv=')+'uv/3.2;');
   s.fragmentShader=`varying vec2 vR;varying vec3 vWp;uniform float uWet;uniform sampler2D wornC,gravC;float gWet;
    float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}uniform sampler2D nT;float ns(vec2 p){return texture2D(nT,p/64.).r;}
    float fb(vec2 p){return texture2D(nT,p/64.).g;}\n`+s.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    float s=vR.x,t=vR.y,at=abs(t);vec3 w=texture2D(wornC,vR/4.7).rgb;float big=fb(vR*.11);diffuseColor.rgb=mix(diffuseColor.rgb,w,smoothstep(.42,.62,big)*.75);
    diffuseColor.rgb*=.62+.5*fb(vR*vec2(.05,.5));
    // rubbered-in wheel lines
    float lane=abs(at-2.15);float tr=exp(-pow((lane-.78)/.34,2.));diffuseColor.rgb*=1.-.30*tr*(.6+.6*fb(vR*vec2(.03,1.3)));
    // repaired patches and cracks
    vec2 pc=floor(vR/vec2(17.,2.2));float ph=hs(pc);vec2 pf=fract(vR/vec2(17.,2.2));float pa=step(.86,ph)*step(.06,pf.x)*step(pf.x,.3+.6*hs(pc+4.))*step(.05,pf.y)*step(pf.y,.95);diffuseColor.rgb*=1.-.28*pa;
    float cr=abs(fb(vR*vec2(.55,.8)+2.*fb(vR*.7))-.46);float crm=smoothstep(.010,.002,cr)*smoothstep(.4,.6,fb(vR*.09+9.));diffuseColor.rgb*=1.-.6*crm;
    // paint
    float wr=smoothstep(.30,.52,fb(vR*vec2(1.7,5.))+.12);float cl=smoothstep(.075,.055,at)*step(fract(s/9.),.55);float el=smoothstep(.07,.05,abs(at-4.02));vec3 pt=vec3(.62,.60,.56);diffuseColor.rgb=mix(diffuseColor.rgb,pt,(cl+el)*wr*.85);
    // gravelly shoulder
    float ed=smoothstep(4.3,4.62,at+.35*(fb(vR*vec2(.9,1.2))-.5));vec3 gv=texture2D(gravC,vR/2.4).rgb*.8;diffuseColor.rgb=mix(diffuseColor.rgb,gv,ed);
    float dust=smoothstep(3.3,4.6,at)*fb(vR*.6)*.5;diffuseColor.rgb=mix(diffuseColor.rgb,gv*.8,dust*(1.-ed));
    float pud=smoothstep(.50,.62,fb(vR*vec2(.13,.33)+5.));gWet=clamp(uWet*(.55+.6*pud)+uWet*uWet*.35,0.,1.)*(1.-ed*.6);diffuseColor.rgb*=1.-.45*gWet;`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(clamp(roughnessFactor*.95-.12*tr,.35,1.),.045+.12*(1.-pud),smoothstep(.3,.95,gWet));`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(mix(normal,nonPerturbedNormal,smoothstep(.35,.9,gWet)*.92));`)};
  const prof=[-5.9,-4.9,-4.3,-2.9,-1.4,0,1.4,2.9,4.3,4.9,5.9].map(t=>[t,Math.abs(t)>5?-.05:Math.abs(t)>4.4?-.015:.02,t]);
  for(let i=0;i<T.n-1;i+=100)this.add(this.strip(i,Math.min(i+100,T.n-1),prof),m,false)}
 terrain(){const T=this.track;const m=this.terrMat=matte({roughness:1,vertexColors:false});
  m.onBeforeCompile=s=>{const U=LITE?{gC:tex('grass_c',true),fC:tex('forest_c',true),cC:tex('cliff_c',true),lC:tex('leafy_c',true)}:{gC:tex('grass_c',true),gN:tex('grass_n'),fC:tex('forest_c',true),fN:tex('forest_n'),cC:tex('cliff_c',true),cN:tex('cliff_n'),lC:tex('leafy_c',true)};for(const k in U)s.uniforms[k]={value:U[k]};s.uniforms.nT={value:noiseTex()};
   s.vertexShader='attribute vec2 aD;varying vec3 vP;varying vec3 vNw;varying vec2 vD;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vNw=normal;vD=aD;');
   if(LITE){s.fragmentShader=`varying vec3 vP;varying vec3 vNw;varying vec2 vD;uniform sampler2D gC,fC,cC,lC,nT;\n`.replace('\\n','\n')+s.fragmentShader.replace('#include <map_fragment>',`vec3 N=normalize(vNw);vec2 p=vP.xz;float n1=texture2D(nT,p*.1/64.).g*1.05;vec3 a=texture2D(gC,p/7.).rgb,b=texture2D(fC,p/4.3).rgb*.85,l=texture2D(lC,p/3.1).rgb;float f=smoothstep(.36,.6,n1+.12*smoothstep(8.,30.,vD.x));vec3 g=mix(mix(a,l,.4*smoothstep(.45,.7,texture2D(nT,p*.08/64.).r)),b,f);vec2 q=(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/9.;vec3 c=texture2D(cC,q).rgb*(.45+1.5*texture2D(cC,q*.23).rgb);g*=mix(vec3(.60,.78,.46),vec3(.42,.56,.34),smoothstep(14.,60.,vD.x)*(.5+.5*n1));float st=smoothstep(.80,.66,N.y+.16*(n1-.5));vec3 col=mix(g,c*vec3(.74,.76,.80),st);col=mix(col,vec3(.86,.89,.95),smoothstep(505.,640.,vP.y+60.*(n1-.5))*smoothstep(.55,.8,N.y));diffuseColor.rgb=col;`).replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(N,0.)).xyz);');return}
   s.fragmentShader=`varying vec3 vP;varying vec3 vNw;varying vec2 vD;uniform sampler2D gC,gN,fC,fN,cC,cN,lC;
    float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}uniform sampler2D nT;float ns(vec2 p){return texture2D(nT,p/64.).r;}
    vec3 tNm;\n`+s.fragmentShader.replace('#include <map_fragment>',`
    vec3 N=normalize(vNw);vec2 p=vP.xz;float n1=ns(p*.045)*.6+ns(p*.17)*.3+ns(p*.6)*.1;
    vec3 a=texture2D(gC,p/7.).rgb*mix(.75,1.1,ns(p*.013)),b=texture2D(fC,p/4.3).rgb*.85,l=texture2D(lC,p/3.1).rgb;
    vec3 an=texture2D(gN,p/7.).xyz*2.-1.,bn=texture2D(fN,p/4.3).xyz*2.-1.;
    float f=smoothstep(.36,.6,n1+.12*smoothstep(8.,30.,vD.x));vec3 g=mix(mix(a,l,.5*smoothstep(.45,.7,ns(p*.08+4.))),b,f);vec3 gn=mix(an,bn,f);
    vec3 bw=pow(abs(N),vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 q=vP/9.;vec3 c=texture2D(cC,q.zy).rgb*bw.x+texture2D(cC,q.xz).rgb*bw.y+texture2D(cC,q.xy).rgb*bw.z;vec3 c2=texture2D(cC,q.zy*.23).rgb*bw.x+texture2D(cC,q.xz*.23).rgb*bw.y+texture2D(cC,q.xy*.23).rgb*bw.z;c=c*(.45+c2*1.5);
    vec3 cn=(texture2D(cN,q.zy).xyz*2.-1.)*bw.x+(texture2D(cN,q.xz).xyz*2.-1.)*bw.y+(texture2D(cN,q.xy).xyz*2.-1.)*bw.z;
    float st=smoothstep(.80,.66,N.y+.16*(n1-.5));g*=mix(vec3(.68,.82,.55),vec3(.52,.64,.42),smoothstep(14.,60.,vD.x)*(.5+.5*n1));vec3 col=mix(g,c*vec3(.80,.81,.84),st);tNm=mix(gn,cn*1.4,st);
    float snow=smoothstep(505.,640.,vP.y+60.*(n1-.5))*smoothstep(.55,.8,N.y);col=mix(col,vec3(.86,.89,.95),snow);
    diffuseColor.rgb=col;`).replace('#include <normal_fragment_maps>',LITE?'normal=normalize((viewMatrix*vec4(normalize(vNw),0.)).xyz);':'vec3 wn=normalize(vNw+vec3(tNm.x,0.,-tNm.y)*.75);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);')};
  // chunked grid: fine near the road, coarse away from it
  const big=new Map();const C=96;const X1=this.x0+(this.gx-1)*this.gs,Z1=this.z0+(this.gz-1)*this.gs;
  for(let cx=this.x0;cx<X1;cx+=C)for(let cz=this.z0;cz<Z1;cz+=C){let md=1e9;for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)md=Math.min(md,this.bil(this.dist,cx+a*C/2,cz+b*C/2));const st=LITE?(md<44?4:md<130?9.6:24):md<62?2.4:md<170?6:16;const n=C/st;
   const P=new Float32Array((n+3)**2*3),D=new Float32Array((n+3)**2*2),I=[];const w=n+3;
   for(let i=0;i<w;i++)for(let j=0;j<w;j++){const ii=clamp(i-1,0,n),jj=clamp(j-1,0,n),x=cx+ii*st,z=cz+jj*st;const sk=(i===0||j===0||i===w-1||j===w-1);const k=this.near(x,z);let y=this.height(x,z,k);let d=60;if(k>=0){const o=T.project(x,z,k);d=Math.abs(o.t);if(d<HALF+SH+.2)y=Math.min(y,o.y-Math.abs(o.t*Math.tan(o.b)))-.35-.25*(HALF+SH-d<1.5?0:1);else if(d<HALF+SH+2.4)y-=.02}
    const q=i*w+j;P.set([x,y-(sk?st*.8+.6:0),z],q*3);D[q*2]=d;if(i&&j)I.push(q-w-1,q-w,q-1,q-1,q-w,q)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aD',new THREE.BufferAttribute(D,2));g.setIndex(I);
   // normals from the height function so chunk seams match
   const Nn=new Float32Array(P.length),e=Math.max(.8,st*.5);for(let k=0;k<P.length;k+=3){const x=P[k],z=P[k+2],h=this.near(x,z);const a=this.height(x-e,z,h)-this.height(x+e,z,h),b=this.height(x,z-e,h)-this.height(x,z+e,h);const l=1/Math.hypot(a,2*e,b);Nn.set([a*l,2*e*l,b*l],k)}g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));const far=st>=16,bs=far?576:LITE?420:288,bk=Math.floor((cx-this.x0)/bs)+'|'+Math.floor((cz-this.z0)/bs)+'|'+far;let L=big.get(bk);if(!L)big.set(bk,L=[]);L.push(g)}
  for(const[k,L]of big)this.add(mergeGeometries(L),m,!LITE&&k.endsWith('false'))}
 barriers(){const T=this.track;const wall=pbr('stonewall');const cap=pbr('concrete');const steel=matte({color:0xb9bcc0,metalness:.85,roughness:.42,side:THREE.DoubleSide});const post=matte({color:0x8d8f92,metalness:.7,roughness:.55});
  steel.onBeforeCompile=s=>{s.uniforms.nT={value:noiseTex()};s.vertexShader='varying vec2 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=uv;');s.fragmentShader=`varying vec2 vR;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}uniform sampler2D nT;float ns(vec2 p){return texture2D(nT,p/64.).r;}\n`+s.fragmentShader.replace('#include <map_fragment>',`float r=ns(vR*vec2(1.3,9.))*.6+ns(vR*vec2(6.,30.))*.4;diffuseColor.rgb*=.62+.5*r;float ru=smoothstep(.68,.85,r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.12,.06),ru*.8);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness+.25*r;')};
  this.posts=[];let i=0;const E=HALF+SH;
  // split the road into runs of constant uphill side
  while(i<T.n-1){let j=i;while(j<T.n-1&&this.up[j]===this.up[i]&&j-i<100)j++;const u=this.up[i];
   // stone retaining wall uphill
   const a=u*(E+.05);const H=1.55;let pr=[[a,-.5,-.5/2.6],[a+u*.12,H,H/2.6],[a+u*.55,H+.02,(H+.45)/2.6],[a+u*.6,-.4,(H+2.2)/2.6]];if(u<0)pr=pr.reverse();
   this.add(this.strip(i,j,pr,1/2.6),wall);
   let cp=[[a-u*.05,H,0],[a-u*.05,H+.14,.1],[a+u*.62,H+.14,.5],[a+u*.62,H-.1,.6]];if(u<0)cp=cp.reverse();this.add(this.strip(i,j,cp,1/2.2),cap);
   // W-beam guardrail downhill
   const b=-u*(E+.02),f=u;let w=[[b,.42,0],[b+f*.05,.47,.1],[b+f*.05,.53,.2],[b-f*.02,.58,.3],[b-f*.02,.62,.4],[b+f*.05,.67,.5],[b+f*.05,.73,.6],[b,.78,.7]];if(u>0)w=w.reverse();const g=this.strip(i,j,w);this.add(g,steel);
   for(let k=i;k<j;k+=1){this.posts.push([k,b-f*.07])}
   i=j}
  const pg=new THREE.BoxGeometry(.09,1.2,.12);const M=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);if(LITE)pg.setIndex([...pg.index.array].slice(0,12).concat([...pg.index.array].slice(24)));const PB=LITE?this.posts.filter((_,i)=>i%2===0):this.posts;for(let b0=0;b0<PB.length;b0+=LITE?240:60){const part=PB.slice(b0,b0+(LITE?240:60));const im=new THREE.InstancedMesh(pg,post,part.length);part.forEach(([k,t],n)=>{const h=T.H[k];M.compose(new THREE.Vector3(T.X[k]+Math.cos(h)*t,T.Y[k]+t*Math.tan(-T.B[k])+.18,T.Z[k]-Math.sin(h)*t),q.setFromAxisAngle(Y,h),new THREE.Vector3(1,1,1));im.setMatrixAt(n,M)});im.receiveShadow=true;im.castShadow=!LITE;im.computeBoundingSphere();this.scene.add(im)}
  // chevrons on tight bends
  const cv=document.createElement('canvas');cv.width=256;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#e9e6df';c.fillRect(0,0,256,128);c.fillStyle='#a3283a';for(let x=0;x<2;x++){c.beginPath();const o=20+x*115;c.moveTo(o,10);c.lineTo(o+45,10);c.lineTo(o+100,64);c.lineTo(o+45,118);c.lineTo(o,118);c.lineTo(o+55,64);c.fill()}
  const ct=new THREE.CanvasTexture(cv);ct.colorSpace=THREE.SRGBColorSpace;const cm=matte({map:ct,roughness:.6,side:THREE.DoubleSide});const cg=new THREE.PlaneGeometry(1.1,.55);
  const G1=[],G2=[],pcy=new THREE.CylinderGeometry(.03,.03,1.6,6);for(let k=6;k<T.n-6;k+=5){if(Math.abs(T.K[k])<.034)continue;const o=-Math.sign(T.K[k])*(E+.45);const h=T.H[k];const s=new THREE.Mesh(cg,cm);const onWall=Math.sign(o)===this.up[k];s.position.set(T.X[k]+Math.cos(h)*o,T.Y[k]+(onWall?2.15:1.3)+o*Math.tan(-T.B[k]),T.Z[k]-Math.sin(h)*o);s.rotation.y=h+Math.PI-Math.sign(o)*.75;if(T.K[k]>0)s.scale.x=-1;s.updateMatrix();G1.push(cg.clone().applyMatrix4(s.matrix));
   G2.push(pcy.clone().translate(s.position.x,s.position.y-.8,s.position.z))}
  this.add(mergeGeometries(G1),cm);this.add(mergeGeometries(G2),post)}
 peaks(){// distant range, height from ridged noise
  const m=matte({roughness:1});m.defines={...m.defines,FAR_PEAK:1};m.onBeforeCompile=s=>{s.uniforms.cC={value:tex('cliff_c',true)};s.vertexShader='varying vec3 vP;varying vec3 vNw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vNw=normal;');s.fragmentShader='varying vec3 vP;varying vec3 vNw;uniform sampler2D cC;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 N=normalize(vNw);vec3 r=texture2D(cC,vP.xy/420.).rgb*texture2D(cC,vP.zy/1300.).rgb*2.2+.06;float n=texture2D(cC,vP.xz/900.).r;float sn=smoothstep(780.,1250.,vP.y+n*500.)*smoothstep(.42,.72,N.y+n*.3);vec3 fo=vec3(.055,.075,.045)*(.6+n);diffuseColor.rgb=mix(mix(fo,r,smoothstep(500.,900.,vP.y+n*300.)),vec3(.88,.91,.97),sn);${this.th?.peak||''}`)};
  const cx=this.x0+this.gx*this.gs/2,cz=this.z0+this.gz*this.gs/2;const A=LITE?160:320,R=LITE?36:56;const P=[],I=[];for(let j=0;j<=R;j++){const r=1500*Math.pow(8.2,j/R);for(let i=0;i<=A;i++){const a=i/A*Math.PI*2;const x=cx+Math.cos(a)*r*1.18,z=cz+Math.sin(a)*r;const f=smooth(1500,4200,r);let y=-260+f*(ridge(x*.00026+7,z*.00026+2,7)*2350-320)+smooth(1500,2300,r)*fbm(x*.0016,z*.0016,4)*200;y*=1-smooth(10500,12300,r)*.4;P.push(x,y,z);if(i&&j){const w=A+1,q=j*w+i;I.push(q-w-1,q-1,q-w,q-w,q-1,q)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const o=this.add(g,m,false,false);o.frustumCulled=false}
 gallery(){// open rock shed: striped light across the road
  const T=this.track,[a,b]=this.gal;if(!a||b-a<20)return;const m=pbr('concrete');const u=this.up[a],E=HALF+SH;const o=u*(E+.7),i=-u*(E+.6);const f=p=>u>0?p:p.slice().reverse();
  this.add(this.strip(a,b,f([[i-u*.9,5.0,0],[i-u*.9,5.7,.2],[o,6.3,3]]),1/3.2),m);this.add(this.strip(a,b,f([[o,6.2,0],[o,-.3,2]]),1/3.2),m);this.add(this.strip(a,b,f([[o,5.5,3],[i-u*.9,5.0,0]]),1/3.2),m);
  const g=new THREE.BoxGeometry(.7,5.4,.6);const uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setY(k,uv.getY(k)*2);for(let k=a;k<=b;k+=3){const h=T.H[k];const p=new THREE.Mesh(g,m);p.position.set(T.X[k]+Math.cos(h)*i,T.Y[k]+2.4,T.Z[k]-Math.sin(h)*i);p.rotation.y=h;p.castShadow=p.receiveShadow=true;this.scene.add(p)}}
 plant(gfx,tr,pr){const T=this.track,R=rng(11),it=[];const w=(this.gx-1)*this.gs,h=(this.gz-1)*this.gs;
  const N=60000;for(let n=0;n<N&&it.length<(LITE?13000:24000);n++){const x=this.x0+R()*w,z=this.z0+R()*h;const d=this.bil(this.dist,x,z);if(R()>smooth(700,60,d)*.8+.2)continue;if(fbm(x*.012,z*.012,3)<-.24&&R()<.85)continue;const k=this.near(x,z);let q=99;if(k>=0)q=Math.abs(T.project(x,z,k).t);if(q<9.2)continue;const y=this.height(x,z,k);const e=3,sl=Math.hypot(this.height(x+e,z,k)-y,this.height(x,z+e,k)-y)/e;if(sl>1.15||y>560)continue;
   const t=R();const kk=q<16&&t<.55?1+(R()<.5?0:1):t<.66?0:t<.84?1:2;it.push({x,y:y-.25-sl*.3,z,s:(kk?1.0:.82)+R()*.55,r:R()*6.283,k:kk})}
  this.items=it;this.forest=new Forest(gfx,tr,it);this.scene.add(this.forest.g);
  // undergrowth beside the road
  const geo=(o)=>{o.updateWorldMatrix(true,false);const g=o.geometry.clone();for(const k of Object.keys(g.attributes)){const a=g.attributes[k],f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)f[i*a.itemSize+j]=a.getComponent(i,j);g.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize))}g.applyMatrix4(o.matrixWorld);return g};
  const put=(name,count,min,max,s0,s1,cast,col)=>{const src=[];pr.getObjectByName(name).traverse(o=>o.isMesh&&src.push(o));const buckets=new Map();for(let n=0;n<count;n++){const i=Math.floor(R()*(T.n-2)),sd=R()<.5?1:-1;const o=sd*(min+(max-min)*R()**1.7);const h=T.H[i];const x=T.X[i]+Math.cos(h)*o,z=T.Z[i]-Math.sin(h)*o;const q=Math.abs(T.project(x,z,i).t);if(q<min-.05)continue;const kk=this.near(x,z);if(Math.abs(T.project(x,z,kk).t)<min-.05)continue;const y=this.height(x,z,kk);const b=Math.floor(i/(name==='grassclump'?(LITE?40:36):90));let a=buckets.get(b);if(!a)buckets.set(b,a=[]);a.push([x,y,z,s0+(s1-s0)*R(),R()*6.28])}
   for(const s of src){const g=geo(s);if(LITE&&name!=='boulder')thin(g,name==='grassclump'?.16:.17);const mt=s.material.clone();if(mt.transparent||mt.alphaTest||mt.map&&name!=='boulder'){mt.transparent=false;mt.alphaTest=.4;mt.side=THREE.DoubleSide;mt.depthWrite=true}mt.metalness=0;mt.roughness=.9;if(col)mt.color.set(col);
    if(name!=='boulder'){mt.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(mix(normalize(vNormal),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),.7));vec3 nonPerturbedNormal=normal;')}}
    for(const a of buckets.values()){const im=new THREE.InstancedMesh(g,mt,a.length);const M=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);a.forEach(([x,y,z,sc,r],i)=>{M.compose(new THREE.Vector3(x,y-.03,z),q.setFromAxisAngle(Y,r),new THREE.Vector3(sc,sc,sc));im.setMatrixAt(i,M)});im.computeBoundingSphere();im.castShadow=cast&&!(LITE&&name!=='boulder');im.receiveShadow=true;im.userData.lod=LITE?(name==='grassclump'?26:70):name==='grassclump'?70:160;this.scene.add(im);(this.small||(this.small=[])).push(im)}}};
  put('grassclump',LITE?7000:15000,6.7,13,1.3,2.9,false,0xc9c79a);put('shrubA',LITE?800:1500,7.2,18,.6,1.3,true);put('shrubB',LITE?700:1300,7.2,18,.6,1.3,true);put('boulder',420,8.4,22,.35,1.5,true)}
 lamps(pr){// street lamps on bends, lit at night
  const T=this.track;const src=pr.getObjectByName('lamp');this.lampPos=[];src.updateWorldMatrix(true,true);for(let k=30;k<T.n-20;k+=34){const o=this.up[k]*(HALF+SH+.75);const h=T.H[k];if(k>this.gal[0]-6&&k<this.gal[1]+6)continue;const g=src.clone();const w=new THREE.Group();w.add(g);w.position.set(T.X[k]+Math.cos(h)*o,T.Y[k]+.2,T.Z[k]-Math.sin(h)*o);w.rotation.y=h+(this.up[k]>0?-1:1)*Math.PI/2;w.scale.setScalar(1.25);w.traverse(m=>{if(m.isMesh)m.castShadow=!LITE});this.scene.add(w);(this.lampG||(this.lampG=[])).push(w);this.lampPos.push([w.position.x-Math.cos(h)*this.up[k]*.5,w.position.y+4.6,w.position.z+Math.sin(h)*this.up[k]*.5,k])}
  this.pl=(LITE?[0]:[0,1,2]).map(()=>{const l=new THREE.SpotLight(0xffc98a,0,26,1.05,.7,1.6);this.scene.add(l,l.target);return l});
  const hm=new THREE.SpriteMaterial({map:glow(),color:0xffc98a,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});this.halos=this.lampPos.map(p=>{const s=new THREE.Sprite(hm);s.position.set(p[0],p[1],p[2]);s.scale.setScalar(2.6);s.visible=false;this.scene.add(s);return s})}
 weather(w){this.grip=w.grip;this.uWet.value=w.wet;this.night=w.night||0;this.halos?.forEach(h=>h.visible=this.night>.5)}
 update(p,dt,q){this.forest.update(p,dt,this.gfx.sd,q);this.tk=(this.tk||0)+1;if(this.tk%12===1){for(const w of this.lampG)w.visible=Math.hypot(w.position.x-p.x,w.position.z-p.z)<(LITE?70:220);for(const m of this.small){const c=m.boundingSphere.center;m.visible=Math.hypot(c.x-p.x,c.z-p.z)-m.boundingSphere.radius<m.userData.lod*(q==='low'?.5:1)}
   if(this.night>.4){const L=this.lampPos.map(a=>[(a[0]-p.x)**2+(a[2]-p.z)**2,a]).sort((a,b)=>a[0]-b[0]);this.pl.forEach((l,i)=>{const a=L[i][1];l.position.set(a[0],a[1],a[2]);l.target.position.set(a[0],a[1]-5,a[2]);l.target.updateMatrixWorld();l.intensity=260*this.night})}else this.pl.forEach(l=>l.intensity=0)}}
}
let _g;export function glow(){if(_g)return _g;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return _g=new THREE.CanvasTexture(c)}

// keep a random share of whole leaves/blades, so plants stay natural with far fewer triangles
function thin(g,f){const ix=g.index.array,n=g.attributes.position.count,P=new Int32Array(n).map((_,i)=>i);const F=a=>{while(P[a]!==a)a=P[a]=P[P[a]];return a};for(let i=0;i<ix.length;i+=3){const a=F(ix[i]);P[F(ix[i+1])]=a;P[F(ix[i+2])]=a}const out=[];const R=rng(5),k=new Map();for(let i=0;i<ix.length;i+=3){const r=F(ix[i]);if(!k.has(r))k.set(r,R()<f);if(k.get(r))out.push(ix[i],ix[i+1],ix[i+2])}g.setIndex(out)}
