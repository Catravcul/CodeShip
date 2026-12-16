import type { Task } from "@modules/tasks/application/task-list";
import { CASQUETE_DE_COLUMNA } from "../data/columnas-reino";
import type { Hecho, Ligado, RetoLigado, TareaLigada } from "@modules/tasks/application/ligado";
import type { AreaDef, MachineDef, S3Layout } from "../data/layout";
import { areasDelMapa, escenaS2 } from "../domain/mapa-nivel";
import { RETIRADO_S3, areaRetirada, zonaDeArea } from "../data/reino-nubes";
import { chipInteres } from "../domain/area-category";
import type { LugarInicio } from "@modules/levels/domain/level";
import { COMPUERTAS_S2, type DestinoCompuerta } from "../data/compuertas";
import { PUNTO_COMPUERTA_PLANTA } from "../data/planta-s2";
import { EQUIPOS_PN, RETOS_PN, SALAS_PN } from "../data/planta-nuclear";
import { sitiosFondo } from "../data/fondo-hadal";
import { CAMPUS_RETOS } from "../data/campus";
import { RETOS_S2 } from "../data/fondo-marino";
import { RETOS_RECEPCION } from "../data/recepcion-s6";
import { RETOS_FABRICA } from "../data/fabrica-reino";
import { initiationTasks } from "./initiation";

/**
 * EL MAPA Y LAS TAREAS DEL 2 Y DEL 3, LIGADOS A LO QUE SE CONSTRUYE (T113, D141). Una sola fuente para la escena
 * (src/aerial-sanctuary.ts usa `mapaDelNivel` y `tareasDelNivel`) y para la prueba `tasks/application/ligado.test.ts`,
 * que con `ligadoS23` compara todo lo que el plano (data/layout.ts) y las otras escenas del 2 (la planta, el fondo)
 * construyen con el Mapa y las Tareas. Nada de listas de sitios a mano: lo que se añada al plano entra solo en el Mapa,
 * y lo que no tenga su área (un piso, una máquina con reto, una compuerta sin su sitio) hace fallar la prueba.
 */

type EnNave = (x: number, z: number) => boolean;

/** Si un punto es del santuario `nivel`: el 2, la nave (y lo de tras sus compuertas); el 3, todo lo demás. */
const deNivel = (nivel: 2 | 3, enNave: EnNave) => (x: number, z: number) => (nivel === 2 ? enNave(x, z) : !enNave(x, z));

/** Las áreas del Mapa del santuario `nivel` (las del 3, sin lo retirado: D118, D119). */
export function mapaDelNivel(L: Pick<S3Layout, "areas">, nivel: 2 | 3, enNave: EnNave): AreaDef[] {
  return areasDelMapa(L.areas, nivel, enNave, nivel === 3 ? areaRetirada : () => false);
}

/**
 * H2: los lugares de interés del Mapa del 2 o del 3 (los que lista y adonde lleva «Ir»): las áreas del nivel que son
 * destino (`destinosTeletransporte`). La escena los reparte por islas; el mapa del mundo los lista para entrar.
 */
export function lugaresDelMapa(L: Pick<S3Layout, "areas" | "machines">, nivel: 2 | 3, enNave: EnNave): AreaDef[] {
  const destinos = destinosTeletransporte(L, nivel, enNave);
  return mapaDelNivel(L, nivel, enNave).filter((a) => destinos.has(a.id));
}

/**
 * Los lugares del 2 o del 3 para entrar desde el mapa del mundo (Berón 2026-12-16), con su chip; en el 3, con su zona
 * (`suelo`: la altura de la isla en x, z) y su punto, para cargar esa zona desde el principio.
 */
export function lugaresInicioS23(L: Pick<S3Layout, "areas" | "machines">, nivel: 2 | 3, enNave: EnNave, suelo: (x: number, z: number) => number | undefined): LugarInicio[] {
  return lugaresDelMapa(L, nivel, enNave).map((a) => ({ id: a.id, label: a.label, desc: a.desc, category: chipInteres(a.label), ...(nivel === 3 ? { zona: zonaDeArea(a, suelo), punto: a.point } : {}) }));
}

/** Si una máquina sigue en el santuario `nivel` (en el 3 no están los mapas del helicóptero ni el Il-76: D118, D119). */
export const maquinaDelNivel = (m: MachineDef, nivel: 2 | 3): boolean => nivel === 2 || (!RETIRADO_S3.maquinas(m) && !RETIRADO_S3.inertes.includes(m.id) && !areaRetirada(m.area));

