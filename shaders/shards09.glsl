uniform vec3 eye,forward,rightAxis,upAxis;
uniform float tanF,U,tm;
uniform vec4 star;
uniform int shot;
uniform sampler3D vol;
uniform sampler2D stone,rust,detail,relief,etch,dirt,sunA,sunB,sunC;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float rnd(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec3 p){vec3 q=floor(p-.5);vec3 r=p-.5-q;return textureLod(vol,(q+r*r*(3.-2.*r)+.5)/128.,0.).r;}
float fb(vec3 p,int n){
 float v=.0,w=.55;
 for(int i=0;i<n;i++){v+=w*(noise(p)-.5);p=mat3(.8,.6,0,-.48,.64,.6,.36,-.48,.8)*p*2.029+vec3(12.7,8.9,11.3);w*=.543;}
 return v+.5;
}

const float tau=6.283185307;


float ss(float a,float b,float t){float g=sat((t-a)/(b-a));return g*g*(3.-2.*g);}
vec3 lightPos(vec3 P,int j){
 vec3 l=normalize(star.xyz);
 vec3 a=normalize(cross(l,vec3(0.,0.,1.))),b=cross(l,a);
 vec3 ctr=shot==37?vec3(.0,.1,.0):shot==38?vec3(.0,16.,4.):vec3(.0);
 float size=shot==37?2.24:shot==38?44.:shot==39?1.67:3.2;
 if(j>0){size*=shot==37?5.:3.46;}
 if(shot==38&&j==0){size=11.4;ctr=eye+forward*5.1;}
 if(shot==39&&j==0){size=.39;ctr=eye+forward*.56;}
 float extent=shot==37?16.:shot==38?232.:8.;
 vec3 q=P-ctr;
 return vec3(dot(q,a)/size,dot(q,b)/size,-dot(q,l)/extent);
}
vec3 slip(float y,float s,float t){
 float a=max(.0,t-1.26-.361*min(y,5.)-.024*max(y-5.,0.));
 float s0=ss(.0,.395,a),sig=1.-exp(-a*1.3);
 float h=.019*s0+.058*sig+.032*a*a+.132*sq(max(.0,a-2.24));
 return vec3(s*h*(1.+.22*s),s*sig*.044+s*.045*h,(.331+.111*s)*s*h+.007*s0*s+.021*sig*s);
}
