# The savanna's guardian dragon, modelled in Blender after Berón's picture (docs/design/referencias/dragon-sabana.jpg)
# and his blueprints (DR-001..015: 18.5 m long, 24 m of wings; docs/design/referencias/dragon-sabana-planos-*.jpg).
#
#   blender -b --factory-startup --python tools/blender/dragon_sabana.py -- <out.glb> [<out.blend>] [<renders dir>]
#
# Everything is built from code (no hand edits), so the model can be rebuilt and tuned: an acacia-bark body (one
# lofted skin from the face to the curled tail tip), an elephant head (domed skull, ringed trunk, three pairs of tusks,
# crescent horns, the ear frill with its spiked rim and a crest of dark fins), four thick bark legs with hooked talons,
# bat wings of golden membrane with veins, shards and gold grass along the back and the tail's fringes.
# Its textures (bark colour + normal, membrane with veins) are drawn here with numpy and saved in the .glb.
# It is rigged (spine, neck, head, trunk, ears, wings and fingers, legs, tail) and carries a wing-beat clip «aleteo».
# Units: metres of its 11 m life body; glTF +Z forward, +Y up; the origin at the wings' roots.
import bpy, bmesh, math, os, sys, random
import numpy as np
from mathutils import Vector, Matrix, Quaternion, noise

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_GLB = argv[0] if argv else os.path.abspath("dragon-sabana.glb")
OUT_BLEND = argv[1] if len(argv) > 1 else ""
OUT_RENDERS = argv[2] if len(argv) > 2 else ""
TEX = 1024
random.seed(7)
np.random.seed(7)


def P(f, u, s=0.0):
    """Forward, up, side (m) -> Blender (x = side, -y = forward, z = up)."""
    return Vector((s, -f, u))


# ── Textures ─────────────────────────────────────────────────────────────────────────────────────────────────────────


def pnoise(n, sx, sy, power, seed):
    """Tileable noise: random spectrum through an inverse FFT; sx, sy stretch it (sy < sx: streaks along v)."""
    rng = np.random.default_rng(seed)
    kx = np.fft.fftfreq(n)[None, :] * n
    ky = np.fft.fftfreq(n)[:, None] * n
    amp = 1.0 / (1.0 + (kx / sx) ** 2 + (ky / sy) ** 2) ** power
    amp[0, 0] = 0
    ph = rng.normal(size=(n, n)) + 1j * rng.normal(size=(n, n))
    f = np.real(np.fft.ifft2(amp * ph))
    return f / (np.abs(f).max() + 1e-9)


def srgb(c):
    return np.array(c, dtype=np.float32) / 255.0


def lerp(a, b, t):
    return a + (b - a) * t[..., None]


def corteza_tex():
    """Bark armour (DR-013): overlapping leaf-shaped bark scales in staggered rows, each with its midrib and its own
    grain, brown, ochre and olive-grey, dark in the gaps. Tileable; the scales' tips point along +v (towards the tail)."""
    n = TEX
    filas, cols = 16, 12
    sx, sy = n / cols, n / filas
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    rng = np.random.default_rng(21)
    tono = rng.random((filas, cols))
    alto = np.zeros((n, n), np.float32)
    idt = np.zeros((n, n), np.float32)
    nerv = np.zeros((n, n), np.float32)
    borde = np.ones((n, n), np.float32)
    fila0 = np.floor(yy / sy)
    for dr in (2, 1, 0):  # the scale rooted dr rows above; nearer rows lie on top
        rf = fila0 - dr
        off = (np.mod(rf, 2)) * 0.5 * sx
        c = np.floor((xx - off) / sx + 0.5)
        cx = c * sx + off
        cy = rf * sy
        dx = (xx - cx) / (sx * 0.66)
        dy = (yy - cy) / (sy * 2.1)
        w = np.sin(np.pi * np.clip(dy, 0, 1)) ** 0.55 * (1 - 0.25 * dy)
        dentro = (dy > 0) & (dy < 1) & (np.abs(dx) < w)
        q = np.clip(1 - (np.abs(dx) / np.maximum(w, 1e-3)) ** 2, 0, 1)
        h = np.sqrt(q) * (0.5 + 0.5 * dy)
        ids = tono[np.mod(rf, filas).astype(int), np.mod(c, cols).astype(int)]
        alto = np.where(dentro, h + 0.15 * dr * 0, alto)
        idt = np.where(dentro, ids, idt)
        nerv = np.where(dentro, np.clip(1 - np.abs(dx) / 0.05, 0, 1) * (dy > 0.15), nerv)
        borde = np.where(dentro, q, borde)
    veta = pnoise(n, 70, 6, 1.0, 22)
    fino = pnoise(n, 120, 120, 0.9, 23)
    musgo = np.clip((pnoise(n, 7, 7, 1.2, 24) - 0.25) * 2.5, 0, 1)
    c1, c2, c3 = srgb((122, 92, 58)), srgb((156, 124, 80)), srgb((128, 120, 86))
    t = idt[..., None]
    base = np.where(t < 0.4, c1 + (c2 - c1) * (t / 0.4), c2 + (c3 - c2) * np.clip((t - 0.4) / 0.6, 0, 1))
    base = base * (0.88 + 0.16 * veta[..., None] + 0.08 * fino[..., None])
    base = base * (0.75 + 0.35 * alto[..., None])  # lit towards the lifted tip
    base = lerp(base, srgb((110, 124, 62)), 0.45 * musgo * (1 - borde))
    base = lerp(base, srgb((70, 50, 30)), 0.5 * nerv)
    col = lerp(base, srgb((30, 22, 14)), np.clip(1 - borde * 4, 0, 1) ** 1.5)
    h = alto + 0.04 * veta + 0.02 * fino
    col, h = col[::-1].copy(), h[::-1].copy()
    k = 4.0
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    nrm = np.dstack([-dx, dy, np.ones_like(dx)])
    nrm /= np.linalg.norm(nrm, axis=2, keepdims=True)
    return np.clip(col, 0, 1), nrm * 0.5 + 0.5


