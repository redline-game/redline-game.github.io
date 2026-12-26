# Two free car models (CC0, tevy.dev) made ready for the game: joined by material, wheels, calipers and steering wheel as separate parts, cut down in size.
# blender -b --factory-startup --python tools/tevy_blender.py -- src.glb out.glb target_faces [parts to leave out, comma separated]
import bpy,sys,math,bmesh
from mathutils import Vector as V,Matrix
A=sys.argv[sys.argv.index('--')+1:];SRC,OUT,TARGET=A[0],A[1],int(A[2]);SKIP=A[3].split(',') if len(A)>3 else []
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=SRC)
ob=[o for o in bpy.data.objects if o.type=='MESH' and o.name not in SKIP]
for o in ob:m=o.matrix_world.copy();o.parent=None;o.matrix_world=m;o.data=o.data.copy()
# one name for the same stuff on different panels
SAME={'paint_body':'CarPaint','paint':'CarPaint','livery_blue_body':'Livery','livery_blue':'Livery','mud_body':'Livery','mud_light_body':'Livery','mud':'flap','trim_gloss_body':'trim_gloss','trim_matte_body':'trim_matte','panel_gap_body':'panel_gap','grille_body':'trim_matte','reflector_body':'reflector','light_front_body':'LedWhite','light_front':'LedWhite','light_rear_body':'Taillight','light_rear':'Taillight','lamp_red_body':'Taillight','lens_rear':'Taillight','lamp_amber_body':'amber','backlight_body':'Windows','glass':'Windows','lens_clear':'HeadAlpha','tire':'Tyre','brake_disc':'Disc','caliper':'Caliper','interior':'Cabin','leather':'Cabin','screen':'Cabin','mirror_glass':'mirror'}
SAME.update({'stripe_body': 'Second', 'rim_paint_body': 'trim_gloss', 'mesh': 'trim_matte', 'lamp_housing': 'trim_gloss', 'exhaust': 'chrome', 'underbody': 'trim_matte', 'leather_quilted': 'Cabin', 'suede': 'Cabin', 'brushed_metal': 'chrome', 'light_amber': 'amber', 'glass_frit': 'trim_gloss', 'glass_clear': 'HeadAlpha', 'light_drl': 'LedWhite', 'reflector_red': 'Taillight', 'lens_red': 'Taillight', 'bolt': 'trim_matte', 'disc_edge': 'Disc', 'hub': 'trim_matte', 'chrome_body': 'chrome', 'rubber': 'trim_matte', 'paint_primary_body': 'CarPaint', 'paint_primary': 'CarPaint', 'paint_secondary_body': 'Second', 'paint_secondary': 'Second', 'paint_accent_body': 'Accent', 'paint_accent': 'Accent', 'carbon_body': 'carbon', 'dark_body': 'trim_matte', 'helmet_body': 'Helmet', 'visor_body': 'Visor', 'suit_body': 'Suit', 'glove': 'Suit', 'pad_body': 'Cabin', 'pad': 'Cabin', 'mirror_glass_body': 'mirror', 'rain_light_body': 'Taillight', 'rain_light': 'Taillight', 'exhaust_body': 'chrome', 'titanium_body': 'titanium', 'plank_body': 'trim_matte', 'display': 'Cabin', 'rim': 'rim_paint', 'wheel_cover': 'trim_gloss', 'wheel_nut': 'rim_machined', 'brake_duct': 'trim_matte'})
G={}
bpy.context.view_layer.update()
def split(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    if len(o.data.materials)>1:
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
    return list(bpy.context.selected_objects)
for o in ob:
    nm=o.name;part='wheel_'+nm[6:8] if nm.startswith('wheel_') else 'caliper_'+nm[8:10] if nm.startswith('caliper_') else 'steerwheel' if nm.startswith('steering') else 'body'
    for p in split(o):
        m=p.data.materials[p.data.polygons[0].material_index];n=m.name.split('.')[0];n=SAME.get(n,n);q=bpy.data.materials.get(n) or m
        p.data.materials.clear();p.data.materials.append(q)
        if q.name!=n:q.name=n
        G.setdefault((part,n),[]).append(p)
for im in list(bpy.data.images):bpy.data.images.remove(im)
for m in bpy.data.materials:
    if m.node_tree:
        for x in [x for x in m.node_tree.nodes if x.type in('TEX_IMAGE','NORMAL_MAP')]:m.node_tree.nodes.remove(x)
cnt=lambda o:sum(len(f.vertices)-2 for f in o.data.polygons)
P=[]
for (part,n),L in G.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:
        o.select_set(True)
        while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
        for a in list(o.data.color_attributes):o.data.color_attributes.remove(a)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);P.append((part,n,o))
W={'CarPaint':1.7,'Second':2 if 'fast' in OUT else .6,'chrome':1.5 if 'fast' in OUT else 1,'Livery':1.7,'Windows':1.6,'trim_gloss':.8,'trim_matte':.55,'panel_gap':1.6,'Cabin':.4,'Tyre':.55,'rim_paint':1.1,'rim_machined':1.2,'Disc':.5,'Caliper':.4}
tot=sum(cnt(o)*W.get(n,1) for _,n,o in P)
def dec(o,r):
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0002);bm.to_mesh(o.data);bm.free();bpy.context.view_layer.objects.active=o
    if r<1:d=o.modifiers.new('d','DECIMATE');d.ratio=max(r,.04);d.use_symmetry=False;bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
    for f in o.data.polygons:f.use_smooth=True
    try:bpy.ops.mesh.customdata_custom_splitnormals_clear()
    except Exception:pass
    m=o.modifiers.new('e','EDGE_SPLIT');m.split_angle=math.radians(36);bpy.ops.object.modifier_apply(modifier='e')
for part,n,o in P:dec(o,TARGET*W.get(n,1)/tot)
J={}
for part,n,o in P:J.setdefault(part if part!='body' else 'body_'+n,[]).append(o)
S=[]
for k,L in J.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.object;o.name=o.data.name='X_'+k;S.append(o)
    b=[v.co for v in o.data.vertices];lo=[min(q[i] for q in b) for i in range(3)];hi=[max(q[i] for q in b) for i in range(3)]
    if 'wheel' in k or 'steer' in k:print(k,cnt(o),'centre x y(-z game) z',[round((a+b)/2,3) for a,b in zip(lo,hi)],'size',[round(b-a,3) for a,b in zip(lo,hi)])
    elif 'light' in k or 'reflector' in k:print(k,cnt(o),[round(x,2) for x in lo+hi])
print('TOTAL',sum(cnt(o) for o in S),{o.name:cnt(o) for o in S})
bpy.ops.object.select_all(action='DESELECT')
for o in S:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT,use_selection=True,export_format='GLB',export_yup=True,export_animations=False,export_image_format='NONE',export_tangents=False)
