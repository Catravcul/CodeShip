import type { AreaPerson, AreaVec, RetratoRef } from "./areas";

/**
 * «PERSONAJES» SINCRONIZADOS CON LOS CENSOS (D153, T116; Berón 2026-12-14: «además no lo veo en personajes, eso también
 * debería tener su test, para que humanos, maestros, emblemas y protectores siempre se sincronizen no?»;
 * docs/design/areas.md §Personajes sincronizados).
 *
 * Cada santuario da su CENSO, sacado de sus registros (el personal, los maestros, las entrenadoras, el emblema en su
 * forma animal y en la humana, y el protector), nunca escrito a mano; su escena solo dice dónde está cada uno ahora.
 * `personajesDe` pone a TODOS en el filtro «Personajes» del Mapa: a quien la escena no sabe situar (está en otra zona,
 * aún no se ha dibujado), en su casa, nunca fuera. Así quien añada un miembro a un registro lo ve en el Mapa, y la prueba
 * `personajes.test.ts` falla si un censo deja fuera a alguien de los registros de su santuario.
 */
export type ClasePersonaje = "humano" | "maestro" | "emblema" | "protector";

export interface Personaje {
  /** El id de su fila en «Personajes» (el que usa el «Ir» de la escena). */
  readonly id: string;
  readonly nombre: string;
  readonly clase: ClasePersonaje;
  /** El emblema y los maestros tienen dos formas: la humana (vive como un miembro) y la animal. */
  readonly forma?: "humana" | "animal";
  /** El id del registro del que sale (el maestro, la entrenadora, la especie): para la prueba. */
  readonly registro: string;
}

/** Dónde está y qué hace ahora (lo dice la escena). */
export interface PersonajeAhora {
  readonly desc: string;
  readonly at: AreaVec;
}

const CLASE: Readonly<Record<ClasePersonaje, string>> = { humano: "Humano", maestro: "Maestro", emblema: "Emblema", protector: "Protector" };

/** La etiqueta de su clase («Emblema · forma humana»). */
export const claseDe = (p: Personaje): string => `${CLASE[p.clase]}${p.forma === "humana" && p.clase !== "humano" ? " · forma humana" : ""}`;

/**
 * Las filas de «Personajes»: cada uno del censo, donde la escena lo pone (`ahora`) o, si no sabe, en `casa` con su
 * clase; sin repetir ids.
 */
/** H2: the people's two chips in the Mapa. */
export const CHIP_HUMANOS = "Personajes · humanos";
export const CHIP_CRIATURAS = "Personajes · maestros y criaturas";

export function personajesDe(censo: readonly Personaje[], ahora: (p: Personaje) => PersonajeAhora | undefined, casa: (p: Personaje) => AreaVec): AreaPerson[] {
  const vistos = new Set<string>();
  const out: AreaPerson[] = [];
  for (const p of censo) {
    if (vistos.has(p.id)) continue;
    vistos.add(p.id);
    const a = ahora(p);
    // H2 (Berón 2026-12-15): two chips, the humans and the maestros, emblems and protectors.
    out.push({ id: p.id, name: p.nombre, desc: a?.desc ?? `${claseDe(p)} · no se le ve desde aquí`, at: a?.at ?? casa(p), category: p.clase === "humano" ? CHIP_HUMANOS : CHIP_CRIATURAS, retrato: retratoDe(p) });
  }
  return out;
}

/**
 * H7: la imagen de su fila: un humano, su cara; un maestro, un emblema o un protector, la figura de su especie (su
 * registro, o la especie que dice su id: «abeja-3» → «abeja»), en cualquiera de sus formas (los maestros del 3 y del 2
 * son su especie con inteligencia humana: se les reconoce por ella; nuestro).
 */
export function retratoDe(p: Personaje): RetratoRef {
  if (p.clase === "humano") return { tipo: "humano", nombre: p.nombre };
  const base = p.registro.split(/[:#\-_\d]/)[0] ?? "";
  const especies = [...new Set([p.registro, base].filter((s) => s.length > 1))];
  return { tipo: "especie", especies, nombre: p.nombre };
}

/** Los del censo que no tienen fila (lo que la prueba exige vacío). */
export const faltanEnPersonajes = (censo: readonly Personaje[], filas: readonly AreaPerson[]): string[] => {
  const ids = new Set(filas.map((f) => f.id));
  return censo.filter((p) => !ids.has(p.id)).map((p) => `${claseDe(p)}: ${p.nombre} (${p.id})`);
};
