import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  User,
  CreditCard,
  Bell,
  Camera,
  Package,
  ChevronRight,
  Check,
  Instagram,
  GraduationCap,
  Award,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import LiveAccount from "@/pages/account/LiveAccount";
import { useTranslation } from "react-i18next";

// Sample data: demo mode only (DemoAccount). Live users get LiveAccount.
const userData = {
  firstName: "Lucia",
  lastName: "Alvarez",
  email: "lucia.alvarez@example.com",
  phone: "(512) 555-0149",
  pronouns: "she/her",
  dateOfBirth: "1990-05-15",
  emergencyContactName: "Marisol Alvarez",
  emergencyContactPhone: "(512) 555-0158",
  notes: "Lower back sensitivity - please remind me about modifications for forward folds.",
  avatar: "",
  instagramHandle: "",
  // Training data
  workshopsAttended: "",
  trainingsCompleted: "",
  additionalTrainingsNote: "",
  hasYttTraining: false,
  ytt200Completed: false,
  ytt300Completed: false,
  ytt500Completed: false,
  yttSchoolName: "",
  yttTrainingLocation: "",
  yttTrainingYear: "",
};

const membership = {
  type: "Unlimited Monthly",
  status: "ACTIVE",
  renewsAt: "Feb 3, 2026",
  price: 149,
};

const packs = [
  { type: "Class Pack", name: "10-Class Pack", remaining: 6, expires: "Mar 15, 2026" },
];

