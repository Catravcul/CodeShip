/**
 * EL DINERO DEL SANTUARIO (Berón 2027-01-01: «ofrecen alojamiento, comida y mas, son visitadas por la gente del exterior y
 * con eso ganan dinero, con el dinero pueden pagar mano de obra exterior… se gasta cuando se piden construcciones sin que
 * haya trabajadores o recursos… incluso se pueden pagar los puestos de trabajo»; docs/design/macrocosmos.md §3.1).
 * The numbers, ours.
 */

/** An hour of the match (s). */
export const HORA_S = 7.5;

export interface Servicio {
  readonly que: "alojamiento" | "comida" | "entrenamiento" | "ciencias";
  readonly icono: string;
  /** Who comes for it. */
  readonly vienen: string;
  /** Visitors it takes at its first step, and what each pays an hour. */
  readonly plazas: number;
  readonly tarifa: number;
}
/** What each building offers those from outside. */
export const SERVICIOS: Readonly<Record<string, Servicio>> = {
  residencias: { que: "alojamiento", icono: "🛏️", vienen: "de vacaciones", plazas: 6, tarifa: 1 },
  principal: { que: "comida", icono: "🍽️", vienen: "a comer al restaurante", plazas: 6, tarifa: 0.6 },
  convivencia: { que: "comida", icono: "🍽️", vienen: "a comer al restaurante", plazas: 6, tarifa: 0.6 },
  gimnasio: { que: "entrenamiento", icono: "🧘", vienen: "a entrenar", plazas: 4, tarifa: 1.5 },
  biblioteca: { que: "ciencias", icono: "🔬", vienen: "a hacer trabajos científicos", plazas: 4, tarifa: 2 },
};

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
