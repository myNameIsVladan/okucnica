# python poklapanje.py <render.png> <slika.png> [izlaz.png] : koliko se slika pomjerila u odnosu na model, po poljima (u pikselima slike)
import sys; sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
from PIL import Image, ImageDraw
b = Image.open(sys.argv[2]).convert('RGB'); a = Image.open(sys.argv[1]).convert('RGB').resize(b.size, Image.LANCZOS)
def ivice(i):
    g = np.asarray(i.convert('L'), float); gy, gx = np.gradient(g); m = np.hypot(gx, gy); return np.minimum(m, 40)
A, B = ivice(a), ivice(b); T = 160; w = np.outer(np.hanning(T), np.hanning(T)); r = []
for y in range(0, b.size[1] - T, T // 2):
    for x in range(0, b.size[0] - T, T // 2):
        p, q = A[y:y + T, x:x + T], B[y:y + T, x:x + T]
        p, q = (p - p.mean()) * w, (q - q.mean()) * w; n = np.sqrt((p * p).sum() * (q * q).sum()) + 1e-9
        c = np.fft.ifft2(np.conj(np.fft.fft2(p)) * np.fft.fft2(q)).real / n; k = np.unravel_index(c.argmax(), c.shape)
        dy, dx = [(v + T // 2) % T - T // 2 for v in k]
        if c.max() > 0.5: r.append((x + T // 2, y + T // 2, dx, dy, c.max()))
for t in r: print('x%5d y%4d  pomak %4d %4d  sličnost %.2f' % t)
m = np.array(r); print('polja', len(r), 'medijana', np.median(m[:, 2]), np.median(m[:, 3]), 'najveći', np.abs(m[:, 2:4]).max(0))
if len(sys.argv) > 3:
    e = np.stack([np.clip(A * 6, 0, 255), np.clip(B * 6, 0, 255), np.clip(B * 6, 0, 255)], -1).astype('uint8'); Image.fromarray(e).save(sys.argv[3])
