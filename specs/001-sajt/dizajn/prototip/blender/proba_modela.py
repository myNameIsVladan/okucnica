# blender -b --factory-startup -P proba_modela.py -- <kadar> <sirina> : brz pregled oblika bez punog renderovanja (malo memorije)
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
exec(f"from {os.environ.get('KUCA', 'lipa')} import *")
from memorija import straza, javi

arg = sys.argv[sys.argv.index('--') + 1:]
straza(500)
ocisti(); M = materijali(); kuca(M, 'namjesten' in arg); okolina(); javi('kuca')
s = bpy.context.scene
s.render.engine = 'BLENDER_WORKBENCH'
sh = s.display.shading; sh.light = 'STUDIO'; sh.color_type = 'MATERIAL'; sh.show_cavity = True; sh.show_shadows = True; s.display.shadow_shift = 0.1
BOJE = {'fasada': (.85, .84, .81), 'streha': (.9, .9, .88), 'plafon': (.9, .9, .88), 'obloga': (.62, .42, .24), 'krov': (.16, .17, .19), 'kamen': (.32, .32, .33), 'alu': (.07, .075, .08), 'garaza': (.13, .135, .14), 'pod': (.6, .45, .3), 'beton': (.62, .61, .59), 'lim': (.1, .1, .11), 'zid': (.86, .85, .82), 'zavjesa': (.93, .92, .88)}
for m in bpy.data.materials:
    c = BOJE.get(m.name)
    if c: m.diffuse_color = (*c, 1)
    if m.name == 'staklo': m.diffuse_color = (.35, .45, .5, .35)
s.render.film_transparent = False
s.world = bpy.data.worlds.new('w'); s.world.color = (.75, .8, .85)
for m in bpy.data.materials:
    if m.name[:2] in ('g_', 'v_'): m.diffuse_color = (*[min(1, c ** 0.5) for c in m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3]], 1)
for k in arg[0].split(','):
    s.camera = kamera(k, *KAD[k]); s.render.resolution_x = int(arg[1]); s.render.resolution_y = int(int(arg[1]) * 9 / 16)
    s.render.image_settings.file_format = 'PNG'; s.render.filepath = os.path.join(OUT, f"oblik_{os.environ.get('KUCA', 'lipa')}_{k}.png"); bpy.ops.render.render(write_still=True); print('OK', k, flush=True)
print('POLIGONA', sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'))
