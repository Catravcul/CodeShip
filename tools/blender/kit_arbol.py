# The kit for Berón's tree-buildings of the savanna (first: centro_entrenamiento.py): procedural textures, a mesh
# collector and the carpenter's parts that their sheets repeat (hewn timber, logs, rope lashings, boulders, ivy, banners),
# plus the orthographic renders that are set beside each sheet. Imported by the buildings' scripts (bpy needed).
# Units: metres, Blender +Z up, the front towards -Y.
import bpy, bmesh, functools, gzip, json, math, os, random, struct
import numpy as np
from mathutils import Vector, Matrix, noise

TAU = 2 * math.pi
Z = Vector((0, 0, 1))
TEX = 512

# ── Textures ─────────────────────────────────────────────────────────────────────────────────────────────────────────


def pnoise(n, sx, sy, power, seed):
    """Tileable noise in -1..1 (sy < sx: streaks along v)."""
    rng = np.random.default_rng(seed)
    kx = np.fft.fftfreq(n)[None, :] * n
    ky = np.fft.fftfreq(n)[:, None] * n
    amp = 1.0 / (1.0 + (kx / sx) ** 2 + (ky / sy) ** 2) ** power
    amp[0, 0] = 0
    f = np.real(np.fft.ifft2(amp * (rng.normal(size=(n, n)) + 1j * rng.normal(size=(n, n)))))
    return f / (np.abs(f).max() + 1e-9)


def voronoi(n, k, seed):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:n, 0:n] / n
    d1, d2, idx = np.full((n, n), 9.0), np.full((n, n), 9.0), np.zeros((n, n), dtype=int)
    for i, (px, py) in enumerate(rng.random((k, 2))):
        dx, dy = np.abs(xx - px), np.abs(yy - py)
        d = np.hypot(np.minimum(dx, 1 - dx), np.minimum(dy, 1 - dy))
        m = d < d1
        d2 = np.where(m, d1, np.minimum(d2, d))
        idx, d1 = np.where(m, i, idx), np.where(m, d, d1)
    return d1, d2, idx


def c255(*c):
    return np.array(c, dtype=np.float32) / 255.0


def lerp(a, b, t):
    return a + (b - a) * np.clip(t, 0, 1)[..., None]


def normal_de(alto, k):
    dx = (np.roll(alto, -1, 1) - np.roll(alto, 1, 1)) * k
    dy = (np.roll(alto, -1, 0) - np.roll(alto, 1, 0)) * k
    nrm = np.dstack([-dx, dy, np.ones_like(dx)])
    return nrm / np.linalg.norm(nrm, axis=2, keepdims=True) * 0.5 + 0.5


# The photographed surfaces (Poly Haven, CC0), cut down by preparar_texturas.py; the palettes are the sheets'.
FOTOS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "texturas")


def foto_tex(nombre, n=TEX):
    return escalar(leer(os.path.join(FOTOS, nombre + ".jpg"))[..., :3], n, n)


def relieve(nombre, k):
    """A photographed normal map, its slopes times k."""
    v = (foto_tex(nombre) * 2 - 1) * (k, k, 1)
    return v / np.linalg.norm(v, axis=2, keepdims=True) * 0.5 + 0.5


def madera_tex():
    """One hewn timber, its grain along v: streaks bending round a few knots, long dark cracks."""
    n = TEX
    yy, xx = np.mgrid[0:n, 0:n] / n
    rng = np.random.default_rng(5)
    desvio, nudo = np.zeros((n, n)), np.zeros((n, n))
    for px, py in rng.random((7, 2)):
        dx, dy = (xx - px + 0.5) % 1 - 0.5, (yy - py + 0.5) % 1 - 0.5
        r2 = (dx / 0.035) ** 2 + (dy / 0.06) ** 2
        desvio += 0.03 * np.sign(dx) * np.exp(-r2 / 5)
        nudo = np.maximum(nudo, np.exp(-r2))
    base = pnoise(n, 46, 2.2, 1.15, 22)
    fina = pnoise(n, 170, 5, 1.0, 23)
    xi = ((xx + desvio) % 1 * n).astype(int) % n
    yi = (yy * n).astype(int)
    veta, fina = base[yi, xi], fina[yi, xi]
    grieta = np.clip((np.abs(pnoise(n, 34, 1.6, 1.3, 29)[yi, xi]) < 0.016) * 1.0, 0, 1)
    real = foto_tex("madera")[yi, xi]  # weathered boards: their grey, bent round the knots like the rest of the grain
    real = (real.mean(2) - real.mean()) / real.std()
    col = lerp(c255(112, 66, 34), c255(238, 172, 104), 0.56 + 0.4 * veta + 0.2 * real)
    col = lerp(col, c255(62, 33, 17), 0.85 * grieta)
    col = lerp(col, c255(64, 36, 20), 0.85 * np.clip(nudo * 1.4 - 0.25, 0, 1))
    return np.clip(col, 0, 1), normal_de(0.25 * veta + 0.1 * fina + 0.16 * real - 0.8 * grieta - 0.5 * nudo, 3.0)


def testa_tex():
    """The sawn end of a log (u, v centred): its rings, the radial cracks, the darker rim."""
    n = 256
    yy, xx = np.mgrid[0:n, 0:n] / n - 0.5
    w = pnoise(n, 5, 5, 1.4, 41)
    r, a = np.hypot(xx, yy) * (1 + 0.1 * w), np.arctan2(yy, xx)
    aros = 0.5 + 0.5 * np.sin(r * 2 * math.pi * 26 + 2 * w)
    col = lerp(c255(176, 118, 66), c255(226, 172, 110), aros)
    raja = np.zeros((n, n))
    for q in (0.3, 1.5, 2.9, 4.2, 5.3):
        d = np.abs((a - q + 0.25 * w + math.pi) % TAU - math.pi) * r
        raja = np.maximum(raja, (d < 0.005) * (r > 0.05) * (r < 0.42))
    col = lerp(col, c255(84, 50, 28), 0.8 * raja + np.clip((r - 0.44) * 14, 0, 1))
    return np.clip(col, 0, 1), None


def piedra_tex():
    n = TEX
    real = foto_tex("piedra")
    gris = real.mean(2, keepdims=True)
    col = (real * 0.55 + gris * 0.45) * (1.2, 1.17, 1.1)  # nearer the sheets' grey than the desert's pink
    raja = np.clip(1 - np.abs(pnoise(n, 9, 9, 1.2, 36)) / 0.014, 0, 1)
    col = lerp(col, c255(74, 70, 64), 0.6 * raja)
    liq = np.clip((pnoise(n, 12, 12, 1.15, 37) - 0.42) * 6, 0, 1)
    col = lerp(col, c255(150, 152, 112), 0.5 * liq)
    return np.clip(col, 0, 1), relieve("piedra-normal", 1.5)


def musgo_tex():
    n = TEX
    real = foto_tex("musgo")
    v = real.mean(2)
    v = (v - v.mean()) / v.std()
    liq = np.clip((real[..., 1] - real[..., 2]) * 5, 0, 1)  # where the photograph is green
    d1, d2, _ = voronoi(n, 900, 81)
    cojin = np.clip((d2 - d1) * 45, 0, 1)  # the cushions it grows in
    col = lerp(c255(48, 66, 24), c255(142, 164, 56), 0.3 + 0.16 * v + 0.28 * liq + 0.22 * cojin)
    return np.clip(col, 0, 1), normal_de(0.5 * cojin + 0.25 * v, 1.8)


def cuerda_tex():
    """Rope: three strands twisted (u along it, v round it)."""
    n = 256
    yy, xx = np.mgrid[0:n, 0:n] / n
    t = (xx * 4 + yy * 2) % 1
    lomo = np.sin(np.pi * t)
    fib = pnoise(n, 60, 60, 1.0, 12)
    col = lerp(c255(104, 70, 34), c255(226, 186, 120), lomo ** 0.8 + 0.22 * fib)
    return np.clip(col, 0, 1), normal_de(lomo + 0.1 * fib, 4.0)


