"""Solenoid alone, and a solenoid that releases a latch. The same 150 g load (1.5 N)."""
import math,sys,numpy as np
from base import *; import base
from old_cad import W,cyl,box,bolt,nut,ext,hull
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
A0,A1=-25.,20.; RL,LT,BL=62.,125.,42.; RT=60.
u=lambda r,a:np.array([r*math.cos(d(a)),r*math.sin(d(a))])
ro=u(RL,A0); nrm=u(1,A0+90); H=ro-nrm*RT; an=math.degrees(math.atan2(nrm[1],nrm[0]))
AN=np.array([-40.,-135.]); STOP=(-24.1,-21.5); SO=(22.,29.); SH=(H[0],H[1]-32)
bars=unary_union([hull(Point(-BL,0).buffer(7,48),Point(LT,0).buffer(7,48)),Point(0,0).buffer(13.5,64)])
lever=ext(bars,1.6,7.6).cut(cyl(8.5,0,9)).cut(cyl(3.1,0,9,RL,0)).cut(cyl(1.55,0,9,-BL,0)).cut(cyl(1.6,0,9,LT,0))
ri=RT+8.5; arc=lambda r,a,b:[tuple(u(r,t)) for t in np.linspace(a,b,24)]
hk=unary_union([Polygon(arc(ri+.15,an+5,an-32)+arc(ri+13,an-32,an+5)),hull(Point(*u(ri+6.5,an-27)).buffer(6.5,32),Point(0,0).buffer(9,48)),Point(0,0).buffer(13,64),hull(Point(0,0).buffer(6.4,48),Point(-25,-3).buffer(3.5,32))]).difference(Point(*u(RT,an)).buffer(9.3,48)).buffer(1.2).buffer(-1.2)
hook=ext(hk,11.2,17.2).cut(cyl(8.5,0,20)).cut(cyl(1.1,0,20,-25,-3))
for z in ((10,13.2),(15.2,18)): hook=hook.cut(cyl(8.5,*z,-25,-3))      # 2 mm tongue, fits the 2.4 mm slot in the plunger
hook=hook.cut(box(-32,-20.5,.55,3,10,18))
# printed stop under the plunger: origin is the middle of the shelf top, against the wall
stopbr=box(-10,10,-20,0,0,4).union(box(-10,10,-4,0,0,24)).edges('|Y and >Z').fillet(3)
stopbr=stopbr.cut(box(-11,11,-1.2,1,-1,4.4))
for x in (-6,6): stopbr=stopbr.cut(cyl(1.6,-1,5,x,-13))
stopc=stopbr.cut(W('XZ',origin=(0,1,14.2)).circle(1.6).extrude(8))       # hole for the cord, smaller than the plunger
def strap(a,b): 
    s=ext(hull(Point(*a).buffer(9,48),Point(*b).buffer(9,48)),24.6,30.6)
    for q in (a,b): s=s.cut(cyl(3.1,20,40,*q))
    return s
wall=box(-62,86,-148,50,-6,0).edges('|Z and >Y').fillet(10)
for q in ((0,0),H,STOP,SO,SH): wall=wall.cut(cyl(3.1,-9,9,*q))
plain=box(-62,86,-148,50,-6,0).edges('|Z and >Y').fillet(10)
own={'stopl':(stopbr,'printed'),'stopc':(stopc,'printed'),'plain':(plain,'sheet'),'wall':(wall,'sheet'),'deck':(box(-78,146,-154,-148,-42,42),'sheet'),'brace':(W('YZ',origin=(-30,0,0)).polyline([(-148,-6),(10,-6),(0,-14),(-140,-42),(-148,-42)]).close().extrude(6),'sheet'),
 'lever':(lever,'sheet'),'hook2':(hook,'sheet'),'s1':(strap((0,0),SO),'sheet'),'s2':(strap(H,SH),'sheet'),'so':(cyl(5,0,24.6).cut(cyl(3.1,-1,30)),'printed'),
 'sp':(cyl(4.6,0,1),'printed'),'stp':(cyl(5,0,9.5),'printed'),'pinb':(cyl(1.5,-8,8).union(cyl(3,8,10)),'bought'),
 'band':(box(0,1,-2.4,-1.5,-1.3,1.3).union(box(0,1,1.5,2.4,-1.3,1.3)).union(box(0,.03,-2.4,2.4,-1.3,1.3)).union(box(.97,1,-2.4,2.4,-1.3,1.3)),'band'),
 'load':(cyl(13,-18,18).edges().fillet(1.5).rotate((0,0,0),(1,0,0),90).union(cyl(2,0,6).rotate((0,0,0),(1,0,0),-90).translate((0,17,0))),'load'),'cord':(cyl(.8,0,1).rotate((0,0,0),(1,0,0),90),'cord')}
