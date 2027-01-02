# The school's furniture and instruments, from sheets 06, 09 to 13, 15 and 16 of the «Centro de Formación Intelectual», for any
# other building that teaches. Every piece stands at p (on its floor) with its front towards the plan angle a.
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edificio_arbol import *

MARFIL, ORO, BRONCE = (0.88, 0.74, 0.53), (0.96, 0.8, 0.4), (0.86, 0.64, 0.3)  # bright: the sheets' brass reads gold by day
NOGAL, PIZARRA, LINO = (0.62, 0.42, 0.3), (0.16, 0.2, 0.2), (0.86, 0.8, 0.66)
TURQUESA, CERAMICA = (0.16, 0.42, 0.42), (0.86, 0.82, 0.74)
LIQUIDOS = ((0.35, 0.95, 1.0), (0.2, 0.8, 0.75), (0.55, 1.0, 0.85), (0.4, 0.75, 1.0))


def en_sitio(m, p, a, e=1.0):
    """The frame of a piece: its front is the local -y."""
    return m.con(giro(a + math.pi / 2, p) @ Matrix.Scale(e, 4))


def hoja(m, c, w, h, mat, col=(1, 1, 1), rep=1.0):
    """An upright picture w x h centred at c in the local frame, facing -y."""
    x, y, z = c
    m.add([(x - w / 2, y, z - h / 2), (x + w / 2, y, z - h / 2), (x + w / 2, y, z + h / 2), (x - w / 2, y, z + h / 2)], [(0, 1, 2, 3)], mat, col, [[(0, 0), (rep, 0), (rep, 1), (0, 1)]], fija=True)


def anillo_de(m, c, r, eje, g, mat=METAL, col=ORO, n=20, lados=4):
    """A hoop of radius r round the axis eje."""
    M, _ = marco(Vector(c), Vector(c) + Vector(eje))
    tubo(m, [M @ Vector((r * math.cos(TAU * i / n), r * math.sin(TAU * i / n), 0)) for i in range(n)], g, mat, lados, cerrado=True, col=col, paso=9)


def arco_macizo(m, r0, r1, z0, z1, a0, a1, n, mat, col):
    """A solid arc (or the whole ring) round the origin."""
    vs, fs, uvs = [], [], []
    for i in range(n + 1):
        t = a0 + (a1 - a0) * i / n
        vs += [polar(r0, t, z0), polar(r1, t, z0), polar(r1, t, z1), polar(r0, t, z1)]
    L = abs(a1 - a0) * r1 / n
    for i in range(n):
        for q, g in ((0, r1 - r0), (1, z1 - z0), (2, r1 - r0), (3, z1 - z0)):
            w = (q + 1) % 4
            fs.append((4 * i + q, 4 * i + 4 + q, 4 * i + 4 + w, 4 * i + w))
            uvs.append([(0, i * L), (0, (i + 1) * L), (g, (i + 1) * L), (g, i * L)])
    for b in (0, 4 * n):
        fs.append((b, b + 1, b + 2, b + 3))
        uvs.append([(0, 0), (r1 - r0, 0), (r1 - r0, z1 - z0), (0, z1 - z0)])
    m.add(vs, fs, mat, col, uvs)


# ── Seats and tables ─────────────────────────────────────────────────────────────────────────────────────────────────


def taburete(m, p, h=0.62):
    p = Vector(p)
    torno(m, p + Z * (h - 0.05), [(0.17, 0), (0.19, 0.02), (0.19, 0.05)], 10, MADERA, m.var((1.0, 0.8, 0.55)))
    for i in range(3):
        t = TAU * i / 3
        barra(m, p + polar(0.2, t), p + polar(0.11, t, h - 0.04), rect(0.035, 0.035), MADERA, NOGAL, testa=False)
    anillo_de(m, p + Z * 0.2, 0.165, Z, 0.012, n=9, lados=3)


def silla(m, p, a, tela=TURQUESA):
    """A chair: the sitter looks towards a."""
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.45), (0.46, 0.44, 0.05), MADERA, m.var((0.95, 0.72, 0.48)))
        caja(m, (0, -0.01, 0.495), (0.4, 0.38, 0.05), TELA, m.var(tela, 0.08))
        for s in (-1, 1):
            viga(m, (s * 0.19, -0.18, 0), (s * 0.19, -0.18, 0.43), 0.045, 0.045, col=NOGAL, testa=False)
            viga(m, (s * 0.19, 0.19, 0), (s * 0.19, 0.26, 0.98), 0.045, 0.045, col=NOGAL, testa=False)
        caja(m, (0, 0.245, 0.82), (0.4, 0.035, 0.26), MADERA, m.var((0.95, 0.72, 0.48)))


def mesa(m, p, a, w=2.4, d=1.2, h=0.75, encima=None, sillas=0, tablero=None):
    """A solid table; encima(m) dresses its top (z = 0 there); sillas, how many along each long side."""
    with en_sitio(m, p, a):
        caja(m, (0, 0, h - 0.035), (w, d, 0.07), MADERA, tablero or m.var((1.0, 0.8, 0.58)))
        viga(m, (-w / 2 + 0.02, -d / 2 - 0.004, h - 0.035), (w / 2 - 0.02, -d / 2 - 0.004, h - 0.035), 0.02, 0.03, mat=METAL, col=ORO, testa=False)
        for s in (-1, 1):
            for q in (-1, 1):
                viga(m, (s * (w / 2 - 0.12), q * (d / 2 - 0.12), 0), (s * (w / 2 - 0.12), q * (d / 2 - 0.12), h - 0.07), 0.09, 0.09, col=NOGAL, testa=False)
            viga(m, (s * (w / 2 - 0.12), -d / 2 + 0.1, h - 0.14), (s * (w / 2 - 0.12), d / 2 - 0.1, h - 0.14), 0.06, 0.1, col=NOGAL, testa=False)
        viga(m, (-w / 2 + 0.12, 0, 0.2), (w / 2 - 0.12, 0, 0.2), 0.06, 0.09, col=NOGAL, testa=False)
        for i in range(sillas):
            x = w * ((i + 0.5) / sillas - 0.5)
            silla(m, (x, -d / 2 - 0.18, 0), math.pi / 2)
            silla(m, (x, d / 2 + 0.18, 0), -math.pi / 2)
        if encima:
            with m.con(Matrix.Translation((0, 0, h))):
                encima(m)


