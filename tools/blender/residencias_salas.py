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
#   python3 tools/blender/residencias_salas.py -- vista <out dir> [vivienda-planta,vivienda-interior,...]  (table VISTAS)
#
# Each room is built round its own origin (floor at z = 0, +y away from the sheet's camera); the building places them.
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from residencias_comunitarias import *  # noqa: F401,F403  (the kit, the helpers, par, foto_lejos)
from centro_entrenamiento import bola, maceta, torno
from mobiliario_escuela import en_sitio, hoja, taburete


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


def miel_tex():
    """S04's inner walls and cabinets: smooth honey boards, a soft grain, none of the living wood's dark streaks."""
    n = TEX
    yy, xx = np.mgrid[0:n, 0:n] / n
    w = pnoise(n, 3, 1.2, 1.5, 31) * 0.6
    f = (xx * 9 + w * 0.5) % 1.0
    veta = np.clip(1 - np.abs(f - 0.5) / 0.18, 0, 1)
    col = lerp(np.broadcast_to(c255(228, 168, 92), (n, n, 3)), c255(200, 134, 64), 0.45 * veta)
    col = col * (1 + 0.05 * pnoise(n, 24, 6, 1, 33))[..., None]
    return np.clip(col, 0, 1), normal_de(-veta * 0.2, 1.5)


DORADA = _nuevo("dorada", dorada_tex, 0.35, 0, 0, None, 1.4)
MIEL = _nuevo("miel", miel_tex, 0.4, 0, 0, None, 1.4)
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


# ── N1 (Berón, 22-12-2026, night sheet on white): the human home ─────────────────────────────────────────────────────

def roble_tex():
    """N1's pale oak: the walls, the furniture, a soft straight grain."""
    n = TEX
    yy, xx = np.mgrid[0:n, 0:n] / n
    w = pnoise(n, 4, 1.0, 1.4, 41) * 0.5
    f = (xx * 14 + w * 0.6) % 1.0
    veta = np.clip(1 - np.abs(f - 0.5) / 0.22, 0, 1)
    col = lerp(np.broadcast_to(c255(216, 174, 122), (n, n, 3)), c255(188, 142, 94), 0.4 * veta)
    col = col * (1 + 0.04 * pnoise(n, 20, 5, 1, 43))[..., None]
    return np.clip(col, 0, 1), normal_de(-veta * 0.15, 1.5)


def tablas_tex():
    """N1's floor: long oak boards, a little different each, thin dark joints."""
    n, k = TEX, 6
    yy, xx = np.mgrid[0:n, 0:n] / n
    u = xx * k
    i = np.floor(u).astype(int) % k
    rng = np.random.default_rng(47)
    tinte, desfase = rng.uniform(0.9, 1.08, k), rng.random(k)
    v = (yy + desfase[i]) % 1.0
    veta = pnoise(n, 10, 1, 1.3, 48)
    col = c255(184, 146, 104)[None, None, :] * (tinte[i] * (0.92 + 0.12 * veta))[..., None]
    junta = (np.abs(u - np.round(u)) < 0.03) | (np.abs(v - 0.5) < 0.004)
    col = np.where(junta[..., None], c255(120, 88, 58)[None, None, :], col)
    return np.clip(col, 0, 1), normal_de(-junta.astype(float) * 0.5, 2.0)


ROBLE = _nuevo("roble", roble_tex, 0.45, 0, 0, None, 1.6)
LED = _nuevo("led", None, 0.5, 0, 1.2, (1.0, 0.66, 0.28), 1.0)  # N1's warm strips, amber (the lamps' CALIDEZ burns white)
TABLAS = _nuevo("tablas", tablas_tex, 0.4, 0, 0, None, 2.4)
GRIS = (0.3, 0.3, 0.32)  # the sheet's cut walls, charcoal
CORTE = None  # set by a view: the walls cut at that height and no ceiling (the sheet's cut-away drawings)
FRENTE = None  # set by a view: (degrees, half width): the walls that side are left out to a low rim (N4's cut-away)


def delante(a):
    """Whether the angle a (radians) is in the cut-away's open front."""
    return FRENTE is not None and abs((math.degrees(a) - FRENTE[0] + 180) % 360 - 180) < FRENTE[1]

# N1's plan traced (m, +y north): the wall's inner line from the west round by the north; the glass from the east
# wall's foot round the south to the notch
N1_PLANTA = [(-3.33, 1.97), (-3.03, 2.3), (-1.4, 2.3), (-1.32, 2.44), (1.32, 2.46), (2.98, 2.44), (3.35, 2.02),
             (3.38, 0.35), (3.42, -0.53), (3.2, -1.32), (2.72, -1.89), (2.02, -2.24), (0.88, -2.41), (-0.61, -2.44),
             (-1.93, -2.32), (-2.54, -1.97), (-2.63, -1.14), (-2.89, -0.83), (-3.33, -0.75)]
H_N1 = 2.6


def n1_vidrio(p):
    return (p.y < 0.3 and p.x > 2.0) or (p.y < -1.75 and p.x > -2.6)


def n1_contorno():
    pts = [Vector((x, y, 0)) for x, y in N1_PLANTA]
    n = len(pts)  # Chaikin once: the drawing's rounded corners
    return [q for i in range(n) for q in (pts[i] * 0.75 + pts[(i + 1) % n] * 0.25, pts[i] * 0.25 + pts[(i + 1) % n] * 0.75)]


def brillo(m, pts, r=0.012, cerrado=False):
    """N1's warm LED strips: a thin glowing line."""
    tubo(m, pts, r, LED, 4, cerrado=cerrado)


def arco_n1(m, p0, p1, z0=1.95, z1=2.4, hondo=0.07):
    """N1's arched alcoves: two slim oak pilasters and an arch between them with its glowing edge, on a wall from p0
    to p1 (the room on the left of p0→p1)."""
    p0, p1 = Vector(p0), Vector(p1)
    d = (p1 - p0).normalized()
    nrm = Vector((-d.y, d.x, 0)) * hondo
    for p in (p0, p1):
        caja_eje(m, p + nrm * 0.6, d, 0.14, hondo * 1.2, 0.0, z0)
    arco = [p0.lerp(p1, t) + nrm + Z * (z0 + (z1 - z0) * math.sin(math.pi * t) ** 0.6) for t in [i / 16 for i in range(17)]]
    tubo(m, arco, 0.05, ROBLE, 6, col=(1.05, 1.0, 0.95))
    brillo(m, [q + nrm * 0.5 - Z * 0.05 for q in arco])
    brillo(m, [p0 + nrm * 1.25 + Z * 0.05, p0 + nrm * 1.25 + Z * (z0 - 0.05)])
    brillo(m, [p1 + nrm * 1.25 + Z * 0.05, p1 + nrm * 1.25 + Z * (z0 - 0.05)])


def caja_eje(m, c, d, ancho, fondo, z0, z1, mat=None, col=(1.05, 1.0, 0.95)):
    """A box standing on the floor at c, its width along d."""
    a = math.atan2(d.y, d.x)
    with m.con(giro(a, Vector((c.x, c.y, 0)))):
        caja(m, (0, 0, (z0 + z1) / 2), (ancho, fondo, z1 - z0), mat if mat is not None else ROBLE, col)


def bola_lampara(m, p, r=0.1, pie=0.0):
    p = Vector(p)
    if pie:
        barra(m, p, p + Z * pie, redondo(0.015, 5), METAL, ORO, testa=False)
    bola(m, p + Z * (pie + r), r, 12, 8, mat=CALIDEZ, col=(1, 1, 1))
    foco(p + Z * (pie + r + 0.1), 14)


def cama_n1(m, c):
    """N1's bed: an oak base glowing underneath, the upholstered rounded headboard, white sheets, two white pillows and
    two olive cushions, the grey knitted throw at its foot."""
    with m.con(Matrix.Translation(c)):  # +y: the head
        caja(m, (0, 0, 0.17), (2.0, 2.3, 0.22), ROBLE, (1.05, 1.0, 0.95), bisel=0.35)
        brillo(m, [Vector((sx * 0.97, sy * 1.12, 0.05)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))], 0.02, cerrado=True)
        caja(m, (0, -0.05, 0.42), (1.8, 2.05, 0.3), TELA, (0.97, 0.96, 0.93), bisel=0.35)
        caja(m, (0, -0.25, 0.58), (1.86, 1.6, 0.06), TELA, (0.95, 0.94, 0.9), bisel=0.4)
        caja(m, (0, -0.72, 0.62), (1.9, 0.7, 0.06), TELA, (0.55, 0.53, 0.5), bisel=0.4)  # the knitted throw
        for x in (-0.45, 0.45):
            with m.con(Matrix.Translation((x, 0.82, 0.68)) @ Matrix.Rotation(-0.3, 4, "X")):
                caja(m, (0, 0, 0), (0.75, 0.18, 0.42), TELA, (0.98, 0.97, 0.95), bisel=0.45)
            with m.con(Matrix.Translation((x * 0.75, 0.62, 0.66)) @ Matrix.Rotation(-0.25, 4, "X")):
                caja(m, (0, 0, 0), (0.48, 0.14, 0.4), TELA, (0.42, 0.47, 0.28), bisel=0.45)
        perfil = [(1.08 * math.cos(math.pi * i / 14), 0.95 + 0.28 * math.sin(math.pi * i / 14) ** 0.4) for i in range(15)]
        m.add([Vector((x, 1.12, 0.3)) for x in (1.08, -1.08)] + [Vector((x, 1.12, z)) for x, z in perfil[::-1]][1:-1],
              [tuple(range(15))], TELA, (0.9, 0.86, 0.78), fija=True)
        m.add([Vector((x, 1.2, 0.3)) for x in (1.08, -1.08)] + [Vector((x, 1.2, z)) for x, z in perfil[::-1]][1:-1],
              [tuple(range(15))[::-1]], ROBLE, (1.0, 0.95, 0.9), fija=True)
        tubo(m, [Vector((1.1, 1.16, 0.3))] + [Vector((x * 1.02, 1.16, z + 0.03)) for x, z in perfil] + [Vector((-1.1, 1.16, 0.3))], 0.05, ROBLE, 6, col=(1.05, 1.0, 0.95))


def silla_oficina(m, p, a):
    """N1's desk chair: a beige shell on a gas column, five feet on castors."""
    with m.con(giro(a, p)):  # +x: where it faces
        for k in range(5):
            b = TAU * k / 5
            barra(m, Vector((0, 0, 0.08)), polar(0.3, b, 0.06), redondo(0.022, 5), METAL, (0.55, 0.45, 0.3), testa=False)
            bola(m, polar(0.3, b, 0.03), 0.03, 6, 4, mat=METAL, col=(0.3, 0.3, 0.3))
        barra(m, Vector((0, 0, 0.08)), Vector((0, 0, 0.42)), redondo(0.03, 6), METAL, (0.7, 0.6, 0.45), testa=False)
        caja(m, (0.02, 0, 0.47), (0.48, 0.5, 0.1), TELA, (0.9, 0.86, 0.78), bisel=0.5)
        with m.con(Matrix.Translation((-0.24, 0, 0.78)) @ Matrix.Rotation(0.15, 4, "Y")):
            caja(m, (0, 0, 0), (0.1, 0.48, 0.55), TELA, (0.9, 0.86, 0.78), bisel=0.5)


def butaca_n1(m, p, a):
    """N1's bouclé tub armchair with its olive cushion."""
    with m.con(giro(a, p)):  # +x: where it faces
        torno(m, (0, 0, 0), [(0.36, 0), (0.42, 0.12), (0.43, 0.38), (0.0, 0.4)], 18, TELA, (0.93, 0.9, 0.84))
        arco_macizo(m, 0.3, 0.46, 0.38, 0.75, math.pi * 0.45, math.pi * 1.55, 12, TELA, (0.93, 0.9, 0.84))
        tubo(m, [polar(0.38, math.pi * (0.45 + 1.1 * i / 12), 0.75) for i in range(13)], 0.08, TELA, 8, col=(0.93, 0.9, 0.84))
        with m.con(Matrix.Translation((-0.15, 0, 0.6)) @ Matrix.Rotation(0.3, 4, "Y")):
            caja(m, (0, 0, 0), (0.12, 0.4, 0.34), TELA, (0.42, 0.47, 0.28), bisel=0.45)


def jardinera(m, c, d, largo, fondo=0.45, alto=0.45, plantas=3, flores=False):
    """N1's oak planter boxes, glowing at their foot, full of greens (and purple orchids in some)."""
    c, d = Vector(c), Vector(d).normalized()
    caja_eje(m, c, d, largo, fondo, 0.0, alto)
    for k in range(plantas):
        q = c + d * (largo * ((k + 0.5) / plantas - 0.5)) + Z * alto
        (frondosa if k % 2 else helecho)(m, q, 0.75)
        if flores and k == 0:
            orquidea(m, q - Z * 0.05, 1.1)


def vivienda_n1(m):
    """N1 «vivienda» (Berón 22-12, the night sheet on white): pale oak walls of arched alcoves with warm light in their
    edges, the bed in the middle on its round rug, the curved desk along the west, shelves, the arched door with its
    glowing tree, the round glass bathroom pod, the tree of water in its basin, the armchair and pouf, planters, the
    curved glass wall with its railing round the south and east, and the ceiling's tree of light."""
    cont = n1_contorno()
    n = len(cont)
    zt = CORTE or H_N1
    c0 = Vector((0, 0, 0))
    for i in range(n):  # the oak boards
        m.add([c0, cont[i], cont[(i + 1) % n]], [(0, 1, 2)], TABLAS, (1, 1, 1), fija=True)
    normales = []  # outward at each point (the line runs clockwise: outside is on its left), mitred
    for i in range(n):
        a, b, c = cont[i - 1], cont[i], cont[(i + 1) % n]
        n0, n1 = Vector((a.y - b.y, b.x - a.x, 0)).normalized(), Vector((b.y - c.y, c.x - b.x, 0)).normalized()
        k = (n0 + n1).normalized()
        normales.append(k / max(0.5, k.dot(n1)))
    for i in range(n):  # the floor's slab and the roof's: the sheets' charcoal cut bands
        a, b = cont[i], cont[(i + 1) % n]
        fa, fb = a + normales[i] * 0.28, b + normales[(i + 1) % n] * 0.28
        m.add([c0 - Z * 0.25, fb - Z * 0.25, fa - Z * 0.25], [(0, 1, 2)], COLOR, GRIS, fija=True)
        if not CORTE:
            m.add([c0 + Z * (H_N1 + 0.25), fa + Z * (H_N1 + 0.25), fb + Z * (H_N1 + 0.25)], [(0, 1, 2)], COLOR, GRIS, fija=True)
            m.add([fa + Z * H_N1, fb + Z * H_N1, fb + Z * (H_N1 + 0.25), fa + Z * (H_N1 + 0.25)], [(1, 0, 3, 2)], COLOR, GRIS, fija=True)
    for i in range(n):
        a, b = cont[i], cont[(i + 1) % n]
        na, nb = normales[i], normales[(i + 1) % n]
        if n1_vidrio((a + b) / 2):
            zv = 1.0 if CORTE and (a + b).y / 2 < -1.0 else zt  # the cut-away drawings: the front glass cut at the railing
            m.add([a + Z * 0.08, b + Z * 0.08, b + Z * zv, a + Z * zv], [(0, 1, 2, 3)], CRISTAL, (0.85, 0.93, 1.0), fija=True)
            m.add([a, b, b + Z * 0.08, a + Z * 0.08], [(0, 1, 2, 3)], ROBLE, (1.0, 0.95, 0.9), fija=True)
            m.add([a + na * 0.08 - Z * 0.25, b + nb * 0.08 - Z * 0.25, b + nb * 0.08, a + na * 0.08], [(1, 0, 3, 2)], COLOR, GRIS, fija=True)
            if CORTE:
                m.add([a + Z * zv, b + Z * zv, b + nb * 0.08 + Z * zv, a + na * 0.08 + Z * zv], [(0, 1, 2, 3)], COLOR, GRIS, fija=True)
        else:
            m.add([a, b, b + Z * zt, a + Z * zt], [(0, 1, 2, 3)], ROBLE, (1.05, 0.95, 0.84), fija=True)
            m.add([a + na * 0.28 - Z * 0.25, b + nb * 0.28 - Z * 0.25, b + nb * 0.28 + Z * zt, a + na * 0.28 + Z * zt], [(1, 0, 3, 2)], COLOR, GRIS, fija=True)
            m.add([a + Z * zt, b + Z * zt, b + nb * 0.28 + Z * zt, a + na * 0.28 + Z * zt], [(0, 1, 2, 3)], COLOR, GRIS, fija=True)
    # the glass wall's oak ribs, sill and railing (handrail glowing underneath)
    vid = [q for i, q in enumerate(cont) if n1_vidrio((q + cont[(i + 1) % n]) / 2) or n1_vidrio((q + cont[i - 1]) / 2)]
    for q in vid[1:-1]:
        o = (q - c0).normalized()
        if CORTE and q.y < -1.0:
            tubo(m, [q - o * 0.03, q - o * 0.03 + Z * 0.98], 0.04, ROBLE, 6, col=(1.05, 1.0, 0.95))
        else:  # the ribs arch inward into the ceiling's glass band (N1 elevations: a vaulted glass wall)
            tubo(m, [q - o * 0.03, q - o * 0.03 + Z * 1.9, q - o * 0.14 + Z * 2.38, q - o * 0.45 + Z * min(zt, H_N1) - Z * 0.02][:None if not CORTE else 2] + ([q - o * 0.03 + Z * (zt - 0.02)] if CORTE else []), 0.04, ROBLE, 6, col=(1.05, 1.0, 0.95))
    if not CORTE:
        tubo(m, [q - (q - c0).normalized() * 0.04 + Z * 1.6 for q in vid], 0.03, ROBLE, 5, col=(1.05, 1.0, 0.95))
    rail = [q - (q - c0).normalized() * 0.16 for q in vid]
    tubo(m, [q + Z * 0.95 for q in rail], 0.045, ROBLE, 6, col=(1.1, 1.0, 0.9))
    brillo(m, [q + Z * 0.91 - (q - c0).normalized() * 0.02 for q in rail])
    for q in rail[::2]:
        barra(m, q, q + Z * 0.95, redondo(0.018, 5), METAL, ORO, testa=False)
    for a, b in zip(rail, rail[1:]):
        m.add([a + Z * 0.12, b + Z * 0.12, b + Z * 0.88, a + Z * 0.88], [(0, 1, 2, 3)], CRISTAL, (0.85, 0.95, 1.0), fija=True)
    tubo(m, [q + Z * 0.04 for q in vid], 0.02, CALIDEZ, 4)
    # the walls' arched alcoves (N1 elevations): shelves, door, niche and pod on the north; the desk on the west
    for p0, p1 in (((-2.98, 2.3), (-1.45, 2.3)), ((-0.42, 2.45), (0.95, 2.45)), ((0.95, 2.45), (1.6, 2.45)), ((1.6, 2.45), (3.05, 2.44)),
                   ((-3.33, -0.6), (-3.33, 1.9)), ((3.37, 0.4), (3.37, 1.95))):
        a_, b_ = Vector((*p0, 0)), Vector((*p1, 0))
        if p0[0] == p1[0]:  # west wall runs south→north (room east of it), east wall north→south
            a_, b_ = (b_, a_) if p0[0] < 0 else (a_, b_)
        else:
            a_, b_ = b_, a_  # the north wall runs east→west (room south of it)
        arco_n1(m, a_, b_)
    for x0, x1, y in ((-1.45, -0.42, 2.38), ):  # the plain wall between shelves and door: a slim branch of light
        brillo(m, [Vector((x0 + 0.1, y - 0.06, 0.2)), Vector(((x0 + x1) / 2, y - 0.06, 1.6)), Vector((x1 - 0.1, y - 0.06, 2.3))])
    # 1: the bed, its nightstands with their ball lamps, the round rug
    # (0.25 m off the north wall more than the drawing: the way from the door round the bed's head to the desk)
    disco(m, (-0.26, -0.85, 0), 1.45, 0.015, TRENZADO, (0.78, 0.8, 0.85), 48)
    cama_n1(m, Vector((-0.23, 0.14, 0)))
    for x in (-1.45, 1.05):
        torno(m, (x, 1.0, 0), [(0.24, 0), (0.24, 0.5), (0.0, 0.52)], 16, ROBLE, (1.05, 1.0, 0.95))
        brillo(m, [Vector((x, 1.0, 0.04)) + polar(0.245, TAU * i / 16) for i in range(16)], 0.012, cerrado=True)
        bola_lampara(m, (x, 1.0, 0.52), 0.11)
    # the curved desk along the west wall, its screen, lamp, drawers, chair; the shelves over it
    camino = [Vector(v) for v in ((-3.0, -0.55, 0), (-3.0, 0.4, 0), (-2.93, 0.9, 0), (-2.72, 1.25, 0), (-2.38, 1.45, 0))]
    for a, b in zip(camino, camino[1:]):
        d = (b - a).normalized()
        nn = Vector((-d.y, d.x, 0)) * 0.3
        m.add([a + nn + Z * 0.76, a - nn + Z * 0.76, b - nn + Z * 0.76, b + nn + Z * 0.76], [(0, 1, 2, 3)], ROBLE, (1.1, 1.04, 0.98), fija=True)
        m.add([a - nn + Z * 0.7, b - nn + Z * 0.7, b - nn + Z * 0.76, a - nn + Z * 0.76], [(0, 1, 2, 3)], ROBLE, (1.0, 0.95, 0.9), fija=True)
    brillo(m, [q - Vector((-(camino[min(i + 1, 4)] - camino[max(i - 1, 0)]).normalized().y, (camino[min(i + 1, 4)] - camino[max(i - 1, 0)]).normalized().x, 0)) * 0.3 + Z * 0.69 for i, q in enumerate(camino)])
    caja(m, (-3.0, -0.3, 0.36), (0.55, 0.5, 0.7), ROBLE, (1.05, 1.0, 0.95))
    caja(m, (-2.55, 1.3, 0.36), (0.4, 0.45, 0.7), ROBLE, (1.05, 1.0, 0.95))
    for z in (0.15, 0.38, 0.6):
        caja(m, (-2.72, -0.3, z), (0.01, 0.4, 0.015), METAL, ORO)
    caja(m, (-3.2, 0.55, 1.05), (0.04, 0.62, 0.4), PANTALLA, (0.6, 0.8, 1.0))
    barra(m, Vector((-3.2, 0.55, 0.76)), Vector((-3.2, 0.55, 0.86)), redondo(0.02, 5), METAL, (0.3, 0.3, 0.3), testa=False)
    caja(m, (-2.85, 0.5, 0.78), (0.18, 0.45, 0.02), METAL, (0.85, 0.85, 0.85))
    bola_lampara(m, (-2.75, 1.15, 0.76), 0.09, 0.12)
    silla_oficina(m, Vector((-2.55, 0.0, 0)), RAD(180))
    for z in (1.35, 1.8):  # the shelves over the desk's north end
        tubo(m, [Vector((-3.25, 0.7, z)), Vector((-3.2, 1.4, z)), Vector((-2.9, 1.95, z)), Vector((-2.4, 2.2, z))], 0.05, ROBLE, 6, col=(1.05, 1.0, 0.95))
        brillo(m, [Vector((-3.2, 0.7, z - 0.05)), Vector((-3.15, 1.4, z - 0.05)), Vector((-2.85, 1.9, z - 0.05)), Vector((-2.4, 2.15, z - 0.05))])
    for q in (Vector((-3.2, 0.9, 1.4)), Vector((-3.1, 1.5, 1.4)), Vector((-2.8, 2.0, 1.85))):
        caja(m, q + Z * 0.12, (0.18, 0.3, 0.22), LIBROS, (1, 1, 1))
    colgante(m, Vector((-3.0, 1.9, 2.3)), 1.0, 0.3)
    maceta(m, (-2.95, 1.75, 1.85), 0.4, 10)
    # the shelves on the north wall's west part: cupboards below, open shelves, books, boxes, a hanging plant
    caja(m, (-2.2, 2.08, 0.35), (1.5, 0.42, 0.7), ROBLE, (1.05, 1.0, 0.95))
    for x in (-2.58, -1.83):
        caja(m, (x, 1.865, 0.35), (0.01, 0.02, 0.62), ROBLE, (0.75, 0.62, 0.48))
    for z in (1.05, 1.45, 1.85):
        caja(m, (-2.2, 2.12, z), (1.5, 0.34, 0.04), ROBLE, (1.05, 1.0, 0.95))
        brillo(m, [Vector((-2.92, 1.96, z - 0.03)), Vector((-1.48, 1.96, z - 0.03))])
        for k in range(4):
            x = -2.75 + 0.38 * k
            if (k + int(z * 10)) % 3 == 0:
                maceta(m, (x, 2.12, z + 0.02), 0.3, 8)
            else:
                caja(m, (x, 2.15, z + 0.13), (0.26, 0.22, 0.24), LIBROS if k % 2 else COLOR, (1, 1, 1) if k % 2 else (0.95, 0.93, 0.88))
    for x in (-2.95, -1.45):
        caja(m, (x, 2.12, 1.25), (0.04, 0.34, 1.6), ROBLE, (1.05, 1.0, 0.95))
    colgante(m, Vector((-2.0, 2.15, 2.25)), 1.3, 0.32)
    frondosa(m, (-2.3, 2.12, 1.87), 0.5, 18)
    # the arched door with its glowing tree, the little niche of shelves beside it
    pd = Vector((0.27, 2.43, 0))
    arco_p = [pd + Vector((0.5 * math.cos(math.pi * i / 12), 0, 1.75 + 0.38 * math.sin(math.pi * i / 12))) for i in range(13)]
    m.add([pd + Vector((-0.5, -0.02, 0)), pd + Vector((0.5, -0.02, 0))] + [q - Vector((0, 0.02, 0)) for q in arco_p[1:-1]], [tuple(range(13))], ROBLE, (0.9, 0.8, 0.66), fija=True)
    tubo(m, [pd + Vector((0.5, -0.04, 0))] + [q - Vector((0, 0.04, 0)) for q in arco_p] + [pd + Vector((-0.5, -0.04, 0))], 0.05, ROBLE, 6, col=(1.05, 1.0, 0.95))
    tronco = [pd + Vector((0, -0.05, 0.05)), pd + Vector((0, -0.05, 1.1))]
    brillo(m, tronco, 0.012)
    for s in (-1, 1):
        brillo(m, [pd + Vector((0, -0.05, 1.0)), pd + Vector((0.18 * s, -0.05, 1.5)), pd + Vector((0.3 * s, -0.05, 2.0))], 0.01)
        brillo(m, [pd + Vector((0.09 * s, -0.05, 1.3)), pd + Vector((0.08 * s, -0.05, 1.9))], 0.008)
    bola(m, pd + Vector((0.38, -0.08, 1.0)), 0.025, 6, 4, mat=METAL, col=ORO)
    for z in (0.9, 1.3, 1.7):
        caja(m, (1.28, 2.3, z), (0.55, 0.28, 0.03), ROBLE, (1.05, 1.0, 0.95))
        brillo(m, [Vector((1.03, 2.16, z - 0.02)), Vector((1.53, 2.16, z - 0.02))])
        caja(m, (1.2, 2.32, z + 0.1), (0.16, 0.16, 0.16), COLOR, (0.95, 0.93, 0.88))
    caja(m, (1.28, 2.25, 0.3), (0.6, 0.38, 0.6), ROBLE, (1.05, 1.0, 0.95))
    bola_lampara(m, (1.12, 2.15, 0.6), 0.1)
    bola_lampara(m, (-3.05, 2.0, 0.0), 0.12, 0.35)
    # the round glass bathroom pod (shower, toilet, basin) in the north-east corner
    x0, x1, y0, y1, rr = 1.68, 3.3, 0.42, 2.4, 0.6
    linea = [Vector((x1, y0, 0)), Vector((x0 + rr, y0, 0))] + [Vector((x0 + rr, y0 + rr, 0)) + polar(rr, RAD(270 - 90 * k / 8)) for k in range(9)] + [Vector((x0, y1, 0))]
    for a, b in zip(linea, linea[1:]):
        m.add([a + Z * 0.06, b + Z * 0.06, b + Z * 2.15, a + Z * 2.15], [(0, 1, 2, 3)], CRISTAL, (0.82, 0.9, 1.0), fija=True)
    tubo(m, [q + Z * 2.18 for q in linea], 0.06, ROBLE, 6, col=(1.05, 1.0, 0.95))
    brillo(m, [q + Z * 2.12 - Vector((0.02, -0.02, 0)) for q in linea])
    tubo(m, [q + Z * 0.04 for q in linea], 0.025, AGUALUZ, 4)
    for q in linea[::2]:
        barra(m, q, q + Z * 2.15, redondo(0.015, 4), METAL, (0.75, 0.75, 0.78), testa=False)
    techo_pod = [Vector((x1, y1, 2.2))] + [q + Z * 2.2 for q in linea]
    m.add(techo_pod, [tuple(range(len(techo_pod)))], COLOR, (0.78, 0.8, 0.82), fija=True)
    piso_pod = [Vector((x1, y1, 0.02))] + [q + Z * 0.02 for q in linea]
    m.add(piso_pod, [tuple(range(len(piso_pod)))[::-1]], COLOR, (0.62, 0.64, 0.66), fija=True)
    with m.con(giro(RAD(-90), (2.95, 2.1, 0))):  # the toilet, against the north wall
        torno(m, (0, 0, 0), [(0.17, 0), (0.19, 0.25), (0.21, 0.4), (0.0, 0.42)], 14, PIEDRA, BLANCO)
        caja(m, (-0.26, 0, 0.58), (0.16, 0.38, 0.4), PIEDRA, BLANCO)
    caja(m, (3.1, 1.35, 0.42), (0.38, 0.6, 0.84), ROBLE, (1.05, 1.0, 0.95))  # the basin's cabinet, the mirror
    torno(m, (3.05, 1.35, 0.84), [(0.2, 0), (0.22, 0.1), (0.0, 0.1)], 14, PIEDRA, BLANCO)
    caja(m, (3.3, 1.35, 1.45), (0.03, 0.5, 0.6), METAL, (0.75, 0.85, 0.9))
    barra(m, Vector((2.3, 1.0, 0.1)), Vector((2.3, 1.0, 2.05)), redondo(0.015, 5), METAL, (0.85, 0.85, 0.88), testa=False)
    torno(m, (2.3, 1.0, 1.98), [(0.12, 0), (0.12, 0.02), (0.0, 0.03)], 12, METAL, (0.85, 0.85, 0.88))
    frondosa(m, (2.7, 2.15, 2.2), 0.35, 16)
    # the tree of water in its round basin (east, by the glass)
    pf = Vector((2.55, -0.72, 0))
    torno(m, pf, [(0.52, 0), (0.55, 0.32), (0.45, 0.35), (0.42, 0.25), (0.0, 0.25)], 24, ROBLE, (1.05, 1.0, 0.95))
    brillo(m, [pf + polar(0.555, TAU * i / 24, 0.2) for i in range(24)], 0.012, cerrado=True)
    disco(m, pf, 0.42, 0.02, AGUALUZ, (1, 1, 1), 24, 0.27)
    tubo(m, [pf + Z * 0.25, pf + Z * 0.8, pf + Z * 1.25], lambda k: 0.07 - 0.03 * k, AGUALUZ, 8)
    tubo(m, [pf + Z * 0.25, pf + Z * 1.25], 0.025, NUCLEO, 6)
    for k in range(8):
        a = TAU * k / 8
        tubo(m, [pf + Z * 1.2, pf + polar(0.22, a, 1.38), pf + polar(0.4, a, 1.3)], 0.025, AGUALUZ, 5)
    mata(m, pf + Z * 1.45, (0.5, 0.5, 0.2), 14, 0.35)
    for k in range(6):
        colgante(m, pf + polar(0.42, TAU * k / 6, 1.32), m.rng.uniform(0.2, 0.45), 0.2)
    foco(pf + Z * 0.9, 40, (0.5, 0.75, 1.0))
    for k in range(3):
        helecho(m, pf + polar(0.35, RAD(200 + 50 * k), 0.25), 0.55)
    # the pouf, the bouclé armchair, the planters by the glass
    torno(m, (1.6, -0.55, 0), [(0.3, 0), (0.34, 0.08), (0.34, 0.36), (0.3, 0.42), (0.0, 0.43)], 20, TELA, (0.93, 0.9, 0.84))
    butaca_n1(m, Vector((1.12, -1.6, 0)), RAD(125))
    jardinera(m, (-1.9, -1.72, 0), (1, -0.4, 0), 1.1, plantas=3)
    jardinera(m, (0.1, -2.05, 0), (1, 0, 0), 1.0, fondo=0.4, plantas=2)
    jardinera(m, (2.55, -1.55, 0), (-0.6, 1, 0), 0.9, plantas=2, flores=True)
    jardinera(m, (-3.0, -0.45, 0), (0, 1, 0), 0.0001, plantas=0)
    orquidea(m, (-2.3, -1.45, 0.45), 1.0)
    # the ceiling: oak, a glass band along the curved wall, the tree of light (N1 «techo»)
    if CORTE is None:
        cc = Vector((0.1, 0.05, H_N1))
        for i in range(n):
            a, b = cont[i] + Z * H_N1, cont[(i + 1) % n] + Z * H_N1
            if n1_vidrio((a + b) / 2):
                a2, b2 = a + (cc - a).normalized() * 0.45, b + (cc - b).normalized() * 0.45
                m.add([cc, b2, a2], [(0, 1, 2)], ROBLE, (0.78, 0.66, 0.54), fija=True)
                m.add([a2, b2, b, a], [(0, 1, 2, 3)], CRISTAL, (0.8, 0.9, 1.0), fija=True)
            else:
                m.add([cc, b, a], [(0, 1, 2)], ROBLE, (0.78, 0.66, 0.54), fija=True)
    if CORTE:  # the cut-away drawings show no ceiling
        return
    zc = H_N1 - 0.06
    cc = Vector((0.1, 0.05, zc))
    torno(m, cc - Z * 0.02, [(0.38, 0), (0.42, 0.04), (0.0, 0.06)][::-1], 24, ROBLE, (1.05, 1.0, 0.95))
    brillo(m, [cc + polar(0.3, TAU * i / 24, -0.04) for i in range(24)], 0.02, cerrado=True)
    bola(m, cc - Z * 0.05, 0.12, 12, 6, mat=CALIDEZ, col=(1, 1, 1))
    ramas = [[(0.1, 0.4), (0.0, 1.1), (-0.6, 1.8), (-1.5, 2.25)], [(0.0, 1.1), (0.15, 1.8), (-0.1, 2.4)], [(0.0, 1.1), (0.7, 1.8), (1.4, 2.35)],
             [(0.7, 1.8), (2.4, 2.2)], [(-0.6, 1.8), (-2.5, 2.1)], [(-0.3, 0.3), (-1.6, 0.9), (-3.2, 1.3)], [(0.5, 0.3), (1.7, 0.8), (3.3, 1.0)],
             [(-0.3, -0.25), (-1.4, -1.0), (-2.4, -1.8)], [(0.0, -0.35), (-0.4, -1.4), (-0.9, -2.3)], [(0.25, -0.35), (0.6, -1.4), (0.8, -2.3)],
             [(0.5, -0.25), (1.6, -1.0), (2.4, -1.8)], [(0.6, -0.1), (2.0, -0.4), (3.2, -0.9)]]
    for r_ in ramas:
        pts = [Vector((x, y, zc)) for x, y in r_]
        if len(pts) > 2:  # curve them like the drawing's branches
            pts = [pts[0]] + [q for a, b in zip(pts, pts[1:]) for q in (a.lerp(b, 0.5) + Vector((-(b - a).y, (b - a).x, 0)) * 0.16,)] + [pts[-1]]
        tubo(m, pts, 0.06, ROBLE, 6, col=(1.0, 0.9, 0.78))
        for lado in (-1, 1):
            brillo(m, [q - Z * 0.05 + Vector((0.035 * lado, 0.035 * lado, 0)) for q in pts], 0.009)
    brillo(m, [q - (q - c0).normalized() * 0.08 + Z * (zc - 0.02) for q in cont], 0.015, cerrado=True)
    for q in cont[::4]:  # the little round lights round the edge
        if not n1_vidrio(q):
            bola(m, q - (q - c0).normalized() * 0.35 + Z * (zc - 0.03), 0.04, 8, 4, mat=CALIDEZ, col=(1, 1, 1))
    for p in ((-1.4, 0.8), (1.3, 0.6), (-1.0, -1.2), (1.0, -1.0)):
        foco(Vector((p[0], p[1], 2.2)), 25)


