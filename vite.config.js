import {pack} from './tools/pack-dist.mjs';
import {attach} from './server/rooms.js';
let OUT='dist';
export default {base:'./',server:{port:5180,strictPort:true,...(process.env.RF_STILL?{hmr:false}:{})},plugins:[{name:'pack',apply:'build',configResolved(c){OUT=c.build.outDir},closeBundle:{order:'post',handler(){const r=pack(OUT);console.log('packed',r.files,r.id)}}},{name:'rooms',configureServer(s){const a=attach(s.httpServer);s.middlewares.use((q,r,next)=>{if(!a.handle(q,r))next()})}}],build:{target:'esnext',chunkSizeWarningLimit:2000}}
