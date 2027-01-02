import { LEVELS, type LevelId } from "@modules/levels/data/levels";
import type { SaveSlot } from "@modules/saves/domain/save-slot";
import { isRecord } from "@core/snapshot";
import { cannotResume, savedGames, startSession } from "./adapters/storage/saved-games";
import { AERIAL_LEVEL, MARINO_LEVEL, aerialOpens } from "@modules/saves/domain/aerial-state";
import { ZONA_KEY, fijarNivelEscena, fijarPuntoNave, fijarZonaEscena, type LlegadaEscena, type ZonaEscena } from "./nivel-escena";
import { TERRESTRE_LEVEL, terrestreOpens } from "@modules/saves/domain/terrestre-state";
import { showLoading } from "./ui/loading-screen";
import { nombraJugadora } from "./ui/nombra-jugadora";
import { StartScreen, type StartChoice, type StartSaves } from "./ui/start-screen";
import { PROPIO } from "@modules/personajes/domain/guardados";
import { fijarJugadora } from "@modules/personajes/application/jugadora";
import { eligePersonajeLibre, personajeLibre, personajesGuardados } from "./ui/personajes-store";
import { Portada, type DestinoPortada } from "./ui/portada";
import { Historia } from "./ui/historia";
import { Guerras } from "./ui/guerras";
import type { Level } from "@modules/levels/domain/level";
import { withMagnate } from "./ui/settings-magnate";
import { ESCENARIOS_ABIERTOS, escenario, type Escenario } from "@modules/levels/data/escenarios";
import { ESCENARIO_KEY, fijarEscenaSuelta, fijarHistoria, type SaltoEscenario } from "./escena-suelta-estado";

/**
 * The page's entry: the start screen first, on every load (Berón, 2026-11-18; docs/design/santuario3-iniciacion.md
 * §5), and the game only once a level is chosen: the space sanctuary (6, main.ts), the aerial one (3,
 * aerial-sanctuary.ts, docs/design/santuario3-escena.md), the marine one (2: the same scene in the ship of water,
 * src/nivel-escena.ts) or the Sun (8, santuario-sol.ts, docs/design/santuario8-sol.md). The games
 * are saved on this device (docs/design/partidas.md): «Continuar» resumes the newest one, and the screen's gear
 * lists them (choose, delete) with «Jugar sin partida guardada».
 */
const book = savedGames();

/**
 * Whom this game is played with (docs/design/creador-personajes.md §3): Doménica, or in the free mode (Simulación) the
 * character chosen. Kept for the tab: from one scenario to another the page reloads.
 */
const JUGADORA_KEY = "codeship.jugadora";
function ponerJugadora(id: string | undefined): void {
  fijarJugadora(personajesGuardados().find((p) => p.id === id));
  try {
    if (id) sessionStorage.setItem(JUGADORA_KEY, id);
    else sessionStorage.removeItem(JUGADORA_KEY);
  } catch {
    /* private mode: Doménica after the next reload */
  }
}
try {
  ponerJugadora(sessionStorage.getItem(JUGADORA_KEY) ?? undefined);
} catch {
  /* private mode: Doménica */
}

/** The cover of what loads; from here on the texts name whom is played (ui/nombra-jugadora.ts). */
function cubre(id: LevelId, zona?: string): void {
  nombraJugadora();
  showLoading(id, document.body, zona);
}

/** A kept game's settings go back to their keys before the game reads them (scale and spacing build the interiors). */
function restoreSettings(slot: SaveSlot): void {
  const s = isRecord(slot.state) ? slot.state.settings : undefined;
  if (!isRecord(s)) return;
  try {
    if (typeof s.ajustes === "string") {
      // The grimorio magnate is the start screen's (D35): the kept game's settings do not change it.
      localStorage.setItem("codeship.ajustes", withMagnate(s.ajustes));
      // The challenge view (HUD or panel) keeps its own key too (duel-view.ts).
      const view = (JSON.parse(s.ajustes) as { challengeView?: unknown }).challengeView;
      if (view === "hud" || view === "panel") localStorage.setItem("codeship.retos-ui", view === "hud" ? "compacta" : "panel");
    }
    if (typeof s.pasoAPaso === "boolean") localStorage.setItem("codeship.retos-ordenar", s.pasoAPaso ? "pasos" : "todo");
    if (typeof s.aterrizaje === "string") localStorage.setItem("codeship.aterrizaje", s.aterrizaje);
  } catch {
    /* private mode: the game applies them itself */
  }
}

