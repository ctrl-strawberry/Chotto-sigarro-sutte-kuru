from pathlib import Path
import base64,zipfile,re
here=Path(__file__).resolve().parent
src=here.parent/'src'
s=(here/'index.html').read_text()
files=[here/n for n in ('index.html','build.py','test.cjs','LEEME.md','exportar.py')]
sound=here/'03_Claw_03.wav'
files.append(sound)
s=s.replace(sound.name,'data:audio/wav;base64,'+base64.b64encode(sound.read_bytes()).decode())
for link in re.findall(r'<script src="([^"]+)"></script>',s):
 path=(here/link).resolve()
 s=s.replace('<script src="'+link+'"></script>','<script>'+path.read_text()+'</script>')
 files.append(path)
for img in re.findall(r'src="(\.\./src/[^"]+\.png)"',s):
 path=(here/img).resolve()
 s=s.replace(img,'data:image/png;base64,'+base64.b64encode(path.read_bytes()).decode())
 files.append(path)
assert s.count('base64,')>=5 and '<script src' not in s
(here.parent/'Kuro-DPS.html').write_text(s)
with zipfile.ZipFile(here.parent/'Kuro-DPS.zip','w',zipfile.ZIP_DEFLATED) as z:
 for path in files:z.write(path,path.relative_to(here.parent))
