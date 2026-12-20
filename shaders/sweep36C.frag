#version 430
//COMMON
uniform vec2 lodestar,blue,sister;
uniform float rad,tanF;
const vec3 amber=vec3(1.,.392,.101);
vec3 wandering(vec2 v,vec2 a,vec3 tint,float sz){
 vec2 r=v-a;
 float x=length(r)/sz;
 float flare=.073*exp(-abs(r.y)*1051.-abs(r.x)*38.)+.011*exp(-abs(r.y)*255.-abs(r.x)*22.);
 float s=atan(r.y,r.x);
 flare+=.081*pow(sq(cos(s*4.+.19)),11.)*exp(-.146*x);
 return tint*(7.4*exp(-x*x)+.391*exp(-x*.373)+.041*exp(-x*.083)+flare);
}
float loop(vec2 b,float theta,float root,float lengthA,float phase){
 vec2 z=rot(theta)*b;
 float local=atan(z.y,z.x)-.012*sin(u*12.+phase);
 float f=local/root;
 float h=length(z)-1.;
 float crest=lengthA*(1.+.18*sin(u*9.331+phase))*sqrt(max(0.,1.-f*f))-.015;
 float gw=.007+.004*sin(19.*u+phase+f*4.);
 float y=h-crest+.0056*sin(21.*f+phase+5.*u);
 float ribbon=exp(-sq(y/gw))+.511*exp(-sq((y+.021)/.017))+.17*exp(-sq((y+.019)/.055));
 return ss(1.02,.77,abs(f))*ribbon;
}
vec3 corona(vec2 b,float rr){
 float h=rr-1.;
 vec3 base=vec3(b/rr,.31*u);
 float shear=fb(vec3(base.xy*3.33,h*.95+.16*u),3)-.48;
 base.xy=rot(h*(.036+.271*shear))*base.xy;
 float a=fb(base*6.11,5);
 float c=fb(base*18.+2.3*a+vec3(h,.51*h,-1.16*h),6);
 float k=fb(base*58.+2.67*c+h*4.,4);
 float comb=ss(.32,.86,.293*a+.396*c+.311*k);
 comb*=.231+1.215*ss(.311,.746,.64*c+.36*a+.21*(k-.47));
 float prominence=.0;
 if(h<.391){
  prominence=loop(b,2.65,.139,.119,3.2)+loop(b,-1.14,.087,.089,2.18)+loop(b,-2.837,.151,.177,1.01)+loop(b,-.237,.061,.057,.01);
  prominence*=ss(.053,.171,rad)*(.12+k*c*1.4);
 }
 vec3 aur=vec3(1.,.265,.052)*(.244*exp(-43.*h)+.184*exp(-8.7*h))*(.232+1.12*comb);
 aur+=vec3(.636,.385,.264)*(.006+comb*.114)*exp(-h*(5.31-2.42*comb))*(.48+ss(.36,.68,a)*.89);
 float froth=fb(vec3(b/rr*61.4,h*29.1)+vec3(6.11,3.89,-7.143)*u,4);
 float channel=fb(vec3(b/rr*213.,h*82.3)+froth*3.9+vec3(1.,.714,-4.212)*u,3);
 aur+=vec3(.77,.17,.042)*ss(.583,.785,.51*froth+.49*channel)*exp(-36.*h);
 float jet=fb(vec3(b*37.,h*14.)+channel+vec3(.4,.33,-1.4)*u,5);
 float looplet=loop(b,2.69,.137,.124,3.1)+loop(b,-2.811,.146,.149,.91)+.7*loop(b,-2.778,.16,.164,.64);
 aur+=(prominence*vec3(1.48,.299,.042)+.42*looplet*vec3(1.17,.243,.069)*ss(.053,.174,rad))*ss(.163,.712,.56*channel+.24*jet+.2*froth)*1.27;
 float spic=ss(.491,.787,channel*.786+jet*.214);
 aur+=vec3(1.,.31,.059)*spic*exp(-h*64.)*(.217+.64*k)*ss(.04,.139,rad);
 return aur;
}
// Convective cells lie on the rotating photosphere. The dark lanes have
// lower brightness, and both faculae and cool regions travel with the flow.
float grain(vec3 p){
 vec3 i=floor(p),r=fract(p);
 float d1=4.,d2=4.;
 for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
  vec3 off=vec3(x,y,z);
  vec3 h=fract((i+off)*vec3(.1031,.11369,.13787));h+=dot(h,h.yzx+19.19);
  vec3 jitter=fract((h.xxy+h.yzz)*h.zyx);
  vec3 dv=off+mix(vec3(.051),vec3(.949),jitter)-r;
  float d=dot(dv,dv);
  d2=min(d2,max(d,d1));d1=min(d1,d);
 }
 return smoothstep(.001,.19,sqrt(d2)-sqrt(d1));
}
vec3 photosphere(vec3 n,float mu){
 n.xy=rot(.464*u-.17)*n.xy;
 n.yz=rot(.082*u)*n.yz;
 vec3 q=n*4.12;
 float conv=fb(q+vec3(.22,.134,.117)*u,6);
 float a=fb(q*2.143+2.66*conv,6);
 vec3 b=q*7.34+vec3(1.,-.4,1.12)*(conv*.82+a*2.61)+.47*u;
 float fil=fb(b,5);
 float small=fb(b*3.47+fil*2.57,4);
 float grit=fb(b*7.28+.91*small,3);
 float flare=ss(.54,.861,.21*conv+.46*a+.33*fil);
 float spots=ss(.34,.19,.37*conv+.36*a+.221*fil+.049*grit);
 float x=.29*conv+.31*a+.22*small+.106*grit+.074*fil;
 float scale=ss(.027,.135,rad)*ss(.114,.324,mu);
 vec3 roll=vec3(fil,small,fb(b+vec3(11.,3.3,.79),4))-.5;
 float approach=ss(1.026,1.363,u);
 vec3 cell=octave*(n*72.26+1.366*roll)+.317*u;
 float lanes=grain(cell);
 // Resolve smaller convective cells and a band of fine striations only as the star approaches.
 float outer=grain(cell*2.81+2.3*roll);
 float fibers=fb(vec3(b.x*.41+small*.44,b.y*1.91+fil,b.z*1.96+grit)*9.4,4);
 lanes=mix(lanes,.36*lanes+.54*outer+.47*(fibers-.33)-.034,approach);
 grit+=(fibers-.5)*approach*.41;
 float cold=ss(.367,.273,conv*.43+a*.47+fil*.1+.051*(grit-.53));
 float faculae=ss(.418,.65,fil)*ss(.457,.68,conv+.114*(a-.5));
 float penumbra=ss(.411,.322,.47*conv+.516*a+.014*fil+.153*(grit-.5))*(.55+.61*small);
 float granulation=scale*(.296*(lanes-.52)+.434*(grit-.5))+.098*(small-.456);
 float edge=.235+.765*pow(max(.0,mu),.79);
 float temp=.24+1.319*x+1.23*flare+.56*granulation-.67*spots-.32*penumbra;
 float glow=exp(4.17*(x-.469))*(.57+1.19*flare+.31*faculae+.17*fil+granulation);
 vec3 light=mix(vec3(1.,.10,.012),vec3(1.32,.718,.261),ss(.48,1.61,temp));
 vec3 energy=light*glow*edge*max(.044,1.-.63*spots-.624*cold-.308*penumbra);
 float oblique=1.-ss(.041,.51,mu);
 vec3 mantle=vec3(.241,.081,.016)*oblique*(.72+.57*grit+.56*(small-.47))+.135*vec3(.37,.102,.018)*(1.-mu);
 energy*=1.-ss(.22,.55,mu)*(.38*penumbra+.18*spots+.08*cold);
 return mantle+energy*(1.066+1.39*(1.-ss(.0,.042,rad)))+vec3(.121,.017,.005);
}
vec3 mapToBody(vec3 x){
 x.yz=rot(.271-.078*u)*x.yz;x.xz=rot(.11+.038*u)*x.xz;return x;
}
float clouds(vec3 pos,float lod){
 vec3 p=mapToBody(pos)*.0041;
 vec2 c=p.xy-vec2(2.2,1.25);
 p.xy+=rot(2.7*exp(-.47*dot(c,c)))*c-c;
 float front=fb(p+71.,5);
 vec3 w=p+1.23*vec3(front,fb(p+14.,4),front*.25);
 w.y*=1.8;
 float sw=fb(w*2.42,7);
 float puff=fb(w*10.+sw*3.,6);
 float detail=textureLod(talus,w.xy*.17,lod).r;
 detail+=.27*(textureLod(rock,w.xy*.76,lod+.96).r-.5)+.26*(fb(p*65.,4)-.5);
 return sat((front*.34+sw*.43+puff*.23-.513)*5.6+.924*(detail-.5));
}
float heightAt(vec3 p,float lod){
 vec3 w=p/380.;
 float a=fb(w,6);
 float b=fb(w*3.54+vec3(a,a*.46,a*.25),6);
 float hills=1.-abs(b-.47)*2.;
 vec2 st=p.xy*.00081+vec2(.033,.019)*b;
 float rock1=textureLod(rock,st,lod).r;
 float rock2=textureLod(talus,rot(.61)*st*2.71,lod+.9).r;
 float ice=textureLod(rock,rot(-.9)*st*7.11,lod+2.42).r;
 return a*.53+.31*hills+.27*(rock1-.5)+.14*(rock2-.5)+.063*(ice-.5);
}
vec3 surface(vec3 pt,vec3 d,vec3 L,float lod){
 vec3 P=mapToBody(pt),N=normalize(pt);
 vec3 E=normalize(cross(N,vec3(0.,1.,0.))),F=cross(N,E);
 float h=heightAt(P,lod),eps=1.21*exp2(lod);
 float dx=heightAt(P+eps*mapToBody(E),lod)-h;
 float dy=heightAt(P+eps*mapToBody(F),lod)-h;
 float land=smoothstep(.425,.431,h);
 vec3 n=normalize(N-land*10.*(dx*E+dy*F)/eps);
 vec3 albedo=mix(vec3(.138,.091,.066),vec3(.63,.68,.69),smoothstep(.515,.664,h+.039*fb(P*.45,4)));
 albedo=mix(vec3(.018,.057,.073),albedo,land);
 vec3 ambient=vec3(.117,.179,.254)*(.09+1.11*sat(dot(n,normalize(vec3(-.85,.14,.255)))));
 vec3 sunlight=4.7*sunpath(1.,dot(N,L))*sat(dot(n,L));
 vec3 c=albedo*(ambient+sunlight);
 c+=vec3(.003,.007,.015)*(1.-land);
 return c;
}