def mesa_redonda(m, p, r=0.62, sillas=4, h=0.74, a0=0.0, encima=None):
    p = Vector(p)
    torno(m, p, [(0.3, 0), (0.3, 0.04), (0.07, 0.1), (0.06, h - 0.12), (0.2, h - 0.05)], 10, MADERA, NOGAL)
    torno(m, p + Z * (h - 0.05), [(r - 0.04, 0), (r, 0.02), (r, 0.05)], 20, MADERA, m.var((1.0, 0.8, 0.55)))
    for i in range(sillas):
        t = a0 + TAU * i / sillas
        silla(m, p + polar(r + 0.3, t), t + math.pi)
    with m.con(Matrix.Translation(p + Z * h)):
        (encima or libros_abiertos)(m)


def sofa(m, c, r, a0, a1, z=0.0, n=5, tela=LINO):
    """The waiting area's curved sofa: round c at radius r from a0 to a1, its back outside."""
    c = Vector(c)
    for i in range(n):
        t = a0 + (a1 - a0) * (i + 0.5) / n
        w = 2 * r * math.tan(abs(a1 - a0) / n / 2)
        with m.con(giro(t, c + polar(r, t, z))):
            caja(m, (0, 0, 0.16), (0.72, w * 0.98, 0.2), MADERA, NOGAL)
            caja(m, (-0.03, 0, 0.36), (0.74, w * 0.96, 0.2), TELA, m.var(tela, 0.05), bisel=0.3)
            caja(m, (0.33, 0, 0.62), (0.2, w * 1.04, 0.5), TELA, m.var(tela, 0.05), bisel=0.3)
            if i % 2 == 0:
                with m.con(Matrix.Translation((0.14, w * 0.2, 0.56)) @ Matrix.Rotation(0.35, 4, "Y")):
                    caja(m, (0, 0, 0), (0.14, 0.38, 0.36), TELA, m.var(TURQUESA, 0.1), bisel=0.4)


def puf(m, p, r=0.55, tela=TURQUESA):
    torno(m, p, [(r * 0.9, 0.04), (r, 0.12), (r, 0.3), (r * 0.9, 0.4), (r * 0.2, 0.43)], 16, TELA, tela)
    torno(m, p, [(r * 0.94, 0), (r * 0.94, 0.06)], 16, METAL, ORO)


# ── Things on the tables ─────────────────────────────────────────────────────────────────────────────────────────────


def libro(m, p, a=0.0, col=None):
    with m.con(giro(a, p)):
        caja(m, (0, 0, 0.025), (0.24, 0.17, 0.05), COLOR, col or m.var(m.rng.choice(((0.45, 0.16, 0.1), (0.14, 0.3, 0.2), (0.14, 0.24, 0.36), (0.6, 0.44, 0.2)))))
        caja(m, (0.006, 0, 0.025), (0.234, 0.176, 0.036), COLOR, (0.9, 0.85, 0.7))


def abierto(m, p, a=0.0):
    """An open book."""
    with m.con(giro(a, p)):
        for s in (-1, 1):
            m.add([(0, -0.13, 0.012), (s * 0.1, -0.13, 0.045), (s * 0.2, -0.13, 0.02), (0, 0.13, 0.012), (s * 0.1, 0.13, 0.045), (s * 0.2, 0.13, 0.02)], [(0, 1, 4, 3)[::s], (1, 2, 5, 4)[::s]], COLOR, (0.95, 0.91, 0.8), liso=True, fija=True)
            for k in range(4):
                caja(m, (s * 0.1, 0.085 - 0.05 * k, 0.046), (0.13, 0.012, 0.002), COLOR, (0.4, 0.34, 0.26))
        caja(m, (0, 0, 0.005), (0.42, 0.28, 0.01), COLOR, (0.36, 0.16, 0.1))


def libros_abiertos(m, w=0.7, d=0.6):
    abierto(m, (-w * 0.25, -d * 0.2, 0), m.rng.uniform(-0.4, 0.4))
    for k in range(3):
        libro(m, (w * 0.3, d * 0.2, 0.05 * k), m.rng.uniform(-0.4, 0.4))


def matraz(m, p, e=1.0, tipo=0, col=None):
    """Glassware with its glowing liquid: 0, a round flask; 1, a conical one; 2, a tall tube; 3, a bottle."""
    p = Vector(p)
    col = col or m.rng.choice(LIQUIDOS)
    if tipo == 0:
        vaso = [(0.05, 0), (0.12, 0.04), (0.16, 0.14), (0.12, 0.25), (0.045, 0.31), (0.04, 0.5), (0.055, 0.52)]
        agua = [(0.045, 0.01), (0.11, 0.045), (0.145, 0.14), (0.14, 0.17)]
    elif tipo == 1:
        vaso = [(0.15, 0), (0.15, 0.03), (0.045, 0.27), (0.04, 0.38), (0.055, 0.4)]
        agua = [(0.135, 0.01), (0.135, 0.03), (0.09, 0.14)]
    elif tipo == 2:
        vaso = [(0.06, 0), (0.06, 0.46), (0.07, 0.48)]
        agua = [(0.05, 0.01), (0.05, 0.3)]
    else:
        vaso = [(0.07, 0), (0.07, 0.17), (0.03, 0.22), (0.03, 0.28)]
        agua = [(0.06, 0.01), (0.06, 0.13)]
    torno(m, p, agua, 8, CIAN, col, e=e)
    torno(m, p, vaso, 8, VIDRIO, (0.85, 1, 1), e=e)


