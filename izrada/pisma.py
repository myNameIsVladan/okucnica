"""Pisma samo sa znakovima i debljinama koje sajt koristi: python izrada/pisma.py. Izvor su puna pisma iz prototipa (licenca OFL)."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

KORIJEN = Path(__file__).parent.parent
IZVOR = KORIJEN / 'specs/001-sajt/dizajn/prototip/zajednicko/fontovi'
IZLAZ = KORIJEN / 'public/pisma'
OSNOVNA = [*range(0x20, 0x7F), *map(ord, '\xa0·×²³°«»éüöäß–—‘’‚“”„•…€−')]
NASA = [*map(ord, 'čćđšžČĆĐŠŽ')]
for ime, debljine in (('ysabeau', (300, 600)), ('hanken-grotesk', (400, 700))):
    for dio, znakovi in (('latin', OSNOVNA), ('latin-ext', NASA)):
        f = TTFont(IZVOR / f'{ime}-{dio}-wght-normal.woff2')
        o = subset.Options(flavor='woff2', layout_features=[*subset.Options().layout_features, 'tnum', 'lnum'])
        s = subset.Subsetter(o)
        s.populate(unicodes=znakovi)
        s.subset(f)
        f = instancer.instantiateVariableFont(f, {'wght': debljine})
        f.flavor = 'woff2'
        cilj = IZLAZ / f'{ime}-{dio}-wght-normal.woff2'
        f.save(cilj)
        print(cilj.name, round(cilj.stat().st_size / 1024, 1), 'KB')
