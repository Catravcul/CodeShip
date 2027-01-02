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


def placa_tex():
    """The stone of the plates, horns and bones (DR-07, DR-08): pale cracked stone, tileable (each plate takes its own
    patch and its tint), big cracks and finer ones within, worn and pitted; and its normal map."""
    n = TEX
    grano = pnoise(n, 90, 90, 0.9, 31)
    fino = pnoise(n, 220, 220, 0.8, 32)
    mancha = pnoise(n, 5, 5, 1.2, 33)
    g1 = celdas(n, 6, 6, 34, 0.05)
    g1b = celdas(n, 6, 6, 34, 0.35)
    g2 = celdas(n, 15, 15, 35, 0.07)
    base = lerp(srgb((190, 180, 162)), srgb((250, 241, 222)), np.clip(0.5 + 0.5 * mancha + 0.5 * grano, 0, 1))
    base = base * (0.94 + 0.16 * fino[..., None])
    col = lerp(base, srgb((120, 100, 76)), 0.5 * g1b)
    col = lerp(col, srgb((44, 34, 25)), np.clip(0.62 * g1 + 0.3 * g2, 0, 1))
    h = 0.5 * (1 - g1b ** 2) - 0.45 * g1 - 0.16 * g2 + 0.14 * grano + 0.07 * fino
    col, h = col[::-1].copy(), h[::-1].copy()
    k = 4.0
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    nrm = np.dstack([-dx, dy, np.ones_like(dx)])
    nrm /= np.linalg.norm(nrm, axis=2, keepdims=True)
    return np.clip(col, 0, 1), nrm * 0.5 + 0.5


def membrana_tex():
    """The wing's membrane (DR-006): tan-orange, paler between the bones, with a network of brown veins (big cells
    stretched towards the edge, finer ones inside them) and its main veins running from the root to the scalloped
    edge, which darkens."""
    n = TEX
    yy, xx = np.mgrid[0:n, 0:n] / n  # yy: root (0) -> tip (1); xx: across the panel
    nube = pnoise(n, 6, 6, 1.3, 13)
    base = lerp(srgb((196, 100, 34)), srgb((250, 182, 102)), np.clip(0.55 + 0.6 * nube - 0.25 * np.abs(xx - 0.5) * 2, 0, 1))
    vena = 0.8 * celdas(n, 7, 11, 14, 0.09) + 0.45 * celdas(n, 18, 26, 15, 0.08)
    for i in range(4):
        x0 = (i + 0.5) / 4
        w = 0.04 * np.sin(yy * (5 + i) + i) + 0.02 * np.sin(yy * 17 + i * 2)
        d = np.abs(xx - x0 - w * yy)
        vena = np.maximum(vena, np.clip(1 - d / (0.006 + 0.01 * (1 - yy)), 0, 1))
    vena = np.clip(vena, 0, 1)
    col = lerp(base, srgb((84, 38, 14)), 0.85 * vena)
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
        if bandas and k < 0.85 and math.sin(2 * math.pi * k * largo / bandas) > 0.7:
            c = [x * 0.5 for x in c]
        return tuple(c)

    def rad(k):
        r = r0 * (1 - k) ** grueso + 0.003
        return (r, r * aplanar)

    def anillos(k, th, p, r):
        if bandas:  # each ring of growth swells to its rim, then steps in
            return r * (0.11 * ((k * largo / bandas + 0.25) % 1.0) + 0.05 * ruido(p, 9)) * (1 - k)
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
GARRA0, GARRA1 = (0.24, 0.16, 0.1), (0.86, 0.62, 0.36)  # DR-05, DR-08: dark talons, ochre towards the point
ESPINA0, ESPINA1 = (0.56, 0.42, 0.27), (1.0, 0.76, 0.42)
ORO = (0.86, 0.68, 0.3)
PLACA = (0.92, 0.86, 0.72)

# Berón's blueprints (DR-001..015, «Dragon anatomy blueprint», metres): 18.5 m long (head 2.9, neck 2.5, torso 4.2,
# tail 10.5), 24 m of wings (12 each, 5.3 deep), 6.8 m tall; fore leg 2.9 m, hind leg 3.4 m; main horns 1.4 m, tusks
# 0.85 m, secondary horns 0.75 m (x4), lesser horns 0.35 m (x4); dorsal spines 0.55/0.40/0.25 m, tail spines 0.6 m.
NC = 150
NCOLA = 20  # DR-014: the tail in 20 bones
ESPINA = ["pecho", "cuello", "cuello2", "cabeza", "vientre", "cadera"] + [f"cola{i}" for i in range(1, NCOLA + 1)]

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


# The stone armour's palette (DR-07, DR-08): grey-brown and olive stone, its worn rims ochre; tints over a pale stone.
OCRE, SALVIA, PALIDO, CORTEZA_OSC = (0.84, 0.66, 0.44), (0.54, 0.59, 0.47), (0.74, 0.67, 0.54), (0.5, 0.46, 0.4)
PIEDRA = ((0.65, 0.61, 0.54), (0.71, 0.65, 0.55), (0.57, 0.56, 0.52), (0.74, 0.65, 0.5), (0.59, 0.59, 0.51))
BORDE = (1.0, 0.76, 0.42)
rng_h = random.Random(41)


def piedra(r):
    return PIEDRA[min(4, int(r * 5))]


def tono_hoja(r):
    return OCRE if r < 0.12 else SALVIA if r < 0.45 else PIEDRA[int(r * 97) % 5]


def tonos_hoja(r):
    """The mane's plates (DR-08): olive up the nape, grey-brown stone down the sides."""
    c = SALVIA if r > 0.62 or r < 0.12 else PIEDRA[int(r * 97) % 5]
    return c, c


def hoja(base, dirv, nrm, largo, ancho, col, grupo, cup=0.22, alza=0.12, mat=None, punta=None):
    """A stone plate (DR-07 «tipos de placas»): an irregular pointed shield, thick, its bevelled rim worn to ochre, dark
    at the root under the plate before it, cracked by the tiling stone texture (each plate its own patch of it). ancho
    is its half width; alza lifts its tip off the surface it lies on."""
    mat = HOJA if mat is None else mat
    t = dirv.normalized()
    nu = (nrm - t * nrm.dot(t)).normalized()
    sd = t.cross(nu)
    u = rng_h.uniform
    tono = u(0.86, 1.12)
    c = tuple(min(1.0, x * tono) for x in col)
    des = u(0.75, 1.0)
    rim = tuple(x * des for x in BORDE)
    e = 0.5 / (0.35 + largo)
    ou, ov, g = u(0, 1), u(0, 1), u(0, 2 * math.pi)
    cg, sg = math.cos(g) * e, math.sin(g) * e

    def v(x, y, z, cc):
        zz = z + alza * largo * y * y + cup * ancho * (1 - min(1.0, x * x)) * min(1.0, y / 0.4) - 0.05 * largo * (1 - y)
        p = base + t * (largo * y) + sd * (x * ancho) + nu * zz
        a, b = x * ancho, y * largo
        return M.vert(p, cc, grupo), (ou + a * cg - b * sg, ov + a * sg + b * cg)

    gr = max(0.006, 0.16 * ancho)
    som = tuple(x * 0.3 for x in c)
    luz = tuple(min(1.0, x * 1.16) for x in c)
    fuera, dentro = [], []
    x1r, x1l, y1r, y1l = u(0.88, 1.08), u(0.88, 1.08), u(0.3, 0.44), u(0.3, 0.44)
    x2r, x2l, y2r, y2l = u(0.56, 0.82), u(0.56, 0.82), u(0.64, 0.78), u(0.64, 0.78)
    xt = u(-0.12, 0.12)
    ext = [(0.55, 0.0), (x1r, y1r), (x2r, y2r), (xt, 1.0), (-x2l, y2l), (-x1l, y1l), (-0.55, 0.0)]
    inn = [(0.45, 0.0), (x1r * 0.82, y1r), (x2r * 0.76, y2r - 0.03), (xt * 0.8, 0.87), (-x2l * 0.76, y2l - 0.03),
           (-x1l * 0.82, y1l), (-0.45, 0.0)]
    for i, ((ax, ay), (bx, by)) in enumerate(zip(ext, inn)):
        raiz = i in (0, 6)
        fuera.append(v(ax, ay, -gr, som if raiz else rim if i in (2, 3, 4) else tuple(x * 0.4 for x in rim)))
        dentro.append(v(bx, by, 0.0, som if raiz else luz if i == 3 else c if i in (2, 4) else tuple(x * 0.68 for x in c)))
    m = v(0.0, 0.46, 0.24 * ancho, c)
    for i in range(6):
        M.cara([fuera[i][0], fuera[i + 1][0], dentro[i + 1][0], dentro[i][0]], [fuera[i][1], fuera[i + 1][1], dentro[i + 1][1], dentro[i][1]], mat)
        M.cara([dentro[i][0], dentro[i + 1][0], m[0]], [dentro[i][1], dentro[i + 1][1], m[1]], mat)
    M.cara([dentro[6][0], dentro[0][0], m[0]], [dentro[6][1], dentro[0][1], m[1]], mat)


