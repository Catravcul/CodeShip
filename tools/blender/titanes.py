"""THE TITANS OF THE WARS (docs/design/macrocosmos.md §7.8c; macrocosmos/data/titanes.ts): one per sanctuary, level 10, each with a real
world of the Solar System for its head and its armour over a body of night sky; their looks, our proposal on Berón's idea («aspecto
interplanetario»). Made for the war's high camera, about 5 m tall.

    pip install bpy scikit-image
    python3 tools/blender/titanes.py [titan-sabana …]

writes public/modelos/guerra/<id>.glb.gz, in the abominations' way (abominaciones.py): one skin, what goes over it, and four meshes,
`quieto`, `paso1`, `paso2` and `hechizo`. Metres, y up, the front towards +z, the feet on y = 0.
"""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from abominaciones import LADOS, Humano, alza, pasos  # noqa: E402
from quimeras import RAIZ, suave, tinta  # noqa: E402
from rts_piezas import TAU, V, curva, lin, mezcla, uni  # noqa: E402

CABEZA, R = V(0, 4.4, 0.2), 0.68


def ruido(p, f, semilla=0.0):
    """Smooth noise, about -1 to 1, at `f` waves a metre."""
    p = np.asarray(p, float) * f + semilla
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    a = np.sin(x + 1.7 * np.sin(y * 1.1 + 0.6 * z)) + np.sin(y * 1.3 + 1.5 * np.sin(z * 0.9 + x * 0.7) + 2) + np.sin(z * 1.2 + 1.6 * np.sin(x * 1.2 - y * 0.5) + 4)
    b = np.sin(x * 2.3 + y * 1.1 + 1.2 * np.sin(z * 2.1)) + np.sin(y * 2.6 - z * 1.7 + 1.1 * np.sin(x * 2.4))
    return a / 3 * 0.68 + b / 2 * 0.32


def franjas(y, tonos):
    """Bands of a gas giant: `y` from -1 to 1 along `tonos`."""
    T = np.array([lin(t) for t in tonos])
    k = np.clip((np.asarray(y) + 1) / 2, 0, 1) * (len(T) - 1)
    return np.stack([np.interp(k, range(len(T)), T[:, i]) for i in range(3)], -1)


