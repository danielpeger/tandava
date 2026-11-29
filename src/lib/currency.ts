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