# ── N3–N5 (Berón, 22-12-2026, the night sheets on black): kitchen, lounge, bathroom, one round shell ──────────────────

NOCHE_V = _nuevo("noche", None, 1.0, 0, 1.0, (0.004, 0.008, 0.03), 1.0)
VENTANA_N = _nuevo("ventanan", None, 0.3, 0, 1.0, (0.01, 0.05, 0.26), 1.0)  # its base goes black when rendered (NEGRAS)  # the windows' glass, lit blue from beyond
VITRAL = _nuevo("vitral", None, 0.3, 0, 0.55, (0.02, 0.12, 0.6), 1.0)  # the oculus' and keystones' leaves of blue glass  # the windows' night glass, navy
HOJA_AGUA = _nuevo("hojagua", None, 0.4, 0, 0.16, (0.18, 0.45, 1.0), 1.0)  # the glass palm's leaves, lit pale blue
NEVERA = _nuevo("nevera", None, 0.2, 0, 1.0, (0.12, 0.35, 0.85), 1.0)  # the fridge's glowing glass doors
FUEGO = _nuevo("fuego", None, 0.5, 0, 1.0, (1.0, 0.3, 0.03), 1.0)  # the oven's fire
VITRAL_N5 = _nuevo("vitral5", None, 0.3, 0, 0.9, (0.04, 0.26, 1.0), 1.0)  # N5's fans: bright blue glass (NEGRAS)
LUZ_SUELO = _nuevo("luzsuelo", None, 0.05, 0, 0.9, (0.05, 0.3, 1.0), 1.0)  # N5's flower of light in the floor, softer
CRISTAL_D = _nuevo("cristald", None, 0.02, 0, 0, (0.7, 0.85, 1.0), 1.0, alfa=0.09)  # N5's clear shower glass
VENTANA_N5 = _nuevo("ventanan5", None, 0.3, 0, 1.0, (0.003, 0.015, 0.085), 1.0)  # N5's darker night glass (NEGRAS too)
CORTE_ORO = _nuevo("corteoro", None, 0.5, 0, 0.5, (0.85, 0.48, 0.18), 1.0)  # a section's cut face (no light reaches it)
MORADO_LUZ = _nuevo("moradoluz", None, 0.3, 0, 1.6, (0.62, 0.22, 1.0), 1.0)  # S15's workshop crystals
ORO_LUZ = _nuevo("oroluz", None, 0.3, 0, 1.1, (1.0, 0.58, 0.18), 1.0)  # N5's amber veins in the night glass
ORO_N = (1.3, 1.08, 0.74)  # the night sheets' golden wood, lit


def ventana_arbol(m, c, d, ancho, z0, z1, brote=True, ciega=False, vena=None, vidrio=None):
    """N3–N5's arched window, curved with the round wall it sits in: night glass lit blue in a golden frame, stars beyond
    it, a glowing tree of veins in it (the sheets' blue tracery), golden mullions in the big ones. c: the sill's middle
    on the wall (the wall is the circle through c round the room's middle); d is kept for the callers, unused.
    ciega: a wooden leaf instead of the glass (the door's). vena: the veins' material (blue light, or N5's amber)."""
    vena, vidrio = vena or AGUALUZ, vidrio or VENTANA_N
    c = Vector(c)
    rr, ac = Vector((c.x, c.y)).length, math.atan2(c.y, c.x)
    P = lambda u, z, off=0.0: polar(rr - off, ac + u / rr, z)
    w = ancho / 2
    zs = z1 - w  # the arch springs here
    alto = lambda u: zs + math.sqrt(max(0.0, w * w - u * u))
    n = 16
    for i in range(n):
        u0, u1 = -w + ancho * i / n, -w + ancho * (i + 1) / n
        m.add([P(u0, z0), P(u1, z0), P(u1, alto(u1)), P(u0, alto(u0))], [(0, 1, 2, 3)], DORADA if ciega else vidrio, (1.15, 0.92, 0.62) if ciega else (1, 1, 1), fija=True)
    perfil = [(-w, z0), (-w, zs)] + [(w * math.cos(math.pi * (1 - i / 16)), zs + w * math.sin(math.pi * i / 16)) for i in range(1, 16)] + [(w, zs), (w, z0)]
    tubo(m, [P(u, z, 0.05) for u, z in perfil], 0.085, DORADA, 6, col=ORO_N)
    if ciega:
        return
    for k in range(int(ancho * 9)):  # the night's little stars beyond the glass
        u, z = m.rng.uniform(-w * 0.9, w * 0.9), m.rng.uniform(z0 + 0.1, z1 - 0.1)
        if z < alto(u) - 0.05:
            bola(m, P(u, z, 0.01), 0.012, 4, 2, mat=NUCLEO, col=(1, 1, 1))
    if brote and ancho > 2.0:  # the big windows' golden tracery: a trunk of mullions branching into the arch
        tubo(m, [P(0, z0, 0.04), P(0, z0 + (zs - z0) * 0.6, 0.04)], 0.045, DORADA, 6, col=ORO_N)
        for b in (0.15, 0.38, 0.62, 0.85):
            b *= math.pi
            q0, q2 = (0.0, z0 + (zs - z0) * 0.5), (w * math.cos(b), zs + w * math.sin(b))
            q1 = (q2[0] * 0.25, (q0[1] + q2[1]) / 2 + 0.25)
            tubo(m, [P((1 - t) ** 2 * q0[0] + 2 * t * (1 - t) * q1[0] + t * t * q2[0], (1 - t) ** 2 * q0[1] + 2 * t * (1 - t) * q1[1] + t * t * q2[1], 0.06) for t in (0, 0.25, 0.5, 0.75, 1.0)], 0.05, DORADA, 6, col=ORO_N)
    if brote:  # the tree of veins: a trunk from the sill forking twice and again into the arch, twigs at the ends
        def rama_v(u, z, ang, largo, nivel):
            u1, z1_ = u + largo * math.cos(ang), z + largo * math.sin(ang)
            if z1_ > alto(u1) - 0.06 or abs(u1) > w - 0.05:  # keep inside the glass
                f = 0.6
                u1, z1_ = u + largo * f * math.cos(ang), z + largo * f * math.sin(ang)
            tubo(m, [P(u, z, 0.02), P((u + u1) / 2 + 0.03 * math.cos(ang + 1.2), (z + z1_) / 2, 0.02), P(u1, z1_, 0.02)], 0.016 if nivel < 2 else 0.01, vena, 4)
            if nivel < 3:
                for d_ in (-0.42, 0.42):
                    rama_v(u1, z1_, ang + d_ + m.rng.uniform(-0.1, 0.1), largo * 0.72, nivel + 1)
        tronco = (zs - z0) * 0.5 + 0.15
        tubo(m, [P(0, z0, 0.02), P(0, z0 + tronco, 0.02)], 0.018, vena, 4)
        largo0 = min(w * 0.75, (z1 - z0 - tronco) * 0.38)
        for d_ in (-0.5, 0.0, 0.5):
            rama_v(0.0, z0 + tronco, math.pi / 2 + d_, largo0, 1)


def columna_n(m, R, a, H, copa=True, inclina=0.0):
    """N3–N5's tree column: a golden trunk flaring into roots, bowing as it climbs (inclina: degrees along the wall at
    its top), a blue light up its face, a lantern, leaves on top."""
    pc = polar(R - 0.2, a)
    sube = [polar(R - 0.2, a + RAD(inclina) * t ** 2, H * t) for t in (0.15, 0.45, 0.75, 1.0)]
    rama(m, [pc + polar(0.05, a)] + sube, [0.42, 0.28, 0.24, 0.25, 0.22], 12, DORADA, ORO_N, lobulos=4)
    for k in range(5):  # the roots flaring over the floor
        b = a + math.pi + RAD(-72 + 36 * k)
        tubo(m, [pc + Z * 0.55, pc + polar(0.28, b, 0.16), pc + polar(0.55, b, 0.02)], lambda j: 0.12 - 0.07 * j, DORADA, 6, col=ORO_N)
    f = pc - polar(0.25, a)
    tubo(m, [f + Z * 0.35, f + Z * (H - 0.3)], 0.02, AGUALUZ, 4)  # the blue light running up the trunk
    lin = polar(R - 0.5, a, 1.95)  # the lantern
    torno(m, lin, [(0.0, -0.11), (0.05, -0.06), (0.055, 0.05), (0.03, 0.11), (0.0, 0.12)], 10, LED, (1, 1, 1))
    foco(polar(R - 0.85, a, 1.95), 30)
    if copa:  # the crown of big leaves where the column meets the arches, greens trailing from it
        for k in range(4):
            mata(m, pc + polar(0.2, a + RAD(-60 + 40 * k), H + 0.05 + 0.15 * (k % 2)), (0.5, 0.45, 0.45), 8, 0.42)
        for k in range(3):
            frondosa(m, pc - polar(0.25, a) + polar(0.3, a + math.pi / 2 * (k - 1), H + 0.2), 0.7, 7)
        for s_ in (-1, 1):
            colgante(m, polar(R - 0.45, a + s_ * 0.07, H - 0.1), m.rng.uniform(0.5, 1.1), 0.26)


def arco_n(m, R, a0, a1, z0, z1, r=0.13):
    """A golden branch along the wall from (a0, z0) rising to (a1, z1), the arch's apex."""
    pts = [polar(R - 0.22, a0 + (a1 - a0) * t, z0 + (z1 - z0) * math.sin(math.pi / 2 * t)) for t in (i / 10 for i in range(11))]
    tubo(m, pts, lambda k: r * (1 - 0.45 * k), DORADA, 6, col=ORO_N)
    return pts


N_INT, N_DIAG = 20, 45  # the inner columns at an axis ±20°, the corner columns on the diagonals


def sala_n(m, R, H, ejes, oculo=1.5, grande=0.75, sin_ventana=()):
    """The round shell the three night sheets share (unrolled, each elevation is one quarter): honey floor with blue
    rings, a tree column on each diagonal and two either side of each axis; their branches make one great arch over the
    quarter, a blue glass keystone at its apex; arched windows of navy glass with glowing trees in the side bays; the
    centre bay's kind per axis ('ventana', 'puerta', 'ciega'); a ring beam with greens; a ribbed ceiling round the oculus.
    H: the columns' tops; the arches' apex is H + 0.75, the ring beam above it."""
    za, zr = H + 0.55, H + 0.95
    disco(m, (0, 0, 0), R + 0.05, 0.15, TARIMA, (1.2, 0.98, 0.72), 64, z=-0.15)
    for r_ in (1.65, 2.75, R - 0.9):  # the floor's blue rings
        tubo(m, [polar(r_, TAU * i / 72, 0.012) for i in range(72)], 0.022, AGUALUZ, 4, cerrado=True)
    n = 144  # the wall behind it all: golden wood to the counters, night glass above (the sheets' dark bays)
    for i in range(n):
        a, b = TAU * i / n, TAU * (i + 1) / n
        m.add([polar(R, a), polar(R, b), polar(R, b, 0.95), polar(R, a, 0.95)], [(0, 3, 2, 1)], DORADA, (1.05, 0.85, 0.6), fija=True)
        m.add([polar(R, a, 0.95), polar(R, b, 0.95), polar(R, b, zr + 0.3), polar(R, a, zr + 0.3)], [(0, 3, 2, 1)], NOCHE_V, (1, 1, 1), fija=True)
    for a0, tipo in ejes:
        for s_ in (-1, 1):
            # the side bays' windows, between the inner and the corner columns
            ac = RAD(a0 + s_ * (N_INT + N_DIAG) / 2)
            ancho = 2 * R * math.sin(RAD(N_DIAG - N_INT) / 2) * 0.78
            if all(abs((a0 + s_ * (N_INT + N_DIAG) / 2 - v + 180) % 360 - 180) > 1 for v in sin_ventana):
                ventana_arbol(m, polar(R - 0.03, ac), polar(1, ac + math.pi / 2), ancho, 0.95, H - 0.25)
            columna_n(m, R, RAD(a0 + s_ * N_INT), H - 0.5, copa=False, inclina=-s_ * 4)
            # the great arch from the corner column to the apex, the inner arch from the inner column, the bay's arch
            gran = arco_n(m, R, RAD(a0 + s_ * N_DIAG), RAD(a0), H - 0.1, za, 0.2)
            for j in (3, 6):  # greens growing on the great arch, trailing into the bays
                frondosa(m, gran[j] - polar(0.15, RAD(a0)) + Z * 0.1, 0.55, 6)
                colgante(m, gran[j] - polar(0.25, RAD(a0)), m.rng.uniform(0.4, 0.9), 0.26)
            arco_n(m, R, RAD(a0 + s_ * N_INT), RAD(a0), H - 0.6, za - 0.25, 0.15)
            for t0, t1 in ((N_DIAG, (N_DIAG + N_INT) / 2), (N_INT, (N_DIAG + N_INT) / 2)):
                arco_n(m, R, RAD(a0 + s_ * t0), RAD(a0 + s_ * t1), H - 0.75, H - 0.05, 0.09)
            mata(m, polar(R - 0.4, RAD(a0 + s_ * 33), H + 0.05), (0.45, 0.4, 0.35), 8, 0.35)
        # the keystone: a triangle of blue glass between the arches' meeting, veins of light in it
        tri = [polar(R - 0.12, RAD(a0 - 7), za + 0.3), polar(R - 0.12, RAD(a0 + 7), za + 0.3), polar(R - 0.12, RAD(a0), za - 0.75)]
        m.add(tri, [(0, 1, 2)], VITRAL, (1, 1, 1), fija=True)
        tubo(m, tri, 0.05, DORADA, 5, cerrado=True, col=ORO_N)
        for k in (-1, 0, 1):
            tubo(m, [polar(R - 0.15, RAD(a0), za - 0.65), polar(R - 0.15, RAD(a0 + 4.5 * k), za + 0.25)], 0.025, NUCLEO, 4)
        c, d = polar(R - 0.03, RAD(a0)), polar(1, RAD(a0) + math.pi / 2)  # along the wall anticlockwise: the room on its left
        cuerda = 2 * R * math.sin(RAD(N_INT))
        if tipo == "ventana":
            ventana_arbol(m, c, d, cuerda * grande, 0.95, H + 0.05)
        elif tipo == "puerta":  # the double door: wooden leaves under one arch, each with a tall arched pane and its tree
            w = cuerda * 0.36
            rr = R - 0.05
            P = lambda u, z, off=0.0: polar(rr - off, RAD(a0) + u / rr, z)
            ventana_arbol(m, P(0, 0), d, 2 * w, 0.0, H - 0.2, ciega=True)
            tubo(m, [P(0, 0, 0.05), P(0, H - 0.2, 0.05)], 0.04, DORADA, 5, col=(0.8, 0.6, 0.4))
            for s_ in (-1, 1):
                ventana_arbol(m, P(s_ * w * 0.5, 0, 0.04), d, w * 0.62, 0.55, H - 0.55)
                for z_ in (0.15, 0.4):
                    tubo(m, [P(s_ * w * 0.2, z_, 0.05), P(s_ * w * 0.8, z_, 0.05)], 0.018, DORADA, 4, col=(0.8, 0.6, 0.4))
                tubo(m, [P(s_ * 0.1, 1.0, 0.09), P(s_ * 0.1, 1.25, 0.09)], 0.02, METAL, 5, col=ORO)
        columna_n(m, R, RAD(a0 + N_DIAG), H + 0.05)
    anillo(m, [(R - 0.3, zr), (R + 0.02, zr), (R + 0.02, zr + 0.3), (R - 0.3, zr + 0.3)], 96, DORADA, ORO_N)
    for i in range(48):  # greens over the ring beam and hanging from it, blue lights under it
        a = TAU * i / 48
        mata(m, polar(R - 0.15, a, zr + 0.3), (0.38, 0.35, 0.3), 6, 0.3)
        if i % 3 == 0:
            colgante(m, polar(R - 0.35, a + 0.05, zr), m.rng.uniform(0.3, 0.9), 0.24)
        frondosa(m, polar(R - 0.3, a + 0.03, H + 0.25 + 0.2 * (i % 2)), 0.45, 5)
        if i % 2 == 0:
            bola(m, polar(R - 0.32, a, zr - 0.02), 0.03, 6, 3, mat=AGUALUZ, col=(1, 1, 1))
    # the ceiling: dark wood rising to the oculus, golden ribs from every column, lights round the oculus
    zt, zo = zr + 0.3, zr + 0.85
    for i in range(96):
        a, b = TAU * i / 96, TAU * (i + 1) / 96
        m.add([polar(oculo, a, zo), polar(R, a, zt), polar(R, b, zt), polar(oculo, b, zo)], [(0, 3, 2, 1)], DORADA, (0.75, 0.58, 0.42), fija=True)
    for k in range(12):
        a = RAD(sorted({(e + s * N_INT) % 360 for e, _ in ejes for s in (-1, 1)} | {(e + N_DIAG) % 360 for e, _ in ejes})[k % 12])
        tubo(m, [polar(R - 0.3, a, zt - 0.05), polar((R + oculo) / 2, a + 0.05, (zt + zo) / 2 - 0.08), polar(oculo + 0.1, a, zo - 0.08)], 0.07, DORADA, 6, col=ORO_N)
    for r_, z_ in ((oculo + 0.18, zo - 0.06), (oculo + 0.55, zo - 0.2)):
        tubo(m, [polar(r_, TAU * i / 60, z_) for i in range(60)], 0.035, DORADA, 5, cerrado=True, col=ORO_N)
        for i in range(16):
            bola(m, polar(r_, TAU * (i + 0.5) / 16, z_ - 0.04), 0.035, 6, 3, mat=AGUALUZ, col=(1, 1, 1))
    oculo_arbol(m, oculo, zo)
    for a in range(4):
        foco(polar(R * 0.5, TAU * a / 4 + 0.4, H - 0.2), 50)


def oculo_arbol(m, oculo, zo):
    """The oculus (N3–N5 «óculo»): a golden ring round night glass with stars, a golden tree whose trunk climbs from
    the south rim and splits into five pointed leaves of glowing blue round a white heart."""
    disco(m, (0, 0, 0), oculo, 0.02, NOCHE_V, (1, 1, 1), 48, zo + 0.03)
    tubo(m, [polar(oculo, TAU * i / 64, zo) for i in range(64)], 0.1, DORADA, 6, cerrado=True, col=ORO_N)
    tubo(m, [polar(oculo - 0.12, TAU * i / 64, zo + 0.01) for i in range(64)], 0.035, DORADA, 5, cerrado=True, col=ORO_N)
    for k in range(40):
        r_, a = oculo * math.sqrt(m.rng.uniform(0.05, 0.85)), m.rng.uniform(0, TAU)
        bola(m, polar(r_, a, zo + 0.015), 0.012, 4, 2, mat=NUCLEO, col=(1, 1, 1))
    zf = zo + 0.005
    for k, (ang, largo) in enumerate(((90, 0.9), (150, 0.86), (30, 0.86), (215, 0.78), (325, 0.78))):
        a = RAD(ang)
        base = polar(0.12, a, zf)
        ts = [i / 12 for i in range(13)]
        izq = [polar(0.12 + oculo * largo * t, a, zf) + polar(oculo * 0.27 * math.sin(math.pi * t) ** 0.8, a + math.pi / 2) for t in ts]
        der = [polar(0.12 + oculo * largo * t, a, zf) - polar(oculo * 0.27 * math.sin(math.pi * t) ** 0.8, a + math.pi / 2) for t in ts]
        hoja = izq + der[::-1][1:-1]
        m.add([base] + hoja, [tuple(range(len(hoja) + 1))], VITRAL, (1, 1, 1), fija=True)
        tubo(m, izq, 0.05, DORADA, 5, col=ORO_N)
        tubo(m, der, 0.05, DORADA, 5, col=ORO_N)
        tubo(m, [polar(0.12, a, zf - 0.01), polar(0.12 + oculo * largo * 0.85, a, zf - 0.01)], 0.01, AGUALUZ, 4)
        for t in (0.3, 0.5, 0.7):  # the leaf's side veins
            q = polar(0.12 + oculo * largo * t, a, zf - 0.01)
            for s_ in (-1, 1):
                tubo(m, [q, q + polar(oculo * largo * 0.1, a, 0) + polar(oculo * 0.13 * math.sin(math.pi * t), a + s_ * math.pi / 2, 0)], 0.007, AGUALUZ, 4)
    # the trunk from the south rim, splitting in two branches that curve round the lower leaves
    tubo(m, [polar(oculo, RAD(270), zf - 0.01), polar(oculo * 0.5, RAD(270), zf - 0.01), polar(0.1, RAD(270), zf - 0.01)], lambda k: 0.09 - 0.04 * k, DORADA, 6, col=ORO_N)
    for s_ in (-1, 1):
        tubo(m, [polar(oculo * 0.55, RAD(270), zf - 0.012)] + [polar(oculo * (0.55 + 0.35 * t), RAD(270 + s_ * (10 + 70 * t)), zf - 0.012) for t in (0.3, 0.6, 1.0)], 0.04, DORADA, 5, col=ORO_N)
    bola(m, (0, 0, zf - 0.03), 0.09, 12, 6, mat=NUCLEO, col=(1, 1, 1))


def encimera(m, R, ac, an, alto=0.92, fondo=0.82, col=(1.2, 0.95, 0.64)):
    """N3's counters along an arc: honey cabinets of drawers and doors with brass pulls, a pale stone top, a blue
    light at the plinth."""
    n = max(2, round(an / 9))
    for i in range(n):
        a, b = RAD(ac - an / 2 + an * i / n), RAD(ac - an / 2 + an * (i + 1) / n)
        p0, p1, q0, q1 = polar(R - 0.04, a), polar(R - 0.04, b), polar(R - fondo, a), polar(R - fondo, b)
        m.add([q0, q1, q1 + Z * (alto - 0.04), q0 + Z * (alto - 0.04)], [(0, 1, 2, 3)], DORADA, col, fija=True)
        m.add([q0 + Z * alto, q1 + Z * alto, p1 + Z * alto, p0 + Z * alto], [(0, 1, 2, 3)], PIEDRA, (0.95, 0.93, 0.9), fija=True)
        m.add([q0 + Z * (alto - 0.04) - (q0 + q1).normalized() * 0.03, q1 + Z * (alto - 0.04) - (q0 + q1).normalized() * 0.03, q1 + Z * alto - (q0 + q1).normalized() * 0.03, q0 + Z * alto - (q0 + q1).normalized() * 0.03], [(0, 1, 2, 3)], PIEDRA, (0.88, 0.86, 0.84), fija=True)
        fuera = -(q0 + q1).normalized()
        for z0_, z1_ in ((0.12, 0.55), (0.58, 0.86)):  # a door below, a drawer above: inset frames, a brass pull
            e0, e1 = q0.lerp(q1, 0.06) + fuera * 0.012, q0.lerp(q1, 0.94) + fuera * 0.012
            tubo(m, [e0 + Z * z0_, e1 + Z * z0_, e1 + Z * z1_, e0 + Z * z1_], 0.012, DORADA, 4, cerrado=True, col=(0.75, 0.55, 0.36))
            mid = (e0 + e1) / 2 + fuera * 0.015
            tubo(m, [mid - (q1 - q0).normalized() * 0.07 + Z * (z1_ - 0.08), mid + (q1 - q0).normalized() * 0.07 + Z * (z1_ - 0.08)], 0.011, METAL, 5, col=ORO)
    tubo(m, [polar(R - fondo + 0.04, RAD(ac - an / 2 + an * k / 10), 0.05) for k in range(11)], 0.012, AGUALUZ, 4)


def tarro(m, q, col):
    """A glass jar with its lid, or a heap of fruit."""
    torno(m, q, [(0.075, 0), (0.085, 0.2), (0.055, 0.24), (0.06, 0.27)], 8, COLOR, col)
    torno(m, q + Z * 0.25, [(0.06, 0), (0.06, 0.05), (0.0, 0.055)], 8, DORADA, (1.0, 0.8, 0.55))


def estantes_n(m, R, ac, an, zs, hondo=0.36, cosas=True, fondo=False):
    """Open shelves along an arc at the heights zs, jars and fruit on them (fondo: a wooden back behind them)."""
    if fondo:
        for i in range(8):
            a, b = RAD(ac - an / 2 + an * i / 8), RAD(ac - an / 2 + an * (i + 1) / 8)
            m.add([polar(R - 0.04, a, zs[0] - 0.05), polar(R - 0.04, b, zs[0] - 0.05), polar(R - 0.04, b, zs[-1] + 0.05), polar(R - 0.04, a, zs[-1] + 0.05)], [(0, 1, 2, 3)], DORADA, (0.95, 0.75, 0.5), fija=True)
    colores = [(0.95, 0.75, 0.15), (0.85, 0.2, 0.15), (0.45, 0.7, 0.2), (0.55, 0.25, 0.55), (0.95, 0.55, 0.15)]
    for z in zs:
        for i in range(8):
            a, b = RAD(ac - an / 2 + an * i / 8), RAD(ac - an / 2 + an * (i + 1) / 8)
            m.add([polar(R - 0.03, a, z), polar(R - 0.03, b, z), polar(R - hondo, b, z), polar(R - hondo, a, z)], [(0, 1, 2, 3)], DORADA, (1.2, 0.95, 0.64), fija=True)
            m.add([polar(R - hondo, a, z), polar(R - hondo, b, z), polar(R - hondo, b, z - 0.05), polar(R - hondo, a, z - 0.05)], [(0, 1, 2, 3)], DORADA, (1.2, 0.95, 0.64), fija=True)
        if cosas:
            for k in range(int(an / 3.2)):
                q = polar(R - hondo * 0.55, RAD(ac - an / 2 + 1.6 + 3.2 * k), z)
                if m.rng.random() < 0.7:
                    tarro(m, q, m.var([(0.97, 0.92, 0.78), (0.95, 0.7, 0.3), (0.75, 0.82, 0.45), (0.9, 0.45, 0.3)][(k + int(z * 7)) % 4], 0.12))
                else:
                    for j in range(3):
                        bola(m, q + polar(0.07, j * 2.1, 0.08), 0.075, 6, 4, mat=COLOR, col=colores[(k + j) % 5])
    for s_ in (-1, 1):  # the shelves' golden ends
        a = RAD(ac + s_ * an / 2)
        m.add([polar(R - 0.03, a, zs[0] - 0.05), polar(R - hondo, a, zs[0] - 0.05), polar(R - hondo, a, zs[-1] + 0.05), polar(R - 0.03, a, zs[-1] + 0.05)], [(0, 1, 2, 3)], DORADA, (1.2, 0.95, 0.64), fija=True)


