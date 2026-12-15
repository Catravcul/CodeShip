/**
 * H7 (Berón 2026-12-15: «que el mapa muestre planos de los lugares e imágenes de los personajes»): EL PLANO DE UN LUGAR
 * en su fila del Mapa (docs/design/areas.md §H7). Puro: de la huella del sitio (su suelo en planta, metros) y de lo que
 * hay en él (muebles, máquinas, columnas, agua, puertas, con su tamaño real) saca las formas de un dibujo en planta
 * dentro de un cuadrado de lado 1, con la escala de la huella (sin deformarla). Un sitio sin datos de lo que tiene recibe
 * un plano genérico de su categoría (nunca vacío). La capa de UI lo dibuja (ui/plano-svg.ts).
 */
import type { AreaNode } from "./areas";

export type TipoPlano = "suelo" | "mueble" | "maquina" | "columna" | "agua" | "puerta" | "marca";

/** Una cosa del sitio en planta: su centro (x, z) y su tamaño (w a lo largo de x, d de z), metros. */
export interface PlanoCosa {
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly tipo: Exclude<TipoPlano, "suelo">;
  readonly redonda?: boolean;
}

/** El suelo del sitio en planta, metros; `redonda`: una elipse inscrita (un fondo, una nube, un nido). */
export interface PlanoHuella {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
  readonly redonda?: boolean;
}

/** Una forma del dibujo, en el cuadrado [0, 1]² (x a la derecha, y hacia abajo: el norte, −z, arriba). */
export interface PlanoForma {
  readonly tipo: TipoPlano;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly redonda?: boolean;
}

export interface Plano {
  readonly formas: readonly PlanoForma[];
  /** Si sale de la categoría (no hay datos de lo que tiene el sitio). */
  readonly generico: boolean;
}

/** El margen del dibujo y el tamaño mínimo de una cosa (para que se vea en 64 px). */
const MARGEN = 0.06;
const MIN = 0.035;
const MIN_MARCA = 0.1;

/**
 * El plano de un sitio de huella `h` con sus `cosas`: la huella cabe entera en el cuadrado (escala única, centrada) y
 * cada cosa va en su sitio a la misma escala, recortada a la huella y con un tamaño mínimo visible.
 */
export function planoDe(h: PlanoHuella, cosas: readonly PlanoCosa[]): PlanoForma[] {
  const W = Math.max(1e-3, h.x1 - h.x0);
  const D = Math.max(1e-3, h.z1 - h.z0);
  const s = (1 - 2 * MARGEN) / Math.max(W, D);
  const ox = (1 - W * s) / 2;
  const oy = (1 - D * s) / 2;
  const suelo: PlanoForma = { tipo: "suelo", x: ox, y: oy, w: W * s, h: D * s, redonda: h.redonda };
  const lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  const out: PlanoForma[] = [suelo];
  for (const c of cosas) {
    // Nunca mayor que la huella ni menor que lo que se ve.
    // Lo marcado (el sitio de la fila dentro de su sala o su cuenca), bien visible.
    const min = c.tipo === "marca" ? MIN_MARCA : MIN;
    const ww = Math.min(Math.max(min, c.w * s), suelo.w);
    const dd = Math.min(Math.max(min, c.d * s), suelo.h);
    // El centro, dentro de la huella (una cosa colgada en la pared queda en su borde).
    const cx = lim(ox + (c.x - h.x0) * s, suelo.x + ww / 2, suelo.x + suelo.w - ww / 2);
    const cy = lim(oy + (c.z - h.z0) * s, suelo.y + dd / 2, suelo.y + suelo.h - dd / 2);
    out.push({ tipo: c.tipo, x: cx - ww / 2, y: cy - dd / 2, w: ww, h: dd, redonda: c.redonda });
  }
  return out;
}

type Patron = "piso" | "descanso" | "estudio" | "taller" | "lanzamiento" | "criatura" | "exterior" | "nuclear" | "fondo" | "sala";

/** El patrón genérico de una categoría o nombre (nuestro: lo que suele haber en un sitio así). */
export function patronDe(categoria = "", nombre = ""): Patron {
  const t = `${categoria} ${nombre}`.toLowerCase();
  const tabla: readonly [RegExp, Patron][] = [
    [/nuclear|reactor|atómic|atomic|ciclotr/, "nuclear"],
    [/fondo|fosa|abism|submar/, "fondo"],
    [/lanzamiento|cohete|starship|lanzadera|torre/, "lanzamiento"],
    [/criatura|animal|emblema|protector|nido|dragón|dragon|kraken|abeja|pupa/, "criatura"],
    [/autocuidado|dormit|cama|descanso|comedor|cocina|ba[ñn]o/, "descanso"],
    [/estudio|ciencia|aula|biblio|laborat/, "estudio"],
    [/producci|taller|f[aá]brica|m[aá]quina|instala|huerto|planta/, "taller"],
    [/exterior|zona|isla|casquete|glaciar|parque|playa|bosque|mirador/, "exterior"],
    [/piso|cubierta|nivel|edificio|molino/, "piso"],
  ];
  return tabla.find(([r]) => r.test(t))?.[1] ?? "sala";
}

