"""Limit switch with a bypass lever. Units mm. x points at the wall, y is up, z is across. Frame front face at x 0, deck top at y 0.
The lever and the switch roller are placed by pose(th, back). th is the lever turn in degrees, 0 at rest."""
import math,cadquery as cq,numpy as np
from shapely.geometry import Polygon,Point,LineString
from shapely.ops import unary_union
W=cq.Workplane
P=np.array([-18.,76.]); R=42.; RISE=3.6; RR=2.4; LV=math.hypot(7.1,16.3); B0,B1=9.5,31.; N0=(29.,-52.); NR=5.
THMAX=math.degrees(math.acos((-NR-P[0])/math.hypot(*N0)))-math.degrees(math.atan2(-N0[1],N0[0]))
THMAX=abs(THMAX); XF=-(R+RR-RISE)       # free roller center, from the pivot
S,Tp=(-18.,-20.),(-12.,23.); WB=[(-33.,-14.),(-24.,-3.)]
def pol(r,b): return (-r*math.cos(math.radians(b)),-r*math.sin(math.radians(b)))
def hull(*q): return unary_union(q).convex_hull
hub=Point(0,0).buffer(14,64)
sector=Polygon([pol(34.5,-3.5)]+[pol(R,b) for b in np.linspace(B0,B1,40)]+[(-18,-15),(0,-10),(0,13)])
arm=hull(Point(0,0).buffer(9,64),Point(*N0).buffer(NR,48))
prof=unary_union([hub,sector,arm]).buffer(-.01).buffer(.01)
prof=prof.buffer(3,32).buffer(-3,32) .union(prof)                 # fillets in the inside corners
prof=prof.difference(Point(*S).buffer(5.02,64))
prof=prof.simplify(.01)
def rot2(p,th): a=math.radians(-th); return (p[0]*math.cos(a)-p[1]*math.sin(a),p[0]*math.sin(a)+p[1]*math.cos(a))
from shapely.affinity import rotate
def press(th,back=0.):
    """how far the lever pushes the roller in, along x. back moves the switch away from the lever"""
    q=rotate(prof,-th,origin=(0,0)); x0=XF-back; lo,hi=0,20
    Y=lambda m: math.sqrt(max(0,LV*LV-(7.1-m-min(0,back))**2))-16.3 if m+min(0,back)>0 else 0.   # the roller follows the arc of its own lever
    if Point(x0,0).distance(q)>=RR: return 0.
    for _ in range(30):
        m=(lo+hi)/2
        if Point(x0-m,Y(m)).distance(q)>=RR: hi=m
        else: lo=m
    return hi
def ext(poly,z0,z1):
    return W('XY',origin=(0,0,z0)).polyline(list(poly.exterior.coords)[:-1]).close().extrude(z1-z0)
def cyl(r,z0,z1,x=0,y=0): return W('XY',origin=(x,y,z0)).circle(r).extrude(z1-z0)
def box(a,b,c,d,e,f): return W('XY').box(b-a,d-c,f-e,centered=False).translate((a,c,e))
def bolt(L,hd=5.,hh=6.,r=3.,hx=2.5): return cyl(hd,0,hh).edges('>Z').fillet(.6).cut(W('XY',origin=(0,0,hh-3)).polygon(6,hx*2.3).extrude(4)).union(cyl(r,-L,0))   # head on +z
def nut(af,h,r): return W('XY').polygon(6,af/math.cos(math.pi/6)).circle(r).extrude(h)
ZC=-11.15; ZN=11.                            # inner faces of the back plate and the outer plate
xr=P[0]+XF; face=xr-8.1; HY=(P[1]-17.9,P[1]+9.9); SH=[(face-3.,HY[0]+2.9),(face-13.4,HY[0]+25.)]     # V7 body, screw holes on the diagonal
A=lambda q:(P[0]+q[0],P[1]+q[1])
def slot(s,x,y,z0,z1): return s.cut(W('XY',origin=(x-.5,y,z0)).slot2D(3.4+4.5,3.4,0).extrude(z1-z0))
G={}
def add(n,s,k,at=(0,0,0),g='robot'): G[n]=(s,k,at,g)
add('deck',box(-112,-6,-6,0,-60,32).cut(box(-85,-65,-7,1,-17.15,-11.15)).cut(box(-40,-20,-7,1,-17.15,-11.15)),'sheet')
add('stop',box(-6,0,-28,8,-60,32).edges('|X').fillet(5),'sheet')
chk=box(-94,-7,0,112,ZC-6,ZC).edges('|Z and >Y').fillet(12).union(box(-84.9,-65.1,-6,0,ZC-6,ZC)).union(box(-39.9,-20.1,-6,0,ZC-6,ZC))
for q in ((0,0),S,Tp): chk=chk.cut(cyl(3.15,-30,0,*A(q)))
for x,y in SH: chk=slot(chk,x,y,-30,0)
add('cheek',chk,'sheet')
for i,x in enumerate((-90,-30)): add(f'brace{i}',W('YZ',origin=(x,0,0)).polyline([(0,ZC-6),(70,ZC-6),(62,ZC-14),(8,-56),(0,-56)]).close().extrude(6),'sheet')
pk=box(face-17,face-.6,HY[0]-1,HY[1]+1,ZC,-5.15)
for x,y in SH: pk=slot(pk,x,y,-30,0)
add('pack',pk,'sheet')
op=hull(*[Point(*A(q)).buffer(9.5,48) for q in ((0,0),S,Tp)])
o=ext(op,ZN,ZN+6)
for q in ((0,0),S,Tp): o=o.cut(cyl(3.15,0,30,*A(q)))
add('outer',o,'sheet')
for n,q in (('p',(0,0)),('s',S),('t',Tp)):
    add('bolt_'+n,bolt(45),'steel',(*A(q),ZN+6)); add('nut_'+n,nut(10,5,3),'steel',(*A(q),ZC-6-5))
