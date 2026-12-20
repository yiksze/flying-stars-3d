"""Survey markers on either side of the fault, before separation."""
from geometry import Build, np, pack, Rotation, tau, unit, radial, rz, faces
from mesh import model
from pathlib import Path

def circle(side):
 b=Build();c=np.array([.385*side,side*.026,.0])
 # Lower taper below the bearing, recessed flange, stepped concentric keeper.
 b.lathe(c,[(.136,-.224),(.143,-.217),(.143,-.061),(.145,-.059),(.149,-.057),(.149,-.029),(.161,-.024),(.163,-.022),(.163,.022),(.162,.024),(.157,.028),(.148,.028),(.145,.025),(.144,.016),(.088,.016),(.087,.048),(.083,.051),(.066,.051),(.065,.047),(.038,.047),(.035,.045),(.00001,.045)],3,.7,288)
 for rin,r,h,z,mt in [(.157,.166,.007,.013,5),(.159,.165,.0025,.019,4),(.149,.158,.003,.028,4),(.134,.145,.009,.026,3),(.112,.134,.012,.024,4),(.095,.112,.006,.021,5),(.083,.094,.017,.04,4),(.085,.092,.002,.048,5),(.078,.084,.002,.051,4),(.046,.064,.009,.051,3),(.044,.05,.005,.056,4)]:
  b.band(c+[0,0,z],rin,r,h,mt,.91,248,b=.00049)
 # Blackened gaps between bronze insets; the angular scales on opposing plates run in opposite directions.
 for i in range(12):
  angle=(i+.5)*tau/12
  for re,z,r,mt in [(.141,.030,.0043,5),(.104,.024,.0083,3),(.057,.0553,.00348,4)]:
   b.band(c+radial(angle,re,z),r*.658,r*1.13,.0016,5,n=28,b=.00029)
   b.bolt(c+radial(angle,re,z+.00033),r,mt,n=6 if re>.1 else 8,R=rz(17.81*i))
  b.band(c+[0,0,.052],.067,.076,.0027,4 if (i+side)%5 else 3,.75+.16*np.cos(i),n=33,A=angle-.247,B=angle+.247,b=.00061)
  t=i*tau/12
  b.box(c+radial(t,.0715,.052),(.0115,.0023,.0025),.00032,5,R=rz(t))
  for j in range(10):
   a=t+j*tau/120
   z=.03062 if j or i%3 else .03107
   lg=.0063 if j%5 else .012 if j else .0177
   b.box(c+radial(a,.1331-lg/2,z),(lg,.00124 if j else .00251,.00178),.000216,5 if j or i%3 else 3,R=rz(a))
   if not j%5:b.bolt(c+radial(a,.097,.024),.002,4,8)
 # Crosshair is recessed below four separate quadrants. No font or decal.
 b.lathe(c,[(.044,.042),(.044,.06),(.042,.062),(.037,.062),(.036,.065),(.033,.069),(.00001,.069)],5,.81,128)
 for i in range(4):
  t=i*tau/4
  b.band(c+[0,0,.070],.002,.0332,.0038,3,.92,n=52,A=t+.038,B=t+tau/4-.038,b=.0006)
  b.band(c+[0,0,.0716],.0272,.0291,.0012,4,.87,n=52,A=t+.06,B=t+tau/4-.06,b=.00028)
 # Freestanding channel. Two edge bars stand proud of an inset tungsten register.
 b.box([side*.156,0.,.0105],[.294,.07,.049],.0022,3)
 for y in [-.034,.034]:
  b.box([side*.122,y,.0104],[.22,.006,.028],.0012,5)
  b.box([side*.122,y,.027],[.22,.007,.0032],.00055,4)
  b.box([side*.115,.88*y,.0346],[.21,.003,.0022],.00048,4)
  for j in range(7):
   b.bolt([side*(.030+.027*j),y*.703,.03432],.00329,5,8)
 b.box([side*.121,0,.035],[.224,.037,.0026],.00057,5)
 b.box([side*.12,.014,.0364],[.219,.0041,.00151],.00034,4)
 b.box([side*.121,-.0135,.0363],[.224,.0031,.00161],.00033,4)
 for j in range(41):
  lg=.019 if not j%10 else .013 if not j%5 else .008 if not j%2 else .005
  b.box([side*(.015+j*.005),.010-lg*.5,.03661],[.00127 if j%5 else .0021,lg,.0014],.00029,4)
  if not j%10:
   b.box([side*(.015+j*.005),-.009,.03669],[.002,.002,.00156],.00022,4,R=rz(tau/8))
 b.box([side*.011,0.,.0236],[.004,.068,.0287],.00063,4)
 v,f=b.finish();v[:,7]*=np.clip(.962+.091*np.sin(122*v[:,0]+31*v[:,1])+.036*np.cos(712*v[:,2]+179*v[:,1]),.51,1.16)
 tri=v[f,:3]
 inv=np.einsum('ij,ij->i',np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),v[f[:,0],3:6])<0
 f[inv]=f[inv,::-1]
 assert np.isclose((v[:,0]*side).min(),.009)
 return v,f

if __name__=="__main__":
 for side,name in [(-1,"West"),(1,"East")]:
  model(name,*circle(side),Path("Fault"+name+".glb"))