def escamas(cc, ff, rad, grupo, d0, d1, talla, r_):
    """Rows of stone plates round a limb (centres cc, frames ff, radius rad(k)), from d0 to d1 of its length, lying
    towards its end; talla(r) is a plate's length where the limb's radius is r."""
    L = sum((b - a).length for a, b in zip(cc, cc[1:]))
    d, fila = L * d0, 0
    while d < L * d1:
        k = d / L
        i = min(len(cc) - 1, round(k * (len(cc) - 1)))
        t, sd, nu = ff[i]
        w, h = rad(k)
        r = (w + h) / 2
        lp = talla(r)
        n = max(5, round(2 * math.pi * r / (lp * 0.58)))
        for j in range(n):
            th = 2 * math.pi * (j + 0.5 * (fila % 2) + r_.uniform(-0.06, 0.06)) / n
            nn = (sd * math.cos(th) * h + nu * math.sin(th) * w).normalized()
            b = cc[i] + sd * math.cos(th) * w + nu * math.sin(th) * h - nn * 0.02
            l = lp * r_.uniform(1.15, 1.4)
            hoja(b, t + nn * 0.1, nn, l, l * r_.uniform(0.33, 0.4), piedra(r_.random()), grupo, cup=0.28, alza=0.1)
        d += lp * 0.45
        fila += 1


# ── The body: one skin from the back of the head to the tail's tip ───────────────────────────────────────────────────
# DR-03's sections: 3.8 m across at the shoulders, 3.6 at the middle, 3.2 behind, 2.8 at the haunches (the plates
# included), broad-backed and drawn in to the belly's keel; DR-06: the tail 8.5 m,
# thick at its root, its tip curled up and over.
CUERPO = [  # f, u, w, h
    (5.85, 3.62, 0.5, 0.54),
    (5.05, 3.3, 0.6, 0.66),
    (4.3, 2.95, 0.78, 0.82),
    (3.5, 2.4, 1.02, 1.02),
    (2.7, 1.85, 1.3, 1.2),
    (1.7, 1.42, 1.5, 1.28),
    (0.5, 1.18, 1.58, 1.2),
    (-0.7, 1.03, 1.46, 1.08),
    (-1.6, 0.9, 1.3, 1.0),
    (-2.6, 0.74, 0.86, 0.74),
    (-3.8, 0.46, 0.52, 0.52),
    (-5.0, 0.15, 0.36, 0.39),
    (-6.2, -0.14, 0.27, 0.3),
    (-7.4, -0.38, 0.21, 0.235),
    (-8.5, -0.46, 0.16, 0.175),
    (-9.35, -0.2, 0.13, 0.145),
    (-9.88, 0.38, 0.105, 0.115),
    (-9.92, 1.02, 0.082, 0.09),
    (-9.45, 1.5, 0.06, 0.066),
    (-8.75, 1.62, 0.038, 0.042),
    (-8.1, 1.38, 0.014, 0.014),
]
cen_pts = [P(f, u) for f, u, _, _ in CUERPO]
c_cuerpo = catmull(cen_pts, NC)
_kc, _j = [], 0
for _p in cen_pts:  # where along the skin each section falls
    _j = min(range(_j, NC), key=lambda i: (c_cuerpo[i] - _p).length)
    _kc.append(_j / (NC - 1))
TALLAS = [(k, w, h) for k, (_, _, w, h) in zip(_kc, CUERPO)]
F_DE_K = [-p.y for p in c_cuerpo]


def lin(tabla, x):
    """Linear interpolation of rows (x, a, b, ...) at x."""
    for r0, r1 in zip(tabla, tabla[1:]):
        if x <= r1[0]:
            t = max(0.0, (x - r0[0]) / ((r1[0] - r0[0]) or 1))
            return tuple(a + (b - a) * t for a, b in zip(r0[1:], r1[1:]))
    return tabla[-1][1:]


def rad_cuerpo(k):
    return lin(TALLAS, k)


def forma_cuerpo(k, th):
    """DR-03 «secciones transversales»: a shield, round above with the spine's ridge, its sides drawn in to a keel below;
    the shoulders' and the haunches' muscle."""
    w, h = rad_cuerpo(k)
    f = F_DE_K[min(NC - 1, max(0, round(k * (NC - 1))))]
    cs, sn = math.cos(th), math.sin(th)
    e = 1 - 0.3 * max(0.0, min(1.0, (w - 0.6) / 0.6))  # a broad, flat back where the torso is wide
    x, y = w * math.copysign(abs(cs) ** (e if sn > 0 else 1), cs), h * sn
    if sn < 0:
        x *= 1 - 0.42 * (-sn) ** 1.3
        y *= 1.05
    m = 1 + 0.1 * abs(cs) * math.exp(-((sn - 0.3) / 0.45) ** 2) * math.exp(-((f - 1.7) / 0.75) ** 2)
    m += 0.12 * abs(cs) * math.exp(-((sn - 0.1) / 0.5) ** 2) * math.exp(-((f + 1.3) / 0.7) ** 2)
    m += 0.05 * max(0.0, sn) ** 12
    return x * m, y * m


sup_cuerpo = loft(cen_pts, NC, 32, forma_cuerpo, CORTEZA, ("cerca", ESPINA), color=lambda k, th, p: (0.6, 0.53, 0.44), teja=3.2)


def en_cuerpo(k, th, salir=0.0):
    """A point on the body's skin at k (0 nape .. 1 tail tip), angle th (pi/2 = top), the outward normal, the tangent."""
    return sup_cuerpo(k, th, salir)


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


rng = random.Random(5)

# The skull, read off DR-002's front and side views: sections (f, centre u, half-width, half-height), boxy: a short deep
# snout under a steep forehead, broad cheekbones, a bony bridge and a beak's tip hooking down over the mouth.
CRANEO = [(-0.62, 0.05, 0.38, 0.43), (-0.35, 0.04, 0.42, 0.42), (-0.1, -0.02, 0.4, 0.34), (0.03, -0.08, 0.335, 0.265),
          (0.18, -0.14, 0.235, 0.205), (0.34, -0.205, 0.17, 0.16), (0.47, -0.275, 0.122, 0.125), (0.55, -0.35, 0.07, 0.085),
          (0.585, -0.43, 0.02, 0.03)]
F0, F1 = CRANEO[0][0], CRANEO[-1][0]
F_OJO, F_NARIZ = 0.08, 0.445


def forma_craneo(k, th):
    f = F0 + (F1 - F0) * k
    cu, w, h = interp(CRANEO, f)
    cs, sn = math.cos(th), math.sin(th)
    e = 2 / 2.5
    x = w * math.copysign(abs(cs) ** e, cs) * (1 - 0.2 * max(0.0, sn))  # a wedge: the brow narrower than the cheeks
    y = h * math.copysign(abs(sn) ** e, sn)
    ceja = 0.05 * math.exp(-((f - 0.02) / 0.1) ** 2) * math.exp(-((sn - 0.7) / 0.2) ** 2)
    pomulo = 0.06 * math.exp(-((f + 0.08) / 0.16) ** 2) * math.exp(-((sn + 0.35) / 0.3) ** 2)
    puente = 0.045 * math.exp(-(cs / 0.22) ** 2) * (sn > 0) * max(0.0, min(1.0, f / 0.2))
    labio = 0.018 * math.exp(-((sn + 0.75) / 0.2) ** 2) * (f > 0)
    d = ceja + pomulo + puente + labio + 0.012 * ruido(H(f, cu + y, abs(x)), 5)
    rr = math.hypot(x, y) or 1
    return x + x / rr * d, y + y / rr * d


def col_craneo(k, th, p):
    if math.sin(th) < -0.8 and k > 0.22:
        return BOCA
    v = 0.92 + 0.1 * ruido(p, 14)
    return (0.95 * v, 0.9 * v, 0.78 * v) if k > 0.7 else (0.6, 0.55, 0.46)


crn = [H(f, u) for f, u, _, _ in CRANEO]
sup_cr = loft(crn, 44, 40, forma_craneo, HOJA, CAB, color=col_craneo, teja=0.9)


def en_craneo(f, u, s, salir=0.0):
    """The skull's surface on side s at f and height u: (point, outward normal, elevation)."""
    k = (f - F0) / (F1 - F0)
    e = min((i * 0.02 - 1.2 for i in range(130)), key=lambda e: abs(sup_cr(k, lado_th(s, e))[0].z - (OU + u)))
    b, nn, _ = sup_cr(k, lado_th(s, e), salir)
    return b, nn, e


OJOS = {s: en_craneo(F_OJO, 0.0, s, -0.005)[0] for s in (-1, 1)}
NARIZ = {s: en_craneo(F_NARIZ, -0.22, s)[0] for s in (-1, 1)}

# The lower jaw, dropped wide open, narrowing to a pointed chin; its inside dark; the dark throat and the tongue.
QUIJ = [(-0.42, -0.42, 0.34, 0.15), (-0.2, -0.57, 0.3, 0.14), (0.02, -0.76, 0.225, 0.12), (0.2, -0.93, 0.155, 0.1),
        (0.33, -1.05, 0.085, 0.07), (0.38, -1.11, 0.02, 0.03)]
Q0, Q1 = QUIJ[0][0], QUIJ[-1][0]


def forma_quij(k, th):
    w, h = interp([(i / (len(QUIJ) - 1), r[2], r[3]) for i, r in enumerate(QUIJ)], k)
    cs, sn = math.cos(th), math.sin(th)
    e = 2 / 2.6
    x, y = w * math.copysign(abs(cs) ** e, cs), h * math.copysign(abs(sn) ** e, sn)
    if sn > 0:  # its floor hollow between the gums
        y -= 0.55 * h * max(0.0, 1 - (cs / 0.7) ** 2)
    return x, y


