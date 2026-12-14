/**
 * EL MAPA Y LAS TAREAS, LIGADOS A SU SANTUARIO (T113, D141; Berón 2026-12-14: «Los mapas/tareas deberían estar ligados
 * al sanctuary de modo que al cambiarlo deberían pedir actualizarse, quizás deberían ser parte de un test o similar?»).
 *
 * Cada santuario da tres listas sacadas de sus datos (nunca escritas a mano): lo que su escena construye (`Hecho`: cada
 * suelo y agua con su área, cada máquina, cada entrada de vuelo, cada sala de otra escena, cada criatura protagonista),
 * las entradas de su Mapa y sus Tareas con el sitio adonde lleva cada una. `desligados` dice qué no casa; la prueba
 * `ligado.test.ts` exige que no falte nada en ningún santuario (1, 2 con su planta y su fondo, 3 reino e isla, 6).
 * Así, quien añada un edificio, un piso, una sala, una compuerta, una máquina con reto o una criatura sin ponerla en el
 * Mapa (o una Tarea que ya no encuentra su sitio) ve la prueba fallar con el nombre de lo que falta
 * (docs/design/areas.md «Mapa y Tareas, ligados»).
 */

/** Algo que la escena construye, en el área (el sitio) del Mapa que lo debe tener. */
export interface Hecho {
  /** Qué es, para el mensaje: «piso servicios:piso-3», «máquina s2-compuerta-planta». */
  readonly que: string;
  readonly area: string;
}

/** Una tarea (Misiones o Jornada) y el sitio adonde lleva su «Ir»; `undefined`: ya no encuentra su sitio. */
export interface TareaLigada {
  readonly id: string;
  readonly area: string | undefined;
}

/** Un reto que una máquina ofrece y si existe su definición (su ficha de pasos). */
export interface RetoLigado {
  readonly maquina: string;
  readonly reto: string;
  readonly existe: boolean;
}

export interface Ligado {
  readonly mapa: ReadonlySet<string>;
  readonly hechos: readonly Hecho[];
  readonly tareas: readonly TareaLigada[];
  readonly retos?: readonly RetoLigado[];
}

/**
 * Las partes de un edificio-árbol que no son destino (nuestro, como en el 1 desde T108): su tronco, los tubos de agua de
 * sus ramas, las puntas de los frutales y el techo. Están cubiertas si su edificio tiene alguna entrada en el Mapa.
 */
const PARTE = /^(.+?):(tronco|techo|rama-[\d-]+|punta-[\d-]+)$/;
/** El entorno, que no es un sitio adonde ir: el mar, el paisaje y su fauna libre, el iceberg que va a la deriva. */
const ENTORNO = /^(mar|paisaje|fauna|iceberg:.+)$/;

/** Si el área `area` está en el Mapa: ella misma, un sitio que la contiene, o (una parte de un edificio) su edificio, o el entorno. */
export function cubierto(area: string, mapa: ReadonlySet<string>): boolean {
  if (mapa.has(area) || ENTORNO.test(area)) return true;
  // Inside a place of the Mapa (a room's pool: «entrenamiento:nbl:piscina» in «entrenamiento:nbl»).
  for (let i = area.lastIndexOf(":"); i > 0; i = area.lastIndexOf(":", i - 1)) if (mapa.has(area.slice(0, i))) return true;
  const p = PARTE.exec(area);
  if (!p) return false;
  const edificio = `${p[1]}:`;
  for (const id of mapa) if (id.startsWith(edificio)) return true;
  return false;
}

/** Lo que no casa entre la escena, el Mapa y las Tareas de un santuario: vacío si están ligados. */
export function desligados(s: Ligado): string[] {
  const out = new Set<string>();
  for (const h of s.hechos) if (!cubierto(h.area, s.mapa)) out.add(`${h.que}: su sitio «${h.area}» no está en el Mapa`);
  for (const t of s.tareas) {
    if (t.area === undefined) out.add(`Tarea ${t.id}: no encuentra su sitio en la escena`);
    else if (!cubierto(t.area, s.mapa)) out.add(`Tarea ${t.id}: lleva a «${t.area}», que no está en el Mapa`);
  }
  for (const r of s.retos ?? []) if (!r.existe) out.add(`Máquina ${r.maquina}: su reto «${r.reto}» no existe`);
  return [...out];
}
