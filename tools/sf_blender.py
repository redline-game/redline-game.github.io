# Free car models from Sketchfab (CC BY) made ready for the game: right way round, real size, badges left out, plain surfaces, wheels and brakes as separate parts, cut down in size.
# blender -b --factory-startup --python tools/sf_blender.py -- kind src.glb out.glb target_faces
import bpy,sys,math,bmesh
from mathutils import Vector as V,Matrix
KIND,SRC,OUT,TARGET=sys.argv[sys.argv.index('--')+1:][:4];TARGET=int(TARGET)
# turn: degrees so the nose points to -Y. len: real length in metres. map: material -> game name, None is left out. ax: axles (front, rear, in the turned and scaled car) for models with all wheels in one piece
C={
 'revuelto':dict(turn=0,len=4.95,map={'Logo':None,'Body':'CarPaint','Windows':'Windows','Carbon':'carbon','Plastic':'trim_matte','Vents':'trim_matte','Metal':'trim_matte','Engine':'chrome','Exhaust':'chrome','Interior_black':'Cabin','Interior_Black':'Cabin','Interior_color':'Cabin','Steering_wheel':'Cabin','Start_button_lol':'Cabin','Cluster':'Cabin','mirror':'mirror','Tire':'Tyre','material':'rim_paint','Caliper':'Caliper','Brake_rotor':'Disc','Headlight':'trim_gloss','Inside_Headlight':'trim_gloss','Light':'LedWhite','Headlight_light':'LedWhite','Headlight_ligh_second':'LedWhite','Headlight_glass':'HeadAlpha','Headlight_glass.001':'HeadAlpha','Tail_light':'Taillight','Tail_light_brake':'Taillight','Taillight_glass':None,'Taillight_rear':'Taillight','Sphere':'trim_gloss','Turning_light_glass':'HeadAlpha','Turning_light_inside':'trim_gloss','Turning_light_Left':'amber','Turning_light_right':'amber'}),
 'gemera':dict(turn=180,len=4.97,map={'Koenigsegg_Logo':None,'Koenigsegg_transparent_logo':None,'Main_Body':'CarPaint','Main_Body_Line':'panel_gap','Carbon':'carbon','Windows':'Windows','Black_Plastics_Interior_and_others':'trim_gloss','Yellow_Plastics_Interior_and_others':'Cabin','disk':'Disc','disk_circles':'Disc','Tires':'Tyre','Vents':'trim_matte','Back':'trim_matte','Exhaust':'chrome','Engine':'trim_matte','Engine_Lines':'trim_matte','Engine_sides':'carbon','engine_plastic':'trim_matte','engine_Metals':'chrome','HeadlightTail_light_metal':'chrome','HeadlightTail_light_Plastic':'trim_gloss'},rear={'Material.001':'Taillight','Material.002':'Taillight'},tint=1),

 'r34':dict(turn=0,len=4.6,tyre='Material.010',map={'Material.001':'CarPaint','Material':'HeadAlpha','Material.009':'Taillight','Material.008':'amber','Material.032':None,'Material.013':None,'Material.015':None,'Material.010':'Tyre','Material.012':'rim_paint','Material.002':'trim_gloss','Material.003':'trim_matte','Material.004':'chrome','Material.005':'chrome','Material.006':'Windows','Material.011':'amber'}),
 'p930':dict(turn=0,len=4.29,tyre='Material.008',map={'Material.001':'CarPaint','Material.002':'trim_gloss','Material.003':None,'Material.005':'rim_machined','Material.006':'Taillight','Material.007':'chrome','Material.008':'Tyre','Material.009':'trim_matte','Material.010':'LedWhite','Material.011':'amber','Material.012':'chrome','Material.013':'amber','Material.014':'Windows'}),
 # its paint is a picture of plain colours. The body keeps it, everything else gets its surface from the colour it has there
 'one1':dict(turn=0,len=4.55,pick={'lambert10SG','lambert11SG','lambert12SG','lambert13SG','lambert16SG'},map={'lambert9SG':'car-body'},keep={'lambert9SG':('car-body',1024),'lambert11SG':('body-b',512)}),
}[KIND]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=SRC)
ob=[o for o in bpy.data.objects if o.type=='MESH']
for o in ob:m=o.matrix_world.copy();o.parent=None;o.matrix_world=m;o.data=o.data.copy()
def box(L):
    b=[o.matrix_world@V(c) for o in L for c in o.bound_box];return V([min(p[i] for p in b) for i in range(3)]),V([max(p[i] for p in b) for i in range(3)])
