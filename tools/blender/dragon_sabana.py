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
PIEZA = argv[3] if len(argv) > 3 else ""  # renders one piece in its blueprint sheet's orthographic views instead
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


def placa_tex():
    """One leaf-shaped bark plate (DR-013), u across (0..1), v from its root (0) to its tip (1): grain along it, a
    midrib, side veins, a dark inked rim, shadowed at the root, paler at the tip; and its normal map."""
    n = 512
    vv, uu = np.mgrid[0:n, 0:n] / n
    x = (uu - 0.5) * 2
    grano = pnoise(n, 60, 4, 1.0, 31)
    fino = pnoise(n, 160, 14, 0.9, 32)
    mancha = pnoise(n, 5, 5, 1.2, 33)
    base = lerp(srgb((148, 136, 112)), srgb((222, 212, 188)), np.clip(0.55 + 0.45 * grano + 0.25 * mancha, 0, 1))
    base = base * (0.9 + 0.1 * fino[..., None])
    base = base * (0.45 + 0.55 * np.clip(vv / 0.35, 0, 1))[..., None] * (1 + 0.12 * vv)[..., None]
    nervio = np.clip(1 - np.abs(x) / 0.035, 0, 1)
    lomo = np.clip(1 - np.abs(np.abs(x) - 0.09) / 0.05, 0, 1)
    venas = np.clip(1 - np.abs(np.mod((vv - np.abs(x) * 0.45) * 6, 1) - 0.5) / 0.06, 0, 1) * (np.abs(x) > 0.08) * 0.5
    grieta = np.clip(1 - np.abs(pnoise(n, 25, 25, 1.0, 34)) / 0.018, 0, 1) * 0.6
    borde = np.clip((np.abs(x) - 0.78) / 0.12, 0, 1)
    col = lerp(base, srgb((235, 214, 170)), 0.35 * lomo)
    col = lerp(col, srgb((70, 48, 28)), np.clip(0.8 * nervio + venas + grieta, 0, 1))
    col = lerp(col, srgb((38, 26, 16)), borde)
    h = (1 - x * x) * 0.6 + 0.08 * grano + 0.04 * fino + 0.25 * nervio + 0.1 * lomo - 0.1 * venas - 0.15 * grieta
    col, h = col[::-1].copy(), h[::-1].copy()
    k = 3.0
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    nrm = np.dstack([-dx, dy, np.ones_like(dx)])
    nrm /= np.linalg.norm(nrm, axis=2, keepdims=True)
    return np.clip(col, 0, 1), nrm * 0.5 + 0.5


def celdas(n, gx, gy, seed, ancho):
    """A network of veins: the borders of jittered cells (gx across, gy along), tileable; 1 on a vein."""
    rng = np.random.default_rng(seed)
    jx, jy = rng.random((gy, gx)), rng.random((gy, gx))
    yy, xx = np.mgrid[0:n, 0:n] / n
    cx, cy = np.floor(xx * gx).astype(int), np.floor(yy * gy).astype(int)
    d1 = np.full((n, n), 9.0)
    d2 = np.full((n, n), 9.0)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            ix, iy = cx + dx, cy + dy
            px = (ix + jx[iy % gy, ix % gx]) / gx
            py = (iy + jy[iy % gy, ix % gx]) / gy
            d = np.hypot((xx - px) * gx, (yy - py) * gy)
            d2 = np.where(d < d1, d1, np.minimum(d2, d))
            d1 = np.minimum(d1, d)
    return np.clip(1 - (d2 - d1) / ancho, 0, 1)


def membrana_tex():
    """The wing's membrane (DR-006): tan-orange, paler between the bones, with a network of brown veins (big cells
    stretched towards the edge, finer ones inside them) and its main veins running from the root to the scalloped
    edge, which darkens."""
    n = TEX
    yy, xx = np.mgrid[0:n, 0:n] / n  # yy: root (0) -> tip (1); xx: across the panel
    nube = pnoise(n, 6, 6, 1.3, 13)
    base = lerp(srgb((196, 112, 40)), srgb((238, 178, 102)), np.clip(0.55 + 0.6 * nube - 0.25 * np.abs(xx - 0.5) * 2, 0, 1))
    vena = 0.8 * celdas(n, 7, 11, 14, 0.09) + 0.45 * celdas(n, 18, 26, 15, 0.08)
    for i in range(4):
        x0 = (i + 0.5) / 4
        w = 0.04 * np.sin(yy * (5 + i) + i) + 0.02 * np.sin(yy * 17 + i * 2)
        d = np.abs(xx - x0 - w * yy)
        vena = np.maximum(vena, np.clip(1 - d / (0.006 + 0.01 * (1 - yy)), 0, 1))
    vena = np.clip(vena, 0, 1)
    col = lerp(base, srgb((104, 52, 18)), 0.8 * vena)
    borde = np.clip(1 - np.minimum(xx, 1 - xx) / 0.05, 0, 1) ** 2
    col = lerp(col, srgb((120, 70, 32)), 0.5 * borde)
    col = lerp(col, srgb((150, 84, 34)), 0.35 * np.clip((yy - 0.75) / 0.25, 0, 1))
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
        self.v, self.f, self.uv, self.col, self.mat, self.grupo, self.parte = [], [], [], [], [], [], []
        self.actual = "cuerpo"  # the blueprint piece being built (to render one piece alone)
        # grupo: per vertex, (mode, bones): ("cerca", [allowed]) blends the nearest; ("fijo", name) rigid.

    def vert(self, p, col=(1, 1, 1), grupo=None):
        self.v.append(Vector(p))
        self.col.append(col)
        self.grupo.append(grupo)
        self.parte.append(self.actual)
        return len(self.v) - 1

    def cara(self, idx, uvs, mat):
        self.f.append(list(idx))
        self.uv.append(list(uvs))
        self.mat.append(mat)


M = Malla()
MATS = ["corteza", "queratina", "membrana", "hierba", "ojo", "placa"]
CORTEZA, QUERATINA, MEMBRANA, HIERBA, OJO, HOJA = range(6)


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


def cuerno(pts, r0, mat, grupo, c0, c1, anillo=10, n=24, aplanar=1.0, bandas=0.0, grueso=0.85):
    """A tapering horn, tusk or claw from its root to a point; colour from c0 (root) to c1 (tip); bandas (m) draws the
    dark growth rings of DR-003's horns."""
    largo = sum((Vector(b) - Vector(a)).length for a, b in zip(pts, pts[1:]))

    def col(k, th, p):
        t = k ** 1.4
        c = [c0[i] + (c1[i] - c0[i]) * t for i in range(3)]
        if bandas and k < 0.85 and math.sin(2 * math.pi * k * largo / bandas) > 0.82:
            c = [x * 0.45 for x in c]
        return tuple(c)

    def rad(k):
        r = r0 * (1 - k) ** grueso + 0.003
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
GARRA0, GARRA1 = (0.3, 0.17, 0.07), (0.95, 0.8, 0.56)  # DR-010: ochre talons, pale at the point
ESPINA0, ESPINA1 = (0.42, 0.26, 0.12), (0.9, 0.68, 0.36)
ORO = (0.86, 0.68, 0.3)
PLACA = (0.92, 0.86, 0.72)

