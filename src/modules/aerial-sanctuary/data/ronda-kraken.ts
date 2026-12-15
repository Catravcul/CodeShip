import { ESFERA } from "./esfera";
import { AGUJERO_NEGRO, CUERPOS, libreDelSistemaSolar, sitioQuieto } from "./centro-galactico";
import { COMPUERTAS_S2, dondeCompuerta } from "./compuertas";
import { NAVE_KRAKEN, rondaCerrada, type P3, type RondaKraken } from "../domain/kraken";

/**
 * THE KRAKEN'S ROUND THROUGH THE WHOLE SHIP (D166, T124; docs/design/emblemas-y-protectores.md). Berón, 2026-12-15:
 * «todos los protectores hacen guardia… el kraken toda la nave, no solo la cúpula». It swims a closed way (its waypoints,
 * m from the sphere's middle; nuestro), face first (D171): by the plant's gate on the equator, over Neptune, Mars, up by the
 * top hatch, over Saturn and the Earth, down across the planets' plane between the Earth and Uranus to the black hole (the
 * emblem's cradle, at the lower pole), up again past Uranus, over Venus, by the south gates, over Jupiter and Mercury and
 * back. Each waypoint passes near something it guards; the way between them keeps its whole body (`radioKraken`) clear of
 * the floors' bubbles (the planets and the Sun), the black hole, the gates and their tunnels, the wall and the crab's way
 * up the axis. Checked in ronda-kraken.test.ts (and by the common guard test, fauna/application/guardias.test.ts).
 */
export const RONDA_KRAKEN = {
  puntos: [
    { x: 2350, y: 520, z: -60, por: "compuerta-planta" },
    { x: 2050, y: 700, z: 980, por: "neptuno" },
    { x: 420, y: 760, z: 1180, por: "marte" },
    { x: 100, y: 1700, z: 1250, por: "subiendo hacia la compuerta de arriba" },
    { x: -600, y: 2330, z: 760, por: "compuerta-arriba" },
    { x: -760, y: 860, z: 1560, por: "saturno" },
    { x: -1000, y: 700, z: 380, por: "tierra" },
    { x: -1950, y: 0, z: 480, por: "plano de los planetas" },
    { x: -620, y: -2280, z: 260, por: "agujero negro" },
    { x: -1550, y: -60, z: -1850, por: "plano de los planetas" },
    { x: -1950, y: 740, z: -900, por: "urano" },
    { x: -330, y: 760, z: -920, por: "venus" },
    { x: 0, y: 560, z: -2480, por: "compuertas del sur" },
    { x: 600, y: 760, z: -1250, por: "jupiter" },
    { x: 720, y: 800, z: -760, por: "mercurio" },
  ] as const,
  /** It starts its round here (m along it). */
  inicio: 0,
  source: "nuestro (D166, T124): los puntos de su ronda; la comprueba ronda-kraken.test.ts",
} as const;

let memo: RondaKraken | undefined;
/** Its round in the ship (world m). */
export function rondaKraken(): RondaKraken {
  if (memo) return memo;
  const C = ESFERA.centre;
  return (memo = rondaCerrada(RONDA_KRAKEN.puntos.map((p) => ({ x: C.x + p.x, y: C.y + p.y, z: C.z + p.z })), C));
}

/** A thing it guards (or keeps clear of): its id, middle and radius (world m). */
export interface CosaNave {
  readonly id: string;
  readonly c: P3;
  readonly r: number;
}

/** What it guards (D166): every floors' bubble (the Sun and the planets), the gates and the emblem's cradle. */
export function guardaKraken(tuneles: readonly { readonly id: string; readonly centre: P3; readonly half: P3 }[] = []): CosaNave[] {
  const C = ESFERA.centre;
  const E = { ...C, r: ESFERA.r };
  const out: CosaNave[] = CUERPOS.map((c) => {
    const s = sitioQuieto(c.id);
    return { id: c.id, c: { x: C.x + s.x, y: C.y + s.y, z: C.z + s.z }, r: c.alcance };
  });
  for (const g of COMPUERTAS_S2) {
    const d = dondeCompuerta(E, g);
    out.push({ id: g.id, c: { x: d.x, y: d.y, z: d.z }, r: 0 });
  }
  for (const t of tuneles) out.push({ id: t.id, c: t.centre, r: Math.hypot(t.half.x, t.half.y, t.half.z) });
  out.push({ id: "cuna del emblema (agujero negro)", c: AGUJERO_NEGRO.centro, r: AGUJERO_NEGRO.alcance });
  return out;
}

/** Whether a ball of its body (middle `p`, radius `r`) is clear of the ship: the wall, the Sun and planets, the black hole and the axis' column. */
export function libreEnNave(p: P3, r: number, margen = 0): boolean {
  const C = ESFERA.centre;
  if (Math.hypot(p.x - C.x, p.y - C.y, p.z - C.z) + r > ESFERA.r - margen) return false;
  // D8 (T131): planned with the spheres where they stand at the turn's start (queda: por los huecos entre órbitas).
  if (!libreDelSistemaSolar(p, r + margen, 0)) return false;
  const B = AGUJERO_NEGRO;
  if (Math.hypot(p.x - B.centro.x, p.y - B.centro.y, p.z - B.centro.z) < B.alcance + r + margen) return false;
  if (p.y - C.y + r > NAVE_KRAKEN.suelo && Math.hypot(p.x - C.x, p.z - C.z) - r < NAVE_KRAKEN.eje + margen) return false;
  return true;
}
