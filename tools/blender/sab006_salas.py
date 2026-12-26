# SAB-006's rooms, each a scene apart (Berón: «interior y exterior son escenas aparte: ninguno se dibuja desde el otro»): the
# eleven round rooms of the package's sheets S03 to S08, each rebuilt from its own sheet and compared with it panel by panel
# (planta, the four elevations A to D, the two cut-away views, techo and suelo).
#
#   blender -b --factory-startup --python tools/blender/sab006_salas.py -- vistas <out dir> [salas] [vistas]
#   ... -- exportar public/modelos src/modules/lengai/data/sab006-salas.ts
#
# Every room shares one shell (the sheets draw the same one): a round floor of pale tiles ringed in gold, twelve gilded
# tree-pillars whose limbs arch over each bay of sky-blue glass, a living trunk in a planter at its middle and a ceiling of
# cream petals between gold spokes. Metres; the plan's angles in degrees, 0 to the sheet's right and 90 to its top; a bay
# is centred on every 30. An elevation is the wall unrolled, as the sheets draw it: seen from the room's middle.
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sab006 import *  # noqa: F401,F403
from sab006 import _nuevo
from residencias_salas import sabana

G = math.radians
RS = 11.3  # the glass line
RW = 10.9  # the radius an elevation is unrolled at (where the wall's furniture stands)
ZD = 0.8  # the dado under the glass
ALTOS = (1.4, 2.85, 3.35, 4.45)  # a room's heights as S04's sheets draw them; BAJOS: as the squat elevations of S05-B, S06-A/B, S07 and S08 do
BAJOS = (1.0, 2.36, 2.72, 3.95)
FONDO = 2.0  # the sheets' plans draw the furniture far deeper than a real cabinet: every wall piece is this much deeper
SEP = 0.7  # and standing this far off the wall (a room may say its own: `sep`)
DORADO = False  # S03-C's kitchen: the worktops edged in gold
Z_FUSTE, H_ARCO, H_VIGA, H_TECHO = ALTOS  # where a pillar forks, an arch's crown, the rim beam, the ceiling's middle
CREMA = (0.93, 0.85, 0.7)
# (the sheets' steel is pale silver, its fronts almost white: round 23 lifts both tones)
ACERO_C, ACERO_M, ACERO_O = (0.77, 0.79, 0.84), (0.94, 0.95, 0.98), (0.3, 0.32, 0.37)  # the body, the fronts, the shadows
TAPA = (0.93, 0.93, 0.91)  # the worktops' pale stone
AMBAR = (1.0, 0.66, 0.16)
ORO_C = (1.0, 0.69, 0.13)  # the rooms' gold: under their soft light it wants to be brighter than the outside's
ORO_V = (1.0, 0.84, 0.36)  # its highlights: rims, rails, blocks

VIDRIO_S = _nuevo("vidrio006", None, 0.35, 0, 0, (0.22, 0.5, 1.0), 1.0, alfa=0.7)  # the bays' sky-blue glass
VITRINA = _nuevo("vitrina006", None, 0.05, 0, 0, (0.85, 0.93, 1.0), 1.0, alfa=0.12)  # a cabinet's clear pane
CIELO_S = _nuevo("cielo006", None, 0.9, 0, 1.0, (0.36, 0.62, 1.0), 1.0)  # the sky behind it, in an elevation's render
PANTALLA = _nuevo("pantalla006", None, 0.25, 0, 1.3, (0.02, 0.1, 0.42), 1.0)  # a screen's deep blue, aglow
NOCHE = _nuevo("noche006", None, 0.3, 0, 0.5, (0.015, 0.04, 0.16), 1.0)  # S03-C's night glass
BRASA = _nuevo("brasa006", None, 0.4, 0, 1.2, (1.0, 0.5, 0.1), 1.0)  # an oven's window, a warm lamp


def marmol_tex():
    """Polished pale stone, to be tinted (the floors' tiles, the worktops): clouds, a few thin veins, a fine speckle."""
    n = 256
    nube, grano = pnoise(n, 3, 3, 1.3, 101), pnoise(n, 80, 80, 0.9, 102)
    vena = np.clip(1 - np.abs(pnoise(n, 5, 5, 1.2, 103)) / 0.03, 0, 1)
    col = lerp(np.broadcast_to(c255(222, 214, 204), (n, n, 3)), c255(255, 255, 255), 0.78 + 0.22 * nube + 0.1 * grano)
    col = lerp(col, c255(206, 194, 180), 0.5 * vena)
    return np.clip(col, 0, 1), None


def yeso_tex():
    """Smooth plaster, to be tinted (the ceilings' petals, the dado, a blind bay): slow clouds, the trowel's faint strokes."""
    n = 256
    nube, trazo = pnoise(n, 2.5, 2.5, 1.3, 105), pnoise(n, 3, 30, 1.0, 106)
    col = lerp(np.broadcast_to(c255(224, 216, 206), (n, n, 3)), c255(255, 255, 255), 0.78 + 0.18 * nube + 0.12 * trazo)
    return np.clip(col, 0, 1), None


MARMOL = _nuevo("marmol006", marmol_tex, 0.25, 0, 0, None, 2.4)
YESO = _nuevo("yeso006", yeso_tex, 0.9, 0, 0, None, 3.0)
# The ceilings' plaster glows a little: in the page a ceiling gets only the dim brown light from below, and the sheets'
# are pale and rosy (in Blender, a tenth of it: next to nothing).
TINTES_TECHO = ((0.97, 0.88, 0.83), (0.92, 0.83, 0.82), (0.83, 0.72, 0.69), (0.8, 0.76, 0.8))  # rosy; mauve under the cold bars; the dining hall's; distribution's
TECHO_Y = {c: _nuevo(f"techo006-{i}", yeso_tex, 0.9, 0, 0.1, tuple(round(0.44 * x, 3) for x in c), 3.0) for i, c in enumerate(TINTES_TECHO)}  # (the glow is the material's own colour: one for each tint)
ORO_T = _nuevo("orotecho006", oro_tex, 0.3, 0, 0.1, (0.34, 0.19, 0.05), 1.4)  # and its gold limbs, likewise
LUZ_T = _nuevo("luz006", None, 0.4, 0, 1.6, (1.0, 0.9, 0.6), 1.0)  # the warm lights set in a ceiling's ribs


def P(a, r, giro_=0.0):
    """Where a thing stands at the plan angle a (degrees), r from the middle: its front (−y) to the middle, its x to the
    right as seen from there (so, in an elevation, to the right too)."""
    return giro(G(a) - math.pi / 2 + G(giro_), polar(r, G(a)))


def bloque(m, c, s, mat=ACERO, col=ACERO_C):
    x, y, z = c
    a, b, h = s[0] / 2, s[1] / 2, s[2] / 2
    vs = [(x - a, y - b, z - h), (x + a, y - b, z - h), (x + a, y + b, z - h), (x - a, y + b, z - h), (x - a, y - b, z + h), (x + a, y - b, z + h), (x + a, y + b, z + h), (x - a, y + b, z + h)]
    m.add(vs, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, col)


def sector(m, r0, r1, a0, a1, z0, z1, mat=ACERO, col=ACERO_C, n=None, c=(0, 0)):
    """A block bent round c: from the radius r0 to r1, between the angles a0 and a1 (degrees), from z0 up to z1."""
    n = n or max(2, round(abs(a1 - a0) / 6))
    o = Vector((c[0], c[1], 0))
    Q = lambda r, i, z: o + polar(r, G(a0 + (a1 - a0) * i / n), z)
    vs = [Q(r, i, z) for i in range(n + 1) for r, z in ((r0, z0), (r1, z0), (r1, z1), (r0, z1))]
    fs = []
    for i in range(n):
        b, d = 4 * i, 4 * (i + 1)
        fs += [(b, d, d + 1, b + 1), (b + 1, d + 1, d + 2, b + 2), (b + 2, d + 2, d + 3, b + 3), (b + 3, d + 3, d, b)]
    if abs(a1 - a0) < 359.9:
        fs += [(0, 1, 2, 3), (4 * n + 3, 4 * n + 2, 4 * n + 1, 4 * n)]
    m.add(vs, fs, mat, col)


def disco(m, c, r, mat=COLOR, col=(1, 1, 1), n=12, abajo=False):
    c = Vector(c)
    vs = [c + polar(r, TAU * i / n) for i in range(n)]
    m.add(vs[::-1] if abajo else vs, [tuple(range(n))], mat, col, fija=True)


def cilindro(m, c, r, h, mat=ACERO, col=ACERO_C, n=10, r1=None):
    torno(m, c, [(0.0, 0), (r, 0), (r if r1 is None else r1, h), (0.0, h)], n, mat, col)


def medio(m, r, z0, z1, mat=ACERO, col=ACERO_C, lado=1, n=7):
    """Half a round, standing: the half of a cylinder on the side `lado` of the x axis, from z0 up to z1, open on its
    flat face. The eased end of an island: only the half beyond the island's body, so that nothing of it lies in the
    body's own planes (the eighth batch's whole cylinders did, and could flicker)."""
    t0 = 0.0 if lado > 0 else math.pi
    aro = [polar(r, t0 + math.pi * i / n) for i in range(n + 1)]
    vs = [Vector((q.x, q.y, z0)) for q in aro] + [Vector((q.x, q.y, z1)) for q in aro]
    k = n + 1
    fs = [(i, i + 1, k + i + 1, k + i) for i in range(n)] + [tuple(range(k, 2 * k)), tuple(range(k - 1, -1, -1))]
    m.add(vs, fs, mat, col, fija=True)


# ── The shell ────────────────────────────────────────────────────────────────────────────────────────────────────────

CORTE = False  # a cut-away is being built (a plan, an iso view): nothing hung high (the hoods), as the sheets draw them


def arco_de(j, t):
    """Bay j's arch (the limbs of its two pillars, joined): the angle and the height at t in 0..1."""
    return 30 * j - 13.2 + 26.4 * t, Z_FUSTE + (H_ARCO - Z_FUSTE) * math.sin(math.pi * t) ** 0.55


def pilar(m, k, alto=None):
    """Tree-pillar k, at 15° + 30° k: a gilded trunk on its ringed foot, forking into the two limbs that arch over its
    bays (bahia draws them), a bud of leaves in the fork; cut at alto (an iso view, a plan): the sheets' gold block."""
    a = G(15 + 30 * k)
    p = polar(RS - 0.1, a)
    if alto is not None and alto < 1.2:
        with m.con(giro(a, p)):
            bloque(m, (0, 0.1, (alto + 0.4) / 2), (2.0, 1.7, alto + 0.4), ORO, ORO_C)  # a chunky block, its edges and its top rounded
            for sx in (-1, 1):
                for sy in (-1, 1):
                    cilindro(m, (sx * 1.0, 0.1 + sy * 0.85, 0), 0.22, alto + 0.4, ORO, ORO_C, 8)
                nivelar(m, (0,), tubo, [(sx * 1.0, -0.75, alto + 0.4), (sx * 1.0, 0.95, alto + 0.4)], 0.22, ORO, 8, False, ORO_C)
            bloque(m, (0, 0.1, alto + 0.5), (1.7, 1.4, 0.24), ORO, ORO_V)
        return
    f = Z_FUSTE / 1.4
    pie = [(0.66, 0), (0.68, 0.1 * f), (0.62, 0.2 * f), (0.42, 0.28 * f), (0.29, 0.56 * f), (0.25, 0.9 * f)]  # (the elevations: a bell foot under a shaft 0.4 m thick)
    if alto:
        torno(m, p, pie + [(0.25, alto), (0.0, alto)], 10, ORO, ORO_C)
    else:
        torno(m, p, pie + [(0.26, Z_FUSTE - 0.15), (0.37, Z_FUSTE + 0.1), (0.35, Z_FUSTE + 0.4), (0.18, H_ARCO - 0.25), (0.13, H_VIGA)], 10, ORO, ORO_C)
    z0, z1 = (Z_FUSTE + 0.75, H_ARCO + 0.12) if not alto else (alto - 0.1, alto + 0.4)
    for i in range(6):  # the leaves in its fork (round 29: a bud, as the elevations; it was a bush)
        b = a + m.rng.uniform(-1.1, 1.1) + math.pi
        ramo(m, p + polar(0.3, b, m.rng.uniform(z0, z1)), polar(1, b, 0.6), m.rng.uniform(0.42, 0.66) * (H_ARCO / 2.85), (0.75, 1.0, 0.5), HIEDRA, (0,))
    if not alto:  # (S07-A: a round green fruit amid them)
        bola(m, p + polar(0.36, a + math.pi, H_ARCO - 0.3), (0.16, 0.16), 8, 5, mat=COLOR, col=(0.58, 0.8, 0.2))


PUERTA_ORO = (9.0, 1.4, 2.62)


def puerta_oro(m, j):
    """S04's door: two glazed leaves under a round gold arch, a branch of gold up each."""
    R_ = RS - 0.06
    Q = lambda da, z: polar(R_, G(30 * j + da), z)
    w, z1, z2 = PUERTA_ORO  # its half width (degrees), where its arch springs, its crown
    arco_ = [Q(-w * math.cos(math.pi * i / 16), z1 + (z2 - z1) * math.sin(math.pi * i / 16)) for i in range(17)]
    nivelar(m, (0,), tubo, [Q(-w, 0)] + arco_ + [Q(w, 0)], 0.15, ORO, 7, False, ORO_C)
    nivelar(m, (0,), tubo, [Q(0, 0), Q(0, z2)], 0.1, ORO, 6, False, ORO_C)
    # (Round 25) the leaves' bottom rail; (the reviewer of that round) a sill, low and slim: a bar of 26 cm across the
    # threshold was a step nobody saw (the plan of what stops her starts at the knee).
    nivelar(m, (0,), tubo, [Q(-w + 2 * w * i / 6, 0.05) for i in range(7)], 0.06, ORO, 6, False, ORO_C)
    vs = [Q(-w, 0)] + arco_ + [Q(w, 0)]
    m.add(vs, [tuple(range(len(vs)))], VIDRIO_S, (1, 1, 1), fija=True)
    def rama(pts, r):
        """A bough through those (degrees from the door's middle, height): bent, never broken (S04-A's elevation A draws
        each leaf's branch as a plant's, all curves; until round 25 they were straight twigs)."""
        q = [pts[0]] + list(pts) + [pts[-1]]
        cr = lambda a, b, c, d, u: 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)
        fino = [(cr(q[i][0], q[i + 1][0], q[i + 2][0], q[i + 3][0], u / 3), cr(q[i][1], q[i + 1][1], q[i + 2][1], q[i + 3][1], u / 3)) for i in range(len(pts) - 1) for u in range(3)] + [pts[-1]]
        nivelar(m, (0,), tubo, [Q(da, z) for da, z in fino], lambda s: r * (1 - 0.35 * s), ORO, 5, False, ORO_C)

    k = z2 / 2.62  # (the arch's height, if a room's door were another's)
    for e in (-1, 1):
        rama([(e * 3.3, 0.0), (e * 2.9, 0.75 * k), (e * 3.9, 1.5 * k), (e * 4.7, 2.2 * k)], 0.07)  # the stem, an ess
        rama([(e * 2.95, 0.7 * k), (e * 1.9, 1.15 * k), (e * 1.15, 1.8 * k), (e * 1.0, 2.4 * k)], 0.05)  # in and up, to the crown
        rama([(e * 3.5, 1.2 * k), (e * 5.2, 1.35 * k), (e * 6.5, 1.75 * k), (e * 7.0, 2.05 * k)], 0.05)  # out and up
        rama([(e * 2.95, 0.4 * k), (e * 4.6, 0.5 * k), (e * 6.4, 0.85 * k), (e * 7.6, 1.35 * k)], 0.045)  # out, low
        cilindro(m, Q(e * 0.75, 1.0) - polar(0.1, G(30 * j)), 0.045, 0.34, ORO, (1.0, 0.78, 0.3), 6)


ZOCALO = [CREMA]  # the dado's colour in the room being built (a room's "zocalo": S07-B's is a pale grey stone)


def bahia(m, j, alto=None, puerta=None, vidrio=VIDRIO_S, ciego=None):
    """Bay j, centred on 30° j: the dado, the glass up to the arch its pillars' limbs make, the mullions that branch in it;
    or its door. alto: cut there. ciego: a wall's colour instead of glass (a solid bay, the cold room's panels)."""
    if puerta == "oro" and not alto:
        ciego = ciego or CREMA
    a0, a1 = 30 * j - 14.7, 30 * j + 14.7
    arco_z = lambda a: arco_de(j, min(1.0, max(0.0, (a - (30 * j - 13.2)) / 26.4)))[1]
    techo_ = (lambda a: alto) if alto else arco_z
    n = 14 if puerta != "oro" else 30
    hueco = lambda da: PUERTA_ORO[1] + (PUERTA_ORO[2] - PUERTA_ORO[1]) * math.sqrt(1 - (da / PUERTA_ORO[0]) ** 2) if abs(da) < PUERTA_ORO[0] else 0.0
    frio = bool(ciego) and ciego != CREMA
    if alto:  # cut (a plan, an iso view): the sheets' low wall, a band of glass between two fat gold rails
        if not puerta:
            arco_r = lambda z: [polar(RS, G(30 * j - 15 + 30 * i / 6), z) for i in range(7)]
            nivelar(m, (0,), tubo, arco_r(0.3), 0.5, ORO, 8, False, ORO_C)  # (the sheets' rails are round and fat)
            sector(m, RS - 0.3, RS + 0.3, 30 * j - 15, 30 * j + 15, 0.3, alto - 0.24, COLOR, (0.36, 0.62, 0.96), 5)
            for q in (-10, -5, 0, 5, 10):
                sector(m, RS - 0.33, RS + 0.33, 30 * j + q - 0.2, 30 * j + q + 0.2, 0.3, alto - 0.24, COLOR, (0.8, 0.9, 1.0), 1)
            nivelar(m, (0,), tubo, arco_r(alto - 0.08), 0.42, ORO, 8, False, ORO_C)
            nivelar(m, (0,), tubo, arco_r(alto + 0.26), 0.12, ORO, 5, False, ORO_V)  # its highlight
        return
    if not puerta:
        sector(m, RS - 0.14, RS + 0.1, 30 * j - 15, 30 * j + 15, 0, ZD, ACERO if frio else YESO, tuple(0.9 * x for x in ciego) if frio else ZOCALO[0], 5)
        if not frio:
            nivelar(m, (0,), tubo, [polar(RS - 0.16, G(30 * j - 15 + 30 * i / 6), ZD + 0.02) for i in range(7)], 0.07, ORO, 5, False, ORO_C)
            nivelar(m, (0,), tubo, [polar(RS - 0.16, G(30 * j - 15 + 30 * i / 6), 0.07) for i in range(7)], 0.06, ORO, 5, False, ORO_C)
        else:  # the cold panels' seams
            sector(m, RS - 0.17, RS - 0.13, 30 * j - 15, 30 * j + 15, ZD - 0.03, ZD + 0.03, ACERO, ACERO_M, 5)
            for q in (-10, -5, 0, 5, 10):
                sector(m, RS - 0.03, RS, 30 * j + q - 0.07, 30 * j + q + 0.07, ZD, arco_z(30 * j + q) - 0.1, COLOR, tuple(0.78 * x for x in ciego), 1)
    z0 = ZD if not puerta else 0.0
    vs = []
    for i in range(n + 1):  # the pane, from the dado up to the arch
        a = a0 + (a1 - a0) * i / n
        zb = hueco(a - 30 * j) if puerta == "oro" else z0
        vs += [polar(RS, G(a), zb), polar(RS, G(a), max(zb + 0.02, techo_(a)))]
    fs = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]
    if ciego:
        m.add(vs, fs, ACERO if frio else YESO, ciego, fija=True)
    else:
        m.add(vs, fs, vidrio, (1, 1, 1), [[(0, 0), (1, 0), (1, 1), (0, 1)]] * n, fija=True)
    arc = [polar(RS - 0.1, G(arco_de(j, i / 16)[0]), arco_de(j, i / 16)[1]) for i in range(17)]
    # (Each limb runs down into its trunk and thickens it: a tree that forks, not a beam laid on a post. Round 28: it ends
    # on the trunk's own axis and thinner than it, within it; it ended beside the axis and as fat as the trunk, and its
    # flat end stuck out under the fork, most of all in the low rooms.)
    arc = [polar(RS - 0.1, G(30 * j - 14.9), Z_FUSTE - 0.75)] + arc + [polar(RS - 0.1, G(30 * j + 14.9), Z_FUSTE - 0.75)]
    punta = lambda t: 0.66 if t in (0.0, 1.0) else 1.0
    nivelar(m, (0,), tubo, arc, (lambda t: (0.3 - 0.86 * t * (1 - t)) * punta(t)) if frio else (lambda t: (0.31 - 0.4 * t * (1 - t)) * punta(t)), ORO, 7, False, ORO_C)
    vs = []
    for i in range(17):  # over the arch, up to the rim beam: the limbs' gilded web
        a, z = arco_de(j, i / 16)
        vs += [polar(RS - 0.05, G(30 * j - 15 + 30 * i / 16), max(z - 0.05, Z_FUSTE)), polar(RS - 0.05, G(30 * j - 15 + 30 * i / 16), H_VIGA)]
    m.add(vs, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(16)], COLOR if frio else ORO, ciego if frio else (0.92, 0.62, 0.14), fija=True)
    if puerta == "oro":
        puerta_oro(m, j)
    if puerta or ciego:
        return
    R_ = RS - 0.04
    Q = lambda da, z: polar(R_, G(30 * j + da), z)
    k = (H_ARCO - ZD) / 2.05  # the mullions' heights, by the arch's
    # The window's mullions (S07-A's elevations draw them clearest): a bar across at mid height, two boughs that leave
    # the sill's middle and part, each curving out to the arch, a post under the bar at either quarter.
    zt = ZD + 0.92 * k
    da_t = 13.2 * (1 - 2 * math.asin(min(1.0, max(0.0, (zt - Z_FUSTE) / (H_ARCO - Z_FUSTE)) ** (1 / 0.55))) / math.pi)  # where the arch is as high as the bar
    nivelar(m, (0,), tubo, [Q(-da_t + 0.5, zt), Q(-da_t / 2, zt), Q(0, zt), Q(da_t / 2, zt), Q(da_t - 0.5, zt)], 0.05, ORO, 4, False, ORO_C)
    for e in (-1, 1):
        fin = arco_de(j, 0.5 + e * 0.19)
        nivelar(m, (0,), tubo, [Q(e * 0.9, ZD), Q(e * 1.1, ZD + 0.6 * k), Q(e * 1.9, ZD + 1.2 * k), Q(e * 3.3, ZD + 1.65 * k), Q(fin[0] - 30 * j, fin[1] - 0.14)], 0.06, ORO, 5, False, ORO_C)
        nivelar(m, (0,), tubo, [Q(e * 7.0, ZD), Q(e * 7.0, zt)], 0.045, ORO, 4, False, ORO_C)


XF_ACERO = 1.38  # a steel door's half width, to its pipe's middle


def puerta_acero(m, j, copos=False):
    """A steel double door in bay j: its frame, the leaves with their strips of cold light (on both faces: the sheets'
    cut views show it from outside), a lamp over it. copos: S06-A's, a great snowflake aglow on each leaf and a strip of
    light at its foot.
    (Round 26) a portal that stands out of the wall, before the limbs of its bay's arch, in a frame of fat bright pipe
    with round shoulders, as every sheet's elevation C draws it: until then a flat dark frame in the wall's plane, its
    corners behind the limbs. The cold room's snowflakes and pipe were furniture set before the door, and went with
    whatever stands before a door (the sixteenth batch): they are the door's own now."""
    # Its size is the sheets': half its bay across, its pipe's top at nine tenths of the arch's crown (it was three metres
    # of leaves under a lintel at the crown itself: the frame filled the bay and left no room for what flanks it).
    # (The reviewer of round 26) never lower than someone passes under: in the low rooms (BAJOS) nine tenths of the crown
    # left the leaves at 1.87 m and the lintel's underside at 1.82, less than a person; there the portal stands a little
    # over its arch's crown, before it.
    h = max(2.15, 0.93 * H_ARCO - 0.33)
    xf, hf, rc, d = XF_ACERO, h + 0.1, 0.36, 0.5
    with m.con(P(30 * j, RS - 0.3)):
        bloque(m, (0, 0, h / 2), (2 * xf - 0.2, 0.3, h), ACERO, ACERO_M)
        for e in (-1, 1):  # the portal's cheeks, its shoulders, its lintel
            bloque(m, (e * xf, 0, (hf - rc) / 2), (0.24, d, hf - rc), ACERO, ACERO_C)
            bloque(m, (e * (xf - rc * 0.45), 0, hf - rc * 0.45), (rc * 0.8, d, rc * 0.8), ACERO, ACERO_C)
        bloque(m, (0, 0, hf - 0.02), (2 * (xf - rc), d, 0.26), ACERO, ACERO_C)
        hombro = lambda e, y: [(e * (xf - rc * (1 - math.cos(q))), y, hf - rc * (1 - math.sin(q)) + 0.1) for q in (0.0, 0.52, 1.05, 1.57)]
        for c in (-1, 1):  # each face
            y = c * (d / 2 - 0.02)
            nivelar(m, (0,), tubo, [(-xf, y, 0.0)] + hombro(-1, y) + hombro(1, y)[::-1] + [(xf, y, 0.0)], 0.13, ACERO, 7, False, ACERO_M)
            nivelar(m, (1, 2), tubo, [(-xf, y, 0.0), (-xf, y, hf - rc + 0.1), (-xf + rc, y, hf + 0.1), (xf - rc, y, hf + 0.1), (xf, y, hf - rc + 0.1), (xf, y, 0.0)], 0.13, ACERO, 4, False, ACERO_M)
            for e in (-1, 1):
                bloque(m, (e * (xf - 0.16) / 2, c * 0.16, h / 2 - 0.04), (xf - 0.28, 0.06, h - 0.24), ACERO, ACERO_C)
                if not copos:
                    bloque(m, (e * (xf - 0.16) / 2, c * 0.2, h * 0.68), (0.55, 0.03, 0.09), CIAN, (1, 1, 1))
                bloque(m, (e * 0.12, c * 0.21, h * 0.46), (0.05, 0.05, 0.4), ACERO, ACERO_O)
            bloque(m, (0, c * (d / 2 + 0.01), hf - 0.02), (1.2, 0.03, 0.1), CIAN, (1, 1, 1))
        if copos:
            for e in (-1, 1):
                copo(m, (e * (xf - 0.16) / 2, -0.2, h * 0.62), 0.25)
                bloque(m, (e * (xf - 0.16) / 2, -0.2, 0.2), (0.8, 0.03, 0.06), CIAN, (1, 1, 1))


def suelo(m, gris=False):
    """The floor: pale tiles in rings, two rings and eight rays of gold («SUELO»)."""
    base = (0.36, 0.34, 0.33) if gris else (1.0, 0.92, 0.86)
    for i, (r0, r1) in enumerate(((0, 3.9), (3.9, 8.4), (8.4, RS + 0.12))):
        anillo(m, r0, r1, 0.0, MARMOL, tuple(x * (1.0, 0.965, 1.0)[i] for x in base), 48, nivel=(0,))
    oro = (0.9, 0.6, 0.12) if gris else (0.98, 0.66, 0.14)
    junta = tuple(x * 0.9 for x in base)
    for r in (3.9, 8.4):
        anillo(m, r - 0.05, r + 0.05, 0.008, ORO, oro, 48, nivel=(0,))
    for r in (1.3, 2.6, 5.4, 6.9, 9.8):  # the tiles' joints, faint
        anillo(m, r - 0.015, r + 0.015, 0.006, COLOR, junta, 48, nivel=(0,))
    for i in range(24):
        a = G(15 * i)
        gordo = i % 6 == 0
        diagonal = i % 6 == 3  # «SUELO»: eight gold rays, the four diagonals from the first ring out
        r0 = 2.6 if gordo else 3.9 if i % 3 == 0 else 5.4 if i % 2 == 0 else 8.4
        s = Vector((-math.sin(a), math.cos(a), 0)) * (0.04 if gordo else 0.03 if diagonal else 0.015)
        m.add([polar(r0, a, 0.007) - s, polar(RS - 0.3, a, 0.007) - s, polar(RS - 0.3, a, 0.007) + s, polar(r0, a, 0.007) + s], [(0, 1, 2, 3)], ORO if gordo or diagonal else COLOR, oro if gordo or diagonal else junta, fija=True)


def lampara(m, p, r=0.28):
    """A warm lamp: a disc aglow under a gold rim."""
    cilindro(m, (p[0], p[1], p[2]), r, 0.03, BRASA, (0, 0, 0), 10)
    torno(m, (p[0], p[1], p[2] + 0.02), [(r, 0.0), (r + 0.06, 0.0), (r + 0.06, 0.07), (r, 0.07)], 10, ORO, ORO_C)


