import { ARBOL, COLOSALES, EDIFICIOS, ISLAS, LAGO, MESETA, MIRADOR, POZAS } from "../data/oasis";
import { agua, sitioEdificio, suelo } from "../domain/caverna";

/** The places of the oasis in its Mapa (src/oasis.ts) and in its catalogue (catalogos/data/en-escena.ts). */
export interface SitioOasis {
  readonly id: string;
  readonly label: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  readonly r: number;
  readonly cat: "Oasis" | "Colosales" | "Edificios";
}

export const sitiosOasis = (): readonly SitioOasis[] => [
  { id: "mirador", label: "El mirador", desc: "Donde se llega: el lago delante, las terrazas a la izquierda y los edificios a la derecha", x: MIRADOR.x, z: MIRADOR.z, r: 20, cat: "Oasis" },
  { id: "arbol", label: "El gran árbol violeta", desc: "Alumbra la caverna desde su meseta, con sus cascadas", x: ARBOL.x, z: ARBOL.z, r: 40, cat: "Oasis" },
  { id: "lago", label: "El lago", desc: "Se bucea (X baja, A sube): abajo, corales de cristal, micelio y estalagmitas que brillan, y los proteos", x: LAGO[0].x, z: LAGO[0].z, r: 40, cat: "Oasis" },
  { id: "terrazas", label: "Las terrazas calientes", desc: "Pozas de travertino que bajan del colosal de fuego al lago", x: POZAS[3]!.x, z: POZAS[3]!.z, r: 30, cat: "Oasis" },
  { id: "isla", label: "La isla de los árboles sombrilla", desc: "En el lago: se llega nadando", x: ISLAS[0].x, z: ISLAS[0].z, r: 14, cat: "Oasis" },
  { id: "meseta", label: "La meseta de la cascada", desc: "Lo más alto a lo que se sube andando", x: MESETA.x, z: MESETA.z, r: 30, cat: "Oasis" },
  ...COLOSALES.map((c) => ({ id: c.id, label: c.nombre, desc: `Uno de los dos que hicieron el oasis, y ya estaban antes que él; de ${c.id === "colosal-agua" ? "él salió el Wendigo" : "él salió la Wendigo"} del Oasis`, x: c.x, z: c.z, r: 40, cat: "Colosales" as const })),
  ...EDIFICIOS.map((e) => ({ id: e.id, label: e.nombre, desc: "Agarrado a la pared del este", x: sitioEdificio(e).x, z: sitioEdificio(e).z, r: e.talla * 0.45, cat: "Edificios" as const })),
];

/** Dry rock, near flat, where someone can stand. */
export function seco(x: number, z: number): boolean {
  const y = suelo(x, z);
  if (y === undefined || agua(x, z) !== undefined) return false;
  return [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].every(([dx, dz]) => Math.abs((suelo(x + dx!, z + dz!) ?? Infinity) - y) < 0.6);
}

/** Where the final boss that came out of a colossal stands: on dry rock before it, out from under it, his or her back to it. */
export function puestoJefe(colosal: (typeof COLOSALES)[number]["id"]): { readonly x: number; readonly z: number; readonly yaw: number } {
  const c = COLOSALES.find((q) => q.id === colosal)!;
  const a = Math.atan2(c.mira.z - c.z, c.mira.x - c.x);
  for (let r = c.alto * 0.5; r < c.alto * 1.3; r += 4)
    for (const mas of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7]) {
      const [x, z] = [c.x + Math.cos(a + mas) * r, c.z + Math.sin(a + mas) * r];
      if (seco(x, z)) return { x, z, yaw: Math.atan2(x - c.x, z - c.z) };
    }
  throw new Error(`sin sitio ante ${colosal}`);
}
