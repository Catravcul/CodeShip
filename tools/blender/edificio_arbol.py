# What every tree-building of the civilization shares, whichever its sheet: the living trees with their ivy, the supports the
# builders add, the green rims, the banners, what makes a room cosy, and the reading of the floors off the finished mesh.
# Nothing here knows a building's measures: those are in its own script (centro_arbol.py, centro_intelectual.py).
import base64
import contextlib
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from centro_entrenamiento import *

PISO_M = 0.05  # the boards over a deck's z
BLANDO = {HIEDRA, FLORES, GLICINA, FOLLAJE, HELECHO, CUERDA, EMBLEMA, ESTANDARTE, LUZ}
CELDA = 0.2


def raices(m, p, r, n=7):
    for i in range(n):
        a = TAU * i / n + m.rng.uniform(-0.2, 0.2)
        L = r * m.rng.uniform(2.0, 3.0)
        rama(m, [p + polar(r * 0.5, a, 2.6 * r ** 0.5), p + polar(r * 1.0, a, 1.1 * r ** 0.5), p + polar(r * 1.6, a + 0.1, 0.25), p + polar(L, a + 0.25, -1.6)], [r * 0.42, r * 0.4, r * 0.28, r * 0.12], 7)


def vestir(m, eje_, r, H):
    """The ivy that climbs a trunk in great patches, and the thicket at its foot."""
    for i in range(round(r * H * 2.6)):
        z, a = H * m.rng.random() ** 0.85, TAU * m.rng.random()
        c = eje_(z)
        if noise.noise(Vector((math.cos(a) * 1.3 + c.x, math.sin(a) * 1.3 + c.y, z * 0.16))) < -0.14:
            continue
        luz = m.rng.uniform(0.6, 1.0)
        ramo(m, c + polar(r * (1.12 + 0.25 * max(0, 1 - z / 3)) + m.rng.uniform(0, 0.25), a), polar(1, a + m.rng.uniform(-0.5, 0.5), 0.4), m.rng.uniform(1.0, 1.9), (luz, luz, luz * 0.9),
             FOLLAJE if m.rng.random() < 0.35 else HIEDRA, (0, 1, 2) if i % 3 == 0 else (0,))
    for i in range(round(9 * r)):
        a, q = TAU * m.rng.random(), r * m.rng.uniform(1.5, 2.9)
        e = m.rng.uniform(0.7, 1.5)
        for j in range(6):
            luz = m.rng.uniform(0.55, 1.0)
            ramo(m, eje_(0) + polar(q + m.rng.uniform(-0.6, 0.6) * e, a + m.rng.uniform(-0.3, 0.3), e * m.rng.uniform(0.15, 0.85)), polar(0.8, a, 0.7), 1.25 * e, (luz, luz, luz * 0.9), FOLLAJE, (0, 1, 2) if j < 2 else (0,))


