# Race-suit rider: puts the hands into a grip, adds the 15-bone skeleton and turns the photo texture into a plain cloth/visor map (the game draws the kit colours).
# Blender -b --factory-startup --python tools/rider_blender.py -- src.glb base.png out.glb out_lite.glb out_tex.png
import bpy,sys,math,bmesh,numpy as np
from mathutils import Vector as V
A=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=A[0])
o=max((q for q in bpy.context.scene.objects if q.type=='MESH'),key=lambda q:len(q.data.polygons))
mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw
for q in list(bpy.context.scene.objects):
    if q!=o:bpy.data.objects.remove(q)
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004);bm.to_mesh(o.data);bm.free()
P=np.array([v.co for v in o.data.vertices]);P[:,2]-=P[:,2].min();P[:,0]-=(P[:,0].min()+P[:,0].max())/2

K=1.06;P*=K;T=lambda *a:V(a)*K
J={'pel':T(0,.02,.90),'chest':T(0,.02,1.19),'neck':T(0,.04,1.45),'head':T(0,.03,1.50),'htop':T(0,.02,1.75),'sh':T(.185,.075,1.36),'el':T(.43,.092,1.345),'wr':T(.665,.08,1.355),'ha':T(.745,.075,1.345),'hip':T(.10,.02,.88),'kn':T(.145,.045,.50),'an':T(.21,.085,.14),'toe':T(.245,-.07,.045)}
# fingers close around a bar that runs across the palm
kx,r=.742*K,.024*K
for i,p in enumerate(P):
    k=1 if p[0]>0 else -1;x=p[0]*k
    if x>kx and p[2]>1.1*K:
        a=min((x-kx)/r*.86,3.9);rest=max(0,(x-kx)-3.9*r/.86);h=p[2]-1.352*K;R=r+h*.8
        P[i]=((kx+R*math.sin(a)+rest*math.cos(a))*k,p[1],1.352*K-r+R*math.cos(a)-rest*math.sin(a))
o.data.vertices.foreach_set('co',P.ravel());o.data.update()
# skeleton
ar=bpy.data.armatures.new('rig');rig=bpy.data.objects.new('rig',ar);bpy.context.collection.objects.link(rig);bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT');E={}
def bone(n,a,b,p=None):
    e=ar.edit_bones.new(n);e.head=a;e.tail=b;E[n]=e
    # no parents: the game places every bone itself
bone('pel',J['pel'],J['chest']);bone('chest',J['chest'],J['neck'],'pel');bone('head',J['head'],J['htop'],'chest')
for S,k in(('L',1),('R',-1)):
    m=lambda q:V((J[q].x*k,J[q].y,J[q].z))
    bone('ua'+S,m('sh'),m('el'),'chest');bone('fa'+S,m('el'),m('wr'),'ua'+S);bone('ha'+S,m('wr'),m('ha'),'fa'+S);bone('th'+S,m('hip'),m('kn'),'pel');bone('sn'+S,m('kn'),m('an'),'th'+S);bone('ft'+S,m('an'),m('toe'),'sn'+S)
bpy.ops.object.mode_set(mode='OBJECT')
# weights: how close a point is to each bone along its limb, with soft joins at the joints
names=[b.name for b in ar.bones];W=np.zeros((len(P),len(names)));ix={n:i for i,n in enumerate(names)};sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
X=abs(P[:,0])/K;Y=P[:,1]/K;Z=P[:,2]/K;left=P[:,0]>0
arm=sm(.165,.245,X+np.clip(Z-1.36,-.2,.05)*.25)*(Z>1.12);arm=np.where(Z<1.28,arm*sm(1.17,1.28,Z),arm)
leg=1-sm(.80,.98,Z+X*.35);head=sm(1.445,1.50,Z+np.clip(-Y,0,.1)*.4)*(X<.2)*(1-arm)
mid=1-np.clip(arm+leg+head,0,1);c=sm(1.02,1.26,Z);W[:,ix['pel']]=mid*(1-c);W[:,ix['chest']]=mid*c;W[:,ix['head']]=head
e=sm(.385,.475,X);w=sm(.635,.685,X);kn=sm(.44,.56,Z);an=sm(.10,.18,Z+ (Y-.085)*.35)
# both legs meet at the crotch: share a little so the cloth does not split
for S,q in(('L',left),('R',~left)):
    s=np.where(q,1,0)*1.;t=np.clip(.5+(P[:,0]/K if S=='L' else -P[:,0]/K)/.05,0,1);l=leg*np.where(Z>.6,t,s);a=arm*s
    W[:,ix['ua'+S]]=a*(1-e);W[:,ix['fa'+S]]=a*e*(1-w);W[:,ix['ha'+S]]=a*w;W[:,ix['th'+S]]=l*kn;W[:,ix['sn'+S]]=l*(1-kn)*an;W[:,ix['ft'+S]]=l*(1-kn)*(1-an)