# Berón's blueprints (DR-001..015, «Dragon anatomy blueprint», metres): 18.5 m long (head 2.9, neck 2.5, torso 4.2,
# tail 10.5), 24 m of wings (12 each, 5.3 deep), 6.8 m tall; fore leg 2.9 m, hind leg 3.4 m; main horns 1.4 m, tusks
# 0.85 m, secondary horns 0.75 m (x4), lesser horns 0.35 m (x4); dorsal spines 0.55/0.40/0.25 m, tail spines 0.6 m.
NC = 150
NCOLA = 20  # DR-014: the tail in 20 bones
ESPINA = ["pecho", "cuello", "cuello2", "cabeza", "vientre", "cadera"] + [f"cola{i}" for i in range(1, NCOLA + 1)]

# ── The body: one skin from the back of the head to the tail's tip ───────────────────────────────────────────────────
CUERPO = [  # f, u, w, h
    (5.85, 3.62, 0.46, 0.5),
    (5.05, 3.22, 0.5, 0.55),
    (4.3, 2.95, 0.55, 0.6),
    (3.5, 2.42, 0.66, 0.72),
    (2.7, 1.88, 0.84, 0.88),
    (1.7, 1.42, 0.95, 0.94),
    (0.5, 1.12, 0.95, 0.92),
    (-0.7, 0.96, 0.88, 0.86),
    (-1.6, 0.82, 0.76, 0.76),
    (-2.6, 0.56, 0.6, 0.6),
    # The tail (DR-011): 10.5 m, egg-shaped sections taller than wide, tapering slowly.
    (-3.8, 0.12, 0.52, 0.58),
    (-5.0, -0.42, 0.43, 0.48),
    (-6.2, -0.96, 0.35, 0.39),
    (-7.4, -1.44, 0.27, 0.3),
    (-8.5, -1.8, 0.2, 0.22),
    (-9.5, -1.98, 0.13, 0.14),
    (-10.3, -1.9, 0.075, 0.08),
    (-10.9, -1.6, 0.03, 0.03),
]
cen_pts = [P(f, u) for f, u, _, _ in CUERPO]
radios = catmull([Vector((w, h, 0)) for _, _, w, h in CUERPO], NC)


def rad_cuerpo(k):
    r = radios[min(NC - 1, round(k * (NC - 1)))]
    return (r.x, r.y)


def bulto_cuerpo(k, th, p, r):
    # Armour: rows of plates (bumps across and along), knots; flatter towards the tail's tip.
    # Under the plates only a little relief; the tail's bare tip keeps its knots.
    s = 0.02 * ruido(p, 1.6) + (0.05 * max(0.0, math.sin(th * 9 + 2.5 * ruido(p, 0.8))) * max(0.0, k - 0.85) / 0.15)
    return r * s


def col_cuerpo(k, th, p):
    sn = math.sin(th)
    c = [0.7, 0.64, 0.55]  # dark: it shows only in the gaps between the plates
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


# ── The head (DR-002: 2.9 m long with its mane, skull 1.75 x 1.40 x 1.35 m, the jaw open) ───────────────────────────
# Head-local frame: H(f, u, s) from the point between the eyes, forward f, up u, side s (metres).
M.actual = "cabeza"
CAB = ("fijo", "cabeza")
QUI = ("fijo", "quijada")
OF, OU = 6.72, 3.55
CUELLO_CAB = ("cerca", ["cuello", "cuello2", "cabeza"])


def H(f, u, s=0.0):
    return P(OF + f, OU + u, s)


# The head is modelled at H's scale, then grown about the back of the skull: DR-002 gives it 2.80 m of height with
# its horns and mane, and DR-001 shows it about a tenth of the wingspan across.
ESC_CAB = 1.3
PIVOTE_CAB = H(-0.62, 0.0)


def Hs(f, u, s=0.0):
    """A head point where the grown head has it (for the bones, the empties and the views)."""
    return PIVOTE_CAB + (H(f, u, s) - PIVOTE_CAB) * ESC_CAB


def lado_th(s, elev):
    """A section's angle for side s (+1 = x > 0) at elevation elev (-pi/2 bottom .. pi/2 top)."""
    return elev if s < 0 else math.pi - elev


def interp(tabla, x):
    """Linear interpolation of rows (x, a, b, ...) at x, smoothed."""
    if x <= tabla[0][0]:
        return tabla[0][1:]
    for r0, r1 in zip(tabla, tabla[1:]):
        if x <= r1[0]:
            t = (x - r0[0]) / (r1[0] - r0[0])
            t = t * t * (3 - 2 * t)
            return tuple(a + (b - a) * t for a, b in zip(r0[1:], r1[1:]))
    return tabla[-1][1:]


def loft(pts, n, anillo, forma, mat, grupo, color=None, teja=1.0, tapa0=True, tapa1=True):
    """A lofted surface with any section: forma(k, th) -> (x side, y up) in the path's frame. Returns sup(k, th, salir)
    -> (point, outward normal, tangent) on it, to put plates and teeth on."""
    c = catmull(pts, n)
    fr = marcos(c, Vector((0, 0, 1)))
    L = [0.0]
    for i in range(1, n):
        L.append(L[-1] + (c[i] - c[i - 1]).length)

    def marco(k):
        x = min(n - 1.000001, max(0.0, k * (n - 1)))
        i = int(x)
        t = x - i
        j = min(n - 1, i + 1)
        return c[i].lerp(c[j], t), fr[i][1].lerp(fr[j][1], t), fr[i][2].lerp(fr[j][2], t), fr[i][0].lerp(fr[j][0], t)

    def punto(k, th):
        cc, sd, nu, _ = marco(k)
        a, b = forma(k, th)
        return cc + sd * a + nu * b

    per = max(sum((punto(i / (n - 1), 2 * math.pi * (j + 1) / 24) - punto(i / (n - 1), 2 * math.pi * j / 24)).length for j in range(24)) for i in range(n))
    vueltas = max(1, round(per / teja * 0.8))
    anillos = []
    for i in range(n):
        k = i / (n - 1)
        fila = []
        for j in range(anillo + 1):
            th = 2 * math.pi * j / anillo
            p = punto(k, th)
            fila.append((M.vert(p, color(k, th, p) if color else (1, 1, 1), grupo), (vueltas * j / anillo, L[i] / teja)))
        anillos.append(fila)
    for i in range(n - 1):
        for j in range(anillo):
            a, b = anillos[i][j], anillos[i][j + 1]
            d, e = anillos[i + 1][j], anillos[i + 1][j + 1]
            M.cara([a[0], b[0], e[0], d[0]], [a[1], b[1], e[1], d[1]], mat)
    for tapa, i in ((tapa0, 0), (tapa1, n - 1)):
        if tapa:
            cen = M.vert(c[i], M.col[anillos[i][0][0]], grupo)
            for j in range(anillo):
                M.cara([anillos[i][j][0], anillos[i][j + 1][0], cen], [anillos[i][j][1], anillos[i][j + 1][1], (0.5, 0.5)], mat)

    def sup(k, th, salir=0.0):
        e = 0.004
        p = punto(k, th)
        dk = punto(min(1.0, k + e), th) - punto(max(0.0, k - e), th)
        dth = punto(k, th + e) - punto(k, th - e)
        nn = dth.cross(dk)
        cc = marco(k)[0]
        if nn.length < 1e-9:
            nn = p - cc
        nn.normalize()
        if nn.dot(p - cc) < 0:
            nn = -nn
        return p + nn * salir, nn, dk.normalized()

    return sup


