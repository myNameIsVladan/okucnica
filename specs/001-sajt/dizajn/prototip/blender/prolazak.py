# blender -b --factory-startup -P prolazak.py -- <od> <do> <sekundi> <ime> : grub snimak kretanja kroz kuću (vodič za Kling), 24 slike u sekundi
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'proba_modela.py'), encoding='utf-8').read().split("for k in arg[0].split(',')")[0]
exec(src)
a, b, T, ime = KAD[arg[0]], KAD[arg[1]], float(arg[2]), arg[3]; N = int(T * 24); o = os.path.join(OUT, 'prolazak_' + ime); os.makedirs(o, exist_ok=True)
s.render.resolution_x, s.render.resolution_y = 1280, 720; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 92
L = lambda p, q, t: tuple(x + (y - x) * t for x, y in zip(p, q))
for i in range(N):
    t = i / (N - 1); t = t * t * (3 - 2 * t) * 0.55 + t * 0.45           # mirno kretanje, bez naglog starta
    c = kamera('k', L(a[0], b[0], t), L(a[1], b[1], t), a[2] + (b[2] - a[2]) * t); s.camera = c; s.render.filepath = os.path.join(o, f'{i:04d}.jpg'); bpy.ops.render.render(write_still=True); bpy.data.objects.remove(c)
print('OK', N)
