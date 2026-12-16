import { LEVELS } from "@modules/levels/data/levels";
import type { SaveSlot } from "@modules/saves/domain/save-slot";
import { isRecord } from "@core/snapshot";
import { cannotResume, savedGames, startSession } from "./adapters/storage/saved-games";
import { AERIAL_LEVEL, MARINO_LEVEL, aerialOpens } from "@modules/saves/domain/aerial-state";
import { ZONA_KEY, fijarNivelEscena, fijarZonaEscena, type LlegadaEscena, type ZonaEscena } from "./nivel-escena";
import { TERRESTRE_LEVEL, terrestreOpens } from "@modules/saves/domain/terrestre-state";
import { showLoading } from "./ui/loading-screen";
import { StartScreen } from "./ui/start-screen";
import { withMagnate } from "./ui/settings-magnate";
import { fijarLugarInicial } from "./ui/lugar-inicio";

/**
 * The page's entry: the start screen first, on every load (Berón, 2026-11-18; docs/design/santuario3-iniciacion.md
 * §5), and the game only once a level is chosen: the space sanctuary (6, main.ts), the aerial one (3,
 * aerial-sanctuary.ts, docs/design/santuario3-escena.md), the marine one (2: the same scene in the ship of water,
 * src/nivel-escena.ts) or the Sun (8, santuario-sol.ts, docs/design/santuario8-sol.md). The games
 * are saved on this device (docs/design/partidas.md): «Continuar» resumes the newest one, and the screen's gear
 * lists them (choose, delete) with «Jugar sin partida guardada».
 */
const book = savedGames();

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
  showLoading("espacio");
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
  showLoading("aereo", document.body, p.zona);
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
  if (to !== "terrestre") return false;
  startSession({ slotId: book.newSlot(), resume: undefined });
  performance.mark("codeship-inicio-elegido");
  showLoading("terrestre");
  void import("./sanctuary-one");
  return true;
}

/** The zone of the 3 a game starts in, as far as the start screen knows (aerial-sanctuary.ts `ZONA` decides). */
function zonaInicial(slot: SaveSlot | undefined): ZonaEscena | undefined {
  const q = new URLSearchParams(location.search).get("zona");
  if (q === "isla" || q === "reino") return q;
  const z = slot && isRecord(slot.state) ? slot.state.zona : undefined;
  return z === "isla" || z === "reino" ? z : undefined;
}

const start = new StartScreen(
  document.body,
  LEVELS,
  {
    list: () => book.list(),
    why: cannotResume,
    remove: (id) => book.remove(id),
    freeSlot: () => book.newSlot(),
    // Sanctuary 4 opens once a game of 3 has surpassed its 17 giant insects (T21); 2, once a game of 1 surpassed the whale (T22).
    opened: () => [...new Set(book.list().slots.flatMap((s) => (s.level === AERIAL_LEVEL || s.level === MARINO_LEVEL ? aerialOpens(s.state) : s.level === TERRESTRE_LEVEL ? terrestreOpens(s.state) : [])))],
  },
  (level, choice) => {
    if (level.id !== "espacio" && level.id !== "aereo" && level.id !== "marino" && level.id !== "terrestre" && level.id !== "sol") return;
    // How long the player looked at the start screen is not loading time (tools/experiencia measures from here).
    performance.mark("codeship-inicio-elegido");
    if (choice.kind === "continuar") {
      restoreSettings(choice.slot);
      startSession({ slotId: choice.slot.id, resume: choice.slot });
    } else startSession({ slotId: book.newSlot(), resume: undefined });
    start.close();
    // A place chosen on the world map (Berón 2026-12-16): the scene goes there on its first frame; the 3 loads its zone.
    const lugar = choice.lugar;
    if (lugar) {
      fijarLugarInicial(level.id, lugar.id);
      if (level.id === "aereo" && lugar.zona) fijarZonaEscena(lugar.zona, { como: "mapa", ...(lugar.punto ? { punto: lugar.punto } : {}) });
    }
    // Every sanctuary its loading screen until its first frame (reglas.md §5.3: all sanctuaries equivalent).
    // A7: the cover of the area where she starts (the 3: the zone of her game, `?zona=` or the kingdom).
    showLoading(level.id, document.body, level.id === "aereo" ? (lugar?.zona ?? zonaInicial(choice.kind === "continuar" ? choice.slot : undefined)) : undefined);
    // The 2 (D61, T61) is the aerial scene too, inside the ship of water: its level is fixed before it loads.
    if (level.id === "marino") fijarNivelEscena(2);
    // The 8 (D167, T125): the Sun's photosphere, src/santuario-sol.ts.
    void (level.id === "aereo" || level.id === "marino" ? import("./aerial-sanctuary") : level.id === "terrestre" ? import("./sanctuary-one") : level.id === "sol" ? import("./santuario-sol") : import("./main"));
  },
);
// La galería de morfología (docs/design/morfologia.md), una escena de desarrollo: `?morfologia` (o `?morfologia=<id>`).
if (new URLSearchParams(location.search).has("morfologia")) void import("./morfologia-galeria");
else if (!goOn() && !goThroughClouds() && !goFromSun()) start.open();
performance.mark("codeship-inicio");
// Test hook, only in dev builds or with `?prueba` (tools/experiencia/inicio.mjs reads the map's view).
if (import.meta.env.DEV || new URLSearchParams(location.search).has("prueba")) (window as unknown as { codeshipInicio: StartScreen }).codeshipInicio = start;
