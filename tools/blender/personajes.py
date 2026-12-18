# The sanctuary's people, modelled in Blender from Berón's photos and design sheets (2026-12-18: «¿puedes crear en
# blender también los personajes humanos?»). One glTF per person, on CodeShip's skeleton: the 19 joints of
# src/modules/body/domain/skeleton.ts (`CUBE_FIGURE`, docs/design/esqueleto.md), at the same pivots, so every gesture,
# asana, IK and exercise of `CubeFigure` keeps working (src/adapters/three/persona-modelo.ts skins the model on the
# figure's own joints).
#
#   blender -b --factory-startup --python tools/blender/personajes.py -- <out dir> [<renders dir>] [<id,id,...>]
#
# e.g. blender -b --factory-startup --python tools/blender/personajes.py -- public/modelos/personas renders karen,lale
#
# Each body is one continuous, smooth mesh built from code: a lofted torso shaped by build and curves (bust, waist,
# hips, glutes), lofted arms and legs, hands, shoes; a sculpted head (skull, jaw, cheekbones, brow, eye sockets, nose
# and nostrils, lips, chin, ears) with eyeballs, irises, lids, lashes and brows; the hair by style (cap with its
# hairline, curtain, waves, curls, fringe, bun, ponytail, quiff, fade), beard, moustache and goatee; the clothes as
# colour on the body (top, sleeves, trousers, shorts, neckline, patterns) and garments on top (jacket, vest, coat,
# skirt, boots, collars, tie, belt, stole); glasses, sunglasses, cap, beanie, turban, earrings, necklaces.
# Colours are per face (one vertex-colour attribute, one material: one draw call per person in the game).
#
# Figure space (as the game's): metres, +Y up, the person faces +Z, their left is +X, feet on y = 0.
# Each person's colours and build come from src/modules/sanctuary-one/data/looks.ts (keep both in step); the face
# shape, expression and the garments' details come from their photo (see PERSONAS below; only appearance is recorded).

import bpy, math, os, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = argv[0] if argv else "public/modelos/personas"
OUT_RENDERS = argv[1] if len(argv) > 1 and argv[1] else ""
ONLY = [s for s in argv[2].split(",") if s] if len(argv) > 2 else None
TAU = math.pi * 2

# ── The skeleton (skeleton.ts CUBE_FIGURE, rest pose) ─────────────────────────────────────────────────────────────────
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
JOINTS = ["Hips", "Back", "Chest", "Neck", "Head", "ScapulaLeft", "ScapulaRight", "ShoulderLeft", "ShoulderRight",
          "ForearmLeft", "ForearmRight", "HandLeft", "HandRight", "ThighLeft", "ThighRight", "ShinLeft", "ShinRight",
          "FootLeft", "FootRight"]


def world_pivot(j):
    p, off = PIV[j]
    if p is None:
        return off
    q = world_pivot(p)
    return (q[0] + off[0], q[1] + off[1], q[2] + off[2])


REST = {j: world_pivot(j) for j in JOINTS}
HEAD_C = (0.0, 1.662, 0.0)  # the head's centre (the cube head's: 1.53 + 0.13)


# ── Small maths ───────────────────────────────────────────────────────────────────────────────────────────────────────
def clamp(v, a=0.0, b=1.0):
    return a if v < a else b if v > b else v


def sstep(a, b, v):
    t = clamp((v - a) / (b - a)) if b != a else (1.0 if v >= a else 0.0)
    return t * t * (3 - 2 * t)


def lerp(a, b, t):
    return a + (b - a) * t


def gauss(dx, dy, sx, sy):
    return math.exp(-(dx * dx) / (2 * sx * sx) - (dy * dy) / (2 * sy * sy))


def hexrgb(h):
    """sRGB hex → linear floats (glTF vertex colours are linear)."""
    def lin(c):
        c /= 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin((h >> 16) & 255), lin((h >> 8) & 255), lin(h & 255))


def mixhex(a, b, k):
    ch = lambda s: round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k)
    return (ch(16) << 16) | (ch(8) << 8) | ch(0)


def fhash(i, salt=0):
    h = (i * 2654435761 + salt * 40503) & 0xFFFFFFFF
    h ^= h >> 15
    h = (h * 2246822519) & 0xFFFFFFFF
    h ^= h >> 13
    return (h & 0xFFFF) / 65535.0


# ── The mesh being built ──────────────────────────────────────────────────────────────────────────────────────────────
class Body:
    def __init__(self):
        self.v = []   # figure-space points
        self.f = []   # vertex index tuples
        self.c = []   # one hex colour per face
        self.w = []   # one {joint: weight} per vertex
        self.uv = []  # one list of corner UVs per face

    def add(self, verts, faces, color, weight, uv=None):
        """color(face_centre, face_index_in_part) → hex; weight(point) → {joint: w}; uv(centre, points) → corner UVs."""
        base = len(self.v)
        self.v.extend(verts)
        self.w.extend(weight(p) for p in verts)
        for i, fc in enumerate(faces):
            pts = [verts[k] for k in fc]
            cen = tuple(sum(p[a] for p in pts) / len(pts) for a in range(3))
            self.f.append(tuple(base + k for k in fc))
            self.c.append(color(cen, i))
            self.uv.append(uv(cen, pts) if uv else [WHITE_UV] * len(fc))


def ring_faces(nr, n, closed=True, cap0=False, cap1=False, first=0):
    """Quads between nr rings of n points (row-major), optional fan caps (centre vertices appended after the rings)."""
    fs = []
    m = n if closed else n - 1
    for r in range(nr - 1):
        for i in range(m):
            a, b = first + r * n + i, first + r * n + (i + 1) % n
            fs.append((a, b, b + n, a + n))
    extra = []
    if cap0:
        extra.append(("c0", [first + i for i in range(n)]))
    if cap1:
        extra.append(("c1", [first + (nr - 1) * n + i for i in range(n)]))
    return fs, extra


def loft(rings, n, cap0=False, cap1=False, closed=True):
    """rings: list of lists of n points. Returns verts, faces (caps as fans round each end ring's centre)."""
    verts = [p for r in rings for p in r]
    faces, _ = ring_faces(len(rings), n, closed)
    if cap0 or cap1:
        for end, r0 in ((cap0, 0), (cap1, len(rings) - 1)):
            if not end:
                continue
            ring = rings[r0]
            c = tuple(sum(p[a] for p in ring) / n for a in range(3))
            ci = len(verts)
            verts.append(c)
            for i in range(n):
                a, b = r0 * n + i, r0 * n + (i + 1) % n
                faces.append((a, b, ci) if r0 else (b, a, ci))
    return verts, faces


def ellipse_ring(cx, y, cz, rx, rz, n, p=2.0, a0=0.0, rfun=None):
    out = []
    for i in range(n):
        a = a0 + TAU * i / n  # a = 0 → +X; π/2 → +Z (front)
        c, s = math.cos(a), math.sin(a)
        ex = math.copysign(abs(c) ** (2 / p), c)
        ez = math.copysign(abs(s) ** (2 / p), s)
        k = rfun(a) if rfun else 1.0
        out.append((cx + rx * ex * k, y, cz + rz * ez * k))
    return out


def ellipsoid(cx, cy, cz, rx, ry, rz, nu=16, nv=10, fy=None):
    verts, faces = [], []
    for j in range(1, nv):
        v = math.pi * j / nv
        for i in range(nu):
            u = TAU * i / nu
            x, y, z = math.sin(v) * math.cos(u), math.cos(v), math.sin(v) * math.sin(u)
            p = (cx + rx * x, cy + ry * y, cz + rz * z)
            verts.append(fy(p) if fy else p)
    top, bot = len(verts), len(verts) + 1
    verts.append((cx, cy + ry, cz) if not fy else fy((cx, cy + ry, cz)))
    verts.append((cx, cy - ry, cz) if not fy else fy((cx, cy - ry, cz)))
    for j in range(nv - 2):
        for i in range(nu):
            a, b = j * nu + i, j * nu + (i + 1) % nu
            faces.append((a, a + nu, b + nu, b))
    for i in range(nu):
        faces.append((top, i, (i + 1) % nu))
        last = (nv - 2) * nu
        faces.append((bot, last + (i + 1) % nu, last + i))
    return verts, faces


def torus(center, R, r, nu=16, nv=5, tilt=0.0, sx=1.0, sz=1.0):
    cx, cy, cz = center
    verts, faces = [], []
    for i in range(nu):
        u = TAU * i / nu
        for j in range(nv):
            v = TAU * j / nv
            x = (R + r * math.cos(v)) * math.cos(u) * sx
            z = (R + r * math.cos(v)) * math.sin(u) * sz
            y = r * math.sin(v)
            # tilt about X (the front drops for tilt > 0)
            y2 = y * math.cos(tilt) - z * math.sin(tilt)
            z2 = y * math.sin(tilt) + z * math.cos(tilt)
            verts.append((cx + x, cy + y2, cz + z2))
    for i in range(nu):
        for j in range(nv):
            a = i * nv + j
            b = ((i + 1) % nu) * nv + j
            c = ((i + 1) % nu) * nv + (j + 1) % nv
            d = i * nv + (j + 1) % nv
            faces.append((a, b, c, d))
    return verts, faces


def tube(points, radius, n=6):
    """A thin tube along a polyline (brows, temples, straps)."""
    rings = []
    for i, p in enumerate(points):
        q0 = points[max(i - 1, 0)]
        q1 = points[min(i + 1, len(points) - 1)]
        t = Vector((q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2])).normalized()
        up = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))
        a = t.cross(up).normalized()
        b = t.cross(a).normalized()
        r = radius(i / max(len(points) - 1, 1)) if callable(radius) else radius
        rings.append([tuple(Vector(p) + (a * math.cos(TAU * k / n) + b * math.sin(TAU * k / n)) * r) for k in range(n)])
    return loft(rings, n, cap0=True, cap1=True)


# ── The face's texture (one small atlas per person) ──────────────────────────────────────────────────────────────────
# u 0–0.75, v 0.25–1: the face seen from the front (head-local x ±FX, y FY0…FY1); u 0.75–1, v 0.75–1: the iris;
# u 0.75–1, v 0.5–0.75: plain skin; u 0.75–1, v 0.25–0.5: white (the rest of the body takes its colour from the vertices).
TEX = 512
FX, FY0, FY1 = 0.105, -0.14, 0.07
WHITE_UV = (0.875, 0.375)
SKIN_UV = (0.875, 0.625)


def face_uv(x, y):
    return (clamp((x + FX) / (2 * FX)) * 0.75, 0.25 + clamp((y - FY0) / (FY1 - FY0)) * 0.75)


