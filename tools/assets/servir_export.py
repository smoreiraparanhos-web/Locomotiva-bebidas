"""Converte os quadros de servir.py em WebP. Uso: python servir_export.py <pasta_com_os_png>"""
import sys
from pathlib import Path

from PIL import Image

from copos_export import fade_bottom

OUT = Path(__file__).parents[2] / 'assets/images/servir'

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for source in sorted(Path(sys.argv[1]).glob('*.png')):
        fade_bottom(Image.open(source).convert('RGB').crop((60, 20, 660, 920)), .07).save(OUT / f'{int(source.stem):02d}.webp', quality=74, method=6)
