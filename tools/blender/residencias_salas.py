# The Residencias Comunitarias' rooms, each one alone and recreated from the RICHEST sheet that draws it (Berón
# 2026-12-21 21:32: «ir en bucle por cada interior realizando revisiones y arreglos por componente para que quede idéntico
# y luego acomodar el exterior… las medidas, aforo y demás descripciones teóricas no son relevantes… si un diseño difiere
# entre plantillas toma el más rico»):
#   dormitorio  S13 «Vista interior general de una vivienda» (richer than S04's)
#   comedor     S14 «Interior — Comedor y convivencia»: the hall under the tree of water (richer than S12's)
#   huerto      S06 «Interiores de referencia»: the greenhouse round its living tree (richer than S12's)
# Materials and textures after S17's palette (madera viva dorada #D8A24C, pavimento orgánico #B89C73, biomaterial
# trenzado #C89A32, cristal, conducto hídrico #4CCBFF glowing).
#
#   python3 tools/blender/residencias_salas.py -- sala <out dir> [dormitorio,comedor,huerto]
#
# Each room is built round its own origin (floor at z = 0, +y away from the sheet's camera); the building places them.
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from residencias_comunitarias import *  # noqa: F401,F403  (the kit, the helpers, par, foto_lejos)
from centro_entrenamiento import bola, maceta, torno


# ── S17's materials ──────────────────────────────────────────────────────────────────────────────────────────────────


def _nuevo(nombre, hacer, rough, metal, emis, plano, tile, alfa=None):
    if nombre not in DEF_MAT:
        DEF_MAT[nombre] = (hacer, rough, metal, emis, plano)
        MATS.append(nombre)
    i = MATS.index(nombre)
    TILE[i] = tile
    if alfa is not None:
        ALFA[nombre] = alfa
    return i


def dorada_tex():
    """S17 «madera viva dorada»: honey-gold living wood, its grain flowing in long bright and dark streaks (0,2–0,6 m)."""
    n = TEX
    yy, xx = np.mgrid[0:n, 0:n] / n
    w = pnoise(n, 3, 1.2, 1.5, 11) * 0.9 + pnoise(n, 9, 3, 1.2, 12) * 0.12
    f = (xx * 13 + w * 0.4) % 1.0
    oscuro = np.clip((np.abs(f - 0.5) * 2 - 0.72) / 0.28, 0, 1) ** 1.4
    claro = np.clip(1 - np.abs(f - 0.28) / 0.13, 0, 1)
    col = lerp(np.broadcast_to(c255(200, 126, 40), (n, n, 3)), c255(242, 184, 88), 0.6 * claro)
    col = lerp(col, c255(108, 54, 12), 0.85 * oscuro)
    col = col * (1 + 0.07 * pnoise(n, 24, 6, 1, 13))[..., None]
    return np.clip(col, 0, 1), normal_de(claro * 0.25 - oscuro * 0.7, 3.0)


def tarima_tex():
    """The rooms' polished floor: wide honey boards, their grain, dark joints."""
    n, k = TEX, 4
    yy, xx = np.mgrid[0:n, 0:n] / n
    u = xx * k
    i = np.floor(u).astype(int)
    fu = u - i
    rng = np.random.default_rng(21)
    tinte, desfase = rng.uniform(0.86, 1.1, k), rng.random(k)
    veta = pnoise(n, 8, 1, 1.3, 22)
    fv = (yy + desfase[i]) % 0.5 / 0.5
    col = c255(184, 118, 58)[None, None, :] * (tinte[i] * (1 + 0.13 * veta))[..., None]
    col = lerp(col, c255(226, 168, 96), 0.35 * np.clip(veta - 0.3, 0, 1))
    junta = (fu < 0.025) | (fu > 0.975) | (fv < 0.01)
    col[junta] = c255(112, 66, 28)
    return np.clip(col, 0, 1), normal_de(np.where(junta, -1.0, 0.0) + 0.08 * veta, 2.0)


def pavimento_tex():
    """S17 «pavimento orgánico»: rounded flagstones (#B89C73) and their joints."""
    n = TEX
    d1, d2, idx = voronoi(n, 26, 31)
    borde = np.clip((d2 - d1) / 0.014, 0, 1)
    tinte = np.random.default_rng(32).uniform(0.85, 1.12, 26)
    col = c255(184, 156, 115)[None, None, :] * (tinte[idx] * (1 + 0.06 * pnoise(n, 24, 24, 1, 33)))[..., None]
    col = lerp(np.broadcast_to(c255(104, 86, 60), (n, n, 3)), col, borde)
    return np.clip(col, 0, 1), normal_de(borde ** 0.5, 2.5)


def trenzado_tex():
    """S17 «biomaterial trenzado»: a basket weave (#C89A32)."""
    n, k = TEX, 10
    yy, xx = np.mgrid[0:n, 0:n] / n
    u, v = xx * k, yy * k
    iu, iv = np.floor(u), np.floor(v)
    encima = ((iu + iv) % 2) == 0
    hebra = np.where(encima, np.sin(np.pi * (v - iv)), np.sin(np.pi * (u - iu)))
    col = c255(206, 160, 70)[None, None, :] * (0.55 + 0.5 * hebra)[..., None]
    return np.clip(col, 0, 1), normal_de(hebra, 2.0)


DORADA = _nuevo("dorada", dorada_tex, 0.35, 0, 0, None, 1.4)
TARIMA = _nuevo("tarima", tarima_tex, 0.28, 0, 0, None, 2.4)
PAVIMENTO = _nuevo("pavimento", pavimento_tex, 0.7, 0, 0, None, 2.2)
TRENZADO = _nuevo("trenzado", trenzado_tex, 0.6, 0, 0, None, 0.6)
AGUALUZ = _nuevo("agualuz", None, 0.05, 0, 1.8, (0.05, 0.3, 1.0), 1.0)
NUCLEO = _nuevo("nucleo", None, 0.05, 0, 2.0, (0.75, 0.92, 1.0), 1.0)  # the white heart of the water's light  # S17 «conducto hídrico» / «tejido bioluminiscente»
CALIDEZ = _nuevo("calidez", None, 0.5, 0, 2.2, (1.0, 0.76, 0.4), 1.0)  # the warm lamps
CRISTAL = _nuevo("cristal", None, 0.05, 0, 0, (0.8, 0.92, 1.0), 1.0, alfa=0.14)  # S17 «membrana transparente»
LUCES = []  # (where, watts, colour): the lamps' light for the renders


