# Full-face helmet: drops the printed graphics, thins the mesh and stores plain colour and roughness per vertex. -- src/helmet.glb out.glb
import bpy,sys,math
A=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=A[0])
L={'fullface01':((.80,.78,.86),.16,.0,1),'fullface02':((.10,.04,.16),.2,0,1),'cojines':((.012,.012,.015),.95,0,.5),'hules':((.015,.015,.018),.6,0,.16),'malla':((.03,.03,.035),.5,.5,.012),'tornillos':((.4,.4,.42),.3,1,.12)};obs=[]
for o in list(bpy.data.objects):
    k=o.data.materials[0].name if o.type=='MESH' and o.data.materials else ''
    if k not in L:
        if o.type=='MESH':bpy.data.objects.remove(o)
        continue
    c,r,m,d=L[k];bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    if d<1:
        q=o.modifiers.new('d','DECIMATE');q.ratio=d;bpy.ops.object.modifier_apply(modifier='d')
    me=o.data
    while me.uv_layers:me.uv_layers.remove(me.uv_layers[0])
    while me.color_attributes:me.color_attributes.remove(me.color_attributes[0])
    ca=me.color_attributes.new('Color','FLOAT_COLOR','CORNER');uv=me.uv_layers.new(name='UVMap')
    for i in range(len(me.loops)):ca.data[i].color=(*c,1);uv.data[i].uv=(r,m)
    obs.append(o)
bpy.ops.object.select_all(action='DESELECT')
for o in obs:o.select_set(True)
bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();o=bpy.context.view_layer.objects.active;o.name=o.data.name='HM'
for x in list(bpy.data.objects):
    if x is not o:bpy.data.objects.remove(x)
mat=bpy.data.materials.new('hm');mat.use_nodes=True;nt=mat.node_tree;bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED');vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='Color';nt.links.new(vc.outputs[0],bs.inputs['Base Color']);o.data.materials.clear();o.data.materials.append(mat)
print('HELMET',sum(len(q.vertices)-2 for q in o.data.polygons));bpy.ops.export_scene.gltf(filepath=A[1],export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False)
