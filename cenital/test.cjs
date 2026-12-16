const vm=require('vm'),fs=require('fs'),assert=require('assert/strict');
const lib=['rig','game'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n');
vm.runInNewContext(lib+`
const damage=g=>g.events.reduce((sum,e)=>sum+(e[0]==='hit'?e[4]:0),0);
const advance=(g,n)=>{for(let i=0;i<n;i++){
 update(g,1/120);assert.ok(bones.every(Number.isFinite));
 assert.ok(g.y>=0&&hypot(g.x,g.z)<=arenaRadius+.01);
}};
for(let i=0;i<16;i++){
 const a=i*PI/8,g=fresh();g.x=g.foe-885*cos(a);g.z=g.fz-885*sin(a);g.yaw=a+2.35;
 queue(g,'attack');advance(g,60);assert.equal(damage(g),0);
 queue(g,'leap');advance(g,200);
 assert.equal(damage(g),19,'salto '+i+' '+damage(g));assert.equal(g.y,0);
 queue(g,'attack');advance(g,90);assert.equal(damage(g),33,'zarpazo '+i+' '+damage(g))
}
console.log('16 ángulos de ataque verificados');
for(let sign of [1,-1]){
 let g=fresh();g.yaw=0;g.stick=[1,0];advance(g,125);g.stick=[0,sign];
 let maxBend=0,slip=0,samples=0;
 for(let f=0;f<220;f++){
  const prev=g.feet.map(s=>s.lock?s.p.slice():null);
  advance(g,1);
  for(let i=0;i<4;i++)if(prev[i]&&g.feet[i].lock){
   samples++;slip=max(slip,hypot(...sub(prev[i],g.feet[i].p)));
  }
  maxBend=max(sign*g.bend,maxBend);
  if(f===25){
   let head=spine(g,160),hip=spine(g,-100);
   assert.ok(sign*delta(hip.a,head.a)>.4);
   const p=g.feet.map(f=>f.p);
   assert.ok(sign*(p[2][1]+p[3][1]-p[0][1]-p[1][1])>0)
  }
 }
 console.log('Giro',sign,'curvatura',maxBend,'apoyos',samples,'deslizamiento',slip);
 assert.ok(maxBend>.45&&slip<.001&&samples>100);
 assert.ok(abs(delta(g.yaw,sign*PI/2))<.01);
 let x=g.x,z=g.z;queue(g,'jump');advance(g,68);
 assert.ok(g.y>400&&x===g.x&&z===g.z)
}
for(let i=0;i<8;i++){
 let g=fresh();g.stick=[cos(i*PI/4),sin(i*PI/4)];g.sprint=true;advance(g,450);
 g.stick=g.stick.map(x=>-x);advance(g,540)
}
{
 const g=fresh();
 choosePoint(g,1050,0);advance(g,95);assert.ok(g.v>700);
 advance(g,555);assert.equal(g.goal,null);assert.ok(hypot(g.x-1050,g.z)<18);
 choosePoint(g,g.foe,g.fz,true);advance(g,650);assert.ok(damage(g)>200&&g.dps>0);
 const hits=g.events.filter(e=>e[0]==='hit');
 assert.deepEqual(hits.slice(0,6).map(e=>e[4]),[14,14,17,14,14,17]);
 assert.ok(hits.length>=18);
 console.log('Impactos',hits.length,'DPS',g.dps);
 choosePoint(g,1350,0);advance(g,160);assert.equal(g.dps,0);
 g.held.add('run');choosePoint(g,-1200,0);advance(g,120);assert.ok(g.v<=walkSpeed&&g.v>0);
 console.log('Clic, carrera predeterminada, rodeo, zarpazo y paso lento verificados');
}
console.log('Carrera, diagonales, límites del dojo y giros de 180° verificados');
`,{console,assert})