def foco(p, w=60.0, col=(1.0, 0.8, 0.55)):
    LUCES.append((Vector(p), w, col))


# ── Shared pieces ────────────────────────────────────────────────────────────────────────────────────────────────────


def disco(m, c, r, h, mat, col=(1, 1, 1), n=40, z=0.0):
    torno(m, Vector(c) + Z * z, [(r, 0), (r, h), (0.0, h)], n, mat, col)


def casquete(m, R, H, a0, a1, t0, t1, mat, col=(1, 1, 1), n=24, k=8, dentro=0.0):
    """A piece of the dome r = R cos t, z = H sin t: from plan angle a0 to a1, from t0 to t1 (rad)."""
    vs, fs = [], []
    for j in range(k + 1):
        t = t0 + (t1 - t0) * j / k
        for i in range(n + 1):
            vs.append(polar((R - dentro) * math.cos(t), a0 + (a1 - a0) * i / n, (H - dentro) * math.sin(t)))
    for j in range(k):
        for i in range(n):
            b = j * (n + 1) + i
            fs.append((b, b + 1, b + n + 2, b + n + 1))
    m.add(vs, fs, mat, col, fija=True)


def nervio_cupula(m, R, H, a, r0, r1, t0=0.0, t1=math.pi / 2, onda=0.0, mat=None, k=12):
    """A living rib up the dome at plan angle a (onda: it sways sideways like a limb)."""
    pts = [polar(R * math.cos(t0 + (t1 - t0) * j / k), a + onda * math.sin(math.pi * j / k), H * math.sin(t0 + (t1 - t0) * j / k)) for j in range(k + 1)]
    rama(m, pts, [r0 + (r1 - r0) * j / k for j in range(k + 1)], 9, mat or DORADA, (1, 1, 1))


def silla_tonel(m, p, a, col=(1.0, 0.9, 0.72)):
    """S14's tub armchair: a round woven seat in a curved wooden back, the sitter facing the plan angle a."""
    with m.con(giro(a, p)):
        torno(m, (0, 0, 0), [(0.3, 0), (0.33, 0.06), (0.33, 0.42), (0.0, 0.44)], 14, DORADA, col)
        torno(m, (0, 0, 0.42), [(0.3, 0), (0.31, 0.06), (0.0, 0.08)], 14, TELA, (0.93, 0.88, 0.8))
        arco_macizo(m, 0.28, 0.36, 0.42, 0.82, math.pi * 0.55, math.pi * 1.45, 10, DORADA, col)
        tubo(m, [polar(0.33, math.pi * (0.55 + 0.9 * i / 10), 0.83) for i in range(11)], 0.045, DORADA, 6, col=col)


def orquidea(m, p, e=1.0, col=(0.82, 0.5, 0.95)):
    """S13's potted orchid: broad leaves low, purple flowers on arching stems."""
    p = Vector(p)
    torno(m, p, [(0.15 * e, 0), (0.2 * e, 0.06 * e), (0.24 * e, 0.3 * e), (0.21 * e, 0.3 * e)], 12, PIEDRA, (0.95, 0.9, 0.82))
    for i in range(9):
        a = TAU * i / 9 + m.rng.uniform(-0.2, 0.2)
        ramo(m, p + polar(0.18 * e, a, 0.36 * e), polar(1, a, 0.5), 0.3 * e, (0.6, 0.9, 0.5), HIEDRA)
    for j in range(3):
        a = TAU * j / 3 + 0.4
        tallo = [p + polar(0.05 * e + 0.25 * e * s, a, (0.3 + 0.55 * math.sin(math.pi * s * 0.6)) * e) for s in (0, 0.33, 0.66, 1)]
        tubo(m, tallo, 0.022 * e, COLOR, 4, col=(0.3, 0.45, 0.18))
        for s in range(4):
            q = tallo[-1] + polar(0.08 * e * s, a, -0.06 * e * s)
            for k in range(5):  # five petals
                ramo(m, q + polar(0.025 * e, TAU * k / 5), polar(1, TAU * k / 5, 0.6), 0.05 * e, m.var(col, 0.1), COLOR, (0,))
            bola(m, q + Z * 0.01 * e, 0.012 * e, 6, 3, mat=COLOR, col=(1.0, 0.95, 0.6))


def frondosa(m, p, e=1.0, n=26, col=(0.75, 1.0, 0.5)):
    """S06's lush broad-leaved plants: big leaves in a dome."""
    p = Vector(p)
    for i in range(n):
        a, h = m.rng.random() * TAU, m.rng.random() ** 0.7
        q = math.sqrt(1 - h * h)
        ramo(m, p + Vector((q * math.cos(a) * 0.6 * e, q * math.sin(a) * 0.6 * e, (0.15 + h * 0.8) * e)), Vector((q * math.cos(a), q * math.sin(a), h + 0.4)), 0.55 * e * m.rng.uniform(0.8, 1.2), m.var(col, 0.12), HIEDRA)


def glicinia(m, p, largo=1.4, n=8):
    """S06/S14's hanging wisteria: purple racemes under a little green."""
    p = Vector(p)
    for i in range(n):
        q = p + Vector((m.rng.uniform(-0.6, 0.6), m.rng.uniform(-0.6, 0.6), -m.rng.uniform(0, 0.2)))
        for j in range(16):
            ramo(m, q - Z * (largo * j / 16) + polar(0.07, j * 2.1), polar(1, m.rng.random() * TAU, 0.1), 0.18 * (1.1 - 0.5 * j / 16), m.var((0.66, 0.42, 0.9), 0.1), GLICINA)
        ramo(m, q + Z * 0.15, (0, 0, 1), 0.5)


