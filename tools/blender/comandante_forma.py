"""LA FORMA DEL COMANDANTE DEL AGUA COLOSAL (BIO-001-A): su esqueleto (haces del tronco, ramas, raíces), la piel que los
funde y dónde va cada hoja, flor, capullo y fruto-río. Medido sobre las láminas de Berón (02 vistas generales, 04 división
anatómica, 05 tronco, 06 ramas, 08 raíces): x a la derecha, y hacia atrás (el frente es −y), z arriba, metros; z = 0 es el
nivel del agua. Lo usa comandante_colosal.py. Pide: pip install bpy numba scikit-image fast-simplification."""
import math

import numpy as np
from numba import njit, prange

TAU = 2 * math.pi


def V(*a):
    return np.array(a, float)


def uni(v):
    return v / (np.linalg.norm(v) or 1)


def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def curva(pts, paso=1.6):
    """Catmull-Rom through the points, a sample every `paso` metres; the columns past the third (radius) go with them."""
    p = np.array(pts, float)
    out = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        n = max(2, int(np.linalg.norm(c[:3] - b[:3]) / paso) + 1)
        for k in range(n):
            t = k / n
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    out.append(p[-1])
    return np.array(out)


# --- The trunk: its half width by height (plate 05's table and the front view), and its axis, that sways a little. ---
_RZ = [(-6, 15), (4, 20), (12, 21), (20, 19.5), (28, 17.2), (39, 14.8), (50, 12.8), (63, 10.6), (82, 9.6), (96, 9.4), (108, 9.2), (118, 7.5), (128, 5.0)]
_EJE = [(-6, 0, 0), (20, 0, 0), (45, 0.5, -3), (63, 1.5, -5), (82, 0.5, -5), (100, 2, -4), (118, 3, -3), (128, 3, -3)]


def radio(z):
    return np.interp(z, *zip(*_RZ))


def eje(z):
    zs, xs, ys = zip(*_EJE)
    return np.interp(z, zs, xs), np.interp(z, zs, ys)


# The black marks (plates 02 and 05): where each is seen from (angle: 0 front, +90° right, 180° back), its middle height, half height and half width.
OJOS = [(math.radians(a), z, h, w) for a, z, h, w in (
    (-36, 29, 9.5, 3.6), (46, 38.5, 9.5, 4.4), (-28, 73.5, 9.5, 4.4), (26, 104, 9.5, 4.2), (70, 124, 5, 2.6),
    (180, 68, 12.5, 5.4), (128, 33, 9, 4.0), (-128, 33, 9, 4.0), (86, 36, 9.5, 3.8), (-84, 25, 7, 3.0), (-62, 117, 6.5, 2.8), (-104, 84, 7.5, 3.0))]


def aparta(a, z):
    """A strand's angle at a height: pushed to one side round each black mark."""
    R = radio(z)
    for ao, zo, h, w in OJOS:
        q = 1 - ((z - zo) / (h * 1.12)) ** 2
        if q <= 0:
            continue
        d = ((a - ao + math.pi) % TAU - math.pi) * R
        if abs(d) > 14:
            continue
        n = math.copysign(math.hypot(d, (w + 0.30 * R) * q ** 0.7), d if abs(d) > 1e-6 else 1)
        a += (n - d) * (1 - abs(d) / 14) / R
    return a