sup_q = loft([H(f, u) for f, u, _, _ in QUIJ], 32, 32, forma_quij, HOJA, QUI,
             color=lambda k, th, p: BOCA if math.sin(th) > 0.6 and k > 0.05 else (0.84, 0.75, 0.58), teja=0.9, tapa0=False)
tubo([H(-0.55, -0.36), H(-0.25, -0.46), H(-0.05, -0.62)], 12, 16, lambda k: (0.3 * (1 - 0.45 * k), 0.17 * (1 - 0.7 * k)), CORTEZA, QUI,
     color=lambda k, th, p: (0.22, 0.07, 0.05), teja=1.0)
tubo([H(-0.3, -0.47), H(-0.06, -0.62), H(0.1, -0.78), H(0.2, -0.86)], 16, 14, lambda k: (0.125 * (1 - k ** 3) + 0.01, 0.045 * (1 - k ** 3) + 0.006), QUERATINA, QUI,
     color=lambda k, th, p: tuple(x * (0.6 if math.sin(th) > 0.9 else 1.0) for x in (0.62, 0.3, 0.22)), teja=1.0)

# Teeth (0.10 m) along both jaws, and the fangs («colmillos secundarios», 0.20 m).
for s in (-1, 1):
    for i in range(10):
        b, nn, t = sup_cr((-0.2 + 0.68 * i / 9 - F0) / (F1 - F0), lado_th(s, -1.02), -0.02)
        largo = 0.21 if i == 8 else 0.12 if i % 2 else 0.085
        cuerno([b, b + Vector((s * 0.06, -0.1, -0.55)) * largo, b + Vector((0, 0.05, -1)) * largo], 0.02 + 0.1 * largo, QUERATINA, CAB, MARFIL0, (1, 0.96, 0.85), anillo=6, n=6)
        b, nn, t = sup_q(0.2 + 0.68 * i / 9, lado_th(s, 1.0), -0.015)
        arr = Vector((0, -0.45, 0.9))
        largo = 0.17 if i == 8 else 0.11 if i % 2 else 0.08
        cuerno([b, b + (arr * 0.55 + Vector((s * 0.06, 0, 0))) * largo, b + (arr + Vector((0, 0.12, 0))) * largo], 0.018 + 0.1 * largo, QUERATINA, QUI, MARFIL0, (1, 0.96, 0.85), anillo=6, n=6)


def cupula(o, ax, ay, n, a, b, alto, color, mat, filas=9, m=28):
    """An elliptical dome at o with half-axes a along ax and b along ay, bulging along n; color(x, y) over its unit disc."""
    ids = [[M.vert(o + n * alto, color(0, 0), CAB)] * (m + 1)]
    for i in range(1, filas + 1):
        r = i / filas
        fila = []
        for j in range(m + 1):
            x, y = r * math.cos(2 * math.pi * j / m), r * math.sin(2 * math.pi * j / m)
            fila.append(M.vert(o + ax * a * x + ay * b * y + n * alto * math.sqrt(max(0.0, 1 - r * r)), color(x, y), CAB))
        ids.append(fila)
    for i in range(filas):
        for j in range(m):
            q = [ids[i][j], ids[i + 1][j], ids[i + 1][j + 1], ids[i][j + 1]]
            if i == 0:
                q = q[:3]
            M.cara(q, [(0.5, 0.5)] * len(q), mat)


def arco(o, ax, ay, n, a, b, g0, g1, r, col, sale=0.0):
    """A lid or a rim: a tube along the ellipse (a, b) from angle g0 to g1, thickest at its middle."""
    pts = [o + ax * a * math.cos(g0 + (g1 - g0) * i / 10) + ay * b * math.sin(g0 + (g1 - g0) * i / 10) + n * sale for i in range(11)]
    tubo(pts, 18, 8, lambda k: (r * (0.45 + 0.55 * math.sin(math.pi * k)),) * 2, HOJA, CAB, up=n, color=lambda k, th, p: col, teja=0.4)


def iris(x, y):
    """DR-002's eye: the iris gold at its heart and burnt orange at its rim, dark at the edge."""
    r = math.hypot(x * 1.2, y)
    if r > 0.97:
        return (0.12, 0.05, 0.02)
    return tuple(p + (q - p) * r for p, q in zip((1.0, 0.72, 0.16), (0.72, 0.27, 0.03)))


CARA = ((0.93, 0.88, 0.77), (0.82, 0.8, 0.71), (0.88, 0.78, 0.6), (0.73, 0.73, 0.64))  # pale worn stone
MIRA = {}
for s in (-1, 1):
    rng_h.seed(77)  # both sides of the face alike
    o, nn, _ = en_craneo(F_OJO, 0.0, s, 0.004)
    n = (nn + Vector((0, -0.55, 0.0))).normalized()
    MIRA[s] = n
    dentro = Vector((-s, 0, 0))
    ax = (dentro - n * dentro.dot(n)).normalized()  # towards the nose
    ay = n.cross(ax) if n.cross(ax).z > 0 else ax.cross(n)
    g = -0.42  # the inner corner low: the frown
    ax, ay = ax * math.cos(g) + ay * math.sin(g), ay * math.cos(g) - ax * math.sin(g)
    cupula(o - n * 0.01, ax, ay, n, 0.108, 0.07, 0.02, lambda x, y: (0.1, 0.07, 0.05), CORTEZA, filas=3, m=20)  # the socket
    cupula(o, ax, ay, n, 0.092, 0.064, 0.05, iris, OJO, filas=7, m=28)
    cupula(o + n * 0.004, ax, ay, n, 0.012, 0.059, 0.05, lambda x, y: (0.012, 0.008, 0.004), OJO, filas=5, m=12)  # the slit
    arco(o, ax, ay, n, 0.1, 0.058, math.pi + 0.15, 2 * math.pi - 0.15, 0.026, (0.62, 0.52, 0.4), 0.022)  # the lower lid
    arco(o, ax, ay, n, 0.112, 0.046, -0.1, math.pi + 0.1, 0.036, (0.7, 0.62, 0.5), 0.034)  # the upper one, heavy
    # The brow: a long plate jutting over the eye from the temple down to the nose, two more lapping behind it.
    for (fa, ua, fb, ub, sal, anc, c) in ((-0.13, 0.145, 0.25, -0.035, 0.075, 0.07, CARA[0]), (-0.2, 0.235, 0.2, 0.065, 0.045, 0.085, CARA[1]),
                                          (-0.28, 0.32, 0.1, 0.17, 0.035, 0.09, CARA[2])):
        (a, na, _), (b, nb, _) = en_craneo(fa, ua, s, sal * 0.5), en_craneo(fb, ub, s, sal * 0.5)
        hoja(a + na * sal * 0.5, b - a, na + nb + Vector((0, -0.3, 0.5)), (b - a).length * 1.08, anc, c, CAB, cup=0.7, alza=0.02)
    # Short spikes standing off the brow's outer end, as in the side view.
    for (p, d, l) in ((H(-0.1, 0.17, s * 0.4), (s * 0.75, 0.5, 0.6), 0.2), (H(0.0, 0.12, s * 0.34), (s * 0.7, 0.35, 0.75), 0.13), (H(-0.16, 0.05, s * 0.42), (s * 0.8, 0.65, 0.15), 0.22)):
        hoja(p, Vector(d), Vector((s * 0.2, -0.7, 0.6)), l, l * 0.34, CARA[2], CAB, cup=0.2, alza=0.1)
    # The nostril: a long slot leaning out, dark, in a raised rim.
    o, nn, _ = en_craneo(F_NARIZ, -0.22, s, 0.002)
    n = (nn + Vector((0, -0.5, 0))).normalized()
    ay = Vector((s * 0.5, 0, 1))
    ay = (ay - n * ay.dot(n)).normalized()
    ax = ay.cross(n)
    cupula(o, ax, ay, n, 0.026, 0.07, 0.008, lambda x, y: (0.05, 0.03, 0.02), CORTEZA, filas=3, m=18)
    for g0 in (0.0, math.pi):
        arco(o, ax, ay, n, 0.031, 0.077, g0 - 0.25, g0 + math.pi + 0.25, 0.0125, (0.9, 0.84, 0.72), 0.004)

# Plates over the skull and the cheeks in even rows, lying back, smaller on the snout; the bridge's bone left bare.
for s in (-1, 1):
    rs = random.Random(15)
    rng_h.seed(78)
    f, fila = 0.4, 0
    while f > -0.6:
        k = (f - F0) / (F1 - F0)
        paso = 0.085 + 0.1 * (0.42 - f)
        _, w, h = interp(CRANEO, f)
        n = max(3, round(1.95 / (paso / ((w + h) / 2) * 0.95)))
        for j in range(n + 1):
            elev = -0.55 + 2.05 * (j + 0.5 * (fila % 2)) / n
            if elev > 1.5 or (f > 0.14 and elev > 1.1):
                continue
            b, nn, t = sup_cr(k, lado_th(s, elev), -0.012)
            largo = paso * rs.uniform(1.6, 1.85)
            punta = b - t * largo
            if all((q - OJOS[s]).length > 0.135 for q in (b, punta, (b + punta) / 2)) and min((b - NARIZ[s]).length, (punta - NARIZ[s]).length) > 0.085:
                hoja(b, -t, nn, largo, largo * 0.46, CARA[min(3, int(rs.random() * 4))], CAB, cup=0.22, alza=0.1)
        f -= paso * 0.85
        fila += 1
