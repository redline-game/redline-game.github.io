# Sunset terrace seen from one point, as the wide picture the menu showroom lays around the car. x right, y forward, z up.
import bpy,math,sys,random
from mathutils import Vector,noise
out,W,SPP=sys.argv[-3],int(sys.argv[-2]),int(sys.argv[-1]);random.seed(4);CX,CY=1.15,6.7
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES'
try:
    pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices();[setattr(d,'use',True) for d in pr.devices];sc.cycles.device='GPU'
except Exception as e:print('cpu',e)
def mat(n,col,rough=.5,metal=0,em=None,es=0,alpha=1,bump=0,bs=6,trans=0,spec=.5,var=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;T=m.node_tree;b=next(x for x in T.nodes if x.type=='BSDF_PRINCIPLED');I=b.inputs
    I['Base Color'].default_value=(*col,1);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['Alpha'].default_value=alpha;I['Specular IOR Level'].default_value=spec;I['Transmission Weight'].default_value=trans
    if em:I['Emission Color'].default_value=(*em,1);I['Emission Strength'].default_value=es
    if bump or var:
        g=T.nodes.new('ShaderNodeNewGeometry');N=T.nodes.new('ShaderNodeTexNoise');N.inputs['Scale'].default_value=bs;N.inputs['Detail'].default_value=8;T.links.new(g.outputs['Position'],N.inputs['Vector'])
        if bump:
            B=T.nodes.new('ShaderNodeBump');B.inputs['Strength'].default_value=bump;B.inputs['Distance'].default_value=.05;T.links.new(N.outputs['Fac'],B.inputs['Height']);T.links.new(B.outputs['Normal'],I['Normal'])
        if var:
            r=T.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.72;r.color_ramp.elements[0].color=(*[c*(1-var) for c in col],1);r.color_ramp.elements[1].color=(*[min(1,c*(1+var)) for c in col],1);T.links.new(N.outputs['Fac'],r.inputs['Fac']);T.links.new(r.outputs['Color'],I['Base Color'])
    return m
conc=mat('conc',(.20,.185,.215),.72,bump=.12,bs=3,var=.22);dark=mat('dark',(.045,.042,.062),.45,var=.2,bs=2);floor=mat('floor',(.066,.061,.082),.2,var=.35,bs=1.3,bump=.02);led=mat('led',(1,1,1),em=(1,.93,.96),es=9);vio=mat('vio',(1,1,1),em=(.42,.12,1),es=6);mag=mat('mag',(1,1,1),em=(1,.08,.5),es=5)
metal=mat('metal',(.3,.3,.36),.3,1);glass=mat('glass',(.75,.8,.95),.03,alpha=.13,spec=.8);win=mat('win',(.05,.05,.09),.06,.3,em=(.55,.30,.34),es=.10)
def mesh(n,V,F,m,smooth=False):
    d=bpy.data.meshes.new(n);d.from_pydata(V,[],F);d.materials.append(m);o=bpy.data.objects.new(n,d);sc.collection.objects.link(o)
    if smooth:
        for p in d.polygons:p.use_smooth=True
    return o
def box(x0,x1,y0,y1,z0,z1,m,bev=0,n='box'):
    o=mesh(n,[(x,y,z) for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],m)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3
    return o
# a curved beam: profile corners (radius,height) swept from angle a0 to a1 about a centre, squashed by ey in depth
def sweep(cx,cy,prof,a0,a1,m,ey=1,n=140,rise=0,closed=True,smooth=False):
    V=[];F=[];k=len(prof)
    for i in range(n+1):
        a=math.radians(a0+(a1-a0)*i/n);h=rise*i/n
        for r,z in prof:V.append((cx+math.sin(a)*r,cy+math.cos(a)*r*ey,z+h))
    for i in range(n):
        for j in range(k if closed else k-1):F.append((i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k))
    return mesh('sweep',V,F,m,smooth)
# floor with joints, platform and light rings round the car
for i in range(-7,8):
    for j in range(-2,8):
        x,y=i*2.4,j*2.4;box(x+.006,x+2.394,y+.006,y+2.394,-.05,0,floor)
box(-20,20,-6,20,-.2,-.052,dark)
def ring(r0,r1,z,m,a0=0,a1=360):sweep(CX,CY,[(r0,z),(r1,z),(r1,z+.012),(r0,z+.012)],a0,a1,m)
sweep(CX,CY,[(0.01,.002),(3.35,.002)],0,360,dark,closed=False);ring(3.36,3.44,.004,led);ring(3.95,3.97,.004,metal);ring(5.3,5.36,.004,led,95,268)
# terrace edge: glass between slim posts, a rail with light under it
EY=14.2
for i in range(-9,10):
    x=i*1.9;box(x+.03,x+1.87,EY,EY+.02,.12,1.12,glass);box(x-.02,x+.02,EY-.03,EY+.05,0,1.16,metal)
box(-19,19,EY-.04,EY+.06,1.14,1.19,metal);box(-19,19,EY-.1,EY+.3,-.3,.1,conc);box(-19,19,EY-.115,EY-.1,.03,.055,led)
# big oval opening overhead: thick rounded concrete with light along its inner lip
def lip(r,w,z,t):return[(r,z+.18),(r+.1,z),(r+w,z-.12),(r+w,z+t),(r+.06,z+t)]
sweep(CX+.6,9.2,lip(7.6,12,6.7,1.1),0,360,conc,ey=.78);sweep(CX+.6,9.2,[(7.52,6.92),(7.59,6.92),(7.59,7.04),(7.52,7.04)],0,360,led,ey=.78)
# stacked curved floors round the terrace, lit along their edges
for z,ri,a0,a1 in((3.55,8.1,-140,-8),(4.75,7.5,-150,150)):
    for prof,m in(([(ri,z+.1),(ri+.12,z),(ri+4.5,z-.16),(ri+4.5,z+.42),(ri,z+.42)],conc),([(ri-.07,z+.2),(ri+.01,z+.2),(ri+.01,z+.28),(ri-.07,z+.28)],led),([(ri+.12,z+.42),(ri+.14,z+.42),(ri+.14,z+1.15),(ri+.12,z+1.15)],glass),([(ri+.09,z+1.15),(ri+.17,z+1.15),(ri+.17,z+1.2),(ri+.09,z+1.2)],metal)):sweep(CX+.6,8.6,prof,a0,a1,m,ey=.72)
# leaning piers
def pier(x,y,w0,w1,d,lean,h=7.0):
    V=[(x-w0/2,y-d/2,0),(x+w0/2,y-d/2,0),(x+w0/2,y+d/2,0),(x-w0/2,y+d/2,0),(x+lean-w1/2,y-d/2,h),(x+lean+w1/2,y-d/2,h),(x+lean+w1/2,y+d/2,h),(x+lean-w1/2,y+d/2,h)]
    o=mesh('pier',V,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],conc);b=o.modifiers.new('b','BEVEL');b.width=.12;b.segments=4
