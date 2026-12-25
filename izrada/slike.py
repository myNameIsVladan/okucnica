"""Manje verzije slika: python izrada/slike.py <kuca>. Pravi samo ono što fali ili je starije od izvora."""
import re
import sys
from pathlib import Path
from PIL import Image

# folder: širine (1100 = prvi ekran i faze na telefonu, 900 = soba uz osnovu, 400 = sličica u spisku izbora)
SIRINE = {'naselja': [1100, 400], 'faze': [1100], 'sobe': [900], 'stilovi': [900, 400]}
osnova = Path(__file__).parent.parent / 'public' / 'media' / sys.argv[1]
for folder, sirine in SIRINE.items():
    for f in osnova.glob(f'{folder}/*.webp'):
        if f.stem.startswith('maska-') or re.search(r'-(1100|900|400)$', f.stem):
            continue
        for w in sirine:
            cilj = f.with_name(f'{f.stem}-{w}.webp')
            if cilj.exists() and cilj.stat().st_mtime >= f.stat().st_mtime:
                continue
            s = Image.open(f).convert('RGB')
            s.resize((w, round(s.height * w / s.width)), Image.LANCZOS).save(cilj, quality=70, method=6)
            print(cilj.name, cilj.stat().st_size // 1024, 'KB')
