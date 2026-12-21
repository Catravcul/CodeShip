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

sm = pr.smoothstep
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


def piece_object(name, pieces, rough=0.6, metal=0.0, weights_from=None, joint=None):
    o = pr.palette_mesh(name, pieces, rough, metal)
    if joint:
        pr.rigid(o, joint)
    elif weights_from is not None:
        pr.with_skin(o, weights_from, 8)
    return o


# ── The body that wears it ─────────────────────────────────────────────────────────────────────────────────────────
class Cuerpo:
    """A person without their clothes, and what the garments need from them."""

    def __init__(self, pid):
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


def cuello(c, color, h=0.030, z=1.495, off=0.010, name="cuello", trim=None):
    """A stand collar (mandarin, chef's, coverall): a band round the neck, `h` high around `z`; a piped top edge."""
    sel = (np.abs(c.co[:, 2] - z) < 0.008) & (c.W["Head"] < 0.6)
    pts = c.co[sel]
    sec = [(0.0, -h / 2), (0.004, -h / 2), (0.004, h / 2), (0.0, h / 2)]
    obj = pr.hug_ring(name, pts, (0, 0, 1), off, sec, color, 0.8)
    if trim is not None:
        paint(obj, [], color, 0.8, size=256, lines=[(trim, lambda p, n: np.abs(Z(p) - (z + h / 2 - 0.003)), 0.003)])
    pr.with_skin(obj, c.body, 8)
    return obj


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
    if o.get("armhole"):
        inc &= (np.abs(x) < o["armhole"]) | (z < 1.30)
    obj, used = pr.shell(c.body, inc, o.get("off", 0.0025), o.get("name", "malla"), smooth=4, bvh=c.bvh, edge_smooth=20)
    pr.cut_below(obj, o.get("legHem", 0.30))
    pr.hem_band(obj, 0.0015)
    c.hidden |= inc & (z < neck - 0.02) & (z > o.get("legHem", 0.30) + 0.02) & ((np.abs(x) < (o.get("strap", 1) - 0.015)) | (z < 1.27))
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
    obj, used = pr.shell(c.body, inc, o.get("off", 0.0022), "guantes", smooth=2, bvh=None, edge_smooth=10)
    pr.hem_band(obj, 0.002)
    c.hidden |= (hand > 0.6)
    rules = []
    if o.get("back"):
        # the back of the hand (outwards, away from the palm: the palms face the thighs)
        rules.append((o["back"], lambda p, n: (n[:, 0] * np.sign(p[:, 0]) > 0.35) & (p[:, 2] > c.wrist_z - 0.11)))
    if o.get("cuffColor"):
        rules.append((o["cuffColor"], lambda p, n: p[:, 2] > c.wrist_z + 0.012))
    paint(obj, rules, o["color"], o.get("rough", 0.6))
    return obj


def botas(c, o):
    b = dict(color=o["color"], sole=o.get("sole", 0x1a1a1c), laces=o.get("laces", 0x3a3a3e), top=o.get("top", 0.16),
             soleH=o.get("soleH", 0.032))
    parts, hid = pr.build_boots(c.body, c.W, c.co, c.bvh, dict(c.P, boots=b))
    c.hidden |= hid
    up = parts[0]
    rules = []
    if o.get("trim"):
        # a coloured band round the ankle and the toe cap
        rules.append((o["trim"], lambda p, n: p[:, 2] > b["top"] - 0.03))
        rules.append((o["trim"], lambda p, n: (p[:, 1] < -0.10) & (p[:, 2] < 0.06)))
    if o.get("side"):
        rules.append((o["side"], lambda p, n: (np.abs(n[:, 0]) > 0.6) & (p[:, 2] > 0.04) & (p[:, 2] < b["top"] - 0.03) & (np.abs(p[:, 1] + 0.02) < 0.05)))
    paint(up, rules, b["color"], 0.6)
    return parts


def cinturon(c, o, garment):
    """A belt round the garment at z, with pouches: [(angle°, width, height, depth, colour)] (0° front, 90° left)."""
    z = o.get("z", 1.0)
    surf = surface(garment)
    pts = np.array([tuple(v.co) for v in garment.data.vertices if abs(v.co.z - z) < 0.02 and abs(v.co.x) < o.get("maxX", 0.185)])
    line = pr.hug(pts, (0, 0, 1), 0.002, 64)
    h, t = o.get("h", 0.045), o.get("t", 0.008)
    sec = [(0, -h / 2), (t, -h / 2), (t, h / 2), (0, h / 2)]
    pieces = [(pr.band(line, V((0, 0, 1)), sec), o["color"])]
    if o.get("buckle"):
        q, d = line[len(line) * 3 // 4] if False else min(line, key=lambda qd: qd[0].y)
        pieces.append((oriented(rounded_box((0, 0, 0), 0.032, 0.008, 0.024, 0.5), q + d * (t + 0.004), (1, 0, 0), d, (0, 0, 1)), o["buckle"]))
        if o.get("glow"):
            pieces.append((oriented(rounded_box((0, 0, 0), 0.012, 0.003, 0.010, 0.8), q + d * (t + 0.012), (1, 0, 0), d, (0, 0, 1)), o["glow"]))
    for ang, w, hh, dd, col in o.get("pouches", []):
        a = math.radians(ang)
        want = V((math.sin(a), -math.cos(a), 0))
        q, d = max(line, key=lambda qd: qd[1].dot(want))
        side = V((0, 0, 1)).cross(d).normalized()
        at = q + d * (t + dd) + V((0, 0, -hh * 0.35))
        pieces.append((oriented(rounded_box((0, 0, 0), w / 2, dd, hh / 2, 0.45), at, side, d, (0, 0, 1)), col))
        # the flap
        pieces.append((oriented(rounded_box((0, 0, 0), w / 2 + 0.002, dd + 0.002, hh * 0.14, 0.6), at + V((0, 0, hh * 0.40)), side, d, (0, 0, 1)), o.get("flap", col)))
    return piece_object("cinturon", pieces, 0.6, 0.0, weights_from=c.body)


def placa(c, garment, test, off, color, name, rough=0.5, trim=None, glow=None):
    """A pad over part of a garment (knee, shoulder, shin): the garment's faces where test(p) holds, lifted `off`."""
    co = np.array([tuple(v.co) for v in garment.data.vertices])
    inc = np.array([test(V(p)) for p in co])
    obj, used = pr.shell(garment, inc, off, name, smooth=6, bvh=None, edge_smooth=16)
    # a thickness: solidify
    m = obj.modifiers.new("grosor", "SOLIDIFY")
    m.thickness = off * 0.8
    m.offset = -1
    pr.select_only([obj], obj)
    bpy.ops.object.modifier_apply(modifier=m.name)
    obj.data.materials.append(material(name, color, rough))
    if trim is not None:
        obj.data.materials.append(material(name + "-borde", trim, rough))
        # the rim (faces near the open edge) in the trim colour
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        rim = set()
        for e in bm.edges:
            if e.is_boundary or len(e.link_faces) == 1:
                rim |= {f.index for v in e.verts for f in v.link_faces}
        bm.free()
        for f in obj.data.polygons:
            if f.index in rim:
                f.material_index = 1
    return obj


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
    # ear cups with a light ring
    for sx in ((1, -1) if o.get("cups", 1) is not None else ()):
        th = sx * math.radians(90)
        at = cen + V((sx * (r_at(th, -0.25) + off + 0.008), 0.012, -0.028))
        d = V((sx, 0, 0))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.034, 0.012, 0.040, 0.9), at, (0, 1, 0), d, (0, 0, 1)), o.get("cups", 0x3a3d42)))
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
AMARILLO, GRAFITO, MARFIL, VERDE_VIVO, TURQUESA = 0xe8b21a, 0x3d4045, 0xeee6d4, 0x8fd14f, 0x6fe6e0
VERDE_HOJA = 0x6a9a3a


def hoja(p, x0, z0, size, front=True, tilt=0.0):
    """The sanctuary's leaf (a pointed oval with its midrib left in the cloth's colour) on the front or back."""
    side = (p[:, 1] < 0) if front else (p[:, 1] > 0)
    u = (p[:, 0] - x0) / (size * 0.55)
    v = (p[:, 2] - z0) / size
    inside = (np.abs(u) < (1 - v ** 2).clip(0) ** 0.8) & (np.abs(v) < 1)
    rib = np.abs(u) < 0.10
    return side & inside & ~rib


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
        ok = (cnt[k] > 50) & (z < 0.97)
        cx = np.where(ok, mx[k], cx)
        cy = np.where(ok, my[k], cy)
    return np.degrees(np.arctan2((X(p) - sx * cx) * sx, -(Y(p) - cy)))


def arm_out(p, n):
    """Points of a sleeve (out past the torso)."""
    return np.abs(X(p)) > 0.19


