# Builds the stunt circuits in Blender: deck, girders, barriers, loop frames, columns, gantries, towers, valley floor.
# Run inside Blender: exec(open(path).read(),{'ROOT':project,'IDS':[...]})
import bpy,json,math,random
from mathutils import Vector as V
HALF=8.5
def col(name,rgb,rough=.6,metal=0,emit=None):
    m=bpy.data.materials.get('rc_'+name) or bpy.data.materials.new('rc_'+name);m.use_nodes=True
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if emit:b.inputs['Emission Color'].default_value=(*rgb,1);b.inputs['Emission Strength'].default_value=emit
    return m
class M: # simple mesh collector; faces never share corners across hard edges
    def __init__(s):s.v=[];s.f=[];s.u=[]
    def strip(s,rows,us,vs,ref=None):# ref: a point inside the solid for each row, so faces always look outwards
        k=len(s.v);n=len(rows[0])
        for r in rows:s.v+=r
        for a in range(len(rows)-1):
            for b in range(n-1):
                i=k+a*n+b;f=(i,i+1,i+n+1,i+n);u=((us[a],vs[b]),(us[a],vs[b+1]),(us[a+1],vs[b+1]),(us[a+1],vs[b]))
                if ref:
                    p=[s.v[q] for q in f];nn=(p[2]-p[0]).cross(p[3]-p[1])
                    if nn.dot((p[0]+p[1]+p[2]+p[3])/4-(ref[a]+ref[a+1])/2)<0:f=f[::-1];u=u[::-1]
                s.f.append(f);s.u.append(u)
    def quad(s,p,uv=None):
        k=len(s.v);s.v+=p;s.f.append(tuple(range(k,k+len(p))));s.u.append(tuple(uv or [(0,0),(1,0),(1,1),(0,1)][:len(p)]))
    def tube(s,a,b,r,n=6,r2=None):
        d=(b-a);L=d.length
        if L<.05:return
        d/=L;x=d.orthogonal().normalized();y=d.cross(x);r2=r if r2 is None else r2;rows=[]
        for p,q in((a,r),(b,r2)):rows.append([p+(x*math.cos(t*2*math.pi/n)+y*math.sin(t*2*math.pi/n))*q for t in range(n+1)])
        s.strip([[rows[0][i],rows[1][i]] for i in range(n+1)],[i/n for i in range(n+1)],[0,L/2],[(a+b)/2]*(n+1))
    def lattice(s,a,b,w,w2=None,r=.13,bay=1.15):# a square steel mast: four chords, zigzag lacing on every face, a frame at both ends
        d=b-a;L=d.length;w2=w if w2 is None else w2
        if L<1:return
        d/=L;x=d.orthogonal().normalized();y=d.cross(x);n=max(2,int(L/((w+w2)*bay)));at=lambda k,q:a+d*(L*k/n)+(x*(1 if q in(0,1) else -1)+y*(1 if q in(0,3) else -1))*(w+(w2-w)*k/n)/2
        for q in range(4):s.tube(at(0,q),at(n,q),r,4)
        for k in range(n):
            for q in range(4):
                e=(q+1)%4;s.tube(at(k,q if k%2 else e),at(k+1,e if k%2 else q),r*.5,3)
        for k in(0,n):
            for q in range(4):s.tube(at(k,q),at(k,(q+1)%4),r*.8,4)
    def box(s,c,x,y,z):# half-axis vectors
        P=[c+x*i+y*j+z*k for i in(-1,1) for j in(-1,1) for k in(-1,1)]
        for q in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)):
            a=(P[q[1]]-P[q[0]]).length;b=(P[q[2]]-P[q[1]]).length;p=[P[i] for i in q];fl=(p[2]-p[0]).cross(p[3]-p[1]).dot((p[0]+p[2])/2-c)<0;uv=[(0,0),(a,0),(a,b),(0,b)];s.quad(p[::-1] if fl else p,uv[::-1] if fl else uv)
    def make(s,name,mat,coll,smooth=True):
        if not s.f:return
        me=bpy.data.meshes.new(name);me.from_pydata([(p.x,-p.z,p.y) for p in s.v],[],s.f);uv=me.uv_layers.new(name='UVMap').data;i=0
        for q in s.u:
            for t in q:uv[i].uv=t;i+=1
        me.polygons.foreach_set('use_smooth',[smooth]*len(me.polygons));me.materials.append(mat);me.validate();me.update();o=bpy.data.objects.new(name,me);coll.objects.link(o);return o
