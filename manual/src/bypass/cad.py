"""Limit switch with a plain bypass lever. Units mm. x points at the wall, y is up, z is across. Frame front face at x 0, deck top at y 0."""
import math,cadquery as cq,numpy as np
from shapely.geometry import Polygon,Point
from shapely.affinity import rotate,translate
from old_cad import W,cyl,box,bolt,nut,ext,hull
d=math.radians
A0,A1=-55.,-82.; L1=44.; NR=6.; R=38.; HALF=9.; RR=2.4; RISE=3.6; RA=108.       # lever angle at rest and flush, lower length, upper length, half width, roller, roller direction
THMAX=A0-A1; P=np.array([-NR-L1*math.cos(d(A1)),58.])
# the bar along +y from the pivot, then turned to its rest angle. The corner that meets the roller is beveled
bar=Polygon([(-HALF,0),(-HALF,40),(HALF,40),(HALF,0)]).intersection(Point(0,0).buffer(R,256)).difference(Polygon([(HALF+.1,R-9.5),(HALF+.1,R+5),(HALF-6.5,R+5),(HALF-6.5,R-1.4)]))
low=hull(Point(0,0).buffer(HALF,64),Point(0,-L1).buffer(NR,64))
prof=rotate(bar.union(low).union(Point(0,0).buffer(11,96)),A0+90,origin=(0,0))
rx=(R+RR)*math.cos(d(RA)); ry=(R+RR)*math.sin(d(RA))-RISE            # free roller center, from the pivot. The switch is above and is pressed up
def depth(th):
    """how far the lever lifts the roller. Below 0 there is a gap"""
    q=rotate(prof,-th,origin=(0,0)); lo,hi=-12,12
    for _ in range(34):
        m=(lo+hi)/2
        if Point(rx+(math.sqrt(16.3**2+7.1**2-(7.1-m)**2)-16.3 if m>0 else 0),ry+m).distance(q)>=RR: hi=m
        else: lo=m
    return hi
