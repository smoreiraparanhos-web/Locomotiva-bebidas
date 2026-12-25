"""Sequência da garrafa que abre e serve o copo. Uso: python servir.py <quadros "0,5,9"> <total> <largura> <altura> <amostras> <pasta>"""
import math, random, sys
from pathlib import Path

frames, TOTAL, W, H, SAMPLES, FOLDER = [int(f) for f in sys.argv[1].split(',')], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), Path(sys.argv[6])
HERE = Path(__file__).resolve()
# Reaproveita materiais, geometria e luz de copos.py, sem as cenas dele.
SETUP = (HERE.parent / 'copos.py').read_text().split("if scene_name == 'whisky'")[0]
PHOTO = str(HERE.parents[2] / 'assets/images/bebidas/polar-litro.webp')
TOP, CAP = 45, 61            # linhas da foto: topo da tampa e fim dela
BOTTLE = 2.35                # altura da garrafa na cena
K = BOTTLE / (720 - TOP)

def smooth(t, a, b):
    t = min(1, max(0, (t - a) / (b - a)))
    return t * t * (3 - 2 * t)

def rising_bubbles(env, rad, z0, z1, count, t):
    """As mesmas bolhas em todos os quadros, subindo devagar: sorteadas de novo a cada um, elas piscariam."""
    random.seed(11); bm = env['bmesh'].new(); Vector = env['Vector']
    for _ in range(count):
        a, spread, start, speed, size = random.uniform(0, 6.283), .82 * math.sqrt(random.random()), random.random(), random.uniform(1, 2.6), random.uniform(.002, .006)
        z = z0 + (z1 - z0) * ((start + t * speed) % 1); at = Vector((rad(z) * spread * math.cos(a), rad(z) * spread * math.sin(a), z))
        for v in env['bmesh'].ops.create_icosphere(bm, subdivisions=1, radius=size)['verts']: v.co += at
    env['add']('bolhas', bm, env['glass']('ar', ior=.75))

