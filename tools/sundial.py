"""The sundial from the three-sun sequence. Run directly to generate the metalwork and stone bed."""
from geometry import Build, np, pack, Rotation, tau, unit, radial, rz, faces
from mesh import model
from pathlib import Path

from scipy.ndimage import map_coordinates
rng=np.random.default_rng(22149);draw=rng.uniform
field=rng.normal(0,1,(517,517))

def original_yoke():
 b=Build()
 # weather-sealed base and index wheel
 b.lathe([0,0,0],[(.728,-.034),(.728,.063),(.71,.086),(.582,.094),(.562,.116),(.545,.187),(.51,.207),(.379,.221),(.325,.279),(.265,.315),(.254,.414),(.194,.433),(.144,1.214),(.158,1.36),(.147,1.45),(.001,1.47)],3,.85,192)
 for z,r,k,h,mat in [(.024,.759,.064,.041,5),(.097,.574,.095,.024,4),(.164,.571,.096,.042,4),(.223,.427,.105,.043,3),(.25,.388,.12,.03,5),(.317,.313,.066,.038,4),(.407,.269,.084,.064,3),(.464,.223,.061,.028,4),(.538,.21,.063,.035,5),(1.192,.181,.053,.024,4),(1.235,.177,.049,.03,4),(1.365,.211,.087,.092,3),(1.412,.218,.088,.026,5)]:
  b.band([0,0,z],r-k,r,h,mat,n=160,b=.006)
 for j in range(24):
  th=tau*(j+.5)/24
  b.bolt(radial(th,.645,.089),.032,5,6)
  b.bolt(radial(th,.478,.208),.024,3)
  if j%2==0:
   b.tube([radial(th,.477,.209),radial(th,.352,.32),radial(th,.249,.493),radial(th,.207,.713),radial(th,.144,1.169)], [.032,.037,.027,.018,.011],3 if j%4 else 4)
   b.box(radial(th,.19,1.328),[.062,.062,.153],.009,3,R=rz(th))
  for t in range(5):b.box(radial(th+.05236*t,.55,.173),[.049,.008,.018 if t else .034],.001,5 if t==0 else 3,R=rz(th+.05236*t))
 # The lower arc is suspended from a transverse shaft. Two crescent vanes and laced spokes.
 Q=Rotation.from_euler('x',np.pi/2).as_matrix()
 c=np.array([0.,0.,1.978])
 for r0,r1,h,mat,small,stop in [(.501,.607,.106,3,.005,.52),(.492,.514,.127,5,.003,.52),(.581,.612,.129,4,.003,.52),(.311,.334,.083,4,.003,.18)]:
  b.band(c,r0,r1,h,mat,.88,276,-np.pi-stop,stop,small,Q)
 for k in range(89):
  th=-np.pi-.51+k*(np.pi+1.02)/88
  if not k%8:
   b.bolt(c+Q@radial(th,.549,.056),.023,4,8,Q)
   b.box(c+Q@radial(th,.555,0.),[.147,.028,.119],.005,3,.89,Q@rz(th))
  else:
   b.box(c+Q@radial(th,.535,.054),[.047 if k%4 else .074,.008,.008],.002,5,.86,Q@rz(th))
 for side in [-1,1]:
  for ang in [.12,.68,1.12]:
   th=-ang if side>0 else np.pi+ang
   b.tube([c+Q@radial(th,r) for r in [.103,.31,.504]],[.028,.018,.021],4)
  t=np.linspace(-.45,1.,127)
  def limb(t):
   return c+np.stack([side*(.537-.13*t-.18*t*t),t*0.,.287+.37*t-.034*t*t],-1)
  # tapered fins, bright meridian inset and brass tip
  b.tube(limb(t),.013+.055*(1.-t**2),3,n=40)
  b.tube(limb(t)+np.c_[0.*t,-.013-.053*(1.-t*t),0.*t],.005+.009*(1.-t*t),4,n=18)
  for t0 in [.03,.162,.251,.577,.962]:
   u=np.linspace(t0-.026,t0+.026,8)
   b.tube(limb(u),.021+.055*(1.-u*u),4,n=32)
  end=limb(np.array([1.]))[0]
  b.band(end,.0001,.038,.071,5,turn=Q,n=49)
  b.bolt(end+[0.,-.038,0.],.023,4,8,Q)
  b.tube([c+[0,0,0],end],.006,5)
  # pinned flanges
  for th in [.378,-.14]:
   pos=c+Q@radial(th if side==1 else np.pi-th,.549)
   b.band(pos,.001,.074,.151,3,n=60,turn=Q)
   b.band(pos,.042,.069,.168,4,n=48,turn=Q)
   b.bolt(pos+[0,-.083,0],.043,5,6,Q)
 for r0,r1,d,mat in [(.041,.129,.188,3),(.097,.119,.216,4),(.043,.081,.247,5)]:
  b.band(c,r0,r1,d,mat,turn=Q,n=134,b=.006)
 b.tube([c+[0,0,-.454],c,c+[0,0,.78]],[.026,.022,.006],5)
 # external bands and threaded tension adjustment just below the rim
 for sign in (-1,1):
  b.box([sign*.168,-.112,1.393],[.095,.163,.153],.014,3)
  b.bolt([sign*.168,-.195,1.39],.034,4,8,Q)
  b.tube([[sign*.193,-.138,1.33],[sign*.235,-.143,1.444],[sign*.428,-.048,1.637]], [.014,.013,.011],5)
 return b.finish()