def membrana_tex():
    n = TEX
    yy, xx = np.mgrid[0:n, 0:n] / n  # yy: root (0) -> tip (1); xx: across the panel
    red = pnoise(n, 40, 30, 1.1, 11)
    red2 = pnoise(n, 90, 70, 1.0, 12)
    nube = pnoise(n, 6, 6, 1.3, 13)
    base = lerp(srgb((196, 104, 26)), srgb((246, 176, 70)), np.clip(0.5 + 0.6 * nube + 0.25 * yy, 0, 1))
    vena = np.clip(1 - np.abs(red) / 0.035, 0, 1) ** 2 * 0.75 + np.clip(1 - np.abs(red2) / 0.025, 0, 1) ** 2 * 0.45
    # The main veins: wavy lines from the root to the edge, forking.
    for i in range(6):
        x0 = (i + 0.5) / 6
        w = 0.05 * np.sin(yy * (5 + i) + i) + 0.03 * np.sin(yy * 17 + i * 2)
        d = np.abs(xx - x0 - w * yy)
        vena = np.maximum(vena, np.clip(1 - d / (0.006 + 0.008 * (1 - yy)), 0, 1))
        for r in range(3):
            y0 = 0.15 + 0.25 * r + 0.07 * i % 0.2
            s = 1 if (i + r) % 2 else -1
            t = np.clip((yy - y0) / 0.35, 0, 1)
            d2 = np.abs(xx - (x0 + w * yy + s * 0.09 * t ** 0.8))
            vena = np.maximum(vena, (yy > y0) * np.clip(1 - d2 / 0.005, 0, 1) * (1 - t))
    vena = np.clip(vena, 0, 1)
    col = lerp(base, srgb((92, 42, 12)), 0.85 * vena)
    # Darker near the bones (the panel's two sides) and towards the scalloped edge.
    borde = np.clip(1 - np.minimum(xx, 1 - xx) / 0.06, 0, 1) ** 2
    col = lerp(col, srgb((96, 60, 30)), 0.5 * borde)
    return np.clip(col, 0, 1)


def imagen(nombre, arr, normal=False):
    n = arr.shape[0]
    img = bpy.data.images.new(nombre, n, n, alpha=False, float_buffer=False)
    if normal:
        img.colorspace_settings.name = "Non-Color"
    rgba = np.dstack([arr, np.ones((n, n, 1), dtype=np.float32)]).astype(np.float32)
    img.pixels.foreach_set(rgba[::-1].ravel())
    img.pack()
    return img


# ── Geometry collector ───────────────────────────────────────────────────────────────────────────────────────────────

class Malla:
    def __init__(self):
        self.v, self.f, self.uv, self.col, self.mat, self.grupo = [], [], [], [], [], []
        # grupo: per vertex, (mode, bones): ("cerca", [allowed]) blends the nearest; ("fijo", name) rigid.

    def vert(self, p, col=(1, 1, 1), grupo=None):
        self.v.append(Vector(p))
        self.col.append(col)
        self.grupo.append(grupo)
        return len(self.v) - 1

    def cara(self, idx, uvs, mat):
        self.f.append(list(idx))
        self.uv.append(list(uvs))
        self.mat.append(mat)


M = Malla()
MATS = ["corteza", "queratina", "membrana", "hierba", "ojo"]
CORTEZA, QUERATINA, MEMBRANA, HIERBA, OJO = range(5)


def catmull(pts, n):
    """n points along a Catmull-Rom curve through pts, evenly by length."""
    pts = [Vector(p) for p in pts]
    if len(pts) == 2:
        return [pts[0].lerp(pts[1], i / (n - 1)) for i in range(n)]
    dense = []
    ext = [pts[0] * 2 - pts[1]] + pts + [pts[-1] * 2 - pts[-2]]
    for i in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[i - 1], ext[i], ext[i + 1], ext[i + 2]
        for k in range(20):
            t = k / 20
            t2, t3 = t * t, t * t * t
            dense.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    dense.append(pts[-1].copy())
    L = [0.0]
    for i in range(1, len(dense)):
        L.append(L[-1] + (dense[i] - dense[i - 1]).length)
    out, j = [], 0
    for i in range(n):
        d = L[-1] * i / (n - 1)
        while j < len(L) - 2 and L[j + 1] < d:
            j += 1
        seg = (L[j + 1] - L[j]) or 1
        out.append(dense[j].lerp(dense[j + 1], (d - L[j]) / seg))
    return out


def marcos(c, up):
    """Parallel-transport frames (tangent, side, up) along the centres c."""
    T = []
    for i in range(len(c)):
        a = c[max(0, i - 1)]
        b = c[min(len(c) - 1, i + 1)]
        T.append((b - a).normalized())
    n = up - T[0] * up.dot(T[0])
    if n.length < 1e-4:
        n = Vector((1, 0, 0)) - T[0] * T[0].x
    n.normalize()
    out = []
    for i, t in enumerate(T):
        if i > 0:
            q = T[i - 1].rotation_difference(t)
            n = (q @ n)
            n = (n - t * n.dot(t)).normalized()
        out.append((t, t.cross(n).normalized(), n))
    return out


def tubo(pts, n, anillo, radio, mat, grupo, up=Vector((0, 0, 1)), color=None, bulto=None, teja=1.0, tapa0=True, tapa1=True):
    """A lofted tube: radio(k) -> (w, h) half-sizes of the ellipse at k (0..1 along); bulto(k, th, p) -> outward offset."""
    c = catmull(pts, n)
    fr = marcos(c, up)
    L = [0.0]
    for i in range(1, n):
        L.append(L[-1] + (c[i] - c[i - 1]).length)
    anillos = []
    # One texture wrap count for the whole tube (a count changing between rings would shear the bark).
    vueltas = max(1, round(max(math.pi * sum(radio(i / (n - 1))) for i in range(n)) / teja * 0.8))
    for i in range(n):
        k = i / (n - 1)
        t, sd, nu = fr[i]
        w, h = radio(k)
        fila = []
        for j in range(anillo + 1):
            th = 2 * math.pi * j / anillo
            dirv = sd * math.cos(th) * w + nu * math.sin(th) * h
            p = c[i] + dirv
            if bulto and (w + h) > 0:
                nn = (sd * math.cos(th) * h + nu * math.sin(th) * w).normalized()
                p = p + nn * bulto(k, th, p, (w + h) / 2)
            col = color(k, th, p) if color else (1, 1, 1)
            fila.append((M.vert(p, col, grupo), (vueltas * j / anillo, L[i] / teja)))
        anillos.append(fila)
    for i in range(n - 1):
        for j in range(anillo):
            a, b = anillos[i][j], anillos[i][j + 1]
            d, e = anillos[i + 1][j], anillos[i + 1][j + 1]
            M.cara([a[0], b[0], e[0], d[0]], [a[1], b[1], e[1], d[1]], mat)
    for tapa, i, sgn in ((tapa0, 0, -1), (tapa1, n - 1, 1)):
        if not tapa:
            continue
        w, h = radio(i / (n - 1))
        if w + h < 1e-4:
            continue
        cen = M.vert(c[i] + fr[i][0] * sgn * 0.3 * min(w, h), anillos[i][0][0] is not None and M.col[anillos[i][0][0]], grupo)
        for j in range(anillo):
            a, b = anillos[i][j], anillos[i][j + 1]
            if sgn > 0:
                M.cara([a[0], b[0], cen], [a[1], b[1], (0.5, 0.5)], mat)
            else:
                M.cara([b[0], a[0], cen], [b[1], a[1], (0.5, 0.5)], mat)
    return c, fr


