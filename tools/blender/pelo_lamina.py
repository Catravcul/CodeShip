"""The hair of the people made from their sheet (personas_lamina.py): tufts of fine pointed locks that flow together.

Every tuft follows a line over the skull given as (azimuth, elevation, height) points (ropa_lamina.Skull): its locks
start side by side, close towards the end and part again at the tips. Their normals lean to the skull's, so that the
light falls on the whole head of hair and not on each lock (what made them look like cords).
"""
import math

import numpy as np

import ropa_lamina as R

ss = R.ss

# the hairline: how high it is (degrees over the skull's centre) at each angle from the front
LINEA = {
    "lale": [(0, 37), (14, 37), (32, 31), (40, 20), (47, 8), (55, -4), (66, -13), (74, -21), (84, -26), (90, -6), (104, -4), (109, -10), (115, -36), (129, -46), (145, -57), (165, -64), (180, -66)],
    "josedrilo": [(0, 37), (10, 39), (30, 42), (44, 35), (54, 18), (62, 2), (68, -6), (79, -16), (92, -28), (98, -18), (104, -3), (114, -3), (120, -30), (150, -50), (180, -56)],
}


def hairline(pts):
    t, e = zip(*pts)
    return lambda th: np.interp(abs(th), t, e)


def raices(pid):
    """Where the skin takes the hair's colour, so that no skin shows between the roots."""
    line = hairline(LINEA[pid])

    def m(X, Y, Z):
        d = [(v - c) / a for v, c, a in zip((X, Y, Z), R.Skull.C, R.Skull.A)]
        r = np.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2)
        el = np.degrees(np.arcsin(np.clip(d[2] / (r + 1e-9), -1, 1)))
        th = np.degrees(np.arctan2(d[0], -d[1]))
        pelos = 1.6 * np.sin(th * 5.1 + 2 * np.sin(th * .9)) + 1.0 * np.sin(th * 11.7)
        return ss(-3.5, 3.0, el - line(th) + pelos) * (np.abs(th) < 88) * (Z > 1.60) * (r > .88)          # (not inside the eye sockets)
    return m


def tras_oreja(a, e):
    """Beside the ear the skull is a step further in (Skull.at): what brings a lock back out."""
    return .011 * (95 < abs((a + 180) % 360 - 180) < 130) * float(ss(8, 2, e))


class Mata:
    """A head of hair being made: tufts over a skull."""

    def __init__(self, seed, **skull):
        self.S, self.r, self.vs, self.ns, self.fs, self.uv, self.sh = R.Skull(), np.random.default_rng(seed), [], [], [], [], []
        for k, v in skull.items():
            setattr(self.S, k, v)

    def j(self, a):
        return self.r.uniform(-a, a)

    def tuft(self, ctrl, w, n=4, m=12, h=.0030, wave=0.0, turns=1.3, phase=0.0, desde=0.0, close=.35, split=.5, uneven=.16, tip=2.2):
        """n locks along `ctrl`: w is the tuft's half width at the root; `desde` skips the first part of the line."""
        r = self.r
        P, N = (np.asarray(v, float) for v in self.S.path(ctrl, 40, wave, turns, phase)[:2])
        tono = r.uniform(.62, 1.12)
        for q in range(n):
            u = 0.0 if n == 1 else (2 * q / (n - 1) - 1) + self.j(.22)
            t = np.linspace(desde, 1 - uneven * r.random() * (n > 1), m)
            at = lambda X: np.stack([np.interp(t, np.linspace(0, 1, 40), X[:, c]) for c in range(3)], 1)
            p, nr = at(P), at(N)
            T = np.gradient(p, axis=0)
            T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
            nr = nr - T * (nr * T).sum(1)[:, None]
            nr /= np.linalg.norm(nr, axis=1)[:, None] + 1e-9
            A = np.cross(T, nr)
            s = np.linspace(0, 1, m)
            abre = 1 - (1 - close) * ss(0, .72, s) + split * ss(.62, 1, s)
            p = p + A * (w * u * abre)[:, None] + nr * (h * (r.uniform(-.2, .9) + .7 * (1 - u * u)) * np.sin(math.pi * np.clip(s * .9 + .08, 0, 1)))[:, None]
            a = w * (1.0 if n == 1 else 1.55 / n ** .8) * np.minimum(1, .25 + 4 * s) * np.clip(1 - s ** tip, 0, 1)
            k = len(self.vs)
            for i in range(m):
                self.vs += [p[i] - A[i] * a[i] - nr[i] * h * .25, p[i] + nr[i] * h * .55 * (a[i] > 0), p[i] + A[i] * a[i] - nr[i] * h * .25]
                self.ns += [nr[i] - A[i] * .30, nr[i], nr[i] + A[i] * .30]
                self.uv += [(0, s[i]), (.5, s[i]), (1, s[i])]
            self.fs += [(k + i * 3 + c, k + i * 3 + c + 1, k + i * 3 + c + 4, k + i * 3 + c + 3) for i in range(m - 1) for c in (0, 1)]
            self.sh += [min(1.0, tono * r.uniform(.90, 1.10))] * (3 * m)

    def done(self, color, rough):
        m = R.material("pelo", rough=rough, img=strands(color))
        m.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = .28
        o = R.mesh("pelo", self.vs, self.fs, m, uv=self.uv)
        R.shade(o, np.repeat(np.array(self.sh)[:, None], 3, 1))
        R.see_shade(m)
        n = np.array(self.ns)
        o.data.normals_split_custom_set_from_vertices((n / np.linalg.norm(n, axis=1)[:, None]).tolist())
        return o