def render(index):
    t = index / (TOTAL - 1)
    env = {}; sys.argv = ['copos', 'servir', str(W), str(H), str(SAMPLES), str(FOLDER / f'{index:03d}.png')]
    env['__file__'] = str(HERE.parent / 'copos.py'); env['__name__'] = 'copos'
    exec(compile(SETUP, 'copos.py', 'exec'), env)
    bpy, Vector, noise, sc = env['bpy'], env['Vector'], env['noise'], env['sc']
    lathe, spline, glass, solid = env['lathe'], env['spline'], env['glass'], env['solid']

    env['FOAM'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .5
    photo = bpy.data.images.load(PHOTO); pw, ph = photo.size
    def card(name, row0, row1, glow=.8):
        """Um pedaço da foto da garrafa, com a origem no meio da base."""
        m, n, out = env['material'](name); tx = n.nodes.new('ShaderNodeTexImage'); tx.image = photo; tx.extension = 'CLIP'
        e = n.nodes.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = glow
        clear = n.nodes.new('ShaderNodeBsdfTransparent'); mix = n.nodes.new('ShaderNodeMixShader')
        n.links.new(tx.outputs['Color'], e.inputs['Color']); n.links.new(tx.outputs['Alpha'], mix.inputs['Fac'])
        n.links.new(clear.outputs[0], mix.inputs[1]); n.links.new(e.outputs[0], mix.inputs[2]); n.links.new(mix.outputs[0], out.inputs['Surface'])
        half, high = pw * K / 2, (row1 - row0) * K
        me = bpy.data.meshes.new(name); me.from_pydata([(-half, 0, 0), (half, 0, 0), (half, 0, high), (-half, 0, high)], [], [(0, 1, 2, 3)])
        uv = me.uv_layers.new(); lo, hi = 1 - row1 / ph, 1 - row0 / ph
        for i, c in enumerate(((0, lo), (1, lo), (1, hi), (0, hi))): uv.data[i].uv = c
        me.materials.append(m); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.visible_shadow = False
        return ob

    # Garrafa: em pé, vira pela boca, serve e volta.
    neck = (ph - CAP) * K
    turn = smooth(t, .10, .38) * (1 - smooth(t, .82, 1))
    lean = math.radians(118 + 30 * smooth(t, .38, .80)) * turn
    rest, pour = Vector((1.0, .02, neck)), Vector((.10, .02, 2.16))
    mouth = rest.lerp(pour, turn) + Vector((-.32 * math.sin(math.pi * turn), 0, .75 * math.sin(math.pi * turn) * (1 - turn * .4)))
    axis = Vector((-math.sin(lean), 0, math.cos(lean)))
    body = card('garrafa', CAP, ph); body.location = mouth - axis * neck; body.rotation_euler = (0, -lean, 0)

    # Tampa: salta girando, com respingos.
    pop = min(1, max(0, (t - .03) / .15))
    if pop < 1:
        cap = card('tampa', TOP, CAP); cap.location = (1.0 - .5 * pop, -.02, neck + 2.6 * pop - .5 * pop * pop); cap.rotation_euler = (0, -5.5 * pop, 0)
    if 0 < pop < 1:
        random.seed(3); bm = env['bmesh'].new()
        for _ in range(170):
            a, v, s = random.uniform(-.8, .8), random.uniform(.15, 1.3) ** 1.5, random.uniform(.003, .012) * (1 - pop * .6)
            geom = env['bmesh'].ops.create_icosphere(bm, subdivisions=2, radius=s)['verts']
            at = Vector((1.0 + math.sin(a) * v * pop, random.uniform(-.1, .1), neck + math.cos(a) * v * pop - 1.1 * pop * pop))
            for p in geom: p.co += at
        env['add']('respingos', bm, env['FOAM'])

    # Copo e cerveja.
    prof = spline(env['WEIZEN'], 14); top_rim = prof[-1][1]; wall = .022; base = .11
    def rad(z):
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            if z0 <= z <= z1 and z1 > z0: return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
        return prof[-1][0]
    zs = [base + (top_rim - .008 - base) * i / 60 for i in range(61)]
    lathe('copo', [(0, 0), (prof[0][0] * .9, 0)] + prof + [(rad(z) - wall, z) for z in reversed(zs)] + [(rad(base) * .6, base - .018), (0, base - .022)], env['GLASS'], (0, 0, 0))
    fill = min(1, max(0, (t - .40) / .42)); fill = fill ** .92
    level = base + .03 + (top_rim - .17 - base - .03) * fill
    beer_mat = glass('cerveja', ior=1.34, absorb=env['GOLD'], density=2.8)
    if fill > 0:
        zl = [base + (level - base) * i / 60 for i in range(61)]
        lathe('cerveja', [(0, base - .026), (rad(base) * .6, base - .022)] + [(rad(z) - wall + .005, z) for z in zl] + [(0, level)], beer_mat, (0, 0, 0))
        thick = .05 + .16 * min(1, fill * 3); crown = level - .012 + thick + .05 * smooth(t, .74, .84)
        zf = [level - .012 + (crown - level + .012) * i / 16 for i in range(17)]
        foam = [(0, level - .012)] + [(rad(min(z, top_rim)) - wall - .002, z) for z in zf]; edge = foam[-1][0]
        foam += [(edge * math.cos(k * math.pi / 24), crown + .075 * math.sin(k * math.pi / 24)) for k in range(1, 13)]
        boil = .03 * (1 - smooth(t, .80, .88))
        lathe('espuma', foam, env['FOAM'], (0, 0, 0), shape=lambda a, r, z, i: r * (1 + (.02 + boil) * noise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, z * 9 + t * 14)))) if z > crown else r)
        rising_bubbles(env, rad, base + .03, max(base + .05, level), int(60 + 260 * fill), t)
    random.seed(7); env['drops'](rad, .1, top_rim * .93, 420, (0, 0, 0))

    # Fio de cerveja: engrossa na boca, afina na queda e ondula.
    flow = smooth(t, .36, .41) * (1 - smooth(t, .80, .85))
    if flow > .03:
        bottom = max(base, level) + .04 if t > .40 else mouth.z - (mouth.z - base) * smooth(t, .36, .40)
        steps, seg, rings, bm = 70, 28, [], env['bmesh'].new()
        for i in range(steps + 1):
            u = i / steps; z = mouth.z + .015 - (mouth.z + .015 - bottom) * u
            cx = mouth.x - .10 * math.sqrt(u) + .012 * noise.noise(Vector((z * 3 + t * 40, 0, 0))) * u
            r = (.074 - .028 * math.sqrt(u)) * (.45 + .55 * flow)
            ring = []
            for s in range(seg):
                a = 2 * math.pi * s / seg
                q = r * (1 + .28 * noise.noise(Vector((math.cos(a) * 1.4, math.sin(a) * 1.4, z * 3.2 + t * 60))))
                ring.append(bm.verts.new((cx + q * math.cos(a), q * math.sin(a), z)))
            rings.append(ring)
        for a, b in zip(rings, rings[1:]):
            for s in range(seg): bm.faces.new((a[s], a[(s + 1) % seg], b[(s + 1) % seg], b[s]))
        bm.faces.new(rings[0]); bm.faces.new(rings[-1])
        env['add']('fio', bm, glass('fio', ior=1.34, absorb=env['GOLD'], density=5))
        # Atrás da placa do copo: na mesma posição, o Cycles alternava qual aparece e a cerveja manchava.
        env['plate'](.05, .12, .34, 1.2, 2.35, 9, env['WARM'])

    env['plate'](0, 0, .5, .12, 1.55, 1.6 + 10.4 * fill, env['WARM']); env['studio'](.3, 2.5, 1.5)
    env['camera']((.98, -11.5, 2.2), (.98, 0, 2.0), 86, (.1, -.3, 1.2), 5.6)
    r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = SAMPLES; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    c.max_bounces = 20; c.transmission_bounces = 20; c.glossy_bounces = 6; c.volume_bounces = 0; c.transparent_max_bounces = 12
    c.caustics_reflective = False; c.blur_glossy = .8; c.sample_clamp_indirect = 6; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    r.threads_mode = 'FIXED'; r.threads = 1
    r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100; sc.view_settings.view_transform = 'Khronos PBR Neutral'
    r.image_settings.file_format = 'PNG'; r.filepath = str(FOLDER / f'{index:03d}.png'); bpy.ops.render.render(write_still=True)

import bpy
for f in frames: render(f)
