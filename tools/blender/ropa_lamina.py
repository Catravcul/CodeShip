"""Clothes, shoes, hair and bags modelled from a character sheet (Lale and Josedrilo, 2026-12-26).

Unlike persona_realista.py, which cuts each garment from the body, here a garment is its own volume: tubes around the
game's skeleton joined into one surface (voxel remesh), with its folds pushed in afterwards. Blender space: x left,
-y front, z up; the figure is 1.78 m and its arms hang down.
"""
import math

import bpy
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ARM_X = 0.205


def lin(h):
    c = [((h >> s) & 255) / 255 for s in (16, 8, 0)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c)


def ss(a, b, v):
    t = np.clip((np.asarray(v, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def material(name, color=0xffffff, rough=0.85, metal=0.0, img=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m["tono"] = [float((color >> k) & 255) for k in (16, 8, 0)]
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(color), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if rough > 0.7:                                                  # cloth has no sheen: without this, blacks turn grey
        b.inputs["Specular IOR Level"].default_value = 0.15
    if img is not None:
        t = m.node_tree.nodes.new("ShaderNodeTexImage")
        t.image = img
        m.node_tree.links.new(t.outputs["Color"], b.inputs["Base Color"])
    return m


def image(name, arr):
    """An sRGB picture from an (h, w, 3) uint8 array, first row on top."""
    h, w = arr.shape[:2]
    im = bpy.data.images.new(name, w, h, alpha=False)
    px = np.ones((h, w, 4), np.float32)
    px[..., :3] = arr[::-1] / 255.0
    im.pixels.foreach_set(px.ravel())
    im.file_format = "JPEG"
    im.pack()
    return im


def mesh(name, verts, faces, mats, idx=None, smooth=True, uv=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(map(float, v)) for v in verts], [], [tuple(int(i) for i in f) for f in faces])
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    for m in mats if isinstance(mats, (list, tuple)) else [mats]:
        me.materials.append(m)
    if idx is not None:
        me.polygons.foreach_set("material_index", np.asarray(idx, np.int32))
    if uv is not None:
        l = me.uv_layers.new(name="UVMap")
        li = np.empty(len(me.loops), np.int32)
        me.loops.foreach_get("vertex_index", li)
        l.data.foreach_set("uv", np.asarray(uv, np.float32)[li].ravel())
    me.polygons.foreach_set("use_smooth", np.full(len(me.polygons), smooth))
    me.update()
    return o


def coords(o):
    a = np.empty(len(o.data.vertices) * 3, np.float32)
    o.data.vertices.foreach_get("co", a)
    return a.reshape(-1, 3).astype(float)


def normals(o):
    a = np.empty(len(o.data.vertices) * 3, np.float32)
    o.data.vertices.foreach_get("normal", a)
    return a.reshape(-1, 3).astype(float)


def put(o, co):
    o.data.vertices.foreach_set("co", np.asarray(co, np.float32).ravel())
    o.data.update()


def apply_mod(o, kind, **kw):
    m = o.modifiers.new("m", kind)
    for k, v in kw.items():
        setattr(m, k, v)
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=m.name)


def join(objs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    return objs[0]


def tubes(name, specs, voxel=0.006, relax=6, pose=None):
    """One surface out of closed tubes. Each spec: rows (cx, cy, cz, half x, half y[, square]) from bottom to top.
    pose(k, points) moves the points of tube k before they become one."""
    vs, fs, n = [], [], 40
    for rows in specs:
        z = np.array([r[2] for r in rows])
        d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.array([r[:3] for r in rows]), axis=0), axis=1))])
        R = np.array([list(r) + [2.0] * (6 - len(r)) for r in rows], float)
        k = np.linspace(0, d[-1], max(8, int(d[-1] / 0.012)))
        Q = np.stack([np.interp(k, d, R[:, c]) for c in range(6)], 1)
        for _ in range(2):
            Q[1:-1] = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
        b0 = len(vs)
        for cx, cy, cz, a, b, p in Q:
            for i in range(n):
                t = 2 * math.pi * i / n
                c, s = math.cos(t), math.sin(t)
                e = 2 / p
                vs.append((cx + a * math.copysign(abs(c) ** e, c), cy + b * math.copysign(abs(s) ** e, s), cz))
        if pose:
            vs[b0:] = [tuple(v) for v in pose(specs.index(rows), np.array(vs[b0:]))]
        m = len(Q)
        up = z[-1] > z[0]
        for r in range(m - 1):
            for i in range(n):
                f = (b0 + r * n + i, b0 + r * n + (i + 1) % n, b0 + (r + 1) * n + (i + 1) % n, b0 + (r + 1) * n + i)
                fs.append(f if up else f[::-1])
        lo, hi = tuple(b0 + i for i in range(n)), tuple(b0 + (m - 1) * n + i for i in range(n))
        fs += [lo[::-1], hi] if up else [lo, hi[::-1]]
    o = mesh(name, vs, fs, material(name))
    apply_mod(o, "REMESH", mode="VOXEL", voxel_size=voxel, use_smooth_shade=True)
    if relax:
        apply_mod(o, "SMOOTH", factor=0.5, iterations=relax)
    return o


def shade(o, v):
    """Paint the folds: v per vertex, 1 the plain cloth, less in the valleys. glTF multiplies it with the colour."""
    me = o.data
    a = me.color_attributes.get("Col") or me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    c = np.ones((len(me.vertices), 4), np.float32)
    c[:, :3] = np.asarray(v, float).reshape(len(c), -1)
    a.data.foreach_set("color", c.ravel())
    me.color_attributes.active_color = a


def see_shade(m):
    """Make a material multiply its colour by the painted folds."""
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"].inputs["Base Color"]
    mix, at = nt.nodes.new("ShaderNodeMix"), nt.nodes.new("ShaderNodeVertexColor")
    mix.data_type, mix.blend_type, at.layer_name = "RGBA", "MULTIPLY", "Col"
    mix.inputs["Factor"].default_value = 1
    if b.links:
        nt.links.new(b.links[0].from_socket, mix.inputs[6])
    else:
        mix.inputs[6].default_value = b.default_value
    nt.links.new(at.outputs["Color"], mix.inputs[7])
    nt.links.new(mix.outputs[2], b)


def noise3(p, f, seed=0):
    """Smooth value noise in about [-1, 1]: a handful of rotated waves."""
    r = np.random.default_rng(seed)
    out = 0
    for _ in range(7):
        k = r.normal(size=3)
        k *= f * r.uniform(0.7, 1.4) / np.linalg.norm(k)
        out = out + np.sin(p @ k + r.uniform(0, 6.28))
    return out / 3.2


def ridge(phase, sharp=2.0):
    """A fold's profile: a rounded crest and a narrower valley."""
    return 1 - 2 * np.abs(np.sin(phase * 0.5)) ** sharp


