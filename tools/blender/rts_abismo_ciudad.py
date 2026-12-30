"""THE SEA BED'S BUILDINGS OF THE SECOND PLATES (cast-love/water/abism, docs/edificios-arbol/guerra-revision.md «Abismo»): the
Residence, the Science Centre and the Living-together Centre (v02), the Biofabrication Workshop and the Engineering Centre (v01).

    python3 tools/blender/rts_edificios.py abismo-residencias abismo-ciencias abismo-convivencia abismo-taller abismo-ingenieria

Their plates show each room cut open, lit and furnished: `camara` is that room, an egg of living skin with its great oval window.
All hang in the water and touch the bed nowhere. Metres, the front towards +z.
"""
import math

import numpy as np

from rts_abismo import AMBAR, CARNE, CARNE2, CIAN, CORAL, HONDO, HUESO, HUESO2, LUZ, NACAR, NARANJA, ORO, ROSA, SOMBRA, VERDE, VIOLETA, Abismo, azar, giro2
from rts_piezas import TAU, V, curva, lin, mezcla, uni
from rts_polo import UP, dirs

rad = math.radians
FLOR = [0xF070C8, 0xFF9AD8, 0x5FD0F0]
PLANTA = [0x5FBF4A, 0x8AD85A, 0x3F9A5A]
LILA, NARANJA2 = 0xA878E0, 0xFFA060


# ── The shields of the plates ─────────────────────────────────────────────────────────────────────────────────────────
def tira(pon, ps, w, c, z=0.06):
    """A line of width `w` through flat points."""
    for (x0, y0), (x1, y1) in zip(ps, ps[1:]):
        k = math.hypot(x1 - x0, y1 - y0) or 1
        nx, ny = -(y1 - y0) / k * w / 2, (x1 - x0) / k * w / 2
        pon([(x0 + nx, y0 + ny), (x1 + nx, y1 + ny), (x1 - nx, y1 - ny), (x0 - nx, y0 - ny)], c, z)


def punto(pon, x, y, r, c, z=0.08, n=8):
    pon([(x + math.sin(q / n * TAU) * r, y + math.cos(q / n * TAU) * r) for q in range(n)], c, z)


def brote(pon, c1, c2):
    """The two leaves that hold the plates' signs."""
    for s in (-1, 1):
        pon([(0, -0.82), (s * 0.3, -0.62), (s * 0.58, -0.12), (s * 0.2, -0.34)], c1)
        pon([(0, -0.8), (s * 0.18, -0.36), (s * 0.3, 0.0), (s * 0.04, -0.24)], c2, 0.08)


def hogar(pon):
    """The Residence: one who shelters its family under its arms, over two leaves."""
    brote(pon, 0x58B848, 0xA6E070)
    tira(pon, [(-0.44, 0.12), (0, 0.44), (0.44, 0.12)], 0.12, 0xFFF4DC)
    punto(pon, 0, 0.66, 0.15, ORO)
    for x, r in ((-0.2, 0.09), (0, 0.11), (0.2, 0.09)):
        punto(pon, x, 0.1, r, 0xFFE9A8)


def atomo(pon):
    """Sciences: the atom over the leaves."""
    brote(pon, 0x2FA8C8, 0x8CF0EC)
    for i in range(3):
        tira(pon, giro2(i * TAU / 6, [(math.sin(q / 14 * TAU) * 0.2, math.cos(q / 14 * TAU) * 0.54) for q in range(15)]), 0.06, 0xFFE9A8, 0.06 + i * 0.01)
    # (raised with the drawing, so that it stays over the leaves)
    punto(pon, 0, 0, 0.12, ORO, 0.12)


def espiral(pon):
    """Living together: its own spiral of bubbles over the wave."""
    for i in range(14):
        a, r = 0.5 + i * 0.52, 0.58 - i * 0.034
        punto(pon, math.cos(a) * r, 0.2 + math.sin(a) * r, 0.15 - i * 0.006, ORO if i % 2 else 0xFFDF80, 0.07 + 0.002 * i)
    for k, c in ((0, 0x4FC4F4), (0.14, 0xC8F4FF)):
        tira(pon, [(x, -0.52 - k + 0.09 * math.sin(x * 7)) for x in np.linspace(-0.42 + k, 0.42 - k, 7)], 0.09, c)


def triquetra(pon):
    """The Workshop: three threads knotted round a cell."""
    for i in range(3):
        for s in (-1, 1):
            tira(pon, giro2(i * TAU / 3, [(s * 0.3 * math.sin(k * math.pi), -0.3 + 1.05 * k) for k in np.linspace(0, 1, 8)]), 0.1, 0xFFE9A8, 0.06 + 0.012 * i)
    punto(pon, 0, 0, 0.1, 0xFFFFFF, 0.11)


def puntales(pon):
    """Engineering: three struts round their joint."""
    for i in range(3):
        pon(giro2(i * TAU / 3, [(0, 0.05), (0.15, 0.24), (0.035, 0.8), (-0.035, 0.8), (-0.15, 0.24)]), 0xFFF0C0)


ESCUDO = [(-0.86, 0.8), (-0.4, 0.86), (0, 1.02), (0.4, 0.86), (0.86, 0.8), (0.84, 0.1), (0.66, -0.4), (0.36, -0.8), (0, -1.12), (-0.36, -0.8), (-0.66, -0.4), (-0.84, 0.1)]
GOTA = [(0, 1.2), (0.42, 0.72), (0.78, 0.3), (0.8, -0.1), (0.52, -0.6), (0, -1.25), (-0.52, -0.6), (-0.8, -0.1), (-0.78, 0.3), (-0.42, 0.72)]
DISCO = [(math.sin(q / 20 * TAU), math.cos(q / 20 * TAU)) for q in range(20)]


def blason(M, c, r, dibujo, forma=ESCUDO, campo=(0x1C4CB8, 0x0C2468), inclina=24, orla=ORO, k=0.8):
    """A great shield of the plates, on both faces: its rim, its field and its sign in light, leaning to the camera."""
    c = V(*c)
    for cara in (1, -1):
        nn = uni(V(0, math.sin(rad(inclina)) * cara, math.cos(rad(inclina)) * cara))
        l = V(cara, 0, 0)
        u = uni(np.cross(nn, l))
        P = lambda x, y, z=0.0: c + (l * x + u * y) * r + nn * (r * 0.06 + z * r)
        M.malla([[P(x * e, y * e, z) for x, y in forma] for e, z in ((1.02, -0.06), (1, 0.08), (0.86, 0.08), (0.84, 0))], np.array([mezcla(orla, 0x6A3410, 0.5), lin(orla), mezcla(orla, 0xFFFFFF, 0.5), mezcla(orla, 0x6A3410, 0.3)]), 0.1)
        n = len(forma)
        M.pon([P(0, 0), *[P(x * 0.85, y * 0.85) for x, y in forma]], [(0, q + 1, (q + 1) % n + 1) for q in range(n)], np.array([lin(campo[0])] + [lin(campo[1])] * n), 0.0)
        dibujo(lambda ps, t, z=0.05: M.cara([P(x * k, y * k, z) for x, y in ps], t, 0.0))


# ── The room ──────────────────────────────────────────────────────────────────────────────────────────────────────────
def camara(M, c, r, a=0.0, tema=None, tono=AMBAR, h=None, f=None, ph0=60, nu=9, nv=3, suelo=-0.42, pared=None, solado=None, coral=0, g=None, luces=0.3, orla=HUESO):
    """A room as the plates cut it: an egg `r` wide, `h` high and `f` deep (halves), of pearl above and flesh below, that looks towards
    `a` by an oval window in its bone frame; within, its lit wall, its floor and what `tema` it is for. It returns its inner places."""
    c = V(*c)
    h, f = h or r * 0.74, f or r * 0.85
    d, l = dirs(a)
    E = lambda th, ph, k=1.0: c + (d * math.cos(ph) * f + (l * math.sin(th) * r + UP * math.cos(th) * h) * math.sin(ph)) * k
    p0 = rad(ph0)

    def piel(u, v, k):
        if k < luces:
            return mezcla(tono, NARANJA, 0.35), mezcla(tono, LUZ, 0.7)
        if math.cos(u * TAU) > -0.25:
            return lin(NACAR[int(k * 23) % 6]), mezcla(NACAR[int(k * 17) % 6], 0xFFFFFF, 0.25 + 0.3 * k)
        return mezcla(HONDO, CARNE2, k), mezcla(CARNE2, CARNE, k)

    M.celdas(lambda u, v: E(u * TAU, p0 + (rad(174) - p0) * v), nu, nv, piel, orla, 0.17, r * 0.05, -r * 0.03, sombra=0.4, lados=7)
    n = 16
    filas = [[E(q / n * TAU, rad(ph), 0.93) for q in range(n)] for ph in (ph0, 95, 130, 178)]
    p = pared or (mezcla(tono, 0x5A2A20, 0.6), mezcla(tono, 0x8A4020, 0.35), mezcla(tono, 0xFFFFFF, 0.1), mezcla(tono, 0xFFFFFF, 0.55))
    M.malla(filas, np.array([lin(q) for q in p]), 0.0)
    s = math.sqrt(1 - (suelo / 0.93) ** 2) * 0.92
    boca = math.cos(p0) * 0.97
    piso = [c + UP * h * suelo + l * math.sin(q / 14 * TAU) * r * s + d * min(boca, math.cos(q / 14 * TAU) * s) * f for q in range(14)]
    M.pon([c + UP * h * suelo, *piso], [(0, q + 1, (q + 1) % 14 + 1) for q in range(14)], np.array([lin(solado or mezcla(tono, 0xFFFFFF, 0.2))] + [mezcla(solado or tono, 0x5A3038, 0.4)] * 14), 0.0)
    q0 = math.acos(max(-1.0, suelo / (math.sin(p0) * 0.96)))  # the step under it, that closes the window's lower part
    bajo = [E(q, p0, 0.96) for q in np.linspace(q0, TAU - q0, 11)]
    M.pon([c + UP * h * suelo + d * boca * f, *bajo], [(0, q + 1, q + 2) for q in range(10)], np.array([lin(HUESO2)] + [mezcla(CARNE, HUESO, 0.35 + 0.65 * abs(q - 5) / 5) for q in range(11)]), 0.2)
    g = g or r * 0.095
    M.tubo([E(q, p0, 1.01) for q in np.linspace(0, TAU, 21)], [g], orla, 5, 20, 0.35)
    M.tubo([E(q, p0 * 0.96, 0.99) for q in np.linspace(0, TAU, 17)], [g * 0.35], ORO, 3, 16, 0.0)
    M.vidrio.malla([[E(q / 12 * TAU, p0 * k) for q in range(12)] for k in (0.02, 0.5, 0.98)], np.array([lin(0xFFFFFF), lin(0xDCEBFF), lin(NACAR[0])]), 0.0)
    Q = lambda x, y, z: c + l * x * r + UP * h * (suelo + y) + d * z * f
    if tema:
        MUEBLES[tema](M, Q, r, h, a)
    for i in range(coral):
        th = rad(-70 + 140 * (i + 0.5) / coral + 20 * (azar(i, r) - 0.5))
        q = E(th, rad(100 + 30 * (i % 2)))
        M.coralito(q, r * (0.32 + 0.14 * azar(i, 4)), (CORAL + FLOR)[int(azar(i, r, a) * 8)], uni(q - c))
    return Q, E


