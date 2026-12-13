#!/usr/bin/env bash
# Ev Genci önizleme karışımı: videonun sesi (konuşma) + tema + efekt/ortam katmanı.
# Konuşma varken müzik sidechain ile kısılır; efektler kısılmaz. Sonuç -14 LUFS, tepe -1 dB.
# Kullanım: mix_evgenci.sh <video.mp4> <muzik.wav|-> <muzik_dB> <efekt.wav|-> <cikti.mp4>
set -euo pipefail
V="$1"; M="$2"; MDB="$3"; S="$4"; O="$5"
in=(-i "$V"); n=1; parts="[v]"
f="[0:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=2[v][sc];"
if [ "$M" != "-" ]; then
  in+=(-i "$M"); f+="[$n:a]volume=${MDB}dB[m];[m][sc]sidechaincompress=threshold=0.02:ratio=5:attack=30:release=450[md];"; parts+="[md]"; n=$((n+1))
else
  f+="[sc]anullsink;"
fi
if [ "$S" != "-" ]; then
  in+=(-i "$S"); f+="[$n:a]aformat=sample_rates=44100:channel_layouts=stereo[s];"; parts+="[s]"; n=$((n+1))
fi
f+="${parts}amix=inputs=${n}:normalize=0:duration=first,loudnorm=I=-14:TP=-1:LRA=11[a]"
ffmpeg -v error -y "${in[@]}" -filter_complex "$f" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k "$O"