def arbol(m, p, r, H, R, ramas=7, fuera=(), hasta=None, horca=0.5, pies=True):
    """A great fig: its buttressed trunk from the ground at p, forking under a deck of radius R at H into limbs that reach
    its rim; fuera, the angles of those that go on past the rim and up, with their crowns; hasta, the height the trunk
    itself goes on to, through the deck."""
    p = Vector(p)
    h = H * horca
    tuerce = lambda z: p + Vector((0.5 * math.sin(z * 0.16 + p.x), 0.5 * math.cos(z * 0.13 + p.y), 0)) * (min(1, z / 6) * max(0, 1 - z / H) * 1.6) + Z * z
    zs = [-2.6, 0, 1.2, 3, 6, 9, h, h + 2.5] + ([H - 4, H, hasta] if hasta else [H - 2])
    rr = [1.5, 1.3, 1.12, 1.0, 0.94, 0.9, 0.9, 0.72] + ([0.62, 0.55, 0.45] if hasta else [0.5])
    rama(m, [tuerce(z) for z in zs], [r * k for k in rr], 16, lobulos=6)
    if pies:
        raices(m, p, r)
    vestir(m, tuerce, r, H - 2)
    for i in range(ramas):
        a = TAU * (i + 0.5 * m.rng.random()) / ramas
        z0 = h + m.rng.uniform(-2.0, 1.2)
        ra = r * m.rng.uniform(0.36, 0.48)
        q = tuerce(z0)
        rama(m, [q, q + polar(R * 0.22, a, (H - z0) * 0.26), q + polar(R * 0.52, a + 0.08, (H - z0) * 0.62), q + polar(R * 0.8, a + 0.1, H - z0 - 0.75)], [ra * 1.25, ra, ra * 0.78, ra * 0.5], 9)
    for a, alto, k in fuera:
        z0 = h + 0.5
        q = tuerce(z0)
        ra = r * 0.4
        c = p + polar(R + 1.9 * k, a, H + alto)
        rama(m, [q, q + polar(R * 0.42, a, (H - z0) * 0.3), p + polar(R + 0.9, a, H - 2.2), p + polar(R + 1.3, a, H + alto * 0.4), c - Z * 0.6], [ra * 1.3, ra * 1.05, ra * 0.8, ra * 0.62, ra * 0.3], 9)
        for j in range(4):
            b = a + TAU * j / 4 + 0.5
            rama(m, [p + polar(R + 1.3, a, H + alto * 0.45), c + polar(1.3 * k, b, 0.4)], [ra * 0.4, ra * 0.14], 6, nivel=(0, 1))
        copa(m, c + Z * 0.5, (3.7 * k, 3.7 * k, 2.1 * k), round(130 * k), 1.7)
        for j in range(round(8 * k)):
            colgante(m, c + polar(2.5 * k, m.rng.random() * TAU, -0.9 * k), m.rng.uniform(1.2, 4.0), 0.5)


def soportes(m, c, R, H, n=8, r=0.3, pie=1.0):
    n, r = round(n * 0.75), r * 1.35
    """What the builders added: tall posts under the rim on their stones, ring beams and crossed braces between them,
    knees to the deck, all lashed."""
    c = Vector(c)
    P = [c + polar(R * 0.82 * pie, TAU * (i + 0.5) / n) for i in range(n)]
    T = [c + polar(R * 0.8, TAU * (i + 0.5) / n, H - 0.55) for i in range(n)]
    niveles = [0.6, 0.84]
    for i in range(n):
        p, t, q, u = P[i], T[i], P[(i + 1) % n], T[(i + 1) % n]
        for k in range(3):
            roca(m, p + polar(0.45, TAU * k / 3 + i, -0.35), (0.95, 0.85, m.rng.uniform(0.8, 1.25)), 900 + 7 * i + k, k + i)
        s = c.x + i
        rama(m, [p - Z * 2.0, p, *(p.lerp(t, f) + Vector((math.sin(s * 3 + f * 5), math.cos(s * 2 + f * 4), 0)) * 0.22 for f in (0.25, 0.5, 0.75)), t], [r * k for k in (1.7, 1.45, 1.15, 1.05, 1.0, 0.95)], 9)
        for k, f in enumerate(niveles):
            a, b = p.lerp(t, f), q.lerp(u, f)
            viga(m, a, b, 0.2, 0.26)
            atado(m, a, t - p, r * 1.12, 3, 0.04, 12, 0.02, 4)
            if k < 1:
                e, g = p.lerp(t, niveles[k + 1]), q.lerp(u, niveles[k + 1])
                (viga(m, a, g, 0.16, 0.2) if (i + k) % 2 else viga(m, b, e, 0.16, 0.2))
        fuera = (t - c).to_2d().to_3d().normalized()
        viga(m, p.lerp(t, 0.86), t + fuera * (R * 0.17) + Z * 0.1, 0.2, 0.24)
        viga(m, p.lerp(t, 0.86), t - fuera * (R * 0.2) + Z * 0.1, 0.2, 0.24)
        enredadera(m, p + Z * 0.5, p.lerp(t, 0.95), r * 1.15, 4.5, 0.8, 0.5)


