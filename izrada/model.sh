#!/usr/bin/env bash
# 3D model kuće za sajt: bash izrada/model.sh <kuca>. Svjetlo se upisuje u tačke modela; urađeno se čuva u renderi/peceno_*.
set -e
cd "$(dirname "$0")/.."
k=$1; R=specs/001-sajt/dizajn/prototip/renderi
(cd specs/001-sajt/dizajn/prototip/blender && KUCA=$k "${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}" -b --factory-startup -P izvezi.py -- ../renderi/$k.glb 96) 2>&1 | grep -E "PECENO|GLB|rror"
pnpm dlx @gltf-transform/cli@4.5.1 weld $R/$k.glb $R/$k-w.glb >/dev/null
pnpm dlx @gltf-transform/cli@4.5.1 meshopt $R/$k-w.glb public/media/$k/model.glb --level medium >/dev/null
rm -f "$R/$k-w.glb"; ls -la public/media/$k/model.glb
