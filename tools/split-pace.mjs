// Puts recorded computer laps into the game. It reads a small index first and one route's laps when that route starts.
//   node tools/split-pace.mjs                     the whole list, tools/raw/pace.json
//   node tools/split-pace.mjs tools/raw/pace_x.json ...   only these routes, the others stay as they are
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
const F=process.argv.slice(2),I='public/ghosts/index.json',P=Object.assign({},...(F.length?F:['tools/raw/pace.json']).map(f=>JSON.parse(readFileSync(f)))),ix=F.length&&existsSync(I)?JSON.parse(readFileSync(I)):{},by={};mkdirSync('public/ghosts/p',{recursive:true});
for(const k in P){const r=k.split('|')[0];ix[k]={};(by[r]||={})[k]={};for(const c in P[k]){const{data,...m}=P[k][c];ix[k][c]=m;by[r][k][c]=data}}
writeFileSync(I,JSON.stringify(ix));for(const r in by)writeFileSync(`public/ghosts/p/${r}.json`,JSON.stringify(by[r]));console.log(Object.keys(by).length,'routes, index',JSON.stringify(ix).length)
