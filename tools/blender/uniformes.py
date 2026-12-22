"""Work uniforms for CodeShip's realistic humans (Berón's sheets PER-001…, 2026-12-21).

Every uniform is a set of separate garments on the game's 19-joint skeleton, never part of a person: they are cut
from the body that wears them (so they fit anyone, whatever their build) and saved on their own, to be swapped.
The recipe of each uniform is data (`UNIFORMES`): pieces with colours, lengths and widths, so a change for all
uniforms is a change in one place.

    python -c "import bpy" (Blender 4.2+ / bpy 5.x)
    blender -b --factory-startup <bundle>/human_base_meshes_bundle.blend --python tools/blender/uniformes.py -- \
        <out dir> <renders dir> <uniform[,uniform]> [views]

Out: <out>/<uniform>-<maniquí>.glb (only the garments and the skeleton) and the review renders.
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
os.environ["PERSONA_SIN_MAIN"] = "1"
_argv = sys.argv
sys.argv = [a for a in sys.argv]
import importlib.util  # noqa: E402

_spec = importlib.util.spec_from_file_location("persona_realista", os.path.join(HERE, "persona_realista.py"))
pr = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(pr)
sys.argv = _argv

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = ARGS[0] if ARGS else "public/modelos/uniformes"
OUT_RENDERS = ARGS[1] if len(ARGS) > 1 and ARGS[1] else None
ONLY = [s for s in ARGS[2].split(",") if s] if len(ARGS) > 2 else None
VIEWS = ARGS[3].split(",") if len(ARGS) > 3 and ARGS[3] else None

V = Vector

# The person's own clothes, left out under a uniform (the head, hair and skin stay theirs).
ROPA = ("top", "looseTop", "tiers", "topEase", "skirt", "shorts", "tee", "boots", "shoes", "bag", "necklace", "charms",
        "bracelets", "rings", "cap", "earring", "stud", "flower", "flowerAt", "watch")

# Who models each uniform in the renders (the sheets show a man or a woman): any person can wear any of them.
MANIQUI = {"hombre": "gohageneis", "mujer": "karen"}


# ── Small tools ───────────────────────────────────────────────────────────────────────────────────────────────────
def hexrgb(h):
    return pr.hexrgb(h)


def material(name, color, rough=0.75, metal=0.0, alpha=1.0, emit=None, emit_strength=2.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    b = mat.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*hexrgb(color), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        try:
            mat.surface_render_method = "BLENDED"
        except AttributeError:
            mat.blend_method = "BLEND"
    if emit is not None:
        b.inputs["Emission Color"].default_value = (*hexrgb(emit), 1)
        b.inputs["Emission Strength"].default_value = emit_strength
    mat.use_backface_culling = False
    return mat


def paint(obj, rules, base_color, rough=0.75, size=1024, lines=(), seams=True):
    """Colour a garment by panels, sharp whatever the mesh: the garment gets its own UVs and a texture where every
    texel takes the colour of the last rule that holds at its place on the body. rules: (colour, test(p, n)) with p,
    n arrays (N, 3) of positions and normals (Blender space: +X left, -Y front, +Z up) → bool array. lines: (colour,
    distance(p, n) → array, width) draw piping where the distance is under width."""
    me = obj.data
    pr.select_only([obj], obj)
    if not me.uv_layers:
        me.uv_layers.new(name="UVMap")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.004)
    bpy.ops.object.mode_set(mode="OBJECT")
    me.calc_loop_triangles()
    uv = np.zeros((len(me.loops), 2))
    me.uv_layers.active.data.foreach_get("uv", uv.ravel())
    co = np.array([tuple(v.co) for v in me.vertices])
    vn = np.array([tuple(v.normal) for v in me.vertices])
    S = size
    img_p = np.zeros((S, S, 3))
    img_n = np.zeros((S, S, 3))
    filled = np.zeros((S, S), bool)
    for tri in me.loop_triangles:
        L = tri.loops
        V_ = tri.vertices
        t = uv[list(L)] * (S - 1)
        x0, y0 = np.floor(t.min(0)).astype(int)
        x1, y1 = np.ceil(t.max(0)).astype(int)
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        px = np.stack([xs.ravel(), ys.ravel()], 1).astype(float)
        a, b, c_ = t
        den = (b[1] - c_[1]) * (a[0] - c_[0]) + (c_[0] - b[0]) * (a[1] - c_[1])
        if abs(den) < 1e-12:
            continue
        w0 = ((b[1] - c_[1]) * (px[:, 0] - c_[0]) + (c_[0] - b[0]) * (px[:, 1] - c_[1])) / den
        w1 = ((c_[1] - a[1]) * (px[:, 0] - c_[0]) + (a[0] - c_[0]) * (px[:, 1] - c_[1])) / den
        w2 = 1 - w0 - w1
        m = (w0 > -0.02) & (w1 > -0.02) & (w2 > -0.02)
        if not m.any():
            continue
        W_ = np.stack([w0[m], w1[m], w2[m]], 1)
        P_ = W_ @ co[list(V_)]
        N_ = W_ @ vn[list(V_)]
        ix = np.clip(px[m, 0].astype(int), 0, S - 1)
        iy = np.clip(px[m, 1].astype(int), 0, S - 1)
        img_p[iy, ix] = P_
        img_n[iy, ix] = N_
        filled[iy, ix] = True
    P_ = img_p[filled]
    N_ = img_n[filled]
    N_ /= np.maximum(np.linalg.norm(N_, axis=1, keepdims=True), 1e-9)
    col = np.tile(np.array(hexrgb_srgb(base_color)), (len(P_), 1))
    idx = np.zeros(len(P_), int)
    for k_, (c, test) in enumerate(rules):
        k = np.asarray(test(P_, N_), bool)
        col[k] = hexrgb_srgb(c)
        idx[k] = k_ + 1
    # the cloth: a faint mottle a few centimetres across, so a panel is not a flat colour
    mot = (np.sin(P_[:, 0] * 61 + P_[:, 2] * 23) * np.sin(P_[:, 1] * 47 - P_[:, 2] * 71) + np.sin(P_[:, 2] * 113 + P_[:, 0] * 37) * 0.5)
    col = col * (1 + 0.012 * mot)[:, None]
    for c, dist, w in lines:
        d = np.asarray(dist(P_, N_))
        a = np.clip(1.5 - np.abs(d) / w, 0, 1)[:, None]          # (soft edge)
        col = col * (1 - a) + np.array(hexrgb_srgb(c)) * a
    img = np.zeros((S, S, 4), np.float32)
    img[..., 3] = 1
    img[filled, :3] = col
    if rules and seams:
        # the seams between panels: a dark sewn line where the panel changes (neighbours on the body, not across islands)
        id_img = np.full((S, S), -1)
        id_img[filled] = idx
        pos = img_p
        seam = np.zeros((S, S), bool)
        for dx, dy in ((1, 0), (0, 1), (-1, 0), (0, -1)):
            ni = np.roll(np.roll(id_img, dy, 0), dx, 1)
            npos = np.roll(np.roll(pos, dy, 0), dx, 1)
            near = np.linalg.norm(npos - pos, axis=2) < 0.012
            seam |= filled & (ni >= 0) & (ni != id_img) & near
        img[seam, :3] *= 0.62
        soft = np.zeros((S, S), bool)
        for dx, dy in ((1, 0), (0, 1), (-1, 0), (0, -1)):
            soft |= np.roll(np.roll(seam, dy, 0), dx, 1)
        soft &= filled & ~seam
        img[soft, :3] *= 0.85
    # bleed the colours past the islands' edges (no seams)
    for _ in range(4):
        empty = ~filled
        acc = np.zeros((S, S, 3))
        cnt = np.zeros((S, S))
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            sh = np.roll(np.roll(img[..., :3], dy, 0), dx, 1)
            f_ = np.roll(np.roll(filled, dy, 0), dx, 1)
            acc[f_] += sh[f_]
            cnt[f_] += 1
        grow = empty & (cnt > 0)
        img[grow, :3] = acc[grow] / cnt[grow][:, None]
        filled = filled | grow
    im = bpy.data.images.new(obj.name + "-tela", S, S)
    im.pixels.foreach_set(img.ravel())
    im.pack()
    me.materials.clear()
    mat = material(obj.name, 0xffffff, rough)
    nt = mat.node_tree
    tx = nt.nodes.new("ShaderNodeTexImage")
    tx.image = im
    nt.links.new(tx.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Base Color"])
    me.materials.append(mat)
    return mat


def hexrgb_srgb(h):
    """Image pixels are stored as sRGB for a colour texture: the hex as it is."""
    return ((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255)


def surface(obj):
    return BVHTree.FromObject(obj, bpy.context.evaluated_depsgraph_get())


def on_surface(bvh, pts, off, reach=0.25):
    """Each guide point onto the nearest surface, `off` outside it: (point, normal)."""
    out = []
    for p in pts:
        loc, nrm, _, _ = bvh.find_nearest(V(p), reach)
        if loc is None:
            out.append((V(p), V((0, -1, 0))))
        else:
            out.append((loc + nrm * off, nrm))
    return out


def resample(pts, step):
    """A polyline with points every `step` metres."""
    pts = [V(p) for p in pts]
    out = [pts[0]]
    for a, b in zip(pts, pts[1:]):
        d = (b - a).length
        n = max(1, int(d / step))
        out += [a.lerp(b, (i + 1) / n) for i in range(n)]
    return out


def ribbon(bvh, guide, width, thick, off, step=0.012, closed=False):
    """A flat strap lying on a surface along a guide polyline: (verts, faces) of a thin box section."""
    pts = resample(guide + ([guide[0]] if closed else []), step)
    on = on_surface(bvh, pts, off + thick / 2)
    for _ in range(3):                                            # (smooth the path along itself)
        on = [on[0]] + [((on[i - 1][0] + on[i][0] * 2 + on[i + 1][0]) / 4, on[i][1]) for i in range(1, len(on) - 1)] + [on[-1]]
    on = on_surface(bvh, [q for q, _ in on], off + thick / 2)      # (back onto the surface: smoothing lifts it off hollows)
    v, f = [], []
    n = len(on)
    for i, (p, nr) in enumerate(on):
        t = (on[min(i + 1, n - 1)][0] - on[max(i - 1, 0)][0]).normalized()
        s = t.cross(nr).normalized()
        nr = s.cross(t).normalized()
        for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            v.append(p + s * (a * width / 2) + nr * (b * thick / 2))
    for i in range(n - 1):
        for k in range(4):
            f.append((i * 4 + k, i * 4 + (k + 1) % 4, (i + 1) * 4 + (k + 1) % 4, (i + 1) * 4 + k))
    f += [(0, 3, 2, 1), ((n - 1) * 4, (n - 1) * 4 + 1, (n - 1) * 4 + 2, (n - 1) * 4 + 3)]
    return v, f


def rounded_box(c, sx, sy, sz, r=0.35, seg=3):
    """A box with rounded corners (r: the share of each half-size that is round): pouches, buckles, pads."""
    c = V(c)
    v, f = [], []
    n = 4 * seg
    rings = []
    for j in range(seg * 2 + 1):
        a = math.pi * j / (seg * 2) - math.pi / 2
        zz, k = math.sin(a), math.cos(a)
        ring = []
        for i in range(n):
            q = 2 * math.pi * (i + 0.5) / n
            cx, cy = math.cos(q), math.sin(q)
            sxx = math.copysign(min(1, abs(cx) / math.cos(math.pi / 4)) ** (1 / (1 + 6 * (1 - r))), cx)
            syy = math.copysign(min(1, abs(cy) / math.cos(math.pi / 4)) ** (1 / (1 + 6 * (1 - r))), cy)
            zq = math.copysign(abs(zz) ** (1 - 0.7 * (1 - r)), zz)
            ring.append(len(v))
            v.append(c + V((sxx * sx * (k ** (1 - 0.7 * (1 - r))), syy * sy * (k ** (1 - 0.7 * (1 - r))), zq * sz)))
        rings.append(ring)
    for j in range(len(rings) - 1):
        for i in range(n):
            f.append((rings[j][i], rings[j][(i + 1) % n], rings[j + 1][(i + 1) % n], rings[j + 1][i]))
    return v, f


def oriented(vf, at, x, y, z):
    """Place a (verts, faces) piece made around the origin at `at` with axes x, y, z."""
    v, f = vf
    m = [V(x).normalized(), V(y).normalized(), V(z).normalized()]
    return [V(at) + m[0] * q.x + m[1] * q.y + m[2] * q.z for q in v], f


_PIEL = {}


def piel(obj, body, n=8, arms=None):
    """Each vertex takes the weights of the skin (or cloth) under it, like pr.with_skin, but island by island. What hangs
    at the hip or lies on the thigh is next to the hand and the forearm at rest (they even overlap the side pouches), and
    the nearest skin would give it the arm's weights: raising the arm would stretch it up to the hand. So an island takes
    its weights from the arms only when it sits on one (most of it nearer to an arm than to the rest of the body, and
    touching it within 8 mm); any other island takes them from the body without its arms. A piece says where it goes
    when it knows: arms=False, never on an arm (the belt and what hangs from it, what is on the legs or the chest);
    arms=True, on an arm (a bracelet, a sleeve pocket, a glove's light), so it keeps the nearest skin whatever it is."""
    from mathutils.kdtree import KDTree
    key = (body.name, body.as_pointer(), len(body.data.vertices))
    if key not in _PIEL:
        W = pr.vgroup_weights(body)
        M = np.stack([W[j] for j in pr.JOINTS], 1)
        arm = pr.arm_weight(W)

        def tree(idx):
            kd = KDTree(len(idx))
            for i in idx:
                kd.insert(body.data.vertices[i].co, int(i))
            kd.balance()
            return kd

        on_arm = arm >= 0.5
        split = bool(on_arm.any()) and not bool(on_arm.all())
        # the weights come from the trunk with the blend round the shoulder joint (what the cloth under a strap has),
        # not from the arm proper, which hangs by the flank and the hip
        _PIEL[key] = (M, tree(range(len(arm))), tree(np.where(arm < 0.85)[0]) if split else None,
                      pr.body_bvh(body, list(on_arm)) if split else None, pr.body_bvh(body, list(~on_arm)) if split else None)
    M, full, trunk, bvh_arm, bvh_trunk = _PIEL[key]
    me = obj.data
    nv = len(me.vertices)
    root = list(range(nv))

    def find(a):
        while root[a] != a:
            root[a] = root[root[a]]
            a = root[a]
        return a

    for e in me.edges:
        a, b_ = find(e.vertices[0]), find(e.vertices[1])
        if a != b_:
            root[a] = b_
    islands = {}
    for i in range(nv):
        islands.setdefault(find(i), []).append(i)

    def dist(bvh, co):
        hit = bvh.find_nearest(co)
        return hit[3] if hit[0] is not None else 1e9

    gs = {j: obj.vertex_groups.get(j) or obj.vertex_groups.new(name=j) for j in pr.JOINTS}
    for g in gs.values():
        g.remove(list(range(nv)))
    for vs in islands.values():
        kd = full
        if trunk is not None and arms is not True:
            da = [dist(bvh_arm, me.vertices[i].co) for i in vs]
            near_arm = sum(1 for i, d in zip(vs, da) if d < dist(bvh_trunk, me.vertices[i].co))
            if arms is False or near_arm * 2 <= len(vs) or min(da) > 0.008:
                kd = trunk
        for i in vs:
            w = M[[k for _, k, _ in kd.find_n(me.vertices[i].co, n)]].sum(0)
            w = w / (float(w.sum()) or 1.0)
            for k, j in enumerate(pr.JOINTS):
                if w[k] > 0.01:
                    gs[j].add([i], float(w[k]), "REPLACE")


def piece_object(name, pieces, rough=0.6, metal=0.0, weights_from=None, joint=None, arms=None):
    o = pr.palette_mesh(name, pieces, rough, metal)
    if joint:
        pr.rigid(o, joint)
    elif weights_from is not None:
        piel(o, weights_from, 8, arms)
    return o


# ── The body that wears it ─────────────────────────────────────────────────────────────────────────────────────────
class Cuerpo:
    """A person without their clothes, and what the garments need from them."""

    def __init__(self, pid):
        _PIEL.clear()
        P = dict(pr.PERSONAS[pid])
        for k in ROPA:
            P.pop(k, None)
        self.P = P
        body, eyes, nmap = pr.body_mesh(P["base"])
        P["_nmap"] = nmap
        body, eyes = pr.fit_to_skeleton(body, eyes, P["base"], P)
        pr.sculpt(body, eyes, P)
        pr.face_to_head(body)
        for e in eyes:
            pr.rigid(e, "Head")
        pr.skin_material(body, P, pr.paint_skin(body, eyes, P))
        pr.eye_material(eyes, P)
        self.person = [body] + eyes
        if P.get("teeth"):
            self.person += pr.build_teeth(P)
        self.body = body
        self.W = pr.vgroup_weights(body)
        self.co = np.array([tuple(v.co) for v in body.data.vertices])
        self.bvh = pr.body_bvh(body)
        self.hidden = np.zeros(len(self.co), bool)
        self.hair = None
        self.hair_P = P

    def add_hair(self, cover=False):
        if self.P.get("hair") and not cover:
            hair = pr.build_hair(self.body, self.P)
            self.person.append(hair)
            band = pr.build_headband(hair, self.P)
            if band:
                pr.rigid(band, "Head")
                self.person.append(band)

    def strip(self):
        """Remove the skin the uniform hides."""
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(self.body.data)
        bm.verts.ensure_lookup_table()
        gone = [f for f in bm.faces if all(self.hidden[v.index] for v in f.verts)]
        bmesh.ops.delete(bm, geom=gone, context="FACES")
        bm.to_mesh(self.body.data)
        bm.free()
        self.body.data.update()

    def ring_at(self, z, sel=None, dz=0.012):
        """The body's points in a slice at height z (optionally only some)."""
        m = np.abs(self.co[:, 2] - z) < dz
        if sel is not None:
            m &= sel
        return self.co[m]


# ── Garments (each a function of the body and its options) ─────────────────────────────────────────────────────────
def camisa(c, o):
    """Upper garment from the neck: short or long sleeves (sleeve = height of the cuff on the arm; 1.29 short,
    0.92 long), hem height; tight (ease 0) or loose."""
    t = dict(color=o["color"], hem=o.get("hem", 0.93), sleeve=o.get("sleeve", 1.20), ease=o.get("ease", 0.006),
             neckFront=o.get("neckFront", 1.47), neckBack=o.get("neckBack", 1.52), slope=o.get("slope", 0.10),
             crease=o.get("crease", 0.4), rough=o.get("rough", 0.8))
    if not o.get("loose"):
        # work clothes are fitted (the sheets): little ease, sleeves that follow the arm
        t["ease"] = min(t["ease"], 0.007)
        t["sleeveEase"] = 0.45
    for k in ("vneck", "vslope", "armhole", "straightSleeve", "sleeveEase", "wrist"):
        if k in o:
            t[k] = o[k]
    obj, hid = pr.build_tee(c.body, c.W, c.co, c.bvh, dict(c.P, tee=t))
    obj.name = o.get("name", "superior")
    c.hidden |= hid
    return obj


def cuello(c, color, h=0.030, z=1.495, off=0.008, name="cuello", trim=None, garment=None, abierto=0.0, forro=None, trimR=0.0022, base=None):
    """A stand collar (mandarin, chef's, coverall): a band `h` high standing on the garment's neckline (or round the
    neck from z - h/2) and closing in on the neck as it rises, never further from it than `off`; a piped top edge.
    (It used to hug every point at the neckline's height, the slope of the shoulders too, and stood out like a ruff.)"""
    import bmesh
    neck = c.co[(np.abs(c.co[:, 2] - 1.53) < 0.006) & (c.W["Head"] < 0.6)]
    cy = float(neck[:, 1].mean()) if len(neck) else -0.02
    bp = np.zeros((0, 3))
    if garment is not None:
        bm = bmesh.new()
        bm.from_mesh(garment.data)
        bp = np.array([tuple(v.co) for v in bm.verts if v.is_boundary and v.co.z > 1.40 and abs(v.co.x) < 0.14
                       and math.hypot(v.co.x, v.co.y - cy) < 0.13] or np.zeros((0, 3)))
        bm.free()
    ba = np.arctan2(bp[:, 0], -(bp[:, 1] - cy)) if len(bp) else None

    def body_r(th, zz):
        d = V((math.sin(th), -math.cos(th), 0))
        hit = c.bvh.ray_cast(V((0, cy, zz)), d, 0.3)
        return (hit[3] if hit[0] is not None else 0.06)
    N, M, t_ = 64, 6, 0.0035
    rows_in, rows_out, top = [], [], []
    for th in np.linspace(-math.pi, math.pi, N, endpoint=False):
        if ba is not None and len(bp):
            k = int(np.argmin(np.abs((ba - th + math.pi) % (2 * math.pi) - math.pi)))
            zb, rb = float(bp[k, 2]), math.hypot(bp[k, 0], bp[k, 1] - cy)
        else:
            zb, rb = z - h / 2, 0.0
        r0 = max(rb + 0.002, body_r(th, zb) + off * 0.6)
        r1 = body_r(th, zb + h) + off
        ri, ro = [], []
        for j in range(M):
            u = j / (M - 1)
            zz = zb + h * u
            r = max(body_r(th, zz) + off * (0.6 + 0.4 * u), r0 + (r1 - r0) * u)
            d = V((math.sin(th), -math.cos(th), 0))
            ri.append(V((0, cy, zz)) + d * r)
            ro.append(V((0, cy, zz)) + d * (r + t_))
        rows_in.append(ri)
        rows_out.append(ro)
        top.append(ro[-1] + V((0, 0, -0.0015)))
    v, f = [], []
    for i in range(N):
        v += rows_in[i] + rows_out[i]
    S = 2 * M
    ths_ = np.linspace(-math.pi, math.pi, N, endpoint=False)
    gap = lambda i: abs(math.degrees(ths_[i % N])) < abierto          # (open in front: a V where the zip is)
    for i in range(N):
        if gap(i) or gap(i + 1):
            continue
        a_, b_ = i * S, ((i + 1) % N) * S
        for j in range(M - 1):
            f.append((a_ + j, a_ + j + 1, b_ + j + 1, b_ + j))                       # inside
            f.append((a_ + M + j, b_ + M + j, b_ + M + j + 1, a_ + M + j + 1))       # outside
        f.append((a_ + M - 1, a_ + 2 * M - 1, b_ + 2 * M - 1, b_ + M - 1))           # the top edge
        f.append((a_, b_, b_ + M, a_ + M))                                           # the bottom edge
    if forro is None:
        pcs = [((v, f), color)]
    else:
        # (the lining: the inside wall in its own colour, seen where the collar opens in front)
        fin = [q for k_, q in enumerate(f) if k_ % (2 * (M - 1) + 2) < 2 * (M - 1) and k_ % (2 * (M - 1) + 2) % 2 == 0]
        pcs = [((v, [q for q in f if q not in fin]), color), ((v, fin), forro)]
    if trim is not None:
        if abierto > 0:
            k0 = next(i for i in range(N) if not gap(i) and gap(i - 1))           # (the edge after the gap, round the back)
            run = [top[(k0 + i) % N] for i in range(N) if not gap(k0 + i)]
            pcs.append((pr.tube(run, trimR, 6), trim))
        else:
            pcs.append((pr.tube(top + top[:1], trimR, 6), trim))
    if base is not None:
        # (a second piping where the collar stands on the garment)
        low = [rows_out[i][1] for i in range(N)]
        if abierto > 0:
            k0 = next(i for i in range(N) if not gap(i) and gap(i - 1))
            pcs.append((pr.tube([low[(k0 + i) % N] for i in range(N) if not gap(k0 + i)], trimR * 0.8, 6), base))
        else:
            pcs.append((pr.tube(low + low[:1], trimR * 0.8, 6), base))
    return piece_object(name, pcs, 0.8, 0.0, weights_from=c.body)


def picos_cuello(c, top, color, z0=1.492, z1=1.432):
    """The pointed tips of a shirt collar folded down over the chest, each side of an open neck: a thin flat point
    lying on the shirt from the side of the neck (z0) down to its tip (z1), spreading outward. (They were rounded
    boxes and read as a frill round the neck.)"""
    bt, pcs = surface(top), []
    for sx in (1, -1):
        # the corners, seen from the front: at the neck (inner, outer), the tip, back up the opening
        quad = [(sx * 0.016, z0 - 0.020), (sx * 0.034, z0 + 0.004), (sx * 0.068, z0 - 0.008), (sx * 0.046, z1)]
        nu, nv = 6, 6
        G = []
        for i in range(nu + 1):
            u = i / nu
            row = []
            for j in range(nv + 1):
                w = j / nv
                a = [quad[0][k] + (quad[1][k] - quad[0][k]) * u for k in (0, 1)]
                b = [quad[3][k] + (quad[2][k] - quad[3][k]) * u for k in (0, 1)]
                x, z = a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w
                hit, nr = sobre(bt, V((x, -0.6, z)), V((0, 1, 0)))
                if hit is None or hit.y > 0.0:
                    # (over the shirt's neckline the ray went through the neck's opening and met the shirt's back:
                    # the points' top corners ended up behind the neck. There the point lies on the neck itself)
                    hb = c.bvh.ray_cast(V((x, -0.6, z)), V((0, 1, 0)), 1.0)
                    hit, nr = (hb[0] + hb[1] * 0.006, hb[1]) if hb[0] is not None and hb[0].y < 0.02 else (V((x, -0.10, z)), V((0, -1, 0)))
                row.append((V(hit), V(nr).normalized()))
            G.append(row)
        v, f = [], []
        idx = lambda i, j, k: (i * (nv + 1) + j) * 2 + k
        for i in range(nu + 1):
            for j in range(nv + 1):
                q, n = G[i][j]
                v += [q + n * 0.0030, q + n * 0.0055]
        for i in range(nu):
            for j in range(nv):
                f.append((idx(i, j, 1), idx(i + 1, j, 1), idx(i + 1, j + 1, 1), idx(i, j + 1, 1)))
                f.append((idx(i, j, 0), idx(i, j + 1, 0), idx(i + 1, j + 1, 0), idx(i + 1, j, 0)))
        ring = [(i, 0) for i in range(nu)] + [(nu, j) for j in range(nv)] + [(i, nv) for i in range(nu, 0, -1)] + [(0, j) for j in range(nv, 0, -1)]
        for (i, j), (k, l) in zip(ring, ring[1:] + ring[:1]):
            f.append((idx(i, j, 0), idx(k, l, 0), idx(k, l, 1), idx(i, j, 1)))
        pcs.append(((v, f), color))
    return piece_object("picos-cuello", pcs, 0.8, 0.0, weights_from=c.body, arms=False)


def pantalon(c, o):
    """Trousers: waist, hem (0.06 at the ankle), flare (how loose the leg hangs)."""
    t = dict(color=o["color"], waist=o.get("waist", 1.03), hem=o.get("hem", 0.07), flare=o.get("flare", 0.012),
             notch=0.0)
    obj, hid = pr.build_shorts(c.body, c.W, c.co, c.bvh, dict(c.P, shorts=t))
    obj.name = o.get("name", "pantalon")
    if "jogger" in o:
        # gathered at the ankle (joggers, or tucked into a boot): below the knee the leg narrows onto the skin, a little
        # puffed over a tight cuff `cuff` high
        j = o["jogger"]
        top, ease, cuff = j.get("from", 0.36), j.get("ease", 0.006), j.get("cuff", 0.055)
        low = min(v.co.z for v in obj.data.vertices)
        for v in obj.data.vertices:
            z = v.co.z
            if z > top:
                continue
            loc, nrm, _, d = c.bvh.find_nearest(v.co, 0.3)
            if loc is None:
                continue
            w = pr.smoothstep(top, top - 0.10, z)
            zc = low + cuff
            puff = 0.010 * max(0.0, 1 - abs(z - zc - 0.04) / 0.04)
            want = ease if z < zc else min(d, ease + 0.004 + puff + 0.05 * pr.smoothstep(zc + 0.02, top, z))
            v.co = v.co.lerp(loc + nrm * want, w)
            if j.get("bag") and z > zc:
                # (balloon legs: the cloth bags out over the cuff)
                hz = V((nrm.x, nrm.y, 0))
                if hz.length > 1e-4:
                    v.co += hz.normalized() * (j["bag"] * math.sin(math.pi * min(1.0, (z - zc) / max(0.05, top - zc))) ** 1.5)
        obj.data.update()
    if o.get("cut"):
        # (a hem above the ankle: hang the leg to the ankle, then cut it)
        pr.cut_below(obj, o["cut"])
        pr.hem_band(obj)
    c.hidden |= hid
    return obj


def ajustado(c, o):
    """A second-skin suit (sports): cut from the body, barely off it. Pieces: torso (sleeveless), legs to `legHem`."""
    x, y, z = c.co[:, 0], c.co[:, 1], c.co[:, 2]
    arm = pr.arm_weight(c.W)
    nx = np.array([v.normal.x for v in c.body.data.vertices]) * np.sign(x)
    is_arm = (arm > 0.5) & ~((np.abs(x) < 0.197) & (nx > 0.02) & (z < 1.36))
    neck = o.get("neck", 1.47)
    if o.get("neckBack"):
        # a round neck, lower in front
        neck = o["neck"] + (o["neckBack"] - o["neck"]) * pr.smoothstep_np(-0.06, 0.05, y)
    if o.get("sleeves"):
        # long sleeves to the wrist (a wetsuit)
        is_arm &= z < c.wrist_z + 0.012
    inc = (z < neck) & (z > o.get("legHem", 0.30)) & ~is_arm
    if o.get("strap"):
        # sleeveless: over the shoulder only a strap; the armhole opens below it
        lim = o["strap"] + (0.20 - o["strap"]) * pr.smoothstep_np(1.43, 1.28, z)
        inc &= np.abs(x) < lim
    if o.get("racer"):
        # a racer back: at the back the straps run in towards the spine and leave the shoulder blades bare
        rb = o["racer"] + (0.20 - o["racer"]) * pr.smoothstep_np(1.34, 1.17, z)
        wb = pr.smoothstep_np(-0.02, 0.06, y)
        inc &= (np.abs(x) < rb) | (wb < 0.5)
    if o.get("armhole"):
        inc &= (np.abs(x) < o["armhole"]) | (z < 1.30)
    obj, used = pr.shell(c.body, inc, o.get("off", 0.0025), o.get("name", "malla"), smooth=4, bvh=c.bvh, edge_smooth=20)
    pr.cut_below(obj, o.get("legHem", 0.30))
    pr.hem_band(obj, 0.0015)
    covered = inc & (z < neck - 0.02) & (z > o.get("legHem", 0.30) + 0.02) & ((np.abs(x) < (o.get("strap", 1) - 0.015)) | (z < 1.27))
    if o.get("racer"):
        covered &= ~((y > -0.01) & (z > 1.17) & (np.abs(x) > rb - 0.015))
    c.hidden |= covered
    obj.data.materials.append(material(obj.name, o["color"], o.get("rough", 0.55)))
    return obj


def guantes(c, o):
    """Gloves: the hand's envelope a little off the skin, up to a cuff over the wrist."""
    z = c.co[:, 2]
    hand = c.W["HandLeft"] + c.W["HandRight"]
    fore = c.W["ForearmLeft"] + c.W["ForearmRight"]
    cuff = o.get("cuff", 0.05)
    # the wrist: where the hand weight takes over; the cuff goes `cuff` up the forearm
    inc = (hand > 0.35) | ((fore > 0.2) & (z < c.wrist_z + cuff))
    if o.get("side"):
        # one hand only
        inc &= (c.co[:, 0] < 0) if o["side"] == "Right" else (c.co[:, 0] > 0)
    if o.get("fingerless"):
        inc &= z > c.wrist_z - o["fingerless"]
    obj, used = pr.shell(c.body, inc, o.get("off", 0.0022), "guantes", smooth=2, bvh=None, edge_smooth=10)
    pr.hem_band(obj, 0.002)
    c.hidden |= (hand > 0.6) & inc
    rules = []
    if o.get("back"):
        # the back of the hand (outwards, away from the palm: the palms face the thighs)
        rules.append((o["back"], lambda p, n: (n[:, 0] * np.sign(p[:, 0]) > o.get("backN", 0.35)) & (p[:, 2] > c.wrist_z - o.get("backTo", 0.11))))
    if o.get("cuffColor"):
        rules.append((o["cuffColor"], lambda p, n: p[:, 2] > c.wrist_z + 0.012))
    if o.get("knuckles"):
        # pads over the knuckles only
        rules.append((o["knuckles"], lambda p, n: (n[:, 0] * np.sign(p[:, 0]) > 0.35) & (p[:, 2] < c.wrist_z - 0.072) & (p[:, 2] > c.wrist_z - 0.100)))
    if o.get("leaf"):
        # the leaf on the back of the hand
        yc = float(np.mean(c.co[hand > 0.6][:, 1]))
        rules.append((o["leaf"], lambda p, n: (n[:, 0] * np.sign(p[:, 0]) > 0.35) & hoja_lado(p, yc, c.wrist_z - 0.050, 0.020)))
    paint(obj, rules + o.get("rules", []), o["color"], o.get("rough", 0.6), lines=o.get("lines", ()))
    if not o.get("glow"):
        return obj
    # a light on the back of each cuff
    bg, lit = surface(obj), []
    for sx in (1, -1):
        sel = (c.co[:, 0] * sx > 0) & ((c.W["HandLeft"] if sx > 0 else c.W["HandRight"]) > 0.6)
        y0 = float(c.co[sel][:, 1].mean())
        x0 = float(c.co[sel][:, 0].mean())
        z0 = c.wrist_z + cuff * 0.45
        hit = sobre(bg, (x0 + sx * 0.5, y0, z0), (-sx, 0, 0))[0]
        if hit is not None:
            fw, up = V((sx, 0, 0)), V((0, 0, 1))
            lit.append((caja(hit + fw * 0.002, up.cross(fw), fw, up, 0.004, 0.002, 0.010, 0.8), o["glow"]))
    return [obj, glow_object("luces-guantes", lit, 2.0, weights_from=c.body, arms=True)] if lit else obj


def botas(c, o):
    b = dict(color=o["color"], sole=o.get("sole", 0x1a1a1c), laces=o.get("laces", 0x3a3a3e), top=o.get("top", 0.16),
             soleH=o.get("soleH", 0.032), bulk=o.get("bulk", 0.007))
    parts, hid = pr.build_boots(c.body, c.W, c.co, c.bvh, dict(c.P, boots=b))
    c.hidden |= hid
    up = parts[0]
    recortar_arriba(up, b["top"] - 0.004)
    rules = []
    if o.get("shaft"):
        # the boot's shaft above the shoe in its own colour
        rules.append((o["shaft"], lambda p, n: p[:, 2] > o.get("shaftZ", 0.095)))
    if o.get("trim"):
        # a coloured band round the ankle and the toe cap
        rules.append((o["trim"], lambda p, n: p[:, 2] > b["top"] - 0.03))
        rules.append((o["trim"], lambda p, n: (p[:, 1] < -0.10) & (p[:, 2] < 0.06)))
    if o.get("side"):
        rules.append((o["side"], lambda p, n: (np.abs(n[:, 0]) > 0.6) & (p[:, 2] > 0.04) & (p[:, 2] < b["top"] - 0.03) & (np.abs(p[:, 1] + 0.02) < 0.05)))
    rules += calzado_reglas(o, b["top"]) + o.get("extraRules", [])
    if o.get("strap"):
        # a strap round the ankle, over the laces
        rules.append((o["strap"], lambda p, n: np.abs(p[:, 2] - (b["top"] - 0.045)) < 0.009))
    paint(up, rules, b["color"], 0.6, size=1024, lines=calzado_lineas(o, b["top"]) + o.get("extraLines", []))
    suela(parts, dict(o, laces=b["laces"], sole=b["sole"]), b["soleH"])
    if "collar" in o and o["collar"] is None:
        return parts
    return parts + [cuello_zapato(c, up, o.get("collar", o.get("trim", b["color"])), 0.008)]


def recortar_arriba(obj, z):
    """Cut a shoe's upper straight across at z (the shell's own edge is ragged)."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1), clear_outer=True)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def ocultar_bajo(inner, outer, reach=0.03):
    """Tuck an inner garment under an outer one: where the outer one lies over it (its nearest point is straight
    above or below, within `reach`), the inner cloth is pulled a few mm under it, and the faces it covers entirely
    go. A fitted shirt under a waistcoat otherwise pokes through where the two shells nearly touch, mostly by the
    waistcoat's edges."""
    import bmesh
    bvh = surface(outer)
    bm = bmesh.new()
    bm.from_mesh(inner.data)
    hid = set()
    for v in bm.verts:
        loc, nrm, _, d = bvh.find_nearest(v.co, reach)
        if loc is None:
            continue
        if nrm.dot(v.co - V((0, 0, 1.2))) < 0:
            nrm = -nrm
        dv = v.co - loc
        if (dv - nrm * dv.dot(nrm)).length > 0.003:
            continue                                    # (beside the outer garment's edge: in the open, keep it)
        hid.add(v.index)
        if dv.dot(nrm) > -0.005:
            v.co = loc - nrm * 0.005
    gone = [f for f in bm.faces if all(v.index in hid for v in f.verts)]
    bmesh.ops.delete(bm, geom=gone, context="FACES")
    bm.to_mesh(inner.data)
    bm.free()
    inner.data.update()


def cuello_zapato(c, upper, color, r=0.0075):
    """The padded collar: a soft roll round the upper's cut top edge (it also hides where the sock meets the upper)."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(upper.data)
    edge = [v.co.copy() for v in bm.verts if v.is_boundary]
    bm.free()
    pcs = []
    for sx in (1, -1):
        ring = [q for q in edge if q.x * sx > 0]
        if len(ring) < 8:
            continue
        cx = sum(q.x for q in ring) / len(ring)
        cy = sum(q.y for q in ring) / len(ring)
        zc = sum(q.z for q in ring) / len(ring)
        # (the cut crosses the shell's outer and inner faces: keep the outermost point in each of 36 directions)
        nb = 36
        best = [None] * nb
        for q in ring:
            k = int((math.atan2(q.y - cy, q.x - cx) + math.pi) / (2 * math.pi) * nb) % nb
            d = math.hypot(q.x - cx, q.y - cy)
            if best[k] is None or d > best[k][0]:
                best[k] = (d, q)
        pts = [V((cx + (q.x - cx) * (1 + r / max(d, 1e-3)), cy + (q.y - cy) * (1 + r / max(d, 1e-3)), zc - r * 0.8)) for d, q in (b_ for b_ in best if b_)]
        if len(pts) < 8:
            continue
        v_, f_ = pr.tube(pts + pts[:2], r, 8)
        pcs.append(((v_, f_), color))
    return piece_object("cuello-zapato", pcs, 0.6, 0.0, weights_from=c.body, arms=False)


def calzado_reglas(o, top):
    """The panels of a trainer or boot upper: a stripe sweeping up the side towards the heel (panel, a thinner one
    under it: panel2), the toe bumper, the heel counter and the padded collar."""
    zl = lambda p: 0.030 + 0.30 * (Y(p) + 0.12)
    sides = lambda p, n: (n[:, 2] < 0.55) & (np.abs(n[:, 1]) < 0.85) & (Y(p) > -0.13) & (Y(p) < 0.07)
    r = []
    if o.get("panel"):
        r.append((o["panel"], lambda p, n: sides(p, n) & (np.abs(Z(p) - zl(p)) < o.get("panelW", 0.012))))
    if o.get("panel2"):
        r.append((o["panel2"], lambda p, n: sides(p, n) & (np.abs(Z(p) - zl(p) + 0.024) < 0.006) & (Y(p) > -0.11)))
    if o.get("toe"):
        r.append((o["toe"], lambda p, n: (Y(p) < -0.140) & (Z(p) < 0.048)))
    if o.get("heel"):
        r.append((o["heel"], lambda p, n: (Y(p) > 0.035) & (Z(p) < 0.085)))
    if o.get("collar"):
        r.append((o["collar"], lambda p, n: (Z(p) > top - 0.016) & (Y(p) > -0.07)))
    return r


def calzado_lineas(o, top):
    """Stitched seams: round the collar and along the side stripe's edges."""
    seam = o.get("seam", 0x8a8a86)
    zl = lambda p: 0.030 + 0.30 * (Y(p) + 0.12)
    return [(seam, lambda p, n: np.where(Y(p) > -0.07, np.abs(Z(p) - (top - 0.017)), 1), 0.0012),
            (seam, lambda p, n: np.where((n[:, 2] < 0.55) & (np.abs(n[:, 1]) < 0.85) & (Y(p) > -0.13) & (Y(p) < 0.07),
                                         np.abs(np.abs(Z(p) - zl(p)) - o.get("panelW", 0.012) - 0.003), 1), 0.0010)]


def suela(parts, o, soleH):
    """The sole in two tones: the midsole over a darker outsole (outsole), a coloured line along it (midLine); the
    laces, which share its mesh, keep their colour."""
    if not (o.get("outsole") or o.get("midLine")):
        return
    rules = [(o["outsole"], lambda p, n: Z(p) < soleH * o.get("outsoleK", 0.45))] if o.get("outsole") else []
    rules.append((o["laces"], lambda p, n: (Z(p) > soleH + 0.012) & (n[:, 2] > 0.30) & (Y(p) < -0.02)))
    lines = ([(o["midLine"], lambda p, n: np.where(Z(p) < soleH + 0.006, np.abs(Z(p) - soleH * 0.62), 1), 0.0018)] if o.get("midLine") else [])
    paint(parts[1], rules, o["sole"], 0.8, size=256, lines=lines, seams=False)


PRENDAS = ("chaqueta", "camisa", "chaleco", "pantalon", "traje", "faldon", "delantal", "bolsa-cadera")   # (what a belt's pouches hang over)


def tono(col, k):
    """A colour towards white (k > 0) or towards black (k < 0)."""
    f = (lambda v: v + (255 - v) * k) if k > 0 else (lambda v: v * (1 + k))
    return (int(f((col >> 16) & 255)) << 16) | (int(f((col >> 8) & 255)) << 8) | int(f(col & 255))


def cinturon(c, o, garment):
    """A utility belt round the garment at z, as wide as the sheets' (Berón 2026-12-22: «veo cinturones muy delgados»):
    a band some 6.5 cm tall that follows the body's taper (so it neither sinks in nor stands off), with raised rims,
    studs, a big square buckle with its keepers, and pouches: [(angle°, width, height, depth, colour)] (0° front, 90°
    left) that hang from the band's top edge, each with its flap, a trim along the flap's edge and a clasp;
    o['over']: the parts made so far; the pouches hang over the garments among them (a jacket's hem, the trousers, an
    apron, a coat's skirt) where they stand out under the belt;
    band=False: only the pouches (for a belt made before the apron it hangs over); plain=True: a dress belt (no rims,
    studs or keepers)."""
    z = o.get("z", 1.0)
    h, t = o.get("h", 0.066), o.get("t", 0.007)
    plain = o.get("plain", False)
    co = np.array([tuple(v.co) for v in garment.data.vertices])
    co = co[np.abs(co[:, 0]) < o.get("maxX", 0.185)]

    def nivel(zz, least=24):
        q_ = co[np.abs(co[:, 2] - zz) < 0.012]
        return pr.hug(q_, (0, 0, 1), 0.0015, 64) if len(q_) >= least else None

    line = nivel(z, 3)
    if line is None:
        raise ValueError(f"cinturon: {garment.name} has no cloth at z = {z}")
    n = len(line)
    # the body's taper: how far in or out the cloth is at the band's lower and upper thirds, from the middle's line
    lo, hi = nivel(z - h * 0.36) or line, nivel(z + h * 0.36) or line
    taper = []
    for other in (lo, hi):
        dl = np.array([max(-0.010, min(0.016, (a[0] - q).dot(d))) for a, (q, d) in zip(other, line)])
        taper.append((np.roll(dl, 1) + 2 * dl + np.roll(dl, -1)) / 4)

    def fuera(i, z_):
        k = z_ / (h * 0.36)
        return float(taper[1 if k > 0 else 0][i]) * min(1.3, abs(k))

    def cinta(sec):
        m = len(sec)
        return ([V((q.x, q.y, z + z_)) + d * (o_ + fuera(i, z_)) for i, (q, d) in enumerate(line) for o_, z_ in sec],
                [(i * m + j, (i + 1) % n * m + j, (i + 1) % n * m + (j + 1) % m, i * m + (j + 1) % m) for i in range(n) for j in range(m)])

    def junto(q0, side, lat):
        """The belt's line a little to one side of a point of it."""
        k = min(range(n), key=lambda i: (line[i][0] - (q0 + side * lat)).length)
        return k, line[k][0], line[k][1]

    band = o.get("band", True)
    pieces = []
    taken = []          # (where studs do not go: under the buckle and the pouches) (point, half-width)
    if band:
        pieces.append((cinta([(0, -h / 2), (t * 0.55, -h / 2), (t, -h / 2 + 0.004), (t, h / 2 - 0.004), (t * 0.55, h / 2), (0, h / 2)]), o["color"]))
        if not plain:
            edge = o.get("edge", tono(o["color"], 0.16))
            for sg in (1, -1):
                pieces.append((cinta([(t - 0.001, sg * (h / 2 - 0.0115)), (t + 0.0022, sg * (h / 2 - 0.0100)), (t + 0.0022, sg * (h / 2 - 0.0035)), (t - 0.001, sg * (h / 2 - 0.0020))][::sg]), edge))
    if o.get("buckle") and band:
        # the buckle in front (and at the back too with back=True): a frame, its plate and the glow colour on it (an X
        # with cross=True, a square gem without); the sheets' buckles stand a little taller than the band
        ends = [min(line, key=lambda qd: qd[0].y)] + ([max(line, key=lambda qd: qd[0].y)] if o.get("back") else [])
        bk = o.get("buckleK", 1.0)
        bw, bh = (h * 0.60 * bk, h * 0.58 * bk) if not plain else (h * 0.62, h * 0.56)
        for k_, (q, d) in enumerate(ends):
            side = V((0, 0, 1)).cross(d).normalized()
            taken.append((q, bw + 0.012))
            if k_ == 1 and o.get("backPlate"):
                # (a plain plate at the back with a small leaf instead of the front's buckle)
                col, leaf = o["backPlate"]
                pieces.append((oriented(rounded_box((0, 0, 0), bw * 0.8, 0.005, bh * 0.8, 0.5), q + d * (t + 0.003), side, d, (0, 0, 1)), col))
                pieces.append((oriented(rounded_box((0, 0, 0), 0.006, 0.002, bh * 0.5, 0.9), q + d * (t + 0.008), side, d, (0, 0, 1)), leaf))
                continue
            pieces.append((oriented(rounded_box((0, 0, 0), bw, 0.0050, bh, 0.38), q + d * (t + 0.0035), side, d, (0, 0, 1)), o["buckle"]))
            if plain:
                pieces.append((oriented(rounded_box((0, 0, 0), bw * 0.62, 0.0056, bh * 0.56, 0.4), q + d * (t + 0.0035), side, d, (0, 0, 1)), o["color"]))
                continue
            pieces.append((oriented(rounded_box((0, 0, 0), bw * 0.74, 0.0058, bh * 0.72, 0.3), q + d * (t + 0.0035), side, d, (0, 0, 1)), o.get("buckleIn", tono(o["color"], -0.25))))
            if o.get("glow") and o.get("cross"):
                for sg in (1, -1):
                    ax = (side * bw + V((0, 0, sg * bh))).normalized()
                    pieces.append((oriented(rounded_box((0, 0, 0), 0.0042, 0.0020, math.hypot(bw, bh) * 0.66, 0.6), q + d * (t + 0.0085), d.cross(ax).normalized(), d, ax), o["glow"]))
            elif o.get("glow"):
                pieces.append((oriented(rounded_box((0, 0, 0), bw * 0.40, 0.0022, bh * 0.40, 0.55), q + d * (t + 0.0085), side, d, (0, 0, 1)), o["glow"]))
            # the keepers by the buckle
            for sg in (1, -1):
                _, q2, d2 = junto(q, side, sg * (bw + 0.013))
                pieces.append((oriented(rounded_box((0, 0, 0), 0.0050, 0.0030, h / 2 + 0.0025, 0.6), q2 + d2 * (t + 0.0020), V((0, 0, 1)).cross(d2).normalized(), d2, (0, 0, 1)), tono(o["color"], 0.10)))
    gs = [surface(g_) for g_ in [garment] + [g_ for g_ in o.get("over", []) if g_ is not garment and g_.name.split(".")[0].startswith(PRENDAS)]]
    trim = o.get("flap")
    for ang, w, hh, dd, col in o.get("pouches", []):
        w, hh = w * o.get("pouchScale", 1.0), hh * o.get("pouchScale", 1.0)     # (the sheets' pouches: a hand wide)
        dd = min(dd, o.get("pouchD", 0.018)) * 0.5 + 0.004      # (pouches close to the belt: some 2.5 cm deep)
        a = math.radians(ang)
        want = V((math.sin(a), -math.cos(a), 0))
        q, d = max(line, key=lambda qd: qd[1].dot(want))
        side = V((0, 0, 1)).cross(d).normalized()
        taken.append((q, w / 2 + 0.006))
        # (it hangs from the band's top edge; a pouch no taller than the band sits on it)
        dz = h / 2 + 0.005 - hh / 2 if hh > h + 0.010 else 0.0
        at = V((q.x, q.y, z + dz)) + d * (t + dd)
        # (out over the garment's hem where it flares below the belt: the pouch hung inside it and only its top showed)
        out = 0.0
        reach = 0.06 if abs(math.sin(a)) < 0.85 else 0.03         # (by the hips only a few cm: the sleeves hang there)
        for zz in np.linspace(at.z - hh / 2, at.z + hh / 2, 5):
            for lat in (-w / 2, 0.0, w / 2):
                pz = V((q.x, q.y, zz)) + side * lat
                for g_ in gs:
                    hit = g_.ray_cast(pz + d * reach, -d, 2 * reach)[0]
                    if hit is not None:
                        out = max(out, (hit - pz).dot(d) + 0.0015)
        at += d * max(0.0, out - t)
        pieces.append((oriented(rounded_box((0, 0, 0), w / 2, dd, hh / 2, 0.25), at, side, d, (0, 0, 1)), col))
        # the piping round its edge (the sheets' pouches are outlined in the trim colour)
        pe = o.get("pouchEdge", trim)
        if pe is not None and pe != col:
            ew = o.get("pouchEdgeW", 0.0032)
            pieces.append((oriented(rounded_box((0, 0, 0), w / 2 + ew, dd * 0.55, hh / 2 + ew, 0.25), at - d * (dd * 0.42), side, d, (0, 0, 1)), pe))
        # the flap over its top, the trim along the flap's edge and the clasp
        fc = o.get("flapColor", col)
        pieces.append((oriented(rounded_box((0, 0, 0), w / 2 + 0.0018, dd + 0.0018, hh * 0.20, 0.45), at + V((0, 0, hh * 0.31)), side, d, (0, 0, 1)), fc))
        if trim is not None and trim != fc:
            pieces.append((oriented(rounded_box((0, 0, 0), w / 2 + 0.0024, dd + 0.0024, 0.0032, 0.5), at + V((0, 0, hh * 0.115)), side, d, (0, 0, 1)), trim))
        clasp = o.get("clasp", o.get("glow") if o.get("glowClasp") else (trim if trim is not None and trim != fc else o.get("buckle")))
        if clasp is not None:
            pieces.append((oriented(rounded_box((0, 0, 0), min(0.0075, w * 0.13), 0.0030, 0.0085, 0.6), at + d * (dd + 0.0022) + V((0, 0, hh * 0.105)), side, d, (0, 0, 1)), clasp))
    studs = o.get("studs", o.get("buckle")) if band and not plain else None
    if studs is not None:
        for i in range(1, n, 4):
            q, d = line[i]
            if any((V((q.x - p.x, q.y - p.y, 0))).length < r + 0.006 for p, r in taken):
                continue
            pieces.append((oriented(rounded_box((0, 0, 0), 0.0036, 0.0022, 0.0036, 0.9, 2), V((q.x, q.y, z)) + d * (t + 0.0012), V((0, 0, 1)).cross(d).normalized(), d, (0, 0, 1)), studs))
    return piece_object(o.get("name", "cinturon"), pieces, 0.6, 0.0, weights_from=c.body, arms=False)


def casco(c, o):
    """A light work helmet: a dome off the skull to a rim over the brows and ears, a short brim, ear cups, a visor."""
    head = c.co[(c.W["Head"] > 0.9)]
    top = float(head[:, 2].max())
    cen = V((0, float((head[:, 1].min() + head[:, 1].max()) / 2) + 0.005, top - 0.105))
    hb = BVHTree.FromObject(c.body, bpy.context.evaluated_depsgraph_get())
    off = o.get("off", 0.022)
    n, m = 40, 12
    rim = lambda th: o.get("rimFront", 1.700) + (o.get("rimBack", 1.640) - o.get("rimFront", 1.700)) * (1 - math.cos(th)) / 2

    def dirn(th, el):
        return V((math.sin(th) * math.cos(el), -math.cos(th) * math.cos(el), math.sin(el)))

    def r_at(th, el):
        hit = hb.ray_cast(cen, dirn(th, el), 0.3)[0]
        return (hit - cen).length if hit is not None else 0.10
    grid = []
    for i in range(n):
        th = 2 * math.pi * i / n - math.pi
        el0 = math.asin(max(-0.9, min(0.9, (rim(abs(th)) - cen.z) / 0.115)))
        col = []
        for j in range(m):
            t = j / (m - 1)
            el = el0 + (math.radians(88) - el0) * t
            col.append(cen + dirn(th, el) * (r_at(th, el) + off + 0.006 * math.sin(math.pi * t)))
        grid.append(col)
    v = [q for col in grid for q in col]
    f = [(i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + j + 1, i * m + j + 1) for i in range(n) for j in range(m - 1)]
    # the shell's colours: the main colour, a stripe over the crown in the second
    shell = pr.plain_mesh("casco", v, f, o["color"], 0.35)
    solid = shell.modifiers.new("grosor", "SOLIDIFY")
    solid.thickness = 0.006
    pr.select_only([shell], shell)
    bpy.ops.object.modifier_apply(modifier=solid.name)
    rimz = lambda p: o.get("rimFront", 1.700) + (o.get("rimBack", 1.640) - o.get("rimFront", 1.700)) * (1 - np.cos(np.arctan2(p[:, 0], -(p[:, 1] - cen.y)))) / 2
    if "rules" in o:
        paint(shell, o["rules"], o["color"], o.get("rough", 0.35), size=512, lines=o.get("lines", ()))
    else:
        paint(shell, [(o["color2"], lambda p, nn: (np.abs(p[:, 0]) < o.get("stripe", 0.028)) & (p[:, 2] > cen.z + 0.02)),
                      (o["color2"], lambda p, nn: p[:, 2] < rimz(p) + 0.014)], o["color"], 0.35, size=512)
    parts = [shell]
    pcs = []
    # the brim in front
    br = []
    for i in range(15):
        th = math.radians(-60 + 120 * i / 14)
        el0 = math.asin(max(-0.9, min(0.9, (rim(abs(th)) - cen.z) / 0.115)))
        root = cen + dirn(th, el0) * (r_at(th, el0) + off)
        out = V((math.sin(th), -math.cos(th), 0))
        L = o.get("brim", 0.045) * (1 - (th / math.radians(62)) ** 2) ** 0.5
        br.append([root, root + out * L + V((0, 0, -0.010 * L / 0.045))])
    bv, bf = [], []
    for row in br:
        for q in row:
            bv += [q, q + V((0, 0, -0.004))]
    for i in range(len(br) - 1):
        a, b = i * 4, (i + 1) * 4
        bf += [(a, a + 2, b + 2, b), (a + 1, b + 1, b + 3, a + 3), (a + 2, a + 3, b + 3, b + 2)]
    if o.get("brim", 0.045) > 0:
        pcs.append(((bv, bf), o["color2"]))
    if o.get("ala"):
        # a hat's brim all round: a ring out from the rim, drooping at its edge
        n_, W_ = 48, o["ala"]
        av, af = [], []
        for i in range(n_):
            th = 2 * math.pi * i / n_ - math.pi
            el0 = math.asin(max(-0.9, min(0.9, (rim(abs(th)) - cen.z) / 0.115)))
            root = cen + dirn(th, el0) * (r_at(th, el0) + off)
            out = V((math.sin(th), -math.cos(th), 0))
            for k, t in enumerate((0.0, 0.55, 1.0)):
                q = root + out * (W_ * t) + V((0, 0, -o.get("droop", 0.025) * t * t))
                av += [q, q + V((0, 0, -0.004))]
        m_ = 6
        for i in range(n_):
            a, b = i * m_, ((i + 1) % n_) * m_
            for k in range(2):
                af += [(a + 2 * k, b + 2 * k, b + 2 * k + 2, a + 2 * k + 2), (a + 2 * k + 1, a + 2 * k + 3, b + 2 * k + 3, b + 2 * k + 1)]
            af.append((a + 4, b + 4, b + 5, a + 5))
        pcs.append(((av, af), o.get("alaColor", o["color"])))
        if o.get("alaEdge"):
            # a coloured rim round the brim's edge
            ring = [av[i * m_ + 4] for i in range(n_)]
            v_, f_ = pr.tube(ring + ring[:2], 0.0035, 8)
            pcs.append(((v_, f_), o["alaEdge"]))
    # ear cups with a light ring
    for sx in ((1, -1) if o.get("cups", 1) is not None else ()):
        th = sx * math.radians(90)
        at = cen + V((sx * (r_at(th, -0.25) + off + 0.008), 0.012, -0.028))
        d = V((sx, 0, 0))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.034, 0.012, 0.040, 0.9), at, (0, 1, 0), d, (0, 0, 1)), o.get("cups", 0x3a3d42)))
        if o.get("cupRing"):
            pcs.append((oriented(rounded_box((0, 0, 0), 0.027, 0.004, 0.032, 0.9), at + d * 0.0115, (0, 1, 0), d, (0, 0, 1)), o["cupRing"]))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.020, 0.004, 0.024, 0.9), at + d * 0.013, (0, 1, 0), d, (0, 0, 1)), o.get("cupFace", o["color"])))
        if o.get("glow"):
            pcs.append((oriented(rounded_box((0, 0, 0), 0.010, 0.003, 0.012, 0.9), at + d * 0.018, (0, 1, 0), d, (0, 0, 1)), o["glow"]))
    if o.get("knot"):
        at = cen + V((0, r_at(math.pi, -0.35) + off, -0.04))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.022, 0.012, 0.016, 0.8), at, (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["knot"]))
        for sx in (1, -1):
            pcs.append((oriented(rounded_box((0, 0, 0), 0.010, 0.004, 0.040, 0.8), at + V((sx * 0.012, 0.006, -0.040)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["knot"]))
    if o.get("flap"):
        # a kerchief's corner hanging over the nape: a triangle below the back rim, lying on the head
        fv, ff = [], []
        nu, nt = 6, 9
        for j in range(nu):
            u = j / (nu - 1)
            for i in range(nt):
                t = -1 + 2 * i / (nt - 1)
                th = math.pi + t * math.radians(60) * (1 - 0.92 * u)
                tw = th - 2 * math.pi if th > math.pi else th
                z = rim(abs(tw)) + 0.004 - o["flap"] * u
                el = math.asin(max(-0.95, min(0.95, (z - cen.z) / 0.115)))
                fv.append(cen + dirn(tw, el) * (r_at(tw, el) + off + 0.003 + 0.004 * u))
        ff = [(j * nt + i, j * nt + i + 1, (j + 1) * nt + i + 1, (j + 1) * nt + i) for j in range(nu - 1) for i in range(nt - 1)]
        flap = pr.plain_mesh("casco-pico", fv, ff, o["color"], 0.8)
        sol = flap.modifiers.new("grosor", "SOLIDIFY")
        sol.thickness = 0.003
        pr.select_only([flap], flap)
        bpy.ops.object.modifier_apply(modifier=sol.name)
        paint(flap, o.get("flapRules", []), o["color"], 0.8, size=256, lines=o.get("flapLines", ()))
        parts.append(flap)
    if pcs:
        parts.append(piece_object("casco-piezas", pcs, 0.4, 0.0, joint="Head"))
    if o.get("visor"):
        parts.append(visor(c, dict(o["visor"], cen=cen, r=lambda th, el: r_at(th, el) + off)))
    for p_ in parts:
        pr.rigid(p_, "Head")
    return parts


def visor(c, o):
    """A curved transparent visor in front of the eyes (on a helmet or as glasses)."""
    eye = pr.FACE[c.P["base"]]["eye"]
    cen = o.get("cen") or V((0, -0.02, eye[2]))
    z0, z1 = o.get("low", eye[2] - 0.035), o.get("high", eye[2] + 0.030)
    w = math.radians(o.get("wide", 70))
    rr = o.get("radius", 0.115)
    n, m = 24, 6
    v = []
    for i in range(n):
        th = -w + 2 * w * i / (n - 1)
        for j in range(m):
            zz = z0 + (z1 - z0) * j / (m - 1)
            r = rr + 0.012 * (1 - abs(th) / w) - 0.006 * ((zz - (z0 + z1) / 2) / ((z1 - z0) / 2)) ** 2
            v.append(V((math.sin(th) * r, cen.y - math.cos(th) * r, zz)))
    f = [(i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1) for i in range(n - 1) for j in range(m - 1)]
    me = bpy.data.meshes.new("visor")
    me.from_pydata([tuple(q) for q in v], [], f)
    me.update()
    me.shade_smooth()
    obj = bpy.data.objects.new("visor", me)
    bpy.context.scene.collection.objects.link(obj)
    obj.data.materials.append(material("visor", o.get("color", 0x9fe8f0), 0.05, alpha=o.get("alpha", 0.35), emit=o.get("glow"), emit_strength=0.4))
    pr.rigid(obj, "Head")
    return obj


# ── The uniforms ───────────────────────────────────────────────────────────────────────────────────────────────────
# Colours from the sheets' palettes.


def hoja(p, x0, z0, size, front=True, tilt=0.0):
    """The sanctuary's leaf (a pointed oval with its midrib left in the cloth's colour) on the front or back."""
    side = (p[:, 1] < 0) if front else (p[:, 1] > 0)
    u = (p[:, 0] - x0) / (size * 0.55)
    v = (p[:, 2] - z0) / size
    inside = (np.abs(u) < (1 - v ** 2).clip(0) ** 0.8) & (np.abs(v) < 1)
    rib = np.abs(u) < 0.10
    return side & inside & ~rib


def hoja_t(p, x0, z0, size, deg, front=True, width=0.38):
    """A slender leaf tilted `deg` from upright (positive leans to +x), with its midrib, on the front or back."""
    side = (p[:, 1] < 0) if front else (p[:, 1] > 0)
    c_, s_ = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    dx, dz = p[:, 0] - x0, p[:, 2] - z0
    v = (dx * s_ + dz * c_) / size
    u = (dx * c_ - dz * s_) / (size * width)
    inside = (np.abs(u) < (1 - v ** 2).clip(0) ** 0.9) & (np.abs(v) < 1)
    return side & inside & ~(np.abs(u) < 0.08)


def hoja_lado(p, y0, z0, size):
    """The leaf on an outer side (a shoulder, a sleeve): drawn in the y-z plane, on both sides."""
    u = (p[:, 1] - y0) / (size * 0.55)
    v = (p[:, 2] - z0) / size
    return (np.abs(u) < (1 - v ** 2).clip(0) ** 0.8) & (np.abs(v) < 1) & ~(np.abs(u) < 0.10)


def X(p): return p[:, 0]
def Y(p): return p[:, 1]
def Z(p): return p[:, 2]
def ss(a, b, v): return pr.smoothstep_np(a, b, v)


def leg_angle(p):
    """Round each leg: 0° front, +90° outer side, -90° inner side, ±180° back (degrees)."""
    sx = np.sign(X(p)) + (X(p) == 0)
    z = Z(p)
    cx = 0.100 - 0.012 * ss(0.95, 0.45, z) - 0.006 * ss(0.45, 0.05, z)
    cy = 0.004 + 0.012 * ss(0.50, 0.30, z)
    if len(z) > 5000:
        # the leg's own centre, slice by slice (each base and build stands differently): the middle of its extent
        x, y = X(p) * sx, Y(p)
        k = np.clip((z * 100).astype(int), 0, 199) * 2 + (sx > 0)
        cnt = np.bincount(k, minlength=400)
        mx = np.bincount(k, x, 400) / np.maximum(cnt, 1)
        my = np.bincount(k, y, 400) / np.maximum(cnt, 1)
        for s_ in (0, 1):
            # (smoothed along the leg: slice by slice the centre jumped a few millimetres and every edge drawn at an
            # angle came out as a staircase)
            idx = np.arange(200) * 2 + s_
            good = cnt[idx] > 50
            if good.sum() > 8:
                for arr in (mx, my):
                    v_ = np.interp(np.arange(200), np.arange(200)[good], arr[idx][good])
                    arr[idx] = np.convolve(np.pad(v_, 5, mode="edge"), np.ones(11) / 11, mode="valid")
        ok = (cnt[k] > 50) & (z < 0.97)
        cx = np.where(ok, mx[k], cx)
        cy = np.where(ok, my[k], cy)
    return np.degrees(np.arctan2((X(p) - sx * cx) * sx, -(Y(p) - cy)))


def obra(c):
    """PER-001.01 Obra (v2): a cream work jacket with a charcoal back panel, sleeves rolled at the forearm over orange
    cuffs and a charcoal arm patch; a full fall-arrest harness in charcoal webbing piped in orange (straps down the
    chest, a chest strap with buckles, crossing behind through a plate with the sprout, loops round the thighs); a
    charcoal tool belt with yellow and charcoal pouches; cream cargo joggers with an orange stripe curving down the
    outer front, cream thigh pockets with orange flaps, charcoal knee pads rimmed in orange and charcoal behind the
    knees; charcoal gloves with orange backs; cream, orange and charcoal boots; a cream hard hat with an orange ridge
    and band, the sprout and teal side lamps."""
    CR, OR, K, YL, T, O = 0xdccfb8, 0xf0841c, 0x34363a, 0xe8c020, TEAL_K, 0x8fa83a
    A = leg_angle
    arm = lambda p: np.abs(X(p)) > 0.19
    tor = lambda p: ~arm(p)
    parts = chaqueta(c, dict(color=CR, dark=K, trim=OR, panels=("puños", "tapeta"), hemTrim=False, placket=CR, zip=K, zipW=0.0014,
                             collar=CR, collarLining=OR, collarOpen=40, collarH=0.054, collarZ=1.502, collarOff=0.016, neck=K, neckH=0.050, sleeve=1.07, cuff=OR, cuffW=0.022,
                             roll=dict(h=0.046, t=0.0075, color=CR, edge=OR, edgeH=0.16),
                             rules=[(K, lambda p, n: tor(p) & (Y(p) > 0) & ((Z(p) < 1.315) | ((np.abs(X(p)) < 0.73 * (Z(p) - 1.29)) & (Z(p) < 1.435)))),
                                    (K, lambda p, n: tor(p) & (np.abs(X(p)) > 0.136) & (Z(p) < 1.345)),
                                    (OR, lambda p, n: tor(p) & (Y(p) < 0) & (np.abs(X(p)) > 0.054) & (np.abs(X(p)) < 0.078) & (Z(p) < 1.47))],
                             lines=[(OR, lambda p, n: np.where(tor(p) & (Y(p) > 0) & (np.abs(X(p)) > 0.03), np.abs(Z(p) - 1.315), 1), 0.0022)]))
    top = parts[0]
    # (the hood, down: a padded flap of the jacket's cloth lying on the upper back from the collar, narrower towards
    # its tip, the harness's straps coming out from under it)
    hd = parche_torso(surface(top), -0.088, 0.088, 1.388, 1.498, 0.0105, 0.010, CR, tono(CR, -0.14), back=True, forma=2.4, taper=0.50, dome=0.012, trimR=0.0030, nu=12, nv=10)
    hd += parche_torso(surface(top), -0.070, 0.070, 1.468, 1.502, 0.0190, 0.009, tono(CR, -0.05), None, back=True, forma=3, nu=10, nv=4)
    if hd: parts.append(piece_object("capucha", hd, 0.85, 0.0, weights_from=c.body, arms=False))
    st = lambda z: 58 + 16 * ss(0.92, 0.40, z)
    seat = lambda p: (Y(p) > 0.03) & (Z(p) > 0.850) & (Z(p) < 1.005)          # (the harness's seat: charcoal outlined in orange)
    sx_ = lambda p: 0.034 + 0.058 * ss(0.850, 0.940, Z(p))
    lp = cargo(c, dict(color=CR, trim=OR, knee=K, kneeTrim=OR, kneeZ=(0.42, 0.60), cut=0.25, cuff=0.24, bag=0.016,
                       rules=[(K, lambda p, n: seat(p) & (np.abs(X(p)) < sx_(p))),
                              (OR, lambda p, n: (np.abs(A(p) - st(Z(p))) < 7) & (Z(p) > 0.27)),
                              (K, lambda p, n: (np.abs(A(p)) > 125) & (Z(p) > 0.52) & (Z(p) < 0.58))],
                       lines=[(OR, lambda p, n: np.where(seat(p), np.abs(np.abs(X(p)) - sx_(p)), 1), 0.0045),
                              (K, lambda p, n: np.where(Z(p) > 0.27, np.abs(np.abs(A(p) - st(Z(p))) - 7) / 500, 1), 0.0014),
                              (OR, lambda p, n: np.where(np.abs(A(p)) > 125, np.abs(Z(p) - 0.58), 1), 0.0020)],
                       pockets=[], flap=K))
    legs = lp[0]
    parts += lp
    # (the tool bags on the thighs: dark, framed in orange, a yellow flap, hung from the belt)
    parts += bolsas_muslo(c, legs, [(1, 62, 0.800, 0.060, 0.100, 0.032, 0x2c2f33, YL, OR), (-1, 62, 0.800, 0.060, 0.100, 0.032, CR, 0x2c2f33, OR)], OR, glow=T)
    parts += arnes_kit(c, top, legs, dict(color=OR, trim=K, w=0.026, edge=0.0050, x=0.097, buckle=YL, chest=True, chestZ=1.31, plate=K, plateEdge=OR, plateZ=1.29, plateW=0.050, plateH=0.056, leaf=O, leafSize=0.040, legLoops=False, backStrap=False, backColor=OR, backTrim=K,
                                          back=lambda sx: [(sx * 0.095, 0.10, 1.42), (sx * 0.045, 0.126, 1.35), (0.0, 0.128, 1.29), (-sx * 0.060, 0.124, 1.17), (-sx * 0.100, 0.10, 1.04)]))
    parts.append(cinturon(c, dict(over=parts, flapColor=K, glowClasp=True, z=1.030, color=0x2a2b2e, buckle=0xd8a83a, glow=T, cross=False, maxX=0.17,
                                  pouches=[(33, 0.092, 0.126, 0.026, YL), (-33, 0.092, 0.126, 0.026, YL), (76, 0.060, 0.096, 0.020, K), (-76, 0.060, 0.096, 0.020, K), (142, 0.084, 0.100, 0.020, YL), (-142, 0.084, 0.100, 0.020, YL), (180, 0.070, 0.076, 0.020, K)], flap=K), top))
    bt_, bl_ = surface(top), surface(legs)
    gear, lit, agear = [], [], []
    # the chest: two pale pocket panels under the chest strap (a light on the left one), reflective marks down the straps
    for sx in (1, -1):
        gear += parche_torso(bt_, sx * 0.012, sx * 0.050, 1.170, 1.285, 0.0012, 0.003, 0xe9dfca, K, trimR=0.0011, nu=6, nv=8)
        for z_ in (1.10, 1.16, 1.22, 1.37, 1.42):
            gear += pegado(bt_, (sx * 0.097, -0.6, z_), (0, 1, 0), 0.007, 0.011, 0.0012, YL, lift=0.0082, r=0.3)
        # the harness's hip straps meeting low in front, under the belt
        gear += correa(bl_, [(sx * 0.118, -0.13, 1.000), (sx * 0.070, -0.16, 0.945), (sx * 0.012, -0.17, 0.898)], 0.027, K, OR, off=0.004, edge=0.004)
    lit += pegado(bt_, (0.031, -0.6, 1.245), (0, 1, 0), 0.006, 0.016, 0.0012, O, lift=0.0048)
    gear += pegado(bl_, (0.0, -0.6, 0.900), (0, 1, 0), 0.013, 0.012, 0.004, YL, lift=0.008)
    lit += pegado(bl_, (0.0, -0.6, 0.900), (0, 1, 0), 0.006, 0.006, 0.001, O, lift=0.0125)
    # the arms: a navy shield with the sprout on the right, an orange pocket on the left
    agear += parche_brazo(c, bt_, -1, 1.285, 1.385, 42, 138, 0.0015, 0.0035, 0x26324a, YL, forma=3)
    hit, nr = sobre(bt_, (-0.6, float(c.co[(np.abs(c.co[:, 2] - 1.335) < 0.012) & (c.co[:, 0] < -0.19)][:, 1].mean()), 1.322), (1, 0, 0))
    if hit is not None:
        agear += brote_mesh(V(hit) + V((-0.0062, 0, 0)), (0, -1, 0), (-1, 0, 0), 0.046, YL)
    agear += parche_brazo(c, bt_, 1, 1.305, 1.365, 60, 120, 0.0015, 0.004, OR, K)
    if gear: parts.append(piece_object("equipo-obra", gear, 0.6, 0.0, weights_from=c.body, arms=False))
    if agear: parts.append(piece_object("parches-brazo", agear, 0.6, 0.0, weights_from=c.body, arms=True))
    if lit: parts.append(glow_object("equipo-obra-luces", lit, 1.6, weights_from=c.body, arms=False))
    g = guantes(c, dict(color=K, back=OR, backTo=0.080, cuffColor=OR, cuff=0.060, glow=T, knuckles=YL,
                        lines=[(K, lambda p, n: np.minimum(np.abs(Z(p) - (c.wrist_z + 0.016)), np.abs(Z(p) - (c.wrist_z + 0.056))), 0.0045)]))
    parts += g if isinstance(g, list) else [g]
    parts += botas_kit(c, dict(color=CR, dark=OR, panel=K, heel=K, trim=K, glow=T, collar=K, top=0.25, straps=(0.160, 0.212), strapColor=OR, tongue=38,
                               rules=[(K, lambda p, n: Z(p) > 0.228)]))
    hat = casco(c, dict(color=CR, color2=CR, rimFront=1.712, rimBack=1.665, brim=0.040, ala=0.020, droop=0.006, alaColor=CR, off=0.024, cups=None, glow=None, visor=None,
                        rules=[(OR, lambda p, n: (np.abs(X(p)) < 0.016) & (Z(p) > 1.772) & (Y(p) > 0.035)),
                               (OR, lambda p, n: (np.abs(np.abs(X(p)) - 0.060) < 0.027) & (Z(p) > 1.742)),
                               (O, lambda p, n: (Y(p) < -0.06) & brote(p, 0.0, 1.752, 0.024))],
                        lines=[(K, lambda p, n: np.abs(Z(p) - 1.724), 0.0060),
                               (K, lambda p, n: np.where(Z(p) > 1.742, np.abs(np.abs(np.abs(X(p)) - 0.060) - 0.027), 1), 0.0014)]))
    for v in hat[0].data.vertices:                             # (a taller, rounder crown)
        if v.co.z > 1.75:
            v.co.z += 0.45 * (v.co.z - 1.75)
    hat[0].data.update()
    parts += hat
    hs = surface(hat[0])
    lp_, ll_ = [], []
    for sx in (1, -1):
        hit, nr = sobre(hs, (sx * 0.6, -0.01, 1.745), (-sx, 0, 0))
        if hit is not None:
            fw = V((sx, 0, 0))
            up = V((0, 0, 1))
            lp_.append((caja(hit + fw * 0.010, up.cross(fw), fw, up, 0.022, 0.012, 0.022, 0.95), K))
            ll_.append((caja(hit + fw * 0.022, up.cross(fw), fw, up, 0.013, 0.002, 0.013, 0.95), T))
    # lights round the dark band and the lamp at the back
    for a_ in (-48, 48, -132, 132):
        d_ = V((math.sin(math.radians(a_)), -math.cos(math.radians(a_)), 0))
        ll_ += pegado(hs, V((0, 0.02, 1.724)) + d_ * 0.6, -d_, 0.009, 0.0035, 0.0012, T)
    lp_ += pegado(hs, (0, 0.6, 1.733), (0, -1, 0), 0.022, 0.013, 0.007, K, r=0.35)
    ll_ += pegado(hs, (0, 0.6, 1.733), (0, -1, 0), 0.012, 0.005, 0.001, OR, lift=0.0145)
    if lp_: parts.append(piece_object("casco-lamparas", lp_, 0.4, 0.2, joint="Head"))
    if ll_: parts.append(glow_object("casco-luces", ll_, 2.0, joint="Head"))
    return parts


def brazo_fuera(c, z_lo=1.10):
    """Two measures on a sleeve, from the body: outer(p), how far a point is beyond the arm's own middle at its height
    (> 0 on the arm's outer face; by the normals that edge came out ragged), and crest(p), how far it is above a line
    a little under the shoulder's top (> 0 on the strip along the shoulder)."""
    aw = pr.arm_weight(c.W) > 0.85
    zt = np.arange(z_lo, 1.47, 0.02)
    xc = np.array([np.abs(c.co[aw & (np.abs(c.co[:, 2] - z_) < 0.014)][:, 0]).mean() if (aw & (np.abs(c.co[:, 2] - z_) < 0.014)).any() else 0.22 for z_ in zt])
    xs, top = [], []
    for x_ in np.arange(0.13, 0.25, 0.015):             # (a narrower body's shoulder may not reach the last columns)
        col = c.co[(np.abs(np.abs(c.co[:, 0]) - x_) < 0.010) & (c.co[:, 2] > 1.30)]
        if len(col):
            xs.append(x_)
            top.append(col[:, 2].max())
    if not xs:
        xs, top = [0.19], [1.44]
    outer = lambda p: np.abs(X(p)) - np.interp(Z(p), zt, xc)
    crest = lambda p: Z(p) - np.interp(np.abs(X(p)), xs, top)
    return outer, crest


def pulseras(c, items):
    """Wrist pieces through the people's own code: (side, kind, height over the hand, colour)."""
    parts = pr.build_extras(c.body, c.W, c.co, dict(c.P, bracelets=items, earring=False, watch=None, rings=None, bracelet=None))
    return parts


def brazalete(c, side, z, color, h=0.016, glow=None, off=0.0008, t=0.003, name="brazalete"):
    """A band round the upper arm (or anywhere on a limb) at height z; off: how far from the skin it starts (over a
    sleeve: the sleeve's ease and a little more), t: how thick it is."""
    sx = 1 if side == "Left" else -1
    sel = (c.co[:, 0] * sx > 0.17) & (np.abs(c.co[:, 2] - z) < 0.006) & (pr.arm_weight(c.W) > 0.85)
    pts = c.co[sel].copy()
    pts[:, 2] = z
    o = pr.hug_ring(f"{name}{side}", pts, (0, 0, 1), off, [(0, -h / 2), (t, -h / 2 + 0.002), (t, h / 2 - 0.002), (0, h / 2)], color, 0.5)
    piel(o, c.body, 8, arms=True)
    return o




def entrenamiento(c):
    """PER-001.03 Entrenamiento (v2): a sleeveless charcoal training top with a stand collar and a gold zip, cream
    shoulder yokes and cream sides piped in gold, glowing teal lines down the front and back, the gold sprout on the
    chest and the back; black bands on the upper arms with a teal light; black gloves with gold knuckles and glowing
    cuffs; cargo joggers charcoal in front and behind with cream outer panels (olive leaves on them), charcoal knee
    pads rimmed in gold, charcoal cuffs and cream thigh pockets; cream and charcoal high-tops with a gold strap."""
    K, CR, G, T, O, GL = 0x2b2b31, 0xe2d6c0, ORO_K, TEAL_K, 0x8fa83a, 0xe8b830
    A = leg_angle
    top = ajustado(c, dict(name="camiseta", color=K, neck=1.497, neckBack=1.515, armhole=0.168, legHem=1.0, off=0.0035))
    # (cream only on the outer shoulder and down the flanks; the charcoal middle narrows to the waist, a teal line just
    # inside its edge from the shoulder cap to the hem)
    yk = lambda p: 1.452 - 0.70 * np.clip(np.abs(X(p)) - 0.088, 0, 1)
    fx = lambda p: np.where(Y(p) < 0, 0.088, 0.082) + 0.046 * ss(1.08, 1.33, Z(p))
    cream = lambda p: ((np.abs(X(p)) > 0.088) & (Z(p) > yk(p))) | ((np.abs(X(p)) > fx(p)) & (Z(p) < 1.335))
    edge = lambda p: np.minimum(np.where(np.abs(X(p)) > 0.088, np.abs(Z(p) - yk(p)) * 0.82, 1), np.where(Z(p) < 1.335, np.abs(np.abs(X(p)) - fx(p)), 1))
    tlx = lambda p: np.where(Z(p) < 1.335, fx(p) - 0.013, fx(p) - 0.013 - 0.044 * ss(1.335, 1.452, Z(p)))
    tl = lambda p: np.where((Z(p) > 1.03) & (Z(p) < 1.452), np.abs(np.abs(X(p)) - tlx(p)), 1)
    paint(top, [(CR, lambda p, n: cream(p)),
                (0xe6cf2a, lambda p, n: brote(p, 0.0, 1.372, 0.084, lean=36, width=0.33) | ((Y(p) < 0) & (np.abs(X(p)) < 0.0032) & (Z(p) > 1.348) & (Z(p) < 1.385))),
                (0xe6cf2a, lambda p, n: brote(p, 0.0, 1.362, 0.092, front=False, lean=36, width=0.33) | ((Y(p) > 0) & (np.abs(X(p)) < 0.0034) & (Z(p) > 1.336) & (Z(p) < 1.376)))],
          K, 0.6, size=1024, lines=[(G, lambda p, n: edge(p), 0.0022),
                                    (T, lambda p, n: tl(p), 0.0020),
                                    (G, lambda p, n: np.where((Y(p) < 0) & (Z(p) > 1.02), np.abs(X(p)), 1), 0.0016),
                                    (G, lambda p, n: np.abs(Z(p) - 1.008), 0.0018)])
    parts = [top, cuello(c, K, h=0.058, z=1.500, trim=G, garment=top, abierto=22, forro=0x18181c, trimR=0.0028, base=G)]
    # the arm bands, a teal light on the outer side
    lit = []
    for side, sx in (("Left", 1), ("Right", -1)):
        parts.append(brazalete(c, side, 1.275, 0x1c1c20, 0.036))
        sel = (c.co[:, 0] * sx > 0.17) & (np.abs(c.co[:, 2] - 1.275) < 0.006) & (pr.arm_weight(c.W) > 0.85)
        if sel.any():
            q = c.co[sel][np.argmax(c.co[sel][:, 0] * sx)]
            fw = V((sx, 0, 0))
            lit.append((caja(V(q) + fw * 0.005, V((0, 1, 0)), fw, V((0, 0, 1)), 0.014, 0.003, 0.007, 0.8), T))
    if lit:
        parts.append(glow_object("luces-brazo", lit, weights_from=c.body, arms=True))
    fb = lambda z: -12 + 16 * ss(0.92, 0.55, z)
    # (behind: charcoal over the seat narrowing down the back of the thigh, wide again behind the knee, then only the inner calf)
    bk = lambda z: np.interp(z, [0.285, 0.40, 0.47, 0.53, 0.60, 0.67, 0.80, 0.95], [178, 176, 150, 118, 122, 158, 150, 115])
    dark = lambda p: (A(p) < fb(Z(p))) | (A(p) > bk(Z(p))) | (Z(p) < 0.285) | ((Z(p) < 0.44) & (A(p) < 24))       # (under the knee the shin's front too)
    lp = cargo(c, dict(color=CR, trim=G, knee=K, kneeTrim=G, kneeZ=(0.43, 0.62), kneeForma="oct", kneeChaf=1.62, kneeTaper=0.20, kneeA=30, cut=0.24, cuff=0.24, bag=0.014,
                       rules=[(K, lambda p, n: dark(p)),
                              (O, lambda p, n: (Y(p) < 0) & (brote(p, 0.125, 0.690, 0.060) | brote(p, -0.125, 0.690, 0.060))),
                              (O, lambda p, n: (n[:, 0] * np.sign(X(p)) > 0.45) & (Z(p) < 0.47) & (hoja_lado(p, 0.035, 0.335, 0.105) | hoja_lado(p, 0.005, 0.345, 0.075)))],
                       lines=[(G, lambda p, n: np.where((Z(p) > 0.285) & (Z(p) < 0.99), np.minimum(np.abs(A(p) - fb(Z(p))), np.abs(A(p) - bk(Z(p)))) / 500, 1), 0.0022),
                              (G, lambda p, n: np.where((Z(p) > 0.285) & (Z(p) < 0.44), np.abs(A(p) - 24) / 500, 1), 0.0020),
                              (G, lambda p, n: np.abs(Z(p) - 0.285), 0.0020)],
                       ))
    parts += lp
    parts += bolsas_muslo(c, lp[0], [(sx, 72, 0.836, 0.054, 0.086, 0.022, CR, K, None) for sx in (1, -1)], G, glow=T)
    parts.append(cinturon(c, dict(over=parts, edge=G, buckleK=1.22, h=0.070, z=1.030, color=0x26262b, buckle=G, glow=T, cross=True, maxX=0.17,
                                  pouches=[(48, 0.060, 0.090, 0.020, K), (-48, 0.060, 0.090, 0.020, K), (100, 0.066, 0.094, 0.020, K), (-100, 0.066, 0.094, 0.020, K)], flap=G), top))
    g = guantes(c, dict(color=K, back=K, cuffColor=K, cuff=0.055, glow=T, knuckles=G))
    parts += g if isinstance(g, list) else [g]
    parts += [brazalete(c, side, c.wrist_z + 0.050, 0x1c1c20, h=0.038, off=0.0016, t=0.0046, name="munequera") for side in ("Left", "Right")]
    parts += botas_kit(c, dict(color=CR, dark=K, trim=G, glow=T, collar=K, top=0.25, straps=(0.170,), strapColor=G, tongue=38,
                               rules=[(K, lambda p, n: Z(p) > 0.215)]))
    parts += visera(c, dict(alto=0.030))
    return parts


def faldon(c, o):
    """A panel of cloth hanging round the body from z_top to z_bot between two angles (0° front, 90° left): the skirt of
    a coat or a tabard, an apron, a barrier. It hangs over the hips and thighs and moves with them."""
    keep = pr.arm_weight(c.W) < 0.3
    bvh = pr.body_bvh(c.body, keep)
    zt, zb = o["top"], o["bottom"]
    # a shaped panel: its side edges can move with the height (edges(z) -> (from°, to°)) and its hem with the place
    # across it (hem(u) -> z, u from 0 at `from` to 1 at `to`): a V opening, a pointed hem
    edges = o.get("edges", lambda z: (o["from"], o["to"]))
    hem = o.get("hem", lambda u: zb)
    zb = min(zb, min(hem(k / 20) for k in range(21)))
    rad = pr.polar_hang(bvh, 0.0, o.get("cy", 0.01), zt + 0.02, zb - 0.02, o.get("slope", 0.06), reach=0.45)
    e0, e1 = edges(zt)
    na = max(8, int(abs(math.radians(e1 - e0)) / math.radians(3)))
    nz = max(6, int((zt - zb) / 0.012))
    off = o.get("off", 0.012)
    v = []
    for j in range(nz + 1):
        for i in range(na + 1):
            u = i / na
            z = zt - (zt - hem(u)) * j / nz
            a0, a1 = (math.radians(t) for t in edges(z))
            th = a0 + (a1 - a0) * u
            # (offTop: closer to the body at its top, where it comes out from under a jacket, so it leaves no ledge there)
            off_ = off + (o.get("offTop", off) - off) * pr.smoothstep(zt - o.get("offTopH", 0.13), zt, z)
            r = rad(th, z) + off_ + o.get("flare", 0.0) * (zt - z) + 0.003 * math.sin(th * 7 + z * 20) * (zt - z) * o.get("folds", 1.0)
            v.append(V((math.sin(th) * r, o.get("cy", 0.01) - math.cos(th) * r, z)))
    f = [(j * (na + 1) + i, j * (na + 1) + i + 1, (j + 1) * (na + 1) + i + 1, (j + 1) * (na + 1) + i) for j in range(nz) for i in range(na)]
    me = bpy.data.meshes.new(o.get("name", "faldon"))
    me.from_pydata([tuple(q) for q in v], [], f)
    me.update()
    me.shade_smooth()
    obj = bpy.data.objects.new(o.get("name", "faldon"), me)
    bpy.context.scene.collection.objects.link(obj)
    sol = obj.modifiers.new("grosor", "SOLIDIFY")
    sol.thickness = o.get("thick", 0.003)
    pr.select_only([obj], obj)
    bpy.ops.object.modifier_apply(modifier=sol.name)
    piel(obj, c.body, 14, arms=False)
    if o.get("alpha"):
        obj.data.materials.append(material(obj.name, o["color"], 0.08, alpha=o["alpha"], emit=o.get("glow"), emit_strength=o.get("glowStrength", 0.6)))
    elif o.get("rules") or o.get("lines"):
        paint(obj, o.get("rules", []), o["color"], o.get("rough", 0.8), size=o.get("size", 512), lines=o.get("lines", ()))
    else:
        obj.data.materials.append(material(obj.name, o["color"], o.get("rough", 0.8)))
    return obj


def gorro(c, o):
    """A close cloth cap (surgery, kitchen scarf): the helmet's dome tight on the skull, no brim or cups; a knot behind."""
    parts = casco(c, dict(o, off=o.get("off", 0.010), brim=0.0, cups=None, glow=None, visor=None))
    return parts




def quirofano(c):
    """PER-001.04 Quirófano (v2): an off-white surgical coat to the knee, its edge running from the teal stand collar
    across to the right and down, a teal band along it piped in gold; short sleeves rolled at the elbow with a teal
    patch and a light on the upper arms; the olive sprout on the chest and on the back between teal bands that curve
    from the armholes in to the waist and run on down the skirt; big flap pockets on the skirt; a teal-grey belt with
    the glowing X buckle and vial pouches; off-white joggers with teal knee panels; off-white gloves with teal
    fingertips and glowing teal cuffs; off-white and teal boots; an off-white cap with a teal band, the sprout and a
    knot behind."""
    W, TL, TD, G, T, O = 0xe2ddd2, 0x1d7a78, 0x15595a, ORO_K, TEAL_K, 0x8fa83a
    arm = lambda p: np.abs(X(p)) > 0.19
    tor = lambda p: ~arm(p)
    xl = lambda z: -0.072 * ss(1.480, 1.405, z)
    parts = chaqueta(c, dict(color=W, dark=TL, trim=G, panels=("espalda", "enrollado"), hemTrim=False, collar=TL, collarH=0.044, collarZ=1.500, sleeve=1.092,
                             roll=dict(h=0.048, t=0.0075, color=tono(W, -0.06)),
                             xb=lambda z: 0.072 + 0.080 * ss(1.20, 1.42, z) - 0.004 * ss(1.15, 1.0, z), bandTop=1.42, bandWb=0.019,
                             leafFn=lambda p, x0, z0, s_, front=True: brote(p, x0, z0, s_, front, lean=42, width=0.36),
                             leaf=0x8aa02a, leafX=0.082, leafZ=1.385, leafSize=0.070, backLeaf=0x8aa02a, backLeafZ=1.385, backLeafSize=0.086,
                             rules=[(TL, lambda p, n: tor(p) & (Y(p) < 0) & (Z(p) < 1.49) & (np.abs(X(p) - xl(Z(p)) - 0.004) < 0.0055))],
                             lines=[(G, lambda p, n: np.where(tor(p) & (Y(p) < 0) & (Z(p) < 1.49), np.abs(X(p) - xl(Z(p)) - 0.0105), 1), 0.0012),
                                    (TL, lambda p, n: np.where(tor(p) & (Y(p) < 0) & (Z(p) < 1.40), np.abs(X(p) - 0.125), 1), 0.0012),
                                    (TL, lambda p, n: np.where(tor(p) & (np.abs(X(p)) > 0.060) & (np.abs(X(p)) < 0.152) & (Z(p) > 1.35), np.abs((Z(p) - 1.482) + 1.15 * (np.abs(X(p)) - 0.060)) * 0.65, 1), 0.0013)]))
    top = parts[0]
    # a teal patch with a light bar lying on each upper arm
    bt_ = surface(top)
    gear, lit = [], []
    for sx in (1, -1):
        gear += parche_brazo(c, bt_, sx, 1.296, 1.348, 50, 130, 0.0012, 0.003, TL, G, forma=4)
        sel = (np.abs(c.co[:, 2] - 1.322) < 0.012) & (c.co[:, 0] * sx > 0.19)
        if sel.any():
            lit += pegado(bt_, (sx * 0.6, float(c.co[sel][:, 1].mean()), 1.322), (-sx, 0, 0), 0.015, 0.0045, 0.0012, T, lift=0.0048)
    if gear: parts.append(piece_object("parches-brazo", gear, 0.6, 0.0, weights_from=c.body, arms=True))
    if lit: parts.append(glow_object("parches-brazo-luces", lit, 1.6, weights_from=c.body, arms=True))
    ang = lambda p: np.degrees(np.arctan2(X(p), -Y(p)))
    edge = -19.0                                       # (the coat's edge on the skirt: in line with the jacket's)
    sk = faldon(c, dict(name="faldon-delante", **{"from": -100, "to": 100}, top=1.00, bottom=0.555, color=W, off=0.022, flare=0.05, size=1024,
                        rules=[(TL, lambda p, n: (ang(p) > edge - 9) & (ang(p) < edge + 1)),
                               (TD, lambda p, n: (ang(p) > edge - 17) & (ang(p) < edge - 9) & (Z(p) < 0.76))],
                        lines=[(G, lambda p, n: np.abs(ang(p) - edge - 1) / 600, 0.0014),
                               (TL, lambda p, n: np.abs(np.abs(ang(p)) - 93) / 600, 0.0022),
                               (G, lambda p, n: np.abs(Z(p) - 0.562), 0.0018)]))
    parts.append(sk)
    # the big patch pockets on the skirt, lying on it: off-white piped in gold, a teal flap, a glowing vial clipped on
    # (they were only drawn on the cloth and did not read)
    bs = surface(sk)
    pk, lt = [], []
    for a0, a1 in ((38, 74), (-76, -40)):
        pk += parche(bs, (0.0, 0.0), 1, a0, a1, 0.63, 0.82, 0.003, 0.005, W, G)
        pk += parche(bs, (0.0, 0.0), 1, a0 - 2, a1 + 2, 0.772, 0.828, 0.0085, 0.004, W, TL)
        am = math.radians((a0 + a1) / 2 + 6)
        fw = V((math.sin(am), -math.cos(am), 0))
        hit, nr = sobre(bs, V((0, 0, 0.80)) + fw * 0.5, -fw)
        if hit is not None:
            rt = nr.cross(V((0, 0, 1))).normalized()
            lt.append((caja(hit + nr * 0.0145, rt, nr, (0, 0, 1), 0.0045, 0.0030, 0.020, 0.9), T))
    if pk: parts.append(piece_object("bolsillos-faldon", pk, 0.7, 0.0, weights_from=sk, arms=False))
    if lt: parts.append(glow_object("viales-faldon", lt, 1.4, weights_from=sk, arms=False))
    bk = lambda p: np.abs(ang(p) % 360 - 180)
    # (behind, two teal godets: pointed at mid-skirt, opening towards the hem)
    gc = lambda z: 22 + 3 * ss(0.95, 0.56, z)
    gw = lambda z: 1.5 + 9.5 * ss(0.99, 0.58, z)
    parts.append(faldon(c, dict(name="faldon-detras", **{"from": 100, "to": 260}, top=1.00, bottom=0.555, color=W, off=0.022, flare=0.05, size=1024,
                                rules=[(TL, lambda p, n: (Z(p) < 0.99) & (np.abs(bk(p) - gc(Z(p))) < gw(Z(p))))],
                                lines=[(G, lambda p, n: np.where(Z(p) < 0.99, np.abs(np.abs(bk(p) - gc(Z(p))) - gw(Z(p))) / 600, 1), 0.0012),
                                       (G, lambda p, n: np.abs(Z(p) - 0.562), 0.0018)])))
    A = leg_angle
    side = lambda p: (np.abs(A(p) - 92) < 13 * np.clip(1 - ((Z(p) - 0.60) / 0.115) ** 2, 0, 1) ** 0.5) & (np.abs(Z(p) - 0.60) < 0.115)
    lp = cargo(c, dict(color=W, trim=G, knee=TL, kneeTrim=TD, kneeZ=(0.42, 0.63), cut=0.24, cuff=0.24, bag=0.016, pockets=[], flap=W,
                       rules=[(TL, lambda p, n: side(p))]))
    parts += lp
    parts.append(cinturon(c, dict(over=parts, glowClasp=True, z=1.035, color=0x2f4f52, buckle=G, glow=T, cross=True, maxX=0.17,
                                  pouches=[(38, 0.070, 0.112, 0.024, TD), (-38, 0.070, 0.112, 0.024, TD), (92, 0.070, 0.104, 0.022, TD), (-92, 0.070, 0.104, 0.022, TD), (150, 0.070, 0.098, 0.022, W), (-150, 0.070, 0.098, 0.022, W)], flap=TL), top))
    # two glowing vials in each side pouch
    bc, vl = surface(parts[-1]), []
    for a_ in (84, 100, -84, -100):
        d_ = V((math.sin(math.radians(a_)), -math.cos(math.radians(a_)), 0))
        vl += pegado(bc, V((0, 0.0, 0.985)) + d_ * 0.6, -d_, 0.0065, 0.026, 0.004, T, lift=0.003, r=0.9)
    for a_ in (38, -38):                              # (the lit window of the front pouches)
        d_ = V((math.sin(math.radians(a_)), -math.cos(math.radians(a_)), 0))
        vl += pegado(bc, V((0, 0.0, 0.982)) + d_ * 0.6, -d_, 0.017, 0.024, 0.0012, T, lift=0.0016, r=0.3)
    if vl: parts.append(glow_object("viales-cinturon", vl, 1.5, weights_from=c.body, arms=False))
    g = guantes(c, dict(color=W, back=W, leaf=O, cuffColor=TL, cuff=0.040, glow=T, rules=[(TL, lambda p, n: Z(p) < c.wrist_z - 0.082)]))
    parts += g if isinstance(g, list) else [g]
    parts += [brazalete(c, side, c.wrist_z + 0.030, TL, h=0.030, off=0.0042, t=0.0040, name="munequera") for side in ("Left", "Right")]
    parts += botas_kit(c, dict(color=W, dark=W, panel=TL, heel=TL, trim=G, collar=TL, glow=T, top=0.25, straps=(0.170,), strapColor=W, tongue=38,
                               rules=[(TL, lambda p, n: Z(p) > 0.215)]))
    hy = float(c.co[c.W["Head"] > 0.9][:, 1].mean())
    rimq = lambda p: 1.726 + (1.62 - 1.726) * (1 - np.cos(np.arctan2(X(p), -(Y(p) - hy)))) / 2      # (the cap's rim, as gorro cuts it)
    parts += gorro(c, dict(color=W, rimFront=1.726, rimBack=1.62, knot=W, off=0.014,
                           rules=[(TL, lambda p, n: Z(p) < rimq(p) + 0.034), (O, lambda p, n: (Y(p) < 0) & brote(p, 0.0, 1.764, 0.040))],
                           lines=[(G, lambda p, n: np.minimum(np.abs(Z(p) - rimq(p) - 0.034), np.abs(Z(p) - rimq(p) - 0.004)), 0.0016)]))
    cap = next(o_ for o_ in parts if o_.name.split(".")[0] == "casco")
    for v in cap.data.vertices:                                # (a low, flat crown, as the sheet's cap: not a dome)
        if v.co.z > 1.772:
            v.co.z = 1.772 + 0.55 * (v.co.z - 1.772)
    cap.data.update()
    return parts


def hoja_cruz(p, x0, z0, s, front=True):
    """The doctors' emblem: the sanctuary's sprout over a plus (s: the sprout's size; the plus hangs under it)."""
    side = (Y(p) < 0) if front else (Y(p) > 0)
    cz = z0 - 0.50 * s
    dx, dz = np.abs(X(p) - x0), np.abs(Z(p) - cz)
    plus = ((dx < 0.11 * s) & (dz < 0.32 * s)) | ((dx < 0.32 * s) & (dz < 0.11 * s))
    return brote(p, x0, z0 + 0.06 * s, 0.85 * s, front) | (side & plus)


def estetoscopio(c, coat, o):
    """A stethoscope round the neck: the dark tube from the chest piece on the left, over the collar behind the neck
    and down the right side to the yoke, where two metal tubes hang in a U to the ear tips."""
    bt = surface(coat)
    tube_r, dark, metal = o.get("r", 0.0045), o.get("color", 0x1d2533), o.get("metal", 0xc9b27a)
    cp = V(o.get("chest", (0.098, -0.20, 1.375)))
    yoke = V(o.get("yoke", (-0.100, -0.20, 1.405)))
    guide = [cp + V((0, 0, 0.012)), (0.094, -0.2, 1.43), (0.085, -0.2, 1.47), (0.078, -0.05, 1.508), (0.050, 0.06, 1.522),
             (0.0, 0.085, 1.526), (-0.050, 0.06, 1.522), (-0.078, -0.05, 1.508), (-0.090, -0.2, 1.47), (yoke.x, -0.2, yoke.z + 0.006)]
    on = [q for q, _ in on_surface(bt, resample(guide, 0.008), o.get("off", 0.010), reach=0.3)]
    for _ in range(4):
        on = [on[0]] + [(on[i - 1] + on[i] * 2 + on[i + 1]) / 4 for i in range(1, len(on) - 1)] + [on[-1]]
    pcs = [(pr.tube(on, tube_r, 10), dark)]
    yk = on[-1]
    # the chest piece: a silver disc with a dark rim, lying on the chest, and its short stem
    q, nr = on_surface(bt, [cp], 0.016, reach=0.3)[0]
    rt = V((0, 0, 1)).cross(nr).normalized()
    up = nr.cross(rt).normalized()
    pcs.append((caja(q, rt, nr, up, 0.0175, 0.0045, 0.0175, 0.95), 0x2a2f38))
    pcs.append((caja(q + nr * 0.004, rt, nr, up, 0.0145, 0.003, 0.0145, 0.95), 0xd4d8dc))
    pcs.append((pr.tube([on[0], q + up * 0.010], tube_r * 0.9, 8), 0xa8acb2))
    # the binaurals: two metal tubes from the yoke down in a U, dark ear tips at their ends
    for sx in (1, -1):
        path = [yk, yk + V((sx * 0.020, -0.004, -0.040)), yk + V((sx * 0.024, -0.008, -0.085)), yk + V((sx * 0.010, -0.010, -0.112))]
        path = [q_ for q_, _ in on_surface(bt, resample(path, 0.008), 0.014, reach=0.3)]
        for _ in range(3):
            path = [path[0]] + [(path[i - 1] + path[i] * 2 + path[i + 1]) / 4 for i in range(1, len(path) - 1)] + [path[-1]]
        pcs.append((pr.tube(path, 0.0028, 8), metal))
        e = path[-1]
        pcs.append((caja(e, (1, 0, 0), (0, -1, 0), (0, 0, 1), 0.0055, 0.0055, 0.0065, 0.95), 0x1a1d22))
    pcs.append((caja(yk, (1, 0, 0), (0, -1, 0), (0, 0, 1), 0.0060, 0.0050, 0.0080, 0.8), metal))
    return piece_object("estetoscopio", pcs, 0.35, 0.3, weights_from=c.body)


def medico(c):
    """PER-001.15 Médico y veterinario (v2): a long white coat to below the knee worn open (notched lapels, the
    front edges, hem, pockets and rolled cuffs piped in teal; buttons down the right edge; a chest pocket with the teal
    sprout-and-plus emblem and the big emblem on the back; patch pockets at the hips, a glowing pen in one; a
    half-belt with two buttons at the back over a vent lined in teal); a light blue shirt with a pointed collar and a
    dark belt with a silver buckle; navy trousers with a crease; white trainers with teal accents on a teal-lit
    sole; the stethoscope round the neck; a smartwatch; the visor."""
    W, TL, B, BD, NV, T = 0xe8e9e7, 0x16968a, 0x9db3dc, 0x7f96c4, 0x3d4b6c, TEAL_K
    ang = lambda p: np.degrees(np.arctan2(X(p), -Y(p)))
    # the shirt: light blue, tucked in, a stand with collar points, the placket and its buttons
    shirt = camisa(c, dict(name="camisa", color=B, sleeve=1.14, hem=0.98, ease=0.006, neckFront=1.475, neckBack=1.52, crease=0.5))
    btn = lambda p: (Y(p) < 0) & (np.abs(X(p)) < 0.0045) & (np.abs(((Z(p) - 1.02) % 0.075) - 0.0375) < 0.0045)
    paint(shirt, [(0xe8ecf2, lambda p, n: btn(p))], B, 0.8, size=1024,
          lines=[(BD, lambda p, n: np.where((Y(p) < 0) & (np.abs(X(p)) < 0.03), np.abs(np.abs(X(p)) - 0.010), 1), 0.0012)])
    parts = [shirt, cuello(c, B, h=0.026, garment=shirt, abierto=34, name="cuello-camisa"), picos_cuello(c, shirt, B, z0=1.492, z1=1.430)]
    # the coat's body: loose, sleeves rolled at the elbow (a white turn-up piped in teal), cut open down the front
    xo = lambda z: 0.046 + 0.034 * ss(1.29, 1.47, z)                 # (the opening's edge, out to the lapels at the neck)
    lap = lambda z: 0.060 * ss(1.24, 1.42, z) * (1 - ss(1.455, 1.475, z))     # (the lapel's width folded back)
    inner = lambda p: (Y(p) < 0) & (np.abs(X(p)) < 0.15) & (Z(p) > 0.99) & (Z(p) < 1.49)
    rt = lambda p: (Y(p) < 0) & (X(p) < 0) & (np.hypot(X(p) + xo(Z(p)) + 0.018, ((Z(p) - 1.045) % 0.085) - 0.0425) < 0.0060) & (Z(p) < 1.27)
    pk = lambda p: (Y(p) < 0) & (X(p) > 0.068) & (X(p) < 0.138) & (Z(p) > 1.235) & (Z(p) < 1.318)

    def abrir(coat):
        front = lambda q: q.y < 0
        planos = [((0.046, 0, 1.0), (1, 0, 0), lambda q: front(q) and q.z < 1.31 and q.x > 0),
                  ((-0.046, 0, 1.0), (1, 0, 0), lambda q: front(q) and q.z < 1.31 and q.x < 0)]
        for sx in (1, -1):
            planos.append(((sx * 0.046, 0, 1.29), (sx, 0, -0.034 / 0.18), lambda q, sx=sx: front(q) and q.z > 1.27 and q.x * sx > 0))
        cortar(coat, planos, lambda q: front(q) and abs(q.x) < xo(q.z) - 0.0005 and q.z > 0.99)
        edge = dist_borde(coat)
        return ([(0xf2f3f1, lambda p, n: inner(p) & (np.abs(X(p)) < xo(Z(p)) + lap(Z(p)))),
                 (0xc9cccc, lambda p, n: rt(p)),
                 (TL, lambda p, n: (Y(p) < 0) & hoja_cruz(p, 0.103, 1.283, 0.040)),
                 ],
                [(TL, lambda p, n: np.where(inner(p) | (Z(p) > 1.44), edge(p), 1), 0.0028),
                 (TL, lambda p, n: np.where(inner(p) & (Z(p) > 1.27) & (Z(p) < 1.465), np.abs(np.abs(X(p)) - xo(Z(p)) - lap(Z(p))), 1), 0.0022),
                 (TL, lambda p, n: np.where(inner(p) & (np.abs(Z(p) - 1.452) < 0.012), np.abs(np.abs(X(p)) - xo(Z(p)) - lap(Z(p)) + 0.010), 1), 0.0018),
                 (0xc4c8c8, lambda p, n: np.where(pk(p) | ((Y(p) < 0) & (X(p) > 0.062) & (X(p) < 0.144) & (Z(p) > 1.229) & (Z(p) < 1.324)),
                                                np.minimum(np.minimum(np.abs(X(p) - 0.068), np.abs(X(p) - 0.138)), np.abs(Z(p) - 1.235)), 1), 0.0014),
                 (TL, lambda p, n: np.where((Y(p) < 0) & (X(p) > 0.066) & (X(p) < 0.140), np.abs(Z(p) - 1.318), 1), 0.0026),
                 (0xc4c8c8, lambda p, n: np.where((Y(p) > 0) & (np.abs(X(p)) < 0.17) & (Z(p) < 1.42), np.abs(np.abs(X(p)) - 0.072 - 0.060 * ss(1.22, 1.40, Z(p))), 1), 0.0012)])
    coat_parts = chaqueta(c, dict(color=W, dark=W, trim=TL, panels=("puños",), cuff=W, cuffW=0.044, fold=0xc4c8c8, hemTrim=False,
                                  roll=dict(h=0.050, t=0.0070, color=tono(W, -0.05), trim=TL, at=0.2),
                                  collar=False, sleeve=1.075, loose=True, ease=0.017, prep=abrir, size=2048))
    coat = coat_parts[0]
    # the collar: a white band lying on the shoulders round the back of the neck, from lapel to lapel, piped in teal
    bt = surface(coat)
    neck = [V((0.098 * math.sin(a), 0.012 - 0.072 * math.cos(a), 1.488 + 0.052 * (1 - math.cos(a)) / 2)) for a in np.linspace(0.80, 2 * math.pi - 0.80, 33)]
    parts.append(piece_object("cuello-bata", [(ribbon(bt, neck, 0.046, 0.0035, 0.004), TL), (ribbon(bt, neck, 0.039, 0.0045, 0.0045), W)], 0.85, 0.0, weights_from=c.body, arms=False))
    parts += coat_parts
    ocultar_bajo(shirt, coat)
    # (tucked in; under the coat's waist and behind it: never seen. Behind, cut clean under the coat's collar: whole
    # faces taken by their centres left blue teeth hanging over the coat)
    cortar(shirt, [((0, 0, 1.497), (0, 0, 1), lambda q: q.y > 0.008 and 1.44 < q.z < 1.54)],
           lambda q: q.z < 1.038 or (q.z < 1.07 and (q.y > -0.04 or abs(q.x) > 0.075)) or (q.y > 0.008 and q.z < 1.497))
    # the trousers: navy, straight, a crease down the front, the side seams
    legs = pantalon(c, dict(color=NV, hem=0.072, flare=0.014, waist=1.03))
    A = leg_angle
    paint(legs, [], NV, 0.8, size=1024, lines=[(0x313e5c, lambda p, n: np.where(Z(p) < 0.98, np.abs(A(p) - 4) / 500, 1), 0.0016),
                                               (0x384868, lambda p, n: np.where(Z(p) < 0.98, np.abs(A(p) - 92) / 500, 1), 0.0014),
                                               (0x384868, lambda p, n: np.where((Z(p) > 0.88) & (A(p) > 0) & (A(p) < 70), np.abs(A(p) - 30 - 120 * (Z(p) - 0.88)) / 500, 1), 0.0014)])
    parts.append(legs)
    parts.append(cinturon(c, dict(over=parts, z=1.025, h=0.034, t=0.005, color=0x23262c, buckle=0xc2c6cc, maxX=0.17, plain=True), legs))
    # the skirt in two halves: open in front, a vent at the back lined in teal; hip pockets piped in teal
    fr = lambda z: 17.0 + 13.0 * ss(0.98, 0.56, z)
    gap = lambda z: 0.8 + 3.2 * ss(0.84, 0.56, z)
    hemz, pz0, pz1, pa0, pa1 = 0.545, 0.83, 0.985, 24, 60
    pocket = lambda p: (np.abs(ang(p)) > pa0) & (np.abs(ang(p)) < pa1) & (Z(p) > pz0) & (Z(p) < pz1)
    pline = lambda p: np.where((np.abs(ang(p)) > pa0 - 4) & (np.abs(ang(p)) < pa1 + 4) & (Z(p) > pz0 - 0.01) & (Z(p) < pz1 + 0.01),
                               np.minimum(np.minimum(np.abs(np.abs(ang(p)) - pa0), np.abs(np.abs(ang(p)) - pa1)) / 600,
                                          np.minimum(np.abs(Z(p) - pz0), np.abs(Z(p) - pz1))), 1)
    vent = lambda p: (np.abs(np.abs(ang(p)) - 180 + gap(Z(p))) < 3.0) & (Z(p) < 0.84)
    for sx, edges in ((1, lambda z: (fr(z), 180 - gap(z))), (-1, lambda z: (-fr(z), -180 + gap(z)))):
        parts.append(faldon(c, dict(name=f"faldon-{'I' if sx > 0 else 'D'}", top=1.105, bottom=hemz, edges=edges, **{"from": 0, "to": 0},
                                    color=W, off=0.031, offTop=0.0195, flare=0.046, size=1024,
                                    rules=[(TL, lambda p, n: vent(p)),
                                           (0xc9cccc, lambda p, n: (X(p) < 0) & (np.hypot((np.abs(ang(p)) - fr(Z(p)) - 6.5) / 75, Z(p) - 1.030) < 0.0060))],
                                    lines=[(TL, lambda p, n: np.abs(Z(p) - hemz - 0.006), 0.0030),
                                           (0xc4c8c8, lambda p, n: np.where(np.abs(np.abs(ang(p)) - 180) < 12, np.abs(np.abs(ang(p)) - 180) / 700 + (Z(p) < 0.84) * 1.0, 1), 0.0012),
                                           (TL, lambda p, n: np.abs(np.abs(ang(p)) - fr(Z(p))) / 700, 0.0028),
                                           (TL, lambda p, n: pline(p), 0.0020),
                                           (TL, lambda p, n: np.where(pocket(p), np.abs(Z(p) - pz1 + 0.022), 1), 0.0014),
                                           (TL, lambda p, n: np.where(Z(p) < 0.85, np.abs(np.abs(ang(p)) - 180 + gap(Z(p))) / 700, 1), 0.0024)])))
    for sk_ in parts[-2:]:
        ocultar_bajo(coat, sk_, reach=0.04)
    # the glowing pen in the right pocket
    sk = surface(parts[-1])
    pa = math.radians(-0.5 * (pa0 + pa1) - 6)
    hit, nr = sobre(sk, (math.sin(pa) * 0.6, -math.cos(pa) * 0.6, pz1 - 0.025), (-math.sin(pa), math.cos(pa), 0))
    if hit is not None:
        fw = V((nr.x, nr.y, 0)).normalized()
        upv = V((0, 0, 1))
        rv = upv.cross(fw).normalized()
        q = V(hit) + fw * 0.004
        parts.append(glow_object("boligrafo", [(caja(q, rv, fw, upv, 0.0026, 0.0030, 0.034, 0.9), T)], 0.9, weights_from=c.body, arms=False))
    # the half-belt over the vent: a white tab piped in teal with two buttons
    bk = surface(coat)
    zt = 1.115
    back = []
    for a in range(142, 219, 3):
        d = V((math.sin(math.radians(a)), -math.cos(math.radians(a)), 0))
        h_, n_ = sobre(bk, d * 0.5 + V((0, 0, zt)), -d)
        if h_ is not None:
            back.append(h_)
    tab_pcs = [(ribbon(bk, back, 0.034, 0.005, 0.004, step=0.01), W)]
    for edge_z in (0.0165, -0.0165):
        tab_pcs.append((ribbon(bk, [q_ + V((0, 0, edge_z)) for q_ in back], 0.004, 0.0056, 0.004, step=0.01), TL))
    for a in (152, 208):
        hit2, nr2 = sobre(bk, (math.sin(math.radians(a)) * 0.6, -math.cos(math.radians(a)) * 0.6, zt), (-math.sin(math.radians(a)), math.cos(math.radians(a)), 0))
        if hit2 is not None:
            tab_pcs.append((caja(hit2 + nr2 * 0.010, nr2.cross(V((0, 0, 1))).normalized(), nr2, (0, 0, 1), 0.0065, 0.003, 0.0065, 0.95), 0xc9cccc))
    if tab_pcs: parts.append(piece_object("trabilla", tab_pcs, 0.8, 0.0, weights_from=c.body, arms=False))
    parts.append(estetoscopio(c, coat, dict()))
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.032, 0xdfe3e4)])
    parts += botas_kit(c, dict(color=0xf2f3f2, dark=0xe2e6e6, panel=0xe2e6e6, heel=TL, trim=TL, collar=0xf2f3f2, outsole=TL, sole=0xf2f3f2, glow=None,
                               top=0.125, tongue=44, bulk=0.012, soleH=0.040, shaftOff=0.016, collarR=0.009, collarPush=0.4,
                               rules=[(TL, lambda p, n: (np.abs(Z(p) - 0.105) < 0.006) & (np.abs(X(p)) > 0.0))]))
    parts += visera(c, dict(alpha=0.16, glass=0xc8f2f2, above=0.015, below=0.017, trim=TL, frame=0x2fb8b0, wide=62, bandColor=0x1d2220))
    return parts