def strands(color, seed=2, w=128, h=256):
    """A lock's picture: fine hairs along v, and a dark line at both edges, as the sheets draw them."""
    r = np.random.default_rng(seed)
    base = np.array([(color >> q) & 255 for q in (16, 8, 0)], float)
    x = r.normal(size=w)
    x = .5 * x + .5 * (np.roll(x, 1) + np.roll(x, -1)) / 1.4
    v = np.linspace(1, 0, h)[:, None]                                # the first row is the tip
    u = np.abs(np.linspace(-1, 1, w))[None]
    k = (1 + .13 * np.tile(x, (h, 1))) * (.70 + .42 * np.sin(math.pi * np.clip(v, 0, 1) ** .75)) * (1.06 - .52 * ss(.62, 1.0, u))
    return R.image("mechon", np.clip(base * k[..., None], 0, 255).astype(np.uint8))


def entre(a, b, t):
    """A line between two lines of the same number of points."""
    return [tuple(x + (y - x) * t for x, y in zip(p, q)) for p, q in zip(a, b)]


def pelo_lale():
    """Black, short and messy: from the parting it rises and falls to both sides, with hooked tips; tapered nape."""
    H = Mata(4, close=.44, low=-70, slack=.003)
    r, j, line = H.r, H.j, hairline(LINEA["lale"])
    for i in range(170):                                             # the back, from the crown down, in layers
        a = r.uniform(106, 254)
        b = (a + 180) % 360 - 180
        capa = i % 5
        fin = [32, 13, -8, -30, float(line(b)) - 5][capa] + j(8)
        v = [.024, .021, .017, .012, .007][capa] * r.uniform(.80, 1.15)
        top = 80 - 13 * capa
        c = 180 + (a - 180) * (.35 + .16 * capa)
        d = j(8)
        H.tuft([(c, top, .006), (a - (a - c) * .4, top * .62 + fin * .38, v), (a, top * .28 + fin * .72, v), (a + d, fin + 6, v * .80 + tras_oreja(b, fin)), (a + d * 1.6, fin - 5, v * .50 + r.uniform(0, .007) + tras_oreja(b, fin))], r.uniform(.0085, .0135), 4, 10, .0026, .003, 1.0, j(2), split=.7)
    for i in range(150):                                             # the sides, combed down and back, close to the head
        s = 1 if i % 2 else -1
        a = r.uniform(54, 132)
        e1 = float(line(a)) + r.choice((-4, 4, 14, 26)) + j(3)
        e0 = min(e1 + r.uniform(28, 40), 46)
        g = 9 if a > 88 else 4
        v = .004 + .013 * float(ss(-22, 26, e1))
        L = [(a - g, e0, v + .004), (a - g * .4, e0 * .6 + e1 * .4, v + .004), (a + g * .3, e0 * .25 + e1 * .75, v + .001), (a + g * .8, e1, v * .6 + .001)]
        H.tuft([(s * t, e, o + tras_oreja(t, e)) for t, e, o in L], r.uniform(.0060, .0095), 3, 8, .0022, .0015, 1.0, j(2))
    delante = [(-5, 41, .004), (7, 55, .028), (24, 57, .041), (40, 48, .040), (50, 37, .030), (54, 29, .021)]
    detras = [(-8, 84, .006), (60, 80, .022), (84, 62, .030), (97, 42, .028), (103, 25, .019), (106, 14, .014)]
    for i in range(170):                                             # from the parting to both sides
        s = 1 if i % 2 else -1
        p = r.random() ** 1.15
        L = entre(delante, detras, p)
        k, d, b, g = r.uniform(.66, 1.24), j(10), r.uniform(-16, 9), r.uniform(-7, 12)
        H.tuft([(-6 + s * (q[0] + 6) + (s * d if n > 1 else 0) + s * g * (n > 4), min(q[1] + (b if n > 2 else 0), 86), q[2] * k + .006 * max(0, g / 9) * (n > 4)) for n, q in enumerate(L)], r.uniform(.0100, .0160), 4, 13, .0034, .005, 1.1, j(1), desde=r.choice((0, 0, .18, .34)), close=.22, split=.8)
    for i in range(60):                                              # the row at the front, fine
        a = r.uniform(-50, 50)
        s = 1 if a > -5 else -1
        e = float(line(a))
        H.tuft([(a, e + j(2), -.002), (a + s * 2, e + 8, .012), (a + s * 10, e + 13, .022), (a + s * 20, e + 8, .020), (a + s * 25, e + 0, .010)], .0050, 2, 9, .0020, .002, 1, j(2))
    for a0, a1, e1, w in ((-14, -30, 7, .0070), (-10, -21, 12, .0075), (-18, -38, 2, .0070), (4, 17, 16, .0070), (8, 27, 8, .0070), (12, 36, 2, .0065), (2, 8, 23, .0060), (-12, -14, 19, .0060)):   # hooked tips over the forehead
        H.tuft([(a0, 48, .010), (a0 * .6 + a1 * .4, 55, .032), (a0 * .2 + a1 * .8, e1 + 19, .034), (a1, e1 + 7, .020), (a1 - np.sign(a1) * 3, e1, .009)], w, 3, 12, .0022, split=1.3)
    for i in range(34):                                              # loose ones that stand out of the mass
        a, t = r.uniform(-180, 180), r.choice((-1, 1)) * r.uniform(16, 34)
        e, v = r.uniform(34, 72), r.uniform(.028, .036)
        H.tuft([(a, e, .012), (a + t * .3, e + 5, v), (a + t * .8, e - 10, v * 1.05), (a + t * 1.1, e - 24, v * .80)], .0045, 2, 10, .0018, split=1.4)
    return [R.scalp(line, R.material("pelo-raiz", 0x1d1a1c, .9), .004), H.done(0x322d30, .62)]


