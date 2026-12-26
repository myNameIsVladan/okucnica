# blender -b --factory-startup -P izvezi.py -- <izlaz.glb> [uzoraka] : model za pregledač.
# U boju tjemena se upisuje meko svjetlo neba i odbijeno svjetlo (rgb) i ton svakog komada (a). Direktno sunce računa pregledač.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
exec(f"from {os.environ.get('KUCA', 'lipa')} import *")
from memorija import straza, javi
import bmesh, time
arg = sys.argv[sys.argv.index('--') + 1:]; UZ = int(arg[1]) if len(arg) > 1 else 128; NORMA = 2.6
straza(330); ocisti(); M = materijali(); kuca(M); okolina(); svjetlo()
for o in [o for o in bpy.data.objects if o.name.startswith(('podloga', 'komadi', 'pod')) and o.name != 'podloga_krova']: bpy.data.objects.remove(o)
for o in list(bpy.data.collections['OKOLINA'].objects): bpy.data.objects.remove(o)        # okolina je fotografija; put, živica i komšije bi ostavili mrlje na travnjaku
# travnjak koji ide sa modelom (da i na tlu bude mekane sjenke uz kuću)
me = bpy.data.meshes.new('tlo'); n = 56; R = 28.0; cx, cy = globals().get('SREDINA', (6.0, 5.5)); k = lambda i: (abs(2 * i / n - 1) ** 1.35) * (1 if i > n / 2 else -1) * R
me.from_pydata([(cx + k(i), cy + k(j), 0.004) for j in range(n + 1) for i in range(n + 1)], [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)])
T = bpy.data.objects.new('tlo', me); bpy.data.collections['KUCA'].objects.link(T); me.materials.append(cist('tlo', (0.10, 0.17, 0.045), 0.95)); me.uv_layers.new(name='UVMap'); me.attributes.new('ton', 'FLOAT', 'FACE')
CEL = {'fasada': 0.24, 'streha': 0.17, 'obloga': 0.35, 'zid': 0.6, 'krov': 9, 'kamen': 9, 'beton': 0.35, 'garaza': 0.4, 'lim': 0.8, 'alu': 0.8}
po = {}; nas = [o for o in bpy.data.collections['KUCA'].all_objects if o.type == 'MESH']
for o in nas:
    o.modifiers.clear(); me = o.data; ime = me.materials[0].name; c = CEL.get(ime)
    if c and c < 5:                                            # sitnija mreža, da meko svjetlo ima gdje da se upiše
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])      # zabat: bez trouglova nema tačaka u sredini
        for _ in range(7):
            e = [x for x in bm.edges if x.calc_length() > c * 1.5]
            if not e: break
            bmesh.ops.subdivide_edges(bm, edges=e, cuts=1, use_grid_fill=True)
        bm.to_mesh(me); bm.free()
    a = me.attributes.get('ton'); v = [0.0] * len(me.polygons); a.data.foreach_get('value', v) if a and a.domain == 'FACE' else None
    r = {'krov': 0.20, 'obloga': 0.30, 'kamen': 0.42}.get(ime, 0); t = me.attributes.new('tonc', 'FLOAT', 'CORNER'); q = [1.0] * len(me.loops)
    for p in me.polygons:
        p.use_smooth = o.name.startswith('zavjesa')
        for li in p.loop_indices: q[li] = 1 - r * v[p.index]
    t.data.foreach_set('value', q); po.setdefault(ime, []).append(o)
G = {}
for ime, l in po.items():
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in l]; bpy.context.view_layer.objects.active = l[0]
    if len(l) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = ime; G[ime] = o; o.data.color_attributes.new('Boja', 'FLOAT_COLOR', 'CORNER')
