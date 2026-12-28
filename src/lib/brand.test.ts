import { describe, expect, it } from "vitest";
import { brandedCopy, productInitial, productName, showPlatformCredit, showYogaLoftMark } from "./brand";

describe("productName", () => {
  it("uses VITE_APP_NAME when set", () => {
    expect(productName({ VITE_APP_NAME: " Yoga Loft " })).toBe("Yoga Loft");
  });
  it("falls back to Tandava", () => {
    expect(productName({})).toBe("Tandava");
  });
});

describe("productInitial", () => {
  it("takes the first letter of the product name", () => {
    expect(productInitial({ VITE_APP_NAME: "Yoga Loft" })).toBe("Y");
    expect(productInitial({})).toBe("T");
  });
});

describe("showPlatformCredit", () => {
  it("shows the Tandava credit only on the hosted product", () => {
    expect(showPlatformCredit({})).toBe(true);
    expect(showPlatformCredit({ VITE_APP_NAME: "Tandava" })).toBe(true);
  });
  it("hides it for a named studio or a single-studio deploy", () => {
    expect(showPlatformCredit({ VITE_APP_NAME: "Yoga Loft" })).toBe(false);
    expect(showPlatformCredit({ VITE_APEX_STUDIO_SLUG: "yoga-loft-y6ar" })).toBe(false);
  });
});

describe("showYogaLoftMark", () => {
  it("shows the mark on the Yoga Loft deploy", () => {
    expect(showYogaLoftMark(undefined, { VITE_APP_NAME: "Yoga Loft" })).toBe(true);
  });
  it("shows the mark on a Yoga Loft storefront", () => {
    expect(showYogaLoftMark("Yoga Loft", {})).toBe(true);
  });
  it("keeps the letter avatar for other studios", () => {
    expect(showYogaLoftMark("Oxatl Yoga", {})).toBe(false);
    expect(showYogaLoftMark(undefined, {})).toBe(false);
  });
});

describe("brandedCopy", () => {
  it("leaves Tandava copy on the hosted product", () => {
    expect(brandedCopy("Powered by Tandava", {})).toBe("Powered by Tandava");
  });
  it("replaces the wordmark with the studio name", () => {
    const env = { VITE_APP_NAME: "Yoga Loft" };
    expect(brandedCopy("Welcome to Tandava", env)).toBe("Welcome to Yoga Loft");
    expect(brandedCopy("Open Tandava Studio", env)).toBe("Open Yoga Loft");
  });
});