def destilador(m, e=1.0):
    """The sheet's great glassware: flasks over their burners joined by tubes, on a bronze stand."""
    with m.con(Matrix.Scale(e, 4)):
        for x, h, t in ((-0.42, 0.22, 0), (0.1, 0.34, 1), (0.5, 0.16, 0)):
            torno(m, (x, 0, 0), [(0.16, 0), (0.16, 0.03), (0.05, 0.06), (0.05, h - 0.04), (0.11, h)], 10, METAL, ORO)
            matraz(m, (x, 0, h), 1.35 if t else 1.15, t)
        tubo(m, [(-0.42, 0, 0.8), (-0.38, 0, 0.98), (-0.1, 0, 1.0), (0.08, 0, 0.88)], 0.018, VIDRIO, 5, col=(0.8, 1, 1))
        tubo(m, [(0.12, 0, 0.88), (0.2, 0, 1.06), (0.42, 0, 0.98), (0.5, 0, 0.76)], 0.018, VIDRIO, 5, col=(0.8, 1, 1))
        barra(m, (-0.16, 0.16, 0), (-0.16, 0.16, 1.1), redondo(0.02, 6), METAL, BRONCE, testa=False)
        viga(m, (-0.16, 0.16, 0.92), (-0.4, 0, 0.92), 0.03, 0.03, mat=METAL, col=BRONCE, testa=False)


def gradilla(m, p, a=0.0):
    """A rack of test tubes."""
    with m.con(giro(a, p)):
        for z in (0.03, 0.16):
            caja(m, (0, 0, z), (0.42, 0.1, 0.02), MADERA, (1.0, 0.8, 0.55))
        for s in (-1, 1):
            caja(m, (s * 0.2, 0, 0.09), (0.02, 0.1, 0.18), MADERA, (1.0, 0.8, 0.55))
        for i in range(6):
            barra(m, (-0.15 + 0.06 * i, 0, 0.04), (-0.15 + 0.06 * i, 0, 0.17), redondo(0.018, 5), CIAN, LIQUIDOS[i % 4], testa=False)
            barra(m, (-0.15 + 0.06 * i, 0, 0.17), (-0.15 + 0.06 * i, 0, 0.23), redondo(0.02, 5), VIDRIO, (1, 1, 1), testa=False)


def microscopio(m, p, a, e=1.0):
    negro = (0.14, 0.14, 0.15)
    with en_sitio(m, p, a, e):
        caja(m, (0, 0, 0.025), (0.2, 0.28, 0.05), COLOR, negro, bisel=0.3)
        viga(m, (0, 0.1, 0.04), (0, 0.12, 0.3), 0.06, 0.07, mat=METAL, col=BRONCE, testa=False)
        viga(m, (0, 0.13, 0.28), (0, -0.02, 0.38), 0.06, 0.06, mat=METAL, col=BRONCE, testa=False)
        caja(m, (0, -0.03, 0.16), (0.15, 0.15, 0.02), COLOR, negro)
        barra(m, (0, -0.05, 0.2), (0, 0.05, 0.5), redondo(0.035, 8), METAL, ORO, testa=False)
        barra(m, (0, 0.05, 0.5), (0, 0.075, 0.57), redondo(0.045, 8), COLOR, negro, testa=False)
        barra(m, (0, -0.03, 0.05), (0, -0.03, 0.08), redondo(0.04, 8), CIAN, (1, 1, 1), testa=False)


def terminal(m, p, a, w=0.62):
    """A screen on its foot, lit towards a."""
    with en_sitio(m, p, a):
        caja(m, (0, 0.04, 0.015), (0.28, 0.2, 0.03), METAL, ORO)
        viga(m, (0, 0.06, 0.02), (0, 0.05, 0.24), 0.05, 0.05, mat=METAL, col=BRONCE, testa=False)
        with m.con(Matrix.Translation((0, 0.03, 0.2 + w * 0.36)) @ Matrix.Rotation(-0.12, 4, "X")):
            caja(m, (0, 0, 0), (w, 0.04, w * 0.68), METAL, BRONCE)
            hoja(m, (0, -0.026, 0), w * 0.94, w * 0.62, PANTALLA)
        caja(m, (0, -0.22, 0.012), (0.36, 0.13, 0.024), COLOR, PIZARRA)


# ── Standing pieces ──────────────────────────────────────────────────────────────────────────────────────────────────


def puesto(m, p, a, w=1.6, d=0.75, pantallas=1, asiento=True):
    """A desk with its screens, for someone who sits in front of it (on the side a)."""
    def arriba(q):
        for i in range(pantallas):
            x = w * ((i + 0.5) / pantallas - 0.5)
            terminal(q, (x, 0.12, 0), -math.pi / 2 - 0.5 * x / w, min(0.8, w / pantallas * 0.72))
    mesa(m, p, a, w, d, 0.76, arriba)
    with en_sitio(m, p, a):
        caja(m, (0, d / 2 - 0.06, 0.42), (w - 0.3, 0.04, 0.5), MADERA, m.var(NOGAL))
        if asiento:
            silla(m, (0, -d / 2 - 0.3, 0), math.pi / 2)


def pizarra(m, p, a, w=2.8, h=1.7, pie=0.9):
    """The luminous board on its frame."""
    with en_sitio(m, p, a):
        for s in (-1, 1):
            viga(m, (s * (w / 2 + 0.06), 0, 0), (s * (w / 2 + 0.06), 0, pie + h + 0.12), 0.12, 0.12, col=NOGAL, testa=False)
            viga(m, (s * (w / 2 + 0.06), -0.35, 0.04), (s * (w / 2 + 0.06), 0.35, 0.04), 0.1, 0.08, col=NOGAL, testa=False)
        for z in (pie - 0.05, pie + h + 0.05):
            viga(m, (-w / 2 - 0.1, 0, z), (w / 2 + 0.1, 0, z), 0.1, 0.12, mat=COLOR, col=ORO, testa=False)
        caja(m, (0, 0.02, pie + h / 2), (w, 0.04, h), MADERA, NOGAL)
        hoja(m, (0, -0.012, pie + h / 2), w, h, PANTALLA)
        caja(m, (0, -0.08, pie + 0.02), (w * 0.8, 0.12, 0.03), MADERA, NOGAL)


