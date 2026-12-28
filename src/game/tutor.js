// The driving school: the first minutes of a new player. One thing at a time on the open ground of Stunt World, where nothing can go wrong.
// at: where the lesson starts [x, z, degrees]. tank: how full the turbo is then. go(g, dt, s): how far the lesson is done, 0 to 1. s is empty at the start of every lesson
import {S} from './store.js';
const OPEN=[-60,-150,90],RAMP=[0,-184,0],up=(s,k,on,dt,need)=>(s[k]=(s[k]||0)+(on?dt:0))/need;
export const BASICS=[
 {id:'b-go',n:'Gas',at:OPEN,tank:0,say:{k:'Hold {up} until you reach 80 km/h',g:'Hold <kbd>RT</kbd> until you reach 80 km/h',t:'Hold Gas until you reach 80 km/h'},go:g=>g.car.speed/22.2},
 {id:'b-steer',n:'Steer',at:OPEN,tank:0,say:{k:'Keep moving. Steer with {left}, then with {right}',g:'Keep moving. Steer left, then right',t:'Keep moving. Steer left, then right'},go:(g,dt,s)=>{const i=g.last?.steer||0,m=g.car.speed>6;return(Math.min(1,up(s,'l',m&&i>.4,dt,.6))+Math.min(1,up(s,'r',m&&i<-.4,dt,.6)))/2}},
 {id:'b-brake',n:'Brake',at:OPEN,tank:0,say:{k:'Get fast, then hold {down} until you stop',g:'Get fast, then hold <kbd>LT</kbd> until you stop',t:'Get fast, then hold Brake until you stop'},go:(g,dt,s)=>{const v=g.car.speed;if(v>14)s.f=1;return s.f?v<2?1:.5+.5*Math.max(0,1-v/14):.5*v/14}},
 {id:'b-drift',n:'Drift',at:OPEN,tank:0,say:{k:'Get fast, then hold {hb} and steer. Keep sliding',g:'Get fast, then hold <kbd>A</kbd> and steer. Keep sliding',t:'Get fast, then steer and hold Brake. Keep sliding'},go:(g,dt,s)=>up(s,'d',g.score.active,dt,1.2)},
 {id:'b-fill',n:'Fill your nitro',at:OPEN,tank:0,say:{k:'Drifting fills the blue nitro bar. Drift until it is half full',g:'Drifting fills the blue nitro bar. Drift until it is half full',t:'Drifting fills the ring round Nitro. Drift until it is half full'},go:g=>g.car.nitro/.5},
 {id:'b-turbo',n:'Use your nitro',at:OPEN,tank:1,say:{k:'Point the car straight and hold {nitro}',g:'Point the car straight and hold <kbd>B</kbd>',t:'Point the car straight and hold Nitro'},go:(g,dt,s)=>up(s,'n',g.car.na>.5,dt,1.2)},
 {id:'b-jump',did:'jump',n:'Jump',at:RAMP,tank:1,say:{k:'Hold {up} and drive straight over the ramp',g:'Hold <kbd>RT</kbd> and drive straight over the ramp',t:'Hold Gas and drive straight over the ramp'}},
 {id:'b-trick',did:'trick',n:'Flip',at:RAMP,tank:1,say:{k:'Jump again. In the air, hold {down} and tap {hb}',g:'Jump again. In the air, hold <kbd>LT</kbd> and tap <kbd>A</kbd>',t:'Jump again. In the air, tap Brake'}}];
export const BPAY=100;
// shown on the start page until it is done, skipped, or somebody has raced already
export const fresh=()=>!S.tut&&!S.st.races;
