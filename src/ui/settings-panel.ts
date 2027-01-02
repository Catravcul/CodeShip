import { REAL_ONLY } from "@core/realism";
import type { GameSettings, StartCamera } from "@modules/settings/domain/settings";
import { START_CAMERAS, ANIMALS_PER_PERSON, INSECTS_PER_PERSON, PULPO_MINUTES, ABEJA_MINUTES, CERDO_MINUTES, WOOD_GRIDS } from "@modules/settings/domain/settings";
import { DETALLES_MUNDO } from "@modules/settings/domain/detalle";
import { MAGNATE_TEXT } from "@modules/magia/data/hechizos";
import { DETALLE_NOMBRE, DETALLE_TEXT, FONDO_ILUMINADO_TEXT, INTERIORES_UNIDOS_TEXT, MISIONES_LIBRES_TEXT, SOMBRAS_TEXT } from "./settings-magnate";
import { settings } from "./settings-store";
import { fullscreenRowHtml, onFullscreenChange, startFullscreen, toggleFullscreen } from "./pantalla-completa";
import "./settings.css";

const CAMERA_LABEL: Readonly<Record<StartCamera, string>> = { cabina: "Cabina (1ª persona)", exterior: "Exterior (3ª persona)", ventral: "Ventral", trasera: "Trasera" };

interface Row {
  key: keyof GameSettings;
  label: string;
  help: string;
  value(s: GameSettings): string;
  next(s: GameSettings): GameSettings[keyof GameSettings];
}

/**
 * A setting kept by another module (e.g. the answer mode of order challenges, kept by duel-view.ts like
 * the challenge view): it adds its own row with `SettingsPanel.addRow`.
 */
export interface ExtraRow {
  id: string;
  label: string;
  help: string;
  value(): string;
  /** Change to the next value. */
  next(): void;
  /** For on/off settings: read as a switch. */
  on?(): boolean;
}

/** Set by vite.config.ts at build time (short commit · date): which version this is, shown under the settings. */
declare const __BUILD_LABEL__: string | undefined;
export const BUILD_LABEL = typeof __BUILD_LABEL__ === "string" ? __BUILD_LABEL__ : "desarrollo";

const yes = (b: boolean) => (b ? "Sí" : "No");

