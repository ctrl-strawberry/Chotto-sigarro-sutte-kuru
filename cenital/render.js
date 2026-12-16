const vert=`
precision highp float;
in vec3 position,normal,tint;
in vec4 skin;
uniform mat4 bones[31];
uniform vec4 enemy;
uniform vec2 size,focus;
uniform float time,tilt,shadow;
out vec3 localPos,n,dye;
out float kind;
mat4 link(float index){
 int i=int(index);
 return bones[i]*(1.-fract(index))+bones[min(30,i+1)]*fract(index);
}
void main(){
 vec3 p=position;
 vec3 q;
 if(skin.w>.5){
  mat4 T=link(skin.x)*(1.-skin.z)+link(skin.y)*skin.z;
  q=(T*vec4(position,1.)).xyz;
  n=mat3(T)*normal;
 }else{
  float a=enemy.z,lean=enemy.w;
  vec2 dir=vec2(cos(a),sin(a));
  vec2 across=vec2(-dir.y,dir.x);
  float mask=smoothstep(245.,642.,p.z);
  float flex=mask*abs(p.y)*.0015;
  float drop=sin(time*2.7)*3.+lean*.32;
  q=vec3(enemy.xy+dir*(p.x-mask*lean+flex*24.)+across*p.y,p.z-drop*mask);
  n=vec3(dir*normal.x+across*normal.y,normal.z);
 }
 float s=sin(tilt),c=cos(tilt);
 if(shadow>.5){q.xy+=q.z*vec2(.27,.34);q.z=0.;}
 vec3 d=q-vec3(focus.x,focus.y/c,0.);
 float depth=d.y*s+d.z*c;
 vec2 screen=vec2(d.x,d.y*c-d.z*s);
 gl_Position=vec4(screen*vec2(2.,-2.)/size,-depth/6200.,max(.35,1.-depth/6600.));
 kind=skin.w;dye=tint;localPos=p;
}`;
const frag=`
precision highp float;
in vec3 localPos,n,dye;
in float kind;
uniform float tilt,flash,shadow;
out vec4 outColor;
float grain(vec3 p){
 vec3 q=fract(p*vec3(.1031,.11369,.13787));
 q+=dot(q,q.yzx+19.19);
 return fract((q.x+q.y)*q.z)-.5;
}
void main(){
 if(shadow>.5){outColor=vec4(.008,.015,.029,.31);return;}
 vec3 N=normalize(n+vec3(1e-6)),V=vec3(0.,sin(tilt),cos(tilt)),P=localPos;
 int m=int(kind+.5);
 if(dot(N,V)<0.)N=-N;
 float key=max(0.,dot(N,normalize(vec3(-.43,-.62,.75))));
 float cool=max(0.,dot(N,normalize(vec3(.77,.37,.45))));
 float edge=pow(clamp(1.-dot(N,V),0.,1.),2.3);
 vec3 rim=mix(vec3(.95,.55,.31),vec3(.4,.68,1.),smoothstep(-.7,.3,N.x+.5*N.y));
 float grain1=grain(floor(P*1.14));
 vec3 col;
 if(m==0){
  // Maniquí de entrenamiento. El relieve proviene de la malla de Blender.
  float z=P.z,side=abs(P.y);
  vec3 base=vec3(.72,.76,.77);
  if(z<430.&&side<142.)base=vec3(.145,.183,.24);
  if(z<61.)base=vec3(.21,.25,.31);
  if(z>430.&&side>178.)base=vec3(.19,.25,.3);
  if(z<663.&&z>429.&&side<163.)base=vec3(.56,.62,.68);
  if((abs(z-436.)<9.&&side<135.)||(abs(side-156.)<9.&&z>486.)||(abs(z-718.)<5.&&P.x>8.)||(abs(z-98.)<6.))base=vec3(.98,.33,.15);
  float ring=length(vec2(P.y,P.z-566.));
  if(P.x>20.&&abs(ring-46.)<6.)base=vec3(.98,.36,.15);
  col=base*(.53+.58*key+.15*cool)+rim*.12*edge;
  col+=.13*pow(key,16.)+grain1*.019;
  col*=.83+.17*smoothstep(0.,300.,P.z);
  col=mix(col,vec3(1.,.6,.38),flash);
 }else{
  float hair=grain(floor(P*vec3(.21,1.3,1.4)));
  float sheen=pow(max(0.,dot(N,normalize(vec3(.2,-.53,.81)))),6.);
  vec3 base=m==6?vec3(.064,.061,.084):dye;
  col=base*(.72+.57*key+.25*cool)+edge*rim*.31;
  if(m==6||m==14){
   col+=vec3(.08,.115,.20)*sheen*(.52+.48*hair);
   col+=vec3(.03,.055,.105)*cool*cool+grain1*.025+hair*.021;
   col*=.78+.22*smoothstep(20.,166.,P.z);
  }
  if(m==10||m==13)col=dye*1.25;
 }
 outColor=vec4(col,1.);
}`;
const attrs=[['position','P',3],['normal','N',3],['tint','C',3],['skin','S',4]];
function directScene(canvas,g){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false});
 if(!gl)throw Error('WebGL 2');
 const prog=gl.createProgram();
 function attach(type,src){
  let s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(prog,s)
 }
 attach(gl.VERTEX_SHADER,vert);attach(gl.FRAGMENT_SHADER,frag);gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 function send(data,type=gl.ARRAY_BUFFER){gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW)}
 for(let [name,key,n] of attrs){
  let loc=gl.getAttribLocation(prog,name);send(g[key]);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,0,0)
 }
 send(g.I,gl.ELEMENT_ARRAY_BUFFER);
 gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);
 const u=Object.fromEntries(['shadow','focus','size','time','tilt','flash','bones[0]','enemy'].map(k=>[k,gl.getUniformLocation(prog,k)]));
 return o=>{
  if(canvas.width!==o.w||canvas.height!==o.h){canvas.width=o.w;canvas.height=o.h}
  gl.viewport(0,0,o.w,o.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  for(let k of ['time','tilt','flash'])gl.uniform1f(u[k],o[k]);
  gl.uniform2fv(u.focus,o.focus);gl.uniform2fv(u.size,o.size);gl.uniform4fv(u.enemy,o.enemy);
  gl.uniformMatrix4fv(u['bones[0]'],false,bones);
  gl.uniform1f(u.shadow,1);
  gl.disable(gl.DEPTH_TEST);
  gl.drawElements(gl.TRIANGLES,g.I.length,gl.UNSIGNED_INT,0);
  gl.enable(gl.DEPTH_TEST);gl.uniform1f(u.shadow,0);
  gl.drawElements(gl.TRIANGLES,g.I.length,gl.UNSIGNED_INT,0)
 }
}
