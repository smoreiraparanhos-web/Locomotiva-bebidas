"""Monta a imagem de abertura: garrafas reais da loja num balcão molhado, com um aro de luz atrás.

As garrafas são os recortes de assets/images/bebidas, sem alterar rótulo nem forma.
O cenário (aro, fumaça, luzinhas e reflexo) é calculado aqui.
Uso: python3 tools/assets/scene.py   (precisa de numpy, scipy e pillow)
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, shift, zoom

ROOT = Path(__file__).resolve().parents[2]
AMBER, VIOLET, BLUE = (np.array(c) for c in ([1, .56, .16], [.42, .16, 1], [.14, .3, 1]))

# nome, centro (fração da altura, a partir do aro), escala, quanto pisa à frente
LINEUP = [
    ('black-label', -.415, .80, 0), ('brahma-litro', .235, .84, .004), ('original-litro', -.215, .86, .004),
    ('ballantines-12', .015, .97, .03), ('polar-latao', .405, .84, .03),
]

# Pedaço do reflexo na mesa que ficou no recorte, em pixels do quadro de 720.
TRIM = {'ballantines-12': 24}


def noise(h, w, cells, seed):
    rng = np.random.default_rng(seed)
    total = np.zeros((h, w))
    for octave in range(6):
        n = cells * 2 ** octave
        grid = rng.random((n + 3, int(n * w / h) + 3))
        layer = zoom(grid, (h / n, h / n), order=3)[:h, :w]
        total += layer / 2 ** octave
    return (total - total.min()) / np.ptp(total)


def placed(name, offset, scale, step, cx, floor, unit):
    """Abre o recorte no tamanho certo e diz onde ele pisa no balcão."""
    photo = Image.open(ROOT / f'assets/images/bebidas/{name}.webp').convert('RGBA')
    photo = photo.resize((round(unit * scale * 2 / 3), round(unit * scale)), Image.LANCZOS)
    art = np.asarray(photo, float) / 255
    base = np.nonzero(art[..., 3].max(1) > .5)[0].max() + 1 - round(TRIM.get(name, 0) * unit * scale / 720)
    left, top = round(cx + offset * unit - photo.width / 2), round(floor + step * unit - base)
    return art, base, slice(top, top + base), slice(left, left + photo.width)


def scene(w, h, cx, cy, radius, floor, unit):
    """unit: altura em pixels do quadro de 720 px das garrafas."""
    y, x = np.mgrid[0:h, 0:w].astype(float)
    dx, dy = x - cx, y - cy
    dist = np.abs(np.hypot(dx, dy) - radius)
    # O aro é mais forte em cima, à esquerda, e quase some embaixo, à direita.
    power = .3 + .7 * np.clip(.5 - .5 * (dx * .55 + dy * .83) / radius, 0, 1) ** 1.2
    k = unit / 720
    core = np.exp(-(dist / (3.2 * k)) ** 2) * 2.2
    halo = np.exp(-dist / (26 * k)) * .55 + np.exp(-dist / (120 * k)) * .26
    img = np.zeros((h, w, 3)) + np.array([.018, .012, .035])
    img += (halo * power)[..., None] * AMBER
    smoke = noise(h, w, 3, 7)
    wisps = gaussian_filter(np.clip(1 - np.abs(noise(h, w, 3, 21) - .5) * 5, 0, 1) ** 2, 14 * k)
    near = np.exp(-np.hypot(dx, dy * 1.3) / (radius * 1.25))
    img += (smoke ** 2 * near * .55)[..., None] * VIOLET
    img += (wisps * smoke * np.exp(-dist / (150 * k)) * .55)[..., None] * (AMBER * .6 + VIOLET * .4)
    img += (wisps * near * .16)[..., None] * BLUE
    # Luzinhas do salão, fora de foco.
    rng = np.random.default_rng(4)
    for i in range(34):
        px = cx + (i / 33 - .42) * 3.1 * radius
        py = cy - radius * (1.02 + .16 * np.sin(i * .55)) + rng.normal(0, 5 * k)
        r = (5 + 5 * rng.random()) * k
        spot = 1 / (1 + np.exp((np.hypot(x - px, y - py) - r) / (1.3 * k)))
        img += (spot * (.10 + .25 * rng.random()))[..., None] * (BLUE if i % 3 else VIOLET)
    img += (core * power)[..., None] * (AMBER * .8 + .35)

    for name, offset, scale, step in LINEUP:
        art, base, rows, cols = placed(name, offset, scale, step, cx, floor, unit)
        alpha, color = art[..., 3], art[..., :3] ** 1.2
        # Contraluz do aro nas bordas e um pouco menos de luz na base.
        rim = np.clip(alpha - shift(gaussian_filter(alpha, 3 * k), (3 * k, np.sign(offset - .01) * -4 * k), order=1), 0, 1)
        color = color * (.7 + .55 * np.linspace(1, .55, len(art)))[:, None, None] + (rim * .9)[..., None] * AMBER
        img[rows, cols] = img[rows, cols] * (1 - alpha[:base, :, None]) + color[:base] * alpha[:base, :, None]

    # Balcão molhado: devolve a cena de cabeça para baixo, tremida e borrada.
    back = round(floor - .012 * unit)
    depth = np.clip(y - back, 0, None)
    ripple = (noise(h, w, 26, 3) - .5) * depth * .16
    mirror = np.stack([map_coordinates(gaussian_filter(img[..., c], (5 * k, 1.6 * k)),
                                       [2 * (floor + .012 * unit) - y + ripple * .8, x + ripple], order=1, mode='nearest') for c in range(3)], -1)
    fade = np.exp(-depth / (.30 * unit)) * .55
    wet = mirror * fade[..., None] * (.45 + .75 * noise(h, w, 9, 12))[..., None] + np.array([.012, .008, .02])
    keep = np.zeros((h, w))
    for name, offset, scale, step in LINEUP:  # garrafas à frente cobrem o balcão
        if not step:
            continue
        art, base, rows, cols = placed(name, offset, scale, step, cx, floor, unit)
        keep[rows, cols] = np.maximum(keep[rows, cols], art[:base, :, 3])
    mix = ((y > back) * (1 - keep))[..., None]
    img = img * (1 - mix) + wet * mix
    img = 1 - np.exp(-img * 1.35)
    img += np.random.default_rng(1).normal(0, .006, (h, w, 1))
    return Image.fromarray((np.clip(img, 0, 1) ** (1 / 1.12) * 255).astype('uint8'))


if __name__ == '__main__':
    out = ROOT / 'assets/images/cena'
    out.mkdir(exist_ok=True)
    scene(2000, 1080, 1340, 470, 390, 900, 800).save(out / 'balcao.webp', quality=80, method=6)
    scene(900, 860, 450, 385, 330, 725, 640).save(out / 'balcao-celular.webp', quality=78, method=6)