const ROWS: readonly Row[] = [
  { key: "names", label: "Nombres", help: "Nombres del Sol, los planetas y los asteroides sobre la vista de vuelo", value: (s) => yes(s.names), next: (s) => !s.names },
  { key: "keyboardHelp", label: "Ayuda de teclado", help: "Las teclas de cada acción («K desacopla») y la tarjeta de controles", value: (s) => yes(s.keyboardHelp), next: (s) => !s.keyboardHelp },
  { key: "challengeView", label: "Vista de retos", help: "Retos en panel o flotando sobre la escena (HUD)", value: (s) => (s.challengeView === "hud" ? "HUD" : "Panel"), next: (s) => (s.challengeView === "hud" ? "panel" : "hud") },
  { key: "camera", label: "Cámara al pilotar", help: "La cámara con la que empieza el vuelo al sentarse", value: (s) => CAMERA_LABEL[s.camera], next: (s) => START_CAMERAS[(START_CAMERAS.indexOf(s.camera) + 1) % START_CAMERAS.length]! },
  { key: "walkView", label: "Vista a pie", help: `Cómo se ve al moverte por el puente, el habitáculo, ${REAL_ONLY ? "las cubiertas de la nave" : "el anillo"} y la estación (el ojo la cambia en cada visita)`, value: (s) => (s.walkView === "tercera" ? "3ª persona" : "1ª persona"), next: (s) => (s.walkView === "tercera" ? "primera" : "tercera") },
  {
    key: "interiorScale",
    label: "Escala de interiores",
    help: "Real (1×): naves y módulos a su tamaño de verdad · Cómoda (1,5×): salas y máquinas más grandes para verlas en el móvil. Se aplica al volver a cargar el juego",
    value: (s) => (s.interiorScale === "real" ? "Real (1×)" : "Cómoda (1,5×)"),
    next: (s) => (s.interiorScale === "real" ? "comoda" : "real"),
  },
  {
    key: "spacing",
    label: "Separación",
    help: "Real: cada cosa donde la ponen los datos · Amplia (2 m): las salas se alargan hasta que entre dos cosas que se usan haya 2 m. Se aplica al volver a cargar el juego",
    value: (s) => (s.spacing === "real" ? "Real" : "Amplia (2 m)"),
    next: (s) => (s.spacing === "real" ? "amplia" : "real"),
  },
  {
    key: "woodGrid",
    label: "Rejilla de madera",
    help: "Santuario 1: un poste y una viga de madera cada 4, 8 o 16 m en los troncos y las ramas de los árboles, para orientarse nadando; o solo las esquinas y los niveles. Se aplica al volver a cargar el juego",
    value: (s) => (s.woodGrid === "no" ? "Solo esquinas" : `Cada ${s.woodGrid} m`),
    next: (s) => WOOD_GRIDS[(WOOD_GRIDS.indexOf(s.woodGrid) + 1) % WOOD_GRIDS.length]!,
  },
  {
    key: "animalsPerPerson",
    label: "Animales por persona",
    help: "Todos los santuarios: cuántos animales viven en cada uno por cada persona (Cold Sanctuary pone 3), repartidos entre presas, intermedios y depredadores. Más animales piden más al móvil. Se aplica al volver a cargar el juego",
    value: (s) => s.animalsPerPerson,
    next: (s) => ANIMALS_PER_PERSON[(ANIMALS_PER_PERSON.indexOf(s.animalsPerPerson) + 1) % ANIMALS_PER_PERSON.length]!,
  },
  {
    key: "insectsPerPerson",
    label: "Insectos gigantes por persona",
    help: "Santuario 3: cuántos insectos gigantes viven dentro de la pirámide por cada persona (con 1, uno de cada especie; cada colonia cuenta como uno). Más insectos piden más al móvil. Se aplica al volver a cargar el juego",
    value: (s) => s.insectsPerPerson,
    next: (s) => INSECTS_PER_PERSON[(INSECTS_PER_PERSON.indexOf(s.insectsPerPerson) + 1) % INSECTS_PER_PERSON.length]!,
  },
  {
    key: "pulpoMinutes",
    label: "Huevo de pulpo",
    help: "Cuánto tarda en nacer el pulpo gigante, pasando por sus estadios (se mudó del santuario 1 al 2: D66). Para verlo, 1 o 3 minutos; como sería en el juego, 2 horas",
    value: (s) => (s.pulpoMinutes === "120" ? "2 horas" : `${s.pulpoMinutes} min`),
    next: (s) => PULPO_MINUTES[(PULPO_MINUTES.indexOf(s.pulpoMinutes) + 1) % PULPO_MINUTES.length]!,
  },
  {
    key: "cerdoMinutes",
    label: "Gestación del cerdo",
    help: "Santuario 1: cuánto tarda el cerdo gigante en pasar de embrión a lechón en su bolsa de la esfera de agua (114 días reales), por sus estadios. Para verlo, 1 o 3 minutos; como sería en el juego, 2 horas",
    value: (s) => (s.cerdoMinutes === "120" ? "2 horas" : `${s.cerdoMinutes} min`),
    next: (s) => CERDO_MINUTES[(CERDO_MINUTES.indexOf(s.cerdoMinutes) + 1) % CERDO_MINUTES.length]!,
  },
  {
    key: "abejaMinutes",
    label: "Duración del desarrollo de la abeja",
    help: "Santuario 3: cuánto tarda la abeja de la pupa, en el centro de la pirámide, en pasar de huevo a adulta (19 días reales), por sus fases. Para verlo, 1 o 3 minutos; despacio, 2 horas",
    value: (s) => (s.abejaMinutes === "120" ? "2 horas" : `${s.abejaMinutes} min`),
    next: (s) => ABEJA_MINUTES[(ABEJA_MINUTES.indexOf(s.abejaMinutes) + 1) % ABEJA_MINUTES.length]!,
  },
  {
    key: "grimorioMagnate",
    label: "Grimorio magnate",
    help: MAGNATE_TEXT,
    value: (s) => yes(s.grimorioMagnate),
    next: (s) => !s.grimorioMagnate,
  },
  {
    key: "fondoIluminado",
    label: "Fondo iluminado",
    help: FONDO_ILUMINADO_TEXT,
    value: (s) => yes(s.fondoIluminado),
    next: (s) => !s.fondoIluminado,
  },
  {
    key: "misionesLibres",
    label: "Misiones libres",
    help: MISIONES_LIBRES_TEXT,
    value: (s) => yes(s.misionesLibres),
    next: (s) => !s.misionesLibres,
  },
  {
    key: "interioresUnidos",
    label: "Interiores unidos",
    help: INTERIORES_UNIDOS_TEXT,
    value: (s) => yes(s.interioresUnidos),
    next: (s) => !s.interioresUnidos,
  },
  {
    key: "detalleMundo",
    label: "Detalle del mundo",
    help: DETALLE_TEXT,
    value: (s) => DETALLE_NOMBRE[s.detalleMundo],
    next: (s) => DETALLES_MUNDO[(DETALLES_MUNDO.indexOf(s.detalleMundo) + 1) % DETALLES_MUNDO.length]!,
  },
  {
    key: "sombras",
    label: "Sombras",
    help: SOMBRAS_TEXT,
    value: (s) => yes(s.sombras),
    next: (s) => !s.sombras,
  },
  { key: "sound", label: "Sonido", help: "Alarmas de embestida e impactos", value: (s) => yes(s.sound), next: (s) => !s.sound },
];

