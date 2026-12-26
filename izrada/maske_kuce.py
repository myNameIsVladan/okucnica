"""Maske za bojenje fotografija Dunje, Oraha i Breze: python izrada/maske_kuce.py <kuca> [mjesto ...]

Isti zapis kao za Lipu (izrada/maske.py). Ovdje stubovi stoje ispred prozora, pa se okviri ne crtaju kao četvorouglovi:
maska iz modela se blago savije dok se ivice ne poklope sa fotografijom, pa se svaki prozor još posebno pomjeri.
"""
import subprocess
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

KORIJEN = Path(__file__).parent.parent
PROTOTIP = KORIJEN / 'specs/001-sajt/dizajn/prototip'
kuca = sys.argv[1]
IZLAZ = KORIJEN / f'public/media/{kuca}/naselja'
IZLAZ.mkdir(parents=True, exist_ok=True)
W, H = 1672, 941
SJENKA = 2.6  # kao u src/kuca/fotografija.ts

lin = lambda v: np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
slika = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype('uint8'))
niz = lambda s: np.asarray(s, float) / 255
gauss = lambda a, r: niz(slika(a).filter(ImageFilter.GaussianBlur(r)))
siri = lambda a, r: niz(slika(a).filter(ImageFilter.MaxFilter(2 * r + 1)))
suzi = lambda a, r: niz(slika(a).filter(ImageFilter.MinFilter(2 * r + 1)))
citaj = lambda p: niz(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS))


def uzmi(a, x, y):
    x, y = np.clip(x, 0, W - 1.001), np.clip(y, 0, H - 1.001)
    x0, y0 = x.astype(int), y.astype(int)
    fx, fy = x - x0, y - y0
    if a.ndim == 3:
        fx, fy = fx[..., None], fy[..., None]
    return (a[y0, x0] * (1 - fx) + a[y0, x0 + 1] * fx) * (1 - fy) + (a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x0 + 1] * fx) * fy


def ivice(a):
    gy, gx = np.gradient(gauss(a, 1))
    return np.minimum(np.hypot(gx, gy), 0.1)


def pomak(p, q, r):
    """Pomak dijela q prema p sa najvećom normalizovanom korelacijom, sa dijelom piksela."""
    h, w = p.shape
    P = p[r:h - r, r:w - r]
    P = P - P.mean()
    v, s = P.shape
    # korelacija preko FFT-a, a prosjek i rasipanje svakog prozora preko zbirova
    c = np.fft.irfft2(np.fft.rfft2(q) * np.conj(np.fft.rfft2(P, (h, w))), (h, w))[:2 * r + 1, :2 * r + 1]
    zbir = lambda a: (lambda z: z[v:, s:] - z[:-v, s:] - z[v:, :-s] + z[:-v, :-s])(np.pad(a, ((1, 0), (1, 0))).cumsum(0).cumsum(1))
    rasip = np.maximum(zbir(q * q) - zbir(q) ** 2 / (v * s), 0)
    k = c / (np.sqrt((P * P).sum() * rasip) + 1e-9)
    y, x = np.unravel_index(k.argmax(), k.shape)
    c = k[y, x]
    v = lambda a, b, d: 0 if a - 2 * b + d == 0 else 0.5 * (a - d) / (a - 2 * b + d)
    sx = v(k[y, x - 1], c, k[y, x + 1]) if 0 < x < 2 * r else 0
    sy = v(k[y - 1, x], c, k[y + 1, x]) if 0 < y < 2 * r else 0
    return x - r + sx, y - r + sy, c


