#version 430
uniform sampler2D glyphs,maria;
uniform float t;
uniform int variant;
out vec4 frag;
float sat(float x){return clamp(x,0.,1.);}
float s(float a,float b,float x){float f=sat((x-a)/(b-a));return f*f*(3.-2.*f);}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float selene(vec2 xy){
 float d=length(xy);
 if(d>1.03)return 0.;
 vec3 n=normalize(vec3(xy.x,-sqrt(max(0.,1.-d*d)),-xy.y));
 float a=.49+.0017*t;
 n.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*n.xy;
 vec2 uv=vec2(atan(n.y,n.x)/6.2831853,.5+asin(clamp(n.z,-1.,1.))/3.14159265);
 vec4 h=textureLod(maria,uv,3.01);
 vec3 u=normalize(vec3(-n.y,n.x,.0001)),v=cross(n,u);
 vec3 N=normalize(n-1.47*(u*h.x+v*h.y));
 float theta=.35+.69*s(1.,66.,t);
 vec3 L=normalize(vec3(cos(theta),-sin(theta),.37));
 float aL=.19+.60*s(.21,.753,h.b)+.17*h.a;
 return (.057+.70*aL*pow(max(.0,dot(N,L)),.68))*(1.-s(.98,1.009,d));
}
void main(){
 vec2 p=gl_FragCoord.xy-vec2(1200.,500.);
 vec2 ink=p;
 float side=sign(p.x)*step(174.,abs(p.x));
 ink.x-=side*(-8.+12.*s(-10.,70.,t));
 float beat=side<-.5?5.:(side>.5?18.:11.);
 float u=ink.x-side*370.;
 float lead=s(-7.,11.,t-beat-1.6*u/115.);
 float linger=s(71.,54.,t-.45*side);
 float radius=length(p*vec2(.00115,.0024));
 float fade=s(-1.,16.,t)*linger;
 float grain=hash(floor(p)+vec2(t*298.,-t*219.))-.5;
 vec3 silver=variant==0?vec3(.82,.86,.89):(variant==1?vec3(.94,.91,.849):vec3(.883,.898,.901));
 vec3 c=(vec3(.009,.014,.021)+vec3(.021,.030,.041)*exp(-radius*radius*2.3))*fade;
 if(variant==1)c=c.zyx*.86;
 // Pinpricks recede in depth, with no lens flares.
 vec2 sky=(p+vec2(.04,.008)*t)/83.;
 vec2 cell=floor(sky);
 vec2 r=(fract(sky)-(.1+.8*vec2(hash(cell),hash(cell+1.))))*83.;
 float st=hash(cell+21.);
 c+=vec3(.66,.76,.91)*.20*pow(st,17.)*exp(-dot(r,r)*1.21)*fade;
 if(abs(ink.x)<585.&&abs(ink.y)<190.){
  vec2 uv=ink/vec2(1200.,400.)+.5;
  float crisp=textureLod(glyphs,uv,1.48).r;
  float soft=textureLod(glyphs,uv,3.8).r;
  float alpha=mix(soft,crisp,s(.01,.80,lead));
  float glint=exp(-pow(abs(t-beat-1.)/3.85,2.))*.16;
  float value=1.-.09*s(-75.,130.,p.y)+glint;
  if(variant==2){
   vec2 disc=(ink+vec2(.0,55.404))/45.3;
   float reg=selene(disc)*s(0.,11.,t)*s(65.,43.,t)*.94;
   c+=silver*reg*(1.-alpha);
  }
  c=mix(c,silver*value,alpha*lead*linger);
  c+=silver*soft*lead*linger*.027;
 }
 c+=grain*(1.36/255.)*min(1.,fade*6.);
 frag=vec4(t>=71.?vec3(.0):c,1.);
}