def tela_tex():
    n = 256
    yy, xx = np.mgrid[0:n, 0:n]
    trama = ((xx // 2 + yy // 2) % 2) * 0.05
    col = lerp(c255(206, 194, 166), c255(242, 234, 212), 0.6 + 0.4 * pnoise(n, 6, 4, 1.3, 61) - trama)
    return np.clip(col, 0, 1), None


# The lotus of the sheets: the outer petals, the tall one and the heart, as polygons in -1..1 (y up).
def petalo(ang, largo, ancho, base=(0.0, -0.72), n=14):
    d, s = Vector((math.sin(ang), math.cos(ang))), Vector((math.cos(ang), -math.sin(ang)))
    b = Vector(base)
    lado = []
    for i in range(n + 1):
        t = i / n
        lado.append((t, ancho * max(0.0, math.sin(math.pi * t ** 0.85)) ** 0.9 * (1 - 0.25 * t)))
    return [b + d * (largo * t) + s * w for t, w in lado] + [b + d * (largo * t) - s * w for t, w in reversed(lado[1:-1])]


LOTO = [petalo(a, l, w) for a, l, w in (
    (-1.42, 0.95, 0.15), (1.42, 0.95, 0.15), (-1.0, 1.2, 0.24), (1.0, 1.2, 0.24),
    (-0.52, 1.45, 0.3), (0.52, 1.45, 0.3), (0.0, 1.72, 0.34), (0.0, 0.95, 0.17))]


def dentro(poly, X, Y):
    m = np.zeros(X.shape, dtype=bool)
    for i in range(len(poly)):
        (x0, y0), (x1, y1) = poly[i], poly[(i + 1) % len(poly)]
        m ^= ((y0 > Y) != (y1 > Y)) & (X < (x1 - x0) * (Y - y0) / ((y1 - y0) or 1e-9) + x0)
    return m


def loto_mascara(n, alto, cx=0.0, cy=0.0, r=1.0):
    """Over an n x alto picture whose half-width is 1: (petal fill, petal outline), the heart on top."""
    Y, X = np.mgrid[0:alto, 0:n]
    X, Y = ((X + 0.5) / n * 2 - 1 - cx) / r, (alto / n - (Y + 0.5) / n * 2 - cy) / r
    lleno, trazo = np.zeros((alto, n)), np.zeros((alto, n))
    for p in LOTO:
        c = sum(p, Vector((0, 0))) / len(p)
        fuera = dentro(p, X, Y)
        den = dentro([c + (q - c) * 0.78 for q in p], X, Y)
        trazo = np.where(fuera, (~den) * 1.0, trazo)
        lleno = np.where(fuera, den * 1.0, lleno)
    return lleno, trazo


def estandarte_tex(fondo=(238, 230, 208), hoja=(46, 112, 40)):
    """The banner's face, 1 wide x 2.75 tall (0,80 x 2,20 m): cream cloth, the green lotus, the gold hem."""
    n, h = 256, 704
    lleno, trazo = loto_mascara(n, h, 0.0, 0.35, 0.66)
    t = pnoise(max(n, h), 8, 3, 1.2, 62)[:h, :n]
    col = lerp(c255(*fondo) * 0.84, c255(*fondo), 0.6 + 0.6 * t)
    col = lerp(col, c255(*hoja), lleno)
    col = lerp(col, c255(*hoja) * 0.55, trazo * 0.9)
    xx = np.abs((np.mgrid[0:h, 0:n][1] + 0.5) / n * 2 - 1)
    col = lerp(col, c255(214, 168, 62), (xx > 0.9) * 1.0)
    return np.clip(col, 0, 1), None


def tallado_tex():
    """Carved wood: the lotus cut into a board."""
    n = 256
    lleno, trazo = loto_mascara(n, n, 0.0, 0.08, 0.86)
    col, _ = madera_tex()
    col = col[:n, :n] * 1.02
    col = lerp(col, col * 0.45, trazo)
    col = lerp(col, col * 0.82, lleno)
    return np.clip(col, 0, 1), normal_de(-(trazo + 0.4 * lleno), 2.0)


def hiedra_tex():
    """A spray of ivy on transparent ground (the foliage's cards): some twenty pointed leaves, each with its midrib."""
    n = 256
    Y, X = np.mgrid[0:n, 0:n]
    X, Y = X / n * 2 - 1, 1 - Y / n * 2
    rng = np.random.default_rng(9)
    col, alfa = np.zeros((n, n, 3)) + c255(84, 124, 34), np.zeros((n, n))
    for i in range(26):
        r, a = 0.74 * math.sqrt(rng.random()), rng.random() * TAU
        ox, oy = r * math.cos(a), r * math.sin(a)
        g = a + rng.uniform(-0.8, 0.8)
        largo, ancho = rng.uniform(0.3, 0.46), rng.uniform(0.11, 0.16)
        u = (X - ox) * math.cos(g) + (Y - oy) * math.sin(g) + largo / 2
        w = -(X - ox) * math.sin(g) + (Y - oy) * math.cos(g)
        t = np.clip(u / largo, 0, 1)
        m = (u > 0) & (u < largo) & (np.abs(w) < ancho * np.sin(np.pi * t ** 0.65))
        k = rng.random()
        tono = c255(62, 92, 18) * (1 - k) + c255(186, 196, 48) * k
        hoja = tono[None, None, :] * (0.78 + 0.34 * t + 0.1 * np.sign(w))[..., None]
        hoja = np.where((np.abs(w) < 0.008)[..., None], c255(196, 212, 104), hoja)
        col, alfa = np.where(m[..., None], hoja, col), np.where(m, 1.0, alfa)
    return np.clip(col, 0, 1), None, alfa


def emblema_tex():
    """The deck's emblem, laid over its boards: the red lotus inside its ring, the wood showing between."""
    n = 256
    lleno, trazo = loto_mascara(n, n, 0.0, 0.0, 0.62)
    Y, X = np.mgrid[0:n, 0:n] / n * 2 - 1
    r, gasto = np.hypot(X, Y), pnoise(n, 60, 60, 0.9, 71)
    aro = (r > 0.84) & (r < 0.99)
    col = np.zeros((n, n, 3)) + c255(146, 48, 30)
    col = np.where((lleno > 0)[..., None], c255(176, 58, 34), np.where((trazo > 0)[..., None], c255(88, 30, 18), col))
    return col * (0.9 + 0.2 * gasto[..., None]), None, ((aro | (lleno + trazo > 0)) & (gasto < 0.62)) * 1.0


def flores_tex():
    """A spray of purple flowers among leaves (the planters and the green roofs)."""
    col, _, alfa = hiedra_tex()
    n = 256
    Y, X = np.mgrid[0:n, 0:n]
    X, Y = X / n * 2 - 1, 1 - Y / n * 2
    rng = np.random.default_rng(19)
    for i in range(30):
        r, a, e = 0.8 * math.sqrt(rng.random()), rng.random() * TAU, rng.uniform(0.11, 0.17)
        dx, dy = (X - r * math.cos(a)) / e, (Y - r * math.sin(a)) / e
        d, g = np.hypot(dx, dy), np.arctan2(dy, dx) + rng.random() * 6
        m = d < 0.62 + 0.38 * np.abs(np.cos(g * 2.5))
        k = rng.random()
        c = c255(132, 72, 178) * (1 - k) + c255(206, 150, 226) * k
        col = np.where(m[..., None], np.where((d < 0.22)[..., None], c255(250, 220, 110), c * (0.7 + 0.35 * d)[..., None]), col)
        alfa = np.where(m, 1.0, alfa)
    return np.clip(col, 0, 1), None, alfa


def glicina_tex():
    """A hanging raceme of wisteria: florets in a cone, pale at its top, deep purple at its tip."""
    h, n = 256, 128
    Y, X = np.mgrid[0:h, 0:n]
    X, Y = X / n * 2 - 1, Y / h
    rng = np.random.default_rng(29)
    col, alfa = np.zeros((h, n, 3)) + c255(150, 100, 190), np.zeros((h, n))
    for i in range(170):
        t = rng.random() ** 0.8
        x, y, e = rng.uniform(-0.8, 0.8) * (1 - t) ** 0.6, 0.04 + 0.92 * t, rng.uniform(0.1, 0.17) * (1 - 0.4 * t)
        m = ((X - x) / e) ** 2 + ((Y - y) / (e * 0.5)) ** 2 < 1
        c = (c255(214, 180, 236) * (1 - t) + c255(112, 62, 164) * t) * rng.uniform(0.8, 1.1)
        col, alfa = np.where(m[..., None], c, col), np.where(m, 1.0, alfa)
    return np.clip(col, 0, 1), None, alfa


def corteza_tex():
    """The living trees' bark (a photograph), warmed towards the sheet's brown."""
    real = foto_tex("corteza")
    v = real.mean(2, keepdims=True)
    return np.clip((real * 0.6 + v * 0.4) * (1.42, 1.12, 0.84), 0, 1), relieve("corteza-normal", 1.2)


def ficus_tex():
    """The pale bark of the Matriz's great figs (its concept picture): the same photograph, paler and warmer."""
    real = foto_tex("corteza")
    v = real.mean(2, keepdims=True)
    return np.clip((real * 0.45 + v * 0.55) * (1.45, 1.25, 1.0) + (0.14, 0.11, 0.07), 0, 1), relieve("corteza-normal", 1.2)


def follaje_tex():
    """A bough of a crown: many small leaves, dark inside and light at its edge."""
    n = 256
    Y, X = np.mgrid[0:n, 0:n]
    X, Y = X / n * 2 - 1, 1 - Y / n * 2
    rng = np.random.default_rng(57)
    col, alfa = np.zeros((n, n, 3)) + c255(50, 78, 22), np.zeros((n, n))
    for i in range(150):
        r, a = 0.86 * math.sqrt(rng.random()), rng.random() * TAU
        ox, oy, g = r * math.cos(a), r * math.sin(a), a + rng.uniform(-0.9, 0.9)
        largo, ancho = rng.uniform(0.17, 0.27), rng.uniform(0.05, 0.075)
        u = (X - ox) * math.cos(g) + (Y - oy) * math.sin(g) + largo / 2
        w = -(X - ox) * math.sin(g) + (Y - oy) * math.cos(g)
        t = np.clip(u / largo, 0, 1)
        m = (u > 0) & (u < largo) & (np.abs(w) < ancho * np.sin(np.pi * t ** 0.7))
        hoja = lerp(c255(70, 108, 30), c255(204, 222, 92), np.full((n, n), 0.45 * i / 150 + 0.55 * rng.random())) * (0.82 + 0.25 * t)[..., None]
        col, alfa = np.where(m[..., None], hoja, col), np.where(m, 1.0, alfa)
    return np.clip(col, 0, 1), None, alfa


def helecho_tex():
    return np.clip(foto_tex("helecho") * (1.25, 1.2, 1.0), 0, 1), None


def libros_tex():
    """A shelf's row of books, spines out: 1 wide x 0.5 tall."""
    n, h = 256, 128
    rng = np.random.default_rng(83)
    col = np.zeros((h, n, 3)) + c255(44, 26, 14)
    x = 0
    while x < n:
        w, alto = int(rng.integers(6, 15)), rng.uniform(0.66, 0.93)
        c = np.array([c255(124, 44, 30), c255(40, 82, 60), c255(36, 66, 96), c255(168, 120, 52), c255(206, 188, 150), c255(92, 58, 34)][rng.integers(6)]) * rng.uniform(0.75, 1.15)
        y0, x1 = int(h * (1 - alto)), min(n, x + w)
        perfil = 0.72 + 0.4 * np.sin(np.pi * (np.arange(x1 - x) + 0.5) / w)
        col[y0:, x:x1] = c[None, None] * perfil[None, :, None]
        for f in (0.2, 0.78):
            y = y0 + int((h - y0) * f)
            col[y:y + 3, x + 1:x1 - 1] = c255(222, 184, 96)
        x += w + (1 if rng.random() < 0.8 else 6)
    return np.clip(col, 0, 1), None


def pantalla_tex():
    """A dark board with its cyan drawings: the armillary rings, a graph and a molecule."""
    n = 256
    Y, X = np.mgrid[0:n, 0:n]
    X, Y = X / n * 2 - 1, 1 - Y / n * 2
    luz = np.zeros((n, n))
    linea = lambda d, g=0.012: np.clip(1.6 - np.abs(d) / g, 0, 1)
    for a, b in ((0.46, 0.46), (0.46, 0.17), (0.17, 0.46), (0.3, 0.3)):
        luz = np.maximum(luz, linea((np.hypot((X + 0.32) / a, (Y - 0.14) / b) - 1) * min(a, b)))
    luz = np.maximum(luz, linea(Y + 0.62 - 0.12 * np.sin(X * 11) * np.exp(-X * X)) * (np.abs(X) < 0.82))
    for cx, cy in ((0.45, 0.5), (0.72, 0.34), (0.72, 0.04), (0.45, -0.12), (0.2, 0.04), (0.2, 0.34)):
        luz = np.maximum(luz, linea(np.hypot(X - cx, Y - cy) - 0.05))
    hexa = np.maximum(np.abs(X - 0.46) * 0.866 + np.abs(Y - 0.19) * 0.5, np.abs(Y - 0.19))
    luz = np.maximum(luz, linea(hexa - 0.25))
    reja = np.maximum(linea((X * 8) % 1 - 0.5, 0.03), linea((Y * 8) % 1 - 0.5, 0.03)) * 0.13
    col = lerp(c255(8, 42, 52), c255(120, 244, 250), np.maximum(luz, reja))
    marco = np.maximum(np.abs(X), np.abs(Y)) > 0.95
    return np.clip(np.where(marco[..., None], c255(176, 130, 58), col), 0, 1), None


def imagen(nombre, arr, normal=False, alfa=None):
    h, w = arr.shape[:2]
    img = bpy.data.images.new(nombre, w, h, alpha=alfa is not None)
    if normal:
        img.colorspace_settings.name = "Non-Color"
    a = np.ones((h, w)) if alfa is None else alfa
    img.pixels.foreach_set(np.dstack([arr, a]).astype(np.float32)[::-1].ravel())
    img.pack()
    return img


# ── Materials ────────────────────────────────────────────────────────────────────────────────────────────────────────

# name: (texture maker, roughness, metal, emission strength, flat colour)
DEF_MAT = {
    "madera": (madera_tex, 0.8, 0, 0, None),
    "testa": (testa_tex, 0.85, 0, 0, None),
    "tallado": (tallado_tex, 0.75, 0, 0, None),
    "piedra": (piedra_tex, 0.92, 0, 0, None),
    "musgo": (musgo_tex, 1.0, 0, 0, None),
    "cuerda": (cuerda_tex, 0.95, 0, 0, None),
    "tela": (tela_tex, 0.95, 0, 0, None),
    "estandarte": (lambda: estandarte_tex((216, 216, 224), (196, 84, 26)), 0.9, 0, 0, None),
    "hiedra": (hiedra_tex, 0.7, 0, 0, None),
    "emblema": (emblema_tex, 0.85, 0, 0, None),
    "flores": (flores_tex, 0.7, 0, 0, None),
    "glicina": (glicina_tex, 0.7, 0, 0, None),
    "corteza": (corteza_tex, 0.95, 0, 0, None),
    "follaje": (follaje_tex, 0.75, 0, 0, None),
    "helecho": (helecho_tex, 0.7, 0, 0, None),
    "color": (None, 0.7, 0, 0, (1, 1, 1)),
    "metal": (None, 0.4, 0.8, 0, (1, 1, 1)),
    "luz": (None, 0.5, 0, 1.15, (1.0, 0.42, 0.08)),
    "agua": (None, 0.08, 0, 0, (0.2, 0.5, 0.68)),
    "calida": (madera_tex, 0.8, 0, 0, None),  # the wood inside a lit room: the page gives it the lamps' glow
    "vidrio": (None, 0.08, 0, 0, (0.42, 0.74, 0.78)),
    "cian": (None, 0.35, 0, 0.9, (0.12, 0.78, 0.86)),  # the sheets' «cristal tecnológico»: lamps, flasks, holograms
    "pendon": (lambda: estandarte_tex((30, 74, 50), (222, 176, 74)), 0.9, 0, 0, None),
    "libros": (libros_tex, 0.85, 0, 0, None),
    "pantalla": (pantalla_tex, 0.4, 0, 1.0, (0.02, 0.12, 0.14)),
    "ficus": (ficus_tex, 0.9, 0, 0, None),
    "interior": (None, 1.0, 0, 0, (1, 1, 1)),  # a glass room's painted inside: the game draws there its picture from within
    "savia": (None, 0.3, 0, 1.0, (0.5, 0.84, 1.0)),  # white-blue sap light (the Matriz's tree of water, S06)
}
ALFA = {"vidrio": 0.3}  # see-through, blended
EMIS_TEX = set()  # names whose own picture glows (a painted room seen through glass), not a flat colour
UNA_CARA = set()  # names seen from one side only (a painted room's shell: from outside one sees its far half's inside)
MATS = list(DEF_MAT)
MADERA, TESTA, TALLADO, PIEDRA, MUSGO, CUERDA, TELA, ESTANDARTE, HIEDRA, EMBLEMA, FLORES, GLICINA, CORTEZA, FOLLAJE, HELECHO, COLOR, METAL, LUZ, AGUA, CALIDA, VIDRIO, CIAN, PENDON, LIBROS, PANTALLA, FICUS, INTERIOR, SAVIA = range(len(MATS))
TILE = {CORTEZA: 2.6, FICUS: 2.6, MADERA: 1.0, CALIDA: 1.0, PIEDRA: 1.6, MUSGO: 0.8, TELA: 0.5, CUERDA: 0.25}
_mats = {}
_textura = functools.lru_cache(None)(lambda hacer: hacer())  # drawn once, however many scenes


def material(i):
    if i in _mats:
        return _mats[i]
    nombre = MATS[i]
    hacer, rough, metal, emis, plano = DEF_MAT[nombre]
    m = _mats[i] = bpy.data.materials.new(nombre)
    m.use_nodes = True
    m.use_backface_culling = nombre in UNA_CARA
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    vc = nt.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Color"
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0
    nt.links.new(vc.outputs["Color"], mix.inputs[7])
    if hacer:
        col, nrm, *alfa = _textura(hacer)
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = imagen(nombre, col, alfa=alfa[0] if alfa else None)
        nt.links.new(t.outputs["Color"], mix.inputs[6])
        if alfa:  # a cut-out: alpha test, not blending
            corte = nt.nodes.new("ShaderNodeMath")
            corte.operation = "GREATER_THAN"
            corte.inputs[1].default_value = 0.5
            nt.links.new(t.outputs["Alpha"], corte.inputs[0])
            nt.links.new(corte.outputs[0], p.inputs["Alpha"])
        if nrm is not None:
            tn = nt.nodes.new("ShaderNodeTexImage")
            tn.image = imagen(nombre + "-normal", nrm, True)
            nm = nt.nodes.new("ShaderNodeNormalMap")
            nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
            nt.links.new(nm.outputs["Normal"], p.inputs["Normal"])
    else:
        mix.inputs[6].default_value = (*plano, 1)
    if nombre in ALFA:
        p.inputs["Alpha"].default_value = ALFA[nombre]
        m.surface_render_method = "BLENDED"
    nt.links.new(mix.outputs[2], p.inputs["Base Color"])
    if emis:
        p.inputs["Emission Color"].default_value = (*plano, 1)
        p.inputs["Emission Strength"].default_value = emis
        if hacer and nombre in EMIS_TEX:
            nt.links.new(mix.outputs[2], p.inputs["Emission Color"])
    return m


# ── The mesh collector ───────────────────────────────────────────────────────────────────────────────────────────────


# The smallest part (m across) each level of detail keeps: near, middle, far.
UMBRAL = (0.0, 1.2, 3.0)


class Malla:
    """Faces with their material, colour and UVs; a transform stack (con) places the parts added inside it."""

    def __init__(self, nombre, semilla=1):
        self.nombre, self.M = nombre, Matrix.Identity(4)
        self.v, self.f, self.mat, self.col, self.uv, self.liso, self.fija = [], [], [], [], [], [], []
        self.nivel = []  # per face: the part's size, or the levels it belongs to
        self.rng = random.Random(semilla)

    def con(self, M):
        return _Con(self, M)

    def add(self, vs, fs, mat, col=(1, 1, 1), uvs=None, liso=False, fija=False, nivel=None):
        """fija: an open sheet (cloth, ivy) whose winding is kept; the closed solids' faces are turned outward."""
        b = len(self.v)
        if nivel is None:
            nivel = sum((max(v[k] for v in vs) - min(v[k] for v in vs)) ** 2 for k in range(3)) ** 0.5
        self.nivel.extend([nivel] * len(fs))
        self.v.extend(self.M @ Vector(v) for v in vs)
        for i, f in enumerate(fs):
            self.f.append([b + j for j in f])
            self.mat.append(mat)
            self.col.append(col)
            self.uv.append(uvs[i] if uvs else uv_caja([Vector(vs[j]) for j in f], TILE.get(mat, 1.0)))
            self.liso.append(liso)
            self.fija.append(fija)

    def var(self, c=(1, 1, 1), d=0.12):
        k = 1 + self.rng.uniform(-d, d)
        return tuple(min(1.0, max(0.0, x * k)) for x in c)

    def en_nivel(self, L):
        """The faces that level of detail L draws."""
        return [i for i, n in enumerate(self.nivel) if (L in n if isinstance(n, tuple) else n >= UMBRAL[L])]

    def tris(self, L=0):
        return sum(len(self.f[i]) - 2 for i in self.en_nivel(L))

    def objeto(self, col=None, L=0, filtro=None):
        """filtro: which faces (by their index) go in, if not all of that level."""
        me = bpy.data.meshes.new(self.nombre)
        ix = [i for i in self.en_nivel(L) if filtro is None or filtro(i)]
        caras, mat, colores, uvs, liso, fija = ([q[i] for i in ix] for q in (self.f, self.mat, self.col, self.uv, self.liso, self.fija))
        viejos = sorted({v for f in caras for v in f})
        nuevo = {v: i for i, v in enumerate(viejos)}
        me.from_pydata([tuple(self.v[v]) for v in viejos], [], [[nuevo[v] for v in f] for f in caras])
        usados = sorted(set(mat))
        for i in usados:
            me.materials.append(material(i))
        me.uv_layers.new(name="UVMap").data.foreach_set("uv", [x for uv in uvs for p in uv for x in p])
        ca = me.color_attributes.new("Color", "BYTE_COLOR", "CORNER")
        ca.data.foreach_set("color_srgb", [x for f, c in zip(caras, colores) for _ in f for x in (*c, 1.0)])
        me.color_attributes.active_color = ca
        me.polygons.foreach_set("material_index", [usados.index(m) for m in mat])
        me.polygons.foreach_set("use_smooth", liso)
        bm = bmesh.new()
        bm.from_mesh(me)
        bm.faces.ensure_lookup_table()
        bmesh.ops.recalc_face_normals(bm, faces=[bm.faces[i] for i, q in enumerate(fija) if not q])
        bm.to_mesh(me)
        bm.free()
        me.set_sharp_from_angle(angle=math.radians(52))
        ob = bpy.data.objects.new(self.nombre, me)
        (col or bpy.context.scene.collection).objects.link(ob)
        return ob


class _Con:
    def __init__(self, m, M):
        self.m, self.N = m, M

    def __enter__(self):
        self.antes = self.m.M
        self.m.M = self.antes @ self.N

    def __exit__(self, *a):
        self.m.M = self.antes


def uv_caja(vs, t):
    n = Vector((0, 0, 0))
    for i in range(len(vs)):
        a, b = vs[i], vs[(i + 1) % len(vs)]
        n += Vector(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
    ax = max(range(3), key=lambda k: abs(n[k]))
    i, j = ((1, 2), (0, 2), (0, 1))[ax]
    return [(v[i] / t, v[j] / t) for v in vs]


def giro(a, c=(0, 0, 0)):
    """Turned a (rad) about the vertical, then moved to c."""
    return Matrix.Translation(Vector(c)) @ Matrix.Rotation(a, 4, "Z")


def marco(p0, p1, up=Z):
    """The frame at p0 whose Z runs to p1 and whose Y is nearest to up; and the length."""
    p0, d = Vector(p0), Vector(p1) - Vector(p0)
    L = d.length
    d = d / L
    u = Vector(up)
    if abs(d.dot(u)) > 0.97:
        u = Vector((0, 1, 0)) if abs(d.y) < 0.9 else Vector((1, 0, 0))
    s = u.cross(d).normalized()
    u = d.cross(s)
    M = Matrix((s, u, d)).transposed().to_4x4()
    M.translation = p0
    return M, L


# ── The carpenter's parts ────────────────────────────────────────────────────────────────────────────────────────────


def barra(m, p0, p1, sec, mat=MADERA, col=None, up=Z, tramos=1, r1=1.0, tosco=0.0, testa=True, curva=None, liso=None):
    """A timber from p0 to p1 with the section polygon sec [(x, y)], its grain along it, sawn ends; r1 tapers it, tosco
    roughens it, curva(t) -> (dx, dy) bends it."""
    M, L = marco(p0, p1, up)
    col = m.var() if col is None else col
    liso = isinstance(sec, Redondo) if liso is None else liso
    n, s0 = len(sec), m.rng.random() * 50
    vs = []
    for k in range(tramos + 1):
        t = k / tramos
        e = 1 + (r1 - 1) * t
        cx, cy = curva(t) if curva else (0, 0)
        for x, y in sec:
            q = e * (1 + tosco * noise.noise(Vector((x * 4 + s0, y * 4, t * L * 0.9))))
            vs.append(M @ Vector((x * q + cx, y * q + cy, t * L)))
    per = [0.0]
    for i in range(n):
        per.append(per[-1] + math.dist(sec[i], sec[(i + 1) % n]))
    u0, v0 = m.rng.random(), m.rng.random()
    T = TILE.get(mat, 1.0)
    fs, uvs = [], []
    for k in range(tramos):
        for i in range(n):
            j = (i + 1) % n
            fs.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
            a, b = v0 + k * L / tramos / T, v0 + (k + 1) * L / tramos / T
            uvs.append([(u0 + per[i] / T, a), (u0 + per[i + 1] / T, a), (u0 + per[i + 1] / T, b), (u0 + per[i] / T, b)])
    R = max(max(abs(x), abs(y)) for x, y in sec) * 2.04
    tapa = [(x / R + 0.5, y / R + 0.5) for x, y in sec]
    b = len(m.col)
    m.add(vs, fs, mat, col, uvs, liso=liso)
    if n == 8 and mat == MADERA and not liso:
        lados = [per[i + 1] - per[i] for i in range(n)]
        for k in range(len(fs)):
            if lados[k % n] > 0.35 * max(lados):
                m.col[b + k] = tuple(0.8 * x for x in col)
    # The two ends share the sides' vertices, so the solid is closed and its faces can be turned outward.
    b = len(m.v) - len(vs)
    for idx, uv in (([b + i for i in reversed(range(n))], tapa[::-1]), ([b + tramos * n + i for i in range(n)], tapa)):
        m.f.append(idx)
        m.mat.append(TESTA if testa else mat)
        m.col.append(col)
        m.uv.append(uv)
        m.liso.append(False)
        m.fija.append(False)
        m.nivel.append(m.nivel[-1])


def rect(w, h, bisel=0.12):
    """A w x h section with its edges chamfered (bisel of the smaller side)."""
    if max(w, h) < 0.19:  # a thin stick: its chamfer would never be seen
        return [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
    b = min(w, h) * bisel
    x, y = w / 2, h / 2
    return [(-x + b, -y), (x - b, -y), (x, -y + b), (x, y - b), (x - b, y), (-x + b, y), (-x, y - b), (-x, -y + b)]


class Redondo(list):
    """A round section: its sides are shaded smooth."""


def redondo(r, n=10):
    return Redondo((r * math.cos(TAU * i / n), r * math.sin(TAU * i / n)) for i in range(n))


def viga(m, p0, p1, w, h, **k):
    barra(m, p0, p1, rect(w, h), **k)


def tronco(m, p0, p1, r, r1=None, n=10, **k):
    L = (Vector(p1) - Vector(p0)).length
    k.setdefault("tosco", 0.12)
    k.setdefault("tramos", max(1, round(L / 0.7)))
    barra(m, p0, p1, redondo(r, n), r1=(r1 or r) / r, **k)


def caja(m, c, s, mat=MADERA, col=None, M=None, bisel=0.08):
    """A chamfered block, its grain along its longest side."""
    c, e = Vector(c), max(range(3), key=lambda i: s[i])
    d = Vector((0, 0, 0))
    d[e] = s[e] / 2
    up = Z if e != 2 else Vector((0, 1, 0))
    w, h = (s[1], s[2]) if e == 0 else (s[0], s[2]) if e == 1 else (s[0], s[1])
    with m.con(M or Matrix.Identity(4)):
        barra(m, c - d, c + d, rect(w, h, bisel), mat, col, up=up, testa=mat == MADERA)


def clavo(m, p, n, r=0.025, col=(0.3, 0.22, 0.16)):
    """A dark peg's head on a face at p with normal n."""
    p, n = Vector(p), Vector(n).normalized()
    barra(m, p - n * 0.01, p + n * r * 0.6, redondo(r, 6), COLOR, col, testa=False)


def tubo(m, pts, r, mat, n=6, cerrado=False, col=(1, 1, 1), paso=0.25):
    """A round tube along pts (rope, gutter pipes, vines): u along it."""
    pts = [Vector(p) for p in pts]
    P = len(pts)
    vs, u, largo = [], [], 0.0
    nr = None
    for i, p in enumerate(pts):
        a = pts[(i - 1) % P] if cerrado or i else p
        b = pts[(i + 1) % P] if cerrado or i < P - 1 else p
        t = (b - a).normalized()
        if nr is None:
            nr = t.cross(Z if abs(t.z) < 0.9 else Vector((1, 0, 0))).normalized()
        nr = (nr - t * nr.dot(t)).normalized()
        bi = t.cross(nr)
        rr = r(i / (P - 1)) if callable(r) else r
        vs += [p + (nr * math.cos(TAU * k / n) + bi * math.sin(TAU * k / n)) * rr for k in range(n)]
        if i:
            largo += (p - pts[i - 1]).length
        u.append(largo / paso)
    fs, uvs = [], []
    for i in range(P if cerrado else P - 1):
        j = (i + 1) % P
        uj = u[j] if j else u[-1] + (pts[0] - pts[-1]).length / paso
        for k in range(n):
            q = (k + 1) % n
            fs.append((i * n + k, i * n + q, j * n + q, j * n + k))
            uvs.append([(u[i], k / n), (u[i], (k + 1) / n), (uj, (k + 1) / n), (uj, k / n)])
    if not cerrado:
        fs += [tuple(range(n))[::-1], tuple((P - 1) * n + k for k in range(n))]
        uvs += [[(0, 0)] * n, [(0, 0)] * n]
    m.add(vs, fs, mat, col, uvs, liso=True)


def atado(m, p, eje, r, vueltas=3, g=0.035, n=14, tosco=0.03, lados=5):
    """A rope lashing: vueltas turns round the axis eje at p (r, or (rx, ry)), in one corrugated band; seen only from near."""
    M, _ = marco(p, Vector(p) + Vector(eje))
    rx, ry = r if isinstance(r, tuple) else (r, r)
    n, k, s0 = max(8, min(n, 18)), vueltas * 2 + 1, m.rng.random() * 40
    vs = []
    for j in range(k):
        for i in range(n):
            a = TAU * i / n
            q = (g * 0.95 if j % 2 else -g * 0.25) + max(rx, ry) * tosco * noise.noise(Vector((math.cos(a) * 2 + s0, math.sin(a) * 2, j * 0.4)))
            vs.append(M @ Vector(((rx + q) * math.cos(a), (ry + q) * math.sin(a), (j / 2 - vueltas / 2) * 2 * g)))
    T, fs, uvs = TILE[CUERDA], [], []
    for j in range(k - 1):
        for i in range(n):
            q = (i + 1) % n
            fs.append((j * n + i, j * n + q, (j + 1) * n + q, (j + 1) * n + i))
            u0, u1 = TAU * rx * i / n / T, TAU * rx * (i + 1) / n / T
            uvs.append([(j / 2, u0), (j / 2, u1), (j / 2 + 0.5, u1), (j / 2 + 0.5, u0)])
    m.add(vs, fs, CUERDA, m.var((1, 1, 1), 0.08), uvs, liso=True, fija=True, nivel=(0,))


def roca(m, c, s, semilla, rz=0.0, musgo=0.35, cortes=9):
    """A chiselled boulder of size s = (x, y, z) standing on its c: a tapered block whose corners and edges are split off
    by a few flat cuts, then worn; moss on some of the small faces that look up, as much as musgo."""
    rng = random.Random(semilla)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2)
    for v in bm.verts:
        e = 1 - (0.3 * rng.random() + 0.12 if v.co.z > 0 else 0)
        v.co = Vector((v.co.x * e, v.co.y * e, v.co.z)) + Vector([rng.uniform(-0.17, 0.17) for _ in range(3)])
    for i in range(cortes):
        # The cuts go for the corners (i even) and the standing edges (odd): the block keeps its flat top and faces.
        q = Vector((rng.choice((-1, 1)), rng.choice((-1, 1)), 0 if i % 2 else rng.choice((-0.7, 1))))
        n = Vector([a * rng.uniform(0.55, 1.2) for a in q] if q.z else (q.x * rng.uniform(0.5, 1), q.y * rng.uniform(0.5, 1), rng.uniform(-0.1, 0.35))).normalized()
        lejos = max(v.co.dot(n) for v in bm.verts)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=n * (lejos - rng.uniform(0.16, 0.46)), plane_no=n, clear_outer=True)
        bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    for v in bm.verts:
        v.co = Vector((v.co.x * s[0] / 2, v.co.y * s[1] / 2, v.co.z * s[2] / 2))
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=min(s) * 0.05)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(s) * 0.035, segments=1, affect="EDGES", profile=0.5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    z0 = min(v.co.z for v in bm.verts)
    M = giro(rz, c) @ Matrix.Translation((0, 0, -z0))
    bm.verts.index_update()
    tono = rng.uniform(0.84, 1.04)
    vs = [M @ v.co for v in bm.verts]
    for f in bm.faces:
        n, chico = f.normal, f.calc_area() < min(s) ** 2 * 0.07
        verde = n.z > 0.3 and chico and rng.random() < musgo
        k = tono * (0.72 + 0.18 * max(0, n.z) + rng.uniform(-0.05, 0.05)) * (1.25 if chico else 1)
        m.add([vs[v.index] for v in f.verts], [tuple(range(len(f.verts)))], MUSGO if verde else PIEDRA, (min(1, k), min(1, k), min(1, k * 0.98)), fija=True)
    bm.free()


# ── Greenery ─────────────────────────────────────────────────────────────────────────────────────────────────────────


def ramo(m, p, n, t, col=None, mat=HIEDRA, nivel=None):
    """A card of ivy of side t at p facing n (a little folded, so it is never seen edge-on as a line)."""
    n = Vector(n).normalized()
    a = n.orthogonal().normalized()
    a.rotate(Matrix.Rotation(m.rng.random() * TAU, 3, n))
    b = n.cross(a)
    p, h = Vector(p), t / 2
    q = [p - a * h - b * h - n * h * 0.35, p - b * h, p + a * h - b * h - n * h * 0.35, p + a * h + b * h - n * h * 0.35, p + b * h, p - a * h + b * h - n * h * 0.35]
    col = m.var((0.95, 1.0, 0.85), 0.2) if col is None else col
    m.add(q, [(0, 1, 4, 5), (1, 2, 3, 4)], mat, col, [[(0, 0), (0.5, 0), (0.5, 1), (0, 1)], [(0.5, 0), (1, 0), (1, 1), (0.5, 1)]], fija=True, nivel=nivel or (0,))
    if nivel is None and (k := m.rng.random()) < 0.36:  # from afar, a third of them, larger: as green
        ramo(m, p, n, t * (1.75 if k > 0.1 else 2.3), col, mat, (1,) if k > 0.1 else (1, 2))


def mata(m, c, r, n=12, t=0.4):
    """A bush: cards over a half-ball of radii r = (x, y, z) at c."""
    r = (r, r, r) if isinstance(r, (int, float)) else r
    for i in range(n):
        a, h = m.rng.random() * TAU, m.rng.random() ** 0.8
        q = math.sqrt(1 - h * h)
        d = Vector((q * math.cos(a), q * math.sin(a), h))
        k = m.rng.uniform(0.6, 1)
        ramo(m, (c[0] + d.x * r[0] * k, c[1] + d.y * r[1] * k, c[2] + d.z * r[2] * k), d + Vector((0, 0, 0.35)), t * m.rng.uniform(0.75, 1.2))


@functools.lru_cache(None)
def _helechos():
    d = np.load(os.path.join(FOTOS, "helecho.npz"))
    return [(d["v" + k], d["f" + k], d["u" + k]) for k in "ad"]


def helecho(m, p, e=1.0, giro_=0.0):
    """A fern (Poly Haven's fern_02, CC0) e times its size; only near."""
    v, f, u = _helechos()[m.rng.random() < 0.5]
    with m.con(giro(giro_, p) @ Matrix.Scale(e, 4)):
        m.add([tuple(q) for q in v.tolist()], [tuple(q) for q in f.tolist()], HELECHO, m.var((0.95, 1.0, 0.9), 0.15), u.tolist(), liso=True, fija=True, nivel=(0,))


def rama(m, pts, radios, n=10, mat=CORTEZA, col=None, lobulos=0, hondo=0.12, nivel=None):
    """A living limb or trunk: a smooth tube through pts with its own radius at each, its bark running along it;
    lobulos, the ribs that flute a great trunk."""
    pts = [Vector(p) for p in pts]
    col, T = m.var((0.96, 0.9, 0.84), 0.08) if col is None else col, TILE[mat]
    vs, s, largo, antes = [], Vector((1, 0, 0)), 0.0, []
    for i, (p, r) in enumerate(zip(pts, radios)):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        s = (s - d * s.dot(d)).normalized()
        u = d.cross(s)
        largo += (p - pts[i - 1]).length if i else 0
        antes.append(largo)
        for k in range(n):
            a = TAU * k / n
            q = r * (1 + (hondo * math.cos(lobulos * a + 0.15 * largo) if lobulos else 0) + 0.06 * noise.noise(p * 0.7 + Vector((k, i, 0))))
            vs.append(p + s * (q * math.cos(a)) + u * (q * math.sin(a)))
    vuelta = max(1, round(TAU * max(radios) / T))
    fs, uvs = [], []
    for i in range(len(pts) - 1):
        for k in range(n):
            j = (k + 1) % n
            fs.append((i * n + k, i * n + j, (i + 1) * n + j, (i + 1) * n + k))
            uvs.append([(vuelta * k / n, antes[i] / T), (vuelta * (k + 1) / n, antes[i] / T), (vuelta * (k + 1) / n, antes[i + 1] / T), (vuelta * k / n, antes[i + 1] / T)])
    m.add(vs, fs, mat, col, uvs, liso=True, fija=True, nivel=nivel if nivel is not None else largo)


def copa(m, c, r, n=90, t=1.5, tinte=(1.0, 1.0, 1.0), claro=0.0):
    """A crown: some seven uneven lobes of boughs over radii r, dark between and below them, light on top; from afar,
    fewer and larger boughs."""
    c = Vector(c)
    lobulos = [(Vector((0, 0, 0.25 * r[2])), 0.72)]
    k = 7
    for i in range(k):
        a, q = TAU * i / k + m.rng.uniform(-0.3, 0.3), m.rng.uniform(0.55, 0.85)
        lobulos.append((Vector((math.cos(a) * q * r[0], math.sin(a) * q * r[1], m.rng.uniform(-0.35, 0.3) * r[2])), m.rng.uniform(0.38, 0.58)))
    for o, e in lobulos:
        cuantas = round(n * e * 0.28)
        for i in range(cuantas):
            z = 1 - 1.6 * (i + 0.5) / cuantas
            a, q = i * 2.39996 + m.rng.uniform(-0.4, 0.4), math.sqrt(max(0, 1 - z * z))
            d = Vector((q * math.cos(a), q * math.sin(a), z))
            p = c + o + Vector((d.x * r[0], d.y * r[1], d.z * r[2] * 0.9)) * (e * m.rng.uniform(0.6, 1.05))
            luz = 0.52 + claro + 0.42 * max(0.0, z) + 0.12 * (p.z - c.z) / r[2] + m.rng.uniform(-0.09, 0.09)
            nr = d + Vector([m.rng.uniform(-0.5, 0.5) for _ in range(3)]) + Vector((0, 0, 0.3))
            for f, niv in ((1.0, (0,)), (1.7, (1, 2))) if i % 3 == 0 else ((1.0, (0,)),):
                ramo(m, p, nr, t * f * m.rng.uniform(0.75, 1.3), (luz * tinte[0], luz * tinte[1], luz * 0.88 * tinte[2]), FOLLAJE, niv)


def colgante(m, p, largo, t=0.26, fuera=(0, 0, 0)):
    """A hanging vine: cards down from p, smaller to its tip."""
    p, f = Vector(p), Vector(fuera)
    n = max(2, round(largo / (t * 0.62)))
    for i in range(n):
        k = i / n
        o = Vector((m.rng.uniform(-1, 1), m.rng.uniform(-1, 1), 0)) * t * 0.22
        d = f + Vector((m.rng.uniform(-1, 1), m.rng.uniform(-1, 1), 0.2)) * (0.5 if f.length else 1)
        ramo(m, p + o - Z * (largo * k), d, t * (1.05 - 0.45 * k))


def enredadera(m, p0, p1, r, vueltas=1.5, t=0.24, paso=0.2, desde=0.0):
    """Ivy climbing round a post from p0 to p1 at radius r."""
    M, L = marco(p0, p1)
    n = round(L / paso)
    for i in range(n):
        a = desde + TAU * vueltas * i / n + m.rng.uniform(-0.5, 0.5)
        d = Vector((math.cos(a), math.sin(a), 0))
        ramo(m, M @ (d * (r + 0.03) + Z * (L * i / n)), M.to_3x3() @ d, t * m.rng.uniform(0.7, 1.15))


def estandarte(m, p, ang, ancho=0.8, alto=2.2, mat=ESTANDARTE, col=(1, 1, 1)):
    """A hanging banner whose rod is centred at p and which faces the plan angle ang: rod, rings, cloth ending in a point."""
    with m.con(giro(ang + math.pi / 2, p)):
        w = ancho / 2
        barra(m, (-w * 1.2, 0, 0), (w * 1.2, 0, 0), redondo(0.03, 6))
        for s in (-1, 1):
            barra(m, (s * w * 1.2, 0, 0), (s * w * 1.34, 0, 0), redondo(0.045, 6), COLOR, (0.78, 0.56, 0.2), testa=False)
            tubo(m, [(s * w * 1.1, 0, 0), (s * w * 0.4, 0, 0.16), (0, 0, 0.22)], 0.012, CUERDA, n=4)
        nx, nz = 6, 8
        vs, fs, uvs = [], [], []
        for j in range(nz + 1):
            for i in range(nx + 1):
                x, v = i / nx * 2 - 1, j / nz
                fin = alto * (0.8 + 0.2 * (1 - abs(x)))
                vs.append((x * w, -0.03 - 0.03 * math.sin(x * 4 + v * 5) * v, -0.04 - fin * v))
        for j in range(nz):
            for i in range(nx):
                q = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
                fs.append([b * (nx + 1) + a for a, b in q])
                uvs.append([(a / nx, 1 + (vs[b * (nx + 1) + a][2] + 0.04) / alto) for a, b in q])
        m.add(vs, fs, mat, col, uvs, liso=True, fija=True, nivel=(0, 1, 2))
        tubo(m, [vs[nz * (nx + 1) + i] for i in range(nx + 1)], 0.014, COLOR, n=4, col=(0.84, 0.64, 0.22))


def placa(m, c, ang, w, h, g=0.06, mat=TALLADO):
    """A carved board w x h whose face (with the lotus) looks towards the plan angle ang."""
    with m.con(giro(ang + math.pi / 2, c)):
        caja(m, (0, 0, 0), (w, g, h), col=(0.82, 0.8, 0.78))
        x, z, y = w / 2 * 0.9, h / 2 * 0.9, -g / 2 - 0.004
        m.add([(-x, y, -z), (x, y, -z), (x, y, z), (-x, y, z)], [(0, 1, 2, 3)], mat, (1, 1, 1), [[(0, 0), (1, 0), (1, 1), (0, 1)]], fija=True)


# ── Renders beside the sheet ─────────────────────────────────────────────────────────────────────────────────────────


def escena():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    s = bpy.context.scene
    s.unit_settings.system = "METRIC"
    w = s.world = bpy.data.worlds.new("cielo")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.72, 0.85, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.55
    for rot, e, c in (((50, 0, -38), 4.6, (1, 0.87, 0.66)), ((62, 0, 140), 0.8, (0.6, 0.75, 1))):
        o = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
        o.data.energy, o.data.color = e, c
        o.rotation_euler = [math.radians(a) for a in rot]
        s.collection.objects.link(o)
    cam = s.camera = bpy.data.objects.new("camara", bpy.data.cameras.new("camara"))
    cam.data.clip_end = 500
    s.collection.objects.link(cam)
    s.render.engine = "BLENDER_EEVEE"
    s.eevee.taa_render_samples = 16
    s.view_settings.view_transform = "Standard"
    s.render.film_transparent = True
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA"
    return s


EJES = {"frontal": (0, -1, 0), "lateral": (1, 0, 0), "posterior": (0, 1, 0), "superior": (0, 0, 1)}


def foto(ruta, hacia, centro, ancho, alto, px=420, persp=None, lente=58):
    """Renders ancho x alto metres about centro seen from hacia (orthographic), or in perspective from the point persp."""
    s = bpy.context.scene
    cam, c = s.camera, Vector(centro)
    s.render.resolution_y, s.render.resolution_x = px, round(px * ancho / alto)
    if persp:
        cam.data.type, cam.data.lens, cam.location = "PERSP", lente, Vector(persp)
        cam.rotation_euler = (c - cam.location).to_track_quat("-Z", "Y").to_euler()
    else:
        d = Vector(hacia)
        cam.data.type, cam.data.ortho_scale, cam.location = "ORTHO", max(ancho, alto), c + d * 60
        cam.rotation_euler = (0, 0, 0) if d.z > 0.9 else (-d).to_track_quat("-Z", "Y").to_euler()
    s.render.filepath = ruta
    bpy.ops.render.render(write_still=True)


def leer(ruta):
    im = bpy.data.images.load(os.path.abspath(ruta), check_existing=False)
    w, h = im.size
    a = np.empty(w * h * 4, dtype=np.float32)
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    return a.reshape(h, w, 4)[::-1]


def escalar(a, w, h):
    """Area-averaged resize."""
    def eje(a, n, e):
        m = a.shape[e]
        c = np.concatenate([np.zeros_like(np.take(a, [0], e)), np.cumsum(a, e, dtype=np.float64)], e)
        x = np.linspace(0, m, n + 1)
        i = np.minimum(x.astype(int), m - 1)
        f = (x - i).reshape([-1 if k == e else 1 for k in range(a.ndim)])
        v = np.take(c, i, e) * (1 - f) + np.take(c, i + 1, e) * f
        return np.diff(v, axis=e) * n / m
    return eje(eje(a, h, 0), w, 1).astype(np.float32)


def comparar(salida, lamina, pares, alto=420):
    """Top: each crop of the sheet, stretched to the same metres as the render under it (its labels rule, not its pixels);
    bottom: the renders. pares: [((x0, y0, x1, y1), render)]."""
    hoja = leer(lamina)
    arriba, abajo = [], []
    for (x0, y0, x1, y1), ren in pares:
        r = leer(ren)
        h, w = r.shape[:2]
        w = round(w * alto / h)
        r = escalar(r, w, alto)
        a = r[..., 3:]
        fondo = np.array([0.03, 0.09, 0.12], dtype=np.float32)
        hueco = np.ones((alto, 8, 3), np.float32)
        k = hoja.shape[1] / 1536  # the crops are in the original sheets' pixels
        arriba += [escalar(hoja[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k), :3], w, alto), hueco]
        abajo += [r[..., :3] * a + fondo * (1 - a), hueco]
    out = np.concatenate([np.concatenate(arriba, 1), np.ones((8, sum(q.shape[1] for q in arriba), 3), np.float32), np.concatenate(abajo, 1)], 0)
    im = imagen("comparacion", np.clip(out, 0, 1))
    im.filepath_raw, im.file_format = salida, "JPEG"
    im.save()
    bpy.data.images.remove(im)


