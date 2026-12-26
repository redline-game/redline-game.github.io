import {attach} from './server/rooms.js';
export default {base:'./',server:{port:5180,strictPort:true,...(process.env.RF_STILL?{hmr:false}:{})},plugins:[{name:'rooms',configureServer(s){const a=attach(s.httpServer);s.middlewares.use((q,r,next)=>{if(!a.handle(q,r))next()})}}],build:{target:'esnext',chunkSizeWarningLimit:2000}}