def caja(M, Q, a, x, y, z, w, alto, hondo, c, r):
    M.caja(Q(x, y, z), (w * r, alto * r, hondo * r), c, rad(a), 0.0)


def lampara(M, Q, x, y, r, c=LUZ):
    M.bola(Q(x, y, 0.1), r * 0.075, ORO, c, 5, 3, 0.0)


def m_cama(M, Q, r, h, a):
    caja(M, Q, a, -0.12, 0, 0.1, 0.8, 0.14, 0.42, 0xF2D0D8, r)
    caja(M, Q, a, 0.06, 0.19, 0.1, 0.46, 0.06, 0.44, 0x6A7CC8, r)
    caja(M, Q, a, -0.48, 0, 0.1, 0.08, 0.36, 0.44, 0xB07A50, r)
    lampara(M, Q, 0.5, 0.62, r)


def m_mesa(M, Q, r, h, a):
    p = Q(0, 0, 0.15)
    M.torno(p[0], p[2], [(r * 0.05, p[1], 0x8A5030), (r * 0.06, p[1] + r * 0.2, 0x8A5030), (r * 0.36, p[1] + r * 0.21, 0xB87040), (0.01, p[1] + r * 0.25, 0xFFE0A8)], 0xB87040, 9, 0.0)
    for x in (-0.55, 0.55):
        M.gente(Q(x, 0, 0.2), 0, r * 0.4, 0x4A2030)
    lampara(M, Q, 0, 0.95, r)
    caja(M, Q, a, 0, 0, -0.5, 1.1, 0.42, 0.12, 0x9A6040, r)


def m_libros(M, Q, r, h, a):
    for i in range(3):
        caja(M, Q, a, 0, 0.08 + 0.28 * i, -0.42, 1.15 - 0.12 * i, 0.15, 0.12, (0xC85A4A, 0x4A86B8, 0xE0A848)[i], r)
        caja(M, Q, a, 0, 0.02 + 0.28 * i, -0.4, 1.25 - 0.12 * i, 0.04, 0.16, 0x7A4828, r)
    caja(M, Q, a, -0.3, 0, 0.25, 0.4, 0.2, 0.28, 0x7C6AB8, r)
    M.gente(Q(0.35, 0, 0.25), 0, r * 0.42, 0x4A2030)


def m_huerto(M, Q, r, h, a):
    for z, t in ((-0.35, PLANTA), (0.1, FLOR)):
        caja(M, Q, a, 0, 0, z, 1.2, 0.12, 0.2, HUESO2, r)
        for x in (-0.45, -0.15, 0.15, 0.45):
            M.mata(Q(x, 0.16, z), r * 0.17, t, 2)
    caja(M, Q, a, 0, 1.12, 0, 0.8, 0.04, 0.12, 0xE8FFE0, r)


def m_bano(M, Q, r, h, a):
    p = Q(0, 0, 0.1)
    M.torno(p[0], p[2], [(r * 0.3, p[1], 0xE8F4FF), (r * 0.36, p[1] + r * 0.2, 0xFFFFFF), (r * 0.3, p[1] + r * 0.18, 0x6FD8FF), (0.01, p[1] + r * 0.2, 0xC8F6FF)], 0xFFFFFF, 10, 0.0)
    M.bola(p + UP * r * 0.32, (r * 0.15, r * 0.3, r * 0.15), 0x6FD8FF, 0xF4FFFF, 6, 3, 0.0)
    M.gente(Q(0.55, 0, 0.2), 0, r * 0.4, 0x27405A)


def m_taller(M, Q, r, h, a):
    caja(M, Q, a, -0.35, 0, 0, 0.42, 0.24, 0.3, 0x8A6A58, r)
    caja(M, Q, a, 0.42, 0, -0.1, 0.24, 0.42, 0.26, 0x6A5A6A, r)
    for x in (-0.5, -0.3, -0.1, 0.1):
        caja(M, Q, a, x, 0.6, -0.5, 0.05, 0.2, 0.04, ORO, r)
    M.gente(Q(0.05, 0, 0.3), 0, r * 0.42, 0x4A2030)


def m_tubos(M, Q, r, h, a, cs=(CIAN, 0x9FF0FF, VERDE)):
    for i, c in enumerate(cs):
        p = Q(-0.44 + 0.44 * i, 0, -0.05 - 0.1 * (i % 2))
        M.torno(p[0], p[2], [(r * 0.17, p[1], 0x50607A), (r * 0.17, p[1] + r * 0.1, 0x50607A), (r * 0.15, p[1] + r * 0.12, mezcla(c, 0x203060, 0.2)), (r * 0.15, p[1] + r * 0.5, mezcla(c, 0xFFFFFF, 0.5)), (r * 0.18, p[1] + r * 0.52, 0xDCE6F2), (0.01, p[1] + r * 0.6, 0xDCE6F2)], c, 8, 0.0)
    M.gente(Q(0.2, 0, 0.32), 0, r * 0.42, 0x14243A)


def m_flora(M, Q, r, h, a):
    m_tubos(M, Q, r, h, a, (ROSA, VIOLETA, VERDE))


def m_cristal(M, Q, r, h, a):
    for x, z, w, k, c in ((0, 0, 0.24, 0.56, 0xF7A8D8), (-0.3, 0.05, 0.16, 0.34, 0xC8A0FF), (0.28, 0.05, 0.18, 0.38, 0xFFC8A0), (0.54, 0, 0.12, 0.24, 0x9FE0FF)):
        p = Q(x, 0.05, z)
        M.torno(p[0], p[2], [(r * w * 0.7, p[1], mezcla(c, 0x603060, 0.3)), (r * w, p[1] + r * k * 0.55, c), (0.01, p[1] + r * k, 0xFFFFFF)], c, 5, 0.0)
    caja(M, Q, a, 0, 0, 0, 1.2, 0.05, 0.4, 0x50607A, r)


def m_mapa(M, Q, r, h, a):
    q = lambda x, y: Q(x, y, -0.36)
    M.cara([q(-0.62, 0.3), q(0.62, 0.3), q(0.62, 0.98), q(-0.62, 0.98)], 0x18B8D8, 0.0)
    q = lambda x, y: Q(x, y, -0.33)
    M.cara([q(-0.5, 0.45), q(-0.1, 0.4), q(0.0, 0.7), q(-0.3, 0.88)], 0x6FE08A, 0.0)
    M.cara([q(0.1, 0.5), q(0.5, 0.42), q(0.46, 0.8), q(0.2, 0.86)], 0xFFD060, 0.0)
    caja(M, Q, a, 0, 0, 0.05, 0.9, 0.18, 0.2, 0x506080, r)
    for x in (-0.3, 0.3):
        M.gente(Q(x, 0, 0.32), 0, r * 0.42, 0x14243A)


def m_brazo(M, Q, r, h, a):
    M.tubo([Q(0.3, 0, 0), Q(0.42, 0.62, 0), Q(0.05, 0.9, 0.05), Q(-0.22, 0.52, 0.1)], [r * 0.09, r * 0.07, r * 0.05], ORO, 5, 6, 0.0)
    M.bola(Q(-0.22, 0.48, 0.1), r * 0.07, 0x506080, 0xDCE6F2, 5, 3, 0.0)
    caja(M, Q, a, -0.25, 0, 0.08, 0.5, 0.18, 0.28, 0x7A88A0, r)
    M.gente(Q(0.6, 0, 0.2), 0, r * 0.4, 0x14243A)


