# Kuća „Orah“: dva krila pod strmim dvovodnim krovom i stakleni ulaz između njih, 115 m² bruto.
from opsta import *
VIS = POD + 2.75; NG = math.tan(math.radians(38)); VISU = VIS - 0.22
STAZE = [(5.7, 8.1, 0.95, 1.7)] + [(6.25, 7.55, -0.05 - i * 0.95, 0.65 - i * 0.95) for i in range(8)]
SREDINA = (6.65, 5.2)
KAD = {'ulica': ((-3.6, -16.4, 4.0), (6.6, 3.4, 2.35), 34)}


def okolina(): okolina_opsta(STAZE, 0, 13.3, 23.0)


def kuca(M, namjesten=False):
    k = Kuca('orah', M); B = POD - 0.02
    krila = ((0.0, 5.4, 0.0, 9.0), (8.4, 13.3, 0.0, 10.4))
    k.zidovi(lambda sp, z: VISU if z[1] == 5.4 else VIS, )
    for i, (a, b, c, d) in enumerate(krila):
        xm = (a + b) / 2; p = 0.26; e = VIS + 0.10; H = ((b - a) / 2 + p) * NG; zs = e + H; q = 0.30; vrh = lambda x: zs - abs(x - xm) * NG - 0.09
        for y0, y1 in ((c, c + 0.25), (d - 0.25, d)):
            pocetak = VIS - 0.001; k.poligon(k.f, 'x', [(a, pocetak), (b, pocetak), (b, vrh(b)), (xm, zs - 0.09), (a, vrh(a))], y0, y1)
        k.krov(((a - p, d + q, e), (a - p, c - q, e), (xm, c - q, zs), (xm, d + q, zs)), ((b + p, c - q, e), (b + p, d + q, e), (xm, d + q, zs), (xm, c - q, zs))); k.sljeme(((xm, c - q, zs), (xm, d + q, zs)), dz=-0.034)
        for y in (c - q + 0.018, d + q - 0.018):
            for x in (a - p, b + p): k.l.greda((x, y, e - 0.10), (xm, y, zs - 0.10), 0.036, 0.22)
        for x, x2, s in ((a - p, a, 1), (b + p, b, -1)):              # kosa i ravna donja strana prepusta
            k.st.kvadar(min(x + s * 0.02, x2), max(x + s * 0.02, x2), c - q + 0.03, d + q - 0.03, VIS - 0.02, VIS + 0.01, (0, 1, 0), 0.5)
            for y0, y1 in ((c - q + 0.036, c), (d, d + q - 0.036)): k.st._komad([(x, y0, e - 0.13), (x, y1, e - 0.13), (xm, y1, zs - 0.13), (xm, y0, zs - 0.13), (x, y0, e - 0.10), (x, y1, e - 0.10), (xm, y1, zs - 0.10), (xm, y0, zs - 0.10)], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], (0, 1, 0), 0.5)
        k.oluk('y', c - q, d + q, a - p, -1, e); k.oluk('y', c - q, d + q, b + p, 1, e); k.cijev(a - 0.05, c + 0.15, VIS); k.cijev(b + 0.05, c + 0.15, VIS)
    # desno krilo u drvetu, sa otvorenim trijemom ispod zabata
    a, b = 8.4, 13.3; xm = 10.85; e = VIS + 0.10; zs = e + (2.45 + 0.26) * NG; vrh = lambda x: zs - abs(x - xm) * NG - 0.10; PL = VIS - 0.22
    k.f.kvadar(a, b, 0.0, 0.25, PL, VIS, (1, 0, 0), 0.5)
    k.zabat_letve('x', a + 0.002, b - 0.002, 0.0, -1, lambda u: B if u < 8.65 or u > 13.05 else PL - 0.02, vrh)
    k.obloga('y', 0.0, 2.2, a, -1, B, VIS - 0.02); k.obloga('y', 7.4, 10.4, a, -1, B, VIS - 0.02); k.obloga('y', 0.0, 10.4, b, 1, B, VIS - 0.02)
    k.obloga('y', 0.02, 2.29, 8.65, 1, B, PL); k.obloga('y', 0.02, 2.29, 13.05, -1, B, PL); k.obloga('x', 8.674, 13.026, 2.3, -1, B, PL)
    y = 0.0
    while y < 2.3: k.w2.kvadar(8.65, 13.05, y, min(y + 0.115, 2.3), PL - 0.02, PL, (1, 0, 0)); y += 0.12
    k.b.kvadar(8.4, 13.3, 0.0, 2.3, 0.0, POD - 0.05); k.b.kvadar(8.63, 13.07, -0.05, 2.3, POD - 0.05, POD - 0.012); k.b.kvadar(9.6, 12.1, -0.42, -0.05, -0.05, POD - 0.17)
    # stakleni ulaz: ravan krov i podest
    k.st.kvadar(5.4, 8.4, 1.55, 7.6, VISU, VISU + 0.26, (1, 0, 0), 0.5); k.l.kvadar(5.4, 8.4, 1.52, 1.58, VISU - 0.01, VISU + 0.30); k.l.kvadar(5.4, 8.4, 1.55, 7.62, VISU + 0.26, VISU + 0.29); k.l.kvadar(5.4, 8.4, 7.58, 7.63, VISU - 0.01, VISU + 0.30)
    k.b.kvadar(5.42, 8.38, 1.35, 2.2, 0.0, POD - 0.012); k.b.kvadar(5.7, 8.1, 0.95, 1.35, -0.05, POD - 0.17)
    for q in (('x', 0, 5.4, 0, -1), ('y', 0, 9, 0, -1), ('x', 0, 5.4, 9, 1), ('y', 0, 2.2, 5.4, 1), ('y', 7.4, 9, 5.4, 1), ('x', 5.4, 8.4, 7.4, 1), ('y', 0, 2.2, 8.4, -1), ('y', 7.4, 10.4, 8.4, -1), ('x', 8.4, 13.3, 0, -1), ('y', 0, 10.4, 13.3, 1), ('x', 8.4, 13.3, 10.4, 1)): k.sokla(*q)
    k.lampa(4.75, 0.0); k.lampa(0.62, 0.0); k.lampa(8.98, 2.278); k.lampa(12.72, 2.278)
    # unutra
    for q in ((0.25, 5.15, 0.25, 8.75), (5.4, 8.4, 2.45, 7.15), (8.65, 13.05, 2.55, 10.15)): k.pod(*q)
    k.plafon(0.02, 5.38, 0.02, 8.98, VIS - 0.1); k.plafon(5.4, 8.4, 2.3, 7.3, VISU - 0.06); k.plafon(8.42, 13.28, 2.3, 10.38, VIS - 0.1)
    k.n.kvadar(1.6, 3.5, 1.1, 3.1, POD + 0.1, POD + 0.52); k.n.kvadar(8.7, 9.6, 4.5, 6.6, POD + 0.12, POD + 0.44); k.n.kvadar(8.7, 8.95, 4.5, 6.6, POD + 0.44, POD + 0.8); k.m.kvadar(9.9, 11.7, 7.2, 8.1, POD + 0.71, POD + 0.75); k.m.kvadar(10.4, 11.2, 7.5, 7.8, POD, POD + 0.71)
    k.m.kvadar(9.0, 13.0, 9.5, 10.14, POD + 0.1, POD + 0.92); k.m.kvadar(12.7, 13.04, 3.2, 5.2, POD + 0.15, POD + 0.5); k.m.kvadar(5.45, 5.8, 2.7, 3.3, POD + 0.0, POD + 0.8)
    k.m.kvadar(10.0, 11.6, 0.75, 1.55, POD + 0.70, POD + 0.74); k.m.kvadar(10.6, 11.0, 1.0, 1.3, POD, POD + 0.70)
    for x in (10.35, 11.25): k.n.kvadar(x - 0.22, x + 0.22, 0.35, 0.75, POD + 0.40, POD + 0.46); k.n.kvadar(x - 0.22, x + 0.22, 1.55, 1.95, POD + 0.40, POD + 0.46)
    return k.gotovo()
