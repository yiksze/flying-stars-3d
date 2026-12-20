"""The segmented hatch and bearing assembly."""
from geometry import Build, np, pack, Rotation, tau, unit, radial, rz, faces
from mesh import model
from pathlib import Path

def surface():
 plate=Build();arm=Build();iron=Build()
 back=Rotation.from_euler('x',np.pi).as_matrix()
 across=Rotation.from_euler('y',np.pi/2).as_matrix()
 for sign in (-1,1):
  cy=.084*sign
  # Narrow annular shadows between the wiper and the moving shaft
  for x,r1,r2,w,j in [(2.0971,.03156,.04,.005,25),(2.0959,.04,.056,.0026,27),(2.0968,.057,.059,.0047,25),(2.113,.037,.0638,.004,25),(2.118,.057,.066,.0027,27),(2.142,.058,.0642,.0035,25),(2.151,.058,.064,.002,24),(2.31,.062,.065,.004,24),(2.413,.062,.065,.004,24),(2.421,.061,.0637,.003,25),(2.452,.036,.062,.006,25)]:
   arm.band([x,cy,-.562],r1,r2,w,j,n=70,turn=across)
  for j in range(12):
   a=tau*(j+.15)/12
   arm.bolt([2.0973,cy+.0506*np.sin(a),-.562+.0506*np.cos(a)],.00445,25 if j%4 else 24,6,across.T)
  for j in range(3):
   arm.band([1.832+j*.0042,cy,-.562],.0308,.03138,.0011,45 if j==1 else 44,n=64,turn=across)
  # Wire-reinforced hydraulic hose. True helices on a slowly turning centreline
  u=np.linspace(.014,.985,892);q=np.pi*u
  v=np.c_[2.124+.585*u,sign*(.164+.12*np.sin(q)),-.501-.093*np.sin(q)]
  n=unit(np.cross(np.gradient(v,axis=0),[0.,0.,1.]))
  m=unit(np.cross(np.gradient(v,axis=0),n))
  for j in range(2):
   a=(u[:,None]*tau*67.4+j*np.pi)
   arm.tube(v+.01905*(np.cos(a)*m+np.sin(a)*n),.00135,23 if j else 27,.647,n=7)
  # Feed clamps, strain relief and return pipe union
  for xi in (.12,.52,.79):
   x=2.124+.585*xi;y=sign*(.164+.12*np.sin(xi*3.14));z=-.501-.093*np.sin(xi*3.14)
   for sy in [-1,1]:
    arm.bolt([x,y+.024*sy,z-.0251],.0065,27,6,back)
   arm.box([x,y,z-.0257],[.012,.029,.0028],.0009,24)
  arm.box([2.36,cy,-.6263],[.088,.049,.006],.0017,25)
  arm.box([2.36,cy,-.6301],[.082,.044,.0028],.0009,23)
  for x in (2.327,2.393):
   for y in (cy-.014,cy+.014):arm.bolt([x,y,-.6315],.0039,27,6,back)
  for j in range(9):
   arm.box([2.341+.0047*j,cy,-.632],[.0016,.025 if j%3 else .032,.0016],.0005,24,.5)
  arm.box([1.877,sign*.184,-.494],[.258,.012,.0024],.0007,25)
  for j in range(25):
   arm.box([1.757+.01*j,sign*.184,-.4952],[.0016,.011 if j%5==0 else .005,.001],.0004,24 if j%5==0 else 27)
  # Split retaining rings and two tapped ears on the underside of the yoke
  arm.band([1.738,0,-.638],.023,.029,.0037,45,n=24,A=sign*1.57-1.339,B=sign*1.57+1.339)
  for h in (.0,1.):
   x=1.671+.092*h
   arm.bolt([x,sign*.096,-.6165 if h==0 else -.6165],.0058,47,6,back)
  for x in (1.669,1.766):arm.bolt([x,sign*.042,-.6182],.00546,44,6,back)
  # Oil line on outside of both slippers
  path=[[1.703,sign*.146,-.523],[1.703,sign*.162,-.523],[1.712,sign*.168,-.535],[1.735,sign*.168,-.562],[1.765,sign*.161,-.567],[1.767,sign*.149,-.567]]
  arm.tube(path,.005,44,n=12)
  arm.box([1.715,sign*.153,-.548],[.013,.009,.079],.003,45)
  for x in [2.201,2.479]:
   arm.bolt([x,sign*.02,-.6259],.00514,24,6,back)
 for j in range(7):
  x=2.222+.036*j
  for dy in (-.0206,.0206):
   arm.box([x,dy,-.6276],[.025,.0031,.0042],.0011,24)
  for dx in (-.011,.011):
   arm.box([x+dx,0,-.6276],[.003,.041,.0042],.001,23)
  for dy in (-.0116,-.0058,0.,.0058,.0116):
   arm.box([x,dy,-.63008],[.0192,.00056,.00031],.00011,26)
 # Slip rings, exposed teeth and greased gaskets
 for r,h,m,w in [(1.359,-.287,25,.029),(1.361,-.296,27,.008),(1.368,-.314,25,.010),(1.464,-.344,27,.005),(1.732,-.398,35,.005),(1.746,-.399,34,.003),(1.812,-.374,34,.007),(1.979,-.431,25,.004),(2.318,-.383,27,.014)]:
  iron.band([0,0,h],r,r+w,w*1.2,m,n=420)
 for i in range(112):
  a=i*tau/112;M=rz(a)
  iron.bolt(radial(a,1.526,-.4041),.006,34,6,M@back)
  iron.box(radial(a,1.665,-.3986),[.032 if i%7==0 else .016,.004,.0035],.0008,34 if i%7==0 else 35,R=M)
  if i%14!=0:
   iron.bolt(radial(a,1.389,-.336),.009,23,6,M@back)
   if i%2==0:iron.bolt(radial(a,1.457,-.336),.0125,25,6,M@back)
 for j in range(8):
  iron.clone(arm.finish(),[0,0,0],rz(j*tau/8))
  # Ribs below each flat jaw, bevelled riveted patches and a replaceable shear edge
  blade=Build();root=100+10*j
  for a in [-1.431,-1.265,-1.086,-.939]:
   M=rz(a)
   blade.box(radial(a,.922,-.0162),[1.284,.012,.01],.0032,root+3,R=M)
   for r in [.47,.96,1.148,1.356]:
    blade.bolt(radial(a,r,-.0211),.0087,root+7,6,M@back)
  for k in range(16):
   blade.bolt([.023,-.135-.079*k,-.0211],.0053,root+5,6,back)
  for r in (.87,1.186,1.49):
   blade.band([0,0,-.014],r-.011,r,.005,root+5,n=32,A=-1.47,B=-.889,b=.001)
  iron.clone(blade.finish(),[0,0,0],rz(j*tau/8))
 return iron.finish()

if __name__=="__main__":
 model("Hatch",*surface(),Path("Hatch.glb"))