vec3 trace(vec2 v){
 vec2 q=(v-.5)*vec2(2.,.833333333)*tanF;
 vec3 d=normalize(vec3(q.x,1.,q.y)),L=normalize(vec3(lodestar.x,1.,lodestar.y));
 vec3 E=normalize(cross(L,vec3(0.,0.,1.))),F=cross(E,L);
 float r=sin(rad);
 float b=length(cross(d,L));float rr=b/r;
 vec2 projected=vec2(dot(d,E),dot(d,F))/r;
 vec3 C=cosmos(d)*(1.34-.86*ss(.015,.15,rad));
 C+=wandering(q,blue,vec3(.419,.767,1.),.0014);
 C+=wandering(q,sister,vec3(1.,.633,.382),.00101);
 if(rr<=1.){
  float z=sqrt(sat(1.-rr*rr));
  vec3 norm=normalize(cross(d,cross(d,L))/r-z*d);
  C=photosphere(norm,z);
 }else if(rr<6.){
  C+=corona(projected,rr)*ss(6.,3.71,rr);
 }
 float t=ss(1.037,1.893,u);
 float h=873.-281.*t;
 d.xz=rot(-.187*t)*d.xz;
 L.xz=rot(-.187*t)*L.xz;
 float pitch=-acos(R/(R+h))+.219-.179*t;
 d.yz=rot(pitch)*d.yz;
 L.yz=rot(pitch)*L.yz;
 vec3 eye=vec3(0.,0.,R+h);
 float ax=dot(d,eye);float b2=dot(cross(d,eye),cross(d,eye));
 float edge=sqrt(b2)-R;
 float dawn=.058+.79*ss(.0,.17,rad);
 float sunlit=exp(-sq((q.x-lodestar.x)*2.82));
 if(edge<0.){
  float t1=-ax-sqrt(max(0.,R*R-b2));
  vec3 pt=eye+d*t1;
  float lod=clamp(log2(1.62*t1*px.x),.0,3.5);
  vec3 surf=surface(pt,d,L,lod);
  float g=clouds(pt,lod);
  vec3 c=mix(surf,vec3(.561,.462,.366)*(.76+.57*g),g*.27);
  C=c*(.019+.218*dawn+.611*t)*vec3(1.,.614,.477);
  C+=t*(.084+.41*g)*vec3(1.,.402,.124)*exp(-3.18*abs(b-r))*
    (.33+1.21*sat(dot(normalize(pt),L)+.116));
  C+=t*vec3(.039,.065,.081)*(.24+.76*g)*exp(edge*.0011);
  // Layered cloud along the slant path above the actual ground intersection.
  if(t>0.){
   vec3 nadir=normalize(pt);float zen=sat(dot(nadir,L));
   vec3 dawnlit=sunpath(7.45,dot(nadir,L))*vec3(1.23,.934,.78);
   for(int k=0;k<3;k++){
    float level=k==0?2.63:k==1?6.3:11.8;
    vec3 hit=eye+d*(-ax-sqrt(max(.0,sq(R+level)-b2)));
    vec3 a=mapToBody(hit);
    vec3 px0=a*.029+float(k)*vec3(2.63,-.13,2.);
    float band=fb(px0*vec3(.4,1.71,.95),5);
    vec3 shift=vec3(.42*band,-.17*band,.24*band)+px0;
    float small=fb(shift*5.26,4);
    float sharp=clouds(hit+float(k)*vec3(27.,6.,14.),lod+.41);
    float thick=ss(.15,.905,sharp+.36*(band-.57)+.47*(small-.51));
    float sh=clouds(hit+L*6.7+float(k)*vec3(27.,6.,14.),lod+.4);
    float sidelight=ss(.046,.71,.286+1.97*(thick-sh)+.51*(small-.49));
    vec3 layer=vec3(.043,.035,.046)*(.29+.84*sidelight)
      +vec3(.79,.392,.191)*(.064+.4*zen)*(.09+.92*sidelight)
      +dawnlit*(.135+.53*zen)*(.17+.81*sidelight);
    float amount=(.15+.76*thick)*(.53+.47*band)*(k==0?.64:k==1?.38:.19);
    C=mix(C,layer,t*amount);
   }
   vec3 p=mapToBody(pt);
   float coarse=heightAt(p,lod+.15);
   vec3 wdir=normalize(cross(pt,vec3(0.,1.,0.)));
   vec3 adir=normalize(cross(wdir,pt));
   float local=heightAt(p+mapToBody(wdir)*4.,lod+.24);
   float tilt=heightAt(p+mapToBody(adir)*7.,lod+.24);
   float ridges=ss(.443,.571,coarse+.047*fb(p*.02,4));
   float light=ss(-.031,.062,(coarse-local)+.57*(coarse-tilt));
   float mineral=fb(p*vec3(.096,.029,.04)+vec3(.4,.2,.25)*fb(p*.049,4),4);
   vec3 bed=vec3(.11,.051,.023)*(.062+1.68*light*light)*(.39+.96*mineral);
   float exposed=ss(.86,.06,g)*ss(25.,471.,-edge);
   C=mix(C,C*(.742+.45*mineral)*vec3(.891,.955,1.17)+bed*ridges*(.51+.91*zen)+surf*vec3(.53,.42,.33),t*exposed*.847);
   C+=vec3(.073,.041,.026)*(.14+.84*mineral)*t*light*light*ss(.54,.82,g)*ss(13.,276.,-edge);
  }
  C+=dawn*vec3(.092,.037,.011)*exp(edge*.0067)*sunlit;
 }
 float glow=exp(-abs(edge-9.)*.0853)+.075*exp(-abs(edge-17.)*.019);
 C+=glow*(vec3(.015,.035,.076)+amber*(sunlit+.12)*dawn*1.12);
 C+=t*vec3(.826,.357,.137)*(.69*exp(-abs(edge-14.)*.034)+.291*exp(-abs(edge-21.)*.008))*(.191+sunlit);
 C+=t*vec3(.211,.076,.019)*exp(-abs(b-r)*16.)*ss(-41.,42.,edge);
 vec2 off=q-lodestar;
 float small=ss(.037,.002,rad);
 float factors=.00357+.00219*pow(rad*6.,1.51);
 float streak=.074*exp(-963.*abs(off.y)-13.2*abs(off.x))+.0097*exp(-173.*abs(off.y)-4.91*abs(off.x));
 float blades=pow(sq(cos(atan(off.y,off.x)*6.+.31)),12.);
 C+=vec3(1.,.642,.268)*(streak*(.266+.86*small)+.092*blades*exp(-46.*b)*small);
 C+=vec3(1.,.59,.251)*(.29*exp(-b*196.)+.043*exp(-b*28.)+.051*exp(-b/(.043+rad*1.19)));
 return C*(1.-.147*t);
}
void main(){
 vec3 sum=vec3(0.);
 for(int j=0;j<spp;j++){
  float k=(float(j)+.5)/float(spp)-.5;
  sum+=trace(uv+vec2(.72,-1.)*k*px);
 }
 color=vec4(sum/float(spp),1.);
}