def columna_central(m, entera=True):
    """S03-C's great column: a gold foot banded in cold light, a fluted shaft that opens like a trumpet into the ring of
    warm light at the ceiling. The sheet draws it whole in its cut views too."""
    tope = H_TECHO - 0.2
    pie = [(1.95, 0.0), (1.95, 0.28), (1.7, 0.34), (1.7, 0.6), (1.45, 0.68), (1.45, 0.95)]
    for i in range(8):
        sector(m, 1.7, 1.73, 45 * i + 6, 45 * i + 39, 0.4, 0.54, CIAN, (0, 0, 0), 3)
    if not entera:  # a plan: its foot and the shaft cut, aglow
        torno(m, (0, 0, 0), pie + [(1.0, 1.02), (1.0, 1.3)], 24, ORO, ORO_C)
        cilindro(m, (0, 0, 1.3), 0.9, 0.02, BRASA, (0, 0, 0), 20)
        return
    n = 12
    R = lambda q: 0.72 + 2.2 * (q / n) ** 2.8
    torno(m, (0, 0, 0), pie + [(1.0, 1.05)] + [(R(q), 1.05 + (tope - 1.05) * q / n) for q in range(1, n + 1)], 20, ORO, (1.0, 0.84, 0.36))
    for i in range(10):  # its flutes, bright as the sheet's polished gold
        a = TAU * i / 10
        nivelar(m, (0,), tubo, [polar(R(q) + 0.02, a, 1.05 + (tope - 1.05) * q / n) for q in range(n + 1)], 0.06, ORO, 5, False, (1.0, 0.94, 0.62))
    nivelar(m, (0,), tubo, [polar(3.0, TAU * i / 32, tope) for i in range(32)], 0.24, ORO, 7, True, ORO_C)
    sector(m, 0.0, 2.95, 0, 360, tope - 0.02, tope + 0.04, ORO, (0.8, 0.56, 0.2), 24)
    cilindro(m, (0, 0, tope + 0.05), 1.7, 0.02, BRASA, (0, 0, 0), 20)
    for i in range(6):
        lampara(m, polar(2.3, TAU * i / 6, tope - 0.08), 0.24)


def arbol_central(m, entero=True, seta=False, frondoso=False):
    """The living trunk at the room's middle, in its round planter (a drum of steel and glass, a fat gold rim, a bed of
    green); entero: up to the ceiling; cut (a plan, an iso view): a hollow stump, as the sheets draw it."""
    sector(m, 2.25, 2.7, 0, 360, 0, 0.12, ACERO, ACERO_O, 24)
    sector(m, 2.2, 2.62, 0, 360, 0.12, 0.72, ACERO, ACERO_C, 24)
    for i in range(12):  # its panes
        sector(m, 2.6, 2.64, 30 * i + 3, 30 * i + 27, 0.22, 0.6, COLOR, (0.2, 0.25, 0.32), 3)
    nivelar(m, (0,), tubo, [polar(2.38, TAU * i / 28, 0.78) for i in range(28)], 0.3, ORO, 7, True, ORO_C)
    disco(m, (0, 0, 0.7), 2.3, COLOR, (0.22, 0.3, 0.1), 20)
    tope = H_TECHO - 0.15 if entero else 3.1  # (cut, the sheets draw it a tall slender trumpet, hollow at its mouth)
    perfil_ = [(0.86, 0.6), (0.7, 0.95), (0.58, 1.4), (0.5, 1.9)]  # (round 29: slender, its bed of green in sight between the roots)
    perfil_ += ([(0.5, tope - 1.3), (0.7, tope - 0.5), (1.3 if not seta else 3.4, tope)] if entero else [(0.47, tope - 0.7), (0.52, tope - 0.25), (0.66, tope), (0.46, tope), (0.4, tope - 0.5)])
    torno(m, (0, 0, 0), perfil_, 14, ORO, ORO_C)
    if not entero:
        disco(m, (0, 0, tope - 0.45), 0.38, COLOR, (0.45, 0.26, 0.05), 12)
    for i in range(5):  # the roots that buttress it
        a0 = TAU * i / 5 + 0.6
        nivelar(m, (0,), tubo, [polar(1.95, a0, 0.66), polar(1.5, a0 + 0.04, 0.86), polar(0.98, a0 + 0.09, 1.25), polar(0.62, a0 + 0.14, 1.75), polar(0.42, a0 + 0.18, 2.35)], lambda t: 0.3 - 0.1 * t, ORO, 7, False, (1.0, 0.74, 0.22))
    for i in range(20):  # the bed: round cushions of green (the iso views)
        a, q = i * 2.39996, 0.75 + 1.2 * math.sqrt(i / 20)
        nivelar(m, (0,), bola, polar(q, a, 0.74), (0.34, 0.2), 7, 4, mat=COLOR, col=(0.24 + 0.05 * (i % 3), 0.46 + 0.05 * (i % 2), 0.1))
    for i in range(22):  # the green at its foot
        a = TAU * i / 22 + m.rng.uniform(-0.12, 0.12)
        e = m.rng.uniform(0.42, 0.62)
        mata(m, polar(m.rng.uniform(1.35, 2.0), a, 0.68), (e, e, e * 1.1), 6, 0.6)
    if frondoso:  # S08-A: the greenhouse's planter brims with great leaves
        for i in range(12):
            e = m.rng.uniform(0.7, 0.95)
            mata(m, polar(m.rng.uniform(1.1, 1.9), TAU * (i + 0.5 * m.rng.random()) / 12, 0.8), (e, e, e * 1.2), 6, 1.05)
    for i in range(6):
        a, z = TAU * m.rng.random(), m.rng.uniform(1.0, 1.8)
        ramo(m, polar(1.0 - 0.22 * z, a, z), polar(1, a, 0.3), m.rng.uniform(0.35, 0.55), (0.75, 1.0, 0.5), HIEDRA, (0,))


def costilla(m, pts, ancho, col):
    """A ceiling's rib: a flat band of gold with a raised back, ancho(t) to either side of pts (which lie on the ceiling).
    Flat, not round: as wide as the sheets draw it, a tube would hang down to one's head."""
    n, vs = len(pts), []
    for i, p in enumerate(pts):
        d = pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]
        s, w = Vector((-d.y, d.x, 0)).normalized(), ancho(i / (n - 1))
        vs += [p - s * w, p - s * (w * 0.5) - Z * (0.1 + 0.16 * w), p + s * (w * 0.5) - Z * (0.1 + 0.16 * w), p + s * w]
    m.add(vs, [(4 * i + j, 4 * i + j + 1, 4 * i + 5 + j, 4 * i + 4 + j) for i in range(n - 1) for j in range(3)], ORO_T, col, liso=True, fija=True)


H_CUPULA = 8.4  # the greenhouse dome's rise over its rim (S08-A draws it nearly a half ball; the hero view's, 0.6 of its radius)


def techo(m, tipo="petalos", col=None):
    """The ceiling («TECHO»): cream petals between the gold limbs that leave its hub in four pairs, each to a block at the
    rim; or its variants (cian: a strip of cold light in each petal; frio: steel panels; cupula: the greenhouse's glass)."""
    zr = H_VIGA + 0.3
    Zc = lambda r: H_TECHO - (H_TECHO - zr) * (r / RS) ** 2
    nr, na = 6, 32
    frio, recto = tipo == "frio", tipo in ("radios", "cian")
    col = (0.88, 0.89, 0.94) if frio else col or ((0.92, 0.83, 0.82) if tipo == "cian" else (0.97, 0.88, 0.83))  # (the sheets: a rosy plaster, mauve where the cold bars light it)
    rr = [RS * i / nr for i in range(nr + 1)]
    if tipo == "cupula":  # S08-A: the greenhouse's glass dome, ribbed in gold
        Zc = lambda r: zr + H_CUPULA * math.sqrt(max(0.0, 1 - (r / RS) ** 2))
        nr = 9
        rr = [RS * math.sin(math.pi / 2 * i / nr) for i in range(nr + 1)]  # (even along its curve: it stands upright at the rim)
    vs = [polar(r, TAU * j / na, Zc(r)) for r in rr for j in range(na)]
    fs = [(i * na + j, (i + 1) * na + j, (i + 1) * na + (j + 1) % na, i * na + (j + 1) % na) for i in range(nr) for j in range(na)]
    if tipo == "cupula":
        m.add(vs, fs, VIDRIO_S, (1, 1, 1), [[(0, 0), (1, 0), (1, 1), (0, 1)]] * len(fs), liso=True, fija=True)
    else:
        m.add(vs, fs, ACERO if frio else TECHO_Y.get(col, TECHO_Y[TINTES_TECHO[0]]), col, liso=True, fija=True)
    H = lambda r, a, dz=0.06: polar(r, a, Zc(r) - dz)
    oro = ORO_C
    mat = ORO if tipo == "cupula" or frio else ORO_T  # (the cold room's and the dome's do not glow)
    if tipo == "cupula":
        # «CÚPULA» and «TECHO»: eight stout ribs from the crown to the rim's blocks, flaring at their feet; between each
        # two, a lesser rib that comes down onto the crown of a round arch sprung from their feet. (Until round 18 it
        # was a thin grid of sixteen meridians and three rings, and a flatter dome.)
        D = lambda az, fi: polar(RS * math.sin(fi), az, zr + H_CUPULA * math.cos(fi))  # (in the glass itself: seen from both sides)
        f0, fa = G(7), G(63)  # where the ribs leave the crown; the arches' crown
        for k in range(8):
            az = TAU * k / 8
            nivelar(m, (0,), tubo, [D(az, f0 + (G(90) - f0) * q / 12) for q in range(13)], lambda t: 0.3 + 0.2 * max(0.0, (t - 0.72) / 0.28) ** 1.6, ORO, 6, False, ORO_C)
            am = az + TAU / 16
            nivelar(m, (0,), tubo, [D(am, f0 + (fa - f0) * q / 7) for q in range(8)], 0.24, ORO, 6, False, ORO_C)
            nivelar(m, (0,), tubo, [D(am + G(20.5) * s, G(90) - (G(90) - fa) * math.sqrt(max(0.0, 1 - s * s))) for s in (-1 + 2 * q / 14 for q in range(15))], 0.24, ORO, 6, False, ORO_C)
        torno(m, (0, 0, Zc(0) - 0.08), [(0.75, 0.0), (1.4, 0.0), (1.4, 0.34), (1.15, 0.5), (0.75, 0.5)], 16, ORO, ORO_C)  # the crown's collar, outside
    elif not frio:
        for k in range(8):  # the limbs: they leave the hub in four pairs and part, each to its block
            b = 45 * k if recto else 22.5 + 45 * k
            c = b if recto else 90 * round(b / 90)
            costilla(m, [H(1.5 + (RS - 2.2) * q / 12, G(c + (b - c) * (q / 12) ** 1.5), 0.03) for q in range(13)],
                     (lambda t: 0.44 + 0.66 * max(0.0, (t - 0.5) / 0.5) ** 1.7) if recto else (lambda t: 0.42 - 0.1 * t + 0.3 * max(0.0, (t - 0.8) / 0.2)), ORO_C)
            if recto:  # straight spokes («radios»): they flare like trumpets into their block, and do not fork
                if tipo == "radios":  # S05-B's «TECHO»: a long drop of warm light set in each trumpet
                    s, vl = Vector((-math.sin(G(b)), math.cos(G(b)), 0)), []
                    for i in range(9):
                        t = 0.6 + 0.33 * i / 8
                        w = 0.44 + 0.66 * max(0.0, (t - 0.5) / 0.5) ** 1.7
                        p = H(1.5 + (RS - 2.2) * t, G(b), 0.03 + 0.1 + 0.16 * w + 0.015)
                        g_ = 0.42 * w * math.sin(math.pi * (i / 8) ** 1.7) ** 0.8  # (its fat end by the rim)
                        vl += [p - s * g_, p + s * g_]
                    m.add(vl, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(8)], LUZ_T, (1, 1, 1), fija=True)
                continue
            lado = 1 if b > c else -1  # and a lesser limb forks off it, to the rim beside its block
            nivelar(m, (0,), tubo, [H(0.9 + (RS - 1.3) * (5 + 7 * q / 6) / 12, G(c + (b - c) * ((5 + 7 * q / 6) / 12) ** 1.5 + lado * 13 * (q / 6) ** 1.4), 0.12) for q in range(7)], lambda t: 0.2 - 0.08 * t, ORO_T, 6, False, ORO_C)
        for k in range(8):  # each petal's veins, faint
            a = G(45 * k + (22.5 if recto else 0))
            for e in (-0.5, 0.5):
                nivelar(m, (0,), tubo, [H(2.6 + (RS - 3.6) * q / 8, a + e * G(13) * math.sin(math.pi * q / 8)) for q in range(9)], 0.03, COLOR, 4, False, tuple(0.88 * x for x in col))
            if tipo == "cian":  # S06-B/C, S07: a short bar of cold light in each petal, in its pale halo
                s = Vector((-math.sin(a), math.cos(a), 0))
                for r0, r1, w, dz, mat_, c_ in ((4.1, 7.5, 0.52, 0.02, COLOR, tuple(min(1.0, 0.8 * x + 0.16 + 0.06 * i) for i, x in enumerate(col))), (4.3, 7.3, 0.32, 0.04, CIAN, (1, 1, 1))):
                    p0, p1 = H(r0, a, dz), H(r1, a, dz)
                    m.add([p0 - s * w, p0 + s * w, p1 + s * w, p1 - s * w], [(0, 1, 2, 3)], mat_, c_, fija=True)
    else:  # the cold room's panels (S06-A's «TECHO»): four seams and a ring, eight short bars of cold light
        nivelar(m, (0,), tubo, [H(RS * 0.62, TAU * i / 32, 0.03) for i in range(32)], 0.03, ACERO, 4, True, ACERO_O)
        for i in range(8):
            a = TAU * i / 8
            nivelar(m, (0,), tubo, [H(RS * q / 8, a, 0.05) for q in range(1, 9)], 0.07 if i % 2 == 0 else 0.03, ACERO, 5, False, ACERO_M)
            p0, p1 = H(3.6 if i % 2 else 4.2, a, 0.09), H(7.4 if i % 2 else 7.6, a, 0.09)
            s = Vector((-math.sin(a), math.cos(a), 0)) * 0.42
            if i not in (2, 6):  # none towards A (the evaporator) nor C (the door)
                m.add([p0 - s, p1 - s, p1 + s, p0 + s], [(0, 1, 2, 3)], CIAN, (1, 1, 1), fija=True)
        for a in (45, 135, 225, 315):  # a duct unit under each diagonal's end, the two by A piped to the evaporator
            with m.con(P(a, RS - 1.9) @ Matrix.Translation((0, 0, Zc(RS - 1.9) - 0.5))):
                bloque(m, (0, 0, 0.2), (3.8, 1.7, 0.4), ACERO, ACERO_M)
                bloque(m, (0, 0, -0.02), (3.3, 1.2, 0.05), ACERO, ACERO_O)
        zt = Zc(RS - 2.4) - 0.5
        with m.con(P(90, RS - 2.3) @ Matrix.Translation((0, 0, zt))):  # the evaporator's head, seen from below
            bloque(m, (0, 0, 0.22), (6.6, 2.5, 0.44), ACERO, ACERO_C)
            bloque(m, (0, 0, -0.02), (6.2, 2.1, 0.05), ACERO, ACERO_O)
            for i in (-1, 0, 1):
                with m.con(Matrix.Translation((i * 1.95, 0, -0.06)) @ Matrix.Rotation(math.pi / 2, 4, "X")):
                    ventilador(m, (0, 0, 0), 0.82)
        for e in (-1, 1):
            nivelar(m, (0,), tubo, [polar(RS - 1.5, G(90 + e * (14 + 26 * q / 6)), Zc(RS - 1.5) - 0.3) for q in range(7)], 0.2, ACERO, 6, False, ACERO_M)
    g = 1.0 if tipo == "cupula" or frio else 1.5  # (the sheets' hub is a fat boss, 3.5 m across)
    torno(m, (0, 0, Zc(0) - 0.55), [(0.0, 0.0), (0.45 * g, 0.0), (0.45 * g, 0.12), (0.95 * g, 0.12), (1.2 * g, 0.3), (1.2 * g, 0.5)], 16, mat, oro)
    disco(m, (0, 0, Zc(0) - 0.56), 0.42 * g, COLOR, tuple(0.45 * x for x in oro), 14, abajo=True)  # the hub's eye
    sector(m, RS - 0.45, RS + 0.25, 0, 360, H_VIGA, H_VIGA + 0.36, mat, oro, 48)
    nivelar(m, (0,), tubo, [polar(RS - 0.75, TAU * i / 48, H_VIGA + 0.3) for i in range(48)], 0.1, COLOR, 5, True, (0.5, 0.6, 0.72))
    nivelar(m, (0,), tubo, [polar(RS - 1.05, TAU * i / 48, H_VIGA + 0.36) for i in range(48)], 0.17, mat, 6, True, oro)
    for k in range(8):  # a gold block where each limb lands
        with m.con(P((0 if recto or tipo == "cupula" else 22.5) + 45 * k, RS - 0.55)):
            bloque(m, (0, 0, H_VIGA + 0.22), (2.2, 1.5, 0.56), mat, (1.0, 0.74, 0.22))


def cascara(m, S, modo="entera", alto=None):
    """A room's shell. modo: entera (the game's), muros (no ceiling: an elevation), corte (walls cut at alto(angle): a plan,
    an iso view), techo (the ceiling alone), suelo (the floor and the pillars' feet)."""
    puertas = S.get("puertas", {270: "acero"})
    vidrio = NOCHE if S.get("noche") else VIDRIO_S
    ciegos = S.get("ciegos", {})
    ZOCALO[0] = S.get("zocalo", CREMA)
    m.centro = (0, 0)  # the vertices of the tree (or the column) at its middle
    m.aceros = []  # this shell's steel doors: (its first vertex, its last and one more, its bay's angle). (The reviewer of round 27: kept in the mesh itself, it was a list of the module's that only held while holgar followed cascara on the same mesh.)
    if modo != "techo":
        suelo(m, S.get("gris", False))
        sector(m, RS + 0.1, RS + 0.5, 0, 360, -0.3, 0.1, ORO, ORO_C, 48)
    if modo in ("entera", "techo"):
        techo(m, S.get("techo", "petalos"), S.get("techo_col"))
    if modo == "techo":
        return
    corta = (lambda a: 1.1) if modo == "suelo" else alto if modo == "corte" else (lambda a: None)
    fuera = lambda h: h is not None and h < 0  # (an iso view that takes the front wall away whole: S03-C)
    for k in range(12):
        if not fuera(corta(15 + 30 * k)):
            pilar(m, k, corta(15 + 30 * k))
    for j in range(12):
        tipo = puertas.get(30 * j)
        h = corta(30 * j)
        if fuera(h):
            continue
        bahia(m, j, h, tipo, vidrio, ciegos.get(30 * j, S.get("ciego") if tipo != "oro" else None) if tipo != "acero" else ciegos.get(30 * j, S.get("ciego") or CREMA))
        if tipo == "acero":
            v0_ = len(m.v)
            puerta_acero(m, j, S.get("copos", False) and 30 * j == 270)
            m.aceros.append((v0_, len(m.v), 30 * j))
    v0_ = len(m.v)
    if modo != "suelo" and S.get("arbol", True):
        if S.get("seta"):
            columna_central(m, modo == "entera" or max(corta(30 * j) or 9 for j in range(12)) > 1.12)
        else:
            arbol_central(m, modo == "entera", frondoso=S.get("techo") == "cupula")
    m.centro = (v0_, len(m.v))


def fondo(nombre):
    """What is seen through the glass: the savanna from up in the tree."""
    f = Malla(nombre + "-sabana", 7)
    with f.con(Matrix.Translation((0, 0, -18.0))):
        sabana(f, RS + 6)
        anillo(f, 0.0, 460.0, -0.3, COLOR, (0.6, 0.58, 0.3), 40, nivel=(0, 1, 2))
    return f


# ── The steel kitchen kit (the sheets' «acero» with its dashes of cold light) ─────────────────────────────────────────


def raya(m, c, w, vertical=False):
    bloque(m, c, (0.05, 0.02, w) if vertical else (w, 0.02, 0.05), CIAN, (1, 1, 1))


def mueble(m, w, d=0.75, h=0.9, puertas=None, tapa=TAPA, cian=True, x=0.0, y=0.0):
    d, y = d * FONDO, y - d * (FONDO - 1) / 2
    """A steel base cabinet: its plinth, the doors with their handles, a dash of light on each, the worktop."""
    bloque(m, (x, y, 0.06), (w - 0.06, d - 0.08, 0.12), ACERO, ACERO_O)
    bloque(m, (x, y, 0.12 + (h - 0.18) / 2), (w, d, h - 0.18), ACERO, ACERO_C)
    bloque(m, (x, y, h - 0.05), (w + 0.08, d + 0.08, 0.1), MARMOL, tapa)
    if DORADO:
        bloque(m, (x, y - d / 2 - 0.05, h - 0.05), (w + 0.12, 0.04, 0.13), ORO, ORO_V)
        bloque(m, (x, y - d / 2 - 0.02, 0.06), (w - 0.02, 0.04, 0.12), ORO, ORO_C)
    n = puertas or max(1, round(w / 0.7))
    for i in range(n):
        xi = x - w / 2 + w * (i + 0.5) / n
        bloque(m, (xi, y - d / 2 - 0.012, 0.12 + (h - 0.2) / 2), (w / n - 0.05, 0.024, h - 0.3), ACERO, ACERO_M)
        bloque(m, (xi + w / n * 0.3, y - d / 2 - 0.04, h * 0.6), (0.03, 0.03, 0.2), ACERO, ACERO_O)
        if cian:
            raya(m, (xi, y - d / 2 - 0.03, 0.3), w / n * 0.45)


def grifo(m, x, y=0.2, z=0.9):
    tubo(m, [(x, y, z), (x, y, z + 0.42), (x, y - 0.06, z + 0.54), (x, y - 0.18, z + 0.56), (x, y - 0.26, z + 0.44)], 0.032, ACERO, 5, False, ACERO_C)


def fregadero(m, x, y=0.0, z=0.9, w=0.62):
    bloque(m, (x, y - 0.05, z + 0.005), (w, 0.44, 0.014), COLOR, (0.3, 0.33, 0.38))
    grifo(m, x, y + 0.24, z)


def placa(m, x, y=0.0, z=0.9, w=0.72):
    bloque(m, (x, y - 0.02, z + 0.006), (w, 0.72 * w, 0.014), COLOR, (0.05, 0.06, 0.09))
    for dx in (-0.235 * w, 0.235 * w):
        for dy in (-0.17 * w, 0.17 * w):
            sector(m, 0.08 * w, 0.14 * w, 0, 360, z + 0.013, z + 0.019, CIAN, (1, 1, 1), 8, (x + dx, y - 0.02 + dy))


def tabla(m, x, y=0.0, z=0.9, w=0.5):
    bloque(m, (x, y - 0.02, z + 0.022), (w, 0.8 * w, 0.045), ORO, (1.0, 0.7, 0.22))


def olla(m, x, y=0.0, z=0.9, r=0.16):
    """A stout steel pot (the kitchens' elevations): its lid and knob, a handle at either side."""
    cilindro(m, (x, y, z), r, r * 1.2, ACERO, ACERO_M, 8)
    cilindro(m, (x, y, z + r * 1.2), r * 1.06, r * 0.14, ACERO, ACERO_C, 8)
    cilindro(m, (x, y, z + r * 1.34), r * 0.2, r * 0.2, ACERO, ACERO_O, 5)
    bloque(m, (x, y, z + r * 0.95), (r * 2.7, 0.04, 0.03), ACERO, ACERO_O)


def bote(m, c, r=0.085, h=0.24, col=AMBAR):
    cilindro(m, c, r, h, COLOR, col, 6)
    cilindro(m, (c[0], c[1], c[2] + h), r * 0.9, 0.04, ACERO, ACERO_O, 6)


def utensilios(m, x, y=0.0, z=0.9):
    cilindro(m, (x, y, z), 0.09, 0.2, ACERO, ACERO_M, 7)
    for dx, col in ((-0.04, ACERO_O), (0.0, (0.9, 0.6, 0.2)), (0.04, ACERO_O)):
        bloque(m, (x + dx, y, z + 0.3), (0.025, 0.025, 0.24), ACERO, col)


def cuenco(m, x, y=0.0, z=0.9, col=(0.35, 0.65, 0.2)):
    torno(m, (x, y, z), [(0.12, 0.0), (0.26, 0.15), (0.22, 0.15), (0.0, 0.06)], 8, ORO, (1.0, 0.7, 0.2))
    bola(m, (x, y, z + 0.16), (0.2, 0.1), 7, 4, mat=COLOR, col=col)


CARGAS = {"doradas": ((0.98, 0.74, 0.2), (0.95, 0.66, 0.15), (1.0, 0.8, 0.3)), "cajas": ((0.95, 0.55, 0.15), (0.35, 0.62, 0.25), (0.25, 0.5, 0.8), (0.95, 0.8, 0.25)), "carton": ((0.78, 0.6, 0.38), (0.7, 0.52, 0.32))}


def cargar(m, tipo, w, d, z, alto, x=0.0, y=0.0):
    """A shelf's load across its width."""
    if tipo == "botes":
        n = max(1, round(w / 0.24))
        for i in range(n):
            bote(m, (x - w / 2 + w * (i + 0.5) / n, y, z), 0.085, min(0.26, alto * 0.75), m.rng.choice((AMBAR, (1.0, 0.78, 0.3), (0.9, 0.5, 0.12))))
    elif tipo in CARGAS:
        n = max(1, round(w / 0.55))
        for i in range(n):
            h = min(alto * 0.8, 0.34)
            xi, wi, c_ = x - w / 2 + w * (i + 0.5) / n, w / n - 0.08, m.rng.choice(CARGAS[tipo])
            bloque(m, (xi, y, z + h / 2), (wi, d * 0.85, h), COLOR, c_)
            # (Round 27) a crate has its lid and its label, as the sheets' racks draw them: they were bare blocks of colour.
            if tipo != "carton":
                bloque(m, (xi, y, z + h + 0.02), (wi + 0.03, d * 0.85 + 0.03, 0.04), COLOR, tuple(min(1.0, q * 0.8 + 0.2) for q in c_))
            yf = y - d * 0.425 - 0.004
            m.add([(xi - wi * 0.28, yf, z + h * 0.3), (xi + wi * 0.28, yf, z + h * 0.3), (xi + wi * 0.28, yf, z + h * 0.72), (xi - wi * 0.28, yf, z + h * 0.72)], [(0, 1, 2, 3)], COLOR, (1.0, 0.95, 0.82) if tipo != "carton" else (0.93, 0.86, 0.7))
    elif tipo == "ollas":
        n = max(1, round(w / 0.4))
        for i in range(n):
            olla(m, x - w / 2 + w * (i + 0.5) / n, y, z, 0.13)
    elif tipo == "verduras":
        n = max(1, round(w / 0.6))
        for i in range(n):
            xi = x - w / 2 + w * (i + 0.5) / n
            bloque(m, (xi, y, z + 0.06), (w / n - 0.1, d * 0.8, 0.12), ACERO, ACERO_M)
            col = m.rng.choice(((0.3, 0.62, 0.18), (0.88, 0.18, 0.12), (0.98, 0.78, 0.15), (0.95, 0.5, 0.12)))
            for q in (-0.17, 0.0, 0.17):
                bola(m, (xi + q, y - d * 0.2, z + 0.2), (0.12, 0.1), 6, 4, mat=COLOR, col=m.var(col, 0.12))
    elif tipo == "panes":
        n = max(2, round(w / 0.24))
        for i in range(n):
            bola(m, (x - w / 2 + w * (i + 0.5) / n, y - d * 0.25, z + 0.08), (0.11, 0.075), 6, 4, mat=COLOR, col=m.var((1.0, 0.72, 0.2), 0.1))
    elif tipo == "matraces":
        n = max(2, round(w / 0.3))
        for i in range(n):
            matraz(m, x - w / 2 + w * (i + 0.5) / n, y, z)
    elif tipo == "sacos":
        n = max(1, round(w / 0.6))
        for i in range(n):
            bola(m, (x - w / 2 + w * (i + 0.5) / n, y, z + 0.14), (0.27, 0.15), 8, 5, mat=COLOR, col=m.var((0.85, 0.74, 0.52), 0.08))
    elif tipo == "bandejas":
        for q in range(max(1, int(alto / 0.12))):
            bloque(m, (x, y, z + 0.05 + 0.12 * q), (w, d * 0.9, 0.025), ACERO, ACERO_M)
    elif tipo == "carne":
        n = max(1, round(w / 0.5))
        for i in range(n):
            xi = x - w / 2 + w * (i + 0.5) / n
            bloque(m, (xi, y, z + 0.02), (w / n - 0.08, d * 0.85, 0.04), ACERO, ACERO_M)
            bloque(m, (xi, y, z + 0.09), (w / n - 0.16, d * 0.6, 0.1), COLOR, m.var((0.85, 0.3, 0.28), 0.12))
    elif tipo == "lechugas":  # (S08-A: a rack full of green heads, each in its crate)
        n = max(1, round(w / 0.4))
        for i in range(n):
            xi = x - w / 2 + w * (i + 0.5) / n
            bloque(m, (xi, y, z + 0.07), (w / n - 0.05, d * 0.85, 0.14), COLOR, (0.72, 0.82, 0.42))
            bola(m, (xi, y - d * 0.1, z + 0.2), (0.15, 0.11), 6, 4, mat=COLOR, col=m.var((0.42, 0.72, 0.14), 0.1))
    elif tipo == "plantas":
        n = max(1, round(w / 0.45))
        for i in range(n):
            xi = x - w / 2 + w * (i + 0.5) / n
            bloque(m, (xi, y, z + 0.05), (w / n - 0.06, d * 0.8, 0.1), ACERO, ACERO_M)
            bola(m, (xi, y - 0.05, z + 0.17), (0.17, 0.12), 6, 4, mat=COLOR, col=m.var((0.4, 0.7, 0.13), 0.12))
            mata(m, (xi, y, z + 0.14), (0.17, 0.17, min(0.3, alto * 0.7)), 5, 0.32)


