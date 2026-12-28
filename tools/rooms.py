# More garages for the player to choose from, seen from the same point as the terrace of tools/deck.py and with the same floor, so the car stands right in every one.
# python3 tools/rooms.py room font.ttf out.png width samples      (needs: pip install bpy)      rooms: shop, loft, ice, vault
import sys,os,math,random
ROOM,FONT=sys.argv[-5],sys.argv[-4];D=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'deck.py')).read();head,rest=D.split('# terrace edge',1)
exec(head);exec('def light'+rest.split('def light',1)[1].split("light('SUN'",1)[0])
red=mat('red',(.55,.015,.03),.32,.1);redl=mat('redl',(1,1,1),em=(1,.03,.09),es=7);steel=mat('steel',(.35,.35,.4),.28,1);rub=mat('rub',(.018,.018,.02),.8);wall=mat('wall',(.07,.062,.095),.6,var=.25,bs=1.2);warm=mat('warm',(1,1,1),em=(1,.75,.5),es=5);cool=mat('cool',(1,1,1),em=(.75,.85,1),es=8);cyan=mat('cyan',(1,1,1),em=(.1,.6,1),es=6)
fnt=bpy.data.fonts.load(FONT)
def text(s,x,y,z,size,m,rz=0,depth=.02,align='CENTER'):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.font=fnt;c.size=size;c.extrude=depth;c.align_x=align;c.shear=.18;o=bpy.data.objects.new('t',c);o.data.materials.append(m);sc.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(math.pi/2,0,rz);return o
def cyl(x,y,z,r,h,m,ax='z',n=28,r2=None):
    r2=r if r2 is None else r2;V=[];F=[]
    for k,(hh,q) in enumerate(((-h/2,r),(h/2,r2))):
        for i in range(n):
            a=2*math.pi*i/n;p=(math.cos(a)*q,math.sin(a)*q,hh);p=p if ax=='z' else (p[2],p[0],p[1]) if ax=='x' else (p[0],p[2],p[1]);V.append((x+p[0],y+p[1],z+p[2]))
    F=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))];o=mesh('cyl',V,F,m);return o
def line(P,r,m):# a light tube through points
    c=bpy.data.curves.new('l','CURVE');c.dimensions='3D';c.bevel_depth=r;s=c.splines.new('POLY');s.points.add(len(P)-1)
    for q,p in zip(s.points,P):q.co=(*p,1)
    o=bpy.data.objects.new('l',c);o.data.materials.append(m);sc.collection.objects.link(o)
def tyre(x,y,z,ax='x',r=.34):
    bpy.ops.mesh.primitive_torus_add(major_radius=r*.76,minor_radius=r*.27,major_segments=40,minor_segments=14,location=(x,y,z),rotation=(0,math.pi/2,0) if ax=='x' else (math.pi/2,0,0) if ax=='y' else (0,0,0));o=bpy.context.object;o.data.materials.append(rub);[setattr(p,'use_smooth',True) for p in o.data.polygons];cyl(x,y,z,r*.56,.13,steel,ax)
def world(col,k):
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');b.inputs['Color'].default_value=(*col,1);b.inputs['Strength'].default_value=k;return w,b
def cabinet(x,y,w,m,rot=0,h=1.0):
    box(x,x+w,y-.55,y,.12,h,m,.02);n=5
    for i in range(n):
        z=.2+(h-.28)*i/n;box(x+.05,x+w-.05,y-.565,y-.55,z,z+(h-.28)/n-.03,m,.008);box(x+.18,x+w-.18,y-.60,y-.565,z+(h-.28)/n-.09,z+(h-.28)/n-.065,steel)
    box(x-.02,x+w+.02,y-.58,y+.02,h,h+.05,steel)
    for a in(.1,w-.1):cyl(x+a,y-.28,.06,.06,.05,rub,'x')
