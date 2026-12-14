import type { Reality } from "@core/reality";
import type { PlanRayos } from "../domain/rayos";
import type { PlanArcos } from "../domain/boca";

/**
 * EL DRAGÓN DE NUBES ELÉCTRICO (D149, T114; Berón 2026-12-14: «el dragón debe representar al aire y nubes… también
 * resalta que es eléctrico»). Lo real de los rayos de nube en que se apoyan los suyos y de las nubes de que está hecho;
 * lo demás, ficción marcada. Docs: docs/design/dragon.md §Su aspecto.
 */
export interface DatoRayo {
  readonly que: string;
  readonly valor: string;
  readonly reality: Reality;
  readonly source: string;
}

const NSSL = "NOAA National Severe Storms Laboratory, «Severe Weather 101: Lightning Basics» y «Lightning Types»: https://www.nssl.noaa.gov/education/svrwx101/lightning/";
const NWS = "NOAA National Weather Service, «Understanding Lightning: Lightning Science»: https://www.weather.gov/safety/lightning-science-overview";
const RAKOV = "Rakov y Uman 2003, «Lightning: Physics and Effects», Cambridge University Press (cap. 1, 4 y 9)";

export const RAYOS_REAL: readonly DatoRayo[] = [
  { que: "La mayoría de los rayos no salen de la nube: la descarga intranube (entre sus cargas, dentro de ella)", valor: "~3 de cada 4 rayos", reality: "real", source: `${NSSL}; ${RAKOV}` },
  { que: "La temperatura del canal del rayo", valor: "~30 000 K (unos 50 000 °F, cinco veces la superficie del Sol)", reality: "real", source: `${NWS}; ${NSSL}` },
  { que: "Lo que dura cada golpe (la corriente del golpe de retorno)", valor: "decenas de microsegundos (~30 µs)", reality: "real", source: RAKOV },
  { que: "Lo que dura un destello entero, con sus golpes (el parpadeo que se ve)", valor: "~0,2 s, 3–4 golpes de media separados ~40–60 ms", reality: "real", source: `${RAKOV}; ${NSSL}` },
  { que: "Cuántos destellos echa una tormenta", valor: "de pocos a más de 60 por minuto en las más fuertes", reality: "real", source: "Williams et al. 1999, «The behavior of total lightning activity in severe Florida thunderstorms», Atmos. Res. 51: 245–265" },
  { que: "Su cuerpo: un cúmulo congesto que crece a cumulonimbo (la nube de tormenta, la única que da rayos)", valor: "torres de bultos redondos, blancos arriba y grises en la base", reality: "real", source: "WMO, International Cloud Atlas (2017), «Cumulus congestus» y «Cumulonimbus»: https://cloudatlas.wmo.int/en/cumulonimbus-cb.html" },
  { que: "Los arcos que saltan de colmillo en colmillo y la boca que luce por dentro con los rayos de su cuerpo (D159)", valor: "un arco cada ~1,8 s y tras cada destello; 2–4 saltos en 0,25 s", reality: "ficcion", source: "nuestro, de Berón 2026-12-14: «el interior está lleno de rayos… algunos pequeños rayos rebotan entre los colmillos»" },
  { que: "Que una nube tenga forma de dragón, ojos que brillan y bigotes de luz, y que sus rayos salgan a ráfagas al volar", valor: "—", reality: "ficcion", source: "nuestro, de las imágenes de Berón (docs/design/referencias/dragon-nubes-1.jpg, -2.jpg)" },
];

/**
 * Sus destellos (`domain/rayos.ts`): el destello de un rayo de nube de verdad (0,2 s, 3–4 golpes; cada golpe, de ~30 µs,
 * luce en la pantalla lo que dura el canal caliente a la vista, ~0,06 s) cada ~4 s de media, como una tormenta activa
 * de ~15 destellos por minuto (nuestro, dentro de lo real de Williams 1999).
 */
export const RAYOS_DRAGON: PlanRayos = { hueco: 4, duracion: 0.2, golpes: [3, 4], brilla: 0.06 };

/**
 * D159 (T122): los arcos pequeños entre sus colmillos (domain/boca.ts): uno por su cuenta cada ~1,2 s de media y uno tras
 * cada destello del cuerpo; cada uno, 3–4 saltos en 0,3 s, cada salto luce 0,1 s (como los golpes de un destello:
 * decenas de ms entre golpe y golpe, Rakov y Uman 2003). Ficción el que haya arcos: nuestro. E3 (pendientes.md): más a
 * menudo y más largos que la primera versión (1,8 s; 2–4 saltos de 0,07 s), que apenas se veían.
 */
export const ARCOS_COLMILLOS: PlanArcos = { hueco: 1.2, duracion: 0.3, saltos: [3, 4], brilla: 0.1 };
