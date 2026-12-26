# The pictures of SAB-002 that its sheets ask for and Berón's materials do not have (public/modelos/sab-002/):
#   pizarras.png     the boards and screens, one cell per subject (sheets I02, I05, I08, I17, I20 and M07), COLUMNAS x FILAS
#   pendon-hoja.png  the banner with the concept's golden leaf, painted over his own green cloth (pendon.png)
# His pantalla.png and pendon.png stay as they are: SAB002_TEXTURAS_ORIGINALES=1 at export (sab002.py) puts them back.
#
#   python tools/blender/texturas_sab002.py        (any python with Pillow; Blender is not needed)
import math
import os

from PIL import Image, ImageChops, ImageDraw, ImageFilter

AQUI = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "modelos", "sab-002"))
W, H, K = 512, 288, 3  # a cell, and how much larger it is drawn
CELDAS = ("quimica", "fisica", "biologia", "matematicas", "astronomia", "agua")  # sab002.py (CELDA) has the same order
TAU = math.tau
CIAN, BLANCO, ROJO, VERDE, VIOLETA = (110, 222, 255), (222, 246, 255), (255, 120, 140), (80, 240, 130), (190, 150, 255)


class Pizarra:
    def __init__(self):
        self.im = Image.new("RGB", (W * K, H * K))
        self.d = ImageDraw.Draw(self.im)

    def linea(self, pts, col=CIAN, g=2.6, cerrada=False):
        pts = [(x * K, y * K) for x, y in pts]
        self.d.line(pts + (pts[:2] if cerrada else []), fill=col, width=round(g * K), joint="curve")

    def disco(self, x, y, r, col, relleno=True, g=2.6):
        caja = [(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K]
        self.d.ellipse(caja, fill=col if relleno else None, outline=col, width=round(g * K))

    def elipse(self, x, y, a, b, giro=0.0, col=CIAN, g=2.6, desde=0.0, hasta=TAU):
        c, s = math.cos(giro), math.sin(giro)
        ts = [desde + (hasta - desde) * i / 72 for i in range(73)]
        self.linea([(x + a * math.cos(t) * c - b * math.sin(t) * s, y + a * math.cos(t) * s + b * math.sin(t) * c) for t in ts], col, g)

    def acabada(self):
        """The strokes with their glow over the board's deep blue and its faint grid."""
        fondo = Image.new("RGB", (W * K, H * K), (8, 38, 72))
        d = ImageDraw.Draw(fondo)
        for x in range(0, W + 1, 32):
            d.line([(x * K, 0), (x * K, H * K)], fill=(16, 56, 94), width=K)
        for y in range(0, H + 1, 32):
            d.line([(0, y * K), (W * K, y * K)], fill=(16, 56, 94), width=K)
        fondo, trazos = (q.resize((W, H), Image.LANCZOS) for q in (fondo, self.im))
        halo = trazos.filter(ImageFilter.GaussianBlur(5)).point(lambda v: v * 0.75)
        return ImageChops.lighter(ImageChops.add(fondo, halo), trazos)


def quimica(p):  # I02: a molecule of balls and sticks, a flask, a benzene ring
    at = {"a": (62, 150), "b": (124, 78), "c": (186, 146), "d": (240, 92), "e": (122, 216), "f": (238, 206)}
    for u, v in ("ab", "bc", "cd", "ce", "cf", "ae"):
        p.linea([at[u], at[v]], g=5)
    for k, r in zip("abcdef", (17, 18, 22, 17, 17, 14)):
        p.disco(*at[k], r, ROJO if k in "ce" else BLANCO)
    x = 338
    p.linea([(x - 14, 78), (x - 14, 128), (x - 46, 218), (x + 46, 218), (x + 14, 128), (x + 14, 78)], g=4)
    p.linea([(x - 20, 78), (x + 20, 78)], g=4)
    p.d.polygon([(q * K, r * K) for q, r in ((x - 33, 178), (x + 33, 178), (x + 44, 214), (x - 44, 214))], fill=(60, 180, 220))
    for q, r, e in ((x - 8, 196, 5), (x + 12, 188, 4), (x + 4, 160, 4)):
        p.disco(q, r, e, BLANCO)
    c = (442, 146)
    seis = [(c[0] + 38 * math.sin(TAU * i / 6), c[1] + 38 * math.cos(TAU * i / 6)) for i in range(6)]
    p.linea(seis, cerrada=True, g=4)
    p.disco(*c, 22, CIAN, False, 3)
    for i in range(6):
        q = (c[0] + 58 * math.sin(TAU * i / 6), c[1] + 58 * math.cos(TAU * i / 6))
        p.linea([seis[i], q], g=3)
        p.disco(*q, 6, BLANCO)


def fisica(p):  # I05: a body and its orbits; a wave on its axes
    for a, b, g in ((108, 40, -0.35), (92, 58, 0.5), (118, 24, 0.12)):
        p.elipse(142, 146, a, b, g, g=3.4)
    p.disco(142, 146, 26, BLANCO)
    for x, y in ((243, 111), (62, 104), (52, 172)):
        p.disco(x, y, 8, CIAN)
    p.linea([(290, 146), (486, 146)], g=2)
    p.linea([(300, 60), (300, 232)], g=2)
    p.linea([(300 + i, 146 - 62 * math.sin(i / 176 * 2.5 * TAU)) for i in range(0, 177, 2)], BLANCO, 4)
    for q in ([(478, 140), (486, 146), (478, 152)], [(294, 68), (300, 60), (306, 68)]):
        p.linea(q, g=2)


def biologia(p):  # I08: a plant, the double helix, a cell
    p.linea([(98, 236), (100, 150), (104, 70)], VERDE, 5)
    for x, y, a, e in ((100, 206, -2.6, 62), (100, 206, -0.5, 62), (101, 158, -2.4, 54), (101, 158, -0.75, 54), (103, 98, -1.55, 48)):
        c, s = math.cos(a), math.sin(a)
        borde = [(e * t, 15 * math.sin(math.pi * t) * k) for k, ts in ((1, range(11)), (-1, range(10, -1, -1))) for t in (i / 10 for i in ts)]
        p.d.polygon([((x + u * c - v * s) * K, (y + u * s + v * c) * K) for u, v in borde], fill=(40, 190, 95))
        p.linea([(x, y), (x + e * c, y + e * s)], (190, 255, 205), 2)
    ys = range(44, 246, 3)
    X = lambda y, k: 262 + k * 36 * math.sin((y - 44) / 200 * 1.5 * TAU)
    for y in range(50, 244, 14):
        p.linea([(X(y, 1), y), (X(y, -1), y)], (90, 170, 235), 3)
    for k, col in ((1, CIAN), (-1, BLANCO)):
        p.linea([(X(y, k), y) for y in ys], col, 6)
    p.disco(416, 146, 66, CIAN, False, 4)
    p.disco(416, 146, 56, (70, 160, 215), False, 2)
    p.disco(416, 146, 21, CIAN)
    p.disco(416, 146, 9, BLANCO)
    for i in range(9):
        a = TAU * i / 9
        p.elipse(416 + 39 * math.cos(a), 146 + 39 * math.sin(a), 8, 4, a, VERDE if i % 3 == 0 else CIAN, 2.6)


def matematicas(p):  # I17: a saddle, a cube, a torus
    def silla(u, v):
        return 92 + 58 * u - 26 * v, 148 - 52 * (u * u - v * v) + 26 * v
    n = 8
    for i in range(n + 1):
        t = -1 + 2 * i / n
        p.linea([silla(t, -1 + k / 8) for k in range(17)], g=2)
        p.linea([silla(-1 + k / 8, t) for k in range(17)], g=2)
    x, y, a, b = 256, 146, 50, 26
    c = [(x, y - 76), (x + a, y - 76 + b), (x, y - 76 + 2 * b), (x - a, y - 76 + b)]
    abajo = [(q, r + 96) for q, r in c]
    p.linea(c, BLANCO, 3.4, True)
    p.linea([abajo[1], abajo[2], abajo[3]], BLANCO, 3.4)
    p.linea([abajo[3], abajo[0], abajo[1]], (80, 160, 210), 2)
    for i in range(4):
        p.linea([c[i], abajo[i]], BLANCO if i else (80, 160, 210), 3.4 if i else 2)
    p.linea([(180, 146), (196, 146)], g=2)
    p.linea([(316, 146), (332, 146)], g=2)

    def toro(u, v):
        r = 50 + 20 * math.cos(v)
        q, s, z = r * math.cos(u), r * math.sin(u), 20 * math.sin(v)
        return 420 + q, 146 + s * 0.5 - z * 0.87
    for i in range(22):
        p.linea([toro(TAU * i / 22, TAU * k / 16) for k in range(17)], g=1.8)
    for j in range(8):
        p.linea([toro(TAU * k / 48, TAU * j / 8) for k in range(49)], g=1.8)


def astronomia(p):  # I20: the galaxy, a constellation, the phases of the moon
    x, y = 196, 142
    for brazo in range(4):
        for i in range(150):
            t = i / 150
            a, r = brazo * TAU / 4 + 4.6 * t, 14 + 142 * t
            s = 5.0 * math.sin(i * 12.9 + brazo * 4)
            q, w = (r + s) * math.cos(a), (r + s) * math.sin(a) * 0.42
            c, e = math.cos(-0.25), math.sin(-0.25)
            p.disco(x + q * c - w * e, y + q * e + w * c, 1.1 + 2.4 * (1 - t), VIOLETA if t > 0.45 else BLANCO)
    p.disco(x, y, 15, BLANCO)
    est = [(386, 62), (424, 84), (412, 128), (456, 142), (478, 96), (370, 158)]
    p.linea([est[0], est[1], est[2], est[3], est[4]], g=2)
    p.linea([est[2], est[5]], g=2)
    for q in est:
        p.disco(*q, 5, BLANCO)
    for i in range(5):
        mx, r = 352 + 32 * i, 11
        p.disco(mx, 226, r, (36, 84, 130))
        for f in range(-r * K, r * K + 1):  # each phase, line by line: the terminator is half an ellipse
            m = math.sqrt((r * K) ** 2 - f * f)
            k = math.cos(math.pi * (i + 0.5) / 5)
            p.d.line([(mx * K + k * m, 226 * K + f), (mx * K + m, 226 * K + f)], fill=BLANCO)
        p.disco(mx, 226, r, CIAN, False, 1.6)


def agua(p):  # M07 and I01: the mini Commander of the Water, its stream to the spring, and the readings
    x = 134
    for k in (-1, 0, 1):
        p.linea([(x + 9 * k + 4 * math.sin(i / 3 + k), 128 + i * 5) for i in range(19)], CIAN, 4)
    for k in range(-4, 5):
        q = [(x + 2 * k, 134), (x + 9 * k, 104), (x + 17 * k, 72 + 3 * abs(k)), (x + 20 * k, 48 + 6 * abs(k))]
        p.linea(q, g=3.4)
        p.disco(*q[-1], 5, BLANCO)
    for r in (18, 38, 58):
        p.elipse(x, 232, r, r * 0.24, g=2.6)
    for i, (h, col) in enumerate(((58, CIAN), (84, CIAN), (44, VERDE), (98, CIAN), (70, VERDE), (112, CIAN))):
        q = 286 + 32 * i
        p.d.rectangle([q * K, (142 - h * 0.85) * K, (q + 18) * K, 142 * K], fill=col)
    p.linea([(276, 144), (482, 144)], g=2)
    for j, col in enumerate((CIAN, BLANCO)):
        p.linea([(276 + i, 200 + 26 * j - 13 * math.sin(i / 206 * (3 + j) * TAU)) for i in range(0, 207, 2)], col, 3)


def pizarras():
    hoja = Image.new("RGB", (W * 2, H * 3))
    for i, nombre in enumerate(CELDAS):
        p = Pizarra()
        globals()[nombre](p)
        hoja.paste(p.acabada(), (W * (i % 2), H * (i // 2)))
    hoja.save(os.path.join(AQUI, "pizarras.png"), optimize=True)


def pendon():
    im = Image.open(os.path.join(AQUI, "pendon.png")).convert("RGB")
    w, h = im.size
    # His cloth without the atom: its rows, from the plain cloth above it, turned over.
    y0, y1 = round(h * 0.28), round(h * 0.57)
    liso = im.crop((0, 0, w, y0))
    y, vuelta = y0, True
    while y < y1:
        im.paste((liso.transpose(Image.FLIP_TOP_BOTTOM) if vuelta else liso).crop((0, 0, w, min(y0, y1 - y))), (0, y))
        y, vuelta = y + y0, not vuelta
    k = 4
    capa = Image.new("RGBA", (w * k, h * k))
    d = ImageDraw.Draw(capa)
    ORO, SOMBRA, LUZ = (222, 176, 74, 255), (128, 88, 26, 255), (250, 218, 128, 255)
    cx, pie = w / 2, h * 0.56

    def petalo(x, y, a, largo, ancho, hueco):
        """A leaf from its foot (x, y) towards a: gold, its middle open to the cloth when hueco, its vein lit."""
        c, s = math.cos(a), math.sin(a)
        borde = lambda e, m: [((x + (m + (largo - 2 * m) * t) * c - q * s) * k, (y + (m + (largo - 2 * m) * t) * s + q * c) * k)
                              for lado, ts in ((1, range(25)), (-1, range(24, -1, -1))) for t in (i / 24 for i in ts)
                              for q in [lado * e * math.sin(math.pi * t ** 0.8)]]
        d.polygon(borde(ancho + 2, 0), fill=SOMBRA)
        d.polygon(borde(ancho, 2), fill=ORO)
        if hueco:
            d.polygon(borde(ancho * 0.5, largo * 0.16), fill=(24, 58, 38, 255))
        d.line([((x + largo * 0.1 * c) * k, (y + largo * 0.1 * s) * k), ((x + largo * 0.88 * c) * k, (y + largo * 0.88 * s) * k)], fill=LUZ, width=2 * k)

    for a, largo, ancho, alza in ((0.3, 88, 12, 4), (0.72, 98, 13, 20), (1.08, 112, 13, 36)):  # three to each side, as in the concept
        for lado in (-1, 1):
            petalo(cx, pie - alza, -a if lado > 0 else -math.pi + a, largo, ancho, True)
    petalo(cx, pie - 20, -math.pi / 2, 188, 21, True)
    petalo(cx, pie - 24, math.pi / 2, 74, 9, False)  # its stalk, to a point
    im.paste(capa.resize((w, h), Image.LANCZOS), (0, 0), capa.resize((w, h), Image.LANCZOS))
    im.save(os.path.join(AQUI, "pendon-hoja.png"), optimize=True)


if __name__ == "__main__":
    pizarras()
    pendon()
