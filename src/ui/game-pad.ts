import { ActionPad, swallowGhostClick, type ActionPadButton, type PadExtra, type PadKey } from "./action-pad";
import { RootMenu, type Interaction } from "./root-menu";
import { ICON } from "./icons";
import { SpellPad, STICK_ICON } from "./spell-pad";
import type { PadGrimorio } from "./spell-pad-model";

export type { PadGrimorio, PadHechizo, PadOpcion } from "./spell-pad-model";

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
  /**
   * The grimorio (T23): with it, the switch between the sticks shows; a tap goes to the spells mode (T55, D50: the sticks
   * hide and the spells fill the pad's area, ui/spell-pad.ts) and another comes back.
   */
  readonly grimorio?: PadGrimorio;
  /** The scene's own window, on its button over the grimorio's switch (the polo's «Fauna»). */
  readonly extra?: PadExtra;
}

/** The switch's key (H, «hechizos»). */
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

// --- The grimorio (T23; Berón 2026-12-07 17:53) and the spells mode (T55, D50) ---------------------------------------
/**
 * Berón (2026-12-10 19:03): «es muy importante mostrar directamente la mayoría de hechizos… quizás incluso se pueden
 * ocultar los joysticks y pasar a llenar de botones el área de los mandos». The switch between the sticks (H) changes
 * between two modes: «Mover» (the sticks and the Switch's buttons, as always) and «Hechizos» (the sticks and their rings
 * hide, the spells fill the pad's area with their filters and selectors: ui/spell-pad.ts). `body.in-grimorio` while in
 * the spells mode.
 */
let grimOpen = false;
let grimTimer: number | undefined;
let spells: SpellPad | undefined;

/** The switch between the sticks: shown when the level has a grimorio; lit while in the spells mode. */
function syncToggle(): void {
  if (!pad) return;
  const g = current?.grimorio;
  pad.toggle(
    g
      ? {
          label: grimOpen ? "Mover" : "Hechizos",
          aria: grimOpen
            ? "Volver a mover: vuelven los joysticks y los botones del mando"
            : `Hechizos: se ocultan los joysticks y el área del mando se llena con tus hechizos (${g.conocidos().length})`,
          icon: grimOpen ? STICK_ICON : ICON.grimorio,
          key: GRIMORIO_KEY,
          on: grimOpen,
          energy: g.energia(),
          energyLabel: `Energía mágica ${Math.round(g.energia() * 100)} %`,
          press: () => setGrimorio(!grimOpen),
        }
      : undefined,
  );
}

/**
 * The cooldowns, the state spells and the energy (its bar and the switch's ring), a few times a second while in the
 * spells mode. T56 (D54: «no la veo»): the ring round the switch follows the energy while she moves too (twice a second).
 */
function tickGrimorio(): void {
  if (!pad || !current?.grimorio) return;
  if (grimOpen) spells?.tick();
  syncToggle();
}
let ringTimer: number | undefined;
function keepRing(): void {
  if (ringTimer === undefined && current?.grimorio) ringTimer = window.setInterval(() => !grimOpen && tickGrimorio(), 500);
}

/** To the spells mode or back to moving. */
function setGrimorio(on: boolean): void {
  const g = current?.grimorio;
  if (on && !g) return;
  if (on === grimOpen) return;
  grimOpen = on;
  document.body.classList.toggle("in-grimorio", on);
  pad?.el.classList.toggle("hechizos", on);
  if (grimTimer !== undefined) window.clearInterval(grimTimer);
  grimTimer = undefined;
  if (on && pad && !spells) {
    const p = pad;
    spells = new SpellPad(p.el, (e) => swallowGhostClick(p.el, e));
    p.adopt(spells.el);
  }
  spells?.open(on ? g : undefined);
  if (on) grimTimer = window.setInterval(tickGrimorio, 150);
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
    pad.extra(s.extra);
    keepRing();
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

  /** To the spells mode or back to moving (its switch, or the key H). */
  grimorio(on: boolean): void {
    setGrimorio(on);
  },

  /** Is the spells mode on now? */
  get grimorioOpen(): boolean {
    return grimOpen;
  },

  /** The spells she knows changed (she learnt one, a state spell went on or off): their buttons again. */
  refreshGrimorio(): void {
    if (grimOpen) spells?.render();
    syncToggle();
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