def hoja(base, dirv, nrm, largo, ancho, col, grupo, cup=0.22, alza=0.12, mat=None, punta=None):
    """A leaf-shaped bark plate (DR-013): broad, pointed, cupped, with a raised midrib; its texture is drawn per plate
    (dark rim, grain, midrib). alza lifts its tip off the surface it lies on."""
    mat = HOJA if mat is None else mat
    t = dirv.normalized()
    nu = (nrm - t * nrm.dot(t)).normalized()
    sd = t.cross(nu)
    filas = []
    # 4 x 3 vertices (the web model's budget): the midrib row carries the cup and the ridge.
    for i in range(4):
        k = i / 3
        w = max(0.004, ancho * (0.62 + 0.38 * math.sin(math.pi * min(1.0, k * 1.3))) * (1 - k) ** 0.75)
        fila = []
        cc = col if punta is None else tuple(a + (b - a) * k ** 1.3 for a, b in zip(col, punta))
        for x in (-1, 0, 1):
            p = base + t * (largo * k) + sd * (x * w) + nu * (cup * w * (1 - x * x) + alza * largo * k * k + (0.25 * cup * w if x == 0 else 0))
            fila.append(M.vert(p, cc, grupo))
        filas.append(fila)
    for i in range(3):
        for j in range(2):
            a, b, e, d = filas[i][j], filas[i][j + 1], filas[i + 1][j + 1], filas[i + 1][j]
            M.cara([a, b, e, d], [(j / 2, i / 3), ((j + 1) / 2, i / 3), ((j + 1) / 2, (i + 1) / 3), (j / 2, (i + 1) / 3)], mat)


OCRE, SALVIA, PALIDO, CORTEZA_OSC = (1.0, 0.8, 0.52), (0.84, 0.9, 0.84), (1.0, 1.0, 0.96), (0.78, 0.72, 0.64)


def tono_hoja(r):
    return OCRE if r < 0.36 else SALVIA if r < 0.7 else PALIDO if r < 0.88 else CORTEZA_OSC


def tonos_hoja(r):
    """Root and tip tints of a plate: grey-green going ochre, pale going ochre, grey-green, or ochre."""
    return ((SALVIA, OCRE), (PALIDO, OCRE), (SALVIA, PALIDO), (OCRE, OCRE), (SALVIA, SALVIA))[min(4, int(r * 5))]


rng = random.Random(5)
NARIZ = {s: H(0.42, -0.1, s * 0.07) for s in (-1, 1)}
OJOS = {s: H(0.12, 0.06, s * 0.33) for s in (-1, 1)}

# The skull: sections (f, centre u, half-width, half-height), boxy, with brow ridges, cheekbones, eye sockets, a
# ridge down the snout and a hooked tip.
CRANEO = [(-0.62, 0.02, 0.38, 0.42), (-0.35, 0.02, 0.44, 0.42), (-0.05, -0.04, 0.42, 0.38), (0.15, -0.1, 0.34, 0.34),
          (0.3, -0.16, 0.24, 0.27), (0.42, -0.22, 0.13, 0.18), (0.5, -0.28, 0.03, 0.06)]
F0, F1 = CRANEO[0][0], CRANEO[-1][0]


def forma_craneo(k, th):
    f = F0 + (F1 - F0) * k
    cu, w, h = interp(CRANEO, f)
    cs, sn = math.cos(th), math.sin(th)
    e = 2 / 2.8
    x = w * math.copysign(abs(cs) ** e, cs)
    y = h * math.copysign(abs(sn) ** e, sn)
    s = -1 if cs > 0 else 1  # th = 0 is the left side
    ceja = 0.1 * math.exp(-((f - 0.1) / 0.13) ** 2) * math.exp(-((sn - 0.62) / 0.22) ** 2)
    pomulo = 0.06 * math.exp(-((f + 0.12) / 0.2) ** 2) * math.exp(-((sn + 0.2) / 0.35) ** 2)
    nariz = 0.04 * math.exp(-(cs / 0.2) ** 2) * (sn > 0) * max(0.0, min(1.0, (f - 0.15) / 0.2))
    q = H(f, cu + y, s * abs(x))
    cuenca = -0.06 * math.exp(-((q - OJOS[s]).length / 0.09) ** 2)
    d = ceja + pomulo + nariz + cuenca + 0.02 * ruido(q, 5)
    rr = math.hypot(x, y) or 1
    return x + x / rr * d, y + y / rr * d


def col_craneo(k, th, p):
    sn = math.sin(th)
    if sn < -0.72 and k > 0.22:
        return BOCA
    for s in (-1, 1):  # the nostrils
        if (p - NARIZ[s]).length < 0.04:
            return (0.12, 0.08, 0.06)
    return (0.95, 0.9, 0.8)


crn = [H(f, u) for f, u, _, _ in CRANEO]
sup_cr = loft(crn, 36, 36, forma_craneo, CORTEZA, CAB, color=col_craneo, teja=1.4)

# The lower jaw, open, its inside dark; and the dark throat behind the teeth.
QUIJ = [(-0.5, -0.45, 0.36, 0.16), (-0.2, -0.57, 0.34, 0.15), (0.1, -0.7, 0.27, 0.13), (0.3, -0.79, 0.18, 0.1),
        (0.46, -0.86, 0.04, 0.05)]
Q0, Q1 = QUIJ[0][0], QUIJ[-1][0]


def forma_quij(k, th):
    f = Q0 + (Q1 - Q0) * k
    w, h = interp([(r[0], r[2], r[3]) for r in QUIJ], f)
    cs, sn = math.cos(th), math.sin(th)
    e = 2 / 2.6
    x, y = w * math.copysign(abs(cs) ** e, cs), h * math.copysign(abs(sn) ** e, sn)
    return x, y + 0.03 * ruido(H(f, y, x), 6)


sup_q = loft([H(f, u) for f, u, _, _ in QUIJ], 28, 28, forma_quij, CORTEZA, QUI,
             color=lambda k, th, p: BOCA if math.sin(th) > 0.55 and k > 0.1 else (0.92, 0.86, 0.76), teja=1.2, tapa0=False)
tubo([H(-0.55, -0.4), H(-0.2, -0.48), H(0.15, -0.58)], 12, 16, lambda k: (0.3 * (1 - 0.5 * k), 0.16 * (1 - 0.7 * k)), CORTEZA, QUI,
     color=lambda k, th, p: BOCA, teja=1.0)

# Teeth (0.10 m) along both jaws, and the big fangs («colmillos secundarios», 0.20 m).
for s in (-1, 1):
    for i in range(9):
        f = -0.25 + 0.68 * i / 8
        k = (f - F0) / (F1 - F0)
        b, nn, t = sup_cr(k, lado_th(s, -1.2), -0.02)
        largo = 0.2 if i == 5 else 0.1 * (1.1 - 0.3 * i / 8)
        cuerno([b, b + Vector((0, -0.15 * largo, -0.55 * largo)), b + Vector((0, -0.3 * largo, -largo))], 0.03 + 0.1 * largo, QUERATINA, CAB, MARFIL1, (1, 0.97, 0.9), anillo=6, n=6)
        f = -0.3 + 0.7 * i / 8
        k = (f - Q0) / (Q1 - Q0)
        b, nn, t = sup_q(k, lado_th(s, 1.15), -0.02)
        largo = 0.17 if i == 4 else 0.09 * (1.1 - 0.3 * i / 8)
        cuerno([b, b + Vector((0, -0.15 * largo, 0.55 * largo)), b + Vector((0, -0.3 * largo, largo))], 0.028 + 0.1 * largo, QUERATINA, QUI, MARFIL1, (1, 0.97, 0.9), anillo=6, n=6)

