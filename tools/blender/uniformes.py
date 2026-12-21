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
        rules.append((o["back"], lambda p, n: (n[:, 0] * np.sign(p[:, 0]) > 0.35) & (p[:, 2] > c.wrist_z - o.get("backTo", 0.11))))
    if o.get("cuffColor"):
        rules.append((o["cuffColor"], lambda p, n: p[:, 2] > c.wrist_z + 0.012))
    if o.get("knuckles"):
        # pads over the knuckles only
        rules.append((o["knuckles"], lambda p, n: (n[:, 0] * np.sign(p[:, 0]) > 0.35) & (p[:, 2] < c.wrist_z - 0.072) & (p[:, 2] > c.wrist_z - 0.100)))
    if o.get("leaf"):
        # the leaf on the back of the hand
        yc = float(np.mean(c.co[hand > 0.6][:, 1]))
        rules.append((o["leaf"], lambda p, n: (n[:, 0] * np.sign(p[:, 0]) > 0.35) & hoja_lado(p, yc, c.wrist_z - 0.050, 0.020)))
    paint(obj, rules, o["color"], o.get("rough", 0.6))
    return obj


def botas(c, o):
    b = dict(color=o["color"], sole=o.get("sole", 0x1a1a1c), laces=o.get("laces", 0x3a3a3e), top=o.get("top", 0.16),
             soleH=o.get("soleH", 0.032))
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
    rules += calzado_reglas(o, b["top"])
    if o.get("strap"):
        # a strap round the ankle, over the laces
        rules.append((o["strap"], lambda p, n: np.abs(p[:, 2] - (b["top"] - 0.045)) < 0.009))
    paint(up, rules, b["color"], 0.6, size=1024, lines=calzado_lineas(o, b["top"]))
    suela(parts, dict(o, laces=b["laces"], sole=b["sole"]), b["soleH"])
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
    rules.append((o["laces"], lambda p, n: Z(p) > soleH + 0.010))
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