add('sp_near',cyl(4.6,3,ZN).cut(cyl(3.1,0,20)),'printed',(*A((0,0)),0)); add('sp_far',cyl(4.6,ZC,-3).cut(cyl(3.1,-20,0)),'printed',(*A((0,0)),0))
for n,q in (('s',S),('t',Tp)): add('tube_'+n,cyl(5,ZC,ZN).cut(cyl(3.1,-20,20)),'printed',(*A(q),0))
lv=ext(prof,-3,3).cut(cyl(8.5,-5,5))
for x,y in WB: lv=lv.cut(cyl(3.1,-5,5,x,y))
add('lever',lv,'sheet',(*P,0),'lever')
add('brg',cyl(8.5,-3,3).cut(cyl(3,-5,5)).cut(cyl(7.2,2.5,4).cut(cyl(4.4,2,5))).cut(cyl(7.2,-4,-2.5).cut(cyl(4.4,-5,0))),'steel',(*P,0),'lever')
for i,(x,y) in enumerate(WB):
    add(f'wb{i}',bolt(12).translate((x,y,3)),'steel',(*P,0),'lever'); add(f'wn{i}',nut(10,5,3).translate((x,y,-8)),'steel',(*P,0),'lever')
sw=box(face-15.9,face,*HY,-5.15,5.15).edges('|Z').chamfer(.6)
for x,y in SH: sw=sw.cut(cyl(1.6,-9,9,x,y))
for y in (HY[0]+5,HY[0]+14,HY[0]+23): sw=sw.union(box(face-23,face-15.9,y-2.4,y+2.4,-.4,.4))
sw=sw.union(box(face,face+1.6,P[1]-9,P[1]-7,-1.5,1.5))
add('sw',sw,'kit',g='switch')
for i,(x,y) in enumerate(SH): add(f'ss{i}',bolt(30,2.75,3,1.5,1.25),'steel',(x,y,5.15),'switch'); add(f'sn{i}',nut(5.5,2.4,1.5),'steel',(x,y,ZC-6-2.4),'switch')
HG=(face+1.,P[1]-16.3); LL=math.hypot(xr-HG[0],16.3)
add('blade',box(-1,LL-2.8,-.2,.2,-3.1,3.1).union(box(LL-3.8,LL+1.6,-1.2,.2,-3.1,-2.5)).union(box(LL-3.8,LL+1.6,-1.2,.2,2.5,3.1)).union(cyl(.8,-3.1,3.1,LL,0)),'steel',(*HG,0),'blade')
add('rol',cyl(RR,-2.3,2.3).cut(cyl(.8,-5,5)),'red',(xr,P[1],0),'roller')
add('wall',box(0,8,-34,100,-60,32),'wall',g='wall')
# the mistake: the same switch on a small upright, level with the front of the frame, hit head on
DX=5.9-face; DY=30-P[1]
add('dcheek',box(-94,-7,0,72,ZC-6,ZC).edges('|Z and >Y').fillet(10).union(box(-84.9,-65.1,-6,0,ZC-6,ZC)).union(box(-39.9,-20.1,-6,0,ZC-6,ZC)).cut(cyl(1.7,-30,0,SH[0][0]+DX,SH[0][1]+DY)).cut(cyl(1.7,-30,0,SH[1][0]+DX,SH[1][1]+DY)),'sheet')
def pose(th,back=0.):
    s=press(th,back); d=P[1]-HG[1]; xb=xr-back-s; a=math.atan2(d,xb-(HG[0]-back))
    return {'lever':(th,),'s':s}
if __name__=='__main__':
    print('thmax',round(THMAX,2),'lever area cm2',round(prof.area/100,1),'blade',round(LL,2),'solids',[n for n,g in G.items() if g[0].solids().size()!=1])
    for t in range(0,18): print(t,round(press(t),2),end=' | ')
    print()
    # gravity return: plywood 680 kg/m3, M6 x 12 button bolt and nut about 7.5 g together
    c=prof.difference(Point(0,0).buffer(8.5)).centroid; m=prof.difference(Point(0,0).buffer(8.5)).area*6*680e-9
    for t in (0,THMAX):
        x=rot2((c.x,c.y),t)[0]*m+sum(rot2(w,t)[0]*.0075 for w in WB); print('return torque N mm',round(-x*9.81,2),'lever g',round(m*1000,1))
