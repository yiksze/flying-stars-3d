#version 430
//COMMON
in vec3 world,normal,local,rest;
in vec2 surface;
out vec4 target;
layout(std430,binding=4) readonly buffer Motion {vec4 row[];};
float shade(vec3 N,int j,out float valid){
 vec3 q=.5+.5*lightPos(world,j);
 valid=1.-ss(.41,.492,max(abs(q.x-.5),abs(q.y-.5)));
 if(valid<.001||q.z<.0||q.z>1.)return 1.;
 vec3 L=normalize(star.xyz);
 float bias=.000054+.000074/(abs(dot(N,L))+.157);
 if(shot==37)bias*=.471;
 if(j==0)bias*=.46;
 float s=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
  vec2 o=vec2(x,y)/float(textureSize(sunA,0).x);
  float z=j==0?texture(sunA,q.xy+o).r:texture(sunB,q.xy+o).r;
  s+=step(q.z-bias,z);
 }
 return s/9.;
}
// Use blocker distance and source radius for the penumbra on the satellite.
float umbra(vec3 normal,float previous){
 vec3 st=.5+.5*lightPos(world,0);
 float mu=dot(normal,normalize(star.xyz));
 if(mu<=.01 || age<2.0 || max(abs(st.x-.5),abs(st.y-.5))>.47)return previous;
 float bias=.000058+.000032/(.15+mu);
 float depth=texture(sunA,st.xy).r;
 float separation=max(.0,st.z-depth-bias);
 float radius=clamp(separation*16.*star.w/2.62,.00021,.019);
 float spin=6.28318*rnd(gl_FragCoord.xy);
 vec2 v=vec2(cos(spin),sin(spin));
 float s=0.;
 vec3 L=normalize(star.xyz), X=normalize(cross(L,vec3(0.,0.,1.))),Y=cross(L,X);
 vec2 grad=vec2(dot(normal,X),dot(normal,Y))*(2.62/(16.*max(.1,mu)));
 for(int i=0;i<17;i++){
  vec2 delta=radius*sqrt((float(i)+.5)/17.)*v;
  s+=step(st.z+dot(grad,delta)-bias,texture(sunA,st.xy+delta).r);
  v=mat2(-.737369,.67549,-.67549,-.737369)*v;
 }
 return mix(previous,.023+.977*s/17.,ss(.0003,.0015,separation));
}
vec3 tri(sampler2D t,vec3 x,vec3 n){
 vec3 w=pow(abs(n),vec3(5.));
 w/=max(.001,w.x+w.y+w.z);
 return texture(t,x.yz).rgb*w.x+texture(t,x.xz).rgb*w.y+texture(t,x.xy).rgb*w.z;
}
vec3 magma(float x){
 x=sat(x);
 return vec3(1.71,.159,.009)*x*x+vec3(2.73,1.43,.338)*pow(x,6.);
}
vec3 planet(int id,vec3 N,vec3 ray,float D,vec3 L,float shadow){
 vec3 p=local;
 vec3 R=normalize(rest);
 float ao=surface.y;
 float q=dot(normalize(p),normalize(vec3(1.,-.397,.311)));
 if(id==23&&q<.46&&ao>.68){R=normalize(p);N=R;}
 float mu=sat(-dot(N,ray));
 float rim=pow(1.-mu,3.);
 float front=sat(dot(N,L));
 vec3 skylight=vec3(.091,.133,.204)*(.68+.37*N.z);
 vec3 sunlight=vec3(3.931,2.526,1.437)*shadow*front;
 if(id==25){
  float hot=ss(.735,.99,ao)*ss(6.5,1.55,length(world));
  float albedo=.053+.075*ao+.071*abs(dot(ray,N));
  return albedo*(sunlight+skylight)+magma(hot*.76*(.56+.56*sat(dot(N,L)*.5+.55)))+vec3(.046,.017,.009)*ss(6.3,1.1,length(world));
 }
 vec3 u=normalize(p);
 float a=fb(p*5.37,6);
 float b=fb(p*15.2+vec3(.89,1.39,3.27)*a,7);
 float f=fb(p*49.23+2.67*b,5);
 float g=fb(p*178.92+1.78*f,4);
 vec3 strata=tri(stone,p*10.81,R);
 float distort=.39*a+.31*b+.217*f+.083*g;
 if(id==20||(id==23&&q<.46&&ao>.68)){
  // Scoured continental shelf, salt flats and the last thin cloud filaments.
  vec3 base=vec3(.013,.036,.048)*(.36+.78*f);
  float h=.59*a+.27*b+.14*f+.04*(g-.5);
  float land=ss(.423,.439,h);
  float reliefA=tri(relief,p*2.322,u).r,reliefB=tri(relief,p*9.531,u).r;
  vec3 m=pow(strata,vec3(2.016));
  vec3 ridges=m*mix(vec3(.278,.352,.364),vec3(.687,.449,.248),ss(.35,.68,distort+reliefA*.184));
  ridges*=.57+.64*reliefA+.32*reliefB;
  ridges+=vec3(.33,.34,.34)*ss(.627,.73,.73*h+.27*reliefA)*(.38+.96*g);
  base=mix(base,ridges,land)+vec3(.152,.19,.186)*exp(-abs(h-.431)*132.);
  float deflect=ss(.41,.81,q)*ss(.2,3.11,tm);
  vec3 wv=vec3(1.,-.397,.311)*(.128*tm*tm)*deflect;
  vec3 c=p*7.11+vec3(.022,.014,-.011)*tm-wv;
  float cloud=fb(c+vec3(.86,1.31,.66)*fb(c*1.7,5),6);
  float cirrus=fb(c*9.29+vec3(2.71*cloud,3.95*cloud,1.03*a),5);
  float veil=ss(.519,.739,cloud+.15*(cirrus-.4)+.104*(f-.5))*(.94-.77*deflect);
  float shore=exp(-abs(h-.435)*123.);
  float reef=tri(relief,p*15.815,u).r;
  base+=vec3(.009,.069,.082)*(1.-land)*ss(.324,.43,h)*.64;
  base*=.69+.45*reef+.194*reliefA;
  float ridged=ss(.49,.68,h+.1*(reef-.5));
  base+=vec3(.134,.148,.154)*ridged*ss(.324,.665,g)*(1.-.81*deflect);
  base*=1.-.33*ss(.50,.713,cloud+.14*(f-.52));
  vec3 n=tri(detail,p*6.81,u)*2.-1.;
  vec3 slope=n.x*vec3(.91,-.401,.26)+n.y*vec3(.33,.66,-.79);
  N=normalize(N+land*(.36+.44*ridged)*(slope-dot(slope,N)*N));
  float reflectivity=pow(sat(dot(N,normalize(L-ray))),137.)*(1.-land)*.78*shadow;
  vec3 direct=shadow*vec3(3.9,2.31,1.296)*sat(dot(N,L)+.031);
  vec3 col=mix(base,vec3(.473,.505,.554)*(.44+.8*cirrus)+vec3(.054,.027,.006)*shore,veil)*(.87*direct+skylight);
  col+=vec3(.012,.029,.051)*(1.-front)*(.44+.615*veil+.61*rim);
  col+=vec3(1.,.708,.459)*reflectivity;
  float spill=ss(.39,.78,q)*ss(.03,4.23,tm);
  float faults=ss(.063,.008,abs(.43*f+.36*b+.21*g-.53))*(.2+.65*ss(.53,.69,g));
  float vein=fb(p*329.+2.58*g,4);
  float hair=ss(.034,.001,abs(.61*f+.265*g+.125*vein-.462));
  float t1=.83*faults*ss(.27,.61,.49*b+.51*vein)+.37*hair*ss(.342,.51,f);
  col+=magma(spill*sat(t1)*.91)*(.85+.41*vein);
  col+=vec3(.049,.089,.136)*rim*(1.-.8*spill);
  float landCut=spill*ss(.489,.812,q);
  float erosion=tri(relief,p*12.441,u).r;
  vec3 shards=pow(tri(stone,p*17.707,u),vec3(2.17));
  float spall=ss(.451,.663,.35*g+.364*erosion+.286*f);
  float gradient=ss(.27,.68,abs(dot(N,normalize(p))));
  float skin=.114+.462*ss(.18,.59,n.y+.24*n.x);
  float impact=abs(f*.41+vein*.35+.24*g-.517);
  float band=fb(p*36.83+vec3(1.19,1.81,.36)*g+.32*f,4);
  float etch=ss(.026,.002,impact)*ss(.412,.627,vein+.124*g)*ss(.374,.652,band);
  col*=mix(1.,.36+.531*erosion+.446*spall+.23*skin,landCut);
  col+=landCut*(.297+spall)*shards*vec3(.34,.191,.139)*(.287+.79*gradient);
  col+=magma(etch*.712*landCut)*(.161+.558*vein);
  col+=vec3(.148,.057,.013)*landCut*ss(.454,.821,.53*vein+.47*g)*(.11+spall);
  return col+vec3(.287,.072,.015)*spill*(.054+.85*rim);
 }
 if(id==21){
  vec3 curl=p*17.4-vec3(.74,.26,.17)*tm+vec3(b*3.25,.63*f,1.25*a);
  float flow=fb(curl,6);
  float layer=fb(curl*4.22+flow*3.8,6);
  float heat=.26*b+.176*f+.136*g+.264*flow+.164*layer;
  // Hot conduits, a slower raft and the scalloped edge of its crust.
  float bubbles=fb(58.14*curl+6.21*layer,4);
  float refreeze=ss(.347,.754,layer*.42+flow*.359+bubbles*.221);
  float core=ss(.337,.683,heat+.072*(bubbles-.5));
  float dark=ss(.561,.647,flow*.56+layer*.196+g*.165+bubbles*.079);
  float margin=4.*dark*(1.-dark);
  float visible=.282+.608*core+.238*margin+.094*(bubbles-.54);
  float hot=sat(visible*(1.-.846*dark));
  vec3 glass=pow(strata,vec3(2.08))*(.086+.146*refreeze);
  return magma(hot)*(.74+.472*layer)+glass*dark+vec3(.019,.006,.004);
 }
 float hot=id==22?ao:1.-ao;
 float bulge=ss(.012,.51,length(world)-.961);
 float temp=ss(.229,.763,.47*hot+.26*f+.21*distort+.16*g-.13*bulge);
 if(id==22)temp*=.036+.87*ss(.41,.72,ao);
 // Radial strata continue between walls. All textures follow the object.
 float coarse=tri(relief,p*4.893,R).r;
 vec3 q0=vec3(.52,.33,-.13)*f+.614*(g-.5);
 float angular=fb(p*101.3+q0+4.39*b,4);
 float tiny=fb(p*261.89+1.62*angular,4);
 float scar=length(p)*383.+8.87*b+2.03*angular+1.128*g;
 float layer=sin(scar)+.531*sin(2.623*scar+2.01*f)+.307*cos(3.677*scar+3.04*tiny);
 float seam=ss(.072,.004,abs(.321*coarse+.315*angular+.273*f+.091*tiny-.49));
 float cooled=ss(.443,.659,.46*f+.214*coarse+.142*g+.184*angular+.032*layer);
 float roof=ss(.967,1.042,length(p));
 float pressure=.56*seam+.24*ss(.42,.81,g)+.11*layer+.143*(tiny-.39);
 float heatFront=ss(.32,.594,q)*ss(.07,1.7,tm)*(.304+.78*ss(4.25,1.14,length(world)));
 float glow=sat(temp*(.536+pressure*.672)-.232*cooled-.21*roof);
 float shelf=ss(-1.24,1.114,layer);
 vec3 rock=pow(strata,vec3(2.23))*(.158+.18*shelf+.167*g);
 rock=mix(rock,vec3(.023,.022,.028),.51*cooled);
 vec3 bump=tri(detail,p*12.7,R).rgb*2.-1.;
 vec3 NN=normalize(N+.584*(vec3(.732,-.47,.279)*bump.x+vec3(.72,.879,.282)*bump.y));
 vec3 fill=vec3(.176,.219,.299)*(.5+.393*NN.z);
 vec3 ref=vec3(.828,.169,.045)*heatFront*(.23+.77*sat(.53-.5*dot(normalize(world),NN)));
 float level=length(p)*756.+19.25*b+4.72*angular+3.326*tiny;
 float seam2=ss(.093,.006,abs(.6*angular+.171*f+.229*tiny-.563));
 float edge=ss(.554,.872,sin(level)*.31+.28*shelf+.412*tiny);
 float melt=ss(.723,.197,abs(dot(R,normalize(p))))*heatFront;
 rock*=.627+.33*edge+.375*ss(.37,.696,coarse+.2*g);
 vec3 cold=rock*(vec3(3.02,2.31,1.667)*shadow*sat(dot(NN,L))+fill+ref);
 float spec=pow(sat(dot(NN,normalize(L-ray))),51.);
 cold+=vec3(.247,.162,.087)*spec*shadow*cooled;
 float fracture=sat(glow+.322*melt*seam2+.182*edge);
 cold+=heatFront*magma(fracture)*(.093+.16*edge)*(.57+.71*tiny);
 cold+=vec3(.164,.036,.006)*melt*(.107+.649*shelf)*(.2+seam2*.52+edge*.6);
 return cold+heatFront*(magma(glow)*(.739+.465*tiny)+vec3(.123,.031,.009)*(.078+.649*rim+.173*seam));
}
void main(){
 int id=int(round(surface.x));
 vec3 N=normalize(normal),ray=normalize(world-eye),L=normalize(star.xyz);
 if(dot(N,ray)>0.)N=-N;
 float v0,v1;
 float s0=shade(N,0,v0),s1=shade(N,1,v1);
 float s=mix(mix(1.,s1,v1),s0,v0);
 float D=length(world-eye);
 vec3 c;
 if(id==31){
  mat3 R=transpose(mat3(row[76023].xyz,row[76024].xyz,row[76025].xyz))/max(satRad,.000001);
  float clock=age-.166*ss(4.,4.54,age)*ss(6.2,4.75,age);
  c=selene(normalize(rest),transpose(R)*ray,transpose(R)*L,umbra(N,s),1.-.977*ss(3.18,6.962,clock));
  c*=1.-.126*ss(5.81,6.42,age)*ss(7.13,6.76,age);
 }else if(shot<43){
  c=planet(id,N,ray,D,L,s);
  if(id!=21){
   float h=ss(1.776,3.644,age);
   float hot=ss(satRad+.163,satRad,length(world-satPos));
   c*=mix(vec3(1.),vec3(.48,.56,.785),h);
   if(id>=22 && id<=25 && h>0.){
    vec3 toward=satPos-world;
    float omega=sat(satRad/max(length(toward),.001));
    vec3 grit=tri(stone,local*9.19,normalize(rest));
    vec3 furrow=tri(detail,local*7.23,normalize(rest))-.5;
    vec3 surf=normalize(N+vec3(furrow.x,.251*furrow.z,furrow.y)*.89);
    float side=sat(.22+.78*dot(surf,normalize(toward)));
    float ed=pow(1.-sat(dot(surf,-ray)),2.);
    float mottling=fb(local*73.1+3.125*grit,4);
    float scatter=.028+.19*omega*omega;
    vec3 bounce=mix(vec3(1.,.274,.067),vec3(.413,.518,.68),ss(4.1,6.77,age));
    vec3 low=vec3(.025,.031,.045)*(.72+.46*surf.z+.32*ed);
    c+=h*(low+bounce*scatter*(side+.23*ed))*(.043+1.349*grit*grit)*(.43+1.21*mottling);
   }
   c+=h*vec3(1.,.191,.011)*hot*(.028+.391*surface.y)*(.55+.45*fb(local*54.,4))*ss(6.62,4.19,age);
  }
 }else c=vec3(.0);
 target=vec4(c,min(30000.,D));
}