class Arbol:
    def __init__(self):
        self.az = np.random.default_rng(11)
        self.tubos = []  # (samples x y z r, id, kind): kind 0 trunk, 1 branch, 2 root, 3 enveloping root, 4 twig, 9 core
        self.org = []  # (piece, position, forward, up, size)
        self.rios = []  # where each river-fruit pours: (x, y, z, r)

    def tubo(self, pts, clase, paso=1.6):
        c = curva(pts, paso)
        c[:, 3] = np.maximum(c[:, 3], 0.05)
        self.tubos.append((c, clase))
        return c

    def pon(self, pieza, p, frente, arriba, t):
        self.org.append((pieza, np.array(p, float), uni(np.array(frente, float)), uni(np.array(arriba, float)), float(t)))

    # --- the pieces of the foliage ---
    def penacho(self, p, d, n, largo, abre=1.35, sube=0.28, clave=False):
        """A fan of black leaves at a bough's end: they come out all round `d`, the middle ones the longest."""
        d = uni(V(d[0], d[1], 0) if math.hypot(d[0], d[1]) > 0.05 else V(0, -1, 0))
        a0 = math.atan2(d[1], d[0])
        for i in range(n):
            t = (i / max(1, n - 1)) * 2 - 1
            capa = i % 3
            a = a0 + t * abre + self.az.uniform(-0.12, 0.12)
            f = V(math.cos(a), math.sin(a), sube * (0.2 + 0.9 * capa) + self.az.uniform(-0.08, 0.1))
            roll = self.az.uniform(-0.3, 0.3)
            l = V(-math.sin(a), math.cos(a), 0)
            self.pon(f"hoja{self.az.integers(0, 3)}", V(*p) + f * 0.8 + V(0, 0, 0.5 * capa), f, V(0, 0, 1) + l * roll, largo * (1.18 if clave else 1.62) * (1 - 0.28 * abs(t)) * self.az.uniform(0.86, 1.08))

    def mata(self, p, t=2.4, n=1, d=(0, 0, 1)):
        for _ in range(n):
            a = self.az.uniform(0, TAU)
            self.pon("mata", V(*p) + V(*self.az.uniform(-0.6, 0.6, 3)) * t * 0.4, (math.cos(a), math.sin(a), 0), uni(V(*d) + V(*self.az.uniform(-0.35, 0.35, 3))), t * self.az.uniform(0.8, 1.2))

    def ramita(self, p, d, largo, r, fin=None):
        """A twig that goes out along `d` and turns up; at its end a bud, a small flower or a green tuft."""
        p, d = V(*p), uni(V(*d))
        e = p + d * largo * 0.8 + V(0, 0, largo * 0.55)
        m = p + d * largo * 0.55 + V(0, 0, largo * 0.12)
        self.tubo([(*p, r), (*m, r * 0.75), (*e, r * 0.45)], 4, 0.9)
        que = fin or self.az.choice(["capullo", "capullo", "mata", "mata", "florecilla"])
        u = uni(d * 0.45 + V(0, 0, 1))
        if que == "capullo":
            self.pon("capullo", e, d, u, self.az.uniform(2.2, 3.8))
        elif que == "florecilla":
            self.pon("flor", e, d, u, self.az.uniform(2.6, 3.6))
        self.mata(e - u * 0.6, 3.0, 2, u)
        self.mata(m, 2.6, 1, d + V(0, 0, 0.8))
        return e

    def rama(self, pts, r0, r1, matas=1.0, desde=0.3, clase=1):
        """A bough through its points, thick to thin, with its twigs along it (none in its first stretch)."""
        n = len(pts)
        c = self.tubo([(*p, r0 + (r1 - r0) * (i / (n - 1)) ** 0.8) for i, p in enumerate(pts)], clase)
        L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c[:, :3], axis=0), axis=1))])
        s = L[-1] * desde
        lado = 1
        while s < L[-1] * 0.97:
            i = min(len(c) - 2, int(np.searchsorted(L, s)))
            t = uni(c[i + 1, :3] - c[i, :3])
            l = uni(np.cross(t, V(0, 0, 1))) * lado
            d = uni(t * 0.35 + l * self.az.uniform(0.3, 1.0) + V(0, 0, self.az.uniform(0.35, 1.0)))
            self.ramita(c[i, :3] + d * c[i, 3] * 0.5, d, self.az.uniform(2.2, 5.0), max(0.28, c[i, 3] * 0.24))
            lado = -lado
            s += self.az.uniform(4.0, 6.5) / matas
        return c

    def fruto(self, p, r, ata, rio=True):
        """A river-fruit hung from `ata` (its thick peduncle arches over and down into its crown)."""
        p, ata = V(*p), V(*ata)
        cima = p + V(0, 0, r * 1.32)
        self.tubo([(*ata, max(0.35, r * 0.2)), (*(ata * 0.35 + cima * 0.65 + V(0, 0, r * 0.35)), r * 0.21), (*cima, r * 0.2), (*(cima - V(0, 0, r * 0.25)), r * 0.26)], 4, 0.8)
        a = self.az.uniform(0, TAU)
        self.pon("fruto", p, (math.cos(a), math.sin(a), 0), (0, 0, 1), r)
        if rio and r > 2.4:
            self.rios.append((*p, r))

    def flor(self, p, r, mira=None):
        """A great flower of light on its own twig from the nearest wood, a green tuft under it."""
        p = V(*p)
        mira = uni(V(*(mira or (p[0] * 0.5, p[1] * 0.5, 0))))
        u = uni(mira * 0.55 + V(0, 0, 1))
        mejor, de = 1e9, None
        for c, k in self.tubos:
            if k in (0, 1):
                d = np.linalg.norm(c[:, :3] - (p - u * r * 0.5), axis=1) - c[:, 3] * 0.6 + 0.6 * np.maximum(0, c[:, 2] - p[2])
                i = int(d.argmin())
                if d[i] < mejor:
                    mejor, de = d[i], c[i]
        o = de[:3]
        self.tubo([(*o, 0.95), (*(o * 0.45 + p * 0.55 - V(0, 0, 0.12 * np.linalg.norm(p - o))), 0.75), (*(p - u * r * 0.12), 0.5)], 4, 0.9)
        self.pon("flor", p, mira, u, r)
        for k in range(5):
            a = k / 5 * TAU
            q = p - u * r * 0.22 + V(math.cos(a), math.sin(a), 0) * r * 0.3
            self.mata(q, 2.0 + r * 0.16, 1, V(math.cos(a), math.sin(a), 0.7))


def tronco(A):
    """Ten strands braided round a core: each one a root below, wood in the middle, a limb of the crown above."""
    N = 11
    A.tubo([(*eje(z), z, radio(z) * 0.72 * k) for z, k in ((25, 0.55), (28, 0.8), (33, 1), (39, 1), (50, 1), (63, 1), (82, 1), (96, 1), (108, 1), (116, 1), (121, 0.9))], 9, 2.0)
    haces = []
    for i in range(N):
        a0 = (i + 0.5) / N * TAU + 0.12 * math.sin(i * 2.3)
        gira = 0.95 + 0.25 * math.sin(i * 1.7)
        pts = []
        for z in np.arange(16.5, 120, 2.2):
            a = a0 + gira * (z - 40) / 100 + 0.16 * math.sin(z / 17 + i * 1.9)
            a = aparta(a, z)
            R = radio(z)
            s = (TAU * R / N) * (0.525 + 0.10 * math.sin(z / 19 + i * 2.7))
            q = R - s * 0.72 + 0.8 * math.sin(z / 11 + i * 3.1)
            ex, ey = eje(z)
            s *= min(1, 0.45 + (z - 16.5) / 8)
            pts.append((ex + math.sin(a) * q, ey - math.cos(a) * q, z, s))
        haces.append(pts)
    return haces


# The crown's limbs: where each strand of the trunk goes on, over the top (front view, side view and the view from above).
COPA = [(-30, -20, 131), (-34, 4, 134), (-24, 22, 133), (-6, 28, 135), (16, 26, 134), (34, 12, 134), (37, -8, 131), (22, -22, 134), (-6, -26, 131), (8, -4, 147), (-10, 4, 146)]


