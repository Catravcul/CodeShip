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


def picos_cuello(c, top, color, z0=1.492, z1=1.432):
    """The pointed tips of a shirt collar folded down over the chest, each side of an open neck."""
    bt, pcs = surface(top), []
    for sx in (1, -1):
        q0 = bt.find_nearest(V((sx * 0.050, -0.08, z0)), 0.2)[0]
        q1, nr = bt.find_nearest(V((sx * 0.020, -0.12, z1)), 0.2)[:2]
        ax = (q1 - q0).normalized()
        mid = (q0 + q1) / 2 + nr * 0.007
        rt = ax.cross(nr).normalized()
        pcs.append((oriented(rounded_box((0, 0, 0), 0.017, 0.0025, (q1 - q0).length / 2 + 0.006, 0.5), mid + rt * (sx * 0.004), rt, nr, ax), color))
    return piece_object("picos-cuello", pcs, 0.8, 0.0, weights_from=c.body)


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
    return [obj, glow_object("luces-guantes", lit, 2.0, weights_from=c.body)] if lit else obj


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
    return piece_object("cuello-zapato", pcs, 0.6, 0.0, weights_from=c.body)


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
    rules = [(o["outsole"], lambda p, n: Z(p) < soleH * 0.45)] if o.get("outsole") else []
    rules.append((o["laces"], lambda p, n: (Z(p) > soleH + 0.012) & (n[:, 2] > 0.30) & (Y(p) < -0.02)))
    lines = ([(o["midLine"], lambda p, n: np.where(Z(p) < soleH + 0.006, np.abs(Z(p) - soleH * 0.62), 1), 0.0018)] if o.get("midLine") else [])
    paint(parts[1], rules, o["sole"], 0.8, size=256, lines=lines, seams=False)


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
        # the buckle in front (and at the back too with back=True); cross=True draws an X in the glow colour on it
        ends = [min(line, key=lambda qd: qd[0].y)] + ([max(line, key=lambda qd: qd[0].y)] if o.get("back") else [])
        bw, bh = o.get("buckleSize", (0.032, 0.024))
        for k_, (q, d) in enumerate(ends):
            side = V((0, 0, 1)).cross(d).normalized()
            if k_ == 1 and o.get("backPlate"):
                # (a plain plate at the back with a small leaf instead of the front's buckle)
                col, leaf = o["backPlate"]
                pieces.append((oriented(rounded_box((0, 0, 0), bw, 0.008, bh, 0.5), q + d * (t + 0.004), side, d, (0, 0, 1)), col))
                pieces.append((oriented(rounded_box((0, 0, 0), 0.006, 0.003, bh * 0.6, 0.9), q + d * (t + 0.012), side, d, (0, 0, 1)), leaf))
                continue
            pieces.append((oriented(rounded_box((0, 0, 0), bw, 0.008, bh, 0.5), q + d * (t + 0.004), side, d, (0, 0, 1)), o["buckle"]))
            if o.get("glow") and o.get("cross"):
                for sg in (1, -1):
                    ax = (side * bw + V((0, 0, sg * bh))).normalized()
                    pieces.append((oriented(rounded_box((0, 0, 0), 0.0045, 0.003, math.hypot(bw, bh) * 0.78, 0.6), q + d * (t + 0.012), d.cross(ax).normalized(), d, ax), o["glow"]))
            elif o.get("glow"):
                pieces.append((oriented(rounded_box((0, 0, 0), 0.012, 0.003, 0.010, 0.8), q + d * (t + 0.012), side, d, (0, 0, 1)), o["glow"]))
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


