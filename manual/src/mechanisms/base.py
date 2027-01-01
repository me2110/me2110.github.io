"""Shared packer: parts from the Mechanical concepts library or from CadQuery, and baked motion for studio3d.js. mm in, model units out."""
import json,base64,math,os,numpy as np
LIB=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'library.json')))
d=math.radians
def T(x=0,y=0,z=0): a=np.eye(4); a[:3,3]=x,y,z; return a
def R(ax,t):
    c,s=math.cos(d(t)),math.sin(d(t)); a=np.eye(4); i,j=[(1,2),(2,0),(0,1)][ax]; a[i,i]=a[j,j]=c; a[i,j]=-s; a[j,i]=s; return a
RX,RY,RZ=(lambda t:R(0,t)),(lambda t:R(1,t)),(lambda t:R(2,t))
def SC(x,y,z): return np.diag([x,y,z,1.])
def M(*a):
    o=np.eye(4)
    for q in a: o=o@q
    return o
def color(h): return [round(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4,4) for v in (int(h[i:i+2],16)/255 for i in (1,3,5))]
F={'sheet':[*color('#E0C493'),0,.36,.6],'printed':[*color('#2F6FC4'),0,.3,.6],'bought':[*color('#CED1D6'),1,.22,0],'kit':[*color('#3F4146'),.2,.32,.6],'load':[*color('#D8402F'),0,.3,.6],'band':[*color('#C2521A'),0,.6,.15],'cord':[*color('#23282E'),0,.6,.1]}
enc=lambda a,t:base64.b64encode(np.array(a,t).tobytes()).decode()
B=lambda s,t:np.frombuffer(base64.b64decode(s),t)
def lib(n):
    p=LIB[n]; N=B(p['n'],'i1').reshape(-1,3).astype(float); return B(p['v'],'<u2').reshape(-1,3)*p['s']+np.array(p['o']),N/np.linalg.norm(N,axis=1,keepdims=True).clip(1e-9),B(p['i'],'<u4' if p['w'] else '<u2').astype(int)
def tess(s):
    from OCP.BRep import BRep_Tool; from OCP.TopLoc import TopLoc_Location; from OCP.BRepMesh import BRepMesh_IncrementalMesh; from OCP.BRepGProp import BRepGProp_Face; from OCP.gp import gp_Pnt,gp_Vec
    V,N,I=[],[],[]; sh=s.val(); BRepMesh_IncrementalMesh(sh.wrapped,.08,False,.25,False)
    for f in sh.Faces():
        l=TopLoc_Location(); t=BRep_Tool.Triangulation_s(f.wrapped,l); tr=l.Transformation(); k=len(V); g=BRepGProp_Face(f.wrapped)
        for i in range(1,t.NbNodes()+1):
            p=t.Node(i).Transformed(tr); uv=t.UVNode(i); q,n=gp_Pnt(),gp_Vec(); g.Normal(uv.X(),uv.Y(),q,n); m=n.Magnitude() or 1
            V.append((p.X(),p.Y(),p.Z())); N.append((n.X()/m,n.Y()/m,n.Z()/m))
        rev=f.wrapped.Orientation().name.endswith('REVERSED')
        for i in range(1,t.NbTriangles()+1):
            a,b,c=t.Triangle(i).Get(); I+=[k+a-1,k+c-1,k+b-1] if rev else [k+a-1,k+b-1,k+c-1]
    return np.array(V),np.array(N),np.array(I)
def outline(v,U,ix,c,K):
    t=ix.reshape(-1,3); _,w=np.unique((v*2000).round().astype(int),axis=0,return_inverse=True); w=w.ravel(); D={}
    for a,b in ((0,1),(1,2),(2,0)):
        for p,q in zip(t[:,a],t[:,b]):
            x,y=w[p],w[q]
            if x!=y: D.setdefault((x,y) if x<y else (y,x),[]).append((p,q) if x<y else (q,p))
    return np.round(np.array([[*((v[L[0][0]]-c)*K*100),*((v[L[0][1]]-c)*K*100)] for L in D.values() if len(L)>1 and min(max(U[L[0][k]]@U[m[k]] for k in (0,1)) for m in L[1:])<math.cos(d(28))]).reshape(-1,6))
class Scene:
    """frames is a list of dicts: unique name -> (mesh name, 4x4). The set of names must not change."""
    def __init__(s,K,own): s.K=K; s.own=own
    def pack(s,frames,fps,out):
        K=s.K; rng=np.random.default_rng(6); names=list(frames[0]); keys=sorted({frames[0][n][0] for n in names}); mesh,cen,kind,wood=[],{},{},{}; tri=0
        for k in keys:
            if k in s.own: v,N,i=tess(s.own[k][0]); kind[k]=s.own[k][1]
            else: v,N,i=lib(k); kind[k]=LIB[k]['k']
            c=(v.min(0)+v.max(0))/2; cen[k]=c; q=((v-c)*K*100).round(); assert abs(q).max()<32767,(k,abs(q).max()); tri+=len(i)//3; w=len(v)>65535
            e=outline(v,N,i,c,K) if kind[k] not in('band','cord') else np.zeros((0,6))
            mesh.append({'p':enc(q,'<i2'),'n':enc((N*127).round(),'i1'),'i':enc(i,'<u4' if w else '<u2'),**({'e':enc(e,'<i2')} if len(e) else {})})
            if kind[k]=='sheet':
                z=np.ptp(v,axis=0); a=int(np.argmin(z)); g=int(np.argmax(z)); wood[k]={'g':[*np.eye(3)[g].tolist(),round(1/K,5)],'t':[*np.eye(3)[a].tolist(),round(-z[a]/2,4)],'s':round(float(z[a]),3)}
        parts,at=[],{}
        for j,n in enumerate(names):
            k=frames[0][n][0]; p={'m':keys.index(k),'f':F[kind[k]],'name':n}
            if k in wood: w=wood[k]; p['w']={'g':w['g'],'t':w['t'],'p':[w['s'],2,*[round(float(x),3) for x in rng.random(2)]]}
            parts.append(p); L=[]
            for f in frames: m=f[n][1]; A=m[:3,:3]; L.append([round(float(x),3) for x in (*A.T.ravel(),*((A@cen[k]+m[:3,3])*K))])
            at[j]=L[0] if all(q==L[0] for q in L) else [x for q in L for x in q]
        J={'outline':True,'mesh':mesh,'parts':parts,'k':K,'track':{'every':len(frames)/fps,'n':len(frames),'at':at}}
        t=json.dumps(J,separators=(',',':')); open(out,'w').write(t); print(out,len(parts),'parts',tri,'triangles',len(t)//1024,'KB',len(frames)/fps,'s')
