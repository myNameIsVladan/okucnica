"""Manje verzije slika za telefon: python izrada/slike.py <kuca>. Pravi samo ono što fali ili je starije od izvora."""
import sys
from pathlib import Path
from PIL import Image

SIRINA = 1100
SLICICA = 400  # za enterijer i naselje u spisku izbora
osnova = Path(__file__).parent.parent / 'public' / 'media' / sys.argv[1]
for f in [*osnova.glob('naselja/*.webp'), *osnova.glob('faze/*.webp')]:
    if f.stem.startswith('maska-') or f.stem.endswith((f'-{SIRINA}', f'-{SLICICA}')):
        continue
    cilj = f.with_name(f'{f.stem}-{SIRINA}.webp')
    if cilj.exists() and cilj.stat().st_mtime >= f.stat().st_mtime:
        continue
    s = Image.open(f).convert('RGB')
    s.resize((SIRINA, round(s.height * SIRINA / s.width)), Image.LANCZOS).save(cilj, quality=70, method=6)
    print(cilj.name, cilj.stat().st_size // 1024, 'KB')
for f in [*osnova.glob('naselja/*.webp'), *osnova.glob('stilovi/*.webp')]:
    if f.stem.startswith('maska-') or f.stem.endswith((f'-{SIRINA}', f'-{SLICICA}')):
        continue
    cilj = f.with_name(f'{f.stem}-{SLICICA}.webp')
    if cilj.exists() and cilj.stat().st_mtime >= f.stat().st_mtime:
        continue
    s = Image.open(f).convert('RGB')
    s.resize((SLICICA, round(s.height * SLICICA / s.width)), Image.LANCZOS).save(cilj, quality=72, method=6)
    print(cilj.name, cilj.stat().st_size // 1024, 'KB')
