"""Copos em 3D para o site. Uso: python copos.py <cena> <largura> <altura> <amostras> <saida.png>"""
import math, random, sys
import bpy, bmesh
from mathutils import Vector, noise

scene_name, W, H, SAMPLES, OUT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
random.seed(7)

# ---------- materiais
def material(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree; n.nodes.clear()
    return m, n, n.nodes.new('ShaderNodeOutputMaterial')

def glass(name, ior=1.5, rough=0.0, tint=(1, 1, 1), absorb=None, density=0, bump=0, scale=8):
    m, n, out = material(name)
    g = n.nodes.new('ShaderNodeBsdfGlass'); g.inputs['IOR'].default_value = ior
    g.inputs['Roughness'].default_value = rough; g.inputs['Color'].default_value = (*tint, 1)
    n.links.new(g.outputs[0], out.inputs['Surface'])
    if absorb:
        v = n.nodes.new('ShaderNodeVolumeAbsorption'); v.inputs['Color'].default_value = (*absorb, 1)
        v.inputs['Density'].default_value = density; n.links.new(v.outputs[0], out.inputs['Volume'])
    if bump:
        t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 4
        b = n.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .02
        n.links.new(t.outputs[0], b.inputs['Height']); n.links.new(b.outputs[0], g.inputs['Normal'])
    return m

def solid(name, color, rough=.5, sss=0, bump=0, scale=60, metallic=0):
    m, n, out = material(name)
    p = n.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metallic
    if name == 'espuma': p.inputs['Emission Color'].default_value = (1, .88, .68, 1); p.inputs['Emission Strength'].default_value = .28
    if sss: p.inputs['Subsurface Weight'].default_value = sss; p.inputs['Subsurface Radius'].default_value = (.05, .04, .03)
    if bump:
        t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 6
        b = n.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .01
        n.links.new(t.outputs[0], b.inputs['Height']); n.links.new(b.outputs[0], p.inputs['Normal'])
    n.links.new(p.outputs[0], out.inputs['Surface'])
    return m

GLASS = glass('vidro')
ICE = glass('gelo', ior=1.31, bump=.35, scale=5)
WATER = glass('gota', ior=1.33)
FOAM = solid('espuma', (.93, .86, .72), .8, sss=.6, bump=.5, scale=90)

# ---------- geometria
def add(name, bm, mat, smooth=True, loc=(0, 0, 0), rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(name, me); ob.data.materials.append(mat); sc.collection.objects.link(ob)
    ob.location = loc; ob.rotation_euler = rot
    return ob

def dense(points, step=.012):
    out = []
    for (r0, z0), (r1, z1) in zip(points, points[1:]):
        k = max(1, int(math.hypot(r1 - r0, z1 - z0) / step))
        out += [(r0 + (r1 - r0) * i / k, z0 + (z1 - z0) * i / k) for i in range(k)]
    return out + [points[-1]]

def spline(points, steps=10):
    """Catmull-Rom: perfil suave a partir de poucos pontos."""
    p = [points[0], *points, points[-1]]; out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for i in range(steps):
            t = i / steps
            out.append(tuple(max(0, .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)) for k in (0, 1)))
    return out + [points[-1]]

def lathe(name, profile, mat, loc, seg=128, shape=None, square=0):
    """Gira o perfil. shape(ângulo, r, z, índice) devolve o raio; square arredonda para uma base quadrada."""
    bm = bmesh.new(); rings = []
    for i, (r, z) in enumerate(profile):
        if r < 1e-5: rings.append([bm.verts.new((0, 0, z))]); continue
        ring = []
        for s in range(seg):
            a = 2 * math.pi * s / seg; rr = shape(a, r, z, i) if shape else r
            if square: rr *= (abs(math.cos(a)) ** square + abs(math.sin(a)) ** square) ** (-1 / square)
            ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), z)))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for s in range(seg):
            t = (s + 1) % seg
            if len(a) == 1 and len(b) > 1: bm.faces.new((a[0], b[s], b[t]))
            elif len(b) == 1 and len(a) > 1: bm.faces.new((a[s], a[t], b[0]))
            elif len(a) > 1: bm.faces.new((a[s], a[t], b[t], b[s]))
    return add(name, bm, mat, loc=loc)

