/**
 * Currencies a studio can charge in. One code per studio (`studios.currency`).
 * Prices are stored in minor units of that code and sent to Stripe as-is.
 * HUF is zero-decimal in display, but Stripe still expects the ×100 amount
 * and rejects a charge that is not a whole forint.
 */
export const STUDIO_CURRENCIES: [string, string][] = [
  ["USD", "USD ($)"],
  ["EUR", "EUR"],
  ["GBP", "GBP"],
  ["CAD", "CAD"],
  ["AUD", "AUD"],
  ["HUF", "HUF (Ft)"],
];

function currencyPart(code: string, display: "narrowSymbol" | "symbol"): string | undefined {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: code,
    currencyDisplay: display,
  }).formatToParts(0).find((part) => part.type === "currency")?.value;
}

/**
 * Mark for a price field: $, €, £, Ft. CAD and AUD use CA$ and A$, because
 * their short symbol is also $.
 */
export function currencyMark(code: string | null | undefined): string {
  const currency = (code || "USD").trim().toUpperCase() || "USD";
  try {
    const narrow = currencyPart(currency, "narrowSymbol");
    if (!narrow || narrow === "¤") return currency;
    if (currency !== "USD" && narrow === "$") {
      const wide = currencyPart(currency, "symbol");
      if (wide && wide !== "$" && wide !== "¤") return wide;
    }
    return narrow;
  } catch {
    return currency;
  }
}
