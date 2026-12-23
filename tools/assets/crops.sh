#!/usr/bin/env bash
# Recorta as fotos originais. Só corta: não filtra, não corrige cor e não aumenta.
# O corte deixa de fora a interface do Instagram e os preços antigos, sem cortar o objeto da foto.
# Precisa do ImageMagick. Uso, na raiz do projeto: bash tools/assets/crops.sh
set -euo pipefail
from=assets/originals
to=assets/images/photos
mkdir -p "$to"
crop() { convert "$from/$1" -crop "$2" +repage -quality 86 "$to/$3.webp"; }

crop 'cervejas/polar-latão.png'          440x610+14+190  mesa-polar
crop narguiles/narguile-vermelho.png     455x735+8+68    narguile-vermelho
crop narguiles/narguile-roxo.png         465x710+8+90    narguile-roxo