def raices(A, haces):
    """The skirt: every strand opens into two or three roots that go out, fork and sink; the short ones, between them."""
    az = A.az
    def suelta(p, a, r, alcance, z1, giro, nivel=0):
        """From p out along the angle a to `alcance` from the middle: a shoulder, a long slope, and down into the water."""
        d0 = math.hypot(p[0], p[1])
        pts = [(*p, r)]
        n = 7
        for k in range(1, n + 1):
            t = k / n
            aa = a + giro * t + 0.03 * math.sin(k * 2.1 + r * 5 + a * 7)
            q = d0 + (alcance - d0) * (t ** 0.9)
            zz = p[2] + (z1 - p[2]) * (0.80 * t ** 0.85 + 0.20 * t**4) + 1.1 * math.sin(k * 1.8 + a * 5) * math.sin(math.pi * t)
            pts.append((math.sin(aa) * q * 1.08, -math.cos(aa) * q * 0.94, zz, r * (1 - 0.72 * t)))
        c = A.tubo(pts, 2)
        if nivel < 2:
            for t, s in ((0.30, -1), (0.52, 1), (0.72, -1)) if nivel == 0 else ((0.62, giro),):
                k = int(t * (len(c) - 1))
                o = c[k]
                aa = math.atan2(o[0] / 1.08, -o[1] / 0.94)
                fin = math.hypot(o[0] / 1.08, o[1] / 0.94)
                suelta(o[:3], aa, o[3] * 0.80, fin + (alcance - fin) * az.uniform(0.72, 1.0) + 2, z1 - az.uniform(1, 5), math.copysign(az.uniform(0.08, 0.16), s) * (1.2 - 0.5 * t), nivel + 1)

    for i, h in enumerate(haces):
        x, y, z, s = h[3]  # z ~ 23
        a = math.atan2(x, -y)
        frente = abs(a) < 0.42
        for k, da in enumerate((-0.15, 0.13) if not frente else ((-0.34,) if a < 0 else (0.34,))):
            suelta((x * 0.98, y * 0.98, z - 1 - 4 * k), a + da * 0.4, s * (0.60 if not frente else 0.66), az.uniform(70, 84), az.uniform(-14, -9), da * 1.1)
    # The short and steep ones, inside the skirt, that go down into the water.
    for i in range(22):
        a = (i + 0.5) / 22 * TAU
        if abs((a + math.pi) % TAU - math.pi) < 0.40:
            continue
        r0 = 16
        suelta((math.sin(a) * r0, -math.cos(a) * r0, 13 + 2 * math.sin(i * 2.2)), a, 1.8, az.uniform(30, 44), az.uniform(-20, -11), az.uniform(-0.12, 0.12), 1)


def portal(A):
    """The arch in front (V0.9 and plate 02): nested roots round the dark mouth, through which one swims in under the tree."""
    for r, y, g, zc in ((10.4, -32.0, 1.9, 6.5), (8.9, -29.5, 1.25, 5.6), (7.7, -27.0, 0.85, 4.8)):
        arco = [(math.sin(t) * r, y + 1.5 * math.cos(t), zc + math.cos(t) * r, g) for t in np.linspace(-1.6, 1.6, 9)]
        pie = [(k * r * f, y - 0.6 * (1 - z / 6), z, g * w) for k in (-1,) for f, z, w in ((1.22, -14, 0.22), (1.12, -7, 0.55), (1.03, -0.5, 0.85))]
        A.tubo(pie + arco + [(-x, yy, z, w) for x, yy, z, w in pie[::-1]], 2)
    # What joins it to the trunk.
    A.tubo([(-4, -15, 31, 3.6), (-3, -21, 24, 3.4), (-8, -27, 17.5, 2.7), (-13, -33, 9, 2.1), (-17, -39, -1, 1.5), (-20, -43, -9, 0.7)], 2)
    A.tubo([(4, -15, 31, 3.4), (3, -21, 23, 3.2), (8.5, -27, 16.5, 2.6), (13.5, -34, 8, 2.0), (18, -40, -2, 1.4), (21, -45, -9, 0.6)], 2)


# The core and the wombs: the atomic sphere under the water, and below it, among the roots, where the insignias form.
NUCLEO = (0.0, 0.0, -13.0, 7.0)
VIENTRE = (0.0, 0.0, -34.0, 10.5)
VIENTRES = [(math.sin(a) * 27.0, -math.cos(a) * 27.0, z, 5.6) for a, z in ((0.63, -23), (1.885, -27), (3.1416, -22), (-1.885, -26), (-0.63, -24))]


def envolventes(A):
    """The enveloping roots (plate 08, B): they come down round the atomic sphere, close under it and open again to cradle the womb."""
    n = 9
    for i in range(n):
        a0 = (i + 0.5) / n * TAU
        pts = []
        for z, r, g, w in ((9, 13, 1.9, 0), (1, 13.5, 1.8, 0.12), (-6, 11.6, 1.6, 0.32), (-13, 9.9, 1.4, 0.55), (-19, 7.4, 1.25, 0.8), (-23.5, 6.2, 1.15, 1.0), (-28, 11.0, 1.0, 1.2), (-34, 13.6, 0.85, 1.42), (-40, 11.0, 0.65, 1.65), (-44, 6.4, 0.45, 1.9), (-46.5, 2.6, 0.25, 2.2)):
            a = a0 + w * (0.55 if i % 2 else -0.4)
            pts.append((math.sin(a) * r, -math.cos(a) * r, z, g))
        A.tubo(pts, 3)
    # Each small womb hangs from the skirt in the crook of three roots.
    for x, y, z, r in VIENTRES:
        a = math.atan2(x, -y)
        for k in range(4):
            b = a + k / 4 * TAU + 0.6
            f = lambda q: (x + math.sin(b) * q, y - math.cos(b) * q)
            A.tubo([(math.sin(a + (k - 1.5) * 0.14) * 21, -math.cos(a + (k - 1.5) * 0.14) * 21, 2.5, 1.0), (*f(r * 0.7), z + r * 1.75, 0.85), (*f(r * 1.12), z + r * 0.6, 0.7), (*f(r * 1.16), z - r * 0.35, 0.55), (*f(r * 0.74), z - r * 1.02, 0.38), (*f(r * 0.30), z - r * 1.42, 0.24), (*f(r * 0.22), z - r * 1.9, 0.08)], 3)


