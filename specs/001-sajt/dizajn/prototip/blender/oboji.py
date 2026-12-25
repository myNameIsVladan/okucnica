# python oboji.py <slika> <maska> <izlaz> fasada=.. obloga=.. krov=.. stolarija=.. : ista računica kao kasnije u pregledaču
import sys; import numpy as np; from PIL import Image
lin = lambda v: np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4); sr = lambda v: np.where(v <= 0.0031308, v * 12.92, 1.055 * np.clip(v, 0, None) ** (1 / 2.4) - 0.055)
P = dict(a.split('=') for a in sys.argv[4:]); I = lin(np.asarray(Image.open(sys.argv[1]).convert('RGB'), float) / 255); m = np.asarray(Image.open(sys.argv[2]), float) / 255
Y = (I * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
# (množilac, zasićenje osnove, pojačanje kontrasta oko srednje vrijednosti)
F = {'bijela': None, 'pijesak': ((0.80, 0.66, 0.49), 1), 'siva': ((0.47, 0.48, 0.49), 1), 'terakota': ((0.62, 0.31, 0.20), 1), 'maslina': ((0.36, 0.38, 0.27), 1), 'grafit': ((0.13, 0.135, 0.145), 1)}
O = {'hrast': None, 'orah': ((0.36, 0.27, 0.23), 0.95), 'siva': ((0.62, 0.66, 0.70), 0.12), 'crna': ((0.10, 0.10, 0.11), 0.25)}
K = {'antracit': None, 'crvena': ((8.2, 2.7, 1.55), 0.0), 'smedja': ((3.1, 1.95, 1.35), 0.0), 'siva': ((3.6, 3.7, 3.9), 0.0)}
S = {'antracit': None, 'bijela': ((0.60, 0.585, 0.56), 0.0), 'orah': ((0.17, 0.082, 0.043), 0.0)}      # boja pri srednjem svjetlu; sjenčenje se ublažava
out = I.copy()
for k, T, w in (('fasada', F, m[..., 0:1]), ('obloga', O, m[..., 1:2]), ('krov', K, m[..., 2:3]), ('stolarija', S, 1 - m[..., 3:4])):
    t = T[P.get(k, list(T)[0])]
    if t and k == 'stolarija': out += w * (np.clip(Y / 0.036, 0.05, 12) ** 0.38 * t[0] - I)
    elif t: out += w * ((Y + (I - Y) * t[1]) * t[0] - I)
Image.fromarray((np.clip(sr(np.clip(out, 0, 1)), 0, 1) * 255 + .5).astype('uint8')).save(sys.argv[3])
