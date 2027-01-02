import bpy, sys
from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=a[0])
sc = bpy.context.scene
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = "ORTHO"; cam.data.ortho_scale = 0.36
t = Vector((0, 0, 1.64))
sc.render.engine = "BLENDER_WORKBENCH"; sc.display.shading.light = "STUDIO"; sc.display.shading.color_type = "RANDOM"
sc.render.resolution_x = 600; sc.render.resolution_y = 600
import colorsys
names = sorted(o.name for o in bpy.data.objects if o.type == "MESH")
for sx, tag in ((1, "izq"), (-1, "der")):
    cam.location = t + Vector((3.0 * sx, -0.35, 0.25))
    cam.rotation_euler = (t - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = a[1] + "-" + tag + ".png"
    bpy.ops.render.render(write_still=True)
print("NOMBRES", [n for n in names if not n.startswith("tira")])
