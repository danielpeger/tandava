import { AdminLayout } from "@/components/layout/AdminLayout";
import { SEOHead } from "@/components/seo/SEOHead";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "react-i18next";

export default function AdminUsers() {
  const { t } = useTranslation("manage");

  return (
    <AdminLayout>
      <SEOHead title={t("adminUsers.seoTitle")} noindex />

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("adminUsers.title")}</h1>
          <p className="text-muted-foreground">{t("adminUsers.subtitle")}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("adminUsers.allUsers")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12 text-muted-foreground">
              <p>{t("adminUsers.connectSupabase")}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}