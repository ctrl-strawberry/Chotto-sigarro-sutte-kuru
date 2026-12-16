const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const files=['rig.js','bosque.js','game.js']
eval(files.map(n=>fs.readFileSync(path.join(__dirname,n),'utf8')).join('\n')+`
const scene=landscape();
assert(scene.vertices.every(Number.isFinite));
assert(scene.indices.every(n=>n<scene.vertices.length/10));
assert(scene.trees.every(arr=>arr.every(Number.isFinite)));
let g=fresh();
g.goal=[gateX,gateD+.7];
for(let step=0;step<960;step++){
 advance(g,1/120,0,0,false);
 assert(bones.every(Number.isFinite))
}
assert(!g.goal);
assert(hypot(g.x/405-gateX,-g.z/405-gateD-.7)<.1);
queue(g,'jump');
for(let i=0;i<45;i++)advance(g,1/120,0,0,false);
assert(g.y>375);
for(let i=0;i<55;i++)advance(g,1/120,0,0,false);
assert.equal(g.y,0);
console.log('Recorrido y salto verificados.',scene.trees.length,'cedros,',scene.indices.length/3,'triángulos del terreno y entorno.');
`)
