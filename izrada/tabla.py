"""Pregled više slika odjednom: python izrada/tabla.py <izlaz.jpg> <kolona> <širina> slika1 slika2 ..."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
izlaz, kol, sir = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
s = [(Path(p).stem, Image.open(p).convert('RGB')) for p in sys.argv[4:]]
s = [(n, i.resize((sir, round(i.height * sir / i.width)))) for n, i in s]
h = max(i.height for _, i in s)
o = Image.new('RGB', (kol * sir, -(-len(s) // kol) * h), 'white')
for k, (n, i) in enumerate(s):
    o.paste(i, ((k % kol) * sir, (k // kol) * h))
    ImageDraw.Draw(o).text(((k % kol) * sir + 6, (k // kol) * h + 4), n, fill='red')
o.save(izlaz, quality=88)
