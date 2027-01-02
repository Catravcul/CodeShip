import { dentroDeLaBarrera, empujeBarrera, lanzamiento, mecerBarrera, nivelBarrera, type BarreraEsferica, type NivelBarrera } from "../domain/barrera-esferica";
import type { V3 } from "../domain/limite-escalonado";
import type { TextosProteccion } from "./proteccion-viva";

/**
 * LA BARRERA ESFÉRICA EN VIVO (O13): como `ProteccionViva` (la mecida suavizada y el mensaje de la esquina al entrar en
 * cada zona, una vez hasta volver a la calma), más **el lanzamiento**: al llegar a la capa de fuera sale despedida hacia
 * dentro a `lanzaMs` y el agua la frena en unos segundos (`FRENO_S`), así que vuela de vuelta un buen trecho (Berón:
 * «llegar a un punto en que la corriente es tan fuerte que me manda a volar a gran velocidad»). Puro.
 */
export interface PasoBarrera {
  /** Lo que la lleva ahí (m/s): la corriente y, si la lanzaron, el lanzamiento que aún dura. */
  readonly empuje: V3;
  readonly mece: number;
  readonly nivel: NivelBarrera;
  /** Si en este paso salió lanzada. */
  readonly lanzada: boolean;
  /** El mensaje de la esquina, solo al entrar en una zona más alta que la ya dicha. */
  readonly aviso?: string;
}

/** Lo que tarda el agua en frenar el lanzamiento a 1/e (s; nuestro). */
export const FRENO_S = 4;
/** Lo deprisa que la mecida sigue a la del sitio (1/s). */
const SIGUE = 1.5;

export class BarreraViva {
  /** El reloj de las masas de agua (s). */
  t = 0;
  mece = 0;
  private dicho: NivelBarrera = 0;
  private lanzado: V3 = { x: 0, y: 0, z: 0 };

  constructor(
    readonly barrera: BarreraEsferica,
    readonly textos?: TextosProteccion,
  ) {}

  paso(dt: number, p: V3): PasoBarrera {
    const B = this.barrera;
    const h = Math.max(0, dt);
    this.t += h;
    this.mece += (mecerBarrera(B, p) - this.mece) * Math.min(1, h * SIGUE);
    const f = Math.exp(-h / FRENO_S);
    this.lanzado = { x: this.lanzado.x * f, y: this.lanzado.y * f, z: this.lanzado.z * f };
    // A new fling only once the last one has mostly died out (no re-launch every frame while she is in the shell).
    const l = lanzamiento(B, p, this.t);
    const lanzada = !!l && Math.hypot(this.lanzado.x, this.lanzado.y, this.lanzado.z) < 0.5 * B.lanzaMs;
    if (lanzada) this.lanzado = l!;
    const nivel = nivelBarrera(B, p);
    let aviso: string | undefined;
    if (nivel > this.dicho) aviso = this.textos?.lado[nivel as 1 | 2 | 3];
    if (nivel === 0 || nivel > this.dicho) this.dicho = nivel;
    const c = empujeBarrera(B, p, this.t);
    const empuje = { x: c.x + this.lanzado.x, y: c.y + this.lanzado.y, z: c.z + this.lanzado.z };
    return { empuje, mece: this.mece, nivel, lanzada, ...(aviso ? { aviso } : {}) };
  }

  /** Un punto llevado `dt` s por `empuje` (el del último paso) y nunca más allá de la capa de fuera. */
  llevar(p: V3, empuje: V3, dt: number): V3 {
    return dentroDeLaBarrera(this.barrera, { x: p.x + empuje.x * dt, y: p.y + empuje.y * dt, z: p.z + empuje.z * dt });
  }
}