def camarero(c):
    """PER-001.08 Camarero: an ivory shirt with a stand collar and rolled sleeves, a violet bib apron whose skirt wraps
    round in two panels open in a V in front and behind with pointed hems, lilac piping and embroidered leaf branches, a
    bow at the back, a belt with devices and a pad, graphite trousers gathered at the ankle, a wrist band."""
    parts = []
    top = camisa(c, dict(color=MARFIL, sleeve=1.08, hem=1.0, ease=0.010, neckFront=1.505, neckBack=1.532, crease=0.6, rough=0.85))
    arm = lambda p, n: (np.abs(X(p)) > 0.19) & (n[:, 0] * np.sign(X(p)) > 0.3)
    badge = lambda p: np.hypot(Y(p) + 0.025, Z(p) - 1.31)
    paint(top, [(MARFIL, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 1.12)),
                (LILA, lambda p, n: arm(p, n) & (badge(p) < 0.036)),                           # the arm badges: a lilac ring,
                (VIOLETA, lambda p, n: arm(p, n) & (badge(p) < 0.029)),                        # violet inside, a light leaf
                (MARFIL, lambda p, n: arm(p, n) & (np.abs(Y(p) + 0.025) < 0.007 * np.sqrt(np.clip(1 - ((Z(p) - 1.31) / 0.018) ** 2, 0, 1)))),
                (VERDE_HOJA, lambda p, n: arm(p, n) & (np.abs(Y(p) + 0.02) < 0.008 * np.sqrt(np.clip(1 - ((Z(p) - 1.205) / 0.022) ** 2, 0, 1)))),   # a small leaf lower on the sleeve
                (VERDE_HOJA, lambda p, n: hoja(p, 0.0, 1.385, 0.050, front=False) | hoja_t(p, 0.040, 1.350, 0.040, 50, front=False, width=0.5)
                 | hoja_t(p, -0.040, 1.350, 0.040, -50, front=False, width=0.5))], MARFIL, 0.85,
          lines=[(GRAFITO, lambda p, n: np.where(Y(p) < 0, np.abs(X(p)) + (Z(p) < 1.20) * 1.0, 1), 0.002)])
    parts.append(top)
    parts.append(cuello(c, MARFIL, h=0.028, z=1.528, off=0.008, trim=VIOLETA))
    legs = pantalon(c, dict(color=0x3d3f46, hem=0.07, cut=0.175, flare=0.016, waist=1.03, jogger={"from": 0.40, "ease": 0.009, "cuff": 0.12}))
    paint(legs, [(DORADO, lambda p, n: Z(p) < 0.188)], 0x3d3f46, 0.85,
          lines=[(DORADO, lambda p, n: np.abs(leg_angle(p) - 90) / 600 + (Z(p) > 0.95) * 1.0 + (Z(p) < 0.19) * 1.0, 0.002)])
    parts.append(legs)
    parts.append(calcetines(c, VIOLETA_OSC, top=0.19))
    # the skirt: two panels round the sides, open in a V in front and behind, their hems pointed at the openings
    ang = lambda p: np.degrees(np.arctan2(X(p), -(Y(p) - 0.01)))
    fo = lambda z: 3 + 30 * ss(0.95, 0.30, z)                   # the front opening's half angle
    bo = lambda z: 3 + 22 * ss(0.95, 0.34, z)                   # the back one's
    hemL = lambda u: 0.30 + 0.05 * u + 0.19 * math.sin(math.pi * u)
    hemR = lambda u: 0.35 + 0.09 * u + 0.17 * math.sin(math.pi * u)
    def piping(sx, hem):
        def d(p, n):
            a_, z = np.abs(ang(p)), Z(p)
            u = np.clip((a_ - fo(z)) / (180 - bo(z) - fo(z)), 0, 1)
            if sx < 0:
                u = 1 - u
            hz = np.interp(u, np.linspace(0, 1, 41), [hem(k / 40) for k in range(41)])
            return np.minimum(np.minimum(np.abs(a_ - fo(z)) * 0.0032, np.abs(180 - a_ - bo(z)) * 0.0032), np.abs(z - hz))
        return d
    def branch(p, x0, x1, z0, z1, front=True, k=5):
        """A leaf branch: a stem from (x0, z0) to (x1, z1) with slender leaves leaning out on alternate sides."""
        out = np.zeros(len(p), bool)
        lean = math.degrees(math.atan2(x1 - x0, z1 - z0))
        for i in range(k):
            t = (i + 0.7) / (k + 0.3)
            x, z = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t
            sd = 1 if i % 2 else -1
            L = 0.080 - 0.006 * i
            out |= hoja_t(p, x + sd * 0.50 * L * 0.64, z + 0.50 * L * 0.77, L * 0.5, lean + sd * 40, front=front)
        out |= hoja_t(p, x1, z1 + 0.02, 0.028, lean, front=front)
        return out
    stem = lambda p, x0, x1, z0, z1: np.abs(X(p) - (x0 + (x1 - x0) * np.clip((Z(p) - z0) / (z1 - z0), 0, 1))) + ((Z(p) - min(z0, z1)) * (Z(p) - max(z0, z1)) > 0) * 1.0
    BORDADO = 0xb8a873
    panels = [
        dict(name="delantalI", edges=lambda z: (fo(z), 180 - bo(z)), hem=hemL,
             rules=[(BORDADO, lambda p, n: branch(p, 0.06, 0.13, 0.40, 0.88)), (BORDADO, lambda p, n: branch(p, 0.06, 0.12, 0.45, 0.85, front=False, k=4))],
             lines=[(0xf4ecff, piping(1, hemL), 0.0075), (DORADO, lambda p, n: piping(1, hemL)(p, n) - 0.012, 0.0015),
                    (BORDADO, lambda p, n: np.where(Y(p) < 0, stem(p, 0.06, 0.13, 0.40, 0.88), 1), 0.0018),
                    (BORDADO, lambda p, n: np.where(Y(p) > 0, stem(p, 0.06, 0.12, 0.45, 0.85), 1), 0.0018)]),
        dict(name="delantalD", edges=lambda z: (-(180 - bo(z)), -fo(z)), hem=hemR,
             rules=[(BORDADO, lambda p, n: branch(p, -0.07, -0.12, 0.55, 0.85, k=3)), (BORDADO, lambda p, n: branch(p, -0.06, -0.12, 0.45, 0.85, front=False, k=4))],
             lines=[(0xf4ecff, piping(-1, hemR), 0.0075), (DORADO, lambda p, n: piping(-1, hemR)(p, n) - 0.012, 0.0015),
                    (BORDADO, lambda p, n: np.where(Y(p) < 0, stem(p, -0.07, -0.12, 0.55, 0.85), 1), 0.0018),
                    (BORDADO, lambda p, n: np.where(Y(p) > 0, stem(p, -0.06, -0.12, 0.45, 0.85), 1), 0.0018)]),
    ]
    bibw = lambda z: 0.125 - 0.040 * ss(0.98, 1.36, z)
    parts += delantal(c, top, dict(color=VIOLETA, strap=VIOLETA_OSC, bottom=0.30, panels=panels, bibW=0.125, bibWTop=0.085, bow=0xe8e0cc,
                                   strapW=0.040, tails=0.14, tailW=0.030, cross=1.20, bowZ=1.068,
                                   bibRules=[(BORDADO, lambda p, n: branch(p, -0.045, 0.05, 1.03, 1.30, k=5))],
                                   bibLines=[(LILA_LUZ, lambda p, n: np.minimum(np.abs(np.abs(X(p)) - bibw(Z(p)) + 0.004), np.abs(Z(p) - 1.350)), 0.004),
                                             (DORADO, lambda p, n: np.abs(np.abs(X(p)) - bibw(Z(p)) + 0.013) + (Z(p) > 1.34) * 1.0, 0.0015),
                                             (BORDADO, lambda p, n: stem(p, -0.045, 0.05, 1.03, 1.30), 0.0018)]))
    parts.append(cinturon(c, dict(z=1.03, h=0.034, color=0x2c2e33, buckle=0x3a3d42, glow=TURQUESA, maxX=0.17,
                                  pouches=[(28, 0.028, 0.036, 0.014, TURQUESA), (-28, 0.028, 0.036, 0.014, TURQUESA),
                                           (95, 0.05, 0.09, 0.026, 0x2a2c30), (150, 0.045, 0.07, 0.022, 0x2a2c30), (-150, 0.045, 0.07, 0.022, 0x2a2c30)]), top))
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.030, 0x2a2c30), ("Right", "banda", 0.024, TURQUESA)])
    parts += zapatillas(c, dict(color=0xf0f0ec, panel=VERDE_SANT, toe=0xd8d8d4, heel=VIOLETA, collar=VIOLETA, sole=0xf4f4f0,
                                outsole=0x2f6a4a, laces=0xc4c4c0, top=0.12))
    parts.append(tableta_muslo(c, V((-0.13, -0.15, 0.90)), rim=DORADO))
    # the clips on the bib's straps, and the dark pouch with gold trim hanging on the right thigh
    pcs = []
    for sx in (1, -1):
        pcs.append((oriented(rounded_box((0, 0, 0), 0.014, 0.006, 0.020, 0.6), V((sx * 0.088, -0.150, 1.355)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), TURQUESA))
    clips = piece_object("broches", pcs, 0.3, 0.2)
    pr.rigid(clips, "Chest")
    parts.append(clips)
    at = V((-0.150, -0.135, 0.70))
    pouch = piece_object("bolsa-muslo", [
        (oriented(rounded_box((0, 0, 0), 0.050, 0.020, 0.075, 0.4), at, (1, 0, 0), (0, -1, 0), (0, 0, 1)), 0x2a2c30),
        (oriented(rounded_box((0, 0, 0), 0.052, 0.022, 0.006, 0.6), at + V((0, 0, 0.060)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), DORADO),
        (oriented(rounded_box((0, 0, 0), 0.010, 0.004, 0.090, 0.6), at + V((0.0, 0.005, 0.15)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), 0x2a2c30)], 0.5)
    pr.rigid(pouch, "Hips")
    parts.append(pouch)
    return parts


def electricista(c):
    """PER-001.09 Electricista solar: an ivory work suit with yellow shoulders and outer leg panels, a solar panel on
    the chest harness, leaf badges on the arms and a sprout on the back, a work-at-height harness crossing in an X on
    the back, graphite knee pads strapped round the knee, tool bags with screens on the thighs, black gloves with
    yellow guards, trainers, yellow-framed goggles on the forehead."""
    parts = []
    BEIGE = 0xd6cbb0
    top = camisa(c, dict(color=BEIGE, sleeve=1.215, hem=1.0, ease=0.010, neckFront=1.475, neckBack=1.52, crease=0.5, rough=0.85))
    badge = lambda p, n, r: (np.abs(X(p)) > 0.19) & (n[:, 0] * np.sign(X(p)) > 0.3) & (np.hypot(Y(p) + 0.005, Z(p) - 1.315) < r)
    paint(top, [
        (AMARILLO, lambda p, n: (Z(p) > 1.39 - 0.05 * ss(0.12, 0.22, np.abs(X(p)))) & (np.abs(X(p)) > 0.12)),        # the shoulder caps
        (AMARILLO, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 1.262)),                   # the short sleeve's band
        (GRAFITO, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) > 1.262) & (Z(p) < 1.278)),
        (AMARILLO, lambda p, n: badge(p, n, 0.032)),                                       # the arm badges
        (0x3d4045, lambda p, n: badge(p, n, 0.026)),
        (VERDE_VIVO, lambda p, n: badge(p, n, 0.026) & hoja_lado(p, -0.005, 1.315, 0.019)),
        (VERDE_VIVO, lambda p, n: hoja(p, 0.0, 1.405, 0.042, front=False) | hoja_t(p, 0.036, 1.372, 0.044, 52, front=False, width=0.48)
         | hoja_t(p, -0.036, 1.372, 0.044, -52, front=False, width=0.48)),
    ], BEIGE, 0.85, lines=[
        (VERDE_SANT, lambda p, n: np.where((Y(p) > 0) & (Z(p) > 1.32) & (Z(p) < 1.40), np.abs(X(p)), 1), 0.002),
        (GRAFITO, lambda p, n: np.where(Y(p) < 0, np.abs(X(p)) + (Z(p) < 1.05) * 1.0, 1), 0.003),
    ])
    parts.append(top)
    parts.append(cuello(c, BEIGE, h=0.032, z=1.497, trim=AMARILLO))
    parts.append(picos_cuello(c, top, 0x3d4045))
    legs = pantalon(c, dict(color=BEIGE, hem=0.07, cut=0.195, flare=0.0, waist=1.03, jogger={"from": 0.40, "ease": 0.008, "cuff": 0.13}))
    A = leg_angle
    paint(legs, [(AMARILLO, lambda p, n: (A(p) > 55) & (A(p) < 120) & (Z(p) < 0.98)), (AMARILLO, lambda p, n: (((np.abs(X(p)) - 0.082) / 0.084) ** 2 + ((Z(p) - 0.505) / 0.108) ** 2 < 1) & (Y(p) < 0.0)),
                  (0x2a2c30, lambda p, n: ((np.abs(Z(p) - 0.585) < 0.014) | (np.abs(Z(p) - 0.425) < 0.014)) & (np.abs(A(p)) > 60)),   # the pads' straps
                  (GRAFITO, lambda p, n: (Z(p) < 0.24) & (Z(p) > 0.17)), (AMARILLO, lambda p, n: np.abs(Z(p) - 0.205) < 0.008)], BEIGE, 0.85)
    parts.append(legs)
    for sx in (1, -1):
        side = "I" if sx > 0 else "D"
        parts.append(placa(c, legs, lambda p, sx=sx: ((p.x * sx - 0.082) / 0.080) ** 2 + ((p.z - 0.505) / 0.102) ** 2 < 1 and p.y < 0.0,
                           0.014, 0x34373c, f"rodillera{side}", 0.3, trim=AMARILLO))
    parts.append(cinturon(c, dict(z=1.010, h=0.045, color=0x34373c, buckle=0xb8bcc2, glow=TURQUESA, cross=True, back=True, buckleSize=(0.034, 0.024),
                                  flap=AMARILLO, maxX=0.18,
                                  pouches=[(38, 0.06, 0.075, 0.02, AMARILLO), (-38, 0.06, 0.075, 0.02, AMARILLO), (95, 0.05, 0.09, 0.024, AMARILLO),
                                           (-95, 0.05, 0.09, 0.024, 0x34373c), (145, 0.05, 0.08, 0.022, AMARILLO), (-145, 0.05, 0.08, 0.022, AMARILLO)]), legs))
    # the harness: yellow pads over the shoulders down the front to the belt, crossing in an X on the back under a
    # small yellow plate
    parts.append(arnes(c, top, legs, dict(
        pad=AMARILLO, web=0x24262a, buckle=0xb8bcc2, plate=AMARILLO, trim=0x34373c, glow=TURQUESA, leaf=VERDE_VIVO, noLight=True,
        plateScale=0.42, plateZ=1.27, plateY="auto", plateD=0.012, padBadge=(0.075, -0.150, 1.17), padBadgeColor=0xb8bcc2,
        padPath=lambda sx: [(sx * 0.060, -0.128, 1.035), (sx * 0.068, -0.140, 1.15), (sx * 0.080, -0.142, 1.28), (sx * 0.100, -0.120, 1.39),
                            (sx * 0.110, -0.05, 1.465), (sx * 0.112, 0.04, 1.45), (sx * 0.090, 0.105, 1.37), (sx * 0.035, 0.128, 1.29),
                            (-sx * 0.040, 0.126, 1.18), (-sx * 0.090, 0.112, 1.05)],
        webBack=lambda sx: [])))
    parts.append(funda(c, legs, dict(color=0x34373c, trim=AMARILLO, tools=(AMARILLO, 0x2a2c30, AMARILLO))))
    # the solar panel on the chest harness: a dark frame and a 4 x 3 grid of blue cells
    bt = surface(top)
    hit = bt.ray_cast(V((0, -0.6, 1.31)), V((0, 1, 0)))[0]
    py = (hit.y if hit is not None else -0.14) - 0.016
    f_, r_, u_ = V((0, -1, 0.08)).normalized(), V((1, 0, 0)), V((0, 0.08, 1)).normalized()
    pcs = [(oriented(rounded_box((0, 0, 0), 0.072, 0.008, 0.050, 0.3), V((0, py, 1.31)), r_, f_, u_), 0x2a2c30)]
    for i in range(4):
        for j in range(3):
            at = V((-0.0495 + 0.033 * i, py - 0.009, 1.31 - 0.031 + 0.031 * j))
            pcs.append((oriented(rounded_box((0, 0, 0), 0.0150, 0.002, 0.0138, 0.2), at, r_, f_, u_), 0x2c4f9a))
    pnl = piece_object("panel-solar", pcs, 0.3, 0.2)
    pr.rigid(pnl, "Chest")
    parts.append(pnl)
    for sx in (1, -1):                                              # the tool bags with their screens on the thighs
        parts.append(tableta_muslo(c, V((sx * 0.128, -0.128, 0.835)), rim=AMARILLO, k=1.05, face=(sx * 0.35, -1, 0), screen=0x2a3a3c, leaf=0x6ff0e8, sprout=True))
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.030, TURQUESA), ("Right", "pulsera-reloj", 0.030, TURQUESA)])
    parts.append(guantes(c, dict(color=0x2a2c30, knuckles=AMARILLO, cuffColor=0x2a2c30, cuff=0.06)))
    parts += botas(c, dict(color=0xcdbf9a, trim=GRAFITO, side=AMARILLO, laces=GRAFITO, top=0.185, soleH=0.042, bulk=0.010, sole=0xe8e0c8,
                       outsole=0x2a2c30, midLine=AMARILLO, strap=AMARILLO, panel=AMARILLO, heel=GRAFITO, collar=GRAFITO, shaft=GRAFITO))
    parts += gafas_frente(c, dict(color=0xbfe8e0, alpha=0.6, band=AMARILLO, pair=True))
    return parts


