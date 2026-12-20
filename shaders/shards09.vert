#version 430
//COMMON
in vec3 pos,nrm;
in vec2 prop;
out vec3 world,normal,local,rest;
out vec2 surface;
uniform int view;
layout(std430,binding=4) readonly buffer Motion {vec4 row[];};
void main(){
 int key=int(round(abs(prop.x))),id=key%100,i=key/100;
 vec3 p=pos;
 surface=vec2(float(id),prop.y);
 rest=nrm;local=p;world=p;normal=nrm;
 if(i!=0){
  int j=3*i;
  mat3 T=transpose(mat3(row[j].xyz,row[j+1].xyz,row[j+2].xyz));
  world=T*p+vec3(row[j].w,row[j+1].w,row[j+2].w);
  normal=T*nrm;
 }else if(shot<39&&id>0&&id<7){
  float y=(id>=3&&id<=5)?.0:p.y;
  world+=slip(y,sign(prop.x),tm);
 }
 if(id==21){
  vec3 axis=normalize(vec3(1.,-.397,.311));
  float h=ss(.49,1.002,dot(normalize(p),axis));
  float pull=ss(.54,9.28,tm)*h*h;
  vec3 heave=vec3(.042,-.027,.074)*sin(12.*p.y+4.61*p.x+tm*.52);
  world+=(axis*.457+heave)*pull;
  normal=normalize(normal-1.91*pull*(axis-dot(axis,normal)*normal));
 }
 if(view>0){gl_Position=vec4(lightPos(world,view-1),1.);return;}
 vec3 off=world-eye;
 float d=dot(off,forward);
 float nearPlane=shot==37?.007:shot==38?.044:shot==39?.031:.37;
 gl_Position=vec4(dot(off,rightAxis)/tanF,2.4*dot(off,upAxis)/tanF,1.000001*d-nearPlane,d);
}