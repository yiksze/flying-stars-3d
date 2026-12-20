#version 430
//COMMON
uniform sampler2D scene;
uniform float weight;
in vec2 uv;
out vec4 target;
void main(){
 vec3 d=normalize(forward+tanF*((uv.x*2.-1.)*rightAxis+(uv.y*2.-1.)/2.4*upAxis));
 vec4 raw=textureLod(scene,uv,0.);
 float D=raw.a;
 float mu=max(.0,dot(d,normalize(star.xyz)));
 vec3 c=raw.rgb;
 if(shot>=39){
  float nearDist=-dot(eye,d);
  float r=length(cross(eye,d));
  vec3 axis=normalize(vec3(1.,-.397,.311));
  vec3 q=eye+nearDist*d;
  float h=dot(q,axis);
  float exposed=ss(.38,.834,h)*ss(.3,5.18,tm);
  float shell=exp(-abs(r-1.003)*91.)+.17*exp(-abs(r-1.011)*22.);
  float vis=ss(nearDist-.281,nearDist-.023,D)*(1.-exposed);
  c+=vis*shell*(vec3(.043,.122,.225)+vec3(.431,.225,.092)*sat(dot(q,normalize(star.xyz))));
  c+=vec3(.04,.013,.004)*pow(mu,13.);
  float st=max(0.,nearDist-3.81),en=min(D,nearDist+1.63);
  float xi=.13+.74*rnd(gl_FragCoord.xy);
  vec3 haze=vec3(0.);
  float T=1.;
  int m=shot==39?78:85;
  float stepL=max(.0,en-st)/float(m);
  float extent=.038*tm*tm;
  for(int j=0;j<m;j++){
   float z=st+stepL*(float(j)+xi);
   vec3 p=eye+z*d;
   float u=dot(p,axis);
   if(u<.31||u>1.37+extent||length(p)<.878)continue;
   vec3 side=p-u*axis;
   float width=.388+.31*exp(-sq((u-.71)*2.33));
   float radial=length(side+.026*u*u*vec3(.04,.841,.572));
   float w=ss(width*1.41,width*.26,radial)*ss(.31,.966,u)*ss(1.37+extent,1.04+.342*extent,u);
   if(w<.01)continue;
   vec3 x=side*5.3+axis*((u-.74*extent)*1.3);
   float f=fb(x,4);float a=fb(x*3.16+f*1.036,4);
   float dust=fb(x*9.84+2.67*a,3);
   float rho=ss(.278,.699,.412*a+.368*f+.22*dust)*w*ss(.07,2.36,tm);
   rho*=.684+.53*ss(.285,.743,.77*dust+.23*a);
   rho*=1.-.979*ss(.166,3.53,age);
   float absorb=exp(-rho*stepL*1.42);
   haze+=T*(1.-absorb)*mix(vec3(.083,.048,.039),vec3(1.452,.324,.071),ss(.385,.736,a)*ss(4.7,.89,u));
   T*=absorb;
  }
  c=haze+T*c;
  vec3 off=eye-satPos;
  float pass=-dot(off,d);
  float gap=length(cross(off,d))-satRad;
  float dusk=ss(1.13,3.492,age)*ss(7.5,4.,age);
  c+=vec3(.346,.059,.004)*exp(-abs(gap)*22.)*ss(pass-.154,pass-.023,D)*dusk;
  // A diffuse remnant of the incoming stream intersects the tilted equatorial sheet.
  vec3 pole=normalize(vec3(-.183,.62,1.));
  float rdot=dot(d,pole);
  float tSheet=-dot(off,pole)/rdot;
  if(tSheet>0.&&tSheet<D&&abs(rdot)>.033&&age>1.3){
   vec3 hit=off+tSheet*d;float h=length(hit);
   float phase=atan(hit.y,hit.x);
   float a=fb(hit*13.+age*.19,4);
   float t=ss(1.37,4.4,age)*exp(-sq((h-.885)*2.36))*ss(.47,.658,h);
   float r0=fb(hit*4.+.47*a+age*.072,6);
   float thread=fb(vec3(h*117.,h*11.7,phase*.221+1.3*a+.14*age),5);
   t*=ss(.319,.76,.423*r0+.577*thread)*(.2+.523*a)*ss(7.56,5.97,age);
   t*=.36+.19*cos(29.*h+phase*2.+2.86*a-.42*age)+.26*thread;
   c+=mix(vec3(.341,.123,.058),vec3(.06,.086,.119),ss(3.53,6.8,age))*t*(.29+a);
  }
  target=vec4(c,1.)*weight;return;
 }

 if(shot==43){
  float horizon=exp(-max(.0,d.z)*5.8);
  vec3 fog=mix(vec3(.061,.081,.127),vec3(.117,.171,.221),horizon)+vec3(.176,.092,.049)*pow(mu,3.32)*horizon;
  if(D<30000.){
   float a=.00132*min(D,234.)+.000317*max(.0,D-234.);
   c=mix(c,fog,1.-exp(-a));
  }
  float span=min(212.,D),sum=.0;
  for(int j=0;j<25;j++){
   float z=(float(j)+rnd(gl_FragCoord.xy))/25.;
   vec3 p=eye+z*z*span*d;
   float h=exp(-max(p.z,0.)*.487);
   if(h<.008)continue;
   vec3 q=(p-vec3(3.64,.73,.014)*age)*vec3(.106,.173,.723);
   float a=fb(q,4);
   float b=fb(q*3.1+.68*a,3);
   sum+=z*2.*h*ss(.361,.714,.57*a+.43*b);
  }
  c=mix(c,vec3(.178,.162,.162)+vec3(.379,.183,.071)*pow(mu,3.18),1.-exp(-sum*span*.01048/25.));
  c+=vec3(1.,.496,.224)*.043*pow(mu,9.);
  c*=ss(.993,.924,U);
 }
 target=vec4(c,1.);
}