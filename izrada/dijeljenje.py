"""Slike koje se vide kad se link pošalje porukom: python izrada/dijeljenje.py. 1200×630, kuća uveče u naselju."""
from pathlib import Path
from PIL import Image

koren = Path(__file__).parent.parent
cilj = koren / 'public/dijeljenje'
cilj.mkdir(exist_ok=True)
for f in sorted(koren.glob('public/media/*/naselja/vece.webp')):
    s = Image.open(f).convert('RGB')
    h = round(s.width * 630 / 1200)
    y = round((s.height - h) * 0.45)
    izlaz = cilj / f'{f.parts[-3]}.jpg'
    s.crop((0, y, s.width, y + h)).resize((1200, 630), Image.LANCZOS).save(izlaz, quality=82, optimize=True, progressive=True)
    print(izlaz.name, izlaz.stat().st_size // 1024, 'KB')
