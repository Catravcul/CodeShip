import { ActionPad, type ActionPadButton, type PadKey } from "./action-pad";
import { RootMenu, type Interaction } from "./root-menu";
import { ICON } from "./icons";
import { spellIcon } from "./spell-icons";

/** A level's own button (Correr, Saltar, Trepar): what it does when pressed (a toggle or a hold also when let go). */
export interface PadMove extends ActionPadButton {
  run(on: boolean): void;
}

/**
 * What the Switch pad does in a level (reglas.md §5.7–5.8, Berón 2026-11-19: «un solo sistema para todos los
 * niveles»). The general buttons are the same everywhere: the left D-pad ↑ / ↓ zoom, «+» the level's list of things
 * to do (Misiones in sanctuaries 1 and 3, Tareas in the ships), «−» the Mapa (once Áreas), capture the view (1.ª / 3.ª
 * persona), home the general settings. A level adds its moves (Correr, Saltar, Trepar where there is gravity); a
 * button a level does not use is faded.
 */
export interface PadSetup {
  /** D-pad ↑ (+1) / ↓ (−1) held, 0 let go. */
  zoom?(dir: -1 | 0 | 1): void;
  /** «+»: the level's list (its name on the button). */
  readonly plus?: { readonly label: string; open(): void };
  /** «−»: the Mapa (once «Áreas»). */
  areas?(): void;
  /** Capture: Vista. */
  view?(): void;
  /** Home: the general settings. */
  home?(): void;
  /** The level's moves on A, B, X… */
  readonly moves?: readonly PadMove[];
  /** True while something is on top of the level (a challenge): only the zoom answers. */
  paused?(): boolean;
  /** The grimorio (T23): with it, the switch between the sticks shows and swaps the right-hand buttons for spells. */
  readonly grimorio?: PadGrimorio;
}

/**
 * What the pad needs of a level's grimorio (magia/domain/grimorio.ts): the spells she knows, each one's cooldown, the
 * magic energy left, and casting one.
 */
export interface PadGrimorio {
  conocidos(): readonly { readonly id: string; readonly nombre: string; readonly efecto: string }[];
  /** What is left of its cooldown (1 just cast, 0 ready), the seconds, and whether it can be cast now. */
  estado(id: string): { readonly fraccion: number; readonly falta: number; readonly listo: boolean };
  energia(): number;
  lanzar(id: string): void;
  /** Opened or closed (the level may say so). */
  abierto?(on: boolean): void;
}

/**
 * The spells' slots on the right-hand buttons (the inner ring first, then the shoulders) and their keys (1–8). With
 * more than eight, ◀ ▶ on the left D-pad turn the page.
 */
export const SPELL_SLOTS = ["A", "X", "Y", "B", "R", "L", "ZR", "ZL"] as const;
/** The grimorio's switch key (H, «hechizos»). */
export const GRIMORIO_KEY = "KeyH";

/** The general buttons' jobs and keys, the same in every level. */
const GENERAL: Readonly<Record<"up" | "down" | "+" | "-" | "capture" | "home", Omit<ActionPadButton, "letter">>> = {
  up: { label: "Acercar", hold: true, key: "Equal" },
  down: { label: "Alejar", hold: true, key: "Minus" },
  "+": { label: "Misiones" },
  "-": { label: "Mapa" },
  capture: { label: "Vista" },
  home: { label: "Ajustes" },
};

let pad: ActionPad | undefined;
let owner: unknown;
/** What every level of a game shares (the ships: Áreas and the settings live in main.ts); a level's own setup wins. */
let shared: PadSetup = {};