def pelo_josedrilo():
    """Dark brown, combed back from the forehead and behind the ears; it falls to the nape and its ends flick out."""
    H = Mata(8, close=.46)
    r, j, line = H.r, H.j, hairline(LINEA["josedrilo"])
    raya = [(8, 37, -.002), (9, 50, .019), (20, 69, .025), (150, 78, .019), (178, 50, .018), (184, 20, .018), (186, -14, .018)]
    sien = [(63, -4, -.002), (68, 1, .006), (78, 5, .010), (92, 9, .013), (107, 9, .016), (119, 0, .020), (126, -14, .021)]

    def cola(a, o, fin, f, g):
        """The end of a long lock: down the neck and curling out, turned g degrees."""
        return [(a + g * .1, -14 + (fin + 14) * .35, o), (a + g * .35, -14 + (fin + 14) * .65, o + .001 + f * .12), (a + g * .7, -14 + (fin + 14) * .88, o + .003 + f * .5), (a + g, fin + 60 * f, o + .004 + f)]
    for i in range(230):
        s = 1 if i % 2 else -1
        t = (i + r.random()) / 230
        L = entre(raya, sien, t)
        k, d, b = r.uniform(.75, 1.12), 5 * math.sin(t * 25) + j(3), j(3)
        fin = r.uniform(-80, -68) if r.random() < .55 else r.uniform(-66, -34)
        q = [(8 + s * (p[0] - 8), p[1] + (b if n > 1 else 0), p[2] * k) for n, p in enumerate(L)]
        q[0] = (q[0][0], float(line(q[0][0])), -.002)                # (its root, on the hairline)
        q[1] = (q[1][0], max(q[1][1], q[0][1] + 7), q[1][2])
        g = r.choice((-1, 1)) * r.uniform(3, 12)
        az = q[-1][0] + s * d
        if s * (az + g) < 122:                                       # (the ear stays in sight)
            g = abs(g) * s
        q = q[:-1] + [(az, *q[-1][1:])] + cola(az, q[-1][2], fin, .008 + .034 * r.random() ** 1.3, g)
        H.tuft(q, r.uniform(.0105, .0165), 4, 14, .0036, .0120, 2.0, 2.4 * math.sin(t * 9) + (math.pi if s < 0 else 0), desde=r.choice((0, 0, .15, .30, .45)), close=.38, split=.15, uneven=.10, tip=2.8)
    for i in range(84):                                              # on top, the waves of the lower half, that curl at the end
        a = 122 + 116 * (i + r.random()) / 84
        q = (1, -1)[i % 2] * r.uniform(5, 11)
        e, o = r.uniform(-84, -44), .020 + j(.003)
        f = r.uniform(.012, .042) * float(ss(-40, -72, e))
        if not 128 < a + q < 232:
            q = -q
        H.tuft([(a - q * .5, r.uniform(28, 72), o - .010), (a + q * .5, 14, o), (a + q * .3, -10, o + .005), (a - q * .5, -10 + (e + 10) * .35, o - .001), (a - q * .2, -10 + (e + 10) * .7, o - .001 + f * .15), (a + q * .8, e, o + f * .7), (a + q * 1.8, e + 5, o + f * 1.2)], r.uniform(.0120, .0190), 3, 12, .0046, close=.40, split=.05, uneven=.12, tip=2.6)
    for i in range(90):                                              # the row at the front, fine
        a = r.uniform(-62, 62)
        s = 1 if a > 8 else -1
        A, e = abs(a - 8), float(line(a))
        H.tuft([(a, e + r.uniform(-3, 2), -.003), (a + s * 3, e + 6, .007), (a + s * 14, e + 16 - 6 * A / 62, .019), (a + s * 32, max(e, 2) + 18, .018), (a + s * 52, max(e, 2) + 11, .004)], .0050, 2, 10, .0020, .002, 1, j(2))
    for s in (1, -1):
        for k in range(22):                                          # the temple: back over the ear
            t = 62 + 1.5 * k
            e = float(line(t)) + r.uniform(2, 18)
            H.tuft([(s * t, e, .001), (s * (t + 7), e + 7, .007), (s * (t + 20), max(e, -2) + 9, .011), (s * 110, 8, .015), (s * 118, -2, .024), (s * 121, -14, .029)] + cola(s * 121, .029, r.uniform(-74, -50), .020 * r.random(), s * r.uniform(0, 9)), .0080, 3, 16, .0028, .005, 1.6, j(1), close=.4, split=.15)
        for k in range(16):                                          # sideburns, down in front of the ear to a point
            t = 67 + 1.15 * k
            e = float(line(t))
            H.tuft([(s * (t - 7), e + 26, .004), (s * (t - 2), e + 12, .005), (s * (t + 1), e - 3 + j(3), .0015)], .0042, 2, 7, .0016)
        for k in range(14):                                          # behind the ear, down and out by the jaw
            t = 113 + 2.4 * k
            x = tras_oreja(t + 3, -14)
            H.tuft([(s * (t - 14), 20, .013), (s * (t - 1), 5, .016 + x), (s * (t + 3), -14, .018 + x)] + cola(s * (t + 3), .019 + x, r.uniform(-82, -62), r.uniform(.006, .028), -s * r.uniform(0, 7)), .0105, 4, 16, .0032, .006, 1.5, j(1), close=.4, split=.2, tip=2.6)
    for c, w in (([(-20, 42, .004), (-30, 50, .021), (-44, 40, .024), (-51, 22, .018), (-47, 5, .012), (-50, -4, .013)], .0060),       # loose over the temples
                 ([(-30, 42, .004), (-42, 45, .020), (-54, 28, .019), (-61, 8, .012), (-62, -4, .012)], .0036),
                 ([(22, 44, .004), (34, 52, .024), (50, 42, .031), (60, 22, .028), (62, 0, .022), (57, -16, .020)], .0062),
                 ([(32, 42, .004), (46, 45, .023), (60, 30, .027), (69, 10, .023), (72, -8, .021)], .0036)):
        H.tuft(c, w, 2, 15, .0020, split=1.2)
    return [R.scalp(line, R.material("pelo-raiz", 0x32231b, .9), .004), H.done(0x5a4235, .66)]