def cuerno(pts, r0, mat, grupo, c0, c1, anillo=10, n=24, aplanar=1.0):
    """A tapering horn, tusk or claw from its root to a point; colour from c0 (root) to c1 (tip)."""
    def col(k, th, p):
        t = k ** 1.4
        return tuple(c0[i] + (c1[i] - c0[i]) * t for i in range(3))

    def rad(k):
        r = r0 * (1 - k) ** 0.85 + 0.003
        return (r, r * aplanar)

    def anillos(k, th, p, r):
        return 0.04 * r * math.sin(k * 60) if mat == QUERATINA else 0

    tubo(pts, n, anillo, rad, mat, grupo, color=col, bulto=anillos, teja=0.6, tapa1=False)


def lamina(base, punta, ancho, grueso, mat, grupo, col=(1, 1, 1), lado=Vector((1, 0, 0))):
    """A flat shard (bark or a dark fin): a diamond-section cone from its base to its tip."""
    eje = (punta - base)
    t = eje.normalized()
    sd = (lado - t * lado.dot(t)).normalized()
    nu = t.cross(sd).normalized()
    ring = [base + sd * ancho, base + nu * grueso, base - sd * ancho, base - nu * grueso]
    mid = [base + eje * 0.35 + (r - base) * 0.75 for r in ring]
    ids0 = [M.vert(p, col, grupo) for p in ring]
    ids1 = [M.vert(p, col, grupo) for p in mid]
    tip = M.vert(punta, col, grupo)
    for j in range(4):
        a, b = ids0[j], ids0[(j + 1) % 4]
        d, e = ids1[j], ids1[(j + 1) % 4]
        M.cara([a, b, e, d], [(j / 4, 0), ((j + 1) / 4, 0), ((j + 1) / 4, 0.35), (j / 4, 0.35)], mat)
        M.cara([d, e, tip], [(j / 4, 0.35), ((j + 1) / 4, 0.35), (j / 4 + 0.125, 1)], mat)


def hoja_hierba(base, dirv, largo, ancho, grupo, col):
    """One blade of dry red-oat grass: a bent strip (double-sided material)."""
    sd = dirv.cross(Vector((0, 0, 1)))
    if sd.length < 1e-3:
        sd = Vector((1, 0, 0))
    sd = sd.normalized() * ancho
    prev = None
    for i in range(4):
        k = i / 3
        p = base + dirv * largo * k + Vector((0, 0, -0.15 * largo * k * k))
        w = 1 - k
        a = M.vert(p - sd * w, col, grupo)
        b = M.vert(p + sd * w, col, grupo)
        if prev:
            M.cara([prev[0], prev[1], b, a], [(0, (k - 1 / 3)), (1, (k - 1 / 3)), (1, k), (0, k)], HIERBA)
        prev = (a, b)


def ruido(p, f=1.0):
    return noise.noise(Vector((p.x * f, p.y * f, p.z * f)))


# ── Colours (vertex tints over the textures) ─────────────────────────────────────────────────────────────────────────
MUSGO = (0.8, 0.88, 0.62)
VIENTRE = (1.0, 0.94, 0.82)
OSCURO = (0.5, 0.44, 0.36)
BOCA = (0.42, 0.16, 0.12)
MARFIL0, MARFIL1 = (0.6, 0.48, 0.32), (0.95, 0.88, 0.72)
CUERNO0, CUERNO1 = (0.2, 0.13, 0.08), (0.62, 0.5, 0.34)
GARRA0, GARRA1 = (0.16, 0.11, 0.07), (0.62, 0.52, 0.38)
ORO = (0.86, 0.68, 0.3)
PLACA = (0.92, 0.86, 0.72)

# Berón's blueprints (DR-001..015, «Dragon anatomy blueprint», metres): 18.5 m long (head 2.9, neck 2.5, torso 4.2,
# tail 10.5), 24 m of wings (12 each, 5.3 deep), 6.8 m tall; fore leg 2.9 m, hind leg 3.4 m; main horns 1.4 m, tusks
# 0.85 m, secondary horns 0.75 m (x4), lesser horns 0.35 m (x4); dorsal spines 0.55/0.40/0.25 m, tail spines 0.6 m.
NC = 150
ESPINA = ["pecho", "cuello", "cuello2", "cabeza", "vientre", "cadera"] + [f"cola{i}" for i in range(1, 13)]

# ── The body: one skin from the back of the head to the tail's tip ───────────────────────────────────────────────────
CUERPO = [  # f, u, w, h
    (5.05, 3.22, 0.72, 0.78),
    (4.3, 2.95, 0.8, 0.86),
    (3.5, 2.42, 0.98, 1.06),
    (2.7, 1.88, 1.28, 1.4),
    (1.7, 1.42, 1.5, 1.62),
    (0.5, 1.12, 1.46, 1.58),
    (-0.7, 0.96, 1.28, 1.38),
    (-1.6, 0.82, 1.02, 1.08),
    (-2.6, 0.56, 0.74, 0.76),
    (-3.8, 0.12, 0.55, 0.56),
    (-5.0, -0.42, 0.4, 0.4),
    (-6.2, -0.96, 0.28, 0.28),
    (-7.4, -1.44, 0.2, 0.2),
    (-8.5, -1.8, 0.14, 0.14),
    (-9.5, -1.98, 0.1, 0.1),
    (-10.3, -1.9, 0.065, 0.065),
    (-10.9, -1.6, 0.03, 0.03),
]
cen_pts = [P(f, u) for f, u, _, _ in CUERPO]
radios = catmull([Vector((w, h, 0)) for _, _, w, h in CUERPO], NC)


def rad_cuerpo(k):
    r = radios[min(NC - 1, round(k * (NC - 1)))]
    return (r.x, r.y)


def bulto_cuerpo(k, th, p, r):
    # Armour: rows of plates (bumps across and along), knots; flatter towards the tail's tip.
    s = 0.05 * max(0.0, math.sin(th * 9 + 2.5 * ruido(p, 0.8))) + 0.05 * ruido(p, 1.6) + 0.03 * ruido(p, 4.0)
    return r * s * (1.1 - 0.5 * k)


def col_cuerpo(k, th, p):
    sn = math.sin(th)
    c = [1.0, 1.0, 1.0]
    m = max(0.0, sn - 0.5) * 1.4 * (0.5 + 0.5 * ruido(p, 1.1)) * (1 if k < 0.4 else 0.5)
    for i in range(3):
        c[i] += (MUSGO[i] - c[i]) * min(0.6, max(0.0, m))
    if sn < -0.5 and k < 0.45:
        for i in range(3):
            c[i] += (VIENTRE[i] - c[i]) * 0.7
    return tuple(c)


c_cuerpo, fr_cuerpo = tubo(cen_pts, NC, 40, rad_cuerpo, CORTEZA, ("cerca", ESPINA), color=col_cuerpo, bulto=bulto_cuerpo, teja=4.6)


