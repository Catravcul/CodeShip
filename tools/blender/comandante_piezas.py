"""LAS PIEZAS DEL COMANDANTE DEL AGUA (láminas 04 D, 07 y el herbario): la hoja negra de filo dorado, la flor de luz, el
capullo, el fruto-río y la mata verde, cada una a tamaño 1 con el frente en +x y arriba en +z; y sus texturas, que se
repiten sin costura: la corteza de placas, la mancha negra, la hoja con sus nervios y el pétalo."""
import math

import numpy as np

TAU = 2 * math.pi


def V(*a):
    return np.array(a, float)


def uni(v):
    return v / (np.linalg.norm(v) or 1)


def lin(h):
    c = np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255]) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


class Pieza:
    """Triangles by material: position, UV and colour; the normals come smooth from the faces (or given)."""

    def __init__(self):
        self.m = {}

    def malla(self, mat, X, UV, C, T):
        d = self.m.setdefault(mat, [[], [], [], [], 0])
        X = np.asarray(X, float).reshape(-1, 3)
        C = np.broadcast_to(np.asarray(C, float), (len(X), 3))
        d[0].append(X)
        d[1].append(np.asarray(UV, float).reshape(-1, 2))
        d[2].append(C)
        d[3].append(np.asarray(T) + d[4])
        d[4] += len(X)

    def rejilla(self, mat, P, uv, C, vuelta=False):
        """A sheet of points [row][column]."""
        P = np.asarray(P, float)
        n, m = P.shape[:2]
        T = []
        for i in range(n - 1):
            for k in range(m - 1):
                a, b = i * m + k, (i + 1) * m + k
                T += [(a, a + 1, b + 1), (a, b + 1, b)] if not vuelta else [(a, b + 1, a + 1), (a, b, b + 1)]
        self.malla(mat, P, uv, np.asarray(C, float).reshape(-1, 3) if np.ndim(C) > 1 else C, T)

    def tubo(self, mat, pts, rs, lados, col, tapa=False):
        pts = np.asarray(pts, float)
        P, uv, c = [], [], []
        e = None
        for i, p in enumerate(pts):
            t = uni(pts[min(len(pts) - 1, i + 1)] - pts[max(0, i - 1)])
            e = np.cross(t, V(0.31, 0.77, 0.21)) if e is None else e
            e = uni(e - t * (e @ t))
            f = np.cross(t, e)
            r = np.interp(i / (len(pts) - 1), np.linspace(0, 1, len(rs)), rs)
            P.append([p + (e * math.cos(k / lados * TAU) + f * math.sin(k / lados * TAU)) * r for k in range(lados + 1)])
            uv.append([(k / lados, i * 0.3) for k in range(lados + 1)])
            c.append([col[min(len(col) - 1, int(i / len(pts) * len(col)))] if isinstance(col, list) else col] * (lados + 1))
        self.rejilla(mat, P, uv, np.array(c))

    def bola(self, mat, c, r, col, n=8, m=5):
        P = [[V(*c) + r * V(math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b)) for a in np.linspace(0, TAU, n + 1)] for b in np.linspace(math.pi, 0, m + 1)]
        self.rejilla(mat, P, np.zeros((m + 1, n + 1, 2)), np.broadcast_to(col, ((m + 1) * (n + 1), 3)).reshape(-1, 3))

    def cerrar(self):
        """{material: (p, n, uv, c, tris)}"""
        out = {}
        for k, (X, U, C, T, _) in self.m.items():
            X, U, C, T = np.vstack(X), np.vstack(U), np.vstack(C), np.vstack(T).astype(np.int64)
            # (corners at one place share their normal)
            _, inv = np.unique(np.round(X, 5), axis=0, return_inverse=True)
            inv = inv.ravel()
            f = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]])
            N = np.zeros((inv.max() + 1, 3))
            for q in range(3):
                np.add.at(N, inv[T[:, q]], f)
            N = N / np.maximum(1e-12, np.linalg.norm(N, axis=1, keepdims=True))
            out[k] = (X, N[inv], U, C, T)
        return out