def creases(p, axis, f, seed, warp=1.6, wf=9.0):
    """Folds that run across `axis`, bent by noise so that none is a perfect ring."""
    a = np.asarray(axis, float)
    b = a * (1, 1, -1)                                              # two families that cross, each fading in and out
    k = ss(-0.35, 0.35, noise3(p, wf * 0.9, seed + 40))
    one = ridge(p @ a * f + warp * noise3(p, wf, seed) + seed, 0.95)
    two = ridge(p @ b * f * 0.85 + warp * noise3(p, wf, seed + 1) + seed, 0.95)
    return (one * k + two * (1 - k)) * (0.30 + 0.70 * ss(-0.5, 0.45, noise3(p, wf * 1.6, seed + 80)))


def cut(o, keep):
    """Remove the faces whose centre does not satisfy keep(centres)."""
    c = np.empty(len(o.data.polygons) * 3, np.float32)
    o.data.polygons.foreach_get("center", c)
    k = keep(c.reshape(-1, 3))
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.where(~k)[0]], context="FACES")
    bm.to_mesh(o.data)
    bm.free()


def slice_at(o, co, no, drop=False):
    """A clean edge along a plane; with drop, the side the normal points to goes away."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces), plane_co=co, plane_no=no, clear_outer=drop)
    bm.to_mesh(o.data)
    bm.free()


def thick(o, t, off=-1):
    apply_mod(o, "SOLIDIFY", thickness=t, offset=off)


def bvh_of(objs):
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    return [BVHTree.FromObject(o, dg) for o in objs]


def bvh_where(o, keep):
    """The BVH of only the faces whose centre satisfies keep: the trunk without the sleeves."""
    v = [Vector(q) for q in coords(o)]
    fs = [tuple(p.vertices) for p in o.data.polygons if keep(p.center)]
    return [BVHTree.FromPolygons(v, fs)]


def land(bvhs, p, d, far=0.12, reach=0.3):
    """The outermost point met coming from outside along -d."""
    p, d = Vector(p), Vector(d).normalized()
    best = None
    for b in bvhs:
        h = b.ray_cast(p + d * far, -d, reach)
        if h[0] is not None and (best is None or h[3] < best[1]):
            best = (h[0], h[3], h[1])
    return (best[0], best[2] if best[2].dot(d) > 0 else -best[2]) if best else (p, d)


def dense(path, step=0.006):
    P = np.asarray(path, float)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    k = np.linspace(0, d[-1], max(3, int(d[-1] / step)))
    return np.stack([np.interp(k, d, P[:, c]) for c in range(3)], 1)


def ribbon(name, bvhs, path, dirs, w, h, mat, step=0.006, smooth=3, closed=False, far=0.12, gap=0.0, reach=0.3):
    """A strip lying on the cloth: path and outward directions, half width w and height h. Seams, welts, straps."""
    P, D = dense(path, step), np.asarray(dirs, float)
    if D.ndim == 1:
        D = np.tile(D, (len(P), 1))
    else:
        s = np.linspace(0, 1, len(D))
        D = np.stack([np.interp(np.linspace(0, 1, len(P)), s, D[:, c]) for c in range(3)], 1)
    C, N = [], []
    for p, d in zip(P, D):
        q, n = land(bvhs, p, d, far, reach)
        if (q - Vector(p)).length < 1e-9:                            # nothing there: the strip skips the gap
            continue
        C.append(q)
        N.append((n + Vector(d).normalized()).normalized())
    if len(C) < 3:
        raise ValueError(f"{name}: the strip meets no cloth (check its path, far and reach)")
    C, N = np.array(C), np.array(N)
    for _ in range(smooth):
        C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
        N[1:-1] = (N[:-2] + 2 * N[1:-1] + N[2:]) / 4
    T = np.gradient(C, axis=0)
    A = np.cross(T, N)
    A /= np.linalg.norm(A, axis=1)[:, None] + 1e-9
    prof = [(-1, -0.002), (-1, 0.75), (-0.8, 1.0), (0.8, 1.0), (1, 0.75), (1, -0.002)]
    vs = [C[i] + A[i] * w * a + N[i] * (gap + h * b if b > 0 else b) for i in range(len(C)) for a, b in prof]
    m = len(prof)
    fs = [(i * m + k, (i + 1) * m + k, (i + 1) * m + k + 1, i * m + k + 1) for i in range(len(C) - 1) for k in range(m - 1)]
    fs += [tuple(range(m)), tuple((len(C) - 1) * m + k for k in range(m))[::-1]]
    return mesh(name, vs, fs, mat)


def patch(name, bvhs, corners, d, h, mat, n=(14, 16), round_=0.0, flap=None, lift=0.004):
    """A sewn pocket: four corners (top-left, top-right, bottom-right, bottom-left) landed on the cloth, h thick, with an
    optional flap over its upper part."""
    c = np.asarray(corners, float)
    out = []

    def panel(v0, v1, hh, grow, nm):
        nu, nv = n
        top, bot = [], []
        for j in range(nv + 1):
            for i in range(nu + 1):
                u, v = i / nu, v0 + (v1 - v0) * j / nv
                uu = 0.5 + (u - 0.5) * (1 + grow)
                p = (c[0] * (1 - uu) + c[1] * uu) * (1 - v) + (c[3] * (1 - uu) + c[2] * uu) * v
                q, _ = land(bvhs, p, d)
                e = min(i, nu - i, j, nv - j)
                puff = hh * (0.55 if e == 0 else 0.9 if e == 1 else 1.0)
                puff += 0.0012 * math.sin(u * 9 + v * 6) * (e > 1)
                top.append(q + Vector(d).normalized() * puff)
                bot.append(q - Vector(d).normalized() * 0.002)
        W = nu + 1
        fs = [(j * W + i, (j + 1) * W + i, (j + 1) * W + i + 1, j * W + i + 1) for j in range(nv) for i in range(nu)]
        rim = [i for i in range(W)] + [j * W + nu for j in range(1, nv + 1)] + [nv * W + i for i in range(nu - 1, -1, -1)] + [j * W for j in range(nv - 1, 0, -1)]
        k = len(top)
        fs += [(a, b, b + k, a + k) for a, b in zip(rim, rim[1:] + rim[:1])]
        o = mesh(nm, top + bot, fs, mat)
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(o.data)
        bm.free()
        out.append(o)
    panel(0, 1, h, 0, name)
    if flap:
        panel(-0.04, flap, h + lift, 0.05, name + "-solapa")
    return out


def boxes(name, items, mat):
    """Small boxes: (centre, x axis, y axis, z axis) with the axes as half sizes."""
    vs, fs = [], []
    for c, a, b, d in items:
        c, a, b, d = (np.asarray(q, float) for q in (c, a, b, d))
        k = len(vs)
        vs += [c + a * i + b * j + d * l for i in (-1, 1) for j in (-1, 1) for l in (-1, 1)]
        fs += [tuple(k + q for q in f) for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    o = mesh(name, vs, fs, mat, smooth=False)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    return o


def zip_teeth(name, pts, side, out, mat, step=0.0042, size=(0.0022, 0.0012, 0.0013)):
    P = dense(pts, step)
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    side, out = np.asarray(side, float), np.asarray(out, float)
    return boxes(name, [(p + side * (0.0009 if i % 2 else -0.0009), side * size[0], out * size[1], t * size[2]) for i, (p, t) in enumerate(zip(P, T))], mat)


def zip_pull(name, p, mat, s=1.0):
    p = np.asarray(p, float)
    x, y, z = np.eye(3) * s
    it = [(p, x * .0052, y * .0028, z * .0075), (p + z * -.010 * s - y * .0035 * s, x * .0022, y * .0012, z * .0045)]
    it += [(p + x * k * .0046 * s - z * .026 * s - y * .0045 * s, x * .0014, y * .0012, z * .0125) for k in (-1, 1)]
    it += [(p - z * q * s - y * .0045 * s, x * .0058, y * .0012, z * .0022) for q in (.0145, .0385)]
    return boxes(name, it, mat)


# ── Garments ───────────────────────────────────────────────────────────────────────────────────────────────────────

def arm_centre(z):
    """The middle of the base body's left arm at height z, (x, y): its forearm comes forward."""
    k = [0.90, 0.965, 1.035, 1.14, 1.24, 1.35]
    return np.interp(z, k, [0.221, 0.220, 0.215, 0.209, ARM_X, ARM_X]), np.interp(z, k, [-0.074, -0.064, -0.046, -0.022, 0.002, 0.006])