# ── The glb, quantized (KHR_mesh_quantization: 20 bytes a vertex), one node per level of detail ──────────────────────


def _bytes_imagen(img, jpeg, calidad=84):
    ruta = os.path.join(bpy.app.tempdir, "textura." + ("jpg" if jpeg else "png"))
    s = bpy.context.scene.render.image_settings
    img.filepath_raw, img.file_format = ruta, "JPEG" if jpeg else "PNG"
    img.save(quality=calidad) if jpeg else img.save()
    with open(ruta, "rb") as f:
        return f.read()


def escribir_glb(ruta, niveles, vecinos=(), sin_fotos=(), paso=None):
    """niveles: [(node name, mesh object)]. Metres, +Y up; a primitive per material; textures JPEG, cut-outs PNG. For a model
    in two files: vecinos, the other file's nodes (their materials must tile alike), and sin_fotos, the materials whose
    textures the other file brings. Returns its materials' names.
    The corners are kept as 16-bit steps of one box round all the nodes, so that pieces that meet stay closed. paso (metres):
    each node in its own box instead, in steps no finer than that; for nodes that do not meet, one far larger than the
    other (a room and the land seen from it: in one box the room's steps were 16 mm, and layers closer than that flickered)."""
    bin_, vistas, acc, mats, imgs, texs, mallas, nodos = bytearray(), [], [], {}, [], [], [], []
    fotos = {}  # a picture two materials share goes in once
    gl = {"asset": {"version": "2.0", "generator": "CodeShip kit_arbol.py"}}

    def vista(datos, objetivo=None, paso=None):
        while len(bin_) % 4:
            bin_.append(0)
        v = {"buffer": 0, "byteOffset": len(bin_), "byteLength": len(datos)}
        if objetivo:
            v["target"] = objetivo
        if paso:
            v["byteStride"] = paso
        bin_.extend(datos)
        vistas.append(v)
        return len(vistas) - 1

    def textura(nombre, arr, normal=False, alfa=None):
        img = imagen(nombre, arr, normal, alfa)
        imgs.append({"name": nombre, "bufferView": vista(_bytes_imagen(img, alfa is None)), "mimeType": "image/jpeg" if alfa is None else "image/png"})
        texs.append({"source": len(imgs) - 1, "sampler": 0})
        return len(texs) - 1

    datos = []  # every level's corners, by material
    for nombre, ob in [*niveles, *vecinos]:
        me = ob.data
        me.calc_loop_triangles()
        nt, nl = len(me.loop_triangles), len(me.loops)
        tri, tmat = np.empty(nt * 3, np.int32), np.empty(nt, np.int32)
        me.loop_triangles.foreach_get("loops", tri)
        me.loop_triangles.foreach_get("material_index", tmat)
        lv, co = np.empty(nl, np.int32), np.empty(len(me.vertices) * 3, np.float32)
        me.loops.foreach_get("vertex_index", lv)
        me.vertices.foreach_get("co", co)
        no, uv, col = np.empty(nl * 3, np.float32), np.empty(nl * 2, np.float32), np.empty(nl * 4, np.float32)
        me.corner_normals.foreach_get("vector", no)
        me.uv_layers[0].data.foreach_get("uv", uv)
        me.color_attributes["Color"].data.foreach_get("color", col)
        p = co.reshape(-1, 3)[lv][:, [0, 2, 1]] * (1, 1, -1)
        datos.append((nombre, [m.name.split(".")[0] for m in me.materials], tri.reshape(-1, 3), tmat, p, no.reshape(-1, 3)[:, [0, 2, 1]] * (1, 1, -1), uv.reshape(-1, 2), col.reshape(-1, 4)))
    todos = np.vstack([d[4] for d in datos[:len(niveles)]])
    lo, hi = todos.min(0), todos.max(0)
    centro, esc = (lo + hi) / 2, float((hi - lo).max() / 2)
    ruv = {}  # the widest UV of each material, over the levels
    for _, noms, tri, tmat, _, _, uv, _ in datos:
        for i, n in enumerate(noms):
            if (tmat == i).any():
                # whole tiles off: each triangle's own origin goes near 0
                t = uv[tri[tmat == i]]
                t = t - np.floor(t.min(1, keepdims=True))
                ruv[n] = max(ruv.get(n, 1.0), float(np.abs(t).max()))

    def mat_gltf(n):
        if n in mats:
            return mats[n][0]
        hacer, rough, metal, emis, plano = DEF_MAT[n]
        g = {"name": n, "doubleSided": n not in UNA_CARA, "pbrMetallicRoughness": {"roughnessFactor": rough, "metallicFactor": metal}}
        tr = {"extensions": {"KHR_texture_transform": {"scale": [ruv[n], ruv[n]]}}}
        if hacer and n not in sin_fotos:
            if hacer not in fotos:
                col, nrm, *alfa = _textura(hacer)
                fotos[hacer] = (textura(n, col, alfa=alfa[0] if alfa else None), None if nrm is None else textura(n + "-normal", nrm, True), bool(alfa))
            ic, inr, alfa = fotos[hacer]
            g["pbrMetallicRoughness"]["baseColorTexture"] = {"index": ic, **tr}
            if alfa:
                g["alphaMode"], g["alphaCutoff"] = "MASK", 0.5
            if inr is not None:
                g["normalTexture"] = {"index": inr, **tr}
        elif not hacer:
            g["pbrMetallicRoughness"]["baseColorFactor"] = [*plano, ALFA.get(n, 1)]
        if hacer and n in sin_fotos:
            g["extras"] = {"escala": ruv[n]}  # the page dresses it with the other file's picture, at this scale
        if n in ALFA:
            g["alphaMode"] = "BLEND"
        if emis:
            g["emissiveFactor"] = list(plano)  # (with a picture too: a plain glow over it)
        mats[n] = (len(mats), g)
        return mats[n][0]

    for nombre, noms, tri, tmat, p, no, uv, col in datos[:len(niveles)]:
        prims, total = [], 0
        for i, n in enumerate(noms):
            t = tri[tmat == i]
            if not len(t):
                continue
            q = uv[t]
            q = (q - np.floor(q.min(1, keepdims=True))).reshape(-1, 2) / ruv[n]
            c = t.ravel()
            fila = np.zeros(len(c), np.dtype([("p", "<i2", 4), ("n", "i1", 4), ("t", "<u2", 2), ("c", "u1", 4)]))
            if paso:  # its own box
                lo, hi = p.min(0), p.max(0)
                centro, esc = (lo + hi) / 2, max(float((hi - lo).max() / 2), paso * 32767)
            fila["p"][:, :3] = np.round((p[c] - centro) / esc * 32767)
            fila["n"][:, :3] = np.round(no[c] * 127)
            if ruv[n] <= 1:  # one picture, not tiles: glTF counts v from its top
                q[:, 1] = 1 - q[:, 1]
            # (a flat colour has no picture to squash: its faces may come without UVs)
            assert DEF_MAT[n][0] is None or np.ptp(q[:, 1]) > 1e-3, f"{n}: its picture is squashed flat ({nombre})"
            fila["t"] = np.round(q.clip(0, 1) * 65535)
            fila["c"] = np.round(col[c].clip(0, 1) * 255)
            _, primero, inv = np.unique(fila.view("V20").ravel(), return_index=True, return_inverse=True)
            orden = np.argsort(primero)  # in order of first use: the indices run on and gzip packs them
            rango = np.empty(len(orden), np.int64)
            rango[orden] = np.arange(len(orden))
            un, inv, N = fila[primero[orden]], rango[inv.ravel()], len(orden)
            v = vista(un.tobytes(), 34962, 20)
            b = len(acc)
            acc.extend([
                {"bufferView": v, "byteOffset": 0, "componentType": 5122, "normalized": True, "count": N, "type": "VEC3", "min": (un["p"][:, :3].min(0)).tolist(), "max": (un["p"][:, :3].max(0)).tolist()},
                {"bufferView": v, "byteOffset": 8, "componentType": 5120, "normalized": True, "count": N, "type": "VEC3"},
                {"bufferView": v, "byteOffset": 12, "componentType": 5123, "normalized": True, "count": N, "type": "VEC2"},
                {"bufferView": v, "byteOffset": 16, "componentType": 5121, "normalized": True, "count": N, "type": "VEC4"},
                {"bufferView": vista(inv.ravel().astype("<u4" if N > 65535 else "<u2").tobytes(), 34963), "componentType": 5125 if N > 65535 else 5123, "count": len(c), "type": "SCALAR"}])
            prims.append({"attributes": {"POSITION": b, "NORMAL": b + 1, "TEXCOORD_0": b + 2, "COLOR_0": b + 3}, "indices": b + 4, "material": mat_gltf(n)})
            total += N
        print("NIVEL", nombre, "tris", len(tri), "vertices", total, "primitivas", len(prims))
        mallas.append({"name": nombre, "primitives": prims})
        nodos.append({"name": nombre, "mesh": len(mallas) - 1, "translation": [float(x) for x in centro], "scale": [esc] * 3})
    ext = ["KHR_mesh_quantization", "KHR_texture_transform"]
    gl.update(extensionsUsed=ext, extensionsRequired=ext, scene=0, scenes=[{"nodes": list(range(len(nodos)))}], nodes=nodos, meshes=mallas, accessors=acc,
              bufferViews=vistas, materials=[g for _, g in mats.values()], textures=texs, images=imgs, samplers=[{"wrapS": 10497, "wrapT": 10497, "magFilter": 9729, "minFilter": 9987}], buffers=[{"byteLength": len(bin_) + (-len(bin_)) % 4}])
    js = json.dumps(gl, separators=(",", ":")).encode()
    js += b" " * (-len(js) % 4)
    bin_.extend(b"\0" * (-len(bin_) % 4))
    glb = struct.pack("<4sII", b"glTF", 2, 28 + len(js) + len(bin_)) + struct.pack("<I4s", len(js), b"JSON") + js + struct.pack("<I4s", len(bin_), b"BIN\0") + bin_
    with open(ruta, "wb") as f:  # .gz: the page unpacks it (DecompressionStream)
        f.write(gzip.compress(glb, 9, mtime=0) if ruta.endswith(".gz") else glb)
    print("GLB", ruta, "bytes", len(glb), "en disco", os.path.getsize(ruta))
    return set(mats)
