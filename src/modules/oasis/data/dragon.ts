import { fact } from "@modules/aerial-sanctuary/data/sources";

/**
 * EL DRAGÓN GUARDIÁN DEL OASIS SUBTERRÁNEO (Berón 2026-12-28, con su lámina «dragón subterráneo»: «la criatura es el dragón
 * del santuario subterráneo»). Está hecho del oasis: el cuerpo de anguila y las branquias de pluma del proteo, al que en
 * 1689 se tomaba por cría de los dragones de bajo tierra; la piel de travertino, el vientre de placas claras, musgo en el
 * lomo y unas alas pequeñas de membrana, de adorno. Su modelo: tools/blender/dragon_oasis.py → public/modelos/dragon-oasis.glb.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;

export const FUENTES_DRAGON_OASIS = {
  lamina: "Berón 2026-12-28: su lámina del dragón subterráneo (planta, alzados y detalles, con sus medidas)",
  proteo: `${W("Olm")} (Valvasor contó en 1689 que la gente tomaba a los proteos que sacaban las lluvias por crías de los dragones de bajo tierra; nada retorciendo el cuerpo como una anguila; tres pares de branquias de pluma rojas)`,
  travertino: `${W("Travertine")} (la caliza que dejan las aguas termales, en capas y costras claras)`,
} as const;

/** Del morro a la punta de la cola en el modelo, m (el de la lámina, con la cola estirada; ella da de 3,5 a 5 m con la cola enroscada). */
const DEL_MODELO = { largoM: 7, delanteM: 2.46, detrasM: 4.54 } as const;

/**
 * Su talla de guardián, m. Los demás miden ~3,6 km (fauna/domain/protector.ts) y vuelan por fuera de su santuario; este vive
 * dentro de una caverna de 1,25 km: se queda en lo más que le deja volar entre la copa del gran árbol y la bóveda.
 */
export const LARGO_DRAGON_OASIS = fact(220, "ficcion", FUENTES_DRAGON_OASIS.lamina, "220 m: lo que cabe volando dentro de la caverna; en la lámina, de 3,5 a 5 m");
export const ESCALA_DRAGON_OASIS = LARGO_DRAGON_OASIS.value / DEL_MODELO.largoM;

/** Desde el arranque de la cola, su centro: lo que mide hacia delante y hacia atrás; y su media anchura con el musgo y las patas recogidas, m. */
export const TALLA_DRAGON_OASIS = {
  largo: LARGO_DRAGON_OASIS.value,
  delante: DEL_MODELO.delanteM * ESCALA_DRAGON_OASIS,
  detras: DEL_MODELO.detrasM * ESCALA_DRAGON_OASIS,
  cuerpo: 0.32 * ESCALA_DRAGON_OASIS,
  /** La cabeza con su corona de tentáculos. */
  cabeza: 0.75 * ESCALA_DRAGON_OASIS,
} as const;

/**
 * SU RONDA (nuestra): una vuelta a la caverna entre la copa del gran árbol y la bóveda, serpenteando (`meandros` hacia dentro
 * y hacia fuera) y subiendo y bajando (`olas`). Nada en el aire como el proteo en el agua: vuela por hechicería, no con esas
 * alas. Su paso es el de una anguila, media talla por segundo, a su escala (semejanza de Froude); dormido, a la deriva.
 */
export const RONDA_DRAGON_OASIS = {
  radio: 250,
  altura: 186,
  meandros: { n: 5, m: 12 },
  olas: { n: 4, m: 7 },
  velocidadMs: 0.5 * DEL_MODELO.largoM * Math.sqrt(ESCALA_DRAGON_OASIS),
  velocidadDescansoMs: 0.18 * DEL_MODELO.largoM * Math.sqrt(ESCALA_DRAGON_OASIS),
  rondaS: 480,
  descansoS: 240,
  transicionS: 20,
  /** Lo que tarda cada onda de su cuerpo, s (la de una anguila, ~1 s, a su escala). */
  ondaS: Math.sqrt(ESCALA_DRAGON_OASIS),
  azInicio: 0.4,
} as const;