def estanteria(m, p, a, w=1.2, h=2.2, d=0.36, baldas=5, que="libros"):
    """The modular shelf (1,20 x 0,35 x 2,20 m) of books, or of reagents («frascos») or tools («piezas»)."""
    with en_sitio(m, p, a):
        for s in (-1, 1):
            caja(m, (s * (w / 2 - 0.03), 0, h / 2), (0.06, d, h), MADERA, m.var(NOGAL))
        caja(m, (0, d / 2 - 0.015, h / 2), (w - 0.1, 0.03, h), MADERA, (0.5, 0.36, 0.26))
        paso = (h - 0.12) / baldas
        for k in range(baldas + 1):
            caja(m, (0, 0, 0.08 + paso * k), (w - 0.1, d - 0.02, 0.04), MADERA, m.var((0.85, 0.62, 0.42)))
            if k == baldas:
                break
            z, alto = 0.1 + paso * k, paso - 0.05
            if que == "libros":
                hoja(m, (0, -d / 2 + 0.06, z + alto * 0.46), w - 0.13, alto * 0.92, LIBROS, m.var((1, 1, 1), 0.15), rep=w)
                t = z + alto * 0.8
                m.add([(-w / 2 + 0.07, -d / 2 + 0.06, t), (w / 2 - 0.07, -d / 2 + 0.06, t), (w / 2 - 0.07, d / 2 - 0.03, t), (-w / 2 + 0.07, d / 2 - 0.03, t)], [(0, 1, 2, 3)], COLOR, (0.62, 0.54, 0.4), fija=True)
                continue
            for i in range(int((w - 0.26) / 0.2) + 1):
                x = -w / 2 + 0.16 + 0.2 * i
                if que == "frascos":
                    matraz(m, (x, 0, z), min(1.0, alto / 0.5), (3, 1, 3, 2)[(i + k) % 4])
                elif (i + k) % 3 == 0:
                    rueda(m, (x, -0.04, z + 0.12), (0, 1, 0), 0.1, 8, 0.04)
                else:
                    caja(m, (x, 0, z + 0.07), (0.15, 0.2, 0.13), COLOR, m.var((TURQUESA, ORO, (0.4, 0.4, 0.4))[(i + k) % 3]))
        caja(m, (0, -0.02, h + 0.03), (w + 0.06, d + 0.06, 0.06), COLOR, ORO)


def mostrador(m, R, a0, a1, z, h=1.05, n=14):
    """The curved reception desk round the origin."""
    arco_macizo(m, R - 0.3, R + 0.06, z, z + h - 0.08, a0, a1, n, MADERA, NOGAL)
    arco_macizo(m, R - 0.42, R + 0.16, z + h - 0.08, z + h, a0, a1, n, COLOR, CERAMICA)
    for f in (0.12, 0.62):
        arco_macizo(m, R + 0.05, R + 0.1, z + h * f, z + h * f + 0.06, a0, a1, n, METAL, ORO)
    arco_macizo(m, R + 0.05, R + 0.085, z + h * 0.78, z + h * 0.83, a0, a1, n, CIAN, (1, 1, 1))


def isla(m, p, r=1.3, h=0.92, encima=None, n=20):
    """The round laboratory bench: dark timber, a pale top with its gold edge and a lit line."""
    with m.con(Matrix.Translation(Vector(p))):
        torno(m, (0, 0, 0), [(r - 0.2, 0), (r - 0.2, 0.1), (r - 0.1, 0.12), (r - 0.1, h - 0.12)], n, MADERA, NOGAL)
        torno(m, (0, 0, h - 0.12), [(r - 0.08, 0), (r - 0.08, 0.05)], n, CIAN, (1, 1, 1))
        torno(m, (0, 0, h - 0.07), [(r, 0), (r + 0.03, 0.035), (r, 0.07)], n, COLOR, CERAMICA)
        for i in range(8):
            viga(m, polar(r - 0.08, TAU * i / 8, 0.02), polar(r - 0.08, TAU * i / 8, h - 0.12), 0.1, 0.06, mat=METAL, col=ORO, testa=False)
        if encima:
            with m.con(Matrix.Translation((0, 0, h))):
                encima(m)


def atomo(m, p, r=0.9):
    """The glowing atom over the reception desk."""
    p = Vector(p)
    bola(m, p, r * 0.36, 14, 9, mat=CIAN, col=(0.6, 1, 1))
    bola(m, p, r * 0.6, 16, 10, mat=VIDRIO, col=(0.6, 1, 1))
    for i in range(3):
        t = TAU * i / 3 + 0.3
        eje = Vector((math.cos(t) * 0.75, math.sin(t) * 0.75, 0.62))
        anillo_de(m, p, r, eje, r * 0.035, METAL, (0.95, 0.75, 0.3), 32, 6)
        M, _ = marco(p, p + eje)
        bola(m, M @ Vector((r * math.cos(t * 2), r * math.sin(t * 2), 0)), r * 0.09, 8, 5, mat=CIAN, col=(1, 1, 1))


