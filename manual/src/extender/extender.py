"""Two-stage plywood extender with one continuous cord. mm. x is the travel direction, y is up, z comes toward the viewer.
Planes: base 0..6, stage 1 10..16, stage 2 20..26, cord 23. s is x measured from the front of a stage."""
import math,json,sys,os,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HERE,HERE+'/../mechanisms',HERE+'/../bypass']
import base
from base import *
from old_cad import W,cyl,box,ext,hull
from shapely.geometry import Polygon,Point,box as sb
from shapely.ops import unary_union
F1,F2=66.,76.                     # front of stage 1 and 2, retracted
T1,T2,TRIP=80.,120.,68.           # travel, and the stage 1 travel at which the switch closes
SP=(-190.,63.); P0=(-7.,66.); Q0=(-35.,66.); P1=(-231.,52.); Q1=(-203.,52.); P2=(-7.,38.); Q2=(-35.,38.); RP=7.; RS=10.
CORN=-226.; XR=F1+CORN+TRIP+1.49; YR=-31.      # flag corner, free roller center
circ=lambda p,r:Point(*p).buffer(r,48)
rnd=lambda g,r:g.buffer(r,24).buffer(-2*r,24).buffer(r,24)
def plate(g,z0,z1,holes=()):
    s=ext(g,z0,z1)
    for i in g.interiors: s=s.cut(ext(Polygon(i),z0-1,z1+1))
    for p,r in holes: s=s.cut(cyl(r,z0-1,z1+1,*p))
    return s
SCR=[(x,y) for x in (-7,-57) for y in (-29.5,29.5)]
basep=sb(-300,-78,300,300).intersection(rnd(unary_union([sb(-206,-80,0,36),sb(-206,30,-168,86),sb(-46,30,0,77)]),3))
st1=unary_union([rnd(unary_union([sb(-240,-20,0,20),sb(-65,-36,0,36),sb(-46,30,2,48),sb(-240,10,-222,62),sb(-240,42,-194,62)]),2.5),Polygon([(-240,-20),(-240,-32),(CORN,-32),(CORN+12,-20)])])
st2=rnd(unary_union([sb(-210,-20,0,20),sb(-210,10,-198,36)]),1.5)
collar=box(-14,0,-26,26,0,13).edges('|X').fillet(1.5).union(box(-14,0,-33.5,33.5,0,4)).cut(box(-20,5,-20.3,20.3,3.8,10.2))
for y in (-29.5,29.5): collar=collar.cut(cyl(1.6,-1,20,-7,y))
strap=lambda a,b:plate(hull(circ(a,8.5),circ(b,8.5)),28,34,[(a,3.1),(b,3.1)])
pul=W('XZ').polyline([(3,-3),(8.5,-3),(8.5,-2.4),(6.2,0),(8.5,2.4),(8.5,3),(3,3)]).close().revolve(360,(0,0,0),(0,1,0))

import cadquery as cq
def arc(sgn):   # half turn of cord, on the +x or -x side
    p=cq.Workplane('XY').moveTo(0,RP).threePointArc((sgn*RP,0),(0,-RP)); return cq.Workplane('YZ',origin=(0,RP,0)).circle(.9).sweep(p)
spool=cyl(8,7,17).union(cyl(14,17,19)).union(cyl(RS-.8,19,27)).union(cyl(14,27,29)).cut(cyl(3,0,40)); spool=spool.cut(cyl(1.6,16,30,11.5,0)).cut(cyl(1.6,16,30,-11.5,0))
import cad as by
own={'base':(plate(basep,0,6,[(P0,3.1),(Q0,3.1),(SP,6),((-190,20),3.1)]+[(q,1.6) for q in SCR]),'sheet'),'deck':(box(-206,2,-84,-78,-46,46),'sheet'),
 'brace':(W('YZ',origin=(-110,0,0)).polyline([(-78,0),(20,0),(20,-8),(-66,-44),(-78,-44)]).close().extrude(6),'sheet'),
 'st1':(plate(st1,10,16,[(P1,3.1),(Q1,3.1),(P2,3.1),(Q2,3.1)]+[(q,1.6) for q in SCR]),'sheet'),'st2':(plate(st2,20,26,[((-10,0),3.1)]),'sheet'),'collar':(collar,'printed'),
 'sp0':(strap(P0,Q0),'sheet'),'sp1':(strap(P1,Q1),'sheet'),'sp2':(strap(P2,Q2),'sheet'),'sps':(plate(hull(circ(SP,11.5),circ((-190,20),8.5)),32,38,[(SP,8.5),((-190,20),3.1)]),'sheet'),
 'pul':(pul,'bought'),'spool':(spool,'printed'),'aR':(arc(1),'cord'),'aL':(arc(-1),'cord'),'seg':(W('YZ').circle(.9).extrude(1),'cord'),'so':(cyl(4.5,0,1).cut(cyl(3.1,-1,2)),'printed'),
 'sw':(by.sw,'kit'),'blade':(by.G['blade'][0],'bought'),'roll':(by.G['rol'][0],'load')}
