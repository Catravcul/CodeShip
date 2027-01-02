import { buildTowers, type TowersLayout } from "@modules/sanctuary-one/data/layout";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import type { TowerSpec } from "@modules/sanctuary-one/data/site";
import type { Floor, Solid } from "../domain/walk";
import { caudalPara, chorroMs, horasDeReserva, kWhPorM3, peltonKW } from "../domain/hidraulica";
import { CAPA_ISLA } from "./reino-nubes";
import { DEMANDA_S3_KW, N_MOLINOS, N_MOLINOS_ENERGIA, POTENCIA_MOLINO_KW } from "./molinos-arbol";
import { fact } from "./sources";

/**
 * LA HIDRÁULICA DEL 3 (T92, D117; docs/design/molinos-arbol.md §Hidráulica). Berón 2026-12-12: «el agua cae desde el
 * reino y en la isla una estructura la recoge (y mueve sus turbinas)». Real as STORAGE: what the molinos have over
 * (2 × 26 MW for a demand of ~1 MW) lifts water; when the wind is short, it comes down and Pelton wheels turn it back
 * into power, as at Bieudron (Grande Dixence), the highest head in use. FICCIÓN: where the water is up there (the
 * molinos' trunks of water, Cold Sanctuary's magic: lifted along them with the surplus) and that it falls from the
 * clouds as one column (a real fall of over ~1 km turns into mist, as the Angel Falls' 979 m do) into the catch basin.
 */
const SRC = {
  bieudron: "Wikipedia, «Bieudron Hydroelectric Power Station»: 3 Pelton de 423 MW, 25 m³/s cada una a 1 869 m de salto neto, 5 chorros de 191,5 m/s; récord de salto y de potencia de una Pelton: https://en.wikipedia.org/wiki/Bieudron_Hydroelectric_Power_Station",
  grandeDixence: "Grande Dixence SA, «Bieudron»: salto bruto de 1 883 m entre el lago de Dix y el Ródano: https://grande-dixence.ch/en/the-complex/production-plants/bieudron-102",
  angel: "Salto Ángel (Venezuela), 979 m: la mayor caída libre de agua; el agua llega abajo como niebla",
};

export const PELTON = {
  saltoBrutoM: fact(1883, "real", SRC.grandeDixence),
  saltoNetoM: fact(1869, "real", SRC.bieudron),
  eta: fact(0.9, "real", SRC.bieudron, "~0,92 en Bieudron (423 MW con 25 m³/s a 1 869 m); 0,9, redondeado"),
  /** One Pelton per molino, sized to it: the storage can stand in for all the wind (nuestro). */
  unidades: fact(N_MOLINOS_ENERGIA, "licencia", "nuestro: una por cada molino de la cuenta de energía (los que pide la demanda + 1; D139: los demás molinos están por sus pisos)"),
  chorros: fact(5, "real", SRC.bieudron),
} as const;

/** Each Pelton's power, kW (a molino's), its flow, m³/s, and the plant's. */
export const KW_PELTON = POTENCIA_MOLINO_KW;
export const CAUDAL_PELTON = caudalPara(KW_PELTON, PELTON.saltoNetoM.value, PELTON.eta.value);
export const CAUDAL_TOTAL = CAUDAL_PELTON * PELTON.unidades.value;
export const KW_CENTRAL = peltonKW(CAUDAL_TOTAL, PELTON.saltoNetoM.value, PELTON.eta.value);
/** The jets' speed, m/s (Bieudron's: 191,5). */
export const CHORRO_PELTON_MS = chorroMs(PELTON.saltoNetoM.value);

/**
 * The store up there (FICCIÓN: the molinos' columns of water, 40 km each): their water at the plant's head, as hours of
 * the 3's demand. Real is only the count: 1 m³ at 1 869 m gives 4,6 kWh.
 */
export const VOLUMEN_TRONCOS_M3 = (2 * TRUNK_HALF) ** 2 * 40000 * N_MOLINOS;
export const HORAS_DE_RESERVA = horasDeReserva(VOLUMEN_TRONCOS_M3, PELTON.saltoNetoM.value, PELTON.eta.value, DEMANDA_S3_KW.value);
/** Lifting 1 m³ to the kingdom (40 km) costs this, kWh; coming down free from it gives back only the basin's head (the rest is lost in the air). */
export const KWH_SUBIR_M3 = kWhPorM3(40000, 1);
export const KWH_BAJAR_M3 = kWhPorM3(PELTON.saltoNetoM.value, PELTON.eta.value);