class Titan(Humano):
    def __init__(self, semilla, tierra):
        """`tierra(d, p)`: the colour and the relief of its world, by the direction from its middle and the place."""
        super().__init__(semilla)
        self.tierra = tierra
        #: While its head is made: only there does its world have its poles.
        self.polos = False

    def cielo(self, nebula, nebula2):
        """The body: broad shoulders, long arms, heavy legs, all of it night sky with its Milky Way and its stars."""
        NOCHE = 0x15153F
        self.armazon((0, 2.05, 0), (0, 3.7, 0.1), (0, 3.95, 0.15))
        self.cadena("raiz", [(-0.3, 2.0, 0), (0.3, 2.0, 0)], [0.46, 0.46], NOCHE)
        self.cadena("tronco", [(0, 2.15, 0.02), (0, 2.65, 0.06), (0, 3.3, 0.02)], [0.5, 0.58, 0.68], NOCHE, chato=1.25)
        self.cadena("tronco", [(-0.95, 3.45, 0), (0, 3.55, -0.05), (0.95, 3.45, 0)], [0.4, 0.42, 0.4], NOCHE)
        self.cadena("cuello", [(0, 3.6, 0.05), (0, 3.95, 0.15)], [0.33, 0.28], NOCHE)
        self.miembro("brazo", [(1.12, 3.42, 0), (1.42, 2.9, -0.02), (1.56, 2.45, 0.02), (1.66, 1.8, 0.2), (1.66, 1.35, 0.36)], [0.38, 0.3, 0.25, 0.3, 0.3], NOCHE, "")
        self.miembro("pierna", [(0.45, 1.95, 0), (0.58, 1.45, 0.06), (0.62, 1.05, 0.1), (0.64, 0.5, 0.02), (0.65, 0.18, 0.05)], [0.46, 0.4, 0.31, 0.33, 0.4], NOCHE, "")
        sitios = []

        def pinta(p, n, c, z):
            # The Milky Way crosses it aslant, bright in its middle and torn by dark dust.
            via = np.exp(-(((p[:, 1] - 2.6 - 0.75 * p[:, 0] + 0.3 * ruido(p, 2.2)) / 0.42) ** 2))
            c = tinta(c, nebula, suave(0.0, 0.8, ruido(p, 1.7, 3)) * 0.75)
            c = tinta(c, nebula2, suave(0.15, 0.9, ruido(p, 2.1, 9)) * 0.7)
            c = tinta(c, 0xC9BCEB, via * suave(-0.5, 0.5, ruido(p, 4.5, 5)) * 0.7)
            sitios.append((p, n))
            return c

        self.piel(pinta, 8500)
        p, n = sitios[0]
        for i in self.az.sample(range(len(p)), 210):
            r = self.az.choice([0.018, 0.022, 0.028, 0.046])
            self.bola(p[i] + n[i] * r * 0.3, r, self.az.choice([0xFFFFFF, 0xFFFFFF, 0xCFE0FF, 0xFFE9B0, 0xFFC9A8]), None, 4, 2, 0.0)

    def mundo(self, o, r, tierra=None, n=44, m=26, eje=(0, 1, 0), sombra=0.7, talla=(1, 1, 1)):
        """A whole world; `talla`: drawn out of round. What would go under the ground stays on it."""
        t = uni(V(*eje))
        x = uni(np.cross(t, V(0, 0, 1)))
        z = np.cross(x, t)
        i, j = np.meshgrid(np.linspace(0, math.pi, m + 1), np.arange(n) / n * TAU, indexing="ij")
        d = np.stack([np.sin(i) * np.sin(j), -np.cos(i), np.sin(i) * np.cos(j)], -1)
        c, h = (tierra or self.tierra)(d.reshape(-1, 3), d.reshape(-1, 3))
        d = d * V(*talla)
        w = d[..., :1] * x + d[..., 1:2] * t + d[..., 2:] * z
        P = V(*o) + w * (r * (1 + np.reshape(h, d.shape[:2])))[..., None]
        P[..., 1] = np.maximum(P[..., 1], 0)
        self.malla(P, np.clip(c, 0, 1).reshape(m + 1, n, 3), sombra)

    def costra(self, a, b, r0, r1, frente=(0, 0, 1), abre=math.pi, n=18, m=6, grueso=0.07, chato=1.0, roto=0.12, bulto=0.0):
        """A piece of its world's crust round a limb from `a` to `b`, broken at its edges: outside, its ground; at the edge, its thickness."""
        a, b = V(*a), V(*b)
        t = uni(b - a)
        w = uni(V(*frente) - t * (V(*frente) @ t))
        x = np.cross(w, t)
        largo = np.linalg.norm(b - a)
        cierra = abre >= math.pi
        cols = n if cierra else n + 1
        P = np.zeros((m + 1, cols, 3))
        O = np.zeros_like(P)
        for j in range(cols):
            g = (j / n * 2 - 1) * abre
            o = x * math.sin(g) * chato + w * math.cos(g)
            de, a_ = [self.az.uniform(-1, 1) * roto for _ in range(2)]
            for i in range(m + 1):
                k = (-de if i == 0 else 1 + a_ if i == m else i / m)
                P[i, j] = a + t * largo * k + o * (r0 + (r1 - r0) * k + bulto * math.sin(min(1, max(0, k)) * math.pi) + grueso)
                O[i, j] = o
        d = (P - (a + b) / 2) / max(largo, r0 + r1) * 1.6
        c, h = self.tierra(d.reshape(-1, 3), P.reshape(-1, 3))
        P += O * (np.reshape(h, (m + 1, cols, 1)) * min(r0, 0.5))
        c = np.clip(c, 0, 1).reshape(m + 1, cols, 3)
        self.malla(P, c, 0.85, cierra)
        for i in (0, m):
            self.malla([P[i], P[i] - O[i] * grueso * 1.7], np.stack([c[i] * 0.75, c[i] * 0.3]), 0.7, cierra)
        if not cierra:
            for j in (0, cols - 1):
                self.malla([P[:, j], P[:, j] - O[:, j] * grueso * 1.7], np.stack([c[:, j] * 0.75, c[:, j] * 0.3]), 0.7, False)

    def armadura(self, hombro=0.52):
        """Its head and its armour: breastplate, shoulders, belt, forearms, thighs, shins and boots."""
        self.fijo, self.polos = "cabeza", True
        self.mundo(CABEZA, R)
        self.polos = False
        self.fijo = "tronco"
        self.costra((0, 3.62, 0.0), (0, 2.75, 0.05), 0.55, 0.6, abre=1.25, n=22, m=9, chato=1.35, bulto=0.12)
        self.costra((0, 3.65, -0.05), (0, 2.5, -0.02), 0.5, 0.52, (0, 0, -1), 1.15, 20, 9, chato=1.35, bulto=0.12)
        self.fijo = "raiz"
        self.costra((0, 2.2, 0.02), (0, 1.86, 0.02), 0.5, 0.58, n=26, m=3, chato=1.45, roto=0.25)
        for s, l in LADOS:
            if hombro:  # (They go with the trunk: the arm rises from under them.)
                self.mundo((s * 1.2, 3.58, 0), hombro, n=28, m=16, eje=(s * 0.35, 1, 0))
            self.fijo = f"brazo-{l}2"
            self.costra((s * 1.56, 2.4, 0.04), (s * 1.66, 1.6, 0.27), 0.25, 0.33, (s, 0, 0), n=16, m=6, bulto=0.05)
            self.fijo = f"pierna-{l}"
            self.costra((s * 0.52, 1.72, 0.04), (s * 0.61, 1.2, 0.09), 0.42, 0.34, (s * 0.5, 0, 1), 1.7, 14, 5)
            self.fijo = f"pierna-{l}2"
            self.costra((s * 0.62, 1.08, 0.1), (s * 0.65, 0.12, 0.05), 0.3, 0.44, n=18, m=7, roto=0.06)
            self.mundo((s * 0.67, 0.13, 0.42), 1, n=18, m=9, talla=(0.36, 0.25, 0.46))
            for i in (-1, 0, 1):
                self.mundo((s * 0.67 + i * 0.21, 0.1, 0.84 - 0.05 * abs(i)), 1, n=9, m=6, talla=(0.12, 0.13, 0.17))

    def manos(self, c, una):
        for s, l in LADOS:
            self.dedos((s * 1.66, 1.18, 0.42), l, 3, 0.42, 0.115, c, una, 0.2, 0.34)

    def mirada(self, c, c2, y=0.1, ancho=0.2, alto=0.085, x=0.3, cae=0.5):
        """Two lit eyes on its world, slanting to its middle, in dark sockets; it has no other face."""
        self.fijo = "cabeza"
        for k, r, col in ((1.28, 1.012, None), (1.0, 1.03, c), (0.5, 1.05, c2)):
            for s in (-1, 1):
                v = []
                for j in range(12):
                    a = j / 12 * TAU
                    u, w = math.cos(a) * ancho * k, math.sin(a) * alto * k * (1.6 if k > 1 else 1) * (1 - 0.35 * math.cos(a))
                    q = V(s * (x + u), y + w + u * cae, 0)
                    q[2] = math.sqrt(max(0.05, 1 - q[0] ** 2 - q[1] ** 2))
                    v.append(CABEZA + uni(q) * R * (r + 0.02))
                m = np.mean(v, 0)
                m = CABEZA + uni(m - CABEZA) * R * (r + 0.02)
                self.pon([m, *v], [(0, 1 + j, 1 + (j + 1) % 12) for j in range(12)], 0x0B0A1E if col is None else col, 0.0)
        self.fijo = None

    def anillo(self, o, eje, bandas, n=56, hueso="cabeza"):
        """Flat rings round `o`: [(inner radius, outer, colour)…]."""
        t = uni(V(*eje))
        x = uni(np.cross(t, V(0, 0, 1) if abs(t[2]) < 0.9 else V(1, 0, 0)))
        z = np.cross(x, t)
        self.fijo = hueso
        for a, b, c in bandas:
            aro = lambda r, h: [V(*o) + t * h + (x * math.sin(j / n * TAU) + z * math.cos(j / n * TAU)) * r for j in range(n)]
            self.malla([aro(a, 0.012), aro(b, 0.012), aro(b, -0.012), aro(a, -0.012), aro(a, 0.012)], c, 0.35)
        self.fijo = None

    def mancha(self, o, capas, alto=0.85, n=20, bulto=0.12):
        """A round mark on the breastplate: layers [(radius, how far out, colour, shade)…]."""
        self.fijo = "tronco"
        for r, h, c, k in capas:
            q = V(*o) + V(0, 0, h)
            v = [q + V(math.sin(j / n * TAU) * r * (1 + bulto * math.sin(j * 2.3)), math.cos(j / n * TAU) * r * alto, -0.55 * (math.sin(j / n * TAU) * r) ** 2) for j in range(n)]
            self.pon([q, *v], [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)], c, k)
        self.fijo = None

    def cristal(self, p, d, largo, r, c, c2, lados=5):
        d = uni(V(*d))
        a = uni(np.cross(d, V(0.3, 0.2, 0.93)))
        b = np.cross(d, a)
        aro = lambda k, x: [V(*p) + d * largo * k + (a * math.cos(j / lados * TAU) + b * math.sin(j / lados * TAU)) * r * x for j in range(lados)]
        self.malla([aro(0, 0.75), aro(0.62, 1.0), aro(1, 0.02)], np.array([[mezcla(c, c2, min(1, k + 0.3 * (j % 2))) for j in range(lados)] for k in (0.0, 0.4, 0.8)]), 0.35)

    def lunita(self, o, r, c, c2, crater=True, hueso="tronco"):
        """A small moon, lumpy."""
        s = self.az.random() * 9

        def t(d, _):
            h = 0.16 * ruido(d, 2.2, s) - (0.3 * suave(0.9, 0.99, d @ uni(V(0.4, 0.45, 0.8))) if crater else 0)
            return tinta(np.tile(lin(c), (len(d), 1)), c2, suave(-0.4, 0.6, ruido(d, 3.1, s + 4))), h

        self.fijo = hueso
        self.mundo(o, r, t, 14, 9, (0.3, 1, 0.1))
        self.fijo = None


