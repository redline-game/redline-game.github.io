// The driving school: one long ride through Stunt World. The next lesson starts wherever the car is; nothing is put back to a start line.
// say: what to press on keys (k), a gamepad (g) and a phone (t); a lesson without t cannot be done on a phone. {up} becomes the player's own key, [Gas] a button.
// + means together, > means after that. The word before a key says what to do with it. goal: what it is for. air: only works in a jump
// go(g, dt, s): how far the lesson is done, 0 to 1. s is empty at the start of every lesson. trick: which tricks count. to: where the arrow leads
import {S} from './store.js';
const up=(s,k,on,dt,need)=>(s[k]=(s[k]||0)+(on?dt:0))/need,T=(id,n,trick,k,g,t,tip)=>({id,n,trick,air:true,to:'ramp',say:t?{k,g,t}:{k,g},tip});
export const COURSE=[
 {id:'b-go',n:'Gas',tank:0,goal:'Reach 80 km/h',say:{k:'Hold {up}',g:'Hold [RT]',t:'Hold [Gas]'},go:g=>g.car.speed/22.2},
 {id:'b-steer',n:'Steer',tank:0,goal:'Turn left, then right',say:{k:'Press {left} > Press {right}',g:'Push left [Left stick] > Push right [Left stick]',t:'Steer [Left] > Steer [Right]'},go:(g,dt,s)=>{const i=g.last?.steer||0,m=g.car.speed>6;return(Math.min(1,up(s,'l',m&&i>.4,dt,.6))+Math.min(1,up(s,'r',m&&i<-.4,dt,.6)))/2}},
 {id:'b-brake',n:'Brake',tank:0,goal:'Get fast, then stop',say:{k:'Hold {up} > Hold {down}',g:'Hold [RT] > Hold [LT]',t:'Hold [Gas] > Hold [Brake]'},go:(g,dt,s)=>{const v=g.car.speed;if(v>14)s.f=1;return s.f?v<2?1:.5+.5*Math.max(0,1-v/14):.5*v/14}},
 {id:'b-rev',n:'Reverse',tank:0,goal:'Drive backwards',say:{k:'Keep holding {down}',g:'Keep holding [LT]',t:'Keep holding [Brake]'},go:(g,dt,s)=>up(s,'b',g.car.vf<-1.5,dt,.7)},
 {id:'b-drift',n:'Drift',also:'drift',tank:0,goal:'Slide while you go fast',say:{k:'Hold {hb} + Steer {left}{right}',g:'Hold [A] + Steer [Left stick]',t:'Steer [Left][Right] + Hold [Brake]'},go:(g,dt,s)=>up(s,'d',g.score.active,dt,1.2)},
 {id:'b-fill',n:'Fill your nitro',goal:'Drift until your nitro is half full',say:{k:'Hold {hb} + Steer {left}{right}',g:'Hold [A] + Steer [Left stick]',t:'Steer [Left][Right] + Hold [Brake]'},go:g=>g.car.nitro/.5},
 {id:'b-turbo',n:'Use your nitro',tank:1,goal:'Go straight and let it burn',say:{k:'Hold {nitro}',g:'Hold [B]',t:'Hold [Nitro]'},go:(g,dt,s)=>up(s,'n',g.car.na>.5,dt,1.2)},
 {id:'b-reset',n:'Stuck?',to:'ramp',goal:'Get out of any mess',say:{k:'Press {reset}',g:'Press [Back]',t:'Tap [Reset]'},tip:'In school it also takes you to a ramp'},
 {id:'b-jump',n:'Jump',did:'jump',also:'jump',to:'ramp',goal:'Drive straight over the ramp',say:{k:'Hold {up}',g:'Hold [RT]',t:'Hold [Gas]'}},
 T('b-trick','Backflip',['back','back2'],'Hold {down} + Tap {hb}','Hold [LT] + Tap [A]','Tap [Brake]','Every trick refills some nitro'),
 T('t-roll','Barrel roll',['roll'],'Hold {left} + Tap {hb}','Steer [Left stick] + Tap [A]','Steer [Left] + Tap [Brake]'),
 T('t-spin','360 spin',['spin'],'Tap {hb}','Tap [A]','Let go of [Gas] > Tap [Gas]'),
 T('t-front','Frontflip',['front'],'Hold {nitro} + Tap {hb}','Hold [B] + Tap [A]','Hold [Nitro] + Tap [Brake]'),
 T('t-cork','Corkscrew',['cork'],'Hold {nitro}{left} + Tap {hb}','Hold [B] + Steer [Left stick] + Tap [A]','Hold [Nitro] + Steer [Left] + Tap [Brake]','Jump high and press early'),
 T('t-twist','Twisting backflip',['twist'],'Hold {down}{left} + Tap {hb}','Hold [LT] + Steer [Left stick] + Tap [A]','Steer [Left] + Let go of [Gas] > Tap [Gas]','Jump high and press early'),
 T('t-heli','Helicopter',['heli'],'Hold {down}{nitro} + Tap {hb}','Hold [LT][B] + Tap [A]','','Jump high and press early'),
 T('t-storm','Storm roll',['storm'],'Hold {down}{nitro}{left} + Tap {hb}','Hold [LT][B] + Steer [Left stick] + Tap [A]','','The hardest one. Jump high and press early'),
 {id:'t-two',air:true,n:'Two in one jump',two:true,to:'ramp',goal:'',say:{k:'Tap {hb} > Tap again {hb}',g:'Tap [A] > Tap again [A]',t:'Tap [Brake] > Tap again [Brake]'},tip:'Two different tricks pay more'},
 {id:'loop',n:'Loop',did:'loop',to:'loop',goal:'Do not let go until you are out',say:{k:'Hold {up}',g:'Hold [RT]',t:'Hold [Gas]'}},
 {id:'combo',n:'Combo x4',to:'ramp',goal:'No long breaks until you reach x4',say:{k:'Jump > Trick > Drift',g:'Jump > Trick > Drift',t:'Jump > Trick > Drift'},go:g=>g.cb.mult/4}];
// the first trick: from here on a new player can leave with everything that is needed for a race
export const FIRST=COURSE.findIndex(l=>l.trick),TRICKL=COURSE.slice(FIRST);
export const BPAY=100,PAYS=300;
export const learnt=()=>S.park&&typeof S.park==='object'&&S.park.school||{};
// how the flame that belongs to the school is earned; these names are older than the course
export const schooled=()=>['jump','trick','loop','drift','combo'].every(k=>learnt()[k]);
const phone=()=>document.body.classList.contains('touch');
export const lessonsHere=L=>phone()?L.filter(l=>l.say.t):L;
// where to go on: the first lesson that is not done yet, or the beginning when all are
export const nextLesson=(from=0)=>{const L=lessonsHere(COURSE),a=Math.max(0,L.indexOf(COURSE[from])),i=L.findIndex((l,i)=>i>=a&&!learnt()[l.id]);return i<0?a:i};
// somebody who has not done the school and never raced
export const fresh=()=>!S.tut&&!S.st.races;
