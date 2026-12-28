/**
 * Visible product name for this deployment.
 *
 * The hosted product stays "Tandava". A self-hosted studio sets VITE_APP_NAME
 * (Yoga Loft) and, with VITE_APEX_STUDIO_SLUG, owns the wordmark. The
 * "Powered by Tandava" line is only for the multi-studio product.
 */

import { isSingleStudioDeployment } from "./singleStudio";

export const DEFAULT_PRODUCT_NAME = "Tandava";

type Env = Record<string, string | undefined>;

export function productName(env: Env = import.meta.env as Env): string {
  const name = env.VITE_APP_NAME?.trim();
  return name || DEFAULT_PRODUCT_NAME;
}

export function productInitial(env: Env = import.meta.env as Env): string {
  const ch = [...productName(env)][0];
  return ch ? ch.toLocaleUpperCase() : "T";
}

/** Platform attribution. Hidden when this deploy is one studio or a renamed product. */
export function showPlatformCredit(env: Env = import.meta.env as Env): boolean {
  if (isSingleStudioDeployment(env)) return false;
  return productName(env).toLowerCase() === DEFAULT_PRODUCT_NAME.toLowerCase();
}

/** Rewrite a Tandava wordmark inside a sentence for a renamed deploy. */
export function brandedCopy(text: string, env: Env = import.meta.env as Env): string {
  if (showPlatformCredit(env)) return text;
  const name = productName(env);
  return text.replaceAll("Tandava Studio", name).replaceAll("Tandava", name);
}

function isYogaLoftName(name: string | undefined): boolean {
  return name?.trim().toLowerCase() === "yoga loft";
}

/** Yoga Loft's own mark, on this studio's deploy or storefront. */
export function showYogaLoftMark(
  studioName?: string,
  env: Env = import.meta.env as Env,
): boolean {
  return isYogaLoftName(productName(env)) || isYogaLoftName(studioName);
}
