# The savanna's guardian dragon, modelled in Blender after Berón's picture (docs/design/referencias/dragon-sabana.jpg).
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
    n = TEX
    fis = pnoise(n, 5, 1.3, 1.4, 1)  # lengthwise fissures
    fis2 = pnoise(n, 9, 2.2, 1.3, 2)
    cruz = pnoise(n, 2.5, 14, 1.3, 3)  # short cross cracks
    placa = pnoise(n, 8, 4, 1.2, 4)
    fino = pnoise(n, 90, 60, 1.0, 5)
    liq = pnoise(n, 60, 60, 1.0, 6)
    mus = pnoise(n, 8, 8, 1.2, 7)
    grieta = np.clip(1 - np.abs(fis) / 0.11, 0, 1) ** 1.2
    grieta = np.maximum(grieta, 0.85 * np.clip(1 - np.abs(fis2) / 0.06, 0, 1) ** 1.5)
    grieta = np.maximum(grieta, 0.75 * np.clip(1 - np.abs(cruz) / 0.05, 0, 1) ** 1.5 * (placa > -0.1))
    # Plates: pale grey-olive on their ridges, darker olive-brown towards the fissures.
    lomo = np.clip(1 - grieta * 1.6, 0, 1)
    base = lerp(srgb((96, 92, 62)), srgb((166, 162, 128)), np.clip(0.35 + 0.5 * placa + 0.45 * lomo, 0, 1))
    base = base * (0.92 + 0.12 * fino[..., None])
    musgo = np.clip((mus - 0.15) * 3, 0, 1)
    base = lerp(base, srgb((96, 120, 46)), 0.65 * musgo * np.clip(0.4 + grieta, 0, 1))
    lic = np.clip((liq - 0.45) * 5, 0, 1)
    base = lerp(base, srgb((184, 188, 158)), 0.7 * lic)
    col = lerp(base, srgb((34, 27, 19)), 0.92 * grieta)
    alto = 1.0 - grieta + 0.25 * placa + 0.08 * fino
    # Normal map from the height (tileable: rolled differences).
    k = 3.2
    dx = (np.roll(alto, -1, 1) - np.roll(alto, 1, 1)) * k
    dy = (np.roll(alto, -1, 0) - np.roll(alto, 1, 0)) * k
    nrm = np.dstack([-dx, -dy, np.ones_like(dx)])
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
MUSGO = (0.72, 0.92, 0.5)
VIENTRE = (1.0, 0.95, 0.86)
OSCURO = (0.55, 0.5, 0.42)
MARFIL0, MARFIL1 = (0.62, 0.52, 0.38), (0.93, 0.87, 0.74)
CUERNO0, CUERNO1 = (0.16, 0.12, 0.09), (0.72, 0.64, 0.5)
GARRA0, GARRA1 = (0.12, 0.09, 0.07), (0.45, 0.4, 0.33)
ORO = (0.86, 0.68, 0.3)

ESPINA = ["pecho", "cuello", "cabeza", "vientre", "cadera"] + [f"cola{i}" for i in range(1, 9)]

# ── The body: one skin from the face to the curled tail ──────────────────────────────────────────────────────────────
CUERPO = [  # f, u, w, h
    (3.88, 1.02, 0.46, 0.52),
    (3.48, 1.38, 0.68, 0.74),
    (2.98, 1.50, 0.82, 0.82),
    (2.45, 1.30, 0.84, 0.88),
    (1.95, 1.15, 1.02, 1.12),
    (1.30, 1.02, 1.36, 1.50),
    (0.50, 0.66, 1.56, 1.48),
    (-0.40, 0.40, 1.34, 1.26),
    (-1.30, 0.30, 1.02, 0.95),
    (-2.20, 0.12, 0.64, 0.58),
    (-3.10, -0.28, 0.42, 0.40),
    (-3.90, -0.78, 0.30, 0.28),
    (-4.60, -1.32, 0.22, 0.20),
    (-5.20, -1.86, 0.16, 0.15),
    (-5.62, -2.32, 0.12, 0.11),
    (-5.78, -2.78, 0.09, 0.09),
    (-5.56, -3.04, 0.07, 0.07),
    (-5.24, -2.92, 0.05, 0.05),
    (-5.12, -2.66, 0.02, 0.02),
]
NC = 110
cen_pts = [P(f, u) for f, u, _, _ in CUERPO]
radios = catmull([Vector((w, h, 0)) for _, _, w, h in CUERPO], NC)


