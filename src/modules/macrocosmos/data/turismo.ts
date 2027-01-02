/**
 * LA TERMINAL DE VUELO Y LOS VEHÍCULOS DE LOS TURISTAS (Berón 2027-01-02: «se ha documentado más sobre los turistas, agregando
 * el edificio11 y vehículos»; sus documentos, cast-love: «11-Terminal-de-vuelo», «Roster-base-11-edificios»;
 * docs/design/macrocosmos.md §3.3). The terminal stands from the start by the main building and is no core. Whoever comes
 * from outside comes through it: tourists, hired hands (counted apart) and what is bought. Tourists are looked over there
 * before going in; the Residencias' bus takes them to where they are going, and the hospital's ambulance, to the hospital.
 * His documents leave every number and the kind of craft open: these are ours, provisional.
 */
export const TERMINAL = {
  edificio: "terminal",
  /** A flight every so many hours, with so many seats at its first step (more as it is enlarged, `rinde`). */
  vuelo: { cadaH: 2, plazas: 16 },
  /** Coming down, on the ground (they get off as it touches it) and going up again (s). */
  bajaS: 4,
  tierraS: 3,
  subeS: 4,
  /** How long they are looked over before going in (hours). */
  revisionH: 0.5,
} as const;

export type TipoVehiculo = "bus" | "ambulancia" | "bomberos";
export interface VehiculoDef {
  readonly nombre: string;
  /** The building it belongs to: each one of its base that stands has one. */
  readonly de: string;
  readonly plazas: number;
  readonly pasoMs: number;
}
export const VEHICULOS: Readonly<Record<TipoVehiculo, VehiculoDef>> = {
  bus: { nombre: "Transporte público", de: "residencias", plazas: 16, pasoMs: 17 },
  ambulancia: { nombre: "Ambulancia", de: "hospital", plazas: 4, pasoMs: 21 },
  // His documents (the clouds' «Propuesta de protección y respuesta a emergencias»): kept at the water building, by its reserves. It takes no tourists.
  bomberos: { nombre: "Camión de bomberos", de: "depuradora", plazas: 0, pasoMs: 21 },
};
/**
 * A building worn below that share of its solidity burns; left in peace, the fire engine puts it out: it gives it back so much
 * solidity a second (more as it is enlarged or hardened), for nothing, up to there. The rest is for hands. Ours, provisional: his documents leave it open.
 */
export const INCENDIO = { bajo: 0.5, apagaS: 25 } as const;
/** How long one stands at each stop (s), and how many stops a bus makes at most in one round. */
export const PARADA = { s: 1.2, maximo: 4 } as const;
/** The avenue the vehicles go round the base by, between its two rings of plots (m from the main building): one lane each way. */
export const AVENIDA = { ida: 50.7, vuelta: 45.2 } as const;