def ice(loc, size, rot):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=size)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=size * .13, segments=4, affect='EDGES', profile=.6)
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > size * .2], cuts=6, use_grid_fill=True)
    o = Vector((random.random() * 9, random.random() * 9, 0))
    for v in bm.verts: v.co += v.co.normalized() * noise.noise(v.co * (3 / size) * .6 + o) * size * .07
    return add('gelo', bm, ICE, loc=loc, rot=rot)

def drops(radius_at, z0, z1, count, loc, side=1.0):
    """Gotas de condensação na face voltada para a câmera."""
    bm = bmesh.new()
    for _ in range(count):
        a = random.uniform(-math.pi, 0); z = random.uniform(z0, z1); r = radius_at(z)
        s = random.choice([.004, .005, .006, .008, .011, .015]) * random.uniform(.7, 1.1)
        geom = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=s)['verts']
        n = Vector((math.cos(a), math.sin(a), 0))
        for v in geom:
            v.co -= n * v.co.dot(n) * .45
            v.co.z *= 1.3 if s > .01 else 1
            v.co += n * (r + s * .3) + Vector((0, 0, z))
    return add('gotas', bm, WATER, loc=loc)

def bubbles(count, rmax, z0, z1, loc):
    bm = bmesh.new()
    for _ in range(count):
        a = random.uniform(0, 6.283); r = rmax * math.sqrt(random.random()); s = random.uniform(.002, .006)
        geom = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=s)['verts']
        at = Vector((r * math.cos(a), r * math.sin(a), random.uniform(z0, z1)))
        for v in geom: v.co += at
    return add('bolhas', bm, glass('ar', ior=.75), loc=loc)

# ---------- copos
def tumbler(loc, color, level=.5, density=9, cubes=2, cut=True, k=1.0):
    R, HT = .43 * k, .98 * k
    n = 14
    def facets(a, r, z, i):
        if i >= outer or not cut: return r
        t = z / HT
        if t < .10 or t > .60: return r
        u = a * n / (2 * math.pi); v = (t - .10) * 3.6 * 1.0
        d = min(abs(((u + v) % 1) - .5), abs(((u - v) % 1) - .5))
        return r - max(0, .16 - d) * .16 * k * min(1, (t - .10) * 16, (.60 - t) * 16)
    out = dense([(0, 0), (R * .86, 0), (R * .93, .02 * k), (R * .95, .08 * k), (R, HT - .01)], .011); outer = len(out)
    inn = dense([(R - .012, HT), (R - .032 * k, HT - .012), (R * .88, .24 * k), (R * .78, .17 * k), (0, .155 * k)], .02)
    lathe('copo', out + inn, GLASS, loc, seg=336 if cut else 128, shape=facets)
    top = HT * level
    rr = lambda z: R * .88 + (R - .032 * k - R * .88) * (z - .24 * k) / (HT - .24 * k)
    liquid = [(0, .150 * k), (R * .785, .165 * k), (R * .888, .238 * k), (rr(top) + .006, top - .004), (rr(top) + .008, top + .006), (rr(top) - .02, top), (0, top)]
    lathe('bebida', dense(liquid, .03), glass('l' + str(loc), ior=1.36, absorb=color, density=density), loc)
    x, y, z = loc
    if cubes: ice((x - .10 * k, y - .03, z + top - .02 * k), .34 * k, (.35, .25, .5))
    if cubes > 1: ice((x + .15 * k, y + .08, z + top - .10 * k), .30 * k, (.9, .3, 1.1))
    if cubes > 2: ice((x + .02 * k, y - .02, z + top + .17 * k), .30 * k, (.2, .75, .2))

