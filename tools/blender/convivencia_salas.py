# The rooms of «SAB-005 — Centro de Convivencia», the INTERIOR scene (Berón 2026-12-21: «son mundos aparte»): every room is
# built standalone, after its sheet S04-R01 … S07-R02 (docs/design/referencias/convivencia/), with a painted savanna
# outside its windows instead of the real tree. All the rooms share one shell (the sheets' «estructura»): an oval floor
# with a short neck to the door on the right (+x), living Y-posts with moss, arched windows with tracery, arched niches,
# a thick rim beam with joinery blocks, gold light lines, a plank floor with an eight-petal inlay and a translucent
# eight-petal flower ceiling. Each room then furnishes it.
#
#   python3 tools/blender/convivencia_salas.py -- vistas <out dir> [R01,R02,...] [iso,planta,techo]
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
H = 4.1              # the walls up to the rim beam
GROSOR = 0.35        # wall thickness
CUELLO = (A + 1.8, 1.2)  # the door's neck: how far it reaches and its half-width
TECHO = 1.1          # the flower ceiling's rise over the rim

# The palette of the room sheets.
MIEL = (0.88, 0.66, 0.44)      # the honey wood of posts, frames and the rim
PARED = (0.5, 0.32, 0.19)    # the plank walls
TARIMA = (0.9, 0.72, 0.52)   # the floor planks
MUSGO_C = (0.38, 0.5, 0.16)  # the moss on the posts and the rim
ORO_L = (1.0, 0.72, 0.3)      # the glowing gold lines
LILA = (1.0, 0.9, 0.8)         # the ceiling's translucent petals, glowing cream from below
CIELO = (0.9, 0.95, 1.0)      # the pale sky in the windows
VENTANA = None  # the panes' (material, colour) if not the sheets' pale sky: the game's rooms see the savanna through glass

# The bays round the oval: (from, to) in degrees of the oval's parameter, and what fills them. 0° is the door.
N1, N2, NF = (17, 45), (45, 82), (306, 343)  # the narrow niche by the door, the feature niche, the front one
BAHIAS = [(-17, 17, "puerta"), (*N1, "nicho"), (*N2, "nicho"), (82, 114, "ventana"), (114, 147, "ventana"), (147, 180, "ventana"),
          (180, 214, "ventana"), (214, 234, "nicho"), (234, 270, "nicho"), (270, 306, "nicho"), (306, 343, "nicho")]


def curva(a, b, c, n=8):
    """A quadratic Bézier from a to c pulled towards b."""
    return [a * (1 - f) ** 2 + b * 2 * f * (1 - f) + c * f * f for f in (i / n for i in range(n + 1))]


def E(t, s=1.0, z=0.0):
    """The point of the oval at parameter t (degrees), s = 1 its inner face (s < 1 inside)."""
    t = G(t)
    return Vector((A * s * math.cos(t), B * s * math.sin(t), z))


def normal(t):
    t = G(t)
    return Vector((math.cos(t) / A, math.sin(t) / B, 0)).normalized()


def dentro(t, d):
    """d metres inside the wall at t."""
    return E(t) - normal(t) * d


def hacia_centro(p):
    return math.atan2(-p.y, -p.x)


# ── The shell ────────────────────────────────────────────────────────────────────────────────────────────────────────


def hueco(tipo, u):
    """The opening of a bay at u (0..1 across it): (from z, to z) or None where the wall is whole."""
    if tipo == "ventana":
        m0, zb, zs, za = 0.1, 0.55, 2.35, 3.55
    elif tipo == "puerta":
        m0, zb, zs, za = 0.2, 0.0, 2.3, 3.25
    else:
        return None
    if u < m0 or u > 1 - m0:
        return None
    x = (u - m0) / (1 - 2 * m0) * 2 - 1
    return zb, zs + (za - zs) * math.sqrt(max(0.0, 1 - x * x))


def muro(m, t0, t1, tipo, alto):
    """One bay of the plank wall with its opening cut out: inner face planked (u along, v up), outer face, sill, soffit."""
    n = 18
    abre = alto >= 2 and tipo in ("ventana", "puerta")
    for i in range(n):
        ua, ub = i / n, (i + 1) / n
        ta, tb = t0 + (t1 - t0) * ua, t0 + (t1 - t0) * ub
        h = hueco(tipo, (ua + ub) / 2) if abre else None
        if h:
            za, zb = (hueco(tipo, ua) or h)[1], (hueco(tipo, ub) or h)[1]
            tramos = ([(0.0, h[0], 0.0, h[0])] if h[0] > 0.01 else []) + [(za, alto, zb, alto)]
        else:
            tramos = [(0.0, alto, 0.0, alto)]
        la, lb = (E(ta) - E(t0)).length, (E(tb) - E(t0)).length
        oa, ob = normal(ta) * GROSOR, normal(tb) * GROSOR
        for z0, z1, w0, w1 in tramos:
            ia0, ib0, ib1, ia1 = E(ta, z=z0), E(tb, z=w0), E(tb, z=w1), E(ta, z=z1)
            m.add([ia0, ib0, ib1, ia1], [(0, 1, 2, 3)], COLOR, m.var(PARED, 0.05), fija=True)
            if i % 2 == 0:  # the seam between planks
                q0, q1 = E(ta, 0.999, z0), E(ta, 0.999, z1)
                m.add([q0, q0 + (E(tb) - E(ta)) * 0.08, q1 + (E(tb) - E(ta)) * 0.08, q1], [(0, 1, 2, 3)], COLOR, (0.56, 0.36, 0.2), fija=True)
            m.add([ib0 + ob, ia0 + oa, ia1 + oa, ib1 + ob], [(0, 1, 2, 3)], COLOR, (0.7, 0.5, 0.32), fija=True)
        if h:
            m.add([E(ta, z=za), E(ta, z=za) + oa, E(tb, z=zb) + ob, E(tb, z=zb)], [(0, 1, 2, 3)], COLOR, (0.85, 0.62, 0.4), fija=True)
            if h[0] > 0.01:
                m.add([E(ta, z=h[0]), E(tb, z=h[0]), E(tb, z=h[0]) + ob, E(ta, z=h[0]) + oa], [(0, 1, 2, 3)], COLOR, (0.9, 0.66, 0.42), fija=True)
        m.add([E(ta, z=alto), E(ta, z=alto) + oa, E(tb, z=alto) + ob, E(tb, z=alto)], [(0, 1, 2, 3)], COLOR, (0.8, 0.58, 0.36), fija=True)


def borde_hueco(tipo, t0, t1, d, zmin=0.0):
    """The opening's outline (left foot, up the arch, right foot), d metres inside the wall's face."""
    out = []
    for i in range(41):
        u = i / 40
        h = hueco(tipo, u) if tipo != "nicho" else nicho(u)
        if h:
            out.append(dentro(t0 + (t1 - t0) * u, d) + Z * h[1])
    if out:
        out = [Vector((out[0].x, out[0].y, max(zmin, (hueco(tipo, 0.5) or nicho(0.5))[0])))] + out + [Vector((out[-1].x, out[-1].y, max(zmin, (hueco(tipo, 0.5) or nicho(0.5))[0])))]
    return out


def nicho(u):
    """The arched niche of a solid bay (shelves stand in it), floor to arch."""
    m0 = 0.08
    if u < m0 or u > 1 - m0:
        return None
    x = (u - m0) / (1 - 2 * m0) * 2 - 1
    return 0.0, 2.6 + 1.05 * math.sqrt(max(0.0, 1 - x * x))


def marco_arco(m, tipo, t0, t1, alto):
    """The honey frame round an opening or niche, its glowing gold inner line, and a window's tracery and sky."""
    pts = borde_hueco(tipo, t0, t1, 0.02)
    if not pts or alto < 2:
        return
    tubo(m, pts, 0.2, COLOR, 8, col=m.var(MIEL, 0.04))
    for q in pts[2:-2:6]:  # moss along the frame
        bola(m, q - Z * 0.0 + (q - Vector((0, 0, q.z))).normalized() * -0.12, (0.13, 0.05), 6, 4, mat=COLOR, col=m.var(MUSGO_C, 0.12))
    tubo(m, borde_hueco(tipo, t0, t1, 0.22, 0.05), 0.045, LUZ, 5, col=ORO_L)
    if tipo != "ventana":
        return
    tm = (t0 + t1) / 2
    W = lambda u, z, d=0.12: dentro(t0 + (t1 - t0) * u, d) + Z * z
    tubo(m, [W(0.5, 0.55), W(0.5, 2.55)], 0.07, COLOR, 6, col=MIEL)  # the mullion
    for a, b in ((0.1, 0.5), (0.5, 0.9)):  # the two lights' arches
        tubo(m, [W(a + (b - a) * (0.5 - 0.5 * math.cos(math.pi * k / 12)), 2.05 + 0.5 * math.sin(math.pi * k / 12)) for k in range(13)], 0.06, COLOR, 5, col=MIEL)
    c = W(0.5, 3.0)
    lado = (W(0.62, 3.0) - W(0.38, 3.0)).normalized()
    tubo(m, [c + lado * 0.32 * math.cos(TAU * k / 16) + Z * 0.32 * math.sin(TAU * k / 16) for k in range(16)], 0.055, COLOR, 5, cerrado=True, col=MIEL)
    # the sky beyond the glass
    n = 12
    for i in range(n):
        ua, ub = 0.1 + 0.8 * i / n, 0.1 + 0.8 * (i + 1) / n
        ha, hb = hueco(tipo, ua + 1e-3) or (0.55, 2.35), hueco(tipo, ub - 1e-3) or (0.55, 2.35)
        pa, pb = E(t0 + (t1 - t0) * ua) + normal(t0) * (GROSOR * 0.6), E(t0 + (t1 - t0) * ub) + normal(t0) * (GROSOR * 0.6)
        m.add([pa + Z * 0.55, pb + Z * 0.55, pb + Z * hb[1], pa + Z * ha[1]], [(0, 1, 2, 3)], *(VENTANA or (COLOR, CIELO)), fija=True)


