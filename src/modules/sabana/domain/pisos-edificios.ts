import { EDIFICIO_CENTRO, SITIOS_CENTRO } from "@modules/lengai/domain/centro-entrenamiento";
import { EDIFICIO_CONVIVENCIA, SITIOS_CONVIVENCIA } from "@modules/lengai/domain/convivencia";
import type { EdificioArbol, SitioCentro } from "@modules/lengai/domain/edificio-arbol";
import { EDIFICIO_ESCUELA, SITIOS_ESCUELA } from "@modules/lengai/domain/escuela";
import { EDIFICIO_MATRIZ, SITIOS_MATRIZ } from "@modules/lengai/domain/matriz";
import { EDIFICIO_RESIDENCIAS, SITIOS_RESIDENCIAS } from "@modules/lengai/domain/residencias";
import type { SalaInterior } from "@modules/lengai/domain/salas-interiores";
import type { EdificioSabana } from "@modules/lengai/domain/jornada-sabana";
import { EDIFICIOS_TRAIDOS, PLANO_SAB001, PLANO_SAB002 } from "./edificios";

/**
 * LOS PISOS DE LOS EDIFICIOS-ÁRBOL en su sitio de la sabana: a cuál lleva el Mapa (los mismos de la sabana de Lengai,
 * movidos con su edificio) y dónde hacen su jornada los humanos. Alturas sobre el suelo del claro. Puro.
 */
const traido = (id: string): EdificioArbol => EDIFICIOS_TRAIDOS.find((t) => t.sitio.id === id)!.plano;

/** Where the jornada's four buildings stand here: the training centre is SAB-001 and the school, SAB-002. */
export const EDIFICIOS_JORNADA: Readonly<Record<EdificioSabana, { readonly id: string; readonly plano: EdificioArbol }>> = {
  centro: { id: "SAB-001", plano: PLANO_SAB001 },
  escuela: { id: "SAB-002", plano: PLANO_SAB002 },
  matriz: { id: "SAB-003", plano: traido("SAB-003") },
  residencias: { id: "SAB-004", plano: traido("SAB-004") },
};

/** A place on a floor of one of the buildings, for the Mapa. */
export interface PisoEdificio extends SitioCentro {
  readonly edificio: string;
}

const mover = (edificio: string, de: EdificioArbol, a: EdificioArbol, sitios: readonly SitioCentro[]): PisoEdificio[] =>
  sitios
    .filter((s) => s.y > 0.5)
    .map((s) => {
      const p = de.aPlano(s.x, s.z);
      const m = de.aPlano(s.mira.x, s.mira.z);
      return { ...s, edificio, ...a.aEscena(p.bx, p.by), mira: a.aEscena(m.bx, m.by) };
    });

export const PISOS_EDIFICIOS: readonly PisoEdificio[] = [
  ...mover("SAB-001", EDIFICIO_CENTRO, PLANO_SAB001, SITIOS_CENTRO),
  ...mover("SAB-002", EDIFICIO_ESCUELA, PLANO_SAB002, SITIOS_ESCUELA),
  ...mover("SAB-003", EDIFICIO_MATRIZ, traido("SAB-003"), SITIOS_MATRIZ),
  ...mover("SAB-004", EDIFICIO_RESIDENCIAS, traido("SAB-004"), SITIOS_RESIDENCIAS),
  ...mover("SAB-005", EDIFICIO_CONVIVENCIA, traido("SAB-005"), SITIOS_CONVIVENCIA),
];

/**
 * A point of the building at its site here (y: over its clearing's ground) in one of its rooms cut from its own model
 * (`origen`): the room's own space (x, y up, z = −plan y). Undefined for a room that is a model apart.
 */
export function enSalaDe(sala: SalaInterior, plano: EdificioArbol, x: number, y: number, z: number): { x: number; y: number; z: number } | undefined {
  const o = sala.origen;
  if (!o) return undefined;
  const p = plano.aPlano(x, z);
  const k = o.ancha ?? 1;
  return { x: (p.bx - o.bx) * k, y: y - o.z, z: -(p.by - o.by) * k };
}