def vergel(m, c, R, z, huecos=(), k=1.0, lado=1.7):
    """A rim as green as the sheet's: bushes and flowers along it, long vines down from it."""
    c = Vector(c)
    libre = lambda a: all(abs((a - h + math.pi) % TAU - math.pi) > (lado / 2 + 0.5) / R for h in huecos)
    n = round(R * 4.2 * k)
    for i in range(n):
        a = TAU * (i + m.rng.random()) / n
        colgante(m, c + polar(R + 0.2, a, z - 0.15), m.rng.uniform(0.8, 2.5) ** 2, 0.66, polar(1, a))
        if libre(a):
            e = m.rng.uniform(0.45, 0.95)
            mata(m, c + polar(R + 0.25, a, z - 0.35), (e, e, e * 1.1), 10, 0.7)
            if i % 3 == 0:
                for j in range(5):
                    ramo(m, c + polar(R + m.rng.uniform(0, 0.4), a + m.rng.uniform(-0.05, 0.05), z + m.rng.uniform(0.1, 0.5)), polar(1, a, 0.8), 0.45, mat=FLORES)
        if i % 4 == 0:
            for f in (0.25, 0.6):  # the same green from afar
                ramo(m, c + polar(R + 0.25, a, z - 1.6 * f), polar(1, a, 0.3), 1.5, mat=HIEDRA, nivel=(1, 2))


def anillo_verde(m, c, R, z, n=20):
    """The planted ring under a deck (the sheet's second tier): a narrow gallery of earth and ferns between the posts."""
    c = Vector(c)
    with m.con(Matrix.Translation(c)):
        aro(m, z, R, 0.5, 0.4, n)
        for i in range(n):
            a = TAU * (i + 0.5) / n
            for j in range(9):
                luz = m.rng.uniform(0.55, 1.0)
                ramo(m, polar(R + m.rng.uniform(-0.7, 0.9), a + m.rng.uniform(-0.5, 0.5) * TAU / n, z + m.rng.uniform(-0.3, 1.1)), polar(1, a, 0.6), m.rng.uniform(0.9, 1.5), (luz, luz, luz * 0.9),
                     FOLLAJE if j % 2 else HIEDRA, (0, 1, 2) if j < 3 else (0,))
            for j in range(2):
                colgante(m, polar(R + 0.2, a + m.rng.uniform(-0.1, 0.1), z), m.rng.uniform(1.0, 6.5), 0.7, polar(1, a))


def pendon(m, p, a, ancho=1.7, alto=5.2):
    """A long banner with its lotus, hung by its yard."""
    p = Vector(p) + polar(0.3, a)  # clear of the rim's vines
    viga(m, p + polar(ancho * 0.7, a + math.pi / 2, 0.05), p - polar(ancho * 0.7, a + math.pi / 2, -0.05), 0.12, 0.12)
    estandarte(m, p, a, ancho, alto)


def brocal(m, r, z, a, abre=0.42, n=12):
    """The railing round a stair's well, open where the stair meets the floor (plan angle a)."""
    baranda(m, [polar(r, a + abre + (TAU - 2 * abre) * i / n, z) for i in range(n + 1)], 1.05, postes=(0, n))


def esterilla_en(m, a, r, z, cojin):
    with m.con(Matrix.Translation((0, 0, z - 0.05))):
        esterilla(m, a, r, cojin)


def lampara(m, p, r, largo):
    """A paper lantern glowing on its cord."""
    p = Vector(p)
    tubo(m, [p + Z * r, p + Z * (r + largo)], 0.015, METAL, 4, col=HIERRO)
    bola(m, p, r, 10, 6, mat=LUZ, col=(1, 1, 1))
    for s in (-1, 1):
        barra(m, p + Z * (s * r * 0.9), p + Z * (s * r * 1.08), redondo(r * 0.36, 8), MADERA, OSC, testa=False)