def sleeve_rows(sx, wrist, r):
    """The arm's tube, shoulder to cuff: r = half widths at the shoulder, over the elbow, under it, above the cuff, cuff."""
    a, b, c, d, e = r
    x = ARM_X * sx
    low = lambda z, w, t: (arm_centre(z)[0] * sx, arm_centre(z)[1], z, w, t)
    return [low(wrist, e, e * 1.05), low(wrist + 0.045, e * 1.02, e * 1.07), low(wrist + 0.060, d, d * 1.06), low(wrist + 0.115, d * 1.02, d * 1.08),
            low(1.14, c, c * 1.08), low(1.24, b, b * 1.12), (x * 0.985, 0.006, 1.35, a, a * 1.20), (x * 0.94, 0.006, 1.405, a * 0.95, a * 1.18), (x * 0.86, 0.006, 1.440, a * 0.74, a * 1.00), (x * 0.76, 0.006, 1.458, a * 0.42, a * 0.70)]


ARMPIT, OPEN = np.array([0.165, 1.425]), math.radians(40)


def swing(p, sx, ang):
    """The arm of side sx turned outwards by ang about the armpit, in the plane of the shoulders."""
    q = np.array(p, float)
    x, z = q[:, 0] * sx - ARMPIT[0], q[:, 2] - ARMPIT[1]
    q[:, 0] = (ARMPIT[0] + x * np.cos(ang) - z * np.sin(ang)) * sx
    q[:, 2] = ARMPIT[1] + x * np.sin(ang) + z * np.cos(ang)
    return q


def lower_arms(o):
    """The sleeves are joined to the body with the arms open, so that arm and side stay two surfaces, and lowered here.
    How much of a sleeve each point is stays in the attribute "manga"."""
    p = coords(o)
    sx = np.where(p[:, 0] > 0, 1.0, -1.0)
    r = swing(p, sx, -OPEN)                                          # where it would be if it were all arm
    w = (1 - ss(0.068, 0.090, np.abs(r[:, 0] * sx - ARM_X))) * ss(1.475, 1.415, r[:, 2])
    put(o, swing(p, sx, -OPEN * w))
    a = o.data.attributes.new("manga", "FLOAT", "POINT")
    a.data.foreach_set("value", w.astype(np.float32))
    return w


def sleeve_of(o):
    """The attribute "manga" of each point (none: 0)."""
    w = np.zeros(len(o.data.vertices), np.float32)
    if "manga" in o.data.attributes:
        o.data.attributes["manga"].data.foreach_get("value", w)
    return w


def jacket(P):
    """The jacket's cloth. P: hem, wrist, torso rows (z, half x, half y, centre y), sleeve radii, gap(z) if worn open,
    folds (mm) and the neck's height."""
    torso = [(0, r[3], r[0], r[1], r[2], 2.35) for r in P["torso"]]
    o = tubes(P.get("name", "chaqueta"), [torso] + [sleeve_rows(s, P["wrist"], P["sleeve"]) for s in (1, -1)], P.get("voxel", 0.006), 8,
              lambda k, v: v if k == 0 else swing(v, 1 if k == 1 else -1, OPEN))
    arm = lower_arms(o)
    p = coords(o)                                                    # the flank closes on the sleeve under the armpit
    p[:, 0] += np.sign(p[:, 0]) * 0.011 * (1 - arm) * np.exp(-((p[:, 2] - 1.365) / 0.045) ** 2) * ss(0.13, 0.155, np.abs(p[:, 0]))
    put(o, p)
    n = normals(o)
    ax = np.abs(p[:, 0])
    band, cuff = P["hem"] + P["band"], P["wrist"] + 0.052
    f = P["folds"]
    q = p.copy()
    q[:, 0] = ax * 1.0 + 0.37 * (p[:, 0] > 0)                       # each side with folds of its own
    # sleeves: rings bunched at the elbow and over the cuff; long slanted ones on the upper arm
    el = np.exp(-((p[:, 2] - 1.17) / 0.085) ** 2) + 0.95 * np.exp(-((p[:, 2] - cuff - 0.045) / 0.05) ** 2)
    d = arm * f * (el * creases(q, (0.55, 0.45, 1), 112, 3, 1.9, 13) + 0.55 * creases(q, (0.5, 0.8, 0.75), 70, 5, 1.5, 9) * ss(1.45, 1.30, p[:, 2]))
    # body: blousing over the band, slanted drags from the armpits, soft waves elsewhere
    bl = np.exp(-((p[:, 2] - band - 0.045) / 0.05) ** 2)
    pit = np.exp(-(((ax - 0.155) / 0.055) ** 2 + ((p[:, 2] - 1.30) / 0.10) ** 2))
    d += (1 - arm) * f * (0.95 * bl * creases(q, (0.75, 0.3, 1), 84, 7, 2.0, 11) + 0.75 * pit * creases(q, (0.8, 0.2, 0.9), 88, 9, 1.3, 9)
                          + 0.45 * creases(q, (0.6, 0.35, 0.65), 46, 11, 2.0, 8) * ss(1.44, 1.30, p[:, 2]))
    flat = ss(band - 0.004, band + 0.016, p[:, 2]) * (1 - (arm > 0.5) * (1 - ss(cuff - 0.004, cuff + 0.014, p[:, 2])))
    d *= flat
    d -= 0.0  # the ribs of the band and the cuffs come below
    if P.get("ribs"):
        th = np.where(arm > 0.5, np.arctan2(p[:, 1] - arm_centre(p[:, 2])[1], ax - arm_centre(p[:, 2])[0]) * 0.040, np.arctan2(p[:, 1], p[:, 0]) * 0.145)
        d += (1 - flat) * P["ribs"] * np.sign(np.sin(th * 2 * math.pi / 0.0085))
    put(o, p + n * d[:, None])
    shade(o, 1 + np.clip(d / f, -1, 0.55) * P.get("ink", 0.42))
    apply_mod(o, "DECIMATE", ratio=0.42)                             # (before the cuts, which stay clean)
    neck = P["neck"]
    slice_at(o, (0, 0, P["hem"]), (0, 0, -1))
    slice_at(o, (0, 0, P["wrist"] + 0.003), (0, 0, -1), True)
    slice_at(o, (0, 0.0, neck), (0, -0.30, 1), True)
    # under the hem only the sleeves go on
    cut(o, lambda c: (c[:, 2] > P["hem"]) | (np.hypot(np.abs(c[:, 0]) - arm_centre(c[:, 2])[0], c[:, 1] - arm_centre(c[:, 2])[1]) < P["sleeve"][4] * 1.25) & (np.abs(c[:, 0]) > P["side"]))
    if P.get("gap"):
        g = P["gap"]
        cut(o, lambda c: ~((c[:, 1] < 0) & (np.abs(c[:, 0]) < g(c[:, 2]))))
        bm = bmesh.new()
        bm.from_mesh(o.data)
        for v in bm.verts:                                           # its two front edges run clean
            if v.is_boundary and v.co.y < -0.03 and abs(v.co.x) < g(v.co.z) + 0.012 and P["hem"] + 0.003 < v.co.z:
                v.co.x = math.copysign(float(g(v.co.z)), v.co.x)
        bm.to_mesh(o.data)
        bm.free()
    return o