def rad_cuerpo(k):
    r = radios[min(NC - 1, round(k * (NC - 1)))]
    return (r.x, r.y)


def bulto_corteza(k, th, p, r):
    # Bark: lengthwise ridges (plates), knobs, and the hump's rolls; less towards the tail's tip.
    s = 0.07 * max(0.0, math.sin(th * 11 + 3 * ruido(p, 0.9))) + 0.06 * ruido(p, 1.7) + 0.035 * ruido(p, 4.5)
    return r * s * (1.1 - 0.6 * k)


def col_cuerpo(k, th, p):
    sn = math.sin(th)
    c = list((1, 1, 1))
    m = max(0.0, sn - 0.35) * 1.6 * (0.6 + 0.4 * ruido(p, 1.3)) * (1 if k < 0.55 else 0.6)
    for i in range(3):
        c[i] = c[i] + (MUSGO[i] - c[i]) * min(0.8, max(0, m))
    if sn < -0.55 and k < 0.6:
        for i in range(3):
            c[i] = c[i] + (VIENTRE[i] - c[i]) * 0.6
    if k > 0.6:
        for i in range(3):
            c[i] *= 1 - 0.25 * (k - 0.6)
    return tuple(c)


c_cuerpo, fr_cuerpo = tubo(cen_pts, NC, 36, rad_cuerpo, CORTEZA, ("cerca", ESPINA), color=col_cuerpo, bulto=bulto_corteza, teja=1.8)


def en_cuerpo(k, th, salir=0.0):
    """A point on the body's skin at k (0 face .. 1 tail tip), angle th (pi/2 = top), and the outward normal."""
    i = min(NC - 1, max(0, round(k * (NC - 1))))
    t, sd, nu = fr_cuerpo[i]
    w, h = rad_cuerpo(i / (NC - 1))
    d = sd * math.cos(th) * w + nu * math.sin(th) * h
    nn = (sd * math.cos(th) * h + nu * math.sin(th) * w).normalized()
    return c_cuerpo[i] + d + nn * salir, nn, t


# ── The head ─────────────────────────────────────────────────────────────────────────────────────────────────────────
CAB = ("fijo", "cabeza")
# The trunk: ringed, hanging down and curling forward at the tip.
TROMPA = [P(3.92, 0.98), P(4.28, 0.48), P(4.44, -0.08), P(4.5, -0.6), P(4.64, -0.96), P(4.9, -1.06), P(5.06, -0.9)]


def rad_trompa(k):
    r = 0.33 + (0.085 - 0.33) * k
    r *= 1 + 0.05 * math.sin(k * 120)  # the rings
    return (r, r * 0.92)


tubo(TROMPA, 48, 16, rad_trompa, CORTEZA, ("cerca", ["cabeza", "trompa1", "trompa2", "trompa3", "trompa4"]), up=Vector((0, -1, 0)),
     color=lambda k, th, p: (0.95, 0.93, 0.88), bulto=lambda k, th, p, r: r * 0.04 * ruido(p, 6), teja=0.8)
# Mouth: the lower lip under the trunk's root.
tubo([P(3.3, 0.6, -0.3), P(3.66, 0.52, 0), P(3.3, 0.6, 0.3)], 14, 10, lambda k: (0.09, 0.07), CORTEZA, CAB, color=lambda k, th, p: OSCURO, teja=0.6)