def poste(m, t, alto):
    """A living Y-post at the boundary t: a mossy trunk from under the floor, opening into two arms along the wall."""
    p = dentro(t, 0.05)
    lado = Vector((-normal(t).y, normal(t).x, 0))
    tubo(m, [p - Z * 0.9, p + Z * 0.2, p + Z * (alto * 0.55), p + Z * (alto - 0.6)], lambda f: 0.36 - 0.1 * f, COLOR, 9, col=m.var(MIEL, 0.04))
    for s in (-1, 1):
        tubo(m, curva(p + Z * (alto - 1.0), p + lado * s * 0.35 + Z * (alto - 0.1), p + lado * s * 0.95 + Z * (alto + 0.05)), lambda f: 0.24 - 0.1 * f, COLOR, 7, col=m.var(MIEL, 0.04))
    # moss in patches up the post and on its arms
    for k in range(int(10 + 8 * alto)):
        z = m.rng.uniform(-0.8, alto - 0.2)
        a = m.rng.uniform(-1.2, 1.2)
        q = p + (-normal(t) * math.cos(a) + lado * math.sin(a)) * 0.24 + Z * z
        bola(m, q, (m.rng.uniform(0.12, 0.24), 0.05), 7, 4, mat=COLOR, col=m.var(MUSGO_C, 0.12))
    tubo(m, [p - normal(t) * 0.27 + Z * 0.15, p - normal(t) * 0.27 + Z * (alto - 0.9)], 0.03, LUZ, 4, col=ORO_L)
    # under the floor: the post opens into a Y of roots holding the slab
    pie = p + normal(t) * 0.2 - Z * 0.9
    for s in (-1, 1):
        tubo(m, curva(pie, pie + lado * s * 0.6 - Z * 0.15, pie + lado * s * 1.5 + Z * 0.5), lambda f: 0.3 - 0.12 * f, COLOR, 7, col=m.var(MIEL, 0.05))
        for q in curva(pie, pie + lado * s * 0.6 - Z * 0.15, pie + lado * s * 1.5 + Z * 0.5)[1::2]:  # moss on the root itself
            bola(m, q - normal(t) * 0.18, (m.rng.uniform(0.1, 0.18), 0.05), 7, 4, mat=COLOR, col=m.var(MUSGO_C, 0.12))


def viga_borde(m, alto, cortes=()):
    """The thick rim beam on top of the walls, with its joinery blocks over the posts and moss along it."""
    n = 120
    for i in range(n):
        ta, tb = -17 + 360 * i / n, -17 + 360 * (i + 1) / n
        if any(a <= (ta + tb) / 2 <= b for a, b in cortes):
            continue
        pa, pb = E(ta, 1, alto) + normal(ta) * GROSOR / 2, E(tb, 1, alto) + normal(tb) * GROSOR / 2
        if abs((ta + tb) / 2) < 17:
            continue  # over the door: the neck's beam
        viga(m, pa + Z * 0.25, pb + Z * 0.25, 0.62, 0.5, mat=COLOR, col=m.var(MIEL, 0.03), testa=False)
        if i % 2 == 0:
            bola(m, pa.lerp(pb, 0.5) + Z * 0.5 + normal(ta) * m.rng.uniform(-0.25, 0.25), (m.rng.uniform(0.08, 0.16), 0.04), 10, 4, mat=COLOR, col=m.var(MUSGO_C, 0.12))
    for a0, a1 in ((18, 343),) if not cortes else ((18, min(a for a, _ in cortes)), (max(b for _, b in cortes), 343)):
        musgo = [E(t, 1, alto + 0.5) + normal(t) * (GROSOR / 2 + 0.2 * math.sin(G(t) * 11)) for t in range(int(a0), int(a1) + 1, 2)]
        if len(musgo) > 1:
            tubo(m, musgo, 0.08, COLOR, 5, col=MUSGO_C)  # a green streak of moss along the beam's top
    for t0, t1, _ in BAHIAS:
        if any(a <= t0 <= b for a, b in cortes):
            continue
        caja(m, E(t0, 1, alto + 0.25) + normal(t0) * GROSOR / 2, (0.8, 0.8, 0.66), COLOR, m.var(MIEL, 0.03))


def cuello(m, alto):
    """The door's neck: two short walls and their beams out to the landing, flaring at the end."""
    x0 = E(17).x
    for s in (-1, 1):
        y = s * CUELLO[1]
        pts = [Vector((x0, s * E(17).y, 0)), Vector((x0 + 0.6, y, 0)), Vector((CUELLO[0] - 0.6, y, 0)), Vector((CUELLO[0], y + s * 0.8, 0))]
        for a, b in zip(pts, pts[1:]):
            n_ = Vector((0, s, 0)) * GROSOR
            m.add([a, b, b + Z * alto, a + Z * alto][:: -s], [(0, 1, 2, 3)], COLOR, m.var(PARED, 0.04), fija=True)
            viga(m, a + n_ / 2 + Z * (alto + 0.25), b + n_ / 2 + Z * (alto + 0.25), 0.6, 0.5, mat=COLOR, col=m.var(MIEL, 0.03), testa=False)
        tubo(m, [pts[-1] + Z * 0.1, pts[-1] + Z * alto], 0.28, COLOR, 8, col=MIEL)


def suelo(m, flor=2.0):
    """The plank floor (oval + neck), its thick rim edge with brackets under each post, and the flower inlay."""
    n = 96
    c = Vector((0, 0, 0))
    for i in range(n):
        ta, tb = 360 * i / n, 360 * (i + 1) / n
        a, b = E(ta), E(tb)
        m.add([c, a, b], [(0, 1, 2)], COLOR, TARIMA, fija=True)
        oa, ob = a + normal(ta) * (GROSOR + 0.05), b + normal(tb) * (GROSOR + 0.05)
        m.add([a, oa, ob, b], [(0, 1, 2, 3)], COLOR, MIEL, fija=True)
        m.add([oa, oa - Z * 0.3, ob - Z * 0.3, ob], [(0, 1, 2, 3)], COLOR, m.var(MIEL, 0.03), fija=True)
        m.add([oa - Z * 0.3, a - Z * 0.3, b - Z * 0.3, ob - Z * 0.3], [(0, 1, 2, 3)], COLOR, (0.6, 0.42, 0.26), fija=True)
    x0 = E(17).x - 0.4
    q = [Vector(v) for v in ((x0, -CUELLO[1], 0), (CUELLO[0], -CUELLO[1] - 0.8, 0), (CUELLO[0], CUELLO[1] + 0.8, 0), (x0, CUELLO[1], 0))]
    m.add(q, [(0, 1, 2, 3)], COLOR, TARIMA, fija=True)
    y = -B + 0.3
    while y < B:  # the plank seams, along x
        x1 = A * math.sqrt(max(0.0, 1 - (y / B) ** 2)) - 0.02
        x2 = CUELLO[0] if abs(y) < CUELLO[1] else x1
        m.add([(-x1, y, 0.003), (x2, y, 0.003), (x2, y + 0.025, 0.003), (-x1, y + 0.025, 0.003)], [(0, 1, 2, 3)], COLOR, (0.8, 0.56, 0.36), fija=True)
        k = 0
        x = -x1 + m.rng.uniform(0.5, 2.0)
        while x < x2 - 0.3:  # the plank ends, staggered
            m.add([(x, y, 0.003), (x + 0.025, y, 0.003), (x + 0.025, y + 0.3, 0.003), (x, y + 0.3, 0.003)], [(0, 1, 2, 3)], COLOR, (0.82, 0.6, 0.4), fija=True)
            x += m.rng.uniform(1.8, 2.6)
        y += 0.3
    # a lit skirting line along the walls
    tubo(m, [dentro(t, 0.04) + Z * 0.08 for t in range(20, 341, 4)], 0.025, LUZ, 4, col=ORO_L)
    flor_suelo(m, flor)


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


def flor_suelo(m, r=2.0, c=(0, 0)):
    """The eight-petal inlay in the middle of the floor: pale petals ringed by a gold circle, gold-lined."""
    c = Vector((*c, 0.012))
    torno(m, c - Z * 0.006, [(0.01, 0), (r + 0.15, 0), (r + 0.15, 0.006)], 48, COLOR, (0.93, 0.75, 0.55))
    for pet in petalos(0.25, r, r * 0.16):
        tubo(m, [c + p for p in pet], 0.018, LUZ, 4, col=ORO_L, cerrado=True)
    tubo(m, [c + polar(r + 0.12, TAU * i / 48) for i in range(48)], 0.022, LUZ, 4, cerrado=True, col=ORO_L)
    tubo(m, [c + polar(0.25, TAU * i / 16) for i in range(16)], 0.02, LUZ, 4, cerrado=True, col=ORO_L)


