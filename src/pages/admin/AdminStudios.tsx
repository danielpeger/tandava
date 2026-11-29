import { AdminLayout } from "@/components/layout/AdminLayout";
import { SEOHead } from "@/components/seo/SEOHead";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

export default function AdminStudios() {
  const { toast } = useToast();
  const { t } = useTranslation("manage");

  return (
    <AdminLayout>
      <SEOHead title={t("adminStudios.seoTitle")} noindex />

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t("adminStudios.title")}</h1>
            <p className="text-muted-foreground">{t("adminStudios.subtitle")}</p>
          </div>
          <Button
            onClick={() =>
              toast({
                title: t("adminStudios.addStudioToast"),
                description: t("adminStudios.addStudioToastDesc"),
              })
            }
          >
            <Plus className="h-4 w-4 me-2" />
            {t("adminStudios.addStudio")}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("adminStudios.allStudios")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12 text-muted-foreground">
              <p>{t("adminStudios.emptyState")}</p>
              <p className="text-sm mt-2">
                {t("adminStudios.seeDocs")}{" "}
                <code className="text-xs bg-muted px-1.5 py-0.5 rounded">docs/developer/setup.md</code>{" "}
                {t("adminStudios.setupInstructions")}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}