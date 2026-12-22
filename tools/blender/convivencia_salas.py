# The rooms of «SAB-005 — Centro de Convivencia», the INTERIOR scene (Berón 2026-12-21: «son mundos aparte»): every room is
# built standalone, after its sheet S04-R01 … S07-R02 (docs/design/referencias/convivencia/), with a painted savanna
# outside its windows instead of the real tree. All the rooms share one shell (the sheets' «estructura»): an oval floor
# with a short neck to the door on the right (+x), living Y-posts with moss, arched windows with tracery, arched niches,
# a thick rim beam with joinery blocks, gold light lines, a plank floor with an eight-petal inlay and a translucent
# eight-petal flower ceiling. Each room then furnishes it.
#
#   python3 tools/blender/convivencia_salas.py -- vistas <out dir> [S04-R01,...] [iso,planta,techo,suelo,estructura,frontal,posterior,izquierda,derecha]
#   python3 tools/blender/convivencia_salas.py -- exportar public/modelos [S04-R01,...]
#
# exportar: each room its own scene for the game (src/modules/lengai/domain/salas-interiores.ts), the room with its ceiling
# and clear glass in its windows, the painted savanna round it (residencias_salas.sabana) → convivencia-<sala>.glb.gz.
#
# Room frame: metres, 0 the middle of the oval, x towards the door, y towards the back wall (the sheets' plan, top).
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mobiliario_escuela import *

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs", "design", "referencias", "convivencia")
G = math.radians
TILE.setdefault(COLOR, 1.0)

# ── The shell's measures (read off the «Planta» and «Pared» panels: the oval is ~1.5 times as long as it is wide) ─────
A, B = 6.1, 4.1      # the oval's half-length and half-width
H = 3.5              # the walls up to the rim beam
SUPER = 2.4          # the oval is a superellipse: flatter sides than an ellipse (the sheets' «Planta» and «Suelo»)
GROSOR = 0.35        # wall thickness
HUEVO = 0.09         # how much wider the plan is at the windows' end than at its middle (and narrower at the door's)
CUELLO = (A + 1.8, 1.2)  # the door's neck: how far it reaches and its half-width
TECHO = 1.1          # the flower ceiling's rise over the rim

# The palette of the room sheets.
MIEL = (0.88, 0.66, 0.44)      # the honey wood of posts, frames and the rim
PARED = (0.5, 0.32, 0.19)    # the plank walls
TARIMA = (0.9, 0.72, 0.52)   # the floor planks
MUSGO_C = (0.48, 0.55, 0.22)  # the moss on the posts and the rim
ORO_L = (1.0, 0.72, 0.3)      # the glowing gold lines
LILA = (0.84, 0.82, 0.97)         # the ceiling's translucent petals, glowing cream from below
CIELO = (0.9, 0.95, 1.0)      # the pale sky in the windows
VENTANA = None  # the panes' (material, colour) if not the sheets' pale sky: the game's rooms see the savanna through glass

# The bays round the oval: (from, to) in degrees of the oval's parameter, and what fills them. 0° is the door.


def miel_tex():
    """Planed honey timber, pale and even (the room sheets' wood): a fine straight grain along v in soft bands, without
    knots or cracks."""
    n = TEX
    banda = pnoise(n, 26, 1.2, 1.2, 61)
    fina = pnoise(n, 150, 3, 1.0, 62)
    col = lerp(c255(186, 126, 72), c255(240, 190, 128), 0.5 + 0.5 * banda + 0.22 * fina)
    return np.clip(col, 0, 1), normal_de(0.1 * banda + 0.08 * fina, 2.0)


if "miel" not in DEF_MAT:
    DEF_MAT["miel"] = (miel_tex, 0.65, 0, 0, None)
    MATS.append("miel")
if "cielo" not in DEF_MAT:
    DEF_MAT["cielo"] = (None, 1.0, 0, 0.85, (0.94, 0.97, 1.0))  # the bright sky in the sheets' windows
    MATS.append("cielo")
TABLA, CIELO_M = MATS.index("miel"), MATS.index("cielo")
TILE[TABLA] = 1.3


def palo(m, pts, r, n=8, col=(1, 1, 1), cerrado=False):
    """A round timber along pts with its grain running along it (tubo's runs round)."""
    k = len(m.uv)
    tubo(m, pts, r, TABLA, n, cerrado=cerrado, col=col)
    for i in range(k, len(m.uv)):
        m.uv[i] = [(v_ * 0.6, u_) for u_, v_ in m.uv[i]]

NF = (292, 327)  # the front niche by the door; N1, N2, N3, F1, F2 and BAHIAS: set by bahias() for each room
CORTE = False    # the iso cut-away is being built: nothing tall against the low front wall


class MallaSala(Malla):
    """A room's mesh: what the furniture draws in plain honey tones gets the timber's grain, like the sheets' wood."""

    def add(self, vs, fs, mat, col=(1, 1, 1), uvs=None, **k):
        if mat == MADERA:  # the kit's dark hewn timber and walnut: the rooms' pale planed wood
            mat = TABLA
            col = (0.88, 0.76, 0.62) if max(col[:3]) < 0.7 else tuple(min(1.0, c * 1.02) for c in col[:3])
        if mat == COLOR and len(col) >= 3 and col[0] >= 0.45:
            r, g, b = col[:3]
            if 0.55 < g / r < 0.82 and 0.33 < b / r < 0.62 and r - b > 0.22:
                vv = [Vector(v) for v in vs]
                if max((max(v[i] for v in vv) - min(v[i] for v in vv)) for i in range(3)) > 0.35:
                    mat, col = TABLA, (min(1.0, r / 0.86), min(1.0, g / 0.66), min(1.0, b / 0.45))
        super().add(vs, fs, mat, col, uvs, **k)



def curva(a, b, c, n=8):
    """A quadratic Bézier from a to c pulled towards b."""
    return [a * (1 - f) ** 2 + b * 2 * f * (1 - f) + c * f * f for f in (i / n for i in range(n + 1))]


def E(t, s=1.0, z=0.0):
    """The point of the oval at parameter t (degrees), s = 1 its inner face (s < 1 inside)."""
    c, n = math.cos(G(t)), math.sin(G(t))
    x = A * s * math.copysign(abs(c) ** (2 / SUPER), c)
    return Vector((x, B * s * math.copysign(abs(n) ** (2 / SUPER), n) * ancho_en(x / s if s else 0.0), z))


def ancho_en(x):
    """The egg of the sheets' plans: the room is wider at the windows' end (x < 0) and narrower towards the door."""
    return 1 - HUEVO * max(-1.0, min(1.0, x / A))


def normal(t):
    d = E(t + 0.5) - E(t - 0.5)
    return Vector((d.y, -d.x, 0)).normalized()


def fuera_de(x, y, k=1.0):
    """Whether the plan point is outside the egg scaled by k."""
    return abs(x / A) ** SUPER + abs(y / (B * ancho_en(x))) ** SUPER > k


def extremos_en(y):
    """The room's west and east ends (x) along the line y; None outside it."""
    if fuera_de(0.0, y) and fuera_de(-A * 0.5, y):
        return None
    xm = 0.0 if not fuera_de(0.0, y) else -A * 0.5
    out = []
    for lado in (-1, 1):
        a, b = xm, lado * A
        for _ in range(26):
            c = (a + b) / 2
            a, b = (a, c) if fuera_de(c, y) else (c, b)
        out.append(a)
    return out


def dentro(t, d):
    """d metres inside the wall at t."""
    return E(t) - normal(t) * d


def hacia_centro(p):
    return math.atan2(-p.y, -p.x)


# ── The shell ────────────────────────────────────────────────────────────────────────────────────────────────────────

MAD_C = (0.97, 0.88, 0.76)     # the tint over the timber texture: the sheets' pale honey of posts, beams and frames
MAD_P = (0.74, 0.56, 0.4)    # the plank walls, a little darker
MAD_S = (1.0, 0.93, 0.8)      # the floor planks
ZV = 0.6                      # a window's sill
FONDO = 0.22                  # how far a niche sinks into the wall
RIM = 0.25                    # the cut-away front wall's height under its rim beam (the iso view)


def partir(t0, t1, fracs):
    """The parameters that split the wall from t0 to t1 at those fractions of its length."""
    ts = [t0 + (t1 - t0) * i / 200 for i in range(201)]
    acum = [0.0]
    for a, b in zip(ts, ts[1:]):
        acum.append(acum[-1] + (E(b) - E(a)).length)
    out = []
    for f in fracs:
        k = next(i for i, L in enumerate(acum) if L >= f * acum[-1] - 1e-9)
        out.append(round(ts[k], 1))
    return out


def bahias(nichos=2):
    """Sets a room's bays: the back niches between the door and the windows (2: a bigger one by the door and another;
    3: three alike; 1: a narrow one by the door and a very wide one; 4: a wide one by the door and a narrow), then three
    windows and the front wall. The cuts are fractions of the wall's length."""
    global BAHIAS, N1, N2, N3, NF, F1, F2
    cortes = [17] + partir(17, 95, {1: (0.3,), 2: (0.53,), 3: (0.34, 0.67), 4: (0.68,), 5: (0.17, 0.83), 6: (0.25, 0.76)}[nichos]) + [95]
    ns = list(zip(cortes, cortes[1:]))
    N1, N2, N3 = ns[0], ns[1], ns[-1]
    v = [95] + partir(95, 200, (1 / 3, 2 / 3)) + [200]
    f = [200] + partir(200, 343, (0.14, 0.36, 0.64, 0.86)) + [343]  # the front: three storage niches between plain ends
    F1, F2, NF = (f[1], f[2]), (f[2], f[3]), (f[3], f[4])
    BAHIAS = ([(-17, 17, "puerta")] + [(a, b, "nicho") for a, b in ns] + [(a, b, "ventana") for a, b in zip(v, v[1:])]
              + [(a, b, "nicho" if (a, b) in (F1, F2, NF) else "muro") for a, b in zip(f, f[1:])])


def hueco(tipo, u):
    """The opening of a bay at u (0..1 across it): (from z, to z) or None where the wall is whole."""
    if tipo == "ventana":
        m0, zb, zs, za = 0.04, ZV, 1.5, 3.2
    elif tipo == "puerta":
        m0, zb, zs, za = 0.1, 0.0, 2.0, 2.95
    elif tipo == "nicho":
        m0, zb, zs, za = 0.06, 0.0, 1.45, 3.2
    else:
        return None
    if u < m0 or u > 1 - m0:
        return None
    x = (u - m0) / (1 - 2 * m0) * 2 - 1
    return zb, zs + (za - zs) * math.sqrt(max(0.0, 1 - x * x))


nicho = lambda u: hueco("nicho", u)


def swoop(t):
    """The cut-away's sweep by the door (the sheets' iso): the wall's top falls from the rim, over the door's post, to the
    low front rim in a quarter arch."""
    t = (t + 180) % 360 - 180
    f = min(1.0, max(0.0, (17 - t) / 34))
    return RIM + (H - RIM) * math.sqrt(max(0.0, 1 - f * f))


def muro(m, t0, t1, tipo, alto, fuera=False):
    """One bay of the plank wall: upright planks, its opening cut out, a niche sunk into it; alto: its height, or a
    function of t (the swoop by the door)."""
    n = 24
    L = (E(t1) - E(t0)).length
    az = alto if callable(alto) else (lambda t: alto)
    hs = [hueco(tipo, (i + 0.5) / n) for i in range(n)]
    hs = [h if h and min(az(t0 + (t1 - t0) * i / n), az(t0 + (t1 - t0) * (i + 1) / n)) > h[1] + 0.12 else None for i, h in enumerate(hs)]
    for i in range(n):
        ua, ub = i / n, (i + 1) / n
        ta, tb = t0 + (t1 - t0) * ua, t0 + (t1 - t0) * ub
        ha, hb = az(ta), az(tb)
        col = m.var(MAD_P, 0.07) if (i // 2) % 2 else m.var(MAD_P, 0.03)
        a0, b0 = E(ta), E(tb)
        oa, ob = normal(ta) * GROSOR, normal(tb) * GROSOR
        h = hs[i]
        if h:
            za, zb = (hueco(tipo, ua) or h)[1], (hueco(tipo, ub) or h)[1]
            if h[0] > 0.01:  # under the sill
                m.add([a0, b0, b0 + Z * h[0], a0 + Z * h[0]], [(0, 1, 2, 3)], TABLA, col, fija=True)
                m.add([a0 + Z * h[0], b0 + Z * h[0], b0 + ob + Z * h[0], a0 + oa + Z * h[0]], [(0, 1, 2, 3)], TABLA, MAD_C, fija=True)
            m.add([a0 + Z * za, b0 + Z * zb, b0 + Z * hb, a0 + Z * ha], [(0, 1, 2, 3)], TABLA, col, fija=True)
            if tipo == "nicho":  # its back, sunk; its soffit
                fa, fb = normal(ta) * FONDO, normal(tb) * FONDO
                m.add([a0 + fa, b0 + fb, b0 + fb + Z * zb, a0 + fa + Z * za], [(0, 1, 2, 3)], TABLA, tuple(c * 0.94 for c in col), fija=True)
                m.add([a0 + Z * za, a0 + fa + Z * za, b0 + fb + Z * zb, b0 + Z * zb], [(0, 1, 2, 3)], TABLA, MAD_P, fija=True)
            else:
                m.add([a0 + Z * za, a0 + oa + Z * za, b0 + ob + Z * zb, b0 + Z * zb], [(0, 1, 2, 3)], TABLA, MAD_C, fija=True)
            for borde, q, o, zq in ((i == 0 or not hs[i - 1], a0, normal(ta), za), (i == n - 1 or not hs[i + 1], b0, normal(tb), zb)):  # the jambs
                if borde:
                    f = o * (FONDO if tipo == "nicho" else GROSOR)
                    m.add([q + Z * h[0], q + f + Z * h[0], q + f + Z * zq, q + Z * zq], [(0, 1, 2, 3)], TABLA, MAD_P, fija=True)
        else:
            m.add([a0, b0, b0 + Z * hb, a0 + Z * ha], [(0, 1, 2, 3)], TABLA, col, fija=True)
        if h and tipo != "nicho":  # outside, open at a window or the door
            if h[0] > 0.01:
                m.add([b0 + ob, a0 + oa, a0 + oa + Z * h[0], b0 + ob + Z * h[0]], [(0, 1, 2, 3)], TABLA, m.var(MAD_P, 0.05), fija=True)
            m.add([b0 + ob + Z * zb, a0 + oa + Z * za, a0 + oa + Z * ha, b0 + ob + Z * hb], [(0, 1, 2, 3)], TABLA, m.var(MAD_P, 0.05), fija=True)
        else:
            m.add([b0 + ob, a0 + oa, a0 + oa + Z * ha, b0 + ob + Z * hb], [(0, 1, 2, 3)], TABLA, m.var(MAD_P, 0.05), fija=True)
        m.add([a0 + Z * ha, b0 + Z * hb, b0 + ob + Z * hb, a0 + oa + Z * ha], [(0, 1, 2, 3)], TABLA, MAD_C, fija=True)  # its top
        if i % 2 == 0 and not h:  # the seam between planks
            q0, q1 = E(ta, 0.9985), E(ta, 0.9985) + Z * ha
            d = (b0 - a0) * 0.05
            m.add([q0, q0 + d, q1 + d, q1], [(0, 1, 2, 3)], COLOR, (0.42, 0.27, 0.15), fija=True)


def perfil(tipo, t0, t1, d, e=0.0, zmin=0.0):
    """An opening's outline (left foot, up the arch, right foot) d metres inside the wall's face, drawn e metres inside
    the opening itself (its glowing band)."""
    L = (E(t1) - E(t0)).length
    pts = []
    for i in range(49):
        u = i / 48
        h = hueco(tipo, u)
        if h:
            pts.append((u * L, h[1], h[0]))
    if not pts:
        return []
    z0 = max(zmin, pts[0][2])
    pl = [(pts[0][0], z0)] + [(s, z) for s, z, _ in pts] + [(pts[-1][0], z0)]
    if e:
        cx = (pl[0][0] + pl[-1][0]) / 2
        cz = z0 + 0.2
        out = []
        for s, z in pl:
            ds, dz = cx - s, max(cz, min(z, 2.3)) - z
            k = math.hypot(ds, dz) or 1
            out.append((s + ds / k * e, z + dz / k * e))
        out[0], out[-1] = (out[0][0], z0 + e * 0.2), (out[-1][0], z0 + e * 0.2)
        pl = out
    return [dentro(t0 + (t1 - t0) * s / L, d) + Z * z for s, z in pl]


def marco_arco(m, tipo, t0, t1):
    """The honey frame round an opening or niche, its glowing gold band, and a window's tracery and sky."""
    pts = perfil(tipo, t0, t1, 0.0)
    if not pts:
        return
    palo(m, pts, (lambda f: 0.12 + 0.07 * abs(2 * f - 1) ** 3) if tipo == "ventana" else (lambda f: 0.17 + 0.07 * abs(2 * f - 1) ** 3), 8, m.var(MAD_C, 0.04))
    if tipo == "nicho":
        tubo(m, perfil(tipo, t0, t1, -0.05, 0.27, 0.05), 0.07, LUZ, 6, col=(1.0, 0.62, 0.16))
        tubo(m, perfil(tipo, t0, t1, -0.13, 0.34, 0.05), 0.13, COLOR, 6, col=(1.0, 0.74, 0.38))
    elif tipo == "puerta":
        tubo(m, perfil(tipo, t0, t1, -0.1, 0.25, 0.05), 0.05, LUZ, 6, col=ORO_L)
        tubo(m, perfil(tipo, t0, t1, -GROSOR - 0.04, -0.2, 0.05), 0.06, LUZ, 6, col=ORO_L)
        palo(m, perfil(tipo, t0, t1, -GROSOR, 0.0), 0.14, 8, m.var(MAD_C, 0.04))
        palo(m, perfil(tipo, t0, t1, -GROSOR * 0.5, 0.2), 0.11, 8, m.var(MAD_C, 0.04))  # the nested arch inside the door's depth
    if tipo != "ventana":
        return
    W = lambda u, z, d=-0.12: dentro(t0 + (t1 - t0) * u, d) + Z * z
    zb = ZV
    lado = (W(0.62, 3.0) - W(0.38, 3.0)).normalized()
    palo(m, [W(0.04, zb), W(0.96, zb)], 0.09, 6, MAD_C)  # the sill
    palo(m, [W(0.5, zb), W(0.5, 2.4)], 0.065, 6, MAD_C)  # the mullion
    for a, b in ((0.04, 0.5), (0.5, 0.96)):  # the two lights' arches
        palo(m, [W(a + (b - a) * (0.5 - 0.5 * math.cos(math.pi * k / 14)), 1.5 + 0.8 * math.sin(math.pi * k / 14)) for k in range(15)], 0.055, 6, MAD_C)
    for u, z, r in ((0.5, 2.76, 0.36), (0.27, 2.62, 0.2), (0.73, 2.62, 0.2)):  # the circles over them
        c = W(u, z)
        palo(m, [c + lado * r * math.cos(TAU * k / 18) + Z * r * math.sin(TAU * k / 18) for k in range(18)], 0.045, 6, MAD_C, cerrado=True)
    tubo(m, perfil("ventana", t0, t1, 0.05, -0.0, 0.0)[:1] + [dentro(t0 + (t1 - t0) * u, 0.06) + Z * 0.12 for u in (0.1, 0.3, 0.5, 0.7, 0.9)], 0.035, LUZ, 4, col=ORO_L)  # the light along the wall's foot
    n = 14  # the sky beyond the glass
    for i in range(n):
        ua, ub = 0.05 + 0.9 * i / n, 0.05 + 0.9 * (i + 1) / n
        ha, hb = hueco(tipo, ua + 1e-3) or (zb, 1.9), hueco(tipo, ub - 1e-3) or (zb, 1.9)
        pa, pb = E(t0 + (t1 - t0) * ua) + normal(t0) * (GROSOR * 0.6), E(t0 + (t1 - t0) * ub) + normal(t0) * (GROSOR * 0.6)
        m.add([pa + Z * zb, pb + Z * zb, pb + Z * hb[1], pa + Z * ha[1]], [(0, 1, 2, 3)], *(VENTANA or (CIELO_M, (1, 1, 1))), fija=True)


def musgo_en(m, eje, r, n, ancho=(0.5, 1.1), largo=(0.5, 1.3), hacia=None):
    """Moss on a round timber: n patches hugging it (eje: its centre line as points; r: its radius or r(f)); hacia: the
    side they favour."""
    eje = [Vector(p) for p in eje]
    acum = [0.0]
    for a, b in zip(eje, eje[1:]):
        acum.append(acum[-1] + (b - a).length)
    if acum[-1] < 0.3:
        return

    def en(s):
        s = min(max(s, 0.0), acum[-1] - 1e-6)
        i = max(k for k in range(len(acum) - 1) if acum[k] <= s)
        f = (s - acum[i]) / max(1e-6, acum[i + 1] - acum[i])
        return eje[i].lerp(eje[i + 1], f), (eje[i + 1] - eje[i]).normalized(), s / acum[-1]

    for _ in range(n):
        s0 = m.rng.uniform(0, acum[-1])
        lg = min(m.rng.uniform(*largo), acum[-1])
        a0 = m.rng.uniform(0, TAU) if hacia is None else math.atan2(hacia.y, hacia.x) + m.rng.uniform(-1.2, 1.2)
        an = m.rng.uniform(*ancho)
        k = 6
        filas = []
        for j in range(k + 1):
            p, d, f = en(s0 + lg * (j / k - 0.5))
            u = d.cross(Z) if abs(d.z) < 0.95 else Vector((1, 0, 0))
            u.normalize()
            v = d.cross(u)
            rr = (r(f) if callable(r) else r) + 0.012
            w = an * math.sin(math.pi * (j + 0.35) / (k + 0.7)) ** 0.7 + 0.08 * math.sin(j * 2.3 + s0 * 9)
            if abs(d.z) > 0.95:
                base = lambda a: Vector((math.cos(a), math.sin(a), 0))
            else:
                base = lambda a, u=u, v=v: u * math.cos(a) + v * math.sin(a)
            filas.append([p + base(a0 + w * (i / 4 - 0.5) * 2) * rr for i in range(5)])
        col = m.var(MUSGO_C, 0.2)
        for fa, fb in zip(filas, filas[1:]):
            for i in range(4):
                m.add([fa[i], fa[i + 1], fb[i + 1], fb[i]], [(0, 1, 2, 3)], COLOR, col, fija=True, liso=True)


def musgo_plano(m, c, a_lo_largo, hacia, largo=0.55, ancho=0.32):
    """A moss patch on a beam's top, spilling over its edge towards `hacia`."""
    u, v = a_lo_largo.normalized(), hacia.normalized()
    n = 9
    borde = [(math.cos(TAU * i / n) * largo / 2 * m.rng.uniform(0.7, 1.15), math.sin(TAU * i / n) * ancho / 2 * m.rng.uniform(0.7, 1.15)) for i in range(n)]
    col = m.var(MUSGO_C, 0.14)
    pts = []
    for x, y in borde:
        y += 0.18
        cae = max(0.0, y - 0.33)  # past the edge: down the beam's face
        pts.append(c + u * x + v * min(y, 0.335) - Z * cae * 1.4)
    m.add([c + v * 0.18] + pts, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], COLOR, col, fija=True, liso=True)


def poste(m, t, alto, bajo=False):
    """A living Y-post at the boundary t: a mossy trunk rising from its leg under the floor and forking under the rim
    into two short arms round a dark void (the sheets' Y); bajo: cut to the low front rim (the iso view)."""
    p = E(t) + normal(t) * 0.06
    lado = Vector((-normal(t).y, normal(t).x, 0))
    if not bajo:
        eje = [p + Z * z + lado * (0.04 * math.sin(z * 1.7 + t)) for z in (-0.2, 0.6, 1.4, 2.1, alto - 0.9)]
        rr = lambda f: 0.26 + 0.16 * (1 - f) ** 3 + 0.1 * f ** 4  # a trunk: broad at its foot, flaring again under the fork
        palo(m, eje, rr, 10, m.var(MAD_C, 0.04))
        musgo_en(m, eje, rr, 6, hacia=-normal(t))
        if alto > H - 0.3:  # the void between the two arches and the rim, open to the sky
            f = -normal(t) * 0.075
            m.add([p + Z * (alto - 0.72) + f, p + lado * 0.62 + Z * (alto - 0.03) + f, p - lado * 0.62 + Z * (alto - 0.03) + f], [(0, 1, 2)], CIELO_M, (1, 1, 1), fija=True)
            for s in (-1, 1):
                brazo = [p + Z * (alto - 0.95), p + lado * s * 0.34 + Z * (alto - 0.42), p + lado * s * 0.78 + Z * (alto + 0.02)]
                palo(m, brazo, lambda f: 0.2 - 0.05 * f, 6, m.var(MAD_C, 0.04))
        tubo(m, [p - normal(t) * 0.4 + Z * 0.25, p - normal(t) * 0.3 + Z * 0.9], 0.04, LUZ, 4, col=(1.0, 0.62, 0.16))  # the lamp at its foot
    # under the floor: the leg and its two arched roots holding the slab (the sheets' feet)
    if SIN_PATAS:
        return
    pie = E(t) + normal(t) * 0.2
    leg = [pie - Z * 0.15, pie - Z * 0.6, pie - Z * 1.05]
    rl = lambda f: 0.34 - 0.07 * f
    palo(m, leg, rl, 10, m.var(MAD_C, 0.05))
    musgo_en(m, leg, rl, 3, hacia=normal(t))
    for s in (-1, 1):
        raiz = curva(pie + lado * s * 2.3 - Z * 0.3, pie + lado * s * 0.7 - Z * 0.36, pie - Z * 0.9)
        rz = lambda f: 0.15 + 0.15 * f
        palo(m, raiz, rz, 8, m.var(MAD_C, 0.05))
        musgo_en(m, raiz, rz, 2, hacia=normal(t))


