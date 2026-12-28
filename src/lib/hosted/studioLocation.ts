/**
 * The studio's one location, edited on /manage/settings.
 *
 * Rooms and amenities are stored as lists and edited as comma-separated text,
 * matching onboarding. Historic rooms JSON may hold strings or {name} objects.
 */

export interface StudioLocationRow {
  id: string;
  studio_id: string;
  name: string;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  country: string | null;
  phone: string | null;
  rooms: unknown;
  amenities: string[] | null;
  is_primary: boolean | null;
}

export const STUDIO_LOCATION_COLUMNS =
  "id, studio_id, name, address_line1, address_line2, city, state, zip, country, phone, rooms, amenities, is_primary";

export interface StudioLocationForm {
  name: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  rooms: string;
  amenities: string;
}

export type StudioLocationPatch = {
  name: string;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  country: string | null;
  phone: string | null;
  rooms: string[];
  amenities: string[];
};

export function roomNames(rooms: unknown): string[] {
  if (!Array.isArray(rooms)) return [];
  return rooms
    .map((room) => (typeof room === "string" ? room : (room as { name?: string } | null)?.name ?? ""))
    .map((name) => name.trim())
    .filter(Boolean);
}

const splitList = (raw: string): string[] =>
  raw.split(",").map((part) => part.trim()).filter(Boolean);

const text = (raw: string): string | null => (raw.trim() ? raw.trim() : null);

export function toLocationForm(row: StudioLocationRow): StudioLocationForm {
  return {
    name: row.name ?? "",
    addressLine1: row.address_line1 ?? "",
    addressLine2: row.address_line2 ?? "",
    city: row.city ?? "",
    state: row.state ?? "",
    zip: row.zip ?? "",
    country: row.country ?? "",
    phone: row.phone ?? "",
    rooms: roomNames(row.rooms).join(", "),
    amenities: (row.amenities ?? []).join(", "),
  };
}

export function toLocationPatch(
  form: StudioLocationForm,
): { status: "ok"; patch: StudioLocationPatch } | { status: "invalid"; errors: string[] } {
  const errors: string[] = [];
  const name = form.name.trim();
  if (!name) errors.push("Location name is required.");
  const patch: StudioLocationPatch = {
    name,
    address_line1: text(form.addressLine1),
    address_line2: text(form.addressLine2),
    city: text(form.city),
    state: text(form.state),
    zip: text(form.zip),
    country: text(form.country),
    phone: text(form.phone),
    rooms: splitList(form.rooms),
    amenities: splitList(form.amenities),
  };
  return errors.length ? { status: "invalid", errors } : { status: "ok", patch };
}

/** Prefer the primary location when a studio still has more than one row. */
export function pickStudioLocation(rows: StudioLocationRow[]): StudioLocationRow | null {
  return rows.find((row) => row.is_primary) ?? rows[0] ?? null;
}

const US_COUNTRY = new Set(["US", "USA", "United States"]);

const piece = (value?: string | null): string => value?.trim() ?? "";

/**
 * Full place line for the booking form: venue name, street, city, room.
 * US is omitted, matching calendar events; a leftover default country would
 * otherwise appear on a Hungarian studio page.
 */
export function formatPublicPlace(input: {
  locationName?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  country?: string | null;
  room?: string | null;
}): string | null {
  const street = [piece(input.addressLine1), piece(input.addressLine2)].filter(Boolean).join(", ");
  const region = [piece(input.state), piece(input.zip)].filter(Boolean).join(" ");
  const cityLine = [piece(input.city), region].filter(Boolean).join(", ");
  const country = piece(input.country);
  const address = [street, cityLine, country && !US_COUNTRY.has(country) ? country : ""]
    .filter(Boolean)
    .join(", ");
  const parts = [piece(input.locationName), address, piece(input.room)].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}
