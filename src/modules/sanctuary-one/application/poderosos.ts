import type { CriaturaDuelo, Lado, Resultado } from "@modules/duelo-amistoso/domain/duelo";
import type { GrupoDuelo } from "@modules/duelo-amistoso/domain/grupo";
import { PODEROSOS, JEFE_S1, type Poderoso } from "../data/poderosos";

/**
 * SUPERAR A LOS PODEROSOS DEL SANTUARIO 1 (T22, data/poderosos.ts; docs/design/duelo-amistoso.md §Santuario 1): cuándo
 * acepta cada uno el duelo amistoso y cuánto falta para salir del santuario. Puro: la escena (src/s1-poderosos.ts), las
 * pruebas y los recorridos lo comparten.
 *
 * - **De menos a más poderoso** (el poder del reto, data/poderosos.ts): el oso, la morsa, el grupo de ballenas, la manada
 *   de lobos y la manada de orcas; cada uno acepta cuando ya superaste al anterior (te ve digna de jugar con él).
 * - **Dónde:** el oso en el hielo y los lobos en la tundra (a pie), la morsa en la costa (a pie o nadando), las ballenas
 *   y las orcas nadando.
 * - **En grupo** (`dueloDe`): entran todos los de la familia (sin las crías), cada uno con parte de la tensión y más
 *   despacio, desfasados; los coordinados atacan a la vez (duelo-amistoso/domain/grupo.ts).
 * - **La dinámica desbloqueable** (Cold Sanctuary, world-topology-and-planes.md §4.1): solo juega relajado (descansando,
 *   o en sus hábitos tranquilos) o con quien ya tiene **vínculo** suficiente; cazando, devorando o huyendo, un salvaje
 *   sigue su naturaleza. El vínculo se gana **cuidándole** (su premio comestible fuera del duelo) y jugando.
 * - **Salir:** superar al más poderoso (la manada de orcas) abre el santuario 2; como se les supera en orden, es
 *   superarlos a los cinco.
 */

/** El vínculo con el que juega aunque no esté relajado (0–1). */
export const VINCULO_JUEGO = 0.6;
/** Lo que sube el vínculo cada vez que se le cuida con su premio. */
export const CUIDADO = 0.32;

/** Lo que hace ahora (fauna: la intención de la cadena alimenticia y el hábito de su etograma). */
export interface Haciendo {
  readonly doing?: string;
  readonly verb?: string;
}

export interface Situacion {
  readonly superados: ReadonlySet<string>;
  /** Su vínculo con ella (0–1). */
  readonly vinculo: number;
  /** Ella nadando (o a pie). */
  readonly nadando: boolean;
  readonly haciendo: Haciendo;
}

export type Puerta =
  | { readonly kind: "superado" }
  | { readonly kind: "antes"; readonly falta: Poderoso }
  | { readonly kind: "medio"; readonly texto: string }
  | { readonly kind: "salvaje"; readonly haciendo: string }
  | { readonly kind: "a-lo-suyo"; readonly haciendo: string }
  | { readonly kind: "listo"; readonly por: "relajado" | "vinculo" };

/** Lo que un salvaje hace por su naturaleza: entonces no juega, ni con vínculo. */
const SALVAJE = new Set(["cazar", "buscar", "devorar", "huir", "rivalizar"]);

/** ¿Está relajado? Descansando, o en uno de sus hábitos tranquilos (data/poderosos.ts `relajado`). */
export function relajado(p: Poderoso, h: Haciendo): boolean {
  if (h.doing === "descansar") return true;
  if (h.doing && h.doing !== "habito" && h.doing !== "volver") return false;
  return !!h.verb && p.relajado.some((r) => h.verb!.startsWith(r));
}

/** ¿Acepta ahora el duelo amistoso? Y si no, por qué. */
export function puedeJugar(p: Poderoso, s: Situacion): Puerta {
  if (s.superados.has(p.id)) return { kind: "superado" };
  const i = PODEROSOS.indexOf(p);
  const falta = PODEROSOS.slice(0, i).find((q) => !s.superados.has(q.id));
  if (falta) return { kind: "antes", falta };
  if (p.medio === "agua" && !s.nadando) return { kind: "medio", texto: `${cap(p.el)} juega en el agua: nada hasta ella` };
  if ((p.medio === "hielo" || p.medio === "tierra") && s.nadando) return { kind: "medio", texto: `${cap(p.el)} juega en ${p.medio === "hielo" ? "el hielo" : "la tundra"}: sal del agua` };
  const verb = s.haciendo.verb ?? "";
  if (s.haciendo.doing && SALVAJE.has(s.haciendo.doing)) return { kind: "salvaje", haciendo: verb };
  if (relajado(p, s.haciendo)) return { kind: "listo", por: "relajado" };
  if (s.vinculo >= VINCULO_JUEGO - 1e-9) return { kind: "listo", por: "vinculo" };
  return { kind: "a-lo-suyo", haciendo: verb };
}