def m_holo(M, Q, r, h, a):
    p = Q(0, 0, 0.1)
    M.torno(p[0], p[2], [(r * 0.12, p[1], 0x506080), (r * 0.42, p[1] + r * 0.18, 0xD8A060), (r * 0.3, p[1] + r * 0.2, 0x9FE8FF), (0.01, p[1] + r * 0.21, 0xFFFFFF)], ORO, 10, 0.0)
    M.bola(p + UP * r * 0.44, (r * 0.2, r * 0.13, r * 0.2), 0x6A8CFF, 0xE0F0FF, 7, 3, 0.0)
    for x in (-0.6, 0.6):
        M.gente(Q(x, 0, 0.1), 0, r * 0.4, 0x14243A)


def m_micro(M, Q, r, h, a):
    caja(M, Q, a, 0, 0, 0, 1.0, 0.16, 0.3, 0x7A88A0, r)
    M.tubo([Q(-0.4, 0.24, 0), Q(-0.18, 0.4, 0), Q(-0.2, 0.7, 0), Q(-0.42, 0.86, 0)], [r * 0.06], 0xF4F8FF, 5, 5, 0.0)
    M.tubo([Q(-0.5, 0.95, 0), Q(-0.42, 0.45, 0)], [r * 0.07, r * 0.05], 0xDCE6F2, 6, 1, 0.0)
    M.cara([Q(0.05, 0.4, -0.2), Q(0.55, 0.4, -0.2), Q(0.55, 0.9, -0.2), Q(0.05, 0.9, -0.2)], 0x38C8F0, 0.0)
    M.gente(Q(0.2, 0, 0.32), 0, r * 0.42, 0x14243A)


def m_pintura(M, Q, r, h, a):
    for x, t in ((-0.35, (0xFF8FC0, 0x6FC8FF)), (0.32, (0xFFD070, 0xB58CFF))):
        M.cara([Q(x - 0.2, 0.25, 0), Q(x + 0.2, 0.25, 0.06), Q(x + 0.2, 0.8, 0), Q(x - 0.2, 0.8, -0.04)], 0xFFF8EA, 0.0)
        M.cara([Q(x - 0.15, 0.33, 0.06), Q(x + 0.15, 0.33, 0.1), Q(x + 0.1, 0.62, 0.05)], t[0], 0.0)
        M.cara([Q(x - 0.15, 0.55, 0.05), Q(x + 0.15, 0.45, 0.1), Q(x, 0.74, 0.05)], t[1], 0.0)
        M.tubo([Q(x, 0, 0.12), Q(x, 0.95, -0.04)], [r * 0.03], 0x8A5030, 3, 1, 0.0)
    M.gente(Q(0, 0, 0.25), 0, r * 0.42, 0x4A2030)


def m_jardin(M, Q, r, h, a):
    for i, (x, z) in enumerate(((-0.55, 0), (-0.25, -0.3), (0.55, 0.05), (0.28, -0.3))):
        M.mata(Q(x, 0.05, z), r * 0.2, PLANTA if i % 2 else FLOR, 2)
    p = Q(0, 0, 0)
    M.torno(p[0], p[2], [(r * 0.05, p[1], 0xFFE0F0), (r * 0.05, p[1] + r * 0.4, 0xFFE0F0), (r * 0.27, p[1] + r * 0.4, 0xFF8FD0), (r * 0.17, p[1] + r * 0.55, 0xFFB8E8), (0.01, p[1] + r * 0.6, 0xFFFFFF)], ROSA, 8, 0.0)


MUEBLES = {"cama": m_cama, "mesa": m_mesa, "libros": m_libros, "huerto": m_huerto, "bano": m_bano, "taller": m_taller, "tubos": m_tubos, "flora": m_flora, "cristal": m_cristal, "mapa": m_mapa, "brazo": m_brazo, "holo": m_holo, "micro": m_micro, "pintura": m_pintura, "jardin": m_jardin}


def pompa(M, c, r, tonos=PLANTA, n=4, carne=(CARNE, CARNE2)):
    """A small bubble with a garden in it."""
    c = V(*c)
    M.torno(c[0], c[2], [(0.01, c[1] - r, carne[1]), (r * 0.62, c[1] - r * 0.8, carne[1]), (r * 0.98, c[1] - r * 0.25, mezcla(carne[0], HUESO, 0.4)), (r * 1.05, c[1] - r * 0.12, HUESO2), (r * 0.9, c[1] - r * 0.1, 0xD8B878), (0.01, c[1] - r * 0.05, 0xF0D898)], HUESO, 10, 0.3)
    M.mata(c, r * 0.6, tonos, n)
    M.vidrio.bola(c, r, NACAR[0], 0xFFFFFF, 10, 5, 0.0)
    for g in (0, 60, 120):
        e = dirs(g + 15)[0]
        M.tubo([c + e * math.cos(q) * r * 1.01 + UP * math.sin(q) * r * 1.01 for q in np.linspace(0, math.pi, 7)], [r * 0.035], 0xEAD8F6, 3, 6, 0.2)


def arbol(M, p, alto, ancho, giro=0.0, fz=0.6, flores=(FLOR, FLOR, [0x5FD0F0, 0xA8F0FF]), n=9, copas=15):
    """The tree of light with its canopy of coral: pink and blue."""
    p = V(*p)
    M.arbol_luz(p, alto, ancho, n, giro, fz=fz)
    for i in range(copas):
        a, k = i * 137.5 + giro, math.sqrt((i + 0.6) / copas)
        copa(M, p + dirs(a)[0] * V(1, 1, fz) * ancho * 0.95 * k + UP * alto * (1.08 - 0.36 * k * k + 0.05 * (i % 2)), alto * 0.1, flores[i % len(flores)])


def copa(M, p, r, tonos):
    """A clump of flowering coral."""
    for k, (x, y, z) in enumerate(((0, 0, 0), (0.85, -0.25, 0.3), (-0.8, -0.2, 0.35))):
        w = r * (1 if k == 0 else 0.68)
        M.bola(p + V(x, y, z) * r, (w * 1.05, w * 0.85, w), mezcla(tonos[0], 0x7A2A80, 0.25), mezcla(tonos[k % 2], 0xFFFFFF, 0.25), 6, 4, 0.0)
    M.mata(p + UP * r * 0.35 + V(0, 0, r * 0.4), r * 1.1, tonos, 2)


def puerta(M, c, r, a=0):
    """A lit gate: rings of light one within another, towards a bright end."""
    camara(M, c, r, a, None, 0xFFCF80, h=r * 0.9, nu=8, luces=0.2)
    d, l = dirs(a)
    aro = lambda k, z, n=13: [V(*c) + (l * math.sin(q) * k + UP * math.cos(q) * k * 0.88) * r + d * z * r for q in np.linspace(0, TAU, n)]
    for k, z, w, t in ((0.62, 0.3, 0.09, ORO), (0.48, 0.02, 0.07, LUZ), (0.36, -0.24, 0.06, ORO)):
        M.tubo(aro(k, z), [r * w], t, 4, 12, 0.0)
    M.cara(aro(0.33, -0.3)[:-1], 0xFFFBE0, 0.0)


def tejido(M, c, R, nu, nv, frente, marco=0.3, hueso=HUESO, lleno=0.35):
    """The porous web of bone that holds the rooms together: an egg of cells, most of them open to the water, none within `frente`
    degrees of its front."""
    c = V(*c)

    def S(u, v):
        th = (v - 0.5) * math.pi * 0.94
        return c + V(math.sin(u * TAU) * math.cos(th) * R[0], math.sin(th) * R[1], math.cos(u * TAU) * math.cos(th) * R[2])

    M.celdas(S, nu, nv, M.carne(0.4), hueso, marco, 0.8, 0.5, abre=lambda u, v: (int(u * 91) + int(v * 37)) % 10 >= lleno * 10, salta=lambda u, v: min(u, 1 - u) * 360 < frente and 0.1 < v < 0.94, sombra=0.5)
    return S


def mastil(M, y, z, alto, x=9.0):
    """What carries the shield: two bone horns with golden balls, where the cloths are tied."""
    for s in (-1, 1):
        M.tubo([(s * x * 0.7, y, z - 3), (s * x * 1.05, y + alto * 0.6, z - 1), (s * x, y + alto, z)], [1.7, 1.1, 0.8], HUESO, 5, 5, 0.3)
        M.bola((s * x, y + alto + 0.8, z), 1.5, ORO, LUZ, 7, 4, 0.0)


