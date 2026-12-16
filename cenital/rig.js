const {cos,sin,atan2,PI,min,max,hypot,sqrt,exp,abs}=Math,TAU=PI*2;
const clamp=(v,l=0,h=1)=>max(l,min(v,h)), mix=(a,b,u)=>a+u*(b-a);
function smooth(a,b,t){let u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const follow=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt));
const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>{let l=hypot(...v)||1;return v.map(x=>x/l)};
const blend=(a,b,t)=>a.map((v,k)=>mix(v,b[k],t));
function offset(p,a,x,y,z=0){return [p[0]+cos(a)*x-sin(a)*y,p[1]+sin(a)*x+cos(a)*y,p[2]+z]}
const restLegs=[1,-1,1,-1].map((s,i)=> (i<2?
 [[-91,36,160],[-84,44,120],[-149,61,71],[-140,65,14],[-101,65,12]]:
 [[94,39,143],[74,53,84],[83,60,52],[90,64,16],[130,64,12]]).map(([x,y,z])=>[x,y*s,z]));
const restTail=[[-123,0,174],[-169,5,196],[-221,11,202],[-256,22,222],[-273,33,258],[-262,43,298],[-232,55,325],[-181,66,341]];
const bones=new Float32Array(31*16);
function frame(d,angle){
 const f=unit(d),up=unit(cross(f,[-sin(angle),cos(angle),0]));
 return [f,cross(up,f),up]
}
// Mapa afín de cada hueso. La extensión solo se aplica sobre el eje largo.
function segment(index,a,b,p,q,angle){
 let source=sub(b,a),dest=sub(q,p),A=frame(source,0),B=frame(dest,angle);
 const ratio=hypot(...dest)/hypot(...source);
 for(let j=0;j<3;j++){
  let t=p[j];
  for(let k=0;k<3;k++){
   let c=B[0][j]*ratio*A[0][k]+B[1][j]*A[1][k]+B[2][j]*A[2][k];
   bones[index*16+k*4+j]=c;t-=c*a[k]
  }
  bones[index*16+12+j]=t
 }
 bones[index*16+15]=1
}
function nearest(p,path){
 let best=Infinity,at=0;
 for(let j=0;j<path.length-1;j++){
  let d=sub(path[j+1],path[j]),s=sub(p,path[j]),k=clamp(dot(d,s)/dot(d,d));
  const dist=dot(s,s)-2*k*dot(d,s)+k*k*dot(d,d);
  if(dist<best){best=dist;at=j+k}
 }
 return [sqrt(max(0,best)),at]
}
function geometry(){
 const cat=wardrobe(),from64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer;
 const human=new Float32Array(from64(rawBase[0])),tri=new Uint16Array(from64(rawBase[1]));
 let m=cat.P.length/3,count=m+human.length/6;
 const P=new Float32Array(count*3),N=new Float32Array(count*3),C=new Float32Array(count*3),S=new Float32Array(count*4),I=new Uint32Array(cat.I.length+tri.length);
 I.set(cat.I);C.set(cat.C);
 for(let j=0;j<tri.length;j++)I[cat.I.length+j]=m+tri[j];
 for(let i=0;i<human.length/6;i++){
  P.set(human.subarray(i*6,i*6+3),(m+i)*3);N.set(human.subarray(i*6+3,i*6+6),(m+i)*3)
 }
 const c=cos(.58),s=sin(.58);
 for(let i=0;i<m;i++){
  let u=i*3,dx=cat.P[u]-943,dz=cat.P[u+2]-744;
  const x=(dx*s+dz*c)/1.13,y=dz*s-dx*c,h=(890-cat.P[u+1])/1.07;
  let p=[x,y,h];P.set(p,u);
  const a=cat.N[u],b=cat.N[u+2];N.set([(s*a+c*b)*1.13,s*b-c*a,-cat.N[u+1]*1.07],u);
  let link=0,w=0;
  if(x< -125&&h>171){
   let [r,k]=nearest(p,restTail);link=24+clamp(k-.5,0,6);w=smooth(-125,-161,x)*smooth(171,193,h)
  }else if(h<164&&x<172){
   const limb=(x< -12?0:2)+(y>0?0:1);
   const [r,k]=nearest(p,restLegs[limb]);
   const edge=limb<2?164:150;
   w=smooth(edge,edge-78,h)*smooth(58,29,r)*smooth(6,42,abs(y));
   w=mix(w,1,smooth(81,50,h)*smooth(14,44,abs(y)));
   let u=k;
   if(limb>=2)u=h>84?(143-h)/59:h>52?1+(84-h)/32:h>24?2+(52-h)/36:2.77+smooth(24,12,h)*.42+clamp((x-90)/45)*.7;
   link=8+4*limb+clamp(u-.5,0,3)
  }
  S.set([clamp((x+126)/42,0,7),link,w,cat.M[i*4]],4*i);
 }
 return {P,N,S,C,I}
}
const strideLength=356, walkPeriod=2, stanceFrames=30;
const foreArc=[[30,0,0,0],[32,-6,9,-.21],[35,14,32,-.87],[38,70,42,-1.03],[41,145,44,-.68],[44,199,31,-.23],[46,224,12,-.05],[48,222.5,0,0]];
const rearArc=[[30,0,0,0],[32,-7,11,-.29],[35,8,28,-.85],[38,48,37,-.91],[41,114,32,-.57],[44,179,19,-.24],[46,214,9,-.12],[48,222.5,0,0]];
function arcValue(keys,f,k){
 let j=1;while(j<keys.length-1&&keys[j][0]<f)j++;
 const b=keys[j-1],c=keys[j],a=keys[max(0,j-2)],d=keys[min(keys.length-1,j+1)];
 const span=c[0]-b[0],u=clamp((f-b[0])/span);
 const m0=j===1?(k===1?-strideLength/48:0):(c[k]-a[k])/(c[0]-a[0]);
 const m1=j===keys.length-1?(k===1?-strideLength/48:0):(d[k]-b[k])/(d[0]-b[0]);
 return mix(b[k],c[k],u*u*(3-2*u))+span*u*(1-u)*((1-u)*m0-u*m1);
}
function profileStep(phase,i){
 const front=i>=2,f=((phase*48+[8,32,0,24][i])%48+48)%48;
 const keys=front?foreArc:rearArc;
 const start=front?220:-28;
 if(f<=stanceFrames)return [start-strideLength*f/48,14,-.035];
 const angle=arcValue(keys,f,3);
 return [start-strideLength*stanceFrames/48+arcValue(keys,f,1),14+arcValue(keys,f,2)-21*sin(angle),angle-.035]
}
// La tangente varía desde la cadera hasta la cruz. La cabeza conserva su forma.
function spine(g,x){
 const k=g.bend/125,angle=g.yaw+g.bend*.31;
 let s=clamp(x,-126,150),q=k*s;
 let a=angle+q;
 const length=abs(q)<.00001?s:s*sin(q/2)/(q/2);
 let p=offset([g.x,g.z,g.y],angle+q*.5,length,0);
 p=offset(p,a,x-s,0);
 return {p,a}
}
function legPose(g,i,dt,compression){
 const front=i>=2,side=i%2?-1:1,base=restLegs[i];
 const rootX=base[0][0],axis=spine(g,rootX);
 const root=offset(axis.p,axis.a,0,side*(front?39:36),base[0][2]+g.rise+rootX*g.pitch);
 const step=g.feet[i],cycle=(g.phase+[8,32,0,24][i]/48)%1;
 const runU=(g.phase+[.08,.22,.52,.65][i])%1;
 const [wx,wy,wa]=profileStep(g.phase,i);
 const air=g.air>=0?sin(PI*g.air):0;
 let swing=clamp((runU-.38)/.62),rx=(runU<.38?.5-runU/.38:smooth(0,1,swing)-.5)*166;
 const lift=mix(wy-14,62*sin(PI*swing),g.run);
 let stride=mix(wx-(front?109:-139),rx,g.run);
 let angle=mix(wa,-.035-.67*sin(PI*swing),g.run);
 // La pata interior da un paso menor y la exterior recorre un arco mayor.
 const amplitude=g.move*clamp(1-side*g.bend*.57,.58,1.35);
 const toeYaw=axis.a+(front?.36:-.09)*g.bend;
 let strideAmp=amplitude*mix(g.travel,1,g.run);
 let heel=offset(axis.p,toeYaw,(front?13:-45)+stride*strideAmp,side*(54+10*abs(g.bend)),14+lift*g.move);
 const attack=i===g.paw&&g.swipe>=0;
 let grab=attack?sin(PI*g.swipe):0;
 if(g.air>=0){
  let reach=front?(g.leap?156:62):-125+135*g.air;
  heel=blend(heel,offset(axis.p,axis.a,reach,side*46,front?123:62),air);
  angle-=.65*air
 }
 if(attack){
  const u=g.swipe;
  let swipe=offset(axis.p,axis.a,mix(4,208,smooth(.12,.47,u)),side*mix(124,-84,smooth(.2,.72,u)),mix(159,52,smooth(.39,.73,u)));
  heel=blend(heel,swipe,smooth(0,.23,u)*(1-smooth(.68,1,u)));
  angle+=grab*.24
 }
 // Durante el apoyo se conserva el punto en coordenadas del mundo. En la fase
 // libre el carpo se dirige hacia la nueva tangente antes de volver a apoyar.
 let planted=(g.run>.55?runU<.38:cycle<.625)&&g.air<0&&!attack&&g.move>.15;
 if(!step.p){step.p=heel;step.yaw=toeYaw}
 let err=hypot(step.p[0]-heel[0],step.p[1]-heel[1]);
 if(planted&&step.lock&&err>78)step.replant=.115;
 if(step.replant>0){step.replant=max(0,step.replant-dt);heel[2]+=23*sin(PI*step.replant/.115);planted=false}
 if(!planted||!step.lock){
  const speed=attack?114:g.air>=0?52:step.replant>0?36:g.move>.15?34:18;
  step.p=blend(step.p,heel,1-exp(-speed*dt));
  step.yaw+=delta(step.yaw,toeYaw)*(1-exp(-22*dt));
  if(planted)step.p[2]=heel[2];
 }
 step.lock=planted;
 heel=step.p;
 const toe=offset(heel,step.yaw,40*cos(angle),0,40*sin(angle));
 let knee,hock;
 if(front){
  knee=offset(blend(root,heel,.39),axis.a,-24-compression*.35,side*4,4);
  hock=offset(blend(knee,heel,.52),step.yaw,6+lift*.19,0,5)
 }else{
  const reach=dot(sub(root,heel),[cos(axis.a),sin(axis.a),0]);
  hock=offset(heel,step.yaw,-26+clamp(reach*.36,-32,45),0,69-lift*.38-air*16);
  knee=offset(blend(root,hock,.54),axis.a,32+compression*.22,side*6,0)
 }
 const dest=[root,knee,hock,heel,toe];
 for(let j=0;j<4;j++)segment(8+i*4+j,base[j],base[j+1],dest[j],dest[j+1],j<2?axis.a:step.yaw);
 return toe
}
function pose(g,dt){
 let gait=g.phase*TAU,sw=g.swipe<0?0:sin(PI*g.swipe);
 const bite=g.paw<0?sw:0;
 const snap=bite*(smooth(.12,.43,g.swipe)-.35*(1-smooth(.06,.3,g.swipe)));
 const twist=(g.paw===2?1:-1)*sw*(1-2*smooth(.22,.7,g.swipe));
 let compression=g.wind*37+g.landing*36;
 g.rise=sin(g.t*3.1)*2.5+g.move*mix(30-3*cos(2*gait),10+13*sin(gait),g.run)-compression+sw*11-21*bite;
 g.pitch=g.move*mix(.04*cos(2*gait-1.6)+.025,.105*cos(gait),g.run)+(g.air<0?0:.19*sin(g.air*TAU))+sw*.11-.24*bite;
 for(let i=0;i<8;i++){
  const x=i*42-126,{p,a}=spine(g,x);
  const w=smooth(2,7,i),turn=w*(bite?.26*sin(TAU*g.swipe):twist*.125);
  p[0]+=w*(cos(a)*snap*44-sin(a)*turn*65);
  p[1]+=w*(sin(a)*snap*44+cos(a)*turn*65);
  let c=cos(a+turn),s=sin(a+turn),h=g.pitch*(i===7?.24:1)-w*.25*snap;
  bones.set([c,s,h,0,-s,c,0,0,-h*c,-h*s,1,0,p[0]-c*x+144*h*c,p[1]-s*x+144*h*s,g.y+g.rise+x*(g.pitch-h),1],i*16)
 }
 let paws=restLegs.map((_,i)=>legPose(g,i,dt,compression));
 let base=spine(g,-123),q=offset(base.p,base.a,0,0,174+g.rise-123*g.pitch);
 const airborne=g.air>=0?sin(PI*g.air):0;
 for(let i=1;i<=7;i++){
  const l=hypot(...sub(restTail[i],restTail[i-1]));
  let yaw=base.a+PI+sin(g.t*2.7-i*.59)*(.06+i*.066)-g.tailLag*i*.18;
  const pitch=mix([0,.31,.51,.86,1.18,1.27,1.1,.94][i],.13+.14*sin(i*.88-5*g.t),clamp(.37+g.run*.53+airborne*.6-g.move*.22));
  let next=offset(q,yaw,l*cos(pitch),0,l*sin(pitch));
  segment(23+i,restTail[i-1],restTail[i],q,next,yaw-PI);
  q=next
 }
 // Posición del hocico con la misma transformación que la cabeza.
 const mouth=[0,1,2].map(j=>bones[112+j]*240+bones[120+j]*158+bones[124+j]);
 return {paws,tail:q,head:spine(g,215).p,mouth}
}