def obra(c):
    """PER-001 Obra: yellow henley with a dark front and back panel, two-tone trousers with shin guards, padded harness
    with thigh loops, belt with pouches and a tool holster, knee and shoulder pads, gloves, boots, helmet."""
    parts = []
    top = camisa(c, dict(color=AMARILLO, sleeve=1.215, hem=1.00, ease=0.010, neckFront=1.475, neckBack=1.515, crease=0.5, rough=0.85))
    edge_w = lambda p: 0.100 + 0.055 * ss(1.02, 1.30, Z(p))
    panel = lambda p: (np.abs(X(p)) < edge_w(p)) & (np.abs(X(p)) > 0.018 + 0.008 * ss(1.30, 1.05, Z(p)))
    paint(top, [
        (GRAFITO, lambda p, n: panel(p) & (Z(p) < 1.40) & ~arm_out(p, n)),
        (GRAFITO, lambda p, n: arm_out(p, n) & (Z(p) < 1.245)),                       # the sleeve's cuff
        (VERDE_HOJA, lambda p, n: hoja(p, 0.0, 1.22, 0.040, front=True)),               # the sanctuary's leaf
        (VERDE_HOJA, lambda p, n: hoja(p, 0.0, 1.13, 0.026, front=False)),
    ], AMARILLO, 0.85, lines=[
        (MARFIL, lambda p, n: np.where(~arm_out(p, n) & (Z(p) < 1.40), np.abs(np.abs(X(p)) - edge_w(p)), 1), 0.003),
        (AMARILLO, lambda p, n: np.where(~arm_out(p, n) & (Z(p) < 1.40) & (Y(p) < 0), np.abs(np.abs(X(p)) - 0.075 - 0.02 * np.sin(Z(p) * 14)), 1), 0.002),
        (GRAFITO, lambda p, n: np.where((Y(p) < 0) & (Z(p) > 1.36), np.abs(X(p)), 1), 0.0035),   # the placket
    ])
    parts.append(top)
    legs = pantalon(c, dict(color=GRAFITO, hem=0.07, cut=0.205, flare=0.0, waist=1.035, jogger={"from": 0.40, "ease": 0.010, "cuff": 0.16}))
    A = leg_angle
    thigh = lambda p: (Z(p) > 0.56) & (Z(p) < 0.98)
    shin = lambda p: (Z(p) < 0.40)
    paint(legs, [
        # the thigh's front: a wide yellow strip on the inner front, graphite on the outer front, yellow on the outer side
        (AMARILLO, lambda p, n: thigh(p) & (A(p) > -95) & (A(p) < -30 + 8 * np.sin(Z(p) * 14))),
        (AMARILLO, lambda p, n: (Z(p) > 0.40) & (Z(p) < 0.98) & (A(p) > 50 + 8 * np.sin(Z(p) * 11)) & (A(p) < 108)),
        (AMARILLO, lambda p, n: (((np.abs(X(p)) - 0.082) / 0.084) ** 2 + ((Z(p) - 0.505) / 0.108) ** 2 < 1) & (Y(p) < 0.0)),   # the knee pad's rim
        # below the knee: the ivory shin guard in front, edged graphite, yellow on the sides, graphite behind
        (MARFIL, lambda p, n: shin(p) & (np.abs(A(p) - 5) < 34 - 10 * ss(0.30, 0.20, Z(p))) & (Z(p) > 0.20)),
        (AMARILLO, lambda p, n: shin(p) & (A(p) > 70) & (A(p) < 100) & (Z(p) > 0.17)),
        (AMARILLO, lambda p, n: (Z(p) < 0.215) & (Z(p) > 0.17)),                            # the ankle band
        (GRAFITO, lambda p, n: (Z(p) > 0.985)),                                          # the waistband
        (0x2e3034, lambda p, n: Z(p) < 0.17),                                            # the cuff bloused over the boot
    ], GRAFITO, 0.85, lines=[
        (0x2e3034, lambda p, n: np.where(shin(p) & (Z(p) > 0.2), np.abs(np.abs(A(p) - 5) - (34 - 10 * ss(0.30, 0.20, Z(p)))), 99) / 900, 0.004),
        (AMARILLO, lambda p, n: np.where(shin(p) & (Z(p) > 0.20), np.abs(np.abs(A(p) - 5) - (40 - 10 * ss(0.30, 0.20, Z(p)))), 99) / 900, 0.003),
        (AMARILLO, lambda p, n: np.where(thigh(p), np.abs(A(p) - 18 - 10 * np.sin(Z(p) * 9)), 99) / 900, 0.002),
        (MARFIL, lambda p, n: np.where((Z(p) > 0.40) & (Z(p) < 0.98), np.abs(A(p) - 50 - 8 * np.sin(Z(p) * 11)), 99) / 900, 0.0025),
    ])
    parts.append(legs)
    for sx in (1, -1):
        side = "I" if sx > 0 else "D"
        parts.append(placa(c, legs, lambda p, sx=sx: ((p.x * sx - 0.082) / 0.080) ** 2 + ((p.z - 0.505) / 0.102) ** 2 < 1 and p.y < 0.0,
                           0.018, 0x6e7278, f"rodillera{side}", 0.3, trim=AMARILLO, glow=TURQUESA))
        parts.append(placa(c, top, lambda p, sx=sx: p.z > 1.25 and p.x * sx > 0.165 and abs(p.y) < 0.09,
                           0.012, AMARILLO, f"hombrera{side}", 0.4, trim=0x3a3d42))
    parts.append(cinturon(c, dict(z=1.010, h=0.062, color=0x3a3d42, buckle=0xb8bcc2, glow=AMARILLO, flap=MARFIL,
                                  pouches=[(38, 0.065, 0.075, 0.020, MARFIL), (-38, 0.065, 0.075, 0.020, MARFIL),
                                           (95, 0.060, 0.090, 0.024, 0x5a5d63), (-95, 0.060, 0.090, 0.024, 0x5a5d63),
                                           (150, 0.050, 0.110, 0.022, 0x5a5d63), (-150, 0.050, 0.070, 0.020, AMARILLO)]), legs))
    parts.append(arnes(c, top, legs, dict(pad=MARFIL, web=0x24262a, buckle=0xb8bcc2, plate=0x4a4d52, trim=AMARILLO, glow=TURQUESA)))
    parts.append(funda(c, legs, dict(color=0xc8c4b8, trim=AMARILLO, tools=(AMARILLO, 0xd9822b, AMARILLO))))
    parts.append(guantes(c, dict(color=0x232528, back=AMARILLO, cuffColor=0x3a3d42, cuff=0.10)))
    parts += botas(c, dict(color=0x45484d, trim=AMARILLO, side=AMARILLO, laces=AMARILLO, top=0.215, soleH=0.048, bulk=0.011, soleOut=0.002, sole=0x3a3c40))
    # the helmet: an ivory crest over yellow sides, ivory rim, the leaf in front
    parts += casco(c, dict(color=MARFIL, color2=AMARILLO, cups=None, glow=TURQUESA, brim=0.022, rimFront=1.708, rimBack=1.615, visor=dict(color=0xbfe9f2, alpha=0.30),
                           rules=[(AMARILLO, lambda p, n: (np.abs(np.abs(X(p)) - 0.075) < 0.022) & (Z(p) > 1.72)),
                                  (0x3a3d42, lambda p, n: Z(p) < 1.700 - 0.085 * (1 - np.cos(np.arctan2(X(p), -Y(p)))) / 2 + 0.016),
                                  (VERDE_HOJA, lambda p, n: hoja(p, 0.0, 1.835, 0.020, front=True) & (Y(p) < -0.06))]))
    return parts


def funda(c, legs, o):
    """A tool holster hanging from the belt on the right thigh, with tools sticking out."""
    at = V((-0.180, -0.065, 0.80))
    pcs = [(oriented(rounded_box((0, 0, 0), 0.050, 0.028, 0.110, 0.35), at, (0, -1, 0), (-1, 0, 0), (0, 0, 1)), o["color"]),
           (oriented(rounded_box((0, 0, 0), 0.052, 0.030, 0.010, 0.6), at + V((0, 0, 0.106)), (0, -1, 0), (-1, 0, 0), (0, 0, 1)), o["trim"]),
           (oriented(rounded_box((0, 0, 0), 0.052, 0.030, 0.008, 0.6), at + V((0, 0, -0.04)), (0, -1, 0), (-1, 0, 0), (0, 0, 1)), o["trim"])]
    for i, col in enumerate(o["tools"]):
        v, f = pr.tube([at + V((0.0, -0.025 + 0.022 * i, 0.09)), at + V((0.0, -0.025 + 0.022 * i, 0.09 + 0.07 + 0.02 * (i % 2)))], 0.0055, 6)
        pcs.append(((v, f), col))
    # the strap up to the belt
    pcs.append((oriented(rounded_box((0, 0, 0), 0.012, 0.004, 0.06, 0.5), V((-0.177, -0.06, 0.95)), (0, -1, 0), (-1, 0, 0), (0, 0, 1)), 0x3c3f44))
    o_ = piece_object("funda", pcs, 0.55, 0.0)
    pr.rigid(o_, "Hips")
    return o_


