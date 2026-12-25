"""Prepara as fotos de produto (fundo transparente, 480 x 720) para o cardápio.

Uso: python tools/assets/product_photos.py <pasta_com_as_fotos>
Apara a sobra dos lados, mantém a altura de 720 px e acerta largura e --zoom no index.html.
"""
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).parents[2]
FRAME = 720

if __name__ == '__main__':
    page = ROOT / 'index.html'
    html = page.read_text()
    for source in sorted(Path(sys.argv[1]).rglob('*.webp')):
        image = Image.open(source).convert('RGBA')
        left, top, right, bottom = image.getchannel('A').point(lambda value: 255 if value > 24 else 0).getbbox()
        product = image.crop((left, top, right, bottom))
        canvas = Image.new('RGBA', (product.width + 2, FRAME))
        canvas.paste(product, (1, FRAME - product.height))
        canvas.save(ROOT / 'assets/images/bebidas' / source.name, quality=88, method=6, alpha_quality=95)
        # Embalagem baixa cresce até encher o cartão, sem passar da largura dele.
        zoom = min(FRAME / product.height * .92, 1.5)
        photo = rf'<i class="drink__photo"[^>]*><img src="assets/images/bebidas/{re.escape(source.name)}" width="\d+"'
        html = re.sub(photo, f'<i class="drink__photo" style="--zoom: {zoom:.2f}"><img src="assets/images/bebidas/{source.name}" width="{canvas.width}"', html)
        html = re.sub(rf'(<li><a href="#\w+"><img src="assets/images/bebidas/{re.escape(source.name)}" width=)"\d+"', rf'\1"{canvas.width}"', html)
    page.write_text(html)