/** Las Tareas (Misiones) del santuario `nivel`: los puestos de la iniciación que tiene (D61, D119) y, en el 3, el lanzamiento. */
export function tareasDelNivel(L: S3Layout, nivel: 2 | 3, enNave: EnNave): Task[] {
  const byPoint = new Map(L.graph.points.map((p) => [p.id, p]));
  const own = deNivel(nivel, enNave);
  return initiationTasks(L, nivel).filter((t) => {
    if (nivel !== 2) return true;
    const p = t.place.spot === "isla" ? byPoint.get(t.place.point) : undefined;
    return own(p?.x ?? 0, p?.z ?? 0);
  });
}

/** El sitio del Mapa de cada compuerta del 2 (data/compuertas.ts): un destino nuevo no compila hasta tener el suyo. */
export const SITIO_COMPUERTA: Readonly<Record<DestinoCompuerta, string>> = {
  "planta-nuclear": PUNTO_COMPUERTA_PLANTA,
  "fondo-hadal": "autosustento:esclusa",
};

/**
 * Las criaturas protagonistas y su ficha en el Mapa (nuestro: no salen del plano, cada una la dibuja su módulo): en el 2,
 * el kraken de la leyenda (T103), el emblema que nace en el agujero negro (D126) y que luego va con él (K1, K2); en el 3, el dragón que rodea el reino (T104) y la abeja en su esfera (D120). Una criatura nueva, aquí.
 */
export const PROTAGONISTAS: Readonly<Record<2 | 3, readonly { readonly que: string; readonly area: string }[]>> = {
  2: [
    { que: "el kraken", area: "entrenamiento:kraken" },
    { que: "el emblema del 2 en el agujero negro", area: "entrenamiento:emblema-s2" },
    // K1, K2: the crab grows and lives with the kraken, in the ship (its entry is the kraken's; no nursery, not on the floor).
    // B4 (D163): the floor's guardian.
    { que: "el Ichthyotitan (fondo)", area: "fondo-hadal:guardian" },
    // B3 (D163): the floor's emblem.
    { que: "el pez borrón (fondo)", area: "fondo-hadal:borron" },
  ],
  3: [
    { que: "el dragón", area: "reino:dragon" },
    // B2 (D163): the island's guardian.
    { que: "el Quetzalcoatlus", area: "isla:quetzalcoatlus" },
    // B1 (D163): the island's emblem.
    { que: "la paloma bravía", area: "isla:paloma" },
    { que: "la abeja en su esfera", area: "entrenamiento:pupa" },
  ],
};

/** El reto de una máquina de servicio: el del campus, el de la planta del 2 o el de la recepción del 6. */
export const retoDeServicio = (id: string) => CAMPUS_RETOS[id] ?? RETOS_S2[id] ?? RETOS_RECEPCION[id] ?? RETOS_FABRICA[id];

/** The trunk of a cap's column (D144, T109) belongs to its cap: «lanzadera-columna:tronco» → «lanzadera:tronco». */
const deSuCasquete = (area: string): string => {
  const i = area.indexOf(":");
  const cap = i > 0 ? CASQUETE_DE_COLUMNA[area.slice(0, i)] : undefined;
  return cap ? `${cap}${area.slice(i)}` : area;
};

