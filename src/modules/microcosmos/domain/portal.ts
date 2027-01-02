/**
 * The way out of a microcosm (docs/design/microcosmos.md, «El portal»): Cold Sanctuary's GalaxyPortal. Berón
 * 2026-11-28: «cuando me acerco no ofrece la opción de salir y se queda colgado». Close to it the orange button offers
 * to go back; walking into its heart takes her back at once. Not in her first seconds (she arrives beside it), nor in
 * a challenge. Pure: the scene passes the distance on the plan and the portal's radius, both in the same units.
 */
export type PortalReach = "dentro" | "cerca" | undefined;

/** Seconds after arriving before the portal takes her (she arrives beside it). */
export const PORTAL_GRACE_S = 4;
/** The orange button shows within this many radii (the disc and its arms are drawn to ~1,4 radii). */
export const PORTAL_OFFER_R = 2.2;
/** Walking within this share of the radius goes through. */
export const PORTAL_ENTER_R = 0.6;

export function portalReach(distance: number, radius: number, secondsIn: number, busy: boolean): PortalReach {
  if (busy) return undefined;
  if (distance < radius * PORTAL_ENTER_R && secondsIn > PORTAL_GRACE_S) return "dentro";
  if (distance < radius * PORTAL_OFFER_R) return "cerca";
  return undefined;
}