def hoja(semilla=0, na=16, nb=8):
    """The black leaf (plate 07): broad, its edge in lobes, corrugated between its side veins, its tip hanging; +x from its stalk."""
    az = np.random.default_rng(40 + semilla)
    P, uv = [], []
    cae, tuerce = (0.30, 0.20, 0.42)[semilla], (0.12, -0.16, 0.05)[semilla]
    for i in range(na + 1):
        t = i / na
        fila, fu = [], []
        # Its line: a short stalk, up a little, then over and down.
        x = t * (1 - 0.13 * t * t)
        z = 0.16 * math.sin(min(1, t * 1.25) * math.pi * 0.72) - cae * t**2.3
        ancho = 0.265 * (math.sin(math.pi * min(1, max(0, (t - 0.055) / 0.945)) ** 0.72) ** 0.72) if t > 0.055 else 0.0
        ancho = max(ancho, 0.013 if t < 0.97 else 0.002)
        for k in range(nb + 1):
            s = k / nb * 2 - 1
            q = abs(s)
            # The lobes: six on each side, their points forward.
            f = (t * 6.4 + (0.18 if s > 0 else 0) - q * 0.55) % 1
            lob = 1 - 0.36 * q**3 * (1 - math.sin(math.pi * f) ** 0.7) * (1 if 0.1 < t < 0.97 else 0)
            w = s * ancho * lob
            onda = 0.030 * math.sin(math.pi * 2 * (t * 6.4 - q * 0.9)) * q * (1 - t * 0.4)
            y = w
            zz = z + 0.16 * q * q * ancho * 2 - 0.42 * q**2.2 * ancho * t - onda * ancho * 4 + tuerce * w * t
            fila.append((x + 0.045 * q * ancho * 3 * 0.5, y, zz))
            fu.append((0.5 + 0.5 * s, t))
        P.append(fila)
        uv.append(fu)
    o = Pieza()
    P = np.array(P) + az.normal(0, 0.0016, (na + 1, nb + 1, 3))
    c = np.ones((na + 1, nb + 1, 3))
    o.rejilla("hoja", P, uv, c, True)
    return o


def _petalo(a, largo, ancho, sube, abre, punta=0.0, n=7, m=4, r0=0.05):
    """A petal's sheet: out at the azimuth a; `sube` its rise, `abre` how it opens towards its tip."""
    d, l = V(math.cos(a), math.sin(a), 0), V(-math.sin(a), math.cos(a), 0)
    P, uv = [], []
    for i in range(n + 1):
        t = i / n
        w = ancho * math.sin(math.pi * min(1, 0.09 + 0.91 * t) ** 0.85) ** 0.8 if t < 1 else 0.004
        r = r0 + largo * (abre[0] * t + abre[1] * t * t)
        z = sube[0] * t + sube[1] * t * t + punta * t**4
        P.append([d * r + l * s * w + V(0, 0, z + 0.22 * w * s * s * 1.6) for s in np.linspace(-1, 1, m + 1)])
        uv.append([(0.5 + 0.5 * s, t) for s in np.linspace(-1, 1, m + 1)])
    return P, uv