def cocina_n3(m):
    """N3 «cocina» (Berón 22-12), each elevation one quarter of the round: the door between windows and planters
    (south), the fridge, the stove under its hood and the oven (east), the sink under the great window between open
    shelves (north), the pantry's shelves (west); in the middle the round island with its fruit shelves and the glass palm
    of water rising to the oculus, stools round it."""
    R, H = 5.0, 2.85
    sala_n(m, R, H, [(-90, "puerta"), (0, "ciega"), (90, "ventana"), (180, "ciega")], oculo=1.5, grande=1.0, sin_ventana=(57.5, 122.5, 147.5, 212.5))
    for a0, an in ((-90 - 32.5, 25), (-90 + 32.5, 25), (0 - 32.5, 25), (0, 40), (90 - 32.5, 25), (90, 40), (90 + 32.5, 25), (180 - 32.5, 25), (180, 40), (180 + 32.5, 25), (45, 10), (135, 10), (225, 10), (-45, 10)):
        encimera(m, R, a0, an * 0.97)
    encimera(m, R, 32.5, 6)
    # south: plants on the counters under the windows either side of the door
    for a0 in (-90 - 32.5, -90 + 32.5):
        for k in (-1, 0, 1):
            maceta(m, polar(R - 0.4, RAD(a0 + 7 * k), 0.92), 0.4 if k else 0.5, 10)
    # east: the stove's wall: navy tiles, a shelf of jars, the utensils, the steel hood; the fridge; the oven
    for i in range(16):
        a, b = RAD(-18 + 36 * i / 16), RAD(-18 + 36 * (i + 1) / 16)
        for j in range(5):
            z0_, z1_ = 0.95 + 0.19 * j, 0.95 + 0.19 * (j + 1) - 0.012
            m.add([polar(R - 0.05, a + 0.002, z0_), polar(R - 0.05, b - 0.002, z0_), polar(R - 0.05, b - 0.002, z1_), polar(R - 0.05, a + 0.002, z1_)], [(0, 3, 2, 1)], COLOR, m.var((0.12, 0.18, 0.36), 0.08), fija=True)
    estantes_n(m, R, 0, 34, (1.98,), hondo=0.3)
    for k in range(6):  # greens over the stove's wall under its arch
        mata(m, polar(R - 0.25, RAD(-15 + 6 * k), 2.3 + 0.2 * (k % 2)), (0.4, 0.35, 0.35), 7, 0.34)
    for k in range(9):  # the utensils hanging from their rail
        q = polar(R - 0.2, RAD(-14 + 3.5 * k), 1.8)
        barra(m, q, q - Z * 0.32, redondo(0.008, 4), METAL, (0.8, 0.8, 0.82), testa=False)
        torno(m, q - Z * 0.36, [(0.0, 0), (0.04, 0.0), (0.045, 0.04)], 8, METAL, (0.8, 0.8, 0.82)) if k % 2 else bola(m, q - Z * 0.36, 0.035, 6, 3, mat=METAL, col=(0.8, 0.8, 0.82))
    tubo(m, [polar(R - 0.2, RAD(-15), 1.8), polar(R - 0.2, RAD(15), 1.8)], 0.012, METAL, 5, col=ORO)
    pf = polar(R - 0.42, 0)
    caja_eje(m, pf, Vector((0, 1, 0)), 0.9, 0.6, 0.925, 0.94, COLOR, (0.06, 0.06, 0.07))  # the cooktop
    for y in (-0.22, 0.22):
        for x in (-0.13, 0.13):
            tubo(m, [pf + Vector((x, y, 0.945)) + polar(0.08, TAU * i / 12) for i in range(12)], 0.006, LED, 4, cerrado=True)
    caja_eje(m, pf - Vector((0.315, 0, 0)), Vector((0, 1, 0)), 0.7, 0.02, 0.12, 0.8, METAL, (0.55, 0.55, 0.58))  # the oven's door
    caja_eje(m, pf - Vector((0.33, 0, 0)), Vector((0, 1, 0)), 0.56, 0.02, 0.22, 0.6, COLOR, (0.05, 0.05, 0.06))
    caja_eje(m, pf - Vector((0.34, 0, 0)), Vector((0, 1, 0)), 0.5, 0.03, 0.66, 0.69, METAL, (0.85, 0.85, 0.88))
    torno(m, pf + Vector((0.02, 0, 2.1)), [(0.62, 0), (0.62, 0.1), (0.16, 0.55), (0.16, 0.85)], 4, METAL, (0.42, 0.43, 0.47))  # the hood
    bola(m, pf + Vector((-0.1, 0, 2.15)), 0.05, 6, 3, mat=CALIDEZ, col=(1, 1, 1))
    pn = polar(R - 0.45, RAD(32))  # the fridge: steel frame, two doors of glowing glass with trees
    with m.con(giro(RAD(32 + 180), pn)):
        caja(m, (0, 0, 1.08), (0.75, 1.1, 2.16), METAL, (0.5, 0.5, 0.54))
        for s_ in (-0.27, 0.27):
            caja(m, (0.385, s_, 1.08), (0.02, 0.46, 1.95), NEVERA, (1, 1, 1))
            for z in (0.5, 0.95, 1.4, 1.8):
                caja(m, (0.4, s_, z), (0.01, 0.44, 0.015), METAL, (0.85, 0.85, 0.9))
            tubo(m, [Vector((0.4, s_, 0.25)), Vector((0.4, s_, 1.2)), Vector((0.4, s_ + 0.12, 1.6))], 0.012, NUCLEO, 4)
            caja(m, (0.41, s_ * 0.2, 1.1), (0.03, 0.03, 0.6), METAL, (0.9, 0.9, 0.92))
        caja(m, (0, 0, 2.2), (0.8, 1.15, 0.08), DORADA, ORO_N)
    po = polar(R - 0.62, RAD(-33))  # the oven: a steel dome on its stone base, its fire in an arched mouth, a flue
    torno(m, po, [(0.62, 0), (0.62, 0.42), (0.66, 0.45), (0.66, 0.5)], 24, PIEDRA, (0.85, 0.8, 0.75))
    torno(m, po + Z * 0.5, [(0.6, 0), (0.6, 0.25), (0.55, 0.55), (0.4, 0.82), (0.18, 0.98), (0.14, 1.02)], 24, METAL, (0.36, 0.36, 0.4))
    torno(m, po + Z * 0.48, [(0.67, 0), (0.67, 0.05)], 24, DORADA, ORO_N)
    torno(m, po + Z * 1.5, [(0.14, 0), (0.14, 0.75), (0.2, 0.8), (0.2, 0.95), (0.14, 1.0), (0.14, 1.2)], 12, METAL, (0.36, 0.36, 0.4))
    torno(m, po + Z * 2.25, [(0.21, 0), (0.21, 0.1)], 12, DORADA, ORO_N)
    with m.con(giro(RAD(-33 + 180), po + Z * 0.52)):
        arco = [(0.0, -0.25, 0.05)] + [(0.0, -0.25 * math.cos(math.pi * i / 10), 0.3 + 0.25 * math.sin(math.pi * i / 10)) for i in range(11)] + [(0.0, 0.25, 0.05)]
        m.add([Vector((0.6, y * 1.3, z * 1.2)) for _, y, z in arco], [tuple(range(len(arco)))], FUEGO, (1, 1, 1), fija=True)
        tubo(m, [Vector((0.63, y * 1.3, z * 1.2)) for _, y, z in arco], 0.04, DORADA, 5, col=ORO_N)
        for k in range(5):
            caja(m, (0.5, -0.16 + 0.08 * k, 0.12), (0.25, 0.05, 0.05), CORTEZA, (0.5, 0.35, 0.25))
    foco(po + Z * 1.3 - polar(0.6, RAD(-33)), 35, (1.0, 0.5, 0.15))
    for a0 in (-32.5, 32.5):
        maceta(m, polar(R - 0.35, RAD(a0 + (9 if a0 > 0 else -9)), 0.92), 0.4, 10)
    # north: the sink under the great window, the dishwasher, open shelves either side, herbs on the counter
    pl = polar(R - 0.42, RAD(90))
    caja(m, pl + Z * 0.935, (0.9, 0.5, 0.03), METAL, (0.8, 0.8, 0.84))  # the steel sink, its basin, the gooseneck tap
    caja(m, pl + Z * 0.94, (0.75, 0.38, 0.03), COLOR, (0.25, 0.26, 0.3))
    tubo(m, [pl + polar(0.3, RAD(90), 0.95), pl + polar(0.3, RAD(90), 1.45), pl + polar(0.18, RAD(90), 1.58), pl + polar(0.06, RAD(90), 1.5), pl + polar(0.04, RAD(90), 1.38)], 0.03, METAL, 8, col=(0.9, 0.9, 0.93))
    pd = polar(R - 0.84, RAD(90))
    caja_eje(m, pd, Vector((1, 0, 0)), 0.6, 0.02, 0.12, 0.84, METAL, (0.85, 0.85, 0.88))
    for k in (-1, 0, 1):
        tubo(m, [pd + Vector((0, -0.02, 0.3)), pd + Vector((0.08 * k, -0.02, 0.5 + 0.04 * (1 - abs(k))))], 0.012, AGUALUZ, 4)
    for s_ in (-1, 1):
        estantes_n(m, R, 90 + s_ * 32.5, 22, (1.4, 1.85), hondo=0.32, fondo=True)
        for k in range(3):
            maceta(m, polar(R - 0.22, RAD(90 + s_ * (25 + 7 * k)), 2.27), 0.32, 8)
        maceta(m, polar(R - 0.38, RAD(90 + s_ * 14), 0.92), 0.36, 9)
    # west: the pantry, full-height shelves of jars and fruit in all three bays, greens on top
    for a0, an in ((180 - 32.5, 22), (180, 36), (180 + 32.5, 22)):
        estantes_n(m, R, a0, an, (1.15, 1.6, 2.05, 2.5), hondo=0.4, fondo=True)
        for k in range(3):
            maceta(m, polar(R - 0.25, RAD(a0 - an / 3 + an / 3 * k), 2.55), 0.32, 8)
    # the island: a ring of honey shelves full of fruit, a stone top with bowls, the basin and its glass palm
    colores = [(0.95, 0.75, 0.15), (0.85, 0.2, 0.15), (0.45, 0.7, 0.2), (0.55, 0.25, 0.55), (0.95, 0.55, 0.15)]
    torno(m, (0, 0, 0), [(1.3, 0), (1.3, 0.1), (0.7, 0.1), (0.7, 0.0)], 48, DORADA, (1.15, 0.92, 0.62))
    torno(m, (0, 0, 0), [(0.75, 0), (0.75, 0.92)], 48, DORADA, (0.95, 0.75, 0.5))
    torno(m, (0, 0, 0.47), [(1.3, 0), (1.3, 0.04), (0.75, 0.04)], 48, DORADA, (1.15, 0.92, 0.62))
    torno(m, (0, 0, 0.9), [(1.42, 0), (1.44, 0.07), (0.62, 0.07)], 48, PIEDRA, (0.95, 0.93, 0.9))
    tubo(m, [polar(1.45, TAU * i / 48, 0.93) for i in range(48)], 0.015, AGUALUZ, 4, cerrado=True)
    for k in range(12):
        a = TAU * k / 12
        caja_eje(m, polar(1.25, a), polar(1, a + math.pi / 2), 0.1, 0.1, 0.1, 0.9, DORADA, (1.15, 0.92, 0.62))
        if k % 3 == 0:
            m.add([polar(1.31, a - 0.03, 0.15), polar(1.31, a + 0.03, 0.15), polar(1.31, a + 0.03, 0.85), polar(1.31, a - 0.03, 0.85)], [(0, 1, 2, 3)], AGUALUZ, (1, 1, 1), fija=True)
        for z in (0.1, 0.51):
            for j in range(4):
                bola(m, polar(1.05 + 0.08 * (j % 2), a + 0.12 + 0.09 * j, z + 0.07 + 0.05 * (j // 2)), 0.065, 6, 4, mat=COLOR, col=colores[(k + j + int(z * 9)) % 5])
    for k in range(5):  # bowls and fruit on the top
        q = polar(1.08, TAU * k / 5 + 0.3, 0.97)
        torno(m, q, [(0.05, 0), (0.15, 0.06), (0.16, 0.08)], 12, COLOR, (0.25, 0.4, 0.7))
        for j in range(3):
            bola(m, q + polar(0.06, j * 2.1, 0.08), 0.05, 6, 4, mat=COLOR, col=colores[(k + j) % 5])
    torno(m, (0, 0, 0.97), [(0.62, 0), (0.64, 0.16), (0.54, 0.2), (0.0, 0.17)], 32, DORADA, ORO_N)
    disco(m, (0, 0, 0), 0.54, 0.02, AGUALUZ, (1, 1, 1), 32, 1.15)
    for k in range(8):  # the basin's flower of light (N3 plan)
        a = TAU * k / 8
        tubo(m, [polar(0.06, a - 0.5, 1.18), polar(0.32, a - 0.25, 1.18), polar(0.5, a, 1.18), polar(0.32, a + 0.25, 1.18), polar(0.06, a + 0.5, 1.18)], 0.012, NUCLEO, 4)
    zt = H + 1.8  # the oculus
    tubo(m, [Vector((0, 0, 1.15)), Vector((0, 0, 2.6)), Vector((0, 0, zt))], lambda k: 0.32 - 0.14 * k, CRISTAL, 14, col=(0.5, 0.75, 1.0))
    for i in range(7):  # the trunk of falling water: strands of light twisting up it
        a = TAU * i / 7
        tubo(m, [polar(0.22 - 0.08 * t, a + 1.2 * t, 1.15 + (zt - 1.15) * t) for t in (k / 8 for k in range(9))], 0.025, AGUALUZ, 4)
    tubo(m, [Vector((0, 0, 1.15)), Vector((0, 0, zt))], 0.06, NUCLEO, 6)
    zh = zt - 0.75  # the leaves spring just under the oculus' halo
    bola(m, (0, 0, zh), 0.15, 12, 6, mat=NUCLEO, col=(1, 1, 1))
    for k in range(9):  # the palm's leaves of lit glass, arching out and down, glowing ribs
        a = TAU * k / 9 + 0.2
        eje = [polar(0.1, a, zh), polar(0.55, a, zh + 0.2), polar(1.0, a + 0.04, zh + 0.08), polar(1.32, a + 0.08, zh - 0.3), polar(1.45, a + 0.1, zh - 0.7)]
        for i in range(len(eje) - 1):
            w0, w1 = 0.04 + 0.2 * math.sin(math.pi * i / 4) ** 0.8, 0.04 + 0.2 * math.sin(math.pi * (i + 1) / 4) ** 0.8
            l0, l1 = polar(w0, a + math.pi / 2), polar(w1, a + math.pi / 2)
            m.add([eje[i] - l0, eje[i + 1] - l1, eje[i + 1] + l1, eje[i] + l0], [(0, 1, 2, 3)], HOJA_AGUA, (1, 1, 1), fija=True)
        tubo(m, [q + Z * 0.015 for q in eje], 0.012, AGUALUZ, 4)
    for r_, z_ in ((0.55, zt - 0.5), (0.85, zt - 0.35)):  # the halo rings round the trunk under the oculus
        tubo(m, [polar(r_, TAU * i / 40, z_) for i in range(40)], 0.02, AGUALUZ, 4, cerrado=True)
    for k in range(6):
        colgante(m, polar(1.0, TAU * k / 6 + 0.3, 3.0), m.rng.uniform(0.3, 0.6), 0.2)
    foco((0, 0, 2.2), 70, (0.5, 0.75, 1.0))
    for k in range(12):  # the stools: honey legs with a ring, round pale blue-grey cushions
        q = polar(1.95, TAU * (k + 0.5) / 12)
        for j in range(4):
            barra(m, q + polar(0.16, TAU * j / 4 + 0.4), q + polar(0.12, TAU * j / 4 + 0.4, 0.66), redondo(0.03, 5), DORADA, ORO_N, testa=False)
        torno(m, q + Z * 0.64, [(0.21, 0), (0.22, 0.04), (0.0, 0.05)], 14, DORADA, ORO_N)
        torno(m, q + Z * 0.69, [(0.21, 0), (0.22, 0.06), (0.18, 0.11), (0.0, 0.11)], 14, TELA, (0.8, 0.84, 0.94))
        tubo(m, [q + polar(0.14, TAU * j / 16, 0.3) for j in range(16)], 0.015, DORADA, 4, cerrado=True, col=ORO_N)


# ── N4 «salón» (Berón 22-12): the round lounge of arched bays ─────────────────────────────────────────────────────────

# its bays, anticlockwise: (from, to, kind) in degrees, laid as the sheet's bird's-eye shows them: A (south-east) the
# door between two windows; C (east-north-east) two shelves between windows; D (north-north-west) four windows; B
# (south-west) shelves either side of two windows, the sofa before them.
N4_BAHIAS = [(-78, -42, "puerta"), (-42, -14, "ventana")] + [
    (-14 + 22.333 * i, -14 + 22.333 * (i + 1), k) for i, k in enumerate(
        ["ventana", "libros", "libros", "ventana", "ventana", "ventana", "ventana", "ventana", "libros", "ventana", "ventana", "libros"])] + [(254, 282, "ventana")]
N4_EJES = {"a": -60, "b": 209.33, "c": 30.67, "d": 120}  # each elevation's middle
CREMA, AZUL_COJIN, ORO_COJIN = (0.93, 0.88, 0.78), (0.16, 0.25, 0.55), (0.85, 0.66, 0.32)


def libreria_n(m, R, a0, a1, z1):
    """N4's arched bookcase in a bay: a golden niche, five shelves of books, a glowing orb, a vase."""
    am, w = (a0 + a1) / 2, (a1 - a0) / 2 * 0.86
    zs = z1 - (R * w)
    for i in range(12):  # its wooden back, arched at the top
        a, b = am - w + 2 * w * i / 12, am - w + 2 * w * (i + 1) / 12
        alto = lambda x: zs + R * w * math.sqrt(max(0.0, 1 - ((x - am) / w) ** 2))
        m.add([polar(R - 0.05, a, 0.05), polar(R - 0.05, b, 0.05), polar(R - 0.05, b, alto(b)), polar(R - 0.05, a, alto(a))], [(0, 1, 2, 3)], DORADA, (0.45, 0.32, 0.22), fija=True)
    for s_ in (-1, 1):  # its sides
        a = am + s_ * w
        m.add([polar(R - 0.05, a, 0.05), polar(R - 0.42, a, 0.05), polar(R - 0.42, a, zs), polar(R - 0.05, a, zs)], [(0, 1, 2, 3)], DORADA, (1.15, 0.92, 0.62), fija=True)
    for i in range(2):  # the cupboard below, two doors
        a, b = am - w + 2 * w * i / 2 + 0.01, am - w + 2 * w * (i + 1) / 2 - 0.01
        for j in range(4):
            x0, x1 = a + (b - a) * j / 4, a + (b - a) * (j + 1) / 4
            m.add([polar(R - 0.43, x0, 0.12), polar(R - 0.43, x1, 0.12), polar(R - 0.43, x1, 0.52), polar(R - 0.43, x0, 0.52)], [(0, 1, 2, 3)], DORADA, (1.1, 0.88, 0.6), fija=True)
        tubo(m, [polar(R - 0.45, a + 0.02, 0.16), polar(R - 0.45, b - 0.02, 0.16), polar(R - 0.45, b - 0.02, 0.48), polar(R - 0.45, a + 0.02, 0.48)], 0.012, DORADA, 4, cerrado=True, col=(0.75, 0.55, 0.36))
        bola(m, polar(R - 0.47, (a + b) / 2 + (0.03 if i == 0 else -0.03), 0.34), 0.018, 6, 4, mat=METAL, col=ORO)
    tonos = [(0.25, 0.3, 0.5), (0.55, 0.35, 0.22), (0.85, 0.78, 0.62), (0.35, 0.22, 0.15), (0.6, 0.5, 0.35), (0.2, 0.35, 0.45)]
    for j, z in enumerate((0.55, 0.95, 1.35, 1.75, 2.15)):
        n = 10
        for i in range(n):  # the shelf board
            a, b = am - w + 2 * w * i / n, am - w + 2 * w * (i + 1) / n
            m.add([polar(R - 0.05, a, z), polar(R - 0.05, b, z), polar(R - 0.42, b, z), polar(R - 0.42, a, z)], [(0, 1, 2, 3)], DORADA, (1.15, 0.92, 0.62), fija=True)
            m.add([polar(R - 0.42, a, z), polar(R - 0.42, b, z), polar(R - 0.42, b, z - 0.04), polar(R - 0.42, a, z - 0.04)], [(0, 1, 2, 3)], DORADA, (1.15, 0.92, 0.62), fija=True)
        if j == 0:
            continue
        a = am - w + 0.01
        while a < am + w - 0.03:  # the books, leaning a little, a gap now and then, an orb or a vase on some shelves
            if m.rng.random() < 0.1 and j in (2, 3):
                q = polar(R - 0.25, a + 0.04, z)
                bola(m, q + Z * 0.09, 0.08, 10, 6, mat=AGUALUZ, col=(1, 1, 1)) if j == 2 else torno(m, q, [(0.05, 0), (0.08, 0.1), (0.04, 0.22), (0.05, 0.25)], 10, PIEDRA, (0.95, 0.92, 0.85))
                a += 0.09
                continue
            gr, alto = m.rng.uniform(0.035, 0.06), m.rng.uniform(0.24, 0.36)
            with m.con(giro(a + gr / (2 * R) + math.pi / 2, polar(R - 0.24, a + gr / (2 * R), z))):
                caja(m, (0, 0, alto / 2), (gr, 0.28, alto), COLOR, m.var(tonos[m.rng.randrange(6)], 0.1), bisel=0.006)
            a += gr / (R - 0.24) + 0.002
    tubo(m, [polar(R - 0.4, am - w + 2 * w * i / 16, zs + R * w * math.sin(math.pi * i / 16)) for i in range(17)], 0.05, DORADA, 6, col=ORO_N)


def silla_huevo(m, p, mira):
    """N4's egg chair: a shell of golden wood open to the room, a cream cushion and a blue pillow, on a short foot."""
    p = Vector(p)
    with m.con(giro(mira, p)):
        torno(m, Vector((0, 0, 0)), [(0.25, 0), (0.28, 0.06), (0.12, 0.1)], 16, DORADA, ORO_N)
        vs, fs = [], []
        nu, nv = 24, 14
        for i in range(nv + 1):  # the shell: an egg with an oval opening cut in its front
            t = math.pi * i / nv
            for j in range(nu + 1):
                f = TAU * j / nu
                r = 0.52 * math.sin(t) ** 0.8
                vs.append(Vector((r * math.cos(f), r * math.sin(f), 0.62 - 0.58 * math.cos(t))))
        hueco = lambda v: v.x > 0.0 and (v.y / 0.42) ** 2 + ((v.z - 0.72) / 0.5) ** 2 < 1
        for i in range(nv):
            for j in range(nu):
                q = (i * (nu + 1) + j, i * (nu + 1) + j + 1, (i + 1) * (nu + 1) + j + 1, (i + 1) * (nu + 1) + j)
                if not hueco(sum((vs[k] for k in q), Vector()) / 4):
                    fs.append(q)
        m.add(vs, fs, DORADA, (1.2, 0.98, 0.68), fija=True)
        torno(m, Vector((0.02, 0, 0.36)), [(0.42, 0), (0.43, 0.1), (0.36, 0.15), (0.0, 0.14)], 16, TELA, CREMA)
        with m.con(giro(0, Vector((-0.22, 0, 0.75)))):
            caja(m, (0, 0, 0), (0.12, 0.5, 0.5), TELA, CREMA, bisel=0.06)
        caja(m, (-0.1, 0, 0.68), (0.1, 0.3, 0.26), TELA, AZUL_COJIN, bisel=0.05)


def sofa_curvo(m, r, a0, a1):
    """N4's long curved sofa along the wall: a golden plinth, cream seat and back, blue and gold pillows, wooden arms."""
    n = 24
    for i in range(n):
        a, b = RAD(a0 + (a1 - a0) * i / n), RAD(a0 + (a1 - a0) * (i + 1) / n)
        for (ri, ro, z0, z1, mat, col) in ((r - 0.45, r + 0.45, 0.0, 0.14, DORADA, (1.15, 0.92, 0.62)), (r - 0.45, r + 0.4, 0.14, 0.44, TELA, CREMA), (r + 0.2, r + 0.45, 0.44, 0.86, TELA, CREMA)):
            m.add([polar(ri, a, z0), polar(ro, a, z0), polar(ro, b, z0), polar(ri, b, z0), polar(ri, a, z1), polar(ro, a, z1), polar(ro, b, z1), polar(ri, b, z1)],
                  [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], mat, col, fija=True)
    for s_, a in ((-1, a0), (1, a1)):  # the wooden arms
        with m.con(giro(RAD(a) + math.pi / 2, polar(r, RAD(a)))):
            caja(m, (0, -0.08 * s_, 0.32), (0.95, 0.16, 0.64), DORADA, (1.15, 0.92, 0.62), bisel=0.05)
    k = 0
    a = a0 + 6
    while a < a1 - 5:  # the pillows against the back
        with m.con(giro(RAD(a) + math.pi, polar(r + 0.12, RAD(a), 0.66))):
            caja(m, (0, 0, 0), (0.16, 0.46, 0.44), TELA, (AZUL_COJIN, ORO_COJIN, CREMA)[k % 3], bisel=0.12)
        a += 8
        k += 1


def hojas_anchas(m, p, e=1.0, n=9, col=(0.42, 0.78, 0.2)):
    """A potted plant of broad bright leaves arching out from its heart (the sheets' peace lilies)."""
    p = Vector(p)
    for i in range(n):
        a = TAU * i / n + m.rng.uniform(-0.25, 0.25)
        d, lado = polar(1, a), polar(1, a + math.pi / 2)
        L, w = 0.62 * e * m.rng.uniform(0.75, 1.2), 0.09 * e
        sube = m.rng.uniform(0.8, 1.3) if i % 3 else m.rng.uniform(1.4, 1.8)  # some stand up, the rest arch out
        vs = []
        for j in range(7):
            t = j / 6
            c = p + d * (L * (0.55 if sube < 1.35 else 0.3) * t) + Z * (L * sube * (1.5 * t - 0.75 * t * t))
            ancho = w * math.sin(math.pi * min(t, 0.97)) ** 0.7
            vs += [c - lado * ancho, c + lado * ancho + Z * 0.01]
        m.add(vs, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(6)], COLOR, m.var(col, 0.12), fija=True)


def jarron(m, p, e=1.0, oro=False):
    """N4's cream ceramic vase with its blue leaf, a leafy plant in it (oro: N5's golden urn, its plant lusher)."""
    p = Vector(p)
    torno(m, p, [(0.12 * e, 0), (0.2 * e, 0.12 * e), (0.22 * e, 0.3 * e), (0.16 * e, 0.45 * e), (0.18 * e, 0.5 * e)], 14, COLOR if oro else PIEDRA, (1.0, 0.76, 0.38) if oro else (0.93, 0.88, 0.8))
    cara = math.atan2(-p.y, -p.x) if oro else RAD(-90)  # N5's urns show their blue leaf to the room
    tubo(m, [p + polar(0.215 * e, cara, 0.15 * e), p + polar(0.215 * e, cara, 0.33 * e)], 0.015 * e, AGUALUZ, 4)
    if oro:  # broad leaves arching from the urn
        hojas_anchas(m, p + Z * 0.45 * e, 1.1 * e, 17)
        tubo(m, [p + polar(0.18 * e, TAU * i / 16, 0.5 * e) for i in range(16)], 0.02 * e, METAL, 5, cerrado=True, col=ORO)
    else:
        maceta(m, p + Z * 0.45 * e, 0.8 * e, 12)


def puf(m, p, trenzado=True):
    """N4's poufs: a woven drum, or a cream cushion on wooden legs."""
    p = Vector(p)
    if trenzado:
        torno(m, p, [(0.3, 0), (0.36, 0.08), (0.38, 0.22), (0.35, 0.36), (0.0, 0.38)], 18, TRENZADO, (1.1, 0.95, 0.7))
    else:
        for j in range(4):
            barra(m, p + polar(0.22, TAU * j / 4 + 0.4), p + polar(0.18, TAU * j / 4 + 0.4, 0.28), redondo(0.025, 5), DORADA, ORO_N, testa=False)
        torno(m, p + Z * 0.26, [(0.28, 0), (0.3, 0.08), (0.26, 0.16), (0.0, 0.16)], 16, TELA, CREMA)


def sala_arcos(m, R, H, bahias, ejes, otras=None, n5=False):
    """N4 and N5's round shell: honey planks, bays of arched night windows, bookcases or whatever `otras` builds
    (kind -> builder(m, R, H, a0, a1) in radians) between golden pilasters with lanterns, the cornice with blue fans
    and trailing greens, each quarter's great arch (ejes: the elevations' middles), the ceiling's rosette.
    n5: the bathroom's way: a floor of concentric honey boards, tall bay arches up to the cornice and no great arches,
    amber veins in the glass, the pilasters' feet lit, greens at every pilaster, blue lights along the cornice."""
    otras = otras or {}
    apice = 0.12 if n5 else 0.45  # the bay arches' apex under the cornice
    vena, vidrio = (ORO_LUZ, VENTANA_N5) if n5 else (AGUALUZ, VENTANA_N)
    if n5:  # concentric rings of honey boards, their joints staggered, dark seams between them
        disco(m, (0, 0, 0), R + 0.25, 0.2, DORADA, (0.3, 0.2, 0.12), 64, z=-0.2)
        anillo_tablas(m, 0.2, R + 0.25, (0.64, 0.48, 0.36))
    else:
        disco(m, (0, 0, 0), R + 0.25, 0.2, TARIMA, (0.72, 0.52, 0.36), 64, z=-0.2)
    for r_ in (2.3, 3.2):
        tubo(m, [polar(r_, TAU * i / 72, 0.01) for i in range(72)], 0.012, DORADA, 4, cerrado=True, col=(0.7, 0.5, 0.35))
    n = 120
    for i in range(n):  # the wall: golden wood low, night above (seen through and round the bays)
        a, b = TAU * i / n, TAU * (i + 1) / n
        m.add([polar(R, a), polar(R, b), polar(R, b, 0.45), polar(R, a, 0.45)], [(0, 3, 2, 1)], DORADA, (1.05, 0.85, 0.6), fija=True)
        if delante((a + b) / 2):  # the cut-away's low rim: the wall's thickness, its golden top
            m.add([polar(R, a, 0.45), polar(R, b, 0.45), polar(R + 0.3, b, 0.45), polar(R + 0.3, a, 0.45)], [(0, 1, 2, 3)], DORADA, ORO_N, fija=True)
            continue
        m.add([polar(R, a, 0.45), polar(R, b, 0.45), polar(R, b, H + 0.4), polar(R, a, H + 0.4)], [(0, 3, 2, 1)], NOCHE_V, (1, 1, 1), fija=True)
        if FRENTE is not None:  # the cut walls' thick golden top
            m.add([polar(R - 0.05, a, H + 0.42), polar(R - 0.05, b, H + 0.42), polar(R + 0.3, b, H + 0.42), polar(R + 0.3, a, H + 0.42)], [(0, 1, 2, 3)], DORADA, ORO_N, fija=True)
    for a0, a1, tipo in bahias:
        am, an = RAD((a0 + a1) / 2), RAD(a1 - a0)
        if delante(am) and tipo != "puerta":
            continue
        cuerda = 2 * (R - 0.03) * math.sin(an / 2)
        if tipo == "ventana":
            ventana_arbol(m, polar(R - 0.03, am), None, cuerda * 0.78, 0.5, H - 0.3 if n5 else H - 0.55, vena=vena, vidrio=vidrio)
        elif tipo == "libros":
            libreria_n(m, R, am - an / 2, am + an / 2, H - 0.5)
        elif tipo in otras:
            otras[tipo](m, R, H, am - an / 2, am + an / 2)
        elif tipo == "puerta":  # the double door, its two leaves of glass with their trees under one arch
            w = cuerda * 0.36
            P = lambda u, z, off=0.0: polar(R - 0.05 - off, am + u / (R - 0.05), z)
            zp = (1.75 if delante(am) else H - 0.3) if n5 else H - 0.5  # in N5's cut-aways the door stands low, as drawn
            ventana_arbol(m, P(0, 0), None, 2 * w, 0.0, zp, ciega=True)
            tubo(m, [P(0, 0, 0.05), P(0, zp, 0.05)], 0.04, DORADA, 5, col=(0.8, 0.6, 0.4))
            for s_ in (-1, 1):  # the panes show on both faces of the leaves
                ventana_arbol(m, P(s_ * w * 0.5, 0, 0.04), None, w * (0.85 if n5 else 0.7), 0.25, zp - 0.3, vena=vena, vidrio=vidrio)
                ventana_arbol(m, P(s_ * w * 0.5, 0, -0.04), None, w * (0.85 if n5 else 0.7), 0.25, zp - 0.3, vena=vena, vidrio=vidrio)
                tubo(m, [P(s_ * 0.1, 1.0, 0.09), P(s_ * 0.1, 1.25, 0.09)], 0.02, METAL, 5, col=ORO)
        # the bay's golden arch, springing from the pilasters
        w_ = an / 2 * 0.96
        if n5 and delante(am):  # N5's cut-away keeps only the low door, framed by its own arch
            continue
        tubo(m, [polar(R - 0.12, am - w_ + 2 * w_ * i / 16, H - apice - R * w_ + R * w_ * math.sin(math.pi * i / 16)) for i in range(17)], 0.1 if n5 else 0.07, DORADA, 6, col=ORO_N)
        if delante(am):
            continue
        # the pilaster at the bay's start: a golden column with a capital, its lantern, the cornice's blue fan above it
        pa = RAD(a0)
        with m.con(giro(pa, polar(R - 0.12, pa))):
            caja(m, (0, 0, H / 2), (0.2 if n5 else 0.16, 0.34 if n5 else 0.28, H), DORADA, ORO_N, bisel=0.03)
            if n5:  # the pilaster's foot lit: a little lamp glowing on its base
                torno(m, Vector((-0.2, 0, 0.16)), [(0.0, 0), (0.06, 0.02), (0.07, 0.12), (0.0, 0.16)], 10, LED, (1, 1, 1))
            caja(m, (-0.04, 0, H - 0.08), (0.24, 0.36, 0.14), DORADA, ORO_N, bisel=0.03)
            caja(m, (-0.04, 0, 0.08), (0.24, 0.36, 0.16), DORADA, ORO_N, bisel=0.03)
            for dz in (0.0,):
                torno(m, Vector((-0.2, 0, 1.6 + dz)), [(0.0, 0), (0.08, 0.06), (0.1, 0.3), (0.07, 0.45), (0.0, 0.48)], 12, LED, (1, 1, 1))
                torno(m, Vector((-0.2, 0, 2.06 + dz)), [(0.07, 0), (0.04, 0.08), (0.0, 0.1)], 8, DORADA, ORO_N)
                torno(m, Vector((-0.2, 0, 1.56 + dz)), [(0.0, 0), (0.07, 0.04)], 8, DORADA, ORO_N)
                barra(m, Vector((-0.2, 0, 2.15)), Vector((-0.05, 0, 2.3)), redondo(0.015, 5), DORADA, ORO_N, testa=False)
        foco(polar(R - 0.5, pa, 1.9), 22)
        if n5:
            foco(polar(R - 0.45, pa, 0.35), 6)
        if not n5:
            abanico = [polar(R - 0.08, pa, H + 0.06)] + [polar(R - 0.08, pa + RAD(5) * math.cos(math.pi * i / 6), H + 0.06 + 0.3 * math.sin(math.pi * i / 6)) for i in range(7)]
            m.add(abanico, [tuple(range(len(abanico)))], VITRAL, (1, 1, 1), fija=True)
            for k in (-1, 0, 1):
                tubo(m, [polar(R - 0.1, pa, H + 0.08), polar(R - 0.1, pa + RAD(3.5 * k), H + 0.3)], 0.012, NUCLEO, 4)
        if n5:  # lush greens trailing from every pilaster's top
            for s_ in (-1, -0.4, 0.4, 1):
                colgante(m, polar(R - 0.3 - 0.1 * abs(s_), pa + s_ * 0.07, H + 0.05), m.rng.uniform(0.6, 1.5), 0.34)
            mata(m, polar(R - 0.28, pa, H + 0.12), (0.6, 0.45, 0.4), 14, 0.38)
            frondosa(m, polar(R - 0.35, pa, H - 0.1), 0.6, 9)
        elif (a0 // 22) % 2 == 0:  # greens trailing from the cornice here and there
            colgante(m, polar(R - 0.25, pa + 0.05, H + 0.1), m.rng.uniform(0.5, 1.1), 0.26)
            mata(m, polar(R - 0.2, pa + 0.06, H + 0.2), (0.35, 0.3, 0.3), 7, 0.3)
    for c in ejes:  # each quarter's great arch from its corner pilasters to the cornice's fan
        if delante(RAD(c)):
            continue
        for s_ in (-1, 1) if not n5 else ():
            gran = [polar(R - 0.16, RAD(c + s_ * 45 * (1 - t)), H - 0.04 - 0.3 * (1 - t) ** 2) for t in (i / 12 for i in range(13))]
            tubo(m, gran, lambda k: 0.12 - 0.04 * k, DORADA, 6, col=ORO_N)
            colgante(m, gran[5] - polar(0.25, RAD(c)), m.rng.uniform(0.6, 1.0), 0.3)
            mata(m, gran[5] - polar(0.25, RAD(c)) + Z * 0.08, (0.35, 0.3, 0.3), 7, 0.32)
        if n5:  # N5's fan hangs point down in the arches' spandrel, before the cornice: blue glass leaves, a white heart
            rf, zb = R - 0.3, H - 0.78
            abanico = [polar(rf, RAD(c), zb)] + [polar(rf, RAD(c) + RAD(9) * math.cos(math.pi * i / 8), zb + 0.8 - 0.15 * math.sin(math.pi * i / 8) ** 4) for i in range(9)]
            m.add(abanico, [tuple(range(len(abanico)))], VITRAL_N5, (1, 1, 1), fija=True)
            tubo(m, abanico + [abanico[0]], 0.025, DORADA, 5, col=ORO_N)
            for k in (-3, -1.5, 0, 1.5, 3):
                tubo(m, [polar(rf - 0.02, RAD(c), zb + 0.04), polar(rf - 0.02, RAD(c + 2.6 * k), zb + 0.7 - 0.03 * abs(k))], 0.008, AGUALUZ, 4)
            bola(m, polar(rf - 0.03, RAD(c), zb + 0.14), 0.05, 6, 4, mat=NUCLEO, col=(1, 1, 1))
            continue
        abanico = [polar(R - 0.1, RAD(c), H + 0.02)] + [polar(R - 0.1, RAD(c) + RAD(9) * math.cos(math.pi * i / 8), H + 0.02 + 0.38 * math.sin(math.pi * i / 8)) for i in range(9)]
        m.add(abanico, [tuple(range(len(abanico)))], VITRAL, (1, 1, 1), fija=True)
        for k in (-2, -1, 0, 1, 2):
            tubo(m, [polar(R - 0.12, RAD(c), H + 0.04), polar(R - 0.12, RAD(c + 3.5 * k), H + 0.36 - 0.04 * abs(k))], 0.014, NUCLEO, 4)
    # the cornice: a golden band with its mouldings, night above it (the room is open to the ceiling's rosette)
    perfil = [(R - 0.22, H), (R + 0.02, H), (R + 0.02, H + 0.42), (R - 0.12, H + 0.42), (R - 0.12, H + 0.36), (R - 0.2, H + 0.32), (R - 0.22, H + 0.1)]
    for i in range(120):
        a, b = TAU * i / 120, TAU * (i + 1) / 120
        if delante((a + b) / 2):
            continue
        k = len(perfil)
        m.add([polar(r_, a, z_) for r_, z_ in perfil] + [polar(r_, b, z_) for r_, z_ in perfil], [(j, (j + 1) % k, k + (j + 1) % k, k + j) for j in range(k)], DORADA, ORO_N, fija=True)
        tubo(m, [polar(R - 0.23, a, H + 0.06), polar(R - 0.23, b, H + 0.06)], 0.025, DORADA, 4, col=(1.4, 1.15, 0.8))
        if n5 and i % 2 == 0:  # the cornice's little blue lights
            bola(m, polar(R - 0.13, a, H + 0.25), 0.025, 5, 3, mat=AGUALUZ, col=(1, 1, 1))
        if n5 and i % 6 == 0:  # and its slots of blue light along the top, one over each bay
            m.add([polar(R - 0.14, a + RAD(0.5), H + 0.425), polar(R - 0.14, b + RAD(5), H + 0.425), polar(R - 0.02, b + RAD(5), H + 0.425), polar(R - 0.02, a + RAD(0.5), H + 0.425)], [(0, 1, 2, 3)], AGUALUZ, (1, 1, 1), fija=True)
    if CORTE is None:
        zt = H + 0.42  # the ceiling, flat wood, its round rosette
        for i in range(96):
            a, b = TAU * i / 96, TAU * (i + 1) / 96
            m.add([polar(1.7, a, zt + 0.1), polar(R, a, zt), polar(R, b, zt), polar(1.7, b, zt + 0.1)], [(0, 3, 2, 1)], DORADA, (0.75, 0.58, 0.42), fija=True)
        roseton_n4(m, 1.7, zt + 0.1)


def salon_n4(m):
    """N4 «salón»: the round lounge, its bays of arched windows of night glass and bookcases between golden pilasters
    with lanterns, a cornice with blue fans and trailing greens; the curved sofa before the west windows, egg chairs,
    poufs, the round rug and table of fruit and flowers, cream vases of plants; the rosette in the ceiling."""
    R, H = 4.5, 3.3
    sala_arcos(m, R, H, N4_BAHIAS, N4_EJES.values())
    # the round rug with its key border, the table of fruit and flowers
    disco(m, (0, 0, 0), 1.95, 0.015, TELA, (0.9, 0.82, 0.68), 64)
    for r_ in (1.62, 1.86):
        tubo(m, [polar(r_, TAU * i / 96, 0.018) for i in range(96)], 0.012, TELA, 4, cerrado=True, col=(0.55, 0.42, 0.3))
    greca = []
    for i in range(72):
        a = TAU * i / 72
        greca += [polar(1.66, a, 0.018), polar(1.82, a, 0.018), polar(1.82, a + TAU / 144, 0.018), polar(1.66, a + TAU / 144, 0.018)]
    tubo(m, greca, 0.008, TELA, 3, cerrado=True, col=(0.55, 0.42, 0.3))
    for r_ in (0.95, 1.25):
        tubo(m, [polar(r_, TAU * i / 64, 0.018) for i in range(64)], 0.01, TELA, 3, cerrado=True, col=(0.7, 0.58, 0.45))
    torno(m, (0, 0, 0), [(0.55, 0), (0.6, 0.06), (0.5, 0.1), (0.42, 0.12), (0.42, 0.34), (0.78, 0.36), (0.8, 0.44), (0.0, 0.45)], 40, DORADA, (1.15, 0.92, 0.62))
    tubo(m, [polar(0.8, TAU * i / 48, 0.4) for i in range(48)], 0.025, DORADA, 5, cerrado=True, col=ORO_N)
    torno(m, Vector((-0.25, 0.1, 0.45)), [(0.06, 0), (0.2, 0.07), (0.22, 0.1)], 14, DORADA, ORO_N)
    colores = [(0.95, 0.75, 0.15), (0.85, 0.2, 0.15), (0.45, 0.7, 0.2), (0.95, 0.55, 0.15)]
    for j in range(6):
        bola(m, Vector((-0.25, 0.1, 0.55)) + polar(0.09, j * 1.1, 0.03 * (j % 2)), 0.06, 6, 4, mat=COLOR, col=colores[j % 4])
    torno(m, Vector((0.15, -0.05, 0.45)), [(0.05, 0), (0.09, 0.1), (0.05, 0.22), (0.06, 0.26)], 12, PIEDRA, (0.93, 0.88, 0.8))
    for j in range(14):  # the purple flowers in the vase
        q = Vector((0.15, -0.05, 0.7)) + Vector((m.rng.uniform(-0.18, 0.18), m.rng.uniform(-0.18, 0.18), m.rng.uniform(0, 0.15)))
        tubo(m, [Vector((0.15, -0.05, 0.7)), q], 0.006, MUSGO, 3)
        bola(m, q, 0.04, 6, 4, mat=COLOR, col=m.var((0.6, 0.35, 0.8), 0.15))
    mata(m, Vector((0.15, -0.05, 0.72)), (0.2, 0.2, 0.15), 6, 0.2)
    # the furniture round the room
    sofa_curvo(m, 3.55, 176, 242)
    for a in (64, -3, 252):
        silla_huevo(m, polar(3.35, RAD(a)), RAD(a) + math.pi)
    puf(m, polar(2.45, RAD(-82)))
    puf(m, polar(2.45, RAD(-101)))
    for a, r_ in ((19.5, 3.6), (41.8, 3.6), (98, 3.65), (142, 3.65), (-40, 2.6)):  # cushioned poufs on legs
        puf(m, polar(r_, RAD(a)), trenzado=False)
    with m.con(giro(RAD(120), polar(3.7, RAD(120)))):  # a low table under the north windows
        caja(m, (0, 0, 0.36), (0.4, 0.8, 0.06), DORADA, (1.15, 0.92, 0.62), bisel=0.02)
        for x, y in ((-0.15, -0.33), (0.15, -0.33), (-0.15, 0.33), (0.15, 0.33)):
            caja(m, (x, y, 0.17), (0.05, 0.05, 0.34), DORADA, (1.15, 0.92, 0.62))
    for a in (-28, 268, 76, 164, 254, -14, 87, 153):
        jarron(m, polar(R - 0.55, RAD(a)), 1.0 if a in (-28, 268) else 0.8)
    for a in range(4):
        foco(polar(R * 0.45, TAU * a / 4 + 0.4, H - 0.3), 45)
    foco((0, 0, 1.6), 30)


def roseton_n4(m, r, z):
    """N4's ceiling rosette: a golden ring, four great pointed petals of blue glass on the diagonals and four of
    golden wood between them, a star of light in the middle, lamps on the ring."""
    disco(m, (0, 0, 0), r, 0.02, DORADA, (0.8, 0.58, 0.36), 48, z + 0.02)
    tubo(m, [polar(r, TAU * i / 64, z) for i in range(64)], 0.13, DORADA, 6, cerrado=True, col=ORO_N)
    tubo(m, [polar(r - 0.15, TAU * i / 64, z + 0.01) for i in range(64)], 0.04, DORADA, 5, cerrado=True, col=ORO_N)
    for k in range(8):
        a = RAD(45 + 45 * k)
        grande = k % 2 == 0
        largo, ancho = (r * 0.9, r * 0.26) if grande else (r * 0.72, r * 0.16)
        ts = [i / 12 for i in range(13)]
        izq = [polar(0.1 + largo * t, a, z) + polar(ancho * math.sin(math.pi * t) ** 0.8, a + math.pi / 2) for t in ts]
        der = [polar(0.1 + largo * t, a, z) - polar(ancho * math.sin(math.pi * t) ** 0.8, a + math.pi / 2) for t in ts]
        hoja = izq + der[::-1][1:-1]
        m.add([polar(0.06, a, z + 0.008)] + [q + Z * 0.008 for q in hoja], [tuple(range(len(hoja) + 1))], VITRAL if grande else DORADA, (1, 1, 1) if grande else (1.15, 0.9, 0.58), fija=True)
        tubo(m, izq, 0.04, DORADA, 5, col=ORO_N)
        tubo(m, der, 0.04, DORADA, 5, col=ORO_N)
        if grande:
            tubo(m, [polar(0.1, a, z - 0.005), polar(0.1 + largo * 0.85, a, z - 0.005)], 0.008, AGUALUZ, 4)
            for t in (0.3, 0.5, 0.7):
                q = polar(0.1 + largo * t, a, z - 0.005)
                for s_ in (-1, 1):
                    tubo(m, [q, q + polar(largo * 0.12, a, 0) + polar(ancho * 0.7 * math.sin(math.pi * t), a + s_ * math.pi / 2, 0)], 0.006, AGUALUZ, 4)
        else:  # the lamps on the ring between the great petals
            bola(m, polar(r - 0.13, a, z - 0.05), 0.11, 10, 6, mat=LED, col=(1, 1, 1))
    estrella = []
    for i in range(16):
        estrella.append(polar(0.34 if i % 2 == 0 else 0.12, RAD(22.5 * i), z - 0.01))
    m.add([Vector((0, 0, z - 0.012))] + estrella, [(0, i + 1, (i + 1) % 16 + 1) for i in range(16)], NUCLEO, (1, 1, 1), fija=True)
    foco(Vector((0, 0, z - 0.3)), 30, (0.6, 0.8, 1.0))


# ── N5 «baño» (Berón 22-12): the round bathroom, the lounge's shell ───────────────────────────────────────────────────

# its bays, anticlockwise from the door: A (south-east) the door between windows; the toilet's niche (east); C (north-
# east) a window, shelves, the round glass shower, shelves; a window; B (west) towel shelves either side of the two
# round mirrors over the double basin; D (south-west) two windows behind the freestanding bath.
N5_BAHIAS = [(-78, -42, "puerta"), (-42, -14, "ventana")] + [
    (-14 + 22.333 * i, -14 + 22.333 * (i + 1), k) for i, k in enumerate(
        ["nicho", "ventana", "estante", "ducha", "estante", "estante", "espejo", "espejo", "estante", "nicho", "ventana", "ventana"])] + [(254, 282, "ventana")]
N5_EJES = {"a": -60, "b": 142.33, "c": 53.0, "d": 231.67}
BLANCO = (0.96, 0.95, 0.92)


def toalla(m, p, ang, ancho=0.3, alto=0.12, hondo=0.26):
    """A folded towel, white with a blue stripe."""
    with m.con(giro(ang, p)):
        caja(m, (0, 0, alto / 2), (hondo, ancho, alto), COLOR, BLANCO, bisel=0.03)
        caja(m, (hondo / 2 + 0.002, 0, alto * 0.5), (0.006, ancho * 0.98, alto * 0.18), TELA, (0.2, 0.35, 0.65), bisel=0.002)


def frasco(m, p, col):
    """A soap bottle with its golden pump."""
    torno(m, p, [(0.04, 0), (0.045, 0.13), (0.02, 0.16), (0.012, 0.2)], 10, VIDRIO, col)
    torno(m, p + Z * 0.02, [(0.035, 0), (0.035, 0.1)], 10, COLOR, col)
    torno(m, p + Z * 0.19, [(0.012, 0), (0.012, 0.04), (0.03, 0.05)], 8, METAL, ORO)


def nicho_n5(m, R, H, a0, a1, modo):
    """N5's arched niche of dark wood: a golden arch, a top shelf of bottles, a shelf of folded towels and baskets
    (modo "estante") or of jars (modo "nicho"), the golden rail with two towels hanging from it (not behind the toilet)."""
    am, w = (a0 + a1) / 2, (a1 - a0) / 2 * 0.8
    zs = H - 0.4 - R * w
    alto = lambda x: zs + R * w * math.sqrt(max(0.0, 1 - ((x - am) / w) ** 2))
    for i in range(14):  # the dark planked back
        a, b = am - w + 2 * w * i / 14, am - w + 2 * w * (i + 1) / 14
        m.add([polar(R - 0.05, a, 0.05), polar(R - 0.05, b, 0.05), polar(R - 0.05, b, alto(b)), polar(R - 0.05, a, alto(a))], [(0, 1, 2, 3)], TABLAS, m.var((0.42, 0.28, 0.18), 0.08), fija=True)
    for s_ in (-1, 1):  # its cheeks
        a = am + s_ * w
        m.add([polar(R - 0.05, a, 0.05), polar(R - 0.36, a, 0.05), polar(R - 0.36, a, zs), polar(R - 0.05, a, zs)], [(0, 1, 2, 3)], DORADA, (0.85, 0.62, 0.4), fija=True)
    tubo(m, [polar(R - 0.34, am - w, 0.05)] + [polar(R - 0.34, am - w + 2 * w * i / 16, zs + R * w * math.sin(math.pi * i / 16)) for i in range(17)] + [polar(R - 0.34, am + w, 0.05)], 0.05, DORADA, 6, col=ORO_N)
    colores = [(0.3, 0.55, 0.95), (0.95, 0.85, 0.6), (0.9, 0.6, 0.2), (0.8, 0.85, 0.9)]
    if modo == "ducha":  # the shower's bay: only the dark planked back under its arch
        return
    for z in (2.35, 1.62):
        for i in range(8):
            a, b = am - w * 0.95 + 1.9 * w * i / 8, am - w * 0.95 + 1.9 * w * (i + 1) / 8
            m.add([polar(R - 0.05, a, z), polar(R - 0.05, b, z), polar(R - 0.34, b, z), polar(R - 0.34, a, z)], [(0, 1, 2, 3)], DORADA, (1.15, 0.92, 0.62), fija=True)
            m.add([polar(R - 0.34, a, z), polar(R - 0.34, b, z), polar(R - 0.34, b, z - 0.04), polar(R - 0.34, a, z - 0.04)], [(0, 1, 2, 3)], DORADA, ORO_N, fija=True)
    for k in range(4):  # the top shelf's bottles
        with m.con(Matrix.Translation(polar(R - 0.2, am - w * 0.6 + w * 1.2 * k / 3, 2.35)) @ Matrix.Scale(1.4, 4)):
            frasco(m, Vector((0, 0, 0)), colores[k % 4])
    if modo == "estante":
        for k in range(3):
            toalla(m, polar(R - 0.2, am - w * 0.4, 1.62 + 0.12 * k), am + math.pi)
        torno(m, polar(R - 0.2, am + w * 0.45, 1.62), [(0.1, 0), (0.12, 0.16), (0.0, 0.17)], 12, TRENZADO, (1.1, 0.95, 0.7))
        tubo(m, [polar(R - 0.25, am - w * 0.85, 1.2), polar(R - 0.25, am + w * 0.85, 1.2)], 0.016, METAL, 6, col=ORO)
        for s_ in (-0.38, 0.38):
            with m.con(giro(am + s_ * w + math.pi / 2, polar(R - 0.25, am + s_ * w, 0.0))):
                caja(m, (0, 0, 0.9), (0.34, 0.05, 0.62), COLOR, BLANCO, bisel=0.015)
                caja(m, (0, 0.027, 0.7), (0.34, 0.004, 0.05), TELA, (0.2, 0.35, 0.65), bisel=0.001)
                caja(m, (0, 0.027, 0.64), (0.34, 0.004, 0.025), TELA, (0.2, 0.35, 0.65), bisel=0.001)
    elif modo == "nicho":
        for k in range(3):
            tarro(m, polar(R - 0.2, am - w * 0.5 + w * 0.5 * k, 1.62), colores[(k + 1) % 4])


def estante_bano(m, R, H, a0, a1):
    nicho_n5(m, R, H, a0, a1, "estante")


def nicho_bano(m, R, H, a0, a1):
    nicho_n5(m, R, H, a0, a1, "nicho")


def fondo_ducha(m, R, H, a0, a1):
    nicho_n5(m, R, H, a0, a1, "ducha")


def espejo_bano(m, R, H, a0, a1):
    """A round mirror in a thick golden ring lit warm from within, over the basin: dark glass with faint blue veins."""
    am = (a0 + a1) / 2
    c = polar(R - 0.08, am, 2.2)
    t = polar(1, am + math.pi / 2)
    n = -polar(1, am)
    rx, rz = 0.58, 0.72
    disco_v = [c + t * (rx * math.cos(TAU * i / 32)) + Z * (rz * math.sin(TAU * i / 32)) for i in range(32)]
    m.add([c] + disco_v, [(0, i + 1, (i + 1) % 32 + 1) for i in range(32)], VENTANA_N, (1, 1, 1), fija=True)
    tubo(m, [q + n * 0.03 for q in disco_v], 0.06, DORADA, 6, cerrado=True, col=ORO_N)
    tubo(m, [c + n * 0.05 + t * ((rx - 0.05) * math.cos(TAU * i / 32)) + Z * ((rz - 0.05) * math.sin(TAU * i / 32)) for i in range(32)], 0.022, LED, 4, cerrado=True)
    for k, (u0, z0, u1, z1) in enumerate(((-0.35, -0.3, 0.1, 0.4), (0.0, 0.05, 0.35, 0.3), (-0.1, -0.15, -0.4, 0.2), (0.15, -0.4, 0.3, -0.05))):  # faint veins of light
        tubo(m, [c + n * 0.01 + t * u0 + Z * z0, c + n * 0.01 + t * ((u0 + u1) / 2 + 0.05) + Z * ((z0 + z1) / 2), c + n * 0.01 + t * u1 + Z * z1], 0.006, AGUALUZ, 3)
    foco(polar(R - 0.6, am, 2.1), 18)


def lavabo_doble(m, R, a0, a1):
    """N5's double basin: a long curved cabinet with blue leaves glowing on its doors, a white top, two white bowls
    with tall golden taps, under the two mirrors."""
    encimera(m, R, (a0 + a1) / 2, a1 - a0, alto=0.86, fondo=0.62, col=(0.58, 0.38, 0.24))
    n = 3
    for k in range(n):  # the blue leaves glowing on the doors: three leaves fanning from a stem
        a = RAD(a0 + (a1 - a0) * (k + 0.5) / n)
        q = polar(R - 0.64, a, 0.2)
        t = polar(1, a + math.pi / 2)
        for s_ in (-1, 0, 1):
            ang = math.pi / 2 - 0.55 * s_
            ax, az = math.cos(ang), math.sin(ang)
            largo = 0.27 if s_ == 0 else 0.2
            hoja = [q + t * (ax * largo * f + (-az) * 0.065 * math.sin(math.pi * f)) + Z * (az * largo * f + ax * 0.065 * math.sin(math.pi * f)) for f in (i / 8 for i in range(9))]
            hoja += [q + t * (ax * largo * f - (-az) * 0.065 * math.sin(math.pi * f)) + Z * (az * largo * f - ax * 0.065 * math.sin(math.pi * f)) for f in (1 - i / 8 for i in range(1, 8))]
            m.add(hoja, [tuple(range(len(hoja)))], VITRAL_N5, (1, 1, 1), fija=True)
            tubo(m, hoja, 0.009, AGUALUZ, 4, cerrado=True)
            tubo(m, [q, q + t * (ax * largo * 0.9) + Z * (az * largo * 0.9)], 0.006, AGUALUZ, 3)
    for am in (a0 + (a1 - a0) / 4, a0 + 3 * (a1 - a0) / 4):
        q = polar(R - 0.33, RAD(am), 0.86)
        torno(m, q, [(0.1, 0), (0.24, 0.1), (0.28, 0.24), (0.26, 0.25), (0.2, 0.1), (0.0, 0.09)], 20, COLOR, BLANCO)
        b = polar(R - 0.12, RAD(am), 0.86)
        tubo(m, [b, b + Z * 0.35, b + Z * 0.42 - polar(0.08, RAD(am)), b + Z * 0.36 - polar(0.15, RAD(am))], 0.016, METAL, 6, col=ORO)


def ducha_n5(m, p):
    """N5's round shower: a cylinder of glass in golden rings, the rain falling blue from its lit head, a lit tray."""
    p = Vector(p)
    r, h = 0.78, 2.35
    torno(m, p, [(r + 0.04, 0), (r + 0.04, 0.08), (0.0, 0.08)], 32, COLOR, BLANCO)
    tubo(m, [p + polar(r - 0.05, TAU * i / 40, 0.085) for i in range(40)], 0.015, AGUALUZ, 4, cerrado=True)
    for i in range(40):
        a, b = TAU * i / 40, TAU * (i + 1) / 40
        m.add([p + polar(r, a, 0.08), p + polar(r, b, 0.08), p + polar(r, b, h), p + polar(r, a, h)], [(0, 1, 2, 3)], CRISTAL_D, (0.8, 0.9, 1.0), fija=True)
    for z in (0.08, h, 1.1):
        tubo(m, [p + polar(r + 0.01, TAU * i / 40, z) for i in range(40)], 0.022 if z != 1.1 else 0.008, DORADA, 5, cerrado=True, col=ORO_N)
    for a in (0.3, 1.9, 3.5, 5.1):
        tubo(m, [p + polar(r + 0.01, a, 0.08), p + polar(r + 0.01, a, h)], 0.022, DORADA, 5, col=ORO_N)
    pared = Vector((p.x, p.y, 0)).normalized()  # towards the wall: the arm the rain head hangs from, the hand shower's bar
    tubo(m, [p + pared * (r + 0.15) + Z * (h + 0.15), p + pared * 0.1 + Z * (h + 0.15), p + Z * (h - 0.05)], 0.02, METAL, 6, col=(0.85, 0.85, 0.9))
    disco(m, p, 0.3, 0.03, METAL, (0.75, 0.75, 0.8), 24, h - 0.1)
    disco(m, p, 0.27, 0.01, AGUALUZ, (1, 1, 1), 24, h - 0.11)
    b = p + pared * (r - 0.12)
    tubo(m, [b + Z * 0.9, b + Z * 1.6], 0.014, METAL, 6, col=(0.85, 0.85, 0.9))
    tubo(m, [b + Z * 1.45, b + Z * 1.5 - pared * 0.12], 0.025, METAL, 6, col=(0.85, 0.85, 0.9))
    tubo(m, [b + Z * 0.95, b + Z * 0.7 - pared * 0.1, b + Z * 1.0 - pared * 0.15, b + Z * 1.45 - pared * 0.1], 0.01, METAL, 5, col=(0.85, 0.85, 0.9))
    for k in range(60):  # the falling rain
        q = p + polar(0.24 * math.sqrt(m.rng.random()), m.rng.uniform(0, TAU))
        z0 = m.rng.uniform(0.1, 0.6)
        tubo(m, [q + Z * (h - 0.1), q + Z * z0], 0.004, AGUALUZ, 3)
    foco(p + Z * 1.3, 20, (0.45, 0.7, 1.0))


def inodoro(m, p, mira):
    """A white toilet against the wall, its cistern, a blue light at its foot, a golden paper holder."""
    with m.con(giro(mira, Vector(p)) @ Matrix.Scale(1.2, 4)):
        caja(m, (-0.08, 0, 0.62), (0.2, 0.42, 0.42), COLOR, BLANCO, bisel=0.05)
        vs = []
        for k, (z, f) in enumerate(((0.0, 0.75), (0.2, 0.8), (0.38, 1.0), (0.42, 1.0))):
            vs += [Vector((0.15 + 0.3 * f * math.cos(TAU * i / 24), 0.19 * f * math.sin(TAU * i / 24), z)) for i in range(24)]
        fs = [(j * 24 + i, j * 24 + (i + 1) % 24, (j + 1) * 24 + (i + 1) % 24, (j + 1) * 24 + i) for j in range(3) for i in range(24)]
        fs.append(tuple(range(72, 96)))
        m.add(vs, fs, COLOR, BLANCO, fija=True)
        tubo(m, [Vector((0.15 + 0.26 * math.cos(TAU * i / 24), 0.16 * math.sin(TAU * i / 24), 0.03)) for i in range(24)], 0.01, AGUALUZ, 4, cerrado=True)
        caja(m, (-0.05, 0.42, 0.75), (0.04, 0.16, 0.04), METAL, ORO, bisel=0.01)
        torno(m, Vector((0.0, 0.42, 0.68)), [(0.05, 0), (0.05, 0.1)], 12, TELA, BLANCO)


def banera(m, p, ang):
    """N5's freestanding bath: a white oval tub, its water lit blue, a golden tap standing at its foot."""
    with m.con(giro(ang, Vector(p))):
        perfil = [(0.0, 0.78), (0.1, 0.84), (0.36, 0.94), (0.66, 1.0), (0.72, 1.0)]
        vs = []
        for z, f in perfil:
            vs += [Vector((0.98 * f * math.cos(TAU * i / 32), 0.5 * f * math.sin(TAU * i / 32), z)) for i in range(32)]
        dentro = [(0.72, 0.92), (0.6, 0.88), (0.25, 0.75)]
        for z, f in dentro:
            vs += [Vector((0.98 * f * math.cos(TAU * i / 32), 0.5 * f * math.sin(TAU * i / 32), z)) for i in range(32)]
        k = len(perfil) + len(dentro)
        fs = [(j * 32 + i, j * 32 + (i + 1) % 32, (j + 1) * 32 + (i + 1) % 32, (j + 1) * 32 + i) for j in range(k - 1) for i in range(32)]
        fs.append(tuple(range((k - 1) * 32, k * 32)))
        m.add(vs, fs, COLOR, BLANCO, fija=True)
        agua = [Vector((0.98 * 0.89 * math.cos(TAU * i / 32), 0.5 * 0.89 * math.sin(TAU * i / 32), 0.56)) for i in range(32)]
        m.add(agua, [tuple(range(32))], HOJA_AGUA, (1, 1, 1), fija=True)
        tubo(m, [Vector((0.98 * 0.8 * math.cos(TAU * i / 32), 0.5 * 0.8 * math.sin(TAU * i / 32), 0.02)) for i in range(32)], 0.01, AGUALUZ, 4, cerrado=True)
        tubo(m, [Vector((0, -0.62, 0)), Vector((0, -0.62, 0.95)), Vector((0, -0.55, 1.05)), Vector((0, -0.4, 0.92))], 0.024, METAL, 6, col=ORO)  # the tap standing at its back
    foco(Vector(p) + Z * 1.0, 12, (0.5, 0.75, 1.0))


def bano_n5(m):
    """N5 «baño»: the round bathroom in the lounge's shell: the double basin under two round mirrors between towel
    shelves (west), the round glass shower among shelves (north-east), the toilet in its niche (east), the bath before
    two windows (south-west), the blue flower of light in the floor, cream vases of plants, the rosette above."""
    R, H = 4.5, 3.3
    sala_arcos(m, R, H, N5_BAHIAS, N5_EJES.values(), {"estante": estante_bano, "nicho": nicho_bano, "espejo": espejo_bano, "ducha": fondo_ducha}, n5=True)
    for r_ in (1.25, 1.55):  # the flower of light in the floor
        tubo(m, [polar(r_, TAU * i / 72, 0.012) for i in range(72)], 0.018, LUZ_SUELO, 4, cerrado=True)
    for k in range(8):
        a = TAU * k / 8
        tubo(m, [polar(0.08, a - 0.4, 0.012), polar(0.55, a - 0.22, 0.012), polar(1.0, a, 0.012), polar(0.55, a + 0.22, 0.012), polar(0.08, a + 0.4, 0.012)], 0.016, LUZ_SUELO, 4)
        tubo(m, [polar(0.15, a, 0.012), polar(0.8, a, 0.012)], 0.008, LUZ_SUELO, 3)
    bola(m, (0, 0, 0.0), 0.08, 8, 4, mat=NUCLEO, col=(1, 1, 1))
    lavabo_doble(m, R, 116, 168.5)  # it runs on into the niches' inner halves, as drawn
    ducha_n5(m, polar(R - 0.84, RAD(64.15)))
    inodoro(m, polar(R - 0.32, RAD(-2.8)), RAD(-2.8) + math.pi)
    banera(m, polar(R - 0.95, RAD(236)), RAD(236) + math.pi / 2)
    for a in (-28, 268, 19.5, 213, 196):
        jarron(m, polar(R - 0.55, RAD(a)), 1.0, oro=True)
    for a in (119.5, 165):  # small plants at the basin's ends
        torno(m, polar(R - 0.35, RAD(a), 0.86), [(0.07, 0), (0.1, 0.12), (0.09, 0.14)], 12, COLOR, (0.95, 0.68, 0.3))
        hojas_anchas(m, polar(R - 0.35, RAD(a), 0.99), 0.55, 8)
    for a in range(4):
        foco(polar(R * 0.45, TAU * a / 4 + 0.4, H - 0.3), 40)
    foco((0, 0, 1.6), 25)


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

H_R, H_H = 8.0, 8.4  # S06's section draws the dome nearly a half ball over the 16 m floor (the image wins)
H_PLAT = 1.6  # the platform's rim beyond the glass, its railing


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


def anillo_tablas(m, r0, r1, col, z=0.002, ancho=0.3, mat=None):
    """Concentric rings of boards from r0 to r1, their joints staggered, a seam between them (N5's floor, S06's walk)."""
    r_ = r0
    while r_ < r1 - 1e-6:
        r2 = min(r_ + ancho, r1)
        a = m.rng.uniform(0, TAU)
        fin = a + TAU
        while a < fin - 1e-6:
            b = min(fin, a + m.rng.uniform(1.1, 2.0) / max(r_, 0.5))
            k = max(1, round((b - a) / RAD(3)))
            g = 0.012 / max(r_, 0.3)
            vs = [polar(r_ + 0.006, a + g + (b - a - 2 * g) * j / k, z) for j in range(k + 1)] + [polar(r2 - 0.006, a + g + (b - a - 2 * g) * j / k, z) for j in range(k + 1)]
            m.add(vs, [(j, j + 1, k + 2 + j, k + 1 + j) for j in range(k)], mat or MIEL, m.var(col, 0.12), fija=True)
            a = b
        r_ = r2


def silla_n(m, p, mira, col=(1.0, 0.78, 0.5)):
    """A plain wooden chair, the sitter facing the plan angle mira."""
    with m.con(giro(mira, Vector(p))):
        caja(m, (0, 0, 0.45), (0.42, 0.42, 0.05), DORADA, col, bisel=0.015)
        caja(m, (-0.19, 0, 0.72), (0.05, 0.42, 0.5), DORADA, col, bisel=0.015)
        for x in (-0.18, 0.18):
            for y in (-0.18, 0.18):
                caja(m, (x, y, 0.22), (0.04, 0.04, 0.44), DORADA, col, bisel=0.0)


def mesa_n(m, p, ang, largo=1.6, ancho=0.8, sillas=True, cosas=(), lados=(-1, 1)):
    """S06's worktable on four legs, chairs at its long sides (lados: which), things on it: (kind, x) with kind
    caja/bandeja/maceta."""
    p = Vector(p)
    with m.con(giro(ang, p)):
        caja(m, (0, 0, 0.76), (largo, ancho, 0.06), DORADA, (1.1, 0.85, 0.55), bisel=0.02)
        for x in (-largo / 2 + 0.08, largo / 2 - 0.08):
            for y in (-ancho / 2 + 0.08, ancho / 2 - 0.08):
                caja(m, (x, y, 0.37), (0.07, 0.07, 0.74), DORADA, (0.9, 0.68, 0.45), bisel=0.0)
        for tipo, x in cosas:
            if tipo == "caja":  # a white case of instruments
                caja(m, (x, 0, 0.92), (0.36, 0.3, 0.26), COLOR, BLANCO, bisel=0.03)
                caja(m, (x, -0.151, 0.95), (0.24, 0.005, 0.12), COLOR, (0.12, 0.2, 0.3), bisel=0.0)
            elif tipo == "bandeja":  # a tray of seedlings
                caja(m, (x, 0, 0.82), (0.5, 0.36, 0.06), COLOR, (0.35, 0.25, 0.18), bisel=0.01)
                for i in range(12):
                    bola(m, Vector((x - 0.2 + 0.08 * (i % 6), -0.1 + 0.2 * (i // 6), 0.87)), 0.04, 5, 3, mat=COLOR, col=m.var((0.45, 0.8, 0.25), 0.1))
            else:
                torno(m, Vector((x, 0, 0.79)), [(0.08, 0), (0.12, 0.16), (0.1, 0.17)], 10, COLOR, BLANCO)
                hojas_anchas(m, Vector((x, 0, 0.94)), 0.5, 7)
    if sillas:
        for s_ in lados:
            for x in (-largo / 4, largo / 4):
                q = p + polar(x, ang) + polar((ancho / 2 + 0.32) * s_, ang + math.pi / 2)
                silla_n(m, q, ang + math.pi / 2 * (-s_) + math.pi)


def flores_moradas(m, p, e=1.0):
    """S06's propagation zone: leafy clumps under purple flower spikes."""
    p = Vector(p)
    mata(m, p, (0.45 * e, 0.45 * e, 0.5 * e), 12, 0.36 * e)
    for i in range(7):
        q = p + polar(m.rng.uniform(0, 0.35 * e), m.rng.uniform(0, TAU), m.rng.uniform(0.45, 0.85) * e)
        for k in range(5):
            bola(m, q + Z * (0.06 * k * e), (0.06 - 0.008 * k) * e, 6, 4, mat=COLOR, col=m.var((0.62, 0.3, 0.85), 0.1))


def etagere(m, a, r0, r1, niveles=(2.3, 4.4)):
    """S06 section's multilevel shelves, radial at the plan angle a: a planter box of greens below, shelves of white
    pots above on golden posts."""
    largo = r1 - r0
    with m.con(giro(a, polar((r0 + r1) / 2, a))):
        caja(m, (0, 0, 0.55), (largo, 0.9, 1.1), DORADA, (1.0, 0.75, 0.48), bisel=0.04)
        for k in range(int(largo / 0.5)):
            mata(m, Vector((-largo / 2 + 0.25 + 0.5 * k, 0, 1.12)), (0.3, 0.35, 0.35), 8, 0.3)
        for x in (-largo / 2 + 0.06, largo / 2 - 0.06):
            for y in (-0.38, 0.38):
                caja(m, (x, y, (niveles[-1] + 0.1) / 2 + 0.55), (0.08, 0.08, niveles[-1] - 1.0), DORADA, (1.1, 0.85, 0.55), bisel=0.0)
        for z in niveles:
            caja(m, (0, 0, z), (largo, 0.85, 0.06), DORADA, (1.1, 0.85, 0.55), bisel=0.02)
            for k in range(int(largo / 0.6)):
                x = -largo / 2 + 0.32 + 0.6 * k
                torno(m, Vector((x, 0, z + 0.03)), [(0.15, 0), (0.21, 0.3), (0.19, 0.31)], 12, COLOR, BLANCO)
                mata(m, Vector((x, 0, z + 0.36)), (0.42, 0.42, 0.48), 16, 0.36)


def mesa_cultivo(m, a, r0, r1, alto=0.85):
    """S06's «mesas de cultivo»: a long radial table of pots of greens."""
    largo = r1 - r0
    with m.con(giro(a, polar((r0 + r1) / 2, a))):
        caja(m, (0, 0, alto - 0.05), (largo, 0.9, 0.1), DORADA, (1.1, 0.85, 0.55), bisel=0.02)
        for x in (-largo / 2 + 0.1, 0, largo / 2 - 0.1):
            for y in (-0.35, 0.35):
                caja(m, (x, y, (alto - 0.1) / 2), (0.08, 0.08, alto - 0.1), DORADA, (0.9, 0.68, 0.45), bisel=0.0)
        for k in range(int(largo / 0.45)):
            for y in (-0.22, 0.22):
                q = Vector((-largo / 2 + 0.25 + 0.45 * k, y, alto))
                torno(m, q, [(0.1, 0), (0.13, 0.18), (0.11, 0.19)], 10, COLOR, BLANCO)
                mata(m, q + Z * 0.22, (0.18, 0.18, 0.2), 6, 0.2)


def cama_cultivo(m, a0, a1, r0, r1, alto=0.45, morada=False):
    """A curved raised bed of soil between golden boards, rows of greens (or purple flowers) in it."""
    n = max(3, int((a1 - a0) / RAD(4)))
    for i in range(n):
        a, b = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
        for r_ in (r0, r1):
            m.add([polar(r_, a), polar(r_, b), polar(r_, b, alto), polar(r_, a, alto)], [(0, 1, 2, 3)], DORADA, (1.0, 0.75, 0.48), fija=True)
        m.add([polar(r0, a, alto - 0.05), polar(r0, b, alto - 0.05), polar(r1, b, alto - 0.05), polar(r1, a, alto - 0.05)], [(0, 1, 2, 3)], COLOR, (0.42, 0.3, 0.2), fija=True)
    nk = max(1, int((a1 - a0) * (r0 + r1) / 2 / 0.42))
    for k in range(nk):
        u = a0 + (a1 - a0) * (k + 0.5) / nk
        for r_ in (r0 + 0.3, (r0 + r1) / 2, r1 - 0.3) if r1 - r0 > 1.0 else ((r0 + r1) / 2,):
            if morada:
                flores_moradas(m, polar(r_, u + m.rng.uniform(-0.03, 0.03), alto - 0.05), 0.8)
            else:
                mata(m, polar(r_, u + m.rng.uniform(-0.03, 0.03), alto - 0.05), (0.34, 0.34, 0.36), 10, 0.32)


def huerto(m):
    """S06's greenhouse: a glass dome near a half ball on golden ribs over a platform with its railing; the living
    tree in the middle forking into its crown, the water coming down from the crown into the glass tank round its foot
    and on down the trunk; the round table of pots; the plan's eight zones round the core: walks north and south,
    towers and beds of greens, the long tables of pots, the purple propagation beds, the worktables of cases and
    seedlings, the blue tanks of the watering, the training tables with their chairs; the section's tiered shelves of
    white pots; wisteria from the ribs; the platform's limbs and hanging greens below."""
    R, H = H_R, H_H
    # the platform: its thickness, the honey floor, its rim and railing beyond the glass, the tree's limbs below
    disco(m, (0, 0, 0), R + H_PLAT, 1.2, DORADA, (0.85, 0.62, 0.38), 72, z=-1.2)
    anillo_tablas(m, 0.0, R + H_PLAT - 0.05, (0.85, 0.65, 0.45), z=0.003, ancho=0.4)
    tubo(m, [polar(R + H_PLAT, TAU * i / 96, -0.6) for i in range(96)], 0.1, DORADA, 6, cerrado=True, col=ORO_N)
    for i in range(72):
        a = TAU * i / 72
        tubo(m, [polar(R + H_PLAT - 0.15, a, 0), polar(R + H_PLAT - 0.15, a, 1.0)], 0.035, DORADA, 5, col=ORO_N)
    for z in (0.5, 1.0):
        tubo(m, [polar(R + H_PLAT - 0.15, TAU * i / 96, z) for i in range(96)], 0.04 if z > 0.6 else 0.025, DORADA, 6, cerrado=True, col=ORO_N)
    rama(m, [Vector((0, 0, -9)), Vector((0.1, 0, -5)), Vector((0, 0, -2)), Vector((0, 0, -1.2))], [1.6, 1.3, 1.1, 1.0], 14, DORADA, (0.95, 0.75, 0.5), lobulos=5)
    yc = -2.0  # the section's cut (huerto-corte): its face of the platform, and no limb crossing it
    xc = math.sqrt((R + H_PLAT) ** 2 - yc * yc)
    m.add([Vector((-xc, yc + 0.01, -1.2)), Vector((xc, yc + 0.01, -1.2)), Vector((xc, yc + 0.01, 0.0)), Vector((-xc, yc + 0.01, 0.0))], [(0, 1, 2, 3)], CORTE_ORO, (1, 1, 1), fija=True)
    for i in range(7):
        a = TAU * i / 7 + 0.2
        if math.sin(a) < -0.2:
            continue
        rama(m, [polar(0.6, a, -3.5), polar(2.5, a, -2.6), polar(4.8, a + 0.1, -1.7), polar(R + 0.5, a + 0.15, -1.25)], [0.5, 0.38, 0.28, 0.2], 9, DORADA, (0.95, 0.75, 0.5))
    for i in range(30):
        a = TAU * i / 30
        colgante(m, polar(R + H_PLAT - 0.1, a, -1.1), m.rng.uniform(1.0, 2.2), 0.36)
    tubo(m, [Vector((0.0, -0.95, -1.2)), Vector((0.0, -1.05, -5.0)), Vector((0.0, -1.3, -8.5))], 0.1, AGUALUZ, 6)  # the water on down the trunk
    # the glass dome on its living ribs, rings, the crown ring at the top
    casquete(m, R, H, 0, TAU, 0.0, math.pi / 2 - 0.06, CRISTAL, (1, 1, 1), 48, 12)
    for i in range(16):
        nervio_cupula(m, R - 0.05, H - 0.05, TAU * i / 16, 0.2, 0.11, t1=math.pi / 2 - 0.08)
        bola(m, polar(R + 0.05, TAU * i / 16, 0.15), 0.26, 8, 5, mat=DORADA, col=ORO_N)
    tubo(m, [polar(R + 0.05, TAU * i / 64, 0.05) for i in range(64)], 0.2, DORADA, 6, cerrado=True, col=ORO_N)
    for t in (0.42, 0.85, 1.2):
        tubo(m, [polar(R * math.cos(t) - 0.08, TAU * i / 48, H * math.sin(t)) for i in range(48)], 0.08, DORADA, 6, cerrado=True)
    zc = H * math.sin(math.pi / 2 - 0.06)
    tubo(m, [polar(R * math.cos(math.pi / 2 - 0.06) + 0.1, TAU * i / 32, zc) for i in range(32)], 0.16, DORADA, 6, cerrado=True, col=ORO_N)
    torno(m, (0, 0, zc - 0.05), [(0.0, 0), (0.75, 0.05), (0.85, 0.25), (0.0, 0.35)], 20, DORADA, ORO_N)
    # the floors: the core (zone 1), the ring walk, the north and south walks
    disco(m, (0, 0, 0), 1.7, 0.04, MIEL, (1.15, 1.0, 0.8), 48)
    for r_ in (0.9, 1.6):
        tubo(m, [polar(r_, TAU * i / 64, 0.045) for i in range(64)], 0.02, DORADA, 4, cerrado=True, col=(0.8, 0.6, 0.4))
    anillo_tablas(m, 1.7, 3.0, (1.05, 0.9, 0.7), z=0.03, ancho=0.32)
    tubo(m, [polar(3.0, TAU * i / 72, 0.04) for i in range(72)], 0.05, DORADA, 4, cerrado=True, col=ORO_N)
    for a in (RAD(90), RAD(270)):
        t = polar(1, a + math.pi / 2)
        r_ = 3.0
        while r_ < R - 0.3:
            c = polar(r_ + 0.11, a, 0.03)
            m.add([c - t * 0.75 - polar(0.1, a), c + t * 0.75 - polar(0.1, a), c + t * 0.75 + polar(0.1, a), c - t * 0.75 + polar(0.1, a)], [(0, 1, 2, 3)], MIEL, m.var((1.05, 0.9, 0.7), 0.1), fija=True)
            r_ += 0.24
        for s_ in (-1, 1):
            tubo(m, [polar(3.0, a + s_ * 0.78 / 3.0, 0.06), polar(R - 0.3, a + s_ * 0.78 / (R - 0.3), 0.06)], 0.05, DORADA, 4, col=ORO_N)
    for g in (15, 60, 120, 172, 205, 263, -55, -15):  # the zones' golden sills
        tubo(m, [polar(3.0, RAD(g), 0.06), polar(R - 0.25, RAD(g), 0.06)], 0.06, DORADA, 4, col=ORO_N)
    # the living tree: the trunk forking into two limbs and the crown, four more limbs into the ribs
    rama(m, [Vector((0, 0, 0)), Vector((0.05, 0, 1.4)), Vector((0, 0.05, 2.6)), Vector((0, 0, 3.3))], [0.75, 0.5, 0.46, 0.46], 14, DORADA, (1, 1, 1), lobulos=5, hondo=0.1)
    for a in (RAD(0), RAD(180)):
        rama(m, [Vector((0, 0, 3.1)), polar(0.8, a, 4.1), polar(1.9, a, 5.0), polar(2.8, a, 6.0)], [0.45, 0.38, 0.3, 0.2], 10, DORADA, (1, 1, 1))
    for i in range(4):
        a = RAD(55 + 90 * i)
        limb = [Vector((0, 0, 3.4)), polar(1.0, a, 4.6), polar(2.8, a + 0.08, 5.9), polar(4.6, a + 0.14, 6.9), polar(R * math.cos(1.0) - 0.1, a + 0.2, H * math.sin(1.0))]
        rama(m, limb, [0.32, 0.26, 0.2, 0.16, 0.13], 9, DORADA, (1, 1, 1))
    mata(m, (0, 0, 4.9), (3.5, 3.5, 1.1), 170, 0.9)
    mata(m, (0, 0, 5.9), (2.5, 2.5, 0.8), 90, 0.8)
    for a in (RAD(0), RAD(180)):  # the water: from the crown down both sides into the tank
        tubo(m, [polar(1.6, a, 5.0), polar(1.2, a, 3.6), polar(0.9, a, 2.4), polar(0.75, a, 1.55)], 0.1, AGUALUZ, 8)
        tubo(m, [polar(1.6, a, 5.0) - Z * 0.02 + polar(0.05, a + 1.5), polar(0.75, a, 1.55) + polar(0.05, a + 1.5)], 0.03, NUCLEO, 4)
    # the glass tank round the trunk's foot, its blue water; the round table of pots round it
    torno(m, (0, 0, 0), [(1.05, 0), (1.05, 0.12), (0.0, 0.12)], 32, COLOR, BLANCO)
    for i in range(36):
        a, b = TAU * i / 36, TAU * (i + 1) / 36
        m.add([polar(1.0, a, 0.12), polar(1.0, b, 0.12), polar(1.0, b, 1.55), polar(1.0, a, 1.55)], [(0, 1, 2, 3)], CRISTAL, (0.85, 0.95, 1.0), fija=True)
    torno(m, (0, 0, 0.12), [(0.97, 0), (0.97, 1.15), (0.6, 1.15)], 32, HOJA_AGUA, (1, 1, 1))
    tubo(m, [polar(1.02, TAU * i / 36, 1.55) for i in range(36)], 0.04, DORADA, 5, cerrado=True, col=ORO_N)
    foco((0, -1.3, 1.0), 25, (0.5, 0.8, 1.0))
    anillo_tablas(m, 1.1, 1.75, (1.1, 0.85, 0.55), z=0.82, ancho=0.65, mat=DORADA)
    tubo(m, [polar(1.75, TAU * i / 48, 0.8) for i in range(48)], 0.04, DORADA, 5, cerrado=True, col=ORO_N)
    for i in range(8):
        b = TAU * i / 8 + 0.2
        caja(m, polar(1.45, b, 0.4), (0.1, 0.1, 0.8), DORADA, (0.9, 0.68, 0.45), bisel=0.0)
    for i in range(10):
        b = TAU * i / 10
        torno(m, polar(1.45, b, 0.83), [(0.11, 0), (0.14, 0.2), (0.12, 0.21)], 10, COLOR, BLANCO)
        hojas_anchas(m, polar(1.45, b, 1.02), 0.6, 8)
    # zone 2 (north): beds of greens either side of the walk, a tower at its end
    for a0, a1 in ((62, 75), (105, 118)):  # their edges stay off the walk
        cama_cultivo(m, RAD(a0), RAD(a1), 3.3, 6.6)
    torre_cultivo(m, polar(7.0, RAD(90)))
    torre_cultivo(m, polar(6.9, RAD(68)), 2.3, 4)
    torre_cultivo(m, polar(6.9, RAD(112)), 2.3, 4)
    # zone 3 (north-east): greens, a white case, the section's tiered shelves; the long table of pots on the east line
    cama_cultivo(m, RAD(35), RAD(57), 5.0, 7.0)
    etagere(m, RAD(38), 3.4, 6.4)
    caja(m, polar(6.9, RAD(46), 0.45), (0.6, 0.6, 0.9), COLOR, BLANCO, bisel=0.05)
    mesa_cultivo(m, RAD(0), 3.3, 6.9)
    # zone 4 (south-east): the purple propagation beds; zone 5 (south): beds of greens beside the south walk
    cama_cultivo(m, RAD(-50), RAD(-20), 3.3, 6.8, morada=True)
    cama_cultivo(m, RAD(-75), RAD(-58), 3.3, 6.8)
    # zone 6 (south-west): worktables of cases and seedling trays
    mesa_n(m, polar(4.4, RAD(225)), RAD(225) + math.pi / 2, 1.8, 0.8, False, (("caja", -0.5), ("bandeja", 0.15), ("caja", 0.6)))
    mesa_n(m, polar(6.4, RAD(240)), RAD(240) + math.pi / 2, 1.8, 0.8, False, (("bandeja", -0.5), ("bandeja", 0.1), ("maceta", 0.65)))
    cama_cultivo(m, RAD(240), RAD(255), 3.3, 5.0)
    # zone 7 (west): the watering's blue tanks and white machines
    for a, r_ in ((185, 6.6), (198, 6.4)):
        q = polar(r_, RAD(a))
        torno(m, q, [(0.5, 0), (0.5, 1.3), (0.42, 1.45), (0.0, 1.5)], 24, COLOR, (0.25, 0.6, 0.95))
        tubo(m, [q + polar(0.5, RAD(a) + math.pi, 0.3), q + polar(0.5, RAD(a) + math.pi, 1.2)], 0.03, AGUALUZ, 4)
    for a, r_ in ((183, 4.4), (197, 4.6)):
        with m.con(giro(RAD(a), polar(r_, RAD(a)))):
            caja(m, (0, 0, 0.5), (0.6, 0.8, 1.0), COLOR, BLANCO, bisel=0.05)
            caja(m, (-0.305, 0, 0.7), (0.01, 0.5, 0.3), COLOR, (0.12, 0.2, 0.3), bisel=0.0)
            caja(m, (-0.31, 0, 0.45), (0.01, 0.6, 0.03), AGUALUZ, (1, 1, 1), bisel=0.0)
    # the bench on the west line; zone 8 (north-west): the training tables with their chairs, the tiered shelves
    mesa_cultivo(m, RAD(176), 3.3, 6.9, alto=0.5)
    mesa_n(m, polar(4.9, RAD(160)), RAD(160) + math.pi / 2, 1.6, 0.8, True, (("maceta", 0.0),))
    etagere(m, RAD(142), 3.4, 6.4)
    mesa_n(m, polar(6.6, RAD(130)), RAD(130) + math.pi / 2, 1.4, 0.7, True, ())
    # the section's tables on the ring walk, in front of the shelves (their chairs on the south side: the walk round
    # the tree stays open)
    for x in (2.6, -2.6):
        mesa_n(m, (x, -1.1, 0), 0.0 if x > 0 else math.pi, 1.2, 0.7, True, (("maceta", 0.0),), lados=(-1,) if x > 0 else (1,))
    # lush green along the glass, the walks' ends kept clear; wisteria from the ribs
    for i in range(32):
        a = TAU * i / 32
        if min(abs((a - RAD(90) + math.pi) % TAU - math.pi), abs((a - RAD(270) + math.pi) % TAU - math.pi)) < RAD(9):
            continue
        frondosa(m, polar(R - 0.75, a, 0), m.rng.uniform(1.2, 1.7))
        if i % 2:
            helecho(m, polar(R - 0.85, a + 0.1, 0), 1.1, a)
    for a, rr, z, n in ((RAD(120), 5.0, 6.6, 10), (RAD(60), 5.0, 6.6, 10), (RAD(232), 4.2, 6.2, 18), (RAD(308), 4.2, 6.2, 18)):
        glicinia(m, polar(rr, a, z), 2.2, n)
    foco((0, 0, 4.5), 300)


# ── S15: the module of upbringing and growth, 24 x 20 m under one low dome round a tree of water ───────────────────────
K_H, K_P, K_CORONA = 7.5, 2.2, 0.46  # S15's section: 7.5 m at the top, a low superellipse shoulder (4.5 m usable at the sides)
K_GALERIA = 3.3  # the gallery's floor


def k_contorno(t):
    """S15's plan, as drawn: four lobes (zones 1, 3, 4, 6) on an oval that bulges at the sides (zones 2, 5); its radius at
    the plan angle t, kept inside the 24 x 20 m box."""
    u = Vector((math.cos(t), math.sin(t)))
    r = 1 / math.sqrt((u.x / 11.6) ** 2 + (u.y / 8.6) ** 2)
    for sx in (-1, 1):
        for sy in (-1, 1):
            c = Vector((5.6 * sx, 4.4 * sy))
            pr = c.dot(u)
            d2 = c.length_squared - pr * pr
            if pr > 0 and d2 < 5.4 ** 2:
                r = max(r, pr + math.sqrt(5.4 ** 2 - d2))
    return min(r, 11.8 / max(abs(u.x), 1e-6), 9.9 / max(abs(u.y), 1e-6))


def k_domo(t, s_):
    """The dome's point over the plan angle t at the fraction s_ of the way out (0 the top, 1 the wall's foot)."""
    r = k_contorno(t) * s_
    return polar(r, t, K_H * max(0.0, 1 - s_ ** K_P) ** (1 / K_P))


def k_alto(x, y):
    """The dome's height over a plan point."""
    t = math.atan2(y, x)
    return K_H * max(0.0, 1 - min(1.0, math.hypot(x, y) / k_contorno(t)) ** K_P) ** (1 / K_P)


def k_banda(m, pts, ancho, alto, mat, col, cerrado=False, z=0.0):
    """A low band (a zone's curb, a planter's edge) along pts: its top and both sides."""
    n = len(pts)
    for i in range(n if cerrado else n - 1):
        a, b = Vector(pts[i]), Vector(pts[(i + 1) % n])
        d = (b - a).normalized()
        q = Vector((-d.y, d.x, 0)) * ancho / 2
        a0, a1, b0, b1 = a + q, a - q, b + q, b - q
        zs = Z * (z + alto)
        m.add([a0 + zs, a1 + zs, b1 + zs, b0 + zs], [(0, 1, 2, 3)], mat, col, fija=True)
        for u, v in ((a0, b0), (b1, a1)):
            m.add([u + Z * z, v + Z * z, v + zs, u + zs], [(0, 1, 2, 3)], mat, col, fija=True)


def k_zona(a0, a1, r0, margen=0.55, n=10):
    """A zone's outline: from the ring path's edge r0 out to the wall (less margen), between the plan angles a0 and a1,
    its corners rounded."""
    pts = [polar(r0, a0 + (a1 - a0) * i / n) for i in range(n + 1)]
    pts += [polar(k_contorno(a1 - (a1 - a0) * i / n) - margen, a1 - (a1 - a0) * i / n) for i in range(n + 1)]
    for _ in range(2):  # Chaikin: the drawing's soft ovals
        pts = [q for i in range(len(pts)) for q in (pts[i] * 0.75 + pts[(i + 1) % len(pts)] * 0.25, pts[i] * 0.25 + pts[(i + 1) % len(pts)] * 0.75)]
    return pts


def cama_dosel(m, p, a, tela=(0.78, 0.7, 0.95)):
    """Upbringing: a bed under a canopy of living arches and lilac curtains, its head towards the plan angle a."""
    p = Vector(p)
    with m.con(giro(a, p)):
        caja(m, (0, 0, 0.22), (2.1, 1.6, 0.36), DORADA, (1.0, 0.98, 0.78), bisel=0.08)
        caja(m, (0.05, 0, 0.47), (1.95, 1.5, 0.2), TELA, (0.93, 0.9, 0.98), bisel=0.08)
        caja(m, (-0.35, 0, 0.6), (1.1, 1.55, 0.12), TELA, tela, bisel=0.05)
        for y in (-0.38, 0.38):
            caja(m, (0.8, y, 0.68), (0.3, 0.55, 0.2), TELA, (0.98, 0.95, 0.88), bisel=0.08)
        for x in (-1.0, 1.0):
            for y in (-0.75, 0.75):
                tubo(m, [Vector((x, y, 0)), Vector((x * 1.02, y * 1.04, 1.4)), Vector((x * 0.9, y * 0.9, 2.3))], 0.07, DORADA, 6, col=(1.0, 0.98, 0.78))
        for y in (-0.75, 0.75):  # the arches over it
            tubo(m, [Vector((-0.9 + 1.8 * k / 8, y * 0.9, 2.3 + 0.45 * math.sin(math.pi * k / 8))) for k in range(9)], 0.06, DORADA, 6, col=(1.0, 0.98, 0.78))
        for x in (-0.9, 0.9):
            tubo(m, [Vector((x, -0.68 + 1.36 * k / 8, 2.3 + 0.3 * math.sin(math.pi * k / 8))) for k in range(9)], 0.05, DORADA, 6, col=(1.0, 0.98, 0.78))
        for x, y in ((1.0, -0.8), (1.0, 0.8), (-1.0, -0.8), (-1.0, 0.8)):  # the curtains, gathered at the posts
            for k in range(3):
                q = Vector((x, y, 0))
                tubo(m, [q + Vector((-0.12 * x + 0.05 * k, 0.04 * k * (1 if y > 0 else -1), 2.25)), q + Vector((-0.2 * x, -0.15 * (1 if y > 0 else -1) + 0.05 * k, 1.2)), q + Vector((-0.1 * x, 0.04 * k, 0.15))], 0.1 - 0.02 * k, TELA, 6, col=m.var(tela, 0.05))
        bola(m, Vector((0, 0, 2.45)), 0.18, 10, 6, mat=CALIDEZ, col=(1, 1, 1))


def cama_nido(m, p, r=1.1, tela=(0.62, 0.55, 0.86)):
    """A round nest-bed of cushions in a wooden ring."""
    p = Vector(p)
    torno(m, p, [(r, 0), (r + 0.08, 0.15), (r + 0.06, 0.42), (r - 0.06, 0.45), (r - 0.1, 0.32), (0.0, 0.32)], 24, DORADA, (1.0, 0.98, 0.78))
    torno(m, p + Z * 0.3, [(r - 0.1, 0), (r - 0.12, 0.12), (r * 0.6, 0.18), (0.0, 0.2)], 20, TELA, (0.86, 0.84, 0.95))
    for i in range(5):
        a = TAU * i / 5
        bola(m, p + polar(r * 0.62, a, 0.55), (0.26, 0.2), 8, 5, mat=TELA, col=m.var(tela, 0.08))


def tobogan(m, c, r=1.25, alto=2.4, vueltas=0.85, a0=0.0):
    """Play: the spiral slide round its trunk, from the tree-house platform to the floor."""
    c = Vector(c)
    n = 28
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n
        z0, z1 = alto * (1 - t0) + 0.25, alto * (1 - t1) + 0.25
        b0, b1 = a0 + TAU * vueltas * t0, a0 + TAU * vueltas * t1
        m.add([c + polar(r - 0.4, b0, z0), c + polar(r + 0.4, b0, z0), c + polar(r + 0.4, b1, z1), c + polar(r - 0.4, b1, z1)], [(0, 1, 2, 3)], DORADA, (1.0, 1.0, 0.85), fija=True)
        for rr in (r - 0.42, r + 0.42):
            m.add([c + polar(rr, b0, z0), c + polar(rr, b1, z1), c + polar(rr, b1, z1 + 0.25), c + polar(rr, b0, z0 + 0.25)], [(0, 1, 2, 3)], DORADA, (0.95, 0.86, 0.64), fija=True)
    tubo(m, [c + Z * 0.0, c + Z * (alto + 0.4)], 0.22, CORTEZA, 8, col=(0.75, 0.55, 0.35))


def orbe(m, p, r=0.22):
    """Study: a glowing globe on its little stand."""
    p = Vector(p)
    torno(m, p, [(0.16, 0), (0.12, 0.06), (0.05, 0.1), (0.08, 0.14)], 10, DORADA, (1.0, 1.0, 0.71))
    bola(m, p + Z * (0.14 + r), r, 12, 8, mat=AGUALUZ, col=(1, 1, 1))
    tubo(m, [p + Z * (0.14 + r) + Vector((r * 1.15 * math.cos(TAU * i / 16), 0, r * 1.15 * math.sin(TAU * i / 16))) for i in range(16)], 0.01, DORADA, 4, cerrado=True, col=ORO)


def cristal_morado(m, p, e=1.0):
    """The workshops' purple crystal lamps."""
    p = Vector(p)
    torno(m, p, [(0.12 * e, 0), (0.1 * e, 0.06 * e), (0.0, 0.07 * e)], 8, DORADA, (1.0, 1.0, 0.71))
    for i in range(5):
        a = TAU * i / 5
        h = (0.3 + 0.12 * (i % 2)) * e
        base = p + polar(0.03 * e, a, 0.06 * e)
        tip = p + polar(0.09 * e, a, h)
        m.add([base + polar(0.035 * e, a + 1.5), base + polar(0.035 * e, a - 1.5), tip], [(0, 1, 2)], MORADO_LUZ, (1, 1, 1), fija=True)
        m.add([base + polar(0.035 * e, a - 1.5), base + polar(0.035 * e, a + 1.5), tip], [(0, 1, 2)], MORADO_LUZ, (1, 1, 1), fija=True)
    bola(m, p + Z * 0.2 * e, 0.06 * e, 6, 4, mat=NUCLEO, col=(1, 1, 1))
    foco(p + Z * 0.25 * e, 12 * e, (0.75, 0.4, 1.0))


def k_mesa_taller(m, p, a, largo=3.0):
    """Workshops: the long workbench, its stools, purple crystals and things on it."""
    p = Vector(p)
    with m.con(giro(a, p)):
        caja(m, (0, 0, 0.82), (largo, 1.0, 0.1), DORADA, (1.0, 1.0, 0.85), bisel=0.03)
        for x in (-largo / 2 + 0.15, largo / 2 - 0.15):
            caja(m, (x, 0, 0.4), (0.14, 0.85, 0.8), DORADA, (0.95, 0.86, 0.64), bisel=0.02)
        caja(m, (0, 0, 0.25), (largo - 0.3, 0.7, 0.04), DORADA, (0.95, 0.86, 0.64), bisel=0.0)
        for k in range(3):
            cristal_morado(m, Vector((-largo / 2 + 0.5 + k * (largo - 1.0) / 2, 0.1 * (k % 2), 0.87)), 2.2 if k == 1 else 1.6)
        for k in range(5):
            caja(m, (-largo / 2 + 0.35 + k * (largo - 0.7) / 4, -0.25, 0.92), (0.18, 0.14, 0.1), COLOR, m.var((0.5, 0.7, 0.9), 0.2), bisel=0.02)
    for s_ in (-1, 1):
        for k in range(3):
            taburete(m, p + polar(-largo / 2 + 0.5 + k * (largo - 1.0) / 2, a) + polar(0.85 * s_, a + math.pi / 2), 0.5)


def k_pecera(m, p, r=0.9, alto=1.6):
    """Living together: the aquatic citizens' tank."""
    p = Vector(p)
    torno(m, p, [(r + 0.1, 0), (r + 0.1, 0.3), (0.0, 0.3)], 24, DORADA, (1.0, 0.98, 0.78))
    torno(m, p + Z * 0.3, [(r - 0.04, 0), (r - 0.04, alto - 0.15), (0.0, alto - 0.15)], 24, HOJA_AGUA, (0.6, 0.85, 1.0))
    for i in range(32):
        a, b = TAU * i / 32, TAU * (i + 1) / 32
        m.add([p + polar(r, a, 0.3), p + polar(r, b, 0.3), p + polar(r, b, alto + 0.3), p + polar(r, a, alto + 0.3)], [(0, 1, 2, 3)], CRISTAL, (0.85, 0.95, 1.0), fija=True)
    tubo(m, [p + polar(r + 0.03, TAU * i / 32, alto + 0.3) for i in range(32)], 0.04, DORADA, 5, cerrado=True, col=ORO)
    for i in range(5):
        mata(m, p + polar(r * 0.5, TAU * i / 5, 0.5), (0.15, 0.15, 0.4), 5, 0.2)


def k_cueva(m, p, a, r=1.0):
    """Living together: the reptilian citizens' warm cave of stone."""
    p = Vector(p)
    with m.con(giro(a, p)):
        casquete(m, r, r * 0.9, RAD(40), RAD(320), 0.0, math.pi / 2, PIEDRA, (0.78, 0.7, 0.58), 16, 6)
        casquete(m, r + 0.12, r * 0.9 + 0.12, RAD(40), RAD(320), 0.0, math.pi / 2, PIEDRA, (0.72, 0.64, 0.52), 16, 6)
        disco(m, (0, 0, 0), r, 0.05, PIEDRA, (0.62, 0.55, 0.45), 16)


def k_percha(m, p):
    """Living together: the winged citizens' perch, a branched stand with its shelter on top."""
    p = Vector(p)
    tubo(m, [p, p + Z * 1.6, p + Vector((0.2, 0.1, 2.4))], 0.08, DORADA, 6, col=(1.0, 0.98, 0.78))
    for k in range(4):
        a = TAU * k / 4 + 0.4
        tubo(m, [p + Z * (1.0 + 0.3 * k), p + polar(0.65, a, 1.15 + 0.3 * k)], 0.035, DORADA, 5, col=(1.0, 0.94, 0.71))
    with m.con(Matrix.Translation(p + Vector((0.2, 0.1, 2.4)))):
        casquete(m, 0.45, 0.4, 0, TAU, 0.0, math.pi / 2, TRENZADO, (0.95, 0.85, 0.65), 12, 4)


def k_burbuja(m, p, r=1.5):
    """Health: the glass bubble with its couch and screen (the general view's right)."""
    p = Vector(p)
    with m.con(Matrix.Translation(p)):
        casquete(m, r, r * 1.1, 0, TAU, 0.0, math.pi / 2, CRISTAL, (0.85, 0.95, 1.0), 24, 8)
        for k in range(8):
            nervio_cupula(m, r, r * 1.1, TAU * k / 8, 0.04, 0.04, mat=DORADA)
        torno(m, (0, 0, 0), [(r + 0.08, 0), (r + 0.08, 0.25), (0.0, 0.25)], 24, DORADA, (1.0, 0.98, 0.78))
        caja(m, (0, 0.2, 0.5), (1.6, 0.7, 0.3), TELA, (0.92, 0.92, 0.97), bisel=0.1)
        caja(m, (0, -0.55, 0.95), (0.8, 0.05, 0.5), PANTALLA, (0.6, 0.85, 1.0), bisel=0.0)
        bola(m, (0, 0, r * 1.1 - 0.1), 0.12, 8, 5, mat=AGUALUZ, col=(1, 1, 1))


# S15's plan (sheet scale, 24 m = 268 px): each zone an oval in its golden curb, (centre, half-axes, turn in degrees)
K_ZONAS = {1: ((-5.4, -5.2), 4.4, 2.5, -10), 2: ((-7.7, -0.3), 3.4, 2.0, 0), 3: ((-6.1, 5.3), 4.7, 3.1, 8),
           4: ((6.1, 5.3), 4.7, 3.1, -8), 5: ((7.7, -0.3), 3.4, 2.0, 0), 6: ((5.4, -5.2), 4.4, 2.5, 10)}
K_POSTES = (-38, -14, 14, 24, 58, 90, 122, 158)  # the gallery's posts (plan degrees): each zone's view between two


def k_en_zona(z, q, holgura=0.0):
    (cx, cy), a, b, g = K_ZONAS[z]
    d = Vector((q[0] - cx, q[1] - cy))
    d.rotate(Matrix.Rotation(-RAD(g), 2))
    return (d.x / (a - holgura)) ** 2 + (d.y / (b - holgura)) ** 2 <= 1


def k_fondo(z, t, holgura=0.6):
    """How far from the middle, along the plan angle t, the zone z's far curb is (less holgura)."""
    r = 2.0
    for k in range(400):
        rr = 2.0 + k * 0.03
        if k_en_zona(z, polar(rr, t)):
            r = rr
    return r - holgura


def k_ovalo(z, n=64, mas=0.0):
    (cx, cy), a, b, g = K_ZONAS[z]
    return [Vector((cx, cy, 0)) + (Matrix.Rotation(RAD(g), 3, "Z") @ Vector(((a + mas) * math.cos(TAU * i / n), (b + mas) * math.sin(TAU * i / n), 0))) for i in range(n)]


def k_estante(m, p, a, w=1.2, h=2.3, baldas=5, que="libros"):
    """S15's shelves of living wood: golden, an arched top; books, jars of colours or boxes."""
    with en_sitio(m, p, a):
        for s_ in (-1, 1):
            caja(m, (s_ * (w / 2 - 0.04), 0, h / 2), (0.08, 0.38, h), DORADA, (1.0, 0.96, 0.71), bisel=0.02)
        caja(m, (0, 0.17, h / 2), (w - 0.1, 0.03, h), DORADA, (0.8, 0.7, 0.51), bisel=0.0)
        tubo(m, [Vector((-w / 2 + 0.04, -0.15, h)), Vector((0, -0.15, h + 0.25)), Vector((w / 2 - 0.04, -0.15, h))], 0.05, DORADA, 5, col=(1.0, 0.96, 0.71))
        paso = (h - 0.12) / baldas
        for k in range(baldas + 1):
            caja(m, (0, 0, 0.08 + paso * k), (w - 0.1, 0.34, 0.04), DORADA, (1.0, 1.0, 0.78), bisel=0.0)
            if k == baldas:
                break
            z, alto = 0.1 + paso * k, paso - 0.06
            if que == "libros":
                hoja(m, (0, -0.1, z + alto * 0.45), w - 0.14, alto * 0.88, LIBROS, m.var((1, 1, 1), 0.15), rep=w)
                continue
            for i in range(int((w - 0.2) / 0.17)):
                x = -w / 2 + 0.17 + 0.17 * i
                if que == "frascos":
                    col = m.var(((0.35, 0.6, 0.95), (0.4, 0.8, 0.45), (0.95, 0.65, 0.3), (0.7, 0.45, 0.9))[(i + k) % 4], 0.1)
                    torno(m, (x, -0.02, z), [(0.06, 0), (0.065, alto * 0.45), (0.03, alto * 0.55), (0.035, alto * 0.62)], 8, COLOR, col)
                else:
                    caja(m, (x, -0.02, z + 0.07), (0.14, 0.2, 0.14), COLOR, m.var((0.85, 0.7, 0.5), 0.15), bisel=0.01)


def k_cama(m, p, a, ancho=1.7, tela=(0.72, 0.64, 0.92)):
    """A deep bed of cushions on a rounded wooden base, its head towards the plan angle a."""
    p = Vector(p)
    with m.con(giro(a, p)):
        caja(m, (0, 0, 0.2), (2.15, ancho + 0.1, 0.4), DORADA, (1.0, 0.96, 0.71), bisel=0.12)
        caja(m, (-0.05, 0, 0.48), (2.0, ancho, 0.26), TELA, (0.95, 0.93, 0.98), bisel=0.12)
        caja(m, (-0.4, 0, 0.62), (1.2, ancho + 0.05, 0.1), TELA, tela, bisel=0.06)
        for k, y in enumerate((-ancho / 2 + 0.3, -0.1 if ancho > 1.2 else 0.0, ancho / 2 - 0.3)):
            caja(m, (0.8, y, 0.78), (0.28, 0.5, 0.36), TELA, m.var(((0.98, 0.94, 0.86), (0.95, 0.8, 0.35), tela)[k % 3], 0.06), bisel=0.12)
        caja(m, (1.08, 0, 0.75), (0.12, ancho + 0.1, 0.7), DORADA, (1.0, 0.91, 0.65), bisel=0.05)


def k_farol(m, p, alto_techo):
    """A hanging cage lantern of gold with its warm light."""
    p = Vector(p)
    tubo(m, [p + Z * 0.35, p + Z * max(0.4, alto_techo - p.z)], 0.012, METAL, 3, col=(0.3, 0.25, 0.2))
    for z in (-0.3, 0.3):
        tubo(m, [p + polar(0.2, TAU * i / 10, z) for i in range(10)], 0.015, DORADA, 4, cerrado=True, col=ORO)
    for i in range(8):
        a = TAU * i / 8
        tubo(m, [p + polar(0.2, a, -0.3), p + polar(0.23, a, 0.0), p + polar(0.2, a, 0.3), p + Z * 0.38], 0.012, DORADA, 3, col=ORO)
    bola(m, p, 0.14, 10, 6, mat=CALIDEZ, col=(1, 1, 1))
    foco(p, 70)


def k_alcoba(m, t, r, ancho=2.3, tela=(0.8, 0.72, 0.96)):
    """Upbringing: an alcove of two living trunks meeting in a pointed arch, its back of boards and green, the lilac
    curtains drawn from its apex, a deep bed of cushions in it."""
    with en_sitio(m, polar(r, t), t + math.pi):
        w = ancho / 2
        for s_ in (-1, 1):
            tubo(m, [Vector((s_ * w, 0.1, 0)), Vector((s_ * (w + 0.12), 0.05, 1.2)), Vector((s_ * (w - 0.05), 0, 2.5)), Vector((s_ * w * 0.5, 0, 3.4)), Vector((0, 0, 3.75))], 0.2, DORADA, 8, col=(1.0, 0.91, 0.65))
            tubo(m, [Vector((s_ * w, 0.1, 0)) + Vector((s_ * 0.25, 0.1, 0)), Vector((s_ * w, 0.1, 0.35))], 0.12, DORADA, 6, col=(0.95, 0.84, 0.6))
        arco = [Vector((-w + 0.1, 0.45, 0))] + [Vector((-(w - 0.1) * math.cos(math.pi * k / 12), 0.45, 2.5 + 1.1 * math.sin(math.pi * k / 12) ** 1.4)) for k in range(13)] + [Vector((w - 0.1, 0.45, 0))]
        m.add(arco, [tuple(range(len(arco)))], COLOR, (0.22, 0.36, 0.14), fija=True)
        for k in range(5):  # the green behind the bed, lit
            frondosa(m, Vector((-0.9 + 0.45 * k, 0.3, 1.2 + 0.6 * math.sin(math.pi * k / 4))), 0.95, 18, (0.85, 1.0, 0.55))
        for s_ in (-1, 1):  # the curtains: from the apex, falling to the trunks' feet
            for k in range(3):
                x0, x1 = s_ * (0.1 + 0.1 * k), s_ * (w - 0.1 + 0.08 * k)
                tubo(m, [Vector((x0, -0.08 - 0.05 * k, 3.55 - 0.1 * k)), Vector((s_ * w * 0.62, -0.25, 2.7)), Vector((x1, -0.3, 1.5)), Vector((x1 + s_ * 0.05, -0.2, 0.05))], 0.075 - 0.015 * k, TELA, 6, col=m.var((0.9, 0.86, 0.99), 0.04))
    k_cama(m, polar(r - 1.0, t), t, 1.6 if ancho > 2 else 1.2, (0.7, 0.6, 0.92))


def k_alfombra(m, p, r=1.6):
    """The round rug with its spiral."""
    p = Vector(p)
    disco(m, p, r, 0.012, TRENZADO, (0.98, 0.9, 0.8), 40, 0.006)
    tubo(m, [p + polar(0.15 + (r - 0.25) * k / 80, TAU * 4 * k / 80, 0.02) for k in range(81)], 0.025, COLOR, 4, col=(0.7, 0.55, 0.42))
    tubo(m, [p + polar(r - 0.08, TAU * k / 48, 0.02) for k in range(48)], 0.03, COLOR, 4, cerrado=True, col=(0.7, 0.55, 0.42))


def flor_rosa(m, p, e=1.0):
    """The general view's big pink flowers over broad leaves."""
    p = Vector(p)
    hojas_anchas(m, p, 0.9 * e, 9)
    for k in range(3):
        c = p + polar(0.25 * e * (k > 0), TAU * k / 3, (0.75 + 0.2 * k) * e)
        tubo(m, [p + Z * 0.1, c], 0.015 * e, COLOR, 4, col=(0.35, 0.55, 0.2))
        for i in range(6):
            a = TAU * i / 6 + k
            q0, q1 = c + polar(0.05 * e, a - 0.5), c + polar(0.05 * e, a + 0.5)
            m.add([q0, c + polar(0.22 * e, a - 0.25, 0.05 * e), c + polar(0.32 * e, a, 0.1 * e), c + polar(0.22 * e, a + 0.25, 0.05 * e), q1], [(0, 1, 2, 3, 4)], COLOR, m.var((1.0, 0.55, 0.8), 0.06), fija=True)
        bola(m, c + Z * 0.03 * e, 0.05 * e, 6, 4, mat=COLOR, col=(1.0, 0.85, 0.3))


def k_casita(m, c, alto=2.4):
    """Play: the tree-house: a round platform on its trunk, a little hut with a cone roof, a rail, a ring under it."""
    c = Vector(c)
    tubo(m, [c, c + Z * (alto + 2.4)], 0.32, CORTEZA, 10, col=(0.8, 0.58, 0.36))
    for k in range(4):  # the trunk's roots and the platform's brackets
        a = TAU * k / 4 + 0.3
        tubo(m, [c + Z * (alto - 0.9), c + polar(0.9, a, alto - 0.1)], 0.08, DORADA, 6, col=(1.0, 0.91, 0.65))
        tubo(m, [c + Z * 0.5, c + polar(0.7, a, 0.0)], 0.1, CORTEZA, 6, col=(0.8, 0.58, 0.36))
    disco(m, c + Z * alto, 1.35, 0.14, DORADA, (1.0, 0.98, 0.78), 28)
    tubo(m, [c + polar(1.33, TAU * i / 28, alto + 0.9) for i in range(28)], 0.04, DORADA, 5, cerrado=True, col=(1.0, 0.98, 0.78))
    for i in range(14):
        tubo(m, [c + polar(1.33, TAU * i / 14, alto + 0.12), c + polar(1.33, TAU * i / 14, alto + 0.9)], 0.03, DORADA, 4, col=(1.0, 0.94, 0.71))
    h = c + polar(0.3, RAD(200))
    for i in range(20):  # the hut: a wall of boards, a window, a cone roof of woven fibre
        a, b = TAU * i / 20, TAU * (i + 1) / 20
        if i in (4, 5):
            continue
        m.add([h + polar(0.75, a, alto + 0.12), h + polar(0.75, b, alto + 0.12), h + polar(0.75, b, alto + 1.5), h + polar(0.75, a, alto + 1.5)], [(0, 1, 2, 3)], DORADA, (1.0, 0.91, 0.68), fija=True)
    torno(m, h + Z * (alto + 1.45), [(1.0, 0), (0.55, 0.45), (0.0, 0.85)], 20, TRENZADO, (0.95, 0.82, 0.55))
    caja(m, h + polar(0.76, RAD(-60), alto + 0.9), (0.4, 0.06, 0.4), PANTALLA, (0.55, 0.85, 1.0), bisel=0.0)
    g = c + polar(1.0, RAD(-40))
    for k, dz in enumerate((1.25, 1.45)):  # two hanging rings
        q = g + polar(0.35 * k, RAD(50))
        tubo(m, [q + Z * alto, q + Z * (dz + 0.18)], 0.012, CUERDA, 4, col=(0.9, 0.78, 0.55))
        tubo(m, [q + Vector((0.16 * math.cos(TAU * i / 12), 0, dz - 0.16 * math.sin(TAU * i / 12))) for i in range(12)], 0.022, DORADA, 5, cerrado=True, col=(1.0, 0.98, 0.78))


def k_puente(m, p0, p1, ancho=0.9, cae=0.4):
    """Play: a rope bridge of planks with net rails, sagging between p0 and p1."""
    p0, p1 = Vector(p0), Vector(p1)
    d = (p1 - p0)
    lado = Vector((-d.y, d.x, 0)).normalized() * ancho / 2
    n = max(6, int(d.length / 0.32))
    pts = [p0.lerp(p1, k / n) - Z * cae * math.sin(math.pi * k / n) for k in range(n + 1)]
    for q in pts:
        m.add([q - lado - d.normalized() * 0.11, q + lado - d.normalized() * 0.11, q + lado + d.normalized() * 0.11, q - lado + d.normalized() * 0.11], [(0, 1, 2, 3)], DORADA, m.var((1.0, 1.0, 0.78), 0.05), fija=True)
    for s_ in (-1, 1):
        tubo(m, [q + lado * s_ * 1.05 + Z * 0.9 for q in pts], 0.03, CUERDA, 4, col=(0.95, 0.85, 0.6))
        tubo(m, [q + lado * s_ * 1.05 + Z * 0.45 for q in pts], 0.015, CUERDA, 4, col=(0.95, 0.85, 0.6))
        for q in pts[::2]:
            tubo(m, [q + lado * s_ * 1.02, q + lado * s_ * 1.05 + Z * 0.9], 0.012, CUERDA, 3, col=(0.95, 0.85, 0.6))


def k_globo(m, p, r=0.55):
    """Study: the great globe of light on its stand before the window."""
    p = Vector(p)
    torno(m, p, [(0.45, 0), (0.4, 0.12), (0.15, 0.25), (0.12, 0.85), (0.35, 0.95), (0.3, 1.0)], 14, DORADA, (1.0, 1.0, 0.71))
    bola(m, p + Z * (1.0 + r), r, 16, 10, mat=AGUALUZ, col=(1, 1, 1))
    for k in range(3):
        a = k * math.pi / 3
        tubo(m, [p + Z * (1.0 + r) + (Matrix.Rotation(a, 3, "Z") @ Vector((r * 1.2 * math.cos(TAU * i / 24), 0, r * 1.2 * math.sin(TAU * i / 24)))) for i in range(24)], 0.012, NUCLEO, 4, cerrado=True)
    foco(p + Z * (1.0 + r), 90, (0.5, 0.8, 1.0))


def k_pantalla(m, p, a, w=1.0, h=0.62, col=(0.55, 0.85, 1.0)):
    with en_sitio(m, p, a):
        caja(m, (0, 0.03, 0), (w + 0.12, 0.06, h + 0.12), DORADA, (1.0, 0.94, 0.71), bisel=0.0)
        caja(m, (0, 0, 0), (w, 0.04, h), PANTALLA, col, bisel=0.0)


def crianza(m):
    """S15: one low dome over a quatrefoil floor (24 x 20 m), its tree of water in the middle (zone 7, the meeting core,
    a round counter round its blue trunk), six zones in ovals of golden curb round the ring path (1 upbringing and rest,
    2 play, 3 study, 4 workshops, 5 health, 6 living together), a gallery on arches over the east, north and north-west,
    vines from the ribs."""
    N = 96
    ts = [TAU * i / N for i in range(N)]
    # the floor: light golden boards; the zones' ovals darker inside their wide curbs, open towards the core
    cont = [polar(k_contorno(t), t) for t in ts]
    m.add([Vector((0, 0, 0.002))] + [q + Z * 0.002 for q in cont], [(0, 1 + i, 1 + (i + 1) % N) for i in range(N)], DORADA, (1.0, 1.0, 0.9), fija=True)
    k_banda(m, cont, 0.95, 0.45, DORADA, (1.0, 1.0, 0.78), cerrado=True)
    for z_ in K_ZONAS:
        ov = k_ovalo(z_)
        c = sum(ov, Vector()) / len(ov)
        m.add([c + Z * 0.005] + [q + Z * 0.005 for q in ov], [(0, 1 + i, 1 + (i + 1) % 64) for i in range(64)], DORADA, (0.82, 0.72, 0.52), fija=True)
        hacia = math.atan2(-c.y, -c.x)
        tramo = [q for q in k_ovalo(z_, 64, 0.25) if abs(((math.atan2(q.y - c.y, q.x - c.x) - hacia) + math.pi) % TAU - math.pi) > RAD(20 if z_ in (2, 5) else 14)]
        corte_i = next((i for i in range(len(tramo)) if (tramo[i] - tramo[i - 1]).length > 1.0), 0)
        tramo = tramo[corte_i:] + tramo[:corte_i]
        for k in range(3):  # its greens inside
            q = c + (Matrix.Rotation(RAD(K_ZONAS[z_][3]), 3, "Z") @ Vector((K_ZONAS[z_][1] * (0.55 - 0.5 * k), K_ZONAS[z_][2] * (0.5 if k == 1 else -0.45), 0)))
            frondosa(m, q, 0.7, 14)
        k_banda(m, tramo, 0.7, 0.3, DORADA, (1.0, 1.0, 0.85))
        brillo(m, [q + Z * 0.31 for q in tramo], 0.012)
    anillo_tablas(m, 2.6, 3.7, (1.0, 1.0, 0.9), z=0.006, ancho=0.35)
    for rr in (2.6, 3.7):
        tubo(m, [polar(rr, TAU * i / 64, 0.02) for i in range(64)], 0.035, AGUALUZ, 4, cerrado=True)
    for a in (90, 270, 0, 180):  # the blue guide lights along the main paths (S17 «bioluminiscencia, guía nocturna»)
        for k in range(1, 6):
            q = polar(3.7 + 1.0 * k, RAD(a), 0.02)
            if (q.length < k_contorno(RAD(a)) - 0.8) and not any(k_en_zona(z_, q, -0.3) for z_ in K_ZONAS):
                bola(m, q, 0.07, 6, 3, mat=AGUALUZ, col=(1, 1, 1))
    for a in range(0, 360, 30):
        bola(m, polar(3.15, RAD(a + 15), 0.02), 0.06, 6, 3, mat=AGUALUZ, col=(1, 1, 1))
    # zone 7: the round counter, its blue glass top round the pool, the blue trunk flaring into the crown
    disco(m, (0, 0, 0), 2.55, 0.012, LUZ_SUELO, (1, 1, 1), 48, 0.004)
    torno(m, (0, 0, 0), [(2.2, 0), (2.25, 0.08), (2.2, 0.9), (2.3, 0.95), (2.3, 1.02), (1.55, 1.02), (1.55, 0.6), (0.0, 0.6)], 48, DORADA, (1.0, 1.0, 0.78))
    for i in range(16):
        a = TAU * i / 16
        tubo(m, [polar(2.27, a, 0.12), polar(2.27, a, 0.88)], 0.035, DORADA, 4, col=(0.85, 0.74, 0.54))  # its carved front
    anillo_tablas(m, 1.6, 2.25, (1, 1, 1), z=1.03, ancho=0.7, mat=VITRAL)
    tubo(m, [polar(2.31, TAU * i / 48, 1.03) for i in range(48)], 0.04, DORADA, 4, cerrado=True, col=ORO)
    torno(m, (0, 0, 0.6), [(1.5, 0), (1.5, 0.3), (0.0, 0.3)], 32, HOJA_AGUA, (0.55, 0.85, 1.0))
    torno(m, (0, 0, 0.6), [(0.85, 0), (0.85, 0.6), (0.7, 0.75), (0.0, 0.75)], 24, COLOR, (0.25, 0.4, 0.75))
    for i in range(8):
        tubo(m, [polar(0.87, TAU * i / 8 + 0.2, 0.65), polar(0.87, TAU * i / 8 + 0.2, 1.3)], 0.03, DORADA, 4, col=ORO)
    tronco = [(0.5, 0), (0.38, 1.0), (0.34, 3.0), (0.42, 4.0), (0.8, 4.7), (1.8, 5.3), (3.2, 5.65), (4.9, 5.85), (4.9, 5.9)]
    torno(m, (0, 0, 1.35), tronco, 36, AGUALUZ, (1, 1, 1))
    torno(m, (0, 0, 1.35), [(0.2, 0), (0.17, 2.0), (0.2, 3.4), (0.45, 4.6), (0.0, 4.8)], 16, NUCLEO, (1, 1, 1))
    for i in range(12):  # the gold veins up its flare
        a = TAU * i / 12
        tubo(m, [polar(rr * 1.03, a, 1.35 + z) for rr, z in tronco[3:-1]], 0.035, DORADA, 4, col=ORO)
    foco((0, 0, 2.2), 260, (0.55, 0.8, 1.0))
    # the dome: glass between living ribs, the crown of blue glass with its gold veins over the tree, a thick rim
    K = 10
    for j in range(K):
        s0, s1 = K_CORONA + (1 - K_CORONA) * j / K, K_CORONA + (1 - K_CORONA) * (j + 1) / K
        vs = [k_domo(t, s0) for t in ts] + [k_domo(t, s1) for t in ts]
        m.add(vs, [(i, (i + 1) % N, N + (i + 1) % N, N + i) for i in range(N)], CRISTAL, (0.85, 0.95, 1.0), fija=True)
    for j in range(6):
        s0, s1 = K_CORONA * j / 6, K_CORONA * (j + 1) / 6
        vs = [k_domo(t, s0) - Z * 0.02 for t in ts] + [k_domo(t, s1) - Z * 0.02 for t in ts]
        m.add(vs, [(i, (i + 1) % N, N + (i + 1) % N, N + i) for i in range(N)], VITRAL, (0.25, 0.45, 1.0), fija=True)
    for i in range(24):  # the ribs, foot to crown (none on the axes: the views look along them)
        t = TAU * (i + 0.5) / 24
        tubo(m, [k_domo(t, s_ / 14) - Z * 0.05 for s_ in range(int(14 * K_CORONA), 15)], 0.16, DORADA, 7, col=(1.0, 0.96, 0.71))
    for t in (0.0, math.pi):  # the two great arches east and west: the section's thick outline
        tubo(m, [k_domo(t, s_ / 16) - Z * 0.05 for s_ in range(int(16 * K_CORONA), 17)], 0.3, DORADA, 8, col=(1.0, 0.95, 0.72))
    for i in range(20):  # the crown's veins and its stars
        t = TAU * i / 20 + 0.1
        tubo(m, [k_domo(t, s_ / 10) - Z * 0.06 for s_ in range(0, int(10 * K_CORONA) + 1)], 0.05, DORADA, 4, col=ORO)
        bola(m, k_domo(t + 0.15, K_CORONA * m.rng.uniform(0.4, 0.9)) - Z * 0.08, 0.05, 6, 3, mat=NUCLEO, col=(1, 1, 1))
    for s_ in (K_CORONA, 0.66, 0.85):
        tubo(m, [k_domo(t, s_) - Z * 0.06 for t in ts], 0.11 if s_ > K_CORONA else 0.14, DORADA, 5, cerrado=True, col=(1.0, 0.96, 0.71))
    tubo(m, [k_domo(t, K_CORONA * 0.55) - Z * 0.07 for t in ts], 0.05, DORADA, 4, cerrado=True, col=ORO)
    for i in range(64):  # vines hanging from the ribs and the rings
        t = TAU * i / 64 + m.rng.uniform(-0.04, 0.04)
        s_ = m.rng.choice((0.55, 0.66, 0.75, 0.85))
        q = k_domo(t, s_)
        if q.z > 2.6:
            colgante(m, q - Z * 0.1, m.rng.uniform(1.0, 2.4) * min(1.0, (q.z - 1.4) / 3), 0.32)
    for i in range(18):  # green clumps over the dome's shoulders, outside
        t = TAU * i / 18 + 0.1
        q = k_domo(t, 0.8)
        frondosa(m, q + (q - Vector((0, 0, -4))).normalized() * 0.3, 1.1, 16)
    for i in range(44):  # green round the rim, outside the glass
        t = TAU * i / 44
        frondosa(m, polar(k_contorno(t) + 0.9, t), m.rng.uniform(0.9, 1.3))
    # the gallery over the east, the north and the north-west: its floor, arches between trunk posts, the glass rail
    g0, g1, ng = -40, 162, 60
    ga = [RAD(g0 + (g1 - g0) * i / ng) for i in range(ng + 1)]
    r_in = [k_contorno(a) * 0.6 for a in ga]
    r_out = [k_contorno(a) * 0.94 for a in ga]
    for z, mat, col in ((K_GALERIA, TARIMA, (1.0, 1.0, 0.85)), (K_GALERIA - 0.2, DORADA, (0.9, 0.82, 0.64))):
        vs = [polar(r, a, z) for r, a in zip(r_in, ga)] + [polar(r, a, z) for r, a in zip(r_out, ga)]
        m.add(vs, [(i, i + 1, ng + 2 + i, ng + 1 + i) for i in range(ng)], mat, col, fija=True)
    m.add([polar(r, a, z) for r, a in zip(r_in, ga) for z in (K_GALERIA - 0.2, K_GALERIA)], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(ng)], DORADA, (0.95, 0.86, 0.64), fija=True)
    for i in range(ng):
        a, b = ga[i], ga[i + 1]
        m.add([polar(r_in[i], a, K_GALERIA), polar(r_in[i + 1], b, K_GALERIA), polar(r_in[i + 1], b, K_GALERIA + 1.0), polar(r_in[i], a, K_GALERIA + 1.0)], [(0, 1, 2, 3)], CRISTAL, (0.85, 0.95, 1.0), fija=True)
    for z in (K_GALERIA + 1.02, K_GALERIA + 0.05):
        tubo(m, [polar(r, a, z) for r, a in zip(r_in, ga)], 0.06 if z > K_GALERIA + 0.5 else 0.04, DORADA, 6, col=(1.0, 1.0, 0.78))
    for i in range(0, ng + 1, 3):
        tubo(m, [polar(r_in[i], ga[i], K_GALERIA), polar(r_in[i], ga[i], K_GALERIA + 1.0)], 0.03, DORADA, 4, col=(1.0, 1.0, 0.78))
    brillo(m, [polar(r - 0.03, a, K_GALERIA - 0.22) for r, a in zip(r_in, ga)], 0.02)
    for i in range(1, ng, 2):  # vines over its edge
        colgante(m, polar(r_in[i] + 0.1, ga[i], K_GALERIA - 0.1), m.rng.uniform(0.6, 1.3), 0.3)
    postes = [polar(k_contorno(RAD(a)) * 0.6 + 0.12, RAD(a)) for a in K_POSTES]
    for q in postes:  # the trunk posts, branching into the gallery's edge
        tubo(m, [q, q + Z * 1.0, q * 0.99 + Z * 2.2, q * 0.98 + Z * (K_GALERIA - 0.2)], 0.19, DORADA, 8, col=(1.0, 0.91, 0.68))
        tubo(m, [q + Z * 0.1 - q.normalized() * 0.35, q + Z * 0.6], 0.1, DORADA, 6, col=(0.95, 0.84, 0.6))
    for q0, q1 in zip(postes, postes[1:]):  # the arches between them, under the gallery's edge
        if (q1 - q0).length > 9:
            continue
        tubo(m, [q0.lerp(q1, k / 12) * 0.985 + Z * (2.0 + (K_GALERIA - 2.25) * math.sin(math.pi * k / 12) ** 0.6) for k in range(13)], 0.12, DORADA, 6, col=(1.0, 0.91, 0.68))
    for a in (45, 70, 110, 135):  # on the gallery: tables, cushions, a sofa
        q = polar(k_contorno(RAD(a)) * 0.78, RAD(a), K_GALERIA)
        mesa_redonda(m, q, 0.5, 0, 0.7)
        for j in range(3):
            puf(m, q + polar(0.95, RAD(a) + TAU * j / 3 + 0.5))
    sofa(m, (0, 0, 0), k_contorno(RAD(90)) * 0.88, RAD(82), RAD(98), K_GALERIA, 3, (0.72, 0.66, 0.92))
    sofa(m, (0, 0, 0), k_contorno(RAD(0)) * 0.88, RAD(-28), RAD(-12), K_GALERIA, 3, (0.72, 0.66, 0.92))
    ce = polar(k_contorno(RAD(g0)) * 0.6 - 0.6, RAD(g0 + 6))  # the spiral stair down from the gallery's south-east end
    tubo(m, [ce, ce + Z * (K_GALERIA + 1.2)], 0.12, DORADA, 8, col=(1.0, 0.91, 0.68))
    for k in range(16):
        a = RAD(g0 + 120) - TAU * 0.85 * k / 16
        z = K_GALERIA * (k + 1) / 17
        m.add([ce + polar(0.12, a - 0.17, z), ce + polar(1.1, a - 0.17, z), ce + polar(1.1, a + 0.17, z), ce + polar(0.12, a + 0.17, z)], [(0, 1, 2, 3)], DORADA, (1.0, 1.0, 0.85), fija=True)
    tubo(m, [ce + polar(1.1, RAD(g0 + 120) - TAU * 0.85 * k / 16, K_GALERIA * (k + 1) / 17 + 0.95) for k in range(16)], 0.04, DORADA, 5, col=(1.0, 1.0, 0.78))
    q = polar(k_contorno(RAD(-22)) * 0.6, RAD(-22), K_GALERIA - 0.25)  # the blue banner hanging from the gallery
    with m.con(giro(RAD(-22), q)):
        caja(m, (-0.05, 0, -0.65), (0.03, 0.9, 1.1), TELA, (0.18, 0.38, 0.88), bisel=0.0)
        tubo(m, [Vector((-0.07, -0.25, -0.5)), Vector((-0.07, 0, -0.85)), Vector((-0.07, 0.25, -0.5))], 0.03, DORADA, 4, col=ORO)
        tubo(m, [Vector((-0.05, -0.5, 0)), Vector((-0.05, 0.5, 0))], 0.03, DORADA, 4, col=ORO)
    # 1 (south-west): upbringing and rest: three alcoves of canopy beds, nest beds, the spiral rug, lanterns, stools
    for t, w in ((210, 2.5), (229, 2.2), (248, 2.5)):
        k_alcoba(m, RAD(t), k_fondo(1, RAD(t), 0.35), w)
    cama_nido(m, polar(5.6, RAD(214)))
    cama_nido(m, polar(6.2, RAD(247)), 0.9, (0.8, 0.72, 0.95))
    k_alfombra(m, polar(6.7, RAD(230)), 1.5)
    for a, r in ((222, 5.4), (238, 5.4), (219, 6.6)):
        torno(m, polar(r, RAD(a)), [(0.32, 0), (0.34, 0.38), (0.0, 0.4)], 14, DORADA, (1.0, 0.96, 0.71))
    for a in (220, 238):
        q = polar(7.8, RAD(a), 2.6)
        k_farol(m, q, k_alto(q.x, q.y))
    # 2 (west): play: the tree-house with its hut, the spiral slide, the rope bridge from the gallery, ladders, mat
    c2 = polar(9.2, RAD(173))
    k_casita(m, c2, 2.4)
    c3 = polar(9.4, RAD(196))  # the second platform, the rope bridge across to the tree-house
    tubo(m, [c3, c3 + Z * 2.5], 0.22, CORTEZA, 8, col=(0.8, 0.58, 0.36))
    disco(m, c3 + Z * 2.4, 0.9, 0.12, DORADA, (1.0, 0.95, 0.75), 20)
    tubo(m, [c3 + polar(0.88, TAU * i / 20, 3.2) for i in range(20)], 0.035, DORADA, 4, cerrado=True, col=(1.0, 0.95, 0.75))
    k_puente(m, c3 + polar(0.85, math.atan2(c2.y - c3.y, c2.x - c3.x), 2.5), c2 + polar(1.3, math.atan2(c3.y - c2.y, c3.x - c2.x), 2.5), 0.8, 0.45)
    tobogan(m, polar(7.3, RAD(186)), 1.25, 2.4, 0.9, RAD(100))
    k_alfombra(m, polar(6.4, RAD(190)), 1.1)
    disco(m, polar(6.4, RAD(190)), 1.15, 0.02, TELA, (0.35, 0.32, 0.4), 32, 0.008)
    tubo(m, [polar(6.4, RAD(190)) + polar(0.7, TAU * k / 32, 0.03) for k in range(32)], 0.02, COLOR, 4, cerrado=True, col=(0.75, 0.75, 0.8))
    f = polar(6.4, RAD(190))
    for s_ in (-0.35, 0.35):  # the climbing frame on its mat
        tubo(m, [f + polar(s_, RAD(100)), f + polar(s_, RAD(100), 1.5)], 0.035, METAL, 5, col=(0.2, 0.18, 0.18))
    for k in range(5):
        tubo(m, [f + polar(-0.35, RAD(100), 0.25 + k * 0.28), f + polar(0.35, RAD(100), 0.25 + k * 0.28)], 0.025, METAL, 4, col=(0.2, 0.18, 0.18))
    e = c3 + polar(1.0, RAD(20))  # the rope ladder up to the second platform
    for s_ in (-0.25, 0.25):
        tubo(m, [e + polar(s_, RAD(50)), e + polar(s_, RAD(50), 2.4)], 0.025, CUERDA, 4, col=(0.9, 0.78, 0.55))
    for k in range(8):
        tubo(m, [e + polar(-0.25, RAD(50), 0.3 + k * 0.28), e + polar(0.25, RAD(50), 0.3 + k * 0.28)], 0.03, DORADA, 4, col=(1.0, 0.94, 0.71))
    for i, (a, r) in enumerate(((168, 6.6), (172, 5.9), (164, 7.3))):
        bola(m, polar(r, RAD(a), 0.2), (0.42, 0.24), 10, 5, mat=TELA, col=m.var((0.6, 0.45, 0.9), 0.08))
    for a, r in ((199, 8.0), (205, 8.3)):  # the play zone's bookshelves on its south side, facing into it
        q = polar(r, RAD(a))
        k_estante(m, q, math.atan2(-0.42 - q.y, -3.98 - q.x), 1.2, 2.4, 5)
    # 3 (north-west): study: shelves of books under the gallery, round tables with stools and globes, the great globe
    for a in (122, 129, 153, 160):
        k_estante(m, polar(k_fondo(3, RAD(a), 0.45), RAD(a)), RAD(a) + math.pi, 1.3, 2.5, 6)
    for a, r in ((128, 6.0), (149, 6.9)):
        q = polar(r, RAD(a))
        torno(m, q, [(0.45, 0), (0.4, 0.06), (0.16, 0.12), (0.14, 0.66), (0.95, 0.7), (1.0, 0.74), (0.96, 0.78), (0.0, 0.78)], 28, DORADA, (1.0, 0.95, 0.75))
        orbe(m, q + Z * 0.78, 0.24)
        for j in range(6):
            pq = q + polar(1.35, TAU * j / 6 + 0.3)
            taburete(m, pq, 0.46)
            torno(m, pq + Z * 0.46, [(0.2, 0), (0.21, 0.06), (0.0, 0.09)], 10, TELA, (0.78, 0.74, 0.92))
    k_globo(m, polar(k_fondo(3, RAD(141), 0.9), RAD(141)), 0.6)
    for a, r in ((126, 4.9), (156, 5.2), (34, 5.0), (50, 5.1)):  # plants by the zones' openings (the views' corners)
        hojas_anchas(m, polar(r, RAD(a)), 1.0, 11)
    for k in range(3):  # its window's golden frame of arches
        tubo(m, [polar(k_contorno(RAD(141)) * 0.93, RAD(141 + (k - 1) * 7), 0.3 + 2.6 * math.sin(math.pi * j / 10) ** 0.5) + polar(1.0 * (j / 10 - 0.5), RAD(141 + 90)) for j in range(11)], 0.07, DORADA, 5, col=(1.0, 0.95, 0.75))
    for a in (128, 150):
        q = polar(6.3, RAD(a), 2.6)
        k_farol(m, q, K_GALERIA - 0.2 if (q.length > k_contorno(RAD(a)) * 0.6) else k_alto(q.x, q.y))
    # 4 (north-east): workshops: the long bench across, shelves of jars and boxes, screens over them, the green screen
    k_mesa_taller(m, polar(6.6, RAD(40)), RAD(40 + 65), 3.6)
    k_mesa_taller(m, polar(8.6, RAD(30)), RAD(30 + 70), 2.0)
    for a, r in ((52, 8.6), (60, 7.6)):
        puf(m, polar(r, RAD(a)))
    for a, r in ((136, 8.6), (118, 7.2)):
        k_alfombra(m, polar(r, RAD(a)), 0.8)
        puf(m, polar(r, RAD(a)))
    for z_ in K_ZONAS:  # each zone's green cluster on its side towards the core (the plan's)
        (cx, cy), *_ = K_ZONAS[z_]
        c = Vector((cx, cy, 0))
        q = c - c.normalized() * 1.6
        if z_ not in (2,):
            frondosa(m, q + polar(0.5, math.atan2(c.y, c.x) + math.pi / 2), 0.8, 18)
    for a, que in ((22, "frascos"), (30, "cajas"), (44, "frascos"), (52, "cajas")):
        k_estante(m, polar(k_fondo(4, RAD(a), 0.45), RAD(a)), RAD(a) + math.pi, 1.3, 2.0, 4, que)
    for a in (46, 56):
        k_pantalla(m, polar(k_fondo(4, RAD(a), 0.5), RAD(a), 2.55), RAD(a) + math.pi, 0.9, 0.55)
    k_pantalla(m, polar(k_fondo(4, RAD(26), 0.4), RAD(26), 1.9), RAD(26) + math.pi, 1.6, 1.1, (0.35, 0.95, 0.5))
    for a in (34, 50):
        q = polar(6.8, RAD(a), 2.6)
        k_farol(m, q, K_GALERIA - 0.2)
    # 5 (east): health: the glass bubble with its couch, the cots, a basin, plants
    k_burbuja(m, polar(8.7, RAD(2)), 1.5)
    cama(m, polar(6.3, RAD(-14)), RAD(-14), 0.9)
    cama(m, polar(6.0, RAD(10)), RAD(10), 0.9)
    torno(m, polar(5.1, RAD(-3)), [(0.3, 0), (0.2, 0.1), (0.15, 0.8), (0.35, 0.85), (0.32, 0.95), (0.0, 0.9)], 12, COLOR, BLANCO)
    # 6 (south-east): living together: the aquatic tank, a nest, the perch, the cave; a lilac sofa
    k_pecera(m, polar(7.6, RAD(318)), 1.0, 1.6)
    cama_nido(m, polar(6.0, RAD(300)), 1.0, (0.6, 0.45, 0.9))
    k_percha(m, polar(8.6, RAD(300)))
    k_cueva(m, polar(7.5, RAD(330)), RAD(330) + math.pi, 0.95)
    k_cama(m, polar(7.6, RAD(290)), RAD(290), 1.4, (0.65, 0.6, 0.9))
    # the foreground's big pink flowers, the meeting core's seats, the room's light
    for a in (241, 299, 262, 278):
        flor_rosa(m, polar(k_contorno(RAD(a)) - 1.0, RAD(a)), 1.0)
    for x in (-2.6, 2.6):  # and the two before the general view
        flor_rosa(m, (x, -5.4, 0), 1.2)
    for i in range(6):
        puf(m, polar(3.1, RAD(60 * i + 30)))
    foco((0, 0, 6.0), 700, (0.75, 0.88, 1.0))
    for a in (60, 120, 180, 240, 300, 0):
        foco(polar(6.5, RAD(a), 3.0), 110)


# ── S04: the standard home module, a glass dome of 9 m ─────────────────────────────────────────────────────────────────

V_R, V_H = 4.2, 4.5  # the useful floor's radius (S04 «Ø interior útil 8,4 m») and the dome's height
MIEL_C = (1.25, 1.02, 0.7)
MIEL_T = (1.05, 1.0, 0.95)  # the smooth honey boards' tint  # S04's light honey cabinets and frames (× the wood picture)
BLANCO = (0.96, 0.95, 0.92)


Z_ALTILLO = 2.6  # the mezzanine ring: the wooden walls below it, the glass dome above (S04 «Interior 3D»)
T_ALTILLO = math.asin(Z_ALTILLO / V_H)


def v_dome(t):
    """A point's (radius, height) on the module's dome (S04 section: from the floor's rim) at the angle t up."""
    return V_R * math.cos(t), V_H * math.sin(t)


def pared_v(m, a0, a1, col=MIEL_T, t1=T_ALTILLO):
    """The lower honey wall on the dome's inner face (S04: planks up to the mezzanine) from a0 to a1."""
    n = max(2, int((a1 - a0) / RAD(4)))
    casquete(m, V_R, V_H, a0, a1, 0.0, t1, MIEL, m.var(col, 0.03), n, 6, dentro=0.02)
    casquete(m, V_R + 0.1, V_H + 0.1, a1, a0, 0.0, t1, MIEL, col, n, 6)
    for k in range(int((a1 - a0) / RAD(7)) + 1):  # the planks' joints, standing
        a = a0 + (a1 - a0) * k / max(1, int((a1 - a0) / RAD(7)))
        tubo(m, [polar(v_dome(t1 * j / 6)[0] - 0.03, a, v_dome(t1 * j / 6)[1]) for j in range(7)], 0.018, DORADA, 4, col=(0.78, 0.56, 0.36))
    tubo(m, [polar(V_R - 0.05, a0 + (a1 - a0) * k / n, 0.12) for k in range(n + 1)], 0.05, DORADA, 4, col=(0.9, 0.66, 0.42))  # skirting


def suelo_tablas(m, R, ancho=0.24, col=(1.4, 1.32, 2.0)):
    """S04's floor: light planks running north-south (the plan), each a little different, thin dark joints."""
    disco(m, (0, 0, 0), R, 0.15, COLOR, (0.78, 0.58, 0.36), 64, z=-0.16)
    x = -R
    while x < R - 0.02:
        x1 = min(R, x + ancho)
        y0, y1 = math.sqrt(max(0.0, R * R - x * x)), math.sqrt(max(0.0, R * R - x1 * x1))
        g = 0.012
        y = -max(y0, y1)
        while y < max(y0, y1):  # boards of a few lengths, staggered
            ly = m.rng.uniform(1.4, 3.2)
            ya, yb = max(y, -min(y0, y1)), min(y + ly, min(y0, y1))
            if yb > ya:
                m.add([Vector((x + g, ya + g, 0)), Vector((x1 - g, ya + g, 0)), Vector((x1 - g, yb - g, 0)), Vector((x + g, yb - g, 0))], [(0, 1, 2, 3)], TARIMA, m.var(col, 0.06), fija=True)
            y += ly
        x = x1


def cocina_s04(m):
    """S04 «Cocina / preparación» (plan 3, along the east wall): base and upper cabinets, worktop, hob, sink, an oven, the
    white fridge at the south end, open shelves with jars and plants."""
    with m.con(giro(RAD(180), (3.25, 0.55, 0))):  # +x: into the room (west), y: north along the wall
        caja(m, (0, 0, 0.45), (0.62, 2.6, 0.9), MIEL, MIEL_T)
        caja(m, (0.02, 0, 0.92), (0.66, 2.66, 0.05), PIEDRA, (0.93, 0.9, 0.84))
        for y in (-0.8, -0.2, 0.4, 1.0):  # the doors' gaps and knobs
            caja(m, (0.315, y + 0.3, 0.45), (0.01, 0.02, 0.8), DORADA, (0.6, 0.42, 0.25))
            bola(m, (0.33, y + 0.18, 0.7), 0.02, 6, 4, mat=METAL, col=ORO)
        for y in (0.55, 0.85):
            torno(m, (0.05, y, 0.95), [(0.1, 0), (0.1, 0.01)], 10, METAL, (0.15, 0.15, 0.15))
        caja(m, (0.05, -0.3, 0.96), (0.42, 0.5, 0.03), METAL, (0.85, 0.85, 0.85))  # the sink
        barra(m, Vector((-0.2, -0.3, 0.95)), Vector((-0.2, -0.3, 1.25)), redondo(0.02, 6), METAL, ORO, testa=False)
        caja(m, (0.3, 0.7, 0.5), (0.04, 0.55, 0.45), METAL, (0.25, 0.25, 0.25))  # the oven's glass
        caja(m, (0, 1.6, 1.0), (0.66, 0.6, 2.0), METAL, BLANCO)  # the fridge
        caja(m, (0.34, 1.6, 1.0), (0.02, 0.02, 1.9), METAL, (0.7, 0.7, 0.7))
        caja(m, (-0.12, -0.3, 2.15), (0.4, 1.4, 0.65), MIEL, MIEL_T)  # upper cabinets
        for z in (1.45, 1.8):  # the open shelves with jars and greens
            caja(m, (-0.1, 0.65, z), (0.32, 0.9, 0.04), MIEL, MIEL_T)
            for y in (0.35, 0.6, 0.85):
                torno(m, (-0.1, y, z + 0.02), [(0.06, 0), (0.07, 0.12), (0.04, 0.17)], 8, VIDRIO, (0.75, 0.9, 0.8))
        maceta(m, (-0.05, 1.0, 1.84), 0.35, 10)
        lampara(m, (-0.1, 0.3, 1.9), 0.07, 0.05)


def bano_s04(m):
    """S04 «Higiene (baño completo)» (plan 4, the south-east quarter): curved white walls, the shower, toilet, basin."""
    rc, c = 0.45, Vector((1.65, -1.85, 0))
    pts = [Vector((1.2, -3.85, 0)), Vector((1.2, -1.85, 0))] + [c + polar(rc, RAD(180 - 90 * k / 6)) for k in range(7)] + [Vector((3.92, -1.4, 0))]
    for p0, p1 in zip(pts, pts[1:]):
        n = (p1 - p0).normalized()
        q = Vector((-n.y, n.x, 0)) * 0.06
        m.add([p0 + q, p1 + q, p1 + q + Z * 2.3, p0 + q + Z * 2.3, p0 - q, p1 - q, p1 - q + Z * 2.3, p0 - q + Z * 2.3],
              [(0, 1, 2, 3), (5, 4, 7, 6), (3, 2, 6, 7)], MIEL, m.var(MIEL_T, 0.03), fija=True)
    tubo(m, [p + Z * 2.32 for p in pts], 0.07, DORADA, 6, col=MIEL_C)
    for i in range(12):  # the white tiles of its floor
        for j in range(14):
            q = Vector((1.27 + 0.27 * i, -1.47 - 0.27 * j, 0.004))
            if q.length < V_R - 0.1 and not (q.x < c.x and q.y > c.y and (q + Vector((0.12, -0.12, 0)) - c).length > rc):
                m.add([q, q + Vector((0.25, 0, 0)), q + Vector((0.25, -0.25, 0)), q + Vector((0, -0.25, 0))], [(0, 3, 2, 1)], COLOR, m.var(BLANCO, 0.02), fija=True)
    ducha = Vector((2.75, -2.2, 0))
    torno(m, ducha, [(0.62, 0), (0.62, 0.08), (0.0, 0.08)], 20, PIEDRA, BLANCO)  # the shower's tray and glass
    for k in range(12):
        a, b = RAD(-200 + 220 * k / 12), RAD(-200 + 220 * (k + 1) / 12)
        m.add([polar(0.6, a) + ducha + Z * 0.08, polar(0.6, b) + ducha + Z * 0.08, polar(0.6, b) + ducha + Z * 2.1, polar(0.6, a) + ducha + Z * 2.1], [(0, 1, 2, 3)], CRISTAL, (0.9, 0.97, 1.0), fija=True)
    barra(m, ducha + Z * 2.1, ducha + Vector((0, -0.55, 2.1)), redondo(0.025, 6), METAL, ORO, testa=False)
    with m.con(giro(RAD(90), (1.8, -3.3, 0))):  # the toilet, its back to the south wall
        torno(m, (0, 0, 0), [(0.18, 0), (0.2, 0.25), (0.22, 0.4), (0.0, 0.42)], 14, PIEDRA, BLANCO)
        caja(m, (-0.3, 0, 0.6), (0.18, 0.42, 0.45), PIEDRA, BLANCO)
    with m.con(giro(RAD(0), (1.27, -2.45, 0))):  # the basin on its honey cabinet by the west wall
        caja(m, (0.2, 0, 0.4), (0.42, 0.8, 0.8), MIEL, MIEL_T)
        torno(m, (0.22, 0, 0.82), [(0.22, 0), (0.24, 0.1), (0.0, 0.1)], 14, PIEDRA, BLANCO)
        caja(m, (0.02, 0, 1.45), (0.03, 0.55, 0.7), METAL, (0.75, 0.85, 0.9))
    maceta(m, (2.4, -3.15, 0), 0.6, 14)
    with m.con(giro(RAD(180), (1.14, -2.75, 0))):  # its west face: the kitchen's other arm (S04 «Interior 3D», right)
        caja(m, (0.3, 0.0, 0.45), (0.6, 1.6, 0.9), MIEL, MIEL_T)  # base cabinets, +x into the hall, +y south
        caja(m, (0.31, 0.0, 0.92), (0.64, 1.64, 0.05), PIEDRA, (0.93, 0.9, 0.84))
        for y in (-0.35, 0.25):
            caja(m, (0.605, y, 0.45), (0.01, 0.02, 0.8), DORADA, (0.6, 0.42, 0.25))
            for z in (0.3, 0.6):
                caja(m, (0.61, y + 0.3, z), (0.01, 0.16, 0.025), METAL, ORO)
        caja(m, (0.6, -0.35, 0.45), (0.03, 0.56, 0.8), METAL, BLANCO)  # the white dishwasher
        caja(m, (0.62, -0.35, 0.78), (0.02, 0.4, 0.04), METAL, (0.7, 0.7, 0.7))
        for z in (1.4, 1.8, 2.2):  # open shelves with jars and greens
            caja(m, (0.15, 0.0, z), (0.3, 1.6, 0.04), MIEL, MIEL_T)
            for y in (-0.6, -0.3, 0.0, 0.3, 0.6):
                if m.rng.random() < 0.3:
                    maceta(m, (0.16, y, z + 0.02), 0.3, 8)
                else:
                    torno(m, (0.16, y, z + 0.02), [(0.06, 0), (0.07, 0.14), (0.045, 0.2)], 8, VIDRIO, m.var((0.8, 0.9, 0.75), 0.1))
        caja(m, (0.3, -1.05, 0.45), (0.6, 0.5, 0.9), MIEL, MIEL_T)  # the counter runs on into the corner's nook
        caja(m, (0.31, -1.05, 0.92), (0.64, 0.5, 0.05), PIEDRA, (0.93, 0.9, 0.84))
        maceta(m, (0.3, -1.1, 0.95), 0.45, 10)
        torno(m, (0.4, -0.5, 0.95), [(0.1, 0), (0.11, 0.25), (0.06, 0.3)], 10, METAL, (0.2, 0.2, 0.2))  # the coffee machine
        lampara(m, (0.2, 0.0, 2.5), 0.06, 0.05)


def cama_s04(m, c):
    """S04's big bed (plan 1, «Interior 3D»): a honey frame on thick posts, a headboard of planks against the north wall,
    the white duvet and pillows, a throw in beige, brown and orange bands at its foot."""
    with m.con(Matrix.Translation(c)):  # +y: the head
        caja(m, (0, 0, 0.22), (2.5, 2.3, 0.3), DORADA, MIEL_C)
        for x in (-1.2, 1.2):
            for y in (-1.1, 1.1):
                caja(m, (x, y, 0.3 if y < 0 else 0.55), (0.14, 0.14, 0.6 if y < 0 else 1.1), DORADA, (1.3, 1.0, 0.55))
        for k in range(4):  # the headboard's planks
            caja(m, (0, 1.12, 0.55 + 0.17 * k), (2.3, 0.08, 0.15), DORADA, m.var(MIEL_C, 0.05))
        caja(m, (0, -0.02, 0.5), (2.3, 2.16, 0.24), TELA, (0.97, 0.95, 0.9), bisel=0.3)
        caja(m, (0, -0.25, 0.64), (2.36, 1.7, 0.07), TELA, (0.96, 0.94, 0.9), bisel=0.4)
        for x in (-0.55, 0.55):
            with m.con(Matrix.Translation((x, 0.82, 0.72)) @ Matrix.Rotation(-0.3, 4, "X")):
                caja(m, (0, 0, 0), (0.9, 0.2, 0.42), TELA, (0.99, 0.98, 0.95), bisel=0.45)
        for k, col in enumerate(((0.8, 0.66, 0.46), (0.55, 0.38, 0.22), (0.9, 0.55, 0.25), (0.8, 0.66, 0.46))):
            caja(m, (0, -0.95 + 0.17 * k, 0.69), (2.4, 0.17, 0.05), TELA, col, bisel=0.3)


def puf_rayas(m, p, col):
    """S04 «Interior 3D»: the plump round poufs round the table, in orange and green segments like a ball."""
    p, n, k = Vector(p), 16, 8
    for i in range(n):
        a, b = TAU * i / n, TAU * (i + 1) / n
        vs = []
        for j in range(k + 1):
            t = -math.pi / 2 + math.pi * j / k
            r, z = 0.4 * math.cos(t), 0.23 + 0.23 * math.sin(t)
            vs += [p + polar(r, a, z), p + polar(r, b, z)]
        m.add(vs, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(k)], TELA, col[i % 2], fija=True)


def vivienda(m):
    """S04's standard home (plan 1 descanso, 2 convivencia, 3 cocina, 4 higiene, 5 almacenamiento, 6 acceso): honey wooden
    walls up to the mezzanine ring of plants, the ribbed glass dome over it, the window to the savanna."""
    R, H = V_R, V_H
    # the platform under it (S04 section: 0,6 m) and the living limbs that hold it
    disco(m, (0, 0, 0), R + 0.4, 0.45, DORADA, (1.1, 0.88, 0.55), 64, z=-0.62)
    anillo(m, [(R + 0.4, -0.62), (R + 0.48, -0.6), (R + 0.48, -0.2), (R + 0.4, -0.17)], 64, DORADA, (1.3, 1.02, 0.55))
    rama(m, [Vector((0, 0, -9.0)), Vector((0.1, 0, -5.0)), Vector((0, 0.1, -2.4))], [1.5, 1.3, 1.2], 14, DORADA, (1.0, 0.85, 0.6), lobulos=5)
    for k in range(11):  # S04 section: the trunk flares into thick mossy folds under the platform
        a = TAU * k / 11 + 0.3
        d = 2.0 + 0.6 * (k % 3) / 2
        rama(m, [polar(0.5, a, -3.4), polar(0.9, a + 0.02, -2.2), polar(1.25, a + 0.05, -1.4), polar(d, a + 0.12, -0.64)], [0.62, 0.58, 0.52, 0.4], 10, DORADA, m.var((1.05, 0.9, 0.62), 0.08), lobulos=3)
        mata(m, polar(d * 0.75, a + 0.3, -1.0), (0.4, 0.4, 0.3), 6, 0.25)
        tubo(m, [polar(1.3 + 0.12 * j, a + 0.27, -1.6 + 0.24 * j) for j in range(5)], 0.09, MUSGO, 5, col=(0.55, 0.75, 0.3))  # the moss in its folds
    # the floor and the golden rim with its joint blocks (S04 plan)
    suelo_tablas(m, R)
    anillo(m, [(R, -0.17), (R + 0.32, -0.17), (R + 0.32, 0.16), (R, 0.16)], 64, COLOR, (0.95, 0.72, 0.22))
    tubo(m, [polar(R + 0.16, TAU * i / 64, 0.17) for i in range(64)], 0.05, COLOR, 5, cerrado=True, col=(0.75, 0.5, 0.15))
    for k in range(8):
        with m.con(giro(RAD(45 * k), polar(R + 0.16, RAD(45 * k)))):
            caja(m, (0, 0, 0.02), (0.44, 0.52, 0.42), COLOR, (0.98, 0.76, 0.2), bisel=0.2)
    # the lower walls all round but the window (north-east) and the door (south)
    for a0, a1 in ((RAD(72), RAD(260)), (RAD(-80), RAD(26))):
        pared_v(m, a0, a1)
    pared_v(m, RAD(-100), RAD(-80), t1=math.asin(1.9 / V_H))
    # the round portholes (S04 «Interior 3D» over the bed; the section's back wall)
    for a in (RAD(118), RAD(150)):
        c = polar(v_dome(math.asin(1.7 / V_H))[0] - 0.03, a, 1.7)
        with m.con(giro(a, c)):
            tubo(m, [Vector((0, 0.34 * math.cos(TAU * i / 20), 0.34 * math.sin(TAU * i / 20))) for i in range(20)], 0.06, DORADA, 6, cerrado=True, col=(1.25, 0.98, 0.55))
            m.add([Vector((0.0, 0.32 * math.cos(TAU * i / 20), 0.32 * math.sin(TAU * i / 20))) for i in range(20)], [tuple(range(20))], CRISTAL, (0.8, 0.95, 1.0), fija=True)
    # the window to the north-east (S04 «Interior 3D»: wide, between two living posts, its sill low)
    for a in (RAD(26), RAD(72)):
        rama(m, [polar(v_dome(math.asin(z / V_H))[0] - 0.15, a + 0.03 * math.sin(3 * z), z) for z in (0, 0.9, 1.8, 2.7)], [0.22, 0.16, 0.15, 0.19], 10, DORADA, (1.1, 0.85, 0.5))
    t55 = math.asin(0.55 / V_H)
    casquete(m, V_R + 0.03, V_H + 0.03, RAD(26), RAD(72), t55, T_ALTILLO, CRISTAL, (0.85, 0.95, 1.0), 12, 4)
    pared_v(m, RAD(26), RAD(72), t1=t55)
    tubo(m, [polar(v_dome(t55)[0] - 0.06, RAD(26 + 46 * i / 12), 0.55) for i in range(13)], 0.07, DORADA, 6, col=(1.25, 0.98, 0.55))
    for a in (RAD(41), RAD(57)):  # the mullions
        tubo(m, [polar(v_dome(t55 + (T_ALTILLO - t55) * j / 5)[0] - 0.04, a, v_dome(t55 + (T_ALTILLO - t55) * j / 5)[1]) for j in range(6)], 0.035, DORADA, 4, col=MIEL_C)
    # the door to the south (plan 6): an arched honey door in the wall
    with m.con(giro(RAD(-90), polar(R - 0.32, RAD(-90)))):
        arco = [Vector((0, 0.55 * math.cos(math.pi * i / 10), 1.95 + 0.4 * math.sin(math.pi * i / 10))) for i in range(11)]
        tubo(m, [Vector((0, 0.55, 0))] + arco + [Vector((0, -0.55, 0))], 0.08, DORADA, 6, col=(1.25, 0.98, 0.55))
        m.add([Vector((0.0, -0.55, 0)), Vector((0.0, 0.55, 0))] + arco[1:-1], [tuple(range(11))], DORADA, (0.95, 0.7, 0.42), fija=True)
        bola(m, (-0.08, 0.35, 1.0), 0.04, 6, 4, mat=METAL, col=ORO)
    caja(m, (0, -R + 0.7, 0.005), (1.2, 0.7, 0.01), TRENZADO, (0.9, 0.78, 0.55))  # the door mat
    # the mezzanine ring (S04 «entrepiso / altillo»): deck, fascia, railing, plants on it and hanging from it
    ra = v_dome(T_ALTILLO)[0]
    ra, ancho = v_dome(T_ALTILLO)[0], 1.0
    anillo(m, [(ra - ancho, Z_ALTILLO - 0.14), (ra, Z_ALTILLO - 0.14), (ra, Z_ALTILLO), (ra - ancho, Z_ALTILLO)], 64, DORADA, MIEL_C)
    tubo(m, [polar(ra - ancho, TAU * i / 64, Z_ALTILLO - 0.07) for i in range(64)], 0.08, DORADA, 6, cerrado=True, col=(1.25, 0.98, 0.55))
    tubo(m, [polar(ra - ancho + 0.03, TAU * i / 64, Z_ALTILLO + 0.35) for i in range(64)], 0.035, DORADA, 4, cerrado=True, col=MIEL_C)
    for k in range(40):
        a = TAU * k / 40
        g = math.degrees(a) % 360
        barra(m, polar(ra - ancho + 0.03, a, Z_ALTILLO), polar(ra - ancho + 0.03, a, Z_ALTILLO + 0.35), redondo(0.02, 5), DORADA, MIEL_C, testa=False)
        mata(m, polar(ra - 0.55, a + 0.05, Z_ALTILLO), (0.65, 0.65, 0.6), 16, 0.4)
        for j in range(3 if 20 < g < 80 else 2):  # S04: a curtain of greens over the window
            colgante(m, polar(ra - ancho - 0.02, a + 0.05 * j, Z_ALTILLO - 0.1), m.rng.uniform(0.4, 1.2 if 20 < g < 80 else 0.75), 0.34)
    # the dome over it: a band of wood, then glass with sixteen golden ribs to the oculus and its lid, rings
    casquete(m, R, H, 0, TAU, T_ALTILLO, T_ALTILLO + 0.22, DORADA, (0.85, 0.62, 0.38), 48, 3, dentro=0.02)
    casquete(m, R + 0.03, H + 0.03, 0, TAU, T_ALTILLO + 0.22, math.pi / 2 - 0.12, CRISTAL, (0.85, 0.95, 1.0), 48, 8)
    for k in range(16):
        a = TAU * k / 16
        tubo(m, [polar(v_dome(t)[0], a, v_dome(t)[1]) for t in [math.pi / 2 * 0.93 * j / 14 for j in range(15)]], 0.11 if k % 4 == 0 else 0.08, DORADA, 6, col=(1.3, 1.02, 0.52))
    for t in (T_ALTILLO + 0.22, 1.05, 1.3):
        r_, z_ = v_dome(t)
        tubo(m, [polar(r_, TAU * i / 64, z_) for i in range(64)], 0.065, DORADA, 6, cerrado=True, col=(1.3, 1.02, 0.52))
    torno(m, (0, 0, H - 0.12), [(0.3, 0), (0.7, 0.04), (0.72, 0.14), (0.5, 0.24), (0.2, 0.3), (0.0, 0.32)], 24, DORADA, (1.35, 1.05, 0.5))  # the oculus' lid
    m.add([polar(0.32, TAU * i / 16, H - 0.12) for i in range(16)], [tuple(range(16))], CRISTAL, (0.9, 0.97, 1.0), fija=True)
    # the planters along the walls (S04 plan: greens all round the rim)
    for k in range(56):
        a = TAU * k / 56 + m.rng.uniform(-0.03, 0.03)
        g = math.degrees(a) % 360
        if 250 < g < 290 or 300 < g or g < 30 or 60 < g < 120:
            continue  # the door, the kitchen and the bed's wall
        (helecho if k % 3 else frondosa)(m, polar(R - 0.45, a, 0.0), 0.85 + 0.3 * (k % 2))
    for a in (RAD(62), RAD(124), RAD(132)):  # S04 plan: big leaves either side of the bed's head
        frondosa(m, polar(R - 0.6, a, 0.0), 1.0, 30)
    # 1 descanso: the big bed, its head to the north wall, bedside tables with warm lamps
    cama_s04(m, Vector((-0.4, 2.55, 0)))
    for x in (-2.0, 1.2):
        caja(m, (x, 3.25, 0.3), (0.45, 0.45, 0.6), DORADA, MIEL_C)
        torno(m, (x, 3.25, 0.6), [(0.08, 0), (0.12, 0.3), (0.0, 0.32)], 10, CALIDEZ, (1, 0.9, 0.7))
        foco((x, 3.2, 0.95), 25)
    # 2 convivencia: the curved sofa on the west, its oval rug
    for i in range(6):  # the curved beige sofa (S04 plan 2), its back to the wall
        t = RAD(150 + 64 * (i + 0.5) / 6)
        w = 2 * 3.15 * math.tan(RAD(64 / 12))
        with m.con(giro(t, polar(3.15, t))):
            caja(m, (0, 0, 0.16), (0.72, w * 0.98, 0.22), DORADA, MIEL_C)
            caja(m, (-0.03, 0, 0.38), (0.74, w * 0.97, 0.2), TELA, m.var((0.93, 0.85, 0.7), 0.03), bisel=0.35)
            caja(m, (0.33, 0, 0.64), (0.22, w * 1.03, 0.52), TELA, m.var((0.93, 0.85, 0.7), 0.03), bisel=0.35)
    disco(m, (-2.25, -0.15, 0), 0.8, 0.012, TRENZADO, (0.85, 0.78, 0.62), 32)
    # the middle: the round woven rug, the round table with its plant, four striped poufs (S04 «Interior 3D»)
    disco(m, (-0.3, 0, 0), 1.55, 0.012, TRENZADO, (0.8, 0.68, 0.48), 48)
    tubo(m, [Vector((-0.3, 0, 0.015)) + polar(1.5, TAU * i / 48) for i in range(48)], 0.03, TRENZADO, 4, cerrado=True, col=(0.7, 0.55, 0.35))
    torno(m, (-0.3, 0, 0), [(0.32, 0), (0.18, 0.12), (0.15, 0.6), (0.68, 0.68), (0.7, 0.76), (0.0, 0.77)], 24, DORADA, MIEL_C)
    torno(m, (-0.3, 0, 0.77), [(0.14, 0), (0.22, 0.06), (0.26, 0.2), (0.2, 0.2)], 12, PIEDRA, (0.85, 0.5, 0.3))
    frondosa(m, (-0.3, 0, 0.85), 0.45, 26)
    for k, a in enumerate((RAD(25), RAD(115), RAD(205), RAD(295))):
        puf_rayas(m, Vector((-0.3, 0, 0)) + polar(1.05, a), ((0.9, 0.5, 0.2), (0.45, 0.62, 0.25)) if k % 2 else ((0.45, 0.62, 0.25), (0.95, 0.62, 0.25)))
    # 3 cocina on the east wall, a little desk and chair by the window
    cocina_s04(m)
    torno(m, (2.35, 2.55, 0), [(0.25, 0), (0.06, 0.05), (0.05, 0.7), (0.4, 0.72), (0.0, 0.75)], 14, DORADA, MIEL_C)
    silla(m, Vector((1.85, 2.15, 0)), RAD(40), tela=(0.85, 0.75, 0.55))
    # 4 higiene in the south-east quarter
    bano_s04(m)
    # 5/6: storage by the door, a potted plant
    caja(m, (-0.75, -3.55, 0.9), (1.0, 0.4, 1.8), DORADA, MIEL_C)
    maceta(m, (-1.6, -3.0, 0), 0.75, 16)
    for a in (RAD(0), RAD(90), RAD(180), RAD(270)):  # warm pendant lights under the mezzanine
        lampara(m, polar(2.4, a + RAD(45), 2.45), 0.12, 0.5)
        foco(polar(2.4, a + RAD(45), 2.0), 30)
    foco((0, 0, 3.5), 60)


# ── Each room, its sheet and the sheet's camera ──────────────────────────────────────────────────────────────────────

SALAS = {
    # name: (builder, room radius for the savanna round it)
    "vivienda": (vivienda, V_R + 0.4),
    "dormitorio": (vivienda_n1, 4.0),
    "cocina": (cocina_n3, 5.3), "salon": (salon_n4, 4.8), "bano": (bano_n5, 4.8),
    "comedor": (comedor_s14, C_R),
    "huerto": (huerto, H_R),
    "crianza": (crianza, 12.0),
}

# Every view of a sheet that draws a room, with the sheet's own camera (Berón 2026-12-22: «se crean vistas con mismos
# ángulos a los planos para facilitar la revisión milimétrica»): (room, sheet, crop in px of the 1536 sheet, camera)
#   ("persp", eye, target, lens)            a perspective from inside
#   ("planta", (cx, cy), width m, cut z)    from straight above, everything over the cut taken away
#   ("corte", (cx, cz), width m, cut, eje)  from the south (eje "y": cut y, cx is x) or the west (eje "x": cut x, cx is
#                                           y), everything before the cut taken away; the sheets' sky behind the glass
def n1px(*caja):
    return tuple(v * 1536 / 1672 for v in caja)


DIBUJO_LUZ = {"dormitorio": (0.35, 40, 14), "cocina": (0.25, 420, 30), "salon": (0.25, 380, 30), "bano": (0.25, 380, 30)}
FONDO_HOJA = {"N3-cocina": (0, 0, 0), "N4-salon": (24, 24, 24), "N5-bano": (24, 24, 24)}  # the sheets' backgrounds  # per room: the drawings' world, the plan's light, the elevations' light
ESPEJO = {"dormitorio-alzado-a", "dormitorio-alzado-d", "cocina-iso"}  # N1 draws these two mirrored (against its own plan): flipped to compare
FRENTE_VISTA = {"salon-iso": (270, 62), "salon-planta": (268, 70), "bano-iso": (276, 68), "bano-planta": (276, 68)}  # the cut-aways' open fronts
CORTE_VISTA = {"salon-iso": 3.0, "salon-planta": 3.0, "bano-iso": 3.0, "bano-planta": 3.0, "dormitorio-iso": 2.45, "dormitorio-planta": 2.45, "dormitorio-alzado-a": 2.6}  # the sheets' cut-away walls
VISTAS = {
    "vivienda-planta": ("vivienda", "S04", (1052, 388, 1330, 660), ("planta", (0.0, 0.0), 9.75, 1.2)),
    "vivienda-seccion": ("vivienda", "S04", (1080, 110, 1400, 330), ("corte", (0.0, 2.0), 10.0, 0.0, "x")),  # cx: along the camera's right
    "vivienda-interior": ("vivienda", "S04", (585, 826, 912, 1012), ("persp", (-1.6, -2.0, 1.7), (2.3, 2.5, 1.2), 12)),
    # N1 (1672 px wide): boxes in its own pixels, scaled to the 1536 the comparison expects
    # The homes' fiction from outside (the exterior's domes): the room unrolled all round from its middle, lit warm.
    "ficcion-salon": ("salon", "N4-salon", (0, 0, 1240, 200), ("rollo", 0, 360, -0.05, 3.0, 3.8, 1.3)),
    "ficcion-vivienda": ("vivienda", "S04", (0, 0, 1240, 200), ("rollo", 0, 360, -0.05, 3.0, 3.8, 1.3)),
    "dormitorio-iso": ("dormitorio", "N1-vivienda", n1px(30, 5, 625, 405), ("iso", (-2.6, -8.0, 10.6), (0.05, 0.1, 0.4), 50)),
    "dormitorio-planta": ("dormitorio", "N1-vivienda", n1px(215, 415, 645, 722), ("planta", (0.05, 0.0), 7.85, 2.45)),
    "dormitorio-techo": ("dormitorio", "N1-vivienda", n1px(905, 418, 1345, 722), ("techo", (0.05, 0.0), 7.85, 2.3)),
    "dormitorio-alzado-a": ("dormitorio", "N1-vivienda", n1px(660, 25, 1135, 212), ("corte", (0.0, 1.3), 7.4, 1.65, "-y")),
    "dormitorio-alzado-b": ("dormitorio", "N1-vivienda", n1px(1150, 25, 1628, 212), ("corte", (0.0, 1.3), 7.4, 1.7, "y")),
    "dormitorio-alzado-c": ("dormitorio", "N1-vivienda", n1px(650, 240, 1135, 410), ("corte", (0.0, 1.3), 5.8, -1.3, "x")),
    "dormitorio-alzado-d": ("dormitorio", "N1-vivienda", n1px(1150, 240, 1628, 410), ("corte", (0.0, 1.3), 5.8, 1.3, "-x")),
    "cocina-iso": ("cocina", "N3-cocina", (5, 5, 680, 340), ("noche", (-3.6, 0.0, 1.45), (2.0, 0.0, 1.55), 11)),
    "cocina-planta": ("cocina", "N3-cocina", (5, 350, 355, 655), ("planta", (0.0, 0.0), 10.9, 2.5)),
    "cocina-oculo": ("cocina", "N3-cocina", (365, 355, 552, 515), ("techo", (0.0, 0.0), 3.25, 4.4)),
    # the night sheets' elevations are each one quarter of the round wall, unrolled: a cylindrical camera at the middle
    "cocina-alzado-a": ("cocina", "N3-cocina", (705, 5, 1105, 165), ("rollo", -90, 104, -0.05, 3.65, 5.0, 2.6)),
    "cocina-alzado-b": ("cocina", "N3-cocina", (1128, 5, 1528, 165), ("rollo", 0, 104, -0.05, 3.65, 5.0, 2.6)),
    "cocina-alzado-c": ("cocina", "N3-cocina", (705, 172, 1105, 335), ("rollo", 90, 104, -0.05, 3.65, 5.0, 2.6)),
    "cocina-alzado-d": ("cocina", "N3-cocina", (1128, 172, 1528, 335), ("rollo", 180, 104, -0.05, 3.65, 5.0, 2.6)),
    "bano-iso": ("bano", "N5-bano", (5, 5, 600, 430), ("iso", tuple(polar(13.5, RAD(270), 6.6)), (0.0, 0.6, 0.9), 50)),
    "bano-planta": ("bano", "N5-bano", (5, 430, 300, 700), ("iso", (0.3, -4.2, 22.0), (0.0, 0.25, 0.0), 70)),
    "bano-techo": ("bano", "N5-bano", (310, 435, 580, 700), ("techo", (0.0, 0.0), 3.4, 3.6)),
    "bano-alzado-a": ("bano", "N5-bano", (615, 5, 1070, 205), ("rollo", N5_EJES["a"], 92, -0.05, 3.72, 4.5, 1.7)),
    "bano-alzado-b": ("bano", "N5-bano", (1088, 5, 1530, 205), ("rollo", N5_EJES["b"], 92, -0.05, 3.72, 4.5, 1.7)),
    "bano-alzado-c": ("bano", "N5-bano", (610, 222, 1070, 410), ("rollo", N5_EJES["c"], 92, -0.05, 3.72, 4.5, 1.7)),
    "bano-alzado-d": ("bano", "N5-bano", (1088, 222, 1530, 410), ("rollo", N5_EJES["d"], 92, -0.05, 3.72, 4.5, 1.7)),
    "salon-iso": ("salon", "N4-salon", (5, 5, 590, 410), ("iso", tuple(polar(15.0, RAD(270), 10.5)), (0.0, 0.5, 0.6), 50)),
    "salon-planta": ("salon", "N4-salon", (5, 410, 300, 690), ("iso", (0.3, -4.2, 22.0), (0.0, 0.25, 0.0), 70)),
    "salon-techo": ("salon", "N4-salon", (310, 420, 590, 690), ("techo", (0.0, 0.0), 3.75, 3.6)),
    "salon-alzado-a": ("salon", "N4-salon", (595, 10, 1060, 200), ("rollo", N4_EJES["a"], 112, -0.05, 3.72, 4.5, 1.2)),
    "salon-alzado-b": ("salon", "N4-salon", (1080, 10, 1530, 200), ("rollo", N4_EJES["b"], 115, -0.05, 3.72, 4.5, 1.2)),
    "salon-alzado-c": ("salon", "N4-salon", (595, 215, 1060, 400), ("rollo", N4_EJES["c"], 115, -0.05, 3.72, 4.5, 1.2)),
    "salon-alzado-d": ("salon", "N4-salon", (1080, 215, 1530, 400), ("rollo", N4_EJES["d"], 115, -0.05, 3.72, 4.5, 1.2)),
    "comedor": ("comedor", "S14", (382, 617, 750, 802), ("persp", (0.0, -8.0, 1.7), (0.0, 0.0, 2.9), 14)),
    "huerto": ("huerto", "S06", (8, 828, 266, 1012), ("persp", (0.0, -6.8, 1.5), (0.0, 0.0, 2.3), 17)),
    "huerto-2": ("huerto", "S06", (274, 826, 496, 1008), ("persp", (0.0, 5.7, 1.6), (0.0, 0.0, 2.2), 16)),
    "huerto-planta": ("huerto", "S06", (331, 475, 628, 782), ("planta", (0.0, 0.0), 17.5, 2.6)),
    "huerto-corte": ("huerto", "S06", (1080, 105, 1400, 370), ("corte", (0.0, 2.75), 19.5, -2.0, "y")),
    # S15: the general view, the long section, the plan and the four zones' views
    "crianza": ("crianza", "S15", (8, 103, 588, 330), ("persp", (0.0, -7.4, 1.5), (0.0, 0.0, 3.0), 11)),
    "crianza-corte": ("crianza", "S15", (105, 365, 548, 530), ("corte", (0.0, 3.2), 24.9, -0.3, "y")),
    "crianza-planta": ("crianza", "S15", (962, 100, 1258, 330), ("planta", (0.0, 0.0), 26.5, 3.0)),
    "crianza-descanso": ("crianza", "S15", (580, 368, 805, 500), ("persp", tuple(polar(4.4, RAD(228), 1.3)), tuple(polar(9.5, RAD(229), 1.8)), 15)),
    "crianza-juego": ("crianza", "S15", (815, 368, 1040, 500), ("persp", tuple(polar(4.0, RAD(186), 1.6)), tuple(polar(9.0, RAD(190), 2.4)), 17)),
    "crianza-estudio": ("crianza", "S15", (1048, 368, 1278, 500), ("persp", tuple(polar(4.2, RAD(138), 1.45)), tuple(polar(9.5, RAD(140), 1.7)), 15)),
    "crianza-talleres": ("crianza", "S15", (1292, 368, 1520, 500), ("persp", tuple(polar(4.2, RAD(40), 1.45)), tuple(polar(9.5, RAD(42), 1.7)), 15)),
}


LUZ_ROLLO = {"salon": 60, "bano": 60}
CYCLES_SALA = {"huerto", "crianza"}
# Each room's floor for the walk inside (salas-interiores.ts): (redonda, r) or (ovalo, a, b), and where one arrives: by its
# door, the sheet's way in.
SUELOS = {
    "vivienda": (("redonda", V_R - 0.3), (0.0, -V_R + 0.9)),
    "dormitorio": (("ovalo", 3.1, 2.15), (0.27, 1.55)),
    "cocina": (("redonda", 4.4), tuple(polar(3.7, RAD(-90)))[:2]),
    "salon": (("redonda", 3.9), tuple(polar(3.4, RAD(-60)))[:2]),
    "bano": (("redonda", 3.9), tuple(polar(3.4, RAD(-60)))[:2]),
    "huerto": (("redonda", H_R - 0.7), (0.0, -6.8)),
    "crianza": (("ovalo", 11.0, 8.0), (0.0, -7.4)),
}
OJO_VISTA = {"ficcion-salon": 1.3, "ficcion-vivienda": 1.3, "bano-alzado-c": 0.7, "bano-alzado-d": 0.02}  # the unrolled eye's height: higher where a deep piece (the shower) would overrun the top
NEGRAS = ("ventanan", "ventanan5", "noche", "vitral", "vitral5")  # night glass: emission only
LUZ_TECHO = {"salon": 0.3, "bano": 0.3, "cocina": 0.4}  # the reflected ceiling plans' light, against the plans' (it washes the glass out)  # the unrolled elevations' fill light from the room's middle
EXPO_VISTA = {"crianza-planta": 0.35, **{v: 0.15 for v in ("crianza", "crianza-descanso", "crianza-juego", "crianza-estudio", "crianza-talleres")}, "salon-iso": 0.7, "salon-planta": -0.8, "bano-iso": 0.1, "bano-planta": -0.8, **{f"bano-alzado-{v}": -0.6 for v in "abcd"}, "vivienda-interior": 0.0, "cocina-iso": 0.6, **{f"cocina-alzado-{v}": -0.4 for v in "abcd"}, **{f"salon-alzado-{v}": -0.6 for v in "abcd"}}  # the sheet's warm, bright light
# the sheets' sky seen through a section's glass, per room and axis: a box (u0, u1, z0, z1, far, colour) behind the
# room's far wall that only its windows show; the dome's half ellipse when none
CIELO_ELIPSE = {"crianza": (11.4, 7.3, 10.4)}  # a section's sky as the dome's own half ellipse: (half width, height, how far)
CIELO_CORTE = {("dormitorio", "y"): (-3.4, 3.4, 0.05, 2.55, 3.0, (0.04, 0.07, 0.2)),
               ("dormitorio", "x"): (-2.5, 2.5, 0.05, 2.55, 3.7, (0.04, 0.07, 0.2))}


def comparar_vista(salida, lamina, caja, ren, alto=420, fondo=(252, 252, 248)):
    """One view, one image: the sheet's crop and the render at the same size side by side (one over the other when wide);
    the render's transparent background white, like the sheets'."""
    from PIL import Image
    a = Image.open(lamina).convert("RGB")
    k = a.width / 1536
    a = a.crop(tuple(round(v * k) for v in caja))
    b0 = Image.open(ren).convert("RGBA")
    b = Image.new("RGB", b0.size, fondo)
    b.paste(b0, mask=b0.split()[3])
    w = round(a.width * alto / a.height)
    a, b = a.resize((w, alto)), b.resize((w, alto))
    lado = w <= alto * 1.2
    out = Image.new("RGB", (w * 2 + 8, alto) if lado else (w, alto * 2 + 8), (255, 255, 255))
    out.paste(a, (0, 0))
    out.paste(b, (w + 8, 0) if lado else (0, alto + 8))
    out.save(salida, quality=86)


def cielo_corte(s, sala, eje, R):
    """The sheets' sky behind a section's glass: a half ellipse inside a dome, or a box behind the room's far wall that
    only its windows show (N1's elevations: the night's navy)."""
    u0, u1, z0, z1, lejos, col = CIELO_CORTE.get((sala, eje[-1]), (None,) * 6)
    cielo = bpy.data.materials.new("cielo-lamina")
    cielo.use_nodes = True
    nt = cielo.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value, em.inputs["Strength"].default_value = (*(col or (0.55, 0.76, 0.95)), 1), 1.0
    nt.links.new(em.outputs[0], nt.nodes["Material Output"].inputs[0])
    if u0 is not None:
        n, vs = 4, [((u0 + u1) / 2, z0), (u0, z0), (u0, z1), (u1, z1), (u1, z0), (u0, z0)]
    else:
        n = 48
        a, b, lejos = CIELO_ELIPSE.get(sala, (R - 0.35, R - 0.05, R + 0.5))
        vs = [(0.0, 0.0)] + [(a * math.cos(math.pi * i / n), b * math.sin(math.pi * i / n)) for i in range(n + 1)]
    # u runs along the camera's right: +x looking +y, -x looking -y, -y looking +x, +y looking -x
    lugar = {"y": lambda u, v: (u, lejos, v), "-y": lambda u, v: (-u, -lejos, v), "x": lambda u, v: (lejos, -u, v), "-x": lambda u, v: (-lejos, u, v)}[eje]
    me = bpy.data.meshes.new("cielo")
    me.from_pydata([lugar(u, v) for u, v in vs], [], [(0, i, i + 1) for i in range(1, n + 1)])
    me.materials.append(cielo)
    s.collection.objects.link(bpy.data.objects.new("cielo", me))


def render_vista(vid, salida):
    """Builds the view's room alone and renders it with the sheet's camera, then puts it beside the sheet's crop."""
    global CORTE, FRENTE
    sala, hoja, caja_px, camara = VISTAS[vid]
    escena()
    LUCES.clear()
    CORTE, FRENTE = CORTE_VISTA.get(vid), FRENTE_VISTA.get(vid)
    hacer, R = SALAS[sala]
    m = Malla(sala, 7)
    hacer(m)
    CORTE = FRENTE = None
    vidrio = {i for i, x in enumerate(m.mat) if x in (CRISTAL, VIDRIO, CRISTAL_D)}
    m.objeto(filtro=lambda i: i not in vidrio)
    if vidrio:
        m.objeto(filtro=lambda i: i in vidrio).visible_shadow = False  # the sun comes in through the glass
    for nombre in NEGRAS:  # the night glass glows its own blue: the lamps mustn't wash it out
        if nombre in bpy.data.materials:
            for n_ in bpy.data.materials[nombre].node_tree.nodes:
                if n_.type == "MIX":
                    n_.inputs[6].default_value = (0.0, 0.0, 0.0, 1)
    s = bpy.context.scene
    tipo = camara[0]
    if tipo == "persp":
        f = Malla("fondo", 3)
        sabana(f, R)
        f.objeto()
        cielo_y_suelo()
        s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.72, 1.0, 1)
        s.world.node_tree.nodes["Background"].inputs[1].default_value = 0.8
        bpy.data.objects["suelo"].location.z = -0.4
        bpy.data.materials["hierba"].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.36, 0.46, 0.1, 1)
    elif tipo in ("noche", "rollo"):  # the night sheets' interiors: the room's own lamps, navy beyond the glass
        s.eevee.taa_render_samples = int(os.environ.get("MUESTRAS", "16"))
        s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.02, 0.04, 0.12, 1)
        s.world.node_tree.nodes["Background"].inputs[1].default_value = 1.0
    else:  # the sheets' drawings: on white, soft daylight
        s.render.film_transparent = True
        s.eevee.taa_render_samples = int(os.environ.get("MUESTRAS", "16"))
        s.world.node_tree.nodes["Background"].inputs[0].default_value = (1.0, 0.97, 0.92, 1)
        s.world.node_tree.nodes["Background"].inputs[1].default_value = DIBUJO_LUZ.get(sala, (1.3, 250))[0]
        LUCES[:] = [(p, w * 0.3, c) for p, w, c in LUCES]
    s.view_settings.exposure = float(os.environ.get("EXPO", EXPO_VISTA.get(vid, -0.35 if tipo == "persp" else 0.0)))
    for i, (p, w, c) in enumerate(LUCES):
        o = bpy.data.objects.new(f"luz{i}", bpy.data.lights.new(f"luz{i}", "POINT"))
        o.data.energy, o.data.color, o.data.shadow_soft_size, o.data.use_shadow = w, c, 0.3, False
        o.location = p
        s.collection.objects.link(o)
    cam = s.camera
    voltear = False
    if tipo in ("persp", "iso", "noche"):  # iso: the sheets' cut-away bird's-eye, a perspective on white
        _, ojo, mira, lente, *recorte = camara  # recorte: the near clip that opens the cut-away (N4's front walls)
        cam.data.type, cam.data.lens, cam.data.clip_start, cam.data.clip_end = "PERSP", lente, (recorte[0] if recorte else 0.05), 2000
        cam.location = Vector(ojo)
        cam.rotation_euler = (Vector(mira) - cam.location).to_track_quat("-Z", "Y").to_euler()
    elif tipo in ("planta", "techo"):  # techo: from below looking up, then flipped (the sheets' reflected ceiling plan)
        _, (cx, cy), ancho, corte = camara
        cam.data.type, cam.data.ortho_scale = "ORTHO", ancho
        arriba = tipo == "planta"
        cam.location = (cx, cy, 80 if arriba else -80)
        cam.rotation_euler = (0, 0, 0) if arriba else (math.pi, 0, 0)
        cam.data.clip_start, cam.data.clip_end = (80 - corte if arriba else 80 + corte), 200
        luz = bpy.data.objects.new("luz-planta", bpy.data.lights.new("luz-planta", "AREA"))  # the roof would shade the plan
        luz.data.shape, luz.data.size, luz.data.energy, luz.data.color = "DISK", 2 * R, DIBUJO_LUZ.get(sala, (1.3, 250))[1] * (1 if arriba else LUZ_TECHO.get(sala, 1.0)), (1.0, 0.97, 0.92)
        luz.location = (cx, cy, corte - 0.05 if arriba else 1.0)
        luz.rotation_euler = (0, 0, 0) if arriba else (math.pi, 0, 0)
        s.collection.objects.link(luz)
        voltear = not arriba
    elif tipo == "rollo":  # the wall unrolled: Cycles' central cylinder from the room's middle, the island clipped away
        _, ac, arco, z0, z1, rw, rmin = camara
        s.render.engine = "CYCLES"
        s.cycles.samples, s.cycles.use_denoising, s.cycles.device = int(os.environ.get("MUESTRAS_C", "24")), True, "CPU"
        cam.data.type, cam.data.panorama_type = "PANO", "CENTRAL_CYLINDRICAL"
        ojo = OJO_VISTA.get(vid, 0.15)  # near the floor: what stands before the wall keeps its foot on the floor line, as the sheets draw it
        cam.data.central_cylindrical_radius = rw
        cam.data.central_cylindrical_range_u_min, cam.data.central_cylindrical_range_u_max = -RAD(arco) / 2, RAD(arco) / 2
        cam.data.central_cylindrical_range_v_min, cam.data.central_cylindrical_range_v_max = z0 - ojo, z1 - ojo
        cam.data.clip_start, cam.data.clip_end = rmin, 50
        cam.location = (0, 0, ojo)
        cam.rotation_euler = (math.pi / 2, 0, RAD(ac) - math.pi / 2)
        luz = bpy.data.objects.new("luz-rollo", bpy.data.lights.new("luz-rollo", "POINT"))
        luz.data.energy, luz.data.shadow_soft_size = LUZ_ROLLO.get(sala, 150), 1.0
        luz.location = (0, 0, 1.9)
        s.collection.objects.link(luz)
    else:
        _, (cx, cz), ancho, corte, eje = camara
        cam.data.type, cam.data.ortho_scale = "ORTHO", ancho
        cam.location = {"x": (corte - 80, -cx, cz), "-x": (corte + 80, cx, cz), "y": (cx, corte - 80, cz), "-y": (-cx, corte + 80, cz)}[eje]
        cam.rotation_euler = (math.pi / 2, 0, {"x": -math.pi / 2, "-x": math.pi / 2, "y": 0.0, "-y": math.pi}[eje])
        cam.data.clip_start, cam.data.clip_end = 80, 200
        cielo_corte(s, sala, eje, R)
        e = DIBUJO_LUZ.get(sala, (1.3, 250, 0))[2]
        if e:  # the elevations' soft front light: the room's own walls and ceiling shade it otherwise
            luz = bpy.data.objects.new("luz-alzado", bpy.data.lights.new("luz-alzado", "AREA"))
            luz.data.shape, luz.data.size, luz.data.size_y, luz.data.energy = "RECTANGLE", ancho, 2.4, e
            luz.location = Vector(cam.location) + (cam.rotation_euler.to_matrix() @ Vector((0, 0, -80.2)))
            luz.location.z = cz
            luz.rotation_euler = cam.rotation_euler
            s.collection.objects.link(luz)
    if sala in CYCLES_SALA and s.render.engine != "CYCLES":  # leafy rooms: software EEVEE takes ~10 min a view, Cycles ~1
        s.render.engine = "CYCLES"
        s.cycles.samples, s.cycles.use_denoising, s.cycles.device = int(os.environ.get("MUESTRAS_C", "24")), True, "CPU"
    x0, y0, x1, y1 = caja_px
    px = int(os.environ.get("PX", "400"))
    s.render.resolution_y, s.render.resolution_x = px, round(px * (x1 - x0) / (y1 - y0))
    ruta = os.path.join(salida, vid + ".png")
    s.render.filepath = ruta
    bpy.ops.render.render(write_still=True)
    if voltear or vid in ESPEJO:
        from PIL import Image, ImageOps
        ImageOps.flip(Image.open(ruta)).save(ruta) if voltear else ImageOps.mirror(Image.open(ruta)).save(ruta)
    comparar_vista(os.path.join(salida, vid + "-comparacion.jpg"), os.path.join(DIR, hoja + ".jpg"), caja_px, ruta, alto=int(os.environ.get("ALTO", "420")),
                  fondo=FONDO_HOJA.get(hoja, (252, 252, 248)))


if __name__ == "__main__":
    modo, *resto = sys.argv[sys.argv.index("--") + 1:]
    if modo == "exportar":  # each room its own scene: the room near, the painted savanna round it (Berón 21:52)
        os.makedirs(resto[0], exist_ok=True)
        for nombre in (resto[1].split(",") if len(resto) > 1 else SALAS):
            escena()
            LUCES.clear()
            hacer, R = SALAS[nombre]
            m = Malla(nombre, 7)
            hacer(m)
            f = Malla("fondo", 3)
            sabana(f, R)
            ruta = os.path.join(resto[0], f"residencias-{nombre}.glb.gz")
            escribir_glb(ruta, [(nombre, m.objeto(L=0)), ("sabana", f.objeto(L=1))])
            print("GLB", nombre, m.tris(0), f.tris(1), os.path.getsize(ruta), flush=True)
    if modo == "obstaculos":  # what stands between knee and head in each room, as cells of its plan (salas-interiores.ts)
        from edificio_arbol import puntos_de
        celda, filas, llegadas = 0.2, [], []
        for nombre, (forma, llegada) in SUELOS.items():
            escena()
            LUCES.clear()
            m = Malla(nombre, 7)
            SALAS[nombre][0](m)
            pts = puntos_de([m], techo=6)
            pts = pts[(pts[:, 2] > 0.35) & (pts[:, 2] < 1.6)]
            cs = []
            for i, j in sorted({(int(math.floor(x / celda)), int(math.floor(y / celda))) for x, y, _ in pts}):
                x, y = (i + 0.5) * celda, (j + 0.5) * celda
                dentro = math.hypot(x, y) < forma[1] + 0.2 if forma[0] == "redonda" else (x / (forma[1] + 0.2)) ** 2 + (y / (forma[2] + 0.2)) ** 2 < 1
                if dentro and math.hypot(x - llegada[0], y - llegada[1]) > 0.9:  # the arrival by the door kept clear
                    cs.append(f"[{x:.2f}, {y:.2f}]")
            filas.append(f'  {nombre}: [{", ".join(cs)}],')
            llegadas.append(f"  {nombre}: {{ x: {llegada[0]:.2f}, y: {llegada[1]:.2f} }},")
            print("OBST", nombre, len(cs), flush=True)
        with open(resto[0], "w") as f:
            f.write("// Generated by tools/blender/residencias_salas.py -- obstaculos: do not edit. The cells of each Residencias\n"
                    "// room where something stands between knee and head height, in the room's plan; and where one arrives (its door).\n"
                    f"export const CELDA_RESIDENCIAS = {celda};\n"
                    "export const OBSTACULOS_RESIDENCIAS: Readonly<Record<string, readonly (readonly [number, number])[]>> = {\n"
                    + "\n".join(filas) + "\n};\n"
                    "export const LLEGADAS_RESIDENCIAS: Readonly<Record<string, { readonly x: number; readonly y: number }>> = {\n"
                    + "\n".join(llegadas) + "\n};\n")
    if modo in ("sala", "vista"):
        os.makedirs(resto[0], exist_ok=True)
        for vid in (resto[1].split(",") if len(resto) > 1 else VISTAS):
            render_vista(vid, resto[0])
            print("VISTA", vid, flush=True)
