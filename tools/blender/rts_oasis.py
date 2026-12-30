"""THE WAR'S BUILDINGS OF THE UNDERGROUND SANCTUARY, by hand from Berón's plates of 2026-12-28 (docs/edificios-arbol/guerra-revision.md
«Oasis»): its two Commanders, of water and of fire, their small ones, alone and in pairs that fit into each other, and the buildings.

    python3 tools/blender/rts_edificios.py oasis-comandante oasis-comandante-fuego oasis-mini-agua oasis-mini-fuego oasis-minis …

Berón: «en la superficie sus edificaciones flotarían, pues son de agarrarse a paredes y techos». So no building touches the
ground: only its water falls to it, into a pool at y 0; and the rock it grips goes in a mesh of its own (`roca`), behind it or
leaning over it, that is drawn in its own land and left out anywhere else. Residences, Sciences, Master and Training grip the wall; Living
together, Food and Growing hang from the roof. Each has its plate, and so do the two Commanders and their small ones; the pairs that
fit into each other are ours, from what the plates of the buildings show (a tree, a helix and an atom, a jellyfish and a lotus).

Metres, the front towards +z. The cloth (`tela`), the glass (`vidrio`) and the rock (`roca`) go apart.
"""
import math

import numpy as np

from rts_oasis_piezas import (
    AGUA, AGUA2, AGUA3, AMBAR, FUEGO, FUEGO2, FUEGO3, HOJAS, HUECO, HUESO, HUESO2, LUZ, MORADO, NARANJA, ORO, VIOLETA,
    Oasis, azar, rad, signo_atomo, signo_casa, signo_brote, signo_fuego_y_agua, signo_loto, signo_manzana, signo_trigo,
)
from rts_piezas import TAU, V, lin, mezcla, uni
from rts_polo import UP, dirs


# ── The Commanders ────────────────────────────────────────────────────────────────────────────────────────────────────
def comandante_agua():
    """The Colossal Commander of Water (its plate): a leaning tree of pale bone, holes and all, its vein of light water down its front,
    tiers of clear leaves with golden rims, spheres held in claws that pour into its lake, its dark heart among its roots."""
    M = Oasis(41)
    M.charca(56, 40)
    HOJA = (0xB06E3A, 0x5C70CC, 0xB4C8FF)
    eje = lambda y: V(0, y, 9 * math.sin((y - 4) / 74 * TAU * 0.8) - 1)
    pie = lambda y: float(np.interp(y, [0, 10, 24, 42, 60, 76, 86], [33, 23, 14, 9.5, 9.5, 12.5, 17]))
    # What is inside: dark, with embers, and the strands of bone round it.
    ys = (2, 12, 26, 42, 58, 74, 84)
    M.malla([[eje(y) + dirs(j * 30)[0] * pie(y) * 0.8 for j in range(12)] for y in ys], np.array([mezcla(0x241A24, 0x8A3A10, 0.12 * (i % 3)) for i in range(7)]), 0.6)
    n = 13
    for i in range(n):
        for s, g in ((1, 1.0), (-1, 0.62)):
            a = i * 360 / n
            ps = [eje(y) + dirs(a + s * 95 * y / 84)[0] * pie(y) * (1.0 if s > 0 else 0.95) + UP * y * 0 for y in ys]
            M.hueso(ps, [2.7 * g, 2.0 * g, 1.7 * g, 1.5 * g, 1.7 * g, 1.5 * g], HUESO, HUESO2, 5, 12)
    # Its roots: out over the water, forked.
    M.raices(0, 0, 13, 19, 33, 26, HUESO, 2.5, 0.1, 5, c2=0xC09468)
    for i in range(9):
        a = i * 40 + 20
        p = dirs(a)[0] * 31
        M.bola((p[0], 1.0, p[2]), (6.5, 4.6 + 2 * azar(i), 6), 0x1C1822, 0x57506A, 6, 3, 0.7)
        if i % 2:
            M.bola((p[0] * 0.9, 4.6, p[2] * 0.9), 1.5, FUEGO2, LUZ, 5, 3, 0.0)
    # Its heart: a dark ball veined with light, framed by two roots.
    c = V(0, 11.5, 28)
    M.bola(c, 10.2, 0x0B3A56, 0x14101E, 14, 9, 0.2)
    for i in range(7):
        d, l = dirs(i * 51 - 150)
        ps = [c - UP * 8.6 + V(0, 0, 3.4) * 1.0]
        for k in (0.35, 0.75, 1.2):
            q = uni(V(math.sin((i - 3) * 0.42 * k + 0.2 * (k > 0.7)), -math.cos(k * 1.5), 0.85))
            ps.append(c + q * 10.5)
        M.tubo(ps[1:], [0.75, 0.5, 0.12], AGUA2, 3, 5, 0.0, AGUA3)
    for s in (-1, 1):
        M.hueso([(s * 2, 24, 24), (s * 8.5, 19, 31), (s * 11.5, 10, 32), (s * 13, 0.5, 37)], [2.6, 2.1, 1.9, 0.9], HUESO2)
    # Its vein: threads of water down the front, and thinner ones behind.
    for a, w in ((0, 1.0), (180, 0.6)):
        for s, g, c1, c2 in ((0, 2.7, AGUA2, AGUA3), (-1, 1.3, AGUA, AGUA2), (1, 1.3, AGUA, AGUA2)):
            ps = [eje(y) + dirs(a + s * (9 + 5 * math.sin(y / 9)))[0] * (pie(y) + 1.2) for y in (19, 30, 42, 54, 66, 78, 86)]
            M.tubo(ps, [g * w, g * w * 0.8, g * w * 0.8, g * w * 1.3], c1, 5, 12, 0.0, c2)
    # Its leaves, by tiers; the great ones to the sides, as the front shows.
    fruto = []
    def piso(y, r, grados, largo, ancho, sube, cae, tonos=HOJA, bolas=()):
        for i, a in enumerate(grados):
            k = 1.0 if abs(math.sin(rad(a))) > 0.8 else 0.74
            d, _ = dirs(a)
            o = eje(y) + d * r
            M.hueso([o - d * r * 0.5 - UP * 5, o - UP * 0.6, o + d * largo * 0.3 + UP * sube * 0.7], [2.4, 1.9, 0.5], HUESO, HUESO2, 5, 4)
            q = M.ala(o, a, largo * k, ancho * k, sube, cae, tonos, 0xE09A4A, 9, 5, HUESO2, 0.2, -6 * float(np.sign(math.sin(rad(a)))), vena=0xF0B458, sombra=0.35, abanico=True, ladea=16)
            if i in bolas:
                fruto.append(o + (q - o) * V(0.8, 0, 0.8) + UP * (0.25 * sube - cae * 0.35))
    piso(77, 12, (40, -40, 78, -78, 112, -112, 152, -152), 44, 34, 11, 7, bolas=(2, 3, 4, 5))
    piso(51, 9, (62, -62, 98, -98, 140, -140), 48, 38, 10, 9, bolas=(0, 1, 2, 3, 4, 5))
    piso(35, 10, (50, -50, 95, -95, 140, -140, 180), 26, 17, 5, 5, (0x5A3A3A, 0x5E4A78, 0xF0B060))
    piso(22, 15, (62, -62, 108, -108, 155, -155), 22, 15, 4, 4, (0x5A3A3A, 0x4E3C68, 0xF0B060))
    # The spheres in their claws, and what they pour.
    for i, p in enumerate(fruto):
        r = 3.7 if i % 2 else 3.2
        c = p - UP * (r * 2.1)
        M.bola(c, r, AGUA2, 0xE6FDFF, 10, 6, 0.0)
        M.bola(c - UP * r * 0.75, r * 0.45, 0xFFFFFF, AGUA3, 5, 3, 0.0)
        for j in range(5):
            d, _ = dirs(j * 72)
            M.hueso([p + UP * 1, c + UP * r * 1.05 + d * r * 0.65, c + d * r * 1.08 + UP * r * 0.1, c + d * r * 0.72 - UP * r * 0.75], [0.75, 0.6, 0.2], HUESO2, ORO, 3, 5)
        for a in (0, 90):
            M.cinta([c - UP * r, V(c[0], 0.6, c[2])], 1.5, AGUA2 if a else 0x8CEBFF, dirs(a)[0], 1, 0.0)
        M.torno(c[0], c[2], [(1.4, 0.8, 0xFFFFFF), (4.4, 0.7, AGUA2)], AGUA2, 8, 0.0)
    # Its crown: water that leaps, clear.
    o = eje(84)
    for i in range(16):
        a = i * 137.5
        k = (0.3, 0.75, 1.15)[i % 3]
        d, l = dirs(a)
        h = 30 - 13 * k
        s = 1 if i % 2 else -1
        ps = [o + d * 9 * k - UP * 3, o + d * 17 * k + UP * h * 0.35, o + d * 19 * k + l * s * 2 + UP * h * 0.7, o + d * 25 * k + UP * h]
        M.tubo(ps, [1.8, 1.4, 0.9, 0.15], 0x58B4F0, 5, 7, 0.0, 0xE4F6FF)
        m = V(*ps[1])
        for t in (-1, 1):
            M.tubo([m, m + l * t * 3 + UP * h * 0.2, m + l * t * 3.5 + d * 2 + UP * h * 0.44], [1.0, 0.7, 0.1], 0x90D0F8, 3, 3, 0.0, 0xF0FAFF)
        M.bola(ps[3] + UP * 1.4, 0.6, 0xE8FAFF, None, 4, 2, 0.0)
    for i in range(8):
        d, _ = dirs(i * 45)
        M.hoja(o - UP * 2, uni(d + UP * 1.0), 17, 9, 0xF0B060, 0xC4D2FF, 0.1, uni(UP - d), 0.1)
    M.bola(o + UP * 3, 3.4, FUEGO2, LUZ, 7, 4, 0.0)
    return M


