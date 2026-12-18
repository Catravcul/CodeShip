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
        sh = Vector((arm_x * k, 0, R[f"Shoulder{s}"].z))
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
}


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
        for sx in ((1, -1) if abs(c[0]) > 1e-4 else (1,)):
            cc = c * np.array([sx, 1, 1])
            d = (co - cc) / sig
            w = np.exp(-0.5 * (d * d).sum(1))[:, None]
            if kind == "move":
                out += w * (val * np.array([sx, 1, 1]))
            elif kind == "scale":
                out += w * ((co - cc) * (val - 1))
    me.vertices.foreach_set("co", out.ravel())
    me.update()
    if P.get("teeth"):
        open_mouth(body, P)
    k = P.get("eyeScale", 1.0)
    back = P.get("eyeBack", 0.0)
    for e in eyes:
        c = np.array([v.co for v in e.data.vertices])
        cen = (c.min(0) + c.max(0)) / 2
        c = cen + (c - cen) * k + np.array([0, back, 0])
        e.data.vertices.foreach_set("co", c.ravel())
        e.data.update()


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
    region = np.linalg.norm(co - np.array([0, m[1] + 0.01, slit]), axis=1) < 0.05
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
    inner = region & (nr[:, 1] > -0.15) & (y > m[1] + 0.004) & (np.abs(x) < 0.04) & (np.abs(dz) < 0.03)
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
    out = co.copy()
    out[:, 2] += np.where(up, lift, -drop) * shape * fall * region
    # the corners go up (and a little back): the mouth bends into the smile
    bend = np.clip(np.abs(x) / ow, 0, 1.15) ** 2 * np.exp(-np.clip(np.abs(x) / ow - 1.0, 0, 9) ** 2 / 0.08)
    wide = np.exp(-(dz ** 2) / (2 * 0.011 ** 2)) * region * smoothstep_np(m[1] + 0.05, m[1] + 0.03, y)
    out[:, 2] += P.get("smileCurve", 0.003) * bend * wide
    out[:, 1] += 0.0015 * bend * wide
    out[:, 1] += np.where(up, 0.0, -0.0008) * shape * fall * region
    me.vertices.foreach_set("co", out.ravel())
    me.update()
    print("SONRISA upper", int((up & region).sum()), "lower", int((~up & region).sum()), "bag", int(bag.sum()))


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
    for row, (y0, top, bot, half) in {
        "arriba": (m[1] + 0.0075, slit + 0.016, slit - 0.0042, 0.027),
        "abajo": (m[1] + 0.0115, slit - 0.0035, slit - 0.0095, 0.023),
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
    blush = np.exp(-((AX - L["cheek"][0]) ** 2) / (2 * 0.018 ** 2) - ((Z - L["cheek"][2] + 0.008) ** 2) / (2 * 0.014 ** 2)) * front
    over(blush, P.get("blushColor", 0xc0605a), P.get("blush", 0.22))
    # the brows: a band arching over each eye, thick at the inner end, hair strokes along it
    bc = P.get("browColor", 0x2a1c14)
    t = np.clip((AX - 0.013) / (0.064 - 0.013), 0, 1)
    arch = P.get("browArch", 1.0)
    bz = ez + P.get("browY", 0.0215) + 0.006 * arch * np.sin(np.pi * np.clip(t, 0, 1) ** P.get("browPeak", 0.85)) - 0.004 * t * t + P.get("browInner", 0.0) * (1 - t) ** 2
    th = P.get("browThick", 0.0026) * (1.15 - 0.7 * t)
    inside = (AX < 0.068) & (Y < -0.07) & (Z > ez)
    hairs = 1 - P.get("browNoise", 0.4) * rng.random((ATLAS, ATLAS)).astype(np.float32)
    brow = soft(np.abs(Z - bz) - th, P.get("browSoft", 0.0012)) * inside * hairs * soft(0.0135 - AX, 0.004) * soft(AX - 0.066, 0.006)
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
        over(soft(d - P.get("lashW", 0.0016), 0.0012) * up, P.get("lashColor", 0x16100e), 0.9)
        over(soft(d - 0.0007, 0.001) * lo, 0x5a3428, 0.4)
        over(soft(np.abs(d - 0.0045) - 0.0006, 0.0016) * up, 0x6a4034, 0.2)  # the lid's crease
    fields = None
    if body.data.color_attributes.get("campos"):
        fields, _ = bake_positions(body, "campos")
        body.data.color_attributes.remove(body.data.color_attributes["campos"])
    # the lips: an ellipse around the mouth, the colour stronger at the middle
    mx, my, mz = L["mouth"]
    lw = P.get("lipW", 0.026)
    up_h, lo_h = P.get("lipUp", 0.0075), P.get("lipLo", 0.0095)
    dz = Z - mz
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
        scalp = soft(hz + 0.004 - Z, 0.006) * (Z > 1.55)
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
        return float(np.mean(np.interp(np.abs(a + np.linspace(-0.1, 0.1, 9)), ts, zs)))
    front = P.get("hairFront", 1.722)   # the forehead's hairline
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

    def strand(sx, q, extra=0.0, wander=0.0, tip=0.0):
        pts = []
        for k in range(nu):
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
            rise = 1 - math.exp(-qq / 0.045)                   # steep at the hairline
            root = 0.55 + 0.45 * smoothstep(0.0, 0.16, u)      # a soft valley at the part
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
            vel = (vel * 0.72 + Vector((0, 0.0, -1)) * 0.28).normalized()
            p = p + vel * step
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
            q = (i / (nq - 1)) ** 1.5                         # denser by the hairline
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
    bsdf.inputs["Roughness"].default_value = 0.55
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
    from mathutils.kdtree import KDTree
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

    def layer(hem, gap, waves, amp, phase, rows, shift, slope):
        base = len(verts)
        for r in range(rows):
            f = r / (rows - 1)
            for i in range(n_th + 1):                          # the seam's column twice, for its UVs
                th = -math.pi + 2 * math.pi * i / n_th
                ph = waves * th + phase + 0.8 * math.sin(2 * th + phase)
                bottom = hem + slope * math.cos(th - 0.9) + 0.008 * math.sin(ph) + 0.006 * math.sin(3 * th + phase)
                z = waist + (bottom - waist) * f
                open_ = smoothstep(0.22, 1.0, f)
                out = gap + open_ * amp * (1 + math.sin(ph)) * (1 - 0.45 * math.sin(th) ** 2)
                verts.append(at(th, z, out))
                uvs.append(uv(th, z, shift))
        for r in range(rows - 1):
            for i in range(n_th):
                a = base + r * (n_th + 1) + i
                faces.append((a, a + n_th + 1, a + n_th + 2, a + 1))
    layer(sk.get("hem", 0.655), 0.015, 11, 0.014, 0.4, 22, 0.0, 0.006)
    layer(sk.get("hemTop", 0.755), 0.022, 13, 0.019, 2.0, 18, 0.37, 0.014)
    # the cascade: one piece folded back and forth, narrow at the waist, pointed at the bottom
    th0 = sk.get("cascadeAt", -0.72)
    nc, nr = 49, 24
    for shift, width, tip, gap in ((0.2, 0.40, 0.60, 0.034), (0.55, 0.27, 0.545, 0.042)):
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
    color_material(obj, "falda", sk["color"], 0.8, daisy_texture(P))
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


def build_shoes(body, W, co, bvh, P):
    z = co[:, 2]
    inc = z < P.get("shoeTop", 0.095)
    shoes, used = shell(body, inc, 0.005, "zapatos", smooth=10, bvh=None, edge_smooth=8)
    shoes["decimar"] = 0.15
    # a shoe is the foot's envelope: average each point with its neighbours within 2 cm (the toes melt into a toe box)
    from mathutils.kdtree import KDTree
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
        v.co = v.co + v.normal * 0.007
    for v in shoes.data.vertices:
        if v.co.z < 0.012:
            v.co.z = 0.0
    color_material(shoes, "zapatos", P.get("shoes", 0x2a2a2e), 0.5)
    return shoes, z < P.get("shoeTop", 0.095) - 0.015


def ring_mesh(name, center, axis, radius, tube, color, joint, n=24, m=6):
    axis = Vector(axis).normalized()
    t1 = axis.orthogonal().normalized()
    t2 = axis.cross(t1)
    verts, faces = [], []
    for i in range(n):
        a = 2 * math.pi * i / n
        rd = t1 * math.cos(a) + t2 * math.sin(a)
        for j in range(m):
            b = 2 * math.pi * j / m
            verts.append(Vector(center) + rd * (radius + tube * math.cos(b)) + axis * tube * math.sin(b))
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


def build_extras(body, W, co, P):
    parts = []
    if P.get("watch"):
        # around the left wrist, a little above the hand
        wr = Vector((P.get("armX", 0.22), 0.0, B(REST["HandLeft"]).z))
        near = np.hypot(co[:, 0] - wr.x, co[:, 1] - wr.y) < 0.06
        sel = near & (np.abs(co[:, 2] - (wr.z + 0.025)) < 0.006) & (arm_weight(W) > 0.6)
        c = co[sel].mean(0) if sel.any() else np.array([wr.x, wr.y, wr.z + 0.025])
        r = float(np.sqrt(((co[sel][:, :2] - c[:2]) ** 2).sum(1)).max()) + 0.004 if sel.any() else 0.03
        parts.append(ring_mesh("reloj", tuple(c), (0, 0, 1), r, 0.005, P["watch"], "ForearmLeft"))
    if P.get("earring"):
        for sx in (1, -1):
            sel = (co[:, 0] * sx > 0.068) & (co[:, 1] > -0.03) & (co[:, 1] < 0.02) & (co[:, 2] > 1.57) & (W["Head"] > 0.9)
            if not sel.any():
                continue
            i = np.argmin(np.where(sel, co[:, 2], 9))
            lobe = co[i]
            ec = P.get("earringColor", 0xd8d8e0)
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
    if P.get("skirt"):
        o, h = (build_layered_skirt if P["skirt"].get("layered") else build_skirt)(body, W, co, P)
        parts.append(o)
        hidden |= h
    if P.get("shoes"):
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
PERSONAS = {
    "karen": dict(base="mujer", src="amahuz_karen.jpg (izquierda)", armX=0.23, skin=0xc08865, eyes=0x2a1c12, eyeScale=0.96, eyeBack=0.0005,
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
    if P.get("teeth"):
        parts += build_teeth(P)
    if P.get("hair"):
        parts.append(build_hair(body, P))
    fl = build_flower(P)
    if fl:
        parts.append(fl)
    parts += dress(body, P)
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
        "cara": ((0.0, -1.6, 1.645), (0, 0, 1.645), 190),
        "tres": ((-0.95, -1.25, 1.66), (0, 0, 1.645), 190),
        "perfil": ((-1.6, -0.06, 1.65), (0, -0.06, 1.645), 170),
        "blusa": ((-0.75, -1.6, 1.3), (0, 0, 1.28), 85),
        "falda": ((-0.85, -1.5, 0.95), (0, 0, 0.82), 75),
        "espalda": ((0.5, 2.0, 1.45), (0, 0, 1.35), 50),
    }
    for name, (loc, at, lens) in shots.items():
        cam.location = loc
        cam.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        cam.data.lens = lens
        scene.render.filepath = os.path.join(folder, f"{pid}-{name}.jpg")
        bpy.ops.render.render(write_still=True)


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
