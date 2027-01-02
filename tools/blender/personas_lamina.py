"""Lale and Josedrilo from their character sheets (Berón, 2026-12-26): the wardrobe of each one (hair: pelo_lamina.py).

ropa(pid) returns the pieces of the outfit, in Blender space on the game's rest pose; ropa_lamina.py has the tools.
The sheets are not in the repository. No real brand is copied: the jacket's lettering is the game's own.
"""
import math
import os
from pathlib import Path

import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

import ropa_lamina as R
from pelo_lamina import pelo_josedrilo, pelo_lale
from ropa_lamina import ss

NEGRO, CREMA, VAQUERO, AZUL = 0x18161b, 0xcfc8c1, 0x1f1d22, 0x86aec6
CUERO, MARRON, LATON, LONA = 0x291d19, 0x402b23, 0xa8875a, 0x1f1a19


def rgb(h):
    return np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255], float)


def weave(h, w, color, amp=5, seed=1, blotch=0.0, blot_color=None):
    """Cloth: a fine grain, and with blotch the worn patches of leather."""
    r = np.random.default_rng(seed)
    a = np.tile(rgb(color), (h, w, 1)) + r.normal(0, amp, (h, w, 1))
    if blotch:                                                     # (made of whole waves, so that it tiles)
        fy, fx = np.fft.fftfreq(h)[:, None] * h, np.fft.fftfreq(w)[None] * w
        q = np.maximum(np.hypot(fy, fx), 1)
        m = np.fft.ifft2(np.fft.fft2(r.normal(size=(h, w))) * q ** -1.45 * (q > 4)).real
        m = np.clip((m / m.std() - 0.35) / 1.5, 0, 1)[..., None] * blotch
        a = a * (1 - m) + rgb(blot_color) * m
    return a


def planar(o, scale=1.0):
    """UV by projection from the front and from the back (metres): enough for plain cloth."""
    me = o.data
    l = me.uv_layers.new(name="UVMap") if not me.uv_layers else me.uv_layers[0]
    co, li = R.coords(o), np.empty(len(me.loops), np.int32)
    me.loops.foreach_get("vertex_index", li)
    uv = np.stack([co[:, 0] + 0.7 * co[:, 1], co[:, 2]], 1) / scale
    l.data.foreach_set("uv", uv[li].astype(np.float32).ravel())


def by_face(o, f):
    c = np.empty(len(o.data.polygons) * 3, np.float32)
    n = np.empty(len(o.data.polygons) * 3, np.float32)
    o.data.polygons.foreach_get("center", c)
    o.data.polygons.foreach_get("normal", n)
    o.data.polygons.foreach_set("material_index", np.asarray(f(c.reshape(-1, 3), n.reshape(-1, 3)), np.int32))


def manga_por_cara(o):
    w = R.sleeve_of(o)
    return np.array([w[list(p.vertices)].mean() for p in o.data.polygons])


def con_pliegues(m):
    m = m.copy()
    R.see_shade(m)
    return m


def letters(text_rows, w, h, color, emblem=None):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for t, x, y, s in text_rows:
        d.text((x, y), t, font=ImageFont.truetype(fuente(), s), fill=(*[int(v) for v in rgb(color)], 255))
    if emblem:                                                     # a leaf inside a gear, the game's own
        x, y, r = emblem
        c = (*[int(v) for v in rgb(color)], 255)
        for k in range(10):
            a = 2 * math.pi * k / 10
            d.ellipse([x + r * math.cos(a) - r * .20, y + r * math.sin(a) - r * .20, x + r * math.cos(a) + r * .20, y + r * math.sin(a) + r * .20], fill=c)
        d.ellipse([x - r, y - r, x + r, y + r], outline=c, width=max(2, int(r * .20)))
        d.polygon([(x - r * .45, y + r * .45), (x - r * .35, y - r * .25), (x + r * .48, y - r * .48), (x + r * .25, y + r * .35)], fill=c)
    return im


def fuente():
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", "C:/Windows/Fonts/arialbd.ttf"):
        if os.path.exists(f):
            return f
    raise SystemExit("falta una fuente en negrita")


def decal(name, bvhs, img, centre, w, h, d=(0, -1, 0), up=(0, 0, 1), n=(20, 20), base=None):
    """A print laid on the cloth. The picture's transparent part takes the cloth's colour (JPEG has no alpha)."""
    a = np.asarray(img).astype(float)
    k = a[..., 3:] / 255
    im = R.image(name, (a[..., :3] * k + rgb(base) * (1 - k)).astype(np.uint8))
    d, up = Vector(d).normalized(), Vector(up)
    u = up.cross(d).normalized()                                   # the picture's right as seen from outside
    vs, uv, fs = [], [], []
    for j in range(n[1] + 1):
        for i in range(n[0] + 1):
            p = Vector(centre) + u * w * (i / n[0] - .5) + up * h * (j / n[1] - .5)
            q, m = R.land(bvhs, p, d)
            vs.append(q + d * 0.0016)
            uv.append((i / n[0], j / n[1]))
    W = n[0] + 1
    fs = [(j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i) for j in range(n[1]) for i in range(n[0])]
    return R.mesh(name, vs, fs, R.material(name, rough=0.85, img=im), uv=uv)


