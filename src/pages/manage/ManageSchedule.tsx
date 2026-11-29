import { ManageLayout } from "@/components/layout/ManageLayout";
import { SEOHead } from "@/components/seo/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function ManageSchedule() {
  const { t } = useTranslation("manage");

  return (
    <ManageLayout>
      <SEOHead title={t("manageSchedule.seoTitle")} noindex />

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t("schedule.title")}</h1>
            <p className="text-muted-foreground">{t("schedule.subtitle")}</p>
          </div>
          <Button>
            <Plus className="h-4 w-4 me-2" />
            {t("schedule.addClass")}
          </Button>
        </div>

        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              <p>{t("schedule.emptyState")}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </ManageLayout>
  );
}