/**
 * From level 3's launch to level 6 (docs/design/partidas.md, «Del 3 al 6»): the aerial sanctuary wrote the slot as a
 * level-6 hand-over and left its id here before reloading; the space game starts from it at once, with no start screen.
 */
const NEXT_KEY = "codeship.seguir";
function goOn(): boolean {
  let id: string | null = null;
  try {
    id = sessionStorage.getItem(NEXT_KEY);
    sessionStorage.removeItem(NEXT_KEY);
  } catch {
    return false;
  }
  const slot = id ? book.list().slots.find((s) => s.id === id) : undefined;
  if (!slot || cannotResume(slot)) return false;
  restoreSettings(slot);
  startSession({ slotId: slot.id, resume: slot });
  performance.mark("codeship-inicio-elegido");
  cubre("espacio");
  void import("./main");
  return true;
}

/**
 * Through the door of the sea of clouds (D112, T88): the 3's page saved the game and left the zone to load here before
 * reloading; the other zone of the 3 starts from it at once, with no start screen.
 */
function goThroughClouds(): boolean {
  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(ZONA_KEY);
    sessionStorage.removeItem(ZONA_KEY);
  } catch {
    return false;
  }
  if (!raw) return false;
  let p: { slot?: string; zona?: ZonaEscena; como?: LlegadaEscena; punto?: string; en?: { x: number; z: number } };
  try {
    p = JSON.parse(raw) as typeof p;
  } catch {
    return false;
  }
  if (p.zona !== "reino" && p.zona !== "isla") return false;
  const slot = p.slot ? book.list().slots.find((s) => s.id === p.slot) : undefined;
  if (slot && !cannotResume(slot)) {
    restoreSettings(slot);
    startSession({ slotId: slot.id, resume: slot });
  } else startSession({ slotId: p.slot ?? book.newSlot(), resume: undefined });
  const en = p.en && Number.isFinite(p.en.x) && Number.isFinite(p.en.z) ? { x: p.en.x, z: p.en.z } : undefined;
  fijarZonaEscena(p.zona, { como: p.como ?? "mapa", ...(p.punto ? { punto: p.punto } : {}), ...(en ? { en } : {}) });
  performance.mark("codeship-inicio-elegido");
  // A7: the cover of the zone she arrives in, with its name.
  cubre("aereo", p.zona);
  void import("./aerial-sanctuary");
  return true;
}

/**
 * From the Sun to the Earth (D168, T126): the first mission ends on Earth, human; until Berón decides where she appears
 * and the missions to reach sanctuary 1 (pendientes.md I5), the 8's page left «terrestre» here before reloading and a
 * new game of the 1 starts at once (the human game as it was), with no start screen. Kept games are not touched.
 */
const FROM_SUN_KEY = "codeship.desde-sol";
function goFromSun(): boolean {
  let to: string | null = null;
  try {
    to = sessionStorage.getItem(FROM_SUN_KEY);
    sessionStorage.removeItem(FROM_SUN_KEY);
  } catch {
    return false;
  }
  // Berón 2026-12-17: the star lake was a dream; she wakes in the ring (the fight building's escenario, its story).
  if (to === "ring") {
    const e = escenario("ring");
    if (!e) return false;
    startSession({ slotId: book.newSlot(), resume: undefined });
    performance.mark("codeship-inicio-elegido");
    fijarHistoria(true);
    // The story is Doménica's, whoever came down from the Sun.
    ponerJugadora(undefined);
    cargarEscenario(e);
    return true;
  }
  const polo = to === "terrestre" ? escenario("polo-dragon") : undefined;
  if (!polo) return false;
  startSession({ slotId: book.newSlot(), resume: undefined });
  performance.mark("codeship-inicio-elegido");
  cargarEscenario(polo);
  return true;
}

