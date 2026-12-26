"""Slike enterijera: python izrada/prolazak.py [kuca]. Iz izvornih PNG-ova pravi kadrove prolaska i slike soba."""
import base64
import io
import json
import sys
from pathlib import Path
from PIL import Image

if len(sys.argv) > 1 and sys.argv[1] != 'lipa':
    sys.exit('Ostale kuće pravi izrada/sobe_kuce.py')
kuca = sys.argv[1] if len(sys.argv) > 1 else 'lipa'
koren = Path(__file__).parent.parent
izvor = koren / 'specs/001-sajt/dizajn/prototip/slike/put'
cilj = koren / 'public/media' / kuca
STILOVI = ('hrast', 'orah', 'gradski')
# prostorije na filmu su u put/, a ostale u obilazak/
FILM = ('ulaz', 'kuhinja', 'trpeza', 'dnevna', 'terasa')
OSTALE = ('hodnik', 'soba1', 'soba2', 'soba3', 'kupatilo', 'toalet', 'garaza')
# male prostorije na telefonu imaju svoju uspravnu sliku, da se vidi sve
USPRAVNE = ('kupatilo', 'toalet', 'garaza')
# isječak 3:2 iz kadra prolaska: 0 lijevo, 1 desno
ISJECCI = {'kuhinja': 1, 'terasa': 0.5, 'hodnik': 0.45, 'soba1': 0.55, 'soba2': 0.7, 'soba3': 0.5, 'kupatilo': 0.75, 'toalet': 0.7, 'garaza': 0.5}


naznake = {}


def naznaka(slika, ime):
    b = io.BytesIO()
    slika.resize((28, 16), Image.LANCZOS).save(b, 'WEBP', quality=40, method=6)
    naznake[ime] = base64.b64encode(b.getvalue()).decode()


def snimi(slika, f, sirina, kvalitet=74):
    f.parent.mkdir(parents=True, exist_ok=True)
    w = min(sirina, slika.width)
    slika.resize((w, round(slika.height * w / slika.width)), Image.LANCZOS).save(f, quality=kvalitet, method=6)
    print(f.relative_to(cilj), f.stat().st_size // 1024, 'KB')


def slika(f):
    if not f.exists():
        print('fali', f.name)
        return None
    return Image.open(f).convert('RGB')


for stil in STILOVI:
    for mjesto in FILM + OSTALE:
        if mjesto == 'garaza' and stil != 'hrast':
            continue  # garaža je ista u svakom stilu
        folder = izvor if mjesto in FILM else izvor.parent / 'obilazak'
        if not (s := slika(folder / ('garaza.png' if mjesto == 'garaza' else f'{stil}-{mjesto}.png'))):
            continue
        naznaka(s, f'{mjesto}-{stil}')
        snimi(s, cilj / f'prolazak/{mjesto}-{stil}.webp', 1672)
        snimi(s, cilj / f'prolazak/{mjesto}-{stil}-1100.webp', 1100, 70)
        snimi(s, cilj / f'prolazak/{mjesto}-{stil}-640.webp', 640, 70)
        if mjesto in USPRAVNE and (u := slika(folder / ('uspravno-garaza.png' if mjesto == 'garaza' else f'uspravno-{stil}-{mjesto}.png'))):
            snimi(u, cilj / f'prolazak/{mjesto}-{stil}-uspravno.webp', 1000, 72)
        if mjesto in ISJECCI:
            w = round(s.height * 1.5)
            x = round((s.width - w) * ISJECCI[mjesto])
            snimi(s.crop((x, 0, x + w, s.height)), cilj / f'sobe/{mjesto}-{stil}-900.webp', 900, 70)
    vrata = izvor / f'{stil}-hodnik.png'  # ulazna vrata iznutra, za galeriju i osnovu
    if s := slika(vrata if vrata.exists() else izvor.parent / 'soba-ulaz.png'):
        naznaka(s, f'vrata-{stil}')
        snimi(s, cilj / f'prolazak/vrata-{stil}.webp', 1672)
        snimi(s, cilj / f'prolazak/vrata-{stil}-1100.webp', 1100, 70)
        snimi(s, cilj / f'prolazak/vrata-{stil}-640.webp', 640, 70)
        snimi(s, cilj / f'sobe/ulaz-{stil}-900.webp', 900, 70)

f = koren / 'src/podaci/naznake.json'
sve = json.loads(f.read_text(encoding='utf8')) if f.exists() else {}
sve[kuca] = naznake
f.write_text(json.dumps(sve, indent=2) + '\n', encoding='utf8', newline='\n')
print(f.name, f.stat().st_size // 1024, 'KB')
