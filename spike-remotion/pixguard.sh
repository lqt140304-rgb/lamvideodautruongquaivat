#!/bin/bash
# usage: pixguard.sh base|check  — approved episodes must stay pixel-identical after shared-file edits.
# Baselines live in out/base/<COMP>_<FRAME>.png (Remotion 4.0.547). 'base' only adds missing ones, never overwrites.
mode=${1:-check}; mkdir -p out/base out/guard
FRAMES="E001S1:40 E001S5:200 E002S1:30 E002S7:150 E002S10:100 EVS01S4:200 EVS01S9:120 EVS01S14:40 EVS01S24:60 EVS01S65:60"
for cf in $FRAMES; do c=${cf%%:*}; fr=${cf##*:}
  if [ "$mode" = base ]; then dst="out/base/${c}_${fr}.png"; [ -f "$dst" ] && continue; else dst="out/guard/now_${c}_${fr}.png"; fi
  npx remotion still src/index.ts "$c" "$dst" --frame=$fr --log=error >/dev/null || { echo "FAIL still $cf"; exit 1; }
done
[ "$mode" = base ] && { ls out/base/*.png; exit 0; }
python - $FRAMES <<'EOF'
import sys
from PIL import Image, ImageChops
bad = 0
for cf in sys.argv[1:]:
    c, fr = cf.split(':')
    a, b = Image.open(f'out/base/{c}_{fr}.png').convert('RGB'), Image.open(f'out/guard/now_{c}_{fr}.png').convert('RGB')
    same = a.size == b.size and ImageChops.difference(a, b).getbbox() is None
    print(('OK ' if same else 'DIFF ') + cf); bad += not same
sys.exit(1 if bad else 0)
EOF
