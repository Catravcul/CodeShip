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
  /**
   * T117 (D155; Berón 2026-12-14: «el hechizo… para respirar bajo el agua o aguantar la presión son hechizos pasivos…
   * una vez aprendidos se mantienen indefinidamente»): un hechizo **pasivo**. Aprendido, queda activo para siempre: no
   * se lanza, no gasta energía, no se enfría y no se cancela; como lo aprendido se guarda en la partida, sigue activo al
   * cargarla. Su sección del grimorio: «Pasivos» (ui/spell-pad-model.ts). Abismo.
   */
  readonly pasivo?: true;
  /**
   * T56 (D53: «es ideal tener el mínimo de hechizos»): las **opciones** de un hechizo que junta a varios de la misma
   * base («Rastrear»: el eco de la orca, los bigotes de la morsa…). Cada especie enseña la suya (`aprender("rastrear:eco")`);
   * quien sabe el hechizo entero (`aprender("rastrear")`: una hechicera, el grimorio magnate) las tiene todas. Un solo
   * coste y un solo enfriamiento: los del hechizo.
   */
  readonly opciones?: readonly OpcionHechizo[];
  /** T56: una opción vista como hechizo (`def("rastrear:eco")`): el hechizo del que es y su opción. */
  readonly base?: string;
  readonly opcion?: string;
}

/** T56 (D53): una opción de un hechizo: lo de su especie (lo que hace en el mundo y en el duelo, quién la enseña). */
export interface OpcionHechizo {
  readonly id: string;
  /** Su nombre entero (el del hechizo que era: «Eco de orca»). */
  readonly nombre: string;
  /** Su nombre en el selector (≤ 9 letras: «Eco»). */
  readonly corto: string;
  readonly efecto: string;
  /** Lo que hace, en dos palabras, bajo su nombre en el selector («seres · 150 m»). */
  readonly nota?: string;
  readonly ensena?: string;
  readonly santuario?: number;
  readonly inspiracion?: string;
  readonly mundo?: EfectoMundo;
  readonly duelo?: EfectoDuelo;
  /** El id que tenía cuando era un hechizo suelto (las partidas guardadas, quien aún lo pide así). */
  readonly antes?: string;
}

/** T56: la clave de una opción en el grimorio: «rastrear:eco». */
export const claveOpcion = (hechizo: string, opcion: string): string => `${hechizo}:${opcion}`;

/** T56: cada opción como hechizo, una sola pieza por opción (quien la guarda puede compararla). */
const VARIANTES = new WeakMap<OpcionHechizo, Hechizo>();
export function variante(h: Hechizo, o: OpcionHechizo): Hechizo {
  let v = VARIANTES.get(o);
  if (!v) {
    const { opciones: _o, ...base } = h;
    v = {
      ...base,
      id: claveOpcion(h.id, o.id),
      nombre: `${h.nombre} · ${o.nombre}`,
      efecto: o.efecto,
      base: h.id,
      opcion: o.id,
      ...(o.ensena ? { ensena: o.ensena } : {}),
      ...(o.santuario !== undefined ? { santuario: o.santuario } : {}),
      ...(o.inspiracion ? { inspiracion: o.inspiracion } : {}),
      ...(o.mundo ? { mundo: o.mundo } : {}),
      ...(o.duelo ? { duelo: o.duelo } : {}),
    };
    VARIANTES.set(o, v);
  }
  return v;
}

/** La reserva de energía mágica (nuestra). */
export const RESERVA = {
  /** Lo que se recupera por segundo: llena en 60 s. */
  recuperaPorS: 1 / 60,
} as const;

/**
 * T56 (D54: «no la veo y tampoco sé cómo se recarga»): la energía mágica en números, para dibujarla: la fracción, el
 * ritmo de su cuerpo (`ritmoDelCuerpo`), lo que se recupera por segundo y los segundos hasta llenarse (∞ si no se
 * recupera). Pura.
 */
export interface LecturaEnergia {
  readonly fraccion: number;
  readonly ritmo: number;
  readonly porS: number;
  readonly llenaEnS: number;
}
export function lecturaEnergia(energia: number, ritmo = 1): LecturaEnergia {
  const fraccion = Math.min(1, Math.max(0, energia));
  const porS = RESERVA.recuperaPorS * Math.max(0, ritmo);
  return { fraccion, ritmo, porS, llenaEnS: fraccion >= 1 ? 0 : porS > 0 ? (1 - fraccion) / porS : Infinity };
}

