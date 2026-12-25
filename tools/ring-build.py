# Builds circuits in a background Blender and writes tools/raw/ring_<id>.glb.
# Blender -b --factory-startup -P tools/ring-build.py -- canyon frost
import bpy,sys,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));IDS=sys.argv[sys.argv.index('--')+1:]
for o in list(bpy.data.objects):bpy.data.objects.remove(o) # Blender's own default cube used to be exported with every circuit
exec(compile(open(ROOT+'/tools/ring_blender.py').read(),'ring_blender.py','exec'),{'ROOT':ROOT,'IDS':IDS})
bpy.context.window.scene=bpy.data.scenes['Circuits']
for i in IDS:
    for o in bpy.context.scene.objects:o.select_set(False)
    for o in bpy.data.collections['ring_'+i].objects:o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f'{ROOT}/tools/raw/ring_{i}.glb',use_selection=True,export_format='GLB',export_yup=True,export_apply=False,export_materials='EXPORT',export_animations=False)
    print('WROTE',i)