def comandante_fuego():
    """The Colossal Commander of Fire (its plate): the river of lava down its front and the net of bone behind, great petals from violet to
    gold that hold lanterns at their points, a crown of flames, and round it a walk of decks with their domes."""
    M = Oasis(42)
    PETALO = (0x480C78, 0x8C1478, 0xFF6A10)
    for i in range(26):  # the rock it stands on
        a = i * 137.5
        k = math.sqrt((i + 0.5) / 26) * 46
        d = dirs(a)[0] * k
        M.bola((d[0], 0.6, d[2]), (6.5, 2.6 + 2 * azar(i), 5.5), 0x2A2020, 0x6E5A54, 6, 3, 0.7)
    eje = lambda y: V(0, y, 6 * math.sin(y / 80 * TAU * 0.75))
    pie = lambda y: float(np.interp(y, [0, 10, 24, 40, 56, 70, 80], [27, 20, 14, 11, 11.5, 16, 22]))
    ys = (1, 12, 26, 40, 54, 68, 78)
    M.malla([[eje(y) + dirs(j * 30)[0] * pie(y) * 0.82 for j in range(12)] for y in ys], np.array([mezcla(0x7A1E08, FUEGO, 0.25 * (i % 2)) for i in range(7)]), 0.4)
    n = 13
    for i in range(n):
        for s, g in ((1, 1.0), (-1, 0.65)):
            a = i * 360 / n + 14
            if abs((a + 180) % 360 - 180) < 12 and s > 0:
                continue
            ps = [eje(y) + dirs(a + s * 42 * math.sin(y / 78 * math.pi))[0] * pie(y) for y in ys]
            M.hueso(ps, [2.7 * g, 2.0 * g, 1.7 * g, 1.5 * g, 1.9 * g, 1.5 * g], 0xC88A5E, HUESO2, 5, 11)
    M.raices(0, 0, 13, 17, 35, 26, 0xD0946A, 2.4, 0.2, 5, c2=0xE8BE98)
    # The river of lava, and its glow between the roots.
    for a, w in ((0, 1.0), (180, 0.45)):
        for s, g, c1, c2 in ((0, 3.3, FUEGO3, 0xFFB428), (-1, 1.6, FUEGO2, FUEGO2), (1, 1.6, FUEGO2, FUEGO2)):
            M.tubo([eje(y) + dirs(a + s * (11 + 4 * math.sin(y / 8)))[0] * (pie(y) + 1.3) for y in (0.6, 12, 26, 40, 54, 66, 78)], [g * w * 1.5, g * w, g * w * 0.8, g * w * 0.8, g * w * 1.3], c1, 5, 12, 0.0, c2)
    M.torno(0, 32, [(0.02, 1.4, LUZ), (5, 1.3, FUEGO2), (8.5, 0.8, FUEGO)], FUEGO2, 12, 0.0)
    for i in range(8):
        d = dirs(i * 45 + 22)[0]
        M.bola(d * 25 + UP * 2.5, 2.0, FUEGO, FUEGO3, 5, 3, 0.0)
    # The walk: the ring round the trunk, two half decks over it, six round decks with their domes and the bridges between.
    M.cubierta((0, 31, 2), 21, 24, 20, 10, 0, 0, remate=False)
    for s in (-1, 1):
        M.cubierta((s * 13.5, 41.5, 4), 8.5, 14, 9, 5, 3, 1, remate=False)
        M.flor((s * 13.5, 42, 6), 4.6)
    for i, (a, r, y, k) in enumerate(((90, 45, 24, 9.4), (-90, 45, 24, 9.4), (148, 41, 25, 7.6), (-148, 41, 25, 7.6), (45, 41, 19, 7.4), (-45, 41, 19, 7.4))):
        d, l = dirs(a)
        p = d * r + UP * y
        M.cubierta(p, k, 14, y * 0.8, 5, 2, 2, remate=False)
        M.casa(p, k * 0.66)
        M.arcada(d * 20 + UP * 31 + V(0, 0, 2), p - d * k * 0.9 + UP * 0.1, 4.2, 1.6, 6)
        M.tronco(p[0], p[2], y - 2, 4.4, 1.9, 0xC08058, 4.2, 8, 0.5, 5, 7)
    # Its petals: three tiers, the great ones to the sides.
    def piso(y, r, grados, largo, ancho, sube, cae, faroles=()):
        for i, (a, k) in enumerate(grados):
            d, _ = dirs(a)
            o = eje(y) + d * r
            M.hueso([o - d * r * 0.6 - UP * 6, o - UP * 0.5, o + d * largo * 0.3 * k + UP * sube * 0.72], [2.6, 2.0, 0.5], HUESO, HUESO2, 5, 4)
            q = M.ala(o, a, largo * k, ancho * k, sube * k, cae * k, PETALO, FUEGO2, 10, 6, 0xF0B070, 0.3, -26 * float(np.sign(math.sin(rad(a)))), vena=FUEGO2, sombra=0.25, en=0.36, ladea=18)
            if i in faroles:
                M.farol(q, 3.5, 3.6)
                M.cinta([q - UP * 13, q - UP * 22], 0.35, FUEGO3, V(0, 0, 1), 1, 0.0)
    piso(73, 12, ((84, 1.0), (-84, 1.0), (48, 0.84), (-48, 0.84), (126, 0.95), (-126, 0.95), (180, 0.85)), 54, 27, 15, 17, (0, 1, 2, 3, 4, 5))
    piso(56, 9, ((66, 1.0), (-66, 1.0), (106, 0.95), (-106, 0.95), (152, 0.9), (-152, 0.9)), 42, 20, 12, 13, (0, 1, 2, 3))
    # Its crown: a lotus of flames among petals that rise.
    o = eje(76)
    for i in range(10):
        a = i * 36 + 18
        d, _ = dirs(a)
        M.ala(o + d * 9, a, 9 if i % 2 else 14, 13, 17 if i % 2 else 13, -19 if i % 2 else -11, PETALO, FUEGO2, 6, 3, 0xF0B070, 0.2, 0, vena=FUEGO2, sombra=0.15)
    M.loto(o + UP * 3, 14, 26, 8)
    for i in range(9):
        a = i * 40
        M.llama(o + dirs(a)[0] * (13 if i % 2 else 7), 25 if i % 2 else 34, 2.7, True, a, 0.35)
    for i in range(10):
        a = i * 36 + 9
        p = dirs(a)[0] * (33 + 9 * (i % 2)) + UP * 3
        M.flor(p, 3.4)
    return M


# ── Their small ones ──────────────────────────────────────────────────────────────────────────────────────────────────
def mini_agua():
    """The small one of water, as its plate: a tree of clear threads on its pool of stones, its leaves pouring."""
    M = Oasis(43)
    M.charca(19, 20, piedras=16)
    M.arbolito((0, 0.6, 0), 38, 36, False, 6, 4, 8, 8)
    return M


def mini_fuego():
    """The small one of fire, as its plate: the same tree in flames, on its embers."""
    M = Oasis(44)
    M.charca(14, 16, fuego=True, piedras=14)
    M.arbolito((0, 0.6, 0), 38, 36, True, 6, 4, 8, 8)
    return M


