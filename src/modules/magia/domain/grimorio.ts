/**
 * EL GRIMORIO (T23; Berón 2026-12-07 17:53: «implementa el grimorio»). La magia común a todos los santuarios: cada ser
 * tiene un grimorio con los hechizos que aprendió. Como en Cold Sanctuary (`docs/sistemas/capabilities-and-embodiment.md`,
 * «Todo hechizo tiene DOS vías»): un hechizo está disponible si **se tiene la parte del cuerpo que lo da o se aprendió**
 * (`tengo la parte ∨ Grimoire.Knows(id)`); el grimorio es universal y empieza vacío; cada hechizo tiene su animación y
 * acaba cuando acaba ella (`spells-suprahechizo-and-thoughts.md` §1); lanzarlo cuesta energía de una reserva
 * (`magic-metabolism-progression.md`, `MagicReserves.PayEnergy`).
 *
 * FICCIÓN. La reserva aquí es sencilla (licencia de juego, nuestra): una **energía mágica** de 0 a 1 que se llena sola en
 * `1 / RESERVA.recuperaPorS` s; cada hechizo cuesta una parte y se **enfría** unos segundos antes de volver a lanzarse.
 * En Cold Sanctuary la reserva son julios y elementos que llena comer; aquí, hasta que haya metabolismo, el tiempo.
 * Puro y determinista: el tiempo lo pasa `tick`.
 */

/** Un hechizo del grimorio. */
export interface Hechizo {
  readonly id: string;
  readonly nombre: string;
  /** Lo que hace, en una frase. */
  readonly efecto: string;
  /** Lo que cuesta de la energía mágica (0–1). */
  readonly coste: number;
  /** Segundos antes de poder lanzarlo otra vez. */
  readonly enfriamientoS: number;
  /** Su animación (s): cuando acaba, acaba el hechizo. */
  readonly duracionS: number;
  /** La parte del cuerpo que lo da sin aprenderlo (la vía del cuerpo), si alguna. */
  readonly cuerpo?: string;
  /** Quién lo enseña (el id del ser), si lo enseña alguien. */
  readonly ensena?: string;
  /** El santuario donde se aprende. */
  readonly santuario?: number;
  readonly realidad: "ficcion";
  /** De dónde sale (Cold Sanctuary, la especie). */
  readonly inspiracion: string;
}

/** La reserva de energía mágica (nuestra). */
export const RESERVA = {
  /** Lo que se recupera por segundo: llena en 60 s. */
  recuperaPorS: 1 / 60,
} as const;

export type NoSePuede = "no-lo-conoce" | "enfriandose" | "sin-energia";
export type Lanzamiento = { readonly ok: true; readonly hechizo: Hechizo } | { readonly ok: false; readonly por: NoSePuede };

/** Lo que se guarda en la partida. */
export interface GrimorioGuardado {
  readonly conocidos: readonly string[];
  readonly energia: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export class Grimorio {
  private readonly sabe = new Set<string>();
  private reloj = 0;
  private readonly listoEn = new Map<string, number>();
  energia = 1;
  /** Se llama al aprender un hechizo nuevo (guardar la partida, avisar). */
  alAprender?: (h: Hechizo) => void;

  constructor(
    readonly catalogo: readonly Hechizo[],
    guardado: Partial<GrimorioGuardado> = {},
  ) {
    for (const id of guardado.conocidos ?? []) if (this.def(id)) this.sabe.add(id);
    if (typeof guardado.energia === "number" && Number.isFinite(guardado.energia)) this.energia = clamp01(guardado.energia);
  }

  def(id: string): Hechizo | undefined {
    return this.catalogo.find((h) => h.id === id);
  }

  /** Lo conoce: lo aprendió, o tiene la parte del cuerpo que lo da. */
  conoce(id: string, partes: readonly string[] = []): boolean {
    if (this.sabe.has(id)) return true;
    const c = this.def(id)?.cuerpo;
    return !!c && partes.includes(c);
  }

  /** Lo aprende; true si es nuevo (un hechizo que no está en el catálogo no se aprende). */
  aprender(id: string): boolean {
    const h = this.def(id);
    if (!h || this.sabe.has(id)) return false;
    this.sabe.add(id);
    this.alAprender?.(h);
    return true;
  }

  /** Los aprendidos, en el orden del catálogo. */
  get conocidos(): Hechizo[] {
    return this.catalogo.filter((h) => this.sabe.has(h.id));
  }

  /** Pasa el tiempo: se recupera la energía y se enfrían los hechizos. */
  tick(dt: number): void {
    if (!(dt > 0)) return;
    this.reloj += dt;
    this.energia = clamp01(this.energia + dt * RESERVA.recuperaPorS);
  }

  /** Segundos que le faltan para enfriarse (0: listo). */
  falta(id: string): number {
    return Math.max(0, (this.listoEn.get(id) ?? 0) - this.reloj);
  }

  /** Lo que le falta para enfriarse, de 1 (recién lanzado) a 0 (listo). */
  fraccion(id: string): number {
    const h = this.def(id);
    return h && h.enfriamientoS > 0 ? clamp01(this.falta(id) / h.enfriamientoS) : 0;
  }

  /** Por qué no se puede lanzar ahora, o undefined si se puede. */
  porQueNo(id: string, partes: readonly string[] = []): NoSePuede | undefined {
    const h = this.def(id);
    if (!h || !this.conoce(id, partes)) return "no-lo-conoce";
    if (this.falta(id) > 1e-9) return "enfriandose";
    if (this.energia + 1e-9 < h.coste) return "sin-energia";
    return undefined;
  }

  /** Lo lanza: paga su energía y empieza a enfriarse. */
  lanzar(id: string, partes: readonly string[] = []): Lanzamiento {
    const por = this.porQueNo(id, partes);
    if (por) return { ok: false, por };
    const h = this.def(id)!;
    this.energia = clamp01(this.energia - h.coste);
    this.listoEn.set(id, this.reloj + h.enfriamientoS);
    return { ok: true, hechizo: h };
  }

  snapshot(): GrimorioGuardado {
    return { conocidos: this.conocidos.map((h) => h.id), energia: +this.energia.toFixed(4) };
  }

  /** ¿Se puede leer como un grimorio guardado? */
  static legible(s: unknown): boolean {
    if (typeof s !== "object" || s === null) return false;
    const c = (s as { conocidos?: unknown }).conocidos;
    return c === undefined || Array.isArray(c);
  }

  /** Un grimorio guardado (lo ilegible o desconocido se descarta: un grimorio nuevo). */
  static restore(s: unknown, catalogo: readonly Hechizo[]): Grimorio {
    if (!Grimorio.legible(s)) return new Grimorio(catalogo);
    const o = s as { conocidos?: unknown[]; energia?: unknown };
    const conocidos = (o.conocidos ?? []).filter((x): x is string => typeof x === "string");
    return new Grimorio(catalogo, { conocidos, ...(typeof o.energia === "number" ? { energia: o.energia } : {}) });
  }
}

/** Por qué no, en palabras. */
export const NO_SE_PUEDE: Readonly<Record<NoSePuede, string>> = {
  "no-lo-conoce": "aún no lo conoces",
  enfriandose: "aún se está enfriando",
  "sin-energia": "no te queda energía mágica",
};
