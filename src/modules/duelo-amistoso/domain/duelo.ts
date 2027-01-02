/**
 * EL DUELO AMISTOSO (docs/design/duelo-amistoso.md; Berón 2026-12-07 16:30). Superar a una criatura poderosa es jugar
 * con ella como con un gatito: ella ataca con toda su fuerza (golpes y hechizos, con su ritmo) y el jugador bloquea,
 * esquiva o recibe a propósito algún ataque para que pueda atinar y no se frustre; entre ataques le responde con
 * cariño (caricia, juego, broma, alabarla, premios comestibles). Como en Cold Sanctuary (world-topology-and-planes.md
 * §4.1, «Combate como juego»): no hay vida que quitar, sino **tensión** que descargar; con más **excitación** descarga
 * antes pero pierde el control de su fuerza y golpea más fuerte. Se gana cuando descarga toda su tensión **satisfecha y
 * vinculada**; se pierde si agota al jugador o si se **frustra** y se va; si descarga sin vincularse, se interrumpe.
 *
 * Puro y determinista (lo mismo con las mismas acciones): lo usan los santuarios (el 3 con sus insectos gigantes; el 1 con
 * sus cuatro poderosos: el oso polar, la morsa, la orca y la ballena, T22). Los números son nuestros (licencia de juego), elegidos para que un duelo dure
 * 1–3 minutos y obligue a mezclar defensa y cariño.
 */

import type { EfectoDuelo } from "@modules/magia/domain/efectos";

export type Lado = "izquierda" | "derecha" | "frente";

/** Un ataque de la criatura: un golpe (se bloquea o se esquiva) o un hechizo (solo se esquiva). */
export interface AtaqueDef {
  readonly id: string;
  readonly nombre: string;
  readonly tipo: "golpe" | "hechizo";
  /** La energía que quita un golpe que entra (de 1), sin la excitación. */
  readonly fuerza: number;
  /** Segundos desde que lo avisa (se le ve cargarlo) hasta que golpea: el tiempo para responder. */
  readonly aviso: number;
  /** Por dónde viene: se esquiva hacia el otro lado (de frente, a cualquiera). */
  readonly lado: Lado;
  /** Lo que se ve al cargarlo (la animación de la criatura). */
  readonly gesto?: string;
  /**
   * T22 (opcional): un golpe con todo su peso (la embestida de una morsa, el aletazo de una ballena) no se para con
   * bloquear: solo se esquiva o se recibe, como un hechizo. Sin él, los golpes se bloquean y los hechizos no.
   */
  readonly bloqueable?: boolean;
  /**
   * T22 (opcional): en un grupo (domain/grupo.ts) lo hacen todos los que están libres a la vez (la ola de las orcas, la
   * carrera en tropel de los lobos); viene junto, y una sola respuesta vale para todos.
   */
  readonly coordinado?: boolean;
}

/** T22: la energía y los premios del jugador, que un grupo comparte entre sus miembros (cada golpe de cualquiera la baja). */
export interface Reserva {
  energia: number;
  premios: number;
}

export interface CriaturaDuelo {
  readonly id: string;
  readonly nombre: string;
  /** La tensión que tiene que descargar (1 = un duelo corriente; las poderosas, más). */
  readonly tension: number;
  /** Segundos de calma entre un ataque y el aviso del siguiente (sin excitación). */
  readonly ritmo: number;
  /** Cuánto aguanta sin atinar antes de frustrarse (1 = un gatito; más, más paciente). */
  readonly paciencia: number;
  readonly ataques: readonly AtaqueDef[];
  /** T22 (opcional): la respuesta amistosa que más le gusta; vale `REGLAS.gusta` veces más. */
  readonly gusta?: Amistosa;
  /** T22 (opcional): su premio comestible, en palabras («un puñado de krill»), para la pantalla. */
  readonly premio?: string;
}

/** ¿Se para este ataque con bloquear? Los golpes sí (salvo los de todo su peso, T22); los hechizos no. */
export const bloqueable = (a: AtaqueDef): boolean => a.bloqueable ?? a.tipo === "golpe";

