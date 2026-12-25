"""Maske za bojenje fotografije: python izrada/maske.py [slika za provjeru.png]

Gornja polovina: R fasada, G drvo, B krov. Donja: R stolarija, G njeno sjenčenje (umireno, da svijetla boja ne bude prugasta).
Okviri prozora su pravi četvorouglovi: početak je iz 3D modela, a svaka ivica se zatim poravna sa fotografijom.
"""
import re
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

KORIJEN = Path(__file__).parent.parent
PROTOTIP = KORIJEN / 'specs/001-sajt/dizajn/prototip'
IZLAZ = KORIJEN / 'public/media/lipa/naselja'
W, H = 1672, 941
MJESTA = ('ravnica', 'more', 'planina', 'vece')
SJENKA = 2.6  # najveće sjenčenje koje staje u kanal; ista vrijednost je u src/kuca/fotografija.ts
# [x0, y0, x1, y1] oko svakog okvira na slici 1672 x 941; garažna vrata imaju svoju strukturu
OKVIRI = {'ugao': (340, 425, 373, 590), 'visoki': (395, 430, 456, 595), 'kuhinja': (572, 440, 767, 548), 'vrata': (820, 428, 842, 595)}
GARAZA = (1098, 445, 1285, 645)

lin = lambda v: np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
slika = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype('uint8'))
niz = lambda s: np.asarray(s, float) / 255
gauss = lambda a, r: niz(slika(a).filter(ImageFilter.GaussianBlur(r)))
siri = lambda a, r: niz(slika(a).filter(ImageFilter.MaxFilter(2 * r + 1)))
suzi = lambda a, r: niz(slika(a).filter(ImageFilter.MinFilter(2 * r + 1)))


def uzmi(a, x, y):
    x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - x0, y - y0
    return (a[y0, x0] * (1 - fx) + a[y0, x0 + 1] * fx) * (1 - fy) + (a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x0 + 1] * fx) * fy


def uglovi(m):
    y, x = np.nonzero(m)
    return np.array([(x[i] + 0.5, y[i] + 0.5) for i in (np.argmin(x + y), np.argmax(x - y), np.argmax(x + y), np.argmin(x - y))], float)


def poravnaj(cetiri, slike, dokle=5.0):
    """Svaku ivicu pomjera i naginje dok razlika svjetline preko nje nije najveća, pa vraća presjeke novih ivica."""
    linije = []
    sredina = cetiri.mean(0)
    for i in range(4):
        a, b = cetiri[i], cetiri[(i + 1) % 4]
        n = np.array([-(b - a)[1], (b - a)[0]]) / np.hypot(*(b - a))
        n = n if n @ ((a + b) / 2 - sredina) > 0 else -n
        t = np.linspace(0.08, 0.92, 60)
        najbolje = (-1, 0.0, 0.0)
        # prvo grubo, pa fino oko najboljeg
        for korak, raspon in ((1.0, dokle), (0.25, 0.75)):
            c0, c1 = najbolje[1:]
            pomaci = np.arange(-raspon, raspon + 0.01, korak)
            for d0 in c0 + pomaci:
                for d1 in c1 + pomaci:
                    if abs(d1 - d0) > 2.5:
                        continue
                    p = a + (b - a) * t[:, None] + n * (d0 + (d1 - d0) * t)[:, None] - 0.5
                    spolja, unutra = p + n * 0.9, p - n * 0.9
                    o = sum(np.clip(uzmi(s, *spolja.T) - uzmi(s, *unutra.T), -0.1, 0.25).mean() for s in slike)
                    o -= 0.0015 * (abs(d0) + abs(d1))
                    if o > najbolje[0]:
                        najbolje = (o, d0, d1)
        linije.append((a + n * najbolje[1], b + n * najbolje[2]))
    novi = []
    for i in range(4):
        (p, p2), (q, q2) = linije[i - 1], linije[i]
        k = np.linalg.solve(np.column_stack([p2 - p, q - q2]), q - p)[0]
        novi.append(p + (p2 - p) * k)
    return np.array(novi)


def crtaj(cetvorouglovi, k=8):
    m = Image.new('L', (W, H), 0)
    for c in cetvorouglovi:
        x0, y0 = np.floor(c.min(0)).astype(int) - 2
        x1, y1 = np.ceil(c.max(0)).astype(int) + 2
        v = Image.new('L', ((x1 - x0) * k, (y1 - y0) * k), 0)
        ImageDraw.Draw(v).polygon([tuple((t - (x0, y0)) * k) for t in c], fill=255)
        m.paste(ImageChops.lighter(m.crop((x0, y0, x1, y1)), v.resize((x1 - x0, y1 - y0), Image.BOX)), (x0, y0))
    return niz(m)


model = niz(Image.open(PROTOTIP / 'renderi/maska_ulica_b.png').convert('RGB').resize((W, H), Image.LANCZOS))
foto = {n: niz(Image.open(IZLAZ / f'{n}.webp').convert('RGB')) for n in MJESTA}
korijen = {n: np.sqrt(foto[n].mean(-1)) for n in MJESTA}
svjetlo = {n: float(y) for n, y in re.findall(r'(\w+): \{ y: ([\d.]+), s:', (KORIJEN / 'src/podaci/kuce/lipa.ts').read_text('utf8'))}


