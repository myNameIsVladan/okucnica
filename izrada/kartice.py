"""Slike za ponudu: python izrada/kartice.py. Iz izvornih fotografija (3:2) pravi punu i manju verziju."""
from pathlib import Path
from PIL import Image

koren = Path(__file__).parent.parent
izvor = koren / 'specs/001-sajt/dizajn/prototip/slike'
cilj = koren / 'public/kartice'
cilj.mkdir(exist_ok=True)
# karticu pune kuće pravi sobe_kuce.py, od njene fotografije u naselju
PUNE = ('dunja', 'orah', 'breza')
# Lipa je ista kuća kao na svojoj stranici, uveče; isječak je u istom odnosu kao ostale
lipa = Image.open(izvor / 'vece.png').convert('RGB')
w = round(lipa.height * 1.5)
x = (lipa.width - w) // 2
slike = {'lipa': lipa.crop((x, 0, x + w, lipa.height))}
slike |= {f.stem: Image.open(f).convert('RGB') for f in sorted((izvor / 'kartice').glob('*.png')) if f.stem not in PUNE}
for ime, s in slike.items():
    for sirina, nastavak in ((1536, ''), (800, '-800')):
        f = cilj / f'{ime}{nastavak}.webp'
        sirina = min(sirina, s.width)
        s.resize((sirina, round(s.height * sirina / s.width)), Image.LANCZOS).save(f, quality=74, method=6)
        print(f.name, f.stat().st_size // 1024, 'KB')
