"""Recorta os produtos do fundo com o modelo BiRefNet e guarda PNGs com transparência.

Uso: python tools/assets/cutout.py <modelo.onnx> <pasta_de_saida> [id ...]
Não redesenha nada: só calcula a máscara; os pixels do rótulo são os da foto original.
"""
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image

from catalog_sources import SOURCES

ORIGINALS = Path(__file__).parents[2] / 'assets/originals'
SIZE = 1024
MEAN, STD = (.485, .456, .406), (.229, .224, .225)


def open_area(source, area):
    image = Image.open(ORIGINALS / source).convert('RGB')
    (width, height), (left, top, right, bottom) = image.size, area
    return image.crop((int(left * width), int(top * height), int(right * width), int(bottom * height)))


def predict_mask(session, image):
    pixels = np.asarray(image.resize((SIZE, SIZE), Image.Resampling.BICUBIC), dtype='f4') / 255
    tensor = ((pixels - MEAN) / STD).transpose(2, 0, 1)[None].astype('f4')
    logits = session.run(None, {session.get_inputs()[0].name: tensor})[-1].squeeze()
    alpha = (255 / (1 + np.exp(-logits))).astype('u1')
    return Image.fromarray(alpha).resize(image.size, Image.Resampling.BICUBIC)


def main():
    model, output, only = sys.argv[1], Path(sys.argv[2]), sys.argv[3:]
    output.mkdir(parents=True, exist_ok=True)
    options = ort.SessionOptions()
    options.enable_cpu_mem_arena = False
    session = ort.InferenceSession(model, options, providers=['CPUExecutionProvider'])
    for product_id, (source, area, _) in SOURCES.items():
        if only and product_id not in only:
            continue
        image = open_area(source, area)
        image.putalpha(predict_mask(session, image))
        image.save(output / f'{product_id}.png')
        print(product_id, flush=True)


if __name__ == '__main__':
    main()