for s in (-1, 1):
    # Eyes: small, amber, deep under a bark brow.
    ojo = P(3.32, 1.36, s * 0.62)
    tubo([ojo + Vector((s * -0.04, 0, 0)), ojo + Vector((s * 0.06, 0, 0))], 6, 12, lambda k: (0.085 * math.sin(math.pi * (0.08 + 0.84 * k)),) * 2, OJO, CAB, color=lambda k, th, p: (0.06, 0.03, 0.01) if k > 0.85 else (0.95, 0.55, 0.1), teja=0.3)
    tubo([P(3.5, 1.52, s * 0.55), P(3.32, 1.56, s * 0.7), P(3.1, 1.5, s * 0.66)], 10, 8, lambda k: (0.07, 0.05), CORTEZA, CAB, color=lambda k, th, p: OSCURO, teja=0.5)
    # The great ivory tusks, forward and sweeping up; a smaller ivory pair below.
    cuerno([P(3.72, 0.78, s * 0.38), P(4.2, 0.48, s * 0.52), P(4.8, 0.42, s * 0.62), P(5.32, 0.68, s * 0.62), P(5.62, 1.1, s * 0.54)], 0.15, QUERATINA, CAB, MARFIL0, MARFIL1, anillo=12)
    cuerno([P(3.62, 0.58, s * 0.28), P(4.0, 0.22, s * 0.44), P(4.46, 0.14, s * 0.52), P(4.82, 0.36, s * 0.48)], 0.09, QUERATINA, CAB, MARFIL0, MARFIL1)
    # Dark cheek horns, curving forward and up.
    cuerno([P(3.42, 0.98, s * 0.6), P(3.82, 1.06, s * 0.86), P(4.12, 1.38, s * 0.9)], 0.08, QUERATINA, CAB, CUERNO0, CUERNO1)
    cuerno([P(3.12, 0.78, s * 0.66), P(3.55, 0.74, s * 0.98), P(3.86, 1.0, s * 1.06)], 0.07, QUERATINA, CAB, CUERNO0, CUERNO1)
    # The crescent horns from the crown: up, out, then forward like a buffalo's.
    cuerno([P(3.0, 1.95, s * 0.42), P(2.82, 2.55, s * 0.7), P(2.98, 3.08, s * 0.82), P(3.38, 3.4, s * 0.78), P(3.78, 3.46, s * 0.64)], 0.19, QUERATINA, CAB, CUERNO0, CUERNO1, anillo=12, n=30)
    # Smaller horns swept back from the frill.
    cuerno([P(2.62, 1.88, s * 0.55), P(2.25, 2.28, s * 0.92), P(1.92, 2.42, s * 1.14)], 0.08, QUERATINA, CAB, CUERNO0, CUERNO1)

    # The ears, spread like a frill (an elephant's, Africa-shaped), bark both sides with a spiked rim.
    oreja = ("fijo", "oreja_der" if s > 0 else "oreja_izq")
    NU, NV = 14, 12
    def borde_oreja(v):
        # The outline: how far out (m) the ear reaches at height v (0 bottom .. 1 top), ragged.
        return 0.25 + 1.55 * math.sin(math.pi * v) ** 0.55 * (0.8 + 0.2 * v) + 0.08 * math.sin(v * 23)

    def punto_oreja(a, v, lado):
        raiz = P(2.62 - 0.2 * v, 0.7 + 1.6 * v, s * 0.7)
        fuera = borde_oreja(v) * a
        p = raiz + Vector((s * fuera * 0.9, fuera * 0.35, 0.3 * fuera * v))  # out, and swept back a little
        p += Vector((0, -0.18 * math.sin(math.pi * a) * math.sin(math.pi * v), 0))  # cupped forward
        nrm = Vector((s * 0.15, -1, 0.05)).normalized()
        return p + nrm * lado * 0.05 * (1 - 0.7 * a)

    caras = []
    for lado in (1, -1):
        g = [[M.vert(punto_oreja(i / NU, j / NV, lado), (0.95, 0.95, 0.88) if lado > 0 else (0.8, 0.82, 0.7), oreja) for j in range(NV + 1)] for i in range(NU + 1)]
        caras.append(g)
        for i in range(NU):
            for j in range(NV):
                q = [g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]]
                uv = [(i / NU * 1.4, j / NV * 1.4), ((i + 1) / NU * 1.4, j / NV * 1.4), ((i + 1) / NU * 1.4, (j + 1) / NV * 1.4), (i / NU * 1.4, (j + 1) / NV * 1.4)]
                if (lado > 0) == (s > 0):
                    M.cara(q, uv, CORTEZA)
                else:
                    M.cara(q[::-1], uv[::-1], CORTEZA)
    # The rim joining both sides, and its spikes.
    g1, g2 = caras
    for j in range(NV):
        q = [g1[NU][j], g2[NU][j], g2[NU][j + 1], g1[NU][j + 1]]
        M.cara(q if s > 0 else q[::-1], [(0, 0), (0.05, 0), (0.05, 0.1), (0, 0.1)], CORTEZA)
    for i in range(NU):
        for gg, a, b in ((g1, (i, 0), (i + 1, 0)), (g1, (i, NV), (i + 1, NV))):
            pass
    for j in range(1, NV + 1, 1):
        v = min(0.97, j / NV)
        base = punto_oreja(1.0, v, 0)
        afuera = (base - P(2.62 - 0.2 * v, 0.7 + 1.6 * v, s * 0.7)).normalized()
        largo = 0.22 + 0.18 * math.sin(math.pi * v) + 0.06 * (j % 2)
        lamina(base, base + afuera * largo + Vector((0, 0.08, 0.05)), 0.06, 0.025, QUERATINA, oreja, col=CUERNO0, lado=Vector((0, 0, 1)))