if ROOM=='shop':
    Y=11.5;H=5.2;world((.03,.025,.05),.35);box(-16,17,Y,Y+.3,0,H,wall);box(-14.3,-14,-5,Y,0,H,wall);box(15.6,15.9,-5,Y,0,H,wall);box(-16,17,-6,Y+.3,H,H+.2,dark)
    # ribs of the back wall and a red band all round
    for i in range(34):box(-14+i*.88,-13.93+i*.88,Y-.05,Y,1.5,H,dark)
    box(-14,15.6,Y-.07,Y,1.36,1.46,redl);box(-14,15.6,Y-.03,Y,0,1.36,mat('low',(.028,.026,.036),.35))
    # the sign
    text('REDLINE',.95,Y-.16,2.14,1.5,redl);text('CUSTOMS',.95,Y-.16,1.40,.68,cool);box(-3.0,4.9,Y-.1,Y-.06,1.12,3.45,dark);line([(-3.0,Y-.15,1.12),(4.9,Y-.15,1.12),(4.9,Y-.15,3.45),(-3.0,Y-.15,3.45),(-3.0,Y-.15,1.12)],.028,vio)
    # tool cabinets, board with tools, tyres on racks
    for i,x in enumerate((-9.6,-8.1,-6.6,-5.1)):cabinet(x,Y-.1,1.42,red if i%3 else mat('cab',(.03,.03,.04),.3,.4),h=1.05)
    box(-9.6,-3.7,Y-.12,Y-.07,1.7,3.5,mat('peg',(.10,.095,.13),.5))
    random.seed(9)
    for i in range(26):
        x=-9.3+i*.215;h=random.uniform(.18,.55);z=3.2 if i%2 else 2.35;box(x,x+.035,Y-.17,Y-.13,z-h,z,steel);(cyl(x+.017,Y-.15,z-h,.05,.04,steel,'y',6) if i%3 else box(x-.05,x+.085,Y-.18,Y-.12,z-.05,z+.03,red))
    line([(-9.6,Y-.2,3.62),(-3.7,Y-.2,3.62)],.03,cool)
    for lv in range(3):
        for i in range(7):tyre(6.55+i*.36,Y-.5,.42+lv*.86,'x',.37)
        box(6.2,9.1,Y-.86,Y-.15,.0+lv*.86,.05+lv*.86,steel)
    for a in(6.2,9.05):
        for b in(Y-.86,Y-.2):box(a,a+.05,b,b+.05,0,2.9,steel)
    for i in range(5):cyl(9.9+i*.42,Y-.5,.30+.0,.17,.6,[red,steel,dark][i%3])
    # roller door on the right, a two-post lift on the left with a wheel rack
    for i in range(22):box(15.5,15.58,2.4,8.6,.1+i*.2,.27+i*.2,steel)
    line([(15.45,2.3,0),(15.45,2.3,4.6),(15.45,8.7,4.6),(15.45,8.7,0)],.035,mag)
    for a in(4.4,8.2):box(-11.6,-11.2,a-.2,a+.2,0,4.2,red,.03);box(-11.2,-9.3,a-.07,a+.07,1.75,1.87,steel);cyl(-9.35,a,1.95,.12,.1,rub)
    box(-11.55,-11.25,4.2,8.4,4.2,4.4,red,.03)
    for i in range(6):box(-13.98,-13.9,-1+i*2.2,-.93+i*2.2,0,H,vio if i%2 else redl)
    for lv in range(3):
        for i in range(3):tyre(-13.6,9.6+i*.95,.6+lv*1.05,'x',.42)
    # work bench with a lamp, oil drums
    box(10.2,13.8,Y-1,Y-.1,.86,.93,steel);box(10.3,13.7,Y-.9,Y-.15,.05,.86,dark);[box(10.5+i*.8,10.95+i*.8,Y-.7,Y-.35,.93,1.12+.07*(i%3),[red,dark,steel,red][i]) for i in range(4)]
    text('OPEN 24 H',12,Y-.13,2.2,.5,cyan)
    # ceiling: six-sided light rings and beams
    for i in range(-3,5):box(-14,15.6,i*2.7,i*2.7+.16,H-.35,H-.12,steel)
    def hexa(cx,cy,r=1.0):line([(cx+math.cos(math.radians(60*k+30))*r,cy+math.sin(math.radians(60*k+30))*r,H-.42) for k in range(7)],.035,cool)
    for a in range(-3,4):
        for b in range(0,5):hexa(CX+a*1.8+(b%2)*.9,3.4+b*1.56)
    light('AREA',(CX,CY,H-.6),420,(1,.94,.96),6);light('AREA',(-9,9,4.6),130,(1,.35,.4),3);light('AREA',(10,9,4.6),130,(.55,.4,1),3);light('AREA',(0,0,4.8),120,(.8,.7,1),5);light('AREA',(-6.6,Y-2.2,3.4),150,(1,.86,.8),2.4,(math.radians(62),0,0));light('AREA',(8.6,Y-2.2,3.4),150,(.95,.88,1),2.4,(math.radians(62),0,0))