P={}; G={}
def add(n,k,m,g='base'): P[n]=(k,m); G[n]=g
so=lambda p,a,b:M(T(*p,a),SC(1,1,b-a))
add('base','base',T()); add('deck','deck',T()); add('brace','brace',T())
for i,x in enumerate((0,-50)):
    add(f'c0{i}','collar',T(x,0,6)); add(f'c1{i}','collar',T(F1+x,0,16),'s1')
    for j,y in enumerate((-29.5,29.5)): add(f'k0{i}{j}','m3x12',T(x-7,y,10)); add(f'k1{i}{j}','m3x12',T(F1+x-7,y,20),'s1')
add('st1','st1',T(F1),'s1'); add('st2','st2',T(F2),'s2')
def wheel(n,p,q,z,g,dx,side):
    add(n+'p','pul',T(p[0]+dx,p[1],23),g); add(n+'a',side,T(p[0]+dx,p[1],23),g); add(n+'s','s'+n,T(dx),g); add(n+'t','so',so((q[0]+dx,q[1]),z,28),g); add(n+'u','so',so((p[0]+dx,p[1]),z,20),g); add(n+'v','so',so((p[0]+dx,p[1]),26,28),g)
    for i,a in enumerate((p,q)): add(f'{n}b{i}','m6x35',T(a[0]+dx,a[1],34),g); add(f'{n}n{i}','m6nut',T(a[0]+dx,a[1],z-11.2),g)
wheel('p0',P0,Q0,6,'base',0,'aR'); wheel('p1',P1,Q1,16,'s1',F1,'aL'); wheel('p2',P2,Q2,16,'s1',F1,'aR')
add('spool','spool',T(*SP,0),'spool'); add('sps','sps',T()); add('spb','b606',T(*SP,35)); add('spx','m6x16',T(*SP,38),'spool'); add('spt','so',so((-190,20),6,32)); add('spc','m6x50',T(-190,20,38)); add('spn','m6nut',T(-190,20,-5.2))
mz=M(T(SP[0],SP[1],-6),RZ(0),T(0,-7,0))
for k in ('motor_box','motor_can'): add(k,k,mz,'motor')
add('motor_shaft','motor_shaft',mz,'motor')
for i in range(4): add(f'seg{i}','seg',T(),f'seg{i}')
FL=RX(180); add('sw','sw',M(T(XR,YR,13),FL),'sw'); add('blade','blade',M(T(XR,YR,13),FL),'blade'); add('roll','roll',M(T(XR,YR,13),FL),'roll')
pk=cyl(3.4,0,1); own['swp']=(box(-18.5,10.5,-25.2,-8.6,6,7.85),'printed'); add('swp','swp',T(XR,YR,0),'sw')
for i,(x,y) in enumerate(by.SH): add(f'sws{i}','m3x16',T(XR+x,YR-y,18.2),'sw')

