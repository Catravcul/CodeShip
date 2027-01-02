const BASE = `${import.meta.env.BASE_URL}portada/`;

/** An illustration of the menus (public/portada/) in its small format, AVIF, with WebP for the browsers without it. */
export const imagenMenu = (nombre: string): { readonly avif: string; readonly webp: string } => ({ avif: `${BASE}${nombre}.avif`, webp: `${BASE}${nombre}.webp` });

/** Its `<picture>`: `atributos`, the image's own; `movil`, another illustration for the phone's layout. */
export function pictureHtml(nombre: string, atributos: string, movil?: string): string {
  const fuentes = (n: string, media: string) => {
    const i = imagenMenu(n);
    return `<source${media} type="image/avif" srcset="${i.avif}" />${media ? `<source${media} srcset="${i.webp}" />` : ""}`;
  };
  // `display: contents`: the box is the image's, as with a plain <img>.
  return `<picture style="display:contents">${movil ? fuentes(movil, ' media="(max-width: 899px)"') : ""}${fuentes(nombre, "")}<img src="${imagenMenu(nombre).webp}" ${atributos} /></picture>`;
}

let traidas = false;
/**
 * Brings the other pages' illustrations once the main cover has its own (portada.ts), one after another and only once, so
 * Historia, Guerras, the world map and the catalogues open with theirs. Not with the browser's data saver on.
 */
export async function traerLasDemas(principal: HTMLImageElement): Promise<void> {
  if (traidas || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  traidas = true;
  await principal.decode().catch(() => undefined);
  // The format the browser chose for the cover is the one it will choose for them.
  const formato = principal.currentSrc.endsWith(".avif") ? "avif" : "webp";
  const movil = matchMedia("(max-width: 899px)").matches;
  const nombres = ["tierra-nasa", "fondo-simulacion", ...(movil ? ["fondo-historia", "retrato-domenica", "retrato-kushal", "retrato-nevaeh"] : ["historia"]), "guerras", "fondo-catalogos"];
  for (const n of nombres) {
    // Not while she is already in a game: the network is the game's.
    if (!document.body.classList.contains("in-start")) return;
    const img = new Image();
    img.fetchPriority = "low";
    await new Promise<void>((listo) => {
      img.onload = img.onerror = () => listo();
      img.src = imagenMenu(n)[formato];
    });
  }
}