def en_cuerpo(k, th, salir=0.0):
    """A point on the body's skin at k (0 nape .. 1 tail tip), angle th (pi/2 = top), and the outward normal."""
    i = min(NC - 1, max(0, round(k * (NC - 1))))
    t, sd, nu = fr_cuerpo[i]
    w, h = rad_cuerpo(i / (NC - 1))
    d = sd * math.cos(th) * w + nu * math.sin(th) * h
    nn = (sd * math.cos(th) * h + nu * math.sin(th) * w).normalized()
    return c_cuerpo[i] + d + nn * salir, nn, t


def k_de_f(f):
    """The body's k nearest to forward position f."""
    y = -f
    return min(range(NC), key=lambda i: abs(c_cuerpo[i].y - y)) / (NC - 1)


# ── The head (DR-002: 2.9 m long, 1.65 m wide, 2.8 m tall with its horns; the jaw a little open) ─────────────────────
CAB = ("fijo", "cabeza")
QUI = ("fijo", "quijada")
CRANEO = [P(4.75, 3.2), P(5.35, 3.34), P(6.1, 3.24), P(6.85, 3.06), P(7.5, 2.86), P(7.72, 2.8)]


def rad_craneo(k):
    w = [0.74, 0.86, 0.74, 0.54, 0.34, 0.06]
    h = [0.74, 0.8, 0.64, 0.46, 0.3, 0.05]
    x = k * 5
    i = min(4, int(x))
    t = x - i
    ww = w[i] + (w[i + 1] - w[i]) * t
    hh = h[i] + (h[i + 1] - h[i]) * t
    return (ww * (1 + 0.12 * math.exp(-((k - 0.32) / 0.07) ** 2)), hh)  # the brow ridge


def col_craneo(k, th, p):
    return BOCA if math.sin(th) < -0.75 and k > 0.25 else (0.98, 0.94, 0.86)


tubo(CRANEO, 40, 28, rad_craneo, CORTEZA, CAB, color=col_craneo, bulto=lambda k, th, p, r: r * (0.05 * ruido(p, 3) + 0.03 * max(0.0, math.sin(th * 7))), teja=1.6, tapa0=False)
# The lower jaw, open a little, its inside dark.
QUIJADA = [P(5.0, 2.7), P(5.8, 2.38), P(6.6, 2.1), P(7.3, 1.93), P(7.5, 1.92)]
tubo(QUIJADA, 30, 20, lambda k: ((0.62 - 0.34 * k) * (1 - max(0.0, k - 0.85) / 0.17), (0.32 - 0.14 * k) * (1 - max(0.0, k - 0.85) / 0.17)), CORTEZA, QUI,
     color=lambda k, th, p: BOCA if math.sin(th) > 0.6 and k > 0.15 else (0.95, 0.9, 0.82), bulto=lambda k, th, p, r: r * 0.05 * ruido(p, 4), teja=1.4, tapa0=False)
# Teeth along both jaws (DR-002 «dientes»: 0.10 m).
for s in (-1, 1):
    for i in range(11):
        k = i / 10
        f = 6.0 + 1.5 * k
        up = P(f, 2.7 - 0.06 * k, s * (0.6 - 0.3 * k))
        cuerno([up, up + Vector((0, -0.02, -0.07)), up + Vector((0, -0.04, -0.13))], 0.035, QUERATINA, CAB, MARFIL1, (1, 0.97, 0.9), anillo=6, n=6)
        lo = P(f - 0.1, 2.46 - 0.36 * k, s * (0.5 - 0.26 * k))
        cuerno([lo, lo + Vector((0, -0.02, 0.07)), lo + Vector((0, -0.04, 0.12))], 0.03, QUERATINA, QUI, MARFIL1, (1, 0.97, 0.9), anillo=6, n=6)

for s in (-1, 1):
    # Eyes (DR-002: 0.18 x 0.12 m), amber with a slit, under a heavy brow.
    ojo = P(6.05, 3.55, s * 0.64)
    tubo([ojo + Vector((s * -0.05, 0, 0)), ojo + Vector((s * 0.07, 0, 0))], 6, 14, lambda k: (0.09 * math.sin(math.pi * (0.08 + 0.84 * k)), 0.06 * math.sin(math.pi * (0.08 + 0.84 * k))), OJO, CAB,
         color=lambda k, th, p: (0.05, 0.03, 0.01) if k > 0.8 and abs(math.cos(th)) < 0.35 else (0.95, 0.6, 0.12), teja=0.3)
    tubo([P(6.35, 3.78, s * 0.5), P(6.05, 3.84, s * 0.68), P(5.7, 3.78, s * 0.74)], 12, 8, lambda k: (0.09, 0.06), CORTEZA, CAB, color=lambda k, th, p: OSCURO, teja=0.5)
    # Main horns (1.4 m, x2): from the crown, back and up, the tips turning forward.
    cuerno([P(5.3, 3.95, s * 0.45), P(4.9, 4.45, s * 0.65), P(4.62, 5.02, s * 0.78), P(4.78, 5.42, s * 0.74), P(5.05, 5.55, s * 0.68)], 0.17, QUERATINA, CAB, CUERNO0, CUERNO1, anillo=12, n=30)
    # Tusks (0.85 m, x2): from the jaw's corners, up and forward.
    cuerno([P(6.75, 2.2, s * 0.4), P(7.15, 2.4, s * 0.6), P(7.42, 2.85, s * 0.66), P(7.34, 3.22, s * 0.6)], 0.1, QUERATINA, QUI, MARFIL0, MARFIL1, anillo=10, n=22)
    # Secondary horns (0.75 m, x4): from the cheeks, sweeping out and forward.
    cuerno([P(5.35, 2.92, s * 0.72), P(5.62, 2.7, s * 1.02), P(5.92, 2.8, s * 1.17), P(6.05, 3.02, s * 1.2)], 0.085, QUERATINA, CAB, CUERNO0, CUERNO1)
    cuerno([P(5.05, 3.32, s * 0.76), P(5.18, 3.18, s * 1.1), P(5.42, 3.3, s * 1.34), P(5.55, 3.52, s * 1.38)], 0.085, QUERATINA, CAB, CUERNO0, CUERNO1)
    # Lesser horns (0.35 m, x4): on the brow and behind the eye.
    cuerno([P(6.25, 3.82, s * 0.38), P(6.3, 4.02, s * 0.46), P(6.22, 4.14, s * 0.5)], 0.05, QUERATINA, CAB, CUERNO0, CUERNO1, n=12)
    cuerno([P(5.7, 3.98, s * 0.5), P(5.6, 4.18, s * 0.66), P(5.48, 4.26, s * 0.76)], 0.05, QUERATINA, CAB, CUERNO0, CUERNO1, n=12)

