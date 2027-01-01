/**
 * LAS HORAS DE LA JORNADA EN LA GUERRA (Berón 2027-01-01: «he pensado en que se base en horas, de modo que siempre sabemos
 * cuánto ha trabajado y cuánto ha descansado… no se descansa hasta trabajar las horas acordadas»; docs/design/macrocosmos.md
 * §7.16). Work, study and free time, each one starting at their own hour, so that no hour finds the sanctuary without
 * people at work. Rules in domain/horario.ts. Our numbers; whatever goes by the hour (an outsider's pay) goes by `horaS`.
 */
export const HORARIO = {
  /** What an hour lasts in a war (s), and the hours of a day: three minutes. */
  horaS: 7.5,
  diaH: 24,
  /** The agreed day: these hours at work and then at their studies; done, these of free time, and both counts start again. */
  trabajoH: 12,
  estudioH: 2,
  libreH: 10,
  /** Whoever has done their hours waits for their relief no longer than this. */
  esperaH: 1,
  /** The people of a building for each of its posts: one at work and their relief. */
  turnos: 2,
  /** Of their energy, what a day at work inside takes, with how little one leaves the post to rest, and with how much one goes in. */
  cansa: 0.35,
  sale: 0.15,
  entra: 0.3,
  /** A building under attack stops everyone's hours until this long without another; then half rest for a day, and the other half the next. */
  calmaH: 4,
  /** A sanctuary's people look at the posts to take every so long (s). */
  miraS: 1,
  /** With rivals this near (m) and the building worn, nobody goes in; the rival's people come out to defend it. */
  asedioM: 40,
} as const;