def flor(lod=0):
    """The flower of light (herbarium): eight great pearl petals edged in gold, six inner ones half up, and its burning stamens."""
    o = Pieza()
    n, m = (7, 4) if not lod else (4, 2)
    for i in range(8):
        P, uv = _petalo(i / 8 * TAU, 0.98, 0.25, (0.20, 0.10 if i % 2 else -0.02), (1.05, -0.08), 0.10, n, m)
        o.rejilla("petalo", P, uv, (1, 1, 1))
    for i in range(6 if not lod else 5):
        P, uv = _petalo((i + 0.5) / (6 if not lod else 5) * TAU, 0.66, 0.20, (0.55, 0.12), (0.95, -0.2), 0.0, n, m)
        o.rejilla("petalo", P, uv, (1, 0.97, 0.92))
    o.bola("ascua", (0, 0, 0.10), 0.13, lin(0xFFB43A), 8 if not lod else 6, 4 if not lod else 3)
    if not lod:
        az = np.random.default_rng(3)
        for i in range(22):
            a, q = i * 2.399, 0.10 + 0.24 * math.sqrt(i / 22)
            h = az.uniform(0.34, 0.6)
            e = V(math.cos(a) * q * 1.5, math.sin(a) * q * 1.5, h)
            o.tubo("ascua", [(math.cos(a) * 0.05, math.sin(a) * 0.05, 0.1), (e * V(0.62, 0.62, 0.6)), e], [0.010, 0.007], 3, lin(0xFFC24A))
            o.bola("ascua", e, 0.026, lin(0xFFE07A), 5, 3)
    # Its green cup.
    for i in range(5):
        P, uv = _petalo((i + 0.25) / 5 * TAU, 0.42, 0.13, (-0.10, 0.16), (0.9, 0.0), 0, 4, 2, 0.02)
        o.rejilla("verde", np.array(P) - V(0, 0, 0.05), uv, lin(0x7E8F2C) * 1.2)
    o.tubo("verde", [(0, 0, -0.16), (0, 0, 0.02)], [0.05, 0.11], 6, lin(0x6E7A2C))
    return o


def capullo(lod=0):
    """The bud: six petals wound one over the other to a point, gold at their edges, in four green sepals."""
    o = Pieza()
    n, m = (7, 3) if not lod else (4, 2)
    for i in range(6):
        a0 = i / 6 * TAU
        P, uv = [], []
        for j in range(n + 1):
            t = j / n
            r = 0.27 * math.sin(math.pi * (0.16 + 0.84 * t) ** 0.9) ** 0.85 if t < 1 else 0.004
            fila = []
            for s in np.linspace(-1, 1, m + 1):
                a = a0 + 0.9 * t + s * 0.72 * (1 - 0.55 * t)
                rr = r * (1.03 - 0.03 * s)
                fila.append((math.cos(a) * rr, math.sin(a) * rr, 0.12 + 0.92 * t))
            P.append(fila)
            uv.append([(0.5 + 0.5 * s, t) for s in np.linspace(-1, 1, m + 1)])
        o.rejilla("petalo", P, uv, (1.0, 0.95, 0.88))
    for i in range(4):
        P, uv = _petalo(i / 4 * TAU + 0.4, 0.36, 0.17, (0.62, 0.0), (1.6, -0.95), 0, 5, 2, 0.05)
        o.rejilla("verde", np.array(P) + V(0, 0, 0.02), uv, lin(0x8A9C34) * 1.15)
    o.tubo("verde", [(0, 0, -0.22), (0, 0, 0.1)], [0.05, 0.14], 6, lin(0x6E7A2C))
    return o


