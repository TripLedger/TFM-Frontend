import { buildInviteSegment } from "@/lib/db/trips";
import { useTripStore } from "@/store/tripStore";

function isLocalHost(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?/i.test(url);
}

/**
 * Public origin for links. A localhost NEXT_PUBLIC_APP_URL baked into a build
 * would send friends to the sharer's own machine, so prefer the live origin
 * in that case.
 */
function appOrigin(): string {
  const env = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ?? "";
  const live = typeof window !== "undefined" ? window.location.origin : "";
  if (env && !(live && isLocalHost(env) && !isLocalHost(live))) return env;
  return live;
}

/**
 * Absolute shareable invite URL for a trip token. Carries a trip snapshot so
 * the link works on any device, not only the one that created the trip.
 */
export function getInviteUrl(inviteToken: string): string {
  const fallbackTrip =
    useTripStore.getState().trips.find((t) => t.inviteToken === inviteToken) ??
    null;
  return `${appOrigin()}/join/${buildInviteSegment(inviteToken, fallbackTrip)}`;
}

/** Display-friendly URL (no protocol, no snapshot) for the copy card. */
export function getInviteDisplayUrl(inviteToken: string): string {
  return `${appOrigin().replace(/^https?:\/\//, "")}/join/${inviteToken}`;
}

/** Branded path shown in the light share sheet (Figma: tabr/join/…). */
export function getInviteBrandedPath(inviteToken: string): string {
  return `tabr/join/${inviteToken}`;
}
