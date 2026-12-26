import bpy, sys
from mathutils import Vector
glb = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
for z0 in [float(a) for a in sys.argv[sys.argv.index("--") + 2].split(",")]:
    for o in bpy.data.objects:
        if o.type != "MESH": continue
        pts = [o.matrix_world @ v.co for v in o.data.vertices]
        # glTF import: Y up -> blender Z up handled by importer
        sl = [p for p in pts if abs(p.z - z0) < 0.008]
        if len(sl) > 8:
            print("Z %.2f %-14s x %.3f..%.3f  y %.3f..%.3f  n %d" % (z0, o.name[:14], min(p.x for p in sl), max(p.x for p in sl), min(p.y for p in sl), max(p.y for p in sl), len(sl)))