def placa(c, garment, test, off, color, name, rough=0.5, trim=None, glow=None, rules=None, lines=None):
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
    if rules or lines:
        paint(obj, rules or [], color, rough, size=256, lines=lines or ())
        return obj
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
        (VERDE_HOJA, lambda p, n: hoja(p, 0.0, 1.235, 0.050, front=True) | hoja_t(p, 0.016, 1.205, 0.030, 45) | hoja_t(p, -0.016, 1.205, 0.030, -45)),   # the sanctuary's leaf
        (VERDE_HOJA, lambda p, n: hoja(p, 0.0, 1.13, 0.026, front=False)),
    ], AMARILLO, 0.85, lines=[
        (MARFIL, lambda p, n: np.where(~arm_out(p, n) & (Z(p) < 1.40), np.abs(np.abs(X(p)) - edge_w(p)), 1), 0.003),
        (AMARILLO, lambda p, n: np.where(~arm_out(p, n) & (Z(p) < 1.40) & (Y(p) < 0), np.abs(np.abs(X(p)) - 0.075 - 0.02 * np.sin(Z(p) * 14)), 1), 0.002),
        (GRAFITO, lambda p, n: np.where((Y(p) < 0) & (Z(p) > 1.36), np.abs(X(p)), 1), 0.0035),   # the placket
    ])
    parts.append(top)
    legs = pantalon(c, dict(color=GRAFITO, hem=0.07, cut=0.165, flare=0.0, waist=1.035, jogger={"from": 0.40, "ease": 0.010, "cuff": 0.12}))
    A = leg_angle
    thigh = lambda p: (Z(p) > 0.56) & (Z(p) < 0.98)
    shin = lambda p: (Z(p) < 0.40)
    paint(legs, [
        # the thigh's front: a wide yellow strip on the inner front, graphite on the outer front, yellow on the outer side
        (AMARILLO, lambda p, n: thigh(p) & (A(p) > -95) & (A(p) < -30 + 8 * np.sin(Z(p) * 14))),
        (AMARILLO, lambda p, n: (Z(p) > 0.40) & (Z(p) < 0.98) & (A(p) > 50 + 8 * np.sin(Z(p) * 11)) & (A(p) < 108)),
        (AMARILLO, lambda p, n: (((np.abs(X(p)) - 0.082) / (0.084 - 0.030 * np.clip(0.50 - Z(p), 0, 1) / 0.11)) ** 2 + ((Z(p) - 0.515) / 0.125) ** 2 < 1) & (Y(p) < 0.0)),   # the knee pad's rim
        # below the knee: the ivory shin guard in front, edged graphite, yellow on the sides, graphite behind
        (MARFIL, lambda p, n: shin(p) & (np.abs(A(p) - 5) < 34 - 10 * ss(0.30, 0.20, Z(p))) & (Z(p) > 0.20)),
        (AMARILLO, lambda p, n: shin(p) & (A(p) > 70) & (A(p) < 100) & (Z(p) > 0.17)),
        (AMARILLO, lambda p, n: (Z(p) < 0.215) & (Z(p) > 0.17)),                            # the ankle band
        (AMARILLO, lambda p, n: (Z(p) > 0.56) & (Z(p) < 0.97) & (A(p) > 108) & (A(p) < 140)),   # the yellow band behind the thigh, outside
        (AMARILLO, lambda p, n: (Z(p) > 0.40) & (Z(p) < 0.60) & (np.abs(A(p)) > 125)),                           # behind the knee
        (0x2e3034, lambda p, n: ((np.abs(Z(p) - 0.455) < 0.012) | (np.abs(Z(p) - 0.565) < 0.012)) & (np.abs(A(p)) > 60)),   # the knee pads' straps
        (AMARILLO, lambda p, n: (Z(p) > 0.33) & (Z(p) < 0.40) & (np.abs(A(p)) > 110)),                           # round the top of the calf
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
        ell = lambda p, sx=sx: (((X(p) * sx - 0.082) / (0.074 - 0.030 * np.maximum(0.0, 0.50 - Z(p)) / 0.11)) ** 2 + ((Z(p) - 0.515) / 0.115) ** 2)
        parts.append(placa(c, legs, lambda p, sx=sx: ((p.x * sx - 0.082) / (0.074 - 0.030 * max(0.0, 0.50 - p.z) / 0.11)) ** 2 + ((p.z - 0.515) / 0.115) ** 2 < 1 and p.y < 0.0,
                           0.018, 0x55585e, f"rodillera{side}", 0.3, rules=[
                               (AMARILLO, lambda p, n, e=ell: e(p) > 0.78),
                               (0x2e3034, lambda p, n, e=ell: (np.abs(Z(p) - 0.575) < 0.004) & (e(p) < 0.78)),
                               (TURQUESA, lambda p, n, sx=sx: np.hypot(np.abs(X(p) * sx - 0.082) - 0.018, Z(p) - 0.440) < 0.0075)],
                           lines=[(AMARILLO, lambda p, n, e=ell: np.abs(np.sqrt(e(p)) - 0.62) * 0.09, 0.0022)]))
        parts.append(placa(c, top, lambda p, sx=sx: p.z > 1.25 and p.x * sx > 0.165 and abs(p.y) < 0.09,
                           0.012, AMARILLO, f"hombrera{side}", 0.4,
                           rules=[(MARFIL, lambda p, n: Z(p) < 1.29), (0x3a3d42, lambda p, n: (Z(p) >= 1.29) & (Z(p) < 1.30)),
                                  (VERDE_HOJA, lambda p, n: hoja_lado(p, 0.0, 1.355, 0.030) & (np.abs(X(p)) > 0.19))]))
    parts.append(cinturon(c, dict(z=1.010, h=0.062, color=0x3a3d42, buckle=0xb8bcc2, glow=AMARILLO, flap=MARFIL,
                                  pouches=[(38, 0.065, 0.075, 0.020, MARFIL), (-38, 0.065, 0.075, 0.020, MARFIL),
                                           (95, 0.060, 0.090, 0.024, 0x5a5d63), (-95, 0.060, 0.090, 0.024, 0x5a5d63),
                                           (150, 0.050, 0.110, 0.022, 0x5a5d63), (-150, 0.050, 0.070, 0.020, AMARILLO)]), legs))
    parts.append(arnes(c, top, legs, dict(pad=MARFIL, web=0x24262a, buckle=0xb8bcc2, plate=0x3a3d42, trim=MARFIL, glow=TURQUESA, plateScale=1.25, plateZ=1.31, leaf=VERDE_HOJA)))
    parts.append(funda(c, legs, dict(color=0xc8c4b8, trim=AMARILLO, tools=(AMARILLO, 0xd9822b, AMARILLO), at=(-0.165, -0.095, 0.80))))
    parts.append(guantes(c, dict(color=0x232528, back=AMARILLO, cuffColor=0x3a3d42, cuff=0.10)))
    parts += botas(c, dict(color=0x45484d, trim=AMARILLO, side=AMARILLO, laces=AMARILLO, top=0.175, soleH=0.045, bulk=0.009, soleOut=0.0, sole=0x3a3c40,
                       outsole=0x1e1f22, midLine=AMARILLO, seam=0x2a2c30, panel=AMARILLO, heel=AMARILLO, collar=0x2a2c30, strap=0x2a2c30))
    # the helmet: an ivory crest over yellow sides, ivory rim, the leaf in front
    parts += casco(c, dict(color=MARFIL, color2=AMARILLO, cups=None, glow=TURQUESA, brim=0.022, rimFront=1.708, rimBack=1.615, visor=dict(color=0xbfe9f2, alpha=0.30),
                           rules=[(AMARILLO, lambda p, n: (np.abs(np.abs(X(p)) - 0.075) < 0.022) & (Z(p) > 1.72)),
                                  (0x3a3d42, lambda p, n: Z(p) < 1.700 - 0.085 * (1 - np.cos(np.arctan2(X(p), -Y(p)))) / 2 + 0.016),
                                  (VERDE_HOJA, lambda p, n: hoja(p, 0.0, 1.835, 0.020, front=True) & (Y(p) < -0.06))]))
    return parts


def funda(c, legs, o):
    """A tool holster hanging from the belt on the right thigh, with tools sticking out."""
    at = V(o.get("at", (-0.180, -0.065, 0.80)))
    out = (math.copysign(1, at.x), 0, 0)                                    # (the side of the thigh it hangs on)
    fw = (0, -math.copysign(1, at.x), 0)
    pcs = [(oriented(rounded_box((0, 0, 0), 0.050, 0.028, 0.110, 0.35), at, fw, out, (0, 0, 1)), o["color"]),
           (oriented(rounded_box((0, 0, 0), 0.052, 0.030, 0.010, 0.6), at + V((0, 0, 0.106)), fw, out, (0, 0, 1)), o["trim"]),
           (oriented(rounded_box((0, 0, 0), 0.052, 0.030, 0.008, 0.6), at + V((0, 0, -0.04)), fw, out, (0, 0, 1)), o["trim"])]
    for i, col in enumerate(o["tools"]):
        v, f = pr.tube([at + V((0.0, -0.025 + 0.022 * i, 0.09)), at + V((0.0, -0.025 + 0.022 * i, 0.09 + 0.07 + 0.02 * (i % 2)))], 0.0055, 6)
        pcs.append(((v, f), col))
    # the strap up to the belt
    pcs.append((oriented(rounded_box((0, 0, 0), 0.012, 0.004, 0.06, 0.5), at + V((math.copysign(0.003, -at.x), 0.005, 0.15)), fw, out, (0, 0, 1)), 0x3c3f44))
    o_ = piece_object("funda", pcs, 0.55, 0.0)
    pr.rigid(o_, "Hips")
    return o_


def arnes(c, top, legs, o):
    """The safety harness: padded shoulder straps over the chest that go over the shoulders and cross on the back under
    a plate, a chest strap with a buckle, webbing down to the belt and a loop round each thigh."""
    bt, bl = surface(top), surface(legs)
    pcs = []
    # the paths can be replaced per uniform: padPath / webFront / webBack (sx -> points); chest=False drops the chest strap
    pad_path = o.get("padPath", lambda sx: [(sx * 0.062, -0.138, 1.16), (sx * 0.080, -0.142, 1.28), (sx * 0.100, -0.120, 1.39),
                                            (sx * 0.110, -0.05, 1.465), (sx * 0.112, 0.04, 1.45), (sx * 0.10, 0.10, 1.38)])
    web_f = o.get("webFront", lambda sx: [(sx * 0.062, -0.138, 1.17), (sx * 0.055, -0.132, 1.08), (sx * 0.052, -0.128, 1.03)])
    web_b = o.get("webBack", lambda sx: [(sx * 0.10, 0.10, 1.38), (sx * 0.05, 0.125, 1.27), (-sx * 0.04, 0.125, 1.16), (-sx * 0.09, 0.11, 1.05)])
    for sx in (1, -1):
        pad = pad_path(sx)
        pcs.append((ribbon(bt, [V(p) for p in pad], o.get("padW", 0.058), 0.014, 0.006), o["pad"]))
        pcs.append((ribbon(bt, [V(p) for p in pad], 0.020, 0.016, 0.009), o["web"]))           # (the webbing over the pad)
        if web_f(sx):
            pcs.append((ribbon(bt, [V(p) for p in web_f(sx)], 0.026, 0.005, 0.006), o["web"]))
        if web_b(sx):
            pcs.append((ribbon(bt, [V(p) for p in web_b(sx)], 0.026, 0.005, 0.006), o["web"]))
        # the loop round the thigh and its strap from the belt
        ring = [V((sx * 0.10 + 0.082 * math.sin(a), 0.006 - 0.082 * math.cos(a), 0.74 - 0.03 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 25)]
        pcs.append((ribbon(bl, ring, 0.030, 0.005, 0.004), o.get("thigh", o["web"])))
        pcs.append((ribbon(bl, [V((sx * 0.07, -0.09, 0.985)), V((sx * 0.075, -0.085, 0.86)), V((sx * 0.08, -0.078, 0.76))], 0.024, 0.005, 0.004), o["web"]))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.016, 0.006, 0.013, 0.5), V((sx * 0.08, -0.085, 0.765)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), o["buckle"]))
        # the pads' light badges (or small buckles on the straps)
        g_at = V(o.get("padBadge", (0.086, -0.162, 1.31)))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.012, 0.004, 0.022, 0.8), V((sx * g_at.x, g_at.y, g_at.z)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), o.get("padBadgeColor", o["glow"])))
    if o.get("chest", True):
        pcs.append((ribbon(bt, [V((0.075, -0.140, 1.22)), V((0, -0.150, 1.22)), V((-0.075, -0.140, 1.22))], 0.026, 0.005, 0.016), o["web"]))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.022, 0.008, 0.017, 0.5), V((0.0, -0.172, 1.22)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), o["buckle"]))
    # the back plate (a small pack) with its trim and light; plateY/plateD place it against the back
    k, pz = o.get("plateScale", 1.0), o.get("plateZ", 1.30)
    py, pd = o.get("plateY", 0.150), o.get("plateD", 0.030)
    if py == "auto":                                    # (against the back of the garment, not floating behind it)
        hit = bt.ray_cast(V((0, 0.6, pz)), V((0, -1, 0)))[0]
        py = (hit.y if hit is not None else 0.12) + pd + 0.006
    pcs.append((oriented(rounded_box((0, 0, 0), 0.070 * k, pd, 0.085 * k, 0.45), V((0, py, pz)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["plate"]))
    pcs.append((oriented(rounded_box((0, 0, 0), 0.050 * k, 0.010, 0.060 * k, 0.5), V((0, py + pd - 0.002, pz)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["trim"]))
    if o.get("leaf"):
        # the leaf on the plate, a light below it
        ly = py + pd + 0.009
        for sx, h_, dz in ((0, 0.030, 0.012), (1, 0.020, -0.006), (-1, 0.020, -0.006)):
            pcs.append((oriented(rounded_box((0, 0, 0), 0.008, 0.004, h_, 0.95), V((sx * 0.016, ly, pz + dz)), (1, 0, 0), (0, 1, 0), (sx * 0.55, 0, 0.83)), o["leaf"]))
        if not o.get("noLight"):
            pcs.append((oriented(rounded_box((0, 0, 0), 0.014, 0.005, 0.008, 0.8), V((0, ly, pz - 0.045 * k)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["glow"]))
    else:
        pcs.append((oriented(rounded_box((0, 0, 0), 0.016, 0.005, 0.022, 0.8), V((0, py + pd + 0.008, pz)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["glow"]))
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
    inc = (z < top) & (z > 0.06)
    o, used = pr.shell(c.body, inc, 0.0015, "calcetines", smooth=2, bvh=None, edge_smooth=10)
    pr.hem_band(o, 0.0015)
    o.data.materials.append(material("calcetines", color, 0.9))
    c.hidden |= z < top - 0.01
    return o


def zapatillas(c, o):
    """Trainers: the boot's build kept to the ankle with a padded collar, a side stripe sweeping up to the heel, toe
    bumper, heel counter, laces and a thick two-tone sole."""
    top = o.get("top", 0.12)
    b = dict(color=o["color"], sole=o.get("sole", 0xf2f2ee), laces=o.get("laces", 0xf2f2ee), top=top,
             soleH=o.get("soleH", 0.032), lace0=-0.058, lace1=-0.112)
    parts, hid = pr.build_boots(c.body, c.W, c.co, c.bvh, dict(c.P, boots=b))
    c.hidden |= hid
    recortar_arriba(parts[0], top - 0.004)
    paint(parts[0], calzado_reglas(o, top), o["color"], 0.55, size=1024, lines=calzado_lineas(o, top))
    suela(parts, dict(o, laces=b["laces"], sole=b["sole"]), b["soleH"])
    return parts + [cuello_zapato(c, parts[0], o.get("collar", o["color"]))]


GRAFITO_T, GRIS_CLARO, VERDE_OLIVA = 0x45484d, 0xc5c8c4, 0x9cc42a


def entrenamiento(c):
    """PER-001.03 Entrenamiento físico: a sleeveless high-neck top and leggings to mid-calf, dark with light panels at
    the bust and the thighs and olive piping, arm bands, wrist sensor, socks and trainers."""
    parts = []
    suit = ajustado(c, dict(name="traje", color=GRAFITO_T, neck=1.458, neckBack=1.490, strap=0.072, racer=0.050, legHem=0.27, off=0.0028))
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
        (GRIS_CLARO, lambda p, n: (Z(p) < 0.93) & (Z(p) > 0.30) & (A(p) > 55) & (A(p) < 112)),          # the outer side, hip to calf
        (0xd9b69a, lambda p, n: (Z(p) < 0.46) & (Z(p) > 0.30) & (A(p) > -112) & (A(p) < -62)),         # the inner calf's peach panel
        (0xa6c43a, lambda p, n: (Z(p) < 0.93) & (Z(p) > 0.50) & (A(p) > 92 - 10 * ss(0.93, 0.55, Z(p))) & (A(p) < 110)),   # the lime flash down the side
        (0xa9bcc0, lambda p, n: (np.abs(A(p)) > 138) & (np.sqrt(((180 - np.abs(A(p))) / 40) ** 2 + ((Z(p) - 0.49) / 0.060) ** 2) < 1)),  # behind the knee
        (VERDE_OLIVA, lambda p, n: hoja(p, 0.0, 1.405, 0.026, front=True) | hoja_t(p, 0.022, 1.388, 0.028, 55, width=0.5)
         | hoja_t(p, -0.022, 1.388, 0.028, -55, width=0.5)),
        (0x7a8a34, lambda p, n: hoja(p, 0.0, 1.27, 0.115, front=False)),                # the leaf on the back

    ], GRAFITO_T, 0.5, lines=[
        (VERDE_OLIVA, lambda p, n: np.where(Y(p) < -0.02, np.abs(ell(p) - 1) * bw, 1), 0.0025),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.95) & (Y(p) > -0.04), np.abs(np.abs(X(p)) - (0.13 - 0.04 * np.sin((Z(p) - 0.95) * 6))), 1), 0.0022),
        (VERDE_OLIVA, lambda p, n: np.where((Y(p) > 0) & (Z(p) > 0.95), np.abs(np.abs(X(p)) - (0.03 + 0.05 * ss(1.0, 1.35, Z(p)))), 1), 0.0022),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.54) & (Z(p) < 0.94), np.abs(A(p) - thigh_in(p)) / 650, 1), 0.0025),
        (VERDE_OLIVA, lambda p, n: np.where((Y(p) < 0.035) & (Z(p) > 0.92) & (Z(p) < 1.21) & ~bust(p), np.abs(np.abs(X(p)) - side_w(p)), 1), 0.0025),
        (0xc9b43a, lambda p, n: np.where((Y(p) < 0) & (Z(p) > 0.90) & (Z(p) < 1.17), np.abs(np.abs(X(p)) - 0.075 * ss(0.90, 1.17, Z(p))), 1), 0.0024),
        (VERDE_OLIVA, lambda p, n: np.where(np.abs(A(p)) < 50, np.abs(np.sqrt((A(p) / 38) ** 2 + ((Z(p) - 0.485) / 0.062) ** 2) - 1) * 0.06, 1), 0.0028),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) < 0.43) & (Z(p) > 0.29), np.minimum(np.abs(A(p) - 15), np.abs(A(p) - 80)) / 650, 1), 0.0022),
        (0x9fb83a, lambda p, n: np.where((Y(p) > 0) & (Z(p) > 1.14) & (Z(p) < 1.40), np.abs(np.abs(X(p)) - 0.10 * np.sin((Z(p) - 1.14) * 12) ** 2), 1), 0.002),
        (0x9fb83a, lambda p, n: np.where((Y(p) > 0) & (Z(p) > 1.15) & (Z(p) < 1.39), np.abs(X(p)), 1), 0.002),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.54) & (Z(p) < 0.94), np.abs(A(p) - 85) / 650, 1), 0.0025),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.55) & (Z(p) < 0.93), np.abs(A(p) + 30 - 15 * np.sin(Z(p) * 10)) / 650, 1), 0.0022),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.5) & (Z(p) < 0.95), np.abs(np.abs(A(p)) - (150 - 25 * np.sin(Z(p) * 8))) / 650, 1), 0.0022),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.30) & (Z(p) < 0.92), np.abs(A(p) + 35 + 30 * np.sin(Z(p) * 7)) / 650, 1), 0.0022),
        (VERDE_OLIVA, lambda p, n: np.abs(Z(p) - 0.285), 0.003),
        (VERDE_OLIVA, lambda p, n: np.where((Z(p) > 0.30) & (Z(p) < 0.93), np.abs(A(p) - 112) / 650, 1), 0.0025),
        (VERDE_OLIVA, lambda p, n: np.where(np.abs(A(p)) > 130, np.abs(np.sqrt(((180 - np.abs(A(p))) / 40) ** 2 + ((Z(p) - 0.49) / 0.060) ** 2) - 1) * 0.06, 1), 0.0028),
        # the gold curves round the glutes: from the waist's sides out over the hips and in under the seat
        (0xc9b43a, lambda p, n: np.where((Y(p) > 0.02) & (Z(p) > 0.74) & (Z(p) < 1.03), np.abs(np.abs(X(p)) - (0.05 + 0.12 * np.sin(np.pi * (Z(p) - 0.74) / 0.34))), 1), 0.0026),
        (VERDE_OLIVA, lambda p, n: np.where(Z(p) > 1.35, np.abs(Z(p) - (1.455 + 0.04 * ss(-0.06, 0.05, Y(p))) + 0.006), 1), 0.003),
        # fine golden lines curving down the front and over the hips
        (0xd8c23a, lambda p, n: np.where((Y(p) < 0) & (Z(p) > 0.80) & (Z(p) < 1.30), np.abs(np.abs(X(p)) - (0.115 + 0.028 * np.sin((Z(p) - 0.80) * 7.5))), 1), 0.0014),
        (0xd8c23a, lambda p, n: np.where((Y(p) < 0) & (Z(p) > 0.62) & (Z(p) < 0.92), np.abs(np.abs(X(p)) - (0.060 + 0.050 * np.sin((Z(p) - 0.62) * 9))), 1), 0.0012),
    ])
    parts.append(suit)
    for side in ("Left", "Right"):
        parts.append(brazalete(c, side, 1.25, VERDE_OLIVA, 0.034))
        for dz in (0.0195, -0.0195):
            parts.append(brazalete(c, side, 1.25 + dz, 0xd8c23a, 0.005))
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.030, 0x2a2c30), ("Right", "banda", 0.026, VERDE_OLIVA)])
    parts.append(guantes(c, dict(color=VERDE_OLIVA, side="Right", fingerless=0.075, cuff=0.035, back=0x6f8a22)))   # the half glove
    parts.append(calcetines(c, 0x6a6d70, 0.16))
    parts += zapatillas(c, dict(color=0xe8e9e4, panel=0x8a8d88, panel2=VERDE_OLIVA, toe=0x55585c, heel=VERDE_OLIVA, collar=0x55585c, sole=0xb3c82e,
                                outsole=0x6f7d1e, laces=0x55585c, top=0.11))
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
    front = lambda p: Y(p) < 0.0
    tab = lambda p: front(p) & (np.abs(X(p)) < tabw(p))
    # at the back the tabard is two ivory straps in a V from the shoulders, teal between them, a panel low down
    sv = lambda p: 0.035 + 0.095 * ss(1.08, 1.44, Z(p))
    strap = lambda p: ~front(p) & (np.abs(np.abs(X(p)) - sv(p)) < 0.032) & (Z(p) > 1.0) & (Z(p) < 1.47)
    low = lambda p: ~front(p) & (np.abs(X(p)) < 0.06) & (Z(p) < 1.14)
    paint(top, [
        (MARFIL, lambda p, n: (tab(p) | strap(p) | low(p)) & (Z(p) < 1.47) & (np.abs(X(p)) < 0.19)),
        (0x2f8f80, lambda p, n: hoja(p, 0.0, 1.372, 0.036, front=True) | hoja_t(p, 0.030, 1.345, 0.040, 55, width=0.5)
         | hoja_t(p, -0.030, 1.345, 0.040, -55, width=0.5)),
        (VERDE_HOJA, lambda p, n: hoja(p, 0.0, 1.36, 0.030, front=False)),
        (TURQ_OSC, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 0.99) & (Z(p) > 0.95)),
        (MARFIL, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) > 0.99) & (Z(p) < 1.10)),          # the forearm bracers
        (MARFIL, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) > 1.212) & (Z(p) < 1.242)),        # the over-sleeve's hem
    ], TURQ_SAN, 0.85, lines=[
        (TURQ_OSC, lambda p, n: np.where(front(p) & (Z(p) < 1.47) & (np.abs(X(p)) < 0.19), np.abs(np.abs(X(p)) - tabw(p)), 1), 0.004),
        (DORADO, lambda p, n: np.where(front(p) & (Z(p) < 1.46) & (np.abs(X(p)) < 0.19), np.abs(np.abs(X(p)) - tabw(p) + 0.009), 1), 0.0018),
        (DORADO, lambda p, n: np.where(~front(p) & (Z(p) > 1.0) & (Z(p) < 1.46), np.abs(np.abs(np.abs(X(p)) - sv(p)) - 0.026), 1), 0.0018),
        (MARFIL, lambda p, n: np.abs(Z(p) - 1.475) + (np.abs(X(p)) > 0.12) * 1.0, 0.004),
        (DORADO, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.minimum(np.abs(Z(p) - 1.25), np.abs(Z(p) - 1.10)), 1), 0.0025),   # the short over-sleeve, the bracer
    ])
    parts.append(top)
    legs = pantalon(c, dict(color=TURQ_SAN, hem=0.07, cut=0.13, flare=0.016, waist=1.03, jogger={"from": 0.38, "ease": 0.009, "cuff": 0.075}))
    paint(legs, [(TURQ_OSC, lambda p, n: Z(p) < 0.13)], TURQ_SAN, 0.85, lines=[
        (DORADO, lambda p, n: np.abs(leg_angle(p) - 90) / 600 + (Z(p) > 0.95) * 1.0, 0.003)])
    parts.append(legs)
    parts.append(cuello(c, MARFIL, h=0.034, z=1.505, trim=TURQ_SAN))
    # the shoulder pads: slate discs on the side of the upper arm, a gold ring and the leaf
    disc = lambda p: np.sqrt((Y(p) / 0.058) ** 2 + ((Z(p) - 1.345) / 0.066) ** 2)
    for sx in (1, -1):
        parts.append(placa(c, top, lambda p, sx=sx: 1.27 < p.z < 1.42 and p.x * sx > 0.170 and (p.y / 0.062) ** 2 + ((p.z - 1.345) / 0.072) ** 2 < 1,
                           0.008, 0x4f5a60, f"hombrera{'I' if sx > 0 else 'D'}", 0.4,
                           rules=[(VERDE_HOJA, lambda p, n: hoja_lado(p, 0.0, 1.345, 0.030))],
                           lines=[(DORADO, lambda p, n: np.abs(disc(p) - 0.80) * 0.06, 0.003)]))
    # the tabard's skirt: ivory sides with pockets, a long panel at the back with two stripes, and the translucent
    # barrier in front with glowing edges (and glowing strips at the back's sides)
    ang = lambda p: np.abs(np.degrees(np.arctan2(X(p), -Y(p))))
    pocket = lambda p: (ang(p) > 52) & (ang(p) < 84) & (Z(p) > 0.80) & (Z(p) < 0.93)
    for sx, (a0, a1) in ((1, (34, 118)), (-1, (-118, -34))):
        parts.append(faldon(c, dict(name=f"faldon-lado{'I' if sx > 0 else 'D'}", top=1.00, bottom=0.38, **{"from": a0, "to": a1}, color=MARFIL,
                                    off=0.048, flare=0.075, lines=[(TURQ_SAN, lambda p, n: np.abs(Z(p) - 0.39), 0.006),
                                                                   (DORADO, lambda p, n: np.where(pocket(p), 1, np.minimum(np.abs(Z(p) - 0.935) + (ang(p) < 52) + (ang(p) > 84),
                                                                    np.minimum(np.abs(ang(p) - 52), np.abs(ang(p) - 84)) / 700 + ((Z(p) < 0.80) | (Z(p) > 0.935)))), 0.0025)],
                                    rules=[(TURQ_SAN, lambda p, n: pocket(p)),
                                           (VERDE_HOJA, lambda p, n, sx=sx: hoja(p, sx * 0.17, 0.55, 0.022, front=True))])))
    parts.append(faldon(c, dict(name="faldon-detras", top=1.00, bottom=0.36, **{"from": 110, "to": 250}, color=MARFIL, off=0.022, flare=0.075,
                                lines=[(TURQ_SAN, lambda p, n: np.abs(Z(p) - 0.37), 0.006),
                                       (TURQ_SAN, lambda p, n: np.abs(np.abs(X(p)) - 0.055), 0.006),
                                       (DORADO, lambda p, n: np.abs(np.abs(X(p)) - 0.055), 0.0016)])))
    parts.append(faldon(c, dict(name="barrera", top=0.99, bottom=0.40, **{"from": -62, "to": 62}, color=0xbfeef4, off=0.040, flare=0.07,
                                alpha=0.28, glow=0x9fe8ff, glowStrength=0.5, thick=0.0015)))
    for nm, a0, a1, top_, bot, off, fl in (("barrera-filoI", 33, 37, 0.99, 0.38, 0.051, 0.075), ("barrera-filoD", -37, -33, 0.99, 0.38, 0.051, 0.075),
                                           ("barrera-bajo", -36, 36, 0.42, 0.40, 0.042, 0.07),
                                           ("brillo-detrasI", 110, 116, 0.99, 0.36, 0.025, 0.075), ("brillo-detrasD", 244, 250, 0.99, 0.36, 0.025, 0.075)):
        parts.append(faldon(c, dict(name=nm, top=top_, bottom=bot, **{"from": a0, "to": a1}, color=0xdff8ff, off=off, flare=fl,
                                    alpha=0.85, glow=0x9fe8ff, glowStrength=2.0, thick=0.002)))
    bar = surface(parts[-6])
    cast = lambda x, z: bar.ray_cast(V((x, -0.6, z)), V((0, 1, 0)))[0]
    rays = []
    for path in ([(0.060, 0.86), (0.085, 0.80), (0.068, 0.76), (0.098, 0.70), (0.080, 0.65), (0.108, 0.58), (0.094, 0.53)],
                 [(0.085, 0.80), (0.115, 0.77), (0.128, 0.72)], [(0.098, 0.70), (0.072, 0.66), (0.060, 0.60)]):
        pts = [cast(x, z) for x, z in path]
        pts = [q + V((0, -0.004, 0)) for q in pts if q is not None]
        if len(pts) > 1:
            v_, f_ = pr.tube(pts, 0.0035, 6)
            rays.append(((v_, f_), 0xb898ff))
    orb = cast(-0.125, 0.50)
    if orb is not None:
        rays.append((oriented(rounded_box((0, 0, 0), 0.034, 0.014, 0.044, 1.0), orb + V((0, -0.012, 0)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), 0x2fc8bc))
        rays.append((oriented(rounded_box((0, 0, 0), 0.016, 0.006, 0.016, 1.0), orb + V((0.008, -0.025, 0.008)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), 0xbff8f2))
    if rays:
        parts.append(piece_object("barrera-rayos", rays, 0.3, 0.0, weights_from=c.body))
    parts.append(cinturon(c, dict(z=1.005, h=0.034, color=0xe6e2d4, buckle=DORADO, glow=TURQUESA, pouches=[]), top))
    parts.append(guantes(c, dict(color=0x3aa697, back=0x2f8a7e, cuff=0.12)))
    parts += zapatillas(c, dict(color=0xeef0ec, panel=TURQ_SAN, panel2=0xb8bcb8, toe=0xc8ccc8, heel=TURQ_SAN, collar=0x9aa09c, sole=0xf4f4f0,
                                outsole=0x1f7a72, laces=0xb0b4b0, top=0.135))
    parts += gorro(c, dict(color=TURQ_SAN, rimFront=1.712, rimBack=1.60, knot=TURQ_SAN, rules=[(TURQ_OSC, lambda p, n: Z(p) < 1.722)]))
    parts.append(mascarilla(c, dict(color=0x9fd6d0)))
    parts += gafas(c, dict(color=0xcff4f8, alpha=0.25, glow=0x9fe8ff, wide=128, radius=0.112))
    return parts


def viales(c, at, n, colors, k=1.0):
    """A holder with sample tubes on the belt: n capped tubes of coloured liquid in a strap (k: their length)."""
    pcs = []
    at = V(at)
    out = V((at.x, at.y, 0)).normalized()
    side = V((0, 0, 1)).cross(out).normalized()
    pcs.append((oriented(rounded_box((0, 0, 0), 0.012 * n + 0.006, 0.012, 0.035 * k, 0.4), at + V((0, 0, -0.012 * (k - 1))), side, out, (0, 0, 1)), 0x3d4a4c))
    for i in range(n):
        p0 = at + side * ((i - (n - 1) / 2) * 0.024) + out * 0.016
        v, f = pr.tube([p0 + V((0, 0, -0.045 * k)), p0 + V((0, 0, 0.05 * k))], 0.0095, 10)
        pcs.append(((v, f), colors[i % len(colors)]))
        v, f = pr.tube([p0 + V((0, 0, 0.05 * k)), p0 + V((0, 0, 0.05 * k + 0.016))], 0.0105, 10)
        pcs.append(((v, f), 0xd8dcd6))
    o_ = piece_object("viales", pcs, 0.3, 0.1)
    pr.rigid(o_, "Hips")
    return o_


def gafas_frente(c, o):
    """Goggles pushed up on the forehead, held by a band round the head."""
    eye = pr.FACE[c.P["base"]]["eye"]
    if o.get("pair"):
        # two round lenses in dark frames with a bridge, pushed up on the forehead
        zc, pcs = eye[2] + 0.060, []
        for sx in (1, -1):
            near = c.co[(c.W["Head"] > 0.9) & (np.abs(c.co[:, 2] - zc) < 0.008) & (np.abs(c.co[:, 0] - sx * 0.036) < 0.012)]
            fy = near[:, 1].min() if len(near) else -0.11
            fw = V((sx * 0.30, -1, 0.55)).normalized()
            up = (V((0, 0, 1)) - fw * fw.z).normalized()
            rt = fw.cross(up)
            at = V((sx * 0.036, fy - 0.010, zc))
            pcs.append((oriented(rounded_box((0, 0, 0), 0.026, 0.011, 0.019, 0.8), at, rt, fw, up), o.get("band", GRAFITO)))
            pcs.append((oriented(rounded_box((0, 0, 0), 0.021, 0.004, 0.015, 0.85), at + fw * 0.010, rt, fw, up), o["color"]))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.012, 0.006, 0.005, 0.6), V((0, pcs[0][0][0][0].y - 0.004, zc + 0.004)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), o.get("band", GRAFITO)))
        g = piece_object("gafas", pcs, 0.25, 0.1)
        pr.rigid(g, "Head")
    else:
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
    vw = lambda p: 0.040 + 0.072 * ss(1.10, 1.46, Z(p))
    v_open = lambda p: (Y(p) < -0.02) & (np.abs(X(p)) < vw(p))
    badge = lambda p, n, r: (np.abs(X(p)) > 0.19) & (n[:, 0] * np.sign(X(p)) > 0.3) & (np.hypot(Y(p), Z(p) - 1.30) < r)
    paint(coat, [
        (TURQ_SAN, lambda p, n: v_open(p)),
        (TURQ_SAN, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 0.99)),                    # the cuffs
        (TURQ_SAN, lambda p, n: hoja(p, 0.0, 1.345, 0.060, front=False) | hoja_t(p, 0.055, 1.300, 0.060, 55, front=False, width=0.5)
         | hoja_t(p, -0.055, 1.300, 0.060, -55, front=False, width=0.5)),
        (TURQ_OSC, lambda p, n: badge(p, n, 0.034)),                                           # the arm devices
        (0x9ff0e8, lambda p, n: badge(p, n, 0.022)),
    ], MARFIL, 0.85, lines=[
        (TURQ_SAN, lambda p, n: np.where((Y(p) < -0.02) & (Z(p) < 1.48), np.abs(np.abs(X(p)) - vw(p) - 0.012), 1), 0.0035),
        (TURQ_OSC, lambda p, n: np.where(v_open(p) & (Z(p) < 1.44), np.abs(X(p)), 1), 0.0025),                      # the shirt's placket
        (TURQ_SAN, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Z(p) - 1.02), 1), 0.003),
        (VERDE_VIVO, lambda p, n: np.where(Y(p) > 0, np.abs(np.abs(X(p)) - 0.07 - 0.03 * np.sin(Z(p) * 12)), 1) + (Z(p) > 1.25) * 1.0, 0.0018),
    ])
    parts.append(coat)
    parts.append(solapas(c, coat, MARFIL, TURQ_SAN))
    legs = pantalon(c, dict(color=TURQ_SAN, hem=0.07, cut=0.13, flare=0.016, waist=1.03, jogger={"from": 0.38, "ease": 0.009, "cuff": 0.075}))
    knee = lambda p: np.sqrt(((X(p) - 0.095) / 0.032) ** 2 + ((Z(p) - 0.50) / 0.040) ** 2)
    paint(legs, [(TURQ_OSC, lambda p, n: Z(p) < 0.13),
                 (TURQ_OSC, lambda p, n: (Y(p) < -0.02) & (knee(p) < 1)),                       # the round device on the left knee
                 (0x7fe8e0, lambda p, n: (Y(p) < -0.02) & (knee(p) < 0.62))], TURQ_SAN, 0.85,
          lines=[(0xc8d84a, lambda p, n: np.abs(leg_angle(p) - 90) / 600 + (Z(p) > 0.95) * 1.0 + (Z(p) < 0.14) * 1.0, 0.0025)])
    parts.append(legs)
    # the coat's skirt in two halves, open in front and with a vent at the back from mid-thigh; pockets in front;
    # two big filled leaves on the back
    ang = lambda p: np.degrees(np.arctan2(X(p), -Y(p)))
    gap = lambda z: 1.5 + 30 * ss(0.82, 0.40, z) ** 0.7
    fr = lambda z: 30 + 26 * ss(0.98, 0.42, z)                                      # (the front edge: open wider down to the hem)
    pocket = lambda p: (np.abs(ang(p)) > 60) & (np.abs(ang(p)) < 88) & (Z(p) > 0.74) & (Z(p) < 0.88)
    leaf_back = lambda p: hoja_t(p, 0.12, 0.60, 0.16, -12, front=False, width=0.36) | hoja_t(p, -0.12, 0.60, 0.16, 12, front=False, width=0.36)
    for sx, edges in ((1, lambda z: (fr(z), 180 - gap(z))), (-1, lambda z: (-fr(z), -180 + gap(z)))):
        parts.append(faldon(c, dict(name=f"bata-faldon{'I' if sx > 0 else 'D'}", top=1.03, bottom=0.40, edges=edges, **{"from": 0, "to": 0},
                                    color=MARFIL, off=0.022, flare=0.06,
                                    rules=[(0x58b8a2, lambda p, n: leaf_back(p)),
                                           (TURQ_SAN, lambda p, n: np.abs(np.abs(ang(p)) - fr(Z(p))) < 4),                     # the front edges
                                           (TURQ_SAN, lambda p, n: (Z(p) < 0.80) & (np.abs(np.abs(ang(p)) - (180 - gap(Z(p)))) < 1.2))],   # the vent's
                                    lines=[(TURQ_SAN, lambda p, n: np.abs(Z(p) - 0.405), 0.006),
                                           (TURQ_SAN, lambda p, n: np.where(pocket(p), np.minimum(np.abs(Z(p) - 0.88), np.minimum(np.abs(np.abs(ang(p)) - 60), np.abs(np.abs(ang(p)) - 88)) / 700), 1), 0.003),
                                           (VERDE_VIVO, lambda p, n: np.where((Z(p) < 0.75) & (Y(p) < 0), np.abs(np.abs(X(p)) - 0.10 - 0.04 * np.sin(Z(p) * 15)), 1), 0.002)])))
    # the coat's half-belt at the back, over the belt, with teal holders at the sides
    bt = surface(coat)
    back = [V((math.sin(math.radians(a)) * 0.2, -math.cos(math.radians(a)) * 0.2, 1.0)) for a in range(100, 261, 10)]
    hb = piece_object("trabilla", [(ribbon(bt, back, 0.040, 0.006, 0.017, step=0.02), MARFIL)], 0.8, 0.0, weights_from=c.body)
    parts.append(hb)
    parts.append(cinturon(c, dict(z=1.0, h=0.036, color=0x35403f, buckle=0xb8bcc2, glow=TURQUESA, maxX=0.17,
                                  pouches=[(62, 0.05, 0.06, 0.018, MARFIL), (105, 0.035, 0.06, 0.02, TURQ_SAN), (-105, 0.035, 0.06, 0.02, TURQ_SAN)]), coat))
    parts.append(viales(c, (-0.125, -0.155, 0.885), 4, (0xe8c33a, 0x9fe0f0, 0xe8c33a, 0x9fe0f0), k=1.5))
    parts.append(guantes(c, dict(color=0x2f9a8a, back=0x24806f, cuff=0.07)))
    parts += zapatillas(c, dict(color=0xeef0ec, panel=TURQ_SAN, panel2=0xb8bcb8, toe=0xc8ccc8, heel=TURQ_SAN, collar=0x9aa09c, sole=0xf4f4f0,
                                outsole=0x1f7a72, laces=0xb0b4b0, top=0.135))
    parts += gafas_frente(c, dict(color=0x8fe6ec, alpha=0.6, band=TURQ_SAN, pair=True))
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
    """A first-aid bag at a hip (at), its strap from the opposite or the same shoulder (front/back paths), k its size:
    the bag with its flap and cross, the strap lying on the chest and back."""
    bt = surface(top)
    at, k = V(o.get("at", (-0.150, -0.150, 0.86))), o.get("k", 1.0)
    sg = math.copysign(1, at.x)
    side, out = V((-sg, -0.25, 0)).normalized(), V((0.25 * sg, -1, 0)).normalized()
    pcs = [(oriented(rounded_box((0, 0, 0), 0.100 * k, 0.045 * k, 0.075 * k, 0.3), at, side, out, (0, 0, 1)), o["color"]),
           (oriented(rounded_box((0, 0, 0), 0.102 * k, 0.047 * k, 0.020 * k, 0.4), at + V((0, 0, 0.065 * k)), side, out, (0, 0, 1)), o["trim"]),
           (oriented(rounded_box((0, 0, 0), 0.055 * k, 0.004, 0.045 * k, 0.5), at + out * 0.047 * k, side, out, (0, 0, 1)), o["panel"])]
    for sx, sz in ((0.032, 0.010), (0.010, 0.032)):
        pcs.append((oriented(rounded_box((0, 0, 0), sx * k, 0.003, sz * k, 0.3), at + out * (0.047 * k + 0.005), side, out, (0, 0, 1)), o["color"]))
    front = o.get("front", [V((-0.13, -0.15, 0.93)), V((-0.08, -0.15, 1.15)), V((0.03, -0.15, 1.30)), V((0.11, -0.10, 1.44)), V((0.14, -0.02, 1.49))])
    back = o.get("back", [V((0.14, -0.02, 1.49)), V((0.12, 0.08, 1.44)), V((0.02, 0.13, 1.28)), V((-0.10, 0.12, 1.10)), V((-0.17, 0.04, 0.99))])
    pcs.append((ribbon(bt, [V(p) for p in front], 0.032, 0.005, 0.012), o["strap"]))
    pcs.append((ribbon(bt, [V(p) for p in back], 0.032, 0.005, 0.012), o["strap"]))
    return piece_object("bolso", pcs, 0.6, 0.0, weights_from=c.body)