def estante(m, w=1.6, h=2.0, d=0.5, niveles=4, carga="botes", x=0.0, y=0.0, base=False):
    d, y = d * FONDO, y - d * (FONDO - 1) / 2
    """An open steel rack: four posts, its shelves and what they hold (carga: one kind, or one per shelf from below).
    base: a closed cupboard under it instead of its lowest shelves."""
    for sx in (-1, 1):
        for sy in (-1, 1):
            bloque(m, (x + sx * (w / 2 - 0.04), y + sy * (d / 2 - 0.04), h / 2), (0.08, 0.08, h), ACERO, ACERO_M)  # (stout posts: the elevations)
    z0 = 0.2
    if base:
        mueble(m, w - 0.04, d / FONDO, 0.85, x=x, y=y + (d / FONDO) * (FONDO - 1) / 2)
        z0, niveles = 1.2, niveles - 1
    paso = (h - 0.2 - z0) / max(1, niveles - 1)
    for i in range(niveles):
        z = z0 + paso * i
        bloque(m, (x, y, z), (w, d, 0.06), ACERO, ACERO_C)
        c = carga if isinstance(carga, str) else carga[i % len(carga)]
        if c:
            cargar(m, c, w - 0.2, d - 0.12, z + 0.02, paso - 0.06 if i < niveles - 1 else 0.3, x, y)


def copo(m, c, r=0.19):
    for a in (0, 60, 120):
        with m.con(Matrix.Translation(c) @ Matrix.Rotation(G(a), 4, "Y")):
            bloque(m, (0, 0, 0), (2 * r, 0.014, 0.045), CIAN, (1, 1, 1))
            for e in (-1, 1):
                bloque(m, (e * r * 0.7, 0, 0), (0.04, 0.014, 0.16), CIAN, (1, 1, 1))


def nevera2(m, w=1.8, h=2.2, d=0.8, x=0.0, y=0.0, copos=True):
    d, y = d * FONDO, y - d * (FONDO - 1) / 2
    """A double cold cabinet: two doors, their handles, the snowflake on each, a line of cold light over them."""
    bloque(m, (x, y, 0.05), (w - 0.04, d - 0.04, 0.1), ACERO, ACERO_O)
    bloque(m, (x, y, 0.1 + (h - 0.1) / 2), (w, d, h - 0.1), ACERO, ACERO_C)
    bloque(m, (x, y - d / 2 - 0.01, h / 2 + 0.05), (0.025, 0.02, h - 0.3), ACERO, ACERO_O)
    for s in (-1, 1):
        bloque(m, (x + s * w * 0.25, y - d / 2 - 0.012, h / 2 + 0.03), (w / 2 - 0.08, 0.024, h - 0.36), ACERO, ACERO_M)
        bloque(m, (x + s * 0.09, y - d / 2 - 0.05, h * 0.52), (0.04, 0.04, 0.5), ACERO, ACERO_O)
        if copos:
            copo(m, (x + s * w * 0.27, y - d / 2 - 0.03, h * 0.6))
    raya(m, (x, y - d / 2 - 0.02, h - 0.1), w * 0.7)


def nevera3(m, w=2.7, h=2.2, d=0.8, x=0.0, y=0.0, n=3):
    """A bank of cold cabinets (S06-B's side A): n doors, a handle and a snowflake on each, a line of cold light over them."""
    d, y = d * FONDO, y - d * (FONDO - 1) / 2
    bloque(m, (x, y, 0.05), (w - 0.04, d - 0.04, 0.1), ACERO, ACERO_O)
    bloque(m, (x, y, 0.1 + (h - 0.1) / 2), (w, d, h - 0.1), ACERO, ACERO_C)
    bloque(m, (x, y, h + 0.03), (w + 0.06, d + 0.06, 0.06), ACERO, ACERO_M)
    for i in range(n):
        xi = x - w / 2 + w * (i + 0.5) / n
        bloque(m, (xi, y - d / 2 - 0.012, h / 2 + 0.03), (w / n - 0.08, 0.024, h - 0.36), ACERO, ACERO_M)
        bloque(m, (xi + w / n * 0.36, y - d / 2 - 0.05, h * 0.5), (0.04, 0.04, 0.5), ACERO, ACERO_O)
        copo(m, (xi - 0.04, y - d / 2 - 0.03, h * 0.62))
    raya(m, (x, y - d / 2 - 0.02, h - 0.1), w * 0.7)


def vitrina(m, w=2.6, h=2.1, d=0.8, x=0.0, y=0.0, carga="verduras"):
    d, y = d * FONDO, y - d * (FONDO - 1) / 2
    """A glass-fronted cold cabinet: its lit shelves of produce behind two panes."""
    bloque(m, (x, y, 0.1), (w, d, 0.2), ACERO, ACERO_O)
    bloque(m, (x, y + d / 2 - 0.04, h / 2 + 0.1), (w, 0.08, h - 0.2), COLOR, (0.86, 0.9, 0.93))
    bloque(m, (x, y, h - 0.09), (w, d, 0.18), ACERO, ACERO_C)
    for s in (-1, 1):
        bloque(m, (x + s * (w / 2 - 0.04), y, h / 2), (0.08, d, h), ACERO, ACERO_C)
    bloque(m, (x, y - d / 2 + 0.03, h / 2), (0.07, 0.06, h - 0.3), ACERO, ACERO_C)
    for i in range(4):
        z = 0.24 + (h - 0.55) * i / 4
        bloque(m, (x, y, z), (w - 0.16, d - 0.14, 0.03), ACERO, ACERO_C)
        cargar(m, carga, w - 0.4, d - 0.3, z + 0.02, 0.3, x, y)
    m.add([(x - w / 2 + 0.08, y - d / 2, 0.2), (x + w / 2 - 0.08, y - d / 2, 0.2), (x + w / 2 - 0.08, y - d / 2, h - 0.18), (x - w / 2 + 0.08, y - d / 2, h - 0.18)], [(0, 1, 2, 3)], VITRINA, (1, 1, 1), fija=True)
    raya(m, (x, y - d / 2 - 0.02, h - 0.09), w * 0.6)


def horno(m, w=1.5, h=2.1, d=0.8, x=0.0, y=0.0, n=3):
    d, y = d * FONDO, y - d * (FONDO - 1) / 2
    """A stack of ovens: each a dark window aglow and its handle."""
    bloque(m, (x, y, h / 2), (w, d, h), ACERO, ACERO_C)
    paso = (h - 0.3) / n
    for i in range(n):
        z = 0.2 + paso * (i + 0.5)
        bloque(m, (x, y - d / 2 - 0.012, z), (w - 0.16, 0.024, paso - 0.12), ACERO, ACERO_O)
        bloque(m, (x, y - d / 2 - 0.026, z - 0.04), (w - 0.4, 0.01, paso - 0.34), BRASA, (0, 0, 0))
        bloque(m, (x, y - d / 2 - 0.06, z + paso / 2 - 0.13), (w - 0.3, 0.035, 0.035), ACERO, ACERO_M)
    raya(m, (x, y - d / 2 - 0.02, h - 0.08), w * 0.5)


def carro(m, w=0.75, h=1.9, d=0.7, x=0.0, y=0.0, carga="panes"):
    """A tall trolley of trays on its wheels."""
    for sx in (-1, 1):
        for sy in (-1, 1):
            bloque(m, (x + sx * (w / 2 - 0.025), y + sy * (d / 2 - 0.025), h / 2 + 0.06), (0.04, 0.04, h - 0.12), ACERO, ACERO_M)
            cilindro(m, (x + sx * (w / 2 - 0.03), y + sy * (d / 2 - 0.03), 0.0), 0.05, 0.1, COLOR, (0.15, 0.15, 0.17), 6)
    for i in range(7):
        bloque(m, (x, y, 0.28 + (h - 0.45) * i / 6), (w - 0.06, d - 0.04, 0.06), ACERO, ACERO_C)
        if carga and i < 6:
            cargar(m, carga, w - 0.14, d - 0.1, 0.3 + (h - 0.45) * i / 6, 0.2, x, y)
    bloque(m, (x, y, h + 0.02), (w, d, 0.04), ACERO, ACERO_C)


def campana(m, w=5.0, d=1.6, z=2.45, x=0.0, y=0.0, hasta=None, siempre=False, alto=0.4, cima=0.72, tubos=1):
    """An extraction hood: a steel canopy, its duct up, a line of cold light along its lip.
    alto, cima: the canopy's height and how far it narrows; tubos: 2 for the twin thin ducts of S02's elevation."""
    if CORTE and not siempre:
        return
    a, b, k = w / 2, d / 2, cima
    z0 = z + (0.16 if tubos == 2 else 0.0)  # (a skirt under the tall canopies)
    vs = [(x - a, y - b, z0), (x + a, y - b, z0), (x + a, y + b, z0), (x - a, y + b, z0), (x - a * k, y - b * 0.55 * k / 0.72, z + alto), (x + a * k, y - b * 0.55 * k / 0.72, z + alto), (x + a * k, y + b * 0.8, z + alto), (x - a * k, y + b * 0.8, z + alto)]
    m.add(vs, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], ACERO, ACERO_C)
    if tubos == 2:
        bloque(m, (x, y, z + 0.08), (w, d, 0.16), ACERO, ACERO_M)
    bloque(m, (x, y - b, z + 0.06), (w + 0.04, 0.05, 0.16), ACERO, ACERO_M)
    raya(m, (x, y - b - 0.03, z + 0.06), w * 0.5)
    h1 = hasta or H_VIGA
    if tubos == 2:
        yc = y + b * (0.8 - 0.55 * k / 0.72) / 2
        bloque(m, (x, yc, z + alto + 0.09), (a * k * 2 + 0.06, 0.5, 0.18), ACERO, ACERO_M)  # its collar
        for s in (-1, 1):
            bloque(m, (x + s * 0.15, yc, (z + alto + 0.18 + h1) / 2), (0.2, 0.3, h1 - z - alto - 0.18), ACERO, ACERO_C)
    else:
        bloque(m, (x, y + b * 0.2, (z + alto + h1) / 2), (0.6, 0.5, h1 - z - alto), ACERO, ACERO_M)


def fogon(m, x, w=2.0, d=0.75, h=0.9, y=0.0, n=3):
    """A range (S02's elevation A): a steel body, an oven of dark glass aglow in each of its fronts under its knobs,
    the burners on its top."""
    d, y = d * FONDO, y - d * (FONDO - 1) / 2
    f = y - d / 2
    bloque(m, (x, y, 0.06), (w - 0.06, d - 0.08, 0.12), ACERO, ACERO_O)
    bloque(m, (x, y, 0.12 + (h - 0.18) / 2), (w, d, h - 0.18), ACERO, ACERO_C)
    bloque(m, (x, y, h - 0.05), (w + 0.08, d + 0.08, 0.1), ACERO, ACERO_M)
    if DORADO:
        bloque(m, (x, f - 0.05, h - 0.05), (w + 0.12, 0.04, 0.13), ORO, ORO_V)
        bloque(m, (x, f - 0.02, 0.06), (w - 0.02, 0.04, 0.12), ORO, ORO_C)
    for i in range(n):
        xi, wi = x - w / 2 + w * (i + 0.5) / n, w / n
        bloque(m, (xi, f - 0.012, 0.41), (wi - 0.06, 0.024, 0.5), ACERO, ACERO_M)
        bloque(m, (xi, f - 0.028, 0.39), (wi - 0.2, 0.012, 0.32), PANTALLA, (0, 0, 0))
        bloque(m, (xi, f - 0.036, 0.33), (wi - 0.34, 0.012, 0.1), CIAN, (1, 1, 1))
        bloque(m, (xi, f - 0.055, 0.61), (wi - 0.16, 0.035, 0.035), ACERO, ACERO_O)
        for q in (-1, 0, 1):
            bloque(m, (xi + q * 0.13, f - 0.03, 0.74), (0.06, 0.03, 0.06), ACERO, ACERO_O)
    for i in range(2):
        placa(m, x - w / 4 + w / 2 * i, y + d * 0.1, h, min(0.85, w / 2 - 0.12))


def pantalla(m, w=3.6, h=1.3, z=1.1, x=0.0, y=0.0, dibujo="chef"):
    """A screen: deep blue aglow in a steel frame, its drawing in lines of cold light (the kitchens' chef hat, bars, text)."""
    bloque(m, (x, y, z + h / 2), (w + 0.16, 0.1, h + 0.16), ACERO, ACERO_M)
    bloque(m, (x, y - 0.056, z + h / 2), (w, 0.012, h), PANTALLA, (0, 0, 0))
    L = lambda cx, cz, a, b: bloque(m, (x + cx * w, y - 0.07, z + h * cz), (a * w, 0.01, b * h), CIAN, (1, 1, 1))
    if dibujo == "campana":  # S07-A's serving line: a dish under its cloche, alone on the screen
        for cz, a, b in ((0.3, 0.36, 0.05), (0.39, 0.27, 0.09), (0.49, 0.23, 0.09), (0.58, 0.16, 0.08), (0.65, 0.08, 0.06), (0.73, 0.03, 0.07)):
            L(0.0, cz, a, b)
        return
    if dibujo == "gota":  # and a drop of water
        for cz, a, b in ((0.3, 0.1, 0.07), (0.39, 0.15, 0.11), (0.49, 0.13, 0.1), (0.58, 0.09, 0.09), (0.66, 0.05, 0.08), (0.74, 0.02, 0.09)):
            L(0.0, cz, a, b)
        return
    for i in range(3):  # text lines to the left
        L(-0.33, 0.68 - 0.14 * i, 0.16 - 0.03 * i, 0.045)
    for i, q in enumerate((0.25, 0.42, 0.33, 0.55)):  # bars to the right
        L(0.27 + 0.05 * i, 0.22 + q / 2 * 0.6, 0.03, q * 0.6)
    if dibujo == "chef":
        L(0.0, 0.6, 0.16, 0.2)
        L(0.0, 0.76, 0.1, 0.12)
        L(-0.07, 0.72, 0.06, 0.14)
        L(0.07, 0.72, 0.06, 0.14)
        for e in (-1, 1):
            with m.con(Matrix.Translation((x, y - 0.075, z + h * 0.3)) @ Matrix.Rotation(G(e * 32), 4, "Y")):
                bloque(m, (0, 0, 0), (0.22 * w, 0.008, 0.04 * h), CIAN, (1, 1, 1))
    elif dibujo == "onda":
        for i in range(8):
            L(-0.1 + 0.03 * i, 0.5 + 0.12 * math.sin(i * 0.9), 0.02, 0.2 + 0.1 * math.cos(i * 1.7))
    elif dibujo == "hoja":  # (S08-A: a leaf, its two halves either side of the midrib, on its stalk)
        for cz, a in ((0.36, 0.03), (0.43, 0.07), (0.5, 0.1), (0.57, 0.11), (0.64, 0.09), (0.71, 0.06), (0.78, 0.025)):
            for s in (-1, 1):
                L(s * (a / 4 + 0.004), cz, a / 2 - 0.004, 0.055)
        L(0.0, 0.26, 0.012, 0.12)


def media_luna(m, w, d, h=0.9, col=ACERO_C, n=12):
    """A counter with a straight back (+y) and a rounded front: its body and its worktop."""
    def anillo_(k, z0, z1, c, e=0.0, mat=ACERO):
        pts = [(-(w / 2 + e), 0.0 + e)] + [(-(w / 2 + e) * math.cos(math.pi * i / n), -(d + e) * math.sin(math.pi * i / n) ** 0.7) for i in range(n + 1)] + [((w / 2 + e), 0.0 + e)]
        vs = [(px, py, z) for z in (z0, z1) for px, py in pts]
        q = len(pts)
        fs = [(i, (i + 1) % q, q + (i + 1) % q, q + i) for i in range(q)] + [tuple(range(q))[::-1], tuple(range(q, 2 * q))]
        m.add(vs, fs, mat, c)
    anillo_(0, 0.0, 0.12, ACERO_O, -0.06)
    anillo_(0, 0.12, h - 0.06, col)
    anillo_(0, h - 0.06, h, TAPA, 0.05, MARMOL)
    for i in range(1, n, 2):
        a = math.pi * i / n
        raya(m, (-(w / 2) * math.cos(a) * 1.0, -d * math.sin(a) ** 0.7 - 0.02, 0.3), 0.01, True) if False else None
    for i in (-0.3, 0.0, 0.3):
        bloque(m, (i * w, -d - 0.02 + abs(i) * d * 0.3, 0.3), (0.5, 0.03, 0.05), CIAN, (1, 1, 1))


def pastilla(m, a, r, w, d, z0, z1, col, mat=ACERO, rr=0.4, e=0.0, recta=False):
    """A slab with rounded corners, w along the room's round and d deep, bent a little round the middle at (a, r)."""
    w2, d2, rr = w / 2 + e, d / 2 + e, min(rr + e, d / 2 + e - 0.01)
    pts = []
    for cx, cy, a0 in ((w2 - rr, d2 - rr, 0), (-w2 + rr, d2 - rr, 90), (-w2 + rr, -d2 + rr, 180), (w2 - rr, -d2 + rr, 270)):
        for i in range(5):
            b = G(a0 + 22.5 * i)
            pts.append((cx + rr * math.cos(b), cy + rr * math.sin(b)))
    lado = []
    for i, (px, py) in enumerate(pts):  # more points along the long sides, so the bend is smooth
        qx, qy = pts[(i + 1) % len(pts)]
        k = 6 if abs(qx - px) > 1.0 else 1
        lado += [(px + (qx - px) * j / k, py + (qy - py) * j / k) for j in range(k)]
    q = len(lado)
    if recta:  # S04-A draws its stations straight, square to the radius
        ca, sa = math.cos(G(a)), math.sin(G(a))
        vs = [Vector(((r + py) * ca + px * sa, (r + py) * sa - px * ca, z)) for z in (z0, z1) for px, py in lado]
    else:
        vs = [polar(r + py, G(a) - px / r, z) for z in (z0, z1) for px, py in lado]
    m.add(vs, [(i, (i + 1) % q, q + (i + 1) % q, q + i) for i in range(q)] + [tuple(range(q))[::-1], tuple(range(q, 2 * q))], mat, col)


def estacion(m, a, r=5.9, largo=4.0, fondo_=2.0, items=("fregadero", "placa", "tabla")):
    """A student's station at the angle a, r from the middle: a steel island with rounded ends, its sink, hob and board."""
    pastilla(m, a, r, largo - 0.2, fondo_ - 0.2, 0.0, 0.12, ACERO_O, recta=True)
    pastilla(m, a, r, largo, fondo_, 0.12, 0.8, ACERO_C, recta=True)
    pastilla(m, a, r, largo, fondo_, 0.8, 0.9, TAPA, MARMOL, e=0.07, recta=True)
    al = lambda x: Matrix.Translation((x * math.sin(G(a)), -x * math.cos(G(a)), 0.0))  # x along the station
    for s in (-1, 1):  # the cold dashes on both long faces, a handle between
        for x in (-largo * 0.28, largo * 0.28):
            with m.con(al(x) @ P(a, r + s * (fondo_ / 2 + 0.012), 0 if s < 0 else 180)):
                bloque(m, (0, 0, 0.5), (0.55, 0.03, 0.07), CIAN, (1, 1, 1))
        with m.con(P(a, r + s * (fondo_ / 2 + 0.012), 0 if s < 0 else 180)):
            bloque(m, (0, 0, 0.46), (largo * 0.3, 0.02, 0.56), ACERO, ACERO_M)
    for k, que in enumerate(items):
        x = (k - (len(items) - 1) / 2) * largo * 0.31
        with m.con(al(x) @ P(a, r, 180)):  # she works from the outside, facing the middle
            {"fregadero": fregadero, "placa": placa, "tabla": tabla}[que](m, 0.0, 0.0, 0.9, {"fregadero": 0.8, "placa": 1.0, "tabla": 0.75}[que])


# ── S04-A «Escuela gastronómica» ─────────────────────────────────────────────────────────────────────────────────────


def encimera(m, a, w, r=None, items=(), d=0.75, h=0.9):
    """A wall counter in the bay at a, w wide, with the things on it: (what, x)."""
    with m.con(P(a, (r or RS - 0.3) - d / 2)):
        mueble(m, w, d, h)
        for que, x in items:
            if que == "fregadero":
                fregadero(m, x)
            elif que == "placa":
                placa(m, x)
            elif que == "tabla":
                tabla(m, x)
            elif que == "utensilios":
                utensilios(m, x)
            elif que == "olla":
                olla(m, x)
            elif que == "cuenco":
                cuenco(m, x, col=m.rng.choice(((0.35, 0.65, 0.2), (0.9, 0.25, 0.15), (0.95, 0.75, 0.2))))
            elif que == "botes":
                for i in range(4):
                    bote(m, (x - 0.3 + 0.2 * i, 0.1, h))


def mesa_baja(m, a, w=1.2, que="cuenco"):
    """A low steel table by a counter: a bowl of greens on its shelf."""
    with m.con(W(a, 0.72)):
        bloque(m, (0, 0, 0.72), (w, 0.7, 0.05), ACERO, ACERO_C)
        bloque(m, (0, 0, 0.22), (w - 0.08, 0.62, 0.04), ACERO, ACERO_M)
        for sx in (-1, 1):
            for sy in (-1, 1):
                bloque(m, (sx * (w / 2 - 0.04), sy * 0.31, 0.36), (0.05, 0.05, 0.72), ACERO, ACERO_M)
        cuenco(m, 0.0, 0.0, 0.24)
        mata(m, (0, 0, 0.34), (0.2, 0.2, 0.22), 5, 0.3)


def escuela(m):
    # B, the head of the class: the teacher's station under its hood, the screen behind, ovens and the cold cabinet to
    # either side between cupboards of jars
    with m.con(P(90, 8.4)):
        media_luna(m, 6.6, 2.2)
        olla(m, -2.3, -0.8, 0.9, 0.22)
        olla(m, -1.6, -1.0, 0.9, 0.16)
        placa(m, 0.0, -1.1, 0.9, 1.1)
        fregadero(m, 2.2, -0.8)
    with m.con(P(90, 9.9)):
        pantalla(m, 4.3, 0.95, 1.32)
        campana(m, 5.6, 2.6, 2.45, 0.0, -1.2)
    with m.con(W(120.5, 0.75)):
        estante(m, 1.4, 2.0, 0.55, 4, ("botes", "botes", "botes"), -1.75, base=True)
        horno(m, 1.6, 2.1, 0.8, 0.0, 0.0, 3)
        estante(m, 1.25, 2.0, 0.55, 4, ("botes", "botes", "botes"), 1.6, base=True)
    with m.con(W(61.5, 0.75)):
        estante(m, 1.3, 2.0, 0.55, 4, ("botes", "botes", "botes"), -1.7, base=True)
        nevera2(m, 1.7, 2.2, 0.8)
        estante(m, 1.3, 2.0, 0.55, 4, ("botes", "botes", "botes"), 1.65, base=True)
    # C: three counters, each with its sink, its board and its jars of tools
    for a in (150, 180, 210):
        encimera(m, a, 3.9, items=(("fregadero", -1.2), ("tabla", 0.2), ("utensilios", 1.2), ("utensilios", 1.5)))
    # D: the glass cabinet of produce and a low cupboard; the cold cabinet between two trolleys; a cupboard and a rack of pots
    with m.con(W(34.4, 0.75)):
        vitrina(m, 2.75, 2.1, 0.8)
    with m.con(W(22.5, 0.72)):
        mueble(m, 1.6, 0.7, 0.9)
        for i in range(4):
            bote(m, (-0.5 + 0.33 * i, 0.0, 0.9), 0.1, 0.3)
    with m.con(W(0, 0.75)):
        carro(m, 0.9, 1.95, 0.7, -1.6)
        nevera2(m, 1.8, 2.2, 0.8)
        carro(m, 0.9, 1.95, 0.7, 1.6)
    with m.con(W(-21, 0.72)):
        mueble(m, 1.4, 0.7, 0.9)
        for i in range(4):
            bote(m, (-0.42 + 0.28 * i, 0.0, 0.9), 0.1, 0.3)
    with m.con(W(-33, 0.65)):
        estante(m, 2.8, 2.0, 0.55, 4, ("ollas", "ollas", "botes", "ollas"))
    # A: the door between two runs of counters, a low table by each
    encimera(m, 304.4, 2.6, items=(("cuenco", -0.9), ("cuenco", -0.3), ("olla", 0.6)))
    mesa_baja(m, 293.3)
    mesa_baja(m, 248.4)
    encimera(m, 237.8, 2.6, items=(("cuenco", -0.7), ("olla", 0.1), ("cuenco", 0.8)))
    # the six students' stations, three to either side
    for a, r in ((156, 5.9), (197, 6.2), (231, 7.2)):
        estacion(m, a, r, 3.4, 1.9)
        estacion(m, 180 - a, r, 3.4, 1.9, items=("tabla", "placa", "fregadero"))


# ── S04-B «Preparación» ──────────────────────────────────────────────────────────────────────────────────────────────

VERDE, ROJO, AMARILLO, MORADO = (0.36, 0.66, 0.16), (0.9, 0.16, 0.1), (1.0, 0.8, 0.12), (0.5, 0.2, 0.6)


def cubeta(m, x, y=0.0, z=0.9, w=0.7, d=0.55, col=VERDE, h=0.2):
    """A steel bin heaped with produce of one colour, tilted to the room as the sheets show them."""
    vs = [(x - w / 2, y - d / 2, z), (x + w / 2, y - d / 2, z), (x + w / 2, y + d / 2, z), (x - w / 2, y + d / 2, z),
          (x - w / 2, y - d / 2, z + h * 0.6), (x + w / 2, y - d / 2, z + h * 0.6), (x + w / 2, y + d / 2, z + h * 1.9), (x - w / 2, y + d / 2, z + h * 1.9)]
    m.add(vs, [(0, 3, 2, 1), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], ACERO, ACERO_C)
    m.add([vs[4], vs[5], vs[6], vs[7]], [(0, 1, 2, 3)], COLOR, tuple(q * 0.55 for q in col), fija=True)
    n = max(2, round(w / 0.24))
    for i in range(n):
        for j in range(3):
            t = (j + 0.5) / 3
            bola(m, (x - w / 2 + w * (i + 0.5) / n, y - d / 2 + d * t, z + h * (0.6 + 1.3 * t) + 0.02), (0.13, 0.1), 6, 4, mat=COLOR, col=m.var(col, 0.14))


def cubetas(m, a, w, cols, repisa=True):
    """A wall counter with a row of produce bins on it, a rail of greens over them (S04-B's wall C)."""
    with m.con(W(a, 0.72)):
        mueble(m, w, 0.8, 0.85, cian=False)
        n = len(cols)
        for i, c in enumerate(cols):
            cubeta(m, -w / 2 + w * (i + 0.5) / n, -0.05, 0.85, w / n - 0.06, 0.62, c, 0.24)
        if repisa:
            for s in (-1, 1):
                bloque(m, (s * (w / 2 - 0.2), 0.25, 1.25), (0.04, 0.04, 0.8), ACERO, ACERO_M)
            bloque(m, (0, 0.25, 1.62), (w - 0.2, 0.34, 0.04), ACERO, ACERO_C)
            for i in range(max(2, round(w / 0.7))):
                e = m.rng.uniform(0.34, 0.44)
                mata(m, (-w / 2 + 0.4 + (w - 0.8) * i / max(1, round(w / 0.7) - 1), 0.25, 1.66), (e, e * 0.8, e * 0.8), 8, 0.42)


def isla_medidas(r, fondo_):
    """An island as deep as the plans draw it, and nearer the tree (the ones already measured off their plan stay)."""
    return (r, fondo_) if fondo_ >= 1.9 else (max(r - 0.4, 3.2 + fondo_ * 0.7), fondo_ * 1.4)