def costuras_pantalon(P, b, mat, w=0.0016):
    """Side seams, fly, slanted pockets and back pockets."""
    out = []
    for s in (1, -1):
        out.append(R.ribbon("costura", b, [(0.20 * s, 0.01, z) for z in np.linspace(P["waist"] - .03, P["hem"] + .02, 12)], (s, 0, 0), w, 0.0012, mat, 0.012, 2, far=0.10))
        out.append(R.ribbon("bolsillo", b, [(0.092 * s, -.12, P["waist"] - .025), (0.112 * s, -.12, P["waist"] - .075), (0.143 * s, -.10, P["waist"] - .135)], [(0.1 * s, -1, 0), (0.6 * s, -1, 0)], 0.0036, 0.0030, mat, 0.008))
        c = [(0.040 * s, .1, .925), (0.108 * s, .1, .922), (0.104 * s, .1, .815), (0.074 * s, .1, .800), (0.044 * s, .1, .815)]
        out.append(R.ribbon("bolsillo-atras", b, c + [c[0]], (0.1 * s, 1, 0), 0.0017, 0.0018, mat, 0.006, 1))
    out.append(R.ribbon("bragueta", b, [(0.004, -.14, P["waist"] - .01), (0.004, -.14, .90), (0.0, -.14, .862)], (0, -1, 0), 0.0022, 0.0018, mat, 0.008))
    return out


# ── Lale ───────────────────────────────────────────────────────────────────────────────────────────────────────────

def ropa_lale():
    negro, crema, vaq = R.material("negro", NEGRO, .88), R.material("crema", CREMA, .80), R.material("vaquero", VAQUERO, .90)
    metal, gris = R.material("metal", 0xa9a7a6, .40, .30), R.material("ribete", 0x6d6a72, .8)
    oscuro = R.material("correa", 0x2b2930, .75)
    J = dict(name="chaqueta", hem=0.955, band=0.048, wrist=0.932, neck=1.530, ribs=0.0011, folds=0.0125, ink=.62,
             side=.160,
             torso=[(0.93, .160, .116, 0), (0.958, .161, .117, 0), (1.000, .161, .117, 0), (1.022, .167, .127, -.002), (1.07, .171, .133, -.004), (1.18, .170, .128, -.004), (1.30, .174, .124, 0), (1.385, .177, .117, .006), (1.435, .172, .106, .010), (1.468, .157, .095, .012), (1.500, .112, .084, .010), (1.525, .076, .074, .008), (1.56, .066, .068, .006)],
             sleeve=(.047, .049, .054, .052, .037))
    c = R.jacket(J)
    yoke = 1.335
    R.slice_at(c, (0, -.12, yoke), (0, .146, 1))
    R.slice_at(c, (0, 0, J["hem"] + J["band"]), (0, 0, 1))
    c.data.materials.clear()
    c.data.materials.append(con_pliegues(negro))
    c.data.materials.append(con_pliegues(crema))
    by_face(c, lambda p, n: (p[:, 2] < yoke - .146 * (p[:, 1] + .12)) & (p[:, 2] > J["hem"] + J["band"]) & (manga_por_cara(c) < .5))
    b = R.bvh_of([c])
    out = [c, R.stand_collar(dict(base=1.505, height=.054, rx=.074, ry=.074, cy=.006, flare=.34), negro)]
    bc = R.bvh_of(out)
    front = [(0, -.14, z) for z in np.linspace(1.528, .962, 30)]
    out.append(R.ribbon("tapeta", bc, front, (0, -1, .1), .0085, .0022, negro, .008, 6))
    b2 = R.bvh_of(out)
    line = [R.land(b2, p, (0, -1, 0))[0] + Vector((0, -.0012, 0)) for p in front]
    out.append(R.zip_teeth("cremallera", line, (1, 0, 0), (0, -1, 0), metal))
    out.append(R.zip_pull("tirador", line[1] + Vector((0, -.003, 0)), metal, 1.0))
    # piping along the raglan seams behind, chest pocket line and hand pockets
    for s in (1, -1):
        out.append(R.ribbon("ribete", b, [(.075 * s, .10, 1.497), (.120 * s, .10, 1.445), (.150 * s, .10, 1.385), (.166 * s, .09, 1.312)], [(.1 * s, 1, .7), (.4 * s, 1, .2)], .0014, .0016, gris, .008))
        out.append(R.ribbon("bolsillo-chaqueta", b, [(.096 * s, -.13, 1.165), (.110 * s, -.13, 1.110), (.122 * s, -.13, 1.055)], (.45 * s, -1, 0), .0048, .0036, negro, .008))
    out.append(R.ribbon("costura-pecho", b, [(x, -.14, 1.188) for x in np.linspace(.012, .125, 8)], (.15, -1, 0), .0010, .0010, R.material("pespunte", 0x9b968f, .9), .008))
    im = letters([("CAST", 14, 6, 150), ("LOVE", 14, 146, 150), ("TEC", 178, 338, 96)], 460, 460, NEGRO, (92, 394, 50))
    ImageDraw.Draw(im).line([(16, 316), (440, 316)], fill=(*[int(v) for v in rgb(0x8d8984)], 255), width=4)
    out.append(decal("rotulo", b, im, (.062, -.13, 1.262), .092, .092, base=CREMA))
    side = letters([("CASTLOVE", 6, 12, 82)], 480, 120, CREMA).rotate(90, expand=True)
    out.append(decal("rotulo-manga", b, side, (.28, 0, 1.285), .026, .150, d=(1, -.12, 0), n=(6, 24), base=NEGRO))
    # the backpack's straps: over each shoulder, down the front and under the arm
    for s in (1, -1):
        pth = [(.112 * s, .085, 1.425), (.118 * s, .045, 1.475), (.120 * s, 0, 1.49), (.124 * s, -.055, 1.462), (.128 * s, -.12, 1.40), (.130 * s, -.13, 1.32), (.140 * s, -.12, 1.225)]
        out.append(R.ribbon("tirante", b, pth, [(0, .8, 1), (0, .2, 1), (0, -.3, 1), (.1 * s, -1, .4), (.2 * s, -1, 0), (.45 * s, -1, 0)], .0165, .0050, oscuro, .008, 4))
        bt = R.bvh_of(out[-1:])
        q, _ = R.land(bt, (.129 * s, -.13, 1.345), (.2 * s, -1, 0))
        out.append(R.boxes("hebilla", [(q + Vector((dx, -.002, dz)), (w, 0, 0), (0, .0022, 0), (0, 0, h)) for dx, dz, w, h in ((0, .013, .020, .0026), (0, -.013, .020, .0026), (.018, 0, .0026, .0150), (-.018, 0, .0026, .0150), (0, 0, .016, .0020))], R.material("hebilla", 0x4a484e, .45, .5)))
        out.append(R.ribbon("cinta", R.bvh_of([c]), [(.132 * s, -.13, 1.30), (.127 * s, -.13, 1.25), (.131 * s, -.13, 1.19)], (.3 * s, -1, 0), .0060, .0030, oscuro, .008))
    T = dict(waist=1.0, waistR=.152, waistD=.107, hem=.050, legs=(.160, .084, .071, .071, .075), folds=.0145, ink=.74)
    t = R.trousers(T)
    t.data.materials.clear()
    t.data.materials.append(con_pliegues(vaq))
    out.append(t)
    bt = R.bvh_of([t])
    hilo = R.material("costura", 0x1b191e, .95)
    out += costuras_pantalon(T, bt, hilo)
    for s in (1, -1):
        d = Vector((s, -.10, 0))
        out += R.patch("cargo", bt, [(.21 * s, -.075, .765), (.21 * s, .070, .765), (.21 * s, .066, .595), (.21 * s, -.070, .595)], d, .0095, vaq, flap=.24)
        out.append(R.ribbon("tapa", R.bvh_of(out[-2:]), [(.21 * s, y, .727) for y in np.linspace(-.075, .070, 9)], d, .0009, .0010, hilo, .01))
    # high-top sneakers in black and off-white panels
    def paint(p):
        x, y, z = np.abs(p[:, 0] - .003), p[:, 1], p[:, 2]
        top = x < .031 - .10 * np.maximum(-.075 - y, 0)
        toe = (y < -.178) | (y < -.070) & (z < .052 - .30 * np.maximum(y + .115, 0)) & ~top                # the bumper round the toe
        lace = top & (y > -.112) & (y < -.022) & (z > .050)                                                              # eyestay and tongue
        wing = (y > -.118) & (y < -.045) & (z > .050 + .80 * (y + .118)) & (x > .026)
        ank = z > .098 + .30 * np.maximum(-y - .005, 0)
        heel = (y > .058 + .45 * np.maximum(.075 - z, 0))
        bar = (np.abs((z - .062) - .45 * (y - .012)) < .0085) & (y > -.052) & (y < .060)                   # a plain slanted bar
        return (toe | lace | wing | ank | heel | bar).astype(int)
    Z = dict(top=.150, soleH=.030, paint=paint, sole=R.material("suela", 0xd6cfc4, .7), outsole=R.material("piso", 0x2a282d, .85), lace=R.material("cordones", 0x1c1a1f, .85))
    for s in (1, -1):
        out.append(R.shoe(Z, s, (0xd6cec3, 0x232127)))
    im = np.clip(weave(640, 560, 0xd9d2c4, 4, 3), 0, 255)
    y0, y1, x0, x1 = 205, 530, 150, 415
    im[y0:y1, x0:x1] = weave(y1 - y0, x1 - x0, AZUL, 3, 4)
    pil = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(pil)
    d.polygon([(150, 440), (205, 418), (252, 446), (330, 470), (415, 462), (415, 482), (320, 488), (240, 468), (200, 440), (150, 462)], fill=(226, 232, 234))
    d.line([(262, 300), (240, 350), (232, 418)], fill=(120, 158, 182), width=4)
    d.line([(4, 26), (556, 26)], fill=(176, 168, 154), width=3)
    lona = R.material("lona", 0xd9d2c4, .95)
    todo = R.bvh_of([c, t])
    out += R.tote(dict(at=(.298, .110, 1.235), across=(-.12, 1, 0), size=(.285, .350, .050), shoulder=(.158, .004, 1.480)), lona, R.image("bolsa", np.asarray(pil)), R.bvh_of([c]))
    return out