def seg_dist(px, pz, a, b):
    """Distance from points (px, pz) to the segment a-b in a plane."""
    ax, az = a
    bx, bz = b
    dx, dz = bx - ax, bz - az
    t = np.clip(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz), 0, 1)
    return np.hypot(px - ax - t * dx, pz - az - t * dz)


def sanitario(c):
    """PER-001.06 Sanitario: an ivory coverall whose front panel is framed by curved orange bands and graphite flanks,
    graphite at the back under a padded ivory-and-orange yoke with a glowing teal disc, orange upper arms under round
    shoulder pads with the cross badge, ivory forearm bracers, a belt with pouches, a first-aid bag on the left hip,
    thigh straps with a canister, dark knee pads with a glowing Y, gloves and boots."""
    parts = []
    top = camisa(c, dict(color=MARFIL, sleeve=0.935, hem=0.99, ease=0.010, neckFront=1.49, neckBack=1.53, crease=0.5, rough=0.85))
    w = lambda p: 0.05 + 0.09 * ss(1.02, 1.38, Z(p))                                     # the front panel's half width
    torso = lambda p: np.abs(X(p)) < 0.19
    paint(top, [
        (NARANJA, lambda p, n: (Z(p) > 1.33 - 0.25 * ss(0.15, 0.25, np.abs(X(p)))) & (np.abs(X(p)) > 0.11)),   # shoulders and upper arms
        (GRAFITO, lambda p, n: torso(p) & (Y(p) < 0.03) & (np.abs(X(p)) > w(p) + 0.019) & (Z(p) < 1.30)),     # the flanks
        (GRAFITO, lambda p, n: torso(p) & (Y(p) >= 0.03) & (Z(p) < 1.40)),                                     # the back, under the yoke
        (NARANJA, lambda p, n: (Y(p) < 0) & (np.abs(np.abs(X(p)) - w(p)) < 0.019) & (Z(p) > 0.99)),             # the curved front bands
        (GRAFITO, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 1.15) & (Z(p) > 1.10)),                         # elbow band
        (MARFIL, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) <= 1.10) & (Z(p) > 0.956)),                       # the forearm bracers
        (GRAFITO, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) <= 0.956)),                                      # the wrist cuffs
        (VERDE_VIVO, lambda p, n: hoja(p, 0.062, 1.375, 0.020, front=True) | hoja_t(p, 0.078, 1.360, 0.022, 55, width=0.5)
         | hoja_t(p, 0.046, 1.360, 0.022, -55, width=0.5)),
        (VERDE_VIVO, lambda p, n: hoja(p, 0.0, 1.452, 0.016, front=False) | hoja_t(p, 0.013, 1.440, 0.016, 55, front=False, width=0.5)
         | hoja_t(p, -0.013, 1.440, 0.016, -55, front=False, width=0.5)),
    ], MARFIL, 0.8, lines=[
        (TURQUESA, lambda p, n: np.where(Y(p) < 0, np.abs(X(p) + 0.004), 1) + (Z(p) < 1.0) * 1.0, 0.0025),   # the zip's light
        (NARANJA, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.minimum(np.abs(Z(p) - 1.10), np.abs(Z(p) - 0.959)), 1), 0.0035),
        (NARANJA, lambda p, n: np.where(torso(p) & (Y(p) >= 0.03) & (Z(p) < 1.30), np.abs(np.abs(X(p)) - 0.165), 1), 0.003),
    ])
    parts.append(top)
    legs = pantalon(c, dict(color=MARFIL, hem=0.07, cut=0.205, flare=0.014, waist=1.03, jogger={"from": 0.38, "ease": 0.010, "cuff": 0.14}))
    A = leg_angle
    kx = lambda p: X(p) - np.sign(X(p)) * 0.090
    U = lambda p: np.where(A(p) > 0, A(p), A(p) + 360)                  # (round the back: 90 outer, 180 back, 270 inner)
    zb = lambda p: 0.87 - 0.31 * ss(110, 240, U(p))                     # the seat's dark edge: high outside, low inside
    paint(legs, [
        (GRAFITO, lambda p, n: (Z(p) > 0.62) & (Z(p) < 0.96) & (A(p) < -40) & (A(p) > -140)),               # the inner thighs
        # the seat and the inner backs of the thighs; on the outer back the ivory rises in a wedge from the knee
        (GRAFITO, lambda p, n: (U(p) > 100) & (U(p) < 262) & (Z(p) > zb(p))),
        (GRAFITO, lambda p, n: (np.abs(Z(p) - 0.585) < 0.020) & (np.abs(A(p)) > 80)),                       # the strap behind the knee
        # the front band goes on down the thigh, sweeping out to the knee's outer side and down the shin's
        (NARANJA, lambda p, n: (np.abs(A(p) - (-25 + 110 * ss(0.95, 0.50, Z(p)))) < 12) & (Z(p) > 0.22) & (Z(p) < 0.99)),
        (NARANJA, lambda p, n: (np.abs(A(p) - 118) < 9) & (Z(p) > 0.22) & (Z(p) < 0.56)),                     # down the back of the calf
        (0xcfcabd, lambda p, n: Z(p) < 0.21),
    ], MARFIL, 0.8, lines=[(NARANJA, lambda p, n: np.where((U(p) > 100) & (U(p) < 262), np.abs(Z(p) - zb(p)), 1), 0.004)])
    parts.append(legs)
    for sx in (1, -1):
        side = "I" if sx > 0 else "D"
        # the knee pads: dark, with a glowing Y
        ystroke = lambda p: np.minimum(np.minimum(seg_dist(kx(p), Z(p), (0, 0.505), (-0.026, 0.545)), seg_dist(kx(p), Z(p), (0, 0.505), (0.026, 0.545))),
                                       seg_dist(kx(p), Z(p), (0, 0.505), (0, 0.462)))
        parts.append(placa(c, legs, lambda p, sx=sx: 0.41 < p.z < 0.60 and p.x * sx > 0.02 and p.y < -0.015 and abs(p.x - sx * 0.090) < 0.066,
                           0.014, GRAFITO, f"rodillera{side}", 0.35, rules=[],
                           lines=[(TURQUESA, lambda p, n: ystroke(p), 0.0045), (0x2fa8a0, lambda p, n: np.abs(Z(p) - 0.42), 0.004)]))
        # the round shoulder pads: ivory with an orange lower edge and the badge (orange ring, ivory disc, teal cross)
        disc = lambda p: np.sqrt((Y(p) / 0.040) ** 2 + ((Z(p) - 1.36) / 0.040) ** 2)
        parts.append(placa(c, top, lambda p, sx=sx: p.z > 1.29 and p.x * sx > 0.165 and abs(p.y) < 0.085,
                           0.010, MARFIL, f"hombrera{side}", 0.4,
                           rules=[(NARANJA, lambda p, n: Z(p) < 1.315), (NARANJA, lambda p, n: disc(p) < 1), (MARFIL, lambda p, n: disc(p) < 0.78),
                                  (TURQUESA, lambda p, n: ((np.abs(Y(p)) < 0.007) & (np.abs(Z(p) - 1.36) < 0.022)) | ((np.abs(Z(p) - 1.36) < 0.007) & (np.abs(Y(p)) < 0.022)))]))
    parts.append(cinturon(c, dict(z=1.005, h=0.048, color=GRAFITO, buckle=0xc8ccd2, glow=TURQUESA, cross=True, buckleSize=(0.036, 0.024), flap=NARANJA,
                                  pouches=[(-45, 0.07, 0.08, 0.024, NARANJA), (100, 0.06, 0.10, 0.026, NARANJA), (-100, 0.06, 0.10, 0.026, MARFIL),
                                           (150, 0.06, 0.08, 0.024, NARANJA), (-150, 0.05, 0.08, 0.024, 0x2f9a8a)]), legs))
    # the padded yoke: ivory pads edged in orange from the chest over the shoulders and down the back in a V to a
    # glowing teal disc; teal lights on the shoulders; thigh straps with buckles and a canister on the right thigh
    bt, bl = surface(top), surface(legs)
    pcs = []
    for sx in (1, -1):
        path = [V((sx * 0.105, -0.100, 1.425)), V((sx * 0.110, -0.04, 1.465)), V((sx * 0.110, 0.05, 1.45)),
                V((sx * 0.090, 0.110, 1.38)), V((sx * 0.045, 0.130, 1.31))]
        pcs.append((ribbon(bt, path, 0.062, 0.012, 0.006), NARANJA))
        pcs.append((ribbon(bt, path, 0.046, 0.016, 0.008), MARFIL))
        for y_, z_ in ((-0.05, 1.462), (0.06, 1.455)):
            pcs.append((oriented(rounded_box((0, 0, 0), 0.014, 0.022, 0.006, 0.7), V((sx * 0.112, y_, z_ + 0.016)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), TURQUESA))
        ring = [V((sx * 0.10 + 0.084 * math.sin(a_), 0.006 - 0.084 * math.cos(a_), 0.76)) for a_ in np.linspace(0, 2 * math.pi, 25)]
        pcs.append((ribbon(bl, ring, 0.030, 0.005, 0.004), 0x2a2c30))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.016, 0.006, 0.014, 0.5), V((sx * 0.10, -0.088, 0.76)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), 0xb8bcc2))
    hit = bt.ray_cast(V((0, 0.6, 1.33)), V((0, -1, 0)))[0]
    by = (hit.y if hit is not None else 0.12) + 0.020
    pcs.append((oriented(rounded_box((0, 0, 0), 0.052, 0.014, 0.052, 0.92), V((0, by, 1.33)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), NARANJA))
    pcs.append((oriented(rounded_box((0, 0, 0), 0.042, 0.006, 0.042, 0.92), V((0, by + 0.012, 1.33)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), 0x1d5560))
    for dx, h_, ang_ in ((0, 0.024, 0), (0.012, 0.016, 50), (-0.012, 0.016, -50)):
        ax = V((math.sin(math.radians(ang_)), 0, math.cos(math.radians(ang_))))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.006, 0.003, h_, 0.95), V((dx, by + 0.019, 1.33 + (0.004 if dx == 0 else -0.004))), ax.cross(V((0, 1, 0))), (0, 1, 0), ax), 0x6ff0e8))
    # the canister on the right thigh
    v, f = pr.tube([V((-0.175, -0.06, 0.70)), V((-0.175, -0.06, 0.84))], 0.022, 12)
    pcs.append(((v, f), 0xe8e4da))
    v, f = pr.tube([V((-0.175, -0.06, 0.84)), V((-0.175, -0.06, 0.865))], 0.016, 12)
    pcs.append(((v, f), 0x2f9a8a))
    parts.append(piece_object("arnes", pcs, 0.55, 0.0, weights_from=c.body))
    # the small first-aid bag on the left hip, its strap straight up to the left shoulder
    parts.append(bolso(c, top, dict(color=NARANJA, panel=MARFIL, cross=MARFIL, strap=0x2a2c30, trim=GRAFITO, at=(0.165, -0.120, 0.90), k=0.72,
                                    front=[(0.150, -0.135, 0.96), (0.140, -0.145, 1.12), (0.130, -0.135, 1.30), (0.125, -0.09, 1.43), (0.125, -0.02, 1.475)],
                                    back=[(0.125, -0.02, 1.475), (0.125, 0.07, 1.43), (0.140, 0.11, 1.25), (0.160, 0.09, 1.05)])))
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.030, TURQUESA), ("Right", "pulsera-reloj", 0.030, TURQUESA)])
    parts.append(guantes(c, dict(color=0x4a4d52, back=NARANJA, cuffColor=0x2a2c30, cuff=0.05)))
    parts += botas(c, dict(color=0xd8d4c8, trim=0x2a2c30, side=NARANJA, laces=0xf0ece0, top=0.20, soleH=0.040, bulk=0.010, sole=0xe8e4d8,
                       outsole=0x2a2c30, midLine=NARANJA, strap=0x1e2024, panel=NARANJA, heel=0x2a2c30, collar=0x2a2c30, shaft=0x3a3c40))
    parts.append(cuello(c, MARFIL, h=0.040, z=1.500, trim=NARANJA))
    return parts