def sabana():
    """Mars: Olympus Mons on each shoulder, Valles Marineris for a mouth and across its breast, its polar cap, and Phobos and Deimos."""

    def marte(d, p):
        c = np.tile(lin(0xC2562A), (len(d), 1))
        c = tinta(c, 0xF0A468, suave(-0.05, 0.5, ruido(p, 3.3, 1)) * 0.85)
        c = tinta(c, 0x4A2220, suave(0.05, 0.35, ruido(p, 2.6, 6)) * 0.85)
        h = 0.03 * ruido(p, 6.5, 2)
        # The canyon: a long torn gash a little under the equator.
        y = d[:, 1] + 0.36 + 0.06 * np.sin(d[:, 0] * 11) + 0.02 * np.sin(d[:, 0] * 29)
        k = np.exp(-((y / 0.075) ** 2)) * suave(0.75, 0.5, np.abs(d[:, 0])) * suave(0.1, 0.35, d[:, 2])
        c = tinta(c, 0x2A0C0A, np.clip(k * 1.4, 0, 1))
        casquete = suave(0.86, 0.9, d[:, 1] + 0.04 * ruido(d, 7)) * G.polos
        return tinta(c, 0xFFF6EE, casquete), h - 0.09 * k + 0.02 * casquete

    G = Titan(41, marte)
    G.cielo(0x7A2350, 0xB0502A)
    G.armadura(0)
    G.mirada(0xFFB63A, 0xFFF6C8)
    G.manos(0x2A1B45, 0xC2562A)
    for s, l in LADOS:
        # The greatest volcano known: its cliff at the foot, its gentle flanks, its nested craters.
        G.fijo = "tronco"
        o, t = V(s * 1.2, 3.5, 0), uni(V(s * 0.3, 1, 0))
        x = uni(np.cross(t, V(0, 0, 1)))
        z = np.cross(x, t)
        filas, col = [], []
        for r, h, c in ((0.62, -0.2, 0x6A2E20), (0.74, 0.0, 0x8A3C24), (0.72, 0.1, 0xB04A28), (0.5, 0.36, 0xCF6A38), (0.27, 0.66, 0xE8935A), (0.2, 0.74, 0xF2B07A), (0.15, 0.68, 0x7A2A1A), (0.1, 0.55, 0xFF7A1E), (0.001, 0.54, 0xFFD060)):
            fila, fc = [], []
            for j in range(26):
                a = j / 26 * TAU
                k = 1 + (0.05 * (j % 2) if 0.1 <= h <= 0.6 else 0) + 0.05 * math.sin(a * 3 + s)
                fila.append(o + (x * math.sin(a) + z * math.cos(a)) * r * k + t * h)
                fc.append(lin(c) * (1 if j % 2 else 0.8))
            filas.append(fila)
            col.append(fc)
        G.malla(filas, np.array(col).clip(0, 1), 0.7)
        # Lava down its flanks.
        for i in range(5):
            a = i / 5 * TAU + 0.5
            u = lambda q, r, h: o + (x * math.sin(q) + z * math.cos(q)) * r + t * h
            G.tubo([u(a, 0.19, 0.76), u(a + 0.1, 0.36, 0.55), u(a - 0.06, 0.52, 0.37), u(a + 0.05, 0.68, 0.18)], [0.035, 0.04, 0.03, 0.012], 0xFFC040, 5, 6, 0.0, 0xE8481A)
        # Rocks along the forearm and the shin.
        for hueso, a, b, n in ((f"brazo-{l}2", (s * 1.86, 2.3, 0.0), (s * 1.98, 1.7, 0.2), 3), (f"pierna-{l}2", (s * 0.95, 0.95, 0.05), (s * 1.06, 0.45, 0.02), 2)):
            G.fijo = hueso
            for i in range(n):
                G.cristal(V(*a) + (V(*b) - V(*a)) * i / max(1, n - 1), (s, 0.75, -0.1), 0.42 - 0.06 * i, 0.12, 0x7A3422, 0xE0854E, 4)
    # A ridge of rock down the back.
    G.fijo = "tronco"
    for i in range(5):
        for x in (-0.2, 0.2) if i % 2 else (0,):
            G.cristal((x, 3.75 - 0.28 * i, -0.62), (x * 1.5, 0.8, -0.75), 0.75 - 0.08 * i, 0.17, 0x6A2E20, 0xE0854E, 4)
    # The canyon again, across the breastplate, with fire at the bottom.
    G.tubo([(-0.62, 3.38, 0.5), (-0.3, 3.2, 0.78), (0.0, 3.22, 0.83), (0.3, 3.05, 0.8), (0.66, 3.02, 0.52)], [0.01, 0.05, 0.065, 0.05, 0.01], 0xFF6A1E, 5, 16, 0.0, 0xFFC040)
    G.lunita((-1.35, 4.75, 0.5), 0.22, 0x8A7466, 0x5A483E)
    G.lunita((1.5, 4.95, -0.35), 0.14, 0xB09A84, 0x7A6656, False)
    return G, pasos(0.38, 0.32, 0.3)


