#version 430
//COMMON
float altitude(float t){return 328.+1765.*t+510.*t*t;}
float bend(float t){return acos(R/(R+altitude(t)));}
vec3 mapToBody(vec3 x){
 x.yz=rot(bend(u)-.492)*x.yz;x.xz=rot(.146)*x.xz;return x;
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
 vec3 albedo=mix(vec3(.138,.091,.066),vec3(.44,.452,.488),smoothstep(.515,.664,h+.039*fb(P*.45,4)));
 albedo=mix(vec3(.018,.057,.073),albedo,land);
 vec3 ambient=vec3(.117,.179,.254)*(.09+1.11*sat(dot(n,normalize(vec3(-.85,.14,.255)))));
 vec3 sunlight=4.7*sunpath(1.,dot(N,L))*sat(dot(n,L));
 float east=fb(P*.0086+11.,5);
 float plume=clouds(pt+13.*L,lod+1.);
 vec3 c=albedo*(ambient+sunlight*(1.-.437*plume));
 c*=mix(vec3(.623,.615,.64),vec3(.993,.911,.852),ss(.34,.68,east));
 c+=vec3(1.,.726,.451)*pow(sat(dot(reflect(d,n),L)),163.)*(1.-land)*.682;
 c+=vec3(.003,.007,.015)*(1.-land);
 return c;
}

