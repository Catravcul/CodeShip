import { isRecord } from "@core/snapshot";
import { leerEnvios, type Delivery } from "@modules/imports/domain/delivery";
import { SPACE_LEVEL } from "./space-state";

/**
 * THE 6'S ORDERS SEEN FROM THE 3 (T121, D158; the gap of T107: «lo que está "En camino" no se guarda ni lo lee otro
 * nivel»). The 6's game keeps what is on its way (`SpaceState.envios`); the kingdom of the 3 shows the orders to Earth
 * («santuario»: they leave from its platforms, docs/design/recepcion-s6.md) of the 6's last saved game, with how long
 * they have left. Pure.
 */
export function enviosEnPartidas(slots: readonly { readonly level: number; readonly savedAt?: string; readonly state: unknown }[]): Delivery[] {
  const del6 = slots.filter((s) => s.level === SPACE_LEVEL && isRecord(s.state)).sort((a, b) => (b.savedAt ?? "").localeCompare(a.savedAt ?? ""))[0];
  if (!del6) return [];
  return leerEnvios((del6.state as Record<string, unknown>).envios).filter((d) => d.source === "santuario");
}

/** How it is now, as the kingdom's lists say it. */
export function estadoEnvio(d: Pick<Delivery, "hoursLeft" | "hoursTotal" | "waiting" | "via">): string {
  if (d.waiting) return "llegó al 6: espera sitio en el almacén de la estación";
  if (d.hoursLeft <= 1e-9) return "llega al 6";
  const h = Math.ceil(d.hoursLeft);
  // T123 (D160): its first hours are in the kingdom's factory (aerial-sanctuary/domain/fabrica.ts says which step).
  const fab = Math.max(0, d.via?.fabricaH ?? 0);
  const viaje = Math.max(1e-9, d.hoursTotal - fab);
  if (d.hoursTotal - d.hoursLeft < fab) return `en la fábrica del reino: despega en ${Math.ceil(fab - (d.hoursTotal - d.hoursLeft))} h`;
  const hecho = Math.round((100 * (viaje - d.hoursLeft)) / viaje);
  return `en camino al 6: ${hecho} % del viaje, faltan ${h >= 48 ? `${Math.round(h / 24)} días` : `${h} h`}`;
}
