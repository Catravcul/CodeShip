import type { Reality } from "@core/reality";

/**
 * LOS LOBOS ÁRTICOS, INVITADOS DEL POLO: Svalbard no tiene lobos (los más cercanos son los del norte de Groenlandia), pero
 * dos de los seis duelos amistosos del santuario 1 son con ellos (sanctuary-one/data/poderosos.ts: el lobo solitario y la
 * manada) y jugar hasta la manada de orcas abre el santuario 2. Al retirar el glaciar, su sitio está en la banquisa: el
 * solitario cerca de donde ella llega, la manada más adentro, lejos de los hogares de la fauna. No son fauna del estrecho:
 * no tienen hogar, ni maestro, ni entran en su censo.
 */
export interface LoboInvitado {
  readonly id: string;
  /** El solitario o uno de la manada. */
  readonly grupo: "solitario" | "manada";
  /** El centro de su vuelta y su radio, m. */
  readonly x: number;
  readonly z: number;
  readonly r: number;
}

const MANADA = { x: -480, z: 90 };
export const LOBOS_INVITADOS: readonly LoboInvitado[] = [
  { id: "lobo:solitario", grupo: "solitario", x: -390, z: 150, r: 5 },
  // Seis, la manada del duelo (poderosos.ts «lobos»), en corro.
  ...Array.from({ length: 6 }, (_, i) => ({ id: `lobo:manada:${i}`, grupo: "manada" as const, x: MANADA.x + 7 * Math.cos((i * Math.PI) / 3), z: MANADA.z + 7 * Math.sin((i * Math.PI) / 3), r: 2.5 })),
];

export const LOBOS_FUENTE = {
  texto: "Canis lupus arctos vive en el alto Ártico de Canadá y el norte y este de Groenlandia (Marquard-Petersen 2009, Arctic 62); en Svalbard no hay lobos. Aquí son invitados del santuario",
  reality: "ficción" as Reality,
};
