# Kuća „Breza“: dva nivoa, trijem oko ugla i garaža, 150 m² bruto. Garaža je desno (izrada/zidovi.py okreće crtež).
from opsta import *
P2 = POD + SPRAT; VIS = P2 + 2.62; NAG2 = math.radians(23); PT = POD + 2.52          # donja ivica velikog krova; plafon trijema
X0, X1, Y0, Y1 = 1.4, 9.4, 1.5, 8.5
STAZE = [(9.75, 12.4, -7.0, 2.9), (7.0, 9.2, -0.9, -0.42)] + [(7.45, 8.75, -1.85 - i * 0.95, -1.15 - i * 0.95) for i in range(6)]
SREDINA = (6.0, 4.5)
KAD = {'ulica': ((-5.2, -17.2, 4.2), (6.0, 3.6, 3.0), 34)}


def okolina(): okolina_opsta(STAZE, 0, 12.7, 22.0)


def kuca(M, namjesten=False):
    k = Kuca('breza', M); B = POD - 0.02
    k.zidovi(lambda sp, z: VIS if sp else (POD + 2.85 if z[1] >= 9.4 or (z[0] == 'y' and z[3] >= 12.4) else P2 - 0.29))
    # drveni ugao na spratu
    k.obloga('x', X0 - 0.022, 4.4, Y0, -1, P2 - 0.12, VIS - 0.02, 1); k.obloga('y', Y0, 5.0, X0, -1, P2 - 0.12, VIS - 0.02, 1)
    # trijem oko ugla: podest, stubovi, greda, plafon i krov na jednu vodu
    for q in ((0.0, 9.4, 0.0, 1.5), (0.0, 1.4, 1.5, 5.1)): k.b.kvadar(*q, 0.0, POD - 0.05); k.b.kvadar(q[0] - 0.04, q[1], q[2] - (0.05 if q[2] == 0 else 0), q[3], POD - 0.05, POD - 0.012)
    k.b.kvadar(6.9, 9.35, -0.42, -0.05, -0.05, POD - 0.17)
    for x, y in ((0.05, 0.05), (3.1, 0.05), (6.15, 0.05), (9.2, 0.05), (0.05, 2.5), (0.05, 4.9)): k.w2.kvadar(x, x + 0.18, y, y + 0.18, POD - 0.012, PT - 0.2, (0, 0, 1))
    k.w2.kvadar(0.05, 9.38, 0.06, 0.22, PT - 0.2, PT, (1, 0, 0)); k.w2.kvadar(0.06, 0.22, 0.22, 5.08, PT - 0.2, PT, (0, 1, 0))
    y = 0.0
    while y < 1.5: k.w2.kvadar(0.0, 9.4, y, min(y + 0.115, 1.5), PT, PT + 0.02, (1, 0, 0)); y += 0.12
    while y < 5.1: k.w2.kvadar(0.0, 1.4, y, min(y + 0.115, 5.1), PT, PT + 0.02, (1, 0, 0)); y += 0.12
    p = 0.38; ex, ey = -p - 0.1, -p; e = PT + 0.17; t = 0.26; zt = lambda u: e + u * t; hx, hy = X0 - ex, Y0 - ey; xd, yd = 9.4, 5.1 + 0.25; h = min(hx, hy)
    k.krov(((ex, ey, e), (xd, ey, e), (xd, Y0, zt(hy)), (X0, Y0, zt(hx))), ((ex, yd, e), (ex, ey, e), (X0, Y0, zt(hx)), (X0, yd, zt(hx)))); k.sljeme(((ex, ey, e), (X0, Y0, zt(hx))))
    k.st.kvadar(ex + 0.02, xd, ey + 0.02, 0.06, e - 0.19, e - 0.16, (1, 0, 0), 0.5); k.st.kvadar(ex + 0.02, 0.06, 0.06, yd, e - 0.19, e - 0.16, (0, 1, 0), 0.5)
    k.w2.kvadar(ex, xd, ey, ey + 0.03, e - 0.20, e - 0.03, (1, 0, 0)); k.w2.kvadar(ex, ex + 0.03, ey, yd, e - 0.20, e - 0.03, (0, 1, 0))
    k.poligon(k.f, 'x', [(0.0, PT + 0.02), (X0, PT + 0.02), (X0, zt(hx) - 0.09), (0.0, zt(p) - 0.09)], 5.0, 5.1)
    k.oluk('x', ex - 0.1, xd, ey, -1, e); k.oluk('y', ey - 0.1, yd, ex, -1, e); k.l.greda((ex, yd - 0.02, e - 0.09), (X0, yd - 0.02, zt(hx) - 0.09), 0.036, 0.2)
    # veliki krov na četiri vode
    s = 0.6; a, b, c, d = X0 - s, X1 + s, Y0 - s, Y1 + s; E = VIS + 0.20; H = (d - c) / 2 * math.tan(NAG2); r = (d - c) / 2; ym = (c + d) / 2; A, Bk, Ck, D = (a, c, E), (b, c, E), (b, d, E), (a, d, E); S0, S1 = (a + r, ym, E + H), (b - r, ym, E + H)
    k.krov((A, Bk, S1, S0), (Bk, Ck, S1), (Ck, D, S0, S1), (D, A, S0)); k.sljeme((A, S0), (D, S0), (Bk, S1), (Ck, S1), (S0, S1))
    k.st.kvadar(a + 0.02, b - 0.02, c + 0.02, d - 0.02, VIS, VIS + 0.03, (1, 0, 0), 0.5)
    for q in ((a, b, c, c + 0.03), (a, b, d - 0.03, d), (a, a + 0.03, c, d), (b - 0.03, b, c, d)): k.st.kvadar(*q, VIS - 0.012, E - 0.05, None, 0.5)
    k.oluk('x', a - 0.1, b + 0.1, c, -1, E); k.oluk('x', a - 0.1, b + 0.1, d, 1, E); k.oluk('y', c - 0.1, d + 0.1, a, -1, E); k.oluk('y', c - 0.1, d + 0.1, b, 1, E)
    k.cijev(5.35, Y0 - 0.05, VIS, zt(hy)); k.cijev(X0 - 0.05, Y1 - 0.2, VIS); k.cijev(X1 + 0.05, Y0 + 0.2, VIS, POD + 3.1)
    # garaža sa ravnim krovom
    zg = POD + 2.85; k.st.kvadar(9.4, 12.92, 2.68, 8.72, zg - 0.02, zg + 0.36, (1, 0, 0), 0.5)
    k.l.kvadar(9.4, 12.94, 2.66, 2.80, zg + 0.36, zg + 0.385); k.l.kvadar(12.80, 12.94, 2.66, 8.74, zg + 0.36, zg + 0.385); k.l.kvadar(9.4, 12.94, 8.6, 8.74, zg + 0.36, zg + 0.385)
    q = Dio('sljunak_krova', M['sljunak'], k.C['krov']); q.kvadar(9.4, 12.82, 2.78, 8.62, zg + 0.34, zg + 0.366, None, 0.5); q.gotovo()
    for q in (('x', 0, 9.4, 0, -1), ('y', 0, 5.1, 0, -1), ('x', 0, 1.4, 5.1, 1), ('y', 5.1, 8.5, X0, -1), ('x', X0, 12.7, 8.5, 1), ('y', 2.9, 8.5, 12.7, 1), ('x', 9.4, 9.8, 2.9, -1), ('x', 12.3, 12.7, 2.9, -1), ('y', 0, 2.9, 9.4, 1)): k.sokla(*q)
    k.lampa(9.6, 2.9); k.lampa(12.5, 2.9); k.lampa(6.9, 1.5); k.lampa(9.0, 1.5); k.lampa(2.45, 1.5)
    # unutra
    k.pod(1.65, 9.15, 1.75, 8.25); k.pod(1.65, 9.15, 1.75, 8.25, P2); k.plafon(1.42, 9.38, 1.52, 8.48, P2 - 0.32); k.plafon(1.42, 9.38, 1.52, 8.48, VIS - 0.02); k.plafon(9.42, 12.68, 2.92, 8.48, zg - 0.1)
    k.n.kvadar(1.75, 2.65, 4.0, 5.3, POD + 0.12, POD + 0.44); k.n.kvadar(3.6, 5.8, 3.3, 4.2, POD + 0.12, POD + 0.44); k.n.kvadar(3.6, 5.8, 4.0, 4.2, POD + 0.44, POD + 0.8); k.m.kvadar(4.1, 5.2, 2.4, 2.9, POD + 0.3, POD + 0.35); k.n.kvadar(1.9, 3.9, 2.2, 4.3, P2 + 0.1, P2 + 0.5); k.n.kvadar(6.2, 8.2, 2.4, 4.4, P2 + 0.1, P2 + 0.5)
    k.m.kvadar(3.2, 4.9, 0.4, 1.15, POD + 0.70, POD + 0.74); 
    for x in (3.35, 4.65): k.m.kvadar(x, x + 0.08, 0.48, 1.07, POD, POD + 0.70)
    for x in (3.75, 4.35):
        for y in (0.3, 1.25): k.n.kvadar(x - 0.22, x + 0.22, y - 0.2, y + 0.2, POD + 0.40, POD + 0.46); k.m.kvadar(x - 0.03, x + 0.03, y - 0.03, y + 0.03, POD, POD + 0.40)
    return k.gotovo()
