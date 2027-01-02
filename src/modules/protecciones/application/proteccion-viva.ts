import { dentroDelTope, empujeBorde, mecerBorde, nivelBorde, radial, type LimiteNatural, type NivelBorde, type V3 } from "../domain/limite-escalonado";
import { conRacha, tapaTormenta } from "../domain/tormenta-borde";

/**
 * LA PROTECCIÓN DE UN SANTUARIO, EN VIVO (O7b; Berón 2026-12-16: «van en escalada de modo que alguien que se acerque va
 * sintiendo el movimiento y evita acercarse más»): lo común a todas las escenas que la tienen (el fondo del 2, el hielo
 * y la sabana del 1, el reino y la isla del 3). Cada paso: la corriente (o el viento) que la empuja, lo que la mece (que
 * sube y baja despacio, sin sacudidas) y, al entrar en cada nivel de la escalada, el mensaje de la esquina, una vez (al
 * volver a la calma se olvida: si vuelve, se le dice otra vez). Puro.
 *
 * O17 (Berón 2026-12-16 21:41: «mientras más cerca del límite más fuerte el empuje… nunca pueda llegar a los límites»):
 * el empuje crece sin tope (`limite-escalonado.ts` `B_TOPE`) y le dan rachas que lo tuercen (`conRacha`, menos de 90°:
 * siempre hacia dentro); y lo que tapa la tormenta del filtro de cámara (`tapa`, que entra y se va suave).
 */
export type TextosEscalada = Readonly<Record<1 | 2 | 3, string>>;
export interface TextosProteccion {
  /** De lado (el anillo). */
  readonly lado: TextosEscalada;
  /** Arriba (el techo), si lo tiene y dice otra cosa. */
  readonly arriba?: TextosEscalada;
}

export interface PasoProteccion {
  /** Lo que la empuja ahí (m/s). */
  readonly empuje: V3;
  /** Lo que la mece ahora (0–1, suavizado). */
  readonly mece: number;
  readonly nivel: NivelBorde;
  /** O17: lo que tapa la tormenta ahora (0–1, suavizado: entra y se va sin cortes). */
  readonly tapa: number;
  /** El mensaje de la esquina, solo al entrar en un nivel más alto que el ya dicho. */
  readonly aviso?: string;
}

/** Lo deprisa que la mecida sigue a la del sitio (1/s). */
const SIGUE = 1.5;
/** O17: lo deprisa que la tormenta de la pantalla sigue a la del sitio (1/s): al salir, se despeja en ~1 s. */
const SIGUE_TAPA = 2.5;

export class ProteccionViva {
  /** Lo que la mece ahora (0–1). */
  mece = 0;
  /** O17: lo que tapa la tormenta ahora (0–1) y el reloj de sus rachas (s). */
  tapa = 0;
  t = 0;
  private dicho: NivelBorde = 0;

  constructor(
    readonly limite: LimiteNatural,
    readonly textos: TextosProteccion,
  ) {}

  paso(dt: number, p: V3): PasoProteccion {
    const L = this.limite;
    const h = Math.max(0, dt);
    this.t += h;
    const objetivo = mecerBorde(L, p.x, p.y, p.z);
    this.mece += (objetivo - this.mece) * Math.min(1, h * SIGUE);
    this.tapa += (tapaTormenta(L, p.x, p.z) - this.tapa) * Math.min(1, h * SIGUE_TAPA);
    if (this.tapa < 1e-3 && tapaTormenta(L, p.x, p.z) === 0) this.tapa = 0;
    const nivel = nivelBorde(L, p.x, p.y, p.z);
    let aviso: string | undefined;
    if (nivel > this.dicho) {
      const arriba = p.y > L.techoCalma && !!this.textos.arriba;
      aviso = (arriba ? this.textos.arriba! : this.textos.lado)[nivel as 1 | 2 | 3];
    }
    if (nivel === 0 || nivel > this.dicho) this.dicho = nivel;
    return { empuje: conRacha(empujeBorde(L, p.x, p.y, p.z), this.t), mece: this.mece, nivel, tapa: this.tapa, ...(aviso ? { aviso } : {}) };
  }

  /**
   * Un punto llevado `dt` s por la corriente de ahí (con la racha de ahora), y nunca más allá del tope. O17: de lado, en
   * un fotograma, como mucho lo que ha entrado (un fotograma largo no la lanza al otro lado del santuario).
   */
  empujar(p: V3, dt: number): V3 {
    const L = this.limite;
    const e = conRacha(empujeBorde(L, p.x, p.y, p.z), this.t);
    let dx = e.x * dt;
    let dz = e.z * dt;
    const d = Math.hypot(dx, dz);
    const cabe = Math.max(0, radial(L, p.x, p.z).r - L.radioCalma);
    if (d > cabe) {
      dx *= cabe / d;
      dz *= cabe / d;
    }
    return dentroDelTope(L, p.x + dx, p.y + e.y * dt, p.z + dz);
  }
}

/**
 * El vaivén (`vaiven`) cuando lo que la mece es un terremoto: sacudidas cortas y seguidas, a golpes que van y vienen (como llegan sus
 * ondas), con poco giro para que no maree.
 */
export function temblor(mece: number, t: number): { lado: number; arriba: number; giro: number } {
  if (mece <= 0) return { lado: 0, arriba: 0, giro: 0 };
  const golpe = 0.55 + 0.45 * Math.sin(t * 1.9) * Math.sin(t * 0.7 + 1);
  const m = mece * golpe;
  return { lado: 0.22 * m * (Math.sin(t * 31) + 0.6 * Math.sin(t * 47 + 1)), arriba: 0.16 * m * Math.sin(t * 39 + 2), giro: 0.012 * m * Math.sin(t * 27) };
}

/**
 * El vaivén de la cámara (m de lado y arriba, rad de giro) con lo que la mece (`mece`, 0–1) en el segundo `t`: el del
 * fondo (O7), para todas. Cero en la calma.
 */
export function vaiven(mece: number, t: number): { lado: number; arriba: number; giro: number } {
  if (mece <= 0) return { lado: 0, arriba: 0, giro: 0 };
  const ola = Math.sin(t * 1.1) + 0.5 * Math.sin(t * 2.3 + 1);
  return { lado: 1.2 * mece * ola, arriba: 0.8 * mece * Math.sin(t * 1.7 + 0.5), giro: 0.16 * mece * Math.sin(t * 0.9) };
}
