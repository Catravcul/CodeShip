import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";
import { TRATOS_S1 } from "@modules/sanctuary-one/data/tratos-humano";

/**
 * CÓMO TRATA A UNA PERSONA CADA ANIMAL DEL POLO (K4; fauna/domain/ataque-humano.ts; reglas.md §1.8). Son los mismos
 * animales del Ártico del 1, así que usan sus mismos tratos (`sanctuary-one/data/tratos-humano.ts`, nunca copias): el
 * oso polar acecha y ataca de verdad (Wilder 2017: el oso que más toma a la gente por presa), la morsa embiste si la
 * molestan en el agua, la ballena defiende a su cría; los demás huyen o la toleran. Solo la beluga es nueva aquí.
 */
export const TRATOS_POLO: Readonly<Record<string, TratoHumano>> = {
  "oso-polar": TRATOS_S1.Bear!,
  morsa: TRATOS_S1.Walrus!,
  ballena: TRATOS_S1.Whale!,
  orca: TRATOS_S1.Orca!,
  "foca-anillada": TRATOS_S1.RingedSeal!,
  arao: TRATOS_S1.Murre!,
  "gaviota-marfil": TRATOS_S1.IvoryGull!,
  "zorro-artico": TRATOS_S1.ArcticFox!,
  reno: TRATOS_S1.Reindeer!,
  beluga: {
    sinMotivo: "tolera",
    motivos: [],
    medios: ["agua"],
    avisoM: 30,
    ataqueM: 1,
    avisoS: 5,
    cargaMs: 6,
    faroles: 0,
    aviso: "",
    ataque: "",
    dano: { kind: "contusion", severidad: 0 },
    juego: "nada a tu alrededor girando la cabeza (su cuello se mueve) y te silba y chasquea",
    carino: "se queda a tu lado y te mira con la frente (el melón) cambiando de forma",
    fuente:
      "Wikipedia, https://en.wikipedia.org/wiki/Beluga_whale (muy vocal y curiosa, se acerca a barcos y buceadores; no se conocen ataques de belugas libres a personas); Lydersen et al. 2001, Polar Research 20: 113 (Svalbard)",
    reality: "real",
  },
};
