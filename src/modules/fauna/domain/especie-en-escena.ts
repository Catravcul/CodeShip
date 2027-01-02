/** A kind of animal of an escenario, as its scene places it (src/fauna-propia.ts). */
/** `fondo`: nada pegado al fondo; `agua`: entre dos aguas; `suelo`: anda por tierra; `orilla`: anda por el barro, dentro y fuera del agua; `aire`: vuela. */
export type MedioAnimal = "fondo" | "agua" | "suelo" | "orilla" | "aire";

export interface EspecieEnEscena {
  readonly id: string;
  readonly nombre: string;
  /** «Una libélula»: for the sentences about it. */
  readonly femenino?: true;
  readonly medio: MedioAnimal;
  /** A cuántos se ven juntos, y su paso (m/s, a su tamaño en la escena). */
  readonly grupo: number;
  readonly paso: number;
  /** Dónde está cada grupo (m) y en cuánto alrededor se mueve. */
  readonly sitios: readonly { readonly x: number; readonly z: number; readonly r: number }[];
  /** Desde cuándo se dibuja, m: un escarabajo a diez metros no se ve. */
  readonly verM: number;
  readonly hogar: { readonly nombre: string; readonly desc: string; readonly manada: string; readonly porque: string; readonly seguridad: string };
  readonly fuente: string;
}