pier(-3.5,12.9,1.3,3.3,1.2,-.8,4.6);pier(7.3,12.4,1.5,4.0,1.4,1.2,4.6);pier(-10.5,8.5,1.6,3.6,1.6,-.6);pier(13,6.5,1.6,3.6,1.6,.9)
# room on the far left: dark wall with panels, windows, violet light lines
box(-14.5,-14,-4,13,0,7,dark)
for i in range(6):box(-13.98,-13.94,-2+i*2.3,-.1+i*2.3,.5,2.9,win);box(-13.95,-13.9,-2.12+i*2.3,-2.06+i*2.3,0,6.8,vio if i%2 else mag)
box(15.5,16,-4,13,0,7,dark)
for i in range(5):box(15.44,15.5,-1+i*2.6,-.94+i*2.6,0,6.8,vio if i%2 else mag)
# the sea, coast hills with a lit road, far towns
sea=mat('sea',(.018,.022,.05),.17,bump=.5,bs=.5,spec=.6);mesh('sea',[(-3000,15,-24),(3000,15,-24),(3000,4200,-24),(-3000,4200,-24)],[(0,1,2,3)],sea)
def hill(x0,x1,y,dep,h,seed,col,haze,n=130):
    m=mat('hill',col,.95,var=.5,bs=.05,em=haze[0],es=haze[1]);V=[];F=[];q=26
    for j in range(q+1):
        for i in range(n+1):
            u=i/n;v=j/q;x=x0+(x1-x0)*u;yy=y+dep*v;env=(math.sin(math.pi*min(1,u*1.02))**.6)*math.sin(math.pi*min(1,v*.62+.0))
            f=noise.fractal(Vector((x*.0042+seed,yy*.0042,seed)),1,2.1,7);V.append((x,yy,-24.5+max(0,h*env*(.72+.55*f))))
    for j in range(q):
        for i in range(n):a=j*(n+1)+i;F.append((a,a+1,a+n+2,a+n+1))
    return mesh('hill',V,F,m,True)
hill(-900,-30,190,420,120,2.3,(.035,.04,.045),((.16,.09,.17),.16));hill(-1700,330,820,700,255,5.1,(.04,.04,.06),((.42,.2,.3),.33));hill(-600,2600,2100,900,330,8.7,(.05,.045,.07),((.72,.34,.36),.55));hill(420,1800,900,500,95,3.7,(.04,.04,.06),((.5,.24,.3),.36))
lamp=mat('lamp',(1,1,1),em=(1,.62,.3),es=26);red=mat('red',(1,1,1),em=(1,.1,.16),es=16)
def dots(P,s,m):
    V=[];F=[]
    for p in P:
        k=len(V);V+=[(p[0]+a*s,p[1]+b*s,p[2]+c*s) for c in(-1,1) for b in(-1,1) for a in(-1,1)];F+=[tuple(k+q for q in f) for f in[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]]
    mesh('dots',V,F,m)