if ROOM=='loft':
    Y=12.4;H=5.2;w,b=world((.02,.012,.05),1.0)
    box(-15,-14.6,-5,Y,0,H,wall);box(15.6,16,-5,Y,0,H,wall);box(-16,17,-6,Y+.4,H,H+.2,dark)
    for i in range(12):x=-14.6+i*2.75;box(x-.05,x+.05,Y-.05,Y+.08,0,H,dark);box(x+.05,x+2.7,Y,Y+.02,.12,H-.1,glass)
    box(-14.6,15.6,Y-.08,Y+.1,0,.12,steel);box(-14.6,15.6,Y-.1,Y-.08,.03,.06,mag)
    # the city below and around
    random.seed(21);cols=[(1,.62,.35),(.5,.7,1),(.8,.45,1),(1,.35,.55)]
    def tower(x,y,sx,sy,h,k):
        m=bpy.data.materials.new('tw');m.use_nodes=True;T=m.node_tree;B=next(n for n in T.nodes if n.type=='BSDF_PRINCIPLED');B.inputs['Base Color'].default_value=(.02,.018,.035,1);B.inputs['Roughness'].default_value=.4
        g=T.nodes.new('ShaderNodeNewGeometry');s=T.nodes.new('ShaderNodeSeparateXYZ');T.links.new(g.outputs['Position'],s.inputs[0]);ad=T.nodes.new('ShaderNodeMath');ad.operation='ADD';T.links.new(s.outputs[0],ad.inputs[0]);T.links.new(s.outputs[1],ad.inputs[1])
        def cell(src,step):
            a=T.nodes.new('ShaderNodeMath');a.operation='DIVIDE';a.inputs[1].default_value=step;T.links.new(src,a.inputs[0]);f=T.nodes.new('ShaderNodeMath');f.operation='FLOOR';T.links.new(a.outputs[0],f.inputs[0]);r=T.nodes.new('ShaderNodeMath');r.operation='FRACT';T.links.new(a.outputs[0],r.inputs[0]);q=T.nodes.new('ShaderNodeMath');q.operation='COMPARE';q.inputs[1].default_value=.5;q.inputs[2].default_value=.32;T.links.new(r.outputs[0],q.inputs[0]);return f.outputs[0],q.outputs[0]
        st=random.choice((1.9,2.3,2.8));fa,qa=cell(ad.outputs[0],st);fz,qz=cell(s.outputs[2],st*1.05);cb=T.nodes.new('ShaderNodeCombineXYZ');T.links.new(fa,cb.inputs[0]);T.links.new(fz,cb.inputs[1]);cb.inputs[2].default_value=k*7.3;wn=T.nodes.new('ShaderNodeTexWhiteNoise');T.links.new(cb.outputs[0],wn.inputs['Vector']);gt=T.nodes.new('ShaderNodeMath');gt.operation='GREATER_THAN';gt.inputs[1].default_value=.56;T.links.new(wn.outputs['Value'],gt.inputs[0]);p=gt.outputs[0]
        for q in(qa,qz):mu=T.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';T.links.new(p,mu.inputs[0]);T.links.new(q,mu.inputs[1]);p=mu.outputs[0]
        mu=T.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=random.uniform(.7,1.7);T.links.new(p,mu.inputs[0]);T.links.new(mu.outputs[0],B.inputs['Emission Strength']);B.inputs['Emission Color'].default_value=(*random.choice(cols),1)
        box(x-sx,x+sx,y-sy,y+sy,-160,h,m);e=random.choice([mag,vio,cyan,redl])
        if random.random()<.55:box(x-sx-.4,x+sx+.4,y-sy-.4,y+sy+.4,h-1.2,h,e)
        if random.random()<.4:box(x-sx-.3,x-sx+.5,y-sy-.3,y-sy+.5,-160,h,e)
    for k in range(150):
        d=random.uniform(105,620);a=math.radians(random.uniform(-86,86));tower(math.sin(a)*d,14+math.cos(a)*d,random.uniform(7,17),random.uniform(7,17),random.uniform(-55,18+d*.17),k)
    box(-900,900,40,900,-161,-160,mat('st',(.03,.02,.05),.5,em=(.5,.15,.6),es=.25))
    text('REDLINE',-14.5,7.2,2.6,1.3,mag,rz=math.pi/2)
    for i in range(5):box(-14.58,-14.5,-1+i*1.2,-.95+i*1.2,0,H,vio)
    # lounge: a long sofa, a bar with bottles
    sofa=mat('sofa',(.12,.018,.05),.7);box(-13.8,-12.7,3.2,8.4,.1,.5,sofa,.12);box(-14.3,-13.7,3.2,8.4,.1,1.0,sofa,.12);box(-12.1,-11.2,4.9,6.7,.3,.36,steel,.02);box(-12,-11.3,5,6.6,.02,.3,dark)
    box(13,13.8,2.6,9.2,0,1.08,dark,.03);box(12.9,13.9,2.5,9.3,1.08,1.14,steel,.02);box(12.98,13,2.7,9.1,.1,.14,mag)
    for lv in range(3):
        box(15.1,15.55,3,9,1.5+lv*.7,1.54+lv*.7,steel);box(15.5,15.56,3,9,1.54+lv*.7,1.58+lv*.7,vio)
        for i in range(22):cyl(15.3,3.2+i*.26,1.72+lv*.7,.045,.34,[glass,red,cyan,steel][(i*7+lv)%4],n=12)
    for i in range(-3,5):line([(-14.4,i*2.6,H-.05),(15.5,i*2.6,H-.05)],.022,mag if i%2 else cyan)
    light('AREA',(CX,CY,H-.4),260,(1,.8,.98),5);light('AREA',(-10,6,4.6),110,(1,.25,.65),3);light('AREA',(11,6,4.6),110,(.4,.45,1),3);light('AREA',(0,0,4.6),80,(.8,.6,1),5)
