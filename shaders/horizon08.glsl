in vec2 uv;out vec4 color;
uniform float u;
uniform int spp;
uniform vec2 px;
uniform sampler3D vol;
uniform sampler2D rock,talus,air;
const float R=6100.;
const vec3 B=vec3(.0055,.0129,.0318), O=vec3(.00052,.00135,.000086);
const mat3 octave=mat3(.8,.6,0,-.48,.64,.6,.36,-.48,.8);
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float rnd(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec3 p){vec3 q=floor(p-.5);vec3 r=p-.5-q;return textureLod(vol,(q+r*r*(3.-2.*r)+.5)/128.,0.).r;}
float fb(vec3 p,int n){
 float v=.0,w=.55;
 for(int i=0;i<n;i++){v+=w*(noise(p)-.5);p=octave*p*2.029+vec3(12.7,8.9,11.3);w*=.543;}
 return v+.5;
}
vec3 sunpath(float h,float mu){
 return textureLod(air,(vec2((mu+.205)/1.205,sqrt(sat(h/104.)))*vec2(1535,383)+.5)/vec2(1536,384),0.).rgb;
}

float ss(float a,float b,float v){float q=sat((v-a)/(b-a));return q*q*(3.-2.*q);}
float ig(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711056,.00583715))));}
vec3 look(vec2 screen,float tanH,float yaw,float pitch,float roll){
 vec2 a=rot(roll)*((screen-.5)*vec2(2.,.83333333)*tanH);
 vec3 d=normalize(vec3(a.x,1.,a.y));
 d.yz=rot(pitch)*d.yz;
 d.xy=rot(yaw)*d.xy;
 return d;
}
vec3 cosmos(vec3 d){
 vec2 p=d.xz/max(.01,d.y);
 vec3 q=d*vec3(2.,1.8,4.6)+.361;
 float h=fb(q,5);float f=fb(q*3.3+2.421*h,6);
 float lane=exp(-sq(4.21*(p.y-.27*p.x-.19-.11*(h-.5))));
 vec3 C=vec3(.00036,.00095,.0021);
 C+=mix(vec3(.0018,.0046,.0081),vec3(.0131,.0069,.0056),smoothstep(.415,.68,h))*lane*sat(.7+4.7*(f-.5))*(.34+.9*h);
 for(int l=0;l<4;l++){
  float bins=33.+39.*float(l);
  vec2 st=p*bins+54.712+float(l)*.153;
  vec2 id=floor(st);
  vec2 r=fract(st)-.23-.54*vec2(rnd(id-27.3),rnd(id+9.15));
  float a=rnd(id-14.84);
  float scale=length(r)/bins;
  float sz=(.00022+.00029*pow(a,14.))*(1.-.118*float(l));
  vec3 tone=mix(vec3(.445,.698,1.),vec3(1.,.721,.402),rnd(id+9.36));
  C+=tone*(.15+.55*lane+1.14*float(l==0))*pow(a,16.)*(.62*exp(-sq(scale/sz))+.022*exp(-scale*885.));
 }
 return C;
}