def buceo(c):
    """PER-001.11 Buceo: a deep-blue wetsuit to the wrists and ankles with graphite panels and turquoise and golden
    piping, a golden sprout on the chest and leaf badges on the shoulders, knee pads, a rebreather shell on the back
    with a glass frame and two cylinders, its straps and a hose over the right shoulder, a belt with a crossed buckle
    and a glowing canister, wrist screens, dive boots, gloves, a gold-framed mask on the forehead."""
    parts = []
    NAVY = 0x262b36
    suit = ajustado(c, dict(name="neopreno", color=NAVY, neck=1.50, neckBack=1.53, legHem=0.10, off=0.0030, sleeves=True))
    A = leg_angle
    badge = lambda p, n, r: (np.abs(X(p)) > 0.19) & (n[:, 0] * np.sign(X(p)) > 0.3) & (np.hypot(Y(p) + 0.005, Z(p) - 1.33) < r)
    paint(suit, [
        (GRAFITO, lambda p, n: (np.abs(n[:, 0]) > 0.70) & (np.abs(X(p)) < 0.20) & (Z(p) > 0.95)),         # the sides
        (GRAFITO, lambda p, n: (Z(p) < 0.95) & (np.abs(np.abs(A(p)) - 90) < 28)),
        (0xe8c33a, lambda p, n: hoja(p, 0.0, 1.392, 0.036, front=True) | hoja_t(p, 0.030, 1.362, 0.036, 52, width=0.48)
         | hoja_t(p, -0.030, 1.362, 0.036, -52, width=0.48)),                                           # the golden sprout
        (DORADO, lambda p, n: (((np.abs(X(p)) - 0.082) / 0.072) ** 2 + ((Z(p) - 0.50) / 0.092) ** 2 < 1) & (Y(p) < 0.0)),   # the knee pads' rims
        (DORADO, lambda p, n: badge(p, n, 0.036)),                                                     # the shoulder badges
        (0x1d2230, lambda p, n: badge(p, n, 0.029)),
        (0xe8c33a, lambda p, n: badge(p, n, 0.029) & hoja_lado(p, -0.005, 1.33, 0.021)),
    ], NAVY, 0.5, lines=[
        (TURQUESA, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Y(p) + 0.004), 1), 0.003),     # down the arms
        (DORADO, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Y(p) - 0.012), 1), 0.002),
        (TURQUESA, lambda p, n: np.where(np.abs(X(p)) < 0.19, np.abs(np.abs(X(p)) - (0.06 + 0.05 * np.sin((Z(p) - 0.9) * 4.5))), 1), 0.0035),
        (DORADO, lambda p, n: np.where(np.abs(X(p)) < 0.19, np.abs(np.abs(X(p)) - (0.10 + 0.04 * np.sin((Z(p) - 0.9) * 4.5))), 1), 0.0025),
        (TURQUESA, lambda p, n: np.where((Z(p) < 0.95) & (np.abs(X(p)) < 0.19), np.abs(A(p) - 30 - 20 * np.sin(Z(p) * 7)), 999) / 900, 0.003),
        (DORADO, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Z(p) - 1.05), 1), 0.003),
        # at the back: gold curves round the seat and down the backs of the thighs, a teal one beside them
        (DORADO, lambda p, n: np.where((Y(p) > 0.02) & (Z(p) > 0.74) & (Z(p) < 1.03), np.abs(np.abs(X(p)) - (0.05 + 0.12 * np.sin(np.pi * (Z(p) - 0.74) / 0.34))), 1), 0.0028),
        (DORADO, lambda p, n: np.where((Z(p) > 0.30) & (Z(p) < 0.74), np.abs(np.abs(A(p)) - 150 + 25 * np.sin((Z(p) - 0.30) * 9)) / 650, 1), 0.0028),
        (TURQUESA, lambda p, n: np.where((Z(p) > 0.30) & (Z(p) < 0.74), np.abs(np.abs(A(p)) - 125 + 20 * np.sin((Z(p) - 0.30) * 9)) / 650, 1), 0.0028),
    ])
    parts.append(suit)
    for sx in (1, -1):
        side = "I" if sx > 0 else "D"
        parts.append(placa(c, suit, lambda p, sx=sx: ((p.x * sx - 0.082) / 0.066) ** 2 + ((p.z - 0.50) / 0.084) ** 2 < 1 and p.y < 0.0,
                           0.010, 0x2a2e36, f"rodillera{side}", 0.4, trim=DORADO))
    parts.append(cinturon(c, dict(z=0.99, h=0.036, color=0x2a2e36, buckle=DORADO, glow=TURQUESA, cross=True, buckleSize=(0.032, 0.024), maxX=0.17,
                                  pouches=[(60, 0.045, 0.06, 0.02, 0x2a2e36), (110, 0.045, 0.06, 0.02, DORADO), (-110, 0.045, 0.06, 0.02, 0x2a2e36)]), suit))
    # the rebreather: a shell against the back with a glass frame, a dark plate with the golden sprout, two cylinders at
    # its sides; its straps over the shoulders and a hose over the right one; a glowing canister on the right hip
    bt = surface(suit)
    hit = bt.ray_cast(V((0, 0.6, 1.25)), V((0, -1, 0)))[0]
    by = (hit.y if hit is not None else 0.10) + 0.004
    pcs = [(oriented(rounded_box((0, 0, 0), 0.095, 0.040, 0.140, 0.45), V((0, by + 0.040, 1.25)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), 0x2a2e36),
           (oriented(rounded_box((0, 0, 0), 0.080, 0.006, 0.118, 0.45), V((0, by + 0.079, 1.25)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), 0x2fd0c8),
           (oriented(rounded_box((0, 0, 0), 0.064, 0.006, 0.098, 0.45), V((0, by + 0.083, 1.25)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), 0x1d2230)]
    for dx, h_, ang_ in ((0, 0.046, 0), (0.030, 0.036, 50), (-0.030, 0.036, -50)):
        ax = V((math.sin(math.radians(ang_)), 0, math.cos(math.radians(ang_))))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.012, 0.003, h_, 0.95), V((dx, by + 0.090, 1.26 + (0.010 if dx == 0 else -0.016))), ax.cross(V((0, 1, 0))), (0, 1, 0), ax), 0xe8c33a))
    for sx in (1, -1):
        cx = sx * 0.118
        v, f = pr.tube([V((cx, by + 0.035, 1.10)), V((cx, by + 0.035, 1.36))], 0.030, 14)
        pcs.append(((v, f), 0x2e333d))
        for z0, z1, col in ((1.36, 1.39, DORADO), (1.085, 1.10, DORADO), (1.22, 1.235, 0x2fd0c8)):
            v, f = pr.tube([V((cx, by + 0.035, z0)), V((cx, by + 0.035, z1))], 0.032 if col != DORADO or z0 < 1.3 else 0.020, 14)
            pcs.append(((v, f), col))
        strap = [V((sx * 0.085, -0.125, 1.00)), V((sx * 0.095, -0.140, 1.22)), V((sx * 0.105, -0.11, 1.40)), V((sx * 0.11, -0.03, 1.465)), V((sx * 0.10, 0.07, 1.42))]
        pcs.append((ribbon(bt, strap, 0.034, 0.005, 0.005), DORADO))
        pcs.append((ribbon(bt, strap, 0.024, 0.007, 0.006), 0x2a2e36))
    hose = [V((-0.118, by + 0.040, 1.38)), V((-0.170, 0.065, 1.455)), V((-0.192, -0.025, 1.478)), V((-0.192, -0.110, 1.40)), V((-0.168, -0.155, 1.31)),
            V((-0.120, -0.162, 1.24))]
    v, f = pr.tube(resample(hose, 0.02), 0.014, 10)
    pcs.append(((v, f), 0x1d2230))
    v, f = pr.tube([V((-0.150, -0.125, 0.80)), V((-0.150, -0.125, 0.94))], 0.026, 14)
    pcs.append(((v, f), 0x5fe8e0))
    for z0, z1 in ((0.785, 0.80), (0.94, 0.955)):
        v, f = pr.tube([V((-0.150, -0.125, z0)), V((-0.150, -0.125, z1))], 0.029, 14)
        pcs.append(((v, f), DORADO))
    parts.append(piece_object("equipo", pcs, 0.35, 0.3, weights_from=c.body))
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.035, TURQUESA), ("Right", "pulsera-reloj", 0.035, TURQUESA)])
    parts.append(guantes(c, dict(color=0x2a2e36, back=0x3a3f4a, cuffColor=DORADO, cuff=0.06)))
    parts += botas(c, dict(color=0x2a2e36, trim=DORADO, side=0x3a3f4a, laces=DORADO, top=0.14, soleH=0.025, sole=0x2a2e36, outsole=0x15171c, midLine=DORADO))
    parts += gafas_frente(c, dict(color=0x5fd8e8, alpha=0.60, band=DORADO))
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