# ── Josedrilo ──────────────────────────────────────────────────────────────────────────────────────────────────────

def ropa_josedrilo():
    cu = np.clip(weave(1024, 1024, CUERO, 4, 2, .45, 0x5c4b42), 0, 255).astype(np.uint8)
    g = np.random.default_rng(12)
    fy, fx = np.fft.fftfreq(1024)[:, None] * 1024, np.fft.fftfreq(1024)[None] * 1024
    q = np.maximum(np.hypot(fx * .50 + fy * .30, fy * 1.0 - fx * .45), 1)
    v = np.fft.ifft2(np.fft.fft2(g.normal(size=(1024, 1024))) * q ** -1.9 * (q > 4)).real
    v = np.exp(-(v / v.std() / .34) ** 2) * np.clip(np.roll(v, 300, 1) / v.std() + .1, 0, 1)   # where the wave crosses zero: thin lines
    cu = np.clip(cu * (1 - .48 * v[..., None]) + rgb(0x8d7668) * .48 * v[..., None], 0, 255).astype(np.uint8)
    cuero = R.material("cuero", rough=.68, img=R.image("cuero", cu))
    ribete, laton = R.material("cuero-borde", 0x3a2e29, .5), R.material("laton", LATON, .42, .30)
    neg, marron, hilo = R.material("algodon", 0x272424, .92), R.material("sarga", MARRON, .88), R.material("costura", 0x2f201a, .95)
    J = dict(name="chaqueta", hem=1.005, band=0.036, wrist=0.936, neck=1.505, folds=0.0125, ink=.60,
             side=.162,
             torso=[(0.98, .166, .125, -.002), (1.005, .167, .126, -.002), (1.04, .167, .126, -.002), (1.12, .167, .124, -.002), (1.22, .168, .122, 0), (1.32, .175, .120, .002), (1.385, .178, .115, .006), (1.435, .173, .105, .010), (1.468, .158, .095, .012), (1.500, .114, .084, .010), (1.525, .080, .076, .008), (1.56, .070, .070, .006)],
             sleeve=(.045, .047, .051, .048, .043),
             gap=lambda z: np.interp(z, [1.00, 1.15, 1.30, 1.42, 1.50], [.074, .064, .054, .052, .060]))
    c = R.jacket(J)
    c.data.materials.clear()
    c.data.materials.append(con_pliegues(cuero))
    b = R.bvh_of([c])
    seam = []
    tronco = R.bvh_where(c, lambda p: abs(p.x) < J["side"] - .003)
    g = J["gap"]
    for s in (1, -1):
        seam.append(R.ribbon("canesu", tronco, [(x * s, -.13, 1.345) for x in np.linspace(.060, .160, 8)], (.2 * s, -1, 0), .0022, .0020, ribete, .008))
        seam.append(R.ribbon("armilla", b, [(.150 * s, -.03, 1.475), (.166 * s, -.09, 1.43), (.165 * s, -.10, 1.355)], [(.3 * s, -.3, 1), (.4 * s, -1, .3), (.3 * s, -1, 0)], .0020, .0020, ribete, .008))
        seam.append(R.ribbon("armilla", b, [(.150 * s, .03, 1.475), (.166 * s, .10, 1.43), (.165 * s, .11, 1.355)], [(.3 * s, .3, 1), (.4 * s, 1, .3), (.3 * s, 1, 0)], .0020, .0020, ribete, .008))
        seam.append(R.ribbon("costura-atras", b, [(.112 * s, .14, 1.385), (.106 * s, .14, 1.20), (.098 * s, .14, 1.045)], (.2 * s, 1, 0), .0018, .0018, ribete, .010))
        seam.append(R.ribbon("bolsillo", b, [(.106 * s, -.13, 1.185), (.117 * s, -.13, 1.130), (.126 * s, -.13, 1.075)], (.45 * s, -1, 0), .0052, .0040, ribete, .008))
        mx, my = R.arm_centre(.984)
        ring = [(mx * s + .09 * math.cos(a), my + .09 * math.sin(a), .984) for a in np.linspace(0, 2 * math.pi, 40)]
        seam.append(R.ribbon("puno", b, ring, [(math.cos(a), math.sin(a), 0) for a in np.linspace(0, 2 * math.pi, 40)], .0022, .0022, ribete, .008, 1, far=.06))
        broches = []
        for a in (-1.15, -.35):
            d = Vector((math.cos(a) * s, math.sin(a), 0))
            p, _ = R.land(b, (mx * s, my, .960), d, .09, .12)
            t = Vector((-d.y, d.x, 0))
            broches.append((p + d * .0006, t * .0042, d * .0014, (0, 0, .0042)))
        seam.append(R.boxes("broche", broches, R.material("broche", 0x5d4a3a, .45, .4)))
    seam.append(R.ribbon("canesu-atras", tronco, [(x, .14, 1.392) for x in np.linspace(-.160, .160, 14)], [(-.4, 1, 0), (0, 1, 0), (.4, 1, 0)], .0022, .0020, ribete, .010))
    a0 = 0.62
    seam.append(R.ribbon("cinturilla", tronco, [(.24 * math.sin(a), -.20 * math.cos(a), 1.041) for a in np.linspace(a0, 2 * math.pi - a0, 90)], [(math.sin(a), -math.cos(a), 0) for a in np.linspace(a0, 2 * math.pi - a0, 90)], .0022, .0022, ribete, .010, 2, far=.10, reach=.24))
    teeth = []
    for s in (1, -1):
        ed = [(float(g(z)) * s, z) for z in np.linspace(1.008, 1.478, 40)]
        P = [R.land(b, (x + .003 * s, -.13, z), (0, -1, 0))[0] + Vector((-.004 * s, .0006, 0)) for x, z in ed]
        teeth.append(R.cord("cinta", [p + Vector((.0012 * s, .001, 0)) for p in P], .0042, R.material("cinta", 0x1a1513, .8), 6))
        teeth.append(R.zip_teeth("cremallera", [p + Vector((-.0024 * s, -.0022, 0)) for p in P], (1, 0, 0), (0, -1, 0), laton, .0048, (.0030, .0022, .0014)))
    P0 = P[1]
    teeth.append(R.zip_pull("tirador", P0 + Vector((0, -.004, .016)), laton, .9))
    R.thick(c, .0045)
    cuello = R.shirt_collar(dict(base=1.512, rx=.068, ry=.070, cy=.006, rise=.038, fall=.052, out=.014, wrap=2.42, point=.80), cuero, b)
    for o in (c, cuello):
        planar(o, .62)
    out = [c, cuello] + seam + teeth
    K = dict(hem=.980, neck=1.492, folds=.0075, torso=[(.955, .158, .113, -.002), (.985, .157, .112, -.002), (1.10, .152, .110, -.002), (1.25, .150, .107, 0), (1.38, .150, .100, .004), (1.44, .140, .086, .008), (1.48, .098, .072, .008), (1.53, .066, .062, .004)])
    k = R.tee(K)
    k.data.materials.clear()
    k.data.materials.append(con_pliegues(neg))
    out.append(k)
    bk = R.bvh_of([k])
    ring = [(.12 * math.sin(a), .008 - .12 * math.cos(a), 1.492 - .022 * math.cos(a) * .9 - .012) for a in np.linspace(0, 2 * math.pi, 60)]
    out.append(R.ribbon("cuello-camiseta", bk, ring, [(math.sin(a), -math.cos(a), .5) for a in np.linspace(0, 2 * math.pi, 60)], .0065, .0026, neg, .006, 2))
    T = dict(waist=1.0, waistR=.152, waistD=.107, hem=.050, legs=(.160, .079, .064, .060, .064), folds=.0135, ink=.72)
    t = R.trousers(T)
    t.data.materials.clear()
    t.data.materials.append(con_pliegues(marron))
    out.append(t)
    out += costuras_pantalon(T, R.bvh_of([t]), hilo)
    Z = dict(top=.140, rough=.85, soleH=.030, paint=lambda p: ((np.abs(p[:, 0] - .003) < .027) & (p[:, 1] < -.012) & (p[:, 1] > -.100) & (p[:, 2] > .05) | (p[:, 1] > .066) | (p[:, 1] < -.128) | (p[:, 2] > .125)).astype(int),
             sole=R.material("suela", 0xb3a294, .75), outsole=R.material("piso", 0x6d5c50, .9), lace=R.material("cordones", 0x1a181a, .9))
    for s in (1, -1):
        out.append(R.shoe(Z, s, (LONA, 0x292321)))
    return out


