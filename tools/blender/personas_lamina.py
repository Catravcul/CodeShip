"""Lale and Josedrilo from their character sheets (Berón, 2026-12-26): the wardrobe and hair of each one.

ropa(pid) returns the pieces of the outfit, in Blender space on the game's rest pose; ropa_lamina.py has the tools.
The sheets are not in the repository. No real brand is copied: the jacket's lettering is the game's own.
"""
import json
import math
import os
from pathlib import Path

import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

import ropa_lamina as R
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
    im = letters([("CODE", 14, 6, 150), ("SHIP", 14, 146, 150), ("TEC", 178, 338, 96)], 460, 460, NEGRO, (92, 394, 50))
    ImageDraw.Draw(im).line([(16, 316), (440, 316)], fill=(*[int(v) for v in rgb(0x8d8984)], 255), width=4)
    out.append(decal("rotulo", b, im, (.062, -.13, 1.262), .092, .092, base=CREMA))
    side = letters([("CODESHIP", 6, 4, 92)], 480, 120, CREMA).rotate(90, expand=True)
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


# ── Hair ───────────────────────────────────────────────────────────────────────────────────────────────────────────

# the hairline: how high it is (degrees over the skull's centre) at each angle from the front
LINEA = {
    "lale": [(0, 37), (14, 37), (32, 31), (40, 20), (47, 8), (55, -4), (66, -13), (74, -21), (84, -26), (90, -6), (104, -4), (109, -10), (115, -36), (129, -46), (145, -54), (180, -58)],
    "josedrilo": [(0, 36), (10, 38), (28, 40), (43, 28), (53, 12), (66, -4), (79, -16), (92, -28), (98, -18), (104, -3), (114, -3), (120, -30), (150, -50), (180, -56)],
}


def hairline(pts):
    t, e = zip(*pts)
    return lambda th: np.interp(abs(th), t, e)


def raices(pid):
    """Where the skin takes the hair's colour, so that no skin shows between the roots."""
    line = hairline(LINEA[pid])

    def m(X, Y, Z):
        d = [(v - c) / a for v, c, a in zip((X, Y, Z), R.Skull.C, R.Skull.A)]
        r = np.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2)
        el = np.degrees(np.arcsin(np.clip(d[2] / (r + 1e-9), -1, 1)))
        th = np.degrees(np.arctan2(d[0], -d[1]))
        pelos = 1.6 * np.sin(th * 5.1 + 2 * np.sin(th * .9)) + 1.0 * np.sin(th * 11.7)
        return ss(-3.5, 3.0, el - line(th) + pelos) * (np.abs(th) < 88) * (Z > 1.60) * (r > .88)          # (not inside the eye sockets)
    return m