# The bridge: paired chevrons from the brow down to the nose, keeled.
rng_h.seed(79)
for i, f in enumerate((0.3, 0.2, 0.1, 0.0)):
    b, nn, t = sup_cr((f - F0) / (F1 - F0), math.pi / 2, -0.012)
    l = 0.17 + 0.03 * i
    hoja(b, -t, nn, l, l * 0.42, CARA[i % 2], CAB, cup=0.45, alza=0.12)

# The beak: a keeled bone between the nostrils, its point hooked over the mouth.
hoja(H(0.46, -0.13), Vector((0, -0.14, -0.36)), Vector((0, -0.95, 0.35)), 0.4, 0.058, (1.0, 0.95, 0.82), CAB, cup=0.75, alza=-0.04)

# The lower jaw's plates, and a row of spikes under it pointing back and down; the chin's point.
for s in (-1, 1):
    rs = random.Random(16)
    rng_h.seed(80)
    for i in range(9):
        k = 0.93 - 0.1 * i
        for elev in (-1.05, -0.5, 0.05):
            b, nn, t = sup_q(k, lado_th(s, elev + 0.12 * (i % 2)), -0.01)
            largo = (0.1 + 0.014 * i) * rs.uniform(1.0, 1.2)
            hoja(b, -t, nn, largo * 1.2, largo * 0.52, CARA[2] if rs.random() < 0.6 else CARA[1], QUI, cup=0.22, alza=0.1)
        b, nn, t = sup_q(k, lado_th(s, -1.4), -0.01)
        l = 0.13 + 0.015 * i
        hoja(b, -t + Vector((s * 0.15, 0, -0.7)), Vector((s, 0, 0)), l, l * 0.3, OCRE, QUI, cup=0.1, alza=0.0)
hoja(H(0.22, -0.98), Vector((0, -0.75, -0.75)), Vector((0, -0.7, 0.5)), 0.27, 0.085, CARA[0], QUI, cup=0.4, alza=0.0)

# A crest of pointed plates up the forehead's midline (the picture's ochre diamond between the brows and spikes over it).
for i, (df, l, c) in enumerate(((0.06, 0.2, CARA[0]), (-0.04, 0.26, (1.0, 0.66, 0.28)), (-0.16, 0.34, CARA[1]), (-0.3, 0.44, OCRE), (-0.45, 0.5, PALIDO), (-0.6, 0.55, OCRE))):
    b, nn, t = sup_cr((df - F0) / (F1 - F0), math.pi / 2, -0.02)
    hoja(b, nn * 0.8 - t * 0.6, t + nn * 0.5, l, l * 0.3, c, CAB, cup=0.25, alza=0.0)

# Horns (DR-003, DR-002): the main pair a crescent out from the temples, their points turned up; the crown pair long,
# sweeping back; two pairs of cheek tusks and the big pair on the jaw, curling out, forward and up; a small pair at the
# chin. DR-08: aged ivory, cracked, browner at the root.
HUESO0, HUESO1 = (0.5, 0.36, 0.22), (0.9, 0.77, 0.55)
COLMILLO0, COLMILLO1 = (0.62, 0.42, 0.22), (0.95, 0.84, 0.62)


def med(pts, largo):
    """The polyline pts scaled about its root to the given length (DR-003's measures, root included)."""
    L = sum((b - a).length for a, b in zip(pts, pts[1:]))
    return [pts[0] + (p - pts[0]) * (largo / L) for p in pts]


for s in (-1, 1):
    A = lambda f, u, z: H(f, u, s * z)
    cuerno([A(-0.28, 0.22, 0.3), A(-0.36, 0.27, 0.62), A(-0.42, 0.42, 0.88), A(-0.4, 0.63, 0.97), A(-0.34, 0.8, 0.93)], 0.135, QUERATINA, CAB, CUERNO0, HUESO1, anillo=12, n=48, bandas=0.14, grueso=0.6, aplanar=0.85)
    cuerno([A(-0.16, 0.2, 0.15), A(-0.28, 0.38, 0.2), A(-0.55, 0.56, 0.31), A(-1.0, 0.76, 0.44), A(-1.45, 0.92, 0.55)], 0.13, QUERATINA, CAB, HUESO0, HUESO1, anillo=12, n=48, bandas=0.14, grueso=0.65, aplanar=0.85)
    cuerno([A(0.06, -0.2, 0.26), A(0.3, -0.35, 0.56), A(0.52, -0.33, 0.82), A(0.6, -0.14, 0.92), A(0.58, 0.05, 0.9)], 0.092, QUERATINA, CAB, HUESO0, HUESO1, n=40, bandas=0.11, grueso=0.7)
    cuerno([A(-0.1, -0.33, 0.32), A(0.04, -0.49, 0.66), A(0.18, -0.48, 0.9), A(0.24, -0.26, 1.0)], 0.088, QUERATINA, CAB, HUESO0, HUESO1, n=36, bandas=0.11, grueso=0.7)
    cuerno([A(-0.06, -0.5, 0.26), A(0.22, -0.72, 0.52), A(0.46, -0.88, 0.76), A(0.64, -0.82, 0.94), A(0.7, -0.6, 1.0)], 0.128, QUERATINA, QUI, COLMILLO0, COLMILLO1, anillo=12, n=52, grueso=0.65, bandas=0.14)
    cuerno([A(0.2, -0.99, 0.1), A(0.36, -1.09, 0.2), A(0.49, -1.07, 0.28), A(0.54, -0.96, 0.3)], 0.045, QUERATINA, QUI, HUESO0, HUESO1, n=18, bandas=0.08)
    # The fan behind the cheeks (the front view's frill): long ochre-tipped plates out and back from the temples.
    rng_h.seed(81)
    for (f, u, z, d, l, c) in ((-0.34, 0.3, 0.34, (0.62, 0.5, 0.8), 0.56, OCRE), (-0.36, 0.2, 0.38, (0.85, 0.5, 0.5), 0.5, CARA[3]),
                               (-0.3, 0.06, 0.4, (0.95, 0.4, 0.16), 0.56, OCRE), (-0.34, -0.04, 0.4, (0.95, 0.5, -0.02), 0.5, SALVIA),
                               (-0.3, -0.14, 0.4, (0.95, 0.45, -0.1), 0.52, OCRE), (-0.32, -0.34, 0.36, (0.75, 0.5, -0.45), 0.46, SALVIA),
                               (-0.28, -0.46, 0.34, (0.45, 0.45, -0.8), 0.42, OCRE)):
        hoja(A(f, u, z), Vector((s * d[0], d[1], d[2])), Vector((s * 0.25, -0.9, 0.2)), l, l * 0.26, c, ("fijo", "oreja_der" if s > 0 else "oreja_izq"), cup=0.3, alza=-0.08)

# The mane: rings of big leaf plates around the back of the head and down the neck, fanning back and out, the
# lowest drooping under the throat (on the ear bones at the sides, so they fan when it plays).
# The neck's stub under the mane (inside the neck in the whole dragon; it closes the head seen alone).
loft([H(-0.45, -0.05), H(-0.9, -0.15), H(-1.4, -0.3)], 10, 20, lambda k, th: (0.4 * math.cos(th), 0.44 * math.sin(th)), CORTEZA, CUELLO_CAB,
     color=lambda k, th, p: CORTEZA_OSC, teja=1.2, tapa0=False)
for capa in range(7):
    f0 = -0.14 - 0.18 * capa
    cu = -0.1 - 0.09 * capa
    N = 17
    for i in range(N):
        a = -math.pi * 0.92 + 2 * math.pi * 0.92 * (i + 0.5 * (capa % 2)) / N + rng.uniform(-0.05, 0.05)
        ru, rs = 0.42 + 0.03 * capa, 0.34 + 0.01 * capa
        base = H(f0, cu + ru * math.cos(a), rs * math.sin(a))
        radial = Vector((math.sin(a), 0, math.cos(a)))
        # A crest rising off the top; the sides lie back along the neck (DR-002's top view: no wider than the horns).
        ca, sa = math.cos(a), math.sin(a)
        abre = (0.62 if capa < 2 else 0.4) * (1 - 0.68 * sa * sa)
        dirv = Vector((0, 0.85, 0)) + radial * abre + Vector((0, 0, 0.4 * max(0.0, ca) ** 2 - 0.42 * sa * sa - 0.12 * max(0.0, -ca)))
        # Short under the throat (DR-002's front view: the jaw's tip is the head's lowest point).
        largo = (0.6 + 0.02 * capa) * (1.12 if abs(a) < 0.6 else 0.6 if ca < -0.5 else 0.85 if ca < 0 else 1.0) * rng.uniform(0.82, 1.15)
        if abs(sa) < 0.35:
            grupo = CAB if capa < 5 else CUELLO_CAB
        else:
            grupo = ("fijo", "oreja_der" if a > 0 else "oreja_izq") if capa < 5 else CUELLO_CAB
        # Grey-green and pale up top, going ochre down the sides and at the tips (the picture's mane).
        c0, c1 = tonos_hoja(min(0.99, max(0.0, rng.random() * 0.55 + (0.45 if math.cos(a) > 0.2 else 0.0))))
        if math.cos(a) < -0.2 and rng.random() < 0.6:
            c0, c1 = PALIDO, OCRE
        gira = Vector((0, 1, 0)).cross(radial) * rng.uniform(-0.25, 0.25)
        hoja(base, dirv, radial + gira, largo, largo * rng.uniform(0.3, 0.4), c0, grupo, cup=0.3, alza=0.14, punta=c1)

