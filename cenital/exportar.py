"""blender -b --factory-startup --disable-autoexec ~/Male-base-mesh.blend -P cenital/exportar.py"""
import bpy,sys,os,base64,numpy as np
from pathlib import Path
o=next(o for o in bpy.context.scene.objects if o.type=='MESH')
m=o.data;m.calc_loop_triangles()
v=np.array([p.co[:] for p in m.vertices]);n=np.array([p.normal[:] for p in m.vertices])
idx=np.array([t.vertices[:] for t in m.loop_triangles],dtype='<u2')
assert len(v)<65536
# eje longitudinal, transversal, altura. El frente de la base original mira hacia -Y
p=v[:,[1,0,2]]*[-1,1,1];p[:,0]-=.03;p[:,2]-=p[:,2].min()
data=np.column_stack([p*445,n[:,[1,0,2]]*[-1,1,1]]).astype('<f4')
def encoded(x):return base64.b64encode(x.tobytes()).decode('ascii')
Path(__file__).with_name('base.js').write_text('const rawBase=["'+encoded(data)+'","'+encoded(idx)+'"];\n')
print(o.name,len(v),len(idx),data.min(0),data.max(0),flush=True)
os._exit(0)
