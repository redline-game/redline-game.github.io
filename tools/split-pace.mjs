// tools/raw/pace.json is the master list of computer laps. The game reads a small index first and one route's laps when that route starts.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const P=JSON.parse(readFileSync(process.argv[2]||'tools/raw/pace.json')),ix={},by={};mkdirSync('public/ghosts/p',{recursive:true});
for(const k in P){const r=k.split('|')[0];ix[k]={};(by[r]||={})[k]={};for(const c in P[k]){const{data,...m}=P[k][c];ix[k][c]=m;by[r][k][c]=data}}
writeFileSync('public/ghosts/index.json',JSON.stringify(ix));for(const r in by)writeFileSync(`public/ghosts/p/${r}.json`,JSON.stringify(by[r]));console.log(Object.keys(by).length,'routes, index',JSON.stringify(ix).length)