W/=W.sum(1,keepdims=True)
for i,n in enumerate(names):
    g=o.vertex_groups.new(name=n)
    for v in np.nonzero(W[:,i]>.004)[0]:g.add([int(v)],float(W[v,i]),'REPLACE')
md=o.modifiers.new('Armature','ARMATURE');md.object=rig;o.parent=rig;o.name=o.data.name='RIDER';me=o.data;me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
# --- texture: cloth folds and seams kept as light and dark, colours and lettering removed
S=1024;im=bpy.data.images.load(A[1]);im.colorspace_settings.name='Non-Color';w0,h0=im.size;px=np.empty(w0*h0*4,np.float32);im.pixels.foreach_get(px);px=px.reshape(h0,w0,4)[:,:,:3];f=w0//S;px=px.reshape(S,f,S,f,3).mean((1,3))
uv=np.empty(len(me.loops)*2);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);cov=np.zeros((S,S),bool)
for p in me.polygons:
    q=uv[list(p.loop_indices)]*S;x0,y0=np.floor(q.min(0)).astype(int);x1,y1=np.ceil(q.max(0)).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,S-1),min(y1,S-1)
    gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);a,b,c_=q[:3];d=(b[0]-a[0])*(c_[1]-a[1])-(b[1]-a[1])*(c_[0]-a[0])
    if abs(d)<1e-9:continue
    u=((gx-a[0])*(c_[1]-a[1])-(gy-a[1])*(c_[0]-a[0]))/d;v=((b[0]-a[0])*(gy-a[1])-(b[1]-a[1])*(gx-a[0]))/d;cov[y0:y1+1,x0:x1+1]|=(u>=-.02)&(v>=-.02)&(u+v<=1.02)
def blur(a,r):
    for _ in range(3):
        for ax in(0,1):
            c=np.cumsum(np.pad(a,[(r+1,r) if q==ax else (0,0) for q in(0,1)],mode='edge'),axis=ax);n=a.shape[ax];a=(np.take(c,range(2*r+1,2*r+1+n),ax)-np.take(c,range(0,n),ax))/(2*r+1)
    return a
lum=px@np.array([.3,.59,.11]);mx=px.max(2);mn=px.min(2);sat=(mx-mn)/(mx+.02);rd=px[:,:,0]-px[:,:,2];cl=np.where((sat<.3),np.where(lum>.62,0,1),np.where(rd>0,2,3));D=np.zeros((S,S));DW=np.zeros((S,S))
for k in range(4):
    m=((cl==k)&cov).astype(float);n=blur(m,7);lo=blur(m*np.log(lum+.03),7)/(n+1e-4);tot=blur(cov.astype(float),7)+1e-4;den=np.clip((n/tot-.45)/.4,0,1);D+=m*den*(np.log(lum+.03)-lo);DW+=m*den
D=blur(D,1)*1.0;D=np.clip(np.exp(D*.95),.45,1.7)
out=np.where(cov,D,1);
for _ in range(6): # bleed past the island edges
    n=blur(np.where(cov,out,0),1)/(blur(cov.astype(float),1)+1e-5);g=blur(cov.astype(float),1)>.05;out=np.where(cov,out,np.where(g,n,1));cov=cov|g
g=np.clip(out/1.8,0,1);buf=np.ones((S,S,4),np.float32);buf[:,:,:3]=g[:,:,None];t=bpy.data.images.new('kit',S,S);t.colorspace_settings.name='Non-Color';t.pixels.foreach_set(buf.ravel());t.filepath_raw=A[4];t.file_format='PNG';t.save()
me.materials.clear()
for out_,n in((A[2],None),(A[3],8500)):
    if n:
        d=o.modifiers.new('d','DECIMATE');d.ratio=n/len(me.polygons);o.modifiers.move(1,0);bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.select_all(action='SELECT');bpy.ops.export_scene.gltf(filepath=out_,use_selection=True,export_format='GLB',export_materials='NONE',export_animations=False);print('OUT',out_,len(o.data.polygons))
print('J',{k:(round(v.x,4),round(v.z,4),round(-v.y,4)) for k,v in J.items()})
