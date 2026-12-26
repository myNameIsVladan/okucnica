# Zajednički dijelovi za Dunju, Orah i Brezu; zidovi i otvori se čitaju iz istog fajla kao na sajtu (izrada/zidovi.py).
import json
from lipa import *

def ucitaj_zidove(ime): return json.load(open(os.path.join(ROOT, 'src/podaci/makete', ime + '.json'), encoding='utf8'))
VISINE = {'p': (0.0, 2.25), 'u': (0.0, 2.25), 'g': (-0.26, 2.10), None: (0.0, 2.12)}
SPRAT = 3.05                    # od poda do poda


def aps(o, pod):
    v = o[2] if len(o) > 2 else None; z0, z1 = (o[3], o[4]) if len(o) > 4 else VISINE[v]
    return (o[0], o[1], pod + z0, pod + z1)


class Kuca:
    def __init__(s, ime, M):
        s.J, s.M = ucitaj_zidove(ime), M; K = col('KUCA'); s.C = {n: col('S_' + n, K) for n in ('fasada', 'obloga', 'krov', 'stolarija', 'kamen', 'ostalo', 'unutra')}
        s.f = Dio('fasada', M['fasada'], s.C['fasada'], spojeno=True); s.w = Dio('obloga', M['obloga'], s.C['obloga'], 0.0016, seg=1); s.w2 = Dio('stubovi', M['obloga'], s.C['obloga'], 0.004, seg=1)
        s.kam = Dio('sokla', M['kamen'], s.C['kamen'], 0.006, seg=1); s.b = Dio('ploce', M['beton'], s.C['ostalo'], 0.006); s.st = Dio('streha', M['streha'], s.C['fasada'], spojeno=True)
        s.kr = Dio('crijep', M['krov'], s.C['krov'], 0.003, seg=1); s.pl = Dio('podloga_krova', M['lim'], s.C['krov']); s.l = Dio('limovi', M['lim'], s.C['krov'], 0.003)
        s.d = Dio('okviri', M['alu'], s.C['stolarija'], 0.0025); s.g = Dio('stakla', M['staklo'], s.C['stolarija']); s.gv = Dio('garazna_vrata', M['garaza'], s.C['stolarija'], 0.004); s.h = Dio('rucka', M['crna'], s.C['stolarija'], 0.004)
        s.lm = Dio('lampe', M['crna'], s.C['ostalo'], 0.004); s.sv = Dio('svjetla', M['sijalica'], s.C['ostalo']); s.u = Dio('unutra', M['zid'], s.C['unutra'], spojeno=True)
        s.n = Dio('komadi', M['namj'], s.C['unutra'], 0.02); s.m = Dio('komadi_t', M['tamno'], s.C['unutra'], 0.006); s.p = Dio('pod', M['pod'], s.C['unutra'], 0.001, seg=1)

    def zidovi(s, vrh, dno=lambda z: POD - 0.02):
        """vrh(sprat) je donja ivica strehe ili ploče iznad."""
        for z in s.J['spoljni']:
            osa, a, b, f0, f1, sm, otv, sp = z; pod = POD + sp * SPRAT; o = [aps(x, pod) for x in otv]; g = any(len(x) > 2 and x[2] == 'g' for x in otv); lice = f1 if sm > 0 else f0
            zid(s.f, osa, a, b, f0, f1, 0.02 if g else (pod - 0.02 if not sp else pod - 0.3), vrh(sp, z), o)
            for x, y in zip(otv, o):
                v = x[2] if len(x) > 2 else None; w = x[1] - x[0]
                if v in ('p', 'w'):
                    okvir(s.d, s.g, osa, y, lice, sm, 3 if v == 'p' and w > 2.6 else 2 if w > 1.25 else 1, v == 'p')
                    e = lice - sm * 0.37; r = 0.5 if v == 'p' else 0.34
                    if w > 0.7 and x[0] >= 0 and not (len(x) > 4 and x[3] > 1.0): platno(s.M, s.C['unutra'], osa, x[0] - 0.12, x[0] + r, e, pod + 0.01, pod + 2.5); platno(s.M, s.C['unutra'], osa, x[1] - r, x[1] + 0.12, e, pod + 0.01, pod + 2.5)
                elif v == 'u': s.ulaz(y, lice)
                elif v == 'g': s.garaza(y, lice)
        for osa, a, b, f0, f1, otv, sp in s.J['unutra']:
            pod = POD + sp * SPRAT; zid(s.u, osa, a, b, f0, f1, pod, pod + 2.62, [aps(x, pod) for x in otv])

    def otvori(s, osa, lice, sp=0):
        """Otvori svih spoljnih zidova čije je spoljno lice baš tu, da ih obloga zaobiđe."""
        return [aps(x, POD + sp * SPRAT) for z in s.J['spoljni'] if z[0] == osa and z[7] == sp and abs((z[4] if z[5] > 0 else z[3]) - lice) < 1e-3 for x in z[6]]

    def obloga(s, osa, a, b, lice, sm, z0, z1, sp=0):
        o = s.otvori(osa, lice, sp); letve(s.w, osa, a, b, lice, sm, z0, z1, o)
        for q in o:                                          # limeni ram, da se drvo uredno završi uz prozor
            if q[1] < a or q[0] > b: continue
            e = sorted((lice + sm * 0.045, lice - sm * 0.13)); k = 0.022
            for r in ((q[0] - k, q[1] + k, q[3] - 0.004, q[3] + k), (q[0] - k, q[0] + 0.004, q[2], q[3]), (q[1] - 0.004, q[1] + k, q[2], q[3])) + (((q[0] - k, q[1] + k, q[2] - k, q[2] + 0.004),) if q[2] > POD + sp * SPRAT + 0.05 else ()):
                s.d.kvadar(*((r[0], r[1], *e, r[2], r[3]) if osa == 'x' else (*e, r[0], r[1], r[2], r[3])), None, 0.5)

    def ulaz(s, o, lice):
        """Krilo sa uspravnom drškom i staklo pored; na zidu ka ulici."""
        d, g, h = s.d, s.g, s.h; a, bb, z0, z1 = o; c = lice + 0.09; k = 0.062; xk = a + 1.02
        sprosci = [xk] + ([xk + (bb - xk) / 2] if bb - xk > 1.3 else [])
        for q in [(a, bb, z1 - k, z1), (a, a + k, z0, z1), (bb - k, bb, z0, z1), (xk, bb, z0, z0 + 0.05)] + [(x, x + 0.07, z0, z1) for x in sprosci]: d.kvadar(q[0], q[1], c - 0.04, c + 0.04, q[2], q[3], None, 0.5)
        d.kvadar(a + k, xk, c - 0.03, c + 0.03, z0 + 0.008, z1 - k, None, 0.5)
        for zz in (0.55, 1.1, 1.65): d.kvadar(a + k + 0.12, xk - 0.2, c - 0.034, c - 0.028, z0 + zz, z0 + zz + 0.012, None, 0.5)
        g.kvadar(xk + 0.05, bb - 0.04, c - 0.006, c + 0.006, z0 + 0.03, z1 - 0.04, None, 0.5); h.kvadar(xk - 0.13, xk - 0.095, c - 0.10, c - 0.065, z0 + 0.55, z0 + 1.75, None, 0.5)
        for zz in (0.75, 1.5): h.kvadar(xk - 0.125, xk - 0.10, c - 0.07, c - 0.02, z0 + zz, z0 + zz + 0.025, None, 0.5)

    def garaza(s, o, lice):
        a, bb, z0, z1 = o; n = 5; w = (z1 - z0 - 0.05) / n
        for i in range(n): s.gv.kvadar(a + 0.05, bb - 0.05, lice + 0.11, lice + 0.15, z0 + i * w, z0 + (i + 1) * w - 0.005, (1, 0, 0), 0.5)
        for q in ((a, bb, z1 - 0.055, z1), (a, a + 0.055, z0, z1), (bb - 0.055, bb, z0, z1)): s.gv.kvadar(q[0], q[1], lice + 0.08, lice + 0.16, q[2], q[3], None, 0.5)

    def sokla(s, osa, a, b, lice, sm):
        for r in range(2):
            u = a - (0.2 if r else 0); h0 = -0.04 + r * 0.178
            while u < b - 0.01:
                l = rnd.uniform(0.32, 0.52); p, q = max(a, u), min(b, u + l - 0.005)
                if q - p > 0.03: e = sorted((lice - sm * 0.05, lice + sm * rnd.uniform(0.014, 0.034))); s.kam.kvadar(*((p, q, *e, h0, h0 + 0.173) if osa == 'x' else (*e, p, q, h0, h0 + 0.173)), (1, 0, 0) if osa == 'x' else (0, 1, 0))
                u += l

    def pod(s, x0, x1, y0, y1, pod=POD, materijal=None):
        p = materijal or s.p; y = y0
        while y < y1 - 0.01:
            x = x0 - rnd.random() * 1.5
            while x < x1 - 0.01:
                l = rnd.uniform(1.5, 2.3)
                if x + l > x0 + 0.02: p.kvadar(max(x, x0), min(x + l - 0.0012, x1), y, min(y + 0.188, y1), pod - 0.02, pod, (1, 0, 0))
                x += l
            y += 0.1895
        if not materijal: s.u.kvadar(x0, x1, y0, y1, pod - 0.2, pod - 0.02, (1, 0, 0), 0.5)

    def plafon(s, x0, x1, y0, y1, z): s.u.kvadar(x0, x1, y0, y1, z, z + 0.08, (1, 0, 0), 0.5)

    def krov(s, *ravni):
        for t in ravni: krovna_ravan(s.kr, s.pl, t)

    def sljeme(s, *parovi, dz=0.03):
        for a, b in parovi: zaklapni(s.kr, Vector(a) + Vector((0, 0, dz)), Vector(b) + Vector((0, 0, dz)))

    def poligon(s, d, osa, tacke, f0, f1):
        """Ravna ploča u obliku poligona (zabat). tacke: (duž, visina)."""
        P = [((u, f, z) if osa == 'x' else (f, u, z)) for f in (f0, f1) for u, z in tacke]; n = len(tacke)
        d._komad(P, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], (0, 0, 1), 0.5)

    def zabat_letve(s, osa, a, b, lice, sm, z0, vrh, deb=0.022):
        """Uspravne letve do kose ivice krova; z0 i vrh su funkcije položaja."""
        u = a
        while u < b - 0.02:
            w = min(rnd.choice((0.118, 0.142)), b - u); f = sorted((lice, lice + sm * deb)); q = z0(u + w / 2)
            m = min(vrh(u), vrh(u + w)); 
            if m > q + 0.02: s.w.daska(u, u + w, q, vrh(u), vrh(u + w), *f, osa)
            u += w + 0.006

    def oluk(s, osa, a, b, f, sm, e):
        g = sorted((f, f + sm * 0.115)); s.l.kvadar(*((a, b, *g, e - 0.115, e - 0.005) if osa == 'x' else (*g, a, b, e - 0.115, e - 0.005)), None, 0.5)

    def cijev(s, x, y, z1, z0=0.05): s.l.kvadar(x - 0.04, x + 0.04, y - 0.04, y + 0.04, z0, z1, None, 0.5)

    def lampa(s, x, y, sx=0, sy=-1, z=POD + 1.62):
        cx, cy = x + sx * 0.055, y + sy * 0.055; s.lm.kvadar(cx - 0.045, cx + 0.045, cy - 0.045, cy + 0.045, z, z + 0.24)
        for zz in (z - 0.006, z + 0.241): s.sv.kvadar(cx - 0.03, cx + 0.03, cy - 0.03, cy + 0.03, zz, zz + 0.005)

    def gotovo(s):
        for d in (s.f, s.w, s.w2, s.kam, s.b, s.st, s.kr, s.pl, s.l, s.d, s.g, s.gv, s.h, s.lm, s.sv, s.u, s.n, s.m, s.p):
            if d.v: d.gotovo()
        return s.C