def pelo_lale():
    """Black, short and messy: the front rises off the forehead and falls to both sides, tapered nape."""
    S, r = R.Skull(), np.random.default_rng(4)
    S.close, S.low, S.slack = .44, -70, .003
    line = hairline(LINEA["lale"])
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
        o = .005 + .014 * float(ss(-30, 25, e1))
        add([(s * (a - g), e0, o * .7), (s * (a - g * .4 + j(3)), e0 * .6 + e1 * .4, o + .007), (s * (a + g * .3), e0 * .25 + e1 * .75, o + .005), (s * (a + g + j(4)), e1, o * .8 + r.uniform(0, .007))], 12, r.uniform(.0062, .0105), .0036)
    for i in range(230):                                           # the crown, falling outwards all round
        a = r.uniform(-180, 180)
        if abs(a) < 48:
            continue
        e1 = r.uniform(24 if abs(a) < 70 else 16 if abs(a) < 128 else -6, 44)
        v = r.uniform(.019, .029) * (.62 if 55 < abs(a) < 130 else 1)
        t = j(26)
        add([(a - t * 1.6, 87, .017), (a - t * .8, 72, v), (a, e1 + 18, v * 1.05), (a + t * .4, e1 + 4, v * .72), (a + t * .7, e1 - 5, v * .48 + r.uniform(0, .008))], 15, r.uniform(.0095, .0160), .0029, .009, 1.0)
    for i in range(240):                                           # the front: up from the hairline and over to its side
        a = r.uniform(-54, 54)
        s = 1 if a > -7 else -1                                    # parted a little to his right
        k = r.random()
        e0 = float(line(a)) + j(2) + 34 * k
        v = r.uniform(.027, .043) * (1 - .30 * k)
        d = r.uniform(24, 46)
        end = a + s * d
        e1 = max(float(line(end)) + r.uniform(6, 20) + 7 * (34 < abs(end) < 66), float(np.interp(abs(end), (28, 42, 54), (40, 24, 8)))) + 8 * k
        lado = 1 - .72 * float(ss(44, 62, abs(end)))                 # close to the head at the temples
        add([(a - s * 3, e0, -.002), (a, e0 + 7, v * .50), (a + s * d * .35, e0 + 12, v), (a + s * d * .75, (e0 + e1) / 2 + 6, v * .95 * (.5 + .5 * lado)), (end, e1, v * .55 * lado), (end + s * j(6), e1 - 5, (v * .36 + r.uniform(0, .010)) * lado)], 18, r.uniform(.0085, .0155) * (1 - .45 * float(ss(36, 52, abs(end)))), .0027, .009, .9)
    for i in range(64):                                            # from the parting out and down over the hairline
        s = 1 if i % 2 else -1
        a = s * r.uniform(13, 55)
        a0 = -6 + (a + 6) * .30
        e = float(line(a))
        add([(a0, 64 + j(5), .012), (a0 + (a - a0) * .3, 60 + j(4), .032), (a0 + (a - a0) * .72, e + 19, .030), (a, e + 5, .017), (a + s * 3, e - r.uniform(1, 8), .006)], 15, r.uniform(.0070, .0130), .0030, .007, 1.7)
    for i in range(26):                                            # the parting: straight back
        a = r.uniform(-20, 8)
        add([(a, float(line(a)) + j(2), -.002), (a + j(4), 50, .020), (a + j(8), 68, .034), (180 + j(40), 82, .024), (180 + j(30), 60, .018)], 15, r.uniform(.0080, .0125), .0044, .010, 1.1)
    for a, bend, drop, w in ((-38, -10, 11, .0042), (-34, -10, 15, .0040), (-30, -15, 13, .0060), (-18, -14, 11, .0055), (-8, -12, 8, .0050), (8, 14, 9, .0050), (18, 16, 12, .0060), (26, 12, 15, .0045), (30, 15, 13, .0060), (38, 10, 11, .0042)):
        add([(a - bend * .8, 52, .016), (a - bend * .2, 50, .030), (a + bend * .5, 42, .026), (a + bend, 42 - drop, .012), (a + bend * 1.1, 37 - drop, .010)], 12, w * .8, .0030)
    for i in range(34):                                            # loose ones that stand out of the mass and curl back
        a = r.uniform(-180, 180)
        t = r.choice((-1, 1)) * r.uniform(18, 42)
        e = r.uniform(48, 74)
        v = r.uniform(.029, .040)
        add([(a, e, .012), (a + t * .3, e + 5, v), (a + t * .8, e - 10, v * 1.05), (a + t * 1.1, e - 24, v * .72)], 16, r.uniform(.0035, .0060), .0026, .006, 1.0)
    return [R.scalp(line, R.material("pelo-raiz", 0x1d1a20, .9), .004), R.hair("pelo", L, 0x2a272d, .66, 3, 2.4, 3.5)]


def pelo_josedrilo():
    """Dark brown, combed back from the forehead behind the ears; it falls to the nape and its ends flick out."""
    S, r = R.Skull(), np.random.default_rng(8)
    line = hairline(LINEA["josedrilo"])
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
    for i in range(210):                                           # the first row, fine, so that the hairline is clean
        th = r.uniform(-60, 60)
        s = 1 if th > 8 else -1
        A = abs(th - 8)
        e0 = float(line(th)) + r.uniform(-3.5, 2.0)
        add([(th, e0, -.004), (th + s * 3, e0 + 6, .007), (8 + s * (A + 13), e0 + 17 - 6 * A / 62, .021), (s * (A + 32), max(e0, 10) + 20, .019), (s * (A + 54), max(e0, 8) + 12, .010)], 13, r.uniform(.0035, .0070), .0026, .007, 1.6)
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
        for k in range(26):                                        # sideburns, down in front of the ear to a point
            t = 67 + .72 * k
            e = float(line(t))
            add([(s * (t - 7), e + 26, .004), (s * (t - 2), e + 12, .0055), (s * (t + 1), e - 3 + j(3), .0015)], 9, .0062, .0030, .001, 2.2)
        for k in range(17):                                        # locks that fall behind the ear and flick out by the jaw
            t = 125 + 2 * k
            e = -48 - 24 * r.random()
            add([(s * (t - 14), 34, .012), (s * t, 12, .018), (s * (t + 2), -14, .020), (s * (t - 4), e * .7, .024), (s * (t - 15), e, .036 + .008 * r.random())], 20, r.uniform(.0100, .0160), .0056, .008, 1.4)
        add([(s * 26, 44, .004), (s * 38, 48, .020), (s * 52, 36, .022), (s * 60, 14, .016), (s * 60, -8, .013), (s * 64, -18, .016)], 15, .0040, .0026)
        add([(s * 34, 42, .004), (s * 46, 44, .020), (s * 60, 28, .020), (s * 68, 6, .014), (s * 70, -10, .016)], 14, .0048, .0028)
    return [R.scalp(line, R.material("pelo-raiz", 0x3a2920, .9), .004), R.hair("pelo", L, 0x5a4134, .70, 3, 3.0, 2.6)]


