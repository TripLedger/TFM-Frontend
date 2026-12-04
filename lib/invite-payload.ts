import type { Trip, TripMember } from "@/types";

/**
 * Self-contained invite links.
 *
 * Trips currently live in the creator's browser (localStorage) — there is no
 * shared backend yet — so a friend opening `/join/<token>` on their own phone
 * had nothing to look the token up in and always hit "Link not valid".
 *
 * The link now carries a compact snapshot of the trip + organizer:
 *   /join/<inviteToken>.<base64url(JSON snapshot)>
 * so any device can rebuild the trip locally and join it. When a real backend
 * ships, the server lookup by `inviteToken` replaces the snapshot.
 */

/** Short keys keep the link small enough for SMS / WhatsApp previews. */
interface InviteSnapshot {
  v: 1;
  i: string; // trip id
  n: string; // name
  d: string; // destination
  s: string; // startDate
  e: string; // endDate
  c: string; // baseCurrency
  b: string; // createdBy
  a: string; // createdAt
  k: string; // inviteToken
  img?: string; // coverImageUrl (hosted URLs only)
  o?: { n: string; av?: string; j: string }; // organizer
}

export interface DecodedInvite {
  trip: Trip;
  organizer: TripMember | null;
}

const SEPARATOR = ".";
const MAX_URL_FIELD = 300;

/** Only hosted http(s) images travel in the link — data/blob URLs are huge or device-local. */
function shareableUrl(url: string | undefined): string | undefined {
  if (!url || url.length > MAX_URL_FIELD) return undefined;
  return /^https?:\/\//i.test(url) ? url : undefined;
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string): string {
  const b64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

/** Build the `/join/…` path segment for a trip. */
export function encodeInviteSegment(
  trip: Trip,
  organizer?: TripMember | null
): string {
  const snapshot: InviteSnapshot = {
    v: 1,
    i: trip.id,
    n: trip.name,
    d: trip.destination,
    s: trip.startDate,
    e: trip.endDate,
    c: trip.baseCurrency,
    b: trip.createdBy,
    a: trip.createdAt,
    k: trip.inviteToken,
  };
  const img = shareableUrl(trip.coverImageUrl);
  if (img) snapshot.img = img;
  if (organizer) {
    snapshot.o = { n: organizer.displayName, j: organizer.joinedAt };
    const av = shareableUrl(organizer.avatarUrl);
    if (av) snapshot.o.av = av;
  }
  return `${trip.inviteToken}${SEPARATOR}${toBase64Url(JSON.stringify(snapshot))}`;
}

/** Split a `/join/…` segment into its token and optional snapshot. */
export function parseInviteSegment(segment: string): {
  token: string;
  invite: DecodedInvite | null;
} {
  let raw = segment;
  try {
    raw = decodeURIComponent(segment);
  } catch {
    // keep raw
  }
  raw = raw.trim();

  const dot = raw.indexOf(SEPARATOR);
  if (dot === -1) return { token: raw, invite: null };

  const token = raw.slice(0, dot);
  const invite = decodeSnapshot(raw.slice(dot + 1), token);
  return { token, invite };
}

function decodeSnapshot(encoded: string, token: string): DecodedInvite | null {
  let data: Partial<InviteSnapshot>;
  try {
    data = JSON.parse(fromBase64Url(encoded)) as Partial<InviteSnapshot>;
  } catch {
    return null;
  }

  const required = [data.i, data.n, data.s, data.e, data.c, data.b, data.a, data.k];
  if (data.v !== 1 || !required.every(isString)) return null;
  // The snapshot must belong to the token it was shared with.
  if (data.k !== token) return null;

  const trip: Trip = {
    id: data.i!,
    name: data.n!,
    destination: isString(data.d) ? data.d : "",
    startDate: data.s!,
    endDate: data.e!,
    baseCurrency: data.c!,
    baseCurrencyLockedAt: null,
    coverImageUrl: shareableUrl(data.img),
    inviteToken: data.k!,
    createdBy: data.b!,
    createdAt: data.a!,
  };

  const organizer: TripMember | null =
    data.o && isString(data.o.n)
      ? {
          userId: trip.createdBy,
          tripId: trip.id,
          displayName: data.o.n,
          avatarUrl: shareableUrl(data.o.av),
          role: "organizer",
          joinedAt: isString(data.o.j) ? data.o.j : trip.createdAt,
        }
      : null;

  return { trip, organizer };
}