def ramas(A):
    """The boughs of the front, side and back views, with their fruits, their fans of leaves and their flowers."""
    R = A.rama
    # Right, high (R2): its great fruit, and the side bough that carries its leaves.
    c = R([(4, -3, 80), (9, -1, 88), (15, 2, 92), (24, 5, 95), (31, 8, 99), (36, 9, 106), (41, 10, 111), (48, 10.5, 112.5), (53, 11, 110.5)], 4.2, 1.9)
    A.fruto((54, 11, 98.5), 7.6, (52.5, 11, 111))
    R([(32, 8, 100), (40, 5, 101), (50, 3, 101.5), (60, 3, 102), (66, 3, 101)], 1.7, 0.7)
    A.penacho((62, 3, 102), (1, 0.05, 0), 9, 17)
    A.fruto((70, 0, 95.5), 2.3, (66, 2, 101))
    # Right, middle (R4).
    R([(8, 4, 44), (12.5, 3, 54), (18, 3, 62), (26, 5, 67), (35, 7, 71), (42, 9, 74), (47, 9.5, 72.5)], 3.8, 1.6)
    A.fruto((49.5, 9.5, 61), 6.3, (47, 9.5, 73))
    R([(36, 7, 71), (44, 2, 73), (52, 0, 75), (59, 0, 75)], 1.5, 0.7)
    A.penacho((56, 0, 76), (1, 0, 0), 10, 16)
    A.penacho((38, 0, 76), (0.3, -1, 0), 5, 10)
    A.fruto((62.5, -3, 63.5), 1.9, (59, -1, 73))
    # Right, high under the crown (R1/B).
    R([(6, -3, 100), (11, -4, 109), (17, -5, 114), (25, -6, 118), (34, -5, 122), (42, -3, 125)], 3.4, 1.3)
    A.penacho((42, -3, 126), (1, -0.15, 0), 11, 20)
    # Right, low (R6) and the one behind it.
    R([(13, 4, 32), (17, 3, 40), (22, 2, 44.5), (28, 1, 46), (34, 0, 46), (40, 0, 43.5), (45, 0, 40)], 2.6, 0.6)
    A.fruto((31.5, 1, 36.5), 4.3, (30, 1, 46))
    R([(11, 8, 42), (14, 13, 49), (16, 20, 52), (17, 27, 54), (17, 33, 57), (17, 36, 57)], 3.2, 1.2)
    A.fruto((17, 37, 49), 4.9, (17, 36, 57))
    A.penacho((17, 34, 59), (0.2, 1, 0), 7, 10)
    # Left, high (A): fruit in front, leaves further out.
    R([(-2, -5, 94), (-7, -9, 103), (-14, -14, 109), (-22, -18, 112), (-28, -21, 116), (-34, -24, 118), (-40, -26, 116.5)], 3.6, 1.4)
    A.fruto((-43, -27, 107), 5.0, (-41, -26.5, 116))
    R([(-24, -18, 113), (-33, -14, 108), (-42, -10, 103), (-51, -7, 104), (-61, -4, 105)], 1.7, 0.6)
    A.penacho((-58, -5, 105), (-1, 0, 0), 5, 14)
    A.fruto((-55.5, -7, 99.5), 2.6, (-53, -7, 104))
    # Left, middle (R3): the greatest fruit of all, and under its arch the bough with its leaves.
    R([(-7.5, 0, 58), (-10, -4, 70), (-12, -9, 79), (-15, -13, 85.5), (-20, -17, 89), (-29, -20, 92), (-36, -21, 91), (-41, -22, 87)], 4.0, 2.2)
    A.fruto((-42, -22, 72.5), 8.8, (-41, -22, 87))
    R([(-6, -2, 64), (-11, -2, 73), (-18, -4, 79), (-27, -6, 81), (-37, -7, 81.5), (-46, -6, 85), (-55, -4, 86)], 3.1, 0.9)
    A.penacho((-53, -4, 87), (-1, 0, 0), 12, 19)
    A.penacho((-47, 2, 91), (-0.2, 1, 0), 4, 9)
    # Left, low (R5) and the lowest one.
    R([(-10, -4, 32), (-14, -5, 42), (-19, -6, 48), (-27, -6, 51.5), (-37, -5, 52), (-45, -4, 54), (-52, -3, 57.5)], 3.0, 0.9)
    A.penacho((-51, -3, 58), (-1, 0, 0), 10, 16)
    A.fruto((-55.5, -8, 45), 3.4, (-49, -5, 55))
    R([(-15, 2, 30), (-19, 2, 37), (-25, 2, 41), (-33, 2, 42), (-41, 2, 42)], 1.9, 0.5)
    A.penacho((-39, 2, 42.5), (-1, 0.1, 0), 6, 9)
    A.fruto((-37.5, 0, 34.5), 2.7, (-35, 1, 42))
    A.penacho((-24, 5, 44), (-0.6, 0.8, 0), 4, 9)
    # In front, short ones.
    R([(-7, -12, 36), (-10, -18, 44), (-13, -24, 48), (-16, -30, 50), (-19, -35, 49)], 2.0, 0.6)
    A.penacho((-19, -34, 49), (-0.3, -1, 0), 6, 9)
    R([(-4, -11, 84), (-8, -14, 92), (-13, -16, 97), (-20, -17, 100), (-27, -16, 100)], 1.9, 0.6)
    A.penacho((-27, -14, 100), (-1, 0.2, 0), 7, 13)
    R([(8, -9, 60), (11, -13, 67), (14, -17, 70), (19, -20, 71)], 1.7, 0.6)
    A.penacho((19, -19, 71), (0.9, -0.7, 0), 5, 9)
    R([(9, -7, 78), (13, -9, 84), (20, -10, 87), (27, -10, 88)], 1.5, 0.6)
    A.penacho((25, -10, 90), (1, -0.4, 0), 9, 14)
    # Behind (the side view's right): three boughs with their leaves.
    R([(4, 3, 88), (6, 9, 97), (8, 16, 103), (9, 24, 106), (10, 31, 107)], 2.9, 0.9)
    A.penacho((10, 29, 108), (0.1, 1, 0), 11, 17)
    R([(-8, 0, 62), (-13, 5, 73), (-16, 12, 79), (-18, 20, 82), (-20, 26, 83)], 2.7, 0.8)
    A.penacho((-19, 25, 84), (-0.4, 1, 0), 9, 14)
    R([(7, 1, 48), (11.5, 7, 59), (13.5, 14, 66), (15, 20, 69), (17, 24, 70)], 2.3, 0.7)
    A.penacho((14, 22, 72), (0.4, 1, 0), 8, 14)
    R([(-9, 7, 36), (-13, 12, 43), (-17, 18, 47), (-22, 23, 48)], 2.0, 0.6)
    A.penacho((-21, 22, 48), (-0.6, 0.8, 0), 6, 9)
    A.fruto((-21, 24, 39.5), 2.9, (-20, 21, 47.5))


