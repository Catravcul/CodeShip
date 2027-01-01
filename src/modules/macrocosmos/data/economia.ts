/**
 * EL DINERO DEL SANTUARIO (Berón 2027-01-01: «ofrecen alojamiento, comida y mas, son visitadas por la gente del exterior y
 * con eso ganan dinero, con el dinero pueden pagar mano de obra exterior… se gasta cuando se piden construcciones sin que
 * haya trabajadores o recursos… incluso se pueden pagar los puestos de trabajo»; docs/design/macrocosmos.md §3.1).
 * The numbers, ours.
 */

export interface Servicio {
  readonly que: "alojamiento" | "comida" | "entrenamiento" | "ciencias" | "salud";
  readonly icono: string;
  /** Who comes for it. */
  readonly vienen: string;
  /** Visitors it takes at its first step, and what each pays an hour. */
  readonly plazas: number;
  readonly tarifa: number;
}
/** What each building offers those from outside. */
export const SERVICIOS: Readonly<Record<string, Servicio>> = {
  // (Six in its rooms and four who come for the day, to its square.)
  residencias: { que: "alojamiento", icono: "🛏️", vienen: "a dormir y a la plaza", plazas: 10, tarifa: 1 },
  principal: { que: "comida", icono: "🍽️", vienen: "a comer al restaurante", plazas: 6, tarifa: 0.6 },
  convivencia: { que: "comida", icono: "🍽️", vienen: "de todas las especies, a comer y a los campeonatos", plazas: 6, tarifa: 0.6 },
  gimnasio: { que: "entrenamiento", icono: "🧘", vienen: "a entrenar", plazas: 4, tarifa: 1.5 },
  biblioteca: { que: "ciencias", icono: "🔬", vienen: "a hacer trabajos científicos", plazas: 4, tarifa: 2 },
  // (They pay nothing at the door: the insurance covers them, `SEGURO`.)
  hospital: { que: "salud", icono: "🏥", vienen: "turistas y animales, a curarse", plazas: 6, tarifa: 0 },
};

/**
 * THE HOSPITAL (Berón 2027-01-01: «los residentes normalmente son tan fuertes que el hospital sirve más para los turistas y
 * animales del santuario, consigue dinero por el seguro de vida que ofrece»; macrocosmos.md §5.0c): while someone attends
 * it, every visitor of the sanctuary, its patients too, pays the insurance, so much an hour; and the animals of the
 * sanctuary's own land that lie resting from a duel get up so many times sooner. The numbers, ours.
 */
export const HOSPITAL = { edificio: "hospital", seguro: 0.3, animales: 2 } as const;

/**
 * THE RESIDENCIAS' SQUARE (Berón 2027-01-01: «las residencias reúnen a residentes y turistas por igual, tienen las
 * habitaciones y una plaza para fiestas, juegos, tiendas, parque, piscina, ferias y demás, por ello no solo incrementan la
 * posibilidad de tener personas si no también la de recibir turistas»; macrocosmos.md §3.1): each one attended, besides its
 * own visitors, brings so many more to every other building that takes them (its tourists go about the sanctuary), more as
 * it is enlarged. Of its own, the share that sleeps there eats of the larder; the rest, here for the day, at the stalls of its
 * fairs. The numbers, ours.
 */
export const PLAZA = { edificio: "residencias", turistas: 1, duermen: 0.6 } as const;

export const ECONOMIA = {
  inicio: 100,
  /** One more visitor in each building every so many hours; none while the sanctuary was struck less than this long ago (s): they are taken somewhere safe. */
  llegaH: 1,
  calmaS: 15,
  /** What one unit of any resource costs outside. */
  recurso: 1.5,
  /** An outsider's wage for an hour at a post. They count as one of the first level. */
  salarioH: 5,
  /** The crew that raises a building nobody is free for: so many hands, each at that wage. */
  cuadrilla: 3,
} as const;
