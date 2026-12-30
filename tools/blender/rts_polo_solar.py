"""THE COLOSSAL SOLAR COMMANDER OF THE WAR, from the study Berón approved on 2026-12-30 (earth/ice, «Comandante-Solar-Polar_estudio-
ortogonal_v02.png»; docs/design/comandante-solar.md «En la guerra»): lilies and lit buds over a frilled bell of aurora, its black core
half veiled, a wood of tentacles that the black leaves are born of, and roots spread over the snow with bunches of strawberries at their ends.

    python3 tools/blender/rts_edificios.py polo-rts-comandante

In the plate's pixels, as the buildings (rts_polo.py): y from the ground up, x from its middle, the front towards +z.
"""
import math

import numpy as np

from rts_piezas import TAU, V, curva, lin, mezcla, uni
from rts_polo import UP, Polo, dirs, rad

CREMA, SOMBRA, ORO, LUZ = 0xFFF3E2, 0xE2CCE0, 0xFFB43A, 0xFFF3CE
NEGRO, MORADO, VERDEAZUL = 0x100E1A, 0x3A2A66, 0x1E4A5C
AURORA = [0x8E84FF, 0x70A8FF, 0x5CEBD8, 0x7C98FF, 0xC08CFF, 0x62D4FF, 0x9C8CFF]
ENVES = 0xE6C6FA