print('TJEMENA', {k: len(o.data.loops) for k, o in G.items()}, flush=True); javi('spremno')
s = bpy.context.scene; podesi(64, 64, UZ); s.cycles.use_adaptive_sampling = False; s.cycles.device = 'CPU'; s.render.threads_mode = 'FIXED'; s.render.threads = 6; s.render.bake.target = 'VERTEX_COLORS'; s.render.bake.use_clear = True
sun = bpy.data.objects['sunce']; PECI = [k for k in G if k not in ('staklo', 'sijalica', 'crna')]
import array
KES = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'renderi', f"peceno_{os.environ.get('KUCA', '') + '_' if 'KUCA' in os.environ else ''}{UZ}"); os.makedirs(KES, exist_ok=True)      # međurezultat, da prekid ne vraća na početak
def peci(filtri):
    r = {}
    for k in PECI:
        o = G[k]; f = os.path.join(KES, f'{next(iter(filtri))}_{k}.bin'); n4 = 4 * len(o.data.loops)
        if os.path.exists(f) and os.path.getsize(f) == 4 * n4: b = array.array('f'); b.fromfile(open(f, 'rb'), n4); r[k] = b; continue
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; o.data.color_attributes.active_color = o.data.color_attributes['Boja']
        t0 = time.time(); bpy.ops.object.bake(type='DIFFUSE', pass_filter=filtri, target='VERTEX_COLORS'); b = array.array('f', [0.0]) * (4 * len(o.data.loops)); o.data.color_attributes['Boja'].data.foreach_get('color', b); r[k] = b; b.tofile(open(f, 'wb')); print('PECENO', k, f'{time.time() - t0:.0f}s', flush=True)
    return r
odb = peci({'INDIRECT'}); sun.hide_render = True; neb = peci({'DIRECT'})
def osvijetli(o, c):
    """Tačke uvučene u krov ili dasku su potpuno u mraku; svjetlo uzimaju od osvijetljenih tačaka iste ravni."""
    me = o.data; mrak = lambda i: c[4 * i] + c[4 * i + 1] + c[4 * i + 2] < 0.12; kljuc = {}
    for p in me.polygons:
        n = tuple(round(x, 1) for x in p.normal)
        for li in p.loop_indices: kljuc[li] = (me.loops[li].vertex_index, n)
    for _ in range(5):
        zbir = {}
        for p in me.polygons:
            t = [i for i in p.loop_indices if mrak(i)]; v = [i for i in p.loop_indices if not mrak(i)]
            if t and v:
                b = [sum(c[4 * i + j] for i in v) / len(v) for j in range(3)]
                for i in t: q = zbir.setdefault(kljuc[i], [0, 0, 0, 0]); q[:] = [q[0] + b[0], q[1] + b[1], q[2] + b[2], q[3] + 1]
        if not zbir: break
        for i, k in kljuc.items():
            q = zbir.get(k)
            if q and mrak(i):
                for j in range(3): c[4 * i + j] = 0.85 * q[j] / q[3]
vrh = 0
for k, o in G.items():
    m = len(o.data.loops); t = array.array('f', [0.0]) * m; o.data.attributes['tonc'].data.foreach_get('value', t); c = array.array('f', [1.0]) * (4 * m)
    if k in PECI:
        a, b = odb[k], neb[k]
        for i in range(m):
            for j in range(3): x = (a[4 * i + j] + b[4 * i + j]) / NORMA; vrh = max(vrh, x); c[4 * i + j] = min(1, x)
    if k in ('fasada', 'streha', 'obloga'): osvijetli(o, c)
    for i in range(m): c[4 * i + 3] = t[i]
    o.data.color_attributes['Boja'].data.foreach_set('color', c)
    for n in ('ton', 'tonc'):
        if n in o.data.attributes: o.data.attributes.remove(o.data.attributes[n])
print('NAJVECE', round(vrh, 2))
for m in bpy.data.materials:
    if m.node_tree: m.node_tree.nodes.clear(); p = m.node_tree.nodes.new('ShaderNodeBsdfPrincipled'); q = m.node_tree.nodes.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(p.outputs[0], q.inputs[0])
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in G.values()]
bpy.ops.export_scene.gltf(filepath=os.path.abspath(arg[0]), use_selection=True, export_format='GLB', export_materials='EXPORT', export_vertex_color='ACTIVE', export_yup=True, export_apply=False, export_animations=False, export_cameras=False, export_lights=False)
print('GLB', os.path.getsize(arg[0]) // 1024, 'KB', flush=True)
