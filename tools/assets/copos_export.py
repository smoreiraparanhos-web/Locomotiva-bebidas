"""Converte as cenas de copos.py em WebP para o site.

Uso: python tools/assets/copos_export.py <pasta_com_os_png>
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops

OUT = Path(__file__).parents[2] / 'assets/images/copos'
# Tira o preto que sobra em volta da garrafa e dos copos.
CROP = {
    'abertura': (150, 140, 1270, 1260),
    'cerveja': (90, 50, 890, 1100),
    'whisky': (90, 120, 710, 1000),
    'vodka': (140, 90, 860, 1000),
    'gin': (60, 100, 680, 1040),
    'licor': (100, 105, 880, 1080),
}
SCENES = ['abertura', 'cerveja', 'whisky', 'vodka', 'gin', 'licor']

def fade_bottom(image, share=.14):
    """O reflexo termina em preto, sem uma linha de corte."""
    rows = round(image.height * share)
    mask = Image.new('L', (1, image.height), 255)
    for row in range(rows):
        mask.putpixel((0, image.height - 1 - row), round(255 * row / rows))
    return ImageChops.multiply(image, mask.resize(image.size).convert('RGB'))

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for name in SCENES:
        image = Image.open(Path(sys.argv[1]) / f'{name}.png').convert('RGB')
        if name in CROP:
            image = image.crop(CROP[name])
        image = fade_bottom(image)
        image.save(OUT / f'{name}.webp', quality=82, method=6)
        if name == 'abertura':  # versão do celular
            image.resize((800, round(800 * image.height / image.width)), Image.Resampling.LANCZOS).save(OUT / f'{name}-800.webp', quality=80, method=6)
