"""python izrada/uvecaj.py <izlaz> <visina> slika:x0,y0,x1,y1 … : uvećani isječci jedan do drugog, za pregled ivica"""
import sys
from PIL import Image

h = int(sys.argv[2])
dijelovi = []
for a in sys.argv[3:]:
    f, k = a.rsplit(':', 1)
    s = Image.open(f).convert('RGB').crop(tuple(map(int, k.split(','))))
    dijelovi.append(s.resize((round(s.width * h / s.height), h), Image.LANCZOS))
o = Image.new('RGB', (sum(d.width + 6 for d in dijelovi), h), 'white')
x = 0
for d in dijelovi:
    o.paste(d, (x, 0))
    x += d.width + 6
o.save(sys.argv[1])
