# Kuća „Lipa“: prizemna sa garažom, oko 130 m² bruto. Metri. X desno, Y od ulice ka dvorištu, ulična strana je y = 0.
# Raspored je po uzoru na sličnu kuću iz kataloga, ali su fasada, otvori, ulaz i terasa naši.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from alat import *

POD = 0.32                      # kota poda
VIS = POD + 2.75                # donja ivica strehe
Z, ZU = 0.25, 0.12              # spoljni i unutrašnji zid
# spoljne ivice
XE, XL, XT, XG, XD = 0.0, 1.40, 5.10, 7.75, 11.70        # erker, lijevi zid, terasa, garaža, desni zid
YG, YP, YE0, YE1, YT, YZ = 0.0, 3.60, 5.80, 8.60, 11.20, 13.72   # garaža, pročelje, erker, terasa, zadnji zid
NAG, NAGK = math.radians(24), math.radians(29)
STR = 0.55                      # prepust krova
NAMJ = {}


# ---------- pomoćno ----------
def bez_otvora(a, b, z0, z1, otvori):
    r = [(z0, z1)]
    for o in otvori:
        if b > o[0] + 1e-4 and a < o[1] - 1e-4:
            n = []
            for p, q in r:
                if o[3] <= p or o[2] >= q: n.append((p, q)); continue
                if o[2] > p: n.append((p, o[2]))
                if o[3] < q: n.append((o[3], q))
            r = n
    return r


def zid(d, osa, a, b, f0, f1, z0, z1, otvori=()):
    """Zid duž ose sa otvorima (od, do, z0, z1)."""
    xs = sorted({a, b} | {v for o in otvori for v in o[:2] if a < v < b})
    for p, q in zip(xs, xs[1:]):
        for u, v in bez_otvora(p, q, z0, z1, otvori):
            k = (p, q, f0, f1, u, v) if osa == 'x' else (f0, f1, p, q, u, v)
            d.kvadar(*k, (0, 0, 1), 0.5)


def letve(d, osa, a, b, lice, s, z0, z1, otvori=(), sirina=(0.118, 0.142), deb=0.022, fuga=0.006):
    """Uspravna drvena obloga na zidu; s je smjer ka spolja."""
    u = a
    while u < b - 0.02:
        w = min(rnd.choice(sirina), b - u)
        for p, q in bez_otvora(u, u + w, z0, z1, otvori):
            f = sorted((lice, lice + s * deb))
            d.kvadar(*((u, u + w, *f, p, q) if osa == 'x' else (*f, u, u + w, p, q)), (0, 0, 1))
        u += w + fuga


def odsijeci(P, Q):
    """Presjek poligona P sa konveksnim poligonom Q (oba u smjeru suprotnom od kazaljke)."""
    for i in range(len(Q)):
        (ax, ay), (bx, by) = Q[i], Q[(i + 1) % len(Q)]
        R = []
        for j in range(len(P)):
            c, e = P[j], P[(j + 1) % len(P)]
            fc = (bx - ax) * (c[1] - ay) - (by - ay) * (c[0] - ax); fe = (bx - ax) * (e[1] - ay) - (by - ay) * (e[0] - ax)
            if fc >= 0: R.append(c)
            if fc * fe < 0:
                t = fc / (fc - fe); R.append((c[0] + t * (e[0] - c[0]), c[1] + t * (e[1] - c[1])))
        P = R
        if len(P) < 3: return []
    return P


def krovna_ravan(d, pod, tacke, red=0.345, sir=0.332, deb=0.022):
    """Ravan crijep po jednoj krovnoj ravni. tacke: konveksan poligon, prve dvije su streha."""
    T = [Vector(t) for t in tacke]
    u = (T[1] - T[0]).normalized(); n = u.cross(T[-1] - T[0]).normalized()
    if n.z < 0: n = -n
    v = n.cross(u).normalized()
    Q = [((t - T[0]).dot(u), (t - T[0]).dot(v)) for t in T]
    ar = sum(Q[i][0] * Q[(i + 1) % len(Q)][1] - Q[(i + 1) % len(Q)][0] * Q[i][1] for i in range(len(Q)))
    if ar < 0: Q = Q[::-1]
    # podloga ispod crijepa
    pod._komad([T[0] + u * a + v * b + n * 0.0 for a, b in Q] + [T[0] + u * a + v * b - n * 0.10 for a, b in Q],
               [tuple(range(len(Q))), tuple(range(len(Q), 2 * len(Q)))[::-1]] + [(i, i + len(Q), (i + 1) % len(Q) + len(Q), (i + 1) % len(Q)) for i in range(len(Q))], u, 0.5)
    vm = max(q[1] for q in Q); um, uM = min(q[0] for q in Q), max(q[0] for q in Q)
    r = 0
    while r * red < vm:
        v0 = r * red - 0.02; x = um - (sir / 2 if r % 2 else 0) - 0.01
        while x < uM:
            P = odsijeci([(x + 0.0015, v0), (x + sir - 0.0015, v0), (x + sir - 0.0015, v0 + red + 0.03), (x + 0.0015, v0 + red + 0.03)], Q)
            if P:
                def h(b, g): return 0.012 + (1 - (b - v0) / (red + 0.03)) * 0.026 + (deb if g else 0)
                j = rnd.uniform(-0.0012, 0.0012); k = len(P)
                pts = [T[0] + u * a + v * b + n * (h(b, True) + j) for a, b in P] + [T[0] + u * a + v * b + n * (h(b, False) + j) for a, b in P]
                d._komad(pts, [tuple(range(k)), tuple(range(k, 2 * k))[::-1]] + [(i, i + k, (i + 1) % k + k, (i + 1) % k) for i in range(k)], v)
            x += sir
        r += 1


def zaklapni(d, a, b, n=0.38):
    """Sljemeni i grebeni crijep od a do b."""
    a, b = Vector(a), Vector(b); L = (b - a).length; k = max(1, round(L / n)); w = (b - a) / k
    for i in range(k):
        p, q = a + w * i, a + w * (i + 1.06)
        up = Vector((0, 0, 1)); s = w.normalized().cross(up).normalized(); up = s.cross(w.normalized()).normalized()
        P = []
        for c, dz in ((p, 0.016), (q, 0.0)):
            for t in range(7):
                g = math.pi * t / 6; P.append(c + s * math.cos(g) * 0.125 + up * (math.sin(g) * 0.062 + 0.012 + dz))
        f = [(t, t + 1, t + 8, t + 7) for t in range(6)] + [tuple(range(7))[::-1], tuple(range(7, 14)), (0, 7, 13, 6)]
        d._komad(P, f, w.normalized())


