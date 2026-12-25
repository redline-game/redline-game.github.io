#!/bin/sh
# raw downloads -> compressed game assets
cd "$(dirname "$0")/.."
G=node_modules/.bin/gltf-transform
opt(){ $G optimize tools/raw/$1.glb public/models/$1.glb --compress meshopt --texture-compress webp --texture-size $2 --flatten false --join false --instance false --palette false --simplify false --prune-attributes false >/dev/null 2>&1 || echo "fail $1"; }
opt coupe 2048 & opt goblin 2048 & opt goblin_lite 1024 & opt hyper 2048 & opt hyper_lite 512 & opt s13 1024 & opt bike2 2048 & opt bike2_lite 1024 & opt props 1024 & opt trees 1024 &
# town parts are repeated hundreds of times, so they are simplified first
T=$(mktemp -d); $G weld tools/raw/town.glb $T/w.glb >/dev/null 2>&1 && $G simplify $T/w.glb $T/s.glb --ratio 0.4 --error 0.006 >/dev/null 2>&1 && $G optimize $T/s.glb public/models/town.glb --compress meshopt --texture-compress webp --texture-size 512 --flatten false --join false --instance false --palette false --simplify false --prune-attributes false >/dev/null 2>&1 || echo 'fail town'
# stunt circuits built by tools/ring_blender.py: positions keep 16 bits so the road matches the physics line
for c in skyline lagoon twins docks works crown pier foundry neon tide canyon frost caldera cloud; do $G meshopt tools/raw/ring_$c.glb public/models/ring_$c.glb --level medium --quantize-position 16 >/dev/null 2>&1 || echo "fail $c"; done
wait
for f in tools/raw/*_c.jpg tools/raw/*_n.jpg tools/raw/*_a.jpg; do b=$(basename $f .jpg); echo "$f $b"; done | xargs -P6 -L1 sh -c 'cwebp -quiet -q 82 $0 -o public/tex/$1.webp'
for b in twig trunk bark sbark; do cwebp -quiet -q 85 -alpha_q 95 tools/raw/${b}_c.png -o public/tex/${b}_c.webp; done
node tools/slim-lamp.mjs
opt places 1024 & wait
