import { morfologia } from "@modules/fauna/data/morfologia";
import type { Accion, Conducta, Papel } from "@modules/fauna/data/morfologia/conductas";
import { conductasDe, enCategoria } from "@modules/fauna/data/morfologia/conductas-catalogo";
import type { MedioAnimal } from "@modules/fauna/domain/especie-en-escena";
import type { Amistosa, AtaqueDef, CriaturaDuelo } from "../domain/duelo";
import { grupoDe, type GrupoDuelo } from "../domain/grupo";
import { DE_CUALQUIERA, DE_GESTO, DE_PLAN, EN_MANADA, PROPIO, type GolpeFauna } from "../data/fauna";

/**
 * TODA LA FAUNA SE PUEDE RETAR (reglas.md §6.7; Berón 2027-01-02: «me ha parecido que no era posible retar a los
 * insectos… la regla de que toda la fauna se debe poder retar»). El duelo amistoso de cualquier animal de un escenario,
 * sacado de lo que ya tiene por otras reglas (su morfología y su galería de conductas, §1.8), así que una especie nueva
 * entra sola: ataca con lo que su especie hace, tanto más fuerte y con más tensión cuanto más grande es, y le gusta lo
 * que dice su vida. Los números son nuestros (licencia de juego).
 */

/** Dónde se juega con él: en tierra (ella a pie), en el agua (nadando), en cualquiera de los dos o en el aire. */
export type MedioReto = "tierra" | "agua" | "ambos" | "aire";
/** El del duelo de un animal de `fauna-propia.ts`. */
export const MEDIO_RETO: Readonly<Record<MedioAnimal, MedioReto>> = { fondo: "agua", agua: "agua", suelo: "tierra", orilla: "ambos", aire: "aire" };