# ---------- materijali ----------
def malter(name, boja):
    """Završni sloj fasade: sitno zrno i blago zaobljene ivice, bez vidljivih spojeva."""
    m, nt, b = nov(name); N, L = nt.nodes, nt.links
    b.inputs['Base Color'].default_value = (*boja, 1); b.inputs['Roughness'].default_value = 0.92; b.inputs['Specular IOR Level'].default_value = 0.25
    g = N.new('ShaderNodeNewGeometry')
    t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 420; t.inputs['Detail'].default_value = 3; L.new(g.outputs['Position'], t.inputs['Vector'])
    q = N.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = 0.55; q.inputs['Detail'].default_value = 5; L.new(g.outputs['Position'], q.inputs['Vector'])
    r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = 0.3; r.inputs['From Max'].default_value = 0.7; r.inputs['To Min'].default_value = 0.955; r.inputs['To Max'].default_value = 1.02
    L.new(q.outputs[0], r.inputs['Value'])
    h = N.new('ShaderNodeHueSaturation'); h.inputs['Color'].default_value = (*boja, 1); L.new(r.outputs[0], h.inputs['Value']); L.new(h.outputs[0], b.inputs['Base Color'])
    bv = N.new('ShaderNodeBevel'); bv.samples = 4; bv.inputs['Radius'].default_value = 0.008
    u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = 0.22; u.inputs['Distance'].default_value = 0.002
    L.new(t.outputs[0], u.inputs['Height']); L.new(bv.outputs[0], u.inputs['Normal']); L.new(u.outputs[0], b.inputs['Normal'])
    return m