MENOS = {"cuerpo": .36, "pantalon": .34, "camiseta": .30}
PELO = {"lale": pelo_lale, "josedrilo": pelo_josedrilo}
ROPA = {"lale": ropa_lale, "josedrilo": ropa_josedrilo}


# ── The whole person ───────────────────────────────────────────────────────────────────────────────────────────────
# Head and hands come from the CC0 base body, sculpted with persona_realista's tools; everything else is above.

CARAS = {
    "lale": dict(base="hombre", rootColor=0x1d1a20, nostril=.85, craneo=.84, armX=R.ARM_X, skin=0xc08e77, eyes=0x2a1a12, eyeTex=True, eyeScale=.98, eyeBack=.0012, lidsOver=True, gazeUp=1.0, eyeRough=.45, irisDeg=25, pupilDeg=11, lidShade=.55, eyeWhite=(.74, .70, .66),
                 smile=.35, relleno=[(.030, -.120, 1.628, .011, .0050), (.045, -.105, 1.615, .013, .0020)], alisar=[(.060, 1.590, .011, .015)], neckSlim=.0, teeth=(.0092, .0100), teethLow=.0038, openW=.0290, teethW=.0275, teethGap=.40, teethDark=.75, mouthR=.085, bagW=.031, smileCurve=0.0, lipW=.0275, lipUp=.0110, lipLo=.0100, lipColor=0xa0544c, lipAlpha=.80, teethColor=0xf0ebe2,
                 browColor=0x1d1411, browArch=.95, browPeak=1.35, browY=.0170, browThick=.0044, browIn=.0165, browOut=.0600, browTail=.0050, browSlope=.0040, browNoise=.25, browHairs=.20, browFade=.009, browSoft=.0014, browAlpha=.97, lidLine=True, lowLash=.12, lashW=.0032, lashOut=.4, lashColor=0x050303, lashAlpha=1.0, creaseA=.60, creaseD=.0050,
                 fold=.35, foldLine=.50, foldOut=.010, underJaw=dict(alpha=.42, z=1.551, depth=.050, reach=.066, back=.0), beardColor=0x8a5444, crow=.0, blush=.10, shadows=[("eye", -.013, .009, .007, .006, .12), ("nose_tip", .015, .012, .005, .014, .10), ("mouth", 0, -.026, .016, .0045, .30), ("cheek", .012, -.028, .013, .018, .06)], blushColor=0xa85a48, rosy=.05,
                 face=[("scale", "eye", (.018, .02, .013), (1.16, 1, .62)), ("move", "eye", (.007, .02, .006), (0, 0, .0010), (.018, 0, 0))]),
    "josedrilo": dict(base="hombre", rootColor=0x3a2920, nostril=.85, craneo=.92, armX=R.ARM_X, skin=0xa97a5e, eyes=0x33221a, eyeTex=True, eyeScale=.98, eyeBack=.0012, lidsOver=True, gazeUp=1.0, eyeRough=.45, irisDeg=25, pupilDeg=11, lidShade=.60, eyeWhite=(.64, .60, .55),
                      neckSlim=.20, smile=.4, relleno=[(.030, -.120, 1.628, .011, .0025)], alisar=[(.050, 1.584, .012, .015)], lipZ=-.0043, lipW=.0268, mouthTick=.0030, lipUp=.0070, lipLo=.0098, lipColor=0x8e5444, lipAlpha=.72, mouthLine=.80,
                      browColor=0x150d09, browArch=.62, browPeak=1.5, browY=.0122, browThick=.0067, browIn=.0112, browOut=.0665, browTail=.0050, browSlope=.0045, browInner=-.0010, browNoise=.25, browHairs=.22, browFade=.008, browSoft=.0014, browAlpha=.97, lidLine=True, lowLash=.12, lashW=.0030, lashOut=.4, lashColor=0x080505, lashAlpha=1.0, creaseA=.55, creaseD=.0045,
                      fold=.16, foldOut=.014, stubble=.10, beardColor=0x3a2a22, underJaw=dict(alpha=.34, z=1.551, depth=.050, reach=.066, back=.0), blush=.04, shadows=[("eye", -.013, .009, .007, .006, .15), ("nose_tip", .013, .014, .005, .016, .12), ("mouth", 0, -.0225, .015, .0040, .34), ("cheek", .010, -.030, .014, .020, .06)], blushColor=0xa85a48,
                      face=[("scale", "eye", (.018, .02, .013), (1.20, 1, .62))]),
}