/**
 * LOADS AN ESCENARIO ON ITS OWN (Berón 2026-12-16 21:07: «cada escenario debe ser independiente para cargarse
 * directamente desde la portada de inicio»; levels/data/escenarios.ts): its cover, then its page: the 2's ship,
 * the 3's kingdom or island (the same scene, its level or zone fixed first), the 6, the Sun; the 1's (the pole, the
 * savanna, the selva), the plant and the trench floor in src/escena-suelta.ts, without loading their sanctuary first. `seguir`: the 3's zone her game is
 * in (no arrival of the door); `punto`: in the 2's ship, the way point she arrives at (back from a gate's escenario).
 */
function cargarEscenario(e: Escenario, o: { readonly seguir?: boolean; readonly punto?: string } = {}): void {
  cubre(e.nivel, e.id);
  switch (e.carga) {
    case "s2-nave":
      fijarNivelEscena(2);
      if (o.punto) fijarPuntoNave(o.punto);
      return void import("./aerial-sanctuary");
    case "s3-reino":
    case "s3-isla":
      if (!o.seguir) fijarZonaEscena(e.carga === "s3-reino" ? "reino" : "isla", { como: "mapa" });
      return void import("./aerial-sanctuary");
    case "s6":
      return void import("./main");
    case "s8":
      return void import("./santuario-sol");
    case "s1-sabana":
    case "s1-selva":
    case "s1-earth-medium":
    case "s1-polo-dragon":
    case "s1-terreno-polar":
    case "edificio-ring":
    case "s2-planta":
    case "s2-fondo":
    case "s3-nubes":
    case "s4-oasis":
      fijarEscenaSuelta(e.carga);
      return void import("./escena-suelta");
  }
}

/**
 * From an escenario to another of its sanctuary by its own way (out of the trench floor by the gate, from the savanna
 * back to the ice: src/escena-suelta.ts): it saved the slot's id and where to go here before reloading; that escenario
 * starts at once, with no start screen.
 */
function saltoDeEscenario(): boolean {
  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(ESCENARIO_KEY);
    sessionStorage.removeItem(ESCENARIO_KEY);
  } catch {
    return false;
  }
  let p: SaltoEscenario | undefined;
  try {
    p = raw ? (JSON.parse(raw) as SaltoEscenario) : undefined;
  } catch {
    return false;
  }
  const e = escenario(p?.escenario);
  if (!p || !e) return false;
  const slot = p.slot ? book.list().slots.find((s) => s.id === p.slot) : undefined;
  if (slot && !cannotResume(slot)) {
    restoreSettings(slot);
    startSession({ slotId: slot.id, resume: slot });
  } else startSession({ slotId: p.slot ?? book.newSlot(), resume: undefined });
  performance.mark("codeship-inicio-elegido");
  cargarEscenario(e, p.punto ? { punto: p.punto } : {});
  return true;
}

/** The zone of the 3 a game starts in, as far as the start screen knows (aerial-sanctuary.ts `ZONA` decides). */
function zonaInicial(slot: SaveSlot | undefined): ZonaEscena | undefined {
  const q = new URLSearchParams(location.search).get("zona");
  if (q === "isla" || q === "reino") return q;
  const z = slot && isRecord(slot.state) ? slot.state.zona : undefined;
  return z === "isla" || z === "reino" ? z : undefined;
}