for i, q in enumerate(M.parte):
    if q == "cabeza":
        M.v[i] = PIVOTE_CAB + (M.v[i] - PIVOTE_CAB) * ESC_CAB

M.actual = "patas"
# ── The legs (DR-05: 3.4 m tall; sections 0.6/0.45 m fore, 0.65/0.5 m hind; feet 1.6 m across with their claws) ───────
PATAS = {  # shoulder or hip, knee forward, hock back, foot forward (DR-05's side views), hanging as it flies
    "del": dict(pts=[(1.8, 1.5), (2.75, 0.05), (2.15, -1.2), (2.7, -1.78)], s=(1.48, 2.02, 1.88, 1.92), r=(0.66, 0.42, 0.27, 0.23), padre="pecho"),
    "tras": dict(pts=[(-1.35, 0.72), (-0.25, -0.3), (-1.15, -1.62), (-0.62, -2.28)], s=(1.02, 1.74, 1.62, 1.66), r=(0.78, 0.46, 0.27, 0.23), padre="cadera"),
}


def pts_pata(d, s):
    return [P(f, u, s * z) for (f, u), z in zip(d["pts"], d["s"])]


rng_p = random.Random(17)
for nombre, d in PATAS.items():
    for s in (-1, 1):
        suf = "_der" if s > 0 else "_izq"
        huesos = [d["padre"], f"muslo_{nombre}{suf}", f"canilla_{nombre}{suf}", f"pie_{nombre}{suf}"]
        pts = pts_pata(d, s)
        rr = d["r"]
        Ls = [(b - a).length for a, b in zip(pts, pts[1:])]
        a1, a2 = Ls[0] / sum(Ls), (Ls[0] + Ls[1]) / sum(Ls)

        def rad_pata(k, rr=rr, a1=a1, a2=a2):
            r, = lin([(0, rr[0]), (a1, rr[1]), (a2, rr[2]), (1, rr[3])], k)
            # The thigh's and the calf's muscle, the knee and the hock's knobs.
            r *= 1 + 0.16 * math.exp(-((k - a1 * 0.45) / 0.1) ** 2) + 0.12 * math.exp(-((k - a1) / 0.04) ** 2)
            r *= 1 + 0.2 * math.exp(-((k - a1 - 0.13) / 0.06) ** 2) + 0.14 * math.exp(-((k - a2) / 0.04) ** 2)
            r *= 0.35 + 0.65 * min(1.0, k / 0.1) ** 0.6  # closed inside the body
            return (r * 0.92, r * 1.08)

        cc, ff = tubo(pts, 40, 16, rad_pata, CORTEZA, ("cerca", huesos), up=Vector((0, -1, 0)), color=lambda k, th, p: (0.4, 0.36, 0.31),
                      bulto=lambda k, th, p, r: r * 0.05 * ruido(p, 3.0), teja=1.4)
        escamas(cc, ff, rad_pata, ("cerca", huesos), 0.2, 0.93, lambda r: 0.16 + 0.55 * r, rng_p)
        # A ball of muscle about the hip and another about the knee (its plates sweeping back from the kneecap), each
        # turning with its bone, so no pose opens a gap between the plates.
        rodilla = ((pts[0] - pts[1]).normalized() + (pts[2] - pts[1]).normalized()).normalized()
        for centro, eje, rb, hb_ in ((pts[0], (pts[1] - pts[0]).normalized(), rr[0] * 1.16, huesos[1]), (pts[1], rodilla, rr[1] * (1.2 if nombre == "del" else 1.32), huesos[2])):
            if nombre == "del" and hb_ == huesos[1]:
                continue  # the shoulder's own mass, below, covers the joint
            rad_b = lambda k, rb=rb: (rb * math.sqrt(max(0.004, 1 - (2 * k - 1) ** 2)),) * 2
            cb, fb = tubo([centro - eje * rb, centro, centro + eje * rb], 12, 12, rad_b, HOJA, ("fijo", hb_), up=Vector((0, 0, 1)) if abs(eje.z) < 0.8 else Vector((0, -1, 0)),
                          color=lambda k, th, p: (0.42, 0.38, 0.32), teja=0.9)
            escamas(cb, fb, rad_b, ("fijo", hb_), 0.02, 0.95, lambda r: 0.22 + 0.42 * r, rng_p)
        if nombre == "del":
            # The shoulder (DR-03 «músculos», «puntos de articulación»): the shoulder blade's mass from the withers, under
            # the wing's root, down to the joint, and the breast's muscle from the keel out to the arm.
            HOMBRO = ("cerca", huesos[:2])
            for puntos, radios, d0, d1, talla in (
                ([P(0.75, 2.05, s * 0.75), P(1.2, 1.95, s * 1.2), pts[0] + Vector((s * 0.06, 0, 0.05)), pts[0].lerp(pts[1], 0.3) + Vector((s * 0.05, 0, 0))],
                 [(0, 0.34), (0.35, 0.62), (0.7, 0.84), (1, 0.66)], 0.08, 0.96, lambda r: 0.3 + 0.5 * r),
                ([P(2.5, 0.75, s * 0.3), P(2.45, 0.9, s * 0.85), pts[0].lerp(pts[1], 0.3)], [(0, 0.3), (0.45, 0.58), (1, 0.6)], 0.1, 0.95, lambda r: 0.2 + 0.45 * r),
            ):
                rad_h = lambda k, t=radios: ((lin(t, k)[0] * 0.95, lin(t, k)[0] * 1.05))
                ch, fh = tubo(puntos, 16, 16, rad_h, HOJA, HOMBRO, color=lambda k, th, p: (0.42, 0.38, 0.32), teja=0.9)
                escamas(ch, fh, rad_h, HOMBRO, d0, d1, talla, rng_p)
            # The pauldron (DR-03's back view): three rows of great plates lapping down over the arm.
            eje = (pts[1] - pts[0]).normalized()
            fuera = Vector((s, 0, 0.15))
            fuera = (fuera - eje * fuera.dot(eje)).normalized()
            lado = eje.cross(fuera)
            for fila, (dd, rp, l, n) in enumerate(((-0.62, 0.72, 0.95, 4), (-0.2, 0.86, 0.95, 5), (0.22, 0.82, 0.85, 5))):
                for j in range(n):
                    g = (j - (n - 1) / 2) * 0.52
                    nn = fuera * math.cos(g) + lado * math.sin(g)
                    hoja(pts[0] + eje * dd + nn * rp, eje + nn * 0.05, nn, l * (1 - 0.1 * abs(g)), 0.29, OCRE if (j + fila) % 4 == 0 else piedra(rng_p.random()), HOMBRO, cup=0.35, alza=0.1)
        # The knee's spike, and the spur behind the hock.
        FIJO = ("fijo", huesos[-1])
        rod = pts[1] + Vector((s * 0.1, -rr[1] * 0.95, 0.12))
        cuerno([rod, rod + Vector((s * 0.05, -0.2, 0.06)), rod + Vector((s * 0.06, -0.34, 0.2))], 0.1, HOJA, ("fijo", huesos[2]), HUESO0, HUESO1, anillo=7, n=8)
        esp = pts[2] + Vector((0, rr[2] * 0.8, 0.02))
        cuerno([esp, esp + Vector((0, 0.2, -0.02)), esp + Vector((0, 0.3, -0.18)), esp + Vector((0, 0.28, -0.34))], 0.09, QUERATINA, ("fijo", huesos[2]), GARRA0, GARRA1, anillo=8, n=12)
        # The foot (DR-05 «detalles de la pata»): a broad pad, four knuckled toes fanned out, each with its plates and a
        # hooked claw of 0.46 m, and a dew claw inside.
        pie = pts[-1]
        dirp = (pts[-1] - pts[-2]).normalized()
        dirp = (dirp + Vector((0, -0.9, 0.35))).normalized()
        arr = dirp.cross(Vector((1, 0, 0))).normalized()
        tubo([pie - dirp * 0.22, pie + dirp * 0.05, pie + dirp * 0.34], 8, 14, lambda k: (0.28 + 0.12 * math.sin(math.pi * k), 0.25 - 0.1 * k), HOJA, FIJO, up=arr,
             color=lambda k, th, p: (0.6, 0.53, 0.42), teja=0.7)
        for q in range(7):  # the instep's plates
            z = (q % 4 - 1.5) * 0.4 if q < 4 else (q - 5) * 0.45
            n1 = (arr + dirp.cross(arr) * z).normalized()
            hoja(pie + dirp * (-0.2 if q < 4 else -0.02) + n1 * 0.22 + dirp.cross(arr) * z * 0.2, dirp + n1 * 0.05, n1, 0.36, 0.13, piedra(rng_p.random()), FIJO, cup=0.25, alza=0.08)
        for t in range(5):
            if t < 4:
                a, raiz, esc = (t - 1.5) * 0.42, pie + Vector(((t - 1.5) * 0.19, 0, 0)) + dirp * 0.16, 1.0 if t in (1, 2) else 0.9
            else:
                a, raiz, esc = -s * 1.2, pie + Vector((-s * 0.24, 0, 0)) - dirp * 0.05, 0.62
            d1 = Quaternion(arr, a) @ dirp
            p1 = raiz + (d1 * 0.28 + arr * 0.07) * esc
            p2 = p1 + (d1 * 0.24 - arr * 0.07) * esc
            tubo([raiz, p1, p2], 12, 9, lambda k, e=esc: (e * (0.145 - 0.03 * k) * (1 + 0.2 * math.exp(-((k - 0.52) / 0.09) ** 2) + 0.2 * math.exp(-((k - 0.97) / 0.07) ** 2)),) * 2, HOJA, FIJO, up=arr,
                 color=lambda k, th, p: (0.8, 0.64, 0.42) if k > 0.86 else (0.62, 0.55, 0.45), teja=0.5, tapa0=False)
            for q0, l in ((raiz + d1 * 0.02, 0.32), (p1 - d1 * 0.04, 0.27)):
                for z in (-1, 0, 1):
                    n1 = (arr + d1.cross(arr) * z * 1.1).normalized()
                    hoja(q0 + n1 * 0.135 * esc, d1 + n1 * 0.1, n1, l * esc, 0.095 * esc, piedra(rng_p.random()), FIJO, cup=0.2, alza=0.05)
            cuerno([p2 - d1 * 0.03, p2 + (d1 * 0.17 - arr * 0.02) * esc, p2 + (d1 * 0.29 - arr * 0.16) * esc, p2 + (d1 * 0.3 - arr * 0.36) * esc], 0.1 * esc, QUERATINA, FIJO, GARRA0, GARRA1, anillo=9, n=14, grueso=0.75)