# ── The buildings ─────────────────────────────────────────────────────────────────────────────────────────────────────
def residencias():
    """The Residence (plate v02): the common bubble with its tree in the middle, and at both sides, joined by glass necks with golden
    collars, the homes one over another: bedroom, sitting room, kitchen, workshop, library, garden, study and bath; its door below."""
    M = Abismo(45)
    Y = 50.0
    Q, _ = camara(M, (0, Y, 0), 21, 0, None, AMBAR, h=26, f=19, ph0=66, nu=14, nv=4, suelo=-0.56, g=1.7, luces=0.16, pared=(0x3A3A78, 0x2E5A8A, 0x3A6A9A, 0x5A5AA8))
    p = Q(0, 0, 0.05)
    with M.adorno(p, 33, 20):
        arbol(M, p, 33, 18, 10, 0.55)
    for s, y0, y1 in ((-1, 0.12, 0.5), (1, 0.5, 0.3)):  # the ramp that climbs round the tree
        g = np.linspace(8, 84, 9)
        F = [[Q(s * math.sin(rad(a)) * k, y0 + (y1 - y0) * i / 8, 0.62 * math.cos(rad(a)) * k - 0.02) for i, a in enumerate(g)] for k in (0.68, 0.9)]
        M.malla([F[0], F[1], [q - UP * 1.1 for q in F[1]]], np.array([lin(0xFFDFA0), lin(HUESO2), lin(HUESO)]), 0.0, False)
        M.tubo([q + UP * 2 for q in F[1]], [0.25], ORO, 3, 8, 0.0)
    for x, z, c in ((-0.4, 0.42, 0x6A7CC8), (0.34, 0.44, 0x7C6AB8)):  # its sofas
        M.caja(Q(x, 0, z), (6, 1.8, 2.6), c, 0, 0.0)
        M.caja(Q(x, 0, z - 0.09), (6, 3.4, 0.9), c, 0, 0.0)
    for x, z in ((-0.12, 0.5), (0.1, 0.5), (0.62, 0.3)):
        M.gente(Q(x, 0, z), 0, 3.6, 0x3A1830)
    for i, x in enumerate((-0.72, -0.56, 0.52, 0.74)):
        M.mata(Q(x, 0.02, 0.3), 2.4, PLANTA if i % 2 else FLOR, 3)
    # The homes, four at each side.
    TEMAS = {-1: ("cama", "mesa", "libros", "taller"), 1: ("libros", "huerto", "mesa", "bano")}
    for s in (-1, 1):
        for i, (x, y, z, r) in enumerate(((27.5, 71.5, -1, 9.6), (32, 57.5, 1, 10.4), (32, 43, 1, 10.4), (26, 29.5, 2, 9.8))):
            t = TEMAS[s][i]
            tono = {"huerto": 0xB8E890, "bano": 0xA8DCF8}.get(t, (AMBAR, 0xFFC070)[i % 2])
            camara(M, (s * x, y, z), r, s * 14, t, tono, coral=1)
            o = Y + (y - Y) * 0.8
            M.cuello(V(s * (x - r * 0.9), y - 0.5, z - 1), V(s * 21.5 * math.sqrt(1 - ((o - Y) / 26) ** 2), o, -1), 2.3)
    puerta(M, (0, 20.5, 5), 8.4)
    for s in (-1, 1):
        M.cuello(V(s * 7, 21, 4.5), V(s * 18, 27, 3), 2.0)
    # Behind: more homes and the gardens in their bubbles, within the web of bone.
    tejido(M, (0, Y - 1, -10), (31, 32, 15), 16, 6, 88, lleno=0.45)
    for s in (-1, 1):
        for x, y, z, r, a, t in ((19, 64, -21, 9.4, 150, "libros"), (23, 45, -21, 10, 142, "mesa"), (12, 28.5, -19, 8.4, 160, "cama")):
            camara(M, (s * x, y, z), r, s * a, t, (AMBAR, 0xFFC070)[y > 50], nu=8)
        for x, y, z, r in ((38, 66.5, -6, 4.2), (40, 50, -6, 4.6), (36, 35, -6, 4.2), (19, 80, -4, 4.4), (17, 21, -3, 4.0)):
            pompa(M, (s * x, y, z), r, (FLOR, PLANTA)[int(y) % 2])
    camara(M, (0, 53, -28.5), 10, 180, "mesa", AMBAR)
    for i in range(9):
        a = i * 40
        M.zarcillo(V(math.sin(rad(a)) * 17, 17.5 + 4 * abs(math.sin(rad(a))), math.cos(rad(a)) * 8 - 2), 9, *dirs(a), 0.45)
    blason(M, (0, 84.5, 13), 8.6, hogar)
    mastil(M, 73, 11, 14)
    for s in (-1, 1):
        M.gallardete([(s * 9.5, 87.5, 11), (s * 18, 92, 9), (s * 27, 85, 8), (s * 34, 88, 7), (s * 41, 80, 6)], 8.5)
    M.suben(22, 15, 36)
    return M


def ciencias():
    """The Science Centre (plate v02): a flower of laboratories round the observatory, whose tree of light stands among consoles before
    the open water; a mantle of coral over it all, and a little squid of fire that goes round."""
    M = Abismo(46)
    Y = 49.0
    LAB = 0x8FB4D8
    sala = (0x24344E, 0x34527A, 0x3E6E94, 0x7FB4D0)
    noche = (0x20305A, 0x16466E, 0x1C6A94, 0x3A8CB8)
    Q, _ = camara(M, (0, Y, 0), 25, 0, None, 0x7FB8E0, h=23, f=23, ph0=62, nu=16, nv=4, suelo=-0.5, g=1.8, luces=0.12, pared=noche, solado=0x5A86B0)
    with M.adorno(Q(0, 0.06, 0.02), 26, 20):
        arbol(M, Q(0, 0.06, 0.02), 26, 19, 10, 0.6, (FLOR, FLOR, [0xFFB0E0, 0xF070C8]))
    q = Q(0, 0, 0.02)
    M.torno(q[0], q[2], [(8, q[1], 0x506A90), (8, q[1] + 1.8, 0xDCE6F2), (6.6, q[1] + 1.8, ROSA), (0.01, q[1] + 2.4, FLOR[1])], LAB, 16, 0.0)
    g = np.linspace(-80, 80, 15)  # the gallery with its screens
    F = [[Q(math.sin(rad(a)) * k, 0.42, 0.55 * math.cos(rad(a)) * k - 0.42) for a in g] for k in (0.6, 0.86)]
    M.malla([F[0], F[1], [p - UP * 1.2 for p in F[1]]], np.array([lin(0x9FC8E8), lin(0xDCE6F2), lin(0xD8A050)]), 0.0, False)
    M.tubo([p + UP * 2.2 for p in F[1]], [0.3], ORO, 3, 14, 0.0)
    for x in (-0.62, -0.42, 0.42, 0.62):  # the consoles
        p = Q(x, 0, 0.32)
        M.caja(p, (4.2, 2.2, 1.6), 0x506A90, 0, 0.0)
        M.cara([p + V(-1.9, 2.4, 0), p + V(1.9, 2.4, 0), p + V(1.9, 5, -0.8), p + V(-1.9, 5, -0.8)], CIAN, 0.0)
        M.gente(p + V(0, 0, 2.2), 0, 3.6, 0x14243A)
    calamar(M, Q(0.44, 1.0, 0.45), 2.6)
    # The laboratories: three rings, each looking outwards.
    ANILLOS = (
        (32, 26, 9.6, ((-34, "holo"), (34, "tubos"), (0, "puerta"), (-78, "mapa"), (78, "brazo"), (122, "cristal"), (-122, "micro"), (180, "tubos"))),
        (49, 31.5, 9.4, ((-66, "micro"), (66, "cristal"), (-108, "mapa"), (108, "flora"), (150, "brazo"), (-150, "holo"))),
        (64.5, 24.5, 8.8, ((-70, "tubos"), (70, "flora"), (-118, "cristal"), (118, "micro"), (180, "mapa"))),
    )
    for y, R, r, salas in ANILLOS:
        for a, t in salas:
            d, l = dirs(a)
            mira = a * 0.55 if abs(a) < 80 else a
            c = d * R + UP * y
            if t == "puerta":
                puerta(M, c - UP * 3, r * 0.8)
                continue
            camara(M, c, r, mira, t, 0xFFCF80 if t == "holo" else LAB, nu=8, luces=0.2, coral=2, pared=None if t == "holo" else sala, solado=None if t == "holo" else 0x6A8CB0)
            if abs(a) < 80:
                M.cuello(c - d * r * 0.75, d * 17 + UP * (Y + (y - Y) * 0.75), 2.2)
    tejido(M, (0, Y - 2, -2), (28.5, 27, 26), 16, 6, 56, lleno=0.5)
    for s in (-1, 1):  # the saucers of its sides, with their instruments
        for x, y, z, r in ((39.0, 41, 5, 4.4), (38.0, 57.5, -1, 4.0)):
            M.sala((s * x, y, z), r, r * 0.75, (CIAN, AMBAR)[y > 50], "vacio", 5, 0)
            M.tubo([(s * x, y + r * 0.7, z), (s * x, y + r * 1.7, z)], [0.3, 0.2], HUESO2, 3, 1, 0.2)
            M.bola((s * x, y + r * 1.8, z), 0.8, CIAN, 0xFFFFFF, 5, 3, 0.0)
    for i in range(26):  # its mantle of coral
        a, h = 70 + azar(i, 3) * 220, 0.35 + 0.95 * azar(i, 5)
        p = V(math.sin(rad(a)) * 26 * math.cos(h), Y + 23.5 * math.sin(h), math.cos(rad(a)) * 24 * math.cos(h))
        M.coralito(p, 5.2, (0xF070C8, 0xB878F0, 0x5FC0F0, 0xFF8FA8)[i % 4], uni(p - V(0, Y, 0)))
    M.quilla((0, 27, 0), 18, 9, 8, 12, 12)
    blason(M, (0, 80.5, 14), 8.6, atomo)
    mastil(M, 68, 12, 14.5)
    for s in (-1, 1):
        M.gallardete([(s * 9.5, 83.5, 12), (s * 18, 88, 10), (s * 26, 81, 8), (s * 33, 84, 7), (s * 40, 76, 6)], 8.5)
    M.suben(22, 17, 36)
    return M