MENOS = {"cuerpo": .36, "pantalon": .34, "camiseta": .30}
PELO = {"lale": pelo_lale, "josedrilo": pelo_josedrilo}
ROPA = {"lale": ropa_lale, "josedrilo": ropa_josedrilo}


# ── The whole person ───────────────────────────────────────────────────────────────────────────────────────────────
# Head and hands come from the CC0 base body, sculpted with persona_realista's tools; everything else is above.

CARAS = {
    "lale": dict(base="hombre", craneo=.87, armX=R.ARM_X, skin=0xcd9a80, eyes=0x2a1a12, eyeTex=True, eyeScale=1.0, eyeBack=.0010, lidsOver=True, gazeUp=1.0, irisDeg=27, pupilDeg=11, eyeWhite=(.80, .77, .74), nostril=.45,
                 smile=.35, neckSlim=.24, teeth=(.0092, .0100), teethLow=.0038, openW=.035, teethW=.034, mouthR=.085, bagW=.036, smileCurve=.0100, lipW=.048, lipUp=.0040, lipLo=.0098, lipColor=0xa8625a, lipAlpha=.58, teethColor=0xf0ebe2, lowerFace=.0085,
                 browColor=0x17120f, browArch=.95, browPeak=1.35, browY=.0193, browThick=.0056, browIn=.0145, browOut=.0630, browTail=.0050, browSlope=.0040, browNoise=.25, browHairs=.20, browFade=.009, browSoft=.0014, browAlpha=.97, lashW=.0025, creaseA=.5,
                 fold=.34, foldOut=.006, crow=.12, blush=.10, shadows=[("eye", -.013, .009, .007, .006, .26), ("nose_tip", .0115, .012, .0045, .014, .12), ("mouth", 0, -.026, .016, .0045, .30), ("cheek", .012, -.028, .013, .018, 0)], blushColor=0xa85a48, rosy=.05,
                 face=[("scale", "jaw", (.05, .08, .05), (.89, 1, 1), (-.062, 0, 0)), ("scale", "eye", (.016, .02, .012), (1.07, 1, 1)), ("move", "nose_tip", (.014, .016, .012), (0, 0, .0022)), ("move", "jaw", (.016, .05, .030), (-.0035, 0, 0), (.012, 0, .010)),
                       ("scale", "chin", (.026, .03, .018), (.80, 1, 1)), ("move", "chin", (.014, .02, .012), (0, -.0028, -.0030)),
                       ("move", "cheek", (.015, .03, .013), (.0020, -.0030, .0030), (.006, .004, 0)),
                       ("scale", "nose_tip", (.012, .013, .010), (.94, 1, 1), (0, .004, 0)),
                       ("move", "corner", (.016, .016, .012), (.0030, .0010, .0040)), ("scale", "mouth", (.060, .035, .020), (1.14, 1, 1)), ("scale", "ala", (.010, .014, .010), (.88, 1, 1)),
                       ("move", "eye", (.012, .02, .0042), (0, -.0010, .0064), (0, -.01, -.0108)), ("move", "eye", (.012, .02, .0038), (0, -.0009, -.0019), (0, -.008, .0085))]),
    "josedrilo": dict(base="hombre", craneo=.92, armX=R.ARM_X, skin=0xb88668, eyes=0x33221a, eyeTex=True, eyeScale=.96, eyeBack=.0010, lidsOver=True, gazeUp=1.0, irisDeg=28, pupilDeg=12, eyeWhite=(.78, .74, .70), nostril=.45, nostrilZ=1.6078,
                      neckSlim=.20, smile=.4, lipCurve=.0030, lipW=.035, lipUp=.0046, lipLo=.0080, lipColor=0x8e5444, lipAlpha=.60, mouthLine=.80, lowerFace=.0140,
                      browColor=0x1c120d, browArch=.62, browPeak=1.5, browY=.0145, browThick=.0058, browIn=.0128, browOut=.0620, browTail=.0050, browSlope=.0045, browInner=-.0010, browNoise=.25, browHairs=.22, browFade=.008, browSoft=.0014, browAlpha=.97, lashW=.0027, creaseA=.5,
                      fold=.16, foldOut=.014, stubble=.10, beardColor=0x3a2a22, blush=.04, shadows=[("eye", -.013, .009, .007, .006, .34), ("nose_tip", .0110, .014, .0045, .016, .16), ("mouth", 0, -.0175, .015, .0040, .34), ("cheek", .010, -.030, .014, .020, 0)], blushColor=0xa85a48,
                      face=[("scale", "jaw", (.05, .08, .05), (.82, 1, 1), (-.062, 0, 0)), ("move", "jaw", (.016, .05, .035), (-.0050, 0, 0), (.016, 0, .045)), ("move", "jaw", (.014, .03, .014), (.0020, -.004, -.0020), (-.012, 0, -.006)),
                            ("move", "cheek", (.018, .03, .016), (-.0040, .0015, 0), (0, 0, -.016)), ("move", "cheek", (.014, .03, .012), (.0010, -.0015, .0020), (.012, .004, .008)),
                            ("scale", "chin", (.030, .03, .022), (.76, 1, 1)), ("move", "jaw", (.022, .045, .022), (-.0060, 0, 0), (-.014, -.02, -.004)), ("move", "chin", (.018, .02, .014), (0, -.0050, -.0020)), ("move", "bridge", (.008, .02, .018), (0, -.0026, 0), (0, 0, -.010)),
                            ("scale", "nose_tip", (.012, .013, .010), (.88, .92, 1), (0, .004, 0)), ("move", "nose_tip", (.010, .012, .009), (0, -.0012, -.0030)),
                            ("move", "corner", (.011, .015, .008), (.0036, .0028, .0080)), ("moveL", "corner", (.009, .013, .008), (.0008, 0, .0016)), ("scale", "mouth", (.030, .016, .014), (1.10, .78, .92), (0, .006, 0)),
                            ("move", "eye", (.012, .02, .0042), (0, -.0008, .0040), (0, -.01, -.0108)), ("move", "eye", (.012, .02, .0038), (0, -.0007, -.0046), (0, -.008, .0085))]),
}


