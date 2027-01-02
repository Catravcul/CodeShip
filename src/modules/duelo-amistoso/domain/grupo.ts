import type { EfectoDuelo } from "@modules/magia/domain/efectos";
import { ACCIONES, DueloAmistoso, REGLAS, type Accion, type AtaqueDef, type CriaturaDuelo, type Defensa, type EstadoDuelo, type Evento, type Lado, type Reserva, type Resolucion, type Resultado } from "./duelo";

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
      // T31: lo de los hechizos que duran, el del que más tiene.
      magia: {
        presagio: Math.max(...es.map((e) => e.magia.presagio)),
        escudo: Math.max(...es.map((e) => e.magia.escudo)),
        esquiva: Math.max(...es.map((e) => e.magia.esquiva)),
        manos: Math.max(...es.map((e) => e.magia.manos)),
      },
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

  /**
   * T31: un hechizo en el duelo con el grupo. El presagio, el escudo, Seis manos (T48) y el esquivar los siguientes valen contra todos;
   * esquivar con un ataque en el aire aparta el que llega antes (y lo que llega con él); el aliento llena la energía
   * compartida (una vez); la calma, el vínculo y la descarga van a uno: el elegido o el que más lo necesita.
   */
  hechizo(ef: EfectoDuelo, objetivo?: number, nombre?: string): Resolucion {
    if (this.resultado) return { como: "ahora-no", dano: 0 };
    const vivos = this.miembros.filter((m) => !m.resultado);
    let r: Resolucion | undefined;
    let ultimo: Resolucion | undefined;
    if (ef === "presagio" || ef === "escudo" || ef === "manos") for (const m of vivos) r = m.hechizo(ef, nombre);
    else if (ef === "esquiva") {
      const ats = this.ataques;
      if (!ats.length) for (const m of vivos) r = m.hechizo(ef, nombre);
      else {
        const first = ats[0]!;
        const juntos = first.def.coordinado ? ats.filter((x) => x.def === first.def && x.queda - first.queda <= JUNTOS + 1e-9) : [first];
        for (const x of juntos) r ??= this.miembros[x.k]!.hechizo(ef, nombre);
        for (const x of juntos.slice(1)) this.miembros[x.k]!.hechizo(ef, nombre);
        ultimo = this.miembros[first.k]!.ultimo;
      }
    } else {
      const k = objetivo !== undefined && this.miembros[objetivo] && !this.miembros[objetivo]!.resultado ? objetivo : ef === "aliento" ? vivos.length ? this.miembros.indexOf(vivos[0]!) : undefined : this.quienNecesita();
      if (k === undefined) return { como: "ahora-no", dano: 0 };
      if (ef !== "aliento") this.foco = k;
      r = this.miembros[k]!.hechizo(ef, nombre);
    }
    this.ultimo = ultimo ?? r;
    this.cierra();
    return r ?? { como: "ahora-no", dano: 0 };
  }

  /** El que más necesita un hechizo amable (aunque tenga un ataque en el aire): el más frustrado si pasa de `HARTO`; si no, el menos vinculado. */
  private quienNecesita(): number | undefined {
    const vivos = this.miembros.map((m, k) => ({ e: m.estado, k, m })).filter((x) => !x.m.resultado);
    if (!vivos.length) return undefined;
    const harto = vivos.filter((x) => x.e.frustracion > HARTO).sort((a, b) => b.e.frustracion - a.e.frustracion || a.k - b.k)[0];
    return (harto ?? [...vivos].sort((a, b) => a.e.satisfaccion - b.e.satisfaccion || a.k - b.k)[0])!.k;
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

/**
 * En un grupo, cada miembro lleva esta parte de la tensión del individuo, golpea con esta parte de su fuerza (tu energía
 * es una para todos) y ataca `n / CADENCIA` veces más despacio (nuestro: que un grupo dure de uno a tres minutos).
 */
export const REPARTO = 0.65;
export const FUERZA_GRUPO = 0.4;
export const CADENCIA = 1.8;

/**
 * El duelo con `n` de una criatura: uno, como es; varios, cada uno con parte de su tensión, más despacio y con los lados
 * al revés uno de cada dos (vienen por los dos lados).
 */
export function grupoDe(id: string, nombre: string, c: CriaturaDuelo, n: number): GrupoDuelo {
  const k = Math.max(1, Math.round(n));
  if (k === 1) return { id, nombre, miembros: [c] };
  const espejo = (l: Lado): Lado => (l === "izquierda" ? "derecha" : l === "derecha" ? "izquierda" : l);
  const miembro = (i: number): CriaturaDuelo => ({
    ...c,
    id: `${c.id}-${i + 1}`,
    nombre: `${c.nombre} ${i + 1}`,
    tension: Math.round(c.tension * REPARTO * 100) / 100,
    ritmo: Math.round(((c.ritmo * k) / CADENCIA) * 100) / 100,
    ataques: c.ataques.map((a) => ({ ...a, fuerza: Math.round(a.fuerza * FUERZA_GRUPO * 1000) / 1000, ...(i % 2 ? { lado: espejo(a.lado) } : {}) })),
  });
  return { id, nombre, miembros: Array.from({ length: k }, (_, i) => miembro(i)) };
}

/** El vínculo tras un duelo: vinculado, entero; cansado, algo más; frustrado, algo menos; agotándote, igual. */
export function trasDuelo(r: Resultado, vinculo: number): number {
  if (r === "vinculada") return 1;
  if (r === "cansada") return Math.min(1, vinculo + 0.2);
  if (r === "frustrada") return Math.max(0, vinculo - 0.15);
  return vinculo;
}
