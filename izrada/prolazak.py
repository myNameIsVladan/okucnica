"""Slike enterijera: python izrada/prolazak.py [kuca]. Iz izvornih PNG-ova pravi kadrove prolaska i slike soba."""
import sys
from pathlib import Path
from PIL import Image

kuca = sys.argv[1] if len(sys.argv) > 1 else 'lipa'
koren = Path(__file__).parent.parent
izvor = koren / 'specs/001-sajt/dizajn/prototip/slike/put'
cilj = koren / 'public/media' / kuca
STILOVI = ('hrast', 'orah', 'gradski')
PUT = ('ulaz', 'kuhinja', 'trpeza', 'dnevna', 'terasa')
SOBE = {'hodnik': 'ulaz', 'soba1': 'soba1', 'soba2': 'soba2', 'soba3': 'soba3', 'kupatilo': 'kupatilo'}
# isječak 3:2 iz kadra prolaska: 0 lijevo, 1 desno
ISJECCI = {'kuhinja': 1, 'terasa': 0.5}


def snimi(slika, f, sirina, kvalitet=74):
    f.parent.mkdir(parents=True, exist_ok=True)
    w = min(sirina, slika.width)
    slika.resize((w, round(slika.height * w / slika.width)), Image.LANCZOS).save(f, quality=kvalitet, method=6)
    print(f.relative_to(cilj), f.stat().st_size // 1024, 'KB')


def slika(ime):
    f = izvor / f'{ime}.png'
    if not f.exists():
        print('fali', f.name)
        return None
    return Image.open(f).convert('RGB')


for stil in STILOVI:
    for mjesto in PUT:
        if s := slika(f'{stil}-{mjesto}'):
            snimi(s, cilj / f'prolazak/{mjesto}-{stil}.webp', 1672)
            snimi(s, cilj / f'prolazak/{mjesto}-{stil}-1100.webp', 1100, 70)
            if mjesto in ISJECCI:
                w = round(s.height * 1.5)
                x = round((s.width - w) * ISJECCI[mjesto])
                snimi(s.crop((x, 0, x + w, s.height)), cilj / f'sobe/{mjesto}-{stil}-900.webp', 900, 70)
    for ime, soba in SOBE.items():
        if s := slika(f'{stil}-{ime}'):
            snimi(s, cilj / f'sobe/{soba}-{stil}-900.webp', 900, 70)
