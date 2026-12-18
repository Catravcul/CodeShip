# The «Granja Ecológica» (eco-farm), modelled in Blender after Berón's design sheet (docs/design/referencias/granja-ecologica.jpg):
# a 20 x 20 m plot, 12 m to the top of its crystal, with its plan, facades, section and materials.
#
#   blender -b --factory-startup --python tools/blender/granja_ecologica.py -- <out.glb> [<out.blend>] [<renders dir>]
#
# Everything is built from code (no hand edits), like tools/blender/dragon_sabana.py, so it can be rebuilt and tuned:
# - the plot: a stone plinth with rounded corners, lawn, stone paths, a raised stone terrace (1,2 m) at the back;
# - the round main house on the terrace: stone base, wooden posts, arched blue windows, the arched door with its stair,
#   a spiral roof of overlapping green leaves, an upper drum, the stone basin on top with the glowing blue crystal;
# - the barn-greenhouse (the sheet's section): stone walls, wooden arches, glass skin under a giant leaf, two floors
#   inside (barrels, crates and sacks below; the vertical garden's shelves above);
# - the small round pavilion with its umbrella of leaves; the wooden windmill (its rotor «aspas» turns);
# - the fields: wheat, six vegetable rows with drip irrigation, wooden fences; the herb spiral, the produce stall;
# - the water: the pond with lily pads and reeds, the boardwalk, the channel and the overshot water wheel («noria»,
#   turns) fed by its flume; rain barrels, the irrigation tank, compost bins under a solar pergola; trees, shrubs, flowers.
# Textures (wood, organic stone, leaf, grass, soil, water, foliage, solar cells) are drawn here with numpy and packed in
# the .glb. Units: metres; Blender +Z up, the front (the door, the pond) towards -Y; glTF +Y up, the front towards +Z.
# The origin is the plot's centre at lawn level.
import bpy, bmesh, math, os, sys, random
import numpy as np
from mathutils import Vector, Matrix, noise

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_GLB = argv[0] if argv else os.path.abspath("granja-ecologica.glb")
OUT_BLEND = argv[1] if len(argv) > 1 else ""
OUT_RENDERS = argv[2] if len(argv) > 2 else ""
TEX = 512
random.seed(11)
np.random.seed(11)
TAU = 2 * math.pi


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


def voronoi(n, k, seed):
    """Tileable cells: distance to the nearest and second-nearest seed, and the nearest's index."""
    rng = np.random.default_rng(seed)
    pts = rng.random((k, 2))
    yy, xx = np.mgrid[0:n, 0:n] / n
    d1 = np.full((n, n), 9.0)
    d2 = np.full((n, n), 9.0)
    idx = np.zeros((n, n), dtype=int)
    for i, (px, py) in enumerate(pts):
        dx = np.abs(xx - px)
        dx = np.minimum(dx, 1 - dx)
        dy = np.abs(yy - py)
        dy = np.minimum(dy, 1 - dy)
        d = np.sqrt(dx * dx + dy * dy)
        m = d < d1
        d2 = np.where(m, d1, np.minimum(d2, d))
        idx = np.where(m, i, idx)
        d1 = np.where(m, d, d1)
    return d1, d2, idx


def srgb(c):
    return np.array(c, dtype=np.float32) / 255.0


def lerp(a, b, t):
    return a + (b - a) * t[..., None]


def normal_de(alto, k):
    dx = (np.roll(alto, -1, 1) - np.roll(alto, 1, 1)) * k
    dy = (np.roll(alto, -1, 0) - np.roll(alto, 1, 0)) * k
    nrm = np.dstack([-dx, -dy, np.ones_like(dx)])
    nrm /= np.linalg.norm(nrm, axis=2, keepdims=True)
    return nrm * 0.5 + 0.5


def madera_tex():
    """Planks along v: grain streaks, a tone per plank, dark joints and staggered butt joints."""
    n = TEX
    yy, xx = np.mgrid[0:n, 0:n] / n
    tablas = 6
    t = xx * tablas
    idx = np.floor(t).astype(int)
    f = t - idx
    rng = np.random.default_rng(21)
    tono = rng.uniform(0.82, 1.08, tablas)
    offs = rng.uniform(0, 1, tablas)
    veta = pnoise(n, 60, 2.5, 1.2, 22)
    veta2 = pnoise(n, 120, 4, 1.1, 23)
    nudo = pnoise(n, 14, 10, 1.3, 24)
    junta = np.clip(1 - np.minimum(f, 1 - f) / 0.03, 0, 1)
    jy = (yy + offs[idx]) % 0.5
    corte = np.clip(1 - np.minimum(jy, 0.5 - jy) / 0.006, 0, 1)
    base = lerp(srgb((112, 72, 40)), srgb((178, 126, 76)), np.clip(0.5 + 0.45 * veta + 0.25 * veta2, 0, 1))
    base = base * tono[idx][..., None]
    base = lerp(base, srgb((70, 44, 24)), 0.7 * np.clip((nudo - 0.6) * 4, 0, 1))
    oscuro = np.maximum(junta, corte)
    col = lerp(base, srgb((46, 28, 16)), 0.9 * oscuro)
    alto = 1 - oscuro + 0.12 * veta
    return np.clip(col, 0, 1), normal_de(alto, 2.5)


def piedra_tex():
    """Organic stone: rounded cobbles of beige and grey, mortar joints with moss."""
    n = TEX
    k = 34
    d1, d2, idx = voronoi(n, k, 31)
    borde = d2 - d1
    junta = np.clip(1 - borde / 0.016, 0, 1)
    rng = np.random.default_rng(32)
    tono = rng.uniform(0.78, 1.08, k)
    gris = rng.random(k)
    fino = pnoise(n, 70, 70, 1.0, 33)
    man = pnoise(n, 9, 9, 1.2, 34)
    beige = lerp(srgb((168, 150, 118)), srgb((214, 198, 162)), np.clip(0.5 + 0.45 * fino, 0, 1))
    gr = lerp(srgb((136, 134, 126)), srgb((186, 182, 170)), np.clip(0.5 + 0.45 * fino, 0, 1))
    base = lerp(beige, gr, gris[idx] * 0.8) * tono[idx][..., None]
    musgo = np.clip((man - 0.2) * 3, 0, 1)
    base = lerp(base, srgb((104, 126, 64)), 0.35 * musgo)
    col = lerp(base, srgb((74, 70, 56)), 0.85 * junta)
    col = lerp(col, srgb((80, 110, 50)), 0.5 * musgo * junta)
    alto = np.clip(borde * 14, 0, 1) ** 0.5 + 0.08 * fino
    return np.clip(col, 0, 1), normal_de(alto, 3.0)


def hoja_tex():
    """One leaf over its UVs (u across, v along): lighter by the midrib, darker towards the curled rim, its side veins."""
    n = TEX
    v, u = np.mgrid[0:n, 0:n] / n
    d = np.abs(u - 0.5)
    nube = pnoise(n, 6, 6, 1.3, 44)
    fino = pnoise(n, 90, 90, 1.0, 45)
    base = lerp(srgb((150, 198, 80)), srgb((58, 116, 40)), np.clip(d * 1.8 + 0.18 * nube, 0, 1))
    base = base * (0.93 + 0.09 * fino[..., None])
    g = (v * 9 + d * 4.5) % 1
    vena = np.clip(1 - np.minimum(g, 1 - g) / 0.025, 0, 1) * np.clip(1 - d * 1.7, 0, 1) * (d > 0.015)
    nervio = np.clip(1 - d / 0.014, 0, 1)
    base = lerp(base, srgb((188, 214, 112)), 0.55 * vena)
    base = lerp(base, srgb((214, 228, 140)), 0.85 * nervio)
    borde = np.clip((d - 0.42) / 0.08, 0, 1)
    col = lerp(base, srgb((40, 82, 30)), 0.75 * borde)
    alto = 0.35 * vena + 0.6 * nervio - 0.6 * d
    return np.clip(col, 0, 1), normal_de(alto, 2.0)


def cesped_tex():
    n = TEX
    a = pnoise(n, 160, 160, 0.9, 51)
    b = pnoise(n, 10, 10, 1.25, 52)
    c = pnoise(n, 220, 40, 0.9, 53)
    sec = pnoise(n, 7, 7, 1.3, 54)
    col = lerp(srgb((62, 112, 36)), srgb((128, 172, 66)), np.clip(0.5 + 0.35 * a + 0.3 * b, 0, 1))
    col = col * (0.9 + 0.14 * c[..., None])
    col = lerp(col, srgb((170, 168, 92)), 0.35 * np.clip((sec - 0.35) * 3, 0, 1))
    return np.clip(col, 0, 1)


def tierra_tex():
    n = TEX
    d1, d2, idx = voronoi(n, 120, 61)
    a = pnoise(n, 80, 80, 1.0, 62)
    terron = np.clip((d2 - d1) * 25, 0, 1)
    col = lerp(srgb((70, 46, 28)), srgb((122, 86, 56)), np.clip(0.35 + 0.4 * a + 0.35 * terron, 0, 1))
    return np.clip(col, 0, 1)


def agua_tex():
    n = TEX
    a = pnoise(n, 18, 18, 1.2, 71)
    b = pnoise(n, 40, 40, 1.1, 72)
    luz = np.clip(1 - np.abs(b) / 0.06, 0, 1) ** 2
    col = lerp(srgb((24, 96, 128)), srgb((60, 160, 186)), np.clip(0.5 + 0.5 * a, 0, 1))
    col = lerp(col, srgb((190, 236, 240)), 0.45 * luz)
    return np.clip(col, 0, 1), normal_de(a * 0.6 + 0.4 * b, 2.0)


def follaje_tex():
    """Tree crowns and shrubs: many small leaves, each shaded from its middle, dark gaps between."""
    n = TEX
    k = 480
    d1, d2, idx = voronoi(n, k, 81)
    rng = np.random.default_rng(82)
    tono = rng.uniform(0.7, 1.1, k)
    hoja = np.clip((d2 - d1) * 45, 0, 1)
    col = lerp(srgb((30, 66, 26)), srgb((112, 168, 66)), hoja ** 0.7) * tono[idx][..., None]
    return np.clip(col, 0, 1)


def solar_tex():
    n = 256
    yy, xx = np.mgrid[0:n, 0:n] / n
    gx = (xx * 6) % 1
    gy = (yy * 10) % 1
    linea = (np.minimum(gx, 1 - gx) < 0.03) | (np.minimum(gy, 1 - gy) < 0.03)
    a = pnoise(n, 30, 30, 1.0, 91)
    col = lerp(srgb((18, 34, 78)), srgb((44, 74, 140)), np.clip(0.4 + 0.4 * a + 0.4 * yy, 0, 1))
    col = np.where(linea[..., None], srgb((196, 204, 214)), col)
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

MATS = ["madera", "piedra", "hoja", "cesped", "tierra", "agua", "vidrio", "cristal", "gema", "follaje", "trigo",
        "metal", "solar", "lona", "luz", "planta"]
(MADERA, PIEDRA, HOJA, CESPED, TIERRA, AGUA, VIDRIO, CRISTAL, GEMA, FOLLAJE, TRIGO,
 METAL, SOLAR, LONA, LUZ, PLANTA) = range(len(MATS))
# Metres per texture repeat, for the projected UVs.
TILE = {MADERA: 1.6, PIEDRA: 2.4, HOJA: 2.2, CESPED: 4.0, TIERRA: 1.6, AGUA: 5.0, FOLLAJE: 0.8, SOLAR: 1.0}


class Malla:
    def __init__(self, nombre):
        self.nombre = nombre
        self.v, self.f, self.mat, self.col, self.uv, self.liso, self.fija = [], [], [], [], [], [], []

    def add(self, vs, fs, mat, col=(1, 1, 1), liso=False, uvs=None, fija=False):
        b = len(self.v)
        self.v.extend(Vector(v) for v in vs)
        for i, f in enumerate(fs):
            self.f.append([b + j for j in f])
            self.mat.append(mat)
            self.col.append(col)
            self.liso.append(liso)
            self.uv.append(None if uvs is None else uvs[i])
            self.fija.append(fija)


GRANJA = Malla("granja-ecologica")
DEST = [GRANJA]


def dst():
    return DEST[-1]


def var(c, d=0.08):
    k = 1 + random.uniform(-d, d)
    return tuple(min(1.0, max(0.0, x * k)) for x in c)


def marco(o, ex, ey, ez):
    """A 4x4 matrix whose local axes are ex, ey, ez and whose origin is o."""
    return Matrix(((ex[0], ey[0], ez[0], o[0]), (ex[1], ey[1], ez[1], o[1]), (ex[2], ey[2], ez[2], o[2]), (0, 0, 0, 1)))