def acacia(m, p, H, R):
    """A savanna acacia seen through the glass: a leaning trunk and its flat parasol."""
    p = Vector(p)
    top = p + Vector((m.rng.uniform(-1, 1), m.rng.uniform(-1, 1), H))
    rama(m, [p, p.lerp(top, 0.5) + Vector((0.3, 0, 0)), top - Z * 0.25 * H], [0.05 * H, 0.04 * H, 0.03 * H], 8, CORTEZA, (0.55, 0.45, 0.38))
    for i in range(4):  # the fork: limbs spreading up and out under the parasol
        a = TAU * i / 4 + m.rng.random()
        rama(m, [top - Z * 0.25 * H, top + polar(R * 0.45, a, 0.0)], [0.025 * H, 0.012 * H], 6, CORTEZA, (0.55, 0.45, 0.38))
    for i in range(3):
        a = TAU * i / 3 + m.rng.random()
        copa(m, top + polar(R * 0.35, a, 0.04 * H), (R * 0.7, R * 0.7, R * 0.12), 40, 0.3 * R, (1.1, 1.1, 0.55), 0.1)


def sabana(m, R):
    """The savanna round a room: its grass and acacias out to the hills, as the sheets' windows show."""
    for i in range(26):
        a = TAU * i / 26 + m.rng.uniform(-0.1, 0.1)
        d = R + m.rng.uniform(16, 90)
        H = m.rng.uniform(5, 8) * (1 + d / 120)
        acacia(m, polar(d, a, -0.2), H, H * m.rng.uniform(0.55, 0.8))
    for i in range(60):
        a, d = m.rng.random() * TAU, R + m.rng.uniform(2, 30)
        mata(m, polar(d, a, -0.2), (1.6, 1.6, 0.9), 10, 0.9)
    for i in range(14):  # the far blue hills
        a = TAU * i / 14 + m.rng.uniform(-0.1, 0.1)
        bola(m, polar(m.rng.uniform(320, 420), a, -30), (m.rng.uniform(110, 170), m.rng.uniform(45, 75)), 16, 6, mat=COLOR, col=(0.42, 0.55, 0.72))


# ── S13: the home ────────────────────────────────────────────────────────────────────────────────────────────────────

D_R, D_H = 6.5, 5.0  # the room's radius and height


def cama_s13(m, p, a):
    """S13's double bed: on a slatted honey platform, an upholstered headboard, cream sheets, a sand throw, pillows; its
    head towards the plan angle a."""
    with m.con(giro(a, p)):  # +x: the head
        caja(m, (0, 0, 0.16), (2.5, 2.5, 0.32), DORADA, (1, 1, 1))
        for i in range(18):  # the platform's slats round its sides
            y = -1.2 + 2.4 * i / 17
            caja(m, (-1.27, y, 0.16), (0.05, 0.07, 0.3), DORADA, (0.85, 0.78, 0.7))
            caja(m, (y * 0.5 - 0.1, 1.27, 0.16), (0.07, 0.05, 0.3), DORADA, (0.85, 0.78, 0.7))
            caja(m, (y * 0.5 - 0.1, -1.27, 0.16), (0.07, 0.05, 0.3), DORADA, (0.85, 0.78, 0.7))
        caja(m, (0, 0, 0.46), (2.1, 2.0, 0.28), TELA, (0.96, 0.94, 0.9), bisel=0.3)
        caja(m, (-0.45, 0, 0.62), (1.25, 2.06, 0.1), TELA, (0.84, 0.76, 0.62), bisel=0.4)  # the throw
        caja(m, (-0.9, 0, 0.64), (0.35, 2.1, 0.08), TELA, (0.72, 0.62, 0.5), bisel=0.4)
        for s, c in ((-0.65, (0.86, 0.84, 0.82)), (-0.22, (0.78, 0.74, 0.7)), (0.22, (0.78, 0.74, 0.7)), (0.65, (0.86, 0.84, 0.82))):
            with m.con(Matrix.Translation((0.78, s, 0.78)) @ Matrix.Rotation(-0.35, 4, "Y")):
                caja(m, (0, 0, 0), (0.18, 0.5, 0.38), TELA, c, bisel=0.45)
        # the headboard: an upholstered panel with a rounded top in its wooden frame
        perfil = [(1.25 * math.cos(math.pi * i / 12), 0.95 + 0.35 * math.sin(math.pi * i / 12)) for i in range(13)]
        for (y0, z0), (y1, z1) in zip(perfil, perfil[1:]):
            barra(m, Vector((1.08, y0, z0)), Vector((1.08, y1, z1)), rect(0.12, 0.14), DORADA, (1, 1, 1), testa=False)
        for s in (-1, 1):
            viga(m, (1.08, s * 1.25, 0.3), (1.08, s * 1.25, 0.95), 0.14, 0.14, mat=DORADA, col=(1, 1, 1))
        m.add([Vector((1.04, y, z)) for y, z in [(-1.18, 0.55), (1.18, 0.55)] + [(y, z - 0.06) for y, z in perfil[1:-1]][::-1]],
              [tuple(range(13))], TELA, (0.88, 0.82, 0.72), fija=True)