M.actual = "alas"
# ── The wings (DR-04: 24 m of span, 6.8 m deep; arm, forearm, four fingers from the wrist and two struts from the
# elbow, thorns along the leading edge, the membrane's edge worn and torn) ────────────────────────────────────────────
ALA = dict(
    S=(1.9, 2.3, 1.2), E=(2.15, 3.65, 3.1), W=(3.3, 4.85, 5.5),
    dedos=[((3.1, 4.95, 8.9), (0.9, 3.6, 12.0)), ((1.9, 4.5, 8.7), (-1.1, 2.9, 11.0)),
           ((0.9, 3.9, 7.7), (-2.9, 2.2, 9.1)), ((0.5, 3.4, 6.4), (-3.6, 1.8, 6.9)),
           ((0.2, 2.95, 3.9), (-3.0, 1.6, 4.3)), ((0.2, 2.5, 2.6), (-2.2, 1.4, 2.4))],
    F=(-1.7, 1.45, 1.12),
)
NDEDOS = len(ALA["dedos"])
PU, PV = 18, 9
rng_a = random.Random(29)
for s in (-1, 1):
    suf = "_der" if s > 0 else "_izq"
    A = lambda t: P(t[0], t[1], s * t[2])
    S, E, W, F = A(ALA["S"]), A(ALA["E"]), A(ALA["W"]), A(ALA["F"])
    dedos = [(A(m), A(t)) for m, t in ALA["dedos"]]
    hb = [f"ala_brazo{suf}", f"ala_antebrazo{suf}", f"ala_mano{suf}"]
    hd = [[f"dedo{i + 1}a{suf}", f"dedo{i + 1}b{suf}"] for i in range(NDEDOS)]
    nudo = lambda k, th, p, r: r * 0.1 * ruido(p, 5)
    piel = lambda k, th, p: (0.66, 0.58, 0.46)
    G1, G2 = ("cerca", ["pecho", hb[0], hb[1]]), ("cerca", [hb[0], hb[1], hb[2]])
    r1 = lambda k: ((0.42 - 0.14 * k) * (1 + 0.25 * math.exp(-((k - 1) / 0.1) ** 2)),) * 2
    r2 = lambda k: ((0.27 - 0.08 * k) * (1 + 0.35 * math.exp(-((k - 1) / 0.08) ** 2)),) * 2
    cc, ff = tubo([S, S.lerp(E, 0.5) + Vector((0, 0, 0.14)), E], 18, 12, r1, CORTEZA, G1, color=piel, bulto=nudo, tapa0=False, teja=1.2)
    escamas(cc, ff, r1, G1, 0.04, 0.96, lambda r: 0.2 + 0.75 * r, rng_a)
    cc, ff = tubo([E, E.lerp(W, 0.5) + Vector((0, 0, 0.1)), W], 20, 12, r2, CORTEZA, G2, color=piel, bulto=nudo, teja=1.2)
    escamas(cc, ff, r2, G2, 0.03, 0.97, lambda r: 0.16 + 0.8 * r, rng_a)
    # The finger bones (DR-04 «dedos alares»): dark horn, knobbly ochre joints, tapering to a claw.
    ART = (0.2, 0.42, 0.62, 0.82)
    hueso_c = lambda k, th, p: (0.8, 0.6, 0.36) if min(abs(k - c) for c in ART) < 0.022 else (0.5, 0.39, 0.26)
    nudillos = lambda k: 1 + 0.5 * sum(math.exp(-((k - c) / 0.02) ** 2) for c in ART)
    for i, (m, t) in enumerate(dedos):
        R = W if i < 4 else E
        gr = 0.17 if i == 0 else 0.14 if i < 4 else 0.12
        cc, ff = tubo([R, m, t], 44, 8, lambda k: ((gr * (1 - 0.82 * k)) * nudillos(k),) * 2, HOJA, ("cerca", [hb[2] if i < 4 else hb[0]] + hd[i]), color=hueso_c, teja=0.9)
        cuerno([t, t + (t - m).normalized() * 0.25, t + (t - m).normalized() * 0.42 + Vector((0, 0, -0.14))], 0.05, QUERATINA, ("fijo", hd[i][1]), GARRA0, GARRA1, anillo=6, n=8)
        if i == 0:  # the leading edge's thorns, shrinking to the tip
            for q in range(7):
                j = 4 + q * 5
                tam = 0.5 - 0.045 * q
                b = cc[j]
                tt = ff[j][0]
                ar = (Vector((0, -0.75, 0.65)) - tt * Vector((0, -0.75, 0.65)).dot(tt)).normalized()
                cuerno([b, b + ar * tam * 0.5 + tt * tam * 0.2, b + ar * tam * 0.8 + tt * tam * 0.8], 0.1 - 0.008 * q, HOJA, ("cerca", hd[0]), ESPINA0, ESPINA1, anillo=6, n=7)
    # The thumb: a hooked claw on the wrist, forward and up; horns at the wrist and the elbow; thorns along the arm.
    cuerno([W + Vector((0, -0.05, 0.1)), W + Vector((s * 0.1, -0.5, 0.5)), W + Vector((s * 0.12, -0.95, 0.45)), W + Vector((s * 0.1, -1.15, 0.12))], 0.17, HOJA, ("fijo", hb[2]), HUESO0, HUESO1, anillo=9, n=18, bandas=0.14)
    cuerno([W + Vector((0, 0, 0.1)), W + Vector((s * 0.25, -0.15, 0.5)), W + Vector((s * 0.6, 0.0, 0.8))], 0.12, HOJA, ("fijo", hb[2]), HUESO0, HUESO1, anillo=8, n=12)
    cuerno([E + Vector((0, 0, 0.1)), E + Vector((-s * 0.05, -0.2, 0.5)), E + Vector((s * 0.2, -0.15, 0.85))], 0.14, HOJA, ("fijo", hb[1]), HUESO0, HUESO1, anillo=8, n=12)
    for j in range(6):
        a0, b0, h0 = (S, E, hb[0]) if j < 2 else (E, W, hb[1])
        k = (0.4, 0.7, 0.2, 0.4, 0.6, 0.8)[j]
        b, tt = a0.lerp(b0, k) + Vector((0, -0.05, 0.16)), (b0 - a0).normalized()
        cuerno([b, b + Vector((0, -0.12, 0.3)) + tt * 0.08, b + Vector((0, -0.12, 0.45)) + tt * 0.32], 0.11, HOJA, ("fijo", h0), ESPINA0, ESPINA1, anillo=6, n=7)

    def por(ps, u):
        Ls = [(ps[i + 1] - ps[i]).length for i in range(len(ps) - 1)]
        d = u * sum(Ls)
        for i, l in enumerate(Ls):
            if d <= l or i == len(Ls) - 1:
                return ps[i].lerp(ps[i + 1], min(1, d / (l or 1)))
            d -= l
        return ps[-1]

    # The membrane's panels between neighbouring bones; each follows the bones' own curve.
    curva = [catmull([W if i < 4 else E, m, t], 24) for i, (m, t) in enumerate(dedos)]
    brazo = catmull([S, S.lerp(E, 0.5) + Vector((0, 0, 0.14)), E], 8)
    ante = catmull([E, E.lerp(W, 0.5) + Vector((0, 0, 0.1)), W], 8)
    paneles = [(curva[0], curva[1], W, 0.2), (curva[1], curva[2], W, 0.18), (curva[2], curva[3], W, 0.16),
               (ante + curva[3][1:], curva[4], E, 0.15), (curva[4], curva[5], E, 0.13),
               (brazo + curva[5][1:], [S, S.lerp(F, 0.5) + Vector((s * 0.12, 0, 0)), F], S, 0.14)]
    cerca_p = [[hb[2]] + hd[0] + hd[1], [hb[2]] + hd[1] + hd[2], [hb[2]] + hd[2] + hd[3], [hb[1], hb[2]] + hd[3] + hd[4],
               [hb[0]] + hd[4] + hd[5], ["pecho", "vientre", "cadera", hb[0]] + hd[5]]
    for q, (b1, b2, raiz, feston) in enumerate(paneles):
        g = []
        # Worn edge (DR-04 «desgaste natural en bordes»): nicks of their own in each panel, none at the bones.
        mella = [0.0 if j in (0, PV) else rng_a.uniform(0, 0.035) + (rng_a.uniform(0.05, 0.1) if rng_a.random() < 0.22 else 0) for j in range(PV + 1)]
        for i in range(PU + 1):
            u = i / PU
            L1, L2 = por(b1, u), por(b2, u)
            fila = []
            for j in range(PV + 1):
                b = j / PV
                p = L1.lerp(L2, b)
                p = p.lerp(raiz, feston * math.sin(math.pi * b) ** 0.8 * u ** 3 + mella[j] * max(0.0, u - 0.8) / 0.2)
                p = p + Vector((0, 0, -0.28 * math.sin(math.pi * b) * math.sin(math.pi * u)))  # bellied by the air
                tn = 1.0 - 0.28 * max(0.0, u - 0.8) / 0.2 * (0.5 + 0.5 * rng_a.random())
                fila.append(M.vert(p, (tn, tn * 0.96, tn * 0.92), ("cerca", cerca_p[q])))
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
    for i in range(5):
        k = i / 4
        p = a * (1 - k) ** 2 + b * 2 * k * (1 - k) + c * k * k
        cu = cuerda * (1 - k) ** 1.1 + 0.004
        gr = grosor * (1 - k) + 0.003
        col = tuple(x + (y - x) * k ** 1.2 for x, y in zip(c0, c1))
        fila = []
        for j in range(6):
            th = 2 * math.pi * j / 6
            # The section: a lens, its front edge sharp, the back rounder; the chord leans back as it rises.
            fila.append(M.vert(p + t * (math.cos(th) * cu * (0.5 if math.cos(th) < 0 else 0.6)) + sd * (math.sin(th) * gr), col, grupo))
        filas.append(fila)
    uv = lambda x, y: (x / 12 + base.y * 0.31, y / 4 * largo * 0.6 + base.z * 0.3)
    for i in range(4):
        for j in range(6):
            q = [filas[i][j], filas[i][(j + 1) % 6], filas[i + 1][(j + 1) % 6], filas[i + 1][j]]
            M.cara(q, [uv(j, i), uv(j + 1, i), uv(j + 1, i + 1), uv(j, i + 1)], HOJA)