def orient(b):
 v,f=b.finish();tri=v[f[:,:3],:3]
 which=np.einsum('ij,ij->i',np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),v[f[:,0],3:6])<0
 f[which]=f[which,::-1]
 return v,f

def fork():
 b=Build();b.add(*original_yoke())
 # Face rings on the ball race and vernier shaft
 c=np.array([.0,.0,1.978]);q=Rotation.from_euler('x',np.pi/2).as_matrix()
 for k,r0 in enumerate([.073,.079,.112,.119]):
  b.band(c+[0,-.109 if k!=3 else -.041,0],r0,r0+.006,.037 if k!=3 else .016,8 if k%2 else 5,n=112,turn=q)
 for j in range(28):
  a=tau*j/28
  b.bolt(c+q@radial(a,.091,.107),.0058,4,7,q)
 for j in range(18):
  a=-np.pi-.403+(.806+np.pi)*j/17.
  b.box(c+q@radial(a,.596,.066),[.023,.011,.016],.003,5,R=q@rz(a))
  b.bolt(c+q@radial(a,.596,.074),.0041,8,7,q)
 for j in range(12):
  a=tau*(j+.25)/12
  for r0,z in [(.223,.46),(.184,1.21),(.209,1.373)]:
   rot=rz(a)@Rotation.from_euler('y',np.pi/2).as_matrix()
   b.bolt(radial(a,r0-.004,z),.014,8,6,rot)
 for j in range(4):
  b.band([0,0,.608+.043*j],.149,.202-.006*j,.009,8 if j==0 else 5,n=103)
  b.band([0,0,1.079+.016*j],.142,.162,.006,4,n=96)
 return orient(b)

def n(x,y,k,s=0):
 return map_coordinates(field,[x*k+73.4*s+136,y*k+181.97*s+296],order=3,mode='wrap',prefilter=False)

def smooth(x):
 x=np.clip(x,0,1);return x*x*(3-2*x)