def dormitorio(m):
    """S13's home: a round room under organic golden ribs, a whole wall of glass to the savanna on the left, the living
    trunk on the right holding its shelves, the arched niche with the glowing tree of water, the bed on its platform,
    a day bed, the low round table with its glowing orb on a woven rug, a little pool step, orchids and hanging green."""
    R, H = D_R, D_H
    disco(m, (0, 0, -0.12), R + 0.15, 0.12, TARIMA, (1, 1, 1), 48)
    # the glass: all round from the left to the back (S13: one great window), above the wall on the right
    casquete(m, R, H, RAD(72), RAD(250), 0.08, 1.0, CRISTAL, (1, 1, 1), 30, 8)
    casquete(m, R, H, RAD(-110), RAD(72), 0.75, 1.0, CRISTAL, (1, 1, 1), 24, 4)
    casquete(m, R + 0.05, H + 0.05, 0, TAU, 1.0, math.pi / 2, DORADA, (0.9, 0.8, 0.68), 40, 6)  # S13: the wooden ceiling under the green
    # the living trunk's wall on the right: golden wood up to ~3,1 m, following the dome, its shelves
    for j in range(9):
        t0, t1 = 0.75 * j / 9, 0.75 * (j + 1) / 9
        r0, z0, r1, z1 = R * math.cos(t0), H * math.sin(t0), R * math.cos(t1), H * math.sin(t1)
        for i in range(24):
            a, b = RAD(-110 + 182 * i / 24), RAD(-110 + 182 * (i + 1) / 24)
            m.add([polar(r0 - 0.05, a, z0), polar(r0 - 0.05, b, z0), polar(r1 - 0.05, b, z1), polar(r1 - 0.05, a, z1)], [(0, 1, 2, 3)], DORADA, (1, 1, 1), fija=True)
    for k, z in enumerate((0.95, 1.45, 1.95, 2.45)):  # S13: curved shelves in the trunk, jars, lamps
        rr = R * math.cos(math.asin(min(0.99, z / H))) - 0.08
        arco_macizo(m, rr - 0.36, rr, z, z + 0.05, RAD(5), RAD(45), 10, DORADA, (1, 1, 1))
        for i in range(6):
            a = RAD(9 + 6.5 * i)
            q = polar(rr - 0.18, a, z + 0.05)
            if (i + k) % 3 == 0:
                bola(m, q + Z * 0.1, 0.08, 8, 4, mat=CALIDEZ, col=(1, 1, 1))
            else:
                h = m.rng.uniform(0.14, 0.26)
                torno(m, q, [(0.06, 0), (0.07, h * 0.8), (0.04, h), (0.0, h)], 8, VIDRIO, m.var((0.5, 0.7, 0.85), 0.2))
    foco(polar(R - 0.9, RAD(30), 2.2), 70)
    # the great trunks framing the room (S13: right and left edges) sweeping up into the ceiling
    for a, r0 in ((RAD(-38), 0.5), (RAD(-8), 0.36), (RAD(190), 0.42), (RAD(218), 0.5)):
        pts = [polar(R - 0.2, a, 0)] + [polar((R - 0.2) * math.cos(t) * 0.97, a + (0.25 if a < math.pi else -0.25) * math.sin(t * 2), H * math.sin(t) - 0.15) for t in (0.4, 0.8, 1.15, 1.45)] + [Vector((0, 0, H - 0.1))]
        rama(m, pts, [r0, r0 * 0.85, r0 * 0.7, r0 * 0.55, r0 * 0.42, r0 * 0.3], 12, DORADA, (1, 1, 1))
    # the window's organic lattice (S13: curved mullions, a crossing pattern)
    for i in range(7):
        a = RAD(68 + 27 * i)
        nervio_cupula(m, R - 0.05, H - 0.05, a, 0.17, 0.09, 0.0, 1.45, onda=0.18 if i % 2 else -0.18)
    for t in (0.18, 0.55, 0.95):
        tubo(m, [polar(R * math.cos(t) - 0.05, RAD(62 + 188 * i / 20), H * math.sin(t) + 0.08 * math.sin(i)) for i in range(21)], 0.06, DORADA, 6, col=(1, 1, 1))
    tubo(m, [polar(R * 0.98, RAD(80 + 170 * i / 20), 0.75) for i in range(21)], 0.08, DORADA, 6, col=(1, 1, 1))  # the sill
    torno(m, (0, 0, H - 0.35), [(0.95, 0), (1.05, 0.1), (1.0, 0.3), (0.0, 0.35)], 20, DORADA, (1, 1, 1))  # the crown boss
    # the arched niche with the glowing tree of water (S13: blue stained-glass tree behind the bed's right)
    an = RAD(62)
    with m.con(giro(an, polar(R - 1.7, an, 0))):  # +x: out, y along the wall; S13: a tall arched window behind the bed's right
        arco = [Vector((0, 1.25 * math.cos(math.pi * i / 14), 2.3 + 1.6 * math.sin(math.pi * i / 14))) for i in range(15)]
        tubo(m, [Vector((0, 1.25, 0.2))] + arco + [Vector((0, -1.25, 0.2))], 0.2, DORADA, 8, col=(1, 1, 1))
        m.add([Vector((0.12, -1.25, 0.2)), Vector((0.12, 1.25, 0.2))] + [q + Vector((0.12, 0, 0)) for q in arco[1:-1]], [tuple(range(15))], CRISTAL, (0.55, 0.8, 1.0), fija=True)
        tubo(m, [Vector((0.05, 0, 0.2)), Vector((0.05, 0, 1.4)), Vector((0.05, 0, 2.5))], lambda k: 0.2 - 0.08 * k, AGUALUZ, 8)
        tubo(m, [Vector((0.0, 0, 0.2)), Vector((0.0, 0, 1.4)), Vector((0.0, 0, 2.5))], 0.06, NUCLEO, 6)
        for i in range(9):
            b = math.pi * (0.08 + 0.84 * i / 8)
            fin = Vector((0.05, 1.15 * math.cos(b), 2.3 + 1.5 * math.sin(b)))
            mid = Vector((0.05, 0.45 * math.cos(b), 2.7 + 0.55 * math.sin(b)))
            tubo(m, [Vector((0.05, 0, 2.4)), mid, fin], lambda k: 0.08 - 0.05 * k, AGUALUZ, 6)
            tubo(m, [mid, mid + Vector((0, 0.3 * math.cos(b + 0.6), 0.35))], 0.025, AGUALUZ, 4)
    foco(polar(R - 2.4, an, 2.0), 90, (0.5, 0.75, 1.0))
    # the bed on its round platform, its head to the back wall
    pb = polar(0.4 * R, RAD(76), 0)
    torno(m, pb, [(2.1, 0), (2.1, 0.22), (0.0, 0.22)], 32, DORADA, (1, 1, 1))
    tubo(m, [pb + polar(2.12, TAU * i / 40, 0.12) for i in range(40)], 0.02, AGUALUZ, 4, cerrado=True)
    cama_s13(m, pb + polar(0.15, RAD(15), 0.22), RAD(15))
    # the day bed under the window (S13: on the left, lower)
    with m.con(giro(RAD(165) + math.pi / 2, polar(R - 1.3, RAD(165), 0))):
        caja(m, (0, 0, 0.18), (2.1, 0.95, 0.36), DORADA, (1, 1, 1))
        caja(m, (0, 0, 0.44), (2.0, 0.9, 0.2), TELA, (0.62, 0.62, 0.72), bisel=0.3)
        caja(m, (0, 0.42, 0.7), (2.0, 0.16, 0.45), TELA, (0.7, 0.66, 0.78), bisel=0.4)
        for s in (-0.6, 0.0, 0.6):
            with m.con(Matrix.Translation((s, 0.25, 0.66)) @ Matrix.Rotation(-0.4, 4, "X")):
                caja(m, (0, 0, 0), (0.45, 0.14, 0.4), TELA, m.var((0.82, 0.7, 0.92), 0.08), bisel=0.45)
    # the woven rug, the low round table and its glowing orb
    disco(m, (-1.0, -0.1, 0), 1.6, 0.02, TRENZADO, (1, 0.95, 0.85), 40)
    for r_, c_ in ((1.45, (0.9, 0.8, 0.6)), (1.0, (1, 0.95, 0.85))):
        tubo(m, [Vector((-1.0, -0.1, 0.025)) + polar(r_, TAU * i / 36) for i in range(36)], 0.02, TRENZADO, 4, cerrado=True, col=c_)
    pt = Vector((-1.5, -0.2, 0))
    torno(m, pt, [(0.7, 0), (0.7, 0.08), (0.55, 0.12), (0.55, 0.32), (0.82, 0.34), (0.85, 0.42), (0.0, 0.44)], 28, DORADA, (1, 1, 1))
    torno(m, pt + Z * 0.44, [(0.12, 0), (0.1, 0.06), (0.0, 0.06)], 12, METAL, (0.9, 0.7, 0.35))
    bola(m, pt + Z * 0.64, 0.17, 14, 8, mat=AGUALUZ, col=(1, 1, 1))
    foco(pt + Z * 0.75, 40, (0.6, 0.8, 1.0))
    maceta(m, pt + polar(0.5, RAD(10), 0.44), 0.35, 10)
    # the little pool step on the right (S13: a raised round basin glowing blue)
    pp = polar(R - 2.8, RAD(-5), 0)
    torno(m, pp, [(0.95, 0), (0.95, 0.32), (0.82, 0.34), (0.0, 0.34)], 28, DORADA, (1, 1, 1))
    disco(m, pp, 0.8, 0.02, AGUALUZ, (1, 1, 1), 28, 0.33)
    torno(m, pp + polar(0.6, RAD(150)), [(0.6, 0), (0.6, 0.16), (0.0, 0.16)], 20, DORADA, (1, 1, 1))
    # plants: orchids at the front, pots by the trunk and window, green hanging from the ribs
    orquidea(m, (-2.3, -0.9, 0), 1.4)
    orquidea(m, (-1.8, -1.5, 0), 1.0, (0.7, 0.45, 0.95))
    maceta(m, (3.3, -0.4, 0), 1.5, 26)
    orquidea(m, polar(R - 0.7, RAD(105), 0), 1.0)
    maceta(m, polar(R - 0.9, RAD(-50), 0), 1.4, 26)
    maceta(m, polar(R - 0.6, RAD(150), 0.0), 1.1, 22)
    for i in range(28):
        a = RAD(-120 + 360 * i / 28)
        colgante(m, polar(R * 0.55 + m.rng.uniform(-0.5, 0.5), a, H * math.sin(1.0) + 0.3), m.rng.uniform(0.8, 2.2), 0.34)
    for i in range(10):
        a = RAD(80 + 170 * i / 9)
        colgante(m, polar(R * 0.95, a, H * 0.3), m.rng.uniform(0.3, 0.7), 0.26)
    mata(m, (0, 0, H - 0.05), (R * 0.6, R * 0.6, 0.5), 40, 0.8)  # the green crown over the boss
    for a in (RAD(15), RAD(40), RAD(-60)):
        lampara(m, polar(R - 1.4, a, 2.7), 0.14, 0.6)
        foco(polar(R - 1.4, a, 2.7), 35)
    foco((0, 0, 3.3), 120)