def caja(c, s, mat, col=(1, 1, 1), rz=0.0, M=None):
    hx, hy, hz = s[0] / 2, s[1] / 2, s[2] / 2
    vs = [(-hx, -hy, -hz), (hx, -hy, -hz), (hx, hy, -hz), (-hx, hy, -hz), (-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz)]
    R = Matrix.Translation(Vector(c)) @ Matrix.Rotation(rz, 4, "Z")
    if M is not None:
        R = M @ R
    vs = [R @ Vector(v) for v in vs]
    fs = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    dst().add(vs, fs, mat, col)


def viga(p0, p1, w, h, mat, col=(1, 1, 1), up=None):
    """A beam of w x h section from p0 to p1 (its h side towards up, default world up)."""
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    L = d.length
    if L < 1e-6:
        return
    d /= L
    u = Vector((0, 0, 1)) if up is None else Vector(up).normalized()
    if abs(d.dot(u)) > 0.97:
        u = Vector((1, 0, 0)) if abs(d.x) < 0.9 else Vector((0, 1, 0))
    s = u.cross(d).normalized()
    u = d.cross(s).normalized()
    caja((0, 0, L / 2), (w, h, L), mat, col, M=marco(p0, s, u, d))


def lathe(perfil, n, mat, col=(1, 1, 1), M=None, liso=True, c=(0, 0, 0), ruido=0.0, seed=0):
    """Revolves the profile [(r, z)] about the local Z axis at c; closed with caps where it ends off the axis."""
    P = len(perfil)
    vs = []
    for i in range(n):
        a = TAU * i / n
        ca, sa = math.cos(a), math.sin(a)
        for k, (r, z) in enumerate(perfil):
            rr = r
            if ruido and r > 0:
                rr = r * (1 + ruido * noise.noise(Vector((ca * 2 + seed, sa * 2, z * 1.3))))
            vs.append(Vector((c[0] + rr * ca, c[1] + rr * sa, c[2] + z)))
    if M is not None:
        vs = [M @ v for v in vs]
    fs = []
    for i in range(n):
        i2 = (i + 1) % n
        for k in range(P - 1):
            a, b = i * P + k, i2 * P + k
            if perfil[k][0] == 0:
                fs.append((a, b + 1, a + 1))
            elif perfil[k + 1][0] == 0:
                fs.append((a, b, a + 1))
            else:
                fs.append((a, b, b + 1, a + 1))
    cerrado = tuple(perfil[0]) == tuple(perfil[-1])
    if perfil[0][0] > 0 and not cerrado:
        fs.append(tuple(i * P for i in reversed(range(n))))
    if perfil[-1][0] > 0 and not cerrado:
        fs.append(tuple(i * P + P - 1 for i in range(n)))
    dst().add(vs, fs, mat, col, liso=liso)


def cilindro(c, z0, z1, r0, r1, n, mat, col=(1, 1, 1), liso=True, M=None):
    lathe([(r0, z0), (r1, z1)], n, mat, col, M=M, liso=liso, c=(c[0], c[1], 0))


def anillo(c, z0, z1, ri, re, n, mat, col=(1, 1, 1), liso=True):
    lathe([(ri, z0), (re, z0), (re, z1), (ri, z1), (ri, z0)], n, mat, col, liso=liso, c=(c[0], c[1], 0))


def esfera(c, r, mat, col=(1, 1, 1), nu=10, nv=7, ruido=0.0, seed=0, liso=True):
    rx, ry, rz = (r, r, r) if isinstance(r, (int, float)) else r
    vs = []
    for j in range(nv + 1):
        t = math.pi * j / nv
        for i in range(nu):
            a = TAU * i / nu
            p = Vector((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), -math.cos(t)))
            k = 1 + (ruido * noise.noise(p * 1.7 + Vector((seed, seed * 0.7, 0))) if ruido else 0)
            vs.append(Vector((c[0] + rx * p.x * k, c[1] + ry * p.y * k, c[2] + rz * p.z * k)))
    fs = []
    for j in range(nv):
        for i in range(nu):
            i2 = (i + 1) % nu
            a, b, cc, d = j * nu + i, j * nu + i2, (j + 1) * nu + i2, (j + 1) * nu + i
            if j == 0:
                fs.append((a, cc, d))
            elif j == nv - 1:
                fs.append((a, b, d))
            else:
                fs.append((a, b, cc, d))
    dst().add(vs, fs, mat, col, liso=liso)


def prisma(poly, z0, z1, mat, mat_tapa=None, col=(1, 1, 1), M=None, col_tapa=None):
    """The polygon (CCW in local XY) extruded from z0 to z1 along local Z."""
    n = len(poly)
    vs = [Vector((x, y, z0)) for x, y in poly] + [Vector((x, y, z1)) for x, y in poly]
    if M is not None:
        vs = [M @ v for v in vs]
    lados = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    dst().add(vs, lados, mat, col)
    b = len(dst().v) - 2 * n
    tapas = [tuple(b + n + i for i in range(n)), tuple(b + i for i in reversed(range(n)))]
    m = mat if mat_tapa is None else mat_tapa
    for f in tapas:
        dst().f.append(list(f))
        dst().mat.append(m)
        dst().col.append(col if col_tapa is None else col_tapa)
        dst().liso.append(False)
        dst().uv.append(None)
        dst().fija.append(False)


def plano(poly, z, mat, col=(1, 1, 1)):
    """A flat face (water, glass) facing up: kept as it is (not part of a closed solid)."""
    dst().add([Vector((x, y, z)) for x, y in poly], [tuple(range(len(poly)))], mat, col, fija=True)


def rrect(x0, x1, y0, y1, r, n=6):
    pts = []
    for cx, cy, a0 in ((x1 - r, y0 + r, -math.pi / 2), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, math.pi / 2), (x0 + r, y0 + r, math.pi)):
        for i in range(n + 1):
            a = a0 + (math.pi / 2) * i / n
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def mancha(cx, cy, rx, ry, n=28, amp=0.18, seed=0):
    pts = []
    for i in range(n):
        a = TAU * i / n
        k = 1 + amp * noise.noise(Vector((math.cos(a) * 1.5 + seed, math.sin(a) * 1.5, 0.3)))
        pts.append((cx + rx * k * math.cos(a), cy + ry * k * math.sin(a)))
    return pts