def fruto(lod=0):
    """The river-fruit (radius 1): clear glass half full of water that glows, gold ribs, and its wooden sepals folded over its crown."""
    o = Pieza()
    n = 20 if not lod else 10
    perfil = [(0.03, -1.42), (0.16, -1.24), (0.44, -1.02), (0.76, -0.70), (0.96, -0.28), (1.0, 0.08), (0.93, 0.44), (0.74, 0.78), (0.46, 1.02), (0.2, 1.16)]
    if not lod:
        z = np.linspace(-1.42, 1.16, 16)
        perfil = [(float(np.interp(q, [p[1] for p in perfil], [p[0] for p in perfil])), float(q)) for q in z]
    ang = np.linspace(0, TAU, n + 1)
    vid = [[(r * math.cos(a), r * math.sin(a), z) for a in ang] for r, z in perfil]
    c = []
    for r, z in perfil:
        t = (z + 1.42) / 2.58
        c.append([lin(0x4FE0D0) * (1 - t) + lin(0x9DBB4A) * t] * (n + 1))
    o.rejilla("vidrio", vid, [[(a / TAU, z) for a in ang] for _, z in perfil], np.array(c))
    # The water inside: brightest at its point.
    agua = [p for p in perfil if p[1] < 0.0] + [(float(np.interp(0.0, [p[1] for p in perfil], [p[0] for p in perfil])), 0.0)]
    P = [[(r * 0.955 * math.cos(a), r * 0.955 * math.sin(a), z * 0.985) for a in ang] for r, z in agua] + [[(0, 0, 0.0)] * (n + 1)]
    c = []
    for r, z in agua:
        t = min(1, (z + 1.42) / 1.42)
        k = np.array([np.interp(t, (0, 0.12, 0.36, 0.7, 1), w) for w in np.array([lin(0xFFFFFF) * 2.2, lin(0xB8FFF4) * 1.6, lin(0x14D6C6) * 1.2, lin(0x0C8C86), lin(0x0A5F58)]).T])
        c.append([k] * (n + 1))
    c.append([lin(0x1E9C8E)] * (n + 1))
    o.rejilla("aguafruto", P, np.zeros((len(P), n + 1, 2)), np.array(c))
    # Its ribs, gold, from the crown to the point; they part a little from the glass.
    nr = 8 if not lod else 6
    pr = perfil if lod else perfil[::1]
    for i in range(nr):
        a = i / nr * TAU
        pts = [((r * 1.03 + 0.012) * math.cos(a + 0.10 * math.sin(z * 2)), (r * 1.03 + 0.012) * math.sin(a + 0.10 * math.sin(z * 2)), z) for r, z in pr[: -1]]
        o.tubo("oro", pts, [0.035, 0.035, 0.03, 0.045], 4 if not lod else 3, lin(0xB08A34))
    # Its sepals: wood, broad, out over the crown and down, their tips curled outwards.
    for i in range(7 if not lod else 6):
        a = (i + 0.5) / (7 if not lod else 6) * TAU
        d, l = V(math.cos(a), math.sin(a), 0), V(-math.sin(a), math.cos(a), 0)
        P, uv = [], []
        largo = 1.0 if i % 2 else 1.22
        for r, z, w in ((0.14, 1.42, 0.08), (0.32, 1.34, 0.17), (0.60, 1.14, 0.27), (0.88, 0.86, 0.26), (1.07, 0.54, 0.17), (1.17, 0.24, 0.08), (1.30, 0.06, 0.006)):
            zz = 1.42 - (1.42 - z) * largo
            P.append([d * (r - 0.05 * s * s * (w > 0.1)) + l * s * w + V(0, 0, zz - 0.05 * abs(s)) for s in np.linspace(-1, 1, 5 if not lod else 3)])
            uv.append([(0.25 * s, zz * 0.55 + i * 0.3) for s in np.linspace(-1, 1, 5 if not lod else 3)])
        o.rejilla("corteza", P, uv, V(0.95, 0.88, 0.78))
    o.tubo("corteza", [(0, 0, 1.6), (0, 0, 1.36), (0, 0, 1.12)], [0.15, 0.2, 0.30], 8, V(0.85, 0.75, 0.62))
    return o


def mata(lod=0):
    """A green tuft: little pointed leaves, yellow at their hearts."""
    o = Pieza()
    az = np.random.default_rng(9)
    n = 11 if not lod else 6
    for i in range(n):
        a, e = i * 2.399, 0.15 + 1.05 * (i / n)
        d = V(math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))
        l = uni(np.cross(V(0, 0, 1), d))
        u = np.cross(d, l)
        L, w = az.uniform(0.6, 0.95), az.uniform(0.17, 0.24)
        g = lin((0x7E9A2E, 0x94AC3C, 0x627C26)[i % 3])
        P = [[d * 0.05] * 3, [d * L * 0.5 - l * w + u * 0.05, d * L * 0.5 - u * 0.03, d * L * 0.5 + l * w + u * 0.05], [d * L - u * 0.14] * 3]
        c = np.array([[lin(0xD8D070)] * 3, [g] * 3, [g * 1.25] * 3])
        o.rejilla("verde", P, [[(0, 0), (0.5, 0), (1, 0)], [(0, 0.5), (0.5, 0.5), (1, 0.5)], [(0, 1), (0.5, 1), (1, 1)]], c)
    return o