def isjeci(m, k):
    o = np.zeros_like(m)
    o[k[1]:k[3], k[0]:k[2]] = m[k[1]:k[3], k[0]:k[2]]
    return o


def oblasti(cijela, k):
    """Razdvaja stakla jednog okvira (povezane oblasti u isječku k)."""
    m = cijela[k[1]:k[3], k[0]:k[2]]
    trazi, izlaz = m.copy(), []
    while trazi.any():
        y, x = np.argwhere(trazi)[0]
        dio = np.zeros_like(m)
        dio[y, x] = True
        while True:
            novo = np.asarray(Image.fromarray(dio).convert('L').filter(ImageFilter.MaxFilter(3))) > 0
            novo &= m
            if (novo == dio).all():
                break
            dio = novo
        if dio.sum() > 60:
            izlaz.append(np.pad(dio, ((k[1], H - k[3]), (k[0], W - k[2]))))
        trazi &= ~dio
    return izlaz


# kuća je na sve četiri slike ista, pa se spoljne ivice traže na sve četiri, a ivice stakla uveče, kad iza njih gori svjetlo
sve = [korijen[n] for n in MJESTA]
okviri, stakla = {}, []
for ime, k in OKVIRI.items():
    okvir, staklo = isjeci(model[..., 0], k) > 0.5, isjeci(model[..., 2], k) > 0.5
    okviri[ime] = poravnaj(uglovi(okvir | staklo), sve)
    stakla += [poravnaj(uglovi(s), [-korijen['vece'], -0.6 * korijen['ravnica']], 4.0) for s in oblasti(staklo, k)]
    if ime == 'visoki':
        stakla[-1][2:, 1] -= 3.2  # ispred praga je tamna polica, pa poravnanje stane prenisko
vrata = poravnaj(uglovi(isjeci(model[..., 1], GARAZA) > 0.5), sve)
for ime, c in [*okviri.items(), ('garaza', vrata), *((f'staklo {i}', c) for i, c in enumerate(stakla))]:
    print(ime, c.round(1).tolist())

okvir = np.clip(crtaj(okviri.values()) - crtaj(stakla), 0, 1)
garaza = crtaj([vrata])
prsten = siri((crtaj([*okviri.values(), vrata]) > 0).astype(float), 4)

for n in MJESTA:
    I = foto[n]
    stara = niz(Image.open(PROTOTIP / f'slike/maska-{n}.png'))
    # list ili grana ispred okvira ostaju kakvi jesu
    zeleno = gauss(np.clip((I[..., 1] - np.maximum(I[..., 0], I[..., 2]) - 0.015) / 0.03, 0, 1), 0.7)
    s = np.clip(okvir * (1 - zeleno) + garaza, 0, 1)
    # tik uz okvir nema neobojenog ruba zida
    zid = [np.where(prsten > 0.5, np.maximum(stara[..., c], siri(stara[..., c], 4) * (1 - zeleno)), stara[..., c]) for c in range(3)]
    zbir = np.maximum(sum(zid), 1)
    zid = [z / zbir * (1 - s) for z in zid]
    Y = lin(I) @ (0.2126, 0.7152, 0.0722)
    ton = np.clip(Y / svjetlo[n], 0.05, 12) ** 0.38
    jezgro = suzi(okvir, 1) * (1 - zeleno) + 1e-3 * (okvir > 0)
    tezina = gauss(jezgro, 6) + 1e-6
    mirno = gauss(np.clip(ton, 0, SJENKA) / SJENKA * jezgro, 6) / tezina * SJENKA
    detalj = np.clip(ton / np.maximum(mirno, 0.05), 0.75, 1.12) ** 0.6
    ivica = suzi(okvir, 1)
    na_okviru = mirno * (detalj * ivica + (1 - ivica))
    jg = suzi(garaza, 2)
    na_vratima = np.where(jg > 0.5, ton, gauss(ton / SJENKA * jg, 4) / (gauss(jg, 4) + 1e-6) * SJENKA)
    sjencenje = np.where(garaza > 0, na_vratima, np.where(siri(okvir, 1) > 0, na_okviru, 0))
    dolje = np.stack([s, sjencenje / SJENKA, np.zeros_like(s)], -1)
    cilj = IZLAZ / f'maska-{n}.webp'
    slika(np.concatenate([np.stack(zid, -1), dolje])).save(cilj, quality=92, method=6)
    print(cilj.name, cilj.stat().st_size // 1024, 'KB')

if len(sys.argv) > 1:
    # crvena linija je ivica maske preko fotografije, uvećano
    o = Image.new('RGB', (1900, 1640))
    for i, n in enumerate(('ravnica', 'vece')):
        for j, k in enumerate([(335, 420, 465, 600), (565, 435, 775, 555), (810, 420, 850, 605), (1090, 440, 1292, 650)]):
            v = 4 if j != 2 else 4
            c = slika(foto[n]).crop(k).resize(((k[2] - k[0]) * v, (k[3] - k[1]) * v), Image.LANCZOS)
            d = ImageDraw.Draw(c)
            for q in [*okviri.values(), *stakla, vrata]:
                d.polygon([tuple((t - k[:2]) * v) for t in q], outline='red')
            c = c.resize((int(c.width * 0.62), int(c.height * 0.62 * 1.0)))
            o.paste(c, ([0, 330, 860, 970][j], i * 530))
    o.crop((0, 0, 1480, 1060)).save(sys.argv[1])