def techo(m, alto, abierto=False):
    """The flower ceiling: a shallow dome of eight translucent petals with honey ribs and gold lines (S04 «Techo»)."""
    zc = lambda x, y: alto + 0.5 + TECHO * max(0.0, 1 - (x / A) ** 2 - (y / B) ** 2)
    sobre = lambda p, d=0.0: Vector((p.x, p.y, zc(p.x, p.y) - d))
    nr, na = 10, 64
    for i in range(nr):
        for j in range(na):
            ps = []
            for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                s, t = a / nr, 360 * b / na
                ps.append(sobre(E(t, s)))
            if not abierto:
                m.add(ps[::-1], [(0, 1, 2, 3)], COLOR, LILA, fija=True)
    for j, pet in enumerate(petalos(0.1, 0.97, 0.3, k=16, punta=False)):  # petals on the unit disc, stretched to the oval
        pts = [sobre(Vector((p.x * A, p.y * B, 0)), 0.05) for p in pet]
        tubo(m, pts, 0.16, COLOR, 6, cerrado=True, col=m.var(MIEL, 0.04))
        tubo(m, [sobre(Vector((p.x * A * 0.93, p.y * B * 0.93, 0)), 0.12) for p in pet], 0.022, LUZ, 4, cerrado=True, col=ORO_L)
        f = TAU * j / 8
        tubo(m, [sobre(Vector((math.cos(f) * A * r, math.sin(f) * B * r, 0)), 0.06) for r in (0.15, 0.5, 0.85)], 0.018, LUZ, 3, col=ORO_L)
        if abierto:
            for q in pts[::3]:
                ramo(m, q + Z * 0.1, (0, 0, 1), 0.5, mat=FOLLAJE, col=m.var((0.8, 1.0, 0.5), 0.1))
                if m.rng.random() < 0.4:
                    ramo(m, q - Z * 0.2, (m.rng.uniform(-1, 1), 0.3, -1), 0.4, mat=GLICINA, col=(0.85, 0.7, 1.0))
    tubo(m, [sobre(Vector((0.55 * math.cos(TAU * i / 16), 0.55 * math.sin(TAU * i / 16), 0)), 0.06) for i in range(16)], 0.08, COLOR, 6, cerrado=True, col=MIEL)
    bola(m, sobre(Vector((0, 0, 0)), 0.15), 0.35, 12, 6, mat=LUZ, col=ORO_L)
    # the ring of the rim under the dome
    tubo(m, [E(t, 0.99, alto + 0.5) for t in range(0, 360, 5)], 0.12, COLOR, 6, cerrado=True, col=MIEL)


VISTA_ISO = Vector((-0.42, -1.0, 0.85)).normalized()


def cerca(t):
    """Whether the wall at t faces the iso camera (the cut-away lowers it to a ledge)."""
    return normal(t).y < -0.3


def cascara(m, corte=False, con_techo=True, solo_techo=False):
    """The shared room shell. corte: the iso view's cut-away (the near walls down to a low ledge)."""
    if solo_techo:
        techo(m, H)
        viga_borde(m, H)
        return
    suelo(m)
    cortes = []
    for t0, t1, tipo in BAHIAS:
        tm = (t0 + t1) / 2
        bajo = corte and cerca(tm)
        alto = 0.6 if bajo else H
        if bajo:
            cortes.append((t0, t1))
        muro(m, t0, t1, tipo, alto)
        if not bajo:
            marco_arco(m, tipo, t0, t1, alto)
    for t0, t1, tipo in BAHIAS:
        poste(m, t0, 0.6 if corte and cerca(t0) and t0 > 20 else H)
    viga_borde(m, H, cortes)
    if corte:
        for a, b in cortes:  # the ledge's cap
            for i in range(12):
                ta, tb = a + (b - a) * i / 12, a + (b - a) * (i + 1) / 12
                viga(m, E(ta, 1, 0.72) + normal(ta) * GROSOR / 2, E(tb, 1, 0.72) + normal(tb) * GROSOR / 2, 0.55, 0.3, mat=COLOR, col=m.var(MIEL, 0.03), testa=False)
    cuello(m, H)
    if con_techo:
        techo(m, H)


# ── Furniture of the rooms (the sheets' «Componentes y mobiliario») ──────────────────────────────────────────────────

PINTURAS = ((0.85, 0.2, 0.2), (0.95, 0.65, 0.15), (0.95, 0.85, 0.25), (0.3, 0.65, 0.3), (0.2, 0.45, 0.85), (0.55, 0.3, 0.7), (0.95, 0.95, 0.9))


def cuadro(m, c, w, h):
    """A little landscape: sky, far hills, a meadow (S04-R01's canvases)."""
    x, y, z = c
    hoja(m, (x, y, z + h * 0.2), w, h * 0.6, COLOR, (0.55, 0.75, 0.95))
    hoja(m, (x, y - 0.002, z - h * 0.05), w, h * 0.18, COLOR, (0.45, 0.62, 0.5))
    hoja(m, (x, y - 0.004, z - h * 0.32), w, h * 0.36, COLOR, (0.55, 0.72, 0.3))
    for s in (-1, 1):
        caja(m, (x + s * w / 2, y + 0.01, z), (0.04, 0.04, h + 0.04), COLOR, (0.95, 0.75, 0.5))
        caja(m, (x, y + 0.01, z + s * h / 2), (w + 0.04, 0.04, 0.04), COLOR, (0.95, 0.75, 0.5))


def caballete(m, p, a, e=1.0):
    """A studio easel with its canvas, the painter's side towards a."""
    with en_sitio(m, p, a, e):
        for s in (-1, 1):
            viga(m, (s * 0.32, -0.12, 0), (s * 0.05, 0, 1.85), 0.05, 0.04, col=(0.95, 0.72, 0.45), testa=False)
        viga(m, (0, 0.55, 0), (0, 0.02, 1.7), 0.045, 0.04, col=(0.95, 0.72, 0.45), testa=False)
        caja(m, (0, -0.1, 0.78), (0.7, 0.12, 0.04), COLOR, (0.95, 0.72, 0.45))
        cuadro(m, (0, -0.12, 1.15), 0.62, 0.72)


def botes(m, x0, x1, z, d=0.3):
    """A row of paint jars and pots on a shelf from x0 to x1 (local frame)."""
    x = x0 + 0.08
    while x < x1 - 0.06:
        r = m.rng.uniform(0.045, 0.07)
        col = m.rng.choice(PINTURAS)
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
            if k == 0 or que == "cajas":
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
                    caja(m, (x + wd / 2, 0, z + 0.02 + hh / 2), (wd, d * 0.8, hh), COLOR, m.var(m.rng.choice(PINTURAS[:6]), 0.1))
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
    """The kidney-shaped paint table: two round ends and a waist, cupboards and jars below, pots and brushes on top."""
    with en_sitio(m, p, a):
        for s, r in ((-1, 0.62), (1, 0.55)):
            torno(m, (s * 0.65, 0, 0), [(r - 0.12, 0), (r - 0.12, 0.8), (r, 0.82), (r, 0.9)], 16, COLOR, m.var((0.92, 0.66, 0.4)))
        caja(m, (0, 0.15, 0.45), (1.1, 0.7, 0.9), COLOR, (0.9, 0.64, 0.4))
        for s in (-1, 1):
            botes(m, s * 0.65 - 0.3, s * 0.65 + 0.3, 0.9)
        for i in range(12):  # brushes in a cup
            torno(m, (0.05, 0.1, 0.9), [(0.06, 0), (0.06, 0.14)], 8, COLOR, (0.6, 0.4, 0.25))
            tubo(m, [(0.05, 0.1, 0.92), (0.05 + 0.08 * math.cos(i), 0.1 + 0.08 * math.sin(i), 1.2)], 0.008, COLOR, 3, col=(0.9, 0.75, 0.5))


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
            w, h = 0.55 + 0.1 * i, 0.7 + 0.12 * i
            with m.con(Matrix.Translation((i * 0.12 - 0.2, 0.05 * i, 0)) @ Matrix.Rotation(-0.18, 4, "X")):
                caja(m, (0, 0, h / 2), (w, 0.03, h), COLOR, (0.97, 0.96, 0.94))


def colgantes(m, ts, d=0.3, z=None):
    """Hanging plants from the rim over the given wall points."""
    for t in ts:
        colgante(m, dentro(t, d) + Z * (z or H - 0.1), m.rng.uniform(0.8, 1.4))


def macetas(m, ts, d=0.45, e=0.9):
    for t in ts:
        maceta(m, dentro(t, d), e * m.rng.uniform(0.85, 1.15), 18)


def en_nicho(t0, t1, d=0.3):
    """Where a piece stands in a niche: its middle on the floor, facing the room."""
    p = dentro((t0 + t1) / 2, d)
    return p, hacia_centro(p)


# ── The rooms ────────────────────────────────────────────────────────────────────────────────────────────────────────


def r01_pintura(m):
    """S04-R01 — taller de pintura y dibujo: easels along the windows, the kidney paint table, shelves of paint, the sink."""
    for t in (105, 125, 145, 165, 185, 205, 225, 245):  # the easels along the windows, each with its stool
        p = dentro(t, 1.15)
        caballete(m, p, hacia_centro(p) + math.pi)
        taburete(m, dentro(t + 4, 1.85), 0.55)
    for t in (275, 300):
        p = dentro(t, 1.2)
        caballete(m, p, hacia_centro(p) + math.pi)
        taburete(m, dentro(t + 5, 1.9), 0.55)
    mesa_rinon(m, (1.4, 0.3, 0), 0.2)
    p, a = en_nicho(*N1, 0.36)
    fregadero(m, p, a)
    q = dentro(31, 0.04) + Z * 1.85
    with en_sitio(m, q, hacia_centro(q)):
        cuadro(m, (0, 0, 0), 0.8, 0.55)
    p, a = en_nicho(*N2, 0.3)
    lado = Vector((-math.sin(a), math.cos(a), 0)) * 0.58
    estante(m, p + lado, a, que="botes")
    estante(m, p - lado, a, que="cajas")
    p, a = en_nicho(306, 343, 0.3)
    estante(m, p, a, w=1.0, h=1.2, baldas=2, que="botes")
    lienzos(m, dentro(84, 0.45), G(-100))
    lienzos(m, dentro(40, 0.5), G(-130), 3)
    macetas(m, (100, 230, 262, 330))
    colgantes(m, (20, 58, 88, 140))