/** What is at hand now (RootMenu.interact): its button is Y, orange (Berón 2026-11-20). */
let interaction: Interaction | undefined;
/** The setup the pad has now. */
let current: PadSetup | undefined;
// Under the Y one word: what the challenge is about («Cocina», «Boxeo»: Berón 2026-11-25, chores/domain/palabra.ts),
// or the machine's name; «Cerrar» while its card is open, like the other buttons (Berón 2026-11-20); its full name
// stays its accessible name.
/** A machine's name on Y, in one word too: «Volar: estación…» → «Volar», «Puesto del comandante» → «Puesto». */
const oneWord = (label: string) => {
  const head = (label.split(":")[0] ?? "").trim();
  return head.length > 10 ? (head.split(/\s+/)[0] ?? head) : head;
};
const yButton = (): ActionPadButton | undefined =>
  interaction
    ? {
        letter: "Y",
        label: interaction.open ? "Cerrar" : (interaction.word ?? oneWord(interaction.label)),
        aria: interaction.open ? `Cerrar: ${interaction.label}` : interaction.label,
        key: "KeyE",
        alert: true,
      }
    : undefined;

function buttons(s: PadSetup): ActionPadButton[] {
  const out: ActionPadButton[] = [...(s.moves ?? []).map(({ run: _r, ...b }) => b)];
  const y = yButton();
  if (y && !out.some((b) => b.letter === "Y")) out.push(y);
  const add = (k: keyof typeof GENERAL, on: unknown, label?: string) => on && out.push({ letter: k, ...GENERAL[k], ...(label ? { label } : {}) });
  add("up", s.zoom);
  add("down", s.zoom);
  add("+", s.plus, s.plus?.label);
  add("-", s.areas);
  add("capture", s.view);
  add("home", s.home);
  return out;
}

// --- The grimorio (T23; Berón 2026-12-07 17:53) ------------------------------------------------------------------------
let grimOpen = false;
let grimPage = 0;
let grimTimer: number | undefined;

/** The switch between the sticks: shown when the level has a grimorio; lit while it is open. */
function syncToggle(): void {
  if (!pad) return;
  const g = current?.grimorio;
  pad.toggle(
    g
      ? {
          label: grimOpen ? "Mando" : "Grimorio",
          aria: grimOpen ? "Cerrar el grimorio: vuelven los botones del mando" : `Abrir el grimorio: los botones de la derecha pasan a ser tus hechizos (${g.conocidos().length})`,
          icon: ICON.grimorio,
          key: GRIMORIO_KEY,
          on: grimOpen,
          energy: g.energia(),
          press: () => setGrimorio(!grimOpen),
        }
      : undefined,
  );
}

/** The spells of the page on the right-hand buttons (and ◀ ▶ to turn it when there are more than eight). */
function layGrimorio(): void {
  const g = current?.grimorio;
  if (!pad || !g || !grimOpen) return;
  const all = g.conocidos();
  const pages = Math.max(1, Math.ceil(all.length / SPELL_SLOTS.length));
  grimPage = Math.min(grimPage, pages - 1);
  const page = all.slice(grimPage * SPELL_SLOTS.length, (grimPage + 1) * SPELL_SLOTS.length);
  const out: ActionPadButton[] = SPELL_SLOTS.map((letter, i) => {
    const h = page[i];
    if (!h) return { letter, label: "", blank: true, ...(i === 0 && !all.length ? { aria: "El grimorio está vacío: aún no conoces hechizos" } : {}) };
    const short = h.nombre.split(" ")[0]!.length > 9 ? h.nombre.split(" ")[0]! : h.nombre.length > 11 ? h.nombre.split(" ")[0]! : h.nombre;
    return { letter, label: short, aria: `Hechizo «${h.nombre}»: ${h.efecto}`, icon: spellIcon(h.id), key: `Digit${i + 1}` };
  });
  if (pages > 1) {
    out.push({ letter: "left", label: "Página", aria: `Hechizos: página anterior (${grimPage + 1} de ${pages})`, key: "Comma" });
    out.push({ letter: "right", label: "Página", aria: `Hechizos: página siguiente (${grimPage + 1} de ${pages})`, key: "Period" });
  }
  pad.overlay(out, (k) => {
    if (k === "left" || k === "right") {
      grimPage = (grimPage + (k === "left" ? pages - 1 : 1)) % pages;
      return layGrimorio();
    }
    const h = page[SPELL_SLOTS.indexOf(k as (typeof SPELL_SLOTS)[number])];
    if (h) g.lanzar(h.id);
    tickGrimorio();
  });
  tickGrimorio();
}