VERDE_SANT, VERDE_TEXTIL = 0x3f7f3a, 0x93c23c


def delantal(c, top, o):
    """A bib apron: the bib on the chest (cut from the jacket, a little off it), straps over the shoulders crossing on
    the back, ties at the waist, and the skirt hanging to below the knee."""
    co = np.array([tuple(v.co) for v in top.data.vertices])
    bw = o.get("bibW", 0.105) + (o.get("bibWTop", o.get("bibW", 0.105)) - o.get("bibW", 0.105)) * ss(0.98, o.get("bibTop", 1.36), co[:, 2])
    inc = (co[:, 1] < -0.02) & (np.abs(co[:, 0]) < bw) & (co[:, 2] > 0.98) & (co[:, 2] < o.get("bibTop", 1.36))
    bib, used = pr.shell(top, inc, 0.007, "peto", smooth=8, bvh=None, edge_smooth=16)
    sol = bib.modifiers.new("grosor", "SOLIDIFY")
    sol.thickness = 0.003
    pr.select_only([bib], bib)
    bpy.ops.object.modifier_apply(modifier=sol.name)
    paint(bib, o.get("bibRules", []), o["color"], 0.85, size=512, lines=o.get("bibLines", ()))
    if o.get("panels"):
        # shaped panels (faldon's edges/hem), each with its own rules and lines
        skirt = [faldon(c, dict(dict(top=1.00, bottom=o.get("bottom", 0.40), color=o["color"], off=0.022, flare=0.03, size=1024,
                                     rules=o.get("rules", []), lines=o.get("lines", ())), **pn)) for pn in o["panels"]]
    elif o.get("split"):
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
        back = ([V((sx * 0.07, 0.08, 1.40)), V((-sx * 0.04, 0.12, 1.22)), V((-sx * 0.12, 0.10, 1.03))] if not o.get("cross") else
                [V((sx * 0.105, 0.080, 1.40)), V((sx * 0.050, 0.12, o["cross"] + 0.08)), V((-sx * 0.040, 0.12, o["cross"] - 0.06)), V((-sx * 0.13, 0.10, 1.03))])
        if o.get("backPath"):
            back = o["backPath"](sx)
        path = [V((sx * 0.095, -0.13, o.get("bibTop", 1.36) - 0.01)), V((sx * 0.10, -0.10, 1.42)), V((sx * 0.09, -0.02, 1.47))] + back
        if o.get("strapEdge"):
            pcs.append((ribbon(bt, path, o.get("strapW", 0.030) + 0.010, 0.003, 0.005), o["strapEdge"]))     # (a piped edge each side)
        pcs.append((ribbon(bt, path, o.get("strapW", 0.030), 0.004, 0.006), o["strap"]))
    if o.get("knot", True):
        tie = [V((0.20 * math.sin(a), 0.01 - 0.15 * math.cos(a), 1.0)) for a in np.linspace(math.radians(70), math.radians(290), 24)]
        pcs.append((ribbon(bt, tie, 0.030, 0.004, 0.006), o.get("tie", o["strap"])))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.030, 0.010, 0.022, 0.7), V((0, 0.16, 1.0)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o.get("tie", o["strap"])))
    for sx in ((1, -1) if o.get("knot", True) else ()):
        tl = o.get("tails", 0.08)
        pcs.append((oriented(rounded_box((0, 0, 0), o.get("tailW", 0.012), 0.004, tl, 0.7), V((sx * (0.025 + 0.022 * (tl > 0.1)), 0.165 + 0.012 * (tl > 0.1), 1.0 - tl)), (1, 0, 0), (0, 1, 0),
                             (sx * 0.22 * (tl > 0.1), 0, 1)), o.get("tailColor", o["strap"])))
    if o.get("bow"):
        # a bow over the knot: two loops and two tails
        bk = o.get("bowK", 1.0)
        for sx in (1, -1):
            pcs.append((oriented(rounded_box((0, 0, 0), 0.040 * bk, 0.011, 0.020 * bk, 0.9), V((sx * 0.044 * bk, 0.180, o.get("bowZ", 1.008))), (sx * 0.97, 0.0, 0.22), (0, 1, 0), (-0.22 * sx, 0, 0.97)), o["bow"]))
            pcs.append((oriented(rounded_box((0, 0, 0), 0.016, 0.005, 0.035, 0.7), V((sx * 0.026, 0.176, o.get("bowZ", 1.008) - 0.043)), (1, 0, 0), (0, 1, 0), (sx * 0.35, 0, 0.94)), o["bow"]))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.016, 0.014, 0.020, 0.8), V((0, 0.180, o.get("bowZ", 1.008) - 0.008)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), o["bow"]))
    straps = piece_object("tirantes", pcs, 0.7, 0.0, weights_from=c.body)
    return [bib, *skirt, straps]


def cocina(c):
    """PER-001.07 Cocina: an ivory double-breasted cook's jacket with leaf badges on the arms, a green bib apron with a
    yellow-green sprout, ivory borders and a big ivory bow at the back, green trousers gathered at the ankle with
    gold bands, a tea towel and a pad at the waist, a leafy head scarf, wrist analyser, gloves and trainers."""
    parts = []
    top = camisa(c, dict(name="chaquetilla", color=MARFIL, sleeve=1.05, hem=1.0, ease=0.010, neckFront=1.475, neckBack=1.525, crease=0.6, rough=0.85))
    badge = lambda p, n, r: (np.abs(X(p)) > 0.19) & (n[:, 0] * np.sign(X(p)) > 0.3) & (np.hypot(Y(p) + 0.005, Z(p) - 1.30) < r)
    paint(top, [
        # the double row of buttons
        (VERDE_SANT, lambda p, n: (np.minimum(np.abs(np.abs(X(p)) - 0.055), 1) ** 2 + np.minimum(np.abs(((Z(p) - 1.16) % 0.07) - 0.035), 1) ** 2 < 0.0065 ** 2) & (Y(p) < 0) & (Z(p) > 1.15) & (Z(p) < 1.40)),
        (VERDE_SANT, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 1.10)),                        # the rolled-up cuff
        (0x2f5f2c, lambda p, n: badge(p, n, 0.030)),                                            # the arm badges
        (VERDE_TEXTIL, lambda p, n: badge(p, n, 0.024) & hoja_lado(p, -0.005, 1.30, 0.017)),
    ], MARFIL, 0.85, lines=[
        (AMARILLO, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Z(p) - 1.103), 1), 0.003),
        (VERDE_SANT, lambda p, n: np.where(Y(p) < 0, np.abs(X(p) - 0.075) + (Z(p) < 1.30) * 1.0, 1), 0.003),
        (VERDE_SANT, lambda p, n: np.where(np.abs(X(p)) < 0.10, np.abs(Z(p) - (1.465 + 0.05 * ss(-0.06, 0.05, Y(p)))), 1), 0.004)])
    parts.append(top)
    legs = pantalon(c, dict(color=0x5a8a4a, hem=0.07, cut=0.125, flare=0.018, waist=1.03, jogger={"from": 0.38, "ease": 0.009, "cuff": 0.07}))
    paint(legs, [(VERDE_SANT, lambda p, n: Z(p) < 0.175), (AMARILLO, lambda p, n: (Z(p) > 0.130) & (Z(p) < 0.142)),
                 (AMARILLO, lambda p, n: (Z(p) > 0.156) & (Z(p) < 0.166))], 0x5a8a4a, 0.85, lines=[
        (AMARILLO, lambda p, n: np.abs(np.abs(leg_angle(p)) - 90) / 600 + (Z(p) > 0.95) * 1.0 + (Z(p) < 0.16) * 1.0, 0.0025)])
    parts.append(legs)
    parts.append(cuello(c, MARFIL, h=0.034, z=1.495, trim=VERDE_SANT))
    ang = lambda p: np.abs(np.degrees(np.arctan2(X(p), -Y(p))))
    FOLHA = 0xc0d43a
    sq = 0.032
    rombos = lambda p: sq / 1.414 * np.minimum(np.abs((X(p) + Z(p)) / sq - np.round((X(p) + Z(p)) / sq)), np.abs((X(p) - Z(p)) / sq - np.round((X(p) - Z(p)) / sq)))
    # the sprout on the apron: a curved stem and leaves to alternate sides, tilted out
    stem_x = lambda z: 0.035 + 0.018 * np.sin((z - 0.46) * 9)
    sprout = lambda p: (hoja_t(p, stem_x(0.56) - 0.050, 0.575, 0.070, -55, width=0.42) | hoja_t(p, stem_x(0.62) + 0.058, 0.640, 0.080, 52, width=0.42)
                        | hoja_t(p, stem_x(0.69) - 0.042, 0.705, 0.058, -48, width=0.42) | hoja_t(p, stem_x(0.74) + 0.040, 0.752, 0.052, 45, width=0.42)
                        | hoja_t(p, stem_x(0.80), 0.815, 0.048, 8, width=0.42)) & (Y(p) < 0)
    parts += delantal(c, top, dict(color=VERDE_SANT, strap=VERDE_SANT, strapW=0.030, strapEdge=0xd8b83a, tie=0xd8b83a, bottom=0.42, wrap=118, bibW=0.125,
                                   bow=0xeee6d4, bowZ=1.0, bowK=1.5, tails=0.15, tailW=0.030, tailColor=0xeee6d4,
                                   bibRules=[(FOLHA, lambda p, n: hoja_t(p, 0.0, 1.235, 0.058, 0, width=0.42) | hoja_t(p, 0.038, 1.190, 0.050, 50, width=0.42)
                                              | hoja_t(p, -0.038, 1.190, 0.050, -50, width=0.42))],
                                   bibLines=[(0x2f6a33, lambda p, n: rombos(p), 0.0007),
                                             (AMARILLO, lambda p, n: np.minimum(np.abs(np.abs(X(p)) - 0.115), np.abs(Z(p) - 1.345)), 0.004),
                                             (AMARILLO, lambda p, n: np.abs(Z(p) - 1.015), 0.008),
                                             (FOLHA, lambda p, n: np.where((Z(p) > 1.12) & (Z(p) < 1.22), np.abs(X(p)), 1), 0.003)],
                                   rules=[(FOLHA, lambda p, n: sprout(p)),
                                          (0xeee6d4, lambda p, n: (Z(p) < 0.462) | (ang(p) > 110))],                 # the ivory borders
                                   lines=[(0x2f6a33, lambda p, n: np.where(Z(p) > 0.47, rombos(p), 1), 0.0007),
                                          (FOLHA, lambda p, n: np.where((Y(p) < 0) & (Z(p) > 0.46) & (Z(p) < 0.80), np.abs(X(p) - stem_x(Z(p))), 1), 0.003),
                                          (AMARILLO, lambda p, n: np.abs(Z(p) - 0.466), 0.003),
                                          (AMARILLO, lambda p, n: np.where(Z(p) > 0.466, np.abs(ang(p) - 109.5) / 600, 1), 0.003)]))
    # the tea towel hanging from the waistband on the left, its green stripes near the hem
    at = V((0.055, -0.180, 0.84))
    towel = piece_object("trapo", [(oriented(rounded_box((0, 0, 0), 0.042, 0.004, 0.15, 0.2), at, (1, 0, 0), (0, -1, 0), (0, 0, 1)), MARFIL),
                                   (oriented(rounded_box((0, 0, 0), 0.043, 0.005, 0.005, 0.2), at + V((0, 0, -0.115)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), VERDE_SANT),
                                   (oriented(rounded_box((0, 0, 0), 0.043, 0.005, 0.003, 0.2), at + V((0, 0, -0.128)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), AMARILLO)], 0.9)
    pr.rigid(towel, "Hips")
    parts.append(towel)
    parts.append(tableta_muslo(c, V((-0.075, -0.178, 0.905)), rim=AMARILLO, sprout=True))
    parts.append(cinturon(c, dict(z=1.03, h=0.030, color=0x2f5f2c, buckle=0xc8b070, pouches=[(110, 0.05, 0.07, 0.02, VERDE_TEXTIL), (-110, 0.05, 0.07, 0.02, VERDE_TEXTIL),
                                                                                               (-55, 0.05, 0.07, 0.02, 0x2f5f2c), (150, 0.05, 0.07, 0.02, 0x2f5f2c), (-150, 0.05, 0.07, 0.02, 0x2f5f2c)], maxX=0.17), top))
    parts.append(viales(c, (-0.150, -0.110, 0.975), 3, (0xe8c33a, 0x3a3d42, 0xe8c33a), k=0.9))   # (the pens in the pouch)
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.030, VERDE_SANT), ("Right", "banda", 0.024, VERDE_SANT)])
    parts.append(guantes(c, dict(color=MARFIL, back=VERDE_TEXTIL, cuffColor=VERDE_SANT, cuff=0.05)))
    parts += zapatillas(c, dict(color=0xeee8da, panel=VERDE_SANT, panel2=0xd8b83a, toe=VERDE_SANT, heel=VERDE_SANT, collar=VERDE_SANT, sole=0xf2eee4,
                                outsole=VERDE_SANT, laces=0xb8b4a8, top=0.13))
    # the kerchief: ivory with green leaves over the crown and at the back, a green border, tied at the nape with its
    # corner hanging
    parts += gorro(c, dict(color=MARFIL, rimFront=1.722, rimBack=1.60, knot=MARFIL, off=0.018, flap=0.085,
                           rules=[(VERDE_TEXTIL, lambda p, n: hoja(p, 0.0, 1.772, 0.022, front=True) & (Y(p) < -0.03)),
                                  (VERDE_TEXTIL, lambda p, n: hoja(p, 0.045, 1.762, 0.016, front=True) & (Y(p) < -0.03)),
                                  (VERDE_TEXTIL, lambda p, n: hoja(p, -0.045, 1.762, 0.016, front=True) & (Y(p) < -0.03)),
                                  (0x8fb83a, lambda p, n: (hoja(p, 0.0, 1.745, 0.040, front=False) | hoja_t(p, 0.040, 1.715, 0.040, 55, front=False, width=0.45)
                                                          | hoja_t(p, -0.040, 1.715, 0.040, -55, front=False, width=0.45)) & (Y(p) > 0.02))],
                           lines=[(VERDE_SANT, lambda p, n: np.abs(Z(p) - (1.722 - 0.122 * (1 - np.cos(np.arctan2(X(p), -Y(p)))) / 2) - 0.008), 0.004)],
                           flapLines=[(VERDE_SANT, lambda p, n: np.abs(np.abs(X(p)) - 0.004 - 0.75 * np.clip(Z(p) - 1.51, 0, 1)), 0.004)]))
    return parts