if ROOM=='ice':
    ice=mat('ice',(.36,.56,.80),.16,trans=.25,bump=.5,bs=1.1,var=.25);snow=mat('snow',(.72,.78,.9),.85,bump=.35,bs=1.5);icel=mat('icel',(1,1,1),em=(.12,.55,1),es=2.6)
    w,b=world((.01,.02,.05),1.0);T=w.node_tree;N=T.nodes;L=T.links;geo=N.new('ShaderNodeNewGeometry');inv=N.new('ShaderNodeVectorMath');inv.operation='SCALE';inv.inputs['Scale'].default_value=-1;L.new(geo.outputs['Incoming'],inv.inputs[0]);sep=N.new('ShaderNodeSeparateXYZ');L.new(inv.outputs[0],sep.inputs[0])
    # northern lights: bands that hang in the sky
    mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.5,1.5,.22);L.new(inv.outputs[0],mp.inputs[0]);nn=N.new('ShaderNodeTexNoise');nn.inputs['Scale'].default_value=2.4;nn.inputs['Detail'].default_value=4;nn.inputs['Distortion'].default_value=.35;L.new(mp.outputs[0],nn.inputs['Vector']);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.46;e[0].color=(.006,.012,.045,1);e[1].position=.72;e[1].color=(.05,.62,.34,1)
    for p,c in((.53,(.02,.04,.14,1)),(.60,(.03,.26,.26,1)),(.66,(.16,.09,.48,1))):q=e.new(p);q.color=c
    L.new(nn.outputs['Fac'],r.inputs['Fac']);fa=N.new('ShaderNodeValToRGB');fa.color_ramp.elements[0].position=.02;fa.color_ramp.elements[0].color=(.18,.18,.18,1);fa.color_ramp.elements[1].position=.28;L.new(sep.outputs['Z'],fa.inputs['Fac']);mx=N.new('ShaderNodeMixRGB');mx.blend_type='MULTIPLY';mx.inputs['Fac'].default_value=1;L.new(r.outputs['Color'],mx.inputs[1]);L.new(fa.outputs['Color'],mx.inputs[2]);L.new(mx.outputs[0],b.inputs['Color']);b.inputs['Strength'].default_value=1.15
    random.seed(5)
    def shard(x,y,r,h,lx,ly,m):
        n=random.choice((5,6));V=[(x+math.cos(6.283*i/n)*r*random.uniform(.8,1.1),y+math.sin(6.283*i/n)*r*random.uniform(.8,1.1),-.2) for i in range(n)]+[(x+lx*.72+math.cos(6.283*i/n)*r*.72,y+ly*.72+math.sin(6.283*i/n)*r*.72,h*.76) for i in range(n)]+[(x+lx,y+ly,h)];mesh('shard',V,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(n+i,n+(i+1)%n,2*n) for i in range(n)],m)
    for k in range(64):
        a=math.radians(-100+200*k/63);d=random.uniform(9.8,13.5);side=abs(a)>1.0;h=random.uniform(2.6,6.4) if side else random.uniform(.5,1.9);x=CX+math.sin(a)*d*1.12;y=CY-1+math.cos(a)*d*.78;shard(x,y,random.uniform(.45,1.1)*(1.25 if side else .8),h,random.uniform(-.7,.7),random.uniform(-.4,.4),ice if k%9 else icel)
    # frame of beams over the car
    for a in(-62,-24,24,62):
        P=[(CX+math.sin(math.radians(a))*9.4*math.cos(t),CY+math.cos(math.radians(a))*7*math.cos(t),5.7*math.sin(t)) for t in[math.pi/2*i/20 for i in range(21)]];line(P,.10,steel);line([(p[0]*.985+.02,p[1]*.985,p[2]*.985) for p in P],.025,icel)
    ring(9.35,9.5,5.65,steel);ring(2.0,2.06,5.55,icel)
    mesh('field',[(-900,14,-3),(900,14,-3),(900,1400,-3),(-900,1400,-3)],[(0,1,2,3)],snow)
    exec('def hill'+rest.split('def hill',1)[1].split('hill(-900',1)[0]);hill(-1500,1500,520,520,230,4.4,(.45,.55,.75),((.10,.20,.34),.28));hill(-2600,2600,1300,900,430,7.7,(.4,.5,.7),((.08,.16,.32),.30))
    light('AREA',(CX,CY,5.2),330,(.86,.95,1),5);light('AREA',(-9,5,4),170,(.15,.8,.7),4);light('AREA',(11,5,4),170,(.5,.35,1),4);light('SUN',(0,0,9),.5,(.5,.7,1),rot=(math.radians(38),0,math.radians(25)))