/** Each spell's cooldown and the energy ring, a few times a second while it is open. */
function tickGrimorio(): void {
  const g = current?.grimorio;
  if (!pad || !g || !grimOpen) return;
  const all = g.conocidos();
  const page = all.slice(grimPage * SPELL_SLOTS.length, (grimPage + 1) * SPELL_SLOTS.length);
  page.forEach((h, i) => {
    const e = g.estado(h.id);
    pad!.cooldown(SPELL_SLOTS[i]!, e.fraccion, e.falta > 0.05 ? `${Math.ceil(e.falta)}` : "", e.listo);
  });
  syncToggle();
}

/** Open or close the grimorio: the right-hand buttons become the spells she knows, and come back. */
function setGrimorio(on: boolean): void {
  const g = current?.grimorio;
  if (on && !g) return;
  if (on === grimOpen) return;
  grimOpen = on;
  document.body.classList.toggle("in-grimorio", on);
  if (grimTimer !== undefined) window.clearInterval(grimTimer);
  grimTimer = undefined;
  if (on) {
    layGrimorio();
    grimTimer = window.setInterval(tickGrimorio, 150);
  } else pad?.overlay(undefined);
  syncToggle();
  g?.abierto?.(on);
}

function press(s: PadSetup, k: PadKey, on: boolean): void {
  if (k === "up" || k === "down") return s.zoom?.(on ? (k === "up" ? 1 : -1) : 0);
  if (s.paused?.()) return;
  if (k === "+") return s.plus?.open();
  if (k === "-") return s.areas?.();
  if (k === "capture") return s.view?.();
  if (k === "home") return s.home?.();
  if (k === "Y" && interaction) return interaction.onClick();
  s.moves?.find((m) => m.letter === k)?.run(on);
}

/**
 * The one Switch pad of a game, shared by its levels and scenes. A scene that she walks in takes it (`use`) when she
 * enters and lets it go (`release`) when she leaves; with no scene on it, it is hidden (a console's screen, flying).
 */
export const GamePad = {
  /** What every scene of this game shares (set once, e.g. Áreas and the settings of the ships' main.ts). */
  share(s: PadSetup): void {
    shared = s;
  },

  /** The pad now belongs to `who`, with these jobs. */
  use(root: HTMLElement, who: unknown, own: PadSetup): ActionPad {
    const s: PadSetup = { ...shared, ...own };
    owner = who;
    current = s;
    interaction = RootMenu.interaction;
    // A new owner: the grimorio closes (the next one opens it itself if it has one).
    if (grimOpen) setGrimorio(false);
    if (!pad) pad = new ActionPad(root, buttons(s), (k, on) => press(s, k, on));
    else pad.configure(buttons(s), (k, on) => press(s, k, on));
    syncToggle();
    pad.show(true);
    RootMenu.syncAll();
    return pad;
  },

  /** `who` leaves: the pad hides (unless another scene took it meanwhile). */
  release(who: unknown): void {
    if (owner !== who || !pad) return;
    if (grimOpen) setGrimorio(false);
    owner = undefined;
    pad.show(false);
    RootMenu.syncAll();
  },

  /** Open or close the grimorio (its switch, or the key H). */
  grimorio(on: boolean): void {
    setGrimorio(on);
  },

  /** Is the grimorio open now? */
  get grimorioOpen(): boolean {
    return grimOpen;
  },

  /** The spells she knows changed (she learnt one): their buttons again. */
  refreshGrimorio(): void {
    if (grimOpen) layGrimorio();
    else syncToggle();
  },

  /** The pad, if a scene has it now. */
  get pad(): ActionPad | undefined {
    return owner !== undefined ? pad : undefined;
  },
};

// The interaction button lives on Y while the pad is out (the orange button under the root stays hidden then).
RootMenu.padInteract = (i) => {
  const same = i === interaction || (!!i && !!interaction && i.label === interaction.label && i.word === interaction.word && !!i.open === !!interaction.open);
  interaction = i;
  if (same || !pad || !current || owner === undefined) return;
  // A level's own Y (none yet) would win; the interaction only fills a free Y.
  if (current.moves?.some((m) => m.letter === "Y")) return;
  pad.setButton("Y", yButton());
};