for s in (-1, 1):
    # Eyes (DR-002: 0.18 x 0.12 m), amber with a slit, looking forward and out, under a heavy brow plate.
    o = OJOS[s]
    mira = (Vector((0, -0.68, 0)) + Vector((s * 0.73, 0, 0.05))).normalized()
    tubo([o - mira * 0.05, o + mira * 0.05], 6, 16, lambda k: (0.09 * math.sin(math.pi * (0.08 + 0.84 * k)), 0.06 * math.sin(math.pi * (0.08 + 0.84 * k))), OJO, CAB,
         color=lambda k, th, p: (0.04, 0.02, 0.01) if k > 0.78 and abs(math.cos(th)) < 0.3 else (0.95, 0.58, 0.1), teja=0.3)
    # A dark rim round the eye, and a heavy visor of brow plates jutting forward over it (the picture's frown).
    tubo([o - mira * 0.075, o - mira * 0.02], 4, 16, lambda k: (0.125, 0.09), CORTEZA, CAB, color=lambda k, th, p: (0.3, 0.22, 0.15), teja=0.3)
    for j, (b, d, l) in enumerate(((H(0.0, 0.17, s * 0.24), Vector((s * 0.45, -0.75, 0.15)), 0.3), (H(-0.06, 0.19, s * 0.34), Vector((s * 0.7, -0.6, 0.2)), 0.26))):
        hoja(b, d, Vector((s * 0.1, -0.2, 1)), l, l * 0.42, PALIDO if j == 0 else SALVIA, CAB, cup=0.2, alza=-0.1, punta=OCRE)
    for j, (df, du, ds, l) in enumerate(((0.12, 0.1, -0.12, 0.3), (0.06, 0.13, 0.0, 0.28), (-0.04, 0.12, 0.1, 0.24))):
        b = H(0.1 + df, 0.04 + du, s * (0.27 + ds))
        hoja(b, Vector((s * 0.7, 0.45, 0.55)), Vector((s * 0.1, -0.6, 1)), l, l * 0.4, SALVIA if j == 1 else PALIDO, CAB, cup=0.18, alza=0.2)
    # The nostrils' rims.
    tubo([NARIZ[s] + Vector((0, 0.04, 0.0)), NARIZ[s] + Vector((0, -0.05, -0.01))], 6, 10, lambda k: (0.03, 0.022), CORTEZA, CAB, color=lambda k, th, p: OSCURO, teja=0.3)

# Plates over the skull and the cheeks, lying back like a pine cone's scales, smaller on the snout.
for s in (-1, 1):
    f = 0.44
    while f > -0.6:
        k = (f - F0) / (F1 - F0)
        paso = 0.07 + 0.1 * (0.5 - f) / 1.1
        elev = -0.35 + rng.uniform(0, 0.1)
        while elev < math.pi / 2:
            b, nn, t = sup_cr(k, lado_th(s, elev), -0.01)
            # Nothing over the eyes (plates in front of one would lie back over it) or the nostrils.
            largo = paso * rng.uniform(1.7, 2.1)
            punta = b - t * largo
            libre = all(min((b - OJOS[z]).length, (punta - OJOS[z]).length, ((b + punta) / 2 - OJOS[z]).length) > 0.15 and (b - NARIZ[z]).length > 0.07 for z in (-1, 1))
            if libre:
                r = rng.random()  # the face grey-green and pale, a little ochre
                c0, c1 = (SALVIA, PALIDO) if r < 0.35 else (PALIDO, SALVIA) if r < 0.6 else (SALVIA, SALVIA) if r < 0.85 else (SALVIA, OCRE)
                hoja(b, -t + Vector((0, 0, 0.04)), nn, largo, largo * 0.52, c0, CAB, cup=0.14, alza=0.03, punta=c1)
            _, w, h = interp(CRANEO, f)
            elev += paso / ((w + h) / 2) * 0.9
        f -= paso * 0.9
# The lower jaw's plates, and a row of spikes under it pointing back and down.
for s in (-1, 1):
    f = 0.42
    while f > -0.45:
        k = (f - Q0) / (Q1 - Q0)
        for elev in (-1.0, -0.4, 0.2):
            b, nn, t = sup_q(k, lado_th(s, elev + rng.uniform(-0.1, 0.1)), -0.01)
            largo = rng.uniform(0.12, 0.16) * (1.2 - 0.3 * f)
            hoja(b, -t, nn, largo, largo * 0.46, tono_hoja(rng.random()), QUI, cup=0.2, alza=0.08)
        b, nn, t = sup_q(k, lado_th(s, -1.45), -0.01)
        hoja(b, -t + Vector((0, 0, -0.5)), Vector((s, 0, 0)), 0.2 * (1.25 - 0.3 * f), 0.06, OCRE, QUI, cup=0.1, alza=0.0)
        f -= 0.11

# A crest of pointed plates up the forehead's midline (the picture's ochre spikes between the eyes).
for i, (df, l) in enumerate(((0.2, 0.18), (0.08, 0.26), (-0.06, 0.34), (-0.22, 0.42), (-0.4, 0.5), (-0.58, 0.55))):
    k = (df - F0) / (F1 - F0)
    b, nn, t = sup_cr(k, math.pi / 2, -0.02)
    hoja(b, nn * 0.8 - t * 0.6, -t + nn * 0.3, l, l * 0.3, OCRE if i % 2 == 0 else PALIDO, CAB, cup=0.15, alza=-0.05)

# Horns (DR-003): two main horns (1.4 m) sweeping back, out and up; two crown horns and four cheek horns (0.75 m),
# the cheek ones sweeping out and forward; the tusks (0.85 m) from the jaw, forward and down, their tips turning up;
# four lesser horns (0.35 m) on the brow and at the jaw's hinge.
HUESO0, HUESO1 = (0.5, 0.31, 0.15), (0.93, 0.74, 0.44)
COLMILLO0, COLMILLO1 = (0.72, 0.46, 0.2), (0.97, 0.9, 0.72)


def med(pts, largo):
    """The polyline pts scaled about its root to the given length (DR-003's measures, root included)."""
    L = sum((b - a).length for a, b in zip(pts, pts[1:]))
    return [pts[0] + (p - pts[0]) * (largo / L) for p in pts]