const saves: StartSaves = {
  list: () => book.list(),
  why: cannotResume,
  remove: (id) => book.remove(id),
  freeSlot: () => book.newSlot(),
  // Sanctuary 4 opens once a game of 3 has surpassed its 17 giant insects (T21); 2, once a game of 1 surpassed the whale (T22).
  opened: () => [...new Set(book.list().slots.flatMap((s) => (s.level === AERIAL_LEVEL || s.level === MARINO_LEVEL ? aerialOpens(s.state) : s.level === TERRESTRE_LEVEL ? terrestreOpens(s.state) : [])))],
};

/** A game starts, from the sanctuaries' page (an escenario's «Ir») or from Historia (a kept game, a new story). */
function jugar(level: Level, choice: StartChoice): void {
  if (level.state !== "jugable") return;
  // How long the player looked at the start screens is not loading time (tools/experiencia measures from here).
  performance.mark("codeship-inicio-elegido");
  if (choice.kind === "continuar") {
    restoreSettings(choice.slot);
    startSession({ slotId: choice.slot.id, resume: choice.slot });
  } else startSession({ slotId: book.newSlot(), resume: undefined });
  window.removeEventListener("hashchange", alCambiarHash);
  window.removeEventListener("popstate", alCambiarHash);
  for (const p of [portada, start, historia, guerras]) p.close();
  creador?.hide();
  document.body.classList.remove("in-start");
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  // The escenario chosen on the world map (Berón 2026-12-16 21:07), each loaded on its own; with none, the level's own
  // start (its kept game's place; the 3: the zone of her game, `?zona=` or the kingdom).
  const z = level.id === "aereo" ? zonaInicial(choice.kind === "continuar" ? choice.slot : undefined) : undefined;
  // Sanctuary 1's kept game says which escenario its place is in (saves/domain/terrestre-state.ts `escenario`).
  const suyo = choice.kind === "continuar" && isRecord(choice.slot.state) && typeof choice.slot.state.escenario === "string" ? escenario(choice.slot.state.escenario) : undefined;
  const e = choice.escenario ?? suyo ?? (level.id === "aereo" ? escenario(z ?? "reino") : ESCENARIOS_ABIERTOS.find((x) => x.nivel === level.id));
  // Continuing in the zone of the 3 her game is in: where she was (no arrival of the door); a new game in the kingdom
  // starts at its own start (the campus), not at the Mapa's arrival.
  if (e) cargarEscenario(e, { seguir: level.id === "aereo" && e.id === (z ?? "reino") });
}

/**
 * LA ENTRADA AL JUEGO (Berón 2026-12-26; docs/design/portada.md): la portada principal y sus páginas, cada una con su
 * dirección (`#santuarios`, `#historia`, `#guerras`, `#personaje`; sin ella, la portada), así que el «atrás» del móvil vuelve a la
 * portada. Simulación es la página de santuarios (el mapamundi por elementos); Historia, las partidas y los
 * protagonistas; Guerras, la sala del macrocosmos; los catálogos, sus páginas (`?morfologia`, `?personas`, `?guardianes`, `?edificios`).
 */
