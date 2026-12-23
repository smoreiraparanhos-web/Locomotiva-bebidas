#!/usr/bin/env bash
# Converte os PNGs do render em WebP. Uso: tools/render/export.sh <pasta_do_render>
set -euo pipefail
source_dir=$1
images="$(cd "$(dirname "$0")/../.." && pwd)/assets/images"
mkdir -p "$images"/train "$images"/hero/{desktop,mobile}
convert_image() { convert "$1" -strip ${4:-} -quality "$3" -define webp:method=6 -define webp:alpha-quality=80 "$2"; }

for file in "$source_dir"/side/*.png; do convert_image "$file" "$images/train/$(basename "$file" .png).webp" 82; done
for file in "$source_dir"/desktop/d*.png; do name=$(basename "$file" .png); convert_image "$file" "$images/hero/desktop/${name#d}.webp" 74; done
for file in "$source_dir"/mobile/m*.png; do name=$(basename "$file" .png); convert_image "$file" "$images/hero/mobile/${name#m}.webp" 74; done
du -sh "$images"/train "$images"/hero/*
