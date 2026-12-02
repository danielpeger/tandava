import { describe, it, expect } from "vitest";
import {
  apexStudioSlugFromEnv,
  isSingleStudioDeployment,
  memberHomePath,
  normalizeApexStudioSlug,
} from "./singleStudio";

describe("normalizeApexStudioSlug", () => {
  it("accepts a valid slug", () => {
    expect(normalizeApexStudioSlug("yoga-loft-y6ar")).toBe("yoga-loft-y6ar");
    expect(normalizeApexStudioSlug(" Yoga-Loft ")).toBe("yoga-loft");
  });
  it("rejects invalid values", () => {
    expect(normalizeApexStudioSlug("")).toBeNull();
    expect(normalizeApexStudioSlug("-bad")).toBeNull();
    expect(normalizeApexStudioSlug("has space")).toBeNull();
  });
});

describe("apexStudioSlugFromEnv", () => {
  it("reads VITE_APEX_STUDIO_SLUG", () => {
    expect(apexStudioSlugFromEnv({ VITE_APEX_STUDIO_SLUG: "oxatl" })).toBe("oxatl");
    expect(isSingleStudioDeployment({ VITE_APEX_STUDIO_SLUG: "oxatl" })).toBe(true);
    expect(isSingleStudioDeployment({})).toBe(false);
  });
});

describe("memberHomePath", () => {
  it("sends members to my-schedule on single-studio deploys", () => {
    expect(memberHomePath("yoga-loft")).toBe("/my-schedule");
    expect(memberHomePath(null)).toBe("/discover");
  });
});