# blender -b --factory-startup -P render_lipa.py -- <kadar> <sirina> <uzoraka> [ime=] [fasada=] [obloga=] [krov=] [stolarija=] [omjer=1.5] [sama] 
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
exec(f"from {os.environ.get('KUCA', 'lipa')} import *")
from memorija import straza, javi

arg = sys.argv[sys.argv.index('--') + 1:]
par = dict(a.split('=', 1) for a in arg if '=' in a); kadar, sirina, uz = arg[0], int(arg[1]), int(arg[2])
straza(550); ocisti()
M = materijali(**{k: par[k] for k in ('fasada', 'obloga', 'krov', 'stolarija') if k in par}); kuca(M); okolina(); svjetlo()
podesi(sirina, int(sirina / float(par.get('omjer', 16 / 9))), uz, prag=0.02)
s = bpy.context.scene
if 'sama' in arg:                      # samo kuća: okolina ostaje za sjenke, odsjaje i obojeno svjetlo, ali se ne vidi
    s.render.film_transparent = True
    for o in bpy.data.collections['OKOLINA'].objects: o.visible_camera = False
cam = kamera(kadar, *KAD[kadar]); javi('scena')
renderuj(cam, par.get('ime', kadar) + '.png'); javi('kraj')
