"""Deformation in shot 25. Pass a frame between 0 and 77, e.g. python tools/heat.py 45."""
from geometry import Build, Rotation, radial, rz, tau, np
from mesh import Scene
from sundial import fork
from math import pi
import sys
Q=Rotation.from_euler('x',pi/2).as_matrix()
C=np.array([0.,0.,1.978])
rng=np.random.default_rng(4395)
def ease(f,a,b):
 z=np.clip((f-a)/(b-a),0.,1.)
 return z*z*(3.-2.*z)
def crown(b):
 # Solid caps and witness marks on the two open ends of the brass index.
 for side in [-1.,1.]:
  a=.18 if side>0 else -pi-.18
  rot=Q@rz(a)
  b.box(C+rot@np.array([.3225,side*.001,0.]),[.025,.007,.085],.0014,5,R=rot)
  b.box(C+rot@np.array([.3225,-side*.014,0.]),[.031,.012,.094],.0021,4,R=rot)
  b.bolt(C+rot@np.array([.3225,-side*.014,.047]),.006,5,6,Q)
 for j in range(113):
  a=-3.22+.029*j
  if j%19==3:continue
  rot=Q@rz(a)
  b.box(C+rot@np.array([.322,0.,.0418]),[.008 if j%5 else .015,.00151,.0023],.00052,5 if j%5 else 8,R=rot)
 # Filling in the axle as seen from the inspection side
 for r,h,z,ma in [(.042,.032,.107,4),(.038,.021,.124,5),(.032,.019,.137,8),(.021,.022,.143,3)]:
  b.band(C+[0,-z,0],.012,r,h,ma,n=96,turn=Q,b=.0014)
 b.bolt(C+[0,-.158,0],.012,4,6,Q)
 for j in range(83):
  a=tau*j/83
  b.box(C+Q@radial(a,.115,.128),[.005 if j%5 else .009,.0015,.0019],.00036,8 if j%5==0 else 5,R=Q@rz(a))
 for k in [-1,1]:
  for h in [.378,-.14]:
   a=h if k>0 else pi-h
   ctr=C+Q@radial(a,.549,0.)
   b.band(ctr+[0,-.083,0],.0531,.06,.009,8,n=80,turn=Q,b=.001)
   for j in range(8):
    p=ctr+Q@radial(j*tau/8,.056,.087)
    b.bolt(p,.004,5,6,Q)
   b.bolt(ctr+[0,-.109,0],.011,3,6,Q)
  for ang in [.12,.68,1.12]:
   a=-ang if k>0 else pi+ang
   rot=Q@rz(a)@Rotation.from_euler('y',pi/2).as_matrix()
   for j in range(5):
    r=.035-.0012*j
    b.band(C+Q@radial(a,.147+j*.008,0),.021,r,.006,4 if not j%2 else 5,n=22,turn=rot,b=.001)
 # interrupted retaining fillet along the perimeter, individual welds and keyed brass tabs
 for i in range(12):
  a0=-pi-.5+i*(pi+1.)/12
  for r0,ma in [(.488,4),(.572,5),(.606,8)]:
   b.band(C+[0,-.064,0],r0,r0+.004,.006,ma,n=25,A=a0+.002,B=a0+(pi+1)/12-.003,turn=Q,b=.0007)
 for j in range(52):
  a=-pi-.465+(pi+.93)*(j+.5)/52
  b.bolt(C+Q@radial(a,.602,.067),.0048,5,6,Q)
