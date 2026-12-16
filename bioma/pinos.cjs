const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas');
const cv=createCanvas(2048,2048),ctx=cv.getContext('2d')
let seed=184;
const r=(a,b)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function line(x,y,a,b,w,f){
 ctx.fillStyle='rgb('+[f,f,f].map(Math.round)+')'
 const d=Math.hypot(a-x,b-y),u=(a-x)*w/d,v=(b-y)*w/d
 ctx.beginPath();ctx.moveTo(x-v,y+u);ctx.lineTo(x+v,y-u);ctx.lineTo(a+v*.1,b-u*.1);ctx.lineTo(a-v*.1,b+u*.1);ctx.fill()
}
for(let j=0;j<4;j++){
 ctx.save();ctx.translate(j*512+256,0);ctx.beginPath();ctx.rect(-254,4,508,2042);ctx.clip()
 line(0,2048,0,14,24,46)
 for(let i=0;i<200;i++){
  let t=r(0,.84),y=t*2030+20,d=(i%2?1:-1)*r(.2,1)*Math.pow(t,.63)*276;
  const bend=r(-.22,.84),k=r(60,168)
  function branch(u){return [d*u,y+Math.abs(d)*(bend*u+.18*Math.sin(Math.PI*u))]}
  line(0,y,...branch(.55),7,55);line(...branch(.51),...branch(1),5,64)
  for(let m=0;m<22;m++){
   let f=r(0,1),[x,z]=branch(f),w=d*r(-.1,.22),h=r(-.3,.58)*Math.sqrt(Math.abs(d))*9;
   line(x,z,x+w,z+h,6,k)
   for(let q=0;q<10;q++){
    let u=r(.05,1),xx=x+w*u,zz=z+h*u
    line(xx,zz,xx+r(-18,18)*(1-u*.6),zz+r(-17,28),r(1,5),k*r(.58,1.34))
   }
  }
 }
 ctx.restore()
}
fs.writeFileSync('pinos.png',cv.toBuffer('image/png'))
