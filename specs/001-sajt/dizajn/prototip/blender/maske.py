# blender -b --factory-startup -P maske.py -- <kadar> <sirina> <visina> <ime> : maske dijelova kuće (R fasada, G obloga, B krov) i posebno stolarija, sa mekim ivicama
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
exec(f"from {os.environ.get('KUCA', 'lipa')} import *")
from memorija import straza, javi
arg = sys.argv[sys.argv.index('--') + 1:]
kadar, W, H, ime = arg[0], int(arg[1]), int(arg[2]), arg[3]
straza(500); ocisti(); M = materijali(); kuca(M)
BOJE = {'fasada': (1, 0, 0), 'streha': (1, 0, 0), 'obloga': (0, 1, 0), 'krov': (0, 0, 1)}
BOJE2 = {'alu': (1, 0, 0), 'garaza': (0, 1, 0), 'staklo': (0, 0, 1)}
s = bpy.context.scene; s.render.engine = 'BLENDER_WORKBENCH'      # ravne boje, malo memorije
sh = s.display.shading; sh.light = 'FLAT'; sh.color_type = 'MATERIAL'; sh.show_cavity = sh.show_shadows = False; s.display.render_aa = '32'
s.render.resolution_x, s.render.resolution_y = W, H; s.render.film_transparent = True
s.view_settings.view_transform = 'Raw'; s.view_settings.look = 'None'
s.camera = kamera(kadar, *KAD[kadar]); st = s.render.image_settings; st.file_format = 'PNG'; st.color_mode = 'RGBA'; st.compression = 60
for n, b in (('a', BOJE), ('b', BOJE2)):
    for m in bpy.data.materials: m.diffuse_color = (*b.get(m.name, (0, 0, 0)), 1)
    s.render.filepath = os.path.join(OUT, f'maska_{ime}_{n}.png'); bpy.ops.render.render(write_still=True); print('MASKA', n, flush=True)