def ton(name, boja, raspon, rough, **k):
    """Jednobojan materijal kod kog se svaki komad malo razlikuje (crijep, kamen)."""
    m = cist(name, boja, rough, **k); nt = m.node_tree; N, L = nt.nodes, nt.links; b = N['Principled BSDF']
    a = N.new('ShaderNodeAttribute'); a.attribute_name = 'ton'
    r = N.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = 1 - raspon; r.inputs['To Max'].default_value = 1 + raspon; L.new(a.outputs['Fac'], r.inputs['Value'])
    h = N.new('ShaderNodeHueSaturation'); h.inputs['Color'].default_value = (*boja, 1); L.new(r.outputs[0], h.inputs['Value']); L.new(h.outputs[0], b.inputs['Base Color'])
    g = N.new('ShaderNodeNewGeometry'); t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 90; t.inputs['Detail'].default_value = 5; L.new(g.outputs['Position'], t.inputs['Vector'])
    u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = 0.25; u.inputs['Distance'].default_value = 0.004; L.new(t.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
    return m


FASADE = {'bijela': (0.80, 0.785, 0.755), 'pijesak': (0.62, 0.53, 0.42), 'siva': (0.42, 0.42, 0.41), 'terakota': (0.50, 0.27, 0.18), 'maslina': (0.30, 0.31, 0.23)}
KROVOVI = {'antracit': (0.030, 0.032, 0.036), 'crvena': (0.27, 0.075, 0.040), 'smedja': (0.085, 0.050, 0.035)}
STOLARIJE = {'antracit': (0.022, 0.024, 0.027), 'bijela': (0.78, 0.78, 0.76), 'orah': (0.11, 0.055, 0.028)}
OBLOGE = {'hrast': dict(tex='oak_wood_planks', hue=0.503, sat=1.02, val=0.92, raspon=0.20), 'orah': dict(tex='oak_wood_planks', hue=0.492, sat=0.95, val=0.42, raspon=0.22),
          'siva': dict(tex='oak_wood_planks', hue=0.5, sat=0.22, val=0.62, raspon=0.16)}


def materijali(fasada='bijela', obloga='hrast', krov='antracit', stolarija='antracit'):
    M = {'fasada': malter('fasada', FASADE[fasada]), 'plafon': malter('plafon', (0.80, 0.79, 0.77)), 'streha': malter('streha', (0.80, 0.79, 0.77))}
    o = dict(OBLOGE[obloga]); M['obloga'] = pbr('obloga', o.pop('tex'), 0.42, rough=(0.5, 0.95), nor=0.8, rot=math.pi / 2, **o)
    M['krov'] = ton('krov', KROVOVI[krov], 0.16, 0.62, sum_r=0.10)
    M['alu'] = cist('alu', STOLARIJE[stolarija], 0.38, sum_r=0.05)
    M['lim'] = cist('lim', (0.026, 0.028, 0.031), 0.45, talas=0.06, sum_r=0.08)
    M['garaza'] = cist('garaza', tuple(c * 1.35 + 0.004 for c in STOLARIJE[stolarija]), 0.5, sum_r=0.06)
    M['crna'] = cist('crna', (0.012, 0.012, 0.013), 0.45)
    M['kamen'] = ton('kamen', (0.115, 0.115, 0.118), 0.30, 0.85)
    M['beton'] = pbr('beton', 'concrete_wall_008', 0.5, sat=0.25, val=1.35, rough=(0.6, 0.95), nor=0.6)
    M['pod'] = pbr('pod', 'oak_veneer_01', 0.55, sat=0.85, val=0.95, raspon=0.13, rough=(0.28, 0.62), nor=0.6)
    M['zid'] = cist('zid', (0.72, 0.70, 0.66), 0.9)
    M['staklo'] = staklo()
    M['sljunak'] = pbr('sljunak', 'gravel_floor_02', 0.9, sat=0.3, val=0.75, rough=(0.7, 1), nor=1.2)
    M['zavjesa'] = zavjesa_mat()
    M['namj'] = cist('namj', (0.45, 0.40, 0.34), 0.9)
    M['tamno'] = cist('tamno', (0.08, 0.055, 0.04), 0.6)
    M['sijalica'] = svijetli('sijalica', (1.0, 0.78, 0.52), 18)
    return M


def zavjesa_mat():
    m, nt, b = nov('zavjesa'); N, L = nt.nodes, nt.links
    tr = N.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value = (0.84, 0.81, 0.75, 1); df = N.new('ShaderNodeBsdfDiffuse'); df.inputs[0].default_value = (0.82, 0.79, 0.73, 1)
    x = N.new('ShaderNodeMixShader'); x.inputs[0].default_value = 0.45; L.new(df.outputs[0], x.inputs[1]); L.new(tr.outputs[0], x.inputs[2])
    N.remove(b); L.new(x.outputs[0], N['Material Output'].inputs[0]); return m


# ---------- otvori: (od, do, z0, z1) duž zida ----------
P = POD
KUH = (2.35, 4.95, P + 0.95, P + 2.10)                    # kuhinja, ka ulici
ULAZ = (6.00, 7.45, P + 0.0, P + 2.25)                    # ulazna vrata i bočno staklo
GAR = (8.30, 11.20, P - 0.26, P + 2.10)                   # garažna vrata
ERK_J = (0.42, 1.10, P + 0.06, P + 2.25)                  # erker, ka ulici
ERK_L = (6.15, 8.25, P + 0.06, P + 2.25)                  # erker, lijevo
ERK_S = (0.42, 1.10, P + 0.06, P + 2.25)
TER = (1.75, 4.85, P + 0.0, P + 2.35)                     # klizni zid ka terasi
SOBA5 = (11.75, 13.15, P + 0.0, P + 2.25)
DESNO = [(12.0, 13.4, P + 0.85, P + 2.25), (10.35, 10.95, P + 1.45, P + 2.25), (6.6, 8.0, P + 0.85, P + 2.25), (4.6, 5.2, P + 1.45, P + 2.25), (1.2, 1.8, P + 1.45, P + 2.25)]

NAZAD = [(6.15, 7.65, P + 0.85, P + 2.25), (9.05, 10.85, P + 0.85, P + 2.25)]      # sobe 5 i 6, ka dvorištu


def okvir(d, g, osa, o, lice, s, polja=1, prag=False, dubina=0.09):
    """Prozorski okvir uvučen od lica zida; s je smjer ka spolja."""
    a, b, z0, z1 = o; k = 0.062; c = lice - s * dubina; f = (c - 0.038, c + 0.038)
    def q(u0, u1, v0, v1, ff=f, t=d):
        t.kvadar(*((u0, u1, *ff, v0, v1) if osa == 'x' else (*ff, u0, u1, v0, v1)), None, 0.5)
    q(a, b, z1 - k, z1); q(a, b, z0, z0 + k * (0.7 if prag else 1)); q(a, a + k, z0 + k * 0.5, z1 - k); q(b - k, b, z0 + k * 0.5, z1 - k)
    w = (b - a) / polja
    for i in range(1, polja): q(a + w * i - 0.045, a + w * i + 0.045, z0 + 0.03, z1 - k)
    q(a + k * 0.6, b - k * 0.6, z0 + 0.03, z1 - k * 0.6, (c - 0.012, c - 0.006), g); q(a + k * 0.6, b - k * 0.6, z0 + 0.03, z1 - k * 0.6, (c + 0.006, c + 0.012), g)
    if not prag:                                            # limena prozorska klupica
        e = sorted((lice + s * 0.035, c)); q(a - 0.02, b + 0.02, z0 - 0.028, z0 - 0.004, e)


def platno(M, c, osa, a, b, f, z0, z1, gust=11):
    n = max(8, int((b - a) * 70)); v, fc = [], []; ph = rnd.random() * 9
    for j in range(5):
        t = j / 4
        for i in range(n + 1):
            u = (b - a) * i / n; d = math.sin(u * gust * 2 * math.pi + ph + 0.6 * math.sin(u * 4 + ph)) * (0.028 + 0.012 * (1 - t))
            p = (a + u, f + d, z0 + (z1 - z0) * t); v.append(p if osa == 'x' else (p[1], p[0], p[2]))
    for j in range(4):
        for i in range(n): k = j * (n + 1) + i; fc.append((k, k + 1, k + n + 2, k + n + 1))
    me = bpy.data.meshes.new('zavjesa'); me.from_pydata(v, [], fc)
    for p in me.polygons: p.use_smooth = True
    me.materials.append(M['zavjesa']); o = bpy.data.objects.new('zavjesa', me); c.objects.link(o)


def kuca(M, namjesten=False):
    K = col('KUCA'); C = {n: col('S_' + n, K) for n in ('fasada', 'obloga', 'krov', 'stolarija', 'kamen', 'ostalo', 'unutra')}
    f = Dio('fasada', M['fasada'], C['fasada'], spojeno=True)
    B = POD - 0.02
    # --- spoljni zidovi
    zid(f, 'x', XL, XG, YP, YP + Z, B, VIS, [KUH, ULAZ])
    zid(f, 'x', XG, XD, YG, YG + Z, 0.02, VIS, [GAR])
    zid(f, 'y', YG + Z, YP + Z, XG, XG + 0.2, 0.02, VIS)
    zid(f, 'y', YG + Z, YZ - Z, XD - Z, XD, 0.02, VIS, DESNO)
    zid(f, 'x', XT, XD, YZ - Z, YZ, B, VIS, NAZAD)
    zid(f, 'y', YT, YZ - Z, XT, XT + Z, B, VIS, [SOBA5])
    zid(f, 'x', XL, XT + Z, YT - Z, YT, B, VIS, [TER])
    zid(f, 'y', YE1, YT - Z, XL, XL + Z, B, VIS)
    zid(f, 'y', YP + Z, YE0, XL, XL + Z, B, VIS)
    zid(f, 'x', XE, XL + Z, YE0, YE0 + Z, B, VIS, [ERK_J])
    zid(f, 'x', XE, XL + Z, YE1 - Z, YE1, B, VIS, [ERK_S])
    zid(f, 'y', YE0 + Z, YE1 - Z, XE, XE + Z, B, VIS, [ERK_L])
    # ugaoni stub terase i stub trijema
    f.kvadar(XL, XL + 0.3, YZ - 0.3, YZ, 0.02, VIS, (0, 0, 1), 0.5)
    f.gotovo()

    # --- drvena obloga: polje oko kuhinjskog prozora, ulaz, zid garaže u trijemu, zidovi terase
    w = Dio('obloga', M['obloga'], C['obloga'], 0.0016, seg=1)
    letve(w, 'x', 2.02, 5.62, YP, -1, B, VIS - 0.004, [KUH])
    letve(w, 'x', 5.626, XG - 0.024, YP, -1, B, VIS - 0.05, [ULAZ])
    letve(w, 'y', 0.06, YP - 0.024, XG, -1, B, VIS - 0.05)
    letve(w, 'y', YT + 0.03, YZ - 0.02, XT, -1, B, VIS - 0.05, [SOBA5])
    letve(w, 'x', XL + 0.02, XT - 0.03, YT, 1, B, VIS - 0.05, [TER])
    w.gotovo()
    # paravan u trijemu, umjesto stubova
    w = Dio('paravan', M['obloga'], C['obloga'], 0.003, seg=1)
    y = 0.02
    while y < 2.45: w.kvadar(5.60, 5.70, y, y + 0.045, POD, VIS - 0.05, (0, 0, 1)); y += 0.128
    w.gotovo()

    # --- sokla od lomljenog kamena
    s = Dio('sokla', M['kamen'], C['kamen'], 0.006, seg=1)
    def red_kamena(osa, a, b, lice, sm):
        for r in range(2):
            u = a - (0.2 if r else 0); h0 = -0.04 + r * 0.178
            while u < b - 0.01:
                l = rnd.uniform(0.32, 0.52); p, q = max(a, u), min(b, u + l - 0.005)
                if q - p > 0.03:
                    e = sorted((lice - sm * 0.05, lice + sm * rnd.uniform(0.014, 0.034)))
                    s.kvadar(*((p, q, *e, h0, h0 + 0.173) if osa == 'x' else (*e, p, q, h0, h0 + 0.173)), (1, 0, 0) if osa == 'x' else (0, 1, 0))
                u += l
    red_kamena('x', XL, 5.60, YP, -1); red_kamena('x', XE, XL, YE0, -1); red_kamena('y', YE0, YE1, XE, -1); red_kamena('y', YP, YE0, XL, -1)
    red_kamena('y', YE1, YZ, XL, -1); red_kamena('x', XE, XL, YE1, 1); red_kamena('y', YG, YZ, XD, 1); red_kamena('x', XL, XD, YZ, 1)
    red_kamena('x', XG, GAR[0], YG, -1); red_kamena('x', GAR[1], XD, YG, -1); red_kamena('y', 0.0, YP, 5.56, -1)
    s.gotovo()

    # --- podovi, trijem i terasa
    b = Dio('ploce', M['beton'], C['ostalo'], 0.006)
    b.kvadar(5.56, XG, -0.02, YP, 0.0, POD - 0.05); b.kvadar(5.54, XG - 0.03, -0.05, YP, POD - 0.05, POD - 0.012)
    b.kvadar(5.72, XG - 0.05, -0.42, -0.05, -0.05, POD - 0.17)
    b.kvadar(XL, XT, YT, YZ + 0.05, 0.0, POD - 0.05); b.kvadar(XL - 0.05, XT - 0.03, YT, YZ + 0.08, POD - 0.05, POD - 0.012)
    b.kvadar(XL + 0.3, XT - 0.03, YZ + 0.08, YZ + 0.43, -0.05, POD - 0.17)
    b.gotovo()
    b = Dio('podloga', M['zid'], C['unutra']); b.kvadar(XL + 0.1, XD - 0.1, YP + 0.1, YT - 0.1, 0, POD - 0.02); b.kvadar(XE + 0.1, XL + 0.1, YE0 + 0.1, YE1 - 0.1, 0, POD - 0.02)
    b.kvadar(XT + 0.1, XD - 0.1, YT - 0.1, YZ - 0.1, 0, POD - 0.02); b.kvadar(XG + 0.1, XD - 0.1, YG + 0.2, YP + 0.1, 0, 0.06); b.gotovo()
    p = Dio('pod', M['pod'], C['unutra'], 0.0010, seg=1)
    for (x0, x1, y0, y1) in ((XL + Z, XG + ZU, YP + Z, YT - Z), (XE + Z, XL + Z, YE0 + Z, YE1 - Z), (XG + ZU, XD - Z, 6.05, YT - Z), (XT + Z, XD - Z, YT - Z, YZ - Z)):
        y = y0
        while y < y1 - 0.01:
            x = x0 - rnd.random() * 1.5
            while x < x1 - 0.01:
                l = rnd.uniform(1.5, 2.3)
                if x + l > x0 + 0.02: p.kvadar(max(x, x0), min(x + l - 0.0012, x1), y, min(y + 0.188, y1), POD - 0.02, POD, (1, 0, 0))
                x += l
            y += 0.1895
    p.gotovo()

    # --- unutrašnji zidovi i plafon
    u = Dio('unutra', M['zid'], C['unutra'], spojeno=True)
    vr = lambda a, w=0.9: (a, a + w, POD, POD + 2.12)
    pz = VIS - 0.1
    zid(u, 'y', YP + Z, 5.95, 4.28, 4.28 + ZU, POD, pz, [])                       # kuhinja | toalet
    zid(u, 'y', YP + Z, 5.95, 5.72, 5.72 + ZU, POD, pz, [vr(4.7, 0.8)])           # toalet | ulaz
    zid(u, 'x', 4.28, XG + ZU, 5.95, 5.95 + ZU, POD, pz, [vr(6.25, 1.15)])        # ulaz | dnevna
    zid(u, 'y', YP + Z, 8.30, XG, XG + ZU, POD, pz, [vr(7.25)])                   # soba 7, garaža | hodnik
    zid(u, 'x', XG, XD - Z, 5.05, 5.05 + ZU, 0.02, pz)                            # garaža | soba 7
    zid(u, 'x', XG, XD - Z, 8.30, 8.30 + ZU, POD, pz)                             # soba 7 | hodnik, kupatilo
    zid(u, 'y', 8.55, YT - Z, 6.35, 6.35 + ZU, POD, pz)                           # dnevna | hodnik
    zid(u, 'x', 6.35, XD - Z, 9.95, 9.95 + ZU, POD, pz, [vr(6.95), vr(8.35)])     # hodnik | sobe 5 i 6
    zid(u, 'y', 8.30, 11.05, 9.60, 9.60 + ZU, POD, pz, [vr(8.7, 0.8)])            # hodnik | kupatilo
    zid(u, 'y', 9.95, YZ - Z, 8.20, 8.20 + ZU, POD, pz)                           # soba 5 | soba 6
    zid(u, 'x', 9.60, XD - Z, 11.0, 11.0 + ZU, POD, pz)                           # kupatilo | soba 6
    zid(u, 'x', XT, 6.47, YT - Z, YT - Z + ZU, POD, pz)
    u.gotovo()
    # unutrašnje lice spoljnih zidova
    t = Dio('plafon_unutra', M['zid'], C['unutra'], spojeno=True)
    t.kvadar(XL + 0.02, XD - 0.02, YP + 0.02, YZ - 0.02, pz, pz + 0.09, (1, 0, 0), 0.5); t.kvadar(XE + 0.02, XL + 0.02, YE0 + 0.02, YE1 - 0.02, pz, pz + 0.09, (1, 0, 0), 0.5)
    t.gotovo()

    # --- krov
    kr = Dio('crijep', M['krov'], C['krov'], 0.003, seg=1); st = Dio('streha', M['streha'], C['fasada'], spojeno=True)
    pl = Dio('podloga_krova', M['lim'], C['krov'])
    x0, x1, y0, y1 = XL - STR, XD + STR, YP - STR, YZ + STR; e = VIS + 0.20; xm = (x0 + x1) / 2; H = (x1 - x0) / 2 * math.tan(NAG); r = H / math.tan(NAGK)
    A, Bk, Ck, D = (x0, y0, e), (x1, y0, e), (x1, y1, e), (x0, y1, e); S0, S1 = (xm, y0 + r, e + H), (xm, y1 - r, e + H)
    for t in ((A, Bk, S0), (Bk, Ck, S1, S0), (Ck, D, S1), (D, A, S0, S1)): krovna_ravan(kr, pl, t)
    for a, b in ((A, S0), (Bk, S0), (Ck, S1), (D, S1), (S0, S1)): zaklapni(kr, (Vector(a) + Vector((0, 0, 0.03))), Vector(b) + Vector((0, 0, 0.03)))
    # krov erkera
    ex, ey0, ey1 = XE - STR, YE0 - STR + 0.05, YE1 + STR - 0.05; hw = (ey1 - ey0) / 2; h = hw * math.tan(NAG); ym = (ey0 + ey1) / 2; xs = ex + hw; xv = x0 + hw
    E = lambda x, y, z=0: (x, y, e + z)
    krovna_ravan(kr, pl, (E(ex, ey0), E(x0, ey0), E(xv, ym, h), E(xs, ym, h))); krovna_ravan(kr, pl, (E(x0, ey1), E(ex, ey1), E(xs, ym, h), E(xv, ym, h))); krovna_ravan(kr, pl, (E(ex, ey1), E(ex, ey0), E(xs, ym, h)))
    for a, b in ((E(ex, ey0, 0.03), E(xs, ym, h + 0.03)), (E(ex, ey1, 0.03), E(xs, ym, h + 0.03)), (E(xs, ym, h + 0.03), E(xv, ym, h + 0.03))): zaklapni(kr, a, b)
    kr.gotovo(); pl.gotovo()
    # streha: čelo i donja strana
    for (a0, a1, b0, b1) in ((x0, x1, y0, y1), (ex, x0 + 0.02, ey0, ey1)):
        st.kvadar(a0 + 0.02, a1 - 0.02, b0 + 0.02, b1 - 0.02, VIS - 0.0, VIS + 0.03, (1, 0, 0), 0.5)
        st.kvadar(a0, a1, b0, b0 + 0.03, VIS - 0.012, e - 0.05, (1, 0, 0), 0.5); st.kvadar(a0, a1, b1 - 0.03, b1, VIS - 0.012, e - 0.05, (1, 0, 0), 0.5)
        st.kvadar(a0, a0 + 0.03, b0, b1, VIS - 0.012, e - 0.05, (0, 1, 0), 0.5); st.kvadar(a1 - 0.03, a1, b0, b1, VIS - 0.012, e - 0.05, (0, 1, 0), 0.5)
    # ravan krov nad trijemom i garažom
    rx0, rx1, ry0, ry1 = 5.30, XD + 0.28, -0.55, YP + 0.05; zz0, zz1 = VIS - 0.05, VIS + 0.40
    st.kvadar(rx0, rx1, ry0, ry1, zz0, zz1, (1, 0, 0), 0.5); st.gotovo()
    q = Dio('sljunak_krova', M['sljunak'], C['krov']); q.kvadar(rx0 + 0.12, rx1 - 0.12, ry0 + 0.12, ry1, zz1 - 0.02, zz1 + 0.006, None, 0.5); q.gotovo()
    l = Dio('limovi', M['lim'], C['krov'], 0.003)
    l.kvadar(rx0 - 0.02, rx1 + 0.02, ry0 - 0.02, ry0 + 0.16, zz1, zz1 + 0.022); l.kvadar(rx0 - 0.02, rx0 + 0.16, ry0 - 0.02, ry1, zz1, zz1 + 0.022); l.kvadar(rx1 - 0.16, rx1 + 0.02, ry0 - 0.02, ry1, zz1, zz1 + 0.022)
    # oluci po strehi i odvodi
    def oluk(a, b, osa, f, sm):
        g = sorted((f, f + sm * 0.115)); q = (a, b, *g, e - 0.115, e - 0.005) if osa == 'x' else (*g, a, b, e - 0.115, e - 0.005); l.kvadar(*q, None, 0.5)
    oluk(x0 - 0.1, rx0 + 0.3, 'x', y0, -1); oluk(ey1 - 0.02, y1 + 0.1, 'y', x0, -1); oluk(y0 - 0.1, ey0 + 0.02, 'y', x0, -1); oluk(ex - 0.1, x0, 'x', ey0, -1); oluk(ex - 0.1, x0, 'x', ey1, 1); oluk(ey0 - 0.1, ey1 + 0.1, 'y', ex, -1)
    oluk(x0 - 0.1, x1 + 0.1, 'x', y1, 1); oluk(ry1, y1 + 0.1, 'y', x1, 1)
    for x, y in ((XL - 0.045, YP + 0.16), (XE - 0.045, YE1 - 0.16), (XD + 0.045, YZ - 0.2), (XD + 0.045, YP + 0.4), (XL - 0.045, YZ - 0.12)): l.kvadar(x - 0.04, x + 0.04, y - 0.04, y + 0.04, 0.05, VIS, None, 0.5)
    l.gotovo()

    # --- stolarija
    d = Dio('okviri', M['alu'], C['stolarija'], 0.0025); g = Dio('stakla', M['staklo'], C['stolarija'])
    okvir(d, g, 'x', KUH, YP, -1, 2); okvir(d, g, 'x', ERK_J, YE0, -1, 1, True); okvir(d, g, 'y', ERK_L, XE, -1, 2, True); okvir(d, g, 'x', ERK_S, YE1, 1, 1, True)
    okvir(d, g, 'x', TER, YT, 1, 3, True); okvir(d, g, 'y', SOBA5, XT, -1, 2, True)
    for o in DESNO: okvir(d, g, 'y', o, XD, 1, 1)
    for o in NAZAD: okvir(d, g, 'x', o, YZ, 1, 2)
    for osa, o, lice, sm in (('x', KUH, YP, -1), ('x', ULAZ, YP, -1), ('x', TER, YT, 1), ('y', SOBA5, XT, -1)):
        e = sorted((lice + sm * 0.045, lice - sm * 0.13)); a, bb, z0, z1 = o; k = 0.022
        for q in ((a - k, bb + k, z1 - 0.004, z1 + k), (a - k, a + 0.004, z0, z1), (bb - 0.004, bb + k, z0, z1)) + (((a - k, bb + k, z0 - k, z0 + 0.004),) if o is KUH else ()):
            d.kvadar(*((q[0], q[1], *e, q[2], q[3]) if osa == 'x' else (*e, q[0], q[1], q[2], q[3])), None, 0.5)
    # ulaz: krilo sa uspravnom drškom i bočno staklo
    a, bb, z0, z1 = ULAZ; c = YP + 0.09; k = 0.062; xk = a + 1.02
    for q in ((a, bb, z1 - k, z1), (a, a + k, z0, z1), (bb - k, bb, z0, z1), (xk, xk + 0.07, z0, z1), (xk, bb, z0, z0 + 0.05)): d.kvadar(q[0], q[1], c - 0.04, c + 0.04, q[2], q[3], None, 0.5)
    d.kvadar(a + k, xk, c - 0.03, c + 0.03, z0 + 0.008, z1 - k, None, 0.5)
    for zz in (0.55, 1.1, 1.65): d.kvadar(a + k + 0.12, xk - 0.2, c - 0.034, c - 0.028, z0 + zz, z0 + zz + 0.012, None, 0.5)
    g.kvadar(xk + 0.05, bb - 0.04, c - 0.006, c + 0.006, z0 + 0.03, z1 - 0.04, None, 0.5)
    h = Dio('rucka', M['crna'], C['stolarija'], 0.004); h.kvadar(xk - 0.13, xk - 0.095, c - 0.10, c - 0.065, z0 + 0.55, z0 + 1.75, None, 0.5)
    for zz in (0.75, 1.5): h.kvadar(xk - 0.125, xk - 0.10, c - 0.07, c - 0.02, z0 + zz, z0 + zz + 0.025, None, 0.5)
    h.gotovo()
    d.gotovo(); g.gotovo()
    # garažna vrata od pet sekcija
    a, bb, z0, z1 = GAR; gv = Dio('garazna_vrata', M['garaza'], C['stolarija'], 0.004); n = 5; w = (z1 - z0 - 0.05) / n
    for i in range(n):
        gv.kvadar(a + 0.05, bb - 0.05, YG + 0.11, YG + 0.15, z0 + i * w, z0 + (i + 1) * w - 0.005, (1, 0, 0), 0.5)
    for q in ((a, bb, z1 - 0.055, z1), (a, a + 0.055, z0, z1), (bb - 0.055, bb, z0, z1)): gv.kvadar(q[0], q[1], YG + 0.08, YG + 0.16, q[2], q[3], None, 0.5)
    gv.gotovo()

    # --- zidne lampe, svjetlo gore i dole
    lm = Dio('lampe', M['crna'], C['ostalo'], 0.004); sv = Dio('svjetla', M['sijalica'], C['ostalo'])
    for (x, y, sx, sy) in ((1.82, YP, 0, -1), (8.02, YG, 0, -1), (11.45, YG, 0, -1), (0.21, YE0, 0, -1), (XG - 0.022, 2.6, -1, 0), (XG - 0.022, 0.9, -1, 0)):
        cx, cy = x + sx * 0.055, y + sy * 0.055
        lm.kvadar(cx - 0.045, cx + 0.045, cy - 0.045, cy + 0.045, POD + 1.62, POD + 1.86)
        for zz in (POD + 1.614, POD + 1.861): sv.kvadar(cx - 0.03, cx + 0.03, cy - 0.03, cy + 0.03, zz, zz + 0.005)
    lm.gotovo(); sv.gotovo()

    # --- zavjese i nekoliko komada da se kroz staklo vidi stan, a ne praznina
    U = C['unutra']; zt = pz - 0.01
    platno(M, U, 'x', 0.32, 0.62, YE0 + Z + 0.10, POD, zt); platno(M, U, 'y', 6.06, 6.55, XE + Z + 0.10, POD, zt); platno(M, U, 'y', 7.85, 8.34, XE + Z + 0.10, POD, zt)
    platno(M, U, 'x', 1.70, 2.45, YT - Z - 0.12, POD, zt); platno(M, U, 'x', 4.35, 5.0, YT - Z - 0.12, POD, zt); platno(M, U, 'y', 11.7, 12.2, XT + Z + 0.1, POD, zt)
    for o in DESNO[:1] + DESNO[2:3]: platno(M, U, 'y', o[0] - 0.1, o[1] + 0.1, XD - Z - 0.1, POD, zt)
    for o in NAZAD: platno(M, U, 'x', o[0] - 0.1, o[0] + 0.42, YZ - Z - 0.1, POD, zt); platno(M, U, 'x', o[1] - 0.42, o[1] + 0.1, YZ - Z - 0.1, POD, zt)
    if namjesten: enterijer(M, U)
    else:
        n = Dio('komadi', M['namj'], U, 0.02); m = Dio('komadi_t', M['tamno'], U, 0.006)
        m.kvadar(XL + Z, 4.28, YP + Z, YP + Z + 0.62, POD + 0.1, POD + 0.90); m.kvadar(XL + Z, XL + Z + 2.4, YP + Z, YP + Z + 0.02, POD + 0.9, POD + 0.95)
        m.kvadar(0.95, 1.85, 6.35, 8.05, POD + 0.72, POD + 0.76); m.kvadar(1.2, 1.6, 6.9, 7.5, POD, POD + 0.72)
        for y in (6.55, 7.55): n.kvadar(0.45, 0.88, y, y + 0.45, POD + 0.42, POD + 0.48); n.kvadar(0.40, 0.45, y, y + 0.45, POD + 0.42, POD + 0.85); n.kvadar(1.95, 2.35, y, y + 0.45, POD + 0.42, POD + 0.48)
        n.kvadar(2.6, 4.8, 8.55, 9.45, POD + 0.12, POD + 0.44); n.kvadar(2.6, 4.8, 8.55, 8.75, POD + 0.44, POD + 0.82)
        n.gotovo(); m.gotovo()
    return C


def valjak(d, x, y, r, z0, z1, n=40, r1=None):
    r1 = r if r1 is None else r1; P = [(x + r * math.cos(2 * math.pi * k / n), y + r * math.sin(2 * math.pi * k / n), z0) for k in range(n)] + [(x + r1 * math.cos(2 * math.pi * k / n), y + r1 * math.sin(2 * math.pi * k / n), z1) for k in range(n)]
    d._komad(P, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(k, (k + 1) % n, (k + 1) % n + n, k + n) for k in range(n)], (0, 0, 1), 0.5)