if ROOM=='vault':
    marb=mat('marb',(.030,.027,.040),.12,var=.7,bs=.9,spec=.7);gold=mat('gold',(.75,.42,.12),.22,1);Y=11.8;H=6.2;world((.02,.015,.03),.3);box(-15.4,-15,-5,Y,0,H,marb);box(16,16.4,-5,Y,0,H,marb);box(-16,17,Y,Y+.4,0,H,marb);box(-16,17,-6,Y+.4,H,H+.2,dark)
    # the big round door
    dx,dz=CX,2.75
    def disc(r,y0,y1,m,n=72):cyl(dx,(y0+y1)/2,dz,r,y1-y0,m,'y',n)
    disc(2.95,Y-.25,Y,steel);disc(2.6,Y-.55,Y-.2,dark);disc(2.25,Y-.62,Y-.5,steel);disc(1.0,Y-.75,Y-.6,dark)
    for k in range(20):a=6.283*k/20;cyl(dx+math.cos(a)*2.42,Y-.6,dz+math.sin(a)*2.42,.11,.14,gold,'y',18)
    for k in range(5):a=6.283*k/5+.3;line([(dx,Y-.9,dz),(dx+math.cos(a)*1.35,Y-.9,dz+math.sin(a)*1.35)],.055,gold);cyl(dx+math.cos(a)*1.4,Y-.9,dz+math.sin(a)*1.4,.10,.16,gold,'y',18)
    line([(dx+math.cos(6.283*i/72)*3.12,Y-.12,dz+math.sin(6.283*i/72)*3.12) for i in range(73)],.035,redl);cyl(dx,Y-.95,dz,.24,.2,gold,'y',30)
    # columns with light, shelves of bars, glass cases with cups
    for x in(-10.4,-6.4,8.7,12.7):
        cyl(x,Y-1.3,H/2,.46,H,marb,n=40)
        for z in(.12,H-.3):cyl(x,Y-1.3,z,.6,.2,gold,n=40)
        box(x-.03,x+.03,Y-1.82,Y-1.77,.4,H-.6,vio)
    random.seed(3)
    for s,x0 in((-1,-14.9),(1,15.4)):
        for lv in range(5):
            z=.35+lv*.8;box(x0,x0+.5,0,9.6,z,z+.04,steel);box(x0+(.02 if s<0 else .44),x0+(.06 if s<0 else .48),0,9.6,z+.68,z+.70,warm)
            for i in range(22):
                if random.random()<.82:
                    for q in range(random.choice((1,2,3))):box(x0+.08,x0+.42,.15+i*.43,.48+i*.43,z+.045+q*.10,z+.135+q*.10,gold,.012)
    for x in(-8.4,10.7):
        box(x-.5,x+.5,Y-2.2,Y-1.2,0,.95,marb,.03);box(x-.45,x+.45,Y-2.15,Y-1.25,.95,1.9,glass);cyl(x,Y-1.7,1.12,.06,.3,gold);cyl(x,Y-1.7,1.42,.10,.34,gold,r2=.24);cyl(x,Y-1.7,.99,.17,.06,gold)
        light('AREA',(x,Y-1.7,2.6),24,(1,.85,.65),.5,(0,0,0))
    for r,m in((3.0,redl),(4.6,warm)):line([(CX+math.cos(6.283*i/96)*r,CY+math.sin(6.283*i/96)*r,H-.12) for i in range(97)],.04,m)
    light('AREA',(CX,CY,H-.6),430,(1,.90,.80),5);light('AREA',(-10,4,5),110,(1,.65,.35),3);light('AREA',(12,4,5),110,(.6,.4,1),3);light('AREA',(0,0,5),90,(.9,.75,.9),5);light('AREA',(CX,Y-3.2,4.6),190,(1,.92,.86),2.5,(math.radians(48),0,0));[light('AREA',(x,5,4.4),150,(1,.8,.5),3,(0,math.radians(-55 if x<0 else 55),0)) for x in(-11.6,12.6)]
exec('cam=bpy'+rest.split('cam=bpy',1)[1])
