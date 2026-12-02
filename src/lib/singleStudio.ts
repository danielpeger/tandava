/**
 * Self-hosted / single-studio deployments: one public studio owns the apex.
 *
 * Set VITE_APEX_STUDIO_SLUG to the row's `studios.slug` so `/` renders that
 * storefront and platform marketing routes redirect home.
 */

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

export const SINGLE_STUDIO_MEMBER_HOME = "/my-schedule";

type Env = Record<string, string | undefined>;

export function normalizeApexStudioSlug(raw: string | undefined | null): string | null {
  const s = raw?.trim().toLowerCase();
  if (!s || !SLUG_RE.test(s)) return null;
  return s;
}

export function apexStudioSlugFromEnv(env: Env = import.meta.env as Env): string | null {
  return normalizeApexStudioSlug(env.VITE_APEX_STUDIO_SLUG);
}

export function isSingleStudioDeployment(env: Env = import.meta.env as Env): boolean {
  return apexStudioSlugFromEnv(env) !== null;
}

/** Member path after sign-in when the deployment serves one studio only. */
export function memberHomePath(apexSlug: string | null): string {
  return apexSlug ? SINGLE_STUDIO_MEMBER_HOME : "/discover";
}