# ── Pieces shared by many rooms ──────────────────────────────────────────────────────────────────────────────────────

CREMA, MORADO = (0.96, 0.88, 0.7), (0.62, 0.42, 0.72)  # the cushions: cream and lilac-purple


def lado_de(a):
    return Vector((-math.sin(a), math.cos(a), 0))


def banco_ventana(m, t0, t1, d=0.5, tela=MORADO):
    """The built-in window seat along a bay: a honey base, a cream seat, cushions alternating purple and cream."""
    n = 6
    for i in range(n):
        ta, tb = t0 + (t1 - t0) * (0.12 + 0.76 * i / n), t0 + (t1 - t0) * (0.12 + 0.76 * (i + 1) / n)
        p, q = dentro(ta, d), dentro(tb, d)
        c = p.lerp(q, 0.5)
        a = math.atan2(q.y - p.y, q.x - p.x)
        w = (q - p).length + 0.02
        with m.con(giro(a, c)):
            caja(m, (0, 0, 0.2), (w, 0.62, 0.4), COLOR, m.var((0.84, 0.58, 0.34), 0.03))
            caja(m, (0, 0, 0.45), (w - 0.02, 0.6, 0.12), TELA, m.var(CREMA, 0.03), bisel=0.3)
            caja(m, (0, 0.27, 0.72), (w * 0.8, 0.16, 0.42), TELA, m.var(tela if i % 2 else CREMA, 0.05), bisel=0.35)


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


def silla_m(m, p, a, tela=MORADO):
    """The rooms' honey chair with a purple seat; the sitter looks towards a."""
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.43), (0.46, 0.44, 0.05), COLOR, (0.9, 0.64, 0.38))
        caja(m, (0, -0.01, 0.48), (0.42, 0.4, 0.07), TELA, m.var(tela, 0.05), bisel=0.3)
        for s in (-1, 1):
            viga(m, (s * 0.19, -0.18, 0), (s * 0.19, -0.18, 0.42), 0.045, 0.045, mat=COLOR, col=(0.82, 0.56, 0.32), testa=False)
            viga(m, (s * 0.19, 0.19, 0), (s * 0.19, 0.25, 0.95), 0.045, 0.045, mat=COLOR, col=(0.82, 0.56, 0.32), testa=False)
        caja(m, (0, 0.23, 0.76), (0.4, 0.05, 0.32), TELA, m.var(tela, 0.05), bisel=0.3)


def mesa_r(m, p, r=0.65, sillas=4, a0=0.4, tela=MORADO, encima=None):
    """A round honey table with a flower inlay and its chairs."""
    p = Vector(p)
    torno(m, p, [(0.32, 0), (0.32, 0.05), (0.08, 0.12), (0.07, 0.66), (0.25, 0.7)], 10, COLOR, (0.82, 0.56, 0.32))
    torno(m, p + Z * 0.7, [(r, 0), (r + 0.02, 0.03), (r, 0.06)], 24, COLOR, (0.95, 0.7, 0.42))
    for pet in petalos(0.05, r * 0.85, r * 0.12, 8, k=6):
        tubo(m, [p + q + Z * 0.765 for q in pet], 0.008, LUZ, 3, cerrado=True, col=ORO_L)
    for i in range(sillas):
        t = a0 + TAU * i / sillas
        silla_m(m, p + polar(r + 0.32, t), t + math.pi, tela)
    if encima:
        with m.con(Matrix.Translation(p + Z * 0.76)):
            encima(m)


def puf_m(m, p, r=0.32, tela=MORADO):
    torno(m, p, [(r * 0.9, 0), (r, 0.05), (r, 0.36), (r * 0.9, 0.42), (0.01, 0.44)], 14, TELA, m.var(tela, 0.05))


def sillon(m, p, a, tela=MORADO):
    """A round honey armchair with a cream seat and a purple cushion."""
    with en_sitio(m, p, a):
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
    with en_sitio(m, p, a):
        torno(m, (0, 0, 0), [(0.4, 0), (0.42, 0.5), (0.48, 0.55), (0.48, 0.62), (0.4, 0.66)], 18, COLOR, (0.84, 0.58, 0.34))
        torno(m, (0, 0, 0.66), [(0.3, 0), (0.3, 0.05), (0.01, 0.05)], 18, METAL, (0.6, 0.6, 0.62))
        torno(m, (0, 0, 0.71), [(0.09, 0), (0.12, 0.08), (0.08, 0.16), (0.09, 0.2)], 10, COLOR, (0.72, 0.5, 0.36))
        torno(m, (0.38, 0.1, 0.62), [(0.07, 0), (0.09, 0.1), (0.07, 0.16)], 8, COLOR, (0.86, 0.6, 0.4))
    taburete(m, Vector(p) + polar(0.85, a + math.pi), 0.5)


def horno(m, p, a):
    """The ceramic kiln: a steel cabinet, its glowing fire window, a control panel and the flue up through the roof."""
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.75), (1.2, 0.9, 1.5), METAL, (0.62, 0.62, 0.64))
        caja(m, (0, -0.46, 0.8), (0.7, 0.03, 0.5), LUZ, (1.0, 0.45, 0.12))
        caja(m, (0, -0.465, 0.8), (0.8, 0.02, 0.6), METAL, (0.4, 0.4, 0.42))
        caja(m, (0.48, -0.47, 1.0), (0.16, 0.02, 0.3), PANTALLA, (0.6, 1, 0.8))
        tubo(m, [(0, 0.15, 1.5), (0, 0.15, 2.1), (0, 0.35, 2.6), (0, 0.35, H + 0.2)], 0.17, METAL, 10, col=(0.7, 0.7, 0.72))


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


def r02_ceramica(m):
    for t in (118, 145, 172, 200, 226):
        torno_alfarero(m, dentro(t, 1.0), hacia_centro(dentro(t, 1.0)) + math.pi)
    p, a = en_nicho(*N1, 0.3)
    l = lado_de(a) * 0.58
    estante(m, p + l, a, que="ceramica")
    estante(m, p - l, a, que="cajas")
    p, a = en_nicho(*N2, 0.55)
    horno(m, p, a)
    sacos(m, dentro(52, 0.5) - Vector((0, 0, 0)))
    for k, q in enumerate(((-1.0, 1.6), (0.0, 2.0), (1.0, 1.7), (-0.7, -2.4), (0.3, -2.6))):
        peana(m, (*q, 0), k % 3)
    banco_trabajo(m, (2.6, 0.6, 0), G(-20))
    banco_trabajo(m, (1.0, -1.4, 0), G(10))
    banco_trabajo(m, (3.4, -1.6, 0), G(-60), 1.2)
    p, a = en_nicho(306, 343, 0.36)
    fregadero(m, p, a, 1.4)
    plantas(m, (105, 238, 300))
    colgantes(m, (30, 75, 130))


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
    """A gold concert harp on a round dais."""
    p = Vector(p)
    torno(m, p, [(0.75, 0), (0.75, 0.18), (0.7, 0.2)], 24, COLOR, (0.86, 0.6, 0.36))
    with en_sitio(m, p + Z * 0.2, a):
        col = [(0.0, -0.35, 0.05), (0.0, -0.33, 1.75)]
        tubo(m, col, 0.05, METAL, 8, col=ORO)
        cuello = [(0.0, -0.33, 1.75), (0.0, -0.05, 1.85), (0.0, 0.2, 1.6), (0.0, 0.4, 1.45)]
        tubo(m, cuello, 0.05, METAL, 8, col=ORO)
        caja_ = [(0.0, 0.42, 1.45), (0.0, 0.25, 0.6), (0.0, 0.05, 0.05)]
        tubo(m, caja_, lambda f: 0.06 + 0.08 * f, COLOR, 8, col=(0.95, 0.72, 0.4))
        for k in range(11):
            f = k / 10
            y0 = -0.3 + 0.62 * f
            z_top = 1.78 - 0.33 * f
            z_bot = 0.05 + 1.4 * f
            tubo(m, [(0, y0 + 0.02, z_bot), (0, y0, z_top)], 0.004, COLOR, 3, col=(1, 0.95, 0.85))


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
    """The wavy acoustic slat wall at the back of a niche (S04-R03)."""
    n = 22
    for i in range(n):
        u = 0.15 + 0.7 * i / n
        q = dentro(t0 + (t1 - t0) * u, 0.05)
        nn = -normal(t0 + (t1 - t0) * u)
        pts = [q + nn * (0.08 + 0.07 * math.sin(z * 2.2 + i * 0.5)) + Z * z for z in [k * 0.3 for k in range(13)]]
        tubo(m, pts, 0.05, COLOR, 4, col=m.var((0.9, 0.66, 0.4), 0.04))


def r03_musica(m):
    piano(m, (0.9, 1.3, 0), G(-70))
    arpa(m, (3.6, -0.4, 0), G(200))
    bateria(m, (-3.4, 1.2, 0), G(-40))
    for k, (x, y) in enumerate(((-1.8, 0.2), (-0.9, -0.5), (-2.4, -1.2), (0.1, -1.6), (1.1, -2.2), (-1.2, -2.3), (2.4, -1.0))):
        atril_m(m, (x, y, 0), G(80 + 10 * k))
        taburete(m, (x + 0.3, y - 0.6, 0), 0.5)
    p, a = en_nicho(*N1, 0.3)
    l = lado_de(a) * 0.58
    estante(m, p + l, a, que="cajas")
    for k in range(3):
        conga(m, p - l + lado_de(a) * (k * 0.32 - 0.3) - Vector((math.cos(a), math.sin(a), 0)) * 0.1, 0.7 + 0.08 * k)
    p, a = en_nicho(*N2, 0.3)
    panel_ondas(m, *N2)
    for k in range(5):
        q = dentro(45 + 37 * (0.25 + k * 0.12), 0.1) + Z * 1.4
        guitarra(m, q, hacia_centro(q), 1.0, ((0.85, 0.5, 0.22), (0.6, 0.3, 0.15), (0.92, 0.7, 0.4))[k % 3])
    for k in range(3):
        q = dentro(240 + 14 * k, 0.6)
        guitarra(m, q, hacia_centro(q), 1.2 if k == 1 else 1.0)
    bancos_ventanas(m, CREMA)
    plantas(m, (104, 232, 290))
    colgantes(m, (45, 95, 160))


