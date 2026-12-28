import { describe, expect, it } from "vitest";
import { formatPublicPlace, pickStudioLocation, roomNames, toLocationForm, toLocationPatch, type StudioLocationRow } from "./studioLocation";

const row: StudioLocationRow = {
  id: "l1",
  studio_id: "s1",
  name: "Main Location",
  address_line1: "Gödöllő",
  address_line2: null,
  city: null,
  state: null,
  zip: null,
  country: "US",
  phone: null,
  rooms: ["Fő terem"],
  amenities: [],
  is_primary: true,
};

describe("studio location mapping", () => {
  it("reads string rooms and {name} rooms", () => {
    expect(roomNames(["Fő terem", { name: "Kis terem" }, ""])).toEqual(["Fő terem", "Kis terem"]);
  });

  it("round-trips the editable fields", () => {
    const form = toLocationForm(row);
    expect(form.rooms).toBe("Fő terem");
    expect(form.city).toBe("");
    const result = toLocationPatch({
      ...form,
      name: " Yoga Loft ",
      city: "Gödöllő",
      country: "HU",
      rooms: "Fő terem, Kis terem",
      amenities: "Parkoló, Zuhany",
    });
    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.patch.name).toBe("Yoga Loft");
    expect(result.patch.city).toBe("Gödöllő");
    expect(result.patch.country).toBe("HU");
    expect(result.patch.rooms).toEqual(["Fő terem", "Kis terem"]);
    expect(result.patch.amenities).toEqual(["Parkoló", "Zuhany"]);
    expect(result.patch.address_line2).toBeNull();
  });

  it("rejects a blank name", () => {
    const result = toLocationPatch({ ...toLocationForm(row), name: "  " });
    expect(result.status).toBe("invalid");
  });

  it("picks the primary location", () => {
    const other = { ...row, id: "l2", is_primary: false, name: "Second" };
    expect(pickStudioLocation([other, row])?.id).toBe("l1");
  });
});

describe("booking place line", () => {
  it("shows name, street and city, and hides a leftover US country", () => {
    expect(formatPublicPlace({
      locationName: "Yoga Loft Stúdió",
      addressLine1: "Petőfi tér 1.",
      city: "Gödöllő",
      country: "US",
    })).toBe("Yoga Loft Stúdió · Petőfi tér 1., Gödöllő");
  });

  it("keeps room and a non-US country", () => {
    expect(formatPublicPlace({
      locationName: "Ubud Studio",
      addressLine1: "Jl. Hanoman 44",
      city: "Ubud",
      country: "Indonesia",
      room: "Main room",
    })).toBe("Ubud Studio · Jl. Hanoman 44, Ubud, Indonesia · Main room");
  });

  it("falls back to the name when there is no address", () => {
    expect(formatPublicPlace({ locationName: "Main Location" })).toBe("Main Location");
    expect(formatPublicPlace({})).toBeNull();
  });
});
