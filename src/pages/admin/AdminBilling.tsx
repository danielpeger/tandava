import { AdminLayout } from "@/components/layout/AdminLayout";
import { SEOHead } from "@/components/seo/SEOHead";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "react-i18next";

export default function AdminBilling() {
  const { t } = useTranslation("manage");

  return (
    <AdminLayout>
      <SEOHead title={t("adminBilling.seoTitle")} noindex />

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("adminBilling.title")}</h1>
          <p className="text-muted-foreground">{t("adminBilling.subtitle")}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("adminBilling.stripeConfig")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12 text-muted-foreground">
              <p>{t("adminBilling.configureStripe")}</p>
              <p className="text-sm mt-2">
                {t("adminBilling.seeDocs")}{" "}
                <code className="text-xs bg-muted px-1.5 py-0.5 rounded">docs/developer/stripe-setup.md</code>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}