# The crest: a fan of dark fins between the horns, swept back.
for i in range(11):
    a = (i - 5) / 5
    base = P(2.7 - 0.1 * abs(a), 2.05 - 0.12 * abs(a), a * 0.42)
    punta = base + Vector((a * 0.35, 0.55 + 0.2 * (1 - abs(a)), 0.55 + 0.25 * (1 - abs(a))))
    lamina(base, punta, 0.09, 0.02, QUERATINA, CAB, col=(0.3, 0.2, 0.14), lado=Vector((1, 0, 0)))

# ── The legs ─────────────────────────────────────────────────────────────────────────────────────────────────────────
PATAS = {
    # fore legs hanging forward with their talons open; hind legs trailing.
    "del": dict(pts=[(1.2, 0.3), (2.0, -0.7), (2.5, -1.5), (2.74, -1.86)], s=1.12, r=(0.78, 0.55, 0.42, 0.32), padre="pecho"),
    "tras": dict(pts=[(-1.3, 0.15), (-0.75, -0.9), (-1.6, -1.6), (-2.0, -1.98)], s=1.0, r=(0.86, 0.58, 0.42, 0.3), padre="cadera"),
}
for nombre, d in PATAS.items():
    for s in (-1, 1):
        suf = "_der" if s > 0 else "_izq"
        huesos = [d["padre"], f"muslo_{nombre}{suf}", f"canilla_{nombre}{suf}", f"pie_{nombre}{suf}"]
        pts = [P(f, u, s * d["s"] * (0.55 if i == 0 else 1 + 0.06 * i)) for i, (f, u) in enumerate(d["pts"])]
        rr = d["r"]

        def rad_pata(k, rr=rr):
            x = k * 3
            i = min(2, int(x))
            t = x - i
            r = rr[i] + (rr[i + 1] - rr[i]) * t
            r *= 1 + 0.18 * math.exp(-((k - 0.36) / 0.06) ** 2)  # the knobbly knee
            return (r, r * 1.05)

        tubo(pts, 40, 18, rad_pata, CORTEZA, ("cerca", huesos), up=Vector((0, -1, 0)), color=lambda k, th, p: (0.9, 0.92, 0.82),
             bulto=lambda k, th, p, r: r * (0.08 * max(0.0, math.sin(th * 7 + 2 * ruido(p, 1.2))) + 0.06 * ruido(p, 3.0)), teja=1.0, tapa0=False)
        # Four hooked talons on each foot, spread, curling down.
        pie = pts[-1]
        dirp = (pts[-1] - pts[-2]).normalized()
        for t in range(4):
            a = (t - 1.5) * 0.32
            lado = Vector((s, 0, 0))
            raiz = pie + lado * (a * 0.32) + dirp * 0.05
            ade = Vector((0, -1, 0)) if nombre == "del" else Vector((0, 0.35, -1)).normalized()
            q = Quaternion(Vector((0, 0, 1)), -a * 0.6 * s)
            d1 = (q @ (dirp * 0.6 + ade * 0.5)).normalized()
            p1 = raiz + d1 * 0.32
            p2 = p1 + (q @ (dirp * 0.3 + Vector((0, 0, -1)) * 0.6 + ade * 0.2)).normalized() * 0.3
            p3 = p2 + (q @ (Vector((0, 0, -1)) * 0.3 - ade * 0.5)).normalized() * 0.2
            cuerno([raiz, p1, p2, p3], 0.075, QUERATINA, ("fijo", huesos[-1]), GARRA0, GARRA1, anillo=8, n=16)

