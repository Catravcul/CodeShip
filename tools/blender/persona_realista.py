"""Realistic humans for CodeShip, built on Blender's Human Base Meshes (CC0).

Run with the bundle's .blend open (it is not in the repository: download human-base-meshes-bundle-v1.4.1.zip from
https://download.blender.org/demo/asset-bundles/human-base-meshes/ and unzip it anywhere):

    blender -b --factory-startup <bundle>/human_base_meshes_bundle.blend --python tools/blender/persona_realista.py -- \
        <out dir> [<renders dir>] [<id,id>]

Each person: the base body, scaled and posed onto the game's 19-joint skeleton (CUBE_FIGURE: arms down, shoulders,
knees and ankles on its pivots), skinned with heat weights; the face sculpted towards the person; then hair and
clothes, part by part.
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = ARGS[0] if ARGS else "public/modelos/personas"
OUT_RENDERS = ARGS[1] if len(ARGS) > 1 and ARGS[1] else None
ONLY = [s for s in ARGS[2].split(",") if s] if len(ARGS) > 2 else None
HERE = os.path.dirname(os.path.abspath(__file__))

# ── The game's skeleton (figure space: +Y up, faces +Z, left +X; Blender: (x, -z, y)) ──────────────────────────────
PIV = {
    "Hips": (None, (0, 0.95, 0)), "Back": ("Hips", (0, 0, 0)), "Chest": ("Back", (0, 0.29, 0)),
    "Neck": ("Chest", (0, 0.26, 0)), "Head": ("Neck", (0, 0.03, 0)),
}
for k, s in ((1, "Left"), (-1, "Right")):
    PIV[f"Scapula{s}"] = ("Chest", (0.08 * k, 0.23, 0))
    PIV[f"Shoulder{s}"] = (f"Scapula{s}", (0.17 * k, 0, 0))
    PIV[f"Forearm{s}"] = (f"Shoulder{s}", (0, -0.3, 0))
    PIV[f"Hand{s}"] = (f"Forearm{s}", (0, -0.28, 0))
    PIV[f"Thigh{s}"] = ("Hips", (0.1 * k, -0.06, 0))
    PIV[f"Shin{s}"] = (f"Thigh{s}", (0, -0.44, 0))
    PIV[f"Foot{s}"] = (f"Shin{s}", (0, -0.42, 0))
JOINTS = list(PIV)


def world_pivot(j):
    p, off = PIV[j]
    if p is None:
        return off
    q = world_pivot(p)
    return (q[0] + off[0], q[1] + off[1], q[2] + off[2])


REST = {j: world_pivot(j) for j in JOINTS}


def B(p):
    return Vector((p[0], -p[2], p[1]))


# ── The base bodies: where their joints are (Blender space, base mesh centred, before scaling) ─────────────────────
# Measured from horizontal slices of each mesh (knee and ankle at the leg's narrowest, the arm's line in its A pose).
BASES = {
    "mujer": dict(obj="GEO-body_female_realistic", height=1.641, joints={
        "Hips": (0, 0.0, 0.92), "Back": (0, 0.0, 0.95), "Chest": (0, 0.0, 1.14), "Neck": (0, 0.0, 1.385), "Head": (0, -0.01, 1.43),
        "HeadTop": (0, -0.01, 1.64),
        "Scapula": (0.06, 0.0, 1.355), "Shoulder": (0.165, 0.005, 1.36), "Forearm": (0.245, 0.02, 1.07),
        "Hand": (0.365, 0.0, 0.805), "HandTip": (0.415, -0.01, 0.66),
        "Thigh": (0.09, 0.0, 0.86), "Shin": (0.107, 0.015, 0.465), "Foot": (0.122, 0.035, 0.085), "Toe": (0.13, -0.11, 0.02),
    }),
    "hombre": dict(obj="GEO-body_male_realistic", height=1.684, joints={
        "Hips": (0, 0.0, 0.93), "Back": (0, 0.0, 0.96), "Chest": (0, 0.0, 1.16), "Neck": (0, 0.0, 1.42), "Head": (0, -0.01, 1.46),
        "HeadTop": (0, -0.01, 1.684),
        "Scapula": (0.065, 0.0, 1.39), "Shoulder": (0.19, 0.0, 1.39), "Forearm": (0.27, 0.02, 1.09),
        "Hand": (0.38, 0.0, 0.82), "HandTip": (0.43, -0.01, 0.67),
        "Thigh": (0.1, 0.0, 0.88), "Shin": (0.14, 0.02, 0.48), "Foot": (0.17, 0.04, 0.09), "Toe": (0.18, -0.11, 0.02),
    }),
}

# the game's figure is 1,78 m to the top of the head; the base is scaled to that before its joints are moved
GAME_TOP = 1.53 + 0.25


def src_joints(base, scale):
    """Each of the 19 joints' head and tail on the scaled base body (Blender space)."""
    J = {k: Vector(v) * scale for k, v in BASES[base]["joints"].items()}
    out = {}

    def side(v, k):
        return Vector((v.x * k, v.y, v.z))
    out["Hips"] = (J["Hips"], J["Hips"] + Vector((0, 0, -0.1)))
    out["Back"] = (J["Back"], J["Chest"])
    out["Chest"] = (J["Chest"], J["Neck"])
    out["Neck"] = (J["Neck"], J["Head"])
    out["Head"] = (J["Head"], J["HeadTop"])
    for k, s in ((1, "Left"), (-1, "Right")):
        out[f"Scapula{s}"] = (side(J["Scapula"], k), side(J["Shoulder"], k))
        out[f"Shoulder{s}"] = (side(J["Shoulder"], k), side(J["Forearm"], k))
        out[f"Forearm{s}"] = (side(J["Forearm"], k), side(J["Hand"], k))
        out[f"Hand{s}"] = (side(J["Hand"], k), side(J["HandTip"], k))
        out[f"Thigh{s}"] = (side(J["Thigh"], k), side(J["Shin"], k))
        out[f"Shin{s}"] = (side(J["Shin"], k), side(J["Foot"], k))
        out[f"Foot{s}"] = (side(J["Foot"], k), side(J["Toe"], k))
    return out


def dst_joints(src, P):
    """Where each joint's head and tail go on the game's skeleton (Blender space)."""
    R = {j: B(REST[j]) for j in JOINTS}
    out = {}
    out["Hips"] = (R["Hips"], R["Hips"] + Vector((0, 0, -0.1)))
    out["Back"] = (R["Back"], R["Chest"])
    out["Chest"] = (R["Chest"], R["Neck"])
    # the head keeps its size: neck and head move up by what the neck needs
    out["Neck"] = (R["Neck"], R["Head"])
    h = src["Head"][1] - src["Head"][0]
    out["Head"] = (R["Head"], R["Head"] + h)
    arm_x = P.get("armX", 0.22)  # the arm hangs a little inside the game's wide shoulder pivot
    for k, s in ((1, "Left"), (-1, "Right")):
        sh = Vector((arm_x * k, 0, R[f"Shoulder{s}"].z - P.get("armDrop", 0.0)))   # (lower: sloping shoulders)
        el = Vector((arm_x * k, 0, R[f"Forearm{s}"].z))
        wr = Vector((arm_x * k, 0, R[f"Hand{s}"].z))
        hand_len = (src[f"Hand{s}"][1] - src[f"Hand{s}"][0]).length
        out[f"Scapula{s}"] = (R[f"Scapula{s}"], sh)
        out[f"Shoulder{s}"] = (sh, el)
        out[f"Forearm{s}"] = (el, wr)
        out[f"Hand{s}"] = (wr, wr + Vector((0, -0.01, -hand_len)))
        th = Vector((R[f"Thigh{s}"].x, 0, R[f"Thigh{s}"].z))
        kn = Vector((R[f"Shin{s}"].x, 0, R[f"Shin{s}"].z))
        # the ankle stays as high as the body's own so the sole rests on the floor
        an = Vector((R[f"Foot{s}"].x, src[f"Foot{s}"][0].y, src[f"Foot{s}"][0].z))
        out[f"Thigh{s}"] = (th, kn)
        out[f"Shin{s}"] = (kn, an)
        toe = src[f"Foot{s}"][1] - src[f"Foot{s}"][0]
        out[f"Foot{s}"] = (an, an + toe)
    return out


def segment_matrix(s, d, stretch=True):
    """The affine map taking segment s=(head, tail) onto d: rotate, scale along the segment, translate."""
    sh, st = s
    dh, dt = d
    a = (st - sh)
    b = (dt - dh)
    rot = a.normalized().rotation_difference(b.normalized()).to_matrix().to_4x4()
    k = b.length / a.length if stretch else 1.0
    # scale along a's direction only
    n = a.normalized()
    S = Matrix.Identity(3)
    for i in range(3):
        for j in range(3):
            S[i][j] += (k - 1.0) * n[i] * n[j]
    return Matrix.Translation(dh) @ rot @ S.to_4x4() @ Matrix.Translation(-sh)


# ── Scene helpers ──────────────────────────────────────────────────────────────────────────────────────────────────
def keep_only(names):
    for o in list(bpy.data.objects):
        if o.name not in names:
            bpy.data.objects.remove(o, do_unlink=True)
    for c in list(bpy.data.collections):
        bpy.data.collections.remove(c)
    sc = bpy.context.scene
    for n in names:
        o = bpy.data.objects[n]
        if o.name not in sc.collection.objects:
            sc.collection.objects.link(o)


def select_only(objs, active):
    bpy.context.view_layer.update()
    for o in bpy.context.scene.objects:
        if o is not None:
            o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = active


def body_mesh(base):
    """The base body as a plain mesh at the multires' limit surface (subdivided once for the face's detail)."""
    name = BASES[base]["obj"]
    eyes = [f"{name}.eye.L", f"{name}.eye.R"]
    keep_only([name] + eyes)
    body = bpy.data.objects[name]
    for e in eyes:
        o = bpy.data.objects[e]
        mw = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = mw
    off = Vector((-body.location.x, 0, 0))
    body.location = (0, 0, 0)
    for e in eyes:
        bpy.data.objects[e].location += off
    if body.animation_data:
        body.animation_data_clear()
    for m in list(body.modifiers):
        if m.type not in ("MULTIRES",):
            body.modifiers.remove(m)
    atlas_uv(body)
    nmap = None
    # a copy at the base level: bone heat works on it (not on the subdivided mesh), its weights are then copied over
    cage = body.copy()
    cage.data = body.data.copy()
    cage.name = "pesos"
    bpy.context.scene.collection.objects.link(cage)
    for m in list(cage.modifiers):
        cage.modifiers.remove(m)
    for m in list(body.modifiers):
        if m.type == "MULTIRES":
            # the sculpt one level up: the face's shape without the base cage's facets
            m.levels = BASE_LEVEL
            select_only([body], body)
            bpy.ops.object.modifier_apply(modifier=m.name)
    mesh = body.data
    mesh.shade_smooth()
    body["cage"] = cage.name
    return body, [bpy.data.objects[e] for e in eyes], nmap


# The bundle's UVs are UDIM tiles (head halves on tiles 1001 and 1021, the body on the rest). One texture: the head's
# two halves get the top of the atlas, every other tile a cell in the bottom.
ATLAS = 1024
BASE_LEVEL = 1
HEAD_TILES = {(0, 0): (0.0, 0.5, 0.5, 0.5), (0, 2): (0.5, 0.5, 0.5, 0.5)}


def atlas_cell(tile, others):
    if tile in HEAD_TILES:
        return HEAD_TILES[tile]
    i = others.index(tile)
    cols, rows = 6, 4
    return ((i % cols) / cols, (i // cols) / rows * 0.5, 1 / cols, 0.5 / rows)


def atlas_uv(obj):
    me = obj.data
    src = me.uv_layers[0]
    uv = np.zeros(len(me.loops) * 2)
    src.data.foreach_get("uv", uv)
    uv = uv.reshape(-1, 2)
    tiles = {}
    for p in me.polygons:
        c = uv[p.loop_start:p.loop_start + p.loop_total].mean(0)
        tiles[p.index] = (int(math.floor(c[0])), int(math.floor(c[1])))
    others = sorted({t for t in tiles.values() if t not in HEAD_TILES})
    out = uv.copy()
    pad = 0.004
    for p in me.polygons:
        t = tiles[p.index]
        x0, y0, w, h = atlas_cell(t, others)
        sl = slice(p.loop_start, p.loop_start + p.loop_total)
        f = uv[sl] - np.array(t)
        out[sl, 0] = x0 + pad + f[:, 0] * (w - 2 * pad)
        out[sl, 1] = y0 + pad + f[:, 1] * (h - 2 * pad)
    dst = me.uv_layers.new(name="atlas")
    dst.data.foreach_set("uv", out.ravel())
    me.uv_layers.active = dst
    dst.active_render = True
    for l in [l for l in me.uv_layers if l.name != "atlas"]:
        me.uv_layers.remove(l)


def bake_multires_normals(obj, mod):
    """The sculpt's detail (the multires' top level) as a tangent-space normal map on the base mesh."""
    img = bpy.data.images.new("normales", ATLAS, ATLAS, alpha=False, float_buffer=False)
    img.colorspace_settings.name = "Non-Color"
    mat = bpy.data.materials.new("horneado")
    mat.use_nodes = True
    tex = mat.node_tree.nodes.new("ShaderNodeTexImage")
    tex.image = img
    mat.node_tree.nodes.active = tex
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    mod.levels = 0
    mod.render_levels = mod.total_levels
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.render.bake.use_multires = True
    sc.render.bake.margin = 6
    try:
        sc.render.bake.type = "NORMALS"
    except TypeError:
        pass
    for attr in ("bake_type",):
        if hasattr(sc.render, attr):
            setattr(sc.render, attr, "NORMALS")
    select_only([obj], obj)
    bpy.ops.object.bake_image()
    img.pack()
    obj.data.materials.clear()
    return img


def fit_to_skeleton(body, eyes, base, P):
    """Scale the body to the game's height, then move each limb onto the game's joints (arms down, legs in)."""
    scale = GAME_TOP / BASES[base]["height"] * P.get("bodyScale", 1.0)
    cage = bpy.data.objects[body["cage"]]
    for o in [body, cage] + eyes:
        o.scale = (scale, scale, scale)
        o.location = o.location * scale
        select_only([o], o)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for o in eyes:
        select_only([o], o)
        bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
    src = src_joints(base, scale)
    dst = dst_joints(src, P)

    # a rig on the body's own joints, its heat weights, then a pose that carries each joint to the game's
    arm = bpy.data.armatures.new("fuente")
    rig = bpy.data.objects.new("fuente", arm)
    bpy.context.scene.collection.objects.link(rig)
    select_only([rig], rig)
    bpy.ops.object.mode_set(mode="EDIT")
    ebs = {}
    for j in JOINTS:
        eb = arm.edit_bones.new(j)
        eb.head, eb.tail = src[j]
        if PIV[j][0]:
            eb.parent = ebs[PIV[j][0]]
        eb.use_connect = False
        ebs[j] = eb
    bpy.ops.object.mode_set(mode="OBJECT")
    select_only([cage, rig], rig)
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    missing = [v.index for v in cage.data.vertices if not v.groups]
    print("HEAT unweighted verts", len(missing))
    # the weights onto the subdivided body
    for j in JOINTS:
        body.vertex_groups.new(name=j)
    dt = body.modifiers.new("pesos", "DATA_TRANSFER")
    dt.object = cage
    dt.use_vert_data = True
    dt.data_types_verts = {"VGROUP_WEIGHTS"}
    dt.vert_mapping = "POLYINTERP_NEAREST"
    dt.layers_vgroup_select_src = "ALL"
    dt.layers_vgroup_select_dst = "NAME"
    select_only([body], body)
    bpy.ops.object.modifier_apply(modifier=dt.name)
    am = body.modifiers.new("fuente", "ARMATURE")
    am.object = rig
    bpy.data.objects.remove(cage, do_unlink=True)

    for pb in rig.pose.bones:
        pb.bone.inherit_scale = "NONE"
        pb.bone.use_inherit_rotation = False
    for j in JOINTS:
        pb = rig.pose.bones[j]
        D = segment_matrix(src[j], dst[j], stretch=j not in ("Head", "Neck", "Foot" + "Left", "FootRight", "HandLeft", "HandRight"))
        pb.matrix = D @ pb.bone.matrix_local
        bpy.context.view_layer.update()
    # the eyes follow the head
    Dh = segment_matrix(src["Head"], dst["Head"], stretch=False)
    for o in eyes:
        o.matrix_world = Dh @ o.matrix_world
        select_only([o], o)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # bake the pose into the mesh and keep the weights
    select_only([body], body)
    for m in body.modifiers:
        if m.type == "ARMATURE":
            bpy.ops.object.modifier_apply(modifier=m.name)
    body.parent = None
    bpy.data.objects.remove(rig, do_unlink=True)
    return body, eyes


def game_rig(objs):
    arm = bpy.data.armatures.new("esqueleto")
    rig = bpy.data.objects.new("esqueleto", arm)
    bpy.context.scene.collection.objects.link(rig)
    select_only([rig], rig)
    bpy.ops.object.mode_set(mode="EDIT")
    ebs = {}
    for j in JOINTS:
        eb = arm.edit_bones.new(j)
        h = B(REST[j])
        eb.head = h
        eb.tail = h + Vector((0, 0, 0.06))
        if PIV[j][0]:
            eb.parent = ebs[PIV[j][0]]
        ebs[j] = eb
    bpy.ops.object.mode_set(mode="OBJECT")
    for o in objs:
        o.parent = rig
        if not any(m.type == "ARMATURE" for m in o.modifiers):
            m = o.modifiers.new("esqueleto", "ARMATURE")
            m.object = rig
        else:
            for m in o.modifiers:
                if m.type == "ARMATURE":
                    m.object = rig
    return rig


def rigid(obj, joint):
    obj.vertex_groups.clear()
    g = obj.vertex_groups.new(name=joint)
    g.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")


# ── The face ───────────────────────────────────────────────────────────────────────────────────────────────────
# Landmarks of the fitted female base (Blender space, metres): the face is sculpted with soft displacements around
# them. Every op is mirrored left/right.
FACE = {
    "mujer": dict(eye=(0.0356, -0.121, 1.643), nose_tip=(0, -0.169, 1.614), mouth=(0, -0.157, 1.585),
                  corner=(0.024, -0.143, 1.585), chin=(0, -0.145, 1.545), cheek=(0.042, -0.125, 1.615),
                  ala=(0.016, -0.150, 1.607), bridge=(0, -0.145, 1.640), brow=(0.036, -0.135, 1.665),
                  jaw=(0.062, -0.07, 1.565)),
    "hombre": dict(eye=(0.0347, -0.118, 1.650), nose_tip=(0, -0.160, 1.618), mouth=(0, -0.150, 1.586),
                   corner=(0.030, -0.135, 1.584), chin=(0, -0.1415, 1.556), cheek=(0.042, -0.118, 1.620),
                   ala=(0.018, -0.145, 1.609), bridge=(0, -0.137, 1.655), brow=(0.036, -0.130, 1.672),
                   jaw=(0.062, -0.07, 1.565)),
}


def longer_face(c, P):
    """How far down each point goes to make the face longer from the nose to the chin (P["lowerFace"], metres at the
    chin): the mouth goes about half of it, the eyes and the neck stay."""
    y, z = c[..., 1], c[..., 2]
    return P.get("lowerFace", 0.0) * smoothstep_np(1.640, 1.545, z) * smoothstep_np(1.455, 1.535, z) * smoothstep_np(0.03, -0.05, y)


def sculpt(body, eyes, P):
    """Soft displacements of the face: each op moves the vertices near a landmark by an offset (or scales them about
    it), with a gaussian falloff of the given radii."""
    L = {k: np.array(v, dtype=float) for k, v in FACE[P["base"]].items()}
    me = body.data
    co = np.zeros(len(me.vertices) * 3)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    out = co.copy()
    for op in P.get("face", []):
        kind, where, sig, val = op[0], op[1], np.array(op[2], float), np.array(op[3], float)
        c = L[where] + (np.array(op[4], float) if len(op) > 4 else 0)
        # ("moveR"/"moveL": one side only, the person's right or left, for a lopsided smile)
        sides = (-1,) if kind == "moveR" else (1,) if kind == "moveL" else ((1, -1) if abs(c[0]) > 1e-4 else (1,))
        if kind in ("moveR", "moveL"):
            kind, c = "move", c * np.array([np.sign(c[0]) or 1, 1, 1])
        for sx in sides:
            cc = c * np.array([sx, 1, 1])
            d = (co - cc) / sig
            w = np.exp(-0.5 * (d * d).sum(1))[:, None]
            if kind == "move":
                out += w * (val * np.array([sx, 1, 1]))
            elif kind == "scale":
                out += w * ((co - cc) * (val - 1))
    if P.get("neckSlim"):
        k = P["neckSlim"] * smoothstep_np(1.425, 1.480, out[:, 2]) * smoothstep_np(1.600, 1.545, out[:, 2]) * smoothstep_np(-0.085, -0.050, out[:, 1])
        out[:, 0] *= 1 - k
        out[:, 1] -= 0.5 * k * (out[:, 1] - 0.0)
    if P.get("lowerFace"):
        out[:, 2] -= longer_face(out, P)
    me.vertices.foreach_set("co", out.ravel())
    me.update()
    if P.get("teeth"):
        open_mouth(body, P)
    if P.get("muscle"):
        # stronger arms, shoulders and chest: pushed out along the normals
        W = vgroup_weights(body)
        co = np.array([tuple(v.co) for v in me.vertices])
        nr = np.array([tuple(v.normal) for v in me.vertices])
        arm = sum(W[f"Shoulder{q}"] + 0.6 * W[f"Forearm{q}"] for q in ("Left", "Right"))
        chest = (W["Chest"] + W["ScapulaLeft"] + W["ScapulaRight"]) * smoothstep_np(1.20, 1.32, co[:, 2]) * smoothstep_np(1.52, 1.47, co[:, 2])
        co += nr * (P["muscle"] * np.clip(arm + 0.8 * chest, 0, 1) * smoothstep_np(0.95, 1.1, co[:, 2]))[:, None]
        me.vertices.foreach_set("co", co.ravel())
        me.update()
    if P.get("robust"):
        # a sturdier body: everything but the head, hands and feet grows outwards, the trunk most
        W = vgroup_weights(body)
        co = np.array([tuple(v.co) for v in me.vertices])
        nr = np.array([tuple(v.normal) for v in me.vertices])
        limb = sum(0.55 * W[f"Shoulder{q}"] + 0.35 * W[f"Forearm{q}"] + 0.6 * W[f"Thigh{q}"] + 0.35 * W[f"Shin{q}"] for q in ("Left", "Right"))
        still = W["Head"] + sum(W[f"{j}{q}"] for q in ("Left", "Right") for j in ("Hand", "Foot", "Shoulder", "Forearm", "Thigh", "Shin"))
        trunk = np.clip(1 - still, 0, 1) * (1 - 0.65 * smoothstep_np(1.44, 1.50, co[:, 2]))
        belly = 0.5 * np.exp(-((co[:, 2] - 1.08) / 0.12) ** 2) * (co[:, 1] < -0.02) * np.clip(1 - still, 0, 1)
        # the head and the neck keep their shape, whatever the weights say: a wider body must not change the face
        grow = (limb + trunk + belly) * smoothstep_np(1.490, 1.440, co[:, 2])
        # shoulders grow sideways, not upwards: no shoulder pads standing above the base of the neck
        nr[:, 2] -= np.clip(nr[:, 2], 0, None) * smoothstep_np(1.330, 1.400, co[:, 2])
        co += nr * (P["robust"] * grow)[:, None]
        print("robust: head moved", float(np.abs(P["robust"] * grow[co[:, 2] > 1.50]).max()))
        me.vertices.foreach_set("co", co.ravel())
        me.update()
    if P.get("waistIn") or P.get("hipsOut"):
        # an hourglass figure: the trunk narrows at the waist and widens at the hips (the arms and the hands stay)
        co = np.array([tuple(v.co) for v in me.vertices])
        W = vgroup_weights(body)
        arm_ = sum(W[f"{j}{q}"] for q in ("Left", "Right") for j in ("Shoulder", "Forearm", "Hand"))
        k = 1 - P.get("waistIn", 0.0) * np.exp(-((co[:, 2] - 1.13) / 0.075) ** 2) + P.get("hipsOut", 0.0) * np.exp(-((co[:, 2] - 0.93) / 0.085) ** 2)
        k = 1 + (k - 1) * np.clip(1 - arm_ * 2, 0, 1)
        yc_ = float(co[(np.abs(co[:, 2] - 1.05) < 0.05) & (arm_ < 0.1), 1].mean())
        half = np.where(co[:, 2] < 0.86, np.sign(co[:, 0]) * 0.085, 0.0)        # (below the crotch each thigh widens about its own axis)
        co[:, 0] = half + (co[:, 0] - half) * k
        co[:, 1] = yc_ + (co[:, 1] - yc_) * k
        me.vertices.foreach_set("co", co.ravel())
        me.update()
    if P.get("shoulderDrop"):
        # sloping shoulders: the top of each shoulder (the trapezius) comes down, the neck stays where it is
        co = np.array([tuple(v.co) for v in me.vertices])
        W = vgroup_weights(body)
        ax = np.abs(co[:, 0])
        k = smoothstep_np(0.040, 0.110, ax) * np.exp(-((co[:, 2] - P.get("shoulderZ", 1.46)) / np.where(co[:, 2] < P.get("shoulderZ", 1.46), P.get("shoulderBelow", 0.060), 0.060)) ** 2) * np.clip(1 - W["Head"] - W["Neck"], 0, 1) * smoothstep_np(1.520, 1.490, co[:, 2])
        co[:, 2] -= P["shoulderDrop"] * k
        me.vertices.foreach_set("co", co.ravel())
        me.update()
    k = P.get("eyeScale", 1.0)
    back = P.get("eyeBack", 0.0)
    for e in eyes:
        c = np.array([v.co for v in e.data.vertices])
        cen = (c.min(0) + c.max(0)) / 2
        c = cen + (c - cen) * k + np.array([0, back, 0])
        e.data.vertices.foreach_set("co", c.ravel())
        e.data.update()
        if P.get("lidsOver"):
            # moved lids must not sink into the eyeball: whatever did is laid over it, keeping its order in depth
            cen = (c.min(0) + c.max(0)) / 2
            r = float(np.linalg.norm(c - cen, axis=1).max())
            co = np.array([tuple(v.co) for v in me.vertices])
            off = co - cen
            d = np.linalg.norm(off, axis=1)
            lo, hi = r - 0.007, r + 0.0025
            inside = (d > lo) & (d < hi) & (off[:, 1] < -0.25 * r)
            new = r + 0.0004 + (d - lo) / (hi - lo) * 0.0021
            co[inside] = cen + off[inside] * (new[inside] / d[inside])[:, None]
            me.vertices.foreach_set("co", co.ravel())
            me.update()


def face_to_head(body):
    """The face turns whole with the head: the heat weights leave some of the neck on the chin and the cheeks, and the
    skin would lag behind the teeth and the eyes."""
    names = {g.index: g.name for g in body.vertex_groups}
    head = body.vertex_groups["Head"]
    for v in body.data.vertices:
        k = smoothstep(1.53, 1.56, v.co.z) * smoothstep(-0.04, -0.08, v.co.y)
        k = max(k, smoothstep(1.60, 1.64, v.co.z))
        if k <= 0:
            continue
        ws = {names[g.group]: g.weight for g in v.groups}
        for n_, w in ws.items():
            if n_ != "Head":
                body.vertex_groups[n_].add([v.index], w * (1 - k), "REPLACE")
        head.add([v.index], ws.get("Head", 0.0) * (1 - k) + k, "REPLACE")


def open_mouth(body, P):
    """A smile that shows the teeth. The base's lips meet in a slit over a mouth bag, so each vertex near the mouth
    belongs to the upper or the lower lip by its distance along the surface from a seed on each; the upper lip goes
    up and the lower down, most at the middle, nothing at the corners. Before that the lips and the bag are marked
    in a colour attribute, baked later for the paint."""
    import heapq
    me = body.data
    n = len(me.vertices)
    co = np.zeros(n * 3)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    nr = np.zeros(n * 3)
    me.vertices.foreach_get("normal", nr)
    nr = nr.reshape(-1, 3)
    m = np.array(FACE[P["base"]]["mouth"])
    slit = P.get("slitZ", 1.5805)
    region = np.linalg.norm(co - np.array([0, m[1] + 0.01, slit]), axis=1) < P.get("mouthR", 0.05)
    ev = np.zeros(len(me.edges) * 2, dtype=np.int64)
    me.edges.foreach_get("vertices", ev)
    ev = ev.reshape(-1, 2)
    ev = ev[region[ev[:, 0]] & region[ev[:, 1]]]
    adj = {}
    for a, b in ev:
        w = float(np.linalg.norm(co[a] - co[b]))
        adj.setdefault(a, []).append((b, w))
        adj.setdefault(b, []).append((a, w))

    def geodesic(seed):
        i0 = int(np.argmin(np.where(region, np.linalg.norm(co - np.array(seed), axis=1), 9)))
        dist = {i0: 0.0}
        q = [(0.0, i0)]
        while q:
            d, i = heapq.heappop(q)
            if d > dist.get(i, 9) or d > 0.06:
                continue
            for j, w in adj.get(i, []):
                if d + w < dist.get(j, 9):
                    dist[j] = d + w
                    heapq.heappush(q, (d + w, j))
        out = np.full(n, 9.0)
        for i, d in dist.items():
            out[i] = d
        return out
    up = geodesic((0, m[1] - 0.001, slit + 0.0065)) < geodesic((0, m[1] + 0.002, slit - 0.009))
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    # the lips (an ellipse about the slit, with the cupid's bow) and the bag behind them, for the paint
    lw = P.get("lipW", 0.026)
    dz = z - slit
    e = (x / lw) ** 2 + (dz / np.where(dz > 0, P.get("lipUp", 0.0085), P.get("lipLo", 0.0095))) ** 2
    e = e + np.where(dz > 0, 0.25 * np.exp(-(x ** 2) / (2 * 0.003 ** 2)), 0)
    inner = region & (nr[:, 1] > -0.15) & (y > m[1] + 0.004) & (np.abs(x) < P.get("bagW", 0.04)) & (np.abs(dz) < 0.021)
    lip = np.clip(1.25 - e, 0, 1) * (y < m[1] + 0.016)
    lip = np.where(inner & (y < m[1] + 0.016) & (np.abs(dz) < 0.012), np.maximum(lip, 0.8), lip)
    bag = inner & (y > m[1] + 0.009)
    col = me.color_attributes.new("campos", "FLOAT_COLOR", "POINT")
    data = np.zeros((n, 4))
    data[:, 0] = lip
    data[:, 1] = bag
    data[:, 3] = 1
    col.data.foreach_set("color", data.ravel())
    # the opening
    ow = P.get("openW", 0.024)
    shape = np.clip(1 - (np.abs(x) / ow) ** 2, 0, 1) ** 0.8
    fall = np.exp(-(dz ** 2) / (2 * 0.009 ** 2)) * smoothstep_np(m[1] + 0.03, m[1] + 0.012, y)
    lift, drop = P.get("teeth")
    region = 1 - smoothstep_np(P.get("mouthR", 0.05) - 0.013, P.get("mouthR", 0.05), np.linalg.norm(co - np.array([0, m[1] + 0.01, slit]), axis=1))   # no step at its edge
    out = co.copy()
    out[:, 2] += np.where(up, lift, -drop) * shape * fall * region
    # the corners go up (and a little back): the mouth bends into the smile
    # (smilePow > 2: the line stays straight and only its ends turn up; smileTilt: the person's right end higher)
    bend = np.clip(np.abs(x) / ow, 0, 1.15) ** P.get("smilePow", 2) * np.exp(-np.clip(np.abs(x) / ow - 1.0, 0, 9) ** 2 / 0.08)
    wide = np.exp(-(dz ** 2) / (2 * 0.011 ** 2)) * region * smoothstep_np(m[1] + 0.05, m[1] + 0.03, y)
    out[:, 2] += P.get("smileCurve", 0.003) * bend * wide
    out[:, 2] += P.get("smileTilt", 0.0) * np.clip(-x / ow, -1.2, 1.2) * wide
    out[:, 1] += 0.0015 * bend * wide
    out[:, 1] += np.where(up, 0.0, -0.0008) * shape * fall * region
    me.vertices.foreach_set("co", out.ravel())
    me.update()
    print("SONRISA upper", int((up & (region > 0)).sum()), "lower", int((~up & (region > 0)).sum()), "bag", int(bag.sum()))


def smoothstep_np(a, b, v):
    t = np.clip((v - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def build_teeth(P):
    """The teeth behind the open lips: an upper and a lower row, each a sheet along the dental arch with the teeth's
    edges marked (a notch at the biting edge, a groove in front), white turning grey to the back of the mouth."""
    m = np.array(FACE[P["base"]]["mouth"])
    slit = P.get("slitZ", 1.5805)
    parts = []
    widths = [0.0042, 0.0034, 0.0038, 0.0034, 0.0032, 0.0034]   # incisors, lateral, canine, premolars, molar
    wide = P.get("teethW", P.get("openW", 0.029)) / 0.029
    for row, (y0, top, bot, half) in {
        "arriba": (m[1] + 0.0075, slit + 0.016, slit - 0.0042 - P.get("teethLow", 0.0), 0.027 * wide),
        "abajo": (m[1] + 0.0115, slit - 0.0035, slit - 0.0095, 0.023 * wide),
    }.items():
        edges = np.cumsum([0] + widths)
        span = edges[-1]
        cols = []
        for side in (-1, 1):
            for k in range(len(widths)):
                for t in np.linspace(0, 1, 5):
                    cols.append((side * (edges[k] + t * widths[k]) / span, t))
        cols.sort(key=lambda c: c[0])
        cols = [c for i, c in enumerate(cols) if i == 0 or c[0] - cols[i - 1][0] > 1e-6]
        verts, colors, faces = [], [], []
        nrow = 6
        for c, t in cols:
            a = c * 1.15                                    # the arch: wide at the back, round in front
            px = half * math.sin(a) / math.sin(1.15)
            py = y0 + 0.02 * (1 - math.cos(a)) / (1 - math.cos(1.15))
            edge = math.sin(math.pi * t)                    # 0 between two teeth, 1 at a tooth's middle
            groove = (1 - edge) ** 3 * 0.0003
            curve = P.get("smileCurve", 0.003) * c * c                           # the smile line
            for r in range(nrow):
                v = r / (nrow - 1)
                if row == "arriba":
                    zz = top + (bot + curve + (1 - edge ** 0.5) * 0.0007 - top) * v
                else:
                    zz = top + curve - (1 - edge ** 0.5) * 0.0005 + (bot - top) * v
                verts.append((px, py + groove, zz))
                shade = (1 - 0.45 * abs(c) ** 2) * (1 - 0.18 * (1 - edge) ** 3)
                colors.append(shade)
        for i in range(len(cols) - 1):
            for r in range(nrow - 1):
                a_, b_ = i * nrow + r, (i + 1) * nrow + r
                faces.append((a_, b_, b_ + 1, a_ + 1))
        me = bpy.data.meshes.new(f"dientes-{row}")
        me.from_pydata(verts, [], faces)
        me.update()
        me.shade_smooth()
        ca = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        base = np.array(hexrgb(P.get("teethColor", 0xeee8dc)))
        cc = np.array([[*(base * s_), 1] for s_ in colors])
        ca.data.foreach_set("color", cc.ravel())
        obj = bpy.data.objects.new(f"dientes-{row}", me)
        bpy.context.scene.collection.objects.link(obj)
        mat = bpy.data.materials.new(f"dientes-{row}")
        mat.use_nodes = True
        nt = mat.node_tree
        vc = nt.nodes.new("ShaderNodeVertexColor")
        vc.layer_name = "Col"
        nt.links.new(vc.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Base Color"])
        nt.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.35
        nt.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (*base, 1)
        nt.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.22   # the lips shade them too much
        me.materials.append(mat)
        rigid(obj, "Head")
        parts.append(obj)
    return parts


# ── The skin's paint ───────────────────────────────────────────────────────────────────────────────────────────
def bake_positions(obj, attr=None):
    """Each texel's place on the body (Blender space), baked from the atlas UVs: the paint is drawn in 3D. With attr,
    the vertex colour attribute of that name instead."""
    img = bpy.data.images.new("posiciones", ATLAS, ATLAS, alpha=True, float_buffer=True)
    img.colorspace_settings.name = "Non-Color"
    mat = bpy.data.materials.new("posicion")
    mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    em = nt.nodes.new("ShaderNodeEmission")
    outn = nt.nodes.new("ShaderNodeOutputMaterial")
    if attr:
        geo = nt.nodes.new("ShaderNodeVertexColor")
        geo.layer_name = attr
        nt.links.new(geo.outputs["Color"], em.inputs["Color"])
    else:
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        nt.links.new(geo.outputs["Position"], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], outn.inputs["Surface"])
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nt.nodes.active = tex
    old = list(obj.data.materials)
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = 1
    sc.render.bake.use_multires = False
    sc.render.bake.margin = 4
    sc.render.bake.use_clear = True
    select_only([obj], obj)
    bpy.ops.object.bake(type="EMIT", margin=4, use_clear=True)
    px = np.array(img.pixels[:], dtype=np.float32).reshape(ATLAS, ATLAS, 4)
    obj.data.materials.clear()
    for m in old:
        obj.data.materials.append(m)
    bpy.data.images.remove(img)
    return px[..., :3], px[..., 3] > 0.5


def rgbv(h):
    """sRGB hex → sRGB floats (the paint is stored as an sRGB image)."""
    return np.array([((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255], dtype=np.float32)


def soft(d, w):
    """1 inside (d < 0), fading to 0 over w."""
    return np.clip(0.5 - d / w, 0, 1)


def paint_skin(body, eyes, P):
    pos, valid = bake_positions(body)
    L = {k: np.array(v, dtype=np.float32) for k, v in FACE[P["base"]].items()}
    for v in L.values():
        v[2] -= longer_face(v, P)
    skin = rgbv(P["skin"])
    X, Y, Z = pos[..., 0], pos[..., 1], pos[..., 2]
    col = np.empty((ATLAS, ATLAS, 3), np.float32)
    col[:] = skin
    rng = np.random.default_rng(3)
    # a little tone variation, smooth over the body (a sum of waves in 3D, so the atlas' seams don't show)
    var = (np.sin(X * 61 + Z * 23) + np.sin(Y * 47 - Z * 71 + 1.3) + np.sin(X * 37 + Y * 29 + Z * 13 + 2.1)) / 3
    col *= (1.0 + 0.025 * var)[..., None]

    def over(mask, c, a=1.0):
        m = np.clip(mask * a, 0, 1)[..., None]
        col[:] = col * (1 - m) + rgbv(c) * m if isinstance(c, int) else col * (1 - m) + c * m
    front = Y < -0.09
    AX = np.abs(X)
    ex, ey, ez = L["eye"]
    # warmth on the cheeks, nose and lips' surroundings
    blush = np.exp(-((AX - L["cheek"][0]) ** 2) / (2 * P.get("blushR", 0.018) ** 2) - ((Z - L["cheek"][2] + 0.008) ** 2) / (2 * (P.get("blushR", 0.018) * 0.78) ** 2)) * (soft(Y + 0.072, 0.030) if P.get("blushR") else front)
    over(blush, P.get("blushColor", 0xc0605a), P.get("blush", 0.22))
    if P.get("bindi"):                                           # a small dot between the brows
        over(np.exp(-(X ** 2 + (Z - ez - 0.030) ** 2) / (2 * 0.0026 ** 2)) * front, P["bindi"], 0.95)
    if P.get("facePaint"):                                       # painted lines: forehead to nose, lip to chin, dashes under the eyes
        fp = P["facePaint"]
        w_ = fp.get("w", 0.0022)
        mid = np.exp(-(X ** 2) / (2 * w_ ** 2)) * front
        over(mid * ((Z > ez + 0.012) & (Z < ez + 0.060)), fp.get("color", 0xf2ece0), fp.get("alpha", 0.9))
        over(mid * ((Z < L["chin"][2] + 0.030) & (Z > L["chin"][2] - 0.004)), fp.get("color", 0xf2ece0), fp.get("alpha", 0.9))
        for q in range(3):
            cx_ = L["cheek"][0] - 0.012 + 0.011 * q
            dash = np.exp(-((AX - cx_) ** 2) / (2 * 0.0020 ** 2) - ((Z - (ez - 0.020 - 0.002 * q)) ** 2) / (2 * 0.0042 ** 2)) * front
            over(dash, fp.get("color", 0xf2ece0), fp.get("alpha", 0.9))
    if P.get("rosy"):                                            # the nose, the mouth's surroundings and the chin
        low = np.exp(-(AX ** 2) / (2 * 0.034 ** 2) - ((Z - L["chin"][2] - 0.028) ** 2) / (2 * 0.026 ** 2)) * front
        over(low, P.get("blushColor", 0xc0605a), P["rosy"])
    # the brows: a band arching over each eye, thick at the inner end, hair strokes along it
    bc = P.get("browColor", 0x2a1c14)
    t = np.clip((AX - 0.013) / (0.064 - 0.013), 0, 1)
    arch = P.get("browArch", 1.0)
    bz = ez + P.get("browY", 0.0215) + 0.006 * arch * np.sin(np.pi * np.clip(t, 0, 1) ** P.get("browPeak", 0.85)) - P.get("browTail", 0.004) * t * t + P.get("browInner", 0.0) * (1 - t) ** 2 + P.get("browSlope", 0.0) * (t - 0.5)
    th = P.get("browThick", 0.0026) * (1.15 - 0.7 * t)
    if P.get("browMid"):
        # thickest over the eye, thin towards both ends
        th = P.get("browThick", 0.0026) * (0.55 + 0.60 * np.sin(np.pi * np.clip(t, 0, 1) ** 0.9)) * np.clip((1.06 - t) * 5, 0.25, 1)
    inside = (AX < 0.068) & (Y < -0.07) & (Z > ez)
    hairs = 1 - P.get("browNoise", 0.4) * rng.random((ATLAS, ATLAS)).astype(np.float32)
    if P.get("browHairs"):                                       # the hairs lean outwards; the edge follows them
        lean = np.sin(2 * np.pi * (AX - 0.9 * (Z - bz)) / 0.0019 + 2.6 * np.sin(AX * 700) + 1.9 * np.sin(AX * 1730 + Z * 300))
        hairs = hairs * (1 - P["browHairs"] * (0.5 - 0.5 * lean))
        th = th + 0.0004 * lean
    brow = soft(np.abs(Z - bz) - th, P.get("browSoft", 0.0012)) * inside * hairs * soft(P.get("browIn", 0.0135) - AX, P.get("browFade", 0.004)) * soft(AX - P.get("browOut", 0.066), 0.006)
    over(brow, bc, P.get("browAlpha", 0.85))
    # the lids: their margin is where the skin meets the eyeball; a dark lash line above, a soft one below
    for e in eyes:
        c = np.array([v.co for v in e.data.vertices])
        cen = (c.min(0) + c.max(0)) / 2
        r = (c.max(0) - c.min(0)).max() / 2
        d = np.sqrt(((pos - cen) ** 2).sum(-1)) - r
        near = (np.abs(X - cen[0]) < 0.02) & (np.abs(Z - cen[2]) < 0.014) & (Y < cen[1])
        up = (Z > cen[2] + 0.001) & near
        lo = (Z < cen[2] - 0.002) & near
        lash_ = P.get("lashW", 0.0016) * (1 + P.get("lashOut", 0.0) * np.clip((AX - abs(cen[0])) / 0.013, -0.4, 1))
        over(soft(d - lash_, 0.0012) * up, P.get("lashColor", 0x16100e), 0.9)
        over(soft(d - 0.0007, 0.001) * lo, 0x5a3428, 0.4)
        over(soft(np.abs(d - P.get("creaseD", 0.0045)) - 0.0006, 0.0016) * up, 0x6a4034, P.get("creaseA", 0.2))  # the lid's crease
        if P.get("wing"):                                        # winged eyeliner: a tapering stroke out and up from the outer corner
            sg_ = 1.0 if cen[0] > 0 else -1.0
            u_ = (X - cen[0]) * sg_ - r * 0.80
            k_ = np.clip(u_ / P["wing"], 0, 1)
            ln_ = cen[2] + 0.0005 + u_ * 0.50
            over(soft(np.abs(Z - ln_) - 0.0013 * (1 - k_), 0.0007) * (u_ > 0) * (u_ < P["wing"]) * (Y < cen[1] + 0.012), P.get("lashColor", 0x16100e), 0.95)
        if P.get("eyeShadow"):                                   # make-up over the lid, stronger at the outer corner
            over(soft(d - 0.0045, 0.0045) * up * np.clip(0.75 + (AX - abs(cen[0])) / 0.03, 0.3, 1), P.get("shadowColor", 0x4a352e), P["eyeShadow"])
    fields = None
    if body.data.color_attributes.get("campos"):
        fields, _ = bake_positions(body, "campos")
        body.data.color_attributes.remove(body.data.color_attributes["campos"])
    # the lips: an ellipse around the mouth, the colour stronger at the middle
    mx, my, mz = L["mouth"]
    lw = P.get("lipW", 0.026)
    up_h, lo_h = P.get("lipUp", 0.0075), P.get("lipLo", 0.0095)
    dz = Z - mz - P.get("lipCurve", 0.0) * np.clip(AX / lw, 0, 1.2) ** 2      # a closed smile: the lips' line curves up
    hh = np.where(dz > 0, up_h, lo_h)
    e = (X / lw) ** 2 + (dz / hh) ** 2
    # cupid's bow: the upper lip's edge dips at the middle
    e = e + np.where(dz > 0, 0.25 * np.exp(-(X ** 2) / (2 * 0.003 ** 2)), 0)
    if fields is not None:
        # an open smile: the lips and the mouth's inside were marked on the mesh before it opened
        over(np.clip(fields[..., 0], 0, 1), P.get("lipColor", 0x9a5458), P.get("lipAlpha", 0.6))
        deep = np.clip((Y - my - 0.009) / 0.02, 0, 1)
        inside = np.clip(fields[..., 1], 0, 1)
        over(inside, rgbv(0x6a2c2c) * (1 - 0.6 * deep[..., None]), 1.0)
    else:
        lips = soft(e - 1.0, 0.6) * (Y < my + 0.012)
        over(lips, P.get("lipColor", 0x9a5458), P.get("lipAlpha", 0.6))
        seam = soft(np.abs(dz - P.get("seam", 0.0)) - 0.0004, 0.001) * (np.abs(X) < lw * 0.95) * (Y < my + 0.012)
        over(seam, 0x4a2224, 0.5)
    # the smile's corners and the folds from the nose
    for sx in (1, -1):
        cx, cy, cz = L["corner"]
        dimple = np.exp(-((X - sx * (cx + 0.004)) ** 2) / (2 * 0.0025 ** 2) - ((Z - cz - 0.001) ** 2) / (2 * 0.003 ** 2))
        over(dimple, 0x7a4636, 0.3 * P.get("smile", 0.0))
    if P.get("fold"):
        # the smile's folds, from the wings of the nose to outside the mouth's corners
        ax_, az_ = L["ala"][0] + 0.004, L["ala"][2] + 0.003
        bx_, bz_ = L["corner"][0] + P.get("foldOut", 0.011), L["corner"][2] - P.get("foldDown", 0.004)
        t_ = np.clip((az_ - Z) / (az_ - bz_), 0, 1)
        fx_ = ax_ + (bx_ - ax_) * t_ ** 0.7 + 0.003 * np.sin(np.pi * t_)
        fold = np.exp(-((AX - fx_) / (0.0042 + 0.0030 * t_)) ** 2) * soft(Z - az_, 0.006) * np.clip(1.15 - t_, 0, 1) ** 0.6 * soft(bz_ - Z, 0.004) * front
        over(fold, 0x8a4e3c, P["fold"])
    if P.get("crow"):
        # smiling eyes: fine lines fanning out from the outer corners and a soft crease under the lids
        for dz0, sl in ((0.0015, 0.10), (-0.0040, -0.40)):
            u = (AX - ex - 0.0185) / 0.013
            line = np.exp(-((Z - (ez + dz0 + sl * (AX - ex - 0.0185))) / 0.0017) ** 2) * soft(-u, 0.4) * np.clip(1 - u, 0, 1)
            over(line * (Y < -0.05), 0xa86a4c, P["crow"])
        bag = np.exp(-((Z - (ez - 0.0125 + 14 * (AX - ex) ** 2)) / 0.0024) ** 2) * soft(np.abs(AX - ex) - 0.013, 0.008) * front
        over(bag, 0x9a6250, 0.8 * P["crow"])
    if P.get("foreheadLines"):
        # an older forehead: three fine lines across it, a little arched
        for k_ in range(3):
            zz_ = ez + 0.027 + 0.0085 * k_ + 0.0020 * np.cos(np.clip(AX / 0.045, 0, 1) * np.pi / 2)
            line = np.exp(-((Z - zz_) / 0.0012) ** 2) * soft(AX - 0.036 + 0.004 * k_, 0.010) * front
            over(line, 0x8a4e3c, P["foreheadLines"])
    if P.get("stubble"):
        # a shaven beard's shadow: jaw, chin and upper lip
        low = soft(Z - (1.585 + 0.55 * np.clip(AX - 0.030, 0, 0.06)), 0.040) * soft(1.532 - Z, 0.01)
        moust = np.exp(-((Z - mz - 0.013) / 0.005) ** 2) * soft(AX - 0.028, 0.012) * (Y < my + 0.02)
        beard = np.clip((0 if P.get("stubbleLip") else low * soft(AX - 0.085, 0.01)) + moust, 0, 1) * (Y < 0.0) * soft(Y + 0.030, 0.03)    # (stubbleLip: only over the lip)
        if fields is not None:
            beard = beard * (1 - np.clip(fields[..., 0] * 1.5 + fields[..., 1], 0, 1))
        over(beard * (0.6 + 0.4 * rng.random((ATLAS, ATLAS)).astype(np.float32)), P.get("beardColor", 0x4a3a34), P["stubble"])
    if P.get("underJaw"):
        # a shaven beard under the jaw: a shadow on the underside of the chin, out along the jaw's lower edge as far as
        # "reach" (0.02: the chin only; 0.07: back to the angle of the jaw)
        u_ = P["underJaw"]
        jz = u_.get("z", 1.553) + u_.get("rise", 0.35) * np.clip(Y + 0.090, 0, 0.090)    # (the jaw's lower edge, rising from the chin back to its angle)
        m_ = soft(Z - jz, 0.004) * soft((jz - u_.get("depth", 0.028)) - Z, 0.010) * soft(AX - u_.get("reach", 0.070), 0.008) * soft(Y - u_.get("back", 0.012), 0.008)
        over(m_ * (0.6 + 0.4 * rng.random((ATLAS, ATLAS)).astype(np.float32)), P.get("beardColor", 0x161210), u_.get("alpha", 0.45))
    if P.get("fade"):
        # a skin fade: the shaven sides and nape dark at the top, fading to skin over the ears; never the face or ears
        f_ = P["fade"]
        ear = np.clip(1.6 * np.exp(-((Y - 0.004) / 0.024) ** 2 - ((Z - 1.628) / 0.036) ** 2), 0, 1) * soft(0.066 - AX, 0.004)
        shade = np.clip((Z - f_.get("low", 1.600)) / (f_.get("high", 1.700) - f_.get("low", 1.600)), 0, 1) ** 1.3
        m_ = shade * soft(-0.068 - Y, 0.016) * soft(Z - 1.78, 0.01) * (1 - ear)
        over(m_ * (0.6 + 0.4 * rng.random((ATLAS, ATLAS)).astype(np.float32)), P.get("hairColor", 0x1a1410), f_.get("alpha", 0.85))
    if P.get("goatee"):
        # a goatee: a dense patch on the chin under the lower lip, narrower as it goes down
        zt, zb = mz - P.get("goateeTop", 0.013), P.get("goateeLow", 1.547)
        k_ = np.clip((zt - Z) / (zt - zb), 0, 1)
        half = P.get("goateeW", 0.017) * np.sqrt(np.clip(1 - (k_ * 0.95) ** 4, 0, 1))
        g_ = soft(np.abs(X) - half, 0.0035) * soft(zb - 0.002 - Z, 0.004) * soft(Z - zt, 0.003) * front
        over(g_ * (0.75 + 0.25 * rng.random((ATLAS, ATLAS)).astype(np.float32)), P.get("beardColor", 0x161210), P["goatee"])
    if P.get("candado"):
        # a "candado": the moustache goes down round the mouth's corners and closes under the lower lip, on the chin
        c_ = P["candado"]
        zc = mz - c_.get("drop", 0.006)
        r_ = np.sqrt((X / c_.get("w", 0.028)) ** 2 + ((Z - zc) / c_.get("h", 0.022)) ** 2)
        ring = soft(np.abs(r_ - 1.0) - c_.get("band", 0.16), 0.06) * (Z < mz + 0.004) * front
        over(ring * (0.65 + 0.35 * rng.random((ATLAS, ATLAS)).astype(np.float32)), P.get("beardColor", 0x161210), c_.get("alpha", 0.8))
    if P.get("moustache"):
        # a thin, sparse moustache: two arcs over the lip, denser towards the corners, and a shade under the lower lip
        arc = mz + P.get("moustY", 0.0115) - 0.0075 * np.clip((AX - 0.006) / 0.024, 0, 1.2) ** 1.6
        mmin = P.get("moustMin", 0.45)                   # how dense it is in the middle (1 = a full moustache)
        m_ = soft(np.abs(Z - arc) - P.get("moustThick", 0.0022), 0.0030) * soft(AX - P.get("moustW", 0.028), 0.006) * (mmin + (1 - mmin) * np.clip(AX / 0.018, 0, 1)) * (Y < my + 0.03)
        tuft = P.get("moustTuft", 0.45) * np.exp(-(X / 0.006) ** 2 - ((Z - (mz - 0.0165)) / 0.003) ** 2) * front
        over((m_ + tuft) * (0.5 + 0.5 * rng.random((ATLAS, ATLAS)).astype(np.float32)), P.get("beardColor", 0x3a261e), P["moustache"])
    if (P.get("skirt") or {}).get("layered"):
        # shorts under the short skirt, for when a leg goes up
        shorts = soft(0.72 - Z, 0.004) * soft(Z - 1.06, 0.004) * (AX < 0.185)
        # (the texels on the atlas' seams mix two far places of the body: not those)
        for ax in (0, 1):
            for sh in (1, -1):
                shorts = shorts * (np.abs(Z - np.roll(Z, sh, ax)) < 0.02)
        over(shorts, P["skirt"]["color"], 1.0)
    if P.get("hair"):
        # under the hair the scalp takes its colour, so no skin shows between the strands
        th = np.arctan2(X, -(Y - HEAD_C.y))
        grid = np.linspace(-math.pi, math.pi, 721)
        hz = np.interp(th, grid, [hairline_z(a, P) for a in grid])
        rough = 0.004 * (np.sin(th * 41 + Z * 300) + np.sin(th * 97 - Z * 190)) * 0.5 if P.get("curls") else 0.0
        if P.get("swept") or P.get("short"):
            rough = -0.0015 + 0.0016 * (np.sin(th * 143 + 9 * np.sin(th * 11)) + np.sin(th * 251 + 2)) * (np.abs(th) < 1.2)
        scalp = soft(hz + (-0.001 if P.get("curls") else 0.004) + rough - Z, P.get("scalpSoft", 0.010) if P.get("curls") or P.get("swept") or P.get("short") else 0.006) * (Z > 1.55)
        if P.get("sideburn"):
            lo = np.interp(th, grid, [sideburn_z(a, P) for a in grid])
            sb = P["sideburn"]
            scalp = np.maximum(scalp, soft(lo - 0.001 - Z, 0.007) * (np.abs(th) > sb["from"]) * (np.abs(th) < sb["to"] + 0.02) * (Z > 1.55))
        over(scalp, P.get("hairColor", 0x2a1a12), 0.95)
    col[~valid] = skin
    rgba = np.concatenate([col, np.ones((ATLAS, ATLAS, 1), np.float32)], -1)
    img = bpy.data.images.new(f"piel", ATLAS, ATLAS, alpha=False)
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    return img


# ── Hair ───────────────────────────────────────────────────────────────────────────────────────────────────────
HEAD_C = Vector((0, -0.012, 1.655))


def smoothstep(a, b, v):
    t = min(max((v - a) / (b - a), 0.0), 1.0)
    return t * t * (3 - 2 * t)


def hairline_z(th, P):
    """How low the hair comes at each angle around the head (th = 0 the face's middle, ±pi the nape)."""
    a = abs(th)
    if P.get("hairline"):
        ts, zs = zip(*P["hairline"])
        z = float(np.mean(np.interp(np.abs(a + np.linspace(-0.1, 0.1, 9)), ts, zs)))
        # combed to one side: the hair covers more of the forehead there (the sign is the side)
        s_ = P.get("hairSide", 0.0)
        return z - abs(s_) * math.exp(-((th * math.copysign(1, s_) - P.get("hairSideAt", 0.62)) / 0.30) ** 2) if s_ else z
    front = 1.722   # the forehead's hairline
    temple = P.get("hairTemple", 1.70)
    ear = P.get("hairEar", 1.672)        # over the ear
    nape = P.get("hairNape", 1.585)
    if a < 0.55:
        return front + (temple - front) * smoothstep(0.0, 0.55, a) - 0.004 * math.cos(a * 4)
    if a < 1.3:
        return temple + (ear - temple) * smoothstep(0.55, 1.3, a)
    return ear + (nape - ear) * smoothstep(1.75, 2.4, a)


def sheet(cols, nrow, closed, tfun):
    """Columns of points (each resampled to nrow points along its length) joined into a sheet of quads."""
    verts, uvs = [], []
    ncol = len(cols)
    for i, pts in enumerate(cols):
        L = [0.0]
        for a, b in zip(pts, pts[1:]):
            L.append(L[-1] + (b - a).length)
        tot = L[-1] or 1.0
        j = 0
        for r in range(nrow):
            s_ = r / (nrow - 1) * tot
            while j < len(L) - 2 and L[j + 1] < s_:
                j += 1
            seg = (L[j + 1] - L[j]) or 1.0
            q = pts[j].lerp(pts[j + 1], (s_ - L[j]) / seg) if len(pts) > 1 else pts[0]
            verts.append(q)
            uvs.append((i / ncol * P_UREP, tfun(i, r / (nrow - 1), tot)))
    faces = []
    for i in range(ncol if closed else ncol - 1):
        i2 = (i + 1) % ncol
        for r in range(nrow - 1):
            a, b = i * nrow + r, i2 * nrow + r
            faces.append((a, b, b + 1, a + 1))
    return verts, faces, uvs


P_UREP = 4.0


def combed_hair(bvh, P):
    """Long hair combed from a side part: every strand leaves the part line, sweeps over the head to behind the ear
    (the front ones along the hairline, the back ones straight down) and then falls. The sheet stands off the scalp
    with real volume, rising steeply from the hairline, and loose locks lie over it."""
    part = P.get("part", 0.4)
    vol = P.get("hairVol", 0.022)
    tip_z = P.get("hairEnd", 1.25)
    nq, nu, nf = P.get("combCols", 60), 26, 26
    end = 1.69                                             # the strands pass over the ear and fall behind it

    def towards(th, z):
        """The direction from the head's centre to the scalp at that angle and height."""
        r = 0.085
        for _ in range(4):
            d = Vector((math.sin(th) * r, -math.cos(th) * r, z - HEAD_C.z)).normalized()
            hit = bvh.ray_cast(HEAD_C, d)[0]
            if hit is None:
                break
            r = max(math.hypot(hit.x, hit.y - HEAD_C.y), 0.03)
        return d

    back = P.get("swept")

    def swept(sx, q, extra, wander):
        """A strand combed straight back: it is born at the hairline (q 1 at the middle of the forehead, 0 by the ear)
        and runs over the head to the back, the side ones passing over the ear to fall right behind it."""
        pts = []
        th0 = sx * back.get("to", 1.10) * (1 - q) + wander
        r0 = towards(th0, hairline_z(th0, P) + 0.001)
        # the side strands turn around the ear, lower and further forward than the middle of the head
        c0 = HEAD_C + Vector(back.get("ear", (0, -0.022, -0.026))) * (1 - q) ** 2
        born = bvh.ray_cast(HEAD_C, r0)[0]
        r0 = (born - c0).normalized() if born is not None else r0
        l0, p0 = r0.x, math.atan2(r0.z, -r0.y)
        l1, p1 = sx * (back.get("edge", 0.90) * (1 - q) ** 0.8 - 0.04 * q ** 8), math.pi + back.get("down", 0.10) + back.get("low", 0.35) * (1 - q) ** 2
        for k in range(nu):
            u = (k / (nu - 1)) ** 1.35                       # closer together where the hair is born
            lx = l0 + (l1 - l0) * smoothstep(0, 1, u)
            lx = sx * min(sx * lx + back.get("over", 0.085) * (1 - q) ** 2 * math.sin(math.pi * u), 0.985)   # close over the ear
            ph = p0 + (p1 - p0) * u
            w = math.sqrt(max(1 - lx * lx, 0.0))
            d = Vector((lx, -w * math.cos(ph), w * math.sin(ph))).normalized()
            hit = bvh.ray_cast(c0, d)[0]
            if hit is None:
                continue
            rise = 1 - math.exp(-u / back.get("rise", 0.10))
            relief = (math.sin(q * 95 + 2.2 * u) + 0.6 * math.sin(q * 211 + 3.1 * u + 1)) * P.get("locks", 0.0012)
            side = 1 - 0.45 * smoothstep(0.55, 0.0, q)
            pts.append(hit + d * (0.0008 + rise * (vol * side + relief) + extra * math.sin(math.pi * min(u * 1.2 + 0.05, 1))))
        return pts

    def strand(sx, q, extra=0.0, wander=0.0, tip=0.0):
        pts = swept(sx, q, extra, wander) if back else []
        for k in range(0 if back else nu):
            u = k / (nu - 1)
            th = part + (sx * end - part) * u
            h = towards(th, hairline_z(th, P) + 0.001)
            el = math.radians(90 - 92 * u)
            m = Vector((sx * 0.02 * u, math.cos(el), math.sin(el)))   # over the crown and down the back
            qq = min(max(q + wander * math.sin(math.pi * u), 0.0), 1.0)
            d = (h * (1 - qq) + m * qq).normalized()
            hit = bvh.ray_cast(HEAD_C, d)[0]
            if hit is None:
                continue
            rise = 1 - math.exp(-qq / P.get("hairRise", 0.045))   # steep at the hairline
            root = 1 - P.get("partDeep", 0.45) * (1 - smoothstep(0.0, 0.16, u))      # a soft valley at the part
            side = 1 - 0.78 * smoothstep(0.35, 0.92, u)
            relief = (math.sin(q * 78 + 2.2 * u) + 0.6 * math.sin(q * 171 + 3.1 * u + 1)) * P.get("locks", 0.0012)
            lift = 0.0012 + rise * (vol * root * side + relief * smoothstep(0.02, 0.2, u)) + extra * math.sin(math.pi * min(u * 1.2 + 0.1, 1))
            pts.append(hit + d * lift)
        top = len(pts)
        p = pts[-1].copy()
        vel = (pts[-1] - pts[-2]).normalized()
        step = 0.012
        goal = tip_z + tip + 0.045 * (1 - q) ** 2 + 0.013 * math.sin(q * 37 + sx) + 0.009 * math.sin(q * 91)
        while p.z > goal and len(pts) < 160:
            vel = (vel * 0.72 + Vector((0, P.get("hairBack", 0.0) * smoothstep(1.60, 1.50, p.z), -1)) * 0.28).normalized()
            p = p + vel * step
            if back:                                           # down the back, never over the shoulder
                low = smoothstep(1.60, 1.50, p.z)
                p.y += max(back.get("behind", 0.062) - p.y, 0) * 0.30 * low
                wide = 0.115 - 0.020 * low
                p.x = max(-wide, min(wide, p.x))
            wave = 0.0016 * math.sin(p.z * 42 + q * 9)
            p.x += wave
            for _ in range(3):
                loc, nrm, idx, dist = bvh.find_nearest(p)
                if loc is None:
                    break
                keep = 0.008 + 0.006 * q + extra
                if (p - loc).dot(nrm) < 0 or dist < keep:
                    p = loc + nrm * keep
            pts.append(p.copy())
        # no step where the strand leaves the head (the rays may catch the back of the ear)
        for _ in range(14):
            old = [q_.copy() for q_ in pts]
            for i in range(max(top - 9, 1), min(top + 10, len(pts) - 1)):
                pts[i] = old[i] * 0.4 + (old[i - 1] + old[i + 1]) * 0.3
        fall = P.get("hairFall", 0.0)
        x0 = abs(pts[top - 1].x)
        for n_, q_ in enumerate(pts[top:]):                    # behind a collar or a thick jacket, not through it
            q_.y += P.get("hairOff", 0.0) * (smoothstep(1.60, 1.53, q_.z) if back else smoothstep(0, 12, n_))
            if fall:                                           # loose hair keeps the head's width instead of hugging the neck
                q_.x = sx * max(sx * q_.x, (x0 if not back else x0 * smoothstep(1.0, 0.85, q)) * (1 + fall * smoothstep(0, 18, n_)))
        return pts, top

    def resample(pts, n):
        L = [0.0]
        for a, b in zip(pts, pts[1:]):
            L.append(L[-1] + (b - a).length)
        out, j = [], 0
        for r in range(n):
            s_ = r / (n - 1) * L[-1]
            while j < len(L) - 2 and L[j + 1] < s_:
                j += 1
            out.append(pts[j].lerp(pts[j + 1], (s_ - L[j]) / ((L[j + 1] - L[j]) or 1)))
        return out

    verts, faces, uvs = [], [], []
    for sx in (1, -1):
        base = len(verts)
        for i in range(nq):
            q = (i / (nq - 1)) ** (1.0 if back else 1.5)      # denser by the hairline
            pts, top = strand(sx, q)
            row = pts[:top] + resample(pts[top - 1:], nf + 1)[1:]
            row = row if len(row) == nu + nf else resample(pts, nu + nf)
            for r, v in enumerate(row):
                verts.append(v)
                uvs.append((i / nq * P_UREP, 1 - r / (nu + nf - 1)))
        n = nu + nf
        for i in range(nq - 1):
            for r in range(n - 1):
                a, b = base + i * n + r, base + (i + 1) * n + r
                faces.append((a, b, b + 1, a + 1) if sx > 0 else (a, a + 1, b + 1, b))
    # loose locks over the sheet: ribbons with a rounded section, thin at both ends
    rng = np.random.default_rng(11)
    sb = P.get("sideburn")
    for k in range(sb.get("n", 22) * 2 if sb else 0):
        # the hair in front of the ears: short locks from the hairline down to a soft point
        sx = 1 if k % 2 else -1
        f_ = (k // 2 + 0.5) / sb.get("n", 22)
        th0 = sb["from"] + (sb["to"] - sb["from"]) * f_
        z0, z1 = hairline_z(th0, P) + 0.016, sideburn_z(th0 + 0.05, P) + 0.003 + 0.009 * rng.random()
        row = []
        for r in range(10):
            t = r / 9
            h = bvh.ray_cast(HEAD_C, towards(sx * (th0 + 0.05 * t), z0 + (z1 - z0) * t))
            row.append(h[0] + h[1] * (0.0012 + 0.0026 * math.sin(math.pi * min(1, 0.25 + 0.75 * t))))
        base = len(verts)
        shift = rng.random() * P_UREP * 0.4
        for r, v in enumerate(row):
            along = (row[min(r + 1, 9)] - row[max(r - 1, 0)]).normalized()
            o = (v - HEAD_C).normalized()
            side_ = along.cross(o).normalized() * 0.0042 * (1 - 0.96 * (r / 9) ** 1.6)
            for c in (-1, 0, 1):
                verts.append(v + side_ * c - o * 0.0010 * abs(c))
                uvs.append((shift + c * 0.03, 1 - r / 9))
        for r in range(9):
            for c in range(2):
                a = base + r * 3 + c
                faces.append((a, a + 1, a + 4, a + 3))
    for k in range(back.get("roots", 260) if back else 0):
        # the hair as it is born: fine short locks from just before the hairline, lying back over the rest
        sx = 1 if k % 2 else -1
        q = ((k + rng.random()) / back.get("roots", 260)) ** 0.9
        pts = swept(sx, q, 0.0010, 0.02 * (rng.random() - 0.5))[:int(9 + 6 * rng.random())]
        if len(pts) < 6:
            continue
        ahead = (pts[0] - pts[2]).normalized() * (0.0005 + 0.0028 * rng.random())
        loc, nrm, _, _ = bvh.find_nearest(pts[0] + ahead)
        row = resample([loc + nrm * 0.0005] + pts, 12)
        base = len(verts)
        shift = rng.random() * P_UREP * 0.4
        w = 0.0007 + 0.0008 * rng.random()
        for r, v in enumerate(row):
            t = (row[min(r + 1, 11)] - row[max(r - 1, 0)]).normalized()
            o = (v - HEAD_C).normalized()
            across = t.cross(o).normalized() * w * min(1.0, 0.12 + r / 4) * min(1.0, (11 - r) / 4 + 0.05)
            for c in (-1, 1):
                verts.append(v + across * c + o * 0.0004)
                uvs.append((shift + c * 0.02, 1 - 0.4 * r / 11))
        for r in range(11):
            a = base + r * 2
            faces.append((a, a + 1, a + 3, a + 2))
    for k in range(P.get("looseLocks", 46)):
        sx = 1 if k % 2 else -1
        q = 0.03 + 0.95 * ((k + rng.random()) / P.get("looseLocks", 46))
        pts, _ = strand(sx, q, 0.0022 + 0.002 * rng.random(), 0.05 * (rng.random() - 0.5), 0.06 * (rng.random() - 0.3))
        row = resample(pts, 34)
        w = 0.005 + 0.005 * rng.random()
        base = len(verts)
        shift = rng.random() * P_UREP * 0.4
        for r, v in enumerate(row):
            t = (row[min(r + 1, 33)] - row[max(r - 1, 0)]).normalized()
            loc, nrm, idx, dist = bvh.find_nearest(v)
            o = (v - loc).normalized()
            across = t.cross(o).normalized()
            s_ = r / 33
            wid = w * min(1.0, s_ / 0.12 + 0.1) * min(1.0, (1 - s_) / 0.3 + 0.04)
            for c in (-1, 0, 1):
                verts.append(v + across * wid * c - o * (0.003 * abs(c)))
                uvs.append((shift + (c + 1) * 0.06, 1 - s_))
        for r in range(33):
            for c in range(2):
                a = base + r * 3 + c
                faces.append((a, a + 1, a + 4, a + 3))
    return verts, faces, uvs


def curls(bvh, P):
    """Loose curls over the cap: each is a ribbon wound in a lazy helix that lies over the scalp. On top they run
    forward and to one side, and the front ones fall over the forehead; behind, they run down to the nape."""
    rng = np.random.default_rng(P.get("curlSeed", 5))
    side = P.get("curlSide", -0.5)
    low = P.get("curlLow", 1.705)                             # under this the hair is cropped: no curls
    tidy = P.get("curlTidy", 0.0)                             # 0 tousled … 1 combed: locks side by side, waving together
    verts, faces, uvs = [], [], []
    n, steps = P.get("curls", 260), 20
    made = tries = 0
    locks = []
    while made < n and tries < n * 12:
        tries += 1
        # roots spread evenly over the top (a low-discrepancy sequence), each a little off its place
        u_ = ((tries * 0.7548777) % 1.0)
        th = (tries * 0.5698403 * 2 * math.pi + 0.3 * rng.random()) % (2 * math.pi) - math.pi
        el = math.asin(min(0.999, 1.0 - 0.93 * u_ + 0.03 * (rng.random() - 0.5)))
        d = Vector((math.sin(th) * math.cos(el), -math.cos(th) * math.cos(el), math.sin(el)))
        hit, nrm, _, _ = bvh.ray_cast(HEAD_C, d)
        if hit is None or hit.z < max(P.get("curlMin", 1.665), hairline_z(th, P) + 0.005):
            continue
        made += 1
        fwd = smoothstep(0.035, -0.060, hit.y)
        size = smoothstep(low - 0.035, low + 0.010, hit.z) * (0.28 + 0.72 * fwd)
        size = max(0.24, size * (1 - 0.6 * smoothstep(0.052, 0.080, abs(hit.x))))
        front = smoothstep(0.045, -0.01, hit.y)
        flow = Vector((side, -1, 0)) * front + Vector((0.25 * side, 0.9, -0.5)) * (1 - front)
        a = (rng.random() - 0.5) * 1.5 * (1 - 0.8 * tidy)
        flow = (Matrix.Rotation(a, 3, "Z") @ flow).normalized()
        length = (0.060 + 0.045 * rng.random()) * (1.0 if front > 0.5 else 0.6) * (0.7 if el > 1.15 else 1.0) * (0.35 + 0.65 * size) * (1 + 0.35 * tidy)
        rad = (0.0055 + 0.0060 * rng.random()) * (0.3 + 0.7 * size) * (1 - 0.45 * tidy)
        turns = (1.1 + 1.0 * rng.random()) * (1 - 0.45 * tidy)
        ph0 = rng.random() * 6.28 * (1 - tidy) + tidy * (hit.y * 70 + hit.x * 22 + 0.9 * rng.random())
        w = (0.0040 + 0.0034 * rng.random()) * (0.5 + 0.5 * size)
        height = P.get("hairVol", 0.02) * (0.55 + 0.65 * rng.random()) * size
        height = max(height, 0.0085 + 0.004 * rng.random())       # over the cropped hair, never under it
        steps = 20 if size > 0.45 else 13
        p, f = hit - flow * 0.016 * tidy, flow                    # from a little behind the root: no bare line where the flows part
        centre, outs = [], []
        for k in range(steps):
            t = k / (steps - 1)
            dd = (p - HEAD_C).normalized()
            h2, n2, _, _ = bvh.ray_cast(HEAD_C, dd)
            if h2 is None or (abs(h2.x) > 0.078 and h2.z < 1.678 and -0.045 < h2.y < 0.05):   # never onto the ears
                break
            lift = height * (1 - P.get("curlFlat", 0.0) * smoothstep(low + 0.01, low - 0.025, h2.z)) * (0.35 + 0.65 * math.sin(math.pi * min(0.15 + 0.75 * t, 1)))
            centre.append(h2 + dd * lift)
            outs.append(dd)
            f = (f + Vector((0, 0, -0.07))).normalized()
            f = (f - dd * f.dot(dd)).normalized()
            p = h2 + f * (length / steps)
            # the fringe: lower on the side they fall to, short on the other; not over the cropped sides either
            over_ = P.get("curlStop", 1.690) + P.get("curlDiag", 0.024) * (1 - 0.6 * tidy) * smoothstep(*P.get("curlDiagX", (-0.025, 0.045)), p.x * math.copysign(1, -side)) + 0.010 * (1 - 0.6 * tidy) * math.sin(made * 2.4)
            if p.z < (over_ if p.y < -0.06 else 1.60):
                free = p.y < -0.045 and smoothstep(*P.get("curlDiagX", (0, 1)), p.x * math.copysign(1, -side)) > 0.25
                if not (P.get("curlSweep") and free):
                    break
                # swept along the hairline towards the side they are combed to, instead of ending there
                p.z = over_ + 0.0005
                f = Vector((math.copysign(1, side), -0.1, 0.10 * math.sin(made * 1.7)))
                f = (f - dd * f.dot(dd)).normalized()
        if len(centre) < 8:
            continue
        locks.append((centre, outs, rad, turns, ph0, w))
    made = tries = 0
    rs = np.random.default_rng(17)                            # its own: the curls above do not change with this
    while made < P.get("sideLocks", 0) and tries < 12000:
        # short locks lying over the cropped sides and nape, backwards and down: texture where there are no curls
        tries += 1
        th = (0.62 + (math.pi - 0.62) * ((tries * 0.7548777) % 1.0)) * (1 if tries % 2 else -1)
        bot = hairline_z(th, P)
        p = HEAD_C + Vector((math.sin(th), -math.cos(th), 0)) * 0.1
        p.z = bot + 0.006 + (1.752 - bot) * ((tries * 0.5698403) % 1.0)
        back = smoothstep(2.0, 2.9, abs(th))
        f = Vector((0.0, 0.75 * (1 - back), -0.65 - 0.5 * back + 0.35 * (rs.random() - 0.5)))
        length, ph0 = 0.030 + 0.022 * rs.random(), rs.random() * 6.28
        top = P.get("crop", 0.0075) + 0.0012 + 0.0030 * rs.random()
        centre, outs = [], []
        for k in range(10):
            dd = (p - HEAD_C).normalized()
            h2 = bvh.ray_cast(HEAD_C, dd)[0]
            if h2 is None or (abs(h2.x) > 0.074 and h2.z < 1.671 and -0.045 < h2.y < 0.030):
                break
            if h2.z < hairline_z(math.atan2(h2.x - HEAD_C.x, -(h2.y - HEAD_C.y)), P) - 0.002:
                break
            t = k / 9
            centre.append(h2 + dd * (top * (0.55 + 0.45 * math.sin(math.pi * min(1, 0.2 + 0.8 * t)))))
            outs.append(dd)
            f = (f - dd * f.dot(dd)).normalized()
            p = h2 + f * (length / 10)
        if len(centre) >= 5:
            made += 1
            locks.append((centre, outs, 0.0011, 0.5, ph0, 0.0034 + 0.0020 * rs.random()))
    for x_, z0, z1, r_ in P.get("ringlets", []):
        # a loose ringlet hanging on the forehead
        centre, outs = [], []
        for k in range(30):
            q = Vector((x_, -0.16, z0 + (z1 - z0) * k / 29))
            dd = (q - HEAD_C).normalized()
            h2 = bvh.ray_cast(HEAD_C, dd)[0]
            centre.append(h2 + dd * (r_ + 0.002))
            outs.append(dd)
        locks.append((centre, outs, r_, 0.95, 4.2 * x_ * 100, 0.0021))
    for centre, outs, rad, turns, ph0, w in locks:
        m = len(centre)
        base = len(verts)
        shift = rng.random() * P_UREP
        pts = []
        for k in range(m):
            t = k / (m - 1)
            tan = (centre[min(k + 1, m - 1)] - centre[max(k - 1, 0)]).normalized()
            s_ = tan.cross(outs[k]).normalized()
            ph = ph0 + turns * 2 * math.pi * t
            rr = rad * (0.4 + 0.6 * min(1, t * 4))
            radial = outs[k] * math.cos(ph) + s_ * math.sin(ph)
            pts.append((centre[k] + radial * rr, radial))
        for k in range(m):
            t = k / (m - 1)
            tan = (pts[min(k + 1, m - 1)][0] - pts[max(k - 1, 0)][0]).normalized()
            c, radial = pts[k]
            across = tan.cross(radial).normalized()
            wid = w * min(1.0, 0.35 + t * 5) * min(1.0, (1 - t) * 3 + 0.12)
            for q in (-1, 0, 1):
                verts.append(c + across * wid * q - radial * (wid * 0.45 * abs(q)))
                uvs.append((shift + (q + 1) * 0.05, 1 - t))
        for k in range(m - 1):
            for q in range(2):
                a_ = base + k * 3 + q
                faces.append((a_, a_ + 1, a_ + 4, a_ + 3))
    return verts, faces, uvs


def short_lift(q, hz, P):
    """How far short hair stands off the scalp at q (a point of the scalp): little at the edge, full on top."""
    s_ = P["short"]
    edge = smoothstep(hz - 0.002, hz + s_.get("tuck", 0.030), q.z)
    top = smoothstep(1.695, 1.765, q.z)
    front = smoothstep(0.03, -0.08, q.y)
    side = s_.get("side", 0.014)
    if s_.get("part") is not None:                               # it lies flat along the parting
        edge *= 1 - s_.get("partDip", 0.28) * math.exp(-((q.x - s_["part"]) / 0.007) ** 2) * smoothstep(0.05, 0.02, q.y)
    return 0.0015 + edge * (side + (s_.get("top", 0.024) - side) * top + s_.get("front", 0.006) * top * front)


def parted_flow(b, o, part):
    """Which way parted hair goes at b: from the parting to both sides, forwards over the forehead, and down at the
    temples and behind."""
    sg = -1 if b.x < part else 1
    back = smoothstep(-0.03, 0.06, b.y)
    base = Vector((-0.9, -0.30, 0)) if sg < 0 else Vector((0.92, -0.12, 0))
    base = base.lerp(Vector((0.28 * sg, 0.95, 0)), back)
    sd = min(1.0, smoothstep(0.50, 0.88, abs(o.x)) + smoothstep(0.35, 0.85, o.y))
    return base * (1 - 0.9 * sd) + Vector((0, 0.12 * sd, -sd - (1.55 if sg < 0 else 1.25) * smoothstep(0.86, 0.50, o.z) * (1 - back)))


def short_hair(bvh, P):
    """Short straight hair: locks over the cap that start from a point in front ("from"), go up and back over the top
    and fall at the sides and behind, the ends free over the ears."""
    s_ = P["short"]
    rng = np.random.default_rng(s_.get("seed", 4))
    src = Vector(s_.get("from", (0.006, -0.165, 1.700)))
    part = s_.get("part")
    fr = s_.get("fringe") or {}
    n, steps = s_.get("n", 700) + fr.get("n", 0), s_.get("steps", 7)
    overEar = s_.get("overEar", 0.0)

    def on_head(d):
        """The scalp along d; over the ears, the ears' outside."""
        if overEar and 0.95 < abs(math.atan2(d.x, -d.y)) < 1.80 and -0.35 < d.z < 0.35:
            # their envelope, not their hollows: the furthest point nearby
            far = 0.0
            for da in (-0.14, 0, 0.14):
                for dz in (-0.12, 0, 0.12):
                    e = (d + Vector((0, da, dz))).normalized()
                    q = bvh.ray_cast(HEAD_C + e * 0.16, -e, 0.12)
                    if q[0] is not None:
                        far = max(far, (q[0] - HEAD_C).length)
            if far:
                return HEAD_C + d * far
        return bvh.ray_cast(HEAD_C, d)[0]

    def floor(p, jit):
        """How low a lock may hang at p."""
        a = math.atan2(p.x, -(p.y - HEAD_C.y))
        hz = hairline_z(a, P)
        if fr and p.x < fr["floor"][0][0] and p.x > fr["floor"][-1][0] and p.y < -0.04:
            xs, zs = zip(*fr["floor"][::-1])
            return min(hz, float(np.interp(p.x, xs, zs))) - 0.006 * jit
        ear = smoothstep(0.95, 1.15, abs(a)) * smoothstep(1.85, 1.60, abs(a))
        return hz - (s_.get("over", 0.010) + overEar * ear) * (0.4 + jit)
    verts, faces, uvs = [], [], []
    made = tries = 0
    while made < n and tries < n * 20:
        tries += 1
        th = (tries * 0.5698403 * 2 * math.pi + 0.3 * rng.random()) % (2 * math.pi) - math.pi
        el = math.asin(min(0.999, 1.0 - 1.68 * ((tries * 0.7548777) % 1.0)))
        d = Vector((math.sin(th) * math.cos(el), -math.cos(th) * math.cos(el), math.sin(el)))
        hit, nrm, _, _ = bvh.ray_cast(HEAD_C, d)
        hz = hairline_z(th, P)
        if made < s_.get("edge", 190) and hit is not None and abs(th) < 0.95:
            # first a row along the forehead's hairline, so the hair is seen to be born there
            d = Vector((hit.x, hit.y, hz + 0.001 + 0.010 * rng.random() ** 2)) - HEAD_C
            hit, nrm, _, _ = bvh.ray_cast(HEAD_C, d.normalized())
            d = d.normalized()
        elif made < s_.get("edge", 190):
            continue
        fringe = made >= n - fr.get("n", 0)
        if fringe:                                               # born beside the parting, over the forehead
            th = fr.get("from", -0.55) + (fr.get("to", 0.16) - fr.get("from", -0.55)) * rng.random()
            hz = hairline_z(th, P)
            hit = bvh.ray_cast(HEAD_C, d)[0]
            d = (Vector((math.sin(th) * 0.09, -math.cos(th) * 0.09 + HEAD_C.y, hz + 0.001 + 0.050 * rng.random() ** 1.3)) - HEAD_C).normalized()
            hit = bvh.ray_cast(HEAD_C, d)[0]
        if hit is None or hit.z < hz + 0.0005 or hit.z < 1.560:
            continue
        made += 1
        nrm = d
        side = min(1.0, smoothstep(0.50, 0.88, abs(nrm.x)) + smoothstep(0.35, 0.85, nrm.y))
        turn = s_.get("messy", 0.22) * (rng.random() - 0.5) * 2
        size = (s_.get("long", 0.060) * (1 - side) + s_.get("longSide", 0.042) * side) * (0.8 + 0.4 * rng.random())
        if fringe:
            size = fr.get("long", 0.085) * (0.75 + 0.45 * rng.random())
        jit = rng.random()
        up = 0.80 + 0.34 * rng.random()
        row, b, h_ = [], hit.copy(), 0.0
        for r in range(steps):
            o = (b - HEAD_C).normalized()
            t = r / (steps - 1)
            a = math.atan2(b.x, -(b.y - HEAD_C.y))
            here = short_lift(b, hairline_z(a, P), P) * up
            h_ = max(here, h_ * 0.90)                            # (past the edge it keeps most of its height)
            if overEar:                                          # close over the ears
                h_ *= 1 - 0.80 * smoothstep(1.00, 1.15, abs(a)) * smoothstep(1.85, 1.65, abs(a)) * smoothstep(1.690, 1.665, b.z)
            row.append(b + o * (h_ * ((0.90 if part is not None else 0.62) + (0.10 if part is not None else 0.38) * smoothstep(0, 0.35, t)) + 0.0010))
            sd = min(1.0, smoothstep(0.50, 0.88, abs(o.x)) + smoothstep(0.35, 0.85, o.y))
            go = (b - src).normalized() * (1 - 0.9 * sd) + Vector((0, s_.get("sweep", 0.15) * sd, -1.0 * sd))
            if part is not None:
                go = parted_flow(b, o, part)
            go = go - o * go.dot(o)
            go = go.normalized() if go.length > 1e-5 else Vector((0, 1, 0))
            go = go * math.cos(turn) + o.cross(go) * math.sin(turn)
            if s_.get("wave"):                                   # a soft wave: the lock swings side to side along its length
                q_ = s_["wave"] * math.sin(7.0 * t + made * 2.399)
                go = go * math.cos(q_) + o.cross(go) * math.sin(q_)
            nxt = b + go * (size / (steps - 1))
            if nxt.z < floor(nxt, rng.random() if part is None else jit):
                break                                            # (the ends stop a little past the edge)
            q = on_head((nxt - HEAD_C).normalized())
            b = q.copy() if q is not None else nxt
        if len(row) < 4:
            continue
        ls = np.linspace(0, len(row) - 1, steps)
        row = [row[int(k)].lerp(row[min(int(k) + 1, len(row) - 1)], float(k) - int(k)) for k in ls]
        for _ in range(4 if overEar else 2):
            row = [row[0]] + [(row[i - 1] + row[i] * 2 + row[i + 1]) / 4 for i in range(1, steps - 1)] + [row[-1]]
        w = s_.get("w", 0.0030) * (0.7 + 0.6 * rng.random())
        base, shift = len(verts), rng.random() * P_UREP * 0.4
        for r, v in enumerate(row):
            t_ = (row[min(r + 1, steps - 1)] - row[max(r - 1, 0)]).normalized()
            o = (v - HEAD_C).normalized()
            across = t_.cross(o).normalized()
            k = r / (steps - 1)
            wid = w * min(1.0, 0.45 + k * 2.2) * (1 - 0.92 * smoothstep(0.55, 1.0, k))
            for c in (-1, 0, 1):
                verts.append(v + across * wid * c - o * (0.0016 * abs(c)))
                uvs.append((shift + (c + 1) * 0.05, 1 - k))
        for r in range(steps - 1):
            for c in range(2):
                a = base + r * 3 + c
                faces.append((a, a + 1, a + 4, a + 3))
    sp = s_.get("spikes")
    if sp:
        # gelled spikes: hair gathered into separate points that come forward over the forehead, each a ridge that
        # is wide where it starts behind the hairline and closes to a point lower down
        m_, steps_ = sp.get("n", 12), 10
        for i in range(m_):
            u = (i + 0.5) / m_
            th0 = (u - 0.5) * 2 * sp.get("spread", 0.80) + 0.04 * (rng.random() - 0.5)
            th1 = th0 * sp.get("fan", 1.05) + 0.05 * (rng.random() - 0.5)
            z0 = sp["root"] if sp.get("root") else hairline_z(th0, P) + sp.get("back", 0.028)
            z1 = sp.get("tip", 1.705) + sp.get("vary", 0.010) * (rng.random() - 0.5) + sp.get("arc", 0.012) * abs(u - 0.5) * 2
            w0 = sp.get("w", 0.0085) * (0.85 + 0.3 * rng.random())
            pts = []
            for r in range(steps_):
                k = r / (steps_ - 1)
                # (sway: the tips bend, some to one side and some to the other)
                th = th0 + (th1 - th0) * k + sp.get("sway", 0.0) * math.sin(i * 2.3 + 0.7) * k ** 1.5
                # (wave: each lock snakes on its way down, like wet hair held with gel)
                th += sp.get("wave", 0.0) * math.sin(k * 2 * math.pi * sp.get("waves", 1.3) + i * 1.9) * k
                z = z0 + (z1 - z0) * k
                d = (Vector((math.sin(th) * 0.09, -math.cos(th) * 0.09 + HEAD_C.y, z)) - HEAD_C).normalized()
                hit = bvh.ray_cast(HEAD_C, d)[0]
                if hit is None:
                    break
                pts.append((hit, (hit - HEAD_C).normalized(), k))
            if len(pts) < 4:
                continue
            base = len(verts)
            for r, (v, o, k) in enumerate(pts):
                nxt_ = pts[min(r + 1, len(pts) - 1)][0] - pts[max(r - 1, 0)][0]
                across = nxt_.normalized().cross(o).normalized()
                lift = sp.get("lift", 0.0075) * (1 - k) + 0.0018
                wid = w0 * (1 - k ** sp.get("round", 1.0)) ** 0.5    # (round > 1: blunt, rounded points)
                v = v + o * lift
                for c in (-1, 0, 1):
                    verts.append(v + across * wid * c + o * (sp.get("ridge", 0.0022) * (1 - abs(c)) * (1 - k) - 0.0015 * abs(c)))
                    uvs.append((0.05 * (c + 1) + 0.6 * u, 1 - k))
            for r in range(len(pts) - 1):
                for c in range(2):
                    a = base + r * 3 + c
                    faces.append((a, a + 1, a + 4, a + 3))
    return verts, faces, uvs


def wavy_hair(bvh, P):
    """Thick wavy hair, drawn lock by lock: each family ("right", "left", "back") is a few guide curves over the head,
    from the parting to the tips, and its locks are blends of them. A curve is a list of (angle from the front in
    degrees, − the person's right; elevation; millimetres off the scalp). Every lock is a round bundle of ribbons that
    waves and closes at its tip, over a second, lower layer that fills the gaps. The families named in "long" are hair
    that falls past the head: their points are places in space (x, y, z in millimetres), kept off the skin."""
    w_ = P["wavy"]
    rng = np.random.default_rng(w_.get("seed", 7))
    lam, amp, rows = w_.get("wave", 0.060), w_.get("amp", 0.0055), w_.get("rows", 13)

    def vec(az, el):
        az, el = math.radians(az), math.radians(el)
        return np.array([math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)])

    def spline(c, t):
        """Catmull-Rom through the rows of c, t from 0 to 1."""
        f = min(max(t, 0.0), 1.0) * (len(c) - 1)
        i = min(int(f), len(c) - 2)
        u = f - i
        p0, p1, p2, p3 = c[max(i - 1, 0)], c[i], c[i + 1], c[min(i + 2, len(c) - 1)]
        return 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u ** 3)

    def middle(v):
        """What the falling hair goes round at v: the head's centre, and under the chin the axis of the neck."""
        k = smoothstep(1.655, 1.56, v.z)
        return Vector((0, HEAD_C.y * (1 - k), HEAD_C.z * (1 - k) + v.z * k))
    verts, faces, uvs = [], [], []
    for layer, (high, strands) in enumerate(((w_.get("under", 0.62), w_.get("strandsUnder", 10)), (1.0, w_.get("strands", 18)))):
        for name, n in w_["locks"].items():
            fine = name.startswith("loose")                      # (a thin lock on its own, in front of the rest)
            if fine and not layer:
                continue
            long_ = name in w_.get("long", ())
            fam = [np.array(c) / 1000 if long_ else np.array([np.append(vec(az, el), mm / 1000) for az, el, mm in c]) for c in w_[name]]
            for k in range(n):
                f = (k + (0.5 if layer else 0.0) + 0.5 * (rng.random() - 0.5)) / n * (len(fam) - 1)
                i = min(max(int(f), 0), len(fam) - 2)
                c = fam[i] * (1 - (f - i)) + fam[i + 1] * (f - i)
                if long_:
                    c = c + rng.normal(size=(len(c), 3)) * w_.get("looseLong", 0.0035) * np.linspace(0.2, 1, len(c))[:, None]
                    c[-1, 2] += 0.030 * (rng.random() - 0.5)      # (the tips end at different heights)
                else:
                    c = c + np.concatenate([rng.normal(size=(len(c), 3)) * w_.get("loose", 0.045), rng.normal(size=(len(c), 1)) * 0.0025], 1) * (0.5 if fine else 1) * np.linspace(0.3, 1, len(c))[:, None]
                # the lock's axis, on the scalp and then off it
                axis, L_ = [], 0.0
                for r in range(25):
                    q = spline(c, r / 24)
                    if long_:
                        v = Vector(q.tolist())
                        keep = (0.004 if layer else 0.0015) + (0.007 + (0.038 if layer else 0.027) * smoothstep(1.54, 1.46, v.z)) * smoothstep(0, 0.12, r / 24)
                        v = v if layer else v - (v - middle(v)).normalized() * 0.008
                        axis.append(push_out([v], bvh, keep)[0])
                        continue
                    d = Vector(q[:3].tolist()).normalized()
                    hit = bvh.ray_cast(HEAD_C, d)[0]
                    axis.append((hit if hit is not None else HEAD_C + d * 0.09) + d * max(q[3] * high, 0.002))
                for _ in range(2):
                    axis = [axis[0]] + [(axis[j - 1] + axis[j] * 2 + axis[j + 1]) / 4 for j in range(1, 24)] + [axis[-1]]
                phase, dist, wav = 2.4 * f + 1.2 * layer + 0.5 * rng.random(), 0.0, []
                for r in range(25):
                    dist += (axis[r] - axis[r - 1]).length if r else 0.0
                    t_ = (axis[min(r + 1, 24)] - axis[max(r - 1, 0)]).normalized()
                    o = (axis[r] - (middle(axis[r]) if long_ else HEAD_C)).normalized()
                    side = t_.cross(o).normalized()
                    g = smoothstep(0.15, 0.45, r / 24) * (1 + 0.5 * (r / 24))
                    wav.append((axis[r] + side * amp * g * math.sin(2 * math.pi * dist / lam + phase) + o * 0.6 * amp * g * math.sin(2 * math.pi * dist / lam + phase + 1.4), side, o))
                thick = w_.get("clump", 0.0125) * (0.8 + 0.4 * rng.random()) * (0.42 if fine else 1)
                for _ in range(strands // 2 if fine else strands):
                    a_ = rng.random() * 2 - 1
                    deep = -(0.42 * a_ * a_ + 0.22 * rng.random()) * thick
                    reach, own, start = 0.84 + 0.18 * rng.random(), rng.random() * 6.3, 0.06 * rng.random() * layer
                    wid0, shift, base = w_.get("w", 0.0030) * (0.7 + 0.6 * rng.random()), rng.random() * P_UREP * 0.4, len(verts)
                    for r in range(rows):
                        k_ = r / (rows - 1)
                        x = min((start + (reach - start) * k_) * 24, 23.999)
                        j, u = int(x), x - int(x)
                        q, side, o = (wav[j][e].lerp(wav[j + 1][e], u) for e in range(3))
                        close = (0.75 + 0.25 * smoothstep(0, 0.3, k_)) * (1 - 0.80 * smoothstep(0.50, 1.0, k_))
                        q = q + side * (a_ * thick * close + 0.0010 * math.sin(k_ * 8 + own)) + o * deep * close
                        n_ = (o + side * a_ * 0.8).normalized()             # (the ribbon faces outwards from its bundle)
                        across = n_.cross(side.cross(n_)).normalized() if abs(n_.dot(side)) < 0.99 else side
                        wid = wid0 * min(1.0, w_.get("root", 0.6) + k_ * 2) * (1 - 0.88 * smoothstep(0.62, 1.0, k_))
                        for e in (-1, 0, 1):
                            verts.append(q + across * wid * e - n_ * (0.0008 * abs(e)))
                            uvs.append((shift + (e + 1) * 0.05, 1 - k_))
                    for r in range(rows - 1):
                        for e in range(2):
                            a = base + r * 3 + e
                            faces.append((a, a + 1, a + 4, a + 3))
    return verts, faces, uvs


def sideburn_z(th, P):
    """The low end of the hair in front of the ears, by the angle from the front: a soft point."""
    sb = P["sideburn"]
    f = (abs(th) - sb["from"]) / (sb["to"] - sb["from"])
    return sb["low"] + (hairline_z(abs(th), P) - sb["low"]) * min(abs(f - 0.66) / (0.66 if f < 0.66 else 0.34), 1.0) ** 1.4


def build_cap(body, P):
    """A baseball cap: a crown of six panels a little off the head, from a line over the ears to the button on top,
    and a curved brim in front. P["cap"]: color, back (the colour of the sides and back), brim (its length), off."""
    c = P.get("cap")
    if not c:
        return []
    bvh = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get())
    n, m = (144 if c.get("knit") else 48), (36 if c.get("ridge") or c.get("knit") else 12)
    rim_a, rim_z = (0.0, 0.7, 1.3, 1.9, 2.5, math.pi), c.get("rim", (1.716, 1.708, 1.682, 1.660, 1.652, 1.650))
    o = Vector((0, -0.012, 1.655))

    def dirn(th, el):
        return Vector((math.sin(th) * math.cos(el), -math.cos(th) * math.cos(el), math.sin(el)))

    def surf(th, el):
        q = bvh.ray_cast(o, dirn(th, el))[0]
        return (q - o).length if q is not None else 0.09
    cols = []
    for i in range(n):
        th = 2 * math.pi * i / n - math.pi
        zr = float(np.interp(abs(th), rim_a, rim_z))
        el0 = 0.0
        for k in range(80):                                       # (where the rim crosses this side of the head)
            el0 = math.radians(-20 + k)
            if (o + dirn(th, el0) * surf(th, el0)).z >= zr:
                break
        col = []
        for j in range(m):
            t = j / (m - 1)
            el = el0 + (math.radians(89) - el0) * t
            r = surf(th, el) + c.get("off", 0.012) + (0.002 + c.get("bulge", 0.0)) * math.sin(math.pi * t) + c.get("ridge", 0.0) * math.sin(c.get("ridges", 9) * math.pi * t + 1.5 * th)
            if c.get("knit"):                                     # a knitted beanie: ribs up to the crown, a turned-up cuff, a taller top
                r += c["knit"] * math.cos(c.get("ribs", 24) * th) * (1 - 0.7 * t ** 3)
                r += c.get("cuffOff", 0.005) * (1 - smoothstep(c.get("cuff", 0.30) - 0.02, c.get("cuff", 0.30) + 0.02, t))
                r += c.get("tall", 0.0) * smoothstep(0.25, 1.0, t)
            col.append(o + dirn(th, el) * r)
        cols.append(col)
    # two pieces, each a grid of shared vertices (so it shades smooth): the front panels and the sides and back
    ft = c.get("frontTo", 1.15)
    fr = [i for i in range(n) if abs(2 * math.pi * (i + 0.5) / n - math.pi) < ft]
    bk = [i for i in range(fr[-1] + 1, n)] + [i for i in range(0, fr[0])]

    def piece(idx, name, color):
        ids = idx + [(idx[-1] + 1) % n]
        v = [q for i in ids for q in cols[i]]
        f = [(a_ * m + j, (a_ + 1) * m + j, (a_ + 1) * m + j + 1, a_ * m + j + 1) for a_ in range(len(ids) - 1) for j in range(m - 1)]
        return plain_mesh(name, v, f, color, 0.8)
    parts = [piece(fr, "gorra", c["color"])]
    if bk:
        parts.append(piece(bk, "gorra-lados", c.get("back", c["color"])))
    # the button on top
    top = cols[0][-1]
    v, f = box(top + Vector((0, 0, 0.002)), 0.005, 0.005, 0.002)
    if c.get("button", True):
        parts.append(plain_mesh("gorra-boton", v, f, c.get("back", c["color"]), 0.7))
    if c.get("brim", 0.072) <= 0:                                 # a beanie or a turban: no brim
        for o_ in parts:
            rigid(o_, "Head")
        return parts
    # the brim: from the front of the rim, out and a little down, its sides curved down
    L, W_ = c.get("brim", 0.072), c.get("brimW", 0.80)
    rows, nb = [], 21
    for i in range(nb):
        th = W_ * (2 * i / (nb - 1) - 1)
        zr = float(np.interp(abs(th), rim_a, rim_z))
        el0 = 0.0
        for k in range(80):
            el0 = math.radians(-20 + k)
            if (o + dirn(th, el0) * surf(th, el0)).z >= zr:
                break
        root = o + dirn(th, el0) * (surf(th, el0) + c.get("off", 0.012) - 0.001)
        out = Vector((root.x, root.y - o.y, 0)).normalized()
        span = L * max(1 - (th / W_) ** 2, 0.0) ** 0.5
        row = []
        for k in range(6):
            u = k / 5
            row.append(root + out * span * u + Vector((0, 0, -0.016 * u * span / L - 0.020 * (th / W_) ** 2 * u)))
        rows.append(row)
    v, f = [], []
    for th_row in rows:
        for q in th_row:
            v += [q, q - Vector((0, 0, 0.003))]
    for i in range(nb - 1):
        for k in range(5):
            a, b = (i * 6 + k) * 2, ((i + 1) * 6 + k) * 2
            f += [(a, a + 2, b + 2, b), (a + 1, b + 1, b + 3, a + 3)]
    for i in range(nb - 1):                                       # (the brim's outer edge)
        a, b = (i * 6 + 5) * 2, ((i + 1) * 6 + 5) * 2
        f.append((a, b, b + 1, a + 1))
    parts.append(plain_mesh("visera", v, f, c.get("brimColor", c["color"]), 0.75))
    for q in parts:
        rigid(q, "Head")
    return parts


def build_headband(hair, P):
    """A headband over the hair, from behind one ear to behind the other."""
    h = P.get("headband")
    if not h:
        return None
    bvh = BVHTree.FromObject(hair, bpy.context.evaluated_depsgraph_get())
    n, w, rows = 49, h.get("w", 0.0045), []
    c0 = Vector((0, h.get("y", -0.012), 1.655))
    for i in range(n):
        a = h.get("reach", 1.62) * (2 * i / (n - 1) - 1)
        lean = h.get("lean", -0.030) * math.cos(a) ** 2
        row = []
        for j, (dy, up) in enumerate(((-w, 0.0), (-w * 0.6, 0.0012), (w * 0.6, 0.0012), (w, 0.0))):
            d = Vector((math.sin(a), 0, math.cos(a)))
            o = c0 + Vector((0, lean + dy, 0))
            hit = bvh.ray_cast(o + d * 0.25, -d, 0.25)[0]
            row.append((hit - o).dot(d) + up if hit is not None else None)
        rows.append(row)
    ok = [r if None not in r else None for r in rows]
    rs = np.array([float(np.median(r)) + 0.0010 if r else np.nan for r in ok])
    good = ~np.isnan(rs)
    rs = np.interp(np.arange(n), np.arange(n)[good], rs[good])
    for _ in range(6):
        rs = np.convolve(np.pad(rs, 1, mode="edge"), [0.25, 0.5, 0.25], "valid")
    verts, faces = [], []
    for i in range(n):
        a = h.get("reach", 1.62) * (2 * i / (n - 1) - 1)
        lean = h.get("lean", -0.030) * math.cos(a) ** 2
        d = Vector((math.sin(a), 0, math.cos(a)))
        rs[i] -= 0.006 * smoothstep(0.86, 1.0, abs(2 * i / (n - 1) - 1))    # its ends go into the hair
        for dy, up in ((-w, -0.004), (-w * 0.6, 0.0004), (w * 0.6, 0.0004), (w, -0.004)):
            verts.append(c0 + Vector((0, lean + dy, 0)) + d * (rs[i] + up))
    for i in range(n - 1):
        for j in range(3):
            q = i * 4 + j
            faces.append((q, q + 1, q + 5, q + 4))
    return plain_mesh("diadema", verts, faces, h["color"], 0.45, 0.0)


def build_hair(body, P):
    """The hair: a cap over the scalp (columns from the crown cast onto the head, down to the hairline) and, for long
    hair, a curtain from the back and sides of the cap that falls under gravity, kept off the body."""
    dg = bpy.context.evaluated_depsgraph_get()
    bvh = BVHTree.FromObject(body, dg)
    ncol = P.get("hairCols", 96)
    gap = P.get("hairGap", 0.005)
    vol = P.get("hairVol", 0.010)

    def scalp(th, el):
        d0 = Vector((math.sin(th), -math.cos(th), 0.0))
        d = (d0 * math.cos(el) + Vector((0, 0, math.sin(el)))).normalized()
        hit = bvh.ray_cast(HEAD_C, d)
        return (hit[0], d) if hit[0] is not None else (None, d)

    part = P.get("part")

    def lift(hz, z, el, th):
        if P.get("short"):
            return P["short"].get("cap", 0.74) * short_lift(Vector((math.sin(th) * math.cos(el) * 0.08, -math.cos(th) * math.cos(el) * 0.10 - 0.012, z)), hz, P)
        if P.get("curls"):
            # cropped at the sides, full and lumpy on top
            up = smoothstep(P.get("curlLow", 1.705) - 0.012, P.get("curlLow", 1.705) + 0.035, z)
            if P.get("capTuck"):                                 # the cap comes down to the skin at the hairline, whatever its height
                up *= smoothstep(hz, hz + P["capTuck"], z)
            lumps = math.sin(th * 7 + el * 5) * math.sin(el * 11 + th * 3) * 0.0030 + math.sin(th * 17 + el * 9) * 0.0012
            return 0.0012 + P.get("crop", 0.004) * smoothstep(hz, hz + 0.02, z) + (vol * 0.75 + lumps) * up * (0.04 + 0.96 * smoothstep(0.9, 0.0, 1 - math.cos(th) * math.cos(el) - 0.25 * math.sin(el)))
        tuck = smoothstep(hz, hz + P.get("hairTuck", 0.045), z)
        h = gap + vol * max(math.sin(el), 0.0) ** 0.7
        fade = math.cos(el) ** 0.5
        h += fade * P.get("locks", 0.0) * (math.sin(th * 13 + 2.5 * math.sin(el * 3)) + 0.6 * math.sin(th * 29 + 1.7))
        if part is not None:
            h *= 1 - 0.75 * math.exp(-((th - part) / 0.05) ** 2) + 0.25 * math.exp(-((abs(th - part) - 0.3) / 0.2) ** 2)
        return 0.0015 + max(h, 0.001) * tuck

    # the cap
    cap_cols = []
    for i in range(ncol):
        th = -math.pi + 2 * math.pi * (i + 0.5) / ncol
        hz = hairline_z(th, P)
        pts = []
        for k in range(60):
            el = math.radians(89 - k * 2.5)
            hit, d = scalp(th, el)
            if hit is None:
                continue
            q = hit + d * lift(hz, hit.z, el, th)
            if q.z < hz:
                if pts:
                    a = pts[-1]
                    t = (a.z - hz) / max(a.z - q.z, 1e-6)
                    pts.append(a.lerp(q, t))
                break
            pts.append(q)
        cap_cols.append(pts)
    v1, f1, uv1 = sheet(cap_cols, P.get("capRows", 24), True, lambda i, t, L: 1.0 - t * 0.3)
    verts, faces, uvs = list(v1), list(f1), list(uv1)
    tvals = [0.0] * len(v1)

    if P.get("combed"):
        verts, faces, uvs = combed_hair(bvh, P)
        if P.get("shag"):                                         # a shaggy cut: below the ears the locks wave, flick out and end unevenly
            for vi, q in enumerate(verts):
                q = Vector(q)
                f = smoothstep(1.67, 1.50, q.z) * P["shag"]
                if f <= 0:
                    continue
                an = math.atan2(q.x, -q.y)
                rad = Vector((q.x, q.y, 0)).normalized()
                q += rad * f * (0.5 + 0.6 * math.sin(an * 9 + q.z * 40) + 0.4 * math.sin(an * 23 - q.z * 65))
                q.z += f * 1.2 * math.sin(an * 17)
                verts[vi] = q

    elif P.get("curls") or P.get("short"):
        v2, f2, uv2 = curls(bvh, P) if P.get("curls") else wavy_hair(bvh, P) if P.get("wavy") else short_hair(bvh, P)
        b_ = len(verts)
        verts += v2
        faces += [tuple(x + b_ for x in f) for f in f2]
        uvs += uv2

    # the curtain
    elif P.get("hair") == "largo":
        c0 = P.get("curtainFrom", 1.55)
        tip_z = P.get("hairEnd", 1.25)
        ncur = P.get("curtainCols", 64)
        cur_cols = []
        for i in range(ncur):
            th = c0 + (2 * math.pi - 2 * c0) * i / (ncur - 1)
            th = (th + math.pi) % (2 * math.pi) - math.pi
            # each strand starts high on the cap and follows the scalp down before it falls free
            pts = []
            for k in range(30):
                el = math.radians(P.get("curtainEl", 60) - k * 3.0)
                hit, d = scalp(th, el)
                if hit is None:
                    continue
                q = hit + d * (0.0015 + gap + vol * max(math.sin(el), 0.0) ** 0.7 + 0.0025)
                if pts and q.z > pts[-1].z - 0.002:
                    continue
                pts.append(q)
                if el < math.radians(10):
                    break
            if not pts:
                continue
            p = pts[-1].copy()
            step = 0.012
            side = math.copysign(1, th)
            # the edges of the curtain, by the ears, bend forward over the shoulders a little less than the back
            while p.z > tip_z and len(pts) < 200:
                p = p + Vector((0, 0, -step))
                if p.z < 1.64:
                    k = smoothstep(1.64, 1.50, p.z) * (1 - abs(th) / math.pi) ** 0.5
                    p.y += step * 1.2 * k
                    if abs(p.x) > P.get("curtainHalfW", 0.17):
                        p.x -= side * step * 0.8 * smoothstep(1.60, 1.40, p.z)
                for _ in range(3):
                    loc, nrm, idx, dist = bvh.find_nearest(p)
                    if loc is None:
                        break
                    if (p - loc).dot(nrm) < 0 or dist < gap:
                        p = loc + nrm * gap
                pts.append(p.copy())
            cur_cols.append(pts)
        v2, f2, uv2 = sheet(cur_cols, P.get("hairRows", 40), False, lambda i, t, L: 1.0 - t)
        base = len(verts)
        verts += v2
        faces += [tuple(x + base for x in f) for f in f2]
        uvs += uv2
        # the tips: each column ends a little shorter or longer
        rng = np.random.default_rng(2)
        nrow = P.get("hairRows", 40)
        for ci in range(len(cur_cols)):
            dz = 0.025 * (rng.random() - 0.5) + 0.015 * math.sin(ci * 0.7)
            q = verts[base + ci * nrow + nrow - 1]
            verts[base + ci * nrow + nrow - 1] = q + Vector((0, 0, dz))

    me = bpy.data.meshes.new("pelo")
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    uvl = me.uv_layers.new(name="atlas")
    flat = []
    for f in me.polygons:
        us = [uvs[me.loops[li].vertex_index][0] for li in f.loop_indices]
        for li in f.loop_indices:
            u_, v_ = uvs[me.loops[li].vertex_index]
            if max(us) - min(us) > P_UREP / 2 and u_ < P_UREP / 2:
                u_ += P_UREP
            flat += [u_, v_]
    uvl.data.foreach_set("uv", flat)
    me.shade_smooth()
    obj = bpy.data.objects.new("pelo", me)
    bpy.context.scene.collection.objects.link(obj)
    gh = obj.vertex_groups.new(name="Head")
    gc = obj.vertex_groups.new(name="Chest")
    for v in me.vertices:
        k = smoothstep(1.58, 1.45, v.co.z)
        if k < 1:
            gh.add([v.index], 1 - k, "REPLACE")
        if k > 0:
            gc.add([v.index], k, "REPLACE")
    hair_material(obj, P)
    return obj


def hair_material(obj, P):
    """Strands: stripes along the hair of slightly different shades, darker at the roots, a soft sheen band."""
    W, H = 256, 512
    rng = np.random.default_rng(7)
    base = rgbv(P.get("hairColor", 0x2a1a12))
    u = np.arange(W) / W
    stripes = np.zeros(W, np.float32)
    for f, a in ((7, 0.05), (23, 0.06), (61, 0.07), (131, 0.08)):
        stripes += a * np.sin(2 * np.pi * (u * f + rng.random()))
    stripes += 0.1 * (rng.random(W).astype(np.float32) - 0.5)
    v = (np.arange(H) / H)[:, None]
    shade = 1.0 + stripes[None, :] + 0.12 * np.exp(-((v - 0.82) ** 2) / (2 * 0.04 ** 2))
    col = np.clip(base[None, None, :] * shade[..., None] * 1.0, 0, 1)
    rgba = np.concatenate([col, np.ones((H, W, 1))], -1).astype(np.float32)
    img = bpy.data.images.new("pelo", W, H, alpha=False)
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    mat = bpy.data.materials.new("pelo")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = img
    nt.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = P.get("hairRough", 0.55)
    mat.use_backface_culling = False
    obj.data.materials.append(mat)


def build_flower(P):
    """A flower pinned over one ear: five petals around a yellow middle."""
    if "flower" not in P:
        return None
    c = Vector(P.get("flowerAt", (-0.078, 0.005, 1.715)))
    n = Vector(P.get("flowerN", (-1.0, 0.1, 0.25))).normalized()
    t1 = n.cross(Vector((0, 0, 1))).normalized()
    t2 = n.cross(t1).normalized()
    verts, faces, cols = [], [], []
    petal = P["flower"]
    for k in range(5):
        a = 2 * math.pi * k / 5
        d = t1 * math.cos(a) + t2 * math.sin(a)
        e = t1 * math.cos(a + math.pi / 2) + t2 * math.sin(a + math.pi / 2)
        b = len(verts)
        for (r, w, h) in ((0.0, 0.0, 0.0), (0.012, 0.007, 0.003), (0.024, 0.006, 0.002), (0.03, 0.0, -0.001)):
            for sgn in (-1, 1):
                verts.append(c + d * r + e * w * sgn + n * h)
        for r in range(3):
            q = b + r * 2
            faces.append((q, q + 1, q + 3, q + 2))
            cols.append(petal)
    b = len(verts)
    for k in range(8):
        a = 2 * math.pi * k / 8
        verts.append(c + n * 0.006 + (t1 * math.cos(a) + t2 * math.sin(a)) * 0.006)
    verts.append(c + n * 0.009)
    for k in range(8):
        faces.append((b + k, b + (k + 1) % 8, b + 8))
        cols.append(0xe8c040)
    me = bpy.data.meshes.new("flor")
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    col = me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    data = []
    for f in me.polygons:
        rgb = hexrgb(cols[f.index])
        for _ in f.loop_indices:
            data += [rgb[0], rgb[1], rgb[2], 1.0]
    col.data.foreach_set("color", data)
    obj = bpy.data.objects.new("flor", me)
    bpy.context.scene.collection.objects.link(obj)
    mat = bpy.data.materials.new("flor")
    mat.use_nodes = True
    a = mat.node_tree.nodes.new("ShaderNodeVertexColor")
    a.layer_name = "Col"
    mat.node_tree.links.new(a.outputs["Color"], mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    mat.use_backface_culling = False
    me.materials.append(mat)
    rigid(obj, "Head")
    return obj


# ── Clothes ────────────────────────────────────────────────────────────────────────────────────────────────────────
def vgroup_weights(obj):
    """Per vertex, each joint's weight (numpy arrays by joint name)."""
    n = len(obj.data.vertices)
    W = {j: np.zeros(n, np.float32) for j in JOINTS}
    names = {g.index: g.name for g in obj.vertex_groups}
    for v in obj.data.vertices:
        for g in v.groups:
            nm = names.get(g.group)
            if nm in W:
                W[nm][v.index] = g.weight
    return W


def arm_weight(W):
    return sum(W[f"{p}{s}"] for p in ("Shoulder", "Forearm", "Hand") for s in ("Left", "Right"))


def body_bvh(body, keep=None):
    me = body.data
    co = [v.co.copy() for v in me.vertices]
    polys = [tuple(p.vertices) for p in me.polygons if keep is None or all(keep[i] for i in p.vertices)]
    return BVHTree.FromPolygons(co, polys)


def push_out(pts, bvh, gap, iters=3):
    """Move points that are inside (or closer than gap to) the body back out to gap."""
    out = []
    for p in pts:
        p = Vector(p)
        for _ in range(iters):
            loc, nrm, idx, dist = bvh.find_nearest(p)
            if loc is None:
                break
            if (p - loc).dot(nrm) < 0 or dist < gap:
                p = loc + nrm * gap
            else:
                break
        out.append(p)
    return out


def shell(body, inc, offset, name, smooth=0, bvh=None, edge_smooth=12):
    """A garment cut from the body: the faces whose vertices are all included, pushed out along the normals, smoothed
    over the body's hollows, kept off the skin; weights copied from the body."""
    me = body.data
    keep_f = [p for p in me.polygons if all(inc[i] for i in p.vertices)]
    used = sorted({i for p in keep_f for i in p.vertices})
    remap = {old: k for k, old in enumerate(used)}
    pts = [me.vertices[i].co + me.vertices[i].normal * offset for i in used]
    faces = [tuple(remap[i] for i in p.vertices) for p in keep_f]
    if smooth:
        nb = [set() for _ in used]
        for f in faces:
            for a in range(len(f)):
                nb[f[a]].add(f[a - 1])
                nb[f[a - 1]].add(f[a])
        P_ = np.array([tuple(p) for p in pts])
        border = np.array([len(n) < 4 for n in nb])
        for _ in range(smooth):
            avg = np.array([P_[list(n)].mean(0) if n else P_[k] for k, n in enumerate(nb)])
            P_ = np.where(border[:, None], P_, P_ * 0.4 + avg * 0.6)
        pts = [Vector(p) for p in P_]
    # the cut follows the body's faces in steps: smooth each edge loop of the cut along itself
    ecount = {}
    for f in faces:
        for a in range(len(f)):
            e = tuple(sorted((f[a - 1], f[a])))
            ecount[e] = ecount.get(e, 0) + 1
    bnb = {}
    for (a, b), c in ecount.items():
        if c == 1:
            bnb.setdefault(a, []).append(b)
            bnb.setdefault(b, []).append(a)
    P_ = np.array([tuple(p) for p in pts])
    bidx = [k for k, n in bnb.items() if len(n) == 2]
    for _ in range(edge_smooth):
        avg = {k: (P_[bnb[k][0]] + P_[bnb[k][1]]) / 2 for k in bidx}
        for k, a in avg.items():
            P_[k] = P_[k] * 0.3 + a * 0.7
    pts = [Vector(p) for p in P_]
    if bvh is not None:
        pts = push_out(pts, bvh, offset)
    m2 = bpy.data.meshes.new(name)
    m2.from_pydata([tuple(p) for p in pts], [], faces)
    m2.update()
    obj = bpy.data.objects.new(name, m2)
    bpy.context.scene.collection.objects.link(obj)
    names = {g.index: g.name for g in body.vertex_groups}
    groups = {}
    for old, k in remap.items():
        for g in me.vertices[old].groups:
            nm = names[g.group]
            if nm not in groups:
                groups[nm] = obj.vertex_groups.new(name=nm)
            groups[nm].add([k], g.weight, "REPLACE")
    m2.shade_smooth()
    return obj, used


def color_material(obj, name, rgb_hex, rough=0.8, img=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    if img is not None:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = img
        nt.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
    else:
        bsdf.inputs["Base Color"].default_value = (*hexrgb(rgb_hex), 1)
    bsdf.inputs["Roughness"].default_value = rough
    mat.use_backface_culling = False
    obj.data.materials.append(mat)
    return mat


def cloth_relief(obj, mat, r):
    """An embossed cloth: fine crinkles and raised swirls as a normal map, on UVs wrapped round the body."""
    tile = r.get("tile", 0.10)
    me = obj.data
    uvl = me.uv_layers.new(name="tela")
    uv = np.zeros((len(me.loops), 2))
    vi = np.zeros(len(me.loops), dtype=int)
    me.loops.foreach_get("vertex_index", vi)
    co_ = np.array([tuple(v.co) for v in me.vertices])[vi]
    uv[:, 0] = np.arctan2(co_[:, 0], -co_[:, 1]) * 0.16 / tile
    uv[:, 1] = co_[:, 2] / tile
    arm_ = np.abs(co_[:, 0]) > 0.17                              # the sleeves: wrapped round the arm instead
    uv[arm_, 0] = co_[arm_, 0] / tile
    uv[arm_, 1] = np.arctan2(co_[arm_, 2] - 1.36, co_[arm_, 1]) * 0.05 / tile
    uvl.data.foreach_set("uv", uv.ravel())
    N = 256
    yy, xx = np.mgrid[0:N, 0:N] / N
    rng = np.random.default_rng(r.get("seed", 3))
    h = 0.22 * np.sin(2 * np.pi * xx * 14) * np.sin(2 * np.pi * yy * 10 + 1.5 * np.sin(2 * np.pi * xx * 3))
    for _ in range(r.get("swirls", 6)):
        cx, cy, rr = rng.random(), rng.random(), 0.07 + 0.06 * rng.random()
        d = np.hypot((xx - cx + 0.5) % 1 - 0.5, (yy - cy + 0.5) % 1 - 0.5)
        h += np.exp(-((d - rr) / 0.012) ** 2) + 0.7 * np.exp(-((d - rr * 0.55) / 0.010) ** 2)
    k = r.get("depth", 6.0)
    gx, gy = np.roll(h, -1, 1) - np.roll(h, 1, 1), np.roll(h, -1, 0) - np.roll(h, 1, 0)
    n = np.dstack([-gx * k, -gy * k, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    img = bpy.data.images.new("relieve", N, N, alpha=True)
    img.colorspace_settings.name = "Non-Color"
    img.pixels.foreach_set(np.dstack([n * 0.5 + 0.5, np.ones((N, N, 1))]).astype(np.float32).ravel())
    img.pack()
    nt = mat.node_tree
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    uvn = nt.nodes.new("ShaderNodeUVMap")
    uvn.uv_map = "tela"
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nm.uv_map = "tela"
    nm.inputs["Strength"].default_value = r.get("strength", 1.0)
    nt.links.new(uvn.outputs["UV"], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], nt.nodes["Principled BSDF"].inputs["Normal"])


def build_top(body, W, co, bvh, P):
    """A sleeveless top with a scoop neck and straps, from the waist up."""
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    arm = arm_weight(W)
    head = W["Neck"] + W["Head"]
    neck_front = P.get("neckFront", 1.385) + 3.0 * x * x
    neck_back = P.get("neckBack", 1.445) + 2.0 * x * x
    under = np.where(y < 0, z < neck_front, z < neck_back)
    strap = (np.abs(x) > P.get("strapIn", 0.075)) & (np.abs(x) < P.get("strapOut", 0.125)) & (z < 1.56)
    under = under & ((z < 1.37) | (np.abs(x) < P.get("strapOut", 0.125)))
    inc = (z > P.get("topHem", 1.015)) & ((under & (head < 0.3)) | (strap & (head < 0.75))) & (arm < P.get("strapArm", 0.3))
    top, used = shell(body, inc, P.get("topOffset", 0.005), "blusa", smooth=6, bvh=bvh, edge_smooth=40)
    if P.get("frill", True):
        frill(top, P.get("frillW", 0.009))
    color_material(top, "blusa", P.get("top", 0xf4f2ee), 0.85)
    # the body under the top (away from its edges) is never seen
    hidden = inc & (z > P.get("topHem", 1.015) + 0.03) & np.where(y < 0, z < neck_front - 0.03, z < neck_back - 0.03) & (arm < 0.05)
    return top, hidden


def build_loose_top(body, W, co, P):
    """A loose blouse: lofted around the torso and hanging from the bust, gathered into the waist, with tiers of
    ruffles falling down the front (P["tiers"]) and thin straps over the shoulders."""
    arm = arm_weight(W)
    keep = (arm < 0.35) & (co[:, 2] > 0.9) & (co[:, 2] < 1.5)
    bvh = body_bvh(body, keep)
    full = body_bvh(body)
    bottom = P.get("topHem", 1.045)
    n_th, n_z = 96, 26
    sel = keep & (co[:, 2] > 1.1) & (co[:, 2] < 1.35) & (np.abs(co[:, 0]) < 0.2)
    yc = float((co[sel, 1].min() + co[sel, 1].max()) / 2)

    def top_z(th):
        """The upper edge: straight across the back, rising to the straps in front, dipping between them."""
        a = np.abs(th + np.linspace(-0.2, 0.2, 9))
        return float(np.mean(np.interp(a, [0, 0.35, 0.75, 1.1, 1.5, 2.0, math.pi], [1.366, 1.378, 1.394, 1.365, 1.335, 1.33, 1.335])))

    zs = np.linspace(1.40, bottom, 48)
    R = np.full((len(zs), n_th), np.nan)
    ths = np.array([-math.pi + 2 * math.pi * i / n_th for i in range(n_th)])
    for k, z in enumerate(zs):
        for i, th in enumerate(ths):
            d = Vector((math.sin(th), -math.cos(th), 0))
            hit = bvh.ray_cast(Vector((0, yc, float(z))) + d * 0.5, -d, 0.5)
            if hit[0] is not None:
                R[k, i] = 0.5 - hit[3]
        ok = ~np.isnan(R[k])
        R[k] = np.interp(np.arange(n_th), np.flatnonzero(ok), R[k][ok], period=n_th)
        for _ in range(4):                                      # cloth spans the hollows
            R[k] = np.maximum(R[k], 0.5 * R[k] + 0.25 * (np.roll(R[k], 1) + np.roll(R[k], -1)))
    body_r = R.copy()
    ease = P.get("topEase", 0.028)
    dz = float(zs[0] - zs[1])
    hang = R + 0.006
    for k in range(1, len(zs)):
        # it hangs from what is above and only slowly comes back in
        hang[k] = np.maximum(hang[k] + ease * smoothstep(1.36, 1.22, zs[k]), hang[k - 1] - 0.22 * dz)
    for k, z in enumerate(zs):                                  # gathered at the waist, under the skirt's band
        g = smoothstep(bottom + 0.075, bottom + 0.02, z)
        hang[k] = hang[k] * (1 - g) + (body_r[k] + 0.007) * g
        fold = 0.0035 * smoothstep(1.34, 1.18, z) * (1 - 0.6 * g)
        hang[k] += fold * (np.sin(ths * 17 + 3 * z) + 0.6 * np.sin(ths * 29 + 1.3))
    for _ in range(2):
        hang[1:-1] = 0.5 * hang[1:-1] + 0.25 * (hang[:-2] + hang[2:])

    def radius(th, z):
        x = ((th + math.pi) / (2 * math.pi) * n_th) % n_th
        y = min(max((zs[0] - z) / dz, 0), len(zs) - 1.001)
        i, k = int(x), int(y)
        fx, fy = x - i, y - k
        a = hang[k][i % n_th] * (1 - fx) + hang[k][(i + 1) % n_th] * fx
        b = hang[k + 1][i % n_th] * (1 - fx) + hang[k + 1][(i + 1) % n_th] * fx
        return a * (1 - fy) + b * fy

    def at(th, z, out=0.0):
        r = radius(th, z) + out
        return Vector((math.sin(th) * r, yc - math.cos(th) * r, z))

    verts, faces = [], []
    for r in range(n_z):
        for th in ths:
            z = top_z(th) + (bottom - top_z(th)) * r / (n_z - 1)
            verts.append(at(th, z))
    for r in range(n_z - 1):
        for i in range(n_th):
            a, b = r * n_th + i, r * n_th + (i + 1) % n_th
            faces.append((a, a + n_th, b + n_th, b))
    # the ruffles: each tier is sewn along its top and opens into waves at its lower edge
    tiers = P.get("tiers", 0)
    nc, nr = 80, 7
    for t in range(tiers):
        z0 = 1.372 - (1.372 - bottom - 0.085) * t / max(tiers - 1, 1)
        half = 0.80 - 0.05 * t + 0.05 * math.sin(t * 2.3)
        base = len(verts)
        for c in range(nc):
            e = -1 + 2 * c / (nc - 1)
            th = e * half
            ends = min(1.0, (1 - abs(e)) / 0.18)
            top = min(z0 + 0.010 * math.sin(e * 3 + t * 1.9), top_z(th) - 0.001)
            length = (0.088 + 0.008 * math.sin(e * 5 + t * 2.7)) * (0.35 + 0.65 * ends)
            ph = e * 13 + t * 2.1 + 0.8 * math.sin(e * 4 + t)
            for r in range(nr):
                v = r / (nr - 1)
                out = 0.003 + v ** 0.8 * (0.016 + 0.011 * math.sin(ph)) * (0.3 + 0.7 * ends)
                z = max(top - length * v + 0.004 * v * math.cos(ph), bottom + 0.032 + 0.004 * math.cos(ph))
                verts.append(at(th + 0.03 * v * math.cos(ph), z, out))
        for c in range(nc - 1):
            for r in range(nr - 1):
                a, b = base + c * nr + r, base + (c + 1) * nr + r
                faces.append((a, a + 1, b + 1, b))
    n_cloth = len(verts)
    # the straps: ribbons over the shoulders, from the front edge to the back one
    for sx in (1, -1):
        xf, xb = 0.088, 0.078
        def angle_at(x_, angles):                               # where the upper edge is x_ away from the middle
            return min(angles, key=lambda a_: abs(at(a_, top_z(a_)).x - x_))
        ths_ = angle_at(xf, np.linspace(0.2, 1.3, 111))
        a0 = at(sx * ths_, top_z(ths_) - 0.004, 0.002)
        tb = angle_at(xb, np.linspace(1.9, 3.0, 111))
        a1 = at(sx * tb, top_z(tb) - 0.004, 0.002)
        pts = [a0]
        zc = 1.36
        for k in range(1, 26):
            ang = math.pi * k / 26
            f = k / 26
            c = Vector((sx * (xf + (xb - xf) * f), yc, zc))
            d = Vector((0, -math.cos(ang), math.sin(ang)))
            hit = full.ray_cast(c + d * 0.2, -d, 0.2)            # from below the ears
            if hit[0] is not None and hit[0].z > 1.395:
                pts.append(hit[0] + hit[1] * 0.004)
        pts.append(a1)
        base = len(verts)
        for k, p in enumerate(pts):
            for w in (-1, 1):
                verts.append(p + Vector((w * 0.0065, 0, 0)))
        for k in range(len(pts) - 1):
            a = base + k * 2
            faces.append((a, a + 1, a + 3, a + 2))
    me = bpy.data.meshes.new("blusa")
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    me.shade_smooth()
    obj = bpy.data.objects.new("blusa", me)
    bpy.context.scene.collection.objects.link(obj)
    # it moves as the skin under it does (the arms pull a little on the chest), or the skin would come through
    torso = [j for j in JOINTS if j not in ("Neck", "Head") and not j.startswith(("Thigh", "Shin", "Foot"))]
    idx = np.flatnonzero((arm < 0.6) & (co[:, 2] > 0.9) & (co[:, 2] < 1.56))
    kd = KDTree(len(idx))
    for i in idx:
        kd.insert(co[i], int(i))
    kd.balance()
    gs = {j: obj.vertex_groups.new(name=j) for j in torso}
    for v in me.vertices:
        near = kd.find_n(v.co, 14)
        w = np.array([sum(W[j][i] for _, i, _ in near) for j in torso]) + 1e-6
        w /= w.sum()
        low = smoothstep(1.13, 1.075, v.co.z)                   # tucked in: at the waist it goes with the skirt
        w = w * (1 - low) + np.array([float(j == "Hips") for j in torso]) * low
        for j, x in zip(torso, w):
            if x > 0.01:
                gs[j].add([v.index], float(x), "REPLACE")
    color_material(obj, "blusa", P.get("top", 0xf4f2ee), 0.85)
    z = co[:, 2]
    hidden = (arm < 0.35) & (z > bottom - 0.02) & (z < 1.318) & (np.abs(co[:, 0]) < 0.2)
    return obj, hidden


def polar_hang(bvh, cx, cy, z_top, z_bot, slope, n_th=72, n_r=60, reach=0.4):
    """How far from a vertical axis the body reaches at each angle and height, and the cloth that hangs over it: it
    goes down from the widest place and comes back in by no more than slope. The axis may bend: cx and cy are numbers
    or functions of z. Returns radius(th, z)."""
    ax_x = cx if callable(cx) else lambda z: cx
    ax_y = cy if callable(cy) else lambda z: cy
    zs = np.linspace(z_top, z_bot, n_r)
    R = np.zeros((n_r, n_th))
    for k, z in enumerate(zs):
        for i in range(n_th):
            th = -math.pi + 2 * math.pi * i / n_th
            d = Vector((math.sin(th), -math.cos(th), 0))
            hit = bvh.ray_cast(Vector((ax_x(float(z)), ax_y(float(z)), float(z))) + d * reach, -d, reach)
            R[k, i] = reach - hit[3] if hit[0] is not None else 0
        for _ in range(5):
            R[k] = np.maximum(R[k], (np.roll(R[k], 1) + np.roll(R[k], -1)) / 2)
    dz = float(zs[0] - zs[1])
    for k in range(1, n_r):
        R[k] = np.maximum(R[k], R[k - 1] - slope * dz)
    for _ in range(3):
        R = 0.5 * R + 0.25 * (np.roll(R, 1, 1) + np.roll(R, -1, 1))

    def radius(th, z):
        x = ((th + math.pi) / (2 * math.pi) * n_th) % n_th
        y = min(max((z_top - z) / dz, 0), n_r - 1.001)
        i, k = int(x), int(y)
        fx, fy = x - i, y - k
        return (R[k, i % n_th] * (1 - fx) + R[k, (i + 1) % n_th] * fx) * (1 - fy) \
            + (R[k + 1, i % n_th] * (1 - fx) + R[k + 1, (i + 1) % n_th] * fx) * fy
    return radius


def cut_below(obj, z, sleeves=None):
    """Cut the garment by the horizontal plane at z: a clean hem. sleeves=True cuts only the faces that go with an
    arm, False only the others, None all."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    deform = bm.verts.layers.deform.verify()
    arms = {g.index for g in obj.vertex_groups if g.name.startswith(("Shoulder", "Forearm", "Hand"))}

    def on_arm(f):
        c = f.calc_center_median()
        if abs(c.x) < 0.197 and f.normal.x * c.x > 0.02 * abs(c.x):   # the torso's side under the armpit, not the arm
            return False
        return sum(w for v in f.verts for k, w in v[deform].items() if k in arms) / len(f.verts) > 0.5
    fs = [f for f in bm.faces if sleeves is None or on_arm(f) == sleeves]
    geom = list({e for f in fs for e in f.edges} | {v for f in fs for v in f.verts}) + fs
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, z), plane_no=(0, 0, 1), clear_inner=True)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def hem_band(obj, depth=0.0022):
    """A turned edge: every open edge of the garment gets a thin lip folded inwards, so the cloth shows a thickness."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.normal_update()
    deform = bm.verts.layers.deform.verify()
    edges = [e for e in bm.edges if e.is_boundary]
    ret = bmesh.ops.extrude_edge_only(bm, edges=edges)
    new = {g for g in ret["geom"] if isinstance(g, bmesh.types.BMVert)}
    for v in new:
        src = next((e.other_vert(v) for e in v.link_edges if e.other_vert(v) not in new), None)
        if src is None:
            continue
        v.co = src.co - src.normal * depth * 2
        v[deform].clear()
        for k, w in src[deform].items():
            v[deform][k] = w
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()



def car_print_mask(u, v):
    """A plain red car seen from the side, drawn on a unit box: which part each point is (0 none, 1 body, 2 dark
    windows and tyres, 3 light hubs and lamps). A generic car of our own, no character or brand."""
    def inside_poly(pts):
        n_, c_ = len(pts), np.zeros_like(u, bool)
        for i in range(n_):
            (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n_]
            cr = ((y1 > v) != (y2 > v)) & (u < (x2 - x1) * (v - y1) / (y2 - y1 + 1e-9) + x1)
            c_ ^= cr
        return c_
    body = inside_poly([(0.02, 0.22), (0.98, 0.22), (1.0, 0.36), (0.96, 0.50), (0.70, 0.56), (0.60, 0.84), (0.34, 0.86),
                        (0.24, 0.58), (0.04, 0.52), (0.0, 0.38)])
    win = inside_poly([(0.30, 0.58), (0.37, 0.80), (0.46, 0.80), (0.46, 0.58)]) | inside_poly([(0.50, 0.58), (0.50, 0.80), (0.58, 0.79), (0.64, 0.58)])
    tyre = ((u - 0.22) ** 2 / 0.25 + (v - 0.22) ** 2 < 0.13 ** 2) | ((u - 0.78) ** 2 / 0.25 + (v - 0.22) ** 2 < 0.13 ** 2)
    hub = ((u - 0.22) ** 2 / 0.25 + (v - 0.22) ** 2 < 0.06 ** 2) | ((u - 0.78) ** 2 / 0.25 + (v - 0.22) ** 2 < 0.06 ** 2)
    lamp = ((u - 0.965) ** 2 + (v - 0.42) ** 2 < 0.025 ** 2)
    m = np.zeros(u.shape, np.int8)
    m[body] = 1
    m[win | tyre] = 2
    m[hub | lamp] = 3
    return m


def car_front_mask(u, v):
    """A red car seen from the front, drawn on a unit box with more detail than the side one: 1 body, 2 dark glass,
    tyres and grille, 3 light lamps, plate and trim, 4 the body's darker red in the shade. A generic car of our own:
    no face, no character, no brand."""
    def ell(cx, cy, rx, ry):
        return ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 < 1

    def box(x0, x1, y0, y1):
        return (u > x0) & (u < x1) & (v > y0) & (v < y1)

    def trap(y0, y1, a0, a1):
        """Between two heights, from half-width a0 below to a1 above, about the middle."""
        t = (v - y0) / (y1 - y0)
        return (t > 0) & (t < 1) & (np.abs(u - 0.5) < a0 + (a1 - a0) * t)
    a = np.abs(u - 0.5)
    low = box(0.06, 0.94, 0.20, 0.50) | ell(0.14, 0.40, 0.11, 0.17) | ell(0.86, 0.40, 0.11, 0.17) | trap(0.50, 0.60, 0.44, 0.36)
    cabin = trap(0.58, 0.90, 0.33, 0.24) | (ell(0.5, 0.88, 0.245, 0.05) & (v > 0.86))
    mirror = ell(0.135, 0.665, 0.045, 0.030) | ell(0.865, 0.665, 0.045, 0.030)
    body = low | cabin | mirror
    glass = trap(0.615, 0.855, 0.285, 0.215)
    pillar = glass & (a < 0.006)
    tyre = (box(0.075, 0.235, 0.04, 0.24) | box(0.765, 0.925, 0.04, 0.24)) & ~low
    grille = box(0.33, 0.67, 0.265, 0.365) | ell(0.33, 0.315, 0.03, 0.05) | ell(0.67, 0.315, 0.03, 0.05)
    bars = grille & (np.abs(((v - 0.265) / 0.10 * 3) % 1 - 0.5) < 0.14)
    lamp = ell(0.175, 0.435, 0.085, 0.052) | ell(0.825, 0.435, 0.085, 0.052)
    fog = ell(0.20, 0.285, 0.035, 0.022) | ell(0.80, 0.285, 0.035, 0.022)
    plate = box(0.43, 0.57, 0.205, 0.250)
    # the shade: under the bumper line, the hood's two creases, under the mirrors and round the lamps
    shade = (low & (v < 0.235)) | (low & (np.abs(a - (0.13 + 0.10 * (0.60 - v))) < 0.006) & (v > 0.40)) | (body & (np.abs(v - 0.385) < 0.006) & (a > 0.19)) \
        | (cabin & (v > 0.875)) | ((ell(0.175, 0.435, 0.100, 0.064) | ell(0.825, 0.435, 0.100, 0.064)) & ~lamp)
    shine = trap(0.80, 0.84, 0.19, 0.16) & (u < 0.46)                 # a glint on the glass
    m = np.zeros(u.shape, np.int8)
    m[body] = 1
    m[shade & body] = 4
    m[glass | tyre | grille] = 2
    m[lamp | fog | plate | bars | pillar | shine] = 3                # (plain lamps: nothing that reads as eyes)
    m[pillar] = 1
    return m


def build_print(tee, P):
    """A print on the T-shirt's front: thin pieces laid on the cloth, one per colour, cut cell by cell from the drawing."""
    pr = P["tee"]["print"]
    me = tee.data
    bvh = BVHTree.FromPolygons([tuple(tee.matrix_world @ v.co) for v in me.vertices], [tuple(f.vertices) for f in me.polygons])
    cx, cz = pr.get("at", (0.03, 1.30))
    w = pr.get("w", 0.17)
    front = pr.get("view") == "front"
    h = w * pr.get("aspect", 0.72 if front else 0.50)
    nx, nz = (120, 86) if front else (96, 48)
    us, vs = np.meshgrid((np.arange(nx) + 0.5) / nx, (np.arange(nz) + 0.5) / nz)
    m = car_front_mask(us, vs) if front else car_print_mask(us, vs)
    # every grid corner cast on the cloth from the front
    P_ = {}
    for j in range(nz + 1):
        for i in range(nx + 1):
            x = cx - w / 2 + w * i / nx
            z = cz - h / 2 + h * j / nz
            hit = bvh.ray_cast(Vector((x, -0.6, z)), Vector((0, 1, 0)), 1.2)
            P_[i, j] = None if hit[0] is None else hit[0] - Vector((0, 0.0012, 0))
    out = []
    for k, (name, col) in enumerate((("estampado", pr.get("color", 0xc8201e)), ("estampado2", 0x1a1a1c), ("estampado3", 0xd8d8d4), ("estampado4", pr.get("shade", 0x8c1614))), 1):
        verts, faces, idx = [], [], {}
        for j in range(nz):
            for i in range(nx):
                if m[j, i] != k:
                    continue
                q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
                if any(P_[c] is None for c in q):
                    continue
                f = []
                for c in q:
                    if c not in idx:
                        idx[c] = len(verts)
                        verts.append(tuple(P_[c] - Vector((0, 0.0003 * (k - 1), 0))))
                    f.append(idx[c])
                faces.append(f)
        if not faces:
            continue
        me2 = bpy.data.meshes.new(name)
        me2.from_pydata(verts, [], faces)
        me2.update()
        o = bpy.data.objects.new(name, me2)
        bpy.context.scene.collection.objects.link(o)
        color_material(o, name, col, 0.7)
        rigid(o, "Chest")
        out.append(o)
    return out

def build_tee(body, W, co, bvh, P):
    """A T-shirt: cut from the body, close at the shoulders and chest and hanging from them. With "vneck" (the V's
    tip) it opens in front; with "armhole" (how far out the shoulder goes) it has no sleeves."""
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    arm = arm_weight(W)
    t = P["tee"]
    hem, cuff = t.get("hem", 0.90), t.get("sleeve", 1.29)
    front, back = t.get("neckFront", 1.472), t.get("neckBack", 1.515)
    f = smoothstep_np(0.03, -0.09, y)
    if t.get("vneck"):
        front = np.minimum(back, t["vneck"] + np.abs(x) * t.get("vslope", 2.4))
    neck = front * f + back * (1 - f)
    nx = np.array([v.normal.x for v in body.data.vertices]) * np.sign(x)
    is_arm = (arm > 0.5) & ~((np.abs(x) < 0.197) & (nx > 0.02) & (z < 1.36))     # (not the torso's side under the armpit)
    fore = W["ForearmLeft"] + W["ForearmRight"]
    hand = W["HandLeft"] + W["HandRight"]
    inc = (z < neck) & np.where(is_arm, z > cuff - 0.03, z > hem - 0.03) & ((hand < 0.6) if cuff < 1.1 else (hand + fore < 0.3))
    if t.get("armhole"):
        inc &= ~is_arm & ((np.abs(x) < t["armhole"]) | (z < 1.30))
    obj, used = shell(body, inc, 0.006, "camiseta", smooth=14, bvh=bvh, edge_smooth=30)
    torso = (arm < 0.35) & (z > 0.8) & (z < 1.5)
    sel = torso & (z > 0.95) & (z < 1.35)
    yc = float((y[sel].min() + y[sel].max()) / 2)
    rad = polar_hang(body_bvh(body, torso), 0, yc, 1.36, hem - 0.01, t.get("slope", 0.16))
    ease = t.get("ease", 0.010)
    for k, v in enumerate(obj.data.vertices):
        a = arm[used[k]] if is_arm[used[k]] else min(arm[used[k]], 0.3)
        p = v.co
        if a < 0.5 and p.z < 1.36:
            th = math.atan2(p.x, -(p.y - yc))
            r = math.hypot(p.x, p.y - yc)
            want = rad(th, p.z) + 0.006 + ease * smoothstep(1.34, 1.15, p.z)
            # soft creases across the waist, and upright ones towards the hem
            want += t.get("crease", 1) * 0.0022 * smoothstep(1.28, 1.12, p.z) * math.sin(p.z * 85 + 2.2 * math.sin(th * 2 + 1) + th)
            want += t.get("crease", 1) * 0.0030 * smoothstep(1.08, 0.92, p.z) * math.sin(th * 9 + 4 * p.z)
            g = smoothstep(1.36, 1.28, p.z) * (1 - a / 0.5)
            r2 = r + (max(want, r) - r) * g
            p.x, p.y = p.x * r2 / r, yc + (p.y - yc) * r2 / r
        elif a >= 0.5 and p.z < 1.42:
            # the sleeve stands off the arm
            ax = math.copysign(P.get("armX", 0.22), p.x)
            o = Vector((p.x - ax, p.y, 0)).normalized()
            q = smoothstep(1.42, cuff, p.z)
            if cuff < 1.1:                                       # a long sleeve: loose to the wrist, gathered by the cuff, creased at the elbow
                q = smoothstep(1.42, 1.30, p.z) * (1 - 0.75 * smoothstep(cuff + 0.06, cuff + 0.02, p.z)) * t.get("sleeveEase", 1.0)
                q *= 1 + 0.35 * t.get("crease", 1) * math.sin(p.z * 95 + 2.5 * o.y) * smoothstep(0.16, 0.04, abs(p.z - 1.12))
            v.co = p + o * (0.007 * q + 0.0015 * q * math.sin(math.atan2(o.y, o.x) * 5 + p.z * 60))
            if t.get("sleevePuff") and cuff >= 1.1 and p.z >= cuff - 0.004:      # a puffed short sleeve: full in the middle, gathered at the cuff
                v.co += o * t["sleevePuff"] * math.sin(math.pi * min(max((1.42 - p.z) / (1.42 - cuff + 0.004), 0.0), 1.0)) ** 0.8
    if t.get("straightSleeve"):
        # a tailored sleeve: an even tube from under the shoulder to the cuff, without the arm's muscles
        zs = np.arange(cuff, 1.40, 0.02)
        for sx in (1, -1):
            ring = [(v, v.co.copy()) for k, v in enumerate(obj.data.vertices) if is_arm[used[k]] and v.co.x * sx > 0 and v.co.z < 1.42]
            c_, r_ = [], []
            for z_ in zs:
                q = np.array([tuple(p) for _, p in ring if abs(p.z - z_) < 0.016])
                m_ = (q.min(0) + q.max(0)) / 2
                c_.append(m_)
                r_.append(np.hypot(q[:, 0] - m_[0], q[:, 1] - m_[1]).mean())
            c_ = np.array(c_)
            for _ in range(3):
                c_[1:-1] = (c_[:-2] + 2 * c_[1:-1] + c_[2:]) / 4
            top_, low_ = float(np.interp(1.27, zs, r_)), float(np.interp(cuff + 0.03, zs, r_)) + 0.003
            for v, p in ring:
                cx, cy = (float(np.interp(p.z, zs, c_[:, a])) for a in (0, 1))
                r = math.hypot(p.x - cx, p.y - cy) or 1e-6
                mean = float(np.interp(p.z, zs, r_))
                want = low_ + (top_ - low_) * min(1.0, (p.z - cuff) / (1.27 - cuff))
                want = max(want * (0.5 + 0.5 * r / mean), r - 0.004)
                g = t["straightSleeve"] * smoothstep(1.36, 1.27, p.z)
                v.co.x, v.co.y = cx + (p.x - cx) * (1 + (want / r - 1) * g), cy + (p.y - cy) * (1 + (want / r - 1) * g)
    obj.data.update()
    if t.get("armhole"):
        # the cloth by the armhole stands a little off the shoulder, so a raised arm stays under it
        obj.data.update()
        nrm_ = [v.normal.copy() for v in obj.data.vertices]
        for v, n_ in zip(obj.data.vertices, nrm_):
            v.co += n_ * 0.005 * smoothstep(t["armhole"] - 0.05, t["armhole"] - 0.01, abs(v.co.x)) * smoothstep(1.22, 1.30, v.co.z)
        cut_below(obj, hem)
    else:
        cut_below(obj, cuff, True)
        cut_below(obj, hem, False)
    if t.get("armhole"):
        # the smoothing slid the cloth over the skin: over the shoulder it takes the weights of the skin it now covers
        with_skin(obj, body, 4, lambda c: c.z > 1.37 and abs(c.x) > 0.08)
    over_ = build_waistcoat(obj, t) if t.get("waistcoat") else []
    hem_band(obj)
    mat_ = color_material(obj, "camiseta", t["color"], t.get("rough", 0.82))
    if t.get("relief"):
        cloth_relief(obj, mat_, t["relief"])
    if t.get("jacket"):
        over_ += jacket_panels(obj, t)
        under = t["jacket"]["under"]
        over_ += [build_undershirt(body, co, bvh, u, i) for i, u in enumerate(under if isinstance(under, list) else [under])]
    obj["encima"] = [o.name for o in over_]
    obj["decimar"] = t.get("decimate", 0.45)
    hidden = inc & (z < neck - 0.03) & np.where(is_arm, z > cuff + t.get("wrist", 0.05), z > hem + 0.03)
    if t.get("armhole"):
        hidden = inc & (z < neck - 0.035) & (z > hem + 0.03) & ((np.abs(x) < t["armhole"] - 0.016) | (z < 1.22))
    return obj, hidden


def with_skin(obj, body, n=14, only=None):
    """Give each vertex the weights of the skin (or cloth) under it: what lies on the body moves with it. only(co)
    limits it to some of the vertices."""
    W = vgroup_weights(body)
    kd = KDTree(len(body.data.vertices))
    for v in body.data.vertices:
        kd.insert(v.co, v.index)
    kd.balance()
    gs = {j: obj.vertex_groups.get(j) or obj.vertex_groups.new(name=j) for j in JOINTS}
    for v in obj.data.vertices:
        if only and not only(v.co):
            continue
        for g in gs.values():
            g.remove([v.index])
        near = [i for _, i, _ in kd.find_n(v.co, n)]
        w = {j: float(W[j][near].sum()) for j in JOINTS}
        tot = sum(w.values()) or 1
        for j, q in w.items():
            if q / tot > 0.01:
                gs[j].add([v.index], q / tot, "REPLACE")


def build_waistcoat(under, t):
    """A formal waistcoat worn open over the sleeveless layer: a copy of it a little further out, its front cut by a
    slanted edge at each side, the hem in two points, buttons on one edge and buttonholes on the other."""
    import bmesh
    w = t["waistcoat"]
    hem = t.get("hem", 0.90)
    x0, x1 = w.get("edge", (0.040, 0.066))                       # how far from the middle the edges run: hem, chest (z 1.40)
    k = (x1 - x0) / (1.40 - hem)
    obj = under.copy()
    obj.data = under.data.copy()
    obj.name = "chaleco"
    obj.data.materials.clear()
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.normal_update()
    for v in bm.verts:
        v.co += v.normal * w.get("out", 0.0055)
    for sx in (1, -1):
        fs = [f for f in bm.faces if f.calc_center_median().y < 0]
        geom = list({e for f in fs for e in f.edges} | {v for f in fs for v in f.verts}) + fs
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(sx * x0, 0, hem), plane_no=Vector((sx, 0, -k)).normalized())
    gone = []
    for f in bm.faces:
        c = f.calc_center_median()
        if c.y < 0 and abs(c.x) < x0 + k * (c.z - hem):
            gone.append(f)
    bmesh.ops.delete(bm, geom=gone, context="FACES")
    if w.get("armhole"):                                         # a bodice: no sleeves, the layer below shows at the arms
        if w.get("armCut"):                                      # (armCut: cut the cloth along the armhole line first, for a clean edge)
            for sx in (1, -1):
                bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(sx * w["armhole"], 0, 1.40), plane_no=Vector((sx, 0, 0.10)).normalized())
                bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(sx * w["armhole"], 0, 1.40), plane_no=(sx, 0, 0))
            bmesh.ops.delete(bm, geom=[v for v in bm.verts if abs(v.co.x) > w["armhole"] + 0.10 * max(0.0, 1.40 - v.co.z) + 1e-5], context="VERTS")
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if abs(v.co.x) > w["armhole"] + 0.10 * max(0.0, 1.40 - v.co.z)], context="VERTS")
    if w.get("ceil"):                                            # a corset: nothing above the ribs
        if w.get("piping") is not None:                          # (piping: cut the cloth level first, so the cord has a clean edge to follow)
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, w["ceil"]), plane_no=(0, 0, 1))
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > (w["ceilBack"] if w.get("ceilBack") and v.co.y > w.get("backFrom", 0.02) else w["ceil"]) + 1e-5], context="VERTS")   # (ceilBack: the back panel rises between the shoulder blades)
    pipe_ = []
    if w.get("ceil") and w.get("piping") is not None:
        bm.normal_update()
        for e_ in bm.edges:
            if e_.is_boundary and all(abs(v_.co.z - w["ceil"]) < 2e-4 for v_ in e_.verts):
                pipe_.append([(v_.co.copy(), Vector((v_.normal.x, v_.normal.y, 0.0))) for v_ in e_.verts])
    for v in bm.verts:                                           # longer than the layer below, pointed in front
        g = smoothstep(hem + 0.14, hem, v.co.z)
        point = math.exp(-((abs(v.co.x) - x0 - 0.030) / 0.035) ** 2) * (v.co.y < 0)
        v.co.z -= g * (0.012 + w.get("point", 0.030) * point)
    if w.get("fray"):                                            # a worn hem: its edge in uneven tatters
        for v in bm.verts:
            if v.is_boundary and v.co.z < hem + 0.02:
                v.co.z += w["fray"] * (((math.sin(v.co.x * 913.7 + v.co.y * 517.3) * 43758.5453) % 1.0) - 0.75)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
    hem_band(obj, 0.0016)
    color_material(obj, "chaleco", w["color"], 0.9)
    obj["decimar"] = t.get("decimate", 0.45)
    bvh = BVHTree.FromObject(obj, bpy.context.evaluated_depsgraph_get())
    pcs = []
    for i in range(w.get("buttons", 5)):
        z_ = w.get("top", 1.285) - i * w.get("gap", 0.072)
        for sx in (1, -1):
            x_ = sx * (x0 + k * (z_ - hem) + 0.011)
            hit = bvh.ray_cast(Vector((x_, -0.5, z_)), Vector((0, 1, 0)), 0.6)
            if hit[0] is None:
                continue
            n_ = hit[1] if hit[1].y < 0 else -hit[1]
            if sx == -1:
                u_ = n_.cross(Vector((0, 0, 1))).normalized()
                v_ = u_.cross(n_).normalized()
                r_ = w.get("r", 0.0052)
                rows = [(1.0, 0.0), (1.0, 0.0018), (0.80, 0.0024), (0.68, 0.0016), (0.0, 0.0016)]
                vs = [hit[0] + n_ * h_ + (u_ * math.cos(a) + v_ * math.sin(a)) * r_ * q for q, h_ in rows for a in np.linspace(0, 2 * math.pi, 14, endpoint=False)]
                fs = [(j * 14 + a, j * 14 + (a + 1) % 14, (j + 1) * 14 + (a + 1) % 14, (j + 1) * 14 + a) for j in range(4) for a in range(14)]
                pcs.append(((vs, fs), w.get("button", 0x4a4a50)))
                for dx, dz in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
                    pcs.append((box(hit[0] + n_ * 0.0017 + (u_ * dx + v_ * dz) * 0.0011, 0.0005, 0.0005, 0.0005), 0x0c0c0e))
            else:
                pcs.append((box(hit[0] + n_ * 0.0004, 0.0062, 0.0007, 0.0008), w.get("thread", 0x0d0d10)))
    for px, pz, hw_p, hh_p in w.get("pockets", []):             # patch pockets with a flap, laid on the cloth
        for sx in (1, -1):
            for z0_, z1_, out_, col_ in ((pz - hh_p, pz + hh_p, 0.0030, w.get("pocket", w["color"])), (pz + 0.35 * hh_p, pz + hh_p, 0.0055, w.get("flap", w.get("pocket", w["color"])))):
                grid = []
                for a_ in range(6):
                    for b_ in range(5):
                        hit = bvh.ray_cast(Vector((sx * px + hw_p * (a_ / 2.5 - 1), -0.5, z0_ + (z1_ - z0_) * b_ / 4)), Vector((0, 1, 0)), 0.6)
                        grid.append(None if hit[0] is None else hit[0] + Vector((0, -out_, 0)))
                if all(q is not None for q in grid):
                    pcs.append(((grid, [(a_ * 5 + b_, (a_ + 1) * 5 + b_, (a_ + 1) * 5 + b_ + 1, a_ * 5 + b_ + 1) for a_ in range(5) for b_ in range(4)]), col_))
    for end_a, end_b in pipe_:                                   # the piping: a four-sided cord along the top edge
        vs, r_ = [], w.get("pipingR", 0.0042)
        for q_, d_ in (end_a, end_b):
            d_ = d_.normalized() if d_.length > 1e-6 else Vector((0, -1, 0))
            vs += [q_ + d_ * (0.0015 + r_), q_ + d_ * 0.0015 + Vector((0, 0, r_)), q_ + d_ * (0.0015 - r_), q_ + d_ * 0.0015 - Vector((0, 0, r_))]
        pcs.append(((vs, [(i_, (i_ + 1) % 4, 4 + (i_ + 1) % 4, 4 + i_) for i_ in range(4)]), w["piping"]))
    buttons = palette_mesh("botones", pcs, 0.35, 0.25)
    with_skin(buttons, obj, 6)
    return [obj, buttons]


def land_on(objs):
    """A function that finds the outermost surface of those objects when coming from outside along -d."""
    dg = bpy.context.evaluated_depsgraph_get()
    bvhs = [BVHTree.FromObject(o, dg) for o in objs]

    def land(o, d):
        best = None
        for b in bvhs:
            q = b.ray_cast(o + d * 0.25, -d, 0.5)
            if q[0] is not None and (best is None or q[3] < best[3]):
                best = q
        return best[0] if best else o
    return land


def build_hood(body, cloth, P):
    """A hood that lies folded back: it starts as the two lapels of the V neck, turns around the neck and hangs in
    soft folds on the back. And the zip that closes the front, under the V's tip."""
    t = P["tee"]
    h = t["hood"]
    land = land_on([body, cloth] + [bpy.data.objects[n] for n in cloth.get("encima", [])[:1]])
    tip, drop = t["vneck"] - 0.004, h.get("drop", 1.31)
    lap = h.get("lapel", 1.0)                                     # how wide the lapels are in front
    us = [0, 0.25, 0.48, 0.62, 0.80, 1.0]                         # 0 the V's tip, 1 the nape
    inner = [(0.003, -0.11, tip), (0.034, -0.10, tip + 0.075), (0.066, -0.055, 1.465), (0.073, -0.012, 1.505), (0.050, 0.040, 1.528), (0, 0.055, 1.532)]
    outer = [(0.006, -0.11, tip - 0.012), (0.034 + 0.048 * lap, -0.09, tip + 0.055), (0.066 + 0.069 * lap, -0.045, 1.465 - 0.033 * lap), (0.140, 0.025, 1.440), (0.095, 0.10, drop + 0.045), (0, 0.11, drop)]
    dirs = [(0, -1, 0.05), (0.15, -1, 0.15), (0.40, -0.65, 0.65), (0.45, 0.05, 0.9), (0.25, 0.85, 0.45), (0, 1, 0.2)]
    nu, nv = 41, 13

    def at(tab, u):
        return Vector([float(np.interp(u, us, [q[a] for q in tab])) for a in range(3)])
    grid = np.zeros((2 * nu - 1, nv, 3))
    for i in range(2 * nu - 1):
        u = -1 + i / (nu - 1)
        sg = -1 if u < 0 else 1
        a = abs(u)
        u = 1 - a                                                 # the sheet's ends meet at the V's tip, its middle is the nape
        I, O, d = at(inner, u), at(outer, u), at(dirs, u).normalized()
        puff = h.get("puff", 0.020) * smoothstep(0.35, 0.75, u) + 0.0065 * smoothstep(0.0, 0.12, u)
        for j in range(nv):
            v = j / (nv - 1)
            q = land(I.lerp(O, v), d)
            fold = 0.0045 * smoothstep(0.45, 0.8, u) * math.sin(v * 11 + 2.2 * math.sin(a * 5 + sg))
            off = 0.0045 + puff * math.sin(math.pi * min(v * 0.92 + 0.10, 1)) ** 0.7 + fold * math.sin(math.pi * v)
            q = q + d * off
            if j == 0:
                q.z += 0.004 * smoothstep(0.3, 0.6, u)
            grid[i, j] = (q.x * sg, q.y, q.z)
    for _ in range(3):
        g2 = grid.copy()
        g2[1:-1] = (grid[:-2] + 2 * grid[1:-1] + grid[2:]) / 4
        grid = g2
    verts = [tuple(q) for q in grid.reshape(-1, 3)]
    faces = [(i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j) for i in range(2 * nu - 2) for j in range(nv - 1)]
    hood = plain_mesh("capucha", verts, faces, h.get("color", t["color"]), t.get("rough", 0.85), 0.0)
    hem_band(hood, 0.003)
    with_skin(hood, body)
    return [hood, build_zip(land_on([body, cloth]), cloth, t, h, tip)]   # (the zip is on the layer below)


def build_zip(land, cloth, t, h, tip):
    """The zip that closes the front: a strip of cloth, two rows of teeth and the slider at the top."""
    zc, pcs = h.get("zip", 0x55555c), []
    hem = t.get("hem", 0.90)
    line = []
    for z_ in np.linspace(tip - 0.004, hem + 0.004, 60):
        line.append(land(Vector((0, -0.1, float(z_))), Vector((0, -1, 0))) + Vector((0, -0.0040, 0)))
    for _ in range(14):
        line = [line[0]] + [(line[i - 1] + line[i] * 2 + line[i + 1]) / 4 for i in range(1, len(line) - 1)] + [line[-1]]
    sv, sf = [], []
    for q in line:
        for dx, dy in ((-0.0075, 0.0014), (-0.0035, -0.0010), (0.0035, -0.0010), (0.0075, 0.0014)):
            sv.append(q + Vector((dx, dy, 0)))
    for i in range(len(line) - 1):
        for k in range(3):
            sf.append((i * 4 + k, i * 4 + k + 1, i * 4 + k + 5, i * 4 + k + 4))
    pcs.append(((sv, sf), h.get("tape", 0x0d0d0f)))
    for z_ in np.arange(hem + 0.008, tip - 0.006, 0.0045):
        zz = np.array([q.z for q in line])[::-1]
        y_ = float(np.interp(z_, zz, np.array([q.y for q in line])[::-1]))
        pcs.append((box(Vector((0, y_ - 0.0012, float(z_))), 0.0022, 0.0009, 0.0013), zc))
    top = line[0]
    pcs.append((box(top + Vector((0, -0.0030, -0.004)), 0.0042, 0.0022, 0.0060), zc))
    if h.get("pull"):                                            # a big metal pull with a slot
        pc = h["pull"]
        # (it hangs below the collar's tips, in front of the cloth all along its length)
        hang = top.z - h.get("pullDrop", 0.016)
        top = Vector((0, min(q.y for q in line if hang - 0.055 < q.z <= hang + 0.005) - 0.001, hang))
        pcs.append((box(top + Vector((0, -0.0058, -0.012)), 0.0022, 0.0010, 0.0070), pc))
        for dx in (-0.0040, 0.0040):
            pcs.append((box(top + Vector((dx, -0.0068, -0.031)), 0.0015, 0.0011, 0.0150), pc))
        for dz, hh in ((-0.0230, 0.0070), (-0.0440, 0.0025)):
            pcs.append((box(top + Vector((0, -0.0068, dz)), 0.0030, 0.0011, hh), pc))
    else:
        pcs.append((box(top + Vector((0, -0.0048, -0.017)), 0.0024, 0.0008, 0.0085), zc))
    zipper = palette_mesh("cremallera", pcs, 0.4, 0.5)
    with_skin(zipper, cloth, 6)
    return zipper


def jacket_pockets(bvh, j, t):
    """Slanted side pockets: a raised welt each side of the belly with the dark opening along its front edge."""
    (x0, z0), (x1, z1) = j["pockets"]                            # its top end and its low end
    out = []
    n, w = 16, 0.0095
    for sx in (1, -1):
        line = []
        for i in range(n):
            k = i / (n - 1)
            x, z = x0 + (x1 - x0) * k, z0 + (z1 - z0) * k
            d = Vector((sx * (0.35 + 4.0 * (x - 0.08)), -1, 0)).normalized()
            q = bvh.ray_cast(Vector((sx * x, -0.04, z)) + d * 0.35, -d, 0.5)
            if q[0] is not None:
                line.append((q[0], d))
        for rows, col in (([(-w, 0.0002), (-w, 0.0034), (-w * 0.5, 0.0046), (w * 0.6, 0.0046), (w, 0.0030), (w, 0.0002)], j.get("pocket", t["color"])),
                          ([(-w - 0.0042, 0.0010), (-w - 0.0004, 0.0016)], 0x1a0c12)):
            vs, fs, m = [], [], len(rows)
            for i, (q, d) in enumerate(line):
                a, b = line[max(i - 1, 0)][0], line[min(i + 1, len(line) - 1)][0]
                u = (b - a).normalized().cross(d).normalized() * sx          # across, outwards
                u = -u if u.x * sx < 0 else u
                for c, h_ in rows:
                    e = q + u * c
                    on = bvh.ray_cast(e + d * 0.10, -d, 0.2)[0] or e
                    vs.append(on + d * h_)
            for i in range(len(line) - 1):
                fs += [(i * m + a, i * m + a + 1, (i + 1) * m + a + 1, (i + 1) * m + a) for a in range(m - 1)]
            if m > 2:
                fs += [tuple(range(m)), tuple((len(line) - 1) * m + a for a in range(m))[::-1]]
            out.append(((vs, fs), col))
    return out


def jacket_panels(obj, t):
    """A padded jacket out of the long-sleeved cloth: quilted over the shoulders, chest and sleeves, plain and darker
    below and at the cuffs, with a small light label on the chest."""
    import bmesh
    j = t["jacket"]
    yoke, cuff, quilt = j.get("yoke", 1.235), t.get("sleeve", 1.29), j.get("quilt", 0.044)
    arms = {g.index for g in obj.vertex_groups if g.name.startswith(("Shoulder", "Forearm", "Hand"))}
    seam = lambda c: yoke + 0.35 * abs(c.x) * (c.y < 0)          # the seam climbs from the zip towards the armpits
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    for sx in (1, -1):
        fs = [f for f in bm.faces if f.calc_center_median().x * sx > 0]
        geom = list({e for f in fs for e in f.edges} | {v for f in fs for v in f.verts}) + fs
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, yoke), plane_no=Vector((-sx * 0.35, 0, 1)).normalized())
    fs = list(bm.faces)
    geom = list(bm.edges) + list(bm.verts) + fs
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, cuff + 0.040), plane_no=(0, 0, 1))
    low = t.get("hem", 0.90) + j.get("hemBand", -1.0)
    if j.get("hemBand"):
        geom = list(bm.edges) + list(bm.verts) + list(bm.faces)
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, low), plane_no=(0, 0, 1))
    bm.normal_update()
    deform = bm.verts.layers.deform.verify()
    on_arm = lambda v: sum(w for k, w in v[deform].items() if k in arms) > 0.5
    obj.data.materials.append(bpy.data.materials.new("forro"))
    lining = obj.data.materials[1]
    lining.use_nodes = True
    b = lining.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*hexrgb(j.get("color2", 0x141518)), 1)
    b.inputs["Roughness"].default_value = j.get("rough2", 0.95)
    plain = {}
    for f in bm.faces:
        c = f.calc_center_median()
        arm = sum(on_arm(v) for v in f.verts) > len(f.verts) / 2
        dark = c.z < cuff + 0.040 if arm else c.z < max(yoke + 0.35 * abs(c.x), low)
        f.material_index = 1 if dark else 0
        for v in f.verts:
            plain[v] = plain.get(v, False) or dark
    for v in bm.verts:                                           # the padding swells between its stitched lines
        if plain.get(v, True) or v.is_boundary or not quilt:     # (quilt 0: a smooth jacket, leather)
            continue
        k = abs(math.sin(math.pi * (v.co.z + (0.0 if on_arm(v) else 0.5 * abs(v.co.x))) / quilt)) ** 0.6
        v.co += v.normal * j.get("puff", 0.0050) * (0.45 if on_arm(v) else 1) * k
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
    bvh = BVHTree.FromObject(obj, bpy.context.evaluated_depsgraph_get())
    hit = bvh.ray_cast(Vector((0.088, -0.5, 1.352)), Vector((0, 1, 0)), 0.6)
    if j.get("tag"):                                             # a small plain patch: (x, z, colour)
        hx, hz, hc = j["tag"]
        q = bvh.ray_cast(Vector((hx, -0.5, hz)), Vector((0, 1, 0)), 0.6)
        n_ = q[1] if q[1].y < 0 else -q[1]
        u_ = n_.cross(Vector((0, 0, 1))).normalized()
        w_ = u_.cross(n_).normalized()
        v_, f_ = box((0, 0, 0), 0.019, 0.009, 0.0012)
        pieces = jacket_pockets(bvh, j, t) if j.get("pockets") else []
        tag = palette_mesh("parche", pieces + [(([q[0] + n_ * 0.0016 + u_ * c.x + w_ * c.y + n_ * c.z for c in v_], f_), hc)], 0.7, 0.0)
        with_skin(tag, obj, 6)
        return [tag]
    if hit[0] is None or not j.get("label"):
        return []
    pcs = [(box(hit[0] + Vector((dx, -0.0012 + 0.35 * dx * 0.5, 0)), 0.0034, 0.0007, 0.0024), j["label"]) for dx in (-0.015, -0.0075, 0, 0.0075, 0.015)]
    label = palette_mesh("etiqueta", pcs, 0.6, 0.0)
    with_skin(label, obj, 6)
    return [label]


def build_undershirt(body, co, bvh, u, i=0):
    """What shows of a layer under the open jacket: its front and straps, with their own neckline. i: 0 next to the
    skin, 1 over it…"""
    x, y, z = np.abs(co[:, 0]), co[:, 1], co[:, 2]
    inc = (y < 0.05) & (x < u.get("halfW", 0.115)) & (z > u.get("low", 1.18)) & (z < np.minimum(1.50, u.get("neck", 1.345) + np.maximum(x - 0.012, 0) * u.get("slope", 1.9)))
    obj, _ = shell(body, inc, u.get("out", 0.0030 + u.get("step", 0.0026) * i), f"camiseta-interior{i or ''}", smooth=4, bvh=bvh, edge_smooth=30)
    hem_band(obj, 0.0012)
    img = None
    if u.get("checks"):                                          # a windowpane check: thin lines of another colour
        line, cell, wide = u["checks"]
        n = 128
        px = np.empty((n, n, 4), np.float32)
        px[:] = (*hexrgb(u["color"]), 1)
        k = max(1, int(n * wide))
        for a in (0, n // 2):
            px[a:a + k, :, :3] = px[a:a + k, :, :3] * 0.35 + np.array(hexrgb(line)) * 0.65
            px[:, a:a + k, :3] = px[:, a:a + k, :3] * 0.35 + np.array(hexrgb(line)) * 0.65
        img = bpy.data.images.new("cuadros", n, n, alpha=False)
        img.pixels.foreach_set(px.ravel())
        img.pack()
        me = obj.data
        uvl = me.uv_layers.new(name="cuadros")
        for lp in me.loops:
            c_ = me.vertices[lp.vertex_index].co
            uvl.data[lp.index].uv = (c_.x / (2 * cell), c_.z / (2 * cell))
    color_material(obj, f"camiseta-interior{i or ''}", u["color"], 0.9 if i else 0.8, img)
    obj["decimar"] = 0.6
    return obj


def build_collar(body, cloth, P):
    """A high collar worn open: it stands around the neck and its two points fall over the chest beside the zip."""
    t = P["tee"]
    c_ = t["collar"]
    land = land_on([body, cloth])
    tip, high = t["vneck"] - 0.004, c_.get("high", 0.044)
    us = [0, 0.22, 0.45, 0.62, 0.80, 1.0]                         # 0 the V's tip, 1 the nape
    inner = [(0.004, -0.11, tip), (0.036, -0.10, tip + 0.075), (0.068, -0.055, 1.460), (0.076, -0.010, 1.500), (0.052, 0.045, 1.522), (0, 0.062, 1.524)]
    outer = [(0.010, -0.11, tip - 0.006), (0.076, -0.10, tip + 0.080), (0.108, -0.060, 1.462 + 0.35 * high), (0.092, -0.016, 1.500 + high), (0.062, 0.052, 1.526 + high), (0, 0.076, 1.530 + high)]
    nu, nv = 37, 9
    if c_.get("fleece"):                                         # wide, its front edges fallen open to the shoulders
        nu, nv = 76, 24
        w_, r_ = c_.get("wide", 0.122), c_.get("rise", 0.040)
        inner[1:] = [(0.032, -0.10, tip + 0.052), (0.060, -0.055, 1.462), (0.066, -0.012, 1.490), (0.048, 0.044, 1.514), (0, 0.054, 1.518)]
        outer = [(0.010, -0.11, tip - 0.004), (w_, -0.095, tip + r_), (w_ + 0.006, -0.045, 1.452 + 0.5 * high), (0.112, 0.002, 1.500 + high), (0.072, 0.072 + c_.get("back", 0), 1.515 + high), (0, 0.098 + c_.get("back", 0), 1.515 + high)]
    at = lambda tab, u: Vector([float(np.interp(u, us, [q[a] for q in tab])) for a in range(3)])
    grid = np.zeros((2 * nu - 1, nv, 3))
    for i in range(2 * nu - 1):
        u = 1 - abs(-1 + i / (nu - 1))
        sg = -1 if i < nu - 1 else 1
        I, O = at(inner, u), at(outer, u)
        flat = 1 - smoothstep(0.36, 0.60, u)                      # lying on the chest in front, standing behind
        for j in range(nv):
            v = j / (nv - 1)
            q = I.lerp(O, v)
            on = land(q, Vector((0.12, -1, 0.12)).normalized()) + Vector((0, -1, 0)) * (0.005 + 0.010 * math.sin(math.pi * min(1, v + 0.12)))
            out_ = Vector((q.x, q.y - 0.02, 0))
            q = q + (out_.normalized() if out_.length > 1e-4 else Vector((0, 1, 0))) * 0.006 * math.sin(math.pi * v)
            q = q.lerp(on, flat)
            grid[i, j] = (q.x * sg, q.y, q.z)
    for _ in range(5):
        g2 = grid.copy()
        g2[1:-1] = (grid[:-2] + 2 * grid[1:-1] + grid[2:]) / 4
        grid = g2
    verts = [tuple(q) for q in grid.reshape(-1, 3)]
    faces = [(i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j) for i in range(2 * nu - 2) for j in range(nv - 1)]
    collar = plain_mesh("cuello", verts, faces, c_["color"], 0.9, 0.0)
    m = collar.modifiers.new("grosor", "SOLIDIFY")
    m.thickness = 0.004
    extra = []
    if c_.get("fleece"):
        # the lining: cream tufts; the other side is the jacket's cloth
        me = collar.data
        me.materials.clear()
        uv = me.uv_layers.active or me.uv_layers.new(name="UVMap")
        for lp in me.loops:
            i_, j_ = divmod(lp.vertex_index, nv)
            uv.data[lp.index].uv = (i_ * 0.050, j_ * 0.062)
        color_material(collar, "cuello", c_["color"], 0.9)
        color_material(collar, "borrego", 0, 1.0, fleece_image(c_["fleece"]))
        strip = c_.get("strip", 0.0)
        if strip:                                                # by the zip's edge the lining stops: a strip of the cloth
            color_material(collar, "vista", c_["color"], 0.9)
        bare = np.array([[strip > 0 and abs(i_ - (2 * nu - 2) * (i_ >= nu)) / (nu - 1) < 0.26 and j_ >= nv - 1 - strip for j_ in range(nv)] for i_ in range(2 * nu - 1)])
        for f_ in me.polygons:
            if all(bare[divmod(v_, nv)] for v_ in f_.vertices):
                f_.material_index = 1
        rng = np.random.default_rng(6)
        ks = [Vector(rng.normal(size=3)).normalized() * (2 * math.pi / rng.uniform(0.0085, 0.013)) for _ in range(7)]
        tuft = c_.get("tuft", 0.0006)
        me.update()
        nr = [v.normal.copy() for v in me.vertices]
        for v, n_ in zip(me.vertices, nr):
            v.co += n_ * (0.0 if bare[divmod(v.index, nv)] else tuft) * sum(math.sin(k.dot(v.co) + 1.7 * a) for a, k in enumerate(ks)) * (1 if 0 < v.index % nv < nv - 1 else 0.3)
        m.thickness = 0.0085
        m.offset = c_.get("side", -1)
        m.material_offset = 1
        m.material_offset_rim = 1
        # the zip's teeth along the fallen edges
        pcs = []
        for sg in (1, -1):
            edge = [Vector(q) for q in grid[:, nv - 1][(nu - 1 if sg > 0 else 0):(2 * nu - 1 if sg > 0 else nu)]]
            edge = edge if sg < 0 else edge[::-1]
            left, L_ = 0.0, 0.0
            for a, b in zip(edge, edge[1:]):
                d = (b - a).length
                L_ += d
                if L_ > 0.150:
                    break
                while left < d:
                    q = a.lerp(b, left / d)
                    pcs.append((box(land(q, Vector((0.1 * sg, -1, 0.1)).normalized()) + Vector((0, -0.0050, -0.004)), 0.0011, 0.0011, 0.0024), c_.get("zip", 0x8a8478)))
                    left += 0.0042
                left -= d
        teeth = palette_mesh("cremallera-cuello", pcs, 0.4, 0.5)
        with_skin(teeth, cloth, 6)
        extra.append(teeth)
        if c_.get("hoodDrop"):
            # the hood lies on the back: from the lining's edge it swells backwards and falls to the shoulder blades
            drop, i0 = c_["hoodDrop"], int(0.50 * (nu - 1))
            rows_, hv, hf = range(i0, 2 * nu - 1 - i0), [], []
            nh = 14
            for i_ in rows_:
                top_ = Vector(grid[i_, nv - 1])
                a = abs(i_ - (nu - 1)) / (nu - 1 - i0)           # 0 the nape, 1 the hood's front ends
                d = Vector((0.75 * (top_.x / 0.11), 1.0 - 0.75 * a ** 2, 0.25)).normalized()
                z_ = drop + (1.455 - drop) * a ** 2.2
                low_ = land(Vector((top_.x * (1.02 - 0.12 * (1 - a)), 0.05, z_)), d)
                fat = c_.get("hoodPuff", 0.060) * (1 - a ** 3) + 0.012
                P1, P2 = top_ + Vector((d.x, d.y, 0.10)) * fat * 0.9, low_ + Vector((d.x, d.y, -0.25)) * fat * 1.25
                for r in range(nh):
                    v = r / (nh - 1)
                    q = top_ * (1 - v) ** 3 + P1 * 3 * v * (1 - v) ** 2 + P2 * 3 * v * v * (1 - v) + (low_ + d * 0.002) * v ** 3
                    q = q + d * (0.0035 * math.sin(v * 10 + 3 * top_.x * 20) * math.sin(math.pi * v))
                    hv.append(q)
            for i_ in range(len(rows_) - 1):
                hf += [(i_ * nh + r, i_ * nh + r + 1, (i_ + 1) * nh + r + 1, (i_ + 1) * nh + r) for r in range(nh - 1)]
            hood = plain_mesh("capucha", hv, hf, c_["color"], t.get("rough", 0.88), 0.0)
            with_skin(hood, body)
            extra.append(hood)
    select_only([collar], collar)
    bpy.ops.object.modifier_apply(modifier=m.name)
    with_skin(collar, body)
    return [collar] + ([] if c_.get("noZip") else [build_zip(land, cloth, t, c_, tip)]) + extra   # (a jumper has no zip)


def build_shawl(body, W, co, bvh, P):
    """A shawl or short poncho: a draped cone from the neck over the shoulders, wider than the body, with soft folds
    at the hem, which dips to a point front and back. side=-1/1 keeps only that half and a little more (worn across)."""
    h = P["shawl"]
    n, m = 64, 36
    rx, ry = h.get("rx", 0.300), h.get("ry", 0.200)
    neck, hem, point = h.get("neck", 1.475), h.get("hem", 1.24), h.get("point", 0.10)
    verts, faces, cols = [], [], []
    for i in range(n):
        th = 2 * math.pi * i / n
        sx_, cy_ = math.sin(th), -math.cos(th)                  # th 0 is the front
        if h.get("side") and sx_ * h["side"] < -0.30:
            continue
        if h.get("open") and min(th, 2 * math.pi - th) < h["open"]:   # worn open: nothing over the middle of the chest
            continue
        cols.append(i)
        dip = point * max(abs(cy_), 0.0) ** 3
        fold = 1 + 0.035 * math.sin(th * 11)
        for j in range(m):
            t = j / (m - 1)
            k = t ** 0.32
            r_x, r_y = 0.062 + (rx * fold - 0.062) * k, 0.070 + (ry * fold - 0.070) * k
            verts.append((sx_ * r_x, -0.004 + cy_ * r_y, neck - (neck - hem + dip) * t ** 1.6 - (h.get("fringe", 0.0) * (i % 2) if j == m - 1 else 0.0)))   # (fringe: a sawtooth hem)
    nc = len(cols)
    for c in range(nc):
        if cols[(c + 1) % nc] != (cols[c] + 1) % n:               # (no cloth across a gap)
            continue
        for j in range(m - 1):
            a_, b_ = c * m + j, ((c + 1) % nc) * m + j
            faces.append((a_, b_, b_ + 1, a_ + 1))
    me = bpy.data.meshes.new("chal")
    me.from_pydata(verts, [], faces)
    me.update()
    me.shade_smooth()
    obj = bpy.data.objects.new("chal", me)
    bpy.context.scene.collection.objects.link(obj)
    color_material(obj, "chal", h["color"], h.get("rough", 0.95))
    for si, (t0, t1, col_, *zig) in enumerate(h.get("stripes", [])):   # woven bands around it (zig: every other column only)
        color_material(obj, f"chal-franja{si}", col_, h.get("rough", 0.95))
        for pi_, pol in enumerate(me.polygons):
            tj = (pi_ % (m - 1) + 0.5) / (m - 1)
            if len(zig) > 1:                                       # a chevron: the band rises and falls every eight columns (or zig[2])
                per_ = zig[2] if len(zig) > 2 else 8
                tj += zig[1] * (abs((pi_ // (m - 1)) % per_ - per_ / 2) / (per_ / 2.0) - 0.5)
            if t0 <= tj < t1 and not (zig and zig[0] and (pi_ // (m - 1)) % 2):
                pol.material_index = si + 1
    so = obj.modifiers.new("grosor", "SOLIDIFY")
    so.thickness = 0.004
    rigid(obj, "Chest")
    return obj


def build_shorts(body, W, co, bvh, P):
    """Loose sports shorts: each leg hangs as a tube from the thigh, its hem cut up in a curve at the outer side.
    With a hem under the knee they are trousers, which bend with it."""
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    t = P["shorts"]
    waist, hem = t.get("waist", 1.02), t.get("hem", 0.54)
    inc = (arm_weight(W) < 0.25) & (z < waist) & (z > hem - 0.03) & (np.abs(x) < 0.215)
    obj, used = shell(body, inc, 0.005, "pantalon", smooth=10, bvh=bvh, edge_smooth=20)
    legs = {}
    for sx in (1, -1):
        keep = inc & (x * sx > -0.004)
        sel = keep & (z < 0.75) & (z > 0.6)
        cy = float((y[sel].min() + y[sel].max()) / 2)
        cx = float((x[sel].min() + x[sel].max()) / 2)
        if hem < 0.40:                                           # the calf stands behind the thigh: the axis follows it
            zz = np.arange(max(0.10, hem), 0.76, 0.03)           # (bloomers that end at the calf have no cloth below)
            mid = [[float((q[m].min() + q[m].max()) / 2) for m in [keep & (np.abs(z - h_) < 0.02)]] [0] for q in (x, y) for h_ in zz]
            mx_, my_ = (np.convolve(np.pad(m, 2, "edge"), np.ones(5) / 5, "valid") for m in (mid[:len(zz)], mid[len(zz):]))
            cx, cy = (lambda h_, zz=zz, m=mx_: float(np.interp(h_, zz, m))), (lambda h_, zz=zz, m=my_: float(np.interp(h_, zz, m)))
        legs[sx] = (cx, cy, polar_hang(body_bvh(body, keep), cx, cy, 0.90, hem - 0.01, 0.05, reach=0.3))
    flare = t.get("flare", 0.05)
    for v in obj.data.vertices:
        p = v.co
        sx = 1 if p.x >= 0 else -1
        cx, cy, rad = legs[sx]
        if callable(cx):
            cx, cy = cx(p.z), cy(p.z)
        g = smoothstep(0.90, 0.74, p.z)
        if g > 0:
            th = math.atan2(p.x - cx, -(p.y - cy))
            r = math.hypot(p.x - cx, p.y - cy)
            inner = max(0.0, -math.sin(th) * sx)
            gat_ = 1 - t.get("gather", 0.0) * smoothstep(hem + 0.11, hem + 0.012, p.z)      # (bloomers and joggers: the cloth gathers in at the hem)
            want = rad(th, p.z) + 0.006 * gat_ + flare * (0.90 - p.z) * (1 - 0.7 * inner) * gat_
            want += 0.005 * smoothstep(0.85, 0.6, p.z) * math.sin(th * 5 + 9 * p.z + sx) * (1 - inner)
            r2 = r + (max(want, r) - r) * g
            p.x, p.y = cx + (p.x - cx) * r2 / r, cy + (p.y - cy) * r2 / r
            if p.z < 0.83:                                       # the two legs do not cross the middle
                p.x = sx * max(p.x * sx, 0.003)
        elif p.z > waist - 0.012:
            p.z = waist
    obj.data.update()
    cut_below(obj, hem)
    for v in obj.data.vertices if t.get("notch", 0.04) else ():  # the hem rises in a curve at the outer side
        sx = 1 if v.co.x >= 0 else -1
        th = math.atan2((v.co.x - legs[sx][0]) * sx, -(v.co.y - legs[sx][1]))
        notch = math.exp(-((math.degrees(th) - 90) / 18) ** 2)
        v.co.z += t.get("notch", 0.04) * notch * smoothstep(hem + 0.12, hem, v.co.z)
    obj.data.update()
    # the cloth goes with the thigh: the knee does not pull the hem
    for s_ in ("Left", "Right") if hem > 0.40 else ():
        a, b = obj.vertex_groups.get(f"Shin{s_}"), obj.vertex_groups.get(f"Thigh{s_}")
        if not a or not b:
            continue
        for v in obj.data.vertices:
            w = {g.group: g.weight for g in v.groups}
            if a.index in w:
                b.add([v.index], w.get(b.index, 0) + w[a.index], "REPLACE")
                a.remove([v.index])
    hem_band(obj)
    color_material(obj, "pantalon", t["color"], 0.85)
    obj["decimar"] = t.get("decimate", 0.45)
    return obj, inc & (z > hem + 0.07) & (z < waist - 0.03)


def tube(path, r, sides=5):
    """A thin tube along a path: vertices and faces."""
    verts, faces = [], []
    n = len(path)
    for i, p in enumerate(path):
        t = (path[min(i + 1, n - 1)] - path[max(i - 1, 0)]).normalized()
        a = t.cross(Vector((0.3, 1, 0.2))).normalized()
        b = t.cross(a)
        for j in range(sides):
            q = 2 * math.pi * j / sides
            verts.append(p + a * r * math.cos(q) + b * r * math.sin(q))
    for i in range(n - 1):
        for j in range(sides):
            k = (j + 1) % sides
            faces.append((i * sides + j, i * sides + k, (i + 1) * sides + k, (i + 1) * sides + j))
    return verts, faces


def plain_mesh(name, verts, faces, color, rough=0.35, metal=0.0, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    if smooth:
        me.shade_smooth()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    mat = color_material(obj, name, color, rough)
    mat.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = metal
    return obj


def box(c, sx, sy, sz):
    c = Vector(c)
    v = [c + Vector((a * sx, b * sy, d * sz)) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]
    return v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]


def join_parts(parts):
    verts, faces = [], []
    for v, f in parts:
        b = len(verts)
        verts += v
        faces += [tuple(i + b for i in q) for q in f]
    return verts, faces


def disc(c, n, r, h, m=14):
    """A small round button at c, facing n."""
    u = n.cross(Vector((0, 0, 1))).normalized()
    v = u.cross(n).normalized()
    rows = [(1.0, 0.0), (1.0, h * 0.7), (0.82, h), (0.66, h * 0.65), (0.0, h * 0.65)]
    vs = [c + n * h_ + (u * math.cos(a) + v * math.sin(a)) * r * q for q, h_ in rows for a in np.linspace(0, 2 * math.pi, m, endpoint=False)]
    fs = [(j * m + a, j * m + (a + 1) % m, (j + 1) * m + (a + 1) % m, (j + 1) * m + a) for j in range(len(rows) - 1) for a in range(m)]
    return vs, fs


def build_polo(body, cloth, P, c_=None):
    """A polo shirt's collar, folded over all round the neck with its two points in front, and the buttoned placket.
    c_: another folded collar with its own "tip", "fold" and "edge" lines (a shirt's), without a placket."""
    t = P["tee"]
    shirt = c_ is not None
    c_ = c_ or t["polo"]
    land = land_on([body, cloth])
    tip = c_.get("tip", t["vneck"])
    color = c_.get("color", t["color"])
    us = [0, 0.25, 0.48, 0.72, 1.0]                               # 0 in front, 1 the nape
    fold = [(0.004, -0.105, tip + 0.004), (0.040, -0.085, tip + 0.034), (0.066, -0.020, 1.516), (0.048, 0.042, 1.538), (0, 0.060, 1.542)]
    edge = [(0.040, -0.115, tip - 0.040), (0.082, -0.085, tip - 0.006), (0.108, -0.012, 1.486), (0.076, 0.060, 1.504), (0, 0.085, 1.504)]
    fold, edge = c_.get("fold", fold), c_.get("edge", edge)
    at = lambda tab, u: Vector([float(np.interp(u, us, [q[a] for q in tab])) for a in range(3)])
    nu, nv = 33, 8
    grid = np.zeros((2 * nu - 1, nv, 3))
    skin = body_bvh(body) if shirt else None
    for i in range(2 * nu - 1):
        u = 1 - abs(-1 + i / (nu - 1))
        sg = -1 if i < nu - 1 else 1
        F, E = at(fold, u), at(edge, u)
        if shirt:                                                 # (the fold stands off the neck all round)
            F = push_out([F], skin, 0.0075)[0]
        out = Vector((F.x, F.y - 0.005, 0)).normalized() if F.length else Vector((0, 1, 0))
        d = (out + Vector((0, 0, 0.35 + 0.5 * math.sin(math.pi * min(u * 1.2, 1))))).normalized()
        grid[i, 0] = tuple(F - out * 0.004 + Vector((0, 0, -0.020)))     # the stand, inside
        for j in range(1, nv):
            v = (j - 1) / (nv - 2)
            q = F.lerp(E, v)
            on = land(q, d) + d * (0.0045 + 0.004 * math.sin(math.pi * v))
            grid[i, j] = tuple(q.lerp(on, smoothstep(0.0, 0.45, v)))
        grid[i, :, 0] *= sg
    if c_.get("smooth", 4):
        for _ in range(c_.get("smooth", 4)):
            g2 = grid.copy()
            g2[1:-1] = (grid[:-2] + 2 * grid[1:-1] + grid[2:]) / 4
            m_ = nu - 1                                            # (the middle of the sweep is the nape; its two ends, the points)
            grid = g2
    verts = [tuple(q) for q in grid.reshape(-1, 3)]
    faces = [(i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j) for i in range(2 * nu - 2) for j in range(nv - 1)]
    if c_.get("clear"):
        verts = [tuple(q) for q in push_out(verts, skin, c_["clear"])]
    collar = plain_mesh("cuello-camisa" if shirt else "cuello", verts, faces, color, t.get("rough", 0.85), 0.0)
    m = collar.modifiers.new("grosor", "SOLIDIFY")
    m.thickness = 0.0026
    select_only([collar], collar)
    bpy.ops.object.modifier_apply(modifier=m.name)
    with_skin(collar, body)
    if shirt:
        return [collar]
    # the placket and its buttons
    low = tip - c_.get("placket", 0.115)
    zs = np.linspace(tip + 0.002, low, 14)
    front_ = Vector((0, -1, 0))
    line = [land(Vector((0, -0.1, float(z_))), front_) for z_ in zs]
    sv, sf = [], []
    for q in line:
        for dx, dy in ((-0.0145, 0.0012), (-0.0135, -0.0024), (0.0135, -0.0024), (0.0145, 0.0012)):
            sv.append(Vector((dx, land(Vector((dx, -0.1, q.z)), front_).y + dy, q.z)))
    for i in range(len(line) - 1):
        for k in range(3):
            sf.append((i * 4 + k, i * 4 + k + 1, i * 4 + k + 5, i * 4 + k + 4))
    pcs = [((sv, sf), color)]
    for z_ in c_.get("buttons", ()):
        q, q1, q0 = (land(Vector((0, -0.1, z_ + e)), front_) for e in (0, 0.012, -0.012))
        n_ = (q1 - q0).cross(Vector((1, 0, 0))).normalized()
        n_ = -n_ if n_.y > 0 else n_
        pcs.append((disc(q + n_ * 0.0040, n_, 0.0056, 0.0030), c_.get("button", 0xd8d4cc)))
    placket = palette_mesh("tapeta", pcs, 0.7, 0.0)
    with_skin(placket, cloth, 6)
    return [collar, placket]


def build_suit(body, cloth, P):
    """What makes a suit out of the long-sleeved cloth with a deep V: its notched lapels and collar, the front edge,
    buttons and pockets; and what shows inside: the shirt's collar and the tie."""
    t = P["tee"]
    c_ = t["suit"]
    tip = t["vneck"]
    inside = [bpy.data.objects[n] for n in cloth.get("encima", []) if n.startswith("camiseta-interior")]
    on_cloth, on_shirt = land_on([body, cloth] + inside), land_on([body] + inside)
    front = Vector((0, -1, 0))
    us = [0, 0.28, 0.50, 0.60, 0.72, 0.87, 1.0]                   # 0 the V's tip, 1 the nape
    inner = [(0.002, -0.12, tip), (0.034, -0.11, tip + 0.115), (0.060, -0.10, tip + 0.205), (0.072, -0.07, 1.452), (0.076, -0.012, 1.506), (0.052, 0.042, 1.532), (0, 0.058, 1.538)]
    w_ = c_.get("lapel", 0.066)
    outer = [(0.010, -0.12, tip + 0.004), (0.034 + 0.72 * w_, -0.10, tip + 0.135), (0.062 + w_, -0.09, tip + 0.222), (0.072 + 0.62 * w_, -0.05, 1.462), (0.116, -0.004, 1.488), (0.080, 0.062, 1.498), (0, 0.088, 1.494)]
    dirs = [(0, -1, 0.03), (0.15, -1, 0.10), (0.25, -1, 0.25), (0.35, -0.7, 0.7), (0.40, 0.1, 0.9), (0.25, 0.8, 0.5), (0, 1, 0.3)]
    nu, nv = 101, 9

    def at(tab, u):
        return Vector([float(np.interp(u, us, [q[a] for q in tab])) for a in range(3)])
    grid = np.zeros((2 * nu - 1, nv, 3))
    for i in range(2 * nu - 1):
        sg = -1 if i < nu - 1 else 1
        u = 1 - abs(-1 + i / (nu - 1))
        I, O, d = at(inner, u), at(outer, u), at(dirs, u).normalized()
        cut = 1 - 0.42 * max(0.0, 1 - abs(u - 0.555) / 0.022)     # the notch between the lapel and the collar
        for j in range(nv):
            v = j / (nv - 1)
            q = on_cloth(I.lerp(O, v * cut), d) + d * (0.0034 + 0.0050 * math.sin(math.pi * min(1, v * 0.8 + 0.2)) * smoothstep(0, 0.10, u))
            grid[i, j] = (q.x * sg, q.y, q.z)
    flat = grid.copy()
    for _ in range(6):                                            # smooth, but the outline keeps its notch
        flat[1:-1] = (flat[:-2] + 2 * flat[1:-1] + flat[2:]) / 4
    grid[:, :, 1] = flat[:, :, 1]
    verts = [tuple(q) for q in grid.reshape(-1, 3)]
    faces = [(i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j) for i in range(2 * nu - 2) for j in range(nv - 1)]
    lapels = plain_mesh("solapas", verts, faces, c_.get("lapelColor", t["color"]), t.get("rough", 0.8), 0.0)
    m = lapels.modifiers.new("grosor", "SOLIDIFY")
    m.thickness = 0.0026
    select_only([lapels], lapels)
    bpy.ops.object.modifier_apply(modifier=m.name)
    with_skin(lapels, body)

    def strip(a, b, half, high, col, n=18):
        """A raised bar over the cloth between two points (x, z) of the front."""
        vs, fs = [], []
        a, b = Vector((a[0], 0, a[1])), Vector((b[0], 0, b[1]))
        side = (b - a).normalized().cross(Vector((0, 1, 0)))
        for i in range(n):
            c = a.lerp(b, i / (n - 1))
            out = Vector((3.5 * c.x if abs(c.x) > 0.05 else 0, -1, 0)).normalized()
            for k, h in ((-1, 0.0), (-0.92, high), (0.92, high), (1, 0.0)):
                e = c + side * half * k + Vector((0, -0.10, 0))
                vs.append(on_cloth(e, out) + out * h)
        for i in range(n - 1):
            fs += [(i * 4 + k, i * 4 + k + 1, i * 4 + k + 5, i * 4 + k + 4) for k in range(3)]
        fs += [(0, 1, 2, 3), tuple((n - 1) * 4 + k for k in (3, 2, 1, 0))]
        return ((vs, fs), col)
    dark, hem = c_.get("seam", 0x0c0f18), t.get("hem", 0.88)
    pcs = [strip((0.010, tip - 0.002), (0.013, hem + 0.004), 0.0012, 0.0012, dark, 40)]
    for sx in (1, -1):                                            # the flaps of the side pockets
        pcs += [strip((sx * 0.072, 1.030), (sx * 0.140, 1.022), 0.0190, 0.0026, t["color"]), strip((sx * 0.071, 1.0495), (sx * 0.141, 1.0415), 0.0011, 0.0034, dark)]
    pcs += [strip((0.078, 1.318), (0.128, 1.328), 0.0090, 0.0024, t["color"]), strip((0.078, 1.3275), (0.128, 1.3375), 0.0009, 0.0030, dark)]
    for z_ in c_.get("buttons", (tip - 0.012, tip - 0.112)):
        q, q1, q0 = (on_cloth(Vector((0, -0.1, z_ + e)), front) for e in (0, 0.010, -0.010))
        n_ = (q1 - q0).cross(Vector((1, 0, 0))).normalized()
        n_ = -n_ if n_.y > 0 else n_
        pcs.append((disc(q + n_ * 0.0030, n_, 0.0088, 0.0032), c_.get("button", 0x10131c)))
    details = palette_mesh("detalles-traje", pcs, 0.75, 0.0)
    with_skin(details, cloth, 6)

    if c_.get("openCollar"):
        # a blouse without a tie: a narrow collar lying open along its V
        z0 = c_["openCollar"]
        blouse = build_polo(body, inside[0] if inside else cloth, P, dict(
            tip=z0, color=c_.get("shirt", 0xf2f3f5), smooth=6, clear=0.0055,
            fold=[(0.006, -0.110, z0), (0.034, -0.100, z0 + 0.070), (0.056, -0.060, 1.486), (0.050, 0.030, 1.532), (0, 0.052, 1.540)],
            edge=[(0.018, -0.118, z0 - 0.020), (0.052, -0.100, z0 + 0.056), (0.071, -0.052, 1.474), (0.062, 0.040, 1.512), (0, 0.062, 1.518)]))
        return [lapels, details] + blouse

    # the tie: a knot between the collar's points and a blade down to the V's tip
    top, kn, low = c_.get("tieTop", 1.478), 0.036, tip - 0.015
    rows = [(top + 0.004, 0.0185, 0.005), (top - 0.004, 0.0225, 0.012), (top - 0.018, 0.0195, 0.013), (top - kn, 0.0120, 0.009), (top - kn - 0.002, 0.0105, 0.004),
            (top - kn - 0.016, 0.0150, 0.0055), (top - 0.10, 0.0205, 0.005), (top - 0.18, 0.0270, 0.0045), (low, 0.0340, 0.0040)]
    zs = [r[0] for r in rows][::-1]
    tv, tf, nz, nx = [], [], 60, 11
    for i in range(nz):
        k = i / (nz - 1)
        z_ = top + 0.004 - (0.060 * k / 0.35 if k < 0.35 else 0.060 + (top + 0.004 - 0.060 - low) * (k - 0.35) / 0.65)
        half, h = (float(np.interp(z_, zs, [r[a] for r in rows][::-1])) for a in (1, 2))
        ys = [on_shirt(Vector((half * e, -0.1, z_)), front).y for e in (-0.6, 0, 0.6)]
        for j in range(nx):
            a = -1 + 2 * j / (nx - 1)
            tv.append((half * a, min(ys) - 0.0012 - h * (1 - abs(a) ** 3.0) , z_))
    for i in range(nz - 1):
        tf += [(i * nx + j, i * nx + j + 1, (i + 1) * nx + j + 1, (i + 1) * nx + j) for j in range(nx - 1)]
    tie = plain_mesh("corbata", tv, tf, c_.get("tie", 0x4f94cf), 0.42, 0.0)
    with_skin(tie, body)
    shirt = build_polo(body, inside[0] if inside else cloth, P, dict(
        tip=top, color=c_.get("shirt", 0xf2f3f5), smooth=9,
        fold=[(0.010, -0.100, top + 0.006), (0.036, -0.088, top + 0.022), (0.060, -0.022, 1.520), (0.046, 0.038, 1.546), (0, 0.054, 1.550)],
        edge=[(0.034, -0.112, top - 0.046), (0.060, -0.090, top - 0.012), (0.078, -0.014, 1.496), (0.054, 0.048, 1.520), (0, 0.066, 1.522)]))
    return [lapels, details, tie] + shirt


def fleece_image(color, n=192, seed=8):
    """Curly tufts of wool: light on their tops, darker between them. It tiles."""
    rng = np.random.default_rng(seed)
    y, x = np.mgrid[0:n, 0:n] / n
    best = np.full((n, n), 9.0)
    for px, py in rng.random((420, 2)):
        dx, dy = (np.abs(x - px) + 0.5) % 1 - 0.5, (np.abs(y - py) + 0.5) % 1 - 0.5
        best = np.minimum(best, np.hypot(dx, dy))
    k = np.clip(1.08 - 5.5 * best, 0.78, 1.06) + 0.05 * rng.random((n, n))
    img = np.ones((n, n, 4), np.float32)
    img[..., :3] = np.clip(rgbv(color) * k[..., None], 0, 1)
    im = bpy.data.images.new("borrego", n, n, alpha=False)
    im.pixels.foreach_set(img.ravel())
    im.pack()
    return im


def camo_image(colors, n=128, seed=3):
    """Soft blotches of a few colours, one over another."""
    rng = np.random.default_rng(seed)
    img = np.empty((n, n, 4), np.float32)
    img[:] = (*rgbv(colors[0]), 1)
    y, x = np.mgrid[0:n, 0:n] / n * 2 * np.pi
    for c in colors[1:]:
        f = sum(np.sin(x * rng.integers(-5, 6) + y * rng.integers(-4, 5) + rng.random() * 6.3) / (1 + 0.3 * k) for k in range(9))
        f = f + 0.5 * np.sin(x * 9 + 3 * np.sin(y * 4)) * np.sin(y * 8)
        img[f > np.quantile(f, 0.76), :3] = rgbv(c)
    im = bpy.data.images.new("camuflaje", n, n, alpha=False)
    im.pixels.foreach_set(img.ravel())
    im.pack()
    return im


def build_bag(body, cloth, P):
    """A bag worn across the chest: the strap over one shoulder, the bag behind the opposite hip."""
    g = P["bag"]
    sg = g.get("side", 1)                                        # which hip it hangs by: 1 the left
    dg = bpy.context.evaluated_depsgraph_get()
    bvhs = [BVHTree.FromObject(o, dg) for o in [body] + cloth]

    def land(o, d, far=0.05):
        best = None
        for b in bvhs:
            q = b.ray_cast(o + d * far, -d, 0.2)
            if q[0] is not None and (best is None or q[3] < best[3]):
                best = q
        return best[0] if best else o
    way = [((0.160, 0.060, 0.985), (0.9, 0.7, 0), 0.02), ((0.160, 0.0, 0.995), (1, 0, 0), 0.02), ((0.140, -0.070, 1.030), (0.6, -1, 0), 0.04), ((0.055, -0.10, 1.170), (0, -1, 0), 0.08),
           ((-0.040, -0.10, 1.330), (0, -1, 0.1), 0.08), ((-0.086, -0.060, 1.440), (-0.1, -0.8, 0.6), 0.08), ((-0.098, -0.005, 1.480), (-0.1, 0, 1), 0.08), ((-0.086, 0.060, 1.440), (-0.1, 0.8, 0.5), 0.08),
           ((-0.030, 0.10, 1.310), (0, 1, 0), 0.08), ((0.045, 0.10, 1.150), (0, 1, 0), 0.08), ((0.100, 0.10, 1.010), (0.3, 1, 0), 0.06)]
    ks = np.linspace(0, len(way) - 1, 70)
    mix = lambda f: np.stack([np.interp(ks, range(len(way)), [f(w)[a] for w in way]) for a in range(3)], 1)
    O_, D_ = mix(lambda w: w[0]), mix(lambda w: w[1])
    fa = np.interp(ks, range(len(way)), [w[2] for w in way])
    pts, ds = [], []
    for o, d, f in zip(O_, D_, fa):
        d = Vector(d.tolist()).normalized()
        pts.append(land(Vector(o.tolist()), d, float(f)) + d * 0.0055)
        ds.append(d)
    for _ in range(8):
        pts = [pts[0]] + [(pts[i - 1] + pts[i] * 2 + pts[i + 1]) / 4 for i in range(1, len(pts) - 1)] + [pts[-1]]
    w_ = g.get("w", 0.014)
    sv, sf = [], []
    for i, (q, d) in enumerate(zip(pts, ds)):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        a = t.cross(d).normalized()
        for c in (-1, 1):
            e = q + a * w_ * c
            on = land(e, d, 0.03 if i < 12 else 0.06) + d * 0.0042
            e = on if (on - e).dot(d) > 0 or (on - e).length < 0.012 else e
            sv.append(Vector((e.x * sg, e.y, e.z)))
    for i in range(len(pts) - 1):
        sf.append((i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2))
    strap = plain_mesh("correa", sv, sf, g.get("strap", 0x121212), 0.8, 0.0)
    m = strap.modifiers.new("grosor", "SOLIDIFY")
    m.thickness = 0.0022
    select_only([strap], strap)
    bpy.ops.object.modifier_apply(modifier=m.name)
    with_skin(strap, cloth[0], 6)
    # the bag: a soft box, flat against the back of the hip
    W_, H_, D = g.get("size", (0.23, 0.20, 0.055))
    n = Vector((0.42, 0.91, 0)).normalized()
    u = Vector((n.y, -n.x, 0))
    c = land(Vector((0.085, 0.10, 0.91)), n, 0.08) + n * (D / 2 + 0.004)
    nx, nz = 13, 11
    vs, uv, fs = [], [], []
    for side in (1, -1):
        for i in range(nx):
            for j in range(nz):
                a, b = 2 * i / (nx - 1) - 1, 2 * j / (nz - 1) - 1
                k = max(abs(a), abs(b))
                r_ = 1.0 / (abs(a) ** 8 + abs(b) ** 8) ** 0.125 * k if k > 0 else 1.0     # rounded corners
                fat = (1 - k ** 5) ** 0.5
                q = c + u * a * r_ * W_ / 2 + Vector((0, 0, 1)) * (b * r_ * H_ / 2 - 0.010 * (1 - a * a) * (b > 0) * b) + n * side * D / 2 * (0.10 + 0.90 * fat)
                vs.append(Vector((q.x * sg, q.y, q.z)))
                uv.append((0.5 + a * 0.5, 0.5 + b * 0.43))
    for s_ in range(2):
        for i in range(nx - 1):
            for j in range(nz - 1):
                q = s_ * nx * nz + i * nz + j
                f = (q, q + 1, q + nz + 1, q + nz)
                fs.append(f if s_ == 0 else f[::-1])
    rim = [i * nz for i in range(nx)] + [(nx - 1) * nz + j for j in range(1, nz)] + [i * nz + nz - 1 for i in range(nx - 2, -1, -1)] + [j for j in range(nz - 2, 0, -1)]
    for a, b in zip(rim, rim[1:] + rim[:1]):
        fs.append((a, b, b + nx * nz, a + nx * nz))
    bag = plain_mesh("bolso", vs, fs, 0x1a1614, 0.85, 0.0)
    if g.get("camo"):
        bag.data.materials.clear()
        while bag.data.color_attributes:
            bag.data.color_attributes.remove(bag.data.color_attributes[0])
        l_ = bag.data.uv_layers.new(name="atlas")
        for lp in bag.data.loops:
            l_.data[lp.index].uv = uv[lp.vertex_index]
        color_material(bag, "bolso", 0, 0.85, camo_image(g["camo"]))
    rigid(bag, "Hips")
    # its zip
    pcs = []
    for i in range(26):
        a = -0.80 + 1.60 * i / 25
        q = c + u * a * W_ / 2 + Vector((0, 0, H_ * 0.27)) + n * (D / 2 * (0.10 + 0.90 * (1 - max(abs(a), 0.54) ** 5) ** 0.5) + 0.0012)
        pcs.append((box(Vector((q.x * sg, q.y, q.z)), 0.0032, 0.0016, 0.0012), g.get("zip", 0x6a6660)))
    zip_ = palette_mesh("cremallera-bolso", pcs, 0.4, 0.4)
    rigid(zip_, "Hips")
    return [strap, bag, zip_]


def build_necklace(body, cloth, P):
    """A chain around the neck, over the T-shirt, with a cross at its lowest point."""
    n = P["necklace"]
    low = n.get("low", 1.33)
    dg = bpy.context.evaluated_depsgraph_get()
    bvhs = [BVHTree.FromObject(o, dg) for o in [body] + ([] if n.get("under") else cloth)]
    pts = []
    for k in range(61):
        a = -math.pi + 2 * math.pi * k / 60                     # 0 in front, pi at the nape
        c = abs(a) / math.pi
        # a V in front that closes on the neck, over the shoulders' slope, and round behind the neck
        q = min(c / 0.62, 1)
        hw_ = n.get("half", 0.072)
        half = hw_ * math.sin(math.pi * q / 2) if c < 0.62 else hw_ * math.cos((c - 0.62) / 0.38 * math.pi / 2)
        sg = math.copysign(1, a) if a else 0.0
        zz = low + (1.515 - low) * q ** n.get("pow", 1.15) + 0.015 * max(0.0, (c - 0.62) / 0.38)
        yy = float(np.interp(c, [0, 0.3, 0.62, 1], [-0.08, -0.07, -0.015, 0.02]))
        d = Vector((sg * float(np.interp(c, [0, 0.3, 0.62, 0.9, 1], [0, 0.1, 0.8, 0.3, 0])),
                    float(np.interp(c, [0, 0.3, 0.62, 1], [-1, -1, -0.1, 1])), float(np.interp(c, [0, 0.3, 0.62, 1], [0, 0.1, 0.8, 0.4])))).normalized()
        o = Vector((sg * half, yy, zz)) + d * 0.2
        best = None
        for b in bvhs:
            h = b.ray_cast(o, -d, 0.35)
            if h[0] is not None and (best is None or h[3] < best[3]):
                best = h
        if best is not None:
            pts.append(best[0] + d * 0.0038)
    for _ in range(6):
        pts = [pts[0]] + [(pts[i - 1] + pts[i] * 2 + pts[i + 1]) / 4 for i in range(1, len(pts) - 1)] + [pts[-1]]
    if n.get("beads"):
        # a chain of round links, dark and silver in turn
        pcs, left = [], 0.0
        r_ = n.get("r", 0.0022)
        for a, b in zip(pts, pts[1:]):
            L_ = (b - a).length
            while left < L_:
                pcs.append((bead(a.lerp(b, left / L_), r_, 6, 4), n["beads"][len(pcs) % len(n["beads"])]))
                left += r_ * 1.75
            left -= L_
        obj = palette_mesh("cadena", pcs, 0.3, 0.6)
        with_skin(obj, body)
        return obj
    v1 = tube(pts, n.get("r", 0.0013), 5)
    tip = min(pts, key=lambda p: p.z)
    ys = [h[0].y for b in bvhs for dz_ in (0.004, 0.012, 0.02, 0.03, 0.038) for xx in (-0.01, 0, 0.01)
          for h in [b.ray_cast(Vector((xx, -0.6, tip.z - dz_)), Vector((0, 1, 0)), 0.8)] if h[0] is not None]
    c = Vector((0, min(ys) - 0.002, tip.z - n.get("drop", 0.020)))
    kind = n.get("pendant", "cruz")
    if kind == "luna":                                           # a crescent moon, open upwards
        cross = [bead(c + Vector((0.0085 * math.cos(a_), 0, -0.004 + 0.0085 * math.sin(a_))), 0.0011 + 0.0019 * math.sin(math.pi * k_ / 16), 8, 5)
                 for k_ in range(17) for a_ in [math.radians(160 + 220 * k_ / 16)]]
    elif kind == "arbol":                                          # a small tree: a trunk with two roots and a round crown
        cross = [box(c + Vector((0, 0, 0.001)), 0.0017, 0.0010, 0.0055), box(c + Vector((0, 0, -0.0042)), 0.0042, 0.0008, 0.0007),
                 bead(c + Vector((0, 0, 0.0128)), 0.0052, 10, 6), bead(c + Vector((-0.0048, 0, 0.0092)), 0.0042, 10, 6),
                 bead(c + Vector((0.0048, 0, 0.0092)), 0.0042, 10, 6), bead(c + Vector((0, 0, 0.0080)), 0.0040, 10, 6),
                 box(c + Vector((0, 0, 0.0195)), 0.0012, 0.0012, 0.003)]
    elif kind:
        cross = [box(c, 0.0019, 0.0011, 0.017), box(c + Vector((0, 0, 0.005)), 0.0105, 0.0011, 0.0019),
                 box(c + Vector((0, 0, 0.0185)), 0.0012, 0.0012, 0.003)]
    else:                                                        # a plain chain
        cross = []
    obj = plain_mesh("cadena", *join_parts([v1] + cross), n.get("color", 0xc4c6cc), 0.3, 0.55)
    # it goes with the skin under it, like the cloth; the cross, whole, with the chain's lowest point
    W = vgroup_weights(body)
    kd = KDTree(len(body.data.vertices))
    for v in body.data.vertices:
        kd.insert(v.co, v.index)
    kd.balance()
    gs = {j: obj.vertex_groups.new(name=j) for j in JOINTS}
    for v in obj.data.vertices:
        at_ = tip if v.index >= len(v1[0]) else v.co
        near = [i for _, i, _ in kd.find_n(at_, 14)]
        w = {j: float(W[j][near].sum()) for j in JOINTS}
        tot = sum(w.values()) or 1
        for j, q in w.items():
            if q / tot > 0.01:
                gs[j].add([v.index], q / tot, "REPLACE")
    return obj


def sky_earring(co, W, sx, kind):
    """Three hoops one under another: a disc, a wide beaded hoop with a charm inside, a long oval. The left one is of
    the Sun, the right one of the Moon."""
    sel = (co[:, 0] * sx > 0.079) & (co[:, 1] > -0.04) & (co[:, 1] < 0.03) & (co[:, 2] > 1.585) & (W["Head"] > 0.8)
    i = np.argmin(np.where(sel, co[:, 2], 9))
    p = Vector(co[i]) + Vector((sx * 0.004, -0.002, 0.003))
    n_ = Vector((sx * 0.74, -0.67, 0)).normalized()
    z = Vector((0, 0, 1))
    u = z.cross(n_).normalized()
    sol = kind == "sol"
    metal, face_ = (0xd8a840, 0xb87820) if sol else (0xc9ccd4, 0xe9e8e0)
    pieces = []

    def hoop(c, a, b, beads=True, t=0.0007):
        path = [c + u * (a * math.cos(q)) + z * (b * math.sin(q)) for q in np.linspace(0, 2 * math.pi, 29)]
        pieces.append((tube(path, t, 5), metal))
        if beads:
            for q in path[:-1]:
                pieces.append((bead(q, 0.0011, 5, 3), metal))

    def flat(pts, c, color, h=0.0007):
        m_ = len(pts)
        v = [c + n_ * h] + [c + u * x_ + z * y_ for x_, y_ in pts] + [c - n_ * h]
        pieces.append(((v, [(0, 1 + q, 1 + (q + 1) % m_) for q in range(m_)] + [(m_ + 1, 1 + (q + 1) % m_, 1 + q) for q in range(m_)]), color))

    def sun(c, r):
        flat([(r * (1.0 if q % 2 else 0.68) * math.cos(a), r * (1.0 if q % 2 else 0.68) * math.sin(a)) for q, a in enumerate(np.linspace(0, 2 * math.pi, 24, endpoint=False))], c, metal)
        pieces.append((gem(c + n_ * 0.0006, n_, u, r * 0.5, r * 0.5, 0.0012), face_))

    def moon(c, r):
        # a crescent: the outer edge one way, the inner one back; both faces, quad by quad
        m_ = 12
        v, f = [], []
        for k in range(m_ + 1):
            a = math.radians(50 + 260 * k / m_)
            ox, oy = r * math.cos(a), r * math.sin(a)
            t = math.sin(math.pi * k / m_)
            ix, iy = ox + r * 0.62 * t * 0.9, oy * (1 - 0.18 * t)
            for h in (0.0007, -0.0007):
                v += [c + u * ox + z * oy + n_ * h, c + u * ix + z * iy + n_ * h]
        for k in range(m_):
            b = k * 4
            f += [(b, b + 4, b + 5, b + 1), (b + 2, b + 3, b + 7, b + 6), (b, b + 2, b + 6, b + 4), (b + 1, b + 5, b + 7, b + 3)]
        pieces.append(((v, f), face_))
    charm = sun if sol else moon
    pieces.append((tube([p + z * (0.003 * math.cos(q) - 0.003) + u * (0.0015 * math.sin(q)) for q in np.linspace(0, 2 * math.pi, 11)], 0.0005, 4), metal))
    c = p - z * (0.006 + 0.0060)
    hoop(c, 0.0060, 0.0060, False)
    charm(c, 0.0054)
    c = c - z * (0.0060 + 0.0015 + 0.0098)
    hoop(c, 0.0090, 0.0098)
    charm(c + z * 0.0005, 0.0040)
    c = c - z * (0.0098 + 0.0015 + 0.0080)
    hoop(c, 0.0048, 0.0080)
    pieces.append((gem(c, n_, z, 0.0070, 0.0040, 0.0014), face_))
    o = palette_mesh(f"pendiente{sx}", pieces, 0.3, 0.45)
    rigid(o, "Head")
    return o


def build_charms(co, W, P):
    """Two long earrings, each its own: a list of pieces from the lobe down."""
    parts = []
    for sx, pieces in P["charms"].items():
        if isinstance(pieces, str):
            parts.append(sky_earring(co, W, sx, pieces))
            continue
        sel = (co[:, 0] * sx > 0.079) & (co[:, 1] > -0.04) & (co[:, 1] < 0.03) & (co[:, 2] > 1.585) & (W["Head"] > 0.8)
        i = np.argmin(np.where(sel, co[:, 2], 9))
        p = Vector(co[i]) + Vector((sx * (0.004 + P.get("charmOut", 0.0)), -0.002 - P.get("charmOut", 0.0) * 0.5, 0.003))   # (further out: before the hair)
        for kind, size, color in pieces:
            if kind == "aro-grueso":                             # a thick, flat hoop, seen from the front and the side
                path = [p + Vector((sx * 0.35 * size * math.sin(a), 0.80 * size * math.sin(a), -size + size * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 25)]
                v, f = tube(path, size * 0.23, 8)
            elif kind in ("aro", "aro-frente"):
                wx, wy = (0.0, 0.75) if kind == "aro" else (0.85, 0.35 * sx)
                path = [p + Vector((math.sin(a) * size * wx, math.sin(a) * size * wy, -size + math.cos(a) * size)) for a in np.linspace(0, 2 * math.pi, 15)]
                v, f = tube(path, 0.0007, 5)
            elif kind == "cubo":
                v, f = box(p + Vector((0, 0, -size)), size * 0.45, size, size)
            elif kind == "disco":                                # a flat coin facing the front, with a raised rim
                c = p + Vector((0, -0.001, -size))
                v, f = disc(c, Vector((0.25 * sx, -1, 0)).normalized(), size, 0.0012, 20) if False else ([], [])
                n_ = Vector((0.25 * sx, -1, 0)).normalized(); u_ = n_.cross(Vector((0, 0, 1))).normalized(); m_ = 24
                ring_ = lambda rr, h: [c + (u_ * math.cos(a) + Vector((0, 0, 1)) * math.sin(a)) * rr + n_ * h for a in np.linspace(0, 2 * math.pi, m_, endpoint=False)]
                v = [c + n_ * 0.0010] + ring_(size * 0.72, 0.0010) + ring_(size * 0.80, 0.0018) + ring_(size, 0.0014) + ring_(size, -0.0006) + [c - n_ * 0.0006]
                f = [(0, 1 + q, 1 + (q + 1) % m_) for q in range(m_)]
                for lay in range(3):
                    f += [(1 + lay * m_ + q, 1 + (lay + 1) * m_ + q, 1 + (lay + 1) * m_ + (q + 1) % m_, 1 + lay * m_ + (q + 1) % m_) for q in range(m_)]
                f += [(len(v) - 1, 1 + 3 * m_ + (q + 1) % m_, 1 + 3 * m_ + q) for q in range(m_)]
                if P.get("discoSol"):                            # a sun in relief on the coin: a boss and eight rays
                    up_ = Vector((0, 0, 1))
                    for q in range(8):
                        a = q * math.pi / 4
                        d_, t_ = u_ * math.cos(a) + up_ * math.sin(a), up_ * math.cos(a) - u_ * math.sin(a)
                        b_ = len(v)
                        v += [c + d_ * size * 0.30 + t_ * size * 0.075 + n_ * 0.0010, c + d_ * size * 0.30 - t_ * size * 0.075 + n_ * 0.0010,
                              c + d_ * size * 0.66 + n_ * 0.0010, c + d_ * size * 0.42 + n_ * 0.0032]
                        f += [(b_, b_ + 1, b_ + 3), (b_ + 1, b_ + 2, b_ + 3), (b_ + 2, b_, b_ + 3), (b_ + 3, b_ + 1, b_), (b_ + 3, b_ + 2, b_ + 1), (b_ + 3, b_, b_ + 2)]
                    b_ = len(v)
                    v += [c + (u_ * math.cos(q * math.pi / 4) + up_ * math.sin(q * math.pi / 4)) * size * 0.21 + n_ * 0.0010 for q in range(8)] + [c + n_ * 0.0036]
                    f += [(b_ + q, b_ + (q + 1) % 8, b_ + 8) for q in range(8)] + [(b_ + 8, b_ + (q + 1) % 8, b_ + q) for q in range(8)]
            elif kind == "sol":                                  # a small sun or daisy, facing out and front
                n_ = Vector((sx * 0.5, -0.85, 0)).normalized()
                u_ = n_.cross(Vector((0, 0, 1))).normalized()
                c = p + Vector((0, 0, -size))
                m_ = 24
                v = [c + n_ * 0.0012] + [c + (u_ * math.cos(a) + Vector((0, 0, 1)) * math.sin(a)) * size * (1.0 if q % 2 else 0.66)
                                         for q, a in enumerate(np.linspace(0, 2 * math.pi, m_, endpoint=False))]
                f = [(0, 1 + q, 1 + (q + 1) % m_) for q in range(m_)]
            elif kind == "pluma-frente":                         # a small feather seen from the front, its edge notched
                u_ = Vector((0.9, 0.4 * sx, 0))
                wid = lambda t: size * 0.20 * math.sin(math.pi * min(0.08 + t, 1)) ** 0.7 * (0.8 if int(t * 12) % 3 == 2 else 1)
                v = [p + u_ * (q * wid(t)) + Vector((0, -0.0006 * (1 - abs(q)), -size * t)) for t in np.linspace(0, 1, 13) for q in (-1, 0, 1)]
                f = [(i * 3 + q, i * 3 + q + 1, i * 3 + q + 4, i * 3 + q + 3) for i in range(12) for q in range(2)]
            else:                                                # "pluma": a thin dark feather
                path = [p + Vector((0, 0.10 * size * math.sin(2.4 * t), -size * t)) for t in np.linspace(0, 1, 8)]
                v, f = tube(path, 0.0011, 4)
            o = plain_mesh(f"pendiente-{kind}{sx}{len(parts)}", v, f, color, 0.35, 0.4 if kind != "pluma" else 0.0, smooth=kind != "cubo")
            rigid(o, "Head")
            parts.append(o)
            p = p + Vector((0, 0, -size * (1 if kind == "pluma" else 2)))
    return parts


def frill(obj, width):
    """A ruffle along the garment's open edges (neck, armholes, straps): a wavy band turned out from the edge."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bm.normal_update()
    edges = [e for e in bm.edges if e.is_boundary and min(v.co.z for v in e.verts) > 1.2]
    if not edges:
        bm.free()
        return
    ret = bmesh.ops.extrude_edge_only(bm, edges=edges)
    new_verts = [g for g in ret["geom"] if isinstance(g, bmesh.types.BMVert)]
    for v in new_verts:
        link = [e.other_vert(v) for e in v.link_edges if not e.other_vert(v) in new_verts]
        src = link[0] if link else v
        n = src.normal
        # out from the edge along the surface, then a wave in and out of it
        inner = [f for f in src.link_faces]
        cen = sum((f.calc_center_median() for f in inner), Vector()) / max(len(inner), 1)
        outward = (src.co - cen)
        outward = (outward - n * outward.dot(n)).normalized()
        ph = (src.co.x + src.co.y + src.co.z) * 140
        v.co = src.co + outward * width * (0.85 + 0.15 * math.sin(ph)) + n * (0.002 + 0.0025 * math.sin(ph))
    # the groups of the new vertices follow their edge vertex
    deform = bm.verts.layers.deform.verify()
    for v in new_verts:
        link = [e.other_vert(v) for e in v.link_edges if not e.other_vert(v) in new_verts]
        if link:
            v[deform].clear()
            for k, w in link[0][deform].items():
                v[deform][k] = w
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def floral_texture(P, W_=1024, H_=512):
    sk = P["skirt"]
    base = rgbv(sk["color"])
    img = np.empty((H_, W_, 3), np.float32)
    img[:] = base
    rng = np.random.default_rng(4)
    yy, xx = np.mgrid[0:H_, 0:W_]
    cols = [rgbv(c) for c in sk.get("flowers", [0xd889b8, 0xe8d8e8, 0x9aa8d8])]
    for _ in range(sk.get("nFlowers", 260)):
        cx, cy = rng.random() * W_, rng.random() * H_
        r = 7 + rng.random() * 9
        c = cols[rng.integers(len(cols))]
        dx = (xx - cx + W_ / 2) % W_ - W_ / 2
        dy = yy - cy
        a = np.arctan2(dy, dx)
        rr = np.hypot(dx, dy)
        petal = r * (0.6 + 0.4 * np.abs(np.cos(2.5 * a + rng.random() * 6)))
        m = np.clip(petal - rr, 0, 1)[..., None]
        img[:] = img * (1 - m) + c * m
        m2 = np.clip(r * 0.22 - rr, 0, 1)[..., None]
        img[:] = img * (1 - m2) + rgbv(0xe8c860) * m2
    rgba = np.concatenate([img, np.ones((H_, W_, 1), np.float32)], -1).astype(np.float32)
    im = bpy.data.images.new("falda", W_, H_, alpha=False)
    im.pixels.foreach_set(rgba.ravel())
    im.pack()
    return im


def daisy_texture(P, W_=1024, H_=512):
    """A dark chiffon print: big pink daisies in loose bunches, cream blooms, and sprigs of small lilac flowers."""
    sk = P["skirt"]
    img = np.empty((H_, W_, 3), np.float32)
    img[:] = rgbv(sk["color"])
    rng = np.random.default_rng(8)
    yy, xx = np.mgrid[0:H_, 0:W_]
    img *= (1 + 0.05 * np.sin(xx * 0.9) * np.sin(yy * 0.9))[..., None]

    def put(mask, c):
        m = np.clip(mask, 0, 1)[..., None]
        img[:] = img * (1 - m) + rgbv(c) * m

    def polar(cx, cy):
        dx = (xx - cx + W_ / 2) % W_ - W_ / 2
        return np.arctan2(yy - cy, dx), np.hypot(dx, yy - cy)

    def bloom(cx, cy, r, n, c, heart, sharp=0.5):
        a, d = polar(cx, cy)
        put(r * (1 - sharp + sharp * np.abs(np.cos(n / 2 * a + cx)) ** 0.6) - d, c)
        put(r * 0.24 - d, heart)

    def leaf(cx, cy, ang, ln):
        dx = (xx - cx + W_ / 2) % W_ - W_ / 2
        dy = yy - cy
        u = dx * math.cos(ang) + dy * math.sin(ang)
        v = -dx * math.sin(ang) + dy * math.cos(ang)
        put(1.3 + ln * 0.13 * (1 - ((u - ln / 2) / (ln / 2)) ** 2) - np.abs(v) - 9 * ((u < 0) | (u > ln)), 0x5f8f80)

    for k in range(13):                                         # bunches
        cx, cy = (k + 0.5 + 0.3 * rng.random()) * W_ / 13, H_ * (0.18 + 0.64 * ((k * 0.382) % 1))
        for _ in range(4):
            leaf(cx, cy, rng.random() * 6.28, 34 + 14 * rng.random())
        a = rng.random() * 6.28
        bloom(cx + 30 * math.cos(a), cy + 30 * math.sin(a), 15, 5, 0xe9dcae, 0xc98a4a, 0.3)
        bloom(cx - 22 * math.cos(a), cy - 22 * math.sin(a), 17, 18, 0xcf7fa8, 0xe3b45c)
        bloom(cx, cy, 25 + 5 * rng.random(), 22, 0xe29ac0, 0xe3b45c)
    for k in range(17):                                         # sprigs
        x, y, a = rng.random() * W_, rng.random() * H_, rng.random() * 6.28
        for j in range(8):
            leaf(x, y, a + (1 if j % 2 else -1) * 0.9, 13)
            bloom(x + rng.normal() * 4, y + rng.normal() * 4, 6 + 2 * rng.random(), 5, (0xe9dfee, 0xc9a6d4)[j % 2], 0xe8c860, 0.35)
            x, y, a = x + 11 * math.cos(a), y + 11 * math.sin(a), a + 0.28
    rgba = np.concatenate([img, np.ones((H_, W_, 1), np.float32)], -1).astype(np.float32)
    im = bpy.data.images.new("falda", W_, H_, alpha=False)
    im.pixels.foreach_set(rgba.ravel())
    im.pack()
    return im


def build_layered_skirt(body, W, co, P):
    """A short chiffon skirt: an under layer, a shorter one over it, both waving at the hem, and a cascade of folds
    falling from the waist at one side, longer than the rest."""
    sk = P["skirt"]
    keep = arm_weight(W) < 0.2
    bvh = body_bvh(body, keep)
    waist = sk.get("waist", 1.07)
    n_th, n_r = 112, 48
    low = sk.get("lowest", 0.5)
    zs = np.linspace(waist, low, n_r)
    ths = np.linspace(-math.pi, math.pi, n_th, endpoint=False)
    sel = keep & (co[:, 2] > 0.85) & (co[:, 2] < waist) & (np.abs(co[:, 0]) < 0.25)
    yc = float((co[sel, 1].min() + co[sel, 1].max()) / 2)
    R = np.zeros((n_r, n_th))
    for k, z in enumerate(zs):
        for i, th in enumerate(ths):
            d = Vector((math.sin(th), -math.cos(th), 0))
            hit = bvh.ray_cast(Vector((0, yc, float(z))) + d * 0.6, -d, 0.6)
            R[k, i] = 0.6 - hit[3] if hit[0] is not None else 0
        for _ in range(6):
            R[k] = np.maximum(R[k], (np.roll(R[k], 1) + np.roll(R[k], -1)) / 2)
    R = np.maximum.accumulate(R, axis=0)                        # it hangs from the widest place
    for _ in range(3):
        R = 0.5 * R + 0.25 * (np.roll(R, 1, 1) + np.roll(R, -1, 1))

    def at(th, z, out):
        x = ((th + math.pi) / (2 * math.pi) * n_th) % n_th
        y = min(max((waist - z) / (waist - low) * (n_r - 1), 0), n_r - 1.001)
        i, k = int(x), int(y)
        fx, fy = x - i, y - k
        r = (R[k, i % n_th] * (1 - fx) + R[k, (i + 1) % n_th] * fx) * (1 - fy) \
            + (R[k + 1, i % n_th] * (1 - fx) + R[k + 1, (i + 1) % n_th] * fx) * fy
        drop = max(0.0, waist - 0.06 - z)
        r += 0.15 * sk.get("flare", 1.0) * drop * (1 - 0.6 * math.sin(th) ** 2)      # less by the hands
        return Vector((math.sin(th) * (r + out), yc - math.cos(th) * (r + out), z))

    verts, faces, uvs = [], [], []

    def uv(th, z, shift):
        return ((th + math.pi) / (2 * math.pi) + shift, 1 - (waist - z) / 0.55)

    tags, tier_n = [], [0]                                # (for patchwork: which tier, column and row each face is)
    def layer(hem, gap, waves, amp, phase, rows, shift, slope):
        base = len(verts)
        for r in range(rows):
            f = r / (rows - 1)
            for i in range(n_th + 1):                          # the seam's column twice, for its UVs
                th = -math.pi + 2 * math.pi * i / n_th
                ph = waves * th + phase + 0.8 * math.sin(2 * th + phase)
                bottom = hem + slope * math.cos(th - 0.9) + 0.008 * math.sin(ph) + 0.006 * math.sin(3 * th + phase)
                if sk.get("ragged"):                                # a torn hem: uneven points cut up into the cloth
                    bottom += sk["ragged"] * 2 * abs(((th * 5.3 + phase * 1.7) % 1.0) - 0.5) * (0.55 + 0.45 * math.sin(11 * th + 2.3 * phase))
                bottom = min(bottom + sk.get("frontRise", 0.0) * math.exp(-(th / sk.get("frontW", 0.3)) ** 2), max(bottom, waist - 0.10))   # (open at the front: the hem climbs to a point)
                z = waist + (bottom - waist) * f
                open_ = smoothstep(0.22, 1.0, f)
                out = gap + open_ * amp * (1 + math.sin(ph)) * (1 - 0.45 * math.sin(th) ** 2)
                verts.append(at(th, z, out))
                uvs.append(uv(th, z, shift))
        for r in range(rows - 1):
            for i in range(n_th):
                a = base + r * (n_th + 1) + i
                faces.append((a, a + n_th + 1, a + n_th + 2, a + 1))
                tags.append((tier_n[0], i, r, rows))
        tier_n[0] += 1
    if sk.get("tiers"):
        # a tiered skirt: each tier hangs from the waist a little outside the one under it, waving at its hem
        for j, h_ in enumerate(sk["tiers"]):
            layer(h_, 0.012 + 0.007 * j, 15 + 2 * j, sk.get("ruffle", 0.012), 0.9 * j, 16, 0.17 * j, 0.004)
    else:
        layer(sk.get("hem", 0.655), 0.015, 11, 0.014, 0.4, 22, 0.0, 0.006)
        layer(sk.get("hemTop", 0.755), 0.022, 13, 0.019, 2.0, 18, 0.37, 0.014)
    # the cascade: one piece folded back and forth, narrow at the waist, pointed at the bottom
    th0 = sk.get("cascadeAt", -0.72)
    nc, nr = 49, 24
    for shift, width, tip, gap in (((0.2, 0.40, 0.60, 0.034), (0.55, 0.27, 0.545, 0.042)) if sk.get("cascade", True) else ()):
        base = len(verts)
        for c in range(nc):
            e = -1 + 2 * c / (nc - 1)
            bottom = tip + 0.13 * abs(e) ** 1.2 + 0.012 * math.cos(e * 5 * math.pi)
            for r in range(nr):
                f = r / (nr - 1)
                z = (waist - 0.035) + (bottom - waist + 0.035) * f
                half = width * (0.12 + 0.88 * f ** 0.8)
                fold = math.cos(e * 4 * math.pi + 1.2 * f)
                out = gap * (0.45 + 0.55 * min(1, f * 4)) + (0.004 + 0.015 * f) * fold
                th = th0 + half * (e + 0.16 * math.sin(e * 4 * math.pi + 1.2 * f))
                verts.append(at(th, z, out * (1 - 0.35 * abs(e) ** 4)))
                uvs.append(uv(th0, z, shift + 0.15 * e))     # the cloth is wider than the place it covers
        for c in range(nc - 1):
            for r in range(nr - 1):
                a, b = base + c * nr + r, base + (c + 1) * nr + r
                faces.append((a, a + 1, b + 1, b))
    me = bpy.data.meshes.new("falda")
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    uvl = me.uv_layers.new(name="atlas")
    uvl.data.foreach_set("uv", [x for f in me.polygons for li in f.loop_indices for x in uvs[me.loops[li].vertex_index]])
    me.shade_smooth()
    obj = bpy.data.objects.new("falda", me)
    bpy.context.scene.collection.objects.link(obj)
    gh, gl, gr = (obj.vertex_groups.new(name=n) for n in ("Hips", "ThighLeft", "ThighRight"))
    for v in me.vertices:
        # each side goes mostly with its thigh, so a raised leg lifts the cloth instead of coming through it
        k = smoothstep(0.99, 0.80, v.co.z) * 0.8
        left = 1.0 / (1.0 + math.exp(-v.co.x / 0.034))
        gh.add([v.index], 1 - k, "REPLACE")
        if k > 0:
            gl.add([v.index], k * left, "REPLACE")
            gr.add([v.index], k * (1 - left), "REPLACE")
    color_material(obj, "falda", sk["color"], 0.8, None if sk.get("plain") else daisy_texture(P))
    if sk.get("patches"):                                  # patchwork: blocks of other cloths sewn into the lower part of each tier
        for ci, c_ in enumerate(sk["patches"]):
            color_material(obj, f"falda-parche{ci}", c_, 0.85)
        for pi_, pol in enumerate(me.polygons):
            if pi_ < len(tags):
                j_, i_, r_, rows_ = tags[pi_]
                kq = ((i_ + 5 * j_) // sk.get("patchW", 9) * 7 + j_ * 3) % (len(sk["patches"]) + 2)
                if kq < len(sk["patches"]) and r_ >= rows_ * (0.40 + 0.15 * ((i_ // sk.get("patchW", 9)) % 2)):
                    pol.material_index = kq + 1
    z = co[:, 2]
    return obj, keep & (z > sk.get("hideFrom", 0.95)) & (z < waist - 0.02)


def build_skirt(body, W, co, P):
    """A flared skirt lofted around the hips: each ring follows the body (cast in from outside), then flares."""
    sk = P["skirt"]
    arm = arm_weight(W)
    keep = arm < 0.2
    bvh = body_bvh(body, keep)
    waist = sk.get("waist", 1.07)
    hem = waist - sk.get("len", 0.45)
    n_th, n_z = 72, 26
    widest = {}
    rings = []
    for k in range(n_z):
        zz = waist + (hem - waist) * k / (n_z - 1)
        sel = (np.abs(co[:, 2] - zz) < 0.012) & keep & (np.abs(co[:, 0]) < 0.25)
        yc = float(co[sel, 1].mean()) if sel.any() else 0.0
        ring = []
        for i in range(n_th):
            th = 2 * math.pi * i / n_th
            d = Vector((math.sin(th), -math.cos(th), 0))
            c = Vector((0, yc, zz))
            hit = bvh.ray_cast(c + d * 0.6, -d, 0.6)
            r = (0.6 - hit[3]) if hit[0] is not None else 0.0
            gap = 0.013 + 0.004 * smoothstep(waist - 0.08, waist, zz) + 0.01 * smoothstep(0.92, 0.75, zz)  # over the top's hem; room for the legs
            ring.append((r + gap, c, d))
        rings.append(ring)
    # flare: below the widest ring, never narrower than it, opening downwards
    flare = sk.get("flare", 1.5)
    out = []
    best = [0.0] * n_th
    for k, ring in enumerate(rings):
        zz = waist + (hem - waist) * k / (n_z - 1)
        row = []
        for i, (r, c, d) in enumerate(ring):
            drop = max(0.0, (waist - 0.12) - zz)
            rr = max(r, best[i] + 0.0 * drop)
            rr = max(rr, best[i]) if zz < waist - 0.1 else rr
            best[i] = max(best[i], rr)
            rr += 0.06 * flare * drop ** 1.1
            th = 2 * math.pi * i / n_th
            if sk.get("folds", True):
                rr += 0.006 * smoothstep(waist - 0.1, hem, zz) * math.sin(th * 14)
            row.append(c + d * rr)
        out.append(row)
    # smooth each ring around (the legs' gap) and keep the centre line
    verts, faces, uvs = [], [], []
    for k, row in enumerate(out):
        P_ = np.array([tuple(p) for p in row])
        for _ in range(3):
            P_ = 0.5 * P_ + 0.25 * (np.roll(P_, 1, 0) + np.roll(P_, -1, 0))
        for i, p in enumerate(P_):
            verts.append(Vector(p))
    for _ in range(sk.get("smoothZ", 0)):                          # a coat or a kurta: no ripples from ring to ring
        V_ = np.array([tuple(v) for v in verts]).reshape(n_z, n_th, 3)
        V_[1:-1] = 0.5 * V_[1:-1] + 0.25 * (V_[:-2] + V_[2:])
        verts = [Vector(q) for q in V_.reshape(-1, 3)]
    for k in range(n_z - 1):
        for i in range(n_th):
            a, b = k * n_th + i, k * n_th + (i + 1) % n_th
            faces.append((a, a + n_th, b + n_th, b))
    me = bpy.data.meshes.new("falda")
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    uvl = me.uv_layers.new(name="atlas")
    flat = []
    for f in me.polygons:
        for li in f.loop_indices:
            vi = me.loops[li].vertex_index
            k, i = divmod(vi, n_th)
            u = i / n_th
            if i == 0 and any(me.loops[l2].vertex_index % n_th == n_th - 1 for l2 in f.loop_indices):
                u = 1.0
            flat += [u, 1 - k / (n_z - 1)]
    uvl.data.foreach_set("uv", flat)
    me.shade_smooth()
    obj = bpy.data.objects.new("falda", me)
    bpy.context.scene.collection.objects.link(obj)
    gh = obj.vertex_groups.new(name="Hips")
    gl = obj.vertex_groups.new(name="ThighLeft")
    gr = obj.vertex_groups.new(name="ThighRight")
    for v in me.vertices:
        # lower down, the skirt goes with the legs: each side with its thigh, the middle shared by both
        k = smoothstep(0.97, 0.6, v.co.z) ** 0.7 * 0.92
        left = 1.0 / (1.0 + math.exp(-v.co.x / 0.03))
        gh.add([v.index], 1 - k, "REPLACE")
        if k > 0:
            gl.add([v.index], k * left, "REPLACE")
            gr.add([v.index], k * (1 - left), "REPLACE")
    color_material(obj, "falda", sk["color"], 0.9, floral_texture(P) if sk.get("flowers") else None)
    z = co[:, 2]
    hidden = keep & (z > sk.get("hideFrom", 0.70)) & (z < waist - 0.02)  # the hips and the tops of the thighs, always under it
    return obj, hidden


STRIP_SIGNS = [s_.split("|") for s_ in (             # the signs woven into a `motif` strip, eight by eight
    "..XXXX..|.X....X.|X......X|X..XX..X|X..XX..X|X......X|.X....X.|..XXXX..",
    "...XX...|..X..X..|.X....X.|X......X|X......X|.X....X.|..X..X..|...XX...",
    "..XXXX..|.X......|X.......|X.......|X.......|X.......|.X......|..XXXX..",
    "X......X|.X....X.|..X..X..|...XX...|...XX...|..X..X..|.X....X.|X......X",
    "...XX...|...XX...|X..XX..X|.XXXXXX.|.XXXXXX.|X..XX..X|...XX...|...XX...")]


def build_shoes(body, W, co, bvh, P):
    z = co[:, 2]
    inc = z < P.get("shoeTop", 0.095)
    shoes, used = shell(body, inc, 0.005, "zapatos", smooth=10, bvh=None, edge_smooth=8)
    shoes["decimar"] = 0.15
    # a shoe is the foot's envelope: average each point with its neighbours within 2 cm (the toes melt into a toe box)
    me = shoes.data
    Pn = np.array([tuple(v.co) for v in me.vertices])
    for _ in range(3):
        kd = KDTree(len(Pn))
        for i, p in enumerate(Pn):
            kd.insert(p, i)
        kd.balance()
        Q = Pn.copy()
        for i, p in enumerate(Pn):
            idx = [j for (_, j, _) in kd.find_range(p, 0.02)]
            Q[i] = Pn[idx].mean(0)
        Pn = Q
    for v, p in zip(me.vertices, Pn):
        v.co = Vector(p)
    me.update()
    for v in me.vertices:
        v.co = v.co + v.normal * P.get("shoeBulk", 0.007)
    for v in shoes.data.vertices:
        if v.co.z < 0.012:
            v.co.z = 0.0
    color_material(shoes, "zapatos", P.get("shoes", 0x2a2a2e), 0.5)
    return shoes, z < P.get("shoeTop", 0.095) - 0.015


def build_boots(body, W, co, bvh, P):
    """Hiking boots: the shoe's envelope up to the ankle, a thick ridged sole round it, laces and a padded top."""
    b = P["boots"]
    upper, hidden = build_shoes(body, W, co, bvh, {"shoeTop": b.get("top", 0.135), "shoes": b["color"], "shoeBulk": b.get("bulk", 0.007)})
    pts = np.array([tuple(v.co) for v in upper.data.vertices])
    pcs = []
    dark, lace = b.get("sole", 0x101012), b.get("laces", 0x4a4a4e)
    fixed_ = set()
    h_ = b.get("soleH", 0.030)
    for sx in (1, -1):
        foot = pts[pts[:, 0] * sx > 0]
        low = foot[foot[:, 2] < 0.055].copy()
        low[:, 2] = 0.0
        line = hug(low, (0, 0, 1), 0.0, 72)
        land = BVHTree.FromObject(upper, bpy.context.evaluated_depsgraph_get())
        rows = [(-0.004, h_ + 0.004), (0.0035, h_ + 0.002), (0.0055, h_ * 0.62), (0.0050, 0.009), (0.0035, 0.0), (-0.030, 0.0)]
        v = []
        for r, (o_, z_) in enumerate(rows):
            for i, (q, d) in enumerate(line):
                toe = 0.006 * smoothstep(-0.10, -0.16, q.y) * (r >= 3)        # (the toe lifts a little)
                notch = -0.0035 if r in (3, 4) and i % 4 < 2 and toe == 0 else 0.0
                if r == 0:                                       # the sole's edge closes on the upper
                    e = land.ray_cast(Vector((q.x, q.y, z_ + 0.006)) + d * 0.03, -d, 0.08)[0]
                    if e is not None:
                        v.append(e + d * 0.0006)
                        continue
                zz = z_ + toe
                if b.get("arch"):                                # a heeled boot: the sole is cut away under the arch, between the heel and the ball of the foot
                    ymax_ = float(foot[:, 1].max())
                    zz = max(zz, (h_ + 0.002) * b["arch"] * smoothstep(ymax_ - 0.050, ymax_ - 0.072, q.y) * smoothstep(-0.085, -0.050, q.y))
                v.append(Vector((q.x, q.y, zz)) + d * (o_ + notch + b.get("soleOut", 0.0) * (r > 0)))
        n = len(line)
        f = [(r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i) for r in range(len(rows) - 1) for i in range(n)]
        f.append(tuple((len(rows) - 1) * n + i for i in range(n)))
        pcs.append(((v, f), dark))
        if b.get("heel"):                                        # a block heel under the back of the foot
            hw = b.get("heelW", 0.024)
            cx = float(foot[foot[:, 1] > foot[:, 1].max() - 0.05][:, 0].mean())
            y1 = float(foot[:, 1].max()) - hw + 0.004
            ring = [(cx - hw, y1 - 0.045), (cx + hw, y1 - 0.045)] + [(cx + hw * math.cos(a), y1 + hw * math.sin(a)) for a in np.linspace(0, math.pi, 9)]
            m = len(ring)
            hv = [Vector((x_, y_, z_)) for z_ in ((h_ * 0.4 + b["lift"]) if b.get("lift") else (h_ + 0.030), -b["heel"]) for x_, y_ in ring]
            hf = [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)] + [tuple(range(m, 2 * m))]
            pcs.append(((hv, hf), b.get("heelColor", dark)))
            fixed_.add(len(pcs) - 1)
        # the laces, across the instep
        for y_ in np.linspace(b.get("lace0", -0.020), b.get("lace1", -0.095), 6):
            sl = foot[np.abs(foot[:, 1] - y_) < 0.008]
            if not len(sl):
                continue
            cx = float(sl[sl[:, 2] > sl[:, 2].max() - 0.010][:, 0].mean())
            strip = []
            for dx in np.linspace(-0.019, 0.019, 7):
                q = land.ray_cast(Vector((cx + dx, y_ - 0.02, 0.30)), Vector((0, 0.10, -1)).normalized(), 0.4)[0]
                if q is not None:
                    strip.append(q)
            vs, fs = [], []
            for q in strip:
                vs += [q + Vector((0, -0.0030, 0.0005)), q + Vector((0, -0.0012, 0.0036)), q + Vector((0, 0.0030, 0.0030)), q + Vector((0, 0.0036, 0.0))]
            for i in range(len(strip) - 1):
                fs += [(i * 4 + k, i * 4 + k + 1, i * 4 + k + 5, i * 4 + k + 4) for k in range(3)]
            if fs:
                pcs.append(((vs, fs), lace))
        if b.get("toeCap"):                                      # a metal toe cap, its own piece: a wall round the sole's toe that climbs the boot and closes over it
            ymin_ = float(foot[:, 1].min())
            tl_ = b.get("toeLen", 0.040)
            sel_ = [q.y < ymin_ + tl_ for q, _ in line]
            if any(sel_) and not all(sel_):
                i0 = next(i for i in range(n) if sel_[i] and not sel_[i - 1])
                arc = []
                while sel_[i0 % n] and len(arc) < n:
                    arc.append(line[i0 % n])
                    i0 += 1
                m_ = len(arc)
                vs, fs = [], []
                for z_ in (0.002, h_ * 0.55, h_ + 0.004):         # the wall, outside the sole's edge
                    vs += [Vector((q.x, q.y, z_)) + d * 0.0080 for q, d in arc]
                prev = vs[-m_:]
                for dz in (0.011, 0.020, 0.030, 0.040):          # up the boot's own shape
                    row = []
                    for k_, (q, d) in enumerate(arc):
                        e = land.ray_cast(Vector((q.x, q.y, h_ + dz)) + d * 0.04, -d, 0.09)[0]
                        row.append(e + d * 0.0030 if e is not None else Vector((prev[k_].x - d.x * 0.007, prev[k_].y - d.y * 0.007, h_ + dz - 0.004)))
                    vs += row
                    prev = row
                rows_n = len(vs) // m_
                for r_ in range(rows_n - 1):
                    fs += [(r_ * m_ + k_, r_ * m_ + k_ + 1, (r_ + 1) * m_ + k_ + 1, (r_ + 1) * m_ + k_) for k_ in range(m_ - 1)]
                cq = sum((Vector((q.x, q.y, 0.0)) for q, _ in arc), Vector()) / m_
                top = land.ray_cast(Vector((cq.x, cq.y + 0.004, 0.25)), Vector((0, 0, -1)), 0.4)[0]
                if top is not None:
                    vs.append(top + Vector((0, 0, 0.0032)))
                    fs += [((rows_n - 1) * m_ + k_, (rows_n - 1) * m_ + k_ + 1, len(vs) - 1) for k_ in range(m_ - 1)]
                    fs.append(((rows_n - 1) * m_ + m_ - 1, (rows_n - 1) * m_, len(vs) - 1))
                pcs.append(((vs, fs), b["toeCap"]))
    if b.get("lift"):
        # a heeled boot: behind the ball of the foot the shoe and its sole rise towards the heel (the ankle and the skeleton stay)
        ymax_, yb_, top_ = float(pts[:, 1].max()), b.get("ball", -0.045), b.get("liftTop", 0.115)
        up_ = lambda q: b["lift"] * min(max((q.y - yb_) / (ymax_ - yb_), 0.0), 1.0) * min(max(1 - q.z / top_, 0.0), 1.0)
        for k_, ((vs_, _), _) in enumerate(pcs):
            if k_ not in fixed_:
                for q in vs_:
                    q.z += up_(q)
        for v_ in upper.data.vertices:
            v_.co.z += up_(v_.co)
    sole = palette_mesh("suela", pcs, 0.8, 0.0)
    with_skin(sole, upper, 8)
    hem_band(upper, 0.004)
    return [upper, sole], hidden


def ring_mesh(name, center, axis, radius, tube, color, joint, n=24, m=6, flat=1.0, shape=None, fill=False):
    """A ring. shape=(halfW, halfH, power) makes it a rounded rectangle; fill=True makes the flat lens inside it."""
    axis = Vector(axis).normalized()
    t1 = axis.orthogonal().normalized()
    t2 = axis.cross(t1)
    if shape:
        t1, t2 = Vector((1, 0, 0)), Vector((0, 0, 1))
    def rim(a):
        if not shape:
            return (t1 * math.cos(a) + t2 * math.sin(a)) * radius, t1 * math.cos(a) + t2 * math.sin(a)
        e = 2.0 / shape[2]
        cx, sz = math.cos(a), math.sin(a)
        q = t1 * shape[0] * math.copysign(abs(cx) ** e, cx) + t2 * shape[1] * math.copysign(abs(sz) ** e, sz)
        return q, q.normalized()
    verts, faces = [], []
    if fill:
        verts = [Vector(center)] + [Vector(center) + rim(2 * math.pi * i / n)[0] for i in range(n)]
        faces = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
        n = 0
    for i in range(n):
        a = 2 * math.pi * i / n
        q, rd = rim(a)
        for j in range(m):
            b = 2 * math.pi * j / m
            verts.append(Vector(center) + q + rd * tube * math.cos(b) + axis * tube * flat * math.sin(b))
    for i in range(n):
        for j in range(m):
            a = i * m + j
            b = ((i + 1) % n) * m + j
            faces.append((a, b, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m))
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    me.shade_smooth()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    color_material(obj, name, color, 0.4)
    rigid(obj, joint)
    return obj


def fit_ring(obj, c, hx, hy, r):
    """Press a round ring into the wrist's oval."""
    for v in obj.data.vertices:
        v.co.x = c[0] + (v.co.x - c[0]) * hx / r
        v.co.y = c[1] + (v.co.y - c[1]) * hy / r
    return obj


def palette_mesh(name, pieces, rough=0.35, metal=0.4):
    """Pieces of many colours, [((verts, faces), colour), …], as one mesh with one small palette texture: one draw."""
    v, f = join_parts([q for q, _ in pieces])
    o = plain_mesh(name, v, f, 0xffffff, rough, metal, smooth=False)
    cols = sorted({c for _, c in pieces})
    img = bpy.data.images.new(name + "-paleta", 8 * len(cols), 8)
    px = np.ones((8, 8 * len(cols), 4), np.float32)
    for i, c in enumerate(cols):
        px[:, i * 8:i * 8 + 8, :3] = [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255]
    img.pixels.foreach_set(px.ravel())
    img.pack()
    face_col = [cols.index(c) for (_, fs), c in pieces for _ in fs]
    uv = o.data.uv_layers.active or o.data.uv_layers.new(name="UVMap")
    for poly, c in zip(o.data.polygons, face_col):
        for li in poly.loop_indices:
            uv.data[li].uv = ((c + 0.5) / len(cols), 0.5)
    nt = o.data.materials[0].node_tree
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nt.links.new(tex.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Base Color"])
    o.data.shade_smooth()
    return o


def gem(c, n_, u_, a, b, h, seg=12):
    """An oval stone: a low dome on the plane across n_, long along u_."""
    w_ = n_.cross(u_).normalized()
    v, f = [c + n_ * h], []
    for r_, t in ((0.6, 0.75), (1.0, 0.0), (1.0, -0.4)):
        v += [c + u_ * (a * r_ * math.cos(q)) + w_ * (b * r_ * math.sin(q)) + n_ * (h * t) for q in np.linspace(0, 2 * math.pi, seg, endpoint=False)]
    f += [(0, 1 + i, 1 + (i + 1) % seg) for i in range(seg)]
    f += [(1 + j * seg + i, 1 + (j + 1) * seg + i, 1 + (j + 1) * seg + (i + 1) % seg, 1 + j * seg + (i + 1) % seg) for j in range(2) for i in range(seg)]
    return v, f


def band(line, axis, section):
    n, m = len(line), len(section)
    return ([q + rd * o_ + axis * z_ for q, rd in line for o_, z_ in section],
            [(i * m + j, (i + 1) % n * m + j, (i + 1) % n * m + (j + 1) % m, i * m + (j + 1) % m) for i in range(n) for j in range(m)])


# Sun and planets: radius of the bead (mm, not to scale) and colour
PLANETAS = [(4.6, 0xf2b632), (2.6, 0x9a9088), (3.4, 0xd9b878), (3.5, 0x3a74b8), (2.9, 0xb5482c), (4.8, 0xc89a6c), (4.2, 0xd8c08a), (3.7, 0x8fd0d4), (3.7, 0x2f4fa8)]


def planet_bracelet(name, pts, out):
    """The Sun and the planets in order round the wrist's outer side, small dark beads between them and behind."""
    z = Vector((0, 0, 1))
    line = hug(pts, z, 0.0, 240)
    i0 = max(range(240), key=lambda i: line[i][1].dot(out))
    line = line[i0:] + line[:i0]
    d = [0.0]
    for i in range(240):
        d.append(d[-1] + (line[(i + 1) % 240][0] - line[i][0]).length)
    total = d[-1]

    def at(s_, r):
        s_ %= total
        i = max(0, min(239, int(np.searchsorted(d, s_, side="right")) - 1))
        q, rd = line[i]
        t = (s_ - d[i]) / max(d[i + 1] - d[i], 1e-9)
        return q.lerp(line[(i + 1) % 240][0], t) + rd * r

    row = []
    for k, (r, c) in enumerate(PLANETAS):
        row += [(r / 1000, c)] + ([(0.0017, 0x241c1a)] if k < 8 else [])
    length = sum(2 * r for r, _ in row)
    s_ = -length / 2
    pieces = []
    for k, (r, c) in enumerate(row):
        q = at(s_ + r, r)
        pieces.append((bead(q, r, 10, 6), c))
        if c == 0xd8c08a:                                        # Saturn and its ring
            n_ = Vector((0.25 * out.x, 0.2, 1)).normalized()
            t1 = n_.orthogonal().normalized()
            t2 = n_.cross(t1)
            ring = [(q, t1 * math.cos(a) + t2 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 20, endpoint=False)]
            pieces.append((band(ring, n_, [(r * 1.2, 0.0002), (r * 1.65, 0.0002), (r * 1.65, -0.0002), (r * 1.2, -0.0002)]), 0xb59a68))
        s_ += 2 * r
    n_small = int((total - length) / 0.0042)
    step = (total - length) / n_small
    for k in range(n_small):
        pieces.append((bead(at(s_ + (k + 0.5) * step, 0.0020), 0.0021, 6, 4), 0x241c1a))
    return palette_mesh(name, pieces, 0.3, 0.1)


def wrist_watch(name, pts, out, color):
    z = Vector((0, 0, 1))
    line = hug(pts, z, 0.0005)
    pieces = [(band(line, z, [(0, -0.010), (0.0025, -0.0085), (0.0025, 0.0085), (0, 0.010)]), color)]
    q, n_ = max(line, key=lambda t: t[1].dot(out))
    u = n_.cross(z).normalized()
    for r0, h0, h1, c in ((0.0185, 0.000, 0.0085, 0x8f9298), (0.0160, 0.0085, 0.0090, 0x0d0e11)):
        rim = [(q + n_ * 0.0, u * math.cos(a) + z * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 28, endpoint=False)]
        v, f = band(rim, n_, [(r0, h0), (r0, h1 - 0.0008), (r0 - 0.001, h1), (0.0005, h1)])
        pieces.append(((v, f), c))
    for a, l_ in ((1.05, 0.009), (2.6, 0.0125)):                 # the hands
        e = u * math.cos(a) + z * math.sin(a)
        w_ = n_.cross(e) * 0.0006
        o_ = q + n_ * 0.0093
        pieces.append((([o_ - w_, o_ + w_, o_ + e * l_ + w_, o_ + e * l_ - w_], [(0, 1, 2, 3)]), 0xe8e8ea))
    o = palette_mesh(name, pieces, 0.35, 0.3)
    for poly in o.data.polygons:                                 # a flat dial
        if abs(poly.normal.dot(n_)) > 0.95:
            poly.use_smooth = False
    return o


def fitness_band(name, pts, out, color):
    z = Vector((0, 0, 1))
    line = hug(pts, z, 0.0005)
    pieces = [(band(line, z, [(0, -0.0085), (0.0025, -0.0075), (0.0025, 0.0075), (0, 0.0085)]), color)]
    q, n_ = max(line, key=lambda t: t[1].dot(out))
    u = n_.cross(z).normalized()
    for k, h0, h1, c in ((1.0, 0.0, 0.0085, color), (0.84, 0.0085, 0.0089, 0x0a0b0e)):
        rim = []
        for a in np.linspace(0, 2 * math.pi, 28, endpoint=False):
            ca, sa = math.cos(a), math.sin(a)
            r_ = 1 / (abs(ca) ** 5 + abs(sa) ** 5) ** 0.2
            rim.append((q, (u * ca * 0.0105 + z * sa * 0.0185) * r_ * k))
        pieces.append((band(rim, n_, [(1.0, h0), (1.0, h1 - 0.0008), (0.94, h1), (0.02, h1)]), c))
    return palette_mesh(name, pieces, 0.35, 0.1)


def hug(pts, axis, off, n=32):
    """The outline that wraps a set of points round an axis (their convex envelope), `off` outside them: (point,
    outward direction) pairs. Bracelets and rings follow it, so they neither sink in nor hang loose."""
    axis = Vector(axis).normalized()
    t1 = axis.orthogonal().normalized()
    t2 = axis.cross(t1)
    q = np.asarray(pts)
    c = (q.min(0) + q.max(0)) / 2
    uv = np.stack([(q - c) @ np.array(t1), (q - c) @ np.array(t2)], 1)
    mid = (uv.min(0) + uv.max(0)) / 2
    uv = uv - mid
    c = Vector(c.tolist()) + t1 * float(mid[0]) + t2 * float(mid[1])
    dirs = [(math.cos(2 * math.pi * i / 72), math.sin(2 * math.pi * i / 72)) for i in range(72)]
    sup = [float((uv @ np.array(d)).max()) for d in dirs]
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n
        # where this ray leaves the envelope
        r = min(h_ / k_ for h_, d in zip(sup, dirs) if (k_ := math.cos(a) * d[0] + math.sin(a) * d[1]) > 0.2)
        rd = t1 * math.cos(a) + t2 * math.sin(a)
        out.append((c + rd * (r + off), rd))
    return out


def hug_ring(name, pts, axis, off, section, color, rough=0.4):
    """A closed band along `hug`, with the given profile: (outwards, along the axis) pairs."""
    axis = Vector(axis).normalized()
    line = hug(pts, axis, off)
    n, m = len(line), len(section)
    v = [q + rd * o_ + axis * z_ for q, rd in line for o_, z_ in section]
    f = [(i * m + j, (i + 1) % n * m + j, (i + 1) % n * m + (j + 1) % m, i * m + (j + 1) % m) for i in range(n) for j in range(m)]
    return plain_mesh(name, v, f, color, rough)


def round_section(r, m=6):
    return [(r * math.cos(2 * math.pi * j / m), r * math.sin(2 * math.pi * j / m)) for j in range(m)]


def bead(c, r, n=8, m=4):
    v = [c + Vector((0, 0, r)), c - Vector((0, 0, r))]
    f = []
    for j in range(1, m):
        b_ = math.pi * j / m
        v += [c + Vector((math.sin(b_) * math.cos(2 * math.pi * i / n), math.sin(b_) * math.sin(2 * math.pi * i / n), math.cos(b_))) * r for i in range(n)]
    for i in range(n):
        k = (i + 1) % n
        f.append((0, 2 + i, 2 + k))
        f.append((1, 2 + (m - 2) * n + k, 2 + (m - 2) * n + i))
        for j in range(m - 2):
            f.append((2 + j * n + i, 2 + (j + 1) * n + i, 2 + (j + 1) * n + k, 2 + j * n + k))
    return v, f


def build_rings(body, co, W, P):
    """Rings on the fingers. P["rings"]: (hand, finger, colour), finger 0 the index … 3 the little one. The fingers are
    the pieces into which a slab of the hand's mesh, just under the knuckles, falls apart."""
    ev = np.array([tuple(e.vertices) for e in body.data.edges])
    parts = []
    for hand in ("Left", "Right"):
        wanted = [r for r in P["rings"] if r[0] == hand]
        if not wanted:
            continue
        hw = W[f"Hand{hand}"] > 0.5
        fingers, zc = [], 0
        for zc in np.arange(B(REST[f"Hand{hand}"]).z - 0.07, B(REST[f"Hand{hand}"]).z - 0.16, -0.003):
            sel = hw & (np.abs(co[:, 2] - zc) < 0.007)
            parent = {int(i): int(i) for i in np.flatnonzero(sel)}

            def find(i):
                while parent[i] != i:
                    parent[i] = parent[parent[i]]
                    i = parent[i]
                return i
            for a, b in ev[sel[ev[:, 0]] & sel[ev[:, 1]]]:
                parent[find(int(a))] = find(int(b))
            groups = {}
            for i in parent:
                groups.setdefault(find(i), []).append(i)
            fingers = [g for g in groups.values() if len(g) > 12 and np.ptp(co[g][:, :2], axis=0).max() < 0.030]
            if len(fingers) >= 4:
                break
        fingers.sort(key=lambda g: co[g][:, 1].mean())           # the index in front (the thumb is higher, or first)
        print("DEDOS", hand, round(float(zc), 3), [(len(g), co[g].mean(0).round(3).tolist()) for g in fingers])
        fingers = fingers[-4:]
        for _, k, color, stone in wanted:
            if k >= len(fingers):
                continue
            q = co[fingers[k]]
            hi, lo = q[q[:, 2] > zc], q[q[:, 2] <= zc]
            axis = Vector((hi.mean(0) - lo.mean(0)).tolist()).normalized()
            ax_ = np.array(axis)
            c = q.mean(0)
            near = q[np.abs((q - c) @ ax_) < 0.004]
            q = near if len(near) > 8 else q
            q = q - np.outer((q - c) @ ax_, ax_)
            line = hug(q, axis, 0.0002)
            out = Vector((1 if hand == "Left" else -1, -0.15, 0))
            top, n_ = max(line, key=lambda t: t[1].dot(out))
            pieces = [(band(line, axis, [(0, -0.0026), (0.0021, -0.0021), (0.0025, 0), (0.0021, 0.0021), (0, 0.0026)]), color),
                      (gem(top + n_ * 0.0020, n_, axis, 0.0066, 0.0056, 0.0022), color),
                      (gem(top + n_ * 0.0034, n_, axis, 0.0053, 0.0044, 0.0030), stone)]
            o = palette_mesh(f"anillo{hand}{k}", pieces, 0.22, 0.45)
            rigid(o, f"Hand{hand}")
            parts.append(o)
    return parts


def build_extras(body, W, co, P):
    parts = []
    if P.get("watch"):
        # around the left wrist, a little above the hand
        wr = Vector((P.get("armX", 0.22), 0.0, B(REST["HandLeft"]).z))
        near = np.hypot(co[:, 0] - wr.x, co[:, 1] - wr.y) < 0.06
        sel = near & (np.abs(co[:, 2] - (wr.z + 0.025)) < 0.006) & (arm_weight(W) > 0.6)
        c = (co[sel].min(0) + co[sel].max(0)) / 2
        h = (co[sel].max(0) - co[sel].min(0)) / 2 + 0.002
        parts.append(fit_ring(ring_mesh("reloj", tuple(c), (0, 0, 1), 0.03, 0.005, P["watch"], "ForearmLeft"), c, h[0], h[1], 0.03))
    for side, kind, dz_, color in P.get("bracelets", []):
        sx = 1 if side == "Left" else -1
        wz = B(REST[f"Hand{side}"]).z + dz_
        sel = (co[:, 0] * sx > 0.17) & (np.abs(co[:, 2] - wz) < 0.006) & (arm_weight(W) > 0.6)
        n_ = f"pulsera{side}{len(parts)}"
        if kind == "miton":                                      # a fingerless glove: ribbed bands from the forearm to the knuckles
            for k_, dz2 in enumerate(np.arange(dz_, dz_ - 0.068, -0.011)):
                z2 = B(REST[f"Hand{side}"]).z + dz2
                q_ = co[(co[:, 0] * sx > 0.17) & (np.abs(co[:, 2] - z2) < 0.006) & (arm_weight(W) > 0.6)]
                if len(q_) < 6:
                    continue
                q_[:, 2] = z2
                o = hug_ring(f"{n_}-{k_}", q_, (0, 0, 1), 0.0006, [(0, -0.0065), (0.0022, -0.005), (0.0022, 0.005), (0, 0.0065)], color, 0.85)
                rigid(o, f"Forearm{side}" if dz2 > 0 else f"Hand{side}")
                parts.append(o)
            continue
        pts = co[sel]
        pts[:, 2] = wz
        out_ = Vector((sx, -0.25, 0)).normalized()
        if kind == "planetas":
            o = planet_bracelet(n_, pts, out_)
        elif kind == "reloj":
            o = wrist_watch(n_, pts, out_, color)
        elif kind == "pulsera-reloj":
            o = fitness_band(n_, pts, out_, color)
        elif kind == "banda":
            o = hug_ring(n_, pts, (0, 0, 1), 0.0005, [(0, -0.0075), (0.0025, -0.006), (0.0025, 0.006), (0, 0.0075)], color, 0.6)
        elif kind == "cuentas":
            o = plain_mesh(n_, *join_parts([bead(q, 0.0034) for q, _ in hug(pts, (0, 0, 1), 0.0022, 30)]), color, 0.35)
        else:
            o = hug_ring(n_, pts, (0, 0, 1), 0.0010, round_section(0.0013), color)
        rigid(o, f"Forearm{side}")
        parts.append(o)
    if P.get("rings"):
        parts += build_rings(body, co, W, P)
    if P.get("bracelet"):
        wr = Vector((-P.get("armX", 0.22), 0.0, B(REST["HandRight"]).z + 0.018))
        sel = (np.hypot(co[:, 0] - wr.x, co[:, 1]) < 0.07) & (np.abs(co[:, 2] - wr.z) < 0.006) & (arm_weight(W) > 0.6)
        c = (co[sel].min(0) + co[sel].max(0)) / 2
        h = (co[sel].max(0) - co[sel].min(0)) / 2 + 0.0015
        parts.append(fit_ring(ring_mesh("pulsera", tuple(c), (0, 0.1, 1), 0.03, 0.0032, P["bracelet"], "ForearmRight"), c, h[0], h[1], 0.03))
    if P.get("earring"):
        for sx in P.get("earSides", (1, -1)):                    # (1 alone: only the left ear)
            sel = (co[:, 0] * sx > P.get("lobeX", 0.068)) & (co[:, 1] > -0.03) & (co[:, 1] < P.get("lobeY", 0.02)) & (co[:, 2] > P.get("lobeZ", 1.57)) & (W["Head"] > 0.9)
            if not sel.any():
                continue
            i = np.argmin(np.where(sel, co[:, 2], 9))
            lobe = co[i]
            ec = P.get("earringColor", 0xd8d8e0)
            if P.get("stud"):
                # a small stud on the front of the lobe
                parts.append(ring_mesh(f"pendiente{sx}", (lobe[0] + sx * 0.0012, lobe[1] - 0.002, lobe[2] + 0.002), (1, 0, 0), 0.0007, 0.0013,
                                       ec, "Head", 10, 6))
                continue
            if P.get("plainHoop"):
                # a plain hoop through the lobe, nothing hanging from it
                parts.append(ring_mesh(f"pendiente{sx}", (lobe[0] + sx * 0.0015, lobe[1] - 0.001, lobe[2] - 0.0022), (1, 0, 0), 0.0045, 0.0006,
                                       ec, "Head", 16, 5))
                continue
            parts.append(ring_mesh(f"pendiente{sx}", (lobe[0] + sx * 0.001, lobe[1], lobe[2] - 0.0005), (1, 0, 0), 0.0022, 0.0005,
                                   ec, "Head", 12, 4))
            parts.append(ring_mesh(f"gota{sx}", (lobe[0] + sx * 0.001, lobe[1], lobe[2] - 0.0062), (0, 0, 1), 0.0004, 0.0016,
                                   ec, "Head", 10, 6))
    return parts


def dress(body, P):
    """Every garment on the body; the skin they hide is removed."""
    W = vgroup_weights(body)
    co = np.array([tuple(v.co) for v in body.data.vertices])
    bvh = body_bvh(body)
    parts = []
    hidden = np.zeros(len(co), bool)
    if P.get("top"):
        o, h = build_loose_top(body, W, co, P) if P.get("looseTop") else build_top(body, W, co, bvh, P)
        parts.append(o)
        hidden |= h
    if P.get("shorts"):
        o, h = build_shorts(body, W, co, bvh, P)
        parts.append(o)
        hidden |= h
    if P.get("tee"):
        o, h = build_tee(body, W, co, bvh, P)
        parts.append(o)
        hidden |= h
        parts += [bpy.data.objects[n] for n in o.get("encima", [])]
    if (P.get("tee") or {}).get("print"):
        parts += build_print(o, P)
    if (P.get("tee") or {}).get("hood"):
        parts += build_hood(body, o, P)
    if (P.get("tee") or {}).get("collar"):
        parts += build_collar(body, o, P)
    if (P.get("tee") or {}).get("polo"):
        parts += build_polo(body, o, P)
    if (P.get("tee") or {}).get("suit"):
        parts += build_suit(body, o, P)
    if P.get("bag"):
        parts += build_bag(body, [q for q in parts if q.name.startswith(("camiseta", "pantal"))][::-1], P)
    if P.get("necklace"):
        parts.append(build_necklace(body, [q for q in parts if q.name.startswith("camiseta")], P))
    for nk in P.get("necklaces", []):                    # more strands: each one a necklace of its own
        parts.append(build_necklace(body, [q for q in parts if q.name.startswith("camiseta")], dict(P, necklace=nk)))
    if P.get("charms"):
        parts += build_charms(co, W, P)
    if P.get("skirt"):
        o, h = (build_layered_skirt if P["skirt"].get("layered") else build_skirt)(body, W, co, P)
        parts.append(o)
        hidden |= h
    if P.get("shawl"):
        parts.append(build_shawl(body, W, co, bvh, P))
    if P.get("boots"):
        o, h = build_boots(body, W, co, bvh, P)
        parts += o
        hidden |= h
    elif P.get("shoes"):
        o, h = build_shoes(body, W, co, bvh, P)
        parts.append(o)
        hidden |= h
    parts += build_extras(body, W, co, P)
    # remove the hidden skin
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(body.data)
    bm.verts.ensure_lookup_table()
    gone = [f for f in bm.faces if all(hidden[v.index] for v in f.verts)]
    bmesh.ops.delete(bm, geom=gone, context="FACES")
    bm.to_mesh(body.data)
    bm.free()
    body.data.update()
    # lighter for the web: the body away from the face, and the dense shoes, lose faces (the head keeps them)
    body["decimar"] = P.get("bodyDecimate", 0.45)
    for o in [body] + parts:
        r = o.get("decimar")
        if not r:
            continue
        m = o.modifiers.new("decimar", "DECIMATE")
        m.ratio = r
        if o is body:
            m.vertex_group = "Head"
            m.invert_vertex_group = True
            m.vertex_group_factor = 1.0
        select_only([o], o)
        bpy.ops.object.modifier_apply(modifier=m.name)
    return parts


# ── People ─────────────────────────────────────────────────────────────────────────────────────────────────────────
# Outfits from other photos, kept to dress them again: the same keys as in PERSONAS.
OTRAS_ROPAS = {
    "amykhuz": {"polo": dict(
                    tee=dict(color=0x151c33, rough=0.85, vneck=1.456, vslope=1.15, neckBack=1.508, sleeve=1.265, hem=0.895, ease=0.012, polo=dict(smooth=9, buttons=(1.440, 1.380))),
                    shorts=dict(color=0x18191d, hem=0.075, flare=0.012, notch=0.0), shoes=0x2a2a2e, bodyDecimate=0.65,
                    bracelets=[("Right", "pulsera-reloj", 0.034, 0x15161a)],
                    bag=dict(camo=(0x1a1614, 0x2c2a20, 0x4a3a2c, 0x5e4a38)),)},
}

PERSONAS = {
    "adaguchi": dict(base="hombre", src="adaguchi.png", armX=0.235, skin=0xd29a78, eyes=0x343c28, eyeTex=True, robust=0.015, eyeScale=0.97, eyeBack=0.0003, lidsOver=True,
                     gazeUp=4.0, smile=0.9, lipCurve=0.0042, lipW=0.034, lipUp=0.0052, lipLo=0.0080, lipColor=0xa8605a, lipAlpha=0.45, seam=0.0, fold=0.10, foldOut=0.014, foldDown=0.0, blush=0.26, blushColor=0xc86a58,
                     browColor=0x473226, browArch=0.82, browPeak=1.4, browY=0.0178, browTail=0.0030, browMid=True, browThick=0.0029, browIn=0.0150, browOut=0.0595, browFade=0.008, browNoise=0.2, browAlpha=0.8, lashW=0.0021, irisDeg=30, eyeWhite=(0.76, 0.71, 0.67), lowerFace=0.0125, scalpSoft=0.004, pupilDeg=10.5, lashOut=0.25, stubble=0.07,
                     hair="rizado", hairColor=0x443122, curls=640, curlTidy=0.45, curlFlat=0.75, curlDiag=0.072, curlSweep=True, curlSeed=5, sideLocks=560, capTuck=0.035, curlDiagX=(-0.066, -0.030), hairSide=-0.008, hairSideAt=0.82, hairVol=0.038, crop=0.0075, curlLow=1.696, curlSide=-0.75, curlStop=1.682,
                     hairline=[(0.0, 1.748), (0.25, 1.747), (0.42, 1.742), (0.53, 1.730), (0.64, 1.710), (0.76, 1.688), (0.88, 1.669), (1.0, 1.655), (1.10, 1.632),
                               (1.20, 1.632), (1.28, 1.662), (1.48, 1.668), (1.62, 1.635), (1.85, 1.590), (2.1, 1.572), (3.1416, 1.568)],
                     tee=dict(color=0x17191f, vneck=1.335, vslope=2.1, neckBack=1.520, armhole=0.186, ease=0.014, hem=0.89, hood=dict(drop=1.31, lapel=0.35), waistcoat=dict(color=0x303036)),
                     shorts=dict(color=0x1d1d21, hem=0.075, flare=0.014, notch=0.0), shoes=0x2a2a2e, bodyDecimate=0.65,
                     necklace=dict(low=1.362, half=0.066, under=True, r=0.0022, pow=1.6, beads=(0x2a262c, 0x9a98a4)),
                     charms={1: [("cubo", 0.0042, 0x141318), ("aro-frente", 0.0078, 0x8e8c92), ("pluma-frente", 0.018, 0x4a444c)]},
                     face=[
                         # a full face: a broad forehead, round cheeks, and a soft jaw that narrows to a round chin
                         ("scale", "jaw", (0.05, 0.08, 0.045), (0.95, 1.0, 1.0), (-0.062, 0, 0)),
                         ("move", "eye", (0.022, 0.05, 0.026), (0.0035, 0, 0), (0.030, 0.02, 0.042)),
                         ("move", "jaw", (0.026, 0.045, 0.030), (0.0030, -0.003, 0.0)),
                         ("move", "jaw", (0.028, 0.045, 0.018), (-0.0085, 0, 0), (-0.006, -0.01, -0.026)),
                         ("move", "cheek", (0.018, 0.03, 0.018), (0.0035, -0.0060, 0.0010), (0.004, 0, -0.008)),
                         ("scale", "chin", (0.03, 0.03, 0.02), (1.0, 1.0, 1.0)),
                         ("move", "chin", (0.024, 0.02, 0.014), (0, -0.0020, -0.006)),
                         ("move", "chin", (0.014, 0.03, 0.013), (0.0035, 0, -0.0015), (0.030, 0.012, 0.0)),
                         # a wide nose: broad bridge, round tip, full wings
                         ("move", "ala", (0.007, 0.012, 0.008), (0.0006, -0.0008, 0.0004)),
                         ("scale", "nose_tip", (0.011, 0.012, 0.009), (1.08, 1.0, 1.05), (0, 0.004, 0)),
                         ("move", "bridge", (0.008, 0.02, 0.014), (0, -0.0012, 0)),
                         # a closed smile: the corners out and up, the cheeks lifted beside them
                         ("scale", "mouth", (0.036, 0.02, 0.012), (0.90, 1.0, 1.0)),
                         ("move", "corner", (0.010, 0.014, 0.008), (0.0035, 0.0028, 0.0060)),
                         ("move", "corner", (0.012, 0.015, 0.012), (0.0020, -0.0038, 0.0032), (0.013, 0, 0.014)),
                         # almond eyes, a little narrowed by the smile
                         ("move", "eye", (0.012, 0.02, 0.004), (0, -0.0012, 0.0034), (0, -0.01, -0.0105)),
                         ("move", "eye", (0.013, 0.02, 0.004), (0, -0.0010, -0.0020), (0, -0.008, 0.0085)),
                         # their outer corners lower than the inner ones, the upper lid highest towards the nose
                         ("move", "eye", (0.0065, 0.02, 0.007), (0, -0.0004, -0.0012), (0.0145, 0, 0.001)),
                         ("move", "eye", (0.0055, 0.02, 0.006), (0, 0, 0.0003), (-0.0135, 0, 0)),
                         ("move", "eye", (0.0060, 0.02, 0.004), (0, 0, 0.0006), (-0.004, -0.008, 0.0070)),
                         ("move", "eye", (0.0060, 0.02, 0.005), (0, 0, -0.0003), (0.0090, -0.004, 0.0060)),
                     ]),
    "alicita": dict(base="mujer", src="alicia.jpg", armX=0.23, skin=0xe5ab92, eyes=0x2e1f16, eyeScale=0.96, eyeBack=0.0004, lidsOver=True, eyeTex=True,
                    gazeUp=4.0, smile=1.0, teeth=(0.0034, 0.0078), openW=0.040, slitZ=1.5745, lowerFace=0.0100, mouthR=0.058, bagW=0.039, smileCurve=0.0078, teethColor=0xe8e0d0, irisDeg=31, teethW=0.0315, lipUp=0.0048, lipLo=0.0078,
                    browColor=0x241813, browArch=1.5, browPeak=1.25, browInner=0.0030, browThick=0.0030, browMid=True, browFade=0.009, browIn=0.0150, browOut=0.0600, browTail=0.0078, browNoise=0.25, browSoft=0.0015, browAlpha=0.72, lashW=0.0012,
                    lipColor=0xb4606a, blush=0.36, blushR=0.023, rosy=0.16, blushColor=0xd86a6a, fold=0.10, foldOut=0.014, bodyDecimate=0,
                    hair="largo", hairColor=0x1a1413, hairEnd=1.16, hairVol=0.009, headband=dict(color=0x0c0c0e, reach=1.50), sideburn=dict(**{"from": 0.80, "to": 1.12}, low=1.616, n=34), combed=True, swept=dict(to=1.10), locks=0.0011, hairOff=0.036, hairFall=0.04, scalpSoft=0.012,
                    # combed back off a high, rounded forehead, behind the ears
                    hairline=[(0.0, 1.729), (0.20, 1.727), (0.36, 1.722), (0.50, 1.711), (0.62, 1.692), (0.72, 1.668), (0.84, 1.650), (0.98, 1.645), (1.07, 1.645),
                              (1.16, 1.648), (1.25, 1.655), (1.48, 1.654), (1.62, 1.625), (1.80, 1.590), (2.2, 1.565), (3.1416, 1.555)],
                    # a black rain jacket with a hood, over a black jumper, over a lime green T-shirt
                    tee=dict(color=0x17181b, rough=0.60, vneck=1.300, vslope=2.0, neckBack=1.542, sleeve=0.918, hem=0.885, ease=0.007, slope=0.05, sleeveEase=0.45, decimate=0.6,
                             jacket=dict(quilt=0.075, puff=0.0014, color2=0x17181b, rough2=0.60, label=0xc8ccd2,
                                         under=[dict(color=0xa6cc1e, neck=1.350, slope=1.75, halfW=0.096), dict(color=0x1d1d20, neck=1.330, slope=1.75, halfW=0.096)]),
                             hood=dict(drop=1.335, lapel=0.55, puff=0.014, zip=0xb8bcc4)),
                    shorts=dict(color=0x2a2a30, hem=0.075, flare=0.010, notch=0.0), shoes=0x2a2a2e,
                    charms={1: [("aro", 0.0040, 0xc8ccd4), ("pluma-frente", 0.013, 0xc8ccd4)], -1: [("aro", 0.0040, 0xc8ccd4), ("pluma-frente", 0.013, 0xc8ccd4)]},
                    face=[
                        # an oval face with full, high cheeks and a small rounded chin, a little long
                        ("move", "jaw", (0.026, 0.045, 0.03), (-0.0005, -0.002, 0.0)),
                        ("move", "cheek", (0.018, 0.03, 0.016), (0.0055, -0.0075, 0.003)),
                        ("move", "chin", (0.018, 0.02, 0.015), (0, -0.001, -0.005)),
                        # a straight nose with a soft round tip
                        ("move", "bridge", (0.007, 0.02, 0.014), (0, -0.0022, 0), (0, 0, -0.006)),
                        ("scale", "nose_tip", (0.011, 0.012, 0.009), (1.05, 1.0, 1.0), (0, 0.004, 0)),
                        # a wide, open smile that lifts the cheeks
                        ("scale", "mouth", (0.042, 0.025, 0.016), (1.24, 1.0, 1.0)),
                        ("move", "mouth", (0.020, 0.012, 0.005), (0, 0.0022, -0.0008), (0, 0, 0.008)),   # (the upper lip, stretched thin)
                        ("move", "corner", (0.009, 0.013, 0.008), (0.003, 0.004, 0.006)),
                        ("move", "corner", (0.012, 0.015, 0.012), (0.002, -0.0012, 0.003), (0.013, 0, 0.014)),
                        # small eyes, narrowed by the smile
                        ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0014, 0.0064), (0, -0.01, -0.0108)),
                        ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0008, -0.0016), (0, -0.008, 0.0085)),
                    ]),
    "amykhuz": dict(base="hombre", src="amahuz_karen.jpg (derecha)", armX=0.235, muscle=-0.006, skin=0xc88f6f, eyes=0x3a2418, eyeTex=True, eyeScale=0.97, eyeBack=0.0009, lidsOver=True,
                    lowerFace=0.0138, neckSlim=0.15, gazeUp=4.0, smile=0.4, lipCurve=0.0030, lipW=0.0310, lipUp=0.0066, lipLo=0.0084, lipColor=0xb4625c, lipAlpha=0.48, seam=0.0, blush=0.16, blushColor=0xc06a54,
                    # straight brows, thick and dark at the inner end
                    browColor=0x1f1510, browArch=0.95, browPeak=1.75, browInner=-0.0010, browY=0.0164, browTail=0.0026, browThick=0.0040, browIn=0.0185, browOut=0.0600, browFade=0.011, browSoft=0.0022, browHairs=0.20, browNoise=0.2, browAlpha=0.92, lashW=0.0024, lashOut=0.25, irisDeg=35, eyeWhite=(0.80, 0.75, 0.71), pupilDeg=12,
                    moustache=0.28, moustY=0.0130, stubble=0.05,
                    hair="corto", hairColor=0x1a120e, short=dict(part=0.012, top=0.036, side=0.028, front=0.004, tuck=0.040, partDip=0.10, cap=0.30),
                    wavy=dict(rows=14, strands=12, strandsUnder=8, loose=0.028, locks=dict(back=11, right=22, left=20, top=11, topLeft=5, born=9, loose1=4),
                              right=[[(14, 64, 12), (5, 54, 32), (-8, 43, 35), (-21, 32, 30), (-34, 20, 23), (-46, 5, 16), (-56, -10, 10)],
                                     [(16, 74, 16), (0, 66, 36), (-22, 54, 40), (-40, 38, 36), (-53, 20, 30), (-62, -3, 23), (-68, -20, 13)],
                                     [(18, 82, 20), (-12, 76, 38), (-42, 64, 42), (-64, 44, 38), (-78, 19, 33), (-85, -6, 27), (-88, -27, 15)],
                                     [(9, 86, 24), (-40, 82, 38), (-80, 66, 41), (-102, 42, 38), (-110, 16, 34), (-114, -10, 28), (-118, -44, 14)],
                                     [(60, 88, 26), (-120, 82, 38), (-132, 60, 39), (-140, 34, 35), (-144, 6, 29), (-146, -24, 22), (-148, -58, 13)]],
                              left=[[(16, 62, 12), (20, 55, 28), (26, 46, 31), (31, 35, 28), (37, 20, 22), (44, 3, 16), (53, -12, 10)],
                                    [(16, 74, 16), (24, 66, 34), (36, 54, 38), (49, 38, 34), (60, 19, 28), (67, -4, 22), (73, -22, 13)],
                                    [(18, 82, 20), (34, 76, 37), (56, 62, 40), (72, 42, 37), (83, 17, 32), (88, -8, 27), (90, -28, 15)],
                                    [(11, 86, 24), (55, 81, 37), (86, 64, 40), (104, 41, 37), (111, 15, 33), (115, -11, 28), (119, -45, 14)],
                                    [(-60, 88, 26), (120, 82, 38), (132, 60, 39), (140, 34, 35), (144, 6, 29), (146, -24, 22), (148, -58, 13)]],
                              top=[[(205, 74, 30), (-70, 84, 40), (-34, 72, 44), (-28, 59, 44), (-34, 45, 39), (-43, 30, 31), (-50, 14, 21)],
                                   [(190, 74, 30), (-30, 86, 41), (-8, 74, 45), (-7, 61, 46), (-17, 48, 42), (-30, 34, 35), (-43, 19, 25)],
                                   [(172, 74, 30), (20, 86, 41), (8, 74, 45), (6, 60, 46), (-3, 49, 42), (-16, 37, 36), (-31, 24, 26)]],
                              topLeft=[[(166, 74, 30), (50, 85, 40), (20, 73, 44), (15, 60, 43), (18, 49, 40), (25, 37, 34), (36, 20, 24)],
                                       [(155, 74, 30), (60, 84, 40), (26, 72, 43), (21, 59, 42), (21, 47, 38), (27, 34, 32), (37, 18, 22)]],
                              loose1=[[(4, 56, 44), (-6, 48, 48), (-15, 39, 45), (-22, 29, 38), (-25, 20, 29), (-26, 12, 20), (-29, 5, 12)],
                                      [(0, 56, 44), (-10, 48, 48), (-20, 38, 45), (-27, 27, 37), (-30, 17, 28), (-31, 8, 18), (-35, 0, 10)]],
                              born=[[(-26, 35, 1), (-27, 38, 12), (-29, 43, 23), (-34, 47, 31), (-42, 46, 35)],
                                    [(-8, 38, 1), (-8, 42, 14), (-10, 48, 27), (-16, 53, 37), (-28, 54, 41)],
                                    [(10, 38, 1), (11, 42, 14), (11, 48, 27), (6, 54, 37), (-6, 58, 42)],
                                    [(26, 33, 1), (27, 37, 12), (29, 43, 23), (35, 46, 30), (44, 44, 33)]],
                              back=[[(150, 87, 22), (150, 70, 37), (150, 46, 37), (150, 20, 32), (152, -6, 26), (152, -32, 20), (152, -60, 12)],
                                    [(180, 87, 22), (180, 70, 37), (180, 46, 37), (180, 20, 32), (180, -6, 26), (180, -32, 20), (180, -60, 12)],
                                    [(210, 87, 22), (210, 70, 37), (210, 46, 37), (210, 20, 32), (208, -6, 26), (208, -32, 20), (208, -60, 12)]]),
                    scalpSoft=0.010,
                    hairline=[(0.0, 1.736), (0.20, 1.733), (0.35, 1.724), (0.50, 1.711), (0.65, 1.696), (0.78, 1.677), (0.88, 1.660), (0.98, 1.640), (1.12, 1.633),
                              (1.24, 1.645), (1.35, 1.662), (1.50, 1.664), (1.64, 1.632), (1.85, 1.590), (2.1, 1.572), (3.1416, 1.566)],
                    # a burgundy jacket with a fleece collar fallen open, over a grey T-shirt; wide grey trousers and black boots
                    tee=dict(color=0x5a253a, rough=0.88, vneck=1.405, vslope=1.10, neckBack=1.502, sleeve=0.918, hem=0.885, ease=0.016, slope=0.09, sleeveEase=1.0, wrist=0.012, decimate=0.6,
                             jacket=dict(yoke=0.3, quilt=0.11, puff=0.0012, color2=0x17181a, rough2=0.95, tag=(0.045, 1.215, 0x1d1c20), hemBand=0.026, pockets=((0.088, 1.115), (0.132, 0.975)), pocket=0x4e1f32,
                                         under=[dict(color=0xd8d8d6, neck=1.4790, slope=0.9, halfW=0.078), dict(color=0x2b3656, neck=1.4765, slope=0.9, halfW=0.078, step=0.0013), dict(color=0xa3a8ad, neck=1.4655, slope=0.9, halfW=0.078, step=0.0013)]),
                             collar=dict(color=0x5a253a, fleece=0xd2c3a4, high=0.058, wide=0.142, rise=0.040, back=0.012, strip=6, tuft=0.0004, hoodDrop=1.325, zip=0x8c7c62, tape=0x2c1820, pull=0x9c9fa4)),
                    shorts=dict(color=0x6d7076, hem=0.078, flare=0.024, notch=0.0), boots=dict(color=0x19191c, sole=0x29292c), bodyDecimate=0,
                    face=[
                        # an oval face, lean in the cheeks, its jaw round, no corners
                        ("move", "jaw", (0.022, 0.040, 0.018), (-0.0012, -0.0005, 0.0005), (0.004, 0.010, -0.002)),
                        ("move", "jaw", (0.020, 0.040, 0.012), (-0.0058, 0, 0.002), (-0.006, 0, -0.016)),
                        ("move", "cheek", (0.020, 0.030, 0.018), (0.0016, -0.0022, 0.0), (0.008, 0.006, -0.026)),
                        ("move", "cheek", (0.016, 0.024, 0.013), (0.0012, -0.0026, 0.0006), (0.002, 0, -0.006)),
                        # the whole face a little wider, from the cheekbones to the jaw
                        ("move", "cheek", (0.020, 0.045, 0.034), (0.0026, 0, 0), (0.026, 0.035, -0.014)),
                        # almond eyes, open and calm
                        ("move", "eye", (0.012, 0.02, 0.004), (0, -0.0008, 0.0016), (0, -0.01, -0.0105)),
                        ("move", "eye", (0.013, 0.02, 0.004), (0, -0.0006, -0.0018), (0, -0.008, 0.0085)),
                        ("move", "eye", (0.0050, 0.02, 0.005), (0.0018, 0, 0), (0.0145, 0, 0)),
                        ("move", "eye", (0.0050, 0.02, 0.005), (-0.0014, 0, -0.0004), (-0.0135, 0, 0)),
                        ("move", "cheek", (0.016, 0.02, 0.009), (0, -0.0022, 0.0), (-0.006, 0, 0.012)),
                        # a straight nose, its back wide and even, with a broad round tip and full wings
                        ("move", "bridge", (0.007, 0.02, 0.016), (0, -0.0016, 0), (0, 0, -0.006)),
                        ("move", "bridge", (0.006, 0.02, 0.016), (0.0016, -0.0010, 0), (0.008, 0.004, -0.014)),
                        ("scale", "nose_tip", (0.013, 0.014, 0.010), (1.14, 1.0, 1.04), (0, 0.004, 0)),
                        ("move", "nose_tip", (0.020, 0.030, 0.013), (0, 0.0012, -0.0022)),
                        ("move", "nose_tip", (0.006, 0.010, 0.006), (0.0010, -0.0012, -0.0002), (0.008, 0.004, 0)),
                        ("move", "ala", (0.007, 0.012, 0.008), (0.0012, -0.0008, 0.0002)),
                        # full lips at rest, the corners slightly up
                        ("scale", "mouth", (0.036, 0.02, 0.012), (1.0, 1.0, 1.10)),
                        ("move", "mouth", (0.040, 0.02, 0.010), (0, 0, 0.0026)),
                        # a broad, round chin
                        ("move", "chin", (0.020, 0.03, 0.014), (-0.0015, 0, 0), (0.034, 0.012, -0.004)),
                        ("move", "corner", (0.009, 0.014, 0.007), (0.0016, 0.0010, 0.0048)),
                    ]),
    "ducristin": dict(base="hombre", src="dukristy.png (traje) y semigod.jpg (informal)", armX=0.235, muscle=-0.011, skin=0xc88f6f, eyes=0x2a1c12, eyeTex=True, eyeScale=0.97, eyeBack=0.0006, lidsOver=True,
                      lowerFace=0.0130, gazeUp=4.0, smile=0.9, lipCurve=0.0046, lipW=0.0360, lipUp=0.0048, lipLo=0.0076, lipColor=0xa0605a, lipAlpha=0.40, seam=0.45, fold=0.17, crow=0.06, foldOut=0.016, foldDown=0.0, blush=0.16, blushColor=0xc06a54,
                      browColor=0x241a16, browArch=1.05, browPeak=0.95, browInner=-0.0008, browY=0.0160, browTail=0.0050, browThick=0.0040, browIn=0.0205, browOut=0.0580, browFade=0.010, browSoft=0.0022, browHairs=0.20, browNoise=0.2, browAlpha=0.85, lashW=0.0020, lashOut=0.2, irisDeg=33, eyeWhite=(0.80, 0.76, 0.73), pupilDeg=12, stubble=0.10,
                      # short hair, its front raised in a quiff and combed back, the sides back over the ears
                      hair="corto", hairColor=0x16130f, hairRough=0.40, short=dict(top=0.016, side=0.009, front=0.006, tuck=0.030, cap=0.30),
                      wavy=dict(amp=0.0005, wave=0.050, rows=9, strands=12, strandsUnder=7, loose=0.030, clump=0.0105, w=0.0026, root=0.12,
                                locks=dict(back=17, right=15, left=15, burnRight=4, burnLeft=4, top=24, born=24, front=19,
                                           looseTipsRightA=17, looseTipsLeftA=17, looseTipsRightB=17, looseTipsLeftB=17, looseTipsRightC=13, looseTipsLeftC=13, tipsBack=10, tipsNape=8, looseTipsFront=16, loose1=3),
                                looseTipsRightA=[[(-60, 60, 7), (-72, 62, 14), (-84, 62, 19), (-95, 61, 23), (-104, 59, 26)],
                                                 [(-60, 46, 7), (-72, 48, 14), (-84, 48, 19), (-95, 47, 23), (-104, 45, 26)],
                                                 [(-60, 32, 7), (-72, 34, 14), (-84, 34, 19), (-95, 33, 23), (-104, 31, 26)],
                                                 [(-60, 18, 7), (-72, 20, 14), (-84, 20, 19), (-95, 19, 23), (-104, 17, 26)]],
                                looseTipsLeftA=[[(60, 60, 7), (72, 62, 14), (84, 62, 19), (95, 61, 23), (104, 59, 26)],
                                                [(60, 46, 7), (72, 48, 14), (84, 48, 19), (95, 47, 23), (104, 45, 26)],
                                                [(60, 32, 7), (72, 34, 14), (84, 34, 19), (95, 33, 23), (104, 31, 26)],
                                                [(60, 18, 7), (72, 20, 14), (84, 20, 19), (95, 19, 23), (104, 17, 26)]],
                                looseTipsRightB=[[(-88, 62, 7), (-100, 63, 14), (-112, 62, 19), (-123, 59, 23), (-132, 56, 26)],
                                                 [(-88, 45, 7), (-100, 46, 14), (-112, 45, 19), (-123, 42, 23), (-132, 39, 26)],
                                                 [(-88, 28, 7), (-100, 29, 14), (-112, 28, 19), (-123, 25, 23), (-132, 22, 26)],
                                                 [(-88, 12, 7), (-100, 13, 14), (-112, 12, 19), (-123, 9, 23), (-132, 6, 26)]],
                                looseTipsLeftB=[[(88, 62, 7), (100, 63, 14), (112, 62, 19), (123, 59, 23), (132, 56, 26)],
                                                [(88, 45, 7), (100, 46, 14), (112, 45, 19), (123, 42, 23), (132, 39, 26)],
                                                [(88, 28, 7), (100, 29, 14), (112, 28, 19), (123, 25, 23), (132, 22, 26)],
                                                [(88, 12, 7), (100, 13, 14), (112, 12, 19), (123, 9, 23), (132, 6, 26)]],
                                looseTipsRightC=[[(-116, 58, 7), (-128, 58, 13), (-139, 55, 17), (-149, 51, 21), (-157, 46, 24)],
                                                 [(-116, 38, 7), (-128, 38, 13), (-139, 35, 17), (-149, 31, 21), (-157, 26, 24)],
                                                 [(-116, 18, 7), (-128, 18, 13), (-139, 15, 17), (-149, 11, 21), (-157, 6, 24)],
                                                 [(-116, -2, 7), (-128, -2, 13), (-139, -5, 17), (-149, -9, 21), (-157, -14, 24)]],
                                looseTipsLeftC=[[(116, 58, 7), (128, 58, 13), (139, 55, 17), (149, 51, 21), (157, 46, 24)],
                                                [(116, 38, 7), (128, 38, 13), (139, 35, 17), (149, 31, 21), (157, 26, 24)],
                                                [(116, 18, 7), (128, 18, 13), (139, 15, 17), (149, 11, 21), (157, 6, 24)],
                                                [(116, -2, 7), (128, -2, 13), (139, -5, 17), (149, -9, 21), (157, -14, 24)]],
                                tipsBack=[[(150, 48, 10), (150, 36, 17), (150, 24, 20), (150, 13, 22), (150, 3, 22)],
                                          [(170, 48, 10), (170, 36, 17), (170, 24, 20), (170, 13, 22), (170, 3, 22)],
                                          [(190, 48, 10), (190, 36, 17), (190, 24, 20), (190, 13, 22), (190, 3, 22)],
                                          [(210, 48, 10), (210, 36, 17), (210, 24, 20), (210, 13, 22), (210, 3, 22)]],
                                tipsNape=[[(145, 8, 8), (145, -4, 13), (145, -16, 16), (145, -27, 17), (145, -36, 17)],
                                          [(168, 8, 8), (168, -4, 13), (168, -16, 16), (168, -27, 17), (168, -36, 17)],
                                          [(192, 8, 8), (192, -4, 13), (192, -16, 16), (192, -27, 17), (192, -36, 17)],
                                          [(215, 8, 8), (215, -4, 13), (215, -16, 16), (215, -27, 17), (215, -36, 17)]],
                                looseTipsFront=[[(8, 66, 20), (22, 67, 27), (34, 66, 31), (43, 64, 33), (50, 62, 34)],
                                                [(14, 57, 20), (28, 58, 27), (40, 57, 31), (49, 55, 33), (56, 53, 34)],
                                                [(22, 49, 20), (36, 50, 27), (48, 49, 31), (57, 47, 33), (64, 45, 34)],
                                                [(31, 41, 20), (45, 42, 27), (57, 41, 31), (66, 39, 33), (73, 37, 34)]],
                                loose1=[[(-14, 62, 27), (-12, 57, 33), (-11, 52, 36), (-11, 48, 37), (-10, 45, 36)],
                                        [(12, 62, 27), (14, 57, 33), (15, 52, 36), (15, 48, 37), (16, 45, 36)],
                                        [(34, 62, 27), (36, 57, 33), (37, 52, 36), (37, 48, 37), (38, 45, 36)]],
                                born=[[(-46,28,1),(-48,33,5),(-52,41,11),(-60,51,16),(-74,62,18)],
                                       [(-24,35,1),(-24,39,6),(-25,46,15),(-28,55,24),(-34,66,24)],
                                       [(0,37,1),(1,41,7),(3,48,17),(7,57,27),(14,69,26)],
                                       [(24,35,1),(26,39,6),(29,46,15),(34,55,23),(44,66,23)],
                                       [(46,28,1),(48,33,5),(52,41,11),(60,51,16),(74,62,18)]],
                                front=[[(-42, 24, 1), (-36, 33, 12), (-26, 43, 20), (-14, 55, 22), (-6, 69, 18)],
                                       [(-22, 34, 1), (-14, 41, 19), (0, 49, 30), (19, 60, 32), (40, 73, 24)],
                                       [(0, 37, 1), (8, 43, 23), (22, 50, 35), (41, 60, 36), (63, 73, 27)],
                                       [(20, 35, 1), (30, 41, 22), (46, 49, 33), (67, 59, 33), (92, 71, 25)],
                                       [(40, 25, 1), (51, 34, 15), (68, 44, 24), (89, 55, 25), (114, 68, 19)]],
                                top=[[(-42, 50, 8), (-38, 61, 20), (-48, 71, 20), (-107, 74, 16), (-146, 68, 14)],
                                     [(-14, 57, 14), (-4, 69, 27), (-34, 82, 23), (-142, 78, 17), (-164, 66, 14)],
                                     [(16, 58, 18), (38, 71, 30), (96, 84, 25), (190, 80, 18), (182, 68, 14)],
                                     [(48, 55, 16), (72, 67, 26), (116, 79, 22), (168, 78, 17), (164, 66, 14)],
                                     [(68, 48, 8), (92, 59, 20), (128, 69, 20), (146, 72, 16), (148, 64, 14)]],
                                right=[[(-50, 44, 2), (-64, 54, 15), (-86, 58, 19), (-110, 52, 17), (-134, 42, 13)],
                                       [(-52, 36, 2), (-66, 42, 13), (-86, 42, 16), (-108, 37, 15), (-130, 26, 17)],
                                       [(-55, 24, 2), (-68, 27, 10), (-88, 25, 13), (-110, 18, 13), (-132, 5, 16)],
                                       [(-60, 14, 2), (-72, 15, 8), (-90, 12, 11), (-112, 4, 11), (-134, -11, 14)],
                                       [(-68, 10, 2), (-80, 8, 7), (-98, 2, 9), (-118, -9, 9), (-138, -22, 7)]],
                                left=[[(50, 44, 2), (64, 54, 15), (86, 58, 19), (110, 52, 17), (134, 42, 13)],
                                      [(52, 36, 2), (66, 42, 13), (86, 42, 16), (108, 37, 15), (130, 26, 17)],
                                      [(55, 24, 2), (68, 27, 10), (88, 25, 13), (110, 18, 13), (132, 5, 16)],
                                      [(60, 14, 2), (72, 15, 8), (90, 12, 11), (112, 4, 11), (134, -11, 14)],
                                      [(68, 10, 2), (80, 8, 7), (98, 2, 9), (118, -9, 9), (138, -22, 7)]],
                                burnRight=[[(-54, 20, 2), (-56, 12, 5), (-58, 3, 5), (-60, -6, 4), (-62, -13, 2)],
                                           [(-68, 18, 3), (-69, 10, 6), (-70, 2, 6), (-70, -6, 4), (-70, -12, 2)]],
                                burnLeft=[[(54, 20, 2), (56, 12, 5), (58, 3, 5), (60, -6, 4), (62, -13, 2)],
                                          [(68, 18, 3), (69, 10, 6), (70, 2, 6), (70, -6, 4), (70, -12, 2)]],
                                back=[[(118, 72, 14), (118, 50, 16), (118, 26, 15), (118, 2, 12), (118, -24, 8), (118, -44, 2)],
                                      [(140, 72, 14), (140, 50, 16), (140, 26, 15), (140, 2, 12), (140, -24, 8), (140, -44, 2)],
                                      [(160, 72, 14), (160, 50, 16), (160, 26, 15), (160, 2, 12), (160, -24, 8), (160, -44, 2)],
                                      [(180, 72, 14), (180, 50, 16), (180, 26, 15), (180, 2, 12), (180, -24, 8), (180, -44, 2)],
                                      [(200, 72, 14), (200, 50, 16), (200, 26, 15), (200, 2, 12), (200, -24, 8), (200, -44, 2)],
                                      [(220, 72, 14), (220, 50, 16), (220, 26, 15), (220, 2, 12), (220, -24, 8), (220, -44, 2)],
                                      [(242, 72, 14), (242, 50, 16), (242, 26, 15), (242, 2, 12), (242, -24, 8), (242, -44, 2)]]),
                      scalpSoft=0.006,
                      hairline=[(0.0, 1.732), (0.25, 1.731), (0.45, 1.727), (0.60, 1.719), (0.75, 1.702), (0.87, 1.672), (0.96, 1.638), (1.12, 1.626),
                                (1.24, 1.645), (1.35, 1.662), (1.50, 1.664), (1.64, 1.632), (1.85, 1.590), (2.1, 1.574), (3.1416, 1.566)],
                      # a navy suit, a white shirt and a light blue tie
                      tee=dict(color=0x1c2233, rough=0.80, vneck=1.200, vslope=3.3, neckBack=1.520, sleeve=0.928, hem=0.845, ease=0.010, slope=0.07, sleeveEase=0.5, straightSleeve=0.9, crease=0.25, wrist=0.012, decimate=0.6,
                               jacket=dict(yoke=0.3, quilt=0.11, puff=0.0, color2=0x1c2233, rough2=0.80, under=dict(color=0xf2f3f5, neck=1.490, slope=0.9, halfW=0.100)),
                               suit=dict(tie=0x4f94cf, shirt=0xf2f3f5)),
                      shorts=dict(color=0x1c2233, hem=0.070, flare=0.010, notch=0.0), boots=dict(color=0x141416, sole=0x1c1c1e), bodyDecimate=0,
                      face=[
                          # a broad face: wide cheekbones, full cheeks and a strong round jaw
                          ("scale", "jaw", (0.05, 0.08, 0.045), (0.97, 1.0, 1.0), (-0.062, 0, 0)),
                          ("move", "eye", (0.022, 0.05, 0.026), (0.0030, 0, 0), (0.030, 0.02, 0.042)),
                          ("move", "jaw", (0.026, 0.045, 0.030), (0.0030, -0.003, 0.0)),
                          ("move", "jaw", (0.026, 0.045, 0.018), (-0.0050, 0, 0), (-0.006, -0.01, -0.024)),
                          ("move", "cheek", (0.020, 0.03, 0.022), (0.0025, -0.0045, -0.0010), (0.006, 0, -0.016)),
                          ("move", "chin", (0.022, 0.02, 0.014), (0, -0.0016, -0.002)),
                          # a strong nose: a high back, a big rounded tip that looks down and full wings
                          ("move", "bridge", (0.008, 0.02, 0.016), (0, -0.0036, 0), (0, 0, -0.010)),
                          ("move", "bridge", (0.006, 0.02, 0.016), (0.0014, -0.0010, 0), (0.008, 0.004, -0.014)),
                          ("move", "nose_tip", (0.016, 0.022, 0.012), (0, -0.0036, -0.0032)),
                          ("scale", "nose_tip", (0.013, 0.014, 0.010), (1.14, 1.0, 1.08), (0, 0.004, 0)),
                          ("move", "ala", (0.007, 0.012, 0.008), (0.0014, -0.0010, -0.0004)),
                          # a straight, thin mouth with a closed, cheerful smile that lifts the cheeks
                          ("scale", "mouth", (0.036, 0.02, 0.012), (1.0, 1.0, 1.04)),
                          ("move", "mouth", (0.040, 0.02, 0.010), (0, 0, 0.0030)),
                          ("move", "corner", (0.010, 0.014, 0.008), (0.0030, 0.0026, 0.0058)),
                          ("move", "corner", (0.012, 0.015, 0.012), (0.0020, -0.0034, 0.0032), (0.013, 0, 0.014)),
                          ("move", "cheek", (0.016, 0.025, 0.011), (0.0015, -0.0040, 0.0030), (-0.002, 0, 0.002)),
                          # narrow eyes under a heavy upper lid
                          ("move", "eye", (0.013, 0.02, 0.004), (0, -0.0014, 0.0026), (0, -0.01, -0.0105)),
                          ("move", "eye", (0.014, 0.02, 0.004), (0, -0.0014, -0.0024), (0, -0.008, 0.0085)),
                          # long, their outer corners lower than the inner ones, the upper lid highest towards the nose
                          ("move", "eye", (0.0065, 0.02, 0.007), (0.0026, 0.0004, -0.0034), (0.0145, 0, 0.001)),
                          ("move", "eye", (0.0060, 0.02, 0.004), (0, 0, 0.0012), (-0.004, -0.008, 0.0070)),
                          ("move", "eye", (0.0045, 0.02, 0.005), (0.0012, 0, 0), (-0.0140, 0, 0)),
                      ]),
    "andrea": dict(base="hombre", src="andrea.jpg", armX=0.235, skin=0xdfac86, eyes=0x7d5a38, muscle=0.006, eyeScale=0.97, eyeBack=0.0003, lidsOver=True, eyeTex=True,
                   gazeUp=5.0, smile=1.0, teeth=(0.0040, 0.0082), openW=0.042, teethW=0.037, mouthR=0.062, bagW=0.042, slitZ=1.582, smileCurve=0.0062, lipW=0.041, lipUp=0.0062, lipLo=0.0085,
                   lipColor=0xa5605c, lipAlpha=0.34, fold=0.17, foldOut=0.020, foldDown=0.003, crow=0.13, stubble=0.24, teethColor=0xe2d8c6, blush=0.10,
                   # heavy, straight brows, close over the eyes
                   browColor=0x38261c, browArch=0.85, browPeak=1.5, browY=0.0140, browThick=0.0036, browIn=0.0120, browFade=0.010, browInner=-0.0016, browNoise=0.3, lashW=0.0027, irisDeg=37,
                   hair="rizado", hairColor=0x553c2c, curls=760, curlTidy=0.8, ringlets=[(0.012, 1.738, 1.694, 0.0066), (0.015, 1.738, 1.700, 0.0058), (0.009, 1.738, 1.703, 0.0050)], hairVol=0.030, crop=0.0055, curlLow=1.708, curlSide=-0.45, curlStop=1.700,
                   hairline=[(0.0, 1.716), (0.30, 1.718), (0.50, 1.716), (0.70, 1.700), (0.85, 1.680), (1.0, 1.655), (1.10, 1.630),
                             (1.20, 1.632), (1.28, 1.662), (1.48, 1.668), (1.62, 1.635), (1.85, 1.590), (2.1, 1.572), (3.1416, 1.568)],
                   tee=dict(color=0x1a1c21, neckFront=1.490, neckBack=1.535), shorts=dict(color=0x141519), shoes=0x2a2a2e, bodyDecimate=0.65,
                   bracelets=[("Right", "planetas", 0.030, 0), ("Left", "reloj", 0.036, 0x17181a)],
                   # (the photos hide the rings: which fingers and which stones is a guess)
                   rings=[("Right", 0, 0xb9bcc2, 0x14151a), ("Right", 2, 0xb9bcc2, 0x2f8f8a), ("Left", 0, 0xb9bcc2, 0x2a4a9a), ("Left", 2, 0xb9bcc2, 0x8a1f26)], necklace=dict(low=1.335),
                   charms={1: "sol", -1: "luna"},
                   face=[
                       # laughing eyes: two arches, the lower lid pushed up in the middle and the corners down
                       ("move", "eye", (0.0110, 0.02, 0.0045), (0, -0.0020, 0.0074), (0, -0.01, -0.0105)),
                       ("move", "eye", (0.016, 0.02, 0.004), (0, -0.0010, -0.0007), (0, -0.008, 0.0085)),
                       ("move", "eye", (0.0060, 0.02, 0.006), (0, -0.0004, -0.0044), (0.0150, 0, 0.001)),
                       ("move", "eye", (0.0050, 0.02, 0.005), (0, 0, -0.0016), (-0.0135, 0, 0.0)),
                       ("move", "brow", (0.018, 0.02, 0.007), (0, -0.0015, -0.0020)),
                       ("move", "cheek", (0.014, 0.025, 0.011), (0.002, -0.0078, 0.0045), (-0.002, 0, 0.003)),
                       # the grin: the whole mouth stretched sideways, the apples of the cheeks pushed up under the eyes
                       ("scale", "mouth", (0.046, 0.03, 0.018), (1.22, 1.0, 1.0), (0, 0, -0.003)),
                       ("move", "cheek", (0.016, 0.03, 0.010), (0.0035, -0.0040, 0.0040), (0.004, 0, 0.004)),
                       # the folds beside the mouth
                       ("move", "corner", (0.009, 0.02, 0.012), (0, 0.0016, 0), (0.018, 0, 0.012)),
                       ("move", "corner", (0.016, 0.018, 0.014), (0.003, 0.0030, 0.0012)),
                       # a straight nose, its bridge slim and high, with a round, full tip that looks forward and arched wings
                       ("move", "bridge", (0.007, 0.02, 0.014), (0, -0.0034, 0), (0, 0, -0.004)),
                       ("move", "bridge", (0.006, 0.02, 0.012), (-0.0016, 0, 0), (0.009, 0.004, -0.012)),
                       ("move", "nose_tip", (0.011, 0.014, 0.008), (0, -0.0046, 0.0010), (0, 0, 0.002)),
                       ("scale", "nose_tip", (0.010, 0.012, 0.009), (1.10, 1.0, 1.12), (0, 0.004, 0)),
                       ("move", "ala", (0.006, 0.010, 0.006), (-0.0012, 0.0005, 0.0012), (0, 0, 0.003)),
                       # a strong square jaw and a broad chin
                       ("move", "jaw", (0.022, 0.04, 0.020), (-0.0035, -0.001, -0.003)),
                       ("scale", "chin", (0.03, 0.03, 0.02), (1.08, 1.0, 1.0)),
                       ("move", "chin", (0.018, 0.02, 0.013), (0, -0.0025, -0.005)),
                   ]),
    "irosene": dict(base="mujer", src="irosene 2.jpg", armX=0.24, robust=0.070, muscle=-0.004, shoulderDrop=0.050, shoulderBelow=0.13, armDrop=0.015, skin=0xefc6b0, eyes=0x8597a0, eyeTex=True, eyeScale=0.92, eyeBack=0.0004, lidsOver=True,
                     lowerFace=0.0015, gazeUp=4.0, smile=0.55, teeth=(0.0030, 0.0060), teethLow=0.0010, openW=0.034, teethW=0.0330, mouthR=0.056, bagW=0.039, slitZ=1.5730, smileCurve=0.0075, lipW=0.024, lipUp=0.0060, lipLo=0.0085, teethColor=0xe4d9c0, irisDeg=33, eyeWhite=(0.78, 0.73, 0.68), charmOut=0.013,
                     browColor=0x9a8466, browArch=1.0, browPeak=1.2, browY=0.0175, browInner=0.0014, browThick=0.0030, browMid=True, browFade=0.010, browIn=0.0160, browOut=0.0650, browTail=0.0072, browNoise=0.12, browSoft=0.0018, browAlpha=0.68,
                     lashW=0.0028, lashOut=0.35, eyeShadow=0.0, lashColor=0x0c0a0a, lipColor=0xc8857f, lipAlpha=0.50, crow=0.45, blush=0.30, blushR=0.026, rosy=0.10, blushColor=0xe07a7a, fold=0.15, foldOut=0.014, bodyDecimate=0,
                     # long wavy hair, light blonde going grey, a fringe swept to one side over the forehead
                     hair="largo", hairColor=0xcfc0a0, hairRough=0.80, short=dict(top=0.006, side=0.008, front=0.0, tuck=0.030, cap=0.40, n=0), scalpSoft=0.010,
                     wavy=dict(amp=0.0045, wave=0.110, rows=18, strands=12, strandsUnder=7, clump=0.0150, w=0.0042, root=0.35, long=("rightFront", "rightSide", "rightBack", "leftFront", "leftSide", "leftBack", "sweep"),
                               locks=dict(rightFront=15, rightSide=14, rightBack=30, leftFront=15, leftSide=14, leftBack=30, sweep=20),
                                rightFront=[[(24, -88, 1718), (-3, -105, 1708), (-35, -101, 1697), (-61, -82, 1685), (-78, -56, 1676), (-87, -27, 1667), (-87, -40, 1600), (-90, -55, 1530), (-104, -85, 1450), (-112, -105, 1360), (-112, -112, 1270)],
                                            [(24, -68, 1740), (1, -93, 1727), (-33, -94, 1711), (-63, -75, 1694), (-81, -46, 1679), (-87, -12, 1667), (-87, -28, 1600), (-90, -43, 1530), (-104, -71, 1450), (-112, -91, 1360), (-112, -98, 1270)],
                                            [(24, -46, 1753), (10, -80, 1739), (-27, -91, 1722), (-62, -72, 1701), (-82, -37, 1682), (-87, 3, 1667), (-87, -16, 1600), (-90, -31, 1530), (-104, -57, 1450), (-112, -77, 1360), (-112, -84, 1270)]],
                                rightSide=[[(24, -36, 1757), (19, -73, 1743), (-15, -92, 1726), (-54, -81, 1704), (-79, -47, 1684), (-87, -6, 1667), (-106, -20, 1650), (-110, -16, 1600), (-110, -12, 1530), (-108, -22, 1445), (-112, -42, 1355), (-112, -52, 1270)],
                                           [(24, -30, 1758), (24, -68, 1744), (-10, -92, 1728), (-53, -81, 1706), (-80, -45, 1684), (-87, 0, 1667), (-106, -8, 1650), (-110, -4, 1600), (-110, 0, 1530), (-108, -10, 1445), (-112, -30, 1355), (-112, -40, 1270)],
                                           [(24, -24, 1759), (30, -63, 1745), (-4, -91, 1729), (-51, -83, 1707), (-80, -43, 1685), (-86, 6, 1667), (-106, 4, 1650), (-110, 8, 1600), (-110, 12, 1530), (-108, 2, 1445), (-112, -18, 1355), (-112, -28, 1270)]],
                                rightBack=[[(24, -24, 1759), (29, -63, 1745), (-5, -91, 1729), (-52, -81, 1707), (-81, -41, 1685), (-86, 9, 1667), (-92, 30, 1590), (-92, 55, 1520), (-92, 80, 1440), (-88, 90, 1350), (-86, 90, 1260)],
                                           [(24, 0, 1759), (36, 33, 1744), (18, 65, 1729), (-19, 78, 1710), (-57, 63, 1688), (-80, 31, 1668), (-84, 50, 1590), (-84, 67, 1520), (-84, 86, 1440), (-80, 90, 1350), (-80, 90, 1260)],
                                           [(24, 22, 1753), (22, 53, 1738), (3, 73, 1723), (-24, 79, 1705), (-50, 71, 1686), (-70, 51, 1668), (-72, 70, 1590), (-72, 79, 1520), (-72, 92, 1440), (-70, 90, 1350), (-70, 90, 1260)],
                                           [(24, 42, 1742), (17, 65, 1728), (1, 79, 1713), (-18, 84, 1698), (-38, 81, 1683), (-56, 70, 1669), (-58, 90, 1590), (-58, 91, 1520), (-58, 98, 1440), (-56, 90, 1350), (-56, 90, 1260)],
                                           [(24, 60, 1723), (16, 76, 1712), (4, 85, 1701), (-10, 89, 1691), (-25, 88, 1680), (-39, 84, 1670), (-42, 110, 1590), (-42, 103, 1520), (-42, 104, 1440), (-39, 90, 1350), (-39, 90, 1260)],
                                           [(24, 74, 1698), (18, 85, 1692), (9, 89, 1686), (0, 92, 1681), (-9, 93, 1675), (-18, 93, 1670), (-24, 130, 1590), (-24, 115, 1520), (-24, 110, 1440), (-20, 90, 1350), (-18, 90, 1260)],
                                           [(24, 84, 1662), (20, 90, 1664), (15, 92, 1666), (9, 94, 1667), (4, 95, 1669), (-2, 95, 1670), (-6, 150, 1590), (-6, 127, 1520), (-6, 116, 1440), (-2, 90, 1350), (-2, 90, 1260)]],
                                leftFront=[[(28, -88, 1718), (47, -86, 1705), (62, -76, 1694), (74, -61, 1684), (82, -45, 1675), (87, -27, 1667), (87, -40, 1600), (90, -55, 1530), (104, -85, 1450), (112, -105, 1360), (112, -112, 1270)],
                                           [(28, -68, 1740), (49, -71, 1722), (65, -63, 1706), (77, -48, 1691), (84, -31, 1679), (87, -12, 1667), (87, -28, 1600), (90, -43, 1530), (104, -71, 1450), (112, -91, 1360), (112, -98, 1270)],
                                           [(28, -46, 1753), (51, -53, 1733), (68, -46, 1714), (79, -32, 1697), (85, -15, 1682), (87, 3, 1667), (87, -16, 1600), (90, -31, 1530), (104, -57, 1450), (112, -77, 1360), (112, -84, 1270)]],
                                leftSide=[[(28, -36, 1757), (52, -44, 1736), (68, -40, 1717), (78, -31, 1699), (84, -19, 1683), (87, -6, 1667), (106, -20, 1650), (110, -16, 1600), (110, -12, 1530), (108, -22, 1445), (112, -42, 1355), (112, -52, 1270)],
                                          [(28, -30, 1758), (54, -37, 1738), (69, -32, 1718), (79, -23, 1700), (85, -12, 1683), (87, 0, 1667), (106, -8, 1650), (110, -4, 1600), (110, 0, 1530), (108, -10, 1445), (112, -30, 1355), (112, -40, 1270)],
                                          [(28, -24, 1759), (55, -28, 1739), (70, -23, 1719), (79, -15, 1701), (84, -5, 1684), (86, 6, 1667), (106, 4, 1650), (110, 8, 1600), (110, 12, 1530), (108, 2, 1445), (112, -18, 1355), (112, -28, 1270)]],
                                leftBack=[[(28, -24, 1759), (55, -28, 1739), (70, -22, 1719), (79, -13, 1701), (84, -2, 1684), (86, 9, 1667), (92, 30, 1590), (92, 55, 1520), (92, 80, 1440), (88, 90, 1350), (86, 90, 1260)],
                                          [(28, 0, 1759), (53, 12, 1739), (65, 19, 1720), (73, 24, 1702), (78, 28, 1685), (80, 31, 1668), (84, 50, 1590), (84, 67, 1520), (84, 86, 1440), (80, 90, 1350), (80, 90, 1260)],
                                          [(28, 22, 1753), (44, 38, 1734), (54, 46, 1717), (61, 50, 1700), (67, 52, 1684), (70, 51, 1668), (72, 70, 1590), (72, 79, 1520), (72, 92, 1440), (70, 90, 1350), (70, 90, 1260)],
                                          [(28, 42, 1742), (37, 56, 1725), (44, 63, 1710), (48, 67, 1696), (52, 70, 1682), (56, 70, 1669), (58, 90, 1590), (58, 91, 1520), (58, 98, 1440), (56, 90, 1350), (56, 90, 1260)],
                                          [(28, 60, 1723), (32, 70, 1711), (35, 75, 1700), (36, 79, 1689), (38, 82, 1679), (39, 84, 1670), (42, 110, 1590), (42, 103, 1520), (42, 104, 1440), (39, 90, 1350), (39, 90, 1260)],
                                          [(28, 74, 1698), (28, 82, 1692), (26, 85, 1686), (23, 88, 1680), (21, 90, 1675), (18, 93, 1670), (24, 130, 1590), (24, 115, 1520), (24, 110, 1440), (20, 90, 1350), (18, 90, 1260)],
                                          [(28, 84, 1662), (24, 89, 1664), (18, 91, 1666), (13, 93, 1667), (8, 94, 1669), (2, 95, 1670), (6, 150, 1590), (6, 127, 1520), (6, 116, 1440), (2, 90, 1350), (2, 90, 1260)]],
                                sweep=[[(24, -96, 1738), (0, -110, 1712), (-28, -112, 1688), (-52, -104, 1664), (-70, -88, 1640), (-82, -66, 1612), (-90, -56, 1580), (-96, -62, 1530), (-104, -82, 1450), (-112, -100, 1360), (-112, -108, 1270)],
                                       [(24, -99, 1742), (0, -113, 1716), (-28, -115, 1692), (-52, -107, 1668), (-70, -91, 1644), (-82, -69, 1616), (-90, -59, 1580), (-96, -65, 1530), (-104, -85, 1450), (-112, -103, 1360), (-112, -111, 1270)],
                                       [(24, -102, 1746), (0, -116, 1720), (-28, -118, 1696), (-52, -110, 1672), (-70, -94, 1648), (-82, -72, 1620), (-90, -62, 1580), (-96, -68, 1530), (-104, -88, 1450), (-112, -106, 1360), (-112, -114, 1270)],
                                       [(24, -105, 1750), (0, -119, 1724), (-28, -121, 1700), (-52, -113, 1676), (-70, -97, 1652), (-82, -75, 1624), (-90, -65, 1580), (-96, -71, 1530), (-104, -91, 1450), (-112, -109, 1360), (-112, -117, 1270)]]),
                     hairline=[(0.0, 1.722), (0.30, 1.712), (0.52, 1.700), (0.70, 1.678), (0.86, 1.650), (1.00, 1.640), (1.12, 1.630), (1.22, 1.575), (1.50, 1.565), (1.70, 1.575), (3.1416, 1.585)],
                     # a red alpaca-wool coat with a high collar over a cream wool jumper, light trousers and boots
                     tee=dict(color=0x9c2a2e, rough=0.98, vneck=1.405, vslope=1.10, neckBack=1.502, sleeve=0.918, hem=0.840, ease=0.022, slope=0.09, sleeveEase=1.0, wrist=0.012, decimate=0.6,
                              relief=dict(tile=0.05, strength=0.55, depth=3.0, swirls=10, seed=8),
                              jacket=dict(yoke=0.3, quilt=0.11, puff=0.0, color2=0x9c2a2e, rough2=0.98, hemBand=0.020, pockets=((0.090, 1.020), (0.130, 0.900)), pocket=0x8a2428,
                                          under=dict(color=0xeee3c8, neck=1.4790, slope=0.9, halfW=0.078)),
                              collar=dict(color=0x9c2a2e, high=0.062, zip=0x7a2024, tape=0x7a2024, pull=0xb8b0a0)),
                     shorts=dict(color=0xd9ccb0, hem=0.070, flare=0.012, notch=0.0), boots=dict(color=0x9a7652, sole=0x4a3a2c),
                     face=[
                         # a round, full face: wide cheeks, a soft jaw and a short round chin
                         ("scale", "jaw", (0.05, 0.08, 0.05), (1.07, 1.0, 1.0), (-0.062, 0, 0)),
                          ("move", "jaw", (0.026, 0.045, 0.024), (-0.0035, -0.002, 0.0), (-0.006, 0, -0.016)),
                         ("move", "jaw", (0.026, 0.045, 0.03), (0.0010, -0.003, 0.0)),
                         ("move", "cheek", (0.018, 0.03, 0.016), (0.0030, -0.0030, 0.0036)),
                         ("move", "cheek", (0.018, 0.03, 0.018), (0.0, -0.0008, -0.002), (0.008, 0.004, -0.026)),
                         ("scale", "chin", (0.024, 0.02, 0.016), (1.00, 1.0, 1.0)),
                          ("move", "chin", (0.026, 0.02, 0.018), (0, -0.0010, 0.0060)),
                         # the ears close to the head, under the hair
                         ("move", "jaw", (0.012, 0.022, 0.028), (-0.026, 0.008, 0.0), (0.030, 0.074, 0.066)),
                         # the forehead upright, its corners round
                         ("move", "bridge", (0.034, 0.05, 0.014), (0, -0.0040, 0.001), (0, 0.025, 0.080)),
                         # a straight nose with a round, full tip
                         ("move", "bridge", (0.007, 0.02, 0.014), (0, -0.0012, 0), (0, 0, -0.006)),
                         ("scale", "nose_tip", (0.012, 0.013, 0.009), (0.96, 1.0, 1.03), (0, 0.004, 0)),
                         ("move", "ala", (0.007, 0.012, 0.008), (-0.0008, -0.0004, 0)),
                          # narrow nostrils
                          ("move", "ala", (0.009, 0.012, 0.008), (-0.0014, 0, 0.0)),
                         # a wide, open smile that lifts the cheeks
                         ("scale", "mouth", (0.040, 0.025, 0.016), (0.97, 1.0, 1.0)),
                         ("move", "mouth", (0.020, 0.012, 0.005), (0, 0.0016, -0.0040), (0, 0, 0.004)),
                         ("move", "mouth", (0.018, 0.012, 0.006), (0, 0.0055, 0.0), (0, 0, -0.010)),
                         ("scale", "mouth", (0.016, 0.014, 0.006), (0.86, 1.0, 1.0), (0, 0, -0.010)),
                         ("move", "corner", (0.009, 0.013, 0.008), (0.0015, 0.003, 0.0045)),
                         ("move", "corner", (0.012, 0.015, 0.012), (0.001, -0.0006, 0.002), (0.013, 0, 0.014)),
                         # small almond eyes, narrowed by the smile
                          ("scale", "eye", (0.014, 0.02, 0.009), (0.97, 1.0, 1.0)),
                         ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0014, 0.0050), (0, -0.01, -0.0108)),
                         ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0036), (0, -0.008, 0.0085)),
                         ("move", "eye", (0.0060, 0.02, 0.006), (0.0026, 0, 0.0002), (0.0145, 0, 0.001)),
                     ]),
    "ivelyna": dict(base="mujer", src="ivelyna_malena.jpg (izquierda)", armX=0.23, robust=0.014, muscle=-0.008, shoulderDrop=0.035, armDrop=0.015, skin=0xc88f6f, eyes=0x2e1d12, eyeTex=True, eyeScale=0.97, eyeBack=0.0004, lidsOver=True,
                     lowerFace=0.0015, gazeUp=4.0, smile=0.40, teeth=(0.0001, 0.0001), teethHidden=True, smilePow=5, smileTilt=0.0032, teethLow=0.0010, openW=0.034, teethW=0.0330, mouthR=0.056, bagW=0.039, slitZ=1.5730, smileCurve=0.0085, lipW=0.024, lipUp=0.0060, lipLo=0.0085, teethColor=0xe4d9c0, irisDeg=33, eyeWhite=(0.78, 0.73, 0.68), charmOut=0.013,
                     browColor=0x1a1210, browArch=0.20, browPeak=1.2, browY=0.0240, browInner=0.0, browThick=0.0022, browMid=True, browFade=0.010, browIn=0.0160, browOut=0.0650, browTail=0.0020, browNoise=0.12, browSoft=0.0018, browAlpha=0.86,
                     lashW=0.0016, lashOut=0.20, eyeShadow=0.0, lashColor=0x0c0a0a, lipColor=0xb87872, lipAlpha=0.45, crow=0.0, blush=0.16, blushR=0.026, rosy=0.10, blushColor=0xe07a7a, fold=0.15, foldOut=0.014, bodyDecimate=0,
                     # long wavy black hair parted in the middle, falling over the shoulders and the chest
                     hair="largo", hairColor=0x141012, hairRough=0.62, short=dict(top=0.016, side=0.008, front=0.0, tuck=0.030, cap=0.40, n=0), scalpSoft=0.010,
                     wavy=dict(amp=0.0090, wave=0.090, rows=18, strands=13, strandsUnder=8, clump=0.0195, w=0.0042, root=0.35, long=("rightFront", "rightSide", "rightBack", "leftFront", "leftSide", "leftBack"),
                               locks=dict(rightFront=15, rightSide=14, rightBack=30, leftFront=15, leftSide=14, leftBack=30),
                                # (her right front lock crosses the edge of the brow and comes down over the cheekbone before it falls)
                                rightFront=[[(24, -88, 1718), (-3, -112, 1716), (-35, -106, 1694), (-56, -100, 1668), (-64, -106, 1645), (-66, -108, 1620), (-72, -96, 1595), (-86, -66, 1545), (-104, -85, 1450), (-112, -105, 1360), (-112, -112, 1270)],
                                            [(24, -68, 1740), (1, -93, 1727), (-33, -96, 1711), (-60, -84, 1690), (-74, -80, 1660), (-76, -84, 1625), (-80, -76, 1595), (-90, -52, 1540), (-104, -71, 1450), (-112, -91, 1360), (-112, -98, 1270)],
                                            [(24, -46, 1753), (10, -80, 1739), (-27, -91, 1722), (-62, -72, 1701), (-82, -37, 1682), (-87, 3, 1667), (-87, -16, 1600), (-90, -31, 1530), (-104, -57, 1450), (-112, -77, 1360), (-112, -84, 1270)]],
                                rightSide=[[(24, -36, 1757), (19, -73, 1743), (-15, -92, 1726), (-54, -81, 1704), (-79, -47, 1684), (-87, -6, 1667), (-106, -20, 1650), (-110, -16, 1600), (-110, -12, 1530), (-108, -22, 1445), (-112, -42, 1355), (-112, -52, 1270)],
                                           [(24, -30, 1758), (24, -68, 1744), (-10, -92, 1728), (-53, -81, 1706), (-80, -45, 1684), (-87, 0, 1667), (-106, -8, 1650), (-110, -4, 1600), (-110, 0, 1530), (-108, -10, 1445), (-112, -30, 1355), (-112, -40, 1270)],
                                           [(24, -24, 1759), (30, -63, 1745), (-4, -91, 1729), (-51, -83, 1707), (-80, -43, 1685), (-86, 6, 1667), (-106, 4, 1650), (-110, 8, 1600), (-110, 12, 1530), (-108, 2, 1445), (-112, -18, 1355), (-112, -28, 1270)]],
                                rightBack=[[(24, -24, 1759), (29, -63, 1745), (-5, -91, 1729), (-52, -81, 1707), (-81, -41, 1685), (-86, 9, 1667), (-92, 30, 1590), (-92, 55, 1520), (-92, 80, 1440), (-88, 90, 1350), (-86, 90, 1260)],
                                           [(24, 0, 1759), (36, 33, 1744), (18, 65, 1729), (-19, 78, 1710), (-57, 63, 1688), (-80, 31, 1668), (-84, 50, 1590), (-84, 67, 1520), (-84, 86, 1440), (-80, 90, 1350), (-80, 90, 1260)],
                                           [(24, 22, 1753), (22, 53, 1738), (3, 73, 1723), (-24, 79, 1705), (-50, 71, 1686), (-70, 51, 1668), (-72, 70, 1590), (-72, 79, 1520), (-72, 92, 1440), (-70, 90, 1350), (-70, 90, 1260)],
                                           [(24, 42, 1742), (17, 65, 1728), (1, 79, 1713), (-18, 84, 1698), (-38, 81, 1683), (-56, 70, 1669), (-58, 90, 1590), (-58, 91, 1520), (-58, 98, 1440), (-56, 90, 1350), (-56, 90, 1260)],
                                           [(24, 60, 1723), (16, 76, 1712), (4, 85, 1701), (-10, 89, 1691), (-25, 88, 1680), (-39, 84, 1670), (-42, 110, 1590), (-42, 103, 1520), (-42, 104, 1440), (-39, 90, 1350), (-39, 90, 1260)],
                                           [(24, 74, 1698), (18, 85, 1692), (9, 89, 1686), (0, 92, 1681), (-9, 93, 1675), (-18, 93, 1670), (-24, 130, 1590), (-24, 115, 1520), (-24, 110, 1440), (-20, 90, 1350), (-18, 90, 1260)],
                                           [(24, 84, 1662), (20, 90, 1664), (15, 92, 1666), (9, 94, 1667), (4, 95, 1669), (-2, 95, 1670), (-6, 150, 1590), (-6, 127, 1520), (-6, 116, 1440), (-2, 90, 1350), (-2, 90, 1260)]],
                                # (her left front hair follows the whole edge of the face down to the neck, then goes back behind the shoulder)
                                leftFront=[[(28, -88, 1718), (47, -90, 1705), (62, -86, 1690), (72, -82, 1668), (76, -86, 1640), (76, -90, 1610), (72, -92, 1580), (66, -90, 1552), (64, -70, 1510), (80, -30, 1460), (100, 10, 1400), (108, 40, 1330), (106, 60, 1260)],
                                           [(28, -68, 1740), (49, -74, 1722), (66, -70, 1704), (78, -64, 1680), (82, -70, 1645), (82, -76, 1610), (78, -78, 1580), (72, -74, 1550), (70, -55, 1510), (86, -18, 1460), (104, 22, 1400), (110, 48, 1330), (108, 66, 1260)],
                                           [(28, -46, 1753), (51, -53, 1733), (68, -48, 1714), (80, -40, 1694), (86, -44, 1660), (88, -52, 1620), (86, -56, 1585), (82, -52, 1550), (80, -38, 1510), (92, -6, 1460), (106, 30, 1400), (110, 54, 1330), (108, 70, 1260)]],
                                leftSide=[[(28, -36, 1757), (52, -44, 1736), (68, -40, 1717), (78, -31, 1699), (84, -19, 1683), (87, -6, 1667), (106, -20, 1650), (110, -16, 1600), (110, -12, 1530), (108, -22, 1445), (112, -42, 1355), (112, -52, 1270)],
                                          [(28, -30, 1758), (54, -37, 1738), (69, -32, 1718), (79, -23, 1700), (85, -12, 1683), (87, 0, 1667), (106, -8, 1650), (110, -4, 1600), (110, 0, 1530), (108, -10, 1445), (112, -30, 1355), (112, -40, 1270)],
                                          [(28, -24, 1759), (55, -28, 1739), (70, -23, 1719), (79, -15, 1701), (84, -5, 1684), (86, 6, 1667), (106, 4, 1650), (110, 8, 1600), (110, 12, 1530), (108, 2, 1445), (112, -18, 1355), (112, -28, 1270)]],
                                leftBack=[[(28, -24, 1759), (55, -28, 1739), (70, -22, 1719), (79, -13, 1701), (84, -2, 1684), (86, 9, 1667), (92, 30, 1590), (92, 55, 1520), (92, 80, 1440), (88, 90, 1350), (86, 90, 1260)],
                                          [(28, 0, 1759), (53, 12, 1739), (65, 19, 1720), (73, 24, 1702), (78, 28, 1685), (80, 31, 1668), (84, 50, 1590), (84, 67, 1520), (84, 86, 1440), (80, 90, 1350), (80, 90, 1260)],
                                          [(28, 22, 1753), (44, 38, 1734), (54, 46, 1717), (61, 50, 1700), (67, 52, 1684), (70, 51, 1668), (72, 70, 1590), (72, 79, 1520), (72, 92, 1440), (70, 90, 1350), (70, 90, 1260)],
                                          [(28, 42, 1742), (37, 56, 1725), (44, 63, 1710), (48, 67, 1696), (52, 70, 1682), (56, 70, 1669), (58, 90, 1590), (58, 91, 1520), (58, 98, 1440), (56, 90, 1350), (56, 90, 1260)],
                                          [(28, 60, 1723), (32, 70, 1711), (35, 75, 1700), (36, 79, 1689), (38, 82, 1679), (39, 84, 1670), (42, 110, 1590), (42, 103, 1520), (42, 104, 1440), (39, 90, 1350), (39, 90, 1260)],
                                          [(28, 74, 1698), (28, 82, 1692), (26, 85, 1686), (23, 88, 1680), (21, 90, 1675), (18, 93, 1670), (24, 130, 1590), (24, 115, 1520), (24, 110, 1440), (20, 90, 1350), (18, 90, 1260)],
                                          [(28, 84, 1662), (24, 89, 1664), (18, 91, 1666), (13, 93, 1667), (8, 94, 1669), (2, 95, 1670), (6, 150, 1590), (6, 127, 1520), (6, 116, 1440), (2, 90, 1350), (2, 90, 1260)]]),
                     hairSide=-0.040, hairSideAt=0.42, hairline=[(0.0, 1.722), (0.30, 1.712), (0.52, 1.700), (0.70, 1.678), (0.86, 1.650), (1.00, 1.640), (1.12, 1.630), (1.22, 1.575), (1.50, 1.565), (1.70, 1.575), (3.1416, 1.585)],
                     # a white T-shirt over a short white tiered skirt with ruffles, white trainers, bracelets on the right wrist

                     tee=dict(color=0xf3f1ec, rough=0.92, neckFront=1.478, neckBack=1.522, hem=0.985, ease=0.006, slope=0.08, sleeveEase=0.25, print=dict(at=(0.030, 1.280), w=0.215, view="front")),

                     skirt=dict(color=0xf1eee8, layered=True, plain=True, cascade=False, waist=1.010, tiers=(0.715, 0.795, 0.870, 0.940), ruffle=0.013, flare=1.1),

                     shoes=0xeeece6, bracelets=[("Right", "banda", 0.030, 0x151515), ("Right", "cuentas", 0.042, 0xe6e2da)],
                     face=[
                         # an oval face with full cheeks, a soft jaw and a rounded chin
                         ("scale", "jaw", (0.05, 0.08, 0.05), (0.92, 1.0, 1.0), (-0.062, 0, 0)),
                         ("move", "jaw", (0.022, 0.04, 0.022), (-0.0030, 0, 0.0015), (-0.004, 0, -0.022)),
                          ("move", "jaw", (0.026, 0.045, 0.024), (-0.0035, -0.002, 0.0), (-0.006, 0, -0.016)),
                         ("move", "jaw", (0.026, 0.045, 0.03), (0.0010, -0.003, 0.0)),
                         ("move", "cheek", (0.018, 0.03, 0.016), (0.0012, -0.0030, 0.0040)),
                         ("move", "cheek", (0.018, 0.03, 0.018), (0.0, -0.0008, -0.002), (0.008, 0.004, -0.026)),
                         ("scale", "chin", (0.024, 0.02, 0.016), (1.00, 1.0, 1.0)),
                          ("move", "chin", (0.022, 0.02, 0.016), (0, -0.0030, -0.0045)),
                         # the ears close to the head, under the hair
                         ("move", "jaw", (0.012, 0.022, 0.028), (-0.026, 0.008, 0.0), (0.030, 0.074, 0.066)),
                         # the forehead upright, its corners round
                         ("move", "bridge", (0.034, 0.05, 0.014), (0, -0.0040, 0.001), (0, 0.025, 0.080)),
                         # a straight nose with a round, full tip
                         ("move", "bridge", (0.007, 0.02, 0.014), (0, -0.0012, 0), (0, 0, -0.006)),
                         ("scale", "nose_tip", (0.012, 0.013, 0.009), (0.96, 1.0, 1.03), (0, 0.004, 0)),
                         ("move", "ala", (0.007, 0.012, 0.008), (-0.0008, -0.0004, 0)),
                          # narrow nostrils
                          ("move", "ala", (0.009, 0.012, 0.008), (-0.0014, 0, 0.0)),
                         # a closed, soft smile, higher at her right corner
                         # (the mouth is a slanted line, not a V: her right half higher, and only the very ends turn up)
                         ("moveR", "corner", (0.016, 0.015, 0.008), (0.0, 0.0008, 0.0), (-0.006, 0, 0)),
                         ("moveL", "corner", (0.016, 0.015, 0.008), (0.0, 0.0, 0.0), (-0.006, 0, 0)),
                         ("scale", "mouth", (0.040, 0.025, 0.016), (0.97, 1.0, 1.0)),
                         ("move", "mouth", (0.020, 0.012, 0.005), (0, 0.0016, -0.0008), (0, 0, 0.004)),
                         ("move", "mouth", (0.018, 0.012, 0.006), (0, 0.0055, 0.0), (0, 0, -0.010)),
                         ("scale", "mouth", (0.016, 0.014, 0.006), (0.86, 1.0, 1.0), (0, 0, -0.010)),
                         ("move", "corner", (0.0065, 0.011, 0.0060), (0.0012, 0.0020, 0.0015), (0.002, 0, 0)),
                         ("move", "corner", (0.012, 0.015, 0.012), (0.001, -0.0006, 0.002), (0.013, 0, 0.014)),
                         # small almond eyes, narrowed by the smile
                          ("scale", "eye", (0.014, 0.02, 0.009), (0.97, 1.0, 1.0)),
                         ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0014, 0.0050), (0, -0.01, -0.0108)),
                         # the lower lids stand out: a soft roll under each eye
                         ("move", "eye", (0.011, 0.02, 0.0030), (0, -0.0026, 0.0006), (0, -0.012, -0.0128)),
                         ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0008), (0, -0.008, 0.0085)),
                         ("move", "eye", (0.0060, 0.02, 0.006), (0.0026, 0, 0.0002), (0.0145, 0, 0.001)),
                     ]),
    "gallarle": dict(base="mujer", src="gallarle_luciana.jpg (izquierda)", armX=0.23, robust=0.046, shoulderDrop=0.035, shoulderBelow=0.13, armDrop=0.015, muscle=-0.010, skin=0xefc3b2, eyes=0x6a6e4c, eyeTex=True, eyeScale=0.92, eyeBack=0.0004, lidsOver=True,
                     lowerFace=0.0015, gazeUp=4.0, smile=1.0, teeth=(0.0060, 0.0068), teethLow=0.0010, openW=0.034, teethW=0.0330, mouthR=0.056, bagW=0.039, slitZ=1.5730, smileCurve=0.0075, lipW=0.024, lipUp=0.0060, lipLo=0.0085, teethColor=0xe4d9c0, irisDeg=33, eyeWhite=(0.78, 0.73, 0.68), charmOut=0.013,
                     browColor=0x6a4a36, browArch=1.0, browPeak=1.2, browY=0.0175, browInner=0.0014, browThick=0.0030, browMid=True, browFade=0.010, browIn=0.0160, browOut=0.0650, browTail=0.0072, browNoise=0.12, browSoft=0.0018, browAlpha=0.68,
                     lashW=0.0024, lashOut=0.25, eyeShadow=0.0, lipColor=0xcc6672, lipAlpha=0.70, blush=0.30, blushR=0.026, rosy=0.10, blushColor=0xe07a7a, fold=0.15, foldOut=0.014, bodyDecimate=0,
                     # straight hair, nearly black, parted in the middle; it falls close to the head and before both shoulders
                     hair="largo", hairColor=0x1c1613, hairRough=0.55, short=dict(top=0.006, side=0.008, front=0.0, tuck=0.030, cap=0.40, n=0), scalpSoft=0.010,
                     wavy=dict(amp=0.0016, wave=0.180, rows=18, strands=12, strandsUnder=7, clump=0.0150, w=0.0042, root=0.35, long=("rightFront", "rightSide", "rightBack", "leftFront", "leftSide", "leftBack", "sweep"),
                               locks=dict(rightFront=15, rightSide=14, rightBack=30, leftFront=15, leftSide=14, leftBack=30, sweep=20),
                                rightFront=[[(24, -88, 1718), (-3, -105, 1708), (-35, -101, 1697), (-61, -82, 1685), (-78, -56, 1676), (-87, -27, 1667), (-87, -40, 1600), (-90, -55, 1530), (-104, -85, 1450), (-112, -105, 1360), (-112, -112, 1270)],
                                            [(24, -68, 1740), (1, -93, 1727), (-33, -94, 1711), (-63, -75, 1694), (-81, -46, 1679), (-87, -12, 1667), (-87, -28, 1600), (-90, -43, 1530), (-104, -71, 1450), (-112, -91, 1360), (-112, -98, 1270)],
                                            [(24, -46, 1753), (10, -80, 1739), (-27, -91, 1722), (-62, -72, 1701), (-82, -37, 1682), (-87, 3, 1667), (-87, -16, 1600), (-90, -31, 1530), (-104, -57, 1450), (-112, -77, 1360), (-112, -84, 1270)]],
                                rightSide=[[(24, -36, 1757), (19, -73, 1743), (-15, -92, 1726), (-54, -81, 1704), (-79, -47, 1684), (-87, -6, 1667), (-106, -20, 1650), (-110, -16, 1600), (-110, -12, 1530), (-108, -22, 1445), (-112, -42, 1355), (-112, -52, 1270)],
                                           [(24, -30, 1758), (24, -68, 1744), (-10, -92, 1728), (-53, -81, 1706), (-80, -45, 1684), (-87, 0, 1667), (-106, -8, 1650), (-110, -4, 1600), (-110, 0, 1530), (-108, -10, 1445), (-112, -30, 1355), (-112, -40, 1270)],
                                           [(24, -24, 1759), (30, -63, 1745), (-4, -91, 1729), (-51, -83, 1707), (-80, -43, 1685), (-86, 6, 1667), (-106, 4, 1650), (-110, 8, 1600), (-110, 12, 1530), (-108, 2, 1445), (-112, -18, 1355), (-112, -28, 1270)]],
                                rightBack=[[(24, -24, 1759), (29, -63, 1745), (-5, -91, 1729), (-52, -81, 1707), (-81, -41, 1685), (-86, 9, 1667), (-92, 30, 1590), (-92, 55, 1520), (-92, 80, 1440), (-88, 90, 1350), (-86, 90, 1260)],
                                           [(24, 0, 1759), (36, 33, 1744), (18, 65, 1729), (-19, 78, 1710), (-57, 63, 1688), (-80, 31, 1668), (-84, 50, 1590), (-84, 67, 1520), (-84, 86, 1440), (-80, 90, 1350), (-80, 90, 1260)],
                                           [(24, 22, 1753), (22, 53, 1738), (3, 73, 1723), (-24, 79, 1705), (-50, 71, 1686), (-70, 51, 1668), (-72, 70, 1590), (-72, 79, 1520), (-72, 92, 1440), (-70, 90, 1350), (-70, 90, 1260)],
                                           [(24, 42, 1742), (17, 65, 1728), (1, 79, 1713), (-18, 84, 1698), (-38, 81, 1683), (-56, 70, 1669), (-58, 90, 1590), (-58, 91, 1520), (-58, 98, 1440), (-56, 90, 1350), (-56, 90, 1260)],
                                           [(24, 60, 1723), (16, 76, 1712), (4, 85, 1701), (-10, 89, 1691), (-25, 88, 1680), (-39, 84, 1670), (-42, 110, 1590), (-42, 103, 1520), (-42, 104, 1440), (-39, 90, 1350), (-39, 90, 1260)],
                                           [(24, 74, 1698), (18, 85, 1692), (9, 89, 1686), (0, 92, 1681), (-9, 93, 1675), (-18, 93, 1670), (-24, 130, 1590), (-24, 115, 1520), (-24, 110, 1440), (-20, 90, 1350), (-18, 90, 1260)],
                                           [(24, 84, 1662), (20, 90, 1664), (15, 92, 1666), (9, 94, 1667), (4, 95, 1669), (-2, 95, 1670), (-6, 150, 1590), (-6, 127, 1520), (-6, 116, 1440), (-2, 90, 1350), (-2, 90, 1260)]],
                                leftFront=[[(28, -88, 1718), (47, -86, 1705), (62, -76, 1694), (74, -61, 1684), (82, -45, 1675), (87, -27, 1667), (87, -40, 1600), (90, -55, 1530), (104, -85, 1450), (112, -105, 1360), (112, -112, 1270)],
                                           [(28, -68, 1740), (49, -71, 1722), (65, -63, 1706), (77, -48, 1691), (84, -31, 1679), (87, -12, 1667), (87, -28, 1600), (90, -43, 1530), (104, -71, 1450), (112, -91, 1360), (112, -98, 1270)],
                                           [(28, -46, 1753), (51, -53, 1733), (68, -46, 1714), (79, -32, 1697), (85, -15, 1682), (87, 3, 1667), (87, -16, 1600), (90, -31, 1530), (104, -57, 1450), (112, -77, 1360), (112, -84, 1270)]],
                                leftSide=[[(28, -36, 1757), (52, -44, 1736), (68, -40, 1717), (78, -31, 1699), (84, -19, 1683), (87, -6, 1667), (106, -20, 1650), (110, -16, 1600), (110, -12, 1530), (108, -22, 1445), (112, -42, 1355), (112, -52, 1270)],
                                          [(28, -30, 1758), (54, -37, 1738), (69, -32, 1718), (79, -23, 1700), (85, -12, 1683), (87, 0, 1667), (106, -8, 1650), (110, -4, 1600), (110, 0, 1530), (108, -10, 1445), (112, -30, 1355), (112, -40, 1270)],
                                          [(28, -24, 1759), (55, -28, 1739), (70, -23, 1719), (79, -15, 1701), (84, -5, 1684), (86, 6, 1667), (106, 4, 1650), (110, 8, 1600), (110, 12, 1530), (108, 2, 1445), (112, -18, 1355), (112, -28, 1270)]],
                                leftBack=[[(28, -24, 1759), (55, -28, 1739), (70, -22, 1719), (79, -13, 1701), (84, -2, 1684), (86, 9, 1667), (92, 30, 1590), (92, 55, 1520), (92, 80, 1440), (88, 90, 1350), (86, 90, 1260)],
                                          [(28, 0, 1759), (53, 12, 1739), (65, 19, 1720), (73, 24, 1702), (78, 28, 1685), (80, 31, 1668), (84, 50, 1590), (84, 67, 1520), (84, 86, 1440), (80, 90, 1350), (80, 90, 1260)],
                                          [(28, 22, 1753), (44, 38, 1734), (54, 46, 1717), (61, 50, 1700), (67, 52, 1684), (70, 51, 1668), (72, 70, 1590), (72, 79, 1520), (72, 92, 1440), (70, 90, 1350), (70, 90, 1260)],
                                          [(28, 42, 1742), (37, 56, 1725), (44, 63, 1710), (48, 67, 1696), (52, 70, 1682), (56, 70, 1669), (58, 90, 1590), (58, 91, 1520), (58, 98, 1440), (56, 90, 1350), (56, 90, 1260)],
                                          [(28, 60, 1723), (32, 70, 1711), (35, 75, 1700), (36, 79, 1689), (38, 82, 1679), (39, 84, 1670), (42, 110, 1590), (42, 103, 1520), (42, 104, 1440), (39, 90, 1350), (39, 90, 1260)],
                                          [(28, 74, 1698), (28, 82, 1692), (26, 85, 1686), (23, 88, 1680), (21, 90, 1675), (18, 93, 1670), (24, 130, 1590), (24, 115, 1520), (24, 110, 1440), (20, 90, 1350), (18, 90, 1260)],
                                          [(28, 84, 1662), (24, 89, 1664), (18, 91, 1666), (13, 93, 1667), (8, 94, 1669), (2, 95, 1670), (6, 150, 1590), (6, 127, 1520), (6, 116, 1440), (2, 90, 1350), (2, 90, 1260)]],
                                sweep=[[(24, -96, 1738), (0, -110, 1712), (-28, -112, 1688), (-52, -104, 1664), (-70, -88, 1640), (-82, -66, 1612), (-90, -56, 1580), (-96, -62, 1530), (-104, -82, 1450), (-112, -100, 1360), (-112, -108, 1270)],
                                       [(24, -99, 1742), (0, -113, 1716), (-28, -115, 1692), (-52, -107, 1668), (-70, -91, 1644), (-82, -69, 1616), (-90, -59, 1580), (-96, -65, 1530), (-104, -85, 1450), (-112, -103, 1360), (-112, -111, 1270)],
                                       [(24, -102, 1746), (0, -116, 1720), (-28, -118, 1696), (-52, -110, 1672), (-70, -94, 1648), (-82, -72, 1620), (-90, -62, 1580), (-96, -68, 1530), (-104, -88, 1450), (-112, -106, 1360), (-112, -114, 1270)],
                                       [(24, -105, 1750), (0, -119, 1724), (-28, -121, 1700), (-52, -113, 1676), (-70, -97, 1652), (-82, -75, 1624), (-90, -65, 1580), (-96, -71, 1530), (-104, -91, 1450), (-112, -109, 1360), (-112, -117, 1270)]]),
                     hairline=[(0.0, 1.722), (0.30, 1.712), (0.52, 1.700), (0.70, 1.678), (0.86, 1.650), (1.00, 1.640), (1.12, 1.630), (1.22, 1.575), (1.50, 1.565), (1.70, 1.575), (3.1416, 1.585)],
                     # a black blazer over an ivory blouse with an open collar
                     tee=dict(color=0x1a1b1f, rough=0.78, vneck=1.235, vslope=2.9, neckBack=1.522, sleeve=0.925, hem=0.860, ease=0.008, slope=0.08, sleeveEase=0.5, straightSleeve=0.9, crease=0.25, wrist=0.012, decimate=0.6,
                              jacket=dict(yoke=0.3, quilt=0.11, puff=0.0, color2=0x1a1b1f, rough2=0.78, under=dict(color=0xefe7d6, neck=1.316, slope=1.75, halfW=0.100)),
                              suit=dict(openCollar=1.320, shirt=0xefe7d6, seam=0x0a0a0c, button=0x0c0c0e, lapel=0.058, buttons=(1.222,))),
                     shorts=dict(color=0x1b1b1f, hem=0.070, flare=0.010, notch=0.0), boots=dict(color=0x141416, sole=0x1c1c1e),
                     charms={1: [("aro-grueso", 0.0155, 0x0e0e11)], -1: [("aro-grueso", 0.0155, 0x0e0e11)]},
                     face=[
                         # a round, full face: wide cheeks, a soft jaw and a short round chin
                         ("scale", "jaw", (0.05, 0.08, 0.05), (1.07, 1.0, 1.0), (-0.062, 0, 0)),
                          ("move", "jaw", (0.026, 0.045, 0.024), (0.0025, -0.002, 0.0), (-0.006, 0, -0.016)),
                         ("move", "jaw", (0.026, 0.045, 0.03), (0.0010, -0.003, 0.0)),
                         ("move", "cheek", (0.018, 0.03, 0.016), (0.0030, -0.0030, 0.0036)),
                         ("move", "cheek", (0.018, 0.03, 0.018), (0.0, -0.0008, -0.002), (0.008, 0.004, -0.026)),
                         ("scale", "chin", (0.024, 0.02, 0.016), (1.10, 1.0, 1.0)),
                          ("move", "chin", (0.026, 0.02, 0.018), (0, -0.0010, 0.0060)),
                         # the ears close to the head, under the hair
                         ("move", "jaw", (0.012, 0.022, 0.028), (-0.026, 0.008, 0.0), (0.030, 0.074, 0.066)),
                         # the forehead upright, its corners round
                         ("move", "bridge", (0.034, 0.05, 0.014), (0, -0.0040, 0.001), (0, 0.025, 0.080)),
                         # a straight nose with a round, full tip
                         ("move", "bridge", (0.007, 0.02, 0.014), (0, -0.0012, 0), (0, 0, -0.006)),
                         ("scale", "nose_tip", (0.012, 0.013, 0.009), (0.96, 1.0, 1.03), (0, 0.004, 0)),
                         ("move", "ala", (0.007, 0.012, 0.008), (-0.0008, -0.0004, 0)),
                          # narrow nostrils
                          ("move", "ala", (0.009, 0.012, 0.008), (-0.0014, 0, 0.0)),
                         # a wide, open smile that lifts the cheeks
                         ("scale", "mouth", (0.040, 0.025, 0.016), (0.97, 1.0, 1.0)),
                         ("move", "mouth", (0.020, 0.012, 0.005), (0, 0.0016, -0.0040), (0, 0, 0.004)),
                         ("move", "mouth", (0.018, 0.012, 0.006), (0, 0.0055, 0.0), (0, 0, -0.010)),
                         ("scale", "mouth", (0.016, 0.014, 0.006), (0.86, 1.0, 1.0), (0, 0, -0.010)),
                         ("move", "corner", (0.009, 0.013, 0.008), (0.0015, 0.003, 0.0045)),
                         ("move", "corner", (0.012, 0.015, 0.012), (0.001, -0.0006, 0.002), (0.013, 0, 0.014)),
                         # small almond eyes, narrowed by the smile
                          ("scale", "eye", (0.014, 0.02, 0.009), (0.97, 1.0, 1.0)),
                         ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0014, 0.0050), (0, -0.01, -0.0108)),
                         ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0036), (0, -0.008, 0.0085)),
                         ("move", "eye", (0.0060, 0.02, 0.006), (0.0026, 0, 0.0002), (0.0145, 0, 0.001)),
                     ]),
    "luciana": dict(base="mujer", src="gallarle_luciana.jpg (derecha)", armX=0.23, robust=0.0, shoulderDrop=0.035, armDrop=0.015, muscle=-0.012, skin=0xf0c9b6, eyes=0x3a2416, eyeTex=True, eyeScale=0.93, eyeBack=0.0004, lidsOver=True,
                     lowerFace=0.0015, gazeUp=4.0, smile=0.22, teeth=(0.0001, 0.0001), teethHidden=True, teethLow=0.0010, openW=0.034, teethW=0.0330, mouthR=0.056, bagW=0.039, slitZ=1.5730, smileCurve=0.0010, lipW=0.024, lipUp=0.0060, lipLo=0.0085, teethColor=0xe4d9c0, irisDeg=33, eyeWhite=(0.78, 0.73, 0.68), charmOut=0.013,
                     browColor=0x241a14, browArch=0.55, browPeak=1.2, browY=0.0175, browInner=0.0014, browThick=0.0021, browMid=True, browFade=0.010, browIn=0.0160, browOut=0.0650, browTail=0.0072, browNoise=0.12, browSoft=0.0018, browAlpha=0.85,
                     lashW=0.0024, lashOut=0.25, eyeShadow=0.0, lipColor=0xc8706e, lipAlpha=0.55, blush=0.14, blushR=0.026, rosy=0.10, blushColor=0xe07a7a, fold=0.0, foldOut=0.014, bodyDecimate=0,
                     # long straight dark brown hair parted in the middle, falling before both shoulders
                     hair="largo", hairColor=0x2c1e17, hairRough=0.55, short=dict(top=0.006, side=0.008, front=0.0, tuck=0.030, cap=0.40, n=0), scalpSoft=0.010,
                     wavy=dict(amp=0.0016, wave=0.180, rows=18, strands=12, strandsUnder=7, clump=0.0150, w=0.0042, root=0.35, long=("rightFront", "rightSide", "rightBack", "leftFront", "leftSide", "leftBack", "sweep"),
                               locks=dict(rightFront=15, rightSide=14, rightBack=30, leftFront=15, leftSide=14, leftBack=30, sweep=20),
                                rightFront=[[(24, -88, 1718), (-3, -105, 1708), (-35, -101, 1697), (-61, -82, 1685), (-78, -56, 1676), (-87, -27, 1667), (-87, -40, 1600), (-90, -55, 1530), (-104, -85, 1450), (-112, -105, 1360), (-112, -112, 1270)],
                                            [(24, -68, 1740), (1, -93, 1727), (-33, -94, 1711), (-63, -75, 1694), (-81, -46, 1679), (-87, -12, 1667), (-87, -28, 1600), (-90, -43, 1530), (-104, -71, 1450), (-112, -91, 1360), (-112, -98, 1270)],
                                            [(24, -46, 1753), (10, -80, 1739), (-27, -91, 1722), (-62, -72, 1701), (-82, -37, 1682), (-87, 3, 1667), (-87, -16, 1600), (-90, -31, 1530), (-104, -57, 1450), (-112, -77, 1360), (-112, -84, 1270)]],
                                rightSide=[[(24, -36, 1757), (19, -73, 1743), (-15, -92, 1726), (-54, -81, 1704), (-79, -47, 1684), (-87, -6, 1667), (-106, -20, 1650), (-110, -16, 1600), (-110, -12, 1530), (-108, -22, 1445), (-112, -42, 1355), (-112, -52, 1270)],
                                           [(24, -30, 1758), (24, -68, 1744), (-10, -92, 1728), (-53, -81, 1706), (-80, -45, 1684), (-87, 0, 1667), (-106, -8, 1650), (-110, -4, 1600), (-110, 0, 1530), (-108, -10, 1445), (-112, -30, 1355), (-112, -40, 1270)],
                                           [(24, -24, 1759), (30, -63, 1745), (-4, -91, 1729), (-51, -83, 1707), (-80, -43, 1685), (-86, 6, 1667), (-106, 4, 1650), (-110, 8, 1600), (-110, 12, 1530), (-108, 2, 1445), (-112, -18, 1355), (-112, -28, 1270)]],
                                rightBack=[[(24, -24, 1759), (29, -63, 1745), (-5, -91, 1729), (-52, -81, 1707), (-81, -41, 1685), (-86, 9, 1667), (-92, 30, 1590), (-92, 55, 1520), (-92, 80, 1440), (-88, 90, 1350), (-86, 90, 1260)],
                                           [(24, 0, 1759), (36, 33, 1744), (18, 65, 1729), (-19, 78, 1710), (-57, 63, 1688), (-80, 31, 1668), (-84, 50, 1590), (-84, 67, 1520), (-84, 86, 1440), (-80, 90, 1350), (-80, 90, 1260)],
                                           [(24, 22, 1753), (22, 53, 1738), (3, 73, 1723), (-24, 79, 1705), (-50, 71, 1686), (-70, 51, 1668), (-72, 70, 1590), (-72, 79, 1520), (-72, 92, 1440), (-70, 90, 1350), (-70, 90, 1260)],
                                           [(24, 42, 1742), (17, 65, 1728), (1, 79, 1713), (-18, 84, 1698), (-38, 81, 1683), (-56, 70, 1669), (-58, 90, 1590), (-58, 91, 1520), (-58, 98, 1440), (-56, 90, 1350), (-56, 90, 1260)],
                                           [(24, 60, 1723), (16, 76, 1712), (4, 85, 1701), (-10, 89, 1691), (-25, 88, 1680), (-39, 84, 1670), (-42, 110, 1590), (-42, 103, 1520), (-42, 104, 1440), (-39, 90, 1350), (-39, 90, 1260)],
                                           [(24, 74, 1698), (18, 85, 1692), (9, 89, 1686), (0, 92, 1681), (-9, 93, 1675), (-18, 93, 1670), (-24, 130, 1590), (-24, 115, 1520), (-24, 110, 1440), (-20, 90, 1350), (-18, 90, 1260)],
                                           [(24, 84, 1662), (20, 90, 1664), (15, 92, 1666), (9, 94, 1667), (4, 95, 1669), (-2, 95, 1670), (-6, 150, 1590), (-6, 127, 1520), (-6, 116, 1440), (-2, 90, 1350), (-2, 90, 1260)]],
                                leftFront=[[(28, -88, 1718), (47, -86, 1705), (62, -76, 1694), (74, -61, 1684), (82, -45, 1675), (87, -27, 1667), (87, -40, 1600), (90, -55, 1530), (104, -85, 1450), (112, -105, 1360), (112, -112, 1270)],
                                           [(28, -68, 1740), (49, -71, 1722), (65, -63, 1706), (77, -48, 1691), (84, -31, 1679), (87, -12, 1667), (87, -28, 1600), (90, -43, 1530), (104, -71, 1450), (112, -91, 1360), (112, -98, 1270)],
                                           [(28, -46, 1753), (51, -53, 1733), (68, -46, 1714), (79, -32, 1697), (85, -15, 1682), (87, 3, 1667), (87, -16, 1600), (90, -31, 1530), (104, -57, 1450), (112, -77, 1360), (112, -84, 1270)]],
                                leftSide=[[(28, -36, 1757), (52, -44, 1736), (68, -40, 1717), (78, -31, 1699), (84, -19, 1683), (87, -6, 1667), (106, -20, 1650), (110, -16, 1600), (110, -12, 1530), (108, -22, 1445), (112, -42, 1355), (112, -52, 1270)],
                                          [(28, -30, 1758), (54, -37, 1738), (69, -32, 1718), (79, -23, 1700), (85, -12, 1683), (87, 0, 1667), (106, -8, 1650), (110, -4, 1600), (110, 0, 1530), (108, -10, 1445), (112, -30, 1355), (112, -40, 1270)],
                                          [(28, -24, 1759), (55, -28, 1739), (70, -23, 1719), (79, -15, 1701), (84, -5, 1684), (86, 6, 1667), (106, 4, 1650), (110, 8, 1600), (110, 12, 1530), (108, 2, 1445), (112, -18, 1355), (112, -28, 1270)]],
                                leftBack=[[(28, -24, 1759), (55, -28, 1739), (70, -22, 1719), (79, -13, 1701), (84, -2, 1684), (86, 9, 1667), (92, 30, 1590), (92, 55, 1520), (92, 80, 1440), (88, 90, 1350), (86, 90, 1260)],
                                          [(28, 0, 1759), (53, 12, 1739), (65, 19, 1720), (73, 24, 1702), (78, 28, 1685), (80, 31, 1668), (84, 50, 1590), (84, 67, 1520), (84, 86, 1440), (80, 90, 1350), (80, 90, 1260)],
                                          [(28, 22, 1753), (44, 38, 1734), (54, 46, 1717), (61, 50, 1700), (67, 52, 1684), (70, 51, 1668), (72, 70, 1590), (72, 79, 1520), (72, 92, 1440), (70, 90, 1350), (70, 90, 1260)],
                                          [(28, 42, 1742), (37, 56, 1725), (44, 63, 1710), (48, 67, 1696), (52, 70, 1682), (56, 70, 1669), (58, 90, 1590), (58, 91, 1520), (58, 98, 1440), (56, 90, 1350), (56, 90, 1260)],
                                          [(28, 60, 1723), (32, 70, 1711), (35, 75, 1700), (36, 79, 1689), (38, 82, 1679), (39, 84, 1670), (42, 110, 1590), (42, 103, 1520), (42, 104, 1440), (39, 90, 1350), (39, 90, 1260)],
                                          [(28, 74, 1698), (28, 82, 1692), (26, 85, 1686), (23, 88, 1680), (21, 90, 1675), (18, 93, 1670), (24, 130, 1590), (24, 115, 1520), (24, 110, 1440), (20, 90, 1350), (18, 90, 1260)],
                                          [(28, 84, 1662), (24, 89, 1664), (18, 91, 1666), (13, 93, 1667), (8, 94, 1669), (2, 95, 1670), (6, 150, 1590), (6, 127, 1520), (6, 116, 1440), (2, 90, 1350), (2, 90, 1260)]],
                                sweep=[[(24, -96, 1738), (0, -110, 1712), (-28, -112, 1688), (-52, -104, 1664), (-70, -88, 1640), (-82, -66, 1612), (-90, -56, 1580), (-96, -62, 1530), (-104, -82, 1450), (-112, -100, 1360), (-112, -108, 1270)],
                                       [(24, -99, 1742), (0, -113, 1716), (-28, -115, 1692), (-52, -107, 1668), (-70, -91, 1644), (-82, -69, 1616), (-90, -59, 1580), (-96, -65, 1530), (-104, -85, 1450), (-112, -103, 1360), (-112, -111, 1270)],
                                       [(24, -102, 1746), (0, -116, 1720), (-28, -118, 1696), (-52, -110, 1672), (-70, -94, 1648), (-82, -72, 1620), (-90, -62, 1580), (-96, -68, 1530), (-104, -88, 1450), (-112, -106, 1360), (-112, -114, 1270)],
                                       [(24, -105, 1750), (0, -119, 1724), (-28, -121, 1700), (-52, -113, 1676), (-70, -97, 1652), (-82, -75, 1624), (-90, -65, 1580), (-96, -71, 1530), (-104, -91, 1450), (-112, -109, 1360), (-112, -117, 1270)]]),
                     hairline=[(0.0, 1.722), (0.30, 1.712), (0.52, 1.700), (0.70, 1.678), (0.86, 1.650), (1.00, 1.640), (1.12, 1.630), (1.22, 1.575), (1.50, 1.565), (1.70, 1.575), (3.1416, 1.585)],
                     # a cream dress with short puff sleeves and a wide neckline
                     tee=dict(color=0xf0e8d8, rough=0.90, neckFront=1.415, neckBack=1.500, hem=0.985, ease=0.006, slope=0.08, sleeveEase=1.1),
                     skirt=dict(color=0xf0e8d8, waist=1.010, len=0.500, flare=0.15, folds=False, smoothZ=6),
                     shoes=0xe8dcc8,
                     face=[
                         # a young oval face: slim jaw, a small pointed chin, soft full cheeks
                         ("scale", "jaw", (0.05, 0.08, 0.05), (0.89, 1.0, 1.0), (-0.062, 0, 0)),
                         ("move", "jaw", (0.026, 0.045, 0.024), (-0.0030, -0.001, 0.0), (-0.006, 0, -0.016)),
                         ("scale", "chin", (0.024, 0.02, 0.016), (0.92, 1.0, 1.0)),
                         ("move", "cheek", (0.018, 0.03, 0.018), (-0.0010, 0.0010, 0.0), (0.008, 0.004, -0.034)),
                         # the ears close to the head, under the hair
                         ("move", "jaw", (0.012, 0.022, 0.028), (-0.026, 0.008, 0.0), (0.030, 0.074, 0.066)),
                         ("move", "bridge", (0.034, 0.05, 0.014), (0, -0.0040, 0.001), (0, 0.025, 0.080)),
                         # a small straight nose, a small full mouth
                         ("scale", "nose_tip", (0.012, 0.013, 0.009), (0.90, 0.95, 0.96), (0, 0.004, 0)),
                         ("move", "ala", (0.009, 0.012, 0.008), (-0.0018, 0, 0.0)),
                         ("scale", "mouth", (0.040, 0.025, 0.016), (0.86, 1.0, 1.0)),
                         # large almond eyes
                         ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0012, 0.0030), (0, -0.01, -0.0108)),
                         ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0022), (0, -0.008, 0.0085)),
                     ]),
    "gohageneis": dict(base="hombre", src="gohageneis (2).jpg, gohageneis (3).jpg", armX=0.235, muscle=0.006, skin=0xcc9474, eyes=0x2a1a10, eyeTex=True, eyeScale=0.88, eyeBack=0.0006, lidsOver=True,
                       lowerFace=0.0090, gazeUp=1.0, smile=1.0, teeth=(0.0044, 0.0062), openW=0.044, teethW=0.034, mouthR=0.055, bagW=0.038, smileCurve=0.0008, lipW=0.035, lipUp=0.0026, lipLo=0.0095, teethColor=0xeae4d8, lipColor=0x9a5552, lipAlpha=0.55,
                       browColor=0x1c1410, browArch=0.30, browSlope=0.0045, browPeak=1.3, browY=0.0205, browThick=0.0030, browIn=0.0190, browOut=0.0610, browTail=0.0030, browNoise=0.2, browSoft=0.0018, browAlpha=0.78, lashW=0.0018,
                       irisDeg=33, eyeWhite=(0.80, 0.75, 0.70), fold=0.50, foldOut=0.016, crow=0.05, stubble=0.30, stubbleLip=True, underJaw=dict(z=1.546, reach=0.070, depth=0.022, back=0.002, alpha=0.32), moustache=0.0, moustY=0.0120, goatee=0.0, goateeTop=0.020, goateeW=0.015, goateeLow=1.532, candado=None, beardColor=0x16110e, earring=True, stud=True, earSides=(1,), lobeZ=1.592, necklace=dict(low=1.375, half=0.064, r=0.0009, color=0xc8ccd4, pendant=None), earringColor=0xeef0f4, watch=0xc0c4c8, blush=0.06, blushColor=0xa85a48,
                       # short wavy dark hair lying flat: longer on top, combed to his right with small waves over a free forehead, faded sides that blend into the back
                       hair="corto", hairColor=0x1a120e, hairRough=0.78, short=dict(top=0.018, side=0.0012, front=0.0, tuck=0.012, cap=0.30, n=3000, seed=5, over=0.000, long=0.030, longSide=0.010, messy=0.12, wave=0.50, sweep=0.0, w=0.0021, **{"from": (0.100, -0.010, 1.730)}), scalpSoft=0.008, fade=dict(low=1.590, high=1.680, alpha=0.85),
                       hairSide=-0.022, hairSideAt=0.55, hairline=[(0.0, 1.726), (0.30, 1.728), (0.50, 1.724), (0.62, 1.702), (0.72, 1.678), (0.85, 1.672), (1.05, 1.676), (1.30, 1.662), (1.60, 1.652), (2.2, 1.648), (3.1416, 1.640)],
                       tee=dict(color=0xeeebe6, rough=0.95, vneck=1.385, relief=dict(tile=0.11, strength=0.40, depth=4.0), vslope=1.15, neckBack=1.515, sleeve=1.29, hem=0.880, ease=0.016, slope=0.08,
                                polo=dict(smooth=9, buttons=(1.360, 1.280, 1.200, 1.120, 1.040), edge=[(0.055, -0.118, 1.330), (0.104, -0.088, 1.378), (0.124, -0.012, 1.480), (0.084, 0.062, 1.502), (0, 0.090, 1.502)])),
                       shorts=dict(color=0x121212, hem=0.075, flare=0.010, notch=0.0), shoes=0x161616,
                       face=[
                           # a long face: high cheekbones, full cheeks, a strong jaw and chin
                           ("move", "cheek", (0.014, 0.03, 0.012), (0.0030, -0.0030, 0.0030), (0.012, 0.004, 0.006)),
                           # wider cheekbones: an oval face
                           ("move", "cheek", (0.020, 0.03, 0.014), (0.0035, 0.0, 0.0010), (0.018, 0.012, 0.010)),
                           ("move", "cheek", (0.016, 0.03, 0.014), (0.0030, -0.0020, 0.0), (0.006, 0.010, -0.024)),
                           ("scale", "jaw", (0.05, 0.08, 0.05), (1.03, 1.0, 1.0), (-0.062, 0, 0)),
                           ("move", "jaw", (0.026, 0.045, 0.024), (0.0010, -0.002, 0.0), (-0.006, 0, -0.016)),
                           ("move", "chin", (0.014, 0.02, 0.012), (0, -0.0025, -0.003)),
                           # a broad nose with a round tip
                           ("scale", "nose_tip", (0.012, 0.013, 0.010), (1.22, 1.0, 1.04), (0, 0.004, 0)),
                           ("move", "ala", (0.007, 0.012, 0.008), (0.0022, 0.0, 0)),
                           # full lips in a wide smile
                           ("scale", "mouth", (0.040, 0.025, 0.016), (1.08, 1.0, 1.0)),
                           ("move", "corner", (0.009, 0.013, 0.008), (0.0024, 0.003, 0.0018)),
                           # ears that stand out a little
                           ("move", "jaw", (0.014, 0.022, 0.030), (0.0110, -0.0040, 0.0), (0.026, 0.055, 0.075)),
                           # narrow, smiling eyes
                           ("scale", "eye", (0.014, 0.02, 0.009), (0.88, 1.0, 1.0)),
                           ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0012, 0.0068), (0, -0.01, -0.0108)),
                           ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0016), (0, -0.008, 0.0085)),
                       ]),
    "julian": dict(base="hombre", src="julito.jpg", armX=0.235, muscle=0.0, skin=0xe2b494, eyes=0x2a1a10, eyeTex=True, eyeScale=0.92, eyeBack=0.0006, lidsOver=True,
                       lowerFace=0.0090, gazeUp=1.0, smile=1.0, teeth=(0.0066, 0.0036), openW=0.052, teethW=0.0325, mouthR=0.055, bagW=0.038, smileCurve=0.0050, lipW=0.035, lipUp=0.0026, lipLo=0.0095, teethColor=0xeae4d8, lipColor=0x9a5552, lipAlpha=0.55,
                       browColor=0x1a120c, browArch=0.40, browSlope=0.0040, browPeak=1.4, browY=0.0155, browThick=0.0032, browIn=0.0190, browOut=0.0610, browTail=0.0060, browNoise=0.2, browSoft=0.0018, browAlpha=0.76, lashW=0.0018,
                       irisDeg=33, eyeWhite=(0.80, 0.75, 0.70), fold=0.50, foldOut=0.016, crow=0.05, stubble=0.05, moustache=0.0, moustY=0.0120, goatee=0.0, goateeTop=0.020, goateeW=0.015, goateeLow=1.532, candado=None, beardColor=0x16110e, glasses=dict(r=0.027, wire=0.0013, color=0xc9b68a, off=0.008, up=-0.002),  earringColor=0xeef0f4, watch=0xc0c4c8, blush=0.06, blushColor=0xa85a48,
                       # dark-brown wavy hair, full on top, with a loose fringe falling over the forehead
                       hair="corto", hairColor=0x221a16, hairRough=0.78, short=dict(top=0.036, side=0.012, front=0.024, tuck=0.012, cap=0.30, n=3600, seed=3, over=0.030, long=0.060, longSide=0.028, messy=0.28, wave=1.15, sweep=0.0, w=0.0038, **{"from": (0.0, 0.030, 1.840)}), scalpSoft=0.008,
                       hairline=[(0.0, 1.726), (0.30, 1.728), (0.50, 1.724), (0.62, 1.702), (0.72, 1.678), (0.85, 1.672), (1.05, 1.676), (1.30, 1.662), (1.60, 1.652), (2.2, 1.648), (3.1416, 1.640)],
                       tee=dict(color=0xf4f2ee, rough=0.95, vneck=1.360, relief=dict(tile=0.05, strength=0.18, depth=3.0), vslope=1.15, neckBack=1.515, sleeve=1.29, hem=0.880, ease=0.016, slope=0.08,
                                polo=dict(smooth=9, buttons=(1.300, 1.220, 1.140, 1.060), edge=[(0.055, -0.118, 1.330), (0.104, -0.088, 1.378), (0.124, -0.012, 1.480), (0.084, 0.062, 1.502), (0, 0.090, 1.502)])),
                       shorts=dict(color=0x2a3040, hem=0.075, flare=0.010, notch=0.0), shoes=0x161616,
                       face=[
                           # a young oval face with a wide, toothy smile
                           ("move", "cheek", (0.014, 0.03, 0.012), (0.0030, -0.0030, 0.0030), (0.012, 0.004, 0.006)),
                           # wider cheekbones: an oval face
                           ("move", "jaw", (0.013, 0.05, 0.035), (-0.0050, 0, 0), (0.021, 0.0, 0.045)),
                           ("move", "cheek", (0.016, 0.03, 0.014), (0.0030, -0.0020, 0.0), (0.006, 0.010, -0.024)),
                           ("scale", "jaw", (0.05, 0.08, 0.05), (0.84, 1.0, 1.0), (-0.062, 0, 0)),
                           ("scale", "chin", (0.030, 0.03, 0.020), (0.88, 1.0, 1.0)),
                           ("move", "jaw", (0.022, 0.045, 0.030), (-0.0050, 0, 0), (0, 0, 0.010)),
                           ("move", "jaw", (0.026, 0.045, 0.024), (0.0010, -0.002, 0.0), (-0.006, 0, -0.016)),
                           ("move", "chin", (0.014, 0.02, 0.012), (0, -0.0025, -0.003)),
                           # a broad nose with a round tip
                           ("scale", "nose_tip", (0.012, 0.013, 0.010), (1.08, 1.0, 1.02), (0, 0.004, 0)),
                           ("move", "ala", (0.007, 0.012, 0.008), (0.0008, 0.0, 0)),
                           # full lips in a wide smile
                           ("scale", "mouth", (0.040, 0.025, 0.016), (1.14, 1.0, 1.0)),
                           ("move", "corner", (0.009, 0.013, 0.008), (0.0018, 0.003, 0.0046)),
                           # narrow, smiling eyes
                           ("scale", "eye", (0.014, 0.02, 0.009), (0.88, 1.0, 1.0)),
                           ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0012, 0.0064), (0, -0.01, -0.0108)),
                           ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0018), (0, -0.008, 0.0085)),
                       ]),
    "lale": dict(base="hombre", src="lale.jpg", armX=0.23, muscle=0.0, skin=0xd6a07e, eyes=0x2a1a10, eyeTex=True, eyeScale=0.92, eyeBack=0.0014, lidsOver=True,
                       lowerFace=0.0100, gazeUp=1.0, smile=1.0, teeth=(0.0066, 0.0036), openW=0.052, teethW=0.0325, mouthR=0.055, bagW=0.038, smileCurve=0.0052, lipW=0.035, lipUp=0.0026, lipLo=0.0095, teethColor=0xeae4d8, lipColor=0x9a5552, lipAlpha=0.55,
                       browColor=0x140f0c, browArch=0.40, browSlope=0.0040, browPeak=1.5, browY=0.0150, browThick=0.0030, browIn=0.0190, browOut=0.0610, browTail=0.0050, browNoise=0.2, browSoft=0.0018, browAlpha=0.78, lashW=0.0018,
                       irisDeg=33, eyeWhite=(0.80, 0.75, 0.70), fold=0.50, foldOut=0.016, crow=0.05, stubble=0.05, moustache=0.0, moustY=0.0120, goatee=0.0, goateeTop=0.020, goateeW=0.015, goateeLow=1.532, candado=None, beardColor=0x16110e,   earringColor=0xeef0f4, watch=0xc0c4c8, blush=0.06, blushColor=0xa85a48,
                       # short dark hair with volume, swept up and back off the forehead
                       hair="corto", hairColor=0x121010, hairRough=0.78, fade=dict(low=1.600, high=1.690, alpha=0.60), short=dict(top=0.044, side=0.004, front=0.0, tuck=0.012, cap=0.30, n=3600, seed=11, over=0.0, long=0.070, longSide=0.008, messy=0.25, wave=0.60, sweep=0.35, w=0.0036, **{"from": (-0.030, -0.115, 1.700)}), scalpSoft=0.008,
                       hairline=[(0.0, 1.726), (0.30, 1.728), (0.50, 1.724), (0.62, 1.702), (0.72, 1.678), (0.85, 1.672), (1.05, 1.676), (1.30, 1.662), (1.60, 1.652), (2.2, 1.648), (3.1416, 1.640)],
                       tee=dict(color=0x151517, rough=0.70, vneck=1.405, vslope=1.10, neckBack=1.502, sleeve=0.918, hem=0.885, ease=0.016, slope=0.09, sleeveEase=1.0, wrist=0.012, decimate=0.6,
                               jacket=dict(yoke=1.34, quilt=0.11, puff=0.0, color2=0xe6e0d0, rough2=0.70, hemBand=0.026, pocket=0x151517,
                                           under=dict(color=0xeeebe4, neck=1.4790, slope=0.9, halfW=0.090)),
                               collar=dict(color=0x151517, fleece=0x151517, high=0.040, wide=0.142, rise=0.030, back=0.012, strip=6, tuft=0.0, hoodDrop=1.325, zip=0x2a2a2a, tape=0x151517, pull=0x9a9a9a)),
                       shorts=dict(color=0x1e2230, hem=0.075, flare=0.010, notch=0.0), shoes=0x161616, bodyDecimate=0,
                       face=[
                           # a young oval face with a wide, toothy smile and a pointed chin
                           ("move", "cheek", (0.014, 0.03, 0.012), (0.0030, -0.0030, 0.0030), (0.012, 0.004, 0.006)),
                           # wider cheekbones: an oval face
                           ("move", "jaw", (0.013, 0.05, 0.035), (-0.0060, 0, 0), (0.021, 0.0, 0.045)),
                           ("move", "jaw", (0.013, 0.05, 0.030), (-0.0040, 0, 0), (0.019, 0.01, 0.100)),
                           ("move", "cheek", (0.016, 0.03, 0.014), (0.0030, -0.0020, 0.0), (0.006, 0.010, -0.024)),
                           ("scale", "jaw", (0.05, 0.08, 0.05), (0.80, 1.0, 1.0), (-0.062, 0, 0)),
                           ("scale", "chin", (0.030, 0.03, 0.020), (0.72, 1.0, 1.0)),
                           ("move", "jaw", (0.022, 0.045, 0.030), (-0.0065, 0, 0), (0, 0, 0.010)),
                           ("move", "jaw", (0.026, 0.045, 0.024), (0.0010, -0.002, 0.0), (-0.006, 0, -0.016)),
                           ("move", "chin", (0.014, 0.02, 0.012), (0, -0.0030, -0.0050)),
                           # a broad nose with a round tip
                           ("scale", "nose_tip", (0.012, 0.013, 0.010), (1.06, 1.0, 1.02), (0, 0.004, 0)),
                           ("move", "ala", (0.007, 0.012, 0.008), (0.0006, 0.0, 0)),
                           # full lips in a wide smile
                           ("scale", "mouth", (0.040, 0.025, 0.016), (1.14, 1.0, 1.0)),
                           ("move", "corner", (0.009, 0.013, 0.008), (0.0018, 0.003, 0.0046)),
                           # narrow, smiling eyes
                           ("scale", "eye", (0.014, 0.02, 0.009), (0.95, 1.0, 1.0)),
                           ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0012, 0.0078), (0, -0.01, -0.0108)),
                           ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0026), (0, -0.008, 0.0085)),
                       ]),
    "neo": dict(base="hombre", src="neo.jpg", headScale=1.24, robust=-0.0, armX=0.23, muscle=0.0, skin=0xe8bca0, eyes=0x2a1a10, eyeTex=True, eyeScale=0.98, eyeBack=0.0014, lidsOver=True,
                       lowerFace=0.0, gazeUp=1.0, smile=0.15, teeth=(0.0001, 0.0001), teethHidden=True, openW=0.040, teethW=0.0325, mouthR=0.055, bagW=0.038, smileCurve=0.0, lipW=0.027, lipUp=0.0026, lipLo=0.0095, teethColor=0xeae4d8, lipColor=0x9a5552, lipAlpha=0.55,
                       browColor=0x140f0c, browArch=0.40, browSlope=0.0040, browPeak=1.5, browY=0.0150, browThick=0.0024, browIn=0.0190, browOut=0.0610, browTail=0.0050, browNoise=0.2, browSoft=0.0018, browAlpha=0.6, lashW=0.0018,
                       irisDeg=33, eyeWhite=(0.80, 0.75, 0.70), fold=0.0, foldOut=0.016, crow=0.0, stubble=0.0, moustache=0.0, moustY=0.0120, goatee=0.0, goateeTop=0.020, goateeW=0.015, goateeLow=1.532, candado=None, beardColor=0x16110e,   earringColor=0xeef0f4, watch=0xc0c4c8, blush=0.25, blushColor=0xa85a48,
                       # short dark hair with volume, swept up and back off the forehead
                       hair="corto", hairColor=0x2a1c14, hairRough=0.78, short=dict(top=0.036, side=0.012, front=0.018, tuck=0.012, cap=0.30, n=3600, seed=3, over=0.012, long=0.044, longSide=0.028, messy=0.15, wave=0.40, sweep=0.5, w=0.0038, **{"from": (0.0, 0.030, 1.840)}), scalpSoft=0.008,
                       hairline=[(0.0, 1.726), (0.30, 1.728), (0.50, 1.724), (0.62, 1.702), (0.72, 1.678), (0.85, 1.672), (1.05, 1.676), (1.30, 1.662), (1.60, 1.652), (2.2, 1.648), (3.1416, 1.640)],
                       tee=dict(color=0xc9b79a, rough=0.70, vneck=1.405, vslope=1.10, neckBack=1.502, sleeve=0.918, hem=0.885, ease=0.016, slope=0.09, sleeveEase=1.0, wrist=0.012, decimate=0.6,
                               jacket=dict(yoke=1.34, quilt=0.11, puff=0.0, color2=0xc9b79a, rough2=0.70, hemBand=0.026, pocket=0x151517,
                                           under=dict(color=0xb0262a, neck=1.4790, slope=0.9, halfW=0.090)),
                               collar=dict(color=0xc9b79a, fleece=0xc9b79a, high=0.040, wide=0.142, rise=0.030, back=0.012, strip=6, tuft=0.0, hoodDrop=1.325, zip=0x2a2a2a, tape=0x151517, pull=0x9a9a9a)),
                       shorts=dict(color=0x1e2230, hem=0.075, flare=0.010, notch=0.0), shoes=0x161616, bodyDecimate=0,
                       face=[
                           # a small child's round face: full cheeks, a small chin, a button nose, a small closed mouth
                           ("move", "cheek", (0.018, 0.03, 0.018), (0.0040, -0.0030, 0.0), (0.008, 0.012, -0.030)),
                           ("move", "chin", (0.022, 0.03, 0.018), (0, 0.0020, 0.0080)),
                           ("scale", "jaw", (0.05, 0.08, 0.05), (0.92, 1.0, 1.0), (-0.062, 0, 0)),
                           ("scale", "nose_tip", (0.016, 0.016, 0.018), (0.88, 0.78, 0.72), (0, 0, 0.012)),
                           ("move", "nose_tip", (0.012, 0.012, 0.010), (0, 0.0040, 0.0050)),
                           ("move", "ala", (0.008, 0.012, 0.008), (-0.0010, 0.0020, 0.0040)),
                           # a short lower face: mouth and chin come up, full round cheeks
                           ("move", "corner", (0.009, 0.013, 0.008), (0.0, 0.0, 0.0016)),
                           ("move", "cheek", (0.022, 0.03, 0.022), (0.0045, -0.0020, 0.0), (0.012, 0.020, -0.040)),
                           ("move", "bridge", (0.010, 0.02, 0.016), (0, 0.0030, 0)),
                           ("scale", "mouth", (0.040, 0.025, 0.016), (0.68, 1.0, 1.0)),
                           # no folds beside the nose nor bags under the eyes: smooth, full skin
                           ("move", "cheek", (0.014, 0.03, 0.014), (0.0, -0.0040, 0.0), (-0.014, -0.004, -0.012)),
                           ("move", "eye", (0.016, 0.02, 0.008), (0, -0.0030, 0.0), (0, -0.006, -0.016)),
                       ]),
    "nesvitor": dict(base="hombre", src="nestor.jpg", armX=0.235, muscle=0.002, skin=0x99664a, eyes=0x2a1a10, eyeTex=True, eyeScale=0.86, eyeBack=0.0006, lidsOver=True,
                      lowerFace=0.0130, gazeUp=2.0, smile=0.10, teeth=(0.0001, 0.0001), teethHidden=True, openW=0.036, teethW=0.032, mouthR=0.052, bagW=0.036, smileCurve=0.0, lipW=0.030, lipUp=0.0022, lipLo=0.0070, teethColor=0xeae4d8, lipColor=0x8a5448, lipAlpha=0.35,
                      browColor=0x3a3430, browArch=0.30, browSlope=0.0040, browPeak=1.4, browY=0.0130, browThick=0.0036, browIn=0.0170, browOut=0.0600, browTail=0.0040, browNoise=0.2, browSoft=0.0016, browAlpha=0.80, lashW=0.0016,
                      irisDeg=33, eyeWhite=(0.80, 0.75, 0.70), fold=1.0, foldOut=0.016, crow=1.0, foreheadLines=0.75, stubble=0.40, moustache=1.0, moustY=0.0125, moustThick=0.0072, moustW=0.039, moustMin=0.95, moustTuft=0.0, stubbleLip=0.2, beardColor=0x282422,
                      # an older man: short grey-black hair combed straight back, receding at the temples
                      hair="corto", hairColor=0x3c3936, hairRough=0.70, short=dict(top=0.010, side=0.004, front=0.0, tuck=0.012, cap=0.30, n=3200, seed=4, over=0.0, long=0.034, longSide=0.014, messy=0.06, wave=0.15, sweep=0.0, w=0.0024, **{"from": (0.0, -0.125, 1.700)}), scalpSoft=0.008,
                      hairline=[(0.0, 1.742), (0.35, 1.748), (0.55, 1.744), (0.72, 1.712), (0.88, 1.672), (1.02, 1.650),
                                (1.15, 1.652), (1.25, 1.660), (1.48, 1.660), (1.62, 1.636), (3.1416, 1.585)],
                      # a black fleece zip jacket over a white shirt, grey trousers
                      tee=dict(color=0x18181a, rough=0.95, vneck=1.405, vslope=1.10, neckBack=1.502, sleeve=0.918, hem=0.885, ease=0.016, slope=0.09, sleeveEase=1.0, wrist=0.012, decimate=0.6, 
                               jacket=dict(yoke=0.3, quilt=0.11, puff=0.0, color2=0x18181a, rough2=0.95, hemBand=0.026, pockets=((0.088, 1.115),), pocket=0x0e0e0e,
                                           under=[dict(color=0xe0b020, neck=1.4550, slope=0.9, halfW=0.050, low=1.300, out=0.0330), dict(color=0xeef0f2, neck=1.3700, slope=1.9, halfW=0.062, low=0.900, out=0.0360, checks=(0x8fb0dc, 0.034, 0.05))]),
                               collar=dict(color=0x161414, fleece=0x161414, high=0.030, wide=0.142, rise=0.020, back=0.012, strip=6, tuft=0.0, hoodDrop=1.325, noZip=True, zip=0x2a2a2a, tape=0x101010, pull=0x9a9a9a)),
                      shorts=dict(color=0x3a3a40, hem=0.075, flare=0.010, notch=0.0), shoes=0x1a1612, bodyDecimate=0,
                      face=[
                          # a broad, weathered face with a square jaw
                          ("scale", "jaw", (0.05, 0.08, 0.05), (0.92, 1.0, 1.0), (-0.062, 0, 0)),
                          ("move", "jaw", (0.022, 0.045, 0.024), (-0.0030, 0, -0.0015)),
                          ("move", "cheek", (0.018, 0.03, 0.018), (-0.0048, 0.0022, 0.0), (0.0, 0.0, -0.022)),
                          # a broad nose with a wide base
                          ("scale", "nose_tip", (0.012, 0.013, 0.010), (1.22, 1.0, 1.04), (0, 0.004, 0)),
                          ("move", "ala", (0.007, 0.012, 0.008), (0.0022, 0.0, 0)),
                          # a straight, serious mouth with the corners slightly down
                          ("move", "corner", (0.009, 0.013, 0.008), (0.0, 0.0, -0.0012)),
                          # heavy upper lids and bags under narrow eyes
                          ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0010, 0.0034), (0, -0.01, -0.0108)),
                          ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0008, -0.0034), (0, -0.008, 0.0085)),
                      ]),
    "tote": dict(base="hombre", src="tote.jpg", robust=0.030, armX=0.235, muscle=0.002, skin=0xb27e60, eyes=0x2a1a10, eyeTex=True, bracelets=[("Left", "reloj", 0.036, 0xc8b480)], eyeScale=0.86, eyeBack=0.0006, lidsOver=True,
                      lowerFace=0.0100, gazeUp=2.0, smile=0.10, teeth=(0.0001, 0.0001), teethHidden=True, openW=0.036, teethW=0.032, mouthR=0.052, bagW=0.036, smileCurve=0.0, lipW=0.030, lipUp=0.0022, lipLo=0.0070, teethColor=0xeae4d8, lipColor=0x8a5448, lipAlpha=0.35,
                      browColor=0x1e1a18, browArch=0.30, browSlope=0.0040, browPeak=1.4, browY=0.0130, browThick=0.0036, browIn=0.0170, browOut=0.0600, browTail=0.0040, browNoise=0.2, browSoft=0.0016, browAlpha=0.80, lashW=0.0016,
                      irisDeg=33, eyeWhite=(0.80, 0.75, 0.70), fold=1.0, foldOut=0.016, crow=0.6, foreheadLines=0.35, stubble=0.15, beardColor=0x3a3632, glasses=dict(rect=(0.0285, 0.0155, 3.2), wire=0.0014, color=0x1a1a1c, lens=0x161214, off=0.011, out=0.003, up=0.000),
                      # an older, sturdy man: short black hair with a side part, dark sunglasses
                      hair="corto", hairColor=0x1e1c1a, hairRough=0.70, short=dict(top=0.020, side=0.006, front=0.020, tuck=0.012, cap=0.30, n=3600, seed=4, over=0.0, long=0.052, longSide=0.016, messy=0.06, wave=0.15, sweep=0.0, w=0.0024, **{"from": (0.045, -0.110, 1.710)}), scalpSoft=0.008,
                      hairline=[(0.0, 1.742), (0.35, 1.748), (0.55, 1.744), (0.72, 1.712), (0.88, 1.672), (1.02, 1.650),
                                (1.15, 1.652), (1.25, 1.660), (1.48, 1.660), (1.62, 1.636), (3.1416, 1.585)],
                      # a pink striped shirt, grey trousers, brown shoes
                      tee=dict(color=0xe6c4d0, rough=0.95, vneck=1.360, relief=dict(tile=0.05, strength=0.18, depth=3.0), vslope=1.15, neckBack=1.515, sleeve=1.040, hem=0.880, ease=0.016, slope=0.08,
                                polo=dict(smooth=9, buttons=(1.300, 1.220, 1.140, 1.060), edge=[(0.055, -0.118, 1.330), (0.104, -0.088, 1.378), (0.124, -0.012, 1.480), (0.084, 0.062, 1.502), (0, 0.090, 1.502)])),
                       shorts=dict(color=0x8a8681, hem=0.075, flare=0.010, notch=0.0), shoes=0x5a3a24,
                      face=[
                          # a broad, weathered face with a square jaw
                          ("move", "jaw", (0.022, 0.045, 0.024), (0.0020, 0, -0.0015)),
                          ("move", "cheek", (0.016, 0.03, 0.014), (-0.0020, 0.0010, 0.0), (0.0, 0.0, -0.020)),
                          # a broad nose with a wide base
                          ("scale", "nose_tip", (0.012, 0.013, 0.010), (1.22, 1.0, 1.04), (0, 0.004, 0)),
                          ("move", "ala", (0.007, 0.012, 0.008), (0.0022, 0.0, 0)),
                          # a straight, serious mouth with the corners slightly down
                          ("move", "corner", (0.009, 0.013, 0.008), (0.0, 0.0, -0.0012)),
                          # heavy upper lids and bags under narrow eyes
                          ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0010, 0.0034), (0, -0.01, -0.0108)),
                          ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0008, -0.0034), (0, -0.008, 0.0085)),
                      ]),
    "shalva": dict(base="hombre", src="josedrilo_maite_shalva.jpg (derecha)", armX=0.235, muscle=0.002, skin=0xd9a688, eyes=0x2a1a10, eyeTex=True, eyeScale=0.94, eyeBack=0.0006, lidsOver=True,
                      lowerFace=0.0100, gazeUp=2.0, smile=0.18, teeth=(0.0001, 0.0001), teethHidden=True, openW=0.036, teethW=0.032, mouthR=0.052, bagW=0.036, smileCurve=0.0040, lipW=0.030, lipUp=0.0022, lipLo=0.0070, teethColor=0xeae4d8, lipColor=0x8a5448, lipAlpha=0.35,
                      browColor=0x33241a, browArch=0.30, browSlope=0.0040, browPeak=1.4, browY=0.0130, browThick=0.0036, browIn=0.0170, browOut=0.0600, browTail=0.0040, browNoise=0.2, browSoft=0.0016, browAlpha=0.80, lashW=0.0016,
                      irisDeg=33, eyeWhite=(0.80, 0.75, 0.70), fold=0.10, foldOut=0.016, crow=0.0, stubble=0.12, stubbleLip=0.25, beardColor=0x4a3a30,
                      # an older man: short grey-black hair combed straight back, receding at the temples
                      hair="corto", hairColor=0x3a2a1e, hairRough=0.70, short=dict(top=0.022, side=0.006, front=0.022, tuck=0.012, cap=0.30, n=3200, seed=4, over=0.0, long=0.040, longSide=0.016, messy=0.22, wave=0.45, sweep=0.0, w=0.0024, **{"from": (0.0, 0.02, 1.76)}), scalpSoft=0.008,
                      hairline=[(0.0, 1.722), (0.35, 1.722), (0.55, 1.716), (0.72, 1.697), (0.88, 1.668), (1.02, 1.650),
                                (1.15, 1.652), (1.25, 1.660), (1.48, 1.660), (1.62, 1.636), (3.1416, 1.585)],
                      # a black fleece zip jacket over a white shirt, grey trousers
                      tee=dict(color=0x4c5426, rough=0.95, relief=dict(tile=0.018, strength=0.9, depth=3.0), vneck=1.405, vslope=1.10, neckBack=1.502, sleeve=0.918, hem=0.885, ease=0.016, slope=0.09, sleeveEase=1.0, wrist=0.012, decimate=0.6, 
                               jacket=dict(yoke=0.3, quilt=0.0, puff=0.0, color2=0x4c5426, rough2=0.95, hemBand=0.026, pockets=((0.088, 1.115),), pocket=0x4c5426,
                                           under=dict(color=0x4c5426, neck=1.4790, slope=0.9, halfW=0.078)),
                               collar=dict(color=0x4c5426, fleece=0x4c5426, high=0.030, wide=0.142, rise=0.020, back=0.012, strip=6, tuft=0.0, hoodDrop=1.325, noZip=True, zip=0x4c5426, tape=0x4c5426, pull=0x4c5426)),
                      shorts=dict(color=0x7c8894, hem=0.075, flare=0.010, notch=0.0), shoes=0x1a1612, bodyDecimate=0,
                      face=[
                           # a young square face: a firm jaw, full cheeks, a short straight nose, a slight closed smile
                           ("scale", "jaw", (0.05, 0.08, 0.05), (0.95, 1.0, 1.0), (-0.062, 0, 0)),
                           ("move", "cheek", (0.018, 0.03, 0.018), (0.0012, -0.0010, 0.0), (0.008, 0.004, -0.026)),
                           ("scale", "nose_tip", (0.014, 0.014, 0.014), (1.04, 0.96, 0.96)),
                           ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0010, -0.0016), (0, -0.008, 0.0085)),
                       ]),
    "maite": dict(base="mujer", src="josedrilo_maite_shalva.jpg (centro)", armX=0.23, robust=0.0, muscle=-0.008, shoulderDrop=0.035, armDrop=0.015, skin=0xe6b79c, eyes=0x2e1d12, eyeTex=True, eyeScale=0.97, eyeBack=0.0004, lidsOver=True,
                     lowerFace=0.0015, gazeUp=4.0, smile=0.38, hairVol=0.018, teethHidden=True, teeth=(0.0001, 0.0001), teethLow=0.0010, openW=0.034, teethW=0.0330, mouthR=0.056, bagW=0.039, slitZ=1.5730, smileCurve=0.0085, lipW=0.024, lipUp=0.0060, lipLo=0.0085, teethColor=0xe4d9c0, irisDeg=33, eyeWhite=(0.78, 0.73, 0.68), charmOut=0.013,
                     browColor=0x4a3224, browArch=0.20, browPeak=1.2, browY=0.0240, browInner=0.0, browThick=0.0022, browMid=True, browFade=0.010, browIn=0.0160, browOut=0.0650, browTail=0.0020, browNoise=0.12, browSoft=0.0018, browAlpha=0.86,
                     lashW=0.0016, lashOut=0.20, eyeShadow=0.0, lashColor=0x0c0a0a, lipColor=0xb87872, lipAlpha=0.45, crow=0.0, blush=0.16, blushR=0.026, rosy=0.10, blushColor=0xe07a7a, fold=0.15, foldOut=0.014, bodyDecimate=0,
                     # long wavy black hair parted in the middle, falling over the shoulders and the chest
                     hair="largo", hairColor=0x4a2c1c, hairRough=0.62, short=dict(top=0.016, side=0.008, front=0.0, tuck=0.030, cap=0.40, n=0), scalpSoft=0.010,
                     wavy=dict(amp=0.0090, wave=0.090, rows=18, strands=13, strandsUnder=8, clump=0.0195, w=0.0042, root=0.35, long=("rightFront", "rightSide", "rightBack", "leftFront", "leftSide", "leftBack"),
                               locks=dict(rightFront=15, rightSide=14, rightBack=30, leftFront=15, leftSide=14, leftBack=30),
                                # (her right front lock crosses the edge of the brow and comes down over the cheekbone before it falls)
                                rightFront=[[(24, -88, 1718), (-3, -112, 1716), (-35, -106, 1694), (-56, -100, 1668), (-64, -106, 1645), (-66, -108, 1620), (-72, -96, 1595), (-86, -66, 1545), (-104, -85, 1450), (-112, -105, 1360), (-112, -112, 1270)],
                                            [(24, -68, 1740), (1, -93, 1727), (-33, -96, 1711), (-60, -84, 1690), (-74, -80, 1660), (-76, -84, 1625), (-80, -76, 1595), (-90, -52, 1540), (-104, -71, 1450), (-112, -91, 1360), (-112, -98, 1270)],
                                            [(24, -46, 1753), (10, -80, 1739), (-27, -91, 1722), (-62, -72, 1701), (-82, -37, 1682), (-87, 3, 1667), (-87, -16, 1600), (-90, -31, 1530), (-104, -57, 1450), (-112, -77, 1360), (-112, -84, 1270)]],
                                rightSide=[[(24, -36, 1757), (19, -73, 1743), (-15, -92, 1726), (-54, -81, 1704), (-79, -47, 1684), (-87, -6, 1667), (-106, -20, 1650), (-110, -16, 1600), (-110, -12, 1530), (-108, -22, 1445), (-112, -42, 1355), (-112, -52, 1270)],
                                           [(24, -30, 1758), (24, -68, 1744), (-10, -92, 1728), (-53, -81, 1706), (-80, -45, 1684), (-87, 0, 1667), (-106, -8, 1650), (-110, -4, 1600), (-110, 0, 1530), (-108, -10, 1445), (-112, -30, 1355), (-112, -40, 1270)],
                                           [(24, -24, 1759), (30, -63, 1745), (-4, -91, 1729), (-51, -83, 1707), (-80, -43, 1685), (-86, 6, 1667), (-106, 4, 1650), (-110, 8, 1600), (-110, 12, 1530), (-108, 2, 1445), (-112, -18, 1355), (-112, -28, 1270)]],
                                rightBack=[[(24, -24, 1759), (29, -63, 1745), (-5, -91, 1729), (-52, -81, 1707), (-81, -41, 1685), (-86, 9, 1667), (-92, 30, 1590), (-92, 55, 1520), (-92, 80, 1440), (-88, 90, 1350), (-86, 90, 1260)],
                                           [(24, 0, 1759), (36, 33, 1744), (18, 65, 1729), (-19, 78, 1710), (-57, 63, 1688), (-80, 31, 1668), (-84, 50, 1590), (-84, 67, 1520), (-84, 86, 1440), (-80, 90, 1350), (-80, 90, 1260)],
                                           [(24, 22, 1753), (22, 53, 1738), (3, 73, 1723), (-24, 79, 1705), (-50, 71, 1686), (-70, 51, 1668), (-72, 70, 1590), (-72, 79, 1520), (-72, 92, 1440), (-70, 90, 1350), (-70, 90, 1260)],
                                           [(24, 42, 1742), (17, 65, 1728), (1, 79, 1713), (-18, 84, 1698), (-38, 81, 1683), (-56, 70, 1669), (-58, 90, 1590), (-58, 91, 1520), (-58, 98, 1440), (-56, 90, 1350), (-56, 90, 1260)],
                                           [(24, 60, 1723), (16, 76, 1712), (4, 85, 1701), (-10, 89, 1691), (-25, 88, 1680), (-39, 84, 1670), (-42, 110, 1590), (-42, 103, 1520), (-42, 104, 1440), (-39, 90, 1350), (-39, 90, 1260)],
                                           [(24, 74, 1698), (18, 85, 1692), (9, 89, 1686), (0, 92, 1681), (-9, 93, 1675), (-18, 93, 1670), (-24, 130, 1590), (-24, 115, 1520), (-24, 110, 1440), (-20, 90, 1350), (-18, 90, 1260)],
                                           [(24, 84, 1662), (20, 90, 1664), (15, 92, 1666), (9, 94, 1667), (4, 95, 1669), (-2, 95, 1670), (-6, 150, 1590), (-6, 127, 1520), (-6, 116, 1440), (-2, 90, 1350), (-2, 90, 1260)]],
                                # (her left front hair follows the whole edge of the face down to the neck, then goes back behind the shoulder)
                                leftFront=[[(28, -88, 1718), (47, -90, 1705), (62, -86, 1690), (72, -82, 1668), (76, -86, 1640), (76, -90, 1610), (72, -92, 1580), (66, -90, 1552), (64, -70, 1510), (80, -30, 1460), (100, 10, 1400), (108, 40, 1330), (106, 60, 1260)],
                                           [(28, -68, 1740), (49, -74, 1722), (66, -70, 1704), (78, -64, 1680), (82, -70, 1645), (82, -76, 1610), (78, -78, 1580), (72, -74, 1550), (70, -55, 1510), (86, -18, 1460), (104, 22, 1400), (110, 48, 1330), (108, 66, 1260)],
                                           [(28, -46, 1753), (51, -53, 1733), (68, -48, 1714), (80, -40, 1694), (86, -44, 1660), (88, -52, 1620), (86, -56, 1585), (82, -52, 1550), (80, -38, 1510), (92, -6, 1460), (106, 30, 1400), (110, 54, 1330), (108, 70, 1260)]],
                                leftSide=[[(28, -36, 1757), (52, -44, 1736), (68, -40, 1717), (78, -31, 1699), (84, -19, 1683), (87, -6, 1667), (106, -20, 1650), (110, -16, 1600), (110, -12, 1530), (108, -22, 1445), (112, -42, 1355), (112, -52, 1270)],
                                          [(28, -30, 1758), (54, -37, 1738), (69, -32, 1718), (79, -23, 1700), (85, -12, 1683), (87, 0, 1667), (106, -8, 1650), (110, -4, 1600), (110, 0, 1530), (108, -10, 1445), (112, -30, 1355), (112, -40, 1270)],
                                          [(28, -24, 1759), (55, -28, 1739), (70, -23, 1719), (79, -15, 1701), (84, -5, 1684), (86, 6, 1667), (106, 4, 1650), (110, 8, 1600), (110, 12, 1530), (108, 2, 1445), (112, -18, 1355), (112, -28, 1270)]],
                                leftBack=[[(28, -24, 1759), (55, -28, 1739), (70, -22, 1719), (79, -13, 1701), (84, -2, 1684), (86, 9, 1667), (92, 30, 1590), (92, 55, 1520), (92, 80, 1440), (88, 90, 1350), (86, 90, 1260)],
                                          [(28, 0, 1759), (53, 12, 1739), (65, 19, 1720), (73, 24, 1702), (78, 28, 1685), (80, 31, 1668), (84, 50, 1590), (84, 67, 1520), (84, 86, 1440), (80, 90, 1350), (80, 90, 1260)],
                                          [(28, 22, 1753), (44, 38, 1734), (54, 46, 1717), (61, 50, 1700), (67, 52, 1684), (70, 51, 1668), (72, 70, 1590), (72, 79, 1520), (72, 92, 1440), (70, 90, 1350), (70, 90, 1260)],
                                          [(28, 42, 1742), (37, 56, 1725), (44, 63, 1710), (48, 67, 1696), (52, 70, 1682), (56, 70, 1669), (58, 90, 1590), (58, 91, 1520), (58, 98, 1440), (56, 90, 1350), (56, 90, 1260)],
                                          [(28, 60, 1723), (32, 70, 1711), (35, 75, 1700), (36, 79, 1689), (38, 82, 1679), (39, 84, 1670), (42, 110, 1590), (42, 103, 1520), (42, 104, 1440), (39, 90, 1350), (39, 90, 1260)],
                                          [(28, 74, 1698), (28, 82, 1692), (26, 85, 1686), (23, 88, 1680), (21, 90, 1675), (18, 93, 1670), (24, 130, 1590), (24, 115, 1520), (24, 110, 1440), (20, 90, 1350), (18, 90, 1260)],
                                          [(28, 84, 1662), (24, 89, 1664), (18, 91, 1666), (13, 93, 1667), (8, 94, 1669), (2, 95, 1670), (6, 150, 1590), (6, 127, 1520), (6, 116, 1440), (2, 90, 1350), (2, 90, 1260)]]),
                     hairSide=-0.040, hairSideAt=0.42, hairline=[(0.0, 1.722), (0.30, 1.712), (0.52, 1.700), (0.70, 1.678), (0.86, 1.650), (1.00, 1.640), (1.12, 1.630), (1.22, 1.575), (1.50, 1.565), (1.70, 1.575), (3.1416, 1.585)],
                     # an olive-brown jacket over a grey top, dark trousers
                     tee=dict(color=0x5a5342, rough=0.78, vneck=1.235, vslope=2.9, neckBack=1.522, sleeve=0.925, hem=0.860, ease=0.008, slope=0.08, sleeveEase=0.5, straightSleeve=0.9, crease=0.25, wrist=0.012, decimate=0.6,
                              jacket=dict(yoke=0.3, quilt=0.11, puff=0.0, color2=0x5a5342, rough2=0.78, under=dict(color=0x8a8a8c, neck=1.316, slope=1.75, halfW=0.100)),
                              suit=dict(openCollar=1.320, shirt=0x8a8a8c, seam=0x0a0a0c, button=0x0c0c0e, lapel=0.058, buttons=(1.222,))),
                     shorts=dict(color=0x2a2c34, hem=0.070, flare=0.010, notch=0.0), boots=dict(color=0x141416, sole=0x1c1c1e),
                     face=[
                         # an oval face with full cheeks, a soft jaw and a rounded chin
                         ("scale", "jaw", (0.05, 0.08, 0.05), (0.92, 1.0, 1.0), (-0.062, 0, 0)),
                         ("move", "jaw", (0.022, 0.04, 0.022), (-0.0030, 0, 0.0015), (-0.004, 0, -0.022)),
                          ("move", "jaw", (0.026, 0.045, 0.024), (-0.0035, -0.002, 0.0), (-0.006, 0, -0.016)),
                         ("move", "jaw", (0.026, 0.045, 0.03), (0.0010, -0.003, 0.0)),
                         ("move", "cheek", (0.018, 0.03, 0.016), (0.0012, -0.0030, 0.0040)),
                         ("move", "cheek", (0.018, 0.03, 0.018), (0.0, -0.0008, -0.002), (0.008, 0.004, -0.026)),
                         ("scale", "chin", (0.024, 0.02, 0.016), (1.00, 1.0, 1.0)),
                          ("move", "chin", (0.022, 0.02, 0.016), (0, -0.0030, -0.0045)),
                         # the ears close to the head, under the hair
                         ("move", "jaw", (0.012, 0.022, 0.028), (-0.026, 0.008, 0.0), (0.030, 0.074, 0.066)),
                         # the forehead upright, its corners round
                         ("move", "bridge", (0.034, 0.05, 0.014), (0, -0.0040, 0.001), (0, 0.025, 0.080)),
                         # a straight nose with a round, full tip
                         ("move", "bridge", (0.007, 0.02, 0.014), (0, -0.0012, 0), (0, 0, -0.006)),
                         ("scale", "nose_tip", (0.012, 0.013, 0.009), (0.96, 1.0, 1.03), (0, 0.004, 0)),
                         ("move", "ala", (0.007, 0.012, 0.008), (-0.0008, -0.0004, 0)),
                          # narrow nostrils
                          ("move", "ala", (0.009, 0.012, 0.008), (-0.0014, 0, 0.0)),
                         # a closed, soft smile, higher at her right corner
                         # (the mouth is a slanted line, not a V: her right half higher, and only the very ends turn up)
                         ("moveR", "corner", (0.016, 0.015, 0.008), (0.0, 0.0008, 0.0), (-0.006, 0, 0)),
                         ("moveL", "corner", (0.016, 0.015, 0.008), (0.0, 0.0, 0.0), (-0.006, 0, 0)),
                         ("scale", "mouth", (0.040, 0.025, 0.016), (0.97, 1.0, 1.0)),
                         ("move", "mouth", (0.020, 0.012, 0.005), (0, 0.0016, -0.0008), (0, 0, 0.004)),
                         ("move", "mouth", (0.018, 0.012, 0.006), (0, 0.0055, 0.0), (0, 0, -0.010)),
                         ("scale", "mouth", (0.016, 0.014, 0.006), (0.86, 1.0, 1.0), (0, 0, -0.010)),
                         ("move", "corner", (0.0065, 0.011, 0.0060), (0.0012, 0.0020, 0.0015), (0.002, 0, 0)),
                         ("move", "corner", (0.012, 0.015, 0.012), (0.001, -0.0006, 0.002), (0.013, 0, 0.014)),
                         # small almond eyes, narrowed by the smile
                          ("scale", "eye", (0.014, 0.02, 0.009), (0.97, 1.0, 1.0)),
                         ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0014, 0.0050), (0, -0.01, -0.0108)),
                         # the lower lids stand out: a soft roll under each eye
                         ("move", "eye", (0.011, 0.02, 0.0030), (0, -0.0026, 0.0006), (0, -0.012, -0.0128)),
                         ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0008), (0, -0.008, 0.0085)),
                         ("move", "eye", (0.0060, 0.02, 0.006), (0.0026, 0, 0.0002), (0.0145, 0, 0.001)),
                     ]),
    "malena": dict(base="mujer", src="ivelyna_malena.jpg (derecha)", armX=0.23, robust=0.008, shoulderDrop=0.035, shoulderBelow=0.13, armDrop=0.015, muscle=-0.010, skin=0xdcaa8c, eyes=0x2e1d12, eyeTex=True, eyeScale=0.92, eyeBack=0.0004, lidsOver=True,
                     lowerFace=0.0015, gazeUp=4.0, smile=0.55, teeth=(0.0026, 0.0040), teethLow=0.0010, openW=0.034, teethW=0.0330, mouthR=0.056, bagW=0.039, slitZ=1.5730, smileCurve=0.0075, lipW=0.024, lipUp=0.0060, lipLo=0.0085, teethColor=0xe4d9c0, irisDeg=33, eyeWhite=(0.78, 0.73, 0.68), charmOut=0.013,
                     browColor=0x1c1410, browArch=1.0, browPeak=1.2, browY=0.0175, browInner=0.0014, browThick=0.0030, browMid=True, browFade=0.010, browIn=0.0160, browOut=0.0650, browTail=0.0072, browNoise=0.12, browSoft=0.0018, browAlpha=0.68,
                     lashW=0.0024, lashOut=0.25, eyeShadow=0.0, lipColor=0xcc6672, lipAlpha=0.70, blush=0.30, blushR=0.026, rosy=0.10, blushColor=0xe07a7a, fold=0.15, foldOut=0.014, bodyDecimate=0,
                     # black hair pulled back tight into a bun
                     hair="corto", hairColor=0x16110f, hairRough=0.70, short=dict(top=0.006, side=0.003, front=0.0, tuck=0.012, cap=0.30, n=3200, seed=4, over=0.0, long=0.034, longSide=0.014, messy=0.06, wave=0.15, sweep=0.0, w=0.0024, **{"from": (0.0, -0.125, 1.700)}), scalpSoft=0.008,
                      hairline=[(0.0, 1.722), (0.30, 1.716), (0.52, 1.706), (0.70, 1.686), (0.86, 1.660), (1.00, 1.646), (1.12, 1.640), (1.25, 1.650), (1.48, 1.652), (1.62, 1.632), (3.1416, 1.585)], bun=dict(back=True, rope=0.010, twists=7, coils=((0.026, 0.0), (0.012, 0.012)), at=(0.0, 0.078, 1.690)),
                     # a long beige coat over a white high-neck blouse, wide white trousers
                     tee=dict(color=0xd8c0a6, rough=0.78, vneck=1.235, vslope=2.9, neckBack=1.522, sleeve=0.925, hem=0.790, ease=0.008, slope=0.08, sleeveEase=0.5, straightSleeve=0.9, crease=0.25, wrist=0.012, decimate=0.6,
                              jacket=dict(yoke=0.3, quilt=0.11, puff=0.0, color2=0xd8c0a6, rough2=0.78, under=dict(color=0xf4f2ec, neck=1.482, slope=0.9, halfW=0.078)),
                              suit=dict(openCollar=1.410, shirt=0xf4f2ec, seam=0xb8a088, button=0xd0b89c, lapel=0.058, buttons=(1.222,))),
                     shorts=dict(color=0xf2f0ea, hem=0.070, flare=0.010, notch=0.0), boots=dict(color=0xeeeae2, sole=0xd8d4cc), skirt=dict(color=0xd8c0a6, waist=1.010, len=0.500, flare=0.30, folds=False, smoothZ=6),
                     face=[
                         # a round, full face: wide cheeks, a soft jaw and a short round chin
                         ("scale", "jaw", (0.05, 0.08, 0.05), (0.93, 1.0, 1.0), (-0.062, 0, 0)),
                          ("move", "jaw", (0.026, 0.045, 0.024), (-0.0010, -0.002, 0.0), (-0.006, 0, -0.016)),
                         ("move", "jaw", (0.026, 0.045, 0.03), (0.0010, -0.003, 0.0)),
                         ("move", "cheek", (0.018, 0.03, 0.016), (0.0012, -0.0024, 0.0036)),
                         ("move", "cheek", (0.018, 0.03, 0.018), (0.0, -0.0008, -0.002), (0.008, 0.004, -0.026)),
                         ("scale", "chin", (0.024, 0.02, 0.016), (1.0, 1.0, 1.0)),
                          ("move", "chin", (0.026, 0.02, 0.018), (0, -0.0010, 0.0060)),
                         # the ears close to the head, under the hair
                         ("move", "jaw", (0.012, 0.022, 0.028), (-0.026, 0.008, 0.0), (0.030, 0.074, 0.066)),
                         # the forehead upright, its corners round
                         ("move", "bridge", (0.034, 0.05, 0.014), (0, -0.0040, 0.001), (0, 0.025, 0.080)),
                         # a straight nose with a round, full tip
                         ("move", "bridge", (0.007, 0.02, 0.014), (0, -0.0012, 0), (0, 0, -0.006)),
                         ("scale", "nose_tip", (0.012, 0.013, 0.009), (0.96, 1.0, 1.03), (0, 0.004, 0)),
                         ("move", "ala", (0.007, 0.012, 0.008), (-0.0008, -0.0004, 0)),
                          # narrow nostrils
                          ("move", "ala", (0.009, 0.012, 0.008), (-0.0014, 0, 0.0)),
                         # a wide, open smile that lifts the cheeks
                         ("scale", "mouth", (0.040, 0.025, 0.016), (0.97, 1.0, 1.0)),
                         ("move", "mouth", (0.020, 0.012, 0.005), (0, 0.0016, -0.0040), (0, 0, 0.004)),
                         ("move", "mouth", (0.018, 0.012, 0.006), (0, 0.0055, 0.0), (0, 0, -0.010)),
                         ("scale", "mouth", (0.016, 0.014, 0.006), (0.86, 1.0, 1.0), (0, 0, -0.010)),
                         ("move", "corner", (0.009, 0.013, 0.008), (0.0015, 0.003, 0.0045)),
                         ("move", "corner", (0.012, 0.015, 0.012), (0.001, -0.0006, 0.002), (0.013, 0, 0.014)),
                         # small almond eyes, narrowed by the smile
                          ("scale", "eye", (0.014, 0.02, 0.009), (0.97, 1.0, 1.0)),
                         ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0014, 0.0050), (0, -0.01, -0.0108)),
                         ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0036), (0, -0.008, 0.0085)),
                         ("move", "eye", (0.0060, 0.02, 0.006), (0.0026, 0, 0.0002), (0.0145, 0, 0.001)),
                     ]),
    "sadhguru": dict(base="hombre", src="sadguru.jpg", cap=dict(color=0xeadfca, back=0xeadfca, off=0.014, bulge=0.020, ridge=0.0035, ridges=7, brim=0.0, button=False),
                       beard=dict(tip=1.345, puff=0.30, curl=0.05, locks=0.050), armX=0.235, muscle=0.002, skin=0x8e5f44, eyes=0x2a1a10, eyeTex=True, eyeScale=0.86, eyeBack=0.0006, lidsOver=True,
                      lowerFace=0.0100, gazeUp=2.0, smile=0.10, teeth=(0.0001, 0.0001), teethHidden=True, openW=0.036, teethW=0.032, mouthR=0.052, bagW=0.036, smileCurve=0.0, lipW=0.030, lipUp=0.0022, lipLo=0.0070, teethColor=0xeae4d8, lipColor=0x8a5448, lipAlpha=0.35,
                      browColor=0xdcd8d0, browArch=0.30, browSlope=0.0040, browPeak=1.4, browY=0.0130, browThick=0.0036, browIn=0.0170, browOut=0.0600, browTail=0.0040, browNoise=0.2, browSoft=0.0016, browAlpha=0.80, lashW=0.0016,
                      irisDeg=33, eyeWhite=(0.80, 0.75, 0.70), fold=1.0, foldOut=0.016, crow=1.0, stubble=1.0, moustache=1.0, moustY=0.0125, moustThick=0.0070, moustW=0.040, moustMin=0.95, moustTuft=0.0, stubbleLip=0.2, beardColor=0xe8e4dc,
                      # an older man: short grey-black hair combed straight back, receding at the temples
                      hair="corto", hairColor=0xe6e2da, hairRough=0.70, short=dict(top=0.010, side=0.004, front=0.0, tuck=0.012, cap=0.30, n=3200, seed=4, over=0.0, long=0.050, longSide=0.050, messy=0.06, wave=0.15, sweep=0.0, w=0.0024, **{"from": (0.0, -0.125, 1.700)}), scalpSoft=0.008,
                      hairline=[(0.0, 1.742), (0.35, 1.748), (0.55, 1.744), (0.72, 1.712), (0.88, 1.672), (1.02, 1.650),
                                (1.15, 1.652), (1.25, 1.660), (1.48, 1.660), (1.62, 1.636), (3.1416, 1.585)],
                      # a black fleece zip jacket over a white shirt, grey trousers
                      tee=dict(color=0xf2f0ea, rough=0.95, vneck=1.405, vslope=1.10, neckBack=1.502, sleeve=0.918, hem=0.885, ease=0.016, slope=0.09, sleeveEase=1.0, wrist=0.012, decimate=0.6, 
                               jacket=dict(yoke=0.3, quilt=0.11, puff=0.0, color2=0xf2f0ea, rough2=0.95, hemBand=0.026, pockets=((0.088, 1.115),), pocket=0xf2f0ea,
                                           under=dict(color=0x86b29c, neck=1.4790, slope=0.9, halfW=0.078)),
                               collar=dict(color=0xf2f0ea, fleece=0xf2f0ea, high=0.030, wide=0.142, rise=0.020, back=0.012, strip=6, tuft=0.0, hoodDrop=1.325, zip=0xf2f0ea, tape=0xf2f0ea, pull=0xf2f0ea)),
                      shorts=dict(color=0xf2f0ea, hem=0.075, flare=0.010, notch=0.0), shoes=0x5a3c26, skirt=dict(color=0xf2f0ea, waist=1.010, len=0.440, flare=0.30, folds=False, smoothZ=6),
                      shawl=dict(color=0xa8552a, hem=1.10, point=0.14, rx=0.350, ry=0.235, neck=1.500), bodyDecimate=0,
                      face=[
                          # a broad, weathered face with a square jaw
                          ("move", "jaw", (0.022, 0.045, 0.024), (0.0020, 0, -0.0015)),
                          ("move", "cheek", (0.016, 0.03, 0.014), (-0.0020, 0.0010, 0.0), (0.0, 0.0, -0.020)),
                          # a broad nose with a wide base
                          ("scale", "nose_tip", (0.012, 0.013, 0.010), (1.22, 1.0, 1.04), (0, 0.004, 0)),
                          ("move", "ala", (0.007, 0.012, 0.008), (0.0022, 0.0, 0)),
                          # a straight, serious mouth with the corners slightly down
                          ("move", "corner", (0.009, 0.013, 0.008), (0.0, 0.0, -0.0012)),
                          # heavy upper lids and bags under narrow eyes
                          ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0010, 0.0034), (0, -0.01, -0.0108)),
                          ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0008, -0.0034), (0, -0.008, 0.0085)),
                      ]),
    "kushal": dict(base="hombre", src="lámina de diseño de Berón (2026-12-23)", robust=-0.035, bodyDecimate=0, cap=dict(color=0xa01e2e, back=0xa01e2e, off=0.010, bulge=0.002, knit=0.0009, ribs=44, cuff=0.30, cuffOff=0.006, tall=0.030, rim=(1.724, 1.717, 1.698, 1.678, 1.668, 1.662), brim=0.0, button=False, frontTo=4.0), armX=0.235, muscle=-0.006, skin=0x9c6c4a, eyes=0x2a1a10, eyeTex=True, bracelets=[("Left", "miton", 0.022, 0x2c2630), ("Right", "miton", 0.022, 0x2c2630), ("Left", "banda", 0.040, 0x5a3c26), ("Right", "banda", 0.040, 0x5a3c26), ("Left", "banda", 0.026, 0x3a3038), ("Left", "cuentas", 0.042, 0x8a5a2a), ("Right", "banda", 0.026, 0x3a3038), ("Right", "cuentas", 0.042, 0x8a5a2a)], eyeScale=1.00, eyeBack=0.0006, lidsOver=True,
                      lowerFace=0.0040, gazeUp=2.0, smile=0.20, teeth=(0.0001, 0.0001), teethHidden=True, openW=0.036, teethW=0.032, mouthR=0.052, bagW=0.036, smileCurve=0.0, lipW=0.030, lipUp=0.0022, lipLo=0.0070, teethColor=0xeae4d8, lipColor=0x8a5448, lipAlpha=0.35,
                      browColor=0x1e1a18, browArch=0.30, browSlope=0.0040, browPeak=1.4, browY=0.0130, browThick=0.0036, browIn=0.0170, browOut=0.0600, browTail=0.0040, browNoise=0.2, browSoft=0.0016, browAlpha=0.80, lashW=0.0016,
                      irisDeg=33, eyeWhite=(0.80, 0.75, 0.70), fold=0.0, foldOut=0.016, crow=0.0, stubble=0.0, bindi=0xb01c24, braids=[dict(top=(0.0, 0.088, 1.585), end=(0.0, 0.112, 1.470), r=0.0075, turns=5, n=40, bow=0.004, bowDir=(0, 1, 0), joint="Head", tie=0x6a1c2c, m=6)], bands=[dict(at=(-0.085, 0.118, 0.915), R=0.050, r=0.0028, color=0xb08a3a, axis=(0.25, 1, 0), kz=1.5, joint="Hips"), dict(at=(0.0, 0.0, 1.478), R=0.070, r=0.019, color=0x6a1c2c, ky=1.05, kz=1.9, folds=(2.4, 0.0065)),
                        dict(at=(0.0, -0.020, 0.985), R=0.150, r=0.026, color=0x1e4a3a, kz=1.5, axis=(-0.10, 0, 1), out=0.016, fit=True, on=("camiseta", "chaleco", "pantalon"), joint="Hips"), dict(at=(0.0, 0.076, 1.285), R=0.040, r=0.0035, color=0xc89a48, axis=(0, 1, 0)), dict(at=(0.0, 0.074, 1.285), R=0.011, r=0.011, color=0xc89a48, axis=(0, 1, 0), ky=0.4), dict(at=(0.0, 0.0, 1.478), R=0.086, r=0.0025, color=0xc89a48, ky=1.05), dict(at=(0.0, -0.020, 1.019), R=0.150, r=0.003, color=0xc89a48, axis=(-0.10, 0, 1), out=0.0155, fit=True, on=("camiseta", "chaleco", "pantalon"), joint="Hips"), dict(at=(-0.105, -0.108, 0.925), R=0.034, r=0.0022, color=0xc89a48, axis=(0.4, 1, 0), kz=1.7, joint="Hips"), dict(at=(-0.060, -0.135, 0.955), R=0.014, r=0.003, color=0xc89a48, axis=(0, 1, 0), joint="Hips")] + [dict(at=(0.054 * math.cos(a_ * math.pi / 4), 0.076, 1.285 + 0.054 * math.sin(a_ * math.pi / 4)), R=0.0045, r=0.0035, color=0xc89a48, axis=(0, 1, 0), ky=0.5) for a_ in range(8)],
                 # the scarf's long end over the left shoulder and down the back, with tassels; the sash's tails at the front
                 strips=[*[dict(path=[(0.046 * c_, 0.0835, 1.285 + 0.046 * s_), (0.060 * c_, 0.0835, 1.285 + 0.060 * s_), (0.076 * c_, 0.0835, 1.285 + 0.076 * s_)], w=0.0075, color=0xc89a48, taper=True, fold=0.0, across=(-s_, 0, c_)) for c_, s_ in [(math.cos(a_ * math.pi / 4), math.sin(a_ * math.pi / 4)) for a_ in range(8)]], dict(path=[(0.095, -0.117, 0.540), (0.096, -0.119, 0.505), (0.095, -0.115, 0.472)], w=0.020, color=0x9c6c4a, taper=True, joint="ThighLeft"), dict(path=[(-0.100, -0.128, 0.700), (-0.103, -0.131, 0.672), (-0.101, -0.127, 0.648)], w=0.016, color=0x9c6c4a, taper=True, joint="ThighRight"), dict(path=[(-0.068, -0.090, 1.728), (-0.072, -0.095, 1.684), (-0.076, -0.093, 1.640)], w=0.013, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(-0.048, -0.101, 1.728), (-0.044, -0.114, 1.695), (-0.040, -0.121, 1.662)], w=0.013, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(-0.028, -0.109, 1.728), (-0.031, -0.119, 1.689), (-0.034, -0.123, 1.650)], w=0.013, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(-0.008, -0.113, 1.728), (-0.003, -0.125, 1.698), (0.002, -0.131, 1.668)], w=0.013, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(0.014, -0.112, 1.728), (0.011, -0.124, 1.692), (0.008, -0.131, 1.656)], w=0.013, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(0.036, -0.107, 1.728), (0.041, -0.115, 1.696), (0.046, -0.117, 1.664)], w=0.013, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(0.056, -0.097, 1.728), (0.053, -0.109, 1.688), (0.050, -0.115, 1.648)], w=0.013, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(0.070, -0.088, 1.728), (0.074, -0.093, 1.682), (0.078, -0.091, 1.636)], w=0.013, color=0x121012, taper=True, fold=0.002, joint="Head"),   # (a second row of forehead locks)
                dict(path=[(-0.058, -0.095, 1.728), (-0.062, -0.101, 1.692), (-0.066, -0.102, 1.655)], w=0.011, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(-0.038, -0.105, 1.728), (-0.042, -0.114, 1.698), (-0.046, -0.116, 1.668)], w=0.011, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(-0.018, -0.110, 1.728), (-0.015, -0.123, 1.695), (-0.012, -0.129, 1.662)], w=0.011, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(0.004, -0.112, 1.728), (0.008, -0.123, 1.700), (0.012, -0.129, 1.672)], w=0.011, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(0.026, -0.109, 1.728), (0.030, -0.119, 1.694), (0.034, -0.122, 1.660)], w=0.011, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(0.048, -0.100, 1.728), (0.053, -0.107, 1.697), (0.058, -0.108, 1.666)], w=0.011, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(0.064, -0.092, 1.728), (0.068, -0.097, 1.689), (0.072, -0.096, 1.650)], w=0.011, color=0x121012, taper=True, fold=0.002, joint="Head"),
                dict(path=[(-0.074, -0.070, 1.705), (-0.084, -0.074, 1.645), (-0.076, -0.078, 1.613)], w=0.0190, color=0x121012, taper=True, across=(0.4, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(-0.078, -0.054, 1.705), (-0.088, -0.055, 1.633), (-0.084, -0.056, 1.588)], w=0.0190, color=0x121012, taper=True, across=(0.4, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(-0.082, -0.038, 1.705), (-0.092, -0.042, 1.620), (-0.088, -0.046, 1.563)], w=0.0190, color=0x121012, taper=True, across=(0, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(-0.084, -0.022, 1.705), (-0.094, -0.023, 1.610), (-0.086, -0.024, 1.543)], w=0.0190, color=0x121012, taper=True, across=(0, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(-0.076, -0.006, 1.690), (-0.094, -0.010, 1.615), (-0.090, -0.014, 1.553)], w=0.0190, color=0x121012, taper=True, across=(0, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(-0.076, 0.010, 1.680), (-0.094, 0.009, 1.605), (-0.090, 0.008, 1.533)], w=0.0190, color=0x121012, taper=True, across=(0, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(-0.076, 0.026, 1.672), (-0.094, 0.022, 1.613), (-0.086, 0.018, 1.548)], w=0.0190, color=0x121012, taper=True, across=(0, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(-0.076, 0.042, 1.664), (-0.094, 0.041, 1.603), (-0.090, 0.040, 1.528)], w=0.0190, color=0x121012, taper=True, across=(0, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(0.074, -0.070, 1.705), (0.084, -0.074, 1.645), (0.076, -0.078, 1.613)], w=0.0190, color=0x121012, taper=True, across=(0.4, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(0.078, -0.054, 1.705), (0.088, -0.055, 1.633), (0.084, -0.056, 1.588)], w=0.0190, color=0x121012, taper=True, across=(0.4, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(0.082, -0.038, 1.705), (0.092, -0.042, 1.620), (0.088, -0.046, 1.563)], w=0.0190, color=0x121012, taper=True, across=(0, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(0.084, -0.022, 1.705), (0.094, -0.023, 1.610), (0.086, -0.024, 1.543)], w=0.0190, color=0x121012, taper=True, across=(0, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(0.076, -0.006, 1.690), (0.094, -0.010, 1.615), (0.090, -0.014, 1.553)], w=0.0190, color=0x121012, taper=True, across=(0, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(0.076, 0.010, 1.680), (0.094, 0.009, 1.605), (0.090, 0.008, 1.533)], w=0.0190, color=0x121012, taper=True, across=(0, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(0.076, 0.026, 1.672), (0.094, 0.022, 1.613), (0.086, 0.018, 1.548)], w=0.0190, color=0x121012, taper=True, across=(0, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(0.076, 0.042, 1.664), (0.094, 0.041, 1.603), (0.090, 0.040, 1.528)], w=0.0190, color=0x121012, taper=True, across=(0, 1, 0), fold=0.003, joint="Head"),
                dict(path=[(0.060, -0.060, 1.470), (0.110, 0.000, 1.492), (0.150, 0.090, 1.440), (0.158, 0.135, 1.250), (0.162, 0.142, 0.900), (0.165, 0.138, 0.620)], w=0.062, color=0x6a1c2c, color2=0xc08a44, motif=True, tassels=4, tassel=0x8a2430),
                         dict(path=[(0.075, -0.118, 0.990), (0.085, -0.128, 0.850), (0.090, -0.128, 0.700)], w=0.036, color=0x1e4a3a, color2=0xb89a50, every=6, joint="Hips"),
                         dict(path=[(0.125, -0.085, 0.985), (0.150, -0.090, 0.880), (0.158, -0.088, 0.790)], w=0.024, color=0x1e4a3a, joint="Hips")],
                 necklace=dict(low=1.300, half=0.066, r=0.0010, color=0xc8a040, pendant="luna"), charms={1: [("aro", 0.0030, 0xb08a3a), ("disco", 0.0090, 0xb08a3a)]}, beardColor=0x3a3632, glasses=dict(r=0.019, wire=0.0008, color=0xa8874a, off=0.012),
                      # a slim young man: chin-length black hair under a red knit beanie, thin round glasses
                      hairShell=dict(top=1.686, ramp=1.3, jag=0.046, locks=6.5, frontUp=0.080, front=1.32, tiers=[(1.590, 0.016), (1.550, 0.011), (1.505, 0.006)]), hair="largo", shag=0.040, hairEnd=1.500, hairVol=0.005, combed=True, part=0.0, locks=0.0016, hairColor=0x121012, hairRough=0.70, short=dict(top=0.010, side=0.004, front=0.0, tuck=0.012, cap=0.30, n=3200, seed=4, over=0.0, long=0.150, longSide=0.150, messy=0.50, wave=0.95, sweep=0.0, w=0.0024, **{"from": (0.0, 0.0, 1.78)}), scalpSoft=0.008,
                      hairline=[(0.0, 1.742), (0.35, 1.748), (0.55, 1.744), (0.72, 1.712), (0.88, 1.672), (1.02, 1.650),
                                (1.15, 1.652), (1.25, 1.660), (1.48, 1.660), (1.62, 1.636), (3.1416, 1.585)],
                      # a navy tee under an open purple vest, dark green trousers, purple high-top trainers
                      tee=dict(color=0x1c1c44, vneck=1.440, vslope=1.2, neckBack=1.520, sleeve=1.29, ease=0.014, hem=0.89, waistcoat=dict(color=0x5a2a78, armhole=0.165, fray=0.034, button=0x3a1a50, buttons=3, top=1.30, gap=0.10, pockets=[(0.105, 1.285, 0.030, 0.030), (0.108, 1.070, 0.036, 0.042)], pocket=0x512470, flap=0x47205f)),
                       shorts=dict(color=0x16382e, hem=0.085, flare=0.045, gather=0.85, notch=0.0), boots=dict(color=0x3a3048, sole=0xe8e4dc, laces=0xe8e4dc, top=0.205, toeCap=0xe8e4dc, toeLen=0.040),
                      face=[
                          # a young, slim face: a narrow jaw and a small chin
                          ("scale", "jaw", (0.05, 0.08, 0.05), (0.86, 1.0, 1.0), (-0.062, 0, 0)),
            ("scale", "jaw", (0.055, 0.07, 0.06), (0.88, 1.0, 1.0), (-0.062, 0, 0.045)),
            ("move", "cheek", (0.022, 0.035, 0.026), (-0.0020, 0.0, 0.0)),
            ("move", "jaw", (0.026, 0.045, 0.030), (-0.0050, 0, 0.0)),
            ("move", "jaw", (0.022, 0.04, 0.022), (-0.0045, 0, 0.0), (-0.004, 0, -0.022)),
            ("scale", "chin", (0.024, 0.02, 0.016), (0.86, 1.0, 1.0)),
            ("move", "chin", (0.026, 0.025, 0.020), (0, 0.0, -0.0035)),
            # sleepy eyes: the upper lids half down
            ("move", "eye", (0.012, 0.02, 0.0040), (0, -0.0010, -0.0046), (0, -0.008, 0.0085)),
                          # a broad nose with a wide base
                          ("scale", "nose_tip", (0.016, 0.016, 0.018), (0.86, 1.0, 0.93), (0, 0.004, 0)), ("move", "nose_tip", (0.014, 0.016, 0.016), (0, 0.0015, 0.0040)),
                          ("move", "ala", (0.007, 0.012, 0.008), (0.0002, 0.0, 0)),
                          # a straight, serious mouth with the corners slightly down
                          ("move", "corner", (0.009, 0.013, 0.008), (0.0, 0.0, 0.0006)),
                      ]),
    "linduarda": dict(base="mujer", src="Linduarda.jpg", glasses=dict(r=0.026, wire=0.0010, color=0xc9a86a, off=0.012), armX=0.23, robust=0.0, shoulderDrop=0.035, shoulderBelow=0.13, armDrop=0.015, muscle=-0.010, skin=0xeec6b0, eyes=0x2e1d12, eyeTex=True, eyeScale=0.94, eyeBack=0.0004, lidsOver=True,
                     lowerFace=0.0015, gazeUp=4.0, smile=0.20, teeth=(0.0001, 0.0001), teethHidden=True, teethLow=0.0010, openW=0.034, teethW=0.0330, mouthR=0.056, bagW=0.039, slitZ=1.5730, smileCurve=0.0060, lipW=0.024, lipUp=0.0060, lipLo=0.0085, teethColor=0xe4d9c0, irisDeg=33, eyeWhite=(0.78, 0.73, 0.68), charmOut=0.013,
                     browColor=0x1c1410, browArch=0.8, browPeak=1.2, browY=0.0175, browInner=0.0014, browThick=0.0034, browMid=True, browFade=0.010, browIn=0.0160, browOut=0.0650, browTail=0.0072, browNoise=0.12, browSoft=0.0018, browAlpha=0.95,
                     lashW=0.0034, lashOut=0.25, eyeShadow=0.0, lipColor=0x9c3a44, lipAlpha=0.90, blush=0.30, blushR=0.026, rosy=0.10, blushColor=0xe07a7a, fold=0.15, foldOut=0.014, bodyDecimate=0,
                     # black hair pulled back tight into a high bun, large round gold glasses
                     hair="corto", hairColor=0x16110f, hairRough=0.70, short=dict(top=0.006, side=0.003, front=0.0, tuck=0.012, cap=0.30, n=3200, seed=4, over=0.0, long=0.034, longSide=0.014, messy=0.06, wave=0.15, sweep=0.0, w=0.0024, **{"from": (0.0, -0.125, 1.700)}), scalpSoft=0.008,
                      hairline=[(0.0, 1.722), (0.30, 1.716), (0.52, 1.706), (0.70, 1.686), (0.86, 1.660), (1.00, 1.646), (1.12, 1.640), (1.25, 1.650), (1.48, 1.652), (1.62, 1.632), (3.1416, 1.585)], bun=dict(at=(0.0, 0.052, 1.742), rope=0.011, twists=8, coils=((0.030, 0.0), (0.018, 0.016), (0.006, 0.026))),
                     # a light blue scrub top with a V neck and scrub trousers (the white long-sleeve polo neck under it is pending)
                     tee=dict(color=0x79aee6, rough=0.80, vneck=1.36, vslope=1.6, neckBack=1.500, hem=0.900, ease=0.010, slope=0.08, sleeveEase=0.6),
                     shorts=dict(color=0x79aee6, hem=0.070, flare=0.010, notch=0.0), shoes=0xf0f0f0,
                     face=[
                         # a young oval face: slim jaw, a small pointed chin, soft full cheeks
                         ("scale", "jaw", (0.05, 0.08, 0.05), (0.93, 1.0, 1.0), (-0.062, 0, 0)),
                         ("move", "jaw", (0.026, 0.045, 0.024), (-0.0030, -0.001, 0.0), (-0.006, 0, -0.016)),
                         ("scale", "chin", (0.024, 0.02, 0.016), (0.92, 1.0, 1.0)),
                         ("move", "cheek", (0.018, 0.03, 0.018), (-0.0010, 0.0010, 0.0), (0.008, 0.004, -0.034)),
                         # the ears close to the head, under the hair
                         ("move", "jaw", (0.012, 0.022, 0.028), (-0.026, 0.008, 0.0), (0.030, 0.074, 0.066)),
                         ("move", "bridge", (0.034, 0.05, 0.014), (0, -0.0040, 0.001), (0, 0.025, 0.080)),
                         # a small straight nose, a small full mouth
                         ("scale", "nose_tip", (0.012, 0.013, 0.009), (0.90, 0.95, 0.96), (0, 0.004, 0)),
                         ("move", "ala", (0.009, 0.012, 0.008), (-0.0018, 0, 0.0)),
                         ("scale", "mouth", (0.040, 0.025, 0.016), (0.86, 1.0, 1.0)),
                         # large almond eyes
                         ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0012, 0.0030), (0, -0.01, -0.0108)),
                         ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0022), (0, -0.008, 0.0085)),
                     ]),
    "lizmibet": dict(base="mujer", src="lizmibet-y-esposo.jpg (izquierda)", glasses=dict(r=0.018, wire=0.0011, color=0xc8ccd2, off=0.012), armX=0.23, robust=0.035, shoulderDrop=0.035, shoulderBelow=0.13, armDrop=0.015, muscle=-0.010, skin=0xe6b8a0, eyes=0x2e1d12, eyeTex=True, eyeScale=0.92, eyeBack=0.0004, lidsOver=True,
                     lowerFace=0.0015, gazeUp=4.0, smile=0.20, teeth=(0.0001, 0.0001), teethHidden=True, teethLow=0.0010, openW=0.034, teethW=0.0330, mouthR=0.056, bagW=0.039, slitZ=1.5730, smileCurve=0.0075, lipW=0.024, lipUp=0.0060, lipLo=0.0085, teethColor=0xe4d9c0, irisDeg=33, eyeWhite=(0.78, 0.73, 0.68), charmOut=0.013,
                     browColor=0x7a5240, browArch=1.0, browPeak=1.2, browY=0.0175, browInner=0.0014, browThick=0.0030, browMid=True, browFade=0.010, browIn=0.0160, browOut=0.0650, browTail=0.0072, browNoise=0.12, browSoft=0.0018, browAlpha=0.68,
                     crow=0.9, lashW=0.0024, lashOut=0.25, eyeShadow=0.0, lipColor=0xcc6672, lipAlpha=0.70, blush=0.30, blushR=0.026, rosy=0.10, blushColor=0xe07a7a, fold=0.9, foldOut=0.014, bodyDecimate=0,
                     # an older woman: short curly auburn hair, small glasses
                     hair="corto", hairColor=0x8a4e30, hairRough=0.70, short=dict(top=0.036, side=0.026, front=0.0, tuck=0.012, cap=0.30, n=3200, seed=4, over=0.0, long=0.050, longSide=0.040, messy=0.32, wave=1.20, sweep=0.0, w=0.0036, **{"from": (0.0, 0.0, 1.78)}), scalpSoft=0.008,
                      hairline=[(0.0, 1.722), (0.30, 1.716), (0.52, 1.706), (0.70, 1.686), (0.86, 1.660), (1.00, 1.646), (1.12, 1.640), (1.25, 1.650), (1.48, 1.652), (1.62, 1.632), (3.1416, 1.585)],
                     # a loose white blouse with a wide gathered neck and a long white skirt, white sandals
                     tee=dict(color=0xf4f2ee, rough=0.92, neckFront=1.405, neckBack=1.495, hem=0.960, ease=0.016, slope=0.08, sleeveEase=1.2),
                     skirt=dict(color=0xf4f2ee, layered=True, plain=True, cascade=False, waist=1.010, tiers=(0.140, 0.400, 0.660, 0.900), ruffle=0.004, flare=0.7),
                     shoes=0xf0ece4,
                     face=[
                         # a round, full face: wide cheeks, a soft jaw and a short round chin
                         ("scale", "jaw", (0.05, 0.08, 0.05), (1.07, 1.0, 1.0), (-0.062, 0, 0)),
                          ("move", "jaw", (0.026, 0.045, 0.024), (0.0025, -0.002, 0.0), (-0.006, 0, -0.016)),
                         ("move", "jaw", (0.026, 0.045, 0.03), (0.0010, -0.003, 0.0)),
                         ("move", "cheek", (0.018, 0.03, 0.016), (0.0030, -0.0030, 0.0036)),
                         ("move", "cheek", (0.018, 0.03, 0.018), (0.0, -0.0008, -0.002), (0.008, 0.004, -0.026)),
                         ("scale", "chin", (0.024, 0.02, 0.016), (1.10, 1.0, 1.0)),
                          ("move", "chin", (0.026, 0.02, 0.018), (0, -0.0010, 0.0060)),
                         # the ears close to the head, under the hair
                         ("move", "jaw", (0.012, 0.022, 0.028), (-0.026, 0.008, 0.0), (0.030, 0.074, 0.066)),
                         # the forehead upright, its corners round
                         ("move", "bridge", (0.034, 0.05, 0.014), (0, -0.0040, 0.001), (0, 0.025, 0.080)),
                         # a straight nose with a round, full tip
                         ("move", "bridge", (0.007, 0.02, 0.014), (0, -0.0012, 0), (0, 0, -0.006)),
                         ("scale", "nose_tip", (0.012, 0.013, 0.009), (0.96, 1.0, 1.03), (0, 0.004, 0)),
                         ("move", "ala", (0.007, 0.012, 0.008), (-0.0008, -0.0004, 0)),
                          # narrow nostrils
                          ("move", "ala", (0.009, 0.012, 0.008), (-0.0014, 0, 0.0)),
                         # a wide, open smile that lifts the cheeks
                         ("scale", "mouth", (0.040, 0.025, 0.016), (0.97, 1.0, 1.0)),
                         ("move", "mouth", (0.020, 0.012, 0.005), (0, 0.0016, -0.0040), (0, 0, 0.004)),
                         ("move", "mouth", (0.018, 0.012, 0.006), (0, 0.0055, 0.0), (0, 0, -0.010)),
                         ("scale", "mouth", (0.016, 0.014, 0.006), (0.86, 1.0, 1.0), (0, 0, -0.010)),
                         ("move", "corner", (0.009, 0.013, 0.008), (0.0015, 0.003, 0.0045)),
                         ("move", "corner", (0.012, 0.015, 0.012), (0.001, -0.0006, 0.002), (0.013, 0, 0.014)),
                         # small almond eyes, narrowed by the smile
                          ("scale", "eye", (0.014, 0.02, 0.009), (0.97, 1.0, 1.0)),
                         ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0014, 0.0050), (0, -0.01, -0.0108)),
                         ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0036), (0, -0.008, 0.0085)),
                         ("move", "eye", (0.0060, 0.02, 0.006), (0.0026, 0, 0.0002), (0.0145, 0, 0.001)),
                     ]),
    "domenica": dict(base="mujer", src="lámina de diseño de Berón (2026-12-23)", armX=0.23, robust=0.022, muscle=-0.008, shoulderDrop=0.035, armDrop=0.015, skin=0xa87250, eyes=0x5a4a2a, eyeTex=True, eyeScale=0.93, eyeBack=0.0004, lidsOver=True,
                     lowerFace=0.0015, gazeUp=4.0, smile=0.0, teeth=(0.0001, 0.0001), teethHidden=True, teethLow=0.0010, openW=0.034, teethW=0.0330, mouthR=0.056, bagW=0.039, slitZ=1.5730, smileCurve=-0.0022, lipW=0.024, lipUp=0.0085, lipLo=0.0120, teethColor=0xe4d9c0, irisDeg=33, eyeWhite=(0.78, 0.73, 0.68), charmOut=0.013,
                     browColor=0x16100e, browArch=0.05, browPeak=1.2, browY=0.0195, browInner=-0.0100, browThick=0.0042, browMid=True, browFade=0.010, browIn=0.0160, browOut=0.0650, browTail=0.0020, browNoise=0.12, browSoft=0.0018, browAlpha=0.86,
                     lashW=0.0028, lashOut=0.50, wing=0.009, eyeShadow=0.0, lashColor=0x0c0a0a, lipColor=0x9a6258, lipAlpha=0.55, facePaint=dict(color=0xf2ece0, alpha=0.9),
                     braids=[dict(top=(sx * 0.072, -0.085, 1.690), end=(sx * 0.085, -0.110, 1.330), r=0.0055, turns=14, n=90, bow=0.006, bowDir=(sx, -0.4, 0), joint="Head", tie=0x2a8a8a, m=6) for sx in (-1, 1)] + [dict(top=(0.0, 0.150, 1.600), end=(0.0, 0.222, 1.120), r=0.017, turns=9, n=80, bow=0.022, bowDir=(0, 1, 0), joint="Chest", tie=0x2a8a8a, m=6)],
                     charms={1: [("aro", 0.0030, 0x8a7440), ("disco", 0.0235, 0x8a7440)], -1: [("aro", 0.0030, 0x8a7440), ("disco", 0.0235, 0x8a7440)]}, crow=0.0, blush=0.16, blushR=0.026, rosy=0.10, blushColor=0xe07a7a, fold=0.0, foldOut=0.014, bodyDecimate=0,
                     # long wavy black hair parted in the middle, falling over the shoulders and the chest
                     bun=dict(at=(0.0, -0.014, 1.738), rope=0.0080, twists=20, ky=1.06, tilt=-0.30, coils=((0.070, 0.0),)), hair="largo", hairColor=0x4c2a6a, hairRough=0.62, short=dict(top=0.022, side=0.014, front=0.0, tuck=0.030, cap=0.40, n=0), scalpSoft=0.010,
                     wavy=dict(amp=0.0300, wave=0.090, rows=18, strands=13, strandsUnder=8, clump=0.0310, w=0.0050, root=0.35, long=("rightFront", "rightSide", "rightBack", "leftFront", "leftSide", "leftBack"),
                               locks=dict(rightFront=15, rightSide=14, rightBack=30, leftFront=15, leftSide=14, leftBack=30),
                                # (her right front lock crosses the edge of the brow and comes down over the cheekbone before it falls)
                                rightFront=[[(24, -88, 1718), (-3, -112, 1716), (-35, -106, 1694), (-56, -100, 1668), (-64, -106, 1645), (-66, -108, 1620), (-72, -96, 1595), (-86, -66, 1545), (-104, -85, 1450), (-112, -105, 1360), (-112, -112, 1270)],
                                            [(24, -68, 1740), (1, -93, 1727), (-33, -96, 1711), (-60, -84, 1690), (-74, -80, 1660), (-76, -84, 1625), (-80, -76, 1595), (-90, -52, 1540), (-104, -71, 1450), (-112, -91, 1360), (-112, -98, 1270)],
                                            [(24, -46, 1753), (10, -80, 1739), (-27, -91, 1722), (-62, -72, 1701), (-82, -37, 1682), (-87, 3, 1667), (-87, -16, 1600), (-90, -31, 1530), (-104, -57, 1450), (-112, -77, 1360), (-112, -84, 1270)]],
                                rightSide=[[(24, -36, 1757), (19, -73, 1743), (-15, -92, 1726), (-54, -81, 1704), (-79, -47, 1684), (-87, -6, 1667), (-106, -20, 1650), (-110, -16, 1600), (-110, -12, 1530), (-108, -22, 1445), (-112, -42, 1355), (-112, -52, 1270)],
                                           [(24, -30, 1758), (24, -68, 1744), (-10, -92, 1728), (-53, -81, 1706), (-80, -45, 1684), (-87, 0, 1667), (-106, -8, 1650), (-110, -4, 1600), (-110, 0, 1530), (-108, -10, 1445), (-112, -30, 1355), (-112, -40, 1270)],
                                           [(24, -24, 1759), (30, -63, 1745), (-4, -91, 1729), (-51, -83, 1707), (-80, -43, 1685), (-86, 6, 1667), (-106, 4, 1650), (-110, 8, 1600), (-110, 12, 1530), (-108, 2, 1445), (-112, -18, 1355), (-112, -28, 1270)]],
                                rightBack=[[(24, -24, 1759), (29, -63, 1745), (-5, -91, 1729), (-52, -81, 1707), (-81, -41, 1685), (-86, 9, 1667), (-92, 30, 1590), (-92, 55, 1520), (-92, 135, 1440), (-88, 168, 1350), (-86, 188, 1260), (-79, 188, 1150), (-68, 188, 1045)],
                                           [(24, 0, 1759), (36, 33, 1744), (18, 65, 1729), (-19, 78, 1710), (-57, 63, 1688), (-80, 31, 1668), (-84, 50, 1590), (-84, 67, 1520), (-84, 135, 1440), (-80, 168, 1350), (-80, 188, 1260), (-73, 188, 1150), (-64, 188, 1045)],
                                           [(24, 22, 1753), (22, 53, 1738), (3, 73, 1723), (-24, 79, 1705), (-50, 71, 1686), (-70, 51, 1668), (-72, 70, 1590), (-72, 79, 1520), (-72, 135, 1440), (-70, 168, 1350), (-70, 188, 1260), (-64, 188, 1150), (-56, 188, 1045)],
                                           [(24, 42, 1742), (17, 65, 1728), (1, 79, 1713), (-18, 84, 1698), (-38, 81, 1683), (-56, 70, 1669), (-58, 90, 1590), (-58, 91, 1520), (-58, 135, 1440), (-56, 168, 1350), (-56, 188, 1260), (-51, 188, 1150), (-44, 188, 1045)],
                                           [(24, 60, 1723), (16, 76, 1712), (4, 85, 1701), (-10, 89, 1691), (-25, 88, 1680), (-39, 84, 1670), (-42, 110, 1590), (-42, 103, 1520), (-42, 135, 1440), (-39, 168, 1350), (-39, 188, 1260), (-35, 188, 1150), (-31, 188, 1045)],
                                           [(24, 74, 1698), (18, 85, 1692), (9, 89, 1686), (0, 92, 1681), (-9, 93, 1675), (-18, 93, 1670), (-24, 130, 1590), (-24, 115, 1520), (-24, 135, 1440), (-20, 168, 1350), (-18, 188, 1260), (-16, 188, 1150), (-14, 188, 1045)],
                                           [(24, 84, 1662), (20, 90, 1664), (15, 92, 1666), (9, 94, 1667), (4, 95, 1669), (-2, 95, 1670), (-6, 150, 1590), (-6, 127, 1520), (-6, 135, 1440), (-2, 168, 1350), (-2, 188, 1260), (-1, 188, 1150), (-1, 188, 1045)]],
                                # (her left front hair follows the whole edge of the face down to the neck, then goes back behind the shoulder)
                                leftFront=[[(28, -88, 1718), (47, -90, 1705), (62, -86, 1690), (72, -82, 1668), (76, -86, 1640), (76, -90, 1610), (72, -92, 1580), (66, -90, 1552), (64, -70, 1510), (80, -30, 1460), (100, 10, 1400), (108, 40, 1330), (106, 60, 1260)],
                                           [(28, -68, 1740), (49, -74, 1722), (66, -70, 1704), (78, -64, 1680), (82, -70, 1645), (82, -76, 1610), (78, -78, 1580), (72, -74, 1550), (70, -55, 1510), (86, -18, 1460), (104, 22, 1400), (110, 48, 1330), (108, 66, 1260)],
                                           [(28, -46, 1753), (51, -53, 1733), (68, -48, 1714), (80, -40, 1694), (86, -44, 1660), (88, -52, 1620), (86, -56, 1585), (82, -52, 1550), (80, -38, 1510), (92, -6, 1460), (106, 30, 1400), (110, 54, 1330), (108, 70, 1260)]],
                                leftSide=[[(28, -36, 1757), (52, -44, 1736), (68, -40, 1717), (78, -31, 1699), (84, -19, 1683), (87, -6, 1667), (106, -20, 1650), (110, -16, 1600), (110, -12, 1530), (108, -22, 1445), (112, -42, 1355), (112, -52, 1270)],
                                          [(28, -30, 1758), (54, -37, 1738), (69, -32, 1718), (79, -23, 1700), (85, -12, 1683), (87, 0, 1667), (106, -8, 1650), (110, -4, 1600), (110, 0, 1530), (108, -10, 1445), (112, -30, 1355), (112, -40, 1270)],
                                          [(28, -24, 1759), (55, -28, 1739), (70, -23, 1719), (79, -15, 1701), (84, -5, 1684), (86, 6, 1667), (106, 4, 1650), (110, 8, 1600), (110, 12, 1530), (108, 2, 1445), (112, -18, 1355), (112, -28, 1270)]],
                                leftBack=[[(28, -24, 1759), (55, -28, 1739), (70, -22, 1719), (79, -13, 1701), (84, -2, 1684), (86, 9, 1667), (92, 30, 1590), (92, 55, 1520), (92, 135, 1440), (88, 168, 1350), (86, 188, 1260), (79, 188, 1150), (68, 188, 1045)],
                                          [(28, 0, 1759), (53, 12, 1739), (65, 19, 1720), (73, 24, 1702), (78, 28, 1685), (80, 31, 1668), (84, 50, 1590), (84, 67, 1520), (84, 135, 1440), (80, 168, 1350), (80, 188, 1260), (73, 188, 1150), (64, 188, 1045)],
                                          [(28, 22, 1753), (44, 38, 1734), (54, 46, 1717), (61, 50, 1700), (67, 52, 1684), (70, 51, 1668), (72, 70, 1590), (72, 79, 1520), (72, 135, 1440), (70, 168, 1350), (70, 188, 1260), (64, 188, 1150), (56, 188, 1045)],
                                          [(28, 42, 1742), (37, 56, 1725), (44, 63, 1710), (48, 67, 1696), (52, 70, 1682), (56, 70, 1669), (58, 90, 1590), (58, 91, 1520), (58, 135, 1440), (56, 168, 1350), (56, 188, 1260), (51, 188, 1150), (44, 188, 1045)],
                                          [(28, 60, 1723), (32, 70, 1711), (35, 75, 1700), (36, 79, 1689), (38, 82, 1679), (39, 84, 1670), (42, 110, 1590), (42, 103, 1520), (42, 135, 1440), (39, 168, 1350), (39, 188, 1260), (35, 188, 1150), (31, 188, 1045)],
                                          [(28, 74, 1698), (28, 82, 1692), (26, 85, 1686), (23, 88, 1680), (21, 90, 1675), (18, 93, 1670), (24, 130, 1590), (24, 115, 1520), (24, 135, 1440), (20, 168, 1350), (18, 188, 1260), (16, 188, 1150), (14, 188, 1045)],
                                          [(28, 84, 1662), (24, 89, 1664), (18, 91, 1666), (13, 93, 1667), (8, 94, 1669), (2, 95, 1670), (6, 150, 1590), (6, 127, 1520), (6, 135, 1440), (2, 168, 1350), (2, 188, 1260), (1, 188, 1150), (1, 188, 1045)]]),
                     hairline=[(0.0, 1.722), (0.30, 1.712), (0.52, 1.700), (0.70, 1.678), (0.86, 1.650), (1.00, 1.640), (1.12, 1.630), (1.22, 1.575), (1.50, 1.565), (1.70, 1.575), (3.1416, 1.585)],
                     # a maroon woven shawl-jacket over a cream top, a layered brown skirt, tall brown boots
                     tee=dict(color=0xe6dcc4, rough=0.90, neckFront=1.385, neckBack=1.500, hem=1.075, ease=0.006, slope=0.08, sleeveEase=0.25, armhole=0.150),   # (a cream crop top)
                     shorts=dict(color=0x4a3a2c, hem=0.450, flare=0.010, notch=0.0), shawl=dict(color=0x7a3426, hem=1.05, point=0.44, open=0.42, fringe=0.060, stripes=[(0.30, 0.37, 0x2a3450, False, 0.20, 16), (0.42, 0.47, 0xd8c8a8, False, 0.20, 16), (0.52, 0.62, 0x2a3450, False, 0.20, 16), (0.66, 0.71, 0xd8c8a8, False, 0.20, 16), (0.78, 0.86, 0x2a3450, False, 0.16, 16), (0.92, 1.01, 0xd8c8a8)]), boots=dict(color=0x4e3422, sole=0x2c1e14, top=0.440, soleH=0.034),
                     bands=[dict(at=(0.0, 0.0, 1.470), R=0.062, r=0.007, color=0x2a8a8a), dict(at=(0.0, -0.053, 1.388), R=0.148, r=0.0055, color=0x2a8a8a, axis=(0, -0.66, 1), kx=0.55), dict(at=(0.0, -0.042, 1.416), R=0.124, r=0.0055, color=0xd8c8a8, axis=(0, -0.48, 1), kx=0.60), dict(at=(0.0, -0.060, 1.372), R=0.162, r=0.0050, color=0x6e2430, axis=(0, -0.74, 1), kx=0.50), dict(at=(0.0, -0.196, 1.272), R=0.028, r=0.011, color=0x8a7440, axis=(0, 1, 0), ky=0.45), dict(at=(0.0, -0.203, 1.272), R=0.008, r=0.008, color=0x2a8a8a, axis=(0, 1, 0), ky=0.4), dict(at=(0.0, -0.050, 1.188), R=0.177, r=0.0058, color=0x6e2430, kz=2.2, axis=(0.06, 0, 1), fit=True), dict(at=(0.0, -0.050, 1.162), R=0.177, r=0.0058, color=0x7a3426, kz=2.2, axis=(-0.05, 0, 1), fit=True), dict(at=(0.0, -0.052, 1.104), R=0.173, r=0.0060, color=0x6a4a34, axis=(0.16, 0, 1), fit=True), dict(at=(0.0, -0.052, 1.104), R=0.173, r=0.0060, color=0x5a3c26, axis=(-0.16, 0, 1), fit=True), dict(at=(0.0, -0.052, 1.136), R=0.173, r=0.0045, color=0x8a7440, fit=True), dict(at=(0.0, -0.052, 1.215), R=0.173, r=0.0050, color=0x232a44, axis=(-0.04, 0, 1), fit=True), dict(at=(0.0, -0.010, 1.052), R=0.166, r=0.009, color=0x5a3c26, ky=0.90, kz=1.6, joint="Hips"), dict(at=(0.0, -0.184, 1.048), R=0.019, r=0.009, color=0x8a7440, axis=(0, 1, 0), ky=0.45, joint="Hips"), dict(at=(0.0, -0.010, 1.022), R=0.172, r=0.008, color=0x7a4a2c, ky=0.90, kz=1.5, axis=(0.14, 0, 1), joint="Hips"), dict(at=(0.0, -0.170, 1.038), R=0.021, r=0.010, color=0x8a7440, axis=(0, 1, 0), ky=0.45, joint="Hips"), dict(at=(0.097, 0.020, 0.345), R=0.060, reach=0.095, r=0.011, color=0x6e2430, kz=2.1, axis=(0.0, 0.22, 1), out=0.0045, fit=True, on=("zapatos",), joint="ShinLeft"), dict(at=(0.097, 0.025, 0.300), R=0.060, reach=0.095, r=0.011, color=0xb8a888, kz=2.1, axis=(0.0, -0.22, 1), out=0.0045, fit=True, on=("zapatos",), joint="ShinLeft"), dict(at=(0.097, 0.030, 0.255), R=0.060, reach=0.095, r=0.011, color=0x232a44, kz=2.1, axis=(0.0, 0.22, 1), out=0.0045, fit=True, on=("zapatos",), joint="ShinLeft"), dict(at=(0.097, 0.034, 0.210), R=0.060, reach=0.095, r=0.011, color=0x8a7a5a, kz=2.1, axis=(0.0, -0.22, 1), out=0.0045, fit=True, on=("zapatos",), joint="ShinLeft"), dict(at=(-0.097, 0.020, 0.345), R=0.060, reach=0.095, r=0.011, color=0x6e2430, kz=2.1, axis=(0.0, 0.22, 1), out=0.0045, fit=True, on=("zapatos",), joint="ShinRight"), dict(at=(-0.097, 0.025, 0.300), R=0.060, reach=0.095, r=0.011, color=0xb8a888, kz=2.1, axis=(0.0, -0.22, 1), out=0.0045, fit=True, on=("zapatos",), joint="ShinRight"), dict(at=(-0.097, 0.030, 0.255), R=0.060, reach=0.095, r=0.011, color=0x232a44, kz=2.1, axis=(0.0, 0.22, 1), out=0.0045, fit=True, on=("zapatos",), joint="ShinRight"), dict(at=(-0.097, 0.034, 0.210), R=0.060, reach=0.095, r=0.011, color=0x8a7a5a, kz=2.1, axis=(0.0, -0.22, 1), out=0.0045, fit=True, on=("zapatos",), joint="ShinRight"), dict(at=(0.100, 0.015, 0.405), R=0.068, r=0.017, color=0xa08a68, ky=1.12, kz=1.5, fur=0.014, joint="ShinLeft"), dict(at=(0.098, 0.022, 0.325), R=0.054, r=0.005, color=0x3e2818, ky=1.05, axis=(0.0, 0.30, 1), joint="ShinLeft"), dict(at=(0.097, 0.026, 0.290), R=0.052, r=0.0045, color=0x6a4a34, ky=1.08, axis=(0.0, -0.30, 1), joint="ShinLeft"), dict(at=(0.0955, 0.033, 0.222), R=0.047, r=0.0045, color=0x6a4a34, ky=1.12, axis=(0.0, 0.30, 1), joint="ShinLeft"), dict(at=(-0.097, 0.026, 0.290), R=0.052, r=0.0045, color=0x6a4a34, ky=1.08, axis=(0.0, -0.30, 1), joint="ShinRight"), dict(at=(-0.0955, 0.033, 0.222), R=0.047, r=0.0045, color=0x6a4a34, ky=1.12, axis=(0.0, 0.30, 1), joint="ShinRight"), dict(at=(0.096, 0.030, 0.255), R=0.048, r=0.005, color=0x3e2818, ky=1.10, axis=(0.0, -0.30, 1), joint="ShinLeft"), dict(at=(0.095, 0.036, 0.190), R=0.044, r=0.005, color=0x3e2818, ky=1.15, axis=(0.0, 0.30, 1), joint="ShinLeft"), dict(at=(-0.100, 0.015, 0.405), R=0.068, r=0.017, color=0xa08a68, ky=1.12, kz=1.5, fur=0.014, joint="ShinRight"), dict(at=(-0.098, 0.022, 0.325), R=0.054, r=0.005, color=0x3e2818, ky=1.05, axis=(0.0, 0.30, 1), joint="ShinRight"), dict(at=(-0.096, 0.030, 0.255), R=0.048, r=0.005, color=0x3e2818, ky=1.10, axis=(0.0, -0.30, 1), joint="ShinRight"), dict(at=(-0.095, 0.036, 0.190), R=0.044, r=0.005, color=0x3e2818, ky=1.15, axis=(0.0, 0.30, 1), joint="ShinRight")],
        bracelets=[("Left", "miton", 0.150, 0xa89070), ("Right", "miton", 0.150, 0xa89070), ("Left", "miton", 0.235, 0x6a4a34), ("Right", "miton", 0.235, 0x6a4a34), ("Left", "banda", 0.030, 0x5a3c26), ("Left", "cuentas", 0.046, 0x8a7440), ("Right", "banda", 0.030, 0x5a3c26), ("Right", "cuentas", 0.046, 0x8a7440), ("Left", "aro", 0.062, 0x8a7440), ("Right", "aro", 0.062, 0x8a7440), ("Left", "banda", 0.078, 0x3e2818), ("Right", "banda", 0.078, 0x3e2818)],
                     # feathers hanging from the hair at her right temple
                     strips=[dict(path=[(0.195, -0.020, 1.030), (0.275, -0.015, 0.840), (0.305, -0.010, 0.690)], w=0.045, color=0x24484a, color2=0xd8c8a8, zig=True, every=7, tassels=3, tassel=0x5a3c26, across=(0, 1, 0), joint="Hips"), dict(path=[(0.100, 0.200, 1.020), (0.125, 0.262, 0.800), (0.140, 0.300, 0.600)], w=0.055, color=0x7a3426, color2=0xd8c8a8, zig=True, every=7, tassels=3, tassel=0x5a3c26, joint="Hips"), dict(path=[(-0.110, 0.200, 1.020), (-0.140, 0.262, 0.830), (-0.155, 0.295, 0.660)], w=0.050, color=0x24484a, color2=0xd8c8a8, zig=True, every=7, tassels=3, tassel=0x5a3c26, joint="Hips"), dict(path=[(-0.098, -0.040, 1.690), (-0.128, -0.050, 1.600), (-0.150, -0.045, 1.490)], w=0.013, color=0xe8e4dc, taper=True, joint="Head"), dict(path=[(-0.104, -0.020, 1.670), (-0.142, -0.025, 1.560), (-0.172, -0.020, 1.440)], w=0.012, color=0x2c2a30, taper=True, joint="Head"), dict(path=[(0.105, -0.182, 1.030), (0.150, -0.245, 0.800), (0.170, -0.285, 0.560)], w=0.050, color=0x6e2430, motif=True, color2=0xb8a070, every=5, tassels=3, tassel=0x5a3c26, joint="Hips"), dict(path=[(-0.105, -0.182, 1.030), (-0.150, -0.245, 0.820), (-0.165, -0.275, 0.620)], w=0.048, color=0x232a44, motif=True, color2=0xb8a070, every=5, tassels=3, tassel=0x5a3c26, joint="Hips"), dict(path=[(-0.195, -0.020, 1.030), (-0.275, -0.015, 0.820), (-0.310, -0.010, 0.640)], w=0.050, color=0x7a3426, color2=0x24484a, every=5, tassels=3, tassel=0x5a3c26, joint="Hips"), dict(path=[(-0.030, -0.150, 1.000), (-0.034, -0.190, 0.800), (-0.040, -0.226, 0.600)], w=0.040, color=0xb8a888, color2=0x6e2430, every=5, joint="Hips"),   # (the front panel, and longer ragged panels at the sides)
                dict(path=[(-0.205, -0.010, 0.990), (-0.246, -0.006, 0.720), (-0.262, 0.0, 0.400)], w=0.055, color=0x6e2430, color2=0x232a44, every=4, across=(0, 1, 0), taper=True, joint="Hips"),
                dict(path=[(0.205, -0.010, 0.990), (0.246, -0.006, 0.720), (0.262, 0.0, 0.400)], w=0.055, color=0x6e2430, color2=0x232a44, every=4, across=(0, 1, 0), taper=True, joint="Hips"),
                dict(path=[(-0.088, -0.030, 1.730), (-0.100, -0.020, 1.640), (-0.106, -0.012, 1.520)], w=0.017, color=0xe8e0d0, taper=True, across=(0.25, 1, 0), fold=0.002, joint="Head"),
                             dict(path=[(-0.092, 0.000, 1.720), (-0.108, 0.010, 1.620), (-0.118, 0.018, 1.480)], w=0.015, color=0x4a3e3a, taper=True, across=(0.25, 1, 0), fold=0.002, joint="Head")],
                     necklaces=[dict(low=1.345, half=0.078, r=0.0048, pow=1.3, beads=(0x6e2430, 0x2a8a8a), pendant=None), dict(low=1.305, half=0.092, r=0.0048, pow=1.3, beads=(0xd8c8a8, 0x8a7440), pendant=None)], skirt=dict(color=0x2c3436, layered=True, plain=True, cascade=False, waist=1.010, lowest=0.30, ruffle=0.045, frontRise=0.52, frontW=0.44, ragged=0.085, patches=(0x6e2430, 0x232a44, 0x24484a, 0x8a7a5a), tiers=(0.320, 0.520, 0.740)),
                     face=[
                         # an oval face with full cheeks, a soft jaw and a rounded chin
                         ("scale", "jaw", (0.05, 0.08, 0.05), (1.01, 1.0, 1.0), (-0.062, 0, 0)),
                         ("move", "jaw", (0.022, 0.04, 0.022), (-0.0030, 0, 0.0015), (-0.004, 0, -0.022)),
                          ("move", "jaw", (0.026, 0.045, 0.024), (-0.0035, -0.002, 0.0), (-0.006, 0, -0.016)),
                         ("move", "jaw", (0.026, 0.045, 0.03), (0.0010, -0.003, 0.0)),
                         ("move", "cheek", (0.018, 0.03, 0.016), (0.0012, -0.0030, 0.0040)),
                         ("move", "cheek", (0.018, 0.03, 0.018), (0.0, -0.0008, -0.002), (0.008, 0.004, -0.026)),
                         ("scale", "chin", (0.024, 0.02, 0.016), (1.00, 1.0, 1.0)),
                          ("move", "chin", (0.022, 0.02, 0.016), (0, -0.0030, -0.0045)),
                         # the ears close to the head, under the hair
                         ("move", "jaw", (0.012, 0.022, 0.028), (-0.026, 0.008, 0.0), (0.030, 0.074, 0.066)),
                         # the forehead upright, its corners round
                         ("move", "bridge", (0.034, 0.05, 0.014), (0, -0.0040, 0.001), (0, 0.025, 0.080)),
                         # a straight nose with a round, full tip
                         ("move", "bridge", (0.007, 0.02, 0.014), (0, -0.0012, 0), (0, 0, -0.006)),
                         ("scale", "nose_tip", (0.012, 0.013, 0.009), (0.96, 1.0, 1.03), (0, 0.004, 0)),
                         ("move", "ala", (0.007, 0.012, 0.008), (-0.0008, -0.0004, 0)),
                          # narrow nostrils
                          ("move", "ala", (0.009, 0.012, 0.008), (-0.0014, 0, 0.0)),
                         # a closed, soft smile, higher at her right corner
                         # (the mouth is a slanted line, not a V: her right half higher, and only the very ends turn up)
                         ("moveR", "corner", (0.016, 0.015, 0.008), (0.0, 0.0008, 0.0), (-0.006, 0, 0)),
                         ("moveL", "corner", (0.016, 0.015, 0.008), (0.0, 0.0, 0.0), (-0.006, 0, 0)),
                         ("scale", "mouth", (0.040, 0.025, 0.016), (0.97, 1.0, 1.0)),
                         ("move", "mouth", (0.020, 0.012, 0.005), (0, 0.0016, -0.0008), (0, 0, 0.004)),
                         ("move", "mouth", (0.018, 0.012, 0.006), (0, 0.0055, 0.0), (0, 0, -0.010)),
                         ("scale", "mouth", (0.016, 0.014, 0.006), (0.86, 1.0, 1.0), (0, 0, -0.010)),
                         ("move", "corner", (0.0065, 0.011, 0.0060), (0.0012, 0.0020, 0.0015), (0.002, 0, 0)),
                         ("move", "corner", (0.012, 0.015, 0.012), (0.001, -0.0006, 0.002), (0.013, 0, 0.014)),
                         # small almond eyes, narrowed by the smile
                          ("scale", "eye", (0.014, 0.02, 0.009), (0.97, 1.0, 1.0)),
                         ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0014, 0.0050), (0, -0.01, -0.0108)),
                         # the lower lids stand out: a soft roll under each eye
                         ("move", "eye", (0.011, 0.02, 0.0030), (0, -0.0026, 0.0006), (0, -0.012, -0.0128)),
                         ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0008), (0, -0.008, 0.0085)),
                         ("move", "eye", (0.0060, 0.02, 0.006), (0.0026, 0, 0.0002), (0.0145, 0, 0.001)),
                     ]),
    "nevaeh": dict(base="mujer", src="magnate2.jpg (lámina dibujada)", armX=0.23, robust=-0.012, discoSol=True, waistIn=0.18, hipsOut=0.14, muscle=-0.008, shoulderDrop=0.035, armDrop=0.015, skin=0x6a4530, eyes=0x4a2e1a, eyeTex=True, bracelets=[("Left", "aro", 0.060, 0xc9a23e), ("Right", "aro", 0.060, 0xc9a23e), ("Left", "banda", 0.030, 0xc9a23e), ("Left", "aro", 0.046, 0xc9a23e), ("Right", "banda", 0.030, 0xc9a23e), ("Right", "aro", 0.046, 0xc9a23e)], eyeScale=1.15, eyeBack=0.0004, lidsOver=True,
                     lowerFace=0.0015, gazeUp=4.0, smile=0.38, teeth=(0.0001, 0.0001), teethHidden=True, teethLow=0.0010, openW=0.034, teethW=0.0330, mouthR=0.056, bagW=0.039, slitZ=1.5730, smileCurve=0.0085, lipW=0.024, lipUp=0.0072, lipLo=0.0100, teethColor=0xe4d9c0, irisDeg=33, eyeWhite=(0.78, 0.73, 0.68), charmOut=0.013,
                     browColor=0x0e0c12, browArch=0.45, browPeak=1.2, browY=0.0240, browInner=0.0, browThick=0.0036, browMid=True, browFade=0.010, browIn=0.0160, browOut=0.0650, browTail=0.0020, browNoise=0.12, browSoft=0.0018, browAlpha=0.86,
                     lashW=0.0030, lashOut=0.90, wing=0.017, eyeShadow=0.40, shadowColor=0x140c10, lashColor=0x0c0a0a, lipColor=0x5a1630, lipAlpha=0.95, crow=0.0, blush=0.06, blushR=0.026, rosy=0.10, blushColor=0xe07a7a, fold=0.15, foldOut=0.014, bodyDecimate=0,
                     # black braids gathered into a big high bun with a gold band; loose braids hang beside the face and behind
                     hair="corto", hairColor=0x0e0d16, hairRough=0.70, short=dict(top=0.008, side=0.004, front=0.0, tuck=0.012, cap=0.30, n=3200, seed=4, over=0.0, long=0.034, longSide=0.014, messy=0.06, wave=0.15, sweep=0.0, w=0.0024, **{"from": (0.0, -0.125, 1.700)}), scalpSoft=0.008,
                     bands=[dict(at=(0.0, -0.003, 1.466), R=0.067, r=0.008, color=0xc9a23e, kz=2.2), dict(at=(0.0, -0.074, 1.464), R=0.0065, r=0.0065, color=0xd8d0f0, axis=(0, 1, 0), ky=0.6), dict(at=(0.100, 0.015, 0.332), R=0.057, r=0.006, color=0xc9a23e, kz=1.6, joint="ShinLeft"), dict(at=(-0.100, 0.015, 0.332), R=0.057, r=0.006, color=0xc9a23e, kz=1.6, joint="ShinRight"), dict(at=(0.0, -0.040, 1.000), R=0.156, r=0.010, color=0x4a2260, kz=5.5, axis=(0.14, 0, 1), fit=True, on=("camiseta", "chaleco", "pantalon"), out=0.013, joint="Hips"), dict(at=(0.0, -0.040, 1.047), R=0.156, r=0.0035, color=0xc9a23e, axis=(0.14, 0, 1), fit=True, on=("camiseta", "chaleco", "pantalon"), out=0.0125, joint="Hips"), dict(at=(0.0, -0.040, 0.953), R=0.156, r=0.0035, color=0xc9a23e, axis=(0.14, 0, 1), fit=True, on=("camiseta", "chaleco", "pantalon"), out=0.0125, joint="Hips"), dict(at=(0.100, -0.126, 1.000), R=0.013, r=0.015, color=0x4a2260, kz=1.2, joint="Hips"), dict(at=(0.100, -0.172, 0.972), R=0.019, r=0.0040, color=0xc9a23e, axis=(0, 1, 0), joint="Hips"), dict(at=(0.0, 0.035, 1.750), R=0.056, r=0.009, color=0xc9a23e, kz=1.5, joint="Head")],
                     bun=dict(at=(0.0, 0.040, 1.760), rope=0.022, twists=9, coils=((0.092, 0.0), (0.074, 0.034), (0.050, 0.066), (0.020, 0.088))),
                     braids=[dict(top=(sx * 0.066, -0.060, 1.720), end=(sx * 0.084, -0.072, 1.480), r=0.0085, turns=9, n=60, bow=0.004, bowDir=(sx, 0, 0), joint="Head", tie=0xc9a23e, m=6) for sx in (-1, 1)]
                            + [dict(top=(sx * 0.050, 0.075, 1.690), end=(sx * 0.060, 0.085, 1.470), r=0.0085, turns=9, n=60, bow=0.004, joint="Head", tie=0xc9a23e, m=6) for sx in (-1, 1)]
               + [dict(top=(sx * 0.082, 0.020, 1.700), end=(sx * 0.094, 0.030, 1.470), r=0.0085, turns=9, n=60, bow=0.004, bowDir=(sx, 0, 0), joint="Head", tie=0xc9a23e, m=6) for sx in (-1, 1)]
               + [dict(top=(sx * 0.018, 0.090, 1.680), end=(sx * 0.022, 0.100, 1.450), r=0.0085, turns=9, n=60, bow=0.004, joint="Head", tie=0xc9a23e, m=6) for sx in (-1, 1)],
                     hairline=[(0.0, 1.722), (0.30, 1.712), (0.52, 1.700), (0.70, 1.678), (0.86, 1.650), (1.00, 1.640), (1.12, 1.630), (1.22, 1.575), (1.50, 1.565), (1.70, 1.575), (3.1416, 1.585)],
                     # a white puff-sleeve blouse under a purple bodice, light blue bloomers, dark purple boots
                     tee=dict(color=0xf0ece4, rough=0.90, vneck=1.315, vslope=1.5, neckBack=1.500, hem=1.015, ease=0.006, slope=0.08, sleeve=1.235, sleeveEase=1.1, sleevePuff=0.032,
                              waistcoat=dict(color=0x3a1c44, armhole=0.150, armCut=True, ceil=1.225, ceilBack=1.455, edge=(0.003, 0.005), buttons=3, top=1.195, gap=0.014, point=0.0, button=0xb08a3a, piping=0xc9a23e)),
                     shorts=dict(color=0xa9c0d6, hem=0.330, flare=0.170, gather=0.95, notch=0.0), boots=dict(color=0x1c1626, toeCap=0xc9a23e, toeLen=0.036, sole=0x4a3020, top=0.340, soleH=0.014, heel=0.0005, heelW=0.024, heelColor=0x6a4428, lift=0.038),
        strips=[dict(path=[(-0.090, 0.125, 1.000), (-0.135, 0.150, 0.800), (-0.150, 0.140, 0.585)], w=0.085, color=0x4a2260, color2=0xc9a23e, motif=True, drape=(0.5, 0.011), tasselR=0.014, tassels=4, tassel=0xc9a23e, joint="Hips"), dict(path=[(0.060, -0.150, 1.000), (0.075, -0.165, 0.800), (0.085, -0.160, 0.545)], w=0.088, color=0x4a2260, color2=0xc9a23e, motif=True, drape=(0.5, 0.011), tasselR=0.014, tassels=3, tassel=0xc9a23e, joint="Hips"),
                dict(path=[(-0.178, -0.020, 0.990), (-0.206, -0.012, 0.780), (-0.212, -0.004, 0.520)], w=0.075, color=0x4a2260, color2=0xc9a23e, motif=True, drape=(0.5, 0.011), tasselR=0.014, tassels=3, tassel=0xc9a23e, joint="Hips")],   # the sash tails with their tassels
                     charms={1: [("aro", 0.0030, 0xc9a23e), ("disco", 0.0220, 0xc9a23e)], -1: [("aro", 0.0030, 0xc9a23e), ("disco", 0.0220, 0xc9a23e)]},
                     face=[
                         # an oval face with full cheeks, a soft jaw and a rounded chin
                         ("scale", "jaw", (0.05, 0.08, 0.05), (0.84, 1.0, 1.0), (-0.062, 0, 0)),
                         ("move", "jaw", (0.022, 0.04, 0.022), (-0.0030, 0, 0.0015), (-0.004, 0, -0.022)),
                          ("move", "jaw", (0.026, 0.045, 0.024), (-0.0035, -0.002, 0.0), (-0.006, 0, -0.016)),
                         ("move", "jaw", (0.026, 0.045, 0.03), (0.0010, -0.003, 0.0)),
                         ("move", "cheek", (0.018, 0.03, 0.016), (0.0012, -0.0030, 0.0040)),
                         ("move", "cheek", (0.018, 0.03, 0.018), (0.0, -0.0008, -0.002), (0.008, 0.004, -0.026)),
                         ("scale", "chin", (0.024, 0.02, 0.016), (0.84, 1.0, 1.0)),
                          ("move", "chin", (0.022, 0.02, 0.016), (0, -0.0030, -0.0070)),
                         # the ears close to the head, under the hair
                         ("move", "jaw", (0.012, 0.022, 0.028), (-0.026, 0.008, 0.0), (0.030, 0.074, 0.066)),
                         # the forehead upright, its corners round
                         ("move", "bridge", (0.034, 0.05, 0.014), (0, -0.0040, 0.001), (0, 0.025, 0.080)),
                         # a straight nose with a round, full tip
                         ("move", "bridge", (0.007, 0.02, 0.014), (0, -0.0012, 0), (0, 0, -0.006)),
                         ("scale", "nose_tip", (0.012, 0.013, 0.009), (0.96, 1.0, 1.03), (0, 0.004, 0)),
                         ("move", "ala", (0.007, 0.012, 0.008), (-0.0008, -0.0004, 0)),
                          # narrow nostrils
                          ("move", "ala", (0.009, 0.012, 0.008), (-0.0014, 0, 0.0)),
                         # a closed, soft smile, higher at her right corner
                         # (the mouth is a slanted line, not a V: her right half higher, and only the very ends turn up)
                         ("moveR", "corner", (0.016, 0.015, 0.008), (0.0, 0.0008, 0.0), (-0.006, 0, 0)),
                         ("moveL", "corner", (0.016, 0.015, 0.008), (0.0, 0.0, 0.0), (-0.006, 0, 0)),
                         ("scale", "mouth", (0.040, 0.025, 0.016), (0.97, 1.0, 1.0)),
                         ("move", "mouth", (0.020, 0.012, 0.005), (0, 0.0016, -0.0008), (0, 0, 0.004)),
                         ("move", "mouth", (0.018, 0.012, 0.006), (0, 0.0055, 0.0), (0, 0, -0.010)),
                         ("scale", "mouth", (0.016, 0.014, 0.006), (0.86, 1.0, 1.0), (0, 0, -0.010)),
                         ("move", "corner", (0.0065, 0.011, 0.0060), (0.0012, 0.0020, 0.0015), (0.002, 0, 0)),
                         ("move", "corner", (0.012, 0.015, 0.012), (0.001, -0.0006, 0.002), (0.013, 0, 0.014)),
                         # small almond eyes, narrowed by the smile
                          ("scale", "eye", (0.014, 0.02, 0.009), (1.04, 1.0, 1.06)),
                         ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0014, 0.0050), (0, -0.01, -0.0108)),
                         # the lower lids stand out: a soft roll under each eye
                         ("move", "eye", (0.011, 0.02, 0.0030), (0, -0.0026, 0.0006), (0, -0.012, -0.0128)),
                         ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0008), (0, -0.008, 0.0085)),
                         ("move", "eye", (0.0060, 0.02, 0.006), (0.0026, 0, 0.0002), (0.0145, 0, 0.001)),
                     ]),
    "panterilia": dict(base="mujer", src="lámina de diseño de Berón (2026-12-23)", armX=0.23, robust=0.012, shoulderDrop=0.035, shoulderBelow=0.13, armDrop=0.015, muscle=-0.010, skin=0xa9744f, eyes=0x6a4420, eyeTex=True, eyeScale=0.92, eyeBack=0.0004, lidsOver=True,
                     lowerFace=0.0015, gazeUp=4.0, smile=0.30, teeth=(0.0001, 0.0001), teethHidden=True, teethLow=0.0010, openW=0.034, teethW=0.0330, mouthR=0.056, bagW=0.039, slitZ=1.5730, smileCurve=0.0075, lipW=0.024, lipUp=0.0060, lipLo=0.0085, teethColor=0xe4d9c0, irisDeg=33, eyeWhite=(0.78, 0.73, 0.68), charmOut=0.013,
                     browColor=0x14100e, browArch=0.75, browPeak=1.2, browY=0.0175, browInner=0.0014, browThick=0.0034, browMid=True, browFade=0.010, browIn=0.0160, browOut=0.0650, browTail=0.0072, browNoise=0.12, browSoft=0.0018, browAlpha=0.68,
                     lashW=0.0024, lashOut=0.25, eyeShadow=0.0, lipColor=0x9a5c50, lipAlpha=0.50, crow=0.55, blush=0.12, blushR=0.026, rosy=0.10, blushColor=0xe07a7a, fold=0.70, foldOut=0.014, bodyDecimate=0,
                     # black hair parted in the middle, pulled back into one long thick braid down the back
                     hair="corto", hairColor=0x121013, hairRough=0.70, short=dict(top=0.011, side=0.006, part=0.0, front=0.0, tuck=0.012, cap=0.30, n=3200, seed=4, over=0.0, long=0.034, longSide=0.014, messy=0.06, wave=0.15, sweep=0.0, w=0.0024, **{"from": (0.0, -0.125, 1.700)}), scalpSoft=0.008,
                      hairline=[(0.0, 1.722), (0.30, 1.716), (0.52, 1.706), (0.70, 1.686), (0.86, 1.660), (1.00, 1.646), (1.12, 1.640), (1.25, 1.650), (1.48, 1.652), (1.62, 1.632), (3.1416, 1.585)], braid=dict(top=(0.0, 0.086, 1.625), end=(0.0, 0.120, 1.150), r=0.0125, turns=10),
                     charms={1: [("aro", 0.0030, 0xb08a3a), ("disco", 0.0125, 0xb08a3a)], -1: [("aro", 0.0030, 0xb08a3a), ("disco", 0.0125, 0xb08a3a)]},
                     # a navy blazer over a cream high-neck blouse, a navy midi skirt, dark tights, black loafers
                     tee=dict(color=0x1d1f33, rough=0.85, vneck=1.235, vslope=2.9, neckBack=1.522, sleeve=0.925, hem=0.900, ease=0.008, slope=0.08, sleeveEase=0.5, straightSleeve=0.9, crease=0.25, wrist=0.012, decimate=0.6,
                              jacket=dict(yoke=0.3, quilt=0.11, puff=0.0, color2=0x1d1f33, rough2=0.85, under=dict(color=0xefe6d2, neck=1.482, slope=0.9, halfW=0.078)),
                              suit=dict(openCollar=1.400, shirt=0xefe6d2, seam=0x14162a, button=0xb08a3a, lapel=0.058, buttons=(1.222,))),
                     shorts=dict(color=0x2a2224, hem=0.070, flare=0.0, notch=0.0), shawl=dict(color=0x6a2230, hem=1.06, point=0.0, side=-1, fringe=0.028, stripes=[(0.34, 0.39, 0xb8903a, False, 0.10), (0.44, 0.52, 0x232a44, False, 0.10), (0.57, 0.61, 0xb8903a, False, 0.10), (0.68, 0.76, 0x232a44, True), (0.82, 0.87, 0xb8903a), (0.93, 1.01, 0x232a44)]), shoes=0x141214,
                     skirt=dict(color=0x1d1f33, waist=1.010, len=0.630, flare=1.3, smoothZ=6),
                     face=[
                         # a round, full face: wide cheeks, a soft jaw and a short round chin
                         ("scale", "jaw", (0.05, 0.08, 0.05), (0.98, 1.0, 1.0), (-0.062, 0, 0)),
                          ("move", "jaw", (0.026, 0.045, 0.024), (0.0025, -0.002, 0.0), (-0.006, 0, -0.016)),
                         ("move", "jaw", (0.026, 0.045, 0.03), (0.0010, -0.003, 0.0)),
                         ("move", "cheek", (0.018, 0.03, 0.016), (0.0008, -0.0020, 0.0036)),
                         ("move", "cheek", (0.018, 0.03, 0.018), (0.0, -0.0008, -0.002), (0.008, 0.004, -0.026)),
                         ("scale", "chin", (0.024, 0.02, 0.016), (1.0, 1.0, 1.0)),
                          ("move", "chin", (0.026, 0.02, 0.018), (0, -0.0010, 0.0060)),
                         # the ears close to the head, under the hair
                         ("move", "jaw", (0.012, 0.022, 0.028), (-0.026, 0.008, 0.0), (0.030, 0.074, 0.066)),
                         # the forehead upright, its corners round
                         ("move", "bridge", (0.034, 0.05, 0.014), (0, -0.0040, 0.001), (0, 0.025, 0.080)),
                         # a straight nose with a round, full tip
                         ("move", "bridge", (0.007, 0.02, 0.014), (0, -0.0012, 0), (0, 0, -0.006)),
                         ("scale", "nose_tip", (0.012, 0.013, 0.009), (0.96, 1.0, 1.03), (0, 0.004, 0)),
                         ("move", "ala", (0.007, 0.012, 0.008), (-0.0008, -0.0004, 0)),
                          # narrow nostrils
                          ("move", "ala", (0.009, 0.012, 0.008), (-0.0014, 0, 0.0)),
                         # a wide, open smile that lifts the cheeks
                         ("scale", "mouth", (0.040, 0.025, 0.016), (0.97, 1.0, 1.0)),
                         ("move", "mouth", (0.020, 0.012, 0.005), (0, 0.0016, -0.0040), (0, 0, 0.004)),
                         ("move", "mouth", (0.018, 0.012, 0.006), (0, 0.0055, 0.0), (0, 0, -0.010)),
                         ("scale", "mouth", (0.016, 0.014, 0.006), (0.86, 1.0, 1.0), (0, 0, -0.010)),
                         ("move", "corner", (0.009, 0.013, 0.008), (0.0015, 0.003, 0.0045)),
                         ("move", "corner", (0.012, 0.015, 0.012), (0.001, -0.0006, 0.002), (0.013, 0, 0.014)),
                         # small almond eyes, narrowed by the smile
                          ("scale", "eye", (0.014, 0.02, 0.009), (0.97, 1.0, 1.0)),
                         ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0014, 0.0050), (0, -0.01, -0.0108)),
                         ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0010, -0.0036), (0, -0.008, 0.0085)),
                         ("move", "eye", (0.0060, 0.02, 0.006), (0.0026, 0, 0.0002), (0.0145, 0, 0.001)),
                     ]),
    "josedrilo": dict(base="hombre", src="josedrilo_maite_shalva.jpg (izquierda)", armX=0.235, muscle=0.002, skin=0xd2a384, eyes=0x3a2616, eyeTex=True, eyeScale=0.86, eyeBack=0.0006, lidsOver=True,
                      lowerFace=0.0165, gazeUp=2.0, smile=0.45, teethHidden=True, teeth=(0.0006, 0.0010), openW=0.036, teethW=0.032, mouthR=0.052, bagW=0.036, smileCurve=0.0040, lipW=0.030, lipUp=0.0022, lipLo=0.0070, teethColor=0xeae4d8, lipColor=0xa86860, lipAlpha=0.40,
                      browColor=0x2a1c14, browArch=0.12, browPeak=1.4, browSlope=0.0040, browY=0.0125, browThick=0.0040, browIn=0.0150, browOut=0.0600, browTail=0.0045, browNoise=0.2, browSoft=0.0016, browAlpha=0.90, lashW=0.0016,
                      irisDeg=33, eyeWhite=(0.80, 0.75, 0.70), fold=0.35, foldOut=0.016, crow=0.10, stubble=0.18, beardColor=0x2a1c14,
                      # long dark-brown hair combed straight back from the forehead, behind the ears, down to the nape
                      hair="largo", hairColor=0x2e2016, hairRough=0.70, hairEnd=1.31, hairVol=0.015, combed=True, part=-0.10, locks=0.0010,
                      hairline=[(0.0, 1.736), (0.35, 1.732), (0.55, 1.722), (0.72, 1.700), (0.88, 1.672), (1.02, 1.650),
                                (1.15, 1.652), (1.25, 1.660), (1.48, 1.660), (1.62, 1.636), (3.1416, 1.585)],
                      # a black leather jacket over a dark top, rust-red trousers
                      tee=dict(color=0x161414, rough=0.42, vneck=1.405, vslope=1.10, neckBack=1.502, sleeve=0.918, hem=0.885, ease=0.016, slope=0.09, sleeveEase=1.0, wrist=0.012, decimate=0.6, 
                               jacket=dict(yoke=0.3, quilt=0.11, puff=0.0, color2=0x161414, rough2=0.42, hemBand=0.026, pockets=((0.088, 1.115),), pocket=0x0e0e0e,
                                           under=dict(color=0x2a2a2e, neck=1.4790, slope=0.9, halfW=0.078)),
                               collar=dict(color=0x161414, fleece=0x161414, high=0.030, wide=0.142, rise=0.020, back=0.012, strip=6, tuft=0.0, hoodDrop=1.325, zip=0x2a2a2a, tape=0x101010, pull=0x9a9a9a)),
                      shorts=dict(color=0x6a2e26, hem=0.075, flare=0.010, notch=0.0), shoes=0x1a1612, bodyDecimate=0,
                      face=[
                          # a long, narrow face: flat cheeks, a narrow jaw, a long chin
                          ("move", "jaw", (0.013, 0.05, 0.035), (-0.0070, 0, 0), (0.021, 0.0, 0.045)),
                          ("move", "jaw", (0.013, 0.05, 0.030), (-0.0050, 0, 0), (0.019, 0.01, 0.100)),
                          ("scale", "jaw", (0.05, 0.08, 0.05), (0.83, 1.0, 1.0), (-0.062, 0, 0)),
                          # high cheekbones over hollow cheeks
                          ("move", "cheek", (0.014, 0.03, 0.012), (0.0015, -0.0020, 0.0025), (0.012, 0.004, 0.008)),
                          ("move", "cheek", (0.018, 0.03, 0.016), (-0.0035, 0.0015, 0.0), (0.0, 0.0, -0.016)),
                          ("move", "chin", (0.018, 0.02, 0.014), (0, -0.0045, -0.0040)),
                          # a long straight nose with a high bridge
                          ("move", "bridge", (0.008, 0.02, 0.018), (0, -0.0040, 0), (0, 0, -0.010)),
                          ("scale", "nose_tip", (0.012, 0.013, 0.010), (0.92, 1.0, 1.0), (0, 0.004, 0)),
                          ("move", "nose_tip", (0.010, 0.012, 0.009), (0, -0.0040, -0.0045)),
                          # a slight, closed smile
                          ("move", "corner", (0.009, 0.013, 0.008), (0.0016, 0.002, 0.0030)),
                          ("moveL", "corner", (0.008, 0.013, 0.007), (0.0006, 0.0, 0.0014)),
                          # deep-set eyes
                          ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0008, 0.0030), (0, -0.01, -0.0108)),
                          ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0006, -0.0032), (0, -0.008, 0.0085)),
                      ]),
    "goluis": dict(base="hombre", src="goluis 2.jpg", armX=0.24, robust=0.012, skin=0xd6a481, eyes=0x2a1a10, eyeTex=True, eyeScale=0.93, eyeBack=0.0006, lidsOver=True,
                   lowerFace=0.0060, gazeUp=2.0, smile=1.0, teeth=(0.0038, 0.0066), openW=0.034, teethW=0.028, smileCurve=0.0062, crow=0.40, lipW=0.035, lipUp=0.0050, lipLo=0.0085, lipColor=0xb4646a, lipAlpha=0.45,
                   browColor=0x120e0c, browArch=0.06, browPeak=1.1, browSlope=0.0028, browY=0.0150, browThick=0.0034, creaseD=0.0068, creaseA=0.38, browIn=0.0175, browOut=0.0600, browTail=0.0005, browNoise=0.3, browSoft=0.0012, browAlpha=0.88, lashW=0.0020,
                   irisDeg=30, eyeWhite=(0.80, 0.76, 0.72), stubble=0.07, moustache=0.45, moustY=0.0125, beardColor=0x1a1410, goatee=0.0, underJaw=dict(z=1.543, reach=0.026, depth=0.015, back=-0.004, alpha=0.62), blush=0.08, blushColor=0xb8685a, earring=True, earSides=(1,), plainHoop=True, lobeX=0.075, lobeY=0.004, lobeZ=1.578, earringColor=0xc8ccd4, fold=0.35, foldOut=0.016,
                   necklace=dict(low=1.445, half=0.062, r=0.0011, color=0xd4aa44, pendant="arbol", drop=0.013),
                   # a skin fade at the sides; short on top with gel: twelve separate spikes forward to mid-forehead, the longer side hair combed forward and flat
                   hair="corto", hairColor=0x15110e, hairRough=0.78, short=dict(top=0.010, side=0.0012, front=0.004, tuck=0.012, cap=0.30, n=2000, seed=9, over=0.000, long=0.030, longSide=0.016, messy=0.15, sweep=-0.8, w=0.0030, spikes=dict(n=17, root=1.800, tip=1.690, vary=0.016, arc=0.005, spread=0.80, w=0.0066, lift=0.0042, ridge=0.0030, round=1.6, sway=0.16, wave=0.050, waves=1.4), **{"from": (0.0, 0.050, 1.790)}), scalpSoft=0.006, fade=dict(low=1.600, high=1.705, alpha=0.80),
                   hairline=[(0.0, 1.742), (0.4, 1.740), (0.65, 1.728), (0.85, 1.712), (1.05, 1.700), (1.30, 1.700), (1.60, 1.698), (2.2, 1.690), (3.1416, 1.686)],
                   tee=dict(color=0xeee8e0, rough=0.9, vneck=1.405, vslope=1.15, neckBack=1.515, sleeve=1.265, hem=0.880, ease=0.016, slope=0.08,
                            polo=dict(smooth=9, buttons=(1.395,))),
                   shorts=dict(color=0x33384a, hem=0.075, flare=0.012, notch=0.0), shoes=0xe8e8e8,
                   face=[
                       # a broad, full face: a wide jaw and round cheeks, a short neck
                       ("scale", "jaw", (0.05, 0.08, 0.05), (1.01, 1.0, 1.0), (-0.062, 0, 0)),
                       ("scale", "chin", (0.024, 0.02, 0.016), (1.0, 1.0, 1.0)),
                       ("move", "eye", (0.012, 0.02, 0.004), (0, -0.0014, 0.0), (0, -0.01, -0.017)),
                       ("move", "eye", (0.010, 0.02, 0.0035), (0, -0.0012, 0.0), (0, -0.012, -0.020)),
                       # (the corner of the jaw is soft and round, not square)
                       ("move", "jaw", (0.022, 0.045, 0.018), (-0.0040, 0.0, 0.0030), (0, 0, -0.010)),
                       ("move", "cheek", (0.018, 0.03, 0.016), (0.0018, -0.0020, 0.0005)),
                       ("move", "cheek", (0.020, 0.03, 0.020), (0.0020, -0.0010, 0.0), (0.008, 0.004, -0.022)),
                      # fuller cheeks: a rounder face
                      # full cheeks, low beside the mouth, not cheekbones: seen from the front the face is round
                       ("move", "cheek", (0.022, 0.035, 0.022), (0.0026, -0.0018, -0.0005), (0.010, 0.014, -0.034)),
                       ("move", "cheek", (0.020, 0.040, 0.024), (0.0024, 0.0, 0.0), (0.022, 0.040, -0.026)),
                       # (the forehead stands a little straighter in profile)
                       ("move", "eye", (0.036, 0.03, 0.022), (0, -0.0040, 0.0), (-0.012, 0, 0.062)),
                       ("move", "chin", (0.018, 0.02, 0.014), (0, -0.0020, -0.002)),
                       # a straight broad nose
                       ("scale", "nose_tip", (0.012, 0.013, 0.010), (1.12, 1.0, 1.0), (0, 0.004, 0)),
                       # full lips in a soft smile
                       ("move", "mouth", (0.016, 0.012, 0.008), (0, -0.0015, 0)),
                       # the smile lifts the lower lids: narrow, smiling eyes
                       ("move", "eye", (0.012, 0.02, 0.0038), (0, -0.0008, -0.0030), (0, -0.008, 0.0085)),
                       # drooping eyes: the outer corners come down, the lower lid shows its low arc
                       ("move", "eye", (0.006, 0.02, 0.005), (0, 0, -0.0016), (0.015, 0, 0)),
                       ("move", "eye", (0.012, 0.02, 0.0042), (0, -0.0012, 0.0018), (0, -0.01, -0.0108)),
                   ]),
    "karen": dict(base="mujer", src="amahuz_karen.jpg (izquierda)", armX=0.23, armDrop=0.015, shoulderDrop=0.035, skin=0xc08865, eyes=0x2a1c12, eyeScale=0.96, eyeBack=0.0005,
                  gazeUp=4.0, smile=1.0, teeth=(0.0034, 0.0062), openW=0.029,
                  browColor=0x1c120e, browArch=0.95, browPeak=1.2, browInner=0.0026, lashW=0.0006, blush=0.14, frill=False, strapArm=0.5, strapIn=0.07, strapOut=0.108, irisDeg=42, smileCurve=0.0065, bodyDecimate=0.65, browThick=0.0019, browNoise=0.25, browSoft=0.0009,
                  browAlpha=0.93, lipColor=0x9a5a5e,
                  hair="largo", hairColor=0x2a1a12, hairEnd=1.22, flower=0xf6d3d6, hairVol=0.021, combed=True, part=0.42, locks=0.0011,
                  # the hairline: rounded over the forehead, down the temples and in front of the ears, over the ears,
                  # down behind them
                  hairline=[(0.0, 1.722), (0.35, 1.722), (0.55, 1.716), (0.72, 1.697), (0.88, 1.666), (1.02, 1.643),
                            (1.15, 1.645), (1.25, 1.654), (1.48, 1.654), (1.62, 1.632), (3.1416, 1.585)],
                  flowerAt=(-0.100, 0.012, 1.705), earring=True,
                  top=0xf2ece8, looseTop=True, tiers=5, shoes=0x2a2a2e,
                  skirt=dict(color=0x3a232b, layered=True),
                  face=[
                      # the forehead: flat and upright in profile, with square corners seen from the front
                      ("move", "bridge", (0.034, 0.05, 0.014), (0, -0.0055, 0.001), (0, 0.025, 0.080)),
                      ("move", "bridge", (0.030, 0.04, 0.012), (0, 0.0015, 0), (0, 0.015, 0.045)),
                      ("move", "brow", (0.016, 0.03, 0.017), (0.0035, -0.0065, 0.002), (0.010, 0.030, 0.048)),
                      # a round, full face: wider cheeks and jaw, a softer, shorter chin
                      ("scale", "jaw", (0.05, 0.08, 0.05), (1.01, 1.0, 1.0), (-0.062, 0, 0)),
                      ("move", "jaw", (0.025, 0.04, 0.03), (-0.006, -0.001, 0.0)),
                      ("move", "cheek", (0.018, 0.03, 0.015), (0.002, -0.007, 0.005)),
                      ("move", "chin", (0.02, 0.02, 0.015), (0, 0.004, 0.003)),
                      # a wide nose with a low bridge and round tip
                      ("move", "ala", (0.008, 0.012, 0.008), (0.0005, 0, 0)),
                      ("move", "bridge", (0.008, 0.02, 0.012), (0, 0.003, 0)),
                      ("move", "nose_tip", (0.009, 0.01, 0.007), (0, 0.001, -0.001)),
                      # a wide mouth, full lips, the corners up in a soft smile
                      ("scale", "mouth", (0.03, 0.02, 0.012), (1.08, 1.0, 1.0)),
                      ("move", "mouth", (0.018, 0.012, 0.006), (0, -0.0015, 0), (0, 0, -0.009)),
                      ("move", "mouth", (0.016, 0.012, 0.005), (0, -0.001, 0), (0, 0, 0.008)),
                      ("move", "corner", (0.008, 0.012, 0.007), (0.003, 0.004, 0.006)),
                      ("move", "corner", (0.012, 0.015, 0.012), (0.001, -0.002, 0.003), (0.012, 0, 0.014)),
                      # the smile lifts the lower lids, the upper lids rest on the iris: almond eyes
                      ("move", "eye", (0.012, 0.02, 0.004), (0, -0.0012, 0.0030), (0, -0.01, -0.011)),
                      ("move", "eye", (0.011, 0.02, 0.0035), (0, -0.0006, -0.0012), (0, -0.008, 0.0085)),
                  ]),
}



def tube_mesh(name, pts, r, color, joint, m=8, rough=0.35):
    """A round wire along a line of points."""
    pts = [Vector(q) for q in pts]
    verts, faces = [], []
    for i, q in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        a = t.orthogonal().normalized()
        b = t.cross(a)
        for j in range(m):
            w = 2 * math.pi * j / m
            verts.append(q + (a * math.cos(w) + b * math.sin(w)) * r)
    for i in range(len(pts) - 1):
        for j in range(m):
            faces.append((i * m + j, (i + 1) * m + j, (i + 1) * m + (j + 1) % m, i * m + (j + 1) % m))
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    me.shade_smooth()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    color_material(obj, name, color, rough)
    rigid(obj, joint)
    return obj


def build_glasses(eyes, P):
    """Round glasses: a ring in front of each eye, a bridge over the nose and the arms back over the ears."""
    g = P["glasses"]
    r, wire, col = g.get("r", 0.021), g.get("wire", 0.0018), g.get("color", 0xd6cfc2)
    out = []
    cs = []
    for e in eyes:
        vs = [e.matrix_world @ v.co for v in e.data.vertices]
        c = sum(vs, Vector()) / len(vs)
        front = min(v.y for v in vs)
        cs.append(Vector((c.x + math.copysign(g.get("out", 0.002), c.x), front - g.get("off", 0.013), c.z + g.get("up", 0.001))))
    cs.sort(key=lambda q: q.x)
    for i, c in enumerate(cs):
        rect = g.get("rect")                              # (halfW, halfH, power): rectangular frames
        if rect:
            r = rect[0]
        out.append(ring_mesh(f"gafas{i}", tuple(c), (0, 1, 0), r, wire, col, "Head", n=40 if rect else 32, m=6, shape=rect))
        if g.get("lens") is not None and rect:
            out.append(ring_mesh(f"lente{i}", tuple(c), (0, 1, 0), r, wire, g["lens"], "Head", n=40, shape=rect, fill=True))
        elif g.get("lens") is not None:                  # sunglasses: a dark lens fills the ring
            out.append(ring_mesh(f"lente{i}", tuple(c), (0, 1, 0), r / 2, r / 2, g["lens"], "Head", n=32, m=6, flat=0.05))
        sx = math.copysign(1, c.x)
        edge = c + Vector((sx * r, 0, 0.004))
        out.append(tube_mesh(f"patilla{i}", [edge, Vector((sx * (abs(c.x) + r + 0.010), c.y + 0.008, c.z + 0.004)),
                                             Vector((sx * g.get("earX", 0.074), c.y + 0.060, c.z + 0.001)),
                                             Vector((sx * g.get("earX", 0.074), g.get("earY", 0.012), c.z - 0.004)),
                                             Vector((sx * (g.get("earX", 0.074) - 0.004), g.get("earY", 0.012) + 0.014, c.z - 0.026))],
                             wire * 0.9, col, "Head"))
    a, b = cs[0], cs[1]
    out.append(tube_mesh("puente", [a + Vector((r, 0, 0.005)), (a + b) / 2 + Vector((0, -0.002, 0.009)), b + Vector((-r, 0, 0.005))], wire * 0.9, col, "Head"))
    return out

def make(pid):
    P = PERSONAS[pid]
    body, eyes, nmap = body_mesh(P["base"])
    P["_nmap"] = nmap
    body, eyes = fit_to_skeleton(body, eyes, P["base"], P)
    sculpt(body, eyes, P)
    face_to_head(body)
    for e in eyes:
        rigid(e, "Head")
    skin_material(body, P, paint_skin(body, eyes, P))
    eye_material(eyes, P)
    parts = [body] + eyes
    if P.get("teeth") and not P.get("teethHidden"):
        parts += build_teeth(P)
    if P.get("hair"):
        hair = build_hair(body, P)
        parts.append(hair)
        band = build_headband(hair, P)
        if band:
            rigid(band, "Head")
            parts.append(band)
    parts += build_cap(body, P)
    fl = build_flower(P)
    if fl:
        parts.append(fl)
    parts += dress(body, P)
    if P.get("glasses"):
        parts += build_glasses(eyes, P)
    if P.get("beard"):                                   # a long full beard: a soft mass around the jaw, down to a tip
        bd = P["beard"]
        na, nr = (113, 44) if bd.get("locks") else (57, 30)   # (locks: wavy strands down it, and an uneven lower edge)
        tip, side = bd.get("tip", 1.430), bd.get("side", 1.625)
        vs = []
        for sgn in (1.0, 0.94):                              # (outer skin, and an inner one so it is not hollow from behind)
            for i in range(na):
                th = math.radians(-105 + 210 * i / (na - 1))
                k = abs(th) / math.radians(105)
                top = 1.574 + (side - 1.574) * k ** 1.5
                bot = tip + (1.545 - tip) * k ** 1.2 + bd.get("locks", 0.0) * 0.35 * math.sin(th * 19 + 1)
                for j in range(nr):
                    t = j / (nr - 1)
                    rr = (1 + bd.get("puff", 0.20) * math.sin(math.pi * min(t * 1.25, 1.0))) * (1 - 0.62 * t ** 2.2) * sgn * (1 + bd.get("curl", 0.0) * math.sin(11 * th + 3) * math.sin(17 * t + 2 * th)) * (1 + bd.get("locks", 0.0) * t ** 0.5 * math.sin(th * 34 + 5 * math.sin(9 * t + 3 * th)))
                    vs.append((0.071 * math.sin(th) * rr, -0.030 - 0.126 * math.cos(th) * rr + 0.030 * t, top + (bot - top) * t))
        fs = []
        for lay in range(2):
            o0 = lay * na * nr
            for i in range(na - 1):
                for j in range(nr - 1):
                    q = (o0 + i * nr + j, o0 + (i + 1) * nr + j, o0 + (i + 1) * nr + j + 1, o0 + i * nr + j + 1)
                    fs.append(q if lay == 0 else q[::-1])
        bo = plain_mesh("barba", vs, fs, P.get("beardColor", 0xe8e4dc), 0.95)
        rigid(bo, "Head")
        parts.append(bo)
    if P.get("bun"):                                     # hair gathered in a bun behind the head
        b = P["bun"]
        if b.get("coils"):                               # a bun of braids: twisted ropes coiled one over the other
            c0 = Vector(b.get("at", (0.0, 0.092, 1.690)))
            for li, (R_, dz) in enumerate(b["coils"]):
                for k in range(2):
                    pts = []
                    for i in range(97):
                        an = 2 * math.pi * i / 96
                        ph = b.get("twists", 9) * an + math.pi * k + li
                        rr = R_ + b.get("rope", 0.010) * 0.6 * math.cos(ph)
                        up = dz + b.get("rope", 0.010) * 0.6 * math.sin(ph)
                        pts.append(c0 + (Vector((rr * math.cos(an), up, rr * math.sin(an))) if b.get("back") else Vector((rr * math.cos(an), rr * math.sin(an) * b.get("ky", 1.0), up + b.get("tilt", 0.0) * rr * math.sin(an)))))
                    parts.append(tube_mesh(f"mono{li}-{k}", pts, b.get("rope", 0.010) * 0.78, P.get("hairColor", 0x1a1412), "Head", m=6, rough=0.6))
    if P.get("bun") and not P["bun"].get("coils"):
        b = P["bun"]
        parts.append(ring_mesh("mono", b.get("at", (0.0, 0.092, 1.690)), (0, 1, 0.3), b.get("r", 0.034) / 2, b.get("r", 0.034) / 2,
                               P.get("hairColor", 0x1a1412), "Head", n=24, m=10))
    for ri, rg in enumerate(P.get("bands", [])):        # plain bands: a scarf, a choker, a sash (ky squashes it front to back)
        if rg.get("fit"):                                # a cloth wrap that follows the garment below: each point laid on it from outside
            dg_ = bpy.context.evaluated_depsgraph_get()
            bv_ = [BVHTree.FromObject(o, dg_) for o in ([o for o in parts if o.name.startswith(tuple(rg.get("on", ("camiseta",))))] or [body])]
            ax_, hh_, nn = Vector(rg.get("axis", (0, 0, 1))), rg["r"] * rg.get("kz", 1.0), 72
            vs = []
            for i in range(nn):
                d_ = Vector((math.cos(2 * math.pi * i / nn), math.sin(2 * math.pi * i / nn), 0.0))
                zc = rg["at"][2] - (ax_.x * d_.x + ax_.y * d_.y) * rg["R"] / ax_.z
                out_ = rg.get("out", 0.0065)
                for dz, off in ((-hh_, 0.0025), (-0.55 * hh_, 0.8 * out_), (0.0, out_), (0.55 * hh_, 0.8 * out_), (hh_, 0.0025)):
                    mid_ = Vector((rg["at"][0], rg["at"][1], zc + dz))
                    hits = [h[0] for h in (b.ray_cast(mid_ + d_ * rg.get("reach", 0.6), -d_, rg.get("reach", 0.6)) for b in bv_) if h[0] is not None]
                    vs.append((max(hits, key=lambda h: (h - mid_).length) if hits else mid_ + d_ * rg["R"]) + d_ * off)
            fs = [(i * 5 + r, ((i + 1) % nn) * 5 + r, ((i + 1) % nn) * 5 + r + 1, i * 5 + r + 1) for i in range(nn) for r in range(4)]
            ro = plain_mesh(f"banda{ri}", vs, fs, rg["color"], 0.9)
            rigid(ro, rg.get("joint", "Chest"))
            parts.append(ro)
            continue
        ro = ring_mesh(f"banda{ri}", rg["at"], rg.get("axis", (0, 0, 1)), rg["R"], rg["r"], rg["color"], rg.get("joint", "Chest"), n=32, m=10)
        for v in ro.data.vertices:
            v.co.y = rg["at"][1] + (v.co.y - rg["at"][1]) * rg.get("ky", 1.0)
            v.co.x = rg["at"][0] + (v.co.x - rg["at"][0]) * rg.get("kx", 1.0)
            v.co.z = rg["at"][2] + (v.co.z - rg["at"][2]) * rg.get("kz", 1.0)
        if rg.get("folds"):                              # wrapped cloth: folds running round it, drifting up and down
            fn_, fd_ = rg["folds"]
            for v in ro.data.vertices:
                d_ = Vector((v.co.x - rg["at"][0], v.co.y - rg["at"][1], 0.0))
                ang = math.atan2(d_.y, d_.x)
                d_ = d_.normalized() if d_.length > 1e-6 else Vector((0, -1, 0))
                h_ = (v.co.z - rg["at"][2]) / max(1e-6, rg["r"] * rg.get("kz", 1.0))
                v.co += d_ * fd_ * math.sin(h_ * fn_ * 1.6 + 2.0 * ang + ri)
                v.co.z += fd_ * 0.8 * math.sin(3.0 * ang + ri)
        if rg.get("fur"):                                # a fur cuff: tufts pushed out at random, the lower ones hanging
            for v in ro.data.vertices:
                h1 = (math.sin(v.index * 12.9898 + ri * 3.1) * 43758.5453) % 1.0
                h2 = (math.sin(v.index * 78.233 + ri * 1.7) * 12543.123) % 1.0
                d_ = Vector((v.co.x - rg["at"][0], v.co.y - rg["at"][1], 0.0))
                d_ = d_.normalized() if d_.length > 1e-6 else Vector((0, -1, 0))
                v.co += d_ * rg["fur"] * (h1 - 0.25)
                v.co.z += rg["fur"] * ((h2 - 0.5) * 1.2 - (1.4 * h1 if v.co.z < rg["at"][2] else 0.0))
            for pol in ro.data.polygons:
                pol.use_smooth = False
        parts.append(ro)
    hs = P.get("hairShell")                             # a layered bob modelled over the skull: tiers of hair hanging from under the hat, sides and back only
    if hs:
        cy_, a_x, b_y, top_, th0 = hs.get("cy", -0.035), hs.get("a", 0.088), hs.get("b", 0.108), hs.get("top", 1.700), hs.get("front", 1.15)
        n_th, rows_ = 72, 10
        for li, (hem_, out_) in enumerate(hs["tiers"]):
            vs, fs = [], []
            for r in range(rows_):
                f = r / (rows_ - 1)
                for i in range(n_th + 1):
                    th = th0 + (2 * math.pi - 2 * th0) * i / n_th
                    tri = 2 * abs(((th * hs.get("locks", 4.1) + li * 0.37) % 1.0) - 0.5)
                    bottom = hem_ + hs.get("jag", 0.030) * tri * (0.6 + 0.4 * math.sin(7 * th + li)) + hs.get("sideUp", 0.03) * math.sin(th) ** 2
                    edge_ = min(th - th0, 2 * math.pi - th0 - th)             # near the face the hair is shorter and lies closer: no hard front edge
                    bottom += hs.get("frontUp", 0.055) * smoothstep(0.45, 0.0, edge_)
                    bottom = min(bottom, top_ - 0.004)                          # (never above its own top: it would stand up over the hat)
                    z_ = top_ + (bottom - top_) * f
                    tuck = 1.0 - hs.get("tuck", 0.10) * smoothstep(1.62, 1.50, z_)
                    o_ = (out_ * min(1.0, f * hs.get("ramp", 3)) + 0.004 * math.sin(th * 9 + li * 2) * f) * (0.35 + 0.65 * smoothstep(0.0, 0.40, edge_))
                    vs.append(Vector((math.sin(th) * (a_x * tuck + o_), cy_ - math.cos(th) * (b_y * tuck + o_), z_)))
            for r in range(rows_ - 1):
                for i in range(n_th):
                    q = r * (n_th + 1) + i
                    fs.append((q, q + 1, q + n_th + 2, q + n_th + 1))
            ho = plain_mesh(f"melena{li}", vs, fs, hs.get("color", P.get("hairColor", 0x121012)), 0.7)
            sd = ho.modifiers.new("grosor", "SOLIDIFY")
            sd.thickness = 0.002
            rigid(ho, "Head")
            parts.append(ho)
    for si, st in enumerate(P.get("strips", [])):       # hanging cloth: a scarf's ends, a sash's tails (a ribbon along a path)
        path = [Vector(q) for q in st["path"]]
        nd_ = 14 if st.get("motif") else 6               # (motif: a finer weave, so thin drawn signs fit on it)
        dense = [path[i].lerp(path[i + 1], k / nd_) for i in range(len(path) - 1) for k in range(nd_)] + [path[-1]]
        for _ in range(3):
            dense = [dense[0]] + [(dense[i - 1] + 2 * dense[i] + dense[i + 1]) / 4 for i in range(1, len(dense) - 1)] + [dense[-1]]
        ac = Vector(st.get("across", (1, 0, 0))).normalized()
        hw_s, us = st.get("w", 0.05), (tuple(-1.0 + i / 6 for i in range(13)) if st.get("motif") else (-1.0, -0.5, 0.0, 0.5, 1.0))
        vs, fs = [], []
        for i, q in enumerate(dense):
            tg = (dense[min(i + 1, len(dense) - 1)] - dense[max(i - 1, 0)]).normalized()
            nr_ = tg.cross(ac).normalized()
            t_ = i / (len(dense) - 1)
            dg_, dd_ = st.get("drape", (1.0, 0.0))        # drape=(gather, depth): bunched at the top, opening downward, deep pleats that fade
            wk_ = (dg_ + (1.0 - dg_) * t_ ** 0.7) * ((math.sin(math.pi * (0.06 + 0.94 * t_)) ** 0.6) if st.get("taper") else 1.0)
            for u in us:
                vs.append(q + ac * hw_s * u * wk_ + nr_ * (st.get("fold", 0.006) * math.cos(u * 4.2 + i * 0.35 * 6 / nd_) + dd_ * (1.0 - 0.6 * t_) * math.cos(u * 7.5 + si)))
        for i in range(len(dense) - 1):
            for k in range(len(us) - 1):
                a_ = i * len(us) + k
                fs.append((a_, a_ + 1, a_ + len(us) + 1, a_ + len(us)))
        so_ = plain_mesh(f"tira{si}", vs, fs, st["color"], 0.9)
        if st.get("color2"):                             # woven marks: a short bar of the second colour every few rows
            color_material(so_, f"tira{si}-b", st["color2"], 0.9)
            for pi_, pol in enumerate(so_.data.polygons):
                row, k = divmod(pi_, len(us) - 1)
                zig_ = st.get("zig") and row % 4 == (k if (row // 4) % 2 == 0 else len(us) - 2 - k)   # a woven zigzag running down the cloth
                mot_ = st.get("motif") and (k in (1, 10) or 2 <= k <= 9 and row % 12 < 8 and STRIP_SIGNS[(row // 12 + si) % len(STRIP_SIGNS)][row % 12][k - 2] == "X")   # thin signs of the second colour between two edge lines
                if mot_ or not st.get("motif") and zig_ or not st.get("motif") and row % st.get("every", 5) == 2 and k in st.get("cols", (1, 2)) or k in st.get("edge", ()) :
                    pol.material_index = 1
        sd = so_.modifiers.new("grosor", "SOLIDIFY")
        sd.thickness = 0.003
        rigid(so_, st.get("joint", "Chest"))
        parts.append(so_)
        for k in range(st.get("tassels", 0)):            # tassels at its end
            q = dense[-1] + ac * hw_s * (2 * (k + 0.5) / st["tassels"] - 1)
            parts.append(tube_mesh(f"tira{si}-borla{k}", [q + Vector((0, 0, 0.004)), q + Vector((0, 0, -0.022)), q + Vector((0, 0, -0.060))], st.get("tasselR", 0.0065), st.get("tassel", st["color"]), st.get("joint", "Chest"), m=6, rough=0.9))
    for bi, b in enumerate(([P["braid"]] if P.get("braid") else []) + list(P.get("braids", []))):   # braids: three strands woven
        p0, p1 = Vector(b.get("top", (0.0, 0.088, 1.615))), Vector(b.get("end", (0.0, 0.118, 1.190)))
        turns, r, n_ = b.get("turns", 9), b.get("r", 0.0115), b.get("n", 110)
        for k in range(3):
            pts = []
            for i in range(n_ + 1):
                t = i / n_
                ph = 2 * math.pi * (turns * t + k / 3.0)
                thin = 1 - 0.55 * smoothstep(0.86, 1.0, t)
                c = p0.lerp(p1, t) + Vector(b.get("bowDir", (0, 1, 0))) * b.get("bow", 0.014) * math.sin(math.pi * t) ** 0.6
                pts.append(c + Vector((r * 1.15 * math.sin(ph) * thin, r * 0.55 * math.sin(2 * ph) * thin, 0)))
            parts.append(tube_mesh(f"trenza{bi}-{k}", pts, r * 0.82, b.get("color", P.get("hairColor", 0x1a1412)), b.get("joint", "Chest"), m=b.get("m", 8), rough=0.6))
        tie = p0.lerp(p1, 0.90)
        parts.append(ring_mesh(f"trenza-goma{bi}", tuple(tie), (0, 0.07, 1), r * 0.75, r * 0.26, b.get("tie", 0x6a4a2a), b.get("joint", "Chest"), n=16, m=6))
    if P.get("headScale"):
        # a child: a bigger head on the same skeleton (the site scales the whole figure by height)
        k, z0 = P["headScale"], P.get("headScaleZ", 1.490)
        for o in parts:
            if o.type != "MESH":
                continue
            mw, mi = o.matrix_world, o.matrix_world.inverted()
            for v in o.data.vertices:
                w = mw @ v.co
                t = min(max((w.z - (z0 - 0.03)) / 0.06, 0.0), 1.0)
                t = t * t * (3 - 2 * t)
                if t > 0:
                    f = 1 + (k - 1) * t
                    v.co = mi @ Vector((w.x * f, (w.y - 0.01) * f + 0.01, z0 + (w.z - z0) * f))
            o.data.update()
    rig = game_rig(parts)
    return body, eyes, rig


def hexrgb(h):
    def lin(c):
        c /= 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin((h >> 16) & 255), lin((h >> 8) & 255), lin(h & 255))


def skin_material(body, P, color_img=None):
    mat = bpy.data.materials.new("piel")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if color_img is not None:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = color_img
        nt.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
    else:
        bsdf.inputs["Base Color"].default_value = (*hexrgb(P["skin"]), 1)
    bsdf.inputs["Roughness"].default_value = 0.62
    if P.get("_nmap") is not None:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = P["_nmap"]
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.uv_map = "atlas"
        nt.links.new(t.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    body.data.materials.clear()
    body.data.materials.append(mat)
    return mat


def eye_material(eyes, P):
    """The eyeball's colours per vertex: white, the iris, the pupil (the eye looks down -Y)."""
    for o in eyes:
        me = o.data
        col = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        c = np.array([v.co for v in me.vertices])
        cen = (c.min(0) + c.max(0)) / 2
        r = np.linalg.norm(c - cen, axis=1).max()
        d = c - cen
        up = math.radians(P.get("gazeUp", 0.0))
        front = (-d[:, 1] * math.cos(up) + d[:, 2] * math.sin(up)) / r
        ang = np.degrees(np.arccos(np.clip(front, -1, 1)))
        iris = np.array(hexrgb(P.get("eyes", 0x2a1c12)))
        white = np.array(hexrgb(0xd9d0c6))
        out = np.where((ang < 14)[:, None], np.array(hexrgb(0x080606)), np.where((ang < P.get("irisDeg", 37))[:, None], iris, white))
        out = np.hstack([out, np.ones((len(c), 1))])
        col.data.foreach_set("color", out.ravel())
        mat = bpy.data.materials.new("ojo")
        mat.use_nodes = True
        nt = mat.node_tree
        a = nt.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "Col"
        if P.get("eyeTex"):
            # a light iris needs a drawn pupil, which the eyeball's few vertices cannot hold: a small picture laid
            # straight on from the front
            me.color_attributes.remove(col)
            nt.nodes.remove(a)
            n_ = 192
            g = (np.arange(n_) + 0.5) / n_ * 2 - 1
            gx, gy = np.meshgrid(g, g)
            rr = np.degrees(np.arcsin(np.clip(np.hypot(gx, gy), 0, 1)))
            ir = P.get("irisDeg", 37)
            fib = 0.90 + 0.10 * np.sin(np.arctan2(gy, gx) * 34) * np.sin(np.arctan2(gy, gx) * 13 + 1)
            pu = P.get("pupilDeg", 13.0)
            k = np.clip((rr - pu) / (ir - pu), 0, 1)
            c0 = np.array([(P["eyes"] >> q & 255) / 255 for q in (16, 8, 0)])
            px = np.ones((n_, n_, 4), np.float32)
            px[..., :3] = c0 * (fib * (1.12 - 0.12 * k) * (1 - 0.6 * np.clip((k - 0.78) / 0.22, 0, 1)))[..., None]
            for lim, colr, soft_ in ((pu, (0.03, 0.025, 0.025), -1.2), (ir, P.get("eyeWhite", (0.88, 0.85, 0.82)), 1.5)):
                m_ = np.clip(0.5 + (rr - lim) / (2 * soft_), 0, 1)[..., None]
                px[..., :3] = px[..., :3] * (1 - m_) + np.array(colr) * m_
            img = bpy.data.images.new("iris", n_, n_)
            img.pixels.foreach_set(px.ravel())
            img.pack()
            uv = me.uv_layers.active or me.uv_layers.new(name="UVMap")
            vv = (d[:, 2] * math.cos(up) + d[:, 1] * math.sin(up)) / r
            for lp in me.loops:
                uv.data[lp.index].uv = (0.5 + 0.5 * d[lp.vertex_index, 0] / r, 0.5 + 0.5 * vv[lp.vertex_index])
            a = nt.nodes.new("ShaderNodeTexImage")
            a.image = img
        nt.links.new(a.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Base Color"])
        nt.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.15
        me.materials.clear()
        me.materials.append(mat)
        me.shade_smooth()


def export(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_skins=True, export_animations=False,
                              export_vertex_color="ACTIVE", export_apply=False, export_materials="EXPORT",
                              export_image_format="JPEG", export_jpeg_quality=88)


def render(pid, folder):
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    sun = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
    sun.data.energy = 2.6
    sun.data.angle = 0.6
    sun.rotation_euler = (math.radians(50), 0, math.radians(30))
    scene.collection.objects.link(sun)
    scene.render.resolution_x, scene.render.resolution_y = 900, 900
    scene.render.image_settings.file_format = "JPEG"
    world = bpy.data.worlds.new("fondo")
    scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.52, 0.56, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.8
    cam = bpy.data.objects.new("camara", bpy.data.cameras.new("camara"))
    scene.collection.objects.link(cam)
    scene.camera = cam
    shots = {
        "cuerpo": ((0.8, -2.9, 1.15), (0, 0, 0.9), 54),
        "frente": ((0, -3.2, 0.95), (0, 0, 0.92), 50),
        "pies": ((0.9, -1.2, 0.35), (0, 0, 0.20), 60),
        "torso": ((0.25, -1.5, 1.25), (0, 0, 1.18), 60),
        "cara": ((0.0, -1.6, 1.645), (0, 0, 1.645), 190),
        # a phone held at arm's length a little above the eyes: the wide-angle look of a selfie, to set beside one
        "selfie": ((0.0, -0.50, 1.700), (0, 0, 1.630), 30),
        "selfie-baja": ((0.0, -0.50, 1.600), (0, 0, 1.650), 30),
        "selfie-alta": ((0.0, -0.46, 1.800), (0, 0, 1.620), 30),
        "tres": ((-0.95, -1.25, 1.66), (0, 0, 1.645), 190),
        "media": ((-0.73, -1.43, 1.70), (0, 0, 1.645), 190),
        "perfil": ((-1.6, -0.06, 1.65), (0, -0.06, 1.645), 170),
        "perfil-izq": ((1.6, -0.06, 1.65), (0, -0.06, 1.645), 170),
        "blusa": ((-0.75, -1.6, 1.3), (0, 0, 1.28), 85),
        "pelo": ((-0.55, -1.35, 2.0), (0, -0.02, 1.68), 150),
        "manos": ((-0.25, -1.3, 0.82), (0, 0, 0.83), 80),
        "reloj": ((0.85, -0.45, 1.0), (0.24, 0, 0.90), 130),
        "mano": ((-0.75, -0.55, 0.85), (-0.235, 0, 0.83), 130),
        "falda": ((-0.85, -1.5, 0.95), (0, 0, 0.82), 75),
        "nuca": ((0.4, 1.3, 2.0), (0, 0, 1.66), 120),
        "zapatos": ((-0.55, -1.1, 0.42), (0, -0.02, 0.08), 75),
        "espalda": ((0.5, 2.0, 1.45), (0, 0, 1.35), 50),
    }
    for name, (loc, at, lens) in shots.items():
        if len(ARGS) > 3 and name not in ARGS[3].split(","):     # (only the views asked for: "no" for none)
            continue
        cam.location = loc
        cam.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        cam.data.lens = lens
        scene.render.filepath = os.path.join(folder, f"{pid}-{name}.jpg")
        bpy.ops.render.render(write_still=True)


# Maite's own hairstyle (2026-12-23): the forehead clear, the hair parted in the middle and falling the same way at
# both sides of the face (the right groups mirror the left ones instead of crossing the brow like Ivelyna's)
def _maite_hair(w):
    w = dict(w)
    for g in ("Front", "Side", "Back"):
        left = [[(x - 26 * max(0.0, 1 - k / 3.0), y, z) for k, (x, y, z) in enumerate(c)] for c in w["left" + g]]
        w["left" + g] = left
        w["right" + g] = [[(-x, y, z) for x, y, z in c] for c in left][::-1]
    return w


PERSONAS["maite"]["wavy"] = _maite_hair(PERSONAS["maite"]["wavy"])
PERSONAS["maite"]["hairSide"] = 0.0                               # (the hairline does not dip over her right brow)


def main():
    ids = ONLY or list(PERSONAS)
    os.makedirs(OUT_DIR, exist_ok=True)
    blend = bpy.data.filepath
    for pid in ids:
        if bpy.data.filepath != blend or pid != ids[0]:
            bpy.ops.wm.open_mainfile(filepath=blend)
        body, eyes, rig = make(pid)
        path = os.path.join(OUT_DIR, f"{pid}.glb")
        export(path)
        sys.path.insert(0, HERE)
        from glb_ligero import lighten
        lighten(path)
        print("PERSONA", pid, "verts", len(body.data.vertices), "glb", os.path.getsize(path))
        if OUT_RENDERS:
            os.makedirs(OUT_RENDERS, exist_ok=True)
            render(pid, OUT_RENDERS)


if not os.environ.get("PERSONA_SIN_MAIN"):
    main()
