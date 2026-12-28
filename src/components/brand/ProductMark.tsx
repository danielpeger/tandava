import type { ReactNode } from "react";
import { YogaLoftMark } from "@/components/brand/YogaLoftMark";
import { showYogaLoftMark } from "@/lib/brand";
import { cn } from "@/lib/utils";

/** Studio or product avatar. Yoga Loft uses its mark; other brands keep the letter fallback. */
export function ProductMark({
  studioName,
  className,
  markClassName,
  fallback,
}: {
  studioName?: string;
  className?: string;
  markClassName?: string;
  fallback: ReactNode;
}) {
  if (showYogaLoftMark(studioName)) {
    return <YogaLoftMark className={cn("text-foreground", markClassName ?? className)} />;
  }
  return fallback;
}