FLORES = [(-10, -36, 138, 9.6), (25, -27, 127, 6.6), (-4, -27, 151, 6.0), (15, -24, 148, 5.0), (-26, -30, 134, 5.0), (24, 22, 146, 6.0), (-27, 8, 146, 6.0), (4, 32, 143, 6.4), (30, -10, 145, 5.0), (-18, -22, 103, 6.8), (-8, -17, 97, 4.4), (-17, -31, 55, 6.4), (-8, -21, 51, 4.0), (-3.5, -30, 27, 8.6), (12, -19, 72.5, 6.0),
          (27, 0, 104.5, 5.6), (59, -3, 78, 5.8), (53, 2, 77, 4.2), (-32, -12, 57, 3.6), (16, -11, 121, 3.6), (-17, -23, 116, 3.6), (-7, -18, 62, 3.4), (-18, 20, 116, 7.0), (22, 16, 103, 7.0), (33, 13, 77, 6.2),
          (-35, 0, 58, 6.0), (-9, 19, 39, 4.6), (-20, 10, 55, 5.0), (14, 30, 140, 6.4), (-34, 16, 139, 6.4), (34, 2, 141, 6.0), (6, -13, 111, 4.6), (28, -3, 49, 3.6), (-47, -3, 88, 3.6), (-24, -5, 31, 3.0), (11, -22, 26, 4.0)]


def copa(A, haces):
    """The crown: each strand goes on into a limb, each limb forks, and at every end a fan of great leaves; together, a dome."""
    az = A.az
    altos = sorted(range(len(haces)), key=lambda i: math.atan2(haces[i][-1][0] - 3, -haces[i][-1][1] - 3))
    metas = sorted(range(9), key=lambda i: math.atan2(COPA[i][0], -COPA[i][1])) + [9, 10]
    for i, m in zip(altos, metas):
        x, y, z, s = haces[i][-1]
        tx, ty, tz = COPA[m]
        dentro = m > 8
        q = V(tx, ty, tz)
        o = V(x, y, z)
        me = o * 0.62 + q * 0.38 + V(0, 0, 3.0 if not dentro else 1)
        haces[i] += [(*(o + (me - o) * 0.5), s * 0.86), (*me, s * 0.64), (*(me * 0.45 + q * 0.55 + V(0, 0, 1)), s * 0.42), (*q, s * 0.26)]
        # Its forks: one each side, one further out and lower (the rim of the dome) and one up, that fills the dome.
        d = uni(V(tx, ty, 0)) if not dentro else uni(V(tx, ty + 0.1, 0))
        l = V(-d[1], d[0], 0)
        if dentro:
            A.penacho(q, d, 9, 21, 2.9, 0.30, True)
            A.penacho(q + V(0, 0, 3), -d, 6, 17, 2.4, 0.55, True)
            continue
        A.penacho(q + V(0, 0, 3), d, 8, 23, 1.2, 0.38, True)
        for g in (-1, 1):
            e = q * V(1.10, 1.06, 1) + l * g * 13 + V(0, 0, -4 + az.uniform(-1.5, 1.5))
            A.rama([me, me * 0.4 + e * 0.6 + V(0, 0, 2.5), e], s * 0.42, 0.7, 0.8, 0.5)
            A.penacho(e, d + l * g * 0.35, 6, 22, 1.0, 0.16, True)
        e = q + d * V(15, 9, 0) + V(0, 0, -7)
        A.rama([q * 0.6 + me * 0.4, q + d * 7 + V(0, 0, -1), e], s * 0.3, 0.6, 0.6, 0.6)
        A.penacho(e, d, 8, 21, 1.1, 0.0, True)
        e = q * V(0.62, 0.62, 1) + V(0, 0, 9.5)
        A.rama([me, me * 0.35 + e * 0.65 + V(0, 0, -1.5), e], s * 0.36, 0.6, 1.0, 0.5)
        A.penacho(e, d, 7, 20, 1.5, 0.36, True)


def monta():
    A = Arbol()
    h = tronco(A)
    raices(A, h)
    copa(A, h)
    for pts in h:
        A.tubo(pts, 0)
    portal(A)
    envolventes(A)
    ramas(A)
    for x, y, z, r in FLORES:
        A.flor((x, y, z), r)
    for x, y, z, r in ((-22, 125, -30, 2.0), (30, 115, -12, 1.7), (32, 93, -4, 1.5)):
        A.fruto((x, z, y), r, (x + 1, z + 1.5, y + r * 2.6), False)
    # Green tufts and small flowers at the roots' shoulders, on the wood itself.
    gordos = [c for c, k in A.tubos if k in (0, 2) and c[:, 3].max() > 1.6]
    for x, y, z in ((-24, -8, 32), (24, -4, 33), (-31, -10, 23), (13, -24, 24), (-13, -23, 23), (27, 8, 24), (-16, 18, 27), (8, 21, 25), (-42, 6, 14), (40, -12, 13), (30, 22, 15), (-28, 24, 14)):
        p = min((q for c in gordos for q in c), key=lambda q: np.linalg.norm(q[:3] - V(x, y, z)) - q[3])
        u = uni(V(x * 0.4, y * 0.4, 14))
        e = p[:3] + u * p[3] * 0.95
        A.mata(e, 2.8, 3, u)
        A.ramita(e, u + V(*A.az.uniform(-0.5, 0.5, 3)), 3.4, 0.4)
    # The dome's heart, in front and over the trunk, so that no sky shows through it.
    for x, y, z, dx, dy, n, l in ((4, -22, 147, 0.1, -1, 7, 18), (-13, -17, 147, -0.5, -1, 7, 18), (16, -14, 147, 0.6, -1, 7, 18), (0, -10, 150, 0, -1, 9, 18), (0, 12, 151, 0.2, 1, 9, 18), (-16, 8, 148, -1, 0.2, 7, 18), (18, 8, 148, 1, 0.2, 7, 18)):
        A.rama([(3 + x * 0.12, -3 + y * 0.12, 126), (x * 0.55, y * 0.55, z - 6), (x, y, z - 1)], 1.6, 0.6, 1.2, 0.5)
        A.penacho((x, y, z), (dx, dy, 0), n, l, 1.4, 0.34, True)
    return A


