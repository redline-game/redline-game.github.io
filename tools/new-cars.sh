#!/bin/sh
# one car from a Sketchfab file to the game: tools/new-cars.sh kind in.glb gamename full lite
B=/Applications/Blender.app/Contents/MacOS/Blender;T=$(mktemp -d)
$B -b --factory-startup --python tools/sf_blender.py -- $1 $2 $T/a.glb $4 >$T/a.txt 2>&1 & $B -b --factory-startup --python tools/sf_blender.py -- $1 $2 $T/b.glb $5 >$T/b.txt 2>&1 & wait
grep -h "rror\|^?" $T/*.txt;node tools/pack-car.mjs $T/a.glb public/models/$3.glb | grep triangles | cut -c1-80;node tools/pack-car.mjs $T/b.glb public/models/$3_lite.glb | grep triangles | cut -c1-80;node tools/make-far.mjs $3
