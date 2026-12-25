# python pakuj.py : slike, maske i teksture za stranicu probe
import os, subprocess, sys; import numpy as np; from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); S, P = D + '/../slike', D + '/../proba/slike'; X = os.path.abspath(D + '/../../../../../izvor/polyhaven/tex'); X1 = os.path.abspath(D + '/../../../../../../montazne-kuce/izvor/polyhaven/tex')
for n in ('ravnica', 'more', 'planina', 'vece'):
    if not os.path.exists(f'{S}/{n}.png'): continue
    Image.open(f'{S}/{n}.png').convert('RGB').save(f'{P}/{n}.webp', quality=88, method=6)
    subprocess.run([sys.executable, D + '/dotjeraj_maske.py', f'{S}/{n}.png', 'ulica', f'{S}/maska-{n}.png'], check=True, stdout=subprocess.DEVNULL)
    m = np.asarray(Image.open(f'{S}/maska-{n}.png')); a = m[..., :3]; b = np.repeat(255 - m[..., 3:4], 3, 2)     # druga polovina: stolarija (bez providnosti, da pregledač ne kvari boje)
    Image.fromarray(np.vstack([a, b])).save(f'{P}/maska-{n}.webp', quality=92, method=6)
    I = np.asarray(Image.open(f'{S}/{n}.png').convert('RGB'), float) / 255; I = np.where(I <= .04045, I / 12.92, ((I + .055) / 1.055) ** 2.4); Y = (I * [.2126, .7152, .0722]).sum(-1)
    print(n, 'okviri Y', round(float(np.median(Y[m[..., 3] < 20])), 4), 'fasada', np.median(I[m[..., 0] > 245], 0).round(3), 'krov', np.median(I[m[..., 2] > 245], 0).round(4))
for n, i in (('obloga', X + '/oak_wood_planks_diff.jpg'), ('beton', X + '/concrete_wall_008_diff.jpg')): Image.open(i).convert('RGB').resize((1024, 1024) if n == 'obloga' else (512, 512), Image.LANCZOS).save(f'{P}/t-{n}.jpg', quality=82)
for n in ('hrast', 'orah', 'breza', 'primorski', 'planinski', 'gradski'):
    if os.path.exists(f'{S}/stil-{n}.png'): Image.open(f'{S}/stil-{n}.png').convert('RGB').save(f'{P}/stil-{n}.webp', quality=86, method=6)
print(sum(os.path.getsize(f'{P}/{f}') for f in os.listdir(P)) // 1024, 'KB')
