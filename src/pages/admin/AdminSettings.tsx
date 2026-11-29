import { AdminLayout } from "@/components/layout/AdminLayout";
import { SEOHead } from "@/components/seo/SEOHead";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";

export default function AdminSettings() {
  const { t } = useTranslation("manage");

  const envVars = [
    { key: "VITE_SUPABASE_URL", labelKey: "adminSettings.envVars.supabaseUrl", categoryKey: "adminSettings.envVars.database" },
    { key: "VITE_SUPABASE_ANON_KEY", labelKey: "adminSettings.envVars.supabaseAnonKey", categoryKey: "adminSettings.envVars.database" },
    { key: "VITE_STRIPE_PUBLISHABLE_KEY", labelKey: "adminSettings.envVars.stripePublishableKey", categoryKey: "adminSettings.envVars.payments" },
    { key: "VITE_SENTRY_DSN", labelKey: "adminSettings.envVars.sentryDsn", categoryKey: "adminSettings.envVars.monitoring" },
    { key: "VITE_APP_URL", labelKey: "adminSettings.envVars.appUrl", categoryKey: "adminSettings.envVars.application" },
    { key: "VITE_APP_NAME", labelKey: "adminSettings.envVars.appName", categoryKey: "adminSettings.envVars.application" },
  ] as const;

  return (
    <AdminLayout>
      <SEOHead title={t("adminSettings.seoTitle")} noindex />

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("adminSettings.title")}</h1>
          <p className="text-muted-foreground">{t("adminSettings.subtitle")}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("adminSettings.envTitle")}</CardTitle>
            <CardDescription>{t("adminSettings.envDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {envVars.map((v) => {
                const value = import.meta.env[v.key];
                const isSet = Boolean(value && !value.includes("placeholder") && !value.includes("your-"));
                return (
                  <div key={v.key} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium">{t(v.labelKey)}</p>
                      <code className="text-xs text-muted-foreground">{v.key}</code>
                    </div>
                    <Badge variant={isSet ? "default" : "secondary"}>
                      {isSet ? t("adminSettings.configured") : t("adminSettings.notSet")}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}