def sanitario(c):
    """PER-001.06 Sanitario (v2): a cream jacket worn open over a charcoal base layer (a lime zip down it), dark teal
    princess bands piped in lime front and back, a tall dark teal collar, sleeves pushed to below the elbow over teal
    cuffs, lime patches with a teal light on the upper arms, the lime sprout on the chest and a big one on the back;
    a black belt with a glowing teal buckle, cream pouches and a black first-aid pouch behind, a black drop strap to
    the right thigh; cream cargo joggers with black bands round the thighs carrying cream pockets, black knee pads
    rimmed in lime, black behind the knees and lime piping curving down the legs; cream gloves with black fingers and
    lime knuckles; cream and teal boots with a strap."""
    CR, TD, LM, K, T, O = 0xe0d4c0, 0x1b4f52, 0xd5dd2e, 0x2a2d30, TEAL_K, 0xa7b02e
    A = leg_angle
    arm = lambda p: np.abs(X(p)) > 0.19
    tor = lambda p: ~arm(p)
    parts = chaqueta(c, dict(color=CR, dark=TD, trim=LM, panels=("princesa", "espalda", "puños"), hemTrim=False, collar=CR, collarLining=TD, collarOpen=20, collarH=0.056, collarZ=1.502, collarOff=0.016, neck=K, neckH=0.052, collarTrimR=0.0030,
                             sleeve=1.08, cuff=TD, bandW=0.016, bandWb=0.018,
                             xp=lambda z: np.interp(z, [1.02, 1.12, 1.31, 1.46], [0.098, 0.104, 0.136, 0.122]), bandTopF=1.455,
                             xb=lambda z: 0.072 + 0.080 * ss(1.22, 1.42, z) + 0.022 * ss(1.15, 0.98, z), bandTop=1.405,
                             roll=dict(h=0.046, t=0.0075, color=CR, edge=TD, edgeH=0.34),
                             leafFn=lambda p, x0, z0, s_, front=True: brote(p, x0, z0, s_, front, lean=42, width=0.36),
                             leaf=O, leafX=0.066, leafZ=1.380, leafSize=0.054, backLeaf=O, backLeafZ=1.335, backLeafSize=0.112,
                             rules=[(TD, lambda p, n: tor(p) & (Y(p) < 0) & (np.abs(X(p)) < 0.045)), (K, lambda p, n: tor(p) & (Y(p) < 0) & (np.abs(X(p)) < 0.034))],
                             lines=[(LM, lambda p, n: np.where(tor(p) & (Y(p) < 0), np.minimum(np.abs(np.abs(X(p)) - 0.034), np.abs(np.abs(X(p)) - 0.045)), 1), 0.0020),
                                    (LM, lambda p, n: np.where(tor(p) & (Y(p) < 0), np.abs(X(p)), 1), 0.0012),
                                    (T, lambda p, n: np.where(tor(p) & (Y(p) < 0) & (Z(p) > 1.10) & (Z(p) < 1.30), np.abs(np.abs(X(p)) - 0.050), 1), 0.0010)]))
    top = parts[0]
    # a lime patch framed in teal with a light on each upper arm; a pen pocket with two lights on the right chest
    bt_ = surface(top)
    gear, lit, alit = [], [], []
    for sx in (1, -1):
        gear += parche_brazo(c, bt_, sx, 1.300, 1.388, 34, 146, 0.0012, 0.0036, LM, TD, forma=4, trimR=0.0024)
        sel = (np.abs(c.co[:, 2] - 1.344) < 0.012) & (c.co[:, 0] * sx > 0.19)
        if sel.any():
            alit += pegado(bt_, (sx * 0.6, float(c.co[sel][:, 1].mean()), 1.344), (-sx, 0, 0), 0.016, 0.0075, 0.0012, T, lift=0.0054)
            gear += pegado(bt_, (sx * 0.6, float(c.co[sel][:, 1].mean()), 1.344), (-sx, 0, 0), 0.022, 0.013, 0.0008, TD, lift=0.0046)
    if gear: parts.append(piece_object("parches-brazo", gear, 0.6, 0.0, weights_from=c.body, arms=True))
    pk = parche_torso(bt_, -0.108, -0.066, 1.318, 1.380, 0.0012, 0.003, CR, TD, trimR=0.0013, nu=6, nv=6)
    if pk: parts.append(piece_object("bolsillo-pecho", pk, 0.6, 0.0, weights_from=c.body, arms=False))
    for x_ in (-0.096, -0.078):
        lit += pegado(bt_, (x_, -0.6, 1.356), (0, 1, 0), 0.0035, 0.014, 0.0012, T, lift=0.0048, r=0.8)
    if lit: parts.append(glow_object("bolsillo-pecho-luces", lit, 1.6, weights_from=c.body, arms=False))
    if alit: parts.append(glow_object("parches-brazo-luces", alit, 1.6, weights_from=c.body, arms=True))
    lp = cargo(c, dict(color=CR, trim=LM, knee=K, kneeTrim=LM, kneeZ=(0.40, 0.62), kneeForma="oct", kneeChaf=1.62, kneeTaper=0.14, kneeA=30, cut=0.24, cuff=0.24, bag=0.018,
                       rules=[(K, lambda p, n: np.abs(Z(p) - 0.752) < 0.016),
                              (K, lambda p, n: (np.abs(A(p)) > 118) & (Z(p) > 0.478) & (Z(p) < 0.548))],
                       lines=[(LM, lambda p, n: np.where((Z(p) > 0.28) & (Z(p) < 0.98), np.abs(A(p) - 72 + 50 * ss(0.50, 0.30, Z(p))) / 500, 1), 0.0040),
                              (LM, lambda p, n: np.where((Z(p) > 0.28) & (Z(p) < 0.47), np.abs(A(p) - 175 + 70 * ss(0.47, 0.30, Z(p))) / 500, 1), 0.0040),
                              (T, lambda p, n: np.where((Z(p) > 0.62) & (Z(p) < 0.98), np.abs(A(p) - 100) / 500, 1), 0.0014)],
                       ))
    legs = lp[0]
    parts += lp
    parts += bolsas_muslo(c, legs, [(sx, 68, 0.798, 0.056, 0.086, 0.024, CR, CR, None) for sx in (1, -1)], LM, glow=T)
    parts.append(cinturon(c, dict(over=parts, z=1.035, color=0x1d1f22, buckle=LM, glow=T, cross=False, maxX=0.17,
                                  pouches=[(45, 0.074, 0.100, 0.020, CR), (-45, 0.074, 0.100, 0.020, CR), (95, 0.070, 0.100, 0.020, CR), (-95, 0.070, 0.100, 0.020, CR), (150, 0.100, 0.138, 0.030, 0x1d1f22), (-150, 0.074, 0.100, 0.020, CR)], flap=LM), top))
    # the first-aid pouch behind, on the left: its lime cross with a pale centre
    d_ = V((math.sin(math.radians(150)), -math.cos(math.radians(150)), 0))
    bb_, at_ = surface(parts[-1]), V((0, 0, 0.978)) + d_ * 0.6
    crz = pegado(bb_, at_, -d_, 0.022, 0.0075, 0.0012, LM, lift=0.0015, r=0.2) + pegado(bb_, at_, -d_, 0.0075, 0.022, 0.0012, LM, lift=0.0015, r=0.2)
    crz += pegado(bb_, at_, -d_, 0.0050, 0.0050, 0.0012, 0xeeeae0, lift=0.0022, r=0.2)
    if crz:
        parts.append(piece_object("botiquin-cruz", crz, 0.5, 0.0, weights_from=c.body, arms=False))
    # the drop strap from the belt to the right thigh, with a lime buckle
    bl = surface(legs)
    pcs = correa(bl, [(-0.035, -0.20, 1.005), (-0.070, -0.20, 0.930), (-0.100, -0.20, 0.860)], 0.026, 0x1d1f22)
    hit, nr = sobre(bl, (-0.080, -0.6, 0.905), (0, 1, 0))
    if hit is not None:
        pcs += hebilla(hit + nr * 0.0065, nr, LM, 0.014, 0.011)
    if pcs: parts.append(piece_object("correa-pierna", pcs, 0.5, 0.0, weights_from=c.body, arms=False))
    g = guantes(c, dict(color=K, back=0xeeeae0, backTo=0.080, cuffColor=K, cuff=0.050, glow=T, knuckles=LM,
                         lines=[(LM, lambda p, n: np.minimum(np.abs(Z(p) - c.wrist_z - 0.012), np.abs(Z(p) - c.wrist_z - 0.044)), 0.0030)]))
    parts += g if isinstance(g, list) else [g]
    parts += botas_kit(c, dict(color=CR, dark=TD, trim=LM, glow=T, collar=TD, top=0.25, straps=(0.170,), strapColor=CR, tongue=38,
                               rules=[(TD, lambda p, n: Z(p) > 0.212)]))
    parts += visera(c, dict(alpha=0.18, glass=0xb8f0f2, above=0.016, below=0.018, trim=LM, bandColor=0x1d2220))
    return parts