# ── S04-R04 danza ────────────────────────────────────────────────────────────────────────────────────────────────────


def espejo(m, t0, t1):
    """The mirror wall filling a niche, framed, in four panes."""
    for k in range(4):
        ua, ub = 0.14 + 0.72 * k / 4, 0.14 + 0.72 * (k + 1) / 4
        a, b = dentro(t0 + (t1 - t0) * ua, 0.04), dentro(t0 + (t1 - t0) * ub, 0.04)
        m.add([a + Z * 0.3, b + Z * 0.3, b + Z * 2.4, a + Z * 2.4], [(0, 1, 2, 3)], METAL, (0.85, 0.88, 0.9), fija=True)
        tubo(m, [a + Z * 0.3, a + Z * 2.4], 0.025, COLOR, 4, col=MIEL)
    tubo(m, [dentro(t0 + (t1 - t0) * u, 0.03) + Z * z for u, z in ((0.14, 0.3), (0.86, 0.3), (0.86, 2.4), (0.14, 2.4))], 0.04, COLOR, 4, cerrado=True, col=MIEL)


def barra(m, t0, t1, d=0.45):
    pts = [dentro(t0 + (t1 - t0) * (0.12 + 0.76 * i / 10), d) for i in range(11)]
    for z in (0.85, 1.05):
        tubo(m, [p + Z * z for p in pts], 0.035, COLOR, 6, col=MIEL)
    for p in pts[::3]:
        tubo(m, [p, p + Z * 1.1], 0.025, METAL, 5, col=(0.7, 0.7, 0.72))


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


def r04_danza(m):
    espejo(m, *N2)
    barra(m, *N2)
    q = dentro(63.5, 0.06) + Z * 3.0
    loto(m, q, hacia_centro(q), 0.45)
    for t in (48, 79):
        p = dentro(t, 0.5)
        altavoz(m, p, hacia_centro(p))
    p, a = en_nicho(*N1, 0.3)
    estante_toallas(m, p + lado_de(a) * 0.55, a)
    colchonetas(m, p - lado_de(a) * 0.6, a)
    p, a = en_nicho(306, 343, 0.3)
    estante_toallas(m, p, a)
    bancos_ventanas(m, CREMA)
    plantas(m, (104, 232))
    colgantes(m, (55, 100, 18))


# ── S04-R05 teatro ───────────────────────────────────────────────────────────────────────────────────────────────────


def escenario(m, t0, t1):
    """The little stage in a niche: a half-round platform with two steps, red curtains swagged at the sides, spots."""
    tm = (t0 + t1) / 2
    c = dentro(tm, 0.0)
    a = hacia_centro(c)
    with m.con(giro(a, c)):
        for k, (r, z) in enumerate(((2.7, 0.18), (2.35, 0.36), (2.0, 0.55))):
            anillo(m, [(0.0, 0.0), (r, 0.0), (r, z), (0.0, z)], 20, COLOR, (0.86, 0.6, 0.36) if k < 2 else (0.92, 0.68, 0.42), -math.pi / 2, math.pi / 2)
        for s in (-1, 1):  # the curtains: folds hanging from the arch, swagged
            for k in range(9):
                y = s * (1.9 - 0.09 * k)
                pts = [Vector((0.2 + 0.1 * math.sin(k * 1.3), y + s * 0.25 * (1 - abs(z - 1.2) / 1.6) * (z < 1.4), z)) for z in (0.55, 1.0, 1.4, 2.2, 3.0, 3.4)]
                tubo(m, pts, 0.09, TELA, 6, col=m.var((0.62, 0.1, 0.16), 0.05))
        for k in range(9):  # the pelmet
            y = -1.8 + 0.45 * k
            tubo(m, [(0.25, y, 3.45), (0.3, y + 0.22, 3.2), (0.25, y + 0.45, 3.45)], 0.07, TELA, 6, col=(0.58, 0.08, 0.14))
        m.add([(-0.1, -2.0, 0.55), (-0.1, 2.0, 0.55), (-0.1, 2.0, 3.5), (-0.1, -2.0, 3.5)], [(0, 1, 2, 3)], COLOR, (0.32, 0.2, 0.14), fija=True)
        tubo(m, [(0.9, -1.6, 3.25), (0.9, 1.6, 3.25)], 0.04, COLOR, 6, col=(0.08, 0.08, 0.08))
        for k in range(4):
            y = -1.2 + 0.8 * k
            torno(m, (0.9, y, 3.15), [(0.07, 0), (0.1, -0.22), (0.01, -0.22)], 10, COLOR, (0.08, 0.08, 0.08))
            torno(m, (0.9, y, 2.93), [(0.09, 0), (0.01, 0.0)], 10, LUZ, (1.0, 0.9, 0.6))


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
    escenario(m, *N2)
    p, a = en_nicho(*N1, 0.3)
    l = lado_de(a) * 0.58
    estante(m, p + l, a, que="cajas")
    estante(m, p - l, a, que="juegos")
    for k, (x, y) in enumerate(((2.0, 0.5), (2.6, -0.2), (-2.4, 2.4))):
        baul(m, (x, y, 0), G(30 * k - 60))
        baul(m, (x, y, 0.5), G(30 * k - 50), 0.6)
    tocador(m, dentro(250, 0.55), hacia_centro(dentro(250, 0.55)) + math.pi)
    burro(m, (1.8, -2.4, 0), G(-15))
    biombo(m, (0.0, -2.9, 0), G(5))
    for t in (48, 79):
        altavoz(m, dentro(t, 0.5), hacia_centro(dentro(t, 0.5)), 0.7)
    bancos_ventanas(m)
    plantas(m, (104, 234))
    colgantes(m, (40, 110))


# ── S05-R01 juegos ───────────────────────────────────────────────────────────────────────────────────────────────────


def tablero(m, p, a, tipo):
    """A square games table with four stools and its game: ajedrez, damas or tablero (a board)."""
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.72), (1.0, 1.0, 0.07), COLOR, (0.95, 0.72, 0.42))
        for sx in (-1, 1):
            for sy in (-1, 1):
                viga(m, (sx * 0.4, sy * 0.4, 0), (sx * 0.4, sy * 0.4, 0.7), 0.08, 0.08, mat=COLOR, col=(0.82, 0.56, 0.32), testa=False)
        if tipo == "ajedrez":
            for i in range(8):
                for j in range(8):
                    caja(m, (-0.28 + 0.08 * i, -0.28 + 0.08 * j, 0.76), (0.08, 0.08, 0.01), COLOR, (0.95, 0.9, 0.8) if (i + j) % 2 else (0.3, 0.2, 0.12))
            for i in range(8):
                for j, col in ((0, (0.95, 0.9, 0.8)), (1, (0.95, 0.9, 0.8)), (6, (0.15, 0.1, 0.08)), (7, (0.15, 0.1, 0.08))):
                    torno(m, (-0.28 + 0.08 * i, -0.28 + 0.08 * j, 0.765), [(0.025, 0), (0.015, 0.04), (0.02, 0.07 if j in (0, 7) else 0.045)], 8, COLOR, col)
        else:
            caja(m, (0, 0, 0.765), (0.62, 0.62, 0.012), COLOR, (0.7, 0.4, 0.55) if tipo == "tablero" else (0.4, 0.55, 0.7))
            for k in range(6):
                caja(m, (-0.2 + 0.08 * k, 0.1 * math.sin(k), 0.79), (0.04, 0.04, 0.04), COLOR, PINTURAS[k])
    for k in range(4):
        taburete(m, Vector(p) + polar(0.8, a + TAU * k / 4), 0.5)


def mesa_mapa(m, p):
    """The octagonal map table in the middle: a relief island with hills and a river, stools round it."""
    p = Vector(p)
    torno(m, p, [(0.9, 0), (0.9, 0.7), (1.0, 0.72), (1.0, 0.8), (0.95, 0.82)], 8, COLOR, (0.86, 0.6, 0.36))
    torno(m, p + Z * 0.82, [(0.92, 0), (0.92, 0.03), (0.01, 0.03)], 8, COLOR, (0.45, 0.62, 0.3))
    tubo(m, [p + Vector((x, y, 0.86)) for x, y in ((-0.8, 0.1), (-0.3, -0.2), (0.1, 0.15), (0.5, -0.1), (0.85, 0.2))], 0.07, AGUA, 6, col=(0.4, 0.8, 1.0))
    for k in range(5):
        q = p + polar(0.5, TAU * k / 5 + 0.3, 0.85)
        torno(m, q, [(0.18, 0), (0.08, 0.2), (0.01, 0.26)], 8, COLOR, (0.55, 0.5, 0.42))
    for k in range(8):
        taburete(m, p + polar(1.35, TAU * k / 8 + 0.2), 0.5)