# The mane: layers of leaf-shaped bark plates around the back of the head, fanning back and out (on the ear bones,
# so they fan when it plays).
rng = random.Random(5)
for capa in range(4):
    for i in range(19):
        a = -math.pi * 0.95 + math.pi * 1.9 * i / 16 + rng.uniform(-0.06, 0.06)  # around: 0 = top
        s = 1 if math.sin(a) > 0 else -1
        grupo = ("fijo", "cabeza") if abs(math.sin(a)) < 0.35 else ("fijo", "oreja_der" if s > 0 else "oreja_izq")
        r0 = 0.74 + 0.1 * capa
        base = P(5.15 - 0.34 * capa, 3.3 + r0 * math.cos(a), r0 * math.sin(a) * 1.05)
        fuera = Vector((math.sin(a), 0, math.cos(a)))
        largo = (1.25 - 0.15 * capa) * rng.uniform(0.8, 1.1) * (0.7 if math.cos(a) < -0.3 else 1)
        punta = base + (fuera * 0.75 + Vector((0, 0.7, 0))).normalized() * largo
        lamina(base, punta, largo * 0.32, 0.03, CORTEZA, grupo, col=PLACA if capa < 2 else (0.82, 0.86, 0.66), lado=Vector((0, 1, 0)).cross(fuera))
# A crest of spines down the head's midline.
for i in range(6):
    f = 6.2 - 0.3 * i
    base = P(f, 3.78 + 0.08 * i + (0.1 if i > 2 else 0))
    lamina(base, base + Vector((0, 0.18, 0.22 + 0.04 * i)), 0.08, 0.02, QUERATINA, CAB, col=CUERNO0, lado=Vector((0, 1, 0)))

# ── The legs (DR-008: fore 2.9 m; DR-009: hind 3.4 m; DR-010: claws 0.29–0.40 m) ──────────────────────────────────────
PATAS = {
    # fore legs hanging forward with their talons open; hind legs trailing (the flying reference).
    "del": dict(pts=[(1.8, 0.75), (2.55, -0.45), (3.05, -1.55), (3.42, -1.95)], s=1.42, r=(0.8, 0.56, 0.42, 0.34), padre="pecho", garra=0.36),
    "tras": dict(pts=[(-1.15, 0.5), (-0.35, -0.9), (-1.45, -1.95), (-1.85, -2.62)], s=1.3, r=(0.95, 0.62, 0.42, 0.34), padre="cadera", garra=0.4),
}
for nombre, d in PATAS.items():
    for s in (-1, 1):
        suf = "_der" if s > 0 else "_izq"
        huesos = [d["padre"], f"muslo_{nombre}{suf}", f"canilla_{nombre}{suf}", f"pie_{nombre}{suf}"]
        pts = [P(f, u, s * d["s"] * (0.55 if i == 0 else 1 + 0.05 * i)) for i, (f, u) in enumerate(d["pts"])]
        rr = d["r"]

        def rad_pata(k, rr=rr):
            x = k * 3
            i = min(2, int(x))
            t = x - i
            r = rr[i] + (rr[i + 1] - rr[i]) * t
            r *= 1 + 0.18 * math.exp(-((k - 0.36) / 0.06) ** 2) + 0.12 * math.exp(-((k - 0.68) / 0.05) ** 2)  # knee, wrist
            return (r, r * 1.05)

        tubo(pts, 44, 18, rad_pata, CORTEZA, ("cerca", huesos), up=Vector((0, -1, 0)), color=lambda k, th, p: (0.95, 0.92, 0.84),
             bulto=lambda k, th, p, r: r * (0.08 * max(0.0, math.sin(th * 7 + 2 * ruido(p, 1.2))) + 0.06 * ruido(p, 3.0)), teja=1.4, tapa0=False)
        # Armour plates down the front of the leg.
        for j in range(5):
            k = 0.12 + 0.13 * j
            seg = min(2, int(k * 3))
            q = pts[seg].lerp(pts[seg + 1], k * 3 - seg)
            dirl = (pts[seg + 1] - pts[seg]).normalized()
            fuera = (Vector((s * 0.6, -0.8, 0.1)) - dirl * Vector((s * 0.6, -0.8, 0.1)).dot(dirl)).normalized()
            rr0 = rad_pata(k)[0]
            b = q + fuera * rr0 * 0.85
            lamina(b, b + (dirl * 0.8 + fuera * 0.35).normalized() * 0.42, 0.18, 0.03, CORTEZA, ("fijo", huesos[1 + seg]), col=PLACA, lado=fuera.cross(dirl))
        # Four hooked talons on each foot, spread, curling down (and a dew claw behind).
        pie = pts[-1]
        dirp = (pts[-1] - pts[-2]).normalized()
        L = d["garra"]
        for t in range(5):
            a = (t - 1.5) * 0.34 if t < 4 else 0
            ade = Vector((0, -1, 0)) if nombre == "del" else Vector((0, 0.35, -1)).normalized()
            if t == 4:
                ade = -ade
            raiz = pie + Vector((s, 0, 0)) * (a * 0.36) + dirp * 0.05
            q = Quaternion(Vector((0, 0, 1)), -a * 0.6 * s)
            d1 = (q @ (dirp * 0.6 + ade * 0.5)).normalized()
            p1 = raiz + d1 * (0.3 if t < 4 else 0.1)
            p2 = p1 + (q @ (dirp * 0.3 + Vector((0, 0, -1)) * 0.6 + ade * 0.2)).normalized() * L * 0.7
            p3 = p2 + (q @ (Vector((0, 0, -1)) * 0.3 - ade * 0.5)).normalized() * L * 0.55
            cuerno([raiz, p1, p2, p3], 0.085, QUERATINA, ("fijo", huesos[-1]), GARRA0, GARRA1, anillo=8, n=16)