export type Defensa = "bloquear" | "esquivar-izquierda" | "esquivar-derecha" | "recibir";
export type Amistosa = "caricia" | "juego" | "broma" | "alabar" | "premio";
export type Accion = Defensa | Amistosa;
export const ACCIONES: { readonly defensa: readonly Defensa[]; readonly amistosas: readonly Amistosa[] } = {
  defensa: ["bloquear", "esquivar-izquierda", "esquivar-derecha", "recibir"],
  amistosas: ["caricia", "juego", "broma", "alabar", "premio"],
};

/** Cómo acabó un ataque, o qué hizo una respuesta. */
export type Como = "bloqueado" | "esquivado" | "recibido" | "golpe" | "sin-respuesta" | Amistosa | "sin-premios" | "sin-ataque" | "ahora-no" | "hechizo";

export interface Resolucion {
  readonly como: Como;
  readonly ataque?: AtaqueDef;
  /** Energía que le quitó al jugador. */
  readonly dano: number;
  /** T31: el efecto del hechizo que se lanzó (`como: "hechizo"`) y su nombre. */
  readonly efecto?: EfectoDuelo;
  readonly hechizo?: string;
}

/** T31: lo que queda de los hechizos que duran en el duelo (ataques con presagio, golpes con escudo, esquivas). */
export interface MagiaDuelo {
  readonly presagio: number;
  readonly escudo: number;
  readonly esquiva: number;
  /** T48 (D39): los ataques que aún bloquean solos los brazos de luz de «Seis manos». */
  readonly manos: number;
}

export type Resultado = "vinculada" | "cansada" | "agotada" | "frustrada";

export type Evento = { readonly tipo: "aviso"; readonly ataque: AtaqueDef } | { readonly tipo: "resuelto"; readonly r: Resolucion } | { readonly tipo: "fin"; readonly resultado: Resultado };

export interface EstadoDuelo {
  /** La del jugador (1 al empezar; 0, agotada). */
  readonly energia: number;
  /** La que le queda por descargar a la criatura. */
  readonly tension: number;
  readonly excitacion: number;
  readonly frustracion: number;
  /** Satisfacción y vínculo (gana al llegar al umbral con la tensión descargada). */
  readonly satisfaccion: number;
  readonly premios: number;
  /** T31: los hechizos que duran. */
  readonly magia: MagiaDuelo;
}

