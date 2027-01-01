import json,base64,math,sys,numpy as np,itertools,cadquery as cq
import cad; from cad import G,P,depth,THMAX
rng=np.random.default_rng(6)
if 'clash' in sys.argv:
    bad=0
    for th in (0,11,THMAX):
        sp=max(0,depth(th)); Q={}
        for n,(s,k,at,g) in G.items():
            if n in('dcheek','wall','band'): continue
            s=s.val()
            if g=='lever': s=s.rotate((0,0,0),(0,0,1),-th)
            v=list(at); an=math.asin((sp-7.1)/cad.LL)
            if g=='blade': s=s.rotate((0,0,0),(0,0,1),math.degrees(an)); v[0]+=cad.hx; v[1]+=7.1
            if g=='roller': v[0]+=cad.hx+cad.LL*math.cos(an); v[1]+=sp
            Q[n]=s.translate(tuple(map(float,v)))
        bb={n:q.BoundingBox() for n,q in Q.items()}
        for a,b in itertools.combinations(Q,2):
            A,B=bb[a],bb[b]
            if min(A.xmax,B.xmax)-max(A.xmin,B.xmin)<.02 or min(A.ymax,B.ymax)-max(A.ymin,B.ymin)<.02 or min(A.zmax,B.zmax)-max(A.zmin,B.zmin)<.02: continue
            v=Q[a].intersect(Q[b]).Volume()
            if v>.3: bad+=1; print(th,a,b,round(v,2))
    print('clash pairs',bad); sys.exit()
def color(h): return [round(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4,4) for v in (int(h[i:i+2],16)/255 for i in (1,3,5))]
F={'sheet':[*color('#E0C493'),0,.36,.6],'printed':[*color('#2F6FC4'),0,.3,.6],'steel':[*color('#CED1D6'),1,.22,0],'kit':[*color('#3F4146'),.2,.32,.6],'red':[*color('#D8402F'),0,.3,.6],'band':[*color('#C2521A'),0,.6,.15],'wall':[*color('#B9C2CC'),0,.6,.1]}
enc=lambda a,t:base64.b64encode(np.array(a,t).tobytes()).decode()
def tess(s):
    V,N,I=[],[],[]
    from OCP.BRep import BRep_Tool
    from OCP.TopLoc import TopLoc_Location
    from OCP.BRepMesh import BRepMesh_IncrementalMesh
    from OCP.BRepGProp import BRepGProp_Face
    from OCP.gp import gp_Pnt,gp_Vec
    sh=s.val(); BRepMesh_IncrementalMesh(sh.wrapped,.06,False,.22,False)
    for f in sh.Faces():
        l=TopLoc_Location(); t=BRep_Tool.Triangulation_s(f.wrapped,l); 
        if t is None: continue
        T=l.Transformation(); k=len(V); g=BRepGProp_Face(f.wrapped)
        for i in range(1,t.NbNodes()+1):
            p=t.Node(i).Transformed(T); uv=t.UVNode(i); q,n=gp_Pnt(),gp_Vec(); g.Normal(uv.X(),uv.Y(),q,n); m=n.Magnitude() or 1
            V.append((p.X(),p.Y(),p.Z())); N.append((n.X()/m,n.Y()/m,n.Z()/m))
        rev=f.wrapped.Orientation().name.endswith('REVERSED')
        for i in range(1,t.NbTriangles()+1):
            a,b,c=t.Triangle(i).Get(); I+= [k+a-1,k+c-1,k+b-1] if rev else [k+a-1,k+b-1,k+c-1]
    return np.array(V),np.array(N),np.array(I)
K=1.7                                # model units for each mm
def outline(v,U,ix,c):
    t=ix.reshape(-1,3); _,w=np.unique((v*2000).round().astype(int),axis=0,return_inverse=True); w=w.ravel(); D={}
    for a,b in ((0,1),(1,2),(2,0)):
        for p,q in zip(t[:,a],t[:,b]):
            x,y=w[p],w[q]
            if x!=y: D.setdefault((x,y) if x<y else (y,x),[]).append((p,q) if x<y else (q,p))
    out=[]
    for L in D.values():
        if len(L)==1: continue
        if min(max(U[L[0][k]]@U[m[k]] for k in (0,1)) for m in L[1:])<math.cos(math.radians(28)): out.append([*((v[L[0][0]]-c)*K*100),*((v[L[0][1]]-c)*K*100)])
    return np.round(np.array(out).reshape(-1,6))
mesh,parts,tri=[],[],0
for n,(s,k,at,g) in G.items():
    v,N,i=tess(s); c=(v.min(0)+v.max(0))/2; q=((v-c)*K*100).round(); assert abs(q).max()<32767,n; tri+=len(i)//3
    mesh.append({'p':enc(q,'<i2'),'n':enc((N*127).round(),'i1'),'i':enc(i,'<u2'),'e':enc(outline(v,N,i,c),'<i2')})
    d={'m':len(mesh)-1,'f':F[k],'name':n,'g':g,'at':[round(float(x),4) for x in at],'c':[round(float(x),4) for x in c]}
    if k=='sheet':
        e=np.ptp(v,axis=0); a=int(np.argmin(e)); gr=int(np.argmax(e)); th=np.eye(3)[a]; r=lambda q:[round(float(z),5) for z in q]
        d['w']={'g':r([*np.eye(3)[gr],1/K]),'t':r([*th,-e[a]/2]),'p':r([e[a],2,*rng.random(2)])}
    parts.append(d)
cam=[round(depth(t),3) for t in np.arange(0,THMAX+.51,.5)]
M={'alt':'A roller limit switch on a robot frame','outline':True,'mesh':mesh,'parts':parts,'k':K,'cam':cam,'thmax':THMAX,'P':P.tolist(),'L1':cad.L1,'NR':cad.NR,'A0':cad.A0,'C':cad.C,'DC':cad.DC,'hx':cad.hx,'LL':cad.LL,'H':cad.H,'AN':cad.AN,
 'wood':'data:image/webp;base64,'+base64.b64encode(open('birch.webp','rb').read()).decode()}
json.dump(M,open('model.json','w'),separators=(',',':'),default=float); print(len(parts),'parts',tri,'triangles',len(open('model.json').read())//1024,'KB')