/**
 * The general settings, shown only while Doménica sits in lotus on a yoga mat (docs/design/habitaculo.md
 * §Ajustes). Same look as the challenge screens: a bottom sheet (panel) or floating over the scene (HUD),
 * with the same «Vista» toggle.
 */
export class SettingsPanel {
  private readonly el: HTMLElement;
  private readonly extras: ExtraRow[] = [];
  onClose?: () => void;

  constructor(root: HTMLElement) {
    this.el = document.createElement("div");
    this.el.className = "settings-sheet hidden";
    this.el.setAttribute("role", "dialog");
    this.el.setAttribute("aria-label", "Ajustes generales");
    root.appendChild(this.el);
    this.el.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      if (t.closest("[data-close]")) return this.close();
      if (t.closest("[data-fs]")) return void toggleFullscreen().then(() => this.render());
      const x = t.closest<HTMLElement>("[data-extra]");
      if (x) {
        this.extras.find((r) => r.id === x.dataset.extra)?.next();
        return this.render();
      }
      const b = t.closest<HTMLElement>("[data-key]");
      if (!b) return;
      const row = ROWS.find((r) => r.key === b.dataset.key);
      if (row) settings.set(row.key, row.next(settings.value) as never);
      this.render();
    });
    window.addEventListener("keydown", (e) => this.visible && e.code === "Escape" && this.close());
    startFullscreen();
    onFullscreenChange(() => this.visible && this.render());
  }

  /** A row for a setting another module keeps (shown after the general ones). */
  addRow(row: ExtraRow): void {
    this.extras.push(row);
    if (this.visible) this.render();
  }

  get visible(): boolean {
    return !this.el.classList.contains("hidden");
  }

  open(where: string): void {
    this.where = where;
    this.render();
    this.el.classList.remove("hidden");
    document.body.classList.add("in-settings");
  }

  close(): void {
    if (!this.visible) return;
    this.el.classList.add("hidden");
    document.body.classList.remove("in-settings");
    this.onClose?.();
  }

  private where = "";

  private render(): void {
    const s = settings.value;
    // Not «hud»: that class is the flight readout, hidden in every room (body.in-room .hud…), and would hide the sheet.
    this.el.classList.toggle("set-hud", s.challengeView === "hud");
    this.el.innerHTML = `<div class="set-top"><div class="set-title">Ajustes generales</div><div class="set-where">${this.where}</div>
      <div class="set-tools"><button data-key="challengeView">${s.challengeView === "hud" ? "Vista panel" : "Vista HUD"}</button><button class="x" data-close aria-label="Levantarse y cerrar los ajustes">×</button></div></div>
      ${fullscreenRowHtml("set-row")}
      ${ROWS.map((r) => {
        const on = typeof s[r.key] === "boolean" ? String(s[r.key]) : undefined;
        return `<button class="set-row" data-key="${r.key}" ${on ? `role="switch" aria-checked="${on}"` : ""} aria-label="${r.label}: ${r.value(s)}"><span><b>${r.label}</b><small>${r.help}</small></span><em class="${on === "false" ? "off" : ""}">${r.value(s)}</em></button>`;
      }).join("")}
      ${this.extras
        .map((r) => {
          const on = r.on ? String(r.on()) : undefined;
          return `<button class="set-row" data-extra="${r.id}" ${on ? `role="switch" aria-checked="${on}"` : ""} aria-label="${r.label}: ${r.value()}"><span><b>${r.label}</b><small>${r.help}</small></span><em>${r.value()}</em></button>`;
        })
        .join("")}
      <p class="set-note">Los ajustes se guardan en este navegador. Solo se cambian sentada en una esterilla: la del habitáculo del módulo, la de la Starship o la de Destiny en la estación.</p>
      <p class="set-build" data-build>Versión ${BUILD_LABEL}</p>`;
  }
}
