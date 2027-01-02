"""The hair of the people made from their sheet (personas_lamina.py): arched locks along lines over the skull, given as
(azimuth, elevation, height) points (ropa_lamina.Skull). Berón chose this cut (round 22) over a finer one."""
import math

import numpy as np

import ropa_lamina as R
from ropa_lamina import ss


def lock(path, w, h, nrm, tip=4.5, root=5.0):
    """One lock of hair: an arched strip that swells and ends in a point (the lower tip, the longer the point). Returns vertices and faces."""
    P = np.asarray(path, float)
    m = len(P)
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
    N = np.asarray(nrm, float)
    N = N - T * (N * T).sum(1)[:, None]
    N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    A = np.cross(T, N)
    s = np.linspace(0, 1, m)
    k = np.minimum(1, 0.06 + s * root) * np.clip(1 - s ** tip, 0, 1) ** 0.9
    prof = [(-1, -0.15), (-0.45, 0.80), (0.45, 0.80), (1, -0.15)]
    vs = [P[i] + A[i] * w * a * k[i] + N[i] * h * b * (0.08 + 0.92 * k[i]) for i in range(m) for a, b in prof]
    q = len(prof)
    fs = [(i * q + j, i * q + j + 1, (i + 1) * q + j + 1, (i + 1) * q + j) for i in range(m - 1) for j in range(q - 1)]
    return vs, fs


def strands(color, seed=2, w=128, h=256):
    """The locks' picture: fine hairs along v, darker at the root and at both edges."""
    r = np.random.default_rng(seed)
    base = np.array([(color >> q) & 255 for q in (16, 8, 0)], float)
    x = r.normal(size=w)
    x = 0.55 * x + 0.45 * (np.roll(x, 1) + np.roll(x, -1)) / 1.4
    k = 1 + 0.20 * np.tile(x, (h, 1))
    v = np.linspace(1, 0, h)[:, None]                                # the first row is the tip
    k = k * (0.62 + 0.50 * np.sin(math.pi * np.clip(1 - v, 0, 1) ** 0.8)) * (0.74 + 0.30 * np.sin(math.pi * np.linspace(0.04, 0.96, w))[None])
    return R.image("mechon", np.clip(base * k[..., None], 0, 255).astype(np.uint8))


def hair(name, locks, color, rough=0.62, seed=1, tip=4.5, root=5.0):
    """locks: (path, normals, half width, thickness), each a little lighter or darker than the next."""
    r = np.random.default_rng(seed)
    vs, fs, uv, sh = [], [], [], []
    for pth, nr, w, h in locks:
        v, f = lock(pth, w, h, nr, tip, root)
        k = len(vs)
        vs += v
        fs += [tuple(i + k for i in q) for q in f]
        m = len(v) // 4
        uv += [(u, i / (m - 1)) for i in range(m) for u in (0, .28, .72, 1)]
        sh += [min(1.0, r.uniform(0.62, 1.05))] * len(v)
    m = R.material(name, rough=rough, img=strands(color))
    m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.28
    o = R.mesh(name, vs, fs, m, uv=uv)
    R.shade(o, np.repeat(np.array(sh)[:, None], 3, 1))
    R.see_shade(m)
    return o


def hairline(pts):
    t, e = zip(*pts)
    return lambda th: np.interp(abs(th), t, e)