def isla(m, a, r=4.9, ancho=30.0, fondo_=1.6, items=(), h=0.9, oro=False, redonda=False, bandeja=None):
    """A curved island round the room's middle, centred on the angle a: (what, where along it -1..1[, colour]).
    redonda: its two ends eased round (S03-C's and S04-B's plans), beyond the half angle `ancho`; bandeja: its bins are
    broad shallow trays this wide, laid along it."""
    r, fondo_ = isla_medidas(r, fondo_)
    r0, r1 = r - fondo_ / 2, r + fondo_ / 2
    if redonda:  # each end a flattened half round: the corners eased, not a ball
        for b, s in ((a - ancho, -1), (a + ancho, 1)):  # (the outer half only: see `medio`)
            q = polar(r, G(b))
            with m.con(Matrix.Translation((q.x, q.y, 0)) @ Matrix.Rotation(G(b), 4, "Z") @ Matrix.Diagonal((1, 0.42, 1, 1))):
                medio(m, fondo_ / 2 - 0.06, 0.0, 0.12, ORO if oro else ACERO, ORO_C if oro else ACERO_O, s)
                if oro:
                    medio(m, fondo_ / 2 + 0.14, h - 0.34, h - 0.02, ORO, ORO_V, s)
                medio(m, fondo_ / 2, 0.12, h - 0.08, ACERO, ACERO_C, s)
                medio(m, fondo_ / 2 + 0.06, h - 0.08, h, MARMOL, (1.0, 0.95, 0.84) if oro else TAPA, s)
    e = 0.0 if redonda else 0.5
    sector(m, r0 + 0.06, r1 - 0.06, a - ancho + e, a + ancho - e, 0.0, 0.12, ORO if oro else ACERO, ORO_C if oro else ACERO_O)
    if oro and redonda:  # a broad band of gold under its top
        sector(m, r0 - 0.14, r1 + 0.14, a - ancho, a + ancho, h - 0.34, h - 0.02, ORO, ORO_V)
    elif oro:
        sector(m, r0 - 0.2, r1 + 0.2, a - ancho - 2.4, a + ancho + 2.4, h - 0.2, h - 0.02, ORO, ORO_V)
    sector(m, r0, r1, a - ancho, a + ancho, 0.12, h - 0.08, ACERO, ACERO_C)
    sector(m, r0 - 0.06, r1 + 0.06, a - ancho - (0 if redonda else 0.6), a + ancho + (0 if redonda else 0.6), h - 0.08, h, MARMOL, (1.0, 0.95, 0.84) if oro else TAPA)
    for i in range(3):
        b = a - ancho + 2 * ancho * (i + 0.5) / 3
        sector(m, r1, r1 + 0.03, b - ancho * 0.12, b + ancho * 0.12, 0.42, 0.5, CIAN, (1, 1, 1), 2)
        sector(m, r0 - 0.03, r0, b - ancho * 0.12, b + ancho * 0.12, 0.42, 0.5, CIAN, (1, 1, 1), 2)
    for que, t, *mas in items:
        with m.con(P(a + t * ancho * 0.8, r, 180)):
            if que == "cubeta":
                if bandeja:
                    cubeta(m, 0.0, 0.0, h, bandeja, fondo_ * 0.5, mas[0] if mas else VERDE, 0.14)
                else:
                    cubeta(m, 0.0, 0.0, h, 0.9, fondo_ * 0.62, mas[0] if mas else VERDE)
            elif que == "fregadero":
                fregadero(m, 0.0, 0.0, h, 0.75)
            elif que == "tabla":
                tabla(m, 0.0, 0.0, h, 0.7)
            elif que == "placa":
                placa(m, 0.0, 0.0, h, 0.9)
            elif que == "cuenco":
                torno(m, (0, 0, h), [(0.1, 0.0), (0.22, 0.13), (0.19, 0.13), (0.0, 0.04)], 8, ACERO, ACERO_C)
            elif que == "olla":
                olla(m, 0.0, 0.0, h, 0.2)
            elif que == "pantalla":
                bloque(m, (0, 0.1, h + 0.25), (0.5, 0.05, 0.36), ACERO, ACERO_O)
                bloque(m, (0, 0.07, h + 0.25), (0.44, 0.012, 0.3), PANTALLA, (0, 0, 0))
            elif que == "cajas":
                for i in (-1, 1):
                    bloque(m, (i * 0.3, 0, h + 0.16), (0.5, 0.5, 0.32), COLOR, m.rng.choice(CARGAS["cajas"]))
            else:
                COSAS[que](m, 0.0, 0.0, h)


def rebanadora(m, x, y=0.0, z=0.9):
    bloque(m, (x, y, z + 0.09), (0.5, 0.4, 0.18), ACERO, ACERO_M)
    with m.con(Matrix.Translation((x + 0.05, y, z + 0.32)) @ Matrix.Rotation(math.pi / 2, 4, "X")):
        cilindro(m, (0, 0, -0.02), 0.2, 0.04, ACERO, ACERO_C, 12)
    bloque(m, (x - 0.2, y, z + 0.26), (0.12, 0.3, 0.16), ACERO, ACERO_O)


def balanza(m, x, y=0.0, z=0.9):
    bloque(m, (x, y, z + 0.05), (0.4, 0.36, 0.1), ACERO, ACERO_M)
    bloque(m, (x, y + 0.1, z + 0.3), (0.05, 0.05, 0.4), ACERO, ACERO_O)
    bloque(m, (x, y + 0.08, z + 0.5), (0.42, 0.05, 0.28), ACERO, ACERO_O)
    bloque(m, (x, y + 0.05, z + 0.5), (0.36, 0.012, 0.22), PANTALLA, (0, 0, 0))


def preparacion(m):
    # B: three cold cabinets between two cupboards with a bowl of greens; racks of golden crates in the bays beside
    with m.con(W(90, 0.75)):
        for i in (-1, 0, 1):
            nevera2(m, 1.55, 2.2, 0.8, 1.58 * i)
    for a in (73.8, 106.2):
        with m.con(W(a, 0.72)):
            mueble(m, 0.9, 0.7, 0.85, 1)
            cubeta(m, 0.0, 0.0, 0.85, 0.7, 0.5, VERDE, 0.14)
            mata(m, (0, 0, 1.0), (0.36, 0.3, 0.3), 7, 0.4)
    for a in (120, 60):
        with m.con(W(a, 0.72)):
            for x in (-0.8, 0.8):
                estante(m, 1.45, 2.0, 0.6, 5, "panes", x)
    # C: counters of produce bins under a rail of greens, a prep trolley between the middle two
    cubetas(m, 210, 3.5, (VERDE, VERDE, ROJO, AMARILLO))
    cubetas(m, 187.2, 2.2, (AMARILLO, MORADO))
    cubetas(m, 172.8, 2.2, (VERDE, AMARILLO))
    with m.con(W(180, 0.7)):
        mueble(m, 0.5, 0.6, 0.8, 1, cian=False)
    cubetas(m, 150, 3.5, (AMARILLO, ROJO, VERDE, MORADO))
    # D: the washing and cutting line between two trolleys of trays
    with m.con(W(30, 0.72)):
        carro(m, 0.95, 1.9, 0.7, -1.3)
        mueble(m, 1.7, 0.75, 0.9, x=0.55)
        fregadero(m, 0.55, 0.0, 0.9, 0.9)
    with m.con(W(7.3, 0.72)):
        mueble(m, 2.6, 0.75, 0.9)
        fregadero(m, -0.7, 0.0, 0.9, 0.9)
        tabla(m, 0.6, 0.0, 0.9, 0.7)
    with m.con(W(-7.3, 0.72)):
        mueble(m, 2.6, 0.75, 0.9)
        rebanadora(m, -0.6)
        balanza(m, 0.7)
    with m.con(W(-30, 0.72)):
        mueble(m, 1.7, 0.75, 0.9, x=-0.55)
        fregadero(m, -0.55, 0.0, 0.9, 0.9)
        carro(m, 0.95, 1.9, 0.7, 1.3)
    # A: a pair of sinks either side of the door
    for a in (242, 298):
        with m.con(W(a, 0.72)):
            mueble(m, 4.2, 0.85, 0.9)
            fregadero(m, 0.0, 0.0, 0.9, 1.2)
            fregadero(m, -1.35, 0.0, 0.9, 1.2)
            fregadero(m, 1.35, 0.0, 0.9, 1.2)
    # the four curved islands round the tree
    isla(m, 135, 5.3, 31, 1.25, (("cubeta", -0.75, VERDE), ("cubeta", -0.25, VERDE), ("fregadero", 0.5)), redonda=True)
    isla(m, 45, 5.3, 31, 1.25, (("tabla", -0.6), ("fregadero", 0.0), ("cuenco", 0.5), ("cuenco", 0.85)), redonda=True)
    isla(m, 225, 5.3, 31, 1.25, (("cuenco", -0.8), ("cuenco", -0.45), ("tabla", 0.1), ("tabla", 0.65)), redonda=True)
    isla(m, 315, 5.3, 31, 1.25, (("cubeta", -0.7, VERDE), ("cubeta", -0.1, MORADO), ("cubeta", 0.55, AMARILLO)), redonda=True)


# ── S05 «Procesamiento» and «Laboratorio nutricional» ────────────────────────────────────────────────────────────────


def W(a, d=0.75):
    """The frame of what stands against the wall in the bay at a: x along it (to the right from the middle), front to the middle."""
    if d < 0.5:  # (nearer than half a metre: it hangs on the wall itself)
        return P(a, RS - d)
    # off the wall, and that much narrower: it keeps its angle between the pillars, as the elevations draw it
    return P(a, RS - d - SEP) @ Matrix.Diagonal((1 - SEP / (RS - d), 1, 1, 1))


def deposito(m, x, y=0.0, r=0.45, h=1.9, patas=0.35, cian=True):
    """A steel tank on legs: a domed top, a strip of cold light down its front."""
    for i in range(3):
        b = TAU * i / 3 + 0.5
        bloque(m, (x + r * 0.8 * math.cos(b), y + r * 0.8 * math.sin(b), patas / 2), (0.06, 0.06, patas), ACERO, ACERO_O)
    q = h - patas
    torno(m, (x, y, patas), [(0.0, 0.0), (r * 0.6, 0.03), (r, 0.2), (r, q - 0.25), (r * 0.7, q - 0.08), (0.1, q), (0.1, q + 0.08), (0.0, q + 0.08)], 12, ACERO, ACERO_M)
    torno(m, (x, y, patas + q * 0.7), [(r + 0.015, 0.0), (r + 0.015, 0.05)], 12, ACERO, ACERO_C)
    if cian:
        bloque(m, (x, y - r - 0.01, patas + q * 0.42), (0.07, 0.02, q * 0.4), CIAN, (1, 1, 1))


def marmita(m, x, y=0.0, r=1.2):
    """A steam kettle as S05-A draws it, taller than a person: a round-bellied vessel in its frame of four gold-footed
    legs, a stirrer's motor on its lid and the funnel hood right over it, its duct up (no duct in a cut-away)."""
    k = 1.45
    for i in range(4):
        b = TAU * i / 4 + 0.785
        px, py = x + r * 1.02 * math.cos(b), y + r * 1.02 * math.sin(b)
        bloque(m, (px, py, 0.8), (0.14, 0.14, 1.6), ACERO, ACERO_C)
        with m.con(Matrix.Translation((x, y, 0.0)) @ Matrix.Rotation(TAU * i / 4, 4, 'Z')):  # the low rails that join them
            for z in (0.2, 0.42):
                bloque(m, (r * 0.72, 0.0, z), (0.08, r * 1.44, 0.08), ACERO, ACERO_C)
        cilindro(m, (px, py, 0.0), 0.12, 0.12, ORO, ORO_C, 6)
    torno(m, (x, y, 0.25), [(0.0, 0.0), (r * 0.5, 0.06 * k), (r * 0.85, 0.3 * k), (r, 0.62 * k), (r, 0.85 * k), (r * 1.07, 0.85 * k), (r * 1.07, 0.95 * k), (r * 0.9, 1.0 * k), (0.26, 1.08 * k), (0.26, 1.3 * k), (0.0, 1.3 * k)], 14, ACERO, ACERO_M)
    torno(m, (x, y, 0.25 + 0.4 * k), [(r + 0.02, 0.0), (r + 0.02, 0.08)], 14, ORO, ORO_C)
    bloque(m, (x, y - r - 0.03, 0.25 + 0.72 * k), (0.5, 0.02, 0.09), CIAN, (1, 1, 1))
    # (its hood a tall bright cone, as the iso views draw it: it was a flat lid)
    torno(m, (x, y, 2.2), [(r * 1.12, 0.0), (r * 1.12, 0.14), (r * 0.78, 0.5), (0.4, 1.02), (0.24, 1.06), (0.24, 1.3 if CORTE else 2.2)], 14, ACERO, ACERO_M)
    for s in (-1, 1):
        bloque(m, (x + s * r * 0.5, y - r * 0.97, 2.27), (0.3, 0.03, 0.06), CIAN, (1, 1, 1))


def grafica(m, x, y, zc, w, h):
    """What a screen shows (round 27; the sheets draw every one lit with it, and they were plain blue glass): a line of
    text, a shorter one, and bars of light that climb. Its glass is w by h, its middle at (x, zc), its face at y. Only
    seen from near."""
    def f(m):
        L = lambda cx, cz, a, b: bloque(m, (x + cx * w, y - 0.007, zc + cz * h), (a * w, 0.012, b * h), CIAN, (1, 1, 1))
        L(-0.2, 0.26, 0.34, 0.1)
        L(-0.25, 0.06, 0.24, 0.08)
        for i in range(4):
            L(0.1 + 0.1 * i, -0.36 + 0.07 * (i + 1), 0.065, 0.14 * (i + 1))
    nivelar(m, (0,), f)


def consola(m, x, y=0.0, w=0.7, h=1.3):
    """A control kiosk: a steel pedestal, its screen aglow."""
    bloque(m, (x, y, 0.45), (w, 0.5, 0.9), ACERO, ACERO_C)
    bloque(m, (x, y + 0.1, 0.85 + (h - 0.85) / 2), (w, 0.24, h - 0.85), ACERO, ACERO_M)
    bloque(m, (x, y - 0.025, 0.87 + (h - 0.85) / 2), (w - 0.12, 0.012, h - 0.95), PANTALLA, (0, 0, 0))
    grafica(m, x, y - 0.025, 0.87 + (h - 0.85) / 2, w - 0.12, h - 0.95)
    raya(m, (x, y - 0.26, 0.35), w * 0.5)


def pasteurizador(m, x, y=0.0, w=2.0):
    """A pasteurizer: pipes run back and forth in a steel frame, on its base."""
    bloque(m, (x, y, 0.2), (w, 0.7, 0.4), ACERO, ACERO_C)
    for s in (-1, 1):
        bloque(m, (x + s * (w / 2 - 0.06), y, 0.95), (0.12, 0.6, 1.1), ACERO, ACERO_C)
    for i in range(4):
        with m.con(Matrix.Translation((x, y - 0.15, 0.62 + 0.25 * i)) @ Matrix.Rotation(math.pi / 2, 4, "Y")):
            cilindro(m, (0, 0, -w / 2 + 0.1), 0.095, w - 0.2, ACERO, ACERO_M, 8)
    raya(m, (x, y - 0.36, 0.2), w * 0.3)


def cinta(m, a0, a1, r=9.9, w=0.8):
    """A conveyor bent along the wall from the angle a0 to a1: its belt on steel legs, the golden boxes riding it."""
    a0, a1 = min(a0, a1), max(a0, a1)
    sector(m, r - w / 2, r + w / 2, a0, a1, 0.72, 0.86, ACERO, ACERO_C)
    sector(m, r - w / 2 + 0.08, r + w / 2 - 0.08, a0 + 0.3, a1 - 0.3, 0.86, 0.88, COLOR, (0.12, 0.13, 0.16))
    n = max(2, round((a1 - a0) / 5))
    for i in range(n + 1):
        for s in (-1, 1):
            cilindro(m, polar(r + s * (w / 2 - 0.08), G(a0 + (a1 - a0) * i / n), 0.0), 0.04, 0.72, ACERO, ACERO_O, 6)
    for i in range(n):
        with m.con(P(a0 + (a1 - a0) * (i + 0.5) / n, r)):
            bloque(m, (0, 0, 0.88 + 0.16), (0.44, 0.44, 0.32), COLOR, m.rng.choice(CARGAS["doradas"]))


def envasadora(m, x, y=0.0, w=2.2):
    """The packaging machine: a steel base, a glass hood on its frame over the filling heads and the jars under them."""
    bloque(m, (x, y, 0.5), (w, 1.4, 1.0), ACERO, ACERO_C)
    raya(m, (x, y - 0.71, 0.5), w * 0.4)
    for sx in (-1, 0, 1):
        for sy in (-1, 1):
            bloque(m, (x + sx * (w / 2 - 0.05), y + sy * 0.65, 1.6), (0.09, 0.09, 1.2), ACERO, ACERO_M)
    bloque(m, (x, y, 2.26), (w, 1.4, 0.14), ACERO, ACERO_C)
    for i in range(5):
        xi = x - w / 2 + w * (i + 0.5) / 5
        cilindro(m, (xi, y, 1.55), 0.1, 0.65, CIAN, (0, 0, 0), 8)  # the filling heads, tubes of cold light
        bote(m, (xi, y, 1.0), 0.13, 0.4)
    m.add([(x - w / 2, y - 0.7, 1.0), (x + w / 2, y - 0.7, 1.0), (x + w / 2, y - 0.7, 2.2), (x - w / 2, y - 0.7, 2.2)], [(0, 1, 2, 3)], VITRINA, (1, 1, 1), fija=True)


def sacos(m, x, y=0.0, n=3):
    for i in range(n):
        bola(m, (x + (i - (n - 1) / 2) * 0.62, y, 0.42), (0.3, 0.42), 8, 5, mat=COLOR, col=m.var((0.82, 0.66, 0.42), 0.08))


def cuba(m, x, y=0.0, r=0.5, h=0.95):
    """A great lidded pot on the floor."""
    cilindro(m, (x, y, 0.0), r, h, ACERO, ACERO_M, 12)
    torno(m, (x, y, h), [(r * 1.04, 0.0), (r * 1.04, 0.05), (r * 0.5, 0.16), (0.08, 0.2), (0.08, 0.27), (0.0, 0.27)], 12, ACERO, ACERO_C)
    bloque(m, (x, y - r - 0.01, h * 0.5), (0.3, 0.02, 0.06), CIAN, (1, 1, 1))


def armario(m, x, y=0.0, w=1.2, h=1.6, d=0.75):
    d, y = d * FONDO, y - d * (FONDO - 1) / 2
    """A plain steel cabinet (a blast chiller, a store): a door, its grille below."""
    bloque(m, (x, y, h / 2), (w, d, h), ACERO, ACERO_C)
    bloque(m, (x, y - d / 2 - 0.012, h * 0.6), (w - 0.14, 0.024, h * 0.62), ACERO, ACERO_M)
    for i in range(4):
        bloque(m, (x, y - d / 2 - 0.012, 0.12 + 0.07 * i), (w - 0.3, 0.02, 0.03), ACERO, ACERO_O)
    bloque(m, (x + w * 0.3, y - d / 2 - 0.04, h * 0.6), (0.03, 0.03, 0.3), ACERO, ACERO_O)


def microscopio(m, x, y=0.0, z=0.9):
    bloque(m, (x, y, z + 0.03), (0.26, 0.32, 0.06), ACERO, ACERO_O)
    bloque(m, (x, y + 0.11, z + 0.22), (0.07, 0.07, 0.36), ACERO, ACERO_M)
    bloque(m, (x, y - 0.02, z + 0.16), (0.2, 0.2, 0.02), ACERO, ACERO_C)
    with m.con(Matrix.Translation((x, y + 0.04, z + 0.36)) @ Matrix.Rotation(G(-30), 4, "X")):
        cilindro(m, (0, 0, -0.12), 0.05, 0.36, ACERO, ACERO_M, 8)


def analizador(m, x, y=0.0, z=0.9, w=0.9, h=0.6):
    bloque(m, (x, y, z + h / 2), (w, 0.6, h), ACERO, ACERO_M)
    bloque(m, (x + w * 0.12, y - 0.305, z + h * 0.58), (w * 0.5, 0.012, h * 0.5), PANTALLA, (0, 0, 0))
    grafica(m, x + w * 0.12, y - 0.305, z + h * 0.58, w * 0.5, h * 0.5)
    raya(m, (x - w * 0.3, y - 0.31, z + h * 0.25), w * 0.2)


def centrifuga(m, x, y=0.0, z=0.9, r=0.32):
    torno(m, (x, y, z), [(r, 0.0), (r, 0.3), (r * 0.9, 0.36), (r * 0.6, 0.46), (0.0, 0.5)], 12, ACERO, ACERO_M)
    bloque(m, (x, y - r - 0.005, z + 0.14), (0.24, 0.02, 0.05), CIAN, (1, 1, 1))


def matraz(m, x, y=0.0, z=0.9, r=0.1, col=(0.2, 0.55, 1.0)):
    torno(m, (x, y, z), [(r, 0.0), (r, 0.03), (0.03, 0.22), (0.03, 0.32)], 7, COLOR, col)


def monitor(m, x, y=0.0, z=0.9, w=0.6):
    bloque(m, (x, y + 0.1, z + 0.02), (0.3, 0.2, 0.04), ACERO, ACERO_O)
    bloque(m, (x, y + 0.1, z + 0.3), (w, 0.07, 0.42), ACERO, ACERO_M)  # (round 27) its frame pale and fat, as the sheets'
    bloque(m, (x, y + 0.06, z + 0.3), (w - 0.09, 0.012, 0.33), PANTALLA, (0, 0, 0))
    grafica(m, x, y + 0.06, z + 0.3, w - 0.09, 0.33)


def pantallon(m, x, y=0.0, z=0.9):
    """A bench's great screen, leaning back on its foot (S05-B's iso views)."""
    bloque(m, (x, y + 0.12, z + 0.03), (0.5, 0.3, 0.06), ACERO, ACERO_O)
    with m.con(Matrix.Translation((x, y + 0.12, z + 0.06)) @ Matrix.Rotation(-0.3, 4, "X")):
        bloque(m, (0, 0, 0.36), (1.05, 0.06, 0.72), ACERO, ACERO_M)
        bloque(m, (0, -0.035, 0.36), (0.95, 0.012, 0.62), PANTALLA, (0, 0, 0))
        grafica(m, 0, -0.035, 0.36, 0.95, 0.62)


def pantallon_v(m, x, y=0.0, z=0.9):
    """The same, turned to the room's middle."""
    with m.con(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.pi, 4, "Z")):
        pantallon(m, 0.0, 0.0, z)


COSAS = dict(pantallon=pantallon, pantallon_v=pantallon_v, fregadero=fregadero, placa=placa, tabla=tabla, olla=olla, utensilios=utensilios, cuenco=cuenco, microscopio=microscopio, analizador=analizador, centrifuga=centrifuga,
             matraz=matraz, monitor=monitor, rebanadora=rebanadora, balanza=balanza)


def banco(m, x, w, items=(), d=0.75, h=0.9, y=0.0, cian=True):
    """A bench against the wall (in a bay's frame) at x, w wide, with what stands on it: (what, x from its middle)."""
    mueble(m, w, d, h, cian=cian, x=x, y=y)
    for que, dx in items:
        if que == "botes":
            for i in range(4):
                bote(m, (x + dx - 0.36 + 0.24 * i, y + 0.1, h), 0.1, 0.3)
        elif que == "planta":
            mata(m, (x + dx, y, h), (0.3, 0.28, 0.3), 6, 0.36)
        else:
            COSAS[que](m, x + dx, y, h)


def caja_guantes(m, x, y=0.0, w=2.2):
    """A glove box: a glazed steel hood on a bench, flasks at work inside."""
    mueble(m, w, 0.8, 0.85, x=x, y=y)
    for sx in (-1, 1):
        for sy in (-1, 1):
            bloque(m, (x + sx * (w / 2 - 0.05), y + sy * 0.35, 1.32), (0.08, 0.08, 0.95), ACERO, ACERO_M)
    bloque(m, (x, y, 1.83), (w, 0.8, 0.1), ACERO, ACERO_C)
    bloque(m, (x, y + 0.36, 1.32), (w, 0.06, 0.95), COLOR, (0.82, 0.88, 0.94))
    for dx in (-0.5, 0.0, 0.45):
        matraz(m, x + dx, y, 0.85, 0.11)
    cilindro(m, (x + 0.75, y, 0.85), 0.12, 0.35, ACERO, ACERO_M, 8)
    m.add([(x - w / 2, y - 0.4, 0.85), (x + w / 2, y - 0.4, 0.85), (x + w / 2, y - 0.4, 1.8), (x - w / 2, y - 0.4, 1.8)], [(0, 1, 2, 3)], VITRINA, (1, 1, 1), fija=True)


def procesamiento(m):
    # the guard rail round the tree's planter (the iso views): steel posts and a rail
    for i in range(12):
        cilindro(m, (*tuple(polar(3.05, TAU * (i + 0.5) / 12))[:2], 0.0), 0.05, 0.95, ACERO, ACERO_M, 6)
    tubo(m, [polar(3.05, TAU * i / 36, 0.95) for i in range(36)], 0.045, ACERO, 5, True, ACERO_C)
    # A: the door between the two kettles; sacks and a rack of crates to one side, the console, the tanks and a pot to the other
    for a in (104, 76):
        with m.con(P(a, 7.0)):
            marmita(m, 0.0)
    with m.con(W(120)):
        sacos(m, -1.3, 0.0, 3)
        estante(m, 1.4, 1.5, 0.55, 3, "doradas", 0.8)
    with m.con(W(60)):
        consola(m, -0.9)
        for i in range(4):
            deposito(m, 0.0 + 0.55 * i, 0.0, 0.23, 1.9, 0.3)
        cuba(m, 2.3, 0.0, 0.42, 0.8)
    # B: the sinks and the great tank; two slim tanks, a console and the pasteurizer; a tank and the racks of jars
    with m.con(W(30)):
        banco(m, -0.6, 3.0, (("fregadero", -0.75), ("fregadero", 0.75)))
        deposito(m, 1.75, 0.0, 0.6, 2.1, 0.4)
    with m.con(W(0)):
        deposito(m, -2.0, 0.0, 0.3, 2.0)
        deposito(m, -1.3, 0.0, 0.3, 2.0)
        consola(m, -0.45)
        pasteurizador(m, 1.25, 0.0, 2.2)
    with m.con(W(330)):
        deposito(m, -1.75, 0.0, 0.5, 1.6)
        estante(m, 1.45, 1.7, 0.55, 3, "botes", 0.0)
    # C: the conveyor with its boxes into the packaging machine (they stand out in the room, as the plan and the
    # cut-away draw them); the door; a console, the cold cabinet and a chiller
    cinta(m, 300, 280, 8.0, 1.1)
    with m.con(P(313, 7.9)):
        envasadora(m, 0.0, 0.0, 3.2)
    with m.con(W(240)):
        consola(m, -2.0)
        nevera2(m, 1.8, 2.1, 0.8, -0.5)
        armario(m, 1.25, 0.0, 1.2, 1.6)
    # D: racks of jars and greens; a rack, the cold cabinet and a chiller; two pots and a rack
    with m.con(W(210)):
        estante(m, 1.7, 1.9, 0.55, 4, "botes", -1.1)
        estante(m, 1.5, 1.9, 0.55, 4, "plantas", 0.8)
    with m.con(W(180)):
        estante(m, 1.6, 1.9, 0.55, 4, "botes", -1.5)
        nevera2(m, 1.7, 2.1, 0.8, 0.3)
        armario(m, 1.85, 0.0, 1.1, 1.6)
    with m.con(W(150)):
        cuba(m, -1.7, 0.0, 0.36, 0.9)
        cuba(m, -0.85, 0.0, 0.36, 0.9)
        estante(m, 1.6, 1.7, 0.55, 3, "botes", 0.9)
    # and out in the room on that side, as the plan: the washing station and the control desk
    with m.con(P(168, 6.9)):
        banco(m, 0.0, 2.6, (("fregadero", -0.65), ("fregadero", 0.65)))
    with m.con(P(205, 6.9)):
        banco(m, 0.0, 2.4, (("monitor", -0.55), ("analizador", 0.45)))


def laboratorio(m):
    # A: a rack and an analyzer; the microscope, the bench under the great screen and the cold cabinet; two racks and a console
    with m.con(W(120)):
        estante(m, 1.6, 1.8, 0.55, 3, ("ollas", "botes", "matraces"), -1.2)  # (elevation A: pots below, jars, glassware on top)
        banco(m, 0.9, 1.3, (("analizador", 0.0),))
    with m.con(W(90)):
        banco(m, -2.0, 1.0, (("microscopio", 0.0),))
        banco(m, -0.4, 2.0, (("matraz", -0.7), ("matraz", 0.7)))
        nevera2(m, 1.6, 2.1, 0.8, 1.6)
        pantalla(m, 1.9, 0.8, 0.98, -0.4, 0.3, "onda")  # (elevation A: the great screen stands on its bench, a console)
    with m.con(W(60)):
        estante(m, 1.6, 1.8, 0.55, 4, "botes", -1.3)
        estante(m, 1.6, 1.6, 0.55, 3, ("ollas", "botes", "botes"), 0.4)  # (elevation A: the second one lower, its jars larger)
        consola(m, 1.9)
    # B: the washing bench; three benches of analyzers; a still at its sink and a tray of seedlings
    with m.con(W(30)):
        banco(m, 0.0, 3.8, (("fregadero", -1.1), ("fregadero", 0.2), ("matraz", 1.3)))
    with m.con(W(0)):
        banco(m, -1.6, 1.5, (("analizador", 0.0),))
        banco(m, 0.0, 1.4, (("analizador", 0.0),))
        banco(m, 1.5, 1.3, (("centrifuga", 0.0),))
    with m.con(W(330)):
        banco(m, -0.9, 2.6, (("olla", -0.8), ("fregadero", 0.4)))
        banco(m, 1.5, 1.7, (), cian=False)
        cubeta(m, 1.5, 0.0, 0.9, 1.4, 0.55, VERDE, 0.16)
    # C: a small machine and the glove box; the door; four grow cabinets
    with m.con(W(300)):
        banco(m, -2.0, 0.9, (("centrifuga", 0.0),))
        caja_guantes(m, 0.2, 0.0, 2.4)
        banco(m, 2.1, 1.0, (("monitor", 0.0),))
    with m.con(W(240)):
        for i in range(4):
            vitrina(m, 1.08, 1.9, 0.7, -1.68 + 1.12 * i, 0.0, "plantas")
    # D: racks of jars and flasks; the cold cabinet and a rack; a bench, the sinks and a pair of machines
    with m.con(W(210)):
        estante(m, 1.7, 2.0, 0.55, 4, "botes", -1.2)
        estante(m, 1.5, 1.3, 0.55, 2, "matraces", 0.7)
    with m.con(W(180)):
        nevera2(m, 1.7, 2.1, 0.8, -1.1)
        estante(m, 1.8, 2.0, 0.55, 4, "botes", 0.9)
    with m.con(W(150)):
        banco(m, -1.9, 1.0, ())
        banco(m, -0.1, 2.5, (("fregadero", -0.8), ("fregadero", 0.0), ("fregadero", 0.8)))
        armario(m, 1.9, 0.0, 1.1, 1.3)
    # the four curved benches round the tree, each with its screens and tools
    # (the iso views: their ends eased, a great leaning screen on each)
    isla(m, 135, 5.5, 24, 1.25, (("pantallon_v", -0.45), ("microscopio", 0.3), ("tabla", 0.8)), redonda=True)
    isla(m, 45, 5.5, 24, 1.25, (("microscopio", -0.75), ("pantallon_v", 0.0), ("matraz", 0.75)), redonda=True)
    isla(m, 225, 5.5, 24, 1.25, (("tabla", -0.75), ("pantallon", 0.0), ("matraz", 0.75)), redonda=True)
    isla(m, 315, 5.5, 24, 1.25, (("matraz", -0.8), ("microscopio", -0.35), ("pantallon", 0.45)), redonda=True)


