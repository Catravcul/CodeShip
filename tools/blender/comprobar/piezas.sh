#!/bin/bash
# Builds a dragon, renders the pieces asked for and puts each one under its blueprint sheet's crops, to compare them.
#   bash tools/blender/comprobar/piezas.sh <dragon> <tag> <piece,piece…> [output folder]
#   bash tools/blender/comprobar/piezas.sh dragon-sabana r9 cabeza,patas,vuelo
# Needs tools/blender/<dragon with _>.py (its piece mode, VPIEZA) and <dragon>.cajas beside this script. Writes
# <out>/prueba.glb, <out>/pieza/<piece>-<view>.jpg and <out>/cmp-<name>-<tag>.jpg; nothing in the repository changes.
set -u
D=$1; TAG=$2; PIEZAS=$3
cd "$(dirname "$0")/../../.." || exit 1
OUT=${4:-${TEMP:-/tmp}/$D}
mkdir -p "$OUT/pieza" || exit 1
command -v cygpath >/dev/null && OUT=$(cygpath -m "$OUT")  # Blender's Python wants C:/… paths
BL=${BLENDER:-"/c/Program Files/Blender Foundation/Blender 5.1/blender.exe"}
REF=docs/design/referencias
echo "OUT $OUT"
rm -f "$OUT/prueba.glb"
"$BL" -b --factory-startup --python "tools/blender/${D//-/_}.py" -- "$OUT/prueba.glb" "" "$OUT/pieza" "$PIEZAS" 2>&1 |
  grep -E "DRAGON|GLB|Error|Traceback|line [0-9]" | head -20
[ -f "$OUT/prueba.glb" ] || { echo "NO GLB: the script failed"; exit 1; }
# <dragon>.cajas: piece | comparison | sheet | x0,y0,x1,y1=view  x0,y0,x1,y1=view …
while IFS='|' read -r pz nombre lamina cajas; do
  pz=$(echo $pz); nombre=$(echo $nombre); lamina=$(echo $lamina)
  case "$pz" in ''|\#*) continue;; esac
  case ",$PIEZAS," in *",$pz,"*) ;; *) continue;; esac
  pares=()
  for c in $cajas; do pares+=("${c%%=*}=$OUT/pieza/$pz-${c#*=}.jpg"); done
  "$BL" -b --factory-startup --python tools/blender/comprobar/comparar.py -- "$REF/$lamina" "$OUT/cmp-$nombre-$TAG.jpg" "${pares[@]}" </dev/null 2>&1 | grep -E "CMP|Error"
done < "tools/blender/comprobar/$D.cajas"