OJO = (.0347, -.118, 1.650)

# The last touch over the sculpted face, in metres: `largo` lowers what is under the eyes (from, to, how much); the rest are
# smooth pushes (centre, radii, move) with their mirror on the other side. The eye and its lids never move.
RETOQUES = {
    "lale": dict(largo=(1.643, 1.612, .0045), ojos=1.15, dorso=(1.652, 1.6195), contorno=((1.520, 1), (1.538, 1.02), (1.553, .93), (1.566, .945), (1.580, .965), (1.600, .985), (1.620, 1)),
                 nariz=((1.594, 1), (1.602, 1.10), (1.609, 1.16), (1.616, 1.02), (1.624, .80), (1.636, .70), (1.648, .82), (1.660, 1)), empujes=[
        ((0, -.148, 1.574), (.036, .040, .018), (0, .0048, 0)), ((0, -.158, 1.616), (.018, .030, .012), (0, .0020, 0)),       # lips and nose, back to the sheet's profile
        ((.068, -.055, 1.626), (.024, .050, .018), (.0040, 0, 0)),                                                         # cheekbones
        ((.060, -.020, 1.585), (.024, .040, .018), (.0045, 0, 0)),                                                         # the jaw's angle
        ((.031, -.128, 1.584), (.014, .030, .012), (.0036, 0, .0022)),                                                      # the smile's ends, up
        ((.078, -.030, 1.692), (.030, .070, .024), (-.0060, 0, 0))]),                                                      # temples
    "josedrilo": dict(largo=None, ojos=1, dorso=(1.652, 1.6185), contorno=((1.520, 1), (1.538, 1.02), (1.553, .935), (1.566, .955), (1.580, .975), (1.600, .99), (1.620, 1)),
                      nariz=((1.594, 1), (1.602, 1.06), (1.609, 1.12), (1.616, 1.00), (1.624, .80), (1.636, .70), (1.648, .82), (1.660, 1)), empujes=[
        ((.068, -.045, 1.628), (.028, .055, .024), (.0085, 0, 0)), ((.078, -.030, 1.692), (.030, .070, .024), (-.0025, 0, 0)),      # cheekbones as wide as the forehead
        ((0, -.148, 1.574), (.036, .040, .018), (0, .0026, 0)), ((0, -.158, 1.614), (.018, .030, .012), (0, .0020, 0)),
        ((.028, -.135, 1.579), (.020, .030, .014), (.0066, .0010, .0010)),                                                         # a wider mouth
        ((.058, -.070, 1.578), (.024, .050, .022), (.0040, 0, 0))]),                                                       # and the face beside it
}