def viga_borde(m, alto, tramos=((-17 + 34, 343),), bloques=True):
    """The thick rim beam on top of the walls in the given runs of t (alto: its foot, or a function of t), in lengths
    with their joints, joinery blocks over the posts and moss along it."""
    az = alto if callable(alto) else (lambda t: alto)
    for a0, a1 in tramos:
        n = max(2, round((a1 - a0) / (4 if callable(alto) else 9)))
        for i in range(n):
            ta, tb = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
            pa, pb = E(ta) + normal(ta) * GROSOR / 2 + Z * (az(ta) + 0.18), E(tb) + normal(tb) * GROSOR / 2 + Z * (az(tb) + 0.18)
            viga(m, pa, pb, 0.62, 0.36, mat=TABLA, col=m.var(MAD_C, 0.025), testa=False)
            if m.rng.random() < 0.55:
                musgo_plano(m, pa.lerp(pb, m.rng.uniform(0.3, 0.7)) + Z * 0.185, (pb - pa).normalized(), -normal((ta + tb) / 2))
        if not bloques:
            continue
        for t0, t1, _ in BAHIAS:
            if (a0 - 0.5 <= t0 <= a1 + 0.5 or a0 - 0.5 <= t0 - 360 <= a1 + 0.5) and not (a1 > 360 and t0 == 17):
                c = E(t0) + normal(t0) * GROSOR / 2 + Z * (az(t0) + 0.18)
                with m.con(giro(math.atan2(normal(t0).y, normal(t0).x), c)):
                    caja(m, (0, 0, 0), (0.7, 0.7, 0.42), TABLA, m.var(MAD_C, 0.03))
                    for s in (-1, 1):
                        caja(m, (s * 0.355, 0, 0), (0.02, 0.13, 0.13), COLOR, (0.5, 0.33, 0.18), bisel=0.02)


def cuello(m, alto, corte=False, solo_suelo=False):
    """The door's neck: two short walls and their beams out to the landing, flaring at the end (corte: the near one low)."""
    x0 = E(17).x
    for s in (-1, 1):
        if corte:
            break
        y = s * CUELLO[1]
        pts = [Vector((x0, s * E(17).y, 0)), Vector((x0 + 0.6, y, 0)), Vector((CUELLO[0] - 0.6, y, 0)), Vector((CUELLO[0], y + s * 0.8, 0))]
        for a, b in zip(pts, pts[1:]):
            if solo_suelo:
                break
            n_ = Vector((0, s, 0)) * GROSOR
            m.add([a, b, b + Z * alto, a + Z * alto][:: -s], [(0, 1, 2, 3)], TABLA, m.var(MAD_P, 0.04), fija=True)
            m.add([a + n_, b + n_, b + n_ + Z * alto, a + n_ + Z * alto][:: s], [(0, 1, 2, 3)], TABLA, m.var(MAD_P, 0.04), fija=True)
            viga(m, a + n_ / 2 + Z * (alto + 0.24), b + n_ / 2 + Z * (alto + 0.24), 0.66, 0.48, mat=TABLA, col=m.var(MAD_C, 0.05), testa=False)
        # the shoulder: the sheets' plans sweep from the oval into the neck in a concave curve (wall, rim and floor)
        t_h = 38 * s
        S, T = E(t_h) + normal(t_h) * GROSOR * 0.6, Vector((x0 + 1.7, y + s * GROSOR * 0.5, 0))
        hombro = curva(S, Vector((S.x + 0.55, T.y + s * 0.12, 0)), T, 8)
        for i, (a, b) in enumerate(zip(hombro, hombro[1:])):
            oa, ob = (E(t_h + (17 * s - t_h) * k / 8) + normal(t_h + (17 * s - t_h) * k / 8) * GROSOR * 0.5 for k in (i, i + 1))
            m.add([a, b, ob, oa][:: s], [(0, 1, 2, 3)], TABLA, m.var(MAD_S, 0.04), fija=True)
            if solo_suelo:
                continue
            m.add([a - Z * 0.3, b - Z * 0.3, b + Z * alto, a + Z * alto][:: -s], [(0, 1, 2, 3)], TABLA, m.var(MAD_P, 0.04), fija=True)
            m.add([a + Z * alto, b + Z * alto, ob + Z * alto, oa + Z * alto][:: s], [(0, 1, 2, 3)], TABLA, MAD_C, fija=True)
            viga(m, a + Z * (alto + 0.2), b + Z * (alto + 0.2), 0.5, 0.4, mat=TABLA, col=m.var(MAD_C, 0.04), testa=False)
        if solo_suelo:
            continue
        tubo(m, [pts[-1] + Z * -0.2, pts[-1] + Z * alto], 0.3 if alto > 1 else 0.2, TABLA, 10, col=MAD_C, paso=1.0)
        caja(m, pts[-1] + Z * (alto + 0.24), (0.82, 0.82, 0.62), TABLA, MAD_C)


def suelo(m, flor=(2.0, True), cuello_=True):
    """The plank floor (oval + neck): boards along the room in honey tones, its slab's edge, a lit skirting line and
    the flower inlay."""
    n = 96
    for i in range(n):  # the slab's edge and underside
        ta, tb = 360 * i / n, 360 * (i + 1) / n
        a, b = E(ta), E(tb)
        oa, ob = a + normal(ta) * (GROSOR + 0.08), b + normal(tb) * (GROSOR + 0.08)
        m.add([a, oa, ob, b], [(0, 1, 2, 3)], TABLA, MAD_C, fija=True)
        m.add([oa, oa - Z * 0.3, ob - Z * 0.3, ob], [(0, 1, 2, 3)], TABLA, m.var(MAD_C, 0.04), fija=True)
        m.add([Vector((0, 0, -0.3)), oa - Z * 0.3, ob - Z * 0.3], [(0, 1, 2)], COLOR, (0.55, 0.38, 0.24), fija=True)
    w = 0.25
    Bm = B * (1 + HUEVO)
    y = -Bm
    k = 0
    while y < Bm - 1e-6:  # the boards, each a strip along x in lengths
        y1 = min(Bm, y + w)
        ym = (y + y1) / 2
        ext = extremos_en(ym)
        if not ext:
            y, k = y1, k + 1
            continue
        x1, x2 = -ext[0], ext[1]
        x2 = (CUELLO[0] if cuello_ else A + 0.45) if abs(ym) < CUELLO[1] else x2
        x = -x1
        corte = -x1 + m.rng.uniform(0.6, 2.4)
        while x < x2 - 1e-6:
            xb = min(x2, corte)
            col = m.var(tuple(c * f for c, f in zip(MAD_S, (1.0, 0.86, 0.72))) if JARDIN else MAD_S, 0.045)  # the gardens' decks are orange (S07)
            u0 = m.rng.uniform(0, 3)
            m.add([(x, y, 0.002), (xb, y, 0.002), (xb, y1, 0.002), (x, y1, 0.002)], [(0, 1, 2, 3)], TABLA, col,
                  [[(y * 0.9 + k * 0.37, x / 1.6 + u0), (y * 0.9 + k * 0.37, xb / 1.6 + u0), (y1 * 0.9 + k * 0.37, xb / 1.6 + u0), (y1 * 0.9 + k * 0.37, x / 1.6 + u0)]], fija=True)
            if xb < x2 - 1e-6:
                m.add([(xb - 0.008, y, 0.004), (xb + 0.008, y, 0.004), (xb + 0.008, y1, 0.004), (xb - 0.008, y1, 0.004)], [(0, 1, 2, 3)], COLOR, (0.6, 0.43, 0.27), fija=True)
            x, corte = xb, xb + m.rng.uniform(2.0, 3.4)
        m.add([(-x1, y - 0.007, 0.004), (x2, y - 0.007, 0.004), (x2, y + 0.007, 0.004), (-x1, y + 0.007, 0.004)], [(0, 1, 2, 3)], COLOR, (0.6, 0.43, 0.27), fija=True)
        y, k = y1, k + 1
    if JARDIN:  # the deck's honey kerb with its blocks (S07 «suelo»)
        tubo(m, [E(t, 0.985, 0.05) for t in range(17, 344, 3)], 0.12, COLOR, 6, col=(1.0, 0.8, 0.5))
        for t in range(40, 340, 40):
            p = E(t, 0.985, 0.08)
            caja(m, p, (0.44, 0.44, 0.22), COLOR, (1.0, 0.72, 0.34), M=giro(hacia_centro(p), p) @ Matrix.Translation(-p))
    flor_suelo(m, *(flor if isinstance(flor, tuple) else (flor, True)))


def petalos(r0, r1, ancho, n=8, giro_=0.0, k=10, punta=True):
    """The outlines of n petals from r0 to r1 round the origin (plan points)."""
    out = []
    for j in range(n):
        f = giro_ + TAU * j / n
        d, l = Vector((math.cos(f), math.sin(f), 0)), Vector((-math.sin(f), math.cos(f), 0))
        w = (lambda i: ancho * math.sin(math.pi * (i / k) ** 0.8) * (1 - 0.35 * i / k)) if punta else (lambda i: ancho * min(1.0, 1.6 * i / k) * math.sin(math.pi * i / k) ** 0.5)
        lado = [d * (r0 + (r1 - r0) * i / k) + l * w(i) for i in range(k + 1)]
        otro = [d * (r0 + (r1 - r0) * i / k) - l * w(i) for i in range(k + 1)]
        out.append(lado + otro[::-1][1:])
    return out


def flor_suelo(m, r=2.0, lleno=True, c=(0, 0)):
    """The eight-petal inlay in the middle of the floor: a pale disc, paler lilac-grey petals, fine gold lines
    (lleno False: only the lines, over the boards)."""
    c = Vector((*c, 0.008))
    if lleno:
        torno(m, c - Z * 0.002, [(0.01, 0), (r + 0.15, 0), (r + 0.15, 0.002)], 48, COLOR, (0.9, 0.69, 0.45))
    if JARDIN:  # the gardens' sheets: eight pointed petals in gold lines, no ring
        for pet in petalos(0.1, r, r * 0.24, k=14):
            tubo(m, [c + Z * 0.006 + p for p in pet], 0.02, LUZ, 4, col=ORO_L, cerrado=True)
        for pet in petalos(0.1, r * 0.62, r * 0.17, giro_=math.pi / 8, k=14):  # the second, inner layer
            tubo(m, [c + Z * 0.006 + p for p in pet], 0.016, LUZ, 4, col=ORO_L, cerrado=True)
        return
    for pet in petalos(0.2, r, r * 0.17) if lleno else petalos(0.1, r, r * 0.3, k=14, punta=False):
        if lleno:
            m.add([c + Z * 0.004 + p for p in pet], [tuple(range(len(pet)))], COLOR, (0.93, 0.77, 0.58), fija=True)
        tubo(m, [c + Z * 0.006 + p for p in pet], 0.012, LUZ, 4, col=ORO_L, cerrado=True)
    tubo(m, [c + polar(r + 0.12, TAU * i / 48) for i in range(48)], 0.016, LUZ, 4, cerrado=True, col=ORO_L)
    tubo(m, [c + polar(r + 0.02, TAU * i / 48) for i in range(48)], 0.008, LUZ, 4, cerrado=True, col=ORO_L)
    tubo(m, [c + polar(0.2, TAU * i / 16) for i in range(16)], 0.014, LUZ, 4, cerrado=True, col=ORO_L)


def techo(m, alto, abierto=False):
    """The flower ceiling: a shallow dome of eight translucent petals with honey ribs and gold lines (S04 «Techo»)."""
    zc = lambda x, y: alto + 0.5 + TECHO * max(0.0, 1 - abs(x / A) ** SUPER - abs(y / (B * ancho_en(x))) ** SUPER)
    sobre0 = lambda p, d=0.0: Vector((p.x, p.y, zc(p.x, p.y) - d))
    sobre = lambda p, d=0.0: sobre0(Vector((p.x, p.y * ancho_en(p.x), 0)), d)  # a point of the plain oval, carried to the egg
    nr, na = 10, 64
    for i in range(nr):
        for j in range(na):
            ps = []
            for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                s, t = a / nr, 360 * b / na
                ps.append(sobre0(E(t, s)))
            if not abierto:
                m.add(ps[::-1], [(0, 1, 2, 3)], COLOR, tuple(c0 + (c1 - c0) * min(1.0, (i + 0.5) / nr * 1.2) for c0, c1 in zip((1.0, 0.82, 0.6), TECHO_BORDE)), fija=True)
    def petalo(j, k=22):
        """A broad petal of the unit disc: it fills its eighth up to 0.72 of the radius and rounds off at the rim."""
        f = TAU * j / 8
        d, l = Vector((math.cos(f), math.sin(f), 0)), Vector((-math.sin(f), math.cos(f), 0))
        r = lambda u: 0.1 + 0.87 * u
        w = lambda u: 0.9 * math.tan(math.pi / 8) * (r(u) if u < 0.72 else r(0.72) * math.sqrt(max(0.0, 1 - ((u - 0.72) / 0.28) ** 2)))
        lado = [d * r(i / k) + l * w(i / k) for i in range(k + 1)]
        return lado + [d * r(i / k) - l * w(i / k) for i in range(k - 1, -1, -1)]

    for j, pet in enumerate(petalo(j) for j in range(8)):  # petals on the unit disc, stretched to the oval
        pts = [sobre(Vector((p.x * A, p.y * B, 0)), 0.05) for p in pet]
        palo(m, pts, (lambda f: 0.1 + 0.1 * math.sin(math.pi * f) ** 4), 6, m.var((1.0, 0.86, 0.6), 0.04), cerrado=True)
        if not abierto:
            musgo_en(m, pts[len(pts) // 2 - 3:len(pts) // 2 + 3], 0.17, 2)
            for sg in (-1, 1):  # the petal's side veins
                f0 = TAU * j / 8
                tubo(m, [sobre(Vector((math.cos(f0 + sg * 0.13 * math.sin(math.pi * r)) * A * r, math.sin(f0 + sg * 0.13 * math.sin(math.pi * r)) * B * r, 0)), 0.06) for r in (0.2, 0.4, 0.6, 0.8, 0.93)], 0.012, LUZ, 3, col=ORO_L)
        tubo(m, [sobre(Vector((p.x * A * 0.93, p.y * B * 0.93, 0)), 0.12) for p in pet], 0.022, LUZ, 4, cerrado=True, col=ORO_L)
        f = TAU * j / 8
        tubo(m, [sobre(Vector((math.cos(f) * A * r, math.sin(f) * B * r, 0)), 0.06) for r in (0.15, 0.5, 0.85)], 0.018, LUZ, 3, col=ORO_L)
        if abierto:
            for q in pts[::2]:
                for _ in range(2):
                    ramo(m, q + Z * 0.12 + Vector((m.rng.uniform(-0.25, 0.25), m.rng.uniform(-0.25, 0.25), 0)), (m.rng.uniform(-0.3, 0.3), m.rng.uniform(-0.3, 0.3), 1), 0.55, mat=FOLLAJE, col=m.var((0.8, 1.0, 0.5), 0.1))
                if m.rng.random() < 0.12:
                    ramo(m, q - Z * 0.2, (m.rng.uniform(-1, 1), 0.3, -1), 0.4, mat=GLICINA, col=(0.85, 0.7, 1.0))
    tubo(m, [sobre(Vector((0.55 * math.cos(TAU * i / 16), 0.55 * math.sin(TAU * i / 16), 0)), 0.06) for i in range(16)], 0.08, COLOR, 6, cerrado=True, col=MIEL)
    bola(m, sobre(Vector((0, 0, 0)), 0.15), 0.35, 12, 6, mat=LUZ, col=ORO_L)
    # the ring of the rim under the dome
    palo(m, [E(t, 0.97, alto + 0.5) for t in range(0, 360, 5)], 0.16 if abierto else 0.3, 6, MAD_C, cerrado=True)
    if abierto:
        for t in range(0, 360, 6):
            ramo(m, E(t, 0.97, alto + 0.68), (m.rng.uniform(-0.3, 0.3), m.rng.uniform(-0.3, 0.3), 1), 0.55, mat=FOLLAJE, col=m.var((0.8, 1.0, 0.5), 0.1))
        for t in range(0, 360, 45):
            caja(m, E(t + 22, 0.97, alto + 0.5), (0.5, 0.5, 0.4), TABLA, MAD_C)
    if not abierto:
        tubo(m, [E(t, 0.91, alto + 0.42) for t in range(0, 360, 5)], 0.05, LUZ, 4, cerrado=True, col=ORO_L)
        x0, x1, y = E(17).x - 0.3, CUELLO[0] - 0.3, CUELLO[1] + GROSOR * 0.5  # the neck's own strip of membrane
        m.add([Vector((x0, -y, alto + 0.46)), Vector((x0, y, alto + 0.46)), Vector((x1, y, alto + 0.46)), Vector((x1, -y, alto + 0.46))], [(0, 1, 2, 3)], COLOR, TECHO_BORDE, fija=True)
        viga(m, Vector((x1, -y, alto + 0.24)), Vector((x1, y, alto + 0.24)), 0.5, 0.48, mat=TABLA, col=MAD_C, testa=False)
        for t in range(0, 360, 30):
            musgo_en(m, [E(t + k, 0.97, alto + 0.5) for k in (0, 6, 12)], 0.3, 1, hacia=Vector((0, 0, -1)))


TECHO_BORDE = (0.97, 0.9, 0.86)  # the ceiling membrane at the rim (its middle glows peach)
SIN_PATAS = False  # a wall view is being built: nothing under the floor
VISTA_ISO = Vector((-0.17, -1.0, 0.6)).normalized()  # from the front, a little to the windows' side and from above


def cerca(t):
    """Whether the wall at t faces the iso camera (the cut-away lowers it to the front rim)."""
    return normal(t).y < -0.3


def cascara(m, corte=False, con_techo=True, solo=None):
    """The shared room shell. corte: the iso view's cut-away (the near walls down to the low rim, sweeping up to the
    door's post); solo: only its «techo», «suelo» or «estructura» (the sheets' panels)."""
    if solo == "techo":
        techo(m, H)
        viga_borde(m, H)
        cuello(m, H)
        return
    if solo == "suelo":
        suelo(m, FLOR_R)
        cuello(m, H, solo_suelo=True)
        return
    armazon = solo == "estructura"
    if not armazon:
        suelo(m, FLOR_R, cuello_=not corte)
    bajo = lambda t0: corte and 200 <= t0  # the front wall, down to its rim in the cut-away
    barrido = lambda t0: corte and t0 < 17  # the door's end, under the swoop
    for t0, t1, tipo in BAHIAS:
        if not armazon:
            muro(m, t0, t1, tipo, RIM if bajo(t0) else swoop if barrido(t0) else H)
        if not bajo(t0):
            marco_arco(m, tipo, t0, t1)
    for t0, t1, tipo in BAHIAS:
        if armazon:  # the posts' forks reaching into the room, as the sheets draw the bare frame from above
            lado = Vector((-normal(t0).y, normal(t0).x, 0))
            p = E(t0) + Z * (H + 0.3)
            for sg in (-1, 1):
                palo(m, curva(p + normal(t0) * 0.2, p - normal(t0) * 0.75, p - normal(t0) * 1.15 + lado * sg * 0.75), lambda f: 0.2 - 0.09 * f, 6, MAD_C)
            musgo_plano(m, p - normal(t0) * 0.3 + Z * 0.2, lado, -normal(t0), 0.5, 0.4)
        if corte and 200 < t0:
            poste(m, t0, H, bajo=True)
        else:
            poste(m, t0, swoop(t0) if barrido(t0) else H)
    if corte:
        viga_borde(m, H, [(17, 200)])
        viga_borde(m, RIM, [(200, 343)])
        viga_borde(m, swoop, [(-17, 17)])
    else:
        viga_borde(m, H, [(17, 377)])
    cuello(m, H, corte)
    if con_techo and not armazon:
        techo(m, H)


# ── Furniture of the rooms (the sheets' «Componentes y mobiliario») ──────────────────────────────────────────────────

BOTES = ((0.55, 0.68, 0.8), (0.93, 0.9, 0.82), (0.8, 0.5, 0.36), (0.62, 0.74, 0.62), (0.9, 0.78, 0.5), (0.72, 0.62, 0.8), (0.95, 0.95, 0.92))  # the shelves' pots: the sheets' soft tones
JUEGOS = ((0.82, 0.48, 0.52), (0.62, 0.47, 0.72), (0.93, 0.85, 0.6), (0.55, 0.66, 0.76), (0.88, 0.62, 0.36), (0.6, 0.72, 0.55))  # game boxes
PINTURAS = ((0.85, 0.2, 0.2), (0.95, 0.65, 0.15), (0.95, 0.85, 0.25), (0.3, 0.65, 0.3), (0.2, 0.45, 0.85), (0.55, 0.3, 0.7), (0.95, 0.95, 0.9))


def cuadro(m, c, w, h):
    """A little landscape: sky with clouds, a pale peak, a meadow (S04-R01's canvases)."""
    x, y, z = c
    hoja(m, (x, y, z + h * 0.14), w, h * 0.72, COLOR, (0.5, 0.74, 0.97))
    hoja(m, (x, y, z - h * 0.36), w, h * 0.28, COLOR, (0.62, 0.78, 0.36))
    m.add([(x - w * 0.42, y - 0.003, z - h * 0.22), (x + w * 0.3, y - 0.003, z - h * 0.22), (x - w * 0.05, y - 0.003, z + h * 0.2)], [(0, 1, 2)], COLOR, (0.8, 0.86, 0.97), fija=True)
    m.add([(x - w * 0.05, y - 0.004, z - h * 0.22), (x + w * 0.46, y - 0.004, z - h * 0.22), (x + w * 0.24, y - 0.004, z + h * 0.06)], [(0, 1, 2)], COLOR, (0.66, 0.76, 0.93), fija=True)
    for cx, cz, r in ((-0.22, 0.32, 0.13), (0.2, 0.36, 0.16), (0.02, 0.26, 0.1)):
        m.add([(x + w * cx + w * r * 1.5 * math.cos(TAU * k / 10), y - 0.005, z + h * cz + h * r * 0.5 * math.sin(TAU * k / 10)) for k in range(10)], [tuple(range(10))], COLOR, (1, 1, 1), fija=True)
    for s in (-1, 1):
        caja(m, (x + s * w / 2, y + 0.01, z), (0.04, 0.04, h + 0.04), COLOR, (0.95, 0.75, 0.5))
        caja(m, (x, y + 0.01, z + s * h / 2), (w + 0.04, 0.04, 0.04), COLOR, (0.95, 0.75, 0.5))


def caballete(m, p, a, e=1.0):
    """A studio easel with its canvas, the painter's side towards a."""
    with en_sitio(m, p, a, e):
        for s in (-1, 1):
            viga(m, (s * 0.36, -0.12, 0), (s * 0.06, 0, 1.9), 0.08, 0.06, col=(0.95, 0.72, 0.45), testa=False)
        viga(m, (0, 0.6, 0), (0, 0.02, 1.75), 0.07, 0.06, col=(0.95, 0.72, 0.45), testa=False)
        caja(m, (0, -0.12, 0.74), (0.86, 0.16, 0.06), COLOR, (0.95, 0.72, 0.45))
        caja(m, (0, -0.05, 1.75), (0.3, 0.08, 0.06), COLOR, (0.95, 0.72, 0.45))
        caja(m, (0, -0.1, 1.2), (0.84, 0.04, 0.86), COLOR, (0.93, 0.9, 0.84), bisel=0.02)  # the canvas, its back pale
        cuadro(m, (0, -0.125, 1.2), 0.8, 0.82)


def botes(m, x0, x1, z, d=0.3):
    """A row of paint jars and pots on a shelf from x0 to x1 (local frame)."""
    x = x0 + 0.08
    while x < x1 - 0.06:
        r = m.rng.uniform(0.045, 0.07)
        col = m.rng.choice(BOTES)
        torno(m, (x, m.rng.uniform(-0.04, 0.04), z), [(r, 0), (r, r * 2.2), (r * 0.9, r * 2.3)], 8, COLOR, col)
        torno(m, (x, 0, z + r * 2.3), [(r * 0.95, 0), (r * 0.95, 0.03)], 8, COLOR, (0.95, 0.95, 0.92))
        x += r * 2 + 0.03


def estante(m, p, a, w=1.1, h=2.3, d=0.4, baldas=5, que="botes"):
    """An open honey shelf; que fills its shelves: botes (paint), cajas (boxes), juegos (games), ceramica, libros, cocina."""
    with en_sitio(m, p, a):
        for s in (-1, 1):
            caja(m, (s * (w / 2 - 0.03), 0, h / 2), (0.06, d, h), COLOR, m.var((0.86, 0.6, 0.36)))
        caja(m, (0, d / 2 - 0.015, h / 2), (w - 0.06, 0.03, h), COLOR, (0.62, 0.42, 0.28))
        paso = (h - 0.1) / baldas
        for k in range(baldas + 1):
            z = 0.06 + paso * k
            caja(m, (0, 0, z), (w - 0.06, d - 0.02, 0.04), COLOR, m.var((0.92, 0.68, 0.42)))
            if k == baldas:
                break
            if que == "cajas" and k > 1:
                x = -w / 2 + 0.1
                while x < w / 2 - 0.3:
                    bw, bh = m.rng.uniform(0.24, 0.36), m.rng.uniform(0.5, 0.85) * (paso - 0.06)
                    caja(m, (x + bw / 2, -0.02, z + 0.02 + bh / 2), (bw, d * 0.75, bh), COLOR, m.var(m.rng.choice(((0.86, 0.66, 0.44), (0.93, 0.88, 0.8), (0.78, 0.56, 0.36))), 0.04))
                    x += bw + m.rng.uniform(0.03, 0.12)
            elif k == 0 or que == "cajas":
                for i in range(2):
                    caja(m, ((i - 0.5) * w * 0.48, -0.02, z + paso * 0.4), (w * 0.44, d * 0.85, paso * 0.78), COLOR, m.var((0.78, 0.52, 0.32)))
                    caja(m, ((i - 0.5) * w * 0.48, -d * 0.45, z + paso * 0.5), (0.12, 0.02, 0.04), METAL, ORO)
            elif que == "libros":
                x = -w / 2 + 0.08
                while x < w / 2 - 0.1:
                    g, hh = m.rng.uniform(0.035, 0.07), m.rng.uniform(0.2, min(0.32, paso * 0.8))
                    caja(m, (x + g / 2, 0, z + 0.02 + hh / 2), (g, d * 0.7, hh), COLOR, m.var(m.rng.choice(((0.55, 0.2, 0.15), (0.2, 0.35, 0.25), (0.2, 0.3, 0.45), (0.7, 0.5, 0.2), (0.5, 0.3, 0.5))), 0.1), bisel=0.02)
                    x += g + 0.006
                    if m.rng.random() < 0.08:
                        x += 0.15
            elif que == "botes":
                botes(m, -w / 2 + 0.05, w / 2 - 0.05, z + 0.02)
            elif que == "juegos":
                x = -w / 2 + 0.1
                while x < w / 2 - 0.12:
                    wd = m.rng.uniform(0.14, 0.28)
                    hh = m.rng.uniform(0.08, paso * 0.6)
                    caja(m, (x + wd / 2, 0, z + 0.02 + hh / 2), (wd, d * 0.8, hh), COLOR, m.var(m.rng.choice(JUEGOS), 0.06))
                    x += wd + 0.02
            elif que == "ceramica":
                for i in range(int((w - 0.15) / 0.22)):
                    r = m.rng.uniform(0.06, 0.1)
                    torno(m, (-w / 2 + 0.15 + i * 0.22, 0, z + 0.02), [(r * 0.6, 0), (r, r), (r * 0.9, r * 2), (r * 0.5, r * 2.6), (r * 0.6, r * 2.9)], 10, COLOR, m.var((0.85, 0.55, 0.38), 0.1))
            elif que == "cocina":
                for i in range(int((w - 0.15) / 0.2)):
                    r = 0.07
                    torno(m, (-w / 2 + 0.14 + i * 0.2, 0, z + 0.02), [(r, 0), (r, 0.22), (r * 0.6, 0.26)], 10, VIDRIO if i % 2 else COLOR, m.var((0.92, 0.88, 0.8), 0.1))


def mesa_rinon(m, p, a, encima=None):
    """The bone-shaped paint table: a waisted top on cupboards, jars, pots and brushes all over it."""
    forma = lambda e, z: [(1.45 * e * math.cos(TAU * i / 40), (0.56 + 0.4 * math.cos(TAU * i / 40) ** 2) * e * math.copysign(abs(math.sin(TAU * i / 40)) ** 0.75, math.sin(TAU * i / 40)), z) for i in range(40)]
    with en_sitio(m, p, a):
        for e, z0, z1, col in ((0.86, 0.0, 0.8, (0.72, 0.48, 0.27)), (1.0, 0.8, 0.88, (0.95, 0.7, 0.44))):
            lo, hi = forma(e, z0), forma(e, z1)
            for i in range(40):
                j = (i + 1) % 40
                m.add([lo[i], lo[j], hi[j], hi[i]], [(0, 1, 2, 3)], COLOR, col, fija=True)
            m.add([(0, 0, z1)] + hi, [(0, i + 1, (i + 1) % 40 + 1) for i in range(40)], COLOR, col, fija=True)
        tubo(m, [(x, y, 0.885) for x, y, _ in forma(0.97, 0)], 0.012, LUZ, 4, col=ORO_L, cerrado=True)
        for i in range(10):  # cupboard doors round it
            f = TAU * (i + 0.5) / 10
            x, y, _ = forma(0.865, 0)[int(f / TAU * 40)]
            with m.con(giro(math.atan2(y, x * 0.25) + math.pi / 2, (x, y, 0.42))):
                caja(m, (0, 0, 0), (0.34, 0.02, 0.56), COLOR, (0.78, 0.52, 0.3))
        for s_ in (-1, 1):
            botes(m, s_ * 0.85 - 0.42, s_ * 0.85 + 0.42, 0.88)
            torno(m, (s_ * 0.35, 0.12 * s_, 0.88), [(0.07, 0), (0.08, 0.16)], 8, COLOR, (0.6, 0.4, 0.25))
            for i in range(9):  # brushes in a cup
                tubo(m, [(s_ * 0.35, 0.12 * s_, 0.9), (s_ * 0.35 + 0.09 * math.cos(i), 0.12 * s_ + 0.09 * math.sin(i), 1.22)], 0.008, COLOR, 3, col=(0.9, 0.75, 0.5))
        for x, y in ((0.0, -0.15), (-0.2, 0.2), (0.55, 0.3), (-0.6, -0.3)):
            torno(m, (x, y, 0.88), [(0.11, 0), (0.12, 0.02), (0.01, 0.025)], 10, COLOR, m.rng.choice(PINTURAS))


def fregadero(m, p, a, w=1.8):
    """The double sink unit: a wood cabinet, a pale top, two round basins and gold taps."""
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.44), (w, 0.62, 0.88), COLOR, (0.86, 0.6, 0.36))
        for s in (-1, 1):
            caja(m, (s * w / 4, -0.315, 0.45), (w / 2 - 0.1, 0.02, 0.7), COLOR, (0.78, 0.52, 0.3))
        caja(m, (0, 0, 0.9), (w + 0.06, 0.66, 0.05), COLOR, CERAMICA)
        for s in (-1, 1):
            torno(m, (s * w / 4, -0.03, 0.92), [(0.24, 0.0), (0.26, 0.04), (0.22, 0.12), (0.01, 0.12)], 16, COLOR, (0.95, 0.94, 0.9))
            tubo(m, [(s * w / 4, 0.22, 0.92), (s * w / 4, 0.22, 1.3), (s * w / 4, 0.05, 1.32), (s * w / 4, 0.02, 1.2)], 0.025, METAL, 6, col=ORO)
        caja(m, (0, -0.34, 0.75), (0.25, 0.02, 0.4), COLOR, (0.97, 0.97, 0.95))