spc=lambda P,z0,z1:M(P,T(0,0,z0),SC(1,1,z1-z0))
def solenoid(f,tag,P,gap):                          # P is the plunger pin at rest in the seated direction: body above, gap to travel
    S=M(P,T(0,18.26+gap,14.2),RX(90)); 
    return S
G0=5.5; YF=-3+18.26+G0; rr=math.hypot(25,3)
turn=lambda t:(math.degrees(math.asin((-3+t)/rr)-math.asin(-3/rr)))
def latch(t,a):
    """t is the plunger travel, a the lever angle"""
    f={}; p=lambda n,k,m:f.__setitem__(n,(k,m)); A=RZ(a); h=T(H[0],H[1],0); Q=M(h,RZ(-turn(t)))
    p('wall','wall',T()); p('deck','deck',T()); p('brace','brace',T()); p('lever','lever',A)
    p('o1','b606',T(0,0,4.6)); p('o2','sp',spc(T(),0,1.6)); p('o3','sp',spc(T(),7.6,24.6)); p('o4','m6x50',T(0,0,30.6)); p('o5','m6nut',T(0,0,-11.2)); p('s1','s1',T()); p('s2','s2',T())
    for n,q in (('so',SO),('sh',SH)): X=T(*q,0); p(n+'1','so',X); p(n+'2','m6x50',M(X,T(0,0,30.6))); p(n+'3','m6nut',M(X,T(0,0,-11.2)))
    X=M(A,T(RL,0,0)); p('r1','sp',spc(X,7.6,11.2)); p('r2','b606',M(X,T(0,0,14.2))); p('r3','m6x16',M(X,T(0,0,17.2))); p('r4','m6nut',M(X,T(0,0,-3.6)))
    p('hook','hook2',Q); p('h1','b606',M(h,T(0,0,14.2))); p('h2','sp',spc(h,0,11.2)); p('h3','sp',spc(h,17.2,24.6)); p('h4','m6x50',M(h,T(0,0,30.6))); p('h5','m6nut',M(h,T(0,0,-11.2)))
    S=M(h,T(-25,YF,14.2),RX(90)); g=G0-t; p('coil','ss_body',S); p('c2','ss_nut',M(S,T(0,0,1.7))); p('c3','ss_pin',M(S,T(0,0,g),RZ(90))); p('c4','solbr_s',M(h,T(-25,YF-4,0))); p('c5','m2pin',M(h,T(-25,YF-18.26-g,14.2)))
    for x in (-7,7): p(f'c6{x}','m3x12',M(h,T(-25+x,YF-22,4)))
    X=M(h,T(-25,-6.6,0)); p('ps','stopl',X)
    for x in (-6,6): p(f'ps{x}','m3x12',M(X,T(x,-13,4)))
    X=T(*STOP,0); p('st','stp',X); p('st2','m6x16',M(X,T(0,0,9.5)))
    e=M(A,T(-BL,0,0))[:3,3]; p('b0','pinb',M(A,T(-BL,0,8))); p('b9','pinb',T(*AN,8)); v=e[:2]-AN; l=np.linalg.norm(v)
    for i,z in enumerate((9.3,12.6)): p(f'bd{i}','band',M(T(*AN,z),RZ(math.degrees(math.atan2(v[1],v[0]))),T(-2.2),SC(l+4.4,1,1)))
    e=M(A,T(LT,0,0))[:3,3]; p('ld0','pinb',M(A,T(LT,0,8))); p('cord','cord',M(T(e[0],e[1],12),SC(1,22,1))); p('load','load',T(e[0],e[1]-22-22,12))
    return f