# ── S06 «Cámara frigorífica», «Conservación» and «Almacén general» ───────────────────────────────────────────────────

GRIS_PANEL = (0.74, 0.77, 0.83)


def ventilador(m, c, r=0.5):
    """A cold fan behind its grille, looking to −y: a dark well, a ring of cold light, the blades."""
    with m.con(Matrix.Translation(c) @ Matrix.Rotation(math.pi / 2, 4, "X")):
        cilindro(m, (0, 0, -0.012), r, 0.02, COLOR, (0.05, 0.14, 0.42), 16)
        sector(m, r * 0.86, r * 1.02, 0, 360, 0.0, 0.03, CIAN, (1, 1, 1), 16)
        torno(m, (0, 0, 0.0), [(0.0, 0.03), (r * 0.2, 0.03), (r * 0.2, 0.0)], 8, CIAN, (1, 1, 1))
        for k in range(6):
            with m.con(Matrix.Rotation(G(60 * k + 12), 4, "Z")):
                m.add([(r * 0.2, -0.02, 0.025), (r * 0.82, -r * 0.16, 0.025), (r * 0.82, r * 0.1, 0.025), (r * 0.2, 0.03, 0.025)], [(0, 1, 2, 3)], CIAN, (1, 1, 1), fija=True)


def evaporador(m, x=0.0, y=0.0, w=4.2):
    """The cold room's evaporator, on its legs: three fans in a steel case, a fat pipe out of either side and down, three
    more up to the ceiling."""
    d, z0, z1 = 1.5, 0.5, min(1.85, H_ARCO - 0.45)
    for sx in (-1, 1):
        for sy in (-1, 1):
            bloque(m, (x + sx * (w / 2 - 0.2), y + sy * (d / 2 - 0.15), z0 / 2), (0.14, 0.14, z0), ACERO, ACERO_O)
            cilindro(m, (x + sx * (w / 2 - 0.2), y + sy * (d / 2 - 0.15), 0.0), 0.12, 0.08, ORO, ORO_C, 6)
    bloque(m, (x, y, (z0 + z1) / 2), (w, d, z1 - z0), ACERO, ACERO_C)
    bloque(m, (x, y, z1 + 0.04), (w + 0.1, d + 0.1, 0.08), ACERO, ACERO_M)
    bloque(m, (x, y, z0 + 0.04), (w + 0.1, d + 0.1, 0.08), ACERO, ACERO_M)
    rf = min(0.52, (z1 - z0) * 0.4)
    for i in (-1, 0, 1):
        bloque(m, (x + i * w * 0.3, y - d / 2 - 0.01, (z0 + z1) / 2), (w * 0.28, 0.02, (z1 - z0) * 0.86), ACERO, ACERO_O)
        ventilador(m, (x + i * w * 0.3, y - d / 2 - 0.03, (z0 + z1) / 2), rf)
    raya(m, (x, y - d / 2 - 0.02, z0 - 0.12), w * 0.55)
    zc = (z0 + z1) / 2 + 0.25
    for s in (-1, 1):  # the pipe out of each side: across, up and over, and down to the floor
        tubo(m, [(x + s * (w / 2 - 0.05), y, zc), (x + s * (w / 2 + 0.45), y, zc), (x + s * (w / 2 + 0.62), y, zc - 0.2), (x + s * (w / 2 + 0.62), y, 0.0)], 0.2, ACERO, 8, False, ACERO_M)
        tubo(m, [(x + s * (w / 2 + 0.62), y, zc - 0.5), (x + s * (w / 2 + 0.62), y + 0.5, zc - 0.5)], 0.13, ACERO, 6, False, ACERO_C)
    if not CORTE:
        for i in (-1, 0, 1):
            cilindro(m, (x + i * w * 0.36, y + 0.2, z1), 0.17, H_VIGA - z1, ACERO, ACERO_M, 8)


def compresor(m, x, y=0.0, w=1.5):
    """A compressor: a steel box on its feet, its door with a dash of cold light, a pipe up from its top."""
    for sx in (-1, 1):
        bloque(m, (x + sx * (w / 2 - 0.1), y, 0.08), (0.12, 0.6, 0.16), ACERO, ACERO_O)
    armario(m, x, y, w, 1.2, 0.7)
    raya(m, (x, y - 0.6, 0.98), w * 0.3)
    tubo(m, [(x - w * 0.2, y, 1.2), (x - w * 0.2, y, 1.75), (x + w * 0.05, y, 1.95), (x + w * 0.25, y, 1.75), (x + w * 0.25, y, 1.2)], 0.1, ACERO, 6, False, ACERO_M)
    bloque(m, (x + w * 0.25, y, 1.5), (0.34, 0.3, 0.6), ACERO, ACERO_C)


def caja_fria(m, x, y=0.0, w=1.2, h=1.35):
    """A cold box on small feet: a strip of cold light upright on its door."""
    for sx in (-1, 1):
        cilindro(m, (x + sx * (w / 2 - 0.12), y - 0.3, 0.0), 0.06, 0.1, ORO, ORO_C, 6)
    bloque(m, (x, y, 0.1 + (h - 0.1) / 2), (w, 1.0, h - 0.1), ACERO, ACERO_C)
    bloque(m, (x, y - 0.51, 0.1 + (h - 0.1) / 2), (w - 0.14, 0.024, h - 0.28), ACERO, ACERO_M)
    bloque(m, (x, y - 0.53, h * 0.55), (0.09, 0.02, h * 0.42), CIAN, (1, 1, 1))
    bloque(m, (x, y, h + 0.03), (w + 0.06, 1.06, 0.06), ACERO, ACERO_M)


def tanque_frio(m, x, y=0.0, r=0.62, h=1.4):
    """A round cold tank: two strips of cold light upright on its front (S06-A's side A)."""
    cilindro(m, (x, y, 0.0), r * 0.9, 0.1, ACERO, ACERO_O, 14)
    cilindro(m, (x, y, 0.1), r, h - 0.1, ACERO, ACERO_C, 14)
    cilindro(m, (x, y, h), r * 1.03, 0.06, ACERO, ACERO_M, 14)
    for sx in (-1, 1):
        bloque(m, (x + sx * 0.2, y - r - 0.01, h * 0.55), (0.09, 0.02, h * 0.42), CIAN, (1, 1, 1))


LOTES = {"carne": ((0.86, 0.22, 0.2), (0.93, 0.42, 0.4)), "crema": ((0.98, 0.9, 0.76), (0.96, 0.82, 0.66)), "verde": ((0.45, 0.72, 0.12), (0.56, 0.8, 0.2)),
         "naranja": ((0.98, 0.62, 0.1), (1.0, 0.76, 0.2)), "hielo": ((0.7, 0.86, 1.0), (0.84, 0.93, 1.0))}


def estante_frio(m, x, cargas=("carne", "carne"), w=1.55, h=1.85, y=0.0):
    """A cold rack of the sheets: four stout posts on gold feet, two shelves of trays heaped with their lot, a lamp of
    cold light over it."""
    d = 0.6 * FONDO
    y = y - 0.6 * (FONDO - 1) / 2
    for sx in (-1, 1):
        for sy in (-1, 1):
            bloque(m, (x + sx * (w / 2 - 0.04), y + sy * (d / 2 - 0.04), h / 2), (0.08, 0.08, h), ACERO, ACERO_O)
            cilindro(m, (x + sx * (w / 2 - 0.04), y + sy * (d / 2 - 0.04), 0.0), 0.07, 0.07, ORO, ORO_C, 6)
    paso = (h - 0.55) / 2
    for i, c in enumerate(cargas):
        z = 0.3 + paso * i
        bloque(m, (x, y, z), (w - 0.06, d, 0.06), ACERO, ACERO_M)
        for q in (-1, 1):  # two trays, each heaped
            xi = x + q * (w - 0.2) / 4
            bloque(m, (xi, y, z + 0.08), ((w - 0.3) / 2, d * 0.84, 0.1), ACERO, ACERO_C)
            for u in (-1, 1):  # two packs on each
                hp = min(0.3, paso * 0.4)
                bloque(m, (xi + u * (w - 0.3) / 8.4, y - d * 0.06, z + 0.13 + hp / 2), ((w - 0.3) / 4.6, d * 0.66, hp), COLOR, m.var(m.rng.choice(LOTES[c]), 0.06))
                bloque(m, (xi + u * (w - 0.3) / 8.4, y - d * 0.06, z + 0.13 + hp), ((w - 0.3) / 6.5, d * 0.4, 0.02), COLOR, (0.97, 0.95, 0.92))
    bloque(m, (x, y, h - 0.03), (w, d, 0.06), ACERO, ACERO_M)
    bloque(m, (x, y - d / 2 + 0.1, h + 0.06), (w * 0.4, 0.12, 0.07), CIAN, (1, 1, 1))


def arcon(m, a, r, giro_=0.0, w=4.6, d=1.9, carga="crema"):
    """A cold display chest on the floor: a steel base, two glazed wells of its lot, seen through the glass on top."""
    with m.con(P(a, r, giro_)):
        bloque(m, (0, 0, 0.05), (w - 0.2, d - 0.2, 0.1), ACERO, ACERO_O)
        bloque(m, (0, 0, 0.36), (w, d, 0.52), ACERO, ACERO_C)
        # (Round 27) its base glazed too, as the sheet's iso views draw it: under each well a frosted pane of cold blue on
        # either long side, and one on each end; they were two dashes of light on bare steel.
        HIELO = (0.62, 0.82, 0.97)
        for s in (-1, 1):
            for e in (-1, 1):
                bloque(m, (s * w * 0.25, e * (d / 2 + 0.004), 0.36), (w * 0.4, 0.012, 0.34), COLOR, HIELO)
            bloque(m, (s * (w / 2 + 0.004), 0, 0.36), (0.012, d * 0.74, 0.34), COLOR, HIELO)
        for sx in (-1, 0, 1):
            for sy in (-1, 1):
                bloque(m, (sx * (w / 2 - 0.06), sy * (d / 2 - 0.06), 0.98), (0.12, 0.12, 0.72), ACERO, ACERO_M)
        for s in (-1, 1):  # each well's lot: boxes and packs
            for i in range(2):
                for j in range(2):
                    bloque(m, (s * w * 0.25 + (i - 0.5) * w * 0.2, (j - 0.5) * d * 0.42, 0.62 + 0.21), (w * 0.17, d * 0.34, 0.42), COLOR, m.var(m.rng.choice(LOTES[carga]), 0.05))
        for s in (-1, 1):
            bloque(m, (0, s * (d / 2 - 0.06), 1.37), (w, 0.12, 0.06), ACERO, ACERO_M)
        for s in (-1, 0, 1):
            bloque(m, (s * (w / 2 - 0.06), 0, 1.37), (0.12, d, 0.06), ACERO, ACERO_M)
        for s in (-1, 1):
            m.add([(s * w * 0.25 - w / 4 + 0.1, -d / 2 + 0.1, 1.4), (s * w * 0.25 + w / 4 - 0.1, -d / 2 + 0.1, 1.4), (s * w * 0.25 + w / 4 - 0.1, d / 2 - 0.1, 1.4), (s * w * 0.25 - w / 4 + 0.1, d / 2 - 0.1, 1.4)], [(0, 1, 2, 3)], VITRINA, (1, 1, 1), fija=True)
            m.add([(-w / 2, s * d / 2, 0.62), (w / 2, s * d / 2, 0.62), (w / 2, s * d / 2, 1.34), (-w / 2, s * d / 2, 1.34)], [(0, 1, 2, 3)], VITRINA, (1, 1, 1), fija=True)
            m.add([(s * w / 2, -d / 2, 0.62), (s * w / 2, d / 2, 0.62), (s * w / 2, d / 2, 1.34), (s * w / 2, -d / 2, 1.34)], [(0, 1, 2, 3)], VITRINA, (1, 1, 1), fija=True)


def camara(m):
    for j in range(12):  # a strip of cold light over every bay
        if j != 9:
            with m.con(W(30 * j, 0.22)):
                bloque(m, (0, 0, H_ARCO - 0.2), (1.3, 0.05, 0.1), CIAN, (1, 1, 1))
    # A: the evaporator between its pipes; a compressor and a cold box in the bay to either side
    with m.con(W(90, 0.95)):
        evaporador(m)
    for a, s in ((120, 1), (60, -1)):
        with m.con(W(a)):
            compresor(m, s * 1.25)
            tanque_frio(m, -s * 1.5)
    # B and D: the racks of trays, three to a bay (four in B's middle one)
    for a, lotes in ((30, (("carne", "carne"), ("carne", "carne"), ("crema", "crema"))), (330, (("carne", "carne"), ("carne", "carne"), ("crema", "crema"))),
                     (210, (("verde", "verde"), ("verde", "verde"), ("naranja", "naranja"))), (180, (("crema", "carne"), ("carne", "carne"), ("naranja", "carne"))),
                     (150, (("verde", "verde"), ("verde", "verde"), ("verde", "verde")))):
        with m.con(W(a, 0.65)):
            for i, c in enumerate(lotes):
                estante_frio(m, (i - 1) * 1.62 + (0.25 if a == 330 else 0.0), c, 1.5 if a != 330 else 1.38)
    with m.con(W(0, 0.65)):
        for i, c in enumerate((("crema", "crema"), ("crema", "carne"), ("crema", "crema"), ("carne", "carne"))):
            estante_frio(m, (i - 1.5) * 1.25, c, 1.18)
    with m.con(W(330, 0.3)):  # B's control panel
        bloque(m, (-2.35, 0, 1.25), (0.36, 0.08, 0.46), ACERO, ACERO_M)
        bloque(m, (-2.35, -0.045, 1.27), (0.26, 0.012, 0.3), PANTALLA, (0, 0, 0))
        grafica(m, -2.35, -0.045, 1.27, 0.26, 0.3)
    # C: the cold door with its snowflakes in its frame of pipe (the shell's: `copos`), a desk and a kiosk beside it; cabinets in the bays to either side
    with m.con(W(270)):
        banco(m, -2.5, 0.95, (("monitor", 0.0),))  # (round 26: at -2.35 it stood within the hand swept before the door, and went)
        consola(m, 2.35, 0.0, 0.5, 1.25)
    with m.con(W(300)):
        caja_fria(m, -1.75, 0.0, 1.15, 1.3)
        armario(m, -0.6, 0.0, 0.85, 1.3)
        armario(m, 1.35, 0.0, 1.4, 1.85)
        raya(m, (1.35, -1.0, 1.62), 0.5)
    with m.con(W(240)):
        armario(m, -1.3, 0.0, 1.4, 1.85)
        raya(m, (-1.3, -1.0, 1.62), 0.5)
        armario(m, 0.45, 0.0, 0.9, 1.25)
        caja_fria(m, 1.7, 0.0, 1.25, 1.5)
    # the four pairs of cold chests on the floor, as the plan lays them
    for a, c in ((135, "hielo"), (45, "crema"), (225, "carne"), (315, "crema")):
        arcon(m, a, 5.3, 0.0, 4.4, 1.85, c)
        arcon(m, a, 7.55, 0.0, 4.8, 1.85, c if a != 45 else "hielo")


def arcon_congelador(m, x, y=0.0, w=1.4):
    bloque(m, (x, y, 0.4), (w, 0.8, 0.8), ACERO, ACERO_C)
    bloque(m, (x, y, 0.85), (w + 0.04, 0.84, 0.1), ACERO, ACERO_M)
    raya(m, (x, y - 0.41, 0.5), w * 0.4)


def vitrina_curva(m, a, r, ancho, fondo_, luz, h=1.32, n=3):
    """A cold case bent round the room's middle, chest high (S06-B): steel, its ends eased, n lit windows on either face
    and as many panes in its top."""
    r0, r1 = r - fondo_ / 2, r + fondo_ / 2
    for b, s in ((a - ancho, -1), (a + ancho, 1)):
        q = polar(r, G(b))
        with m.con(Matrix.Translation((q.x, q.y, 0)) @ Matrix.Rotation(G(b), 4, "Z") @ Matrix.Diagonal((1, 0.42, 1, 1))):
            medio(m, fondo_ / 2 - 0.05, 0.0, 0.1, ACERO, ACERO_O, s)
            medio(m, fondo_ / 2, 0.1, h, ACERO, ACERO_C, s)
            medio(m, fondo_ / 2 + 0.04, h, h + 0.06, ACERO, ACERO_M, s)
    sector(m, r0 + 0.05, r1 - 0.05, a - ancho, a + ancho, 0.0, 0.1, ACERO, ACERO_O)
    sector(m, r0, r1, a - ancho, a + ancho, 0.1, h, ACERO, ACERO_C)
    sector(m, r0 - 0.04, r1 + 0.04, a - ancho, a + ancho, h, h + 0.06, ACERO, ACERO_M)
    paso = 2 * ancho / n
    for i in range(n):
        b0, b1 = a - ancho + paso * i + 1.6, a - ancho + paso * (i + 1) - 1.6
        for ra, rb in ((r1, r1 + 0.02), (r0 - 0.02, r0)):
            sector(m, ra, rb, b0, b1, 0.5, h - 0.14, COLOR, luz, 3)
            sector(m, ra - 0.005, rb + 0.005, b0 + 0.6, b1 - 0.6, 0.3, 0.36, CIAN, (1, 1, 1), 2)
        sector(m, r0 + 0.16, r1 - 0.16, b0, b1, h + 0.06, h + 0.075, COLOR, tuple(0.5 + 0.5 * c for c in luz), 3)


def conservacion(m):
    # A: a console and three tanks; a cold cabinet between a tank and two racks; a dryer, a glass cabinet and a kiosk
    with m.con(W(120)):
        consola(m, -2.2)
        for i in range(3):
            deposito(m, (-0.85, 0.6, 1.85)[i], 0.0, (0.54, 0.5, 0.46)[i], (2.35, 2.2, 2.05)[i], 0.22)  # (round 29: tall and slim, on short feet)
    with m.con(W(90)):
        deposito(m, -2.3, 0.0, 0.25, 1.2, 0.2)
        nevera3(m, 2.6, 2.1, 0.8, -0.8)
        estante(m, 1.05, 1.7, 0.55, 4, "botes", 1.15)
        estante(m, 1.05, 1.7, 0.55, 4, "botes", 2.25)
    with m.con(W(60)):
        banco(m, -1.6, 1.5, (("analizador", 0.0),))
        vitrina(m, 1.3, 1.7, 0.7, 0.1, 0.0, "botes")
        armario(m, 1.3, 0.0, 0.7, 1.0)
        consola(m, 2.2)
    # B: racks of jars and greens; three dryers, a machine and a desk; three more dryers
    with m.con(W(30)):
        for i, c in enumerate(("verduras", "botes", "botes")):
            estante(m, 1.5, 1.8, 0.55, 4, c, -1.6 + 1.6 * i)
    with m.con(W(0)):
        for i in range(3):
            vitrina(m, 0.95, 1.8, 0.7, -2.1 + 1.0 * i, 0.0, "panes")
        banco(m, 1.05, 1.1, (("analizador", 0.0),))
        banco(m, 2.15, 0.9, (("monitor", 0.0),))
    with m.con(W(330)):
        for i in range(3):
            vitrina(m, 1.4, 1.8, 0.7, -1.5 + 1.5 * i, 0.0, "panes")
    # C: a console, a cold cabinet and a desk; the door; three chest freezers and a kiosk
    with m.con(W(300)):
        consola(m, -2.2)
        nevera2(m, 1.9, 2.1, 0.8, -0.8)
        banco(m, 1.2, 1.1, (("monitor", 0.0),))
    with m.con(W(240)):
        for i in range(3):
            arcon_congelador(m, -1.7 + 1.5 * i, 0.0, 1.4)
        consola(m, 2.35, 0.0, 0.5)
    # D: the tanks; a cabinet, the bottling bench and a unit; racks of produce and a cabinet
    with m.con(W(210)):
        deposito(m, -2.2, 0.0, 0.3, 1.3, 0.2)
        deposito(m, -1.0, 0.0, 0.5, 2.2, 0.22)
        deposito(m, 0.4, 0.0, 0.5, 2.2, 0.22)
        deposito(m, 1.6, 0.0, 0.3, 1.3, 0.2)
    with m.con(W(180)):
        armario(m, -2.0, 0.0, 0.8, 1.3)
        banco(m, 0.0, 2.6, (("matraz", -0.9), ("matraz", -0.5), ("matraz", 0.0), ("matraz", 0.5), ("matraz", 0.9)), cian=False)
        armario(m, 2.0, 0.0, 0.8, 1.2)
    with m.con(W(150)):
        estante(m, 1.3, 1.5, 0.55, 3, "verduras", -1.7)
        estante(m, 1.3, 1.5, 0.55, 3, "verduras", -0.3)
        estante(m, 1.2, 1.2, 0.55, 3, "botes", 1.0)
        armario(m, 2.2, 0.0, 0.7, 1.5)
    # the four curved counters round the tree, their screens and sealers
    # (the plan and the iso views draw them chest high, cold cases of steel and glass: amber by A, blue by C; until round
    # 17 they were low counters)
    for a, luz in ((135, (1.0, 0.72, 0.28)), (45, (1.0, 0.72, 0.28)), (225, (0.4, 0.68, 1.0)), (315, (0.4, 0.68, 1.0))):
        vitrina_curva(m, a, 5.1, 23, 1.3, luz)
    for a in (226, 314):  # the plan's banks of three cold boxes, off the wall
        with m.con(P(a, 8.95)):
            for i in (-1, 0, 1):
                caja_fria(m, i * 1.3, 0.0, 1.2, 1.4)


def cartones(m, x, y=0.0, n=2, filas=2, col=None):
    for i in range(n):
        for j in range(filas):
            bloque(m, (x + (i - (n - 1) / 2) * 0.62, y, 0.28 + 0.56 * j), (0.58, 0.58, 0.54), COLOR, m.var(col or (0.8, 0.6, 0.36), 0.08))


def bidon(m, x, y=0.0, r=0.27, h=0.85, palido=False):
    """A drum. palido: S09-A's, of pale enamel with two hoops and a knob on its lid, no light (round 25: they were steel)."""
    if palido:
        cilindro(m, (x, y, 0.0), r, h, COLOR, (0.93, 0.92, 0.87), 12)
        for z in (h * 0.32, h * 0.66):
            cilindro(m, (x, y, z), r * 1.05, 0.05, COLOR, (0.8, 0.8, 0.78), 12)
        cilindro(m, (x, y, h), r * 1.05, 0.06, COLOR, (0.86, 0.86, 0.83), 12)
        cilindro(m, (x, y, h + 0.06), r * 0.28, 0.07, ACERO, ACERO_C, 8)
        return
    cilindro(m, (x, y, 0.0), r, h, ACERO, ACERO_M, 10)
    cilindro(m, (x, y, h), r * 1.04, 0.05, ACERO, ACERO_C, 10)
    bloque(m, (x, y - r - 0.01, h * 0.5), (0.06, 0.02, h * 0.45), CIAN, (1, 1, 1))


def escalera_mano(m, x, y=0.0, h=1.7):
    for s in (-1, 1):
        tubo(m, [(x + s * 0.25, y - 0.5, 0.0), (x + s * 0.25, y, h)], 0.03, ACERO, 5, False, ACERO_M)
    for i in range(1, 6):
        t = i / 6
        bloque(m, (x, y - 0.5 * (1 - t), h * t), (0.5, 0.05, 0.03), ACERO, ACERO_M)


def estanteria_curva(m, a, r=4.9, ancho=30.0, fondo_=1.3, h=1.6, cargas=("doradas", "carton", "cajas")):
    """A run of shelving bent round the room's middle: three decks of crates, sacks and boxes."""
    r0, r1 = r - fondo_ / 2, r + fondo_ / 2
    paso = (h - 0.15) / 3
    for z in (0.15, 0.15 + paso, 0.15 + 2 * paso, h):  # (S06-A: pale steel, its top the palest)
        sector(m, r0, r1, a - ancho, a + ancho, z - 0.04, z + 0.04, COLOR if z == h else ACERO, (0.85, 0.87, 0.93) if z == h else ACERO_C)
    for e in (-1, 1):  # its closed ends
        sector(m, r0, r1, a + e * ancho - 0.25, a + e * ancho + 0.25, 0.0, h, ACERO, (0.9, 0.92, 0.96), 1)
    for i in range(5):
        for rr in (r0 + 0.09, r1 - 0.09):  # (within its decks)
            cilindro(m, polar(rr, G(a - ancho + 2 * ancho * i / 4), 0.0), 0.07, h, ACERO, (0.9, 0.92, 0.96), 6)
    n = 5
    for k in range(3):
        for i in range(n):
            with m.con(P(a - ancho + 2 * ancho * (i + 0.5) / n, r)):
                cargar(m, cargas[(i + k) % len(cargas)], 2 * G(ancho) * r / n - 0.2, fondo_ - 0.3, 0.19 + paso * k, paso - 0.14)


def almacen(m):
    # A: racks of crates; the door between two kiosks; cartons and more racks
    with m.con(W(120)):
        estante(m, 1.8, 1.6, 0.6, 3, ("doradas", "carton", "doradas"), -1.2)
        estante(m, 1.8, 1.6, 0.6, 3, ("carton", "doradas", "carton"), 0.8)
    with m.con(W(270, 0.6)):  # (round 25: S09's screens stand on a pedestal, as S08's; they were boxes with a screen on)
        terminal(m, -2.2)
        terminal(m, 2.2)
    with m.con(W(90)):  # three pale drums, two screens on their stands, a low double cabinet (the elevation; the plan's steel unit)
        for i in range(3):
            bidon(m, -2.15 + 0.66 * i, 0.0, 0.31, 1.05, True)
        terminal(m, -0.15, 0.0, 0.8, 0.9)
        terminal(m, 0.9, 0.0, 0.8, 0.9)
        nevera2(m, 1.6, 1.15, 0.7, 2.05, 0.0, False)
    with m.con(W(60)):
        cartones(m, -2.1, 0.0, 1, 2)
        estante(m, 1.8, 1.6, 0.6, 3, "doradas", -0.5)
        estante(m, 1.8, 1.6, 0.6, 3, "doradas", 1.4)
    # B: racks of jars; a rack, the sacks, bins and cartons; racks and the ladder
    with m.con(W(30)):
        estante(m, 1.8, 1.6, 0.6, 3, ("botes", "doradas", "botes"), -1.1)
        estante(m, 1.8, 1.6, 0.6, 3, ("doradas", "botes", "doradas"), 0.9)
    with m.con(W(0)):
        estante(m, 1.3, 1.5, 0.6, 3, "doradas", -2.0)
        sacos(m, -0.6, 0.0, 2)
        estante(m, 1.3, 1.3, 0.6, 3, "cajas", 0.8)
        cartones(m, 2.1, 0.0, 1, 3)
    with m.con(W(330)):
        estante(m, 1.6, 1.6, 0.6, 3, "doradas", -1.4)
        estante(m, 1.6, 1.6, 0.6, 3, ("botes", "doradas", "carton"), 0.3)
        escalera_mano(m, 1.9, 0.2)
    # C: sacks on a rack and a cabinet; the door; sacks, a rack and a crate
    with m.con(W(300)):
        estante(m, 1.7, 1.3, 0.7, 2, "sacos", -1.2)
        nevera2(m, 1.5, 1.6, 0.7, 0.9, 0.0, False)
    with m.con(W(240)):
        sacos(m, -1.9, 0.0, 2)
        estante(m, 1.8, 1.4, 0.6, 3, "doradas", -0.2)
        cartones(m, 1.7, 0.0, 2, 1, (0.78, 0.55, 0.3))
    # D: racks of jars; sacks, a rack, three drums and a cabinet; cartons and racks of crates
    with m.con(W(210)):
        estante(m, 1.8, 1.6, 0.6, 3, "botes", -1.1)
        estante(m, 1.8, 1.6, 0.6, 3, ("doradas", "botes", "doradas"), 0.9)
    with m.con(W(180)):
        sacos(m, -2.0, 0.0, 2)
        estante(m, 1.7, 1.4, 0.6, 3, "doradas", -0.5)
        for i in range(3):
            bidon(m, 0.8 + 0.6 * i)
        armario(m, 2.5, 0.0, 0.6, 1.4)
    with m.con(W(150)):
        cartones(m, -2.0, 0.0, 1, 2)
        estante(m, 1.7, 1.5, 0.6, 3, "doradas", -0.5)
        estante(m, 1.7, 1.5, 0.6, 3, "doradas", 1.3)
    for a, c in ((135, ("carton", "cajas", "doradas")), (45, ("doradas", "carton", "cajas")), (225, ("cajas", "doradas", "carton")), (315, ("doradas", "cajas", "carton"))):
        estanteria_curva(m, a, 5.5, 27, 1.4, 1.8, c)  # (S06-C: as tall as deep)


