# python dotjeraj_maske.py <slika.png> <maska_ime> <izlaz.png> : maske iz modela prilagođava stvarnim ivicama na fotografiji
# izlaz RGBA: R fasada, G obloga, B krov, A = 255 - stolarija (okviri i garažna vrata)
import sys, os; sys.stdout.reconfigure(encoding='utf-8')
import numpy as np
from PIL import Image, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../renderi')
I = np.asarray(Image.open(sys.argv[1]).convert('RGB'), float) / 255; H, W = I.shape[:2]
def lin(v): return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
def maska(n, k): return np.asarray(Image.open(f'{R}/maska_{sys.argv[2]}_{n}.png').convert('RGB').resize((W, H)), float)[..., k] / 255
def kutija(a, r):
    a = np.pad(a, [(r + 1, r), (r + 1, r)] + [(0, 0)] * (a.ndim - 2)).cumsum(0).cumsum(1); n = 2 * r + 1; return (a[n:, n:] - a[:-n, n:] - a[n:, :-n] + a[:-n, :-n]) / n / n
def mm(a, r, f): return np.asarray(Image.fromarray((a * 255).astype('uint8')).filter((ImageFilter.MaxFilter if f else ImageFilter.MinFilter)(2 * r + 1)), float) / 255
L = np.sqrt(I); hue_z = I[..., 1] - np.maximum(I[..., 0], I[..., 2]); ljub = I[..., 2] - I[..., 1]
def dotjeraj(m, traka=4, r=11, strano=None):
    jez, van = mm(m, traka, False) > 0.5, mm(m, traka, True) < 0.5; j, v = jez.astype(float), van.astype(float)
    F = kutija(I * j[..., None], r) / (kutija(j, r)[..., None] + 1e-4); B = kutija(I * v[..., None], r) / (kutija(v, r)[..., None] + 1e-4)
    d = F - B; q = (d * d).sum(-1); a = np.clip(((I - B) * d).sum(-1) / (q + 1e-5), 0, 1); ok = np.clip((np.sqrt(q) - 0.10) / 0.12, 0, 1) * (kutija(j, r) > 0.01)
    a = np.clip((a - 0.12) / 0.76, 0, 1) * ok + m * (1 - ok); o = np.where(jez, 1.0, np.where(van, 0.0, a))
    if strano is not None: o = o * (1 - strano)
    return o
meko = lambda t, a, b: np.clip((t - a) / (b - a), 0, 1)
sv = I.mean(-1)
bilje = np.maximum(meko(hue_z, 0.004, 0.03), meko(ljub, 0.05, 0.10) * meko(I[..., 0] - I[..., 1], 0.0, 0.03))
bilje = bilje * meko(np.arange(H)[:, None] / H, 0.585, 0.60)        # samo uz tlo, inače hvata plavičastu sjenku pod strehom
_j = (mm(maska('a', 0), 3, False) > 0.5).astype(float); _l = kutija(sv * _j, 30) / (kutija(_j, 30) + 1e-4)
lampa = meko(0.40 - sv / (_l + 1e-3), 0.0, 0.12) * (kutija(_j, 30) > 0.004)          # crne lampe, oluk i okvir: tamnije od okolnog zida, ali ne i sjenka strehe
f = dotjeraj(maska('a', 0), strano=np.maximum(bilje, lampa)); o = dotjeraj(maska('a', 1), strano=bilje); k = dotjeraj(maska('a', 2))
g = maska('b', 1); s = np.clip(maska('b', 0) + g, 0, 1)
s = np.maximum(np.where(mm(s, 1, False) > 0.5, 1, 0), mm(s, 2, True) * meko(0.40 - sv, 0, 0.12)) * meko(0.62 - sv, 0, 0.12)
s = s * (1 - mm(maska('b', 2), 2, False)); s = np.asarray(Image.fromarray((s * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.5)), float) / 255
f, o = f * (1 - s), o * (1 - s)
u = f + o + k; n = np.maximum(u, 1); f, o, k = f / n, o / n, k / n
Image.fromarray((np.stack([f, o, k, 1 - np.minimum(s, 1 - np.minimum(f + o + k, 1))], -1) * 255 + 0.5).astype('uint8')).save(sys.argv[3])
for n, m in (('fasada', f), ('obloga', o), ('krov', k), ('stolarija', s)): print(n, 'boja', [round(float((I[..., c] * (m > .95)).sum() / (m > .95).sum()), 3) for c in range(3)], 'medijana linearno', [round(float(np.median(lin(I[..., c])[m > .95])), 3) for c in range(3)])