VIOLETA, VIOLETA_OSC = 0x6b3f8f, 0x4a2a66
LILA, LILA_LUZ = 0xc9b6dc, 0xdcc8f4
OLIVA, OLIVA_OSC = 0x5f6e2e, 0x46521f
AZUL_PROF, DORADO, AZUL_SOLAR, PAJA = 0x1c2a48, 0xd4a43a, 0x1e2f5e, 0xd8c79a


def mecanico(c):
    """PER-001.02 Mecánico: a graphite work suit with an ivory yoke, orange harness straps curving down to the belt and
    meeting in a V on the back under a dark plate with a teal screen, round leaf badges on both arms, sleeves rolled to
    the elbow over an ivory band, ivory knee shields with the leaf, orange stripes down the legs, a belt with an ivory
    buckle crossed in teal (front and back), vials and a framed pad on the right thigh, a tool holster on the left,
    trousers gathered into high trainers, teal diagnosis goggles on the forehead, gloves and two wrist screens."""
    parts = []
    top = camisa(c, dict(color=GRAFITO, sleeve=1.10, hem=1.0, ease=0.010, neckFront=1.47, neckBack=1.52, crease=0.5, rough=0.85))
    arm = lambda p: np.abs(X(p)) > 0.19
    badge = lambda p, n, r: arm(p) & (n[:, 0] * np.sign(X(p)) > 0.3) & (np.hypot(Y(p) + 0.005, Z(p) - 1.315) < r)
    paint(top, [
        (0xd8cfb4, lambda p, n: (Y(p) < 0.02) & (np.abs(X(p)) < 0.19) & (Z(p) > 1.432)),                          # the front yoke
        (0xd8cfb4, lambda p, n: (Y(p) > 0.02) & (np.abs(X(p)) > 0.165) & (Z(p) > 1.385)),                          # the sleeve caps at the back
        (0xd8cfb4, lambda p, n: arm(p) & (Z(p) > 1.140) & (Z(p) < 1.225)),                                         # the rolled band
        # the round badge on both upper arms: an orange ring, a dark ring, a dark-teal disc with the leaf
        (NARANJA, lambda p, n: badge(p, n, 0.042)),
        (GRAFITO, lambda p, n: badge(p, n, 0.034)),
        (0x1d3b3a, lambda p, n: badge(p, n, 0.029)),
        (VERDE_TEXTIL, lambda p, n: badge(p, n, 0.029) & hoja_lado(p, -0.005, 1.315, 0.020)),
        # the sprout on the chest and the small leaf on the back yoke
        (VERDE_TEXTIL, lambda p, n: hoja(p, 0.0, 1.338, 0.030, front=True) | hoja_t(p, 0.027, 1.318, 0.036, 55, width=0.5)
         | hoja_t(p, -0.027, 1.318, 0.036, -55, width=0.5)),
    ], GRAFITO, 0.85, lines=[
        (NARANJA, lambda p, n: np.where(arm(p), np.abs(Z(p) - 1.225), 1), 0.004),
        (0x86b842, lambda p, n: np.where((Y(p) < 0) & (Z(p) > 1.0) & (Z(p) < 1.46), np.abs(X(p)), 1), 0.0016),   # the lime zip
    ])
    parts.append(top)
    parts.append(cuello(c, GRAFITO, h=0.030, z=1.495, trim=NARANJA))
    parts.append(picos_cuello(c, top, GRAFITO))
    legs = pantalon(c, dict(color=GRAFITO, hem=0.07, cut=0.205, flare=0.0, waist=1.03, jogger={"from": 0.45, "ease": 0.006, "cuff": 0.14}))
    A = leg_angle

    def escudo(p, top_, bot, w):
        """The knee shield: rounded on top, straight sides, a point below; w = half width in degrees round the leg."""
        z = Z(p)
        mt, mb = top_ - 0.050, bot + 0.090
        ww = np.where(z > mt, w * np.sqrt(np.clip(1 - ((z - mt) / (top_ - mt)) ** 2, 0, 1)),
                      np.where(z > mb, w, w * np.clip((z - bot) / (mb - bot), 0, 1)))
        return (z > bot) & (z < top_) & (np.abs(A(p)) < ww)
    paint(legs, [
        (NARANJA, lambda p, n: (np.abs(Z(p) - 0.15) < 0.012) | (np.abs(Z(p) - 0.20) < 0.012)),                       # the ankle straps
        (0x494c52, lambda p, n: (Y(p) > 0.03) & (Z(p) > 0.865) & (Z(p) < 0.965) & (np.abs(X(p)) > 0.035) & (np.abs(X(p)) < 0.125)),   # back pockets
        (0x2a2c30, lambda p, n: (Y(p) > 0.03) & (Z(p) > 0.950) & (Z(p) < 0.965) & (np.abs(X(p)) > 0.035) & (np.abs(X(p)) < 0.125)),
        (NARANJA, lambda p, n: escudo(p, 0.668, 0.426, 46)),                                                         # the shield's rim
        (0xd8cfb4, lambda p, n: escudo(p, 0.658, 0.440, 39)),
        (VERDE_TEXTIL, lambda p, n: hoja_t(p, 0.10, 0.575, 0.034, 8, width=0.42) | hoja_t(p, -0.10, 0.575, 0.034, -8, width=0.42)
         | hoja_t(p, 0.118, 0.540, 0.026, 50, width=0.45) | hoja_t(p, 0.082, 0.535, 0.024, -50, width=0.45)
         | hoja_t(p, -0.082, 0.535, 0.024, 50, width=0.45) | hoja_t(p, -0.118, 0.540, 0.026, -50, width=0.45)),
    ], GRAFITO, 0.85, lines=[
        # the orange stripe: from the front pocket it slides to the outer side by the knee and runs down to the ankle,
        # and a second one down the outer back of the leg
        (NARANJA, lambda p, n: np.where((Z(p) < 0.98) & (Z(p) > 0.22), np.abs(A(p) - 18 - 56 * ss(0.95, 0.55, Z(p))), 999) / 900, 0.010),
        (NARANJA, lambda p, n: np.where((Z(p) < 0.93) & (Z(p) > 0.22), np.abs(A(p) - 115), 999) / 900, 0.007)])
    parts.append(legs)
    parts.append(cinturon(c, dict(z=1.010, h=0.040, color=0x34373c, buckle=0xd8d4c8, glow=TURQUESA, cross=True, back=True,
                                  buckleSize=(0.040, 0.026), flap=NARANJA, maxX=0.18,
                                  pouches=[(-40, 0.05, 0.07, 0.02, NARANJA), (40, 0.05, 0.07, 0.02, GRAFITO), (-100, 0.05, 0.08, 0.022, GRAFITO),
                                           (140, 0.05, 0.07, 0.02, NARANJA), (-140, 0.05, 0.07, 0.02, GRAFITO)]), legs))
    parts.append(arnes(c, top, legs, dict(
        pad=NARANJA, web=0x24262a, buckle=0xb8bcc2, plate=GRAFITO, trim=0x2fd0c8, glow=TURQUESA, leaf=0xeafcff, noLight=True,
        chest=False, thigh=NARANJA, plateZ=1.375, plateScale=0.95, plateY="auto", plateD=0.014, padBadge=(0.088, -0.160, 1.24), padBadgeColor=0xb8bcc2,
        padPath=lambda sx: [(sx * 0.064, -0.126, 1.035), (sx * 0.072, -0.140, 1.15), (sx * 0.085, -0.142, 1.28), (sx * 0.100, -0.120, 1.39),
                            (sx * 0.110, -0.05, 1.465), (sx * 0.112, 0.04, 1.45), (sx * 0.095, 0.105, 1.37), (sx * 0.055, 0.125, 1.28),
                            (sx * 0.028, 0.130, 1.215)],
        webFront=lambda sx: [],
        webBack=lambda sx: [(sx * 0.028, 0.130, 1.22), (sx * 0.040, 0.125, 1.13), (sx * 0.055, 0.115, 1.035)])))
    parts.append(funda(c, legs, dict(color=0x34373c, trim=NARANJA, tools=(0xb8bcc2, TURQUESA, 0xb8bcc2), at=(0.175, -0.07, 0.80))))
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.030, TURQUESA), ("Right", "pulsera-reloj", 0.030, TURQUESA)])
    parts.append(guantes(c, dict(color=0x2a2c30, back=NARANJA, cuffColor=0x2a2c30, cuff=0.05)))
    parts += botas(c, dict(color=0xd8cfb4, trim=GRAFITO, side=NARANJA, laces=0xf0ece0, top=0.20, soleH=0.040, bulk=0.010, sole=0xe0d8c0,
                       outsole=0x1e2024, midLine=NARANJA, strap=0x1e2024, panel=NARANJA, heel=GRAFITO, collar=NARANJA, shaft=GRAFITO))
    parts.append(viales(c, (-0.150, -0.140, 0.925), 4, (0xb5e04a, 0xe8902a, 0x6fe6e0, 0x7fe36a), k=1.35))
    parts.append(tableta_muslo(c, V((-0.135, -0.112, 0.715)), rim=NARANJA, k=1.35, face=(-0.45, -1, 0), screen=0x1d5560, leaf=0x6ff0e8, sprout=True))
    parts += gafas_frente(c, dict(color=0x5fe0d8, alpha=0.60, band=GRAFITO, pair=True))
    return parts