for s in (-1, 1):
    A = lambda f, u, z: H(f, u, s * z)
    cuerno(med([A(-0.42, 0.28, 0.28), A(-0.85, 0.5, 0.6), A(-1.25, 0.7, 0.85), A(-1.55, 0.9, 0.95), A(-1.7, 1.06, 0.9)], 1.5), 0.14, QUERATINA, CAB, HUESO0, HUESO1, anillo=12, n=40, bandas=0.16, grueso=0.55, aplanar=0.85)
    cuerno([A(-0.2, 0.28, 0.18), A(-0.35, 0.55, 0.34), A(-0.45, 0.78, 0.5), A(-0.45, 0.92, 0.58)], 0.075, QUERATINA, CAB, HUESO0, HUESO1, n=20, bandas=0.12)
    cuerno(med([A(-0.02, -0.16, 0.36), A(0.28, -0.24, 0.66), A(0.48, -0.05, 0.86), A(0.46, 0.2, 0.93)], 0.88), 0.085, QUERATINA, CAB, HUESO0, HUESO1, n=22, bandas=0.12)
    cuerno(med([A(-0.08, -0.36, 0.34), A(0.3, -0.46, 0.7), A(0.64, -0.36, 0.92), A(0.78, -0.18, 0.95)], 0.92), 0.09, QUERATINA, CAB, HUESO0, HUESO1, n=22, bandas=0.12)
    cuerno(med([A(-0.05, -0.6, 0.3), A(0.28, -0.88, 0.55), A(0.6, -0.98, 0.72), A(0.8, -0.92, 0.78), A(0.86, -0.78, 0.74)], 1.02), 0.1, QUERATINA, QUI, COLMILLO0, COLMILLO1, n=30, grueso=0.7)
    cuerno([A(0.16, 0.16, 0.2), A(0.06, 0.34, 0.3), A(-0.04, 0.46, 0.4)], 0.04, QUERATINA, CAB, HUESO0, HUESO1, n=10)
    cuerno([A(-0.4, -0.4, 0.4), A(-0.62, -0.48, 0.6), A(-0.74, -0.42, 0.72)], 0.05, QUERATINA, CAB, HUESO0, HUESO1, n=10)

# The mane: rings of big leaf plates around the back of the head and down the neck, fanning back and out, the
# lowest drooping under the throat (on the ear bones at the sides, so they fan when it plays).
# The neck's stub under the mane (inside the neck in the whole dragon; it closes the head seen alone).
loft([H(-0.45, -0.05), H(-0.9, -0.15), H(-1.4, -0.3)], 10, 20, lambda k, th: (0.4 * math.cos(th), 0.44 * math.sin(th)), CORTEZA, CUELLO_CAB,
     color=lambda k, th, p: CORTEZA_OSC, teja=1.2, tapa0=False)
for capa in range(7):
    f0 = -0.14 - 0.18 * capa
    cu = -0.1 - 0.09 * capa
    N = 15
    for i in range(N):
        a = -math.pi * 0.92 + 2 * math.pi * 0.92 * (i + 0.5 * (capa % 2)) / N + rng.uniform(-0.05, 0.05)
        ru, rs = 0.42 + 0.03 * capa, 0.38 + 0.03 * capa
        base = H(f0, cu + ru * math.cos(a), rs * math.sin(a))
        radial = Vector((math.sin(a), 0, math.cos(a)))
        atras = Vector((0, 1, 0))
        # Back and a little out, the top rows rising, the sides and the throat hanging down like a lion's mane.
        abre = 0.5 if capa < 2 else 0.3
        # A crest rising off the top, a curtain hanging down the sides and under the throat.
        dirv = atras * 0.75 + radial * (abre + 0.1) + Vector((0, 0, 0.45 * max(0.0, math.cos(a)) ** 2 - 0.5 * math.sin(a) ** 2 - 0.15 * max(0.0, -math.cos(a))))
        # Short under the throat (DR-002's front view: the jaw's tip is the head's lowest point).
        largo = (0.66 + 0.02 * capa) * (1.1 if abs(a) < 0.6 else 0.55 if math.cos(a) < -0.5 else 0.8 if math.cos(a) < 0 else 1.0) * rng.uniform(0.85, 1.12)
        if abs(math.sin(a)) < 0.35:
            grupo = CAB if capa < 5 else CUELLO_CAB
        else:
            grupo = ("fijo", "oreja_der" if a > 0 else "oreja_izq") if capa < 5 else CUELLO_CAB
        # Grey-green and pale up top, going ochre down the sides and at the tips (the picture's mane).
        c0, c1 = tonos_hoja(min(0.99, max(0.0, rng.random() * 0.55 + (0.45 if math.cos(a) > 0.2 else 0.0))))
        if math.cos(a) < -0.2 and rng.random() < 0.6:
            c0, c1 = PALIDO, OCRE
        gira = Vector((0, 1, 0)).cross(radial) * rng.uniform(-0.25, 0.25)
        hoja(base, dirv, radial + gira, largo, largo * rng.uniform(0.42, 0.5), c0, grupo, cup=0.32, alza=0.14, punta=c1)

for i, q in enumerate(M.parte):
    if q == "cabeza":
        M.v[i] = PIVOTE_CAB + (M.v[i] - PIVOTE_CAB) * ESC_CAB

