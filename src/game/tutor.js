// The driving school: one long ride through Stunt World. The next lesson starts wherever the car is; nothing is put back to a start line.
// say: what to press on keys (k), a gamepad (g) and a phone (t); a lesson without t cannot be done on a phone. {up} becomes the player's own key, [Gas] a button.
// go(g, dt, s): how far the lesson is done, 0 to 1. s is empty at the start of every lesson. trick: which tricks count. to: where the arrow leads
import {S} from './store.js';
const up=(s,k,on,dt,need)=>(s[k]=(s[k]||0)+(on?dt:0))/need,T=(id,n,trick,k,g,t,tip)=>({id,n,trick,to:'ramp',say:t?{k,g,t}:{k,g},tip});
export const COURSE=[
 {id:'b-go',n:'Gas',tank:0,say:{k:'Hold {up} until you reach 80 km/h',g:'Hold [RT] until you reach 80 km/h',t:'Hold [Gas] until you reach 80 km/h'},go:g=>g.car.speed/22.2},
 {id:'b-steer',n:'Steer',tank:0,say:{k:'Keep moving. Press {left}, then {right}',g:'Keep moving. Push [Left stick] left, then right',t:'Keep moving. Steer left, then right'},go:(g,dt,s)=>{const i=g.last?.steer||0,m=g.car.speed>6;return(Math.min(1,up(s,'l',m&&i>.4,dt,.6))+Math.min(1,up(s,'r',m&&i<-.4,dt,.6)))/2}},
 {id:'b-brake',n:'Brake',tank:0,say:{k:'Get fast, then hold {down} until you stop',g:'Get fast, then hold [LT] until you stop',t:'Get fast, then hold [Brake] until you stop'},go:(g,dt,s)=>{const v=g.car.speed;if(v>14)s.f=1;return s.f?v<2?1:.5+.5*Math.max(0,1-v/14):.5*v/14}},
 {id:'b-rev',n:'Reverse',tank:0,say:{k:'Keep holding {down} to drive backwards',g:'Keep holding [LT] to drive backwards',t:'Keep holding [Brake] to drive backwards'},go:(g,dt,s)=>up(s,'b',g.car.vf<-1.5,dt,.7)},
 {id:'b-drift',n:'Drift',also:'drift',tank:0,say:{k:'Get fast, then hold {hb} and steer with {left} or {right}',g:'Get fast, then hold [A] and steer',t:'Get fast, steer and hold [Brake]'},go:(g,dt,s)=>up(s,'d',g.score.active,dt,1.2)},
 {id:'b-fill',n:'Fill your nitro',say:{k:'Drifting fills the blue bar. Drift with {hb} until it is half full',g:'Drifting fills the blue bar. Drift with [A] until it is half full',t:'Drifting fills the ring round Nitro. Drift until it is half full'},go:g=>g.car.nitro/.5},
 {id:'b-turbo',n:'Use your nitro',tank:1,say:{k:'Point the car straight and hold {nitro}',g:'Point the car straight and hold [B]',t:'Point the car straight and hold [Nitro]'},go:(g,dt,s)=>up(s,'n',g.car.na>.5,dt,1.2)},
 {id:'b-reset',n:'Stuck?',to:'ramp',say:{k:'Press {reset}. It gets you out of any mess',g:'Press [Back]. It gets you out of any mess',t:'Tap the round arrow at the top. It gets you out of any mess'},tip:'Here in school it also puts you in front of a ramp.'},
 {id:'b-jump',n:'Jump',did:'jump',also:'jump',to:'ramp',say:{k:'Follow the arrow. Hold {up} and drive straight over the ramp',g:'Follow the arrow. Hold [RT] and drive straight over the ramp',t:'Follow the arrow. Hold [Gas] and drive straight over the ramp'}},
 T('b-trick','Backflip',['back','back2'],'In the air, hold {down} and tap {hb}','In the air, hold [LT] and tap [A]','In the air, tap [Brake]','Every trick refills some nitro.'),
 T('t-roll','Barrel roll',['roll'],'In the air, hold {left} or {right} and tap {hb}','In the air, hold [Left stick] to a side and tap [A]','In the air, steer and tap [Brake]'),
 T('t-spin','360 spin',['spin'],'In the air, tap {hb} and nothing else','In the air, tap [A] and nothing else','In the air, let go of [Gas] and tap it again'),
 T('t-front','Frontflip',['front'],'In the air, hold {nitro} and tap {hb}','In the air, hold [B] and tap [A]','In the air, hold [Nitro] and tap [Brake]'),
 T('t-cork','Corkscrew',['cork'],'In the air, hold {nitro} and {left}, then tap {hb}','In the air, hold [B], steer and tap [A]','In the air, hold [Nitro], steer and tap [Brake]','Needs a high jump. Press right after take-off.'),
 T('t-twist','Twisting backflip',['twist'],'In the air, hold {down} and {left}, then tap {hb}','In the air, hold [LT], steer and tap [A]','In the air, steer, let go of [Gas] and tap it again','Needs a high jump. Press right after take-off.'),
 T('t-heli','Helicopter',['heli'],'In the air, hold {down} and {nitro}, then tap {hb}','In the air, hold [LT] and [B], then tap [A]','','Needs a high jump. Press right after take-off.'),
 T('t-storm','Storm roll',['storm'],'In the air, hold {down}, {nitro} and {left}, then tap {hb}','In the air, hold [LT] and [B], steer and tap [A]','','The hardest one. Press right after take-off.'),
 {id:'t-two',n:'Two in one jump',two:true,to:'ramp',say:{k:'Start a trick with {hb}, then tap {hb} again while the car turns',g:'Start a trick with [A], then tap [A] again while the car turns',t:'Start a trick with [Brake], then tap [Brake] again while the car turns'},tip:'Two different tricks make a named combo that pays more.'},
 {id:'loop',n:'Loop',did:'loop',to:'loop',say:{k:'Follow the arrow. Hold {up} all the way round the loop',g:'Follow the arrow. Hold [RT] all the way round the loop',t:'Follow the arrow. Hold [Gas] all the way round the loop'}},
 {id:'combo',n:'Combo x4',to:'ramp',say:{k:'Keep doing jumps, tricks and drifts without a long break until you reach x4',g:'Keep doing jumps, tricks and drifts without a long break until you reach x4',t:'Keep doing jumps, tricks and drifts without a long break until you reach x4'},go:g=>g.cb.mult/4}];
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