/** Un animal que se puede retar ahora, como lo da la fauna de su escena. */
export interface Retable {
  readonly id: string;
  readonly especie: string;
  /** «Libélula gigante», y si es «una». */
  readonly nombre: string;
  readonly una: boolean;
  /** Its figure, when it is not its kind's (the ostrich hen). */
  readonly figura?: string;
  readonly medio: MedioReto;
  /** Con quién vive (los de una manada entran con él). */
  readonly grupo: string;
  /** Las crías no juegan: se reta a los mayores. */
  readonly cria: boolean;
  /** Su largo dibujado, m. */
  readonly largo: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface RetoFauna {
  readonly especie: string;
  /** «la libélula gigante». */
  readonly el: string;
  readonly criatura: CriaturaDuelo;
  readonly gusta: Amistosa;
  readonly gestos: { readonly espera: Accion; readonly premio: Accion; readonly vinculado: Accion };
  /** Cuántos entran a la vez, como mucho. */
  readonly juntos: number;
  /** De dónde sale lo que hace. */
  readonly fuente: string;
}

const MAYORES: ReadonlySet<Papel> = new Set<Papel>(["adulto", "madre", "padre", "pareja", "grupo", "rival"]);
const gestosDe = (especie: string, c: Conducta): Accion[] =>
  c.reparto.filter((a) => MAYORES.has(a.papel) && !a.forma && (a.especie ?? especie) === especie).flatMap((a) => a.pasos.flatMap((p) => (p.hace ? [p.hace] : [])));

/** Lo que hace al jugar: lo más propio, lo de su galería y lo de su plan de cuerpo; de tres a cinco. */
function golpesDe(especie: string): readonly GolpeFauna[] {
  const m = morfologia(especie)!;
  const galeria = conductasDe(especie).flatMap((c) => gestosDe(especie, c)).flatMap((h) => DE_GESTO[h] ?? []);
  const out: GolpeFauna[] = [];
  const mete = (xs: readonly GolpeFauna[], tope: number): void => {
    for (const x of xs) if (out.length < tope && !out.some((q) => q.gesto === x.gesto || q.nombre === x.nombre)) out.push(x);
  };
  mete(PROPIO[especie] ?? [], 5);
  mete(galeria, 4);
  mete(DE_PLAN[m.plan] ?? DE_CUALQUIERA, 3);
  return out;
}

/** Su tamaño de 0 (un escarabajo de 8 mm) a 1 (una ballena), por su largo real. */
const talla = (largoM: number): number => Math.min(1, Math.max(0, Math.log10(largoM / 0.008) / Math.log10(15 / 0.008)));
const r2 = (v: number): number => Math.round(v * 100) / 100;

function gustaDe(especie: string): Amistosa {
  const cs = conductasDe(especie);
  // Who hunts likes to chase her hand; who looks after its young or its own, a caress; the rest, something to eat.
  return cs.some((c) => enCategoria(c, "caza")) ? "juego" : cs.some((c) => enCategoria(c, "crianza")) ? "caricia" : "premio";
}

/** El reto de una especie; undefined solo si no está en la librería de morfología (ninguna de una escena: §1.8). */
export function retoDeFauna(a: Pick<Retable, "especie" | "nombre" | "una">): RetoFauna | undefined {
  const m = morfologia(a.especie);
  if (!m) return undefined;
  const el = `${a.una ? "la" : "el"} ${a.nombre.charAt(0).toLowerCase()}${a.nombre.slice(1)}`;
  const k = talla(m.largo.valor);
  let lado = 0;
  const ataques = golpesDe(a.especie).map((q, i): AtaqueDef => ({
    id: `${a.especie}-${i}`,
    nombre: q.nombre,
    tipo: "golpe",
    fuerza: r2((0.03 + 0.15 * k * k) * (q.peso ? 1.3 : 1)),
    aviso: r2(1 + 0.5 * k + (q.peso ? 0.3 : 0)),
    lado: q.peso ? "frente" : lado++ % 2 ? "derecha" : "izquierda",
    gesto: q.gesto,
    ...(q.peso ? { bloqueable: false } : {}),
  }));
  const gusta = gustaDe(a.especie);
  const cs = conductasDe(a.especie);
  return {
    especie: a.especie,
    el,
    gusta,
    criatura: { id: a.especie, nombre: el, tension: r2(0.6 + 1.3 * k), ritmo: r2(2.4 + 1.2 * k), paciencia: 1.4, ataques, gusta },
    gestos: { espera: "alerta", premio: "comer", vinculado: "calma" },
    juntos: EN_MANADA[a.especie]?.n ?? 1,
    fuente: (cs.find((c) => enCategoria(c, "defensa") || enCategoria(c, "caza")) ?? cs[0])?.fuente.texto ?? m.largo.fuente.texto,
  };
}

/** El duelo con él, o con los `n` de su manada que entran. */
export const dueloDeFauna = (r: RetoFauna, n = 1): GrupoDuelo => grupoDe(r.especie, r.el, r.criatura, Math.min(n, r.juntos));

/** Dónde está ella. */
export interface EllaReto {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly nada: boolean;
  readonly volando: boolean;
}

/** Desde más lejos no se le llama, m. */
const LLAMA_MAX_M = 200;
/**
 * Desde dónde se le puede retar, m: al lado; y al que se aparta de la gente (`huidaM`, desde dónde huye en la escena),
 * llamándolo desde donde la ventana de Fauna la deja (el doble), que si no, no habría manera: se iría siempre antes.
 */
export const alcanceReto = (largo: number, huidaM = 0): number => Math.max(6 + largo / 2, Math.min(LLAMA_MAX_M, huidaM > 0 ? huidaM * 2.1 + 6 + largo / 2 : 0));

/** El que se reta desde donde está ella: el más cercano de los mayores a su alcance. */
export function aQuienReta(ella: EllaReto, animales: readonly Retable[], huidaDe: (especie: string) => number = () => 0): Retable | undefined {
  let mejor: { a: Retable; d: number } | undefined;
  for (const a of animales) {
    if (a.cria) continue;
    const d = Math.hypot(a.x - ella.x, a.z - ella.z);
    if (d > alcanceReto(a.largo, huidaDe(a.especie)) || Math.abs(a.y - ella.y) > Math.max(16, a.largo)) continue;
    if (!mejor || d < mejor.d) mejor = { a, d };
  }
  return mejor?.a;
}

/** Los que entran con él: los de su grupo, mayores y cerca, los más próximos primero (él, el primero). */
export const losQueEntran = (a: Retable, animales: readonly Retable[], juntos: number): readonly Retable[] => {
  const d = (q: Retable): number => Math.hypot(q.x - a.x, q.z - a.z);
  return [a, ...animales.filter((q) => q.id !== a.id && !q.cria && q.especie === a.especie && q.grupo === a.grupo && d(q) < 40 + 4 * a.largo).sort((p, q) => d(p) - d(q))].slice(0, juntos);
};

/** Si no se puede jugar con él desde donde está ella, qué tiene que hacer. */
export function dondeJuega(el: string, medio: MedioReto, ella: Pick<EllaReto, "nada">): string | undefined {
  if (medio === "agua" && !ella.nada) return `${cap(el)} juega en el agua: entra a nadar`;
  if ((medio === "tierra" || medio === "aire") && ella.nada) return `${cap(el)} no juega en el agua: sal a la orilla`;
  return undefined;
}

export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
