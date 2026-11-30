#!/bin/bash
# usage: stills.sh OUT.png COMP:FRAME ...
out=$1; shift; files=()
for cf in "$@"; do c=${cf%%:*}; fr=${cf##*:}; f="out/st_${c}_${fr}.png"
  npx remotion still src/index.ts "$c" "$f" --frame=$fr --log=error >/dev/null 2>out/still_err.txt || { cat out/still_err.txt | grep -iE "error" -A6 | head -15; }
  files+=("$f"); done
python -c "
import sys
from PIL import Image
fs=sys.argv[2:];ims=[Image.open(f) for f in fs]
w,h=(432,768) if ims[0].height>ims[0].width else (640,360);ims=[im.resize((w,h)) for im in ims]
g=Image.new('RGB',(w*len(ims),h));[g.paste(im,(i*w,0)) for i,im in enumerate(ims)];g.save(sys.argv[1])" "$out" "${files[@]}"