def cocina(c):
    """PER-001.07 Cocina (v2): a cream chef's jacket, double-breasted, its edge piped in dark green from the collar
    across to the right and straight down, two rows of green buttons ringed in gold, a green stand collar piped in
    gold, short sleeves rolled at the elbow with a green patch on each upper arm, the olive sprout on the chest and a
    big one on the back; a dark green waist apron to the knee piped in gold under a cream panel with the sprout;
    cream cargo joggers with dark green knee pads, a green band down the back of each thigh to a cargo pocket with a
    green flap; cream gloves with green fingers and green cuffs; cream boots with dark green, a strap at the ankle."""
    CR, GV, GD, G, T, O = 0xe0ccb4, 0x1f5a3a, 0x184a30, ORO_K, TEAL_K, 0x7c8c2a
    A = leg_angle
    arm = lambda p: np.abs(X(p)) > 0.19
    tor = lambda p: ~arm(p)
    sprout = lambda p, x0, z0, s_, front=True: brote(p, x0, z0, s_, front, lean=40, width=0.42, hollow=0.70)
    xl = lambda z: -0.080 * ss(1.475, 1.395, z)                     # (the jacket's edge: across from the collar, then down)
    rows = (1.375, 1.315, 1.255, 1.195, 1.135)
    def boton(p, x0):
        d = np.full(len(p), 9.0)
        for z0 in rows:
            d = np.minimum(d, np.hypot(X(p) - x0, Z(p) - z0))
        return np.where(Y(p) < 0, d, 9.0)
    seam = 0xcdc4b0
    parts = chaqueta(c, dict(color=CR, dark=GV, trim=G, panels=("enrollado",), hemTrim=False, collar=GV, collarLining=CR, collarH=0.050, collarZ=1.500, collarOpen=30, sleeve=1.092,
                             roll=dict(h=0.050, t=0.0075, color=0xd6c2a8),
                             leaf=O, leafFn=sprout, leafX=0.088, leafZ=1.392, leafSize=0.062, backLeaf=O, backLeafZ=1.345, backLeafSize=0.105,
                             rules=[(G, lambda p, n: tor(p) & ((boton(p, -0.058) < 0.0062) | (boton(p, 0.090) < 0.0062)))],
                             lines=[(GV, lambda p, n: np.where(tor(p) & (Y(p) < 0) & (Z(p) < 1.48), np.abs(X(p) - xl(Z(p))), 1), 0.0042),
                                    (GD, lambda p, n: np.where(tor(p), np.minimum(np.abs(boton(p, -0.058) - 0.0062), np.abs(boton(p, 0.090) - 0.0062)), 1), 0.0010),
                                    (seam, lambda p, n: np.where(tor(p) & (Y(p) > 0), np.abs(np.abs(X(p)) - 0.105 + 0.035 * ss(1.40, 1.15, Z(p))), 1), 0.0011),
                                    (seam, lambda p, n: np.where(tor(p) & (Y(p) < 0) & (Z(p) < 1.36), np.abs(np.abs(X(p)) - 0.125), 1), 0.0011),
                                    (seam, lambda p, n: np.where(tor(p) & (Y(p) > 0.03), np.abs(Z(p) - 1.452 + 0.17 * np.abs(X(p))), 1), 0.0012)]))
    # a green patch framed in gold lying on each upper arm
    bt_ = surface(parts[0])
    gear = []
    for sx in (1, -1):
        gear += parche_brazo(c, bt_, sx, 1.310, 1.366, 40, 140, 0.0012, 0.003, GV, G, forma=4)
        sel = (np.abs(c.co[:, 2] - 1.338) < 0.012) & (c.co[:, 0] * sx > 0.19)
        if sel.any():
            gear += pegado(bt_, (sx * 0.6, float(c.co[sel][:, 1].mean()), 1.338), (-sx, 0, 0), 0.0045, 0.0045, 0.0030, G, lift=0.0045, r=0.9)
    # (the pen pocket under the left arm's patch)
    gear += parche_brazo(c, bt_, 1, 1.222, 1.296, 30, 96, 0.0012, 0.003, CR, G)
    if gear: parts.append(piece_object("parches-brazo", gear, 0.6, 0.0, weights_from=c.body, arms=True))
    lp = cargo(c, dict(color=CR, trim=G, knee=GD, kneeTrim=0x2f6a44, kneeZ=(0.43, 0.605), kneeForma="oct", kneeChaf=1.55, kneeTaper=0.22, kneeA=30, cut=0.24, cuff=0.24, bag=0.028,
                       rules=[(GV, lambda p, n: (A(p) > 88) & (A(p) < 152) & (Z(p) > 0.84) & (Z(p) < 0.955)),
                              (GV, lambda p, n: (A(p) > 52) & (A(p) < 152) & (Z(p) > 0.826) & (Z(p) < 0.862))],
                       lines=[(G, lambda p, n: np.where((Z(p) > 0.862) & (Z(p) < 0.955), np.minimum(np.abs(A(p) - 88), np.abs(A(p) - 152)) / 500, 1), 0.0016),
                              (G, lambda p, n: np.where((A(p) > 52) & (A(p) < 152), np.minimum(np.abs(Z(p) - 0.826), np.abs(Z(p) - 0.862)), 1), 0.0014)]))
    parts += lp
    parts += bolsas_muslo(c, lp[0], [(sx, 112, 0.728, 0.076, 0.090, 0.030, CR, CR, None) for sx in (1, -1)], G, glow=GV)
    # (the long green sheath hanging behind each bag)
    parts += bolsas_muslo(c, lp[0], [(sx, 156, 0.690, 0.021, 0.112, 0.016, GV, GD, None) for sx in (1, -1)], G, name="fundas")
    ang = lambda p: np.degrees(np.arctan2(X(p), -Y(p)))
    aa = lambda p: np.abs(ang(p))
    # the green waist apron to the knee, piped in gold, and over it the cream panel with the sprout
    stud = lambda p, zz, a_: np.hypot(Z(p) - zz, (aa(p) - a_) / 600) < 0.0052
    parts.append(faldon(c, dict(name="delantal", **{"from": -60, "to": 60}, top=0.985, bottom=0.605, color=GV, off=0.026, size=1024,
                                rules=[(G, lambda p, n: stud(p, 0.640, 52))],
                                lines=[(G, lambda p, n: np.minimum(np.abs(Z(p) - 0.613), np.abs(aa(p) - 59) / 600), 0.0026),
                                       (0x9fc07a, lambda p, n: np.where(aa(p) < 56, np.abs(Z(p) - 0.628), 1), 0.0012)])))
    parts.append(faldon(c, dict(name="delantal-panel", **{"from": -40, "to": 40}, top=0.995, bottom=0.735, color=CR, off=0.036, size=512,
                                rules=[(O, lambda p, n: sprout(p, 0.0, 0.855, 0.082)), (G, lambda p, n: stud(p, 0.757, 32.5))],
                                lines=[(G, lambda p, n: np.minimum(np.abs(Z(p) - 0.744), np.abs(aa(p) - 38.5) / 600), 0.0026)])))
    parts.append(cinturon(c, dict(over=parts, z=1.035, color=0x2a2f2a, buckle=G, glow=T, cross=False, maxX=0.17, back=True, backPlate=(G, 0x2a2f2a),
                                  pouches=[(54, 0.086, 0.130, 0.022, CR), (24, 0.048, 0.080, 0.018, CR), (-50, 0.090, 0.134, 0.022, CR),
                                           (150, 0.096, 0.124, 0.028, CR), (-150, 0.096, 0.124, 0.028, CR)],
                                  flap=G, flapColor=CR, pouchEdge=G, clasp=GV), parts[0]))
    g = guantes(c, dict(color=CR, back=CR, cuffColor=GV, cuff=0.068, rules=[(GV, lambda p, n: Z(p) < c.wrist_z - 0.072)],
                        lines=[(G, lambda p, n: np.minimum(np.abs(Z(p) - c.wrist_z - 0.018), np.abs(Z(p) - c.wrist_z - 0.060)), 0.0020)]))
    parts += g if isinstance(g, list) else [g]
    # (the cuffs stand out as thick green wristbands)
    parts += [brazalete(c, side, c.wrist_z + 0.039, GV, h=0.036, off=0.0042, t=0.0042, name="munequera") for side in ("Left", "Right")]
    parts += botas_kit(c, dict(color=CR, dark=CR, panel=GV, heel=GV, trim=G, collar=GV, outsole=GD, laces=GV, top=0.26, straps=(0.165,), strapColor=CR, tongue=38,
                               rules=[(GV, lambda p, n: Z(p) > 0.222)]))
    parts += visera(c, dict(alpha=0.18, glass=0xb8f0f2, above=0.016, below=0.018, frame=0x2fb8b0, trim=0x2fb8b0, band=False, temples=True, temple=0x1d2220))
    return parts