# ------------------------------------------------------------------------------------------------- the skin over it all
def conos(A, minimo=0.0, maximo=1e9):
    """Every strand as round cones: ax ay az ra bx by bz rb, its strand, and the length along it at a (and v, its turns of bark)."""
    P, ids, vs, nus = [], [], [], []
    for i, (c, k) in enumerate(A.tubos):
        if not (minimo <= c[:, 3].max() < maximo):
            continue
        d = np.linalg.norm(np.diff(c[:, :3], axis=0), axis=1)
        nu = 0 if k == 9 else max(1, int(round(TAU * np.percentile(c[:, 3], 70) / 9.5)))
        v = np.concatenate([[0], np.cumsum(d * max(1, nu) / (TAU * np.maximum(0.35, (c[1:, 3] + c[:-1, 3]) / 2)))]) + (i * 0.37) % 1
        for j in range(len(c) - 1):
            P.append([*c[j], *c[j + 1]])
            ids.append(i)
            vs.append((v[j], v[j + 1]))
            nus.append(nu)
    return np.array(P), np.array(ids), np.array(vs), np.array(nus)


@njit(fastmath=True, cache=True)
def _dist(px, py, pz, c):
    ux, uy, uz = c[4] - c[0], c[5] - c[1], c[6] - c[2]
    wx, wy, wz = px - c[0], py - c[1], pz - c[2]
    t = (wx * ux + wy * uy + wz * uz) / (ux * ux + uy * uy + uz * uz + 1e-9)
    t = min(1.0, max(0.0, t))
    dx, dy, dz = wx - ux * t, wy - uy * t, wz - uz * t
    return math.sqrt(dx * dx + dy * dy + dz * dz) - (c[3] + (c[7] - c[3]) * t), t


@njit(fastmath=True, cache=True)
def campo(P, blando, o, h, nx, ny, nz, lejos):
    F = np.full((nx, ny, nz), lejos, np.float32)
    for q in range(len(P)):
        c = P[q]
        m = max(c[3], c[7]) + lejos
        i0, i1 = max(0, int((min(c[0], c[4]) - m - o[0]) / h)), min(nx - 1, int((max(c[0], c[4]) + m - o[0]) / h) + 1)
        j0, j1 = max(0, int((min(c[1], c[5]) - m - o[1]) / h)), min(ny - 1, int((max(c[1], c[5]) + m - o[1]) / h) + 1)
        k0, k1 = max(0, int((min(c[2], c[6]) - m - o[2]) / h)), min(nz - 1, int((max(c[2], c[6]) + m - o[2]) / h) + 1)
        kk = blando[q]
        for i in range(i0, i1 + 1):
            for j in range(j0, j1 + 1):
                for k in range(k0, k1 + 1):
                    d, _ = _dist(o[0] + i * h, o[1] + j * h, o[2] + k * h, c)
                    if d >= lejos:
                        continue
                    f = F[i, j, k]
                    g = kk - abs(f - d)
                    F[i, j, k] = min(f, d) if g <= 0 else min(f, d) - g * g / (4 * kk)
    return F


@njit(fastmath=True, parallel=True, cache=True)
def cercano(X, P):
    n = len(X)
    out = np.empty(n, np.int64)
    for i in prange(n):
        m, b = 1e9, 0
        for q in range(len(P)):
            c = P[q]
            # (a quick look before the root)
            r = max(c[3], c[7]) + m
            if min(c[0], c[4]) - r > X[i, 0] or max(c[0], c[4]) + r < X[i, 0] or min(c[2], c[6]) - r > X[i, 2] or max(c[2], c[6]) + r < X[i, 2]:
                continue
            d, _ = _dist(X[i, 0], X[i, 1], X[i, 2], c)
            if d < m:
                m, b = d, q
        out[i] = b
    return out


def marcos(P, ids):
    """A side vector per cone, carried along its strand without twisting: where u = 0 runs."""
    E = np.empty((len(P), 3))
    antes, e = -1, None
    for q in range(len(P)):
        t = uni(P[q, 4:7] - P[q, :3])
        if ids[q] != antes:
            e = np.cross(t, V(0.31, 0.77, 0.21))
            antes = ids[q]
        e = uni(e - t * (e @ t))
        E[q] = e
    return E


@njit(fastmath=True, parallel=True, cache=True)
def desplegar(X, T, dueno, P, V2, NU, E, ini, fin):
    """Each triangle's corners unrolled on its own strand: u round it, v along it."""
    n = len(T)
    UV = np.empty((n, 3, 2))
    for i in prange(n):
        s = dueno[i]
        for k in range(3):
            p = X[T[i, k]]
            m, b, tt = 1e9, ini[s], 0.0
            for q in range(ini[s], fin[s]):
                d, t = _dist(p[0], p[1], p[2], P[q])
                if d < m:
                    m, b, tt = d, q, t
            c = P[b]
            tx, ty, tz = c[4] - c[0], c[5] - c[1], c[6] - c[2]
            l = math.sqrt(tx * tx + ty * ty + tz * tz) + 1e-9
            tx, ty, tz = tx / l, ty / l, tz / l
            wx, wy, wz = p[0] - c[0], p[1] - c[1], p[2] - c[2]
            e = E[b]
            fx, fy, fz = ty * e[2] - tz * e[1], tz * e[0] - tx * e[2], tx * e[1] - ty * e[0]
            a = math.atan2(wx * fx + wy * fy + wz * fz, wx * e[0] + wy * e[1] + wz * e[2]) / (2 * math.pi)
            UV[i, k, 0] = a
            UV[i, k, 1] = V2[b, 0] + (V2[b, 1] - V2[b, 0]) * tt
        for k in range(1, 3):
            while UV[i, k, 0] - UV[i, 0, 0] > 0.5:
                UV[i, k, 0] -= 1
            while UV[i, k, 0] - UV[i, 0, 0] < -0.5:
                UV[i, k, 0] += 1
        for k in range(3):
            UV[i, k, 0] *= NU[ini[s]]
    return UV


