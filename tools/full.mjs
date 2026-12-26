// Makes every car fully upgraded for any of the checks: node --import ./tools/full.mjs tools/check-loops.mjs
import {CARS} from '../src/sim/car.js';import {PARTS,STEPS,parts} from '../src/game/upgrades.js';const all=Object.fromEntries(Object.keys(PARTS).map(k=>[k,STEPS]));for(const id in CARS)Object.assign(CARS[id],parts(id,all));