def beer(loc, shape, color, density=3.2, foam=.17, wet=700, k=1.0):
    pts = [(r * k, z * k) for r, z in shape]; prof = spline(pts, 14)
    HT = prof[-1][1]; wall = .022 * k
    def rad(z):
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            if z0 <= z <= z1 and z1 > z0: return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
        return prof[-1][0]
    base = .11 * k
    zs = [base + (HT - .008 - base) * i / 60 for i in range(61)]
    inner = [(rad(z) - wall, z) for z in reversed(zs)] + [(rad(base) * .6, base - .018), (0, base - .022)]
    lathe('copo', [(0, 0), (prof[0][0] * .9, 0)] + prof + inner, GLASS, loc)
    top = HT - foam * k
    zl = [base + (top - base) * i / 60 for i in range(61)]
    liq = [(0, base - .026), (rad(base) * .6, base - .022)] + [(rad(z) - wall + .005, z) for z in zl] + [(0, top)]
    lathe('cerveja', liq, glass('c' + str(loc), ior=1.34, absorb=color, density=density), loc)
    zf = [top - .012 + (HT + .035 * k - top) * i / 16 for i in range(17)]
    fo = [(0, top - .012)] + [(rad(min(z, HT)) - wall - .002, z) for z in zf]
    R = fo[-1][0]; fo += [(R * math.cos(t * math.pi / 2 / 12), zf[-1] + .075 * k * math.sin(t * math.pi / 2 / 12)) for t in range(1, 13)]
    lathe('espuma', fo, FOAM, loc, shape=lambda a, r, z, i: r + (noise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, z * 9))) * .02 * k if z > HT else 0))
    bubbles(260, rad(top) * .8, base + .03, top, loc)
    if wet: drops(rad, .1 * k, HT * .93, wet, loc)

def balloon(loc, color, density=.6, k=1.0, garnish='lima', cubes=3, level=.60, spl=None):
    bowl = spl or [(.028, .52), (.10, .55), (.30, .68), (.415, .90), (.40, 1.12), (.325, 1.36)]
    pts = [(r * k, z * k) for r, z in bowl]; prof = spline(pts, 14)
    out = [(0, 0), (.33 * k, 0), (.335 * k, .008), (.30 * k, .016), (.10 * k, .035 * k), (.034 * k, .08 * k), (.024 * k, .25 * k), (.024 * k, .46 * k)]
    HT = prof[-1][1]; wall = .013 * k
    def rad(z):
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            if z0 <= z <= z1 and z1 > z0: return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
        return prof[-1][0]
    base = prof[0][1] + .035 * k
    zs = [base + (HT - .004 - base) * i / 60 for i in range(61)]
    inner = [(max(.004, rad(z) - wall), z) for z in reversed(zs)] + [(0, base - .006)]
    lathe('taca', out + prof + inner, GLASS, loc)
    top = prof[0][1] + (HT - prof[0][1]) * level
    zl = [base + (top - base) * i / 60 for i in range(61)]
    liq = [(0, base - .009)] + [(max(.006, rad(z) - wall + .004), z) for z in zl] + [(0, top)]
    lathe('drinque', liq, glass('d' + str(loc), ior=1.34, absorb=color, density=density), loc)
    x, y, z = loc
    for i in range(cubes):
        a = i * 2.2 + .5; ice((x + .15 * k * math.cos(a), y + .13 * k * math.sin(a), top - (.03 + .10 * (i % 2)) * k), .25 * k, (a, a * .6, a * 1.7))
    if garnish: citrus((x + rad(HT) * .72, y - .10 * k, HT + .02 * k), .17 * k, (math.pi / 2 - .12, .15, .35), garnish)
    if cubes: bubbles(120, .2 * k, base + .1 * k, top, loc)

