"""Universal solenoid mount, copied from Mechanical concepts. Plunger axis +z, seat face at z 0, base on the plane y 0."""
import cadquery as cq
from old_cad import box,cyl
X=lambda r,a,b,y=0,z=0:cq.Workplane("YZ",origin=(a,y,z)).circle(r).extrude(b-a)
Y=lambda r,a,b,x=0,z=0:cq.Workplane("XZ",origin=(x,b,z)).circle(r).extrude(b-a)
Z=lambda r,a,b,x=0,y=0:cyl(r,a,b,x,y)
# w half width, H axis height, t seat wall, nr neck hole radius, zp pin, ze end of the seated plunger, g start gap, pr plunger radius, sl half slot, tt half tongue, r pin hole, hz screw rows
SM={'s':dict(w=13,H=14,t=4,nr=6.15,zp=18.26,ze=21.56,g=6,pr=3.18,sl=1.6,tt=1,r=1.15,hz=(15.5,21.8)),
    'l':dict(w=18,H=17.5,t=5,nr=9.7,zp=20.09,ze=24.05,g=8,pr=5.55,sl=2.8,tt=2.2,r=1.6,hz=(17.5,27))}
def mount(w,H,t,nr,zp,ze,g,pr,sl,tt,r,hz):
    L=ze+g                                                           # inner face of the stop wall
    top=H+pr+3.5; s=box(-w,w,0,4,0,L+5).union(box(-w,w,0,H+nr+4,0,t)).union(box(-pr-4.5,pr+4.5,0,top,L,L+5))
    for q in (-w,w-2.5): s=s.union(cq.Workplane('YZ',origin=(q,0,0)).polyline([(4,t),(H+nr,t),(4,t+7)]).close().extrude(2.5))      # gussets
    s=s.cut(Z(nr,-1,t+1,0,H)).cut(box(-sl,sl,H-pr-1,top+1,L-1,L+6))      # neck hole, slot for the tongue
    for x in (3.8-w,w-3.8):
        for z in hz: s=s.cut(Y(1.7,-1,5,x,z))
    return s