NARIZ = [((.021, -.128, 1.632), (.007, .012, .013), (0, -.0022, 0)),                                                         # no hollow beside the bridge
         ((.011, -.150, 1.609), (.007, .012, .006), (0, 0, -.0016)), ((0, -.156, 1.607), (.0055, .012, .006), (0, 0, -.0011))]      # wings a little down, and the tip with them


def curva(z, puntos, r):
    """The table `puntos` (height, factor) read at z, its corners rounded over r metres."""
    return sum(np.interp(z + t * r, *zip(*puntos)) for t in (-1, -.5, 0, .5, 1)) / 5


def retocar(c, T, ojo_entero=False):
    """`c` with the touches in T; an eye (`ojo_entero`) only stretches sideways, like the lids round it."""
    d = np.zeros_like(c)
    if T["largo"]:
        z0, z1, k = T["largo"]
        d[:, 2] -= k * ss(z0, z1, c[:, 2]) * ss(1.500, 1.535, c[:, 2]) * ss(.02, -.05, c[:, 1])
    k = curva(c[:, 2], T["nariz"], .003) - 1                      # the nose: a thin bridge that opens into the tip and the wings
    d[:, 0] += c[:, 0] * k * ss(.030, .012, np.abs(c[:, 0])) * ss(-.118, -.130, c[:, 1])
    k = curva(c[:, 2], T["contorno"], .010) - 1                   # the face's outline: down to the lower lip, and steeper to the chin
    d[:, 0] += c[:, 0] * k * ss(.026, .046, np.abs(c[:, 0])) * ss(.010, -.030, c[:, 1])
    for p, r, m in T["empujes"] + NARIZ:
        for s in (1, -1):
            w = np.exp(-(((c - (s * p[0], *p[1:])) / r) ** 2).sum(1))
            d += w[:, None] * (s * m[0], *m[1:]) * (.5 if p[0] == 0 else 1)
    ojo = np.stack([np.where(c[:, 0] < 0, -OJO[0], OJO[0]), *(np.full(len(c), v) for v in OJO[1:])], 1)
    q = (((c - ojo) / (.020, .030, .0120)) ** 2).sum(1)
    d *= 0 if ojo_entero else ss(.7, 2.4, q)[:, None]
    d[:, 0] += (c - ojo)[:, 0] * (T["ojos"] - 1) * (1 if ojo_entero else ss(5.0, 1.2, q) * ss(.001, .012, np.abs(c[:, 0])))
    return c + d


