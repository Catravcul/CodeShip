import { INSECTOS_NAVE, SPECS } from "./insectos-nave";
import { insecto, type InsectoSpec } from "./insecto";
import { insectoHumano } from "./insecto-humano";
import type { Morfologia } from "./tipos";

/**
 * LAS FORMAS QUE SE TOMAN CON EL «CAMBIO DE FORMA» CONSERVAN RASGOS DE QUIEN LAS TOMA (T54; Berón 2026-12-10, D49:
 * «los insectos al adquirir la forma humana siguen teniendo detalles que los hacen ver como insectos… si los humanos
 * usan el de adquirir forma de insecto, deben conservar detalles que les hagan ver como humanos»). FICCIÓN, sobre la
 * librería de morfología (sin modelos nuevos): la forma tomada es la morfología de la especie con lo de quien la toma.
 *
 * - **Un insecto en forma humana** es su insecto-humano (insecto-humano.ts, T10): erguido a 1,85 m, con sus antenas, sus
 *   ojos compuestos, su cutícula (la paleta de su especie, sus bandas, puntos y manchas) y sus alas plegadas a la espalda.
 * - **Una persona en forma de insecto (o de cualquier especie)** sigue siendo ella (T85, D109: humano-en-forma.ts): su
 *   cabeza con su cara y su pelo, su piel, su ropa y sus manos con dedos, en la postura y con las extremidades (patas,
 *   alas, cola) de la especie.
 * - **Un insecto en forma de otro insecto** lleva los colores de su cutícula sobre el cuerpo del otro.
 *
 * Barato: unos bloques más en el esqueleto (adornos de `insecto.ts`) y otra paleta; se calcula una vez por especie y
 * persona (`cache`).
 */

/** Lo de una persona que se ve en su forma de insecto (de su `Look`: sanctuary-one/data/looks.ts). */
export interface RasgosPersona {
  /** Quién (para la caché y el nombre). */
  readonly id: string;
  readonly pelo: number;
  readonly piel: number;
  readonly ojos: number;
  readonly labios?: number;
  /** La camiseta (el tórax). */
  readonly ropa: number;
  /** Pelo largo (cae por la nuca y la espalda) o corto (solo el casquete). */
  readonly peloLargo: boolean;
  // T85 (D109, humano-en-forma.ts): lo demás de su ropa y su cara, para su forma de cualquier especie.
  /** Las mangas (los brazos); sin ellas, el color de la camiseta. */
  readonly mangas?: number;
  /** Los antebrazos: las mangas largas o, sin ellas, la piel. */
  readonly antebrazos?: number;
  /** La cadera (el pantalón, o la falda). */
  readonly cadera?: number;
  readonly pantalon?: number;
  /** Las espinillas (el pantalón, las botas o la piel con pantalón corto). */
  readonly espinillas?: number;
  readonly zapatos?: number;
  readonly flequillo?: boolean;
  readonly barba?: boolean;
  /** Las gafas (su montura). */
  readonly gafas?: number;
  /** Gorro, gorra o turbante (su color). */
  readonly gorro?: number;
}

/** Lo que conserva una persona en forma de insecto (para la tarjeta, los textos y morfologia.md). */
export const RASGOS_HUMANOS = ["la cara (ojos, nariz y labios)", "el pelo", "la piel", "la ropa", "las manos con sus dedos"] as const;

/**
 * Lo que mejor se lee en el móvil de cada especie en su forma humana (la tabla de morfologia.md §T54): sus colores, de
 * las medidas de `insectos-nave.ts`, y lo propio de su cuerpo que conserva el insecto-humano.
 */
