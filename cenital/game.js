// Posición en el plano XZ, altura Y. Unidades internas comunes al render y las colisiones.
const walkSpeed=178,runSpeed=815,arenaRadius=1610;
function fresh(){
 let g={t:0,x:-404,z:78,y:0,foe:342,fz:-56,heading:PI-.18,v:0,yaw:-.18,omega:0,bend:0,tailLag:0,travel:0,feet:Array.from({length:4},()=>({replant:0})),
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
function strike(g,power,pos){
 g.hits.push({time:g.clock,power});g.dps+=power;
 g.shake=power*.18;g.flash=.48;g.recoil=1;g.freeze=power>17?.065:.021;
 g.events.push(['hit',...pos,power]);
}
function target(g,p,r){
 let x=p[0]-g.foe,z=p[1]-g.fz,h=p[2];
 if(h< -15||h>780)return false;
 const d=x*cos(g.heading)+z*sin(g.heading),l=abs(z*cos(g.heading)-x*sin(g.heading));
 if(h<355)return hypot(d-16,l-63)<r+49;
 return hypot(d,l*.68)<r+73
}
function steer(g,dt,dx,dz,go,lock){
 const mag=hypot(dx,dz),turn=mag>.04?delta(g.yaw,atan2(dz,dx)):0;
 const maxTurn=lock?9.8:mix(4.65,3.8,g.run);
 let omega=clamp(turn*(lock?12:7.8),-maxTurn,maxTurn);
 g.omega=follow(g.omega,omega,lock?26:14,dt);
 if(abs(turn)<.002&&abs(g.omega)<.02)g.omega=0;
 g.yaw+=g.omega*dt;
 const desired=clamp(.113*g.omega+turn*.15,-.65,.65);
 g.bend=follow(g.bend,desired,abs(desired)>abs(g.bend)?18:10,dt);
 g.tailLag=follow(g.tailLag,g.bend,5.3,dt);
 const speed=go*min(1,mag)*smooth(2.34,.16,abs(turn));
 g.v+=clamp(speed-g.v,-dt*2950,dt*1960)
}
function choosePoint(g,x,z,attack=false){
 g.auto=false;g.pending="";
 const scale=max(1,hypot(x/1610,z/1100));
 x/=scale;z/=scale;
 let angle=atan2(z-g.fz,x-g.foe);
 if(attack)angle=atan2(g.z-g.fz,g.x-g.foe);
 if(attack||hypot(x-g.foe,z-g.fz)<310){
  x=g.foe+305*cos(angle);z=g.fz+305*sin(angle)
 }
 g.goal={x,z,attack,side:0};
}
function move(g,dt){
 const h=g.held;
 let [dx,dz]=g.stick||[0,0];
 const dist=hypot(g.x-g.foe,g.z-g.fz);
 let speed=g.sprint?runSpeed:walkSpeed;
 if(g.goal){
  const goal=g.goal;
  dx=goal.x-g.x;dz=goal.z-g.z;
  const left=hypot(dx,dz);
  if(left<17||goal.attack&&dist<321){
   g.goal=null;g.v=0;dx=dz=0;
   if(goal.attack){g.auto=true;if(g.swipe<0)queue(g,'attack')}
  }else{
   const a=atan2(g.fz-g.z,g.foe-g.x),b=atan2(dz,dx),off=delta(a,b);
   const projection=dist*cos(off);
   if(projection>0&&projection<left&&abs(dist*sin(off))<306){
    if(!goal.side)goal.side=off<0?-1:1;
    const turn=a+goal.side*Math.asin(min(1,326/dist));
    dx=cos(turn);dz=sin(turn)
   }
   speed=min(h.has('run')?walkSpeed:runSpeed,sqrt(4100*left));
   if(left<135&&abs(delta(g.yaw,b))>.62)speed=0;
  }
 }
 let assist=g.swipe>=0&&dist<461;
 if(assist){dx=g.foe-g.x;dz=g.fz-g.z}

 steer(g,dt,dx,dz,g.swipe>=0?0:speed,assist);
 let x0=g.x,z0=g.z;
 const heading=g.yaw+g.bend*.31;
 g.x+=cos(heading)*g.v*dt;g.z+=sin(heading)*g.v*dt;
 let radius=hypot(g.x,g.z*1610/1100);
 if(radius>arenaRadius){g.x*=arenaRadius/radius;g.z*=arenaRadius/radius}
 let d=hypot(g.foe-g.x,g.fz-g.z);
 // El tórax se detiene antes del maniquí y puede deslizarse a su alrededor.
 if(d<302){g.x=g.foe+302*(g.x-g.foe)/d;g.z=g.fz+302*(g.z-g.fz)/d}
 const speedNow=hypot(g.x-x0,g.z-z0)/dt;
 g.run=follow(g.run,smooth(265,757,speedNow),12,dt);
 const freq=max(speedNow/mix(356,437,g.run),abs(g.omega)*.45);
 g.travel=follow(g.travel,clamp(speedNow/max(1,freq*356)),19,dt);
 g.phase=(g.phase+freq*dt)%1;
 g.move=follow(g.move,smooth(1,130,speedNow+abs(g.omega)*100),17,dt)
}
function update(g,dt){
 // Ventana móvil de un segundo de juego, incluidas las pausas de impacto.
 g.clock+=dt;
 while(g.hits.length&&g.clock-g.hits[0].time>=1-1e-8)g.dps-=g.hits.shift().power;
 if(g.freeze>0){g.freeze=max(0,g.freeze-dt);return}
 g.t+=dt;
 g.heading+=delta(g.heading,atan2(g.z-g.fz,g.x-g.foe))*(1-exp(-4.4*dt));
 g.flash=max(0,g.flash-dt*6);g.recoil=max(0,g.recoil-dt*5.4);g.shake*=exp(-dt*17);
 if(!g.pending&&g.swipe<0&&!g.prep&&(g.auto||g.held.has('attack')))scratch(g);
 if(g.pending){
  if(g.ttl<=0)g.pending='';
  else if(g.pending==='attack'&&g.swipe<0&&!g.prep){scratch(g);g.pending=''}
  else if(g.pending!=='attack'&&!g.prep&&g.air<0&&g.landing<.65&&(g.swipe<0||g.swipe>.76)){
   g.leap=g.pending==='leap';g.crash=false;g.prep=.125;g.pending='';g.swipe=-1;
  }
  g.ttl-=dt;
 }
 if(g.swipe>=0){
  let old=g.swipe;g.swipe+=dt/.204;
  if(g.paw>=0&&old<.24&&g.swipe>=.24)g.events.push(['slash']);
  if(g.swipe>=1){g.swipe=-1;g.trace=[];if(!g.pending&&!g.prep&&(g.auto||g.held.has('attack')))scratch(g)}
 }
 g.landing=max(0,g.landing-dt*4.9);
 if(g.prep||g.air>=0){
  steer(g,dt,g.leap?g.foe-g.x:0,g.leap?g.fz-g.z:0,0,true);
  g.move=follow(g.move,0,14,dt);g.v=0
 }
 if(g.prep){
  let turning=g.leap&&abs(delta(g.yaw,atan2(g.fz-g.z,g.foe-g.x)))>.31;
  if(!turning)g.prep=max(0,g.prep-dt);
  else{g.phase=(g.phase+dt*1.8)%1;g.travel=0;g.move=.65}
  g.wind=sin((1-g.prep/.125)*PI*.62);
  if(!g.prep){
   g.air=0;g.start=[g.x,g.z,0];g.wind=0;
   g.aim=atan2(g.fz-g.z,g.foe-g.x);
   const range=hypot(g.foe-g.x,g.fz-g.z);
   g.distance=g.leap?min(1280,range-302):0;
   g.duration=g.leap?.68+g.distance/3800:.86;
   g.apex=g.leap?273+g.distance*.14:435
  }
 }else if(g.air>=0){
  g.air=min(1,g.air+dt/g.duration);
  let u=g.air;g.y=4*g.apex*u*(1-u);
  if(g.leap){
   const approach=min(1,u/.814);
   [g.x,g.z]=offset(g.start,g.aim,(g.distance+42)*approach-42*smooth(.814,1,u),0)
  }
  if(u>=1){g.y=0;g.air=-1;g.landing=1;g.leap=false;g.v=0;g.events.push(['land',g.x,g.z,0])}
 }else move(g,dt);
 g.pose=pose(g,dt);
 const bite=g.paw===-1,claw=bite?g.pose.mouth:g.pose.paws[g.paw];
 if(g.swipe>(bite?.43:.23)&&g.swipe<.76){
  if(!bite)g.trace.push(claw);if(g.trace.length>15)g.trace.shift();
  if(!g.hit&&target(g,claw,43)){g.hit=true;strike(g,g.air>=0?25:bite?17:14,claw)}
 }
 if(g.leap&&g.air>.42&&g.air<.89&&!g.crash){
  let contact=g.pose.paws[3];
  if(target(g,contact,48)){g.crash=true;strike(g,19,contact)}
 }
}
function state(g){
 return g.swipe>=0?(g.air>=0?'Zarpazo aéreo':g.paw<0?'Mordisco':g.paw===2?'Zarpazo derecho':'Zarpazo izquierdo'):g.prep||g.air>=0?(g.leap?'Salto al rival':'Salto vertical'):g.landing>.4?'Aterrizaje':g.move>.2?(g.run>.42?'Carrera':abs(g.omega)>1?'Giro':'Paso'):'Guardia'
}