# ---- versions. ONLY names the versions that show a part, NOT the versions that hide it
ONLY={}; NOT={}
def vadd(v,n,k,m,g='base'): add(n,k,m,g); ONLY[n]=v.split()
for n in ('sw','blade','roll','swp','sws0','sws1'): ONLY[n]=['switch','solenoid','pot']
# encoder on the front end of the spool shaft
NOT['spx']=['encoder','solenoid']
own['cpl']=(cyl(6.5,38.5,50).cut(cyl(3.1,46,60)),'printed'); own['encb']=(box(-7,7,-7,7,54,61).edges('|Z').chamfer(1).union(cyl(4.5,51,53)),'kit'); own['encs']=(cyl(3,46,51),'bought')
own['ench']=(box(-13,13,-9,9,51,54).cut(cyl(4.7,50,55)).union(box(-13,-10,-9,9,38,54)).union(box(10,13,-9,9,38,54)).union(box(-13,-10,-30,-9,38,41)).union(box(10,13,-30,-9,38,41)).union(box(-13,13,-33,-28,38,41)),'printed')
E0=T(*SP,0); vadd('encoder','cpl','cpl',E0,'spool'); vadd('encoder','encs','encs',E0,'spool'); vadd('encoder','encb','encb',E0); vadd('encoder','ench','ench',E0)
# solenoid ratchet. The wheel is part of the spool, teeth push counterclockwise
NT,RO,RI=15,18.,13.; PA=360/NT; pol=lambda r,a:(r*math.cos(d(a)),r*math.sin(d(a)))
def wheelp(ph): return Polygon([q for k in range(NT) for q in (pol(RI,PA*k+ph),pol(RO,PA*k+ph),pol(RO-1,PA*k+6+ph))])
SEAT=121.; XS=-170.5; ZS=33.; GAP=8.; PIN=SEAT-20.09-GAP; sx,sy=SP
# drive pawl, in the frame of its pin at rest, pin at 0,0
tip=(63-.5)-PIN; X0=-XS
dp=unary_union([sb(-2.4,tip+6,2.4,0),Point(0,0).buffer(4),Polygon([(-5.2,tip),(-5.2,tip-.8),(-.6,tip-2.6),(4.5,tip+1.5),(4.5,tip+12),(-.8,tip+12),(-.8,tip)]),sb(3,tip+5,10,tip+13)])
HP=(-199.,104.); hc=pol(15.4,6*PA); hc=(hc[0]+sx-HP[0],hc[1]+sy-HP[1]); ha=math.atan2(hc[1],hc[0])   # holding pawl, tip on the face at 150 deg
hp=unary_union([Point(0,0).buffer(6.5),Polygon([(-5,0),(5,0),(hc[0]+3.2,hc[1]+.15),(hc[0]-2.2,hc[1]+1.4),(hc[0]-5.5,hc[1]+9)])])
from shapely.affinity import rotate as ro_,translate as tr_
W3=lambda ph:tr_(wheelp(ph),sx,sy)
def lean(poly,at,ph,sgn,lim=40):
    """smallest turn (deg) away from the wheel that clears it"""
    w=W3(ph)
    for i in range(0,lim*5):
        a=sgn*i/5
        if tr_(ro_(poly,a,origin=(0,0)),*at).intersection(w).area<.12: return a
    return sgn*lim
U=np.linspace(0,1,21)
TILT={'down':[lean(dp,(XS,PIN+GAP*u),0,1) for u in U],'hold':[lean(hp,HP,PA*u,-1) for u in U]}   # the drive pawl swings right, the holding pawl swings left
H0=TILT['hold'][0]; TILT['hold']=[round(a-H0,2) for a in TILT['hold']]
def phase(u,lo):
    """wheel turn while the plunger is lifted by GAP*u: the pawl only ever pushes the wheel on"""
    a=lo
    while a<PA+12 and tr_(dp,XS,PIN+GAP*u).intersection(W3(a)).area>=.12: a+=.1
    return a
TILT['turn']=[]
for u in U: TILT['turn'].append(phase(u,TILT['turn'][-1] if TILT['turn'] else 0))
spool2=cyl(8,7,17).union(cyl(14,17,19)).union(cyl(RS-.8,19,27)).union(cyl(14,27,30)).union(ext(wheelp(0),30,36)).cut(cyl(3,0,40))
base2=unary_union([basep,rnd(unary_union([sb(-216,40,-144,180),sb(-206,0,-168,60)]),3)])
import solenoid_mount as smt
mount=smt.mount(**dict(smt.SM['l'],sl=4.))
own.update({'base2':(plate(base2,0,6,[(P0,3.1),(Q0,3.1),(SP,8.5),((-190,20),3.1),(HP,3.1),((-199,128),3.1)]+[(q,1.6) for q in SCR]),'sheet'),'spool2':(spool2,'printed'),'mnt':(mount,'printed'),
 'shim':(box(-18,18,-37,0,6,ZS-17.5),'sheet'),'dp':(ext(dp,ZS-2,ZS+2).cut(cyl(1.6,0,60)),'printed'),'hp':(ext(hp,ZS-3,ZS+3).cut(cyl(3.1,0,60)),'printed'),'sph':(plate(hull(circ(HP,8.5),circ((-199,128),8.5)),39,45,[(HP,3.1),((-199,128),3.1)]),'sheet'),'dpin':(cyl(1.5,-7,7),'bought')})
