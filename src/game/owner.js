// The owner's own copy of the game with everything open. A code typed as the driver's name opens it; the code is not in here. What stands here is a salted fingerprint, turned over a million times, so it cannot be read back or guessed.
// The trophies that are given this way never reach the world lists: net/ranks.js takes them off again.
import {S,save} from './store.js';import {CARS} from '../sim/car.js';import {COST} from './career.js';import {PARTS,STEPS,SECRET} from './upgrades.js';import {trophies,topTrophies,ready,claim} from './trophies.js';import {LEGEND,SECRETS} from './engrave.js';import {DESIGNS} from '../render/designs.js';import {ROOMS} from '../world/garage.js';
const SALT='bd33ae38a300bf1c000a1b7503189a76',MARK='a231ad32fe4bd43fbf21ca97898bd3f5466e6023616f1f127d63dd1bb0f152b2',TURNS=1000000,MAX=12000;
export const looksLike=v=>/^RL[A-Z0-9]{12}$/i.test(String(v).trim());
export async function open(v){try{const hx=s=>new Uint8Array(s.match(/../g).map(x=>parseInt(x,16))),k=await crypto.subtle.importKey('raw',new TextEncoder().encode(String(v).trim().toUpperCase()),'PBKDF2',false,['deriveBits']),q=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:hx(SALT),iterations:TURNS},k,256);if([...new Uint8Array(q)].map(b=>b.toString(16).padStart(2,'0')).join('')!==MARK)return false}catch{return false}
 // the game as it was before is kept, in case it is wanted back
 try{if(!S.vip)localStorage.setItem('redline.v2.before',JSON.stringify(S))}catch{}
 all();return true}
export function all(){const add=Math.max(0,MAX-trophies()),had=S.vip?.t||0;S.vip={t:had+add};S.own=[...new Set([...S.own,...Object.keys(COST)])].filter(k=>CARS[k]);S.tr.n+=add;S.tr.hi=Math.max(topTrophies(),S.tr.n);for(let q=ready();q.length;q=ready())q.forEach(claim);
 if(!S.eng||typeof S.eng!=='object')S.eng={};for(const k of[...Object.keys(LEGEND),...Object.keys(SECRETS)])S.eng[k]||=Date.now();S.dsg=DESIGNS.filter(d=>d[0]&&!d[3]).map(d=>d[0]);S.rooms=Object.keys(ROOMS);S.seen||={};for(const k in SECRET)S.seen[k]=1;for(const k in COST){S.up[k]={};for(const p in PARTS)S.up[k][p]=STEPS}S.cr=Math.max(S.cr,99999999);save()}
