/**
 * i18n helpers for Express Booking UI. Server-side copy stays in express.ts (English);
 * the visitor-facing page translates by reason / field code.
 */
import type { TFunction } from "i18next";
import { DEFAULT_CANCELLATION_MINUTES } from "@/lib/myBookings";
import type { ExpressRejectReason, GuestFieldError } from "@/lib/booking/express";

export function expressRejectKey(reason: ExpressRejectReason): string {
  return `express.reject.${reason}`;
}

export function expressFieldKey(error: GuestFieldError | string): string {
  return `express.field.${error}`;
}

const REJECT_REASONS: ReadonlySet<ExpressRejectReason> = new Set([
  "express_disabled",
  "cancelled",
  "already_started",
  "cutoff_passed",
  "full",
  "not_priced",
  "duplicate_claim",
  "waiver_not_accepted",
]);

function isExpressRejectReason(value: string): value is ExpressRejectReason {
  return REJECT_REASONS.has(value as ExpressRejectReason);
}

/** Prefer visitor-locale copy when the API returns a machine-readable `reason`. */
export function expressResultMessage(
  t: TFunction<"booking">,
  result: { outcome?: string; reason?: string; message?: string },
): string {
  if (result.reason && isExpressRejectReason(result.reason)) {
    return t(expressRejectKey(result.reason));
  }
  if (result.outcome === "rate_limited") {
    return t("express.errors.rateLimited");
  }
  return result.message ?? t("express.errors.bookingFailed");
}

function formatWindowDuration(t: TFunction<"booking">, minutes: number): string {
  if (minutes % 1440 === 0) {
    const count = minutes / 1440;
    return t("express.cancelWindow.window_day", { count }) as string;
  }
  if (minutes % 60 === 0) {
    const count = minutes / 60;
    return t("express.cancelWindow.window_hour", { count }) as string;
  }
  return t("express.cancelWindow.window_minute", { count: minutes }) as string;
}

export function formatBookingCancelWindow(
  t: TFunction<"booking">,
  minutes: number | null | undefined,
): string {
  const m = minutes ?? DEFAULT_CANCELLATION_MINUTES;
  if (m <= 0) return t("express.cancelWindow.anyTime");
  const window = formatWindowDuration(t, m);
  return t("express.cancelWindow.atLeast", { window });
}