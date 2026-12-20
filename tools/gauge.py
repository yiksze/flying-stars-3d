"""Celestial tide gauge. The weights are in the initial pose."""
from geometry import Build, np, pack, Rotation, tau, unit, radial, rz, faces
from mesh import model
from pathlib import Path

from math import acos,cos,sin,pi
O=np.array([-6.03,4.06,.606])
Q=rz(.48)@Rotation.from_euler('x',np.pi*.5-.124).as_matrix()
H=O+[0,0,2.987]
Z=.411
A=Q@Rotation.from_euler('x',-pi/2).as_matrix()

def frame():
 b=Build()
 b.lathe(O,[(2.3,-1.09),(2.3,-.177),(2.275,-.139),(1.81,-.121),(1.76,-.046),(1.76,.084),(1.66,.119),(1.41,.119),(1.34,.16),(1.34,.281),(.01,.281)],3,.9,192)
 for r,h,j in [(1.923,-.124,3),(1.769,.012,4),(1.59,.119,5),(1.382,.214,4),(1.349,.268,3)]:
  b.band(O+[0,0,h],r-.114,r,.053,j)
 for k in range(48):
  a=tau*k/48
  b.bolt(O+radial(a,1.515,.115),.051,4)
  b.box(O+radial(a,1.732,.017),[.24,.128,.24],.024,3,.83,rz(a))
  if k%8==0:b.box(O+radial(a,1.814,-.24),[.827,.467,.601],.063,5,.91,rz(a))
 def arc(lo,hi,d,ma,start,end,z=0.):
  b.band(H+z*Q[:,2],lo,hi,d,ma,.885,max(4,int((end-start)*102)),start,end,.014,Q)
 for r0,r1,w,mat in [(2.19,2.366,.321,3),(2.029,2.074,.217,4),(2.395,2.456,.277,4),(2.183,2.227,.361,5),(2.327,2.358,.366,4)]:
  arc(r0,r1,w,mat,2.08,7.414)
 arc(1.72,1.773,.155,3,2.97,6.45)
 for k in range(79):
  t=2.089+k*.068
  M=Q@rz(t)
  if k%3==0:
   b.box(H+Q@radial(t,2.251),[.528,.1,.416],.014,3,.9,M)
   b.bolt(H+Q@radial(t,2.27,.206),.068,4,8,Q)
   b.bolt(H+Q@radial(t,2.27,-.206),.068,4,8,Q@Rotation.from_euler('y',np.pi).as_matrix())
  if k%6==0:
   b.band(H+Q@radial(t,2.09),.052,.109,.494,5,.91,43,turn=Q)
   if 3.1<t<6.33:
    b.box(H+Q@radial(t,1.895),[.38,.097,.19],.016,5,.85,M)
  for j in range(4):
   a=t+.017*j
   b.box(H+Q@radial(a,2.272,.162),[.102 if not j else .042,.011,.018],.003,4,.8,Q@rz(a))
 # Fall lines suspended from the two cantilever arms, with small tuning weights
 for sign in [-1,1]:
  for i in range(7):
   x=(.998+i*.141)*sign
   t=np.arccos(x/2.064)
   if i%3==0:
    A=H+Q@np.array([x,-(2.303**2-x*x)**.5,.075])
    B=O+rz(.48)@np.array([x*.7,.38,.093])
    b.tube([A,B],.105,3,n=28)
  a=1.134 if sign==1 else 2.087
  P=H+Q@radial(a,2.218)
  b.box(P,[.61,.192,.522],.044,5,.94,Q@rz(a))
  b.bolt(P+.256*Q[:,2],.136,4,8,Q)
  b.tube([H+Q@radial(a,2.045),H+np.array([.39*sign,.0,-.152])],.019,4)
  b.tube([O+rz(.48)@np.array([sign*.976,-.87,.108]),H+Q@radial(3.68 if sign<0 else 5.748,2.421)],.052,4)
 for j in range(3):
  b.band(H,.497+.109*j,.532+.109*j,.063,4 if j!=1 else 3,n=112,turn=Q@Rotation.from_euler('xy',[.38*j,.87*j]).as_matrix())
 b.tube([H+Q@np.array([0.,-2.28,0]),H,H+Q@np.array([0.,1.19,0])],[.084,.057,.019],4)
 b.band(H,.032,.137,.284,4,n=96,turn=Q)
 for k in range(8):
  a=k*tau/8
  b.tube([H+Q@radial(a,.073),H+Q@radial(a,.527)],.012,3)

 # Segment collars, clamps, heel and the cover on the inspection side.
 for k in range(26):
  a=2.089+.204*(k+.5)
  for h in (-.17,.17):
   D=H+h*Q[:,2]
   b.band(D,2.247,2.358,.027,3,n=24,A=a-.077,B=a+.077,b=.005,turn=Q)
   b.band(D+.019*np.sign(h)*Q[:,2],2.345,2.37,.016,8,n=27,A=a-.077,B=a+.077,b=.004,turn=Q)
  for da in [-.053,.053]:
   for r in (2.064,2.312):
    b.bolt(H+Q@radial(a+da,r,.18 if r>2.2 else .099),.031,5,8,Q)
  for j in range(5):
   ang=a-.058+j*.029
   m=Q@rz(ang)
   b.box(H+Q@radial(ang,2.29,.188),[.091 if j==2 else .046,.008,.017],.002,8,.75,m)
 for r,z,d,h in [(2.292,-.184,.081,.062),(2.16,-.136,.027,.12),(1.64,.127,.053,.051),(1.364,.204,.074,.146)]:
  b.band(O+[0.,0.,z],r-d,r,h,4 if r>2.25 else 3,n=214,b=.009)
 for a in np.linspace(0,tau,37)[:-1]:
  R=rz(a)
  b.box(O+radial(a,2.015,-.11),[.274,.037,.041],.006,4,.81,R)
  b.bolt(O+radial(a,2.197,-.12),.034,5,6)
  b.bolt(O+radial(a,2.302,-.328),.058,4,8,R@Rotation.from_euler('y',pi/2).as_matrix())
 # three nested bearings for the central vane, including slender T-shaped stop tabs
 b.lathe(H,[(.004,.131),(.151,.131),(.161,.14),(.161,.179),(.152,.185),(.122,.185),(.119,.21),(.106,.219),(.059,.219),(.059,.23),(.0001,.232)],4,n=120,turn=Q)
 for a in np.arange(16)*tau/16:
  b.bolt(H+Q@radial(a,.142,.183),.011,8,8,Q)
  b.box(H+Q@radial(a,.522,.034),[.044,.037,.036],.006,5,.97,Q@rz(a))
  if abs(np.cos(a))<.84:
   b.box(H+Q@radial(a,.56,.06),[.085,.019,.02],.003,4,.83,Q@rz(a))
 b.bolt(H+.227*Q[:,2],.057,8,8,Q)
 for z,j in [(-.261,5),(-.239,8),(.239,8),(.261,5)]:
  b.band(H+np.array([0,0,z]),.037,.082,.022,j,n=54,b=.003)
 for a in [2.08,7.414,2.97,6.45]:
  r=2.273 if a in [2.08,7.414] else 1.746
  b.box(H+Q@radial(a,r),[.224,.029,.366] if r>2 else [.088,.022,.191],.007,3,.92,Q@rz(a))
  if r<2:continue
  for y in (-.11,.11):b.bolt(H+Q@radial(a,r,y),.029,5,6,Q@rz(a)@Rotation.from_euler('x',(-1 if a>5 else 1)*pi/2).as_matrix())
 return b

