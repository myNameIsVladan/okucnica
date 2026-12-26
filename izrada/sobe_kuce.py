"""Slike za Dunju, Orah i Brezu: python izrada/sobe_kuce.py <kuca>. Jedan stil, sve prostorije su u slike/<kuca>/sobe/.

Pravi prolazak/, sobe/, stilovi/, fazu pod krovom, karticu za ponudu i naznake (isti nazivi kao kod Lipe).
"""
import base64
import io
import json
import sys
from pathlib import Path
from PIL import Image

kuca = sys.argv[1]
koren = Path(__file__).parent.parent
izvor = koren / 'specs/001-sajt/dizajn/prototip/slike' / kuca
cilj = koren / 'public/media' / kuca
kadrovi = json.loads((koren / 'izrada/obilazak/kadrovi.json').read_text('utf8'))
stil, mjesta = kadrovi['put'][kuca]['stil'], kadrovi['put'][kuca]['mjesta']
# isječak 3:2 za sliku uz osnovu: 0 lijevo, 1 desno
ISJECCI = {'dunja': {'soba1': 0.8, 'soba2': 0.3, 'kupatilo': 0.6}, 'orah': {'soba1': 0.4}, 'breza': {'soba2': 0.7}}.get(kuca, {})
naznake = {}


def snimi(s, f, w, kvalitet=74):
    f.parent.mkdir(parents=True, exist_ok=True)
    w = min(w, s.width)
    s.resize((w, round(s.height * w / s.width)), Image.LANCZOS).save(f, quality=kvalitet, method=6)


def isjecak(s, gdje=0.5):
    w = round(s.height * 1.5)
    x = round((s.width - w) * gdje)
    return s.crop((x, 0, x + w, s.height))


def otvori(f):
    if f.exists():
        return Image.open(f).convert('RGB')
    print('FALI', f.name)


for m in mjesta:
    if not (s := otvori(izvor / f'sobe/{stil}-{m}.png')):
        continue
    b = io.BytesIO()
    s.resize((28, 16), Image.LANCZOS).save(b, 'WEBP', quality=40, method=6)
    naznake[f'{m}-{stil}'] = base64.b64encode(b.getvalue()).decode()
    for nastavak, w, q in (('', 1672, 74), ('-1100', 1100, 70), ('-640', 640, 70)):
        snimi(s, cilj / f'prolazak/{m}-{stil}{nastavak}.webp', w, q)
    if m in kadrovi['uspravno'][kuca] and (u := otvori(izvor / f'sobe/uspravno-{stil}-{m}.png')):
        snimi(u, cilj / f'prolazak/{m}-{stil}-uspravno.webp', 1000, 72)
    if m == 'dnevna':
        for nastavak, w in (('', 1672), ('-900', 900), ('-400', 400)):
            snimi(s, cilj / f'stilovi/{stil}{nastavak}.webp', w, 72)
    elif m != 'trpeza':
        snimi(isjecak(s, ISJECCI.get(m, 0.5)), cilj / f'sobe/{m}-{stil}-900.webp', 900, 70)

if s := otvori(izvor / 'krov.png'):
    snimi(s, cilj / 'faze/faza-6-krov.webp', 1672)
    snimi(s, cilj / 'faze/faza-6-krov-1100.webp', 1100, 70)
if s := otvori(izvor / 'ravnica.png'):
    snimi(isjecak(s), koren / f'public/kartice/{kuca}.webp', 1536)
    snimi(isjecak(s), koren / f'public/kartice/{kuca}-800.webp', 800)

f = koren / 'src/podaci/naznake.json'
sve = json.loads(f.read_text('utf8'))
sve[kuca] = naznake
f.write_text(json.dumps(sve, indent=2) + '\n', 'utf8', newline='\n')
print(kuca, len(naznake), 'prostorija od', len(mjesta))