def suave(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def aurora(t):
    """Its colours, round and round."""
    q = (t % 1) * len(AURORA)
    i = int(q)
    return mezcla(AURORA[i % len(AURORA)], AURORA[(i + 1) % len(AURORA)], suave(0, 1, q - i))


# The two skirts of the bell: [(radius, height)…] from top to hem, petals, how deep the hem waves, how much it lifts in front, its turn
# and how late it lifts.
DENTRO = ([(96, 470), (138, 420), (168, 376), (180, 336)], 9, 26, 150, 0.2, 1)
FUERA = ([(20, 566), (70, 556), (126, 528), (176, 482), (206, 432), (216, 398)], 8, 20, 118, 0.0, 2)


def pliegue(r, y, v, a, lobulos, onda, abre, giro, lento):
    """The (radius, height) of a skirt at `a` radians, where its profile is at (`r`, `y`), `v` of the way to its hem."""
    g = lobulos * (a + giro)
    frente = math.exp(-((((a + math.pi) % TAU) - math.pi) / 0.6) ** 2) * v**lento
    k = r * (1 + 0.07 * math.cos(g) * v * v + 0.022 * math.sin(g * 3 + 1) * suave(0.7, 1, v)) * (1 + 0.06 * frente)
    return k, y + onda * (-math.cos(g) * v**3 + 0.24 * math.sin(g * 3) * suave(0.72, 1, v)) + abre * frente


def techo(falda, p):
    """The height of that skirt over the point `p`: a tentacle that ends there hangs from the bell."""
    perfil, *mas = falda
    a, q = math.atan2(p[0], p[2]), math.hypot(p[0], p[2])
    K = [pliegue(c[0], c[1], i / 40, a, *mas) for i, c in enumerate(curva([V(r, y, 0) for r, y in perfil], 40))]
    return float(np.interp(q, [k for k, _ in K], [h for _, h in K])) - 2  # (just under it, not through it)


class Solar(Polo):
    def tela_viva(self, perfil, nu, nv, lobulos, onda, abre, tono, giro=0.0, vena=0.5, filo=0xFFF2FF, lento=2):
        """A skirt of the bell. `perfil`: [(radius, height)…] from its top to its hem; `lobulos`: how many petals; `onda`: how deep
        its hem waves; `abre`: how much it lifts in front, to show the core; `tono(a, v)`: its colour."""
        P = curva([V(r, y, 0) for r, y in perfil], nv)
        filas, cols = [], []
        for i, (r, y, _) in enumerate(P):
            v = i / nv
            f, c = [], []
            for j in range(nu):
                a = j / nu * TAU
                g = lobulos * (a + giro)
                k, h = pliegue(r, y, v, a, lobulos, onda, abre, giro, lento)
                f.append((math.sin(a) * k, h, math.cos(a) * k))
                hilo = max(max(0.0, -math.cos(g)) ** 24, 0.55 * max(0.0, math.cos(g * 4)) ** 8) * vena * suave(0.02, 0.3, v)
                t = mezcla(tono(a, v), 0xFFFFFF, min(1, 0.12 + 0.75 * hilo))
                c.append(mezcla(t, filo, suave(0.8, 1.0, v) * 0.95))
            filas.append(f)
            cols.append(c)
        self.malla(filas, np.array(cols), 0.22)
        # The bright line of its hem.
        b = [V(*p) for p in filas[-1]]
        self.malla([[p - UP * 1.6 for p in b], [p + UP * 1.6 for p in b]], 0xFFFAFF, 0.0)

    def petalo_luz(self, p, d, n, largo, ancho, cierra=0.35, c0=LUZ, c1=0xB49CFF, punta=0xF6ECFF):
        """A petal of light from `p` towards `d`, its face to `n`; `cierra`: how much its end curls to its face."""
        d, n = uni(d), uni(n)
        l = uni(np.cross(d, n))
        filas, cols = [], []
        for i in range(7):
            t = i / 6
            w = ancho * math.sin(math.pi * min(1, 0.1 + 0.9 * t) ** 0.85) ** 0.75 * (1 if i < 6 else 0) + (1.2 if i < 6 else 0)
            m = p + d * largo * (t - 0.12 * cierra * t * t) + n * largo * (cierra * t * t - 0.16 * math.sin(math.pi * t))
            filas.append([m - l * w + n * w * 0.24, m - l * w * 0.5 + n * w * 0.05, m, m + l * w * 0.5 + n * w * 0.05, m + l * w + n * w * 0.24])
            b = mezcla(mezcla(c0, c1, suave(0.05, 0.6, t)), punta, suave(0.62, 1, t))
            orilla = mezcla(b, 0xFFFFFF, 0.6)
            cols.append([orilla, b, mezcla(b, LUZ, 0.75 * (1 - t)), b, orilla])
        self.malla(filas, np.array(cols), 0.12, False)

    def lirio(self, p, n, r, petalos=6, estambres=7, abre=0.62):
        """A lily open to `n`: a round of petals, another between them, and its threads of gold."""
        n = uni(n)
        e = uni(np.cross(n, V(0.21, 0.1, 0.97)))
        f = np.cross(n, e)
        for k, (g, q) in enumerate(((0.0, 1.0), (0.5, 0.86))):
            m = (petalos + 1) // 2 if k == 0 else petalos // 2
            for i in range(m):
                a = (i + g) / m * TAU
                d = e * math.cos(a) + f * math.sin(a)
                self.petalo_luz(p, d + n * (abre + 0.14 * k), n - d * abre, r * q, r * 0.27, 0.12)
        self.bola(p + n * r * 0.06, r * 0.13, 0xFFB640, 0xFFF6D6, 7, 4, 0.0)
        for i in range(estambres):
            a = i / estambres * TAU
            d = e * math.cos(a) + f * math.sin(a)
            fin = p + n * r * 0.52 + d * r * 0.26
            self.tubo([p, p + n * r * 0.34 + d * r * 0.08, fin], [r * 0.016, r * 0.012], 0xFFD680, 3, 2, 0.0, 0xFFF2C0)
            if r > 40:
                self.bola(fin, r * 0.032, 0xFFC14A, 0xFFF0B0, 4, 2, 0.0)

    def capullo(self, p, n, alto):
        """A bud half open: its petals closed about its light."""
        n = uni(n)
        e = uni(np.cross(n, V(0.3, 0.1, 0.95)))
        f = np.cross(n, e)
        self.bola(p + n * alto * 0.36, (alto * 0.23, alto * 0.27, alto * 0.23), 0xFF8E12, 0xFFD45A, 9, 6, 0.0)
        for i in range(6):
            a = i / 6 * TAU
            d = e * math.cos(a) + f * math.sin(a)
            h = 1.0 if i % 2 else 0.8
            q = lambda t, w: p + n * alto * h * t + d * alto * (0.4 * math.sin(math.pi * min(1, t * 0.8 + 0.06)) + (0.1 if i % 2 == 0 and t > 0.8 else 0)) + uni(np.cross(n, d)) * w * alto
            W = [0.05, 0.12, 0.14, 0.11, 0.05, 0.0]
            T = [0, 0.22, 0.45, 0.68, 0.87, 1.0]
            self.malla([[q(t, -w), q(t, 0), q(t, w)] for t, w in zip(T, W)], np.array([[mezcla(0xFFE2A0, 0xFFFFFF, 0.3 + t * 0.6), mezcla(0xFFC860, 0xC8B4FF, suave(0.1, 0.8, t)), mezcla(0xFFE2A0, 0xFFFFFF, 0.3 + t * 0.6)] for t in T]), 0.05, False)

    def rama(self, ps, r, n=None, lados=6, hilo=True):
        """A limb of it, cream in the light and lilac in its shade, with its thread of gold."""
        self.tubo(ps, r, CREMA, lados, n, 0.3, SOMBRA)
        if hilo:
            P = curva(ps, n or (len(ps) - 1) * 3)
            R = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r))
            T = np.gradient(P, axis=0)
            f, l = [], []
            for p, q, t in zip(P, R, T):
                o = uni(V(p[0], 0, p[2])) if abs(p[0]) + abs(p[2]) > 1 else V(0, 0, 1)
                o = uni(o + UP * 0.7)
                o = uni(o - uni(t) * (o @ uni(t)))
                s = uni(np.cross(t, o)) * max(0.7, q * 0.24)
                m = p + o * (q + 0.5)
                f.append([m - s, m + s])
            self.malla(f, ORO, 0.0, False)

    def hoja_negra(self, p, d, largo, ancho, arriba=UP):
        """A black leaf with the aurora on it: two blades from its rib of light, seen from both sides."""
        d = uni(d)
        l = uni(np.cross(d, arriba))
        n = uni(np.cross(l, d))
        W = [0.0, 0.62, 1.0, 0.82, 0.4, 0.0]
        c = [p + d * largo * t + n * largo * (0.2 * math.sin(math.pi * t * 0.8) - 0.16 * t * t) for t in np.linspace(0, 1, 6)]
        brillo = MORADO if self.az.random() < 0.55 else VERDEAZUL
        for s in (-1, 1):
            f = [[m, m + l * s * w * ancho * 0.55 + n * w * ancho * 0.16, m + l * s * w * ancho + n * w * ancho * 0.2] for m, w in zip(c, W)]
            self.malla(f, np.array([[lin(NEGRO), mezcla(NEGRO, brillo, 0.35 if s < 0 else 0.9), mezcla(NEGRO, 0x9C86D8, 0.3)]] * 6), 0.35, False)
        self.malla([[m - l * 0.9 + n * 0.8, m + l * 0.9 + n * 0.8] for m in c], 0xE9CFA4, 0.0, False)

    def brote(self, p, d, grueso, largo, ancho, arriba=UP):
        """A black leaf born of a tentacle `grueso` thick whose middle is at `p`: its stalk comes out of it, up and towards `d`."""
        d = uni(d)
        o = p + d * (grueso + 8) + UP * 8
        self.tubo([p, p + d * grueso + UP * 2, o], [2.6, 2.2, 1.5], CREMA, 4, 2, 0.3)
        self.hoja_negra(o - uni(d + UP * 0.5) * 1.5, d + UP * 0.5, largo, ancho, arriba)

    def fresas(self, p, n, r):
        """A bunch of strawberries lying on the snow, their leaves over them."""
        for i in range(n):
            a = i * 2.39996 + self.az.random()
            k = 0 if n == 1 else r * (0.8 + 0.45 * (i % 2))
            g = r * self.az.uniform(0.86, 1.14)
            o = p + V(math.sin(a) * k, 0, math.cos(a) * k)
            self.torno(o[0], o[2], [(0.01, 0, 0xA80618), (g * 0.5, g * 0.3, 0xC40A1C), (g * 0.86, g * 1.05, 0xDE1024), (g * 0.8, g * 1.5, 0xEC2030), (g * 0.3, g * 1.86, 0xF44A44), (0.01, g * 1.8, 0xD82028)], 0xDE1024, 8, 0.3)
            for j in range(5):  # its seeds, seen from the camera
                b = a + j * 1.3
                s = o + V(math.sin(b) * g * 0.84, g * (0.9 + 0.12 * (j % 3)), math.cos(b) * g * 0.84)
                t = V(math.cos(b), 0, -math.sin(b)) * g * 0.07
                self.cara([s - t, s - UP * g * 0.12, s + t, s + UP * g * 0.12], 0xFFE08A, 0.0)
            for j in range(5):
                b = a + j / 5 * TAU
                self.hoja(o + UP * g * 1.72, V(math.sin(b), 0.1, math.cos(b)), g * 0.95, g * 0.42, 0x2E6B26, 0x5FA83A, 0.5, sombra=0.3)
        for i in range(3):
            b = i / 3 * TAU + 0.5
            self.hoja(p + UP * r * 1.7, V(math.sin(b), 0.35, math.cos(b)), r * 2.1, r * 0.95, 0x1C3A22, 0x3E7A38, 0.35, sombra=0.4)


