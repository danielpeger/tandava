import { ManageLayout } from "@/components/layout/ManageLayout";
import { SEOHead } from "@/components/seo/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "react-i18next";

export default function ManageInbox() {
  const { t } = useTranslation("manage");

  return (
    <ManageLayout>
      <SEOHead title={t("inbox.seoTitle")} noindex />

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("inbox.title")}</h1>
          <p className="text-muted-foreground">{t("inbox.subtitle")}</p>
        </div>

        <Tabs defaultValue="inquiries">
          <TabsList>
            <TabsTrigger value="inquiries">{t("inbox.tabInquiries")}</TabsTrigger>
            <TabsTrigger value="member-messages">{t("inbox.tabMemberMessages")}</TabsTrigger>
            <TabsTrigger value="class-feedback">{t("inbox.tabClassFeedback")}</TabsTrigger>
          </TabsList>

          <TabsContent value="inquiries">
            <Card>
              <CardContent className="py-12">
                <div className="text-center text-muted-foreground">
                  <p>{t("inbox.emptyInquiries")}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="member-messages">
            <Card>
              <CardContent className="py-12">
                <div className="text-center text-muted-foreground">
                  <p>{t("inbox.emptyMemberMessages")}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="class-feedback">
            <Card>
              <CardContent className="py-12">
                <div className="text-center text-muted-foreground">
                  <p>{t("inbox.emptyClassFeedback")}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ManageLayout>
  );
}