type Pagina = "portada" | DestinoPortada;
const HASH: Readonly<Record<Pagina, string>> = { portada: "", simulacion: "#santuarios", historia: "#historia", guerras: "#guerras", personaje: "#personaje" };
const paginaDe = (hash: string): Pagina => (Object.entries(HASH).find(([, h]) => h && h === hash)?.[0] as Pagina | undefined) ?? "portada";
function mostrar(p: Pagina): void {
  portada.hide();
  start.hide();
  historia.hide();
  guerras.hide();
  creador?.hide();
  if (p === "personaje") return abrirCreador();
  if (p === "simulacion") start.open();
  else if (p === "historia") historia.open();
  else if (p === "guerras") guerras.open();
  else portada.open();
}
function ir(p: Pagina): void {
  if (location.hash === HASH[p] || (!location.hash && p === "portada")) return mostrar(p);
  // Back to the cover goes back in the history when the page was reached from it, so «atrás» does not loop.
  if (p === "portada" && history.state?.desdePortada) return history.back();
  if (p === "portada") return void (history.replaceState(null, "", location.pathname + location.search), mostrar(p));
  history.pushState({ desdePortada: !location.hash, desdeMenus: true }, "", location.pathname + location.search + HASH[p]);
  mostrar(p);
}
/** The character creator, loaded only when it is asked for (it brings the 3D with it); out of it, to the page it was opened from. */
let creador: import("./ui/creador-personaje").CreadorPersonaje | undefined;
function abrirCreador(): void {
  document.body.classList.add("in-start");
  void import("./ui/creador-personaje").then(
    ({ CreadorPersonaje }) => {
      if (paginaDe(location.hash) !== "personaje") return;
      creador ??= new CreadorPersonaje(document.body, () => (history.state?.desdeMenus ? history.back() : ir("portada")), (modo, id) => {
        if (modo === "libre") eligePersonajeLibre(id);
        else guerras.conHeroe(PROPIO + id);
        ir(modo === "libre" ? "simulacion" : "guerras");
      });
      creador.open();
    },
    () => {
      if (paginaDe(location.hash) !== "personaje") return;
      history.replaceState(null, "", location.pathname + location.search);
      mostrar("portada");
      portada.avisa("No se ha podido cargar el creador de personajes. Comprueba la conexión y vuelve a intentarlo.");
    },
  );
}
const alCambiarHash = () => mostrar(paginaDe(location.hash));
window.addEventListener("popstate", alCambiarHash);
window.addEventListener("hashchange", alCambiarHash);

const portada = new Portada(document.body, (d, elemento) => {
  ir(d);
  if (d === "simulacion" && elemento) start.verElemento(elemento);
});
const start = new StartScreen(document.body, LEVELS, saves, (l, c) => (ponerJugadora(personajeLibre()?.id), jugar(l, c)), ir);
const historia = new Historia(document.body, LEVELS, saves, (l, c) => (ponerJugadora(undefined), jugar(l, c)), ir);
const guerras = new Guerras(document.body, ir, (sala, opciones) => {
  // Loaded only when a war starts; if she has left the page meanwhile, it does not. Back from it, to its page.
  void import("./guerra").then(
    ({ empezarGuerra }) => {
      if (!guerras.visible) return;
      guerras.hide();
      empezarGuerra(sala, () => mostrar("guerras"), opciones);
    },
    () => guerras.avisa("No se ha podido cargar la guerra. Comprueba la conexión y recarga la página."),
  );
});
guerras.propios = () => personajesGuardados().map((p) => ({ id: PROPIO + p.id, nombre: p.nombre, cara: p.cara, receta: p.receta }));
// La galería de morfología (docs/design/morfologia.md), una escena de desarrollo: `?morfologia` (o `?morfologia=<id>`).
if (new URLSearchParams(location.search).has("morfologia")) void import("./morfologia-galeria");
// El catálogo de humanos (personas-galeria.ts), otra escena de desarrollo: `?personas` (o `?personas=<nombre>&anim=<id>`).
else if (new URLSearchParams(location.search).has("personas")) void import("./personas-galeria");
// El de guardianes, insignias y Wendigos (guardianes-galeria.ts): `?guardianes` (o `?guardianes=<id>&modo=<id>`).
else if (new URLSearchParams(location.search).has("guardianes")) void import("./guardianes-galeria");
// El catálogo de edificios (edificios-galeria.ts): `?edificios` (o `?edificios=<id>&sala=<id>`).
else if (new URLSearchParams(location.search).has("edificios")) void import("./edificios-galeria");
else if (!goOn() && !goThroughClouds() && !goFromSun() && !saltoDeEscenario()) mostrar(paginaDe(location.hash));
performance.mark("codeship-inicio");
// Test hook, only in dev builds or with `?prueba` (tools/experiencia/inicio.mjs reads the map's view).
if (import.meta.env.DEV || new URLSearchParams(location.search).has("prueba")) Object.assign(window as unknown as Record<string, unknown>, { codeshipInicio: start, codeshipPortada: { ir, portada, historia, guerras } });