# ── S14: the dining hall under the tree of water ─────────────────────────────────────────────────────────────────────

C_R, C_H, C_POSTE = 9.0, 6.8, 3.0  # radius, vault, where the arches spring


def comedor_s14(m):
    """S14's dining hall: living trunks all round opening into arches and a ribbed vault, glass between them on the
    savanna, the tree of water in the middle (a glowing column out of a round bar, its glowing branches spreading over the
    vault), round tables with tub chairs, sofas by the glass, plants and warm lamps."""
    R, H, P = C_R, C_H, C_POSTE
    disco(m, (0, 0, -0.12), R + 0.3, 0.12, TARIMA, (0.82, 0.66, 0.54), 64)
    n = 12
    for i in range(n):
        a, b = TAU * i / n, TAU * (i + 1) / n
        base = polar(R - 0.4, a, 0)
        # the living trunk and its three limbs: an arch each way and one up the vault
        rama(m, [base, base + Z * 0.5, base + Z * 1.6 + polar(0.08, a + 1.0), base + Z * (P - 0.4), base + Z * P], [0.75, 0.52, 0.42, 0.46, 0.55], 14, DORADA, (1, 1, 1), lobulos=4, hondo=0.12)
        rama(m, [polar(R - 0.4, a + (b - a) * k / 10, P - 0.3 + 1.7 * math.sin(math.pi * k / 10) ** 0.8) for k in range(11)], [0.36, 0.3, 0.26, 0.24, 0.22, 0.22, 0.22, 0.24, 0.26, 0.3, 0.36], 10, DORADA, (1, 1, 1))
        up = [polar((R - 0.4) * math.cos(t) ** 0.9, a + 0.08 * math.sin(3 * t), P + (H - 0.6 - P) * math.sin(t)) for t in (0.0, 0.35, 0.7, 1.05, 1.35)]
        rama(m, [base + Z * (P - 0.2)] + up[1:] + [polar(2.4, a, H - 0.5)], [0.4, 0.34, 0.28, 0.22, 0.17, 0.14], 10, DORADA, (1, 1, 1))
        # the glass between the trunks under the arch and on the vault
        pa, pb = polar(R - 0.35, a, 0.05), polar(R - 0.35, b, 0.05)
        m.add([pa, pb, pb + Z * (P + 2.05), pa + Z * (P + 2.05)], [(0, 1, 2, 3)], CRISTAL, (1, 1, 1), fija=True)
        for z_ in (0.8, 1.6, 2.4, 3.2):  # S14: the windows' grid of thin frames
            tubo(m, [pa + Z * z_, pb + Z * z_], 0.03, DORADA, 5, col=(0.6, 0.45, 0.35))
        for k in range(1, 5):
            tubo(m, [pa.lerp(pb, k / 5) + Z * 0.05, pa.lerp(pb, k / 5) + Z * (P + 0.7 + 0.8 * math.sin(math.pi * k / 5))], 0.03, DORADA, 5, col=(0.6, 0.45, 0.35))
        for s_ in (-1, 1):  # vines hanging from the arches
            colgante(m, polar(R - 0.9, a + s_ * 0.12, P + 1.0), m.rng.uniform(0.6, 1.4), 0.28)
        lampara(m, polar(R - 1.2, a + TAU / n / 2, P + 0.6), 0.12, 0.8)
        foco(polar(R - 1.4, a + TAU / n / 2, P + 0.5), 40)
        maceta(m, polar(R - 1.3, a + 0.12, 0), 0.9, 18)
        colgante(m, polar(R - 0.6, a + TAU / n / 2, P + 1.3), m.rng.uniform(0.8, 1.6), 0.3)
        colgante(m, polar(R - 0.6, a + TAU / n / 4, P + 0.9), m.rng.uniform(0.5, 1.0), 0.26)
    perfil = [(R - 0.1, P + 2.0)] + [((R - 0.4) * math.cos(t) ** 0.9 + 0.35, P + (H - 0.6 - P) * math.sin(t) + 0.4) for t in (0.5, 0.75, 1.0, 1.2, 1.4, math.pi / 2)]
    vs, fs, k = [], [], 48  # S14: the wooden vault just above the golden limbs and arches
    for r_, z_ in perfil:
        vs += [polar(r_, TAU * i / k, z_) for i in range(k)]
    for j in range(len(perfil) - 1):
        fs += [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for i in range(k)]
    m.add(vs, fs, DORADA, (0.72, 0.54, 0.4), fija=True)
    # the carved rosette round the tree's crown (S14: a golden ring of the vault)
    anillo(m, [(2.2, H - 0.8), (3.6, H - 0.55), (3.6, H - 0.35), (2.2, H - 0.45)], 48, DORADA, (1, 1, 1))
    anillo(m, [(3.6, H - 0.55), (4.0, H - 0.6), (4.0, H - 0.45), (3.6, H - 0.35)], 48, METAL, (0.95, 0.72, 0.3))
    # the tree of water: a round bar, its pool, the glowing column and its crown of glowing branches
    anillo(m, [(1.25, 0), (2.05, 0), (2.1, 0.8), (2.3, 0.85), (2.3, 0.92), (1.2, 0.92), (1.2, 0.8)], 48, DORADA, (0.8, 0.62, 0.48))
    disco(m, (0, 0, 0), 1.25, 0.86, AGUALUZ, (1, 1, 1), 32)
    tubo(m, [polar(2.32, TAU * i / 48, 0.88) for i in range(48)], 0.035, AGUALUZ, 4, cerrado=True)
    tubo(m, [Vector((0, 0, 0.8)), Vector((0, 0, 2.6)), Vector((0, 0, 4.4)), Vector((0, 0, 5.2))], lambda k: 0.36 - 0.1 * k, NUCLEO, 16)
    tubo(m, [Vector((0, 0, 0.8)), Vector((0, 0, 2.6)), Vector((0, 0, 4.4)), Vector((0, 0, 5.2))], lambda k: 0.55 - 0.16 * k, CRISTAL, 16, col=(0.5, 0.75, 1.0))
    for i in range(24):  # the column's streaming veins, brighter
        a = TAU * i / 24
        tubo(m, [polar(0.36 - 0.1 * k / 6, a + 0.3 * math.sin(k + i), 0.8 + 4.4 * k / 6) for k in range(7)], 0.03, AGUALUZ, 4)
    for i in range(32):  # S14: the crown of glowing branches fanning out under the vault
        a = TAU * i / 32 + 0.1
        z0 = 5.0 + 0.5 * (i % 3) / 2
        bajo = lambda r: H * math.sqrt(max(0.0, 1 - (r / (R - 0.35)) ** 2)) - 0.45 - 0.15 * (i % 2)  # just under the vault
        brazo = [polar(0.25, a, z0), polar(0.9, a + 0.04, z0 + 0.5)] + [polar(r, a + 0.03 * r, bajo(r)) for r in (2.2, 3.6, 5.0, 6.3, 7.4)]
        tubo(m, brazo, lambda k: 0.13 - 0.1 * k, AGUALUZ, 6)
        tubo(m, brazo[:3], lambda k: 0.06 - 0.03 * k, NUCLEO, 5)
        for s in (-1, 1):
            j = brazo[3]
            tubo(m, [j, j + polar(1.2, a + s * 0.5, 0.15), j + polar(2.2, a + s * 0.7, -0.25)], lambda k: 0.05 - 0.04 * k, AGUALUZ, 5)
    foco((0, 0, 3.5), 250, (0.45, 0.7, 1.0))
    foco((0, 0, 6.0), 200, (0.45, 0.7, 1.0))
    foco((0, -4, 3.0), 300)
    for i in range(10):  # the bar's stools
        a = TAU * i / 10
        silla_tonel(m, polar(2.75, a, 0), a + math.pi, (1.0, 0.92, 0.75))
    # the round tables with their tub chairs, a pot of green on each; the front aisle stays clear
    for i in range(8):
        a = RAD(270 + 22.5 + 45 * i)
        r_ = 5.2 if i % 2 else 5.6
        p = polar(r_, a, 0)
        torno(m, p, [(0.4, 0), (0.42, 0.05), (0.14, 0.12), (0.12, 0.66), (1.05, 0.7), (1.08, 0.78), (0.0, 0.79)], 32, DORADA, (1, 1, 1))
        mata(m, p + Z * 0.8, (0.3, 0.3, 0.3), 10, 0.28)
        torno(m, p + Z * 0.79, [(0.16, 0), (0.2, 0.1), (0.0, 0.1)], 10, PIEDRA, (0.95, 0.92, 0.85))
        for s in range(6):
            u = a + TAU * (s + 0.5) / 6
            silla_tonel(m, p + polar(1.45, u), u + math.pi)
    # the sofas by the glass, left and right (S14), their lilac cushions; shelves and plants
    for a0, a1 in ((RAD(168), RAD(200)), (RAD(340), RAD(372))):
        sofa(m, (0, 0, 0), R - 1.5, a0, a1, 0, 4, tela=(0.9, 0.9, 0.92))
        for k in range(4):
            u = a0 + (a1 - a0) * (k + 0.5) / 4
            with m.con(giro(u, polar(R - 1.35, u, 0.62)) @ Matrix.Rotation(0.3, 4, "Y")):
                caja(m, (0, 0, 0), (0.14, 0.42, 0.38), TELA, m.var((0.72, 0.62, 0.86), 0.06), bisel=0.45)
    estanteria(m, polar(R - 0.9, RAD(190), 0), RAD(190) + math.pi, 1.4, 2.1, 0.4, 4, "frascos")
    for a in (RAD(140), RAD(40), RAD(222), RAD(-40)):
        maceta(m, polar(R - 1.0, a, 0), 1.5, 26)
        orquidea(m, polar(R - 1.7, a + 0.08, 0), 0.9)


