import { RootMenu } from "./root-menu";
import { ICON } from "./icons";
import { onCloseRequest, windowState } from "./hud-windows";
import { RETO_ACTS, chooseReto, retoButton } from "./interaction";
import { RetoPicker } from "./reto-picker";
import { retosWord, type RetoTag } from "@modules/chores/domain/palabra";

/** The label of a card's button (its keyboard hint left out). */
const label = (b: HTMLButtonElement) => b.dataset.title ?? [...b.childNodes].filter((n) => n.nodeName !== "KBD").map((n) => n.textContent).join("").trim();

/**
 * What a card's challenge button tells of its challenge, for its one word (chores/domain/palabra.ts): a `data-palabra`
 * if the card sets one, the chore's id of «chore:<id>» / «brazo:<id>», its title and the machine's name.
 */
const tagOf = (b: HTMLButtonElement, place: string): RetoTag => {
  const act = b.dataset.act ?? "";
  return { palabra: b.dataset.palabra, id: /^(chore|brazo):/.test(act) ? act : undefined, title: label(b), place };
};

/**
 * The card's button as it is now. A card draws itself again when what it says changes (in the cuartel when the trainer
 * on shift comes or goes, aerial-sanctuary.ts renderCard): a button taken when the choice opened is then out of the
 * page and its click reached nobody (PX-47 on CI run 50228426346: «Practicar el acople» did nothing). The same button
 * is found again by what it does; a greyed one is not tapped.
 */
export function vivo(card: HTMLElement, b: HTMLButtonElement): HTMLButtonElement | undefined {
  if (b.isConnected) return b;
  const same = [...card.querySelectorAll<HTMLButtonElement>(RETO_ACTS)].find((n) => n.dataset.act === b.dataset.act && n.dataset.reto === b.dataset.reto);
  return same && !same.disabled ? same : undefined;
}

/** The cards of a machine or an area she is at, in every vehicle (walk-room.ts, station-interior.ts). */
const CARD = ".cab-machine";

/**
 * The machine's orange button (reglas.md §5.8, Berón 2026-11-18 and 11-19), the same rule as sanctuary 1's things: a
 * machine whose card gives challenges reads «Reto: <máquina>» and goes through `chooseReto` (one challenge opens
 * straight away; several, or one that is locked, show the choice, RetoPicker, greyed with why). Its card's other
 * buttons (a screen, a hatch) are one more option of that choice, «Ver la máquina». A machine without challenges
 * (a hatch, a screen, a lift) keeps its card: the button, named after it, shows it, and while it is shown it is the X
 * that hides it. The card never opens on its own; another machine (or none) hides it again, so walking on never pops
 * one up. Hidden or shown with body.panel-on (root-menu.css), so the modes keep drawing their cards as before.
 */
export class MachinePanel {
  private on = false;
  private key = "";
  private readonly picker: RetoPicker;

  constructor(root: HTMLElement = document.body) {
    this.picker = new RetoPicker(root);
    onCloseRequest("panel", () => this.set(false));
  }

  /** Each frame: is there a card to show, and is it still the same machine's? */
  tick(): void {
    const card = [...document.querySelectorAll<HTMLElement>(`${CARD}:not(.hidden)`)].find((c) => !c.parentElement?.closest(".hidden"));
    const key = card ? (card.querySelector(".cm-head b")?.textContent ?? "?") : "";
    if (key !== this.key) {
      this.key = key;
      this.set(false);
      if (this.picker.isOpen) this.picker.close();
    }
    const toggle = () => this.set(!this.on);
    const name = key === "?" ? "Panel" : key;
    const retos = card ? [...card.querySelectorAll<HTMLButtonElement>(RETO_ACTS)] : [];
    if (!card) return RootMenu.interact(undefined);
    if (!retos.length || this.on) return RootMenu.interact(retos.length ? retoButton(name, toggle, true) : { icon: ICON.machine, label: name, open: this.on, onClick: toggle });
    RootMenu.interact(retoButton(name, () => this.choose(card, name, retos), this.picker.isOpen, retosWord(retos.map((b) => tagOf(b, name)))));
  }

  /** The orange button of a machine with challenges: its challenges, and its card if it has more to do. */
  private choose(card: HTMLElement, name: string, retos: HTMLButtonElement[]): void {
    if (this.picker.isOpen) return this.picker.close();
    const text = (sel: string) => card.querySelector(sel)?.textContent?.replace(/\s+/g, " ").trim() || undefined;
    const options = retos.map((b) => ({
      title: label(b),
      detail: b.dataset.detail ?? text(".cm-who") ?? text(".cm-head small") ?? "",
      ...(b.disabled ? { locked: b.dataset.why ?? text(".cm-why") ?? "No disponible ahora" } : {}),
      run: () => vivo(card, b)?.click(),
    }));
    const others = [...card.querySelectorAll<HTMLButtonElement>("button")].filter((b) => !b.disabled && !retos.includes(b));
    if (others.length) options.push({ title: "Ver la máquina", detail: others.map(label).join(" · "), run: () => this.set(true) });
    chooseReto(this.picker, name, options);
  }
  /**
   * T119 (D157): put away (the card and the choice of challenge), e.g. when she goes through a gate from its card: the
   * ship stops drawing, and a card left on (body.panel-on) would hide the pad in the scene behind it.
   */
  close(): void {
    if (this.picker.isOpen) this.picker.close();
    this.set(false);
    this.key = "";
  }

  private set(on: boolean): void {
    if (on === this.on) return;
    this.on = on;
    document.body.classList.toggle("panel-on", on);
    windowState("panel", on);
  }
}
