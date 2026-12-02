/**
 * Help entry metadata (audience, planned status, learn-more links).
 * Visitor copy lives in `public/locales/{lng}/help.json` under `entries.{id}`.
 *
 * Rules (docs/HELP-AND-FAQ.md):
 *   - Every entry is true today. "Planned" says planned.
 *   - Plain words, one idea per answer, no marketing adjectives.
 */

export type HelpAudience = "owner" | "member" | "teacher";

export interface HelpMeta {
  id: string;
  audience: HelpAudience[];
  /** Shown when the feature is designed but not yet live. */
  status?: "planned";
  /** Where to read more (docs path or route). */
  learnMore?: string;
}

/** @deprecated Use HelpMeta; kept for docs and gradual migration. */
export type HelpEntry = HelpMeta & { question: string; answer: string };

export const HELP_META: HelpMeta[] = [
  {
    id: "where-to-sign-up",
    audience: ["owner"],
    learnMore: "/studio-app",
  },
  {
    id: "add-team",
    audience: ["owner"],
    learnMore: "/manage/teachers",
  },
  {
    id: "team-roles",
    audience: ["owner"],
    learnMore: "/manage/teachers",
  },
  {
    id: "team-invite-missing",
    audience: ["owner", "teacher"],
    learnMore: "/manage/teachers",
  },
  {
    id: "team-offboarding",
    audience: ["owner"],
    learnMore: "/manage/teachers",
  },
  {
    id: "need-to-host",
    audience: ["owner"],
    learnMore: "/open-source",
  },
  {
    id: "discovery-availability",
    audience: ["member", "owner", "teacher"],
  },
  {
    id: "express-booking",
    audience: ["owner", "member"],
    learnMore: "docs/prd/PRD-020-express-booking.md",
  },
  {
    id: "save-your-details",
    audience: ["member"],
  },
  {
    id: "existing-account-booking",
    audience: ["member"],
  },
  {
    id: "class-time-zone",
    audience: ["member", "owner"],
  },
  {
    id: "add-to-calendar",
    audience: ["member"],
  },
  {
    id: "studio-network-vs-classpass",
    audience: ["owner"],
    status: "planned",
    learnMore: "docs/prd/PRD-023-studio-network.md",
  },
  {
    id: "studio-network-cannibalisation",
    audience: ["owner"],
    status: "planned",
  },
  {
    id: "explore-on-studio-page",
    audience: ["owner"],
    learnMore: "docs/prd/PRD-022-home-studio-time-zones-calendar.md",
  },
  {
    id: "privates-requests",
    audience: ["owner", "member", "teacher"],
    status: "planned",
    learnMore: "docs/prd/PRD-021-privates-and-appointments.md",
  },
  {
    id: "offsite-and-events",
    audience: ["owner"],
    status: "planned",
    learnMore: "docs/prd/PRD-025-offsite-privates-and-private-events.md",
  },
  {
    id: "attribution",
    audience: ["owner"],
    learnMore: "docs/prd/PRD-024-attribution-everywhere.md",
  },
  {
    id: "attribution-model",
    audience: ["owner"],
  },
  {
    id: "attribution-tags",
    audience: ["owner"],
    learnMore: "/manage/utm-builder",
  },
  {
    id: "tracking-privacy",
    audience: ["member", "owner"],
  },
  {
    id: "marketing-automation",
    audience: ["owner"],
    learnMore: "docs/prd/PRD-027-crm-marketing-ads-and-migration.md",
  },
  {
    id: "automation-guest-to-member",
    audience: ["owner"],
  },
  {
    id: "automation-first-visit",
    audience: ["owner"],
  },
  {
    id: "automation-lapsed",
    audience: ["owner"],
  },
  {
    id: "automation-intro-offer",
    audience: ["owner"],
  },
  {
    id: "measure-ads",
    audience: ["owner"],
    status: "planned",
    learnMore: "docs/prd/PRD-027-crm-marketing-ads-and-migration.md",
  },
  {
    id: "switching",
    audience: ["owner"],
    status: "planned",
    learnMore: "docs/prd/PRD-027-crm-marketing-ads-and-migration.md",
  },
];

/** @deprecated Prefer HELP_META. */
export const HELP = HELP_META;

export function helpMetaById(id: string): HelpMeta | undefined {
  return HELP_META.find((h) => h.id === id);
}

export function helpForMeta(audience: HelpAudience, ids?: string[]): HelpMeta[] {
  const pool = ids ? ids.map(helpMetaById).filter((h): h is HelpMeta => Boolean(h)) : HELP_META;
  return pool.filter((h) => h.audience.includes(audience));
}