def lienzos(m, p, a, n=4):
    """Blank canvases leaning on a wall."""
    with en_sitio(m, p, a):
        for i in range(n):
            w, h = 0.75 + 0.14 * i, 0.95 + 0.17 * i
            with m.con(Matrix.Translation((i * 0.2 - 0.3, 0.07 * i, 0)) @ Matrix.Rotation(-0.18, 4, "X")):
                caja(m, (0, 0, h / 2), (w, 0.03, h), COLOR, (0.97, 0.96, 0.94) if i % 2 else (0.82, 0.88, 0.97))


def colgantes(m, ts, d=0.3, z=None):
    """Hanging plants from the rim over the given wall points."""
    for t in ts:
        q = dentro(t, d) + Z * (z or H - 0.1)
        mata(m, q - Z * 0.15, (0.34, 0.34, 0.26), 12, 0.32)  # a bushy head, as the sheets' hanging plants
        colgante(m, q, m.rng.uniform(0.8, 1.4))
        colgante(m, q + lado_de(mira(t)) * 0.18, m.rng.uniform(0.5, 1.0))


def macetas(m, ts, d=0.45, e=0.9):
    for t in ts:
        maceta(m, dentro(t, d), e * m.rng.uniform(0.85, 1.15), 18)


def en_muro(t, d=0.05, z=0.0, nicho_=False):
    """A point on the wall at t (d metres off it; nicho_: off a niche's sunk back) and the way it faces."""
    return dentro(t, d - (FONDO if nicho_ else 0)) + Z * z, mira(t)


def ventanas():
    """The room's window bays."""
    return [(a, b) for a, b, tipo in BAHIAS if tipo == "ventana"]


def frente():
    """The front wall's plain bays (the cut-away side)."""
    return [(a, b) for a, b, tipo in BAHIAS if tipo == "muro"]


def almacen(m, que):
    """The front wall's three niches full of the room's storage (the sheets' «pared posterior»): que names what each
    holds (botes, cajas, juegos, ceramica, libros, cocina, toallas, platos; None leaves it to the room). Not in the
    iso's cut-away, where that wall is low."""
    if CORTE:
        return
    for n, q in zip((F1, F2, NF), que):
        if not q:
            continue
        ancho = (E(n[1]) - E(n[0])).length
        fs = (0.5,) if ancho < 3.0 else (0.27, 0.73)
        w = min(2.0, (ancho - 0.75) / len(fs))
        for f in fs:
            p, a = en_nicho(*n, 0.27, f)
            if q == "toallas":
                estante_toallas(m, p, a, w)
            elif q == "platos":
                platos(m, p, a, w)
            else:
                estante(m, p, a, w=w, h=2.45, baldas=5, que=q)


def mira(t):
    """The way a piece against the wall at t faces: straight into the room."""
    n = normal(t)
    return math.atan2(-n.y, -n.x)


def en_nicho(t0, t1, d=0.3, f=0.5):
    """Where a piece stands in a niche (f: how far along it, 0.5 its middle), d metres from the wall's face, and the
    way it faces: straight out of the niche."""
    a, b = E(t0), E(t1)
    tm = partir(t0, t1, (0.5,))[0]
    n = Vector((b.y - a.y, a.x - b.x, 0)).normalized()
    if n.dot(a + b) < 0:
        n = -n
    p = a.lerp(b, f)
    p = p + n * ((dentro(tm, d) - p).dot(n))
    return p, math.atan2(-n.y, -n.x)


# ── The rooms ────────────────────────────────────────────────────────────────────────────────────────────────────────


def r01_pintura(m):
    """S04-R01 — taller de pintura y dibujo: easels along the windows and the front, the kidney paint table, shelves of
    paint in the niches, the sink under its painting."""
    v0, v1 = BAHIAS[3][0], BAHIAS[5][1]
    for f in (0.13, 0.38, 0.62, 0.87):  # the easels along the windows, each with its stool
        t = v0 + (v1 - v0) * f
        p = dentro(t, 1.25)
        caballete(m, p, hacia_centro(p), 1.25)
        taburete(m, dentro(t + 5, 2.2), 0.55)
    for t in (218, 240, 262):  # and along the front, their backs to it
        p = dentro(t, 1.15)
        caballete(m, p, hacia_centro(p), 1.25)
        taburete(m, dentro(t + 6, 2.1), 0.55)
    mesa_rinon(m, (2.1, -0.9, 0), math.pi / 2 + 0.12)
    p, a = en_nicho(*N1, 0.34, 0.68)  # the big niche by the door: the sink under a painting, shelves beside it
    fregadero(m, p, a, 1.7)
    q, a2 = en_muro(N1[0] + (N1[1] - N1[0]) * 0.68, 0.05, 1.95, True)
    with en_sitio(m, q, a2):
        cuadro(m, (0, 0, 0), 1.1, 0.7)
    p, a = en_nicho(*N1, 0.26, 0.22)
    estante(m, p, a, w=1.25, h=2.25, que="botes")
    p, a = en_nicho(*N2, 0.26, 0.62)  # the other: two shelves, canvases leaning beside them
    estante(m, p - lado_de(a) * 0.62, a, w=1.2, h=2.25, que="botes")
    estante(m, p + lado_de(a) * 0.62, a, w=1.2, h=2.25, que="cajas")
    p, a = en_nicho(*N2, 0.5, 0.16)
    lienzos(m, p, a + 0.25, 4)
    p, a = en_nicho(*NF, 0.3)
    estante(m, p, a, w=1.0, h=1.2, baldas=2, que="botes")
    for t, d in ((330, 0.7), (286, 0.6)):  # brushes on little stands by the front
        q = dentro(t, d)
        caja(m, q + Z * 0.35, (0.4, 0.4, 0.7), COLOR, (0.86, 0.6, 0.36))
        torno(m, q + Z * 0.7, [(0.09, 0), (0.1, 0.16)], 10, COLOR, (0.7, 0.45, 0.28))
        for i in range(8):
            tubo(m, [q + Z * 0.72, q + polar(0.1, i, 1.08)], 0.008, COLOR, 3, col=(0.9, 0.75, 0.5))
    macetas(m, (205, 250, 300, 10), 0.6)
    colgantes(m, (N1[1], N2[1] - 2, 20))
    almacen(m, ("cajas", "botes", None))


# ── Pieces shared by many rooms ──────────────────────────────────────────────────────────────────────────────────────

CREMA, MORADO = (0.96, 0.88, 0.7), (0.62, 0.42, 0.72)  # the cushions: cream and lilac-purple


def lado_de(a):
    return Vector((-math.sin(a), math.cos(a), 0))


def banco_ventana(m, t0, t1, d=0.5, tela=MORADO):
    """The built-in seat along a bay: a honey base, a cream seat pad, back cushions alternating two cloths."""
    n = 4
    for i in range(n):
        ta, tb = t0 + (t1 - t0) * (0.1 + 0.8 * i / n), t0 + (t1 - t0) * (0.1 + 0.8 * (i + 1) / n)
        p, q = dentro(ta, d), dentro(tb, d)
        c = p.lerp(q, 0.5)
        a = math.atan2(q.y - p.y, q.x - p.x)
        w = (q - p).length + 0.03
        with m.con(giro(a, c)):
            caja(m, (0, -0.06, 0.22), (w, 0.8, 0.44), COLOR, m.var((0.84, 0.58, 0.34), 0.03))
            caja(m, (0, -0.465, 0.22), (w - 0.1, 0.01, 0.28), COLOR, (0.76, 0.5, 0.28))
            caja(m, (0, -0.08, 0.52), (w - 0.04, 0.72, 0.18), TELA, m.var(tela, 0.03), bisel=0.35)
            caja(m, (0, 0.24, 0.8), (w * 0.9, 0.2, 0.42), TELA, m.var(CREMA if i % 2 else tela, 0.05), bisel=0.4)


def bancos_ventanas(m, tela=MORADO):
    for t0, t1, tipo in BAHIAS:
        if tipo == "ventana":
            banco_ventana(m, t0, t1, tela=tela)


def farol_pie(m, p, h=0.55):
    """A floor lantern: a honey frame round a warm glowing glass."""
    p = Vector(p)
    torno(m, p, [(0.16, 0), (0.16, 0.06), (0.12, 0.08)], 10, COLOR, MIEL)
    torno(m, p + Z * 0.08, [(0.11, 0), (0.11, h)], 10, LUZ, (1.0, 0.8, 0.45))
    torno(m, p + Z * (h + 0.08), [(0.15, 0), (0.15, 0.05), (0.05, 0.12)], 10, COLOR, MIEL)
    for k in range(4):
        tubo(m, [p + polar(0.13, TAU * k / 4 + 0.4, 0.06), p + polar(0.13, TAU * k / 4 + 0.4, h + 0.1)], 0.02, COLOR, 4, col=MIEL)


def faroles_pie(m, ts, d=0.45):
    for t in ts:
        farol_pie(m, dentro(t, d))


def junto_ventanas(m, faroles=True, matas=True, e=1.1):
    """Floor lanterns and potted plants at the windows' posts, as most sheets set them."""
    v = ventanas()
    for k, t in enumerate([v[0][0]] + [b for _, b in v]):
        if faroles and k in (1, 2):
            farol_pie(m, dentro(t, 0.62))
        elif matas:
            planta(m, dentro(t + (2.5 if k == 0 else -1.5 if k == 3 else 0), 0.7), e)


def planta(m, p, e=1.0):
    """A cream pot with a broad-leaved plant (the rooms' palms)."""
    p = Vector(p)
    torno(m, p, [(0.16 * e, 0), (0.22 * e, 0.08 * e), (0.25 * e, 0.3 * e), (0.22 * e, 0.42 * e), (0.2 * e, 0.42 * e)], 12, COLOR, (0.95, 0.9, 0.8))
    for k in range(int(14 * e) + 4):
        a, h = m.rng.random() * TAU, m.rng.uniform(0.3, 1.0)
        ramo(m, p + polar(0.25 * e * h ** 0.5, a, (0.42 + 0.7 * h) * e), polar(1, a, 1.2 * h), 0.42 * e, mat=FOLLAJE, col=m.var((0.75, 1.0, 0.55), 0.1))


def plantas(m, ts, d=0.5, e=1.0):
    for t in ts:
        planta(m, dentro(t, d), e * m.rng.uniform(0.85, 1.15))


def taburete(m, p, h=0.5):
    """The sheets' stool (it replaces the kit's spindly one here): a thick round honey seat on three stout splayed legs."""
    p = Vector(p)
    torno(m, p + Z * (h - 0.08), [(0.01, 0), (0.25, 0), (0.27, 0.03), (0.27, 0.07), (0.24, 0.09), (0.01, 0.09)], 12, COLOR, m.var((0.95, 0.72, 0.42), 0.03))
    for i in range(3):
        t = TAU * i / 3 + 0.4
        tubo(m, [p + polar(0.24, t), p + polar(0.13, t, h - 0.07)], 0.045, COLOR, 6, col=(0.82, 0.56, 0.32))


def silla_m(m, p, a, tela=MORADO):
    """The rooms' honey chair with a purple seat; the sitter looks towards a."""
    with en_sitio(m, p, a, 1.22):
        caja(m, (0, 0, 0.43), (0.46, 0.44, 0.05), COLOR, (0.9, 0.64, 0.38))
        caja(m, (0, -0.01, 0.48), (0.42, 0.4, 0.07), TELA, m.var(tela, 0.05), bisel=0.3)
        for s in (-1, 1):
            viga(m, (s * 0.19, -0.18, 0), (s * 0.19, -0.18, 0.42), 0.045, 0.045, mat=COLOR, col=(0.82, 0.56, 0.32), testa=False)
            viga(m, (s * 0.19, 0.19, 0), (s * 0.19, 0.25, 0.95), 0.045, 0.045, mat=COLOR, col=(0.82, 0.56, 0.32), testa=False)
        caja(m, (0, 0.23, 0.76), (0.4, 0.05, 0.32), TELA, m.var(tela, 0.05), bisel=0.3)


def mesa_r(m, p, r=0.65, sillas=4, a0=0.4, tela=MORADO, encima=None):
    """A round honey table with a flower inlay and its chairs."""
    p = Vector(p)
    torno(m, p, [(0.4, 0), (0.4, 0.06), (0.12, 0.14), (0.1, 0.64), (0.3, 0.7)], 10, COLOR, (0.82, 0.56, 0.32))
    torno(m, p + Z * 0.7, [(r, 0), (r + 0.02, 0.03), (r, 0.07)], 24, COLOR, (0.95, 0.7, 0.42))
    for pet in petalos(0.05, r * 0.85, r * 0.12, 8, k=6):
        tubo(m, [p + q + Z * 0.765 for q in pet], 0.008, LUZ, 3, cerrado=True, col=ORO_L)
    for i in range(sillas):
        t = a0 + TAU * i / sillas
        silla_m(m, p + polar(r + 0.38, t), t + math.pi, tela)
    if encima:
        with m.con(Matrix.Translation(p + Z * 0.76)):
            encima(m)


def puf_m(m, p, r=0.42, tela=MORADO):
    torno(m, p, [(r * 0.9, 0), (r, 0.05), (r, 0.36), (r * 0.9, 0.42), (0.01, 0.44)], 14, TELA, m.var(tela, 0.05))


def sillon(m, p, a, tela=MORADO):
    """A round honey armchair with a cream seat and a purple cushion."""
    with en_sitio(m, p, a, 1.4):
        torno(m, (0, 0, 0), [(0.42, 0), (0.44, 0.4), (0.42, 0.44)], 14, COLOR, (0.86, 0.6, 0.36))
        caja(m, (0, -0.04, 0.52), (0.62, 0.6, 0.16), TELA, CREMA, bisel=0.4)
        anillo(m, [(0.36, 0.44), (0.46, 0.44), (0.46, 0.95), (0.36, 0.95)], 14, COLOR, (0.86, 0.6, 0.36), G(20), G(160))
        caja(m, (0, 0.16, 0.78), (0.44, 0.14, 0.34), TELA, m.var(tela, 0.05), bisel=0.4)


def anillo(m, perfil, n, mat, col, a0=0.0, a1=TAU):
    """A ring swept round the local origin by the (r, z) perfil from a0 to a1."""
    for i in range(n):
        ta, tb = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
        for (r0, z0), (r1, z1) in zip(perfil, perfil[1:] + perfil[:1]):
            m.add([polar(r0, ta, z0), polar(r0, tb, z0), polar(r1, tb, z1), polar(r1, ta, z1)], [(0, 1, 2, 3)], mat, col, fija=True)


def cristales(m, p, e=1.0):
    """A cluster of glowing amethyst crystals on a little base."""
    p = Vector(p)
    for k in range(5):
        a = TAU * k / 5
        b = p + polar(0.06 * e, a)
        d = (polar(0.25, a) + Z).normalized()
        q = b + d * (0.22 + 0.06 * (k % 2)) * e
        tubo(m, [b, q], lambda f: 0.045 * e * (1 - f * 0.9), LUZ, 6, col=(0.75, 0.5, 1.0))


def lampara_colgante(m, p, largo=0.9):
    p = Vector(p)
    tubo(m, [p, p - Z * largo], 0.01, METAL, 3, col=ORO)
    torno(m, p - Z * (largo + 0.3), [(0.08, 0), (0.12, 0.15), (0.1, 0.3)], 10, LUZ, (1.0, 0.8, 0.45))


def loto(m, c, a, r=0.6):
    """The glowing lotus emblem on a wall (the sheets' gold flower over a niche)."""
    with en_sitio(m, c, a):
        for k, (ang, l, w) in enumerate(((0, 1.0, 0.28), (40, 0.8, 0.24), (-40, 0.8, 0.24), (75, 0.55, 0.2), (-75, 0.55, 0.2))):
            f = G(90 + ang)
            d, lt = Vector((math.cos(f), 0, math.sin(f))), Vector((-math.sin(f), 0, math.cos(f)))
            pts = [d * r * l * u + lt * r * w * math.sin(math.pi * u) for u in (i / 10 for i in range(11))] + [d * r * l * u - lt * r * w * math.sin(math.pi * u) for u in (i / 10 for i in range(10, -1, -1))]
            tubo(m, [q + Vector((0, -0.03, 0)) for q in pts], 0.025, LUZ, 4, cerrado=True, col=ORO_L)


# ── S04-R02 cerámica ─────────────────────────────────────────────────────────────────────────────────────────────────