dots([(-430+i*13+random.uniform(-2,2),186-14*math.sin(i*.16)-i*.35,-20+3*math.sin(i*.21)) for i in range(31)],.36,lamp);dots([(-425+i*9,184-14*math.sin(i*.11)-i*.25,-21+3*math.sin(i*.145)) for i in range(44)],.24,red)
dots([(random.uniform(-1150,180),812+random.uniform(-6,60),-22+abs(random.gauss(0,11))) for _ in range(260)],.8,lamp)
# sky: violet above, orange at the horizon, the sun low on the right
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;T=w.node_tree;N=T.nodes;L=T.links;bg=next(x for x in N if x.type=='BACKGROUND');geo=N.new('ShaderNodeNewGeometry');inv=N.new('ShaderNodeVectorMath');inv.operation='SCALE';inv.inputs['Scale'].default_value=-1;L.new(geo.outputs['Incoming'],inv.inputs[0]);sep=N.new('ShaderNodeSeparateXYZ');L.new(inv.outputs[0],sep.inputs[0])
rp=N.new('ShaderNodeValToRGB');E=rp.color_ramp.elements;E[0].position=0;E[0].color=(1.0,.46,.20,1);E[1].position=1;E[1].color=(.045,.05,.17,1)
for p,c in((.06,(1.0,.50,.27,1)),(.16,(.82,.36,.33,1)),(.34,(.30,.17,.38,1)),(.6,(.11,.10,.28,1))):e=E.new(p);e.color=c
L.new(sep.outputs['Z'],rp.inputs['Fac'])
sun=Vector((.47,.88,.062)).normalized();dt=N.new('ShaderNodeVectorMath');dt.operation='DOT_PRODUCT';dt.inputs[1].default_value=sun;L.new(inv.outputs[0],dt.inputs[0])
def glow(pw,k,col):
    a=N.new('ShaderNodeMath');a.operation='MAXIMUM';a.inputs[1].default_value=0;L.new(dt.outputs['Value'],a.inputs[0]);b=N.new('ShaderNodeMath');b.operation='POWER';b.inputs[1].default_value=pw;L.new(a.outputs[0],b.inputs[0]);c=N.new('ShaderNodeMixRGB');c.blend_type='ADD';m=N.new('ShaderNodeMath');m.operation='MULTIPLY';m.inputs[1].default_value=k;L.new(b.outputs[0],m.inputs[0]);L.new(m.outputs[0],c.inputs['Fac']);c.inputs[2].default_value=(*col,1);return c
# clouds: long thin streaks lit from below
mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.7,1.7,11);L.new(inv.outputs[0],mp.inputs[0]);cn=N.new('ShaderNodeTexNoise');cn.inputs['Scale'].default_value=1.7;cn.inputs['Detail'].default_value=9;L.new(mp.outputs[0],cn.inputs['Vector']);cr=N.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.50;cr.color_ramp.elements[1].position=.72;L.new(cn.outputs['Fac'],cr.inputs['Fac']);cm=N.new('ShaderNodeMixRGB');cm.inputs[2].default_value=(1.0,.46,.40,1);k=N.new('ShaderNodeMath');k.operation='MULTIPLY';k.inputs[1].default_value=.55;L.new(cr.outputs['Color'],k.inputs[0]);L.new(k.outputs[0],cm.inputs['Fac']);L.new(rp.outputs['Color'],cm.inputs[1])
g1=glow(14,1.0,(1.0,.44,.18));g2=glow(2600,22,(1,.75,.45));L.new(cm.outputs[0],g1.inputs[1]);L.new(g1.outputs[0],g2.inputs[1]);g1.use_clamp=g2.use_clamp=False;L.new(g2.outputs[0],bg.inputs['Color']);bg.inputs['Strength'].default_value=.95
def light(t,loc,e,col,size=3,rot=None):
    d=bpy.data.lights.new('l',t);d.energy=e;d.color=col
    if t=='AREA':d.size=size
    if t=='SUN':d.angle=.03
    o=bpy.data.objects.new('l',d);o.location=loc;sc.collection.objects.link(o)
    if rot is not None:o.rotation_euler=rot
    return o
light('SUN',(0,0,9),3.4,(1,.55,.32),rot=(-sun).to_track_quat('-Z','Y').to_euler())
light('AREA',(CX,CY,4.9),260,(1,.92,.98),5);light('AREA',(-9,8,2.9),130,(.62,.35,1),4);light('AREA',(-5,1,4.8),90,(.8,.6,1),5);light('AREA',(9,2,4.8),70,(1,.45,.7),4)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);co.location=(0,0,1.62);co.rotation_euler=(math.pi/2,0,0);sc.camera=co;cam.type='PANO';cam.clip_end=9000
R=math.radians
for h in(cam,getattr(cam,'cycles',None)):
    try:h.panorama_type='EQUIRECTANGULAR';h.latitude_min=R(-62);h.latitude_max=R(50);h.longitude_min=R(-88);h.longitude_max=R(88);print('pano via',h);break
    except Exception as e:print('no',e)
sc.render.resolution_x=W;sc.render.resolution_y=round(W*112/176);sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6
try:sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
except Exception as e:print(e)
sc.view_settings.exposure=.4
sc.render.image_settings.file_format='PNG';sc.render.filepath=out;bpy.ops.render.render(write_still=True)