def flagstone(b,a,d,h,k):
 ny,nx=max(16,int((k-h)*57)),max(22,int((d-a)*57))
 S,U=np.meshgrid(np.linspace(0,1,nx),np.linspace(0,1,ny))
 x=a+(d-a)*S;y=h+(k-h)*U
 j=np.minimum(x-a,d-x);p=np.minimum(y-h,k-y)
 coarse=n(x,y,3.9);fine=n(x,y,17);grain=n(x,y,40)
 width=.013+.014*smooth(fine+.56)+.034*smooth(coarse-.06)
 gap=.004+draw(.0007,.005)+.0037*n(x,y,8.07,4)
 chip=np.maximum(0.,1.-np.minimum(j,p)/width)
 lost=draw(.028,.156)*smooth(.58+coarse+fine*.39)
 nib=np.maximum(lost-(j+p)*.951,0.)
 offset=gap+.007*chip*smooth(fine+.82)+.51*nib
 x=x+(1-2*S)*offset;y=y+(1-2*U)*offset
 x+=.019*n(x,y,1.61,2.4)+.002*n(x,y,7.,4.6)
 y+=.022*n(x,y,1.87,1.5)+.002*n(x,y,11.,3.2)
 # One split stone in six. Cracking propagates back from the hot border.
 crack=0.
 if draw()<.203:
  tip=draw(.47,1.6)
  v=draw(.12,.85)-S+U*draw(-.421,.34)+.082*n(x,y,3.1,4)+.018*fine
  crack=np.exp(-abs(v)*78)*smooth((tip-U)*5)
  if draw()<.38:
   crack+=np.exp(-np.abs(v+.16*(U-.44)+.041*n(x,y,1.97,5))*118)*smooth((.49-U)*6)
 bevel=chip**1.31*(.009+.016*smooth(grain*1.76+fine))
 tilt=(U-.5)*draw(-.017,.016)+(S-.5)*draw(-.012,.012)
 z=draw(-.006,.004)+tilt+.0027*coarse+.0022*fine+.0014*grain-bevel-.029*crack-.282*nib
 age=(draw(.79,1.028)-.32*chip-.287*crack-.99*nib+.059*grain).clip(.31,1.)
 xyz=np.stack([x,y,z],axis=-1)
 b.grid(xyz,2,age)
 wall=np.concatenate([xyz[0,:-1],xyz[:-1,-1],xyz[-1,::-1],xyz[-2::-1,0]])
 base=wall.copy();base[:,2]=-.149
 b.grid(np.stack([base,wall]),2,np.array([[.244],[.596]]))

def flags():
 b=Build();b.box([0,-2.,-.242],[15.,11.907,.257],.036,1,.32)
 rows=np.array([-7.77,-6.26,-5.33,-4.27,-2.77,-1.36,-.651,.714,1.49,2.807,3.76])
 for y0,y1 in zip(rows,rows[1:]):
  l=-7.31
  while l<7.309:
   u=min(7.31,l+draw(1.01,2.811))
   if 7.31-u<.693:u=7.31
   flagstone(b,l,u,y0,y1)
   l=u
 for sign in [-1.,1.]:
  x=sign*7.46
  b.box([x,-2,-.119],[.286,12.,.332],.021,3)
  for j in range(24):
   b.bolt([x,j*.5-7.76,.043],.047,4)
   b.box([x+.076*sign,j*.5-7.68,.05],[.039,.201,.012],.005,5)
  for h in [5.87,6.013]:
   for y0,y1 in zip(rows,rows[1:]):
    d=.012 if h>6 else .027
    b.box([sign*h,(y0+y1)/2,.003],[d,y1-y0-.019,.017],.003,4 if h<6 else 8)
  for j in range(53):
   y=-7.372+.209*j
   pos=[sign*5.937,y,.009]
   b.box(pos,[.201 if not j%4 else .091,.024,.014],.004,8 if not j%4 else 4)
   if not j%4:b.bolt([sign*5.727,y,.002],.029,5,6)
 for y in [-7.83,3.83]:
  b.box([0,y,-.093],[15.2,.16,.266],.011,3)
  for j in range(60):
   b.box([j*.25-7.39,y,.031],[.043,.22,.027],.005,4)
 # Segmented rings incised around the foot and a series of oblique check marks
 for rr in [.892,1.128,3.438]:
  for j in range(16):
   gap=draw(.0012,.004)
   a=j*tau/16+.092
   b.band([0.,0.,-.004],rr-.028 if rr<2 else rr-.016,rr,.027,4 if rr<2 else 3,n=46,A=a+gap,B=a+tau/16-gap,b=.004)
 for m in range(144):
  a=m*tau/144.
  h=.114 if not m%6 else .043
  b.box(radial(a,1.128+h*.508,.006),[h,.017,.016],.002,8 if not m%6 else 4,R=rz(a))
  if m%2:continue
  b.bolt(radial(a,.947,.004),.016,5)
  if m%8:continue
  for j in range(-2,3):
   q=a+.015*j
   b.box(radial(q,3.524,.005),[.137 if not j else .056,.017,.016],.003,4,R=rz(q))
 return orient(b)

if __name__=="__main__":
 model("Sundial", *fork(), Path("Sundial.glb"))
 model("Pavement", *flags(), Path("Pavement.glb"))