ZC=-11.15; ZN=8.; G={}
def add(n,s,k,at=(0,0,0),g='robot'): G[n]=(s,k,at,g)
u=lambda r,a,o=0:(r*math.cos(d(a))-o*math.sin(d(a)),r*math.sin(d(a))+o*math.cos(d(a)))
UP=A0+180; S=u(22,UP,HALF+5.05); H=u(27,UP); AN=(-44.,26.); PIN=H
A=lambda q:(P[0]+q[0],P[1]+q[1])
add('deck',box(-92,-6,-6,0,-50,26),'sheet'); add('stop',box(-6,0,-24,6,-50,26).edges('|X').fillet(4),'sheet'); add('wall',box(0,8,-30,84,-50,26),'wall',g='wall')
# switch, in its own frame: roller center free at the origin, the press direction is +y
fy=8.1; hx=-16.3
SH=((-15.,fy+3.),(7.1,fy+13.4)); sw=box(-17.9,9.9,fy,fy+15.9,-5.15,5.15).edges('|Z').chamfer(.6)
for x,y in SH: sw=sw.cut(cyl(1.6,-9,9,x,y))
for x in (-13,-4,5): sw=sw.union(box(x-2.4,x+2.4,fy+15.9,fy+23,-.4,.4))
sw=sw.union(box(-9,-7,fy-1.6,fy,-1.5,1.5)); LL=math.hypot(16.3,7.1)
C=(P[0]+rx,P[1]+ry)
chk=box(-76,-7,0,C[1]+fy+24,ZC-6,ZC).edges('|Z and >Y').fillet(10)
for q in ((0,0),S): chk=chk.cut(cyl(3.15,-30,0,*A(q)))
chk=chk.cut(cyl(1.6,-30,0,*A(AN)))
for x,y in SH: chk=chk.cut(W('XY',origin=(C[0]+x,C[1]+y,-30)).slot2D(7,3.4,90).extrude(30))
add('cheek',chk,'sheet'); add('pack',box(C[0]-18.5,C[0]+10.5,C[1]+fy+.6,C[1]+fy+17,ZC,-5.15).cut(cyl(1.7,-20,0,C[0]+SH[0][0],C[1]+SH[0][1])).cut(cyl(1.7,-20,0,C[0]+SH[1][0],C[1]+SH[1][1])),'sheet')
add('brace',W('YZ',origin=(-70,0,0)).polyline([(0,ZC-6),(70,ZC-6),(62,ZC-13),(8,-48),(0,-48)]).close().extrude(6),'sheet')
strap=ext(hull(Point(*A((0,0))).buffer(8.5,48),Point(*A(S)).buffer(8.5,48)),ZN,ZN+6)
for q in ((0,0),S): strap=strap.cut(cyl(3.15,0,30,*A(q)))
add('outer',strap,'sheet')
for n,q in (('p',(0,0)),('s',S)): add('bolt_'+n,bolt(40),'steel',(*A(q),ZN+6)); add('nut_'+n,nut(10,5,3),'steel',(*A(q),ZC-11))
add('tube_s',cyl(5,ZC,ZN).cut(cyl(3.1,-20,20)),'printed',(*A(S),0)); add('sp_near',cyl(4.6,3,ZN).cut(cyl(3.1,0,20)),'printed',(*A((0,0)),0)); add('sp_far',cyl(4.6,ZC,-3).cut(cyl(3.1,-20,0)),'printed',(*A((0,0)),0))
add('anchor',cyl(3.4,0,3).union(cyl(1.5,-24,0)),'steel',(*A(AN),8)); add('ansp',cyl(3.2,ZC,3.4).cut(cyl(1.55,-20,20)),'printed',(*A(AN),0))
add('lever',ext(prof,-3,3).cut(cyl(8.5,-5,5)).cut(cyl(1.55,-5,5,*H)),'sheet',(*P,0),'lever')
add('brg',cyl(8.5,-3,3).cut(cyl(3,-5,5)).cut(cyl(7.2,2.5,4).cut(cyl(4.4,2,5))),'steel',(*P,0),'lever')
add('pin',cyl(3,0,2).union(cyl(1.5,-14,0)).translate((*H,7.2)),'steel',(*P,0),'lever')
add('band',box(0,1,-2.6,-1.6,-1.2,1.2).union(box(0,1,1.6,2.6,-1.2,1.2)).union(box(0,.04,-2.6,2.6,-1.2,1.2)).union(box(.96,1,-2.6,2.6,-1.2,1.2)),'band',(0,0,5.3),'band')
add('sw',sw,'kit',(*C,0),'switch')
for i,(x,y) in enumerate(SH): add(f'ss{i}',bolt(30,2.75,3,1.5,1.25).translate((x,y,5.15)),'steel',(*C,0),'switch')
add('blade',box(-1,LL-2.8,-.2,.2,-3.1,3.1).union(box(LL-3.8,LL+1.6,-1.2,.2,-3.1,-2.5)).union(box(LL-3.8,LL+1.6,-1.2,.2,2.5,3.1)).union(cyl(.8,-3.1,3.1,LL,0)),'steel',(*C,0),'blade')
add('rol',cyl(RR,-2.3,2.3).cut(cyl(.8,-5,5)),'red',(*C,0),'roller')
# direct contact: the same switch, turned so the roller leads
DC=(7.1,33.)
add("dcheek",box(-76,0,0,56,ZC-6,ZC).edges("|Z and >Y").fillet(8).cut(box(-6.02,1,-1,6.02,-20,0)).cut(cyl(1.7,-30,0,DC[0]-SH[0][1],DC[1]+SH[0][0])).cut(cyl(1.7,-30,0,DC[0]-SH[1][1],DC[1]+SH[1][0])),"sheet")
if __name__=='__main__':
    print('thmax',THMAX,'P',P,'C',C,'tip',P[0]+L1*math.cos(d(A0))+NR,'solids',[n for n,g in G.items() if g[0].solids().size()!=1])
    for t in range(0,28): print(t,round(depth(t),2),round(P[0]+L1*math.cos(d(A0-t))+NR,1),end=' | ')