/** Cuidarle con su premio comestible fuera del duelo: el vínculo sube. */
export const cuidar = (vinculo: number): number => Math.min(1, Math.round((vinculo + CUIDADO) * 100) / 100);

/** El vínculo tras un duelo: vinculado, entero; cansado, algo más; frustrado, algo menos; agotándote, igual. */
export function trasDuelo(r: Resultado, vinculo: number): number {
  if (r === "vinculada") return 1;
  if (r === "cansada") return Math.min(1, vinculo + 0.2);
  if (r === "frustrada") return Math.max(0, vinculo - 0.15);
  return vinculo;
}

/**
 * En un grupo, cada miembro lleva esta parte de la tensión del individuo, golpea con esta parte de su fuerza (tu energía
 * es una para todos) y ataca `n / CADENCIA` veces más despacio (nuestro: que un grupo dure de uno a tres minutos).
 */
export const REPARTO = 0.65;
export const FUERZA_GRUPO = 0.5;
export const CADENCIA = 1.8;

/**
 * El duelo con el reto: el individuo solo, o el grupo de `n` (los de su familia que juegan; sin grupo, 1). En el grupo
 * cada uno es el individuo con parte de su tensión, más despacio y con los lados al revés uno de cada dos (vienen por
 * los dos lados).
 */
export function dueloDe(p: Poderoso, n = p.grupo?.n ?? 1): GrupoDuelo {
  const k = Math.max(1, Math.round(n));
  if (k === 1) return { id: p.id, nombre: p.el, miembros: [p.duelo] };
  const espejo = (l: Lado): Lado => (l === "izquierda" ? "derecha" : l === "derecha" ? "izquierda" : l);
  const miembro = (i: number): CriaturaDuelo => ({
    ...p.duelo,
    id: `${p.duelo.id}-${i + 1}`,
    nombre: `${p.duelo.nombre} ${i + 1}`,
    tension: Math.round(p.duelo.tension * REPARTO * 100) / 100,
    ritmo: Math.round(((p.duelo.ritmo * k) / CADENCIA) * 100) / 100,
    ataques: p.duelo.ataques.map((a) => ({ ...a, fuerza: Math.round(a.fuerza * FUERZA_GRUPO * 1000) / 1000, ...(i % 2 ? { lado: espejo(a.lado) } : {}) })),
  });
  return { id: p.id, nombre: p.el, miembros: Array.from({ length: k }, (_, i) => miembro(i)) };
}

/** «Poderosos superados n/5», el siguiente por superar y si ya se abre el santuario siguiente (el 2, el Marino). */
export function progresoPoderosos(superados: ReadonlySet<string>): { n: number; de: number; texto: string; abierto: boolean; abre: number; siguiente: Poderoso | undefined } {
  const n = PODEROSOS.filter((p) => superados.has(p.id)).length;
  const de = PODEROSOS.length;
  return { n, de, texto: `Poderosos superados ${n}/${de}`, abierto: superados.has(JEFE_S1), abre: 2, siguiente: PODEROSOS.find((p) => !superados.has(p.id)) };
}

/** Lo que dice la puerta, en palabras (la tarjeta, el botón naranja). */
export function puertaTexto(p: Poderoso, g: Puerta): string {
  switch (g.kind) {
    case "superado":
      return `✓ Superaste ${aEl(p.el)}: juega contigo cuando quieras`;
    case "antes":
      return `${cap(p.el)} aún no te ve rival: supera antes ${aEl(g.falta.el)}`;
    case "medio":
      return g.texto;
    case "salvaje":
      return `${cap(p.el)} es salvaje y ahora ${g.haciendo || "sigue su naturaleza"}: no juega, aléjate y espera`;
    case "a-lo-suyo":
      return `${cap(p.el)} va a lo suyo (${g.haciendo || "no está relajado"}): cuídale con ${p.premio.que} o espera a que descanse`;
    case "listo":
      return `${cap(p.el)} acepta tu duelo amistoso${g.por === "vinculo" ? " (ya te conoce)" : " (está relajado)"}: le gusta ${GUSTA[p.gusta.respuesta]}`;
  }
}

export const GUSTA: Readonly<Record<string, string>> = { caricia: "que le acaricies", juego: "jugar a cazar tu mano", broma: "que le hagas reír", alabar: "que le alabes", premio: "que le des de comer" };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** «al oso polar», «a la morsa». */
export const aEl = (el: string): string => (el.startsWith("el ") ? `al ${el.slice(3)}` : `a ${el}`);