def informatica(c):
    """PER-001.14 Informática (v2): a long cream coat worn open to mid-thigh over a charcoal base layer piped in teal;
    violet bands down the open fronts, violet cuffs on sleeves pushed below the elbow, a violet panel with the gold
    sprout on the chest and a violet arm patch; behind, a violet yoke with a charcoal hexagon and the gold sprout, a
    vent; flap pockets on the skirt; a charcoal belt with the glowing X buckle, violet and cream pouches and a
    glowing tablet on the right hip; cream cargo joggers with dark violet inner and back panels and dark knee pads;
    dark gloves with a teal light; cream and violet boots on a teal-lit sole."""
    CR, P, K, G, T = 0xe2d6c0, 0x4a2e6e, 0x2b2c34, ORO_K, TEAL_K
    DV = 0x3a3346
    A = leg_angle
    arm = lambda p: np.abs(X(p)) > 0.19
    tor = lambda p: ~arm(p)
    fr = lambda p: tor(p) & (Y(p) < 0)
    ox = lambda z: 0.048 + 0.010 * ss(1.40, 1.10, z)                    # (the open front's edge)
    chv = lambda p: 1.490 - 0.42 * np.abs(X(p))                         # (the yoke behind: two violet bands falling from the collar to the shoulders)
    hexd = lambda p: np.maximum(np.abs(X(p)) * 0.5 + np.abs(Z(p) - 1.340) * 1.0, np.abs(X(p)) * 0.92) - 0.078   # (the big hexagon between the shoulder blades)
    rag = lambda p: np.abs(Z(p) - (1.468 - 0.62 * (np.abs(X(p)) - 0.070))) * 0.85         # (the violet band in front, from the collar along the shoulder)
    fl = lambda p: tor(p) & (np.abs(X(p)) > 0.128 + 0.016 * ss(1.05, 1.33, Z(p))) & (Z(p) < 1.335)   # (the dark panel under the arm)
    pr_ = lambda p: np.abs(np.abs(X(p)) - 0.086 - 0.034 * ss(1.28, 1.04, Z(p)))            # (the seams falling from the hexagon to the belt)
    parts = chaqueta(c, dict(color=CR, dark=P, trim=G, panels=("puños",), hemTrim=False, collar=CR, collarOpen=34, collarH=0.066, collarZ=1.502, collarLining=P, collarOff=0.014, neck=K, sleeve=1.08, cuff=DV, cuffW=0.056,
                             roll=dict(h=0.052, t=0.0075, color=DV, trim=G),
                             rules=[(K, lambda p, n: fr(p) & (np.abs(X(p)) < ox(Z(p)))),
                                    (P, lambda p, n: fr(p) & (X(p) >= ox(Z(p))) & (X(p) < ox(Z(p)) + 0.026)),
                                    (P, lambda p, n: fr(p) & (-X(p) >= ox(Z(p))) & (-X(p) < ox(Z(p)) + 0.007)),
                                    (DV, lambda p, n: fr(p) & (np.hypot(X(p) + ox(Z(p)) + 0.018, ((Z(p) - 1.06) % 0.078) - 0.039) < 0.0048) & (Z(p) < 1.44)),
                                    (DV, lambda p, n: fl(p)),
                                    (P, lambda p, n: fr(p) & (np.abs(X(p)) > ox(Z(p)) + 0.030) & (np.abs(X(p)) < 0.185) & (rag(p) < 0.017) & ~fl(p)),
                                    (P, lambda p, n: fr(p) & (np.abs(X(p) - 0.112) < 0.040) & (Z(p) > 1.280 + 0.6 * np.abs(X(p) - 0.112)) & (Z(p) < 1.424)),
                                    (G, lambda p, n: brote(p, 0.112, 1.352, 0.056, lean=42, width=0.34)),
                                    (0x2f8f96, lambda p, n: tor(p) & (Y(p) > 0) & (hexd(p) > 0.014) & (hexd(p) < 0.040) & (Z(p) > 1.372) & (X(p) > 0.018) & (Z(p) < chv(p) - 0.014)),
                                    (P, lambda p, n: tor(p) & (Y(p) > 0) & (hexd(p) > 0.014) & (hexd(p) < 0.040) & (Z(p) > 1.372) & (X(p) < -0.018) & (Z(p) < chv(p) - 0.014)),
                                    (P, lambda p, n: tor(p) & (Y(p) > 0) & ((np.abs(Z(p) - chv(p)) < 0.014) | (hexd(p) < 0.014))),
                                    (K, lambda p, n: tor(p) & (Y(p) > 0) & (np.abs(X(p)) < 0.052) & (Z(p) > 1.05) & (Z(p) < 1.30)),
                                    (K, lambda p, n: tor(p) & (Y(p) > 0) & (hexd(p) < 0)),
                                    (G, lambda p, n: brote(p, 0.0, 1.338, 0.084, front=False, lean=42, width=0.34))],
                             lines=[(T, lambda p, n: np.where(fr(p) & (np.abs(X(p)) < ox(Z(p))), np.abs(np.abs(X(p)) - 0.030), 1), 0.0012),
                                    (G, lambda p, n: np.where(fr(p), np.abs(np.abs(X(p)) - ox(Z(p)) - 0.026), 1), 0.0016),
                                    (T, lambda p, n: np.where(tor(p) & (Y(p) > 0), np.abs(hexd(p)), 1), 0.0016),
                                    (G, lambda p, n: np.where(tor(p) & (Y(p) > 0) & (hexd(p) > 0.014), np.abs(np.abs(Z(p) - chv(p)) - 0.014), 1), 0.0016),
                                    (G, lambda p, n: np.where(tor(p) & (Y(p) > 0) & (np.abs(Z(p) - chv(p)) > 0.014), np.abs(hexd(p) - 0.014), 1), 0.0016),
                                    (T, lambda p, n: np.where(tor(p) & (Y(p) > 0) & (Z(p) > 1.05) & (Z(p) < 1.30), np.abs(np.abs(X(p)) - 0.052), 1), 0.0014),
                                    (DV, lambda p, n: np.where(tor(p) & (Y(p) > 0) & (Z(p) > 1.04) & (Z(p) < 1.292), pr_(p), 1), 0.0022),
                                    (G, lambda p, n: np.where(tor(p) & (Z(p) < 1.335), np.abs(np.abs(X(p)) - 0.128 - 0.016 * ss(1.05, 1.33, Z(p))), 1), 0.0014),
                                    (G, lambda p, n: np.where(fr(p) & (np.abs(X(p) - 0.112) < 0.040) & (Z(p) > 1.29), np.minimum(np.abs(np.abs(X(p) - 0.112) - 0.040), np.abs(Z(p) - 1.424)), 1), 0.0014)]))
    top = parts[0]
    # a violet shield framed in gold with the gold sprout lying on each upper arm
    bt_ = surface(top)
    gear = []
    for sx in (1, -1):
        gear += parche_brazo(c, bt_, sx, 1.252, 1.378, 38, 142, 0.0012, 0.0032, P, G, forma=3)
        sel = (np.abs(c.co[:, 2] - 1.31) < 0.012) & (c.co[:, 0] * sx > 0.19)
        hit = sobre(bt_, (sx * 0.6, float(c.co[sel][:, 1].mean()), 1.302), (-sx, 0, 0))[0] if sel.any() else None
        if hit is not None:
            gear += brote_mesh(V(hit) + V((sx * 0.0058, 0, 0)), (0, sx, 0), (sx, 0, 0), 0.056, G)
    if gear: parts.append(piece_object("parches-brazo", gear, 0.6, 0.0, weights_from=c.body, arms=True))
    ang = lambda p: np.degrees(np.arctan2(X(p), -Y(p)))
    pkp = []
    for sx in (1, -1):
        a0, a1 = (16, 100) if sx > 0 else (-100, -16)
        edge = 16 * sx
        e = lambda p, edge=edge: np.abs(ang(p) - edge)
        skirt = faldon(c, dict(name=f"faldon-{'I' if sx > 0 else 'D'}", **{"from": a0, "to": a1}, top=1.00, bottom=0.62, color=CR, off=0.022, flare=0.05, size=512,
                               rules=[(P, lambda p, n, e=e, w_=(9 if sx > 0 else 3.5): e(p) < w_)],
                               lines=[(G, lambda p, n, e=e, w_=(9 if sx > 0 else 3.5): np.abs(e(p) - w_) / 600, 0.0014), (G, lambda p, n: np.abs(Z(p) - 0.632), 0.0014)]))
        parts.append(skirt)
        # the flap pockets on the skirt, lying on it (they were only drawn): cream piped in gold under a violet flap
        bs = surface(skirt)
        pkp += parche(bs, (0.0, 0.0), 1, 56 * sx - 25, 56 * sx + 25, 0.665, 0.850, 0.003, 0.007, CR, G)
        pkp += parche(bs, (0.0, 0.0), 1, 56 * sx - 27, 56 * sx + 27, 0.806, 0.866, 0.0105, 0.004, DV, G)
        pkp += parche(bs, (0.0, 0.0), 1, 56 * sx - 4, 56 * sx + 4, 0.700, 0.830, 0.0105, 0.003, P)
    if pkp: parts.append(piece_object("bolsillos-faldon", pkp, 0.7, 0.0, weights_from=c.body, arms=False))
    bk = lambda p: ang(p) % 360 - 180
    # (two tails with a vent between them that opens towards the hem: the dark joggers show through it)
    vent = lambda z: 5 + 21 * ss(0.99, 0.62, z)
    for nm, ed in (("I", lambda z: (100, 180 - vent(z))), ("D", lambda z: (180 + vent(z), 260))):
        parts.append(faldon(c, dict(name=f"faldon-detras-{nm}", **{"from": ed(0.62)[0], "to": ed(0.62)[1]}, edges=ed, top=1.00, bottom=0.62, color=CR, off=0.022, flare=0.05, size=512,
                                    rules=[(P, lambda p, n: np.abs(np.abs(bk(p)) - 52) < 3.5),
                                           (P, lambda p, n: np.abs(bk(p)) < vent(Z(p)) + 5.5)],
                                    lines=[(G, lambda p, n: np.abs(np.abs(bk(p)) - vent(Z(p)) - 5.5) / 600, 0.0014), (G, lambda p, n: np.abs(Z(p) - 0.632), 0.0014)])))
    dark = lambda p: (A(p) < -8 + 14 * ss(0.92, 0.55, Z(p))) | (np.abs(A(p)) > 122)
    lp = cargo(c, dict(color=CR, trim=G, knee=K, kneeTrim=P, kneeZ=(0.43, 0.61), kneeForma=2.8, kneeDome=0.013, cut=0.25, cuff=0.24, bag=0.014,
                       rules=[(DV, lambda p, n: dark(p)), (P, lambda p, n: Z(p) < 0.285)],
                       lines=[(P, lambda p, n: np.where(Z(p) > 0.285, np.minimum(np.abs(A(p) + 8 - 14 * ss(0.92, 0.55, Z(p))), np.abs(np.abs(A(p)) - 122)) / 500, 1), 0.0026)],
                       pockets=[], flap=P))
    parts += lp
    parts.append(cinturon(c, dict(over=parts, z=1.030, color=K, buckle=G, glow=T, cross=False, maxX=0.17,
                                  pouches=[(40, 0.066, 0.100, 0.022, DV), (95, 0.064, 0.094, 0.020, CR), (-95, 0.064, 0.094, 0.020, DV), (150, 0.070, 0.094, 0.020, DV), (-150, 0.070, 0.094, 0.020, CR)], flap=G), top))
    # the tablet on the right hip: a violet holder, the glowing screen
    sk = surface([o_ for o_ in parts if o_.name.startswith("faldon-D")][0])
    hit, nr = sobre(sk, (-0.112, -0.6, 0.950), (0, 1, 0))
    if hit is None:
        hit, nr = V((-0.112, -0.17, 0.950)), V((-0.3, -0.95, 0))
    fw = V((nr.x, nr.y, 0)).normalized()
    q = V(hit) + fw * 0.010
    up = V((0, 0, 1))
    rt = up.cross(fw).normalized()
    parts.append(piece_object("tableta", [(caja(q, rt, fw, up, 0.056, 0.008, 0.080, 0.5), DV)] + marco(q + fw * 0.009, rt, fw, up, 0.056, 0.080, 0.0025, 0.006, G),
                              0.5, 0.2, weights_from=c.body, arms=False))
    parts.append(glow_object("tableta-pantalla", [(caja(q + fw * 0.010, rt, fw, up, 0.047, 0.002, 0.070, 0.3), T)], 1.6, weights_from=c.body, arms=False))
    g = guantes(c, dict(color=K, back=DV, cuffColor=K, cuff=0.056))
    g = g if isinstance(g, list) else [g]
    parts += g
    # the wrist device on each glove's cuff: a dark plate framed in gold with a lit screen
    dev, dlit = [], []
    for go in g:
        co_ = np.array([go.matrix_world @ v_.co for v_ in go.data.vertices]) if len(go.data.vertices) else np.zeros((0, 3))
        for sx in (1, -1):
            sel = co_[:, 0] * sx > 0.05 if len(co_) else np.zeros(0, bool)
            if not sel.any():
                continue
            zt_ = float(co_[sel][:, 2].max()) - 0.026
            band = sel & (np.abs(co_[:, 2] - zt_) < 0.012)
            if not band.any():
                continue
            bg = surface(go)
            at = (sx * 0.9, float(co_[band][:, 1].mean()), zt_)
            dev += pegado(bg, at, (-sx, 0, 0), 0.016, 0.021, 0.0035, DV)
            dev += pegado(bg, at, (-sx, 0, 0), 0.0185, 0.0235, 0.0022, G)
            dlit += pegado(bg, at, (-sx, 0, 0), 0.011, 0.015, 0.0012, T, lift=0.0074)
    if dev:
        parts.append(piece_object("brazal-pantalla", dev, 0.5, 0.2, weights_from=c.body, arms=True))
        if dlit: parts.append(glow_object("brazal-pantalla-luz", dlit, 1.4, weights_from=c.body, arms=True))
    parts += botas_kit(c, dict(color=CR, dark=P, panel=P, heel=P, trim=G, glow=T, collar=P, top=0.25, straps=(0.165,), strapColor=CR, tongue=38,
                               rules=[(P, lambda p, n: Z(p) > 0.225)]))
    parts += visera(c, dict(alpha=0.18, glass=0xb8f0f2, above=0.016, below=0.018, frame=0x2fb8b0, trim=0x2fb8b0, band=False, temples=True, temple=0x1d2220))
    return parts