# ── The wings (DR-006: 24 m of span, 12 m each, 5.3 m deep; DR-007: shoulder, elbow, wrist, 4 fingers) ───────────────
ALA = dict(
    S=(2.0, 2.55, 1.05), E=(2.85, 3.3, 3.25), W=(2.2, 3.75, 5.65),
    dedos=[((1.85, 3.95, 8.6), (1.15, 3.85, 12.0)), ((0.9, 3.65, 8.25), (-0.95, 3.25, 10.85)),
           ((0.0, 3.25, 7.45), (-2.55, 2.5, 8.85)), ((-0.6, 2.85, 6.45), (-3.55, 2.0, 6.25))],
    F=(-2.2, 1.05, 1.0),
)
PU, PV = 20, 12
for s in (-1, 1):
    suf = "_der" if s > 0 else "_izq"
    A = lambda t: P(t[0], t[1], s * t[2])
    S, E, W, F = A(ALA["S"]), A(ALA["E"]), A(ALA["W"]), A(ALA["F"])
    dedos = [(A(m), A(t)) for m, t in ALA["dedos"]]
    hb = [f"ala_brazo{suf}", f"ala_antebrazo{suf}", f"ala_mano{suf}"]
    hd = [[f"dedo{i + 1}a{suf}", f"dedo{i + 1}b{suf}"] for i in range(4)]
    todos = ["pecho", "vientre"] + hb + sum(hd, [])
    bark = lambda k, th, p: (0.92, 0.88, 0.76)
    nudo = lambda k, th, p, r: r * 0.1 * ruido(p, 5)
    tubo([S, S.lerp(E, 0.5) + Vector((0, 0, 0.14)), E], 18, 14, lambda k: ((0.32 - 0.1 * k) * (1 + 0.3 * math.exp(-((k - 1) / 0.12) ** 2)),) * 2, CORTEZA, ("cerca", ["pecho", hb[0], hb[1]]), color=bark, bulto=nudo, tapa0=False, teja=1.2)
    tubo([E, E.lerp(W, 0.5) + Vector((0, 0, 0.1)), W], 20, 12, lambda k: ((0.21 - 0.06 * k) * (1 + 0.35 * math.exp(-((k - 1) / 0.1) ** 2)),) * 2, CORTEZA, ("cerca", [hb[0], hb[1], hb[2]]), color=bark, bulto=nudo, teja=1.2)
    for i, (m, t) in enumerate(dedos):
        # Each finger with its knuckles (DR-007 «dedos alares»), tapering to a claw.
        tubo([W, m, t], 34, 8, lambda k: ((0.12 - 0.1 * k) * (1 + 0.3 * math.exp(-((k - 0.47) / 0.04) ** 2)),) * 2, CORTEZA, ("cerca", [hb[2]] + hd[i]), color=bark, bulto=nudo, teja=1.0)
        cuerno([t, t + (t - m).normalized() * 0.18, t + (t - m).normalized() * 0.3 + Vector((0, 0, -0.08))], 0.04, QUERATINA, ("fijo", hd[i][1]), GARRA0, GARRA1, anillo=6, n=8)
    # The thumb: a hooked claw on the wrist, forward and up.
    cuerno([W + Vector((0, -0.05, 0.1)), W + Vector((s * 0.05, -0.5, 0.45)), W + Vector((s * 0.02, -0.85, 0.25)), W + Vector((0, -0.9, -0.02))], 0.12, QUERATINA, ("fijo", hb[2]), GARRA0, GARRA1)
    # Spurs along the arm's leading edge.
    for j in range(4):
        b = S.lerp(E, 0.3 + 0.2 * j) if j < 2 else E.lerp(W, 0.2 + 0.25 * (j - 2))
        lamina(b + Vector((0, 0, 0.18)), b + Vector((0, 0.25, 0.48)), 0.06, 0.03, QUERATINA, ("cerca", hb), col=CUERNO0)

    def por(ps, u):
        Ls = [(ps[i + 1] - ps[i]).length for i in range(len(ps) - 1)]
        d = u * sum(Ls)
        for i, l in enumerate(Ls):
            if d <= l or i == len(Ls) - 1:
                return ps[i].lerp(ps[i + 1], min(1, d / (l or 1)))
            d -= l
        return ps[-1]

    paneles = [([S, E, W, dedos[3][0], dedos[3][1]], [S, S.lerp(F, 0.6), F, F.lerp(dedos[3][1], 0.5), dedos[3][1]])]
    for i in range(3):
        paneles.append(([W, dedos[i][0], dedos[i][1]], [W, dedos[i + 1][0], dedos[i + 1][1]]))
    for q, (b1, b2) in enumerate(paneles):
        g = []
        for i in range(PU + 1):
            u = i / PU
            L1, L2 = por(b1, u), por(b2, u)
            fila = []
            for j in range(PV + 1):
                b = j / PV
                p = L1.lerp(L2, b)
                if q == 0:
                    tira = math.sin(math.pi * b) * (0.25 + 0.75 * u) * math.sin(math.pi * min(1, u * 1.2)) * 0.55
                    p = p.lerp(L1, 0.12 * tira * b)
                else:
                    tira = math.sin(math.pi * b) * u ** 3
                    p = p.lerp(W, 0.2 * tira)  # scalloped between the finger tips
                p = p + Vector((0, 0, -0.3 * math.sin(math.pi * b) * math.sin(math.pi * u)))  # bellied by the air
                fila.append(M.vert(p, (1, 1, 1), ("cerca", todos)))
            g.append(fila)
        for i in range(PU):
            for j in range(PV):
                cara = [g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]]
                uv = [(j / PV, i / PU), (j / PV, (i + 1) / PU), ((j + 1) / PV, (i + 1) / PU), ((j + 1) / PV, i / PU)]
                M.cara(cara, uv, MEMBRANA)

# ── Dorsal spines and plates (DR-012: 0.55 / 0.40 / 0.25 m), tail spines (DR-011: to 0.6 m), armour (DR-005, DR-013) ─
rng = random.Random(3)
for i in range(96):
    k = 0.02 + 0.97 * i / 95
    f = c_cuerpo[min(NC - 1, round(k * (NC - 1)))]
    cola = k > 0.42
    # The size along the back: smaller on the neck, biggest over the shoulders and hips, long on the tail's root.
    tam = 0.25 + 0.3 * math.exp(-((k - 0.25) / 0.12) ** 2) + 0.2 * math.exp(-((k - 0.4) / 0.08) ** 2) + (0.15 * math.exp(-((k - 0.5) / 0.12) ** 2) if cola else 0)
    tam *= (1 - 0.7 * max(0.0, k - 0.6) / 0.4) * rng.uniform(0.85, 1.1)
    base, nn, t = en_cuerpo(k, math.pi / 2, -0.05)
    lamina(base, base + (nn * 0.85 - t * 0.6).normalized() * tam, tam * 0.3, tam * 0.07, QUERATINA, ("cerca", ESPINA), col=CUERNO0, lado=t)
    if i % 2 == 0:
        for s in (-1, 1):
            # A row of shorter spines either side of the ridge; on the tail, its side fringes.
            th = math.pi / 2 - s * (0.45 if not cola else 1.15)
            base, nn, t = en_cuerpo(k, th, -0.03)
            l2 = tam * (0.55 if not cola else 0.75)
            lamina(base, base + (nn * 0.7 - t * 0.7).normalized() * l2, l2 * 0.28, l2 * 0.06, QUERATINA if cola else CORTEZA, ("cerca", ESPINA), col=CUERNO0 if cola else PLACA, lado=t)
# Armour: overlapping bark plates lying on the chest, shoulders and flanks, pointing back (DR-005, DR-013 «placa
# grande» 0.45 m), and gold grass tufts among the dorsal spines.
for i in range(300):
    k = rng.uniform(0.0, 0.5) ** 1.2
    th = rng.uniform(-0.2, math.pi + 0.2)
    if rng.random() < 0.5:
        th = math.pi - th
    th = math.pi / 2 + (th - math.pi / 2) * 1.15
    base, nn, t = en_cuerpo(k, th, -0.02)
    largo = rng.uniform(0.38, 0.62) * (1.15 - 0.6 * k)
    punta = base + (-t * 0.88 + nn * 0.38).normalized() * largo
    lamina(base, punta, largo * 0.42, 0.025, CORTEZA, ("cerca", ESPINA), col=PLACA if rng.random() < 0.7 else MUSGO, lado=nn.cross(t))