def r11_juegos(m):
    mesa_mapa(m, (0.3, -0.8, 0))
    tablero(m, (-2.6, 0.2, 0), G(10), "ajedrez")
    tablero(m, (0.3, 1.9, 0), G(-5), "tablero")
    tablero(m, (-2.2, -2.4, 0), G(15), "tablero")
    tablero(m, (2.8, 0.9, 0), G(-15), "damas")
    p, a = en_nicho(*N1, 0.3)
    l = lado_de(a) * 0.58
    estante(m, p + l, a, que="juegos")
    estante(m, p - l, a, que="juegos")
    p, a = en_nicho(*N2, 0.3)
    estante(m, p + lado_de(a) * 0.58, a, que="juegos")
    estante(m, p - lado_de(a) * 0.58, a, que="cajas")
    cristales(m, p + Z * 1.0 + lado_de(a) * 0.58)
    baul(m, dentro(310, 0.5), hacia_centro(dentro(310, 0.5)))
    bancos_ventanas(m)
    faroles_pie(m, (100, 166, 234))
    plantas(m, (110, 228, 280))
    colgantes(m, (30, 70, 140))


# ── S05-R02 lectura ──────────────────────────────────────────────────────────────────────────────────────────────────


def isla_lectura(m, p, r=1.3):
    """The round book bench with a planter in the middle (S05-R02): shelves round its foot, cushions on top."""
    p = Vector(p)
    with m.con(Matrix.Translation(p)):
        anillo(m, [(r - 0.5, 0.0), (r, 0.0), (r, 0.45), (r - 0.5, 0.45)], 24, COLOR, (0.86, 0.6, 0.36))
        for k in range(12):
            f0 = TAU * k / 12
            caja(m, polar(r - 0.08, f0 + 0.13, 0.22), (0.08, 0.36, 0.3), COLOR, m.var(m.rng.choice(((0.55, 0.2, 0.15), (0.5, 0.3, 0.5), (0.7, 0.5, 0.2))), 0.1), M=giro(f0 + 0.13))
            caja(m, polar(r - 0.25, f0, 0.52), (0.45, 0.6, 0.14), TELA, MORADO if k % 2 else CREMA, M=giro(f0), bisel=0.3)
        torno(m, (0, 0, 0), [(r - 0.5, 0), (r - 0.45, 0.8), (r - 0.55, 0.8)], 24, COLOR, (0.86, 0.6, 0.36))
    mata(m, p + Z * 0.8, (0.6, 0.6, 0.5), 30, 0.4)


def lampara_pie(m, p):
    """A curved floor lamp with a lantern."""
    p = Vector(p)
    torno(m, p, [(0.18, 0), (0.18, 0.04)], 12, COLOR, MIEL)
    tubo(m, curva(p + Z * 0.04, p + Z * 1.8, p + Vector((0.45, 0, 1.75))), 0.025, COLOR, 5, col=MIEL)
    torno(m, p + Vector((0.45, 0, 1.4)), [(0.09, 0), (0.09, 0.28)], 10, LUZ, (1.0, 0.8, 0.45))


def r12_lectura(m):
    isla_lectura(m, (0.8, 0.6, 0))
    mesa_r(m, (-2.3, -0.6, 0), 0.75, 4, 0.5, encima=lambda m: [libro(m, (0.1 * k, 0, 0.05 * k), 0.3 * k) for k in range(3)])
    for t0, t1, tipo in BAHIAS:
        if tipo != "nicho":
            continue
        p, a = en_nicho(t0, t1, 0.3)
        l = lado_de(a) * 0.58
        estante(m, p + l, a, que="libros")
        estante(m, p - l, a, que="libros")
    for p, a in (((2.9, 1.6), -120), ((3.8, -0.2), 170), ((-3.4, -2.2), 40), ((1.6, -2.6), 100), ((2.8, -1.6), 140)):
        sillon(m, (*p, 0), G(a))
    puf_m(m, (3.0, 0.6, 0))
    puf_m(m, (2.2, -1.8, 0), tela=CREMA)
    bancos_ventanas(m)
    lampara_pie(m, dentro(102, 0.5))
    faroles_pie(m, (166, 234))
    plantas(m, (110, 228, 300, 340))
    colgantes(m, (40, 80, 120))


# ── S05-R03 reuniones ────────────────────────────────────────────────────────────────────────────────────────────────


def mesa_anillo(m, p, r0=0.85, r1=1.7):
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
    mata(m, p + Z * 0.6, (0.65, 0.65, 0.6), 36, 0.42)
    for k in range(10):
        f = TAU * k / 10 + 0.2
        q = p + polar(r1 + 0.45, f)
        if k % 3 == 0:
            sillon(m, q, f + math.pi)
        else:
            puf_m(m, q, 0.3, MORADO if k % 2 else CREMA)


def panel_comunicacion(m, t0, t1):
    """The glowing communication board in a niche: a lit frame, the lotus and a little network of nodes."""
    tm = (t0 + t1) / 2
    c = dentro(tm, 0.06) + Z * 1.9
    a = hacia_centro(c)
    with en_sitio(m, c, a):
        caja(m, (0, 0.02, 0), (2.4, 0.04, 1.4), COLOR, (0.86, 0.78, 0.92))
        tubo(m, [(x, -0.02, z) for x, z in ((-1.2, -0.7), (1.2, -0.7), (1.2, 0.7), (-1.2, 0.7))], 0.04, LUZ, 4, cerrado=True, col=ORO_L)
        for x, z in ((-0.8, -0.2), (-0.3, -0.45), (0.5, -0.4), (0.85, 0.1)):
            torno(m, (x, -0.03, z), [(0.09, 0), (0.01, 0.0)], 10, LUZ, (0.85, 0.7, 1.0), eje=(0, -1, 0))
            tubo(m, [(x, -0.03, z), (0, -0.03, 0)], 0.008, LUZ, 3, col=ORO_L)
    loto(m, c - Vector((0, 0, 0.05)) + (Vector((math.cos(a), math.sin(a), 0)) * 0.05), a, 0.45)
    p, a2 = en_nicho(t0, t1, 0.3)
    with en_sitio(m, p, a2):
        for k in range(3):
            caja(m, ((k - 1) * 0.62, 0, 0.3), (0.6, 0.4, 0.6), COLOR, (0.86, 0.6, 0.36))


def r13_reuniones(m):
    mesa_anillo(m, (0.6, -0.4, 0))
    panel_comunicacion(m, *N2)
    for t in (48, 79):
        p = dentro(t, 0.3)
        estante(m, p, hacia_centro(p), 0.7, que="libros")
        cristales(m, p + Z * 2.35)
    p, a = en_nicho(*N1, 0.3)
    estante(m, p + lado_de(a) * 0.58, a, que="libros")
    estante(m, p - lado_de(a) * 0.58, a, que="cajas")
    bancos_ventanas(m)
    faroles_pie(m, (100, 166, 234))
    plantas(m, (110, 228, 300, 20))
    colgantes(m, (45, 79, 120))


# ── S05-R04 meditación ───────────────────────────────────────────────────────────────────────────────────────────────


def fuente(m, p, r=1.3):
    """The meditation fountain: a round pond with lilies, a rock cairn with a little waterfall, plants round it."""
    estanque(m, p, r, 0.45)
    p = Vector(p)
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
    fuente(m, (0.6, -0.3, 0))
    for k in range(12):  # the mats round the fountain, rolled bolsters on them
        f = TAU * k / 12
        with m.con(giro(f - math.pi / 2, Vector((0.6, -0.3, 0)) + polar(2.7, f, 0.01))):
            caja(m, (0, 0, 0.01), (0.62, 1.5, 0.02), TELA, m.var(MORADO, 0.04))
            torno(m, (-0.22, 0.6, 0.09), [(0.09, 0), (0.09, 0.44), (0.01, 0.44)], 10, TELA, CREMA, eje=(1, 0, 0))
    for p in ((-2.4, 2.0), (3.6, 1.6), (-3.6, -0.2), (3.8, -2.0)):
        puf_m(m, (*p, 0), 0.35, MORADO if p[0] > 0 else CREMA)
    p, a = en_nicho(*N1, 0.3)
    estante_toallas(m, p + lado_de(a) * 0.55, a)
    sales(m, p - lado_de(a) * 0.5 + Z * 0.9)
    estante(m, p - lado_de(a) * 0.55, a, 1.0, 0.9, baldas=1, que="cajas")
    p, a = en_nicho(*N2, 0.3)
    sales(m, p + Z * 0.95)
    estante(m, p, a, 1.6, 0.9, baldas=1, que="cajas")
    carillon(m, dentro(63.5, 0.5) + Z * 3.2)
    bola(m, dentro(30, 0.6) + Z * 1.6, 0.3, 12, 8, mat=VIDRIO, col=(0.9, 1, 0.95))
    mata(m, dentro(30, 0.6) + Z * 1.4, 0.22, 8, 0.2)
    bancos_ventanas(m)
    faroles_pie(m, (100, 166, 234, 300))
    plantas(m, (110, 228, 270, 330))
    colgantes(m, (40, 79, 120, 150))


# ── S06-R01 comedor ──────────────────────────────────────────────────────────────────────────────────────────────────


def buffet(m, t0, t1):
    """The curved buffet counter in a niche: honey front, a lit band, trays of food under a glass hood."""
    tm = (t0 + t1) / 2
    c = dentro(tm, 1.3)
    a = hacia_centro(c)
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


def r21_comedor(m):
    buffet(m, *N2)
    p, a = en_nicho(*N1, 0.32)
    dispensadores(m, p - lado_de(a) * 0.4, a)
    platos(m, p + lado_de(a) * 0.65, a, 0.9)
    q = dentro(63.5, 0.06) + Z * 3.0
    loto(m, q, hacia_centro(q), 0.45)
    p, a = en_nicho(306, 343, 0.3)
    platos(m, p, a)
    # an aisle along the middle from the door to the long table at the far end (the sheet's open floor)
    for q in ((-2.6, 2.0), (0.2, 2.5), (2.9, 2.1), (-2.6, -2.0), (0.2, -2.5), (2.9, -2.1)):
        mesa_r(m, (*q, 0), 0.62, 4, 0.4, encima=vela)
    mesa_larga(m, (-4.5, 0.0, 0), G(90))
    bancos_ventanas(m)
    faroles_pie(m, (100, 166, 234))
    plantas(m, (110, 228, 290))
    colgantes(m, (40, 79, 120))


