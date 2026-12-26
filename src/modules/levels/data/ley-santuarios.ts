import { HABITATS } from "../../sabana/domain/habitats";
import { FAUNA_LENGAI } from "../../lengai/data/lengai";
import { FAUNA_POLO } from "../../polo/data/hinlopen";
import { FAUNA_SELVA } from "../../selva/data/mamiraua";
import { MAESTROS_SABANA } from "../../maestros/data/sabana";
import { EMBLEMA_SABANA, EXPLOTADA_PANGOLIN, GUARDIAN_SABANA } from "../../sabana/application/personajes";
import { PROTECCIONES_SANTUARIOS } from "../../protecciones/data/protecciones";
import type { LeyEscenario } from "../domain/ley-santuarios";

/**
 * What each natural escenario has of the law of the sanctuaries (domain/ley-santuarios.ts). The species and the
 * catastrophes come from the game's data; guardians, insignias, final bosses and masters are written here, one line each,
 * as each escenario gets them. `faltaConocida` is the known debt (docs/pendientes.md LS): shrink it when something is done.
 * Interiors and escenarios without fauna (planta, espacio, fotosfera, ring) are out until Berón says otherwise.
 */

/** The catastrophe of an escenario, if built (the protecciones entry with that id and state «hecha»). */
const catastrofe = (id: string): string | undefined => PROTECCIONES_SANTUARIOS.find((p) => p.id === id && p.estado === "hecha")?.nombre;
const ids = (xs: readonly { readonly id: string }[]): readonly string[] => [...new Set(xs.map((x) => x.id))];

const maestros = (xs: readonly { readonly id: string }[]): LeyEscenario["maestros"] => xs.map((m) => ({ especie: m.id, id: `maestro:${m.id}` }));

const TODO = ["guardián (dragón)", "insignia", "jefe final", "maestros"];

export const LEY_ESCENARIOS: readonly LeyEscenario[] = [
  {
    escenario: "santuario", santuario: 1, catastrofe: catastrofe("hielo"), insignias: [], jefeFinal: "el Wendigo", maestros: [],
    faltaConocida: ["guardián (dragón)", "insignia", "lista de especies de su fauna"],
    nota: "el cerdo y los maestros de granja se guardan para otro santuario donde encaje esa fauna (Berón 2026-12-26 04:44)",
  },
  {
    escenario: "sabana", santuario: 1, guardian: GUARDIAN_SABANA.nombre, catastrofe: catastrofe("sab-map"),
    insignias: [{ id: EMBLEMA_SABANA.id, especie: EMBLEMA_SABANA.especie, explotada: EXPLOTADA_PANGOLIN }],
    especies: [...new Set(HABITATS.map((h) => h.especie))], maestros: maestros(MAESTROS_SABANA), faltaConocida: ["jefe final"],
    nota: "su jefe final se diseña con Berón (LS1)",
  },
  { escenario: "lengai", santuario: 1, guardian: "el dragón guardián", catastrofe: catastrofe("lengai"), insignias: [], especies: ids(FAUNA_LENGAI), maestros: [], faltaConocida: ["insignia", "jefe final", "maestros"], nota: "se retira cuando la sabana nueva lo tenga todo" },
  { escenario: "selva", santuario: 1, catastrofe: catastrofe("selva"), insignias: [], especies: ids(FAUNA_SELVA), maestros: [], faltaConocida: TODO },
  { escenario: "polo", santuario: 1, catastrofe: catastrofe("polo"), insignias: [], jefeFinal: "el Wendigo", especies: ids(FAUNA_POLO), maestros: [], faltaConocida: ["guardián (dragón)", "insignia", "maestros"], nota: "Berón: se borran los polos antiguos y se queda el más nuevo" },
  { escenario: "polo-dragon", santuario: 1, guardian: "el dragón de hielo", catastrofe: catastrofe("polo"), insignias: [], especies: ids(FAUNA_POLO), maestros: [], faltaConocida: ["insignia", "jefe final", "maestros"] },
  {
    escenario: "nave", santuario: 2, guardian: "el kraken", catastrofe: catastrofe("nave"), maestros: [],
    insignias: [{ id: "emblema:limulus", especie: "cangrejo herradura", explotada: "se le extrae la sangre azul para el LAL de las pruebas médicas" }],
    faltaConocida: ["catástrofe natural en los límites", "jefe final", "lista de especies de su fauna"],
  },
  {
    escenario: "fondo", santuario: 2, guardian: "el Ichthyotitan", catastrofe: catastrofe("fondo"), maestros: [],
    insignias: [{ id: "emblema:borron", especie: "pez borrón", explotada: "muere como captura accidental de la pesca de arrastre de fondo" }],
    faltaConocida: ["jefe final", "lista de especies de su fauna"],
  },
  {
    escenario: "reino", santuario: 3, guardian: "el dragón", catastrofe: catastrofe("reino"), maestros: [],
    insignias: [{ id: "emblema:abeja", especie: "abeja melífera", explotada: "colmenas explotadas por su miel y alquiladas para polinizar cultivos" }],
    faltaConocida: ["jefe final", "lista de especies de su fauna"],
  },
  {
    escenario: "isla", santuario: 3, guardian: "el Quetzalcoatlus", catastrofe: catastrofe("isla"), maestros: [],
    insignias: [{ id: "emblema:paloma", especie: "paloma bravía", explotada: "criada para mensajería, carreras y carne, y perseguida en las ciudades" }],
    faltaConocida: ["jefe final", "lista de especies de su fauna"],
  },
];
