import { AdminLayout } from "@/components/layout/AdminLayout";
import { SEOHead } from "@/components/seo/SEOHead";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "react-i18next";

export default function AdminFeedback() {
  const { t } = useTranslation("manage");

  return (
    <AdminLayout>
      <SEOHead title={t("adminFeedback.seoTitle")} noindex />

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("adminFeedback.title")}</h1>
          <p className="text-muted-foreground">{t("adminFeedback.subtitle")}</p>
        </div>

        <Tabs defaultValue="feedback">
          <TabsList>
            <TabsTrigger value="feedback">{t("adminFeedback.tabFeedback")}</TabsTrigger>
            <TabsTrigger value="support">{t("adminFeedback.tabSupport")}</TabsTrigger>
          </TabsList>

          <TabsContent value="feedback">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("adminFeedback.platformFeedback")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-muted-foreground">
                  <p>{t("adminFeedback.emptyFeedback")}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="support">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("adminFeedback.studioSupport")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-muted-foreground">
                  <p>{t("adminFeedback.emptySupport")}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}