# ── S06-R02 cocina ───────────────────────────────────────────────────────────────────────────────────────────────────


def isla_cocina(m, p, a, que="fuego"):
    """An oval kitchen island: open shelves of bowls round its foot, a pale top with a hob or a sink."""
    with en_sitio(m, p, a):
        for s in (-1, 1):
            torno(m, (s * 0.55, 0, 0), [(0.48, 0), (0.48, 0.86)], 16, COLOR, (0.86, 0.6, 0.36))
            torno(m, (s * 0.55, 0, 0.86), [(0.55, 0), (0.55, 0.06), (0.01, 0.06)], 16, COLOR, CERAMICA)
        caja(m, (0, 0, 0.43), (1.1, 0.96, 0.86), COLOR, (0.86, 0.6, 0.36))
        caja(m, (0, 0, 0.89), (1.1, 1.1, 0.06), COLOR, CERAMICA)
        for k in range(5):
            torno(m, (-0.6 + 0.3 * k, -0.42, 0.3), [(0.1, 0), (0.12, 0.08)], 10, COLOR, (0.95, 0.92, 0.88))
        caja(m, (0, -0.49, 0.5), (1.6, 0.02, 0.04), LUZ, ORO_L)
        if que == "fuego":
            caja(m, (-0.3, 0, 0.93), (0.7, 0.5, 0.02), COLOR, (0.06, 0.06, 0.07))
            for x, y in ((-0.45, -0.12), (-0.15, -0.12), (-0.45, 0.12), (-0.15, 0.12)):
                tubo(m, [(x + 0.08 * math.cos(TAU * k / 12), y + 0.08 * math.sin(TAU * k / 12), 0.945) for k in range(12)], 0.008, LUZ, 3, cerrado=True, col=(1.0, 0.4, 0.15))
            torno(m, (0.5, 0.1, 0.92), [(0.15, 0), (0.15, 0.18), (0.01, 0.18)], 12, METAL, (0.7, 0.7, 0.72))
        else:
            torno(m, (0.0, 0.05, 0.94), [(0.24, 0.0), (0.22, -0.12), (0.01, -0.12)], 14, METAL, (0.75, 0.75, 0.76))
            tubo(m, [(0, 0.35, 0.92), (0, 0.35, 1.3), (0, 0.15, 1.32), (0, 0.1, 1.2)], 0.025, METAL, 6, col=ORO)
            for k in range(3):
                bola(m, (0.6 + 0.1 * k, -0.2, 0.98), 0.06, 6, 4, mat=COLOR, col=PINTURAS[k])


def campana_horno(m, t0, t1):
    """The cooking wall in a niche: a steel hood, a stacked oven, counters with purple doors, pans on a rail."""
    tm = (t0 + t1) / 2
    p = dentro(tm, 0.35)
    a = hacia_centro(p)
    with en_sitio(m, p, a):
        caja(m, (0.2, 0, 0.44), (2.0, 0.6, 0.88), COLOR, (0.86, 0.6, 0.36))
        for k in range(4):
            caja(m, (-0.55 + 0.5 * k, -0.31, 0.45), (0.44, 0.02, 0.7), COLOR, (0.55, 0.35, 0.6) if k % 2 else (0.86, 0.6, 0.36))
        caja(m, (0.2, 0, 0.9), (2.05, 0.64, 0.05), COLOR, CERAMICA)
        caja(m, (-1.2, 0, 1.0), (0.7, 0.62, 2.0), COLOR, (0.86, 0.6, 0.36))
        for z in (0.55, 1.3):
            caja(m, (-1.2, -0.32, z), (0.56, 0.02, 0.5), METAL, (0.3, 0.3, 0.32))
            caja(m, (-1.2, -0.33, z), (0.44, 0.02, 0.36), LUZ, (1.0, 0.6, 0.25))
        torno(m, (0.3, 0, 1.75), [(0.75, 0), (0.75, 0.12), (0.18, 0.7), (0.18, H)], 4, METAL, (0.78, 0.78, 0.8))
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
    isla_cocina(m, (-0.8, 0.6, 0), G(10), "fuego")
    isla_cocina(m, (2.0, 0.9, 0), G(-10), "fuego")
    isla_cocina(m, (0.6, -1.6, 0), G(5), "agua")
    campana_horno(m, *N2)
    p, a = en_nicho(*N1, 0.45)
    nevera(m, p - lado_de(a) * 0.45, a)
    estante(m, p + lado_de(a) * 0.62, a, 0.9, que="cocina")
    for t0, t1, tipo in BAHIAS:
        if tipo == "ventana":
            encimera_ventana(m, t0, t1)
    p, a = en_nicho(306, 343, 0.4)
    reciclaje(m, p, a)
    p, a = en_nicho(270, 306, 0.3)
    estante(m, p, a, que="cocina")
    plantas(m, (104, 166, 232))
    colgantes(m, (40, 79, 120))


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
    tm = (t0 + t1) / 2
    c = dentro(tm, 0.9)
    a = hacia_centro(c)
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
    mostrador_frutas(m, (0.6, 0.0, 0))
    for q in ((-3.0, 1.6), (-1.0, 2.8), (3.3, 2.1), (3.3, -2.1), (-1.0, -2.8), (-3.0, -1.6)):
        mesa_r(m, (*q, 0), 0.6, 3, 0.6, CREMA if q[0] > 0 else MORADO, encima=vela)
    vitrina(m, *N2)
    q = dentro(63.5, 0.06) + Z * 2.9
    loto(m, q, hacia_centro(q), 0.45)
    p, a = en_nicho(*N1, 0.3)
    platos(m, p + lado_de(a) * 0.55, a, 1.0)
    platos(m, p - lado_de(a) * 0.55, a, 1.0)
    p, a = en_nicho(306, 343, 0.3)
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.45), (1.1, 0.5, 0.9), COLOR, (0.86, 0.6, 0.36))
        torno(m, (0, 0, 0.9), [(0.16, 0), (0.18, 0.3), (0.12, 0.42), (0.01, 0.44)], 12, VIDRIO, (0.9, 1, 1))
    bancos_ventanas(m)
    faroles_pie(m, (100, 166, 234))
    plantas(m, (110, 228, 290))
    colgantes(m, (40, 79, 120))


# ── S07 gardens: open terraces (no walls, no roof: a railing, a pergola of flower ribs, planters) ────────────────────


def baranda(m, t0, t1, d=0.1, alto=1.0):
    """The garden railing: a run of little arches between the posts and a top rail."""
    n = 6
    pts = [dentro(t0 + (t1 - t0) * i / (n * 6), d) for i in range(n * 6 + 1)]
    tubo(m, [p + Z * alto for p in pts], 0.07, COLOR, 6, col=MIEL)
    tubo(m, [p + Z * 0.12 for p in pts], 0.06, COLOR, 6, col=MIEL)
    for k in range(n):
        seg = pts[k * 6:(k + 1) * 6 + 1]
        tubo(m, [q + Z * (0.15 + 0.6 * math.sin(math.pi * i / 6)) for i, q in enumerate(seg)], 0.035, COLOR, 5, col=MIEL)
        tubo(m, [seg[0] + Z * 0.12, seg[0] + Z * alto], 0.04, COLOR, 5, col=MIEL)


def farol_poste(m, t, d=0.1):
    p = dentro(t, d)
    caja(m, p + Z * 0.7, (0.32, 0.32, 1.4), COLOR, MIEL)
    caja(m, p + Z * 1.55, (0.3, 0.3, 0.3), LUZ, (1.0, 0.82, 0.45))
    caja(m, p + Z * 1.75, (0.38, 0.38, 0.1), COLOR, MIEL)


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
    """The garden shell: the same oval floor and posts, a railing with lantern posts instead of walls."""
    suelo(m, flor=3.3)
    for t in range(0, 360, 45):  # the arched legs under the platform (S07 «estructura inferior»)
        p = dentro(t, 1.2) - Z * 0.55
        q = dentro(t, 2.6) - Z * 3.2
        tubo(m, curva(p, p.lerp(q, 0.5) + Z * 0.8 - normal(t) * 0.4, q), lambda f: 0.3 + 0.15 * f, COLOR, 8, col=m.var(MIEL, 0.05))
        for s_ in (-1, 1):
            r = dentro(t + s_ * 22, 0.6) - Z * 0.55
            tubo(m, curva(q + Z * 0.8, q.lerp(r, 0.5) + Z * 0.2, r), lambda f: 0.22 - 0.08 * f, COLOR, 7, col=m.var(MIEL, 0.05))
    for t0, t1, tipo in BAHIAS:
        if tipo == "puerta":
            continue
        baranda(m, t0, t1)
        farol_poste(m, t0)
    farol_poste(m, 343)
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
        L = 1.0 + 0.5 * (k % 3)
        tubo(m, curva(p + Z * 1.8, p + polar(L * 0.5, f, 2.5), p + polar(L, f, 2.7)), lambda u: 0.12 - 0.07 * u, COLOR, 6, col=(0.6, 0.42, 0.28))
        mata(m, p + polar(L, f, 2.75), (0.75, 0.75, 0.32), 30, 0.42)
    mata(m, p + Z * 2.9, (1.0, 1.0, 0.45), 40, 0.45)
    for k in range(10):
        mata(m, p + polar(0.9, TAU * k / 10, 0.8), (0.3, 0.3, 0.3), 6, 0.3) if k % 2 else torno(m, p + polar(0.9, TAU * k / 10, 0.8), [(0.05, 0), (0.06, 0.15), (0.01, 0.25)], 6, COLOR, (0.7, 0.5, 1.0))
    jardinera(m, 100, 160)
    jardinera(m, 178, 228, que=1)
    jardinera(m, 250, 310, que=2)
    jardinera(m, 20, 52, 0.9, 3)
    jardinera(m, 315, 343, 0.9, 1)
    banco_ventana(m, 160, 178, 1.1)
    banco_ventana(m, 228, 250, 1.1)
    banco_ventana(m, 60, 100, 2.9)
    pergola(m, 55, 150)


