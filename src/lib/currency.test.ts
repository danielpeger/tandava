import { describe, expect, it } from "vitest";
import { currencyMark } from "./currency";

describe("currencyMark", () => {
  it("uses the short symbol when it identifies the currency", () => {
    expect(currencyMark("USD")).toBe("$");
    expect(currencyMark("eur")).toBe("€");
    expect(currencyMark("GBP")).toBe("£");
    expect(currencyMark("HUF")).toBe("Ft");
  });

  it("keeps CAD and AUD distinct from USD", () => {
    expect(currencyMark("CAD")).toBe("CA$");
    expect(currencyMark("AUD")).toBe("A$");
  });

  it("falls back to USD, then to the code", () => {
    expect(currencyMark(null)).toBe("$");
    expect(currencyMark("")).toBe("$");
    expect(currencyMark("not-a-currency")).toBe("NOT-A-CURRENCY");
  });
});
