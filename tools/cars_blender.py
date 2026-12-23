# Two bought-in car models (CC BY) made ready for the game: cut down, joined by material, wheels as separate parts, badges and lettering left out.
# blender -b --factory-startup --python tools/cars_blender.py -- vortex|ironvale src.glb out.glb target_faces
import bpy,sys,math,bmesh
from mathutils import Vector as V,Matrix
KIND,SRC,OUT,TARGET=sys.argv[sys.argv.index('--')+1:][:4];TARGET=int(TARGET)
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=SRC)
obs=[o for o in bpy.data.objects if o.type=='MESH']
for o in obs:
    m=o.matrix_world.copy();o.parent=None;o.matrix_world=m
bpy.context.view_layer.update()
def flat(name,rgb,rough,metal,emit=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if emit:b.inputs['Emission Color'].default_value=(*rgb,1);b.inputs['Emission Strength'].default_value=emit
    return m
if KIND=='vortex':
    rot=Matrix.Identity(4) # nose already points to -Y, which is +Z in the game
    M={'CarPaint':flat('CarPaint',(.55,.02,.03),.36,.35),'black':flat('GlossBlack',(.012,.012,.014),.22,.1),'matte':flat('Matte',(.02,.02,.022),.75,0),'carbon':flat('Carbon',(.03,.03,.034),.38,.3),'cabin':flat('Cabin',(.022,.02,.024),.8,0),'metal':flat('Metal',(.42,.41,.42),.32,.9),'disc':flat('Disc',(.30,.30,.32),.35,.9),'rim':flat('Rims_Dark',(.09,.09,.10),.28,.85),'tyre':flat('Tyre',(.018,.018,.02),.9,0),'glass':flat('Windows',(.01,.01,.014),.04,0),'cal':flat('Caliper',(.45,.02,.03),.4,.2),'tail':flat('Taillight',(.5,.01,.02),.15,0),'led':flat('LedWhite',(.92,.94,1),.2,0,1.6),'lens':flat('HeadAlpha',(.9,.9,.95),.05,0)}
    T={'Paint_Racing_Red':'CarPaint','Red_Accent':'cal','Harness':'cabin','Stitching':None,'Lettering':None,'Nameplate':None,'Embossed':None,'Screen':'cabin','Tyre_Rubber':'tyre','Forged_Alloy':'rim','Brake_Disc':'disc','Brake_Caliper':'cal','Glass':'glass','Gloss_Black':'black','Lamp_Bezel':'black','Carbon':'carbon','Leather':'cabin','Alcantara':'cabin','Grille':'matte','Matte':'matte','Aluminium':'metal','Titanium':'metal','Mirror':'metal','Lens_Clear':'lens','Projector':'metal','DRL_White':'led','Headlight':'led','Brake_Red':'tail','Taillight':'tail'}
    def mat(n):
        for k,v in T.items():
            if k in n:return v and M[v]
        print('?',n);return M['matte']
    inner=('cabin',)
else:
    rot=Matrix.Rotation(-math.pi/2,4,'Z') # +X nose to -Y
    keep={}
    def mat(n):return bpy.data.materials.get(n)
    for m in bpy.data.materials:# plain names the game knows, textures stay
        for a,b in(('Body','SuperPaintTex'),('Glass','Windows'),('Headlens','HeadAlpha'),('Signal','Taillight'),('Roll','RollTex'),('Trim','TrimTex'),('Cabin','CabinTex'),('Drive','DriveTex')):
            if a+'_LOD0' in m.name:keep[m.name]=b
wheel={};body={}
def add(d,k,o):d.setdefault(k,[]).append(o)
bpy.context.view_layer.update()
for o in obs:
    o.matrix_world=rot@o.matrix_world
bpy.context.view_layer.update()
allz=min((o.matrix_world@V(c)).z for o in obs for c in o.bound_box)
drop=0
for o in obs:
    m=o.data.materials[0] if o.data.materials else None;t=mat(m.name) if m else None
    if t is None:drop+=1;continue
    o.data.materials.clear();o.data.materials.append(t)
    b=[o.matrix_world@V(c) for c in o.bound_box];lo=V([min(p[i] for p in b) for i in range(3)]);hi=V([max(p[i] for p in b) for i in range(3)]);c=(lo+hi)/2;sz=hi-lo
    ax=1.345 if KIND=='vortex' else 1.395
    w=None
    if abs(c.x)>.58 and abs(abs(c.y)-ax)<.30 and sz.z<.78 and sz.y<.78 and lo.z<.62 and hi.z<.75 and abs(c.z-.345)<.27 and sz.x<.40:
        r=max(abs(hi.y-math.copysign(ax,c.y)),abs(lo.y-math.copysign(ax,c.y)))
        nm=t.name
        if KIND=='vortex':
            if nm in('Tyre','Rims_Dark','Disc','Metal','Caliper') and r<.40:w='cal' if nm=='Caliper' else 'wheel'
        elif 'Roll' in nm and r<.40:w='wheel'
    if w:add(wheel,(w,('F' if c.y<0 else 'R')+('L' if c.x>0 else 'R'),t.name),o)
    else:add(body,t.name,o)
def join(L,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:
        o.select_set(True)
        while len(o.data.uv_layers)>(0 if KIND=='vortex' else 1):o.data.uv_layers.remove(o.data.uv_layers[-1])
        for a in list(o.data.color_attributes):o.data.color_attributes.remove(a)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.name=o.data.name=name;o.data.transform(Matrix.Translation((0,0,-allz)));return o
parts=[(k,join(L,f'X_body_{k}'),None) for k,L in body.items()]
ws={}
for (w,p,n),L in wheel.items():ws.setdefault((w,p),[]).append(join(L,f'{w}_{p}_{n}'))
n=lambda o:sum(len(f.vertices)-2 for f in o.data.polygons)
tb=sum(n(o) for _,o,_ in parts);tw=sum(n(o) for L in ws.values() for o in L);print('RAW body',tb,'wheels',tw,'dropped',drop,{k:n(o) for k,o,_ in parts})
wb=.30*TARGET;W8={'Cabin':.25,'CabinTex':.3,'DriveTex':.25,'Matte':.3,'Carbon':.7,'CarPaint':1.5,'SuperPaintTex':1.5,'Windows':1.4,'GlossBlack':.7}
def dec(o,r):
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.00015);bm.to_mesh(o.data);bm.free()
    if r<1:
        bpy.context.view_layer.objects.active=o;d=o.modifiers.new('d','DECIMATE');d.ratio=max(r,.01);bpy.ops.object.modifier_apply(modifier='d')
    for f in o.data.polygons:f.use_smooth=True
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    try:bpy.ops.mesh.customdata_custom_splitnormals_clear()
    except Exception:pass
    m=o.modifiers.new('e','EDGE_SPLIT');m.split_angle=math.radians(38);bpy.ops.object.modifier_apply(modifier='e')
s=sum(n(o)*W8.get(k,1) for k,o,_ in parts)
for k,o,_ in parts:dec(o,(TARGET-wb)*W8.get(k,1)/s)
for L in ws.values():
    for o in L:dec(o,wb/tw*(1.6 if 'Rims' in o.name else 1))
root=[]
for (w,p),L in ws.items():
    if len(L)>1:
        bpy.ops.object.select_all(action='DESELECT')
        for o in L:o.select_set(True)
        bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join()
    o=bpy.context.object if len(L)>1 else L[0];o.name=o.data.name=('X_caliper_' if w=='cal' else 'X_wheel_')+p
    b=[o.matrix_world@V(c) for c in o.bound_box];print(o.name,n(o),[round(min(q[i] for q in b),3) for i in range(3)],[round(max(q[i] for q in b),3) for i in range(3)])
if KIND=='ironvale':
    for m in bpy.data.materials:
        if m.name in keep:m.name=keep[m.name]
    for im in bpy.data.images:
        if im.size[0]>1024:
            q=1024 if TARGET>60000 else 512;q=q if 'Body' in im.name else q//2;im.scale(q,q)
o_=[o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith('X_')];print('TOTAL',sum(n(o) for o in o_),len(o_))
bpy.ops.object.select_all(action='DESELECT')
for o in o_:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT,use_selection=True,export_format='GLB',export_yup=True,export_animations=False,export_image_format='WEBP',export_tangents=False)
