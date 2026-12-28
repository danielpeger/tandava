import logoUrl from "@/assets/yoga-loft-logo.png";
import { cn } from "@/lib/utils";

/** Monochrome Yoga Loft mark. Color follows `currentColor`. */
export function YogaLoftMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block shrink-0 bg-current", className)}
      style={{
        WebkitMaskImage: `url("${logoUrl}")`,
        maskImage: `url("${logoUrl}")`,
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskSize: "contain",
        maskSize: "contain",
      }}
    />
  );
}
