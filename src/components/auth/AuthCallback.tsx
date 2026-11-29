import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { auth } from "@/lib/backend";
import { resolveAfterAuth } from "@/lib/authReturn";
import { safeNextPath } from "@/lib/auth/next";
import { applyOAuthSignupConsent } from "@/lib/analytics/session";
import { readAuthLinkError, type AuthLinkError } from "@/lib/auth/linkError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Turnstile, useCaptchaReady } from "@/components/auth/Turnstile";
import { useTranslation } from "react-i18next";

/**
 * Landing page for OAuth redirects and emailed sign-up links.
 *
 * Normal case: the auth client picks the tokens out of the URL, we find a
 * session and continue to where the person was headed.
 *
 * Link failed (expired, already used, or opened first by a mail scanner):
 * say so plainly and let them ask for a new confirmation email right here,
 * instead of bouncing them to sign in where they would hit "email not confirmed".
 */
export function AuthCallback() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const consentNonce = searchParams.get("cn");
  const [linkError] = useState<AuthLinkError | null>(() =>
    typeof window === "undefined" ? null : readAuthLinkError(window.location.hash, window.location.search),
  );

  useEffect(() => {
    if (linkError) return;
    auth.getSession().then(async ({ user }) => {
      if (user) {
        // A Google sign-up's marketing choice, only for this exact attempt.
        await applyOAuthSignupConsent(user.id, consentNonce);
        navigate(resolveAfterAuth({ next: next === "/" ? null : next }), { replace: true });
      } else {
        navigate("/auth/login", { replace: true });
      }
    });
  }, [navigate, next, consentNonce, linkError]);

  if (linkError?.emailLink) return <LinkFailed error={linkError} next={next} />;
  if (linkError) return <SignInFailed next={next} />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
        <p className="text-muted-foreground">{t("callback.completingSignIn")}</p>
      </div>
    </div>
  );
}

function SignInFailed({ next }: { next: string }) {
  const { t } = useTranslation("auth");
  const login = next === "/" ? "/auth/login" : `/auth/login?next=${encodeURIComponent(next)}`;
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-4">
        <h1 className="text-xl font-semibold">{t("callback.signInFailedTitle")}</h1>
        <p className="text-sm text-muted-foreground">
          {t("callback.signInFailedBody")}
        </p>
        <Button asChild className="w-full">
          <Link to={login}>{t("callback.tryAgain")}</Link>
        </Button>
      </div>
    </div>
  );
}

function LinkFailed({ error, next }: { error: AuthLinkError; next: string }) {
  const { t } = useTranslation("auth");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const captchaReady = useCaptchaReady();

  const resend = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    setState("sending");
    const { error: sendError } = await auth.resendConfirmation(email.trim(), next);
    if (sendError) {
      setState("failed");
      setMessage(sendError.message);
    } else {
      setState("sent");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-5">
        <div className="space-y-2">
          <h1 className="text-xl font-semibold">
            {error.expired ? t("callback.linkExpired") : t("callback.linkInvalid")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("callback.linkHelp")}
          </p>
        </div>

        {state === "sent" ? (
          <p className="rounded-md border border-border p-3 text-sm">
            {t("callback.resent")}
          </p>
        ) : (
          <form onSubmit={resend} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="resend-email">{t("email")}</Label>
              <Input
                id="resend-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {state === "failed" && message && <p className="text-sm text-destructive">{message}</p>}
            <Turnstile />
            <Button type="submit" className="w-full" disabled={state === "sending" || !captchaReady}>
              {state === "sending" ? t("common:actions.sending") : t("callback.sendNewLink")}
            </Button>
          </form>
        )}

        <p className="text-sm text-muted-foreground">
          {t("callback.alreadyConfirmed")}{" "}
          <Link to={next === "/" ? "/auth/login" : `/auth/login?next=${encodeURIComponent(next)}`} className="text-primary underline-offset-4 hover:underline">
            {t("callback.signIn")}
          </Link>
          . {t("callback.forgotPassword")}{" "}
          <Link to="/auth/reset" className="text-primary underline-offset-4 hover:underline">
            {t("callback.resetIt")}
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