def trousers(P):
    """Straight trousers that stack over the shoe. P: waist, hem, leg radii, folds."""
    r = P["legs"]                                                     # half widths: hip, thigh, knee, shin, hem
    w = P["waist"]
    pelvis = [(0, 0.006, 0.815, 0.060, 0.050, 2.0), (0, 0.004, 0.845, 0.120, 0.090, 2.2), (0, 0.006, 0.90, r[0], 0.108, 2.3), (0, 0.004, 0.96, r[0] - 0.004, 0.109, 2.3), (0, 0.0, w, P.get("waistR", 0.140), P.get("waistD", 0.096), 2.2)]
    legs = [[(s * 0.108, 0.026, P["hem"], r[4], r[4] * 1.12), (s * 0.107, 0.028, 0.16, r[4] * 0.98, r[4] * 1.10), (s * 0.104, 0.024, 0.30, r[3], r[3] * 1.10), (s * 0.101, 0.004, 0.46, r[2], r[2] * 1.12),
             (s * 0.097, -0.002, 0.64, r[1] * 0.97, r[1] * 1.14), (s * 0.090, 0.002, 0.80, r[1], r[1] * 1.17), (s * 0.080, 0.004, 0.90, r[1] * 0.9, r[1] * 1.08)] for s in (1, -1)]
    apart = lambda z: 0.24 * np.clip(0.85 - z, 0, None)              # joined with the legs apart: two surfaces up to the crotch
    o = tubes("pantalon", [pelvis] + legs, P.get("voxel", 0.006), 6, lambda k, v: v if k == 0 else v + np.outer((1 if k == 1 else -1) * apart(v[:, 2]), (1, 0, 0)))
    p = coords(o)
    p[:, 0] -= np.sign(p[:, 0]) * apart(p[:, 2])
    put(o, p)
    n = normals(o)
    z, ax = p[:, 2], np.abs(p[:, 0])
    q = p.copy()
    q[:, 0] = ax + 0.41 * (p[:, 0] > 0)
    f = P["folds"]
    kn, an = np.exp(-((z - 0.45) / 0.075) ** 2), np.exp(-((z - P["hem"] - 0.075) / 0.075) ** 2)
    crotch = np.exp(-((ax / 0.09) ** 2 + ((z - 0.86) / 0.05) ** 2)) * ss(0.02, 0.05, ax)
    d = f * (0.9 * kn * creases(q, (0.7, 0.5, 1), 80, 2, 2.1, 10) + 1.35 * an * creases(q, (0.6, 0.35, 1), 92, 4, 2.0, 11)
             + 0.6 * crotch * creases(q, (1, 0.2, 0.9), 80, 6, 1.0, 8) + 0.35 * creases(q, (0.8, 0.5, 0.30), 48, 8, 1.8, 6) * ss(0.98, 0.86, z))
    d *= ss(P["hem"], P["hem"] + 0.02, z) * ss(w - 0.03, w - 0.05, z) + 0.0
    # the two legs keep their gap
    x = p + n * d[:, None]
    low = z < 0.80
    x[low, 0] = np.sign(p[low, 0]) * np.maximum(np.abs(x[low, 0]), 0.0035)
    put(o, x)
    shade(o, 1 + np.clip(d / f, -1, 0.55) * P.get("ink", 0.42))
    slice_at(o, (0, 0, P["hem"]), (0, 0, -1), True)
    slice_at(o, (0, 0, w), (0, 0, 1), True)
    return o


def tee(P):
    """The T-shirt seen inside an open jacket: the front and the hem."""
    o = tubes("camiseta", [[(0, r[3], r[0], r[1], r[2], 2.3) for r in P["torso"]]], 0.006, 6)
    p, n = coords(o), normals(o)
    q = p.copy()
    f = P["folds"] * (0.9 * np.exp(-((p[:, 2] - P["hem"] - 0.05) / 0.05) ** 2) * creases(q, (0.4, 0.2, 1), 84, 12, 2.0, 10) + 0.5 * creases(q, (0.7, 0.3, 0.6), 44, 13, 2.0, 7) * ss(1.42, 1.28, p[:, 2]))
    put(o, p + n * f[:, None])
    shade(o, 1 + np.clip(f / P["folds"], -1, 0.5) * 0.35)
    slice_at(o, (0, 0, P["hem"]), (0, 0, -1), True)
    slice_at(o, (0, -0.02, P["neck"]), (0, -0.62, 1), True)
    return o


def stand_collar(P, mat):
    """A funnel collar zipped to the top: a wall round the neck that leans out a little, with a rolled edge."""
    n, rows = 64, 9
    vs = []
    for r in range(rows):
        t = r / (rows - 1)
        for i in range(n):
            a = 2 * math.pi * i / n
            s, c = math.sin(a), -math.cos(a)                          # 0 = the front
            fr = 0.5 - 0.5 * c
            z0 = P["base"] - 0.036 * (0.5 + 0.5 * math.cos(a)) - 0.004
            zz = z0 + (P["height"] + 0.012 * (0.5 + 0.5 * math.cos(a))) * t
            k = 1 + P.get("flare", 0.52) * (1 - t) ** 3 + 0.03 * t
            bulge = 0.0025 * math.sin(math.pi * t) + 0.0016 * math.sin(3 * a + 5 * t) * t
            vs.append((s * (P["rx"] * k + bulge), P["cy"] + c * (P["ry"] * k + bulge) - 0.012 * (1 - t) * (c < 0) * abs(c), zz))
    fs = [(r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i) for r in range(rows - 1) for i in range(n)]
    o = mesh("cuello", vs, [f[::-1] for f in fs], mat)
    thick(o, 0.006, 0)
    return o