def tableta_muslo(c, at, rim=None, k=1.0, face=(0, -1, 0), screen=0x2fd0c8, leaf=0xeafcff, sprout=False):
    """A diagnosis pad strapped on the front of the thigh: a dark case with a teal screen and the leaf, an orange rim.
    k scales the framed pad; face turns it (outwards on the thigh's side)."""
    f, u = V(face).normalized(), V((0, 0, 1))
    r = f.cross(u) * -1
    if rim is not None:
        # a slim pad in a coloured frame, the screen inset with the leaf on it
        pcs = [(oriented(rounded_box((0, 0, 0), 0.046 * k, 0.008, 0.062 * k, 0.5), at, r, f, u), rim),
               (oriented(rounded_box((0, 0, 0), 0.038 * k, 0.003, 0.053 * k, 0.4), at + f * 0.008, r, f, u), screen),
               (oriented(rounded_box((0, 0, 0), 0.006 * k, 0.002, 0.018 * k, 0.9), at + f * 0.0115 + V((0, 0, 0.002)), r, f, u), leaf),
               (oriented(rounded_box((0, 0, 0), 0.010, 0.004, 0.030, 0.6), at - f * 0.004 + V((0, 0, 0.062 * k + 0.023)), r, f, u), 0x2a2c30)]
        if sprout:
            for sd in (1, -1):                                      # (two side leaves: the sprout)
                ax = (u * 0.64 + r * (sd * 0.77)).normalized()
                pcs.append((oriented(rounded_box((0, 0, 0), 0.005 * k, 0.002, 0.014 * k, 0.9), at + f * 0.0115 + r * (sd * 0.012 * k) + V((0, 0, -0.008 * k)),
                                     f.cross(ax) * -1, f, ax), leaf))
    else:
        pcs = [(oriented(rounded_box((0, 0, 0), 0.050, 0.012, 0.070, 0.4), at, r, f, u), 0x2a2c30),
               (oriented(rounded_box((0, 0, 0), 0.041, 0.004, 0.060, 0.4), at + V((0, -0.012, 0)), r, f, u), 0x2fd0c8),
               (oriented(rounded_box((0, 0, 0), 0.052, 0.013, 0.006, 0.6), at + V((0, 0, 0.068)), r, f, u), NARANJA),
               (oriented(rounded_box((0, 0, 0), 0.052, 0.013, 0.006, 0.6), at + V((0, 0, -0.068)), r, f, u), NARANJA)]
    o_ = piece_object("tableta", pcs, 0.4, 0.0)
    pr.rigid(o_, "Hips")
    return o_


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
    band = lambda p: arm(p) & (Z(p) > 1.262) & (Z(p) < 1.304)
    parts = chaqueta(c, dict(color=C, dark=P, trim=G, panels=("enrollado",), hemTrim=False, collar=P, collarH=0.020, collarZ=1.500, sleeve=1.10,
                             rules=[(P, lambda p, n: band(p)),
                                    (P, lambda p, n: (np.abs(X(p)) < 0.011) & (Y(p) < 0) & (Z(p) > 1.0) & ~arm(p)),
                                    (G, lambda p, n: band(p) & (np.abs(n[:, 0]) > 0.93) & (np.abs(Z(p) - 1.283) < 0.008))],
                             lines=[(G, lambda p, n: np.where(arm(p), np.minimum(np.abs(Z(p) - 1.262), np.abs(Z(p) - 1.304)), 1), 0.0016)]))
    shirt = parts[0]
    parts.append(picos_cuello(c, shirt, C, z0=1.494, z1=1.452))
    # the waistcoat: sleeveless, built with a little more cloth at the V and the hem, then cut clean along them
    vest = camisa(c, dict(color=P, hem=1.0, loose=True, ease=0.016, vneck=1.31, vslope=2.2, armhole=0.168, neckBack=1.488, name="chaleco"))
    # (the belt goes round the waistcoat before its hem is cut, so the waistcoat's point tucks under it)
    parts.append(cinturon(c, dict(z=1.035, h=0.040, color=D, buckle=G, glow=T, cross=True, buckleSize=(0.032, 0.022), maxX=0.17,
                                  pouches=[(40, 0.028, 0.040, 0.018, D), (-40, 0.028, 0.040, 0.018, D), (160, 0.040, 0.050, 0.020, D)], flap=G), vest))
    vtip, vs_, htip, hs_, hside, hback = 1.285, 2.2, 1.045, 0.6, 1.068, 1.050
    hem = lambda x, y: min(hside, htip + hs_ * abs(x)) if y < 0 else hback
    front = lambda q: q.y < 0
    planos = [((0, 0, 0), (1, 0, 0), lambda q: front(q) and (q.z > 1.2 or q.z < 1.10)),
              ((0, 0, hside), (0, 0, 1), lambda q: q.z < 1.10 and front(q)),
              ((0, 0, hback), (0, 0, 1), lambda q: q.z < 1.10 and not front(q))]
    for sx in (1, -1):
        planos.append(((0, 0, vtip), (-vs_ * sx, 0, 1), lambda q, sx=sx: front(q) and q.x * sx > -0.002 and q.z > 1.2))
        planos.append(((0, 0, htip), (-hs_ * sx, 0, 1), lambda q, sx=sx: front(q) and q.x * sx > -0.002 and q.z < 1.10 and abs(q.x) < 0.07))
    cortar(vest, planos, lambda q: (front(q) and q.z > vtip + vs_ * abs(q.x) and abs(q.x) < 0.11) or q.z < hem(q.x, q.y))
    vx = lambda p: np.abs(X(p))
    edge = dist_borde(vest)
    btn = lambda p: (Y(p) < 0) & (np.hypot(X(p), ((Z(p) - 1.106) % 0.052) - 0.026) < 0.0068) & (Z(p) < 1.275) & (Z(p) > 1.09)
    welt = lambda p: (Y(p) < 0) & (vx(p) > 0.058) & (vx(p) < 0.128) & (Z(p) > 1.090) & (Z(p) < 1.106)
    xb = lambda z: 0.066 + 0.058 * ss(1.25, 1.44, z) + 0.012 * ss(1.20, 1.07, z)
    qu = lambda p: np.minimum(np.abs(((X(p) + Z(p)) / 0.014) % 1 - 0.5), np.abs(((X(p) - Z(p)) / 0.014) % 1 - 0.5))
    paint(vest, [(0x33203f, lambda p, n: qu(p) > 0.44),
                 (0x2e1c3a, lambda p, n: welt(p)),
                 (G, lambda p, n: btn(p)),
                 (G, lambda p, n: brote(p, 0.076, 1.372, 0.068)),
                 (G, lambda p, n: brote(p, 0.0, 1.350, 0.105, front=False))],
          P, 0.6, size=2048, lines=[(G, lambda p, n: edge(p), 0.0030),
                                    (G, lambda p, n: np.where((Y(p) < 0) & (Z(p) < vtip), vx(p), 1), 0.0014),
                                    (G, lambda p, n: np.where(Y(p) < 0, np.abs(np.maximum(np.abs(vx(p) - 0.093) - 0.035, np.abs(Z(p) - 1.098) - 0.008)), 1), 0.0014),
                                    (G, lambda p, n: np.where((Y(p) < 0) & (Z(p) < 1.30) & (Z(p) > 1.12), np.abs(vx(p) - 0.126 + 0.010 * ss(1.30, 1.10, Z(p))), 1), 0.0016),
                                    (G, lambda p, n: np.where(Y(p) > 0, np.abs(vx(p) - xb(Z(p))), 1), 0.0022)])
    parts.append(vest)
    ocultar_bajo(shirt, vest)
    lp = cargo(c, dict(color=C, trim=G, cut=0.19, cuff=0.20,
                       rules=[(P, lambda p, n: (Z(p) > 0.42) & (Z(p) < 0.88) & (A(p) < 15 - 50 * ss(0.47, 0.70, Z(p)))),
                              (P, lambda p, n: (Z(p) > 0.44) & (Z(p) < 0.95) & ((A(p) < -80) | (A(p) > 140))),
                              (P, lambda p, n: Z(p) < 0.27)],
                       lines=[(G, lambda p, n: np.where((Z(p) > 0.42) & (Z(p) < 0.88), np.abs(A(p) - 15 + 50 * ss(0.47, 0.70, Z(p))) / 500, 1), 0.0022),
                              (G, lambda p, n: np.where((Z(p) > 0.44) & (Z(p) < 0.95), np.minimum(np.abs(A(p) + 80), np.abs(A(p) - 140)) / 500, 1), 0.0018),
                              (G, lambda p, n: np.abs(Z(p) - 0.27), 0.0022),
                              (G, lambda p, n: np.where((Z(p) > 0.27) & (Z(p) < 0.98), np.abs(A(p) - 95) / 500, 1), 0.0016)],
                       pockets=[], flap=C))
    parts += lp
    # the half apron: cream across the front, the sprout panel framed in violet to 0.70, violet pockets at the sides
    ang = lambda p: np.degrees(np.arctan2(X(p), -Y(p)))
    aa = lambda p: np.abs(ang(p))
    side = lambda p: (aa(p) > 36) & (aa(p) < 56) & (Z(p) > 0.86) & (Z(p) < 0.975)
    front_ = faldon(c, dict(name="delantal", **{"from": -60, "to": 60}, top=1.00, bottom=0.625, color=C, off=0.030, size=1024,
                            rules=[(P, lambda p, n: side(p)),
                                   (T, lambda p, n: (aa(p) > 42) & (aa(p) < 50) & (np.abs(Z(p) - 0.918) < 0.012)),
                                   (0x9aa83a, lambda p, n: brote(p, 0.0, 0.80, 0.060))],
                            lines=[(P, lambda p, n: np.where(Z(p) > 0.70, np.abs(aa(p) - 27) / 600, np.where(aa(p) < 27, np.abs(Z(p) - 0.70), 1)), 0.005),
                                   (G, lambda p, n: np.where(Z(p) > 0.695, np.abs(aa(p) - 30.5) / 600, np.where(aa(p) < 30.5, np.abs(Z(p) - 0.695), 1)), 0.0015),
                                   (G, lambda p, n: np.where((aa(p) > 33) & (aa(p) < 59) & (Z(p) > 0.85) & (Z(p) < 0.985),
                                                             np.minimum(np.minimum(np.abs(aa(p) - 36), np.abs(aa(p) - 56)) / 600, np.minimum(np.abs(Z(p) - 0.86), np.abs(Z(p) - 0.975))), 1), 0.0016),
                                   (G, lambda p, n: np.minimum(np.abs(Z(p) - 0.632), np.abs(aa(p) - 59) / 600), 0.0025)]))
    # the short back panel: cream piped in gold with violet strips at its sides
    bk = lambda p: np.abs(ang(p) % 360 - 180)
    back = faldon(c, dict(name="delantal-tras", **{"from": 140, "to": 220}, top=1.00, bottom=0.72, color=C, off=0.030, size=512,
                          rules=[(P, lambda p, n: bk(p) > 31)],
                          lines=[(G, lambda p, n: np.minimum(np.abs(Z(p) - 0.727), np.abs(bk(p) - 31) / 600), 0.0022)]))
    parts += [front_, back]
    # the hip pouches: cream framed in violet, a violet flap with a gold edge and teal studs
    for a0, a1 in ((62, 118), (242, 298)):
        am = lambda p, a0=a0, a1=a1: np.minimum(np.abs(ang(p) % 360 - a0), np.abs(ang(p) % 360 - a1))
        parts.append(faldon(c, dict(name="bolsa-cadera", **{"from": a0, "to": a1}, top=0.99, bottom=0.64, color=C, off=0.044, size=512,
                                    rules=[(P, lambda p, n: (am(p) < 6) | (Z(p) > 0.905) | (Z(p) < 0.660)),
                                           (T, lambda p, n: (am(p) > 9) & (am(p) < 14) & (np.abs(Z(p) - 0.685) < 0.007))],
                                    lines=[(G, lambda p, n: np.minimum(np.abs(Z(p) - 0.905), np.abs(Z(p) - 0.645)), 0.0022),
                                           (G, lambda p, n: np.where(Z(p) < 0.905, np.abs(am(p) - 6) / 600, 1), 0.0016)])))
    g = guantes(c, dict(color=0xeeeae2, back=0xeeeae2, cuffColor=D, cuff=0.045, glow=T, rules=[(D, lambda p, n: Z(p) < c.wrist_z - 0.050)]))
    parts += g if isinstance(g, list) else [g]
    parts += botas_kit(c, dict(color=0xf0e6d6, dark=P, trim=G, glow=T, collar=0xf0e6d6, outsole=P, bulk=0.014, soleH=0.048, top=0.20, heel=P, tongue=40, shaftOff=0.020, collarR=0.010, collarPush=0.3))
    parts += visera(c, dict())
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
    parts = chaqueta(c, dict(color=B, dark=K, trim=Y_, shoulder=Y_, panels=("hombros", "puños", "tapeta", "espalda", "princesa"), placket=B, zip=Y_, zipW=0.0025,
                             bandW=0.006, bandWb=0.017, xp=lambda z: 0.088 + 0.012 * ss(1.30, 1.05, z),
                             xb=lambda z: 0.100 - 0.025 * ss(1.42, 1.25, z) + 0.055 * ss(1.25, 1.02, z),
                             leaf=0x8fa83a, leafX=0.058, leafSize=0.054, backLeaf=0x8fa83a, backLeafZ=1.285, backLeafSize=0.115))
    top = parts[0]
    lp = cargo(c, dict(color=B, trim=Y_, knee=K, kneeTrim=Y_, kneeBand=K, kneeZ=(0.445, 0.615),
                       rules=[(Y_, lambda p, n: (A(p) > 40) & (A(p) < 112) & (Z(p) > 0.42) & (Z(p) < 0.57))],
                       lines=[(K, lambda p, n: np.where((Z(p) > 0.42) & (Z(p) < 0.57), np.minimum(np.abs(A(p) - 40), np.abs(A(p) - 112)) / 500, 1), 0.002),
                              (Y_, lambda p, n: np.where((Z(p) > 0.64) & (Z(p) < 0.98), np.abs(A(p) - 95) / 500, 1), 0.0016)],
                       pockets=[(sx, 78, 0.715, 0.048, 0.076, B) for sx in (1, -1)], flap=B))
    legs = lp[0]
    parts += lp
    parts += arnes_kit(c, top, legs, dict(color=K, trim=None, w=0.030, x=0.098, chest=False, backStrap=False, plate=None, legZ=0.80,
                                          back=lambda sx: [(sx * 0.095, 0.10, 1.40), (sx * 0.085, 0.11, 1.33)],
                                          legStraps=lambda sx: [(sx * 0.110, -0.14, 1.00), (sx * 0.060, -0.14, 0.90), (sx * 0.025, -0.10, 0.82)]))
    # the yellow pads on the chest over the braces, a teal meter on the right one
    bt = surface(top)
    pd, lit = [], []
    for sx in (1, -1):
        hit, nr = sobre(bt, (sx * 0.098, -0.6, 1.36), (0, 1, 0))
        if hit is None:
            continue
        fw = V(nr).normalized()
        up = V((0, 0, 1))
        rt = up.cross(fw).normalized()
        pd.append((caja(hit + fw * 0.012 - up * 0.020, rt, fw, up, 0.026, 0.008, 0.075, 0.5), Y_))
        if sx < 0:
            pd.append((caja(hit + fw * 0.022 - up * 0.008, rt, fw, up, 0.020, 0.006, 0.030, 0.5), K))
            lit.append((caja(hit + fw * 0.028, rt, fw, up, 0.014, 0.002, 0.018, 0.6), T))
    parts.append(piece_object("almohadillas", pd, 0.5, 0.0, weights_from=c.body))
    parts.append(glow_object("medidor", lit, 1.6, weights_from=c.body))
    parts.append(cinturon(c, dict(z=1.04, h=0.044, color=0x26282c, buckle=G, glow=T, cross=True, buckleSize=(0.034, 0.024), maxX=0.17,
                                  pouches=[(40, 0.038, 0.066, 0.020, Y_), (-40, 0.038, 0.066, 0.020, Y_), (75, 0.034, 0.072, 0.020, K), (-75, 0.034, 0.072, 0.020, K),
                                           (130, 0.040, 0.064, 0.020, Y_), (-130, 0.040, 0.064, 0.020, Y_)], flap=K), top))
    g = guantes(c, dict(color=K, back=Y_, backTo=0.080, backN=0.05, cuffColor=K, cuff=0.065, glow=T, off=0.0035))
    parts += g if isinstance(g, list) else [g]
    parts += botas_kit(c, dict(color=B, dark=K, trim=Y_, glow=T, collar=Y_, panel=Y_, heel=Y_))
    parts += visera(c, dict())
    hat = casco(c, dict(color=B, color2=Y_, rimFront=1.712, rimBack=1.665, brim=0.040, off=0.024, cups=None, glow=None, visor=None,
                        rules=[(Y_, lambda p, n: Z(p) < 1.722 + 0.0 * X(p)),
                               (Y_, lambda p, n: (np.abs(X(p)) < 0.022) & (Z(p) > 1.79)),
                               (Y_, lambda p, n: (Y(p) < -0.06) & (np.abs(X(p)) < 0.026) & (Z(p) > 1.73) & (Z(p) < 1.78)),
                               (0x7f9a30, lambda p, n: (Y(p) < -0.06) & brote(p, 0.0, 1.745, 0.022))],
                        lines=[(K, lambda p, n: np.abs(Z(p) - 1.722), 0.0018)]))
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
    parts.append(piece_object("casco-lamparas", lp_, 0.4, 0.2, joint="Head"))
    parts.append(glow_object("casco-luces", ll_, 2.0, joint="Head"))
    return parts


