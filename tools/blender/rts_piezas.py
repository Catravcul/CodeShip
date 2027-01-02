"""THE PIECES OF THE WAR'S BUILDINGS (docs/design/macrocosmos.md §7): trunks with roots, crowns of leaf rosettes, decks,
glass domes, bridges, roofs, living water… made straight in few triangles and vertex colours, to be read from a high camera.

Metres, y up, the front towards +z. `Malla` gathers them; `Malla.guarda` bakes how much sky each corner sees into its
colour (mathutils, from `pip install bpy`) and writes one mesh, no pictures, as public/modelos/guerra/<id>.glb.gz.
"""
import gzip
import json
import math
import random
import struct
from contextlib import contextmanager

import numpy as np

TAU = math.tau


def lin(h):
    """0xRRGGBB (or an already linear triple) as linear colour."""
    if not isinstance(h, int):
        return np.asarray(h, float)
    s = np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255]) / 255
    return np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)


def mezcla(a, b, k):
    return lin(a) * (1 - k) + lin(b) * k


def V(*a):
    return np.array(a, float)


def uni(v):
    return v / (np.linalg.norm(v) or 1)


def curva(ps, n):
    """A Catmull-Rom curve through `ps` in `n` steps."""
    ps = [np.asarray(p, float) for p in ps]
    if len(ps) == 2:
        return np.array([ps[0] + (ps[1] - ps[0]) * i / n for i in range(n + 1)])
    q = [2 * ps[0] - ps[1], *ps, 2 * ps[-1] - ps[-2]]
    out = []
    for i in range(n + 1):
        u = i / n * (len(ps) - 1)
        k = min(int(u), len(ps) - 2)
        t = u - k
        a, b, c, d = q[k : k + 4]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    return np.array(out)


def cuelgue(f):
    """What hangs keeps its length when what it hangs from is raised (`eleva`)."""
    def g(self, *a, **k):
        i = len(self.v)
        f(self, *a, **k)
        self.colgados.append((i, len(self.v)))
    return g