def arnes(c, top, legs, o):
    """The safety harness: padded shoulder straps over the chest that go over the shoulders and cross on the back under
    a plate, a chest strap with a buckle, webbing down to the belt and a loop round each thigh."""
    bt, bl = surface(top), surface(legs)
    pcs = []
    for sx in (1, -1):
        pad = [(sx * 0.062, -0.138, 1.16), (sx * 0.080, -0.142, 1.28), (sx * 0.100, -0.120, 1.39), (sx * 0.110, -0.05, 1.465),
               (sx * 0.112, 0.04, 1.45), (sx * 0.10, 0.10, 1.38)]
        pcs.append((ribbon(bt, [V(p) for p in pad], 0.058, 0.014, 0.006), o["pad"]))
        pcs.append((ribbon(bt, [V(p) for p in pad], 0.020, 0.016, 0.009), o["web"]))           # (the webbing over the pad)
        web_front = [(sx * 0.062, -0.138, 1.17), (sx * 0.055, -0.132, 1.08), (sx * 0.052, -0.128, 1.03)]
        pcs.append((ribbon(bt, [V(p) for p in web_front], 0.026, 0.005, 0.006), o["web"]))
        web_back = [(sx * 0.10, 0.10, 1.38), (sx * 0.05, 0.125, 1.27), (-sx * 0.04, 0.125, 1.16), (-sx * 0.09, 0.11, 1.05)]
        pcs.append((ribbon(bt, [V(p) for p in web_back], 0.026, 0.005, 0.006), o["web"]))
        # the loop round the thigh and its strap from the belt
        ring = [V((sx * 0.10 + 0.082 * math.sin(a), 0.006 - 0.082 * math.cos(a), 0.74 - 0.03 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 25)]
        pcs.append((ribbon(bl, ring, 0.030, 0.005, 0.004), o["web"]))
        pcs.append((ribbon(bl, [V((sx * 0.07, -0.09, 0.985)), V((sx * 0.075, -0.085, 0.86)), V((sx * 0.08, -0.078, 0.76))], 0.024, 0.005, 0.004), o["web"]))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.016, 0.006, 0.013, 0.5), V((sx * 0.08, -0.085, 0.765)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), o["buckle"]))
        # the pads' light badges
        pcs.append((oriented(rounded_box((0, 0, 0), 0.012, 0.004, 0.022, 0.8), V((sx * 0.086, -0.162, 1.31)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), o["glow"]))
    pcs.append((ribbon(bt, [V((0.075, -0.140, 1.22)), V((0, -0.150, 1.22)), V((-0.075, -0.140, 1.22))], 0.026, 0.005, 0.016), o["web"]))
    pcs.append((oriented(rounded_box((0, 0, 0), 0.022, 0.008, 0.017, 0.5), V((0.0, -0.172, 1.22)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), o["buckle"]))
    # the back plate (a small pack) with its trim and light
    pcs.append((oriented(rounded_box((0, 0, 0), 0.070, 0.030, 0.085, 0.45), V((0, 0.150, 1.30)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["plate"]))
    pcs.append((oriented(rounded_box((0, 0, 0), 0.050, 0.010, 0.060, 0.5), V((0, 0.178, 1.30)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["trim"]))
    pcs.append((oriented(rounded_box((0, 0, 0), 0.016, 0.005, 0.022, 0.8), V((0, 0.188, 1.30)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["glow"]))
    return piece_object("arnes", pcs, 0.55, 0.0, weights_from=c.body)


def pulseras(c, items):
    """Wrist pieces through the people's own code: (side, kind, height over the hand, colour)."""
    parts = pr.build_extras(c.body, c.W, c.co, dict(c.P, bracelets=items, earring=False, watch=None, rings=None, bracelet=None))
    return parts


def brazalete(c, side, z, color, h=0.016, glow=None):
    """A band round the upper arm (or anywhere on a limb) at height z."""
    sx = 1 if side == "Left" else -1
    sel = (c.co[:, 0] * sx > 0.17) & (np.abs(c.co[:, 2] - z) < 0.006) & (pr.arm_weight(c.W) > 0.85)
    pts = c.co[sel].copy()
    pts[:, 2] = z
    o = pr.hug_ring(f"brazalete{side}", pts, (0, 0, 1), 0.0008, [(0, -h / 2), (0.003, -h / 2 + 0.002), (0.003, h / 2 - 0.002), (0, h / 2)], color, 0.5)
    pr.with_skin(o, c.body, 8)
    return o


def calcetines(c, color, top=0.15):
    z = c.co[:, 2]
    inc = z < top
    o, used = pr.shell(c.body, inc, 0.0015, "calcetines", smooth=2, bvh=None, edge_smooth=10)
    pr.hem_band(o, 0.0015)
    o.data.materials.append(material("calcetines", color, 0.9))
    c.hidden |= z < top - 0.01
    return o


def zapatillas(c, o):
    """Trainers: the boot's build kept low, light upper with coloured panels and a thick sole."""
    b = dict(color=o["color"], sole=o.get("sole", 0xf2f2ee), laces=o.get("laces", 0xf2f2ee), top=o.get("top", 0.095),
             soleH=o.get("soleH", 0.030), lace0=-0.035, lace1=-0.10)
    parts, hid = pr.build_boots(c.body, c.W, c.co, c.bvh, dict(c.P, boots=b))
    c.hidden |= hid
    rules = []
    if o.get("panel"):
        rules.append((o["panel"], lambda p, n: (np.abs(n[:, 0]) > 0.45) & (Z(p) < 0.07) & (Y(p) > -0.10)))
    if o.get("toe"):
        rules.append((o["toe"], lambda p, n: Y(p) < -0.125))
    if o.get("heel"):
        rules.append((o["heel"], lambda p, n: (Y(p) > 0.03) & (Z(p) > 0.045)))
    paint(parts[0], rules, o["color"], 0.55, size=512)
    return parts


GRAFITO_T, GRIS_CLARO, VERDE_OLIVA = 0x45484d, 0xc5c8c4, 0x9cc42a


def entrenamiento(c):
    """PER-001.03 Entrenamiento físico: a sleeveless high-neck top and leggings to mid-calf, dark with light panels at
    the bust and the thighs and olive piping, arm bands, wrist sensor, socks and trainers."""
    parts = []
    suit = ajustado(c, dict(name="traje", color=GRAFITO_T, neck=1.500, neckBack=1.520, strap=0.072, legHem=0.27, off=0.0028))
    top = legs = suit
    A = leg_angle
    # the bust panels (on a man's chest, narrow ones down the sides of the chest instead)
    bx, bw, bz, bh = (0.098, 0.050, 1.255, 0.105) if c.P["base"] == "mujer" else (0.132, 0.024, 1.235, 0.120)
    ell = lambda p: np.sqrt(((np.abs(X(p)) - bx) / bw) ** 2 + ((Z(p) - bz) / bh) ** 2)
    bust = lambda p: ell(p) < 1
    side_w = lambda p: 0.115 - 0.020 * ss(1.18, 1.06, Z(p)) + 0.035 * ss(1.04, 0.93, Z(p))
    thigh_in = lambda p: -5 + 40 * ss(0.93, 0.58, Z(p))
    paint(suit, [
        (GRIS_CLARO, lambda p, n: bust(p) & (Y(p) < -0.02)),
        # the side panels: from under the bust down the flanks, curving in at the waist and out over the hips
        (GRIS_CLARO, lambda p, n: (Y(p) < 0.035) & (Z(p) > 0.93) & (Z(p) < 1.20) & (np.abs(X(p)) > side_w(p)) & ~bust(p)),
        # the thighs' front-outer panels narrowing to the outer side at the knee, the shins' outer-front ones
        (GRIS_CLARO, lambda p, n: (Z(p) > 0.56) & (Z(p) < 0.93) & (A(p) > thigh_in(p)) & (A(p) < 85)),
        (GRIS_CLARO, lambda p, n: (Z(p) < 0.42) & (Z(p) > 0.30) & (A(p) > 15) & (A(p) < 80)),
        (VERDE_OLIVA, lambda p, n: hoja(p, 0.0, 1.415, 0.032, front=True)),
        (0x7a8a34, lambda p, n: hoja(p, 0.0, 1.27, 0.115, front=False)),                # the leaf on the back

    ], GRAFITO_T, 0.5, lines=[
        (VERDE_OLIVA, lambda p, n: np.where(Y(p) < -0.02, np.abs(ell(p) - 1) * bw, 1), 0.0025),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.95) & (Y(p) > -0.04), np.abs(np.abs(X(p)) - (0.13 - 0.04 * np.sin((Z(p) - 0.95) * 6))), 1), 0.0022),
        (VERDE_OLIVA, lambda p, n: np.where((Y(p) > 0) & (Z(p) > 0.95), np.abs(np.abs(X(p)) - (0.03 + 0.05 * ss(1.0, 1.35, Z(p)))), 1), 0.0022),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.54) & (Z(p) < 0.94), np.abs(A(p) - thigh_in(p)) / 650, 1), 0.0025),
        (VERDE_OLIVA, lambda p, n: np.where((Y(p) < 0.035) & (Z(p) > 0.92) & (Z(p) < 1.21) & ~bust(p), np.abs(np.abs(X(p)) - side_w(p)), 1), 0.0025),
        (VERDE_OLIVA, lambda p, n: np.where((Y(p) < 0) & (Z(p) > 0.90) & (Z(p) < 1.17), np.abs(np.abs(X(p)) - 0.075 * ss(0.90, 1.17, Z(p))), 1), 0.0022),
        (VERDE_OLIVA, lambda p, n: np.where(np.abs(A(p)) < 50, np.abs(np.sqrt((A(p) / 38) ** 2 + ((Z(p) - 0.485) / 0.062) ** 2) - 1) * 0.06, 1), 0.0028),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) < 0.43) & (Z(p) > 0.29), np.minimum(np.abs(A(p) - 15), np.abs(A(p) - 80)) / 650, 1), 0.0022),
        (0x9fb83a, lambda p, n: np.where((Y(p) > 0) & (Z(p) > 1.14) & (Z(p) < 1.40), np.abs(np.abs(X(p)) - 0.10 * np.sin((Z(p) - 1.14) * 12) ** 2), 1), 0.002),
        (0x9fb83a, lambda p, n: np.where((Y(p) > 0) & (Z(p) > 1.15) & (Z(p) < 1.39), np.abs(X(p)), 1), 0.002),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.54) & (Z(p) < 0.94), np.abs(A(p) - 85) / 650, 1), 0.0025),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.55) & (Z(p) < 0.93), np.abs(A(p) + 30 - 15 * np.sin(Z(p) * 10)) / 650, 1), 0.0022),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.5) & (Z(p) < 0.95), np.abs(np.abs(A(p)) - (150 - 25 * np.sin(Z(p) * 8))) / 650, 1), 0.0022),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.30) & (Z(p) < 0.92), np.abs(A(p) + 35 + 30 * np.sin(Z(p) * 7)) / 650, 1), 0.0022),
        (VERDE_OLIVA, lambda p, n: np.abs(Z(p) - 0.285), 0.003),
        (VERDE_OLIVA, lambda p, n: np.where(Z(p) > 1.35, np.abs(Z(p) - (1.455 + 0.04 * ss(-0.06, 0.05, Y(p))) + 0.006), 1), 0.003),
    ])
    parts.append(suit)
    for side in ("Left", "Right"):
        parts.append(brazalete(c, side, 1.25, VERDE_OLIVA, 0.020))
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.030, 0x2a2c30), ("Right", "banda", 0.026, VERDE_OLIVA)])
    parts.append(calcetines(c, 0x6a6d70, 0.16))
    parts += zapatillas(c, dict(color=0xd9dbd6, panel=VERDE_OLIVA, toe=0x55585c, heel=0x55585c, sole=0xf0f0ea, laces=0x55585c))
    return parts


def faldon(c, o):
    """A panel of cloth hanging round the body from z_top to z_bot between two angles (0° front, 90° left): the skirt of
    a coat or a tabard, an apron, a barrier. It hangs over the hips and thighs and moves with them."""
    keep = pr.arm_weight(c.W) < 0.3
    bvh = pr.body_bvh(c.body, keep)
    zt, zb = o["top"], o["bottom"]
    rad = pr.polar_hang(bvh, 0.0, o.get("cy", 0.01), zt + 0.02, zb - 0.02, o.get("slope", 0.06), reach=0.45)
    a0, a1 = math.radians(o["from"]), math.radians(o["to"])
    na = max(8, int(abs(a1 - a0) / math.radians(3)))
    nz = max(6, int((zt - zb) / 0.012))
    off = o.get("off", 0.012)
    v = []
    for j in range(nz + 1):
        z = zt - (zt - zb) * j / nz
        for i in range(na + 1):
            th = a0 + (a1 - a0) * i / na
            r = rad(th, z) + off + o.get("flare", 0.0) * (zt - z) + 0.003 * math.sin(th * 7 + z * 20) * (zt - z) * o.get("folds", 1.0)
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
    pr.with_skin(obj, c.body, 14)
    if o.get("alpha"):
        obj.data.materials.append(material(obj.name, o["color"], 0.08, alpha=o["alpha"], emit=o.get("glow"), emit_strength=o.get("glowStrength", 0.6)))
    elif o.get("rules") or o.get("lines"):
        paint(obj, o.get("rules", []), o["color"], o.get("rough", 0.8), size=o.get("size", 512), lines=o.get("lines", ()))
    else:
        obj.data.materials.append(material(obj.name, o["color"], o.get("rough", 0.8)))
    return obj


def mascarilla(c, o):
    """A surgical mask over the nose and mouth: a sheet that wraps the face from cheek to cheek (rays out from inside the
    head), stretched taut over the hollows under the nose and the chin (each column's upper hull), its pleats."""
    F = pr.FACE[c.P["base"]]
    nose, chin = F["nose_tip"], F["chin"]
    hb = BVHTree.FromObject(c.body, bpy.context.evaluated_depsgraph_get())
    z0, z1 = chin[2] - 0.022, nose[2] + 0.026
    axis_y = nose[1] + 0.095
    span = math.radians(o.get("span", 74))
    nx, nz = 25, 15
    R = np.zeros((nz, nx))
    for j in range(nz):
        z = z0 + (z1 - z0) * j / (nz - 1)
        for i in range(nx):
            th = -span + 2 * span * i / (nx - 1)
            d = V((math.sin(th), -math.cos(th), 0))
            hit = hb.ray_cast(V((0, axis_y, z)) + d * 0.25, -d, 0.25)[0]       # from outside in: the face's skin
            R[j, i] = ((hit - V((0, axis_y, z))).length if hit is not None else 0.08) + 0.004
    zs = np.linspace(z0, z1, nz)
    for i in range(nx):                                                         # taut: the upper hull of r(z)
        col = R[:, i].copy()
        for a_ in range(nz):
            for b_ in range(a_ + 2, nz):
                t = (zs[a_ + 1:b_] - zs[a_]) / (zs[b_] - zs[a_])
                col[a_ + 1:b_] = np.maximum(col[a_ + 1:b_], R[a_, i] + (R[b_, i] - R[a_, i]) * t)
        R[:, i] = col
    v = []
    for j in range(nz):
        z = zs[j]
        for i in range(nx):
            th = -span + 2 * span * i / (nx - 1)
            r = R[j, i] - 0.0015 * math.sin((z - z0) / (z1 - z0) * math.pi * 3) * (abs(th) < span * 0.8)   # (the pleats)
            # the top and bottom edges draw in at the sides, as the ear loops pull them
            zz = z + (0.25 * (zs.mean() - z)) * (abs(th) / span) ** 3
            v.append(V((math.sin(th) * r, axis_y - math.cos(th) * r, zz)))
    f = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(nz - 1) for i in range(nx - 1)]
    obj = pr.plain_mesh("mascarilla", v, f, o["color"], 0.9)
    sol = obj.modifiers.new("grosor", "SOLIDIFY")
    sol.thickness = 0.0015
    pr.select_only([obj], obj)
    bpy.ops.object.modifier_apply(modifier=sol.name)
    pr.rigid(obj, "Head")
    return obj