/** Las cosas de un patrón, en una huella cuadrada de 10 × 10 (se escala a la del sitio). */
function cosasDePatron(p: Patron): PlanoCosa[] {
  const m = (x: number, z: number, w: number, d: number, tipo: PlanoCosa["tipo"] = "mueble", redonda = false): PlanoCosa => ({ x, z, w, d, tipo, redonda });
  switch (p) {
    case "piso":
      // Un piso de molino-árbol: el tronco en su cara, mesas repartidas y el rellano de la alfombra.
      return [m(5, 0.6, 3, 1.2, "columna"), m(2.5, 4, 1.6, 1.6), m(7.5, 4, 1.6, 1.6), m(2.5, 7.5, 1.6, 1.6), m(7.5, 7.5, 1.6, 1.6), m(5, 9.6, 2, 0.8, "puerta")];
    case "descanso":
      return [m(1.6, 2, 1.2, 2.4), m(4, 2, 1.2, 2.4), m(6.4, 2, 1.2, 2.4), m(8.6, 2, 1.2, 2.4), m(5, 7, 4, 1.6), m(5, 9.6, 2, 0.8, "puerta")];
    case "estudio":
      return [m(5, 1.2, 5, 0.8, "maquina"), m(3, 4, 2.2, 0.8), m(7, 4, 2.2, 0.8), m(3, 6, 2.2, 0.8), m(7, 6, 2.2, 0.8), m(3, 8, 2.2, 0.8), m(7, 8, 2.2, 0.8)];
    case "taller":
      return [m(2.5, 2.5, 3, 2.5, "maquina"), m(7.5, 2.5, 2.5, 3, "maquina"), m(2.5, 7.5, 2.5, 2.5, "maquina"), m(7.5, 7.5, 1.6, 1.6), m(5, 5, 0.8, 0.8, "columna")];
    case "lanzamiento":
      return [m(5, 5, 4, 4, "maquina", true), m(8.6, 5, 1.6, 1.6, "columna"), m(1.5, 1.5, 1.4, 1.4, "agua", true), m(1.5, 8.5, 1.4, 1.4, "agua", true)];
    case "criatura":
      return [m(5, 5, 5, 5, "agua", true), m(5, 5, 2, 2, "marca", true)];
    case "exterior":
      return [m(3, 3, 1.4, 1.4, "mueble", true), m(7, 2.6, 1.8, 1.8, "mueble", true), m(6, 6.5, 1.2, 1.2, "mueble", true), m(2.6, 7.2, 1.6, 1.6, "mueble", true), m(8, 8, 1, 1, "agua", true)];
    case "nuclear":
      return [m(3.2, 5, 1, 1, "columna"), m(6.8, 5, 1, 1, "columna"), m(5, 3, 2.6, 1.6, "agua"), m(5, 7.6, 3, 1, "maquina"), m(5, 0.3, 1.6, 0.6, "puerta")];
    case "fondo":
      return [m(5, 5, 1.6, 1.6, "marca", true), m(2.6, 3, 0.8, 0.8, "mueble", true), m(7.6, 3.6, 1, 1, "mueble", true), m(3.4, 7.6, 1.2, 1.2, "mueble", true), m(7, 7.6, 0.6, 0.6, "mueble", true)];
    default:
      return [m(2.5, 2.5, 2, 1.2), m(7.5, 2.5, 2, 1.2), m(5, 6.5, 3, 1.6, "maquina"), m(5, 9.6, 2, 0.8, "puerta")];
  }
}

/** El plano genérico de una categoría: la huella (de esas proporciones) con lo que suele haber en un sitio así. */
export function planoGenerico(categoria: string | undefined, nombre: string | undefined, proporcion = 1): PlanoForma[] {
  const p = patronDe(categoria, nombre);
  const redonda = p === "criatura" || p === "exterior" || p === "fondo";
  // Las cosas del patrón (10 × 10) se estiran a la huella del sitio (`proporcion` = ancho / fondo).
  const W = proporcion >= 1 ? 10 : 10 * proporcion;
  const D = proporcion >= 1 ? 10 / proporcion : 10;
  const cosas = cosasDePatron(p).map((c) => ({ ...c, x: (c.x * W) / 10, z: (c.z * D) / 10, w: (c.w * Math.min(W, D)) / 10, d: (c.d * Math.min(W, D)) / 10 }));
  return planoDe({ x0: 0, x1: W, z0: 0, z1: D, redonda }, cosas);
}