class Malla:
    def __init__(self, semilla=1):
        self.v, self.f, self.c, self.s = [], [], [], []
        self.colgados = []
        self.n = 0
        self.az = random.Random(semilla)
        self.tela = self.vidrio = self.roca = self.mini = None
        self.sitios = []

    def pon(self, v, f, c, sombra=1.0):
        """Corners, triangles and colour (one, or one per corner). `sombra`: how much of the baked shade it takes (0: it glows)."""
        v = np.asarray(v, float).reshape(-1, 3)
        c = np.broadcast_to(lin(c) if isinstance(c, int) else np.asarray(c, float), v.shape)
        self.v.append(v)
        self.c.append(c)
        self.s.append(np.full(len(v), sombra))
        self.f.append(np.asarray(f, int).reshape(-1, 3) + self.n)
        self.n += len(v)

    #: Whether its small Commanders go apart (`adorno`): not in the open world (polar_abierto.py), where nobody changes them.
    MINIS_APARTE = True

    @contextmanager
    def adorno(self, p, alto, ancho):
        """What is made within is a small Commander that adorns the building: it goes in a mesh of its own (`mini`), and its place is kept
        (its foot, how tall and how wide), for on the map of another sanctuary that one's own stands there (macrocosmos.md §7.10)."""
        if not self.MINIS_APARTE:
            yield
            return
        if self.mini is None:
            self.mini = Malla()
        m, mios = self.mini, ("v", "f", "c", "s", "n", "colgados")
        suyo = {k: getattr(self, k) for k in mios}
        for k in mios:
            setattr(self, k, getattr(m, k))
        try:
            yield
        finally:
            for k in mios:
                setattr(m, k, getattr(self, k))
                setattr(self, k, suyo[k])
        self.sitios.append((V(*p), float(alto), float(ancho)))

    def malla(self, filas, c, sombra=1.0, cierra=True):
        """A skin between rows of points (rows × columns × 3); `c`: one colour, one per row, or one per corner."""
        P = np.asarray(filas, float)
        a, b, _ = P.shape
        f = []
        for i in range(a - 1):
            for j in range(b if cierra else b - 1):
                p, q = i * b + j, i * b + (j + 1) % b
                f += [(p, q, q + b), (p, q + b, p + b)]
        if not isinstance(c, int):
            c = np.asarray(c, float)
            if c.shape == (a, 3):
                c = np.repeat(c, b, 0)
        self.pon(P, f, c if isinstance(c, int) else c.reshape(-1, 3), sombra)

    # ── Lines and rounds ──────────────────────────────────────────────────────────────────────────────────────────
    def tubo(self, ps, r, c, lados=6, n=None, sombra=1.0, c2=None, veta=0.0):
        """A tube along a curve; `r`: radii spread along it; from colour `c` to `c2`; `veta`: ridges of bark, every other side in."""
        P = curva(ps, n or max(1, (len(ps) - 1) * 3))
        R = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r))
        T = np.gradient(P, axis=0)
        u = np.cross(uni(T[0]), V(0, 0, 1) if abs(uni(T[0])[2]) < 0.9 else V(1, 0, 0))
        filas, col = [], []
        for i, p in enumerate(P):
            t = uni(T[i])
            u = uni(u - t * (u @ t))
            w = np.cross(t, u)
            k = mezcla(c, c2 if c2 is not None else c, i / (len(P) - 1))
            fila, fc = [], []
            for j in range(lados):
                a = j / lados * TAU
                h = 1 - veta * (j % 2)
                fila.append(p + (u * math.cos(a) + w * math.sin(a)) * R[i] * h)
                fc.append(k * (1 - 1.6 * veta * (j % 2)))
            filas.append(fila)
            col.append(fc)
        self.malla(filas, np.array(col), sombra)

    def torno(self, x, z, perfil, c, n=16, sombra=1.0, giro=0.0, arco=TAU, ovalo=1.0):
        """A profile [(radius, height, colour?)…] turned round (x, z)."""
        cierra = arco > TAU - 0.01
        m = n if cierra else n + 1
        filas = [[(x + math.sin(giro + j / n * arco) * p[0], p[1], z + math.cos(giro + j / n * arco) * p[0] * ovalo) for j in range(m)] for p in perfil]
        self.malla(filas, np.array([lin(p[2] if len(p) > 2 else c) for p in perfil]), sombra, cierra)

    def aro(self, x, y, z, r, alto, c, n=20, sombra=1.0, grueso=0.0):
        """A band round a circle, upright; with `grueso`, also its flat top."""
        self.torno(x, z, [(r, y, c), (r, y + alto, c)] + ([(r - grueso, y + alto, c)] if grueso else []), c, n, sombra)

    def bola(self, p, r, c, c2=None, n=8, m=5, sombra=1.0):
        """A ball (r: one radius or three), from `c` below to `c2` above."""
        r = np.broadcast_to(np.asarray(r, float), 3)
        filas = [[(p[0] + math.sin(i / m * math.pi) * math.sin(j / n * TAU) * r[0], p[1] - math.cos(i / m * math.pi) * r[1], p[2] + math.sin(i / m * math.pi) * math.cos(j / n * TAU) * r[2]) for j in range(n)] for i in range(m + 1)]
        self.malla(filas, np.array([mezcla(c, c2 if c2 is not None else c, i / m) for i in range(m + 1)]), sombra)

    def cinta(self, ps, ancho, c, normal, n=None, sombra=1.0):
        """A flat ribbon along a curve, facing `normal`."""
        P = curva(ps, n or max(1, (len(ps) - 1) * 3))
        T = np.gradient(P, axis=0)
        L = np.array([uni(np.cross(uni(t), normal)) * ancho / 2 for t in T])
        self.malla(np.stack([P - L, P + L], 1), c, sombra, False)

    def caja(self, p, t, c, giro=0.0, sombra=1.0):
        """A box standing on `p`, turned round the vertical (no bottom)."""
        s, k = math.sin(giro), math.cos(giro)
        e = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
        v = [(p[0] + (a * k * t[0] + b * s * t[2]) / 2, p[1] + y * t[1], p[2] + (-a * s * t[0] + b * k * t[2]) / 2) for y in (0, 1) for a, b in e]
        self.pon(v, [(i, (i + 1) % 4, (i + 1) % 4 + 4) for i in range(4)] + [(i, (i + 1) % 4 + 4, i + 4) for i in range(4)] + [(4, 5, 6), (4, 6, 7)], c, sombra)

    # ── What is alive ─────────────────────────────────────────────────────────────────────────────────────────────
    def hoja(self, p, d, largo, ancho, c, c2, cae=0.3, arriba=V(0, 1, 0), sombra=1.0):
        """A leaf folded along its middle: base, two sides, tip."""
        d = uni(d)
        l = uni(np.cross(d, arriba))
        m = p + d * largo * 0.5 - arriba * largo * cae * 0.18
        k, e = lin(c), lin(c2)
        self.pon([p, m + l * ancho / 2, p + d * largo - arriba * largo * cae, m - l * ancho / 2], [(0, 1, 2), (0, 2, 3)], [k, k * 0.45 + e * 0.55, e, k * 0.45 + e * 0.55], sombra)

    def roseta(self, p, normal, r, tonos, n=6):
        """A tuft: leaves all round, drooping."""
        nn = uni(normal)
        a = uni(np.cross(nn, V(0.31, 0.2, 0.93)))
        b = np.cross(nn, a)
        g = self.az.random() * TAU
        t = self.az.choice(tonos)
        for i in range(n):
            q = g + (i + self.az.uniform(-0.15, 0.15)) / n * TAU
            self.hoja(p + nn * r * 0.22, a * math.cos(q) + b * math.sin(q), r * self.az.uniform(0.9, 1.15), r * 0.78, mezcla(t, 0x24500F, 0.35), t, 0.42, nn)

    def copa(self, p, rx, ry, tonos, n=34, hoja=None, rz=None, fondo=0x2F5A1B):
        """An umbrella crown: a dark core and rosettes all over it, lighter above."""
        rz = rz or rx
        self.bola((p[0], p[1] - ry * 0.05, p[2]), (rx * 0.86, ry * 0.72, rz * 0.86), mezcla(fondo, 0x1A2A10, 0.5), fondo, 10, 5)
        h = hoja or 1.55 * math.sqrt(rx * rz / n)
        for i in range(n):
            y = 1 - 1.28 * (i + 0.5) / n
            a = i * 2.39996 + self.az.random() * 0.3
            s = math.sqrt(1 - y * y) if y > 0 else 1
            q = V(math.sin(a) * s, y, math.cos(a) * s)
            alto = max(0, y)
            self.roseta(V(*p) + q * V(rx, ry, rz) * 0.9, q * V(0.55 / rx, 1.0 / ry, 0.55 / rz) * rx + V(0, 0.35, 0), h * self.az.uniform(0.88, 1.12), [mezcla(t, 0x2E6414, 0.42 * (1 - alto)) for t in tonos])

    def lobulos(self, p, rx, ry, tonos, n=7, rz=None, hojas=14, bajo=0x173A0A, alza=0.0, hoja=0.27):
        """A flat-topped crown in clumps, as the plates draw them: one in the middle, `n` round it, smaller ones on its rim, dark
        between; and `hojas` tufts of light leaves laid over them, which is what reads as foliage from above."""
        rz = rz or rx
        g = self.az.random() * TAU
        sitios = [(0.0, 0.0, 0.6, 1.0, 0.1)]
        sitios += [(g + i / n * TAU, 0.56, 0.46 * self.az.uniform(0.9, 1.12), 0.8, self.az.uniform(-0.25, 0.0)) for i in range(n)]
        sitios += [(g + (i + 0.5) / n * TAU, 0.86, 0.27 * self.az.uniform(0.85, 1.15), 0.55, self.az.uniform(-0.45, -0.25)) for i in range(n)]
        for i, (a, k, r, h, dy) in enumerate(sitios):
            t = tonos[i % len(tonos)]
            q = (p[0] + math.sin(a) * rx * k, p[1] + ry * (dy + alza * (1 - k)), p[2] + math.cos(a) * rz * k)
            self.bola(q, (rx * r, ry * h, rz * r), mezcla(t, bajo, 0.85), mezcla(t, bajo, 0.25), 8, 4)
        for i in range(hojas):
            a = i * 2.39996 + g
            k = math.sqrt((i + 0.5) / hojas) * 0.97
            q = V(p[0] + math.sin(a) * rx * k, p[1] + ry * (0.95 - 0.95 * k * k) + ry * alza * (1 - k), p[2] + math.cos(a) * rz * k)
            self.roseta(q, V(math.sin(a) * k * 0.7, 1, math.cos(a) * k * 0.7), math.sqrt(rx * rz) * hoja * self.az.uniform(0.85, 1.15), [mezcla(t, 0xE8F27A, 0.1 + 0.16 * (1 - k)) for t in tonos], 6)

    def mata(self, p, r, tonos, n=6):
        """A bush, or a tuft on a deck's edge."""
        for i in range(n):
            a = i * 2.4 + self.az.random()
            k = 0 if i == 0 else 0.62
            self.roseta(V(p[0] + math.sin(a) * r * k, p[1] + r * (0.55 if i == 0 else 0.2), p[2] + math.cos(a) * r * k), V(math.sin(a) * k, 0.9, math.cos(a) * k), r * 0.72, tonos, 5)

    @cuelgue
    def cuelga(self, p, largo, c, c2=None, ancho=0.7):
        """A hanging vine or flower spray: leaves crossed two by two."""
        n = max(2, round(largo / 1.5))
        for i in range(n):
            a = i * 1.3 + self.az.random()
            k = mezcla(c, c2 if c2 is not None else c, i / max(1, n - 1))
            l = V(math.cos(a), 0, math.sin(a)) * ancho * (1 - 0.45 * i / n)
            o = V(p[0], p[1] - i * largo / n, p[2])
            self.pon([o, o + l - V(0, largo / n * 0.55, 0), o - V(0, largo / n * 1.25, 0), o - l - V(0, largo / n * 0.55, 0)], [(0, 1, 2), (0, 2, 3)], k)

    def raices(self, x, z, y, r, largo, n, c, grosor, giro=0.0, lados=5, abre=(0, TAU), suelo=0.0, c2=None):
        """Roots from the trunk's foot (at `y`, `r` from its middle) out to the ground, some of them forked."""
        for i in range(n):
            a = giro + abre[0] + (i + self.az.uniform(-0.18, 0.18)) / n * (abre[1] - abre[0])
            l = largo * self.az.uniform(0.82, 1.15)
            d = V(math.sin(a), 0, math.cos(a))
            t = V(d[2], 0, -d[0]) * self.az.uniform(-0.22, 0.22) * l
            o = V(x, suelo, z)
            self.tubo([o + d * r * 0.5 + V(0, y, 0), o + d * (r + l * 0.2) + V(0, y * 0.42, 0), o + d * (r + l * 0.5) + t * 0.6 + V(0, grosor * 0.6, 0), o + d * (r + l * 0.78) - t * 0.25 + V(0, grosor * 0.3, 0), o + d * (r + l) + t * 0.5 - V(0, grosor * 0.2, 0)], [grosor * 1.3, grosor * 1.05, grosor * 0.7, grosor * 0.42, grosor * 0.1], c, lados, 7, 1.0, c2 if c2 is not None else mezcla(c, 0x3A2514, 0.25))
            if i % 2 == 0:
                u = -t if abs(t @ t) > 0.02 else V(d[2], 0, -d[0]) * l * 0.25
                self.tubo([o + d * (r + l * 0.4) + t * 0.2 + V(0, grosor * 0.6, 0), o + d * (r + l * 0.85) + u * 1.2 - V(0, grosor * 0.15, 0)], [grosor * 0.6, grosor * 0.1], c, 4, 2)

    def tronco(self, x, z, alto, pie, cuello, c, cima=None, n=12, tuerce=0.5, raices=8, largo=None, ramas=None, suelo=0.0, lob=0.16, x2=None, z2=None):
        """A living trunk: ribbed, flared at its foot and at its top (`cima`), with its roots; `ramas`: ends of its boughs [(x, y, z)…]."""
        x2, z2 = x if x2 is None else x2, z if z2 is None else z2
        cima = cima or cuello * 1.25
        filas, col = [], []
        m = 7
        for i in range(m + 1):
            t = i / m
            r = cuello + (pie - cuello) * (1 - t) ** 2.6 + (cima - cuello) * max(0, (t - 0.55) / 0.45) ** 2
            fila, fc = [], []
            for j in range(n):
                a = j / n * TAU + tuerce * t
                k = 1 - lob * 1.7 * (j % 2)
                fila.append((x + (x2 - x) * t + math.sin(a) * r * k, suelo + alto * t, z + (z2 - z) * t + math.cos(a) * r * k))
                fc.append(mezcla(c, 0x2E1B0E, 0.34 * (j % 2) + 0.1 * (1 - t)))
            filas.append(fila)
            col.append(fc)
        self.malla(filas, np.array(col))
        if raices:
            self.raices(x, z, min(alto * 0.3, pie * 1.15), pie * 0.7, largo or pie * 1.9, raices, c, pie * 0.25, self.az.random(), suelo=suelo)
        for q in ramas or []:
            o = V(x2, suelo + alto * 0.93, z2)
            q = V(*q)
            self.tubo([o, o + (q - o) * V(0.35, 0.62, 0.35), q], [cima * 0.62, cima * 0.36, cima * 0.2], mezcla(c, 0x2E1B0E, 0.1), 5, 3)

    # ── What is built ─────────────────────────────────────────────────────────────────────────────────────────────
    def piso(self, x, y, z, r, suelo=0xD9B27C, canto=0xE8B84A, baranda=True, n=20, grueso=None, bajo=0x7A5030, ovalo=1.0, alto=1.25, cristal=None):
        """A round deck: its floor, golden edge, belly and railing (`cristal`: glass between its posts)."""
        g = grueso or max(0.55, r * 0.09)
        self.torno(x, z, [(0.01, y, suelo), (r * 0.7, y, suelo), (r * 0.97, y, mezcla(suelo, 0xFFFFFF, 0.1))], suelo, n, ovalo=ovalo)
        self.torno(x, z, [(r * 0.97, y + 0.12, canto), (r, y + 0.12, canto), (r, y - g * 0.75, mezcla(canto, 0x6A3E14, 0.35))], canto, n, ovalo=ovalo)
        self.torno(x, z, [(r, y - g * 0.75, bajo), (r * 0.62, y - g * 1.5, mezcla(bajo, 0x2A180C, 0.45))], bajo, n, ovalo=ovalo)
        if baranda:
            self.torno(x, z, [(r * 0.955, y + alto * 0.78, canto), (r * 0.975, y + alto, mezcla(canto, 0xFFFFFF, 0.2))], canto, n, ovalo=ovalo)
            if cristal is not None:
                self.torno(x, z, [(r * 0.96, y + 0.1, cristal), (r * 0.96, y + alto * 0.62, cristal)], cristal, n, ovalo=ovalo)
            for i in range(n // 2):
                a = (i + 0.5) / (n // 2) * TAU
                self.palo((x + math.sin(a) * r * 0.965, y, z + math.cos(a) * r * 0.965 * ovalo), alto * 1.12, 0.3, canto, a)

    def palo(self, p, alto, w, c, a=0.0):
        """A post as one card facing out."""
        l = V(math.cos(a), 0, -math.sin(a)) * w / 2
        p = V(*p)
        self.pon([p - l, p + l, p + l + V(0, alto, 0), p - l + V(0, alto, 0)], [(0, 1, 2), (0, 2, 3)], c)

    def columnas(self, x, y, z, r, alto, n, w, c, giro=0.0, ovalo=1.0):
        for i in range(n):
            a = giro + i / n * TAU
            self.tubo([(x + math.sin(a) * r, y, z + math.cos(a) * r * ovalo), (x + math.sin(a) * r, y + alto, z + math.cos(a) * r * ovalo)], w / 2, c, 4, 1)

    def cupula(self, x, y, z, r, alto, vidrio, nervio, n=8, m=4, w=None, brillo=0.35, abre=1.0, giro=0.0, dentro=None, sombra=0.6):
        """A glass dome: panes, each with its own glint, and its golden ribs and rings. `abre` > 1: more than half a ball."""
        w = w or r * 0.045
        fin = math.pi / 2 * abre
        P = lambda a, k, s=1.0: V(x + math.sin(a) * math.sin(k) * r * s, y + (math.cos(k) - math.cos(fin)) * alto * s / (1 - min(0, math.cos(fin))) , z + math.cos(a) * math.sin(k) * r * s)
        nn = n * 2
        for i in range(m):
            for j in range(nn):
                a0, a1 = giro + j / nn * TAU, giro + (j + 1) / nn * TAU
                k0, k1 = i / m * fin, (i + 1) / m * fin
                base = vidrio if dentro is None or i < m - 2 + (j % 3 == 0) else dentro
                q = mezcla(base, 0xFFFFFF, brillo * (0.75 - 0.55 * i / m) * (0.35 + 0.65 * (((j * 7 + i * 5) % 6) / 5)))
                v = [P(a0, k0), P(a0, k1), P(a1, k1), P(a1, k0)]
                self.pon(v, [(0, 1, 2), (0, 2, 3)] if i else [(0, 1, 2)], q, sombra)
        for j in range(n):
            a = giro + j / n * TAU
            l = V(math.cos(a), 0, -math.sin(a)) * w
            filas = [[P(a, i / m * fin, 1.03) - l * min(1, 0.35 + i), P(a, i / m * fin, 1.03) + l * min(1, 0.35 + i)] for i in range(m + 1)]
            self.malla(filas, nervio, 0.7, False)
        for i in range(1, m):
            k = i / m * fin
            filas = [[P(giro + j / nn * TAU, k + s * w / r * 0.8, 1.035) for j in range(nn)] for s in (-1, 1)]
            self.malla(filas, nervio, 0.7)
        self.torno(x, z, [(r * math.sin(fin) * 1.05, y + r * 0.14, nervio), (r * math.sin(fin) * 1.09, y, mezcla(nervio, 0x6A3E14, 0.25))], nervio, nn)

    def puente(self, a, b, ancho=2.6, flecha=0.0, c=0xC99459, canto=0xE8B84A, n=7, lado=0.0, alto=1.15):
        """A bridge from `a` to `b`: `flecha` raises its middle, `lado` bends it sideways."""
        a, b = V(*a), V(*b)
        t = uni((b - a) * V(1, 0, 1))
        l = V(t[2], 0, -t[0])
        P = curva([a, a * 0.75 + b * 0.25 + V(0, flecha * 0.72, 0) + l * lado * 0.72, (a + b) / 2 + V(0, flecha, 0) + l * lado, a * 0.25 + b * 0.75 + V(0, flecha * 0.72, 0) + l * lado * 0.72, b], n)
        T = np.gradient(P, axis=0) * V(1, 0, 1)
        L = np.array([uni(V(q[2], 0, -q[0])) * ancho / 2 for q in T])
        y = V(0, 1, 0)
        self.malla(np.stack([P - L, P + L], 1), c, 1.0, False)
        self.malla(np.stack([P - L * 0.8 - y * 0.75, P + L * 0.8 - y * 0.75], 1), mezcla(c, 0x3A2514, 0.6), 1.0, False)
        for s in (-1, 1):
            B = P + L * s
            self.malla(np.stack([B + y * 0.08, B - y * 0.75], 1), canto, 1.0, False)
            self.malla(np.stack([B + y * alto, B + y * alto * 0.76], 1), canto, 1.0, False)
            for i in range(0, n + 1):
                self.palo(B[i], alto, 0.26, canto, math.atan2(L[i][0], L[i][2]))

    def tejado(self, x, y, z, r, alto, colores, canto, n=8, hueco=0.35, alero=0.0, giro=0.0, punta=0.0, r0=0.0, cuernos=0.0, ovalo=1.0):
        """A tent or pagoda roof: sagging sides in turns of colour, ribs, edge and finial. `alero`: how much its edge dips between corners."""
        def P(a, k, s=1.0):
            q = r0 + (r - r0) * k
            return V(x + math.sin(a) * q * s, y + alto * ((1 - k) ** (1 + hueco * 2)), z + math.cos(a) * q * s * ovalo)
        ks = [0, 0.4, 0.75, 1]
        for j in range(n):
            a0, a1 = giro + j / n * TAU, giro + (j + 1) / n * TAU
            am = (a0 + a1) / 2
            c = colores[j % len(colores)]
            f = math.cos(math.pi / n)
            filas = [[P(a0, k), (P(a0, k) + P(a1, k)) / 2 * V(1, 1, 1) + V(math.sin(am), 0, math.cos(am)) * (1 - f) * r * k * 0.25 + V(0, alero * k * k, 0), P(a1, k)] for k in ks]
            self.malla(filas, np.array([mezcla(c, 0xFFFFFF, 0.16 * (1 - k)) * (0.82 + 0.18 * k) for k in ks]), 1.0, False)
            fila = filas[-1]
            self.malla([[q + V(0, 0.12, 0) for q in fila], [q - V(0, max(0.45, r * 0.06), 0) for q in fila]], canto, 1.0, False)
            l = V(math.cos(a0), 0, -math.sin(a0)) * max(0.16, r * 0.032)
            self.malla([[P(a0, k) - l + V(0, 0.14, 0), P(a0, k) + l + V(0, 0.14, 0)] for k in ks], canto, 1.0, False)
            if cuernos:
                q = P(a0, 1)
                d = V(math.sin(a0), 0, math.cos(a0))
                self.tubo([q - d * cuernos * 0.3, q + d * cuernos * 0.7 + V(0, cuernos * 0.15, 0), q + d * cuernos + V(0, cuernos, 0)], [cuernos * 0.22, cuernos * 0.16, 0.02], canto, 4, 3)
        if punta:
            self.torno(x, z, [(punta * 0.22, y + alto * 0.94, canto), (punta * 0.3, y + alto + punta * 0.25, canto), (punta * 0.09, y + alto + punta * 0.42, canto), (0.01, y + alto + punta, canto)], canto, 6)

    @cuelgue
    def pendon(self, p, ancho, largo, borde, signo, giro=0.0):
        """A hanging banner with its border and its leaf, facing `giro`."""
        d = V(math.sin(giro), 0, math.cos(giro))
        l = V(d[2], 0, -d[0])
        y = V(0, 1, 0)
        p = V(*p)
        def forma(w, a, b, pico, fuera, c):
            o = p + d * fuera
            self.pon([o - l * w - y * a, o + l * w - y * a, o + l * w - y * b, o - y * pico, o - l * w - y * b], [(0, 1, 2), (0, 2, 4), (4, 2, 3)], c, 0.7)
        forma(ancho / 2, 0, largo * 0.86, largo, 0, borde)
        # The cloth, apart: white, it takes its side's colour in the war.
        lienzo = self.tela = self.tela or Malla()
        o, w, n = p + d * 0.1, l * ancho * 0.39, len(lienzo.v)
        lienzo.pon([o - w - y * largo * 0.03, o + w - y * largo * 0.03, o + w - y * largo * 0.83, o - y * largo * 0.94, o - w - y * largo * 0.83], [(0, 1, 2), (0, 2, 4), (4, 2, 3)], np.array([lin(0xFFFFFF)] * 2 + [mezcla(0xFFFFFF, 0x9A90B8, 0.4)] * 3), 0.7)
        lienzo.colgados.append((n, n + 1))
        o = p + d * 0.2 - y * largo * 0.6
        for a in (0, 0.95, -0.95):
            u = y * math.cos(a) + l * math.sin(a)
            w = y * -math.sin(a) + l * math.cos(a)
            h = ancho * (0.52 if a == 0 else 0.4)
            self.pon([o, o + u * h * 0.5 + w * h * 0.24, o + u * h, o + u * h * 0.5 - w * h * 0.24], [(0, 1, 2), (0, 2, 3)], signo, 0.5)

    def petalo(self, p, d, normal, largo, ancho, c, oro, curva_=0.12, venas=3, sombra=0.6, ancho_en=0.55, c2=None):
        """A solar leaf: its golden rim, its blue blade and its veins, on both faces."""
        d, nn = uni(np.asarray(d, float)), uni(np.asarray(normal, float))
        l = uni(np.cross(d, nn))
        nn = np.cross(l, d)
        p = V(*p)
        ts = [0, 0.16, 0.36, 0.58, 0.8, 1]
        an = lambda t: max(0.0, math.sin(math.pi * min(1, t) ** (math.log(0.5) / math.log(ancho_en)))) ** 0.8
        Q = lambda t, s, o: p + d * largo * t + nn * (curva_ * largo * (t * t) + o + abs(s) * ancho * 0.06) + l * s * ancho / 2 * an(t)
        self.malla([[Q(t, -1, 0), Q(t, 0, 0), Q(t, 1, 0)] for t in ts], oro, sombra, False)
        for o in (0.12, -0.12):
            self.malla([[Q(0.05 + t * 0.89, -0.84, o), Q(0.05 + t * 0.89, 0, o), Q(0.05 + t * 0.89, 0.84, o)] for t in ts], np.array([mezcla(c, c2 if c2 is not None else 0x7FA8FF, 0.45 * t) for t in ts]), sombra, False)
        g = max(0.1, ancho * 0.022)
        self.malla([[Q(t, 0, 0.24) - l * g, Q(t, 0, 0.24) + l * g] for t in (0, 0.5, 0.96)], oro, sombra, False)
        for i in range(venas):
            t = 0.2 + 0.5 * i / max(1, venas - 1)
            for s in (-1, 1):
                a, b = Q(t, 0, 0.22), Q(min(0.95, t + 0.17), s * 0.8, 0.22)
                self.pon([a - d * g, a + d * g, b], [(0, 1, 2)], oro, sombra)

    # ── Water ─────────────────────────────────────────────────────────────────────────────────────────────────────
    def estanque(self, x, z, r, piedra=0x9AA0A6, n=14, ovalo=1.0, agua=(0x8FF0FF, 0x12A8E2, 0x0A72B6)):
        """A pool: light in its middle, ripples, and stones round it."""
        self.torno(x, z, [(0.01, 0.42, agua[0]), (r * 0.34, 0.42, agua[1]), (r, 0.4, agua[2])], agua[1], 16, 0.25, ovalo=ovalo)
        for k in (0.5, 0.78):
            self.torno(x, z, [(r * k, 0.5, agua[0]), (r * (k + 0.05), 0.5, agua[0])], agua[0], 16, 0.2, ovalo=ovalo)
        if piedra is not None:
            for i in range(n):
                a = (i + self.az.uniform(-0.1, 0.1)) / n * TAU
                w = TAU * r / n
                self.caja((x + math.sin(a) * r * 1.05, 0, z + math.cos(a) * r * 1.05 * ovalo), (w * 0.88, self.az.uniform(0.9, 1.45), w * 0.62), mezcla(piedra, 0x5B6066, self.az.random() * 0.5), a)

    def chorro(self, x, z, y0, y1, r, n=8, c=0x35D6F7):
        """A column of water, with brighter threads."""
        self.torno(x, z, [(r * 1.35, y0, 0xBFFBFF), (r, y0 + (y1 - y0) * 0.15, c), (r * 0.92, (y0 + y1) / 2, mezcla(c, 0x1C9CE0, 0.35)), (r, y1, c)], c, n, 0.15)
        for i in range(3):
            a = 0.2 + i * 2.1
            q = V(math.sin(a), 0, math.cos(a)) * r * 1.06
            self.cinta([V(x, y0, z) + q, V(x, y1, z) + q], r * 0.42, 0xD8FFFF, V(math.sin(a), 0, math.cos(a)), 1, 0.0)

    def arbol_agua(self, x, z, y0, y1, r, ancho, n=7, c=0x06A6E2, puntas=True, giro=0.0, c2=0x62E6FF, copa=0.5):
        """The small Commander inside a building: a trunk of pressed water that opens, at `copa` of its height, in bare branches
        that go out and then up, each with its twigs."""
        h = y1 - y0
        ym = y0 + h * copa
        self.torno(x, z, [(r * 2.0, y0, 0xB8FAFF), (r * 1.2, y0 + h * 0.08, c2), (r, y0 + h * 0.2, c), (r * 0.9, ym, c), (r * 1.1, ym + h * 0.04, c2)], c, 8, 0.0)
        for i in range(3):
            a = 0.2 + i * 2.1
            q = V(math.sin(a), 0, math.cos(a)) * r * 1.04
            self.cinta([V(x, y0, z) + q * 1.5, V(x, y0 + h * 0.2, z) + q, V(x, ym, z) + q * 0.92], r * 0.3, mezcla(c2, 0xFFFFFF, 0.5), V(math.sin(a), 0, math.cos(a)), 2, 0.0)
        for i in range(n):
            a = giro + i / n * TAU
            k = (1.0, 0.66, 0.85)[i % 3]
            d = V(math.sin(a), 0, math.cos(a))
            l = V(d[2], 0, -d[0])
            o = V(x, ym - h * 0.03, z) + d * r * 0.4
            hh = h * (1 - copa)
            fin = o + d * ancho * k * 1.22 + l * ancho * 0.16 + V(0, hh * (0.62 + 0.36 * (1 - k) / 0.34), 0)
            self.tubo([o, o + d * ancho * 0.42 * k + V(0, hh * 0.14, 0), o + d * ancho * 0.84 * k + l * ancho * 0.05 + V(0, hh * 0.3, 0), o + d * ancho * k + l * ancho * 0.1 + V(0, hh * 0.5, 0), fin], [r * 0.56, r * 0.42, r * 0.3, r * 0.19, r * 0.07], c, 4, 8, 0.0, c2)
            m = o + d * ancho * 0.62 * k + V(0, hh * 0.22, 0)
            for b, e, w in ((a + 1.0, 0.36, 0.26), (a - 0.9, 0.44, 0.22)):
                t = m + V(math.sin(b), 0, math.cos(b)) * ancho * w * k + V(0, hh * e, 0)
                self.tubo([m, m + V(math.sin(b), 0, math.cos(b)) * ancho * w * k + V(0, hh * e * 0.35, 0), t], [r * 0.3, r * 0.2, r * 0.07], c, 3, 3, 0.0, c2)
                if puntas:
                    self.bola(t, r * 0.24, 0xF4FFFF, None, 4, 2, 0.0)
            if puntas:
                self.bola(fin, r * 0.34, 0xF4FFFF, None, 4, 2, 0.0)
        self.tubo([(x, ym, z), (x + ancho * 0.06, ym + (y1 - ym) * 0.55, z), (x, y1, z)], [r * 0.9, r * 0.5, r * 0.1], c, 5, 3, 0.0, c2)

    # ── Out ───────────────────────────────────────────────────────────────────────────────────────────────────────
    def eleva(self, y0, y1, sube, estira=1.0):
        """Raises what stands over `y1` by `sube` metres, lengthening only what is between `y0` and `y1` (its trunks), and then
        stretches the whole by `estira`. The war's buildings share one height (macrocosmos/data/partida.ts `MEDIDAS`)."""
        alza = lambda y: np.clip((y - y0) / (y1 - y0), 0, 1) * sube
        de = [None] * len(self.v)
        for i, j in self.colgados:
            de[i:j] = [max(v[:, 1].max() for v in self.v[i:j])] * (j - i)
        for v, y in zip(self.v, de):
            v[:, 1] = (v[:, 1] + alza(v[:, 1] if y is None else y)) * estira
        # (a mini from the ground up is as much longer as its building)
        self.sitios = [(V(p[0], (p[1] + alza(p[1])) * estira, p[2]), (p[1] + h + alza(p[1] + h)) * estira - (p[1] + alza(p[1])) * estira, w) for p, h, w in self.sitios]

    def junta(self):
        return np.concatenate(self.v), np.concatenate(self.f), np.concatenate(self.c), np.concatenate(self.s)

    def cocida(self, rayos=40, lejos=0.35, fuerza=0.56):
        """The colours with the sky each corner sees laid on them: what is under a deck or inside a crown darkens."""
        from mathutils import Vector
        from mathutils.bvhtree import BVHTree

        v, f, c, s = self.junta()
        bvh = BVHTree.FromPolygons([tuple(p) for p in v], [tuple(t) for t in f])
        tam = float(np.max(v.max(0) - v.min(0)))
        dirs = []
        for i in range(rayos):
            y = 0.08 + 0.92 * (i + 0.5) / rayos
            a = i * 2.39996
            q = math.sqrt(1 - y * y)
            dirs.append(Vector((q * math.sin(a), y, q * math.cos(a))))
        visto = {}
        k = np.ones(len(v))
        for i, p in enumerate(v):
            if s[i] < 0.05:
                continue
            key = tuple(np.round(p, 2))
            if key not in visto:
                o = Vector(p)
                luz = 0.0
                for d in dirs:
                    hit = bvh.ray_cast(o + d * tam * 0.006, d, tam * lejos)
                    luz += 1 if hit[0] is None else 0.75 * (hit[3] / (tam * lejos)) ** 0.7
                visto[key] = luz / rayos
            k[i] = 1 - s[i] * fuerza * (1 - visto[key]) ** 1.15
        return v, f, np.clip(c * k[:, None], 0, 1)

    # Other Mallas, written apart as «<name>-tela» and «<name>-vidrio»: the cloth that takes its side's colour in the war, and the glass one sees through.
    # And «<name>-roca»: the crag it grips, drawn only where there is one (rts_oasis.py); «<name>-mini»: its small Commanders (`adorno`), each place an
    # empty node «<name>-sitio-<i>», its foot where it stands and its scale (width, height, width).

    #: Which corners are of its inside (polar_abierto.py `Fina.pon`), a list beside `v`: they go apart too, as «<name>-dentro», for the game not to draw them from afar.
    es_dentro = None

    def en_dos(self, nombre):
        """Its own mesh, with the sky baked on the whole; what is of its inside, apart from it."""
        v, f, c = self.cocida()
        if not self.es_dentro or not any(d.any() for d in self.es_dentro):
            return [(nombre, (v, f, c))]
        d = np.concatenate(self.es_dentro)
        assert len(d) == len(v), f"{nombre}: {len(d)} marcas para {len(v)} esquinas"
        partes = []
        for n, g in ((f"{nombre}-dentro", f[d[f[:, 0]]]), (nombre, f[~d[f[:, 0]]])):
            suyas, g = np.unique(g, return_inverse=True)
            partes.append((n, (v[suyas], g.reshape(-1, 3), c[suyas])))
        return partes

    def guarda(self, ruta, nombre):
        """One mesh (after its `tela`, its `vidrio`, its `roca` and its `mini`, if it has them), colours in its corners, as a .glb.gz (or .glb). Returns its triangles and bytes."""
        partes = [(f"{nombre}-{k}", m.cocida(rayos=8)) for k, m in (("tela", self.tela), ("vidrio", self.vidrio), ("roca", self.roca), ("mini", self.mini)) if m and m.n] + self.en_dos(nombre)
        trozos, vistas, accesos, o, total = [], [], [], 0, 0
        for v, f, c in (q for _, q in partes):
            a = np.concatenate([np.round(v, 3), np.round(c * 255)], 1)
            u, inv = np.unique(a, axis=0, return_inverse=True)
            f = inv.reshape(-1)[f]
            f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
            pos = u[:, :3].astype("<f4")
            col = np.concatenate([u[:, 3:].astype("u1"), np.full((len(u), 1), 255, "u1")], 1)
            corto = len(u) < 65536
            ind = f.reshape(-1).astype("<u2" if corto else "<u4").tobytes()
            k = len(vistas)
            for i, t in enumerate((pos.tobytes(), col.tobytes(), ind + b"\0" * (-len(ind) % 4))):
                vistas.append({"buffer": 0, "byteOffset": o, "byteLength": len(ind) if i == 2 else len(t), "target": 34963 if i == 2 else 34962})
                trozos.append(t)
                o += len(t)
            accesos += [
                {"bufferView": k, "componentType": 5126, "count": len(u), "type": "VEC3", "min": [float(x) for x in pos.min(0)], "max": [float(x) for x in pos.max(0)]},
                {"bufferView": k + 1, "componentType": 5121, "normalized": True, "count": len(u), "type": "VEC4"},
                {"bufferView": k + 2, "componentType": 5123 if corto else 5125, "count": f.size, "type": "SCALAR"},
            ]
            total += len(f)
        n = range(len(partes))
        j = {
            "asset": {"version": "2.0", "generator": "codeship tools/blender/rts_edificios.py"},
            "scene": 0, "scenes": [{"nodes": [*range(len(partes) + len(self.sitios))]}],
            "nodes": [{"mesh": i, "name": partes[i][0]} for i in n] + [{"name": f"{nombre}-sitio-{i}", "translation": [round(float(x), 3) for x in p], "scale": [round(w, 3), round(h, 3), round(w, 3)]} for i, (p, h, w) in enumerate(self.sitios)],
            "materials": [{"name": nombre, "doubleSided": True, "pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": 0.85}}],
            "meshes": [{"name": partes[i][0], "primitives": [{"attributes": {"POSITION": i * 3, "COLOR_0": i * 3 + 1}, "indices": i * 3 + 2, "material": 0}]} for i in n],
            "accessors": accesos,
            "bufferViews": vistas, "buffers": [{"byteLength": o}],
        }
        js = json.dumps(j, separators=(",", ":")).encode()
        js += b" " * (-len(js) % 4)
        b = b"".join(trozos)
        glb = struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(b)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(b), 0x004E4942) + b
        datos = gzip.compress(glb, 9, mtime=0) if ruta.endswith(".gz") else glb
        with open(ruta, "wb") as h:
            h.write(datos)
        return total, len(datos), v.max(0) - v.min(0)