PIEZAS = {"hoja0": lambda l=0: hoja(0, *((16, 8), (7, 4))[l]), "hoja1": lambda l=0: hoja(1, *((16, 8), (7, 4))[l]), "hoja2": lambda l=0: hoja(2, *((16, 8), (7, 4))[l]), "flor": flor, "capullo": capullo, "fruto": fruto, "mata": mata}


# ------------------------------------------------------------------------------------------------- textures (they tile)
def ruido(n, sx, sy, p, semilla):
    """Periodic noise with a power spectrum; sx, sy stretch it."""
    r = np.random.default_rng(semilla)
    f = np.fft.fft2(r.normal(size=(n, n)))
    ky, kx = np.meshgrid(np.fft.fftfreq(n) * n * sy, np.fft.fftfreq(n) * n * sx, indexing="ij")
    k = np.hypot(kx, ky)
    k[0, 0] = 1
    a = np.real(np.fft.ifft2(f / k**p))
    return (a - a.mean()) / a.std()


def voronoi(n, nx, ny, semilla, tuerce=0.0, azar=0.42):
    """Distances to the two nearest seeds of a jittered brick lattice of nx by ny, periodic; and which seed."""
    from scipy.spatial import cKDTree
    r = np.random.default_rng(semilla)
    S = np.array([((i + 0.5 * (j % 2) + 0.5 + r.uniform(-azar, azar)) / nx, (j + 0.5 + r.uniform(-azar, azar)) / ny) for j in range(ny) for i in range(nx)]) % 1
    S9 = np.vstack([S + (a, b) for a in (-1, 0, 1) for b in (-1, 0, 1)])
    y, x = np.meshgrid((np.arange(n) + 0.5) / n, (np.arange(n) + 0.5) / n, indexing="ij")
    if tuerce:
        x = x + tuerce * ruido(n, 1, 1, 1.7, semilla + 5) / 100
        y = y + tuerce * ruido(n, 1, 1, 1.7, semilla + 6) / 100
    k = V(nx, ny)
    d, i = cKDTree(S9 * k).query(np.stack([x, y], -1) * k, k=2)
    a, b = (S9 * k)[i[..., 0]], (S9 * k)[i[..., 1]]
    p = np.stack([x, y], -1) * k
    # The distance to the wall between them, not to the seeds: cracks of an even width.
    m = np.einsum("...k,...k->...", (a + b) / 2 - p, (b - a) / np.maximum(1e-6, np.linalg.norm(b - a, axis=-1, keepdims=True)))
    return m, i[..., 0] % len(S)


def normal_de(h, k):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    n = np.stack([-dx, -dy, np.ones_like(h)], -1)
    return n / np.linalg.norm(n, axis=-1, keepdims=True) * 0.5 + 0.5


def mezcla(a, b, t):
    return a + (b - a) * np.clip(t, 0, 1)[..., None]


def corteza(n=1024):
    """The closed bark (plate 05): long plates of pale wood with a dark crack all round, their grain along the strand."""
    m, i = voronoi(n, 6, 4, 3, 2.2, 0.46)
    m2, _ = voronoi(n, 13, 11, 8, 1.6)
    r = np.random.default_rng(1)
    tono = r.uniform(-1, 1, 64)[i]
    fibra = ruido(n, 1.0, 0.09, 1.0, 11)
    grano = ruido(n, 1, 0.5, 0.75, 12)
    ancha = ruido(n, 1, 1, 1.9, 13)
    raja = np.clip(1 - m / 0.042, 0, 1) ** 1.2 * np.clip(0.62 + 0.34 * ancha, 0.12, 1)
    fina = np.clip(1 - m2 / 0.03, 0, 1) * np.clip(ancha * 0.6 - 0.1, 0, 1) * 0.5
    bomba = np.clip(m / 0.28, 0, 1) ** 0.5
    alto = bomba * 0.9 - raja * 0.9 - fina * 0.35 + 0.06 * fibra + 0.035 * grano
    c = mezcla(lin(0xB4865C) * np.ones((n, n, 1)), lin(0xEACA9E), 0.58 + 0.13 * tono + 0.17 * fibra + 0.07 * grano + 0.10 * ancha)
    c = mezcla(c, lin(0x9A6C48), np.clip(1 - m / 0.16, 0, 1) ** 2 * 0.4)
    c = mezcla(c, lin(0x4A3020), np.clip(raja + fina * 0.7, 0, 1) * 0.92)
    return c, normal_de(alto, 5.0)