def rueda(m, c, eje, r, dientes=16, g=0.12, mat=METAL, col=ORO):
    """A toothed wheel with its spokes."""
    M, _ = marco(Vector(c), Vector(c) + Vector(eje))
    with m.con(M):
        n = dientes * 4
        radio = lambda i: r if i % 4 < 2 else r * 0.88
        vs = []
        for z in (-g / 2, g / 2):
            vs += [(radio(i) * math.cos(TAU * i / n), radio(i) * math.sin(TAU * i / n), z) for i in range(n)]
            vs += [(r * 0.7 * math.cos(TAU * i / n), r * 0.7 * math.sin(TAU * i / n), z) for i in range(n)]
        fs = []
        for i in range(n):
            j = (i + 1) % n
            fs += [(i, j, n + j, n + i), (2 * n + i, 3 * n + i, 3 * n + j, 2 * n + j), (i, 2 * n + i, 2 * n + j, j), (n + i, n + j, 3 * n + j, 3 * n + i)]
        m.add(vs, fs, mat, col)
        for i in range(5):
            viga(m, polar(0, 0), polar(r * 0.72, TAU * i / 5), g * 0.7, r * 0.1, mat=mat, col=col, testa=False)
        barra(m, (0, 0, -g), (0, 0, g), redondo(r * 0.17, 10), mat, col, testa=False)


def holograma(m, p, r=0.6, que="globo"):
    """A figure of light over its ring: a globe, or a train of toothed wheels."""
    p = Vector(p)
    torno(m, p, [(r * 0.9, 0), (r * 0.95, 0.04), (r * 0.8, 0.08)], 18, METAL, ORO)
    torno(m, p + Z * 0.07, [(r * 0.72, 0), (r * 0.72, 0.025)], 18, CIAN, (1, 1, 1))
    c = p + Z * (r * 1.25)
    if que == "globo":
        for i in range(4):
            anillo_de(m, c, r * 0.8, polar(1, math.pi * i / 4), 0.012, CIAN, (1, 1, 1), 22, 3)
        for f in (-0.5, 0, 0.5):
            anillo_de(m, c + Z * (r * 0.8 * f), r * 0.8 * math.sqrt(1 - f * f), Z, 0.012, CIAN, (1, 1, 1), 22, 3)
    else:
        for t in (0, math.pi / 2):  # crossed, so that it is seen from any side
            with m.con(giro(t + 0.5, c)):
                rueda(m, (0, 0, 0), (0, 1, 0), r * (0.8 if t else 0.95), 14, 0.04, CIAN, (0.7, 1, 1))
        rueda(m, c + Z * (r * 1.15), Z, r * 0.4, 9, 0.04, CIAN, (0.7, 1, 1))
        barra(m, p + Z * 0.1, c + Z * (r * 1.3), redondo(0.025, 6), CIAN, (1, 1, 1), testa=False)


def engranajes(m, p, a, e=1.0):
    """The great gear train of the engineering pavilion on its trestle."""
    with en_sitio(m, p, a, e):
        for s in (-1, 1):
            viga(m, (s * 1.0, 0.35, 0), (s * 0.12, 0.2, 1.75), 0.14, 0.14, col=NOGAL, testa=False)
            viga(m, (s * 1.0, -0.35, 0), (s * 0.12, 0.2, 1.75), 0.14, 0.14, col=NOGAL, testa=False)
            viga(m, (s * 1.0, -0.4, 0.06), (s * 1.0, 0.4, 0.06), 0.14, 0.12, col=NOGAL, testa=False)
        barra(m, (0, 0.45, 1.7), (0, -0.4, 1.7), redondo(0.08, 10), METAL, BRONCE, testa=False)
        rueda(m, (0, -0.22, 1.7), (0, 1, 0), 1.15, 24, 0.16)
        rueda(m, (1.36, -0.22, 2.42), (0, 1, 0), 0.46, 10, 0.14, METAL, BRONCE)
        viga(m, (1.0, 0, 0.1), (1.36, 0, 2.42), 0.1, 0.1, col=NOGAL, testa=False)
        barra(m, (1.36, 0.1, 2.42), (1.36, -0.36, 2.42), redondo(0.05, 8), METAL, ORO, testa=False)


def brazo(m, p, a, e=1.0):
    """The precision arm (1,80 m of reach): golden links on their dark joints."""
    with en_sitio(m, p, a, e):
        torno(m, (0, 0, 0), [(0.42, 0), (0.42, 0.12), (0.3, 0.18), (0.26, 0.5), (0.2, 0.55)], 16, METAL, ORO)
        torno(m, (0, 0, 0.3), [(0.3, 0), (0.3, 0.04)], 16, CIAN, (1, 1, 1))
        q = [Vector((0, 0.05, 0.68)), Vector((0, 0.45, 1.75)), Vector((0, -0.55, 2.2)), Vector((0, -1.0, 1.62))]
        for i, (b, c) in enumerate(zip(q, q[1:])):
            viga(m, b, c, 0.24 - 0.05 * i, 0.26 - 0.06 * i, mat=METAL, col=ORO, testa=False)
        for i, c in enumerate(q[:3]):
            L = 0.2 - 0.03 * i
            barra(m, c - Vector((L, 0, 0)), c + Vector((L, 0, 0)), redondo(0.17 - 0.03 * i, 12), METAL, (0.3, 0.3, 0.3), testa=False)
            for s in (-1, 1):
                barra(m, c + Vector((s * L, 0, 0)), c + Vector((s * (L + 0.02), 0, 0)), redondo(0.07, 8), CIAN, (1, 1, 1), testa=False)
        for s in (-1, 1):
            codo = q[3] + Vector((s * 0.1, -0.08, -0.16))
            viga(m, q[3], codo, 0.04, 0.05, mat=METAL, col=BRONCE, testa=False)
            viga(m, codo, q[3] + Vector((s * 0.03, -0.12, -0.3)), 0.04, 0.05, mat=METAL, col=BRONCE, testa=False)