def gorro(c, o):
    """A close cloth cap (surgery, kitchen scarf): the helmet's dome tight on the skull, no brim or cups; a knot behind."""
    parts = casco(c, dict(o, off=o.get("off", 0.010), brim=0.0, cups=None, glow=None, visor=None))
    return parts


def gafas(c, o):
    """Wrap-round protective glasses: the visor in front of the eyes and a strap round the head."""
    eye = pr.FACE[c.P["base"]]["eye"]
    return [visor(c, dict(o, cen=V((0, -0.012, eye[2])), radius=o.get("radius", 0.118), wide=o.get("wide", 62),
                          low=eye[2] - 0.028, high=eye[2] + 0.024))]


TURQ_SAN, TURQ_OSC = 0x2f9a8a, 0x1f6f64


def quirofano(c):
    """PER-001.04 Quirófano: teal long-sleeve top with a high collar under an ivory tabard, teal trousers gathered at the
    ankle, the ivory tabard's skirt with a translucent sterile barrier in front, cap, goggles, mask, long gloves."""
    parts = []
    top = camisa(c, dict(color=TURQ_SAN, sleeve=0.93, hem=0.98, ease=0.006, neckFront=1.49, neckBack=1.525, crease=0.6, rough=0.85))
    tabw = lambda p: 0.060 + 0.075 * ss(1.05, 1.38, Z(p))
    tab = lambda p: np.abs(X(p)) < tabw(p)
    paint(top, [
        (MARFIL, lambda p, n: tab(p) & (Z(p) < 1.47) & (np.abs(X(p)) < 0.19)),
        (VERDE_HOJA, lambda p, n: hoja(p, 0.0, 1.32, 0.048, front=True)),
        (TURQ_OSC, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 0.99) & (Z(p) > 0.95)),
        (MARFIL, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) > 0.99) & (Z(p) < 1.10)),          # the forearm bracers
    ], TURQ_SAN, 0.85, lines=[
        (TURQ_OSC, lambda p, n: np.where((Z(p) < 1.47) & (np.abs(X(p)) < 0.19), np.abs(np.abs(X(p)) - tabw(p)), 1), 0.004),
        (DORADO, lambda p, n: np.where((Z(p) < 1.46) & (np.abs(X(p)) < 0.19), np.abs(np.abs(X(p)) - tabw(p) + 0.009), 1), 0.0018),
        (MARFIL, lambda p, n: np.abs(Z(p) - 1.475) + (np.abs(X(p)) > 0.12) * 1.0, 0.004),
        (DORADO, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.minimum(np.abs(Z(p) - 1.24), np.abs(Z(p) - 1.10)), 1), 0.0025),   # the short over-sleeve, the bracer
    ])
    parts.append(top)
    legs = pantalon(c, dict(color=TURQ_SAN, hem=0.07, flare=0.016, waist=1.03, jogger={}))
    paint(legs, [(TURQ_OSC, lambda p, n: Z(p) < 0.13)], TURQ_SAN, 0.85, lines=[
        (DORADO, lambda p, n: np.abs(leg_angle(p) - 90) / 600 + (Z(p) > 0.95) * 1.0, 0.003)])
    parts.append(legs)
    parts.append(cuello(c, MARFIL, h=0.034, z=1.505, trim=TURQ_SAN))
    for sx in (1, -1):
        parts.append(placa(c, top, lambda p, sx=sx: p.z > 1.30 and p.x * sx > 0.165 and abs(p.y) < 0.075,
                           0.008, TURQ_OSC, f"hombrera{'I' if sx > 0 else 'D'}", 0.4, trim=MARFIL))
    # the tabard's skirt, front and back, and the barrier over the front
    edge = lambda p, n: np.minimum(np.abs(np.abs(np.degrees(np.arctan2(X(p), -Y(p)))) - 52) / 700, np.abs(Z(p) - 0.47))
    for sx, (a0, a1) in ((1, (34, 95)), (-1, (-95, -34))):
        parts.append(faldon(c, dict(name=f"faldon-lado{'I' if sx > 0 else 'D'}", top=1.00, bottom=0.40, **{"from": a0, "to": a1}, color=MARFIL,
                                    off=0.048, flare=0.075, lines=[(TURQ_SAN, lambda p, n: np.abs(Z(p) - 0.41), 0.006)],
                                    rules=[(VERDE_HOJA, lambda p, n, sx=sx: hoja(p, sx * 0.17, 0.55, 0.022, front=True))])))
    parts.append(faldon(c, dict(name="faldon-detras", top=1.00, bottom=0.46, **{"from": 128, "to": 232}, color=MARFIL, off=0.016, flare=0.05,
                                lines=[(TURQ_SAN, lambda p, n: np.abs(Z(p) - 0.47), 0.006)])))
    parts.append(faldon(c, dict(name="barrera", top=0.99, bottom=0.40, **{"from": -62, "to": 62}, color=0xbfeef4, off=0.040, flare=0.07,
                                alpha=0.28, glow=0x9fe8ff, glowStrength=0.5, thick=0.0015)))
    parts.append(cinturon(c, dict(z=1.005, h=0.034, color=0xe6e2d4, buckle=DORADO, glow=TURQUESA, pouches=[]), top))
    parts.append(guantes(c, dict(color=0x3aa697, back=0x2f8a7e, cuff=0.12)))
    parts += zapatillas(c, dict(color=0xeceee8, panel=TURQ_SAN, toe=0xd0d4cc, heel=TURQ_SAN, sole=0xf4f4f0, laces=0xd0d4cc, top=0.10))
    parts += gorro(c, dict(color=TURQ_SAN, rimFront=1.712, rimBack=1.60, knot=TURQ_SAN, rules=[(TURQ_OSC, lambda p, n: Z(p) < 1.722)]))
    parts.append(mascarilla(c, dict(color=0x9fd6d0)))
    parts += gafas(c, dict(color=0xcff4f8, alpha=0.25, glow=0x9fe8ff, wide=128, radius=0.112))
    return parts


def viales(c, at, n, colors):
    """A holder with sample tubes on the belt: n capped tubes of coloured liquid in a strap."""
    pcs = []
    at = V(at)
    out = V((at.x, at.y, 0)).normalized()
    side = V((0, 0, 1)).cross(out).normalized()
    pcs.append((oriented(rounded_box((0, 0, 0), 0.012 * n + 0.006, 0.012, 0.035, 0.4), at, side, out, (0, 0, 1)), 0x3d4a4c))
    for i in range(n):
        p0 = at + side * ((i - (n - 1) / 2) * 0.024) + out * 0.016
        v, f = pr.tube([p0 + V((0, 0, -0.045)), p0 + V((0, 0, 0.05))], 0.0095, 10)
        pcs.append(((v, f), colors[i % len(colors)]))
        v, f = pr.tube([p0 + V((0, 0, 0.05)), p0 + V((0, 0, 0.066))], 0.0105, 10)
        pcs.append(((v, f), 0xd8dcd6))
    o_ = piece_object("viales", pcs, 0.3, 0.1)
    pr.rigid(o_, "Hips")
    return o_


def gafas_frente(c, o):
    """Goggles pushed up on the forehead, held by a band round the head."""
    eye = pr.FACE[c.P["base"]]["eye"]
    g = visor(c, dict(o, cen=V((0, -0.005, eye[2])), radius=0.120, wide=68, low=eye[2] + 0.034, high=eye[2] + 0.078))
    head = c.co[(c.W["Head"] > 0.9) & (np.abs(c.co[:, 2] - (eye[2] + 0.055)) < 0.006)]
    band = pr.hug_ring("cinta-gafas", head, (0, 0, 1), 0.006, [(0, -0.008), (0.003, -0.007), (0.003, 0.007), (0, 0.008)], o.get("band", 0x2f9a8a), 0.6)
    pr.rigid(band, "Head")
    return [g, band]


def solapas(c, coat, color, edge):
    """The lapels of an open coat: on each side a strap folded back along the V, wide at the chest and narrowing to the
    collar, its edge piped; and the collar round the back of the neck."""
    bt = surface(coat)
    pcs = []
    vx = lambda z: 0.012 + 0.10 * pr.smoothstep(1.18, 1.46, z)
    for sx in (1, -1):
        for w, th, col in ((0.040, 0.004, color), (0.006, 0.0055, edge)):
            g = []
            for z in np.linspace(1.235, 1.47, 9):
                k = (z - 1.235) / (1.47 - 1.235)
                wide = 0.038 - 0.020 * k                      # (the lapel narrows to the collar)
                x = vx(z) + 0.012 + (wide / 2 if col == color else 0.002)
                g.append(V((sx * x, -0.2, z)))
            pcs.append((ribbon(bt, g, w if col != color else 0.030, th, 0.002), col))
    neck = [V((0.115 * math.sin(a), 0.01 - 0.075 * math.cos(a), 1.488 + 0.02 * (1 - math.cos(a)) / 2)) for a in np.linspace(-2.4, 2.4, 17)]
    pcs.append((ribbon(bt, neck, 0.030, 0.004, 0.003), color))
    return piece_object("solapas", pcs, 0.85, 0.0, weights_from=c.body)


