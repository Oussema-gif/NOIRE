#!/usr/bin/env bash
set -euo pipefail
export MAGICK_THREAD_LIMIT=2
mkdir -p assets/generated .work
# Editorial contact prints. No retouching of the source plates.
magick montage assets/source/{oud,veil,rouge,notes-oud,notes-veil,notes-rouge}.png \
  -geometry 450x281+2+2 -tile 3x2 -background '#140b07' -quality 94 assets/generated/materials.jpg
magick montage public/media/{oud,veil,rouge}-glass.webp -tile 3x1 -geometry 418x540+20+16 -background '#120b08' -quality 95 assets/generated/family.jpg
magick montage docs/screenshots/390-{oud,veil,rouge}.jpg -tile 3x1 -geometry 390x844+4+0 -background '#130c07' -quality 95 assets/generated/portrait.jpg