def enterijer(M, U):
    """Namještaj kao jednostavni oblici u tačnim mjerama: vodič za slike i snimak kretanja. Raspored je isti za sve stilove."""
    B = {n: cist('v_' + n, b, 0.8) for n, b in (('front', (0.55, 0.47, 0.36)), ('ploca', (0.30, 0.29, 0.28)), ('sofa', (0.42, 0.40, 0.36)), ('jastuk', (0.60, 0.55, 0.47)), ('tepih', (0.66, 0.62, 0.55)), ('drvo', (0.36, 0.22, 0.12)), ('crno', (0.02, 0.02, 0.022)), ('biljka', (0.07, 0.15, 0.05)), ('slika', (0.45, 0.42, 0.36)), ('svjetlo', (0.9, 0.85, 0.72)))}
    D = {k: Dio('v_' + k, m, U, {'sofa': 0.06, 'jastuk': 0.05, 'front': 0.004}.get(k, 0.008), seg=3) for k, m in B.items()}
    k = lambda n, *a: D[n].kvadar(*a, None, 0.5); p = POD; xl, xr, yf, yb = XL + Z, 6.35, YP + Z, YT - Z
    # kuhinja u obliku slova U: ispod prozora, lijevo i visoki elementi desno
    def niz_x(x0, x1, y0, y1, z0, z1, n):
        for i in range(n): k('front', x0 + (x1 - x0) * i / n + 0.0015, x0 + (x1 - x0) * (i + 1) / n - 0.0015, y0, y1, z0, z1)
    def niz_y(x0, x1, y0, y1, z0, z1, n):
        for i in range(n): k('front', x0, x1, y0 + (y1 - y0) * i / n + 0.0015, y0 + (y1 - y0) * (i + 1) / n - 0.0015, z0, z1)
    niz_x(xl + 0.6, 3.66, yf, yf + 0.60, p + 0.1, p + 0.88, 2); niz_y(xl, xl + 0.60, yf + 0.62, 5.93, p + 0.1, p + 0.88, 3); k('ploca', xl, 3.66, yf, yf + 0.63, p + 0.88, p + 0.91); k('ploca', xl, xl + 0.63, yf + 0.63, 5.95, p + 0.88, p + 0.91)
    niz_y(3.66, 4.27, yf, 5.93, p + 0.1, p + 1.42, 3); niz_y(3.66, 4.27, yf, 5.93, p + 1.45, p + 2.45, 3); k('crno', 3.64, 3.66, yf + 0.72, yf + 1.28, p + 0.75, p + 1.35)
    k('crno', xl + 0.05, 4.2, yf + 0.05, yf + 0.5, p, p + 0.1); k('crno', xl + 0.05, xl + 0.5, yf + 0.5, 5.9, p, p + 0.1); k('crno', 3.72, 4.27, yf, 5.9, p, p + 0.1); k('crno', xl + 0.08, xl + 0.55, 4.75, 5.35, p + 0.91, p + 0.916)
    # trpezarija u erkeru
    tx, ty = 1.62, 7.2; k('drvo', tx - 0.98, tx + 0.98, ty - 0.46, ty + 0.46, p + 0.71, p + 0.745)
    for sx in (-0.6, 0.6): k('drvo', tx + sx - 0.05, tx + sx + 0.05, ty - 0.3, ty + 0.3, p, p + 0.71)
    for sx in (-0.62, 0.0, 0.62):
        for s in (-1, 1):
            cx, cy = tx + sx, ty + s * 0.66; k('jastuk', cx - 0.23, cx + 0.23, cy - 0.22, cy + 0.22, p + 0.41, p + 0.48); k('jastuk', cx - 0.23, cx + 0.23, cy + s * 0.19 - 0.03, cy + s * 0.19 + 0.03, p + 0.52, p + 0.80)
            for a in (-0.2, 0.2):
                for b in (-0.18, 0.18): k('crno', cx + a - 0.012, cx + a + 0.012, cy + b - 0.012, cy + b + 0.012, p, p + 0.42)
    for sx in (-0.45, 0.45): valjak(D['svjetlo'], tx + sx, ty, 0.17, p + 1.52, p + 1.74, r1=0.05); k('crno', tx + sx - 0.003, tx + sx + 0.003, ty - 0.003, ty + 0.003, p + 1.74, VIS - 0.1)
    # dnevna: ugaona garnitura uz lijevi zid, stočić, tepih, TV na desnom zidu
    k('tepih', 2.35, 5.35, 8.55, 10.72, p, p + 0.014)
    k('sofa', xl + 0.05, xl + 1.02, 8.50, 10.72, p + 0.10, p + 0.42); k('sofa', xl + 0.05, xl + 0.30, 8.50, 10.72, p + 0.42, p + 0.74); k('sofa', xl + 0.05, xl + 1.02, 8.38, 8.58, p + 0.10, p + 0.58); k('sofa', xl + 0.95, xl + 1.75, 9.88, 10.72, p + 0.10, p + 0.42)
    for a, b in ((8.66, 9.26), (9.32, 9.92), (9.98, 10.58)): k('jastuk', xl + 0.28, xl + 0.46, a, b, p + 0.44, p + 0.82)
    valjak(D['drvo'], 3.95, 9.35, 0.42, p + 0.30, p + 0.345); valjak(D['drvo'], 3.95, 9.35, 0.16, p + 0.014, p + 0.30); valjak(D['crno'], 4.45, 9.78, 0.27, p + 0.38, p + 0.41); valjak(D['crno'], 4.45, 9.78, 0.10, p + 0.014, p + 0.38)
    k('drvo', 5.94, xr - 0.005, 8.66, 10.70, p + 0.14, p + 0.48); k('crno', xr - 0.055, xr - 0.02, 8.98, 10.42, p + 0.88, p + 1.70)
    valjak(D['ploca'], 5.95, 10.72 - 0.0, 0.17, p, p + 0.34, r1=0.21); [valjak(D['biljka'], 5.95 + a, 10.70 + b, 0.05, p + 0.34, p + c, r1=0.26) for a, b, c in ((0, 0, 1.45), (-0.12, 0.03, 1.15), (0.08, -0.12, 1.0))]
    valjak(D['crno'], 1.98, 8.16, 0.14, p, p + 0.02); k('crno', 1.97, 1.99, 8.15, 8.17, p, p + 1.45); valjak(D['svjetlo'], 1.98, 8.16, 0.19, p + 1.42, p + 1.66, r1=0.12)
    k('slika', xl + 0.005, xl + 0.035, 9.05, 10.25, p + 1.18, p + 1.98)
    # fotelja kraj terase
    k('jastuk', 4.55, 5.25, 10.02, 10.02 + 0.0001, p, p + 0.0001)
    for d in D.values(): d.gotovo()