def lamina(pts, anchos, grosor, comba, mat, col=(1, 1, 1), cruz=7, tile=2.2, rib=None):
    """A curved slab along the centreline pts: half-width anchos[i], its middle raised by comba*width (a leaf)."""
    n = len(pts)
    pts = [Vector(p) for p in pts]
    Z = Vector((0, 0, 1))
    top, bot, uvs_t = [], [], []
    largo = 0.0
    for i in range(n):
        T = (pts[min(n - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
        S = T.cross(Z)
        if S.length < 1e-4:
            S = Vector((1, 0, 0))
        S.normalize()
        U = S.cross(T).normalized()
        if i:
            largo += (pts[i] - pts[i - 1]).length
        w = anchos[i]
        for j in range(cruz):
            x = -1 + 2 * j / (cruz - 1)
            p = pts[i] + S * (w * x) + U * (comba * w * (1 - x * x))
            top.append(p)
            bot.append(p - U * grosor)
            uvs_t.append(((x + 1) / 2, i / (n - 1)))
    t = lambda i, j: i * cruz + j
    b = lambda i, j: n * cruz + i * cruz + j
    fs, uvs = [], []
    for i in range(n - 1):
        for j in range(cruz - 1):
            q = (t(i, j), t(i, j + 1), t(i + 1, j + 1), t(i + 1, j))
            fs.append(q)
            uvs.append([uvs_t[k] for k in q])
            q = (b(i, j), b(i + 1, j), b(i + 1, j + 1), b(i, j + 1))
            fs.append(q)
            uvs.append([uvs_t[k - n * cruz] for k in q])
    for i in range(n - 1):
        for j, sgn in ((0, 1), (cruz - 1, -1)):
            q = (t(i, j), t(i + 1, j), b(i + 1, j), b(i, j)) if sgn > 0 else (t(i, j), b(i, j), b(i + 1, j), t(i + 1, j))
            fs.append(q)
            uvs.append(None)
    for i, sgn in ((0, 1), (n - 1, -1)):
        for j in range(cruz - 1):
            q = (t(i, j), b(i, j), b(i, j + 1), t(i, j + 1)) if sgn > 0 else (t(i, j), t(i, j + 1), b(i, j + 1), b(i, j))
            fs.append(q)
            uvs.append(None)
    dst().add(top + bot, fs, mat, col, liso=True, uvs=uvs)
    if rib:
        # The midrib, standing a little over the leaf's top.
        prev = None
        for i in range(n):
            T = (pts[min(n - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
            S = T.cross(Z)
            S = S.normalized() if S.length > 1e-4 else Vector((1, 0, 0))
            U = S.cross(T).normalized()
            p = pts[i] + U * (comba * anchos[i] + 0.02)
            if prev is not None and i < n - 1:
                viga(prev, p, rib, rib * 0.6, mat, (0.98, 1.0, 0.7), up=U)
            prev = p


# ── Where things are (plan, Blender metres: +x east, +y north/back, z up; the lawn at z 0) ─────────────────────────

TERRAZA = 1.2  # the raised stone terrace at the back
CASA = Vector((-1.0, 4.2))  # the round main house
R_CASA = 4.2
R_TERRAZA = 5.6  # its round terrace's stone wall
PAB = Vector((6.4, 6.2))  # the round pavilion
R_PAB = 2.5
GRANERO = (-9.4, -5.4, 2.8, 9.4)  # the barn-greenhouse (x0, x1, y0, y1)
MOLINO = Vector((2.9, 8.6))  # the windmill's tower
NORIA = Vector((-8.4, 0.6))  # the water wheel's hub (x, y); hub height below
NORIA_Z = 1.1
R_NORIA = 1.4
PLAZA = Vector((-1.0, -5.4))
ESTANQUE = (-6.2, -6.9, 3.0, 2.3)  # the pond (cx, cy, rx, ry)
TRIGO_R = (4.3, 9.3, -2.3, 1.8)
HUERTA_R = (4.3, 9.3, -9.2, -3.8)
ESPIRAL = Vector((-3.8, -2.6))
OCUP = []  # (kind, data) for the scatter of shrubs and flowers: rectangles and circles taken


def ocupa_rect(x0, x1, y0, y1):
    OCUP.append(("r", (x0, x1, y0, y1)))


def ocupa_circ(c, r):
    OCUP.append(("c", (c[0], c[1], r)))


def libre(x, y, m=0.3):
    for k, d in OCUP:
        if k == "r":
            if d[0] - m < x < d[1] + m and d[2] - m < y < d[3] + m:
                return False
        elif math.hypot(x - d[0], y - d[1]) < d[2] + m:
            return False
    return abs(x) < 9.5 and abs(y) < 9.5


C_MAD = (1.0, 1.0, 1.0)
C_MAD_OSC = (0.62, 0.55, 0.5)
C_MAD_CLARA = (1.0, 0.96, 0.86)
C_PIEDRA = (1.0, 1.0, 1.0)
C_HOJAS = [(1.0, 1.0, 1.0), (0.88, 0.98, 0.82), (0.96, 1.0, 0.9), (0.82, 0.92, 0.8), (1.0, 0.97, 0.86)]

# ── The plot: plinth, lawn, paths ────────────────────────────────────────────────────────────────────────────────────
prisma(rrect(-10, 10, -10, 10, 1.6), -0.8, 0.0, PIEDRA, CESPED, C_PIEDRA)
# A rim of rounded stones along the plinth's edge.
borde = rrect(-9.9, 9.9, -9.9, 9.9, 1.5, 8)
for i in range(len(borde)):
    a, b = Vector((*borde[i], 0)), Vector((*borde[(i + 1) % len(borde)], 0))
    L = (b - a).length
    for k in range(max(1, int(L / 0.55))):
        p = a.lerp(b, (k + 0.5) / max(1, int(L / 0.55)))
        esfera((p.x, p.y, 0.02), (0.3, 0.26, 0.14), PIEDRA, var(C_PIEDRA, 0.12), nu=7, nv=4, ruido=0.2, seed=i + k)


def losa(x0, x1, y0, y1, z=0.0, h=0.05, mat=PIEDRA, col=C_PIEDRA):
    caja(((x0 + x1) / 2, (y0 + y1) / 2, z + h / 2), (x1 - x0, y1 - y0, h), mat, col)


# Stone paths: the main one from the front edge to the plaza, the plaza to the stair, east to the fields.
losa(-1.9, -0.1, -9.95, -7.2)
losa(-1.9, -0.1, -3.7, -1.0)
losa(-0.1, 9.6, -3.6, -2.6)
ocupa_rect(-1.9, -0.1, -9.95, -1.0)
ocupa_rect(-0.1, 9.6, -3.6, -2.6)
# Stepping stones from the plaza to the herb spiral and the pond's edge.
for i, (x, y) in enumerate([(-2.6, -4.5), (-3.2, -3.9), (-2.9, -5.9), (-3.6, -6.4)]):
    cilindro((x, y), 0.0, 0.06, 0.32, 0.3, 9, PIEDRA, var(C_PIEDRA), liso=False)

# ── The plaza: a rosette of stone with wooden spokes, the well and its little roof, benches ──────────────────────────
cilindro(PLAZA, 0.0, 0.06, 2.1, 2.1, 40, PIEDRA, (0.95, 0.93, 0.88), liso=False)
anillo(PLAZA, 0.0, 0.08, 1.95, 2.15, 40, PIEDRA, (0.8, 0.78, 0.74))
for i in range(12):
    a = TAU * i / 12
    viga((PLAZA.x + 0.75 * math.cos(a), PLAZA.y + 0.75 * math.sin(a), 0.07), (PLAZA.x + 1.95 * math.cos(a), PLAZA.y + 1.95 * math.sin(a), 0.07), 0.09, 0.03, MADERA, C_MAD_OSC)
anillo(PLAZA, 0.0, 0.62, 0.42, 0.62, 18, PIEDRA, C_PIEDRA)
cilindro(PLAZA, 0.0, 0.48, 0.42, 0.42, 18, AGUA)
for s in (-1, 1):
    viga((PLAZA.x + s * 0.55, PLAZA.y, 0.6), (PLAZA.x + s * 0.55, PLAZA.y, 1.9), 0.1, 0.1, MADERA, C_MAD)
viga((PLAZA.x - 0.7, PLAZA.y, 1.75), (PLAZA.x + 0.7, PLAZA.y, 1.75), 0.08, 0.08, MADERA, C_MAD)
for s in (-1, 1):
    # The two roof boards, tilted to the ridge.
    o = Vector((PLAZA.x, PLAZA.y + s * 0.33, 1.98))
    R = Matrix.Translation(o) @ Matrix.Rotation(-s * 0.55, 4, "X")
    caja((0, 0, 0), (1.6, 0.78, 0.06), HOJA, C_HOJAS[2], M=R)
viga((PLAZA.x, PLAZA.y, 1.4), (PLAZA.x, PLAZA.y, 1.75), 0.02, 0.02, METAL, (0.3, 0.3, 0.3))
cilindro((PLAZA.x, PLAZA.y), 1.1, 1.4, 0.12, 0.13, 10, MADERA, C_MAD_OSC)
for a in (0.6, 2.2, 3.9):
    c = Vector((PLAZA.x + 1.55 * math.cos(a), PLAZA.y + 1.55 * math.sin(a)))
    t = Vector((-math.sin(a), math.cos(a), 0))
    caja((c.x, c.y, 0.42), (1.2, 0.38, 0.07), MADERA, C_MAD, rz=a + math.pi / 2)
    for s in (-1, 1):
        p = Vector((c.x, c.y, 0)) + t * (s * 0.45)
        caja((p.x, p.y, 0.21), (0.32, 0.1, 0.4), PIEDRA, C_PIEDRA, rz=a)
ocupa_circ(PLAZA, 2.2)

# ── The terrace at the back: a rectangle across the plot and the round one of the house ─────────────────────────────
prisma(rrect(-9.7, 9.7, 2.4, 9.7, 1.2), -0.6, TERRAZA, PIEDRA, CESPED, C_PIEDRA)
prisma([(CASA.x + R_TERRAZA * math.cos(TAU * i / 48), CASA.y + R_TERRAZA * math.sin(TAU * i / 48)) for i in range(48)], -0.6, TERRAZA + 0.01, PIEDRA, PIEDRA, C_PIEDRA, col_tapa=(0.92, 0.9, 0.84))
ocupa_rect(-9.7, 9.7, 2.2, 9.7)
ocupa_circ(CASA, R_TERRAZA + 0.1)
# The wall's coping of rounded stones along the round terrace's front.
for i in range(70):
    a = -math.pi + math.pi * (i + 0.5) / 70
    if abs(a + math.pi / 2) < 0.2:
        continue
    p = CASA + Vector((math.cos(a), math.sin(a))) * (R_TERRAZA - 0.05)
    if p.y < 2.5:
        esfera((p.x, p.y, TERRAZA), (0.22, 0.22, 0.1), PIEDRA, var(C_PIEDRA, 0.1), nu=6, nv=3, ruido=0.25, seed=i)

# The main stair from the plaza up to the house: six steps of 0.2 m, with wooden rails.
ESC_X0, ESC_X1 = -2.2, 0.2
y_frente = CASA.y - R_TERRAZA
for k in range(6):
    y0 = y_frente - 0.36 * (6 - k)
    caja(((ESC_X0 + ESC_X1) / 2, (y0 + y_frente + 0.4) / 2, (0.2 * (k + 1) - 0.1) / 2), (ESC_X1 - ESC_X0, y_frente + 0.4 - y0, 0.2 * (k + 1) + 0.1), PIEDRA, var((0.95, 0.93, 0.88), 0.04))
for x in (ESC_X0 - 0.06, ESC_X1 + 0.06):
    pts = [(x, y_frente - 2.16, 0.0), (x, y_frente - 1.08, 0.6), (x, y_frente, 1.2)]
    for (xa, ya, za) in pts:
        viga((xa, ya, za), (xa, ya, za + 0.95), 0.09, 0.09, MADERA, C_MAD)
    viga((x, y_frente - 2.16, 0.9), (x, y_frente + 0.2, 2.15), 0.07, 0.09, MADERA, C_MAD)
ocupa_rect(ESC_X0 - 0.2, ESC_X1 + 0.2, y_frente - 2.3, y_frente)


def valla(pts, alto=1.0, paso=1.2, col=C_MAD, z=0.0, cerrar=False):
    """A post-and-rail wooden fence through pts."""
    tramos = list(zip(pts, pts[1:] + ([pts[0]] if cerrar else [])))
    for a, b in tramos:
        a, b = Vector((a[0], a[1], z)), Vector((b[0], b[1], z))
        L = (b - a).length
        n = max(1, round(L / paso))
        for i in range(n + 1):
            p = a.lerp(b, i / n)
            viga(p, p + Vector((0, 0, alto)), 0.1, 0.1, MADERA, var(col, 0.06))
        for h in (alto * 0.45, alto * 0.9):
            viga(a + Vector((0, 0, h)), b + Vector((0, 0, h)), 0.05, 0.09, MADERA, var(col, 0.06))


# The terrace's railings: along the round wall's front (a gap for the stair) and the straight wall's two ends.
arco = []
for i in range(41):
    a = -math.pi + 0.33 + (math.pi - 0.66) * i / 40
    arco.append((a, (CASA.x + (R_TERRAZA - 0.25) * math.cos(a), CASA.y + (R_TERRAZA - 0.25) * math.sin(a))))
valla([p for a, p in arco if a < -math.pi / 2 - 0.24], 0.9, 1.1, z=TERRAZA)
valla([p for a, p in arco if a > -math.pi / 2 + 0.24], 0.9, 1.1, z=TERRAZA)
valla([(-9.5, 2.6), (-6.4, 2.6)], 0.9, 1.0, z=TERRAZA)
valla([(4.4, 2.6), (9.5, 2.6)], 0.9, 1.0, z=TERRAZA)

# ── The round main house ─────────────────────────────────────────────────────────────────────────────────────────────
Z0 = TERRAZA
cilindro(CASA, Z0, Z0 + 0.6, R_CASA + 0.15, R_CASA + 0.12, 48, PIEDRA, C_PIEDRA)
cilindro(CASA, Z0 + 0.6, Z0 + 3.8, R_CASA - 0.15, R_CASA - 0.15, 48, MADERA, C_MAD_CLARA)
BAHIAS = 16
PUERTA_A = -math.pi / 2  # the door faces the front (-y)


def ventana_arco(c, a, r, z0, ancho, alto_rect, grosor=0.06, mat=CRISTAL, marco_col=C_MAD_OSC, cruz=True):
    """An arched window flat on a round wall at angle a and radius r: its glass, its frame and its glazing bars."""
    n = Vector((math.cos(a), math.sin(a), 0))
    t = Vector((-math.sin(a), math.cos(a), 0))
    o = Vector((c[0], c[1], z0)) + n * r
    M = marco(o, t, Vector((0, 0, 1)), n)
    w = ancho / 2
    poly = [(-w, 0), (w, 0), (w, alto_rect)] + [(w * math.cos(math.pi * i / 10), alto_rect + w * math.sin(math.pi * i / 10)) for i in range(1, 10)] + [(-w, alto_rect)]
    prisma(poly, 0, grosor, mat, col=(1, 1, 1), M=M)
    # Frame: along the polygon's edge, standing proud of the glass.
    pts = poly + [poly[0]]
    for p, q in zip(pts, pts[1:]):
        P0 = M @ Vector((p[0], p[1], grosor + 0.03))
        P1 = M @ Vector((q[0], q[1], grosor + 0.03))
        viga(P0, P1, 0.08, 0.08, MADERA, marco_col, up=n)
    if cruz:
        viga(M @ Vector((0, 0, grosor + 0.02)), M @ Vector((0, alto_rect + w, grosor + 0.02)), 0.05, 0.05, MADERA, marco_col, up=n)
        viga(M @ Vector((-w, alto_rect * 0.55, grosor + 0.02)), M @ Vector((w, alto_rect * 0.55, grosor + 0.02)), 0.05, 0.05, MADERA, marco_col, up=n)


for i in range(BAHIAS):
    a0 = PUERTA_A + TAU * (i + 0.5) / BAHIAS
    p = CASA + Vector((math.cos(a0), math.sin(a0))) * (R_CASA - 0.05)
    viga((p.x, p.y, Z0 + 0.55), (p.x, p.y, Z0 + 3.85), 0.24, 0.24, MADERA, var(C_MAD, 0.05))
    a = PUERTA_A + TAU * i / BAHIAS
    if i == 0:
        continue
    ventana_arco(CASA, a, R_CASA - 0.12, Z0 + 0.85, 1.05, 1.75)
# The arched door, its stone surround, its lanterns.
n_p = Vector((math.cos(PUERTA_A), math.sin(PUERTA_A), 0))
t_p = Vector((-math.sin(PUERTA_A), math.cos(PUERTA_A), 0))
o_p = Vector((CASA.x, CASA.y, Z0 + 0.02)) + n_p * (R_CASA - 0.12)
Mp = marco(o_p, t_p, Vector((0, 0, 1)), n_p)
w = 0.72
puerta = [(-w, 0), (w, 0), (w, 1.9)] + [(w * math.cos(math.pi * i / 12), 1.9 + w * math.sin(math.pi * i / 12)) for i in range(1, 12)] + [(-w, 1.9)]
prisma(puerta, 0, 0.12, MADERA, col=C_MAD_OSC, M=Mp)
for k in range(-3, 4):
    x = k * 0.2
    top = 1.9 + math.sqrt(max(0, w * w - x * x))
    viga(Mp @ Vector((x, 0.05, 0.14)), Mp @ Vector((x, top - 0.05, 0.14)), 0.03, 0.02, MADERA, (0.4, 0.33, 0.28), up=n_p)
esfera(Mp @ Vector((0.42, 1.1, 0.2)), 0.06, METAL, (0.75, 0.6, 0.3), nu=6, nv=4)
for i in range(13):
    a = math.pi * i / 12
    p = Vector(((w + 0.18) * math.cos(a), 1.9 + (w + 0.18) * math.sin(a), 0.18))
    caja(Mp @ p, (0.3, 0.3, 0.3), PIEDRA, var(C_PIEDRA, 0.08), rz=PUERTA_A + a)
for s in (-1, 1):
    for k in range(5):
        caja(Mp @ Vector((s * (w + 0.18), 0.2 + 0.38 * k, 0.18)), (0.32, 0.36, 0.3), PIEDRA, var(C_PIEDRA, 0.08), rz=PUERTA_A)
    q = Mp @ Vector((s * (w + 0.55), 2.1, 0.3))
    viga(Mp @ Vector((s * (w + 0.4), 2.25, 0.1)), q + Vector((0, 0, 0.15)), 0.04, 0.04, METAL, (0.25, 0.25, 0.25))
    caja(q, (0.18, 0.18, 0.26), LUZ, (1, 1, 1), rz=PUERTA_A)
    caja(q + Vector((0, 0, 0.16)), (0.24, 0.24, 0.05), METAL, (0.25, 0.25, 0.25), rz=PUERTA_A)
# Doorstep and the wooden eave ring.
caja(o_p + n_p * 0.45 + Vector((0, 0, -0.01)), (1.9, 0.6, 0.06), PIEDRA, (0.9, 0.88, 0.82))
anillo(CASA, Z0 + 3.75, Z0 + 3.98, R_CASA - 0.25, R_CASA + 0.35, 48, MADERA, C_MAD_OSC)

# The roof: a spiral of overlapping leaves rising to the upper drum, over a dark cone that closes it.
Z_ALERO = Z0 + 3.95
lathe([(R_CASA + 0.2, Z_ALERO - 0.02), (2.0, Z_ALERO + 1.6), (0.0, Z_ALERO + 1.7)], 40, HOJA, (0.55, 0.62, 0.5), c=(CASA.x, CASA.y, 0))


def petalos(c, n, r_out, r_in, z_out, z_in, barrido, ancho, fase=0.0, levanta=0.4, seg=14, grosor=0.14, rib=0.07):
    for k in range(n):
        th0 = fase + k * TAU / n
        pts, anchos = [], []
        for i in range(seg):
            s = i / (seg - 1)
            r = r_out - (r_out - r_in) * s ** 0.85
            th = th0 + barrido * s
            z = z_out + (z_in - z_out) * s ** 0.75 + levanta * max(0.0, 1 - s / 0.16) ** 2 - 0.12 * math.sin(math.pi * s)
            # Each leaf sits a little over the one before it (the spiral climbs).
            z += 0.06 * k / n
            pts.append(Vector((c[0] + r * math.cos(th), c[1] + r * math.sin(th), z)))
            anchos.append(max(0.04, ancho * math.sin(math.pi * (0.05 + 0.9 * s)) ** 0.55 * (1 - 0.45 * s)))
        lamina(pts, anchos, grosor, 0.2, HOJA, C_HOJAS[k % len(C_HOJAS)], cruz=7, rib=rib)


petalos(CASA, 9, R_CASA + 0.9, 1.7, Z_ALERO - 0.1, Z_ALERO + 2.2, 1.25, 1.75, fase=0.3)
# The upper drum with its small round windows, the second ring of leaves, the stone basin and the crystal.
Z1 = Z_ALERO + 1.9
cilindro(CASA, Z1 - 0.4, Z1 + 1.3, 2.0, 2.0, 32, MADERA, C_MAD_CLARA)
for i in range(10):
    a = TAU * (i + 0.5) / 10
    p = CASA + Vector((math.cos(a), math.sin(a))) * 2.0
    viga((p.x, p.y, Z1 - 0.3), (p.x, p.y, Z1 + 1.3), 0.14, 0.14, MADERA, C_MAD)
    ventana_arco(CASA, TAU * i / 10, 1.96, Z1 + 0.25, 0.6, 0.45, cruz=False)
anillo(CASA, Z1 + 1.25, Z1 + 1.42, 1.7, 2.3, 32, MADERA, C_MAD_OSC)
petalos(CASA, 7, 3.0, 1.9, Z1 + 1.3, Z1 + 1.8, 0.9, 0.9, fase=1.1, levanta=0.3, seg=10, grosor=0.1, rib=0.05)
ZB = Z1 + 1.45
lathe([(0.0, ZB), (2.15, ZB), (2.15, ZB + 0.55), (1.92, ZB + 0.55), (1.92, ZB + 0.3), (0.0, ZB + 0.3)], 36, PIEDRA, C_PIEDRA, c=(CASA.x, CASA.y, 0))
for i in range(22):
    a = TAU * i / 22
    esfera((CASA.x + 2.05 * math.cos(a), CASA.y + 2.05 * math.sin(a), ZB + 0.55), (0.2, 0.2, 0.1), PIEDRA, var(C_PIEDRA, 0.1), nu=6, nv=3, ruido=0.2, seed=i * 3)
cilindro(CASA, ZB + 0.3, ZB + 0.45, 1.92, 1.92, 36, AGUA, liso=False)
# The crystal: a long six-sided bipyramid glowing blue, with smaller ones round it and a glowing ring.
ZG = ZB + 0.45
GEMA_TOP = 12.0


def cristal(base, alto, r, giro=0.0, tilt=(0.0, 0.0), lados=6):
    Mt = Matrix.Translation(Vector(base)) @ Matrix.Rotation(tilt[0], 4, "X") @ Matrix.Rotation(tilt[1], 4, "Y")
    zm = alto * 0.28
    vs = [Vector((0, 0, 0))]
    for i in range(lados):
        a = giro + TAU * i / lados
        vs.append(Vector((r * math.cos(a), r * math.sin(a), zm)))
    for i in range(lados):
        a = giro + TAU * i / lados + 0.15
        vs.append(Vector((r * 0.86 * math.cos(a), r * 0.86 * math.sin(a), alto * 0.78)))
    vs.append(Vector((0, 0, alto)))
    vs = [Mt @ v for v in vs]
    fs = []
    for i in range(lados):
        j = (i + 1) % lados
        fs.append((0, 1 + j, 1 + i))
        fs.append((1 + i, 1 + j, 1 + lados + j, 1 + lados + i))
        fs.append((1 + lados + i, 1 + lados + j, 1 + 2 * lados))
    dst().add(vs, fs, GEMA, (1, 1, 1))


cristal((CASA.x, CASA.y, ZG - 0.2), GEMA_TOP - ZG + 0.2, 0.55, giro=0.2)
for i, (a, h, r) in enumerate([(0.4, 1.4, 0.22), (2.0, 1.1, 0.18), (3.3, 1.6, 0.24), (4.6, 1.0, 0.16), (5.6, 1.25, 0.2)]):
    p = CASA + Vector((math.cos(a), math.sin(a))) * 0.95
    cristal((p.x, p.y, ZG - 0.15), h, r, giro=a, tilt=(0.3 * math.sin(a), -0.3 * math.cos(a)))
anillo(CASA, ZG - 0.05, ZG + 0.02, 1.25, 1.4, 32, GEMA, liso=False)

# ── The barn-greenhouse (the section): stone walls, wooden arches, a glass skin under a giant leaf ───────────────────
gx0, gx1, gy0, gy1 = GRANERO
GX = (gx0 + gx1) / 2
GA = (gx1 - gx0) / 2
GZ = TERRAZA + 1.0  # top of its stone walls
GH = 4.9  # the arch's rise over them
ocupa_rect(gx0 - 0.3, gx1 + 0.3, gy0 - 0.3, gy1 + 0.3)


def arco_granero(n=16):
    return [(GX + GA * math.cos(math.pi * i / n), GZ + GH * math.sin(math.pi * i / n) ** 0.8) for i in range(n + 1)]


ARCO = arco_granero()
# Stone walls on its two long sides and its back; at the front, the wall each side of the door.
for (x0, x1, y0, y1) in ((gx0 - 0.15, gx0 + 0.25, gy0, gy1), (gx1 - 0.25, gx1 + 0.15, gy0, gy1), (gx0 - 0.15, gx1 + 0.15, gy1 - 0.3, gy1 + 0.1),
                         (gx0 - 0.15, GX - 0.85, gy0 - 0.1, gy0 + 0.3), (GX + 0.85, gx1 + 0.15, gy0 - 0.1, gy0 + 0.3)):
    caja(((x0 + x1) / 2, (y0 + y1) / 2, (TERRAZA + GZ) / 2), (x1 - x0, y1 - y0, GZ - TERRAZA), PIEDRA, C_PIEDRA)
losa(gx0 + 0.25, gx1 - 0.25, gy0 + 0.3, gy1 - 0.3, TERRAZA, 0.04, MADERA, C_MAD_OSC)
# The arches every 1.1 m and the purlins along.
ys = [gy0 + (gy1 - gy0) * i / 6 for i in range(7)]
for y in ys:
    for (x0, z0), (x1, z1) in zip(ARCO, ARCO[1:]):
        viga((x0, y, z0), (x1, y, z1), 0.18, 0.22, MADERA, C_MAD, up=(0, 1, 0))
for k in (1, 3, 5, 8, 11, 13, 15):
    x, z = ARCO[k]
    viga((x, gy0 - 0.05, z), (x, gy1 + 0.05, z), 0.12, 0.12, MADERA, C_MAD_OSC)
# The glass: the curved skin along its length and the two gable ends.
for (x0, z0), (x1, z1) in zip(ARCO, ARCO[1:]):
    dst().add([Vector((x0, gy0, z0)), Vector((x1, gy0, z1)), Vector((x1, gy1, z1)), Vector((x0, gy1, z0))], [(0, 1, 2, 3)], VIDRIO, fija=True)
for y in (gy0 + 0.02, gy1 - 0.02):
    dst().add([Vector((x, y, z)) for x, z in ARCO], [tuple(range(len(ARCO)))], VIDRIO, fija=True)
# The front's double door and the glazing bars of the gable.
for s in (-1, 1):
    caja((GX + s * 0.4, gy0 - 0.02, TERRAZA + 1.15), (0.78, 0.1, 2.3), MADERA, C_MAD_OSC)
    for k in range(3):
        viga((GX + s * (0.12 + 0.25 * k), gy0 - 0.08, TERRAZA + 0.1), (GX + s * (0.12 + 0.25 * k), gy0 - 0.08, TERRAZA + 2.2), 0.03, 0.02, MADERA, (0.4, 0.33, 0.28))
viga((GX - 0.9, gy0 - 0.05, TERRAZA + 2.35), (GX + 0.9, gy0 - 0.05, TERRAZA + 2.35), 0.14, 0.14, MADERA, C_MAD)
for x in (GX - 1.2, GX - 0.4, GX + 0.4, GX + 1.2):
    ztop = GZ + GH * max(0.0, 1 - ((x - GX) / GA) ** 2) ** 0.4 - 0.1
    viga((x, gy0 - 0.04, TERRAZA + 2.4 if abs(x - GX) < 1 else GZ), (x, gy0 - 0.04, ztop), 0.08, 0.08, MADERA, C_MAD)
viga((gx0 + 0.3, gy0 - 0.04, GZ + 2.6), (gx1 - 0.3, gy0 - 0.04, GZ + 2.6), 0.08, 0.08, MADERA, C_MAD)
# The giant leaf over it, drooping over the front like the sheet's.
pts, anchos = [], []
for i in range(18):
    s = i / 17
    y = gy1 + 0.7 - (gy1 - gy0 + 1.3) * s
    z = GZ + 2.35 + 0.35 * math.sin(math.pi * min(1.0, s * 1.1)) - (0.7 * ((s - 0.86) / 0.14) ** 2 if s > 0.86 else 0)
    pts.append((GX, y, z))
    anchos.append((GA + 0.55) * (math.sin(math.pi * (0.04 + 0.92 * s)) ** 0.3) * (1 - 0.15 * s))
lamina(pts, anchos, 0.16, (GH - 2.15) / (GA + 0.55), HOJA, C_HOJAS[0], cruz=11, rib=0.12)
# Inside, ground floor: barrels, crates, sacks; the mezzanine (from the middle to the back) with the vertical garden.
for i, (x, y) in enumerate([(gx0 + 0.7, gy0 + 1.2), (gx0 + 0.7, gy0 + 2.0), (gx0 + 0.7, gy0 + 2.8), (gx1 - 0.7, gy0 + 1.4), (gx1 - 0.7, gy0 + 2.2), (gx0 + 0.75, gy1 - 1.0)]):
    lathe([(0.0, 0.0), (0.3, 0.0), (0.37, 0.45), (0.3, 0.9), (0.0, 0.9)], 12, MADERA, var(C_MAD, 0.08), c=(x, y, TERRAZA + 0.04))
    for h in (0.18, 0.72):
        anillo((x, y), TERRAZA + 0.04 + h, TERRAZA + 0.1 + h, 0.3, 0.355, 12, METAL, (0.35, 0.33, 0.3))
for i, (x, y, h) in enumerate([(gx1 - 0.6, gy1 - 1.0, 0), (gx1 - 0.6, gy1 - 1.0, 0.5), (gx1 - 0.6, gy1 - 1.6, 0), (gx1 - 1.2, gy1 - 1.0, 0), (GX, gy1 - 0.8, 0), (gx1 - 0.6, gy0 + 3.0, 0)]):
    caja((x, y, TERRAZA + 0.29 + h), (0.55, 0.55, 0.5), MADERA, var(C_MAD_CLARA, 0.08), rz=0.1 * i)
for i in range(5):
    esfera((GX - 0.6 + 0.3 * i, gy0 + 3.4 + 0.2 * (i % 2), TERRAZA + 0.25), (0.28, 0.22, 0.22), LONA, var((0.86, 0.76, 0.56), 0.06), nu=8, nv=5)
ZM = TERRAZA + 2.6
caja((GX, (gy0 + 3.1 + gy1 - 0.3) / 2, ZM), (2 * GA - 0.5, gy1 - 0.3 - gy0 - 3.1, 0.14), MADERA, C_MAD)
for x in (gx0 + 0.4, gx1 - 0.4):
    for y in (gy0 + 3.2, gy1 - 0.5):
        viga((x, y, TERRAZA), (x, y, ZM), 0.14, 0.14, MADERA, C_MAD_OSC)
valla([(gx0 + 0.4, gy0 + 3.15), (gx1 - 0.4, gy0 + 3.15)], 0.8, 0.7, z=ZM + 0.07)
for k in range(9):  # its ladder
    viga((GX + 0.7, gy0 + 2.0 + 0.13 * k, TERRAZA + 0.29 * k), (GX + 1.2, gy0 + 2.0 + 0.13 * k, TERRAZA + 0.29 * k), 0.05, 0.05, MADERA, C_MAD)
for x in (GX + 0.7, GX + 1.2):
    viga((x, gy0 + 2.0, TERRAZA), (x, gy0 + 3.2, ZM + 0.1), 0.06, 0.06, MADERA, C_MAD_OSC)


def planta(x, y, z, r, col, n=1):
    for k in range(n):
        esfera((x + random.uniform(-0.05, 0.05), y + random.uniform(-0.05, 0.05), z + r * 0.7 + 0.08 * k), r * random.uniform(0.85, 1.1), PLANTA, var(col, 0.12), nu=7, nv=4, ruido=0.35, seed=random.random() * 50)


VERDES = [(0.36, 0.62, 0.22), (0.46, 0.72, 0.28), (0.3, 0.55, 0.2), (0.55, 0.75, 0.3), (0.4, 0.66, 0.3)]
for x in (gx0 + 0.55, gx1 - 0.55):  # the shelves of the vertical garden, on the mezzanine
    for y0 in (gy0 + 3.6, gy0 + 5.0):
        for h in (0.0, 0.55, 1.1):
            caja((x, y0 + 0.6, ZM + 0.35 + h), (0.45, 1.25, 0.18), MADERA, C_MAD_OSC)
            caja((x, y0 + 0.6, ZM + 0.47 + h), (0.38, 1.18, 0.06), TIERRA)
            for k in range(4):
                planta(x, y0 + 0.15 + 0.3 * k, ZM + 0.45 + h, 0.12, random.choice(VERDES))
        for dy in (0.0, 1.2):
            viga((x - 0.2, y0 + dy, ZM), (x - 0.2, y0 + dy, ZM + 1.6), 0.05, 0.05, MADERA, C_MAD_OSC)
for i in range(6):  # pots hanging from the arches
    x, y = GX + random.uniform(-1.0, 1.0), ys[1 + i % 5]
    viga((x, y, GZ + 3.6), (x, y, GZ + 2.2), 0.015, 0.015, LONA, (0.8, 0.7, 0.5))
    lathe([(0.0, 0.0), (0.12, 0.0), (0.18, 0.22), (0.0, 0.22)], 10, TIERRA, (1.0, 0.6, 0.4), c=(x, y, GZ + 2.0))
    for k in range(4):
        viga((x, y, GZ + 2.2), (x + random.uniform(-0.3, 0.3), y + random.uniform(-0.3, 0.3), GZ + 1.4 + random.uniform(-0.2, 0.2)), 0.05, 0.05, PLANTA, random.choice(VERDES))
# The vertical garden outside: planter shelves each side of the front door.
for s in (-1, 1):
    x0 = GX + s * 1.35
    for h in (0.4, 1.0, 1.6):
        caja((x0, gy0 - 0.25, TERRAZA + h), (0.95, 0.3, 0.14), MADERA, C_MAD)
        for k in range(3):
            planta(x0 - 0.3 + 0.3 * k, gy0 - 0.25, TERRAZA + h + 0.04, 0.13, random.choice(VERDES))
            if random.random() < 0.4:
                esfera((x0 - 0.3 + 0.3 * k + 0.08, gy0 - 0.38, TERRAZA + h + 0.2), 0.04, PLANTA, random.choice([(0.9, 0.2, 0.15), (0.95, 0.75, 0.2), (0.85, 0.4, 0.7)]), nu=5, nv=3)
# Rain barrels by its front, fed from the leaf.
for y in (1.95, 1.15):
    x = -6.85
    lathe([(0.0, 0.0), (0.32, 0.0), (0.38, 0.5), (0.32, 1.0), (0.0, 1.0)], 14, MADERA, C_MAD, c=(x, y, 0.0))
    for h in (0.2, 0.8):
        anillo((x, y), h, h + 0.06, 0.33, 0.385, 14, METAL, (0.3, 0.32, 0.3))
    cilindro((x, y), 0.97, 1.0, 0.31, 0.31, 14, AGUA, liso=False)
    viga((x, y, 1.0), (x, 2.35, 1.0), 0.07, 0.07, METAL, (0.35, 0.5, 0.45))
    ocupa_circ((x, y), 0.45)

# ── The water: the pond, its boardwalk, the channel to the wheel, the flume ─────────────────────────────────────────
ecx, ecy, erx, ery = ESTANQUE
borde_e = mancha(ecx, ecy, erx, ery, 32, 0.12, 3)
plano(borde_e, 0.035, AGUA)
ocupa_circ((ecx, ecy), max(erx, ery) + 0.2)
for i, (x, y) in enumerate(borde_e):
    esfera((x, y, 0.03), (0.32, 0.28, 0.16), PIEDRA, var(C_PIEDRA, 0.12), nu=7, nv=4, ruido=0.25, seed=i * 1.3)
for i in range(9):  # lily pads with some flowers
    a, r = random.uniform(0, TAU), random.uniform(0.2, 0.75)
    x, y = ecx + erx * r * math.cos(a), ecy + ery * r * math.sin(a)
    cilindro((x, y), 0.04, 0.055, 0.22, 0.22, 10, PLANTA, (0.3, 0.58, 0.24), liso=False)
    if i % 3 == 0:
        esfera((x, y, 0.1), (0.08, 0.08, 0.06), PLANTA, (0.98, 0.72, 0.86), nu=6, nv=3)
for i in range(26):  # reeds along its west edge
    a = random.uniform(2.2, 4.2)
    x, y = ecx + erx * 0.95 * math.cos(a), ecy + ery * 0.95 * math.sin(a)
    h = random.uniform(0.7, 1.3)
    viga((x, y, 0), (x + random.uniform(-0.1, 0.1), y + random.uniform(-0.1, 0.1), h), 0.03, 0.03, PLANTA, var((0.45, 0.62, 0.25), 0.1))
    if i % 2:
        viga((x, y, h - 0.25), (x, y, h + 0.05), 0.06, 0.06, PLANTA, (0.42, 0.28, 0.16))
# The boardwalk from the main path out over the pond, on its posts.
BW = (-6.3, -1.9, -8.6, -7.8)
for k in range(int((BW[1] - BW[0]) / 0.22)):
    x = BW[0] + 0.11 + 0.22 * k
    caja((x, (BW[2] + BW[3]) / 2, 0.3), (0.2, BW[3] - BW[2], 0.05), MADERA, var(C_MAD, 0.08))
for x in (BW[0] + 0.1, BW[0] + 1.5, BW[0] + 2.9, BW[1] - 0.1):
    for y in (BW[2] + 0.05, BW[3] - 0.05):
        viga((x, y, -0.1), (x, y, 0.28), 0.1, 0.1, MADERA, C_MAD_OSC)
valla([(BW[0] + 0.05, BW[2]), (BW[1], BW[2])], 0.9, 1.4, z=0.32)
valla([(BW[0] + 0.05, BW[3]), (BW[0] + 0.05, BW[2])], 0.9, 1.0, z=0.32)
ocupa_rect(BW[0], BW[1], BW[2], BW[3])
# The channel from the pond to the wheel, stone-edged.
CH = (-9.2, -7.6, ecy + ery * 0.6, 2.35)
plano([(CH[0], CH[2]), (CH[1], CH[2]), (CH[1], CH[3]), (CH[0], CH[3])], 0.04, AGUA)
for x in (CH[0] - 0.12, CH[1] + 0.12):
    for k in range(14):
        y0 = CH[2] + 0.4 + (CH[3] - CH[2] - 0.4) * k / 14
        caja((x, y0 + 0.25, 0.08), (0.26, 0.46, 0.18), PIEDRA, var(C_PIEDRA, 0.1), rz=random.uniform(-0.08, 0.08))
ocupa_rect(CH[0] - 0.3, CH[1] + 0.3, CH[2], CH[3])
# The wheel's piers and the flume from the terrace wall, the water falling from it on the wheel's top.
for x in (NORIA.x - 0.75, NORIA.x + 0.75):
    caja((x, NORIA.y, (NORIA_Z + 0.15) / 2), (0.3, 0.6, NORIA_Z + 0.15), PIEDRA, C_PIEDRA)
caja((NORIA.x, (NORIA.y + 0.3 + 2.45) / 2, NORIA_Z + R_NORIA + 0.35), (0.6, 2.45 - NORIA.y - 0.3, 0.12), MADERA, C_MAD)
for s in (-1, 1):
    caja((NORIA.x + s * 0.27, (NORIA.y + 0.3 + 2.45) / 2, NORIA_Z + R_NORIA + 0.48), (0.06, 2.45 - NORIA.y - 0.3, 0.28), MADERA, C_MAD)
plano([(NORIA.x - 0.24, NORIA.y + 0.3), (NORIA.x + 0.24, NORIA.y + 0.3), (NORIA.x + 0.24, 2.45), (NORIA.x - 0.24, 2.45)], NORIA_Z + R_NORIA + 0.5, AGUA)
for y in (NORIA.y + 0.8, 1.9):
    for s in (-1, 1):
        viga((NORIA.x + s * 0.25, y, 0.0), (NORIA.x + s * 0.25, y, NORIA_Z + R_NORIA + 0.3), 0.1, 0.1, MADERA, C_MAD_OSC)
# The falling water: a curved sheet from the flume's end onto the paddles.
caida = [(NORIA.x, NORIA.y + 0.3 - 0.12 * k, NORIA_Z + R_NORIA + 0.48 - 0.06 * k * k) for k in range(5)]
lamina(caida, [0.2] * 5, 0.03, 0.0, AGUA, (0.85, 0.95, 1.0), cruz=3)

# ── The round pavilion with its umbrella of leaves ───────────────────────────────────────────────────────────────────
ocupa_circ(PAB, R_PAB + 0.4)
cilindro(PAB, TERRAZA, TERRAZA + 0.45, R_PAB + 0.12, R_PAB + 0.1, 36, PIEDRA, C_PIEDRA)
cilindro(PAB, TERRAZA + 0.45, TERRAZA + 2.75, R_PAB - 0.12, R_PAB - 0.12, 36, MADERA, C_MAD_CLARA)
for i in range(9):
    a = math.pi + TAU * (i + 0.5) / 9
    p = PAB + Vector((math.cos(a), math.sin(a))) * (R_PAB - 0.05)
    viga((p.x, p.y, TERRAZA + 0.4), (p.x, p.y, TERRAZA + 2.8), 0.2, 0.2, MADERA, C_MAD)
    if i != 4:
        ventana_arco(PAB, math.pi + TAU * i / 9, R_PAB - 0.1, TERRAZA + 0.7, 0.95, 1.2)
# Its door towards the house.
a = math.pi + TAU * 4 / 9
n_q = Vector((math.cos(a), math.sin(a), 0))
Mq = marco(Vector((PAB.x, PAB.y, TERRAZA + 0.45)) + n_q * (R_PAB - 0.1), Vector((-math.sin(a), math.cos(a), 0)), Vector((0, 0, 1)), n_q)
puerta2 = [(-0.5, 0), (0.5, 0), (0.5, 1.5)] + [(0.5 * math.cos(math.pi * i / 10), 1.5 + 0.5 * math.sin(math.pi * i / 10)) for i in range(1, 10)] + [(-0.5, 1.5)]
prisma(puerta2, 0, 0.1, MADERA, col=C_MAD_OSC, M=Mq)
anillo(PAB, TERRAZA + 2.7, TERRAZA + 2.9, R_PAB - 0.2, R_PAB + 0.3, 36, MADERA, C_MAD_OSC)
lathe([(R_PAB + 0.2, TERRAZA + 2.88), (1.0, TERRAZA + 4.3), (0.0, TERRAZA + 4.45)], 32, HOJA, (0.55, 0.62, 0.5), c=(PAB.x, PAB.y, 0))
petalos(PAB, 8, R_PAB + 1.0, 0.35, TERRAZA + 2.75, TERRAZA + 4.5, 0.45, 1.55, fase=0.2, levanta=0.5, seg=12)
cilindro(PAB, TERRAZA + 4.3, TERRAZA + 5.0, 0.14, 0.05, 8, MADERA, C_MAD)
for k in range(3):  # the sprout on its top
    a = TAU * k / 3
    lamina([(PAB.x, PAB.y, TERRAZA + 4.9), (PAB.x + 0.25 * math.cos(a), PAB.y + 0.25 * math.sin(a), TERRAZA + 5.15), (PAB.x + 0.5 * math.cos(a), PAB.y + 0.5 * math.sin(a), TERRAZA + 5.1)], [0.03, 0.15, 0.03], 0.03, 0.2, HOJA, C_HOJAS[2], cruz=3)
# A pergola walk between the house and the pavilion, with climbing plants.
for y in (4.3, 5.4):
    for x in (3.3, 3.85):
        viga((x, y, TERRAZA), (x, y, TERRAZA + 2.5), 0.12, 0.12, MADERA, C_MAD)
for y in (4.3, 5.4):
    viga((3.1, y, TERRAZA + 2.5), (4.05, y, TERRAZA + 2.5), 0.1, 0.14, MADERA, C_MAD)
for k in range(6):
    viga((3.15, 4.2 + 0.25 * k, TERRAZA + 2.62), (4.0, 4.2 + 0.25 * k, TERRAZA + 2.62), 0.06, 0.08, MADERA, C_MAD_OSC)
for k in range(10):
    esfera((random.uniform(3.2, 3.95), random.uniform(4.2, 5.5), TERRAZA + 2.7), (0.35, 0.35, 0.18), FOLLAJE, var((0.9, 1.0, 0.85), 0.1), nu=7, nv=4, ruido=0.3, seed=k)

# ── The windmill: a wooden lattice tower, its cap, and the rotor (its own object) ────────────────────────────────────
ocupa_circ(MOLINO, 1.3)
Zm0, Zm1 = TERRAZA, 9.35
for sx in (-1, 1):
    for sy in (-1, 1):
        viga((MOLINO.x + sx * 0.95, MOLINO.y + sy * 0.95, Zm0), (MOLINO.x + sx * 0.4, MOLINO.y + sy * 0.4, Zm1), 0.16, 0.16, MADERA, C_MAD)
for k in range(5):
    z0 = Zm0 + (Zm1 - Zm0) * k / 5
    z1 = Zm0 + (Zm1 - Zm0) * (k + 1) / 5
    h0 = 0.95 - 0.55 * k / 5
    h1 = 0.95 - 0.55 * (k + 1) / 5
    for (ax, ay, bx, by) in ((-1, -1, 1, -1), (1, -1, 1, 1), (1, 1, -1, 1), (-1, 1, -1, -1)):
        viga((MOLINO.x + ax * h0, MOLINO.y + ay * h0, z0), (MOLINO.x + bx * h1, MOLINO.y + by * h1, z1), 0.07, 0.07, MADERA, C_MAD_OSC)
        viga((MOLINO.x + ax * h1, MOLINO.y + ay * h1, z1), (MOLINO.x + bx * h1, MOLINO.y + by * h1, z1), 0.08, 0.08, MADERA, C_MAD)
caja((MOLINO.x, MOLINO.y, Zm1 + 0.45), (1.0, 1.3, 0.9), MADERA, C_MAD_CLARA)
for s in (-1, 1):
    o = Vector((MOLINO.x + s * 0.33, MOLINO.y, Zm1 + 1.05))
    caja((0, 0, 0), (0.78, 1.5, 0.07), HOJA, C_HOJAS[3], M=Matrix.Translation(o) @ Matrix.Rotation(s * 0.7, 4, "Y"))
caja((MOLINO.x, MOLINO.y, Zm1 - 0.03), (1.3, 1.5, 0.08), MADERA, C_MAD_OSC)
HUB = Vector((MOLINO.x, MOLINO.y - 0.85, Zm1 + 0.5))
viga((MOLINO.x, MOLINO.y - 0.6, HUB.z), (MOLINO.x, HUB.y, HUB.z), 0.14, 0.14, METAL, (0.3, 0.3, 0.32))
ASPAS = Malla("aspas")
DEST.append(ASPAS)
cilindro((0, 0), -0.12, 0.12, 0.2, 0.2, 12, METAL, (0.32, 0.3, 0.3), M=Matrix.Rotation(math.pi / 2, 4, "X"))
esfera((0, -0.18, 0), (0.16, 0.12, 0.16), MADERA, C_MAD_OSC, nu=8, nv=5)
R_ASPA = 2.05
for k in range(4):
    a = TAU * k / 4 + math.pi / 4
    d = Vector((math.cos(a), 0, math.sin(a)))
    s = Vector((-math.sin(a), 0, math.cos(a)))
    viga(d * 0.12, d * R_ASPA, 0.11, 0.08, MADERA, C_MAD, up=(0, 1, 0))
    # The sail's lattice and its cloth on one side of the spar.
    for t in (0.42, 0.72, 1.0):
        r = R_ASPA * t
        viga(d * r + Vector((0, -0.03, 0)), d * r + s * 0.5 + Vector((0, -0.03, 0)), 0.04, 0.04, MADERA, C_MAD, up=(0, 1, 0))
    viga(d * (R_ASPA * 0.4) + s * 0.5 + Vector((0, -0.03, 0)), d * R_ASPA + s * 0.5 + Vector((0, -0.03, 0)), 0.04, 0.04, MADERA, C_MAD, up=(0, 1, 0))
    for t in (0.55, 0.85):
        viga(d * (R_ASPA * 0.42) + s * (0.5 * t) + Vector((0, -0.03, 0)), d * R_ASPA + s * (0.5 * t) + Vector((0, -0.03, 0)), 0.025, 0.025, MADERA, C_MAD_OSC, up=(0, 1, 0))
    tela = [d * (R_ASPA * 0.42), d * R_ASPA, d * R_ASPA + s * 0.48, d * (R_ASPA * 0.42) + s * 0.48]
    dst().add([v + Vector((0, 0.01, 0)) for v in tela], [(0, 1, 2, 3)], LONA, (0.96, 0.9, 0.76), fija=True)
DEST.pop()

# ── The water wheel (its own object): two rims, spokes, paddles, axle ────────────────────────────────────────────────
RUEDA = Malla("noria")
DEST.append(RUEDA)
Mx = Matrix.Rotation(math.pi / 2, 4, "Y")  # its axis along x
cilindro((0, 0), -0.85, 0.85, 0.09, 0.09, 10, METAL, (0.3, 0.3, 0.3), M=Mx)
cilindro((0, 0), -0.25, 0.25, 0.24, 0.24, 12, MADERA, C_MAD_OSC, M=Mx)
for s in (-1, 1):
    for i in range(20):
        a0, a1 = TAU * i / 20, TAU * (i + 1) / 20
        viga((s * 0.36, R_NORIA * math.cos(a0), R_NORIA * math.sin(a0)), (s * 0.36, R_NORIA * math.cos(a1), R_NORIA * math.sin(a1)), 0.08, 0.14, MADERA, C_MAD, up=(1, 0, 0))
        viga((s * 0.36, 0.9 * math.cos(a0), 0.9 * math.sin(a0)), (s * 0.36, 0.9 * math.cos(a1), 0.9 * math.sin(a1)), 0.06, 0.08, MADERA, C_MAD, up=(1, 0, 0))
    for i in range(8):
        a = TAU * i / 8
        viga((s * 0.3, 0.2 * math.cos(a), 0.2 * math.sin(a)), (s * 0.36, (R_NORIA - 0.05) * math.cos(a), (R_NORIA - 0.05) * math.sin(a)), 0.07, 0.07, MADERA, C_MAD_OSC, up=(1, 0, 0))
for i in range(16):
    a = TAU * (i + 0.5) / 16
    c0 = Vector((0, 0.9 * math.cos(a), 0.9 * math.sin(a)))
    c1 = Vector((0, (R_NORIA + 0.12) * math.cos(a), (R_NORIA + 0.12) * math.sin(a)))
    m = (c0 + c1) / 2
    d = (c1 - c0).normalized()
    caja((0, 0, 0), (0.78, 0.04, (c1 - c0).length), MADERA, var(C_MAD, 0.06), M=marco(m, Vector((1, 0, 0)), Vector((1, 0, 0)).cross(d), d))
DEST.pop()

# ── The fields: wheat, the vegetable rows with drip lines, their fences ─────────────────────────────────────────────
tx0, tx1, ty0, ty1 = TRIGO_R
caja(((tx0 + tx1) / 2, (ty0 + ty1) / 2, 0.06), (tx1 - tx0, ty1 - ty0, 0.12), TIERRA, (0.95, 0.9, 0.85))
ocupa_rect(tx0 - 0.4, tx1 + 0.4, ty0 - 0.4, ty1 + 0.4)
paso = 0.3
y = ty0 + 0.15
while y < ty1 - 0.1:
    x = tx0 + 0.15
    while x < tx1 - 0.1:
        px, py = x + random.uniform(-0.06, 0.06), y + random.uniform(-0.06, 0.06)
        h = random.uniform(0.85, 1.1)
        dor = var((0.93, 0.74, 0.32), 0.07)
        for k in range(3):
            a = math.pi * k / 3 + random.uniform(0, 0.4)
            ca, sa = 0.14 * math.cos(a), 0.14 * math.sin(a)
            dst().add([Vector((px - ca, py - sa, 0.1)), Vector((px + ca, py + sa, 0.1)), Vector((px + ca * 0.6, py + sa * 0.6, h)), Vector((px - ca * 0.6, py - sa * 0.6, h))], [(0, 1, 2, 3)], TRIGO, dor, fija=True)
        for k in range(4):
            a = TAU * k / 4 + random.uniform(-0.4, 0.4)
            ex, ey = px + 0.08 * math.cos(a), py + 0.08 * math.sin(a)
            viga((ex, ey, h - 0.05), (ex + 0.05 * math.cos(a), ey + 0.05 * math.sin(a), h + 0.17), 0.045, 0.045, TRIGO, var((0.96, 0.8, 0.4), 0.05))
        x += paso
    y += paso
hx0, hx1, hy0, hy1 = HUERTA_R
ocupa_rect(hx0 - 0.4, hx1 + 0.4, hy0 - 0.4, hy1 + 0.4)
TIPOS = ["lechuga", "col", "zanahoria", "tomate", "calabaza", "fresa"]
for k, tipo in enumerate(TIPOS):
    x = hx0 + 0.45 + k * (hx1 - hx0 - 0.9) / 5
    caja((x, (hy0 + hy1) / 2, 0.11), (0.6, hy1 - hy0, 0.22), TIERRA)
    for s in (-1, 1):
        viga((x + s * 0.32, hy0, 0.12), (x + s * 0.32, hy1, 0.12), 0.05, 0.24, MADERA, C_MAD_OSC)
    viga((x, hy0, 0.25), (x, hy1, 0.25), 0.025, 0.025, METAL, (0.12, 0.14, 0.16))  # the drip line
    yy = hy0 + 0.25
    while yy < hy1 - 0.2:
        if tipo == "lechuga":
            esfera((x, yy, 0.3), (0.16, 0.16, 0.1), PLANTA, var((0.6, 0.86, 0.36), 0.08), nu=8, nv=4, ruido=0.35, seed=yy)
            yy += 0.36
        elif tipo == "col":
            esfera((x, yy, 0.33), 0.17, PLANTA, var((0.42, 0.62, 0.5), 0.08), nu=8, nv=5, ruido=0.2, seed=yy)
            for j in range(4):
                a = TAU * j / 4 + yy
                lamina([(x, yy, 0.26), (x + 0.15 * math.cos(a), yy + 0.15 * math.sin(a), 0.3), (x + 0.28 * math.cos(a), yy + 0.28 * math.sin(a), 0.36)], [0.04, 0.11, 0.05], 0.02, 0.2, PLANTA, var((0.36, 0.56, 0.42), 0.08), cruz=3)
            yy += 0.5
        elif tipo == "zanahoria":
            for j in range(3):
                a = TAU * j / 3 + yy * 3
                viga((x, yy, 0.22), (x + 0.07 * math.cos(a), yy + 0.07 * math.sin(a), 0.5), 0.04, 0.02, PLANTA, var((0.42, 0.7, 0.26), 0.1))
            esfera((x, yy, 0.23), (0.04, 0.04, 0.03), PLANTA, (0.95, 0.5, 0.12), nu=6, nv=3)
            yy += 0.2
        elif tipo == "tomate":
            viga((x, yy, 0.22), (x, yy, 1.25), 0.03, 0.03, MADERA, C_MAD_CLARA)
            for j in range(3):
                esfera((x + random.uniform(-0.08, 0.08), yy + random.uniform(-0.08, 0.08), 0.5 + 0.25 * j), (0.2, 0.2, 0.18), PLANTA, var((0.32, 0.58, 0.22), 0.1), nu=7, nv=4, ruido=0.35, seed=yy + j)
            for j in range(5):
                esfera((x + random.uniform(-0.18, 0.18), yy + random.uniform(-0.18, 0.18), random.uniform(0.45, 1.0)), 0.05, PLANTA, var((0.92, 0.16, 0.1), 0.1), nu=6, nv=4)
            yy += 0.6
        elif tipo == "calabaza":
            esfera((x + random.uniform(-0.1, 0.1), yy, 0.33), (0.18, 0.18, 0.12), PLANTA, var((0.95, 0.56, 0.12), 0.08), nu=10, nv=5)
            for j in range(3):
                esfera((x + random.uniform(-0.25, 0.25), yy + random.uniform(-0.2, 0.2), 0.3), (0.16, 0.16, 0.05), PLANTA, var((0.36, 0.6, 0.26), 0.1), nu=6, nv=3)
            yy += 0.55
        else:
            esfera((x, yy, 0.27), (0.11, 0.11, 0.06), PLANTA, var((0.36, 0.62, 0.28), 0.1), nu=6, nv=3, ruido=0.3, seed=yy)
            for j in range(2):
                esfera((x + random.uniform(-0.09, 0.09), yy + random.uniform(-0.09, 0.09), 0.27), 0.035, PLANTA, (0.92, 0.12, 0.16), nu=5, nv=3)
            yy += 0.25
# The fences round the fields, with gaps where the path goes in.
valla([(3.9, 2.2), (3.9, -2.5)], 0.95, 1.2)
valla([(3.9, -3.7), (3.9, -9.6), (9.6, -9.6), (9.6, -3.7)], 0.95, 1.2)
valla([(9.6, -2.5), (9.6, 2.2)], 0.95, 1.2)
valla([(3.9, -2.5), (6.4, -2.5)], 0.95, 1.2)
valla([(7.2, -2.5), (9.6, -2.5)], 0.95, 1.2)
valla([(3.9, -3.7), (6.4, -3.7)], 0.95, 1.2)
valla([(7.2, -3.7), (9.6, -3.7)], 0.95, 1.2)
# The irrigation tank on its stand at the path's end, with its pipe to the rows.
TQ = Vector((9.0, -3.1))
for sx in (-1, 1):
    for sy in (-1, 1):
        viga((TQ.x + sx * 0.3, TQ.y + sy * 0.3, 0.0), (TQ.x + sx * 0.3, TQ.y + sy * 0.3, 1.25), 0.08, 0.08, MADERA, C_MAD_OSC)
caja((TQ.x, TQ.y, 1.25), (0.8, 0.8, 0.08), MADERA, C_MAD)
lathe([(0.0, 0.0), (0.42, 0.0), (0.42, 0.95), (0.3, 1.1), (0.0, 1.12)], 16, METAL, (0.3, 0.6, 0.62), c=(TQ.x, TQ.y, 1.3))
viga((TQ.x, TQ.y - 0.3, 1.3), (TQ.x, TQ.y - 0.3, 0.25), 0.06, 0.06, METAL, (0.12, 0.14, 0.16))
viga((TQ.x, TQ.y - 0.3, 0.25), (hx0 + 0.45, TQ.y - 0.3, 0.25), 0.06, 0.06, METAL, (0.12, 0.14, 0.16))
cilindro((TQ.x + 0.45, TQ.y + 0.2), 0.0, 1.5, 0.03, 0.03, 6, METAL, (0.4, 0.4, 0.4))
caja((TQ.x + 0.45, TQ.y + 0.2, 1.55), (0.25, 0.04, 0.18), SOLAR)

# ── The herb spiral: a dry-stone wall winding up, herbs on its terraces ─────────────────────────────────────────────
ocupa_circ(ESPIRAL, 1.3)
for i in range(46):
    s = i / 45
    a = 3.2 * math.pi * s
    r = 1.15 * (1 - 0.8 * s)
    h = 0.12 + 0.75 * s
    p = ESPIRAL + Vector((math.cos(a), math.sin(a))) * r
    caja((p.x, p.y, h / 2), (0.28, 0.2, h), PIEDRA, var(C_PIEDRA, 0.12), rz=a + math.pi / 2)
    if i % 2 == 0:
        q = ESPIRAL + Vector((math.cos(a + 0.3), math.sin(a + 0.3))) * (r * 0.72)
        planta(q.x, q.y, h * 0.9, 0.12 + 0.04 * random.random(), random.choice(VERDES + [(0.55, 0.6, 0.5), (0.6, 0.5, 0.75)]))
esfera((ESPIRAL.x, ESPIRAL.y, 0.4), (0.5, 0.5, 0.42), TIERRA, (0.9, 0.85, 0.8), nu=10, nv=5)

# ── The produce stall on the terrace by the barn, with its leaf awning ─────────────────────────────────────────────
ST = Vector((-6.0, -0.45))
ZS = 0.0
caja((ST.x, ST.y, ZS + 0.85), (1.6, 0.7, 0.07), MADERA, C_MAD)
for sx in (-1, 1):
    for sy in (-1, 1):
        viga((ST.x + sx * 0.72, ST.y + sy * 0.28, ZS), (ST.x + sx * 0.72, ST.y + sy * 0.28, ZS + (2.0 if sy > 0 else 1.75)), 0.07, 0.07, MADERA, C_MAD_OSC)
caja((ST.x, ST.y, ZS + 1.98), (1.95, 1.05, 0.06), HOJA, C_HOJAS[1], M=Matrix.Identity(4))
for k, col in enumerate([(0.95, 0.3, 0.12), (0.98, 0.72, 0.15), (0.45, 0.72, 0.25), (0.6, 0.25, 0.5)]):
    x = ST.x - 0.55 + 0.37 * k
    caja((x, ST.y, ZS + 0.97), (0.32, 0.5, 0.18), MADERA, C_MAD_CLARA)
    for j in range(6):
        esfera((x + random.uniform(-0.1, 0.1), ST.y + random.uniform(-0.17, 0.17), ZS + 1.1), 0.065, PLANTA, var(col, 0.08), nu=6, nv=4)
ocupa_circ(ST, 1.1)

# ── Compost bins under the solar pergola ─────────────────────────────────────────────────────────────────────────────
CP = (0.8, 3.4, -9.6, -8.4)
for k in range(3):
    x0 = CP[0] + 0.1 + 0.85 * k
    for h in range(4):
        for (a, b) in (((x0, CP[2] + 0.1), (x0 + 0.75, CP[2] + 0.1)), ((x0, CP[2] + 0.1), (x0, CP[3] - 0.1)), ((x0 + 0.75, CP[2] + 0.1), (x0 + 0.75, CP[3] - 0.1)), ((x0, CP[3] - 0.1), (x0 + 0.75, CP[3] - 0.1))):
            viga((a[0], a[1], 0.08 + 0.17 * h), (b[0], b[1], 0.08 + 0.17 * h), 0.04, 0.12, MADERA, var(C_MAD, 0.08))
    esfera((x0 + 0.375, (CP[2] + CP[3]) / 2, 0.38), (0.32, 0.45, 0.25), TIERRA, (0.7 + 0.1 * k, 0.6, 0.5), nu=8, nv=4, ruido=0.25, seed=k)
for x in (CP[0], CP[1]):
    for y in (CP[2], CP[3]):
        viga((x, y, 0), (x, y, 2.1 if y > CP[2] else 1.75), 0.1, 0.1, MADERA, C_MAD)
for k in range(3):
    o = Vector((CP[0] + 0.45 + 0.85 * k, (CP[2] + CP[3]) / 2, 1.97))
    caja((0, 0, 0), (0.8, 1.4, 0.04), SOLAR, M=Matrix.Translation(o) @ Matrix.Rotation(0.27, 4, "X"))
    caja((0, 0, -0.04), (0.84, 1.44, 0.03), METAL, (0.6, 0.62, 0.64), M=Matrix.Translation(o) @ Matrix.Rotation(0.27, 4, "X"))
ocupa_rect(CP[0], CP[1], CP[2], CP[3])

# ── Lanterns along the main path ─────────────────────────────────────────────────────────────────────────────────────
for (x, y) in [(-2.15, -9.0), (0.15, -9.0), (-2.5, -3.9), (0.55, -3.9), (4.2, -3.1)]:
    viga((x, y, 0), (x, y, 1.6), 0.08, 0.08, MADERA, C_MAD_OSC)
    caja((x, y, 1.72), (0.16, 0.16, 0.24), LUZ)
    lathe([(0.15, 0.0), (0.0, 0.12)], 4, METAL, (0.25, 0.25, 0.25), c=(x, y, 1.84), liso=False)

# ── Trees, shrubs and flowers ─────────────────────────────────────────────────────────────────────────────────────────


def arbol(x, y, z, alto, copa, tipo="redondo", fruta=None, seed=0):
    rnd = random.Random(seed)
    tronco = alto * (0.42 if tipo == "redondo" else 0.62)
    lathe([(0.0, 0.0), (0.2 * copa / 1.4, 0.0), (0.12 * copa / 1.4, tronco * 0.6), (0.08 * copa / 1.4, tronco), (0.0, tronco)], 9, MADERA, (0.6, 0.48, 0.38), c=(x, y, z), ruido=0.15, seed=seed)
    for k in range(3):  # branches
        a = rnd.uniform(0, TAU)
        viga((x, y, z + tronco * 0.75), (x + 0.5 * copa * math.cos(a), y + 0.5 * copa * math.sin(a), z + tronco + 0.3), 0.09, 0.09, MADERA, (0.6, 0.48, 0.38))
    zc = z + tronco
    if tipo == "paraguas":  # a flat umbrella crown, like the sheet's acacias
        for k in range(6):
            a = TAU * k / 6 + rnd.uniform(-0.3, 0.3)
            r = copa * rnd.uniform(0.3, 0.65)
            esfera((x + r * math.cos(a), y + r * math.sin(a), zc + 0.3 + rnd.uniform(-0.1, 0.2)), (copa * 0.55, copa * 0.55, copa * 0.22), FOLLAJE, var((0.95, 1.0, 0.85), 0.1), nu=9, nv=5, ruido=0.3, seed=seed + k)
        esfera((x, y, zc + 0.45), (copa * 0.6, copa * 0.6, copa * 0.26), FOLLAJE, (0.9, 0.98, 0.82), nu=10, nv=5, ruido=0.3, seed=seed + 9)
    else:
        for k in range(5):
            a = TAU * k / 5 + rnd.uniform(-0.3, 0.3)
            r = copa * (0.45 if k else 0)
            cc = (x + r * math.cos(a), y + r * math.sin(a), zc + copa * (0.55 if k else 0.9) + rnd.uniform(-0.15, 0.15))
            esfera(cc, (copa * 0.7, copa * 0.7, copa * 0.62), FOLLAJE, var((0.92, 1.0, 0.88), 0.1), nu=10, nv=6, ruido=0.32, seed=seed + k)
            if fruta:
                for j in range(4):
                    b = rnd.uniform(0, TAU)
                    e = rnd.uniform(0.2, 1.0)
                    esfera((cc[0] + copa * 0.66 * math.cos(b) * math.sin(e * 1.5), cc[1] + copa * 0.66 * math.sin(b) * math.sin(e * 1.5), cc[2] + copa * 0.5 * math.cos(e * 1.5)), 0.07, PLANTA, fruta, nu=6, nv=4)


ARBOLES = [
    (-4.1, 9.45, TERRAZA, 4.2, 1.2, "redondo", None),
    (0.6, 9.4, TERRAZA, 4.6, 1.3, "redondo", None),
    (9.2, 9.1, TERRAZA, 4.4, 1.3, "paraguas", None),
    (9.2, 3.4, TERRAZA, 3.8, 1.1, "redondo", (0.95, 0.55, 0.12)),
    (2.6, -6.2, 0.0, 4.0, 1.2, "redondo", (0.95, 0.55, 0.12)),
    (2.5, -1.0, 0.0, 3.6, 1.1, "redondo", (0.85, 0.12, 0.12)),
    (-4.2, -1.4, 0.0, 3.4, 1.0, "redondo", (0.85, 0.12, 0.12)),
    (-6.3, -3.4, 0.0, 3.9, 1.1, "paraguas", None),
    (-9.1, -9.2, 0.0, 3.0, 0.9, "redondo", None),
    (-3.0, -9.3, 0.0, 3.2, 0.9, "redondo", None),
]
for i, (x, y, z, h, c, tipo, fr) in enumerate(ARBOLES):
    arbol(x, y, z, h, c, tipo, fr, seed=i * 7 + 3)
    ocupa_circ((x, y), 0.6)
# Shrubs: along the terrace walls' foot and wherever the lawn is free.
for i in range(140):
    x, y = random.uniform(-9.6, 9.6), random.uniform(-9.6, 9.6)
    if not libre(x, y, 0.25):
        continue
    r = random.uniform(0.25, 0.5)
    esfera((x, y, r * 0.35), (r, r, r * 0.75), FOLLAJE, var((0.85, 0.95, 0.8), 0.12), nu=8, nv=5, ruido=0.35, seed=i)
    if random.random() < 0.35:
        fl = random.choice([(0.95, 0.85, 0.2), (0.9, 0.3, 0.55), (0.95, 0.95, 0.95), (0.6, 0.45, 0.9), (0.98, 0.5, 0.2)])
        for k in range(5):
            a = random.uniform(0, TAU)
            esfera((x + r * 0.8 * math.cos(a), y + r * 0.8 * math.sin(a), r * 0.6 + random.uniform(0, 0.15)), 0.05, PLANTA, fl, nu=5, nv=3)
# Flower borders along the main path.
for y in np.arange(-9.6, -7.3, 0.35):
    for x in (-2.15, 0.15):
        if x < -1 and -8.8 < y < -7.6:
            continue
        fl = random.choice([(0.95, 0.85, 0.2), (0.9, 0.3, 0.55), (0.95, 0.95, 0.95), (0.6, 0.45, 0.9)])
        esfera((x, y, 0.12), (0.14, 0.14, 0.1), PLANTA, var((0.36, 0.6, 0.26), 0.1), nu=6, nv=3)
        esfera((x + random.uniform(-0.06, 0.06), y, 0.2), 0.05, PLANTA, fl, nu=5, nv=3)
# Planters with small trees on the house's terrace, either side of the door.
for s in (-1, 1):
    a = PUERTA_A + s * 0.55
    p = CASA + Vector((math.cos(a), math.sin(a))) * (R_CASA + 0.75)
    caja((p.x, p.y, TERRAZA + 0.25), (0.6, 0.6, 0.5), MADERA, C_MAD)
    esfera((p.x, p.y, TERRAZA + 0.9), (0.38, 0.38, 0.5), FOLLAJE, (0.9, 1.0, 0.85), nu=8, nv=5, ruido=0.3, seed=s + 40)
# Flower boxes under the house's windows.
for i in range(1, BAHIAS):
    a = PUERTA_A + TAU * i / BAHIAS
    if not (-math.pi < a - TAU < 0 or -math.pi < a < 0):
        continue
    p = CASA + Vector((math.cos(a), math.sin(a))) * (R_CASA + 0.1)
    caja((p.x, p.y, TERRAZA + 0.78), (0.95, 0.25, 0.16), MADERA, C_MAD_OSC, rz=a + math.pi / 2)
    for k in range(3):
        q = p + Vector((-math.sin(a), math.cos(a))) * (-0.3 + 0.3 * k)
        esfera((q.x, q.y, TERRAZA + 0.92), 0.1, PLANTA, random.choice([(0.92, 0.2, 0.2), (0.95, 0.8, 0.2), (0.85, 0.4, 0.75), (0.4, 0.65, 0.3)]), nu=6, nv=3, ruido=0.3, seed=i * 3 + k)

# ── Build the Blender objects ────────────────────────────────────────────────────────────────────────────────────────
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"


def uv_proyectado(vs, mat):
    """Box-projected UVs for a face: from the axis its normal is nearest to, in metres per repeat."""
    nrm = Vector((0, 0, 0))
    for i in range(len(vs)):
        a, b = vs[i], vs[(i + 1) % len(vs)]
        nrm += Vector(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
    ax = max(range(3), key=lambda k: abs(nrm[k]))
    t = TILE.get(mat, 2.0)
    if ax == 2:
        return [(v.x / t, v.y / t) for v in vs]
    if ax == 0:
        return [(v.y / t, v.z / t) for v in vs]
    return [(v.x / t, v.z / t) for v in vs]


def objeto(m, nombre, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(v) for v in m.v], [], m.f)
    me.update()
    uvs, cols = [], []
    for f, mat, col, uv in zip(m.f, m.mat, m.col, m.uv):
        if uv is None:
            uv = uv_proyectado([m.v[i] for i in f], mat)
        for u in uv:
            uvs.extend(u)
        for _ in f:
            cols.extend((col[0], col[1], col[2], 1.0))
    uvl = me.uv_layers.new(name="UVMap")
    uvl.data.foreach_set("uv", uvs)
    ca = me.color_attributes.new("Color", "BYTE_COLOR", "CORNER")
    ca.data.foreach_set("color_srgb", cols)
    me.color_attributes.active_color = ca
    me.polygons.foreach_set("material_index", m.mat)
    me.polygons.foreach_set("use_smooth", m.liso)
    # Every closed solid's faces outward (the hand-built winding is not trusted); open sheets are left as built.
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.faces.ensure_lookup_table()
    bmesh.ops.recalc_face_normals(bm, faces=[bm.faces[i] for i, fj in enumerate(m.fija) if not fj])
    bm.to_mesh(me)
    bm.free()
    me.update()
    ob = bpy.data.objects.new(nombre, me)
    ob.location = loc
    scene.collection.objects.link(ob)
    return ob


# Materials.
img = {}
col_m, nrm_m = madera_tex()
img["madera"] = (imagen("madera", col_m), imagen("madera-normal", nrm_m, True))
col_p, nrm_p = piedra_tex()
img["piedra"] = (imagen("piedra", col_p), imagen("piedra-normal", nrm_p, True))
col_h, nrm_h = hoja_tex()
img["hoja"] = (imagen("hoja", col_h), imagen("hoja-normal", nrm_h, True))
col_a, nrm_a = agua_tex()
img["agua"] = (imagen("agua", col_a), imagen("agua-normal", nrm_a, True))
img["cesped"] = (imagen("cesped", cesped_tex()), None)
img["tierra"] = (imagen("tierra", tierra_tex()), None)
img["follaje"] = (imagen("follaje", follaje_tex()), None)
img["solar"] = (imagen("solar", solar_tex()), None)


def material(nombre, color=None, rough=0.9, metal=0.0, emis=None, emis_f=0.0, alpha=1.0, doble=False):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    vc = nt.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Color"
    tex, nrm = img.get(nombre, (None, None))
    if tex:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = tex
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        nt.links.new(t.outputs["Color"], mix.inputs[6])
        nt.links.new(vc.outputs["Color"], mix.inputs[7])
        nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    elif color:
        rgb = nt.nodes.new("ShaderNodeRGB")
        rgb.outputs[0].default_value = (*color, 1)
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        nt.links.new(rgb.outputs[0], mix.inputs[6])
        nt.links.new(vc.outputs["Color"], mix.inputs[7])
        nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    else:
        nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    if nrm:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = nrm
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = 0.8
        nt.links.new(t.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    if emis:
        bsdf.inputs["Emission Color"].default_value = (*emis, 1)
        bsdf.inputs["Emission Strength"].default_value = emis_f
    if alpha < 1:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(m, "surface_render_method"):
            m.surface_render_method = "BLENDED"
    m.use_backface_culling = not doble
    return m


MATERIALES = {
    "madera": material("madera", rough=0.85),
    "piedra": material("piedra", rough=0.95),
    "hoja": material("hoja", rough=0.75, doble=True),
    "cesped": material("cesped", rough=1.0),
    "tierra": material("tierra", rough=1.0),
    "agua": material("agua", rough=0.08, metal=0.1, doble=True),
    "vidrio": material("vidrio", color=(0.62, 0.82, 0.92), rough=0.05, metal=0.2, alpha=0.32, doble=True),
    "cristal": material("cristal", color=(0.3, 0.62, 0.92), rough=0.12, metal=0.3, emis=(0.25, 0.55, 0.9), emis_f=0.25),
    "gema": material("gema", color=(0.3, 0.68, 1.0), rough=0.1, emis=(0.15, 0.55, 1.0), emis_f=1.1),
    "follaje": material("follaje", rough=0.85),
    "trigo": material("trigo", rough=0.8, doble=True),
    "metal": material("metal", rough=0.45, metal=0.7),
    "solar": material("solar", rough=0.2, metal=0.4),
    "lona": material("lona", rough=0.9, doble=True),
    "luz": material("luz", color=(1.0, 0.85, 0.55), rough=0.5, emis=(1.0, 0.78, 0.4), emis_f=1.6),
    "planta": material("planta", rough=0.8, doble=True),
}

granja = objeto(GRANJA, "granja-ecologica")
aspas = objeto(ASPAS, "aspas", tuple(HUB))
noria = objeto(RUEDA, "noria", (NORIA.x, NORIA.y, NORIA_Z))
for ob in (granja, aspas, noria):
    for nombre in MATS:
        ob.data.materials.append(MATERIALES[nombre])
    # Drop the materials an object does not use (each glTF primitive is a draw call).
usados = {}
for ob in (granja, aspas, noria):
    idx = sorted({p.material_index for p in ob.data.polygons})
    remap = {old: new for new, old in enumerate(idx)}
    mats = [ob.data.materials[i] for i in idx]
    mi = [remap[p.material_index] for p in ob.data.polygons]
    ob.data.materials.clear()
    for m in mats:
        ob.data.materials.append(m)
    ob.data.polygons.foreach_set("material_index", mi)
    ob.data.update()
    usados[ob.name] = [m.name for m in mats]

# The rotor and the wheel parented to the farm, so the .glb is one tree under «granja-ecologica».
for ob in (aspas, noria):
    ob.parent = granja

tris = sum(len(p.vertices) - 2 for ob in (granja, aspas, noria) for p in ob.data.polygons)
print("GRANJA", {"verts": sum(len(ob.data.vertices) for ob in (granja, aspas, noria)), "tris": tris, "materiales": usados})

# The turning clip «girar» (4 s at 24 fps): the windmill's rotor and the water wheel, to preview in Blender.
scene.render.fps = 24
scene.frame_start, scene.frame_end = 1, 96
for ob, eje, vueltas in ((aspas, 1, 1.0), (noria, 0, -0.5)):
    ob.rotation_mode = "XYZ"
    for fr, k in ((1, 0.0), (97, 1.0)):
        r = [0.0, 0.0, 0.0]
        r[eje] = TAU * vueltas * k
        ob.rotation_euler = r
        ob.keyframe_insert("rotation_euler", frame=fr)
    for fc in (ob.animation_data.action.fcurves if hasattr(ob.animation_data.action, "fcurves") else []):
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"
scene.frame_set(1)

# ── Save, export ─────────────────────────────────────────────────────────────────────────────────────────────────────
if OUT_BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
os.makedirs(os.path.dirname(OUT_GLB) or ".", exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=OUT_GLB, export_format="GLB", export_yup=True, export_animations=False,
    export_vertex_color="ACTIVE", export_image_format="JPEG", export_jpeg_quality=80, export_apply=False,
)
print("GLB", OUT_GLB, os.path.getsize(OUT_GLB))

# ── Renders to check against the sheet ───────────────────────────────────────────────────────────────────────────────
if OUT_RENDERS:
    os.makedirs(OUT_RENDERS, exist_ok=True)
    scene.frame_set(9)
    world = bpy.data.worlds.new("cielo")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.78, 0.86, 0.95, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.85
    scene.world = world
    sol = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
    sol.data.energy = 3.2
    sol.data.color = (1, 0.94, 0.84)
    sol.rotation_euler = (math.radians(48), 0, math.radians(-35))
    scene.collection.objects.link(sol)
    cam = bpy.data.objects.new("camara", bpy.data.cameras.new("camara"))
    cam.data.clip_end = 500
    scene.collection.objects.link(cam)
    scene.camera = cam
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x, scene.render.resolution_y = 1200, 800
    scene.render.image_settings.file_format = "JPEG"
    VISTAS = {
        "iso": ((24.0, -26.0, 20.0), (0.0, 0.5, 2.5), 35, False),         # the sheet's big picture: from the front-right, above
        "frontal": ((0.0, -40.0, 5.0), (0.0, 0.0, 5.0), 50, True),        # the front facade
        "lateral": ((40.0, 0.0, 5.0), (0.0, 0.0, 5.0), 50, True),         # the side facade (from the east)
        "planta": ((0.0, 0.0, 60.0), (0.0, 0.0, 0.0), 50, True),          # the plan from above
        "cerca": ((6.0, -11.0, 4.5), (-2.0, 2.0, 4.0), 30, False),        # the house's door, the stair, the plaza
        "granero": ((-4.0, -6.0, 3.5), (-7.4, 3.0, 3.0), 35, False),      # the barn's front, the wheel, the vertical garden
    }
    for nombre, (pos, mira, lente, orto) in VISTAS.items():
        cam.location = Vector(pos)
        d = Vector(mira) - Vector(pos)
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        cam.data.type = "ORTHO" if orto else "PERSP"
        cam.data.ortho_scale = 24.0 if nombre != "planta" else 33.0
        cam.data.lens = lente
        scene.render.filepath = os.path.join(OUT_RENDERS, f"granja-{nombre}.jpg")
        bpy.ops.render.render(write_still=True)
    print("RENDERS", OUT_RENDERS)
