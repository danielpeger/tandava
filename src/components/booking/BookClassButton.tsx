/**
 * "Book" button for a class on a public studio page.
 *
 * Signed out  -> sends the visitor to sign up and brings them back to this exact
 *                class afterwards (see lib/authReturn.ts).
 * Signed in   -> asks the server (book_class_auto) to use their membership or
 *                class pack. If neither covers the class, starts a drop-in
 *                checkout at the server-side price.
 */

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useBookClassAuto } from "@/hooks/useBooking";
import { checkoutDropIn } from "@/lib/stripe";
import { authHref } from "@/lib/authReturn";
import { trackFunnel } from "@/lib/funnel";
import { captureSettled, currentSessionId } from "@/lib/analytics/session";
import { useTranslation } from "react-i18next";

interface Props {
  occurrenceId: string;
  studioSlug: string;
  className?: string;
}

export function BookClassButton({ occurrenceId, studioSlug, className }: Props) {
  const { t } = useTranslation("booking");
  const { user } = useAuth();
  const { toast } = useToast();
  const book = useBookClassAuto();
  const [done, setDone] = useState<"confirmed" | "waitlisted" | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const pending = useRef(false);
  const mounted = useRef(true);
  const latestScope = useRef({ userId: user?.id, occurrenceId });
  latestScope.current = { userId: user?.id, occurrenceId };
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  if (!user) {
    return (
      <Button asChild variant="outline" size="sm" className={className}>
        <Link to={authHref("/auth/register", `/s/${studioSlug}?class=${occurrenceId}`)}>{t("book")}</Link>
      </Button>
    );
  }

  if (done) {
    return (
      <Button variant="secondary" size="sm" className={className} disabled>
        <Check className="me-1 h-4 w-4" />
        {done === "waitlisted" ? t("onWaitlist") : t("bookedLabel")}
      </Button>
    );
  }

  const onClick = async () => {
    if (pending.current) return;
    const userId = user.id;
    const isCurrent = () => mounted.current && latestScope.current.userId === userId && latestScope.current.occurrenceId === occurrenceId;
    pending.current = true;
    setSubmitting(true);
    try {
      // The booking is credited to the visit that brought them; let its capture land first.
      await captureSettled(studioSlug);
      if (!isCurrent()) return;
      const result = await book.mutateAsync({ occurrenceId, sessionId: currentSessionId(studioSlug) });
      if (!isCurrent()) return;
      if (result.result === "booked") {
        setDone(result.status);
        trackFunnel("booking_completed", { source: result.source_type, status: result.status });
        toast({
          title: result.status === "waitlisted" ? t("waitlistTitle") : t("bookedTitle"),
          description:
            result.status === "waitlisted"
              ? t("waitlistSpotOpens")
              : result.source_type === "membership"
                ? t("coveredByMembership")
                : t("coveredByClassPack"),
        });
        return;
      }

      // Nothing on file covers this class: pay for it as a drop-in.
      trackFunnel("checkout_started", { kind: "drop_in", price_cents: result.drop_in_price_cents });
      setRedirecting(true);
      const { error } = await checkoutDropIn(occurrenceId, studioSlug);
      if (!isCurrent()) return;
      setRedirecting(false);
      if (error) {
        toast({ title: t("checkoutStartFailed"), description: error, variant: "destructive" });
      }
    } catch (err) {
      if (!isCurrent()) return;
      const fallback = t("couldNotBookRetry");
      const message = err instanceof Error ? err.message : fallback;
      const alreadyBooked = message.startsWith("Already booked");
      toast({
        title: alreadyBooked ? t("alreadyBookedTitle") : t("couldNotBook"),
        description: alreadyBooked ? t("alreadyBookedDesc") : message,
        variant: message.startsWith("Already booked") ? "default" : "destructive",
      });
    } finally {
      pending.current = false;
      if (isCurrent()) setSubmitting(false);
    }
  };

  const busy = submitting || book.isPending || redirecting;
  return (
    <Button variant="outline" size="sm" className={className} onClick={onClick} disabled={busy}>
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : t("book")}
    </Button>
  );
}