# ── S07 «Comedor comunitario multiespecie» and «Distribución» ────────────────────────────────────────────────────────

MADERA, TELA = (0.93, 0.74, 0.46), (0.9, 0.84, 0.74)


SIN_ASIENTOS = False  # building a room's plan of obstacles: stools and chairs are left out (one walks between the tables)


def taburete(m, x, y, z=0.0, e=1.0):
    """A stout wooden stool."""
    cilindro(m, (x, y, z), 0.2 * e, 0.4, COLOR, (0.86, 0.6, 0.3), 8)
    cilindro(m, (x, y, z + 0.4), 0.29 * e, 0.1, COLOR, MADERA, 10)


def mesa_redonda(m, c, r=1.0, n=5):
    """A round table for all sizes of guest: a stout wooden foot, a pale top in a broad wooden rim with a disc of cold
    light at its middle, its chairs round it."""
    cx, cy = c[0], c[1]
    torno(m, (cx, cy, 0.0), [(r * 0.5, 0.0), (r * 0.5, 0.08), (r * 0.3, 0.14), (r * 0.26, 0.62), (r * 0.6, 0.7)], 12, COLOR, (0.86, 0.6, 0.3))
    cilindro(m, (cx, cy, 0.7), r, 0.1, COLOR, (0.95, 0.7, 0.36), 24)
    cilindro(m, (cx, cy, 0.8), r * 0.8, 0.012, COLOR, (0.97, 0.9, 0.8), 24)  # (a centimetre apart: closer, they flicker in the game)
    cilindro(m, (cx, cy, 0.8), r * 0.42, 0.022, CIAN, (1, 1, 1), 16)
    cilindro(m, (cx, cy, 0.8), r * 0.24, 0.032, COLOR, (0.9, 0.97, 1.0), 12)
    for i in range(n):
        b = TAU * (i + 0.5) / n
        taburete(m, cx + (r + 0.42) * math.cos(b), cy + (r + 0.42) * math.sin(b), 0.0, 1.0 + 0.25 * (r - 1.0))
        if SIN_ASIENTOS:
            continue
        e = 1.0 + 0.25 * (r - 1.0)  # S07-A seats them on chairs: a back to each, away from the table
        with m.con(giro(b, polar(r + 0.42 + 0.21 * e, b))):
            bloque(m, (cx * math.cos(b) + cy * math.sin(b), cy * math.cos(b) - cx * math.sin(b), 0.62 * e), (0.06 * e, 0.4 * e, 0.5 * e), COLOR, (0.86, 0.6, 0.3))


def mesa_larga(m, x, w=1.5, y=-0.5):
    """A table by the windows with its stools."""
    bloque(m, (x, y, 0.72), (w, 0.75, 0.07), COLOR, MADERA)
    for s in (-1, 1):
        bloque(m, (x + s * (w / 2 - 0.12), y, 0.36), (0.09, 0.55, 0.72), ORO, ORO_C)
    for s in (-1, 1):
        taburete(m, x + s * w * 0.25, y - 0.7)
        taburete(m, x + s * w * 0.25, y + 0.62)


def jardinera(m, x, w=1.3, y=0.0, h=0.5):
    bloque(m, (x, y, h / 2), (w, 0.55, h), COLOR, TELA)
    bloque(m, (x, y, h), (w + 0.06, 0.61, 0.06), COLOR, (0.8, 0.74, 0.64))
    for i in range(max(2, round(w / 0.4))):
        e = m.rng.uniform(0.3, 0.4)
        xi = x - w / 2 + 0.25 + (w - 0.5) * i / max(1, round(w / 0.4) - 1)
        # (Round 26) a head of green under the leaves, and more of them: the sheets' planters brim (S07-A, C); these
        # were a few sprigs with the tub's rim in sight between them.
        bola(m, (xi, y, h + 0.02), (0.27, 0.3), 7, 4, mat=COLOR, col=m.var((0.4, 0.7, 0.18), 0.1))
        mata(m, (xi, y, h + 0.14), (e, e * 0.8, e * 1.15), 10, 0.68)


SOFA = (0.9, 0.88, 0.86)


def sofa_curvo(m, a, r=9.3, R=2.6, medio=98.0):
    """A plump sofa bent into a C (S07-A's plan and iso views): it turns its back to a tub of greens in its hollow, which
    opens to the wall; one sits round its outside, looking at the room."""
    c = tuple(polar(r, G(a)))[:2]
    a0, a1 = a + 180 - medio, a + 180 + medio
    sector(m, R - 0.72, R - 0.02, a0, a1, 0.0, 0.33, COLOR, (0.95, 0.62, 0.22), c=c)  # its base: panels of warm wood, in sight under the cushion (iso views)
    for k in range(7):
        b = a0 + (a1 - a0) * k / 6
        sector(m, R - 0.1, R + 0.01, b - 1.6, b + 1.6, 0.0, 0.33, COLOR, (0.8, 0.76, 0.72), 2, c=c)
    sector(m, R - 0.78, R + 0.04, a0, a1, 0.33, 0.48, COLOR, SOFA, c=c)  # the seat
    sector(m, R - 1.16, R - 0.68, a0 - 2, a1 + 2, 0.33, 0.86, COLOR, SOFA, c=c)  # its back
    sector(m, R - 1.1, R - 0.74, a0 - 2, a1 + 2, 0.86, 0.92, COLOR, (0.97, 0.96, 0.94), c=c)
    for b in (a0, a1):
        sector(m, R - 1.16, R + 0.04, b - 4, b + 4, 0.0, 0.72, COLOR, SOFA, 2, c=c)  # an arm at either end, down to the floor
    c = tuple(polar(r + 0.3, G(a)))[:2]  # the tub, lower than the back and towards the wall: its green spills out of the C's mouth
    cilindro(m, (c[0], c[1], 0.0), R - 1.48, 0.55, COLOR, (0.8, 0.74, 0.64), 14)
    disco(m, (c[0], c[1], 0.53), R - 1.56, COLOR, (0.3, 0.22, 0.14), 14)
    for k in range(7):
        e = m.rng.uniform(0.4, 0.52)
        q = polar(0.62 if k else 0.0, TAU * k / 6)
        bola(m, (c[0] + q.x, c[1] + q.y, 0.6), (0.4, 0.34), 7, 4, mat=COLOR, col=m.var((0.36, 0.66, 0.16), 0.1))  # (round 30: it brims, as the plan and the iso views)
        mata(m, (c[0] + q.x, c[1] + q.y, 0.72), (e, e, e * 1.3), 10, 0.95)


def dispensador(m, x, y=0.0, h=1.6, w=0.6):
    bloque(m, (x, y, h / 2), (w, 0.6, h), ACERO, ACERO_C)
    bloque(m, (x, y - 0.31, h * 0.68), (w - 0.24, 0.012, h * 0.3), PANTALLA, (0, 0, 0))
    bloque(m, (x, y - 0.32, h * 0.68), (0.07, 0.012, h * 0.22), CIAN, (1, 1, 1))
    bloque(m, (x, y - 0.32, h * 0.3), (0.34, 0.03, 0.06), ACERO, ACERO_O)


def termo(m, x, y=0.0, z=0.9, r=0.17, h=0.5):
    """A steel urn on a counter: its domed lid, a strip of light, its tap."""
    cilindro(m, (x, y, z), r, h, ACERO, ACERO_C, 10)
    torno(m, (x, y, z + h), [(r, 0.0), (r * 0.62, 0.1), (0.05, 0.14), (0.05, 0.2), (0.0, 0.2)], 10, ACERO, ACERO_M)
    bloque(m, (x, y - r - 0.004, z + h * 0.55), (0.09, 0.012, h * 0.5), CIAN, (1, 1, 1))
    bloque(m, (x, y - r - 0.04, z + 0.09), (0.04, 0.08, 0.04), ACERO, ACERO_O)


def expositor(m, x, w=3.0, cols=(ROJO, AMARILLO), y=0.0, d=0.9):
    """A display counter: produce in its trays under a slanted glass hood."""
    mueble(m, w, d, 0.85, x=x, y=y)
    n = len(cols)
    for i, c in enumerate(cols):
        cubeta(m, x - w / 2 + w * (i + 0.5) / n, y, 0.85, w / n - 0.12, d * 0.6, c, 0.1)
    for s in (-1, 1):
        bloque(m, (x + s * (w / 2 - 0.04), y + d * 0.35, 1.2), (0.05, 0.05, 0.7), ACERO, ACERO_M)
    bloque(m, (x, y + d * 0.2, 1.56), (w, d * 0.5, 0.04), ACERO, ACERO_M)
    bloque(m, (x, y - d * 0.05, 1.6), (w + 0.04, 0.1, 0.14), ACERO, ACERO_C)  # the case's brow, its light along it
    bloque(m, (x, y - d * 0.05 - 0.055, 1.6), (w * 0.7, 0.02, 0.06), CIAN, (1, 1, 1))
    bloque(m, (x, y - d * 0.48, 0.91), (w + 0.04, 0.05, 0.06), ACERO, ACERO_M)
    for s in (-1, 0, 1):  # the glass in its steel frame
        tubo(m, [Vector((x + s * (w / 2), y - d * 0.48, 0.9)), Vector((x + s * (w / 2), y - d * 0.05, 1.55))], 0.03, ACERO, 4, False, ACERO_M)
    m.add([(x - w / 2, y - d * 0.48, 0.9), (x + w / 2, y - d * 0.48, 0.9), (x + w / 2, y - d * 0.05, 1.55), (x - w / 2, y - d * 0.05, 1.55)], [(0, 1, 2, 3)], VITRINA, (1, 1, 1), fija=True)


def expositor_caja(m, x, w=3.0, cols=(ROJO, AMARILLO), y=0.0, d=0.9):
    """(Round 25, S07-B's elevations) a cold display case: a low steel body on its plinth, the produce on a tray under a
    tall hood of glass rounded at its brow, and over it a lamp on two posts, its light along it. (`expositor` is a
    cabinet with doors and a small slanted pane: the sheet's case is more glass than steel.)"""
    # The body's top and the glass's. The body stands over the knee (0.55 m): lower, as the first try (0.6), the plan of
    # what stops her took the case for clear floor (the glass is not counted) and one walked through it.
    zb, zg = 0.72, 1.42
    bloque(m, (x, y, 0.07), (w - 0.14, d - 0.14, 0.14), ACERO, ACERO_O)
    bloque(m, (x, y, 0.14 + (zb - 0.2) / 2), (w, d, zb - 0.2), ACERO, ACERO_C)
    bloque(m, (x, y - d / 2 - 0.012, 0.3), (w - 0.1, 0.024, 0.2), ACERO, ACERO_M)  # its pale front panel
    bloque(m, (x, y, zb - 0.03), (w + 0.08, d + 0.08, 0.06), ACERO, ACERO_M)
    n = len(cols)
    for i, c in enumerate(cols):
        cubeta(m, x - w / 2 + w * (i + 0.5) / n, y - 0.04, zb, w / n - 0.1, d * 0.62, c, 0.13)
    # the hood's outline, from its front foot up, round the brow and back to its rear foot
    yf, yb, r = y - d / 2 + 0.03, y + d / 2 - 0.05, 0.3
    perfil = [(yf, zb), (yf, zg - r)] + [(yf + r - r * math.cos(math.pi / 2 * i / 4), zg - r + r * math.sin(math.pi / 2 * i / 4)) for i in range(1, 5)] + [(yb, zg), (yb, zb)]
    k = len(perfil)
    vs = [(x + s * w / 2, py, pz) for s in (-1, 1) for py, pz in perfil]
    m.add(vs, [(i, k + i, k + i + 1, i + 1) for i in range(k - 2)], VITRINA, (1, 1, 1), fija=True)
    for s in (-1, 1):  # its ends: a pane each, and the steel that frames them
        m.add([(x + s * w / 2, py, pz) for py, pz in perfil], [tuple(range(k))], VITRINA, (1, 1, 1), fija=True)
        tubo(m, [Vector((x + s * w / 2, py, pz)) for py, pz in perfil], 0.028, ACERO, 4, False, ACERO_M)
    bloque(m, (x, yb, (zb + zg) / 2), (w, 0.04, zg - zb), COLOR, (0.8, 0.9, 1.0))  # its back: pale and cold, as lit glass (steel, it hid the hood)
    tubo(m, [Vector((x - w / 2, yf, zb + 0.02)), Vector((x + w / 2, yf, zb + 0.02))], 0.03, ACERO, 4, False, ACERO_M)
    tubo(m, [Vector((x - w / 2, yf + r, zg)), Vector((x + w / 2, yf + r, zg))], 0.025, ACERO, 4, False, ACERO_M)
    for s in (-1, 1):  # the lamp over it
        bloque(m, (x + s * (w / 2 - 0.25), yb - 0.04, zg + 0.14), (0.05, 0.05, 0.28), ACERO, ACERO_M)
    bloque(m, (x, y + 0.02, zg + 0.42), (w * 0.84, d * 0.62, 0.26), COLOR, (0.78, 0.88, 0.98))  # (the sheet's lamp is a pale blue hood as deep as a third of the glass)
    bloque(m, (x, y + 0.02 - d * 0.31 - 0.012, zg + 0.42), (w * 0.7, 0.024, 0.09), CIAN, (1, 1, 1))
    bloque(m, (x, y + 0.02, zg + 0.285), (w * 0.7, d * 0.4, 0.012), CIAN, (1, 1, 1))


def buffet(m):
    """S07-A's serving line: a long counter of dishes under glass, two screens over it, a dispenser at either end."""
    expositor(m, 0.0, 5.4, (AMARILLO, ROJO, VERDE, AMARILLO, ROJO), 0.0, 1.0)
    hb = min(2.6, H_ARCO)
    bloque(m, (0, 0.75, hb / 2), (6.6, 0.1, hb), COLOR, (0.72, 0.72, 0.74))
    for s, dib in ((-1, "campana"), (1, "gota")):
        pantalla(m, 1.7, 0.66, min(1.75, H_ARCO - 0.84), s * 1.05, 0.68, dib)
        zp = min(1.75, H_ARCO - 0.84) + 0.33  # the pipes from the screens' wall down to the dispensers
        nivelar(m, (0,), tubo, [Vector((s * 1.95, 0.66, zp)), Vector((s * 3.0, 0.66, zp)), Vector((s * 3.15, 0.66, zp - 0.15)), Vector((s * 3.15, 0.66, 1.55))], 0.07, ACERO, 6, False, ACERO_M)
        dispensador(m, s * 3.15, 0.2)
        armario(m, s * 4.1, 0.2, 1.0, 0.9, 0.6)  # (S07-A: a low counter either side, its urns on it)
        termo(m, s * 3.87, -0.25)
        termo(m, s * 4.33, -0.25, r=0.15, h=0.42)


def comedor(m):
    with m.con(P(90, RS - 1.75)):
        buffet(m)
    for a, r, R, n in ((132, 4.85, 1.15, 5), (48, 4.85, 1.15, 5), (180, 5.7, 1.5, 6), (0, 5.7, 1.5, 6), (229, 5.15, 1.15, 5), (311, 5.15, 1.15, 5), (270, 6.7, 1.45, 6)):
        mesa_redonda(m, polar(r, G(a)), R, n)
    for a, medio in ((143, 86.0), (42, 98.0), (216, 98.0), (324, 98.0)):
        sofa_curvo(m, a, medio=medio)  # (the first keeps clear of the school's door, at 120: what stands before a door is taken away whole)
    # by the windows: tables with their stools and planters of greens; the dispensers on B and D; bins by the door
    for a in (120, 60, 240, 300):
        with m.con(W(a)):
            mesa_larga(m, 1.3 if a in (120, 240) else -1.3, 1.6)
            jardinera(m, -1.2 if a in (120, 240) else 1.2, 1.5)
    # (Elevations B and D draw a table under every window; the plan and the iso views, the sofas and their planters
    # against those of 30, 150, 210 and 330: the floor follows the plan.)
    for a in (0, 180):
        with m.con(W(a)):
            dispensador(m, -0.46, h=1.8, w=0.85)  # (the plan and the iso views: a pair of them, broad, their glass lit)
            dispensador(m, 0.46, h=1.8, w=0.85)
            jardinera(m, -1.9, 1.4)
            jardinera(m, 1.9, 1.4)
    with m.con(W(270, 0.6)):  # (round 26, S07-A's elevation C) two bins to the door's left, two kiosks to its right; they were four plain cabinets
        for x in (-2.72, -2.23):  # (clear of the door by more than the hand that is swept before it, or they go)
            papelera(m, x)
        for x in (2.23, 2.72):
            quiosco(m, x)


PALIDO = (0.9, 0.91, 0.94)


def papelera(m, x, y=0.0, w=0.44, h=0.92):
    """A sorting bin: a pale body on its plinth, its lid, the slot's label aglow and a band of light on its front."""
    bloque(m, (x, y, 0.04), (w - 0.06, 0.4, 0.08), ACERO, ACERO_O)
    bloque(m, (x, y, 0.08 + (h - 0.08) / 2), (w, 0.46, h - 0.08), COLOR, PALIDO)
    bloque(m, (x, y, h + 0.03), (w + 0.04, 0.5, 0.06), ACERO, ACERO_C)
    bloque(m, (x, y - 0.235, h - 0.14), (w * 0.62, 0.012, 0.1), CIAN, (1, 1, 1))
    bloque(m, (x, y - 0.235, h * 0.42), (w * 0.5, 0.012, 0.06), CIAN, (1, 1, 1))


def quiosco(m, x, y=0.0, w=0.44, h=1.2):
    """A slim kiosk: a pale body on its plinth, its screen at the breast, a strip of light under it."""
    bloque(m, (x, y, 0.04), (w - 0.06, 0.36, 0.08), ACERO, ACERO_O)
    bloque(m, (x, y, 0.08 + (h - 0.08) / 2), (w, 0.42, h - 0.08), COLOR, PALIDO)
    bloque(m, (x, y - 0.215, h - 0.3), (w * 0.72, 0.012, 0.34), PANTALLA, (0, 0, 0))
    bloque(m, (x, y - 0.224, h - 0.24), (w * 0.2, 0.01, 0.16), CIAN, (1, 1, 1))
    bloque(m, (x, y - 0.224, h - 0.4), (w * 0.4, 0.01, 0.04), CIAN, (1, 1, 1))
    bloque(m, (x, y - 0.215, h * 0.4), (w * 0.5, 0.012, 0.06), CIAN, (1, 1, 1))


def mostrador(m, a, r=5.0, ancho=27.0, fondo_=1.4, cols=(ROJO, AMARILLO, ROJO)):
    """A curved display counter round the tree: produce under a glass canopy, a kiosk at its end."""
    isla(m, a, r, ancho, fondo_, tuple(("cubeta", -0.7 + 1.1 * i / max(1, len(cols) - 1), c) for i, c in enumerate(cols)) + (("monitor", 0.95),), redonda=True)  # (its ends eased: the iso views)
    r, fondo_ = isla_medidas(r, fondo_)
    sector(m, r - fondo_ / 2 + 0.1, r + fondo_ / 2 - 0.1, a - ancho * 0.85, a + ancho * 0.55, 1.5, 1.52, VITRINA, (1, 1, 1))
    for b in (a - ancho * 0.85, a - ancho * 0.15, a + ancho * 0.55):
        cilindro(m, polar(r + fondo_ / 2 - 0.12, G(b), 0.9), 0.03, 0.6, ACERO, ACERO_M, 6)


def terminal(m, x, y=0.0, w=0.52, z=0.97):
    """A screen on its pedestal, as S08's elevations draw them between the counters (and S09's, larger, by its drums):
    w its glass's width, z where its frame starts. (Round 25) its frame fat and pale, a line of text and bars of light
    that climb on it, a strip of light down the pedestal's waist: until then a thin steel frame and two dashes."""
    h = w * 0.76
    cilindro(m, (x, y, 0.0), 0.2 + w * 0.12, 0.07, ACERO, ACERO_O, 10)
    torno(m, (x, y, 0.07), [(0.12 + w * 0.1, 0.0), (0.1, 0.12), (0.085, z - 0.22), (0.16, z - 0.1), (0.0, z - 0.1)], 8, ACERO, (0.9, 0.92, 0.95))
    bloque(m, (x, y - 0.094, 0.19 + (z - 0.45) / 2), (0.045, 0.012, z - 0.5), CIAN, (1, 1, 1))
    zc = z + h / 2 + 0.08
    bloque(m, (x, y + 0.02, zc), (w + 0.16, 0.1, h + 0.16), ACERO, (0.9, 0.92, 0.95))
    bloque(m, (x, y - 0.035, zc), (w, 0.012, h), PANTALLA, (0, 0, 0))
    grafica(m, x, y - 0.035, zc, w, h)


def distribucion(m):
    for a in (90, 270):
        with m.con(W(a, 0.6)):
            terminal(m, -2.2)
            terminal(m, 2.2)
    # A: cabinets and a counter of produce; the door; a desk, a counter of greens and a rack
    with m.con(W(120)):
        armario(m, -2.2, 0.0, 0.9, 1.8)
        expositor_caja(m, -0.1, 3.0, (ROJO, ROJO, AMARILLO))
        terminal(m, 2.0)
    with m.con(W(60)):
        terminal(m, -2.2)
        expositor_caja(m, -0.2, 3.0, (ROJO, VERDE, VERDE))
        estante(m, 1.2, 1.6, 0.55, 3, "carton", 2.0)
    # B: counters between their kiosks; cabinets and a rack
    with m.con(W(30)):
        terminal(m, -2.4)
        expositor_caja(m, -1.0, 2.0, (ROJO, ROJO))
        expositor_caja(m, 1.2, 2.2, (ROJO, AMARILLO))
    with m.con(W(0)):
        terminal(m, -2.2)
        expositor_caja(m, -0.6, 2.2, (ROJO, ROJO))
        expositor_caja(m, 1.6, 2.0, (VERDE, VERDE))
    with m.con(W(330)):
        terminal(m, -2.2)
        armario(m, -1.0, 0.0, 0.9, 1.6)
        armario(m, 0.0, 0.0, 0.9, 1.6)
        estante(m, 1.5, 1.6, 0.55, 3, "carton", 1.5)
    # C: racks and a cold cabinet; the door; a cold cabinet and racks of crates
    with m.con(W(300)):
        estante(m, 1.4, 1.6, 0.55, 3, "carton", -1.7)
        estante(m, 1.4, 1.6, 0.55, 3, "carton", -0.2)
        nevera2(m, 1.8, 2.0, 0.8, 1.5)
    with m.con(W(240)):
        nevera2(m, 1.8, 2.0, 0.8, -1.5)
        estante(m, 1.4, 1.6, 0.55, 3, "doradas", 0.2)
        estante(m, 1.4, 1.6, 0.55, 3, "doradas", 1.7)
    # D: a rack, kiosks and counters all along
    with m.con(W(210)):
        estante(m, 1.2, 1.6, 0.55, 3, "doradas", -2.0)
        consola(m, -1.0, 0.0, 0.5)
        expositor_caja(m, 0.8, 2.6, (AMARILLO, AMARILLO))
    with m.con(W(180)):
        expositor_caja(m, -1.4, 2.3, (ROJO, ROJO))
        consola(m, 0.1, 0.0, 0.5)
        expositor_caja(m, 1.6, 2.2, (ROJO, AMARILLO))
    with m.con(W(150)):
        expositor_caja(m, -0.8, 2.6, (AMARILLO, AMARILLO))
        consola(m, 1.0, 0.0, 0.5)
        estante(m, 1.2, 1.6, 0.55, 3, "doradas", 2.0)
    mostrador(m, 135, 5.45, 26, 1.2, (AMARILLO, AMARILLO, ROJO))
    mostrador(m, 45, 5.45, 26, 1.2, (AMARILLO, ROJO, AMARILLO))
    mostrador(m, 225, 5.45, 26, 1.2, (ROJO, ROJO, ROJO))
    mostrador(m, 315, 5.45, 26, 1.2, (ROJO, AMARILLO, VERDE))


# ── S08-A «Invernadero complementario» ───────────────────────────────────────────────────────────────────────────────


def maceta(m, x, y=0.0, e=0.45):
    torno(m, (x, y, 0.0), [(0.22, 0.0), (0.32, 0.36), (0.34, 0.42), (0.28, 0.42), (0.0, 0.38)], 10, COLOR, TELA)
    bola(m, (x, y, 0.5), (0.3, 0.26), 7, 4, mat=COLOR, col=m.var((0.36, 0.66, 0.16), 0.1))
    mata(m, (x, y, 0.5), (e, e, e * 1.2), 9, e * 1.3)


def verdor(m, c, w, d, fresas=False):
    """Greens over a bed w by d centred on c (in the current frame), strawberries among them if fresas."""
    n = max(2, round(w / 0.42))
    for i in range(n):
        for j in range(max(1, round(d / 0.5))):
            e = m.rng.uniform(0.26, 0.36)
            p = (c[0] - w / 2 + w * (i + 0.5) / n, c[1] - d / 2 + d * (j + 0.5) / max(1, round(d / 0.5)), c[2])
            bola(m, (p[0], p[1], p[2] + 0.04), (0.27, 0.2), 6, 4, mat=COLOR, col=m.var((0.4, 0.7, 0.13), 0.12))
            mata(m, (p[0], p[1], p[2] + 0.12), (e, e, e * 0.9), 6, 0.42)
            if fresas and (i + j) % 2 == 0:
                bola(m, (p[0] + 0.1, p[1] - 0.12, p[2] + 0.16), (0.07, 0.07), 5, 3, mat=COLOR, col=(0.92, 0.12, 0.1))


def bancal(m, x, w=2.2, y=0.0, fresas=False, luz=True):
    """A grow bed by the wall: a steel trough of greens, a bar of grow light over it."""
    bloque(m, (x, y, 0.28), (w, 0.8, 0.56), ACERO, ACERO_M)
    bloque(m, (x, y, 0.57), (w + 0.06, 0.86, 0.06), ACERO, ACERO_C)
    bloque(m, (x, y, 0.61), (w - 0.1, 0.7, 0.02), COLOR, (0.25, 0.17, 0.1))
    raya(m, (x, y - 0.41, 0.25), w * 0.25)
    verdor(m, (x, y, 0.62), w - 0.3, 0.5, fresas)
    if luz and not CORTE:
        for s in (-1, 1):
            bloque(m, (x + s * (w / 2 - 0.05), y + 0.3, 1.25), (0.05, 0.05, 1.3), ACERO, ACERO_M)
        bloque(m, (x, y + 0.1, 1.9), (w, 0.5, 0.06), ACERO, ACERO_M)
        bloque(m, (x, y + 0.1, 1.86), (w * 0.8, 0.2, 0.02), CIAN, (1, 1, 1))


def cantero(m, a, r=5.6, ancho=32.0, fondo_=2.0, fresas=False):
    """A great curved bed round the tree."""
    r0, r1 = r - fondo_ / 2, r + fondo_ / 2
    sector(m, r0, r1, a - ancho, a + ancho, 0.0, 0.55, ACERO, ACERO_M)
    sector(m, r0 - 0.05, r1 + 0.05, a - ancho - 0.5, a + ancho + 0.5, 0.55, 0.63, ACERO, ACERO_C)
    sector(m, r0 + 0.12, r1 - 0.12, a - ancho + 1.2, a + ancho - 1.2, 0.63, 0.66, COLOR, (0.25, 0.17, 0.1))
    for i in range(3):
        b = a - ancho + 2 * ancho * (i + 0.5) / 3
        sector(m, r0 - 0.03, r0, b - 3, b + 3, 0.24, 0.3, CIAN, (1, 1, 1), 2)
    na = max(3, round(2 * G(ancho) * r / 0.62))  # (S08-A: great leaves, a few to a bed)
    for i in range(na):
        for j in range(2):
            e = m.rng.uniform(0.3, 0.4)  # (kept within the trough: the sheets show its pale rim all round)
            p = polar(r0 + 0.46 + (fondo_ - 0.92) * j, G(a - ancho + 2.2 + (2 * ancho - 4.4) * (i + 0.5) / na), 0.66)
            bola(m, p + Vector((0, 0, 0.06)), (0.4, 0.28), 6, 4, mat=COLOR, col=m.var((0.4, 0.7, 0.13), 0.12))
            mata(m, p + Vector((0, 0, 0.16)), (e, e, e), 6, 0.6)
            if fresas and j == 0 and i % 3 < 2:  # (round 32: the plan and the iso views, great tomatoes along the edge by the tree)
                for q in (-0.2, 0.18):
                    bola(m, p + Vector((q, 0.16 - q, 0.4)), (0.19, 0.18), 6, 4, mat=COLOR, col=(0.92, 0.14, 0.08))