def build(d,scene):
    random.seed(4);cid=d['id'];old=bpy.data.collections.get('ring_'+cid)
    if old:
        for o in list(old.objects):
            me=o.data;bpy.data.objects.remove(o)
            if me and me.users==0:bpy.data.meshes.remove(me)
        bpy.data.collections.remove(old)
    co=bpy.data.collections.new('ring_'+cid);scene.collection.children.link(co);n=d['n']
    g=lambda A,i:V(d[A][(i%n)*3:(i%n)*3+3]);C=[g('C',i) for i in range(n)];T=[g('T',i) for i in range(n)];N=[g('N',i) for i in range(n)];L=[g('L',i) for i in range(n)];F=d['F'];K=d['K'];kn=d['kn']
    H,gx,gz,gs,x0,z0=d['H'],d['gx'],d['gz'],d['gs'],d['x0'],d['z0']
    def floor(x,z):
        u=min(max((x-x0)/gs,0),gx-1.01);v=min(max((z-z0)/gs,0),gz-1.01);i,j=int(u),int(v);a,b=u-i,v-j;q=lambda i,j:H[j*gx+i];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b
    mats={'road':col('road',(.05,.05,.055),.85),'line':col('line',(.72,.70,.74),.6),'kerb':col('kerb',(.42,.34,.55),.6),'steel':col('steel',(.13,.14,.21),.5,.35),'trim':col('trim',(.58,.56,.63),.45,.3),'conc':col('conc',(.38,.38,.40),.85),'pad':col('pad',(.62,.50,.86),.4,0,1.2),'rose':col('rose',(.50,.20,.36),.55),'seat':col('seat',(.22,.21,.34),.7),'land':col('land',(.12,.17,.07),1),'glow':col('glow',(1,.9,.8),.5,0,3),'wood':col('wood',(.16,.11,.08),.9)}
    pt=lambda i,t,h:C[i%n]+L[i%n]*t+N[i%n]*h
    def pf(x,t,h):# the same between two stations
        i=math.floor(x);w=x-i;return pt(i,t,h).lerp(pt(i+1,t,h),w)
    P=8;B={}
    def m(k,i):
        q=(k,min(P-1,int((i%n)*P/n)));return B.setdefault(q,M())
    # stations: dense where the road bends, sparse where it is straight
    st=[];last=-99;big=any(f.get('k') for f in d['feat']) # wide loops need fewer pieces than tight ones
    for i in range(n+1):
        j=i%n;bend=max(abs(K[j]),abs(kn[j]));tw=(N[j]-N[(j+3)%n]).length;vb=max(abs(kn[(j+e)%n]) for e in range(-3,4));step=(2 if big and vb<.024 and tw<.02 else 1) if F[j]==2 else 1 if vb>.006 else 2 if bend>.003 or tw>.010 or vb>.0016 else 4
        cut=i%(max(1,round(n/P)))==0 or F[j]!=F[(j-1)%n] or F[j]!=F[(j+1)%n]
        if i-last>=step or cut or i==n:st.append(i);last=i
    fine=lambda i:big and F[i%n]!=1 and any(abs((N[(i+e+1)%n]-N[(i+e)%n]).dot(L[(i+e)%n]))>.022 for e in range(-3,4)) # only the parts that twist get the narrow strips, also right behind a loop
    runs=[]
    cur=[]
    for a in st:
        if F[a%n]==1:
            if len(cur)>1:runs.append(cur)
            cur=[];continue
        cur.append(a)
        if len(cur)>1 and (int((a%n)*P/n)!=int(((cur[0])%n)*P/n) or fine(a)!=fine(cur[0])):runs.append(cur);cur=[a]
    if len(cur)>1:runs.append(cur)
    prof=[(HALF+.32,.02),(HALF+.32,-.62),(4.4,-1.55),(-4.4,-1.55),(-HALF-.32,-.62),(-HALF-.32,.02)]
    for r in runs:
        k=r[len(r)//2];us=[a*2 for a in r];ts=[HALF,HALF/2,0,-HALF/2,-HALF]
        if fine(r[0]) or fine(r[-1]) or not big and max((N[a%n]-N[(a+1)%n]).length for a in r)>.035 and max(abs(kn[a%n]) for a in r)<.03:ts=[HALF-HALF*q/4 for q in range(9)] # a twisted deck needs narrower strips to stay flat under the wheels
        m('road',k).strip([[pt(a,t,0) for t in ts] for a in r],us,ts)
        for q in range(5):
            a0,a1=prof[q],prof[q+1];m('steel',k).strip([[pt(a,*a0),pt(a,*a1)] for a in r],us,[0,1],[pt(a,0,-.7) for a in r])
        loop=F[k%n]==2
        for sd in(1,-1):
            if loop:
                bp=[(HALF-.02,0),(HALF-.02,.42),(HALF+.3,.42),(HALF+.3,0)];mk='trim'
            else:
                bp=[(HALF-.16,0),(HALF-.10,.22),(HALF+.06,.86),(HALF+.26,.86),(HALF+.32,0)];mk='conc'
            for q in range(len(bp)-1):
                a0,a1=bp[q],bp[q+1]
                row=[[pt(a,sd*a0[0],a0[1]),pt(a,sd*a1[0],a1[1])] for a in r]
                m(mk,k).strip(row,us,[0,.7],[pt(a,sd*(HALF+.12),.3) for a in r])
            e_=.09 if d.get('neon') else .045
            gk=C[k%n];high=d.get('neon') or gk.y-floor(gk.x,gk.z)>5.5
            if not loop and high: # steel handrail on the wall, on bridges only
                for hh in(1.12,):
                    for a,b in zip(r[:-1],r[1:]):
                        m('trim',k).strip([[pt(e,sd*(HALF+.10),hh+e_),pt(e,sd*(HALF+.22),hh+e_)] for e in(a,b)],[0,1],[0,1],[pt(e,sd*(HALF+.16),hh) for e in(a,b)]);m('trim',k).strip([[pt(e,sd*(HALF+.10),hh-e_),pt(e,sd*(HALF+.10),hh+e_)] for e in(a,b)],[0,1],[0,1],[pt(e,sd*(HALF+.16),hh) for e in(a,b)])
    # caps where the road stops for a jump
    for i in range(n):
        for a,b,s in((i,i+1,1),(i+1,i,-1)):
            if F[a%n]!=1 and F[b%n]==1:
                p=[pt(a,*q) for q in prof];p=p if s<0 else p[::-1];m('rose',a).quad(p,[(0,0)]*6)
                for sd in(1,-1):m('trim',a).box(pt(a,sd*(HALF+.1),.9),L[a%n]*.28,N[a%n]*.95,T[a%n]*.28)
    # kerbs in the corners
    for i in range(0,n,1):
        if abs(K[i])>.007 and F[i]==0 and F[(i+1)%n]==0:
            sd=1 if K[i]>0 else -1;kk='kerb' if i%2 else 'line'
            row=[[pt(a,sd*(HALF-.18),.024),pt(a,sd*(HALF-1.0),.008)] for a in(i,i+1)]
            if sd<0:row=[[y,x] for x,y in row]
            m(kk,i).strip(row,[0,1],[0,1])
    # boost pads: chevrons pointing along the road
    for b in d['pads']:
        pt0=b.get('t') or 0;ph=(b.get('h') or 0)+.03;pw=2.1 if pt0 else 4.2
        for c in range(6):
            i=int(b['s0']/2)+c*2-1
            for sd in(1,-1):
                q=[pf(i+.95,pt0,ph),pf(i,pt0+sd*pw,ph),pf(i-.55,pt0+sd*pw,ph),pf(i+.4,pt0,ph)];m('pad',i).quad(q[::-1] if sd<0 else q)
    # upper lanes: a raised deck along one side of the road
    for r in d.get('decks',[]):
        a,b=int(r['s0']/2)+1,int((r['s0']+r['len'])/2);ii=[i for i in range(a,b+1) if (i-a)<16 or (i-a)%4==0 or i==b]
        def dh(i):
            e=min(1,max(0,(i*2-r['s0'])/r['up']));return r['h']*e*e*(3-2*e)
        t0,t1=r['t']+r['hw'],r['t']-r['hw'];us=[i*2 for i in ii];ref=[pt(i,r['t'],-1) for i in ii]
        m('road',a).strip([[pt(i,t,dh(i)+.02) for t in(t0,r['t'],t1)] for i in ii],us,[t0,r['t'],t1],ref)
        for e in(t0,t1):
            w=-.22 if e==t0 else .22;m('trim',a).strip([[pt(i,e,dh(i)+.05),pt(i,e+w,dh(i)+.05)] for i in ii],us,[0,1],ref);m('trim',a).strip([[pt(i,e,dh(i)+.05),pt(i,e,dh(i)-.28)] for i in ii],us,[0,1],ref);m('conc',a).strip([[pt(i,e-w*.4,dh(i)-.28),pt(i,e-w*.4,-.02)] for i in ii],us,[1.7,0],ref)
        for i in range(a+12,b,5):
            for e in(t0,t1):m('steel',i).box(pt(i,e,dh(i)/2-.1),L[i%n]*.08,N[i%n]*(dh(i)/2-.1),T[i%n]*.12)
        m('rose',b).quad([pt(b,t0,r['h']),pt(b,t1,r['h']),pt(b,t1,0),pt(b,t0,0)]);m('rose',b).quad([pt(b,t0,0),pt(b,t1,0),pt(b,t1,r['h']),pt(b,t0,r['h'])])
    # under-truss that carries loops and rolls
    nocol=[]
    for f in d['feat']:
        a,b=int(f['s0']/2),int(f['s1']/2);hh=0
        if f['t'] in('loop','roll','wall','over'):
            pv=None
            for i in range(a,b+1,6 if f.get('k') and max(kn[i%n] for i in range(a,b))<.056 else 4):
                q=[pt(i,3.1,-1.5),pt(i,-3.1,-1.5),pt(i,0,-4.0)]
                k=m('steel',i);k.tube(q[0],q[2],.13);k.tube(q[1],q[2],.13)
                if pv:
                    k.tube(pv[2],q[2],.24,8);k.tube(pv[0],q[2],.1);k.tube(pv[1],q[2],.1)
                pv=q
        if f['t']=='loop':# banked concrete foot on both sides, so the loop stands on the ground instead of hanging over it
            for lo_,hi_ in((a-22,a+34),(b-34,b+22)):
                r=[i for i in range(lo_,hi_+1) if N[i%n].y>.86 and F[i%n]!=1]
                if len(r)<2:continue
                for sd in(1,-1):
                    row=[]
                    for i in r:
                        p=pt(i,sd*(HALF+.30),-.12);q=pt(i,sd*(HALF+(1.3 if (sd>0)==(lo_==a-22) else 3.6)),-.12);q.y=min(p.y-.5,max(floor(q.x,q.z)-.5,p.y-5.5));row.append([p,q])
                    m('conc',a).strip(row,[i*2 for i in r],[0,4],[pt(i,0,-6) for i in r])
        def blocked(e,p,i):# does a leg from foot e to p cross the space cars use anywhere on the circuit
            rr=max(80,math.hypot(e.x-p.x,e.z-p.z)+25)**2;near=[k for k in range(n) if (C[k].x-p.x)**2+(C[k].z-p.z)**2<rr]
            for q in range(0,38):
                w=e+(p-e)*(q/40)
                for k in near:
                    if min(abs(k-i),n-abs(k-i))<3:continue
                    d=w-C[k]
                    if abs(d.dot(T[k]))<(2.6 if hh<90 else 4) and abs(d.dot(L[k]))<HALF+(1.6 if hh<90 else 4.6 if q<5 else 3) and (-5 if hh>90 and q<9 else -1.5)<d.dot(N[k])<7:return True
            return False
        def foot(p,out,side,sd,i,o0,s0):# nearest foot position that keeps the leg clear of the road
            best=None
            for sp in range(0,76 if f.get('k') else 46,3):
                for oq in range(-24,61 if f.get('k') else 31,6):
                    e=p+out*(o0+oq)+side*sd*(s0+sp);e.y=floor(e.x,e.z)-1;cost=sp+abs(oq)*.8
                    if (best is None or cost<best[0]) and not blocked(e,p,i):best=(cost,e)
            return best and best[1]
        if f['t']=='loop':# lattice portals on every turn (two on each side of a single loop, one on each side of a turn in a chain): each pair of legs is tied together, stands on plinths and holds the back of the loop
            hh=max(C[i%n].y for i in range(a,b))-C[a%n].y;tops=[i for i in range(a+9,b-8) if C[i%n].y-C[a%n].y>hh*.5 and all(C[i%n].y>=C[(i+e)%n].y for e in range(-8,9))];tops=[t for q,t in enumerate(tops) if not q or t-tops[q-1]>8];low=[a]+[min(range(x,y),key=lambda i:C[i%n].y) for x,y in zip(tops,tops[1:])]+[b]
            if f.get('k')=='wings':low[1]=(tops[0]+tops[1])//2
            fr=(74,) if f.get('k') in('coil','wings') else (62,86);mid=[]
            for q,t in enumerate(tops):mid+=[low[q]+(t-low[q])*e//100 for e in fr]+[low[q+1]-(low[q+1]-t)*e//100 for e in fr]
            def two(i):
                p=pt(i,0,-4.0);out=-N[i%n];out.y=0
                return out.length>.01 and all(foot(p,out.normalized(),L[i%n],sd,i,(p.y-C[a%n].y)*.30+3,9) for sd in(-1,1))
            for i in mid:
                i=next((i+e for e in(0,4,-4,8,-8,12,-12) if two(i+e)),i) if f.get('k') else i # a little higher or lower when a leg finds no room
                p=pt(i,0,-4.0);out=-N[i%n];out.y=0
                if out.length<.01:continue
                out.normalize();pr=[]
                for sd in(-1,1):
                    e=foot(p,out,L[i%n],sd,i,(p.y-C[a%n].y)*.30+3,9)
                    if e is None:print(cid,'no foot',i,sd);continue
                    w=.9+hh*.012;q=p+L[i%n]*sd*1.4;m('steel',i).lattice(V((e.x,e.y+2,e.z)),q,w,w*.6,.12+hh*.0008,2.6 if d.get('theme')=='sky' or hh>90 else 1.4 if f.get('k') else 1.15);m('conc',i).box(V((e.x,e.y+1,e.z)),V((w,0,0)),V((0,1.3,0)),V((0,0,w)));pr.append((V((e.x,e.y+2,e.z)),q))
                if len(pr)==2:
                    for u in(.38,.72):
                        x,y=pr[0][0].lerp(pr[0][1],u),pr[1][0].lerp(pr[1][1],u);kk=(i,x,y)
                        if not blocked(x,y,i):m('steel',i).tube(x,y,.16,5)
        if f['t']=='roll' and f.get('g')==2:# the road twists along the inside of a steel pipe
            ax0,ax1=C[(a-1)%n]+V((0,4.6,0)),C[(b+1)%n]+V((0,4.6,0));ax=(ax1-ax0).normalized();lf=V((0,1,0)).cross(ax).normalized();up=ax.cross(lf);R=11.6;ns=18;ln=(ax1-ax0).length;ks=int(ln/11);cc=[ax0+ax*(ln*q/ks) for q in range(ks+1)]
            rg=lambda c,R:[c+(lf*math.cos(t*2*math.pi/ns)+up*math.sin(t*2*math.pi/ns))*R for t in range(ns+1)]
            uv=[t*4 for t in range(ns+1)]
            # one bay in four is open to the sky on top, so the way ahead is always bright
            for q in range(ks):
                gap=q%4==2;lo=[t for t in range(ns) if not(gap and 2<=t<7)]
                for t in lo:
                    A,Bq=rg(cc[q],R),rg(cc[q+1],R);A2,B2=rg(cc[q],R+.5),rg(cc[q+1],R+.5);i=a+int((b-a)*q/ks);m('steel',i).quad([A[t],A[t+1],Bq[t+1],Bq[t]]);m('conc',i).quad([B2[t],B2[t+1],A2[t+1],A2[t]],[(q*11,t*4),(q*11,t*4+4),(q*11+11,t*4+4),(q*11+11,t*4)])
            for q in range(ks+1):
                i=a+int((b-a)*q/ks);A,B1,A3=rg(cc[q]-ax*.35,R-.35),rg(cc[q]+ax*.35,R-.35),rg(cc[q],R+.9)
                kk='rose' if q in(0,ks) else 'trim'
                m(kk,i).strip([[A[t],B1[t]] for t in range(ns+1)],uv,[0,1],[cc[q]+(A[t]-cc[q])*3 for t in range(ns+1)]);m(kk,i).strip([[A[t],A3[t]] for t in range(ns+1)],uv,[0,1],[cc[q]+ax for t in range(ns+1)]);m(kk,i).strip([[B1[t],A3[t]] for t in range(ns+1)],uv,[0,1],[cc[q]-ax for t in range(ns+1)])
                if q<ks:
                    for t in(3,6):m('glow',i).box(cc[q]+ax*5+(lf*math.cos(t*2*math.pi/ns)+up*math.sin(t*2*math.pi/ns))*(R-.3),ax*1.6,lf*.16,up*.12)
                if q%2==0:
                    for sd in(-1,1):
                        p=cc[q]+(lf*sd*.72-up*.69)*R;m('conc',i).tube(V((p.x+lf.x*sd*2,floor(p.x,p.z)-1,p.z+lf.z*sd*2)),p,.9,8,.6)
        elif f['t'] in('roll','wall','over') or f.get('k') in('lean','wings'):# curved arms, each from its own foot round to the back of the road
            stp=22 if f['t']=='roll' else 26
            for i in range(a+10,b-6,stp) if f['t']!='loop' else [i for i in range(a+8,b-6,10) if abs(T[i%n].y)<.14 and .5<N[i%n].y<.975]:
                c=pt(i,0,4.6);ax=T[i%n];lf=V((0,1,0)).cross(ax).normalized();up=ax.cross(lf);R=11.0;j=-N[i%n];th=math.atan2(j.dot(up),j.dot(lf))
                if j.dot(up)<-.93:continue
                sd=1 if j.dot(lf)>=0 else -1;t0=-math.pi*.25 if sd>0 else -math.pi*.75;t1=th if sd>0 else (th if th<0 else th-2*math.pi)
                if sd<0 and t1>t0 and th<0:t0=t1-.2
                P0=lambda t:c+(lf*math.cos(t)+up*math.sin(t))*R
                nn=max(2,int(abs(t1-t0)*4));prev=None;p=P0(t0)
                for q in range(nn+1):
                    e=P0(t0+(t1-t0)*q/nn)
                    if prev:m('steel',i).tube(prev,e,.52-.2*(q-1)/nn,7,.52-.2*q/nn)
                    prev=e
                m('steel',i).tube(prev,pt(i,0,-4.0),.3,6)
                e=foot(p,ax,lf,sd,i,0,3)
                if e is None:print(cid,'no foot',i,sd);continue
                m('conc',i).tube(e,p,.8,8,.55)
        if f['t']=='helix' and f.get('tn',1)>1:# a tower stands in the middle of the spiral and carries it on arms
            r=range(a+int((b-a)*.15),b-int((b-a)*.15));o=sum((C[i%n] for i in r),V((0,0,0)))/len(r);gr=floor(o.x,o.z);tp=max(C[a%n].y,C[b%n].y)+16
            m('conc',a).tube(V((o.x,gr-2,o.z)),V((o.x,gr+3,o.z)),7,16,5.2);m('conc',a).tube(V((o.x,gr+3,o.z)),V((o.x,tp,o.z)),3.6,14,2.2)
            for q in range(5):
                y=gr+6+(tp-gr-8)*q/4;rr=3.6-1.4*(y-gr)/(tp-gr)+.12;m('trim',a).tube(V((o.x,y,o.z)),V((o.x,y+.9,o.z)),rr+.15,14)
            m('steel',a).lattice(V((o.x,tp,o.z)),V((o.x,tp+22,o.z)),1.5,.4,.09);m('glow',a).box(V((o.x,tp+22.4,o.z)),V((.3,0,0)),V((0,.4,0)),V((0,0,.3)))
            for i in range(a+22,b-20,9):
                p=pt(i,0,-1.7);u=V((o.x-p.x,0,o.z-p.z));u.normalize();e=1 if L[i%n].dot(u)>0 else -1;y=pt(i,e*8.9,-1.2).y-.6;m('steel',i).tube(pt(i,-e*5,-2),pt(i,e*8.6,-1.9),.34,6);m('steel',i).tube(pt(i,e*8.4,-1.9),V((o.x,y,o.z))-u*2.4,.34,6);m('steel',i).tube(pt(i,0,-2.1),V((o.x,y-6,o.z))-u*2.6,.26,6)
            nocol+=[(a+18,b-16)]
    # columns under the raised road
    sty=d.get('cols') or 'twin';step=26 if d.get('theme')=='sky' else {'twin':13,'single':17,'pile':6,'steel':14}[sty];i=0
    while i<n:
        j=i%n;c=C[j];gr=floor(c.x,c.z)
        if F[j]==0 and N[j].y>.55 and c.y-gr>3.2 and not any(x<=j<=y for x,y in nocol):
            clear=all(not(k!=j and (C[k].x-c.x)**2+(C[k].z-c.z)**2<110 and C[k].y<c.y-3.5) for k in range(0,n,2))
            if clear and sty=='single':# one wide pillar with a hammer head
                p=pt(j,0,-3.1);g0=V((c.x,gr-1.2,c.z));m('conc',j).tube(g0,p,1.9,10,1.15);hx=[pt(j,-6.2,-1.5),pt(j,6.2,-1.5),pt(j,1.6,-3.6),pt(j,-1.6,-3.6)]
                for e in(-1,1):o=[q+T[j]*.9*e for q in hx];m('conc',j).quad(o if e<0 else o[::-1])
                for q in range(1,4):a0,a1=hx[q],hx[(q+1)%4];m('conc',j).strip([[a0-T[j]*.9,a0+T[j]*.9],[a1-T[j]*.9,a1+T[j]*.9]],[0,3],[0,2],[pt(j,0,-2.4)]*2)
            elif clear and sty=='pile':# timber piles in pairs, tied by a beam and a cross
                q=[]
                for sd in(-1,1):p=pt(j,sd*6.6,-.9);e=V((p.x+L[j].x*sd*.6,gr-1.2,p.z+L[j].z*sd*.6));m('wood',j).tube(e,p,.34,6,.30);q.append((e,p))
                m('wood',j).box(pt(j,0,-1.75),L[j]*7.6,N[j]*.22,T[j]*.24)
                if i%12==0:m('wood',j).tube(V((q[0][0].x,min(q[0][1].y-1,-1.4),q[0][0].z)),q[1][1]-V((0,1.2,0)),.12,4);m('wood',j).tube(V((q[1][0].x,min(q[1][1].y-1,-1.4),q[1][0].z)),q[0][1]-V((0,1.2,0)),.12,4)
            elif clear and sty=='steel':# braced steel trestle
                q=[]
                for sd in(-1,1):
                    p=pt(j,sd*4.4,-1.6);h_=p.y-gr;e=V((p.x+L[j].x*sd*h_*.10,gr+.4,p.z+L[j].z*sd*h_*.10));m('steel',j).tube(e,p,.42,6,.34);m('conc',j).box(e-V((0,.6,0)),V((.95,0,0)),V((0,1,0)),V((0,0,.95)));q.append((e,p))
                m('steel',j).box(pt(j,0,-1.8),L[j]*5.6,N[j]*.34,T[j]*.4);nb=max(1,round((q[0][1].y-gr)/9))
                for k in range(nb):
                    u0,u1=k/nb,(k+1)/nb;m('steel',j).tube(q[0][0].lerp(q[0][1],u0),q[1][0].lerp(q[1][1],u1),.14,4);m('steel',j).tube(q[1][0].lerp(q[1][1],u0),q[0][0].lerp(q[0][1],u1),.14,4)
                    if k:m('steel',j).tube(q[0][0].lerp(q[0][1],u0),q[1][0].lerp(q[1][1],u0),.18,5)
            elif clear:
                for sd in(-1,1):
                    p=pt(j,sd*3.4,-1.6);e=V((p.x+L[j].x*sd*.5,gr-1.2,p.z+L[j].z*sd*.5));m('conc',j).tube(e,p,.72,10,.55)
                m('conc',j).box(pt(j,0,-1.75),L[j]*5.2,N[j]*.32,T[j]*.7)
        i+=step
    # start and finish: chequers, gantry, stands, light masts
    i0=int(d['s0']/2);
    for a in range(2):
        for q in range(17):
            if (a+q)%2==0:
                t=HALF-q;w=[pt(i0,t,.02)+T[i0]*(a),pt(i0,t-1,.02)+T[i0]*a,pt(i0,t-1,.02)+T[i0]*(a+1),pt(i0,t,.02)+T[i0]*(a+1)];m('line',i0).quad(w[::-1] if False else [w[0],w[1],w[2],w[3]])
    for q in range(8):
        i=i0-4-(q//2)*4;t=2.5 if q%2==0 else -2.5;m('line',i).quad([pt(i,t+1.3,.02)+T[i%n]*.9,pt(i,t-1.3,.02)+T[i%n]*.9,pt(i,t-1.3,.02)+T[i%n]*1.05,pt(i,t+1.3,.02)+T[i%n]*1.05])
    # tunnels: side walls, a pitched roof with ribs, and two rows of lamps
    for f in d['feat']:
        if f['t']!='tunnel':continue
        a,b=int(f['s0']/2),int(f['s1']/2);r=list(range(a,b+1,2));r=r if r[-1]==b else r+[b];us=[q*2 for q in r]
        inn=[(HALF+.34,-.7),(HALF+.34,6.3),(HALF-2.4,8.2),(-HALF+2.4,8.2),(-HALF-.34,6.3),(-HALF-.34,-.7)];out_=[(HALF+1.1,-.7),(HALF+1.1,6.7),(HALF-2.1,9.0),(-HALF+2.1,9.0),(-HALF-1.1,6.7),(-HALF-1.1,-.7)]
        for q in range(5):
            m('steel',a+2).strip([[pt(k,*inn[q]),pt(k,*inn[q+1])] for k in r],us,[0,4],None)
            m('steel',a+2).strip([[pt(k,*inn[q+1]),pt(k,*inn[q])] for k in r],us,[0,4],None)
            m('conc',a+2).strip([[pt(k,*out_[q]),pt(k,*out_[q+1])] for k in r],us,[0,4],[pt(k,0,2) for k in r])
            for k in(r[0],r[-1]):
                m('rose',a+2).quad([pt(k,*inn[q]),pt(k,*inn[q+1]),pt(k,*out_[q+1]),pt(k,*out_[q])]);m('rose',a+2).quad([pt(k,*out_[q]),pt(k,*out_[q+1]),pt(k,*inn[q+1]),pt(k,*inn[q])])
        for k in range(a,b+1,3):
            for q in range(1,4):m('trim',a+2).tube(pt(k,*inn[q]),pt(k,*inn[q+1]),.16,6)
            for sd in(-1,1):m('trim',a+2).tube(pt(k,sd*(HALF+.3),.9),pt(k,sd*(HALF+.3),6.3),.16,6);m('glow',a+2).box(pt(k+1,sd*(HALF-3.1),8.02),L[k%n]*.22,N[k%n]*.05,T[k%n]*1.1)
    neon=d.get('neon') or d.get('theme')=='sky'
    masts=[]
    i=6
    while i<n and d.get('masts'):
        if F[i]==0 and N[i].y>.9 and C[i].y<16:
            sd=1 if (i//40)%2 else -1;p=pt(i,sd*(HALF+2.7),0);gr=floor(p.x,p.z)
            if all((C[k].x-p.x)**2+(C[k].z-p.z)**2>58 for k in range(0,n,2)):
                e=V((p.x,C[i].y+10.5,p.z));m('steel',i).tube(V((p.x,gr-.5,p.z)),e,.17,6,.09);h=e-L[i]*sd*2.4+V((0,.25,0));m('steel',i).tube(e,h,.07,5);m('trim',i).box(h,L[i]*.55,V((0,.08,0)),T[i]*.24);masts.append([round(h.x,1),round(h.y,1),round(h.z,1)])
        i+=20
    for (k,p),q in B.items():q.make(f'{cid}_{k}_{p}',mats[k],co,smooth=True)
    # valley floor in tiles
    Q=0 if d.get('theme')=='sky' else 6
    for a in range(Q):
        for b in range(Q):
            i0_,i1=a*(gx-1)//Q,(a+1)*(gx-1)//Q;j0,j1=b*(gz-1)//Q,(b+1)*(gz-1)//Q;t=M()
            rows=[[V((x0+i*gs,H[j*gx+i],z0+j*gs)) for i in range(i0_,i1+1)] for j in range(j0,j1+1)]
            t.strip([r[::-1] for r in rows][::-1] if False else rows,[z0+j*gs for j in range(j0,j1+1)],[x0+i*gs for i in range(i0_,i1+1)],[r[0]-V((0,900,0)) for r in rows]);o=t.make(f'{cid}_land_{a*Q+b}',mats['land'],co)
    json.dump(masts,open(f"{ROOT}/tools/raw/ring/{cid}_masts.json",'w'))
    tr=sum(len(o.data.polygons)*2 for o in co.objects);return cid,len(co.objects),tr
sc=bpy.data.scenes.get('Circuits') or bpy.data.scenes.new('Circuits')
for i in IDS:print(*build(json.load(open(f'{ROOT}/tools/raw/ring/{i}.json')),sc))
