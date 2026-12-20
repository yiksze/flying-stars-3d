uniform sampler2D maria,inscription;
uniform vec3 satPos;
uniform float satRad,age;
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
 if(shot==43){ctr=vec3(-21.,-19.,7.);size=(j==0?23.:127.);extent=208.;}
 if((shot==41||shot==42)&&j==0){float g=ss(.042,1.873,age);ctr=g*satPos;size=mix(3.2,1.31,g);}
 if((shot==41||shot==42)&&j==1){ctr=vec3(0.);size=11.072;}
 vec3 q=P-ctr;
 return vec3(dot(q,a)/size,dot(q,b)/size,-dot(q,l)/extent);
}
vec3 slip(float y,float s,float t){
 float a=max(.0,t-1.26-.361*min(y,5.)-.024*max(y-5.,0.));
 float s0=ss(.0,.395,a),sig=1.-exp(-a*1.3);
 float h=.019*s0+.058*sig+.032*a*a+.132*sq(max(.0,a-2.24));
 return vec3(s*h*(1.+.22*s),s*sig*.044+s*.045*h,(.331+.111*s)*s*h+.007*s0*s+.021*sig*s);
}
vec3 selene(vec3 n,vec3 ray,vec3 L,float shadow,float heat){
 vec3 u=normalize(vec3(-n.y,n.x,0.)),v=cross(n,u);
 vec2 coord=vec2(atan(n.y,n.x)/tau,.5+asin(clamp(n.z,-1.,1.))/3.14159265);
 float radius=max(.25,satRad*1200./tanF/max(length(eye-satPos),.001));
 float lod=shot==43?.62:clamp(log2(498./radius),.0,8.);
 vec4 h=textureLod(maria,coord,lod);
 vec3 N=normalize(n-1.157*(u*h.x+v*h.y));
 float a=fb(n*7.711+vec3(.428,.184,1.221),5);
 float b=fb(n*29.07+vec3(3.34,.762,1.033)*a,5);
 float c=fb(n*117.6+vec3(.74,3.51,1.42)*b,4);
 float d=fb(n*342.93+3.48*c,3);
 float e=fb(n*908.4+4.27*d,3);
 float rough=ss(.047,.225,length(h.rg));
 float fresh=ss(.19,.93,h.w);
 float basalt=ss(.244,.673,h.b+.24*(b-.537)+.14*(c-.511));
 vec3 regolith=mix(vec3(.064,.057,.055),vec3(.432,.402,.362),basalt);
 float grain=.132*(c-.52)+.364*(d-.491)+.338*(e-.488);
 float fac=.784+.27*a+.24*(b-.34)+grain+.184*rough+.086*fresh;
 vec3 albedo=regolith*fac;
 float incident=sat(dot(N,L)),view=sat(-dot(N,ray));
 float phase=sat(dot(-ray,L));
 float ls=2.*incident/(.144+incident+view);
 float diffuse=mix(incident,ls,.48);
 float rim=pow(1.-sat(-dot(n,ray)),3.);
 vec3 cold=albedo*(vec3(.083,.135,.192)*(.93-.21*rough)+vec3(3.19,2.728,2.313)*diffuse*shadow*(.87+.21*phase));
 cold+=vec3(.018,.028,.061)*rim;
 if(heat<.001)return cold;
 vec3 q=n*21.1+vec3(1.,.742,-.51)*(3.42*a+1.83*b+.61*c);
 float dark=fb(q+.08*age,6);
 float vein=fb(q*3.12+2.37*dark,4);
 float crust=.37*dark+.28*b+.22*c+.13*d;
 float line=ss(.028,.002,abs(.427*b+.376*vein+.197*c-.492));
 float growth=ss(.264,.81,crust+.02*grain+.07*fresh);
 float fire=ss(.938-.741*heat,.988-.383*heat,growth*.26+crust*.74);
 float pool=ss(.47,.799,.47*d+.217*growth+.169*vein+.144*c);
 float raft=ss(.376,.66,.44*b+.23*fresh+.19*c+.14*dark);
 float temp=heat*(.093+.73*fire+.283*line*ss(.253,.728,dark)+.314*pool);
 temp*=mix(.654+.282*raft+.083*pool,1.,ss(2.9,5.4,age));
 vec3 embers=vec3(2.31,.286,.019)*temp*temp+vec3(2.57,1.34,.36)*pow(temp,5.);
 return cold*(1.-.89*fire)+embers+vec3(.284,.074,.015)*heat*(.076+.62*rim);
}