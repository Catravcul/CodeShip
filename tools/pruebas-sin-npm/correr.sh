#!/usr/bin/env bash
# Runs pure tests (domain/) on a PC without npm: a tiny stand-in for vitest over the Node that Unity brings.
# No type check: that one is the CI's. NODE=<path> to use another Node (22.7 or later).
#   bash tools/pruebas-sin-npm/correr.sh src/modules/lengai/domain/centro-entrenamiento.test.ts [more tests…]
cd "$(dirname "$0")/../.." || exit 1
REPO="$(pwd -W 2>/dev/null || pwd)"; export REPO
NODE="${NODE:-$(command -v node || ls -d "/c/Program Files/Unity/Hub/Editor/"*/Editor/Data/PlaybackEngines/WebGLSupport/BuildTools/Emscripten/node/node.exe 2>/dev/null | tail -1)}"
[ -n "$NODE" ] || { echo "No hay Node: pásalo con NODE=<ruta>"; exit 1; }
mal=0
for f in "$@"; do
  echo "== $f"
  "$NODE" --no-warnings --experimental-transform-types --import "file:///${REPO#/}/tools/pruebas-sin-npm/reg.mjs" "$f" || mal=1
done
exit $mal