for i in range(34):
    k = 0.08 + 0.4 * i / 33
    for b in range(4):
        th = math.pi / 2 + rng.uniform(-0.6, 0.6)
        base, nn, t = en_cuerpo(k, th, -0.03)
        dd = (nn * 0.8 - t * 0.5 + Vector((rng.uniform(-.3, .3), rng.uniform(-.3, .3), 0))).normalized()
        hoja_hierba(base, dd, rng.uniform(0.25, 0.45), 0.035, ("cerca", ESPINA), ORO if rng.random() < 0.6 else (0.62, 0.7, 0.3))

# ── Armature ─────────────────────────────────────────────────────────────────────────────────────────────────────────
HUESOS = []  # (name, head, tail, parent)


def hueso(n, a, b, padre=None):
    HUESOS.append((n, Vector(a), Vector(b), padre))


hueso("raiz", P(1.0, 1.2), P(1.0, 1.8))
hueso("pecho", P(1.0, 1.2), P(2.7, 1.88), "raiz")
hueso("cuello", P(2.7, 1.88), P(3.8, 2.6), "pecho")
hueso("cuello2", P(3.8, 2.6), P(4.8, 3.2), "cuello")
hueso("cabeza", P(4.8, 3.2), P(7.6, 2.9), "cuello2")
hueso("quijada", P(5.0, 2.7), P(7.35, 1.92), "cabeza")
for s in (-1, 1):
    hueso("oreja_der" if s > 0 else "oreja_izq", P(5.0, 3.3, s * 0.55), P(4.7, 3.4, s * 1.4), "cabeza")
hueso("vientre", P(1.0, 1.2), P(-1.6, 0.82), "raiz")
hueso("cadera", P(-1.6, 0.82), P(-2.6, 0.56), "vientre")
colap = catmull([P(f, u) for f, u, _, _ in CUERPO[8:]], 13)
for i in range(12):
    hueso(f"cola{i + 1}", colap[i], colap[i + 1], "cadera" if i == 0 else f"cola{i}")
for nombre, d in PATAS.items():
    for s in (-1, 1):
        suf = "_der" if s > 0 else "_izq"
        pts = [P(f, u, s * d["s"] * (0.55 if i == 0 else 1 + 0.05 * i)) for i, (f, u) in enumerate(d["pts"])]
        hueso(f"muslo_{nombre}{suf}", pts[0], pts[1], d["padre"])
        hueso(f"canilla_{nombre}{suf}", pts[1], pts[2], f"muslo_{nombre}{suf}")
        hueso(f"pie_{nombre}{suf}", pts[2], pts[3], f"canilla_{nombre}{suf}")
for s in (-1, 1):
    suf = "_der" if s > 0 else "_izq"
    A = lambda t: P(t[0], t[1], s * t[2])
    S, E, W = A(ALA["S"]), A(ALA["E"]), A(ALA["W"])
    hueso(f"ala_brazo{suf}", S, E, "pecho")
    hueso(f"ala_antebrazo{suf}", E, W, f"ala_brazo{suf}")
    m2 = A(ALA["dedos"][1][0])
    hueso(f"ala_mano{suf}", W, W.lerp(m2, 0.25), f"ala_antebrazo{suf}")
    for i, (m, t) in enumerate(ALA["dedos"]):
        hueso(f"dedo{i + 1}a{suf}", W, A(m), f"ala_mano{suf}")
        hueso(f"dedo{i + 1}b{suf}", A(m), A(t), f"dedo{i + 1}a{suf}")

ORIGEN = P(2.0, 1.6)  # the wings' roots, on the body's axis

# ── Build the Blender objects ────────────────────────────────────────────────────────────────────────────────────────
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

me = bpy.data.meshes.new("dragon-sabana")
verts = [v - ORIGEN for v in M.v]
me.from_pydata([tuple(v) for v in verts], [], M.f)
me.update()
uvl = me.uv_layers.new(name="UVMap")
for poly, uvs in zip(me.polygons, M.uv):
    for li, uv in zip(poly.loop_indices, uvs):
        uvl.data[li].uv = uv
for poly, m in zip(me.polygons, M.mat):
    poly.material_index = m
    poly.use_smooth = True
# Every face outward (the lofted tubes came out wound inward, so the game, culling back faces, showed them hollow).
bm = bmesh.new()
bm.from_mesh(me)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bm.to_mesh(me)
bm.free()
me.update()
ca = me.color_attributes.new("Color", "BYTE_COLOR", "POINT")
for i, c in enumerate(M.col):
    ca.data[i].color = (c[0], c[1], c[2], 1.0)
me.color_attributes.active_color = ca
cuerpo = bpy.data.objects.new("dragon-sabana", me)
scene.collection.objects.link(cuerpo)

# Materials.
col_c, nrm_c = corteza_tex()
img_c = imagen("corteza", col_c)
img_n = imagen("corteza-normal", nrm_c, normal=True)
img_m = imagen("membrana", membrana_tex())


def material(nombre, color=None, img=None, nrm=None, rough=0.9, emis=None, emis_img=None, emis_f=0.0, doble=False):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    vc = nt.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Color"
    if img:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = img
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        nt.links.new(t.outputs["Color"], mix.inputs[6])
        nt.links.new(vc.outputs["Color"], mix.inputs[7])
        nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    else:
        nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    if nrm:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = nrm
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = 1.0
        nt.links.new(t.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    if emis_img or emis:
        if emis_img:
            t = nt.nodes.new("ShaderNodeTexImage")
            t.image = emis_img
            nt.links.new(t.outputs["Color"], bsdf.inputs["Emission Color"])
        else:
            bsdf.inputs["Emission Color"].default_value = (*emis, 1)
        bsdf.inputs["Emission Strength"].default_value = emis_f
    m.use_backface_culling = False
    # Two-sided everywhere: the limbs' open roots inside the body and the thin shards are never seen through.
    m.use_backface_culling_shadow = False
    return m


for m in (
    material("corteza", img=img_c, nrm=img_n, rough=0.95),
    material("queratina", rough=0.45),
    material("membrana", img=img_m, rough=0.7, emis_img=img_m, emis_f=0.35, doble=True),
    material("hierba", rough=0.9, doble=True),
    material("ojo", rough=0.2, emis=(0.85, 0.45, 0.08), emis_f=0.6),
):
    me.materials.append(m)

# Armature.
arm_d = bpy.data.armatures.new("esqueleto")
arm = bpy.data.objects.new("esqueleto", arm_d)
scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode="EDIT")
eb = {}
for n, a, b, padre in HUESOS:
    e = arm_d.edit_bones.new(n)
    e.head, e.tail = a - ORIGEN, b - ORIGEN
    if padre:
        e.parent = eb[padre]
    eb[n] = e