def medico(c):
    """PER-001.05 Médico y de laboratorio: a long ivory coat open in front with teal trim over a teal shirt, teal
    trousers gathered at the ankle, a belt with sample tubes, goggles on the forehead, gloves, trainers."""
    parts = []
    coat = camisa(c, dict(name="bata", loose=True, color=MARFIL, sleeve=0.935, hem=1.0, ease=0.012, neckFront=1.47, neckBack=1.53, crease=0.7, rough=0.85,
                          sleeveEase=1.4))
    v_open = lambda p: (Y(p) < -0.02) & (np.abs(X(p)) < 0.012 + 0.10 * ss(1.18, 1.46, Z(p)))
    paint(coat, [
        (TURQ_SAN, lambda p, n: v_open(p)),
        (TURQ_SAN, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 0.99)),                    # the cuffs
        (TURQ_SAN, lambda p, n: hoja(p, 0.0, 1.30, 0.065, front=False)),
        (TURQ_SAN, lambda p, n: (np.abs(X(p)) > 0.19) & (n[:, 0] * np.sign(X(p)) > 0.3) & (np.hypot(Y(p), Z(p) - 1.30) < 0.026)),   # the arm badges
        (0x9ff0e8, lambda p, n: (np.abs(X(p)) > 0.19) & (n[:, 0] * np.sign(X(p)) > 0.3) & (np.hypot(Y(p), Z(p) - 1.30) < 0.012)),
    ], MARFIL, 0.85, lines=[
        (TURQ_SAN, lambda p, n: np.where((Y(p) < -0.02) & (Z(p) < 1.48), np.abs(np.abs(X(p)) - (0.012 + 0.10 * ss(1.18, 1.46, Z(p))) - 0.012), 1), 0.0035),
        (TURQ_SAN, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Z(p) - 1.02), 1), 0.003),
        (VERDE_VIVO, lambda p, n: np.where(Y(p) > 0, np.abs(np.abs(X(p)) - 0.07 - 0.03 * np.sin(Z(p) * 12)), 1) + (Z(p) > 1.25) * 1.0, 0.0018),
    ])
    parts.append(coat)
    parts.append(solapas(c, coat, MARFIL, TURQ_SAN))
    legs = pantalon(c, dict(color=TURQ_SAN, hem=0.07, flare=0.016, waist=1.03, jogger={}))
    paint(legs, [(TURQ_OSC, lambda p, n: Z(p) < 0.13)], TURQ_SAN, 0.85,
          lines=[(0xc8d84a, lambda p, n: np.abs(leg_angle(p) - 90) / 600 + (Z(p) > 0.95) * 1.0 + (Z(p) < 0.14) * 1.0, 0.0025)])
    parts.append(legs)
    edge = lambda p, n: np.minimum(np.abs(np.abs(np.degrees(np.arctan2(X(p), -Y(p)))) - 30) / 800, np.abs(Z(p) - 0.405))
    parts.append(faldon(c, dict(name="bata-faldon", top=1.03, bottom=0.40, **{"from": 30, "to": 330}, color=MARFIL, off=0.022, flare=0.06,
                                lines=[(TURQ_SAN, edge, 0.006),
                                       (VERDE_VIVO, lambda p, n: np.where(Z(p) < 0.75, np.abs(np.abs(X(p)) - 0.10 - 0.04 * np.sin(Z(p) * 15)), 1), 0.002),
                                       (0xb8b4a8, lambda p, n: np.where((Y(p) > 0) & (Z(p) < 0.80), np.abs(X(p)), 1), 0.003)])))   # the back vent
    parts.append(cinturon(c, dict(z=1.0, h=0.036, color=0x35403f, buckle=0xb8bcc2, glow=TURQUESA, maxX=0.17,
                                  pouches=[(62, 0.05, 0.06, 0.018, MARFIL), (-150, 0.06, 0.07, 0.02, 0x35403f)]), coat))
    parts.append(viales(c, (-0.150, -0.140, 0.925), 4, (0xe8c33a, 0x6fe6e0, 0xe8c33a, 0x6fe6e0)))
    parts.append(guantes(c, dict(color=0x2f9a8a, back=0x24806f, cuff=0.07)))
    parts += zapatillas(c, dict(color=0xeceee8, panel=TURQ_SAN, toe=0xd0d4cc, heel=TURQ_SAN, sole=0xf4f4f0, laces=0xd0d4cc, top=0.10))
    parts += gafas_frente(c, dict(color=0xcff4f8, alpha=0.35, band=TURQ_SAN))
    return parts


NARANJA = 0xef7d1a