float wind(vec3 q,float t,out vec3 tint){
 // Local tangent coordinates. The base rotates with a fixed point on the planet.
 float h=q.z;
 float dz=h-1136.*t-1137.*t*t;
 float sw=sin(dz*.0042+1.71*t);
 float flow=.314*h+.000316*h*h;
 vec2 s=vec2(q.x+264.-flow-.042*h*sw,q.y-.061*h);
 float flare=1.+h*.000471;
 float a=length(s*vec2(.73,.89))/flare;
 if(a>1460.||h<.0||dz>571.)return 0.;
 vec2 r=rot(.000826*h-.428*t)*s/flare;
 // The three layers share a birth point but shear progressively with altitude.
 float reach=ss(6.,463.,h);
 vec3 flowp=vec3(r*.00191,dz*.00189);
 vec2 deflect=vec2(fb(flowp+vec3(.741,.692,.327),5),fb(flowp.yzx-7.,5))-.5;
 r+=reach*(278.*deflect+vec2(49.*sw,32.*cos(.013*dz-1.46*t)));
 vec3 pos=vec3(r*.00363,dz*.00146);
 vec3 advect=vec3(fb(pos*.824+1.,4),fb(pos.zxy*.87-7.,4),fb(pos.yxz*.913+24.,4))-.5;
 pos+=advect*1.321;
 float braid=fb(pos*1.26+32.,4);
 float broad=fb(pos*2.73+vec3(braid,braid*.491,.138)*1.71,5);
 float front=ss(362.,-176.,dz-422.*(braid-.481)-174.*(broad-.5));
 float stem=exp(-sq(a/415.));
 float wisp=exp(-sq((r.y+143.-38.*sw)/139.)-sq((r.x-518.)/463.));
 float wisp2=exp(-sq((r.x+540.-92.*sin(h*.0091))/121.)-sq((r.y-168.)/382.));
 float mass=(stem+.46*wisp+.33*wisp2)*front*ss(1128.,826.,abs(q.y));
 if(mass<.007)return 0.;
 vec3 w=pos*vec3(7.83,7.39,6.21)+vec3(.61,1.21,.293)*(braid*4.12+1.97*broad);
 float texture1=fb(w,5);
 float strands=fb(w*3.43+texture1*2.187,4);
 float core=fb(pos*vec3(2.24,2.05,2.481)+vec3(31.,21.,-17.)+broad*2.16,5);
 float filament=fb(w*7.2+strands*2.412,4);
 float y=(braid-.5)*.78+(broad-.52)*1.83+(texture1-.47)*.96+(strands-.49)*.575+(core-.56)*.689+(filament-.48)*.216;
 float noiseVal=.016+ss(.046,.694,y)*1.83+.81*ss(.41,.77,y);
 vec3 lit=mix(vec3(.096,.39,.554),vec3(.59,.781,.881),ss(-.62,.44,y));
 float sunward=ss(-.47,.28,y*.81+s.x*.0012-.09);
 tint=mix(lit,vec3(1.31,.823,.394),sunward*.82*exp(-h*.000891));
 tint*=.273+.67*ss(.0,194.,h)+.269*broad;
 float clear=ss(286.,1120.,h+131.*advect.y);
 float flank=ss(-.028,.54,core-.18+advect.z);
 float absorb=exp(-1.1*ss(-.42,.66,y+.57*advect.x-.112)*ss(52.,320.,h));
 vec3 blue=mix(vec3(.046,.126,.27),vec3(.312,.637,.878),flank);
 tint=mix(tint,blue,clear*.517);
 tint*=.315+.734*absorb+.847*ss(.26,.77,filament*.557+strands*.443);
 tint+=vec3(.928,.517,.221)*ss(.704,.817,core)*ss(.5,.95,broad)*.72;
 
 float neck=exp(-sq(h/95.));
 tint*=1.+.764*ss(394.,984.,h);
 float pillar=ss(.13,.72,fb(vec3(pos.xy*2.84,pos.z)+advect*1.1,4));
 return mass*noiseVal*(.474+1.566*pillar)*(.00162+.002*neck)*ss(0.,28.,h)*exp(-h*.000929);
}
vec3 trace(vec2 v,float t,float jitter){
 float height=altitude(t),theta=bend(t);
 vec3 eye=vec3(0.,0.,R+height);
 float pitch=-theta+.043+.022*t;
 vec3 d=look(v,.711+.044*t,0.,pitch,-.091-.186*t);
 vec3 L=normalize(vec3(1.,.442,-.028-.22*t));
 float angle=length(L-d);
 float a=dot(eye,d);float b2=dot(cross(eye,d),cross(eye,d));
 float edge=sqrt(b2)-R;
 vec3 bg=cosmos(d)*.572;
 float scale=1.-.735*ss(0.,1.,t);
 vec3 tr=vec3(1.),scatter=vec3(0.);
 if(edge<104.){
  float sd=sqrt(max(0.,sq(R+104.)-b2));
  float t0=-a-sd,t1=edge>0.?-a+sd:-a-sqrt(max(0.,R*R-b2));
  float lod=clamp(log2(1.02*t1*px.x),.0,4.2);
  if(edge<=0.)bg=surface(eye+d*t1,d,L,lod);
  if(edge<12.){
   for(int j=0;j<3;j++){
    float h=j==0?3.7:j==1?7.7:11.5;
    if(edge>h)continue;
    vec3 hit=eye+d*(-a-sqrt(max(0.,sq(R+h)-b2)));
    vec3 n=normalize(hit);
    vec3 samplePt=hit+float(j)*vec3(243.,.0,16.);
    float field=clouds(samplePt,lod+1.);
    float opacity=(j==0?.84:j==1?.33:.19)*smoothstep(.05,.98,field);
    float s=clouds(samplePt+L*4.,lod+1.);
    float k=sat(.29+1.4*(field-s)*2.57+.236*(fb(hit*.22,5)-.57));
    vec3 amb=vec3(.105,.178,.279)*(.105+1.31*k)*(.35+.94*field);
    vec3 direct=sunpath(h,dot(n,L))*vec3(1.9,1.6,1.43)*(.14+.86*k)*(.34+field*.45);
    bg=mix(bg,amb+direct,scale*opacity*smoothstep(0.,.6,h-edge));
   }
  }
  float mu=dot(d,L);
  float rayphase=.05968*(1.+mu*mu);
  float miephase=.07958*(1.-.76*.76)/pow(1.+.76*.76-1.52*mu,1.5);
  int count=edge>=-20.?52:24;
  float dt=(t1-t0)/float(count);
  for(int k=0;k<count;k++){
   vec3 p=eye+d*(t0+(float(k)+jitter)*dt);
   float h=max(length(p)-R,0.);
   vec3 ray=B*exp(-h/7.8),mie=vec3(.0046*exp(-h/1.37));
   vec3 ext=ray+mie+O*max(0.,1.-abs(h-24.)/16.);
   vec3 solar=sunpath(h,dot(normalize(p),L));
   vec3 stepT=exp(-ext*dt*scale);
   vec3 source=solar*vec3(9.9,9.24,9.01)*(.32+1.21*exp(-4.1*angle))*(ray*rayphase+mie*miephase*.91)+ray*vec3(.009,.016,.033);
   source+=vec3(.000017,.000067,.000083)*exp(-sq((h-83.)/5.1))*(.28+.53*fb(p*.014,4));
   scatter+=tr*(1.-stepT)*source/max(ext,vec3(1e-9));
   tr*=stepT;
  }
 }

 vec3 c=bg*tr+scatter;
 vec3 N=vec3(0.,sin(theta),cos(theta)),F=vec3(0.,N.z,-N.y);
 float rate=dot(d,F);
 float mid=-dot(eye,F)/rate;
 float lo=max(0.,mid-1128./rate),hi=mid+1128./rate;
 if(edge<0.)hi=min(hi,-a-sqrt(max(0.,R*R-b2)));
 vec3 airglow=vec3(0.);float T=1.;
 if(hi>lo){
  const int count=224;
  float len=(hi-lo)/float(count);
  for(int k=0;k<count;k++){
   float dist=lo+(float(k)+jitter)*len;
   vec3 p=eye+dist*d;
   float z=length(p)-R;
   vec3 glow=vec3(0.);
   vec3 q=vec3(p.x,dot(p,F),z);
   float opacity=wind(q,t,glow);
   float amount=1.-exp(-len*opacity);
   airglow+=T*amount*glow;
   T*=1.-amount;
   if(T<.006)break;
  }
 }
 c=c*T+airglow;
 c+=vec3(.21,.115,.07)*pow(sat(dot(d,L)),8.);
 return c*(1.-ss(.783,1.,t))*(1.-.37*t);
}
void main(){
 vec3 sum=vec3(.0);float seed=ig(gl_FragCoord.xy);
 for(int j=0;j<spp;j++){
  float k=(float(j)+.5)/float(spp)-.5;
  sum+=trace(uv+vec2(.8,1.)*k*px,u+.37*k/84.,(float(j)+seed)/float(spp));
 }
 color=vec4(sum/float(spp),1.);
}