/**
 * The giant pig as a member of the sanctuary (T63, D67): what the octopus was in sanctuary 1 (pulpo-miembro.ts, which
 * stays for sanctuary 2), now the pig. Born in its nest in the oak wood (domain/cerdo.ts), it has a pig's life, human
 * intelligence (ficción), is taught like a human baby (data/cerdo-lecciones.ts) and, once it knows all, has its own
 * jornada. Pure: its age and stage, its size, what it does at an hour and where.
 *
 * Its life, real (Sus scrofa domesticus; Wikipedia, Domestic pig; Jensen 1986): it sucks until weaned at 9–17 weeks when
 * the sow is free (on farms, at 3–4 weeks); sexually mature at 5–8 months; it can live 15–20 years. On farms it is
 * slaughtered at ~6 months and ~110 kg: here it lives its whole life (D67: «merecen justicia y visibilidad»). Here a day
 * of the sanctuary is a day of its life.
 */
import { aprender, edad, etapaEn, sabeTodo, siguienteLeccion, tamanoEn, tramoMiembro, turnoEn, vivoEn, type EtapaVida, type MiembroAnimal, type Tramo } from "@modules/fauna/domain/miembro-animal";
import { ADULTO_M, RECIEN_NACIDO_M } from "./cerdo";

export type CerdoMiembro = MiembroAnimal;
export { aprender, edad, sabeTodo, siguienteLeccion };

export const ETAPAS: readonly EtapaVida[] = [
  { desde: 0, label: "Lechón (mama de su madre hasta las 9–17 semanas)" },
  { desde: 84, label: "Joven (destetado; maduro a los 5–8 meses)" },
  { desde: 240, label: "Adulto (a los 6 meses, en una granja, ya lo habrían matado)" },
  { desde: 3650, label: "Mayor (desde los 10 años)" },
];
/** Days it lives (~15 years, the short end of 15–20). */
export const VIDA_DIAS = 15 * 365;
/** Days to its full length (supuesto: it keeps growing into its second year). */
export const ADULTO_DIAS = 730;

export const etapa = (c: CerdoMiembro, ahora: number) => etapaEn(ETAPAS, c, ahora);
export const vivo = (c: CerdoMiembro, ahora: number): boolean => vivoEn(c, ahora, VIDA_DIAS);
/** Its length (m) at its age: from the newborn's to the grown pig's. */
export const largoM = (c: CerdoMiembro, ahora: number): number => RECIEN_NACIDO_M * tamanoEn(c, ahora, ADULTO_DIAS, ADULTO_M / RECIEN_NACIDO_M - 1);

export type TareaCerdo = "dormir" | "aprender" | "guardia" | "arar" | "buscar" | "barro" | "gallinas";
export type TramoCerdo = Tramo<TareaCerdo>;

/** While it learns, a baby's day (supuesto): sleep in the nest, lessons and play by it. */
export const DIA_BEBE: readonly TramoCerdo[] = [
  { desde: 0, que: "dormir", label: "Duerme en el nido, junto a los demás" },
  { desde: 7, que: "aprender", label: "Aprende y juega junto al nido" },
  { desde: 13, que: "barro", label: "Se revuelca en el barro y descansa" },
  { desde: 15, que: "aprender", label: "Aprende y juega junto al nido" },
  { desde: 20, que: "dormir", label: "Duerme en el nido, junto a los demás" },
];
/**
 * Once it knows all, its own jornada (ours, D67: tasks fit for a pig of its size): it ploughs the south island's gardens
 * with its snout (rooting turns the soil: real), seeks mushrooms and roots in the wood with its nose, watches the
 * island's shores and the hens, cools off in the mud at midday, and sleeps in the nest.
 */
export const JORNADA_CERDO: readonly TramoCerdo[] = [
  { desde: 0, que: "dormir", label: "Duerme en el nido del robledal" },
  { desde: 6, que: "guardia", label: "Hace guardia: recorre las orillas de la isla" },
  { desde: 8, que: "arar", label: "Hoza la tierra de los huertos de la isla Sur: la deja arada" },
  { desde: 12, que: "barro", label: "Se revuelca en el barro y descansa" },
  { desde: 14, que: "buscar", label: "Busca setas y raíces en el bosque con el olfato" },
  { desde: 17, que: "gallinas", label: "Cuida de las gallinas mientras suben a dormir a los robles" },
  { desde: 20, que: "dormir", label: "Duerme en el nido del robledal" },
];

export const tramoCerdo = (c: CerdoMiembro, lecciones: readonly { readonly id: string }[], hour: number): TramoCerdo => tramoMiembro(c, lecciones, DIA_BEBE, JORNADA_CERDO, hour);

export interface P2 {
  readonly x: number;
  readonly z: number;
}
export interface PuntosCerdo {
  readonly nido: P2;
  readonly camas: readonly P2[];
  readonly barro: P2;
  readonly juego: P2;
  readonly bosque: readonly P2[];
  readonly huertos: P2;
  readonly guardia: readonly P2[];
}

/**
 * Where it should be at an hour (`sitio`: its place among the pigs, so that several sleep side by side in the nest, in
 * contact, as pigs do): its bed in the nest, the play spot by it, the wallow, its turn along the shores on watch, the
 * gardens, its turn in the wood.
 */
export function dondeCerdo(c: CerdoMiembro, lecciones: readonly { readonly id: string }[], hour: number, p: PuntosCerdo, sitio = 0): P2 {
  const t = tramoCerdo(c, lecciones, hour);
  const junto = (q: P2): P2 => ({ x: q.x + Math.cos(sitio * 2.1) * sitio * 8, z: q.z + Math.sin(sitio * 2.1) * sitio * 8 });
  switch (t.que) {
    case "dormir":
      return p.camas[sitio % p.camas.length]!;
    case "aprender":
      return junto(p.juego);
    case "barro":
      return junto(p.barro);
    case "guardia":
      return p.guardia[turnoEn(hour, t.desde, t.desde + 2, p.guardia.length)]!;
    case "arar":
      return { x: p.huertos.x + Math.cos(sitio) * 10, z: p.huertos.z + Math.sin(sitio) * 10 };
    case "buscar":
    case "gallinas":
      return p.bosque[(turnoEn(hour, t.desde, t.desde + 3, p.bosque.length) + sitio) % p.bosque.length]!;
  }
}