def lente(x, y, z, k):
    """The black mark k at each point: how far inside its almond (1 its middle, 0 its edge), and the point's distance to the trunk's axis."""
    ao, zo, h, w = OJOS[k]
    ex, ey = eje(z)
    rho = np.hypot(x - ex, y - ey)
    a = np.arctan2(x - ex, -(y - ey))
    q = (z - zo) / h
    d = ((a - ao + math.pi) % TAU - math.pi) * radio(z) - 0.16 * h * q * (1 if k % 2 else -1)
    return np.where(np.abs(d) < 14, 1 - q * q - np.abs(d) / w * (0.45 + 0.55 * np.abs(d) / w), -1.0), rho


HONDO = 0.80  # how deep a mark's floor lies, of the trunk's radius


def tallar(F, lo, h):
    """The marks cut into the skin: a lip of bark all round, and their floor sunk under it."""
    for k, (ao, zo, hh, w) in enumerate(OJOS):
        ex, ey = eje(zo)
        R = radio(zo)
        c = V(ex + math.sin(ao) * R, ey - math.cos(ao) * R, zo)
        m = V(w * 2.2 + 6, w * 2.2 + 6, hh * 1.4 + 2)
        i0 = np.maximum(0, ((c - m - lo) / h).astype(int))
        i1 = np.minimum(F.shape, ((c + m - lo) / h).astype(int) + 1)
        g = np.meshgrid(*[lo[j] + h * np.arange(i0[j], i1[j]) for j in range(3)], indexing="ij")
        L, rho = lente(*g, k)
        S = F[i0[0]:i1[0], i0[1]:i1[1], i0[2]:i1[2]]
        Rz = radio(g[2])
        S -= (1.75 * np.exp(-(((L + 0.14) / 0.24) ** 2)) * suave(Rz + 4.5, Rz + 1.5, rho)).astype(np.float32)
        hueco = np.minimum(L * w * 0.75, rho - HONDO * Rz)
        hueco = np.minimum(hueco, Rz + 5 - rho)
        e = np.maximum(1.3 - np.abs(S - hueco), 0)
        S[...] = np.maximum(S, hueco) + e * e / 5.2
    return F


def en_ojo(X):
    """Whether each point is on the floor of a black mark."""
    m = np.zeros(len(X), bool)
    for k in range(len(OJOS)):
        L, rho = lente(*X.T, k)
        m |= (L > 0.03) & (rho < radio(X[:, 2]) * (HONDO + 0.07))
    return m


def sombra(X, N, F, o, h):
    """Ambient shade from the field itself: how soon the air opens in front of each point."""
    from scipy.ndimage import map_coordinates
    ao = np.ones(len(X))
    for s, w in ((0.9, 0.55), (2.0, 0.6), (4.0, 0.6), (5.5, 0.5)):
        q = ((X + N * s - o) / h).T
        d = map_coordinates(F, q, order=1, mode="nearest")
        ao *= 1 - w * np.clip(1 - d / s, 0, 1)
    return ao


def normales(X, T):
    n = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]])
    N = np.zeros_like(X)
    for k in range(3):
        np.add.at(N, T[:, k], n)
    return N / np.maximum(1e-9, np.linalg.norm(N, axis=1, keepdims=True))


def piel(A, h=0.45):
    """The wood as one skin: the field of every thick strand melted together, its surface, and the thin twigs as tubes."""
    from skimage.measure import marching_cubes
    P, ids, V2, NU = conos(A, 0.8)
    clases = np.array([A.tubos[i][1] for i in ids])
    blando = np.where(clases == 0, 0.45, np.where(clases == 9, 0.5, np.clip(np.maximum(P[:, 3], P[:, 7]) * 0.75, 0.5, 2.2)))
    lo = np.minimum(P[:, :3] - P[:, 3:4], P[:, 4:7] - P[:, 7:8]).min(0) - 1.5
    hi = np.maximum(P[:, :3] + P[:, 3:4], P[:, 4:7] + P[:, 7:8]).max(0) + 1.5
    n = np.ceil((hi - lo) / h).astype(int) + 1
    F = campo(P, blando, lo, h, *map(int, n), 6.0)
    tallar(F, lo, h)
    # The turquoise channels, each in its own groove.
    A.canales = canales(A, F, lo, h)
    for c in A.canales:
        for x, y, z, r in curva(c, 0.4):
            i = np.array([x, y, z]) - lo
            i0, i1 = np.maximum(0, ((i - 1.6) / h).astype(int)), np.minimum(F.shape, ((i + 1.6) / h).astype(int) + 2)
            g = np.meshgrid(*[lo[j] + h * np.arange(i0[j], i1[j]) for j in range(3)], indexing="ij")
            S = F[i0[0]:i1[0], i0[1]:i1[1], i0[2]:i1[2]]
            S[...] = np.maximum(S, (r * 2.9 - np.sqrt((g[0] - x) ** 2 + (g[1] - y) ** 2 + (g[2] - z) ** 2)).astype(np.float32))
    X, T, _, _ = marching_cubes(F, 0.0, spacing=(h, h, h), allow_degenerate=False)
    X = X + lo
    T = T[:, [0, 2, 1]] if np.einsum("ij,ij->", normales(X, T)[:2000], X[:2000] - X.mean(0)) < 0 else T
    return X, T.astype(np.int64), F, lo, P, ids, V2, NU