def torno_alfarero(m, p, a):
    """A potter's wheel: a honey tub on staves, its grey wheel, a pot being thrown, a water bowl; its stool."""
    with en_sitio(m, p, a, 1.2):
        torno(m, (0, 0, 0), [(0.42, 0), (0.44, 0.5), (0.5, 0.55), (0.5, 0.64), (0.46, 0.66), (0.01, 0.66)], 18, COLOR, (0.86, 0.6, 0.36))
        for k in range(12):
            tubo(m, [polar(0.445, TAU * k / 12, 0.02), polar(0.455, TAU * k / 12, 0.5)], 0.012, COLOR, 3, col=(0.66, 0.44, 0.26))
        torno(m, (0, 0, 0.3), [(0.455, 0), (0.455, 0.04)], 18, METAL, ORO)
        torno(m, (0, 0, 0.66), [(0.36, 0), (0.36, 0.05), (0.01, 0.05)], 20, COLOR, (0.6, 0.6, 0.6))
        torno(m, (0, 0, 0.71), [(0.1, 0), (0.14, 0.08), (0.1, 0.17), (0.11, 0.22), (0.08, 0.22), (0.07, 0.1)], 10, COLOR, (0.72, 0.5, 0.36))
        torno(m, (0.4, 0.12, 0.66), [(0.07, 0), (0.1, 0.1), (0.08, 0.1), (0.05, 0.02)], 8, COLOR, (0.86, 0.6, 0.4))
    taburete(m, Vector(p) + polar(0.95, a + math.pi), 0.5)


def horno(m, p, a):
    """The ceramic kiln (S04-R02): a square steel body on a plinth, its arched mouth with the fire inside, a pitched
    hood, a control panel and the flue straight up through the roof."""
    gris, oscuro = (0.7, 0.7, 0.72), (0.42, 0.42, 0.45)
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.14), (1.75, 1.15, 0.28), METAL, oscuro)
        caja(m, (0, 0, 1.0), (1.6, 1.05, 1.45), METAL, gris)
        m.add([(-0.86, -0.56, 1.72), (0.86, -0.56, 1.72), (0.86, 0.56, 1.72), (-0.86, 0.56, 1.72),
               (-0.3, -0.25, 2.15), (0.3, -0.25, 2.15), (0.3, 0.25, 2.15), (-0.3, 0.25, 2.15)],
              [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], METAL, (0.76, 0.76, 0.78))
        boca = [(-0.45, 0.5), (0.45, 0.5)] + [(0.45 * math.cos(math.pi * k / 10), 1.05 + 0.3 * math.sin(math.pi * k / 10)) for k in range(11)]
        m.add([(x, -0.532, z) for x, z in boca], [tuple(range(len(boca)))], LUZ, (1.0, 0.42, 0.08), fija=True)
        for k in range(5):  # the flames' brighter tongues
            x = -0.3 + 0.15 * k
            m.add([(x - 0.07, -0.536, 0.52), (x + 0.07, -0.536, 0.52), (x, -0.536, 0.8 + 0.12 * (k % 2))], [(0, 1, 2)], LUZ, (1.0, 0.8, 0.25), fija=True)
        tubo(m, [(x * 1.12, -0.54, 0.5 + (z - 0.5) * 1.1) for x, z in boca], 0.05, METAL, 5, col=oscuro, cerrado=True)
        caja(m, (0.66, -0.535, 1.1), (0.16, 0.03, 0.42), PANTALLA, (0.6, 1, 0.8))
        tubo(m, [(0, 0, 2.1), (0, 0, H + 0.25)], 0.2, METAL, 12, col=(0.78, 0.78, 0.8))
        for z in (2.5, 3.0):
            torno(m, (0, 0, z), [(0.23, 0), (0.23, 0.06)], 12, METAL, oscuro)


def peana(m, p, que=0, alta=0.9):
    p = Vector(p)
    caja(m, p + Z * alta / 2, (0.45, 0.45, alta), COLOR, (0.9, 0.86, 0.8) if que % 2 else (0.86, 0.6, 0.36))
    q = p + Z * alta
    if que == 0:  # a twisting abstract figure
        tubo(m, [q + Vector((0.08 * math.sin(k * 0.9), 0.06 * math.cos(k * 0.9), 0.08 * k)) for k in range(9)], lambda f: 0.09 * (1 - 0.4 * f), COLOR, 8, col=(0.93, 0.9, 0.85))
    elif que == 1:  # a torso
        torno(m, q, [(0.1, 0), (0.08, 0.1), (0.13, 0.3), (0.1, 0.45), (0.14, 0.55), (0.05, 0.62), (0.06, 0.72), (0.01, 0.74)], 10, COLOR, (0.9, 0.8, 0.68))
    else:  # a rough stone
        bola(m, q + Z * 0.18, (0.2, 0.2), 6, 4, mat=PIEDRA, col=(0.86, 0.84, 0.82))


def banco_trabajo(m, p, a, w=1.6):
    def encima(m):
        for i in range(3):
            caja(m, (-0.5 + 0.35 * i, 0.05, 0.08), (0.24, 0.2, 0.16), COLOR, (0.66, 0.6, 0.55))
        torno(m, (0.55, 0.2, 0), [(0.06, 0), (0.06, 0.14)], 8, COLOR, (0.7, 0.5, 0.3))
        for k in range(6):
            tubo(m, [(0.55, 0.2, 0.02), (0.55 + 0.05 * math.cos(k), 0.2 + 0.05 * math.sin(k), 0.3)], 0.008, COLOR, 3, col=(0.9, 0.75, 0.5))
    mesa(m, p, a, w, 0.8, 0.88, encima, tablero=(0.95, 0.75, 0.5))
    with en_sitio(m, p, a):
        for i in range(2):
            caja(m, (-0.35 + 0.7 * i, 0, 0.28), (0.4, 0.4, 0.18), COLOR, (0.7, 0.66, 0.62))


def sacos(m, p, n=3):
    p = Vector(p)
    for i in range(n):
        bola(m, p + Vector((i * 0.45, 0.05 * (i % 2), 0.28)), (0.24, 0.28), 10, 6, mat=TELA, col=m.var((0.8, 0.68, 0.5), 0.05))


def jarron(m, p, e=1.0, col=(0.9, 0.82, 0.7)):
    """A tall floor vase."""
    torno(m, p, [(0.12, 0), (0.2, 0.15), (0.24, 0.4), (0.17, 0.7), (0.09, 0.85), (0.12, 0.95), (0.1, 0.95)], 12, COLOR, col, e=e)


def r02_ceramica(m):
    """S04-R02 — taller de cerámica y escultura: wheels along the windows, the kiln between shelves in the niche by the
    door, shelves of pots in the other, figures on plinths, work tables."""
    v0, v1 = ventanas()[0][0], ventanas()[-1][1]
    for f in (0.14, 0.38, 0.62, 0.86):
        p = dentro(v0 + (v1 - v0) * f, 1.25)
        torno_alfarero(m, p, hacia_centro(p) + math.pi)
    p, a = en_nicho(*N1, 0.5, 0.5)
    horno(m, p, a)
    p, a = en_nicho(*N1, 0.28, 0.16)
    estante(m, p, a, w=1.0, que="ceramica")
    p, a = en_nicho(*N1, 0.28, 0.84)
    estante(m, p, a, w=1.0, que="cajas")
    sacos(m, en_nicho(*N1, 0.75, 0.74)[0], 3)
    p, a = en_nicho(*N2, 0.28, 0.5)
    estante(m, p - lado_de(a) * 0.72, a, w=1.35, que="ceramica")
    estante(m, p + lado_de(a) * 0.72, a, w=1.35, que="ceramica")
    jarron(m, dentro(N2[1] - 3, 0.75), 1.1)
    jarron(m, dentro(N1[0] + 5, 0.7), 0.9, (0.8, 0.5, 0.36))
    for k, q in enumerate(((-0.9, 1.35), (0.0, 1.7), (0.9, 1.4), (-2.6, -2.3), (-1.8, -2.75))):
        peana(m, (*q, 0), k % 3, 0.8 + 0.1 * (k % 2))
    banco_trabajo(m, (2.5, 0.1, 0), G(-12))
    banco_trabajo(m, (0.2, -2.45, 0), G(4))
    banco_trabajo(m, (3.5, -1.9, 0), G(-50), 1.3)
    for q in ((3.2, 0.9), (1.1, -1.7), (-0.6, -1.75)):
        taburete(m, (*q, 0), 0.5)
    p, a = en_nicho(*NF, 0.36)
    fregadero(m, p, a, 1.3)
    plantas(m, (v0 + 4, v1 + 6, 300))
    colgantes(m, (N1[1], N2[1] - 2, v0 + 35))
    almacen(m, ("cajas", "ceramica", None))


# ── S04-R03 música ───────────────────────────────────────────────────────────────────────────────────────────────────


def piano(m, p, a):
    """A black grand piano, its lid propped open, its bench."""
    NEGRO = (0.05, 0.05, 0.06)
    with en_sitio(m, p, a):
        borde = [(-0.75, -0.75), (0.75, -0.75), (0.75, 0.2), (0.55, 0.9), (0.1, 1.2), (-0.3, 0.95), (-0.75, 0.3)]
        perfil = suave_2d(borde)
        for z0, z1, col in ((0.62, 0.98, NEGRO),):
            vs = [Vector((x, y, z0)) for x, y in perfil] + [Vector((x, y, z1)) for x, y in perfil]
            n = len(perfil)
            m.add(vs, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n, 2 * n))] + [tuple(range(n))[::-1]], COLOR, col, fija=True)
        with m.con(Matrix.Translation((0.75, 0, 0.98)) @ Matrix.Rotation(-0.6, 4, "Y") @ Matrix.Translation((-0.75, 0, 0))):
            m.add([Vector((x, y, 0.01)) for x, y in perfil], [tuple(range(len(perfil)))], COLOR, NEGRO, fija=True)
        caja(m, (0, -0.85, 0.72), (1.5, 0.22, 0.06), COLOR, (0.95, 0.95, 0.92))
        for k in range(18):
            caja(m, (-0.68 + k * 0.08, -0.82, 0.76), (0.035, 0.1, 0.02), COLOR, NEGRO)
        for q in ((-0.65, -0.6), (0.65, -0.6), (0.2, 0.95)):
            viga(m, (*q, 0), (*q, 0.62), 0.09, 0.09, mat=COLOR, col=NEGRO, testa=False)
        caja(m, (0, -1.35, 0.48), (0.8, 0.36, 0.08), TELA, NEGRO)
        for s in (-1, 1):
            viga(m, (s * 0.35, -1.35, 0), (s * 0.35, -1.35, 0.44), 0.05, 0.3, mat=COLOR, col=NEGRO, testa=False)


def suave_2d(pts, n=4):
    """A closed outline rounded by Chaikin's corners."""
    for _ in range(n):
        q = []
        for a, b in zip(pts, pts[1:] + pts[:1]):
            q += [(a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25), (a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75)]
        pts = q
    return pts


def arpa(m, p, a):
    """A gold concert harp on a round dais (S04-R03): the pillar, the swan neck, the broad sound box and the strings."""
    p = Vector(p)
    torno(m, p, [(0.85, 0), (0.85, 0.18), (0.8, 0.2)], 24, COLOR, (0.86, 0.6, 0.36))
    tubo(m, [p + polar(0.83, TAU * i / 24, 0.2) for i in range(24)], 0.02, LUZ, 4, col=ORO_L, cerrado=True)
    with en_sitio(m, p + Z * 0.2, a, 1.25):
        tubo(m, [(0.0, -0.38, 0.05), (0.0, -0.36, 1.78)], 0.07, COLOR, 8, col=(0.95, 0.72, 0.3))
        torno(m, (0, -0.37, 0.0), [(0.16, 0), (0.12, 0.1), (0.07, 0.14)], 10, COLOR, (0.95, 0.72, 0.3))
        torno(m, (0, -0.36, 1.76), [(0.07, 0), (0.12, 0.06), (0.05, 0.14)], 10, COLOR, (0.95, 0.72, 0.3))
        cuello = [(0.0, -0.36, 1.78), (0.0, -0.1, 1.95), (0.0, 0.18, 1.7), (0.0, 0.42, 1.5), (0.0, 0.5, 1.56)]
        tubo(m, suave_abierto([Vector(q) for q in cuello]), 0.065, COLOR, 8, col=(0.95, 0.72, 0.3))
        caja_ = [(0.0, 0.46, 1.5), (0.0, 0.28, 0.65), (0.0, 0.02, 0.06)]
        tubo(m, caja_, lambda f: 0.08 + 0.13 * f, COLOR, 8, col=(0.95, 0.76, 0.42))
        caja(m, (0, -0.16, 0.05), (0.3, 0.6, 0.1), COLOR, (0.95, 0.72, 0.3))
        for k in range(13):
            f = k / 12
            y0 = -0.3 + 0.68 * f
            tubo(m, [(0, y0 * 0.6 + 0.06, 0.1 + 1.3 * f), (0, y0, 1.84 - 0.3 * f)], 0.006, COLOR, 3, col=(1, 0.95, 0.85))


def bateria(m, p, a):
    with en_sitio(m, p, a):
        torno(m, (0, 0.1, 0.3), [(0.01, -0.18), (0.3, -0.18), (0.3, 0.18), (0.01, 0.18)], 18, COLOR, (0.95, 0.92, 0.88), eje=(0, 1, 0))
        anillo_de(m, (0, -0.09, 0.3), 0.3, (0, 1, 0), 0.02, METAL, (0.6, 0.15, 0.1))
        for x, y, z, r in ((-0.25, -0.15, 0.65, 0.14), (0.2, -0.15, 0.68, 0.15), (0.45, -0.35, 0.45, 0.2), (-0.45, -0.4, 0.55, 0.16)):
            torno(m, (x, y, z), [(r, 0), (r, 0.2), (0.01, 0.2)], 14, COLOR, (0.6, 0.18, 0.12))
        for x, y, z in ((-0.6, 0, 1.0), (0.6, 0.05, 1.1)):
            tubo(m, [(x, y, 0), (x, y, z)], 0.015, METAL, 4, col=(0.6, 0.6, 0.6))
            torno(m, (x, y, z), [(0.25, 0), (0.01, 0.04)], 16, METAL, ORO)
    taburete(m, Vector(p) + polar(0.7, a + math.pi), 0.5)


def atril_m(m, p, a):
    with en_sitio(m, p, a):
        for k in range(3):
            tubo(m, [(0.2 * math.cos(TAU * k / 3), 0.2 * math.sin(TAU * k / 3), 0), (0, 0, 0.3)], 0.012, COLOR, 3, col=(0.08, 0.08, 0.08))
        tubo(m, [(0, 0, 0.3), (0, 0, 1.1)], 0.014, COLOR, 4, col=(0.08, 0.08, 0.08))
        with m.con(Matrix.Translation((0, 0, 1.2)) @ Matrix.Rotation(0.35, 4, "X")):
            caja(m, (0, 0, 0), (0.5, 0.02, 0.34), COLOR, (0.08, 0.08, 0.08))


def conga(m, p, h=0.75, r=0.15):
    torno(m, p, [(r * 0.8, 0), (r * 1.1, h * 0.5), (r, h), (r * 1.05, h), (0.01, h + 0.01)], 12, COLOR, (0.86, 0.55, 0.28))


def guitarra(m, c, a, e=1.0, col=(0.85, 0.5, 0.22)):
    """A guitar hanging on a wall (or leaning), body down."""
    with en_sitio(m, c, a, e):
        for z, r in ((0.0, 0.2), (0.28, 0.15)):
            torno(m, (0, 0.02, z), [(r, -0.05), (r, 0.05)], 14, COLOR, col, eje=(0, 1, 0))
        caja(m, (0, -0.03, 0.04), (0.08, 0.01, 0.08), COLOR, (0.1, 0.06, 0.04))
        caja(m, (0, 0.02, 0.6), (0.05, 0.03, 0.55), COLOR, (0.3, 0.18, 0.1))


def panel_ondas(m, t0, t1):
    """The wavy acoustic slat wall at the back of a niche (S04-R03), up to its arch."""
    n = 30
    for i in range(n):
        u = 0.1 + 0.8 * (i + 0.5) / n
        h = hueco("nicho", u)
        if not h:
            continue
        q = dentro(t0 + (t1 - t0) * u, 0.03 - FONDO)
        nn = -normal(t0 + (t1 - t0) * u)
        top = h[1] - 0.3
        pts = [q + nn * (0.06 + 0.06 * math.sin(z * 2.2 + i * 0.5)) + Z * z for z in [top * k / 12 for k in range(13)]]
        tubo(m, pts, 0.045, COLOR, 4, col=m.var((0.9, 0.66, 0.4), 0.04))


def r03_musica(m):
    """S04-R03 — sala de música: the piano before the wavy wall, guitars hung in the niche by the windows, cases and
    congas on shelves, the harp on its dais by the door, the drum kit, stands and stools, window seats."""
    piano(m, (1.5, 1.0, 0), G(-58))
    arpa(m, (3.7, -1.3, 0), G(200))
    bateria(m, (-2.7, 0.9, 0), G(-30))
    for k, (x, y) in enumerate(((-1.0, 0.2), (-0.2, -0.5), (-1.9, -1.0), (0.6, -1.9), (1.6, -2.3), (-0.9, -2.4), (2.6, -0.9), (2.2, -2.9))):
        atril_m(m, (x, y, 0), G(80 + 8 * k))
        taburete(m, (x + 0.3, y - 0.6, 0), 0.5)
    panel_ondas(m, *N1)  # the niche by the door: the wavy wall, cases on shelves either side, congas
    p, a = en_nicho(*N1, 0.28, 0.2)
    estante(m, p, a, w=1.15, h=2.0, baldas=4, que="cajas")
    p, a = en_nicho(*N1, 0.28, 0.82)
    estante(m, p, a, w=1.15, h=1.3, baldas=2, que="cajas")
    for k in range(4):
        conga(m, en_nicho(*N1, 0.5, 0.42 + 0.09 * k)[0], 0.72 + 0.07 * (k % 2), 0.17)
    for k in range(5):  # the other: guitars on the wall over a low cabinet
        q, a = en_muro(N2[0] + (N2[1] - N2[0]) * (0.26 + 0.12 * k), 0.08, 1.45, True)
        guitarra(m, q, a, 1.15, ((0.85, 0.5, 0.22), (0.6, 0.3, 0.15), (0.92, 0.7, 0.4))[k % 3])
    p, a = en_nicho(*N2, 0.26, 0.5)
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.3), (2.0, 0.45, 0.6), COLOR, (0.86, 0.6, 0.36))
        for k in range(4):
            caja(m, (-0.75 + 0.5 * k, -0.23, 0.3), (0.44, 0.02, 0.46), COLOR, (0.78, 0.52, 0.3))
    for k, t in enumerate((228, 236, 244, 252)):  # cellos and guitars on their stands at the front
        q = dentro(t, 0.75)
        guitarra(m, q + Z * 0.25, hacia_centro(q), 1.35 if k % 2 == 0 else 1.1, ((0.6, 0.3, 0.15), (0.85, 0.5, 0.22))[k % 2])
    bancos_ventanas(m, CREMA)
    v = ventanas()
    plantas(m, (v[0][0] + 3, v[-1][1] + 5, 300, 330))
    colgantes(m, (N1[1], N2[1] - 2, v[1][0]))
    almacen(m, ("cajas", "cajas", "cajas"))


# ── S04-R04 danza ────────────────────────────────────────────────────────────────────────────────────────────────────


def espejo(m, t0, t1):
    """The mirror wall filling a niche's back, framed, in five panes."""
    d = 0.03 - FONDO
    for k in range(5):
        ua, ub = 0.1 + 0.8 * k / 5, 0.1 + 0.8 * (k + 1) / 5
        a, b = dentro(t0 + (t1 - t0) * ua, d), dentro(t0 + (t1 - t0) * ub, d)
        m.add([a + Z * 0.25, b + Z * 0.25, b + Z * 2.15, a + Z * 2.15], [(0, 1, 2, 3)], METAL, (0.85, 0.88, 0.9), fija=True)
        tubo(m, [a + Z * 0.25, a + Z * 2.15], 0.02, COLOR, 4, col=MIEL)
    tubo(m, [dentro(t0 + (t1 - t0) * u, d + 0.01) + Z * z for u, z in ((0.1, 0.25), (0.9, 0.25), (0.9, 2.15), (0.1, 2.15))], 0.045, LUZ, 4, cerrado=True, col=ORO_L)


def barra(m, t0, t1, d=0.45):
    pts = [dentro(t0 + (t1 - t0) * (0.14 + 0.72 * i / 10), d - FONDO) for i in range(11)]
    for z in (0.8, 1.05):
        tubo(m, [p + Z * z for p in pts], 0.04, COLOR, 6, col=MIEL)
    for p in pts[::2]:
        tubo(m, [p, p + Z * 1.1], 0.03, METAL, 5, col=(0.7, 0.7, 0.72))
        torno(m, p, [(0.1, 0), (0.08, 0.03), (0.03, 0.05)], 8, METAL, (0.7, 0.7, 0.72))


def altavoz(m, p, a, h=0.9):
    with en_sitio(m, p, a):
        caja(m, (0, 0, h / 2), (0.4, 0.35, h), COLOR, (0.08, 0.08, 0.09))
        for z, r in ((h * 0.68, 0.11), (h * 0.3, 0.14)):
            torno(m, (0, -0.18, z), [(r, 0), (r * 0.5, 0.02), (0.01, 0.03)], 12, METAL, (0.3, 0.3, 0.32), eje=(0, -1, 0))


def colchonetas(m, p, a):
    """Rolled lilac mats standing in a row."""
    with en_sitio(m, p, a):
        for k in range(4):
            torno(m, (-0.36 + 0.24 * k, 0, 0), [(0.1, 0), (0.1, 0.6), (0.01, 0.6)], 12, TELA, m.var(MORADO, 0.05))


def estante_toallas(m, p, a, w=1.1):
    """A shelf of folded towels, rolled mats and boxes (danza, meditación)."""
    with en_sitio(m, p, a):
        for s in (-1, 1):
            caja(m, (s * (w / 2 - 0.03), 0, 1.0), (0.06, 0.4, 2.0), COLOR, (0.86, 0.6, 0.36))
        for k in range(5):
            z = 0.06 + 0.45 * k
            caja(m, (0, 0, z), (w - 0.06, 0.38, 0.04), COLOR, (0.92, 0.68, 0.42))
            if k == 4:
                break
            if k == 0:
                for i in range(2):
                    caja(m, ((i - 0.5) * w * 0.48, 0, z + 0.18), (w * 0.42, 0.34, 0.32), COLOR, (0.86, 0.6, 0.36))
            elif k == 2:
                for i in range(4):
                    torno(m, (-w / 2 + 0.18 + 0.24 * i, 0.15, z + 0.12), [(0.1, 0), (0.1, 0.3), (0.01, 0.3)], 10, TELA, m.var(MORADO, 0.05), eje=(0, -1, 0))
            else:
                for i in range(3):
                    for j in range(3):
                        caja(m, (-w / 2 + 0.2 + 0.33 * i, 0, z + 0.04 + 0.07 * j), (0.3, 0.3, 0.06), TELA, m.var(CREMA if (i + j + k) % 2 else (0.9, 0.84, 0.76), 0.03), bisel=0.3)


def lamas(m, t0, t1, z0=0.0, z1=3.0, n=40):
    """Thin upright slats on a niche's back (the sheets' ribbed wall)."""
    for i in range(n):
        u = 0.08 + 0.84 * (i + 0.5) / n
        h = hueco("nicho", u)
        if not h or h[1] - 0.25 < z0 + 0.2:
            continue
        q = dentro(t0 + (t1 - t0) * u, 0.03 - FONDO)
        tubo(m, [q + Z * z0, q + Z * min(z1, h[1] - 0.25)], 0.03, COLOR, 4, col=m.var((0.86, 0.6, 0.36), 0.05))


def r04_danza(m):
    """S04-R04 — danza y expresión corporal: the mirror wall and its barre under the lotus on a ribbed wall, speakers
    at its ends, shelves of towels and mats in the narrow niches, seats under the windows, the floor clear."""
    espejo(m, *N2)
    barra(m, *N2)
    lamas(m, *N2, z0=2.2)
    q, a = en_muro((N2[0] + N2[1]) / 2, 0.1, 2.62, True)
    loto(m, q, a, 0.42)
    for f in (0.07, 0.93):
        p, a = en_muro(N2[0] + (N2[1] - N2[0]) * f, 0.42)
        altavoz(m, p, a)
    p, a = en_nicho(*N1, 0.26)
    estante_toallas(m, p, a, 0.95)
    p, a = en_nicho(*N3, 0.26, 0.42)
    estante_toallas(m, p, a, 0.95)
    colchonetas(m, en_nicho(*N3, 0.6, 0.85)[0], a)
    bancos_ventanas(m, CREMA)
    v = ventanas()
    plantas(m, (v[0][0] + 2.5,))
    colgantes(m, (N2[0], N2[1], v[0][0]))
    almacen(m, ("toallas", "toallas", "toallas"))


# ── S04-R05 teatro ───────────────────────────────────────────────────────────────────────────────────────────────────