def mochila(c, o):
    """A small rescue pack high on the back, its shoulder straps over the front."""
    k = o.get("size", 1.0)
    at = V((0, 0.13 + 0.04 * k, 1.24 + 0.04 * (1 - k)))
    pcs = [(oriented(rounded_box((0, 0, 0), 0.115 * k, 0.055 * k, 0.15 * k, 0.35), at, (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["color"]),
           (oriented(rounded_box((0, 0, 0), 0.085 * k, 0.015, 0.10 * k, 0.4), at + V((0, 0.055 * k, -0.02 * k)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["panel"]),
           (oriented(rounded_box((0, 0, 0), 0.030 * k, 0.004, 0.030 * k, 0.7), at + V((0, 0.055 * k + 0.017, 0.0)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["glow"])]
    # the cross on the pocket
    for sx, sz in ((0.022, 0.007), (0.007, 0.022)):
        pcs.append((oriented(rounded_box((0, 0, 0), sx * k, 0.003, sz * k, 0.3), at + V((0, 0.055 * k + 0.017, -0.07 * k)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o.get("cross", 0xffffff)))
    pk = piece_object("mochila", pcs, 0.5, 0.0)
    pr.rigid(pk, "Chest")
    return pk


def bolso(c, top, o):
    """A first-aid bag at the right hip, its strap across the body from the left shoulder: the bag with its flap and
    cross, the strap lying on the chest and back."""
    bt = surface(top)
    at = V((-0.150, -0.150, 0.86))
    side, out = V((1, -0.25, 0)).normalized(), V((-0.25, -1, 0)).normalized()
    pcs = [(oriented(rounded_box((0, 0, 0), 0.100, 0.045, 0.075, 0.3), at, side, out, (0, 0, 1)), o["color"]),
           (oriented(rounded_box((0, 0, 0), 0.102, 0.047, 0.020, 0.4), at + V((0, 0, 0.065)), side, out, (0, 0, 1)), o["trim"]),
           (oriented(rounded_box((0, 0, 0), 0.055, 0.004, 0.045, 0.5), at + out * 0.047, side, out, (0, 0, 1)), o["panel"])]
    for sx, sz in ((0.032, 0.010), (0.010, 0.032)):
        pcs.append((oriented(rounded_box((0, 0, 0), sx, 0.003, sz, 0.3), at + out * 0.052, side, out, (0, 0, 1)), o["color"]))
    front = [V((-0.13, -0.15, 0.93)), V((-0.08, -0.15, 1.15)), V((0.03, -0.15, 1.30)), V((0.11, -0.10, 1.44)), V((0.14, -0.02, 1.49))]
    back = [V((0.14, -0.02, 1.49)), V((0.12, 0.08, 1.44)), V((0.02, 0.13, 1.28)), V((-0.10, 0.12, 1.10)), V((-0.17, 0.04, 0.99))]
    pcs.append((ribbon(bt, front, 0.032, 0.005, 0.012), o["strap"]))
    pcs.append((ribbon(bt, back, 0.032, 0.005, 0.012), o["strap"]))
    return piece_object("bolso", pcs, 0.6, 0.0, weights_from=c.body)


def sanitario(c):
    """PER-001.06 Sanitario: an ivory coverall with orange shoulders and stripes and graphite sides, harness straps,
    belt with orange pouches, knee pads with a light, rescue pack, vital-signs glasses, gloves and boots."""
    parts = []
    top = camisa(c, dict(color=MARFIL, sleeve=0.935, hem=0.99, ease=0.010, neckFront=1.49, neckBack=1.53, crease=0.5, rough=0.85))
    paint(top, [
        (NARANJA, lambda p, n: (Z(p) > 1.33 - 0.25 * ss(0.15, 0.25, np.abs(X(p)))) & (np.abs(X(p)) > 0.11)),   # shoulders and upper arms
        (NARANJA, lambda p, n: (Y(p) < 0) & (np.abs(np.abs(X(p)) - (0.05 + 0.09 * ss(1.02, 1.38, Z(p)))) < 0.019) & (Z(p) > 0.99)),   # the curved front bands
        (GRAFITO, lambda p, n: (np.abs(n[:, 0]) > 0.75) & (np.abs(X(p)) < 0.20) & (Z(p) < 1.30)),            # the sides
        (GRAFITO, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 1.10) & (Z(p) > 1.02)),                       # elbow band
        (NARANJA, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 0.975)),                                      # cuffs
        (VERDE_VIVO, lambda p, n: hoja(p, 0.065, 1.36, 0.020, front=True)),
    ], MARFIL, 0.8, lines=[
        (TURQUESA, lambda p, n: np.where(Y(p) < 0, np.abs(X(p) + 0.004), 1) + (Z(p) < 1.10) * 1.0, 0.0025),   # the zip's light
    ])
    parts.append(top)
    legs = pantalon(c, dict(color=MARFIL, hem=0.07, cut=0.17, flare=0.014, waist=1.03, jogger={"from": 0.36, "ease": 0.010, "cuff": 0.03}))
    A = leg_angle
    paint(legs, [
        (GRAFITO, lambda p, n: (Z(p) > 0.62) & (Z(p) < 0.96) & (A(p) < -40) & (A(p) > -140)),               # the inner thighs
        (GRAFITO, lambda p, n: (Z(p) < 0.42) & (np.abs(A(p)) > 110)),                                       # the calves' backs
        # the front band goes on down the thigh, sweeping out to the knee's outer side and down the shin's
        (NARANJA, lambda p, n: (np.abs(A(p) - (-25 + 110 * ss(0.95, 0.50, Z(p)))) < 12) & (Z(p) > 0.22) & (Z(p) < 0.99)),
        (0xcfcabd, lambda p, n: Z(p) < 0.21),
    ], MARFIL, 0.8)
    parts.append(legs)
    for sx in (1, -1):
        side = "I" if sx > 0 else "D"
        parts.append(placa(c, legs, lambda p, sx=sx: 0.41 < p.z < 0.60 and p.x * sx > 0.02 and p.y < -0.015 and abs(p.x - sx * 0.090) < 0.066,
                           0.014, GRAFITO, f"rodillera{side}", 0.35, trim=TURQUESA, glow=TURQUESA))
        parts.append(placa(c, top, lambda p, sx=sx: p.z > 1.29 and p.x * sx > 0.165 and abs(p.y) < 0.085,
                           0.010, MARFIL, f"hombrera{side}", 0.4, trim=NARANJA))
    parts.append(cinturon(c, dict(z=1.005, h=0.048, color=GRAFITO, buckle=0xc8ccd2, glow=TURQUESA, flap=NARANJA,
                                  pouches=[(45, 0.07, 0.08, 0.024, MARFIL), (-45, 0.07, 0.08, 0.024, NARANJA),
                                           (100, 0.06, 0.10, 0.026, NARANJA), (-100, 0.06, 0.10, 0.026, MARFIL)]), legs))
    # harness straps from the shoulders to the belt (graphite), pack on the back
    bt = surface(top)
    pcs = []
    for sx in (1, -1):
        pcs.append((ribbon(bt, [V((sx * 0.105, -0.12, 1.02)), V((sx * 0.115, -0.135, 1.25)), V((sx * 0.11, -0.10, 1.40)), V((sx * 0.11, -0.02, 1.465)),
                                V((sx * 0.11, 0.08, 1.40))], 0.040, 0.008, 0.006), GRAFITO))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.016, 0.006, 0.026, 0.6), V((sx * 0.118, -0.160, 1.30)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), NARANJA))
    pcs.append((ribbon(bt, [V((0.11, -0.13, 1.20)), V((0, -0.145, 1.20)), V((-0.11, -0.13, 1.20))], 0.024, 0.005, 0.014), GRAFITO))
    parts.append(piece_object("arnes", pcs, 0.55, 0.0, weights_from=c.body))
    parts.append(mochila(c, dict(color=MARFIL, panel=GRAFITO, glow=TURQUESA, cross=TURQUESA, size=0.62)))   # (the harness's back plate)
    parts.append(bolso(c, top, dict(color=NARANJA, panel=MARFIL, cross=MARFIL, strap=0x2a2c30, trim=GRAFITO)))
    parts.append(guantes(c, dict(color=0x4a4d52, back=MARFIL, cuffColor=NARANJA, cuff=0.06)))
    parts += botas(c, dict(color=0xcfcbc0, trim=GRAFITO, side=NARANJA, laces=GRAFITO, top=0.21, soleH=0.040, bulk=0.010, sole=0x3a3c40))
    parts.append(cuello(c, MARFIL, h=0.040, z=1.500, trim=NARANJA))
    parts += gafas(c, dict(color=0xbff2f6, alpha=0.30, glow=0x6fe6e0))
    return parts


VERDE_SANT, VERDE_TEXTIL = 0x3f7f3a, 0x93c23c


def delantal(c, top, o):
    """A bib apron: the bib on the chest (cut from the jacket, a little off it), straps over the shoulders crossing on
    the back, ties at the waist, and the skirt hanging to below the knee."""
    co = np.array([tuple(v.co) for v in top.data.vertices])
    inc = (co[:, 1] < -0.02) & (np.abs(co[:, 0]) < o.get("bibW", 0.105)) & (co[:, 2] > 0.98) & (co[:, 2] < o.get("bibTop", 1.36))
    bib, used = pr.shell(top, inc, 0.007, "peto", smooth=8, bvh=None, edge_smooth=16)
    sol = bib.modifiers.new("grosor", "SOLIDIFY")
    sol.thickness = 0.003
    pr.select_only([bib], bib)
    bpy.ops.object.modifier_apply(modifier=sol.name)
    paint(bib, o.get("bibRules", []), o["color"], 0.85, size=512, lines=o.get("bibLines", ()))
    if o.get("split"):
        # two panels, open down the front
        skirt = [faldon(c, dict(name=f"delantal{k}", top=1.00, bottom=o.get("bottom", 0.40), **{"from": a0, "to": a1},
                                color=o["color"], off=0.022, flare=0.03, rules=o.get("rules", []), lines=o.get("lines", ()), size=1024))
                 for k, (a0, a1) in (("I", (o["split"], o.get("wrap", 75))), ("D", (-o.get("wrap", 75), -o["split"])))]
    else:
        skirt = [faldon(c, dict(name="delantal", top=1.00, bottom=o.get("bottom", 0.40), **{"from": -o.get("wrap", 75), "to": o.get("wrap", 75)},
                                color=o["color"], off=0.022, flare=0.03, rules=o.get("rules", []), lines=o.get("lines", ()), size=1024))]
    bt = surface(top)
    pcs = []
    for sx in (1, -1):
        pcs.append((ribbon(bt, [V((sx * 0.095, -0.13, o.get("bibTop", 1.36) - 0.01)), V((sx * 0.10, -0.10, 1.42)), V((sx * 0.09, -0.02, 1.47)),
                                V((sx * 0.07, 0.08, 1.40)), V((-sx * 0.04, 0.12, 1.22)), V((-sx * 0.12, 0.10, 1.03))], 0.030, 0.004, 0.006), o["strap"]))
    tie = [V((0.20 * math.sin(a), 0.01 - 0.15 * math.cos(a), 1.0)) for a in np.linspace(math.radians(70), math.radians(290), 24)]
    pcs.append((ribbon(bt, tie, 0.030, 0.004, 0.006), o["strap"]))
    pcs.append((oriented(rounded_box((0, 0, 0), 0.030, 0.010, 0.022, 0.7), V((0, 0.16, 1.0)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["strap"]))
    for sx in (1, -1):
        pcs.append((oriented(rounded_box((0, 0, 0), 0.012, 0.004, 0.08, 0.7), V((sx * 0.025, 0.165, 0.92)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["strap"]))
    straps = piece_object("tirantes", pcs, 0.7, 0.0, weights_from=c.body)
    return [bib, *skirt, straps]


def cocina(c):
    """PER-001.07 Cocina: an ivory double-breasted cook's jacket, a green bib apron with leaves to below the knee, green
    trousers gathered at the ankle, a tea towel at the waist, a head scarf, wrist analyser, gloves and trainers."""
    parts = []
    top = camisa(c, dict(name="chaquetilla", color=MARFIL, sleeve=1.05, hem=1.0, ease=0.010, neckFront=1.475, neckBack=1.525, crease=0.6, rough=0.85))
    paint(top, [
        # the double row of buttons
        (VERDE_SANT, lambda p, n: (np.minimum(np.abs(np.abs(X(p)) - 0.055), 1) ** 2 + np.minimum(np.abs(((Z(p) - 1.16) % 0.07) - 0.035), 1) ** 2 < 0.0065 ** 2) & (Y(p) < 0) & (Z(p) > 1.15) & (Z(p) < 1.40)),
        (VERDE_SANT, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 1.10)),                        # the rolled-up cuff
    ], MARFIL, 0.85, lines=[
        (AMARILLO, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Z(p) - 1.103), 1), 0.003),
(VERDE_SANT, lambda p, n: np.where(Y(p) < 0, np.abs(X(p) - 0.075) + (Z(p) < 1.30) * 1.0, 1), 0.003),
                            (VERDE_SANT, lambda p, n: np.where(np.abs(X(p)) < 0.10, np.abs(Z(p) - (1.465 + 0.05 * ss(-0.06, 0.05, Y(p)))), 1), 0.004)])
    parts.append(top)
    legs = pantalon(c, dict(color=0x5a8a4a, hem=0.07, flare=0.018, waist=1.03, jogger={}))
    paint(legs, [(VERDE_SANT, lambda p, n: Z(p) < 0.13), (AMARILLO, lambda p, n: (Z(p) > 0.105) & (Z(p) < 0.12))], 0x5a8a4a, 0.85, lines=[
        (VERDE_TEXTIL, lambda p, n: np.abs(np.abs(leg_angle(p)) - 90) / 600 + (Z(p) > 0.95) * 1.0, 0.002)])
    parts.append(legs)
    parts.append(cuello(c, MARFIL, h=0.034, z=1.495, trim=VERDE_SANT))
    leaf_big = lambda p, n: hoja(p, 0.03, 0.62, 0.11, front=True) | hoja(p, -0.06, 0.52, 0.08, front=True)
    parts += delantal(c, top, dict(color=VERDE_SANT, strap=0x2f5f2c, bottom=0.42, wrap=78, bibW=0.125,
                                   bibRules=[(0xa8c83a, lambda p, n: hoja(p, 0.0, 1.22, 0.065, front=True)),
                                             (0xa8c83a, lambda p, n: hoja(p, 0.040, 1.20, 0.040, front=True) | hoja(p, -0.040, 1.20, 0.040, front=True))],
                                   bibLines=[(AMARILLO, lambda p, n: np.minimum(np.abs(np.abs(X(p)) - 0.115), np.abs(Z(p) - 1.345)), 0.004),
                                             (AMARILLO, lambda p, n: np.abs(Z(p) - 1.015), 0.008)],
                                   rules=[(0x6fa040, leaf_big)],
                                   lines=[(VERDE_TEXTIL, lambda p, n: np.abs(Z(p) - 0.44), 0.005), (AMARILLO, lambda p, n: np.abs(Z(p) - 0.43), 0.003),
                                          (AMARILLO, lambda p, n: np.abs(np.abs(np.degrees(np.arctan2(X(p), -Y(p)))) - 75) / 600, 0.004)]))
    # the tea towel hanging from the apron's tie on the right
    at = V((-0.06, -0.175, 0.89))
    towel = piece_object("trapo", [(oriented(rounded_box((0, 0, 0), 0.040, 0.004, 0.11, 0.2), at, (1, 0, 0), (0, -1, 0), (0, 0, 1)), MARFIL),
                                   (oriented(rounded_box((0, 0, 0), 0.041, 0.005, 0.006, 0.2), at + V((0, 0, -0.09)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), VERDE_SANT)], 0.9)
    pr.rigid(towel, "Hips")
    parts.append(towel)
    parts.append(tableta_muslo(c, V((0.13, -0.15, 0.90)), rim=AMARILLO))
    parts.append(cinturon(c, dict(z=1.03, h=0.030, color=0x2f5f2c, buckle=0xc8b070, pouches=[(110, 0.05, 0.07, 0.02, VERDE_TEXTIL), (-110, 0.05, 0.07, 0.02, VERDE_TEXTIL)], maxX=0.17), top))
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.030, VERDE_SANT)])
    parts.append(guantes(c, dict(color=MARFIL, back=VERDE_TEXTIL, cuffColor=VERDE_SANT, cuff=0.05)))
    parts += zapatillas(c, dict(color=0xeceee8, panel=VERDE_SANT, toe=0xd0d4cc, heel=VERDE_SANT, sole=0xf4f4f0, laces=0xd0d4cc, top=0.10))
    # the kerchief: ivory with green leaves over the crown, a green border, tied at the nape with its corner hanging
    parts += gorro(c, dict(color=MARFIL, rimFront=1.722, rimBack=1.60, knot=MARFIL, off=0.018, flap=0.085,
                           rules=[(VERDE_TEXTIL, lambda p, n: hoja(p, 0.0, 1.772, 0.022, front=True) & (Y(p) < -0.03)),
                                  (VERDE_TEXTIL, lambda p, n: hoja(p, 0.045, 1.762, 0.016, front=True) & (Y(p) < -0.03)),
                                  (VERDE_TEXTIL, lambda p, n: hoja(p, -0.045, 1.762, 0.016, front=True) & (Y(p) < -0.03))],
                           lines=[(VERDE_SANT, lambda p, n: np.abs(Z(p) - (1.722 - 0.122 * (1 - np.cos(np.arctan2(X(p), -Y(p)))) / 2) - 0.008), 0.004)],
                           flapLines=[(VERDE_SANT, lambda p, n: np.abs(np.abs(X(p)) - 0.004 - 0.75 * np.clip(Z(p) - 1.51, 0, 1)), 0.004)]))
    return parts


VIOLETA, VIOLETA_OSC = 0x6b3f8f, 0x4a2a66
OLIVA, OLIVA_OSC = 0x5f6e2e, 0x46521f
AZUL_PROF, DORADO, AZUL_SOLAR, PAJA = 0x1c2a48, 0xd4a43a, 0x1e2f5e, 0xd8c79a


def mecanico(c):
    """PER-001.02 Mecánico: a graphite work suit with orange stripes curving down the front and legs, ivory shoulders and
    knee panels with the leaf, sleeves rolled to the elbow, orange harness straps, a belt with pouches and a holster,
    trousers gathered into trainers, diagnosis goggles on the forehead, gloves."""
    parts = []
    top = camisa(c, dict(color=GRAFITO, sleeve=1.10, hem=1.0, ease=0.010, neckFront=1.47, neckBack=1.52, crease=0.5, rough=0.85))
    stripe = lambda p: np.abs(np.abs(X(p)) - (0.075 + 0.035 * np.sin((Z(p) - 1.0) * 5.0)))
    paint(top, [
        (0xd8cfb4, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 1.215)),                                       # the rolled cuff
        # the round badge on the left upper arm: an orange ring round a teal disc
        (NARANJA, lambda p, n: (X(p) > 0.19) & (n[:, 0] > 0.3) & (np.hypot(Y(p) + 0.005, Z(p) - 1.30) < 0.034)),
        (TURQUESA, lambda p, n: (X(p) > 0.19) & (n[:, 0] > 0.3) & (np.hypot(Y(p) + 0.005, Z(p) - 1.30) < 0.022)),
        (VERDE_HOJA, lambda p, n: hoja(p, 0.0, 1.30, 0.030, front=True)),
        (VERDE_HOJA, lambda p, n: hoja(p, 0.0, 1.30, 0.034, front=False)),
    ], GRAFITO, 0.85, lines=[
        (NARANJA, lambda p, n: np.where((np.abs(X(p)) < 0.19) & (Z(p) < 1.40), stripe(p), 1), 0.007),
        (NARANJA, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Z(p) - 1.215), 1), 0.004),
        (0x5a5d63, lambda p, n: np.where((Y(p) < 0) & (Z(p) > 1.0) & (Z(p) < 1.46), np.abs(X(p)), 1), 0.0025),
    ])
    parts.append(top)
    parts.append(cuello(c, GRAFITO, h=0.030, z=1.495, trim=NARANJA))
    legs = pantalon(c, dict(color=GRAFITO, hem=0.07, cut=0.150, flare=0.0, waist=1.03, jogger={"from": 0.45, "ease": 0.006, "cuff": 0.10}))
    A = leg_angle
    paint(legs, [
        (0xd8cfb4, lambda p, n: (Z(p) > 0.40) & (Z(p) < 0.60) & (np.abs(A(p)) < 40 - 30 * ss(0.50, 0.40, Z(p)))),   # the knee shields
        (NARANJA, lambda p, n: (np.abs(Z(p) - 0.15) < 0.012) | (np.abs(Z(p) - 0.20) < 0.012)),                       # the ankle straps
        (VERDE_HOJA, lambda p, n: hoja(p, 0.10, 0.49, 0.030, front=True) | hoja(p, -0.10, 0.49, 0.030, front=True)),
    ], GRAFITO, 0.85, lines=[
        (NARANJA, lambda p, n: np.where((Z(p) > 0.39) & (Z(p) < 0.61), np.minimum(np.abs(np.abs(A(p)) - (40 - 30 * ss(0.50, 0.40, Z(p)))) / 900,
                                         np.where(np.abs(A(p)) < 40, np.minimum(np.abs(Z(p) - 0.60), np.abs(Z(p) - 0.40)), 1)), 1), 0.004),(NARANJA, lambda p, n: np.where(Z(p) < 0.98, np.abs(np.abs(A(p) - 18 - 28 * ss(0.95, 0.45, Z(p))) - 0), 999) / 900, 0.010)])
    parts.append(legs)
    parts.append(cinturon(c, dict(z=1.010, h=0.040, color=0x34373c, buckle=0xb8bcc2, glow=TURQUESA, flap=NARANJA, maxX=0.18,
                                  pouches=[(40, 0.05, 0.07, 0.02, NARANJA), (-40, 0.05, 0.07, 0.02, MARFIL), (100, 0.05, 0.08, 0.022, GRAFITO)]), legs))
    parts.append(arnes(c, top, legs, dict(pad=NARANJA, web=0x24262a, buckle=0xb8bcc2, plate=GRAFITO, trim=NARANJA, glow=TURQUESA)))
    parts.append(funda(c, legs, dict(color=NARANJA, trim=TURQUESA, tools=(0xb8bcc2, TURQUESA, 0xb8bcc2))))
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.030, TURQUESA)])
    parts.append(guantes(c, dict(color=0x2a2c30, back=NARANJA, cuffColor=0x2a2c30, cuff=0.05)))
    parts += botas(c, dict(color=0xd8cfb4, trim=GRAFITO, side=NARANJA, laces=GRAFITO, top=0.15, soleH=0.040, bulk=0.010, sole=0x2e3034))
    parts.append(viales(c, (0.150, -0.140, 0.925), 3, (0x7fe36a, 0x6fe6e0, 0x7fe36a)))
    parts.append(tableta_muslo(c, V((0.150, -0.105, 0.80))))
    parts += gafas_frente(c, dict(color=0xbff4f4, alpha=0.40, band=GRAFITO))
    return parts