K_COLA = next(i for i, f in enumerate(F_DE_K) if f < -2.6) / (NC - 1)
d = 0.9
n_esp = 0
while d < LARGO_CUERPO * 0.985:
    k = d / LARGO_CUERPO
    f = F_DE_K[round(k * (NC - 1))]
    cola = f < -2.4
    q = max(0.0, (k - K_COLA) / (1 - K_COLA))  # 0 at the tail's root .. 1 at its tip
    # DR-07: 0.80 m the main ones (shoulders, back, the tail's root), 0.45 m the rest, uneven; small at the tail's tip.
    tam = 0.56 + 0.42 * math.exp(-((f - 1.6) / 1.6) ** 2) + 0.3 * math.exp(-((f + 3.0) / 2.0) ** 2)
    tam *= (1 - 0.72 * q ** 1.6) * rng.uniform(0.9, 1.08) * (1.0, 0.75, 0.9, 0.7)[n_esp % 4]
    base, nn, t = en_cuerpo(k, math.pi / 2, 0.0)
    espina(base, nn, t, tam, tam * 0.5, tam * 0.15, ESPINA0, ESPINA1, ESPINA_G)
    for s in (-1, 1):  # the stone plates it grows between
        hoja(base - t * tam * 0.3, t + nn * 0.35 + nn.cross(t) * s * 0.25, nn + nn.cross(t) * s * 0.9, tam * 0.95, tam * 0.4, piedra(rng.random()), ESPINA_G, cup=0.25, alza=0.05)
    if cola and n_esp % 2 == 0:
        # DR-06: a row of thorns along each side of the tail, and a smaller one under it.
        for th, e in ((0.3, 0.8), (math.pi - 0.3, 0.8), (-1.15, 0.95), (math.pi + 1.15, 0.95)):
            b2, n2, t2 = en_cuerpo(k, th, -0.02)
            espina(b2, n2, t2, (0.2 + 0.5 * (1 - q)) * e, tam * 0.4, tam * 0.13, ESPINA0, ESPINA1, ESPINA_G, curva=0.75)
    d += max(0.13, tam * 0.6)
    n_esp += 1

# The armour (DR-07 «capas de armadura»): staggered rows of stone plates lying back over the neck, the torso and the
# tail: the main ones 0.8 m on the flanks, smaller on the neck and down the tail, where they close all round.
d, fila = 0.9, 0
while d < LARGO_CUERPO * 0.985:
    k = d / LARGO_CUERPO
    w, h = rad_cuerpo(k)
    r = (w + h) / 2
    f = F_DE_K[round(k * (NC - 1))]
    largo = 0.16 + 0.56 * r if f < -2.4 else 0.12 + 0.5 * r
    paso_th = largo * 0.56 / r
    abajo = 0.85 if f > -2.4 else math.pi / 2
    th = -abajo + (paso_th / 2 if fila % 2 else 0)
    while th < math.pi + abajo - 0.02:
        if abs(th - math.pi / 2) > 0.1:  # the ridge is the thorns'
            base, nn, t = en_cuerpo(k, th + rng.uniform(-0.05, 0.05) * paso_th, -0.03)
            l = largo * rng.uniform(0.92, 1.14)
            gira = nn.cross(t) * rng.uniform(-0.06, 0.06)
            sn = math.sin(th)
            c = SALVIA if f > 3.2 and sn > 0 and rng.random() < 0.6 else OCRE if rng.random() < 0.08 else PALIDO if sn < -0.4 else piedra(rng.random())
            cae = Vector((0, 0, -0.45 * math.exp(-((sn - 0.35) / 0.5) ** 2))) if f > -2.4 else Vector((0, 0, 0))
            hoja(base, t + nn * 0.2 + gira + cae, nn, l * 1.12, l * rng.uniform(0.4, 0.48), c, ESPINA_G, cup=0.36, alza=0.26)
        th += paso_th
    d += largo * 0.46
    fila += 1

# DR-03: the long plates sweeping back along the upper flank from the shoulder to the haunch, and the shoulders' horns.
for s in (-1, 1):
    for i in range(9):
        k = min(range(NC), key=lambda j: abs(F_DE_K[j] - (2.5 - 0.5 * i))) / (NC - 1)
        for el, l in ((0.95, 1.05), (0.5, 0.95)):
            base, nn, t = en_cuerpo(k, math.pi / 2 - s * (math.pi / 2 - el) , 0.05)
            hoja(base, t + nn * 0.16 + Vector((0, 0, -0.12)), nn, l * rng.uniform(0.88, 1.1), l * 0.27, piedra(rng.random()), ESPINA_G, cup=0.35, alza=0.1)
    for f, el, l, gr in ((2.25, 0.85, 0.95, 0.15), (1.75, 0.6, 0.75, 0.12), (2.7, 1.0, 0.65, 0.11), (-1.1, 0.8, 0.6, 0.11)):
        k = min(range(NC), key=lambda j: abs(F_DE_K[j] - f)) / (NC - 1)
        b, nn, t = en_cuerpo(k, math.pi / 2 - s * (math.pi / 2 - el), 0.0)
        cuerno([b, b + nn * l * 0.5 + t * l * 0.1, b + nn * l * 0.8 + t * l * 0.5], gr, HOJA, ("cerca", ["pecho", "vientre", "cadera"]), ESPINA0, HUESO1, anillo=8, n=10)

# The breastplate (DR-03 «detalles del pecho»): keeled chevrons of stone 2.5 m across, from the throat to the vent, each
# lapping over the next, their points towards the tail, their rims worn to ochre.
d = 0.7
while F_DE_K[min(NC - 1, round(d / LARGO_CUERPO * (NC - 1)))] > -2.5:
    k = d / LARGO_CUERPO
    w, h = rad_cuerpo(k)
    lon = 0.2 + 0.36 * (w + h) / 2
    tono = piedra(rng.random())
    filas = []
    for a, sal, c in ((0.0, -0.01, tuple(x * 0.45 for x in tono)), (0.45, 0.05, tono), (0.88, 0.08, tono), (1.0, 0.035, BORDE)):
        fl = []
        for j in range(9):
            x = (j - 4) / 4
            kk = min(1.0, k + (lon * a + lon * 0.75 * (1 - abs(x)) * (0.35 + 0.65 * a)) / LARGO_CUERPO)
            p, nn, t = en_cuerpo(kk, -math.pi / 2 + x * 0.95, sal * (1.35 - 0.6 * abs(x)))
            fl.append((M.vert(p, c, ESPINA_G), (x * 0.5 * w + d * 0.37, a * lon * 0.6 + d * 0.61)))
        filas.append(fl)
    for i in range(3):
        for j in range(8):
            c4 = (filas[i][j], filas[i][j + 1], filas[i + 1][j + 1], filas[i + 1][j])
            M.cara([v[0] for v in c4], [v[1] for v in c4], HOJA)
    d += lon * 0.72

