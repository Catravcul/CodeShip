import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import type { Bola, Guardia } from "@modules/fauna/domain/guardia";
import { guardiaDe } from "@modules/fauna/application/guardias";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { VEL_KRAKEN, bolasKraken, krakenEnRonda, type KrakenEnNave } from "@modules/aerial-sanctuary/domain/kraken";
import { rondaKraken } from "@modules/aerial-sanctuary/data/ronda-kraken";
import { PERIMETRO_GUARDIANA, RONDA_GUARDIANA, rutaGuardiana } from "@modules/selva/domain/guardiana";
import { companerasDe, type InsigniaDef } from "../data/insignias";
import { cabezaLibre, cabezaNivelada, cedeElPaso, enCortejo, radioCortejo, type Cabeza, type Puesto } from "../domain/cortejo";

/**
 * THE ESCORT OF EVERY GUARDIAN (docs/design/emblemas-y-protectores.md «Seis insignias por santuario»): in each escenario
 * of the law, the insignias besides its principal, each in its place round its guardian's head. The places are worked out
 * with the guardian's whole round: they touch neither it, nor its principal, nor each other, nor what stands in its way
 * (cortejos.test.ts asks it of every one; if a round or a size changes, it fails and says who hits what).
 */
export interface Cortejo {
  readonly escenario: string;
  /** Its guardian's row in «Personajes»; none in the selva, whose anaconda has no row yet (pendientes LS). */
  readonly protector?: string;
  /**
   * The longest it is drawn, m. At the emblems' ×776 an elephant or a whale would be bigger than the dragon: the big ones
   * stop here (licencia). The ship is the tightest: among its planets and floors only small ones fit.
   */
  readonly tope: number;
  /** One for each of `companerasDe(escenario)`, in that order. */
  readonly puestos: readonly Puesto[];
}

/** The smallest it is drawn, m: the bee's size (a fruit fly at ×776 would be 2 m). */
export const MINIMO_CORTEJO = 8;

const P = (delante: number, izquierda: number, arriba: number): Puesto => ({ delante, izquierda, arriba });

export const CORTEJOS: readonly Cortejo[] = [
  { escenario: "sabana", protector: "protector:dragon-sabana", tope: 700, puestos: [P(0, -779, 450), P(218, 450, 779), P(873, 200, 0), P(873, -500, 866), P(873, -1000, 0)] },
  { escenario: "selva", tope: 300, puestos: [P(258, 84, 315), P(86, -346, 346), P(0, 565, 326), P(0, 0, 653), P(619, -204, 353), P(172, 408, 707)] },
  { escenario: "polo-dragon", protector: "protector:dragon-hielo", tope: 700, puestos: [P(0, -181, 676), P(901, -346, 200), P(0, -1159, 311), P(322, 388, 1449), P(678, -600, 1039)] },
  { escenario: "nave", protector: "protector:kraken", tope: 120, puestos: [P(148, -152, 568), P(445, 0, 424), P(445, -228, 396), P(594, -76, 284), P(445, -152, 568)] },
  { escenario: "fondo", protector: "protector:ichthyotitan", tope: 400, puestos: [P(0, 580, 155), P(0, 155, 580), P(0, 280, 75), P(0, 306, 0), P(534, 100, 0)] },
  { escenario: "reino", protector: "protector:dragon", tope: 700, puestos: [P(0, 346, 200), P(0, 134, 134), P(0, 184, 49), P(0, -606, 350), P(0, 211, 0)] },
  { escenario: "oasis", protector: "protector:dragon-oasis", tope: 16, puestos: [P(30, 48, 0), P(30, -48, 0), P(55, 24, -8), P(55, -24, -8), P(66, 0, 8), P(4, 66, -4)] },
  { escenario: "isla", protector: "protector:quetzalcoatlus", tope: 500, puestos: [P(0, 483, 129), P(404, -87, 50), P(418, 222, 384), P(0, -129, 483), P(0, 155, -155)] },
];

export const cortejoDe = (escenario: string): Cortejo => {
  const c = CORTEJOS.find((q) => q.escenario === escenario);
  if (!c) throw new Error(`sin cortejo en ${escenario}`);
  return c;
};

/** How long it is drawn, m: its real length at the emblems' scale, between the bee's size and its escenario's top. */
export const largoEnCortejo = (i: InsigniaDef, c: Cortejo): number => Math.min(c.tope, Math.max(MINIMO_CORTEJO, figuraDeEspecie(i.especie)!.largo.valor * ESCALA_EMBLEMA));

/** Above the selva's tallest trees, m (the ceibas': selva/domain/varzea.ts). */
const COPAS_M = 60;
/** The anaconda of the selva: 3,6 km of body along her way (adapters/three/anaconda-voladora.ts), clear of the canopy. */
function guardiaSelva(): Guardia {
  const s = (t: number) => t * RONDA_GUARDIANA.velocidadMs;
  return {
    protector: "anaconda-de-la-selva",
    donde: "la várzea y el Solimões",
    cicloS: PERIMETRO_GUARDIANA / RONDA_GUARDIANA.velocidadMs,
    cuerpo: (t) => Array.from({ length: 46 }, (_, i) => ({ ...rutaGuardiana(s(t) - 80 * i), r: 110 })),
    guarda: [],
    cerca: 0,
    choca: (b) => (b.y - b.r < COPAS_M ? "las copas o el agua" : undefined),
    linea: (t) => rutaGuardiana(s(t)),
  };
}
let SELVA_G: Guardia | undefined;
export const guardiaDeCortejo = (c: Cortejo): Guardia => (c.protector ? guardiaDe(c.protector) : (SELVA_G ??= guardiaSelva()));

/** Its guardian's head at time `t` of its round. */
export function cabezaDe(c: Cortejo, t: number): Cabeza {
  if (c.escenario === "nave") return cabezaDelKraken(krakenEnRonda(rondaKraken(), VEL_KRAKEN * t, t, 1));
  const g = guardiaDeCortejo(c);
  const B = g.cuerpo(t);
  let rumbo = g.rumbo?.(t);
  if (!rumbo) {
    const dt = g.cicloS / 720;
    const a = g.linea ? g.linea(t) : B[0]!;
    const b = g.linea ? g.linea(t - dt) : g.cuerpo(t - dt)[0]!;
    rumbo = { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  }
  // The foremost ball; the selva's anaconda is so long that her tail may be further on: her body starts at her head.
  let en: Bola = B[0]!;
  if (c.protector) for (const b of B) if (b.x * rumbo.x + b.z * rumbo.z > en.x * rumbo.x + en.z * rumbo.z) en = b;
  return cabezaNivelada(en, rumbo);
}
/** The kraken's as its scene has it now (it also waits by the cradle). */
export const cabezaDelKraken = (k: KrakenEnNave): Cabeza => cabezaLibre(bolasKraken(k)[0]!, k.rumbo, k.dorso);

/**
 * The whole escort at time `t`, its guardian's head there: one place per companion, in `companerasDe`'s order. `cuerpo`:
 * what they give way to (the kraken, whose arms now and then sweep where they go).
 */
export function cortejoEn(c: Cortejo, cabeza: Cabeza, t: number, cuerpo?: readonly Bola[], quienes = companerasDe(c.escenario)): readonly ReturnType<typeof enCortejo>[] {
  return quienes.map((q, i) => {
    const largo = largoEnCortejo(q, c);
    const p = enCortejo(cabeza, c.puestos[i]!, largo, i, t);
    return cuerpo ? cedeElPaso(p, radioCortejo(largo), cuerpo) : p;
  });
}