def base_pareja(M, r=14.5):
    """The ground of a pair: half water, half embers, one curling into the other."""
    n = 28
    for s, t in ((1, (0xB8FAFF, 0x0A94D4, 0x5CDCF4)), (-1, (0xFFE890, 0xD84408, 0xFFA828))):
        # the outer half, and the wave they share: two half circles
        fuera = [V(-s * math.sin(q) * r, 0.5, math.cos(q) * r) for q in np.linspace(0, math.pi, n // 2 + 1)]
        onda = [V(-math.sin(q) * r / 2, 0.5, -r / 2 + (-math.cos(q)) * r / 2) for q in np.linspace(0, math.pi, 8)] + [V(math.sin(q) * r / 2, 0.5, r / 2 - math.cos(q) * r / 2) for q in np.linspace(0, math.pi, 8)][1:]
        fuera = fuera[::-1]
        f = [fuera[round(i / 14 * (len(fuera) - 1))] for i in range(15)]
        o = [onda[round(i / 14 * (len(onda) - 1))] for i in range(15)]
        M.malla([[a + (b - a) * k for a, b in zip(o, f)] for k in (0, 0.5, 0.92, 1)], np.array([lin(t[2]), lin(t[1]), mezcla(t[1], 0x101018, 0.3), lin(t[2])]), 0.0, False)
        c = V(0, 0.8, -s * r / 2)
        M.torno(c[0], c[2], [(0.02, 1.0, 0xFFFFFF), (r * 0.16, 0.9, t[0])], t[0], 10, 0.0)
    for i in range(18):
        d = dirs(i * 20)[0] * r * 1.03
        k = r * 0.1 * (0.8 + 0.5 * azar(i))
        M.bola((d[0], k * 0.25, d[2]), (k, k * 0.8, k), 0x5A524E, 0xB0A498, 5, 3, 0.7)


def minis_arbol():
    """A pair, for the key places of the map: one tree of two halves, their trunks wound round each other, water to one side and fire to the other."""
    M = Oasis(45)
    base_pareja(M)
    h = 38
    for s, fuego in ((0, False), (1, True)):
        t = M.tonos(fuego)
        for k in range(3):  # the wound trunks
            g = lambda y: dirs(s * 180 + 90 + k * 26 - 26 + 400 * y)[0]
            M.tubo([g(y) * r + UP * (0.8 + h * y) for y, r in ((0, 5.4), (0.12, 3.3), (0.26, 2.2), (0.4, 1.9), (0.54, 2.5), (0.64, 3.6))], [1.5, 1.35, 1.2, 0.9], t[0] if k % 2 else t[1], 5, 16, 0.0, t[2])
        lado = -90 if not fuego else 90
        hoja = (FUEGO2, FUEGO, FUEGO3) if fuego else (AGUA2, 0x2AAAE8, AGUA3)
        for y, k, gs in ((0.6, 1.0, (-62, 0, 62)), (0.36, 0.66, (-36, 36))):
            for g in gs:
                a = lado + g
                q = M.ala(dirs(a)[0] * 1.5 + UP * h * y, a, 13.5 * k, 8.5 * k, 5 * k, 3.5 * k, hoja, t[1], 6, 0, t[2], 0.25, 0, borde=0.28, sombra=0.0)
                if fuego:
                    M.gota(q, 0.75 * k)
                else:
                    M.cinta([q, V(q[0], 0.8, q[2])], 0.5, AGUA3, V(0, 0, 1), 1, 0.0)
        for i in range(5):  # each half of the crown bends over the other's
            a = lado + (i - 2) * 38
            if fuego:
                M.llama(dirs(a)[0] * 2.2 + UP * h * 0.6, h * (0.38 - 0.05 * abs(i - 2)), 1.5, True, a + 150, 0.22)
            else:
                o = dirs(a)[0] * 1.6 + UP * h * 0.6
                d, l = dirs(a)
                f = o + d * 6 + UP * h * (0.34 - 0.04 * abs(i - 2))
                M.tubo([o, o + d * 4.5 + UP * h * 0.12, f, f - d * 3 + UP * 2.2], [1.2, 0.85, 0.45, 0.1], 0x18B4F4, 4, 7, 0.0, 0x7CE2FF)
                M.bola(f - d * 3 + UP * 3, 0.5, AGUA3, 0xFFFFFF, 4, 2, 0.0)
        for i in range(4):
            d, l = dirs(lado + (i - 1.5) * 44)
            M.tubo([d * 2 + UP * 5, d * 6.5 + UP * 2, d * 10.5 + l * 1.5 + UP * 0.9, d * 14 + UP * 0.7], [1.3, 0.95, 0.6, 0.12], t[0], 4, 5, 0.0, t[1])
    return M


def minis_helice():
    """A pair: the double thread of life, one of water and one of fire, and over it a sun held in a ring of water."""
    M = Oasis(46)
    base_pareja(M)
    M.helice((0, 0.8, 0), 25, 6.2, 1.25, ((AGUA, 0x7CE2FF), (FUEGO, 0xFFC030)), 1.35, 10, 90)
    c = V(0, 32, 0)
    M.atomo(c, 7.4, True, 3)
    for k, (e, f) in enumerate(((V(1, 0.25, 0), V(0, 0.1, 1)), (V(0.96, -0.3, 0), V(0, 0.45, 0.9)))):
        M.tubo([c + (e * math.cos(q) + f * math.sin(q)) * (9.8 - k) for q in np.linspace(0, TAU, 25)], [0.75, 0.5, 0.75, 0.5, 0.75], AGUA2, 4, 24, 0.0, AGUA2)
    for s, fuego in ((-1, False), (1, True)):  # the ends of the threads open to hold it
        for i in range(3):
            M.llama((s * 5.5, 25, (i - 1) * 2.5), 9, 0.9, fuego, s * 90 + (i - 1) * 50, 0.35)
    for i in range(8):
        d = dirs(i * 45 + 20)[0]
        M.llama(d * 9.5 + UP * 0.6, 5 if i % 2 else 3.6, 0.9, d[0] > 0, i * 45 + 20, 0.3)
    return M


def minis_loto():
    """A pair: the lotus of fire opens, and in its hollow, fitting it, the jellyfish of water, its threads between the petals."""
    M = Oasis(47)
    base_pareja(M)
    M.loto((0, 12, 0), 12.5, 15, 8, 11, corazon=True)
    M.medusa((0, 30, 0), 9.4, 17, 9, 0.15, True)
    for i in range(8):
        d = dirs(i * 45 + 22.5)[0]
        M.cinta([d * 9.2 + UP * 15, d * 13 + UP * 9, d * 12.6 + UP * 0.8], 0.55, AGUA3, d, 5, 0.0)
    return M


# ── The buildings that grip the wall ──────────────────────────────────────────────────────────────────────────────────
def pareja_en(M, izq, der, r, h, w, cae=True):
    """A building's own pair: the small tree of water on its deck, pouring to the ground, and the one of fire on its own."""
    for p, fuego in ((izq, False), (der, True)):
        p = V(*p)
        M.cubierta(p, r, 18, r * 1.1, 7, 2, 2, remate=fuego)
        with M.adorno(p + UP * 0.4, h, r * 1.6):
            M.torno(p[0], p[2], [(0.02, p[1] + 0.5, FUEGO3 if fuego else AGUA3), (r * 0.72, p[1] + 0.4, FUEGO if fuego else AGUA)], AGUA, 14, 0.0)
            M.arbolito(p + UP * 0.5, h, w, fuego, 5, 4, 6, 6, suelo=p[1] + 0.5)
        if cae and not fuego:
            M.cascada(p + V(0, 0.4, r * 0.98), 0.8, r * 0.75)
            for s in (-1, 1):
                M.cascada(p + dirs(s * 62)[0] * r * 0.98 + UP * 0.4, 0.8, r * 0.22, s * 62)


def ribera(M, r, z=8, ovalo=0.8, n=8):
    """What a floating building has on the ground: its pool, with crystals, mushrooms and lotuses on its shore."""
    M.charca(r, 30, honda=True, z=z, ovalo=ovalo)
    for i in range(n):
        a = i * 360 / n + 24
        d = dirs(a)[0]
        p = V(d[0] * r, 0, z + d[2] * r * ovalo)
        k = r * 0.085
        M.bola(p + UP * k * 0.2, (k * 1.4, k * 0.8, k), 0x3A3238, 0x8A7E88, 5, 3, 0.7)
        if i % 3 == 0:
            M.cristal(p + UP * k * 0.5, k * 2.4, (0x2FC4F0, 0xA050F0)[i % 2])
        elif i % 3 == 1:
            M.seta(p + UP * k * 0.5, k * 2.4)
        else:
            M.flor(p + UP * k * 0.8, k * 1.1)


def residencias():
    """The Residence (its plate: the house in its laurel): homes on decks that climb the wall under great violet leaves, the tree of water
    in front to one side and the tree of fire to the other."""
    M = Oasis(51)
    ribera(M, 37)
    M.muro(92, 88, -31)
    # The two bodies of bone, from their grip on the wall, that carry it all.
    for s in (-1, 1):
        M.celosia([(s * 15, 24, -4), (s * 15, 42, -8), (s * 12, 60, -8), (s * 8, 82, -6)], [3.2, 5.5, 4.8, 5.5], 9, 11, abre=0.2)
        for y, x in ((30, 17), (58, 17), (44, 38)):
            M.garra((s * x * 0.8, y, -10), (s * x, y + 5, -31), 2.2)
    M.garra((0, 76, -8), (0, 80, -31), 2.6)
    # The homes: (across, height, forward, radius), each side.
    casas = ((38, 25, 3, 8.6), (22, 14, 10, 7.0), (37, 47, -3, 8.4), (20, 58, 3, 7.4), (30, 71, -6, 6.6))
    for i, (x, y, z, r) in enumerate(casas):
        for s in (-1, 1):
            M.cubierta((s * x, y, z), r, 16, r * 1.0, 5, 3, 3)
            M.casa((s * x, y, z - r * 0.12), r * 0.72)
            M.hueso([(s * x, y - r * 0.25, z - r * 0.3), (s * (x * 0.6 + 8), y - r * 0.2, z * 0.5 - 6), (s * 14, y + 3, -7)], [1.6, 1.3, 2.0], HUESO, HUESO2, 5, 5)
    M.cubierta((0, 71, -2), 9, 16, 9, 5, 2, 2)
    M.casa((0, 71, -3), 6.6)
    pareja_en(M, (-18, 33, 19), (18, 33, 19), 11, 25, 23)
    # Its bridges.
    for s in (-1, 1):
        M.arcada((s * 38, 25, 11.4), (s * 25, 33, 21), 3.6, 2.4, 6, s * 2)
        M.arcada((s * 9, 33, 19), (s * 0.2, 33.6, 20), 3.6, 0.4, 3)
        M.arcada((s * 28, 58, 1), (s * 34, 47.2, 3), 3.4, 1, 5)
        M.arcada((s * 9, 71, -3), (s * 23.6, 71, -6), 3.2, 1.6, 5)
        M.arcada((s * 28, 15, 8), (s * 34, 24.6, 9), 3.2, 1, 5)
    # Its roofs: great wings out of their posts, each over its homes; the two of the middle, upright.
    for s in (-1, 1):
        for (x, y, z), a, l, w, up, dn, g in (((13, 83, -8), 74, 33, 26, 9, 9, 24), ((18, 61, -8), 68, 33, 23, 8, 9, 22), ((25, 40, -8), 60, 27, 22, 7, 7, 20), ((6, 87, -6), 40, 23, 17, 12, -4, 30), ((8, 84, -12), 132, 22, 18, 7, 5, 0)):
            M.hueso([(s * x * 0.7, y - 14, z), (s * x * 0.9, y - 6, z), (s * (x + 6), y + up * 0.5, z + 2)], [2.4, 1.9, 0.7], HUESO, HUESO2, 5, 4)
            q = M.ala((s * x, y, z), s * a, l, w, up, dn, gira=s * g, vela=True)
            if a in (68, 60):
                M.farol(q, 2.5, 1.7)
    # Its banners.
    M.estandarte((0, 81, 17), 13, 31, 0, signo_casa, corto=True)
    M.hueso([(0, 88, 2), (0, 86, 12), (0, 81.6, 16.8)], [1.8, 1.3, 1.0], HUESO2)
    for s in (-1, 1):
        M.estandarte((s * 38, 20.5, 12.4), 6, 19, s * 14, signo_casa)
        M.estandarte((s * 30, 45, 8), 4.6, 13, s * 14, signo_casa)
    return M


def ciencias():
    """Sciences (its plate: the atom): two arches of bone, the double thread of water turning in one and the atom of fire in the other;
    over them two great domes, one with its rings and one with its telescope; the long banners between, and its anchors in the wall."""
    M = Oasis(52)
    ribera(M, 38)
    M.muro(92, 84, -33)
    for y, x in ((66, 27), (36, 34), (50, 0)):
        for s in (-1, 1) if x else (1,):
            M.garra((s * x * 0.85, y, -12), (s * x, y + 3, -33), 2.5)
    # The middle body, with its lit door.
    M.celosia([(0, 22, -4), (0, 40, -7), (0, 62, -7), (0, 80, -6)], [9, 7.5, 6.5, 9], 12, 11)
    M.cubierta((0, 27, 6), 14, 20, 15, 7, 2, 2)
    M.torno(0, 2, [(6, 27.2, LUZ), (6, 37, 0xF09020), (5, 40, HUESO2), (0.02, 43, HUESO)], AMBAR, 10, 0.0)
    for i in range(6):
        d = dirs(i * 60 + 30)[0]
        M.hueso([V(0, 27, 2) + d * 7, V(0, 37, 2) + d * 6.6, (0, 45, 2)], [1.0, 0.8, 0.9], HUESO2, lados=4, n=5)
    # Its stairs, that go down to nothing: whoever comes, flies.
    for i in range(12):
        M.caja((0, 26.2 - i * 1.15, 19.5 + i * 1.35), (9 + i * 0.35, 1.1, 1.7), 0xE8C08E)
    M.cubierta((0, 12.4, 38), 7, 14, 8, 6, 2, 2)
    # Its two arches and what turns in them.
    for s in (-1, 1):
        x = s * 25
        M.hueso([(s * 9, 27, 4), (s * 10.5, 46, 4), (s * 17, 59, 4), (x, 63.5, 4), (s * 34, 59, 4), (s * 40.5, 46, 3), (s * 42, 28, 2)], [2.2, 2.0, 2.4], HUESO, HUESO2, 6, 18)
        M.hueso([(s * 10, 30, -6), (s * 12, 48, -8), (x, 60, -8), (s * 37, 48, -8), (s * 40, 30, -8)], [1.7, 1.5, 1.7], HUESO, lados=5, n=12)
        for z0, y in ((-9, 44), (-9, 56)):  # the galleries behind, lit
            M.malla([[(x + (k - 2) * 6.5, y - 8, z0) for k in range(5)], [(x + (k - 2) * 6.5, y, z0) for k in range(5)]], np.array([lin(LUZ), lin(0xE88A24)]), 0.0, False)
            M.piso(x, y - 9, z0 + 2, 13, 0xE0AE72, HUESO2, True, 16, 0.9, HUECO, 0.5)
        M.cubierta((x, 31, 6), 12.5, 20, 13, 7, 3, 3, remate=s > 0)
        # over the arch, its dome
        M.cubierta((s * 27, 66, 0), 13.5, 20, 6, 8, 3, 3, remate=False)
        M.cupula_clara((s * 27, 67, 0), 10.5, 11)
        # at the side, a small one
        M.cubierta((s * 40.5, 39.5, 11), 7.6, 14, 8, 5, 3, 3)
        M.cupula_clara((s * 40.5, 40, 11), 5.6, 5.6)
        M.ala((s * 32, 59, 0), s * 70, 18, 14, 5, 7, gira=s * 24, vela=True)
        M.cubierta((s * 14, 49, 9), 5.5, 12, 6, 4, 2, 1)
        for i in range(3):
            M.gota((s * (21 + i * 4), 44 + (i % 2), -4), 0.9, (0x2FA8F0, 0xE0F8FF) if s < 0 else (FUEGO2, LUZ))
    with M.adorno((-25, 31.6, 7), 27, 18):
        M.helice((-25, 32, 7), 27, 6.0, 1.5, g=1.5)
        M.cinta([(-25, 58, 7), (-25, 32, 7)], 2.2, AGUA3, V(0, 0, 1), 1, 0.0)
        M.torno(-25, 6, [(0.02, 31.7, AGUA3), (9.5, 31.6, AGUA)], AGUA, 14, 0.0)
    M.cascada((-25, 31.4, 18.4), 0.8, 9)
    M.cascada((-36, 31.4, 12), 0.8, 2.4, -60)
    with M.adorno((25, 31.6, 7), 27, 18):
        M.atomo((25, 46.5, 8), 11.5, True)
        M.torno(25, 6, [(0.02, 31.9, FUEGO3), (8, 31.6, FUEGO)], FUEGO, 12, 0.0)
        for i in range(6):
            M.llama(V(25, 31.6, 7) + dirs(i * 60)[0] * 5, 7 if i % 2 else 5, 1.0, True, i * 60, 0.2)
    # The rings of one dome and the telescope of the other.
    c = V(-27, 73, 0)
    for k, (e, f) in enumerate(((V(1, 0.3, 0), V(0, 0.2, 1)), (V(0.8, -0.5, 0.2), V(0.2, 0.6, 0.8)))):
        M.tubo([c + (uni(e) * math.cos(q) + uni(f) * math.sin(q)) * (12.6 - k * 5) for q in np.linspace(0, TAU, 23)], [0.55], ORO, 4, 22, 0.0)
    M.bola(c + V(12, 3.6, 0), 1.5, 0x2FA8F0, 0xE0F8FF, 6, 4, 0.0)
    o, d = V(27, 73, 3), uni(V(0.55, 0.62, 0.7))
    M.tubo([o, o + d * 9], [1.9], 0xC07A2A, 8, 1, 0.3)
    M.tubo([o + d * 9, o + d * 13, o + d * 13.4, o + d * 17], [2.5, 2.5, 2.9, 2.9], 0xD89A3A, 8, 3, 0.2, 0xFFD870)
    M.bola(o + d * 17, 2.4, 0x3A7AD0, 0xD0F0FF, 6, 4, 0.0)
    # Its crown and its roofs.
    for s in (-1, 1):
        M.ala((s * 6, 80, -5), s * 62, 36, 26, 13, 1, gira=s * 26, vela=True)
        M.ala((s * 5, 80, -8), s * 120, 28, 20, 10, 4, gira=s * 6, vela=True)
        M.ala((s * 3, 84, -2), s * 40, 19, 14, 15, -12, gira=s * 30, vela=True)
        M.hueso([(s * 7, 62, 2), (s * 5.5, 78, 9), (0, 93, 12)], [2.0, 1.8, 0.4], HUESO2, lados=6, n=6)
        M.hueso([(s * 12, 74, -2), (s * 11, 84, 5), (s * 4, 92, 8)], [1.6, 1.3, 0.4], HUESO, HUESO2)
        M.hueso([(s * 7, 78, 6), (s * 15, 86, 6), (s * 24, 85, 8), (s * 28, 80, 10)], [1.8, 1.5, 1.0, 0.2], HUESO2, lados=5, n=8)
    M.estandarte((0, 80, 14), 13.5, 37, 0, signo_atomo, corto=True)
    for s in (-1, 1):
        M.estandarte((s * 11.2, 74, 11), 5.4, 34, s * 8, signo_atomo)
        M.estandarte((s * 43, 33, 17.6), 5.4, 21, s * 16, signo_atomo)
    return M


def fuego_y_agua():
    """The plate of the flame that holds a drop: a court on the water, round, with its flower, before a lit gate between horns of bone; the
    tree of water under one arch and the fire in its cave under the other, homes that climb between wings, and its bones in the wall."""
    M = Oasis(56)
    ribera(M, 40, 12)
    M.muro(98, 88, -33)
    for y, x in ((30, 30), (54, 32), (76, 14)):
        for s in (-1, 1):  # each a fork, with its light at the knee
            M.garra((s * x * 0.72, y, -10), (s * x, y + 5, -33), 2.2)
            M.garra((s * x * 0.86, y + 1, -20), (s * (x - 7), y - 7, -33), 1.6)
    Y = 30.0
    # The court.
    M.cubierta((0, Y, 24), 20, 30, 17, 12, 0, 3, remate=False)
    M.torno(0, 24, [(0.02, Y + 0.25, 0xFFE8B8), (17.5, Y + 0.2, 0xC89AA0)], ORO, 30, 0.1)
    c = V(0, Y + 0.45, 24)
    for i in range(8):
        d, l = dirs(i * 45)
        for k, w, t in ((13, 3.4, FUEGO2), (9.6, 1.9, 0xE0B0B0)):
            M.pon([c + d * 2, c + d * k * 0.6 + l * w, c + d * k, c + d * k * 0.6 - l * w] + UP * (0.1 if w < 2 else 0), [(0, 1, 2), (0, 2, 3)], t, 0.0)
    M.torno(0, 24, [(14.4, Y + 0.5, FUEGO3), (15.1, Y + 0.5, FUEGO3)], FUEGO3, 30, 0.0)
    M.bola(c, (2.6, 0.5, 2.6), LUZ, None, 10, 3, 0.0)
    for s in (-1, 1):  # who trains in it
        M.gente(c + V(s * 5, 0.1, 2), 0 if s < 0 else 180, 5.4, 0x0A3A7A if s < 0 else 0x8A2408, "lucha")
    for i in range(8):
        a = 20 + i * 20 + (180 if i > 3 else 0)
        M.gente(c + dirs(a - 30 * (i > 3))[0] * 16.5, a + 180, 3.3, 0x3A2030, ("pie", "pesas", "corre", "yoga")[i % 4])
    # The gate: its bones, its light, its steps.
    M.torno(0, -1, [(7.5, Y, LUZ), (7.5, Y + 14, 0xFFB040), (6, Y + 24, 0xD8701A)], AMBAR, 12, 0.0)
    for i in range(5):
        M.caja((0, Y, 9.5 - i * 1.1), (13 - i * 1.2, 0.8 + i * 0.8, 1.2), 0xE8C08E)
    for s in (-1, 1):
        for x, z, g in ((7, 8, 2.0), (11, 5, 2.4), (15, 0, 2.2)):
            M.hueso([(s * (x + 4), Y - 5, z + 1), (s * x, Y + 8, z), (s * x * 0.8, Y + 26, z), (s * x * 0.72, Y + 42, z), (s * x * 0.3, Y + 55, z + 3)], [g * 1.3, g, g * 0.85, g], HUESO, HUESO2, 6, 12)
        M.celosia([(s * 14, Y - 8, -10), (s * 14, Y + 10, -11), (s * 11, Y + 34, -9), (s * 6, Y + 50, -7)], [5, 6, 5.5, 6], 10, 11)
        # the horns, in crescents
        for ps, g in (([(12, 78, 2), (24, 82, 3), (34, 90, 5), (36, 101, 8)], 3.0), ([(18, 72, 4), (32, 73, 6), (43, 79, 9), (46, 88, 12)], 2.5), ([(6, 86, 0), (13, 93, 2), (16, 101, 4)], 2.2)):
            M.hueso([(s * x, y, z) for x, y, z in ps], [g, g * 0.9, g * 0.55, 0.15], HUESO, HUESO2, 6, 12)
    # The arches, with the tree of water and the fire.
    for s, fuego in ((-1, False), (1, True)):
        x = s * 31
        p = V(x, Y + 2, 14)
        M.cubierta(p, 12, 20, 13, 7, 2, 3, remate=fuego)
        M.hueso([(s * 15, Y, 14), (s * 18, Y + 18, 13), (x, Y + 27, 12), (s * 43, Y + 17, 11), (s * 47, Y - 2, 10), (s * 44, Y - 14, 8)], [2.4, 2.1, 2.5, 2.2, 1.6, 0.3], HUESO, HUESO2, 6, 18)
        M.hueso([(s * 18, Y + 18, 13), (s * 22, Y + 30, 6), (s * 20, Y + 40, 0)], [1.6, 1.3, 1.8], HUESO, HUESO2)
        if fuego:  # its cave
            M.malla([[p + V(math.sin(q) * 11.5 * k, max(0, math.cos(q)) * 19 * k, -9 + 4 * k) for q in np.linspace(-1.5, 1.5, 9)] for k in (0.02, 0.6, 1.0)], np.array([lin(0xFFA030), lin(0xB83C0C), lin(0x3A1410)]), 0.0, False)
            with M.adorno(p + UP * 0.4, 19, 17):
                M.fuente(p, 8, True)
                for i in range(9):
                    k = 0.0 if i == 0 else 4.4
                    M.llama(p + dirs(i * 45)[0] * k + UP * 1, 17 if i == 0 else 13 if i % 2 else 9, 2.2, True, i * 45, 0.28)
        else:
            with M.adorno(p + UP * 0.4, 23, 19):
                M.fuente(p, 10, False)
                M.arbolito(p + UP * 1, 22, 19, False, 5, 3, 6, 8, suelo=p[1] + 1)
            M.cascada(p + V(0, 0.4, 11.8), 0.8, 8)
            for g in (-55, 50):
                M.cascada(p + dirs(g)[0] * 11.8 + UP * 0.4, 0.8, 2.4, g)
        # The homes that climb.
        for q, r in (((46, 38, 4), 7.4), ((37, 60, 2), 8.6), ((22, 52, 12), 5.6), ((23, 69, 4), 7.6)):
            q = V(s * q[0], q[1], q[2])
            M.cubierta(q, r, 16, r * 0.95, 5, 3, 3)
            M.casa(q, r * 0.7)
            M.hueso([q - UP * 1.6, (q[0] * 0.75, q[1] - 2, q[2] - 7), (s * 13, q[1] + 3, -9)], [1.7, 1.4, 2.0], HUESO, HUESO2)
        M.arcada((s * 44, 38, 11), (s * 36, Y + 2.2, 23), 3.2, 1.5, 6, s * 3)
        M.arcada((s * 30, 60, 5), (s * 25, 52, 9), 3, 1, 4)
        M.arcada((s * 18, Y + 0.2, 18), (s * 22, Y + 2.1, 17), 5, 0.2, 3)
        # The wings.
        M.ala((s * 24, 66, -6), s * 66, 28, 27, 8, 10, gira=s * 26, vela=True)
        M.ala((s * 11, 80, -4), s * 60, 32, 24, 7, 6, gira=s * 28, vela=True)
        M.ala((s * 4, 86, -8), s * 24, 22, 17, 13, -6, gira=s * 20, vela=True)
        M.ala((s * 6, 84, -10), s * 132, 24, 18, 8, 6, gira=0, vela=True)
        M.estandarte((s * 9.6, 74, 11), 4.4, 31, s * 6, signo_fuego_y_agua)
        M.estandarte((s * 19.5, 52 - 3, 19.5), 4.2, 13, s * 12, signo_fuego_y_agua)
        M.estandarte((s * 12, Y - 1.8, 41), 4, 11, s * 32, signo_fuego_y_agua)
        M.estandarte((s * 48, 53, 9.5), 4, 13, s * 20, signo_fuego_y_agua)
    M.hueso([(0, 84, 4), (0, 90, 10), (0, 99, 13)], [2.4, 2.0, 0.3], HUESO2)
    M.estandarte((0, 86, 14), 15, 37, 0, signo_fuego_y_agua, corto=True)
    return M


# ── The buildings that hang from the roof ─────────────────────────────────────────────────────────────────────────────
def raigones(M, y0, y1, r0, r1, n=6, grosor=2.4):
    """The boughs that go up and back from a hanging building and grip the ledge of rock: in two rows, those of the sides wider."""
    for i in range(n):
        u = (i + 0.5) / n * 2 - 1
        a = V(u * r0 * 1.6, y0, 2 - 5 * abs(u))
        b = V(u * r1 * 1.7, y1 - 5 * u * u - 3 * (i % 2), -24 - 2 * abs(u))
        M.hueso([a, a + V(u * 4, (y1 - y0) * 0.75, -3), b + V(0, 3, 9), b], [grosor * 1.3, grosor, grosor * 0.9, grosor * 0.9], HUESO, HUESO2, 6, 9)
        for k in range(5):  # its claw
            q = k / 5 * TAU + u
            e = V(math.cos(q), math.sin(q), 0) * grosor
            M.hueso([b + V(0, 0, 1), b + e * 1.7 - V(0, 0, 1), b + e * 3.2 - V(0, 0, 3)], [grosor * 0.6, grosor * 0.4, 0.2], HUESO, lados=4, n=4)
        M.bola(b + V(0, 0.5, 3), grosor * 0.6, NARANJA, LUZ, 5, 3, 0.0)


def convivencia():
    """Living together (its plate: the lotus in two hands): an amphitheatre that hangs from the roof between the jellyfish of water and the
    lotus of fire, under a crown of leaves, with its cabins in cages and its great violet bud below."""
    M = Oasis(53)
    ribera(M, 36, 4)
    M.voladizo(86, 100, -34)
    raigones(M, 80, 98, 5, 15, 5)
    M.celosia([(0, 40, -9), (0, 58, -9), (0, 74, -5), (0, 88, -3)], [7, 5.5, 6.5, 10], 11, 10)
    Y = 38
    # The amphitheatre, its steps and its stage with the star.
    c = V(0, Y, 7)
    M.piso(0, Y, 7, 27, 0xE0AE72, HUESO2, True, 32, 2.2, HUECO, 0.86, 2)
    M.torno(0, 7, [(0.01, Y + 1.4, 0xFFE8B0), (9.5, Y + 1.4, 0xF0B060), (9.8, Y + 0.1, HUESO2)], ORO, 24, 0.0)
    for i in range(8):
        d, l = dirs(i * 45)
        o = c + UP * 1.6
        M.pon([o, o + d * 4 + l * 1.5, o + d * 8.4, o + d * 4 - l * 1.5], [(0, 1, 2), (0, 2, 3)], FUEGO2 if i % 2 else FUEGO3, 0.0)
    for i in range(5):
        r0, y = 11.5 + i * 2.7, Y + 1.2 + i * 1.9
        M.torno(0, 7, [(r0, y - 1.9, 0x6A2C70), (r0, y, HUESO2), (r0 + 2.7, y, 0xB070C0)], VIOLETA, 20, 0.35, rad(82), rad(196), 0.86)
    M.torno(0, 7, [(25.2, Y + 9, HUESO2), (26, Y + 9, HUESO), (26, Y, HUECO)], HUESO, 20, 0.4, rad(82), rad(196), 0.86)
    for i in range(14):
        a = 92 + i * 13.5
        r = 12.8 + 2.7 * (i % 4)
        M.gente(c + dirs(a)[0] * V(1, 1, 0.86) * r + UP * (1.3 + 1.9 * (i % 4)), a + 180, 3.0, (0x3A2030, 0x1A3A5A, 0x5A3A1A)[i % 3])
    for s in (-1, 1):
        M.gente(c + V(s * 3, 1.6, 2), 0, 4.6, 0x0A4A86 if s < 0 else 0x9A2A08)
    # Below: its funnel of bone and the bud.
    M.celosia([(0, Y - 2, 6), (0, Y - 11, 5), (0, Y - 18, 4)], [22, 10, 5], 14, 4, chato=0.86)
    for i in range(6):
        M.ala((0, Y - 14, 4) + dirs(i * 60 + 30)[0] * 4, i * 60 + 30, 7, 9, 1, 17, (VIOLETA, 0xB040C0, 0xFF9A30), NARANJA, 6, 2, pie=0.7)
    M.gota((0, Y - 22, 4), 3.0, (0xB040E0, 0xFFD0FF))
    # The pair: the jellyfish and the lotus, on their decks.
    for s, fuego in ((-1, False), (1, True)):
        p = V(s * 28, Y + 9, 14)
        M.cubierta(p, 11, 18, 11, 7, 2, 3, remate=fuego)
        with M.adorno(p + UP * 0.4, 23, 18):
            M.torno(p[0], p[2], [(0.02, p[1] + 0.5, FUEGO3 if fuego else AGUA3), (8.6, p[1] + 0.4, FUEGO if fuego else AGUA)], AGUA, 14, 0.0)
            if fuego:
                M.loto(p + UP * 8, 11, 15, 8, 7.5)
            else:
                M.medusa(p + UP * 16, 8.6, 15, 9, 0.1)
        if not fuego:
            M.cascada(p + V(-2, 0.4, 10.8), 0.8, 7.5)
            M.cascada(p + dirs(-70)[0] * 10.8 + UP * 0.4, 0.8, 2.4, -70)
        # behind it, a pavilion on its own deck
        q = V(s * 36, Y + 14, -7)
        M.cubierta(q, 10, 16, 9, 6, 3, 3)
        M.casa(q, 7.4)
        M.hueso([q - UP * 2, (s * 20, Y + 12, -8), (s * 4, Y + 24, -8)], [2.2, 1.8, 2.4], HUESO, HUESO2)
        M.hueso([p - UP * 2 - V(0, 0, 4), (s * 18, Y + 12, 0), (s * 4, Y + 28, -6)], [1.8, 1.4, 2.0], HUESO, HUESO2)
        M.arcada(q + V(-s * 6, 0, 8), p + V(s * 1, 0, -10.6), 3.4, 1, 4)
        # its cages
        for x, y, z, r in ((13, Y - 6, 20, 4.4), (29, Y - 1, 15, 3.4), (40, Y + 5, -4, 3.2), (22, Y - 8, -8, 3.8)):
            M.jaula((s * x, y, z), 3.0, r)
        # its roofs
        M.ala((s * 6, 80, -4), s * 66, 43, 30, 9, 14, gira=s * 22, vela=True)
        M.ala((s * 6, 77, -8), s * 108, 40, 26, 8, 14, gira=-s * 14, vela=True)
        M.ala((s * 6, 85, -3), s * 38, 27, 18, 8, 7, gira=s * 26, vela=True)
    M.estandarte((0, 82, 19), 15, 28, 0, signo_loto, corto=True)
    M.hueso([(0, 88, 0), (0, 87, 12), (0, 82.6, 18.8)], [2.6, 1.8, 1.1], HUESO2)
    for s in (-1, 1):
        M.estandarte((s * 39, Y + 5, 14), 6.4, 27, s * 16, signo_loto)
        M.estandarte((s * 20.5, Y + 36, 17), 3.8, 13, s * 10, signo_loto)
    return M


def alimentacion():
    """The Food Centre (its plate: the apple): a cluster of glass orchards that hangs from the roof, balls below and domes above, round the
    kitchens' bowl; its shield in the middle, and under it the jellyfish and the fruit of fire."""
    M = Oasis(54)
    ribera(M, 34, 4)
    M.voladizo(84, 98, -34)
    raigones(M, 82, 97, 5, 15, 5)
    M.celosia([(0, 30, -3), (0, 48, -5), (0, 66, -5), (0, 86, -4)], [8, 7, 6.5, 10], 12, 11)
    # The orchards: high domes and, in front and lower, whole balls.
    for s in (-1, 1):
        for x, y, z, r, h in ((17.5, 68, 2, 11.5, 11), (35, 59, -7, 9.4, 9), (18, 62, -19, 9.5, 9)):
            M.cubierta((s * x, y, z), r * 1.24, 18, r * 0.9, 6, 3, 4)
            M.cupula_clara((s * x, y + 0.5, z), r, h, "huerto")
            M.hueso([(s * x, y - 3, z), (s * x * 0.6, y - 4, z * 0.5 - 2), (s * 4, y + 6, -5)], [2.2, 1.8, 2.4], HUESO, HUESO2)
            M.hueso([(s * x * 0.55, y + 24, z * 0.5), (s * x * 1.05, y + 16, z), (s * (x + r * 1.1), y + 1, z)], [1.8, 1.4, 1.2], HUESO, HUESO2, 5, 8)
        c = V(s * 25, 43, 14)
        r = 10.4
        M.cupula_clara(c, r, r, "huerto")
        M.torno(c[0], c[2], [(r * 1.05, c[1] - 0.8, HUESO2), (r * 0.98, c[1] - 1.2, 0xFFB040), (r * 0.9, c[1] - r * 0.42, 0xE87A20), (r * 0.93, c[1] - r * 0.46, HUESO2), (r * 0.6, c[1] - r * 0.8, MORADO), (r * 0.16, c[1] - r * 1.05, NARANJA), (0.02, c[1] - r * 1.4, LUZ)], HUESO, 16, 0.1)
        for i in range(8):
            d = dirs(i * 45)[0]
            M.tubo([c + d * r * 1.04 - UP * 1, c + d * r * 0.95 - UP * r * 0.44, c + d * r * 0.6 - UP * r * 0.84, c - UP * r * 1.1], [0.5, 0.35], HUESO2, 3, 5, 0.1)
        M.hueso([c + V(0, 0, -r), (s * 14, 46, -2), (s * 4, 52, -5)], [2.6, 2.0, 2.6], HUESO, HUESO2)
        M.hueso([(s * 14, 62, 6), (s * 25, 59, 14), (s * 36.6, 44, 15)], [1.6, 1.6, 1.1], HUESO, HUESO2, 5, 8)
        for x, y, z, k in ((13, 33, 13, 3.4), (37, 45, -2, 3.2), (26, 30, -10, 3.6), (43, 55, -8, 2.6)):
            M.jaula((s * x, y, z), 2.5, k)
    # The bowl of the kitchens.
    for y, r in ((36, 15), (27, 10.5)):
        M.torno(0, 5, [(r * 0.8, y + 0.3, LUZ), (r * 0.76, y + 6, 0xF09020), (r * 0.9, y + 6.4, HUESO)], AMBAR, 16, 0.0)
        M.piso(0, y, 5, r, 0xE0AE72, HUESO2, True, 22, 1.4, HUECO, 1, 1.8)
        for i in range(9):
            M.hueso([V(0, y, 5) + dirs(i * 40)[0] * r * 0.95, V(0, y + 6.6, 5) + dirs(i * 40 + 12)[0] * r * 0.92], [0.6, 0.8], HUESO2, lados=4, n=2)
    M.celosia([(0, 26, 5), (0, 20, 5), (0, 15, 5)], [9.5, 5, 2.4], 10, 3)
    for i in range(8):
        a = i * 45 + 22
        d = dirs(a)[0]
        M.ala(V(0, 44, 4) + d * 13, a, 9, 10, 3, 20, (VIOLETA, 0xB03AC0, 0xFF8A30), AMBAR, 7, 3)
    M.gota((0, 16, 5), 3.4)
    # The pair, before it.
    for s, fuego in ((-1, False), (1, True)):
        p = V(s * 14.5, 23, 21)
        M.cubierta(p, 7.4, 14, 8, 5, 2, 2, remate=fuego)
        M.hueso([p - V(0, 2, 5), (s * 9, 24, 10), (s * 5, 27, 6)], [1.4, 1.1, 1.4], HUESO, HUESO2)
        with M.adorno(p + UP * 0.4, 14, 11):
            if fuego:
                M.loto(p + UP * 4.5, 6, 9, 7, 4)
                for i in range(3):
                    M.bola(p + dirs(i * 120)[0] * 3.4 + UP * 5, 1.9, FUEGO, FUEGO3, 6, 4, 0.0)
            else:
                M.medusa(p + UP * 9, 5.2, 8.5, 8, 0.05, True)
        if not fuego:
            M.cascada(p + V(0, 0.4, 7.2), 0.8, 6)
    # Its roofs and its shield.
    for s in (-1, 1):
        M.ala((s * 7, 88, -8), s * 88, 40, 17, 9, 6, gira=s * 14, vela=True)
        M.ala((s * 6, 88, -2), s * 50, 24, 13, 9, 0, gira=s * 34, vela=True)
        for i in range(3):
            M.mata((s * (6 + i * 3), 89 - i * 2.5, 2), 2.6, HOJAS, 3)
    M.estandarte((0, 76, 18), 17, 34, 0, signo_manzana, corto=True)
    M.hueso([(0, 86, 0), (0, 83, 12), (0, 76.6, 17.6)], [2.6, 1.8, 1.2], HUESO2)
    for s in (-1, 1):
        M.hueso([(s * 4, 84, 6), (s * 13, 74, 15), (s * 10, 56, 17), (0, 43, 18)], [1.8, 1.4, 1.2, 0.6], HUESO, HUESO2, 5, 9)
        M.estandarte((s * 38, 55, 6), 6, 24, s * 18, signo_manzana)
        M.estandarte((s * 29, 31, 6), 4, 14, s * 12, signo_manzana)
    return M


def cultivo():
    """The Growing Centre (its plate: the ear of wheat): a cone of orchards upside down, under the roots that grip the roof; the water winds
    down before it from deck to deck, two suns of fire give it day, and its long cloths fall at its corners."""
    M = Oasis(55)
    ribera(M, 32, 4)
    M.voladizo(80, 101, -32)
    raigones(M, 86, 100, 6, 15, 5, 2.8)
    M.celosia([(0, 22, 0), (0, 44, -2), (0, 66, -3), (0, 88, -2)], [4, 6.5, 8, 11], 12, 12)
    # Its decks: (height, how far from the middle, how many, their radius).
    def siembra(p, r, que):
        for i in range(9 if r > 7 else 6):
            a, k = i * 137.5, math.sqrt((i + 0.4) / (9 if r > 7 else 6)) * 0.78 * r
            q = p + dirs(a)[0] * k
            if que == "trigo":
                for j in range(4):
                    d = dirs(j * 90 + i * 30)[0]
                    M.hoja(q + d * r * 0.1, uni(UP + d * 0.18), r * 0.62, r * 0.13, 0xA87414, 0xFFD044, 0.0, uni(d + UP * 0.01), 0.2)
            elif que == "fruta":
                M.tubo([q, q + UP * r * 0.24], [r * 0.05], HUECO, 3, 1)
                M.mata(q + UP * r * 0.2, r * 0.3, HOJAS, 3)
                for j in range(3):
                    M.bola(q + dirs(j * 120 + i * 40)[0] * r * 0.21 + UP * r * 0.36, r * 0.075, 0xC81E10, 0xFF6A3A, 4, 2, 0.0)
            elif que == "hojas":
                M.roseta(q + UP * r * 0.06, UP, r * 0.26, [0x5CB020, 0x7ACC34], 7)
                M.roseta(q + UP * r * 0.14, UP, r * 0.15, [0xA4E05A], 5)
            elif i < 5:
                M.seta(q, r * (0.62 - 0.05 * i))
    que = ("trigo", "fruta", "hojas", "setas")
    k = 0
    for y, R, n, r, g in ((70, 27, 6, 11, 30), (57, 23.5, 6, 9.6, 0), (44, 18.5, 5, 8.6, 36), (32, 13, 4, 7.0, 45), (22, 6.5, 3, 5.4, 0)):
        for i in range(n):
            a = g + i * 360 / n
            if abs((a + 180) % 360 - 180) < 8 and y > 30:
                k += 1
                continue  # the way of the water
            d = dirs(a)[0]
            p = d * R + UP * (y + 2.0 * (i % 2))
            M.cubierta(p, r, 14, r * 0.95, 4, 0, 2, remate=i % 2 == 0)
            siembra(p + UP * 0.2, r, que[k % 4])
            M.hueso([p - UP * r * 0.3, d * R * 0.5 + UP * (y - 1), d * 4 + UP * (y + 6)], [1.7, 1.4, 2.0], HUESO, HUESO2)
            k += 1
    # The ribbon of water, from deck to deck, and the falls.
    ps = [(2, 72, 20), (9, 65, 29), (1, 59, 32), (-8, 53, 29), (-1, 47, 27), (7, 41, 25), (0, 35, 24), (-6, 30, 20), (0, 25, 16)]
    M.tubo(ps, [1.4, 2.2, 2.2, 2.0, 1.6], AGUA, 6, 34, 0.0, AGUA2)
    M.tubo([V(*p) + V(0, 1.3, 1.2) for p in ps], [0.4, 0.8, 0.8, 0.6], AGUA3, 3, 34, 0.0)
    M.cascada((0, 25, 15), 0.8, 4.6)
    for a, R, y in ((-52, 20, 32), (52, 20, 32), (-95, 27, 45), (95, 27, 45)):
        M.cascada(dirs(a)[0] * R + UP * (y + 1), 0.8, 2.6, a)
    for s in (-1, 1):  # its suns
        c = V(s * 15, 68, 27)
        with M.adorno(c - UP * 6.6, 13.2, 13.2):
            M.bola(c, 3.2, FUEGO2, 0xFFFBD0, 9, 6, 0.0)
            for i in range(10):
                q = i / 10 * TAU
                e = V(math.sin(q), math.cos(q), 0)
                w = V(e[1], -e[0], 0) * 0.8
                M.pon([c + e * 3 - w, c + e * 3 + w, c + e * (6.2 if i % 2 else 5)], [(0, 1, 2)], FUEGO3, 0.0)
            M.tubo([c + V(math.sin(q), math.cos(q), 0) * 6.6 for q in np.linspace(0, TAU, 19)], [0.45], FUEGO2, 4, 18, 0.0)
        M.hueso([c - V(0, 0, 3), (s * 12, 74, 16), (s * 6, 80, 4)], [0.7, 1.1, 1.6], HUESO2)
    # Its point of violet petals.
    for i in range(7):
        a = i * 360 / 7
        M.ala(V(0, 18, 0) + dirs(a)[0] * 4.5, a, 5, 7, 1, 12, (VIOLETA, 0xC03AC0, 0xFF9A30), NARANJA, 6, 2, pie=0.7)
    M.gota((0, 14, 0), 2.6, (0xB040E0, 0xFFD0FF))
    # Its roofs: eight leaves as the corners of its star.
    for a, l, w, g in ((52, 41, 24, 16), (-52, 41, 24, -16), (128, 38, 24, 10), (-128, 38, 24, -10), (92, 34, 15, 0), (-92, 34, 15, 0), (180, 30, 16, 0)):
        M.ala(dirs(a)[0] * 6 + UP * 87, a, l, w, 6, 13, gira=g, vela=True)
    M.estandarte((0, 88, 27), 16, 33, 0, signo_trigo, corto=True)
    M.hueso([(0, 90, 2), (0, 92, 14), (0, 88.6, 26.6)], [2.8, 2.0, 1.2], HUESO2)
    for a in (-52, 52, -128, 128):
        M.estandarte(dirs(a)[0] * 41 + UP * 72, 7, 44 if abs(a) < 90 else 38, a * 0.55 if abs(a) < 90 else a, signo_trigo)
    return M


# ── The plate of the sprout ───────────────────────────────────────────────────────────────────────────────────────────
def brote():
    """The plate of the sprout: a long walk, winding, before the great arched hall with its emblem on its stem, the dragon of water in its
    fountain; the galleries under their shells to one side, the dragon of fire in its vault to the other; its feet, lanterns that pour."""
    M = Oasis(57)
    ribera(M, 42, 8)
    M.muro(104, 90, -34)
    for x, y in ((-34, 62), (-30, 34), (-4, 78), (4, 30), (30, 70), (36, 44)):
        M.garra((x * 0.85, y, -12), (x, y + 4, -34), 2.6)
    Y = 32.0
    # The walk: its outline winds, as the plan's.
    def borde(k):
        out = []
        for i in range(44):
            q = i / 44 * TAU
            x = math.sin(q) * 47
            f = math.cos(q)
            z = (18 + 6.5 * math.cos(x / 47 * TAU * 1.05)) * f if f > 0 else 15 * f
            out.append((x * k, z * k + 3 * (1 - k)))
        return out
    M.losa(borde(1), Y - 2.4, Y, 0xE4B884, HUESO2, HUESO, 0.9)
    M.faja(borde(1), 0.985, Y + 1.9, Y + 2.5, [HUESO2], 0.3)
    M.faja(borde(1), 0.985, Y, Y + 0.5, [HUESO], 0.3)
    B = borde(1)
    for i, (x, z) in enumerate(B):
        M.caja((x * 0.985, Y, z * 0.985), (0.5, 2.6, 0.5), HUECO)
        if i % 4 == 0 and z > 0:
            M.caja((x * 0.975, Y, z * 0.975), (1.3, 3.8, 1.3), FUEGO3, 0.3, 0.0)
        if i % 3 == 1:
            M.cuelga((x, Y - 1, z), 5 + 7 * azar(i), HOJAS[i % 3], 0xB060E8 if i % 2 else 0x8CD038, 1.5)
    for i in range(9):
        M.gente((-36 + i * 9, Y + 0.2, 17 + 2.5 * math.cos(i * 1.6)), 180 * (i % 2), 3.4, (0x3A2030, 0x0A3A6A, 0x7A2A10)[i % 3])
    # Its feet: lanterns of bone, each with its thread of water; and the great fall of the middle.
    for x, z, r, b in ((-36, 8, 8.5, 17), (-17, 13, 7.4, 20), (19, 14, 8.0, 21), (37, 8, 8.6, 17)):
        y = Y - 8
        M.cubierta((x, y, z), r, 16, 4, 6, 2, 3, remate=False)
        for i in range(8):
            d = dirs(i * 45)[0]
            M.hueso([V(x, y, z) + d * r * 0.95, V(x, Y - 2.2, z) + d * r * 1.05], [0.6, 0.9], HUESO2, lados=4, n=1)
            M.hueso([V(x, y - 1, z) + d * r * 0.9, V(x, y - b * 0.35, z) + d * r * 0.42, V(x, y - b * 0.8, z) + d * r * 0.1], [0.8, 0.6, 0.4], HUESO2, lados=4, n=6)
        M.torno(x, z, [(r * 0.62, y + 0.3, LUZ), (r * 0.6, Y - 2.4, 0xF09020)], AMBAR, 12, 0.0)
        M.torno(x, z, [(0.05, y - b * 0.85, ORO), (r * 0.12, y - b * 0.7, FUEGO2), (r * 0.36, y - b * 0.3, FUEGO3), (r * 0.7, y - 1, 0xD8701A)], AMBAR, 8, 0.0)
        M.cinta([(x, y - b * 0.8, z), (x, 0.8, z)], 1.2, AGUA3, V(0, 0, 1), 1, 0.0)
        M.cinta([(x, y - b * 0.8, z), (x, 0.8, z)], 2.0, AGUA2, V(1, 0, 0), 1, 0.0)
    M.torno(1, 8, [(9, 0.8, AGUA3), (6.4, 3, AGUA2), (5.6, Y - 2, 0xFFC860)], AGUA2, 14, 0.0)
    for i in range(9):
        d = dirs(i * 40)[0]
        M.hueso([V(1, 7, 8) + d * 6.4, V(1, Y - 9, 8) + d * 6.4, V(1, Y - 2, 8) + d * 11], [0.5, 0.9, 1.4], HUESO2, lados=4, n=5)
    # The great hall: its arch, its lit panes, and the emblem on its stem.
    HX, HZ, HY = 19.0, 3.0, 88.0
    arco = lambda u, k=1.0, z=0.0: V(u * HX * k, Y + (HY - Y) * k * (1 - abs(u) ** 2.3) ** 0.62, HZ + 5 * (1 - u * u) + z)
    us = [math.sin(q) for q in np.linspace(-math.pi / 2, math.pi / 2, 21)]
    M.malla([[V(arco(u, 0.96)[0], Y + 0.2 + (arco(u, 0.96)[1] - Y) * k, arco(u)[2] - 2.2) for u in us] for k in (0, 0.3, 0.62, 1.0)], np.array([lin(LUZ), lin(0xFFC050), lin(0xD87818), lin(0x7A3A5A)]), 0.0, False)
    for u in (-0.8, -0.6, -0.4, -0.2, 0.2, 0.4, 0.6, 0.8):
        t = arco(u, 0.96)
        M.hueso([(t[0], Y, t[2] - 1.2), (t[0], t[1], t[2] - 1.2)], [0.42], HUESO, lados=4, n=1)
    for h in (0.24, 0.44):
        f = [u for u in us if arco(u, 0.96)[1] > Y + (HY - Y) * h]
        M.tubo([(arco(u, 0.96)[0], Y + (HY - Y) * h, arco(u)[2] - 1) for u in f], [0.6], HUECO, 4, len(f), 0.1)
    M.hueso([arco(u) for u in us], [2.6, 2.2, 2.4, 2.2, 2.6], HUESO, HUESO2, 6, 26)
    M.hueso([arco(u, 1.0, -9) for u in us], [2.2], HUESO, HUESO2, 5, 20)
    M.hueso([arco(0, 1.0), (0, HY + 6, 9), (0, HY + 15, 10)], [2.4, 1.6, 0.2], HUESO2)
    for s in (-1, 1):  # two ogives within, and the horns over it
        M.hueso([arco(s * 0.98), (s * 13, Y + 26, 7.6), (s * 5, Y + 38, 8.6), (0, Y + 41, 9)], [1.5, 1.2, 1.4], HUESO2, lados=5, n=10)
        M.hueso([(0, Y + 1, 9), (s * 1.8, Y + 14, 9), (s * 7.5, Y + 27, 9), (s * 7, Y + 41, 9), (0, HY - 2, 9)], [1.3, 1.1, 1.3, 1.1, 0.8], HUESO2, lados=5, n=14)
    M.hueso([(6, 84, 2), (19, 82, 2), (32, 89, 3), (41, 102, 5)], [3.2, 3.0, 2.0, 0.2], HUESO, HUESO2, 6, 14)
    M.hueso([(-6, 84, 0), (-15, 84, 0), (-23, 89, 0), (-27, 97, 1)], [2.8, 2.4, 1.5, 0.2], HUESO, HUESO2, 6, 10)
    c = V(0, Y + 35, 10.2)  # the medallion
    n = 20
    o = lambda k: [(math.sin(q / n * TAU) * 6.6 * k, (math.cos(q / n * TAU) * 8.2 + (2.6 if q in (0, n // 2) else 0) * (1 if q == 0 else -1)) * k) for q in range(n)]
    P = lambda x, y, z=0.0: c + V(x, y, z)
    M.malla([[P(*q, -0.5) for q in o(1.12)], [P(*q, 0.6) for q in o(1.08)], [P(*q, 0.2) for q in o(0.94)]], np.array([lin(HUESO), lin(0xFFD45A), lin(0xD08A1A)]), 0.1)
    for z in (0.1, -0.7):
        M.tela.pon([P(0, 0, z), *[P(*q, z) for q in o(0.95)]], [(0, i + 1, (i + 1) % n + 1) for i in range(n)], np.array([lin(0xFFFFFF)] + [mezcla(0xFFFFFF, 0x9A90B8, 0.4)] * n), 0.1)
    def pinta(ps, tono=ORO, z=0.0):
        ps = [P(x * 5.4, y * 6.0, 0.4 + z) for x, y in ps]
        m = np.mean(ps, 0)
        M.pon([m, *ps], [(0, i + 1, (i + 1) % len(ps) + 1) for i in range(len(ps))], tono, 0.0)
    signo_brote(pinta)
    # The dragon of water, in front, and that of fire in its vault.
    with M.adorno((-6, Y + 0.2, 14), 22, 17):
        M.fuente((-6, Y, 14), 8.6, False)
        M.sierpe((-6, Y + 1.2, 14), 21, False, 1)
    for i in range(6):
        M.cristal(V(-6, Y, 14) + dirs(i * 60 + 30)[0] * 10, 3.6, 0x2FC4F0)
    p = V(33, Y, 5)
    M.torno(p[0], p[2], [(0.02, Y + 0.3, 0xFFC060), (13, Y + 0.2, 0xE8842A)], AMBAR, 18, 0.0)
    M.malla([[p + V(math.sin(q) * 13 * k, max(0, math.cos(q)) * 24 * k, -7 + 5 * k) for q in np.linspace(-1.55, 1.55, 11)] for k in (0.02, 0.62, 1.0)], np.array([lin(0xFFA838), lin(0xB8400C), lin(0x4A1818)]), 0.0, False)
    M.hueso([p + V(math.sin(q) * 14.5, max(0, math.cos(q)) * 25.5, 1) for q in np.linspace(-1.57, 1.57, 11)], [2.0], HUESO, HUESO2, 6, 18)
    with M.adorno(p + V(0, 0.3, 4), 19, 15):
        M.fuente(p + V(0, 0, 4), 7, True)
        M.sierpe(p + V(0, 1.2, 4), 18, True, -1)
    M.ala((22, Y + 25, -1), 82, 33, 27, 7, 14, gira=-18, vela=True)
    M.ala((26, Y + 34, -8), 96, 24, 20, 5, 8, gira=-10, vela=True)
    M.galeria((26, Y + 32, -5), 10, 7, 60)
    # The galleries of the other side, stacked: (across, height, forward, radius, height of its rooms, where its beak looks).
    for x, y, z, r, h, a in ((-26, 74, -5, 15, 10, -70), (-34, 55, -2, 14.5, 9.5, -78), (-41, 38, 3, 11, 8, -80), (-27, Y + 0.4, 15, 10, 8, -62)):
        M.galeria((x, y, z), r, h, a)
        if y > Y + 1:
            M.hueso([(x, y - 2, z - 3), (x * 0.7 - 4, y - 3, -8), (-14, y + 4, -9)], [2.4, 1.9, 2.6], HUESO, HUESO2)
        if y > Y + 10:
            for s in (-1, 1):
                M.hueso([(x + s * r * 0.8, y - 1, z + 4), (x + s * r * 0.95, y - 9, z + 5), (x + s * r * 0.7 - 2, y - 17, z + 4)], [1.6, 1.1, 1.4], HUESO, HUESO2)
    for x, z in ((-18, -10), (18, -10)):
        M.celosia([(x, Y - 4, z), (x * 0.95, Y + 16, z), (x * 0.8, Y + 36, z), (x * 0.5, HY - 4, z + 2)], [5, 5.5, 5, 5], 10, 11)
    M.ala((-4, HY - 2, -8), -128, 30, 24, 8, 8, vela=True)
    M.ala((6, HY - 2, -8), 122, 34, 25, 8, 6, vela=True)
    M.ala((10, HY - 3, -2), 80, 27, 17, 12, -5, gira=-16, vela=True)
    # What hangs, and its banners.
    for x, y, z, b in ((-46, 52, 8, 5), (47, 52, 5, 4), (30, 86, 3, 5), (-12, 68, 14, 3)):
        M.farol((x, y, z), b, 2.0, (0x9040E0, 0xFFD890))
    for x, y, z, w, l, a in ((-17.5, 80, 11, 6.6, 31, -6), (17.5, 80, 11, 6.6, 31, 6), (-34, Y - 2.6, 21, 4.4, 14, -14), (-7, Y - 2.6, 23.5, 4.4, 14, 0), (10, Y - 2.6, 23.5, 4.4, 14, 0), (31, Y - 2.6, 21, 4.4, 14, 14), (46, Y - 2.6, 9, 4.4, 13, 60)):
        M.estandarte((x, y, z), w, l, a, signo_brote)
    return M


# Which of the two plates is which: Berón has not said yet (2026-12-28); each fits either size. To change them, change these two names.
MAESTRO, ENTRENAMIENTO = brote, fuego_y_agua

EDIFICIOS_OASIS = {
    "oasis-comandante": comandante_agua, "oasis-comandante-fuego": comandante_fuego, "oasis-mini-agua": mini_agua, "oasis-mini-fuego": mini_fuego,
    "oasis-minis": minis_arbol, "oasis-minis-2": minis_helice, "oasis-minis-3": minis_loto, "oasis-maestro": MAESTRO, "oasis-residencias": residencias,
    "oasis-entrenamiento": ENTRENAMIENTO, "oasis-ciencias": ciencias, "oasis-convivencia": convivencia, "oasis-alimentacion": alimentacion, "oasis-cultivo": cultivo,
}
