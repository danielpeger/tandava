import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { Turnstile, useCaptchaReady } from "@/components/auth/Turnstile";
import { AuthCard } from "@/components/auth/AuthCard";
import { nativeApp } from "@/lib/native/platform";
import { productName, showPlatformCredit } from "@/lib/brand";
import { useTranslation } from "react-i18next";

/** /auth/reset: ask for the account email and send a recovery link. */
export default function ResetPassword() {
  const { resetPassword } = useAuth();
  const { t } = useTranslation("auth");
  const { t: tc } = useTranslation("common");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const captchaReady = useCaptchaReady();

  const appName = nativeApp === "studio" && showPlatformCredit() ? tc("appNames.studio") : productName();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await resetPassword(email.trim());
    setBusy(false);
    if (error) setError(error.message);
    else setSent(true);
  };

  if (sent) {
    return (
      <AuthCard
        title={t("reset.checkEmailTitle")}
        subtitle={t("reset.checkEmailSubtitle", { email: email.trim() })}
      >
        {nativeApp && (
          <p className="text-sm text-muted-foreground">
            {t("reset.nativeAppHint", { appName })}
          </p>
        )}
        <Button asChild variant="outline" className="w-full">
          <Link to="/auth/login">{t("reset.backToSignIn")}</Link>
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("reset.title")} subtitle={t("reset.subtitle")}>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">{t("email")}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Turnstile />
        <Button type="submit" className="w-full" disabled={busy || !email || !captchaReady}>
          {busy ? t("actions.sending", { ns: "common" }) : t("reset.sendResetLink")}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          <Link to="/auth/login" className="text-primary hover:underline">
            {t("reset.backToSignIn")}
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}