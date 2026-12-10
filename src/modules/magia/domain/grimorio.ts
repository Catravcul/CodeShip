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

import type { EfectoDuelo, EfectoMundo } from "./efectos";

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
  /** T31: lo que hace en el mundo (domain/efectos.ts); sin él, solo se ve. */
  readonly mundo?: EfectoMundo;
  /** T31: lo que hace en el duelo amistoso (duelo-amistoso/domain/duelo.ts `hechizo`). */
  readonly duelo?: EfectoDuelo;
  /**
   * T54 (D49): un hechizo **de estado**, sin límite de tiempo: lanzarlo lo activa (paga su energía y se enfría) y
   * lanzarlo otra vez lo cancela (gratis, aunque se esté enfriando). Volar, Talla y Cambio de forma.
   */
  readonly estado?: true;
}

/** La reserva de energía mágica (nuestra). */
export const RESERVA = {
  /** Lo que se recupera por segundo: llena en 60 s. */
  recuperaPorS: 1 / 60,
} as const;

export type NoSePuede = "no-lo-conoce" | "enfriandose" | "sin-energia";
export type Lanzamiento = { readonly ok: true; readonly hechizo: Hechizo } | { readonly ok: false; readonly por: NoSePuede };
/** T54: alternar un hechizo de estado: se activó (`cancelado` false) o se canceló. */
export type Alternancia = { readonly ok: true; readonly hechizo: Hechizo; readonly cancelado: boolean } | { readonly ok: false; readonly por: NoSePuede };

/** Hechizos que cambiaron de id: una partida vieja aprende el nuevo (D49: «Forma humana» pasa a «Cambio de forma»). */
export const RENOMBRADOS: Readonly<Record<string, string>> = { "forma-humana": "cambio-de-forma" };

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
  /** T54: los hechizos de estado activos y su valor (la forma tomada; "" si no lleva). */
  private readonly enEstado = new Map<string, string>();
  energia = 1;
  /**
   * D35, el grimorio magnate (Berón 2026-12-09; Cold Sanctuary: la Magnate «conoce todos los hechizos»): con él conoce
   * todo hechizo del catálogo sin aprenderlo, en todos los santuarios. Sigue pagando la energía y el enfriamiento de cada
   * uno. No se guarda en la partida (es un ajuste de la portada): al quitarlo vuelve a lo que aprendió.
   */
  magnate = false;
  /** Se llama al aprender un hechizo nuevo (guardar la partida, avisar). */
  alAprender?: (h: Hechizo) => void;

  constructor(
    readonly catalogo: readonly Hechizo[],
    guardado: Partial<GrimorioGuardado> = {},
  ) {
    for (const viejo of guardado.conocidos ?? []) {
      const id = RENOMBRADOS[viejo] ?? viejo;
      if (this.def(id)) this.sabe.add(id);
    }
    if (typeof guardado.energia === "number" && Number.isFinite(guardado.energia)) this.energia = clamp01(guardado.energia);
  }

  def(id: string): Hechizo | undefined {
    return this.catalogo.find((h) => h.id === id);
  }

  /** Lo conoce: lo aprendió, o tiene la parte del cuerpo que lo da. */
  conoce(id: string, partes: readonly string[] = []): boolean {
    if (this.sabe.has(id)) return true;
    if (this.magnate) return !!this.def(id);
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

  /** Los aprendidos (con el grimorio magnate, todos), en el orden del catálogo. */
  get conocidos(): Hechizo[] {
    return this.magnate ? [...this.catalogo] : this.aprendidos;
  }

  /** Los que aprendió de verdad (lo que se guarda), en el orden del catálogo. */
  get aprendidos(): Hechizo[] {
    return this.catalogo.filter((h) => this.sabe.has(h.id));
  }

  /**
   * Pasa el tiempo: se recupera la energía y se enfrían los hechizos. `ritmo` (T31): lo que el cuerpo deja recuperar
   * (`ritmoDelCuerpo`: bien comida, más deprisa; con hambre, más despacio); 1 si falta.
   */
  tick(dt: number, ritmo = 1): void {
    if (!(dt > 0)) return;
    this.reloj += dt;
    this.energia = clamp01(this.energia + dt * RESERVA.recuperaPorS * Math.max(0, ritmo));
  }

  /** T31: recupera de golpe `f` de energía mágica (comer, un hechizo que la da). */
  recargar(f: number): void {
    if (f > 0) this.energia = clamp01(this.energia + f);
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

  /**
   * T54 (D49): un hechizo de estado se activa o se cancela. Si está activo y se pide sin valor o con el mismo, se
   * cancela (gratis, aunque se esté enfriando o falte energía: nunca se queda una atrapada en un estado). Si no, se
   * activa con `valor` (una forma), pagando como `lanzar`; otro valor estando activo es otro lanzamiento. Un hechizo que
   * no es de estado se lanza sin más (`cancelado` false) y no queda activo.
   */
  alternar(id: string, valor?: string, partes: readonly string[] = []): Alternancia {
    const h = this.def(id);
    if (h?.estado && this.enEstado.has(id) && (valor === undefined || this.enEstado.get(id) === valor)) {
      this.enEstado.delete(id);
      return { ok: true, hechizo: h, cancelado: true };
    }
    const r = this.lanzar(id, partes);
    if (!r.ok) return r;
    if (r.hechizo.estado) this.enEstado.set(id, valor ?? "");
    return { ok: true, hechizo: r.hechizo, cancelado: false };
  }

  /** T54: cancela un hechizo de estado (gratis); true si estaba activo. */
  cancelar(id: string): boolean {
    return this.enEstado.delete(id);
  }

  /** T54: ¿está activo este hechizo de estado? */
  activo(id: string): boolean {
    return this.enEstado.has(id);
  }

  /** T54: el valor con que está activo (la forma tomada), si lo lleva. */
  valor(id: string): string | undefined {
    const v = this.enEstado.get(id);
    return v ? v : undefined;
  }

  /** T54: los hechizos de estado activos, en el orden del catálogo. */
  get activos(): Hechizo[] {
    return this.catalogo.filter((h) => this.enEstado.has(h.id));
  }

  snapshot(): GrimorioGuardado {
    return { conocidos: this.aprendidos.map((h) => h.id), energia: +this.energia.toFixed(4) };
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

/**
 * T31: la energía mágica sale del cuerpo (Cold Sanctuary, `magic-metabolism-progression.md`: comer llena la reserva):
 * el ritmo al que se recupera según lo saciada que está (0–1,2; `CrewMember.satiety`): con el estómago vacío, a un
 * cuarto; bien comida (1), al doble. Nuestro.
 */
export function ritmoDelCuerpo(saciedad: number): number {
  const s = Math.min(1.2, Math.max(0, saciedad));
  return 0.25 + 1.75 * Math.min(1, s);
}

/** Por qué no, en palabras. */
export const NO_SE_PUEDE: Readonly<Record<NoSePuede, string>> = {
  "no-lo-conoce": "aún no lo conoces",
  enfriandose: "aún se está enfriando",
  "sin-energia": "no te queda energía mágica",
};
