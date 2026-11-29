import { ManageLayout } from "@/components/layout/ManageLayout";
import { SEOHead } from "@/components/seo/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "react-i18next";

export default function ManageMembers() {
  const { t } = useTranslation("manage");

  return (
    <ManageLayout>
      <SEOHead title={t("members.seoTitle")} noindex />

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("members.title")}</h1>
          <p className="text-muted-foreground">{t("members.subtitle")}</p>
        </div>

        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              <p>{t("members.emptyState")}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </ManageLayout>
  );
}