def escenario(m, t0, t1, solo_tarima=False):
    """The little stage in a niche: a half-round platform with two steps, red curtains swagged at the sides, spots."""
    c, a = en_nicho(t0, t1, 0.0)
    L = (E(t1) - E(t0)).length
    with m.con(giro(a, c) @ Matrix.Scale(min(1.0, (L - 0.5) / 4.4), 4)):
        for k, (r, z) in enumerate(((2.7, 0.18), (2.35, 0.36), (2.0, 0.55))):
            anillo(m, [(0.0, 0.0), (r, 0.0), (r, z), (0.0, z)], 20, COLOR, (0.86, 0.6, 0.36) if k < 2 else (0.92, 0.68, 0.42), -math.pi / 2, math.pi / 2)
            tubo(m, [polar(r - 0.02, -math.pi / 2 + math.pi * i / 20, z + 0.01) for i in range(21)], 0.02, LUZ, 4, col=ORO_L)
        if solo_tarima:
            return
        for s in (-1, 1):  # the curtains: folds hanging from the arch, swagged
            for k in range(9):
                y = s * (1.9 - 0.09 * k)
                pts = [Vector((0.2 + 0.1 * math.sin(k * 1.3), y + s * 0.25 * (1 - abs(z - 1.2) / 1.6) * (z < 1.4), z)) for z in (0.55, 1.0, 1.4, 2.2, 3.0, 3.4)]
                tubo(m, pts, 0.09, TELA, 6, col=m.var((0.62, 0.1, 0.16), 0.05))
        for k in range(9):  # the pelmet
            y = -1.8 + 0.45 * k
            tubo(m, [(0.25, y, 3.45), (0.3, y + 0.22, 3.2), (0.25, y + 0.45, 3.45)], 0.07, TELA, 6, col=(0.58, 0.08, 0.14))
        m.add([(-0.1, -2.0, 0.55), (-0.1, 2.0, 0.55), (-0.1, 2.0, 3.5), (-0.1, -2.0, 3.5)], [(0, 1, 2, 3)], TABLA, (1.0, 0.82, 0.58), fija=True)  # the backdrop, warm under the spots
        tubo(m, [(0.9, -1.6, 3.25), (0.9, 1.6, 3.25)], 0.04, COLOR, 6, col=(0.08, 0.08, 0.08))
        for k in range(4):
            y = -1.2 + 0.8 * k
            torno(m, (0.9, y, 3.15), [(0.07, 0), (0.1, -0.22), (0.01, -0.22)], 10, COLOR, (0.08, 0.08, 0.08))
            torno(m, (0.9, y, 2.93), [(0.1, 0), (0.01, -0.02)], 10, LUZ, (1.0, 0.9, 0.6))
            bola(m, (0.9, y, 2.9), 0.07, 6, 4, mat=LUZ, col=(1.0, 0.9, 0.6))


def baul(m, p, a, w=0.7):
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.25), (w, 0.45, 0.5), COLOR, (0.1, 0.1, 0.11))
        for x in (-w / 2, w / 2):
            for z in (0.03, 0.47):
                caja(m, (x, -0.22, z), (0.06, 0.02, 0.06), METAL, (0.7, 0.7, 0.72))
        caja(m, (0, -0.23, 0.42), (w + 0.02, 0.02, 0.03), METAL, (0.7, 0.7, 0.72))


def tocador(m, p, a, n=2):
    """The dressing table with mirrors ringed by bulbs."""
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.38), (1.1 * n, 0.5, 0.76), COLOR, (0.86, 0.6, 0.36))
        for k in range(n):
            x = (k - (n - 1) / 2) * 1.1
            caja(m, (x, 0.15, 1.2), (0.7, 0.04, 0.6), METAL, (0.85, 0.88, 0.9))
            for i in range(10):
                f = i / 10
                q = [(x - 0.38 + 0.76 * f, 0.12, 1.53), (x - 0.38 + 0.76 * f, 0.12, 0.87)] if i < 5 else []
                for qq in q:
                    bola(m, qq, 0.035, 6, 4, mat=LUZ, col=(1.0, 0.9, 0.6))
            for z in (0.95, 1.2, 1.45):
                for s in (-1, 1):
                    bola(m, (x + s * 0.4, 0.12, z), 0.035, 6, 4, mat=LUZ, col=(1.0, 0.9, 0.6))
            taburete(m, (x, -0.55, 0), 0.5)


def burro(m, p, a):
    """A clothes rail of costumes."""
    with en_sitio(m, p, a):
        for s in (-1, 1):
            tubo(m, [(s * 0.7, 0, 0.05), (s * 0.7, 0, 1.65)], 0.025, METAL, 5, col=(0.2, 0.2, 0.2))
        tubo(m, [(-0.72, 0, 1.6), (0.72, 0, 1.6)], 0.02, METAL, 5, col=(0.2, 0.2, 0.2))
        for k in range(9):
            col = ((0.62, 0.1, 0.16), (0.5, 0.25, 0.55), (0.95, 0.75, 0.25), (0.9, 0.88, 0.82), (0.3, 0.2, 0.15))[k % 5]
            caja(m, (-0.6 + 0.15 * k, 0, 1.05), (0.1, 0.4, 1.0), TELA, m.var(col, 0.05), bisel=0.3)


def biombo(m, p, a):
    with en_sitio(m, p, a):
        for k in range(3):
            with m.con(Matrix.Translation(((k - 1) * 0.52, 0.12 * (k % 2), 0)) @ Matrix.Rotation(0.25 * (1 if k % 2 else -1), 4, "Z")):
                caja(m, (0, 0, 0.85), (0.5, 0.04, 1.7), COLOR, (0.95, 0.75, 0.42))
                for j in range(5):
                    tubo(m, [(-0.15 + 0.07 * j, -0.03, 0.2), (-0.1 + 0.05 * j, -0.03, 0.9), (-0.2 + 0.1 * j, -0.03, 1.5)], 0.012, LUZ, 3, col=ORO_L)


def r05_teatro(m):
    """S04-R05 — teatro y expresión dramática: the stage in the wide niche by the door, props on shelves beside it,
    the lit dressing table, the screen and the costume rail at the front, trunks, seats under the windows."""
    escenario(m, *N1)
    p, a = en_nicho(*N2, 0.28, 0.5)
    estante(m, p, a, w=1.3, h=2.2, baldas=4, que="cajas")
    q = en_nicho(*N2, 0.75, 0.5)[0]
    baul(m, q, a)
    baul(m, q + Z * 0.5, a + 0.2, 0.6)
    altavoz(m, en_nicho(*N1, 0.5, 0.04)[0], mira(N1[0] + 3), 0.8)
    altavoz(m, en_nicho(*N1, 0.5, 0.96)[0], mira(N1[1] - 3), 0.8)
    for k, (x, y) in enumerate(((3.1, -0.7), (2.5, -1.2))):  # trunks by the door
        baul(m, (x, y, 0), G(30 * k - 60))
        baul(m, (x, y, 0.5), G(30 * k - 50), 0.6)
    p = dentro(232, 0.75)  # the dressing table, its back to the front wall
    tocador(m, p, hacia_centro(p) + math.pi)
    biombo(m, (0.3, -3.0, 0), G(8))
    burro(m, (2.2, -2.6, 0), G(-12))
    bancos_ventanas(m)
    v = ventanas()
    plantas(m, (v[0][0] + 2.5, v[1][0], v[-1][1] + 4), e=1.2)
    colgantes(m, (N2[1], N1[1]))
    almacen(m, ("cajas", "juegos", "cajas"))


# ── S05-R01 juegos ───────────────────────────────────────────────────────────────────────────────────────────────────


def tablero(m, p, a, tipo):
    """A square games table with four stools and its game: ajedrez, damas or tablero (a board)."""
    with en_sitio(m, p, a, 1.5):
        caja(m, (0, 0, 0.5), (1.0, 1.0, 0.07), COLOR, (0.95, 0.72, 0.42))
        caja(m, (0, 0, 0.42), (0.9, 0.9, 0.1), COLOR, (0.82, 0.56, 0.32))
        for sx in (-1, 1):
            for sy in (-1, 1):
                viga(m, (sx * 0.4, sy * 0.4, 0), (sx * 0.4, sy * 0.4, 0.48), 0.1, 0.1, mat=COLOR, col=(0.82, 0.56, 0.32), testa=False)
        if tipo == "ajedrez":
            for i in range(8):
                for j in range(8):
                    caja(m, (-0.28 + 0.08 * i, -0.28 + 0.08 * j, 0.54), (0.08, 0.08, 0.01), COLOR, (0.95, 0.9, 0.8) if (i + j) % 2 else (0.3, 0.2, 0.12))
            for i in range(8):
                for j, col in ((0, (0.95, 0.9, 0.8)), (1, (0.95, 0.9, 0.8)), (6, (0.15, 0.1, 0.08)), (7, (0.15, 0.1, 0.08))):
                    torno(m, (-0.28 + 0.08 * i, -0.28 + 0.08 * j, 0.545), [(0.025, 0), (0.015, 0.04), (0.02, 0.07 if j in (0, 7) else 0.045)], 8, COLOR, col)
        else:
            caja(m, (0, 0, 0.545), (0.66, 0.66, 0.012), COLOR, (0.93, 0.87, 0.72))  # a pale board with its coloured squares
            for i in range(4):
                for j in range(4):
                    if (i + j) % 2 == (tipo == "tablero"):
                        caja(m, (-0.225 + 0.15 * i, -0.225 + 0.15 * j, 0.553), (0.13, 0.13, 0.006), COLOR, JUEGOS[(i * 3 + j) % len(JUEGOS)])
            for k in range(6):
                caja(m, (-0.2 + 0.08 * k, 0.1 * math.sin(k), 0.57), (0.04, 0.04, 0.04), COLOR, PINTURAS[k])
    for k in range(4):
        taburete(m, Vector(p) + polar(1.12, a + TAU * k / 4), 0.5)


def mesa_mapa(m, p):
    """The octagonal map table in the middle: a relief island with hills and a river, stools round it."""
    p = Vector(p)
    with m.con(Matrix.Translation(p) @ Matrix.Scale(1.3, 4)):
        mesa_mapa_(m)
    for k in range(8):
        taburete(m, p + polar(1.75, TAU * k / 8 + 0.2), 0.5)


def mesa_mapa_(m):
    p = Vector((0, 0, 0))
    torno(m, p, [(0.9, 0), (0.9, 0.7), (1.0, 0.72), (1.0, 0.8), (0.95, 0.82)], 8, COLOR, (0.86, 0.6, 0.36))
    torno(m, p + Z * 0.82, [(0.92, 0), (0.92, 0.03), (0.01, 0.03)], 8, COLOR, (0.45, 0.62, 0.3))
    tubo(m, [p + Vector((x, y, 0.84)) for x, y in ((-0.8, 0.1), (-0.3, -0.2), (0.1, 0.15), (0.5, -0.1), (0.85, 0.2))], 0.09, COLOR, 6, col=(0.3, 0.62, 0.88))
    for k in range(5):
        q = p + polar(0.5, TAU * k / 5 + 0.3, 0.85)
        torno(m, q, [(0.18, 0), (0.08, 0.2), (0.01, 0.26)], 8, COLOR, (0.55, 0.5, 0.42))
        mata(m, q + polar(0.3, k * 2.0, 0.02), (0.14, 0.14, 0.1), 5, 0.14)


def r11_juegos(m):
    """S05-R01 — juegos de mesa y estrategia: three niches of shelves with games, chests and crystals, the map table,
    chess, boards and a round table with their stools, seats under the windows."""
    mesa_mapa(m, (0.5, -2.0, 0))
    tablero(m, (-2.2, 1.3, 0), G(8), "ajedrez")
    tablero(m, (-3.0, -1.5, 0), G(-6), "tablero")
    tablero(m, (3.6, -1.6, 0), G(10), "damas")
    mesa_r(m, (2.8, 1.3, 0), 0.8, 0, encima=lambda m: caja(m, (0, 0, 0.01), (0.8, 0.8, 0.015), COLOR, (0.7, 0.75, 0.45)))
    for k in range(4):
        taburete(m, Vector((2.8, 1.3, 0)) + polar(1.2, 0.5 + TAU * k / 4), 0.5)
    for k, n in enumerate((N1, N2, N3)):
        p, a = en_nicho(*n, 0.28)
        estante(m, p, a, w=1.55, h=2.3, baldas=4, que="juegos" if k != 1 else "cajas")
        q, _ = en_nicho(*n, 0.3)
        cristales(m, q + Z * (0.06 + 2.2 / 4 * 2 + 0.02), 0.9)
    q = en_nicho(*N2, 0.8, 0.25)[0]
    baul(m, q, mira((N2[0] + N2[1]) / 2))
    bancos_ventanas(m)
    junto_ventanas(m)
    plantas(m, (300, 8), 0.6)
    colgantes(m, (N1[1], N2[1], N3[1]))
    almacen(m, ("juegos", "juegos", "juegos"))


# ── S05-R02 lectura ──────────────────────────────────────────────────────────────────────────────────────────────────


def isla_lectura(m, p, r=1.55):
    """The round book bench with a planter in the middle (S05-R02): shelves round its foot, cushions on top."""
    p = Vector(p)
    with m.con(Matrix.Translation(p)):
        anillo(m, [(r - 0.5, 0.0), (r, 0.0), (r, 0.45), (r - 0.5, 0.45)], 24, COLOR, (0.86, 0.6, 0.36))
        for k in range(12):
            f0 = TAU * k / 12
            caja(m, polar(r - 0.08, f0 + 0.13, 0.22), (0.08, 0.36, 0.3), COLOR, m.var(m.rng.choice(((0.55, 0.2, 0.15), (0.5, 0.3, 0.5), (0.7, 0.5, 0.2))), 0.1), M=giro(f0 + 0.13))
            caja(m, polar(r - 0.25, f0, 0.52), (0.45, 0.6, 0.14), TELA, MORADO if k % 2 else CREMA, M=giro(f0), bisel=0.3)
        torno(m, (0, 0, 0), [(r - 0.5, 0), (r - 0.45, 0.8), (r - 0.55, 0.8)], 24, COLOR, (0.86, 0.6, 0.36))
    mata(m, p + Z * 0.8, (0.75, 0.75, 0.6), 40, 0.5)


def lampara_pie(m, p):
    """A curved floor lamp with a lantern."""
    p = Vector(p)
    torno(m, p, [(0.18, 0), (0.18, 0.04)], 12, COLOR, MIEL)
    tubo(m, curva(p + Z * 0.04, p + Z * 1.8, p + Vector((0.45, 0, 1.75))), 0.025, COLOR, 5, col=MIEL)
    torno(m, p + Vector((0.45, 0, 1.4)), [(0.09, 0), (0.09, 0.28)], 10, LUZ, (1.0, 0.8, 0.45))


def r12_lectura(m):
    """S05-R02 — lectura y conversación: two tall bookcases in the wide niche by the door and one in the narrow, the
    round book bench with its planter, a round table with books, armchairs, sofas under the windows, lamps."""
    isla_lectura(m, (1.7, 0.1, 0))
    mesa_r(m, (-2.5, 0.6, 0), 0.9, 4, 0.5, encima=lambda m: [libro(m, (0.1 * k, 0, 0.05 * k), 0.3 * k) for k in range(3)])
    mesa_r(m, (-1.0, -2.3, 0), 0.9, 4, 0.2, encima=lambda m: [libro(m, (0.12 * k - 0.2, 0.1, 0.05 * k), 0.5 * k) for k in range(2)])
    for f in (0.28, 0.72):
        p, a = en_nicho(*N1, 0.28, f)
        estante(m, p, a, w=1.75, h=2.45, baldas=5, que="libros")
    p, a = en_nicho(*N2, 0.28, 0.6)
    estante(m, p, a, w=1.3, h=2.45, baldas=5, que="libros")
    q = en_nicho(*N2, 0.4, 0.12)[0]
    caja(m, q + Z * 0.4, (0.5, 0.5, 0.8), COLOR, (0.86, 0.6, 0.36))
    farol_pie(m, q + Z * 0.8, 0.4)
    for p, a in (((4.5, -0.9), 170), ((3.8, -2.0), 140), ((2.7, -2.8), 115)):  # the three armchairs by the door
        sillon(m, (*p, 0), G(a))
    for k in range(3):  # the low tables in front of the back bookcase
        caja(m, (-0.75 + 0.75 * k, 2.6, 0.2), (0.6, 0.55, 0.4), COLOR, m.var((0.9, 0.62, 0.36), 0.03))
        libro(m, (-0.75 + 0.75 * k, 2.6, 0.41), 0.4 * k)
    for q in ((-4.0, -1.5), (-3.7, -2.3)):
        taburete(m, (*q, 0))
    puf_m(m, (3.9, -0.2, 0), tela=(0.86, 0.6, 0.36))
    p = dentro(270, 0.55)  # the low book bench at the front
    with en_sitio(m, p, hacia_centro(p)):
        caja(m, (0, 0, 0.22), (1.7, 0.45, 0.44), COLOR, (0.86, 0.6, 0.36))
        caja(m, (0, 0, 0.5), (1.66, 0.42, 0.1), TELA, MORADO, bisel=0.3)
    bancos_ventanas(m)
    junto_ventanas(m)
    lampara_pie(m, dentro(8, 0.9))
    plantas(m, (N1[1] - 3, 300, 340), 0.6, 1.2)
    colgantes(m, (N1[1], N2[1], (N1[0] + N1[1]) / 2))
    almacen(m, ("libros", "libros", "libros"))


# ── S05-R03 reuniones ────────────────────────────────────────────────────────────────────────────────────────────────


def mesa_anillo(m, p, r0=1.0, r1=2.05):
    """The ring table of the meeting room, in segments with glowing tablets, a planter in its hole."""
    p = Vector(p)
    with m.con(Matrix.Translation(p)):
        anillo(m, [(r0 + 0.15, 0.0), (r1 - 0.15, 0.0), (r1 - 0.15, 0.68), (r0 + 0.15, 0.68)], 32, COLOR, (0.82, 0.56, 0.32))
        anillo(m, [(r0, 0.68), (r1, 0.68), (r1, 0.76), (r0, 0.76)], 32, COLOR, (0.95, 0.72, 0.44))
        for k in range(8):
            f = TAU * k / 8
            caja(m, polar((r0 + r1) / 2, f + 0.2, 0.77), (0.3, 0.2, 0.01), LUZ, (0.85, 0.75, 1.0), M=giro(f + 0.2))
            tubo(m, [polar(r0 - 0.01, f, 0.77), polar(r1 + 0.01, f, 0.77)], 0.012, LUZ, 3, col=ORO_L)
        torno(m, (0, 0, 0), [(r0 - 0.2, 0), (r0 - 0.2, 0.55), (r0 - 0.1, 0.6)], 24, COLOR, (0.86, 0.6, 0.36))
    mata(m, p + Z * 0.6, (0.8, 0.8, 0.75), 44, 0.5)
    for k in range(12):
        f = TAU * k / 12 + 0.2
        q = p + polar(r1 + 0.5, f)
        if k % 6 == 0:  # armchairs only at the two ends: one at the back would close the way round
            sillon(m, q, f + math.pi)
        else:
            puf_m(m, q, 0.38, MORADO if k % 2 else CREMA)


def panel_comunicacion(m, t0, t1):
    """The glowing communication board in a niche: a lit frame, the lotus and a little network of nodes."""
    tm = partir(t0, t1, (0.5,))[0]
    c = dentro(tm, 0.08 - FONDO) + Z * 1.95
    a = mira(tm)
    with en_sitio(m, c, a):
        caja(m, (0, 0.02, 0), (2.4, 0.04, 1.4), COLOR, (0.84, 0.78, 0.97))
        tubo(m, [(x, -0.02, z) for x, z in ((-1.2, -0.7), (1.2, -0.7), (1.2, 0.7), (-1.2, 0.7))], 0.04, LUZ, 4, cerrado=True, col=ORO_L)
        for x, z in ((-0.8, -0.2), (-0.3, -0.45), (0.5, -0.4), (0.85, 0.1)):
            torno(m, (x, -0.03, z), [(0.09, 0), (0.01, 0.0)], 10, LUZ, (0.85, 0.7, 1.0), eje=(0, -1, 0))
            tubo(m, [(x, -0.03, z), (0, -0.03, 0)], 0.008, LUZ, 3, col=ORO_L)
    loto(m, c - Vector((0, 0, 0.05)) + (Vector((math.cos(a), math.sin(a), 0)) * 0.05), a, 0.45)
    p, a2 = en_nicho(t0, t1, 0.12)
    with en_sitio(m, p, a2):
        for k in range(3):
            caja(m, ((k - 1) * 0.72, 0, 0.3), (0.7, 0.42, 0.6), COLOR, (0.86, 0.6, 0.36))
            caja(m, ((k - 1) * 0.72, -0.215, 0.3), (0.6, 0.02, 0.48), COLOR, (0.78, 0.52, 0.3))


def r13_reuniones(m):
    """S05-R03 — reuniones y convivencia comunitaria: the ring table round its planter with poufs, the glowing board
    between shelves in the wide niche by the door, books in the narrow one, sofas under the windows and at the front."""
    mesa_anillo(m, (0.4, -0.35, 0))
    panel_comunicacion(m, *N1)
    for f in (0.1, 0.9):
        p, a = en_nicho(*N1, 0.3, f)
        estante(m, p, a, 0.8, 1.9, baldas=4, que="libros")
        cristales(m, p + Z * 1.92)
    p, a = en_nicho(*N2, 0.28)
    estante(m, p, a, w=1.4, h=2.2, baldas=4, que="libros")
    bancos_ventanas(m)
    banco_ventana(m, *frente()[0], d=0.6)
    junto_ventanas(m)
    plantas(m, (N1[1] - 2, 10, 300), 0.65, 1.25)
    colgantes(m, (N1[1], N2[1], (N1[0] + N1[1]) / 2))
    almacen(m, ("libros", "cajas", "libros"))


# ── S05-R04 meditación ───────────────────────────────────────────────────────────────────────────────────────────────