export type NoSePuede = "no-lo-conoce" | "enfriandose" | "sin-energia";
export type Lanzamiento = { readonly ok: true; readonly hechizo: Hechizo } | { readonly ok: false; readonly por: NoSePuede };
/** T54: alternar un hechizo de estado: se activó (`cancelado` false) o se canceló. */
export type Alternancia = { readonly ok: true; readonly hechizo: Hechizo; readonly cancelado: boolean } | { readonly ok: false; readonly por: NoSePuede };

/**
 * Hechizos que cambiaron de id: una partida vieja aprende el nuevo (D49: «Forma humana» pasa a «Cambio de forma»). T56:
 * los que se fundieron en otro son opciones suyas: su `antes` (`OpcionHechizo.antes`) lleva a «hechizo:opción».
 */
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
  /** T56 (D54): el ritmo del cuerpo del último `tick` (para decir cuándo se llena). */
  ritmo = 1;
  /** T56: los ids de antes de las opciones (`OpcionHechizo.antes` → «hechizo:opción»). */
  private readonly antes = new Map<string, string>();

  constructor(
    readonly catalogo: readonly Hechizo[],
    guardado: Partial<GrimorioGuardado> = {},
  ) {
    for (const h of catalogo) for (const o of h.opciones ?? []) if (o.antes) this.antes.set(o.antes, claveOpcion(h.id, o.id));
    for (const viejo of guardado.conocidos ?? []) {
      const id = this.clave(viejo);
      if (this.def(id) && !this.sabeYa(id)) this.sabe.add(id);
    }
    if (typeof guardado.energia === "number" && Number.isFinite(guardado.energia)) this.energia = clamp01(guardado.energia);
  }

  /** T56: el id de hoy de un hechizo (los renombrados y los fundidos en otro, al suyo). */
  clave(id: string): string {
    return RENOMBRADOS[id] ?? this.antes.get(id) ?? id;
  }

  /** Un hechizo del catálogo, o una opción suya («rastrear:eco», o su id de antes) vista como hechizo. */
  def(id: string): Hechizo | undefined {
    const k = this.clave(id);
    const i = k.indexOf(":");
    if (i < 0) return this.catalogo.find((h) => h.id === k);
    const h = this.catalogo.find((x) => x.id === k.slice(0, i));
    const o = h?.opciones?.find((x) => x.id === k.slice(i + 1));
    return h && o ? variante(h, o) : undefined;
  }

  /** T56: lo aprendió (el hechizo, o la opción, o el hechizo entero que la tiene), sin contar el magnate ni el cuerpo. */
  private sabeYa(k: string): boolean {
    if (this.sabe.has(k)) return true;
    const h = this.def(k);
    if (!h) return false;
    if (h.base) return this.sabe.has(h.base);
    return !!h.opciones && [...this.sabe].some((s) => s.startsWith(`${h.id}:`));
  }

  /** T117 (D155): ¿es pasivo (activo para siempre una vez aprendido)? */
  private esPasivo(id: string): boolean {
    return !!this.def(id)?.pasivo;
  }

  /** Lo conoce: lo aprendió, o tiene la parte del cuerpo que lo da. T56: un hechizo con opciones, si conoce alguna. */
  conoce(id: string, partes: readonly string[] = []): boolean {
    const k = this.clave(id);
    if (this.sabeYa(k)) return true;
    const h = this.def(k);
    if (this.magnate) return !!h;
    const c = h?.cuerpo;
    return !!c && partes.includes(c);
  }

  /** T56 (D53): las opciones que conoce de un hechizo (todas, si lo sabe entero o con el magnate), en su orden. */
  opcionesConocidas(id: string): readonly OpcionHechizo[] {
    const h = this.def(id);
    if (!h?.opciones || h.base) return [];
    return h.opciones.filter((o) => this.conoce(claveOpcion(h.id, o.id)));
  }

  /**
   * Lo aprende; true si es nuevo (un hechizo que no está en el catálogo no se aprende). T56: «rastrear:eco», esa opción;
   * «rastrear», el hechizo entero (todas sus opciones: las que tenía sueltas quedan dentro).
   */
  aprender(id: string): boolean {
    const k = this.clave(id);
    const h = this.def(k);
    if (!h) return false;
    const entero = !!h.opciones && !h.base;
    if (entero ? this.sabe.has(k) : this.sabeYa(k)) return false;
    if (entero) for (const s of [...this.sabe]) if (s.startsWith(`${k}:`)) this.sabe.delete(s);
    this.sabe.add(k);
    this.alAprender?.(h);
    return true;
  }

  /** Los aprendidos (con el grimorio magnate, todos), en el orden del catálogo. */
  get conocidos(): Hechizo[] {
    return this.magnate ? [...this.catalogo] : this.aprendidos;
  }

  /** Los que aprendió de verdad, en el orden del catálogo (un hechizo con opciones, si sabe alguna). */
  get aprendidos(): Hechizo[] {
    return this.catalogo.filter((h) => this.sabeYa(h.id));
  }

  /** T56: lo que se guarda: los hechizos y las opciones sueltas que aprendió, en el orden del catálogo. */
  private get claves(): string[] {
    const out: string[] = [];
    for (const h of this.catalogo) {
      if (this.sabe.has(h.id)) out.push(h.id);
      for (const o of h.opciones ?? []) if (this.sabe.has(claveOpcion(h.id, o.id))) out.push(claveOpcion(h.id, o.id));
    }
    return out;
  }

  /** T56: el hechizo que se enfría (el de una opción es el suyo: uno solo). */
  private enfria(id: string): string {
    const h = this.def(id);
    return h?.base ?? h?.id ?? id;
  }

  /**
   * Pasa el tiempo: se recupera la energía y se enfrían los hechizos. `ritmo` (T31): lo que el cuerpo deja recuperar
   * (`ritmoDelCuerpo`: bien comida, más deprisa; con hambre, más despacio); 1 si falta.
   */
  tick(dt: number, ritmo = 1): void {
    if (!(dt > 0)) return;
    this.ritmo = ritmo;
    this.reloj += dt;
    this.energia = clamp01(this.energia + dt * RESERVA.recuperaPorS * Math.max(0, ritmo));
  }

  /** T31: recupera de golpe `f` de energía mágica (comer, un hechizo que la da). */
  recargar(f: number): void {
    if (f > 0) this.energia = clamp01(this.energia + f);
  }

  /** Segundos que le faltan para enfriarse (0: listo). */
  falta(id: string): number {
    return Math.max(0, (this.listoEn.get(this.enfria(id)) ?? 0) - this.reloj);
  }

  /** T56 (D54): la energía mágica ahora, para dibujarla (`lecturaEnergia` con el ritmo de su cuerpo). */
  lectura(): LecturaEnergia {
    return lecturaEnergia(this.energia, this.ritmo);
  }

  /** T56: la energía que le falta para lanzarlo (0 si la tiene). */
  faltaEnergia(id: string): number {
    const h = this.def(id);
    return h ? Math.max(0, h.coste - this.energia) : 0;
  }

  /** T56: los segundos hasta tener la energía de lanzarlo, al ritmo de ahora (∞ si no se recupera). */
  esperaEnergia(id: string): number {
    const f = this.faltaEnergia(id);
    if (f <= 1e-9) return 0;
    const porS = this.lectura().porS;
    return porS > 0 ? f / porS : Infinity;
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
    if (h.pasivo) return undefined;
    if (this.falta(id) > 1e-9) return "enfriandose";
    if (this.energia + 1e-9 < h.coste) return "sin-energia";
    return undefined;
  }

  /**
   * Lo lanza: paga su energía y empieza a enfriarse. T56: un hechizo con opciones se lanza con una («rastrear:eco»);
   * sin ella, con la primera que conoce.
   */
  lanzar(id: string, partes: readonly string[] = []): Lanzamiento {
    let k = this.clave(id);
    const d = this.def(k);
    if (d?.opciones && !d.base) {
      const o = this.opcionesConocidas(k)[0];
      if (o) k = claveOpcion(d.id, o.id);
    }
    const por = this.porQueNo(k, partes);
    if (por) return { ok: false, por };
    const h = this.def(k)!;
    // T117 (D155): un pasivo no se lanza: ya está activo (ni energía ni enfriamiento).
    if (h.pasivo) return { ok: true, hechizo: h };
    this.energia = clamp01(this.energia - h.coste);
    this.listoEn.set(this.enfria(k), this.reloj + h.enfriamientoS);
    return { ok: true, hechizo: h };
  }

  /**
   * T54 (D49): un hechizo de estado se activa o se cancela. Si está activo y se pide sin valor o con el mismo, se
   * cancela (gratis, aunque se esté enfriando o falte energía: nunca se queda una atrapada en un estado). Si no, se
   * activa con `valor` (una forma), pagando como `lanzar`; otro valor estando activo es otro lanzamiento. Un hechizo que
   * no es de estado se lanza sin más (`cancelado` false) y no queda activo.
   *
   * T78 (Berón 2026-12-11, D100: «los cambios de talla… a veces no cambian el tamaño»): activo, pasar a otro valor (de
   * Gigante a Colosal, de abeja a mantis) no espera a su enfriamiento: paga su energía y vuelve a enfriarse.
   */
  alternar(id: string, valor?: string, partes: readonly string[] = []): Alternancia {
    const h = this.def(id);
    // T117 (D155): un pasivo no se apaga ni se paga: aprendido, sigue activo.
    if (h?.pasivo) return this.conoce(id, partes) ? { ok: true, hechizo: h, cancelado: false } : { ok: false, por: "no-lo-conoce" };
    if (h?.estado && this.enEstado.has(id) && (valor === undefined || this.enEstado.get(id) === valor)) {
      this.enEstado.delete(id);
      return { ok: true, hechizo: h, cancelado: true };
    }
    if (h?.estado && this.enEstado.has(id)) {
      if (!this.conoce(id, partes)) return { ok: false, por: "no-lo-conoce" };
      if (this.energia + 1e-9 < h.coste) return { ok: false, por: "sin-energia" };
      this.energia = clamp01(this.energia - h.coste);
      this.listoEn.set(this.enfria(id), this.reloj + h.enfriamientoS);
      this.enEstado.set(id, valor ?? "");
      return { ok: true, hechizo: h, cancelado: false };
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

  /** T54: ¿está activo este hechizo de estado? T117 (D155): un pasivo, si lo conoce. */
  activo(id: string): boolean {
    return this.enEstado.has(id) || (this.esPasivo(id) && this.conoce(id));
  }

  /** T54: el valor con que está activo (la forma tomada), si lo lleva. */
  valor(id: string): string | undefined {
    const v = this.enEstado.get(id);
    return v ? v : undefined;
  }

  /** T54: los hechizos de estado activos (T117: y los pasivos que conoce), en el orden del catálogo. */
  get activos(): Hechizo[] {
    return this.catalogo.filter((h) => this.activo(h.id));
  }

  /** T117 (D155): los pasivos que conoce (la sección «Pasivos» del grimorio), siempre activos. */
  get pasivos(): Hechizo[] {
    return this.catalogo.filter((h) => h.pasivo && this.conoce(h.id));
  }

  snapshot(): GrimorioGuardado {
    return { conocidos: this.claves, energia: +this.energia.toFixed(4) };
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

const pctE = (v: number) => `${Math.round(Math.max(0, v) * 100)} %`;
/**
 * T56 (D54): el aviso cuando falta energía mágica: cuánto tiene, cuánto cuesta, en cuántos segundos la tendrá y cómo se
 * recarga (sola; comer la recarga más deprisa, con hambre, más despacio).
 */
export function avisoSinEnergia(s: { readonly energia: number; readonly coste: number; readonly ritmo: number }): string {
  const l = lecturaEnergia(s.energia, s.ritmo);
  const falta = Math.max(0, s.coste - l.fraccion);
  const seg = l.porS > 0 ? Math.ceil(falta / l.porS) : Infinity;
  const cuando = Number.isFinite(seg) ? `la tendrás en ${seg} s` : "ahora no se recarga";
  const cuerpo = s.ritmo < 0.9 ? "tienes hambre: come y se recargará más deprisa (bien comida, al doble)" : s.ritmo >= 1.9 ? "estás bien comida: se recarga al doble" : "comer la recarga más deprisa (bien comida, al doble)";
  return `te falta energía mágica: tienes ${pctE(l.fraccion)} y cuesta ${pctE(s.coste)}; se recarga sola y ${cuando}; ${cuerpo}`;
}

/** Por qué no, en palabras. */
export const NO_SE_PUEDE: Readonly<Record<NoSePuede, string>> = {
  "no-lo-conoce": "aún no lo conoces",
  enfriandose: "aún se está enfriando",
  "sin-energia": "no te queda energía mágica",
};