yy, xx = np.mgrid[0:H, 0:W].astype(float)
baza = lambda x, y: np.stack([x ** i * y ** j for i in range(4) for j in range(4 - i)], -1)
norm = lambda x, y: (x / W * 2 - 1, y / H * 2 - 1)
A, B = citaj(PROTOTIP / f'renderi/maska_{kuca}_a.png'), citaj(PROTOTIP / f'renderi/maska_{kuca}_b.png')
# ivice dijelova kuće: svaki dio ima svoju sivu, pa se traže i ivice između njih
dijelovi = A @ (0.9, 0.55, 0.12) + B @ (0.05, 0.05, 0.3)
u_kuci = siri(np.clip(A.sum(-1) + B.sum(-1), 0, 1), 6)
ux, uy = np.zeros((H, W)), np.zeros((H, W))


def savij(foto, ux, uy, krugova=2):
    E = ivice(np.sqrt(foto.mean(-1)))
    # grubo, na četiri puta manjoj slici: kuća na fotografiji zna da bude i 40 px dalje nego na modelu
    manje = lambda a: gauss(a * 8, 3)[::4, ::4]
    Em = manje(E)
    for n, r, stepen in ((130, 14, 0), (90, 9, 1), (64, 6, 1)):
        M = manje(ivice(uzmi(dijelovi, xx - ux, yy - uy)))
        ys, xs = np.nonzero(M > 0.05)
        T = []
        for y in range(max(0, ys.min() - 20), min(M.shape[0] - n, ys.max()) + 1, 16):
            for x in range(max(0, xs.min() - 20), min(M.shape[1] - n, xs.max()) + 1, 16):
                dx, dy, c = pomak(M[y:y + n, x:x + n], Em[y:y + n, x:x + n], r)
                if c > 0.25 and max(abs(dx), abs(dy)) < r - 0.5:
                    T.append((*norm((x + n / 2) * 4, (y + n / 2) * 4), dx * 4, dy * 4, c))
        if len(T) < 6:
            continue
        T = np.array(T)
        lin3 = lambda x, y: np.stack([np.ones_like(x), x, y][: 1 + 2 * stepen], -1)
        X, w = lin3(T[:, 0], T[:, 1]), T[:, 4] ** 2
        for _ in range(12):
            k = [np.linalg.lstsq(X * w[:, None], T[:, c] * w, rcond=None)[0] for c in (2, 3)]
            w = T[:, 4] ** 2 / (1 + (np.hypot(X @ k[0] - T[:, 2], X @ k[1] - T[:, 3]) / 4) ** 2)
        P = lin3(*norm(xx, yy))
        ux, uy = ux + P @ k[0], uy + P @ k[1]
        print(f'  grubo {n * 4}: {len(T)} mjesta, pomak {np.median(np.hypot(X @ k[0], X @ k[1])):.1f} px')
    for krug in range(krugova):
        M = ivice(uzmi(dijelovi, xx - ux, yy - uy))
        T = []
        for y in range(0, H - 100, 42):
            for x in range(0, W - 100, 42):
                p = M[y:y + 100, x:x + 100]
                if u_kuci[y:y + 100, x:x + 100].mean() < 0.3 or p.mean() < 0.004:
                    continue
                dx, dy, c = pomak(p, E[y:y + 100, x:x + 100], 8)
                if c > 0.3 and max(abs(dx), abs(dy)) < 7.5:
                    T.append((*norm(x + 50, y + 50), dx, dy, c))
        T = np.array(T)
        X, w = baza(T[:, 0], T[:, 1]), T[:, 4].copy()
        for _ in range(12):
            k = [np.linalg.lstsq(X * w[:, None], T[:, c] * w, rcond=None)[0] for c in (2, 3)]
            r = np.hypot(X @ k[0] - T[:, 2], X @ k[1] - T[:, 3])
            w = T[:, 4] / (1 + (r / 1.0) ** 2)
        P = baza(*norm(xx, yy))
        ux, uy = ux + np.clip(P @ k[0], -9, 9), uy + np.clip(P @ k[1], -9, 9)
        print(f'  krug {krug + 1}: {len(T)} mjesta, odstupanje {np.median(np.hypot(T[:, 2], T[:, 3])):.2f} px, poslije {np.median(r):.2f} px')
    # na kraju mjesno: krajnji stub ili ivica trijema mogu da odstupe drugačije od ostatka kuće
    for n, korak, siroko in ((100, 36, 90),):
        M = ivice(uzmi(dijelovi, xx - ux, yy - uy))
        zx, zy, zt = np.zeros((H, W)), np.zeros((H, W)), np.full((H, W), 0.12)
        broj = 0
        for y in range(0, H - n, korak):
            for x in range(0, W - n, korak):
                p = M[y:y + n, x:x + n]
                if p.mean() < 0.006:
                    continue
                dx, dy, c = pomak(p, E[y:y + n, x:x + n], 8)
                # samo jedna ivica u isječku ne kaže ništa o pomaku duž nje
                gy, gx = np.gradient(p)
                xx2, yy2 = (gx * gx).sum(), (gy * gy).sum()
                if c < 0.42 or max(abs(dx), abs(dy)) > 7:
                    continue
                broj += 1
                r = 2 * siroko
                sy, sx = y + n // 2, x + n // 2
                dio = np.s_[max(0, sy - r):sy + r, max(0, sx - r):sx + r]
                t = c ** 2 * np.exp(-((xx[dio] - sx) ** 2 + (yy[dio] - sy) ** 2) / (2 * (siroko / 1.6) ** 2))
                zx[dio] += t * dx * min(1, 3 * xx2 / (xx2 + yy2))
                zy[dio] += t * dy * min(1, 3 * yy2 / (xx2 + yy2))
                zt[dio] += t
        ux, uy = ux + zx / zt, uy + zy / zt
        print(f'  mjesno {n}: {broj} isječaka, najviše {np.hypot(zx / zt, zy / zt).max():.1f} px')
    return ux, uy