# ── Armature ─────────────────────────────────────────────────────────────────────────────────────────────────────────
HUESOS = []  # (name, head, tail, parent)


def hueso(n, a, b, padre=None):
    HUESOS.append((n, Vector(a), Vector(b), padre))


hueso("raiz", P(1.0, 1.2), P(1.0, 1.8))
hueso("pecho", P(1.0, 1.2), P(2.7, 1.88), "raiz")
hueso("cuello", P(2.7, 1.88), P(3.8, 2.6), "pecho")
hueso("cuello2", P(3.8, 2.6), P(5.55, 3.45), "cuello")
hueso("cabeza", P(5.55, 3.45), Hs(0.5, -0.28), "cuello2")
hueso("quijada", Hs(-0.5, -0.45), Hs(0.32, -1.05), "cabeza")
for s in (-1, 1):
    hueso("oreja_der" if s > 0 else "oreja_izq", Hs(-0.3, 0.0, s * 0.45), Hs(-0.9, 0.0, s * 1.1), "cabeza")
hueso("vientre", P(1.0, 1.2), P(-1.6, 0.9), "raiz")
hueso("cadera", P(-1.6, 0.9), P(-2.6, 0.68), "vientre")
colap = catmull([P(f, u) for f, u, _, _ in CUERPO[9:]], NCOLA + 1)
for i in range(NCOLA):
    hueso(f"cola{i + 1}", colap[i], colap[i + 1], "cadera" if i == 0 else f"cola{i}")
for nombre, d in PATAS.items():
    for s in (-1, 1):
        suf = "_der" if s > 0 else "_izq"
        pts = pts_pata(d, s)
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
        # The wrist's four fingers; the two struts from the elbow go with the upper arm.
        hueso(f"dedo{i + 1}a{suf}", W if i < 4 else E, A(m), f"ala_mano{suf}" if i < 4 else f"ala_brazo{suf}")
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
    material("corteza", img=img_c, nrm=img_n, rough=0.8),
    material("queratina", rough=0.5),
    material("membrana", img=img_m, rough=0.9, emis_img=img_m, emis_f=0.18, doble=True),  # DR-08: amber leather
    material("hierba", rough=0.9, doble=True),
    material("ojo", rough=0.15),
    material("placa", img=img_p, nrm=img_pn, rough=0.6),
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
# Each eye's anchor turned about the vertical, its outward axis along the gaze (the game's lids lie on it).
for nombre, s in (("ojo-izq", -1), ("ojo-der", 1)):
    pos = PIVOTE_CAB + (OJOS[s] - PIVOTE_CAB) * ESC_CAB
    e = bpy.data.objects.new(nombre, None)
    e.empty_display_size = 0.15
    scene.collection.objects.link(e)
    e.parent = arm
    e.parent_type = "BONE"
    e.parent_bone = "cabeza"
    bpy.context.view_layer.update()
    e.matrix_world = Matrix.Translation(pos - ORIGEN) @ Matrix.Rotation(math.atan2(s * MIRA[s].y, s * MIRA[s].x), 4, "Z")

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
        for i in range(NDEDOS):
            girar(pose[f"dedo{i + 1}a{suf}"], FORWARD, -s * 0.1 * math.sin(ph - 1.3))
        for n in (f"ala_brazo{suf}", f"ala_antebrazo{suf}", f"ala_mano{suf}") + tuple(f"dedo{i + 1}a{suf}" for i in range(NDEDOS)):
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
    export_vertex_color="ACTIVE", export_image_format="JPEG", export_jpeg_quality=80, export_apply=False,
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
        # The legs gathered in flight: the same turns as dragon-sabana.ts `RECOGIDA` (about X, then inwards).
        ARRIBA, ADELANTE = Vector((0, 0, 1)), Vector((0, -1, 0))
        RECOGIDA = {"muslo_del": (-0.03, ADELANTE, -0.72), "canilla_del": (0.62, ARRIBA, -0.06), "pie_del": (2.05, ARRIBA, 0.0),
                    "muslo_tras": (-0.42, ADELANTE, -0.95), "canilla_tras": (0.87, ARRIBA, -0.02), "pie_tras": (2.3, ARRIBA, 0.0)}
        PARTES = {"vuelo": {"cabeza", "cuerpo", "espinas", "patas", "alas"}, "cabeza": {"cabeza"}, "torso": {"cabeza", "cuerpo", "espinas", "patas"},
                  "conjunto": {"cabeza", "cuerpo", "espinas", "patas", "alas"}, "alas": {"alas"}, "patas": {"patas"},
                  "cola": {"cuerpo", "espinas", "patas"}}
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
                "superior": (Z, Y, Hs(-0.7, 0), 3.0, (205, 290), 66), "posterior": (Y, Z, Hs(-0.4, -0.15), 4.0, (260, 290), 100),
                "inferior": (-Z, Y, Hs(-0.7, 0), 3.0, (230, 290), 100),
                "tres-cuartos": ((X * 0.75 - Y * 0.6 + Z * 0.25).normalized(), Z, Hs(-0.5, -0.1), 4.0, (420, 340), 100),
                "ojo": ((X * 0.5 - Y * 0.85 + Z * 0.1).normalized(), Z, Hs(0.15, -0.08, 0.2), 4.0, (150, 120), 100),
            },
            "torso": {  # DR-03: 82 px/m from the side, 75 the others
                "lateral": (X, Z, P(1.15, 0.75), 6.0, (448, 302), 82), "frontal": (-Y, Z, P(1.0, 0.75), 2.6, (295, 302), 75),
                "superior": (Z, -Y, P(0.6, 1.0), 6.0, (300, 315), 75),
                "tres-cuartos": ((X * 0.75 - Y * 0.6 + Z * 0.3).normalized(), Z, P(0.8, 0.6), 9.0, (400, 300), 60),
                "pecho": ((X * 0.25 - Y * 0.8 - Z * 0.45).normalized(), Z, P(1.8, 0.8), 9.0, (300, 300), 75),
            },
            "patas": {  # DR-05, 69 px/m
                "del-lateral": (X, Z, P(2.4, -0.75, 1.3), 1.6, (138, 245), 69), "del-frontal": (-Y, Z, P(2.4, -0.75, 1.2), 3.0, (105, 245), 69),
                "tras-lateral": (X, Z, P(-0.8, -1.2, 1.2), 1.6, (150, 245), 69), "tras-frontal": (-Y, Z, P(-0.8, -1.2, 1.1), 1.5, (110, 245), 69),
                "pie": ((X * 0.6 - Y * 0.7 + Z * 0.35).normalized(), Z, P(3.0, -2.1, 1.3), 1.2, (300, 220), 170),
            },
            "cola": {  # DR-06, 90 px/m
                "lateral": (X, Z, P(-5.9, 0.0), 2.5, (830, 205), 90),
                "tres-cuartos": ((X * 0.7 + Y * 0.3 + Z * 0.5).normalized(), Z, P(-6.0, 0.0), 12.0, (500, 260), 60),
            },
            "vuelo": {
                "lateral": (X, Z, P(-1.4, 1.6), 30.0, (590, 265), 30), "frontal": (-Y, Z, P(0, 1.0), 30.0, (400, 260), 50),
                "abajo": ((X * 0.55 - Y * 0.75 - Z * 0.4).normalized(), Z, P(-0.5, 1.0), 40.0, (600, 400), 45),
                "panza": ((X * 0.5 + Y * 0.3 - Z * 0.8).normalized(), Z, P(-0.5, 0.6), 40.0, (600, 400), 50),
            },
            "conjunto": {  # DR-07's profile (32 px/m) and DR-04's whole wings from above (25 px/m)
                "lateral": (X, Z, P(-1.4, 1.6), 30.0, (590, 265), 30), "superior": (Z, -Y, P(1.2, 1.5), 30.0, (650, 195), 25.3),
                "frontal": (-Y, Z, P(0, 1.8), 30.0, (650, 260), 25.3),
                "abajo": ((X * 0.55 - Y * 0.75 - Z * 0.4).normalized(), Z, P(-0.5, 1.5), 40.0, (600, 400), 25),
                "tres-cuartos": ((X * 0.7 - Y * 0.6 + Z * 0.3).normalized(), Z, P(-0.8, 1.5), 40.0, (600, 400), 25),
            },
        }
        for pz, nombre, (hacia, arriba, centro, hondo, (rx, ry), *esc) in [(pz, n, v) for pz in PIEZA.split(",") for n, v in VPIEZA[pz].items()]:
            mk.vertex_group = "pieza-" + pz
            for hn, (ang, eje2, dentro) in RECOGIDA.items():
                for suf, sg in (("_der", 1), ("_izq", -1)):
                    pb = arm.pose.bones[hn + suf]
                    girar(pb, eje2, sg * dentro if pz == "vuelo" else 0.0)
                    q2 = pb.rotation_quaternion.copy()
                    girar(pb, X, ang if pz == "vuelo" else 0.0)
                    pb.rotation_quaternion = q2 @ pb.rotation_quaternion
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
