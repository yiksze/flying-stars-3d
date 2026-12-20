"""Rebuild the satellite surface. Nominal radius is one model unit."""
from geometry import Build, np, pack, Rotation, tau, unit, radial, rz, faces
from mesh import model
from pathlib import Path

from scipy.ndimage import map_coordinates, gaussian_filter
def make():
 rng=np.random.default_rng(711926);r=rng.uniform
 H=2048;W=2*H
 # Equally spaced cell centres. Close each polar cap to a common height.
 y,x=np.indices((H,W),dtype='f')+.5
 lat=np.sin(np.pi*y/H)
 def noise(d,order=3):
  seed=rng.standard_normal((d,2*d),dtype='f')
  return map_coordinates(seed,[y*(d/H),x*(d/H)],order=order,mode='grid-wrap')
 plains=noise(4);brush=noise(17);breccia=noise(51);edge=noise(236)
 dark=np.clip(.41+.34*plains-.086*brush+.041*breccia,0,1)
 dark=dark*dark*(3.-2.*dark)
 alter=.48+.285*dark-.053*brush
 height=plains*4.7+brush*2.3+breccia*1.15
 for d,b in [(8,3.84),(29,1.74),(74,.8),(142,.53),(331,.23),(745,.104),(1527,.041)]:
  h=noise(d,1 if d>784 else 3)
  height+=h*b*(1.28-.482*dark)
  alter+=h*.019
 height+=.187*edge
 impact=np.zeros_like(height);heat=np.zeros_like(height)
 counts=[0,0,0,0]
 def hit(X,Y,R,index):
  # Tangentially warped walls, broken rays and partial slump on one flank.
  latitude=np.sin(np.pi*Y/H)
  reach=2.12 if R>16 else 1.57
  U=np.arange(int(X-reach*R/latitude),int(X+reach*R/latitude)+1)
  V=np.arange(max(0,int(Y-reach*R)),min(H,int(Y+reach*R)+1))
  j=np.ix_(V,U%W)
  dx=(U[None,:]+.5-X)*latitude/R;dy=(V[:,None]+.5-Y)/R
  p=np.arctan2(dy,dx);ang=r(-3.,3.)
  d=np.hypot(dx,dy)*(1.+.036*np.cos(5*p+ang)+.019*np.sin(11*p+ang*2)+.018*breccia[j]+.009*edge[j])
  age=r(.18,.89)
  soft=.126+.126*age
  rim=np.exp(-((d-.947)/soft)**2)
  bowl=np.minimum(1,np.maximum(0,(1.-d)*2.34))
  bowl=bowl*bowl*(3.-2*bowl)
  energy=np.clip((R-9)/42.,0.,1.)
  central=energy*np.exp(-((d+.051*breccia[j])/.193)**2)
  loose=np.clip(.82+.169*brush[j]+.083*edge[j]+.147*np.sin(p*3+ang),.28,1.)
  benches=0.;rays=0.
  if R>10:
   # A slipped slab breaks from one flank. Offset the scarp and its debris fan independently.
   collapse=np.clip(.23+.61*np.cos(2*p+ang)+.31*breccia[j]-.23*np.sin(5*p-ang)+.094*edge[j],0.,1.)
   slide=d-.747+.062*np.sin(p*3+ang)+.038*breccia[j]+.009*edge[j]
   benches=energy*collapse*(np.exp(-(slide/.086)**2)-.68*np.exp(-((slide-.103)/.071)**2))
   benches+=.27*energy*edge[j]*np.exp(-((d-.79)/.192)**2)*loose
   rim*=1.-.35*collapse*energy
   a=23.*p+ang+.137*edge[j]
   rays=np.maximum(.0,.49*np.cos(a)+.36*np.sin(1.914*a+ang)+.22*np.cos(4.521*a))**3
   rays=rays*np.exp(-((d-1.319)/.521)**2)*np.clip((d-1.)*9,0.,1.)
  fresh=(.122*rim*loose-.128*bowl+.088*central+.022*benches+.011*rays)
  height[j]+=fresh*R*(1.13-.672*age)
  impact[j]+=(.159*rim*loose-.092*bowl+.047*central+.034*benches+.27*rays)*(1.-.665*age)
  heat[j]=np.maximum(heat[j],rim*loose+.232*bowl)
  counts[int(R>4)+int(R>11)+int(R>36)]+=1
 for x0,y0,R in [(.735,.59,137),(.8,.51,89),(.716,.626,57),(.64,.57,124),(.81,.34,145)]:
  hit(x0*W,y0*H,R*H/1536.,0)
 for i in range(17643):
  xx=r(0,W);yy=np.arccos(r(-.998,.998))/np.pi*H
  rr=min(85.,1.41*(1.-rng.random())**(-.483))
  if min(yy,H-yy)<2.16*rr:continue
  hit(xx,yy,rr,i+1)
 # Taper height at both poles and share the same row on both sides of the meridian.
 fade=np.clip(lat*6.84,0.,1.)
 fade=fade*fade*(3.-2.*fade)
 height=height*fade
 h=height*.000327
 dz=(np.roll(h,-1,axis=1)-np.roll(h,1,axis=1))*H/(2*np.pi*np.maximum(lat,.00036))
 dv=np.gradient(h,axis=0)*H/np.pi
 albedo=.59-(alter-.4)*1.53+.042*breccia+.013*edge+impact
 tex=np.stack((dz,dv,(albedo*fade+.51*(1.-fade)).clip(.03,.988),heat*fade),axis=-1).astype('f2')
 assert np.isfinite(tex).all()
 n=1024
 phi,theta=np.mgrid[-np.pi/2:np.pi/2:complex(0,n+1),0:np.pi*2:complex(0,2*n+1)]
 field=gaussian_filter(h,.72,mode=('nearest','wrap'))
 z=map_coordinates(field,[(.5+phi/np.pi)*H-.5,theta/(2*np.pi)*W-.5],order=3,mode='grid-wrap')
 z[0]=z[-1]=0.;z[:,-1]=z[:,0]
 N=np.stack([np.cos(theta)*np.cos(phi),np.sin(theta)*np.cos(phi),np.sin(phi)],-1)
 N[:,-1]=N[:,0];N[[0,-1],:,:2]=0.
 v=pack(N*(1.+z[...,None]),N,25341*100+31,1.)
 f=faces(*theta.shape)
 assert z.min()>-.04 and z.max()<.04 and np.array_equal(v.reshape(n+1,-1,8)[:,0],v.reshape(n+1,-1,8)[:,-1])
 return v,f,tex

if __name__=="__main__":
 v,f,tex=make()
 model("Satellite",v,f,Path("Moon.glb"),slot=0)
 np.save("Relief.npy",tex,allow_pickle=False)