lo,hi=box(ob);k=C['len']/(hi.y-lo.y);R=Matrix.Rotation(math.radians(C['turn']),4,'Z')@Matrix.Scale(k,4)@Matrix.Translation(-V(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z)))
for o in ob:o.matrix_world=R@o.matrix_world
bpy.context.view_layer.update()
ty=[o for o in ob if (o.data.materials[0].name if o.data.materials else '') in('Tires','Tire',C.get('tyre'))]
PX={}
for n in C.get('pick',()):
    m=bpy.data.materials[n];b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED');q=b.inputs['Base Color'].links[0].from_node
    while q.type!='TEX_IMAGE':q=next(i.links[0].from_node for i in q.inputs if i.links)
    im=q.image;PX[n]=(im.size[0],im.size[1],im.channels,list(im.pixels))
def sample(n,u,v):w,h,c,d=PX[n];i=(min(h-1,int((v%1)*h))*w+min(w-1,int((u%1)*w)))*c;return d[i:i+c]
def pick(n,c,p,in_w):
    r,g,b=c[:3]
    if n=='lambert16SG' and abs(p.y)>1.35 and len(c)>3 and c[3]<.95:return 'HeadAlpha' if p.y<0 else 'Taillight'
    if n=='lambert16SG':return 'Windows' if len(c)>3 and c[3]<.95 else 'trim_gloss'
    if n=='lambert13SG':return 'trim_matte'
    if n=='lambert12SG':return 'Cabin'
    if n=='lambert10SG':
        if max(r,g,b)-min(r,g,b)>.25:return None
        return 'rim_paint' if max(r,g,b)>.22 else 'Tyre'
    if r>.8 and g<.25:return 'Taillight'
    if min(r,g,b)>.85:return 'LedWhite'
    if g>r+.08 and b>r+.08:return 'HeadAlpha'
    if r>.6 and .4<g<.6 and p.y>0:return 'Taillight'
    return 'body-b'
# axles from the tyres: loose tyre points in front and at the back
pts=[o.matrix_world@v.co for o in ty for v in o.data.vertices];AX={}
if KIND=='one1':# round pieces as big as a tyre
    for o in ob:
        if o.data.materials[0].name!='lambert10SG':continue
        bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.transform(bm,matrix=o.matrix_world,verts=bm.verts);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005);seen=set()
        for v in bm.verts:
            if v in seen:continue
            st=[v];L=[];seen.add(v)
            while st:
                q=st.pop();L.append(q.co.copy())
                for e in q.link_edges:
                    h=e.other_vert(q)
                    if h not in seen:seen.add(h);st.append(h)
            sz=[max(p[i] for p in L)-min(p[i] for p in L) for i in range(3)]
            if sz[2]>.6 and abs(sz[1]-sz[2])<.05 and sz[0]<.5:pts+=L
        bm.free()
for s,n in((-1,'F'),(1,'R')):
    q=[p for p in pts if p.y*s>0];AX[n]=((min(p.y for p in q)+max(p.y for p in q))/2,(min(p.z for p in q)+max(p.z for p in q))/2,(max(p.z for p in q)-min(p.z for p in q))/2,min(abs(p.x) for p in q))