/** El 2 o el 3 entero para la prueba de ligado: lo que se construye, su Mapa, sus Tareas y los retos de sus máquinas. */
export function ligadoS23(L: S3Layout, nivel: 2 | 3, enNave: EnNave): Ligado {
  const own = deNivel(nivel, enNave);
  const quitado = (area: string) => nivel === 3 && areaRetirada(area);
  const mid = (r: { x0: number; x1: number; z0: number; z1: number }) => own((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2);
  const maquinas = L.machines.filter((m) => own(m.x, m.z) && maquinaDelNivel(m, nivel));
  const hechos: Hecho[] = [
    ...L.world.floors.filter((f) => mid(f) && !quitado(f.area)).map((f) => ({ que: `suelo ${f.id}`, area: f.area })),
    ...L.world.waters.filter((w) => mid(w) && !quitado(w.area)).map((w) => ({ que: `agua ${w.area}`, area: deSuCasquete(w.area) })),
    ...maquinas.map((m) => ({ que: `máquina ${m.id}`, area: m.area })),
    // Where one flies to and lands (a cloud's landing is its structure's: its decks, below).
    ...L.hollow.entradas.filter((e) => own(e.x, e.z) && e.kind !== "nube" && !quitado(e.area)).map((e) => ({ que: `entrada de vuelo ${e.id}`, area: e.area })),
    ...(L.nubes?.estructuras ?? []).filter((s) => own(s.x, s.z) && !RETIRADO_S3.estructuras.includes(s.id)).flatMap((s) => s.decks.filter((d) => !quitado(d)).map((d) => ({ que: `estructura ${s.id}`, area: d }))),
    ...PROTAGONISTAS[nivel].map((c) => ({ que: `criatura: ${c.que}`, area: c.area })),
  ];
  const retos: RetoLigado[] = maquinas.filter((m) => m.reto).map((m) => ({ maquina: m.id, reto: m.reto!, existe: !!retoDeServicio(m.reto!) }));
  if (nivel === 2) {
    // The 2's other scenes (behind its gates): each room of the plant, its machines with a challenge, each place of the floor.
    for (const s of SALAS_PN.filter((q) => q.id !== "esclusa")) hechos.push({ que: `sala de la planta ${s.id}`, area: `planta-nuclear:${s.id}` });
    for (const e of EQUIPOS_PN.filter((q) => q.reto)) {
      hechos.push({ que: `máquina de la planta ${e.id}`, area: e.sala === "esclusa" ? PUNTO_COMPUERTA_PLANTA : `planta-nuclear:${e.sala}` });
      retos.push({ maquina: e.id, reto: e.reto!, existe: !!RETOS_PN[e.reto!] });
    }
    for (const s of sitiosFondo()) hechos.push({ que: `sitio del fondo ${s.id}`, area: `fondo-hadal:${s.id}` });
    // Each gate: its place in the Mapa, and its machine (the orange button) there.
    for (const c of COMPUERTAS_S2) {
      const sitio = SITIO_COMPUERTA[c.destino];
      hechos.push({ que: `compuerta ${c.id}`, area: sitio });
      const m = maquinas.find((q) => (q.kind === "compuerta" || q.kind === "submarino") && q.area === sitio);
      hechos.push({ que: `botón de la compuerta ${c.id}`, area: m ? m.area : `${sitio} (sin máquina)` });
    }
  }
  const comedor = maquinas.find((m) => m.kind === "comedor");
  const esterilla = maquinas.find((m) => m.kind === "esterilla");
  const tareas: TareaLigada[] = [
    ...tareasDelNivel(L, nivel, enNave).map((t) => ({ id: t.id, area: t.place.spot === "isla" ? t.place.area : undefined })),
    // Jornada (aerial-sanctuary.ts openJornada): the meal at the dining room, the training at the mat.
    { id: "jornada: comida", area: comedor?.area },
    { id: "jornada: entrenamiento", area: esterilla?.area },
  ];
  return { mapa: new Set(mapaDelNivel(L, nivel, enNave).map((a) => a.id)), hechos, tareas, retos };
}

/**
 * A3 (Berón 2026-12-14 21:44: «demasiados lugares para teletransportes… solo… áreas con actividades/misiones», con la
 * excepción del fondo marino, la isla y la planta nuclear mientras no tengan misiones): los sitios del Mapa a los que se
 * llega por teletransporte. Los demás siguen en el Mapa (se ven y se llega por el camino real); su teletransporte se
 * ganará con puntos de misiones (pendiente). Con actividad: un piso, una máquina del nivel en él, una criatura protagonista.
 */
export function destinosTeletransporte(L: Pick<S3Layout, "areas" | "machines">, nivel: 2 | 3, enNave: EnNave): Set<string> {
  const conMaquina = new Set(L.machines.filter((m) => maquinaDelNivel(m, nivel)).map((m) => m.area));
  const protagonistas = new Set(PROTAGONISTAS[nivel].map((p) => p.area));
  const excepcion = (id: string) => nivel === 2 && escenaS2(id) !== "nave";
  return new Set(mapaDelNivel(L, nivel, enNave).filter((a) => /:piso(-\d+)?$/.test(a.id) || conMaquina.has(a.id) || protagonistas.has(a.id) || excepcion(a.id)).map((a) => a.id));
}