def acogedor(m, rc, z, alto, n, pasos, alfombra):
    """Dresses a room whose n posts stand at rc: hanging lamps, a string of lights from post to post, curtains gathered in
    every other bay that no bridge needs, a rug (its radii); its wood then shines warm (iluminar)."""
    k = max(4, round(rc * 0.75))
    for i in range(k):
        lampara(m, polar(rc * 0.66, TAU * (i + 0.5) / k, z + alto - 1.05), 0.3, 0.75)
    for i in range(n):
        a = TAU * i / n
        p, q = polar(rc - 0.15, a - math.pi / n, z + alto - 0.75), polar(rc - 0.15, a + math.pi / n, z + alto - 0.75)
        cae = [p.lerp(q, t / 8) - Z * (1.6 * (t / 8) * (1 - t / 8)) for t in range(9)]
        tubo(m, cae, 0.012, CUERDA, 4)
        for c in cae[1:-1]:
            bola(m, c - Z * 0.07, 0.065, 6, 3, mat=LUZ, col=(1, 1, 1))
        if i % 2 == 0 and all(abs((a - b + math.pi) % TAU - math.pi) > math.pi / n + 0.12 for b in pasos):
            with m.con(giro(a + math.pi / 2, polar((rc - 0.02) * math.cos(math.pi / n), a, z + PISO_M))):
                cortina(m, 2 * rc * math.sin(math.pi / n) - 0.45, alto - 0.75)
    if alfombra:
        r0, r1 = alfombra
        for a0, a1, col, dz in ((r0, r1, (0.62, 0.2, 0.12), 0.02), (r0 + 0.18, r0 + 0.34, (0.94, 0.8, 0.5), 0.026), (r1 - 0.34, r1 - 0.18, (0.94, 0.8, 0.5), 0.026)):
            for i in range(40):
                t, u = TAU * i / 40, TAU * (i + 1) / 40
                m.add([polar(a0, t, z + PISO_M + dz), polar(a1, t, z + PISO_M + dz), polar(a1, u, z + PISO_M + dz), polar(a0, u, z + PISO_M + dz)], [(0, 1, 2, 3)], TELA, col, fija=True, nivel=(0, 1))


def iluminar(m, c, r, z0, z1):
    """The wood inside a lit room becomes the warm one."""
    for i, f in enumerate(m.f):
        if m.mat[i] == MADERA:
            p = sum((m.v[j] for j in f), Vector()) / len(f)
            if z0 < p.z < z1 and math.hypot(p.x - c[0], p.y - c[1]) < r:
                m.mat[i] = CALIDA


def emblema_luz(m, p, a, d):
    """The lit medallion on the great roof: the glowing lotus on its disc of dark wood, ringed in gold."""
    p = Vector(p)
    barra(m, p - polar(0.1, a), p + polar(0.02, a), redondo(d * 0.5, 24), MADERA, (0.5, 0.36, 0.26), testa=False)
    for i in range(20):
        t, u = TAU * i / 20, TAU * (i + 1) / 20
        g = lambda v: p + polar(math.cos(v) * d * 0.52, a + math.pi / 2, math.sin(v) * d * 0.52)
        viga(m, g(t), g(u), 0.2, 0.3, mat=COLOR, col=(0.86, 0.6, 0.26), testa=False)
        g = lambda v: p + polar(0.05, a) + polar(math.cos(v) * d * 0.455, a + math.pi / 2, math.sin(v) * d * 0.455)
        viga(m, g(t), g(u), 0.07, 0.07, mat=LUZ, col=(1, 1, 1), testa=False)
    emblema3d(m, p + polar(0.12, a) - Z * d * 0.04, a, d * 0.72, LUZ, (1, 1, 1))


# ── A building larger than it is drawn (Berón 2026-12-27: «se incrementaría la escala de todo el grupo excepto muebles») ──

# The pictures that run on over a surface: they go on at their own size on the larger building.
SEGUIDAS = {"madera", "testa", "tallado", "piedra", "musgo", "corteza", "ficus", "tela", "losa", "oro", "acero", "laguna"}


def _seguidas():
    return {i for i, n in enumerate(MATS) if n in SEGUIDAS}


@contextlib.contextmanager
def a_medida(m, E, p=(0, 0, 0)):
    """What is added inside keeps its own size about p when the building grows E times: furniture, railings, steps. About
    the origin (without p), what is inside is given in the grown building's own metres."""
    p = Vector(p)
    n = len(m.f)
    with m.con(Matrix.Translation(p) @ Matrix.Scale(1 / E, 4) @ Matrix.Translation(-p)):
        yield
    seguidas = _seguidas()  # (and its grain: `agrandar` makes it E times finer again)
    for i in range(n, len(m.f)):
        if m.mat[i] in seguidas:
            m.uv[i] = [(u / E, w / E) for u, w in m.uv[i]]