print('scale',round(k,4),'axles',{a:[round(x,3) for x in b] for a,b in AX.items()},'size',[round(x,2) for x in (hi-lo)*k])
def flat(n):
    m=bpy.data.materials.get('G_'+n)
    if not m:m=bpy.data.materials.new('G_'+n);m.use_nodes=True
    return m
G={}
for o in ob:
    src=o.data.materials[0].name if o.data.materials else '';o.data.transform(o.matrix_world);o.matrix_world=Matrix.Identity(4)
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.00015);bm.faces.ensure_lookup_table()
    seen=set();P={}
    for f in bm.faces:
        if f.index in seen:continue
        st=[f];isl=[];seen.add(f.index)
        while st:
            g=st.pop();isl.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h.index not in seen:seen.add(h.index);st.append(h)
        vs=[v.co for g in isl for v in g.verts];a=V([min(p[i] for p in vs) for i in range(3)]);b=V([max(p[i] for p in vs) for i in range(3)]);c=(a+b)/2
        w=None;e=AX['F' if c.y<0 else 'R']
        if a.x*b.x>0 and min(abs(a.x),abs(b.x))>e[3]-.22 and all((p.y-e[0])**2+(p.z-e[1])**2<(e[2]*1.02)**2 for p in vs):w=('F' if c.y<0 else 'R')+('L' if c.x>0 else 'R')
        if 'logo' in src.lower():continue
        if src in PX:
            uv=bm.loops.layers.uv[0];T={}
            for g in isl:
                u=[l[uv].uv for l in g.loops];q=pick(src,sample(src,sum(x[0] for x in u)/len(u),sum(x[1] for x in u)/len(u)),c,w);T.setdefault(q,[]).append(g.index)
            if src=='lambert10SG' and not w and abs(c.x)<.2 and max(b[i]-a[i] for i in range(3))<.25:continue# badges on the bonnet and the tail
            if src=='lambert10SG':# one surface for a whole piece: the badge pieces go, the drilled disc stays a disc
                big=max(T,key=lambda k:len(T[k]));z=b.z-a.z
                T={('Tyre' if z>.6 else 'Disc' if .3<z<.45 and (b.x-a.x)<.06 else 'rim_paint') if w else 'trim_gloss' if big!=None else None:[g.index for g in isl]}
            for q,ids in T.items():
                if q is None:continue
                P.setdefault((('wheel_'+w) if w and q in('Tyre','rim_paint','Disc') else 'body',q),[]).extend(ids)
            continue
        if src in C.get('rear',{}):t=C['rear'][src] if c.y>0 else 'LedWhite'
        elif src in C['map']:t=C['map'][src]
        elif 'Material' in src or src=='material':t='LedWhite'
        else:t='trim_matte';print('?',src)
        if t is None or KIND=='r34' and t=='amber' and abs(c.x)<.12:continue
        if KIND=='r34' and t not in('CarPaint','Windows') and abs(c.y)>1.95 and abs(c.x)<.36 and max(b.x-a.x,b.z-a.z)<.2 and c.z>.45:continue# letters on the grille and the boot
        if KIND=='r34':# the metal bowls behind the lamps shine, front and back
            if src=='Material.004' and c.z>.5 and abs(c.y)>1.8:t='LedWhite' if c.y<0 else 'Taillight'
            if t=='amber' and c.y>1.8:t='trim_matte'
        if KIND=='gemera' and t in('carbon','Cabin','trim_gloss') and not w and .3<c.z<.85 and b.z-a.z<.75 and max(abs(a.x),abs(b.x))>.72 and abs(c.y)<1.05:continue# door linings that poke through the thin doors
        part='body'
        if w:
            if t=='Caliper' or t=='Cabin':part='caliper_'+w;t='Caliper'
            elif t in('Tyre','rim_paint','rim_machined','Disc','carbon','chrome','trim_gloss','trim_matte'):
                part='wheel_'+w
                if t in('carbon','chrome') or KIND=='p930' and t=='trim_gloss':t='rim_paint'
        P.setdefault((part,t),[]).extend(g.index for g in isl)
    for key,ids in P.items():
        ids=set(ids);b2=bm.copy();b2.faces.ensure_lookup_table();bmesh.ops.delete(b2,geom=[f for f in b2.faces if f.index not in ids],context='FACES');me=bpy.data.meshes.new('p');b2.to_mesh(me);b2.free();me.materials.append(flat(key[1]));n=bpy.data.objects.new('p',me);bpy.context.collection.objects.link(n);G.setdefault(key,[]).append(n)
    bm.free();bpy.data.objects.remove(o)