def pelo_lale():
    """Black, short and messy: the front rises off the forehead and falls to both sides, tapered nape."""
    S, r = R.Skull(), np.random.default_rng(4)
    S.close, S.low, S.slack = .44, -70, .003
    line = hairline([(0, 37), (14, 37), (34, 32), (45, 22), (53, 8), (62, -6), (74, -18), (84, -26), (91, -18), (97, -5), (104, -4), (106, -30), (111, -47), (128, -53), (145, -56), (180, -59)])
    j = lambda a: r.uniform(-a, a)
    L = []
    add = lambda c, m, w, h, wv=.004, tn=1.3: L.append((*S.path(c, m, wv * r.uniform(.6, 1.2), tn, math.radians(c[-1][0]) * 5 + r.uniform(-.7, .7)), w, h))
    for i in range(270):                                           # low sides and back, combed down and back
        s = 1 if i % 2 else -1
        a = 62 + 118 * r.random()
        lo = float(line(a))
        e1 = lo + r.uniform(-7, 40)
        e0 = min(e1 + r.uniform(26, 38), 72)
        g = r.uniform(2, 14) * (a < 165)
        o = .004 + .009 * float(ss(-30, 25, e1)) + .010 * float(ss(100, 110, a) * ss(150, 125, a) * ss(12, -8, e1))     # (the skull steps in behind the ear)
        add([(s * (a - g), e0, o * .7), (s * (a - g * .4 + j(3)), e0 * .6 + e1 * .4, o + .007), (s * (a + g * .3), e0 * .25 + e1 * .75, o + .005), (s * (a + g + j(4)), e1, o * .8 + r.uniform(0, .007))], 12, r.uniform(.0062, .0105), .0036)
    for i in range(230):                                           # the crown, falling outwards all round
        a = r.uniform(-180, 180)
        if abs(a) < 48:
            continue
        e1 = r.uniform(24 if abs(a) < 70 else 16 if abs(a) < 128 else -6, 44)
        v = r.uniform(.017, .026) * (.50 if 55 < abs(a) < 130 else 1)
        t = j(26)
        add([(a - t * 1.6, 87, .017), (a - t * .8, 72, v), (a, e1 + 18, v * 1.05), (a + t * .4, e1 + 4, v * .72), (a + t * .7, e1 - 5, v * .48 + r.uniform(0, .008))], 15, r.uniform(.0110, .0185), .0029, .009, 1.0)
    for i in range(170):                                           # the front: up from the hairline and over to its side
        a = r.uniform(-54, 54)
        s = 1 if a > -7 else -1                                    # parted a little to his right
        k = r.random()
        e0 = float(line(a)) + j(2) + 34 * k
        v = r.uniform(.031, .047) * (1 - .30 * k)
        d = r.uniform(24, 46)
        end = a + s * d
        e1 = max(float(line(end)) + r.uniform(6, 20) + 7 * (34 < abs(end) < 66), 16 if abs(end) > 50 else 40) + 8 * k
        lado = 1 - .72 * float(ss(44, 62, abs(end)))                 # close to the head at the temples
        add([(a - s * 3, e0, -.002), (a, e0 + 7, v * .50), (a + s * d * .35, e0 + 12, v), (a + s * d * .75, (e0 + e1) / 2 + 6, v * .95 * (.5 + .5 * lado)), (end, e1, v * .55 * lado), (end + s * j(6), e1 - 5, (v * .36 + r.uniform(0, .010)) * lado)], 18, r.uniform(.0120, .0215) * (1 - .45 * float(ss(36, 52, abs(end)))), .0027, .009, .9)
    for i in range(26):                                            # the parting: straight back
        a = r.uniform(-20, 8)
        add([(a, float(line(a)) + j(2), -.002), (a + j(4), 50, .020), (a + j(8), 68, .034), (180 + j(40), 82, .024), (180 + j(30), 60, .018)], 15, r.uniform(.0080, .0125), .0044, .010, 1.1)
    for a, bend, drop, w in ((-38, -10, 11, .0042), (-34, -10, 15, .0040), (-30, -15, 13, .0060), (-18, -14, 11, .0055), (-8, -12, 8, .0050), (8, 14, 9, .0050), (18, 16, 12, .0060), (26, 12, 15, .0045), (30, 15, 13, .0060), (38, 10, 11, .0042)):
        add([(a - bend * .8, 52, .016), (a - bend * .2, 50, .026), (a + bend * .5, 42, .022), (a + bend, 42 - drop, .012), (a + bend * 1.1, 37 - drop, .010)], 12, w * .8, .0030)
    for i in range(34):                                            # loose ones that stand out of the mass and curl back
        a = r.uniform(-180, 180)
        t = r.choice((-1, 1)) * r.uniform(18, 42)
        e = r.uniform(48, 74)
        v = r.uniform(.029, .039)
        add([(a, e, .012), (a + t * .3, e + 5, v), (a + t * .8, e - 10, v * 1.05), (a + t * 1.1, e - 24, v * .72)], 16, r.uniform(.0035, .0060), .0026, .006, 1.0)
    return [R.scalp(line, R.material("pelo-raiz", 0x1d1a20, .9), .004), hair("pelo", L, 0x2a272d, .66, 3, 2.4, 3.5)]