# ── The wings ────────────────────────────────────────────────────────────────────────────────────────────────────────
ALA = dict(
    S=(1.4, 1.75, 0.92), E=(2.05, 2.3, 2.65), W=(1.55, 2.72, 4.7),
    dedos=[((0.95, 2.86, 6.45), (-0.05, 2.78, 8.5)), ((0.2, 2.56, 6.15), (-1.45, 2.18, 7.7)),
           ((-0.35, 2.22, 5.55), (-2.45, 1.52, 6.3)), ((-0.65, 1.9, 4.85), (-2.95, 1.05, 4.35))],
    F=(-1.75, 0.62, 0.95),
)
PU, PV = 18, 12
for s in (-1, 1):
    suf = "_der" if s > 0 else "_izq"
    A = lambda t: P(t[0], t[1], s * t[2])
    S, E, W, F = A(ALA["S"]), A(ALA["E"]), A(ALA["W"]), A(ALA["F"])
    dedos = [(A(m), A(t)) for m, t in ALA["dedos"]]
    hb = [f"ala_brazo{suf}", f"ala_antebrazo{suf}", f"ala_mano{suf}"]
    hd = [[f"dedo{i + 1}a{suf}", f"dedo{i + 1}b{suf}"] for i in range(4)]
    todos = ["pecho", "vientre"] + hb + sum(hd, [])
    bark = lambda k, th, p: (0.88, 0.9, 0.78)
    nudo = lambda k, th, p, r: r * 0.1 * ruido(p, 5)
    tubo([S, S.lerp(E, 0.5) + Vector((0, 0, 0.12)), E], 16, 14, lambda k: ((0.26 - 0.08 * k) * (1 + 0.25 * math.exp(-((k - 1) / 0.12) ** 2)),) * 2, CORTEZA, ("cerca", ["pecho", hb[0], hb[1]]), color=bark, bulto=nudo, tapa0=False)
    tubo([E, E.lerp(W, 0.5) + Vector((0, 0, 0.08)), W], 18, 12, lambda k: ((0.17 - 0.05 * k) * (1 + 0.35 * math.exp(-((k - 1) / 0.1) ** 2)),) * 2, CORTEZA, ("cerca", [hb[0], hb[1], hb[2]]), color=bark, bulto=nudo)
    for i, (m, t) in enumerate(dedos):
        tubo([W, m, t], 26, 8, lambda k: ((0.1 - 0.085 * k),) * 2, CORTEZA, ("cerca", [hb[2]] + hd[i]), color=bark, bulto=nudo, teja=0.8)
    # The thumb: a hooked claw on the wrist, pointing forward and up (the picture's wing-top hook).
    cuerno([W + Vector((0, -0.05, 0.08)), W + Vector((s * 0.05, -0.42, 0.38)), W + Vector((s * 0.02, -0.7, 0.2)), W + Vector((0, -0.74, -0.02))], 0.1, QUERATINA, ("fijo", hb[2]), GARRA0, GARRA1)
    # A small spur at the elbow.
    lamina(E, E + Vector((0, 0.15, 0.35)), 0.06, 0.03, QUERATINA, ("fijo", hb[0]), col=CUERNO0)

    # The membrane: 4 panels (arm to flank and last finger; then between each two fingers), scalloped, bellied.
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
                    p = p.lerp(W, 0.16 * tira)
                p = p + Vector((0, 0, -0.22 * math.sin(math.pi * b) * math.sin(math.pi * u)))  # bellied by the air
                fila.append(M.vert(p, (1, 1, 1), ("cerca", todos)))
            g.append(fila)
        for i in range(PU):
            for j in range(PV):
                cara = [g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]]
                uv = [(j / PV, i / PU), (j / PV, (i + 1) / PU), ((j + 1) / PV, (i + 1) / PU), ((j + 1) / PV, i / PU)]
                if s < 0:
                    cara, uv = cara[::-1], uv[::-1]
                M.cara(cara, uv, MEMBRANA)

# ── Shards and grass along the back, fringes down the tail ───────────────────────────────────────────────────────────
rng = random.Random(3)
for i in range(70):
    k = 0.16 + 0.82 * i / 69
    for fila in ((0,) if k > 0.75 else (-1, 0, 1)):
        th = math.pi / 2 + fila * 0.32 + rng.uniform(-0.06, 0.06)
        base, nn, t = en_cuerpo(k, th, -0.04)
        grande = 0.25 + 0.55 * math.exp(-((k - 0.33) / 0.18) ** 2) + 0.25 * math.exp(-((k - 0.5) / 0.1) ** 2)
        largo = grande * (1 - 0.65 * max(0, k - 0.5) / 0.5) * rng.uniform(0.75, 1.15) * (0.75 if fila else 1)
        punta = base + (nn * 0.75 - t * 0.85).normalized() * largo
        lamina(base, punta, largo * 0.28, largo * 0.06, CORTEZA, ("cerca", ESPINA), col=(0.75, 0.72, 0.6), lado=t.cross(nn))
    if k > 0.5:
        for s in (-1, 1):
            # The tail's side fringes: long shards outward and back (the picture's feathered tail).
            th = math.pi / 2 - s * 1.2
            base, nn, t = en_cuerpo(k, th, -0.02)
            largo = (0.42 - 0.3 * (k - 0.5) / 0.5) * rng.uniform(0.8, 1.2)
            lamina(base, base + (nn * 0.6 - t * 0.8).normalized() * largo, largo * 0.22, largo * 0.05, CORTEZA, ("cerca", ESPINA), col=(0.8, 0.78, 0.64), lado=t)
    # Gold grass tufts among the shards (dry red-oat grass and moss), thick on the shoulders.
    if k < 0.75 and i % 2 == 0:
        for b in range(5):
            th = math.pi / 2 + rng.uniform(-0.7, 0.7)
            base, nn, t = en_cuerpo(k, th, -0.03)
            d = (nn * 0.8 - t * 0.5 + Vector((rng.uniform(-.3, .3), rng.uniform(-.3, .3), 0))).normalized()
            hoja_hierba(base, d, rng.uniform(0.25, 0.5), 0.035, ("cerca", ESPINA), ORO if rng.random() < 0.6 else (0.62, 0.7, 0.3))