NOT['base']=['solenoid']; NOT['spool']=['solenoid']; NOT['sps']=NOT['spb']=NOT['spt']=NOT['spc']=NOT['spn']=['solenoid']
for n in ('motor_box','motor_can','motor_shaft'): NOT[n]=['solenoid']
v='solenoid'; vadd(v,'base2','base2',T()); vadd(v,'spool2','spool2',T(*SP,0),'spool'); vadd(v,'spsS','sps',T(0,0,8)); vadd(v,'spbS','b606',T(*SP,43)); vadd(v,'spxS','m6x50',T(*SP,46),'spool'); vadd(v,'spxN','m6nut',T(*SP,-5.4),'spool'); vadd(v,'spb0','b606',T(*SP,3)); vadd(v,'sptS','so',so((-190,20),6,40)); vadd(v,'spcS','m6x55',T(-190,20,46)); vadd(v,'spnS','m6nut',T(-190,20,-5.2))
MT=M(T(XS,SEAT,ZS-17.5),RX(90)); SS=M(T(XS,SEAT,ZS),RX(90)); vadd(v,'mnt','mnt',MT); vadd(v,'shim','shim',T(XS,SEAT,0)); vadd(v,'coil','sl_body',SS); vadd(v,'snut','sl_nut',M(SS,T(0,0,1.85)))
[vadd(v,f'ms{i}','m3x20',T(XS+x,SEAT-z,ZS-13.5)) for i,(x,z) in enumerate((x,z) for x in (-14.2,14.2) for z in (17.5,27))]
vadd(v,'plun','sl_pin',M(SS,T(0,0,GAP),RZ(90)),'plun'); vadd(v,'dpin','dpin',T(XS,PIN,ZS),'plun'); vadd(v,'dp','dp',T(XS,PIN,0),'dp')
vadd(v,'hp','hp',M(T(*HP,0),RZ(H0)),'hp'); vadd(v,'sph','sph',T())
for i,q in enumerate((HP,(-199,128))): vadd(v,f'hb{i}','m6x50',T(*q,45)); vadd(v,f'hn{i}','m6nut',T(*q,-5.2)); vadd(v,f'hs{i}','so',so(q,6,30 if i==0 else 39))
vadd(v,'hs2','so',so(HP,36,39))
# potentiometer on the pivot of the whole frame. Motor 2 turns the pivot
PV=(-150.,-58.); ST=-150.
post=lambda z:plate(rnd(unary_union([hull(circ(PV,15),sb(-172,ST,-128,ST+10))]),1),z,z+6,[(PV,4.2)])
own.update({'postF':(post(50),'sheet'),'postB':(post(-40),'sheet'),'deckP':(box(-214,4,ST-6,ST,-64,80),'sheet'),'hub':(cyl(11,-30,0).union(cyl(11,6,8)).union(cyl(5.5,8,50)).cut(cyl(3,-60,60)),'printed'),
 'potb':(cyl(12,57,67).union(box(-9,9,-19,-8,58,61)).edges('>Z').fillet(.8),'kit'),'potn':(cyl(6,56,57).union(cyl(4,50,56)),'bought')})
NOT['deck']=NOT['brace']=['pot']
v='pot'; vadd(v,'postF','postF',T(),'stand'); vadd(v,'postB','postB',T(),'stand'); vadd(v,'deckP','deckP',T(),'stand'); vadd(v,'hub','hub',T(*PV,0)); vadd(v,'potb','potb',T(*PV,0),'stand'); vadd(v,'potn','potn',T(*PV,0),'stand')
mp_=M(T(PV[0],PV[1],-46),T(0,-7,0))
for k in ('motor_box','motor_can'): vadd(v,k+'P',k,mp_,'stand')
# distance sensors on the frame, aimed at a plate on the tip of stage 2
SX,SY,SZ=6.,-54.,10.; PX=F2+16.
own.update({'tgt':(box(0,6,-84,18,-20,42).edges('|X').fillet(5),'sheet'),'tgb':(box(-24,0,-16,16,26,30).union(box(-4,0,-16,16,26,41)),'printed'),'shold':(box(-6,0,-16,16,-28,28).union(box(-26,0,-16,16,-4,0)),'printed'),
 'usb':(box(0,1.6,-10,10,-22.5,22.5),'pcb'),'usc':(W('YZ',origin=(1.6,0,0)).pushPoints([(0,-13),(0,13)]).circle(8).extrude(12).cut(W('YZ',origin=(12.4,0,0)).pushPoints([(0,-13),(0,13)]).circle(6.8).extrude(4)),'bought'),
 'lib':(box(0,1.6,-6.5,6.5,-12.5,12.5),'pcb2'),'lic':(box(1.6,2.8,-1.4,1.4,-2.4,2.4),'kit'),'beam':(W('YZ').circle(.8).extrude(1),'laser'),'ring':(W('YZ').circle(1).circle(.9).extrude(.02),'wave')})
