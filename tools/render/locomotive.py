"""Cena 3D da locomotiva 417 (Blender Cycles, sem interface).

Preparo:   pip install bpy fonttools brotli
Uso:       python tools/render/locomotive.py <saida> <vista> <quadros> <largura> <altura> <amostras> <total>

Vistas:    d  abertura na horizontal    m  abertura na vertical    s  pecas laterais do trem
Quadros do site:
    python tools/render/locomotive.py /tmp/render/desktop d 0 1920 1080 48 36
    python tools/render/locomotive.py /tmp/render/desktop d 1,2,...,35 1280 720 12 36
    python tools/render/locomotive.py /tmp/render/mobile m 0 900 1600 24 30
    python tools/render/locomotive.py /tmp/render/mobile m 1,2,...,29 640 1138 12 30
    python tools/render/locomotive.py /tmp/render/side s 0 1 1 48 1
Depois:    tools/render/export.sh /tmp/render && node tools/render/stills.js

Com <amostras> = 0 nao renderiza: imprime a posicao do farol de cada quadro, que alimenta
data/hero-lamp-path.js.

Unidades em metros. A frente da maquina aponta para -Y; Z e R sao o centro e o raio da caldeira.
"""

import math
import random
import sys
import tempfile
from pathlib import Path

import bpy
from fontTools.ttLib import TTFont
from mathutils import Vector

out, mode, frames, W, H, SPP = (
    sys.argv[1],
    sys.argv[2],
    sys.argv[3],
    int(sys.argv[4]),
    int(sys.argv[5]),
    int(sys.argv[6]),
)
TOTAL = int(sys.argv[7]) if len(sys.argv) > 7 else 48
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
C = S.collection.objects


def mat(name, col, metal=1, rough=0.35, bump=0, scale=30, var=0.0, coat=0, emit=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes
    l = m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    if emit:
        b.inputs['Emission Color'].default_value = (*col, 1)
        b.inputs['Emission Strength'].default_value = emit
    if bump or var:
        tc = n.new('ShaderNodeTexCoord')
        ns = n.new('ShaderNodeTexNoise')
        ns.inputs['Scale'].default_value = scale
        ns.inputs['Detail'].default_value = 6
        l.new(tc.outputs['Object'], ns.inputs['Vector'])
        if bump:
            bp = n.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = bump
            bp.inputs['Distance'].default_value = 0.02
            l.new(ns.outputs[0], bp.inputs['Height'])
            l.new(bp.outputs[0], b.inputs['Normal'])
        if var:
            n2 = n.new('ShaderNodeTexNoise')
            n2.inputs['Scale'].default_value = 2.3
            n2.inputs['Detail'].default_value = 8
            l.new(tc.outputs['Object'], n2.inputs['Vector'])
            r = n.new('ShaderNodeMapRange')
            r.inputs['From Min'].default_value = 0.3
            r.inputs['From Max'].default_value = 0.7
            r.inputs['To Min'].default_value = max(0.05, rough - var)
            r.inputs['To Max'].default_value = rough + var
            l.new(n2.outputs[0], r.inputs['Value'])
            l.new(r.outputs[0], b.inputs['Roughness'])
    return m


BLACK = mat('black', (0.012, 0.012, 0.013), 0.55, 0.3, 0.12, 40, 0.16, 0.4)
IRON = mat('iron', (0.05, 0.048, 0.046), 1, 0.45, 0.3, 60, 0.15)
STEEL = mat('steel', (0.42, 0.40, 0.38), 1, 0.25, 0.06, 80, 0.1)
BRASS = mat('brass', (0.80, 0.47, 0.17), 1, 0.2, 0.04, 50, 0.1)
COPPER = mat('copper', (0.62, 0.25, 0.12), 1, 0.27, 0.06, 30, 0.13)
RED = mat('red', (0.30, 0.018, 0.014), 0, 0.35, 0.08, 50, 0.1, 0.6)
WOOD = mat('wood', (0.045, 0.026, 0.017), 0, 0.75, 0.6, 18, 0.1)
STONE = mat('stone', (0.05, 0.046, 0.042), 0, 0.85, 0.7, 8, 0.1)
GROUND = mat('ground', (0.05, 0.046, 0.042), 0, 0.85, 0.7, 8, 0.1)
_n = GROUND.node_tree.nodes
_l = GROUND.node_tree.links
_g = _n.new('ShaderNodeNewGeometry')
_v = _n.new('ShaderNodeVectorMath')
_v.operation = 'LENGTH'
_l.new(_g.outputs['Position'], _v.inputs[0])
_r = _n.new('ShaderNodeMapRange')
_r.inputs['From Min'].default_value = 4
_r.inputs['From Max'].default_value = 15
_r.inputs['To Min'].default_value = 1
_r.inputs['To Max'].default_value = 0
_r.interpolation_type = 'SMOOTHSTEP'
_l.new(_v.outputs['Value'], _r.inputs[0])
_l.new(_r.outputs[0], _n['Principled BSDF'].inputs['Alpha'])
CREAM = mat('cream', (0.75, 0.62, 0.42), 0, 0.4)
LAMP = mat('lamp', (1, 0.62, 0.26), 0, 0.3, emit=1)


def load_font():
    # O Blender nao le woff2: converte a Bodoni do site para TTF em uma pasta temporaria.
    source = Path(__file__).parents[2] / 'assets/fonts/bodoni-moda-cut12.woff2'
    target = Path(tempfile.mkdtemp()) / 'bodoni.ttf'
    font = TTFont(source)
    font.flavor = None
    font.save(target)
    return bpy.data.fonts.load(str(target))


def fin(o, m, bev=0, smooth=True):
    o.data.materials.append(m)
    if smooth:
        bpy.ops.object.shade_smooth_by_angle(angle=0.6)
    if bev:
        b = o.modifiers.new('b', 'BEVEL')
        b.width = bev
        b.segments = 3
        b.limit_method = 'ANGLE'
    return o


# eixo Y negativo = frente da locomotiva (para a camera)
def cyl(p, r, d, m, ax='Y', v=64, bev=0, r2=None):
    rot = {'Y': (math.pi / 2, 0, 0), 'X': (0, math.pi / 2, 0), 'Z': (0, 0, 0)}[ax]
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, vertices=v, location=p, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=d, vertices=v, location=p, rotation=rot)
    return fin(bpy.context.object, m, bev)