def guide(b,side,i):
 x=side*(.998+i*.141);w=np.sqrt(2.064**2-x*x)
 slot=1+i+7*(side==1)
 low=H+Q@np.array([x,-w,Z]);high=H+Q@np.array([x,w,Z])
 level=2.*w*(.21+.52*(.5+.5*np.cos(i*.614+1.2*side)))
 c=low+level*Q[:,1]
 # z-offset outboard of all retaining tabs. Locknut on top, clevis below.
 for p,d in [(low,1),(high,-1)]:
  b.box(p-.186*Q[:,2],[.094,.064,.491],.009,3,.94,Q)
  b.box(p-.035*Q[:,2],[.115,.075,.189],.008,5,.82,Q)
  b.bolt(p+.056*Q[:,2],.029,4,6,Q)
  b.band(p+d*.041*Q[:,1],.009,.038,.016,4,n=36,b=.004,turn=A)
 b.tube([low,high],.009,5,n=18)
 # Hollow cast collar. The round bearing is bored coaxial with its guide.
 def ma(id):return 100+10*slot+id
 b.lathe(c,[(.012,-.165),(.022,-.165),(.022,-.132),(.05,-.114),(.051,-.101),(.051,.067),(.06,.081),(.06,.104),(.051,.116),(.039,.121),(.023,.142),(.023,.164),(.012,.164),(.012,-.165)],ma(4),n=52,turn=A)
 for d,r,h,m in [(-.141,.027,.013,8),(-.087,.057,.021,3),(-.067,.054,.006,5),(.054,.057,.009,8),(.081,.062,.018,3),(.116,.041,.017,5),(.148,.029,.012,8)]:
  b.band(c+d*Q[:,1],.019,r,h,ma(m),n=41,b=.0028,turn=A)
 for k in range(8):
  t=k*tau/8
  b.box(c+A@radial(t,.051),[.004,.008,.123],.0016,ma(5),.88,A@rz(t))
 return c,w,slot,level,low,high

def assemble():
 b=frame();guides=[guide(b,side,i) for side in [-1,1] for i in range(7)]
 v,f=b.finish();tri=v[f,:3]
 bad=(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])*v[f[:,0],3:6]).sum(1)<0
 f[bad]=f[bad][:,::-1]
 raw=v[:,6].astype('i')
 slot=np.where(raw>99,(raw-100)//10,0);v[:,6]=raw%10
 assert set(slot)==set(range(15)) and not np.ptp(slot[f],axis=1).any()
 return v,f

if __name__=="__main__":
 model("TideGauge", *assemble(), Path("TideGauge.glb"))
