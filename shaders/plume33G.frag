#version 430
//COMMON
// The coordinates follow rising air, with slower lateral entrainment in the surrounding cloud deck.
vec2 axisAt(float h,float t){
 float adv=h-10.3*t-4.7*t*t;
 return vec2(-.27+.209*h+1.23*sin(.255*adv+.45*t)+.37*sin(.741*adv),
               .34+.138*h+.51*cos(.394*adv-.91*t));
}
float mass(vec3 p,float t,int lod){
 float z=p.z;
 float bar=z-3.54;
 vec2 r=p.xy-axisAt(bar,t);
 float sig=length(r*vec2(.914,1.091));
 if(z>9.25&&(sig>11.4||z>11.3+21.98*t*t))return 0.;
 // A slow front with dark, almost transparent valleys, then a band of fractured puffs.
 vec3 q=p*vec3(.293,.212,.325)+t*vec3(-.84,.32,-.12);
 float macro=fb(q*.414,4);
 float fold=fb(q*1.081+macro*.82,4);
 float base=4.02+6.38*(macro-.51)+2.59*(fold-.49)-.035*(p.x+8.);
 float layer=(base-z)*.503;
 float lash=fb(q*1.72+vec3(-1.2,0.,-.2)*t,3);
 layer+=.23*(lash-.53);
 vec2 col=r+vec2(7.93-1.24*t,.97*sin(bar*.54-6.5*t)-1.5);
 float shed=(1.77+.54*lash-length(col))*.483;
 float boil=fb(p*vec3(.63,.71,.519)-vec3(0.,0.,t*6.53),4);
 float puff=min(shed+(boil-.56)*1.72,(base+6.34*t*t-.641-z+.78*fold)*.46);
 layer=max(layer,puff);
 float cover=layer;
 float flow=0.;
 if(sig<11.8){
   float h=max(.0,bar);
   float rise=bar-10.3*t-4.7*t*t;
   vec2 w=rot(.128*rise+.6*t)*r;
   // The broad plume entrains the slab. The head rolls over, and the outer lobes peel off.
   float head=6.8+20.7*t*t;
   vec3 knot=vec3(w*.341,rise*.278);
   vec3 e=vec3(fb(knot*.75+11.,3),fb(knot.yzx*.89+17.3,4),fb(knot.zxy*.64-5.31,3))-.5;
   knot+=e*.59;
   float a=fb(knot*.894+35.,4);
   float b=fb(2.32*knot+1.37*a,4);
   float side=2.49+3.73*exp(-h*.382)+.54*cos(rise*.931+1.63*a)+.63*sin(.662*rise-1.73);
   float cap=head-z;
   float roll=exp(-sq((cap-.67)/1.872));
   float body=(side-sig+.89*roll)*.245+1.72*(a-.497)+1.31*(b-.502);
   float crown=.252*(cap+5.82*(a-.527)+2.9*(b-.5)-.111*sig*sig);
   float sail=min(body,crown);
   vec2 sat1=r+vec2(5.16-.095*h+.48*sin(rise*.69+.426),.51-.609*sin(.87*rise));
   vec2 sat2=r-vec2(4.36+.24*cos(rise*.795),1.8-.345*sin(.91*rise));
   float arm1=(1.31-length(sat1))*.396+(b-.521)*1.82+(a-.499);
   float arm2=(1.07-length(sat2))*.471+(a-.486)*1.811+(b-.5);
   sail=max(sail,min(arm1,(5.39+15.782*t*t-z)*.38));
   sail=max(sail,min(arm2,(5.67+17.108*t*t-z)*.316));
   flow=ss(-.62,.42,sail-layer)*ss(11.2,7.7,sig);
   q=mix(q,knot*1.336+vec3(.426,.82,1.43),flow);
   fold=mix(fold,b,flow);
   cover=max(layer,sail);
 }
 if(cover<-.66)return 0.;
 vec3 parcel=q*3.89+fold*1.53;
 float kernel=fb(parcel,lod==0?5:3);
 float filaments=lod==0?fb(parcel*3.787+1.58*kernel,4):.5;
 float chips=lod==0?noise(parcel*20.41+2.*filaments):.5;
 float rag=(kernel-.502)*1.416+(filaments-.49)*.746+.131*(chips-.53);
 float soft=ss(-.193,.532,cover+rag);
 return soft*(.399+.54*kernel+.296*filaments)*(.951+.136*flow);
}
vec3 trace(vec2 uv0,float t,float jitter){
 float u0=t*t*(3.-2.*t);
 vec3 eye=vec3(-6.4+12.11*t,-22.4+2.7*t,3.55+6.44*pow(t,1.11));
 vec3 dir=look(uv0, .931-.119*t,-.163+.295*t,.087-.146*t,-.091+.163*t);
 vec3 L=normalize(vec3(1.196,.851,.218));
 float mu=sat(dot(L,dir));
 vec3 gold=vec3(1.,.57,.228);
 float haze=exp(-abs(dir.z+.022*eye.z*.31)*9.);
 vec3 sky=mix(vec3(.0011,.0051,.017),vec3(.064,.19,.307),exp(-max(.0,dir.z)*5.1-.152*(eye.z-4.)));
 sky+=haze*mix(vec3(.094,.182,.258),vec3(.53,.334,.185),pow(mu,3.));
 sky+=gold*(.387*pow(mu,6.)+.887*pow(mu,34.)+3.51*pow(mu,211.));
 float top=12.71+16.*t;
 float tmax=dir.z>.0?min(52.,(top-eye.z)/dir.z):min(52.,(eye.z-1.1)/max(-dir.z,.005));
 vec3 C=vec3(.0);float Tr=1.;
 vec3 high=vec3(dir.xy/(.177+abs(dir.z)),dir.z)*vec3(1.67,3.21,1.4);
 high+=vec3(-.31,.115,-.7)*t;
 float cirrus=fb(high+.77*fb(high*.63,3),5);
 float ref=fb(high*vec3(3.71,6.11,2.37)+1.24*cirrus,4);
 sky+=vec3(.077,.101,.137)*ss(.532,.813,.59*cirrus+.41*ref)*ss(.019,.278,dir.z);
 const int samples=254;
 float stepL=tmax/float(samples);
 float scatter=.068+.652*pow(mu,5.)+2.64*pow(mu,26.);
 for(int i=0;i<samples;i++){
  if(Tr<.006)break;
  float dist=stepL*(float(i)+jitter);
  vec3 x=eye+dir*dist;
  float a=mass(x,t,0);
  if(a<.006)continue;
  float tau=0.;float seg=.091;
  for(int j=0;j<8;j++){
   tau+=mass(x+L*seg,t,1)*min(2.37,seg*.871);
   seg*=1.981;
  }
  float sun=exp(-tau*2.57)+.31*exp(-tau*.618)+.051*exp(-tau*.163);
  float amb=ss(1.7,7.4,x.z)*.72+.28;
  float thin=.69*mass(x+vec3(.02,.104,.969),t,1)+.47*mass(x+vec3(-.27,.38,2.81),t,1);
  vec3 blue=vec3(.036,.075,.131)*amb*(.126+.89*exp(-1.629*thin)+.173*exp(-.2*tau));
  blue+=vec3(.017,.023,.035)*(.29+.61*amb);
  float silver=exp(-tau*5.14)*(.78+.34*mu);
  vec3 direct=vec3(1.,.674,.355)*(.269+.82*scatter+.319*(1.-a))*sun+.203*silver*vec3(.87,.825,.75);
   vec3 c=mix(blue+direct,sky,1.-exp(-.0064*dist));
  float absorb=1.-exp(-a*stepL*4.29);
  C+=c*(Tr*absorb); Tr*=1.-absorb;
 }
 vec3 col=C+Tr*sky;
 float gate=ss(.008,.370,t);
 return mix(vec3(.168,.207,.253)+gold*.108*(1.-uv0.y),col,gate);
}
void main(){
 vec3 sum=vec3(0.);
 float j0=rnd(gl_FragCoord.xy);
 for(int j=0;j<spp;j++){
  float k=(float(j)+.5)/float(spp)-.5;
  sum+=trace(uv+vec2(.72,1.)*k*px,u+.37*k/72.,(float(j)+j0)/float(spp));
 }
 color=vec4(sum/float(spp),1.);
}