import os,base64,zipfile
from pathlib import Path
os.chdir(Path(__file__).parent)
files=['model.js','rig.js','game.js','bosque.js','motor.js']
assets=['Sugi-LOD.glb','pinos.png']
s=Path('index.html').read_text()
data=[base64.b64encode(Path(a).read_bytes()).decode() for a in assets]
src="const resources="+str(data)+";\n"+'\n'.join(Path(f).read_text() for f in files)
Path('../Kuro-Santuario.html').write_text(s.replace('/*INSERT*/',src))
with zipfile.ZipFile('../Kuro-Santuario.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in files+assets+['build.py','index.html','LEEME.md','pinos.cjs','prueba.cjs']:z.write(f,'bioma/'+f)
