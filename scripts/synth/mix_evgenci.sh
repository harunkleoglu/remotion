#!/usr/bin/env bash
# Ev Genci önizleme karışımı: videonun sesi (konuşma) + tema. Konuşma varken müzik sidechain ile kısılır, sonuç -14 LUFS.
# Kullanım: mix_evgenci.sh <video.mp4> <muzik.wav> <muzik_dB> <cikti.mp4>
set -euo pipefail
ffmpeg -v error -y -i "$1" -i "$2" -filter_complex "\
[0:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=2[v][sc];\
[1:a]volume=$3dB[m];\
[m][sc]sidechaincompress=threshold=0.02:ratio=5:attack=30:release=450:makeup=1[md];\
[v][md]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1:LRA=11[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k "$4"
