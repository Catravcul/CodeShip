import type { Bola } from "../../fauna/domain/guardia";

/**
 * THE GUARDIAN'S ESCORT: the insignias that go with it besides its principal one, each in its own place round its head,
 * kept as it flies (Berón 2026-12-27; O16: «los emblemas deben estar CERCA»). Pure. Its places are data
 * (application/cortejos.ts), found once and checked over the whole round by cortejos.test.ts.
 */
export interface Puesto {
  /** From the head's centre, m: ahead, to its left, up. */
  readonly delante: number;
  readonly izquierda: number;
  readonly arriba: number;
}

type V = { readonly x: number; readonly y: number; readonly z: number };

/** The guardian's head, which way it goes (`frente`) and which way is up for it: both unit, square to each other. */
export interface Cabeza {
  readonly en: Bola;
  readonly frente: V;
  readonly arriba: V;
}

/** A head on a level flight that goes towards `rumbo`: level itself, whatever the climb. */
export function cabezaNivelada(en: Bola, rumbo: V): Cabeza {
  const h = Math.hypot(rumbo.x, rumbo.z) || 1;
  return { en, frente: { x: rumbo.x / h, y: 0, z: rumbo.z / h }, arriba: { x: 0, y: 1, z: 0 } };
}
/** A head that goes any way (the kraken turns straight up at times): its up, its back's side. */
export function cabezaLibre(en: Bola, rumbo: V, dorso: V): Cabeza {
  const h = Math.hypot(rumbo.x, rumbo.y, rumbo.z) || 1;
  const f = { x: rumbo.x / h, y: rumbo.y / h, z: rumbo.z / h };
  const k = dorso.x * f.x + dorso.y * f.y + dorso.z * f.z;
  const u = { x: dorso.x - k * f.x, y: dorso.y - k * f.y, z: dorso.z - k * f.z };
  const hu = Math.hypot(u.x, u.y, u.z) || 1;
  return { en, frente: f, arriba: { x: u.x / hu, y: u.y / hu, z: u.z / hu } };
}

/** How it rocks as it goes (nuestro): over what share of its length and how long each sway takes (s). */
export const MECE = { largo: 0.08, s: 11 } as const;
/** All of it fits in a ball of this radius, over its length: the scene draws it no wider (wings, antlers, arms). */
export const RADIO_CORTEJO = 0.6;
/** The radius of the ball it never leaves, its rocking too. */
export const radioCortejo = (largo: number): number => (RADIO_CORTEJO + MECE.largo) * largo;

/** Where the `i`-th of the escort, of `largo` m, is at time `t`, in its place: its middle (it looks where its guardian goes). */
export function enCortejo(c: Cabeza, p: Puesto, largo: number, i: number, t: number): V {
  const f = c.frente;
  const u = c.arriba;
  const iz = { x: u.y * f.z - u.z * f.y, y: u.z * f.x - u.x * f.z, z: u.x * f.y - u.y * f.x };
  const alto = p.arriba + MECE.largo * largo * Math.sin((2 * Math.PI * t) / MECE.s + i * 1.9);
  return {
    x: c.en.x + f.x * p.delante + iz.x * p.izquierda + u.x * alto,
    y: c.en.y + f.y * p.delante + iz.y * p.izquierda + u.y * alto,
    z: c.en.z + f.z * p.delante + iz.z * p.izquierda + u.z * alto,
  };
}

/**
 * Out of the way of `cuerpo` (its guardian's arms sweeping by, its principal): each ball too near pushes it straight out,
 * a few rounds of it. It gives way little by little as an arm comes and returns as it goes.
 */
export function cedeElPaso(p: V, radio: number, cuerpo: readonly Bola[], hueco = 20): V {
  let q = p;
  for (let vuelta = 0; vuelta < 12; vuelta++) {
    let libre = true;
    for (const b of cuerpo) {
      const R = b.r + radio + hueco;
      const v = { x: q.x - b.x, y: q.y - b.y, z: q.z - b.z };
      const d = Math.hypot(v.x, v.y, v.z);
      if (d >= R - 1e-6) continue;
      libre = false;
      const k = R / (d || 1);
      q = d ? { x: b.x + v.x * k, y: b.y + v.y * k, z: b.z + v.z * k } : { x: b.x, y: b.y + R, z: b.z };
    }
    if (libre) break;
  }
  return q;
}