/** Las reglas (nuestro). */
export const REGLAS = {
  /** Tensión que descarga un ataque (por la excitación, más). */
  descarga: { base: 0.07, bloqueado: 0.8, esquivado: 1.2, recibido: 1, golpe: 0.7, "sin-respuesta": 0.5, juego: 0.5 },
  /** Daño, por la fuerza del ataque: bloqueado lo amortigua, recibido a propósito a medias, sin respuesta sin control. */
  dano: { bloqueado: 0.1, esquivado: 0, recibido: 0.5, golpe: 1, "sin-respuesta": 1.3 },
  /** Lo que cuesta esquivar. */
  esfuerzo: 0.01,
  /** Frustración: un ataque que no atina la sube (÷ paciencia); atinar la baja. */
  frustra: { falla: 0.14, atina: -0.15, recibido: -0.3, alabar: -0.15, premio: -0.15, broma: -0.08, caricia: -0.05, cariciaHarta: 0.05 },
  /** Satisfacción de cada respuesta (a la mitad cada vez que se repite seguida) y de jugar. */
  satisface: { caricia: 0.12, juego: 0.06, broma: 0.08, alabar: 0.08, premio: 0.14, recibido: 0.05, atina: 0.03, juega: 0.02 },
  /** Excitación: cada ataque la sube un poco; el juego, mucho; la caricia calma. */
  excita: { ataque: 0.04, juego: 0.15, caricia: -0.05 },
  /** El ritmo se acelera con la excitación (hasta un 40 %). */
  prisa: 0.4,
  umbral: 0.8,
  premios: 3,
  /** Lo que más le gusta (`CriaturaDuelo.gusta`) satisface este tanto más. */
  gusta: 1.5,
  /**
   * T31: los hechizos (magia/domain/efectos.ts `EfectoDuelo`), que paga la energía mágica del grimorio. Repetir el
   * mismo seguido vale la mitad cada vez, como el cariño: la magia ayuda, pero se gana jugando.
   */
  magia: {
    /** Cuántos ataques avisan con más tiempo, y cuánto más (×); el que carga ahora gana esta parte de su aviso. */
    presagio: { n: 3, x: 1.6, ahora: 0.6 },
    /** Cuántos golpes que entran amortigua, y lo que dejan pasar. */
    escudo: { n: 2, deja: 0.25 },
    calma: { excitacion: -0.3, frustracion: -0.25 },
    vinculo: 0.15,
    /** La descarga de un juego (`descarga.juego`) este tanto, y la excitación que sube. */
    descarga: { x: 2, excita: 0.1 },
    aliento: 0.25,
    /**
     * T48 (D39, «Seis manos»): cuántos ataques bloquean solos los brazos de luz (el que solo se esquiva, lo esquivan),
     * jugando a la vez con ella (un juego de los de `descarga.juego`); con un ataque en el aire, ella puede a la vez
     * acariciar, jugar, bromear, alabar o premiar.
     */
    manos: { n: 3 },
  },
} as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export class DueloAmistoso {
  /** La energía y los premios del jugador (propios, o los del grupo: `jugador.reserva`). */
  private readonly r: Reserva;
  private get energia(): number {
    return this.r.energia;
  }
  private set energia(v: number) {
    this.r.energia = v;
  }
  private get premios(): number {
    return this.r.premios;
  }
  private set premios(v: number) {
    this.r.premios = v;
  }
  private tension: number;
  private excitacion = 0;
  private frustracion = 0;
  private satisfaccion = 0;
  private i = 0;
  /** Segundos hasta el siguiente aviso (sin ataque) o hasta que golpea (con ataque). */
  private reloj: number;
  private actual: AtaqueDef | undefined;
  private ultimaAmistosa: Amistosa | undefined;
  private repite = 0;
  private ultimoHechizo: EfectoDuelo | undefined;
  private repiteHechizo = 0;
  private presagio = 0;
  private escudo = 0;
  private esquiva = 0;
  private manos = 0;
  resultado: Resultado | undefined;
  ultimo: Resolucion | undefined;
  readonly umbral = REGLAS.umbral;

  constructor(
    readonly criatura: CriaturaDuelo,
    jugador: { energia?: number; premios?: number; reserva?: Reserva } = {},
    private readonly seed = 1,
  ) {
    if (!criatura.ataques.length) throw new Error(`${criatura.id}: sin ataques`);
    this.tension = criatura.tension;
    this.r = jugador.reserva ?? { energia: jugador.energia ?? 1, premios: jugador.premios ?? REGLAS.premios };
    this.reloj = criatura.ritmo * 0.6;
  }

  get estado(): EstadoDuelo {
    return {
      energia: this.energia,
      tension: this.tension,
      excitacion: this.excitacion,
      frustracion: this.frustracion,
      satisfaccion: this.satisfaccion,
      premios: this.premios,
      magia: { presagio: this.presagio, escudo: this.escudo, esquiva: this.esquiva, manos: this.manos },
    };
  }

  /** El ataque que está cargando y cuánto le queda para golpear. */
  get ataque(): { readonly def: AtaqueDef; readonly queda: number } | undefined {
    return this.actual ? { def: this.actual, queda: this.reloj } : undefined;
  }

  /** Pasa el tiempo: avisa el siguiente ataque, y golpea el que no se respondió. */
  tick(dt: number): Evento[] {
    const out: Evento[] = [];
    let t = dt;
    while (t > 1e-9 && !this.resultado) {
      const paso = Math.min(t, this.reloj);
      this.reloj -= paso;
      t -= paso;
      if (this.reloj > 1e-9) break;
      if (!this.actual) {
        const n = this.criatura.ataques.length;
        this.actual = this.criatura.ataques[(this.i + this.seed - 1) % n]!;
        this.i++;
        this.reloj = this.actual.aviso * this.conPresagio();
        out.push({ tipo: "aviso", ataque: this.actual });
      } else if (this.manos > 0) {
        // T48: los brazos de luz bloquean solos el que llega sin respuesta, y juegan a la vez.
        out.push(...this.conLasManos());
      } else if (this.esquiva > 0) {
        // T31: el hechizo de esquivar la aparta sola del que llega sin respuesta.
        this.esquiva--;
        out.push(...this.resolver("esquivado"));
      } else out.push(...this.resolver("sin-respuesta"));
    }
    return out;
  }

  /**
   * T22: se une a un ataque coordinado de su grupo (domain/grupo.ts): si está libre, lo avisa ya, con su propio aviso.
   * Devuelve si se unió.
   */
  unirse(at: AtaqueDef): boolean {
    if (this.resultado || this.actual) return false;
    this.actual = at;
    this.reloj = at.aviso * this.conPresagio();
    return true;
  }

  /** T31: con presagio, el aviso de este ataque dura más (y gasta uno). */
  private conPresagio(): number {
    if (this.presagio <= 0) return 1;
    this.presagio--;
    return REGLAS.magia.presagio.x;
  }

  /**
   * T31: un hechizo del grimorio (magia/domain/efectos.ts `EfectoDuelo`), en cualquier momento, también con un ataque en
   * el aire. Lo paga la energía mágica (quien lo lanza, con su grimorio); aquí solo su efecto. `nombre`: el del hechizo.
   */
  hechizo(ef: EfectoDuelo, nombre?: string): Resolucion {
    if (this.resultado) return { como: "ahora-no", dano: 0 };
    const M = REGLAS.magia;
    this.repiteHechizo = this.ultimoHechizo === ef ? this.repiteHechizo + 1 : 0;
    this.ultimoHechizo = ef;
    const vale = 0.5 ** this.repiteHechizo;
    const res: Resolucion = { como: "hechizo", efecto: ef, dano: 0, ...(nombre ? { hechizo: nombre } : {}) };
    if (ef === "presagio") {
      this.presagio = M.presagio.n;
      if (this.actual) this.reloj += this.actual.aviso * M.presagio.ahora;
    } else if (ef === "escudo") this.escudo = M.escudo.n;
    else if (ef === "esquiva") {
      if (this.actual) {
        this.resolver("esquivado");
        this.ultimo = { ...this.ultimo!, efecto: ef, ...(nombre ? { hechizo: nombre } : {}) };
        return res;
      }
      this.esquiva = 1;
    } else if (ef === "manos") {
      this.manos = M.manos.n;
      if (this.actual) {
        this.conLasManos();
        this.ultimo = { ...this.ultimo!, efecto: ef, ...(nombre ? { hechizo: nombre } : {}) };
        return res;
      }
    } else if (ef === "calma") {
      this.excitacion = clamp(this.excitacion + M.calma.excitacion * vale);
      this.frustracion = clamp(this.frustracion + M.calma.frustracion * vale);
    } else if (ef === "vinculo") this.satisfaccion = clamp(this.satisfaccion + M.vinculo * vale);
    else if (ef === "descarga") {
      this.excitacion = clamp(this.excitacion + M.descarga.excita * vale);
      this.descargar(REGLAS.descarga.juego * M.descarga.x * vale);
    } else this.energia = clamp(this.energia + M.aliento * vale);
    this.ultimo = res;
    this.cierra();
    return res;
  }

  /** Lo que hace el jugador. Defensa con un ataque en el aire; cariño entre ataques. */
  actuar(a: Accion): Resolucion {
    if (this.resultado) return { como: "ahora-no", dano: 0 };
    if ((ACCIONES.defensa as readonly string[]).includes(a)) {
      const at = this.actual;
      if (!at) return { como: "sin-ataque", dano: 0 };
      const d = a as Defensa;
      const como: Como =
        d === "recibir" ? "recibido" : d === "bloquear" ? (bloqueable(at) ? "bloqueado" : "golpe") : at.lado === "frente" || (d === "esquivar-derecha") === (at.lado === "izquierda") ? "esquivado" : "golpe";
      this.resolver(como);
      return this.ultimo!;
    }
    if (this.actual) {
      if (this.manos <= 0) return { como: "ahora-no", dano: 0 };
      // T48: con Seis manos, los brazos de luz bloquean el que viene mientras ella hace lo suyo.
      this.conLasManos();
      if (this.resultado) return this.ultimo!;
    }
    return this.amistosa(a as Amistosa);
  }

  /** T48 (D39): los brazos de luz de «Seis manos» paran el ataque en el aire (bloquean, o esquivan un hechizo) y juegan a la vez. */
  private conLasManos(): Evento[] {
    this.manos--;
    const out = this.resolver(bloqueable(this.actual!) ? "bloqueado" : "esquivado");
    if (!this.resultado) {
      this.descargar(REGLAS.descarga.juego);
      this.excitacion = clamp(this.excitacion + REGLAS.magia.descarga.excita);
      this.cierra();
    }
    return out;
  }

  private amistosa(a: Amistosa): Resolucion {
    const R = REGLAS;
    if (a === "premio" && this.premios <= 0) return (this.ultimo = { como: "sin-premios", dano: 0 });
    this.repite = this.ultimaAmistosa === a ? this.repite + 1 : 0;
    this.ultimaAmistosa = a;
    const vale = 0.5 ** this.repite;
    if (a === "premio") this.premios--;
    this.satisfaccion = clamp(this.satisfaccion + R.satisface[a] * vale * (this.criatura.gusta === a ? R.gusta : 1));
    if (a === "caricia") {
      this.frustracion = clamp(this.frustracion + (this.frustracion < 0.6 ? R.frustra.caricia : R.frustra.cariciaHarta));
      this.excitacion = clamp(this.excitacion + R.excita.caricia);
    } else if (a === "juego") {
      // Se le alienta a cazar la mano: se excita y descarga algo.
      this.excitacion = clamp(this.excitacion + R.excita.juego * vale);
      this.descargar(R.descarga.juego * vale);
    } else this.frustracion = clamp(this.frustracion + R.frustra[a]);
    this.ultimo = { como: a, dano: 0 };
    this.cierra();
    return this.ultimo;
  }

  private descargar(f: number): void {
    this.tension = Math.max(0, this.tension - REGLAS.descarga.base * f * (1 + this.excitacion));
  }

  private resolver(como: "bloqueado" | "esquivado" | "recibido" | "golpe" | "sin-respuesta"): Evento[] {
    const R = REGLAS;
    const at = this.actual!;
    // Excitada pierde el control de su fuerza (Cold Sanctuary §4.1).
    let dano = at.fuerza * R.dano[como] * (1 + this.excitacion * (como === "recibido" ? 0.5 : 1)) + (como === "esquivado" ? R.esfuerzo : 0);
    // T31: el escudo amortigua lo que entra.
    if (this.escudo > 0 && como !== "esquivado") {
      this.escudo--;
      dano *= R.magia.escudo.deja;
    }
    this.energia = clamp(this.energia - dano);
    this.descargar(R.descarga[como]);
    const atina = como === "golpe" || como === "sin-respuesta";
    if (como === "recibido") {
      this.frustracion = clamp(this.frustracion + R.frustra.recibido);
      this.satisfaccion = clamp(this.satisfaccion + R.satisface.recibido + R.satisface.atina);
    } else if (atina) {
      this.frustracion = clamp(this.frustracion + R.frustra.atina);
      this.satisfaccion = clamp(this.satisfaccion + R.satisface.atina);
    } else {
      this.frustracion = clamp(this.frustracion + R.frustra.falla / this.criatura.paciencia);
      this.satisfaccion = clamp(this.satisfaccion + R.satisface.juega);
    }
    this.excitacion = clamp(this.excitacion + R.excita.ataque);
    this.actual = undefined;
    this.reloj = this.criatura.ritmo * (1 - R.prisa * this.excitacion);
    this.ultimo = { como, ataque: at, dano };
    const out: Evento[] = [{ tipo: "resuelto", r: this.ultimo }];
    const fin = this.cierra();
    if (fin) out.push({ tipo: "fin", resultado: fin });
    return out;
  }

  /** ¿Se acabó? Agotada, frustrada, o descargada (vinculada si está satisfecha). */
  private cierra(): Resultado | undefined {
    if (this.resultado) return undefined;
    if (this.energia <= 1e-9) this.resultado = "agotada";
    else if (this.frustracion >= 1 - 1e-9) this.resultado = "frustrada";
    else if (this.tension <= 1e-9) this.resultado = this.satisfaccion >= this.umbral - 1e-9 ? "vinculada" : "cansada";
    if (this.resultado) this.actual = undefined;
    return this.resultado;
  }
}