OJO = (.0347, -.118, 1.650)


def empujes(q, C, S, ladeadas):
    """How much each amplitude moves each point, for x and for y and z. Every bump has its mirror; `ladeadas` are the
    bumps that may also differ from side to side (a lopsided smile): their amplitudes come after the others."""
    ojo = np.stack([np.where(q[:, 0] < 0, -OJO[0], OJO[0]), *(np.full(len(q), v) for v in OJO[1:])], 1)
    u = ss(.6, 2.6, (((q - ojo) / (.021, .030, .0125)) ** 2).sum(1))[:, None]           # the eye and its lids move as one piece
    m = (ss(1.50, 1.53, q[:, 2]) * ss(.03, -.02, q[:, 1]))[:, None]                     # and the ears and the neck stay
    g = lambda p, c: np.exp(-.5 * ((p[:, None] - c[None]) ** 2).sum(2) / S ** 2)
    a, b = ((u * g(q, c) + (1 - u) * g(ojo, c)) * m for c in (C, C * (-1, 1, 1)))
    b = b * (C[:, 0] != 0)
    return np.concatenate([(a - b) * (C[:, 0] != 0), (a + b)[:, ladeadas]], 1), np.concatenate([a + b, (a - b)[:, ladeadas]], 1)


def empujar(q, C, S, ladeadas, A):
    x, yz = empujes(q, C, S, ladeadas)
    return q + np.stack([x @ A[:, 0], yz @ A[:, 1], yz @ A[:, 2]], 1)