bpy.ops.object.mode_set(mode="OBJECT")

# Weights: each vertex to the nearest of its allowed bones (rigid pieces to one), blended by inverse distance.
seg = {n: (a - ORIGEN, b - ORIGEN) for n, a, b, _ in HUESOS}
grupos = {n: cuerpo.vertex_groups.new(name=n) for n, *_ in HUESOS}


def dist_seg(p, a, b):
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / (ab.length_squared or 1)))
    return (p - (a + ab * t)).length


for i, (p, g) in enumerate(zip(verts, M.grupo)):
    modo, hs = g
    if modo == "fijo":
        grupos[hs].add([i], 1.0, "REPLACE")
        continue
    ds = sorted(((dist_seg(p, *seg[h]), h) for h in hs if h != "raiz"), key=lambda x: x[0])[:3]
    ws = [(1.0 / (d + 0.05) ** 4, h) for d, h in ds]
    tot = sum(w for w, _ in ws)
    for w, h in ws:
        if w / tot > 0.02:
            grupos[h].add([i], w / tot, "REPLACE")

cuerpo.parent = arm
mod = cuerpo.modifiers.new("esqueleto", "ARMATURE")
mod.object = arm

# The face's anchors for the shared expressive face (eyes and mouth), on the head bone.
for nombre, pos in (("ojo-izq", P(6.05, 3.55, -0.7)), ("ojo-der", P(6.05, 3.55, 0.7)), ("mandibula", P(6.9, 2.3, 0))):
    e = bpy.data.objects.new(nombre, None)
    e.empty_display_size = 0.15
    scene.collection.objects.link(e)
    e.parent = arm
    e.parent_type = "BONE"
    e.parent_bone = "cabeza"
    bpy.context.view_layer.update()
    e.matrix_world = Matrix.Translation(pos - ORIGEN)

# ── The wing-beat clip «aleteo» (1 s, 24 fps), to preview in Blender and for any player of the .glb ─────────────────
scene.render.fps = 24
scene.frame_start, scene.frame_end = 1, 24
arm.animation_data_create()
act = bpy.data.actions.new("aleteo")
arm.animation_data.action = act
FORWARD = Vector((0, -1, 0))


def girar(pb, eje_mundo, ang):
    """A pose rotation about an armature-space axis at rest."""
    r = pb.bone.matrix_local.to_3x3().inverted() @ eje_mundo
    pb.rotation_mode = "QUATERNION"
    pb.rotation_quaternion = Quaternion(r.normalized(), ang)


for fr in range(1, 25):
    ph = 2 * math.pi * (fr - 1) / 24
    bate = math.sin(ph)
    for s in (-1, 1):
        suf = "_der" if s > 0 else "_izq"
        pose = arm.pose.bones
        girar(pose[f"ala_brazo{suf}"], FORWARD, -s * 0.55 * bate)
        girar(pose[f"ala_antebrazo{suf}"], FORWARD, -s * 0.25 * math.sin(ph - 0.6))
        girar(pose[f"ala_mano{suf}"], FORWARD, -s * 0.18 * math.sin(ph - 1.0))
        for i in range(4):
            girar(pose[f"dedo{i + 1}a{suf}"], FORWARD, -s * 0.1 * math.sin(ph - 1.3))
        for n in (f"ala_brazo{suf}", f"ala_antebrazo{suf}", f"ala_mano{suf}") + tuple(f"dedo{i + 1}a{suf}" for i in range(4)):
            pose[n].keyframe_insert("rotation_quaternion", frame=fr)
    for i in range(12):
        pb = arm.pose.bones[f"cola{i + 1}"]
        girar(pb, Vector((0, 0, 1)), 0.06 * math.sin(ph - i * 0.5))
        pb.keyframe_insert("rotation_quaternion", frame=fr)
    pb = arm.pose.bones["quijada"]
    girar(pb, Vector((1, 0, 0)), 0.06 + 0.06 * math.sin(ph))
    pb.keyframe_insert("rotation_quaternion", frame=fr)
    pb = arm.pose.bones["raiz"]
    pb.location = (0, 0, 0.12 * math.sin(ph + math.pi))
    pb.keyframe_insert("location", frame=fr)
arm.animation_data.action = act
if hasattr(act, "use_cyclic"):
    act.use_cyclic = True
scene.frame_set(1)

stats = {"verts": len(me.vertices), "faces": len(me.polygons), "bones": len(HUESOS)}
print("DRAGON", stats)

# ── Save, export ─────────────────────────────────────────────────────────────────────────────────────────────────────
if OUT_BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
os.makedirs(os.path.dirname(OUT_GLB) or ".", exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=OUT_GLB, export_format="GLB", export_yup=True, export_skins=True, export_animations=True,
    export_vertex_color="ACTIVE", export_image_format="JPEG", export_jpeg_quality=86, export_apply=False,
)
print("GLB", OUT_GLB, os.path.getsize(OUT_GLB))

# ── Renders for checking against the picture ─────────────────────────────────────────────────────────────────────────
if OUT_RENDERS:
    os.makedirs(OUT_RENDERS, exist_ok=True)
    scene.frame_set(19)  # wings up
    world = bpy.data.worlds.new("cielo")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.85, 0.7, 0.5, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.9
    scene.world = world
    sol = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
    sol.data.energy = 3.5
    sol.data.color = (1, 0.86, 0.66)
    sol.rotation_euler = (math.radians(60), 0, math.radians(-120))
    scene.collection.objects.link(sol)
    cam = bpy.data.objects.new("camara", bpy.data.cameras.new("camara"))
    cam.data.lens = 35
    cam.data.clip_end = 500
    scene.collection.objects.link(cam)
    scene.camera = cam
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x, scene.render.resolution_y = 1200, 800
    scene.render.image_settings.file_format = "JPEG"
    # Whole body nose-up as it flies (the picture).
    arm.rotation_euler = (math.radians(-12), 0, 0)
    VISTAS = {
        "foto": ((-21.0, -13.0, -8.0), (0.0, -1.0, 0.0)),   # from below, in front and to its left (the picture's angle)
        "lado": ((-32.0, 2.5, 0.5), (0.0, 2.5, 0.0)),
        "frente": ((0.0, -34.0, 1.5), (0.0, 0.0, 0.8)),
        "arriba": ((0.0, 2.5, 40.0), (0.0, 2.5, 0.0)),
        "cabeza": ((-5.0, -8.5, 1.8), (0.0, -4.6, 1.6)),
    }
    for nombre, (pos, mira) in VISTAS.items():
        cam.location = Vector(pos)
        d = Vector(mira) - Vector(pos)
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = os.path.join(OUT_RENDERS, f"dragon-{nombre}.jpg")
        bpy.ops.render.render(write_still=True)
    print("RENDERS", OUT_RENDERS)
