"""
THE WENDIGO WOMAN, FREED, as a beast of bone like the man's (Berón 2026-12-27: «a la mujer dale también una forma
liberada parecida al hombre, sus tamaños son similares en las dos formas»; and later that day: «la versión liberada debe
ser más animal, ahora mismo nuestra versión liberada del wendigo hombre es la que mejor representa cómo debe verse… a la
mujer se la debe arreglar para que tenga una figura más parecida a la del hombre en modo liberada»). His pieces
(wendigo_liberado.py), on the same bones of the game's `Wendigo` (src/adapters/three/wendigo.ts, `CUERPO_ELLA`) and
standing as he does: bent forward, the legs folded like a beast's, the arms hanging ahead, his tail of bone. What is hers
comes from her sheet «Wendigo Guardian Character Sheet» (not in the repo): a little slimmer than him, her bone the dark
iron of her sheet over dark skin, antlers like a dead tree, a larger skull with long fangs, a black mane from her crown
down her back, a bodice of bone, a short skirt of torn black strips with small bones hung from her belt, and greaves of
blades down to her feet.

    python3 tools/blender/wendigo_liberada.py salida.glb          # the pieces, for the game (pip install bpy scipy scikit-image)
    python3 tools/blender/wendigo_liberada.py salida.blend        # the same, standing as in the game, to look at it
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/wendigo-liberada.glb
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: F401  (first: outside Blender, mathutils comes with it)
import numpy as np

import esculpir as E
import wendigo_liberado as W
from lamina_wendigo import garra, llevar, talla, tira

SX = W.SX
tau = W.tau

# Her tones (measured on her sheet): old iron, pale only at its edges.
W.HUESO = (0x08070a, 0x25262d, 0x70727e)
W.CRANEO = (0x060608, 0x2b2c34, 0x8f929c)
W.VIEJO = (0x050506, 0x1c1d22, 0x565862)
W.ESCAMA = (0x040405, 0x17181c, 0x55575f)
W.GARRA = (0x050506, 0x26262c, 0x74767f)
W.ASTA, W.ASTA_CARAS = (0x050506, 0x1f2026, 0x62646f), 9000
W.TENDON = (0x0b090c, 0x2a2328, 0x51464d)                               # what shows between her bones is her dark skin, not black sinew

# How she stands: as he does (his ENCORVA, CUELLO, HOMBRO, PIERNA, COLA…; the game's `CUERPO_ELLA` has his numbers). Only
# what he wears down his front is not hers: she has her bodice.
W.PECHO = False
PIE_CAE = -sum(W.PIERNA)                                                # how far her foot's bone leans from upright, standing
CABEZA_CAE = W.ENCORVA + W.CUELLO + W.CABEZA                            # how far her head leans forward, standing


def astas(r):
    """Her left antler, like a dead tree: a beam far out to the side that dips and turns up, long tines that fork along
    it, a second lesser antler up from the crown, a brow tine, one behind, and thorns under the beam (her sheet's antlers
    span half her height)."""
    def rama(v, g, hijos, largo, sube=1.0):
        v = np.asarray(v, float)
        P = [E.barrido(v, g)]
        C, _ = E.curva(v, 40)
        for u in hijos:
            o = C[int(u * 39)]
            l = largo * r.uniform(.7, 1.2) * (1 - .35 * u)
            d = np.array((r.uniform(-.55, .60), r.uniform(-.45, .40), sube))
            d /= np.linalg.norm(d)
            t = np.array((r.uniform(-.5, .5), r.uniform(-.4, .4), 0)) * l
            a, b = o + d * l * .5 - t * .25, o + d * l + t
            g0 = np.interp(u, (0, 1), (g[0], g[-2])) * .60
            P.append(E.barrido([o, a, b], [g0, g0 * .7, .004]))
            if l > .28 and r.random() < .6:                              # a fork, half way up
                e = d + (r.uniform(-.6, .6), r.uniform(-.5, .5), 0)
                e *= l * .38 / np.linalg.norm(e)
                P.append(E.barrido([a, a + e * .55 + (0, 0, .03), a + e + (0, 0, .11)], [g0 * .62, g0 * .45, .004]))
        return P
    # (the beam goes out nearly level and then turns up in a wide curve, as her sheet draws it)
    viga = [(.085, .03, .10), (.32, .06, .09), (.60, .08, .13), (.86, .08, .27), (1.04, .06, .50), (1.09, .03, .76)]
    P = rama(viga, [.050, .046, .040, .033, .024, .005], (.12, .23, .34, .45, .56, .67, .78, .89), .50)
    P += rama([(.07, .05, .12), (.16, .03, .32), (.28, .05, .52), (.33, .08, .74)], [.034, .030, .022, .004], (.35, .60, .82), .28)
    P += rama([(.085, .0, .10), (.17, -.16, .11), (.23, -.28, .20), (.24, -.32, .36)], [.030, .026, .018, .004], (.6,), .15)       # the brow tine
    P += rama([(.20, .06, .11), (.34, .20, .08), (.48, .28, .12), (.58, .30, .25)], [.028, .024, .017, .004], (.5, .8), .20)        # one behind
    C, _ = E.curva(viga, 40)
    for u in (.10, .20, .30, .42, .55):                                  # thorns under the beam
        o = C[int(u * 39)]
        P.append(E.barrido([o, o + (r.uniform(-.05, .07), r.uniform(-.07, .05), -r.uniform(.08, .17))], [.019, .003]))
    return E.une(.02, *P)


W.astas = astas


ESTRECHA = .92                                                          # how much narrower her skull is than his, and her jaw with it
MAYOR = 1.15                                                            # and how much larger: her sheet's skull is a sixth of her antlers' span
ASTAS_X = .85                                                           # (which is half her height: not as wide as they were drawn first)


def cabeza(r):
    """His deer's skull, narrower, under her antlers: a tall blade of bone up from its brow and dark sockets (her sheet
    puts no light in them); and her hair: long black strips from the crown and the nape, down her back and by her face."""
    P, _ = W.cabeza(r)
    # (the second piece is the antlers; the skull, and the chains and blades under its jaw's corners, come in with it)
    P = [q if k == 1 else (np.asarray(q[0], float) * (ESTRECHA, 1, 1), *q[1:]) for k, q in enumerate(P)]
    hoja = E.une(.01, W.punta((0, -.10, .10), (0, -.04, .47), .058, .020, .03, (0, -1, .25), .3), E.espejo(W.punta((.05, -.09, .10), (.10, -.02, .30), .05, .016, .02, (.3, -1, .2), .3)))
    P.append(talla(E.rugosa(hoja, .004, 28, 61), .0075, 900, W.CRANEO, (0, 0, 1), 26, 61, .45, .05))
    # her fangs: two long ones down from the muzzle's end and a shorter pair behind them (her sheet)
    # (outside the lower jaw and ahead of its chin, which swings up to them as it closes: wendigo.ts moves it between .22 and .38)
    colmillos = E.espejo(E.une(.004, E.barrido([(.038, -.555, -.150), (.047, -.585, -.24), (.044, -.580, -.335)], [.017, .013, .003]), E.barrido([(.050, -.50, -.140), (.060, -.512, -.20), (.058, -.505, -.26)], [.014, .010, .003])))
    P.append(talla(colmillos, .0055, 500, W.CRANEO, (0, 0, 1), 26, 64, .4, .03))
    abajo, atras = np.array((0, -math.sin(CABEZA_CAE), -math.cos(CABEZA_CAE))), np.array((0, math.cos(CABEZA_CAE), -math.sin(CABEZA_CAE)))   # the world's, in her head's space
    nuca = [(.15 * math.sin(a), .11 + .08 * math.cos(a), .07 - .05 * abs(math.sin(a))) for a in np.linspace(-1.35, 1.35, 9)]
    # (short: bent forward as she stands, long locks would hang through her shoulders; her mane goes on down her neck and her back)
    P += W.tiras(r, nuca, abajo + .16 * atras, 26, (.30, .55), .075)
    P += W.tiras(r, [(s * .165, .04, .0) for s in SX], abajo + .05 * atras, 10, (.35, .60), .055)
    g = talla(garra(1, .14), .03, 180, W.HUESO, radio=.1)
    for s in SX:                                                         # small bones tied in the locks by her face
        for k, (y, l) in enumerate(((.0, .26), (.05, .38), (.09, .50))):
            a = np.array((s * (.175 + .012 * k), y, -.02))
            b = a + (abajo + .05 * atras) * l
            P.append(E.cadena([a, b], .030, .0042, W.HUESO))
            P.append(llevar(g, b, None, .15 + .03 * k))
    # all of it but the antlers, larger about the head's bone; the antlers, closer in
    return [(np.asarray(q[0], float) * ((ASTAS_X, 1, 1) if k == 1 else MAYOR), *q[1:]) for k, q in enumerate(P)], []


COLA_A = 2.72                                                           # the skirt's last strip at each side behind (0 her front): between them, her tail


def caida(a, l, r=None):
    """The line of one strip of her skirt, from over the belt at the angle a (0 her front, a quarter turn her left side):
    out over her hip, clear of her thigh (whose bone runs down from x .26 and opens outwards), and then down `l`, leaning
    to its side as it falls (her sheet's skirt opens to her sides). It never rises: a strip that did would twist."""
    s, c = math.sin(a), math.cos(a)
    p, sobre, q = np.array((.27 * s, -.17 * c + .01, .075)), np.array((.43 * s, -.25 * c, .065)), np.array((.52 * s, -.28 * c, -.14))
    cae = np.array((.34 * s, .06, -1))
    ruido = (lambda k: r.normal(0, k, 3)) if r is not None else (lambda k: 0)
    return [p, sobre, q, q + cae * l * .4 + ruido(.02), q + cae * l * .75 + ruido(.03), q + cae * l + ruido(.04)]


def pelvis(r):
    """Her hip bones, a belt of chain with small bones hung from it, and her skirt: torn strips at her sides and behind,
    short of her knees (her legs fold under it as a beast's) and open in the middle behind, where her tail comes out; in
    front only a narrow fall between her thighs, which show."""
    ala = E.espejo(E.une(.03, E.barrido([(.04, .10, .06), (.17, .06, .10), (.27, -.04, .03), (.20, -.13, -.07)], [.07, .09, .075, .03], [.022, .024, .022, .016], (1, 0, 0)),
                         E.barrido([(.20, -.13, -.07), (.08, -.16, -.13), (.0, -.15, -.16)], [.03, .026, .03], [.016, .016, .02], (0, -1, 0))))
    sacro = E.barrido([(0, .14, .10), (0, .17, -.02), (0, .15, -.14)], [.075, .06, .02], [.03, .03, .014], (0, 1, 0))
    P = [talla(E.rugosa(E.une(.02, ala, sacro), .004, 28, 9, (1, 0, 0)), .009, 3600, W.HUESO, (1, 0, 0), 24, 9, .35, .05),
         talla(E.elipsoide((0, .0, -.02), (.23, .14, .15)), .016, 600, W.TENDON, radio=.06)]
    t = np.linspace(-math.pi, math.pi, 17)
    cinto = np.c_[.285 * np.sin(t), -.185 * np.cos(t), .02 - .05 * np.cos(t) ** 2]
    P.append(E.cadena(cinto, .042, .0058, W.HUESO))
    g = talla(garra(1, .14), .03, 180, W.HUESO, radio=.1)
    h = talla(garra(1, .14), .03, 220, W.VIEJO, radio=.1)

    def colgante(a, l, pieza, escala):
        """A chain with a blade of bone at its end, over the skirt: along the strip that falls there, a little outside it."""
        fuera = np.array((.035 * math.sin(a), -.035 * math.cos(a), .012))
        C = [q + fuera for q in caida(a, l)]
        P.append(E.cadena(C[1:4], .032, .0044, W.HUESO))
        P.append(llevar(pieza, C[3], None, escala))
    for k, a in enumerate(np.linspace(-2.6, 2.6, 13)):                    # what hangs from the belt: short chains, each with a blade of bone
        l = .16 + .10 * ((k * 7) % 5) / 4
        if abs(a) > 1.25:                                                # (where the skirt covers the belt, over the skirt)
            colgante(a, l / .4, g, .16 + .05 * (k % 3))
            continue
        o = np.array((.285 * math.sin(a), -.185 * math.cos(a), .02 - .05 * math.cos(a) ** 2))
        P.append(E.cadena([o, o + (0, 0, -l)], .030, .0042, W.HUESO))
        P.append(llevar(g, o + (0, 0, -l), None, .16 + .05 * (k % 3)))
    for k, a in enumerate(np.r_[np.linspace(1.6, COLA_A - .05, 5), np.linspace(-COLA_A + .05, -1.6, 5)]):     # and long shards of bone lower down, among its strips
        colgante(a, (.34 + .26 * ((k * 3) % 5) / 4) / .4, h, .26 + .05 * (k % 3))
    for lado in SX:
        for a in lado * np.linspace(1.25, COLA_A, 21):
            # (its face looks up and out: level with the strip's first stretch over the hip, its frame would turn over)
            P.append(tira(caida(a + r.normal(0, .03), r.uniform(.65, 1.05), r), .12 * r.uniform(.6, 1.3), (math.sin(a), -math.cos(a), 1.2), W.TELA, r, 12, 3, .6))
    P += W.tiras(r, [(.26 * math.sin(a), -.17 * math.cos(a) + .01, -.02) for a in np.linspace(-.22, .22, 3)], (0, -.04, -1), 6, (.5, .8), .09)
    return P, []


def torso(r):
    """His trunk without what he wears down his front (`PECHO`), and over her chest a bodice of bone: two plates, a blade
    from each shoulder to her breastbone with a round boss between them, thin ribs that close round her waist and a
    narrow blade down her middle; between them her belly shows dark (her sheet)."""
    P, B = W.torso(r)
    C = [E.elipsoide((.135, -.285, .80), (.10, .11, .045), E.eje((.25, -1, .15))),
         W.punta((.27, -.24, .95), (.04, -.335, .56), .10, .022, .03, (.2, -1, .1), .35),
         *[W.punta((.31 - .015 * k, -.13, .76 - .13 * k), (.085, -.305 + .008 * k, .54 - .13 * k), .046, .016, .03, (.5, -1, .1), .4) for k in range(3)],
         W.punta((.012, -.335, .62), (.0, -.30, .22), .05, .020, .02, (0, -1, .1), .3)]
    P.append(talla(E.rugosa(E.une(.01, E.espejo(E.une(.012, *C)), E.elipsoide((0, -.335, .93), (.055, .025, .055))), .004, 26, 62, (1, 0, 0)), .0085, 2600, W.HUESO, (1, 0, .3), 24, 62, .45, .05))
    # her shoulders bristle: thin spikes out and up from each, between his blades
    o = np.array((.36, .02, 1.04))
    S = [W.punta(o + d * .04, o + d * l, .034, .012, .01, np.cross(d, (0, 1, .3)), .3) for d, l in
         ((np.array(d) / np.linalg.norm(d), l) for d, l in (((1, 0, .55), .52), ((1, -.5, .35), .44), ((1, .55, .4), .46), ((.6, 0, 1), .50), ((.5, -.5, .9), .40), ((.5, .6, .9), .42), ((1, -.2, .0), .40), ((1, .3, -.1), .38)))]
    P.append(talla(E.rugosa(E.espejo(E.une(.004, *S)), .003, 30, 63), .007, 1500, W.HUESO, (1, 0, .4), 26, 63, .45, .04))
    P += melena(r, [(.07, .27 + .07 * math.sin((z - .0) / 1.05 * math.pi), z) for z in np.linspace(.26, .80, 12)], (.45, .95), 3)
    return P, B


def melena(r, raices, largos, n, abre=.24, cae=None):
    """Her mane on a bone that leans forward `cae` as she stands (her trunk's lean, if none is given): black locks from each
    side of its ridge (`raices`, her left side's; mirrored for her right), out over its side and then down as the world's
    down is in that bone. A lock never rises: it would twist (`caida`)."""
    cae = W.ENCORVA if cae is None else cae
    abajo = np.array((0, -math.sin(cae), -math.cos(cae)))
    P = []
    for s in SX:
        for p in raices:
            for _ in range(n):
                p0 = np.array((s * p[0], p[1], p[2])) + r.normal(0, .015, 3)
                p1 = p0 + (s * abre * .55, -.02, -.02)
                p2 = p0 + (s * abre, -.10, -.11)
                l = r.uniform(*largos)
                c = [p0, p1, p2, p2 + abajo * l * .5 + r.normal(0, .02, 3), p2 + abajo * l + (s * .04, 0, 0) + r.normal(0, .04, 3)]
                P.append(tira(c, .075 * r.uniform(.6, 1.3), (s, .5, .6), W.TELA, r, 12, 3, .6))
    return P


def cuello(r):
    """His neck, and her mane down both its sides."""
    P, B = W.cuello(r)
    return P + melena(r, [(.05, .06 - .028 * k * .5, z) for k, z in enumerate((.04, .13, .22))], (.30, .55), 3, .12, W.ENCORVA + W.CUELLO), B


def pierna(r):
    """Her shin: dark, in a greave of blades with their points out, a blade down its front, small blades one row over
    the next round it and torn strips from them (her sheet); not his bare bone."""
    piel = E.barrido([(0, .03, -.02), (0, .07, -.27), (0, .02, -.76)], [.118, .140, .078], [.104, .124, .068], (0, 1, 0))
    puas = [W.punta((x * .09, y, z), (x * .09 + x * l, y + dy, z + dz), .05, .014, .02, (0, -1, .3), .3)
            for x, y, z, l, dy, dz in ((1, -.02, -.10, .19, -.02, .07), (1, .02, -.30, .17, .03, -.02), (1, -.03, -.50, .15, -.03, -.09), (-1, .0, -.18, .15, .0, .06), (-1, -.02, -.42, .13, -.02, -.07),
                                       (.2, .13, -.14, .9, .16, .06), (.2, .12, -.40, .7, .14, -.04),
                                       (1, -.02, -.64, .12, -.02, -.10), (-1, .0, -.61, .11, .0, -.09), (.2, .09, -.62, .6, .12, -.10), (-.2, -.10, -.60, .5, -.10, -.12))]       # (and round her ankle)
    placas = E.une(.006, W.punta((0, -.08, -.04), (0, -.135, -.62), .105, .018, .035, (0, -1, .1)), *puas)
    P = [talla(E.rugosa(piel, .010, 12, 6, (0, 0, 1)), .011, 1000, W.TENDON, (0, 0, 1), 18, 6, .3, .05),
         talla(E.rugosa(placas, .004, 26, 23), .0085, 1700, W.HUESO, (0, 0, 1), 24, 23, .45, .05),
         W.escamas(r, .78, .142, .086, 5, 5, -2.7, 2.7, .05, .24, 1500, 44, .04)]
    P += W.tiras(r, [(.07, .0, -.10), (-.07, .03, -.16), (.0, .09, -.08), (.06, .05, -.36), (-.05, .06, -.44)], (0, .2, -1), 9, (.22, .5), .055)
    return P, []


def antebrazo(r):
    """His forearm, and the torn black strips that trail from hers, down past her claws (her sheet)."""
    P, B = W.antebrazo(r)
    P += W.tiras(r, [(.05, .04, -.16), (.04, .05, -.40), (.03, .04, -.64), (-.02, .05, -.30)], (0, .22, -1), 10, (.55, 1.1), .06)
    return P, B


def pie(r):
    """Her foot: his long foot bone and spur, and three toes longer and thicker than his that lie flat on the ground
    (his turn up with the bone; hers are turned down by what her foot leans, `PIE_CAE`), each with its claw forward. The
    long bone is dressed as her shin: dark, with blades with their points out, rows of small ones and strips (her sheet's
    leg is as thick down to her foot)."""
    c, s = math.cos(PIE_CAE), math.sin(PIE_CAE)

    def llano(p):                                                        # a point of a toe, drawn level with the foot's bone at z -.45, laid on the ground
        x, y, z = p
        return (x, y * c - (z + .45) * s, y * s + (z + .45) * c - .45)
    D = [E.une(.008, E.barrido([llano(q) for q in ((x * .5, -.01, -.45), (x, -.18, -.455), (x * 1.3, -.34, -.46))], [.052, .046, .036]),
               E.barrido([llano(q) for q in ((x * 1.3, -.34, -.46), (x * 1.45, -.50, -.43), (x * 1.55, -.64, -.475))], [.036, .027, .003])) for x in (-.11, 0, .11)]
    espolon = E.barrido([(0, .03, -.38), (0, .11, -.43), (0, .17, -.50)], [.03, .022, .003])
    placa = W.punta((0, -.05, -.02), (0, -.09, -.36), .06, .014, .02, (0, -1, .1))
    puas = [W.punta((x * .07, y, z), (x * .07 + x * l, y + dy, z + dz), .045, .013, .02, (0, -1, .3), .3)
            for x, y, z, l, dy, dz in ((1, -.02, -.07, .13, -.02, .04), (-1, .0, -.13, .12, .0, .03), (1, .0, -.24, .11, .02, -.05), (-1, -.02, -.28, .10, -.02, -.05), (.2, .09, -.12, .6, .12, .03))]
    P = [talla(E.rugosa(E.une(.010, W.largo(.48, .062, .055), espolon, placa, *D), .003, 28, 21, (0, 0, 1)), .0075, 3000, W.HUESO, (0, 0, 1), 24, 21, .45, .04),
         talla(E.rugosa(E.barrido([(0, .03, -.02), (0, .045, -.20), (0, .03, -.40)], [.092, .098, .072], [.082, .088, .064], (0, 1, 0)), .008, 12, 7, (0, 0, 1)), .011, 600, W.TENDON, (0, 0, 1), 18, 7, .3, .05),
         talla(E.rugosa(E.une(.006, *puas), .004, 26, 24), .0085, 900, W.HUESO, (0, 0, 1), 24, 24, .45, .05),
         W.escamas(r, .36, .112, .088, 3, 5, -2.7, 2.7, .045, .17, 800, 45, .03)]                # (clear of the ground)
    P += W.tiras(r, [(.06, .0, -.06), (-.06, .02, -.10), (.0, .07, -.05)], (0, .15, -1), 5, (.12, .22), .05)
    return P, []


def fino(kx, ky=None, cintura=None):
    """What slims a piece round its bone (its own z): by kx across and ky front to back; `cintura` (z0, z1, k): narrower
    still below z0, easing to nothing at z1 (the trunk's waist)."""
    ky = kx if ky is None else ky

    def f(v):
        v = v.copy()
        k = np.ones(len(v))
        if cintura:
            z0, z1, c = cintura
            u = np.clip((v[:, 2] - z0) / (z1 - z0), 0, 1)
            k = c + (1 - c) * u * u * (3 - 2 * u)
        v[:, 0] *= kx * k
        v[:, 1] *= ky * k
        return v
    return f


def mayor(v):
    """Her jaw with her skull: as narrow and as much larger. The game hangs it from the same point of the head's bone as his
    (src/adapters/three/wendigo.ts: 0,12 under it and 0,05 ahead, turned 0,3), so what the larger skull moves that point
    is put in the piece."""
    c, s = math.cos(.3), math.sin(.3)
    y, z = -.12 * (MAYOR - 1), .05 * (MAYOR - 1)                         # (in the game's space: y up, z ahead)
    y, z = c * y + s * z, -s * y + c * z                                 # (in the jaw's, turned)
    return v * (ESTRECHA * MAYOR, MAYOR, MAYOR) + (0, -z, y)             # (the piece's: -y ahead, z up)


# (a little slimmer than him: her figure is his)
W.AJUSTE = dict(torso=fino(.95, .95, (.12, .62, .88)), pelvis=fino(.95, .96), cuello=fino(.92), brazo=fino(.90), antebrazo=fino(.90), muslo=fino(.90), pierna=fino(.90), pie=fino(.92, 1.0),
                mano=fino(.94, 1.0), mandibula=mayor, una=lambda v: v * (1, 1, 1.08))               # (her claws, a little longer than his: as he stands, longer ones go into the ground)
W.PIEZAS = {**W.PIEZAS, "cabeza": cabeza, "cuello": cuello, "torso": torso, "pelvis": pelvis, "pierna": pierna, "antebrazo": antebrazo, "pie": pie}

if __name__ == "__main__":
    W.hacer(sys.argv[1:])
