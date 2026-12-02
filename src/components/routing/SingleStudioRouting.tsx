import type { ReactNode } from "react";
import { Navigate, useParams } from "react-router-dom";
import { apexStudioSlugFromEnv, isSingleStudioDeployment } from "@/lib/singleStudio";

/** Hosted-product marketing and marketplace pages — blocked on single-studio deploys. */
export function PlatformSurfaceOnly({ children }: { children: ReactNode }) {
  if (isSingleStudioDeployment()) return <Navigate to="/" replace />;
  return children;
}

/** Only the configured apex studio's slug may appear under /s/:slug. */
export function ParamStudioSlugGate({ children }: { children: ReactNode }) {
  const { slug } = useParams();
  const apex = apexStudioSlugFromEnv();
  if (apex && slug && slug.toLowerCase() !== apex) {
    return <Navigate to="/" replace />;
  }
  return children;
}