def tableta_muslo(c, at, rim=None):
    """A diagnosis pad strapped on the front of the thigh: a dark case with a teal screen and the leaf, an orange rim."""
    f, r, u = (0, -1, 0), (1, 0, 0), (0, 0, 1)
    pcs = [(oriented(rounded_box((0, 0, 0), 0.050, 0.012, 0.070, 0.4), at, r, f, u), 0x2a2c30),
           (oriented(rounded_box((0, 0, 0), 0.041, 0.004, 0.060, 0.4), at + V((0, -0.012, 0)), r, f, u), 0x2fd0c8),
           (oriented(rounded_box((0, 0, 0), 0.052, 0.013, 0.006, 0.6), at + V((0, 0, 0.068)), r, f, u), rim or NARANJA),
           (oriented(rounded_box((0, 0, 0), 0.052, 0.013, 0.006, 0.6), at + V((0, 0, -0.068)), r, f, u), rim or NARANJA)]
    o_ = piece_object("tableta", pcs, 0.4, 0.0)
    pr.rigid(o_, "Hips")
    return o_


def camarero(c):
    """PER-001.08 Camarero: an ivory shirt with a stand collar and rolled sleeves, a long violet apron with leaves and
    darker edges, a belt with pockets, graphite trousers gathered at the ankle, a service visor, a wrist band."""
    parts = []
    top = camisa(c, dict(color=MARFIL, sleeve=1.08, hem=1.0, ease=0.010, neckFront=1.475, neckBack=1.525, crease=0.6, rough=0.85))
    paint(top, [(MARFIL, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 1.12)),
                (VIOLETA, lambda p, n: (X(p) > 0.19) & (n[:, 0] > 0.3) & (np.hypot(Y(p), Z(p) - 1.30) < 0.026)),     # the arm badge
                (0xc9b6dc, lambda p, n: (X(p) > 0.19) & (n[:, 0] > 0.3) & (np.hypot(Y(p), Z(p) - 1.30) < 0.012))], MARFIL, 0.85,
          lines=[(GRAFITO, lambda p, n: np.where(Y(p) < 0, np.abs(X(p)) + (Z(p) < 1.20) * 1.0, 1), 0.002)])
    parts.append(top)
    parts.append(cuello(c, MARFIL, h=0.032, z=1.497, trim=VIOLETA))
    legs = pantalon(c, dict(color=0x3d3f46, hem=0.07, flare=0.016, waist=1.03, jogger={}))
    paint(legs, [(VIOLETA_OSC, lambda p, n: Z(p) < 0.13)], 0x3d3f46, 0.85)
    parts.append(legs)
    leaves = lambda p, n: hoja(p, 0.07, 0.55, 0.10, front=True) | hoja(p, -0.03, 0.42, 0.07, front=True)
    parts += delantal(c, top, dict(color=VIOLETA, strap=VIOLETA_OSC, bottom=0.30, wrap=80, split=12, bibW=0.12,
                                   bibRules=[(0xb9a3cc, lambda p, n: hoja(p, 0.0, 1.24, 0.050, front=True) | hoja(p, 0.035, 1.17, 0.035, front=True) | hoja(p, -0.035, 1.17, 0.035, front=True))],
                                   bibLines=[(DORADO, lambda p, n: np.minimum(np.abs(np.abs(X(p)) - 0.110), np.abs(Z(p) - 1.345)), 0.003),
                                             (0xb9a3cc, lambda p, n: np.where(Z(p) < 1.26, np.abs(X(p)), 1), 0.002)],
                                   rules=[(0x8e6aac, leaves)],
                                   lines=[(VIOLETA_OSC, lambda p, n: np.abs(Z(p) - 0.31), 0.010),
                                          (DORADO, lambda p, n: np.abs(np.abs(np.degrees(np.arctan2(X(p), -Y(p)))) - 13.5) / 600, 0.003),
                                          (0xc9b6dc, lambda p, n: np.abs(np.abs(np.degrees(np.arctan2(X(p), -Y(p)))) - 78) / 600, 0.004)]))
    parts.append(cinturon(c, dict(z=1.03, h=0.034, color=0x34373c, buckle=0xb8bcc2, glow=TURQUESA, maxX=0.17,
                                  pouches=[(95, 0.05, 0.07, 0.02, VIOLETA_OSC), (-95, 0.05, 0.08, 0.02, 0x34373c)]), top))
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.030, 0x2a2c30)])
    parts += zapatillas(c, dict(color=0xeceee8, panel=VERDE_SANT, toe=0xd0d4cc, heel=VIOLETA, sole=0xf4f4f0, laces=0xd0d4cc, top=0.10))
    parts.append(tableta_muslo(c, V((0.13, -0.15, 0.90)), rim=DORADO))
    return parts


def electricista(c):
    """PER-001.09 Electricista solar: an ivory work suit with yellow shoulders, sides and cuffs, a small solar panel on
    the chest, graphite knee pads, a work-at-height harness with tools, gloves, trainers, diagnosis goggles."""
    parts = []
    top = camisa(c, dict(color=0xd6cbb0, sleeve=1.215, hem=1.0, ease=0.010, neckFront=1.475, neckBack=1.52, crease=0.5, rough=0.85))
    panel = lambda p: (np.abs(X(p)) < 0.055) & (Z(p) > 1.22) & (Z(p) < 1.36) & (Y(p) < 0)
    paint(top, [
        (AMARILLO, lambda p, n: (Z(p) > 1.39 - 0.05 * ss(0.12, 0.22, np.abs(X(p)))) & (np.abs(X(p)) > 0.12)),        # the shoulder caps
        (GRAFITO, lambda p, n: (np.abs(n[:, 0]) > 0.75) & (np.abs(X(p)) < 0.20) & (Z(p) < 1.30)),
        (AMARILLO, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 1.262)),                   # the short sleeve's band
        (GRAFITO, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) > 1.262) & (Z(p) < 1.278)),
        (AZUL_SOLAR, lambda p, n: panel(p)),
        (VERDE_HOJA, lambda p, n: hoja(p, 0.0, 1.30, 0.034, front=False)),
    ], 0xd6cbb0, 0.85, lines=[
        (0x9fb4d8, lambda p, n: np.where(panel(p), np.minimum(np.abs(((X(p) + 0.055) % 0.0275) - 0.01375), np.abs(((Z(p) - 1.22) % 0.035) - 0.0175)) - 0.0118, 1), 0.0012),
        (GRAFITO, lambda p, n: np.where(Y(p) < 0, np.abs(X(p)) + (Z(p) < 1.05) * 1.0, 1), 0.003),
    ])
    parts.append(top)
    parts.append(cuello(c, 0xd6cbb0, h=0.032, z=1.497, trim=AMARILLO))
    legs = pantalon(c, dict(color=0xd6cbb0, hem=0.07, cut=0.17, flare=0.0, waist=1.03, jogger={"from": 0.40, "ease": 0.008, "cuff": 0.10}))
    A = leg_angle
    paint(legs, [(AMARILLO, lambda p, n: (A(p) > 55) & (A(p) < 120) & (Z(p) < 0.98)), (AMARILLO, lambda p, n: (((np.abs(X(p)) - 0.082) / 0.084) ** 2 + ((Z(p) - 0.505) / 0.108) ** 2 < 1) & (Y(p) < 0.0)),
                  (GRAFITO, lambda p, n: (Z(p) < 0.24) & (Z(p) > 0.17)), (AMARILLO, lambda p, n: np.abs(Z(p) - 0.205) < 0.008)], 0xd6cbb0, 0.85)
    parts.append(legs)
    for sx in (1, -1):
        side = "I" if sx > 0 else "D"
        parts.append(placa(c, legs, lambda p, sx=sx: ((p.x * sx - 0.082) / 0.080) ** 2 + ((p.z - 0.505) / 0.102) ** 2 < 1 and p.y < 0.0,
                           0.014, 0x34373c, f"rodillera{side}", 0.3, trim=AMARILLO))
    parts.append(cinturon(c, dict(z=1.010, h=0.045, color=0x34373c, buckle=0xb8bcc2, glow=TURQUESA, flap=AMARILLO, maxX=0.18,
                                  pouches=[(38, 0.06, 0.075, 0.02, AMARILLO), (-38, 0.06, 0.075, 0.02, AMARILLO), (95, 0.05, 0.09, 0.024, AMARILLO),
                                           (-95, 0.05, 0.09, 0.024, 0x34373c)]), legs))
    parts.append(arnes(c, top, legs, dict(pad=AMARILLO, web=0x24262a, buckle=0xb8bcc2, plate=0x34373c, trim=AMARILLO, glow=TURQUESA)))
    parts.append(funda(c, legs, dict(color=0x34373c, trim=AMARILLO, tools=(AMARILLO, 0x2a2c30, AMARILLO))))
    parts.append(guantes(c, dict(color=0x2a2c30, back=AMARILLO, cuffColor=AMARILLO, cuff=0.10)))
    parts += botas(c, dict(color=0xcdbf9a, trim=GRAFITO, side=AMARILLO, laces=GRAFITO, top=0.17, soleH=0.042, bulk=0.010, sole=0x34373c))
    parts += gafas_frente(c, dict(color=0xbff4f4, alpha=0.40, band=AMARILLO))
    return parts