def box(p, s, m, bev=0.012, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot)
    o = bpy.context.object
    o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False)
    return fin(o, m, bev, False)


def tor(p, R, r, m, ax='Y', seg=96):
    rot = {'Y': (math.pi / 2, 0, 0), 'X': (0, math.pi / 2, 0), 'Z': (0, 0, 0)}[ax]
    bpy.ops.mesh.primitive_torus_add(
        major_radius=R, minor_radius=r, major_segments=seg, minor_segments=16, location=p, rotation=rot
    )
    return fin(bpy.context.object, m)


def sph(p, r, m, s=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, segments=32, ring_count=16)
    o = bpy.context.object
    o.scale = s
    return fin(o, m)


def lathe(prof, p, m, ax='Z', v=96):
    me = bpy.data.meshes.new('l')
    vs = []
    fs = []
    n = len(prof)
    for i in range(v):
        a = 2 * math.pi * i / v
        for r, z in prof:
            vs.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(v):
        j = (i + 1) % v
        for k in range(n - 1):
            fs.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    me.from_pydata(vs, [], fs)
    o = bpy.data.objects.new('l', me)
    C.link(o)
    o.location = p
    if ax == 'Y':
        o.rotation_euler = (math.pi / 2, 0, 0)
    me.materials.append(m)
    me.shade_smooth()
    return o


def rod(a, b, r, m):
    a, b = Vector(a), Vector(b)
    d = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, vertices=20, location=(a + b) / 2)
    o = bpy.context.object
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    return fin(o, m)


_riv = None


def rivet(p, r, m, n=(0, -1, 0)):
    global _riv
    if _riv is None:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=12, ring_count=8)
        _riv = bpy.context.object.data
        _riv.shade_smooth()
        bpy.context.object.hide_render = True
    o = bpy.data.objects.new('r', _riv)
    C.link(o)
    o.location = p
    o.scale = (r, r, r)
    if not _riv.materials:
        _riv.materials.append(None)
    o.material_slots[0].link = 'OBJECT'
    o.material_slots[0].material = m