def invernadero(m):
    with m.con(W(270, 0.6)):
        consola(m, -2.2, 0.0, 0.5, 1.25)
        consola(m, 2.2, 0.0, 0.5, 1.25)
    # A (the elevation rules; the plan's steel unit there is this desk seen from above): two tanks and two beds under
    # one light; a console, the desk under its great screen, a planter; a pot, the rack of seedlings, a pot
    with m.con(W(120)):
        deposito(m, -2.25, 0.0, 0.36, 1.7)
        deposito(m, -1.4, 0.0, 0.36, 1.7)
        bancal(m, 0.0, 1.7, 0.0, False)
        bancal(m, 1.8, 1.7, 0.0, True)
    with m.con(W(90)):
        consola(m, -2.2, 0.0, 0.6, 1.15)
        banco(m, 0.1, 3.0, ())  # (the elevation: nothing on it but its great screen, standing at its back)
        # (in the bench's own frame, its foot on the worktop: hung on the wall it floated 0.6 m behind the bench)
        pantalla(m, 2.6, 0.9, 0.98, 0.1, 0.3, "hoja")
        jardinera(m, 2.2, 0.9, 0.0, 0.7)
    with m.con(W(60)):
        maceta(m, -2.3)
        estante(m, 2.2, 1.6, 0.55, 3, "lechugas", 0.0)
        maceta(m, 2.2)
    # B: beds under their lights, a pot and a rack
    with m.con(W(30)):
        maceta(m, -2.3)
        bancal(m, 0.2, 3.8)
    with m.con(W(0)):
        bancal(m, 0.0, 4.4, 0.0, True)
    with m.con(W(330)):
        bancal(m, -1.1, 2.2)
        maceta(m, 0.5)
        estante(m, 1.2, 1.7, 0.55, 4, "plantas", 1.8)
    # C: pots and beds either side of the door
    for a in (300, 240):
        with m.con(W(a)):
            maceta(m, -2.3)
            bancal(m, 0.0, 3.2, 0.0, a == 240)
            maceta(m, 2.3)
    # D: racks of seedlings between pots; a cabinet and the feed tanks; a long bed under its light
    with m.con(W(210)):
        maceta(m, -2.4)
        estante(m, 1.5, 1.4, 0.55, 3, "plantas", -1.1)
        estante(m, 1.5, 1.4, 0.55, 3, "plantas", 0.6)
        maceta(m, 2.1)
    with m.con(W(180)):
        nevera2(m, 1.4, 1.5, 0.7, -1.2, 0.0, False)
        banco(m, 1.0, 1.8, (), cian=False)
        for i in range(3):
            deposito(m, 0.5 + 0.5 * i, 0.0, 0.18, 1.6, 0.9, True)
    with m.con(W(150)):
        bancal(m, 0.0, 4.4)
    for a, f0, f1 in ((135, False, True), (45, False, True), (225, True, True), (315, False, True)):  # two rows a quadrant
        # (the plan: the beds between 4.8 and 7.9 m from the middle. Until round 19 they reached 8.4 m and left less than a
        # body's width behind them: the aisle round the wall could not be walked)
        cantero(m, a, 5.45, 33, 1.4, f0)
        cantero(m, a, 7.0, 31, 1.4, f1)
    for j in range(12):  # (round 29: the elevations) and those that hang along each arch, over its glass
        if 30 * j in (0, 60, 90, 180, 270):
            continue
        for i in range(9):
            t = (i + m.rng.uniform(0.1, 0.9)) / 9
            a, z = arco_de(j, t)
            cae = m.rng.uniform(0.1, 0.35) + 0.7 * abs(2 * t - 1) ** 2 * m.rng.random()
            ramo(m, polar(RS - 0.45, G(a), z - cae), polar(1, G(a) + math.pi, 0.2), m.rng.uniform(0.4, 0.7), (0.7, 1.0, 0.45), HIEDRA, (0,))
    for k in range(12):  # the vines that climb every pillar
        a = G(15 + 30 * k)
        for i in range(9):
            b = a + math.pi + m.rng.uniform(-1.3, 1.3)
            z = m.rng.uniform(0.5, H_ARCO)
            ramo(m, polar(RS - 0.1, a, z) + polar(0.4 + 0.1 * max(0.0, z - 1.5), b), polar(1, b, 0.4), m.rng.uniform(0.6, 1.0), (0.7, 1.0, 0.45), HIEDRA, (0,))


# ── S03-C «Cocina profesional nocturna» ──────────────────────────────────────────────────────────────────────────────


def cocina(m):
    for j in range(12):  # a warm lamp at every arch's crown
        if not CORTE:
            lampara(m, polar(RS - 0.55, G(30 * j), H_ARCO + 0.25), 0.3)
    # A: the cooking line under its two hoods, racks of pots and jars beside
    with m.con(W(90)):
        # (elevation A: two ranges, their ovens aglow, a narrow unit between; stout pots on them; tall hoods on twin ducts)
        fogon(m, -1.4, 2.0)
        banco(m, 0.0, 0.8, ())
        fogon(m, 1.4, 2.0)
        for x, r in ((-2.0, 0.2), (-1.3, 0.17), (-0.8, 0.22), (0.8, 0.22), (1.35, 0.17), (1.95, 0.2)):
            olla(m, x, -0.5, 0.9, r)
        campana(m, 2.0, 1.3, 2.05, -1.4, -0.35, siempre=True, alto=0.62, cima=0.3, tubos=2)
        campana(m, 2.0, 1.3, 2.05, 1.4, -0.35, siempre=True, alto=0.62, cima=0.3, tubos=2)
    with m.con(W(120)):
        estante(m, 1.9, 1.7, 0.55, 4, ("ollas", "botes", "botes", "ollas"), 1.1, base=True)
        banco(m, -1.3, 1.3, (("olla", 0.0),))
    with m.con(W(60)):
        estante(m, 1.9, 1.7, 0.55, 4, ("botes", "botes", "ollas", "botes"), -1.1, base=True)
        banco(m, 1.3, 1.3, (("botes", 0.0),))
    # B: a rack; the wall of cold cabinets; the control desk and its units
    # (round 30: the doors to the rooms beside it stand at 0 and 180 degrees, and took away the two pieces each side is
    # known by, the wall of cold cabinets and the ovens: they stand now in the free bay next to it)
    with m.con(W(30)):
        nevera3(m, 3.6, 2.5, 0.85, 0.0)
    with m.con(W(330)):
        consola(m, -2.0)
        banco(m, -0.9, 1.1, (("monitor", 0.0),))
        armario(m, 0.3, 0.0, 0.9, 1.5)
        estante(m, 1.5, 1.7, 0.55, 4, "botes", 1.7, base=True)
    # C: the bench of machines; the door; the three sinks
    with m.con(W(300)):
        banco(m, -0.4, 3.4, (("analizador", -1.0), ("monitor", 0.1), ("analizador", 1.1)))
        estante(m, 1.0, 1.7, 0.55, 4, "botes", 2.0)
    with m.con(W(240)):
        estante(m, 1.0, 1.7, 0.55, 4, "botes", -2.0)
        banco(m, 0.4, 3.6, (("fregadero", -1.1), ("fregadero", 0.0), ("fregadero", 1.1)))
    # D: the two great ovens; the console, a glazed cabinet and a rack of jars
    with m.con(W(210)):
        horno(m, 1.8, 2.1, 0.85, -0.95, 0.0, 1)
        horno(m, 1.8, 2.1, 0.85, 0.95, 0.0, 1)
        for x in (-0.95, 0.95):  # the trays of loaves in sight behind their glass
            for k in range(4):
                z = 0.62 + 0.32 * k
                bloque(m, (x, -1.33, z), (1.24, 0.05, 0.03), ACERO, ACERO_O)
                for q in (-0.42, -0.14, 0.14, 0.42):
                    bola(m, (x + q, -1.35, z + 0.07), (0.12, 0.065), 6, 4, mat=COLOR, col=m.var((0.86, 0.5, 0.14), 0.1))
    with m.con(W(150)):
        consola(m, -1.9, 0.0, 0.7, 1.5)
        vitrina(m, 1.5, 1.6, 0.7, -0.6, 0.0, "panes")
        estante(m, 1.9, 1.7, 0.55, 4, "botes", 1.3, base=True)
    # the three curved islands round the great column, trimmed in gold
    # (the plan: a long one behind the column, 116 degrees of the ring, and two of 70 before it, 2.1 m deep, their ends
    # eased; trays of food along each)
    PALIDO, TOSTADO, PARDO = (1.0, 0.9, 0.6), (0.9, 0.5, 0.14), (0.55, 0.33, 0.16)
    isla(m, 90, 4.65, 52, 2.1, (("cubeta", -0.84, PALIDO), ("cubeta", -0.42, ROJO), ("cubeta", 0.0, AMARILLO), ("cubeta", 0.42, TOSTADO), ("cubeta", 0.84, PARDO)), oro=True, redonda=True, bandeja=1.2)
    isla(m, 222, 4.65, 29, 2.1, (("cubeta", -0.85, AMARILLO), ("cubeta", 0.0, TOSTADO), ("cubeta", 0.85, VERDE)), oro=True, redonda=True, bandeja=1.2)
    isla(m, 318, 4.65, 29, 2.1, (("cubeta", -0.85, PARDO), ("cubeta", 0.0, PALIDO), ("cubeta", 0.85, ROJO)), oro=True, redonda=True, bandeja=1.2)


# ── The rooms ────────────────────────────────────────────────────────────────────────────────────────────────────────

# For each: its sheet, the builder of its furniture, where its sides A to D are (the plan angle at each elevation's
# middle), its doors, its solid bays, and each panel's box in the sheet (pixels). rmin: how near the middle an elevation
# still draws (a number, or by the angle from its middle).
SALAS = {
    "escuela": dict(nombre="Escuela gastronómica", lamina=("S04", "S04-A_Escuela_gastronomica.png"), hacer=escuela, sitio=(-30, -8, 26.0), lados=dict(A=270, B=90, C=180, D=0), puertas={270: "oro"},
                    ciegos={60: CREMA, 90: CREMA, 120: CREMA},
                    cajas=dict(planta=(10, 10, 555, 560), A=(605, 8, 1530, 135), B=(605, 145, 1530, 272), C=(605, 283, 1530, 410), D=(605, 421, 1530, 553), iso1=(5, 568, 472, 828),
                               iso2=(480, 568, 920, 828), techo=(928, 568, 1226, 828), suelo=(1232, 568, 1530, 828)), iso=(270, 250), rmin=dict(B=lambda d: 6.0 if abs(d) < 24 else 8.2)),
    "preparacion": dict(nombre="Preparación", lamina=("S04", "S04-B_Preparacion.png"), hacer=preparacion, sitio=(30, -8, 26.0), lados=dict(A=270, B=90, C=180, D=0), puertas={270: "oro"}, techo="radios",
                        cajas=dict(planta=(10, 5, 555, 515), A=(607, 5, 1530, 122), B=(607, 130, 1530, 247), C=(607, 255, 1530, 372), D=(607, 380, 1530, 503), iso1=(5, 522, 488, 755),
                                   iso2=(494, 522, 970, 755), techo=(976, 522, 1250, 755), suelo=(1257, 522, 1530, 755)), iso=(270, 255)),
    "procesamiento": dict(nombre="Procesamiento", lamina=("S05", "S05-A_Procesamiento.png"), hacer=procesamiento, sitio=(-20, 12.5, 26.0), lados=dict(A=90, B=0, C=270, D=180), puertas={90: "oro", 270: "oro"}, techo="radios", grados=150,
                          cajas=dict(planta=(30, 5, 515, 495), A=(570, 8, 1530, 113), B=(570, 123, 1530, 225), C=(570, 235, 1530, 338), D=(570, 348, 1530, 460), iso1=(5, 503, 495, 770),
                                     iso2=(502, 503, 985, 770), techo=(992, 503, 1260, 770), suelo=(1268, 503, 1530, 770)), iso=(270, 100), rmin=dict(A=lambda d: 5.6 if abs(d) < 28 else 7.9, C=lambda d: 7.0 if abs(d) < 55 else 7.9)),
    "laboratorio": dict(nombre="Laboratorio nutricional", lamina=("S05", "S05-B_Laboratorio_nutricional.png"), hacer=laboratorio, sitio=(-20, -3.9, 31.5), lados=dict(A=90, B=0, C=270, D=180), techo="radios", grados=106, altos=BAJOS,
                        cajas=dict(planta=(30, 35, 530, 500), A=(590, 8, 1530, 120), B=(590, 130, 1530, 243), C=(590, 253, 1530, 370), D=(590, 380, 1530, 498), iso1=(5, 510, 468, 765),
                                   iso2=(474, 510, 940, 765), suelo=(947, 510, 1232, 765), techo=(1240, 510, 1530, 765)), iso=(270, 290)),
    "camara": dict(nombre="Cámara frigorífica", lamina=("S06", "S06-A_Camara_frigorifica.png"), hacer=camara, copos=True, sitio=(20, -3.9, 31.5), lados=dict(A=90, B=0, C=270, D=180), ciego=GRIS_PANEL, techo="frio", grados=106, altos=BAJOS,
                   cajas=dict(planta=(30, 5, 530, 505), A=(588, 8, 1530, 120), B=(588, 130, 1530, 246), C=(588, 256, 1530, 372), D=(588, 380, 1530, 497), iso1=(5, 518, 466, 795),
                              iso2=(474, 518, 935, 795), techo=(943, 518, 1232, 795), suelo=(1240, 518, 1530, 795)), iso=(270, 285)),
    "conservacion": dict(nombre="Conservación", lamina=("S06", "S06-B_Conservacion.png"), hacer=conservacion, zocalo=(0.74, 0.75, 0.79), sitio=(20, 12.5, 26.0), lados=dict(A=90, B=0, C=270, D=180), techo="cian", grados=134, altos=BAJOS,
                         cajas=dict(planta=(40, 5, 455, 435), A=(508, 8, 1530, 97), B=(508, 110, 1530, 207), C=(508, 217, 1530, 315), D=(508, 325, 1530, 430), iso1=(5, 445, 455, 710),
                                    iso2=(463, 445, 922, 710), techo=(930, 445, 1235, 710), suelo=(1243, 445, 1530, 710)), iso=(270, 100)),
    "almacen": dict(nombre="Almacén general", lamina=("S06", "S06-C_Almacen_general.png"), hacer=almacen, zocalo=(0.74, 0.75, 0.79), sitio=(0, 25, 16.6), lados=dict(A=90, B=0, C=270, D=180), techo="cian", grados=130,
                    cajas=dict(planta=(30, 45, 470, 475), A=(557, 8, 1530, 112), B=(557, 122, 1530, 225), C=(557, 236, 1530, 342), D=(557, 352, 1530, 460), iso1=(5, 485, 472, 755),
                               iso2=(480, 485, 950, 755), techo=(958, 485, 1242, 755), suelo=(1250, 485, 1530, 755)), iso=(270, 290)),
    "comedor": dict(nombre="Comedor comunitario multiespecie", lamina=("S07", "S07-A_Comedor_multiespecie.png"), hacer=comedor, sitio=(-30, -8, 16.6), sep=0.0, lados=dict(A=90, B=0, C=270, D=180), ciegos={90: CREMA}, techo="cian", techo_col=(0.83, 0.72, 0.69), grados=112, altos=BAJOS,
                    cajas=dict(planta=(30, 40, 505, 490), A=(570, 8, 1530, 117), B=(570, 127, 1530, 235), C=(570, 245, 1530, 357), D=(570, 368, 1530, 487), iso1=(5, 498, 473, 768),
                               iso2=(482, 498, 962, 768), techo=(970, 498, 1256, 768), suelo=(1264, 498, 1530, 768)), iso=(270, 110), rmin=dict(A=lambda d: 8.6 if abs(d) < 24 else 9.75, B=9.75, C=9.75, D=9.75)),
    "distribucion": dict(nombre="Distribución alimentaria", lamina=("S07", "S07-B_Distribucion.png"), hacer=distribucion, zocalo=(0.74, 0.75, 0.79), sitio=(30, -8, 16.6), lados=dict(A=90, B=0, C=270, D=180), puertas={90: "acero", 270: "acero"}, techo="cian", techo_col=(0.8, 0.76, 0.8), grados=120, altos=BAJOS,
                         cajas=dict(planta=(35, 35, 495, 465), A=(577, 8, 1530, 108), B=(577, 118, 1530, 222), C=(577, 232, 1530, 335), D=(577, 345, 1530, 450), iso1=(5, 475, 468, 753),
                                    iso2=(476, 475, 915, 753), techo=(922, 475, 1225, 753), suelo=(1232, 475, 1530, 753)), iso=(270, 250)),
    "invernadero": dict(nombre="Invernadero complementario", lamina=("S08", "S08-A_Invernadero.png"), hacer=invernadero, sitio=(0, 25, 36.5), lados=dict(A=90, B=0, C=270, D=180), techo="cupula", grados=115, altos=BAJOS,
                        cajas=dict(planta=(40, 35, 460, 465), A=(562, 8, 1530, 115), B=(562, 125, 1530, 230), C=(562, 240, 1530, 347), D=(562, 357, 1530, 465), iso1=(5, 478, 405, 720),
                                   iso2=(412, 478, 808, 720), cupula=(815, 478, 1097, 685), techo=(1104, 478, 1318, 685), suelo=(1325, 478, 1530, 685)), iso=(270, 250)),
    "cocina": dict(nombre="Cocina profesional nocturna", lamina=("S03", "S03-C_Cocina_nocturna.png"), hacer=cocina, sitio=(0, 25, 26.0), lados=dict(A=90, B=0, C=270, D=180), noche=True, gris=True, seta=True, zocalo=(0.42, 0.26, 0.13), ciegos={j: (0.42, 0.26, 0.13) for j in (0, 60, 120, 180, 270)}, grados=66, altos=(2.0, 3.9, 4.6, 7.2), iso_fondo=True, iso_el=20, iso_z=2.9, ancho=dict(iso1=23.8, iso2=23.8),
                   cajas=dict(planta=(950, 8, 1375, 383), A=(8, 398, 508, 552), B=(518, 398, 1008, 552), C=(8, 562, 508, 725), D=(518, 562, 1008, 725), iso1=(1018, 395, 1380, 565),
                              iso2=(1018, 570, 1380, 735)), iso=(270, 90)),
}


# ── Room to walk (Berón 2026-12-25: «debería ser posible que 3 personas puedan pasar juntas por entre los muebles de la
# sala y también por las puertas»; «en los puntos para pasar a otras salas…»). The sheets draw each room 22.6 m across with
# aisles of 2 m between deep furniture: three abreast (a body 2 m across) do not pass. So the game's room is the sheet's
# made HOLGURA times as wide: its shell grows (the bays, the doors and the tree with it), and its furniture keeps its
# size and stands that much further apart (the project's «Separación»: reglas.md §2.4, §2.5, §2.9). And each room has
# doors to its neighbours: by its own tree (up and down) and along its level. What stands before a door is taken away.
HOLGURA = 1.3
# (the cold room and the greenhouse: their long chests and beds stand as spokes, and need more)
# (and the dining hall: its ring of tables, with their chairs, stands close round the tree)
HOLGURAS = {"camara": 1.45, "invernadero": 1.45, "comedor": 1.45}
# room: {bay angle: the room that door leads to}. 270 is always the way out. 120: up its tree; 60: down; 0, 180: its level.
PASOS = {
    "comedor": {0: "distribucion", 120: "escuela"},
    "distribucion": {180: "comedor", 90: "preparacion"},
    "almacen": {120: "cocina"},
    "escuela": {60: "comedor", 120: "laboratorio", 0: "procesamiento"},
    "preparacion": {60: "distribucion", 120: "camara", 180: "conservacion"},
    "cocina": {60: "almacen", 120: "invernadero", 180: "procesamiento", 0: "conservacion"},
    "procesamiento": {180: "escuela", 90: "cocina"},
    "conservacion": {0: "preparacion", 180: "cocina"},
    "laboratorio": {60: "escuela", 0: "camara"},
    "camara": {60: "preparacion", 180: "laboratorio"},
    "invernadero": {60: "cocina"},
}
PASO_DENTRO = 2.2  # a door's spot, this far in from the wall (clear of its frame by a body 2 m across)
_AG = dict(on=False, grupo=0, pieza=0, dg=0, dp=0, trozos=[], ejes={})  # the furniture as it is built: its groups and pieces


class _ConG:
    """Malla.con, noting the furniture's groups: a block opened at a room's top level is one (a bay's row, a station)."""

    def __init__(self, m, c):
        self.m, self.c = m, c

    def __enter__(self):
        r = self.c.__enter__()
        if _AG["on"]:
            if _AG["dg"] == 0:
                _AG["grupo"] += 1
                o = self.m.M.translation
                _AG["ejes"][_AG["grupo"]] = (o.x, o.y)
            _AG["dg"] += 1
        return r

    def __exit__(self, *a):
        if _AG["on"]:
            _AG["dg"] -= 1
        return self.c.__exit__(*a)


_con0, _add0 = Malla.con, Malla.add


def _con(self, M):
    return _ConG(self, _con0(self, M))


def _add(self, vs, fs, *a, **k):
    v0, f0 = len(self.v), len(self.f)
    r = _add0(self, vs, fs, *a, **k)
    if _AG["on"]:
        if _AG["dg"] == 0:
            _AG["grupo"] += 1
        if _AG["dp"] == 0:
            _AG["pieza"] += 1
        _AG["trozos"].append((v0, len(self.v), f0, len(self.f), _AG["grupo"], _AG["pieza"]))
    return r


Malla.con, Malla.add = _con, _add


def _pieza(f):
    """A furniture builder, noting what it makes: called at a room's top level it is a group and a piece of its own;
    inside a bay's block, a piece of that row."""

    def g(m, *a, **k):
        if not _AG["on"] or not isinstance(m, Malla):
            return f(m, *a, **k)
        if _AG["dg"] == 0:
            _AG["grupo"] += 1
        if _AG["dp"] == 0:
            _AG["pieza"] += 1
        _AG["dg"] += 1
        _AG["dp"] += 1
        try:
            return f(m, *a, **k)
        finally:
            _AG["dg"] -= 1
            _AG["dp"] -= 1

    g.__name__ = f.__name__
    return g


def puertas_de(sala):
    """A room's doors: its sheet's, and one of the same kind to each neighbour."""
    S = SALAS[sala]
    p = dict(S.get("puertas", {270: "acero"}))
    for a in PASOS.get(sala, {}):
        p.setdefault(a, p.get(270, "acero"))
    return p


def racimos(m, tz, hueco=0.15, aparte=None):
    """A group's furniture that stands apart: its bits (each a run of vertices) joined when their plans overlap or come
    within `hueco` of each other. A table with its stools and chairs is one; two tables, two. aparte(xs, ys): a bit it
    holds true of goes alone and joins nothing (a rail round the tree: its box covers the middle, and would gather into
    its cluster everything that stands inside it, to grow with the shell; the reviewer of round 33 saw it coming)."""
    cajas, solos = [], []
    for v0, v1 in tz:
        if v1 > v0:
            xs, ys = [m.v[i].x for i in range(v0, v1)], [m.v[i].y for i in range(v0, v1)]
            if aparte and aparte(xs, ys):
                solos.append([(v0, v1)])
                continue
            cajas.append((min(xs) - hueco, min(ys) - hueco, max(xs) + hueco, max(ys) + hueco, v0, v1))
    padre = list(range(len(cajas)))

    def raiz(a):
        while padre[a] != a:
            padre[a] = padre[padre[a]]
            a = padre[a]
        return a

    for a in range(len(cajas)):
        for b in range(a):
            if cajas[a][0] < cajas[b][2] and cajas[b][0] < cajas[a][2] and cajas[a][1] < cajas[b][3] and cajas[b][1] < cajas[a][3]:
                padre[raiz(a)] = raiz(b)
    juntos = {}
    for a, c in enumerate(cajas):
        juntos.setdefault(raiz(a), []).append((c[4], c[5]))
    return solos + list(juntos.values())


ISLA = {"preparacion": 0.3, "comedor": 0.0, "conservacion": 1.15, "almacen": 1.0, "procesamiento": 1.0, "invernadero": 0.7, "distribucion": 0.75, "camara": 0.5}  # how much of its room's widening each room's islands take, where 0.75 would leave no way round them


