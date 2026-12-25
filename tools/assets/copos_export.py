"""Converte as cenas de copos.py em WebP para o site.

Uso: python tools/assets/copos_export.py <pasta_com_os_png>
"""
import sys
from pathlib import Path

from PIL import Image

OUT = Path(__file__).parents[2] / 'assets/images/copos'
# Tira o preto que sobra em volta e, na vodka, os gelos cortados pela borda.
CROP = {'abertura': (50, 110, 1250, 1160), 'vodka': (70, 60, 930, 780)}
SCENES = ['abertura', 'cerveja', 'whisky', 'vodka', 'gin', 'licor']

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for name in SCENES:
        image = Image.open(Path(sys.argv[1]) / f'{name}.png').convert('RGB')
        if name in CROP:
            image = image.crop(CROP[name])
        image.save(OUT / f'{name}.webp', quality=82, method=6)
        if name == 'abertura':  # versão do celular
            image.resize((800, round(800 * image.height / image.width)), Image.Resampling.LANCZOS).save(OUT / f'{name}-800.webp', quality=80, method=6)