def pelo_josedrilo():
    """Dark brown, combed back from the forehead behind the ears; it falls to the nape and its ends flick out."""
    S, r = R.Skull(), np.random.default_rng(8)
    line = hairline([(0, 36), (10, 38), (28, 40), (44, 33), (56, 17), (68, -2), (79, -16), (92, -28), (98, -18), (104, -3), (114, -3), (120, -30), (150, -50), (180, -56)])
    j = lambda a: r.uniform(-a, a)
    L = []
    # neighbours wave together, one side mirrored on the other
    onda = lambda th: 1.3 * math.cos(math.radians(th) * 7) + (math.pi if math.sin(math.radians(th)) < 0 else 0)
    add = lambda c, m, w, h, wv=.004, tn=1.3: L.append((*S.path(c, m, wv * r.uniform(.5, 1.3), tn, onda(c[-1][0]) + r.uniform(-.6, .6)), w, h))
    for i in range(120):                                          # the crown and the back, falling
        a = r.uniform(116, 244)
        e0 = r.uniform(58, 84)
        el = -46 - 32 * r.random()
        flick = r.random() ** 1.7
        el = r.uniform(-76, -50) if r.random() < .75 else r.uniform(-50, -24)
        q = 13 * math.sin(math.radians(a) * 9) + j(5)
        q = float(np.clip(a + q * 1.3, 114, 246) - a) / 1.3         # (the ears stay in sight)
        f = .004 + .034 * flick * float(ss(-46, -62, el))           # only the long ones flick out
        add([(a, e0, .008), (a + j(6), e0 * .5, .017), (a + j(8), el * .35, .018), (a + q * .4, el * .75, .014), (a + q, el, .014 + f * .55), (a + q * 1.3, el - 1, .014 + f * 1.15)], 24, r.uniform(.0110, .0200), .0072, .020, 1.7)
    for i in range(150):                                           # from the front hairline, up and back
        th = r.uniform(-62, 62)
        s = 1 if th > 8 else -1                                    # parted a little to his left
        A = abs(th - 8)
        a = min(A / 62, 1)
        e0 = float(line(th)) + 5 + j(1.5) + 22 * r.random() ** 1.5
        v = r.uniform(.014, .024) * (1 - .42 * a)
        z3 = 124 + 41 * (1 - a) + j(6)
        z2 = A + (z3 - A) * .45
        el = r.uniform(-76, -50) if r.random() < .75 else r.uniform(-50, -24)
        flick = r.random() ** 1.7
        q = max(12 * math.sin(math.radians(z3) * 9) + j(5), (114 - z3) / 1.3)   # (the ear stays in sight)
        f = .004 + .034 * flick * float(ss(-46, -62, el))
        add([(th, e0, -.003), (th + s * 3, e0 + 9 - 4 * a, v * .40), (8 + s * (A + 14 * (1 - a) + 4), e0 + 18 - 8 * a, v), (s * z2, 60 - 30 * a + j(4), v), (s * z3, 26 - 14 * a, v * .9), (s * (z3 + 7), -16, .014 + .006 * r.random()), (s * (z3 + q * .4), el * .75, .015), (s * (z3 + q), el, .015 + f * .55), (s * (z3 + q * 1.3), el - 1, .014 + f * 1.15)] if el < -26 else [(th, e0, -.003), (th + s * 3, e0 + 9 - 4 * a, v * .40), (8 + s * (A + 14 * (1 - a) + 4), e0 + 18 - 8 * a, v), (s * z2, 60 - 30 * a + j(4), v), (s * z3, 24 - 14 * a, v * .9), (s * (z3 + 5 + q), el, .013)], 28, r.uniform(.0120, .0220), .0070, .018, 1.9)
    for i in range(150):                                           # the first row, fine, so that the hairline is clean
        th = r.uniform(-58, 58)
        s = 1 if th > 8 else -1
        A = abs(th - 8)
        e0 = float(line(th)) + j(1.0)
        add([(th, e0, -.004), (th + s * 3, e0 + 6, .007), (8 + s * (A + 13), e0 + 17 - 6 * A / 62, .021), (s * (A + 32), max(e0, 10) + 20, .019), (s * (A + 54), max(e0, 8) + 12, .010)], 20, r.uniform(.0045, .0085), .0030, .007, 1.2)
    for i in range(52):                                            # over the crown, front to back
        a = r.uniform(-34, 34)
        b = 180 + a * .5 + j(26)
        el = r.uniform(-74, -34)
        add([(a, 62 + j(5), .008), (a * 1.6, 80, .016), (b, 82, .015), (b, 52, .017), (b + j(6), 12, .019), (b + j(12), el, .017 + r.uniform(0, .012))], 25, r.uniform(.0110, .0190), .0070, .018, 1.7)
    for i in range(40):                                            # over the ears, from the temples back
        s = 1 if i % 2 else -1
        t = r.uniform(62, 91)
        e = float(line(t)) + r.uniform(0, 26)
        el = r.uniform(-72, -30)
        add([(s * t, e, .004), (s * (t + 12), max(e, 4) + 7, .012), (s * (t + 26), max(e * .8, 16) + 8, .013), (s * 126, 25, .015), (s * 125, 8, .017), (s * (124 + j(5)), el * .7, .017), (s * (120 + j(5)), el - 4, .016 + .032 * r.random() ** 3)], 23, r.uniform(.0150, .0240), .0078, .017, 1.8)
    for s in (1, -1):
        for k in range(9):                                         # the ends that turn outwards at the jaw and the nape
            t = 128 + 5.8 * k
            e = -40 - 26 * r.random()
            c = r.uniform(.022, .034)
            add([(s * t, 6, .016), (s * (t + 3), -16, .018), (s * (t + 2), e * .75, .017), (s * (t - 2), e, .020), (s * (t - 7), e - 4, c * .8), (s * (t - 13), e - 1, c * 1.15)], 24, r.uniform(.0090, .0140), .0048, .006, 1.2)
        for k in range(11):                                        # sideburns, combed back over the ear
            t = 70 + 2.5 * k
            e = float(line(t))
            add([(s * (t - 4), e + 26, .004), (s * (t - 1), e + 12, .006), (s * t, e - 2, .002)], 8, .0125, .0036)
        for k in range(10):                                        # locks that fall behind the ear and flick out by the jaw
            t = 127 + 3 * k
            e = -48 - 24 * r.random()
            add([(s * (t - 14), 34, .012), (s * t, 12, .018), (s * (t + 2), -14, .020), (s * (t - 3), e * .7, .021), (s * (t - 12), e, .030)], 20, r.uniform(.0100, .0160), .0056, .008, 1.4)
        add([(s * 26, 44, .004), (s * 38, 48, .020), (s * 52, 36, .022), (s * 60, 14, .016), (s * 60, -8, .013), (s * 64, -18, .016)], 15, .0040, .0026)
        add([(s * 34, 42, .004), (s * 46, 44, .020), (s * 60, 28, .020), (s * 68, 6, .014), (s * 70, -10, .016)], 14, .0048, .0028)
    return [R.scalp(line, R.material("pelo-raiz", 0x3a2920, .9), .004), hair("pelo", L, 0x5a4134, .70, 3, 3.0, 2.6)]