cnt=lambda o:sum(len(f.vertices)-2 for f in o.data.polygons)
W={'CarPaint':2.6 if KIND=='gemera' else 1.6,'Windows':1.6,'trim_gloss':.7,'trim_matte':.55,'Cabin':.4,'Tyre':.6 if TARGET>30000 else 1.4,'rim_paint':1.1,'Disc':.4,'Caliper':.4,'chrome':.5,'carbon':.8,'car-body':1.6,'body-b':.9}
P=[]
for (part,n),L in G.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    P.append((part,n,bpy.context.object))
tot=sum(cnt(o)*W.get(n,1) for _,n,o in P)
for part,n,o in P:
    r=TARGET*W.get(n,1)/tot;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    if r<1:d=o.modifiers.new('d','DECIMATE');d.ratio=max(r,.04);bpy.ops.object.modifier_apply(modifier='d')
    for f in o.data.polygons:f.use_smooth=True
    m=o.modifiers.new('e','EDGE_SPLIT');m.split_angle=math.radians(36);bpy.ops.object.modifier_apply(modifier='e')
J={};S=[]
for part,n,o in P:J.setdefault(part if part!='body' else 'body_'+n,[]).append(o)
for k,L in J.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.object;o.name=o.data.name='X_'+k;S.append(o);a,b=box([o])
    print(k,cnt(o),'lo',[round(x,2) for x in a],'hi',[round(x,2) for x in b])
for n,(g,px) in C.get('keep',{}).items():
    m=bpy.data.materials.get('G_'+g)
    if not m:continue
    q=next(i for i in bpy.data.materials[n].node_tree.nodes if i.type=='BSDF_PRINCIPLED').inputs['Base Color'].links[0].from_node
    while q.type!='TEX_IMAGE':q=next(i.links[0].from_node for i in q.inputs if i.links)
    q.image.scale(px,px);t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=q.image;m.node_tree.links.new(t.outputs['Color'],next(i for i in m.node_tree.nodes if i.type=='BSDF_PRINCIPLED').inputs['Base Color'])
for m in list(bpy.data.materials):
    if not m.name.startswith('G_'):bpy.data.materials.remove(m)
COL={'CarPaint':(.5,.02,.03),'Windows':(.01,.01,.02),'LedWhite':(1,1,1),'Taillight':(1,0,.02),'Tyre':(.02,.02,.02),'rim_paint':(.2,.2,.22),'rim_machined':(.6,.6,.63),'Caliper':(.4,.02,.03),'chrome':(.6,.6,.63),'Disc':(.35,.35,.37),'amber':(.6,.2,0),'mirror':(.3,.3,.35)}
for m in list(bpy.data.materials):# a list, because renaming shuffles the order
    m.name=m.name[2:];b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=(1,1,1,1) if b.inputs['Base Color'].links else (*COL.get(m.name,(.03,.03,.034)),1);b.inputs['Roughness'].default_value=.4
print('TOTAL',sum(cnt(o) for o in S))
bpy.ops.object.select_all(action='DESELECT')
for o in S:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT,use_selection=True,export_format='GLB',export_yup=True,export_animations=False,export_image_format='WEBP' if C.get('keep') else 'NONE',export_texcoords=bool(C.get('keep')),export_tangents=False)