def agrandar(mallas, E):
    """The building as it stands: every mesh E times larger, about the plan's origin."""
    seguidas = _seguidas()
    for m in mallas:
        m.v = [v * E for v in m.v]
        m.uv = [[(u * E, w * E) for u, w in q] if mat in seguidas else q for q, mat in zip(m.uv, m.mat)]


def ocupado(puntos, cx, cy, R, z, celda, cabeza=1.55, rodilla=0.55):
    """The cells of a floor (a square of side 2R) with something solid between knee and head height, as bits. cabeza: how
    high it looks, m (on the ground of a grown building, further up: a lake standing over her head is not walked under)."""
    n = math.ceil(2 * R / celda)
    s = puntos[(puntos[:, 2] > z + rodilla) & (puntos[:, 2] < z + cabeza)]
    i, j = np.floor((s[:, 0] - cx + R) / celda).astype(int), np.floor((s[:, 1] - cy + R) / celda).astype(int)
    d = (i >= 0) & (i < n) & (j >= 0) & (j < n)
    g = np.zeros((n, n), np.uint8)
    g[j[d], i[d]] = 1
    return base64.b64encode(np.packbits(g.ravel()).tobytes()).decode()


def puntos_de(mallas, techo=45, bandas=None):
    """Points all over the hard faces, closer than a cell; with `bandas` [(z0, z1)], only those inside one of them (and
    only from the faces that reach one: a big building's whole crown would not fit in memory)."""
    out = []
    bz = np.array(bandas, np.float32) if bandas else None
    for m in mallas:
        tri = []
        for f, mat, niv in zip(m.f, m.mat, getattr(m, "nivel", None) or [0] * len(m.f)):
            if mat not in BLANDO and not (isinstance(niv, tuple) and 0 not in niv):  # (what is drawn only from afar is not there)
                for k in range(1, len(f) - 1):
                    tri.append((m.v[f[0]], m.v[f[k]], m.v[f[k + 1]]))
        if not tri:
            continue
        t = np.array(tri, np.float32)
        if bz is not None:
            lo, hi = t[:, :, 2].min(axis=1), t[:, :, 2].max(axis=1)
            t = t[((lo[:, None] <= bz[None, :, 1]) & (hi[:, None] >= bz[None, :, 0])).any(axis=1)]
            if not len(t):
                continue
        lado = np.maximum(np.linalg.norm(t[:, 1] - t[:, 0], axis=1), np.maximum(np.linalg.norm(t[:, 2] - t[:, 0], axis=1), np.linalg.norm(t[:, 2] - t[:, 1], axis=1)))
        n = np.clip(np.ceil(lado / 0.12), 1, 260).astype(int)
        for k in np.unique(n):
            q = t[n == k]
            u, v = np.meshgrid(np.arange(k + 1) / k, np.arange(k + 1) / k)
            u, v = u[u + v <= 1 + 1e-6], v[u + v <= 1 + 1e-6]
            for parte in np.array_split(q, max(1, len(q) * len(u) // 4_000_000)):
                p = (parte[:, None, 0] * (1 - u - v)[None, :, None] + parte[:, None, 1] * u[None, :, None] + parte[:, None, 2] * v[None, :, None]).reshape(-1, 3)
                p = p[(p[:, 2] < techo)]
                if bz is not None:
                    p = p[((p[:, 2, None] >= bz[None, :, 0]) & (p[:, 2, None] <= bz[None, :, 1])).any(axis=1)]
                out.append(p)
    return np.vstack(out)


def acceso_en(P, cx, cy, R, x, y, z):
    """The free spot nearest to a bed or a chair on a floor (centre, radius), from where one steps onto it (0.55 m clear)."""
    s = P[(P[:, 2] > z + 0.55) & (P[:, 2] < z + 1.55) & (np.abs(P[:, 0] - x) < 4) & (np.abs(P[:, 1] - y) < 4)]
    for r in np.arange(0.4, 3.0, 0.15):
        for j in range(24):
            a = TAU * j / 24
            qx, qy = x + r * math.cos(a), y + r * math.sin(a)
            if math.hypot(qx - cx, qy - cy) > R - 0.8:
                continue
            if len(s) and np.min(np.hypot(s[:, 0] - qx, s[:, 1] - qy)) < 0.55:
                continue
            return qx, qy
    return x, y