def armilar(m, p, r=0.75, pie=0.9):
    """The armillary sphere on its foot."""
    p = Vector(p)
    torno(m, p, [(r * 0.6, 0), (r * 0.6, 0.08), (r * 0.28, 0.14), (0.07, 0.3), (0.06, pie - 0.1), (0.14, pie)], 14, METAL, BRONCE)
    c = p + Z * (pie + r)
    anillo_de(m, c, r, (1, 0, 0), 0.035, n=32, lados=6)
    anillo_de(m, c, r * 0.96, (0, 0, 1), 0.03, n=32, lados=5)
    anillo_de(m, c, r * 0.92, (0.2, 0.9, 0.4), 0.025, METAL, BRONCE, 32, 5)
    anillo_de(m, c, r * 0.7, (0.5, -0.4, 0.75), 0.022, n=28, lados=4)
    anillo_de(m, c, r * 0.45, (-0.6, 0.3, 0.7), 0.02, METAL, BRONCE, 22, 4)
    bola(m, c, r * 0.17, 12, 8, mat=CIAN, col=(0.7, 1, 1))
    eje = Vector((0, 0.42, 0.9)) * r
    barra(m, c - eje, c + eje, redondo(0.018, 5), METAL, ORO, testa=False)


def tesla(m, p, e=1.0):
    """The high-voltage coil and its crown of light."""
    with m.con(Matrix.Translation(Vector(p)) @ Matrix.Scale(e, 4)):
        torno(m, (0, 0, 0), [(0.5, 0), (0.5, 0.12), (0.36, 0.16), (0.34, 0.3)], 16, MADERA, NOGAL)
        torno(m, (0, 0, 0), [(0.24, 0.3)] + [(0.24 + 0.025 * (i % 2), 0.32 + 0.07 * i) for i in range(17)], 14, METAL, (0.8, 0.42, 0.2))
        torno(m, (0, 0, 1.42), [(0.1, 0), (0.4, 0.06), (0.46, 0.15), (0.4, 0.24), (0.1, 0.28)], 18, METAL, ORO)
        for i in range(7):
            t = TAU * i / 7
            pts = [polar(0.44, t, 1.58)]
            for k in range(1, 5):
                pts.append(polar(0.44 + 0.15 * k, t + m.rng.uniform(-0.16, 0.16), 1.6 + 0.09 * k + m.rng.uniform(-0.1, 0.1)))
            tubo(m, pts, 0.012, CIAN, 3, col=(0.85, 0.75, 1), paso=9)


def pendulo(m, p, a, alto=1.9):
    """The pendulum in its frame."""
    with en_sitio(m, p, a):
        caja(m, (0, 0, 0.05), (0.8, 0.4, 0.1), MADERA, NOGAL)
        for s in (-1, 1):
            viga(m, (s * 0.32, 0, 0.1), (s * 0.32, 0, alto), 0.06, 0.06, mat=METAL, col=BRONCE, testa=False)
        viga(m, (-0.36, 0, alto), (0.36, 0, alto), 0.07, 0.08, mat=METAL, col=ORO, testa=False)
        barra(m, (0, 0, alto), (0.13, 0, 0.55), redondo(0.008, 4), METAL, ORO, testa=False)
        bola(m, (0.14, 0, 0.45), 0.11, 12, 8, mat=METAL, col=ORO)


def plasma(m, p, r=0.24):
    """The globe of lightning on a table."""
    p = Vector(p)
    torno(m, p, [(r * 0.8, 0), (r * 0.7, 0.06), (r * 0.45, 0.1)], 12, COLOR, PIZARRA)
    c = p + Z * (0.08 + r)
    bola(m, c, r, 14, 9, mat=VIDRIO, col=(0.9, 0.85, 1))
    bola(m, c, r * 0.2, 8, 5, mat=CIAN, col=(1, 0.8, 1))
    for i in range(9):
        u = (i - 4) / 4.6
        d = polar(math.sqrt(1 - u * u), i * 2.4, u)
        tubo(m, [c, c + d * r * 0.5 + polar(0.02, i), c + d * r * 0.95], 0.006, CIAN, 3, col=(0.95, 0.7, 1), paso=9)


def banco_optico(m, w=1.6):
    """The optical bench on a table: lamp, lenses and the beam."""
    caja(m, (0, 0, 0.06), (w, 0.12, 0.05), METAL, (0.3, 0.3, 0.32))
    caja(m, (-w / 2 + 0.12, 0, 0.2), (0.22, 0.16, 0.2), METAL, BRONCE)
    for x in (-0.25, 0.1, 0.5):
        barra(m, (x, 0, 0.08), (x, 0, 0.14), redondo(0.02, 6), METAL, ORO, testa=False)
        anillo_de(m, (x, 0, 0.23), 0.1, (1, 0, 0), 0.014, n=14)
        barra(m, (x - 0.008, 0, 0.23), (x + 0.008, 0, 0.23), redondo(0.095, 12), VIDRIO, (0.9, 1, 1), testa=False)
    barra(m, (-w / 2 + 0.22, 0, 0.23), (w / 2 - 0.04, 0, 0.23), redondo(0.007, 4), CIAN, (0.8, 1, 1), testa=False)


def vacio(m, p):
    """The bell jar."""
    p = Vector(p)
    torno(m, p, [(0.22, 0), (0.22, 0.08), (0.19, 0.1)], 12, METAL, BRONCE)
    torno(m, p + Z * 0.1, [(0.17, 0), (0.17, 0.26), (0.12, 0.38), (0.02, 0.43)], 12, VIDRIO, (0.9, 1, 1))
    barra(m, p + Z * 0.1, p + Z * 0.32, redondo(0.03, 6), METAL, ORO, testa=False)