Z = 2.45
R = 1.0  # centro e raio da caldeira
# caldeira
cyl((0, 3.6, Z), R * 0.97, 7.2, BLACK, v=128)
cyl((0, 0.35, Z), R * 1.03, 1.1, BLACK, v=128, bev=0.03)
for y in (1.0, 2.3, 3.7, 5.1):
    tor((0, y, Z), R * 0.985, 0.03, BRASS)
# frente da caixa de fumaca
tor((0, -0.2, Z), R * 1.0, 0.045, BRASS)
cyl((0, -0.2, Z), R * 1.0, 0.06, BLACK, v=128)
for i in range(40):
    a = 2 * math.pi * i / 40
    rivet((R * 0.925 * math.cos(a), -0.235, Z + R * 0.925 * math.sin(a)), 0.021, STEEL)
# porta abaulada
lathe(
    [(0, 0.27), (0.15, 0.265), (0.35, 0.225), (0.55, 0.155), (0.70, 0.07), (0.76, 0.02), (0.79, 0)],
    (0, -0.23, Z),
    BLACK,
    'Y',
    128,
)
tor((0, -0.245, Z), 0.79, 0.028, BRASS)
tor((0, -0.40, Z), 0.52, 0.012, COPPER)
for i in range(16):
    a = 2 * math.pi * (i + 0.5) / 16
    p = (0.84 * math.cos(a), -0.25, Z + 0.84 * math.sin(a))
    box(p, (0.055, 0.05, 0.10), STEEL, 0.008, (0, -a + math.pi / 2, 0))
# dobradicas
for z in (0.3, -0.3):
    rod((-0.80, -0.30, Z + z), (0.35, -0.50 if abs(z) < 0.31 else -0.4, Z + z * 0.8), 0.026, STEEL)
rod((-0.84, -0.29, Z - 0.42), (-0.84, -0.29, Z + 0.42), 0.03, STEEL)
# farol central (como no logotipo)
cyl((0, -0.56, Z), 0.27, 0.22, BLACK, bev=0.02)
tor((0, -0.68, Z), 0.27, 0.034, BRASS)
lathe([(0, -0.10), (0.10, -0.09), (0.18, -0.05), (0.235, 0.02), (0.25, 0.05)], (0, -0.63, Z), STEEL, 'Y')


def lamp(p, r):
    o = sph(p, r, LAMP, (1, 0.32, 1))
    return o


lamp((0, -0.67, Z), 0.205)
# farol superior
lz = Z + 1.36
box((0, -0.15, Z + 1.06), (0.5, 0.36, 0.06), BRASS)
box((0, -0.12, lz - 0.02), (0.46, 0.42, 0.50), BLACK, 0.03)
cyl((0, -0.36, lz), 0.21, 0.12, BRASS, bev=0.01)
tor((0, -0.43, lz), 0.205, 0.026, BRASS)
lamp((0, -0.41, lz), 0.165)
lathe([(0.0, 0.16), (0.05, 0.15), (0.10, 0.08), (0.25, 0.03), (0.27, 0)], (0, -0.12, lz + 0.23), BRASS)
# chamine
lathe(
    [
        (0.44, 0),
        (0.36, 0.07),
        (0.29, 0.18),
        (0.27, 0.35),
        (0.275, 0.75),
        (0.30, 1.0),
        (0.38, 1.08),
        (0.40, 1.14),
        (0.36, 1.19),
        (0.27, 1.19),
        (0.25, 1.0),
    ],
    (0, 0.52, Z + 0.90),
    BLACK,
)
tor((0, 0.52, Z + 1.99), 0.385, 0.03, COPPER, 'Z')
tor((0, 0.52, Z + 1.15), 0.285, 0.018, BRASS, 'Z')
# domo e sino
lathe([(0.40, 0), (0.36, 0.1), (0.34, 0.4), (0.27, 0.56), (0.12, 0.64), (0, 0.66)], (0, 2.6, Z + 0.88), BRASS)
lathe(
    [(0.0, 0.34), (0.06, 0.33), (0.10, 0.25), (0.13, 0.1), (0.20, 0), (0.18, 0)], (0, 1.55, Z + 1.13), BRASS
)
for x in (-0.24, 0.24):
    rod((x, 1.55, Z + 0.9), (x, 1.55, Z + 1.42), 0.022, STEEL)