own['st2L']=(plate(unary_union([st2,sb(-30,-20,16,20)]),20,26,[((-10,0),3.1)]),'sheet'); NOT['st2']=['ultrasonic','lidar']
v='ultrasonic lidar'; vadd(v,'st2L','st2L',T(F2),'s2'); vadd(v,'tgt','tgt',T(PX,0,0),'s2'); vadd(v,'tgb','tgb',T(PX,0,0),'s2'); vadd(v,'shold','shold',T(0+6,SY,SZ))
vadd('ultrasonic','usb','usb',T(SX,SY,SZ)); vadd('ultrasonic','usc','usc',T(SX,SY,SZ)); vadd('lidar','lib','lib',T(SX,SY,SZ)); vadd('lidar','lic','lic',T(SX,SY,SZ)); vadd('lidar','beam','beam',T(),'beam')
for i,y in enumerate((-10,10)): vadd(v,f'ts{i}','m3x12',T(PX-16,y,30),'s2'); vadd(v,f'tu{i}','m3x12',M(T(PX+6,y,36),RY(90)),'s2'); vadd(v,f'sb{i}','m3x12',T(-12,SY+y,SZ))
for i in range(4): vadd('ultrasonic',f'ring{i}','ring',T(),f'ring{i}')
F.update({'pcb':[*color('#1F4E9E'),0,.4,.4],'pcb2':[*color('#5B2A86'),0,.4,.4],'laser':[*color('#E0261B'),0,.7,0],'wave':[*color('#2E8FD6'),0,.7,0]})
if __name__=='__main__':
    for k,(s,_) in own.items():
        if s.solids().size()!=1: print('solids',k,s.solids().size())
    print({k:[round(x,1) for x in v] for k,v in TILT.items()})
    if 'clash' in sys.argv:
        import trimesh
        ms={}
        def mesh(k):
            if k not in ms:
                v,_,i=tess(own[k][0]) if k in own else lib(k); ms[k]=(v,i.reshape(-1,3))
            return ms[k]
        skip=('seg','m6','m3','so','aR','aL','blade','roll')
        V=sys.argv[sys.argv.index('clash')+1]
        for x1,x2 in ((0,0),(TRIP,T2),(T1,T2)):
            A={}
            for n,(k,m) in P.items():
                if k.startswith(skip) or k in('motor_shaft','sl_body','sl_pin','dpin','beam','ring') or (n in ONLY and V not in ONLY[n]) or V in NOT.get(n,[]): continue
                dx={'s1':x1,'s2':x1+x2}.get(G[n],0); t=trimesh.Trimesh(*mesh(k),process=True); t.apply_transform(T(dx)@m); A[n]=t
            L=list(A)
            for i,a in enumerate(L):
                for b in L[i+1:]:
                    p,q=A[a],A[b]
                    if (G[a]==G[b] and x1+x2) : continue
                    if (p.bounds[1]-.01<=q.bounds[0]).any() or (q.bounds[1]-.01<=p.bounds[0]).any(): continue
                    try: v=trimesh.boolean.intersection([p,q],engine='manifold',check_volume=False).volume
                    except Exception as e: v=9e9
                    if v>1.5: print(V,(x1,x2),a,b,round(v,1))
        sys.exit()
    K=.6; Scene(K,own).pack([P],1,HERE+'/model.json'); J=json.load(open(HERE+'/model.json')); at=J.pop('track')['at']
    for i,p in enumerate(J['parts']): p['at']=at[str(i)]; p['g']=G[p['name']]
    [p.update(only=ONLY[p['name']]) for p in J['parts'] if p['name'] in ONLY]; [p.update(hide=NOT[p['name']]) for p in J['parts'] if p['name'] in NOT]
    J['dim']=dict(PA=PA,GAP=GAP,TILT=TILT,XS=XS,PIN=PIN,HP=HP,PV=PV,SX=SX,SY=SY,SZ=SZ,PX=PX,F1=F1,F2=F2,T1=T1,T2=T2,TRIP=TRIP,SP=SP,RS=RS,P0=P0,P1=P1,P2=P2,RP=RP,XR=XR,YR=YR,CORN=CORN,TAB=-198,hx=by.hx,LL=by.LL)
    open(HERE+'/model.json','w').write(json.dumps(J,separators=(',',':')))
