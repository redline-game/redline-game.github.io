// First step for a car from tevy.dev: unpack it and drop its pictures, so Blender can read it. node tools/tevy-plain.mjs in.glb out.glb
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {dequantize,prune} from '@gltf-transform/functions';import {MeshoptDecoder} from 'meshoptimizer';
await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const d=await io.read(process.argv[2]);for(const t of d.getRoot().listTextures())t.dispose();for(const e of d.getRoot().listExtensionsUsed())e.dispose();await d.transform(dequantize(),prune({keepAttributes:true}));await io.write(process.argv[3],d);
