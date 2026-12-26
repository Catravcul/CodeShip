/**
 * PANTALLA COMPLETA (Berón 2026-12-17, en un iPhone SE: «la pantalla es tan pequeña que cuesta ver el mapamundi»):
 * one switch in the start screen's settings and in the general settings (the pad's home button).
 *
 * Where the browser has the Fullscreen API (Android, desktop, iPad) the switch asks for it on the whole page; the
 * wish is kept in this browser (`codeship.pantallaCompleta`) and asked again on the first tap after a reload (the
 * API only answers inside a tap). A manual way out (Esc, the system's back) takes the wish away.
 * On iPhone Safari the API does not exist for a page (WebKit bug 206854; the video element only): the only full
 * screen is the page added to the Home Screen and opened from its icon (index.html's apple-mobile-web-app-capable and
 * the manifest's display «fullscreen»), so there the switch explains how and says when it is already so.
 */
const KEY = "codeship.pantallaCompleta";

interface WebkitDoc {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => void;
}
interface WebkitEl {
  webkitRequestFullscreen?: () => void;
}

const doc = () => document as Document & WebkitDoc;

/** The page can ask the browser for full screen (not on iPhone). */
export function fullscreenApi(): boolean {
  return !!(document.fullscreenEnabled || doc().webkitFullscreenEnabled);
}

/** Opened from a Home Screen icon (no browser bars). */
export function installedApp(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return nav.standalone === true || matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches;
}

/** The page fills the screen now: the API's full screen, or opened from the Home Screen. */
export function fullscreenOn(): boolean {
  return !!(document.fullscreenElement || doc().webkitFullscreenElement) || installedApp();
}

function wish(on?: boolean): boolean {
  try {
    if (on !== undefined) localStorage.setItem(KEY, on ? "1" : "0");
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function enter(): Promise<void> {
  const el = document.documentElement as HTMLElement & WebkitEl;
  if (el.requestFullscreen) return el.requestFullscreen({ navigationUI: "hide" }).catch(() => undefined);
  el.webkitRequestFullscreen?.();
  return Promise.resolve();
}

function exit(): Promise<void> {
  if (document.exitFullscreen && document.fullscreenElement) return document.exitFullscreen().catch(() => undefined);
  doc().webkitExitFullscreen?.();
  return Promise.resolve();
}

/** Switch it (call it from a tap). Resolves when the browser has answered. */
export async function toggleFullscreen(): Promise<void> {
  if (!fullscreenApi()) return;
  if (document.fullscreenElement || doc().webkitFullscreenElement) {
    wish(false);
    await exit();
  } else {
    wish(true);
    await enter();
  }
}

/** The row's value: «Sí», «No», or on iPhone «Desde el icono» when not installed. */
export function fullscreenValue(): string {
  if (fullscreenOn()) return "Sí";
  return fullscreenApi() ? "No" : "Desde el icono";
}

export const FULLSCREEN_HELP_API = "Sin las barras del navegador: más mapa y más escena en móviles pequeños. Se puede salir con el mismo ajuste";
export const FULLSCREEN_HELP_IPHONE =
  "En iPhone, Safari no deja poner una página a pantalla completa: toca Compartir → «Añadir a pantalla de inicio» y abre CastLove desde su icono; se abre sin barras";
export const FULLSCREEN_HELP_INSTALLED = "Abierto desde el icono de la pantalla de inicio: ya está sin las barras del navegador";

export function fullscreenHelp(): string {
  if (installedApp()) return FULLSCREEN_HELP_INSTALLED;
  return fullscreenApi() ? FULLSCREEN_HELP_API : FULLSCREEN_HELP_IPHONE;
}

const listeners: (() => void)[] = [];

/** Called whenever the page goes in or out of full screen. */
export function onFullscreenChange(fn: () => void): void {
  listeners.push(fn);
}

let started = false;
/** Once per page: keeps the wish in step with manual exits and asks again on the first tap after a reload. */
export function startFullscreen(): void {
  if (started || typeof document === "undefined") return;
  started = true;
  let entering = false;
  const changed = () => {
    if (!(document.fullscreenElement || doc().webkitFullscreenElement) && !entering) wish(false);
    for (const l of listeners) l();
  };
  document.addEventListener("fullscreenchange", changed);
  document.addEventListener("webkitfullscreenchange", changed);
  if (!fullscreenApi() || !wish()) return;
  const again = () => {
    window.removeEventListener("click", again, true);
    window.removeEventListener("touchend", again, true);
    if (fullscreenOn() || !wish()) return;
    entering = true;
    void enter().finally(() => (entering = false));
  };
  window.addEventListener("click", again, true);
  window.addEventListener("touchend", again, true);
}

/** The «Pantalla completa» row (pantalla-completa.ts), in the general settings (`set-row`) and on the start screen. */
export function fullscreenRowHtml(cls: string): string {
  const on = fullscreenOn();
  const v = fullscreenValue();
  return `<button class="${cls}" data-fs role="switch" aria-checked="${on}" aria-label="Pantalla completa: ${v}"><span><b>Pantalla completa</b><small>${fullscreenHelp()}</small></span><em class="${on ? "" : "off"}">${v}</em></button>`;
}
