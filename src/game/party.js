// Party modes: goofy rules on the normal roads and arenas. bomb and swap are races (game.js), sumo and trail are car fights (sim/brawl.js), the others with an arena have rules of their own (sim/modes.js).
import {CARS} from '../sim/car.js';
export const PARTY={
 bull:{n:'Target Jump',art:'c_sky',i:'jump',s:'Jump off a ramp, land on the target',tip:'Eight shots. Fly off the ramp and land in the middle. Hoops and flips on the way pay extra, and it gets tighter.',park:true},
 bomb:{n:'Bomb Rush',art:'c_caldera',i:'fire',s:'Slow down and you blow up',tip:'There is a bomb in your car. Stay above the speed limit or the fuse burns down. The limit keeps rising.',road:true},
 swap:{n:'Shapeshift',art:'c_twins',i:'spin',s:'Your car keeps changing',tip:'Every few seconds your car turns into a different one. Get used to it fast, and win anyway.',road:true},
 sumo:{n:'Sumo',art:'a_ice',i:'crash',s:'Push everyone off the ice',tip:'Nobody takes damage. Shove the others off the edge while the ice breaks away.',arena:'ice'},
 chase:{n:'Police Chase',art:'a_lot',i:'shield',s:'Outrun the police',tip:'More police come all the time. Keep moving: if they box you in or wreck you, you are busted.',go:'Get away from them',arena:'lot',lives:1,goal:[45,80,130]},
 rush:{n:'Traffic Rush',art:'a_road',i:'speed',s:'Full speed through traffic',tip:'One crash and it is over. Close passes score, more of them in a row score more.',go:'Pass close, do not crash',arena:'road',lives:1,goal:[1500,3000,6000]},
 falls:{n:'Floor Falls',art:'a_floors',i:'drop',s:'The floor drops behind you',tip:'Every tile holds three times, then it falls. Keep moving and be the last one up.',go:'Keep moving',arena:'floors',lives:1},
 paint:{n:'Color Clash',art:'a_hall',i:'spin',s:'Paint the most floor',tip:'Your car paints where it drives. Your power paints a big circle. The most floor after 75 seconds wins.',go:'Paint the floor',arena:'hall',lives:1},
 flag:{n:'Capture the Flag',art:'a_yard',i:'flag',s:'Two teams, two flags',tip:'Take their flag and bring it to your base. Hit the car that carries yours. Three flags win.',go:'Get their flag',arena:'yard',lives:1,teams:true},
 cup:{n:'Tournament',art:'a_cup',i:'cup',s:'A surprise game every round',tip:'Every round is another game. The winner of a round gets a point. The most points win.',lives:1},
 trail:{n:'Fire Trails',art:'a_roof',i:'lines',s:'Every car leaves a deadly trail',tip:'Touch a trail and you are out, your own too. Cut the others off. The jump pads carry you over.',arena:'roof'}};
// speed limit in metres a second after t seconds, and how many seconds the fuse lasts
export const FUSE=8,limit=t=>Math.min(46,24+t*.13);
export const EVERY=14;
// In a room with friends the two fights travel as the length of the round, which a car fight does not use. So every server that knows car fights knows them too
export const NETRULE={2:'sumo',5:'trail'},NETMINS={sumo:2,trail:5},ruleOf=c=>c?.mode==='fight'?c.rule||NETRULE[c.mins]||'':'';
export {CUP,cupLives,police,cupList} from './cuplist.js';
export const deal=(first,n=3)=>{const L=Object.keys(CARS).filter(k=>k!==first),o=[first];while(o.length<=n)o.push(L.splice(Math.random()*L.length|0,1)[0]);return o};
