#!/usr/bin/env bash
# Recorta as fotos originais para a abertura, a seção da loja e a galeria.
# Só corta: não filtra, não corrige cor e não aumenta. O corte deixa de fora a interface
# do Instagram e os preços antigos escritos nas artes. Precisa do ImageMagick.
# Uso, na raiz do projeto: bash tools/assets/crops.sh
set -euo pipefail
from=assets/originals
to=assets/images/photos
mkdir -p "$to"
crop() { convert "$from/$1" -crop "$2" +repage -quality 86 "$to/$3.webp"; }

crop 'cervejas/polar-latão.png'          440x610+14+190  mesa-polar
crop cervejas/original-latao.png         470x520+8+275   mesa-original
crop cervejas/skol-latao.png             466x565+12+245  mesa-skol
crop cervejas/brahma-latao.png           476x560+12+240  mesa-brahma
crop cervejas/budweiser-latao.png        480x520+14+285  mesa-budweiser
crop cervejas/polar-litro.png            480x470+12+338  mesa-polar-litro
crop cervejas/corona-cero-ln.png         450x530+8+275   mesa-corona
crop cervejas/stella-artois-ln.png       470x470+8+336   mesa-stella
crop whiskies/black-label-litro.png      340x480+128+315 noite-black-label
crop whiskies/ballantines-escuro.png     405x420+78+370  noite-ballantines
crop licores/ballena.png                 475x520+8+290   noite-ballena
crop narguiles/narguile-vermelho.png     455x735+8+68    noite-narguile-vermelho
crop narguiles/narguile-roxo.png         465x700+8+100   noite-narguile-roxo