def buceo(c):
    """PER-001.11 Buceo (v2): a charcoal wetsuit to the wrists and ankles with petrol-teal panels (the outer arms, the
    torso's sides, curved panels from the hips round to the front of the knees, the outer calves) piped in gold, a
    gold zip from the collar down, the gold sprout on the chest, teal knee pads with gold rims; a rebreather on the
    back (a dark shell, two gold canisters, teal light strips and the sprout) on dark shoulder straps; a belt with
    gold pouches, a knife strapped to the right thigh, black gloves with gold cuffs, dive boots with gold straps."""
    K, T, G = 0x1d2023, 0x1f7682, ORO_K
    A = leg_angle
    suit = ajustado(c, dict(color=K, neck=1.495, sleeves=True, legHem=0.215, off=0.003, name="traje", rough=0.55))
    arm = lambda p: np.abs(X(p)) > 0.19
    out = lambda p, n: n[:, 0] * np.sign(X(p)) > 0.35
    leg = lambda p: (Z(p) < 0.98) & ~arm(p)
    sx_ = lambda z: 0.095 + 0.030 * ss(1.28, 1.06, z)                     # the torso panel's inner edge
    a0 = lambda z: -12 + 72 * ss(0.58, 0.96, z)                          # the thigh panel's inner edge, round from the hip
    R = [(T, lambda p, n: arm(p) & out(p, n) & (Z(p) > c.wrist_z + 0.02)),
         (T, lambda p, n: ~arm(p) & (Z(p) > 1.04) & (Z(p) < 1.44) & (np.abs(X(p)) > sx_(Z(p)))),
         (T, lambda p, n: leg(p) & (Z(p) > 0.56) & (A(p) > a0(Z(p))) & (A(p) < 150)),
         (T, lambda p, n: leg(p) & (Z(p) > 0.25) & (Z(p) < 0.47) & (A(p) > 25) & (A(p) < 165)),
         (G, lambda p, n: ~arm(p) & brote(p, 0.065, 1.335, 0.050))]
    L = [(G, lambda p, n: np.where(~arm(p) & (Y(p) < 0) & (Z(p) > 0.86), np.abs(X(p)), 1), 0.0028),
         (G, lambda p, n: np.where(~arm(p) & (Z(p) > 1.04) & (Z(p) < 1.44), np.abs(np.abs(X(p)) - sx_(Z(p))), 1), 0.0025),
         (G, lambda p, n: np.where(leg(p) & (Z(p) > 0.56), np.abs(A(p) - a0(Z(p))) / 500, 1), 0.0028),
         (G, lambda p, n: np.where(leg(p) & (Z(p) > 0.25) & (Z(p) < 0.47), np.abs(A(p) - 25) / 500, 1), 0.0025),
         (G, lambda p, n: np.where(arm(p) & (Z(p) > c.wrist_z + 0.02), np.abs(n[:, 0] * np.sign(X(p)) - 0.35) / 30, 1), 0.0022)]
    paint(suit, R, K, 0.55, size=1024, lines=L)
    parts = [suit, cuello(c, K, h=0.042, z=1.505, trim=G)]
    parts.append(placa_np(c, suit, lambda q: (A(q) / 52) ** 2 + ((Z(q) - 0.535) / 0.075) ** 2 < 1, 0.008, T, "rodilleras", trim=G, rough=0.4, dome=0.010, ring=0.70))
    bt = surface(suit)
    # the shoulder straps down the chest and over to the rebreather
    pcs = []
    for sx in (1, -1):
        pcs += correa(bt, [(sx * 0.090, -0.15, 1.25), (sx * 0.098, -0.13, 1.38), (sx * 0.105, -0.06, 1.47), (sx * 0.105, 0.04, 1.47), (sx * 0.09, 0.10, 1.40)], 0.032, 0x15171a, G)
        hit = sobre(bt, (sx * 0.090, -0.6, 1.27), (0, 1, 0))[0]
        if hit is not None:
            pcs += hebilla(hit + V((0, -0.010, 0)), (0, -1, 0), G, 0.017, 0.012, frame=0x15171a)
    # the rebreather: a dark shell high on the back, two gold canisters at its shoulders and two at its foot, teal
    # light strips down its middle and the gold sprout between them
    hit = bt.ray_cast(V((0, 0.6, 1.28)), V((0, -1, 0)))[0]
    py = (hit.y if hit is not None else 0.11) + 0.044
    pcs.append((caja(V((0, py, 1.27)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.058, 0.040, 0.130, 0.35), 0x16181b))
    for sx in (1, -1):
        pcs.append((caja(V((sx * 0.034, py + 0.028, 1.355)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.030, 0.026, 0.056, 0.95), G))       # the gas canisters
        pcs.append((caja(V((sx * 0.034, py + 0.050, 1.37)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.012, 0.006, 0.024, 0.9), 0xf2d77a))   # (their shine)
        pcs.append((caja(V((sx * 0.036, py + 0.022, 1.165)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.024, 0.022, 0.030, 0.95), G))
    v_, f_ = pr.tube([V((0.035, py, 1.40)), V((0.030, py, 1.43)), V((0, py, 1.445)), V((-0.030, py, 1.43)), V((-0.035, py, 1.40))], 0.006, 8)
    pcs.append(((v_, f_), 0x16181b))                                                                                                  # (the handle)
    pcs += brote_mesh(V((0, py + 0.041, 1.245)), (1, 0, 0), (0, 1, 0), 0.034, G)
    parts.append(piece_object("recirculador", pcs, 0.4, 0.3, weights_from=c.body))
    lit = [(caja(V((sx * 0.061, py + 0.012, 1.265)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.006, 0.010, 0.072, 0.9), TEAL_K) for sx in (1, -1)]
    parts.append(glow_object("recirculador-luces", lit, 2.0, weights_from=c.body))
    parts.append(cinturon(c, dict(z=1.035, h=0.044, color=0x15171a, buckle=G, glow=TEAL_K, cross=True, buckleSize=(0.034, 0.024), maxX=0.17,
                                  pouches=[(52, 0.038, 0.060, 0.020, G), (-52, 0.038, 0.060, 0.020, G), (95, 0.034, 0.060, 0.018, 0x15171a), (-95, 0.034, 0.060, 0.018, 0x15171a)],
                                  flap=0x15171a), suit))
    # the knife on the right thigh: a dark sheath on two gold straps
    sel = (np.abs(c.co[:, 2] - 0.74) < 0.01) & (c.co[:, 0] < -0.02) & (pr.arm_weight(c.W) < 0.2)
    cx, cy = float(c.co[sel][:, 0].mean()), float(c.co[sel][:, 1].mean())
    kn = []
    for zz in (0.79, 0.69):
        ring = [V((cx + 0.105 * math.sin(a), cy - 0.105 * math.cos(a), zz)) for a in np.linspace(0, 2 * math.pi, 33)]
        kn += correa(bt, ring, 0.014, G, None, off=0.003, thick=0.003)
    hit, nr = sobre(bt, (cx - 0.35, cy - 0.35, 0.74), (1, 1, 0))
    if hit is not None:
        fw = V(nr).normalized()
        up = V((0, 0, 1))
        rt = up.cross(fw).normalized()
        kn.append((caja(hit + fw * 0.016, rt, fw, up, 0.020, 0.012, 0.075, 0.5), 0x15171a))
        kn.append((caja(hit + fw * 0.020 + up * 0.095, rt, fw, up, 0.010, 0.010, 0.028, 0.6), G))
    parts.append(piece_object("cuchillo", kn, 0.4, 0.3, weights_from=c.body))
    g = guantes(c, dict(color=0x15171a, cuffColor=G, cuff=0.055, glow=TEAL_K, off=0.0055, lines=[(TEAL_K, lambda p, n: np.abs(Z(p) - c.wrist_z - 0.030), 0.0018)]))
    parts += g if isinstance(g, list) else [g]
    parts += botas_kit(c, dict(color=0xdfe6e4, dark=0x15171a, trim=G, glow=TEAL_K, tongue=0, top=0.235, straps=(0.165, 0.205), strapColor=G, panel=T,
                               outsole=0x15171a, footSide=0.010))
    parts += visera(c, dict())
    return parts


def hoja_a(p, a0, z0, size, deg, r=0.17, width=0.40):
    """A slender leaf on a skirt drawn round the body: like hoja_t but across the angle a0 (0° front, 90° left; arc
    length at radius r) instead of x, so it keeps its shape on the sides and the back."""
    s_ = np.radians((np.degrees(np.arctan2(X(p), -Y(p))) - a0 + 180) % 360 - 180) * r
    c_, n_ = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    dz = Z(p) - z0
    v = (s_ * n_ + dz * c_) / size
    u = (s_ * c_ - dz * n_) / (size * width)
    return (np.abs(u) < (1 - v ** 2).clip(0) ** 0.9) & (np.abs(v) < 1) & ~(np.abs(u) < 0.08)


# ── The kit (PER-001 v2 sheets, Berón 2026-12-21 19:02) ───────────────────────────────────────────────────────────
# Every v2 uniform is the same kit in its own colours: a fitted stand-collar jacket with the sleeves rolled above the
# elbow, cargo joggers with thigh pockets and knee pads gathered over high lace-up boots with a glowing sole, gloves
# with the leaf, a belt with the crossed buckle and a visor on a headband; each uniform adds its own pieces.
BEIGE_K, VERDE_K, ORO_K, TEAL_K = 0xdccfae, 0x2b3826, 0xe2b62a, 0x3fd8d0


def glow_object(name, pieces, strength=2.0, weights_from=None, joint=None):
    """Pieces that light up (the kit's teal lights): one palette mesh whose colour is also its emission."""
    o = piece_object(name, pieces, 0.3, 0.0, weights_from=weights_from, joint=joint)
    nt = o.data.materials[0].node_tree
    b = nt.nodes["Principled BSDF"]
    tex = [n for n in nt.nodes if n.type == "TEX_IMAGE"][0]
    nt.links.new(tex.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = strength
    return o


def brote(p, x0, z0, s, front=True):
    """The sanctuary's sprout: an upright leaf between two leaning ones, on the front or back of a garment."""
    return (hoja_t(p, x0, z0 + 0.30 * s, 0.62 * s, 0, front, width=0.42) | hoja_t(p, x0 + 0.36 * s, z0, 0.50 * s, 52, front, width=0.42)
            | hoja_t(p, x0 - 0.36 * s, z0, 0.50 * s, -52, front, width=0.42))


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
                         name="chaqueta"))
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
        R.append((dark, lambda p, n: tor(p) & (np.abs(X(p)) > lx(p)) & (Z(p) < lz)))
        L.append((trim, lambda p, n: np.where(tor(p) & (Z(p) < lz), np.abs(np.abs(X(p)) - lx(p)), 1), 0.0025))
    if "princesa" in pan:
        R.append((dark, lambda p, n: tor(p) & (Y(p) < 0) & (np.abs(np.abs(X(p)) - xp(Z(p))) < bw)))
        L.append((trim, lambda p, n: np.where(tor(p) & (Y(p) < 0), np.abs(np.abs(np.abs(X(p)) - xp(Z(p))) - bw), 1), 0.0025))
    if "espalda" in pan:
        bwb = o.get("bandWb", bw)
        R.append((dark, lambda p, n: tor(p) & (Y(p) > 0) & (np.abs(np.abs(X(p)) - xb(Z(p))) < bwb)))
        L.append((trim, lambda p, n: np.where(tor(p) & (Y(p) > 0), np.abs(np.abs(np.abs(X(p)) - xb(Z(p))) - bwb), 1), 0.0025))
    if "canesu" in pan:
        R.append((dark, lambda p, n: tor(p) & (Y(p) > 0.02) & (Z(p) > 1.45)))
        L.append((trim, lambda p, n: np.where(tor(p) & (Y(p) > 0.02), np.abs(Z(p) - 1.45), 1), 0.0025))
    if "hombros" in pan:
        R.append((o.get("shoulder", dark), lambda p, n: (np.abs(X(p)) > 0.165) & (Z(p) > 1.315 + 0.05 * ss(0.19, 0.16, np.abs(X(p))))))
        L.append((trim, lambda p, n: np.where(np.abs(X(p)) > 0.165, np.abs(Z(p) - 1.315 - 0.05 * ss(0.19, 0.16, np.abs(X(p)))), 1), 0.0025))
    if "tapeta" in pan:
        R.append((o.get("placket", dark), lambda p, n: tor(p) & (Y(p) < 0) & (np.abs(X(p)) < 0.014)))
        L.append((trim, lambda p, n: np.where(tor(p) & (Y(p) < 0), np.abs(np.abs(X(p)) - 0.014), 1), 0.0022))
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
        R.append((o["leaf"], lambda p, n: tor(p) & brote(p, o.get("leafX", 0.052), o.get("leafZ", 1.335), o.get("leafSize", 0.062))))
    if o.get("backLeaf"):
        R.append((o["backLeaf"], lambda p, n: tor(p) & brote(p, 0.0, o.get("backLeafZ", 1.27), o.get("backLeafSize", 0.085), front=False)))
    R += o.get("rules", [])
    L += o.get("lines", [])
    paint(top, R, base, 0.8, size=1024, lines=L)
    parts = [top, cuello(c, o.get("collar", dark), h=o.get("collarH", 0.050), z=o.get("collarZ", 1.503), trim=trim)]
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
        parts.append(piece_object("bolsillos-brazo", pcs, 0.6, 0.0, weights_from=c.body))
        if lit:
            parts.append(glow_object("luces-brazo", lit, weights_from=c.body))
    return parts


def placa_np(c, garment, inc, off, color, name, trim=None, rough=0.5, dome=0.0, ring=None):
    """A pad over part of a garment where the (vectorised) mask holds: lifted `off`, domed in the middle, with a rim
    in the trim colour (ring: painted as an oval ring past that share of each pad's own extent)."""
    co = np.array([tuple(v.co) for v in garment.data.vertices])
    obj, used = pr.shell(garment, inc(co), off, name, smooth=6, bvh=None, edge_smooth=16)
    import bmesh
    if dome:
        # (a padded dome: the middle stands further off than the rim)
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        edge = [v.co.copy() for v in bm.verts if v.is_boundary]
        bm.free()
        if edge:
            from mathutils.kdtree import KDTree
            kd = KDTree(len(edge))
            for i, q in enumerate(edge):
                kd.insert(q, i)
            kd.balance()
            for v in obj.data.vertices:
                d = kd.find(v.co)[2]
                v.co += v.normal * (dome * min(1.0, d / 0.03))
            obj.data.update()
    if ring is not None:
        co_ = np.array([tuple(v.co) for v in obj.data.vertices])
        ext = {}
        for sx in (1, -1):
            q = co_[co_[:, 0] * sx > 0]
            if len(q):
                ext[sx] = ((q[:, 0].min() + q[:, 0].max()) / 2, (q[:, 0].max() - q[:, 0].min()) / 2, (q[:, 2].min() + q[:, 2].max()) / 2, (q[:, 2].max() - q[:, 2].min()) / 2)

        def ov(p):
            out = np.zeros(len(p))
            for sx, (cx, wx, cz, hz) in ext.items():
                k = X(p) * sx > 0
                out[k] = ((X(p)[k] - cx) / wx) ** 2 + ((Z(p)[k] - cz) / hz) ** 2
            return out
        paint(obj, [(trim, lambda p, n: ov(p) > ring)], color, rough, size=512)
        trim = None
    else:
        obj.data.materials.append(material(name, color, rough))
    if trim is not None:
        obj.data.materials.append(material(name + "-borde", trim, rough))
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        rim = set()
        for e in bm.edges:
            if len(e.link_faces) == 1:
                rim |= {f.index for v in e.verts for f in v.link_faces}
        bm.free()
        for f in obj.data.polygons:
            if f.index in rim:
                f.material_index = 1
    m = obj.modifiers.new("grosor", "SOLIDIFY")
    m.thickness = off * 0.8
    m.offset = -1
    m.material_offset_rim = 1 if trim is not None else 0
    pr.select_only([obj], obj)
    bpy.ops.object.modifier_apply(modifier=m.name)
    pr.with_skin(obj, c.body, 8)
    return obj


def cargo(c, o):
    """The kit's cargo joggers: loose to the knee, gathered into a cuff over the boot; panels (o['panel']: the colour
    above `zlo` outside the side band a0..a1), knee pads with a rim, flap pockets on the thighs with snaps."""
    A = leg_angle
    legs = pantalon(c, dict(color=o["color"], hem=0.07, cut=o.get("cut", 0.268), flare=o.get("flare", 0.022), waist=1.03,
                            jogger={"from": o.get("gather", 0.46), "ease": 0.008, "cuff": o.get("cuff", 0.22)}, name="pantalon"))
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
        ov = lambda q: (A(q) / 52) ** 2 + ((Z(q) - zc) / hz) ** 2
        parts.append(placa_np(c, legs, lambda q: ov(q) < 1, 0.008, kc, "rodilleras", trim=o.get("kneeTrim", trim), rough=0.45, dome=0.010, ring=0.70))
    if o.get("pockets"):
        bl = surface(legs)
        pcs, lit = [], []
        for sx, ang, z0, w, h, col in o["pockets"]:
            a = math.radians(ang)
            sel = (np.abs(c.co[:, 2] - z0) < 0.01) & (c.co[:, 0] * sx > 0.02) & (pr.arm_weight(c.W) < 0.2)
            cx, cy = float(c.co[sel][:, 0].mean()), float(c.co[sel][:, 1].mean())
            fw = V((sx * math.sin(a), -math.cos(a), 0))
            hit, nr = sobre(bl, V((cx, cy, z0)) + fw * 0.5, -fw)
            if hit is None:
                continue
            up = V((0, 0, 1))
            rt = up.cross(fw).normalized()
            d = o.get("pocketD", 0.030)
            q = hit + fw * (d - 0.004)
            pcs.append((caja(q, rt, fw, up, w, d, h, 0.35), col))
            pcs.append((caja(q + fw * (d * 0.35) + up * (h * 0.62), rt, fw, up, w + 0.003, d * 0.7, h * 0.40, 0.4), o.get("flap", col)))
            pcs += marco(q + fw * (d - 0.0015), rt, fw, up, w * 0.90, h * 0.90, 0.0026, 0.003, trim)
            pcs += marco(q + fw * (d * 0.35 + d * 0.7 - 0.001) + up * (h * 0.62), rt, fw, up, (w + 0.003) * 0.90, h * 0.36, 0.0022, 0.0025, trim)
            for sg in (1, -1):
                lit.append((caja(q + fw * (d + 0.0015) + rt * (sg * w * 0.7) + up * (h * 0.30), rt, fw, up, 0.0035, 0.0015, 0.0035, 0.9), o.get("glow", TEAL_K)))
        parts.append(piece_object("bolsillos-muslo", pcs, 0.7, 0.0, weights_from=c.body))
        parts.append(glow_object("broches-muslo", lit, 1.2, weights_from=c.body))
    return parts


def contorno(obj, z, r, color, name, strength=2.0, weights=None, zmax=0.045, zmin=-1.0, glow=True, push=1.0):
    """A tube round each foot (or leg) at height z, round the outermost points of the object between zmin and zmax
    seen from above: the glowing line round a sole, or a padded collar round a boot's top (push: how far out of the
    rim the tube's centre sits, in radii; under 1 it rolls over the rim)."""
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
    pr.with_skin(obj, c.body, 8)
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
                          soleH=o.get("soleH", 0.040), laces=lace, seam=trim, bulk=o.get("bulk", 0.007), extraRules=fr, extraLines=fl))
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
            parts.append(piece_object("hebillas-bota", bk, 0.35, 0.6, weights_from=c.body))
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
            parts.append(piece_object("ojales", ey, 0.35, 0.6, weights_from=c.body))
    # the padded collar round the top
    parts.append(contorno(shaft, top - 0.009, o.get("collarR", 0.0085), o.get("collar", dark), "cuello-bota", weights=c.body, zmin=top - 0.002, zmax=9, glow=False, push=o.get("collarPush", 1.0)))
    if o.get("glow"):
        parts.append(contorno(parts[1], o.get("soleH", 0.040) * 0.42, 0.0035, o["glow"], "luz-suela", 2.5, weights=c.body, zmax=o.get("soleH", 0.040) + 0.002))
    return parts


def visera(c, o):
    """The kit's visor: a teal lens wrapped in front of the eyes on a thin dark frame with a piped top, a band round
    the head over the hair and light modules at the temples."""
    eye = pr.FACE[c.P["base"]]["eye"]
    ez = eye[2]
    fr = o.get("frame", 0x1d2220)
    frame = visor(c, dict(color=fr, alpha=1.0, cen=V((0, -0.010, ez)), radius=0.116, wide=64, low=ez - 0.016, high=ez + 0.018))
    frame.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.4
    lens = visor(c, dict(color=o.get("lens", TEAL_K), alpha=0.55, glow=o.get("lens", TEAL_K), cen=V((0, -0.013, ez)), radius=0.118, wide=58,
                         low=ez - 0.013, high=ez + 0.015))
    head = c.co[(c.W["Head"] > 0.9) & (np.abs(c.co[:, 2] - (ez + 0.010)) < 0.006)]
    band = pr.hug_ring("cinta-visera", head, (0, 0, 1), o.get("bandOff", 0.011), [(0, -0.008), (0.003, -0.007), (0.003, 0.007), (0, 0.008)], fr, 0.5)
    pr.rigid(band, "Head")
    pcs, lit = [], []
    for sx in (1, -1):
        th = sx * math.radians(66)
        r = 0.118
        at = V((math.sin(th) * r, -0.010 - math.cos(th) * r, ez + 0.004))
        fw = V((math.sin(th), -math.cos(th), 0))
        up = V((0, 0, 1))
        rt = up.cross(fw)
        pcs.append((caja(at, rt, fw, up, 0.011, 0.007, 0.012, 0.7), fr))
        pcs += marco(at + fw * 0.004, rt, fw, up, 0.009, 0.010, 0.0016, 0.004, o.get("trim", ORO_K))
        lit.append((caja(at + fw * 0.008, rt, fw, up, 0.006, 0.002, 0.003, 0.8), o.get("lens", TEAL_K)))
    # the frame's piped top edge
    pts = [V((math.sin(t) * 0.1185, -0.010 - math.cos(t) * 0.1185, ez + 0.018)) for t in np.linspace(-math.radians(64), math.radians(64), 30)]
    v_, f_ = pr.tube(pts, 0.0016, 6)
    pcs.append(((v_, f_), o.get("trim", ORO_K)))
    mods = piece_object("visera-piezas", pcs, 0.45, 0.2, joint="Head")
    luz = glow_object("visera-luces", lit, 2.0, joint="Head")
    return [frame, lens, band, mods, luz]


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


def correa(bvh, path, w, col, trim=None, off=0.006, thick=0.005):
    """A webbing strap along a path on a surface, with piping edges (a slightly wider strap in the trim under it)."""
    out = []
    if trim is not None:
        out.append((ribbon(bvh, [V(p) for p in path], w + 0.007, thick * 0.8, off - 0.0015), trim))
    out.append((ribbon(bvh, [V(p) for p in path], w, thick, off), col))
    return out


def hebilla(at, fw, col, w=0.016, h=0.012, frame=None):
    """A buckle facing `fw` (a frame round it in another colour, if given)."""
    fw = V(fw).normalized()
    up = V((0, 0, 1))
    rt = up.cross(fw).normalized()
    up = fw.cross(rt).normalized()
    out = [(caja(V(at), rt, fw, up, w, 0.005, h, 0.5), col)]
    if frame is not None:
        out += marco(V(at) + fw * 0.002, rt, fw, up, w * 0.75, h * 0.7, 0.002, 0.004, frame)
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
        pcs += correa(bt, front, w, col, trim)
        back = o.get("back", lambda sx: [(sx * 0.095, 0.10, 1.40), (sx * 0.075, 0.12, pz + ph), (sx * 0.070, 0.12, pz - ph), (sx * 0.085, 0.10, 1.04)])(sx)
        pcs += correa(bt, back, w, col, trim)
        if not o.get("legLoops", True):
            continue
        if o.get("legStraps"):
            lpath = o["legStraps"](sx) if callable(o["legStraps"]) else [(sx * 0.085, -0.16, 1.00), (sx * 0.090, -0.15, 0.88), (sx * 0.095, -0.13, 0.78)]
            pcs += correa(bl, lpath, 0.030, col, trim, off=0.005)
        # the thigh loop and its buckle in front
        zl = o.get("legZ", 0.765)
        sel = (np.abs(c.co[:, 2] - zl) < 0.01) & (c.co[:, 0] * sx > 0.02) & (pr.arm_weight(c.W) < 0.2)
        cx, cy = float(c.co[sel][:, 0].mean()), float(c.co[sel][:, 1].mean())
        ring = [V((cx + 0.11 * math.sin(a), cy - 0.11 * math.cos(a), zl - 0.012 * math.cos(a))) for a in np.linspace(0, 2 * math.pi, 33)]
        pcs += correa(bl, ring, 0.030, col, trim, off=0.005)
        hit = sobre(bl, (cx + sx * 0.02, cy - 0.5, zl - 0.012), (0, 1, 0))[0]
        if hit is not None:
            pcs += hebilla(hit + V((0, -0.010, 0)), (0, -1, 0), bk, 0.017, 0.013, frame=col)
    for sx in (1, -1):
        # buckles where the shoulder straps meet the chest strap
        for z_ in ((o.get("chestZ", 1.20),) if o.get("chest", True) else ()):
            hit = sobre(bt, (sx * xs, -0.6, z_), (0, 1, 0))[0]
            if hit is not None:
                pcs += hebilla(hit + V((0, -0.011, 0)), (0, -1, 0), bk, 0.020, 0.014, frame=col)
    if o.get("backStrap", True):
        bz = o.get("chestZ", 1.20)
        pcs += correa(bt, [(0.085, 0.10, bz), (0, 0.11, bz), (-0.085, 0.10, bz)], 0.022, col, trim, off=0.010)
        for sx in (1, -1):
            hit = sobre(bt, (sx * 0.075, 0.6, bz), (0, -1, 0))[0]
            if hit is not None:
                pcs += hebilla(hit + V((0, 0.012, 0)), (0, 1, 0), bk, 0.016, 0.012, frame=col)
    if o.get("chest", True):
        cz = o.get("chestZ", 1.20)
        pcs += correa(bt, [(xs, -0.16, cz), (0, -0.17, cz), (-xs, -0.16, cz)], 0.022, col, trim, off=0.010)
        pcs += hebilla(V((0, -0.192, cz)), (0, -1, 0), bk, 0.018, 0.013)
    if "plate" in o and o["plate"] is None:
        parts = [piece_object("arnes", pcs, 0.55, 0.0, weights_from=c.body)]
        if o.get("badge"):
            # a small badge where the straps cross on the back: a disc in the trim with the sprout
            bz = o.get("badgeZ", 1.34)
            hit = bt.ray_cast(V((0, 0.6, bz)), V((0, -1, 0)))[0]
            by = (hit.y if hit is not None else 0.12) + 0.016
            bd = [(caja(V((0, by, bz)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.024, 0.006, 0.024, 0.9), o["badge"])]
            bd += brote_mesh(V((0, by + 0.007, bz - 0.010)), (1, 0, 0), (0, 1, 0), 0.026, o.get("leaf", 0x6fa83a))
            parts.append(piece_object("arnes-insignia", bd, 0.5, 0.2, weights_from=c.body))
        return parts
    # the back plate: a light panel in a piped frame with the leaf, between the shoulder blades
    hit = bt.ray_cast(V((0, 0.6, pz)), V((0, -1, 0)))[0]
    py = (hit.y if hit is not None else 0.12) + 0.020
    pw = o.get("plateW", 0.070)
    pcs.append((caja(V((0, py, pz)), (1, 0, 0), (0, 1, 0), (0, 0, 1), pw, 0.012, ph, 0.25), o.get("plateEdge", trim or col)))
    pcs.append((caja(V((0, py + 0.004, pz)), (1, 0, 0), (0, 1, 0), (0, 0, 1), pw - 0.006, 0.012, ph - 0.006, 0.25), o.get("plate", BEIGE_K)))
    parts = [piece_object("arnes", pcs, 0.55, 0.0, weights_from=c.body)]
    if o.get("leaf"):
        s = o.get("leafSize", 0.060)
        lv = brote_mesh(V((0, py + 0.017, pz - 0.45 * s)), (1, 0, 0), (0, 1, 0), s, o["leaf"])
        parts.append(piece_object("arnes-hoja", lv, 0.6, 0.0, weights_from=c.body))
    return parts


def huerto(c):
    """PER-001.12 Huerto (v2): the kit's beige jacket with green sides and a green collar, sleeves rolled above the elbow,
    green patches on the arms; dark green braces down the front that cross on the back under a gold badge with the
    sprout; a tool skirt from the belt to above the knee (green, a beige border band, gold piping, a big beige pocket
    with the gold sprout in front; a green flap behind) with beige gold-framed pockets at the hips; green joggers with
    dark knee pads, gathered in a beige cuff; boots with a dark green shaft and beige straps; beige gloves."""
    B, D, G, T = 0xdccfae, 0x3f6b2e, ORO_K, TEAL_K
    DD, GR = 0x2b4423, 0x44702f
    parts = chaqueta(c, dict(color=B, dark=D, trim=G, collar=DD, leaf=0xc4aa2e, leafSize=0.058, leafX=0.060, panels=("lados", "tapeta", "enrollado"),
                             ladosX=(0.145, 0.14), sleeve=1.08, backLeaf=0xc9bf86, backLeafZ=1.25, backLeafSize=0.08,
                             armPocket=dict(color=D, glow=T, h=0.040, z=1.33)))
    top = parts[0]
    lp = cargo(c, dict(color=GR, trim=G, knee=0x252b22, kneeZ=(0.43, 0.60),
                       rules=[(B, lambda p, n: Z(p) < 0.375)],
                       lines=[(G, lambda p, n: np.abs(Z(p) - 0.375), 0.0025),
                              (G, lambda p, n: np.where((Z(p) > 0.375) & (Z(p) < 0.60), np.abs(np.abs(leg_angle(p)) - 90) / 500, 1), 0.0022)],
                       pockets=[(sx, a_, z_, 0.040, 0.058, B) for sx in (1, -1) for a_, z_ in ((112, 0.80), (140, 0.68))], flap=B))
    legs = lp[0]
    parts += lp
    parts += arnes_kit(c, top, legs, dict(color=0x37402f, trim=None, w=0.030, x=0.098, chest=False, backStrap=False, legLoops=False, plate=None,
                                          badge=G, badgeZ=1.355, leaf=0x6fa83a,
                                          back=lambda sx: [(sx * 0.095, 0.10, 1.40), (0, 0.125, 1.345), (-sx * 0.075, 0.115, 1.20), (-sx * 0.085, 0.10, 1.04)]))
    # the tool skirt: green with a beige border band and gold piping; the big pocket with the sprout in front
    ang = lambda p: np.degrees(np.arctan2(X(p), -Y(p)))
    # (a big beige panel framed in gold inside the green, a flap across its top with the gold sprout)
    pin = lambda p: (np.abs(ang(p)) < 33) & (Z(p) > 0.685) & (Z(p) < 0.965)
    front = faldon(c, dict(name="delantal", **{"from": -44, "to": 44}, top=1.02, bottom=0.635, color=GR, off=0.030, size=1024,
                           rules=[(B, lambda p, n: pin(p)), (0xc4aa2e, lambda p, n: brote(p, 0.0, 0.888, 0.050))],
                           lines=[(G, lambda p, n: np.where((Z(p) > 0.685) & (Z(p) < 0.965), np.abs(np.abs(ang(p)) - 33) / 600, 1), 0.003),
                                  (G, lambda p, n: np.where(np.abs(ang(p)) < 33, np.minimum(np.abs(Z(p) - 0.685), np.abs(Z(p) - 0.965)), 1), 0.003),
                                  (G, lambda p, n: np.where(np.abs(ang(p)) < 33, np.abs(Z(p) - 0.845), 1), 0.0022),
                                  (G, lambda p, n: np.minimum(np.abs(Z(p) - 0.643), np.abs(np.abs(ang(p)) - 42.5) / 600), 0.0025)]))
    back = faldon(c, dict(name="faldon-tras", **{"from": 132, "to": 228}, top=1.02, bottom=0.62, color=GR, off=0.030, size=512,
                          lines=[(G, lambda p, n: np.minimum(np.abs(Z(p) - 0.63), np.minimum(np.abs(ang(p) % 360 - 133.5), np.abs(ang(p) % 360 - 226.5)) / 600), 0.0025)]))
    parts += [front, back]
    parts.append(cinturon(c, dict(z=1.04, h=0.044, color=0x262b22, buckle=G, glow=T, cross=False, buckleSize=(0.034, 0.024), maxX=0.17,
                                  pouches=[(62, 0.040, 0.070, 0.020, B), (-62, 0.040, 0.070, 0.020, B), (95, 0.034, 0.080, 0.018, DD), (-95, 0.034, 0.080, 0.018, DD)],
                                  flap=G), top))
    g = guantes(c, dict(color=B, back=B, cuffColor=DD, cuff=0.065, glow=T, rules=[(0x3a4a2e, lambda p, n: Z(p) < c.wrist_z - 0.085)],
                        lines=[(G, lambda p, n: np.abs(Z(p) - c.wrist_z - 0.058), 0.0022)]))
    parts += g if isinstance(g, list) else [g]
    parts += botas_kit(c, dict(color=B, dark=DD, trim=G, glow=T, tongue=0, straps=(0.165, 0.225), strapColor=B, panel=D))
    parts += visera(c, dict())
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
    """PER-001.10 Nuclear (new): the kit's beige jacket with long sleeves, violet sides, violet bands at the elbows and
    wrists, gold piping and the violet atom on the chest; a full beige helmet with violet stripes, a gold rim round a
    clear face shield, ear cups with teal lights and a respirator; violet harness straps down to thigh loops and a
    beige back plate with the atom; beige joggers with violet straps down the thighs, gold-framed pockets, dark knee
    pads and a violet band under the knees; dark gloves with gold cuffs; beige boots with violet panels."""
    B, P, G, T = 0xdccfae, 0x4b2f6e, ORO_K, TEAL_K
    arm = lambda p: np.abs(X(p)) > 0.19
    bands = lambda p: arm(p) & (((Z(p) > 1.10) & (Z(p) < 1.15)) | ((Z(p) > 1.22) & (Z(p) < 1.25)))
    parts = chaqueta(c, dict(color=B, dark=P, trim=G, sleeve=0.92, panels=("lados", "tapeta", "puños"), placket=B, cuffW=0.045, ladosX=(0.150, 0.140),
                             rules=[(P, lambda p, n: bands(p)), (P, lambda p, n: ~arm(p) & atomo(p, 0.0, 1.335, 0.056, w=0.045))],
                             lines=[(G, lambda p, n: np.where(arm(p), np.minimum(np.minimum(np.abs(Z(p) - 1.10), np.abs(Z(p) - 1.15)), np.minimum(np.abs(Z(p) - 1.22), np.abs(Z(p) - 1.25))), 1), 0.002)],
                             armPocket=dict(color=P, glow=T, z=1.36, h=0.032)))
    top = parts[0]
    lp = cargo(c, dict(color=B, trim=G, knee=0x24242a, kneeZ=(0.465, 0.625), rules=[(P, lambda p, n: (Z(p) > 0.415) & (Z(p) < 0.455))],
                       lines=[(G, lambda p, n: np.minimum(np.abs(Z(p) - 0.415), np.abs(Z(p) - 0.455)), 0.0022)],
                       pockets=[(sx, 80, 0.735, 0.046, 0.072, B) for sx in (1, -1)], flap=B))
    legs = lp[0]
    parts += lp
    parts += arnes_kit(c, top, legs, dict(color=P, trim=G, chest=False, backStrap=True, chestZ=1.17, legStraps=True, plate=B, plateEdge=G, plateW=0.092,
                                          plateH=0.105, plateZ=1.32))
    # the atom on the back plate
    hit = surface(top).ray_cast(V((0, 0.6, 1.32)), V((0, -1, 0)))[0]
    py = (hit.y if hit is not None else 0.12) + 0.020 + 0.017
    parts.append(piece_object("placa-atomo", atomo_mesh(V((0, py, 1.32)), (-1, 0, 0), (0, 0, 1), 0.050, P), 0.5, 0.0, weights_from=c.body))
    parts.append(cinturon(c, dict(z=1.04, h=0.046, color=0x3a2a50, buckle=G, glow=T, cross=False, buckleSize=(0.034, 0.024), maxX=0.17,
                                  pouches=[(40, 0.040, 0.066, 0.020, B), (-40, 0.040, 0.066, 0.020, B), (78, 0.036, 0.066, 0.020, B), (-78, 0.036, 0.066, 0.020, B),
                                           (130, 0.042, 0.062, 0.020, B), (-130, 0.042, 0.062, 0.020, B)], flap=G), top))
    g = guantes(c, dict(color=0x1d1d22, cuffColor=G, cuff=0.060, glow=T, off=0.0045))
    parts += g if isinstance(g, list) else [g]
    parts += botas_kit(c, dict(color=B, dark=P, trim=G, glow=T, collar=B, straps=(0.215,), strapColor=G))
    # the helmet: a full shell over the head and nape with the face open, violet stripes, a gold rim round the face,
    # ear cups with teal lights; a clear face shield and a respirator over the mouth
    eye = pr.FACE[c.P["base"]]["eye"]
    hm = casco(c, dict(color=B, color2=B, rimFront=eye[2] + 0.050, rimBack=1.535, brim=0.0, off=0.030, cups=0x2a2a30, cupFace=P, glow=T, visor=None,
                       rules=[(P, lambda p, n: (np.abs(X(p)) < 0.022) & (Z(p) > 1.72)),
                              (P, lambda p, n: (np.abs(np.abs(X(p)) - 0.060) < 0.010) & (Z(p) > 1.70)),
                              (P, lambda p, n: (np.abs(np.abs(X(p)) - 0.060) < 0.010) & (Z(p) > 1.62) & (Y(p) > 0))],
                       lines=[(G, lambda p, n: np.where(Y(p) > 0, np.abs(Z(p) - 1.585), 1), 0.004)]))
    parts += hm
    # the clear shield, cut to the oval face opening, and the gold rim round it
    zc, hz, th0, R0 = eye[2] - 0.030, 0.088, math.radians(64), 0.132
    shield = visor(c, dict(color=0xcfeff2, alpha=0.22, glow=None, cen=V((0, -0.005, zc)), radius=R0 - 0.012, wide=64, low=zc - hz, high=zc + hz))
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
    ring = [V((math.sin(th0 * math.cos(t)) * R0, -0.005 - math.cos(th0 * math.cos(t)) * R0, zc + hz * math.sin(t))) for t in np.linspace(0, 2 * math.pi, 49)]
    v_, f_ = pr.tube(ring, 0.007, 8)
    pr_ = [((v_, f_), G)]
    # (a light module at the back of the helmet)
    hit = surface(hm[0]).ray_cast(V((0, 0.6, 1.70)), V((0, -1, 0)))[0]
    if hit is not None:
        pr_.append((caja(hit + V((0, 0.006, 0)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.020, 0.008, 0.016, 0.7), 0x2a2a30))
        pr_.append((caja(hit + V((0, 0.0145, 0)), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0.012, 0.002, 0.008, 0.7), T))
    # the respirator: a dark mask over the mouth and nose with a round filter in a gold ring
    head = c.co[(c.W["Head"] > 0.9) & (np.abs(c.co[:, 2] - (eye[2] - 0.070)) < 0.006) & (np.abs(c.co[:, 0]) < 0.02)]
    my = float(head[:, 1].min()) if len(head) else -0.11
    mz = eye[2] - 0.068
    pr_.append((caja(V((0, my - 0.008, mz + 0.004)), (1, 0, 0), (0, -1, 0), (0, 0, 1), 0.044, 0.020, 0.040, 0.8), 0x2a2a30))
    for sx in (1, -1):
        pr_.append((caja(V((sx * 0.030, my - 0.024, mz - 0.016)), (1, 0, 0), (-sx * 0.4, -1, 0), (0, 0, 1), 0.016, 0.010, 0.016, 0.95), G))
        pr_.append((caja(V((sx * 0.033, my - 0.032, mz - 0.016)), (1, 0, 0), (-sx * 0.4, -1, 0), (0, 0, 1), 0.011, 0.006, 0.011, 0.95), 0x2a2a30))
    rim = piece_object("casco-aro", pr_, 0.4, 0.3, joint="Head")
    parts.append(rim)
    return parts


def guardias(c):
    """PER-001.13 Guardias y cuidadores: the kit in beige and dark green with gold piping and teal lights; the dark
    green covers the jacket's shoulders, princess bands and sides and the joggers' front and seat down to the knee
    pads; a dark green harness with gold buckles and a beige back plate with the green sprout, flap pockets on the
    thighs, a belt with pouches, beige-backed gloves, high boots and the visor."""
    B, D, G, T = 0xdccfae, 0x2b3826, ORO_K, TEAL_K
    parts = chaqueta(c, dict(color=B, dark=D, trim=G, leaf=0xc4aa2e, leafSize=0.062, leafX=0.052, armPocket=dict(color=D, glow=T)))
    top = parts[0]
    lp = cargo(c, dict(color=B, trim=G, panel=(D, 0.56, 45, 135), kneeBand=D, knee=D,
                       pockets=[(sx, 45, 0.730, 0.048, 0.074, B) for sx in (1, -1)], flap=B))
    legs = lp[0]
    parts += lp
    parts += arnes_kit(c, top, legs, dict(color=D, trim=G, leaf=0x6fa83a, plate=B))
    parts.append(cinturon(c, dict(z=1.04, h=0.044, color=0x262b22, buckle=G, glow=T, cross=True, buckleSize=(0.034, 0.024), maxX=0.17,
                                  pouches=[(34, 0.040, 0.075, 0.020, B), (-34, 0.040, 0.075, 0.020, B), (70, 0.040, 0.070, 0.020, B), (-70, 0.040, 0.070, 0.020, B),
                                           (125, 0.042, 0.066, 0.020, B), (-125, 0.042, 0.066, 0.020, B)],
                                  flap=G), top))
    g = guantes(c, dict(color=0x262b22, back=B, backTo=0.085, backN=0.05, leaf=0x8aa83a, cuffColor=D, cuff=0.065, glow=T,
                        lines=[(G, lambda p, n: np.abs(Z(p) - c.wrist_z - 0.058), 0.0022)]))
    parts += g if isinstance(g, list) else [g]
    parts += botas_kit(c, dict(color=B, dark=D, trim=G, glow=T))
    parts += visera(c, dict())
    return parts


UNIFORMES = {
    "guardias": dict(base="hombre", build=guardias, sheet="PER-001.13-guardias-cuidadores.png"),
    "nuclear": dict(base="hombre", build=nuclear, sheet="PER-001.10-nuclear.png", hair=False),
    "obra": dict(base="hombre", build=obra, sheet="PER-001-obra.png", hair=False),
    "entrenamiento": dict(base="mujer", build=entrenamiento, sheet="PER-001.03-entrenamiento.png"),
    "quirofano": dict(base="hombre", build=quirofano, sheet="PER-001.04-quirofano.png", hair=False),
    "medico": dict(base="mujer", build=medico, sheet="PER-001.05-medico-laboratorio.png"),
    "sanitario": dict(base="hombre", build=sanitario, sheet="PER-001.06-sanitario.png"),
    "cocina": dict(base="mujer", build=cocina, sheet="PER-001.07-cocina.png", hair=False),
    "mecanico": dict(base="mujer", build=mecanico, sheet="PER-001.02-mecanico.png"),
    "camarero": dict(base="hombre", build=camarero, sheet="PER-001.08-camarero.png"),
    "electricista": dict(base="hombre", build=electricista, sheet="PER-001.09-electricista-solar.png", hair=False),
    "buceo": dict(base="hombre", build=buceo, sheet="PER-001.11-buceo.png"),
    "huerto": dict(base="hombre", build=huerto, sheet="PER-001.12-huerto.png"),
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