def okolina_opsta(staze, x0, x1, y1=22.0, kuce=()):
    """Plac, ulica i komšije oko kuće koja stoji od x0 do x1."""
    c = col('OKOLINA'); m = lambda n, b, r=0.9: cist(n, b, r)
    T = {'trava': m('g_trava', (0.10, 0.17, 0.045)), 'ploca': m('g_ploca', (0.36, 0.35, 0.33)), 'put': m('g_put', (0.085, 0.085, 0.09)), 'trot': m('g_trot', (0.30, 0.295, 0.28)), 'zid': m('g_zid', (0.62, 0.58, 0.50)), 'crijep': m('g_crijep', (0.30, 0.10, 0.055)), 'zivica': m('g_zivica', (0.045, 0.09, 0.03))}
    D = {k: Dio('ok_' + k, v, c) for k, v in T.items()}; k = lambda n, *a: D[n].kvadar(*a, None, 0.5)
    k('trava', -90, 100, -7.0, 120, -0.5, 0.0)
    for a in staze: k('ploca', *a, -0.2, 0.03)
    k('trot', -90, 100, -8.6, -7.0, -0.5, 0.02); k('trot', -90, 100, -8.75, -8.6, -0.5, 0.04); k('put', -90, 100, -15.2, -8.75, -0.5, -0.09); k('trot', -90, 100, -40, -15.2, -0.5, 0.02)
    a, b = x0 - 5.0, x1 + 4.0
    for q in ((a, a + 0.4, -6.6, y1), (b, b + 0.4, -6.6, y1), (a, b + 0.4, y1, y1 + 0.4)): k('zivica', *q, 0, 1.25)
    def susjed(x, y, w, d, h, osa='x'):
        k('zid', x, x + w, y, y + d, 0, h); a = 0.5; H = (d if osa == 'x' else w) / 2 * 0.7
        if osa == 'x': D['crijep'].profil([(y - a, h - 0.1), (y + d + a, h - 0.1), (y + d / 2, h + H)], x - a, x + w + a, 0.5)
        else: p = [(x - a, y - a, h - 0.1), (x + w + a, y - a, h - 0.1), (x + w / 2, y - a, h + H)]; D['crijep']._komad(p + [(q[0], y + d + a, q[2]) for q in p], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], (0, 1, 0), 0.5)
    for q in kuce or ((a - 14, 2, 10.5, 9, 5.6), (b + 4, 1, 11, 9.5, 3.2, 'y'), (b + 20, 3, 10, 9, 5.8), (a - 31, 4, 11, 9, 3.2, 'y'), (a - 9, y1 + 8, 11, 9, 5.8, 'y'), (a + 9, y1 + 10, 10, 9, 3.3), (b + 5, y1 + 8, 10, 9, 5.8), (a - 27, y1 + 10, 10, 9, 3.2), (b + 22, y1 + 12, 10, 9, 5.6, 'y')): susjed(*q)
    for x in (-22, -6, 10, 27): susjed(x, -31, 10, 9, 5.6, 'xy'[(x // 2) % 2])
    for d in D.values(): d.gotovo()