def oblasti(m):
    """Povezane oblasti na četiri puta manjoj slici."""
    m = m[::4, ::4]
    broj = np.where(m, np.arange(1, m.size + 1).reshape(m.shape), 0)
    while True:
        n = broj.copy()
        for o, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
            r = np.roll(n, s, o)
            n = np.maximum(n, r)
        # brže širenje po redovima i kolonama
        n = np.where(m, n, 0)
        if (n == broj).all():
            return broj
        broj = n


for n in sys.argv[2:] or ('ravnica', 'more', 'planina', 'vece'):
    izvor = PROTOTIP / f'slike/{kuca}/{n}.png'
    if not izvor.exists():
        print('fali', izvor.name)
        continue
    Image.open(izvor).convert('RGB').resize((W, H), Image.LANCZOS).save(IZLAZ / f'{n}.webp', quality=86, method=6)
    I = citaj(IZLAZ / f'{n}.webp')
    print(n)
    ux, uy = savij(I, np.zeros((H, W)), np.zeros((H, W)), 3)
    a, b = uzmi(A, xx - ux, yy - uy), uzmi(B, xx - ux, yy - uy)
    # svaki prozor zasebno: tamni okvir mora da padne na tamni okvir
    broj = oblasti(siri(np.clip(b.sum(-1), 0, 1), 1) > 0.5)
    tamno = -np.sqrt(I.mean(-1))
    if n == 'vece':
        tamno = -np.sqrt(I[..., 0])
    b2 = np.zeros_like(b)
    for k in np.unique(broj[broj > 0]):
        ys, xs = np.nonzero(broj == k)
        if len(ys) < 8:
            continue
        y0, y1, x0, x1 = max(0, ys.min() * 4 - 12), min(H, ys.max() * 4 + 16), max(0, xs.min() * 4 - 12), min(W, xs.max() * 4 + 16)
        moja = np.asarray(Image.fromarray(broj == k).resize((W, H), Image.NEAREST))
        moja = siri(moja.astype(float), 5)[..., None]
        dio = (b * moja)[y0:y1, x0:x1]
        t = tamno[y0:y1, x0:x1]
        gy, gx = np.mgrid[0:y1 - y0, 0:x1 - x0].astype(float)
        u, v = np.clip((gx - 14) / max(1, x1 - x0 - 28), 0, 1), np.clip((gy - 14) / max(1, y1 - y0 - 28), 0, 1)

        def pomjeri(q, ivica):
            l, d, g, o = ivica
            X, Y = gx - (l + (d - l) * u), gy - (g + (o - g) * v)
            hh, ww = q.shape[:2]
            X, Y = np.clip(X, 0, ww - 1.001), np.clip(Y, 0, hh - 1.001)
            i, j = X.astype(int), Y.astype(int)
            fx, fy = (X - i)[..., None], (Y - j)[..., None]
            return (q[j, i] * (1 - fx) + q[j, i + 1] * fx) * (1 - fy) + (q[j + 1, i] * (1 - fx) + q[j + 1, i + 1] * fx) * fy

        def slaganje(ivica):
            m = pomjeri(dio, ivica)
            f = m[..., 0] + m[..., 1]
            # okvir je taman, a zid odmah oko njega svijetao
            return np.corrcoef(f[okolo], t[okolo])[0, 1] - 0.004 * np.abs(ivica).sum()

        okolo = siri(np.clip(dio.sum(-1), 0, 1), 6) > 0.3
        # četiri ivice prozora (lijevo, desno, gore, dolje) pomjeraju se svaka za sebe, pa ostaju prave
        naj = [0.0, 0.0, 0.0, 0.0]
        c = prije = slaganje(naj)
        for korak in (1.0, 1.0, 0.5):
            for par in ((0, 1), (2, 3), (0,), (1,), (2,), (3,)):
                polazak = naj
                for d in np.arange(-5, 5.1, 1) * korak:
                    proba = [x + d if i in par else x for i, x in enumerate(polazak)]
                    if max(map(abs, proba)) <= 7 and (e := slaganje(proba)) > c:
                        c, naj = e, proba
        b2[y0:y1, x0:x1] = np.maximum(b2[y0:y1, x0:x1], pomjeri(dio, naj))
        print(f'  prozor ({x0},{y0})-({x1},{y1}) {np.round(naj, 1)} slaganje {prije:.2f} -> {c:.2f}')
    b = b2
    ime = f'{kuca}-{n}'
    for x, m in (('a', a), ('b', b)):
        slika(m).save(PROTOTIP / f'renderi/maska_{ime}_{x}.png')
    pomocna = PROTOTIP / f'renderi/dotjerano_{ime}.png'
    subprocess.run([sys.executable, PROTOTIP / 'blender/dotjeraj_maske.py', izvor, ime, pomocna], check=True, stdout=subprocess.DEVNULL)
    stara = niz(Image.open(pomocna).resize((W, H), Image.LANCZOS))
    # crijep je taman, a nebo iznad sljemena svijetlo
    if n != 'vece':
        stara[..., 2] *= 1 - gauss(np.clip((lin(I) @ (0.2126, 0.7152, 0.0722) - 0.2) / 0.1, 0, 1), 0.6)
    # stubovi i grede: na rubu maske o drvetu odlučuje boja, naučena sa sigurnog dijela
    odnos = np.stack([I[..., 0] - I[..., 1], I[..., 1] - I[..., 2]], -1) / (I.mean(-1, keepdims=True) + 0.02)
    odnos = np.stack([gauss(np.clip(odnos[..., c] / 2 + 0.5, 0, 1), 0.8) for c in (0, 1)], -1)
    sigurno = suzi(a[..., 1], 5) > 0.95
    if sigurno.sum() > 400:
        sredina, S = np.median(odnos[sigurno], 0), np.cov(odnos[sigurno].T) + np.eye(2) * 2e-4
        razlika = odnos - sredina
        daleko = np.sqrt(np.einsum('...i,ij,...j', razlika, np.linalg.inv(S), razlika))
        drvo = np.clip(3.2 + 3.5 * siri(suzi(a[..., 1], 7), 6) - daleko, 0, 1)
        drvo = gauss(np.asarray(slika(drvo).filter(ImageFilter.MedianFilter(5)), float) / 255, 0.6)
        ne_dira = np.maximum(suzi(a[..., 1], 9), np.clip(stara[..., 2] * 2, 0, 1))
        rub = siri(a[..., 1], 14) * (1 - siri(suzi(a[..., 0], 4), 2)) * (1 - np.clip(b.sum(-1) * 2, 0, 1))
        stara[..., 1] = np.where(ne_dira > 0.5, stara[..., 1], drvo * rub * (1 - np.clip(stara[..., 2], 0, 1)))
        stara[..., 0] *= 1 - stara[..., 1]
    zeleno = gauss(np.clip((I[..., 1] - np.maximum(I[..., 0], I[..., 2]) - 0.015) / 0.03, 0, 1), 0.7)
    okvir, garaza = b[..., 0], b[..., 1]
    Y = lin(I) @ (0.2126, 0.7152, 0.0722)
    # stub, drška ili svijetla zavjesa ispred okvira nijesu okvir
    fasada = float(np.median(Y[stara[..., 0] > 0.95]))
    svijetlo = gauss(np.clip((Y / fasada - 0.2) / 0.14, 0, 1), 0.6)
    osnova = {'vece': 0.0075}.get(n, 0.02)  # isto kao svjetlo.y u src/podaci/kuce
    okvir = okvir * (1 - zeleno) * (1 - svijetlo)
    s = np.clip(okvir + garaza, 0, 1)
    prsten = siri((np.clip(b[..., 0] + b[..., 1], 0, 1) > 0.05).astype(float), 3)
    zid = [np.where(prsten > 0.5, np.maximum(stara[..., c], siri(stara[..., c], 2) * (1 - zeleno) * (1 - np.clip(b[..., 2] * 3, 0, 1))), stara[..., c]) for c in range(3)]
    zbir = np.maximum(sum(zid), 1)
    zid = [z / zbir * (1 - s) for z in zid]
    ton = np.clip(Y / osnova, 0.05, 12) ** 0.38
    jezgro = suzi(okvir, 1) + 1e-3 * (okvir > 0)
    tezina = gauss(jezgro, 6) + 1e-6
    mirno = gauss(np.clip(ton, 0, SJENKA) / SJENKA * jezgro, 6) / tezina * SJENKA
    detalj = np.clip(ton / np.maximum(mirno, 0.05), 0.75, 1.12) ** 0.6
    ivica = suzi(okvir, 1)
    na_okviru = mirno * (detalj * ivica + (1 - ivica))
    jg = suzi(garaza, 2)
    na_vratima = np.where(jg > 0.5, ton, gauss(ton / SJENKA * jg, 4) / (gauss(jg, 4) + 1e-6) * SJENKA)
    sjencenje = np.where(garaza > 0.02, na_vratima, np.where(siri(okvir, 1) > 0, na_okviru, 0))
    dolje = np.stack([s, sjencenje / SJENKA, np.zeros_like(s)], -1)
    cilj = IZLAZ / f'maska-{n}.webp'
    slika(np.concatenate([np.stack(zid, -1), dolje])).save(cilj, quality=92, method=6)
    print(f'  {n}: okviri {np.median(Y[suzi(okvir, 1) > 0.9]):.4f}, fasada {fasada:.3f}  {cilj.stat().st_size // 1024} KB')
    # provjera: maske u boji preko fotografije
    boja = np.stack([zid[0] + s, zid[1] + s * 0.9, zid[2]], -1)
    pokri = np.clip(sum(zid) + s, 0, 1)[..., None] * 0.55
    slika(I * (1 - pokri) + boja * pokri).save(PROTOTIP / f'renderi/provjera_{ime}.png')