# ── S06: the greenhouse round its living tree ────────────────────────────────────────────────────────────────────────

H_R, H_H = 8.0, 6.5


def torre_cultivo(m, p, alto=2.6, n=5):
    """S06's «cultivo vertical (torres)»: round trays stacked on a post, each with its pots of greens."""
    p = Vector(p)
    tubo(m, [p, p + Z * (alto + 0.2)], 0.07, DORADA, 8)
    for k in range(n):
        z = 0.4 + (alto - 0.4) * k / (n - 1)
        r = 0.78 - 0.07 * k
        torno(m, p + Z * z, [(r, 0), (r + 0.03, 0.05), (r, 0.1), (0.0, 0.1)], 20, METAL, (0.95, 0.94, 0.92))
        for i in range(9):
            a = TAU * i / 9 + k
            frondosa(m, p + polar(r * 0.72, a, z + 0.08), 0.38, 7)


def huerto(m):
    """S06's greenhouse: a glass dome on golden ribs, the living tree in the middle carrying the vault in its limbs with
    the glowing water running down its trunk to the round table of pots, the vertical towers, curved benches of pots,
    beds of greens, wisteria hanging from the ribs, a wooden floor."""
    R, H = H_R, H_H
    disco(m, (0, 0, -0.12), R + 0.2, 0.12, TARIMA, (1, 1, 1), 56)
    casquete(m, R, H, 0, TAU, 0.0, math.pi / 2 - 0.04, CRISTAL, (1, 1, 1), 48, 10)
    for i in range(16):
        nervio_cupula(m, R - 0.05, H - 0.05, TAU * i / 16, 0.2, 0.11)
    for t in (0.35, 0.8, 1.15):
        tubo(m, [polar(R * math.cos(t) - 0.08, TAU * i / 48, H * math.sin(t)) for i in range(48)], 0.08, DORADA, 6, cerrado=True)
    torno(m, (0, 0, H - 0.4), [(0.7, 0), (0.8, 0.15), (0.0, 0.4)], 16, DORADA, (1, 1, 1))
    # the living tree: a golden trunk whose six limbs curve up into the vault's ribs
    tr = [Vector((0, 0, 0)), Vector((0.05, 0, 1.2)), Vector((0, 0.05, 2.4)), Vector((0, 0, 3.2))]
    rama(m, tr, [0.95, 0.62, 0.55, 0.55], 14, DORADA, (1, 1, 1), lobulos=5, hondo=0.1)
    for i in range(6):
        a = TAU * i / 6 + 0.3
        limb = [Vector((0, 0, 3.0)), polar(0.9, a, 3.9), polar(2.4, a + 0.08, 4.9), polar(4.2, a + 0.14, 5.6), polar(R * math.cos(0.9) - 0.1, a + 0.2, H * math.sin(0.9))]
        rama(m, limb, [0.4, 0.32, 0.26, 0.2, 0.16], 10, DORADA, (1, 1, 1))
        for j in range(3):
            colgante(m, limb[2 + j % 2] + polar(0.2, a + j), m.rng.uniform(0.4, 1.0), 0.3)
    mata(m, (0, 0, 4.4), (2.2, 2.2, 0.8), 40, 0.6)
    # the water down the trunk (S06: a glowing blue channel into the table)
    a = RAD(-90)
    tubo(m, [polar(0.55, a, 3.5), polar(0.6, a, 2.4), polar(0.62, a, 1.4), polar(0.8, a, 0.85)], 0.12, AGUALUZ, 8)
    tubo(m, [polar(0.66, a, 3.5), polar(0.72, a, 2.4), polar(0.74, a, 1.4), polar(0.92, a, 0.85)], 0.05, NUCLEO, 5)
    foco(polar(1.2, a, 2.0), 40, (0.5, 0.8, 1.0))
    # the round table of pots round the foot of the tree
    anillo(m, [(0.7, 0.72), (1.55, 0.72), (1.6, 0.82), (0.68, 0.82)], 40, DORADA, (1, 1, 1))
    for i in range(8):
        b = TAU * i / 8
        viga(m, polar(1.35, b, 0), polar(1.35, b, 0.72), 0.12, 0.12, mat=DORADA, col=(1, 1, 1))
    for i in range(10):
        b = TAU * i / 10
        torno(m, polar(1.2, b, 0.82), [(0.12, 0), (0.15, 0.2), (0.13, 0.2)], 10, COLOR, (0.95, 0.94, 0.9))
        frondosa(m, polar(1.2, b, 1.0), 0.5, 12)
    # the vertical towers (left in S06's picture) and the curved benches of pots, the beds of greens
    for a, r in ((RAD(205), 3.4), (RAD(160), 4.4), (RAD(130), 5.6)):
        torre_cultivo(m, polar(r, a, 0))
    for a0, a1, rr in ((RAD(212), RAD(254), 3.1), (RAD(286), RAD(328), 3.1), (RAD(100), RAD(150), 3.6), (RAD(30), RAD(80), 3.6), (RAD(150), RAD(185), R - 1.6), (RAD(15), RAD(60), R - 1.6)):
        arco_macizo(m, rr - 0.55, rr + 0.25, 0.62, 0.72, a0, a1, 12, DORADA, (1, 1, 1))
        for k in range(5):
            u = a0 + (a1 - a0) * (k + 0.5) / 5
            viga(m, polar(rr - 0.15, u, 0), polar(rr - 0.15, u, 0.62), 0.1, 0.1, mat=DORADA, col=(1, 1, 1))
            torno(m, polar(rr - 0.15, u, 0.72), [(0.12, 0), (0.16, 0.22), (0.14, 0.22)], 12, COLOR, (0.95, 0.94, 0.9))
            mata(m, polar(rr - 0.15, u, 0.98), (0.34, 0.34, 0.4), 12, 0.36)
        for k in range(4):
            frondosa(m, polar(rr + (0.8 if rr > 3.5 else 1.3), a0 + (a1 - a0) * (k + 0.5) / 4, 0), m.rng.uniform(1.4, 2.0) if rr > 3.5 else 0.9)
    for a0, a1 in ((RAD(70), RAD(110)), (RAD(-140), RAD(-95)), (RAD(260), RAD(290))):
        if abs(a0 - RAD(270)) < 0.4:
            continue  # the camera's path
        bancal(m, R - 3.0, R - 1.8, a0, a1, 0.0, 0.55)
        for k in range(14):
            u = a0 + (a1 - a0) * m.rng.random()
            mata(m, polar(m.rng.uniform(R - 2.9, R - 1.9), u, 0.55), (0.45, 0.45, 0.5), 10, 0.45)
    for i in range(30):  # mid-way: more greens round the tree, the camera's path kept clear
        a, r = m.rng.random() * TAU, m.rng.uniform(3.6, 6.0)
        if abs((a - RAD(270) + math.pi) % TAU - math.pi) > 0.6 and (polar(r, a) - Vector((0, -5.2, 0))).length > 3.0:
            frondosa(m, polar(r, a, 0), m.rng.uniform(0.9, 1.5))
    for i in range(24):  # lush green along the glass
        a = TAU * i / 24
        frondosa(m, polar(R - 1.0, a, 0), m.rng.uniform(2.0, 2.8))
        helecho(m, polar(R - 1.1, a + 0.15, 0), 1.4, a)
    for a, rr, z, n in ((RAD(120), 4.5, 5.0, 10), (RAD(60), 4.5, 5.0, 10), (RAD(232), 3.6, 4.6, 24), (RAD(308), 3.6, 4.6, 24)):  # S06: wisteria from the ribs
        glicinia(m, polar(rr, a, z), 2.2, n)
    foco((0, 0, 4.0), 300)


