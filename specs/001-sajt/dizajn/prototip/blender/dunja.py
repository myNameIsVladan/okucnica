# Kuća „Dunja“: prizemna, 68 m² bruto sa trijemom cijelom dužinom; dvovodni krov nejednakih strana.
from opsta import *
VIS = POD + 2.75
NG = math.tan(math.radians(22)); YS = 4.0; ZS = VIS + 0.12 + 3.45 * NG          # sljeme
PLAF = VIS - 0.30                                                              # plafon trijema
STAZE = [(3.6, 6.2, -1.0, -0.45), (4.1, 5.7, -7.0, -1.0)]
SREDINA = (4.9, 3.5)
kota = lambda y: ZS - abs(y - YS) * NG
KAD = {'ulica': ((-4.6, -13.6, 3.7), (4.95, 3.0, 1.75), 34)}


def okolina(): okolina_opsta(STAZE, 0, 9.8, 19.0)


def kuca(M, namjesten=False):
    k = Kuca('dunja', M); B = POD - 0.02
    k.zidovi(lambda sp, z: VIS)
    # zabati iznad zidova i drveni trouglovi iznad trijema
    for x0, x1, xl, sm in ((0, 0.25, 0, -1), (9.55, 9.8, 9.8, 1)):
        k.poligon(k.f, 'y', [(1.5, VIS - 0.001), (7, VIS - 0.001), (7, kota(7) - 0.09), (YS, ZS - 0.09), (1.5, kota(1.5) - 0.09)], x0, x1)
        k.poligon(k.w2, 'y', [(0.02, PLAF), (1.5, PLAF), (1.5, kota(1.5) - 0.09), (0.02, kota(0.02) - 0.09)], *((xl, xl + 0.06) if sm < 0 else (xl - 0.06, xl)))
    k.obloga('x', 2.75, 9.78, 1.5, -1, B, PLAF)
    # trijem: daske, stubovi, greda i drveni plafon
    k.b.kvadar(0, 9.8, 0.0, 1.5, 0.0, POD - 0.06)
    y = -0.04
    while y < 1.49: k.w2.kvadar(-0.02, 9.82, y, min(y + 0.138, 1.5), POD - 0.05, POD - 0.015, (1, 0, 0)); y += 0.145
    for x in (0.02, 3.18, 6.42, 9.60): k.w2.kvadar(x, x + 0.18, 0.02, 0.20, POD - 0.015, PLAF - 0.2, (0, 0, 1))
    k.w2.kvadar(0, 9.8, 0.03, 0.19, PLAF - 0.2, PLAF + 0.02, (1, 0, 0))
    y = 0.0
    while y < 1.5: k.w2.kvadar(0.0, 9.8, y, min(y + 0.115, 1.5), PLAF, PLAF + 0.02, (1, 0, 0)); y += 0.12
    k.b.kvadar(3.5, 6.3, -0.42, -0.04, -0.05, POD - 0.17)
    for a in (('x', 0, 9.8, 0.0, -1), ('x', 0, 9.8, 7.0, 1), ('y', 0, 7, 0, -1), ('y', 0, 7, 9.8, 1)): k.sokla(*a)
    # krov sa prepustom
    x0, x1, yp, yz = -0.45, 10.25, -0.40, 7.45; ep, ez = kota(yp), kota(yz)
    k.krov(((x0, yp, ep), (x1, yp, ep), (x1, YS, ZS), (x0, YS, ZS)), ((x1, yz, ez), (x0, yz, ez), (x0, YS, ZS), (x1, YS, ZS))); k.sljeme(((x0, YS, ZS), (x1, YS, ZS)), dz=0.004)
    for x in (x0, x1 - 0.035):                                    # čeone daske uz kosinu
        k.w2.greda((x + 0.018, yp, ep - 0.10), (x + 0.018, YS, ZS - 0.10), 0.036, 0.20); k.w2.greda((x + 0.018, YS, ZS - 0.10), (x + 0.018, yz, ez - 0.10), 0.036, 0.20)
    for a, b in ((x0 + 0.03, 0.0), (9.8, x1 - 0.03)):              # donja strana prepusta uz zabat
        k.st._komad([(a, yp + 0.03, ep - 0.13), (b, yp + 0.03, ep - 0.13), (b, YS, ZS - 0.13), (a, YS, ZS - 0.13), (a, yp + 0.03, ep - 0.10), (b, yp + 0.03, ep - 0.10), (b, YS, ZS - 0.10), (a, YS, ZS - 0.10)], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], (1, 0, 0), 0.5)
        k.st._komad([(a, yz - 0.03, ez - 0.13), (b, yz - 0.03, ez - 0.13), (b, YS, ZS - 0.13), (a, YS, ZS - 0.13), (a, yz - 0.03, ez - 0.10), (b, yz - 0.03, ez - 0.10), (b, YS, ZS - 0.10), (a, YS, ZS - 0.10)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], (1, 0, 0), 0.5)
    k.st.kvadar(x0 + 0.03, x1 - 0.03, 7.0, yz - 0.02, VIS - 0.12, VIS - 0.09, (1, 0, 0), 0.5); k.st.kvadar(x0 + 0.02, x1 - 0.02, yz - 0.03, yz, ez - 0.24, ez - 0.04, (1, 0, 0), 0.5)
    k.w2.kvadar(x0 + 0.02, x1 - 0.02, yp, yp + 0.03, ep - 0.24, ep - 0.03, (1, 0, 0)); k.w2.kvadar(x0 + 0.03, x1 - 0.03, yp + 0.03, 0.04, ep - 0.235, ep - 0.215, (1, 0, 0))
    k.oluk('x', x0 - 0.05, x1 + 0.05, yp, -1, ep); k.oluk('x', x0 - 0.05, x1 + 0.05, yz, 1, ez); k.cijev(0.11, -0.045, ep - 0.1, 0.05); k.cijev(9.69, -0.045, ep - 0.1, 0.05); k.cijev(0.2, 7.05, VIS)
    for x in (2.95, 6.82): k.lampa(x, 1.5 - 0.022)
    # unutra
    k.pod(0.25, 9.55, 1.75, 6.75); k.plafon(0.02, 9.78, 1.52, 6.98, VIS - 0.1)
    k.n.kvadar(5.65, 6.55, 1.95, 3.8, POD + 0.12, POD + 0.44); k.n.kvadar(6.3, 6.55, 1.95, 3.8, POD + 0.44, POD + 0.8); k.m.kvadar(4.15, 5.75, 5.3, 6.1, POD + 0.71, POD + 0.75); k.m.kvadar(4.5, 5.4, 5.55, 5.85, POD, POD + 0.71)
    k.m.kvadar(3.2, 3.55, 1.95, 3.45, POD + 0.15, POD + 0.5); k.n.kvadar(7.3, 9.4, 2.2, 3.9, POD + 0.1, POD + 0.5); k.n.kvadar(0.4, 2.2, 1.95, 3.1, POD + 0.1, POD + 0.5); k.n.kvadar(6.8, 9.5, 6.15, 6.74, POD + 0.1, POD + 0.92)
    return k.gotovo()