def mancha(n=512):
    """The black mark: the same bark, small plates, coal black."""
    m, i = voronoi(n, 6, 9, 21, 2.2)
    g, f = ruido(n, 1, 0.4, 1.0, 22), ruido(n, 1, 1, 1.8, 23)
    alto = np.clip(m / 0.25, 0, 1) ** 0.6 + 0.1 * g
    c = mezcla(lin(0x26252A) * np.ones((n, n, 1)), lin(0x4A484E), 0.42 + 0.16 * g + 0.14 * f)
    c = mezcla(c, lin(0x0A0A0D), np.clip(1 - m / 0.1, 0, 1))
    return c, normal_de(alto, 3.4)


def tex_hoja(n=512):
    """The leaf: satin black, violet in its folds; its midrib, side veins and edge in old gold. u across it, v from the stalk to the tip."""
    v, u = np.meshgrid((np.arange(n) + 0.5) / n, (np.arange(n) + 0.5) / n, indexing="ij")
    s = u * 2 - 1
    q = np.abs(s)
    fase = (v * 6.4 + np.where(s > 0, 0.18, 0) - q * 0.75) % 1
    sec = np.abs(fase - 0.5) / 6.4
    ner = np.clip(1 - sec / (0.0085 * (1.15 - q * 0.65)), 0, 1) * (q < 0.96)
    ter = np.clip(1 - np.abs(((v * 6.4 * 4 + q * 5) % 1) - 0.5) / 0.05, 0, 1) * 0.16
    cen = np.clip(1.25 - q / (0.045 * (1.25 - v)), 0, 1)
    filo = np.clip((q - 0.945) / 0.03, 0, 1)
    g = ruido(n, 1, 1, 1.1, 31)
    pliegue = np.abs(fase - 0.5) * 2
    c = mezcla(lin(0x17151C) * np.ones((n, n, 1)), lin(0x3A3444), pliegue * 0.6 + 0.10 * g)
    oro = lin(0xC08A34)
    c = mezcla(c, oro, np.clip(np.maximum.reduce([ner * 0.8, cen, filo * 0.95, ter]), 0, 1))
    alto = 0.8 * np.cos((fase - 0.5) * math.pi) * -1 + cen * 0.8 + ner * 0.5 + 0.03 * g
    return c, normal_de(alto, 4.0)


def tex_petalo(n=256):
    """The petal: pearl, its veins faint, its edge gold, warm at its heart."""
    v, u = np.meshgrid((np.arange(n) + 0.5) / n, (np.arange(n) + 0.5) / n, indexing="ij")
    q = np.abs(u * 2 - 1)
    ven = np.clip(1 - np.abs(((q * 5.0 * (1.2 - 0.6 * v)) % 1) - 0.5) / 0.10, 0, 1) * 0.32
    c = mezcla(lin(0xF6ECE8) * np.ones((n, n, 1)), lin(0xE4D4DC), 0.4 + 0.2 * ruido(n, 1, 0.3, 1.2, 41))
    c = mezcla(c, lin(0xF0C98A), ven)
    c = mezcla(c, lin(0xFFC868), np.clip(1 - v / 0.42, 0, 1) ** 1.4)
    c = mezcla(c, lin(0xD9A64C), np.clip((q - 0.90) / 0.05, 0, 1) * 0.9)
    return c, None


TEXTURAS = {"corteza": corteza, "mancha": mancha, "hoja": tex_hoja, "petalo": tex_petalo}