def dorso_recto(c, z0, z1):
    """`c` with the nose's ridge straight from its root (z0) to its tip (z1), and the tip turned up a little."""
    z = np.arange(1.590, 1.670, .0005)
    eje = c[(np.abs(c[:, 0]) < .0025) & (c[:, 1] < -.125)]
    y = np.array([eje[np.abs(eje[:, 2] - t) < .0025, 1].min(initial=np.inf) for t in z])
    y = np.interp(z, z[np.isfinite(y)], y[np.isfinite(y)])
    en = lambda t: float(np.interp(t, z, y))
    punta = en(z1) - .0010
    meta = np.interp(z, (z1 - .020, z1 - .013, z1 - .006, z1, z0), (en(z1 - .020), punta + .0085, punta + .0018, punta, en(z0)))
    meta[(z < z1 - .020) | (z > z0)] = y[(z < z1 - .020) | (z > z0)]
    meta = np.convolve(np.pad(meta - y, 5, mode="edge"), np.ones(11) / 11, mode="valid")
    c = c.copy()
    c[:, 1] += np.interp(c[:, 2], z, meta, 0, 0) * ss(.017, .003, np.abs(c[:, 0])) * ss(-.125, -.135, c[:, 1])
    return c


def quitar(o, fuera):
    """Deletes the vertices marked in `fuera`."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.where(fuera)[0]], context="VERTS")
    bm.to_mesh(o.data)
    bm.free()


def luz_suave(body, eyes):
    """Under the game's light from above the eye sockets go black and the lower face dims: there the normals lean towards a
    plain oval's, and those of the lower face, which the sheet draws as light as the forehead, a little up and forward."""
    c, n = R.coords(body), R.normals(body)
    t = (c - (0, -.020, 1.625)) / np.array([.080, .125, .135]) ** 2
    t /= np.linalg.norm(t, axis=1)[:, None]
    ex, _, ez = np.abs((R.coords(eyes[0]).min(0) + R.coords(eyes[0]).max(0)) / 2)
    mancha = lambda x, z, a, b: np.exp(-((np.abs(c[:, 0]) - x) / a) ** 2 - ((c[:, 2] - z) / b) ** 2)
    k = .75 * np.clip(mancha(ex, ez - .012, .024, .018) + mancha(ex - .008, ez + .012, .020, .012), 0, 1) * ss(-.035, -.075, c[:, 1])
    v = n + (t - n) * k[:, None]
    baja = .45 * ss(1.655, 1.605, c[:, 2]) * ss(1.505, 1.535, c[:, 2]) * ss(.03, -.05, c[:, 1]) * ss(-.75, -.45, n[:, 2])
    v += baja[:, None] * np.stack([0 * baja, -.75 * ss(0, -.45, n[:, 1]), .65 + 0 * baja], 1)
    body.data.normals_split_custom_set_from_vertices((v / np.linalg.norm(v, axis=1)[:, None]).tolist())


def piel_de_tela(o, body, Q):
    """A garment's weights: the skin's under it, but an arm only moves its sleeve and the trunk only the body. (At rest
    they touch, and the nearest skin of a flank is the arm's.)"""
    Q.with_skin(o, body, 10)
    W, z, m = Q.vgroup_weights(o), R.coords(o)[:, 2], R.sleeve_of(o)
    lado = R.coords(o)[:, 0] > 0
    brazo = [f"{p}{s}" for p in ("Shoulder", "Forearm", "Hand") for s in ("Left", "Right")]
    antebrazo = ss(1.205, 1.135, z)
    A = {j: np.zeros(len(z)) for j in Q.JOINTS}
    for s, k in (("Left", lado), ("Right", ~lado)):
        A[f"Shoulder{s}"], A[f"Forearm{s}"] = k * (1 - antebrazo), k * antebrazo
    B = {j: (0 if j in brazo else 1) * W[j] for j in Q.JOINTS}
    t = sum(B.values())
    pecho, cadera = ss(1.16, 1.30, z), ss(1.06, .97, z)              # where only the arm was near
    F = {"Chest": pecho, "Hips": cadera, "Back": 1 - pecho - cadera}
    k = ss(.1, .5, t)
    o.vertex_groups.clear()
    for j in Q.JOINTS:
        w = m * A[j] + (1 - m) * (B[j] / np.maximum(t, 1e-6) * k + F.get(j, 0) * (1 - k))
        g = o.vertex_groups.new(name=j)
        for i in np.where(w > .01)[0]:
            g.add([int(i)], float(w[i]), "REPLACE")


def cada_pierna(o, Q):
    """Under the crotch a trouser leg only follows its own leg."""
    W, c = Q.vgroup_weights(o), R.coords(o)
    k = ss(.86, .81, c[:, 2])
    for p in ("Thigh", "Shin", "Foot"):
        for s, otra in (("Left", c[:, 0] < 0), ("Right", c[:, 0] >= 0)):
            a, b = f"{p}{s}", f"{p}{'Right' if s == 'Left' else 'Left'}"
            for i in np.where(otra & (k > 0) & (W[a] > 0))[0]:
                i, d = int(i), float(W[a][i] * k[i])
                o.vertex_groups[a].add([i], -d, "ADD")
                o.vertex_groups[b].add([i], d, "ADD")


def tronco_de(o):
    """A garment without its sleeves, for what is sewn on the body of it."""
    q = o.copy()
    q.data = o.data.copy()
    quitar(q, R.sleeve_of(o) > .5)
    return q