def ocisti():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rnd.seed(7)
    if 'cycles' not in bpy.context.preferences.addons: bpy.ops.preferences.addon_enable(module='cycles')


KAD = {   # pozicija, cilj, mm
    'dnevna': ((5.85, 6.45, POD + 1.42), (2.95, 9.85, POD + 1.02), 21),
    'dnevna_kraj': ((4.62, 7.70, POD + 1.42), (3.42, 11.2, POD + 1.10), 21),
    'ulaz_dnevna': ((6.75, 6.35, POD + 1.45), (2.6, 8.35, POD + 1.12), 21),
    'terasa_kraj': ((3.55, 7.70, POD + 1.42), (3.35, 11.6, POD + 1.15), 21),
    'ulica': ((-3.4, -16.8, 4.3), (6.15, 3.6, 2.05), 34),
    'oci': ((-2.6, -15.2, 1.75), (5.95, 3.4, 2.15), 34),
    'dvoriste': ((-5.5, 24.0, 1.8), (4.4, 10.4, 1.7), 31),
    'dron': ((-9.5, -15.5, 11.5), (6.0, 6.2, 1.4), 32),
}
SUNCE = Vector((-0.62, -0.62, 0.60)).normalized()     # pravac ka suncu, isti za kuću i za sliku naselja


