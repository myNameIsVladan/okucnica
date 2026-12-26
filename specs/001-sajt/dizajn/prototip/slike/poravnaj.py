# Poravnava sliku makete sa 3D vodičem (blago savijanje cijele slike) i pravi teksturu bez bijelih ivica.
# python poravnaj.py [kuca] : bez imena radi Lipu u ovom folderu, sa imenom čita <kuca>/ i piše u public/media/<kuca>/osnova
import os, sys
from PIL import Image
import numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
IZ, CILJ = (sys.argv[1] + '/', f'../../../../../public/media/{sys.argv[1]}/osnova/') if len(sys.argv) > 1 else ('', '../zajednicko/slike/')
os.makedirs(CILJ, exist_ok=True)
def gaussian_filter(a, s): return sum(w * np.roll(np.roll(a, i, 0), j, 1) for i, wi in ((-1, .25), (0, .5), (1, .25)) for j, wj in ((-1, .25), (0, .5), (1, .25)) for w in (wi * wj,))
def uzmi(a, y, x):      # kubno uzorkovanje (Catmull-Rom)
    y0, x0 = np.floor(y).astype(int), np.floor(x).astype(int); fy, fx = y - y0, x - x0; k = lambda t: (-.5 * t + t * t - .5 * t ** 3, 1 - 2.5 * t * t + 1.5 * t ** 3, .5 * t + 2 * t * t - 1.5 * t ** 3, -.5 * t * t + .5 * t ** 3); wy, wx = k(fy), k(fx); q = lambda v: np.clip(v, 0, a.shape[0] - 1)
    return sum(wy[i] * wx[j] * a[q(y0 + i - 1), q(x0 + j - 1)] for i in range(4) for j in range(4))
def sirenje(maska, n):   # proširi masku za n piksela
    for _ in range(n): maska = maska | np.roll(maska, 1, 0) | np.roll(maska, -1, 0) | np.roll(maska, 1, 1) | np.roll(maska, -1, 1)
    return maska
V = Image.open(IZ + 'vodic-osnova.png').convert('RGB'); M = Image.open(IZ + 'maketa.png').convert('RGB').resize((V.width, V.width), Image.LANCZOS); N = V.width
g = lambda i: np.asarray(i.convert('L'), float)
def ivice(a): a = gaussian_filter(a, 1); gy, gx = np.gradient(a); return np.minimum(np.hypot(gx, gy), 25)
def pomak(p, q, r=9):
    # najbolji pomak q prema p, normalizovana korelacija u prozoru +-r, sa dijelovima piksela
    h = p.shape[0]; P = p[r:h - r, r:h - r]; P = P - P.mean(); best = np.full((2 * r + 1, 2 * r + 1), -1.)
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            Q = q[r + dy:h - r + dy, r + dx:h - r + dx]; Q = Q - Q.mean(); best[dy + r, dx + r] = (P * Q).sum() / (np.sqrt((P * P).sum() * (Q * Q).sum()) + 1e-6)
    y, x = np.unravel_index(best.argmax(), best.shape); c = best[y, x]
    f = lambda a, b, d: 0 if a - 2 * b + d == 0 else .5 * (a - d) / (a - 2 * b + d)
    sx = f(best[y, x - 1], c, best[y, x + 1]) if 0 < x < 2 * r else 0; sy = f(best[y - 1, x], c, best[y + 1, x]) if 0 < y < 2 * r else 0
    return x - r + sx, y - r + sy, c
def polje(m):
    A, B = ivice(g(V)), ivice(g(m)); T = []
    for y in range(0, N - 110, 45):
        for x in range(0, N - 110, 45):
            p = A[y:y + 110, x:x + 110]
            if p.mean() < 1.2: continue
            dx, dy, c = pomak(p, B[y:y + 110, x:x + 110])
            if c > .35 and max(abs(dx), abs(dy)) < 8.5: T.append(((x + 55) / N * 2 - 1, (y + 55) / N * 2 - 1, dx, dy, c))
    return np.array(T)
baza = lambda x, y: np.stack([x ** i * y ** j for i in range(5) for j in range(5 - i)], -1)
def uklopi(T):
    w = T[:, 4].copy(); X = baza(T[:, 0], T[:, 1])
    for _ in range(12):
        k = [np.linalg.lstsq(X * w[:, None], T[:, c] * w, rcond=None)[0] for c in (2, 3)]; r = np.hypot(X @ k[0] - T[:, 2], X @ k[1] - T[:, 3]); w = T[:, 4] / (1 + (r / 1.2) ** 2)
    return k, r
yy, xx = np.mgrid[0:N, 0:N].astype(float); B = baza(xx / N * 2 - 1, yy / N * 2 - 1); ux, uy = np.zeros((N, N)), np.zeros((N, N)); a = np.asarray(M, float); m = M
for krug in range(3):
    T = polje(m); print('krug', krug, 'mjesta', len(T), 'sredina', np.round(np.median(np.hypot(T[:, 2], T[:, 3])), 2), '90%', np.round(np.percentile(np.hypot(T[:, 2], T[:, 3]), 90), 2))
    if krug == 2: break
    k, r = uklopi(T); ux += B @ k[0]; uy += B @ k[1]
    m = Image.fromarray(np.clip(np.stack([uzmi(a[..., c], yy + uy, xx + ux) for c in range(3)], -1), 0, 255).astype('uint8'))
m.save(IZ + 'maketa-ravna.png')
b = np.asarray(m, float); vod = np.asarray(V, float); van = (vod.min(-1) > 254)      # prazno na vodiču
cist = b.copy(); cist[~sirenje(~van, 5)] = 255; Image.fromarray(cist.astype('uint8')).save(CILJ + 'maketa.webp', quality=82)
# tekstura: bijelo oko kuće zamijeni bojom najbliže ivice kuće, u pojasu od 24 piksela
puno = ~sirenje(van, 3); t = b * puno[..., None]
for _ in range(24):
    zb, br = np.zeros_like(t), np.zeros(puno.shape)
    for d, o in ((1, 0), (-1, 0), (1, 1), (-1, 1)): p = np.roll(puno, d, o); zb += np.roll(t, d, o) * p[..., None]; br += p
    nov = (br > 0) & ~puno; t[nov] = zb[nov] / br[nov][:, None]; puno |= nov
t[~puno] = 236; Image.fromarray(t.astype('uint8')).save(CILJ + 'maketa-tekstura.webp', quality=84)
