#!/bin/bash
# render ShortVS01 by section (h264 video + lossless PCM audio in mkv), then concat and encode audio once to AAC
cd /d/lamvideoquaivat/spike-remotion
R=out/render_vs01
while read name a b; do
  [ -f $R/$name.mkv ] && { echo "skip $name"; continue; }
  echo "== $name $a-$b $(date +%T)"
  npx remotion render src/index.ts ShortVS01 $R/$name.mkv --codec=h264-mkv --audio-codec=pcm-16 --frames=$a-$b --gl=angle --log=error || { echo "FAIL $name"; exit 1; }
  echo "done $name $(date +%T)"
done <<LIST
1_mo_dau 0 2051
2_hiep1 2052 5134
3_hiep2 5135 8607
4_hiep3 8608 12223
5_hiep4 12224 15494
6_ket 15495 17047
LIST
ls $R/*.mkv | sed 's/^/file /;s/out\/render_vs01\///' | sed "s/file \(.*\)/file '\1'/" > $R/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $R/list.txt -c:v copy -af "alimiter=limit=0.79:attack=1:release=80:level=disabled" -c:a aac -b:a 192k -movflags +faststart $R/vs01_dau_truong_quai_vat.mp4 && echo "FINAL OK $(date +%T)"