def holgar(m, sala, nv0, K):
    """The furniture just built (the vertices from nv0 on; before them, the shell): what stands before a door goes, and
    with K the shell grows K times across while each group of furniture keeps its size and moves out: a row against the
    wall stays as near it, the rest K times as far from the middle."""
    trozos, ejes = _AG["trozos"], _AG["ejes"]
    ver = os.environ.get("HOLGAR_VER")  # to check: which bits of furniture end larger than they were built
    diag = lambda v0, v1: math.hypot(max(m.v[i].x for i in range(v0, v1)) - min(m.v[i].x for i in range(v0, v1)), max(m.v[i].y for i in range(v0, v1)) - min(m.v[i].y for i in range(v0, v1)))
    antes = [diag(q[0], q[1]) if q[1] > q[0] else 0.0 for q in trozos] if ver else []
    en_lamina = [(v.x, v.y) for v in m.v]  # where everything stands in the sheet's room, before any of it moves
    if K != 1:
        grupos = {}
        for v0, v1, f0, f1, g, p in trozos:
            grupos.setdefault(g, []).append((v0, v1))
        # (The reviewer of round 26) a steel door keeps the sheet's size and goes out with its wall, as a row of furniture
        # does: grown with the shell, in the widest rooms it stood 4.4 m across and under two high.
        centro = range(*getattr(m, "centro", (0, 0)))
        suya = {i: a for v0, v1, a in getattr(m, "aceros", ()) for i in range(v0, min(v1, nv0))}
        for i in range(nv0):
            if i in suya:
                m.v[i] = m.v[i] + Vector((math.cos(G(suya[i])) * (K - 1) * RS, math.sin(G(suya[i])) * (K - 1) * RS, 0))
            elif i in centro:  # (round 29) the tree keeps the sheet's girth up to the arches; only its crown follows the ceiling out
                k_ = 1 + (K - 1) * min(1.0, max(0.0, (m.v[i].z - H_ARCO) / max(0.1, H_TECHO - H_ARCO)))
                m.v[i] = Vector((m.v[i].x * k_, m.v[i].y * k_, m.v[i].z))
            else:
                m.v[i] = Vector((m.v[i].x * K, m.v[i].y * K, m.v[i].z))
        rodea = lambda xs, ys: min(xs) < -0.5 and max(xs) > 0.5 and min(ys) < -0.5 and max(ys) > 0.5
        # A group laid all round the tree in one go (the dining hall's tables, a ring of beds): each thing of it that
        # stands apart is moved on its own, or the whole ring would grow with the shell, its tables half as large again
        # (the sixteenth batch's did). One thing that itself rings the tree (a round rail) does grow with the shell.
        sueltos = []
        for g, tz in grupos.items():
            idx = [i for v0, v1 in tz for i in range(v0, v1)]
            if idx and rodea([m.v[i].x for i in idx], [m.v[i].y for i in idx]):
                partes = racimos(m, tz, aparte=rodea)
                if os.environ.get("HOLGAR_VER"):
                    print("RODEA", sala, "grupo", g, "partes", len(partes), flush=True)
                sueltos += [(None, p) for p in partes]
            else:
                sueltos.append((g, tz))
        for g, tz in sueltos:
            idx = [i for v0, v1 in tz for i in range(v0, v1)]
            if not idx:
                continue
            xs, ys = [m.v[i].x for i in idx], [m.v[i].y for i in idx]
            if max(math.hypot(x, y) for x, y in zip(xs, ys)) < 3.6:  # what hugs the tree's planter (its guard rail) stays with it
                continue
            if rodea(xs, ys):  # one thing that rings the middle: it grows with the shell
                for i in idx:
                    m.v[i] = Vector((m.v[i].x * K, m.v[i].y * K, m.v[i].z))
                continue
            cx, cy = ejes.get(g, ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2))
            if math.hypot(cx, cy) < 1.0:
                cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
            d = math.hypot(cx, cy) or 1.0
            lejos = max(math.hypot(x, y) for x, y in zip(xs, ys))
            paso = (K - 1) * (RS if lejos > RS - 1.9 else d)
            dv = Vector((cx / d * paso, cy / d * paso, 0))
            # (Round 32) an island out on the floor grows in plan with its room (not in height: a counter stays a counter), or
            # the widened floor reads empty beside the sheets' plans, where the islands fill the ring round the tree.
            crece = 1.0 if lejos > RS - 1.9 else 1 + (K - 1) * ISLA.get(sala, 0.75)
            ox, oy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
            for i in idx:
                v = m.v[i]
                m.v[i] = Vector((ox + (v.x - ox) * crece, oy + (v.y - oy) * crece, v.z)) + dv
    if ver:
        crecen = [(q[4], round(a, 2), round(diag(q[0], q[1]), 2)) for q, a in zip(trozos, antes) if a > 0.05 and diag(q[0], q[1]) > a * 1.02]
        print("CRECEN", sala, len(crecen), "de", len(trozos), "grupos", sorted({c[0] for c in crecen}), crecen[:6], flush=True)
    # What stands before a door, where it now is (the sixteenth batch's first try looked before moving the furniture: the
    # cold room lost its evaporator, a bay away from a door).
    fuera = set()
    # Half a door: in the sheet's room, and in this one (a gold door grows with the shell, its arch its bay's own; a steel
    # portal keeps its size). What is swept before it is that and a hand more.
    propia_de = lambda tipo: (XF_ACERO + 0.13) if tipo == "acero" else 1.72
    media_de = lambda tipo: propia_de(tipo) * (1 if tipo == "acero" else K)
    piezas = {}
    for v0, v1, f0, f1, g, p in trozos:
        piezas.setdefault(p, []).append((v0, v1, f0, f1))
    indices = {p: [i for v0, v1, _, _ in tz for i in range(v0, v1)] for p, tz in piezas.items()}
    indices = {p: ix for p, ix in indices.items() if ix}
    # (Round 26) What flanks a door steps aside instead of going: a slim thing (a kiosk, a bin, a screen on its stand)
    # that the sheet stands beside the door, not before it, is slid along the wall until it clears the swept width, one
    # after another on each side, if the bay has the room and nothing stands there. Until then the widened rooms lost
    # every one of them: a wall's row moves straight out with the shell, a gold door grows with it and overtakes them.
    # (The reviewer of that round) beside or before is told where the sheet stands it, not where it ends; everything
    # before any door goes first, and only then are the slim ones slid; one is in another's way only if they meet in
    # height too; and a place another door sweeps is no place.
    caja_de = lambda ix: (min(m.v[i].x for i in ix), min(m.v[i].y for i in ix), max(m.v[i].x for i in ix), max(m.v[i].y for i in ix), min(m.v[i].z for i in ix), max(m.v[i].z for i in ix))
    cajas = {p: caja_de(ix) for p, ix in indices.items()}
    puertas = [(a, tipo, math.cos(G(a)), math.sin(G(a))) for a, tipo in puertas_de(sala).items()]

    def barre(c, s, medio, pts):
        """Whether the door that looks along (c, s) sweeps what has these points (x, y)."""
        ro = [x * c + y * s for x, y in pts]
        ta = [-x * s + y * c for x, y in pts]
        return (min(ro) + max(ro)) / 2 > RS * K - 3.0 and min(ta) < medio and max(ta) > -medio

    delante = []  # what stood before a door: each thing with its pieces
    finas = []  # (the door, its side, the slim thing's pieces, its edge on the door's side, its width, its reach from the middle)
    for a, tipo, c, s in puertas:
        medio, propia = media_de(tipo) + 0.3, propia_de(tipo)
        cerca = []  # what stands by this door's wall, before it or to its sides: (piece, its reach from the middle, along the wall)
        for p, ix in indices.items():
            ro = [m.v[i].x * c + m.v[i].y * s for i in ix]
            ta = [-m.v[i].x * s + m.v[i].y * c for i in ix]
            if (min(ro) + max(ro)) / 2 > RS * K - 3.0 and min(ta) < medio + 1.5 and max(ta) > -medio - 1.5:
                cerca.append((p, min(ro), max(ro), min(ta), max(ta)))
        # The things there, each with whatever touches it (a pot and its plant, a bowl on its counter: they stay together).
        padre = list(range(len(cerca)))

        def raiz(i):
            while padre[i] != i:
                padre[i] = padre[padre[i]]
                i = padre[i]
            return i

        for i, A in enumerate(cerca):
            for j in range(i):
                B = cerca[j]
                if A[3] < B[4] + 0.02 and B[3] < A[4] + 0.02 and A[1] < B[2] + 0.02 and B[1] < A[2] + 0.02:
                    padre[raiz(i)] = raiz(j)
        juntas = {}
        for i, q in enumerate(cerca):
            juntas.setdefault(raiz(i), []).append(q)
        for qs in juntas.values():
            r0, r1, t0, t1 = min(q[1] for q in qs), max(q[2] for q in qs), min(q[3] for q in qs), max(q[4] for q in qs)
            ta0 = [-en_lamina[i][0] * s + en_lamina[i][1] * c for q in qs for i in indices[q[0]]]  # along the wall, in the sheet's room
            lado = 1 if min(ta0) + max(ta0) > 0 else -1
            if K != 1 and t1 - t0 <= 1.0 and (min(ta0) if lado > 0 else -max(ta0)) >= propia:  # slim, and beside the door as the sheet has it
                finas.append((a, tipo, c, s, lado, {q[0] for q in qs}, t0 if lado > 0 else -t1, t1 - t0, r0, r1))
            else:
                fuera |= {p for p, _, _, u0, u1 in qs if u0 < medio and u1 > -medio}
                if fuera & {q[0] for q in qs}:
                    delante.append({q[0] for q in qs})
    corridas = 0
    esperan = {p for q in finas for p in q[5]} - fuera  # the slim ones not yet looked at: one that slides may push them on
    libre = {}  # where a slim one may start, by door and side: beside the portal
    movidas = set()
    for a, tipo, c, s, lado, suyas, dentro, ancho, r0, r1 in sorted(finas, key=lambda q: q[6]):
        esperan -= suyas
        if suyas & fuera:  # a part of it stood before another door
            fuera |= suyas
            continue
        if suyas & movidas:  # (the reviewer of round 27) slid already for another door: what was measured of it here is stale
            if ver:
                print("  YA CORRIDA", sala, a, flush=True)
            continue
        desde = libre.get((a, lado), media_de(tipo) + 0.1)
        if dentro >= desde:  # clear as it stands
            continue
        paso_, fin = desde - dentro, desde + ancho
        dx, dy = -s * paso_ * lado, c * paso_ * lado
        nuevas = {p: (cajas[p][0] + dx, cajas[p][1] + dy, cajas[p][2] + dx, cajas[p][3] + dy, cajas[p][4], cajas[p][5]) for p in suyas}
        topa = any(q not in suyas and q not in fuera and q not in esperan and n[0] < b[2] and b[0] < n[2] and n[1] < b[3] and b[1] < n[3] and n[4] < b[5] and b[4] < n[5] for n in nuevas.values() for q, b in cajas.items())
        otra = any(a2 != a and barre(c2, s2, media_de(t2) + 0.3, [(m.v[i].x + dx, m.v[i].y + dy) for p in suyas for i in indices[p]]) for a2, t2, c2, s2 in puertas)
        if topa or otra or fin > r0 * math.tan(G(15)) - (0.6 * K if r1 > (RS - 0.65) * K else 0.0):  # something stands there; or another door sweeps it; or out of its bay, or into the pillar's foot if it stands that near the wall
            fuera |= suyas
            if ver:
                print("  TOPA" if topa else "  OTRA PUERTA" if otra else "  SIN SITIO", sala, a, round(dentro * lado, 2), round(ancho, 2), flush=True)
            continue
        for p in suyas:
            for i in indices[p]:
                m.v[i] = m.v[i] + Vector((dx, dy, 0))
        cajas.update(nuevas)
        movidas |= suyas
        libre[(a, lado)] = fin + 0.03
        corridas += 1
    # (Round 32) What stood before a door, sooner than lose it, goes round along the wall to the nearest bay with room for it.
    def polar_de(ix):
        """Its reach from the middle, its span round it about its own bearing, its heights."""
        x, y = sum(m.v[i].x for i in ix) / len(ix), sum(m.v[i].y for i in ix) / len(ix)
        th = math.atan2(y, x)
        rs, ts, zs = [math.hypot(m.v[i].x, m.v[i].y) for i in ix], [math.remainder(math.atan2(m.v[i].y, m.v[i].x) - th, TAU) for i in ix], [m.v[i].z for i in ix]
        return min(rs), max(rs), th + min(ts), th + max(ts), min(zs), max(zs)

    if K != 1:
        otras = {p: polar_de(ix) for p, ix in indices.items() if p not in fuera}
        for suyas in sorted(delante, key=lambda q: -sum(len(indices[p]) for p in q)):
            if not suyas <= set(indices) or not suyas & fuera or suyas & movidas:
                continue
            ix = [i for p in suyas for i in indices[p]]
            r0, r1, t0, t1, z0, z1 = polar_de(ix)
            if t1 - t0 > G(27) or r0 < 3.6:
                continue
            for paso_ in (g_ * u for g_ in range(3, 61, 3) for u in (1, -1)):
                d = G(paso_)
                a0, a1 = t0 + d - 0.012, t1 + d + 0.012
                if r1 > (RS - 0.65) * K:  # clear of the pillars' feet, which stand between the bays
                    pie, bahia = 0.6 / RS, round(math.degrees((a0 + a1) / 2) / 30)
                    if a0 < G(30 * bahia - 15) + pie or a1 > G(30 * bahia + 15) - pie:
                        continue
                if any(z0 < b[5] and b[4] < z1 and r0 < b[1] + 0.05 and b[0] < r1 + 0.05 and abs(math.remainder((a0 + a1 - b[2] - b[3]) / 2, TAU)) < (a1 - a0 + b[3] - b[2]) / 2 for q, b in otras.items() if q not in suyas):
                    continue
                cd, sd = math.cos(d), math.sin(d)
                pts = [(m.v[i].x * cd - m.v[i].y * sd, m.v[i].x * sd + m.v[i].y * cd) for i in ix]
                if any(barre(c2, s2, media_de(t2) + (1.3 if sala == "procesamiento" else 0.6), pts) for _, t2, c2, s2 in puertas):  # (procesamiento: its washing station stands out before the school's door, and three abreast go round it)
                    continue
                for i, (x, y) in zip(ix, pts):
                    m.v[i] = Vector((x, y, m.v[i].z))
                fuera -= suyas
                otras.update({p: polar_de(indices[p]) for p in suyas})
                if ver:
                    print("  SALVADO", sala, "de", round(math.degrees((t0 + t1) / 2)), "a", paso_, "grados; ancho", round((t1 - t0) * r1, 2), flush=True)
                break
            else:
                if ver:
                    print("  SIN HUECO", sala, "en", round(math.degrees((t0 + t1) / 2)), "ancho", round((t1 - t0) * r1, 2), "alto", round(z1 - z0, 2), flush=True)
    if ver and corridas:
        print("CORRIDAS", sala, corridas, flush=True)
    if fuera:
        quita = set()
        for v0, v1, f0, f1, g, p in trozos:
            if p in fuera:
                quita.update(range(f0, f1))
        queda = [i for i in range(len(m.f)) if i not in quita]
        usados = sorted({q for i in queda for q in m.f[i]})
        nuevo = {q: n for n, q in enumerate(usados)}
        for campo in ("mat", "col", "uv", "liso", "fija", "nivel"):
            setattr(m, campo, [getattr(m, campo)[i] for i in queda])
        m.f = [[nuevo[q] for q in m.f[i]] for i in queda]
        m.v = [m.v[q] for q in usados]
    return len(fuera)


def construir(sala, modo="entera", alto=None, holgura=None):
    """holgura: how many times as wide as its sheet (None: the game's, HOLGURA or the room's own; an elevation, 1)."""
    global CORTE
    S = SALAS[sala]
    m = Malla("sab-006-" + sala, 11 + list(SALAS).index(sala))
    CORTE = modo == "corte"
    globals().update(zip(("Z_FUSTE", "H_ARCO", "H_VIGA", "H_TECHO"), S.get("altos", ALTOS)), SEP=S.get("sep", 0.7), DORADO=bool(S.get("seta")))
    cascara(m, dict(S, puertas=puertas_de(sala)), modo, alto)
    K = holgura_de(sala) if holgura is None else holgura
    if modo in ("entera", "muros", "corte"):
        nv0 = len(m.v)
        _AG.update(on=True, grupo=0, pieza=0, dg=0, dp=0, trozos=[], ejes={})
        try:
            S["hacer"](m)
        finally:
            _AG["on"] = False
        holgar(m, sala, nv0, 1 if modo == "muros" else K)
    elif K != 1 and modo == "entera":
        m.v = [Vector((v.x * K, v.y * K, v.z)) for v in m.v]
    CORTE = False
    return m


def holgura_de(sala):
    return SALAS[sala].get("holgura", HOLGURAS.get(sala, HOLGURA))


def desenrollar(m, a0, rmin=8.0, medio=58.0):
    """The wall round the plan angle a0 laid flat, as the sheets' elevations draw it: x along it (to the right as seen
    from the room's middle), y the distance from the middle. Only what stands against it (further than rmin, a number or
    a function of the angle from a0). What stands at the wall keeps its angle (so it sits right between the pillars);
    what stands nearer the middle keeps its true width, as the sheets draw the stations before a wall."""
    n = Malla(m.nombre + "-alzado")
    cerca = rmin if callable(rmin) else (lambda d: rmin)
    pol = [(math.hypot(v.x, v.y), (math.degrees(math.atan2(v.y, v.x)) - a0 + 180) % 360 - 180) for v in m.v]
    k = lambda r: RS * (r / RS + (1 - r / RS) * min(1.0, max(0.0, (r - 7.9) / 0.6)))
    n.v = [Vector((-G(d) * k(r), r, v.z)) for (r, d), v in zip(pol, m.v)]
    for i, f in enumerate(m.f):
        ds = [pol[q][1] for q in f]
        if all(pol[q][0] > cerca(pol[q][1]) for q in f) and max(abs(d) for d in ds) < medio + 14 and max(ds) - min(ds) < 90:
            n.f.append(f)
            for campo in ("mat", "col", "uv", "liso", "fija", "nivel"):
                getattr(n, campo).append(getattr(m, campo)[i])
    w = G(medio + 16) * RS
    n.add([(-w, RS + 2.5, -1), (w, RS + 2.5, -1), (w, RS + 2.5, 8), (-w, RS + 2.5, 8)], [(0, 1, 2, 3)], CIELO_S, (0, 0, 0), fija=True, nivel=(0,))
    return n


def luces(principal, relleno, e=(1.9, 0.7), cielo=0.35, sombras=True):
    """The renders' light: a sun along `principal`, a fill along `relleno` (the way each travels), a pale sky."""
    s = bpy.context.scene
    s.render.film_transparent = True
    s.eevee.taa_render_samples = int(os.environ.get("MUESTRAS", "16"))
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (1.0, 0.98, 0.95, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = cielo
    k = getattr(luces, "k", 1.0)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = cielo * k
    for o, d, q, sh in zip([o for o in s.objects if o.type == "LIGHT"], (principal, relleno), (e[0] * k, e[1] * k), (sombras, False)):
        o.data.energy, o.data.color, o.data.use_shadow = q, (1.0, 0.96, 0.9), sh
        o.rotation_euler = Vector(d).to_track_quat("-Z", "Y").to_euler()


def retrato(ruta, d, c, ancho, alto, px):
    """An orthographic picture ancho x alto metres about c, seen from the direction d."""
    s = bpy.context.scene
    cam = s.camera
    s.render.resolution_y, s.render.resolution_x = px, round(px * ancho / alto)
    d, c = Vector(d).normalized(), Vector(c)
    cam.data.type, cam.data.ortho_scale, cam.location = "ORTHO", max(ancho, alto), c + d * 200
    cam.data.clip_start, cam.data.clip_end = 1.0, 900.0
    cam.rotation_euler = (0, 0, 0) if d.z > 0.99 else (math.pi, 0, math.pi) if d.z < -0.99 else (-d).to_track_quat("-Z", "Y").to_euler()
    s.render.filepath = ruta
    bpy.ops.render.render(write_still=True)


VISTAS_SALA = ("planta", "A", "B", "C", "D", "iso1", "iso2", "cupula", "techo", "suelo")
GRADOS = 111.0  # an elevation's span: three bays and a half bay at either end


def limpiar():
    for o in [o for o in bpy.data.objects if o.type == "MESH"]:
        bpy.data.objects.remove(o, do_unlink=True)
    for me in [me for me in bpy.data.meshes if not me.users]:
        bpy.data.meshes.remove(me)


def vista_sala(sala, v, salida):
    S = SALAS[sala]
    if v not in S["cajas"]:
        return
    x0, y0, x1, y1 = caja_px = S["cajas"][v]
    asp = (y1 - y0) / (x1 - x0)
    ruta = os.path.join(salida, f"{sala}-{v}.png")
    limpiar()
    luces.k = 0.75 if S.get("noche") else 1.0
    if v in "ABCD":
        a0 = S["lados"][v]
        grados = S.get("grados", GRADOS)
        desenrollar(construir(sala, "muros"), a0, S.get("rmin", {}).get(v, 8.2 if grados < 130 else 7.9), grados / 2).objeto()
        luces((0.25, 0.8, -0.55), (-0.5, 0.6, -0.3), sombras=False)
        w = G(grados) * RS
        retrato(ruta, (0, -1, 0), (0, 0, w * asp / 2 - 0.04), w, w * asp, 360)
    elif v in ("planta", "suelo"):
        construir(sala, "corte" if v == "planta" else "suelo", lambda a: 1.1).objeto()
        luces((0.3, 0.25, -0.9), (-0.4, -0.5, -0.75), (2.5, 0.55), 0.28)
        w = S.get("ancho", {}).get(v, 2 * (RS + 0.85) * (1.11 if v == "planta" else 1.06)) * (holgura_de(sala) if v == "planta" else 1)
        retrato(ruta, (0, 0, 1), (0, 0, 0), w, w * asp, 900)
    elif v == "cupula":  # the greenhouse's dome from the side
        construir(sala, "techo").objeto()
        luces((0.3, 0.7, -0.6), (-0.5, 0.5, -0.3), sombras=False)
        w = 2 * (RS + 0.5) * 1.1
        retrato(ruta, (0, -0.994, 0.11), (0, 0, H_VIGA + 0.3 + H_CUPULA * 0.47), w, w * asp, 620)  # (the sheet sees it almost side on)
    elif v == "techo":
        construir(sala, "techo").objeto()
        luces((0.2, 0.2, 0.95), (-0.3, -0.3, 0.9), sombras=False)
        w = S.get("ancho", {}).get(v, 2 * (RS + 0.4) * 1.07)
        retrato(ruta, (0, 0, -1), (0, 0, 4), w, w * asp, 700)
    else:  # an iso view: from a side, 28° over the floor, the walls cut low before it and higher behind
        de = S["iso"][0 if v == "iso1" else 1]
        medio_ = S.get("iso_fondo")  # S03-C: the half behind whole, the half before it gone
        alto = lambda a: (None if math.cos(G(a - de)) < 0.01 else -1) if medio_ else 1.15 + 1.05 * max(0.0, -math.cos(G(a - de))) ** 1.5
        mm = construir(sala, "corte", alto)
        if medio_:  # and what stood against the wall that is gone
            dv = polar(1, G(de))
            lejos_ = lambda p: math.hypot(p.x, p.y) > 8.45 + (holgura_de(sala) - 1) * RS and p.x * dv.x + p.y * dv.y > 0.3
            queda = [i for i, f in enumerate(mm.f) if not (all(lejos_(mm.v[q]) for q in f) and max(mm.v[q].z for q in f) > 0.02)]
            for campo in ("f", "mat", "col", "uv", "liso", "fija", "nivel"):
                setattr(mm, campo, [getattr(mm, campo)[i] for i in queda])
        mm.objeto()
        el = S.get("iso_el", 28)
        d = polar(math.cos(G(el)), G(de), math.sin(G(el)))
        luces(-d + Vector((0.35, 0.2, -0.5)), Vector((-0.5, 0.3, -0.6)), (2.6, 0.55), 0.28)
        w = S.get("ancho", {}).get(v, 2 * (RS + 0.9) * 1.06) * holgura_de(sala)
        retrato(ruta, d, (0, 0, S.get("iso_z", 0.9)), w, w * asp, 620)
    par(os.path.join(salida, f"{sala}-{v}-comparacion.jpg"), os.path.join(PAQUETE, "Referencias", *S["lamina"]), caja_px, ruta, 760 if v not in "ABCD" else 300)
    print("VISTA", sala, v, flush=True)


CELDA_SALA = 0.3  # the side of a cell of a room's own plan of obstacles
OBSTACULOS = {}  # room: (its cells with something solid between knee and head, as bits; where one arrives, clear of it all)


def en_edificio():
    """Where each room is in the building (sab006.py's own measures) and the radius of what holds it there, seen from its
    deck: the pavilion round the trunk, the trunk itself on an open terrace, or its glass dome. Its door is offered round it."""
    arbol = lambda k, i: (*ARBOLES[k]["c"], (N0, N1)[i], LOBULOS[k][0] * 0.56 if i == 0 else perfil(ARBOLES[k]["r"], N1) + 0.7)
    cupula_ = lambda k: (*INVERNADEROS[k][0], INVERNADEROS[k][3], INVERNADEROS[k][2])
    return {"comedor": arbol("B", 0), "distribucion": arbol("C", 0), "almacen": arbol("A", 0), "escuela": arbol("B", 1), "preparacion": arbol("C", 1), "cocina": arbol("A", 1),
            "procesamiento": cupula_("centroO"), "conservacion": cupula_("centroE"), "laboratorio": cupula_("B"), "camara": cupula_("C"), "invernadero": cupula_("altoO")}


def obstaculos_de(sala):
    """What stands in a room between knee and head, as cells of its plan (bits, as a building's decks), and the clear spot
    nearest to its south door where one arrives (0,8 m from anything)."""
    import base64
    global SIN_ASIENTOS
    SIN_ASIENTOS = False  # the seats stop her too (until the sixteenth batch they did not: the tables left no way through; the rooms are wider now)
    m = construir(sala)
    SIN_ASIENTOS = False
    pts = puntos_de([m], techo=3)
    R = round(RS * holgura_de(sala), 2)  # the game's room: the sheet's, widened
    pts = pts[(pts[:, 2] > 0.55) & (pts[:, 2] < 1.55) & (np.hypot(pts[:, 0], pts[:, 1]) < R - 0.35)]
    n = math.ceil(2 * R / CELDA_SALA)
    i, j = np.floor((pts[:, 0] + R) / CELDA_SALA).astype(int), np.floor((pts[:, 1] + R) / CELDA_SALA).astype(int)
    g = np.zeros((n, n), np.uint8)
    g[j, i] = 1
    lx, ly = 0.0, -(R - PASO_DENTRO)  # by the south door, clear of the first table (live: at 2.2 the dining hall's filled her view)
    libre = lambda x, y: math.hypot(x, y) < R - 1.4 and (not len(pts) or float(np.min(np.hypot(pts[:, 0] - x, pts[:, 1] - y))) > 0.8)
    for r in np.arange(0.0, 6.0, 0.25):
        cand = [(lx + r * math.cos(TAU * q / 24), ly + r * math.sin(TAU * q / 24)) for q in range(24 if r else 1)]
        cand = [c for c in cand if libre(*c)]
        if cand:
            lx, ly = min(cand, key=lambda c: abs(c[0]))
            break
    OBSTACULOS[sala] = (base64.b64encode(np.packbits(g.ravel()).tobytes()).decode(), round(float(lx), 2), round(float(ly), 2))
    print("OBST", sala, int(g.sum()), "celdas; llegada", OBSTACULOS[sala][1:], flush=True)


def escribir_salas(ruta):
    """The rooms' data for the game: each one's middle and floor in the building's plan (by levels, sheet S11-K: N0 the
    dining halls and the store, N1 the kitchens and the school, the greenhouses' decks the works and the cold, the high
    terrace the greenhouse), its radius and height, what stands at its middle."""
    sitios = en_edificio()
    L = ["// Generado por tools/blender/sab006_salas.py al exportar: no se edita a mano. Las salas de SAB-006, cada una un modelo",
         "// aparte (public/modelos/sab-006-<id>.glb.gz): su medio y su suelo en el plano del edificio (por niveles, lámina S11-K),",
         "// su radio y su alto (m), si la cubre una cúpula de cristal y el radio de lo que ocupa su medio (el árbol o la columna);",
         "// `fuera`, el radio de lo que la guarda vista desde su terraza (su puerta se ofrece alrededor); `llegada`, el sitio libre junto",
         "// a su puerta del sur; `ocupado`, las celdas de su planta con algo sólido entre la rodilla y la cabeza, en bits (base64).",
         "// La sala del juego es la de la lámina hecha más ancha (`holgura` veces: caben tres personas juntas entre sus muebles, que",
         "// conservan su tamaño); `salida`, el punto ante su puerta del sur, por donde se sale del edificio; `pasos`, el punto ante",
         "// cada puerta que da a otra sala ([x, y, sala]: por su árbol, arriba y abajo, y por su nivel).",
         f"export const CELDA_SALAS_SAB006 = {CELDA_SALA};",
         "export const SALAS_SAB006 = ["]
    viejas = {}
    if len(OBSTACULOS) < len(SALAS):  # only some rooms were built: the others keep the line they had
        if os.path.exists(ruta):
            with open(ruta, encoding="utf8") as f:
                viejas = {q.split('"')[1]: q.rstrip("\r\n") for q in f if q.startswith('  { id: "')}
        faltan = [k for k in SALAS if k not in OBSTACULOS and k not in viejas]
        if faltan:  # a room never exported (a new one) cannot keep a line it never had
            sys.exit(f"exportar: {', '.join(faltan)} no tiene línea en {ruta}: exporta todas las salas")
    for k, S in SALAS.items():
        if k not in OBSTACULOS:
            L.append(viejas[k])
            continue
        bx, by, z, fuera = sitios[k]
        oc, lx, ly = OBSTACULOS[k]
        alto = S.get("altos", ALTOS)[2] + 0.3 + (H_CUPULA if S.get("techo") == "cupula" else 0.0)  # the ceiling at the wall (the camera stays under it); a dome's crown
        K = holgura_de(k)
        R = round(RS * K, 2)
        pasos = ", ".join(f'[{round((R - PASO_DENTRO) * math.cos(G(a)), 2)}, {round((R - PASO_DENTRO) * math.sin(G(a)), 2)}, "{d}"]' for a, d in PASOS.get(k, {}).items())
        L.append(f'  {{ id: "{k}", bx: {bx}, by: {by}, z: {z}, fuera: {round(fuera, 2)}, r: {R}, holgura: {K}, alto: {round(alto, 2)}, cupula: {"true" if S.get("techo") == "cupula" else "false"}, medio: {2.1 if S.get("seta") else 2.8}, '
                 f'nombre: "{S["nombre"]}", lamina: "{S["lamina"][1][:5]}", llegada: [{lx}, {ly}], salida: [0.0, {round(-(R - PASO_DENTRO), 2)}], pasos: [{pasos}], ocupado: "{oc}" }},')
    L.append("] as const;")
    with open(ruta, "w", encoding="utf8", newline="\n") as f:
        f.write("\n".join(L) + "\n")


# Every builder that takes the mesh first notes its pieces while a room's furniture is built (not the rooms' own
# builders, which are the top level, nor the shell's).
import inspect  # noqa: E402
import types  # noqa: E402

_SALAS_F = {S["hacer"].__name__ for S in SALAS.values()}
for _k, _f in list(globals().items()):
    if isinstance(_f, types.FunctionType) and _k not in _SALAS_F and _k not in ("construir", "cascara", "holgar", "_add", "_con") and not _k.startswith("_"):
        try:
            _ps = list(inspect.signature(_f).parameters)
        except (TypeError, ValueError):
            continue
        if _ps and _ps[0] == "m":
            globals()[_k] = _pieza(_f)

if __name__ == "__main__":
    modo, *resto = sys.argv[sys.argv.index("--") + 1:]
    escena()
    if modo == "vistas":
        salida = resto[0]
        os.makedirs(salida, exist_ok=True)
        for sala in (resto[1].split(",") if len(resto) > 1 and resto[1] else SALAS):
            print("SALA", sala, construir(sala).tris(0), flush=True)
            for v in (resto[2].split(",") if len(resto) > 2 and resto[2] else VISTAS_SALA):
                vista_sala(sala, v, salida)
    elif modo == "obstaculos":  # <file.ts> <rooms> [holgura]: only the rooms' obstacles, to try a width (no model is written)
        for sala in resto[1].split(","):
            if len(resto) > 2:
                SALAS[sala]["holgura"] = float(resto[2])
            obstaculos_de(sala)
        escribir_salas(resto[0])
    elif modo == "exportar":
        for sala in (resto[2].split(",") if len(resto) > 2 and resto[2] else SALAS):
            limpiar()
            m, f = construir(sala), fondo(sala)
            f.v = [Vector((v.x * holgura_de(sala), v.y * holgura_de(sala), v.z)) for v in f.v]
            print("SALA", sala, m.tris(0), f.tris(1), flush=True)
            obstaculos_de(sala)
            escribir_glb(os.path.join(resto[0], f"sab-006-{sala}.glb.gz"), [(sala, m.objeto(L=0)), ("sabana", f.objeto(L=1))], paso=0.002)
        # (always: with one room built, its line alone is renewed. Until the tenth batch the file was only written with
        # every room built, and a room exported alone kept its old furniture's obstacles in the game)
        escribir_salas(resto[1])
        print("SALAS", resto[1], "renovadas:", " ".join(OBSTACULOS), flush=True)
