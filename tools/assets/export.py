"""Gera as imagens do site a partir dos recortes e das fotos originais.

Uso: python tools/assets/export.py <pasta_dos_recortes>
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

from catalog_sources import GALLERY, HEIGHTS, SOURCES
from cutout import open_area

IMAGES = Path(__file__).parents[2] / 'assets/images'
CANVAS = (480, 720)

# Vidro transparente em fundo escuro confunde o modelo: nestes, o contorno foi traçado à mão.
# 'replace' usa só o traçado; 'add' soma o traçado à máscara do modelo.
OUTLINES = {
    'beefeater': ('replace', [(78, 18), (127, 18), (128, 105), (123, 110), (124, 125), (140, 138), (165, 152), (168, 165), (166, 300), (161, 440), (158, 529), (20, 529), (22, 400), (24, 200), (27, 158), (50, 143), (68, 130), (71, 110), (70, 100), (72, 60)]),
    'passport-selection': ('replace', [(63, 25), (106, 25), (105, 100), (108, 118), (125, 138), (151, 152), (151, 165), (147, 180), (143, 431), (21, 431), (20, 165), (24, 155), (45, 140), (56, 122), (62, 112)]),
    'natasha': ('add', [(37, 212), (28, 250), (30, 612), (157, 612), (166, 262), (161, 205)]),
}
# Linhas do topo do recorte a descartar (texto do story que encosta na garrafa).
TRIM_TOP = {'rocks': 14}


def outline_mask(size, points, scale=4):
    mask = Image.new('L', (size[0] * scale, size[1] * scale))
    ImageDraw.Draw(mask).polygon([(x * scale, y * scale) for x, y in points], fill=255)
    return mask.resize(size, Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(.8))


def refine(product_id, image):
    alpha = image.getchannel('A')
    if product_id in OUTLINES:
        mode, points = OUTLINES[product_id]
        traced = outline_mask(image.size, points)
        alpha = traced if mode == 'replace' else ImageChops.lighter(alpha, traced)
    if product_id in TRIM_TOP:
        alpha.paste(0, (0, 0, image.width, TRIM_TOP[product_id]))
    # Encolhe a borda um fio, para não levar junto o halo da cor do fundo.
    alpha = alpha.point(lambda value: max(0, min(255, int((value - 60) * 255 / 165))))
    image.putalpha(alpha)
    return image.crop(alpha.point(lambda value: 255 if value > 40 else 0).getbbox())


def export_products(cutouts):
    for product_id, (source, _, shape) in SOURCES.items():
        image = refine(product_id, Image.open(cutouts / f'{product_id}.png').convert('RGBA'))
        height = HEIGHTS[shape]
        width = round(image.width * height / image.height)
        image = image.resize((width, height), Image.Resampling.LANCZOS)
        canvas = Image.new('RGBA', CANVAS)
        canvas.paste(image, ((CANVAS[0] - width) // 2, CANVAS[1] - height))
        target = IMAGES / 'products' / source.split('/')[0] / f'{product_id}.webp'
        target.parent.mkdir(parents=True, exist_ok=True)
        canvas.save(target, quality=84, method=6, alpha_quality=90)


def export_gallery():
    (IMAGES / 'gallery').mkdir(parents=True, exist_ok=True)
    for name, (source, area) in GALLERY.items():
        image = open_area(source, area)
        image.save(IMAGES / 'gallery' / f'{name}.webp', quality=84, method=6)
        print(name, image.size)


if __name__ == '__main__':
    export_products(Path(sys.argv[1]))
    export_gallery()
