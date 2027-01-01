// After the build: packs models (.gz next to each) and writes sw.js, the part of the browser that keeps every file of the game on the phone.
// A file is fetched again only when its contents changed, so a second visit loads almost nothing. What players save (localStorage) is never touched here.
import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import {createHash} from 'node:crypto';
export function pack(dir){const all=[],walk=d=>{for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory())walk(p);else if(!/\.gz$|\/sw\.js$/.test(p))all.push(p)}};walk(dir);const M={};
 const add=(p,b)=>{M[path.relative(dir,p).split(path.sep).join('/')]=createHash('sha256').update(b).digest('hex').slice(0,10)};
 for(const p of all){const b=fs.readFileSync(p);if(/\.(glb|bin)$/.test(p)){const z=zlib.gzipSync(b,{level:9,mtime:0});fs.writeFileSync(p+'.gz',z);add(p+'.gz',z)}if(!/\.(html|txt)$|^\./.test(path.basename(p)))add(p,b)}
 const id=createHash('sha256').update(JSON.stringify(M)).digest('hex').slice(0,12),h=path.join(dir,'index.html');fs.writeFileSync(h,fs.readFileSync(h,'utf8').replace(/<meta name="build"[^>]*>/,'').replace('<head>',`<head><meta name="build" content="${id}">`));
 fs.writeFileSync(path.join(dir,'sw.js'),fs.readFileSync(new URL('./sw-body.js',import.meta.url),'utf8').replace('__MAP__',JSON.stringify(M)).replace('__ID__',id));return{id,files:Object.keys(M).length}}