XD=30.
def direct(t):
    f={}; p=lambda n,k,m:f.__setitem__(n,(k,m)); gap=12.7-t; Y=-20.; S=M(T(XD,Y,14.2),RX(90)); pin=Y-18.26-gap
    p('wall','plain',T()); p('deck','deck',T()); p('brace','brace',T())
    p('coil','ss_body',S); p('c2','ss_nut',M(S,T(0,0,1.7))); p('c3','ss_pin',M(S,T(0,0,gap),RZ(90))); p('c4','solbr_s',T(XD,Y-4,0)); p('c5','m2pin',T(XD,pin,14.2))
    for x in (-7,7): p(f'c6{x}','m3x12',T(XD+x,Y-22,4))
    X=T(XD,pin-3.4,0); p('ps','stopc',X)
    for x in (-6,6): p(f'ps{x}','m3x12',M(X,T(x,-13,4)))
    p('cord','cord',M(T(XD,pin,14.2),SC(1,22,1))); p('load','load',T(XD,pin-44,14.2)); return f
FPS=30; N=102; ON=.5
ease=lambda x:max(0,min(1,x))
def state(i):
    s=i/FPS; pt=5.5*ease((s-ON)/.28)**2 if s<2.3 else 5.5*(1-ease((s-2.3)/.25)); q=s-ON-.24; a=A0
    if q>0: a=A0+(A1-A0)*ease(q/.75)**1.7; 
    if q>.75: k=q-.75; a=A1-3.2*abs(math.sin(k*13))*math.exp(-k*5)
    return pt,a
if __name__=='__main__':
    if 'clash' in sys.argv:
        from itertools import combinations
        import cadquery as cq
        def place(k,m,P): 
            o=own[k][0].val(); a=math.degrees(math.atan2(m[1,0],m[0,0])); return o.rotate((0,0,0),(0,0,1),a).translate(tuple(map(float,m[:3,3])))
        ok=[k for k in own if k not in('band','cord','sp')]
        for t,a in ((0,A0),(5.5,A0),(5.5,-5),(5.5,A1),(0,A1)):
            f=latch(t,a); Q={n:place(k,m,0) for n,(k,m) in f.items() if k in ok}; Q['roller']=cq.Workplane('XY').circle(8.5).extrude(6).translate((0,0,11.2)).val().translate((*map(float,u(RL,a)),0)); Q['solbody']=box(H[0]-34.5,H[0]-15.5,H[1]+YF-9.7,H[1]+YF+39.1,4.7,23.7).val()
            py=H[1]+YF-18.26-(G0-t); px=H[0]-25
            Q['plunger']=cq.Workplane('XZ',origin=(px,py+20,14.2)).circle(3.2).extrude(23.3).cut(box(px-5,px+5,py-9,py+3.8,13,15.4)).val()
            Q['solbr']=box(px-12.5,px+12.5,H[1]+YF-28,H[1]+YF,0,4).val()
            for x,y in combinations(Q,2):
                v=Q[x].intersect(Q[y]).Volume()
                if v>1 and {x,y}!={'plunger','solbody'}: print(t,a,x,y,round(v,1))
        sys.exit()
    print('H',H,'hook turn',turn(5.5),'load raised',LT*(math.sin(d(A1))-math.sin(d(A0))))
    for a in (A0,-5,A1):
        e=u(-BL,a); v=AN-e; l=np.linalg.norm(v); Fb=2*10*(l-89)/89; tq=abs(e[0]*v[1]-e[1]*v[0])/l*Fb; print(a,'band mm',round(l),'N',round(Fb,1),'torque',round(tq),'needed',round(1.47*LT*math.cos(d(a))+20))
    st=[state(i) for i in range(N)]; sc=Scene(1.25,own)
    sc.pack([latch(*q) for q in st],FPS,'latch.json'); sc.pack([direct(0) for _ in range(2)],FPS,'direct.json')
    json.dump([round(LT*(math.sin(d(a))-math.sin(d(A0))),1) for _,a in st],open('raise.json','w'))