M.actual = "patas"
# ── The legs (DR-008: fore 2.9 m; DR-009: hind 3.4 m; DR-010: claws 0.29–0.40 m) ──────────────────────────────────────
PATAS = {
    # fore legs hanging forward with their talons open; hind legs trailing (the flying reference).
    "del": dict(pts=[(1.8, 0.75), (2.55, -0.45), (3.05, -1.55), (3.42, -1.95)], s=1.2, r=(0.5, 0.34, 0.26, 0.22), padre="pecho", garra=0.36),
    "tras": dict(pts=[(-1.15, 0.5), (-0.35, -0.9), (-1.45, -1.95), (-1.85, -2.62)], s=1.1, r=(0.6, 0.38, 0.27, 0.22), padre="cadera", garra=0.4),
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
            r *= 1 + 0.3 * math.exp(-((k - 0.16) / 0.1) ** 2) + 0.14 * math.exp(-((k - 0.5) / 0.07) ** 2)  # the muscles
            return (r, r * 1.05)

        cc, ff = tubo(pts, 44, 18, rad_pata, CORTEZA, ("cerca", huesos), up=Vector((0, -1, 0)), color=lambda k, th, p: CORTEZA_OSC,
                      bulto=lambda k, th, p, r: r * 0.04 * ruido(p, 3.0), teja=1.4, tapa0=False)
        # Armour (DR-008, DR-009): rings of bark plates down the leg, pointing down it, big on the thigh.
        largo_p = sum((cc[i + 1] - cc[i]).length for i in range(len(cc) - 1))
        dd, fila = 0.15, 0
        while dd < largo_p * 0.97:
            k = dd / largo_p
            i = min(len(cc) - 1, round(k * (len(cc) - 1)))
            t, sd, nu = ff[i]
            w, h = rad_pata(k)
            r = (w + h) / 2
            lp = 0.12 + 0.5 * r
            th = (0.5 if fila % 2 else 0) * lp * 0.66 / r
            while th < 2 * math.pi - 0.01:
                nn = (sd * math.cos(th) * h + nu * math.sin(th) * w).normalized()
                b = cc[i] + sd * math.cos(th) * w + nu * math.sin(th) * h - nn * 0.02
                q = rng.random()
                c0, c1 = (PALIDO, OCRE) if q < 0.4 else (CORTEZA_OSC, PALIDO) if q < 0.65 else (OCRE, OCRE) if q < 0.85 else (SALVIA, PALIDO)
                hoja(b, t + nn * 0.15, nn, lp, lp * 0.5, c0, ("cerca", huesos), cup=0.22, alza=0.06, punta=c1)
                th += lp * 0.66 / r
            dd += lp * 0.6
            fila += 1
        # The toes (DR-010): two knuckled phalanges each, ending in a hooked talon (0.29-0.40 m), four forward, a
        # dew claw behind.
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
            p1 = raiz + d1 * (0.34 if t < 4 else 0.12)
            p15 = p1 + (q @ (dirp * 0.4 + Vector((0, 0, -1)) * 0.4 + ade * 0.3)).normalized() * (0.18 if t < 4 else 0.06)
            tubo([raiz, p1, p15], 14, 8, lambda k: ((0.1 - 0.03 * k) * (1 + 0.35 * math.exp(-((k - 0.62) / 0.06) ** 2)),) * 2, CORTEZA, ("fijo", huesos[-1]),
                 color=lambda k, th, p: (0.9, 0.84, 0.72), bulto=lambda k, th, p, r: r * 0.06 * ruido(p, 6), teja=0.6, tapa0=False)
            p2 = p15 + (q @ (dirp * 0.3 + Vector((0, 0, -1)) * 0.6 + ade * 0.2)).normalized() * L * 0.6
            p3 = p2 + (q @ (Vector((0, 0, -1)) * 0.3 - ade * 0.5)).normalized() * L * 0.5
            cuerno([p15 - (p15 - p1).normalized() * 0.03, p2, p3], 0.075, QUERATINA, ("fijo", huesos[-1]), GARRA0, GARRA1, anillo=8, n=16, grueso=0.7)

M.actual = "alas"
# ── The wings (DR-006: 24 m of span, 12 m each, 5.3 m deep; DR-007: shoulder, elbow, wrist, 4 fingers) ───────────────
ALA = dict(
    # The arm rising to a high wrist, the fingers fanning out and down: the arched wing of DR-006.
    S=(2.0, 2.55, 1.0), E=(2.7, 4.0, 3.2), W=(2.0, 5.0, 5.6),
    dedos=[((1.7, 4.9, 8.6), (1.0, 3.6, 12.0)), ((0.75, 4.4, 8.2), (-1.0, 2.95, 10.8)),
           ((-0.1, 3.8, 7.4), (-2.6, 2.4, 8.8)), ((-0.7, 3.2, 6.4), (-3.5, 2.0, 6.3))],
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
    # The finger bones (DR-007): ivory-tan, three knobbly knuckles each, darker at the joints.
    hueso_c = lambda k, th, p: (0.62, 0.5, 0.36) if min(abs(k - 0.25), abs(k - 0.5), abs(k - 0.75)) < 0.025 else (0.95, 0.86, 0.68)
    nudillos = lambda k: 1 + 0.45 * sum(math.exp(-((k - c) / 0.025) ** 2) for c in (0.25, 0.5, 0.75))
    tubo([S, S.lerp(E, 0.5) + Vector((0, 0, 0.14)), E], 18, 14, lambda k: ((0.32 - 0.1 * k) * (1 + 0.3 * math.exp(-((k - 1) / 0.12) ** 2)),) * 2, CORTEZA, ("cerca", ["pecho", hb[0], hb[1]]), color=bark, bulto=nudo, tapa0=False, teja=1.2)
    tubo([E, E.lerp(W, 0.5) + Vector((0, 0, 0.1)), W], 20, 12, lambda k: ((0.21 - 0.06 * k) * (1 + 0.35 * math.exp(-((k - 1) / 0.1) ** 2)),) * 2, CORTEZA, ("cerca", [hb[0], hb[1], hb[2]]), color=bark, bulto=nudo, teja=1.2)
    for i, (m, t) in enumerate(dedos):
        # Each finger with its knuckles (DR-007 «dedos alares»), tapering to a claw.
        tubo([W, m, t], 48, 8, lambda k: ((0.12 - 0.1 * k) * nudillos(k),) * 2, QUERATINA, ("cerca", [hb[2]] + hd[i]), color=hueso_c, teja=1.0)
        cuerno([t, t + (t - m).normalized() * 0.18, t + (t - m).normalized() * 0.3 + Vector((0, 0, -0.08))], 0.04, QUERATINA, ("fijo", hd[i][1]), GARRA0, GARRA1, anillo=6, n=8)
    # The thumb: a hooked claw on the wrist, forward and up.
    cuerno([W + Vector((0, -0.05, 0.1)), W + Vector((s * 0.05, -0.5, 0.45)), W + Vector((s * 0.02, -0.85, 0.25)), W + Vector((0, -0.9, -0.02))], 0.12, QUERATINA, ("fijo", hb[2]), GARRA0, GARRA1)
    # Spurs along the arm's leading edge.
    for j in range(4):
        b = S.lerp(E, 0.3 + 0.2 * j) if j < 2 else E.lerp(W, 0.2 + 0.25 * (j - 2))
        lamina(b + Vector((0, 0, 0.18)), b + Vector((0, 0.25, 0.48)), 0.06, 0.03, QUERATINA, ("cerca", hb), col=ESPINA0)
    # Bark plates over the arm's upper side, lying out along it (DR-006).
    for a0, b0, hs, r0 in ((S, E, [hb[0]], 0.3), (E, W, [hb[1]], 0.2)):
        for j in range(5):
            b = a0.lerp(b0, 0.1 + 0.18 * j) + Vector((0, 0.04, r0 * 0.8))
            c0, c1 = tonos_hoja(rng.random())
            hoja(b, (b0 - a0).normalized() + Vector((0, 0.2, 0.15)), Vector((0, 0.2, 1)), r0 * 2.2, r0 * 1.1, c0, ("cerca", hs), cup=0.2, alza=0.08, punta=c1)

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
                    p = p.lerp(W, 0.22 * math.sin(math.pi * b) * u ** 4)  # the trailing edge curving in
                else:
                    tira = math.sin(math.pi * b) * u ** 3
                    p = p.lerp(W, 0.3 * tira)  # scalloped between the finger tips
                p = p + Vector((0, 0, -0.3 * math.sin(math.pi * b) * math.sin(math.pi * u)))  # bellied by the air
                fila.append(M.vert(p, (1, 1, 1), ("cerca", todos)))
            g.append(fila)
        for i in range(PU):
            for j in range(PV):
                cara = [g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]]
                uv = [(j / PV, i / PU), (j / PV, (i + 1) / PU), ((j + 1) / PV, (i + 1) / PU), ((j + 1) / PV, i / PU)]
                M.cara(cara, uv, MEMBRANA)

M.actual = "espinas"
# ── Dorsal spines (DR-012: 0.55 / 0.40 / 0.25 m; DR-011: the tail's to 0.6 m), armour (DR-004, DR-005, DR-013) ──────
rng = random.Random(3)
ESPINA_G = ("cerca", ESPINA)
LARGO_CUERPO = sum((c_cuerpo[i + 1] - c_cuerpo[i]).length for i in range(NC - 1))


def espina(base, nn, t, largo, cuerda, grosor, c0, c1, grupo, curva=0.45):
    """A dorsal thorn (DR-012): a blade flattened sideways, wide at its root along the back, curving back (towards t)
    to its point; colour from c0 (root) to c1 (tip)."""
    sd = nn.cross(t).normalized()
    a = base
    b = base + nn * largo * 0.6 + t * largo * 0.1
    c = base + nn * largo * (1 - 0.35 * curva) + t * largo * curva
    filas = []
    for i in range(7):
        k = i / 6
        p = a * (1 - k) ** 2 + b * 2 * k * (1 - k) + c * k * k
        cu = cuerda * (1 - k) ** 1.1 + 0.004
        gr = grosor * (1 - k) + 0.003
        col = tuple(x + (y - x) * k ** 1.2 for x, y in zip(c0, c1))
        fila = []
        for j in range(8):
            th = 2 * math.pi * j / 8
            # The section: a lens, its front edge sharp, the back rounder; the chord leans back as it rises.
            fila.append(M.vert(p + t * (math.cos(th) * cu * (0.5 if math.cos(th) < 0 else 0.6)) + sd * (math.sin(th) * gr), col, grupo))
        filas.append(fila)
    for i in range(6):
        for j in range(8):
            q = [filas[i][j], filas[i][(j + 1) % 8], filas[i + 1][(j + 1) % 8], filas[i + 1][j]]
            M.cara(q, [(j / 8, i / 6), ((j + 1) / 8, i / 6), ((j + 1) / 8, (i + 1) / 6), (j / 8, (i + 1) / 6)], QUERATINA)


d = 0.0
while d < LARGO_CUERPO * 0.97:
    k = d / LARGO_CUERPO
    cola = k > 0.42
    # Bigger over the shoulders and hips, smaller on the neck (under the mane) and towards the tail's tip.
    # The tail's (DR-011) stay big: 0.6 m at its root, still 0.25 m two thirds of the way down.
    tam = 0.25 + 0.3 * math.exp(-((k - 0.22) / 0.1) ** 2) + 0.18 * math.exp(-((k - 0.38) / 0.07) ** 2) + (0.35 * math.exp(-((k - 0.52) / 0.16) ** 2) if cola else 0)
    tam *= (1 - 0.6 * max(0.0, k - 0.62) / 0.38) * rng.uniform(0.9, 1.08) * (1.0, 0.7, 0.84)[int(d * 7) % 3]
    base, nn, t = en_cuerpo(k, math.pi / 2, -0.04)
    espina(base, nn, t, tam, tam * 0.7, tam * 0.2, ESPINA0, ESPINA1, ESPINA_G)
    # Its scaly base (DR-012): a plate lying back under it.
    hoja(base - t * tam * 0.25 + nn * 0.02, t + nn * 0.3, nn, tam * 0.95, tam * 0.55, PALIDO, ESPINA_G, cup=0.3, alza=0.05, punta=OCRE)
    if cola:
        # The tail's side fringes (DR-011): a smaller thorn either side, leaning out.
        for s in (-1, 1):
            b2, n2, t2 = en_cuerpo(k, math.pi / 2 + s * 1.2, -0.02)
            espina(b2, n2, t2, tam * 0.5, tam * 0.4, tam * 0.12, ESPINA0, ESPINA1, ESPINA_G, curva=0.6)
    d += max(0.16, tam * 0.62)

# The armour (DR-013): staggered rows of leaf-shaped bark plates lying back over the neck, the torso, the haunches
# and the tail, big (0.45 m) on the torso, smaller on the neck and down the tail; under the mane they stop.
d, fila = 1.0, 0
while d < LARGO_CUERPO * 0.88:
    k = d / LARGO_CUERPO
    w, h = rad_cuerpo(k)
    r = (w + h) / 2
    largo = min(0.66, max(0.16, 0.1 + 0.55 * r))
    paso_th = largo * 0.6 / r
    th = -0.7 + (paso_th / 2 if fila % 2 else 0)
    while th < math.pi + 0.7:
        if abs(th - math.pi / 2) > 0.16:  # the ridge is the thorns'
            base, nn, t = en_cuerpo(k, th + rng.uniform(-0.05, 0.05), -0.03)
            ab = math.sin(th) < -0.35
            q = rng.random()  # tan and ochre mostly, some grey-green (DR-005, the general views)
            c0, c1 = (VIENTRE, PALIDO) if ab else (PALIDO, OCRE) if q < 0.4 else (OCRE, OCRE) if q < 0.58 else (SALVIA, PALIDO) if q < 0.72 else (CORTEZA_OSC, PALIDO)
            l = largo * rng.uniform(0.88, 1.1)
            hoja(base, t + nn * 0.12, nn, l, l * rng.uniform(0.46, 0.54), c0, ESPINA_G, cup=0.2, alza=0.06, punta=c1)
        th += paso_th
    d += largo * 0.58
    fila += 1

# The belly's scutes (DR-005, DR-004): wide pale bands across the underside from the throat to the vent.
d = 0.4
while d < LARGO_CUERPO * 0.44:
    k = d / LARGO_CUERPO
    w, h = rad_cuerpo(k)
    filas = []
    for i in range(3):
        kk = k + (0.22 * i / 2) / LARGO_CUERPO
        fila = []
        for j in range(9):
            th = -math.pi / 2 + (j - 4) / 4 * 0.85
            p, nn, t = en_cuerpo(kk, th, 0.01 + 0.02 * i / 2)
            fila.append(M.vert(p, VIENTRE, ESPINA_G))
        filas.append(fila)
    for i in range(2):
        for j in range(8):
            M.cara([filas[i][j], filas[i][j + 1], filas[i + 1][j + 1], filas[i + 1][j]], [(j / 8, i / 2 * 0.6), ((j + 1) / 8, i / 2 * 0.6), ((j + 1) / 8, (i + 1) / 2 * 0.6), (j / 8, (i + 1) / 2 * 0.6)], HOJA)
    d += 0.17

# ── Armature ─────────────────────────────────────────────────────────────────────────────────────────────────────────
HUESOS = []  # (name, head, tail, parent)


def hueso(n, a, b, padre=None):
    HUESOS.append((n, Vector(a), Vector(b), padre))


hueso("raiz", P(1.0, 1.2), P(1.0, 1.8))
hueso("pecho", P(1.0, 1.2), P(2.7, 1.88), "raiz")
hueso("cuello", P(2.7, 1.88), P(3.8, 2.6), "pecho")
hueso("cuello2", P(3.8, 2.6), P(5.55, 3.45), "cuello")
hueso("cabeza", P(5.55, 3.45), Hs(0.5, -0.28), "cuello2")
hueso("quijada", Hs(-0.5, -0.45), Hs(0.46, -0.86), "cabeza")
for s in (-1, 1):
    hueso("oreja_der" if s > 0 else "oreja_izq", Hs(-0.3, 0.0, s * 0.45), Hs(-0.9, 0.0, s * 1.1), "cabeza")
hueso("vientre", P(1.0, 1.2), P(-1.6, 0.82), "raiz")
hueso("cadera", P(-1.6, 0.82), P(-2.6, 0.56), "vientre")
colap = catmull([P(f, u) for f, u, _, _ in CUERPO[8:]], NCOLA + 1)
for i in range(NCOLA):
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
    ca.data[i].color_srgb = (c[0], c[1], c[2], 1.0)  # the tints are picked as sRGB
me.color_attributes.active_color = ca
cuerpo = bpy.data.objects.new("dragon-sabana", me)
scene.collection.objects.link(cuerpo)

# Materials.
col_c, nrm_c = corteza_tex()
img_c = imagen("corteza", col_c)
img_n = imagen("corteza-normal", nrm_c, normal=True)
img_m = imagen("membrana", membrana_tex())
col_p, nrm_p = placa_tex()
img_p = imagen("placa", col_p)
img_pn = imagen("placa-normal", nrm_p, normal=True)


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
    material("queratina", rough=0.35),
    material("membrana", img=img_m, rough=0.55, emis_img=img_m, emis_f=0.22, doble=True),  # DR-015: glossier, deeper
    material("hierba", rough=0.9, doble=True),
    material("ojo", rough=0.2, emis=(0.85, 0.45, 0.08), emis_f=0.6),
    material("placa", img=img_p, nrm=img_pn, rough=0.9),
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
for nombre, pos in (("ojo-izq", Hs(0.12, 0.06, -0.33)), ("ojo-der", Hs(0.12, 0.06, 0.33)), ("mandibula", Hs(0.3, -0.7))):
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
    for i in range(NCOLA):
        pb = arm.pose.bones[f"cola{i + 1}"]
        girar(pb, Vector((0, 0, 1)), 0.036 * math.sin(ph - i * 0.3))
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
    if PIEZA:
        # One piece, orthographic, in the views of its blueprint sheet (centre in f/u/s, half-depth kept, frame size).
        arm.rotation_euler = (0, 0, 0)
        scene.frame_set(1)
        scene.render.resolution_x = scene.render.resolution_y = 900
        world.node_tree.nodes["Background"].inputs[0].default_value = (0.86, 0.86, 0.84, 1)
        world.node_tree.nodes["Background"].inputs[1].default_value = 0.6
        sol.data.energy = 3.4
        sol.rotation_euler = (math.radians(40), 0, math.radians(-35))
        cam.data.type = "ORTHO"
        mk = cuerpo.modifiers.new("pieza", "MASK")
        PARTES = {"cabeza": {"cabeza"}, "cuello": {"cuerpo", "espinas"}, "torso": {"cuerpo", "espinas"},
                  "conjunto": {"cabeza", "cuerpo", "espinas", "patas", "alas"}, "alas": {"alas"}, "patas": {"patas"},
                  "cola": {"cuerpo", "espinas"}}
        for pz in PIEZA.split(","):
            vg = cuerpo.vertex_groups.new(name="pieza-" + pz)
            vg.add([i for i, q in enumerate(M.parte) if q in PARTES[pz]], 1.0, "REPLACE")
        scene.view_settings.view_transform = "Standard"
        X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))
        # Per view: where the camera sits from the centre, the picture's up, the centre, the depth kept, the
        # picture's size in pixels at 134 px/m (the blueprint's own scale, so both line up).
        VPIEZA = {
            "cabeza": {
                # DR-002's own scale: 2.80 m of height in 280 px, 100 px/m.
                "frontal": (-Y, Z, Hs(0, -0.13), 3.0, (325, 280), 100), "lateral": (X, Z, Hs(-0.71, -0.1), 3.0, (405, 310), 100),
                "superior": (Z, Y, Hs(-0.7, 0), 3.0, (205, 290), 100), "posterior": (Y, Z, Hs(-0.4, -0.15), 4.0, (260, 290), 100),
                "inferior": (-Z, Y, Hs(-0.7, 0), 3.0, (230, 290), 100),
                "tres-cuartos": ((X * 0.75 - Y * 0.6 + Z * 0.25).normalized(), Z, Hs(-0.5, -0.1), 4.0, (420, 340), 100),
            },
            "cuello": {  # DR-004, 66 px/m
                "lateral": (X, Z, P(4.6, 2.95), 2.0, (165, 110), 66), "frontal": (-Y, Z, P(4.6, 2.95), 1.3, (56, 92), 66),
                "superior": (Z, Y, P(4.6, 2.95), 2.5, (38, 92), 66), "posterior": (Y, Z, P(4.6, 2.95), 1.3, (54, 92), 66),
                "tres-cuartos": ((X * 0.75 - Y * 0.5 + Z * 0.35).normalized(), Z, P(4.6, 2.95), 4.0, (250, 180), 66),
            },
            "conjunto": {  # DR-001 and the general views' sheet: wings spread
                "superior": (Z, -Y, P(-2.5, 1.5), 30.0, (600, 295), 25), "trasera": (Y, Z, P(0, 2.5), 30.0, (430, 290), 18),
                "frontal": (-Y, Z, P(0, 2.3), 30.0, (820, 335), 34),
                "tres-cuartos": ((X * 0.7 - Y * 0.55 - Z * 0.3).normalized(), Z, P(-1.0, 1.5), 40.0, (600, 400), 22),
            },
            "patas": {  # DR-008 (56 px/m), DR-009 (48 px/m), DR-010
                "del-lateral": (X, Z, P(2.75, -0.55, 1.3), 3.0, (112, 163), 56), "tras-lateral": (X, Z, P(-1.0, -1.0, 1.2), 3.0, (135, 163), 48),
                "garra": (X, Z, P(3.5, -2.35, 1.3), 1.2, (186, 107), 130),
                "tres-cuartos": ((X * 0.7 - Y * 0.55 - Z * 0.3).normalized(), Z, P(0.8, -0.6, 1.2), 4.0, (300, 220), 40),
            },
            "cola": {  # DR-011, 35 px/m (the tail from its root)
                "lateral": (X, Z, P(-7.2, -1.0), 1.5, (370, 95), 35),
                "tres-cuartos": ((X * 0.7 - Y * 0.3 + Z * 0.5).normalized(), Z, P(-5.0, -0.5), 6.0, (300, 160), 30),
            },
            "torso": {  # DR-005, 32 px/m
                "frontal": (-Y, Z, P(0.4, 1.25), 2.1, (69, 81), 32), "lateral": (X, Z, P(0.4, 1.2), 3.0, (133, 75), 32),
                "superior": (Z, Y, P(0.4, 1.2), 3.0, (54, 92), 32), "posterior": (Y, Z, P(0.4, 1.25), 2.1, (65, 81), 32),
                "tres-cuartos": ((X * 0.75 - Y * 0.5 + Z * 0.35).normalized(), Z, P(0.4, 1.2), 5.0, (180, 120), 32),
            },
        }
        for pz, nombre, (hacia, arriba, centro, hondo, (rx, ry), *esc) in [(pz, n, v) for pz in PIEZA.split(",") for n, v in VPIEZA[pz].items()]:
            mk.vertex_group = "pieza-" + pz
            c = centro - ORIGEN
            cam.location = c + hacia * 30
            arriba = (arriba - hacia * arriba.dot(hacia)).normalized()
            cam.rotation_euler = Matrix((arriba.cross(hacia), arriba, hacia)).transposed().to_euler()
            cam.data.ortho_scale = max(rx, ry) / (esc[0] if esc else 134)
            f = 1000 / max(rx, ry)
            scene.render.resolution_x, scene.render.resolution_y = round(rx * f), round(ry * f)
            cam.data.clip_start, cam.data.clip_end = 30 - hondo, 30 + hondo
            scene.render.filepath = os.path.join(OUT_RENDERS, f"{pz}-{nombre}.jpg")
            bpy.ops.render.render(write_still=True)
        VISTAS = {}
    for nombre, (pos, mira) in VISTAS.items():
        cam.location = Vector(pos)
        d = Vector(mira) - Vector(pos)
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = os.path.join(OUT_RENDERS, f"dragon-{nombre}.jpg")
        bpy.ops.render.render(write_still=True)
    print("RENDERS", OUT_RENDERS)
