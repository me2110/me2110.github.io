"""Plywood pneumatic lever that lifts the same load on every stroke until the push force is too small."""
import math,numpy as np
from base import *
from old_cad import W,cyl,box
r=40; bx=math.sqrt(r*r-625); C=(bx,-207.); CORD=34.
front=box(-60,75,-235,60,-6,0).edges('|Z and >Y').fillet(12)
win=box(-34,58,-186,-30,-9,9).edges('|Z').fillet(10)                    # window, so the cylinder stays visible
front=front.cut(win).cut(cyl(3.2,-9,9)).cut(cyl(3.2,-9,9,*C)); front=front.cut(box(20,90,-30,80,-9,9).edges('|Z').fillet(8))
own={'front':(front,'sheet'),'deck':(box(-90,150,-247,-235,-20,72),'sheet'),'load':(cyl(35,39.5,62.5).union(cyl(35,-16.5,6.5)).edges().fillet(1.5).union(cyl(3,-19,65)),'load')}
own['deck']=(box(-90,150,-241,-235,-20,72),'sheet')
spc=lambda P,z0,z1:M(P,T(0,0,z0),SC(1,1,z1-z0))
def geo(x):
    Ls=182+x; q=math.hypot(*C); phi=math.degrees(math.atan2(C[1],C[0])+math.acos((r*r+q*q-Ls*Ls)/(2*r*q))); B_=(r*math.cos(d(phi)),r*math.sin(d(phi))); ca=math.atan2(B_[1]-C[1],B_[0]-C[0]); return phi,B_,ca,abs(C[0]*math.sin(ca)-C[1]*math.cos(ca))
def frame(x):
    f={}; p=lambda n,k,m:f.__setitem__(n,(k,m)); phi,B_,ca,_=geo(x); A=RZ(phi); O=T()
    p('deck','deck',T()); p('back','pl_wall',T(0,0,8)); p('front','front',T(0,0,44))
    for g in (-1,1): p(f'side{g}','pl_side',M(A,T(0,0,23+(7.5 if g>0 else -13.5)))); p(f'disc{g}','pl_disc',M(A,T(0,0,23+(1.5 if g>0 else -7.5)))); p(f'b{g}','b606',T(0,0,23+g*10.5))
    p('web','pl_web',M(A,T(0,0,23))); Pb=T(B_[0],B_[1],0); Q=T(*C,0)
    for i,(a,b) in enumerate(((8,9.5),(36.5,38))): p(f'sa{i}','spc',spc(O,a,b))
    p('o4','m6x55',T(0,0,44)); p('o5','m6nut',T(0,0,-3.2))
    for i,z in enumerate((19.25,26.75)): p(f'pb{i}','b606',M(Pb,T(0,0,z)))
    p('p4','m6x35',M(Pb,T(0,0,36.5))); p('p5','m6nut',M(Pb,T(0,0,4.3)))
    for i,(a,b) in enumerate(((8,15),(31,38))): p(f'sq{i}','spc',spc(Q,a,b))
    p('q4','m6x55',M(Q,T(0,0,44))); p('q5','m6nut',M(Q,T(0,0,-3.2)))
    k=M(T(C[0],C[1],23),RZ(math.degrees(ca)),T(141)); p('cb','cyl_body',k); p('cf','cyl_fit',k); p('cr','cyl_rod',M(k,T(x))); p('eye','rodeye',M(k,T(41+x),RZ(-90))); p('m8','m8nut',M(k,T(8+x),RY(90)))
    a=d(phi+33.7); e=(171*math.cos(a)+0,171*math.sin(a)); e=(168*math.cos(a),168*math.sin(a))
    p('load','load',T(e[0],e[1],0)); return f
def need(x,wt):
    phi,_,_,arm=geo(x); return (wt*168*math.cos(d(phi+33.7))+.7*100*math.cos(d(phi+30)))/arm
if __name__=='__main__':
    for x in range(0,51,10): print(x,round(need(x,1.4*9.81),1),end=' | ')
    n=16; fr=[frame(50*i/(n-1)) for i in range(n)]
    y=[f['load'][1][1,3] for f in fr]; print('load y',round(min(y)),round(max(y)),'x',round(max(f['load'][1][0,3] for f in fr)))
    import trimesh,sys
    def mesh(k,m):
        v,_,i=tess(own[k][0]) if k in own else lib(k); t=trimesh.Trimesh(v,i.reshape(-1,3),process=True); t.apply_transform(m); return t
    for F_ in (fr[0],fr[7],fr[-1]):
        mm={n:mesh(*F_[n]) for n in ('front','back','side1','side-1','web','load','cb','eye','deck','disc1')}; L=list(mm)
        for i,x in enumerate(L):
            for y in L[i+1:]:
                A,B2=mm[x],mm[y]
                if {x,y}=={'web','side1'} or {x,y}=={'web','side-1'} or (A.bounds[1]-.01<=B2.bounds[0]).any() or (B2.bounds[1]-.01<=A.bounds[0]).any(): continue
                try: v=trimesh.boolean.intersection([A,B2],engine='manifold',check_volume=False).volume
                except Exception as q: v=repr(q)[:80]
                if not isinstance(v,float) or v>2: print('touch',x,y,v)
    Scene(.8,own).pack(fr,n,'air.json')