def shirt_collar(P, mat, cloth=None):
    """A leather jacket's collar, open: it rises at the nape, turns over and falls, with two long points in front."""
    nu = 61
    prof = 11
    vs = []
    for i in range(nu):
        u = -1 + 2 * i / (nu - 1)                                     # -1 and 1 the front ends, 0 the nape
        a = abs(u)
        sg = 1 if u >= 0 else -1
        th = a * P.get("wrap", 2.62)                                  # angle from the nape
        s, c = math.sin(th) * sg, math.cos(th)
        base = np.array([s * P["rx"], P["cy"] + c * P["ry"], P["base"] - 0.058 * ss(0.45, 1.0, a) - 0.004])
        o_ = np.array([s, c, 0.0])
        rise = P["rise"] * (1 - 0.62 * ss(0.5, 1.0, a))
        fall = P["fall"] * (1 + P.get("point", 0.55) * ss(0.72, 1.0, a))
        out = P.get("out", 0.030) + (0.042 - P.get("out", 0.030)) * ss(0.4, 0.9, a)
        pts = [base, base + o_ * 0.002 + (0, 0, rise * 0.6), base + o_ * 0.006 + (0, 0, rise * 0.96), base + o_ * 0.014 + (0, 0, rise * 1.05), base + o_ * 0.022 + (0, 0, rise * 0.92)]
        end = base + o_ * (0.022 + out) + np.array([sg * 0.020 * ss(0.75, 1, a), -0.012 * ss(0.7, 1, a), rise * 0.92 - fall])
        for k in range(1, prof - 4):
            t = k / (prof - 5)
            pts.append(pts[4] * (1 - t) + end * t + o_ * 0.007 * math.sin(math.pi * t))
        vs += pts
    fs = [(i * prof + k, i * prof + k + 1, (i + 1) * prof + k + 1, (i + 1) * prof + k) for i in range(nu - 1) for k in range(prof - 1)]
    o = mesh("cuello", vs, fs, mat)
    apply_mod(o, "SMOOTH", factor=0.4, iterations=2)
    if cloth:                                                        # it lies on the jacket, never in it
        q = coords(o)
        for i in range(len(q)):
            if q[i, 2] < P["base"] + 0.004:
                d = np.array([0.25 * np.sign(q[i, 0]), -1.0, 0.45]) if q[i, 1] < 0.0 else np.array([q[i, 0] * 6, q[i, 1] * 6, 0.8])
                d /= np.linalg.norm(d)
                h = np.array(land(cloth, q[i], d, 0.10, 0.2)[0])
                k = float((h - q[i]) @ d) + 0.0045
                if 0 < k < 0.08:
                    q[i] += d * k
        put(o, q)
        apply_mod(o, "SMOOTH", factor=0.4, iterations=2)
    thick(o, 0.0045, 0)
    return o


# ── Shoes ──────────────────────────────────────────────────────────────────────────────────────────────────────────

def sole_outline(n=72, grow=0.0):
    """A left sole seen from above, (x, y): heel at +y, toe at -y; the inner side (x-) is straighter."""
    y = np.array([0.094, 0.088, 0.070, 0.030, -0.030, -0.085, -0.125, -0.160, -0.184, -0.193])
    out = np.array([0.000, 0.021, 0.034, 0.037, 0.041, 0.051, 0.051, 0.041, 0.022, 0.000])
    inn = np.array([0.000, 0.021, 0.033, 0.033, 0.033, 0.042, 0.043, 0.033, 0.015, -0.004])
    t = np.linspace(0, 1, n // 2 + 1)
    yy = 0.094 - (0.287) * (0.5 - 0.5 * np.cos(t * math.pi))
    f = lambda w: np.interp(-yy, -y, w)
    a = np.stack([f(out), yy], 1)
    b = np.stack([-f(inn), yy], 1)[::-1][1:-1]
    P = np.concatenate([a, b])
    for _ in range(4):
        P = (np.roll(P, 1, 0) + 2 * P + np.roll(P, -1, 0)) / 4
    c = P.mean(0)
    d = np.roll(P, -1, 0) - np.roll(P, 1, 0)
    nr = np.stack([d[:, 1], -d[:, 0]], 1)
    nr /= np.linalg.norm(nr, axis=1)[:, None]
    nr *= np.sign(((P - c) * nr).sum(1).mean())
    return P + nr * grow, nr


def painted(o, color, size=512, rough=0.6, name="pintura"):
    """Unwrap a piece and paint it by its place in space: color(points) -> sRGB 0..255."""
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.2, island_margin=0.012)
    bpy.ops.object.mode_set(mode="OBJECT")
    me = o.data
    me.calc_loop_triangles()
    tri = np.array([t.loops[:] for t in me.loop_triangles])
    li = np.empty(len(me.loops), np.int32)
    me.loops.foreach_get("vertex_index", li)
    uv = np.empty(len(me.loops) * 2, np.float32)
    me.uv_layers.active.data.foreach_get("uv", uv)
    uv, co = uv.reshape(-1, 2) * size - 0.5, coords(o)
    pos, hit = np.zeros((size, size, 3)), np.zeros((size, size), bool)
    for t in tri:
        a, b, c = uv[t]
        lo, hi = np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1, np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 2
        lo, hi = np.maximum(lo, 0), np.minimum(hi, size)
        d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9 or (hi <= lo).any():
            continue
        x, y = np.meshgrid(np.arange(lo[0], hi[0]), np.arange(lo[1], hi[1]))
        w1 = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d
        w2 = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d
        m = (w1 > -0.6) & (w2 > -0.6) & (w1 + w2 < 1.6)              # (a margin: no seams between islands)
        ins = (w1 >= -0.01) & (w2 >= -0.01) & (w1 + w2 <= 1.01)
        m &= ins | ~hit[y, x]
        p = co[li[t]]
        q = p[0] + (p[1] - p[0]) * w1[m][:, None] + (p[2] - p[0]) * w2[m][:, None]
        pos[y[m], x[m]] = q
        hit[y[ins], x[ins]] = True
    img = np.clip(color(pos.reshape(-1, 3)), 0, 255).reshape(size, size, 3).astype(np.uint8)
    me.materials.clear()
    me.materials.append(material(name, rough=rough, img=image(name, img[::-1])))
    me.polygons.foreach_set("material_index", np.zeros(len(me.polygons), np.int32))