def r32_sensorial(m):
    # the stream: from a little waterfall at the front-left, winding to the back
    rio = [Vector(v) for v in ((-4.6, -2.0, 0), (-3.0, -1.6, 0), (-1.6, -0.6, 0), (0.2, -0.4, 0), (1.6, 0.6, 0), (2.4, 1.8, 0))]
    rio = suave_abierto(rio)
    for a, b in zip(rio, rio[1:]):
        d = (b - a).normalized()
        l = Vector((-d.y, d.x, 0))
        for s in (-1, 1):
            c_ = a.lerp(b, 0.5) + l * s * 0.85
            caja(m, c_ + Z * 0.2, (0.22, (b - a).length + 0.08, 0.4), COLOR, (0.86, 0.6, 0.36), M=giro(math.atan2(d.y, d.x) - math.pi / 2, c_) @ Matrix.Translation(-c_))
        m.add([a - l * 0.75 + Z * 0.25, b - l * 0.75 + Z * 0.25, b + l * 0.75 + Z * 0.25, a + l * 0.75 + Z * 0.25], [(0, 1, 2, 3)], AGUA, (0.45, 0.85, 1.0), fija=True)
    for k in range(0, len(rio), 3):
        torno(m, rio[k] + Z * 0.21 + Vector((0.1, 0.1, 0)), [(0.12, 0), (0.01, 0.01)], 10, COLOR, (0.3, 0.6, 0.25))
    caja(m, rio[0] + Vector((-0.4, 0, 0.5)), (0.6, 1.2, 1.0), PIEDRA, (0.85, 0.8, 0.72))
    tubo(m, [rio[0] + Vector((-0.1, 0, 1.0)), rio[0] + Vector((0.1, 0, 0.6)), rio[0] + Vector((0.15, 0, 0.22))], 0.15, AGUA, 6, col=(0.7, 0.95, 1.0))
    # the bed of flowers inside the stream's bend
    for k in range(16):
        q = Vector((-2.2 + 0.3 * k, 0.9 + 0.3 * math.sin(k) + 0.25 * k * 0.1, 0.0))
        mata(m, q, (0.4, 0.4, 0.45), 10, 0.35) if k % 3 == 0 else [torno(m, q + Vector((m.rng.uniform(-0.2, 0.2), m.rng.uniform(-0.2, 0.2), 0)), [(0.04, 0.3), (0.05, 0.4), (0.01, 0.55)], 6, COLOR, m.var(((0.7, 0.5, 1.0), (1.0, 0.85, 0.2))[k % 2], 0.08)) for _ in range(5)]
    # the cobble path beside it
    for k in range(40):
        f = k / 40
        q = Vector((-0.5 + 4.6 * f, -2.6 + 3.0 * f + 0.5 * math.sin(f * 5), 0.01)) + Vector((m.rng.uniform(-0.4, 0.4), m.rng.uniform(-0.3, 0.3), 0))
        torno(m, q, [(0.14, 0), (0.15, 0.03), (0.01, 0.04)], 7, PIEDRA, m.var((0.9, 0.85, 0.8), 0.05))
    jardinera(m, 110, 170)
    jardinera(m, 185, 230, que=2)
    jardinera(m, 250, 300, que=1)
    banco_ventana(m, 140, 185, 1.1)
    pergola(m, 40, 130)
    for q in ((1.2, 3.0), (2.0, 2.8), (0.5, 3.2)):
        puf_m(m, (*q, 0), 0.35, CREMA if q[0] > 1 else MORADO)
    for k in range(3):
        lampara_colgante(m, dentro(80 + 8 * k, 1.4) + Z * 3.4)


def suave_abierto(pts, n=3):
    for _ in range(n):
        q = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            q += [a.lerp(b, 0.25), a.lerp(b, 0.75)]
        pts = q + [pts[-1]]
    return pts


# Every room: its sheet, how to furnish it, and its shell (sala: walls and the flower ceiling; jardin: open terrace).
SALAS = {
    "S04-R01": (r01_pintura, "sala"), "S04-R02": (r02_ceramica, "sala"), "S04-R03": (r03_musica, "sala"),
    "S04-R04": (r04_danza, "sala"), "S04-R05": (r05_teatro, "sala"), "S05-R01": (r11_juegos, "sala"),
    "S05-R02": (r12_lectura, "sala"), "S05-R03": (r13_reuniones, "sala"), "S05-R04": (r14_meditacion, "sala"),
    "S06-R01": (r21_comedor, "sala"), "S06-R02": (r22_cocina, "sala"), "S06-R03": (r23_degustacion, "sala"),
    "S07-R01": (r31_jardin, "jardin"), "S07-R02": (r32_sensorial, "jardin"),
}

# The sheet's panels: (left, top, right, bottom) as fractions of its width and height.
PANELES = {"iso": (0.004, 0.06, 0.522, 0.552), "planta": (0.532, 0.06, 0.757, 0.315), "techo": (0.761, 0.06, 0.997, 0.315)}


def pergola_techo(m):
    """The gardens' «techo»: the open flower ribs of the pergola seen from above, vines on them."""
    techo(m, 2.6, abierto=True)


def vista(nombre, ruta, w, h, px):
    s = bpy.context.scene
    cam = s.camera
    s.render.resolution_y, s.render.resolution_x = px, round(px * w / h)
    cam.data.type = "ORTHO"
    cam.data.clip_start, cam.data.clip_end = 0.1, 500
    if nombre == "iso":
        d = VISTA_ISO
        c = Vector((0.6, 0.4, 0.9))
        cam.data.ortho_scale = 16.5
    elif nombre == "planta":
        d, c = Vector((0, 0, 1)), Vector((1.0, 0, 0))
        cam.data.ortho_scale = 2 * (A + 2.6)
    else:
        d, c = Vector((0, 0, -1)), Vector((1.0, 0, 0))
        cam.data.ortho_scale = 2 * (A + 2.6)
    cam.location = c + d * 100
    cam.rotation_euler = (0, 0, 0) if d.z > 0.99 else (math.pi, 0, 0) if d.z < -0.99 else (-d).to_track_quat("-Z", "Y").to_euler()
    s.render.filepath = ruta
    bpy.ops.render.render(write_still=True)


def estudio(v="iso"):
    """The sheets' light: soft and warm; the plan flat (no cast shadows), the ceiling lit from below like a lamp shade."""
    s = bpy.context.scene
    s.render.film_transparent = True
    s.eevee.taa_render_samples = int(os.environ.get("MUESTRAS", "12"))
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (1.0, 0.9, 0.78, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = float(os.environ.get("CIELO_E", "0.45"))
    for o in s.objects:
        if o.type == "LIGHT":
            o.data.energy *= float(os.environ.get("SOL_E", "0.7"))
            o.data.use_shadow = v != "planta"
    if v == "techo":
        luz = bpy.data.lights.new("bajo", "SUN")
        luz.energy, luz.color = 2.2, (1.0, 0.86, 0.7)
        o = bpy.data.objects.new("bajo", luz)
        o.rotation_euler = (math.pi, 0, 0)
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
            amueblar, tipo = SALAS[sala]
            escena()
            m = Malla(sala, 7)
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
        for sala, (amueblar, tipo) in SALAS.items():
            escena()
            m = Malla(sala, 7)
            amueblar(m)
            pts = puntos_de([m], techo=5)
            pts = pts[(pts[:, 2] > 0.55) & (pts[:, 2] < 1.55)]
            celdas = sorted({(int(math.floor(x / celda)), int(math.floor(y / celda))) for x, y, _ in pts})
            cs = []
            for i, j in celdas:
                x, y = (i + 0.5) * celda, (j + 0.5) * celda
                if (x / A) ** 2 + (y / B) ** 2 > 1.1 or (x > A - 1.6 and abs(y) < 1.4):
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
    if modo == "vistas":
        salida = resto[0]
        os.makedirs(salida, exist_ok=True)
        salas = resto[1].split(",") if len(resto) > 1 and resto[1] else list(SALAS)
        vistas = resto[2].split(",") if len(resto) > 2 else list(PANELES)
        for sala in salas:
            amueblar, tipo = SALAS[sala]
            lam = os.path.join(DIR, sala + ".jpg")
            from PIL import Image
            W, Hh = Image.open(lam).size
            for v in vistas:
                escena()
                estudio(v)
                m = Malla(sala + v, 7)
                if tipo == "jardin":
                    if v == "techo":
                        pergola_techo(m)
                    else:
                        terraza(m)
                else:
                    cascara(m, corte=v == "iso", con_techo=False, solo_techo=v == "techo")
                if v != "techo":
                    amueblar(m)
                m.objeto()
                pn = PANELES[v]
                ruta = os.path.join(salida, f"{sala}-{v}.png")
                vista(v, ruta, (pn[2] - pn[0]) * W, (pn[3] - pn[1]) * Hh, int(os.environ.get("PX", "520")))
                comparar(os.path.join(salida, f"{sala}-{v}-comparacion.jpg"), lam, pn, ruta)
                print("VISTA", sala, v, flush=True)
