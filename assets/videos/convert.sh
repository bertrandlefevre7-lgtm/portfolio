#!/bin/bash
# Conversion des vidéos sources (assets/videos/src) en MP4 H.264 légers pour le web.
cd "$(dirname "$0")"
F=/Users/bertrandlefevre/.hermes/tools/ffmpeg-9.0.1-darwin-arm64/ffmpeg
enc() { "$F" -hide_banner -loglevel error -y -i "src/$1" -vf "$2" -r "$3" -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -profile:v high -movflags +faststart -c:a aac -b:a 128k -ac 2 "$4" && echo "ok $4"; }
enc "Apériniets final .mov" "scale=1280:-2" 25 aperiniets.mp4 &
enc "Havaniets Final .mov" "scale=1280:-2" 24 havaniets.mp4 &
enc "Botaniets final (1).mov" "crop=600:1080:660:0,scale=-2:960" 25 botaniets.mp4 &   # bandes noires latérales retirées
enc "Recupel BBQ.mov" "scale=1280:-2" 25 recupel-bbq.mp4 &
enc "Recupel Sport.mov" "scale=1280:-2" 25 recupel-sport.mp4 &
enc "Big Sister.mp4" "scale=1280:-2" 24 big-sister.mp4 &
wait
ls -la *.mp4
