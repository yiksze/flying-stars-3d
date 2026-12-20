"""Shared machining primitives. Coordinates in metres, +Z is up."""
import numpy as np
from scipy.spatial.transform import Rotation
tau = 2 * np.pi

def unit(v):return v/np.maximum(1e-9,np.linalg.norm(v,axis=-1,keepdims=True))

def faces(h,w):
 k=(np.arange(h-1,dtype='i')[:,None]*w+np.arange(w-1,dtype='i')).ravel()
 return (k[:,None]+np.array([0,1,1+w,0,1+w,w],dtype='i')).reshape(-1,3)

def pack(d,n,ma,ao):
 v=np.empty((*d.shape[:-1],8),'f');v[...,:3]=d;v[...,3:6]=n;v[...,6]=ma;v[...,7]=ao
 return v.reshape(-1,8)

def radial(t,r,h=0.):
 return np.array([r*np.cos(t),r*np.sin(t),h])

def rz(t):return Rotation.from_euler('z',t).as_matrix()

class Build:
 def __init__(self):
  self.v=[];self.f=[];self.count=0
 def add(self,v,f):
  self.v.append(v);self.f.append(f+self.count);self.count+=len(v)
 def grid(self,P,ma=3,ao=.9,N=None):
  if N is None:
   N=unit(np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)))
  self.add(pack(P,N,ma,ao),faces(*P.shape[:2]))
 def finish(self):
  v,f=np.concatenate(self.v).astype('f'),np.concatenate(self.f).astype('i')
  assert np.isfinite(v).all() and f.min()>=0 and f.max()<len(v)
  return v,f
 def lathe(self,at,profile,ma=3,ao=.86,n=128,A=0.,B=tau,turn=None):
  r,z=np.array(profile).T
  t=np.linspace(A,B,n+1)[None,:]
  P=np.stack((r[:,None]*np.cos(t),r[:,None]*np.sin(t),z[:,None]+t*0.),-1)
  if turn is not None:P=P@turn.T
  self.grid(P+at,ma,ao)
 def band(self,at,r0,r1,h,ma=3,ao=.89,n=192,A=0.,B=tau,b=.012,turn=None):
  z=h/2;b=min(.46*h,.44*(r1-r0),b)
  path=[(r1-b,-z),(r1-b*.25,-z+b*.24),(r1,-z+b),(r1,z-b),(r1-b*.23,z-b*.25),(r1-b,z),
        (r0+b,z),(r0+b*.25,z-b*.25),(r0,z-b),(r0,-z+b),(r0+b*.25,-z+b*.25),(r0+b,-z),(r1-b,-z)]
  self.lathe(at,path,ma,ao,n,A,B,turn)
 def box(self,at,size,b=.008,ma=3,ao=.88,R=None):
  dims=np.array(size)*.5;b=min(b,min(dims)*.85)
  def steps(h):return np.r_[np.array([-1.,-.7,0.])*b-h+b,np.array([0.,.7,1.])*b+h-b]
  for i in range(3):
   for j in [-1,1]:
    q=np.zeros((6,6,3));q[...,i]=j*dims[i];q[...,(i+1)%3]=steps(dims[(i+1)%3])[None,:];q[...,(i+2)%3]=steps(dims[(i+2)%3])[:,None]
    foot=np.clip(q,-dims+b,dims-b)
    N=unit(q-foot);P=foot+b*N
    if R is not None:P=P@R.T;N=N@R.T
    self.grid(P+at,ma,ao,N)
 def tube(self,L,r,ma=3,ao=.9,n=15):
  L=np.array(L);d=unit(np.gradient(L,axis=0))
  h=np.zeros(3);h[np.argmin(np.abs(d).max(0))]=1.
  X=unit(np.cross(d,h));Y=unit(np.cross(d,X))
  a=np.linspace(0,tau,n+1)[None,:,None]
  N=np.cos(a)*X[:,None,:]+np.sin(a)*Y[:,None,:]
  self.grid(L[:,None,:]+N*np.broadcast_to(r,len(L))[:,None,None],ma,ao,N)
 def bolt(self,at,r=.027,ma=4,n=8,R=None):
  self.lathe(at,[(r*1.17,0),(r*1.16,.118*r),(r*.97,.169*r),(r*.96,.571*r),(r*.83,.708*r),(r*.29,.71*r),(r*.26,.46*r),(.00001,.46*r)],ma,.83,n,turn=R)
 def clone(self,geom,xyz,R=None):
  v,f=geom;v=v.copy()
  if R is not None:v[:,:3]=v[:,:3]@R.T;v[:,3:6]=v[:,3:6]@R.T
  v[:,:3]+=xyz;self.add(v,f)
