import { dentroDelTope, empujeBorde, mecerBorde, nivelBorde, type LimiteNatural, type NivelBorde, type V3 } from "../domain/limite-escalonado";

/**
 * LA PROTECCIÓN DE UN SANTUARIO, EN VIVO (O7b; Berón 2026-12-16: «van en escalada de modo que alguien que se acerque va
 * sintiendo el movimiento y evita acercarse más»): lo común a todas las escenas que la tienen (el fondo del 2, el hielo
 * y la sabana del 1, el reino y la isla del 3). Cada paso: la corriente (o el viento) que la empuja, lo que la mece (que
 * sube y baja despacio, sin sacudidas) y, al entrar en cada nivel de la escalada, el mensaje de la esquina, una vez (al
 * volver a la calma se olvida: si vuelve, se le dice otra vez). Puro.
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
  /** El mensaje de la esquina, solo al entrar en un nivel más alto que el ya dicho. */
  readonly aviso?: string;
}

/** Lo deprisa que la mecida sigue a la del sitio (1/s). */
const SIGUE = 1.5;

export class ProteccionViva {
  /** Lo que la mece ahora (0–1). */
  mece = 0;
  private dicho: NivelBorde = 0;

  constructor(
    readonly limite: LimiteNatural,
    readonly textos: TextosProteccion,
  ) {}

  paso(dt: number, p: V3): PasoProteccion {
    const L = this.limite;
    const objetivo = mecerBorde(L, p.x, p.y, p.z);
    this.mece += (objetivo - this.mece) * Math.min(1, Math.max(0, dt) * SIGUE);
    const nivel = nivelBorde(L, p.x, p.y, p.z);
    let aviso: string | undefined;
    if (nivel > this.dicho) {
      const arriba = p.y > L.techoCalma && !!this.textos.arriba;
      aviso = (arriba ? this.textos.arriba! : this.textos.lado)[nivel as 1 | 2 | 3];
    }
    if (nivel === 0 || nivel > this.dicho) this.dicho = nivel;
    return { empuje: empujeBorde(L, p.x, p.y, p.z), mece: this.mece, nivel, ...(aviso ? { aviso } : {}) };
  }

  /** Un punto llevado `dt` s por la corriente de ahí, y nunca más allá del tope. */
  empujar(p: V3, dt: number): V3 {
    const e = empujeBorde(this.limite, p.x, p.y, p.z);
    return dentroDelTope(this.limite, p.x + e.x * dt, p.y + e.y * dt, p.z + e.z * dt);
  }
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