def citrus(loc, r, rot, kind='lima'):
    """Rodela: gomos irregulares com fibras, membrana fina e casca. O mesmo desenho faz a cor e o relevo."""
    import numpy as np
    n = 768; rng = np.random.default_rng(5)
    y, x = np.mgrid[-1:1:n * 1j, -1:1:n * 1j]; rad = np.hypot(x, y); ang = np.arctan2(y, x) % (2 * np.pi)
    cuts = np.sort((np.arange(10) + rng.uniform(-.17, .17, 10)) * 2 * np.pi / 10)
    k = np.searchsorted(cuts, ang) % 10; prev = cuts[k - 1]; width = (cuts[k] - prev) % (2 * np.pi); local = ((ang - prev) % (2 * np.pi))
    side = np.minimum(local, width - local) * rad                       # distância até a membrana
    edge = .905 + .02 * np.sin(k * 2.7) - .05 * np.exp(-side / .05)      # gomo arredondado nas pontas
    pulp_mask = np.clip((side - .011) / .02, 0, 1) * np.clip((edge - rad) / .02, 0, 1) * np.clip((rad - .07) / .03, 0, 1)
    coarse = np.asarray([[noise.noise(Vector((a, b, 0))) for a in np.linspace(0, 60, 192)] for b in np.linspace(0, 5, 96)])  # vesículas compridas, do centro para fora
    fib = coarse[(np.clip(rad, 0, 1) * 95).astype(int), (ang / (2 * np.pi) * 191).astype(int)]
    pulp, pith, peel = {'lima': ((.26, .42, .012), (.50, .60, .20), (.03, .13, .008)), 'laranja': ((.86, .15, .003), (.85, .42, .10), (.75, .13, .004))}[kind]
    shade = (.85 + .75 * fib) * (.75 + .45 * rad)
    img = np.ones((n, n, 4), np.float32); hgt = np.ones((n, n, 4), np.float32)
    rind = np.clip((rad - .955) / .02, 0, 1)
    for c in range(3):
        v = pulp[c] * shade * pulp_mask + pith[c] * (1 - pulp_mask); img[..., c] = np.clip(v * (1 - rind) + peel[c] * rind, 0, 1); hgt[..., c] = .5 + pulp_mask * (.12 + .5 * fib)
    m, t, out = material('rodela'); p = t.nodes.new('ShaderNodeBsdfPrincipled'); co = t.nodes.new('ShaderNodeTexCoord')
    def tex(name, data):
        im = bpy.data.images.new(name, n, n, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(data.ravel())
        tx = t.nodes.new('ShaderNodeTexImage'); tx.image = im; t.links.new(co.outputs['Generated'], tx.inputs[0]); return tx.outputs[0]
    t.links.new(tex('cor', img), p.inputs['Base Color'])
    b = t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .012; t.links.new(tex('relevo', hgt), b.inputs['Height']); t.links.new(b.outputs[0], p.inputs['Normal'])
    p.inputs['Roughness'].default_value = .22; p.inputs['Subsurface Weight'].default_value = .3; p.inputs['Subsurface Scale'].default_value = .05; p.inputs['Subsurface Radius'].default_value = (1, 1, .4)
    t.links.new(p.outputs[0], out.inputs['Surface'])
    h = r * .055; prof = [(0, -h), (r * .97, -h), (r, -h * .5), (r, h * .5), (r * .97, h), (0, h)]
    ob = lathe('rodela', prof, m, loc, shape=lambda a, q, z, i: q * (1 + .012 * math.sin(3 * a + 1) + .008 * math.sin(5 * a))); ob.rotation_euler = rot
    return ob

def bottle(name, loc, height, glow=.62):
    """Foto real do produto em pé na cena: some onde é transparente e reflete no balcão."""
    from pathlib import Path
    im = bpy.data.images.load(str(Path(__file__).resolve().parents[2] / 'assets/images/bebidas' / f'{name}.webp'))
    w, h = im.size; full = h; px = np_alpha_top(im); k = height / px; half = w * k / 2
    m, n, out = material(name); tx = n.nodes.new('ShaderNodeTexImage'); tx.image = im; tx.extension = 'CLIP'
    e = n.nodes.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = glow; t = n.nodes.new('ShaderNodeBsdfTransparent'); mix = n.nodes.new('ShaderNodeMixShader')
    n.links.new(tx.outputs['Color'], e.inputs['Color']); n.links.new(tx.outputs['Alpha'], mix.inputs['Fac'])
    n.links.new(t.outputs[0], mix.inputs[1]); n.links.new(e.outputs[0], mix.inputs[2]); n.links.new(mix.outputs[0], out.inputs['Surface'])
    me = bpy.data.meshes.new(name); me.from_pydata([(-half, 0, 0), (half, 0, 0), (half, 0, full * k), (-half, 0, full * k)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', c) for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    me.materials.append(m); ob = bpy.data.objects.new(name, me); ob.location = loc; sc.collection.objects.link(ob); ob.visible_shadow = False
    return ob

def np_alpha_top(im):
    """Altura real da garrafa na foto, em pixels."""
    import numpy as np
    w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a)
    return int(np.nonzero(a.reshape(h, w, 4)[..., 3].max(axis=1) > .1)[0].max()) + 1

# ---------- luz e câmera
def light(loc, target, size, power, color=(1, 1, 1), camera=False):
    d = bpy.data.lights.new('luz', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = size; d.energy = power; d.color = color
    o = bpy.data.objects.new('luz', d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = camera
    return o

def plate(x, y, w, z0, z1, power, color):
    """Luz suave atrás do copo: some nas bordas e só aparece através do vidro e do líquido."""
    m, n, out = material('placa'); e = n.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*color, 1)
    co = n.nodes.new('ShaderNodeTexCoord'); sep = n.nodes.new('ShaderNodeSeparateXYZ'); n.links.new(co.outputs['UV'], sep.inputs[0])
    parts = []
    for axis, curve in (('X', 1.5), ('Y', .8)):   # sen(pi u)^k: cheio no meio, zero na borda
        a = n.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = math.pi; n.links.new(sep.outputs[axis], a.inputs[0])
        b = n.nodes.new('ShaderNodeMath'); b.operation = 'SINE'; n.links.new(a.outputs[0], b.inputs[0])
        c = n.nodes.new('ShaderNodeMath'); c.operation = 'POWER'; c.inputs[1].default_value = curve; c.use_clamp = True; n.links.new(b.outputs[0], c.inputs[0]); parts.append(c)
    f = n.nodes.new('ShaderNodeMath'); f.operation = 'MULTIPLY'; n.links.new(parts[0].outputs[0], f.inputs[0]); n.links.new(parts[1].outputs[0], f.inputs[1])
    g = n.nodes.new('ShaderNodeMath'); g.operation = 'MULTIPLY'; g.inputs[1].default_value = power * BACK; n.links.new(f.outputs[0], g.inputs[0])
    n.links.new(g.outputs[0], e.inputs['Strength']); n.links.new(e.outputs[0], out.inputs['Surface'])
    w *= 1.5; pad = (z1 - z0) * .18
    me = bpy.data.meshes.new('placa'); me.from_pydata([(-w / 2, 0, z0 - pad), (w / 2, 0, z0 - pad), (w / 2, 0, z1 + pad), (-w / 2, 0, z1 + pad)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[k], 'uv', c) for k, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    o = bpy.data.objects.new('placa', me); me.materials.append(m); o.location = (x, y + .62, 0); sc.collection.objects.link(o)
    o.visible_camera = o.visible_glossy = o.visible_diffuse = o.visible_shadow = False

def unlink_floor(o):
    if 'sem_balcao' not in bpy.data.collections:
        c = bpy.data.collections.new('sem_balcao'); c.objects.link(bpy.data.objects['balcao'])
        c.collection_objects[0].light_linking.link_state = 'EXCLUDE'
    o.light_linking.receiver_collection = bpy.data.collections['sem_balcao']

def camera(loc, target, lens, focus=None, fstop=4):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens
    if focus: c.dof.use_dof = True; c.dof.focus_distance = (Vector(focus) - Vector(loc)).length; c.dof.aperture_fstop = fstop
    sc.camera = o

bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=30)
add('balcao', bm, solid('balcao', (.006, .005, .005), .13, bump=.03, scale=30))
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (.002, .0018, .0016, 1)

AMBER, GOLD, CLEAR, PINK = (.97, .66, .17), (.98, .80, .08), (.93, .97, .99), (.98, .20, .22)
PINT = [(.27, 0), (.275, .03), (.285, .25), (.32, .70), (.375, 1.05), (.385, 1.16), (.375, 1.30)]
WEIZEN = [(.24, 0), (.25, .03), (.215, .18), (.225, .45), (.29, .95), (.345, 1.35), (.335, 1.58), (.305, 1.80)]

BACK = .19
WARM, COOL = (1, .74, .45), (.80, .95, 1)
SHOT = [(.17, 0), (.175, .02), (.185, .20), (.225, .62)]
CORDIAL = [(.026, .55), (.07, .58), (.17, .72), (.205, .95), (.20, 1.15)]
MARTINI = [(.024, .72), (.05, .75), (.26, .98), (.47, 1.24)]

def studio(x=0, span=2.3, front=1.0):
    """Campo escuro: duas faixas de luz desenham a borda do vidro."""
    for side, power in ((-1, 95), (1, 75)):
        unlink_floor(light((x + side * span, .5, 1.5), (x, 0, .7), (.45, 3.2), power, (1, .93, .85)))
    light((x, -.6, 3.6), (x, 0, .4), (1.8, .8), 40 * front, (1, .95, .88))
    unlink_floor(light((x - 1.2, -5, 3.2), (x, 0, .8), (1.2, 1.2), 60 * front, (1, .92, .82)))

def shot(loc, color, density, level=.8):
    pts = [p for p in SHOT]; out = dense(pts, .02); base = .11
    rad = lambda z: .175 + .05 * z / .62
    inner = [(rad(z) - .018, z) for z in (.615, .5, .4, .3, .2, .13)] + [(.10, base), (0, base)]
    lathe('copinho', dense([(0, 0), (.165, 0)], .05) + out + inner, GLASS, loc, seg=96)
    top = .62 * level; zs = [.128 + (top - .128) * i / 12 for i in range(13)]
    lathe('dose', [(0, base - .004), (.10, base - .003)] + [(rad(z) - .013, z) for z in zs] + [(0, top)], glass('s' + str(loc), ior=1.36, absorb=color, density=density), loc, seg=96)
    drops(rad, .1, .58, 220, loc)

if scene_name == 'whisky':
    bottle('black-label', (.50, .7, 0), 1.75)
    tumbler((-.30, -.2, 0), AMBER, .50, 6, 3)
    plate(-.30, -.2, .74, .10, .56, 9, WARM)
    ice((.42, -.75, .11), .24, (0, 0, .6)); studio()
    camera((0, -5.6, 1.05), (.10, 0, .78), 78, (-.28, -.6, .5), 2.8)
elif scene_name == 'cerveja':
    bottle('polar-litro', (.98, 1.0, 0), 2.35)
    beer((-.38, .3, 0), WEIZEN, GOLD, 2.8); beer((.40, -.25, 0), PINT, (.96, .71, .05), 4.2)
    plate(-.38, .3, .5, .12, 1.55, 12, WARM); plate(.40, -.25, .6, .12, 1.12, 11, WARM); studio(front=1.6)
    camera((.25, -6.8, 1.25), (.27, 0, 1.0), 86, (.3, -.55, .8), 4)
elif scene_name == 'gin':
    bottle('tanqueray-london-dry', (-.62, 1.0, 0), 1.85)
    balloon((.05, 0, 0), CLEAR, .4); citrus((-.58, -.45, .168), .17, (math.pi / 2 - .1, 0, .45)); citrus((-.36, -.62, .02), .17, (0, 0, .4))
    plate(.05, 0, .55, .66, 1.05, 3, (.90, 1, .84)); studio(front=1.4)
    camera((0, -6.2, 1.15), (-.10, 0, .86), 92, (0, -.3, .9), 4)
elif scene_name == 'vodka':
    bottle('smirnoff', (-.30, 1.1, 0), 1.45); bottle('ciroc-snap-frost', (.32, 1.2, 0), 1.55)
    for x, y in ((-.55, .25), (0, -.15), (.55, .3)): shot((x, y, 0), CLEAR, .3); plate(x, y, .20, .16, .44, 5, COOL)
    for x, y, z, k, a in ((.36, -.65, .11, .24, .9), (-.36, -.75, .09, .19, .2)): ice((x, y, z), k, (0, 0, a))
    studio(); camera((0, -5.2, 1.0), (0, 0, .62), 84, (0, -.3, .4), 3)
elif scene_name == 'licor':
    bottle('licor-43', (.02, 1.0, 0), 1.75)
    balloon((-.32, -.1, 0), PINK, 5, cubes=0, garnish=None, level=.72, spl=CORDIAL); balloon((.40, .25, 0), AMBER, 6, cubes=0, garnish='laranja', level=.70, spl=MARTINI)
    plate(-.32, -.1, .24, .62, .98, 4, (1, .8, .75)); plate(.40, .25, .42, .80, 1.02, 6, WARM); studio(front=1.3)
    camera((0, -6.0, 1.1), (.04, 0, .80), 94, (-.2, -.2, .8), 3.5)
elif scene_name == 'fruta':
    citrus((-.25, 0, .2), .2, (math.pi / 2 - .1, 0, .3)); citrus((.25, 0, .2), .2, (math.pi / 2 - .1, 0, -.3), 'laranja'); studio(); camera((0, -3, .4), (0, 0, .2), 90)
elif scene_name == 'abertura':
    bottle('polar-litro', (-.26, 1.4, 0), 2.35); bottle('black-label', (.50, 1.5, 0), 1.95); bottle('tanqueray-london-dry', (1.10, 1.4, 0), 1.85)
    beer((-.62, .35, 0), WEIZEN, GOLD, 2.8); beer((.02, -.1, 0), PINT, (.96, .71, .05), 4.2); tumbler((.78, -.35, 0), AMBER, .50, 6, 3); balloon((1.42, .55, 0), CLEAR, .4)
    plate(-.62, .35, .5, .12, 1.55, 12, WARM); plate(.02, -.1, .6, .12, 1.12, 11, WARM); plate(.78, -.35, .74, .10, .56, 9, WARM); plate(1.42, .55, .55, .66, 1.05, 3, (.90, 1, .84))
    ice((.38, -.95, .10), .22, (0, 0, .5))
    studio(.4, 2.9, 1.7); camera((.4, -8.2, 1.3), (.4, 0, 1.0), 82, (.4, -.4, .8), 4)

r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = SAMPLES; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
c.max_bounces = 24; c.transmission_bounces = 24; c.glossy_bounces = 8; c.volume_bounces = 1; c.transparent_max_bounces = 16
c.caustics_reflective = False; c.caustics_refractive = True; c.blur_glossy = .8; c.sample_clamp_indirect = 6
c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
sc.view_settings.view_transform = 'Khronos PBR Neutral'
r.image_settings.file_format = 'PNG'; r.filepath = OUT; bpy.ops.render.render(write_still=True)