# ── Armature ─────────────────────────────────────────────────────────────────────────────────────────────────────────
HUESOS = []  # (name, head, tail, parent)


def hueso(n, a, b, padre=None):
    HUESOS.append((n, Vector(a), Vector(b), padre))


cola = [P(f, u) for f, u, _, _ in CUERPO[9:]]
hueso("raiz", P(0.5, 0.62), P(0.5, 1.2))
hueso("pecho", P(0.5, 0.62), P(1.95, 1.1), "raiz")
hueso("cuello", P(1.95, 1.1), P(2.6, 1.32), "pecho")
hueso("cabeza", P(2.6, 1.32), P(3.85, 1.1), "cuello")
tp = catmull(TROMPA, 5)
for i in range(4):
    hueso(f"trompa{i + 1}", tp[i], tp[i + 1], "cabeza" if i == 0 else f"trompa{i}")
for s in (-1, 1):
    hueso("oreja_der" if s > 0 else "oreja_izq", P(2.5, 1.45, s * 0.62), P(2.5, 1.55, s * 1.6), "cabeza")
hueso("vientre", P(0.5, 0.62), P(-1.3, 0.3), "raiz")
hueso("cadera", P(-1.3, 0.3), P(-2.2, 0.12), "vientre")
colap = catmull(cola, 9)
for i in range(8):
    hueso(f"cola{i + 1}", colap[i], colap[i + 1], "cadera" if i == 0 else f"cola{i}")
for nombre, d in PATAS.items():
    for s in (-1, 1):
        suf = "_der" if s > 0 else "_izq"
        pts = [P(f, u, s * d["s"] * (0.55 if i == 0 else 1 + 0.06 * i)) for i, (f, u) in enumerate(d["pts"])]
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

ORIGEN = P(1.4, 1.1)  # the wings' roots, on the body's axis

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
for nombre, pos in (("ojo-izq", P(3.36, 1.36, -0.66)), ("ojo-der", P(3.36, 1.36, 0.66)), ("mandibula", P(3.5, 0.56, 0))):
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
    for i in range(8):
        pb = arm.pose.bones[f"cola{i + 1}"]
        girar(pb, Vector((0, 0, 1)), 0.06 * math.sin(ph - i * 0.5))
        pb.keyframe_insert("rotation_quaternion", frame=fr)
    for i in range(4):
        pb = arm.pose.bones[f"trompa{i + 1}"]
        girar(pb, Vector((1, 0, 0)), 0.08 * math.sin(ph - i * 0.6))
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
        "foto": ((-12.5, -8.0, -5.0), (0.0, -0.6, 0.2)),   # from below, in front and to its left (the picture's angle)
        "lado": ((-19.0, 0.5, 0.5), (0.0, 0.5, 0.0)),
        "frente": ((-3.0, -18.0, 1.0), (0.0, 0.0, 0.5)),
        "arriba": ((0.0, 2.0, 26.0), (0.0, 1.0, 0.0)),
        "cabeza": ((-4.5, -6.5, 0.6), (0.0, -2.3, 0.2)),
    }
    for nombre, (pos, mira) in VISTAS.items():
        cam.location = Vector(pos)
        d = Vector(mira) - Vector(pos)
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = os.path.join(OUT_RENDERS, f"dragon-{nombre}.jpg")
        bpy.ops.render.render(write_still=True)
    print("RENDERS", OUT_RENDERS)