def estanque(m, p, r=2.0, h=0.5):
    """The study pond: its stone rim, the water, the lilies."""
    with m.con(Matrix.Translation(Vector(p))):
        arco_macizo(m, r - 0.1, r + 0.15, 0, h - 0.08, 0, TAU, 28, PIEDRA, (0.95, 0.9, 0.8))
        arco_macizo(m, r - 0.16, r + 0.24, h - 0.08, h, 0, TAU, 28, COLOR, CERAMICA)
        torno(m, (0, 0, 0.02), [(r, 0), (r, h - 0.17)], 28, AGUA, (0.6, 0.95, 0.85))
        for i in range(16):
            q = polar(r * 0.9 * math.sqrt(m.rng.random()), i * 2.4, h - 0.145 + 0.002 * i)
            s, t0 = m.rng.uniform(0.16, 0.32), m.rng.random() * TAU
            m.add([q] + [q + polar(s, t0 + 0.2 + (TAU - 0.4) * k / 9, 0.004) for k in range(10)], [(0, k + 1, k + 2) for k in range(9)], COLOR, m.var((0.26, 0.48, 0.16)), fija=True)
            if i % 3 == 0:
                for k in range(9):
                    t, f = t0 + TAU * k / 9, 0.13 if k % 2 else 0.1
                    m.add([q + Z * 0.02, q + polar(f * 0.6, t - 0.3, 0.07), q + polar(f, t, 0.13), q + polar(f * 0.6, t + 0.3, 0.07)], [(0, 1, 2, 3)], COLOR, m.var((0.96, 0.55, 0.72)), fija=True)
        for i in range(6):
            t = TAU * i / 6 + 0.3
            for k in range(5):
                ramo(m, polar(r * 0.78, t + m.rng.uniform(-0.1, 0.1), h + m.rng.uniform(0, 0.45)), polar(0.6, t, 0.9), 0.5, mat=FOLLAJE)


def bancal(m, r0, r1, a0, a1, z=0.0, h=0.5, alto=1.5):
    """A curved bed of crops round the origin (in radians), taller plants to the back."""
    n = max(4, round((a1 - a0) * r1 / 0.8))
    arco_macizo(m, r0, r1, z, z + h - 0.07, a0, a1, n, MADERA, (0.9, 0.68, 0.46))
    arco_macizo(m, r0 - 0.05, r1 + 0.05, z + h - 0.07, z + h, a0, a1, n, COLOR, ORO)
    arco_macizo(m, r0 + 0.06, r1 - 0.06, z + h - 0.02, z + h + 0.015, a0, a1, n, COLOR, (0.2, 0.13, 0.08))
    for i in range(round((a1 - a0) * (r0 + r1) / 2 * (r1 - r0) * 16)):
        f = m.rng.random()
        t, r = m.rng.uniform(a0 + 0.04, a1 - 0.04), r0 + 0.1 + (r1 - r0 - 0.2) * f
        luz = m.rng.uniform(0.7, 1.0)
        ramo(m, polar(r, t, z + h + m.rng.uniform(0.05, 0.25 + alto * f * 0.75)), polar(0.5, t + math.pi, 0.8), m.rng.uniform(0.32, 0.7), (luz, luz, luz * 0.9), FLORES if i % 7 == 0 else FOLLAJE if i % 2 else HIEDRA, (0, 1) if i % 3 == 0 else (0,))


def biorreactor(m, p, e=1.0):
    with m.con(Matrix.Translation(Vector(p)) @ Matrix.Scale(e, 4)):
        torno(m, (0, 0, 0), [(0.4, 0), (0.4, 0.25), (0.34, 0.3)], 14, METAL, ORO)
        torno(m, (0, 0, 0.3), [(0.27, 0), (0.27, 0.8)], 12, COLOR, (0.36, 0.78, 0.2))
        torno(m, (0, 0, 0.3), [(0.32, 0), (0.32, 1.05)], 14, VIDRIO, (0.85, 1, 0.9))
        torno(m, (0, 0, 1.35), [(0.36, 0), (0.36, 0.08), (0.2, 0.22), (0.08, 0.25), (0.08, 0.35)], 14, METAL, ORO)
        tubo(m, [(0.1, 0, 1.6), (0.3, 0, 1.75), (0.5, 0, 1.6), (0.5, 0, 0.2)], 0.035, METAL, 6, col=BRONCE)


def camara_cultivo(m, p, a):
    """The growth cabinet: lit shelves of seedlings behind glass."""
    w, d, h = 1.2, 0.6, 2.1
    with en_sitio(m, p, a):
        caja(m, (0, d / 2 - 0.03, h / 2), (w, 0.06, h), COLOR, CERAMICA)
        for s in (-1, 1):
            caja(m, (s * (w / 2 - 0.03), 0, h / 2), (0.06, d, h), COLOR, CERAMICA)
        for k, z in enumerate((0.1, 0.72, 1.34, 2.06)):
            caja(m, (0, 0, z), (w, d, 0.08), COLOR, CERAMICA)
            if k < 3:
                caja(m, (0, 0.1, z + 0.54), (w * 0.8, 0.05, 0.025), CIAN, (1, 1, 1))
                caja(m, (0, 0, z + 0.1), (w * 0.84, d * 0.7, 0.12), MADERA)
                for i in range(9):
                    ramo(m, (m.rng.uniform(-0.42, 0.42), m.rng.uniform(-0.16, 0.16), z + m.rng.uniform(0.2, 0.36)), (m.rng.uniform(-0.4, 0.4), -0.5, 0.8), 0.26, mat=FOLLAJE)
        hoja(m, (0, -d / 2, h / 2), w - 0.12, h - 0.2, VIDRIO, (0.9, 1, 1))
        viga(m, (0, -d / 2, 0.1), (0, -d / 2, h), 0.05, 0.04, mat=METAL, col=ORO, testa=False)


