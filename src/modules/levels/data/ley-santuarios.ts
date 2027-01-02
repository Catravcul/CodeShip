import { HABITATS } from "../../sabana/domain/habitats";
import { FAUNA_POLO } from "../../polo/data/hinlopen";
import { FAUNA_SELVA } from "../../selva/data/mamiraua";
import { MAESTROS_SABANA } from "../../maestros/data/sabana";
import { FAUNA_TIERRA } from "../../earth-medium/data/fauna";
import { MAESTROS_TIERRA } from "../../maestros/data/earth-medium";
import { MAESTROS_POLO } from "../../maestros/data/polo";
import { GUARDIAN_POLO } from "../../polo/application/personajes";
import { GUARDIAN_SABANA } from "../../sabana/application/personajes";
import { FAUNA_OASIS } from "../../oasis/data/fauna";
import { GUARDIAN_TIERRA } from "@modules/earth-medium/application/personajes";
import { GUARDIAN_OASIS } from "../../oasis/application/personajes";
import { PROTECCIONES_SANTUARIOS } from "../../protecciones/data/protecciones";
import { insigniasDe } from "../../insignias/data/insignias";
import { jefesDe } from "../../jefes/data/jefes";
import { conHumanos } from "../../personajes/data/humanos";
import { conRetos } from "../../duelo-amistoso/data/retar";
import { FALTA, type LeyEscenario } from "../domain/ley-santuarios";

/**
 * What each natural escenario has of the law of the sanctuaries (domain/ley-santuarios.ts). The species and the
 * catastrophes come from the game's data, and its insignias from insignias/data/insignias.ts; guardians and masters are written here, one line each, as each
 * escenario gets them, and the final bosses in jefes/data/jefes.ts. `faltaConocida` is the known debt (docs/pendientes.md LS): shrink it when something is done.
 * Interiors and escenarios without fauna (planta, espacio, fotosfera, ring) are out until Berón says otherwise.
 */

/** The catastrophe of an escenario, if built (the protecciones entry with that id and state «hecha»). */
const catastrofe = (id: string): string | undefined => PROTECCIONES_SANTUARIOS.find((p) => p.id === id && p.estado === "hecha")?.nombre;
const ids = (xs: readonly { readonly id: string }[]): readonly string[] => [...new Set(xs.map((x) => x.id))];

const maestros = (xs: readonly { readonly id: string }[]): LeyEscenario["maestros"] => xs.map((m) => ({ especie: m.id, id: `maestro:${m.id}` }));

/** Its two final bosses, the man and the woman, as far as they are made. */
const jefes = (escenario: string): LeyEscenario["jefesFinales"] => Object.fromEntries(jefesDe(escenario).map((j) => [j.sexo, j.nombre]));
const SIN_JEFES = [FALTA.jefeHombre, FALTA.jefeMujer];

/** Its six, from the one list of insignias. */
const insignias = (escenario: string): LeyEscenario["insignias"] => insigniasDe(escenario).map(({ id, especie, explotada }) => ({ id, especie, explotada }));

const TODO = [FALTA.guardian, ...SIN_JEFES, "maestros"];

export const LEY_ESCENARIOS: readonly LeyEscenario[] = [
  {
    escenario: "sabana", santuario: 1, humanos: conHumanos("sabana"), retos: conRetos("sabana"), guardian: GUARDIAN_SABANA.nombre, catastrofe: catastrofe("sab-map"),
    insignias: insignias("sabana"),
    especies: [...new Set(HABITATS.map((h) => h.especie))], maestros: maestros(MAESTROS_SABANA), faltaConocida: [],
    jefesFinales: jefes("sabana"),
  },
  { escenario: "selva", santuario: 1, humanos: conHumanos("selva"), retos: conRetos("selva"), catastrofe: catastrofe("selva"), insignias: insignias("selva"), especies: ids(FAUNA_SELVA), maestros: [], jefesFinales: jefes("selva"), faltaConocida: TODO },
  // (Its insignias, the selva's: it takes its place. Its guardian, the wars' too, and its bosses are provisional: docs/pendientes.md.)
  { escenario: "earth-medium", santuario: 1, humanos: conHumanos("earth-medium"), retos: conRetos("earth-medium"), guardian: GUARDIAN_TIERRA.nombre, catastrofe: catastrofe("earth-medium"), heredaInsignias: "selva", insignias: insignias("selva"), especies: ids(FAUNA_TIERRA), maestros: maestros(MAESTROS_TIERRA), jefesFinales: jefes("earth-medium"), faltaConocida: [] },
  {
    escenario: "polo-dragon", santuario: 1, humanos: conHumanos("polo-dragon"), retos: conRetos("polo-dragon"), guardian: GUARDIAN_POLO.nombre, catastrofe: catastrofe("polo"),
    insignias: insignias("polo-dragon"),
    jefesFinales: jefes("polo-dragon"), especies: ids(FAUNA_POLO), maestros: maestros(MAESTROS_POLO), faltaConocida: [],
  },
  {
    escenario: "nave", santuario: 2, humanos: conHumanos("nave"), retos: conRetos("nave"), guardian: "el kraken", catastrofe: catastrofe("nave"), maestros: [], jefesFinales: jefes("nave"),
    insignias: insignias("nave"),
    faltaConocida: ["catástrofe natural en los límites", ...SIN_JEFES, "lista de especies de su fauna"],
  },
  {
    escenario: "fondo", santuario: 2, humanos: conHumanos("fondo"), retos: conRetos("fondo"), guardian: "el Ichthyotitan", catastrofe: catastrofe("fondo"), maestros: [], jefesFinales: jefes("fondo"),
    insignias: insignias("fondo"),
    faltaConocida: ["lista de especies de su fauna"],
  },
  {
    escenario: "reino", santuario: 3, humanos: conHumanos("reino"), retos: conRetos("reino"), guardian: "el dragón", catastrofe: catastrofe("reino"), maestros: [], jefesFinales: jefes("reino"),
    insignias: insignias("reino"),
    faltaConocida: ["lista de especies de su fauna"],
  },
  {
    escenario: "isla", santuario: 3, humanos: conHumanos("isla"), retos: conRetos("isla"), guardian: "el Quetzalcoatlus", catastrofe: catastrofe("isla"), maestros: [], jefesFinales: jefes("isla"),
    insignias: insignias("isla"),
    faltaConocida: [...SIN_JEFES, "lista de especies de su fauna"],
  },
  {
    escenario: "oasis", santuario: 4, humanos: conHumanos("oasis"), retos: conRetos("oasis"), guardian: GUARDIAN_OASIS.nombre, catastrofe: catastrofe("oasis"), maestros: [], jefesFinales: jefes("oasis"),
    insignias: insignias("oasis"), especies: ids(FAUNA_OASIS),
    faltaConocida: ["maestros"],
  },
];