def okolina():
    """Jednostavan plac, ulica i susjedne kuće. Služi kao vodič za sliku naselja i za sjenke i odsjaje."""
    c = col('OKOLINA'); m = lambda n, b, r=0.9: cist(n, b, r)
    T = {'trava': m('g_trava', (0.10, 0.17, 0.045)), 'ploca': m('g_ploca', (0.36, 0.35, 0.33)), 'put': m('g_put', (0.085, 0.085, 0.09)), 'trot': m('g_trot', (0.30, 0.295, 0.28)),
         'zid': m('g_zid', (0.62, 0.58, 0.50)), 'crijep': m('g_crijep', (0.30, 0.10, 0.055)), 'zivica': m('g_zivica', (0.045, 0.09, 0.03)), 'ograda': m('g_ograda', (0.05, 0.05, 0.055))}
    D = {k: Dio('ok_' + k, v, c) for k, v in T.items()}
    k = lambda n, *a: D[n].kvadar(*a, None, 0.5)
    k('trava', -90, 100, -7.0, 120, -0.5, 0.0); k('ploca', 7.95, 11.6, -7.0, 0.05, -0.2, 0.03); k('ploca', 5.56, 7.95, -1.6, 0.0, -0.2, 0.03)
    for i in range(5): k('ploca', 5.95, 7.35, -2.6 - i * 0.95, -1.9 - i * 0.95, -0.2, 0.03)
    k('trot', -90, 100, -8.6, -7.0, -0.5, 0.02); k('trot', -90, 100, -8.75, -8.6, -0.5, 0.04); k('put', -90, 100, -15.2, -8.75, -0.5, -0.09); k('trot', -90, 100, -40, -15.2, -0.5, 0.02)
    for x0, x1, y0, y1 in ((-5.0, -4.6, -6.6, 24), (15.4, 15.8, -6.6, 24), (-5, 15.8, 24, 24.4)): k('zivica', x0, x1, y0, y1, 0, 1.25)
    def susjed(x, y, w, d, h, kr, osa='x'):
        k('zid', x, x + w, y, y + d, 0, h); a = 0.5; H = (d if osa == 'x' else w) / 2 * 0.7
        if osa == 'x': P = [(y - a, h - 0.1), (y + d + a, h - 0.1), (y + d / 2, h + H)]; D['crijep'].profil(P, x - a, x + w + a, 0.5)
        else:
            p = [(x - a, y - a, h - 0.1), (x + w + a, y - a, h - 0.1), (x + w / 2, y - a, h + H)]; D['crijep']._komad(p + [(q[0], y + d + a, q[2]) for q in p], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], (0, 1, 0), 0.5)
    susjed(-19, 2, 10.5, 9, 5.6, 0); susjed(20, 1, 11, 9.5, 3.2, 0, 'y'); susjed(36, 3, 10, 9, 5.8, 0); susjed(-36, 4, 11, 9, 3.2, 0, 'y')
    susjed(-14, 32, 11, 9, 5.8, 0, 'y'); susjed(4, 34, 10, 9, 3.3, 0); susjed(21, 32, 10, 9, 5.8, 0); susjed(-32, 34, 10, 9, 3.2, 0); susjed(38, 36, 10, 9, 5.6, 0, 'y')
    # preko puta, iza kamere: da se u staklu vidi ulica
    for x in (-22, -6, 10, 27): susjed(x, -31, 10, 9, 5.6, 0, 'xy'[(x // 2) % 2])
    for d in D.values(): d.gotovo()


def svjetlo(jac=1.0, sunce=4.2):
    w = bpy.data.worlds.new('nebo'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; N, L = nt.nodes, nt.links; N.clear()
    t = N.new('ShaderNodeTexSky'); tipovi = [i.identifier for i in t.bl_rna.properties['sky_type'].enum_items]; t.sky_type = next(k for k in ('MULTIPLE_SCATTERING', 'NISHITA', 'SINGLE_SCATTERING') if k in tipovi)
    t.sun_disc = False; t.sun_elevation = math.asin(SUNCE.z); t.sun_rotation = math.atan2(SUNCE.x, SUNCE.y)
    b = N.new('ShaderNodeBackground'); b.inputs[1].default_value = 0.16 * jac; o = N.new('ShaderNodeOutputWorld'); L.new(t.outputs[0], b.inputs[0]); L.new(b.outputs[0], o.inputs[0])
    l = bpy.data.lights.new('sunce', 'SUN'); l.energy = sunce * jac; l.angle = math.radians(0.6); l.color = (1.0, 0.94, 0.85); q = bpy.data.objects.new('sunce', l); bpy.context.scene.collection.objects.link(q)
    q.rotation_euler = SUNCE.to_track_quat('Z', 'Y').to_euler()
