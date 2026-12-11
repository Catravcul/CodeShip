/**
 * EL ÁREA DE DIÁLOGO DE LAS CINEMÁTICAS (T74; Berón 2026-12-11: «cuando se generan las animaciones que no son MP4 se
 * debe mostrar en la parte baja un área de diálogo junto a una ventana que muestra la cara del personaje… la imagen iría
 * a la izquierda y a la derecha se podría escribir lo que dice o piensa… la narradora es la magnate»; modelo de
 * Warcraft III). Lo puro: qué línea va a cada segundo, cuántas letras se ven, y cómo se mueven la boca y los párpados
 * del retrato. Docs: docs/design/cinematicas.md «Diálogo».
 */
export type Expresion = "neutra" | "sonrisa" | "sorpresa" | "pensativa";
/** Quién habla: la jugadora (Doménica) o la Magnate (la narradora), u otro personaje por su nombre. */
export interface LineaDialogo {
  readonly quien: string;
  /** Lo que dice; entre paréntesis, lo que piensa (se ve en cursiva y la boca no se mueve). */
  readonly texto: string;
  /** Cuándo empieza, s desde el principio de la cinemática. */
  readonly en: number;
  readonly expresion?: Expresion;
}

/** Letras por segundo al escribirse (un ritmo de lectura cómodo en el móvil). */
export const LETRAS_S = 32;

export interface EstadoDialogo {
  readonly linea: LineaDialogo;
  readonly i: number;
  /** Letras ya escritas. */
  readonly letras: number;
  /** Habla (se escribe y no es un pensamiento). */
  readonly hablando: boolean;
  readonly piensa: boolean;
}

/** La línea del segundo `t` (la última que empezó) y cuánto de ella se ve. */
export function dialogoEn(lineas: readonly LineaDialogo[], t: number): EstadoDialogo | undefined {
  let i = -1;
  lineas.forEach((l, j) => {
    if (l.en <= t) i = j;
  });
  if (i < 0) return undefined;
  const linea = lineas[i]!;
  const piensa = /^\(.*\)$/s.test(linea.texto.trim());
  const letras = Math.min(linea.texto.length, Math.floor((t - linea.en) * LETRAS_S));
  return { linea, i, letras, hablando: !piensa && letras < linea.texto.length, piensa };
}

/** Cuánto abre la boca (0–1) hablando: sílabas de ~0,16 s con su variación; cerrada si no habla. */
export function bocaEn(t: number, hablando: boolean): number {
  if (!hablando) return 0;
  const s = Math.sin(t * Math.PI * 6.2) * 0.5 + 0.5;
  const v = Math.sin(t * 2.3 + 1.1) * 0.25 + 0.75;
  return Math.max(0, Math.min(1, s * v));
}

/** Cuánto cierra los párpados (0 abiertos, 1 cerrados): un parpadeo de 0,15 s cada ~3,7 s; la pensativa, a medias. */
export function parpadoEn(t: number, e: Expresion = "neutra"): number {
  const base = e === "pensativa" ? 0.4 : e === "sorpresa" ? 0 : 0.08;
  const f = t % 3.7;
  return f < 0.15 ? 1 : base;
}
