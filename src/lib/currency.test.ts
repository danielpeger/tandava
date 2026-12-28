import { describe, expect, it } from "vitest";
import { currencyMark, formatCurrency } from "./currency";
import { formatPrice } from "./reference-data";
import { formatPrice as formatCatalogPrice } from "./hosted/catalog";
import { formatMoney } from "./classCancel";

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

describe("formatCurrency", () => {
  it("writes forint as 30,000 Ft", () => {
    expect(formatCurrency(3_000_000, "HUF", "en-US")).toBe("30,000 Ft");
    expect(formatPrice(3_000_000, "HUF")).toBe("30,000 Ft");
    expect(formatCatalogPrice(3_000_000, "HUF")).toBe("30,000 Ft");
    expect(formatMoney(3_000_000, "HUF")).toBe("30,000 Ft");
  });

  it("keeps dollar prices on the existing pattern", () => {
    expect(formatCurrency(2500, "USD", "en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })).toBe("$25");
    expect(formatPrice(2500)).toBe("$25");
    expect(formatCatalogPrice(2500)).toBe("$25.00");
  });
});