def huerto(c):
    """PER-001.12 Huerto: a beige short-sleeved shirt with a stand collar and rolled sleeves, leaf badges on both arms,
    an olive bib with a gold edge and a yellow-green sprout, its dark gold-edged straps straight down the back past a
    gold-framed pack with the sprout, a wrap skirt open in front (olive panels with pockets, beige panels with leaves
    and gold edges), baggy olive trousers gathered at the calf with beige and gold bands, a belt with a crossed teal
    buckle, gold-framed sensor pads at the hips and a pruning holster, wrist sensors, cream gloves, trainers and a
    wide straw hat with a gold-edged band, a teal brim edge and sprouts."""
    parts = []
    BEIGE, CREMA, LIMA, HOJA_V = 0xe2d6bc, 0xece2cc, 0xd6d43a, 0x8cbf3a
    top = camisa(c, dict(color=BEIGE, sleeve=1.185, hem=1.0, ease=0.012, neckFront=1.475, neckBack=1.525, crease=0.6, rough=0.85))
    badge = lambda p, n, r: (np.abs(X(p)) > 0.19) & (n[:, 0] * np.sign(X(p)) > 0.3) & (np.hypot(Y(p) + 0.005, Z(p) - 1.33) < r)
    paint(top, [
        (CREMA, lambda p, n: (np.abs(X(p)) > 0.19) & (Z(p) < 1.232)),                                    # the rolled sleeve
        (DORADO, lambda p, n: badge(p, n, 0.036)),                                                       # the arm badges
        (OLIVA_OSC, lambda p, n: badge(p, n, 0.030)),
        (LIMA, lambda p, n: badge(p, n, 0.030) & (hoja_lado(p, -0.005, 1.338, 0.019) | (np.abs(Y(p) + 0.005 - 0.6 * (Z(p) - 1.322)) < 0.004) & (Z(p) < 1.335) & (Z(p) > 1.312))),
        (OLIVA_OSC, lambda p, n: (np.hypot(X(p), np.minimum(np.abs(((Z(p) - 1.37) % 0.045) - 0.0225), 1)) < 0.0055) & (Y(p) < 0) & (Z(p) > 1.36)),   # buttons
    ], BEIGE, 0.85, lines=[
        (0xb8a888, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Z(p) - 1.232), 1), 0.002),        # the roll's fold
        (0xb8a888, lambda p, n: np.where(np.abs(X(p)) > 0.19, np.abs(Z(p) - 1.200), 1), 0.0015),
        (0xb8a888, lambda p, n: np.where((Y(p) < 0) & (Z(p) > 1.30), np.abs(X(p) - 0.012), 1), 0.0015)])  # the placket
    parts.append(top)
    parts.append(cuello(c, BEIGE, h=0.030, z=1.495))
    # baggy olive trousers gathered at the calf, beige and gold bands round the lower leg, gold seams, knee panels,
    # cargo pockets and gold chevrons at the back of the calves
    legs = pantalon(c, dict(color=OLIVA, hem=0.07, cut=0.135, flare=0.030, waist=1.03, jogger={"from": 0.44, "ease": 0.008, "cuff": 0.22}))
    A = leg_angle
    paint(legs, [
        (OLIVA_OSC, lambda p, n: (np.abs(np.abs(A(p)) - 90) < 22) & (Z(p) > 0.64) & (Z(p) < 0.78)),     # the cargo pockets
        (OLIVA_OSC, lambda p, n: Z(p) < 0.30),
        (CREMA, lambda p, n: (Z(p) > 0.255) & (Z(p) < 0.275)),
        (CREMA, lambda p, n: (Z(p) > 0.205) & (Z(p) < 0.215)),
        (AMARILLO, lambda p, n: (Z(p) > 0.168) & (Z(p) < 0.196)),
    ], OLIVA, 0.85, lines=[
        (AMARILLO, lambda p, n: np.where((Z(p) > 0.30) & (Z(p) < 0.95), np.abs(A(p) - 90) / 600, 1), 0.0028),            # the outer seam
        (AMARILLO, lambda p, n: np.where((np.abs(A(p)) < 70) & (Z(p) > 0.36) & (Z(p) < 0.62),
                                         np.abs(np.hypot(A(p) / 60 * 0.11, Z(p) - 0.49) - 0.11), 1), 0.0025),         # the knee panels
        (AMARILLO, lambda p, n: np.where((np.abs(A(p)) > 140) & (Z(p) > 0.33) & (Z(p) < 0.46),
                                         np.abs(Z(p) - 0.36 - 0.0022 * (180 - np.abs(A(p)))), 1), 0.003),            # the calf chevrons
        (AMARILLO, lambda p, n: np.where((np.abs(np.abs(A(p)) - 90) < 22) & (Z(p) > 0.63) & (Z(p) < 0.79),
                                         np.minimum(np.abs(Z(p) - 0.78), np.abs(np.abs(np.abs(A(p)) - 90) - 22) / 600), 1), 0.0025),
        (AMARILLO, lambda p, n: np.where(np.abs(A(p)) > 120, np.abs(np.abs(A(p)) - 150 + 18 * np.sin((Z(p) - 0.45) * 6)) / 650, 1) + (Z(p) < 0.46) + (Z(p) > 0.85), 0.0025),
    ])
    parts.append(legs)
    # the wrap skirt, open in front: olive on the right with a pocket and its beige lining hanging longer behind it,
    # beige with the leaves on the left front and the right back, olive across the back; gold edges everywhere
    ang = lambda p: np.degrees(np.arctan2(X(p), -Y(p))) % 360
    edge = lambda p, a: np.abs((ang(p) - a + 180) % 360 - 180) / 600
    sprout = lambda p, a0, z0, k=1.0: (hoja_a(p, a0, z0 + 0.20 * k, 0.050 * k, 0)
                                       | hoja_a(p, a0 - 6 * k, z0 + 0.13 * k, 0.050 * k, -48) | hoja_a(p, a0 + 6 * k, z0 + 0.10 * k, 0.050 * k, 48)
                                       | hoja_a(p, a0 - 6 * k, z0 + 0.05 * k, 0.045 * k, -50) | hoja_a(p, a0 + 6 * k, z0 + 0.02 * k, 0.040 * k, 50))
    stem = lambda p, a0, z0, k=1.0: np.where((Z(p) > z0 - 0.02) & (Z(p) < z0 + 0.20 * k), edge(p, a0), 1)
    hemI = lambda u: 0.585 - 0.15 * u
    hemB = lambda u: 0.60 - 0.13 * u
    panels = [
        dict(name="delantalForro", **{"from": -80, "to": -44}, bottom=0.40, color=CREMA, off=0.016,
             lines=[(AMARILLO, lambda p, n: np.minimum(np.abs(Z(p) - 0.405), edge(p, 316.5)), 0.003)]),
        dict(name="delantalD", **{"from": -130, "to": -26}, bottom=0.62, color=OLIVA, off=0.024,
             rules=[(CREMA, lambda p, n: (Z(p) < 0.665) | (edge(p, 332) < 4 / 600)),
                    (OLIVA_OSC, lambda p, n: (np.abs((ang(p) - 288 + 180) % 360 - 180) < 13) & (Z(p) > 0.70) & (Z(p) < 0.85)),
                    (AMARILLO, lambda p, n: (np.abs((ang(p) - 288 + 180) % 360 - 180) < 13) & (Z(p) > 0.84) & (Z(p) < 0.855))],
             lines=[(AMARILLO, lambda p, n: np.minimum(np.minimum(np.abs(Z(p) - 0.665), np.abs(Z(p) - 0.625)), edge(p, 330)), 0.003),
                    (AMARILLO, lambda p, n: np.where((Z(p) > 0.70) & (Z(p) < 0.85), np.abs(np.abs((ang(p) - 288 + 180) % 360 - 180) - 13) / 600, 1), 0.0025),
                    (AMARILLO, lambda p, n: np.where(np.abs((ang(p) - 288 + 180) % 360 - 180) < 13, np.abs(Z(p) - 0.70), 1), 0.0025)]),
        dict(name="delantalI", **{"from": 24, "to": 104}, bottom=0.43, hem=hemI, color=CREMA, off=0.024,
             rules=[(HOJA_V, lambda p, n: sprout(p, 50, 0.56))],
             lines=[(AMARILLO, lambda p, n: np.minimum(edge(p, 25.5), np.abs(Z(p) - hemI(np.clip((ang(p) - 24) / 80, 0, 1)) - 0.008)), 0.004),
                    (HOJA_V, lambda p, n: stem(p, 50, 0.56), 0.0025)]),
        dict(name="delantalT", **{"from": 100, "to": 198}, bottom=0.62, color=OLIVA, off=0.030,
             rules=[(CREMA, lambda p, n: (Z(p) < 0.645) | (edge(p, 103) < 5 / 600))],
             lines=[(AMARILLO, lambda p, n: np.minimum(np.minimum(np.abs(Z(p) - 0.645), edge(p, 108)), np.where(Z(p) > 0.65, edge(p, 168), 1)), 0.003)]),
        dict(name="delantalTD", **{"from": 192, "to": 233}, bottom=0.47, hem=hemB, color=CREMA, off=0.034,
             rules=[(HOJA_V, lambda p, n: sprout(p, 211, 0.58, 0.9)),
                    (OLIVA_OSC, lambda p, n: (np.abs(ang(p) - 220) < 10) & (Z(p) > 0.82) & (Z(p) < 0.95))],
             lines=[(AMARILLO, lambda p, n: np.minimum(edge(p, 193.5), np.abs(Z(p) - hemB(np.clip((ang(p) - 192) / 41, 0, 1)) - 0.008)), 0.004),
                    (AMARILLO, lambda p, n: np.where((Z(p) > 0.82) & (Z(p) < 0.95), np.minimum(edge(p, 210), edge(p, 230)), 1), 0.0025),
                    (AMARILLO, lambda p, n: np.where(np.abs(ang(p) - 220) < 10, np.abs(Z(p) - 0.82), 1), 0.0025),
                    (HOJA_V, lambda p, n: stem(p, 211, 0.58, 0.9), 0.0025)]),
    ]
    bib_sprout = lambda p: (hoja_t(p, 0.0, 1.245, 0.062, 0, width=0.42) | hoja_t(p, 0.040, 1.195, 0.052, 50, width=0.42)
                            | hoja_t(p, -0.040, 1.195, 0.052, -50, width=0.42))
    parts += delantal(c, top, dict(color=OLIVA, strap=0x343a24, strapW=0.032, strapEdge=AMARILLO, knot=False, bibW=0.118, bibTop=1.37,
                                   backPath=lambda sx: [V((sx * 0.100, 0.080, 1.43)), V((sx * 0.098, 0.120, 1.25)), V((sx * 0.105, 0.115, 1.05))],
                                   bibRules=[(LIMA, lambda p, n: bib_sprout(p)), (CREMA, lambda p, n: Z(p) < 1.075)],
                                   bibLines=[(AMARILLO, lambda p, n: np.minimum(np.abs(np.abs(X(p)) - 0.112), np.abs(Z(p) - 1.358)), 0.006),
                                             (AMARILLO, lambda p, n: np.minimum(np.abs(Z(p) - 1.075), np.abs(Z(p) - 1.050)), 0.003),
                                             (LIMA, lambda p, n: np.where((Z(p) > 1.14) & (Z(p) < 1.21), np.abs(X(p)), 1), 0.003)],
                                   panels=panels))
    bt = surface(top)
    # the pack high on the back: a dark shell, a gold frame with a teal light, the olive panel with the sprout; the
    # buckles on the straps
    hit = bt.ray_cast(V((0, 0.6, 1.34)), V((0, -1, 0)))[0]
    by = (hit.y if hit is not None else 0.11) + 0.006
    pk = V((0, by, 1.335))
    pcs = [(oriented(rounded_box((0, 0, 0), 0.090, 0.034, 0.122, 0.45), pk + V((0, 0.034, 0)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), 0x343a24),
           (oriented(rounded_box((0, 0, 0), 0.080, 0.006, 0.110, 0.45), pk + V((0, 0.069, 0)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), 0xe0b83a),
           (oriented(rounded_box((0, 0, 0), 0.072, 0.006, 0.101, 0.45), pk + V((0, 0.073, 0)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), 0x5fe0d0),
           (oriented(rounded_box((0, 0, 0), 0.066, 0.006, 0.095, 0.45), pk + V((0, 0.077, 0)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), 0x587428),
           (oriented(rounded_box((0, 0, 0), 0.030, 0.010, 0.008, 0.6), pk + V((0, 0.030, 0.128)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), 0x343a24)]
    for dx, h_, a_, dz in ((0, 0.046, 0, 0.018), (0.030, 0.036, 50, -0.012), (-0.030, 0.036, -50, -0.012)):
        ax = V((math.sin(math.radians(a_)), 0, math.cos(math.radians(a_))))
        pcs.append((oriented(rounded_box((0, 0, 0), 0.013, 0.003, h_, 0.95), pk + V((dx, 0.083, dz)), ax.cross(V((0, 1, 0))), (0, 1, 0), ax), LIMA))
    pcs.append((oriented(rounded_box((0, 0, 0), 0.0025, 0.003, 0.030, 0.9), pk + V((0, 0.084, -0.050)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), LIMA))
    # the cross strap under the pack and the buckles
    pcs.append((oriented(rounded_box((0, 0, 0), 0.105, 0.008, 0.012, 0.5), V((0, by + 0.012, 1.19)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), 0x343a24))
    for sx in (1, -1):
        pcs.append((oriented(rounded_box((0, 0, 0), 0.020, 0.008, 0.014, 0.5), V((sx * 0.098, by + 0.016, 1.19)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), AMARILLO))
        h2 = bt.ray_cast(V((sx * 0.10, -0.6, 1.33)), V((0, 1, 0)))[0]
        if h2 is not None:
            pcs.append((oriented(rounded_box((0, 0, 0), 0.020, 0.008, 0.013, 0.5), h2 + V((0, -0.011, 0)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), AMARILLO))
    parts.append(piece_object("mochila", pcs, 0.5, 0.0, weights_from=c.body))
    parts.append(cinturon(c, dict(z=1.03, h=0.040, color=0x4a3f2c, buckle=0xe0b83a, glow=0x5fe0d0, cross=True, back=True, backPlate=(0x587428, HOJA_V), buckleSize=(0.036, 0.024), maxX=0.17,
                                  pouches=[(98, 0.05, 0.08, 0.022, 0x3e4a22), (150, 0.05, 0.07, 0.022, 0x3e4a22)], flap=AMARILLO), top))
    # the sensor pouches: gold cases with a glowing teal window and the sprout on it, a dark flap; two on the right hip
    # in front, two on the left at the back
    sp = []
    for at, k, face in (((-0.152, -0.142, 0.905), 1.30, (-0.60, -1, 0)), ((-0.082, -0.182, 0.915), 0.95, (-0.15, -1, 0)),
                        ((0.145, 0.145, 0.905), 1.20, (0.60, 1, 0)), ((0.075, 0.180, 0.915), 0.95, (0.15, 1, 0))):
        f_, u_ = V(face).normalized(), V((0, 0, 1))
        r_ = f_.cross(u_) * -1
        q = V(at)
        sp += [(oriented(rounded_box((0, 0, 0), 0.034 * k, 0.016, 0.058 * k, 0.45), q, r_, f_, u_), 0xd8b032),
               (oriented(rounded_box((0, 0, 0), 0.025 * k, 0.003, 0.026 * k, 0.4), q + f_ * 0.016 + u_ * (0.016 * k), r_, f_, u_), 0x5fe0d0),
               (oriented(rounded_box((0, 0, 0), 0.036 * k, 0.018, 0.008, 0.5), q + u_ * (0.058 * k), r_, f_, u_), 0x343a24),
               (oriented(rounded_box((0, 0, 0), 0.004 * k, 0.002, 0.012 * k, 0.9), q + f_ * 0.0195 + u_ * (0.020 * k), r_, f_, u_), 0x2f7a2a)]
        for sd in (1, -1):
            ax = (u_ * 0.64 + r_ * (sd * 0.77)).normalized()
            sp.append((oriented(rounded_box((0, 0, 0), 0.004 * k, 0.002, 0.010 * k, 0.9), q + f_ * 0.0195 + r_ * (sd * 0.009 * k) + u_ * (0.012 * k),
                                 f_.cross(ax) * -1, f_, ax), 0x2f7a2a))
    sens = piece_object("sensores", sp, 0.45)
    pr.rigid(sens, "Hips")
    parts.append(sens)
    # the pruning holster in front, its shears' yellow handles out of the top
    hp = V((0.040, -0.178, 0.905))
    hol = [(oriented(rounded_box((0, 0, 0), 0.028, 0.012, 0.080, 0.4), hp, (1, 0, 0), (0, -1, 0), (0, 0, 1)), 0x343a24),
           (oriented(rounded_box((0, 0, 0), 0.029, 0.013, 0.006, 0.4), hp + V((0, 0, -0.070)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), AMARILLO),
           (oriented(rounded_box((0, 0, 0), 0.020, 0.004, 0.012, 0.4), hp + V((0, -0.012, 0.035)), (1, 0, 0), (0, -1, 0), (0, 0, 1)), AMARILLO)]
    for sx in (1, -1):
        hol.append((oriented(rounded_box((0, 0, 0), 0.005, 0.005, 0.030, 0.9), hp + V((sx * 0.008, 0, 0.100)), (1, 0, 0), (0, -1, 0), (sx * 0.15, 0, 1)), AMARILLO))
    holster = piece_object("funda-poda", hol, 0.6)
    pr.rigid(holster, "Hips")
    parts.append(holster)
    parts += pulseras(c, [("Left", "pulsera-reloj", 0.035, 0x5fe0d0), ("Right", "pulsera-reloj", 0.035, 0x5fe0d0)])
    parts.append(guantes(c, dict(color=0x3a4228, back=CREMA, backTo=0.085, leaf=HOJA_V, cuffColor=AMARILLO, cuff=0.05)))
    parts.append(calcetines(c, OLIVA_OSC, top=0.16))
    parts += zapatillas(c, dict(color=0xe4d9bc, panel=VERDE_SANT, panel2=AMARILLO, toe=0x4f7a32, heel=0x4f7a32, collar=VERDE_SANT, sole=0xeee8d6,
                                outsole=0x3f6a2a, laces=AMARILLO, top=0.13))
    # the wide straw hat: a dark band with gold edges, a teal edge round the brim, sprouts out of the band
    hat = casco(c, dict(color=0xd8c496, color2=0xd8c496, rimFront=1.735, rimBack=1.70, brim=0.0, cups=None, glow=None, visor=None, off=0.035,
                        ala=0.105, droop=0.024, alaColor=0xd8c496, alaEdge=0x5fe0d0,
                        rules=[(OLIVA_OSC, lambda p, n: (Z(p) > 1.745) & (Z(p) < 1.778))],
                        lines=[(AMARILLO, lambda p, n: np.minimum(np.abs(Z(p) - 1.747), np.abs(Z(p) - 1.776)), 0.003)]))
    for v in hat[0].data.vertices:                             # (a taller crown, as in the sheet)
        if v.co.z > 1.778:
            v.co.z += 1.2 * (v.co.z - 1.778)
    hat[0].data.update()
    parts += hat
    # the sprouts tucked in the band (on the crown, found by casting in from outside), leaning out
    hb = surface(hat[0])
    head = c.co[c.W["Head"] > 0.9]
    cx, cy = float(head[:, 0].mean()), float(head[:, 1].mean())
    lv = []
    for a_, tilt, L in ((-100, 48, 0.032), (-124, 62, 0.026), (-78, 36, 0.024), (105, 52, 0.028), (130, 64, 0.022)):
        th = math.radians(a_)
        out = V((math.sin(th), -math.cos(th), 0))
        hit = hb.ray_cast(V((cx, cy, 1.762)) + out * 0.4, -out)[0]
        if hit is None:
            continue
        ax = (V((0, 0, 1)) * math.cos(math.radians(tilt)) + out * math.sin(math.radians(tilt))).normalized()
        lv.append((oriented(rounded_box((0, 0, 0), 0.012, 0.002, L, 0.95), hit + out * 0.003 + ax * (L * 0.85), out.cross(ax), out, ax), HOJA_V))
    leaves = piece_object("sombrero-brotes", lv, 0.7)
    pr.rigid(leaves, "Head")
    parts.append(leaves)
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