def polo():
    """Enceladus: an ice shell cut by its four blue «tiger stripes», with its geysers blowing from its back and the ice of Saturn's E ring round it."""
    HIELO, AZUL = 0xE9F3F9, 0x2AA2DC

    def encelado(d, p):
        c = np.tile(lin(HIELO), (len(d), 1))
        c = tinta(c, 0xA9CBE2, suave(-0.1, 0.8, ruido(p, 3.6, 2)) * 0.85)
        # Fine cracks everywhere; and the stripes, on the southern half, side by side.
        g = np.abs(ruido(p, 3.0, 7))
        c = tinta(c, 0x6FA9CC, suave(0.06, 0.02, g) * 0.8)
        u = (d[:, 0] * 0.9 + 0.12 * np.sin(d[:, 1] * 8)) * 4.2
        k = suave(0.3, 0.16, np.abs(u - np.round(u))) * suave(-0.12, -0.28, d[:, 1]) * (np.abs(d[:, 0]) < 0.6)
        return tinta(c, AZUL, k), 0.02 * ruido(p, 7.0, 3) - 0.035 * k - 0.02 * suave(0.06, 0.02, g)

    G = Titan(43, encelado)
    G.cielo(0x1E5C8C, 0x3FA79A)
    G.armadura(0.54)
    G.mirada(0x2FB4F2, 0xEAFBFF)
    G.manos(0x1B2A5C, 0xBFE6FA)
    # The geysers: each a jet that opens as it rises, white at its heart, and their ice falling back.
    G.fijo = "tronco"
    for i, (a, l) in enumerate(((-1.15, 1.5), (-0.72, 1.85), (-0.28, 2.0), (0.28, 2.0), (0.72, 1.85), (1.15, 1.5))):
        o = V(math.sin(a) * 0.55, 3.35 - 0.1 * abs(a), -0.55)
        d = uni(V(math.sin(a) * 1.15, math.cos(a) * 0.95, -0.55))
        cae = V(0, -0.22, -0.12) * l
        G.tubo([o, o + d * l * 0.5, o + d * l + cae], [0.05, 0.13, 0.27], 0xFFFFFF, 7, 7, 0.0, 0xA8DCF6, 0.12)
        G.bola(o + d * l + cae, (0.29, 0.22, 0.29), 0xBFE6FA, 0xFFFFFF, 8, 4, 0.1)
        G.tubo([o - d * 0.1, o + d * 0.22], [0.16, 0.08], AZUL, 7, 2, 0.3, HIELO)
        for _ in range(9):
            q = o + d * l * G.az.uniform(0.75, 1.15) + cae + V(*[G.az.uniform(-0.38, 0.38) for _ in range(3)])
            G.bola(q, G.az.uniform(0.025, 0.06), 0xE9F7FF, None, 4, 2, 0.0)
    for s, l in LADOS:
        G.fijo = "tronco"
        for x, y, z, k in ((0.35, 0.95, 0.15, 0.62), (0.75, 0.7, -0.15, 0.55), (0.6, 0.6, 0.5, 0.45), (0.1, 0.9, -0.45, 0.45)):
            d = uni(V(s * x, y, z))
            G.cristal(V(s * 1.2, 3.58, 0) + d * 0.45, d, k, 0.12, 0x5FB6E6, 0xFFFFFF)
        for hueso, a, b, n in ((f"brazo-{l}2", (s * 1.85, 2.3, 0.0), (s * 1.98, 1.65, 0.2), 4), (f"pierna-{l}2", (s * 0.92, 0.95, 0.05), (s * 1.05, 0.4, 0.02), 3)):
            G.fijo = hueso
            for i in range(n):
                G.cristal(V(*a) + (V(*b) - V(*a)) * i / (n - 1), (s, 0.8, -0.15), 0.5 - 0.06 * i, 0.09, 0x5FB6E6, 0xFFFFFF)
    # The stripes again, down the breastplate, lit from the sea beneath.
    G.fijo = "tronco"
    for i in range(4):
        x = (i - 1.5) * 0.27
        z = lambda q: 0.86 - 0.55 * q * q
        G.tubo([(x - 0.1, 3.5, z(x - 0.1) - 0.16), (x + 0.02, 3.3, z(x)), (x - 0.03, 3.1, z(x) + 0.03), (x + 0.1, 2.88, z(x + 0.1) - 0.02)], [0.012, 0.05, 0.045, 0.01], 0x2FC0FF, 5, 9, 0.0, 0x9AEBFF)
    # A crown of ice.
    G.fijo = "cabeza"
    for i in range(7):
        a = (i - 3) * 0.42
        d = uni(V(math.sin(a), 1.0, -0.15 + 0.35 * math.cos(a)))
        G.cristal(CABEZA + d * R * 0.95, d, 0.5 - 0.075 * abs(i - 3), 0.085, 0x5FB6E6, 0xFFFFFF)
    # The E ring, thin and loose, round the hips.
    G.fijo = "raiz"
    for i in range(46):
        a = i / 46 * TAU
        r = 1.18 + G.az.uniform(-0.1, 0.12)
        G.bola((math.sin(a) * r, 2.05 + 0.2 * math.sin(a) + G.az.uniform(-0.04, 0.04), math.cos(a) * r), G.az.uniform(0.02, 0.055), 0xCFEAFA, 0xFFFFFF, 5, 3, 0.1)
    G.fijo = None
    return G, pasos(0.38, 0.32, 0.3)