/**
 * Where it is and how it shows on the island (nuestro): south-west of the island, in the sea. The heights are the
 * mountain's 1:9 (CAPA_ISLA): the catch basin at 1 883 m real is at 209 m of the scene. The fall comes out of the
 * clouds' base and goes into the basin; the penstock goes down the tower to the powerhouse on its platform at sea.
 */
export const HIDRAULICA = {
  x: 900,
  z: -820,
  /** The catch basin on top of its tower: its rim's height and radius (scene m). */
  vasoY: Math.round(PELTON.saltoBrutoM.value / CAPA_ISLA.escala),
  vasoR: 34,
  /** The tower's half side (a tree-building's trunk: the same water and wooden frame, nuestro). */
  torreHalf: 14,
  /** The fall: from the clouds' base to the basin, its radius (scene m). */
  caidaDesde: CAPA_ISLA.base,
  caidaR: 7,
  /** The powerhouse on its platform, beside the tower (scene m), with its Peltons in a row. */
  casa: { dx: 70, dz: 0, largo: 60, ancho: 28, alto: 18, plataforma: 0.5 },
  /** The penstock's diameter, m (nuestro: with ~3 m³/s the water goes at ~1,2 m/s in it). */
  tuberiaD: 1.8,
} as const;

/**
 * The catch tower, a tree-building's trunk (sanctuary 1's code, as the molinos: its water, acrylic, wooden frame, base on
 * the sea and its door), up to the basin; the basin's rim and the powerhouse's platform, walked on. Island only.
 */
export function buildHidraulica(k: number): { readonly torre: TowersLayout; readonly suelos: readonly Floor[]; readonly solidos: readonly Solid[] } {
  const H = HIDRAULICA;
  const spec: TowerSpec = { id: "hidraulica", building: "Torre de recogida", x: H.x, z: H.z, size: { x: 40, z: 40 }, quarter: 0, firstY: H.vasoY - 22, tipGap: 4, tip: "Frutales en maceta", source: `${SRC.bieudron}; Cold Sanctuary, TreeSpec.cs`, floors: [] };
  const torre = buildTowers([spec], k, undefined, { carpets: false, woodGrid: 8, trunkTo: () => H.vasoY, placer: { noBranches: true } });
  const R = H.vasoR;
  const w = 6;
  const y = H.vasoY;
  const borde = [
    { x0: H.x - R, x1: H.x + R, z0: H.z + R - w, z1: H.z + R },
    { x0: H.x - R, x1: H.x + R, z0: H.z - R, z1: H.z - R + w },
    { x0: H.x - R, x1: H.x - R + w, z0: H.z - R + w, z1: H.z + R - w },
    { x0: H.x + R - w, x1: H.x + R, z0: H.z - R + w, z1: H.z + R - w },
  ];
  const c = H.casa;
  const cx = H.x + c.dx;
  const plataforma = { x0: cx - c.largo / 2 - 8, x1: cx + c.largo / 2 + 8, z0: H.z + c.dz - c.ancho / 2 - 8, z1: H.z + c.dz + c.ancho / 2 + 8 };
  const suelos: Floor[] = [
    ...borde.map((q, i) => ({ id: `hidraulica:vaso-${i}`, ...q, y, area: "hidraulica:vaso" })),
    { id: "hidraulica:casa", ...plataforma, y: c.plataforma, area: "hidraulica:casa" },
    { id: "hidraulica:tejado", x0: cx - c.largo / 2, x1: cx + c.largo / 2, z0: H.z - c.ancho / 2, z1: H.z + c.ancho / 2, y: c.plataforma + c.alto, area: "hidraulica:casa" },
  ];
  // The basin's wall (1,5 m over its rim) and the powerhouse's back wall stand in the way.
  const solidos: Solid[] = borde.map((q) => ({ ...q, y0: y - 3, y1: y }));
  return { torre, suelos, solidos };
}