export const RASGOS_ESPECIE: Readonly<Record<string, string>> = {
  abeja: "tórax pardo dorado y abdomen ámbar con bandas oscuras; antenas acodadas; alas a la espalda",
  abejorro: "negro y peludo con la cola anaranjada; antenas acodadas; alas a la espalda",
  avispon: "cara y banda del abdomen amarillo anaranjado sobre pardo oscuro, patas amarillas; alas a la espalda",
  mariposa: "las grandes alas blancas con manchas negras y ocelos rojos, plegadas a la espalda; antenas en maza",
  saltamontes: "pardo verdoso; piernas saltadoras largas; tegminas a la espalda; antenas filiformes",
  drosophila: "ojos rojos; abdomen claro con bandas oscuras; antenas aristadas",
  mosca: "gris con cuatro franjas negras en el tórax; ojos rojizos grandes",
  cucaracha: "pardo rojizo, el escudo del pronoto con su borde amarillento; antenas largas",
  carronero: "negro con dos bandas anaranjadas en los élitros; antenas en maza",
  pelotero: "negro con élitros pardo rojizos; antenas en abanico",
  mariquita: "élitros rojos con siete puntos negros a la espalda; cuerpo negro",
  crisopa: "verde pálido con ojos dorados; alas en tejado a la espalda",
  sirfido: "abdomen anaranjado con bandas negras; ojos rojizos",
  hormiga: "cabeza y tórax pardo rojizos y gáster negro; antenas acodadas",
  asilido: "la barba (mystax) y los ojos grandes; abdomen largo",
  libelula: "cuerpo dorado y abdomen largo como una cola; cuatro alas a la espalda",
  mantis: "verde, con los brazos raptores de espinas y la cabeza triangular",
};

const POR_ID = new Map(SPECS.map((s) => [s.id, s]));
/** Las especies que se pueden tomar (los insectos de la nave, los de los maestros). */
export const ESPECIES_FORMA: readonly string[] = SPECS.map((s) => s.id);

const cache = new Map<string, Morfologia>();
const memo = (k: string, f: () => Morfologia): Morfologia => {
  let m = cache.get(k);
  if (!m) cache.set(k, (m = f()));
  return m;
};
const spec = (id: string): InsectoSpec => {
  const s = POR_ID.get(id);
  if (!s) throw new Error(`${id}: no es un insecto de la librería`);
  return s;
};

/** Un insecto en forma de otro (`destino`): el cuerpo del otro con los colores de su cutícula (los de `origen`). */
export function insectoConColoresDe(destino: string, origen: string): Morfologia {
  return memo(`${destino}<${origen}`, () => {
    const sd = spec(destino);
    const so = spec(origen);
    const paleta: Record<string, number> = { ...sd.paleta };
    for (const k of Object.keys(paleta)) if (so.paleta[k] !== undefined) paleta[k] = so.paleta[k]!;
    // Lo que el otro no tiene (élitros, tegminas, bandas) toma el color de su tórax o su abdomen.
    for (const k of ["elitros", "tegminas", "pronoto"]) if (paleta[k] !== undefined && so.paleta[k] === undefined) paleta[k] = so.paleta.torax ?? paleta[k]!;
    if (paleta.bandas !== undefined && so.paleta.bandas === undefined) paleta.bandas = so.paleta.abdomen ?? paleta.bandas;
    return insecto({ ...sd, id: `${sd.id}<${so.id}`, nombre: `${so.nombre} en forma de ${sd.nombre.toLowerCase()}`, paleta });
  });
}

/** Un insecto en forma humana: su insecto-humano (T10), con su cutícula, sus antenas, sus ojos y sus alas. */
export function insectoEnFormaHumana(especie: string): Morfologia {
  return memo(`humana<${especie}`, () => {
    spec(especie);
    return insectoHumano(INSECTOS_NAVE.find((m) => m.id === especie)!);
  });
}

/** Qué conserva quien toma una forma (para decirlo al cambiar y en la tarjeta). */
export function rasgosConservados(quien: { readonly clase: "humana" | "insecto"; readonly especie?: string }, forma: { readonly clase: "humana" | "insecto" }): string {
  if (quien.clase === "humana") return forma.clase === "humana" ? "" : `conserva ${RASGOS_HUMANOS.join(", ")}`;
  const r = RASGOS_ESPECIE[quien.especie ?? ""] ?? "los colores de su especie";
  return forma.clase === "humana" ? `conserva ${r}` : `conserva los colores de su cutícula`;
}