def reino():
    """Saturn: its golden bands, the storm with six sides on its crown, its rings for a collar and a halo, lightning, and its moons."""
    TONOS = [0xB08A52, 0xD9B878, 0xC79A58, 0xF0DCA8, 0xE2BE7C, 0xF8ECC8, 0xD0A462, 0xF0DCA8, 0xC9A876, 0xE8D2A0, 0xA99A7C]

    def saturno(d, p):
        y = d[:, 1] + 0.012 * np.sin(np.arctan2(d[:, 0], d[:, 2]) * 9)
        c = franjas(y, TONOS)
        c = tinta(c, 0x8A6236, suave(0.75, 1.0, np.sin(y * 31)) * 0.35)
        return c, 0.012 * np.sin(y * 31)

    G = Titan(47, saturno)
    G.cielo(0x5A2E8C, 0x9A6A2E)
    G.armadura(0.56)
    G.mirada(0xFFD23F, 0xFFFFFF)
    G.manos(0x2A2050, 0xF0DCA8)
    # The hexagon round its north pole, with the eye of its storm.
    G.fijo = "cabeza"
    for q, h, c in ((0.56, 0.0, 0xF8ECC8), (0.48, 0.02, 0x4E6A80), (0.36, 0.035, 0x7C97A6), (0.17, 0.05, 0xE8B84A), (0.07, 0.06, 0x6A3E1E)):
        v = []
        for k in range(24):
            a, b = [V(math.sin(e / 6 * TAU), 0, math.cos(e / 6 * TAU)) for e in (k // 4, k // 4 + 1)]
            o = (a + (b - a) * (k % 4) / 4) * q
            v.append(CABEZA + V(o[0], math.sqrt(1 - o @ o) + 0.035 + h, o[2]) * R)
        G.pon([CABEZA + V(0, 1.035 + h, 0) * R, *v], [(0, 1 + k, 1 + (k + 1) % 24) for k in range(24)], c, 0.4)
    # C, B, the Cassini Division, A with the Encke gap, and F: low before the face, high behind it.
    r = [(0.84, 0.94, 0x8A7658), (0.94, 1.26, 0xF2DDAC), (1.31, 1.45, 0xCDB284), (1.47, 1.52, 0xD9C296), (1.57, 1.59, 0xFFF3D0)]
    eje = (0.12, 1, 0.46)
    G.anillo(CABEZA, eje, r)
    for s, l in LADOS:
        # A small ring round each forearm.
        d = uni(V(s * 0.1, -0.8, 0.23))
        G.anillo((s * 1.61, 2.0, 0.155), d + V(s * 0.25, 0, 0), [(0.46, 0.6, 0xF2DDAC), (0.63, 0.7, 0xCDB284)], 30, f"brazo-{l}2")
        # Lightning from the shoulder and at the hands.
        for hueso, o, rumbos in ((f"brazo-{l}2", V(s * 1.66, 1.2, 0.42), ((s, 0.2, 0.3), (s * 0.6, -0.5, 0.6), (-s * 0.5, 0.1, 0.9))), ("tronco", V(s * 1.35, 3.95, -0.1), ((s * 0.8, 0.9, -0.2), (s * 0.2, 1, -0.6)))):
            G.fijo = hueso
            for e in rumbos:
                e = uni(V(*e))
                q, ps = o + e * 0.12, []
                for i in range(6):
                    ps.append(q)
                    q = q + e * 0.13 + V(*[G.az.uniform(-0.08, 0.08) for _ in range(3)])
                for a, b, k in zip(ps, ps[1:], range(5)):
                    G.tubo([a, b], [0.036 - 0.006 * k, 0.03 - 0.006 * k], 0xFFFFFF, 4, 1, 0.0, 0x9AD0FF)
    # A mantle of its clouds behind, from the shoulders to the heels, in bands that swirl.
    G.fijo = "tronco"
    filas, col = [], []
    for i in range(15):
        k = i / 14
        fila = []
        for j in range(19):
            u = j / 18 * 2 - 1
            fila.append((u * (0.95 + 0.4 * k) + 0.06 * math.sin(k * 9), 3.62 - 3.0 * k + 0.12 * abs(math.sin(j * 1.4)) * k, -0.62 - 0.55 * k + 0.35 * u * u + 0.09 * math.sin(u * 9 + k * 5) * (0.3 + k)))
        filas.append(fila)
        col.append(np.tile(franjas([1 - 2 * k], TONOS)[0] * (0.85 if i % 2 else 1.1), (19, 1)))
    G.malla(filas, np.array(col).clip(0, 1), 0.8, False)
    # Titan, in its orange haze; Mimas, with its great crater; Iapetus, half dark.
    G.fijo = "tronco"
    G.mundo((-1.75, 4.55, 0.35), 0.21, lambda d, p: (tinta(np.tile(lin(0xE89A2E), (len(d), 1)), 0xF6C46A, suave(0, 0.9, d[:, 1])), np.zeros(len(d))), 16, 10)
    G.lunita((1.75, 4.95, 0.15), 0.13, 0xD0CCC4, 0x9A968E)
    G.fijo = "tronco"
    G.mundo((1.5, 5.15, -0.8), 0.13, lambda d, p: (tinta(np.tile(lin(0xEDE6D6), (len(d), 1)), 0x3A2A20, suave(-0.1, 0.1, d[:, 0])), np.zeros(len(d))), 14, 8)
    G.fijo = None
    return G, pasos(0.36, 0.3, 0.3)


def fondo():
    """Neptune: the deep blue with its Great Dark Spot, crowned with the diamonds that may rain inside it, its winds streaming behind, and Triton."""
    AZUL, HONDO, BLANCO = 0x2A62E0, 0x101E66, 0xE6F4FF

    def neptuno(d, p):
        y = d[:, 1]
        c = franjas(y + 0.03 * ruido(p, 4), [0x16308E, 0x1F48BE, AZUL, 0x3F86F0, 0x2456D0, 0x3A7CEC, 0x5AA8F6, 0x2A62E0, 0x3F86F0, 0x1F48BE])
        nube = suave(0.3, 0.5, ruido(np.stack([d[:, 0] * 0.35, y * 2.6, d[:, 2] * 0.35], -1), 3.4, 5)) * 0.95
        return tinta(c, BLANCO, nube), 0.015 * np.sin(y * 24)

    G = Titan(53, neptuno)
    G.cielo(0x1A3F9A, 0x2F8FA8)
    G.armadura(0.56)
    G.mirada(0x6FF0FF, 0xFFFFFF)
    G.manos(0x121C50, 0xDDF6FF)
    # The Great Dark Spot on its breast, with its bright cloud beneath.
    G.mancha((0.05, 3.2, 0.82), ((0.44, 0.0, 0x5AA8F6, 0.4), (0.38, 0.025, HONDO, 0.5), (0.2, 0.045, 0x0A1240, 0.5)), 0.52, 24, 0.03)
    G.tubo([(-0.42, 2.98, 0.76), (-0.1, 2.9, 0.86), (0.2, 2.92, 0.86), (0.45, 3.0, 0.74)], [0.008, 0.045, 0.04, 0.008], BLANCO, 5, 9, 0.1)
    DIAMANTE, LUZ = 0x86D8F4, 0xFFFFFF
    G.fijo = "cabeza"
    for i in range(9):
        a = (i - 4) * 0.4
        d = uni(V(math.sin(a) * 1.1, 1.0 + 0.1 * math.cos(a), 0.3 * math.cos(a) - 0.2))
        G.cristal(CABEZA + d * R * 0.95, d, (0.62, 0.3)[i % 2] * (1 - 0.06 * abs(i - 4)), 0.1 if i % 2 == 0 else 0.07, DIAMANTE, LUZ, 6)
    for s, l in LADOS:
        G.fijo = "tronco"
        for i in range(5):
            a = -0.9 + i * 0.45
            d = uni(V(s * (0.75 + 0.2 * (i % 2)), 0.75, math.sin(a)))
            G.cristal(V(s * 1.2, 3.58, 0) + d * 0.5, d, 0.34 + 0.16 * (i % 2 == 0), 0.095, DIAMANTE, LUZ, 6)
        G.fijo = f"brazo-{l}2"
        # A fin of diamond along each forearm.
        for i in range(5):
            G.cristal((s * (1.83 + 0.03 * i), 2.3 - 0.16 * i, 0.05 * i), (s, 0.5 - 0.2 * i, -0.35), 0.5 - 0.06 * abs(i - 2), 0.08, DIAMANTE, LUZ, 6)
    # Its winds, the fastest there are: long streamers from the shoulders and the back.
    G.fijo = "tronco"
    for i in range(9):
        u = (i - 4) / 4
        o = V(u * 0.95, 3.62 - 0.25 * u * u - 0.18 * (i % 2), -0.5)
        l = 1.0 + 0.25 * ((i * 3) % 4)
        ps = [o, o + V(u * 0.35, 0.18, -0.45), o + V(u * 0.75 + 0.12, -0.45 * l, -0.8), o + V(u * 0.9 - 0.12, -1.15 * l, -0.85), o + V(u * 1.15, -1.75 * l, -1.15)]
        P = curva(ps, 14)
        ancho = [[0.19, 0.14][i % 2] * math.sin(min(1, k / 14 * 1.6 + 0.35) * math.pi / 2) * (1 - (k / 14) ** 2.5) + 0.004 for k in range(15)]
        c = lin([0x5AA8F6, BLANCO, 0x2A62E0][i % 3])
        G.malla([[q - V(w, 0, 0), q + V(0, 0, -0.3 * w), q + V(w, 0, 0)] for q, w in zip(P, ancho)], np.array([[c * 0.8, c, c * 0.9]] * 15), 0.5, False)
    # Its thin rings, tilted, round the waist; and Triton, pink and frosted, that goes the other way round.
    G.anillo((0, 2.55, 0.02), (0.25, 1, 0.12), [(1.2, 1.24, 0x9AC4F0), (1.36, 1.42, 0xCFE6FA)], 48, "raiz")
    G.fijo = "tronco"
    G.mundo((1.7, 4.75, 0.35), 0.21, lambda d, p: (tinta(np.tile(lin(0xD8C4BE), (len(d), 1)), 0xF0A894, suave(0.0, -0.5, d[:, 1] + 0.2 * ruido(d, 4))), 0.03 * ruido(d, 6)), 16, 10)
    G.lunita((-1.65, 5.0, 0.0), 0.11, 0x6A6A74, 0x44444E)
    G.fijo = None
    return G, pasos(0.38, 0.32, 0.3)


def oasis():
    """Io: sulphur in yellows, whites and reds, black lakes of lava, and its umbrella plumes, like mushrooms of fire on its shoulders and its back."""
    CRATERES = [uni(V(*q)) for q in ((0.75, 0.55, 0.4), (-0.7, 0.5, 0.55), (0.1, 0.85, 0.5), (-0.35, -0.5, 0.8), (0.55, -0.45, 0.7), (-0.95, -0.1, 0.2), (0.95, 0.0, -0.2), (0.3, 0.4, -0.85), (-0.5, 0.6, -0.6), (0.0, -0.3, -0.95), (0.6, 0.75, -0.2))]

    def io(d, p):
        c = np.tile(lin(0xEBCB3C), (len(d), 1))
        c = tinta(c, 0xF8F0C4, suave(0.1, 0.7, ruido(p, 3.4, 2)) * 0.9)
        c = tinta(c, 0xD9822A, suave(0.15, 0.75, ruido(p, 2.7, 8)) * 0.85)
        c = tinta(c, 0x9AA03A, suave(0.4, 0.8, ruido(p, 4.1, 5)) * 0.6)
        u = d / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9)
        e = np.min([np.arccos(np.clip(u @ q, -1, 1)) for q in CRATERES], 0)
        c = tinta(c, 0xC2331A, suave(0.26, 0.2, e) * suave(0.1, 0.16, e) * 0.85)
        c = tinta(c, 0x1E1210, suave(0.15, 0.11, e))
        return tinta(c, 0xFF7A1A, suave(0.07, 0.04, e)), 0.025 * ruido(p, 6.2, 1) - 0.05 * suave(0.15, 0.1, e)

    G = Titan(59, io)
    G.cielo(0x6A1E86, 0xA83A3A)
    G.armadura(0.54)
    G.mirada(0xFF5A1A, 0xFFE88A)
    G.manos(0x2B1540, 0xEBCB3C)

    def penacho(o, d, alto, r):
        """A plume: the jet, and the umbrella its gas makes as it falls all round."""
        o, d = V(*o), uni(V(*d))
        x = uni(np.cross(d, V(0.2, 0.1, 0.97)))
        z = np.cross(x, d)
        aro = lambda q, h, n=18: [o + d * alto * h + (x * math.sin(j / n * TAU) + z * math.cos(j / n * TAU)) * r * q * (1 + 0.05 * (j % 2)) for j in range(n)]
        G.tubo([o - d * 0.12, o + d * 0.08], [0.24, 0.12], 0x3A1A14, 9, 2, 0.6, 0x8A2A18)
        G.tubo([o, o + d * alto * 0.5, o + d * alto * 0.95], [0.075, 0.06, 0.13], 0xFFD24A, 8, 5, 0.0, 0xFF8A2A)
        perfil = [(0.02, 1.08, 0xFFF4C8), (0.4, 1.05, 0xFFD88A), (0.74, 0.9, 0xFF9A4A), (0.96, 0.62, 0xE84A2A), (1.04, 0.3, 0xA8203A), (0.9, 0.42, 0x7A1A3A), (0.6, 0.76, 0xC23A2A), (0.1, 0.9, 0xFFB04A)]
        G.malla([aro(q, h) for q, h, _ in perfil], np.array([[lin(c) * (1 if j % 2 else 0.84) for j in range(18)] for *_, c in perfil]), 0.15)

    for s, l in LADOS:
        G.fijo = "tronco"
        penacho((s * 1.35, 4.02, 0.05), (s * 0.35, 1, 0.05), 0.72, 0.5)
        penacho((s * 1.68, 3.72, -0.05), (s, 0.6, -0.1), 0.42, 0.28)
        # Lava that runs down the arms and the shins.
        for hueso, ps in ((f"brazo-{l}2", ((s * 1.72, 2.35, 0.3), (s * 1.9, 2.1, 0.32), (s * 1.82, 1.85, 0.5), (s * 1.95, 1.62, 0.42))), (f"pierna-{l}2", ((s * 0.55, 1.05, 0.48), (s * 0.72, 0.8, 0.49), (s * 0.58, 0.5, 0.5), (s * 0.7, 0.25, 0.53)))):
            G.fijo = hueso
            G.tubo(ps, [0.02, 0.05, 0.045, 0.02], 0xFFD24A, 5, 9, 0.0, 0xFF4A1A)
    G.fijo = "tronco"
    penacho((0, 3.55, -0.62), (0, 0.75, -1), 0.95, 0.6)
    penacho((-0.42, 2.95, -0.62), (-0.35, 0.35, -1), 0.55, 0.36)
    penacho((0.42, 2.8, -0.62), (0.35, 0.3, -1), 0.5, 0.33)
    # Loki Patera, its greatest lake of lava, open in the breastplate: a black crust with fire at its shore.
    G.mancha((0, 3.2, 0.83), ((0.34, 0.0, 0xFF7A1A, 0.0), (0.27, 0.03, 0x1A0F10, 0.4), (0.11, 0.05, 0xFFC23A, 0.0)))
    G.lunita((-1.75, 4.95, 0.2), 0.11, 0x8A3A2A, 0x5A2A24)
    G.fijo = None
    return G, pasos(0.38, 0.32, 0.3)


def tierra():
    """The Moon: pale highlands and dark seas, Tycho with its rays on its brow and on its breast, and the thread of the Earth's light round it."""
    CLARA, GRIS, MAR, RAYO = 0xCFC9BC, 0xA39E94, 0x4E4C50, 0xFFFBF0
    az = np.random.default_rng(5)
    D = az.normal(size=(34, 3))
    D /= np.linalg.norm(D, axis=1, keepdims=True)
    T = np.where(az.random(34) < 0.35, 0.4, 0.24) * az.uniform(0.8, 1.15, 34)

    def luna(d, p):
        d = np.asarray(d, float)
        u = d / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9)
        c = tinta(np.tile(lin(CLARA), (len(d), 1)), GRIS, suave(-0.2, 0.6, ruido(d, 5)))
        c = tinta(c, MAR, suave(0.12, 0.3, ruido(u, 1.9, 2.4)) * 0.92)
        h = 0.006 * ruido(d, 4, 3)
        for q, t in zip(D, T):  # its craters: a floor, and a bright rim
            k = np.linalg.norm(u - q, axis=1) / t
            h = h - 0.05 * t / 0.3 * suave(1.0, 0.65, k) + 0.03 * t / 0.3 * np.exp(-(((k - 1.05) / 0.16) ** 2))
            c = tinta(c, 0x6A665F, suave(0.95, 0.7, k) * 0.75)
            c = tinta(c, 0xECE6D8, np.exp(-(((k - 1.08) / 0.14) ** 2)) * 0.95)
        return c, h

    G = Titan(59, luna)
    G.cielo(0x2E4A8C, 0x6A5A9A)
    G.armadura(0.56)
    G.mirada(0x9FE0FF, 0xFFFFFF)
    G.manos(0x22264A, CLARA)

    def tycho(o, n, r, hueso, rayos=11):
        """A young crater with its rays."""
        G.fijo = hueso
        n = uni(V(*n))
        a = uni(np.cross(n, V(0.2, 1, 0.1)))
        b = np.cross(n, a)
        o = V(*o)
        disco = lambda k, h: [o + (a * math.cos(j / 16 * TAU) + b * math.sin(j / 16 * TAU)) * r * k + n * h for j in range(16)]
        G.malla([disco(1.25, -0.03), disco(1.0, 0.05), disco(0.78, 0.03), disco(0.6, -0.005), disco(0.15, -0.005), disco(0.02, 0.05)], np.array([lin(CLARA), lin(RAYO), lin(0xB8B2A6), lin(0x6A665F), lin(0x6A665F), lin(RAYO)]), 0.35)
        return a, b, n
    # On its breast, with rays that cross the whole plate; on its brow, smaller.
    o = V(0, 3.16, 0.86)
    a, b, n = tycho(o, (0, 0.05, 1), 0.2, "tronco")
    for i in range(13):
        t = i / 13 * TAU + 0.2
        l = G.az.uniform(0.42, 0.72)
        e = a * math.cos(t) + b * math.sin(t)
        w = np.cross(e, n) * 0.035
        fila = lambda k, q: o + e * l * k + w * q * (1.3 - k) + n * 0.02 - V(0, 0, 1) * 0.5 * ((e * l * k)[0] ** 2)
        G.malla([[fila(k, -1), fila(k, 1)] for k in (0.3, 0.55, 0.8, 1.0)], RAYO, 0.0, False)
    # A diadem: the Earth's shine, a thin crescent of blue behind its head, and the Earth itself, small, over its shoulder.
    G.fijo = "cabeza"
    m = 30
    filas = []
    for e in (0, 1):
        filas.append([CABEZA + V(math.sin(q) * (0.98 + 0.2 * e * math.cos(q / 2.3) ** 2), math.cos(q) * (0.98 + 0.2 * e * math.cos(q / 2.3) ** 2), -0.2) for q in np.linspace(-2.4, 2.4, m)])
    for f in (filas, filas[::-1]):
        G.malla(f, 0x8FD0FF, 0.0, False)
    G.fijo = "tronco"

    def azul(d, p):
        c = tinta(np.tile(lin(0x2468C8), (len(d), 1)), 0x4F9A3C, suave(0.1, 0.25, ruido(d, 2.6, 7)))
        return tinta(c, 0xFFFFFF, suave(0.25, 0.5, ruido(d * V(1, 2.2, 1), 3.3, 1)) * 0.9), np.zeros(len(d))

    G.mundo((-1.7, 4.75, 0.25), 0.27, azul, 22, 14)
    # Breccia that floats round its forearms: what the blows that made its seas threw up.
    for s, l in LADOS:
        G.fijo = f"brazo-{l}2"
        for i in range(9):
            q = i / 9 * TAU
            d = uni(V(s * 0.1, -0.8, 0.23))
            x = uni(np.cross(d, V(0, 0, 1)))
            y = np.cross(d, x)
            p = V(s * 1.61, 1.98, 0.155) + (x * math.cos(q) + y * math.sin(q)) * (0.58 + 0.06 * (i % 2)) + d * 0.1 * math.sin(i * 2.3)
            G.bola(p, [0.05 + 0.03 * ((i * 7) % 3) * 0.5] * 3, 0x77736C, 0xE0DACC, 5, 3, 0.6)
    # A mantle of its night side, edged with light.
    G.fijo = "tronco"
    filas, col = [], []
    for i in range(13):
        k = i / 12
        filas.append([(u * (0.95 + 0.35 * k), 3.62 - 2.9 * k - 0.1 * abs(math.sin(j * 1.7)) * k, -0.64 - 0.5 * k + 0.35 * u * u + 0.06 * math.sin(u * 8 + k * 4)) for j in range(17) for u in [j / 8 - 1]])
        col.append([mezcla(0x23243A, 0xCFC9BC, 1.0 if j in (0, 16) or i == 12 else 0.0) for j in range(17)])
    G.malla(filas, np.array(col), 0.7, False)
    G.malla([[V(*p) - V(0, 0, 0.03) for p in f] for f in filas], np.array(col), 0.7, False)
    G.fijo = None
    return G, pasos(0.36, 0.3, 0.3)


HECHOS = {"titan-sabana": sabana, "titan-polo-dragon": polo, "titan-reino": reino, "titan-fondo": fondo, "titan-oasis": oasis, "titan-earth-medium": tierra}

if __name__ == "__main__":
    for k in sys.argv[1:] or HECHOS:
        G, poses = HECHOS[k]()
        poses["hechizo"] = alza(2.1, 0.4, 0.5)
        n, b, t = G.guarda(os.path.join(RAIZ, "public", "modelos", "guerra", f"{k}.glb.gz"), poses)
        print(f"{k}: {n} triángulos, {b / 1024:.0f} KB, {t[0]:.1f} × {t[1]:.1f} × {t[2]:.1f} m, cima {max(v[:, 1].max() for v in G.v):.2f}", flush=True)