const DemoAccount = () => {

  const { t } = useTranslation("common");
  const { toast } = useToast();
  const [formData, setFormData] = useState(userData);
  const [preferences, setPreferences] = useState({
    emailClassReminders: true,
    smsClassReminders: false,
    newsletterEmail: true,
    marketingEmails: true,
    leaderboardVisibility: "FRIENDS" as "PUBLIC" | "FRIENDS" | "HIDDEN",
  });

  const handleSaveProfile = () => {
    toast({
      title: t("pages.account.profileUpdated"),
      description: t("pages.account.yourProfileInformationHasBeenSaved"),
    });
  };

  const handleSavePreferences = () => {
    toast({
      title: t("pages.account.preferencesUpdated"),
      description: t("pages.account.yourNotificationPreferencesHaveBeenSaved"),
    });
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("userMenu.account")}</h1>
          <p className="text-muted-foreground mt-1">{t("pages.account.manageYourProfileMembershipsAndPreferences")}</p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full sm:w-auto grid-cols-4 sm:inline-grid">
            <TabsTrigger value="profile" className="gap-2">
              <User className="h-4 w-4 hidden sm:block" />{t("teachNav.profile")}</TabsTrigger>
            <TabsTrigger value="membership" className="gap-2">
              <Package className="h-4 w-4 hidden sm:block" />
              Membership
            </TabsTrigger>
            <TabsTrigger value="billing" className="gap-2">
              <CreditCard className="h-4 w-4 hidden sm:block" />{t("adminNav.billing")}</TabsTrigger>
            <TabsTrigger value="preferences" className="gap-2">
              <Bell className="h-4 w-4 hidden sm:block" />
              Preferences
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="mt-6 space-y-6">
            {/* Avatar section */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src={formData.avatar} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                        {formData.firstName[0]}{formData.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <button
                      onClick={() => toast({ title: t("pages.account.uploadPhoto"), description: t("pages.account.photoUploadRequiresBackendStorageConnection") })}
                      className="absolute bottom-0 end-0 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors"
                    >
                      <Camera className="h-4 w-4" />
                    </button>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">
                      {formData.firstName} {formData.lastName}
                    </h3>
                    <p className="text-sm text-muted-foreground">{formData.email}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Personal info */}
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.account.personalInformation")}</CardTitle>
                <CardDescription>{t("pages.account.updateYourPersonalDetailsAndContactInformation")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">{t("pages.account.firstName")}</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">{t("pages.account.lastName")}</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">{t("contact.email")}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">{t("pages.account.phone")}</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pronouns">{t("pages.account.pronouns")}</Label>
                    <Input
                      id="pronouns"
                      value={formData.pronouns}
                      onChange={(e) => setFormData({ ...formData, pronouns: e.target.value })}
                      placeholder={t("pages.account.eGSheHerHeHimTheyThem")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dob">{t("pages.account.dateOfBirth")}</Label>
                    <Input
                      id="dob"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    />
                  </div>
                </div>

                {/* Instagram */}
                <div className="space-y-2">
                  <Label htmlFor="instagram" className="flex items-center gap-2">
                    <Instagram className="h-4 w-4" />
                    Instagram
                  </Label>
                  <div className="relative">
                    <span className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground">@</span>
                    <Input
                      id="instagram"
                      value={formData.instagramHandle}
                      onChange={(e) => setFormData({ ...formData, instagramHandle: e.target.value })}
                      placeholder={t("pages.account.yourusername")}
                      className="ps-8"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">{t("pages.account.connectWithYourYogaCommunityOnInstagram")}</p>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>{t("pages.account.emergencyContact")}</Label>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input
                      placeholder={t("pages.account.contactName")}
                      value={formData.emergencyContactName}
                      onChange={(e) =>
                        setFormData({ ...formData, emergencyContactName: e.target.value })
                      }
                    />
                    <Input
                      placeholder={t("pages.account.contactPhone")}
                      value={formData.emergencyContactPhone}
                      onChange={(e) =>
                        setFormData({ ...formData, emergencyContactPhone: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">{t("pages.account.notesForTeachers")}</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder={t("pages.account.anyInjuriesConditionsOrPreferencesYouDLike")}
                    rows={3}
                  />
                </div>

                <Button onClick={handleSaveProfile}>{t("pages.account.saveChanges")}</Button>
              </CardContent>
            </Card>

            {/* Practice & Trainings */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-lilac flex items-center justify-center">
                    <GraduationCap className="h-4 w-4 text-foreground" />
                  </div>
                  <div>
                    <CardTitle>{t("pages.account.practiceTrainings")}</CardTitle>
                    <CardDescription>{t("pages.account.addYourTrainingAndCertifications")}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Workshops & Trainings Summary */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="workshopsAttended">{t("pages.account.workshopsAttended")}</Label>
                    <Input
                      id="workshopsAttended"
                      type="number"
                      min="0"
                      value={formData.workshopsAttended}
                      onChange={(e) => setFormData({ ...formData, workshopsAttended: e.target.value })}
                      placeholder={t("pages.account.optional")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="trainingsCompleted">{t("pages.account.trainingsCompleted")}</Label>
                    <Input
                      id="trainingsCompleted"
                      type="number"
                      min="0"
                      value={formData.trainingsCompleted}
                      onChange={(e) => setFormData({ ...formData, trainingsCompleted: e.target.value })}
                      placeholder={t("pages.account.optional")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="additionalTrainings">{t("pages.account.otherTrainingsOrCertifications")}</Label>
                  <Textarea
                    id="additionalTrainings"
                    value={formData.additionalTrainingsNote}
                    onChange={(e) => setFormData({ ...formData, additionalTrainingsNote: e.target.value })}
                    placeholder={t("pages.account.eGAerialYttRestorativeTraumaInformedModules")}
                    rows={2}
                  />
                </div>

                <Separator />

                {/* YTT Section */}
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="hasYtt"
                      checked={formData.hasYttTraining}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, hasYttTraining: checked as boolean })
                      }
                    />
                    <div className="space-y-1">
                      <Label htmlFor="hasYtt" className="cursor-pointer font-medium">{t("pages.account.iHaveCompletedAYogaTeacherTrainingYtt")}</Label>
                      <p className="text-sm text-muted-foreground">{t("pages.account.shareYourYogaAllianceCertificationLevelsAndTrain")}</p>
                    </div>
                  </div>

                  {/* Collapsible YTT Panel */}
                  <div
                    className={cn(
                      "overflow-hidden transition-all duration-300 ease-in-out",
                      formData.hasYttTraining ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                    )}
                  >
                    <div className="mt-4 p-5 rounded-2xl border-2 border-lilac/50 bg-lilac/10 space-y-5">
                      <div className="flex items-center gap-2 mb-2">
                        <Award className="h-5 w-5 text-foreground" />
                        <span className="font-semibold">{t("pages.account.yogaAllianceLevels")}</span>
                      </div>

                      {/* YTT Level Checkboxes */}
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="ytt200"
                            checked={formData.ytt200Completed}
                            onCheckedChange={(checked) =>
                              setFormData({ ...formData, ytt200Completed: checked as boolean })
                            }
                          />
                          <Label htmlFor="ytt200" className="cursor-pointer">
                            <Badge variant="mint" className="text-sm">200-hour YTT</Badge>
                          </Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="ytt300"
                            checked={formData.ytt300Completed}
                            onCheckedChange={(checked) =>
                              setFormData({ ...formData, ytt300Completed: checked as boolean })
                            }
                          />
                          <Label htmlFor="ytt300" className="cursor-pointer">
                            <Badge variant="peach" className="text-sm">300-hour YTT</Badge>
                          </Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="ytt500"
                            checked={formData.ytt500Completed}
                            onCheckedChange={(checked) =>
                              setFormData({ ...formData, ytt500Completed: checked as boolean })
                            }
                          />
                          <Label htmlFor="ytt500" className="cursor-pointer">
                            <Badge variant="lilac" className="text-sm">500-hour YTT</Badge>
                          </Label>
                        </div>
                      </div>

                      {/* YTT Details */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="yttSchool">{t("pages.account.primaryYttSchoolProgram")}</Label>
                          <Input
                            id="yttSchool"
                            value={formData.yttSchoolName}
                            onChange={(e) => setFormData({ ...formData, yttSchoolName: e.target.value })}
                            placeholder={t("pages.account.eGOxatlYoga")}
                          />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="yttLocation">{t("pages.account.trainingLocation")}</Label>
                            <Input
                              id="yttLocation"
                              value={formData.yttTrainingLocation}
                              onChange={(e) => setFormData({ ...formData, yttTrainingLocation: e.target.value })}
                              placeholder={t("pages.account.cityCountryEGSeattleWaUsa")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="yttYear">{t("pages.account.yearCompleted")}</Label>
                            <Select
                              value={formData.yttTrainingYear}
                              onValueChange={(value) => setFormData({ ...formData, yttTrainingYear: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("pages.account.selectYear")} />
                              </SelectTrigger>
                              <SelectContent>
                                {years.map((year) => (
                                  <SelectItem key={year} value={year.toString()}>
                                    {year}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <Button onClick={handleSaveProfile}>{t("pages.account.saveTrainings")}</Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Membership Tab */}
          <TabsContent value="membership" className="mt-6 space-y-6">
            {/* Active membership */}
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.account.currentMembership")}</CardTitle>
                <CardDescription>{t("pages.account.yourActiveMembershipAndBenefits")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 rounded-2xl bg-mint/30">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center">
                      <Check className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{membership.type}</h3>
                        <Badge variant="mint">{t("status.active")}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Renews {membership.renewsAt} • ${membership.price}/month
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" onClick={() => toast({ title: t("pages.account.manageMembership"), description: t("pages.account.membershipManagementRequiresStripeIntegration") })}>Manage</Button>
                </div>
              </CardContent>
            </Card>

            {/* Class packs */}
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.account.classPacksPasses")}</CardTitle>
                <CardDescription>{t("pages.account.yourActivePacksAndPasses")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {packs.map((pack, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-4 rounded-2xl border"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-lilac/30 flex items-center justify-center">
                        <Package className="h-5 w-5 text-foreground" />
                      </div>
                      <div>
                        <h4 className="font-medium">{pack.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {pack.remaining} classes remaining • Expires {pack.expires}
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary">{pack.remaining} left</Badge>
                  </div>
                ))}
                <Button variant="outline" className="w-full" onClick={() => toast({ title: t("pages.account.browsePacks"), description: t("pages.account.redirectingToAvailableClassPacksAndPasses") })}>
                  Purchase More
                  <ChevronRight className="h-4 w-4 ms-1" />
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Billing Tab */}
          <TabsContent value="billing" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.account.paymentMethods")}</CardTitle>
                <CardDescription>{t("pages.account.manageYourPaymentMethods")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-4 rounded-2xl border">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                      <CreditCard className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <h4 className="font-medium">•••• •••• •••• 4242</h4>
                      <p className="text-sm text-muted-foreground">{t("pages.account.expires1227")}</p>
                    </div>
                  </div>
                  <Badge variant="secondary">Default</Badge>
                </div>
                <Button variant="outline" className="w-full" onClick={() => toast({ title: t("pages.account.addPaymentMethod"), description: t("pages.account.paymentMethodsRequireStripeIntegration") })}>
                  Add Payment Method
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("pages.account.billingHistory")}</CardTitle>
                <CardDescription>{t("pages.account.viewYourPastInvoicesAndPayments")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { date: "Jan 3, 2026", desc: "Unlimited Monthly", amount: 149 },
                    { date: "Dec 3, 2025", desc: "Unlimited Monthly", amount: 149 },
                    { date: "Nov 15, 2025", desc: "10-Class Pack", amount: 180 },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-3 border-b last:border-0"
                    >
                      <div>
                        <p className="font-medium">{item.desc}</p>
                        <p className="text-sm text-muted-foreground">{item.date}</p>
                      </div>
                      <p className="font-medium">${item.amount}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="mt-6 space-y-6">
            {/* Class Notifications */}
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.account.classNotifications")}</CardTitle>
                <CardDescription>{t("pages.account.remindersForYourBookedClasses")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t("pages.account.emailReminders")}</p>
                    <p className="text-sm text-muted-foreground">{t("pages.account.receiveEmailReminders24hAnd1hBeforeClasses")}</p>
                  </div>
                  <Switch
                    checked={preferences.emailClassReminders}
                    onCheckedChange={(checked) =>
                      setPreferences({ ...preferences, emailClassReminders: checked })
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t("pages.account.smsReminders")}</p>
                    <p className="text-sm text-muted-foreground">{t("pages.account.receiveTextMessageRemindersBeforeClasses")}</p>
                  </div>
                  <Switch
                    checked={preferences.smsClassReminders}
                    onCheckedChange={(checked) =>
                      setPreferences({ ...preferences, smsClassReminders: checked })
                    }
                  />
                </div>
              </CardContent>
            </Card>

            {/* Newsletter & Marketing */}
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.account.newsletterUpdates")}</CardTitle>
                <CardDescription>{t("pages.account.stayInTheLoopWithStudiosAndEvents")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t("pages.account.newsletter")}</p>
                    <p className="text-sm text-muted-foreground">{t("pages.account.weeklyDigestWithNewStudiosFeaturedClassesAnd")}</p>
                  </div>
                  <Switch
                    checked={preferences.newsletterEmail}
                    onCheckedChange={(checked) =>
                      setPreferences({ ...preferences, newsletterEmail: checked })
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t("pages.account.marketingEmails")}</p>
                    <p className="text-sm text-muted-foreground">{t("pages.account.specialOffersNewWorkshopsAndStudioPromotions")}</p>
                  </div>
                  <Switch
                    checked={preferences.marketingEmails}
                    onCheckedChange={(checked) =>
                      setPreferences({ ...preferences, marketingEmails: checked })
                    }
                  />
                </div>
              </CardContent>
            </Card>

            {/* Privacy */}
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.account.privacy")}</CardTitle>
                <CardDescription>{t("pages.account.controlYourPrivacySettings")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{t("pages.account.leaderboardVisibility")}</Label>
                  <Select
                    value={preferences.leaderboardVisibility}
                    onValueChange={(value) =>
                      setPreferences({
                        ...preferences,
                        leaderboardVisibility: value as typeof preferences.leaderboardVisibility,
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PUBLIC">{t("pages.account.publicAnyoneCanSeeMyStats")}</SelectItem>
                      <SelectItem value="FRIENDS">{t("pages.account.friendsOnlyOnlyFriendsCanSee")}</SelectItem>
                      <SelectItem value="HIDDEN">Hidden - Don't show me on leaderboard</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">{t("pages.account.controlsWhoCanSeeYourStatsOnThe")}</p>
                </div>

                <Button onClick={handleSavePreferences}>{t("pages.account.savePreferences")}</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
};

/** Live: the person's real account. Demo: the sample account above. */
const Account = () => {
  const { t } = useTranslation("common");
  const { isDemoMode } = useAuth();
  return isDemoMode ? <DemoAccount /> : <LiveAccount />;
};

export default Account;