def fuente(m, p, r=1.3):
    """The meditation fountain: a round pond with lilies, a rock cairn with a little waterfall, plants round it."""
    estanque(m, p, r, 0.45)
    p = Vector(p)
    torno(m, p + Z * 0.33, [(r - 0.12, 0), (0.01, 0.002)], 28, COLOR, (0.22, 0.58, 0.86))  # the water, as blue as the sheet's
    for k in range(7):
        q = p + polar(r * (0.55 + 0.25 * (k % 2)), TAU * k / 7 + 2.2, 0.34)
        torno(m, q, [(0.16, 0), (0.01, 0.004)], 9, COLOR, (0.35, 0.62, 0.3))
        if k % 2:
            torno(m, q + Z * 0.01, [(0.03, 0), (0.07, 0.05), (0.01, 0.08)], 6, COLOR, (0.95, 0.75, 0.85))
    for k in range(7):
        q = p + polar(0.35 * (k % 3), TAU * k / 7, 0.4 + 0.18 * (k // 3))
        bola(m, q, (0.32, 0.22), 8, 5, mat=PIEDRA, col=m.var((0.75, 0.7, 0.64), 0.05))
    tubo(m, [p + Vector((0.1, -0.3, 1.0)), p + Vector((0.12, -0.42, 0.75)), p + Vector((0.14, -0.5, 0.45))], 0.08, AGUA, 6, col=(0.7, 0.95, 1.0))


def sales(m, p):
    """Glowing salt lamps on a little shelf."""
    p = Vector(p)
    for k in range(3):
        bola(m, p + Vector((0.25 * (k - 1), 0, 0.15 + 0.03 * k)), (0.12, 0.17 + 0.03 * k), 8, 5, mat=LUZ, col=(1.0, 0.6, 0.35))


def carillon(m, p):
    p = Vector(p)
    tubo(m, [p + Vector((-0.3, 0, 0)), p + Vector((0.3, 0, 0))], 0.03, COLOR, 5, col=MIEL)
    for k in range(7):
        x = -0.27 + 0.09 * k
        torno(m, p + Vector((x, 0, -0.05 - 0.4 - 0.08 * abs(k - 3))), [(0.02, 0), (0.02, 0.4 + 0.08 * abs(k - 3))], 6, METAL, ORO)


def r14_meditacion(m):
    """S05-R04 — meditación y bienestar sensorial: the fountain pond in the middle, mats and bolsters round it,
    poufs; towels and mats on shelves, salt lamps and chimes before a ribbed wall, the terrarium on its stones."""
    c0 = Vector((0.5, -0.6, 0))
    fuente(m, c0)
    for k in range(12):  # the mats round the fountain, rolled bolsters on them
        if k in (2, 3):
            continue
        f = TAU * k / 12
        with m.con(giro(f - math.pi / 2, c0 + polar(2.75, f, 0.01))):
            caja(m, (0, 0, 0.01), (0.62, 1.5, 0.02), TELA, m.var(MORADO, 0.04))
            torno(m, (-0.22, 0.6, 0.09), [(0.09, 0), (0.09, 0.44), (0.01, 0.44)], 10, TELA, CREMA, eje=(1, 0, 0))
    for p in ((1.4, 2.0), (2.1, 1.7), (-3.9, -1.6), (3.9, -1.9)):
        puf_m(m, (*p, 0), 0.38, MORADO if p[0] > 2 or p[0] < 0 else CREMA)
    p, a = en_nicho(*N3, 0.28)  # by the windows: towels and mats, salt lamps and plants on top
    estante_toallas(m, p, a, 1.5)
    sales(m, p + Z * 2.02)
    lamas(m, *N2)  # the middle: salt lamps on a low shelf, chimes before the ribbed wall
    p, a = en_nicho(*N2, 0.3)
    estante(m, p, a, 1.5, 0.75, baldas=1, que="cajas")
    sales(m, p + Z * 0.8)
    carillon(m, en_muro((N2[0] + N2[1]) / 2, 0.35, 2.75)[0])
    p, a = en_nicho(*N1, 0.35)  # by the door: the terrarium on its shelf, stones below
    estante(m, p, a, 1.2, 0.95, baldas=1, que="cajas")
    bola(m, p + Z * 1.4, 0.34, 12, 8, mat=VIDRIO, col=(0.9, 1, 0.95))
    mata(m, p + Z * 1.25, 0.24, 8, 0.2)
    for k in range(6):
        bola(m, en_nicho(*N1, 0.85, 0.25 + 0.1 * k)[0] + Z * 0.08, (0.16, 0.09), 7, 4, mat=PIEDRA, col=m.var((0.78, 0.72, 0.8), 0.05))
    bancos_ventanas(m, CREMA)
    junto_ventanas(m)
    faroles_pie(m, (300, 345))
    plantas(m, (N3[1], 270, 330, 12), 0.6, 1.1)
    colgantes(m, (N1[1], N2[1], N3[1], (N2[0] + N2[1]) / 2))
    almacen(m, ("toallas", "toallas", "cajas"))


# ── S06-R01 comedor ──────────────────────────────────────────────────────────────────────────────────────────────────


def buffet(m, t0, t1):
    """The curved buffet counter in a niche: honey front, a lit band, trays of food under a glass hood."""
    c, a = en_nicho(t0, t1, 0.85)
    with en_sitio(m, c, a):
        caja(m, (0, 0, 0.45), (2.6, 0.8, 0.9), COLOR, (0.86, 0.6, 0.36))
        caja(m, (0, -0.41, 0.75), (2.6, 0.02, 0.06), LUZ, ORO_L)
        caja(m, (0, 0, 0.92), (2.7, 0.85, 0.05), COLOR, CERAMICA)
        for k in range(6):
            caja(m, (-1.05 + 0.42 * k, 0, 0.97), (0.36, 0.5, 0.06), METAL, (0.75, 0.75, 0.76))
            caja(m, (-1.05 + 0.42 * k, 0, 1.0), (0.32, 0.44, 0.03), COLOR, PINTURAS[k])
        tubo(m, [(-1.35, -0.3, 0.95), (-1.35, -0.2, 1.4), (-1.35, 0.3, 1.45)], 0.02, METAL, 4, col=ORO)
        tubo(m, [(1.35, -0.3, 0.95), (1.35, -0.2, 1.4), (1.35, 0.3, 1.45)], 0.02, METAL, 4, col=ORO)
        m.add([(-1.35, -0.3, 1.2), (1.35, -0.3, 1.2), (1.35, 0.2, 1.45), (-1.35, 0.2, 1.45)], [(0, 1, 2, 3)], VIDRIO, (0.9, 1, 1), fija=True)


def dispensadores(m, p, a):
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.45), (1.3, 0.55, 0.9), COLOR, (0.86, 0.6, 0.36))
        for k, col in enumerate(((1.0, 0.8, 0.2), (1.0, 0.6, 0.15), (0.95, 0.25, 0.2))):
            x = -0.4 + 0.4 * k
            torno(m, (x, 0, 0.9), [(0.12, 0), (0.12, 0.08)], 10, METAL, ORO)
            torno(m, (x, 0, 0.98), [(0.13, 0), (0.13, 0.5), (0.01, 0.52)], 12, VIDRIO, (1, 1, 1))
            torno(m, (x, 0, 1.0), [(0.12, 0), (0.12, 0.38), (0.01, 0.38)], 12, LUZ, col)
            torno(m, (x, 0, 1.5), [(0.13, 0), (0.08, 0.06)], 10, METAL, ORO)


def platos(m, p, a, w=1.1):
    with en_sitio(m, p, a):
        for s in (-1, 1):
            caja(m, (s * (w / 2 - 0.03), 0, 1.1), (0.06, 0.4, 2.2), COLOR, (0.86, 0.6, 0.36))
        for k in range(5):
            z = 0.06 + 0.5 * k
            caja(m, (0, 0, z), (w - 0.06, 0.38, 0.04), COLOR, (0.92, 0.68, 0.42))
            if k in (0, 4):
                continue
            for i in range(3):
                for j in range(5):
                    torno(m, (-w / 2 + 0.2 + 0.33 * i, 0, z + 0.03 + 0.025 * j), [(0.13, 0), (0.14, 0.02)], 12, COLOR, (0.96, 0.94, 0.92) if k != 2 else (0.82, 0.7, 0.9))


def mesa_larga(m, p, a):
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.73), (2.2, 0.85, 0.07), COLOR, (0.95, 0.72, 0.42))
        for s in (-1, 1):
            viga(m, (s * 0.95, 0, 0), (s * 0.95, 0, 0.7), 0.12, 0.7, mat=COLOR, col=(0.82, 0.56, 0.32), testa=False)
            caja(m, (0, s * 0.75, 0.42), (2.0, 0.35, 0.06), COLOR, (0.9, 0.66, 0.4))
            caja(m, (0, s * 0.75, 0.47), (1.9, 0.32, 0.06), TELA, MORADO, bisel=0.3)
            for x in (-0.85, 0.85):
                viga(m, (x, s * 0.75, 0), (x, s * 0.75, 0.4), 0.08, 0.25, mat=COLOR, col=(0.82, 0.56, 0.32), testa=False)


def vela(m):
    torno(m, (0, 0, 0), [(0.04, 0), (0.04, 0.12)], 8, LUZ, (1.0, 0.8, 0.45))


def baldas_nicho(m, t0, t1, zs=(1.55, 2.05), w=2.2, que="platos"):
    """Shelf boards across a niche's back with bowls, plates or jars on them."""
    p, a = en_nicho(t0, t1, 0.17 - FONDO)
    with en_sitio(m, p, a):
        for j, z in enumerate(zs):
            caja(m, (0, 0, z), (w - 0.3 * j, 0.3, 0.045), COLOR, (0.92, 0.68, 0.42))
            n = int((w - 0.3 * j - 0.2) / 0.3)
            for i in range(n):
                x = -(n - 1) * 0.15 + 0.3 * i
                if que == "tarros":
                    torno(m, (x, 0, z + 0.025), [(0.07, 0), (0.07, 0.2), (0.045, 0.24)], 8, COLOR, m.var(BOTES[(i + j) % 6], 0.05))
                elif (i + j) % 2:
                    for h in range(4):
                        torno(m, (x, 0, z + 0.025 + 0.022 * h), [(0.11, 0), (0.12, 0.018)], 10, COLOR, (0.96, 0.94, 0.92))
                else:
                    torno(m, (x, 0, z + 0.025), [(0.05, 0), (0.11, 0.08), (0.115, 0.1)], 10, COLOR, m.var((0.82, 0.7, 0.9) if i % 4 else (0.95, 0.92, 0.88), 0.03))


def r21_comedor(m):
    """S06-R01 — comedor comunitario: the buffet under the lotus in the wide niche, dishes and the juice dispensers in
    the narrow ones, round tables with purple chairs, the long table with benches, seats under the windows."""
    buffet(m, *N2)
    baldas_nicho(m, *N2, zs=(1.6, 2.1), w=2.6)
    q, a = en_muro((N2[0] + N2[1]) / 2, 0.1, 2.72, True)
    loto(m, q, a, 0.42)
    p, a = en_nicho(*N1, 0.34)
    dispensadores(m, p, a)
    p, a = en_nicho(*N3, 0.27)
    platos(m, p, a, 1.25)
    # an aisle along the middle from the door to the long table at the far end (the sheet's open floor)
    for q in ((-1.5, 2.0), (-3.8, 1.95), (0.7, 1.7), (2.8, 1.6), (-3.6, -2.25), (3.8, -2.2)):
        mesa_r(m, (*q, 0), 0.7, 4, 0.4 + q[0], encima=vela)
    mesa_larga(m, (-0.9, -2.2, 0), G(-90))
    mesa_larga(m, (1.9, -2.2, 0), G(-90))
    bancos_ventanas(m)
    junto_ventanas(m)
    faroles_pie(m, (222, 262, 300), 0.5)
    plantas(m, (N2[1] - 2, 245, 285, 338), 0.6, 1.15)
    colgantes(m, (N1[1], N2[1], (N2[0] + N2[1]) / 2))
    almacen(m, ("platos", "platos", "platos"))


# ── S06-R02 cocina ───────────────────────────────────────────────────────────────────────────────────────────────────


