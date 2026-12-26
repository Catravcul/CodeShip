# goa.sh <id> <vistas,...>   Construye un personaje y junta sus vistas en $SP/rev.jpg (glb en $SP/glb3/<id>.glb).
# Vistas: cara, tres, frente, perfil, cuerpo, pies, torso.  SP es una carpeta de trabajo fuera del repo.
# Uso: SP=C:/ruta/de/trabajo bash tools/blender/revision/goa.sh kushal cara,perfil,cuerpo,pies
SP=${SP:?define SP con una carpeta de trabajo}
HERE=$(cd "$(dirname "$0")/../../.." && pwd); cd "$HERE"
BL="/c/Program Files/Blender Foundation/Blender 5.1/blender.exe"
B=C:/Users/Blein/Documents/BlenderAssets/human-base-meshes/x/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend
R=$SP/r2; mkdir -p "$SP/glb3" "$R"
"$BL" -b --factory-startup "$B" --python tools/blender/persona_realista.py -- "$SP/glb3" "$R" $1 $2 2>&1 | grep -E "robust|PERSONA|SONRISA|DEDOS|Error|Traceback|line [0-9]+" | head -20
L=$(echo $2 | tr ',' '\n' | sed "s#.*#$R/$1-&.jpg#" | paste -sd,)
"$BL" -b --factory-startup --python tools/blender/revision/sheet.py -- "$SP/rev.jpg" "$L" 2 2>&1 | grep -i error; true