# ── Each room, its sheet and the sheet's camera ──────────────────────────────────────────────────────────────────────

SALAS = {
    # name: (builder, room radius, sheet, crop (px of the 1536 sheet), eye, target, lens)
    "dormitorio": (dormitorio, D_R, "S13", (8, 102, 517, 366), (-0.9, -2.3, 1.45), (0.2, 3.0, 1.4), 15),
    "comedor": (comedor_s14, C_R, "S14", (382, 617, 750, 802), (0.0, -8.0, 1.7), (0.0, 0.0, 2.9), 14),
    "huerto": (huerto, H_R, "S06", (8, 828, 266, 1012), (0.0, -5.2, 1.4), (0.0, 0.0, 2.1), 17),
}


def render_sala(nombre, salida):
    escena()
    LUCES.clear()
    hacer, R, hoja, caja_px, ojo, mira, lente = SALAS[nombre]
    m = Malla(nombre, 7)
    hacer(m)
    vidrio = {i for i, x in enumerate(m.mat) if x in (CRISTAL, VIDRIO)}
    m.objeto(filtro=lambda i: i not in vidrio)
    if vidrio:
        m.objeto(filtro=lambda i: i in vidrio).visible_shadow = False  # the sun comes in through the glass
    f = Malla("fondo", 3)
    sabana(f, R)
    f.objeto()
    cielo_y_suelo()
    s = bpy.context.scene
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.72, 1.0, 1)
    s.world.node_tree.nodes["Background"].inputs[1].default_value = 0.8
    s.view_settings.exposure = -0.35
    bpy.data.objects["suelo"].location.z = -0.4
    bpy.data.materials["hierba"].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.36, 0.46, 0.1, 1)
    for i, (p, w, c) in enumerate(LUCES):
        o = bpy.data.objects.new(f"luz{i}", bpy.data.lights.new(f"luz{i}", "POINT"))
        o.data.energy, o.data.color, o.data.shadow_soft_size, o.data.use_shadow = w, c, 0.3, False
        o.location = p
        s.collection.objects.link(o)
    x0, y0, x1, y1 = caja_px
    ruta = os.path.join(salida, nombre + ".png")
    cam = s.camera
    cam.data.type, cam.data.lens, cam.data.clip_start, cam.data.clip_end = "PERSP", lente, 0.05, 2000
    cam.location = Vector(ojo)
    cam.rotation_euler = (Vector(mira) - cam.location).to_track_quat("-Z", "Y").to_euler()
    px = int(os.environ.get("PX", "400"))
    s.render.resolution_y, s.render.resolution_x = px, round(px * (x1 - x0) / (y1 - y0))
    s.render.filepath = ruta
    bpy.ops.render.render(write_still=True)
    par(os.path.join(salida, nombre + "-comparacion.jpg"), os.path.join(DIR, hoja + ".jpg"), caja_px, ruta, alto=int(os.environ.get("ALTO", "420")))


if __name__ == "__main__":
    modo, *resto = sys.argv[sys.argv.index("--") + 1:]
    if modo == "exportar":  # each room its own scene: the room near, the painted savanna round it (Berón 21:52)
        os.makedirs(resto[0], exist_ok=True)
        for nombre in (resto[1].split(",") if len(resto) > 1 else SALAS):
            escena()
            LUCES.clear()
            hacer, R = SALAS[nombre][:2]
            m = Malla(nombre, 7)
            hacer(m)
            f = Malla("fondo", 3)
            sabana(f, R)
            ruta = os.path.join(resto[0], f"residencias-{nombre}.glb.gz")
            escribir_glb(ruta, [(nombre, m.objeto(L=0)), ("sabana", f.objeto(L=1))])
            print("GLB", nombre, m.tris(0), f.tris(1), os.path.getsize(ruta), flush=True)
    if modo == "sala":
        os.makedirs(resto[0], exist_ok=True)
        for nombre in (resto[1].split(",") if len(resto) > 1 else SALAS):
            render_sala(nombre, resto[0])
            print("SALA", nombre, flush=True)