def comandante():
    """The colossal Solar Commander: the sun of the ice sanctuary."""
    M = Solar(31)
    az = M.az
    # ── Its foot: the water it melts, where the insignias form in their bubbles ──────────────────────────────────────
    M.torno(0, 0, [(0.01, 2.2, 0xBFF6F2), (60, 2.2, 0x74DDE6), (104, 2.0, 0x3FB4D4), (118, 0.6, 0xE6F6FF)], 0x6AD4E2, 28, 0.1)
    for x, z, r in ((0, 52, 24), (-30, -44, 17), (34, -40, 17)):
        M.torno(x, z, [(r, 2.4, 0xA8F2EE), (r * 0.94, r * 0.5, 0xC6FAF4), (r * 0.62, r * 0.88, 0xE8FFFC), (0.01, r * 1.06, 0xFFFFFF)], 0xD2FFFA, 12, 0.05)
    # ── The roots, over the snow, and the strawberries at their ends ────────────────────────────────────────────────
    n = 16
    for i in range(n):
        a = i / n * 360 + 11 + az.uniform(-5, 5)
        d, l = dirs(a)
        s = 1 if d[0] >= 0 else -1
        pie = V(s * 78, 44, d[2] * 10)
        fin = (350 if i % 2 else 292) + az.uniform(-12, 14)
        tuerce = az.uniform(18, 40) * (1 if i % 2 else -1)
        mitad = d * fin * 0.56 + l * tuerce + UP * 10
        M.rama([pie, pie * V(1, 0, 1) * 0.72 + d * 62 + UP * 20, mitad, d * fin + UP * 5], [14, 11, 8, 3.4], 10)
        puntas = [d * fin]
        for t, g, q in ((0.55, 1, 0.3), (0.74, -1, 0.24)):
            o = mitad + (d * fin - mitad) * (t - 0.5) * 1.6
            e = o + (d + l * g * 0.95) * fin * q
            M.rama([o + UP * -1, (o + e) / 2 + d * 8 + UP * 3, e + UP * -1], [5.4, 4, 2], 5, 5)
            puntas.append(V(e[0], 0, e[2]))
        M.fresas(puntas[0] + UP * 1, 4 if i % 2 else 5, 16.5)
        M.fresas(puntas[1] + UP * 1, 3, 13.5)
        if i % 3 == 0:
            M.fresas(puntas[2] + d * 14 + UP * 1, 1, 9)
    # ── The wood under the bell: every black leaf is born of a tentacle (Berón 2026-12-30) ───────────────────────────
    for s in (-1, 1):
        hebras = []
        for k in range(4):  # each trunk, four strands that twist about one another, up past the core into the bell
            g = k / 4 * TAU
            q = lambda y, r, w: V(s * w + math.sin(g + y * 0.0105 * s) * r, y, math.cos(g + y * 0.0105 * s) * r)
            pts = [q(0, 34, 78), q(40, 17, 78), q(120, 11, 74), q(210, 12, 84), q(300, 12, 72), q(380, 16, 52), q(452, 26, 44), q(545, 14, 26)]
            pts[-1][1] = techo(FUERA, pts[-1])
            M.rama(pts, [13, 10, 8, 6.6, 6, 6, 5, 4], 23, 6)
            hebras.append(curva(pts, 90))

        def hebra(y, d):
            """The strand of this trunk that is outermost towards `d` at that height, and where."""
            return max((C[int(np.argmin(np.abs(C[:, 1] - y)))] for C in hebras), key=lambda p: p @ d)

        for y, a in ((92, 40), (150, -30), (196, 120), (238, 20), (286, -60), (330, 60), (128, 200), (262, 210), (172, 60), (314, 180)):
            d, _ = dirs(a * s)
            d = uni(d + V(s * 0.35, 0, 0.15))
            M.brote(hebra(y, d), d, 6.5, az.uniform(58, 72), 17, V(s * 0.3, 0.6, 1 if d[2] > -0.3 else -1))
        for y, a, r in ((214, 16, 30), (252, 74 * s if s > 0 else -80, 24), (250, 196, 26)):
            d, _ = dirs(a)
            p = hebra(y, d)
            M.tubo([p, p + d * 12 + UP * 6], [3, 2.2], CREMA, 4, 1, 0.3)
            M.lirio(p + d * 12 + UP * 6, d + UP * 0.5, r, 6, 5)
    for i in range(22):  # slender ones about them: ten under the inner skirt, and twelve from the hem, whose leaves reach past the bell
        fuera = i >= 10
        a = (i - 10) * 30 + 15 if fuera else i * 36 + 18
        if fuera and abs(((a + 180) % 360) - 180) < 20:
            a += 11 if a < 180 else -11  # (clear of the core, in front)
        d, l = dirs(a)
        if fuera:
            pts = [d * 190, d * 197 + l * 8 + UP * 90, d * 190 - l * 7 + UP * 190, d * 198 + l * 5 + UP * 290, d * 192 + UP * 380, d * 176 + UP * techo(FUERA, d * 176)]
        else:
            r = 150 if i % 2 else 128
            pts = [d * (r + 6), d * (r - 6) + l * 7 + UP * 90, d * (r + 5) - l * 6 + UP * 190, d * (r - 2) + l * 4 + UP * 290, d * r * 0.85 + UP * techo(DENTRO, d * r * 0.85)]
        M.rama(pts, [5.4, 4.2, 3.4, 3], 14, 5)
        C = curva(pts, 60)
        for k, y in enumerate(np.linspace(70, 330, 5) + (i % 3) * 14):
            e = d * (1 if fuera else 0.4) + l * (0.7 if k % 2 else -0.7)
            largo = az.uniform(84, 100) * (1.08 - k * 0.05) if fuera else az.uniform(60, 76)
            M.brote(C[int(np.argmin(np.abs(C[:, 1] - y)))], e, 3.6, largo, largo * 0.27, UP + d * 0.3 if fuera else d + UP * 0.6)
    for i in range(30):  # and the threads, straight down
        a = i * 137.5
        d, _ = dirs(a)
        r = 30 + 130 * math.sqrt((i + 0.5) / 30)
        y = techo(DENTRO if r > 96 else FUERA, d * r)
        M.tubo([d * r + UP * y, d * r + UP * y / 2, d * r], [0.9], 0xFFEFD6, 3, 2, 0.0, 0xE6D2FF)
    # ── The core, black, its light round it ─────────────────────────────────────────────────────────────────────────
    M.bola((0, 446, 40), 43, 0x000000, 0x000000, 16, 10, 0.0)
    for r, g, c in ((45, 2.6, 0xFFD070), (48.5, 1.5, 0xFF9E3A)):
        M.tubo([V(math.cos(t) * r, 446 + math.sin(t) * r, 40) for t in np.linspace(0, TAU, 33)], [g], c, 4, 32, 0.0)
    # ── The bell ────────────────────────────────────────────────────────────────────────────────────────────────────
    M.tela_viva(DENTRO[0], 108, 7, *DENTRO[1:4], lambda a, v: mezcla(aurora(a / TAU * 3 + v * 0.35 + 0.2), ENVES, 0.38 + 0.2 * v), DENTRO[4], 0.7, lento=DENTRO[5])
    M.tela_viva(FUERA[0], 160, 11, *FUERA[1:4], lambda a, v: mezcla(aurora(a / TAU * 2 + v * 0.5 + 0.08 * math.sin(a * 5)), 0x8F7CF0, 0.2 * (1 - v)), FUERA[4], 1.0, lento=FUERA[5])
    M.torno(0, 0, [(34, 566, 0xFFC04A), (0.01, 574, 0xFFE9B0)], LUZ, 12, 0.0)
    for i in range(24):  # the light that runs over it from the crown
        a = i * 15
        fin, w0 = (186, 6) if i % 6 == 0 else (150, 3.6) if i % 2 == 0 else (108, 3)
        M.malla([[dirs(a)[0] * r + dirs(a)[1] * w * w0 * (1 - k / 5) + UP * (np.interp(r, [20, 70, 126, 176, 206], [566, 556, 528, 482, 432]) + 3.4) for w in (-1, 1)] for k, r in enumerate(np.linspace(22, fin, 6))], np.array([[mezcla(0xFFB638, 0xE6CCFF, (k / 5) ** 1.4)] * 2 for k in range(6)]), 0.0, False)
    # ── The crown: its glow, its boughs, its buds and its lilies ────────────────────────────────────────────────────
    M.torno(0, 0, [(34, 562, 0xFFD27A), (22, 578, 0xFFE9B0), (15, 600, 0xFFF6DA), (12, 640, CREMA)], LUZ, 12, 0.0)
    for k in range(4):  # the great stem, of strands, to the high bud behind
        g = k / 4 * TAU + 0.5
        q = lambda t, r: V(math.sin(g + t * 3) * r, 566 + 214 * t, math.cos(g + t * 3) * r - 62 * math.sin(math.pi * t * 0.72))
        M.rama([q(0, 22), q(0.2, 14), q(0.5, 9), q(0.8, 5), q(1, 1.5)], [8, 6, 5, 4], 14, 5)
    M.capullo(V(0, 776, -50), V(0, 1, 0.1), 76)
    for x, z, h, alto in ((-1, 0, 696, 58), (1, 0, 696, 58), (0, 1, 618, 58)):
        d = V(x, 0, z)
        R = 152 if x else 150
        M.rama([UP * 572 + d * 14, d * R * 0.55 + UP * 590, d * R * 1.02 + UP * (h - 58), d * R + UP * h], [7, 5.4, 4, 3], 12, 6)
        M.capullo(d * R + UP * (h - 2), UP - d * 0.12, alto)
    for s in (-1, 1):  # the horns that curl about them
        for ps, g in (
            ([(16, 580, -8), (54, 626, -16), (78, 676, -22), (66, 728, -26), (46, 752, -28)], 5),
            ([(14, 584, 4), (38, 640, 0), (46, 690, -12), (28, 726, -24), (20, 748, -26)], 4),
            ([(24, 576, 14), (84, 614, 20), (106, 660, 16), (98, 700, 10)], 4),
            ([(30, 572, -20), (96, 600, -46), (122, 640, -58), (112, 682, -62)], 3.6),
        ):
            M.rama([(s * x, y, z) for x, y, z in ps], [g, g * 0.7, g * 0.42, 0.7], 10, 5)
    for a, r, y, f, t in ((-74, 92, 588, 134, 0.8), (74, 92, 588, 134, 0.8), (0, 84, 572, 112, 1.1), (180, 70, 590, 90, 0.9)):
        d, _ = dirs(a)
        M.lirio(d * r + UP * y, d * 0.72 + UP * t, f, 6, 9)
    return M.acaba()


EDIFICIOS_POLO_SOLAR = {"polo-rts-comandante": comandante}