def calamar(M, c, r):
    """The little squid of fire of the Science Centre."""
    c = V(*c)
    M.bola(c + UP * r * 0.7, (r * 0.62, r * 1.1, r * 0.55), 0xFF9A30, 0xF0D0FF, 8, 5, 0.0)
    M.bola(c, r * 0.5, 0xFF7A12, LUZ, 7, 4, 0.0)
    for i in range(7):
        d, l = dirs(i * 360 / 7 + 10)
        M.tubo([c + d * r * 0.3, c + d * r * 0.9 - UP * r * 0.8, c + d * r * 0.7 - UP * r * 1.7 + l * r * 0.3, c + d * r * 1.3 - UP * r * 2.3], [r * 0.12, r * 0.08, r * 0.04], ORO, 3, 5, 0.0, LUZ)


def medusa(M, c, r):
    """The jellyfish of fire that lights the stage of the Living-together Centre."""
    c = V(*c)
    M.torno(c[0], c[2], [(r, c[1], 0xFF9A40), (r * 0.94, c[1] + r * 0.4, 0xFFB868), (r * 0.6, c[1] + r * 0.78, 0xE8C0F0), (0.01, c[1] + r * 0.92, 0xFFFFFF)], ORO, 12, 0.0)
    M.bola(c + UP * r * 0.1, r * 0.4, 0xFF7A12, LUZ, 7, 4, 0.0)
    for i in range(9):
        d, l = dirs(i * 40)
        M.tubo([c + d * r * 0.85, c + d * r * 0.7 - UP * r * 0.9 + l * r * 0.16, c + d * r * 0.95 - UP * r * (1.7 + 0.5 * (i % 2))], [r * 0.07, r * 0.05, r * 0.02], ORO, 3, 4, 0.0, LUZ)