def aligerar(body, ropa):
    """For the phone: fewer triangles where no fold or feature needs them, and the small pieces as one."""
    for o in [body] + ropa:
        k = MENOS.get("cuerpo" if o is body else o.name.split(".")[0])
        if k:
            R.apply_mod(o, "DECIMATE", ratio=k)
    grande = [o for o in ropa if "Col" in o.data.attributes]
    menudo = [o for o in ropa if o not in grande]
    for o in menudo:
        if not o.data.uv_layers:
            o.data.uv_layers.new(name="UVMap")
        o.data.uv_layers[0].name = "UVMap"
    r = R.join(menudo)
    r.name = "detalles"
    return grande + [r]


def desnudo(pid):
    """The body without hair or clothes, sculpted and painted, with its eyes and teeth. Needs persona_realista's base bundle open."""
    import persona_realista as Q
    P = CARAS[pid]
    Q.BASE_LEVEL = 2
    body, eyes, _ = Q.body_mesh(P["base"])
    body, eyes = Q.fit_to_skeleton(body, eyes, P["base"], P)
    Q.sculpt(body, eyes, P)
    c = R.coords(body)                                             # the sheets' skulls are lower over the brow
    k = P["craneo"]
    c[:, 2] = np.where(c[:, 2] > 1.668, 1.668 + (c[:, 2] - 1.668) * k, c[:, 2])
    R.put(body, c)
    R.Skull.C, R.Skull.A = np.array([0, -.034, 1.668 + .012 * k]), np.array([.083, .106, .101 * k])
    Q.face_to_head(body)
    for e in eyes:
        Q.rigid(e, "Head")
    Q.skin_material(body, P, Q.paint_skin(body, eyes, P))
    Q.eye_material(eyes, P)
    teeth = Q.build_teeth(P)[:1] if P.get("teeth") else []         # (only the upper row shows)
    for o in teeth:                                                # behind the lips, and not glowing
        R.put(o, R.coords(o) + (0, .0042, .0016))
        o.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = .06
    body.data.materials[0].use_backface_culling = True             # drawn on both sides, its folds show as dark dots
    if pid in RETOQUES:
        for o in [body] + teeth:                                   # (painted before)
            R.put(o, retocar(R.coords(o), RETOQUES[pid]))
        R.put(body, dorso_recto(R.coords(body), *RETOQUES[pid]["dorso"]))
        for o in eyes:
            R.put(o, retocar(R.coords(o), RETOQUES[pid], True))
    else:                                                          # (the woman's base has its face elsewhere: its touches are a `molde`)
        Q.molde(body, eyes, P)
    R.Skull.skin = R.bvh_of([body])[0]
    return body, eyes, teeth


def persona(pid, con_ropa=True):
    """Build the whole figure on the game's skeleton."""
    import bpy
    import persona_realista as Q
    body, eyes, teeth = desnudo(pid)
    pelo = PELO[pid]()
    for o in pelo:
        Q.rigid(o, "Head")
    ropa = ROPA[pid]() if con_ropa else []
    telas = {o.name: o for o in ropa if o.name in ("chaqueta", "pantalon", "camiseta", "cuello")}
    for n, o in telas.items():
        if n in ("chaqueta", "camiseta"):
            piel_de_tela(o, body, Q)
        else:
            Q.with_skin(o, body, 10)
        if n == "pantalon":
            cada_pierna(o, Q)
    vest = [(telas[k], R.coords(telas[k])[::7]) for k in ("chaqueta", "pantalon", "camiseta") if k in telas]
    tronco = tronco_de(telas["chaqueta"]) if ropa else None
    for o in ropa:
        c = R.coords(o)
        if o in telas.values():
            continue
        if o.name.startswith("zapato"):
            Q.rigid(o, "FootLeft" if c[:, 0].mean() > 0 else "FootRight")
        elif o.name.startswith(("bolsa", "asa")):                  # the bag hangs from the trunk
            Q.rigid(o, "Chest")
        else:                                                      # the rest goes with the cloth it lies on
            q = min(vest, key=lambda t: np.linalg.norm(t[1] - c[len(c) // 2], axis=1).min())[0]
            if o.name.startswith(("rotulo-manga", "puno", "broche", "armilla", "tirante")):
                q = telas["chaqueta"]                              # these follow the sleeve or the shoulder
            elif q is telas["chaqueta"]:
                q = tronco
            Q.with_skin(o, q, 6)
    if tronco:
        import bpy
        bpy.data.objects.remove(tronco)
    if con_ropa:                                                   # under the clothes there is no body
        co = R.coords(body)
        w = Q.vgroup_weights(body)
        mano = (w["HandLeft"] + w["HandRight"] + w["ForearmLeft"] + w["ForearmRight"] > .5) & (co[:, 2] < .975)
        cuello = (co[:, 2] > 1.44) & (np.hypot(co[:, 0], co[:, 1] - .004) < .086) | (co[:, 2] > np.where(np.abs(co[:, 0]) < .085, 1.508, 1.535))
        quitar(body, ~(mano | cuello))
    todo = [body] + eyes + teeth + pelo + (aligerar(body, ropa) if con_ropa else [])
    luz_suave(body, eyes)
    Q.game_rig(todo)
    return todo


if __name__ == "__main__":
    # python tools/blender/personas_lamina.py <bundle.blend> <persona> <salida.blend|glb>      (with the bpy package)
    import sys
    os.environ["PERSONA_SIN_MAIN"] = "1"
    import bpy
    a = sys.argv[1:]
    bpy.ops.wm.open_mainfile(filepath=a[0])
    import persona_realista as Q
    P_ = persona(a[1], len(a) < 4)
    for p in P_:
        print("TRI", p.name, sum(len(f.vertices) - 2 for f in p.data.polygons), len(p.data.materials))
    print("PIEZAS", len(P_), "TRIS", sum(sum(len(f.vertices) - 2 for f in p.data.polygons) for p in P_))
    if a[2].endswith(".glb"):
        Q.export(a[2])
    else:
        bpy.ops.wm.save_as_mainfile(filepath=a[2])
