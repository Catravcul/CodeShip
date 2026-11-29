/** The microcosms, as data (data/tipos.ts): the Academy (data/academia.ts) and the Republic (data/republica.ts). */
import * as A from "./academia";
import { DIALOGOS } from "./dialogos-academia";
import { PASOS_ACADEMIA, PREGUNTAS_ACADEMIA, RETOS_ACADEMIA, RETOS_PLATON } from "./retos-academia";
import { JORNADA } from "../domain/vida";
import type { MicroDatos } from "./tipos";
import { REPUBLICA } from "./republica";
import { LICEO } from "./liceo";

export { REPUBLICA, LICEO };

export const ACADEMIA: MicroDatos = {
  id: "academia-platon",
  nombre: "La Academia",
  FECHA: A.FECHA,
  HALF: A.HALF,
  EDIFICIOS: A.EDIFICIOS,
  PERIBOLO: A.PERIBOLO,
  PERIBOLO_MUROS: A.PERIBOLO_MUROS,
  LUGARES_ABIERTOS: A.LUGARES_ABIERTOS,
  ALTARES: A.ALTARES,
  AGUAS: A.AGUAS,
  PUENTES: A.PUENTES,
  COSAS_FUERA: A.COSAS_FUERA,
  trees: A.trees,
  FONDO: A.FONDO,
  CAMINO: { x0: -20, x1: 20, z0: A.HALF, z1: 520, ground: 0xc9b48e },
  PORTAL: A.PORTAL,
  CARRO: A.CARRO,
  LUGARES: A.LUGARES,
  HUBS: A.HUBS,
  ENTRE: A.ENTRE,
  CENTRO: "dentro",
  PERSONAS: A.PERSONAS,
  FAMILIAS: A.FAMILIAS,
  HISTORIA: A.HISTORIA,
  RETOS: { ...RETOS_ACADEMIA, ...RETOS_PLATON },
  PREGUNTAS: PREGUNTAS_ACADEMIA,
  PASOS: PASOS_ACADEMIA,
  DIALOGOS,
  JORNADA,
  COMPANERO: "platon",
  SIGUIENTE: { id: "republica-platon", label: "Entrar en la mente de Platón: la República" },
  SUELO: { llanura: 0xa89a6e, distrito: 0xb9a77a, patio: 0xe9d6a6 },
  CIELO: 0xa9cbe6,
  LLEGADA: `${A.FECHA.label}. Platón te espera al final del camino: eres su aprendiz. Para volver, el portal junto al camino.`,
  FIN: "Has vivido con Platón su vida en la Academia. Vuelve por el portal cuando quieras.",
};

/** Every microcosm by id (the machine's list and Plato's door). */
export const MICROS: Readonly<Record<string, MicroDatos>> = { [ACADEMIA.id]: ACADEMIA, [REPUBLICA.id]: REPUBLICA, [LICEO.id]: LICEO };