rod((-0.24, 1.55, Z + 1.42), (0.24, 1.55, Z + 1.42), 0.02, STEEL)
# corrimaos
for s in (-1, 1):
    rod((s * 0.93, -0.1, Z + 0.62), (s * 0.93, 7, Z + 0.62), 0.02, STEEL)
    for y in (0.1, 1.6, 3.2, 4.8):
        sph((s * 0.93, y, Z + 0.62), 0.034, BRASS)
# passadico
for s in (-1, 1):
    box((s * 1.18, 3.2, Z - 0.42), (0.62, 6.8, 0.05), IRON)
    box((s * 1.49, 3.2, Z - 0.46), (0.035, 6.8, 0.13), BRASS, 0.006)
# cabine
box((0, 7.4, Z + 0.15), (2.9, 1.6, 2.9), BLACK, 0.05)
for s in (-1, 1):
    box((s * 1.17, 6.58, Z + 0.95), (0.40, 0.04, 0.62), mat('win', (1, 0.55, 0.2), 0, 0.4, emit=5), 0.01)
    for zz in (0.63, 1.27):
        box((s * 1.17, 6.56, Z + zz), (0.48, 0.05, 0.045), BRASS, 0.005)
box((0, 7.3, Z + 1.63), (3.2, 2.0, 0.12), BLACK, 0.05)
# plataforma frontal
box((0, -0.05, 1.30), (2.5, 1.5, 0.10), IRON, 0.02)
box((0, 0.3, 1.7), (1.3, 1.0, 0.8), BLACK, 0.04)
# viga vermelha
box((0, -0.85, 1.13), (2.85, 0.16, 0.42), RED, 0.02)
box((0, -0.94, 1.315), (2.85, 0.02, 0.03), BRASS, 0.004)
box((0, -0.94, 0.945), (2.85, 0.02, 0.03), BRASS, 0.004)
for x in [i * 0.19 - 1.33 for i in range(15)]:
    for z in (1.27, 0.99):
        rivet((x, -0.94, z), 0.018, BRASS)
# para-choques
for s in (-1, 1):
    cyl((s * 1.02, -1.02, 1.13), 0.15, 0.26, IRON, bev=0.01)
    cyl((s * 1.02, -1.25, 1.13), 0.085, 0.3, STEEL)
    lathe(
        [(0, 0.07), (0.15, 0.06), (0.26, 0.03), (0.285, 0), (0.28, -0.04), (0, -0.05)],
        (s * 1.02, -1.40, 1.13),
        STEEL,
        'Y',
    )
    # lanternas
    cyl((s * 1.22, -0.72, 1.52), 0.10, 0.26, BRASS, 'Z', bev=0.01)
    lathe([(0, 0.10), (0.04, 0.09), (0.10, 0.02), (0.11, 0)], (s * 1.22, -0.72, 1.65), BRASS)
    lamp((s * 1.22, -0.82, 1.52), 0.065)


# numero
def text(t, p, size, m, rot=(math.pi / 2, 0, 0)):
    cu = bpy.data.curves.new('t', 'FONT')
    cu.body = t
    cu.font = FONT
    cu.size = size
    cu.extrude = 0.012
    cu.bevel_depth = 0.004
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    o = bpy.data.objects.new('t', cu)
    C.link(o)
    o.location = p
    o.rotation_euler = rot
    cu.materials.append(m)
    return o


FONT = load_font()
text('417', (0, -0.37, Z - 0.655), 0.23, BRASS)
for s in (-1, 1):
    box((s * 0.70, 3.3, 1.30), (0.1, 6.4, 0.5), IRON)
# engate
box((0, -1.03, 1.13), (0.30, 0.22, 0.26), IRON, 0.03)
tor((0, -1.22, 1.08), 0.11, 0.035, STEEL, 'X')
# limpa-trilhos vermelho
n = 17
for i in range(n):
    t = i / (n - 1) * 2 - 1
    top = (t * 1.28, -0.95, 0.90)
    bot = (t * 1.02, -1.02 - 0.95 * (1 - abs(t) ** 1.35), 0.16)
    rod(top, bot, 0.036, RED)
pts = []
for i in range(41):
    t = i / 40 * 2 - 1
    pts.append((t * 1.05, -1.03 - 0.97 * (1 - abs(t) ** 1.35), 0.16))