def molde(pid):
    """The function that fits the head to its sheet: a smooth push over the face, a sum of gaussians. Its numbers come
    from ajustar_cara.py, which compares the head with the sheet's two portraits."""
    D = json.loads((Path(__file__).parent / "caras_lamina.json").read_text())[pid]
    C, S, A = np.array(D["centros"]), np.array(D["radios"]), np.array(D["empuje"])
    return lambda q: np.concatenate([empujar(p, C, S, D["ladeadas"], A) for p in np.array_split(q, 1 + len(q) // 20000)])


def quitar(o, fuera):
    """Deletes the vertices marked in `fuera`."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.where(fuera)[0]], context="VERTS")
    bm.to_mesh(o.data)
    bm.free()


def alisar(body, eyes, zonas, vueltas=160):
    """Smooths the pouch between the lower lid and the cheek, and `zonas` (x, z, half width, half height; both sides):
    where the push folds the skin and the sheet has it flat. The skin never sinks in the eyeball."""
    c, fuera = R.coords(body), ss(.0, .25, -R.normals(body)[:, 1])
    k, ojos = np.zeros(len(c)), []
    mancha = lambda x, z, a, b: np.exp(-((c[:, 0] - x) / a) ** 4 - ((c[:, 2] - z) / b) ** 4) * (c[:, 1] < -.05)
    for e in eyes:
        q = R.coords(e)
        cen, r = (q.min(0) + q.max(0)) / 2, (q[:, 2].max() - q[:, 2].min()) / 2
        s = np.sign(cen[0])
        lejos = ss(.0008, .0030, np.linalg.norm(c - cen, axis=1) - r)
        zona = mancha(s * (abs(cen[0]) - .002), cen[2] - .0195, .0175, .0135)
        k = np.maximum(k, zona * lejos * fuera)
        dentro = (zona > .02) & (fuera < .05) & (np.abs(c[:, 0] - cen[0]) < .013) & (c[:, 2] < cen[2] - .0030) & (np.linalg.norm(c - cen, axis=1) < r + .012)   # the lids' inner side hides in the eyeball
        u = c - cen
        c = np.where(dentro[:, None], cen + u * (np.minimum(np.linalg.norm(u, axis=1), r + .0003) - .0028 * ss(-.0035, -.0075, u[:, 2]))[:, None] / np.linalg.norm(u, axis=1)[:, None], c)
        for z in zonas:
            k = np.maximum(k, mancha(s * z[0], *z[1:]))
        ojos.append((cen, r))
    E = np.array([e.vertices[:] for e in body.data.edges])
    E = E[(k[E] > 0).any(1)]
    n = np.maximum(np.bincount(E.ravel(), minlength=len(c)), 1)[:, None]
    for _ in range(vueltas):
        s = np.zeros_like(c)
        np.add.at(s, E[:, 0], c[E[:, 1]])
        np.add.at(s, E[:, 1], c[E[:, 0]])
        c += (k * (n[:, 0] > 2))[:, None] * .6 * (s / n - c)
        for cen, r in ojos:
            u = c - cen
            d = np.linalg.norm(u, axis=1)
            t = np.where((k > 0) & (u[:, 1] < 0), np.maximum(d, r + .0004 + .0014 * fuera), d)
            c = cen + u * (t / d)[:, None]
    R.put(body, c)


def luz_suave(body, eyes):
    """The sheets light the face as one plane: its normals lean towards a plain oval's, so that the game's light from
    above leaves no dark sockets nor hollow cheeks. The shape stays; the nose and the lips keep most of theirs."""
    c, n = R.coords(body), R.normals(body)
    t = (c - (0, -.020, 1.625)) / np.array([.080, .125, .135]) ** 2
    t /= np.linalg.norm(t, axis=1)[:, None]
    mancha = lambda x, z, a, b: np.exp(-((np.abs(c[:, 0]) - x) / a) ** 2 - ((c[:, 2] - z) / b) ** 2)
    ex, _, ez = np.abs((R.coords(eyes[0]).min(0) + R.coords(eyes[0]).max(0)) / 2)
    k = .50 + .32 * np.clip(mancha(ex, ez - .012, .026, .020) + mancha(ex - .008, ez + .012, .022, .012), 0, 1)
    k *= 1 - .75 * mancha(0, ez - .032, .018, .020)                                      # the nose
    k *= 1 - .60 * mancha(0, 1.580, .036, .013)                                          # the lips
    k *= ss(-.035, -.075, c[:, 1]) * ss(1.535, 1.555, c[:, 2])                           # not the ears nor the neck
    k = np.where((mancha(ex, ez - .012, .026, .020) > .3) & (n[:, 1] > -.15), 1, k)       # the lids' inner side, if it ever shows
    v = n + (t - n) * k[:, None]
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


def persona(pid, con_ropa=True):
    """Build the whole figure on the game's skeleton. Needs persona_realista's base bundle open."""
    import bpy
    import persona_realista as Q
    P = CARAS[pid]
    Q.BASE_LEVEL = 2
    body, eyes, _ = Q.body_mesh("hombre")
    body, eyes = Q.fit_to_skeleton(body, eyes, "hombre", P)
    Q.sculpt(body, eyes, P)
    c = R.coords(body)                                             # the sheets' skulls are lower over the brow
    k = P["craneo"]
    c[:, 2] = np.where(c[:, 2] > 1.668, 1.668 + (c[:, 2] - 1.668) * k, c[:, 2])
    R.put(body, c)
    R.Skull.C, R.Skull.A = np.array([0, -.034, 1.668 + .012 * k]), np.array([.083, .106, .101 * k])
    Q.face_to_head(body)
    for e in eyes:
        Q.rigid(e, "Head")
    P = dict(P, raiz=raices(pid))
    Q.skin_material(body, P, Q.paint_skin(body, eyes, P))
    Q.eye_material(eyes, P)
    teeth = Q.build_teeth(P)[:1] if P.get("teeth") else []         # (only the upper row shows)
    for o in teeth:                                                # behind the lips, and not glowing
        R.put(o, R.coords(o) + (0, .0042, .0016))
        o.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = .06
    mueve = molde(pid)                                             # painted on the plain face, then fitted to the sheet
    for o in [body] + teeth:
        R.put(o, mueve(R.coords(o)))
    for e in eyes:
        c = R.coords(e)
        s = np.array([np.sign(c[:, 0].mean()), 1, 1]) * OJO
        R.put(e, c + mueve(s[None]) - s)
    c = R.coords(body)
    for x, y, z, r, d in P["relleno"]:                             # what no outline of the sheet says: how full the cheeks are
        for s in (1, -1):
            c[:, 1] -= d * np.exp(-((c - (s * x, y, z)) ** 2 / (2 * np.array([r, r * 1.6, r * .85]) ** 2)).sum(1))
    R.put(body, c)
    alisar(body, eyes, P["alisar"])
    R.Skull.skin = R.bvh_of([body])[0]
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
        cuello = (co[:, 2] > 1.44) & (np.hypot(co[:, 0], co[:, 1] - .004) < .098) | (co[:, 2] > 1.508)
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
