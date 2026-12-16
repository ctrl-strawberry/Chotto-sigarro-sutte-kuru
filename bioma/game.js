// Posición en el plano XZ, altura Y. Unidades internas comunes al render y las colisiones.
const walkSpeed=178,runSpeed=1630,leapReach=1280,standOff=302,arenaRadius=1610;
function fresh(){
 let g={t:0,x:rockX*405,z:0,y:0,foe:342,fz:-56,heading:PI-.18,v:0,yaw:.04,omega:0,bend:0,tailLag:0,travel:0,feet:Array.from({length:4},()=>({replant:0})),
 phase:.135,move:0,run:0,air:-1,wind:0,prep:0,landing:0,swipe:-1,
 leap:false,duration:0,hit:false,crash:false,freeze:0,clock:0,hits:[],dps:0,next:0,paw:2,auto:false,recoil:0,flash:0,shake:0,
 pending:'',ttl:0,events:[],trace:[],held:new Set(),stick:null};
 g.pose=pose(g,1/120);return g
}
function queue(g,action){
 if(action!=='attack'){g.auto=false;g.goal=null}
 else g.goal=null;
 if(action==='attack'&&g.swipe<0&&!g.prep){scratch(g);return}
 g.pending=action;g.ttl=.24
}
function scratch(g){
 // Alterna la pata que abre cada serie de tres.
 g.paw=g.air>=0?2:[2,3,-1,3,2,-1][g.next++%6];
 g.swipe=0;g.hit=false;g.trace=[]
}
function steer(g,dt,dx,dz,go,lock){
 const mag=hypot(dx,dz),turn=mag>.04?delta(g.yaw,atan2(dz,dx)):0;
 const maxTurn=lock?9.8:mix(4.65,6.6,g.run);
 let omega=clamp(turn*(lock?12:7.8),-maxTurn,maxTurn);
 g.omega=follow(g.omega,omega,lock?26:14,dt);
 if(abs(turn)<.002&&abs(g.omega)<.02)g.omega=0;
 g.yaw+=g.omega*dt;
 const desired=clamp(.113*g.omega+turn*.15,-.65,.65);
 g.bend=follow(g.bend,desired,abs(desired)>abs(g.bend)?18:10,dt);
 g.tailLag=follow(g.tailLag,g.bend,5.3,dt);
 const speed=go*min(1,mag)*smooth(2.34,.16,abs(turn));
 g.v+=clamp(speed-g.v,-dt*9200,dt*6250)
}
function limitTrail(x,d){
 d=clamp(d,-2.8,29.3);
 const w=1.13+.56*smooth(22,25,d),left=pathX(d)-w-3.48*(1-smooth(.9,3.8,abs(d)));
 x=clamp(x,left,pathX(d)+w);
 for(let [a,b,k] of [[lantern[0],-lantern[2],.59],[gateX-1.46,gateD,.4],[gateX+1.46,gateD,.4]]){
  const r=hypot(a-x,b-d);
  if(r<k)x=a+(x<a?-1:1)*sqrt(max(0,k*k-(d-b)**2))
 }
 return [x,d]
}
function ground(x,d){
 let start=hypot((x-rockX)/1.07,d/.89),edge=1-smooth(.69,1.36,start);
 let h=terrain(x,d);
 if(d>=9&&d<22.6)h=max(h,pathY(d)+.055+.04*sin(TAU*(d-9.16)/.88));
 else if(d<9)h+=.056*(1-smooth(.58,1.05,side(x,d)))
 return mix(h,rockH,edge)
}
function advance(g,dt,dx,dz,walk){
 g.t+=dt;
 if(g.pending==='attack'&&g.swipe<0)scratch(g);
 if(g.pending==='jump'&&g.air<0)g.air=0;
 g.pending='';
 if(g.swipe>=0){g.swipe+=dt/.237;if(g.swipe>=1)g.swipe=-1}
 if(g.air>=0){g.air+=dt/.75;g.y=4*g.air*(1-g.air)*384;if(g.air>=1){g.air=-1;g.landing=1;g.y=0}}
 g.landing=max(0,g.landing-5*dt)
 const x=g.x/405,d=-g.z/405;
 if(g.goal){
  let [a,b]=g.goal;
  dx=a-x;dz=d-b;
  if(abs(dz)>1.2){dz=clamp(dz,-1.56,1.56);dx=pathX(d-dz)-x;}
  if(hypot(a-x,b-d)<.095){g.goal=null;g.v=0;dx=dz=0}
 }
 if(!g.goal&&abs(dz)>.97&&abs(dx)<.075)dx=clamp((pathX(d-1.42*dz)-x)*.69,-1.38,1.38);
 let mag=hypot(dx,dz)||1;
 steer(g,dt,dx/mag,dz/mag,walk?walkSpeed:runSpeed,false)
 let [u,v]=limitTrail(x+cos(g.yaw)*g.v*dt/405,d-sin(g.yaw)*g.v*dt/405)
 g.x=u*405;g.z=-v*405;
 const speed=hypot(x-u,d-v)*405/dt;
 g.run=follow(g.run,smooth(265,910,speed),19,dt);
 const freq=max(speed/mix(356,610,g.run),abs(g.omega)*.45);
 g.travel=follow(g.travel,clamp(speed/max(1,freq*356)),19,dt);
 g.phase=(g.phase+freq*dt)%1;
 g.move=follow(g.move,smooth(1,130,speed+abs(g.omega)*100),17,dt)
 g.pose=pose(g,dt);
}
