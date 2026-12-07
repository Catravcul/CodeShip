import { ACCIONES, DueloAmistoso, REGLAS, type Accion, type AtaqueDef, type CriaturaDuelo, type Defensa, type EstadoDuelo, type Evento, type Reserva, type Resolucion, type Resultado } from "./duelo";

/**
 * EL DUELO AMISTOSO CON UN GRUPO (T22; Berón 2026-12-07 18:02: «no es posible retar a un individuo sino que entra toda
 * la manada en el juego atacando a la vez»; docs/design/duelo-amistoso.md §Grupos). Cada miembro es un `DueloAmistoso`
 * con su tensión, su frustración y su vínculo, y todos comparten la energía y los premios del jugador (`Reserva`):
 *
 * - **Ritmos desfasados:** al empezar, cada uno espera su parte del ritmo (no avisan todos a la vez).
 * - **Coordinación:** un ataque `coordinado` (la ola de las orcas, la carrera en tropel de los lobos) lo hacen a la vez
 *   todos los que están libres; viene junto, y una respuesta vale para todos los que llegan con él.
 * - **Defensa:** contra el ataque que llega antes (y el mismo ataque de los demás si llega con él, en `JUNTOS` s).
 * - **Cariño:** a uno u otro: al elegido (`objetivo`) o, sin elegir, al libre que más lo necesita (el más frustrado
 *   si alguno pasa de `HARTO`; si no, el menos vinculado).
 * - **Fin:** vinculado cuando lo están todos; si uno se frustra se va el juego; agotada sin energía; si alguno descargó
 *   sin vincularse, al acabar todos, cansado.
 *
 * Puro y determinista, como el duelo de uno.
 */
export interface GrupoDuelo {
  readonly id: string;
  readonly nombre: string;
  readonly miembros: readonly CriaturaDuelo[];
}

/** Ataques que llegan con menos de esto de diferencia vienen juntos: una respuesta vale para todos. */
export const JUNTOS = 0.3;
/** Sin elegir a quién, el cariño va primero al que pasa de esta frustración (antes de que se vaya). */
export const HARTO = 0.5;

export class DueloGrupo {
  readonly miembros: readonly DueloAmistoso[];
  private readonly espera: number[];
  private readonly reserva: Reserva;
  /** A quién se dirigió la última respuesta amistosa. */
  foco: number | undefined;
  resultado: Resultado | undefined;
  ultimo: Resolucion | undefined;
  readonly umbral = REGLAS.umbral;
  /** La tensión de todos al empezar. */
  readonly tension0: number;

  constructor(
    readonly grupo: GrupoDuelo,
    jugador: { energia?: number; premios?: number } = {},
    seed = 1,
  ) {
    const n = grupo.miembros.length;
    if (!n) throw new Error(`${grupo.id}: sin miembros`);
    this.reserva = { energia: jugador.energia ?? 1, premios: jugador.premios ?? REGLAS.premios + n };
    this.miembros = grupo.miembros.map((c, k) => new DueloAmistoso(c, { reserva: this.reserva }, seed + k));
    this.espera = grupo.miembros.map((c, k) => (k * c.ritmo) / n);
    this.tension0 = grupo.miembros.reduce((s, c) => s + c.tension, 0);
  }

  /** Lo del grupo: tu energía y premios; su tensión, la de todos; la frustración, la del más frustrado; el vínculo, el del menos vinculado. */
  get estado(): EstadoDuelo {
    const es = this.miembros.map((m) => m.estado);
    const vivos = this.miembros.filter((m) => !m.resultado).map((m) => m.estado);
    return {
      energia: this.reserva.energia,
      tension: es.reduce((s, e) => s + e.tension, 0),
      excitacion: Math.max(...es.map((e) => e.excitacion)),
      frustracion: Math.max(0, ...(vivos.length ? vivos : es).map((e) => e.frustracion)),
      satisfaccion: Math.min(...es.map((e) => e.satisfaccion)),
      premios: this.reserva.premios,
    };
  }