def pose(p,t):
 x,y,z=p.T
 w=.091*ease(t,26.,62.)+.909*ease(t,41.,72.)
 w2=.167*ease(t,27.,61.)+.833*ease(t,38.,66.)
 root=ease(z,1.26,1.62)
 # y-axis bend distributed over a 274 mm section aligned with the tangent at the inlay.
 dx=x-.554;dz=z-2.226
 u=.8958064*dx+.4444444*dz
 v=-.4444444*dx+.8958064*dz
 lo=-.055;span=.274
 along=np.clip(v-lo,0.,span)
 bend=1.962*w+.058*ease(t,64.,77.)
 phi=bend*along/span
 # straight section, circular bend, straight tip. Each transverse collar keeps its radius.
 after=np.maximum(0.,v-lo-span)
 forw=np.minimum(v,lo)+along*np.sinc(phi/pi)+after*np.cos(phi)
 out=2*np.sin(phi*.5)**2*span/max(bend,1e-9)+after*np.sin(phi)
 uu=u*np.cos(phi)+out
 vv=forw-u*np.sin(phi)
 mask=(x>.149)&(z>2.078)
 xx=np.where(mask,.554+uu*.8958064-vv*.4444444,x)
 zz=np.where(mask,2.226+vv*.8958064+uu*.4444444,z)
 # use radial weights on the lower journal. Keep the cap and the dial face out of the plastic zone.
 rt=ease(x,.035,.169)*(.474*ease(np.hypot(x,z-1.978),.128,.301)+.526*ease(np.hypot(x,z-1.978),.351,.494))
 rt*=ease(z,1.5,2.15)+(1.-ease(z,1.5,2.15))*ease(x,.066,.386)

 rt=rt*root
 h=(.53*w2+.062*ease(t,63.,77.))*rt
 dx=(xx-.186)*np.cos(h)+(zz-1.476)*np.sin(h)+.186
 dz=-(xx-.186)*np.sin(h)+(zz-1.476)*np.cos(h)+1.476
 flank=ease(-x,.047,.215)*ease(z,1.439,1.83)
 dx+=.021*flank*ease(t,21.,77.)+.029*root*ease(t,31.,70.)
 dz-=.032*flank*ease(t,35.,75.)+.051*root*ease(t,21.,77.)
 cy=y-root*(.056*w2+.057*rt*w+.069*np.where(mask,ease(v,lo,lo+span),0.)*w+.071*ease(t,49.,73.)*flank)
 # forward bow around the lower journal
 th=.218*root*w2
 p1=cy*np.cos(th)-(dz-1.31)*np.sin(th)
 p2=cy*np.sin(th)+(dz-1.31)*np.cos(th)+1.31
 return np.stack([dx,p1,p2],1)
def tip(side,t):return pose(np.array([[side*.227,0.,2.601]]),t)[0]
def axis(t):return pose(C[None,:],t)[0]
def cable(side,t):
 top=tip(side,t);start=axis(t)
 v=np.linspace(0.,1.,51)[:,None]
 length=.665+.027*ease(t,14.,55.)
 pull=np.linalg.norm(top-start)
 if pull<=length:
  sag=np.array([side*.45,-.97,-.46])
  lo=0.;hi=.33
  for j in range(18):
   a=(hi+lo)*.5
   path=top*v+(1-v)*start+4*a*v*(1-v)*sag
   if np.linalg.norm(np.diff(path,axis=0),axis=1).sum()>length:hi=a
   else:lo=a
 else:
  # The thin wire slips out of its upper clevis. Unwind about the stationary eye.
  d=(top-start)/pull
  h=ease(pull,length,1.234)
  d=d*(1.-h)+np.array([side*.24,-.727,-.91])*h
  d=d/np.linalg.norm(d)
  slope=d[None,:]+h*(1.-v)*np.array([side*.43,-.17,.93])
  slope/=np.linalg.norm(slope,axis=1)[:,None]
  path=start+length/50.*np.cumsum(np.vstack([np.zeros((1,3)),slope[:-1]]),axis=0)
 a=np.linspace(0,tau,13)[None,:,None]
 l=np.gradient(path,axis=0);l/=np.linalg.norm(l,axis=1)[:,None]
 ex=np.cross(l,[1.,0.,0.]);ex/=np.linalg.norm(ex,axis=1)[:,None];ey=np.cross(l,ex)
 line=path[:,None]+.0056*(np.cos(a)*ex[:,None]+np.sin(a)*ey[:,None])
 return line,float(pull),float(length),float(np.linalg.norm(np.diff(path,axis=0),axis=1).sum())
def body():
 v,f=fork()
 # two two-row tubes are replaced with curved cables
 mask=np.ones(len(v),bool)
 for j in (107139,119949):
  q=v[j:j+32];assert q[:,2].max()>2.599 and (q[:,6]==5).all()
  mask[j:j+32]=False
 f=f[mask[f].all(1)];b=Build();b.add(v[mask],(mask.cumsum()-1)[f])
 crown(b)
 for k in [-1,1]:
  wire=cable(k,0)[0];b.grid(wire,5,.892)
 v,f=b.finish()
 tri=v[f,:3];wrong=(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])*v[f[:,0],3:6]).sum(1)<0
 f[wrong]=f[wrong,::-1]
 return v,f

def deform(frame):
 if frame not in range(78):
  raise ValueError("Frame must be between 0 and 77")
 v,f=body()
 pos=pose(v[:,:3],frame)
 count=51*13
 for j,side in enumerate((-1,1)):
  start=len(v)-(2-j)*count
  pos[start:start+count]=cable(side,frame)[0].reshape(-1,3)
 return pos,f,v[:,6]

if __name__=="__main__":
 frame=int(sys.argv[1]) if len(sys.argv)>1 else 45
 pos,f,slots=deform(frame)
 scene=Scene()
 scene.add('BentArm',pos,f,np.rint(slots[f[:,0]]).astype('i'))
 scene.save(f'Heat-{frame:02}.glb')