def isla_cocina(m, p, a, que="fuego", e=1.0):
    """An oval kitchen island: open shelves of bowls round its foot, a pale top with a hob or a sink, lilac towels."""
    n = 28
    forma = lambda k, z: [((1.05 * k) * math.copysign(abs(math.cos(TAU * i / n)) ** 0.7, math.cos(TAU * i / n)), 0.55 * k * math.copysign(abs(math.sin(TAU * i / n)) ** 0.8, math.sin(TAU * i / n)), z) for i in range(n)]
    with m.con(giro(a + math.pi / 2, p) @ Matrix.Diagonal((e, e, 1, 1))):
        for k, z0, z1, col in ((0.8, 0.0, 0.12, (0.8, 0.54, 0.3)), (0.92, 0.12, 0.2, (0.9, 0.64, 0.38)), (0.62, 0.2, 0.5, (0.74, 0.5, 0.28)), (0.92, 0.5, 0.56, (0.9, 0.64, 0.38)), (0.62, 0.56, 0.8, (0.74, 0.5, 0.28)), (0.95, 0.8, 0.86, (0.86, 0.6, 0.36)), (1.0, 0.86, 0.92, CERAMICA)):
            lo, hi = forma(k, z0), forma(k, z1)
            for i in range(n):
                j = (i + 1) % n
                m.add([lo[i], lo[j], hi[j], hi[i]], [(0, 1, 2, 3)], COLOR, col, fija=True)
            m.add([(0, 0, z1)] + hi, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], COLOR, col, fija=True)
        for z in (0.2, 0.56):  # bowls and jars on the open shelves
            for i in range(0, n, 2):
                x, y, _ = forma(0.78, z)[i]
                torno(m, (x, y, z), [(0.06, 0), (0.1, 0.07), (0.105, 0.1)] if (i // 2 + (z > 0.3)) % 2 else [(0.07, 0), (0.07, 0.14), (0.05, 0.17)], 8, COLOR, m.var(BOTES[(i // 2) % 6], 0.04))
        tubo(m, forma(0.96, 0.83), 0.012, LUZ, 4, col=ORO_L, cerrado=True)
        for s_ in (-1, 1):
            caja(m, (s_ * 1.0, 0.0, 0.62), (0.03, 0.3, 0.42), TELA, MORADO, bisel=0.2)
        if que == "fuego":
            caja(m, (-0.35, 0, 0.925), (0.7, 0.5, 0.012), COLOR, (0.06, 0.06, 0.07))
            for x, y in ((-0.5, -0.12), (-0.2, -0.12), (-0.5, 0.12), (-0.2, 0.12)):
                tubo(m, [(x + 0.08 * math.cos(TAU * k / 12), y + 0.08 * math.sin(TAU * k / 12), 0.935) for k in range(12)], 0.008, LUZ, 3, cerrado=True, col=(1.0, 0.4, 0.15))
            torno(m, (0.45, 0.1, 0.92), [(0.15, 0), (0.15, 0.18), (0.01, 0.18)], 12, METAL, (0.7, 0.7, 0.72))
            torno(m, (0.2, -0.2, 0.92), [(0.11, 0), (0.13, 0.1), (0.01, 0.1)], 12, METAL, (0.85, 0.55, 0.3))
        else:
            torno(m, (-0.2, 0.0, 0.925), [(0.26, 0.0), (0.24, 0.0), (0.2, -0.1), (0.01, -0.1)], 14, METAL, (0.75, 0.75, 0.76))
            tubo(m, [(-0.2, 0.32, 0.92), (-0.2, 0.32, 1.3), (-0.2, 0.12, 1.32), (-0.2, 0.08, 1.2)], 0.025, METAL, 6, col=ORO)
        for k in range(3):  # a bowl of fruit, greens on a board
            bola(m, (0.62 + 0.09 * k, -0.15 + 0.06 * k, 0.97), 0.055, 6, 4, mat=COLOR, col=((0.9, 0.3, 0.2), (0.95, 0.7, 0.2), (0.5, 0.7, 0.3))[k])
        torno(m, (0.68, -0.12, 0.92), [(0.1, 0), (0.2, 0.05)], 10, COLOR, (0.82, 0.7, 0.9))


def campana_horno(m, t0, t1):
    """The cooking wall in a niche: a steel hood, a stacked oven, counters with purple doors, pans on a rail."""
    p, a = en_nicho(t0, t1, 0.36, 0.42)
    with en_sitio(m, p, a):
        caja(m, (0.2, 0, 0.44), (2.0, 0.6, 0.88), COLOR, (0.86, 0.6, 0.36))
        for k in range(4):
            caja(m, (-0.55 + 0.5 * k, -0.31, 0.45), (0.44, 0.02, 0.7), COLOR, (0.55, 0.35, 0.6) if k % 2 else (0.86, 0.6, 0.36))
        caja(m, (0.2, 0, 0.9), (2.05, 0.64, 0.05), COLOR, CERAMICA)
        caja(m, (-1.2, 0, 1.0), (0.7, 0.62, 2.0), COLOR, (0.86, 0.6, 0.36))
        for z in (0.55, 1.3):
            caja(m, (-1.2, -0.32, z), (0.56, 0.02, 0.5), METAL, (0.3, 0.3, 0.32))
            caja(m, (-1.2, -0.33, z), (0.44, 0.02, 0.36), LUZ, (1.0, 0.6, 0.25))
        torno(m, (0.3, 0, 1.75), [(0.8, 0), (0.8, 0.12), (0.2, 0.62), (0.2, 1.1)], 4, METAL, (0.78, 0.78, 0.8))
        caja(m, (0.3, -0.3, 1.74), (1.1, 0.03, 0.03), LUZ, ORO_L)
        tubo(m, [(-0.4, -0.25, 1.65), (1.0, -0.25, 1.65)], 0.02, METAL, 4, col=ORO)
        for k in range(6):
            x = -0.3 + 0.24 * k
            tubo(m, [(x, -0.25, 1.65), (x, -0.25, 1.35)], 0.01, METAL, 3, col=(0.5, 0.5, 0.5))
            torno(m, (x, -0.25, 1.15), [(0.1, 0), (0.1, 0.06)], 10, METAL, (0.85, 0.55, 0.3), eje=(0, -1, 0))


def nevera(m, p, a):
    with en_sitio(m, p, a):
        caja(m, (0, 0, 1.0), (1.0, 0.7, 2.0), METAL, (0.75, 0.76, 0.78))
        caja(m, (0, -0.36, 1.0), (0.01, 0.02, 1.9), COLOR, (0.3, 0.3, 0.3))
        for s in (-1, 1):
            tubo(m, [(s * 0.06, -0.38, 0.8), (s * 0.06, -0.38, 1.4)], 0.015, METAL, 4, col=ORO)
            caja(m, (s * 0.25, -0.36, 1.5), (0.14, 0.01, 0.14), LUZ, (0.6, 0.7, 1.0))


def encimera_ventana(m, t0, t1, d=0.4):
    """The washing counter under a window: purple-and-honey doors, a pale top, a sink and a tap."""
    n = 5
    for i in range(n):
        ta, tb = t0 + (t1 - t0) * (0.1 + 0.8 * i / n), t0 + (t1 - t0) * (0.1 + 0.8 * (i + 1) / n)
        p, q = dentro(ta, d), dentro(tb, d)
        c = p.lerp(q, 0.5)
        a = math.atan2(q.y - p.y, q.x - p.x)
        with m.con(giro(a, c)):
            caja(m, (0, 0, 0.44), ((q - p).length + 0.02, 0.6, 0.88), COLOR, (0.55, 0.35, 0.6) if i % 2 else (0.86, 0.6, 0.36))
            caja(m, (0, 0, 0.9), ((q - p).length + 0.04, 0.64, 0.05), COLOR, CERAMICA)
            if i == 2:
                caja(m, (0, 0, 0.9), (0.6, 0.42, 0.06), METAL, (0.7, 0.7, 0.72))
                tubo(m, [(0, 0.28, 0.92), (0, 0.28, 1.3), (0, 0.1, 1.32), (0, 0.05, 1.2)], 0.025, METAL, 6, col=ORO)


def reciclaje(m, p, a):
    with en_sitio(m, p, a):
        for k, col in enumerate(((0.55, 0.55, 0.3), (0.45, 0.6, 0.3), (0.55, 0.35, 0.6))):
            caja(m, ((k - 1) * 0.42, 0, 0.4), (0.4, 0.45, 0.8), COLOR, col)
            caja(m, ((k - 1) * 0.42, -0.23, 0.45), (0.18, 0.01, 0.18), COLOR, (0.95, 0.95, 0.9))


def r22_cocina(m):
    """S06-R02 — cocina comunitaria de aprendizaje: the cooking wall (ovens, hood, pans, jars) in the wide niche, the
    fridge and shelves by the door, three oval islands, the washing counters under the windows, the recycling bins."""
    isla_cocina(m, (-1.9, 0.6, 0), G(-86), "fuego", 1.42)  # the sheet's three islands lie along the room
    isla_cocina(m, (2.6, 0.7, 0), G(-96), "fuego", 1.42)
    isla_cocina(m, (0.5, -2.1, 0), G(-90), "agua", 1.42)
    campana_horno(m, *N2)
    baldas_nicho(m, *N2, zs=(2.35,), w=1.6, que="tarros")
    p, a = en_nicho(*N2, 0.28, 0.87)
    estante(m, p, a, 1.0, 2.2, baldas=5, que="cocina")
    p, a = en_nicho(*N1, 0.42, 0.42)
    nevera(m, p, a)
    p, a = en_nicho(*N1, 0.27, 0.85)
    estante(m, p, a, 0.7, 2.2, baldas=5, que="cocina")
    for t0, t1 in ventanas():
        encimera_ventana(m, t0, t1)
    p = dentro(322, 0.75)
    reciclaje(m, p, hacia_centro(p))
    p, a = en_nicho(*NF, 0.3)
    estante(m, p, a, 1.0, 1.6, baldas=3, que="cocina")
    v = ventanas()
    plantas(m, (v[0][0] + 2, 250, 290), 0.6)
    colgantes(m, (N1[1], N2[1], (N2[0] + N2[1]) / 2))
    almacen(m, ("cocina", "cocina", None))


# ── S06-R03 degustación ──────────────────────────────────────────────────────────────────────────────────────────────


def mostrador_frutas(m, p, r=1.1):
    """The round tasting counter: shelves of jars round its foot, bowls of fruit on top, a plant in the middle."""
    p = Vector(p)
    torno(m, p, [(r - 0.1, 0), (r - 0.1, 0.85), (r, 0.88), (r, 0.94), (0.01, 0.94)], 24, COLOR, (0.86, 0.6, 0.36))
    for k in range(12):
        torno(m, p + polar(r - 0.12, TAU * k / 12, 0.2), [(0.07, 0), (0.07, 0.18), (0.04, 0.22)], 8, COLOR, m.var((0.95, 0.9, 0.82), 0.05))
    for k in range(5):
        q = p + polar(0.7, TAU * k / 5, 0.94)
        torno(m, q, [(0.08, 0), (0.22, 0.12), (0.24, 0.14)], 12, COLOR, (0.6, 0.4, 0.7) if k % 2 else (0.95, 0.92, 0.88))
        for j in range(6):
            bola(m, q + polar(0.1 * (j % 3), j, 0.14 + 0.05 * (j // 3)), 0.06, 6, 4, mat=COLOR, col=PINTURAS[(j + k) % 4])
    torno(m, p + Z * 0.94, [(0.3, 0), (0.3, 0.3)], 12, COLOR, (0.86, 0.6, 0.36))
    mata(m, p + Z * 1.24, (0.4, 0.4, 0.4), 20, 0.35)


def vitrina(m, t0, t1):
    c, a = en_nicho(t0, t1, 0.75)
    with en_sitio(m, c, a):
        caja(m, (0, 0, 0.45), (2.2, 0.7, 0.9), COLOR, (0.86, 0.6, 0.36))
        caja(m, (0, -0.36, 0.7), (2.2, 0.02, 0.05), LUZ, ORO_L)
        caja(m, (0, 0, 0.92), (2.3, 0.75, 0.05), COLOR, CERAMICA)
        torno(m, (-0.4, 0, 0.95), [(0.4, 0), (0.4, 0.15), (0.3, 0.4), (0.01, 0.45)], 16, VIDRIO, (1, 1, 1))
        for k in range(3):
            torno(m, (-0.6 + 0.2 * k, 0, 0.95), [(0.02, 0), (0.02, 0.15), (0.12, 0.17)], 10, METAL, ORO)
        for k in range(3):
            torno(m, (0.5 + 0.25 * k, 0, 0.95), [(0.1, 0), (0.18, 0.1)], 10, COLOR, PINTURAS[k + 1])


def r23_degustacion(m):
    """S06-R03 — degustación y encuentros gastronómicos: the round fruit counter in the middle, the display counter
    under the lotus in the wide niche, shelves of crockery in the narrow ones, round tables, sofas under the windows."""
    mostrador_frutas(m, (0.3, -0.2, 0), 1.3)
    # the tables leave a way from the door round the front of the counter to the far end
    for q in ((-4.3, 1.0), (-2.2, 2.1), (3.3, 1.9), (3.8, -2.3), (-2.8, -2.6), (1.0, 2.2)):
        mesa_r(m, (*q, 0), 0.7, 4, 0.6 + q[1], CREMA if q[0] > 0 else MORADO, encima=vela)
    vitrina(m, *N2)
    baldas_nicho(m, *N2, zs=(1.55,), w=2.4, que="cuencos")
    q, a = en_muro((N2[0] + N2[1]) / 2, 0.1, 2.5, True)
    loto(m, q, a, 0.5)
    for n in (N1, N3):
        p, a = en_nicho(*n, 0.27)
        platos(m, p, a, 1.3)
    p, a = en_nicho(*NF, 0.3)
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.45), (1.1, 0.5, 0.9), COLOR, (0.86, 0.6, 0.36))
        torno(m, (0, 0, 0.9), [(0.16, 0), (0.18, 0.3), (0.12, 0.42), (0.01, 0.44)], 12, VIDRIO, (0.9, 1, 1))
    bancos_ventanas(m)
    junto_ventanas(m)
    plantas(m, (N2[1] - 2, N1[1] - 2, 250, 290), 0.6, 1.15)
    colgantes(m, (N1[1], N2[1], (N2[0] + N2[1]) / 2))
    almacen(m, ("platos", "platos", None))


# ── S07 gardens: open terraces (no walls, no roof: a railing, a pergola of flower ribs, planters) ────────────────────


def baranda(m, t0, t1, d=0.1, alto=0.86):
    """The garden railing: a kerb, a run of little arches between balusters and a thick top rail."""
    n = 5
    pts = [dentro(t0 + (t1 - t0) * i / (n * 6), d) for i in range(n * 6 + 1)]
    palo(m, [p + Z * alto for p in pts], 0.1, 6, m.var(MAD_C, 0.03))
    palo(m, [p + Z * 0.1 for p in pts], 0.1, 6, m.var(MAD_C, 0.03))
    for a, b in zip(pts, pts[1:]):  # the solid parapet behind the little arches
        m.add([a + Z * 0.1, b + Z * 0.1, b + Z * alto, a + Z * alto], [(0, 1, 2, 3), (3, 2, 1, 0)], TABLA, m.var(tuple(c * 0.8 for c in MAD_P), 0.03), fija=True)
    for k in range(n):
        seg = pts[k * 6:(k + 1) * 6 + 1]
        palo(m, [q + Z * (0.18 + (alto - 0.38) * math.sin(math.pi * i / 6) ** 0.8) for i, q in enumerate(seg)], 0.045, 5, MAD_C)
        palo(m, [seg[0] + Z * 0.1, seg[0] + Z * alto], 0.05, 5, MAD_C)
    if m.rng.random() < 0.8:
        musgo_en(m, [p + Z * alto for p in pts[4:12]], 0.1, 2, hacia=Vector((0, 0, 1)))


def farol_poste(m, t, d=0.1):
    """A railing post with its square lantern on top."""
    p = dentro(t, d)
    caja(m, p + Z * 0.52, (0.42, 0.42, 1.04), TABLA, m.var(MAD_C, 0.03))
    caja(m, p + Z * 1.08, (0.52, 0.52, 0.08), TABLA, MAD_C)
    caja(m, p + Z * 1.35, (0.42, 0.42, 0.46), LUZ, (1.0, 0.84, 0.42))
    for sx in (-1, 1):
        for sy in (-1, 1):
            caja(m, p + Vector((sx * 0.2, sy * 0.2, 1.35)), (0.06, 0.06, 0.48), TABLA, MAD_C)
    caja(m, p + Z * 1.62, (0.52, 0.52, 0.1), TABLA, MAD_C)


def jardinera(m, t0, t1, d=0.8, que=0):
    """A curved raised bed along the rim, full of plants and flowers (lavender, yellow, red torch lilies)."""
    n = 6
    for i in range(n):
        ta, tb = t0 + (t1 - t0) * i / n, t0 + (t1 - t0) * (i + 1) / n
        p, q = dentro(ta, d), dentro(tb, d)
        c = p.lerp(q, 0.5)
        a = math.atan2(q.y - p.y, q.x - p.x)
        with m.con(giro(a, c)):
            caja(m, (0, 0, 0.3), ((q - p).length + 0.03, 1.1, 0.6), COLOR, m.var((0.84, 0.58, 0.34), 0.03))
            caja(m, (0, 0, 0.6), ((q - p).length, 1.0, 0.03), COLOR, (0.35, 0.25, 0.15))
        for k in range(7):
            r = c + lado_de(a) * m.rng.uniform(-0.35, 0.35) + Vector((m.rng.uniform(-0.3, 0.3), 0, 0.62))
            tipo = (k + i + que) % 4
            if tipo == 0:
                mata(m, r, (0.45, 0.45, 0.7), 22, 0.42)
            else:
                col = ((0.7, 0.5, 1.0), (1.0, 0.85, 0.2), (1.0, 0.4, 0.15))[tipo - 1]
                mata(m, r, (0.3, 0.3, 0.3), 8, 0.3)
                for j in range(9):
                    b = r + Vector((m.rng.uniform(-0.25, 0.25), m.rng.uniform(-0.25, 0.25), 0))
                    tubo(m, [b, b + Z * 0.35], 0.012, COLOR, 3, col=(0.3, 0.5, 0.2))
                    torno(m, b + Z * 0.3, [(0.04, 0), (0.05, 0.1), (0.01, 0.22 if tipo == 3 else 0.14)], 6, COLOR, m.var(col, 0.08))


def pergola(m, t0, t1, alto=3.6):
    """The pergola over the back of the terrace: honey arches from the railing inwards, cross rails, wisteria."""
    for k in range(6):
        t = t0 + (t1 - t0) * k / 5
        p, q = dentro(t, 0.2), dentro(t, 2.6)
        tubo(m, [p.lerp(q, f) + Z * ((alto - 0.2) * math.sin(math.pi * f) ** 0.35) for f in (i / 16 for i in range(17))], 0.12, COLOR, 7, col=m.var(MIEL, 0.04))
        for z in range(4):
            ramo(m, p.lerp(q, 0.5) + Z * (alto + 0.1) + Vector((m.rng.uniform(-0.4, 0.4), m.rng.uniform(-0.4, 0.4), 0)), (0, 0, 1), 0.6, mat=FOLLAJE, col=m.var((0.8, 1.0, 0.5), 0.1))
    for d, z in ((0.45, alto - 1.1), (1.4, alto - 0.2), (2.35, alto - 1.1)):
        tubo(m, [dentro(t0 + (t1 - t0) * i / 30, d) + Z * z for i in range(31)], 0.06, COLOR, 5, col=MIEL)
    for i in range(40):  # leaves along the rails
        t = t0 + (t1 - t0) * m.rng.random()
        mata(m, dentro(t, m.rng.choice((0.45, 1.4, 2.35))) + Z * (alto - 0.4), (0.35, 0.35, 0.3), 5, 0.35)
    for i in range(36):  # wisteria hanging from the rails
        t = t0 + (t1 - t0) * m.rng.random()
        q = dentro(t, m.rng.uniform(0.4, 2.4)) + Z * (alto - 0.2)
        for j in range(5):
            ramo(m, q - Z * (0.25 * j) + Vector((m.rng.uniform(-0.1, 0.1), m.rng.uniform(-0.1, 0.1), 0)), (m.rng.uniform(-1, 1), m.rng.uniform(-1, 1), 0.2), 0.3 * (1 - j * 0.12), mat=GLICINA, col=m.var((0.85, 0.7, 1.0), 0.1))


def terraza(m, techo_=False):
    """The garden shell: the same oval deck, a railing with lantern posts instead of walls, tall rooted legs with
    arches between them round its rim, and under it the trunk whose ribs fan out (S07 «estructura inferior»)."""
    suelo(m, flor=FLORES.get(SALA, (3.3, False)))
    palo(m, [Vector((0.3, 0, z)) for z in (-0.3, -0.9, -1.7, -2.5)], lambda f: 0.75 - 0.35 * math.sin(math.pi * min(1, f * 1.4)) ** 0.7, 12, MAD_C)
    patas = (30, 90, 150, 210, 270, 330)
    for k, t in enumerate(patas):
        pie = E(t) + normal(t) * 0.1
        leg = [pie - Z * 0.3, pie - Z * 1.0, pie - Z * 1.7, pie - Z * 2.2]
        rl = lambda f: 0.62 - 0.26 * math.sin(math.pi * min(1.0, f * 1.25)) ** 0.8
        palo(m, leg, rl, 10, m.var(MAD_C, 0.04))
        musgo_en(m, leg, rl, 4, hacia=normal(t))
        tubo(m, [pie + polar(0.52, TAU * i / 14, -2.02) for i in range(14)], 0.05, LUZ, 4, col=ORO_L, cerrado=True)
        t2 = patas[(k + 1) % 6] + (360 if k == 5 else 0)
        arco = [E(t + (t2 - t) * i / 12) + normal(t + (t2 - t) * i / 12) * 0.1 - Z * (0.5 + 1.2 * (abs(2 * i / 12 - 1) ** 2.2)) for i in range(13)]
        palo(m, arco, lambda f: 0.27 + 0.16 * abs(2 * f - 1) ** 2, 8, m.var(MAD_C, 0.04))
        musgo_en(m, arco[4:9], 0.22, 2, hacia=normal(t + (t2 - t) / 2))
        for q0, q1 in zip(arco, arco[1:]):  # the spandrel up to the deck
            m.add([q0, q1, Vector((q1.x, q1.y, -0.42)), Vector((q0.x, q0.y, -0.42))], [(0, 1, 2, 3), (3, 2, 1, 0)], TABLA, m.var(MAD_C, 0.04), fija=True)
        bola(m, arco[6] - Z * 0.2, 0.13, 8, 5, mat=LUZ, col=(1.0, 0.7, 0.25))
        caja(m, pie - Z * 2.12, (1.0, 1.0, 0.24), LUZ, (1.0, 0.72, 0.26))
        base = Vector((0.3, 0, -1.8)) + Vector((pie.x - 0.3, pie.y, 0)).normalized() * 0.45  # the rib from the trunk
        palo(m, curva(base, Vector((pie.x * 0.4, pie.y * 0.4, -0.5)), dentro(t, 0.6) - Z * 0.4), lambda f: 0.26 - 0.1 * f, 8, m.var(MAD_C, 0.04))
    for t0, t1, tipo in BAHIAS:
        if tipo == "puerta":
            continue
        baranda(m, t0, t1)
        farol_poste(m, t0)
    farol_poste(m, 343)
    viga_borde(m, -0.42, [(17, 343)], bloques=False)
    cuello(m, 1.1)


def r31_jardin(m):
    p = Vector((0.3, 0.2, 0))
    with m.con(Matrix.Translation(p)):
        anillo(m, [(1.9, 0.0), (2.5, 0.0), (2.5, 0.42), (1.9, 0.42)], 28, COLOR, (0.86, 0.6, 0.36))
        anillo(m, [(1.85, 0.42), (2.55, 0.42), (2.55, 0.48), (1.85, 0.48)], 28, COLOR, (0.95, 0.72, 0.44))
        torno(m, (0, 0, 0), [(1.4, 0), (1.4, 0.75), (1.5, 0.8), (0.01, 0.8)], 24, COLOR, (0.86, 0.6, 0.36))
    tubo(m, [p + Z * 0.8, p + Z * 1.5, p + Vector((0.15, 0.1, 2.1))], lambda f: 0.32 - 0.12 * f, COLOR, 8, col=(0.6, 0.42, 0.28))
    for k in range(7):  # the bonsai-like limbs, spreading wide, each ending in a flat cloud of leaves
        f = TAU * k / 7 + 0.3
        L = 0.75 + 0.3 * (k % 3)
        tubo(m, curva(p + Z * 1.8, p + polar(L * 0.5, f, 2.4), p + polar(L, f, 2.55)), lambda u: 0.12 - 0.07 * u, COLOR, 6, col=(0.6, 0.42, 0.28))
        mata(m, p + polar(L, f, 2.6), (0.7, 0.7, 0.3), 34, 0.42)
        mata(m, p + polar(L * 0.5, f + 0.4, 2.85), (0.6, 0.6, 0.28), 26, 0.42)
    mata(m, p + Z * 3.05, (0.9, 0.9, 0.38), 44, 0.42)
    for k in range(10):
        mata(m, p + polar(0.9, TAU * k / 10, 0.8), (0.3, 0.3, 0.3), 6, 0.3) if k % 2 else torno(m, p + polar(0.9, TAU * k / 10, 0.8), [(0.05, 0), (0.06, 0.15), (0.01, 0.25)], 6, COLOR, (0.7, 0.5, 1.0))
    jardinera(m, 100, 160)
    jardinera(m, 178, 228, que=1)
    jardinera(m, 250, 310, que=2)
    jardinera(m, 20, 52, 0.9, 3)
    jardinera(m, 315, 343, 0.9, 1)
    banco_ventana(m, 160, 178, 1.1)
    banco_ventana(m, 228, 250, 1.1)
    banco_ventana(m, 36, 76, 1.8)
    pergola(m, 26, 86, 3.1)


def suelo_sensorial(m):
    """The sensory garden's ground (S07-R02): a wide cobble path from the door round the front, and moss between it and
    the rim."""
    eje = suave_abierto([Vector(v) for v in ((5.0, 0.7, 0.012), (3.7, -0.4, 0.012), (2.7, -1.6, 0.012), (1.3, -2.6, 0.012), (-0.5, -3.1, 0.012), (-2.2, -3.2, 0.012))])
    n = len(eje) - 1
    for i in range(n):
        a, b = eje[i], eje[i + 1]
        l = Vector((a.y - b.y, b.x - a.x, 0)).normalized()  # towards the rim
        ra, rb = E(368 - 108 * i / n, 0.985, 0.012), E(368 - 108 * (i + 1) / n, 0.985, 0.012)
        if (ra - a).dot(l) > 0.7:
            m.add([a + l * 0.6, b + l * 0.6, rb, ra], [(0, 1, 2, 3)], COLOR, m.var((0.45, 0.58, 0.22), 0.05), fija=True)
        m.add([a - l * 0.68, b - l * 0.68, b + l * 0.68, a + l * 0.68], [(0, 1, 2, 3)], COLOR, (0.74, 0.62, 0.52), fija=True)
        for j in range(3):
            q = a.lerp(b, m.rng.random()) + l * (-0.5 + 0.5 * j + m.rng.uniform(-0.1, 0.1))
            torno(m, q, [(m.rng.uniform(0.12, 0.19), 0), (0.13, 0.03), (0.01, 0.04)], 7, COLOR, m.var((0.92, 0.84, 0.78), 0.06))


def r32_sensorial(m):
    # the stream: from a little waterfall at the front-left, along the front and up round the flower island
    rio = [Vector(v) for v in ((-4.5, -1.7, 0), (-2.9, -2.1, 0), (-1.1, -2.0, 0), (0.5, -1.5, 0), (1.7, -0.5, 0), (2.2, 0.8, 0))]
    rio = suave_abierto(rio)
    for a, b in zip(rio, rio[1:]):
        d = (b - a).normalized()
        l = Vector((-d.y, d.x, 0))
        for s in (-1, 1):
            c_ = a.lerp(b, 0.5) + l * s * 0.55
            caja(m, c_ + Z * 0.15, (0.2, (b - a).length + 0.08, 0.3), COLOR, (0.86, 0.6, 0.36), M=giro(math.atan2(d.y, d.x) - math.pi / 2, c_) @ Matrix.Translation(-c_))
        m.add([a - l * 0.46 + Z * 0.2, b - l * 0.46 + Z * 0.2, b + l * 0.46 + Z * 0.2, a + l * 0.46 + Z * 0.2], [(0, 1, 2, 3)], COLOR, (0.24, 0.62, 0.88), fija=True)
    torno(m, rio[-1] + Z * 0.01, [(0.9, 0), (0.9, 0.3), (0.78, 0.3), (0.78, 0.2), (0.01, 0.2)], 16, COLOR, (0.86, 0.6, 0.36))  # the pond it ends in
    torno(m, rio[-1] + Z * 0.21, [(0.78, 0), (0.01, 0.002)], 16, COLOR, (0.24, 0.62, 0.88))
    for k in range(0, len(rio), 3):
        torno(m, rio[k] + Z * 0.21 + Vector((0.1, 0.1, 0)), [(0.12, 0), (0.01, 0.01)], 10, COLOR, (0.3, 0.6, 0.25))
    caja(m, rio[0] + Vector((-0.4, 0, 0.5)), (0.6, 1.2, 1.0), PIEDRA, (0.85, 0.8, 0.72))
    tubo(m, [rio[0] + Vector((-0.1, 0, 1.0)), rio[0] + Vector((0.1, 0, 0.6)), rio[0] + Vector((0.15, 0, 0.22))], 0.15, COLOR, 6, col=(0.55, 0.82, 0.98))
    # the flower island the stream goes round: a kidney bed of tall leaves, yellow, pink and lavender flowers
    isla = suave_abierto([Vector(v) for v in ((-2.9, -0.9, 0), (-0.9, -1.1, 0), (0.6, -0.3, 0), (1.0, 0.9, 0), (-0.4, 1.3, 0), (-2.4, 0.5, 0), (-2.9, -0.9, 0))])[:-1]
    ci = Vector((-0.9, 0.1, 0))
    for a, b in zip(isla, isla[1:] + isla[:1]):
        m.add([a, b, b + Z * 0.3, a + Z * 0.3], [(0, 1, 2, 3)], COLOR, (0.86, 0.6, 0.36), fija=True)
        m.add([a + Z * 0.3, b + Z * 0.3, ci + Z * 0.34], [(0, 1, 2)], COLOR, (0.36, 0.5, 0.2), fija=True)
    for k in range(34):
        q = ci + Vector((m.rng.uniform(-1.9, 1.6) * 0.9, m.rng.uniform(-0.9, 1.0) * 0.9, 0.32))
        if k % 4 == 0:
            mata(m, q, (0.5, 0.5, 0.6), 12, 0.4)
        else:
            col = ((1.0, 0.85, 0.2), (0.95, 0.55, 0.75), (0.7, 0.5, 1.0))[k % 3]
            for _ in range(3):
                r = q + Vector((m.rng.uniform(-0.2, 0.2), m.rng.uniform(-0.2, 0.2), 0))
                tubo(m, [r, r + Z * 0.35], 0.015, COLOR, 3, col=(0.35, 0.55, 0.25))
                bola(m, r + Z * 0.4, 0.09, 6, 4, mat=COLOR, col=m.var(col, 0.08))
    suelo_sensorial(m)
    jardinera(m, 110, 170)
    jardinera(m, 185, 230, que=2)
    jardinera(m, 250, 300, que=1)
    banco_ventana(m, 140, 185, 1.1)
    pergola(m, 26, 86, 3.1)
    for q in ((3.0, 2.3), (3.8, 1.9), (2.2, 2.6)):
        puf_m(m, (*q, 0), 0.35, CREMA if q[0] > 1 else MORADO)
    for k in range(3):
        lampara_colgante(m, dentro(40 + 14 * k, 1.4) + Z * 2.9)


def suave_abierto(pts, n=3):
    for _ in range(n):
        q = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            q += [a.lerp(b, 0.25), a.lerp(b, 0.75)]
        pts = q + [pts[-1]]
    return pts


# Every room: its sheet, how to furnish it, its shell (sala: walls and the flower ceiling; jardin: open terrace) and its
# back niches (see bahias).
# ── S07-R03 huerto comunitario elevado ─────────────────────────────────────────────────────


def cultivo(m, p, que):
    """One plant of a kitchen-garden bed at p: lettuce, tomato on its cane, purple cabbage, chard, climbers on a trellis."""
    p = Vector(p)
    if que == "lechuga":
        for k in range(7):
            f = TAU * k / 7 + m.rng.random()
            ramo(m, p + polar(0.12, f, 0.12), polar(1, f, 0.9), 0.42, mat=FOLLAJE, col=m.var((0.8, 1.0, 0.45), 0.08))
    elif que == "col":  # a small purple head, purple leaves round it and a ruff of green ones
        bola(m, p + Z * 0.14, (0.1, 0.09), 8, 5, mat=COLOR, col=m.var((0.52, 0.22, 0.55), 0.06))
        for k in range(5):
            f = TAU * k / 5 + m.rng.random()
            ramo(m, p + polar(0.13, f, 0.16), polar(1, f, 1.2), 0.2, mat=FOLLAJE, col=m.var((1.0, 0.45, 1.0), 0.06))
            ramo(m, p + polar(0.22, f + 0.6, 0.14), polar(1, f + 0.6, 0.7), 0.3, mat=FOLLAJE, col=m.var((0.7, 1.0, 0.5), 0.08))
    elif que == "acelga":
        for k in range(6):
            f = TAU * k / 6 + m.rng.random()
            tubo(m, [p, p + polar(0.08, f, 0.3)], 0.012, COLOR, 3, col=(0.85, 0.25, 0.3))
            ramo(m, p + polar(0.12, f, 0.4), polar(1, f, 1.6), 0.4, mat=FOLLAJE, col=m.var((0.6, 0.95, 0.45), 0.08))
    elif que == "tomate":
        tubo(m, [p, p + Z * 1.05], 0.018, COLOR, 4, col=(0.8, 0.6, 0.36))
        for k in range(7):
            f, z = TAU * k / 7 + m.rng.random(), 0.25 + 0.11 * k
            ramo(m, p + polar(0.16, f, z), polar(1, f, 0.8), 0.4, mat=FOLLAJE, col=m.var((0.65, 1.0, 0.45), 0.08))
            if k % 3 != 1:
                bola(m, p + polar(0.2, f + 0.8, z - 0.05), 0.1, 6, 4, mat=COLOR, col=m.var((0.92, 0.2, 0.12), 0.06))
    else:  # trepadora: three canes tied at the top, leaves up them, a few purple flowers
        for k in range(3):
            tubo(m, [p + polar(0.22, TAU * k / 3, 0), p + Z * 1.7], 0.016, COLOR, 4, col=(0.8, 0.6, 0.36))
        for k in range(12):
            f, z = m.rng.random() * TAU, m.rng.uniform(0.2, 1.6)
            ramo(m, p + polar(0.24 * (1 - z / 1.9), f, z), polar(1, f, 0.6), 0.42, mat=FOLLAJE, col=m.var((0.7, 1.0, 0.45), 0.08))
        for k in range(3):
            ramo(m, p + polar(0.12, m.rng.random() * TAU, m.rng.uniform(0.8, 1.5)), polar(1, m.rng.random() * TAU, 0.3), 0.2, mat=GLICINA, col=(0.85, 0.7, 1.0))


def bancal(m, eje, ancho=1.0, alto=0.55, cultivos=("lechuga",), filas=2):
    """A curved raised bed along a centre line (S07-R03): honey plank walls with a pale rim, dark soil, its crops in
    rows; the crops change along it in the order given."""
    eje = [Vector(q) for q in eje]
    n = len(eje) - 1
    lados = []
    for i, q in enumerate(eje):
        d = (eje[min(i + 1, n)] - eje[max(i - 1, 0)]).normalized()
        l = Vector((-d.y, d.x, 0))
        w = ancho / 2 * (0.5 + 0.5 * min(1.0, 4.0 * min(i, n - i) / n) ** 0.5)  # rounded ends
        lados.append((q - l * w, q + l * w))
    cara = lambda ps, mat, col: m.add(ps, [(0, 1, 2, 3), (3, 2, 1, 0)], mat, col, fija=True)
    for (a0, a1), (b0, b1) in zip(lados, lados[1:]):
        cara([a0, b0, b0 + Z * alto, a0 + Z * alto], TABLA, m.var(MAD_P, 0.04))
        cara([a1, b1, b1 + Z * alto, a1 + Z * alto], TABLA, m.var(MAD_P, 0.04))
        cara([a0 + Z * (alto - 0.05), b0 + Z * (alto - 0.05), b1 + Z * (alto - 0.05), a1 + Z * (alto - 0.05)], COLOR, m.var((0.3, 0.2, 0.13), 0.03))
    for a0, a1 in (lados[0], lados[-1]):
        cara([a0, a1, a1 + Z * alto, a0 + Z * alto], TABLA, m.var(MAD_P, 0.04))
    borde = [a + Z * alto for a, _ in lados] + [b + Z * alto for _, b in lados[::-1]]
    palo(m, borde, 0.1, 6, m.var(MAD_C, 0.03), cerrado=True)
    for (a0, a1), (b0, b1) in zip(lados, lados[1:]):  # the rim's flat top, a hand wide
        for a, b, a_, b_ in ((a0, b0, a1, b1), (a1, b1, a0, b0)):
            ia, ib = a + (a_ - a).normalized() * 0.17, b + (b_ - b).normalized() * 0.17
            cara([a + Z * (alto + 0.02), b + Z * (alto + 0.02), ib + Z * (alto + 0.02), ia + Z * (alto + 0.02)], TABLA, m.var(MAD_C, 0.03))
    palo(m, [q + Z * (alto * 0.45) for q in borde], 0.045, 5, m.var(MAD_C, 0.03), cerrado=True)
    tubo(m, [a + Z * 0.04 for a, _ in lados], 0.02, LUZ, 3, col=ORO_L)
    paso = 0.44
    for i in range(n):
        a, b = eje[i], eje[i + 1]
        d = (b - a).normalized()
        l = Vector((-d.y, d.x, 0))
        que = cultivos[min(len(cultivos) - 1, i * len(cultivos) // n)]
        w = (lados[i][1] - lados[i][0]).length / 2 - 0.24
        for k in range(max(1, round((b - a).length / paso))):
            q = a.lerp(b, (k + 0.5) / max(1, round((b - a).length / paso)))
            for f in ([0.0] if w < 0.12 or filas == 1 else [-1.0, 1.0] if filas == 2 and que in ("trepadora", "tomate") else [-1.0, 0.0, 1.0]):
                with en_sitio(m, q + l * (w * f) + Z * (alto - 0.05), 0.0, 1.3):  # the sheet draws them big
                    cultivo(m, (0, 0, 0), que)


def arcada_jardin(m, t0, t1, n, alto=3.0, d=0.15):
    """The kitchen garden's pergola: a run of tall honey arches along the rim, a rail over them, vines and wisteria."""
    ts = [t0 + (t1 - t0) * i / n for i in range(n + 1)]
    for i, t in enumerate(ts):
        q = dentro(t, d)
        palo(m, [q + Z * 0.0, q + Z * 1.0, q + Z * (alto - 1.0)], lambda f: 0.24 - 0.06 * f, 8, m.var(MAD_C, 0.03))
        if i == n:
            break
        arco = [dentro(t + (ts[i + 1] - t) * k / 12, d) + Z * (alto - 1.0 + 1.0 * math.sin(math.pi * k / 12) ** 0.6) for k in range(13)]
        palo(m, arco, 0.19, 8, m.var(MAD_C, 0.03))
        palo(m, [q2 - Z * 0.28 * math.sin(math.pi * k / 12) for k, q2 in enumerate(arco)][2:11], 0.05, 5, MAD_C)
        for k in range(1, 12):
            if k % 2 == 0:
                mata(m, arco[k] + Z * 0.16, (0.45, 0.45, 0.3), 8, 0.5)
            if k % 4 == 1:
                for j in range(1, 3):  # leaves hanging from the arch
                    ramo(m, arco[k] - Z * (0.25 * j) + Vector((m.rng.uniform(-0.15, 0.15), m.rng.uniform(-0.15, 0.15), 0)), (m.rng.uniform(-1, 1), m.rng.uniform(-1, 1), 0.3), 0.4, mat=FOLLAJE, col=m.var((0.75, 1.0, 0.45), 0.1))
        if i % 3 == 1:
            for k in range(8):
                q2 = arco[m.rng.randrange(3, 10)]
                for j in range(4):
                    ramo(m, q2 - Z * (0.2 + 0.22 * j) + Vector((m.rng.uniform(-0.1, 0.1), m.rng.uniform(-0.1, 0.1), 0)), (m.rng.uniform(-1, 1), m.rng.uniform(-1, 1), 0.2), 0.28 * (1 - j * 0.12), mat=GLICINA, col=m.var((0.85, 0.7, 1.0), 0.1))
        # a rib from the arch's crown inwards, as the sheet's pergola leans over the beds
        c0 = arco[6]
        c1 = dentro(t + (ts[i + 1] - t) / 2, d + 1.5) + Z * (alto + 0.25)
        palo(m, curva(c0, c0.lerp(c1, 0.5) + Z * 0.25, c1, 6), 0.08, 5, MAD_C)
        mata(m, c1, (0.55, 0.55, 0.34), 10, 0.5)
        mata(m, c0.lerp(c1, 0.5) + Z * 0.2, (0.5, 0.5, 0.3), 8, 0.5)


def armario_herramientas(m, p, a, w=1.7, h=2.5):
    """The tool cupboard (S07-R03): an arched honey niche with a rail of spades, a fork, a rake and a hoe."""
    with en_sitio(m, p, a):
        caja(m, (0, 0.2, h / 2), (w, 0.12, h), TABLA, MAD_P)
        for sx in (-1, 1):
            caja(m, (sx * (w / 2 - 0.08), 0, h / 2 - 0.2), (0.16, 0.5, h - 0.4), TABLA, MAD_C)
        arco = [(w / 2 * math.cos(math.pi * i / 12) * 0.92, 0.0, h - 0.5 + 0.5 * math.sin(math.pi * i / 12)) for i in range(13)]
        palo(m, [Vector(q) for q in arco], 0.11, 7, MAD_C)
        tubo(m, [Vector((x * 0.86, -0.06, z - 0.12)) for x, _, z in arco], 0.025, LUZ, 4, col=ORO_L)
        caja(m, (0, 0.1, 1.75), (w - 0.4, 0.06, 0.07), COLOR, (0.8, 0.55, 0.32))
        caja(m, (0, 0.0, 0.05), (w, 0.5, 0.1), TABLA, MAD_C)
        for k, x in enumerate((-0.48, -0.16, 0.16, 0.48)):
            tubo(m, [(x, 0.06, 0.75), (x, 0.06, 1.85)], 0.022, COLOR, 5, col=(0.85, 0.62, 0.38))
            if k == 0:  # spade
                caja(m, (x, 0.06, 0.55), (0.2, 0.02, 0.36), METAL, (0.75, 0.76, 0.78))
            elif k == 1:  # fork
                for dx in (-0.07, 0.0, 0.07):
                    tubo(m, [(x + dx, 0.06, 0.75), (x + dx, 0.06, 0.42)], 0.012, METAL, 4, col=(0.75, 0.76, 0.78))
                caja(m, (x, 0.06, 0.75), (0.18, 0.02, 0.03), METAL, (0.75, 0.76, 0.78))
            elif k == 2:  # rake
                caja(m, (x, 0.06, 0.72), (0.3, 0.02, 0.03), METAL, (0.75, 0.76, 0.78))
                for j in range(6):
                    tubo(m, [(x - 0.13 + 0.052 * j, 0.06, 0.72), (x - 0.13 + 0.052 * j, 0.04, 0.62)], 0.008, METAL, 3, col=(0.75, 0.76, 0.78))
            else:  # hoe
                caja(m, (x + 0.05, 0.06, 0.72), (0.16, 0.02, 0.1), METAL, (0.75, 0.76, 0.78))


def semillero(m, p, a, w=2.3, d=1.05, luz=True):
    """The seedling table (S07-R03): a honey table of trays of sprouts under a light bar on two hoops."""
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.72), (w, d, 0.1), TABLA, MAD_C)
        for sx in (-1, 1):
            for sy in (-1, 1):
                caja(m, (sx * (w / 2 - 0.1), sy * (d / 2 - 0.1), 0.34), (0.12, 0.12, 0.68), TABLA, MAD_C)
        caja(m, (0, 0, 0.25), (w - 0.25, d - 0.2, 0.05), TABLA, MAD_P)
        for k in range(4):
            x = -w / 2 + 0.3 + (w - 0.6) * k / 3
            caja(m, (x, 0, 0.8), (0.44, d - 0.22, 0.07), COLOR, (0.4, 0.3, 0.22))
            for j in range(10):
                ramo(m, (x + m.rng.uniform(-0.15, 0.15), -(d - 0.4) / 2 + (d - 0.4) * j / 9, 0.92), (m.rng.uniform(-0.4, 0.4), m.rng.uniform(-0.4, 0.4), 1), 0.2, mat=FOLLAJE, col=m.var((0.75, 1.0, 0.45), 0.1))
        if luz:
            for sx in (-1, 1):
                tubo(m, [(sx * (w / 2 - 0.06), sy * (d / 2 - 0.08), 0.77) for sy in (-1,)] + [(sx * (w / 2 - 0.06), -(d / 2 - 0.08), 1.25), (sx * (w / 2 - 0.06), 0, 1.4), (sx * (w / 2 - 0.06), d / 2 - 0.08, 1.25), (sx * (w / 2 - 0.06), d / 2 - 0.08, 0.77)], 0.02, METAL, 5, col=(0.8, 0.8, 0.82))
            tubo(m, [(-w / 2 + 0.06, 0, 1.4), (w / 2 - 0.06, 0, 1.4)], 0.035, LUZ, 5, col=(1.0, 0.92, 0.7))


def r33_huerto(m):
    """S07-R03 — huerto comunitario elevado: three nested curved beds (climbers along the rim, lettuce and tomato, purple
    cabbage), a seedling bed, the tool cupboard, shelves of pots and sacks, the sink, the seedling table, the pergola."""
    # the outer bed along the rim from the back-left round the windows' end, with its climbers on canes
    bancal(m, [dentro(t, 1.05) for t in range(98, 206, 6)], 1.35, 0.9, ("trepadora", "col", "lechuga", "trepadora", "acelga"))
    # the middle bed, sweeping from the middle down to the left: lettuce, then tomatoes at its head
    bancal(m, suave_abierto([Vector(v) for v in ((0.1, 0.5, 0), (-1.0, 0.45, 0), (-2.1, 0.1, 0), (-2.9, -0.6, 0), (-3.4, -1.4, 0))]), 1.25, 0.75, ("tomate", "col", "lechuga", "tomate", "lechuga"))
    # the front bed along the rail: greens and purple cabbage
    bancal(m, suave_abierto([Vector(v) for v in ((-2.6, -2.5, 0), (-1.4, -2.15, 0), (-0.1, -2.1, 0), (1.0, -2.45, 0), (1.7, -2.85, 0))]), 1.15, 0.65, ("lechuga", "col", "lechuga", "col", "acelga"))
    # the long seedling bed at the back, with its two hoops
    eje = [Vector((-0.3 + 0.33 * i, 2.85 - 0.05 * i, 0)) for i in range(8)]
    bancal(m, eje, 0.95, 0.5, ("lechuga", "acelga"))
    for q in (eje[1], eje[6]):
        tubo(m, [q + Vector((0, -0.45, 0.5)), q + Vector((0, -0.34, 1.0)), q + Vector((0, 0, 1.12)), q + Vector((0, 0.34, 1.0)), q + Vector((0, 0.45, 0.5))], 0.02, METAL, 5, col=(0.8, 0.8, 0.82))
    # the service corner by the door: tools, shelves of pots, sacks, the sink
    p = dentro(60, 0.7)
    armario_herramientas(m, p, hacia_centro(p))
    p = dentro(40, 0.65)
    estante(m, p, hacia_centro(p), w=1.25, h=2.1, baldas=4, que="ceramica")
    sacos(m, dentro(48, 1.35), 3)
    p = dentro(23, 0.75)
    with en_sitio(m, p, hacia_centro(p)):  # the sink: a honey cupboard, a steel top with two basins, taps, the purple towel
        caja(m, (0, 0, 0.44), (1.6, 0.66, 0.88), TABLA, MAD_C)
        caja(m, (0, 0, 0.9), (1.66, 0.7, 0.05), METAL, (0.78, 0.8, 0.82))
        for sx in (-1, 1):
            caja(m, (sx * 0.38, -0.02, 0.915), (0.6, 0.44, 0.03), COLOR, (0.5, 0.53, 0.56))
            tubo(m, [(sx * 0.38, 0.26, 0.92), (sx * 0.38, 0.26, 1.28), (sx * 0.38, 0.08, 1.3), (sx * 0.38, 0.05, 1.18)], 0.025, METAL, 6, col=(0.8, 0.8, 0.82))
            caja(m, (sx * 0.4, -0.335, 0.45), (0.7, 0.02, 0.7), TABLA, MAD_P)
        caja(m, (-0.3, -0.36, 0.62), (0.26, 0.03, 0.42), TELA, MORADO)
    semillero(m, (2.7, -1.5, 0), G(-96))
    for t, e in ((86, 1.35), (77, 1.1), (312, 1.1)):
        planta(m, dentro(t, 0.8), e)
    arcada_jardin(m, 22, 200, 8, 3.3)


SALAS = {
    "S04-R01": (r01_pintura, "sala", 2), "S04-R02": (r02_ceramica, "sala", 2), "S04-R03": (r03_musica, "sala", 2),
    "S04-R04": (r04_danza, "sala", 5), "S04-R05": (r05_teatro, "sala", 4), "S05-R01": (r11_juegos, "sala", 3),
    "S05-R02": (r12_lectura, "sala", 4), "S05-R03": (r13_reuniones, "sala", 4), "S05-R04": (r14_meditacion, "sala", 3),
    "S06-R01": (r21_comedor, "sala", 6), "S06-R02": (r22_cocina, "sala", 1), "S06-R03": (r23_degustacion, "sala", 6),
    "S07-R01": (r31_jardin, "jardin", 2), "S07-R02": (r32_sensorial, "jardin", 2), "S07-R03": (r33_huerto, "jardin", 2),
}

# The sheet's panels: (left, top, right, bottom) as fractions of its width and height.
PANELES = {
    "iso": (0.004, 0.06, 0.522, 0.552), "planta": (0.532, 0.06, 0.757, 0.315), "techo": (0.761, 0.06, 0.997, 0.315),
    "suelo": (0.532, 0.318, 0.757, 0.55), "estructura": (0.761, 0.318, 0.997, 0.55),
    "frontal": (0.004, 0.563, 0.27, 0.772), "posterior": (0.273, 0.563, 0.527, 0.772),
    "izquierda": (0.531, 0.563, 0.761, 0.772), "derecha": (0.765, 0.563, 0.998, 0.772),
}
# sheets laid out a little otherwise
PANELES_SALA = {
    "S07-R03": {"iso": (0.004, 0.058, 0.510, 0.553), "planta": (0.515, 0.058, 0.750, 0.314), "techo": (0.756, 0.058, 0.997, 0.314),
                "suelo": (0.515, 0.316, 0.750, 0.553), "estructura": (0.756, 0.316, 0.997, 0.553),
                "frontal": (0.004, 0.563, 0.256, 0.76), "posterior": (0.261, 0.563, 0.506, 0.76),
                "izquierda": (0.511, 0.563, 0.750, 0.76), "derecha": (0.754, 0.563, 0.997, 0.76)},
}
# The sheets' four walls: «frontal» the back niches, «posterior» the front wall's storage niches, «izquierda» two
# windows, «derecha» the door; three sheets draw them otherwise (PAREDES_SALA).
PAREDES = {"frontal": lambda: (17, 95), "posterior": lambda: (F1[0], NF[1]), "izquierda": lambda: (ventanas()[0][0], ventanas()[1][1]), "derecha": lambda: (-45, 45)}
PAREDES_SALA = {
    "S04-R01": {"posterior": lambda: (ventanas()[1][0], ventanas()[2][1]), "izquierda": lambda: (N3[0], ventanas()[0][1])},
    "S06-R01": {"frontal": lambda: (ventanas()[0][0], ventanas()[2][1]), "posterior": lambda: (17, 95)},
    "S04-R02": {"frontal": lambda: (N2[0] - 10, N2[1] + 10), "posterior": lambda: (N1[0] - 12, N1[1] + 10)},  # shelves and figures; the kiln
}
SALA = ""


def pared(v):
    """The run of wall (t0, t1) a wall view of the room being built looks at."""
    return PAREDES_SALA.get(SALA, {}).get(v, PAREDES[v])()
# what each view needs built: the cut-away, the whole room without its ceiling, or one part of the shell
MONTAJE = {"iso": "corte", "planta": "entera", "frontal": "entera", "posterior": "entera", "izquierda": "entera", "derecha": "entera",
           "techo": "techo", "suelo": "suelo", "estructura": "estructura"}


# rooms whose floor flower is not the usual 2 m inlay: (radius, filled); the S05 rooms draw only its gold lines
FLORES = {"S04-R04": (2.7, False), "S04-R05": (2.3, False), "S05-R02": (2.7, False), "S05-R03": (2.7, False), "S05-R04": (2.7, False),
          "S06-R01": (2.2, False), "S06-R02": (2.2, False), "S06-R03": (2.5, False), "S07-R03": (2.8, False)}
FLOR_R = (2.0, False)
JARDIN = False  # the room being built is an open garden: its sheet's elevations look at it from outside


def preparar(sala):
    """Sets a room's bays and floor flower; gives its furnishing function and its kind."""
    global FLOR_R, JARDIN, SALA
    SALA = sala
    amueblar, tipo, nichos = SALAS[sala]
    JARDIN = tipo == "jardin"
    bahias(nichos)
    FLOR_R = FLORES.get(sala, (2.0, False))
    return amueblar, tipo


# the gardens' elevations (S07 «alzados») and their underside («estructura inferior»): the camera's direction
ALZADOS = {"frontal": (0, -1, 0), "posterior": (0, 1, 0), "izquierda": (-1, 0, 0), "derecha": (1, 0, 0), "estructura": (0.3, -1, -0.38)}  # where the camera stands


def pergola_techo(m):
    """The gardens' «techo»: the open flower ribs of the pergola seen from above, vines on them."""
    techo(m, 2.6, abierto=True)


def montar(sala, que):
    """A room's mesh as a view needs it (MONTAJE)."""
    amueblar, tipo = preparar(sala)
    global CORTE, SIN_PATAS
    CORTE = que == "corte"
    SIN_PATAS = que == "entera"  # the plan and the wall panels: the sheets draw nothing under the floor
    m = MallaSala(sala + que, 7)
    if tipo == "jardin":
        if que == "techo":
            pergola_techo(m)
        elif que == "suelo":
            suelo(m, flor=FLORES.get(SALA, (3.3, False)))
            if amueblar is r32_sensorial:
                suelo_sensorial(m)
        else:
            terraza(m)
            if que in ("corte", "entera"):
                amueblar(m)
    elif que in ("techo", "suelo", "estructura"):
        cascara(m, solo=que)
        if que == "suelo" and amueblar is r05_teatro:  # the sheet's floor plan keeps the stage's platform
            escenario(m, *N1, solo_tarima=True)
    else:
        cascara(m, corte=que == "corte", con_techo=False)
        amueblar(m)
    return m


def vista(nombre, ruta, w, h, px):
    s = bpy.context.scene
    cam = s.camera
    s.render.resolution_y, s.render.resolution_x = px, round(px * w / h)
    cam.data.type = "ORTHO"
    cam.data.clip_start, cam.data.clip_end = 0.1, 500
    lejos = 100
    if nombre == "iso" and JARDIN:  # the gardens' general view: from higher, down to the legs' feet
        d, c = Vector((-0.17, -1.0, 0.7)).normalized(), Vector((0.6, 0.0, 0.3))
        cam.data.ortho_scale = 15.0
    elif nombre == "iso":
        d = VISTA_ISO
        c = Vector((0.75, 0.0, 1.15))
        cam.data.ortho_scale = 14.0
    elif JARDIN and nombre in ALZADOS:  # a garden's elevation: the whole terrace from outside
        d, c = Vector(ALZADOS[nombre]).normalized(), Vector((0.7, 0, -1.2 if nombre == "estructura" else 0.6))
        cam.data.ortho_scale = 15.5 if nombre in ("frontal", "posterior", "estructura") else 12.6
    elif nombre in PAREDES:
        ta, tb = pared(nombre)
        a, b = E(ta), E(tb)
        fuera = Vector((b.y - a.y, a.x - b.x, 0)).normalized()
        if fuera.dot(a + b) < 0:
            fuera = -fuera
        cam.data.ortho_scale = max((b - a).length + 0.9, 4.7 * w / h)
        d, c, lejos = -fuera, a.lerp(b, 0.5) + Z * (cam.data.ortho_scale * h / w * 0.4), 1.8
        cam.data.clip_start = 0.02
    elif nombre == "planta" and not JARDIN:  # the sheets' plan: from above with perspective, a little to the front, so the walls open out and show their inner faces (the back wall most)
        ojo, c = Vector((0.75, -4.6, 23.0)), Vector((0.75, 0.25, 0.6))
        cam.data.type, cam.data.lens = "PERSP", 56
        d, lejos = (ojo - c).normalized(), (ojo - c).length
    elif nombre == "techo":
        d, c = Vector((0, 0, -1)), Vector((0.75, 0, 0))
        cam.data.ortho_scale = 15.6
    else:
        d, c = Vector((0, 0, 1)), Vector((0.75, 0, 0))
        cam.data.ortho_scale = 15.6
    cam.location = c + d * lejos
    cam.rotation_euler = (0, 0, 0) if d.z > 0.99 else (math.pi, 0, 0) if d.z < -0.99 else (-d).to_track_quat("-Z", "Y").to_euler()
    s.render.filepath = ruta
    bpy.ops.render.render(write_still=True)


def estudio(v="iso"):
    """The sheets' light: warm and soft with gentle shadows; the plans flat (no cast shadows), the ceiling lit from below
    like a lamp shade."""
    s = bpy.context.scene
    s.render.film_transparent = True
    s.eevee.taa_render_samples = int(os.environ.get("MUESTRAS", "12"))
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (1.0, 0.93, 0.82, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = float(os.environ.get("CIELO_E", "0.5"))
    plano = v in ("planta", "suelo", "estructura") and not (JARDIN and v == "estructura")
    for o in list(s.objects):
        if o.type == "LIGHT":
            bpy.data.objects.remove(o)
    for rot, e, c in (((48, 0, -28), 2.5, (1, 0.92, 0.78)), ((60, 0, 150), 0.8, (1, 0.88, 0.76))):
        o = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
        o.data.energy, o.data.color = e * float(os.environ.get("SOL_E", "1")) * (0.55 if plano else 1), c
        o.data.angle = math.radians(12)
        o.data.use_shadow = not plano
        o.rotation_euler = [math.radians(a) for a in ((0, 0, 0) if plano else rot)]
        s.collection.objects.link(o)
    if v == "techo":
        luz = bpy.data.lights.new("bajo", "SUN")
        luz.energy, luz.color = 1.3, (1.0, 0.86, 0.7)
        o = bpy.data.objects.new("bajo", luz)
        o.rotation_euler = (math.pi, 0, 0)
        s.collection.objects.link(o)
    elif v in PAREDES or (JARDIN and v in ALZADOS):  # lit from the room's middle, like a lamp on each wall
        luz = bpy.data.lights.new("frente", "SUN")
        luz.energy, luz.color = 1.6, (1.0, 0.9, 0.75)
        o = bpy.data.objects.new("frente", luz)
        if JARDIN:  # from behind the camera
            dx, dy, dz = ALZADOS[v]
            o.rotation_euler = (Vector((dx, dy, 0.5 if dz == 0 else dz))).to_track_quat("Z", "Y").to_euler()
        else:
            ta, tb = pared(v)
            mid = E(ta).lerp(E(tb), 0.5)
            o.rotation_euler = (Vector((-mid.x, -mid.y, 0.5))).to_track_quat("Z", "Y").to_euler()
        s.collection.objects.link(o)


def comparar(salida, lamina, panel, ren, alto=560):
    from PIL import Image
    a = Image.open(lamina).convert("RGB")
    W, Hh = a.size
    a = a.crop((round(panel[0] * W), round(panel[1] * Hh), round(panel[2] * W), round(panel[3] * Hh)))
    b0 = Image.open(ren).convert("RGBA")
    b = Image.new("RGB", b0.size, (255, 255, 255))
    b.paste(b0, mask=b0.split()[3])
    w = round(a.width * alto / a.height)
    a, b = a.resize((w, alto)), b.resize((w, alto))
    out = Image.new("RGB", (w, alto * 2 + 8), (255, 255, 255))
    out.paste(a, (0, 0))
    out.paste(b, (0, alto + 8))
    out.save(salida, quality=88)


if __name__ == "__main__":
    modo, *resto = sys.argv[sys.argv.index("--") + 1:]
    if modo == "exportar":
        from residencias_salas import CRISTAL, sabana
        VENTANA = (CRISTAL, (0.85, 0.93, 1.0))
        os.makedirs(resto[0], exist_ok=True)
        for sala in (resto[1].split(",") if len(resto) > 1 and resto[1] else SALAS):
            amueblar, tipo = preparar(sala)
            escena()
            m = MallaSala(sala, 7)
            if tipo == "jardin":
                terraza(m)
                pergola_techo(m)
            else:
                cascara(m)
            amueblar(m)
            f = Malla("fondo", 3)
            sabana(f, A + 3)
            ruta = os.path.join(resto[0], f"convivencia-{sala}.glb.gz")
            escribir_glb(ruta, [(sala, m.objeto(L=0)), ("sabana", f.objeto(L=1))])
            print("GLB", sala, m.tris(0), f.tris(1), os.path.getsize(ruta), flush=True)
    if modo == "obstaculos":  # the big furniture as circles of each room's plan, for the walk inside (salas-interiores.ts)
        import numpy as np
        celda, filas = 0.3, []
        for sala in SALAS:
            amueblar, tipo = preparar(sala)
            escena()
            m = Malla(sala, 7)
            amueblar(m)
            pts = puntos_de([m], techo=5)
            pts = pts[(pts[:, 2] > 0.55) & (pts[:, 2] < 1.55)]
            celdas = sorted({(int(math.floor(x / celda)), int(math.floor(y / celda))) for x, y, _ in pts})
            cs = []
            for i, j in celdas:
                x, y = (i + 0.5) * celda, (j + 0.5) * celda
                if fuera_de(x, y, 1.1) or (x > A - 1.6 and abs(y) < 1.4):
                    continue  # outside the oval, or in the lane from the door
                cs.append(f"[{x:.2f}, {y:.2f}]")
            filas.append(f'  "{sala}": [{", ".join(cs)}],')
            print("OBST", sala, len(cs), flush=True)
        with open(resto[0], "w") as f:
            f.write("// Generated by tools/blender/convivencia_salas.py -- obstaculos: do not edit. The cells of each\n"
                    "// Centro de Convivencia room where furniture stands between knee and head height, in the room's plan.\n"
                    f"export const CELDA_OBSTACULOS = {celda};\n"
                    "export const OBSTACULOS_CONVIVENCIA: Readonly<Record<string, readonly (readonly [number, number])[]>> = {\n"
                    + "\n".join(filas) + "\n};\n")
    if modo == "vistas":  # -- vistas <dir> [rooms] [views]: each view under its sheet's panel, <room>-<view>-comparacion.jpg
        from PIL import Image
        import time
        salida = resto[0]
        os.makedirs(salida, exist_ok=True)
        salas = resto[1].split(",") if len(resto) > 1 and resto[1] else list(SALAS)
        vistas = resto[2].split(",") if len(resto) > 2 and resto[2] else list(PANELES)
        px = int(os.environ.get("PX", "560"))
        for sala in salas:
            lam = os.path.join(DIR, sala + ".jpg")
            W, Hh = Image.open(lam).size
            for que in dict.fromkeys(MONTAJE[v] for v in vistas):
                t0 = time.time()
                escena()
                m = montar(sala, que)
                m.objeto()
                for v in vistas:
                    if MONTAJE[v] != que:
                        continue
                    estudio(v)
                    pn = PANELES_SALA.get(sala, PANELES)[v]
                    ruta = os.path.join(salida, f"{sala}-{v}.png")
                    vista(v, ruta, (pn[2] - pn[0]) * W, (pn[3] - pn[1]) * Hh, px)
                    comparar(os.path.join(salida, f"{sala}-{v}-comparacion.jpg"), lam, pn, ruta)
                    print("VISTA", sala, v, round(time.time() - t0), flush=True)
