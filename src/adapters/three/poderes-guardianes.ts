import type * as THREE from "three";
import { PODERES, type PoderId } from "@modules/poderes/data/poderes";
import { TALLA_KRAKEN } from "@modules/aerial-sanctuary/domain/kraken";
import { LARGO_PROTECTOR } from "@modules/fauna/domain/protector";
import { LARGO_DRAGON_OASIS } from "@modules/oasis/data/dragon";
import { PoderVista, porHuesos } from "./poder-guardian";

/** The parts of each body its power runs along, from the head to the tail. */
const VOLADOR = ["craneo", "cuello", "columna-0", "columna-1", "cola-0"];
const HUESOS = {
  "dragon-sabana": ["cabeza", "cuello2", "pecho", "vientre", "cadera", "cola5", "cola10", "cola15", "cola20"],
  "dragon-hielo": [...VOLADOR, "cola-2", "cola-4", "cola-6", "cola-7"],
  dragon: [...VOLADOR, "cola-2", "cola-4", "cola-6", "cola-7"],
  quetzalcoatlus: VOLADOR,
  ichthyotitan: [...VOLADOR, "cola-2", "aleta-caudal"],
  "dragon-oasis": ["cabeza", "cuello", "vientre", "cola4", "cola8", "cola12", "cola16", "cola19", "cola22"],
} as const satisfies Partial<Record<PoderId, readonly string[]>>;
/** Between its back and the vault of its cavern. */
export const CABE_OASIS = 0.45;
/** The oasis's lives in a cavern: every other one is as long as the anaconda. */
const largoDe = (id: keyof typeof HUESOS): number => (id === "dragon-oasis" ? LARGO_DRAGON_OASIS.value : LARGO_PROTECTOR);

/** In a war it is among its people, seen from over it: smaller ghosts and fainter, so that who is under them is still seen. */
export const EN_GUERRA = { cabe: 0.5, fuerza: 0.6 } as const;
/** The power of the guardian drawn by `raiz` (its group, moved by its own round). It hangs from the same parent as `raiz`.
 * `guerra`: it is in a war, and whose power it shows there: a sanctuary may send another's body in its name. */
export const poderDeHuesos = (id: keyof typeof HUESOS, raiz: THREE.Object3D, guerra?: PoderId): PoderVista =>
  new PoderVista({ poder: PODERES[guerra ?? id], largo: largoDe(id), ...(guerra ? { cabe: EN_GUERRA.cabe, ligero: true } : id === "dragon-oasis" ? { cabe: CABE_OASIS } : {}), espina: porHuesos(raiz, HUESOS[id], id === "quetzalcoatlus" ? 5 : 0) });

/** The kraken's: it is all arms, and it lives inside the ship, so its power is measured by its mantle and its head. */
export const poderDeKraken = (k: { espina(out: THREE.Vector3[]): boolean }): PoderVista =>
  new PoderVista({ poder: PODERES.kraken, largo: 2.8 * TALLA_KRAKEN.manto.largo, orden: -8, espina: (out) => k.espina(out) });

/** (She swims among the trees: her ghosts, a little smaller, leave the sky to be seen.) */
export const poderDeAnaconda = (a: { espina(out: THREE.Vector3[]): boolean }): PoderVista =>
  new PoderVista({ poder: PODERES.anaconda, largo: LARGO_PROTECTOR, cabe: 0.7, espina: (out) => a.espina(out) });