def buceo(c):
    """PER-001.11 Buceo: a deep-blue wetsuit to the wrists and ankles with graphite panels and turquoise and golden
    piping, knee pads, a rebreather on the back with two cylinders, a belt, dive boots, gloves, mask on the forehead."""
    parts = []
    suit = ajustado(c, dict(name="neopreno", color=0x262b36, neck=1.50, neckBack=1.53, legHem=0.10, off=0.0030, sleeves=True))
    A = leg_angle
    paint(suit, [
        (GRAFITO, lambda p, n: (np.abs(n[:, 0]) > 0.70) & (np.abs(X(p)) < 0.20) & (Z(p) > 0.95)),         # the sides
        (GRAFITO, lambda p, n: (Z(p) < 0.95) & (np.abs(np.abs(A(p)) - 90) < 28)),
        (DORADO, lambda p, n: hoja(p, 0.0, 1.385, 0.040, front=True) | hoja(p, 0.042, 1.355, 0.027, front=True) | hoja(p, -0.042, 1.355, 0.027, front=True)),
        (DORADO, lambda p, n: (((np.abs(X(p)) - 0.082) / 0.072) ** 2 + ((Z(p) - 0.50) / 0.092) ** 2 < 1) & (Y(p) < 0.0)),   # the knee pads' rims
    ], 0x262b36, 0.5, lines=[
        (TURQUESA, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Y(p) + 0.004), 1), 0.003),     # down the arms
        (DORADO, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Y(p) - 0.012), 1), 0.002),
        (TURQUESA, lambda p, n: np.where(np.abs(X(p)) < 0.19, np.abs(np.abs(X(p)) - (0.06 + 0.05 * np.sin((Z(p) - 0.9) * 4.5))), 1), 0.0035),
        (DORADO, lambda p, n: np.where(np.abs(X(p)) < 0.19, np.abs(np.abs(X(p)) - (0.10 + 0.04 * np.sin((Z(p) - 0.9) * 4.5))), 1), 0.0025),
        (TURQUESA, lambda p, n: np.where((Z(p) < 0.95) & (np.abs(X(p)) < 0.19), np.abs(A(p) - 30 - 20 * np.sin(Z(p) * 7)), 999) / 900, 0.003),
        (DORADO, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Z(p) - 1.05), 1), 0.003),
    ])
    parts.append(suit)
    for sx in (1, -1):
        side = "I" if sx > 0 else "D"
        parts.append(placa(c, suit, lambda p, sx=sx: ((p.x * sx - 0.082) / 0.066) ** 2 + ((p.z - 0.50) / 0.084) ** 2 < 1 and p.y < 0.0,
                           0.010, 0x2a2e36, f"rodillera{side}", 0.4, trim=DORADO))
    parts.append(cinturon(c, dict(z=0.99, h=0.036, color=0x2a2e36, buckle=DORADO, glow=TURQUESA, maxX=0.17,
                                  pouches=[(60, 0.045, 0.06, 0.02, 0x2a2e36), (-60, 0.05, 0.08, 0.03, TURQUESA)]), suit))
    parts.append(mochila(c, dict(color=0x2a2e36, panel=0x3a3f4a, glow=TURQUESA, cross=DORADO, size=0.9)))
    # the two cylinders beside the pack
    pcs = []
    for sx in (1, -1):
        v, f = pr.tube([V((sx * 0.085, 0.20, 1.12)), V((sx * 0.085, 0.20, 1.36))], 0.032, 12)
        pcs.append(((v, f), 0x2e333d))
        v, f = pr.tube([V((sx * 0.085, 0.20, 1.36)), V((sx * 0.085, 0.20, 1.385))], 0.018, 10)
        pcs.append(((v, f), DORADO))
    tanks = piece_object("botellas", pcs, 0.3, 0.4)
    pr.rigid(tanks, "Chest")
    parts.append(tanks)
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.035, TURQUESA)])
    parts.append(guantes(c, dict(color=0x2a2e36, back=0x3a3f4a, cuffColor=DORADO, cuff=0.06)))
    parts += botas(c, dict(color=0x2a2e36, trim=DORADO, side=0x3a3f4a, laces=DORADO, top=0.14, soleH=0.025))
    parts += gafas_frente(c, dict(color=0x9fe8ff, alpha=0.45, band=DORADO))
    return parts


def huerto(c):
    """PER-001.12 Huerto: an ivory short-sleeved shirt with a collar, an olive bib apron to the knee with ivory side
    panels and leaves, olive trousers gathered at the ankle, a belt with sensors, a small pack, a wide straw hat with
    a green band, gloves and trainers."""
    parts = []
    top = camisa(c, dict(color=0xddd2b4, sleeve=1.20, hem=1.0, ease=0.012, neckFront=1.475, neckBack=1.525, crease=0.6, rough=0.85))
    paint(top, [(OLIVA, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 1.235)),
                (OLIVA, lambda p, n: (X(p) > 0.19) & (n[:, 0] > 0.3) & (np.hypot(Y(p), Z(p) - 1.32) < 0.026)),       # the arm badge
                (VERDE_VIVO, lambda p, n: (X(p) > 0.19) & (n[:, 0] > 0.3) & (np.abs(Y(p)) < 0.007) & (np.abs(Z(p) - 1.32) < 0.016))], 0xddd2b4, 0.85,
          lines=[(OLIVA_OSC, lambda p, n: np.where(Y(p) < 0, np.abs(X(p)) + (Z(p) < 1.25) * 1.0, 1), 0.002)])
    parts.append(top)
    parts.append(cuello(c, 0xddd2b4, h=0.028, z=1.495, trim=OLIVA))
    legs = pantalon(c, dict(color=OLIVA, hem=0.07, flare=0.018, waist=1.03, jogger={}))
    paint(legs, [(MARFIL, lambda p, n: (Z(p) < 0.13)), (AMARILLO, lambda p, n: (Z(p) > 0.10) & (Z(p) < 0.112))], OLIVA, 0.85)
    parts.append(legs)
    leaves = lambda p, n: hoja(p, 0.05, 0.60, 0.09, front=True) | hoja(p, -0.06, 0.52, 0.07, front=True)
    edge = lambda p, n: np.abs(np.abs(np.degrees(np.arctan2(X(p), -Y(p)))) - 62) < 12
    parts += delantal(c, top, dict(color=OLIVA, strap=OLIVA_OSC, bottom=0.46, wrap=74, bibW=0.12,
                                   bibRules=[(VERDE_VIVO, lambda p, n: hoja(p, 0.0, 1.235, 0.055, front=True) | hoja(p, 0.042, 1.20, 0.035, front=True) | hoja(p, -0.042, 1.20, 0.035, front=True))],
                                   bibLines=[(AMARILLO, lambda p, n: np.minimum(np.abs(np.abs(X(p)) - 0.110), np.abs(Z(p) - 1.345)), 0.003),
                                             (VERDE_VIVO, lambda p, n: np.where(Z(p) < 1.21, np.abs(X(p)), 1), 0.002)],
                                   rules=[(MARFIL, edge), (VERDE_VIVO, leaves)],
                                   lines=[(AMARILLO, lambda p, n: np.abs(Z(p) - 0.47), 0.004)]))
    parts.append(cinturon(c, dict(z=1.03, h=0.034, color=0x5b4a32, buckle=0xc8b070, glow=TURQUESA, maxX=0.17,
                                  pouches=[(100, 0.05, 0.07, 0.02, TURQUESA), (-100, 0.05, 0.07, 0.02, OLIVA_OSC), (-40, 0.05, 0.07, 0.02, OLIVA_OSC)]), top))
    parts.append(tableta_muslo(c, V((0.13, -0.15, 0.90)), rim=AMARILLO))
    parts.append(mochila(c, dict(color=OLIVA_OSC, panel=OLIVA, glow=VERDE_VIVO, cross=OLIVA_OSC, size=0.8)))
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.030, TURQUESA)])
    parts.append(guantes(c, dict(color=OLIVA_OSC, back=MARFIL, cuffColor=OLIVA_OSC, cuff=0.05)))
    parts += zapatillas(c, dict(color=0xe2d8c0, panel=VERDE_SANT, toe=0xd0d4cc, heel=OLIVA, sole=0xf4f4f0, laces=0xd0d4cc, top=0.10))
    # the wide straw hat: crown and all-round brim, a green band with a leaf
    parts += casco(c, dict(color=0xecd290, color2=0xecd290, rimFront=1.735, rimBack=1.70, brim=0.0, cups=None, glow=None, visor=None, off=0.035,
                           ala=0.085, droop=0.022, alaColor=0xecd290,
                           rules=[(OLIVA, lambda p, n: (Z(p) > 1.745) & (Z(p) < 1.775)),
                                  (VERDE_VIVO, lambda p, n: hoja(p, 0.05, 1.78, 0.018, front=True))]))
    return parts


UNIFORMES = {
    "obra": dict(base="hombre", build=obra, sheet="PER-001-obra.png", hair=False),
    "entrenamiento": dict(base="mujer", build=entrenamiento, sheet="PER-001.03-entrenamiento.png"),
    "quirofano": dict(base="hombre", build=quirofano, sheet="PER-001.04-quirofano.png", hair=False),
    "medico": dict(base="mujer", build=medico, sheet="PER-001.05-medico-laboratorio.png"),
    "sanitario": dict(base="hombre", build=sanitario, sheet="PER-001.06-sanitario.png"),
    "cocina": dict(base="mujer", build=cocina, sheet="PER-001.07-cocina.png", hair=False),
    "mecanico": dict(base="mujer", build=mecanico, sheet="PER-001.02-mecanico.png"),
    "camarero": dict(base="hombre", build=camarero, sheet="PER-001.08-camarero.png"),
    "electricista": dict(base="hombre", build=electricista, sheet="PER-001.09-electricista-solar.png"),
    "buceo": dict(base="mujer", build=buceo, sheet="PER-001.11-buceo.png"),
    "huerto": dict(base="hombre", build=huerto, sheet="PER-001.12-huerto.png", hair=False),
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
    }
    out = []
    for name, (loc, at, lens) in shots.items():
        if VIEWS and name not in VIEWS:
            continue
        cam.location = loc
        cam.rotation_euler = (V(at) - V(loc)).to_track_quat("-Z", "Y").to_euler()
        cam.data.lens = lens
        if name in ("torso", "cabeza", "piernas"):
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