def vestir(X, T, F, lo, h, P, ids, V2, NU):
    """UVs, shade and tint for a skin already at its final number of triangles. Returns corners unrolled: p n uv c, tris, black mask."""
    N = normales(X, T)
    b = ids[cercano(X, P)]
    d = b[T]
    dueno = np.where(d[:, 1] == d[:, 2], d[:, 1], d[:, 0])
    negro = en_ojo(X[T].mean(1))
    uid = np.unique(ids)
    ini = np.zeros(ids.max() + 1, np.int64)
    fin = np.zeros(ids.max() + 1, np.int64)
    for i in uid:
        w = np.where(ids == i)[0]
        ini[i], fin[i] = w[0], w[-1] + 1
    nu = np.where(NU == 0, 7, NU)
    UV = desplegar(X, T, dueno, P, V2 * np.where(NU == 0, 7, 1)[:, None], nu, marcos(P, ids), ini, fin)
    ao = sombra(X, N, F, lo, h)
    z = X[:, 2]
    # The tint over the bark's picture: pale on top, moss green in the folds near the water, teal light from the lake at its foot, darker under it.
    c = np.ones((len(X), 3)) * (0.42 + 0.58 * ao[:, None])
    verde = (1 - ao) * suave(60, 10, z) * 0.55
    c *= 1 - verde[:, None] * (1 - V(0.66, 0.92, 0.60))
    agua = suave(9, -3, z) * 0.35
    c *= 1 - agua[:, None] * (1 - V(0.66, 0.92, 0.9))
    c *= (0.9 + 0.1 * N[:, 2:3])
    return N, UV, c, negro


def tubo_malla(c, lados, nu, v0=0.0, punta=True):
    """A tube's skin (rings of `lados`), with the bark's UVs."""
    n = len(c)
    X, UVs, N = [], [], []
    e, v = None, v0
    for i in range(n):
        t = uni(c[min(n - 1, i + 1), :3] - c[max(0, i - 1), :3])
        e = np.cross(t, V(0.31, 0.77, 0.21)) if e is None else e
        e = uni(e - t * (e @ t))
        f = np.cross(t, e)
        if i:
            v += np.linalg.norm(c[i, :3] - c[i - 1, :3]) * nu / (TAU * max(0.35, c[i, 3]))
        for k in range(lados + 1):
            a = k / lados * TAU
            d = e * math.cos(a) + f * math.sin(a)
            X.append(c[i, :3] + d * c[i, 3])
            N.append(d)
            UVs.append((k / lados * nu, v))
    T = []
    for i in range(n - 1):
        for k in range(lados):
            a, b = i * (lados + 1) + k, (i + 1) * (lados + 1) + k
            T += [(a, a + 1, b + 1), (a, b + 1, b)]
    return np.array(X), np.array(N), np.array(UVs), np.array(T)


def canales(A, F, lo, h):
    """The turquoise channels: in the folds between the trunk's strands, from the crown's limbs down onto the roots, laid on the skin."""
    from scipy.ndimage import map_coordinates
    haces = [c for c, k in A.tubos if k == 0]
    sal = []
    for i, c in enumerate(haces):
        otro = min((q for q in haces if q is not c), key=lambda q: min(np.linalg.norm(q[j, :3] - c[min(len(c) - 1, j), :3]) for j in range(0, len(q), 6)) + (0 if math.sin(math.atan2(q[8, 0], -q[8, 1]) - math.atan2(c[8, 0], -c[8, 1])) > 0 else 100))
        pts = []
        for z in np.arange(15, 116, 0.9):
            a = c[int(np.abs(c[:, 2] - z).argmin()), :3]
            b = otro[int(np.abs(otro[:, 2] - z).argmin()), :3]
            ex, ey = eje(z)
            m = (a + b) / 2 - V(ex, ey, 0)
            g = math.atan2(m[0], -m[1])
            q = np.arange(0, 30, 0.2)
            L = np.stack([ex + np.sin(g) * q, ey - np.cos(g) * q, np.full(len(q), z)])
            f = map_coordinates(F, (L - lo[:, None]) / h, order=1, mode="nearest")
            d = np.where(f < 0)[0]
            pts.append((*L[:, d[-1]], 0.19 + 0.06 * math.sin(z * 0.3 + i)) if len(d) else None)
        pts = [p for p in pts if p]
        q = np.array(pts)
        for _ in range(4):
            q[1:-1, :3] = (q[:-2, :3] + 2 * q[1:-1, :3] + q[2:, :3]) / 4
        q[:, 3] *= np.minimum(1, np.minimum(np.arange(len(q)), np.arange(len(q))[::-1]) / 6 + 0.15)
        sal.append(q)
    # On the greater roots and boughs: a thread along the top of each.
    for c, k in A.tubos:
        if k in (1, 2) and c[:, 3].max() > 2.4 and len(c) > 14:
            q = c[2:int(len(c) * 0.72)].copy()
            q[:, 2] += c[2:int(len(c) * 0.72), 3] * 0.98
            for j in range(len(q)):
                s = np.arange(-2.5, 3.5, 0.15)
                f = map_coordinates(F, (np.stack([np.full(len(s), q[j, 0]), np.full(len(s), q[j, 1]), q[j, 2] + s]) - lo[:, None]) / h, order=1, mode="nearest")
                w = np.where(f < 0)[0]
                if len(w):
                    q[j, 2] += s[w[-1]]
            for _ in range(3):
                q[1:-1, :3] = (q[:-2, :3] + 2 * q[1:-1, :3] + q[2:, :3]) / 4
            q[:, 3] = 0.13 * np.minimum(1, np.minimum(np.arange(len(q)), np.arange(len(q))[::-1]) / 5 + 0.1)
            sal.append(q)
    limpio = []
    for q in sal:
        f = np.abs(map_coordinates(F, ((q[:, :3] - lo) / h).T, order=1, mode="nearest"))
        salto = np.concatenate([[0], np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1)])
        ojo = np.zeros(len(q), bool)
        for k in range(len(OJOS)):
            ojo |= lente(*q[:, :3].T, k)[0] > -0.05
        i0 = 0
        for i in range(len(q) + 1):
            if i == len(q) or f[i] > 0.7 or salto[i] > 4 or ojo[i]:
                if i - i0 > 6:
                    t = q[i0:i].copy()
                    t[:, 3] *= np.minimum(1, np.minimum(np.arange(len(t)), np.arange(len(t))[::-1]) / 7 + 0.1)
                    limpio.append(t)
                i0 = i + 1
    return limpio