def convivencia():
    """The Living-together Centre (plate v02): the amphitheatre in its great open bubble, and from its shoulder a ribbon of fifteen bubbles,
    each smaller than the last, that rises behind and comes down round an eye of open water, as a spiral."""
    M = Abismo(47)
    C = V(-13, 41, 11)
    Q, E = camara(M, C, 25, -4, None, 0xFFB860, h=22, f=21, ph0=68, nu=16, nv=4, suelo=-0.5, g=1.9, luces=0.14, pared=(0x5A3A78, 0x6A4A98, 0x4A6AA8, 0x7A6AC0))
    # The stage, the seats round it, and the tree that bends over it.
    p = Q(0, 0, -0.05)
    M.torno(p[0], p[2], [(10.5, p[1], HUESO), (10.5, p[1] + 1.2, ORO), (9.2, p[1] + 1.3, HUESO2), (9.2, p[1] + 2.4, ORO), (8, p[1] + 2.5, 0xFFE0A0), (0.01, p[1] + 2.6, 0xFFFBE0)], ORO, 22, 0.0)
    for k, y in ((0.62, 0.03), (0.76, 0.1), (0.9, 0.17)):
        for s in (-1, 1):
            g = np.linspace(18, 74, 7)
            f0 = [Q(s * math.sin(rad(a)) * k, 0, math.cos(rad(a)) * k * 0.62 - 0.12) for a in g]
            f1 = [Q(s * math.sin(rad(a)) * k, y + 0.07, math.cos(rad(a)) * k * 0.62 - 0.12) for a in g]
            f2 = [Q(s * math.sin(rad(a)) * (k + 0.09), y + 0.07, math.cos(rad(a)) * (k + 0.09) * 0.62 - 0.12) for a in g]
            M.malla([f0, f1, f2], np.array([lin(0x4A3A88), lin(0x8A7AE0), lin(0x6A5AC0)]), 0.0, False)
            for i in (1, 3, 5):
                M.gente(f1[i], 180, 3.0, (0x4A2030, 0x22405A, 0x5A3A1A)[i // 2])
    M.tubo([Q(-0.42, 0, -0.3), Q(-0.46, 0.4, -0.3), Q(-0.2, 0.85, -0.25), Q(0.3, 1.12, -0.2), Q(0.62, 1.02, -0.15)], [2.6, 1.7, 1.4, 0.9, 0.3], ORO, 6, 12, 0.0, LUZ)
    for q0, q1 in (((-0.36, 0.7), (-0.72, 0.9)), ((-0.2, 0.85), (-0.3, 1.25)), ((0.05, 1.02), (0.1, 1.36)), ((0.3, 1.1), (0.5, 1.28)), ((-0.42, 0.5), (-0.76, 0.6))):
        M.tubo([Q(*q0, -0.26), Q((q0[0] + q1[0]) / 2, q1[1] - 0.06, -0.24), Q(*q1, -0.2)], [0.9, 0.6, 0.25], ORO, 4, 4, 0.0, LUZ)
    for i, (x, y) in enumerate(((-0.74, 0.92), (-0.55, 1.06), (-0.32, 1.28), (-0.1, 1.2), (0.1, 1.36), (0.3, 1.22), (0.5, 1.26), (0.64, 1.0), (-0.8, 0.62), (0.76, 0.8), (-0.62, 0.78))):
        copa(M, Q(x, y, -0.16), 3.0, (FLOR, FLOR, [0x5FD0F0, 0xA8F0FF], PLANTA)[i % 4])
    for i, (x, z) in enumerate(((-0.62, -0.1), (0.5, -0.3), (0.68, -0.12), (-0.2, -0.45), (0.2, -0.5))):
        M.coralito(Q(x, 0, z), 4.6, (0xF070C8, 0xFF8FA8, 0x5FC0F0)[i % 3])
    M.gente(p + V(-3, 2.6, 2), 0, 4.4, 0x7A1A55, "corre")
    M.gente(p + V(3, 2.6, 2), 0, 4.4, 0x1A4A7A)
    medusa(M, Q(0.06, 0.82, 0.12), 3.8)
    # The ribbon: (angle round the eye of water, its height), and the rooms on it.
    O = V(3, 0, -5)
    ang = lambda k: -112 - 232 * k  # by the left and the back to the right and the front
    alto = lambda k: 45 + 19 * math.sin(math.pi * min(1, k * 1.25) ** 0.9) - 13 * k**2
    ejes = lambda k: O + dirs(ang(k))[0] * (31 + 1.5 * math.sin(k * 3)) + UP * alto(k)
    TEMAS = ("jardin", "pintura", "mesa", "taller", "libros", "huerto", "jardin", "holo", "mesa", "pintura", "libros", "huerto", "jardin")
    radio = lambda k: 9.4 - 5.6 * k
    M.manga([ejes(k) - UP * radio(k) * 0.62 for k in np.linspace(0, 1, 9)], [6.4, 5.8, 5.0, 4.2, 3.2, 2.2], 8, 16, M.carne(0.55), 0.7, marco=0.24, alza=0.5, hondo=0.35, lados=6, sombra=0.4)
    k, i = 0.0, 0
    while k <= 1.0 and i < 15:
        r = radio(k)
        p = ejes(k)
        a = ang(k)
        if math.cos(rad(a)) < -0.2:  # those behind look to the eye of water, and so to who comes
            a += 180
        if i < 11:
            camara(M, p, r, a, TEMAS[i], (AMBAR, 0xFFC878, 0xFFA868)[i % 3] if TEMAS[i] not in ("huerto", "jardin") else 0xC8E8A0, h=r * 0.8, nu=8, luces=0.35, coral=1 if i % 2 else 0)
            # the lit window it has to the eye too, and its dome of glass
            M.tubo([p + dirs(a)[0] * -r * 0.6 + (dirs(a)[1] * math.sin(q) * r * 0.55 + UP * math.cos(q) * r * 0.42) for q in np.linspace(0, TAU, 11)], [r * 0.08], LUZ, 3, 10, 0.0)
        else:
            pompa(M, p, r * 0.95, (PLANTA, FLOR)[i % 2])
        M.zarcillo(p - UP * r * 1.05, 5 + r * 0.6, *dirs(a), r * 0.05)
        k += r * 1.62 / 31 / rad(232)
        i += 1
    M.zarcillo(ejes(1.0) - UP * 2, 7, *dirs(20), 0.4)
    # Under the amphitheatre: the star of its belly, its ribs and its tendrils.
    M.quilla(C - UP * 13, 19, 9, 8, 12, 12, fz=0.85)
    for i in range(7):
        a = 60 + i * 40
        q = E(rad(-80 + i * 27), rad(112))
        M.coralito(q, 4.4, (0xF070C8, 0xB878F0, 0x5FC0F0)[i % 3], uni(q - C))
    b = C + V(0, 31.5, 9)
    blason(M, b, 9.0, espiral)
    for s in (-1, 1):
        o = V(b[0] + s * 10, b[1] + 3, b[2] - 2)
        M.tubo([o - V(s * 2, 17, 6), o - V(s * -0.6, 7, 3), o], [1.8, 1.2, 0.8], HUESO, 5, 5, 0.3)
        M.bola(o + UP, 1.5, ORO, LUZ, 7, 4, 0.0)
    y = b[1] + 3
    M.gallardete([(b[0] - 10, y, 17), (b[0] - 16, y + 4, 15), (b[0] - 21, y - 2, 14), (b[0] - 25, y - 6, 13)], 8)
    M.gallardete([(b[0] + 10, y, 17), (b[0] + 19, y + 5, 14), (b[0] + 29, y - 2, 12), (b[0] + 37, y + 1, 10), (b[0] + 45, y - 7, 8)], 8.5)
    M.suben(22, 17, 36)
    return M


GRIS, GRIS2, GRIS3 = 0xC4B4AA, 0xE6DACE, 0x7E6E70
CASCO = (0x9A8C98, 0x5E5468)
MUSGO = [0x6FC850, 0xA8E070, 0x3F9A6A]


def pano(M, ps, ancho, dibujo=None, dz=0.0):
    """A long cloth of its side, down a line of points, with its golden hem; ends in a point."""
    P = curva(ps, 14)
    F, col = [], []
    for i, p in enumerate(P):
        k = i / 14
        w = ancho / 2 * (1 if k < 0.72 else 1 - 0.92 * (k - 0.72) / 0.28)
        l = uni(V(1, 0, dz + 0.5 * math.sin(k * 7)))
        F.append([p - l * w, p - l * w * 0.33, p + l * w * 0.33, p + l * w])
        u = 0.5 + 0.5 * math.sin(k * 11)
        col.append([mezcla(0xFFFFFF, 0xA8C8C0, 0.3 * u), lin(0xFFFFFF), mezcla(0xFFFFFF, 0xB8D0C8, 0.4 * (1 - u)), lin(0xFFFFFF)])
    M.tela.malla(F, np.array(col), 0.15, False)
    F = np.array(F)
    for j in (0, 3):
        M.tubo(F[:, j], [ancho * 0.035], ORO, 3, 14, 0.0)
    if dibujo:
        for cara in (1, -1):
            m = P[5] + V(0, 0, cara * 1.6)
            dibujo(lambda qs, t, z=0.05: M.cara([m + V(x * ancho * 0.4 * cara, y * ancho * 0.4, z * 3 * cara) for x, y in qs], t, 0.0))


def taller():
    """The Biofabrication Workshop (plate v01): a spindle of workshops one over another, a sealed ring of panes round each floor, its bones
    woven round it as a warp; and in its middle, the great glass belly where the ray weaves the thread of light."""
    M = Abismo(48)
    Rk = ([12, 20, 28, 38, 48, 59, 70, 80, 89, 97, 104], [0.8, 6.5, 12, 17, 21, 26, 21, 17.5, 14.5, 11, 7.5])
    R = lambda y: float(np.interp(y, *Rk))
    # The floors: slab, lit ring of panes, its own roof of pearl.
    PISOS = [(24, 6.5), (32.5, 7), (41, 7), (71, 7), (79.5, 6.8), (88, 6.4), (96, 5.6)]
    TON = (AMBAR, 0xFFC070, 0xFFB050, 0xBFE8D8, 0xFFC878, AMBAR, 0xBFF0E0)
    for i, (y, alto) in enumerate(PISOS):
        r = R(y + alto / 2)
        t = TON[i]
        M.torno(0, 0, [(r * 0.55, y - 1.6, GRIS3), (r * 0.98, y - 0.6, GRIS), (r * 1.04, y + 0.1, GRIS2), (r * 0.98, y + 0.4, ORO), (r * 0.5, y + 0.4, mezcla(t, 0xFFFFFF, 0.5))], GRIS, 24, 0.3)
        M.torno(0, 0, [(r * 0.5, y + 0.4, LUZ), (r * 0.47, y + alto * 0.68, t), (r * 0.9, y + alto * 0.72, mezcla(t, 0x7A4020, 0.35))], t, 14, 0.0)
        M.torno(0, 0, [(r * 1.0, y + alto * 0.7, GRIS2), (r * 0.94, y + alto * 0.82, 0xB4B8E0), (r * 0.72, y + alto * 1.0, 0xDCE4F8), (r * 0.5, y + alto * 1.08, 0x9FD0D8)], NACAR[0], 24, 0.25)
        M.vidrio.torno(0, 0, [(r * 0.97, y + 0.4, 0xC8F0EC), (r * 0.97, y + alto * 0.7, 0xFFFFFF)], CIAN, 24, 0.0)
        for j in range(12):  # panes and people, and what is made there
            d, l = dirs(j * 30 + 15)
            M.palo(d * r * 0.985 + UP * (y + 0.3), alto * 0.42, 0.3, ORO, rad(j * 30 + 15))
            q = d * r * 0.76 + UP * (y + 0.4)
            if j % 3 == 0:
                M.gente(q, j * 30 + 15, 3.1, 0x3A3038)
            elif j % 3 == 1:
                M.torno(q[0], q[2], [(r * 0.075, q[1], 0x50606A), (r * 0.075, q[1] + 2.6, (CIAN, LILA, 0xF0E060, VERDE)[(i + j) % 4]), (0.01, q[1] + 3, 0xFFFFFF)], CIAN, 6, 0.0)
            else:
                M.caja(q, (3, 1.4, 1.6), (0xE8D8F8, 0xB08060)[i % 2], rad(j * 30 + 15), 0.0)
        if i % 2:
            for j in range(5):
                M.mata(dirs(j * 72 + 40)[0] * r * 0.92 + UP * (y + alto * 0.95), 1.7, MUSGO, 2)
    # The belly: its floor, its dark warm wall at the back with its galleries, the loom and the ray.
    y0, y1 = 49.5, 69.5
    rv = lambda y: 26.5 * math.sqrt(max(0.05, 1 - ((y - 59.5) / 13.5) ** 2))
    M.torno(0, 0, [(12, y0 - 2, GRIS3), (rv(y0) + 0.8, y0 - 0.8, GRIS), (rv(y0) + 1, y0 + 0.3, ORO), (0.01, y0 + 0.3, 0xFFE8B0)], GRIS, 26, 0.2)
    M.torno(0, 0, [(rv(y1) + 1, y1 - 0.2, GRIS2), (rv(y1), y1 + 0.8, 0xC8CCE8), (12, y1 + 2, 0xDCE4F8)], GRIS, 26, 0.2)
    M.torno(0, 0, [(rv(y) * 0.88, y, c) for y, c in ((y0, 0xD88A40), (55, 0x8A5038), (61, 0x5A4048), (66, 0x8A5A40), (y1, 0xFFC870))], ORO, 20, 0.0, rad(70), rad(220))
    for y in (55.5, 62.5):
        r = rv(y)
        M.torno(0, 0, [(r * 0.68, y, 0xFFD890), (r * 0.88, y, HUESO2), (r * 0.68, y - 0.8, GRIS3)], ORO, 18, 0.0, rad(72), rad(216))
        for j in range(6):
            d, _ = dirs(95 + j * 34)
            M.gente(d * r * 0.72 + UP * y, 0, 2.8, 0x3A2A30)
    M.vidrio.torno(0, 0, [(rv(y), y, c) for y, c in ((y0, 0xBFF0E8), (54, 0xE8FFFF), (59.5, 0xFFFFFF), (65, 0xE0F0FF), (y1, 0xC8E8F0))], CIAN, 26, 0.0)
    for a in range(-60, 301, 24):
        if a < 290:
            M.tubo([dirs(a)[0] * (rv(y) + 0.1) + UP * y for y in (y0, 54, 59.5, 65, y1)], [0.34], ORO, 3, 8, 0.0)
    telar = V(9, y0 + 0.4, 10)
    M.torno(telar[0], telar[2], [(6.4, telar[1], 0xB08050), (6.4, telar[1] + 2.4, ORO), (5.8, telar[1] + 2.4, 0xE8D0FF), (0.01, telar[1] + 2.8, 0xC8A8FF)], ORO, 16, 0.0)
    alto = V(12, 66.5, 5)
    for j in range(9):
        d, _ = dirs(j * 40)
        M.tubo([telar + d * 5.8 + UP * 2.4, telar + d * 3 + UP * 9, alto], [0.16, 0.14], LUZ, 3, 5, 0.0, ORO)
    raya(M, V(-6, 60, 11), 11.5, alto)
    for x, z in ((-14, 14), (-8, 19), (-16, 9), (17, 13)):
        M.coralito((x, y0 + 0.4, z), 4.2, NARANJA2 if x < 0 else LILA)
    M.torno(0, 0, [(1.5, 20, LUZ), (1.5, y0, 0xBFFFF0)], LUZ, 8, 0.0)  # the thread of light, all the way up
    M.torno(0, -3, [(1.5, y0, 0xBFFFF0), (1.5, 104, LUZ)], LUZ, 8, 0.0)
    # The bones: ten, that part round each floor's eye and meet between floors; wide apart in front of the belly.
    n = 10
    for i in range(n):
        s = 1 if i % 2 else -1
        ps, ys = [], [13, 18, 24, 28, 32, 36.5, 41, 45, 49, 54, 59.5, 65, 70, 75, 79, 83.5, 88, 92, 96, 100, 104]
        for j, y in enumerate(ys):
            a0 = (i + 0.5) * 360 / n
            abre = 13 * math.cos((y - 27) / 8.6 * math.pi)
            if 47 < y < 72:
                abre = 13 if i in (0, n - 1) and False else -13
                if i in (0, n - 1):  # the two of the front, out of the ray's way
                    abre = 22 * (1 if i == 0 else -1) * s
            k = 1.05 if not 47 < y < 72 else 1.04
            r = (rv(y) if 49 < y < 70 else R(y)) * k + 0.8
            ps.append(dirs(a0 + s * abre)[0] * r + UP * y)
        M.tubo(ps, [1.0, 1.5, 1.7, 1.9, 1.7, 1.4, 0.9], GRIS2 if i % 2 else GRIS, 5, 44, 0.55)
        for j in (3, 7, 12, 15, 18):
            q = ps[j]
            d = uni(q * V(1, 0, 1))
            if (i + j) % 2 and not (i in (0, n - 1) and (47 < q[1] < 71 or q[1] > 88)):
                M.coralito(q, 5.0, (LILA, 0xC890F0, NARANJA2)[(i + j) // 2 % 3], d, 5)
    # Its back: the spine with its green lights.
    M.tubo([(0, y, -(rv(y) if 49 < y < 70 else R(y)) - 1.5) for y in (14, 28, 44, 59.5, 76, 92, 104)], [1.2, 2.2, 2.6, 2.0, 1.0], GRIS, 6, 24, 0.5)
    for y in range(24, 100, 9):
        M.bola((0, y, -(rv(y) if 49 < y < 70 else R(y)) - 3.6), (1.2, 2.8, 0.9), 0x18C898, 0xD0FFE8, 6, 4, 0.0)
    for a, y, r in ((92, 44, 4.6), (-92, 44, 4.6), (90, 75, 4.4), (-90, 75, 4.4), (150, 36, 4.2), (-150, 36, 4.2), (145, 84, 4.0), (-145, 84, 4.0), (128, 60, 4.4), (-128, 60, 4.4)):
        d, _ = dirs(a)
        o = d * ((rv(y) if 49 < y < 70 else R(y)) + r * 0.9) + UP * y
        pompa(M, o, r, MUSGO, carne=CASCO)
        M.tubo([o - d * r * 1.6 - UP * r, o - UP * r * 1.05, o + d * r * 0.9 - UP * r * 0.5], [0.9, 0.7, 0.3], GRIS, 4, 4, 0.5)
    # Its tip, and its crown with the shield.
    M.torno(0, 0, [(0.01, 11, ORO), (1.6, 13.5, LUZ), (3.4, 18, GRIS2), (5.5, 22, GRIS)], GRIS, 10, 0.4)
    M.torno(0, 0, [(7.6, 103, GRIS), (8, 104.5, GRIS2), (0.01, 105, 0xBFF0E0)], GRIS, 14, 0.3)
    blason(M, (0, 105.6, 0), 6.6, triquetra, DISCO, (0x25B8A0, 0x0A4A4A), 90, ORO, 0.95)  # and again on its top, to be read from above
    for i in range(7):
        d, _ = dirs(-90 - i * 30)
        M.tubo([d * 7 + UP * 102, d * 9.6 + UP * 107, d * 7.6 + UP * (112 + (i % 2) * 2)], [1.3, 0.8, 0.3], GRIS2, 5, 5, 0.3)
        M.bola(d * 7.6 + UP * (112.4 + (i % 2) * 2), 0.8, ORO, LUZ, 6, 3, 0.0)
    blason(M, (0, 101.5, 11), 9.4, triquetra, GOTA, (0x25B8A0, 0x0A4A4A), 18, GRIS2, 0.72)
    for s in (-1, 1):
        M.tubo([(s * 9, 90, 2), (s * 22, 95, 4), (s * 36, 92, 5)], [1.7, 1.1, 0.7], GRIS, 5, 7, 0.4)
        M.tubo([(s * 29, 91.8, 5), (s * 42, 91.8, 5)], [0.7], ORO, 5, 1, 0.1)
        for x in (29, 42):
            M.bola((s * x, 91.8, 5), 1.2, ORO, LUZ, 6, 3, 0.0)
        pano(M, [(s * 35.5, 91.5, 5.5), (s * 36.5, 76, 7), (s * 34.5, 60, 5.5), (s * 36.5, 45, 7), (s * 38.5, 30, 5)], 11, triquetra)
    M.suben(15, 11, 26)
    return M


def raya(M, c, r, hilo):
    """The weaver: a great ray of teal and mother-of-pearl whose threads go to the loom."""
    c = V(*c)
    d = uni(V(0.86, 0.12, 0.5))  # it swims to the right and to who looks
    l = uni(np.cross(UP, d))
    u = np.cross(d, l)
    P = lambda x, y, z: c + (d * x + l * y + u * z) * r
    for s in (-1, 1):  # its wings
        filas = []
        for k in np.linspace(0, 1, 6):
            w = 1 - k**1.6
            filas.append([P(0.55 * w - 0.35 * k, s * k * 0.95, 0.55 * k**1.4 + 0.02), P(0.1 - 0.32 * k, s * k * 0.95, 0.6 * k**1.4 + 0.16 * w), P(-0.55 * w - 0.6 * k, s * k * 0.95, 0.5 * k**1.4)])
        M.malla(filas, np.array([[mezcla(0x2FC8B8, 0xF7B8D8, k), mezcla(0x9FF8E8, 0xFFE0F0, k), mezcla(0x1E9AA8, 0xE8A8F0, k)] for k in np.linspace(0, 1, 6)]), 0.0, False)
        M.bola(P(0.72, s * 0.13, 0.1), r * 0.045, 0x101820, 0x304050, 5, 3, 0.0)
        M.tubo([P(0.3, s * 0.1, 0.12), P(0.1, s * 0.3, 0.4), P(-0.25, s * 0.35, 0.55)], [r * 0.05, r * 0.03, r * 0.01], 0x9FF8E8, 3, 4, 0.0)
    M.bola(P(0.5, 0, 0.06), (r * 0.36, r * 0.17, r * 0.26), 0x2FC8B8, 0xBFFFF0, 9, 5, 0.0)
    M.bola(P(0.05, 0, 0.04), (r * 0.42, r * 0.15, r * 0.3), 0xFFB868, 0x7FF0DC, 9, 5, 0.0)
    M.tubo([P(-0.4, 0, 0), P(-0.9, 0, 0.1), P(-1.25, 0, 0.42)], [r * 0.08, r * 0.045, r * 0.01], 0x6FE8D8, 4, 6, 0.0, 0xFFD8A0)
    for i in range(6):
        a = P(0.35 - 0.12 * i, 0.12 * (i % 3 - 1), -0.1)
        M.tubo([a, a - UP * r * 0.35 + d * r * (0.1 * i - 0.2), a - UP * r * (0.55 + 0.12 * (i % 2)) + d * r * (0.12 * i - 0.1)], [r * 0.022, r * 0.018, r * 0.008], ORO, 3, 4, 0.0, LUZ)
    for i in range(4):
        M.tubo([P(0.75, 0.05 * (i - 1.5), 0.0), (P(0.75, 0, 0) + hilo) / 2 + UP * (3 - i * 1.6), hilo], [0.14, 0.12], LUZ, 3, 6, 0.0, ORO)


def ingenieria():
    """The Engineering Centre (plate v01): three great ribs of bone that meet over an empty middle, where a frame hangs to be tried and the
    little engineer, an octopus, fits a piece; the ring of tests on its deck, and the rooms with their panes at the ribs' joints."""
    M = Abismo(49)
    PATAS = (-60, 60, 180)
    perfil = [(4, 90), (13, 86), (21, 75), (24.5, 60), (26, 45), (31, 32), (39, 22)]
    for a in PATAS:
        d, l = dirs(a)
        ps = [d * r + UP * y for r, y in perfil]
        M.manga(ps, [4.4, 4.8, 4.6, 4.2, 4.4, 5.4, 6.4], 8, 15, lambda u, v, k: (lin(GRIS3), mezcla(GRIS3, (0xB89AD0, 0xE8B070)[k > 0.6], 0.6)), 0.8, hueso=GRIS2, marco=0.34, alza=0.7, hondo=0.9, sombra=0.6, lados=7, abre=lambda u, v: (int(u * 53) + int(v * 41)) % 4 == 0)
        for s in (-1, 1):  # its ends, that hang free
            e = d * 39 + UP * 22
            M.tubo([e - UP * 1, e + l * s * 4.5 + d * 1.5 - UP * 5, e + l * s * 5.5 + d * 1 - UP * 10], [4.6, 2.8, 1.2], GRIS2, 6, 5, 0.6, GRIS)
            M.tubo([d * 25 + l * s * 1 + UP * 52, d * 30 + l * s * 5 + UP * 40, d * 36 + l * s * 6 + UP * 28], [1.0, 1.3, 1.0], GRIS2, 5, 6, 0.5)  # its flying struts
        for i in range(9):  # coral and moss down its back
            k = 0.12 + i * 0.085
            j = min(5, int(k * 6))
            q = V(0, 0, 0) + ps[j] * (1 - (k * 6 - j)) + ps[j + 1] * (k * 6 - j)
            n = uni(d + UP * 0.9)
            if i % 3 == 1:
                M.mata(q + n * 3.6 + l * 1.5, 3.0, MUSGO, 3)
            M.coralito(q + n * 3.6 - l * (2.2 if i % 2 else -2.0), 4.6, (0xF090D0, LILA, NARANJA2, 0xFF9FB0)[i % 4], n, 4)
        # The rooms at its joints: the great one at its foot, one in the middle, one high.
        for (r0, y, r, lado), t in zip(((37, 32.5, 9.0, 0), (30.5, 53, 7.6, 1), (22, 78, 5.4, -1)), (0xFFD8A0, 0xA8ECE4, 0xFFCF90)):
            o = d * r0 + l * lado * 3 + UP * y
            M.sala(o, r, r * 0.68, t, "gente", 7, a, orla=GRIS2, carne=CASCO)
            for g in (150, 210):
                M.mata(o + dirs(a + g)[0] * r * 0.74 + UP * 0.4, r * 0.2, MUSGO, 2)
            M.tubo([o - UP * r * 0.5 - d * r * 0.9, o - UP * r * 0.75], [2.2, 1.6], GRIS2, 5, 2, 0.5)
    # The deck: the three beams from foot to foot, and the round platform of tests.
    pies = [dirs(a)[0] * 31 + UP * 25 for a in PATAS]
    for i in range(3):
        p, q = pies[i], pies[(i + 1) % 3]
        m = (p + q) / 2 * V(0.86, 1, 0.86)
        M.puente(p, q, 4.2, 0, 0xD8C0A0, ORO, 9, lado=0)
        M.tubo([p - UP * 2, m - UP * 4, q - UP * 2], [2.4, 1.5, 2.4], GRIS2, 6, 8, 0.5, GRIS)
        M.puente(m * V(0.9, 1, 0.9), m * V(0, 1, 0) + uni(m * V(1, 0, 1)) * 11, 3, 0, 0xD8C0A0, ORO, 3)
        for k in (0.25, 0.42, 0.7):
            M.gente(p * (1 - k) + q * k + UP * 0.2, 0, 3.4, 0x20303A)
    M.torno(0, 0, [(0.01, 17, CIAN), (4, 18, GRIS3), (10.5, 22, GRIS), (12, 24.6, GRIS2), (11.4, 25.2, ORO), (10.8, 25.2, 0xC8B49C), (0.01, 25.2, 0xE0CDB4)], GRIS, 22, 0.3)
    for s in (-1, 1):  # its two claws and the blue film they stretch
        M.tubo([(s * 5.5, 25, 0), (s * 9.5, 30, 0), (s * 8.6, 37, 0), (s * 4.6, 40.5, 0)], [1.8, 1.5, 1.2, 0.7], GRIS2, 6, 8, 0.4)
        for y, x in ((29.5, 9.4), (36.5, 8.8)):
            M.bola((s * x, y, 0), 1.7, 0x50606A, 0xBFE0E8, 7, 4, 0.2)
    M.malla([[(x, 33 + s * (4.6 - 2.4 * math.cos(x / 7 * 1.3)), 1.2 * math.sin(x * 0.7)) for x in np.linspace(-7, 7, 9)] for s in (-1, 0, 1)], np.array([[mezcla(CIAN, VIOLETA, abs(i - 4) / 5) if s != 1 else mezcla(CIAN, 0xFFFFFF, 0.7) for i in range(9)] for s in range(3)]), 0.0, False)
    for i in range(4):
        M.gente(dirs(i * 90 + 45)[0] * 9.6 + UP * 25.2, 0, 3.4, 0x20303A)
    # The frame on trial, hung from the top by its jointed arms.
    c = V(2, 62, 0)
    m = 6
    alto = [c + dirs(i * 60)[0] * 3.4 + UP * 7 for i in range(m)]
    bajo = [c + dirs(i * 60 + 30)[0] * 12 - UP * 1.5 for i in range(m)]
    M.torno(c[0], c[2], [(3.8, 68.4, GRIS2), (3, 70.6, GRIS), (0.01, 71, LUZ)], GRIS2, 10, 0.3)
    for i in range(m):
        for q in (bajo[i], bajo[i - 1]):
            M.tubo([alto[i], (alto[i] + q) / 2 + uni(q - c) * 1.6, q], [1.3, 1.0, 1.3], GRIS2, 5, 4, 0.4)
        M.tubo([bajo[i], (bajo[i] + bajo[(i + 1) % m]) / 2 - UP * 1.4, bajo[(i + 1) % m]], [1.4, 0.9, 1.4], GRIS2, 5, 4, 0.4)
        M.bola(bajo[i], 1.8, GRIS, 0xF6E8FF, 6, 4, 0.2)
        M.tubo([bajo[i], bajo[i] - UP * 3.4], [0.9, 0.3], CIAN, 4, 1, 0.0, 0xFFFFFF)
        o = dirs(PATAS[i % 3] + (12 if i < 3 else -12))[0] * 24 + UP * (72 if i < 3 else 60)
        p = min(bajo, key=lambda b: np.linalg.norm(b - o))
        codo = (o + p) / 2 + UP * 3.4
        M.tubo([o, codo], [0.7], GRIS, 4, 1, 0.3)
        M.tubo([codo, p], [0.6], 0x5AA8B0, 4, 1, 0.2)
        M.bola(codo, 1.3, 0x50606A, 0xBFE0E8, 6, 3, 0.2)
        M.tubo([alto[i], V(0, 88, 0) + dirs(i * 60)[0] * 3], [0.28], 0x6FB8C0, 3, 1, 0.1)
    pulpo(M, V(-11, 46.5, 12), 5.6)
    # The joint where the three meet, and its emblem.
    M.bola((0, 88, 0), (8, 6.5, 8), GRIS, GRIS2, 12, 6, 0.5)
    for a in (-90, 90, 150, -150):
        d, _ = dirs(a)
        M.tubo([d * 6 + UP * 90, d * 9.5 + UP * 94, d * 10.5 + UP * 98], [1.9, 1.2, 0.2], GRIS2, 4, 4, 0.4)
    blason(M, (0, 91.5, 9), 8.6, puntales, DISCO, (0x2A9A88, 0x0A3A40), 30, GRIS2, 0.95)
    for s in (-1, 1):  # the cloths, from the high joints out to the feet
        M.tubo([(s * 18, 80, 13), (s * 26, 80.5, 17)], [1.0, 0.6], GRIS2, 5, 1, 0.3)
        pano(M, [(s * 24.5, 80, 17), (s * 29, 68, 20), (s * 33.5, 56, 23), (s * 38.5, 45, 25), (s * 42, 36, 26)], 9.5, puntales, dz=-s * 0.5)
    M.tubo([(0, 80, -25), (0, 81, -31)], [1.0, 0.6], GRIS2, 5, 1, 0.3)
    pano(M, [(0, 80, -30), (1, 66, -35), (-1, 53, -38), (0, 42, -43)], 9.5, puntales)
    M.suben(24, 13, 30)
    return M


def pulpo(M, c, r):
    """The little engineer: an octopus of warm glass, eight arms with lights at their tips; two hold the piece it fits."""
    c = V(*c)
    M.bola(c + V(-0.35, 0.75, -0.15) * r, (r * 0.95, r * 1.1, r * 0.9), 0xF07838, 0xBFE8E8, 12, 7, 0.0)
    M.bola(c + V(0.1, -0.15, 0.2) * r, (r * 0.7, r * 0.55, r * 0.62), 0xE8703A, 0xFFB878, 10, 5, 0.0)
    for s in (-1, 1):
        o = c + V(0.2 + s * 0.38, 0.0, 0.78) * r
        M.bola(o, r * 0.2, 0xFFE8C0, 0xFFFFFF, 7, 4, 0.0)
        M.bola(o + V(0.03, 0, 0.12) * r, r * 0.13, 0x102028, 0x204858, 6, 4, 0.0)
    pieza = c + V(3.0, -0.1, 0.4) * r
    M.tubo([pieza - V(1.0, 0.25, 0) * r, pieza + V(1.0, 0.25, 0) * r], [r * 0.24], GRIS2, 5, 1, 0.2)
    for s in (-1, 1):
        M.bola(pieza + V(1.0, 0.25, 0) * r * s, r * 0.32, GRIS, 0xF6E8FF, 6, 4, 0.2)
    for i in range(8):
        d, l = dirs(i * 45 + 10)
        o = c + d * r * 0.45 - UP * r * 0.4
        if i in (1, 2):
            f = pieza + V(-0.5 + 0.9 * (i - 1), 0.42, 0) * r
            ps = [o, o + V(0.8, -0.5 + 0.9 * (i - 1), 0.3) * r, (o + f) / 2 + UP * r * (0.5 if i == 1 else -0.2), f]
        else:
            ps = [o, o + d * r * 0.7 - UP * r * 0.5, o + d * r * 1.05 - UP * r * 1.2 + l * r * 0.4, o + d * r * 0.7 - UP * r * 1.75 + l * r * 0.8, o + d * r * 0.95 - UP * r * 1.45 + l * r * 1.15]
        M.tubo(ps, [r * 0.24, r * 0.18, r * 0.12, r * 0.09], 0xF08848, 5, 10, 0.0, 0xF8C8D8)
        M.bola(ps[-1], r * 0.16, 0x18D8B8, 0xD8FFF4, 6, 4, 0.0)


EDIFICIOS_CIUDAD = {"abismo-residencias": residencias, "abismo-ciencias": ciencias, "abismo-convivencia": convivencia, "abismo-taller": taller, "abismo-ingenieria": ingenieria}