def mecanico(c):
    """PER-001.02 Mecánico (v2): a beige work jacket with charcoal shoulders and upper chest piped in orange, orange
    bands down each side of a charcoal zip placket, a charcoal patch with the gold sprout on the chest, sleeves rolled
    to mid-forearm over charcoal cuffs, a charcoal arm patch with a light; a charcoal harness crossing on the back
    through a plate with a teal light, loops round the thighs; a black tool belt with charcoal and orange pouches;
    beige cargo joggers with an orange stripe down the outer seam, orange thigh pockets with charcoal flaps,
    charcoal knee pads rimmed in orange; orange gloves with charcoal fingers; beige, orange and charcoal boots."""
    BE, OR, K, G, T = 0xd8c4a4, 0xf0841c, 0x35373b, ORO_K, TEAL_K
    A = leg_angle
    arm = lambda p: np.abs(X(p)) > 0.19
    tor = lambda p: ~arm(p)
    # (the charcoal chest panels under the shoulders: the left one, with the sprout, comes lower)
    patch = lambda p: tor(p) & (Y(p) < 0) & (np.abs(X(p)) > 0.034) & (np.abs(X(p)) < 0.128) & (Z(p) < 1.44) & (Z(p) > np.where(X(p) > 0, 1.292, 1.352) + 0.55 * (0.128 - np.abs(X(p))))
    flank = lambda p: tor(p) & (np.abs(X(p)) > 0.136) & (Z(p) < 1.335)
    yk = lambda p: 1.470 - 1.25 * np.clip(np.abs(X(p)) - 0.075, 0, 1)        # (the charcoal shoulders' edge: from the collar's side down to the armpit)
    parts = chaqueta(c, dict(color=BE, dark=K, trim=OR, panels=("hombros", "puños", "tapeta"), hemTrim=False, shoulder=K, placket=K, zip=G, zipW=0.0016,
                             collar=BE, collarLining=OR, collarOpen=24, collarH=0.060, collarOff=0.016, neck=0x2a2a30, neckH=0.056, shoulderZ=1.408, collarZ=1.502, sleeve=1.085, cuff=K, cuffW=0.034,
                             roll=dict(h=0.046, t=0.0075, color=BE, edge=K, edgeH=0.34),
                             rules=[(K, lambda p, n: tor(p) & (Y(p) < 0) & (Z(p) > yk(p)) & (np.abs(X(p)) > 0.075)),
                                    (K, lambda p, n: patch(p)),
                                    (K, lambda p, n: flank(p)),
                                    (OR, lambda p, n: tor(p) & (Y(p) < 0) & (np.abs(X(p)) > 0.014) & (np.abs(X(p)) < 0.040)),
                                    (0xe8b020, lambda p, n: brote(p, 0.085, 1.338, 0.064, lean=40, width=0.42, hollow=0.68))],
                             lines=[(OR, lambda p, n: np.where(tor(p) & (Y(p) < 0) & (np.abs(X(p)) > 0.128), np.abs(Z(p) - yk(p)) * 0.62, 1), 0.0024),
                                    (OR, lambda p, n: np.where(tor(p) & (Y(p) < 0) & (np.abs(X(p)) > 0.034) & (np.abs(X(p)) < 0.128),
                                                               np.abs(Z(p) - np.where(X(p) > 0, 1.292, 1.352) - 0.55 * (0.128 - np.abs(X(p)))) * 0.85, 1), 0.0026),
                                    (OR, lambda p, n: np.where(tor(p) & (Y(p) < 0) & (Z(p) < 1.42) & (Z(p) > np.where(X(p) > 0, 1.345, 1.405)), np.abs(np.abs(X(p)) - 0.034), 1), 0.0022),
                                    (T, lambda p, n: np.where(tor(p) & (Z(p) < 1.335) & (np.abs(n[:, 0]) < 0.97), np.abs(np.abs(X(p)) - 0.136) / np.sqrt(np.maximum(1 - n[:, 0] ** 2, 0.02)), 1), 0.0018),
                                    (K, lambda p, n: np.where(tor(p) & (Y(p) < 0), np.abs(np.abs(X(p)) - 0.040), 1), 0.0016),
                                    (OR, lambda p, n: np.where(arm(p) & (Z(p) < 1.30) & (Z(p) > 1.06), np.abs(Y(p) + 0.035), 1), 0.0030)]))
    top = parts[0]
    seat = lambda p: (Y(p) > 0.03) & (Z(p) > 0.850) & (Z(p) < 1.005)          # (the harness's seat straps: charcoal edged in orange)
    sx_ = lambda p: 0.040 + 0.062 * ss(0.850, 0.940, Z(p))
    lp = cargo(c, dict(color=BE, trim=OR, knee=K, kneeTrim=OR, kneeZ=(0.395, 0.625), kneeA=31, kneeForma="oct", kneeChaf=1.62, kneeTaper=0.16, cut=0.27, cuff=0.24, bag=0.018,
                       rules=[(K, lambda p, n: seat(p) & (np.abs(np.abs(X(p)) - sx_(p)) < 0.011)),
                              (OR, lambda p, n: (A(p) > 22) & (A(p) < 96) & (Z(p) > 0.865) & (Z(p) < 1.00)),
                              (OR, lambda p, n: (np.abs(A(p) - 92) < 13) & (Z(p) > 0.26)),
                              (K, lambda p, n: (np.abs(A(p)) > 125) & (Z(p) > 0.53) & (Z(p) < 0.59)),
                              (K, lambda p, n: np.abs(Z(p) - 0.765) < 0.017)],
                       lines=[(OR, lambda p, n: np.where(seat(p), np.abs(np.abs(X(p)) - sx_(p) - 0.011), 1), 0.0030),
                              (K, lambda p, n: np.where(Z(p) > 0.26, np.abs(np.abs(A(p) - 92) - 13) / 500, 1), 0.0016),
                              (OR, lambda p, n: np.abs(np.abs(Z(p) - 0.765) - 0.017), 0.0014)],
                       pockets=[], flap=0xe9dcc2))
    legs = lp[0]
    parts += lp
    # (the orange cargo bags on the thighs, a dark flap, framed in dark, on the dark thigh strap)
    parts += bolsas_muslo(c, legs, [(sx, 56, 0.752, 0.060, 0.092, 0.032, OR, K, None) for sx in (1, -1)], K, glow=G)
    parts += arnes_kit(c, top, legs, dict(color=K, trim=OR, w=0.032, x=0.100, chest=False, legLoops=False, backStrap=False, plate=OR, plateEdge=K, plateZ=1.36, plateW=0.100, plateH=0.060,
                                          front=lambda sx: [(sx * 0.100, -0.12, 1.43), (sx * 0.105, -0.07, 1.46), (sx * 0.105, 0.03, 1.47), (sx * 0.095, 0.10, 1.42)],
                                          back=lambda sx: [(sx * 0.095, 0.10, 1.42), (sx * 0.030, 0.128, 1.36), (sx * 0.062, 0.124, 1.22), (sx * 0.095, 0.11, 1.10), (sx * 0.100, 0.10, 1.04)]))
    # the light bar on the back plate (the plate lies on the highest point of its area)
    bt_ = surface(top)
    ys = [h_.y for h_ in (bt_.ray_cast(V((x_, 0.6, z_)), V((0, -1, 0)))[0] for x_ in np.linspace(-0.100, 0.100, 7) for z_ in np.linspace(1.300, 1.420, 5)) if h_ is not None]
    if ys:
        parts.append(piece_object("placa-centro", [(caja(V((0, max(ys) + 0.0140, 1.352)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.078, 0.003, 0.040, 0.45), K)], 0.5, 0.0, weights_from=c.body, arms=False))
        parts.append(glow_object("placa-luz", [(caja(V((0, max(ys) + 0.0172, 1.352)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.044, 0.003, 0.010, 0.8), T)], 1.6, weights_from=c.body, arms=False))
    parts.append(cinturon(c, dict(over=parts, glowClasp=True, z=1.035, color=0x26272a, buckle=G, glow=T, cross=False, maxX=0.17,
                                  pouches=[(36, 0.070, 0.104, 0.020, 0xe2a82a), (-36, 0.070, 0.104, 0.020, K), (70, 0.088, 0.126, 0.028, K), (-70, 0.088, 0.126, 0.028, K), (126, 0.076, 0.100, 0.020, K), (-126, 0.076, 0.100, 0.020, K)], flap=OR), top))
    # two orange pockets slanting over the hips; on each upper arm the charcoal shield with the sprout
    gear, agear = [], []
    for sx in (1, -1):
        gear += parche_torso(bt_, sx * 0.072, sx * 0.130, 1.078, 1.166, 0.0012, 0.0035, OR, K, trimR=0.0013, nu=8, nv=6)
        agear += parche_brazo(c, bt_, sx, 1.262, 1.362, 44, 136, 0.0015, 0.0035, K, OR, forma=3)
        sel = (np.abs(c.co[:, 2] - 1.31) < 0.012) & (c.co[:, 0] * sx > 0.19)
        hit = sobre(bt_, (sx * 0.6, float(c.co[sel][:, 1].mean()), 1.298), (-sx, 0, 0))[0] if sel.any() else None
        if hit is not None:
            agear += brote_mesh(V(hit) + V((sx * 0.0062, 0, 0)), (0, sx, 0), (sx, 0, 0), 0.046, 0xe8b020)
    if gear: parts.append(piece_object("bolsillos-cadera", gear, 0.6, 0.0, weights_from=c.body, arms=False))
    if agear: parts.append(piece_object("parches-brazo", agear, 0.6, 0.0, weights_from=c.body, arms=True))
    g = guantes(c, dict(color=OR, back=OR, knuckles=0xe8b020, cuffColor=K, cuff=0.050, glow=T, rules=[(K, lambda p, n: (Z(p) < c.wrist_z - 0.076) & (n[:, 0] * np.sign(p[:, 0]) < 0.35)),
                                                                                              (K, lambda p, n: Z(p) < c.wrist_z - 0.102)],
                        lines=[(OR, lambda p, n: np.minimum(np.abs(Z(p) - (c.wrist_z + 0.014)), np.abs(Z(p) - (c.wrist_z + 0.047))), 0.0035)]))
    parts += g if isinstance(g, list) else [g]
    # (the cuffs: thick dark wristbands, as the sheet's wrist units)
    parts += [brazalete(c, side, c.wrist_z + 0.034, K, h=0.038, off=0.0042, t=0.0046, name="munequera") for side in ("Left", "Right")]
    parts += botas_kit(c, dict(color=BE, dark=OR, panel=OR, heel=K, trim=K, glow=T, collar=K, top=0.27, straps=(0.160, 0.215), strapColor=OR, tongue=38,
                               rules=[(K, lambda p, n: Z(p) > 0.240)]))
    parts += visera(c, dict(alpha=0.20, glass=0xb8f0f2, above=0.017, below=0.019, trim=OR, band=False, temples=True, templeR=0.0036))
    return parts


def cortar(obj, planos, quita):
    """Cut a garment's edge clean along planes (a shell cut by its vertices comes out jagged): planos = [(point,
    normal, sel(face centre) -> bool)] bisect the faces sel picks; then the faces where quita(centre) holds go."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    for co, no, sel in planos:
        fs = [f for f in bm.faces if sel(f.calc_center_median())]
        es = list({e for f in fs for e in f.edges})
        vs = list({v for f in fs for v in f.verts})
        bmesh.ops.bisect_plane(bm, geom=vs + es + fs, plane_co=V(co), plane_no=V(no).normalized())
    gone = [f for f in bm.faces if quita(f.calc_center_median())]
    bmesh.ops.delete(bm, geom=gone, context="FACES")
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def dist_borde(obj, step=0.002):
    """Distance to a garment's open edges (vectorised over points): piping all round a waistcoat's openings."""
    import bmesh
    from mathutils.kdtree import KDTree
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    pts = []
    for e in bm.edges:
        if e.is_boundary:
            a, b = e.verts[0].co, e.verts[1].co
            k = max(1, int((b - a).length / step))
            pts += [a.lerp(b, i / k) for i in range(k + 1)]
    bm.free()
    kd = KDTree(max(1, len(pts)))
    for i, q in enumerate(pts):
        kd.insert(q, i)
    kd.balance()
    return lambda p: np.array([kd.find(q)[2] for q in p]) if pts else np.ones(len(p))


def camarero(c):
    """PER-001.08 Camarero (v2): a cream shirt with pointed collar points over a violet stand and a violet placket,
    sleeves rolled below the elbow, violet armbands piped in gold; a quilted violet waistcoat piped in gold all
    round (a clean V neck, a pointed hem over the buckle, gold buttons, welt pockets, darts, the gold sprout on the
    chest and a big one on the back between curved seams); a cream half apron (the sprout panel framed in violet,
    violet pockets at the sides), cream hip pouches framed in violet and a short back panel; cream joggers with
    violet inner-thigh and back-thigh panels, a gold outer seam and a violet cuff; white gloves with dark fingers;
    white and violet high-top trainers on a teal-lit sole."""
    C, P, G, T, D = 0xe6d2b8, 0x3f2850, ORO_K, TEAL_K, 0x2a2a2e
    A = leg_angle
    arm = lambda p: np.abs(X(p)) > 0.19
    out_ = lambda p, n: n[:, 0] * np.sign(X(p)) > 0.25              # (the armband is a tab on the outer arm, not a ring)
    band = lambda p: arm(p) & (Z(p) > 1.270) & (Z(p) < 1.318)
    parts = chaqueta(c, dict(color=C, dark=P, trim=G, panels=("enrollado",), hemTrim=False, collar=C, collarOpen=18, collarH=0.032, collarZ=1.500, sleeve=1.092,
                             roll=dict(h=0.048, t=0.0075, color=tono(C, -0.05)),
                             rules=[(P, lambda p, n: band(p) & out_(p, n)),
                                    (P, lambda p, n: (np.abs(X(p)) < 0.011) & (Y(p) < 0) & (Z(p) > 1.0) & ~arm(p)),
                                    (G, lambda p, n: band(p) & (np.abs(n[:, 0]) > 0.93) & (np.abs(Z(p) - 1.294) < 0.008))],
                             lines=[(G, lambda p, n: np.where(arm(p) & out_(p, n), np.minimum(np.abs(Z(p) - 1.270), np.abs(Z(p) - 1.318)), 1), 0.0018)]))
    shirt = parts[0]
    parts.append(picos_cuello(c, shirt, C, z0=1.494, z1=1.452))
    # the waistcoat: sleeveless, built with a little more cloth at the V and the hem, then cut clean along them
    vest = camisa(c, dict(color=P, hem=1.0, loose=True, ease=0.016, vneck=1.31, vslope=2.2, armhole=0.166, neckBack=1.488, name="chaleco"))
    # (the belt goes round the waistcoat before its hem is cut, so the waistcoat's point tucks under it)
    parts.append(cinturon(c, dict(over=parts, z=1.035, color=D, buckle=G, glow=T, cross=True, maxX=0.17), vest))
    # (the hem ends over the belt, as the sheet draws it: two points either side of the centre, a notch between
    # them, rising to the sides where the shirt shows between the waistcoat and the belt)
    vtip, vs_, htip, hs_, hside, hback, hpx = 1.285, 2.2, 1.076, 0.72, 1.126, 1.088, 0.030
    hem = lambda x, y: min(hside, htip + hs_ * abs(abs(x) - hpx)) if y < 0 else hback
    front = lambda q: q.y < 0
    planos = [((0, 0, 0), (1, 0, 0), lambda q: front(q) and (q.z > 1.2 or q.z < 1.16)),
              ((0, 0, hside), (0, 0, 1), lambda q: q.z < 1.16 and front(q)),
              ((0, 0, hback), (0, 0, 1), lambda q: q.z < 1.16 and not front(q))]
    for sx in (1, -1):
        planos.append(((0, 0, vtip), (-vs_ * sx, 0, 1), lambda q, sx=sx: front(q) and q.x * sx > -0.002 and q.z > 1.2))
        planos.append(((sx * hpx, 0, htip), (-hs_ * sx, 0, 1), lambda q, sx=sx: front(q) and q.x * sx > hpx - 0.003 and q.z < 1.16 and abs(q.x) < 0.105))
        planos.append(((sx * hpx, 0, htip), (hs_ * sx, 0, 1), lambda q, sx=sx: front(q) and q.x * sx > -0.002 and q.x * sx < hpx + 0.003 and q.z < 1.16))
    cortar(vest, planos, lambda q: (front(q) and q.z > vtip + vs_ * abs(q.x) and abs(q.x) < 0.11) or q.z < hem(q.x, q.y))
    vx = lambda p: np.abs(X(p))
    edge = dist_borde(vest)
    btn = lambda p: (Y(p) < 0) & (np.hypot(X(p), ((Z(p) - 1.118) % 0.046) - 0.023) < 0.0066) & (Z(p) < 1.285) & (Z(p) > 1.118)
    welt = lambda p: (Y(p) < 0) & (vx(p) > 0.058) & (vx(p) < 0.128) & (Z(p) > 1.152) & (Z(p) < 1.168)
    xb = lambda z: 0.066 + 0.058 * ss(1.25, 1.44, z) + 0.012 * ss(1.20, 1.07, z)
    qu = lambda p: np.minimum(np.abs(((X(p) + Z(p)) / 0.014) % 1 - 0.5), np.abs(((X(p) - Z(p)) / 0.014) % 1 - 0.5))
    paint(vest, [(0x33203f, lambda p, n: qu(p) > 0.44),
                 (0x2e1c3a, lambda p, n: welt(p)),
                 (G, lambda p, n: btn(p)),
                 (0xe6d02a, lambda p, n: brote(p, 0.076, 1.372, 0.066, lean=40, width=0.42, hollow=0.70)),      # (the sheet draws the chest's in outline)
                 (0xe6d02a, lambda p, n: brote(p, 0.0, 1.352, 0.098, front=False, lean=42, width=0.36))],
          P, 0.6, size=2048, lines=[(G, lambda p, n: edge(p), 0.0030),
                                    (G, lambda p, n: np.where((Y(p) < 0) & (Z(p) < vtip), vx(p), 1), 0.0014),
                                    (G, lambda p, n: np.where(Y(p) < 0, np.abs(np.maximum(np.abs(vx(p) - 0.093) - 0.035, np.abs(Z(p) - 1.160) - 0.008)), 1), 0.0014),
                                    (G, lambda p, n: np.where((Y(p) < 0) & (Z(p) < 1.30) & (Z(p) > 1.175), np.abs(vx(p) - 0.126 + 0.010 * ss(1.30, 1.10, Z(p))), 1), 0.0016),
                                    (G, lambda p, n: np.where(Y(p) > 0, np.abs(vx(p) - xb(Z(p))), 1), 0.0022)])
    parts.append(vest)
    ocultar_bajo(shirt, vest)
    # (the violet panels as the sheet draws them: the inner thigh narrowing to a point at the inner knee; the seat
    # and the back of the thigh narrowing to the back of the knee)
    fa = lambda z: np.interp(z, [0.385, 0.425, 0.50, 0.58, 0.66, 0.88], [-95, -45, 8, 34, 48, 48])
    bo = lambda z: np.interp(z, [0.40, 0.50, 0.62, 0.80, 0.95], [179, 152, 130, 118, 108])
    lp = cargo(c, dict(color=C, trim=G, cut=0.19, cuff=0.20, bag=0.018,
                       rules=[(P, lambda p, n: (Z(p) > 0.385) & (Z(p) < 0.92) & (A(p) < fa(Z(p)))),
                              (P, lambda p, n: (Z(p) > 0.40) & (Z(p) < 0.97) & (A(p) > bo(Z(p)))),
                              (P, lambda p, n: Z(p) < 0.27)],
                       lines=[(G, lambda p, n: np.where((Z(p) > 0.385) & (Z(p) < 0.92), np.abs(A(p) - fa(Z(p))) / 500, 1), 0.0022),
                              (G, lambda p, n: np.where((Z(p) > 0.40) & (Z(p) < 0.97), np.abs(A(p) - bo(Z(p))) / 500, 1), 0.0018),
                              (G, lambda p, n: np.abs(Z(p) - 0.27), 0.0022),
                              (G, lambda p, n: np.where((Z(p) > 0.27) & (Z(p) < 0.98), np.abs(A(p) - 95) / 500, 1), 0.0016)],
                       pockets=[], flap=C))
    parts += lp
    # the half apron: cream across the front, the sprout panel framed in violet to 0.70, violet pockets at the sides
    ang = lambda p: np.degrees(np.arctan2(X(p), -Y(p)))
    aa = lambda p: np.abs(ang(p))
    side = lambda p: (aa(p) > 36) & (aa(p) < 56) & (Z(p) > 0.86) & (Z(p) < 0.975)
    front_ = faldon(c, dict(name="delantal", **{"from": -60, "to": 60}, top=1.00, bottom=0.625, color=C, off=0.030, size=1024,
                            rules=[(0x9aa83a, lambda p, n: brote(p, 0.0, 0.80, 0.060))],
                            lines=[(P, lambda p, n: np.where(Z(p) > 0.70, np.abs(aa(p) - 27) / 600, np.where(aa(p) < 27, np.abs(Z(p) - 0.70), 1)), 0.005),
                                   (G, lambda p, n: np.where(Z(p) > 0.695, np.abs(aa(p) - 30.5) / 600, np.where(aa(p) < 30.5, np.abs(Z(p) - 0.695), 1)), 0.0015),
                                   (G, lambda p, n: np.minimum(np.abs(Z(p) - 0.632), np.abs(aa(p) - 59) / 600), 0.0025)]))
    # the short back panel: cream piped in gold with violet strips at its sides
    bk = lambda p: np.abs(ang(p) % 360 - 180)
    back = faldon(c, dict(name="delantal-tras", **{"from": 140, "to": 220}, top=1.00, bottom=0.72, color=C, off=0.030, size=512,
                          rules=[(P, lambda p, n: bk(p) > 31)],
                          lines=[(G, lambda p, n: np.minimum(np.abs(Z(p) - 0.727), np.abs(bk(p) - 31) / 600), 0.0022)]))
    parts += [front_, back]
    # the apron's side pockets, lying on it: a violet pouch under its flap at the hip, a cream one below, a light on each
    ba_, apk, alit = surface(front_), [], []
    for sx in (1, -1):
        apk += parche(ba_, (0.0, 0.0), 1, 46 * sx - 11, 46 * sx + 11, 0.850, 0.965, 0.003, 0.011, P, G)
        apk += parche(ba_, (0.0, 0.0), 1, 46 * sx - 12, 46 * sx + 12, 0.925, 0.975, 0.0145, 0.004, P, G)
        apk += parche(ba_, (0.0, 0.0), 1, 46 * sx - 11, 46 * sx + 11, 0.705, 0.835, 0.003, 0.007, C, G)
        apk += parche(ba_, (0.0, 0.0), 1, 46 * sx - 12, 46 * sx + 12, 0.800, 0.840, 0.0105, 0.004, P, G)
        for z_, lift in ((0.895, 0.0150), (0.760, 0.0108)):
            d_ = V((math.sin(math.radians(46 * sx)), -math.cos(math.radians(46 * sx)), 0))
            alit += pegado(ba_, V((0, 0, z_)) + d_ * 0.6, -d_, 0.011, 0.007, 0.0012, T, lift=lift, r=0.3)
    if apk: parts.append(piece_object("bolsillos-delantal", apk, 0.7, 0.0, weights_from=c.body, arms=False))
    if alit:
        parts.append(glow_object("bolsillos-delantal-luces", alit, 1.2, weights_from=c.body, arms=False))
    # the hip pouches: cream framed in violet, a violet flap with a gold edge and teal studs
    for a0, a1 in ((62, 118), (242, 298)):
        am = lambda p, a0=a0, a1=a1: np.minimum(np.abs(ang(p) % 360 - a0), np.abs(ang(p) % 360 - a1))
        parts.append(faldon(c, dict(name="bolsa-cadera", **{"from": a0, "to": a1}, top=0.99, bottom=0.64, color=C, off=0.044, size=512,
                                    rules=[(P, lambda p, n: (am(p) < 6) | (Z(p) > 0.905) | (Z(p) < 0.660)),
                                           (T, lambda p, n: (am(p) > 9) & (am(p) < 14) & (np.abs(Z(p) - 0.685) < 0.007))],
                                    lines=[(G, lambda p, n: np.minimum(np.abs(Z(p) - 0.905), np.abs(Z(p) - 0.645)), 0.0022),
                                           (G, lambda p, n: np.where(Z(p) < 0.905, np.abs(am(p) - 6) / 600, 1), 0.0016)])))
    # (round the trousers' waist: the waistcoat's hem is cut away at the back by now)
    parts.append(cinturon(c, dict(over=parts, z=1.035, color=D, maxX=0.17, band=False, name="cinturon-bolsas",
                                  pouches=[(30, 0.050, 0.074, 0.020, D), (-30, 0.050, 0.074, 0.020, D), (160, 0.070, 0.090, 0.020, D), (-156, 0.076, 0.096, 0.024, D)], flap=G), lp[0]))
    # the order pad on the belt behind, on the right: its screen lit
    d_ = V((math.sin(math.radians(-156)), -math.cos(math.radians(-156)), 0))
    scr = pegado(surface(parts[-1]), V((0, 0.0, 0.990)) + d_ * 0.6, -d_, 0.024, 0.026, 0.0012, T, lift=0.0015, r=0.25)
    if scr: parts.append(glow_object("comandera-pantalla", scr, 1.3, weights_from=c.body, arms=False))
    g = guantes(c, dict(color=0xeeeae2, back=0xeeeae2, cuffColor=D, cuff=0.045, glow=T, rules=[(D, lambda p, n: Z(p) < c.wrist_z - 0.076)]))
    parts += [brazalete(c, side, c.wrist_z + 0.046, D, h=0.036, off=0.0016, t=0.0046, name="munequera") for side in ("Left", "Right")]
    parts += g if isinstance(g, list) else [g]
    parts += botas_kit(c, dict(color=0xf0e6d6, dark=P, trim=G, glow=T, collar=0xf0e6d6, outsole=P, bulk=0.014, soleH=0.048, top=0.20, heel=P, tongue=40, shaftOff=0.020, collarR=0.010, collarPush=0.3))
    parts += visera(c, dict(alpha=0.20, glass=0xb8f0f2, above=0.018, below=0.018))
    return parts


def electricista(c):
    """PER-001.09 Electricista solar (v2): the kit's beige jacket with bright yellow shoulders, graphite cuffs, thin
    graphite lines down the front and curved graphite bands down the back, a yellow zip, the olive sprout on the chest
    and a big one on the back; graphite braces with yellow pads on the chest and a teal meter on the right one; a
    sit harness (straps from the belt down into a V and round the thighs); beige joggers with graphite knee pads on
    a yellow crescent, yellow knee sides, a graphite band behind the knees and yellow pockets; graphite gloves with
    yellow backs; beige boots with yellow and graphite; a beige hard hat with a yellow band, brim and side lamps."""
    B, K, Y_, G, T = 0xdccfae, 0x3a3d42, 0xeec21c, ORO_K, TEAL_K
    A = leg_angle
    OL = 0x7c8c2a
    arm = lambda p: np.abs(X(p)) > 0.19
    sprout = lambda p, x0, z0, s_, front=True: brote(p, x0, z0, s_, front, lean=42, width=0.36)       # (solid, as the sheet's)
    # (the yellow of the shoulders: a strip over the shoulder's top and down the arm's outer face to the arm pad, not the
    # whole shoulder; and a yellow band outside each brace on the chest)
    of_, cr_ = brazo_fuera(c)
    outer = lambda p: of_(p) - 0.006                                               # (beyond the arm's own middle: its outer face)
    crest = lambda p: cr_(p) + 0.016                                               # (the strip along the shoulder's top)
    yel = lambda p, n: ((np.abs(X(p)) > 0.150) & (crest(p) > 0)) | (arm(p) & (outer(p) > 0) & (Z(p) > 1.300))
    yband = lambda p, n: ~arm(p) & (Y(p) < 0) & (np.abs(np.abs(X(p)) - 0.132) < 0.014) & (Z(p) > 1.300) & (Z(p) < 1.475)
    parts = chaqueta(c, dict(color=B, dark=K, trim=Y_, panels=("puños", "tapeta", "espalda", "princesa"), placket=B, zip=Y_, zipW=0.0048,
                             collar=B, collarLining=K, collarOpen=34, collarH=0.062, collarZ=1.502, neck=K, collarOff=0.012,
                             roll=dict(h=0.044, t=0.007, color=B, edge=K),
                             bandW=0.006, bandWb=0.015, xp=lambda z: 0.088 + 0.012 * ss(1.30, 1.05, z),
                             xb=lambda z: 0.046 + 0.074 * ss(1.10, 1.43, z), bandTop=1.445,
                             leaf=OL, leafFn=sprout, leafX=0.050, leafZ=1.352, leafSize=0.058, backLeaf=OL, backLeafZ=1.335, backLeafSize=0.150,
                             rules=[(Y_, yel), (Y_, yband)],
                             lines=[(K, lambda p, n: np.where(arm(p) & (Z(p) > 1.300), np.abs(outer(p)), 1), 0.0018),
                                    (K, lambda p, n: np.where(~arm(p) & (Y(p) < 0) & (Z(p) > 1.300) & (Z(p) < 1.475), np.abs(np.abs(np.abs(X(p)) - 0.132) - 0.014), 1), 0.0014)]))
    top = parts[0]
    # (behind the knee a dark band that climbs round the outside to the top of the knee pad, and under it, hugging the
    # pad's outer edge, the yellow panel)
    zb = lambda p: np.interp(A(p), [-180, -125, -95, 22, 90, 180], [0.555, 0.565, 0.60, 0.668, 0.605, 0.555])
    onb = lambda p: (A(p) > 22) | (A(p) < -95)
    ya = lambda p: 36 + 42 * np.sin(np.pi * np.clip((Z(p) - 0.425) / 0.235, 0, 1)) ** 0.8
    yin = lambda p: (A(p) > 30) & (A(p) < ya(p)) & (Z(p) > 0.425) & (Z(p) < zb(p) - 0.022)
    lp = cargo(c, dict(color=B, trim=Y_, knee=K, kneeTrim=Y_, kneeZ=(0.445, 0.615), kneeDome=0.012, kneeCrescent=Y_, bag=0.014,
                       rules=[(Y_, lambda p, n: yin(p)), (K, lambda p, n: onb(p) & (np.abs(Z(p) - zb(p)) < 0.022))],
                       lines=[(K, lambda p, n: np.where((Z(p) > 0.425) & (Z(p) < zb(p) - 0.022) & (A(p) > 22), np.abs(A(p) - ya(p)) / 500, 1), 0.0016),
                              (Y_, lambda p, n: np.where((Z(p) > 0.26) & (Z(p) < 0.54), np.abs(A(p) - 95) / 500, 1), 0.0012)],
                       ))
    legs = lp[0]
    parts += lp
    parts += bolsas_muslo(c, legs, [(sx, 74, 0.762, 0.072, 0.098, 0.032, B, B, Y_) for sx in (1, -1)], Y_, glow=T)
    parts += arnes_kit(c, top, legs, dict(color=K, trim=Y_, w=0.034, edge=0.0050, x=0.094, chest=False, backStrap=False, plate=None, loop=False,
                                          back=lambda sx: [(sx * 0.095, 0.10, 1.40), (sx * 0.110, 0.105, 1.415)],
                                          legStraps=lambda sx: [(sx * 0.125, -0.13, 1.00), (sx * 0.070, -0.14, 0.90), (sx * 0.022, -0.10, 0.815)],
                                          legStrapsBack=lambda sx: [(sx * 0.125, 0.10, 1.00), (sx * 0.085, 0.13, 0.90), (sx * 0.030, 0.10, 0.805)]))
    # the yellow pads on the chest over the braces, a teal meter on the right one
    bt = surface(top)
    pd, lit = [], []
    for sx in (1, -1):
        hit, nr = sobre(bt, (sx * 0.094, -0.6, 1.36), (0, 1, 0))
        if hit is None:
            continue
        fw = V(nr).normalized()
        up = V((0, 0, 1))
        rt = up.cross(fw).normalized()
        if sx < 0:
            # on the right brace the meter: a yellow box framed in dark with its tall lit screen, a dark holster under it
            pd.append((caja(hit + fw * 0.013 + up * 0.006, rt, fw, up, 0.034, 0.009, 0.058, 0.30), K))
            pd.append((caja(hit + fw * 0.016 + up * 0.006, rt, fw, up, 0.030, 0.009, 0.054, 0.30), Y_))
            lit.append((caja(hit + fw * 0.0255 + up * 0.012, rt, fw, up, 0.020, 0.0012, 0.034, 0.25), T))
            pd.append((caja(hit + fw * 0.0262 + up * 0.012, rt, fw, up, 0.012, 0.0010, 0.0022, 0.5), K))
            pd.append((caja(hit + fw * 0.0262 - up * 0.004, rt, fw, up, 0.012, 0.0010, 0.0022, 0.5), K))
            pd.append((caja(hit + fw * 0.012 - up * 0.108, rt, fw, up, 0.031, 0.009, 0.046, 0.35), K))
            pd.append((caja(hit + fw * 0.0165 - up * 0.078, rt, fw, up, 0.032, 0.006, 0.013, 0.5), Y_))
            pd.append((caja(hit + fw * 0.0222 - up * 0.118, rt, fw, up, 0.010, 0.0012, 0.022, 0.5), Y_))
        else:
            # on the left one a pale device with its lights, a dark pouch under it
            pd.append((caja(hit + fw * 0.012 + up * 0.046, rt, fw, up, 0.026, 0.008, 0.036, 0.35), K))
            pd.append((caja(hit + fw * 0.0145 + up * 0.046, rt, fw, up, 0.022, 0.008, 0.032, 0.35), 0xe8e0c8))
            lit.append((caja(hit + fw * 0.0232 + up * 0.058, rt, fw, up, 0.013, 0.0012, 0.007, 0.4), T))
            lit.append((caja(hit + fw * 0.0232 + up * 0.034, rt, fw, up, 0.005, 0.0012, 0.005, 0.8), T))
            pd.append((caja(hit + fw * 0.012 - up * 0.092, rt, fw, up, 0.028, 0.008, 0.036, 0.4), K))
            pd.append((caja(hit + fw * 0.0155 - up * 0.066, rt, fw, up, 0.029, 0.006, 0.011, 0.5), Y_))
    # (the yellow canister hanging from the belt at the right hip, its lit cap)
    hit = sobre(surface(legs), (-0.150, -0.6, 0.930), (0, 1, 0))[0]
    if hit is not None:
        fw, up = V((-0.5, -0.87, 0)).normalized(), V((0, 0, 1))
        rt = up.cross(fw).normalized()
        pd.append((caja(hit + fw * 0.024, rt, fw, up, 0.022, 0.022, 0.042, 0.85), Y_))
        pd.append((caja(hit + fw * 0.024 + up * 0.044, rt, fw, up, 0.019, 0.019, 0.008, 0.8), K))
        lit.append((caja(hit + fw * 0.024 + up * 0.020, rt, fw, up, 0.0235, 0.0235, 0.007, 0.85), T))
    if pd: parts.append(piece_object("almohadillas", pd, 0.5, 0.0, weights_from=c.body, arms=False))
    # an olive patch framed in dark with a light on each yellow shoulder
    agear, alit = [], []
    for sx in (1, -1):
        agear += parche_brazo(c, bt, sx, 1.258, 1.338, 46, 134, 0.0012, 0.0040, Y_, K, forma=6, trimR=0.0026)
        sel = (np.abs(c.co[:, 2] - 1.290) < 0.012) & (c.co[:, 0] * sx > 0.19)
        if sel.any():
            y0 = float(c.co[sel][:, 1].mean())
            agear += pegado(bt, (sx * 0.6, y0, 1.284), (-sx, 0, 0), 0.011, 0.014, 0.0012, 0xe8e0c8, lift=0.0056, r=0.6)
            agear += pegado(bt, (sx * 0.6, y0, 1.284), (-sx, 0, 0), 0.004, 0.008, 0.0012, 0x3f5a2a, lift=0.0066, r=0.9)
            alit += pegado(bt, (sx * 0.6, y0 + 0.022, 1.322), (-sx, 0, 0), 0.004, 0.004, 0.0012, T, lift=0.0058, r=0.9)
    if agear: parts.append(piece_object("parches-brazo", agear, 0.6, 0.0, weights_from=c.body, arms=True))
    if alit:
        parts.append(glow_object("parches-brazo-luces", alit, 1.4, weights_from=c.body, arms=True))
    if lit: parts.append(glow_object("medidor", lit, 1.6, weights_from=c.body, arms=False))
    parts.append(cinturon(c, dict(over=parts, flapColor=K, pouchEdge=G, clasp=T, z=1.04, color=0x26282c, buckle=G, glow=T, cross=True, maxX=0.17,
                                  pouches=[(50, 0.074, 0.100, 0.020, Y_), (-50, 0.074, 0.100, 0.020, Y_), (88, 0.058, 0.094, 0.020, K), (-88, 0.058, 0.094, 0.020, K), (135, 0.080, 0.100, 0.020, Y_), (-135, 0.080, 0.100, 0.020, Y_)], flap=K), top))
    g = guantes(c, dict(color=K, back=Y_, backTo=0.080, backN=0.05, cuffColor=K, cuff=0.082, glow=T, off=0.0035))
    parts += g if isinstance(g, list) else [g]
    parts += botas_kit(c, dict(color=B, dark=K, trim=Y_, glow=T, collar=K, panel=Y_, heel=Y_))
    parts += visera(c, dict(alpha=0.22, glass=0x9fe8ea, above=0.016, below=0.018, trim=Y_, band=False, temples=True))
    hat = casco(c, dict(color=B, color2=Y_, rimFront=1.712, rimBack=1.665, brim=0.024, ala=0.011, droop=0.004, alaColor=Y_, off=0.024, cups=None, glow=None, visor=None,
                        rules=[(Y_, lambda p, n: Z(p) < 1.722 + 0.0 * X(p)),
                               (Y_, lambda p, n: (np.abs(X(p)) < 0.016) & (Z(p) > 1.79)),
                               (Y_, lambda p, n: (Y(p) < -0.06) & (np.abs(X(p)) < 0.030) & (Z(p) > 1.728) & (Z(p) < 1.786)),
                               (0xf2ead2, lambda p, n: (Y(p) < -0.06) & (np.abs(X(p)) < 0.022) & (Z(p) > 1.735) & (Z(p) < 1.779)),
                               (0x7f9a30, lambda p, n: (Y(p) < -0.06) & brote(p, 0.0, 1.750, 0.024))],
                        lines=[(K, lambda p, n: np.abs(Z(p) - 1.722), 0.0018),
                               (0xb4a888, lambda p, n: np.where(Z(p) > 1.74, np.abs(np.abs(X(p)) - 0.040), 1), 0.0022)]))
    for v in hat[0].data.vertices:                             # (a taller, rounder crown, as in the sheet)
        if v.co.z > 1.75:
            v.co.z += 0.55 * (v.co.z - 1.75)
    hat[0].data.update()
    parts += hat
    # the lamps on the helmet's sides (a yellow ring round a teal light)
    hs = surface(hat[0])
    lp_, ll_ = [], []
    for sx in (1, -1):
        hit, nr = sobre(hs, (sx * 0.6, -0.01, 1.745), (-sx, 0, 0))
        if hit is not None:
            fw = V((sx, 0, 0))
            up = V((0, 0, 1))
            lp_.append((caja(hit + fw * 0.010, up.cross(fw), fw, up, 0.020, 0.012, 0.020, 0.95), Y_))
            ll_.append((caja(hit + fw * 0.022, up.cross(fw), fw, up, 0.012, 0.002, 0.012, 0.95), T))
    # the lamp module behind, on the yellow band
    lp_ += pegado(hs, (0, 0.6, 1.700), (0, -1, 0), 0.026, 0.013, 0.007, K, r=0.35)
    ll_ += pegado(hs, (0, 0.6, 1.700), (0, -1, 0), 0.015, 0.005, 0.001, T, lift=0.0145)
    if lp_: parts.append(piece_object("casco-lamparas", lp_, 0.4, 0.2, joint="Head"))
    if ll_: parts.append(glow_object("casco-luces", ll_, 2.0, joint="Head"))
    return parts


def buceo(c):
    """PER-001.11 Buceo (v2): a charcoal wetsuit to the wrists and ankles with petrol-teal panels (the outer arms, the
    torso's sides, curved panels from the hips round to the front of the knees, the outer calves) piped in gold, a
    gold zip from the collar down, the gold sprout on the chest, teal knee pads with gold rims; a rebreather on the
    back (a dark shell, two gold canisters, teal light strips and the sprout) on dark shoulder straps; a belt with
    gold pouches, a knife strapped to the right thigh, black gloves with gold cuffs, dive boots with gold straps."""
    K, T, G = 0x1d2023, 0x1f7682, ORO_K
    A = leg_angle
    suit = ajustado(c, dict(color=K, neck=1.505, neckBack=1.535, sleeves=True, legHem=0.215, off=0.003, name="traje", rough=0.55))
    arm = lambda p: np.abs(X(p)) > 0.19
    # (the arm's outer face: beyond the arm's own middle at each height; by the normals its edge came out ragged)
    of_ = brazo_fuera(c, c.wrist_z)[0]
    od = lambda p: of_(p) + 0.004
    out = lambda p, n: od(p) > 0
    leg = lambda p: (Z(p) < 0.98) & ~arm(p)
    # (the torso's teal is a band curving from the shoulder strap out and down the side, not a filled side; the
    # thigh's and the calf's panels taper to a point instead of ending in a level cut)
    sx_ = lambda z: 0.072 + 0.072 * ss(1.06, 1.37, z)
    sw_ = lambda z: 0.004 + 0.036 * np.sin(np.pi * np.clip((z - 1.04) / 0.36, 0, 1)) ** 0.7
    a0 = lambda z: -25 + 60 * ss(0.56, 0.98, z)                          # the thigh panel's inner edge, round from the hip
    a1 = lambda z: 150 - 62 * ss(0.84, 0.56, z)                          # its back edge, closing in to the side of the knee
    ca = lambda z: 70 * np.sqrt(np.clip(1 - ((z - 0.36) / 0.115) ** 2, 0, 1))
    # (behind, a teal band sweeping from the outside of the hip to the inside of the back of the knee)
    Ab = lambda p: A(p) % 360
    bc = lambda z: 150 + 55 * ss(0.86, 0.54, z)
    bw = lambda z: 4 + 10 * np.sin(np.pi * np.clip((z - 0.52) / 0.36, 0, 1))
    bz = lambda p: leg(p) & (Z(p) > 0.52) & (Z(p) < 0.88)
    R = [(T, lambda p, n: arm(p) & out(p, n) & (Z(p) > c.wrist_z + 0.02)),
         (T, lambda p, n: bz(p) & (np.abs(Ab(p) - bc(Z(p))) < bw(Z(p)))),
         (T, lambda p, n: ~arm(p) & (Z(p) > 1.04) & (Z(p) < 1.40) & (np.abs(X(p)) > sx_(Z(p))) & (np.abs(X(p)) < sx_(Z(p)) + sw_(Z(p)))),
         (T, lambda p, n: leg(p) & (Z(p) > 0.56) & (A(p) > a0(Z(p))) & (A(p) < a1(Z(p)))),
         (T, lambda p, n: leg(p) & (Z(p) > 0.245) & (Z(p) < 0.475) & (np.abs(A(p) - 116) < ca(Z(p)))),
         (G, lambda p, n: ~arm(p) & brote(p, 0.065, 1.335, 0.050)),
         (G, lambda p, n: ~arm(p) & (Y(p) < 0) & (((np.abs(X(p) + 0.064) < 0.021) & (np.abs(Z(p) - 1.347) < 0.0032)) | ((np.abs(X(p) + 0.064) < 0.0045) & (np.abs(Z(p) - 1.347) < 0.012))))]
    L = [(G, lambda p, n: np.where(~arm(p) & (Y(p) < 0) & (Z(p) > 0.86), np.abs(X(p)), 1), 0.0028),
         (G, lambda p, n: np.where(~arm(p) & (Z(p) > 1.04) & (Z(p) < 1.40), np.minimum(np.abs(np.abs(X(p)) - sx_(Z(p))), np.abs(np.abs(X(p)) - sx_(Z(p)) - sw_(Z(p)))), 1), 0.0022),
         (G, lambda p, n: np.where(leg(p) & (Z(p) > 0.56), np.minimum(np.abs(A(p) - a0(Z(p))), np.abs(A(p) - a1(Z(p)))) / 500, 1), 0.0028),
         (G, lambda p, n: np.where(leg(p) & (Z(p) > 0.245) & (Z(p) < 0.475), np.abs(np.abs(A(p) - 116) - ca(Z(p))) / 500, 1), 0.0025),
         (G, lambda p, n: np.where(bz(p) & ((Ab(p) > a1(Z(p)) + 3) | (Z(p) < 0.80)), np.abs(np.abs(Ab(p) - bc(Z(p))) - bw(Z(p))) / 500, 1), 0.0022),
         (G, lambda p, n: np.where(arm(p) & (Z(p) > c.wrist_z + 0.02), np.abs(od(p)), 1), 0.0022)]
    paint(suit, R, K, 0.55, size=1024, lines=L)
    parts = [suit, cuello(c, T, h=0.044, z=1.515, off=0.006, trim=G, garment=suit, abierto=14, forro=K)]
    bsu, kp = surface(suit), []
    for sx in (1, -1):                                  # (teal pads, a rounded oblong rimmed in gold, as the sheet)
        sel = (np.abs(c.co[:, 2] - 0.535) < 0.012) & (c.co[:, 0] * sx > 0.02) & (pr.arm_weight(c.W) < 0.2)
        cx, cy = float(c.co[sel][:, 0].mean()), float(c.co[sel][:, 1].mean())
        kp += parche(bsu, (cx, cy), sx, -41, 41, 0.452, 0.620, 0.002, 0.004, T, G, nu=14, nv=14, forma=2.0, dome=0.009, trimR=0.0032)
    if kp: parts.append(piece_object("rodilleras", kp, 0.4, 0.0, weights_from=c.body, arms=False))
    bt = surface(suit)
    # the shoulder straps down the chest and over to the rebreather
    pcs = []
    for sx in (1, -1):
        pcs += correa(bt, [(sx * 0.090, -0.15, 1.25), (sx * 0.098, -0.13, 1.38), (sx * 0.105, -0.06, 1.47), (sx * 0.105, 0.04, 1.47), (sx * 0.09, 0.10, 1.40)], 0.032, 0x15171a, G)
        hit = sobre(bt, (sx * 0.090, -0.6, 1.27), (0, 1, 0))[0]
        if hit is not None:
            pcs += hebilla(hit + V((0, -0.0075, 0)), (0, -1, 0), G, 0.016, 0.012, frame=0x15171a)
    # the rebreather: a dark shell high on the back, two gold canisters at its shoulders and two at its foot, teal
    # light strips down its middle and the gold sprout between them
    hit = bt.ray_cast(V((0, 0.6, 1.28)), V((0, -1, 0)))[0]
    py = (hit.y if hit is not None else 0.11) + 0.044
    pcs.append((caja(V((0, py, 1.280)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.076, 0.042, 0.152, 0.35), 0x16181b))
    for sx in (1, -1):
        pcs.append((caja(V((sx * 0.040, py + 0.030, 1.385)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.035, 0.028, 0.064, 0.95), G))       # the gas canisters
        pcs.append((caja(V((sx * 0.040, py + 0.054, 1.400)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.013, 0.006, 0.026, 0.9), 0xf2d77a))   # (their shine)
        pcs.append((caja(V((sx * 0.050, py + 0.024, 1.150)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.028, 0.024, 0.032, 0.95), G))
        pcs.append((caja(V((sx * 0.050, py + 0.046, 1.150)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.012, 0.004, 0.014, 0.9), 0x16181b))
    v_, f_ = pr.tube([V((0.044, py, 1.43)), V((0.038, py, 1.462)), V((0, py, 1.478)), V((-0.038, py, 1.462)), V((-0.044, py, 1.43))], 0.007, 8)
    pcs.append(((v_, f_), 0x16181b))                                                                                                  # (the handle)
    pcs += brote_mesh(V((0, py + 0.043, 1.262)), (1, 0, 0), (0, 1, 0), 0.042, G)
    pcs.append((caja(V((0, py + 0.040, 1.172)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.020, 0.004, 0.010, 0.5), T))
    # (the gold sprout on each upper arm)
    emb = []
    for sx in (1, -1):
        sel = (np.abs(c.co[:, 2] - 1.355) < 0.012) & (c.co[:, 0] * sx > 0.19)
        hit = sobre(bt, (sx * 0.6, float(c.co[sel][:, 1].mean()), 1.355), (-sx, 0, 0))[0] if sel.any() else None
        if hit is not None:
            fw_ = V((sx, 0, 0))
            emb += parche_brazo(c, bt, sx, 1.300, 1.425, 36, 144, 0.0012, 0.0034, T, G, forma=2.2, dome=0.006, trimR=0.0026, nu=12, nv=12)
            emb += brote_mesh(hit + fw_ * 0.0125, V((0, 0, 1)).cross(fw_), fw_, 0.034, G)
    if emb: parts.append(piece_object("emblemas-brazo", emb, 0.4, 0.3, weights_from=c.body, arms=True))
    if pcs: parts.append(piece_object("recirculador", pcs, 0.4, 0.3, weights_from=c.body, arms=False))
    lit = [(caja(V((sx * 0.079, py + 0.012, 1.275)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.006, 0.010, 0.085, 0.9), TEAL_K) for sx in (1, -1)]
    if lit: parts.append(glow_object("recirculador-luces", lit, 2.0, weights_from=c.body, arms=False))
    parts.append(cinturon(c, dict(over=parts, pouchEdge=None, clasp=TEAL_K, z=1.035, color=0x15171a, buckle=G, glow=TEAL_K, cross=False, buckleK=1.15, maxX=0.17,
                                  pouches=[(50, 0.064, 0.090, 0.020, G), (-50, 0.064, 0.090, 0.020, G), (95, 0.060, 0.088, 0.020, 0x15171a), (-95, 0.060, 0.088, 0.020, 0x15171a), (142, 0.070, 0.090, 0.020, G), (-142, 0.070, 0.090, 0.020, G)],
                                  flap=0x15171a), suit))
    # the knife on the right thigh: a dark sheath on two gold straps
    sel = (np.abs(c.co[:, 2] - 0.74) < 0.01) & (c.co[:, 0] < -0.02) & (pr.arm_weight(c.W) < 0.2)
    cx, cy = float(c.co[sel][:, 0].mean()), float(c.co[sel][:, 1].mean())
    kn = []
    for zz in (0.79, 0.69):
        ring = [V((cx + 0.105 * math.sin(a), cy - 0.105 * math.cos(a), zz)) for a in np.linspace(0, 2 * math.pi, 33)]
        kn += correa(bt, ring, 0.020, 0x15171a, G, off=0.003, thick=0.003)       # (dark straps piped in gold: they read as gold hoops)
    hit, nr = sobre(bt, (cx - 0.35, cy - 0.35, 0.74), (1, 1, 0))
    if hit is not None:
        fw = V(nr).normalized()
        up = V((0, 0, 1))
        rt = up.cross(fw).normalized()
        kn.append((caja(hit + fw * 0.016, rt, fw, up, 0.020, 0.012, 0.075, 0.5), 0x15171a))
        kn.append((caja(hit + fw * 0.020 + up * 0.095, rt, fw, up, 0.010, 0.010, 0.028, 0.6), G))
    if kn: parts.append(piece_object("cuchillo", kn, 0.4, 0.3, weights_from=c.body, arms=False))
    g = guantes(c, dict(color=0x15171a, cuffColor=G, cuff=0.055, glow=TEAL_K, off=0.0055, lines=[(TEAL_K, lambda p, n: np.abs(Z(p) - c.wrist_z - 0.030), 0.0018)]))
    parts += g if isinstance(g, list) else [g]
    # (the cuffs are thick gold bracelets)
    parts += [brazalete(c, side, c.wrist_z + 0.036, G, h=0.034, off=0.0078, t=0.0045, name="brazal") for side in ("Left", "Right")]
    parts += botas_kit(c, dict(color=0xdfe6e4, dark=0x15171a, trim=G, glow=TEAL_K, tongue=0, top=0.235, straps=(0.165, 0.205), strapColor=G, panel=T,
                               outsole=0x15171a, footSide=0.010))
    parts += visera(c, dict(alto=0.030, frame=0x1f8f96))
    parts += visera(c, dict(alpha=0.18, glass=0xb8f0f2, above=0.011, below=0.018, trim=T, band=False, suf="-gafas"))
    return parts


BEIGE_K, ORO_K, TEAL_K = 0xdccfae, 0xe2b62a, 0x3fd8d0


def glow_object(name, pieces, strength=2.0, weights_from=None, joint=None, arms=None):
    """Pieces that light up (the kit's teal lights): one palette mesh whose colour is also its emission."""
    o = piece_object(name, pieces, 0.3, 0.0, weights_from=weights_from, joint=joint, arms=arms)
    nt = o.data.materials[0].node_tree
    b = nt.nodes["Principled BSDF"]
    tex = [n for n in nt.nodes if n.type == "TEX_IMAGE"][0]
    nt.links.new(tex.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = strength
    return o


def brote(p, x0, z0, s, front=True, lean=52, width=0.42, hollow=0.0):
    """The sanctuary's sprout: an upright leaf between two leaning ones, on the front or back of a garment.
    hollow: leave the inside of each leaf in the cloth's colour (the sheets' outlined sprouts), 0..1 of its size."""
    k = 0.36 * lean / 52
    def una(sz, wd):
        return (hoja_t(p, x0, z0 + 0.30 * s, 0.62 * s * sz, 0, front, width=wd) | hoja_t(p, x0 + k * s, z0, 0.50 * s * sz, lean, front, width=wd)
                | hoja_t(p, x0 - k * s, z0, 0.50 * s * sz, -lean, front, width=wd))
    m = una(1.0, width)
    if hollow:
        m &= ~una(hollow, width * hollow * 0.85)
    return m


def sobre(bvh, at, toward, reach=1.0):
    """The surface point (and its normal) seen from `at` looking along `toward`."""
    hit, nr = bvh.ray_cast(V(at), V(toward).normalized(), reach)[:2]
    return hit, nr


def caja(at, right, front, up, w, d, h, r=0.4):
    """A rounded box of half-sizes (w, d, h) at `at` with axes right/front/up."""
    return oriented(rounded_box((0, 0, 0), w, d, h, r), at, right, front, up)


def marco(at, right, front, up, w, h, t, d, color):
    """A thin frame (four bars) round a w×h face: a piping edge on a pocket, a plate or a pad."""
    right, up = V(right), V(up)
    return [(caja(V(at) + up * (sg * h), right, front, up, w + t, d, t, 0.6), color) for sg in (1, -1)] + \
           [(caja(V(at) + right * (sg * w), right, front, up, t, d, h, 0.6), color) for sg in (1, -1)]


def chaqueta(c, o):
    """The kit's jacket: fitted, to the hips, a stand collar, sleeves rolled above the elbow (a dark cuff band, or a
    plain roll); panels (dark shoulders, dark sides out from the harness line front and back, a placket with the zip,
    optional princess bands) with piping on every edge, the leaf on the left chest and on the back, arm pockets."""
    base, dark, trim = o["color"], o["dark"], o["trim"]
    sl, hem = o.get("sleeve", 1.06), o.get("hem", 1.0)
    top = camisa(c, dict(color=base, sleeve=sl, hem=hem, ease=o.get("ease", 0.007), neckFront=1.475, neckBack=1.52, crease=0.5, rough=0.8,
                         name="chaqueta", loose=o.get("loose", False)))
    arm = lambda p: np.abs(X(p)) > 0.19
    tor = lambda p: ~arm(p)
    # the sleeve's end: the plane of each opening (the arm hangs out, so the hem need not be level); cuffd(p) is how
    # far up the sleeve a point is from it
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(top.data)
    rims = {1: [], -1: []}
    for v in bm.verts:
        if v.is_boundary and abs(v.co.x) > 0.20 and abs(v.co.z - hem) > 0.03:
            rims[1 if v.co.x > 0 else -1].append(np.array(v.co))
    bm.free()
    planes = {}
    for sx, pts in rims.items():
        if len(pts) < 4:
            continue
        P = np.array(pts)
        cen = P.mean(0)
        nrm = np.linalg.svd(P - cen)[2][2]
        if nrm[2] < 0:
            nrm = -nrm
        planes[sx] = (cen, nrm)

    def cuffd(p):
        out = np.full(len(p), 9.0)
        for sx, (cen, nrm) in planes.items():
            k = (np.sign(X(p)) == sx) & (np.abs(X(p)) > 0.17)
            out[k] = (p[k] - cen) @ nrm
        return out
    lxf, lxb = o.get("ladosX", (0.112, 0.094))
    lx = lambda p: np.where(Y(p) < 0, lxf, lxb)
    xp = o.get("xp", lambda z: 0.100 - 0.022 * ss(1.42, 1.22, z) + 0.004 * ss(1.15, 1.0, z))     # the front band's line
    xb = o.get("xb", lambda z: 0.105 - 0.035 * ss(1.40, 1.15, z) + 0.010 * ss(1.12, 0.98, z))    # the back band's line
    bw = o.get("bandW", 0.017)
    pan = o.get("panels", ("hombros", "puños", "lados", "tapeta", "canesu"))
    R, L = [], []
    if "lados" in pan:
        # the dark sides: out from the harness line to under the arms, front and back
        lz = o.get("ladosZ", 1.50)
        if lxf >= 0.13:
            # a side panel that starts near the flank: the flank is side whatever the torso's width (a narrow waist never
            # reaches the line, and with the arm up it showed light), and the piping keeps its width where the cloth turns
            # to the side instead of spreading over the flank
            flank = lambda p, n: (np.abs(n[:, 0]) > 0.86) & (Z(p) < 1.36) & (np.abs(X(p)) > lx(p) - 0.05)
            R.append((dark, lambda p, n: tor(p) & ((np.abs(X(p)) > lx(p)) | flank(p, n)) & (Z(p) < lz)))
            L.append((trim, lambda p, n: np.where(tor(p) & (Z(p) < lz), np.abs(np.abs(X(p)) - lx(p)) / np.sqrt(np.clip(1 - n[:, 0] ** 2, 0.03, 1)), 1), 0.0025))
        else:
            R.append((dark, lambda p, n: tor(p) & (np.abs(X(p)) > lx(p)) & (Z(p) < lz)))
            L.append((trim, lambda p, n: np.where(tor(p) & (Z(p) < lz), np.abs(np.abs(X(p)) - lx(p)), 1), 0.0025))
    if "princesa" in pan:
        ftop = o.get("bandTopF", 9.0)                   # (the front bands can start low too, at the armholes)
        R.append((dark, lambda p, n: tor(p) & (Y(p) < 0) & (Z(p) < ftop) & (np.abs(np.abs(X(p)) - xp(Z(p))) < bw)))
        L.append((trim, lambda p, n: np.where(tor(p) & (Y(p) < 0) & (Z(p) < ftop), np.abs(np.abs(np.abs(X(p)) - xp(Z(p))) - bw), 1), 0.0025))
    if "espalda" in pan:
        bwb = o.get("bandWb", bw)
        btop = o.get("bandTop", 9.0)                    # (the back bands can start low, at the armholes)
        R.append((dark, lambda p, n: tor(p) & (Y(p) > 0) & (Z(p) < btop) & (np.abs(np.abs(X(p)) - xb(Z(p))) < bwb)))
        L.append((trim, lambda p, n: np.where(tor(p) & (Y(p) > 0) & (Z(p) < btop), np.abs(np.abs(np.abs(X(p)) - xb(Z(p))) - bwb), 1), 0.0025))
    if "canesu" in pan:
        R.append((dark, lambda p, n: tor(p) & (Y(p) > 0.02) & (Z(p) > 1.45)))
        L.append((trim, lambda p, n: np.where(tor(p) & (Y(p) > 0.02), np.abs(Z(p) - 1.45), 1), 0.0025))
    if "hombros" in pan:
        R.append((o.get("shoulder", dark), lambda p, n: (np.abs(X(p)) > 0.165) & (Z(p) > o.get("shoulderZ", 1.315) + 0.05 * ss(0.19, 0.16, np.abs(X(p))))))
        L.append((trim, lambda p, n: np.where(np.abs(X(p)) > 0.165, np.abs(Z(p) - o.get("shoulderZ", 1.315) - 0.05 * ss(0.19, 0.16, np.abs(X(p)))), 1), 0.0025))
    if "tapeta" in pan:
        pw_ = o.get("placketW", 0.014)
        R.append((o.get("placket", dark), lambda p, n: tor(p) & (Y(p) < 0) & (np.abs(X(p)) < pw_)))
        L.append((trim, lambda p, n: np.where(tor(p) & (Y(p) < 0), np.abs(np.abs(X(p)) - pw_), 1), 0.0022))
        L.append((o.get("zip", 0x1a1a1a), lambda p, n: np.where(tor(p) & (Y(p) < 0), np.abs(X(p)), 1), o.get("zipW", 0.0012)))
    if "puños" in pan:
        cw = o.get("cuffW", 0.040)
        R.append((o.get("cuff", dark), lambda p, n: cuffd(p) < cw))
        L.append((trim, lambda p, n: np.minimum(np.abs(cuffd(p) - cw), np.abs(cuffd(p) - 0.003)), 0.0022))
        L.append((o.get("fold", 0xa89c80), lambda p, n: np.abs(cuffd(p) - cw - 0.028), 0.0016))       # (the roll's fold)
    if "enrollado" in pan:
        # a plain rolled cuff: the roll's two folds
        L.append((o.get("fold", 0xa89c80), lambda p, n: np.minimum(np.abs(cuffd(p) - 0.004), np.abs(cuffd(p) - 0.036)), 0.0018))
        L.append((o.get("fold", 0xa89c80), lambda p, n: np.abs(cuffd(p) - 0.040), 0.0012))
    if o.get("hemTrim", True):
        L.append((trim, lambda p, n: np.where(tor(p), np.abs(Z(p) - hem - 0.008), 1), 0.0025))
    if o.get("leaf"):
        R.append((o["leaf"], lambda p, n: tor(p) & o.get("leafFn", brote)(p, o.get("leafX", 0.052), o.get("leafZ", 1.335), o.get("leafSize", 0.062))))
    if o.get("backLeaf"):
        R.append((o["backLeaf"], lambda p, n: tor(p) & o.get("leafFn", brote)(p, 0.0, o.get("backLeafZ", 1.27), o.get("backLeafSize", 0.085), front=False)))
    R += o.get("rules", [])
    L += o.get("lines", [])
    if o.get("prep"):
        # (shape the jacket before it is painted, e.g. cut it open: its own panels and piping come back)
        r_, l_ = o["prep"](top)
        R += r_
        L += l_
    paint(top, R, base, 0.8, size=o.get("size", 1024), lines=L)
    parts = [top]
    if o.get("roll"):
        # the sleeve's roll as a piece with its own thickness (the sheets' turned-up cuffs stand out from the sleeve):
        # a band up the sleeve from its opening, following the sleeve's own girth
        ro = o["roll"]
        rh_, rt_ = ro.get("h", 0.048), ro.get("t", 0.007)
        bt = surface(top)
        pcs = []
        for sx, pts in rims.items():
            if sx not in planes:
                continue
            cen, nrm = planes[sx]
            P = np.array(pts)
            e1 = np.cross(nrm, (0.0, 1.0, 0.0))
            e1 /= np.linalg.norm(e1)
            e2 = np.cross(nrm, e1)
            rim_r = float(np.hypot((P - cen) @ e1, (P - cen) @ e2).mean())
            # (a tube of one girth, the sleeve's a little above its opening: a sleeve widens fast up the arm, and a
            # roll that followed it flared like a funnel)
            prof = [(-0.006, 0.004), (0.0, -0.003), (rt_, 0.0), (rt_ + 0.0012, rh_ * ro.get("edgeH", 0.26)), (rt_ + 0.0018, rh_ * 0.55), (rt_, rh_), (-0.003, rh_ + 0.004)]
            n_, m = 28, len(prof)
            rr = []
            for i in range(n_):
                th = 2 * math.pi * i / n_
                d = e1 * math.cos(th) + e2 * math.sin(th)
                q = cen + nrm * (rh_ * ro.get("at", 0.45))
                hit = bt.ray_cast(V(q + d * 0.25), V(-d), 0.25)
                rr.append(min(rim_r + 0.022, max(rim_r, (0.25 - hit[3]) if hit[0] is not None else rim_r)))
            rr = np.array(rr)
            for _ in range(3):
                rr = (np.roll(rr, 1) + 2 * rr + np.roll(rr, -1)) / 4
            v, f = [], []
            for i in range(n_):
                th = 2 * math.pi * i / n_
                d = e1 * math.cos(th) + e2 * math.sin(th)
                for o_, h_ in prof:
                    v.append(V(cen + nrm * h_ + d * (rr[i] + o_)))
            # (its lower band can be another colour: the sleeve's dark hem turned up)
            low = 3 if ro.get("edge") is not None else 0
            for j0, j1, col_ in ((0, low, ro.get("edge")), (low, m - 1, ro.get("color", base))):
                f = [(i * m + j, (i + 1) % n_ * m + j, (i + 1) % n_ * m + j + 1, i * m + j + 1) for i in range(n_) for j in range(j0, j1)]
                if f:
                    used = sorted({k for q in f for k in q})
                    ix = {k: n2 for n2, k in enumerate(used)}
                    pcs.append((([v[k] for k in used], [tuple(ix[k] for k in q) for q in f]), col_))
            if ro.get("trim") is not None:
                pcs.append((pr.tube([v[i * m + 5] for i in range(n_)] + [v[5]], 0.0016, 5), ro["trim"]))
        if pcs: parts.append(piece_object("vueltas-manga", pcs, 0.8, 0.0, weights_from=c.body, arms=True))
    if o.get("collar", dark) is not False:
        parts.append(cuello(c, o.get("collar", dark), h=o.get("collarH", 0.050), z=o.get("collarZ", 1.503), trim=trim, garment=top, abierto=o.get("collarOpen", 0.0), forro=o.get("collarLining"),
                            trimR=o.get("collarTrimR", 0.0022), off=o.get("collarOff", 0.008), base=o.get("collarBase")))
    if o.get("neck"):
        # (the layer under the jacket, seen in the collar's opening: a close dark neck)
        parts.append(cuello(c, o["neck"], h=o.get("neckH", 0.052), z=o.get("collarZ", 1.503), off=0.0035, name="cuello-interior", garment=top))
    if o.get("armPocket"):
        # the pockets on the upper arms: a dark flap pocket framed in the trim, a light on it
        ap = o["armPocket"]
        bt = surface(top)
        pcs, lit = [], []
        for sx in (1, -1):
            z0 = ap.get("z", 1.345)
            sel = (np.abs(c.co[:, 2] - z0) < 0.01) & (c.co[:, 0] * sx > 0.19)
            y0 = float(c.co[sel][:, 1].mean()) if sel.any() else 0.0
            hit, nr = sobre(bt, (sx * 0.6, y0, z0), (-sx, 0, 0))
            if hit is None:
                continue
            fw = V((sx, 0, 0))
            up = V((0, 0, 1))
            rt = up.cross(fw)
            q = hit + fw * 0.010
            w, h = ap.get("w", 0.028), ap.get("h", 0.056)
            pcs.append((caja(q, rt, fw, up, w, 0.008, h, 0.5), ap.get("color", dark)))
            pcs += marco(q + fw * 0.003, rt, fw, up, w, h, 0.0025, 0.007, trim)
            if ap.get("glow"):
                lit.append((caja(q + fw * 0.009 - up * (h * 0.45), rt, fw, up, 0.010, 0.003, 0.006, 0.8), ap["glow"]))
        if pcs: parts.append(piece_object("bolsillos-brazo", pcs, 0.6, 0.0, weights_from=c.body, arms=True))
        if lit:
            parts.append(glow_object("luces-brazo", lit, weights_from=c.body, arms=True))
    return parts


def parche(bvh, cen, sx, a0, a1, z0, z1, off, thick, color, trim=None, nu=10, nv=10, forma=None, dome=0.0, trimR=0.0017, chaf=1.5, taper=0.0):
    """A patch lying on a leg (a pocket, a flap, a pad): a thin slab over the cloth between the angles a0..a1 (0 front,
    90 out, round the leg's centre `cen`) and the heights z0..z1, `off` over the surface, piped round its edge.
    forma: round its corners into a superellipse of that power (4: a rounded oblong, as the sheets' knee pads), or
    "oct" to cut them (chaf: 2 = a square, 1 = a diamond); taper: narrower towards its bottom (negative: its top);
    dome: how much more its middle stands off (a padded pad)."""
    cx, cy = cen
    G, D = [], []
    for i in range(nu + 1):
        col, dcol = [], []
        for j in range(nv + 1):
            u, w = -1 + 2 * i / nu, -1 + 2 * j / nv
            if forma == "oct":
                # (cut corners: the sheets' angular pads)
                k = min(1.0, chaf / (abs(u) + abs(w))) if (u or w) else 1.0
                u, w = u * k, w * k
            elif forma and (u or w):
                k = max(abs(u), abs(w)) / (abs(u) ** forma + abs(w) ** forma) ** (1 / forma)
                u, w = u * k, w * k
            if taper:
                u *= 1 - taper * max(0.0, -w if taper > 0 else w) * (1 if taper > 0 else -1)
            a = math.radians((a0 + a1) / 2 + u * (a1 - a0) / 2)
            fw = V((sx * math.sin(a), -math.cos(a), 0))
            z = (z0 + z1) / 2 + w * (z1 - z0) / 2
            hit, nr = sobre(bvh, V((cx, cy, z)) + fw * 0.5, -fw)
            if hit is None:
                hit, nr = V((cx, cy, z)) + fw * 0.09, fw
            col.append((V(hit), V(nr).normalized()))
            dcol.append(dome * (1 - min(1.0, (u * u + w * w) ** 1.5)))
        G.append(col)
        D.append(dcol)
    v, f = [], []
    idx = lambda i, j, k: (i * (nv + 1) + j) * 2 + k
    for i in range(nu + 1):
        for j in range(nv + 1):
            q, n = G[i][j]
            v += [q + n * off, q + n * (off + thick + D[i][j])]
    for i in range(nu):
        for j in range(nv):
            f.append((idx(i, j, 1), idx(i + 1, j, 1), idx(i + 1, j + 1, 1), idx(i, j + 1, 1)))
            f.append((idx(i, j, 0), idx(i, j + 1, 0), idx(i + 1, j + 1, 0), idx(i + 1, j, 0)))
    ring = [(i, 0) for i in range(nu)] + [(nu, j) for j in range(nv)] + [(i, nv) for i in range(nu, 0, -1)] + [(0, j) for j in range(nv, 0, -1)]
    for (i, j), (k, l) in zip(ring, ring[1:] + ring[:1]):
        f.append((idx(i, j, 0), idx(k, l, 0), idx(k, l, 1), idx(i, j, 1)))
    out = [((v, f), color)]
    if trim is not None:
        edge = [G[i][j][0] + G[i][j][1] * (off + thick) for i, j in ring]
        out.append((pr.tube(edge + edge[:1], trimR, 6), trim))
    return out


def parche_torso(bvh, x0, x1, z0, z1, off, thick, color, trim=None, back=False, cy=0.0, **kw):
    """A patch on the chest (or on the back): `parche` between two X instead of two angles."""
    zm, ang = (z0 + z1) / 2, []
    for x in (x0, x1):
        hit = sobre(bvh, (x, cy + (0.6 if back else -0.6), zm), (0, -1 if back else 1, 0))[0]
        y = hit.y if hit is not None else cy + (0.12 if back else -0.12)
        a = math.degrees(math.atan2(x, -(y - cy)))
        ang.append(a + 360 if back and a < 0 else a)
    return parche(bvh, (0.0, cy), 1, min(ang), max(ang), z0, z1, off, thick, color, trim, **kw)


def parche_brazo(c, bvh, sx, z0, z1, a0, a1, off, thick, color, trim=None, **kw):
    """A patch on the upper arm (a badge, a pocket, a band): `parche` round the arm's own centre at that height."""
    sel = (np.abs(c.co[:, 2] - (z0 + z1) / 2) < 0.012) & (c.co[:, 0] * sx > 0.19)
    if not sel.any():
        return []
    return parche(bvh, (float(c.co[sel][:, 0].mean()), float(c.co[sel][:, 1].mean())), sx, a0, a1, z0, z1, off, thick, color, trim, **kw)


def pegado(bvh, at, toward, w, h, d, color, lift=None, r=0.5):
    """A small box lying on a surface, where the ray from `at` along `toward` meets it (a light, a stud, a clasp):
    half-sizes w across, h up, d deep."""
    hit, nr = sobre(bvh, at, toward)
    if hit is None:
        return []
    fw = V(nr).normalized()
    if fw.dot(V(toward)) > 0:
        fw = -fw                                        # (a face wound the other way: the piece still lies on the side it is seen from)
    rt = V((0, 0, 1)).cross(fw)
    rt = rt.normalized() if rt.length > 1e-4 else V((1, 0, 0))
    return [(caja(V(hit) + fw * (d if lift is None else lift), rt, fw, fw.cross(rt), w, d, h, r), color)]


def cargo(c, o):
    """The kit's cargo joggers: loose to the knee, gathered into a cuff over the boot; panels (o['panel']: the colour
    above `zlo` outside the side band a0..a1), knee pads with a rim, flap pockets on the thighs with snaps."""
    A = leg_angle
    legs = pantalon(c, dict(color=o["color"], hem=0.07, cut=o.get("cut", 0.268), flare=o.get("flare", 0.022), waist=1.03,
                            jogger={"from": o.get("gather", 0.46), "ease": 0.008, "cuff": o.get("cuff", 0.22), "bag": o.get("bag", 0.0)}, name="pantalon"))
    R, L = [], []
    trim = o["trim"]
    if o.get("panel"):
        pc, zlo, a0, a1 = o["panel"]
        out = lambda p: (A(p) > a0) & (A(p) < a1)
        R.append((pc, lambda p, n: (Z(p) > zlo) & ~out(p)))
        L.append((trim, lambda p, n: np.where(Z(p) > zlo, np.minimum(np.abs(A(p) - a0), np.abs(A(p) - a1)) / 500, 1), 0.0028))
        L.append((trim, lambda p, n: np.where(~out(p), np.abs(Z(p) - zlo), 1), 0.0028))
    if o.get("kneeBand"):
        R.append((o["kneeBand"], lambda p, n: (np.abs(A(p)) > 100) & (Z(p) > 0.425) & (Z(p) < 0.475)))
    R += o.get("rules", [])
    L += o.get("lines", [])
    paint(legs, R, o["color"], 0.85, size=1024, lines=L)
    parts = [legs]
    if o.get("knee"):
        kc = o["knee"]
        z0, z1 = o.get("kneeZ", (0.445, 0.625))
        zc, hz = (z0 + z1) / 2, (z1 - z0) / 2
        # (a rounded oblong pad hugging the knee, as the sheets draw it, rimmed in the trim; it was a round dome cut
        # from the trousers' coarse mesh that stood out)
        bl = surface(legs)
        kp, klit = [], []
        for sx in (1, -1):
            sel = (np.abs(c.co[:, 2] - zc) < 0.012) & (c.co[:, 0] * sx > 0.02) & (pr.arm_weight(c.W) < 0.2)
            cx, cy = float(c.co[sel][:, 0].mean()), float(c.co[sel][:, 1].mean())
            ka = o.get("kneeA", 27)
            if o.get("kneeCrescent"):
                # (the sheets' pads sit in a cradle that shows as a crescent under them)
                kp += parche(bl, (cx, cy), sx, -ka - 7, ka + 7, z0 - 0.028, z0 + (z1 - z0) * 0.45, 0.002, 0.005, o["kneeCrescent"], None, nu=14, nv=8, forma=4)
            kp += parche(bl, (cx, cy), sx, -ka, ka, z0, z1, 0.003, 0.005, kc, o.get("kneeTrim", trim), nu=14, nv=14, forma=o.get("kneeForma", 4), dome=o.get("kneeDome", 0.009), trimR=0.0034,
                         chaf=o.get("kneeChaf", 1.5), taper=o.get("kneeTaper", 0.0))
            if o.get("kneeGlow"):
                hit, nr = sobre(bl, V((cx, cy - 0.5, z0 + (z1 - z0) * 0.16)), (0, 1, 0))
                if hit is not None:
                    klit.append((caja(hit + nr * (0.0095 + 0.75 * o.get("kneeDome", 0.009)), nr.cross(V((0, 0, 1))).normalized(), nr, (0, 0, 1), 0.011, 0.0015, 0.0028, 0.8), o["kneeGlow"]))
        if kp: parts.append(piece_object("rodilleras", kp, 0.45, 0.0, weights_from=c.body, arms=False))
        if klit:
            parts.append(glow_object("luces-rodilla", klit, 1.6, weights_from=c.body, arms=False))
    if o.get("pockets"):
        # flat patch pockets on the thighs, lying on the cloth: the pocket, the flap over its top, both piped, two
        # snaps (they were boxes standing 5 cm off the leg)
        bl = surface(legs)
        pcs, lit = [], []
        for sx, ang, z0, w, h, col in o["pockets"]:
            sel = (np.abs(c.co[:, 2] - z0) < 0.01) & (c.co[:, 0] * sx > 0.02) & (pr.arm_weight(c.W) < 0.2)
            cx, cy = float(c.co[sel][:, 0].mean()), float(c.co[sel][:, 1].mean())
            rl = float(np.hypot(c.co[sel][:, 0] - cx, c.co[sel][:, 1] - cy).mean()) + 0.025
            da = math.degrees(w / rl)
            pcs += parche(bl, (cx, cy), sx, ang - da, ang + da, z0 - h, z0 + h, 0.004, 0.006, col, trim)
            pcs += parche(bl, (cx, cy), sx, ang - da - 2.5, ang + da + 2.5, z0 + h * 0.30, z0 + h + 0.008, 0.0105, 0.004, o.get("flap", col), trim)
            for sg in (1, -1):
                aa = math.radians(ang + sg * da * 0.6)
                fw = V((sx * math.sin(aa), -math.cos(aa), 0))
                hit, nr = sobre(bl, V((cx, cy, z0 + h * 0.62)) + fw * 0.5, -fw)
                if hit is not None:
                    lit.append((caja(hit + nr * 0.0155, nr.cross(V((0, 0, 1))).normalized(), nr, (0, 0, 1), 0.0032, 0.0012, 0.0032, 0.9), o.get("glow", TEAL_K)))
        if pcs: parts.append(piece_object("bolsillos-muslo", pcs, 0.7, 0.0, weights_from=c.body, arms=False))
        if lit:
            parts.append(glow_object("broches-muslo", lit, 1.2, weights_from=c.body, arms=False))
    return parts


def bolsas_muslo(c, legs, specs, trim, glow=None, name="bolsas-muslo"):
    """Cargo bags hung on the thighs (the sheets' big pockets stand out from the leg and show from the front and from
    behind): a box on the cloth with a flap over its top, a piped face, an optional strap down its front edge and a
    light on the flap. specs: (sx, angle, z, half width, half height, depth, colour, flap colour, strap colour)."""
    bl = surface(legs)
    pcs, lit = [], []
    for sx, ang, z0, w, h, d, col, fl, st in specs:
        sel = (np.abs(c.co[:, 2] - z0) < 0.01) & (c.co[:, 0] * sx > 0.02) & (pr.arm_weight(c.W) < 0.2)
        cx, cy = float(c.co[sel][:, 0].mean()), float(c.co[sel][:, 1].mean())
        aa = math.radians(ang)
        fw = V((sx * math.sin(aa), -math.cos(aa), 0))
        # (on the highest point of its footprint, so it does not sink into the thigh at its edges)
        up = V((0, 0, 1))
        rt = up.cross(fw).normalized()
        ds = []
        for u_ in (-0.7, 0, 0.7):
            for v_ in (-0.7, 0, 0.7):
                hit = sobre(bl, V((cx, cy, z0)) + rt * (u_ * w) + up * (v_ * h) + fw * 0.5, -fw)[0]
                if hit is not None:
                    ds.append((hit - V((cx, cy, hit.z))).dot(fw))
        if not ds:
            continue
        at = V((cx, cy, z0)) + fw * (max(ds) + d * 0.5 - 0.004)
        pcs.append((caja(at, rt, fw, up, w, d * 0.5 + 0.004, h, 0.3), col))
        pcs += marco(at + fw * (d * 0.5 + 0.003), rt, fw, up, w - 0.004, h - 0.004, 0.0028, 0.003, trim)
        fh = h * 0.36
        pcs.append((caja(at + up * (h - fh + 0.004) + fw * 0.004, rt, fw, up, w + 0.004, d * 0.5 + 0.004, fh, 0.3), fl))
        pcs += marco(at + up * (h - fh + 0.004) + fw * (d * 0.5 + 0.0075), rt, fw, up, w + 0.002, fh - 0.002, 0.0026, 0.003, trim)
        if st is not None:
            pcs.append((caja(at - rt * (sx * (w - 0.022)) + fw * (d * 0.5 + 0.006), rt, fw, up, 0.013, 0.004, h + 0.006, 0.3), st))
        if glow is not None:
            lit.append((caja(at + up * (h - fh * 1.05) + rt * (sx * 0.012) + fw * (d * 0.5 + 0.0125), rt, fw, up, 0.007, 0.0015, 0.004, 0.8), glow))
            lit.append((caja(at - up * (h * 0.55) + rt * (sx * 0.020) + fw * (d * 0.5 + 0.0045), rt, fw, up, 0.004, 0.0015, 0.004, 0.8), glow))
    out = [piece_object(name, pcs, 0.7, 0.0, weights_from=c.body, arms=False)]
    if lit:
        out.append(glow_object(name + "-luces", lit, 1.4, weights_from=c.body, arms=False))
    return out


def contorno(obj, z, r, color, name, strength=2.0, weights=None, zmax=0.045, zmin=-1.0, glow=True, push=1.0, arcos=None):
    """A tube round each foot (or leg) at height z, round the outermost points of the object between zmin and zmax
    seen from above: the glowing line round a sole, or a padded collar round a boot's top (push: how far out of the
    rim the tube's centre sits, in radii; under 1 it rolls over the rim).
    arcos: only these stretches of it, [(centre°, half-width°)] with 0 at the toe and 180 at the heel (the sheets' soles
    light up in a short bar at the toe and another at the heel, not all round)."""
    pts_all = [v.co.copy() for v in obj.data.vertices if zmin < v.co.z < zmax]
    pcs = []
    for sx in (1, -1):
        ring = [q for q in pts_all if q.x * sx > 0]
        if len(ring) < 8:
            continue
        cx = sum(q.x for q in ring) / len(ring)
        cy = sum(q.y for q in ring) / len(ring)
        nb, best = 48, [None] * 48
        for q in ring:
            k = int((math.atan2(q.y - cy, q.x - cx) + math.pi) / (2 * math.pi) * nb) % nb
            d = math.hypot(q.x - cx, q.y - cy)
            if best[k] is None or d > best[k][0]:
                best[k] = (d, q)
        pts = [V((cx + (q.x - cx) * (1 + push * r / max(d, 1e-3)), cy + (q.y - cy) * (1 + push * r / max(d, 1e-3)), z)) for d, q in (b_ for b_ in best if b_)]
        if arcos:
            for a0, da in arcos:
                # (the bins run from the foot's inner side round; an angle from the toe: 0 at -y)
                arc = sorted(((math.degrees(math.atan2(q.x - cx, -(q.y - cy))) - a0 + 180) % 360 - 180, q) for q in pts)
                arc = [q for a_, q in arc if abs(a_) <= da]
                if len(arc) >= 3:
                    pcs.append((pr.tube(arc, r, 6), color))
            continue
        v_, f_ = pr.tube(pts + pts[:2], r, 6 if glow else 10)
        pcs.append(((v_, f_), color))
    if not glow:
        return piece_object(name, pcs, 0.6, 0.0, weights_from=weights)
    return glow_object(name, pcs, strength, weights_from=weights)


def cana(c, z0, z1, off, name="cana", nb=36, rows=14):
    """A boot's shaft as a clean tube round each shin from z0 to z1, `off` outside the leg (its slices' outermost
    points, smoothed round and up the leg): a smooth surface where a shell of the skin would crumple."""
    arm = pr.arm_weight(c.W) < 0.2
    zs = np.linspace(z0, z1, rows)
    verts, faces = [], []
    for sx in (1, -1):
        prof = []
        for z in zs:
            sel = arm & (np.abs(c.co[:, 2] - z) < 0.008) & (c.co[:, 0] * sx > 0.01)
            P = c.co[sel]
            cx, cy = P[:, 0].mean(), P[:, 1].mean()
            th = np.arctan2(P[:, 1] - cy, P[:, 0] - cx)
            r = np.hypot(P[:, 0] - cx, P[:, 1] - cy)
            k = ((th + math.pi) / (2 * math.pi) * nb).astype(int) % nb
            rad = np.zeros(nb)
            np.maximum.at(rad, k, r)
            ok = rad > 0
            idx = np.arange(nb)
            rad = np.interp(idx, idx[ok], rad[ok], period=nb)
            for _ in range(3):
                rad = (np.roll(rad, 1) + 2 * rad + np.roll(rad, -1)) / 4
            prof.append((cx, cy, rad))
        # (smooth the centres and radii up the leg too)
        cxs = np.array([p_[0] for p_ in prof])
        cys = np.array([p_[1] for p_ in prof])
        rads = np.array([p_[2] for p_ in prof])
        for _ in range(2):
            cxs[1:-1] = (cxs[:-2] + 2 * cxs[1:-1] + cxs[2:]) / 4
            cys[1:-1] = (cys[:-2] + 2 * cys[1:-1] + cys[2:]) / 4
            rads[1:-1] = (rads[:-2] + 2 * rads[1:-1] + rads[2:]) / 4
        base = len(verts)
        for j, z in enumerate(zs):
            for i in range(nb):
                t = -math.pi + 2 * math.pi * (i + 0.5) / nb
                rr = rads[j][i] + off
                verts.append((cxs[j] + math.cos(t) * rr, cys[j] + math.sin(t) * rr, z))
        for j in range(rows - 1):
            for i in range(nb):
                a, b = base + j * nb + i, base + j * nb + (i + 1) % nb
                faces.append((a, b, b + nb, a + nb))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    me.shade_smooth()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    sol = obj.modifiers.new("grosor", "SOLIDIFY")
    sol.thickness = 0.003
    sol.offset = -1
    pr.select_only([obj], obj)
    bpy.ops.object.modifier_apply(modifier=sol.name)
    piel(obj, c.body, 8, arms=False)
    return obj


def botas_kit(c, o):
    """The kit's high boots: a light foot with dark side panels and piping on a chunky two-tone sole with a glowing
    line round it, under a clean lace-up shaft to mid-calf (a light tongue with the laces crossing up it between
    eyelets, dark sides and back, a light heel counter, optional straps with buckles) finished with a padded collar."""
    top = o.get("top", 0.27)
    dark, trim, base = o["dark"], o["trim"], o["color"]
    lace = o.get("laces", 0xf0ece0)
    foot_top = o.get("footTop", 0.125)
    ft = (c.co[:, 2] < 0.08) & (c.co[:, 2] > 0.03)
    fx = float(np.abs(c.co[ft][:, 0]).mean())
    side = lambda p: np.abs(np.abs(X(p)) - fx) - o.get("footSide", 0.022) - 0.25 * np.clip(-0.06 - Y(p), 0, 1)     # (> 0 on the foot's sides)
    fr = [(o.get("panel", dark), lambda p, n: (side(p) > 0) & (Z(p) > 0.052) & (Y(p) > -0.16))] + o.get("footRules", [])
    fl = [(trim, lambda p, n: np.where((Z(p) > 0.052) & (Y(p) > -0.16), np.abs(side(p)) * 2, 1), 0.0024),
          (trim, lambda p, n: np.where(side(p) > 0, np.abs(Z(p) - 0.052), 1), 0.0024)]
    parts = botas(c, dict(color=base, top=foot_top, collar=None, sole=o.get("sole", base), outsole=o.get("outsole", dark),
                          soleH=o.get("soleH", 0.044), outsoleK=0.56, laces=lace, seam=trim, bulk=o.get("bulk", 0.007), extraRules=fr, extraLines=fl))
    shaft = cana(c, o.get("shaftFrom", 0.085), top, o.get("shaftOff", 0.013), "cana-bota")
    shin = (c.co[:, 2] > 0.12) & (c.co[:, 2] < 0.26) & (pr.arm_weight(c.W) < 0.2)
    lx = float(np.abs(c.co[shin][:, 0]).mean())
    cy = float(c.co[shin][:, 1].mean())
    ang = lambda p: np.degrees(np.abs(np.arctan2(np.abs(X(p)) - lx, -(Y(p) - cy))))      # (round the shin: 0 front, 180 back)
    tw = o.get("tongue", 38)
    R = [(dark, lambda p, n: ang(p) > tw),
         (o.get("heel", base), lambda p, n: (ang(p) > 150) & (Z(p) < 0.15))] + o.get("rules", [])          # (the heel counter)
    lz = lambda p: ((Z(p) - 0.10) / 0.024) % 1
    L = [(trim, lambda p, n: np.abs(ang(p) - tw) / 400, 0.0026),
         (trim, lambda p, n: np.where(ang(p) > 140, np.abs(Z(p) - 0.15), 1), 0.0024),
         (trim, lambda p, n: np.abs(Z(p) - top + 0.012), 0.0020)] + o.get("lines", [])
    if tw > 0:
        L.append((lace, lambda p, n: np.where((ang(p) < tw - 6) & (Z(p) < top - 0.018), np.abs(np.abs(np.abs(X(p)) - lx) - 0.016 * np.abs(lz(p) * 2 - 1)), 1), 0.0018))
    for zs_ in o.get("straps", ()):
        R.append((o.get("strapColor", base), lambda p, n, zs_=zs_: np.abs(Z(p) - zs_) < 0.011))
        L.append((trim, lambda p, n, zs_=zs_: np.abs(np.abs(Z(p) - zs_) - 0.011), 0.0018))
    paint(shaft, R, base, 0.6, size=512, lines=L)
    parts.append(shaft)
    bs = surface(shaft)
    if o.get("straps"):
        # the straps' buckles on the outer side
        bk = []
        for sx in (1, -1):
            for zs_ in o["straps"]:
                hit, nr = sobre(bs, (sx * (lx + 0.5), cy, zs_), (-sx, 0, 0))
                if hit is not None:
                    bk += hebilla(hit + nr * 0.003, nr, trim, 0.010, 0.012)
        if bk:
            parts.append(piece_object("hebillas-bota", bk, 0.35, 0.6, weights_from=c.body, arms=False))
    if tw > 0:
        # the eyelets up the tongue's edges, in the trim
        ey = []
        for sx in (1, -1):
            for z in np.arange(0.11, top - 0.02, 0.024):
                for sd in (1, -1):
                    hit, nr = sobre(bs, (sx * (lx + sd * 0.019), cy - 0.5, z), (0, 1, 0))
                    if hit is not None:
                        ey.append((caja(hit + nr * 0.001, (1, 0, 0), nr, (0, 0, 1), 0.0035, 0.0015, 0.0035, 0.9), trim))
        if ey:
            parts.append(piece_object("ojales", ey, 0.35, 0.6, weights_from=c.body, arms=False))
    # the padded collar round the top
    parts.append(contorno(shaft, top - 0.009, o.get("collarR", 0.0065), o.get("collar", dark), "cuello-bota", weights=c.body, zmin=top - 0.002, zmax=9, glow=False, push=o.get("collarPush", 0.7)))
    if o.get("glow"):
        parts.append(contorno(parts[1], o.get("soleH", 0.044) * 0.50, 0.0036, o["glow"], "luz-suela", 2.5, weights=c.body, zmax=o.get("soleH", 0.044) + 0.002,
                              arcos=o.get("glowArcs", [(0, 30), (180, 24)])))
    return parts


def visera(c, o):
    """The kit's visor glasses: a clear teal lens wrapped close round the face at the eyes (fitted to the head, clear
    of the nose), a thin dark bar along its top piped in gold and a thinner rim under it, small modules at the
    temples with a light, and a thin band round the head over the hair. (Before, an opaque frame behind the lens
    hid the eyes and the whole thing stood off the face like a bar.)"""
    eye = pr.FACE[c.P["base"]]["eye"]
    ez = eye[2] + o.get("alto", 0.0)                   # (alto: pushed up onto the brow, worn as a headband)
    fr, trim, lens = o.get("frame", 0x1d2220), o.get("trim", ORO_K), o.get("lens", TEAL_K)
    cy0 = -0.03
    lo, hi = ez - o.get("below", 0.012), ez + o.get("above", 0.015)
    ths = np.radians(np.linspace(-o.get("wide", 68), o.get("wide", 68), 45))

    def rh(th, zz):
        d = V((math.sin(th), -math.cos(th), 0))
        hit = c.bvh.ray_cast(V((0, cy0, zz)), d, 0.3)
        return hit[3] if hit[0] is not None else 0.09
    R = np.array([max(rh(t, z_) for z_ in np.linspace(lo - 0.006, hi + 0.004, 6)) for t in ths])
    for _ in range(6):                                  # (a smooth wrap: never inside the face, no dip round the nose)
        sm = R.copy()
        sm[1:-1] = (R[:-2] + R[1:-1] * 2 + R[2:]) / 4
        R = np.maximum(R, sm)
    R = R + o.get("gap", 0.008)
    zs = np.linspace(lo, hi, 5)
    pt = lambda i, zz, dr=0.0: V((math.sin(ths[i]) * (R[i] + dr - 0.002 * ((zz - ez) / 0.015) ** 2), cy0 - math.cos(ths[i]) * (R[i] + dr - 0.002 * ((zz - ez) / 0.015) ** 2), zz))
    v = [pt(i, zz) for i in range(len(ths)) for zz in zs]
    m = len(zs)
    f = [(i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1) for i in range(len(ths) - 1) for j in range(m - 1)]
    me = bpy.data.meshes.new("visor")
    me.from_pydata([tuple(q) for q in v], [], f)
    me.update()
    me.shade_smooth()
    glass = bpy.data.objects.new("visera-cristal", me)
    bpy.context.scene.collection.objects.link(glass)
    glass.data.materials.append(material("visera-cristal", o.get("glass", 0x8fe6ea), 0.05, alpha=o.get("alpha", 0.32)))
    pr.rigid(glass, "Head")
    n = len(ths)
    pcs = [(pr.tube([pt(i, hi + 0.002, 0.0008) for i in range(n)], 0.0026, 6), fr),
           (pr.tube([pt(i, hi + 0.0045, 0.0012) for i in range(n)], 0.0011, 5), trim),
           (pr.tube([pt(i, lo - 0.0008, 0.0006) for i in range(n)], 0.0011, 5), fr)]
    lit = []
    for i in (0, n - 1):
        th = ths[i]
        fw = V((math.sin(th), -math.cos(th), 0))
        up = V((0, 0, 1))
        rt = up.cross(fw)
        at = pt(i, ez + 0.002, 0.004)
        pcs.append((caja(at, rt, fw, up, 0.006, 0.004, 0.010, 0.7), fr))
        pcs += marco(at + fw * 0.003, rt, fw, up, 0.0045, 0.008, 0.0012, 0.002, trim)
        lit.append((caja(at + fw * 0.0045, rt, fw, up, 0.003, 0.0012, 0.0045, 0.8), lens))
    if o.get("temples"):
        # (glasses: a temple from each end of the lens back over the ear, with its small plate, instead of a band
        # round the head; the sheets draw most glasses this way)
        w0, w1 = o.get("wide", 68), o.get("templeTo", 116)
        for sg in (1, -1):
            tp, ds = [], []
            for k in range(9):
                th = math.radians(sg * (w0 + (w1 - w0) * k / 8))
                d = V((math.sin(th), -math.cos(th), 0))
                zz = ez + 0.004
                hit = c.bvh.ray_cast(V((0, cy0, zz)), d, 0.3)
                tp.append(V((0, cy0, zz)) + d * ((hit[3] if hit[0] is not None else 0.09) + o.get("templeOff", 0.011)))
                ds.append(d)
            pcs.append((pr.tube(tp, o.get("templeR", 0.0030), 6), o.get("temple", fr)))
            tg = (tp[4] - tp[2]).normalized()
            pcs.append((caja(tp[3] + ds[3] * 0.0022, tg, ds[3], (0, 0, 1), 0.0085, 0.0018, 0.0024, 0.7), trim))
    suf = o.get("suf", "")                              # (a second pair on the same head: glasses under a brow band)
    glass.name = "visera-cristal" + suf
    mods = piece_object("visera-piezas" + suf, pcs, 0.4, 0.2, joint="Head")
    luz = glow_object("visera-luces" + suf, lit, 2.0, joint="Head")
    if not o.get("band", True):
        return [glass, mods, luz]
    head = c.co[(c.W["Head"] > 0.9) & (np.abs(c.co[:, 2] - (ez + 0.006)) < 0.006)]
    band = pr.hug_ring("cinta-visera" + suf, head, (0, 0, 1), o.get("bandOff", 0.010), [(0, -0.005), (0.0025, -0.0045), (0.0025, 0.0045), (0, 0.005)], o.get("bandColor", fr), 0.5)
    pr.rigid(band, "Head")
    return [glass, band, mods, luz]


def hoja_mesh(base, right, front, ax, length, width, color, thick=0.003, n=12):
    """A flat leaf (a pointed oval with a groove down its middle) from `base` along `ax`, lying across `front`."""
    right, front, ax = V(right).normalized(), V(front).normalized(), V(ax).normalized()
    v, f = [], []
    for i in range(n + 1):
        t = i / n
        hw = width * math.sin(math.pi * t) ** 0.75 * (1 - 0.25 * t)
        c_ = V(base) + ax * (length * t)
        for u in (-1, -0.12, 0.12, 1):
            dip = -0.0012 if abs(u) < 0.5 else 0.0
            for d_ in (0, -thick):
                v.append(c_ + right * (u * hw) + front * (d_ + dip))
    m = 8
    for i in range(n):
        a, b = i * m, (i + 1) * m
        for k in range(3):
            f.append((a + 2 * k, b + 2 * k, b + 2 * k + 2, a + 2 * k + 2))
            f.append((a + 2 * k + 1, a + 2 * k + 3, b + 2 * k + 3, b + 2 * k + 1))
    return [((v, f), color)]


def brote_mesh(base, right, front, s, color):
    """The sanctuary's sprout as leaves: one upright, two leaning out, from a short stem at `base`."""
    right, front = V(right).normalized(), V(front).normalized()
    up = right.cross(front) * -1 if right.cross(front).z < 0 else right.cross(front)
    out = []
    for a_, L_, W_, dz in ((0, 0.95, 0.24, 0.10), (55, 0.72, 0.21, 0.0), (-55, 0.72, 0.21, 0.0)):
        ax = (up * math.cos(math.radians(a_)) + right * math.sin(math.radians(a_))).normalized()
        out += hoja_mesh(V(base) + up * (dz * s) + front * 0.001, ax.cross(front) * -1, front, ax, L_ * s, W_ * s, color)
    out.append((caja(V(base) - up * (0.12 * s), right, front, up, 0.03 * s, 0.002, 0.14 * s, 0.9), color))
    return out


def correa(bvh, path, w, col, trim=None, off=0.003, thick=0.004, edge=0.003):
    """A webbing strap along a path on a surface, with piping edges (a wider strap in the trim under it: `edge` shows
    at each side)."""
    out = []
    if trim is not None:
        out.append((ribbon(bvh, [V(p) for p in path], w + 2 * edge, thick * 0.8, off - 0.0012), trim))
    out.append((ribbon(bvh, [V(p) for p in path], w, thick, off), col))
    return out


def hebilla(at, fw, col, w=0.016, h=0.012, frame=None):
    """A buckle facing `fw` (a frame round it in another colour, if given)."""
    fw = V(fw).normalized()
    up = V((0, 0, 1))
    rt = up.cross(fw).normalized()
    up = fw.cross(rt).normalized()
    out = [(caja(V(at), rt, fw, up, w, 0.0035, h, 0.5), col)]
    if frame is not None:
        out += marco(V(at) + fw * 0.0015, rt, fw, up, w * 0.75, h * 0.7, 0.002, 0.003, frame)
    return out


def arnes_kit(c, top, legs, o):
    """The kit's harness: webbing straps over the shoulders straight down the chest to the belt, a chest strap with
    buckles, down the back (or crossing on it) to the belt, a back plate with the leaf or a small badge, and a loop
    round each thigh, all piped."""
    bt, bl = surface(top), surface(legs)
    col, trim, bk = o["color"], o.get("trim"), o.get("buckle", ORO_K)
    w = o.get("w", 0.034)
    xs = o.get("x", 0.100)
    pcs = []
    pz, ph = o.get("plateZ", 1.35), o.get("plateH", 0.080)
    for sx in (1, -1):
        front = o.get("front", lambda sx: [(sx * xs, -0.16, 1.04), (sx * xs, -0.16, 1.20), (sx * (xs + 0.008), -0.14, 1.36), (sx * 0.105, -0.07, 1.46),
                                           (sx * 0.105, 0.03, 1.47), (sx * 0.095, 0.10, 1.40)])(sx)
        pcs += correa(bt, front, w, col, trim, edge=o.get("edge", 0.003))
        back = o.get("back", lambda sx: [(sx * 0.095, 0.10, 1.40), (sx * 0.075, 0.12, pz + ph), (sx * 0.070, 0.12, pz - ph), (sx * 0.085, 0.10, 1.04)])(sx)
        pcs += correa(bt, back, w, o.get("backColor", col), o.get("backTrim", trim), edge=o.get("edge", 0.003))
        if not o.get("legLoops", True):
            continue
        if o.get("legStraps"):
            lpath = o["legStraps"](sx) if callable(o["legStraps"]) else [(sx * 0.085, -0.16, 1.00), (sx * 0.090, -0.15, 0.88), (sx * 0.095, -0.13, 0.78)]
            pcs += correa(bl, lpath, o.get("legStrapW", 0.030), o.get("legStrapColor", col), o.get("legStrapTrim", trim), off=0.005)
        if o.get("legStrapsBack"):
            pcs += correa(bl, o["legStrapsBack"](sx), o.get("legStrapW", 0.030), o.get("legStrapColor", col), o.get("legStrapTrim", trim), off=0.005)
        if not o.get("loop", True):
            continue
        # the thigh loop and its buckle in front
        zl = o.get("legZ", 0.765)
        sel = (np.abs(c.co[:, 2] - zl) < 0.01) & (c.co[:, 0] * sx > 0.02) & (pr.arm_weight(c.W) < 0.2)
        cx, cy = float(c.co[sel][:, 0].mean()), float(c.co[sel][:, 1].mean())
        tilt = o.get("loopTilt", 0.0)                # (the loop climbing to the outside of the thigh)
        ring = [V((cx + 0.11 * math.sin(a), cy - 0.11 * math.cos(a), zl - 0.012 * math.cos(a) + tilt * sx * math.sin(a))) for a in np.linspace(0, 2 * math.pi, 33)]
        pcs += correa(bl, ring, o.get("loopW", 0.030), o.get("loopColor", col), o.get("loopTrim", trim), off=0.005)
        hit = sobre(bl, (cx + sx * 0.02, cy - 0.5, zl - 0.012), (0, 1, 0))[0]
        if hit is not None:
            lb = o.get("loopBuckle", (0.015, 0.012))
            pcs += hebilla(hit + V((0, -0.0075, 0)), (0, -1, 0), bk, lb[0], lb[1], frame=col)
    for sx in (1, -1):
        # buckles where the shoulder straps meet the chest strap
        for z_ in ((o.get("chestZ", 1.20),) if o.get("chest", True) else ()):
            hit = sobre(bt, (sx * xs, -0.6, z_), (0, 1, 0))[0]
            if hit is not None:
                pcs += hebilla(hit + V((0, -0.0075, 0)), (0, -1, 0), bk, 0.017, 0.012, frame=col)
    if o.get("backStrap", True):
        bz = o.get("chestZ", 1.20)
        pcs += correa(bt, [(0.085, 0.10, bz), (0, 0.11, bz), (-0.085, 0.10, bz)], 0.022, col, trim, off=0.0065)
        for sx in (1, -1):
            hit = sobre(bt, (sx * 0.075, 0.6, bz), (0, -1, 0))[0]
            if hit is not None:
                pcs += hebilla(hit + V((0, 0.0085, 0)), (0, 1, 0), bk, 0.015, 0.011, frame=col)
    if o.get("chest", True):
        cz = o.get("chestZ", 1.20)
        pcs += correa(bt, [(xs, -0.16, cz), (0, -0.17, cz), (-xs, -0.16, cz)], 0.022, col, trim, off=0.0065)
        hit = sobre(bt, (0, -0.6, cz), (0, 1, 0))[0]
        pcs += hebilla((hit if hit is not None else V((0, -0.18, cz))) + V((0, -0.011, 0)), (0, -1, 0), bk, 0.016, 0.012)
    if "plate" in o and o["plate"] is None:
        parts = [piece_object("arnes", pcs, 0.55, 0.0, weights_from=c.body, arms=False)]
        if o.get("badge"):
            # a small badge where the straps cross on the back: a disc in the trim with the sprout
            bz = o.get("badgeZ", 1.34)
            ys = [h_.y for h_ in (bt.ray_cast(V((x_, 0.6, z_)), V((0, -1, 0)))[0] for x_ in np.linspace(-0.024, 0.024, 5) for z_ in (bz - 0.024, bz, bz + 0.024)) if h_ is not None]
            by = (max(ys) if ys else 0.12) + 0.008
            bd = [(caja(V((0, by, bz)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.024, 0.006, 0.024, 0.9), o["badge"])]
            bd += brote_mesh(V((0, by + 0.007, bz - 0.010)), (1, 0, 0), (0, 1, 0), 0.026, o.get("leaf", 0x6fa83a))
            if bd: parts.append(piece_object("arnes-insignia", bd, 0.5, 0.2, weights_from=c.body, arms=False))
        return parts
    # the back plate: a light panel in a piped frame with the leaf, between the shoulder blades
    pw = o.get("plateW", 0.070)
    ys = [h_.y for h_ in (bt.ray_cast(V((x_, 0.6, z_)), V((0, -1, 0)))[0] for x_ in np.linspace(-pw, pw, 7) for z_ in np.linspace(pz - ph, pz + ph, 5)) if h_ is not None]
    py = (max(ys) if ys else 0.12) + 0.006           # (flat on the shoulder blades, not sunk in at its sides)
    pcs.append((caja(V((0, py, pz)), (1, 0, 0), (0, 1, 0), (0, 0, 1), pw, 0.006, ph, 0.25), o.get("plateEdge", trim or col)))
    pcs.append((caja(V((0, py + 0.002, pz)), (1, 0, 0), (0, 1, 0), (0, 0, 1), pw - 0.006, 0.006, ph - 0.006, 0.25), o.get("plate", BEIGE_K)))
    parts = [piece_object("arnes", pcs, 0.55, 0.0, weights_from=c.body, arms=False)]
    if o.get("leaf"):
        s = o.get("leafSize", 0.060)
        lv = brote_mesh(V((0, py + 0.0085, pz - 0.45 * s)), (1, 0, 0), (0, 1, 0), s, o["leaf"])
        if lv: parts.append(piece_object("arnes-hoja", lv, 0.6, 0.0, weights_from=c.body, arms=False))
    return parts


def huerto(c):
    """PER-001.12 Huerto (v2): the kit's beige jacket with green sides and a green collar, sleeves rolled above the elbow,
    green patches on the arms; dark green braces down the front that cross on the back under a gold badge with the
    sprout; a tool skirt from the belt to above the knee (green, a beige border band, gold piping, a big beige pocket
    with the gold sprout in front; a green flap behind) with beige gold-framed pockets at the hips; green joggers with
    dark knee pads, gathered in a beige cuff; boots with a dark green shaft and beige straps; beige gloves."""
    B, D, G, T = 0xdccfae, 0x3f6b2e, ORO_K, TEAL_K
    DD, GR = 0x2b4423, 0x44702f
    arm = lambda p: np.abs(X(p)) > 0.19
    sprout = lambda p, x0, z0, s_, front=True: brote(p, x0, z0, s_, front, lean=40, width=0.42, hollow=0.70)
    # (the green sides: from the armhole down, widening to the waist in a curve, front and back; not a stripe from the
    # shoulder)
    sd = lambda z: 0.158 - 0.052 * ss(1.335, 1.06, z)
    parts = chaqueta(c, dict(color=B, dark=D, trim=G, collar=DD, collarOpen=20, collarH=0.056, collarLining=B, leaf=0xa89a2a, leafFn=sprout, leafSize=0.060, leafX=0.058, leafZ=1.36,
                             panels=("tapeta", "enrollado"), placketW=0.0085, roll=dict(h=0.048, t=0.0075, color=0xd2c5a2),
                             sleeve=1.08, backLeaf=0xc9bf86, backLeafZ=1.412, backLeafSize=0.058,
                             rules=[(D, lambda p, n: ~arm(p) & (Z(p) < 1.345) & ((np.abs(X(p)) > sd(Z(p))) | ((np.abs(n[:, 0]) > 0.86) & (Z(p) < 1.33) & (np.abs(X(p)) > 0.10))))],
                             lines=[(G, lambda p, n: np.where(~arm(p) & (Z(p) < 1.345), np.abs(np.abs(X(p)) - sd(Z(p))) / np.sqrt(np.clip(1 - n[:, 0] ** 2, 0.03, 1)), 1), 0.0025)]))
    top = parts[0]
    # a green patch framed in gold with a light lying on each upper arm
    bt_ = surface(top)
    gear, lit = [], []
    for sx in (1, -1):
        gear += parche_brazo(c, bt_, sx, 1.284, 1.374, 50, 130, 0.0012, 0.003, D, G, forma=4)
        sel = (np.abs(c.co[:, 2] - 1.330) < 0.012) & (c.co[:, 0] * sx > 0.19)
        if sel.any():
            y0 = float(c.co[sel][:, 1].mean())
            gear += pegado(bt_, (sx * 0.6, y0, 1.330), (-sx, 0, 0), 0.011, 0.028, 0.0012, 0xe6dcc0, lift=0.0048, r=0.5)
            lit += pegado(bt_, (sx * 0.6, y0, 1.336), (-sx, 0, 0), 0.0045, 0.014, 0.0012, T, lift=0.0058, r=0.8)
    if gear: parts.append(piece_object("parches-brazo", gear, 0.6, 0.0, weights_from=c.body, arms=True))
    if lit: parts.append(glow_object("parches-brazo-luces", lit, 1.6, weights_from=c.body, arms=True))
    lp = cargo(c, dict(color=GR, trim=G, knee=0x1e231d, kneeTrim=0x2c3a2a, kneeZ=(0.43, 0.615), kneeA=31, kneeForma=3, kneeDome=0.013, bag=0.022,
                       rules=[(B, lambda p, n: Z(p) < 0.405)],
                       lines=[(G, lambda p, n: np.abs(Z(p) - 0.405), 0.0025),
                              (G, lambda p, n: np.where((Z(p) > 0.405) & (Z(p) < 0.60), np.abs(np.abs(leg_angle(p)) - 90) / 500, 1), 0.0022)],
                       pockets=[], flap=B))
    legs = lp[0]
    parts += lp
    parts += bolsas_muslo(c, legs, [(sx, 82, 0.770, 0.040, 0.064, 0.024, 0x232a22, 0x232a22, None) for sx in (1, -1)], G, name="fundas")
    parts += arnes_kit(c, top, legs, dict(color=0x37402f, trim=G, edge=0.0022, w=0.036, x=0.098, chest=False, backStrap=False, legLoops=False, plate=None,
                                          badge=0x2c3326, badgeZ=1.355, leaf=G,
                                          back=lambda sx: [(sx * 0.095, 0.10, 1.40), (0, 0.125, 1.345), (-sx * 0.075, 0.115, 1.20), (-sx * 0.085, 0.10, 1.04)]))
    # the tool skirt: green with a beige border band and gold piping; the big pocket with the sprout in front
    ang = lambda p: np.degrees(np.arctan2(X(p), -Y(p)))
    # (a big beige panel framed in gold inside the green, a flap across its top with the gold sprout)
    # (as the sheet: a beige pocket with the sprout under the buckle, and lower a beige band that turns up at its
    # ends round a green middle, both framed in gold)
    aa = lambda p: np.abs(ang(p))
    pin = lambda p: (aa(p) < 20) & (Z(p) > 0.850) & (Z(p) < 0.985)
    ub = lambda p: (aa(p) < 38.5) & (Z(p) > 0.656) & (Z(p) < 0.838) & ~((aa(p) < 23) & (Z(p) > 0.716))
    front = faldon(c, dict(name="delantal", **{"from": -44, "to": 44}, top=1.02, bottom=0.635, color=GR, off=0.030, size=1024,
                           rules=[(B, lambda p, n: pin(p) | ub(p)), (0xa89a2a, lambda p, n: sprout(p, 0.0, 0.912, 0.062))],
                           lines=[(G, lambda p, n: np.where((Z(p) > 0.850) & (Z(p) < 0.985), np.abs(aa(p) - 20) / 600, 1), 0.003),
                                  (G, lambda p, n: np.where(aa(p) < 20, np.minimum(np.abs(Z(p) - 0.850), np.abs(Z(p) - 0.985)), 1), 0.003),
                                  (G, lambda p, n: np.where((Z(p) > 0.656) & (Z(p) < 0.838), np.abs(aa(p) - 38.5) / 600, 1), 0.0026),
                                  (G, lambda p, n: np.where((Z(p) > 0.716) & (Z(p) < 0.838), np.abs(aa(p) - 23) / 600, 1), 0.0022),
                                  (G, lambda p, n: np.where(aa(p) < 38.5, np.abs(Z(p) - 0.656), 1), 0.0026),
                                  (G, lambda p, n: np.where(aa(p) < 23, np.abs(Z(p) - 0.716), 1), 0.0022),
                                  (G, lambda p, n: np.where((aa(p) > 23) & (aa(p) < 38.5), np.abs(Z(p) - 0.838), 1), 0.0022),
                                  (G, lambda p, n: np.minimum(np.abs(Z(p) - 0.643), np.abs(aa(p) - 42.5) / 600), 0.0025)]))
    # (behind, the skirt goes round the hips; the tool pouches hang on it, the left one higher)
    back = faldon(c, dict(name="faldon-tras", **{"from": 108, "to": 252}, top=1.02, bottom=0.62, color=GR, off=0.030, size=512,
                          lines=[(G, lambda p, n: np.minimum(np.abs(Z(p) - 0.63), np.minimum(np.abs(ang(p) % 360 - 109.5), np.abs(ang(p) % 360 - 250.5)) / 600), 0.0025)]))
    parts += [front, back]
    bs_, pk_, pl_ = surface(back), [], []
    for a_, z0_, z1_, hw_, col_, fl_ in ((136, 0.752, 0.905, 18, B, B), (-140, 0.650, 0.800, 17, B, B), (-128, 0.842, 0.930, 11, DD, DD)):
        pk_ += parche(bs_, (0.0, 0.0), 1, a_ - hw_, a_ + hw_, z0_, z1_, 0.003, 0.014, col_, G)
        pk_ += parche(bs_, (0.0, 0.0), 1, a_ - hw_ - 1, a_ + hw_ + 1, z1_ - 0.050, z1_ + 0.006, 0.0175, 0.004, fl_, G)
        d_ = V((math.sin(math.radians(a_)), -math.cos(math.radians(a_)), 0))
        pl_ += pegado(bs_, V((0, 0, z0_ + 0.035)) + d_ * 0.6, -d_, 0.010, 0.006, 0.0012, T, lift=0.0180, r=0.3)
    if pk_: parts.append(piece_object("bolsas-faldon", pk_, 0.7, 0.0, weights_from=c.body, arms=False))
    if pl_:
        parts.append(glow_object("bolsas-faldon-luces", pl_, 1.2, weights_from=c.body, arms=False))
    parts.append(cinturon(c, dict(over=parts, edge=G, z=1.04, color=0x262b22, buckle=G, glow=T, cross=False, maxX=0.17,
                                  pouches=[(58, 0.076, 0.110, 0.020, B), (-58, 0.076, 0.110, 0.020, B), (96, 0.078, 0.128, 0.022, B), (-96, 0.078, 0.128, 0.022, B)],
                                  flap=G, flapColor=B, pouchEdge=G, clasp=T, back=True, backPlate=(G, 0x262b22)), top))
    g = guantes(c, dict(color=B, back=B, cuffColor=DD, cuff=0.065, glow=T, rules=[(0x3a4a2e, lambda p, n: Z(p) < c.wrist_z - 0.085)],
                        lines=[(G, lambda p, n: np.abs(Z(p) - c.wrist_z - 0.058), 0.0022)]))
    parts += g if isinstance(g, list) else [g]
    parts += [brazalete(c, side, c.wrist_z + 0.036, DD, h=0.036, off=0.0042, t=0.0042, name="munequera") for side in ("Left", "Right")]
    parts += botas_kit(c, dict(color=B, dark=DD, trim=G, glow=T, tongue=0, straps=(0.165, 0.225), strapColor=B, panel=D))
    parts += visera(c, dict(alpha=0.18, glass=0xb8f0f2, above=0.016, below=0.018, frame=0x2fb8b0, trim=0x2fb8b0, bandColor=0x1d2220))
    return parts


def atomo(p, x0, z0, r, front=True, w=0.10):
    """The atom: three orbits (ellipses turned 0°, 60°, 120°) round a nucleus, on the front or back of a garment."""
    side = (Y(p) < 0) if front else (Y(p) > 0)
    dx, dz = (X(p) - x0) / r, (Z(p) - z0) / r
    hit = np.hypot(dx, dz) < 0.16
    for deg in (90, 30, 150):
        c_, s_ = math.cos(math.radians(deg)), math.sin(math.radians(deg))
        u, v = dx * c_ + dz * s_, -dx * s_ + dz * c_
        hit |= np.abs(np.hypot(u, v / 0.36) - 1) < w / 0.6
    return side & hit


def atomo_mesh(at, right, up, r, color, t=0.0035):
    """The atom as tubes (three orbits and a nucleus) on a plate facing `front` = right × up."""
    right, up = V(right), V(up)
    pcs = []
    for deg in (90, 30, 150):
        a = math.radians(deg)
        ax, ay = right * math.cos(a) + up * math.sin(a), -right * math.sin(a) + up * math.cos(a)
        ring = [V(at) + ax * (r * math.cos(t_)) + ay * (r * 0.36 * math.sin(t_)) for t_ in np.linspace(0, 2 * math.pi, 41)]
        v_, f_ = pr.tube(ring, t, 6)
        pcs.append(((v_, f_), color))
    fw = right.cross(up)
    pcs.append((caja(V(at), right, fw, up, r * 0.14, r * 0.10, r * 0.14, 0.95), color))
    return pcs


def nuclear(c):
    """PER-001.10 Nuclear: a beige jacket with a high gold-piped collar, a beige plastron with the violet atom between
    two dark gold-piped braces, violet sides under the arms and a violet yoke behind, dark pads on the shoulders, a
    gold band over a dark one with a light on the upper arm, a padded violet band at the elbow, a bracer with a display
    and violet cuffs; on the back a big beige plate with the atom, its dark coupling and a studded strap down to the
    belt; a full beige helmet with violet blocks, a gold brow band, a dark frame in a gold rim round a tinted shield,
    gold ear cups and a respirator with two canisters; beige joggers with violet hips, cargo bags hung on the thighs,
    straps from the belt to the thigh loops, dark knee pads in a gold cradle with a light and a violet band behind the
    knee; beige-backed gloves with dark fingers, gold knuckles and violet cuffs; beige boots with violet panels."""
    B, P, G, T, K = 0xdccfae, 0x40285f, ORO_K, TEAL_K, 0x26242c
    PD, K2, HK = 0x33214d, 0x3a3840, 0x1f1d24
    A = leg_angle
    arm = lambda p: np.abs(X(p)) > 0.19
    tor = lambda p: ~arm(p)
    fr = lambda p: Y(p) < 0.0
    slope = lambda n: np.sqrt(np.clip(1 - n[:, 0] ** 2, 0.03, 1))
    flank = lambda p, n: (np.abs(n[:, 0]) > 0.86) & (np.abs(X(p)) > 0.07) & (Z(p) < 1.36)
    xf, xb, zt, zy = 0.118, 0.100, 1.385, 1.425
    side_f = lambda p, n: tor(p) & fr(p) & (((np.abs(X(p)) > xf) & (Z(p) < zt)) | flank(p, n))
    side_b = lambda p, n: tor(p) & ~fr(p) & ((np.abs(X(p)) > xb) | flank(p, n))
    yoke_b = lambda p, n: tor(p) & ~fr(p) & (Z(p) > zy) & (np.abs(X(p)) > 0.045)
    bands = lambda p: arm(p) & (Z(p) > 1.060) & (Z(p) < 1.175)
    parts = chaqueta(c, dict(color=B, dark=P, trim=G, sleeve=0.92, panels=("puños",), cuffW=0.045, collar=B, collarLining=0x1d1d22, collarH=0.060, collarOpen=7, collarTrimR=0.0045, collarOff=0.020, collarBase=G, neck=0x1d1d22, neckH=0.060,
                             rules=[(P, side_f), (P, side_b), (P, yoke_b), (PD, lambda p, n: bands(p)),
                                    (P, lambda p, n: tor(p) & atomo(p, 0.0, 1.350, 0.056, w=0.040))],
                             lines=[(tono(B, -0.3), lambda p, n: np.where(tor(p) & fr(p), np.abs(X(p)), 1), 0.0012),
                                    (G, lambda p, n: np.where(tor(p) & fr(p) & (Z(p) < zt), np.abs(np.abs(X(p)) - xf) / slope(n), 1), 0.0026),
                                    (G, lambda p, n: np.where(tor(p) & fr(p) & (np.abs(X(p)) > xf), np.abs(Z(p) - zt), 1), 0.0026),
                                    (G, lambda p, n: np.where(tor(p) & ~fr(p) & (Z(p) < zy), np.abs(np.abs(X(p)) - xb) / slope(n), 1), 0.0026),
                                    (G, lambda p, n: np.where(tor(p) & ~fr(p) & (np.abs(X(p)) > 0.045) & (np.abs(X(p)) < xb), np.abs(Z(p) - zy), 1), 0.0026),
                                    (G, lambda p, n: np.where((Z(p) > 1.30) & (Z(p) < 1.455) & (np.abs(n[:, 2]) < 0.6), np.abs(np.abs(X(p)) - 0.192) / slope(n), 1), 0.0022),
                                    (0x1d1d22, lambda p, n: np.where(arm(p), np.abs(Z(p) - 1.062), 1), 0.0045),
                                    (T, lambda p, n: np.where(arm(p), np.abs(Z(p) - 1.062), 1), 0.0014)]))
    top = parts[0]
    bt_ = surface(top)
    up, lit, gear, alit, agear = V((0, 0, 1)), [], [], [], []
    for side, sx in (("Left", 1), ("Right", -1)):
        # on the upper arm a gold band over a dark one with a light; gold rings at the padded elbow band's edges
        sel = (np.abs(c.co[:, 2] - 1.32) < 0.012) & (c.co[:, 0] * sx > 0.19)
        if sel.any():
            acx, acy = float(c.co[sel][:, 0].mean()), float(c.co[sel][:, 1].mean())
            agear += parche(bt_, (acx, acy), sx, 28, 152, 1.329, 1.352, 0.0015, 0.004, G)
            agear += parche(bt_, (acx, acy), sx, 28, 152, 1.296, 1.329, 0.0015, 0.005, K, G)
        parts.append(brazalete(c, side, 1.175, G, h=0.010, off=0.0085, name="aro-codo"))
        parts.append(brazalete(c, side, 0.972, G, h=0.012, off=0.0085, name="aro-puño"))
        for z_, kind in ((1.312, "luz"), (1.010, "brazal")):
            sel = (np.abs(c.co[:, 2] - z_) < 0.01) & (c.co[:, 0] * sx > 0.19)
            if not sel.any():
                continue
            hit = sobre(bt_, (sx * 0.6, float(c.co[sel][:, 1].mean()), z_), (-sx, 0, 0))[0]
            if hit is None:
                continue
            fw = V((sx, 0, 0))
            rt = up.cross(fw)
            if kind == "luz":
                alit.append((caja(hit + fw * 0.0075, rt, fw, up, 0.009, 0.002, 0.005, 0.8), T))
            else:
                # the bracer on the forearm: a beige plate framed in gold with a display
                agear.append((caja(hit + fw * 0.004, rt, fw, up, 0.017, 0.005, 0.029, 0.4), B))
                agear += marco(hit + fw * 0.0085, rt, fw, up, 0.017, 0.029, 0.0026, 0.003, G)
                alit.append((caja(hit + fw * 0.0095, rt, fw, up, 0.009, 0.0015, 0.014, 0.5), T))
    # on the columns outside the braces: a violet badge framed in gold, a dark device with a light, two small pouches
    fwf, rtf = V((0, -1, 0)), V((1, 0, 0))
    for x_, z_, kind in ((0.103, 1.392, "badge"), (-0.103, 1.392, "device"), (0.103, 1.285, "pouch"), (-0.103, 1.285, "pouch")):
        hit = sobre(bt_, (x_, -0.6, z_), (0, 1, 0))[0]
        if hit is None:
            continue
        if kind == "badge":
            gear.append((caja(hit + fwf * 0.003, rtf, fwf, up, 0.0145, 0.003, 0.019, 0.45), G))
            gear.append((caja(hit + fwf * 0.0045, rtf, fwf, up, 0.0105, 0.003, 0.015, 0.45), P))
        elif kind == "device":
            gear.append((caja(hit + fwf * 0.004, rtf, fwf, up, 0.013, 0.005, 0.020, 0.4), K))
            gear += marco(hit + fwf * 0.0085, rtf, fwf, up, 0.013, 0.020, 0.0022, 0.003, G)
            lit.append((caja(hit + fwf * 0.0095, rtf, fwf, up, 0.006, 0.0015, 0.004, 0.8), T))
        else:
            gear.append((caja(hit + fwf * 0.006, rtf, fwf, up, 0.0135, 0.007, 0.021, 0.4), B))
            gear += marco(hit + fwf * 0.0125, rtf, fwf, up, 0.0135, 0.021, 0.0022, 0.003, G)
            gear.append((caja(hit + fwf * 0.0135 + up * 0.011, rtf, fwf, up, 0.0145, 0.002, 0.009, 0.4), P))
    # dark pads over the shoulders (the harness's yoke), from the plate's corners behind to the chest
    for sx in (1, -1):
        gear += correa(bt_, [(sx * 0.074, 0.125, 1.395), (sx * 0.094, 0.085, 1.445), (sx * 0.112, 0.02, 1.470), (sx * 0.108, -0.055, 1.455), (sx * 0.100, -0.095, 1.432)],
                       0.050, K2, G, off=0.0045, thick=0.005)
    if gear: parts.append(piece_object("equipo-pecho", gear, 0.55, 0.1, weights_from=c.body, arms=False))
    if lit: parts.append(glow_object("equipo-luces", lit, 1.8, weights_from=c.body, arms=False))
    if agear: parts.append(piece_object("equipo-brazo", agear, 0.55, 0.1, weights_from=c.body, arms=True))
    if alit: parts.append(glow_object("equipo-brazo-luces", alit, 1.8, weights_from=c.body, arms=True))
    lp = cargo(c, dict(color=B, trim=G, knee=0x24242a, kneeZ=(0.455, 0.640), kneeA=33, kneeForma=2.8, kneeDome=0.016, kneeCrescent=G, kneeGlow=T, bag=0.020,
                       rules=[(P, lambda p, n: (np.abs(A(p)) > 50) & (Z(p) > 0.470) & (Z(p) < 0.560)),
                              (P, lambda p, n: (np.abs(A(p)) > 112) & (Z(p) > 0.625) & (Z(p) < 0.655)),
                              (P, lambda p, n: (np.abs(X(p)) > 0.085) & (Z(p) > 0.930) & (Z(p) < 1.02)),
                              (P, lambda p, n: (np.abs(X(p)) > 0.092) & (Z(p) > 0.815) & (Z(p) < 0.94) & (A(p) > 10) & (A(p) < 75))],
                       lines=[(G, lambda p, n: np.where(np.abs(A(p)) > 50, np.minimum(np.abs(Z(p) - 0.470), np.abs(Z(p) - 0.560)), 1), 0.0024),
                              (G, lambda p, n: np.where(np.abs(X(p)) > 0.085, np.abs(Z(p) - 0.930), 1), 0.0024)]))
    legs = lp[0]
    parts += lp
    parts += bolsas_muslo(c, legs, [(sx, 54, 0.800, 0.064, 0.100, 0.034, B, B, G) for sx in (1, -1)], G, glow=T)
    pz, ph = 1.345, 0.118
    parts += arnes_kit(c, top, legs, dict(color=G, trim=HK, w=0.025, edge=0.0030, x=0.084, legStrapColor=G, legStrapTrim=HK, legStrapW=0.026, loopColor=PD, loopTrim=G, loopW=0.036, loopTilt=0.022, chest=False, backStrap=False, legZ=0.765,
                                          front=lambda sx: [(sx * 0.082, -0.16, 1.04), (sx * 0.082, -0.16, 1.20), (sx * 0.086, -0.14, 1.36), (sx * 0.094, -0.07, 1.455),
                                                            (sx * 0.097, 0.03, 1.47), (sx * 0.092, 0.10, 1.425)],
                                          back=lambda sx: [(sx * 0.092, 0.10, 1.425), (sx * 0.078, 0.12, 1.40), (sx * 0.070, 0.125, 1.37)],
                                          legStraps=lambda sx: [(sx * 0.082, -0.16, 1.00), (sx * 0.088, -0.15, 0.90), (sx * 0.094, -0.135, 0.815)],
                                          plate=B, plateEdge=G, plateW=0.098, plateH=ph, plateZ=pz))
    # the atom on the back plate, the dark coupling under it and the studded strap down to the belt
    ys = [h_.y for h_ in (bt_.ray_cast(V((x_, 0.6, z_)), V((0, -1, 0)))[0] for x_ in np.linspace(-0.098, 0.098, 7) for z_ in np.linspace(pz - ph, pz + ph, 5)) if h_ is not None]
    py = (max(ys) if ys else 0.12) + 0.006
    parts.append(piece_object("placa-atomo", atomo_mesh(V((0, py + 0.0085, pz + 0.004)), (-1, 0, 0), (0, 0, 1), 0.062, P), 0.5, 0.0, weights_from=c.body, arms=False))
    tira = correa(bt_, [(0, 0.14, pz - ph - 0.040), (0, 0.13, 1.15), (0, 0.12, 1.075)], 0.058, HK, G)
    bk, rb, ub = V((0, 1, 0)), V((-1, 0, 0)), V((0, 0, 1))
    tira.append((caja(V((0, py - 0.001, pz - ph - 0.022)), rb, bk, ub, 0.044, 0.007, 0.026, 0.35), K))
    tira += marco(V((0, py + 0.0065, pz - ph - 0.022)), rb, bk, ub, 0.044, 0.026, 0.003, 0.003, G)
    for z_ in (1.165, 1.13, 1.095):
        hit = bt_.ray_cast(V((0, 0.6, z_)), V((0, -1, 0)))[0]
        if hit is not None:
            tira.append((caja(hit + V((0, 0.0085, 0)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.0045, 0.002, 0.0045, 0.9), G))
    if tira: parts.append(piece_object("tira-espalda", tira, 0.55, 0.0, weights_from=c.body, arms=False))
    parts.append(cinturon(c, dict(over=parts, z=1.04, color=0x2a2433, buckle=0x2a2a30, buckleIn=G, studs=G, glow=T, cross=False, maxX=0.17, glowClasp=True,
                                  pouches=[(36, 0.082, 0.108, 0.020, B), (-36, 0.082, 0.108, 0.020, B), (76, 0.074, 0.104, 0.020, B), (-76, 0.074, 0.104, 0.020, B),
                                           (140, 0.084, 0.104, 0.020, B), (-140, 0.084, 0.104, 0.020, B), (180, 0.086, 0.096, 0.020, P)], flap=G, pouchEdgeW=0.0065), top))
    g = guantes(c, dict(color=0x1d1d22, back=B, backTo=0.076, knuckles=G, cuffColor=PD, cuff=0.050, glow=T, off=0.0045,
                        lines=[(G, lambda p, n: np.minimum(np.abs(Z(p) - (c.wrist_z + 0.015)), np.abs(Z(p) - (c.wrist_z + 0.047))), 0.0040)]))
    parts += g if isinstance(g, list) else [g]
    parts += botas_kit(c, dict(color=B, dark=P, trim=G, glow=T, collar=B, straps=(0.170,), strapColor=G))
    # the helmet: a full shell over the head and nape with the face open; violet blocks on the crown, a gold band over
    # the brow, gold ear cups with teal lights; a tinted shield in a dark frame inside a gold rim, and a respirator
    eye = pr.FACE[c.P["base"]]["eye"]
    zc, hz, th0, R0 = eye[2] - 0.030, 0.088, math.radians(64), 0.132
    zb = zc + hz
    hm = casco(c, dict(color=B, color2=B, rimFront=eye[2] + 0.050, rimBack=1.535, brim=0.0, off=0.030, cups=G, cupFace=0x2a2a30, glow=T, visor=None,
                       rules=[(0x1d1d22, lambda p, n: (Y(p) > 0.03) & (Z(p) < 1.566)),
                              (P, lambda p, n: (np.abs(X(p)) < 0.036) & (Z(p) > zb + 0.046) & (Y(p) < 0.030)),
                              (P, lambda p, n: (np.abs(X(p)) < 0.027) & (Y(p) > 0.055) & (Z(p) > zb + 0.010)),
                              (P, lambda p, n: (np.abs(np.abs(X(p)) - 0.073) < 0.020) & (Z(p) > zb + 0.030) & (Y(p) > -0.090) & (Y(p) < 0.075)),
                              (P, lambda p, n: (np.abs(np.abs(X(p)) - 0.064) < 0.015) & (Y(p) > 0.070) & (Z(p) > 1.635) & (Z(p) < 1.690)),
                              (P, lambda p, n: (np.abs(np.abs(X(p)) - 0.070) < 0.021) & (Y(p) < -0.03) & (Z(p) > zb + 0.032) & (Z(p) < zb + 0.074)),
                              (G, lambda p, n: (Y(p) < -0.02) & (Z(p) < zb + 0.022) & (np.abs(X(p)) < 0.085))],
                       cupRing=G, lines=[(G, lambda p, n: np.where(Y(p) > 0, np.abs(Z(p) - 1.590), 1), 0.022)]))
    parts += hm
    # the tinted shield, cut to the oval face opening; round it a dark frame inside a gold rim
    shield = visor(c, dict(color=0xa8dcea, alpha=0.32, glow=None, cen=V((0, -0.005, zc)), radius=R0 - 0.012, wide=64, low=zc - hz, high=zc + hz))
    for v in shield.data.vertices:
        th = math.atan2(v.co.x, -(v.co.y + 0.005))
        u, w = th / th0, (v.co.z - zc) / hz
        k = math.hypot(u, w)
        if k > 1:
            th, z = th / k, zc + (v.co.z - zc) / k
            r = math.hypot(v.co.x, v.co.y + 0.005)
            v.co = V((math.sin(th) * r, -0.005 - math.cos(th) * r, z))
    shield.data.update()
    parts.append(shield)
    oval = lambda k_, r_: [V((math.sin(th0 * k_ * math.cos(t)) * r_, -0.005 - math.cos(th0 * k_ * math.cos(t)) * r_, zc + hz * k_ * math.sin(t))) for t in np.linspace(0, 2 * math.pi, 49)]
    pr_ = [(pr.tube(oval(1.0, R0), 0.0090, 8), G), (pr.tube(oval(0.90, R0 + 0.002), 0.0100, 8), 0x1d1d22)]
    # (the light over the brow)
    hit = surface(hm[0]).ray_cast(V((0, -0.6, zb + 0.012)), V((0, 1, 0)))[0]
    if hit is not None:
        pr_.append((caja(hit + V((0, -0.002, 0)), (1, 0, 0), (0, -1, 0.3), (0, 0.3, 1), 0.017, 0.003, 0.0055, 0.7), T))
    # (a light module at the back of the helmet)
    hit = surface(hm[0]).ray_cast(V((0, 0.6, 1.70)), V((0, -1, 0)))[0]
    if hit is not None:
        pr_.append((caja(hit + V((0, 0.006, 0)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.020, 0.008, 0.016, 0.7), 0x2a2a30))
        pr_.append((caja(hit + V((0, 0.0145, 0)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.012, 0.002, 0.008, 0.7), T))
    # the respirator: a dark half mask over the mouth and nose, a round filter in a gold ring in front and a canister
    # at each side, a gold bar along each jaw to the ear cup
    head = c.co[(c.W["Head"] > 0.9) & (np.abs(c.co[:, 2] - (eye[2] - 0.070)) < 0.006) & (np.abs(c.co[:, 0]) < 0.02)]
    my = float(head[:, 1].min()) if len(head) else -0.11
    mz = eye[2] - 0.070
    pr_.append((caja(V((0, my - 0.006, mz + 0.002)), (1, 0, 0), (0, -1, 0), (0, 0, 1), 0.046, 0.022, 0.040, 0.9), 0x2a2a30))
    pr_.append((caja(V((0, my - 0.029, mz - 0.006)), (1, 0, 0), (0, -1, 0), (0, 0, 1), 0.022, 0.006, 0.022, 0.97), G))
    pr_.append((caja(V((0, my - 0.033, mz - 0.006)), (1, 0, 0), (0, -1, 0), (0, 0, 1), 0.016, 0.006, 0.016, 0.97), 0x1d1d22))
    for sx in (1, -1):
        cf = V((sx * 0.55, -1, 0)).normalized()
        cr = V((0, 0, 1)).cross(cf).normalized()
        at = V((sx * 0.047, my - 0.004, mz - 0.014))
        pr_.append((caja(at, cr, cf, (0, 0, 1), 0.019, 0.012, 0.019, 0.97), 0x2a2a30))
        pr_.append((caja(at + cf * 0.012, cr, cf, (0, 0, 1), 0.015, 0.003, 0.015, 0.97), G))
        pr_.append((caja(at + cf * 0.014, cr, cf, (0, 0, 1), 0.010, 0.003, 0.010, 0.97), 0x1d1d22))
        bar = [V((sx * 0.060, my + 0.004, mz - 0.014)), V((sx * 0.074, my + 0.036, mz - 0.014)), V((sx * 0.086, my + 0.072, mz - 0.004)), V((sx * 0.090, my + 0.105, mz + 0.016))]
        pr_.append((pr.tube(bar, 0.0075, 8), G))
    rim = piece_object("casco-aro", pr_, 0.4, 0.3, joint="Head")
    parts.append(rim)
    return parts


def guardias(c):
    """PER-001.13 Guardias y cuidadores: the kit in beige and dark green with gold piping and teal lights; the dark
    green covers the jacket's shoulders, princess bands and sides and the joggers' front and seat down to the knee
    pads; a dark green harness with gold buckles and a beige back plate with the green sprout, flap pockets on the
    thighs, a belt with pouches, beige-backed gloves, high boots and the visor."""
    B, D, G, T = 0xdccfae, 0x2b3826, ORO_K, TEAL_K
    # (behind, the yoke stays beige: the dark green comes in from the armholes and closes towards the waist)
    tor = lambda p: np.abs(X(p)) < 0.19
    xbk = lambda z: 0.060 + 0.105 * ss(1.14, 1.40, z)
    sprout = lambda p, x0, z0, s_, front=True: brote(p, x0, z0, s_, front, lean=40, width=0.42, hollow=0.70)
    # (the dark green of the shoulders: a strip along the shoulder's top and the arm's outer face down to the shield,
    # not the whole shoulder; behind, dark between the straps too: the beige is left on the shoulder blades)
    of_, cr_ = brazo_fuera(c)
    cap = lambda p: ((np.abs(X(p)) > 0.128) & (cr_(p) > -0.040)) | (~tor(p) & (of_(p) > 0.004) & (Z(p) > 1.345))
    parts = chaqueta(c, dict(color=B, dark=D, trim=G, leaf=0xb0a02c, leafFn=sprout, leafSize=0.066, leafX=0.055, leafZ=1.372,
                             collarOpen=26, collarH=0.062, collarOff=0.012, collarLining=0x1c211a, neck=0x1c211a,
                             roll=dict(h=0.046, t=0.0075, color=D, trim=G),
                             panels=("puños", "lados", "tapeta"), ladosX=(0.112, 0.40), placketW=0.0095,
                             rules=[(D, lambda p, n: tor(p) & (Y(p) > 0) & (Z(p) < 1.405) & ((np.abs(X(p)) > xbk(Z(p))) | ((np.abs(X(p)) < 0.070) & (Z(p) < 1.30)))),
                                    (D, lambda p, n: cap(p))],
                             lines=[(G, lambda p, n: np.where(tor(p) & (Y(p) > 0) & (Z(p) < 1.405), np.abs(np.abs(X(p)) - xbk(Z(p))), 1), 0.0036),
                                    (G, lambda p, n: np.where(~tor(p) & (Z(p) > 1.345), np.abs(of_(p) - 0.004), 1), 0.0032),
                                    (G, lambda p, n: np.where((np.abs(X(p)) > 0.128) & tor(p), np.abs(cr_(p) + 0.040), 1), 0.0032)]))
    top = parts[0]
    # a dark green shield framed in gold with a light lying on each upper arm
    bt_ = surface(top)
    gear, lit = [], []
    for sx in (1, -1):
        gear += parche_brazo(c, bt_, sx, 1.246, 1.392, 42, 138, 0.0012, 0.0038, D, G, forma=4, trimR=0.0032)
        sel = (np.abs(c.co[:, 2] - 1.290) < 0.012) & (c.co[:, 0] * sx > 0.19)
        if sel.any():
            lit += pegado(bt_, (sx * 0.6, float(c.co[sel][:, 1].mean()), 1.288), (-sx, 0, 0), 0.006, 0.012, 0.0012, T, lift=0.0056, r=0.8)
    if gear: parts.append(piece_object("parches-brazo", gear, 0.6, 0.0, weights_from=c.body, arms=True))
    if lit: parts.append(glow_object("parches-brazo-luces", lit, 1.6, weights_from=c.body, arms=True))
    # (the teal light at the throat, on the inner collar)
    ni = [o_ for o_ in parts if o_.name.startswith("cuello-interior")]
    thr = pegado(surface(ni[0]), (0.0, -0.6, 1.492), (0, 1, 0), 0.0055, 0.0085, 0.0012, T, lift=0.0020) if ni else []
    if thr: parts.append(glow_object("cuello-luz", thr, 1.6, weights_from=c.body, arms=False))
    # (the joggers: dark green down the inner front of the thigh to the knee pad, over the seat and the inner back;
    # beige on the outside, where the pockets hang; beige and gathered under the knee)
    A = leg_angle
    fa = lambda z: np.interp(z, [0.47, 0.55, 0.66, 0.95], [-100, -24, 3, 6])
    bk = lambda z: np.interp(z, [0.50, 0.60, 0.75, 0.95], [179, 150, 128, 112])
    dark = lambda p: ((Z(p) > 0.47) & ((A(p) < fa(Z(p))) | (A(p) > bk(Z(p))))) | ((np.abs(A(p)) > 48) & (Z(p) > 0.494) & (Z(p) < 0.560))
    lp = cargo(c, dict(color=B, trim=G, knee=D, kneeTrim=G, kneeDome=0.012, kneeCrescent=G, bag=0.016,
                       rules=[(D, lambda p, n: dark(p))],
                       lines=[(G, lambda p, n: np.where((Z(p) > 0.47) & (Z(p) < 0.99), np.minimum(np.abs(A(p) - fa(Z(p))), np.abs(A(p) - bk(Z(p)))) / 500, 1), 0.0034)]))
    legs = lp[0]
    parts += lp
    parts += bolsas_muslo(c, legs, [(sx, 84, 0.775, 0.064, 0.094, 0.030, B, B, None) for sx in (1, -1)], G, glow=T)
    parts += arnes_kit(c, top, legs, dict(color=D, trim=G, leaf=0x6fa83a, leafSize=0.082, plateW=0.078, plate=B, legZ=0.745, loopTilt=0.026, loopBuckle=(0.024, 0.019)))
    parts.append(cinturon(c, dict(over=parts, edge=G, z=1.04, color=0x262b22, buckle=G, glow=T, cross=True, maxX=0.17,
                                  pouches=[(36, 0.070, 0.100, 0.020, B), (-36, 0.070, 0.100, 0.020, B), (74, 0.070, 0.100, 0.020, B), (-74, 0.070, 0.100, 0.020, B), (130, 0.080, 0.100, 0.020, B), (-130, 0.080, 0.100, 0.020, B)],
                                  flap=G), top))
    g = guantes(c, dict(color=0x262b22, back=B, backTo=0.085, backN=0.05, leaf=0x8aa83a, cuffColor=D, cuff=0.065, glow=T,
                        lines=[(G, lambda p, n: np.abs(Z(p) - c.wrist_z - 0.058), 0.0022)]))
    parts += g if isinstance(g, list) else [g]
    parts += botas_kit(c, dict(color=B, dark=D, trim=G, glow=T))
    parts += visera(c, dict(alpha=0.18, glass=0xb8f0f2, above=0.016, below=0.018, frame=0x2fb8b0, trim=0x2fb8b0, bandColor=0x1d2220))
    return parts


UNIFORMES = {
    "guardias": dict(base="hombre", build=guardias, sheet="PER-001.13-guardias-cuidadores.png"),
    "nuclear": dict(base="hombre", build=nuclear, sheet="PER-001.10-nuclear.png", hair=False),
    "obra": dict(base="hombre", build=obra, sheet="PER-001.01-obra.png", hair=False),
    "entrenamiento": dict(base="hombre", build=entrenamiento, sheet="PER-001.03-entrenamiento.png"),
    "quirofano": dict(base="hombre", build=quirofano, sheet="PER-001.04-quirofano.png", hair=False),
    "medico": dict(base="hombre", build=medico, sheet="PER-001.15-medico-veterinario.png"),
    "sanitario": dict(base="hombre", build=sanitario, sheet="PER-001.06-sanitario.png"),
    "cocina": dict(base="hombre", build=cocina, sheet="PER-001.07-cocina.png"),
    "mecanico": dict(base="hombre", build=mecanico, sheet="PER-001.02-mecanico.png"),
    "camarero": dict(base="hombre", build=camarero, sheet="PER-001.08-camarero.png"),
    "electricista": dict(base="hombre", build=electricista, sheet="PER-001.09-electricista-solar.png", hair=False),
    "buceo": dict(base="hombre", build=buceo, sheet="PER-001.11-buceo.png"),
    "huerto": dict(base="hombre", build=huerto, sheet="PER-001.12-huerto.png"),
    "informatica": dict(base="hombre", build=informatica, sheet="PER-001.14-informatica.png"),
}


# ── Output ─────────────────────────────────────────────────────────────────────────────────────────────────────────
def render(uid, folder, parts):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 24
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = 640, 960
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Standard"
    for nm, rot, e in (("sol", (50, 0, 30), 4.2), ("contra", (60, 0, 200), 2.0)):
        sun = bpy.data.objects.new(nm, bpy.data.lights.new(nm, "SUN"))
        sun.data.energy = e
        sun.rotation_euler = tuple(math.radians(a) for a in rot)
        scene.collection.objects.link(sun)
    world = bpy.data.worlds.new("fondo")
    scene.world = world
    world.color = (1.4, 1.38, 1.32)
    scene.render.film_transparent = True
    cam = bpy.data.objects.new("camara", bpy.data.cameras.new("camara"))
    scene.collection.objects.link(cam)
    scene.camera = cam
    shots = {
        "frente": ((0.55, -3.6, 1.05), (0, 0, 0.92), 48),
        "espalda": ((0.25, 3.6, 1.05), (0, 0, 0.92), 48),
        "perfil": ((-3.6, -0.15, 1.05), (0, 0, 0.92), 48),
        "torso": ((0.35, -1.6, 1.35), (0, 0, 1.25), 60),
        "cabeza": ((0.5, -1.0, 1.72), (0, 0, 1.66), 85),
        "piernas": ((0.4, -1.8, 0.55), (0, 0, 0.45), 55),
        "espalda-torso": ((-0.35, 1.6, 1.35), (0, 0, 1.25), 60),
        "espalda-piernas": ((-0.4, 1.8, 0.55), (0, 0, 0.45), 55),
        "pies": ((0.55, -1.0, 0.30), (0.0, -0.03, 0.07), 50),
        "pies-detras": ((-0.45, 1.0, 0.30), (0.0, 0.0, 0.07), 50),
    }
    out = []
    for name, (loc, at, lens) in shots.items():
        if VIEWS and name not in VIEWS:
            continue
        cam.location = loc
        cam.rotation_euler = (V(at) - V(loc)).to_track_quat("-Z", "Y").to_euler()
        cam.data.lens = lens
        if name in ("torso", "cabeza", "piernas", "espalda-torso", "espalda-piernas", "pies", "pies-detras"):
            scene.render.resolution_x, scene.render.resolution_y = 800, 800
        else:
            scene.render.resolution_x, scene.render.resolution_y = 640, 960
        scene.render.filepath = os.path.join(folder, f"{uid}-{name}.png")
        bpy.ops.render.render(write_still=True)
        out.append(scene.render.filepath)
    return out


def game_body(c):
    """The skin the uniform leaves showing, without the head: in the game it goes under the person's own head
    (adapters/three/uniforme-modelo.ts), so the faces that are all head go (those that are partly head stay, to overlap
    the person's neck), and it takes the person's own skin material (same base mesh, same UVs): here a plain one."""
    import bmesh
    body = c.body
    W = pr.vgroup_weights(body)["Head"]
    bm = bmesh.new()
    bm.from_mesh(body.data)
    bm.verts.ensure_lookup_table()
    gone = [f for f in bm.faces if all(W[v.index] > 0.9 for v in f.verts)]
    bmesh.ops.delete(bm, geom=gone, context="FACES")
    bm.to_mesh(body.data)
    bm.free()
    body.data.update()
    body.name = body.data.name = "piel"
    body.data.materials.clear()
    body.data.materials.append(material("piel", int(c.P.get("skin", 0xc08865)), 0.6))
    return body


def lighten_parts(objs, budget=2500, tex=512):
    """For the web: each dense mesh decimated towards `budget` vertices, its textures down to `tex` px."""
    for o in objs:
        if o.type != "MESH":
            continue
        n = len(o.data.vertices)
        if n > budget:
            m = o.modifiers.new("decimar", "DECIMATE")
            m.ratio = max(0.12, budget / n)
            pr.select_only([o], o)
            bpy.ops.object.modifier_apply(modifier=m.name)
    for img in bpy.data.images:
        if img.size[0] > tex:
            img.scale(tex, tex)
            img.pack()


def export_uniform(path, parts, rig):
    pr.select_only(parts + [rig], rig)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_skins=True, export_animations=False,
                              use_selection=True, export_apply=False, export_materials="EXPORT",
                              export_image_format="JPEG", export_jpeg_quality=85)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from glb_ligero import lighten
    lighten(path)


# the bases each uniform is made for (args: the 5th, a list; by default both)
BASES = [s for s in ARGS[4].split(",") if s] if len(ARGS) > 4 else ["hombre", "mujer"]


def main():
    ids = ONLY or list(UNIFORMES)
    os.makedirs(OUT_DIR, exist_ok=True)
    blend = bpy.data.filepath
    first = True
    for uid in ids:
        U = UNIFORMES[uid]
        for base in sorted(BASES or [U["base"]], key=lambda b: b != U["base"]):
            if not first:
                bpy.ops.wm.open_mainfile(filepath=blend)
            first = False
            c = Cuerpo(U.get("who") if base == U["base"] and U.get("who") else MANIQUI[base])
            # the wrist's height: where the hand starts
            hand = c.W["HandLeft"] > 0.5
            c.wrist_z = float(c.co[hand][:, 2].max())
            parts = U["build"](c)
            c.add_hair(cover=not U.get("hair", True))
            c.strip()
            rig = pr.game_rig(c.person + parts)
            print("UNIFORME", uid, base, "piezas", len(parts))
            if OUT_RENDERS and base == U["base"]:
                os.makedirs(OUT_RENDERS, exist_ok=True)
                render(uid, OUT_RENDERS, parts)
            body = game_body(c)
            lighten_parts(parts + [body])
            path = os.path.join(OUT_DIR, f"{uid}-{base}.glb")
            export_uniform(path, parts + [body], rig)
            print("GLB", path, os.path.getsize(path))


if not os.environ.get("UNIFORMES_SIN_MAIN"):
    main()