for a, b in zip(pts, pts[1:]):
    rod(a, b, 0.05, RED)
for a, b in zip(pts, pts[1:]):
    g = lambda p: (p[0] * 1.12, -0.99 - (-(p[1]) - 1.03) * 0.5, 0.53)
    rod(g(a), g(b), 0.018, BRASS)
# cilindros e escadas
for s in (-1, 1):
    cyl((s * 1.28, 0.55, 0.98), 0.34, 1.15, BLACK, bev=0.03)
    cyl((s * 1.28, -0.04, 0.98), 0.35, 0.05, BRASS, bev=0.01)
    lathe([(0, 0.09), (0.10, 0.08), (0.2, 0.04), (0.29, 0)], (s * 1.28, -0.06, 0.98), STEEL, 'Y')
    for i in range(12):
        a = 2 * math.pi * i / 12
        rivet((s * 1.28 + 0.31 * math.cos(a), -0.075, 0.98 + 0.31 * math.sin(a)), 0.018, STEEL)
    rod((s * 1.0, -0.35, 1.32), (s * 0.62, -0.28, Z - 0.62), 0.03, STEEL)
    for y, r in (() if mode == 's' else ((-0.2, 0.36), (2.4, 0.72), (4.1, 0.72), (5.8, 0.72))):
        tor((s * 0.86, y, r), r - 0.05, 0.06, STEEL, 'X')
        cyl((s * 0.86, y, r), 0.13, 0.2, RED, 'X')
        for k in range(10):
            a = 2 * math.pi * k / 10
            rod(
                (s * 0.86, y, r),
                (s * 0.86, y + (r - 0.07) * math.cos(a), r + (r - 0.07) * math.sin(a)),
                0.028,
                RED,
            )
    if mode != 's':
        rod((s * 1.14, 1.2, 0.90), (s * 1.10, 5.8, 0.72), 0.05, STEEL)
# trilhos, dormentes, brita
for s in (() if mode == 's' else (-1, 1)):
    box((s * 0.86, 2, -0.03), (0.085, 60, 0.05), STEEL, 0.012)
    box((s * 0.86, 2, -0.11), (0.03, 60, 0.14), IRON, 0)
    box((s * 0.86, 2, -0.18), (0.20, 60, 0.03), IRON, 0)
for i in range(0 if mode == 's' else 46):
    box(
        (random.uniform(-0.04, 0.04), -15 + i * 0.72, -0.25),
        (2.9, 0.28, 0.14),
        WOOD,
        0.02,
        (0, 0, random.uniform(-0.015, 0.015)),
    )
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, -0.30))
g = bpy.context.object
g.hide_render = mode == 's'
g.scale = (60, 90, 1)
g.data.materials.append(GROUND)
st = []
for k in range(5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1)
    o = bpy.context.object
    for v in o.data.vertices:
        v.co *= random.uniform(0.72, 1.15)
    o.data.materials.append(STONE)
    o.hide_render = True
    st.append(o.data)
for i in range(0 if mode == 's' else 15000):
    y = -13 + 20 * random.random() ** 1.0
    x = random.gauss(0, 2.6)
    o = bpy.data.objects.new('s', random.choice(st))
    C.link(o)
    r = random.uniform(0.035, 0.085)
    o.location = (x, y, -0.275 + random.uniform(0, 0.05))
    o.scale = (r, r * random.uniform(0.7, 1.2), r * 0.75)
    o.rotation_euler = (random.random() * 6, random.random() * 6, random.random() * 6)


# luzes
def area(p, t, size, e, col, sy=None):
    d = bpy.data.lights.new('a', 'AREA')
    d.energy = e
    d.color = col
    d.size = size
    if sy:
        d.shape = 'RECTANGLE'
        d.size_y = sy
    o = bpy.data.objects.new('a', d)
    C.link(o)
    o.location = p
    o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    return o


