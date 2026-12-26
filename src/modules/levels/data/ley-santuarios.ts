import { HABITATS } from "../../sabana/domain/habitats";
import { FAUNA_POLO } from "../../polo/data/hinlopen";
import { FAUNA_SELVA } from "../../selva/data/mamiraua";
import { MAESTROS_SABANA } from "../../maestros/data/sabana";
import { MAESTROS_POLO } from "../../maestros/data/polo";
import { EMBLEMA_POLO, EXPLOTADA_MORSA, GUARDIAN_POLO } from "../../polo/application/personajes";
import { EMBLEMA_SABANA, EXPLOTADA_PANGOLIN, GUARDIAN_SABANA } from "../../sabana/application/personajes";
import { PROTECCIONES_SANTUARIOS } from "../../protecciones/data/protecciones";
import { jefesDe } from "../../jefes/data/jefes";
import { FALTA, type LeyEscenario } from "../domain/ley-santuarios";

/**
 * What each natural escenario has of the law of the sanctuaries (domain/ley-santuarios.ts). The species and the
 * catastrophes come from the game's data; guardians, insignias and masters are written here, one line each, as each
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

const TODO = [FALTA.guardian, FALTA.insignia, ...SIN_JEFES, "maestros"];

export const LEY_ESCENARIOS: readonly LeyEscenario[] = [
  {
    escenario: "sabana", santuario: 1, guardian: GUARDIAN_SABANA.nombre, catastrofe: catastrofe("sab-map"),
    insignias: [{ id: EMBLEMA_SABANA.id, especie: EMBLEMA_SABANA.especie, explotada: EXPLOTADA_PANGOLIN }],
    especies: [...new Set(HABITATS.map((h) => h.especie))], maestros: maestros(MAESTROS_SABANA), faltaConocida: SIN_JEFES,
    jefesFinales: jefes("sabana"), nota: "sus dos jefes finales, en curso desde sus láminas (LS1)",
  },
  { escenario: "selva", santuario: 1, catastrofe: catastrofe("selva"), insignias: [], especies: ids(FAUNA_SELVA), maestros: [], jefesFinales: jefes("selva"), faltaConocida: TODO },
  {
    escenario: "polo-dragon", santuario: 1, guardian: GUARDIAN_POLO.nombre, catastrofe: catastrofe("polo"),
    insignias: [{ id: EMBLEMA_POLO.id, especie: EMBLEMA_POLO.especie, explotada: EXPLOTADA_MORSA }],
    jefesFinales: jefes("polo-dragon"), especies: ids(FAUNA_POLO), maestros: maestros(MAESTROS_POLO), faltaConocida: [FALTA.jefeMujer],
    nota: "la compañera del Wendigo, por diseñar con Berón (LS1)",
  },
  {
    escenario: "nave", santuario: 2, guardian: "el kraken", catastrofe: catastrofe("nave"), maestros: [], jefesFinales: jefes("nave"),
    insignias: [{ id: "emblema:limulus", especie: "cangrejo herradura", explotada: "se le extrae la sangre azul para el LAL de las pruebas médicas" }],
    faltaConocida: ["catástrofe natural en los límites", ...SIN_JEFES, "lista de especies de su fauna"],
  },
  {
    escenario: "fondo", santuario: 2, guardian: "el Ichthyotitan", catastrofe: catastrofe("fondo"), maestros: [], jefesFinales: jefes("fondo"),
    insignias: [{ id: "emblema:borron", especie: "pez borrón", explotada: "muere como captura accidental de la pesca de arrastre de fondo" }],
    faltaConocida: [...SIN_JEFES, "lista de especies de su fauna"],
  },
  {
    escenario: "reino", santuario: 3, guardian: "el dragón", catastrofe: catastrofe("reino"), maestros: [], jefesFinales: jefes("reino"),
    insignias: [{ id: "emblema:abeja", especie: "abeja melífera", explotada: "colmenas explotadas por su miel y alquiladas para polinizar cultivos" }],
    faltaConocida: [...SIN_JEFES, "lista de especies de su fauna"],
  },
  {
    escenario: "isla", santuario: 3, guardian: "el Quetzalcoatlus", catastrofe: catastrofe("isla"), maestros: [], jefesFinales: jefes("isla"),
    insignias: [{ id: "emblema:paloma", especie: "paloma bravía", explotada: "criada para mensajería, carreras y carne, y perseguida en las ciudades" }],
    faltaConocida: [...SIN_JEFES, "lista de especies de su fauna"],
  },
];
