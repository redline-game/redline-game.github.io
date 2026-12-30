// 6-DOF car: four sprung wheels, combined-slip tyres, real clutch, gearbox and limited-slip diff. Fixed 240 Hz, no rendering code.
import {EDITIONS,like} from './editions.js';import {clamp,lerp,damp,smooth} from '../core/util.js';
// one pull for the whole circuit, on the ground and in the air, so nothing changes when the wheels leave the road
export const FALL=14.5;
export const CARS={
 rf180:{id:'rf180',name:'Vesper RS',cls:'Drift coupe',model:'flow',box:[2.14,2.13,1.0],drive:'RWD',m:1240,power:250,wb:[1.22,1.25],zoff:0,track:[.74,.735],R:.308,cg:.47,I:[430,1750,1880],
  kS:[34000,30000],cS:[3300,3000],arb:[14000,6000],travel:.17,mu:[1.02,1.0],tq:[[800,180],[2000,240],[3200,300],[4800,312],[6000,298],[7200,246],[7800,135]],red:7400,idle:900,gears:[3.32,1.9,1.31,1,.76],fd:4.08,shift:.16,brake:[3100,1700],hb:3200,lsd:900,steer:.82,cd:.36,cl:[.12,.2],ie:.17,
  desc:'Light, balanced and easy to read. Teaches you to drift.'},
 strada:{id:'strada',name:'Strada GT',cls:'Track GT',model:'coupe',box:[2.27,2.22,1.01],drive:'RWD',m:1420,power:480,wb:[1.40,1.40],track:[.80,.80],R:.36,cg:.45,I:[520,2150,2300],
  kS:[52000,50000],cS:[4900,4700],arb:[22000,15000],travel:.14,mu:[1.16,1.18],tq:[[800,300],[2000,440],[3500,560],[5200,590],[6600,540],[7600,440],[8000,200]],red:7600,idle:850,gears:[3.1,2.05,1.55,1.21,.97,.78],fd:3.7,shift:.07,brake:[4300,2500],hb:4200,lsd:1500,steer:.74,cd:.4,cl:[.55,.85],ie:.2,
  desc:'Serious power and downforce. Quick, but it bites.'},
 kestrel:{id:'kestrel',name:'Kestrel V12',cls:'Supercar',super:true,model:'goblin',box:[2.62,2.0,1.09],drive:'RWD',m:1460,power:770,wb:[1.54,1.10],track:[.805,.91],R:.36,cg:.40,I:[480,1950,2080],
  kS:[72000,76000],cS:[6400,6600],arb:[13000,8000],travel:.11,mu:[1.5,1.62],tq:[[900,380],[2500,540],[4500,655],[6500,690],[7600,665],[8500,610],[9000,300]],red:8500,idle:950,gears:[3.05,2.1,1.6,1.28,1.05,.86,.71],fd:3.75,shift:.05,brake:[6200,3700],hb:5200,lsd:2000,steer:.78,cd:.37,cl:[1.0,1.45],ie:.17,
  desc:'Mid-engined V12, rear-wheel drive. Slides whenever you ask it to.'},
 solenne:{id:'solenne',name:'Solenne H1',cls:'Hypercar',super:true,model:'hyper',box:[2.28,2.29,1.04],drive:'AWD',rear:.7,m:1540,power:1010,wb:[1.49,1.46],track:[.83,.87],R:.322,cg:.38,I:[520,2250,2400],
  kS:[82000,84000],cS:[7300,7400],arb:[13000,9000],travel:.1,mu:[1.6,1.66],tq:[[900,760],[2500,900],[4500,940],[6500,930],[7800,900],[8400,820],[8800,350]],red:8300,idle:950,gears:[2.75,1.95,1.5,1.2,.98,.8,.66],fd:3.35,shift:.04,brake:[6900,4200],hb:5600,lsd:1800,steer:.74,cd:.36,cl:[1.5,1.95],ie:.17,
  desc:'All-wheel drive hybrid. The most grip and the most speed.'},
 vortex:{id:'vortex',name:'Vortex R1',cls:'Hypercar',super:true,model:'vortex',box:[2.33,2.33,1.01],drive:'RWD',m:1390,power:980,wb:[1.36,1.33],track:[.845,.815],R:.355,cg:.38,I:[470,1950,2080],
  kS:[76000,78000],cS:[6700,6800],arb:[13000,8000],travel:.1,mu:[1.6,1.7],tq:[[900,560],[2500,720],[4500,830],[6500,850],[7800,820],[8800,760],[9300,320]],red:8800,idle:950,gears:[2.9,2.02,1.54,1.23,1.01,.83,.68],fd:3.55,shift:.04,brake:[6500,3900],hb:5400,lsd:2000,steer:.78,cd:.34,cl:[1.2,2.05],ie:.17,
  desc:'The quickest car on nitro. Rear-wheel drive, light and very fast on long straights.'},
 ironvale:{id:'ironvale',name:'Ironvale GT',cls:'1969 muscle',model:'ironvale',box:[2.33,2.34,.94],drive:'RWD',m:1480,power:560,wb:[1.36,1.42],track:[.785,.795],R:.337,cg:.47,I:[540,2250,2400],
  kS:[50000,46000],cS:[4700,4400],arb:[22000,12000],travel:.15,mu:[1.14,1.16],tq:[[800,480],[2000,680],[3500,740],[4800,720],[5800,640],[6500,470],[6900,180]],red:6500,idle:800,gears:[2.9,1.95,1.42,1.1,.88,.72],fd:3.35,shift:.1,brake:[4200,2400],hb:4400,lsd:1500,steer:.8,cd:.4,cl:[.4,.65],ie:.21,
  desc:'Old-school V8 with a huge shove from low speed. Loves long, smoky slides.'},
 norden:{id:'norden',name:'Norden R4',cls:'Rally car',model:'rally',box:[2.03,2.03,.92],drive:'AWD',rear:.58,m:1290,power:390,wb:[1.205,1.295],track:[.77,.77],R:.315,cg:.5,I:[440,1650,1800],
  kS:[42000,38000],cS:[4100,3800],arb:[15000,9000],travel:.2,mu:[1.2,1.17],tq:[[900,170],[2000,340],[3000,500],[4500,530],[5800,490],[6800,420],[7400,160]],red:7000,idle:950,gears:[3.3,2.3,1.72,1.36,1.1,.9],fd:3.95,shift:.06,brake:[4000,2500],hb:4400,lsd:1500,steer:.82,cd:.39,cl:[.42,.62],ie:.17,
  desc:'Turbocharged and short, with drive to all four wheels. Soft springs that love jumps.'},
 arden:{id:'arden',name:'Arden E-GT',cls:'Electric GT',model:'egt',ev:true,box:[2.34,2.34,.94],drive:'AWD',rear:.62,m:1890,power:640,wb:[1.41,1.44],track:[.8,.8],R:.35,cg:.36,I:[620,2900,3100],
  kS:[70000,70000],cS:[6500,6500],arb:[17000,12000],travel:.12,mu:[1.36,1.38],tq:[[900,520],[5000,520],[8600,505],[10500,430],[13000,345],[15600,285],[16400,100]],red:15800,idle:700,gears:[1.95,1.08],fd:6.7,shift:.05,brake:[6600,4300],hb:5400,lsd:1700,steer:.76,cd:.3,cl:[.8,1.1],ie:.1,
  desc:'Silent until you press the gas, then all its power at once. Heavy, but planted.'},
 marlow:{id:'marlow',name:'Marlow GT 71',cls:'Classic coupe',model:'tourer',box:[2.3,2.28,.9],drive:'RWD',m:1190,power:300,wb:[1.45,1.17],track:[.735,.735],R:.305,cg:.47,I:[420,1750,1880],
  kS:[34000,33000],cS:[3300,3250],arb:[13000,6500],travel:.17,mu:[1.1,1.08],tq:[[800,230],[2000,320],[3200,390],[4600,410],[5800,385],[6700,320],[7200,140]],red:6800,idle:850,gears:[3.2,2.0,1.42,1.1,.86],fd:3.9,shift:.12,brake:[3500,2000],hb:3600,lsd:1100,steer:.8,cd:.37,cl:[.25,.4],ie:.18,
  desc:'A seventies grand tourer. Soft, smooth, and happy to slide.'},
 corvane:{id:'corvane',name:'Corvane V12',cls:'Supercar',super:true,model:'wedge',box:[2.25,2.35,1.03],drive:'AWD',rear:.74,m:1510,power:860,wb:[1.31,1.39],track:[.86,.85],R:.342,cg:.39,I:[500,2050,2180],
  kS:[76000,79000],cS:[6700,6800],arb:[13000,8500],travel:.11,mu:[1.55,1.62],tq:[[900,430],[2500,600],[4500,730],[6500,770],[7800,740],[8700,650],[9200,300]],red:8700,idle:950,gears:[2.95,2.05,1.56,1.25,1.02,.84,.69],fd:3.6,shift:.045,brake:[6500,3950],hb:5400,lsd:1900,steer:.77,cd:.365,cl:[1.2,1.65],ie:.17,
  desc:'Sharp edges and twelve cylinders behind your head. Pulls hard out of every corner.'},
 halden:{id:'halden',name:'Halden R9',cls:'Formula car',super:true,model:'apex',box:[2.75,2.72,.97],drive:'RWD',m:820,power:760,wb:[1.8,1.8],track:[.833,.803],R:.36,cg:.32,I:[300,1350,1450],
  kS:[46000,47000],cS:[4000,4050],arb:[8500,6000],travel:.1,mu:[1.66,1.74],tq:[[900,260],[2500,370],[4500,450],[7000,480],[9500,470],[11200,430],[12000,180]],red:11400,idle:1400,gears:[2.9,2.12,1.66,1.35,1.12,.94,.79],fd:4.9,shift:.03,brake:[4300,2700],hb:3400,lsd:1300,steer:.66,cd:.46,cl:[1.9,2.4],ie:.1,
  desc:'Open wheels, big wings and hardly any weight. It turns at once and forgives nothing.'},
 brannock:{id:'brannock',name:'Brannock 428',cls:'1968 fastback',model:'fast',box:[2.4,2.42,.95],drive:'RWD',m:1560,power:660,wb:[1.43,1.32],track:[.79,.79],R:.33,cg:.46,I:[560,2300,2460],
  kS:[54000,51000],cS:[5000,4800],arb:[22000,12000],travel:.15,mu:[1.2,1.24],tq:[[800,560],[2000,780],[3300,860],[4600,850],[5700,770],[6600,600],[7100,220]],red:6700,idle:780,gears:[2.75,1.86,1.4,1.09,.88,.72],fd:3.35,shift:.09,brake:[4600,2650],hb:4600,lsd:1600,steer:.79,cd:.41,cl:[.45,.75],ie:.22,
  desc:'Seven litres in front and the rear tyres begging for mercy. Point it straight, then hold on.'},
 harrow:{id:'harrow',name:'Harrow X2',cls:'Dune buggy',model:'buggy',box:[1.98,1.95,.98],drive:'RWD',m:840,power:300,wb:[1.28,1.24],track:[.81,.82],R:.36,cg:.5,I:[330,1080,1180],
  kS:[27000,26000],cS:[2750,2700],arb:[9000,5000],travel:.23,mu:[1.18,1.2],tq:[[900,190],[2200,290],[3400,340],[4800,350],[6200,325],[7300,270],[7900,110]],red:7500,idle:950,gears:[3.3,2.3,1.74,1.38,1.12,.93],fd:4.05,shift:.07,brake:[2800,1900],hb:3100,lsd:1200,steer:.82,cd:.4,cl:[.35,.45],ie:.14,
  desc:'A steel cage, two seats and an engine. Weighs nothing, flies far and lands softly.'},
 falkner:{id:'falkner',name:'Falkner Rod',cls:'Turbo hot rod',model:'hotrod',box:[2.28,1.7,1.0],drive:'RWD',m:1190,power:430,wb:[1.28,.997],track:[.715,.73],R:.318,cg:.45,I:[420,1550,1680],
  kS:[42000,44000],cS:[4000,4150],arb:[17000,8000],travel:.15,mu:[1.16,1.22],tq:[[800,240],[2000,340],[3000,500],[4400,560],[5600,520],[6600,440],[7200,170]],red:6800,idle:880,gears:[3.1,2.05,1.5,1.16,.92],fd:3.8,shift:.1,brake:[3900,2300],hb:3700,lsd:1350,steer:.79,cd:.38,cl:[.35,.65],ie:.17,
  desc:'A tall chrome grille, a short tail and a turbo that wakes up all at once. Respect it.'},
 kaido:{id:'kaido',name:'Kaido Estate',cls:'Street wagon',model:'estate',box:[2.36,2.2,1.02],drive:'AWD',rear:.72,m:1480,power:540,wb:[1.30,1.36],track:[.71,.71],R:.324,cg:.45,I:[520,2150,2300],
  kS:[52000,49000],cS:[4900,4700],arb:[20000,14000],travel:.14,mu:[1.24,1.22],tq:[[900,270],[2200,450],[3400,640],[5000,680],[6300,620],[7400,520],[8000,200]],red:7700,idle:950,gears:[3.0,2.05,1.55,1.22,.99,.81],fd:3.7,shift:.06,brake:[4400,2600],hb:4400,lsd:1500,steer:.8,cd:.38,cl:[.5,.75],ie:.18,
  desc:'Twin turbos, four driven wheels and a boot full of tyres. Built for night runs.'},
 ravento:{id:'ravento',name:'Razor V12',cls:'Supercar',super:true,model:'razor',box:[2.38,2.28,1.02],drive:'AWD',rear:.7,m:1530,power:950,wb:[1.50,1.403],track:[.86,.835],R:.37,cg:.39,I:[510,2150,2280],
  kS:[78000,80000],cS:[6900,7000],arb:[13000,8500],travel:.105,mu:[1.57,1.64],tq:[[900,520],[2500,720],[4500,830],[6500,870],[7900,840],[9000,740],[9500,310]],red:9000,idle:980,gears:[2.95,2.04,1.56,1.25,1.03,.85,.7],fd:3.75,shift:.042,brake:[6600,4000],hb:5400,lsd:1900,steer:.77,cd:.36,cl:[1.25,1.8],ie:.17,
  desc:'Twelve cylinders with electric help, screaming past nine thousand. Sharp to look at and sharp to drive.'},
 seraph:{id:'seraph',name:'Seraph GT',cls:'Future GT',super:true,model:'pearl',box:[2.3,2.5,1.02],drive:'AWD',rear:.66,m:1690,power:1080,wb:[1.50,1.532],track:[.855,.86],R:.345,cg:.38,I:[560,2500,2650],
  kS:[84000,85000],cS:[7500,7500],arb:[14000,10000],travel:.11,mu:[1.57,1.62],tq:[[900,900],[2500,1010],[4500,1040],[6500,1000],[7800,930],[8300,820],[8700,340]],red:8200,idle:900,gears:[2.75,1.95,1.5,1.2,.98,.8,.66],fd:3.45,shift:.035,brake:[7000,4400],hb:5700,lsd:1800,steer:.75,cd:.345,cl:[1.4,1.8],ie:.16,
  desc:'A smooth white shell, almost no noise at low speed, and then a wall of power. The future, early.'},
 monarch:{id:'monarch',name:'Monarch V8',cls:'Track hypercar',super:true,model:'channel',box:[2.39,2.28,1.02],drive:'RWD',m:1340,power:1090,wb:[1.40,1.294],track:[.86,.88],R:.342,cg:.37,I:[450,1900,2020],
  kS:[80000,83000],cS:[7000,7200],arb:[13500,8500],travel:.1,mu:[1.64,1.76],tq:[[900,600],[2500,770],[4500,880],[6500,900],[7600,860],[8400,790],[8900,330]],red:8400,idle:980,gears:[2.85,2.0,1.53,1.22,1.0,.82,.67],fd:3.5,shift:.035,brake:[6800,4300],hb:5500,lsd:2100,steer:.77,cd:.35,cl:[1.5,2.4],ie:.16,
  desc:'One horsepower for every kilo, and channels in its sides that let the air press it to the road. The top of the list.'},
 castellan:{id:'castellan',name:'Castellan V12',cls:'Grand coupe',model:'grand',box:[2.57,2.55,1.02],drive:'RWD',m:1720,power:640,wb:[1.45,1.40],track:[.83,.83],R:.35,cg:.46,I:[600,2650,2820],
  kS:[60000,58000],cS:[5700,5500],arb:[23000,14000],travel:.14,mu:[1.26,1.3],tq:[[800,520],[2000,700],[3500,800],[5000,820],[6300,760],[7200,640],[7700,260]],red:7300,idle:780,gears:[2.85,1.95,1.46,1.14,.92,.75],fd:3.45,shift:.07,brake:[5200,3100],hb:4900,lsd:1700,steer:.77,cd:.36,cl:[.6,.9],ie:.21,
  desc:'A long bonnet, twelve quiet cylinders and all the time in the world. Until you put your foot down.'}
};
// how each car answers the wheel. g: the most the tyres can hold sideways (in g), quick: how fast that force builds, lead: how far the nose points into the bend (radians), lean: share of the cornering force that leans the body, slide: how far it hangs out in a drift
const FEEL={kestrel:[2.9,1.12,.036,.85,1],solenne:[2.95,1.05,.03,.8,.82],vortex:[2.95,1.2,.036,.8,1.05],strada:[2.55,1.05,.04,.8,.92],ironvale:[2.15,.95,.05,.8,.96],norden:[2.45,1.22,.046,.78,1.02],arden:[2.7,1.02,.032,.62,.88],rf180:[2.2,1.1,.048,.72,.92],marlow:[2.2,1,.048,.85,1],corvane:[2.93,1.14,.036,.8,1],halden:[3.05,1.26,.028,.45,.8],brannock:[2.25,.98,.05,.8,1.02],harrow:[2.35,1.2,.048,.82,1.04],falkner:[2.3,1.12,.05,.8,1.04],kaido:[2.5,1.14,.042,.78,.98],ravento:[2.94,1.15,.034,.8,.95],seraph:[2.92,1.06,.03,.78,.84],monarch:[3.0,1.22,.032,.78,1],castellan:[2.5,1,.042,.8,.98]};
// the legends start as a copy of another car, with a stronger engine, less weight and more grip
for(const[id,e]of Object.entries(EDITIONS)){const b=CARS[e.of],w=e.d?.wide||0;CARS[id]={...b,id,name:e.name,cls:e.cls,desc:e.desc,legend:true,art:e.art,d:e.d,ultra:!!e.ultra,fin:e.fin,glow:e.glow,power:b.power*e.pw,m:Math.round(b.m*e.kg),I:b.I.map(v=>v*e.kg),tq:b.tq.map(([r,t])=>[r,t*e.pw]),mu:b.mu.map(v=>v*e.g),box:[b.box[0],b.box[1],b.box[2]+w*.6]}}like(FEEL);
for(const k in CARS){const[g,quick,lead,lean,slide]=FEEL[k];CARS[k].feel={g,quick,lead,lean,slide}}
const EVEN={g:2.4,quick:1,lead:.04,lean:.5,slide:1};
// every car: a fifth more engine, longer gearing and less drag, so they pull harder and keep pulling
for(const k in CARS){const c=CARS[k];c.tq=c.tq.map(([r,t])=>[r,Math.round(t*1.22)]);c.power=Math.round(c.power*1.2/10)*10;c.fd*=.93;c.cd*=.88}
// peak at rho=1, falls to about .83 when fully sliding
const mf=r=>{const x=1.72*r;return 1.0*Math.sin(1.42*Math.atan(x-.12*(x-Math.atan(x)))) };
const MFP=(()=>{let b=0,bi=0;for(let r=.2;r<4;r+=.01){const v=mf(r);if(v>b){b=v;bi=r}}return[b,bi]})();
const grip=r=>mf(r*MFP[1])/MFP[0]*(r>1?lerp(1,1.06,clamp((r-1)/4,0,1)):1);
// slip (as a share of the best slip) that gives a wanted share of the full grip
const SLIP=(()=>{const T=[];let x=0;for(let i=0;i<=64;i++){while(x<1&&grip(x)<i/64*.995)x+=.0005;T.push(x)}return u=>{const a=Math.min(1,Math.abs(u))*64,i=Math.min(63,a|0);return Math.sign(u)*lerp(T[i],T[i+1],a-i)}})();
// close to a jump gap the barrier brakes far less, so one touch of the wall does not drop the car into the hole
const soft=(W,i,sp)=>{if(!W.F||!(i>=0))return 1;const n=W.F.length;let g=W.gapIn;if(!g){g=W.gapIn=new Uint16Array(n).fill(9999);let d=9999;for(let k=2*n-1;k>=0;k--){d=W.F[k%n]===1?0:Math.min(9999,d+1);g[k%n]=d}}const m=g[i|0]*2;return m>260?1:m<200?(sp<46?0:.25):sp<46?(m-200)/60:1};
const RUB=26; // measured on all 14 circuits: a car that never steers must lose to a rough driver
export class Car{
 constructor(spec,setup={}){this.s={...spec,...setup};this.p=[0,0,0];this.q=[0,0,0,1];this.v=[0,0,0];this.w=[0,0,0];
  this.wh=[0,1,2,3].map(i=>({f:i<2,l:i%2===0,om:0,x:0,px:0,fz:0,al:0,ka:0,slip:0,rot:0,fx:0,fy:0,g:0,c:[0,0,0],hint:-1,surf:0,on:false}));
  this.gear=1;this.oe=100;this.steer=0;this.sh=0;this.cl=1;this.u=this.ur=this.uy=this.gm=0;this.nitro=0;this.nx=0;this.rubT=0;this.na=0;this.dr=0;this.ds=1;this.da=0;this.ns=0;this.nt=0;this.ht=0;this.ft=0;this.rl=0;this.co=0;this.wc=0;this.dax=0;this.day=0;this.daz=0;this.stick=false;this.airT=0;this.hit=0;this.rpm=900;this.beta=0;this.auto=true;this.as={abs:true,tc:false,stab:false,steer:true};this.thr=0;this.R=new Float64Array(9);this.surf={y:0,nx:0,ny:1,nz:0,mu:1,rr:0,k:0};this.time=0}
 place(x,y,z,h,pitch=0){this.p=[x,y+this.s.cg+.02,z];const c=Math.cos(h/2),s=Math.sin(h/2),cp=Math.cos(-pitch/2),sp=Math.sin(-pitch/2);this.q=[c*sp,s*cp,-s*sp,c*cp];this.v=[0,0,0];this.w=[0,0,0];this.gear=1;this.oe=100;this.steer=0;this.sh=0;this.u=this.ur=this.uy=this.gm=this.dr=this.na=this.wc=this.dax=this.day=this.daz=0;this.fg=true;this.mr=false;this.stick=false;this.weak=null;this.drop=this.off=0;this.airT=0;this.ti=-1;this.launch=0;this.push=0;for(const w of this.wh){w.om=0;w.x=w.px=.06;w.hint=-1;/* what the tyres still remember of the last slide would turn the car on the spot */w.al=w.ka=w.slip=w.fx=w.fy=0}this.rot()}
 rot(){const[x,y,z,w]=this.q,R=this.R;R[0]=1-2*(y*y+z*z);R[1]=2*(x*y-z*w);R[2]=2*(x*z+y*w);R[3]=2*(x*y+z*w);R[4]=1-2*(x*x+z*z);R[5]=2*(y*z-x*w);R[6]=2*(x*z-y*w);R[7]=2*(y*z+x*w);R[8]=1-2*(x*x+y*y)}
 // nitro won by a stunt, a barrel, a close pass. Half of what it used to be, so nobody can hold the key all race
 gain(v){this.nitro=Math.min(1,this.nitro+v*.5)}
 get fwd(){return[this.R[2],this.R[5],this.R[8]]}
 get speed(){const v=this.v;return Math.hypot(v[0],v[1],v[2])}
 get vf(){const R=this.R,v=this.v;return v[0]*R[2]+v[1]*R[5]+v[2]*R[8]}
 torque(rpm){const t=this.s.tq;if(rpm<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(rpm<t[i][0])return lerp(t[i-1][1],t[i][1],(rpm-t[i-1][0])/(t[i][0]-t[i-1][0]));return 0}
 shift(d){const g=clamp(this.gear+d,-1,this.s.gears.length);if(g===0&&d>0){this.gear=1;this.sh=this.s.shift;return}if(g===0&&d<0)return;if(this.auto){if(g!==this.gear){this.gear=g;this.sh=this.s.shift}}else this.setGear(g)}
 // straight into a gear, as with a real stick. No: a low gear at high speed, and reverse before the car stands
 setGear(g){if(g===this.gear){this.mr=g<0;return true}if(g<0){if(this.speed>3)return false}else if(!(g<=this.s.gears.length)||this.vf/this.s.R*this.s.gears[g-1]*this.s.fd*9.549>this.s.red*1.06)return false;this.gear=g;this.mr=g<0;this.sh=this.s.shift;return true}
 step(dt,inp,world){
  const S=this.s,B=S.feel||EVEN,R=this.R,p=this.p,v=this.v,w=this.w;this.time+=dt;this.rot();const D3=!!world.d3;
  const rx=R[0],ry=R[3],rz=R[6],ux=R[1],uy=R[4],uz=R[7],fx=R[2],fy=R[5],fz=R[8]; // +X is the car's left
  const vf=this.vf,vl=v[0]*rx+v[1]*ry+v[2]*rz,sp=Math.hypot(vf,vl);
  this.beta=sp>2?Math.atan2(vl,Math.abs(vf)):0;
  // yaw is measured about the car's own up axis on a stunt track, about the vertical on a normal road
  const ax=D3?ux:0,ay=D3?uy:1,az=D3?uz:0,wy_=w[0]*ax+w[1]*ay+w[2]*az;
  // Drift state: only the drift key (handbrake) starts it, and it lasts while that key is held. Steering and gas alone never slide the car.
  const an=-this.beta,go=sp>5&&vf>0&&(!this.air||this.dr&&inp.hb&&this.airT<.6)&&!this.drop;const lean=inp.steer*Math.sign(an||1);
  // While sliding, ds is the side and da the angle the car is settling at. Letting go of the drift key brings the car straight.
  this.ht=inp.hb&&this.dr?this.ht+dt:0;
  // Realistic drifting (this.real): the handbrake locks the back wheels and nothing holds the car at an angle. Gas keeps the slide going, steering against it catches it,
  // letting go of the gas gives the tyres their grip back. It is over when the car points where it goes again.
  const real=!!this.real;
  if(!go){this.dr=0}
  else if(real){if(!this.dr){if(inp.hb&&sp>6){this.dr=1;this.ds=Math.sign(Math.abs(an)>.12?an:inp.steer)||1;this.da=Math.abs(an);this.rl=0}}else{if(Math.abs(an)>.06)this.ds=Math.sign(an);this.da=Math.abs(an);this.rl=inp.hb||Math.abs(an)>.1?0:this.rl+dt;if(this.rl>.18)this.dr=0}}
  else if(!this.dr){/* the key alone is enough in a bend: the slide then starts the way the road turns */const bend=D3?world.K[Math.max(0,this.ti|0)]*Math.sign(world.L[Math.max(0,this.ti|0)*3]*rx+world.L[Math.max(0,this.ti|0)*3+1]*ry+world.L[Math.max(0,this.ti|0)*3+2]*rz):0,si=Math.abs(inp.steer)>.08?inp.steer:Math.abs(bend)>.004&&inp.throttle>.3?bend:0;if(inp.hb&&si){this.dr=1;this.ds=Math.sign(Math.abs(an)>.12?an:si)||1;this.da=Math.abs(an);this.ns=0;this.nt=0;this.ft=0;this.rl=0}}
  else{const s=inp.steer*this.ds,full=(S.super?.66:.68)*B.slide*clamp(1.12-sp/210,.74,1);
   this.ns=s>.06?Math.max(0,this.ns-dt*4):this.ns+dt;this.nt=inp.throttle>.3||inp.hb?Math.max(0,this.nt-dt*4):this.nt+dt;
   this.rl=inp.hb?0:this.rl+dt;this.co=s<-.6?this.co+dt:0; // how long the opposite way has been held: a tap corrects, a hold swings the car over
   const keep=inp.hb?.6:.6*clamp(1.45-this.ns,0,1);let t=s>=0?full*(keep+(1-keep)*s):full*(keep+s*1.5);t*=clamp(1.5-this.nt*1.6,0,1);if(this.rl>.22)t=0;
   this.da+=(t-this.da)*(1-Math.exp(-dt*(this.rl>.22?6:t>this.da?(this.ft>0?11:7):s<-.2?(this.co>.2?14:5.5):this.nt>.5?6:2.8)));
   if(this.da<0){this.ds*=-1;this.da=-this.da;this.ns=0;this.ft=this.co>.2?.55:0;this.co=0}this.ft=Math.max(0,this.ft-dt);
   if(!inp.hb&&(Math.abs(an)<.1&&this.da<.12||this.rl>1.2))this.dr=0}
  // with the gas down the handbrake only starts the slide, then the engine carries it
  const hbk=!inp.hb?0:real?(sp<7&&inp.throttle>.3?.12:1):inp.throttle>.3?(this.dr?clamp(1.35-this.ht*2.6,0,1):sp<7?.12:1):1;
  if(sp>3){const c=((v[2]*this.dax-v[0]*this.daz)*ay+(v[1]*this.daz-v[2]*this.day)*ax+(v[0]*this.day-v[1]*this.dax)*az)/(sp*sp);this.wc+=(clamp(c,-2.5,2.5)-this.wc)*Math.min(1,dt*14)}else this.wc=0;
  // nitro: a tank that sliding refills quickly and time refills slowly
  /* a start boost is nitro for free: it pushes by itself and leaves the tank alone */const lb=this.launch>0;if(lb)this.launch-=dt;/* an empty tank stays shut until the button is let go and a little is back, so holding it down is not endless nitro. Rubbing a barrier shuts it too */if(this.nitro<=0)this.nx=1;else if(!inp.nitro&&this.nitro>.2)this.nx=0;const nb=lb||inp.nitro&&!this.nx&&!(this.rubT>.22)&&this.nitro>0&&inp.throttle>.2&&this.gear>0;this.na=damp(this.na,nb?1:0,nb?9:6,dt);if(nb){this.nk=Math.max(0,(this.nk??1)-dt/.32);this.nr=0}else{this.nr=(this.nr||0)+dt;if(this.nr>2.6)this.nk=1/* tapping the key does not bring the first kick back */}if(lb);else if(nb)this.nitro=Math.max(0,this.nitro-dt/(3.4*(S.tank||1)));else this.nitro=Math.min(1,this.nitro+dt*(/* waiting gives next to nothing, and nothing right after a burn: turbo is earned by driving well */(this.nr>1.5?.02:0)*(S.gs||1)+(this.dr&&Math.abs(an)>.2?.21*(S.gd||1)*Math.min(1,sp/22):0)+(S.ga&&this.air&&!this.stick&&sp>8?S.ga:0)+(S.gb&&inp.brake>.5&&vf>12&&!this.air?S.gb:0)));
  // steering: limited by speed, with castor that turns the wheels towards the direction of travel
  const lim=this.as.steer?Math.min(this.dr?S.steer:.38+.14*clamp((sp-9)/7,0,1),Math.atan((S.wb[0]+S.wb[1])*13/Math.max(sp*sp,9))+.2):lerp(S.steer,.13,clamp((sp-4)/46,0,1)**.62);
  const ab=Math.abs(this.beta),into=inp.steer*this.beta<0;let tgt=inp.steer*lim*(this.as.steer&&into&&vf>3?1-clamp((ab-.42)/.3,0,1)*1.5:1);if(this.as.steer&&vf>3)tgt+=clamp(this.beta*(real&&this.dr?.8:.92)-wy_*(real&&this.dr?.12:.10),-.78,.78)*clamp((sp-3)/6,0,1); // self-aligning
  tgt=clamp(tgt,-S.steer,S.steer);
  const G0=D3?FALL:9.81,AG=B.g*9.81,_=this.demand(dt,inp,world,sp,vf,D3,AG,B),gm=this.gm,phf=vf>1?Math.atan2(vl+wy_*S.wb[0],vf):0,phr=vf>1?Math.atan2(vl-wy_*S.wb[1],vf):0,ap2=.055+.3/Math.max(sp,5),sl=Math.atan(SLIP(this.u)*Math.tan(ap2)),sr=Math.atan(SLIP(this.ur)*Math.tan(ap2)),rs=gm*clamp(phr+sr,-.13,.13);
  const old=damp(this.steer,tgt,(inp.analog?26:Math.abs(this.beta)>.2?20:22)*(this.dr?1:clamp(1.45-sp/110,.6,1)),dt);this.steer=lerp(old,clamp(phf+sl,-S.steer,S.steer),gm);
  // gearbox
  let th=inp.throttle,br=inp.brake;let rev=this.gear===-1;
  /* put down on the road while rolling: with manual gears the right one is already in */if(this.fg){this.fg=false;if(!this.auto&&vf>6){let g=1;while(g<S.gears.length&&vf/S.R*S.gears[g-1]*S.fd*9.549>S.red*.8)g++;this.gear=g}}
  /* the brake drives backwards once the car stands, with manual gears too *//* reverse chosen with the stick: the gas drives backwards until another gear is in */if(this.mr&&!rev)this.mr=false;if(!(this.mr&&!this.auto)){if(vf<1&&br>.1&&th<.05&&!inp.hb){if(!rev&&sp<1.2)this.gear=-1}else if(rev&&th>.1&&vf>-1.5)this.gear=1;if(this.gear===-1){const t=th;th=br;br=t}rev=this.gear===-1}
  const ratio=rev?-3.4*S.fd:S.gears[this.gear-1]*S.fd;const dr=S.drive==='FWD'?[0,1]:S.drive==='RWD'?[2,3]:[0,1,2,3];
  let om=0;for(const i of dr)om+=this.wh[i].om;om/=dr.length;const ot=om*ratio;
  if(this.sh>0)this.sh-=dt;else if(this.auto&&!rev&&!inp.clutch){const rpmW=Math.abs(vf/S.R*ratio)*9.549;if(this.oe*9.549>S.red-250&&this.gear<S.gears.length&&rpmW>S.red*.84)this.shift(1);else if(this.gear>1){const lo=Math.abs(vf/S.R*S.gears[this.gear-2]*S.fd)*9.549;if(lo<(th>.6?S.red*.62:S.red*.4))this.shift(-1)}}
  // engine and clutch
  let eng=1-clamp((9.549*this.oe-S.red)/120,0,1);let Te=this.torque(this.oe*9.549)*th*eng*(1+.4*this.na)-(14+this.oe*.045)*(1-th);if(this.oe*9.549<S.idle)Te+=(S.idle-this.oe*9.549)*.6;
  this.idle=inp.throttle<.05&&!(inp.brake>.05)&&!inp.nitro&&!this.air&&!this.stick&&!this.drop&&!(this.launch>0);const eg=(inp.clutch||this.sh>0||this.idle&&sp<4)?0:clamp((this.oe*9.549-600)/1100,0,1);const cap=Math.max(...S.tq.map(a=>a[1]))*2.3*eg;let Tc=clamp((this.oe-ot)*70/(1+70*dt*(1/S.ie+ratio*ratio/(1.7*dr.length))),-cap,cap);
  // traction: full launch control on the supercars, looser while drifting so the wheels can spin
  let ks=0;/* four driven wheels: each axle looks after its own wheel spin, so a light front does not take the power from the back */for(const i of dr)ks=Math.max(ks,this.wh[i].ka*(S.rear&&i<2&&this.as.drift&&!this.dr?0:1));let hf=0;
  /* at walking pace on a steep bank the tyres simply hold the car (see bk below), and wheel spin is judged over a few steps, so the power does not switch on and off and leave it standing */
  const bi=D3?Math.max(0,this.ti|0)*3:0,bl=D3&&!this.air&&!this.stick&&!this.dr&&world.N[bi+1]>.2?world.L[bi+1]:0,bk=bl?clamp((Math.abs(bl)-.24)/.1,0,1)*clamp((12-sp)/4,0,1):0;this.kf=(this.kf||0)+(ks-(this.kf||0))*Math.min(1,dt*25);if(bk>0)ks=lerp(ks,this.kf,bk);
  if(Tc>0){const lim=this.as.tc&&!this.dr?.11:this.as.drift?(this.dr?(real?.45:.34):.12):9;if(ks>lim)Tc*=clamp(1-(ks-lim)*9,.12,1);if(this.dr&&!real&&S.super&&!inp.nitro)Tc*=1-(S.rear?.62:.45)*clamp((sp-22)/14,0,1)*clamp(Math.abs(an)/.35,0,1)}
  // outside a drift the driven wheels never get more torque than the tyres can hold, so the car launches straight instead of spinning up
  if(this.as.drift&&!this.dr&&Tc>0&&ratio){let hold=0;for(const i of dr){const W=this.wh[i],e=W.f?0:1;hold+=Math.max(W.fz,S.m*1.6)*S.mu[e]*S.R}if(S.rear){let r=0;for(const i of[2,3])r+=Math.max(this.wh[i].fz,S.m*1.6)*S.mu[1]*S.R;for(const i of[0,1])hf+=Math.max(this.wh[i].fz,S.m*.3)*S.mu[0]*S.R;hf*=.98*clamp(1-(Math.max(this.wh[0].ka,this.wh[1].ka)-.1)*8,.02,1);hold=Math.min(hf+r,r/S.rear)}Tc=Math.min(Tc,hold*1.02/(Math.abs(ratio)*.92)*clamp(1-(ks-.1)*8,.1,1))}
  this.dbg=[Te,Tc];this.oe=Math.max(40,this.oe+(Te-Tc)/S.ie*dt);this.rpm=this.oe*9.549;this.thr=th;
  const Td=Tc*ratio/dr.length*.92,TD=[Td,Td];if(S.rear){TD[0]=Td*2*(1-S.rear);/* the front lifts at a hard start: what it cannot hold goes to the back */if(hf&&TD[0]*2>hf)TD[0]=hf/2;TD[1]=Td*2-TD[0]}
  // forces
  // one pull for the whole flight, set when the wheels leave the road: the same arc for a slow and a fast car
  if(!this.air||this.stick)this.pull=FALL*clamp((sp/54)**2,1,1.65);
  let Fx=0,Fy=-(D3?this.air&&!this.stick?this.pull:FALL:this.air?FALL:9.81)*S.m,Fz=0,Tx=0,Ty=0,Tz=0;const sf=this.surf;let load=0;if(bk>0){const g=FALL*S.m*bl*bk;Fx+=world.L[bi]*g;Fy+=bl*g;Fz+=world.L[bi+2]*g}
  const q=.5*1.2*sp*sp;const dg=q*S.cd*2.0;if(sp>.1){Fx-=dg*v[0]/sp;Fy-=dg*v[1]/sp;Fz-=dg*v[2]/sp}
  if(this.dr&&!real&&!S.super&&inp.throttle>.3&&sp>4){const t=S.m*1.7/sp;Fx+=v[0]*t;Fy+=v[1]*t;Fz+=v[2]*t}
  if(this.na>.01&&vf>0){const t=S.m*(8.5*(S.np||1)+(this.launch>0?this.push:0))*this.na*(1+1.1*(this.nk||0))*clamp((112-vf)/30,0,1);Fx+=fx*t;Fy+=fy*t;Fz+=fz*t}
  const st=this.steer;let maxS=0;this.air=true;/* it leans less when the road drops away and the wheels carry little */const lsh=Math.min(B.lean,.6*(this.load||0)*S.track[0]/(S.m*AG*S.cg));for(const W of this.wh)W.fz0=W.on?W.fz:0;
  for(let i=0;i<4;i++){const W=this.wh[i],a=W.f?S.wb[0]:-S.wb[1],b=(W.l?1:-1)*S.track[W.f?0:1],e=W.f?0:1;
   // hub rest position in world
   const hy=-S.cg+S.R+ .0;const wx=rx*b+ux*hy+fx*a,wy=ry*b+uy*hy+fy*a,wz=rz*b+uz*hy+fz*a;const X=p[0]+wx,Z=p[2]+wz;
   if(D3)world.ground(X,p[1]+wy,Z,W,sf);else world.ground(X,Z,W,sf);W.g=sf.y;W.surf=sf.k;
   const x0=(D3?S.R-sf.h:(sf.y+S.R-(p[1]+wy))*clamp(sf.ny*uy+sf.nx*ux+sf.nz*uz,.3,1))+S.m*9.81*.25/S.kS[e],ex=(G0-9.81)*S.m*.25/S.kS[e];W.x=clamp(x0,-.02,S.travel+.08);W.dp=x0-S.travel-.03;W.sx=sf.nx;W.sy=sf.ny;W.sz=sf.nz;
   if(x0+ex<=0||D3&&(sf.h<-.7||sf.nx*ux+sf.ny*uy+sf.nz*uz<.35)){W.on=false;W.fz=0;W.slip=0;W.px=0;W.om+=(dr.includes(i)?TD[e]/1.6*dt:0);if(inp.hb&&!W.f)W.om*=.8;if(br>0)W.om*=1-br*.1;W.om*=.9995;continue}W.on=true;this.air=false;
   const o=this.wh[i^1];let N=S.kS[e]*(x0+ex)+S.cS[e]*clamp((x0-W.px)/dt,-4,4)*(x0>W.px?.8:1.15)+S.arb[e]*(x0-Math.max(0,o.x));W.px=x0;const tv=D3?Math.max(S.travel*.62,S.m*9.81*.25/S.kS[e]+.035):S.travel;if(x0>tv)N+=(x0-tv)*(D3?650000:180000)*(D3&&x0<W.lx?.12:1);W.lx=x0;if(D3&&x0<W.x1)N*=1-.45*clamp((W.x1-x0)/dt/.6,0,1);W.x1=x0;N=clamp(N,0,D3?70000:26000);
   /* air presses the car onto its tyres: more grip, but the springs do not stretch or sink */const dn_=q*S.cl[e]*.9;N+=dn_;W.fz=N;load+=N;
   // contact patch velocity
   const cx=D3?wx-sf.nx*S.R:wx,cz=D3?wz-sf.nz*S.R:wz,cy=D3?wy-sf.ny*S.R:wy-S.R,vx=v[0]+w[1]*cz-w[2]*cy,vy=v[1]+w[2]*cx-w[0]*cz,vz=v[2]+w[0]*cy-w[1]*cx;
   const dl=W.f?st:rs,cs=Math.cos(dl),sn=Math.sin(dl);let hx=fx*cs+rx*sn,hyy=fy*cs+ry*sn,hz=fz*cs+rz*sn;let dn=hx*sf.nx+hyy*sf.ny+hz*sf.nz;hx-=sf.nx*dn;hyy-=sf.ny*dn;hz-=sf.nz*dn;let l=1/Math.hypot(hx,hyy,hz);hx*=l;hyy*=l;hz*=l;
   const sx=sf.ny*hz-sf.nz*hyy,sy=sf.nz*hx-sf.nx*hz,sz=sf.nx*hyy-sf.ny*hx; // left
   const vlo=vx*hx+vy*hyy+vz*hz,vla=vx*sx+vy*sy+vz*sz,den=Math.max(Math.abs(vlo),3.2);
   // slip with relaxation length
   const at=Math.atan2(vla,den),rl=clamp((Math.abs(vlo)+1)*dt/.28,0,1);W.al+=(at-W.al)*rl;
   const F0=S.m*9.81*.25;const mu=S.mu[e]*sf.mu*(1-.075*clamp(N/F0-1,-1,2.2))*(world.grip||1)*(S.bg&&br>.3&&!this.dr&&!inp.hb?S.bg:1);
   /* without a drift every axle holds a fixed share of the sideways limit, split between its wheels by weight */const LC=AG*S.m*(W.f?S.wb[1]:S.wb[0])/(S.wb[0]+S.wb[1])*Math.min(1,N/Math.max(1,W.fz0+o.fz0))*Math.min(1,(this.load||0)/(S.m*G0*.8))*Math.min(1.04,sf.mu)*(world.grip||1);
   const kp=.095,ap=Math.tan(.128);
   const calc=o2=>{const k=(o2*S.R-vlo)/den,a1=k/kp,a2=Math.tan(W.al)/ap,r=Math.hypot(a1,a2)+1e-6,g=mu*N*grip(r);if(gm<.001)return[g*a1/r,-g*a2/r,k,r];const a3=Math.tan(W.al)/Math.tan(ap2),r3=Math.hypot(a1*.3,a3)+1e-6;return[lerp(g*a1/r,mu*N*grip(Math.abs(a1))*Math.sign(a1)*Math.sqrt(1-.35*Math.min(1,a3*a3)),gm),lerp(-g*a2/r,-LC*grip(r3)*a3/r3,gm),k,lerp(r,Math.max(Math.abs(a1),Math.abs(a3)*.8),gm)]};
   const Tw=TD[e];let T=dr.includes(i)?Tw:0;
   if(dr.includes(i)){const o3=this.wh[i^1];T-=clamp((W.om-o3.om)*S.lsd*.12*(1-.9*bk),-S.lsd*.5-Math.abs(Tw)*.35,S.lsd*.5+Math.abs(Tw)*.35)}
   const c0=calc(W.om),c1=calc(W.om+.4);const dF=Math.max(0,(c1[0]-c0[0])/.4);const Iw=(dr.includes(i)?1.7:1.15);
   let no=W.om+dt*(T-c0[0]*S.R)/(Iw+dt*dF*S.R);
   let bt=br*S.brake[e];if(this.as.abs&&br>0&&c0[2]<-.11&&sp>4)bt*=.25;if(!W.f&&inp.hb)bt+=S.hb*hbk;
   if(bt>0){const dw=bt*dt/(Iw+dt*dF*S.R);no=Math.abs(no)<dw?0:no-Math.sign(no)*dw}
   no-=no*sf.rr*dt*2;W.om=no;W.rot+=no*dt;
   const c=calc(no);let flo=c[0],fla=c[1];W.ka=c[2];W.fx=flo;W.fy=fla;W.slip=Math.max(0,c[3]-.9)*clamp(sp/4+Math.abs(no*S.R)/8,0,1);if(W.slip>maxS)maxS=W.slip;
   flo-=vlo*sf.rr*N*.02;
   // forces act along ground axes
   const Nb=N-dn_,gx=hx*flo+sx*fla+sf.nx*Nb,gy=hyy*flo+sy*fla+sf.ny*Nb,gz=hz*flo+sz*fla+sf.nz*Nb;
   Fx+=gx;Fy+=gy;Fz+=gz;W.c[0]=p[0]+cx;W.c[1]=D3?p[1]+cy:sf.y;W.c[2]=p[2]+cz;
   Tx+=cy*gz-cz*gy;Ty+=cz*gx-cx*gz;Tz+=cx*gy-cy*gx;
   /* the suspension carries part of the sideways force straight into the body, so it leans but never tips */{const h=S.cg*(1-lsh)*gm*fla,ex=sx*h,ey=sy*h,ez=sz*h;Tx+=uy*ez-uz*ey;Ty+=uz*ex-ux*ez;Tz+=ux*ey-uy*ex}
  }
  this.slip=maxS;this.load=load;
  if(this.as.stab&&!this.air){Ty-=w[1]*S.I[1]*1.1+this.beta*-S.I[1]*2.2*clamp(sp/10,0,1)}
  // Drift assist: a limited yaw push towards the angle the driver is asking for. Tyres still do the cornering.
  if(this.dr&&real&&!this.air&&sp>4){/* only a brake on spinning round: the more the car is sideways, the slower it may turn further */const m=1.9-1.5*clamp((Math.abs(an)-.35)/.55,0,1),y=(wy_-this.wc)*this.ds;if(y>m){const q=-(y-m)*this.ds*S.I[1]*9;Tx+=ax*q;Ty+=ay*q;Tz+=az*q}
   /* nobody steers and the handbrake is off: the car comes straight by itself, in about a second */if(!inp.hb&&Math.abs(inp.steer)<.12){const q=clamp((this.wc-this.ds*1.5*Math.min(.6,Math.abs(an))-wy_)*8,-9,9)*S.I[1];Tx+=ax*q;Ty+=ay*q;Tz+=az*q}}
  if(this.as.drift&&!(this.dr&&real)&&!this.air&&sp>5&&vf>0){let at=null,k=1;if(this.dr){at=this.ds*this.da*(1-.55*(this.edge||0))}else if(Math.abs(an)>.07){at=Math.sign(an)*.05;k=1.3}
   if(at!==null){const wide=this.dr&&(at-an)*this.ds<0,m=wide?5:2.3,want=this.wc+clamp((at-an)*(wide?7:4.6),-m-this.ft*2.4,m+this.ft*2.4);const q=clamp((want-wy_)*(wide?14:9),wide?-26:-11,wide?26:11)*S.I[1]*k*clamp((sp-3)/4,0,1);Tx+=ax*q;Ty+=ay*q;Tz+=az*q}}
  // The nose turns first and the car goes where it points: a yaw push only, all sideways force comes from the tyres.
  if(gm>.001&&!this.air&&!this.stick&&vf>0){const lf=Math.min(1,load/(S.m*G0*.8)),b0=-B.lead*this.uy*clamp(sp/20,0,1),want=this.u*AG*lf/Math.max(sp,6)+(this.beta-b0)*15,q=clamp((want-wy_)*32,-60,60)*S.I[1]*gm*lf;Tx+=ax*q;Ty+=ay*q;Tz+=az*q}
  // in a slide the engine and the wheel still push the car round a little
  if(this.dr&&!real&&!this.air&&sp>4&&vf>0&&this.as.steer){const k=clamp((sp-3)/6,0,1)*clamp((.95-Math.abs(an))/.25,0,1)*Math.min(1,load/(S.m*6)),want=inp.steer*S.m*k*(inp.steer*this.ds>0?8.2:4.4)*(1-(this.edge||0));const lx=ay*v[2]-az*v[1],ly=az*v[0]-ax*v[2],lz=ax*v[1]-ay*v[0],l=want/(Math.hypot(lx,ly,lz)||1);Fx+=lx*l;Fy+=ly*l;Fz+=lz*l}
  if(!D3&&uy<.8){let l=Math.hypot(uz,ux),gx=-uz,gz=ux;if(l<.05){gx=fx;gz=fz;l=1}const k=S.I[1]*(14+34*(.8-uy))/l,D=S.I[1]*5;Tx+=gx*k-w[0]*D;Tz+=gz*k-w[2]*D}
  if(D3){const f=this.xf||(this.xf={F:[0,0,0],T:[0,0,0]});world.stunt(this,inp,dt,f);Fx+=f.F[0];Fy+=f.F[1];Fz+=f.F[2];Tx+=f.T[0];Ty+=f.T[1];Tz+=f.T[2]}
  // a slide scrubs a little speed, never the whole run, as long as the gas is down
  if(this.dr&&!real&&inp.throttle>.3&&!(inp.brake>.3)&&sp>4&&(!(this.wallT>.1)||this.stick)){const k=1/Math.hypot(v[0],v[1],v[2]),a=(Fx*v[0]+Fy*v[1]+Fz*v[2])*k/S.m+FALL*Math.max(0,v[1]*k),lo=sp<16?1.5:-.9-1.25*Math.abs(an);if(a<lo){const f=(lo-a)*S.m*k;Fx+=v[0]*f;Fy+=v[1]*f;Fz+=v[2]*f}}
  // integrate
  this.dax=Fx/S.m;this.day=Fy/S.m;this.daz=Fz/S.m;const im=dt/S.m;v[0]+=Fx*im;v[1]+=Fy*im;v[2]+=Fz*im;
  // torque to body frame (Ixx pitch about X(left), Iyy yaw, Izz roll about Z(fwd))
  const bx=Tx*rx+Ty*ry+Tz*rz,by=Tx*ux+Ty*uy+Tz*uz,bz=Tx*fx+Ty*fy+Tz*fz;const jx=bx/S.I[2]*dt,jy=by/S.I[1]*dt,jz=bz/S.I[0]*dt;
  w[0]+=rx*jx+ux*jy+fx*jz;w[1]+=ry*jx+uy*jy+fy*jz;w[2]+=rz*jx+uz*jy+fz*jz;w[0]*=1-.25*dt;w[1]*=1-.12*dt;w[2]*=1-.25*dt;
  /* nothing pressed: the last bit of rolling dies out and the car stands, on a slope too */if(this.idle&&sp<3){const k=Math.max(0,1-dt*(sp<.6?45:3+(3-sp)*4));v[0]*=k;v[1]*=k;v[2]*=k;w[1]*=k}
  p[0]+=v[0]*dt;p[1]+=v[1]*dt;p[2]+=v[2]*dt;
  const Q=this.q,h=dt*.5,x=Q[0],y=Q[1],z=Q[2],W=Q[3];Q[0]+=h*(w[0]*W+w[1]*z-w[2]*y);Q[1]+=h*(w[1]*W+w[2]*x-w[0]*z);Q[2]+=h*(w[2]*W+w[0]*y-w[1]*x);Q[3]+=h*(-w[0]*x-w[1]*y-w[2]*z);const n=1/Math.hypot(...Q);for(let i=0;i<4;i++)Q[i]*=n;
  this.rot();D3?world.walls(this,dt):this.walls(world,dt);this.slideOff(dt);this.rub(dt,world);this.free(world,dt,inp);if(D3)world.hold(this,dt,inp)}
 // What the driver asks of the tyres, as a share of the sideways limit. On a straight the key sets how fast the car crosses the road, and letting go
 // points it along the road again; in a bend the key sets the cornering force. It builds and fades over about a tenth of a second.
 demand(dt,inp,world,sp,vf,D3,AG,B){const on=this.as.steer&&!this.dr&&vf>0&&!this.air;const g1=on?smooth(4,9,sp):0;this.gm=(this.gm||0)+clamp(g1-(this.gm||0),-dt*14,dt*8);if(this.air){this.u=this.ur=this.uy=0;this.gm=0;return}if(!on){this.u=this.ur=this.uy=0;return}
  const v=this.v,s=inp.steer;let a=s*AG;if(this.stick)a=clamp(this.al||0,-AG,AG);else{let lx=0,ly=0,lz=0,kr=0;if(D3){const i=Math.max(0,this.ti|0)*3;lx=world.L[i];ly=world.L[i+1];lz=world.L[i+2];kr=world.K[i/3]}else if(world.track?.H){const i=Math.max(0,this.wh[0].hint|0),h=world.track.H[i];lx=Math.cos(h);lz=-Math.sin(h);kr=world.track.K[i]}
   const R=this.R,sd=lx*R[0]+ly*R[3]+lz*R[6]<0?-1:1,side=(v[0]*lx+v[1]*ly+v[2]*lz)*sd,st=clamp(1-Math.abs(kr)/.006,0,1)*clamp((sp-9)/8,0,1);kr*=sd;
   // side speed as it will be when the tyres have answered, so the car stops on the spot instead of swinging past
   const cap=Math.min(sp*.3,AG*.29),pr=side+this.u*AG*.045;const b=clamp((s*cap-pr)*13+kr*sp*sp,-AG,AG);a=lerp(a,b,st)}
  const want=clamp(a/AG,-1,1),m=dt/.075*B.quick*(want*this.u<0?1.6:Math.abs(want)<Math.abs(this.u)?1.35:1);this.u=(this.u||0)+clamp(want-(this.u||0),-m,m);this.ur=(this.ur||0)+(this.u-(this.ur||0))*Math.min(1,dt*45);this.uy=(this.uy||0)+(this.u-(this.uy||0))*Math.min(1,dt*34)}
 // nose against a barrier with the gas down: the car is turned until it slides along the wall instead of standing in it
 slideOff(dt){if(!this.wn||this.wallT<=0||this.thr<.2||this.gear<0||this.stick)return;const[nx,ny,nz,tx,ty,tz]=this.wn;const R=this.R,w=this.w,f=R[2]*nx+R[5]*ny+R[8]*nz,l=R[0]*nx+R[3]*ny+R[6]*nz;if(f>-.03)return;const d=f<-.85?Math.sign(R[0]*tx+R[3]*ty+R[6]*tz)||1:Math.sign(l)||1,yr=w[0]*R[1]+w[1]*R[4]+w[2]*R[7],want=d*Math.min(2.1,.4+2.4*-f),m=this.speed<9?1:Math.min(1,dt*30),a=(want-yr)*m;w[0]+=R[1]*a;w[1]+=R[4]*a;w[2]+=R[7]*a}
 // full gas and still standing (leaning on a barrier, or across a slope): after half a second the car is eased back along the road and off the wall
 free(world,dt,inp){const v=this.v,sp=Math.hypot(v[0],v[1],v[2]),D3=!!world.T,go=inp.throttle>.5&&!(inp.brake>.1)&&this.gear>0&&!this.stick&&sp<4&&this.load>0;this.slow=go&&(sp<1.6||this.slow>.5)?Math.min(1.5,(this.slow||0)+dt):0;if(this.slow<.5)return;
  const R=this.R,w=this.w,k=Math.min(1,(this.slow-.5)/.4);let T,U,L=null,off=0;
  if(D3){const i=Math.max(0,this.ti|0)*3;T=[world.T[i],world.T[i+1],world.T[i+2]];U=[world.N[i],world.N[i+1],world.N[i+2]];L=[world.L[i],world.L[i+1],world.L[i+2]];const g=R[2]*T[0]+R[5]*T[1]+R[8]*T[2]<-.25?-1:1;T=T.map(a=>a*g);const t=this.tq?.t||0;off=this.wallT>0?-Math.sign(t)*.5:0}
  else{T=[R[2],0,R[8]];U=[0,1,0];if(this.wallT>0&&this.wn){const f=T[0]*this.wn[0]+T[2]*this.wn[2];T=f<-.3?[this.wn[0],0,this.wn[2]]:T}}
  const a=9*k*dt;for(let j=0;j<3;j++)v[j]+=(T[j]+(L?L[j]*off:0))*a;
  // the nose comes round to the road, and a car leaning on the barrier is set back on its wheels
  const f=[R[2],R[5],R[8]],u=[R[1],R[4],R[7]],yw=(f[1]*T[2]-f[2]*T[1])*U[0]+(f[2]*T[0]-f[0]*T[2])*U[1]+(f[0]*T[1]-f[1]*T[0])*U[2],c=[u[1]*U[2]-u[2]*U[1],u[2]*U[0]-u[0]*U[2],u[0]*U[1]-u[1]*U[0]],m=Math.min(1,dt*10)*k,cur=w[0]*U[0]+w[1]*U[1]+w[2]*U[2],d=(1.6*yw-cur)*m;
  for(let j=0;j<3;j++)w[j]+=U[j]*d+c[j]*14*dt*k}
 // sliding along a barrier costs speed: a quick touch hardly anything, leaning on it a lot. So the wall never steers for free
 rub(dt,world){const on=this.wallT>.2&&!this.stick&&!this.air;this.rubT=on?Math.min(1.2,(this.rubT||0)+dt):Math.max(0,(this.rubT||0)-dt*1.6);if(!on||this.rubT<.12)return;const v=this.v,sp=Math.hypot(v[0],v[1],v[2]);if(sp<11)return;const a=RUB*(this.s.power/this.s.m>.6?1.4:1)*Math.min(1,(this.rubT-.12)/.5)*Math.min(1,(sp-11)/16)*soft(world,this.ti,sp),k=Math.max(0,1-a*dt/sp);v[0]*=k;v[1]*=k;v[2]*=k}
 walls(world,dt){const S=this.s,R=this.R,p=this.p,v=this.v,w=this.w;this.scrape=0;this.wallT=Math.max(0,(this.wallT||0)-dt);const[bf,bb,hw]=S.box;
  for(let i=0;i<4;i++){const a=i<2?bf:-bb,b=i%2?hw:-hw;const wx=R[0]*b+R[2]*a,wz=R[6]*b+R[8]*a;const h=world.wall?.(p[0]+wx,p[2]+wz,this.wh[i]);if(!h)continue;
   const[nx,nz,d]=h,k=Math.min(d*.6,.5);p[0]+=nx*k;p[2]+=nz*k;this.wallT=.25;if(i<2){const g=world.way||1;this.wn=[nx,0,nz,h[3]*g,0,h[4]*g]}const cvx=v[0]+w[1]*wz,cvz=v[2]-w[1]*wx,vn=cvx*nx+cvz*nz;if(vn>=0)continue;
   const rn=wz*nx-wx*nz,K=1/S.m+rn*rn/S.I[1];const j=-(1.2)*vn/K;const tx=-nz,tz=nx,vt=cvx*tx+cvz*tz,rt=wz*tx-wx*tz,Kt=1/S.m+rt*rt/S.I[1];const jt=clamp(-vt/Kt,-.18*j,.18*j);
   v[0]+=(nx*j+tx*jt)/S.m;v[2]+=(nz*j+tz*jt)/S.m;w[1]+=(rn*j+rt*jt)/S.I[1];this.scrape=Math.max(this.scrape,Math.abs(vt));if(-vn>this.hit)this.hit=-vn;this.hp=[p[0]+wx,p[1],p[2]+wz]}
 }
}
