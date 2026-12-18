#!/usr/bin/env bash
set -euo pipefail
export MAGICK_THREAD_LIMIT=2
mkdir -p public/media .work
out=public/media
font=$(fc-match -f "%{file}" 'DejaVu Sans')
# Keep the photographed closure and inscription, grade only the liquid and heel.
for scent in oud veil rouge; do
  base=assets/source/$scent
  test -f "$base.png" || continue
  case $scent in
    oud) name='MIDNIGHT OUD'; grade=() ;;
    veil) name='EMERALD VEIL'; grade=(-modulate 98,77,174) ;;
    rouge) name='ROUGE ÉTERNEL'; grade=(-modulate 97,92,81) ;;
  esac
  magick assets/source/master.png -channel A -level 12%,94% +channel \
    -region 1104x1011+0+413 "${grade[@]}" +region \
    -gravity North -font "$font" -fill '#fff1db' -kerning 10 -pointsize 24 -annotate +0+750 "$name" \
    -pointsize 17 -kerning 7 -annotate +0+1026 'EAU DE PARFUM' \
    -quality 93 "$out/$scent-glass.webp"
  magick "$out/$scent-glass.webp" -resize 480x -quality 90 "$out/$scent-print.webp"
  magick "$base.png" -strip -quality 89 "$out/$scent.webp"
  magick "$base.png" -gravity East -crop 75%x100%+0+0 +repage -resize '850x' -quality 84 "$out/$scent-small.webp"
  if test -f "$base-matter.png"; then
    magick "$base-matter.png" -crop 2x2@ +repage -channel A -level 6%,96% +channel -trim +repage -quality 86 "$out/$scent-%d.webp"
  fi
done
for plate in notes-oud notes-veil notes-rouge house; do
  if test -f assets/source/$plate.png; then
    magick assets/source/$plate.png -strip -resize '1440x1440>' -quality 86 "$out/$plate.webp"
  fi
done
