# Animals from 0 A.D. (Wildfire Games, CC BY-SA 3.0) -> public/models/animals.bin: every step of their walk as points, so a whole herd is one drawing call.
#   python3 tools/bake-animals.py <folder with the .dae files and pictures> <out folder>
import sys,json,struct,re,numpy as np,xml.etree.ElementTree as E
src,out=sys.argv[1],sys.argv[2];N='{http://www.collada.org/2005/11/COLLADASchema}';fl=lambda s:np.array(s.split(),float)
ROT=lambda ax,d:(lambda x,y,z,c,s:np.array([[c+x*x*(1-c),x*y*(1-c)-z*s,x*z*(1-c)+y*s,0],[y*x*(1-c)+z*s,c+y*y*(1-c),y*z*(1-c)-x*s,0],[z*x*(1-c)-y*s,z*y*(1-c)+x*s,c+z*z*(1-c),0],[0,0,0,1]]))(*(ax/np.linalg.norm(ax)),np.cos(np.radians(d)),np.sin(np.radians(d)))
class Dae:
 def __init__(s,f):
  s.r=E.parse(f"{src}/{f}.dae").getroot();s.src={}
  for q in s.r.iter(N+'source'):
   a=q.find(N+'float_array')
   if a is None:a=q.find(N+'Name_array')
   if a is None:a=q.find(N+'IDREF_array')
   if a is None:continue
   st=int((q.find(f'.//{N}accessor').get('stride')or 1));s.src['#'+q.get('id')]=(fl(a.text or '') if a.tag.endswith('float_array') else np.array((a.text or '').split())).reshape(-1,st) if st>1 else (fl(a.text or '') if a.tag.endswith('float_array') else np.array((a.text or '').split()))
 def chans(s):
  C={}
  for a in s.r.iter(N+'animation'):
   S={q.get('id'):{i.get('semantic'):i.get('source') for i in q.findall(N+'input')} for q in a.findall(N+'sampler')}
   for c in a.findall(N+'channel'):q=S[c.get('source')[1:]];C[c.get('target')]=(s.src[q['INPUT']],s.src[q['OUTPUT']])
  return C
 def joints(s,C,t):
  o={}
  def at(k,t):
   T,V=C[k];i=np.clip(np.searchsorted(T,t)-1,0,len(T)-2) if len(T)>1 else 0
   if len(T)<2:return V[0]
   u=np.clip((t-T[i])/(T[i+1]-T[i]),0,1);return V[i]*(1-u)+V[i+1]*u
  def walk(n,M):
   L=np.eye(4);id=n.get('id')
   for e in n:
    g=e.tag[len(N):];k=f"{id}/{e.get('sid')}"
    if g=='matrix':v=at(k,t) if k in C else fl(e.text);L=L@np.array(v,float).reshape(4,4)
    elif g in('translate','scale'):
     v=fl(e.text)
     for i,x in enumerate('XYZ'):
      if f'{k}.{x}' in C:v[i]=at(f'{k}.{x}',t)
     if k in C:v=at(k,t)
     m=np.eye(4);m[:3,3]=v
     if g=='scale':m=np.diag([*v,1.])
     L=L@m
    elif g=='rotate':
     v=fl(e.text);d=at(f'{k}.ANGLE',t) if f'{k}.ANGLE' in C else v[3];L=L@ROT(v[:3],float(np.ravel(d)[0]))
   W=M@L;o[n.get('sid') or id]=W;o[id]=W;o[n.get('name')]=W
   for c in n.findall(N+'node'):walk(c,W)
  for n in s.r.find(f'.//{N}visual_scene').findall(N+'node'):walk(n,np.eye(4))
  return o
 def mesh(s):
  sk=s.r.find(f'.//{N}skin');g=s.r.find(f".//{N}geometry[@id='{sk.get('source')[1:]}']").find(N+'mesh');vt={i.get('source')for i in g.find(N+'vertices').findall(N+'input')if i.get('semantic')=='POSITION'}.pop();P=s.src[vt]
  pr=next(x for x in g if x.tag[len(N):] in('triangles','polylist'));I={i.get('semantic'):(int(i.get('offset')),i.get('source'))for i in reversed(pr.findall(N+'input'))};w=max(int(i.get('offset'))for i in pr.findall(N+'input'))+1;q=np.array(pr.find(N+'p').text.split(),int).reshape(-1,w);UV=s.src[I['TEXCOORD'][1]]
  vc=pr.find(N+'vcount');nc=[3]*(len(q)//3) if vc is None else [int(x)for x in vc.text.split()];T=[];k=0
  for c in nc:
   for j in range(1,c-1):T+=[k,k+j,k+j+1]
   k+=c
  K={};V=[];idx=[]
  for a in T:
   u=UV[q[a][I['TEXCOORD'][0]]];r=(q[a][I['VERTEX'][0]],round(float(u[0]),4),round(float(u[1]),4))
   if r not in K:K[r]=len(V);V.append(r)
   idx.append(K[r])
  B=fl(sk.find(N+'bind_shape_matrix').text).reshape(4,4);J={i.get('semantic'):i.get('source')for i in sk.find(N+'joints').findall(N+'input')};vw=sk.find(N+'vertex_weights');wi={i.get('semantic'):(int(i.get('offset')),i.get('source'))for i in vw.findall(N+'input')};c=[int(x)for x in vw.find(N+'vcount').text.split()];vv=np.array(vw.find(N+'v').text.split(),int).reshape(-1,2);W=np.zeros((len(P),len(s.src[J['JOINT']])));k=0
  for i,n in enumerate(c):
   for a in vv[k:k+n]:W[i,a[wi['JOINT'][0]]]+=s.src[wi['WEIGHT'][1]][a[wi['WEIGHT'][0]]]
   k+=n
  W/=np.maximum(W.sum(1,keepdims=True),1e-6);return dict(P=np.c_[P,np.ones(len(P))]@B.T,W=W,names=list(s.src[J['JOINT']]),inv=s.src[J['INV_BIND_MATRIX']].reshape(-1,4,4),V=np.array([[v[0]]for v in V],int),uv=np.array([v[1:]for v in V],float),idx=np.array(idx))
def bake(name,mesh,clips,height,n):
 m=Dae(mesh).mesh();F=[];meta=[]
 for clip,f,step in clips:
  d=Dae(f);C=d.chans();t0=min(T.min()for T,_ in C.values());t1=max(T.max()for T,_ in C.values());a=sum(x[1]for x in meta)
  for i in range(n):
   j=d.joints(C,t0+(t1-t0)*i/n);S=np.stack([(j[q]if q in j else j[q.replace('_','-')])@v for q,v in zip(m['names'],m['inv'])]);F.append(np.einsum('vj,jab,vb->va',m['W'],S,m['P'])[:,:3])
  meta.append([clip,n,round(float(t1-t0),3),a])
 F=np.stack(F);F=np.stack([F[...,0],F[...,2],-F[...,1]],-1)# z up -> y up
 # stands on the ground, looks along +z, has its real size
 c=F[0];
 if np.ptp(c[:,0])>np.ptp(c[:,2]):F=np.stack([-F[...,2],F[...,1],F[...,0]],-1)
 k=height/np.ptp(F[0][:,1]);F*=k
 if name in FLIP:F[...,0]*=-1;F[...,2]*=-1
 for cm in meta:
  a=cm[3];G=F[a:a+n];mid=(G.reshape(-1,3).min(0)+G.reshape(-1,3).max(0))/2
  if cm[0]!='idle':# in place: take out the way it goes
   x=G[:,:,2].mean(1);G[:,:,2]-=np.linspace(0,x[-1]-x[0],n)[:,None]*(abs(x[-1]-x[0])>.5*height)
   x=G[:,:,0].mean(1);G[:,:,0]-=np.linspace(0,x[-1]-x[0],n)[:,None]*(abs(x[-1]-x[0])>.5*height)
  G[:,:,0]-=G[:,:,0].mean();G[:,:,2]-=G[:,:,2].mean();G[:,:,1]-=np.percentile(G[:,:,1].min(1),40)
 V=F[:,m['V'][:,0]];idx=m['idx'].reshape(-1,3);Np=np.zeros_like(F);vi=m['V'][:,0][idx]
 for f in range(len(F)):
  a,b,c=F[f][vi[:,0]],F[f][vi[:,1]],F[f][vi[:,2]];nn=np.cross(b-a,c-a)
  for e in range(3):np.add.at(Np[f],vi[:,e],nn)
 Np/=np.maximum(np.linalg.norm(Np,axis=2,keepdims=True),1e-9);# outwards?
 ctr=F[0].mean(0);
 if ((F[0]-ctr)*Np[0]).sum()<0:Np*=-1;idx=idx[:,[0,2,1]]
 NN=Np[:,m['V'][:,0]];s=float(np.abs(V).max());print(name,V.shape,'tris',len(idx),'size',np.round(np.ptp(V[0],0),2),[(x[0],x[2])for x in meta]);return dict(name=name,verts=V.shape[1],tris=len(idx),scale=s,clips=meta),(np.round(V/s*32767).astype('<i2').tobytes(),np.round(NN*127).astype('i1').tobytes(),np.round(np.clip(m['uv']%1.0001,0,1)*65535).astype('<u2').tobytes(),idx.astype('<u2').tobytes())
FLIP=set(sys.argv[3].split(',')) if len(sys.argv)>3 else set()
L=[('lion','animal_lion',[('walk','lion_walk',1),('run','lion_run',1),('idle','lion_idle_01',0)],1.25,14),('lioness','animal_lioness',[('walk','lion_walk',1),('run','lion_run',1),('idle','lion_idle_01',0)],1.1,14),
 ('elephant','elephant_african_bush',[('walk','elephant_african_bush_walk',1),('idle','elephant_african_bush_idle_01',0)],3.5,12),('giraffe','giraffe_adult',[('walk','giraffe_adult_walk',1),('idle','giraffe_adult_idle_01',0)],5.2,12),('zebra','zebra',[('walk','zebra_walk',1),('run','zebra_run',1),('idle','zebra_idle',0)],1.45,14)]
H=[];B=b''
for a in L:
 h,p=bake(*a)
 h['at']=[]
 for q in p:
  B+=b'\0'*(-len(B)%4);h['at'].append(len(B));B+=q
 H.append(h)
j=json.dumps(H,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(out+'/animals.bin','wb').write(struct.pack('<I',len(j))+j+B);print('KB',(len(j)+len(B))//1024)