  /** Los ataques en el aire, del que llega antes al que llega después (con quién lo carga). */
  get ataques(): { readonly def: AtaqueDef; readonly queda: number; readonly k: number }[] {
    return this.miembros
      .map((m, k) => (m.ataque ? { ...m.ataque, k } : undefined))
      .filter((x): x is { def: AtaqueDef; queda: number; k: number } => !!x)
      .sort((a, b) => a.queda - b.queda || a.k - b.k);
  }

  /** El que llega antes. */
  get ataque(): { readonly def: AtaqueDef; readonly queda: number; readonly k: number } | undefined {
    return this.ataques[0];
  }

  get vinculados(): number {
    return this.miembros.filter((m) => m.resultado === "vinculada").length;
  }

  /** Pasa el tiempo para todos (cada uno tras su espera); los coordinados arrastran a los libres. */
  tick(dt: number): { k: number; ev: Evento }[] {
    const out: { k: number; ev: Evento }[] = [];
    if (this.resultado) return out;
    this.miembros.forEach((m, k) => {
      let t = dt;
      if (this.espera[k]! > 0) {
        const w = Math.min(t, this.espera[k]!);
        this.espera[k]! -= w;
        t -= w;
      }
      if (t <= 0) return;
      for (const ev of m.tick(t)) {
        out.push({ k, ev });
        if (ev.tipo === "resuelto" && ev.r.ataque) this.ultimo = ev.r;
        if (ev.tipo === "aviso" && ev.ataque.coordinado)
          this.miembros.forEach((o, j) => {
            if (j !== k && this.espera[j]! <= 0 && o.unirse(ev.ataque)) out.push({ k: j, ev: { tipo: "aviso", ataque: ev.ataque } });
          });
      }
    });
    const fin = this.cierra();
    if (fin) out.push({ k: -1, ev: { tipo: "fin", resultado: fin } });
    return out;
  }

  /** Lo que hace el jugador: defensa contra lo que llega antes (y lo que llega con ello); cariño a uno (`objetivo`) u otro. */
  actuar(a: Accion, objetivo?: number): Resolucion {
    if (this.resultado) return { como: "ahora-no", dano: 0 };
    if ((ACCIONES.defensa as readonly string[]).includes(a)) {
      const ats = this.ataques;
      if (!ats.length) return { como: "sin-ataque", dano: 0 };
      const first = ats[0]!;
      // Lo que viene con él: el mismo ataque (coordinado) a la vez; los demás se responden aparte.
      const juntos = first.def.coordinado ? ats.filter((x) => x.def === first.def && x.queda - first.queda <= JUNTOS + 1e-9) : [first];
      let r: Resolucion | undefined;
      for (const x of juntos) {
        const q = this.miembros[x.k]!.actuar(a as Defensa);
        r ??= q;
      }
      this.ultimo = r;
      this.cierra();
      return r!;
    }
    const k = objetivo ?? this.libreConMenosVinculo();
    if (k === undefined || !this.miembros[k] || this.miembros[k]!.resultado) return { como: "ahora-no", dano: 0 };
    this.foco = k;
    const r = this.miembros[k]!.actuar(a);
    this.ultimo = r;
    this.cierra();
    return r;
  }

  /** El libre que más lo necesita: el más frustrado si alguno pasa de `HARTO`; si no, el menos vinculado. */
  private libreConMenosVinculo(): number | undefined {
    const libres = this.miembros.map((m, k) => ({ e: m.estado, k, m })).filter((x) => !x.m.resultado && !x.m.ataque);
    if (!libres.length) return undefined;
    const harto = libres.filter((x) => x.e.frustracion > HARTO).sort((a, b) => b.e.frustracion - a.e.frustracion || a.k - b.k)[0];
    return (harto ?? [...libres].sort((a, b) => a.e.satisfaccion - b.e.satisfaccion || a.k - b.k)[0])!.k;
  }

  private cierra(): Resultado | undefined {
    if (this.resultado) return undefined;
    const rs = this.miembros.map((m) => m.resultado);
    if (this.reserva.energia <= 1e-9) this.resultado = "agotada";
    else if (rs.includes("frustrada")) this.resultado = "frustrada";
    else if (rs.every((r) => r !== undefined)) this.resultado = rs.every((r) => r === "vinculada") ? "vinculada" : "cansada";
    return this.resultado;
  }
}