/**
 * El plano de un nodo del Mapa: con los datos de su sitio (`datos`), su huella y sus cosas; si no tiene cosas, la
 * huella con el patrón de su categoría encima; sin datos, el genérico con las proporciones de su caja.
 */
export function planoDeNodo(n: Pick<AreaNode, "category" | "label" | "half">, datos?: { readonly huella: PlanoHuella; readonly cosas: readonly PlanoCosa[] }): Plano {
  if (datos && datos.cosas.length) return { formas: planoDe(datos.huella, datos.cosas), generico: false };
  const h = datos?.huella;
  const prop = h ? (h.x1 - h.x0) / Math.max(1e-3, h.z1 - h.z0) : n.half.x / Math.max(1e-3, n.half.z);
  const formas = planoGenerico(n.category, n.label, Math.min(4, Math.max(0.25, prop || 1)));
  // La huella real, si se sabe, manda su forma (redonda o no).
  return { formas: h ? formas.map((f, i) => (i === 0 ? { ...f, redonda: h.redonda } : f)) : formas, generico: true };
}

/** Una forma del plano puesta en el mundo: su contorno en planta (x, z, metros) a la altura `y` del suelo del sitio. */
export interface FormaEnMundo {
  readonly tipo: TipoPlano;
  readonly y: number;
  readonly puntos: readonly { readonly x: number; readonly z: number }[];
}

/** Cuánto puede diferir la huella de los datos de la caja del sitio (a lo ancho y a lo hondo) para ser la suya (nuestro). */
const HUELLA_TOL = 0.25;

/** Si la huella de unos datos es la del propio sitio (y no la de la sala o la cuenca que lo contiene). */
export function huellaDeSuCaja(n: Pick<AreaNode, "half">, h: PlanoHuella): boolean {
  const igual = (a: number, b: number) => Math.abs(a - b) <= HUELLA_TOL * Math.max(a, b, 1e-3);
  return igual(h.x1 - h.x0, 2 * n.half.x) && igual(h.z1 - h.z0, 2 * n.half.z);
}

/**
 * A6 (Berón 2026-12-15: «los planos se pidieron para el mapa que se muestra sobre la lista»): el plano de un nodo puesto
 * en su sitio del mapa grande: el suelo ocupa la planta de su caja (centro ± media caja, en su suelo) y cada cosa va en
 * su sitio dentro. Con datos cuya huella no es la de su caja (un rincón con el plano de su sala, un sitio del fondo con
 * la cuenca entera), el genérico de su categoría a la medida de su caja: la sala o la cuenca puede no estar en el mapa
 * (otro chip, otro ámbito), y meterla encogida en la caja del rincón la duplicaría. Las elipses, con `lados` puntos.
 */
export function planoEnCaja(n: Pick<AreaNode, "centre" | "half" | "category" | "label">, datos?: { readonly huella: PlanoHuella; readonly cosas: readonly PlanoCosa[] }, lados = 16): FormaEnMundo[] {
  // Una caja sin planta (plana en x o en z) no tiene plano que tumbar.
  if (!(n.half.x > 0 && n.half.z > 0)) return [];
  const p = planoDeNodo(n, datos && huellaDeSuCaja(n, datos.huella) ? datos : undefined);
  const suelo = p.formas[0];
  if (!suelo || !(suelo.w > 0 && suelo.h > 0)) return [];
  const y = n.centre.y - n.half.y;
  const X = (u: number) => n.centre.x - n.half.x + ((u - suelo.x) / suelo.w) * 2 * n.half.x;
  const Z = (v: number) => n.centre.z - n.half.z + ((v - suelo.y) / suelo.h) * 2 * n.half.z;
  return p.formas.map((f) => {
    if (f.redonda) {
      const cx = f.x + f.w / 2;
      const cy = f.y + f.h / 2;
      const puntos = Array.from({ length: lados }, (_, k) => {
        const a = (k / lados) * Math.PI * 2;
        return { x: X(cx + (Math.cos(a) * f.w) / 2), z: Z(cy + (Math.sin(a) * f.h) / 2) };
      });
      return { tipo: f.tipo, y, puntos };
    }
    const puntos = [
      { x: X(f.x), z: Z(f.y) },
      { x: X(f.x + f.w), z: Z(f.y) },
      { x: X(f.x + f.w), z: Z(f.y + f.h) },
      { x: X(f.x), z: Z(f.y + f.h) },
    ];
    return { tipo: f.tipo, y, puntos };
  });
}