area((-6.5, -2.5, 4.2), (0, 0, 2.2), 1.6, 900, (1, 0.56, 0.26), 5)  # cobre lateral
area((6.5, -1.0, 4.6), (0, 0.5, 2.4), 1.4, 520, (0.62, 0.78, 0.86), 5)  # fria, contraluz
area((0, 6.5, 8.5), (0, 1.5, 3), 4, 1500, (1, 0.66, 0.36))  # contraluz do vapor
area((-2.5, -7.5, 6.5), (0, -0.5, 1.5), 4, 190, (1, 0.86, 0.70))  # preenchimento
hl = bpy.data.lights.new('h', 'SPOT')
hl.color = (1, 0.70, 0.36)
hl.spot_size = 1.0
hl.spot_blend = 0.9
hl.shadow_soft_size = 0.12
ho = bpy.data.objects.new('h', hl)
C.link(ho)
ho.location = (0, -0.80, Z)
ho.rotation_euler = (math.radians(83), 0, 0)
w = bpy.data.worlds.new('w')
S.world = w
w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.0045, 0.0042, 0.0040, 1)
w.node_tree.nodes['Background'].inputs[1].default_value = 1

cam = bpy.data.cameras.new('c')
co = bpy.data.objects.new('c', cam)
C.link(co)
S.camera = co
cam.sensor_fit = 'AUTO'
S.render.engine = 'CYCLES'
cy = S.cycles
cy.device = 'CPU'
cy.samples = SPP
cy.use_denoising = True
cy.denoiser = 'OPENIMAGEDENOISE'
cy.adaptive_threshold = 0.04
cy.max_bounces = 5
cy.diffuse_bounces = 2
cy.glossy_bounces = 4
cy.sample_clamp_indirect = 4
cy.caustics_reflective = False
S.render.resolution_x = W
S.render.resolution_y = H
S.render.use_persistent_data = True
S.render.film_transparent = True
S.view_settings.view_transform = 'AgX'
S.view_settings.look = 'AgX - Medium High Contrast'
S.render.image_settings.file_format = 'PNG'
S.render.image_settings.color_mode = 'RGBA'
if mode == 's':
    S.render.film_transparent = True
    cy.adaptive_threshold = 0.02
    for o in list(C):
        if o.type == 'LIGHT':
            o.hide_render = True
    area((9, -3, 8), (0, 3, 2), 6, 2600, (1, 0.93, 0.84))
    area((7, 9, 3), (0, 3, 2), 3, 500, (1, 0.66, 0.42), 5)
    area((-3, 3, 9), (0, 3, 3), 6, 900, (1, 0.9, 0.8))
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.35, 0.31, 0.27, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.55
    LAMP.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 3
    PX = 150
    cam.type = 'ORTHO'
    cam.sensor_fit = 'HORIZONTAL'

    def shot(name, y0, y1, z0, z1):
        S.render.resolution_x = round((y1 - y0) * PX)
        S.render.resolution_y = round((z1 - z0) * PX)
        cam.ortho_scale = y1 - y0
        co.location = (20, (y0 + y1) / 2, (z0 + z1) / 2)
        co.rotation_euler = (math.pi / 2, 0, math.pi / 2)
        S.render.filepath = f'{out}/{name}.png'
        bpy.ops.render.render(write_still=True)

    # janela e numero na lateral da cabine
    box((1.46, 7.35, Z + 0.55), (0.03, 0.85, 0.75), bpy.data.materials['win'], 0.01)
    for z in (Z + 0.15, Z + 0.95):
        box((1.48, 7.35, z), (0.04, 0.98, 0.06), BRASS, 0.005)
    for y in (6.89, 7.81):
        box((1.48, y, Z + 0.55), (0.04, 0.06, 0.86), BRASS, 0.005)
    text('417', (1.46, 7.4, Z - 0.55), 0.62, BRASS, (math.pi / 2, 0, math.pi / 2))
    base = [o for o in C]
    shot('locomotiva', -2.3, 8.6, 0, 4.95)
    for o in base:
        if o.type not in ('LIGHT', 'CAMERA'):
            o.hide_render = True
    # roda
    before = set(C)
    tor((0, 20, 0.5), 0.445, 0.055, STEEL, 'X')
    tor((-0.02, 20, 0.5), 0.40, 0.03, RED, 'X')
    cyl((0, 20, 0.5), 0.10, 0.16, RED, 'X', bev=0.01)
    cyl((0.09, 20, 0.5), 0.05, 0.06, BRASS, 'X')
    for k in range(10):
        a = 2 * math.pi * k / 10
        rod((0, 20, 0.5), (0, 20 + 0.42 * math.cos(a), 0.5 + 0.42 * math.sin(a)), 0.026, RED)
    shot('roda', 19.5, 20.5, 0, 1)
    for o in set(C) - before:
        o.hide_render = True
    # vagao aberto
    L = 5.6

    def paint(n, c):
        return mat('p_' + n, c, 0.15, 0.5, 0.22, 26, 0.14, 0.15)

    P = paint('x', (1, 1, 1))
    y0 = 30
    box((0.9, y0, 1.62), (0.08, L, 1.25), P, 0.015)
    for z in (1.02, 2.24):
        box((0.95, y0, z), (0.08, L + 0.06, 0.10), P, 0.012)
    for i in range(9):
        y = y0 - L / 2 + 0.12 + i * (L - 0.24) / 8
        if i in (0, 8):
            box((0.965, y, 1.62), (0.09, 0.13, 1.25), P, 0.012)
        for z in (1.02, 2.24):
            rivet(
                (1.0, y, z),
                0.024,
                P,
            )
    for i in range(27):
        rivet((0.945, y0 - L / 2 + 0.25 + i * (L - 0.5) / 26, 2.12), 0.014, P)
        rivet((0.945, y0 - L / 2 + 0.25 + i * (L - 0.5) / 26, 1.14), 0.014, P)
    box((0.8, y0, 0.86), (0.2, L + 0.1, 0.22), IRON, 0.02)
    for s in (-1, 1):
        box((0, y0 + s * (L / 2 + 0.16), 0.86), (0.2, 0.34, 0.12), IRON, 0.02)
        cyl((0.6, y0 + s * (L / 2 + 0.12), 0.90), 0.10, 0.16, STEEL)
        box((0.75, y0 + s * 1.75, 0.60), (0.12, 1.5, 0.16), IRON, 0.03)
        for d in (-0.5, 0.5):
            box((0.8, y0 + s * 1.75 + d, 0.52), (0.14, 0.24, 0.3), IRON, 0.03)
        rod((0.95, y0 + s * (L / 2 - 0.18), 1.1), (0.95, y0 + s * (L / 2 - 0.18), 2.2), 0.02, STEEL)
    for n, c in dict(
        cervejas=(0.42, 0.155, 0.065),
        whiskies=(0.27, 0.022, 0.016),
        vodkas=(0.105, 0.215, 0.18),
        gins=(0.055, 0.052, 0.048),
        licores=(0.56, 0.27, 0.055),
        narguiles=(0.085, 0.045, 0.075),
    ).items():
        P.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*c, 1)
        shot('vagao-' + n, y0 - 3.1, y0 + 3.1, 0.3, 2.35)
    sys.exit()