def shoe(P, sx, tones):
    """One shoe on the foot of side sx. P: top (the ankle's height), paint(points) -> material index, laces, sole colours."""
    cx = 0.104 * sx
    h = P.get("soleH", 0.030)
    top = P["top"]
    # the upper: a last made of tubes
    S = [(0.070, 0.034, 0.066), (0.030, 0.036, 0.084), (-0.020, 0.039, 0.088), (-0.060, 0.045, 0.076), (-0.100, 0.0505, 0.062), (-0.140, 0.0485, 0.058), (-0.172, 0.040, 0.055)]
    vs, fs = [], []
    n = 36
    ks = np.linspace(0.093, -0.199, 48)
    ys = np.array([s[0] for s in S])
    for y in ks:
        w = float(np.interp(-y, -ys, [s[1] for s in S]))
        hh = float(np.interp(-y, -ys, [s[2] for s in S]))
        e = min(1.0, max(0.02, (0.097 - y) / 0.030)) ** 0.5 if y > 0.062 else min(1.0, max(0.02, (y + 0.203) / 0.040)) ** 0.5
        w, hh = w * e, hh * (0.45 + 0.55 * e)
        off = 0.004 * ss(-0.02, -0.11, y)
        for i in range(n):
            t = 2 * math.pi * i / n
            c, s = math.cos(t), math.sin(t)
            vs.append((off + w * math.copysign(abs(c) ** 0.8, c), y, 0.012 + (hh if s > 0 else 0.010) * math.copysign(abs(s) ** 0.85, s)))
    m = len(ks)
    fs = [(r * n + i, (r + 1) * n + i, (r + 1) * n + (i + 1) % n, r * n + (i + 1) % n) for r in range(m - 1) for i in range(n)]
    fs += [tuple(range(n)), tuple((m - 1) * n + i for i in range(n))[::-1]]
    last = mesh("horma", vs, fs, material("horma"))
    shaft = tubes("cana", [[(0, 0.034, 0.03, 0.036, 0.050), (0, 0.014, 0.07, 0.037, 0.070), (0, 0.022, 0.10, 0.037, 0.061), (0, 0.036, top, 0.040, 0.051)]], 0.005, 0)
    up = join([last, shaft])
    up.name = "zapato"
    apply_mod(up, "REMESH", mode="VOXEL", voxel_size=0.0042, use_smooth_shade=True)
    apply_mod(up, "SMOOTH", factor=0.5, iterations=7)
    slice_at(up, (0, 0.03, top - 0.012), (0, 0.12, 1), True)
    slice_at(up, (0, 0, h - 0.006), (0, 0, -1), True)
    p, nr = coords(up), normals(up)
    vi = P["paint"](p)                                               # the overlays stand a little over the panel beneath
    put(up, p + nr * (0.0004 * vi + 0.0008 * noise3(p, 70, 5))[:, None])
    apply_mod(up, "SMOOTH", factor=0.4, iterations=1)
    apply_mod(up, "DECIMATE", ratio=0.32)
    thick(up, 0.003, -1)
    ca, cb = (np.array([(t >> k) & 255 for k in (16, 8, 0)], float) for t in tones)

    def color(q):
        i = P["paint"](q)
        k5 = np.mean([P["paint"](q + np.array(e) * 0.0007) for e in ((0, 0, 0), (1, 1, 0), (-1, 0, 1), (0, -1, -1), (1, 0, 1), (-1, -1, 0), (0, 1, -1))], 0)[:, None]
        near = np.zeros(len(q))                                      # a stitched, darker line along every edge
        for e in np.eye(3)[1:] * 0.0014:
            near = np.maximum(near, np.maximum(P["paint"](q + e) != i, P["paint"](q - e) != i))
        k = 1 + 0.05 * noise3(q, 160, 3) + 0.05 * noise3(q, 45, 4)
        return (cb * k5 + ca * (1 - k5)) * (k * (1 - 0.45 * near))[:, None]
    painted(up, color, 512, P.get("rough", 0.6), P.get("name", "zapato-lado") + ("I" if sx > 0 else "D"))
    parts = [up]
    # the cupsole: a straight wall with a bevel, a foxing line and the darker outsole
    L, N = sole_outline()
    rows = [(-0.007, h + 0.001, 0), (0.0005, h, 0), (0.0025, h - 0.003, 0), (0.0030, h * 0.62, 0), (0.0022, h * 0.60, 0), (0.0032, h * 0.56, 0), (0.0032, 0.0085, 0), (0.0036, 0.0075, 1), (0.0030, 0.001, 1), (0.0, 0.0, 1), (-0.016, 0.0, 1)]
    vs, fs, ix = [], [], []
    m = len(L)
    L = L * (1.0, 1.02) + (0, -0.003)
    for g, z, _ in rows:
        g += 0.0075
        toe = 0.010 * ss(-0.12, -0.195, L[:, 1])
        vs += [(x + a * g, y + b * g, z + t) for (x, y), (a, b), t in zip(L, N, toe)]
    for r in range(len(rows) - 1):
        for i in range(m):
            fs.append((r * m + i, r * m + (i + 1) % m, (r + 1) * m + (i + 1) % m, (r + 1) * m + i))
            ix.append(rows[r + 1][2])
    fs.append(tuple((len(rows) - 1) * m + i for i in range(m)))
    ix.append(1)
    so = mesh("suela", vs, fs, [P["sole"], P["outsole"]], ix)
    bm = bmesh.new()
    bm.from_mesh(so.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(so.data)
    bm.free()
    apply_mod(so, "EDGE_SPLIT", split_angle=0.6)
    parts.append(tread(L, N, P["outsole"]))
    parts.append(so)
    b = bvh_of([up])
    # tongue, laces and bow
    lm = P["lace"]
    ly = np.linspace(-0.088, -0.010, P.get("rows", 7))
    top_z = lambda y, x=0.0: land(b, (x, y, 0.09), (0, -0.55, 1), 0.12, 0.3)[0]
    for k, y in enumerate(ly):
        w = 0.0165 + 0.004 * k / len(ly)
        a, c_ = top_z(y, -w), top_z(y, w)
        for s_, (e0, e1) in enumerate(((a, top_z(min(y + 0.012, 0.002), w)), (c_, top_z(min(y + 0.012, 0.002), -w)))):
            pts = [e0.lerp(e1, t) for t in np.linspace(0, 1, 5)]
            parts.append(ribbon("cordon", b, pts, (0, -0.55, 1), 0.0032, 0.0026 + 0.0014 * s_, lm, 0.006, 2))
    knot = top_z(-0.002) + Vector((0, -0.004, 0.005))
    for s_ in (1, -1):
        loop = [knot, knot + Vector((s_ * 0.014, -0.010, 0.006)), knot + Vector((s_ * 0.027, -0.010, -0.004)), knot + Vector((s_ * 0.022, -0.012, -0.013)), knot + Vector((0, -0.002, -0.002))]
        parts.append(cord("lazo", loop, 0.0021, lm))
        parts.append(cord("lazo", [knot, knot + Vector((s_ * 0.010, -0.014, -0.010)), knot + Vector((s_ * 0.021, -0.022, -0.026))], 0.0019, lm))
    for o in parts:
        q = coords(o)
        q[:, 0] = q[:, 0] * sx + cx
        put(o, q)
        if sx < 0:
            o.data.flip_normals()
    return join(parts)


def tread(L, N, mat):
    """The sole's drawing seen from below: irregular cells, a rim round them."""
    q = L - N * 0.004
    r = np.random.default_rng(7)
    lo, hi = q.min(0), q.max(0)
    x, y = np.meshgrid(np.linspace(lo[0], hi[0], 96), np.linspace(lo[1], hi[1], 256))
    c = np.stack([r.uniform(lo[0], hi[0], 70), r.uniform(lo[1], hi[1], 70)], 1)
    d = np.sort(np.hypot(x[..., None] - c[:, 0], y[..., None] - c[:, 1]), axis=-1)
    line = (d[..., 1] - d[..., 0] < 0.0016)
    base = np.array(mat["tono"])
    im = np.where(line[..., None], base * 0.45, base * (0.92 + 0.10 * ((d[..., 0] * 900).astype(int) % 2))[..., None])
    m = len(q)
    vs = [(*p, -0.0006 + 0.010 * ss(-0.12, -0.195, p[1])) for p in q]
    n = m // 2                                                       # quads across, from one side to the other
    fs = [tuple(dict.fromkeys((i, m - i, (m - i + 1) % m, i - 1))) for i in range(1, n + 1)]
    uv = [((p[0] - lo[0]) / (hi[0] - lo[0]), (p[1] - lo[1]) / (hi[1] - lo[1])) for p in q]
    return mesh("dibujo", vs, [f for f in fs if len(f) > 2], material("dibujo", rough=0.9, img=image("dibujo", np.clip(im, 0, 255).astype(np.uint8)[::-1])), uv=uv)


def cord(name, path, r, mat, sides=6, taper=False, step=0.005):
    P = dense(path, step)
    for _ in range(3):
        P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
    ref = np.array([0.0, 0.0, 1.0]) if abs(T[:, 2]).mean() < 0.8 else np.array([1.0, 0, 0])
    A = np.cross(T, ref)
    A /= np.linalg.norm(A, axis=1)[:, None] + 1e-9
    B = np.cross(T, A)
    vs = []
    for i in range(len(P)):
        for k in range(sides):
            t = 2 * math.pi * k / sides
            vs.append(P[i] + (A[i] * math.cos(t) + B[i] * math.sin(t)) * r)
    fs = [(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for i in range(len(P) - 1) for k in range(sides)]
    fs += [tuple(range(sides))[::-1], tuple((len(P) - 1) * sides + k for k in range(sides))]
    return mesh(name, vs, fs, mat)


# ── Bag ────────────────────────────────────────────────────────────────────────────────────────────────────────────

def tote(P, cloth, print_img, strap_bvh):
    """A canvas tote hanging from the left shoulder behind the arm, with its print facing out."""
    c, u = np.asarray(P["at"], float), np.asarray(P["across"], float)
    u /= np.linalg.norm(u)
    n = np.cross(u, (0, 0, 1.0))
    n *= np.sign(n[0])
    W, H, D = P["size"]
    nx, nz = 22, 26
    vs, uv, fs, ix = [], [], [], []
    for side in (1, -1):
        for j in range(nz + 1):
            for i in range(nx + 1):
                a, b = 2 * i / nx - 1, j / nz                          # b 0 at the mouth
                body = (1 - abs(a) ** 6) ** 0.5 * (0.25 + 0.75 * math.sin(math.pi * min(1, 0.12 + 0.80 * b)))
                bot = (1 - ss(0.94, 1.0, b))
                fold = 0.0035 * math.sin(a * 5 + b * 3) * b + 0.0045 * ridge(np.array(a * 6 - b * 7), 1.4) * ss(0.1, 0.8, b)
                sag = 0.010 * (1 - a * a) * b + 0.006 * a * b
                q = c + u * a * W / 2 * (1 - 0.05 * math.sin(math.pi * b)) - np.array([0, 0, H * b + sag - 0.008 * (1 - a * a) * (b < 0.05) * 0]) + n * side * (D / 2 * body * (0.15 + 0.85 * bot) + 0.0015 + float(fold) * bot * (1 - abs(a) ** 6))
                vs.append(q)
                uv.append((0.5 + 0.5 * a, 1 - b))
    M = (nx + 1) * (nz + 1)
    for s in range(2):
        for j in range(nz):
            for i in range(nx):
                k = s * M + j * (nx + 1) + i
                f = (k, k + 1, k + nx + 2, k + nx + 1)
                fs.append(f if s else f[::-1])
                ix.append(0 if s == 0 else 1)
    rim = [j * (nx + 1) for j in range(nz + 1)] + [nz * (nx + 1) + i for i in range(1, nx + 1)] + [j * (nx + 1) + nx for j in range(nz - 1, -1, -1)]
    for a, b in zip(rim, rim[1:]):
        fs.append((a, b, b + M, a + M))
        ix.append(1)
    o = mesh("bolsa", vs, fs, [material("bolsa", rough=0.95, img=print_img), cloth], ix, uv=uv)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    parts = [o]
    sh = np.asarray(P["shoulder"], float)
    for side, dy in ((1, -0.016), (-1, 0.016)):
        l, r = c - u * W * 0.27 + n * side * 0.006 - (0, 0, 0.035), c + u * W * 0.27 + n * side * 0.006 - (0, 0, 0.035)
        t0 = sh + (0, dy, 0)
        pts = [l, l + (0, 0, 0.05), l * 0.45 + (t0 + (0.030, -0.045, -0.075)) * 0.55, t0 + (0.018, -0.040, -0.022), t0, t0 + (0.012, 0.046, -0.026), r * 0.45 + (t0 + (0.028, 0.055, -0.085)) * 0.55, r + (0, 0, 0.05), r]
        parts.append(flat_strap("asa", pts, 0.0115, 0.0022, cloth, sh - (0.03, 0, 0.12), strap_bvh))
    return parts


def flat_strap(name, path, w, h, mat, centre, bvhs=None):
    """A band in the air, its flat side towards `centre`; where it would sink in the cloth it lies on it."""
    P = dense(path, 0.010)
    for _ in range(6):
        P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    N = P - np.asarray(centre, float)
    N /= np.linalg.norm(N, axis=1)[:, None]
    if bvhs:
        t = np.linspace(0, 1, len(P))
        clear = 0.003 + 0.011 * (1 - ss(0.35, 0.60, t))              # in front the arm swings under it: more room
        for turn in range(2):
            for i in range(len(P)):
                q, _n = land(bvhs, P[i], N[i], 0.10, 0.20)
                k = float((np.array(q) - P[i]) @ N[i]) + clear[i]
                if 0 < k < (0.09 if t[i] < 0.6 or turn == 0 else 0):
                    P[i] += N[i] * k
            for _s in range(3):
                P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    T = np.gradient(P, axis=0)
    A = np.cross(T, N)
    A /= np.linalg.norm(A, axis=1)[:, None] + 1e-9
    vs = [P[i] + A[i] * w * a + N[i] * h * b for i in range(len(P)) for a, b in ((-1, 0), (-1, 1), (1, 1), (1, 0))]
    fs = [(i * 4 + k, (i + 1) * 4 + k, (i + 1) * 4 + (k + 1) % 4, i * 4 + (k + 1) % 4) for i in range(len(P) - 1) for k in range(4)]
    fs += [(3, 2, 1, 0), tuple((len(P) - 1) * 4 + k for k in range(4))]
    return mesh(name, vs, fs, mat, smooth=False)


# ── Hair ───────────────────────────────────────────────────────────────────────────────────────────────────────────

def lock(path, w, h, nrm, tip=4.5, root=5.0):
    """One lock of hair: an arched strip that swells and ends in a point (the lower tip, the longer the point). Returns vertices and faces."""
    P = np.asarray(path, float)
    m = len(P)
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
    N = np.asarray(nrm, float)
    N = N - T * (N * T).sum(1)[:, None]
    N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    A = np.cross(T, N)
    s = np.linspace(0, 1, m)
    k = np.minimum(1, 0.06 + s * root) * np.clip(1 - s ** tip, 0, 1) ** 0.9
    prof = [(-1, -0.15), (-0.45, 0.80), (0.45, 0.80), (1, -0.15)]
    vs = [P[i] + A[i] * w * a * k[i] + N[i] * h * b * (0.08 + 0.92 * k[i]) for i in range(m) for a, b in prof]
    q = len(prof)
    fs = [(i * q + j, i * q + j + 1, (i + 1) * q + j + 1, (i + 1) * q + j) for i in range(m - 1) for j in range(q - 1)]
    return vs, fs


def strands(color, seed=2, w=128, h=256):
    """The locks' picture: fine hairs along v, darker at the root and at both edges."""
    r = np.random.default_rng(seed)
    base = np.array([(color >> q) & 255 for q in (16, 8, 0)], float)
    x = r.normal(size=w)
    x = 0.55 * x + 0.45 * (np.roll(x, 1) + np.roll(x, -1)) / 1.4
    k = 1 + 0.20 * np.tile(x, (h, 1))
    v = np.linspace(1, 0, h)[:, None]                                # the first row is the tip
    k = k * (0.62 + 0.50 * np.sin(math.pi * np.clip(1 - v, 0, 1) ** 0.8)) * (0.74 + 0.30 * np.sin(math.pi * np.linspace(0.04, 0.96, w))[None])
    return image("mechon", np.clip(base * k[..., None], 0, 255).astype(np.uint8))


def hair(name, locks, color, rough=0.62, seed=1, tip=4.5, root=5.0):
    """locks: (path, normals, half width, thickness), each a little lighter or darker than the next."""
    r = np.random.default_rng(seed)
    vs, fs, uv, sh = [], [], [], []
    for pth, nr, w, h in locks:
        v, f = lock(pth, w, h, nr, tip, root)
        k = len(vs)
        vs += v
        fs += [tuple(i + k for i in q) for q in f]
        m = len(v) // 4
        uv += [(u, i / (m - 1)) for i in range(m) for u in (0, .28, .72, 1)]
        sh += [min(1.0, r.uniform(0.62, 1.05))] * len(v)
    m = material(name, rough=rough, img=strands(color))
    m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.28
    o = mesh(name, vs, fs, m, uv=uv)
    shade(o, np.repeat(np.array(sh)[:, None], 3, 1))
    see_shade(m)
    return o


class Skull:
    """The head as an ellipsoid, addressed by azimuth (0 the front, + his left) and elevation in degrees."""
    slack = 1.0                                                      # how far the skull may stand off the skin
    close, low = 0.30, -30                                           # how much it closes on the neck; how far down it keeps off the skin
    skin = None                                                      # the head's BVH: hair never sinks in it
    C, A = np.array([0, -0.034, 1.680]), np.array([0.083, 0.106, 0.101])

    def at(self, th, el, off=0.0):
        t = math.radians(th)
        if el >= 0:
            e = math.radians(el)
            d = np.array([math.sin(t) * math.cos(e), -math.cos(t) * math.cos(e), math.sin(e)])
            q = self.C + d * self.A
        else:                                                        # under the widest line hair hangs, closing on the neck
            k = 1 - self.close * float(ss(-8, -75, el))
            d = np.array([math.sin(t), -math.cos(t), 0.0])
            q = self.C + d * self.A * k + np.array([0, 0, 0.0019 * el])
        if self.skin is not None and el > self.low and not (95 < abs((th + 180) % 360 - 180) < 130 and el < 6):
            u = q - self.C if el >= 0 else (q - self.C) * (1, 1, 0)
            k = np.linalg.norm(u)
            o = self.C if el >= 0 else np.array([*self.C[:2], q[2]])
            h = self.skin.ray_cast(Vector(o + u / k * 0.2), Vector(-u / k), 0.2)
            if h[0] is not None:
                q = o + u / k * min(max(k, min(k + 0.02, 0.2 - h[3])), 0.2 - h[3] + self.slack)
        elif self.slack < 0.01 and el < 6 and 95 < abs((th + 180) % 360 - 180) < 130:
            q = q - d * (1, 1, 0) * 0.009                            # over the ear the ray would meet the ear: a fixed step in
        n = (q - self.C) / self.A ** 2
        if el < 0:
            n[2] = 0
        n /= np.linalg.norm(n)
        return q + n * off, n

    def path(self, ctrl, m=12, wave=0.0, turns=1.5, phase=0.0):
        """A smooth line through (azimuth, elevation, height over the skull) points, waving sideways if asked."""
        Q = [self.at(*c) for c in ctrl]
        P, N = np.array([q[0] for q in Q]), np.array([q[1] for q in Q])
        for _ in range(3):                                           # corner cutting
            f = lambda X: np.concatenate([X[:1], np.stack([X[:-1] * .75 + X[1:] * .25, X[:-1] * .25 + X[1:] * .75], 1).reshape(-1, X.shape[1]), X[-1:]])
            P, N = f(P), f(N)
        d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
        k = np.linspace(0, d[-1], m)
        g = lambda X: np.stack([np.interp(k, d, X[:, c]) for c in range(3)], 1)
        P, N = g(P), g(N)
        if wave:
            T = np.gradient(P, axis=0)
            A = np.cross(T, N)
            A /= np.linalg.norm(A, axis=1)[:, None] + 1e-9
            t = np.linspace(0, 1, m)
            P = P + A * (wave * t * np.sin(t * turns * 2 * math.pi + phase))[:, None] + N * (wave * 0.45 * t * np.sin(t * turns * 2 * math.pi + phase + 1.3))[:, None]
        return P, N


def scalp(line, mat, off=0.0035, n=(72, 26)):
    """The dark cap under the locks, down to the hairline: line(azimuth) -> elevation."""
    S = Skull()
    vs = []
    for j in range(n[1] + 1):
        for i in range(n[0]):
            th = -180 + 360 * i / n[0]
            lo = float(line(th)) + (5 if abs(th) < 55 else 2)
            el = 90 + (lo - 90) * j / n[1]
            vs.append(S.at(th, el, 0.0008 + off * 3 * (1 - (j / n[1]) ** 3))[0])
    fs = [(j * n[0] + i, j * n[0] + (i + 1) % n[0], (j + 1) * n[0] + (i + 1) % n[0], (j + 1) * n[0] + i) for j in range(n[1]) for i in range(n[0])]
    o = mesh("pelo-base", vs, fs, mat)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    return o
