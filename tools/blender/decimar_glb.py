# opt.py -- <in.glb> <out.glb> <name=ratio;name=ratio>   decimate the named meshes (collapse) and re-export
import bpy, sys, os, time
a = sys.argv[sys.argv.index("--") + 1:]
src, out = a[0], a[1]
spec = dict((k, float(v)) for k, v in (p.rsplit("=", 1) for p in a[2].split(";") if p))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
for o in list(bpy.context.scene.objects):
    if o.type != "MESH": continue
    r = None
    for k, v in spec.items():
        if o.name == k or o.data.name == k: r = v
    if r is None: continue
    t0 = time.time(); n0 = len(o.data.polygons)
    if o.data.shape_keys: print("SHAPEKEYS", o.name); continue
    bpy.context.view_layer.objects.active = o
    m = o.modifiers.new("dec", "DECIMATE"); m.ratio = r
    # the decimate has to run before the armature
    while o.modifiers[0] != m: bpy.ops.object.modifier_move_up(modifier=m.name)
    bpy.ops.object.modifier_apply(modifier=m.name)
    print("DEC %-36s %8d -> %8d  %.0fs" % (o.name, n0, len(o.data.polygons), time.time() - t0))
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_skins=True, export_animations=False, export_apply=False, export_materials="EXPORT")
print("OUT", os.path.getsize(out))