def ease(t):
    return t * t * (3 - 2 * t)


def lerp(a, b, t):
    return a + (b - a) * t


LB = LAMP.node_tree.nodes['Principled BSDF']
for f in [int(x) for x in frames.split(',')]:
    t = f / (TOTAL - 1)
    e = ease(t)
    if mode == 'd':
        p0, p1 = (4.3, -8.6, 1.25), (0.25, -4.3, 2.35)
        a0, a1 = (-1.35, 0, 2.45), (0, 0, 2.42)
        cam.lens = lerp(34, 42, e)
    else:
        p0, p1 = (3.1, -9.6, 1.5), (0.15, -5.2, 2.3)
        a0, a1 = (0.55, 0, 0.55), (0, 0, 2.42)
        cam.lens = lerp(38, 44, e)
    co.location = [lerp(a, b, e) for a, b in zip(p0, p1)]
    tg = Vector([lerp(a, b, e) for a, b in zip(a0, a1)])
    co.rotation_euler = (tg - co.location).to_track_quat('-Z', 'Y').to_euler()
    hl.energy = lerp(260, 1500, t**1.6)
    LB.inputs['Emission Strength'].default_value = lerp(7, 46, t**1.7)
    if SPP == 0:
        from bpy_extras.object_utils import world_to_camera_view as proj

        bpy.context.view_layer.update()
        q = proj(S, co, Vector((0, -0.70, Z)))
        print('LAMP', mode, round(q.x, 4), round(q.y, 4))
        continue
    S.render.filepath = f'{out}/{mode}{f:02d}.png'
    bpy.ops.render.render(write_still=True)