def celeste(m, p, e=1.0):
    """The star projector: a dark globe in its rings."""
    with m.con(Matrix.Translation(Vector(p)) @ Matrix.Scale(e, 4)):
        torno(m, (0, 0, 0), [(0.34, 0), (0.34, 0.06), (0.1, 0.14), (0.08, 0.6), (0.22, 0.72)], 14, METAL, ORO)
        bola(m, (0, 0, 1.12), 0.44, 18, 11, mat=METAL, col=(0.13, 0.1, 0.32))
        anillo_de(m, (0, 0, 1.12), 0.5, (0.1, 0.3, 1), 0.03, n=28, lados=5)
        anillo_de(m, (0, 0, 1.12), 0.5, (1, 0.1, 0.1), 0.025, METAL, BRONCE, 28, 5)
        for i in range(26):
            u = 1 - 2 * (i + 0.5) / 26
            bola(m, polar(0.445 * math.sqrt(1 - u * u), i * 2.4, 1.12 + 0.445 * u), 0.014 if i % 4 else 0.026, 5, 3, mat=CIAN, col=(1, 1, 1))


def astrolabio(m, p, a, r=0.62):
    """The great astrolabe wheel on its post."""
    with en_sitio(m, p, a):
        torno(m, (0, 0, 0), [(0.32, 0), (0.32, 0.06), (0.1, 0.12), (0.05, 0.3), (0.05, 0.8)], 12, METAL, BRONCE)
        c = Vector((0, 0, 0.8 + r))
        for q, g in ((r, 0.04), (r * 0.62, 0.025), (r * 0.25, 0.025)):
            anillo_de(m, c, q, (0, 1, 0), g, n=28, lados=5)
        for i in range(8):
            t = TAU * i / 8
            d = Vector((math.cos(t), 0, math.sin(t)))
            barra(m, c, c + d * r * 1.14, redondo(0.016, 5), METAL, ORO, testa=False)
            bola(m, c + d * r * 1.16, 0.04, 6, 4, mat=METAL, col=ORO)
        bola(m, c, 0.1, 10, 6, mat=CIAN, col=(0.7, 1, 1))


def atril(m, p, a):
    """The chart bench: a sloping top with its sky map."""
    with en_sitio(m, p, a):
        for s in (-1, 1):
            viga(m, (s * 0.55, 0.25, 0), (s * 0.55, 0.25, 1.1), 0.08, 0.08, col=NOGAL, testa=False)
            viga(m, (s * 0.55, -0.3, 0), (s * 0.55, -0.3, 0.8), 0.08, 0.08, col=NOGAL, testa=False)
        with m.con(Matrix.Translation((0, -0.02, 1.0)) @ Matrix.Rotation(0.46, 4, "X")):
            caja(m, (0, 0, 0), (1.35, 0.8, 0.06), MADERA, (1.0, 0.8, 0.55))
            m.add([(-0.55, -0.32, 0.034), (0.55, -0.32, 0.034), (0.55, 0.32, 0.034), (-0.55, 0.32, 0.034)], [(0, 1, 2, 3)], COLOR, (0.93, 0.87, 0.7), fija=True)
            for r in (0.1, 0.2, 0.28):
                anillo_de(m, (0, 0, 0.04), r, Z, 0.005, COLOR, (0.3, 0.22, 0.14), 24, 3)


def aro_luz(m, c, r, z, techo, n=28):
    """The hanging ring of light (the sheets' laboratories all have one); techo, the height of its hook."""
    with m.con(Matrix.Translation(Vector(c))):
        arco_macizo(m, r - 0.07, r + 0.07, z, z + 0.16, 0, TAU, n, METAL, ORO)
        arco_macizo(m, r - 0.05, r + 0.05, z - 0.03, z, 0, TAU, n, CIAN, (1, 1, 1))
        for i in range(4):
            t = TAU * i / 4 + 0.4
            tubo(m, [polar(r, t, z + 0.15), polar(r * 0.1, t, techo)], 0.014, METAL, 4, col=BRONCE, paso=9)


def rosa_suelo(m, r0, r1, z, col=TURQUESA):
    """An inlaid ring in the floor, as in the sheets' halls: turquoise between two gold lines."""
    n = 48
    for a, b, c, dz in ((r0, r1, col, 0.012), (r0 - 0.06, r0, ORO, 0.014), (r1, r1 + 0.06, ORO, 0.014)):
        vs = [polar(q, TAU * i / n, z + dz) for i in range(n) for q in (a, b)]
        m.add(vs, [(2 * i, 2 * i + 1, (2 * i + 3) % (2 * n), (2 * i + 2) % (2 * n)) for i in range(n)], COLOR, c, fija=True, nivel=(0, 1))


def cama(m, p, a, ancho, canto=(0.84, 0.62, 0.32), manta=None, base=NOGAL):
    """A bed whose head is towards the plan angle a: wooden base (base: its wood), mattress, pillows, a coloured quilt, a
    carved headboard."""
    L = 2.1
    with m.con(giro(a, p)):
        caja(m, (L / 2 - 0.05, 0, 0.18), (L, ancho + 0.1, 0.36), MADERA, m.var(base))
        caja(m, (L / 2 - 0.05, 0, 0.47), (L - 0.12, ancho - 0.04, 0.22), TELA, m.var((0.95, 0.93, 0.88), 0.03), bisel=0.25)
        caja(m, (L * 0.36 - 0.05, 0, 0.6), (L * 0.68, ancho + 0.02, 0.08), TELA, m.var(manta or ((0.36, 0.5, 0.3) if m.rng.random() < 0.5 else (0.72, 0.44, 0.22)), 0.1), bisel=0.3)
        for s in ((-0.25, 0.25) if ancho > 1.2 else (0,)):
            caja(m, (L - 0.33, s * ancho, 0.64), (0.36, 0.55 if ancho > 1.2 else 0.6, 0.14), TELA, (0.98, 0.96, 0.92), bisel=0.4)
        caja(m, (L - 0.02, 0, 0.6), (0.1, ancho + 0.16, 1.2), MADERA, m.var(canto))
        caja(m, (L - 0.04, 0, 1.24), (0.14, ancho + 0.24, 0.1), COLOR, canto)