def paint_face(P, head, skin, eyes):
    """The face's skin, lips, teeth, blush, stubble and lines; the iris and pupil. sRGB floats, rows from the bottom."""
    import numpy as np
    S = TEX
    img = np.ones((S, S, 4), dtype=np.float32)
    rgb = lambda h: np.array([((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255], dtype=np.float32)
    sk = rgb(skin)
    img[:, :, :3] = sk
    img[int(S * 0.25):int(S * 0.5), int(S * 0.75):, :3] = 1.0  # white
    hs = head.hs
    # face region
    n = int(S * 0.75)
    xs = np.linspace(-FX, FX, n)[None, :] / hs
    ys = np.linspace(FY0, FY1, n)[:, None] / hs
    X, Y = np.broadcast_arrays(xs, ys)
    X, Y = X.copy(), Y.copy()
    col = np.broadcast_to(sk, (n, n, 3)).copy()

    def over(mask, c, k=1.0):
        m = np.clip(mask, 0, 1)[..., None] * k
        col[:] = col * (1 - m) + rgb(c) * m

    def soft(d, w=0.0012):
        return np.clip(0.5 - d / w, 0, 1)

    my = head.mouth_y()
    smile = P.get("smile", 0.0)
    fem = P.get("fem", False)
    lw = 0.023 * (1 + 0.22 * smile) * P.get("mouthW", 1.0)
    lip = P.get("lips", 1.0)
    lipc = P.get("lipColor", mixhex(skin, 0xa0504a, 0.5 if fem else 0.32))
    stub = P.get("stubble")
    if stub is not None:
        rng = np.random.default_rng(7)
        noise = rng.random((n, n)) * 0.5 + 0.5
        top = my + 0.02 + 0.03 * np.clip((np.abs(X) - 0.03) / 0.05, 0, 1)
        mask = np.clip((top - Y) / 0.012, 0, 1)
        lipzone = np.clip(1 - (((X) / 0.03) ** 2 + ((Y - my) / 0.011) ** 2), 0, 1)
        over(mask * (1 - lipzone) * noise, stub, 0.45)
    if P.get("blush", 0.25 if fem else 0.08) > 0:
        for s in (1, -1):
            g = np.exp(-((X - s * 0.05) ** 2) / (2 * 0.014 ** 2) - ((Y + 0.022) ** 2) / (2 * 0.011 ** 2))
            over(g, 0xd0606a, P.get("blush", 0.25 if fem else 0.08))
    age = P.get("age", 0.0)
    if age > 0:
        for s in (1, -1):
            # from the nose's wing to the mouth's corner; under the eyes
            t = np.clip((my + 0.035 - Y) / 0.045, 0, 1)
            xl = s * (0.02 + 0.012 * t)
            line = soft(np.abs(X - xl) - 0.0006, 0.0015) * ((Y < my + 0.035) & (Y > my - 0.01))
            over(line, mixhex(skin, 0x5a3020, 0.5), 0.35 * age)
            arc = soft(np.abs(np.hypot((X - s * 0.034) / 1.4, (Y - 0.0) * 1.0) - 0.012) - 0.0006, 0.0015) * (Y < 0.004)
            over(arc, mixhex(skin, 0x5a3020, 0.5), 0.25 * age)
    # the nostrils
    tip = 0.03 - 0.064 * P.get("noseLen", 1.0)
    for s in (1, -1):
        e = ((X - s * 0.0065 * P.get("noseW", 1.0)) / 0.0034) ** 2 + ((Y - (tip - 0.002)) / 0.0018) ** 2
        over(soft(e - 1.0, 0.6), mixhex(skin, 0x2a1410, 0.55), 0.7)
    # the lips: the mouth's line curves up at the corners with the smile; cupid's bow on top
    q = np.clip(np.abs(X) / lw, 0, 1)
    inside_x = np.abs(X) < lw
    yc = my + 0.0075 * smile * q ** 2
    hu = (0.0062 * lip) * np.sqrt(np.clip(1 - q ** 2, 0, 1)) * (1 - 0.25 * np.exp(-(X / 0.004) ** 2)) * (1 - 0.3 * smile)
    hl = (0.0075 * lip) * np.sqrt(np.clip(1 - q ** 2, 0, 1)) * (1 - 0.2 * smile)
    gap = (0.0045 * smile if smile > 0.55 else 0.0) * np.sqrt(np.clip(1 - (np.abs(X) / (lw * 0.92)) ** 2, 0, 1))
    up_d = np.maximum(Y - (yc + gap * 0.4 + hu), (yc + gap * 0.4) - Y)
    lo_d = np.maximum((yc - gap - hl) - Y, Y - (yc - gap))
    over(soft(up_d, 0.0012) * inside_x, lipc)
    over(soft(lo_d, 0.0012) * inside_x, mixhex(lipc, 0xffffff, 0.08))
    if smile > 0.55:
        mouth = soft(np.maximum(Y - (yc + gap * 0.4), (yc - gap) - Y), 0.0008) * (np.abs(X) < lw * 0.92)
        over(mouth, 0x4a1c1c)
        teeth = soft(np.maximum(Y - (yc + gap * 0.4), (yc - gap * 0.35) - Y), 0.0008) * (np.abs(X) < lw * 0.8)
        over(teeth, 0xf4efe6)
    else:
        line = soft(np.abs(Y - yc) - 0.0004, 0.001) * inside_x
        over(line, mixhex(lipc, 0x3a1010, 0.55), 0.8)
    # the mouth's corners
    for s in (1, -1):
        g = np.exp(-((X - s * lw) ** 2) / (2 * 0.0018 ** 2) - ((Y - (my + 0.0075 * smile)) ** 2) / (2 * 0.0015 ** 2))
        over(g, mixhex(skin, 0x5a2a20, 0.5), 0.5)
    # skin: a little tone variation; shade in the sockets and under the nose; the lid's crease
    rng = np.random.default_rng(11)
    low = rng.random((n // 16 + 2, n // 16 + 2))
    from numpy import kron
    tone = kron(low, np.ones((16, 16)))[:n, :n]
    col *= (0.985 + 0.03 * tone)[..., None]
    e_x = P.get("eyeX", 0.034)
    for s in (1, -1):
        sock = np.exp(-((X - s * e_x) ** 2) / (2 * 0.016 ** 2) - ((Y - 0.016) ** 2) / (2 * 0.011 ** 2))
        over(sock, mixhex(skin, 0x4a2a24, 0.5), 0.22)
        crease = soft(np.abs(np.hypot((X - s * e_x) / 1.25, (Y - 0.0125) * 1.0) - 0.0175) - 0.0005, 0.0016) * (Y > 0.018)
        over(crease, mixhex(skin, 0x3a2018, 0.55), 0.45)
    under = np.exp(-(X ** 2) / (2 * 0.012 ** 2) - ((Y - (tip - 0.009)) ** 2) / (2 * 0.004 ** 2))
    over(under, mixhex(skin, 0x4a2a24, 0.5), 0.25)
    if smile > 0.3:
        for s in (1, -1):
            # the smile's fold from the nose's wing past the mouth's corner
            t = np.clip((tip - 0.004 - Y) / 0.035, 0, 1)
            xl = s * (0.02 + 0.016 * t + 0.004 * t * t)
            fold = soft(np.abs(X - xl) - 0.0008, 0.003) * ((Y < tip - 0.004) & (Y > my - 0.012)) * (np.abs(X) < 0.045)
            over(fold, mixhex(skin, 0x5a3024, 0.5), 0.3 * smile)
    # the brows, hair by hair
    if not P.get("browTube"):
        bt = P.get("browThick", 1.0)
        arch = P.get("browArch", 1.0)
        bc = P.get("browColor", 0x2a1c14)
        bcol = rgb(bc)
        for s in (1, -1):
            ts = np.linspace(0, 1, 40)
            bx = s * (0.011 + (0.056 - 0.011) * ts)
            by = 0.033 + 0.006 * arch * np.sin(np.pi * (0.15 + 0.85 * ts)) - 0.006 * ts * ts + P.get("browY", 0.0)
            th = 0.0032 * bt * (1.0 - 0.55 * ts)
            d = np.sqrt((X[..., None] - bx) ** 2 + (Y[..., None] - by) ** 2) - th
            k = np.argmin(d, axis=-1)
            dm = np.take_along_axis(d, k[..., None], -1)[..., 0]
            tt = ts[k]
            # hairs: thin strokes slanting outwards along the brow
            hair_n = np.random.default_rng(5 + s).random((n, n))
            stroke = 0.6 + 0.4 * hair_n
            a = soft(dm, 0.0016) * np.clip(stroke, 0, 1) * (0.75 + 0.25 * (1 - tt))
            m_ = np.clip(a, 0, 1)[..., None]
            col[:] = col * (1 - m_) + bcol * m_
    # the lips' light: darker upper lip, a highlight on the lower
    hlip = np.exp(-(X ** 2) / (2 * (lw * 0.4) ** 2) - ((Y - (yc - gap - hl * 0.45)) ** 2) / (2 * 0.0018 ** 2)) * inside_x
    over(hlip, mixhex(lipc, 0xffffff, 0.45), 0.35)
    img[int(S * 0.25):, :n, :3] = col
    # the iris
    m = S // 4
    cx = cy = m / 2
    yy, xx = np.mgrid[0:m, 0:m]
    r = np.hypot(xx - cx, yy - cy) / (m / 2)  # 1 = the ball's rim in the front projection
    ic = rgb(eyes)
    iris = np.ones((m, m, 3), dtype=np.float32)
    ring = np.clip((r - 0.33) / 0.25, 0, 1)
    shade = ic * (1.15 - 0.45 * ring[..., None])
    a_iris = np.clip((0.56 - r) / 0.02, 0, 1)[..., None]
    iris = iris * (1 - a_iris) + shade * a_iris
    rim = np.clip(1 - np.abs(r - 0.55) / 0.035, 0, 1)[..., None]
    iris = iris * (1 - rim * 0.6) + np.array([0.08, 0.06, 0.05]) * rim * 0.6
    a_pup = np.clip((0.25 - r) / 0.02, 0, 1)[..., None]
    iris = iris * (1 - a_pup) + np.array([0.03, 0.03, 0.03]) * a_pup
    hl_ = np.clip(1 - np.hypot(xx - cx - m * 0.09, yy - cy - m * 0.1) / (m * 0.05), 0, 1)[..., None]
    iris = iris * (1 - hl_) + hl_
    img[S - m:, S - m:, :3] = iris
    return img


# ── Weights ───────────────────────────────────────────────────────────────────────────────────────────────────────────
def chain(t, spans, bw):
    """t along a limb; spans [(joint, t0, t1)] in order; linear blend of width bw at each inner knot."""
    for i, (j, t0, t1) in enumerate(spans):
        lo, hi = min(t0, t1), max(t0, t1)
        if lo <= t <= hi or (i == 0 and t > hi and t0 > t1) or (i == len(spans) - 1):
            pass
    # find the span containing t (spans run downward: t0 > t1)
    w = {}
    for i, (j, t0, t1) in enumerate(spans):
        if t <= t0 + (1e9 if i == 0 else 0) and t >= t1 - (1e9 if i == len(spans) - 1 else 0):
            w = {j: 1.0}
            # blend with the neighbour across the nearer knot
            if i > 0 and t > t0 - bw:
                k = clamp(0.5 + (t - t0) / (2 * bw))
                w = {j: 1 - k, spans[i - 1][0]: k}
            elif i < len(spans) - 1 and t < t1 + bw:
                k = clamp(0.5 - (t - t1) / (2 * bw))
                w = {j: 1 - k, spans[i + 1][0]: k}
            break
    return w


def w_torso(p):
    x, y, z = p
    if y >= 1.53:
        return {"Head": 1.0}
    if y >= 1.47:
        k = sstep(1.47, 1.53, y)
        base = {"Neck": 1 - k * 0.6, "Head": k * 0.6} if y > 1.5 else {"Chest": 1 - sstep(1.45, 1.5, y), "Neck": sstep(1.45, 1.5, y)}
        return base
    w = chain(y, [("Chest", 1.5, 1.24), ("Back", 1.24, 0.95), ("Hips", 0.95, 0.0)], 0.05)
    # the shoulders follow the scapulae, the hip sides the thighs a little
    side = "Left" if x > 0 else "Right"
    if y > 1.36 and abs(x) > 0.13:
        k = sstep(0.13, 0.2, abs(x)) * sstep(1.36, 1.44, y) * 0.6
        w = {j: v * (1 - k) for j, v in w.items()}
        w[f"Scapula{side}"] = w.get(f"Scapula{side}", 0) + k
    if y < 0.93 and abs(x) > 0.03:
        k = sstep(0.93, 0.8, y) * sstep(0.03, 0.12, abs(x)) * 0.55
        w = {j: v * (1 - k) for j, v in w.items()}
        w[f"Thigh{side}"] = w.get(f"Thigh{side}", 0) + k
    return w


def w_arm(side):
    def f(p):
        y = p[1]
        w = chain(y, [(f"Shoulder{side}", 1.6, 1.17), (f"Forearm{side}", 1.17, 0.89), (f"Hand{side}", 0.89, 0.0)], 0.035)
        if y > 1.43:
            k = sstep(1.43, 1.53, y) * 0.5
            w = {j: v * (1 - k) for j, v in w.items()}
            w[f"Scapula{side}"] = k
        return w
    return f


def w_leg(side):
    def f(p):
        y = p[1]
        w = chain(y, [(f"Thigh{side}", 1.2, 0.45), (f"Shin{side}", 0.45, 0.05), (f"Foot{side}", 0.05, -1)], 0.04)
        if y > 0.86:
            k = sstep(0.86, 0.98, y) * 0.6
            w = {j: v * (1 - k) for j, v in w.items()}
            w["Hips"] = k
        return w
    return f


def w_rigid(j):
    return lambda p: {j: 1.0}


def w_hair(p):
    # long hair: the head above the chin, the chest below the shoulders
    y = p[1]
    k = sstep(1.56, 1.44, y)
    return {"Head": 1 - k, "Chest": k} if k > 0 else {"Head": 1.0}


def w_skirt(p):
    x, y, z = p
    depth = sstep(0.93, 0.45, y)
    side = "Left" if x > 0 else "Right"
    k = depth * sstep(0.0, 0.12, abs(x)) * 0.5
    return {"Hips": 1 - k, f"Thigh{side}": k} if k > 0 else {"Hips": 1.0}


# ── The head ──────────────────────────────────────────────────────────────────────────────────────────────────────────
class Head:
    """The skull and face as a function of the direction from the head's centre (head-local metres)."""

    def __init__(self, P):
        self.P = P
        self.hs = P.get("headScale", 1.0)
        self.A = 0.093 * P.get("hw", 1.0)
        self.B = 0.123 * P.get("hh", 1.0)
        self.C = 0.108

    def base(self, ux, uy, uz, features=True):
        P = self.P
        A, B, C = self.A, self.B, self.C
        x, y, z = ux * A, uy * B, uz * C
        if uz < 0:
            z *= 1.06  # the skull reaches further back than the face forward
            if uy < -0.25:
                z *= lerp(1.0, 0.72, sstep(-0.25, -0.9, uy))  # under the skull: the neck shows
        if uy > 0.2:
            x *= 1.0 + 0.04 * sstep(0.2, 0.7, uy) * (1 - abs(uy))
        # the lower face narrows to the jaw and chin (jaw 0,66 narrow … 0,92 wide)
        t = sstep(-0.15, -1.0, uy)
        jaw = P.get("jaw", 0.8)
        x *= lerp(1.0, 0.6 + 0.55 * (jaw - 0.66), t ** 1.7) if uz > -0.2 else lerp(1.0, 0.85, t)
        if uz > 0:
            z -= 0.016 * uz ** 4 * (1 - 0.6 * abs(uy))  # a flatter face
            z += 0.012 * t * uz ** 2 * P.get("chinOut", 1.0)  # the chin forward
            y -= 0.006 * t * uz * P.get("chinLen", 1.0)
        if not features or uz <= 0.15:
            return [x * self.hs, y * self.hs, z * self.hs]
        fm = sstep(0.15, 0.55, uz)  # features only on the front
        dz = 0.0
        e = P.get("eyeX", 0.034)
        for s in (1, -1):
            dz -= 0.010 * gauss(x - s * e, y - 0.012, 0.016, 0.010)                          # eye socket
            dz += 0.005 * P.get("brow", 1.0) * gauss(x - s * e, y - 0.036, 0.022, 0.006)        # brow ridge
            sm = P.get("smile", 0.0)
            dz += 0.007 * P.get("cheek", 1.0) * gauss(x - s * 0.05, y + 0.016, 0.02, 0.016)     # cheekbone
            dz += 0.006 * sm * P.get("cheekRaise", 0.8) * gauss(x - s * 0.042, y + 0.036, 0.016, 0.014)  # the smile's cheeks
            dz -= 0.004 * sm * gauss(x - s * 0.03, y - (0.03 - 0.064 * P.get("noseLen", 1.0) - 0.022), 0.005, 0.006)  # its corners
            dz += 0.007 * gauss(x - s * 0.014, y + 0.037, 0.007, 0.006) * P.get("noseW", 1.0)   # nostril wing
        # the nose: bridge to tip, its width and length
        nl = P.get("noseLen", 1.0)
        top, tip = 0.03, 0.03 - 0.064 * nl
        if tip - 0.02 < y < top + 0.01:
            k = clamp((top - y) / (top - tip))
            amp = (0.005 + (0.028 * P.get("noseP", 1.0) - 0.005) * k ** 1.6) * (sstep(tip - 0.013, tip - 0.001, y))
            wid = (0.0068 + 0.0055 * P.get("noseW", 1.0) * k)
            dz += amp * math.exp(-x * x / (2 * wid * wid))
        dz += 0.004 * P.get("noseP", 1.0) * gauss(x, y - tip, 0.0075 * P.get("noseW", 1.0), 0.006)  # the round tip
        dz += 0.006 * gauss(x, y - 0.065, 0.04, 0.025)  # the forehead's fullness
        # the lips and chin
        lip = P.get("lips", 1.0)
        mouth = tip - 0.025
        dz += 0.006 * lip * gauss(x, y - (mouth + 0.006), 0.021, 0.0055)
        dz += 0.006 * lip * gauss(x, y - (mouth - 0.008), 0.018, 0.006)
        dz += 0.012 * P.get("chin", 1.0) * gauss(x, y - (mouth - 0.04), 0.022, 0.014)
        z += dz * fm
        return [x * self.hs, y * self.hs, z * self.hs]

    def mouth_y(self):
        return (0.03 - 0.064 * self.P.get("noseLen", 1.0)) - 0.025

    def build(self, body, skin, eyes, hair_hex, brow_hex):
        P = self.P
        nu, nv = P.get("headRes", (52, 40))
        verts, dirs = [], []
        for j in range(1, nv):
            v = math.pi * j / nv
            for i in range(nu):
                u = TAU * i / nu
                ux, uy, uz = math.sin(v) * math.sin(u), math.cos(v), math.sin(v) * math.cos(u)
                verts.append(self.base(ux, uy, uz))
                dirs.append((ux, uy, uz))
        top, bot = len(verts), len(verts) + 1
        verts.append(self.base(0, 1, 0))
        verts.append(self.base(0, -1, 0))
        faces = []
        for j in range(nv - 2):
            for i in range(nu):
                a, b = j * nu + i, j * nu + (i + 1) % nu
                faces.append((a, b, b + nu, a + nu))
        for i in range(nu):
            faces.append((top, (i + 1) % nu, i))
            last = (nv - 2) * nu
            faces.append((bot, last + i, last + (i + 1) % nu))
        self.verts_local = verts
        hs = self.hs
        my = self.mouth_y() * hs
        lipc = P.get("lipColor", mixhex(skin, 0xa0504a, 0.5 if P.get("fem") else 0.3))
        smile = P.get("smile", 0.0)
        lipw = 0.022 * hs * (1 + 0.25 * smile)
        stub = P.get("stubble")
        blush = P.get("blush", 0.25 if P.get("fem") else 0.0)
        age = P.get("age", 0.0)

        def col(c, i):
            x, y, z = c[0] - HEAD_C[0], c[1] - HEAD_C[1], c[2] - HEAD_C[2]
            if z > 0.04 * hs:
                # the mouth: a smile curves up; an open smile shows the teeth
                yc = my + 0.007 * hs * smile * (x / lipw) ** 2
                inside = abs(x) < lipw * (1 - ((y - yc) / (0.012 * hs)) ** 2) ** 0.5 if abs(y - yc) < 0.012 * hs else False
                if inside:
                    if smile > 0.6 and abs(y - yc - 0.001) < 0.0042 * hs and abs(x) < lipw * 0.82:
                        return 0xf2eee6
                    if smile > 0.6 and abs(y - yc - 0.001) < 0.0055 * hs and abs(x) < lipw * 0.86:
                        return 0x5a2a28
                    return lipc
                if stub is not None and y < my + 0.014 * hs and y > my - 0.06 * hs:
                    return mixhex(skin, stub, 0.45)
                if age > 0 and abs(abs(x) - (0.026 * hs + (my - y) * 0.3)) < 0.0025 and my - 0.005 < y < my + 0.03:
                    return mixhex(skin, 0x6a4030, 0.18 * age)  # the lines from the nose to the mouth
                if blush > 0:
                    for s in (1, -1):
                        if gauss(x - s * 0.048 * hs, y + 0.03 * hs, 0.014, 0.01) > 0.5:
                            return mixhex(skin, 0xd06070, blush * 0.35)
            elif stub is not None and z > -0.02 and y < my - 0.01 * hs:
                return mixhex(skin, stub, 0.45)
            return skin

        H = HEAD_C

        def huv(cen, pts):
            if cen[2] - H[2] > 0.0:
                return [face_uv(p[0] - H[0], p[1] - H[1]) for p in pts]
            return [SKIN_UV] * len(pts)
        body.add([(H[0] + p[0], H[1] + p[1], H[2] + p[2]) for p in verts], faces, lambda c, i: 0xffffff, w_rigid("Head"), huv)
        # ears
        for s in (1, -1):
            ex = s * self.A * 0.97 * hs
            ev, ef = ellipsoid(H[0] + ex, H[1] - 0.008 * hs, H[2] - 0.012, 0.011 * hs, 0.03 * hs, 0.019 * hs, 10, 7)
            body.add(ev, ef, lambda c, i: skin, w_rigid("Head"))
            if P.get("earring"):
                rv, rf = ellipsoid(H[0] + ex + s * 0.004, H[1] - 0.045 * hs, H[2] - 0.006, 0.004, 0.004 + 0.008 * P.get("earringLen", 0), 0.004, 8, 5)
                body.add(rv, rf, lambda c, i: P.get("earringColor", 0xd8d0c0), w_rigid("Head"))
        self.eyes(body, skin, eyes, brow_hex)

    def surface_z(self, x, y):
        """The face's depth at (x, y) head-local (the front-most vertex near it)."""
        best = None
        for p in self.verts_local:
            if p[2] > 0 and abs(p[0] - x) < 0.007 and abs(p[1] - y) < 0.007:
                best = p[2] if best is None else max(best, p[2])
        return best if best is not None else self.C

    def eyes(self, body, skin, eyes, brow_hex):
        P = self.P
        hs = self.hs
        H = HEAD_C
        e = P.get("eyeX", 0.034) * hs
        ey = 0.012 * hs
        er = 0.0135 * hs * P.get("eyeSize", 1.0)
        opn = P.get("eyeOpen", 0.75)
        lid = mixhex(skin, 0x6a4636, 0.12)
        lash = P.get("lash", 0x1a1412 if P.get("fem") else None)
        for s in (1, -1):
            zs = self.surface_z(s * e, ey)
            cz = zs - er * 0.55
            cx, cy = s * e, ey
            # the eyeball: white, the iris in its colour, the pupil
            def eyecol(c, i, cx=cx, cy=cy, cz=cz):
                dx, dy, dz = c[0] - H[0] - cx, c[1] - H[1] - cy, c[2] - H[2] - cz
                if dz > 0:
                    look = P.get("look", 0.0) * er * s
                    rr = ((dx - look) ** 2 + dy * dy) ** 0.5
                    if rr < er * 0.26:
                        return 0x0c0a0a
                    if rr < er * 0.58:
                        return eyes
                return 0xf4f1ec
            v, f = ellipsoid(H[0] + cx, H[1] + cy, H[2] + cz, er, er, er, 20, 14)

            def euv(cen, pts, cx=cx, cy=cy, cz=cz):
                if cen[2] - H[2] - cz > 0:
                    lk = P.get("look", 0.0) * s * 0.3
                    return [(0.875 + clamp(((p[0] - H[0] - cx) / er - lk) * 0.125, -0.124, 0.124), 0.875 + clamp((p[1] - H[1] - cy) / er * 0.125, -0.124, 0.124)) for p in pts]
                return [WHITE_UV] * len(pts)
            body.add(v, f, lambda c, i: 0xf4f1ec, w_rigid("Head"), euv)
            # the lids: an almond opening (upper and lower edges meet at the corners, the outer corner tilted), the
            # upper lid's rim rolling onto the ball, the lower lid raised by a smile; lashes along the upper edge
            smile = P.get("smile", 0.0)
            cut_up = lerp(0.2, 0.85, opn)
            cut_lo = lerp(0.72, 0.3, clamp(smile * P.get("cheekRaise", 0.8)))
            tilt = P.get("tilt", 0.12)
            n, m = 18, 7
            B0 = 1.32

            def edge(bb, up):
                k = max(1 - (bb / B0) ** 2, 0.0) ** 0.55
                inner = -s * bb  # > 0 towards the nose
                y = (cut_up * k if up else -cut_lo * k) + tilt * (-inner) / B0 * 0.5
                return clamp(y, -0.98, 0.98)
            for up in (True, False):
                lv, lf = [], []
                for j in range(m + 2):
                    for i in range(n + 1):
                        bb = lerp(-B0, B0, i / n)
                        ye = edge(bb, up)
                        a_end = math.asin(ye)
                        a0 = (math.pi / 2 + 0.25) if up else -(math.pi / 2 + 0.25)
                        if j <= m:
                            aa = lerp(a0, a_end, j / m)
                            r = er * (1.13 if j < m else 1.08)
                        else:
                            aa = a_end + (-0.12 if up else 0.12)
                            r = er * 1.01  # the rim rolls onto the ball
                        lx = math.cos(aa) * math.sin(bb)
                        lz = math.cos(aa) * math.cos(bb)
                        ly = math.sin(aa)
                        lv.append((H[0] + cx + lx * r * 1.04, H[1] + cy + ly * r, H[2] + cz + lz * r))
                for j in range(m + 1):
                    for i in range(n):
                        q = j * (n + 1) + i
                        lf.append((q, q + 1, q + n + 2, q + n + 1) if up else (q, q + n + 1, q + n + 2, q + 1))
                rim_from = m * n
                body.add(lv, lf, lambda c, i, rf=rim_from: (mixhex(lid, 0x5a2a28, 0.35) if i >= rf else lid), w_rigid("Head"))
                if up and lash is not None:
                    # the lashes: a fringe out and up from the edge, longer in the middle and to the outer corner
                    fv, ff = [], []
                    for i in range(n + 1):
                        bb = lerp(-B0, B0, i / n)
                        aa = math.asin(edge(bb, True))
                        base_p = Vector((math.cos(aa) * math.sin(bb) * 1.04, math.sin(aa), math.cos(aa) * math.cos(bb))) * er * 1.1
                        out = Vector((math.sin(bb) * 0.6, 0.9, math.cos(bb) * 0.9)).normalized()
                        ln = er * P.get("lashLen", 0.3) * (0.35 + 0.65 * math.sin(math.pi * i / n) ** 0.5) * (1.15 if -s * bb < 0 else 1.0)
                        for k_, d in ((0, 0.0), (1, ln)):
                            q = base_p + out * d
                            fv.append((H[0] + cx + q.x, H[1] + cy + q.y, H[2] + cz + q.z))
                    for i in range(n):
                        q = i * 2
                        ff.append((q, q + 2, q + 3, q + 1))
                    body.add(fv, ff, lambda c, i: mixhex(lash, lid, 0.25), w_rigid("Head"))
            if P.get("browTube"):
                bt = P.get("browThick", 1.0)
                arch = P.get("browArch", 1.0)
                pts = []
                for k in range(8):
                    t = k / 7
                    bx = s * lerp(0.011, 0.056, t) * hs
                    by = (0.033 + 0.006 * arch * math.sin(math.pi * lerp(0.15, 1.0, t)) - 0.006 * t * t + P.get("browY", 0.0)) * hs
                    bz = self.surface_z(bx, by) + 0.002
                    pts.append((H[0] + bx, H[1] + by, H[2] + bz))
                radius = lambda t, bt=bt: 0.0032 * bt * hs * (1.0 - 0.55 * t)
                bv, bf = tube(pts, radius, 6)
                body.add(bv, bf, lambda c, i: brow_hex, w_rigid("Head"))


# ── Hair ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
def hairline(theta, bangs):
    """The hairline's height (head-local uy) round the head: theta 0 = front, ±π = back."""
    a = abs(theta)
    pts = [(0.0, 0.6 if not bangs else 0.3), (0.45, 0.52 if not bangs else 0.32), (0.95, 0.3), (1.3, 0.05), (1.45, -0.12), (1.62, -0.05), (2.1, -0.45), (math.pi, -0.6)]
    for (a0, h0), (a1, h1) in zip(pts, pts[1:]):
        if a <= a1:
            return lerp(h0, h1, (a - a0) / (a1 - a0))
    return pts[-1][1]


def strand(h, i):
    """A strand's shade: hair is never one flat colour."""
    k = fhash(i % 52, 3)
    return mixhex(h, 0xffffff, 0.07 * k) if k > 0.5 else mixhex(h, 0x000000, 0.12 * (0.5 - k) * 2)


def build_hair(body, head, P, hair_hex):
    hair_c = hair_hex
    style = P.get("hair", "corto")
    if style == "rapado" or style == "turbante":
        if style == "rapado":
            pass
    hs = head.hs
    H = HEAD_C
    bangs = P.get("bangs", False)
    vol = P.get("vol", 0.0)
    curl = style == "rizado"
    wave = style in ("largo-ondulado",) or P.get("wavy", False)
    fade = style == "degradado"
    thick = {"corto": 0.009, "rizado": 0.018, "degradado": 0.006, "mono": 0.006, "coleta": 0.006}.get(style, 0.008)
    tips = P.get("tips")  # bleached tips (Goluis)
    nu, nv = 52, 18
    verts = []
    for j in range(nv + 1):
        for i in range(nu):
            theta = math.pi * (2 * i / nu - 1)  # -π … π, 0 = front
            hl = 0.2 if style == "turbante" else hairline(theta, bangs)
            f = j / nv
            uy = lerp(1.0, hl, f ** 0.9)
            rr = math.sqrt(max(1 - uy * uy, 0.0))
            ux, uz = rr * math.sin(theta), rr * math.cos(theta)
            t = thick
            if fade:
                t = lerp(0.002, 0.012, sstep(0.25, 0.85, uy))
            t += vol * (0.012 * sstep(0.2, 0.9, uy) + 0.03 * sstep(0.35, 0.85, uy) * sstep(-0.1, 0.7, uz))  # volume; a quiff forward
            if curl:
                t += 0.008 * abs(math.sin(ux * 23) * math.sin(uy * 21 + 1) * math.sin(uz * 19 + 2))
            if wave:
                t += 0.004 * math.sin(theta * 9 + uy * 6)
            if bangs and uz > 0.4:
                t += 0.004
            t *= lerp(1.0, 0.35, sstep(0.8, 1.0, f))  # thins to the hairline
            b = head.base(ux, uy, uz, features=False)
            nrm = Vector((ux / head.A, uy / head.B, uz / head.C)).normalized()
            p = Vector(b) + nrm * (t + 0.0015)
            verts.append((H[0] + p.x, H[1] + p.y, H[2] + p.z))
    faces = []
    for j in range(nv):
        for i in range(nu):
            a_, b_ = j * nu + i, j * nu + (i + 1) % nu
            faces.append((a_, a_ + nu, b_ + nu, b_))
    # tuck the edge under: one more row just inside the scalp
    e0 = len(verts)
    for i in range(nu):
        q = Vector(verts[nv * nu + i]) - Vector(H)
        verts.append(tuple(Vector(H) + q * 0.97))
    for i in range(nu):
        a_, b_ = nv * nu + i, nv * nu + (i + 1) % nu
        faces.append((a_, e0 + i, e0 + (i + 1) % nu, b_))

    def col(c, i):
        hair_hex = strand(hair_c, i)
        if tips is not None and c[1] > H[1] + 0.07 * hs:
            return mixhex(hair_hex, tips, sstep(H[1] + 0.07 * hs, H[1] + 0.12 * hs, c[1]))
        if fade and c[1] < H[1] + 0.02 * hs:
            return mixhex(hair_hex, P.get("skin", 0x999999), 0.35)
        return hair_hex
    if style != "turbante":
        body.add(verts, faces, col, w_rigid("Head"))

    # what falls: a curtain behind and beside the face, down to its length
    L = {"largo": 0.42, "largo-ondulado": 0.4, "media-melena": 0.17, "bob": 0.15}.get(style, 0.0) * P.get("len", 1.0)
    if L > 0:
        rings, n = [], 28
        steps = 16
        for r in range(steps + 1):
            yl = lerp(0.04, -0.06 - L, r / steps)  # head-local
            below = sstep(-0.11, -0.2, yl)       # under the chin the curtain goes behind the shoulders
            flare = sstep(-0.08, -0.28, yl)
            ring = []
            for i in range(n):
                # an open U: from one side of the face round the back to the other
                open_a = lerp(0.95, 1.75, below) if not P.get("front") else lerp(0.95, 1.2, below)
                th = lerp(open_a, TAU - open_a, i / (n - 1))  # 0 = front
                rx = (head.A * 1.08 + 0.008 + 0.03 * flare * P.get("full", 1.0)) * hs
                rz = (head.C * 1.04 + 0.01 + 0.035 * flare) * hs
                w = 0.0
                if wave:
                    w = 0.008 * math.sin(yl * 55 + th * 2)
                edge = max(0.0, 1 - min(i, n - 1 - i) / 3.0)
                k_in = 1 - 0.12 * edge
                x = math.sin(th) * (rx + w) * k_in
                z = math.cos(th) * (rz + w) * k_in - 0.01 * hs - 0.03 * below
                # behind the shoulders below them
                if yl < -0.19 and abs(math.sin(th)) > 0.3:
                    z = min(z, -0.115 - 0.02 * flare)
                ring.append((H[0] + x, H[1] + yl * hs, H[2] + z))
            rings.append(ring)
        # bob / hime: the ends cut straight
        v, f = loft(rings, n, closed=False)
        # give the curtain thickness: an inner copy
        body.add(v, f, lambda c, i: strand(hair_hex, i % (n - 1)), w_hair)
        if P.get("frontLocks"):
            for s in (1, -1):
                pts = [(H[0] + s * (head.A + 0.012) * hs, H[1] + 0.0, H[2] + 0.02),
                       (H[0] + s * 0.11, H[1] - 0.12, H[2] + 0.04),
                       (H[0] + s * 0.13, H[1] - 0.2 - P["frontLocks"], H[2] + 0.07)]
                tv, tf = tube(pts, lambda t: 0.018 * (1 - 0.4 * t), 8)
                body.add(tv, tf, lambda c, i: hair_hex, w_hair)
    if style == "mono" or P.get("bun"):
        bx, by, bz = P.get("bunAt", (0, 0.105, -0.06))
        v, f = ellipsoid(H[0] + bx, H[1] + by * hs, H[2] + bz * hs, 0.038, 0.032, 0.036, 14, 9)
        body.add(v, f, lambda c, i: hair_hex, w_rigid("Head"))
    if style == "coleta":
        pts = [(H[0], H[1] + 0.0, H[2] - 0.115), (H[0], H[1] - 0.06, H[2] - 0.14), (H[0], H[1] - 0.16 * P.get("len", 1.0), H[2] - 0.15)]
        tv, tf = tube(pts, lambda t: 0.022 * (1 - 0.6 * t), 8)
        body.add(tv, tf, lambda c, i: hair_hex, w_hair)
    if style == "turbante":
        cloth, stripe = P["turban"]
        rings = []
        n = 32
        for r in range(9):
            t = r / 8
            yl = lerp(0.05, 0.15, t)
            k = math.sin(math.pi * lerp(0.1, 0.95, t)) * 0.3 + 0.88
            ring = []
            for i in range(n):
                a = TAU * i / n
                wob = 0.006 * math.sin(a * 3 + r * 1.3)
                ring.append((H[0] + math.sin(a) * (head.A * 1.12 * k + wob), H[1] + yl, H[2] + math.cos(a) * (head.C * 1.1 * k + wob) - 0.008))
            rings.append(ring)
        v, f = loft(rings, n, cap1=True)
        body.add(v, f, lambda c, i: stripe if (i // n) % 4 == 2 and (i % n) < 12 else cloth, w_rigid("Head"))


def build_beard(body, head, P, hair_hex, skin):
    style = P.get("beard", "ninguna")
    must = P.get("moustache", False)
    if style in ("ninguna", "de-dias") and not must:
        return
    hs = head.hs
    H = HEAD_C
    my = head.mouth_y() * hs
    bc = P.get("beardColor", hair_hex)
    nu, nv = 56, 40
    verts, keep = [], []
    for j in range(nv + 1):
        v = math.pi * lerp(0.42, 1.0, j / nv)
        for i in range(nu):
            u = lerp(-1.75, 1.75, i / (nu - 1))
            ux, uy, uz = math.sin(v) * math.sin(u), math.cos(v), math.sin(v) * math.cos(u)
            b = head.base(ux, uy, uz)
            x, y = b[0], b[1]
            region = 0.0
            if style in ("completa", "larga"):
                top = lerp(my + 0.022, -0.005, sstep(0.03, 0.085, abs(x)))
                region = sstep(top + 0.006, top - 0.006, y)
                if abs(x) < 0.026 and abs(y - my) < 0.011:
                    region = 0.0  # the lips stay clear
            if style == "perilla":
                region = sstep(0.026, 0.018, abs(x)) * sstep(my - 0.016, my - 0.024, y)
            if must and abs(x) < 0.031 and my + 0.005 < y < my + 0.021 - 0.008 * sstep(0.012, 0.031, abs(x)):
                region = 1.0
            n = Vector((ux / head.A, uy / head.B, uz / head.C)).normalized()
            t = (0.011 if style == "larga" else 0.006 if style != "ninguna" else 0.0045) * region - 0.003 * (1 - region)
            p = Vector(b) + n * t
            verts.append((H[0] + p.x, H[1] + p.y, H[2] + p.z))
            keep.append(region > 0.02)
    faces = []
    for j in range(nv):
        for i in range(nu - 1):
            a, b2 = j * nu + i, j * nu + i + 1
            if keep[a] or keep[b2] or keep[a + nu] or keep[b2 + nu]:
                faces.append((a, a + nu, b2 + nu, b2))
    body.add(verts, faces, lambda c, i: bc, w_rigid("Head"))
    if style == "larga":
        # a long white beard down over the chest
        rings, n = [], 18
        for r in range(9):
            t = r / 8
            yl = lerp(-0.105, -0.34, t)
            rx = lerp(0.07, 0.035, t ** 1.4)
            ring = []
            for i in range(n):
                a = lerp(-1.4, 1.4, i / (n - 1))
                ring.append((H[0] + math.sin(a) * rx, H[1] + yl, H[2] + 0.035 * math.cos(a) + 0.045 + 0.07 * t))
            rings.append(ring)
        v, f = loft(rings, n, closed=False)
        body.add(v, f, lambda c, i: bc, w_hair)


# ── Glasses and headwear ──────────────────────────────────────────────────────────────────────────────────────────────
def build_gear(body, head, P):
    hs = head.hs
    H = HEAD_C
    e = P.get("eyeX", 0.034) * hs
    ey = 0.012 * hs
    if P.get("glasses") is not None:
        g = P["glasses"]
        sun = P.get("sunglasses", False)
        rr = (0.024 if sun else 0.02) * hs
        rnd = P.get("round", False)
        zf = max(head.surface_z(s * e, ey) for s in (1, -1)) + 0.012
        for s in (1, -1):
            cx = s * (e + (0.003 if sun else 0))
            v, f = torus((H[0] + cx, H[1] + ey - (0.004 if sun else 0), H[2] + zf), rr, 0.0018, 20, 4, tilt=math.pi / 2,
                         sx=1.0 if rnd else 1.15, sz=1.0 if rnd else 0.85)
            body.add(v, f, lambda c, i: g, w_rigid("Head"))
            if sun:
                lv, lf = ellipsoid(H[0] + cx, H[1] + ey - 0.004, H[2] + zf, rr * 1.1, rr * 0.9, 0.0025, 14, 6)
                body.add(lv, lf, lambda c, i: P.get("lens", 0x231a1e), w_rigid("Head"))
            # the temple back to the ear
            pts = [(H[0] + s * (e + rr * 1.1), H[1] + ey, H[2] + zf - 0.002), (H[0] + s * (head.A + 0.006) * hs, H[1] + ey + 0.002, H[2] - 0.0), (H[0] + s * (head.A + 0.004) * hs, H[1] - 0.006, H[2] - 0.035)]
            tv, tf = tube(pts, 0.0014, 4)
            body.add(tv, tf, lambda c, i: g, w_rigid("Head"))
        bv, bf = tube([(H[0] - e + rr, H[1] + ey + 0.004, H[2] + zf), (H[0], H[1] + ey + 0.008, H[2] + zf + 0.003), (H[0] + e - rr, H[1] + ey + 0.004, H[2] + zf)], 0.0016, 4)
        body.add(bv, bf, lambda c, i: g, w_rigid("Head"))
    if P.get("cap"):
        crown, logo = P["cap"]
        v, f = ellipsoid(H[0], H[1] + 0.035, H[2] - 0.004, head.A * 1.16 * hs, head.B * 0.78 * hs, head.C * 1.12 * hs, 24, 12, fy=lambda p: (p[0], max(p[1], H[1] + 0.03), p[2]))
        body.add(v, f, lambda c, i: logo if c[2] > H[2] + 0.07 and c[1] > H[1] + 0.07 and abs(c[0]) < 0.03 else crown, w_rigid("Head"))
        vv, vf = ellipsoid(H[0], H[1] + 0.034, H[2] + 0.1, 0.085, 0.004, 0.075, 18, 5, fy=lambda p: (p[0], p[1], max(p[2], H[2] + 0.06)))
        body.add(vv, vf, lambda c, i: crown, w_rigid("Head"))
    if P.get("beanie") is not None:
        bcol = P["beanie"]
        v, f = ellipsoid(H[0], H[1] + 0.045, H[2] - 0.006, head.A * 1.18 * hs, head.B * 0.85 * hs, head.C * 1.15 * hs, 24, 12, fy=lambda p: (p[0], max(p[1], H[1] + 0.035), p[2]))
        body.add(v, f, lambda c, i: mixhex(bcol, 0x000000, 0.18) if int((math.atan2(c[0], c[2]) + 4) * 18) % 2 else bcol, w_rigid("Head"))
        rv, rf = torus((H[0], H[1] + 0.045, H[2] - 0.006), 0.0, 0.0, 4, 3)
        tv, tf = torus((H[0], H[1] + 0.045, H[2] - 0.006), head.A * 1.16 * hs, 0.012, 24, 6, sx=1.0, sz=head.C / head.A)
        body.add(tv, tf, lambda c, i: mixhex(bcol, 0x000000, 0.08), w_rigid("Head"))
    if P.get("onHead"):
        # sunglasses pushed up on the head (Malena)
        g = P["onHead"]
        for s in (1, -1):
            v, f = ellipsoid(H[0] + s * 0.032, H[1] + 0.1, H[2] + 0.06, 0.022, 0.012, 0.012, 12, 6)
            body.add(v, f, lambda c, i: g, w_rigid("Head"))
    if P.get("flower"):
        fv, ff = ellipsoid(H[0] - 0.085, H[1] + 0.05, H[2] - 0.03, 0.014, 0.018, 0.014, 10, 6)
        body.add(fv, ff, lambda c, i: P["flower"], w_rigid("Head"))


# ── The body and clothes ──────────────────────────────────────────────────────────────────────────────────────────────
def build_body(body, P):
    skin = P["skin"]
    fem = P.get("fem", False)
    b = P.get("build", 0.0)
    cv = P.get("curves", 0.4 if fem else 0.0)
    musc = P.get("muscle", 0.0)
    top, pants = P["top"], P["pants"]
    sleeves = P.get("sleeves")          # long sleeves' colour; None = bare forearms
    sleeveless = P.get("sleeveless", False)
    neckline = P.get("neckline", "round")
    under = P.get("under")              # what shows in a V or a jacket's opening
    W = 1 + 0.45 * b
    # the torso: (y, half width, half depth, centre z) through which a smooth surface passes (torso_at)
    tprof = [
        (0.76, 0.1, 0.08, 0.0), (0.8, 0.14, 0.098, -0.004), (0.87, 0.168 + 0.02 * cv, 0.108 + 0.008 * cv, -0.008),
        (0.95, 0.164 + 0.016 * cv, 0.104, -0.004), (1.03, 0.152 - 0.018 * cv, 0.098, 0.004),
        (1.1, 0.15 - 0.022 * cv, 0.098, 0.008), (1.18, 0.158 - 0.006 * cv + 0.012 * musc, 0.104, 0.006),
        (1.26, 0.172 + 0.018 * musc, 0.11 + 0.006 * musc, 0.004), (1.34, 0.188 + 0.02 * musc, 0.112 + 0.008 * musc, 0.0),
        (1.41, 0.214 + 0.02 * musc, 0.104, -0.004), (1.447, 0.212 + 0.015 * musc, 0.09, -0.008),
        (1.474, 0.17, 0.07, -0.01), (1.492, 0.08, 0.06, -0.008), (1.52, 0.062, 0.055, -0.006), (1.6, 0.056, 0.05, -0.01),
    ]
    bust = (0.032 if fem else 0.0) + 0.03 * max(cv - 0.4, 0) + 0.012 * musc
    glute = 0.02 + 0.025 * cv

    def prof_at(y):
        ks = tprof
        if y <= ks[0][0]:
            return ks[0][1:]
        if y >= ks[-1][0]:
            return ks[-1][1:]
        i = max(q for q in range(len(ks) - 1) if ks[q][0] <= y)
        p0, p1, p2, p3 = ks[max(i - 1, 0)], ks[i], ks[i + 1], ks[min(i + 2, len(ks) - 1)]
        t = (y - p1[0]) / (p2[0] - p1[0])
        out = []
        for a in (1, 2, 3):
            m1 = (p2[a] - p0[a]) / 2 * 0.8
            m2 = (p3[a] - p1[a]) / 2 * 0.8
            h00, h10, h01, h11 = 2*t**3 - 3*t**2 + 1, t**3 - 2*t**2 + t, -2*t**3 + 3*t**2, t**3 - t**2
            out.append(h00 * p1[a] + h10 * m1 + h01 * p2[a] + h11 * m2)
        return out

    def torso_at(y, a, off=0.0):
        w, d, cz = prof_at(y)
        sc = W if y < 1.48 else lerp(W, 1 + 0.25 * b, sstep(1.48, 1.5, y))
        c, s_ = math.cos(a), math.sin(a)
        ex = math.copysign(abs(c) ** (2 / 2.3), c)
        ez = math.copysign(abs(s_) ** (2 / 2.3), s_)
        x = (w * sc + off) * ex
        z = cz + (d * sc + off) * ez
        if z > 0:
            for s in (1, -1):
                z += bust * gauss(x - s * 0.085 * W, y - 1.3, 0.05, 0.05)
            z += P.get("belly", 0.0) * gauss(x, y - 1.06, 0.1, 0.07)
        else:
            for s in (1, -1):
                z -= glute * gauss(x - s * 0.075, y - 0.9, 0.06, 0.06)
        return (x, y, z)

    n = 36
    angles = [-math.pi / 2 + TAU * i / n for i in range(n)]
    ys = [0.76 + 0.021 * i for i in range(int((1.6 - 0.76) / 0.021) + 1)]
    v, f = loft([[torso_at(y, a) for a in angles] for y in ys], n, cap0=True)
    waist = P.get("waist", 0.94)
    collar_y = 1.49
    jacket = P.get("jacket")
    open_front = P.get("openFront", jacket is not None)

    def tcol(c, i):
        x, y, z = c
        if y > collar_y + 0.005:
            if P.get("collar") is not None and y < 1.56:
                return P["collar"]
            return skin
        if P.get("belt") is not None and abs(y - waist) < 0.014:
            return P["belt"]
        if y < waist:
            return P.get("pantsTop", pants)
        # the neckline
        if z > 0:
            if neckline == "v" and abs(x) < (y - 1.3) * 0.5 and y > 1.3:
                return under if under is not None else skin
            if neckline == "deep" and abs(x) < (y - 1.22) * 0.4 and y > 1.22:
                return skin
            if neckline == "scoop" and y > 1.43 and abs(x) < 0.1:
                return skin
        if sleeveless and y > 1.4 and abs(x) > 0.13:
            return skin
        if P.get("corset") is not None and 0.98 < y < 1.24:
            if P.get("trim") is not None and (abs(y - 1.235) < 0.008 or abs(y - 0.985) < 0.008):
                return P["trim"]
            return P["corset"]
        if P.get("stole") is not None and abs((x * (1 if z > 0 else -1)) * 0.9 + (y - 1.18)) < 0.07:
            return P["stole"]
        if P.get("pattern"):
            return P["pattern"](c, i, top)
        if P.get("print") is not None and z > 0.05 and 1.2 < y < 1.36 and abs(x) < 0.08:
            return P["print"]
        if P.get("tie") is not None and z > 0.05 and abs(x) < 0.016 and 1.1 < y < 1.46:
            return P["tie"]
        if P.get("shirtFront") is not None and z > 0.05 and abs(x) < 0.045 and y > 1.15:
            return P["shirtFront"]
        return top
    body.add(v, f, tcol, w_torso)

    # arms
    arm_r = (0.05 + 0.012 * musc) * (1 + 0.4 * b)
    puff = P.get("puff", False)
    sleeve_end = {"long": 0.9, "3/4": 1.02, "short": 1.3, "cap": 1.4, "none": 9}.get(P.get("sleeve", "long" if sleeves is not None else ("none" if sleeveless else "short")), 1.3)
    arm_top = jacket if jacket is not None and not P.get("vest") else (skin if sleeveless else (P.get("sleeveColor", top)))
    for k, s in ((1, "Left"), (-1, "Right")):
        x0 = 0.25 * k
        prof = [(1.468, 0.022, 0.0), (1.455, 0.045, 0.0), (1.43, 0.057, 0.0), (1.38, 0.057, 0.004), (1.3, 0.052, 0.0), (1.2, 0.045, 0.0),
                (1.15, 0.042, 0.002), (1.08, 0.043, 0.004), (0.98, 0.036, 0.002), (0.9, 0.03, 0.0), (0.885, 0.028, 0.0)]
        rings = []
        for (y, r, cz) in prof:
            rr = r * (1 + 0.4 * b) * (1 + 0.25 * musc * (1.3 < y < 1.48 or 1.05 < y < 1.15))
            if puff and 1.0 < y < 1.48:
                rr += 0.025 * math.sin(math.pi * (y - 1.0) / 0.48)
            if (jacket is not None and not P.get("vest")) and y < 1.48:
                rr += 0.005
            # the arm hangs a little out from the shoulder (no armpit through the torso)
            dx = 0.01 * k * sstep(1.42, 1.25, y) - 0.022 * k * sstep(1.42, 1.53, y)
            rings.append(ellipse_ring(x0 + dx, y, cz, rr * 0.95, rr, 16, p=2.0))
        av, af = loft(rings, 16, cap0=True, cap1=True)

        def acol(c, i, k=k):
            y = c[1]
            if y > 1.47 and abs(c[0]) < 0.24 and sleeveless:
                return skin
            if y > sleeve_end:
                cl = arm_top
                if sleeves is not None and jacket is None:
                    cl = sleeves
                return cl
            if sleeves is not None and y > 0.9:
                return jacket if (jacket is not None and not P.get("vest")) else sleeves
            if P.get("watch") and k == 1 and abs(y - 0.92) < 0.012:
                return P["watch"]
            return skin
        body.add(av, af, acol, w_arm(s))
        # the hand: palm, fingers together, the thumb forward
        hv, hf = ellipsoid(x0 + 0.012 * k, 0.83, 0.006, 0.019, 0.07, 0.04, 12, 9)
        body.add(hv, hf, lambda c, i: skin, w_rigid(f"Hand{s}"))
        tv, tf = ellipsoid(x0 + 0.004 * k, 0.85, 0.036, 0.013, 0.03, 0.012, 8, 6)
        body.add(tv, tf, lambda c, i: skin, w_rigid(f"Hand{s}"))

    # legs
    shorts = P.get("shorts", False)
    baggy = P.get("baggy", False)
    skirt = P.get("skirt")
    boots = P.get("boots")
    leg_end = 0.52 if shorts else -1
    for k, s in ((1, "Left"), (-1, "Right")):
        x0 = 0.1 * k
        prof = [(0.93, 0.07), (0.88, 0.085), (0.82, 0.085), (0.7, 0.075), (0.58, 0.064), (0.48, 0.054), (0.43, 0.052),
                (0.34, 0.058), (0.24, 0.05), (0.14, 0.04), (0.07, 0.036), (0.04, 0.034)]
        rings = []
        for (y, r) in prof:
            rr = r * (1 + 0.4 * b) * (1 + 0.15 * cv * (y > 0.7)) * (1 + 0.2 * musc * (y > 0.3))
            if baggy and 0.1 < y < 0.9:
                rr += 0.03 * math.sin(math.pi * (y - 0.1) / 0.8) + 0.01
            if shorts and y > 0.5:
                rr += 0.008
            if boots is not None and y < 0.38:
                rr += 0.006
            cx = x0 - 0.012 * k * sstep(0.9, 0.5, y) - 0.02 * k * sstep(0.86, 0.93, y)  # the knees come in a little; the top tucks in
            rings.append(ellipse_ring(cx, y, 0.0, rr, rr * 1.02, 16))
        lv, lf = loft(rings, 16, cap0=False, cap1=True)

        def lcol(c, i):
            y = c[1]
            if boots is not None and y < 0.36:
                return boots
            if P.get("torn") and abs(y - 0.45) < 0.03 and c[2] > 0.035:
                return skin
            if skirt is not None and not skirt.get("tights"):
                return skin
            if y > leg_end:
                return pants
            if P.get("socks") is not None and y < 0.12:
                return P["socks"]
            return skin
        body.add(lv, lf, lcol, w_leg(s))
        # the shoe (or boot's foot)
        shoe = boots if boots is not None else P.get("shoes", 0x2a2a2e)
        sv, sf = ellipsoid(x0 - 0.006 * k, 0.045, 0.045, 0.048, 0.05, 0.118, 16, 10, fy=lambda p: (p[0], max(p[1], 0.0), p[2]))
        sole = P.get("sole", mixhex(shoe, 0xffffff, 0.15) if shoe < 0x404040 else mixhex(shoe, 0x000000, 0.25))
        body.add(sv, sf, lambda c, i: sole if c[1] < 0.012 else shoe, w_rigid(f"Foot{s}"))

    # garments over the body
    if skirt is not None:
        rings, n2 = [], 64
        L = skirt["len"]
        fl = skirt.get("flare", 1.35)
        for r in range(17):
            t = r / 16
            y = lerp(waist + 0.02, waist - L, t)
            w = lerp(0.168, 0.168 * fl, t ** 0.8) * W * (1 + 0.1 * cv)
            d = lerp(0.112, 0.112 * fl * 0.9, t ** 0.8) * W
            ruf = skirt.get("ruffles", 0)
            if ruf:
                w += 0.008 * (int(t * ruf * 2) % 2)
            rings.append(ellipse_ring(0, y, -0.004, w, d, n2, p=2.1, rfun=(lambda a: 1 + 0.03 * math.sin(a * 9)) if skirt.get("folds") else None))
        sv, sf = loft(rings, n2)
        pat = skirt.get("pattern")
        body.add(sv, sf, (lambda c, i: pat(c, i, skirt["color"])) if pat else (lambda c, i: skirt["color"]), w_skirt)
    if jacket is not None:
        # an open jacket, vest or coat over the torso (the top shows down its front)
        hem = P.get("jacketHem", 0.86)
        gap = P.get("gap", 0.05 if open_front else 0.0)
        n3 = 36
        jang = [math.pi / 2 + TAU * i / n3 for i in range(n3)]
        rows = []
        if P.get("coat"):
            for r in range(8):
                y = lerp(0.42, hem, r / 8)
                fl = 1 + 0.35 * (1 - r / 8)
                rows.append([(p[0] * fl, p[1], p[2] * fl) for p in (torso_at(hem, a, 0.016) for a in jang)])
                rows[-1] = [(p[0], y, p[2]) for p in rows[-1]]
        y = hem
        while y < 1.478:
            rows.append([torso_at(y, a, 0.012 + 0.004 * (y < 1.0)) for a in jang])
            y += 0.02
        rows.append([torso_at(1.482, a, 0.008) for a in jang])
        jv, jf = loft(rows, n3)
        keep = []
        for fc in jf:
            xs = [jv[q][0] for q in fc]
            zs = [jv[q][2] for q in fc]
            front = min(zs) > 0.0 and max(abs(x) for x in xs) < gap + (0.04 if P.get("vneck") else 0) * sstep(1.2, 1.48, max(jv[q][1] for q in fc))
            if not front:
                keep.append(fc)

        def jcol(c, i):
            if P.get("jacketPattern"):
                return P["jacketPattern"](c, i, jacket)
            return jacket
        body.add(jv, keep, jcol, lambda p: w_skirt(p) if p[1] < 0.8 else w_torso(p))
        if P.get("fleece") is not None:
            fv, ff = torus((0, 1.47, -0.01), 0.085, 0.022, 16, 6, sx=1.25, sz=0.95)
            body.add(fv, ff, lambda c, i: P["fleece"], w_torso)
    if P.get("polo") is not None:
        fv, ff = torus((0, 1.5, -0.008), 0.062, 0.01, 18, 5, sx=1.05, sz=0.92, tilt=0.15)
        body.add(fv, ff, lambda c, i: P["polo"], w_torso)
    if P.get("necklace") is not None:
        nv, nf = torus((0, 1.44, 0.0), 0.088, 0.0025, 24, 4, tilt=0.55, sx=0.95, sz=1.15)
        body.add(nv, nf, lambda c, i: P["necklace"], w_torso)
        if P.get("pendant"):
            pv, pf = ellipsoid(0, 1.35, 0.12 + 0.6 * bust, 0.006, 0.014, 0.004, 8, 5)
            body.add(pv, pf, lambda c, i: P["necklace"], w_torso)
    if P.get("straps") is not None:
        for s in (1, -1):
            pts = [(s * 0.1, 1.48, 0.06), (s * 0.12, 1.36, 0.12), (s * 0.13, 1.2, 0.11), (s * 0.12, 1.06, 0.1)]
            tv, tf = tube(pts, 0.012, 6)
            body.add(tv, tf, lambda c, i: P["straps"], w_torso)
        bv, bf = ellipsoid(0, 1.25, -0.17, 0.14, 0.17, 0.06, 12, 8)
        body.add(bv, bf, lambda c, i: P["straps"], w_torso)


# ── The people ────────────────────────────────────────────────────────────────────────────────────────────────────────
def C(r, g, b):
    return (round(r * 255) << 16) | (round(g * 255) << 8) | round(b * 255)


def floral(base, colors, salt=1, size=0.045):
    """Small flowers scattered on a cloth: a few cells of a grid light up, each in one of the colours."""
    def f(c, i, cl):
        gx, gy = math.floor(math.atan2(c[0], c[2]) * 0.2 / size), math.floor(c[1] / size)
        h = fhash(gx * 7919 + gy * 104729, salt)
        if h < 0.35:
            return colors[int(h * 1000) % len(colors)]
        return base
    return f


def checks(a, bcol, size=0.035):
    def f(c, i, cl):
        return bcol if (int((c[0] + 2) / size) + int(c[1] / size)) % 2 else a
    return f


def panels(main, side):
    """A varsity jacket: dark body, light front panels and stripes."""
    def f(c, i, cl):
        x, y, z = c
        if z > 0.03 and 0.03 < abs(x) < 0.11 and 1.05 < y < 1.42:
            return side
        if abs(y - 0.9) < 0.02:
            return side
        return main
    return f


BERON = "Foto de Berón"
PERSONAS = {
    # ── From Berón's design sheets ──
    "nevaeh": dict(src="magnate2.jpg (hoja de diseño)", fem=True, skin=0xf2dcb2, eyes=0x5a3418, hair="bob", bangs=True, frontLocks=0.08, hairColor=0x22355a,
                   jaw=0.66, curves=0.95, lipColor=0x5e3a72, eyeSize=1.25, eyeOpen=0.85, lash=0x101018, browArch=1.4, browThick=1.2, noseP=0.7, noseLen=0.85,
                   top=0xf2f2f0, neckline="deep", collar=0xf2f2f0, jacket=0x6c2a6e, puff=True, sleeves=0x6c2a6e, sleeve="long", gap=0.09,
                   jacketHem=1.24, corset=0x6a2a24, trim=0xd9ab3a, pants=0xaecbdb, baggy=True, boots=0x2a2d4c, shoes=0x2a2d4c, build=-0.02, smile=0.15),
    "kushal": dict(src="kushal.png (hoja de diseño)", skin=0xdaa491, eyes=0x2a1c14, hair="media-melena", hairColor=0x121214, len=0.9, jaw=0.72, hh=1.06,
                   stubble=0x121214, beanie=0xb3282d, glasses=0x2a2a2c, round=True, eyeOpen=0.45, noseP=1.2, noseLen=1.1, browThick=0.9,
                   top=0x1f2463, sleeve="short", jacket=0x5b2a86, vest=True, fleece=0xd8cfb8, pants=0x1f5a45, torn=True, shoes=0x8a8f98, build=-0.08),
    "domenica": dict(src="retrato de Doménica (src/assets/domenica-face.webp)", fem=True, skin=0xf0c4a4, eyes=0x5a3420, hair="largo-ondulado", hairColor=0x9f86d6,
                     frontLocks=0.06, jaw=0.7, curves=0.45, lipColor=0xc46e72, earring=True, eyeSize=1.1, smile=0.3,
                     top=0x4f9f3c, sleeve="short", pants=0x2c3c58, shoes=0x3a3a42, build=-0.05),
    # ── From Berón's photos (2026-11-28 and 2026-12-18) ──
    "linduarda": dict(src="Linduarda 2.jpg", fem=True, skin=0xe2b896, eyes=0x3a2416, hair="mono", hairColor=0x141010, jaw=0.68, hh=1.03,
                      lipColor=0x9a4a4e, lips=1.3, browArch=1.5, browThick=1.15, eyeOpen=0.6, glasses=0xd9b77a, round=True, smile=0.0,
                      top=0x7fb2e3, neckline="v", under=0xf2f2f0, collar=0xf2f2f0, sleeve="short", sleeves=0xf2f2f0, pants=0x7fb2e3,
                      shoes=0xf2f2f2, build=-0.08, curves=0.5),
    "lizmibet": dict(src="lizmibet-y-esposo.jpg (izquierda)", fem=True, skin=0xeec3a8, eyes=0x4a3020, hair="rizado", hairColor=0x9a5632, vol=0.4, jaw=0.84,
                     hw=1.04, lipColor=0xb87478, glasses=0xb0a0a0, eyeOpen=0.55, age=1.0, smile=0.15, cheek=1.3,
                     top=0xf7f6f2, neckline="scoop", sleeves=0xf7f6f2, sleeve="long", skirt=dict(color=0xf7f6f2, len=0.82, flare=1.3, folds=True),
                     pants=0xf7f6f2, shoes=0xf2f0ea, build=0.12, belly=0.02),
    "tote": dict(src="tote.jpg y lizmibet-y-esposo.jpg (derecha)", skin=0xb27e60, eyes=0x2a1c12, hair="corto", hairColor=0x2a2522, tips=0x6a6662, jaw=0.88, hw=1.05,
                 glasses=0x1a1a1c, sunglasses=True, lens=0x2a1a22, noseP=1.25, noseW=1.3, age=1.0, belly=0.03,
                 top=0xe8c6d0, sleeves=0xe8c6d0, sleeve="long", polo=0xe8c6d0, pants=0x8a8681, belt=0x3a2a20, shoes=0x5a3a24, watch=0xd8d0c0, build=0.25),
    "sadhguru": dict(src="sadguru.jpg", skin=0x8f6347, eyes=0x261a14, hair="turbante", hairColor=0xebebe6, turban=(0xf2eedf, 0x80263f), beard="larga",
                     moustache=True, beardColor=0xebebe6, jaw=0.86, eyeOpen=0.35, noseP=1.15, noseW=1.2, age=1.0, brow=1.2, browThick=1.4,
                     top=0x80b89e, sleeveless=True, pants=0xf5f5f0, baggy=True, stole=0xf8f8f6, necklace=0xe6d180, watch=0x3a3a3e,
                     shoes=0x8f6347, build=0.05),
    "andrea": dict(src="andrea.jpg", skin=0xe6b898, eyes=0x3a2414, hair="rizado", hairColor=0x33231a, vol=0.45, jaw=0.82, hh=1.02, smile=1.0, eyeOpen=0.5,
                   earring=True, earringLen=1.5, earringColor=0xd0d0d4, necklace=0xc8c8cc, pendant=True, noseP=1.1,
                   top=0x121214, sleeve="short", pants=0x121214, shorts=True, shoes=0x2a2a2a, build=0.22, muscle=0.8, watch=0x1a1a1a),
    "goluis": dict(src="goluis 2.jpg", skin=0xbd8c6a, eyes=0x2a1a10, hair="degradado", hairColor=0x1a1410, tips=0xc8b8a0, vol=0.25, jaw=0.92, hw=1.08,
                   beard="perilla", moustache=False, earring=True, lips=1.35, eyeOpen=0.55, noseW=1.2, cheek=1.2,
                   top=0xeee6dc, polo=0xeee6dc, sleeve="short", pants=0x33384a, shoes=0xe8e8e8, build=0.4),
    "gohageneis": dict(src="Gohageneis 2.jpg", skin=0xa8775a, eyes=0x2a1a10, hair="degradado", hairColor=0x121010, jaw=0.84, hh=1.05, smile=1.0,
                       cap=(0x2b4fb8, 0xf2c230), noseP=1.0, top=0xf2f2ef, sleeve="short", pants=0xd42a2a, shorts=True, shoes=0xf2f2f2, build=0.15, muscle=0.6),
    "irosene": dict(src="irosene 2.jpg", fem=True, skin=0xedc1a8, eyes=0x6f8c96, hair="largo-ondulado", bangs=True, hairColor=0xd8c9a2, full=1.4, jaw=0.86, hw=1.06,
                    lipColor=0xc48a86, lips=1.2, lash=0x141010, eyeOpen=0.55, age=0.6, smile=0.2, cheek=1.3,
                    top=0xd65248, sleeve="short", pants=0x4a3f4c, build=0.0),
    "panterilia": dict(src="sin foto (Cold Sanctuary)", fem=True, skin=0xd6a885, eyes=0xc79430, hair="largo", hairColor=0xa87538, jaw=0.76, smile=0.3,
                       top=0x738052, sleeve="short", pants=0x4c4738, build=-0.25),
    "nesvitor": dict(src="nestor.jpg", skin=0xa8735a, eyes=0x2a1c12, hair="corto", hairColor=0x4e4844, tips=0x8a8480, jaw=0.86, hh=1.08, moustache=True,
                     beardColor=0x6a6460, noseP=1.35, noseW=1.25, noseLen=1.15, eyeOpen=0.4, age=1.0, browThick=1.3,
                     top=0xf0f0ee, pattern=checks(0xf0f0ee, 0xc8d4e6), neckline="v", under=0xf2d23a, jacket=0x1e1f22, pants=0x3a3a40, build=0.1),
    "amykhuz": dict(src="amahuz_karen.jpg (derecha)", skin=0xd9a888, eyes=0x2a1c12, hair="corto", hairColor=0x1a1410, vol=0.3, jaw=0.8, hh=1.06, hw=0.95,
                    moustache=True, beardColor=0x4a3a30, eyeOpen=0.6, browThick=1.2, smile=0.1,
                    top=0x1d2233, polo=0x1d2233, sleeve="short", pants=0x1c1f26, straps=0x111114, build=-0.05),
    "karen": dict(src="amahuz_karen.jpg (izquierda)", fem=True, skin=0xc98f6c, eyes=0x2a1c12, hair="largo", hairColor=0x2a1a12, jaw=0.76, hw=1.03, smile=1.0,
                  lipColor=0xa25a62, cheek=1.3, cheekRaise=1.0, flower=0xf08aa8, earring=True, eyeOpen=0.55, headRes=(96, 72), tilt=0.18,
                  browThick=0.85, browArch=0.6, noseW=1.15, noseP=0.9, mouthW=1.08,
                  top=0xf4f2ee, sleeveless=True, neckline="scoop", skirt=dict(color=0x2e2433, len=0.42, flare=1.5, folds=True,
                  pattern=floral(0x2e2433, [0xd889b8, 0xe8d8e8, 0x9aa8d8])), pants=0x2e2433, shoes=0x2a2a2e, watch=0x1a1a1a, build=0.0, curves=0.55),
    "alicita": dict(src="alicia.jpg", fem=True, skin=0xe0a888, eyes=0x2a1c12, hair="largo", hairColor=0x141210, jaw=0.74, hw=1.04, smile=1.0, cheek=1.3,
                    lipColor=0xb8646a, earring=True, eyeOpen=0.45,
                    top=0x9ccf3a, neckline="v", under=0x9ccf3a, jacket=0x22252b, gap=0.03, sleeves=0x22252b, sleeve="long", pants=0x2a2a30, build=0.0),
    "ducristin": dict(src="dukristy.png y semigod.jpg", skin=0xc89272, eyes=0x2a1c12, hair="corto", hairColor=0x1a1c22, vol=0.75, jaw=0.82, hw=1.06,
                      noseP=1.3, noseW=1.35, noseLen=1.1, eyeOpen=0.5, browThick=1.2, smile=0.25, cheek=1.2,
                      top=0xf4f4f4, jacket=0x22283a, gap=0.045, vneck=True, tie=0x5a8fc0, sleeves=0x22283a, sleeve="long", pants=0x22283a, shoes=0x141416, build=0.05),
    "josedrilo": dict(src="josedrilo_maite_shalva.jpg (izquierda)", skin=0xdcae90, eyes=0x3a2a1c, hair="coleta", hairColor=0x4a3426, len=0.6, jaw=0.74, hh=1.08,
                      stubble=0x4a3426, noseP=1.15, noseLen=1.15, eyeOpen=0.55, smile=0.2,
                      top=0x3a3a3e, jacket=0x1c1a1a, sleeves=0x1c1a1a, sleeve="long", gap=0.04, pants=0x5a2e2c, build=-0.08),
    "maite": dict(src="josedrilo_maite_shalva.jpg (centro)", fem=True, skin=0xe8bca0, eyes=0x4a2c1c, hair="largo-ondulado", hairColor=0x6a3a24, full=1.3, jaw=0.72,
                  lipColor=0xc0706e, smile=1.0, cheek=1.2, eyeOpen=0.55,
                  top=0x6a6a6e, jacket=0x4a4632, sleeves=0x4a4632, sleeve="long", gap=0.05, pants=0x2a3450, build=0.0),
    "shalva": dict(src="josedrilo_maite_shalva.jpg (derecha)", skin=0xd9a888, eyes=0x3a2a1c, hair="corto", hairColor=0x4a3a2c, vol=0.2, jaw=0.85, hw=1.02,
                   eyeOpen=0.5, smile=0.15, noseW=1.1,
                   top=0x3c4a24, pattern=lambda c, i, t: mixhex(t, 0x202812, 0.35) if int(c[0] * 120) % 2 else t, sleeves=0x3c4a24, sleeve="long",
                   pants=0x8ea0b8, build=0.05),
    "adaguchi": dict(src="adaguchi.png", skin=0xd0987a, eyes=0x2a1c12, hair="corto", hairColor=0x1e1612, vol=0.45, jaw=0.8, hw=1.06, earring=True, smile=0.35,
                     eyeOpen=0.5, cheek=1.2, necklace=0x6a6070,
                     top=0x18181a, sleeveless=True, neckline="v", pants=0x1c1c1c, build=0.12),
    "lale": dict(src="lale.jpg", skin=0xd6a07e, eyes=0x2a1c12, hair="corto", hairColor=0x16120f, vol=0.65, jaw=0.8, smile=1.0, eyeOpen=0.5,
                 top=0xefefef, print=0x1a1a1a, jacket=0x151517, jacketPattern=panels(0x151517, 0xe8e6e0), sleeves=0x151517, sleeve="long", gap=0.05,
                 pants=0x18181a, straps=0x1a1a1a, build=-0.05),
    "ivelyna": dict(src="ivelyna_malena.jpg (izquierda, la joven)", fem=True, skin=0xd9a88c, eyes=0x2a1c12, hair="largo-ondulado", hairColor=0x0e0c0c, full=1.2,
                    jaw=0.7, hw=1.03, lipColor=0xc06a70, lips=1.25, eyeOpen=0.55, smile=0.1,
                    top=0xf6f6f4, print=0xd8302c, sleeve="short", skirt=dict(color=0xf4f1ea, len=0.3, flare=1.6, ruffles=3), pants=0xf4f1ea,
                    shoes=0xf2f2f2, build=-0.02, curves=0.55),
    "malena": dict(src="ivelyna_malena.jpg (derecha, la mayor)", fem=True, skin=0xdcae8e, eyes=0x3a2a1c, hair="mono", hairColor=0x2a1e18, bunAt=(0, 0.02, -0.12),
                   jaw=0.76, lipColor=0xb8646a, smile=1.0, eyeOpen=0.5, onHead=0x2a2226, age=0.5,
                   top=0xf2ede4, collar=0xf2ede4, jacket=0xd8c2a8, coat=True, sleeves=0xd8c2a8, sleeve="long", gap=0.07, pants=0xf0ebe0, shoes=0xf2efe8, build=0.0),
    "julian": dict(src="julito.jpg", skin=0xd9a88c, eyes=0x2a1c12, hair="rizado", hairColor=0x2a1c14, vol=0.3, jaw=0.74, hh=1.05, glasses=0xc8b48a, round=True,
                   smile=1.0, eyeOpen=0.5, top=0xf4f1ea, neckline="v", sleeve="short", pants=0xc8b89a, build=-0.1),
    "neo": dict(src="neo.jpg", skin=0xe8bca0, eyes=0x3a2a1c, hair="corto", bangs=True, hairColor=0x2a1c14, jaw=0.7, headScale=1.28, eyeSize=1.15, noseP=0.6,
                noseLen=0.8, top=0xb0262a, jacket=0xc9b79a, sleeves=0xc9b79a, sleeve="long", gap=0.06, pants=0x2a2a30, build=-0.15),
    "gallarle": dict(src="gallarle_luciana.jpg (izquierda)", fem=True, skin=0xe6b898, eyes=0x3a2416, hair="media-melena", hairColor=0x1e1612, len=1.4, jaw=0.78,
                     hw=1.06, smile=0.6, cheek=1.35, lipColor=0xb06a6a, earring=True, eyeOpen=0.6,
                     top=0xf2efe8, neckline="v", under=0xf2efe8, jacket=0x18181a, sleeves=0x18181a, sleeve="long", gap=0.06, pants=0x1c1c20, build=0.08),
    "luciana": dict(src="gallarle_luciana.jpg (derecha)", fem=True, skin=0xefcab0, eyes=0x4a2c1a, hair="largo", hairColor=0x3a2418, len=1.1, jaw=0.68, hh=1.04,
                    eyeSize=1.08, smile=0.2, lipColor=0xc07f7a, noseP=0.85,
                    top=0xf2ecdc, neckline="scoop", puff=True, sleeve="cap", skirt=dict(color=0xf2ecdc, len=0.5, flare=1.35), pants=0xf2ecdc, build=-0.15),
}
# Tote's GameObject in Cold Sanctuary is «JefeConstruccion».
ALIAS = {"jefeconstruccion": "tote"}


# ── Building one person into Blender ─────────────────────────────────────────────────────────────────────────────────
def B(p):
    """Figure space → Blender (Z up, the figure faces −Y)."""
    return (p[0], -p[2], p[1])


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make(pid):
    P = dict(PERSONAS[pid])
    hair = P.get("hairColor", 0x2a1c14)
    skin = P["skin"]
    body = Body()
    build_body(body, P)
    head = Head(P)
    brow = P.get("browColor", mixhex(hair, 0x2a2420, 0.5) if P.get("hair") == "turbante" or hair > 0xa0a0a0 else hair)
    P.setdefault("browColor", brow)
    head.build(body, skin, P.get("eyes", 0x2a1c12), hair, brow)
    build_hair(body, head, P, hair)
    build_beard(body, head, P, hair, skin)
    build_gear(body, head, P)

    mesh = bpy.data.meshes.new(pid)
    mesh.from_pydata([B(p) for p in body.v], [], body.f)
    mesh.update()
    col = mesh.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    lin = {}
    data = []
    for fi, poly in enumerate(mesh.polygons):
        rgb = lin.setdefault(body.c[fi], hexrgb(body.c[fi]))
        for _ in poly.loop_indices:
            data.extend((rgb[0], rgb[1], rgb[2], 1.0))
    col.data.foreach_set("color", data)
    uvl = mesh.uv_layers.new(name="UVMap")
    flat = [c for corners in body.uv for uvc in corners for c in uvc]
    uvl.data.foreach_set("uv", flat)
    mesh.color_attributes.active_color = col
    mesh.color_attributes.render_color_index = 0
    mesh.shade_smooth()
    mat = bpy.data.materials.new("piel-y-ropa")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    attr = nt.nodes.new("ShaderNodeVertexColor")
    attr.layer_name = "Col"
    import numpy as np
    img = bpy.data.images.new(f"cara-{pid}", TEX, TEX, alpha=False)
    img.pixels.foreach_set(paint_face(P, head, skin, P.get("eyes", 0x2a1c12)).ravel())
    img.pack()
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    mixn = nt.nodes.new("ShaderNodeMix")
    mixn.data_type = "RGBA"
    mixn.blend_type = "MULTIPLY"
    mixn.inputs["Factor"].default_value = 1.0
    nt.links.new(tex.outputs["Color"], mixn.inputs["A"])
    nt.links.new(attr.outputs["Color"], mixn.inputs["B"])
    nt.links.new(mixn.outputs["Result"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.75
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(pid, mesh)
    bpy.context.scene.collection.objects.link(obj)

    arm = bpy.data.armatures.new("esqueleto")
    rig = bpy.data.objects.new("esqueleto", arm)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    bones = {}
    for j in JOINTS:
        eb = arm.edit_bones.new(j)
        h = Vector(B(REST[j]))
        eb.head = h
        eb.tail = h + Vector((0, 0, 0.06))
        if PIV[j][0]:
            eb.parent = bones[PIV[j][0]]
        bones[j] = eb
    bpy.ops.object.mode_set(mode="OBJECT")
    groups = {j: obj.vertex_groups.new(name=j) for j in JOINTS}
    for vi, w in enumerate(body.w):
        tot = sum(w.values()) or 1.0
        for j, x in w.items():
            if x > 1e-4:
                groups[j].add([vi], x / tot, "REPLACE")
    obj.parent = rig
    mod = obj.modifiers.new("esqueleto", "ARMATURE")
    mod.object = rig
    return obj, rig, len(body.v), len(body.f)


def export(pid, path):
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_skins=True, export_animations=False,
                              export_vertex_color="ACTIVE", export_apply=False, export_materials="EXPORT",
                              export_image_format="JPEG", export_jpeg_quality=88)


def render(pid, obj, folder):
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    sun = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
    sun.data.energy = 3.0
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
        "cuerpo": ((0.9, -2.9, 1.15), (0, 0, 0.92), 50),
        "cara": ((0.12, -0.62, 1.68), (0, 0, 1.655), 85),
        "perfil": ((-0.65, -0.05, 1.66), (0, 0, 1.65), 85),
        "tres": ((-0.38, -0.5, 1.69), (0, 0, 1.655), 85),
    }
    for name, (loc, at, lens) in shots.items():
        cam.location = loc
        d = Vector(at) - Vector(loc)
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        cam.data.lens = lens
        scene.render.filepath = os.path.join(folder, f"{pid}-{name}.jpg")
        bpy.ops.render.render(write_still=True)


def main():
    ids = ONLY or list(PERSONAS)
    os.makedirs(OUT_DIR, exist_ok=True)
    for pid in ids:
        clear()
        obj, rig, nv, nf = make(pid)
        path = os.path.join(OUT_DIR, f"{pid}.glb")
        export(pid, path)
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from glb_ligero import lighten
        lighten(path)
        print("PERSONA", pid, "verts", nv, "faces", nf, "glb", os.path.getsize(path))
        if OUT_RENDERS:
            os.makedirs(OUT_RENDERS, exist_ok=True)
            render(pid, obj, OUT_RENDERS)


main()
