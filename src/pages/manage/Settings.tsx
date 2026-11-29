import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useMyStudio } from "@/hooks/useBooking";
import { data as backendData, isBackendConfigured } from "@/lib/backend";
import { toForm, toPatch, type StudioSettingsRow, showSettingsTab } from "@/lib/hosted/studioSettings";
import { STUDIO_CURRENCIES } from "@/lib/currency";
import { ManageLayout } from "@/components/manage/ManageLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  Globe,
  Palette,
  CreditCard,
  Bell,
  Shield,
  MapPin,
  Save,
  Search,
  CheckCircle,
  ExternalLink,
  Copy,
  RefreshCw,
  AlertCircle,
  Lightbulb,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { PayoutsCard } from "@/components/manage/PayoutsCard";
import { nativeApp } from "@/lib/native/platform";
import { useToast } from "@/hooks/use-toast";
import { OXATL_STUDIO } from "@/data/demo/oxatl-yoga";
import { useTranslation } from "react-i18next";

export default function SettingsManage() {

  const { t } = useTranslation("manage");
  const { toast } = useToast();
  // Demo defaults come from the canonical demo studio; a live studio's row replaces them.
  const [studioName, setStudioName] = useState(OXATL_STUDIO.name);
  const [studioSlug, setStudioSlug] = useState(OXATL_STUDIO.slug);
  const [studioEmail, setStudioEmail] = useState(OXATL_STUDIO.email ?? "");
  const [studioPhone, setStudioPhone] = useState(OXATL_STUDIO.phone ?? "");
  const [studioWebsite, setStudioWebsite] = useState(OXATL_STUDIO.website ?? "");
  const [timezone, setTimezone] = useState(OXATL_STUDIO.timezone);
  const [currency, setCurrency] = useState(OXATL_STUDIO.currency);

  const [cancelMinutes, setCancelMinutes] = useState("120");
  const [lateCancelFee, setLateCancelFee] = useState("15");
  const [noShowFee, setNoShowFee] = useState("20");
  const [waitlistEnabled, setWaitlistEnabled] = useState(true);
  const [maxWaitlist, setMaxWaitlist] = useState("10");

  const [primaryColor, setPrimaryColor] = useState("#4fd1c5");
  const [secondaryColor, setSecondaryColor] = useState("#f687b3");
  const [discoverable, setDiscoverable] = useState(false);
  const [pageLive, setPageLive] = useState(false);

  // SEO Settings
  const [metaDescription, setMetaDescription] = useState("Yoga, pilates and meditation on East 6th, South Congress and North Lamar. New students get 30 days unlimited for $49.");
  const [googleVerification, setGoogleVerification] = useState("");
  const [googleAnalyticsId, setGoogleAnalyticsId] = useState("");
  const [facebookPixelId, setFacebookPixelId] = useState("");
  const [googleBusinessProfileId, setGoogleBusinessProfileId] = useState("");
  const [sitemapAutoGenerate, setSitemapAutoGenerate] = useState(true);

  const seoScore = 78; // Would be calculated based on completeness
  const seoChecks = [
    { name: "Meta description set", pass: metaDescription.length >= 120 },
    { name: "Google verification added", pass: googleVerification.length > 0 },
    { name: "Sitemap configured", pass: sitemapAutoGenerate },
    { name: "Google Business linked", pass: googleBusinessProfileId.length > 0 },
    { name: "Analytics configured", pass: googleAnalyticsId.length > 0 },
  ];

  // Live studio: load and save the real `studios` row. Demo keeps sample values.
  const { isDemoMode } = useAuth();
  const live = !isDemoMode && isBackendConfigured();
  const { data: myStudio, isLoading: studioLoading } = useMyStudio();
  const studioId = myStudio?.studio_id ?? null;
  const [expressEnabled, setExpressEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  // True once the real row has replaced the sample values. Saving before that
  // would write the demo defaults over the owner's studio.
  const [loaded, setLoaded] = useState(false);

  const applyRow = (row: StudioSettingsRow) => {
    const f = toForm(row);
    setStudioName(f.name);
    setStudioSlug(f.slug);
    setStudioEmail(f.email);
    setStudioPhone(f.phone);
    setStudioWebsite(f.website);
    setTimezone(f.timezone);
    setCurrency(f.currency);
    setPrimaryColor(f.primaryColor);
    setSecondaryColor(f.secondaryColor);
    setCancelMinutes(f.cancelMinutes);
    setLateCancelFee(f.lateCancelFee);
    setNoShowFee(f.noShowFee);
    setWaitlistEnabled(f.waitlistEnabled);
    setMaxWaitlist(f.maxWaitlist);
    setDiscoverable(Boolean(row.discoverable));
    setPageLive(Boolean(row.page_live));
    setExpressEnabled(Boolean(row.express_booking_enabled));
  };

  useEffect(() => {
    if (!live || !studioId) return;
    let cancelled = false;
    backendData.getStudioSettings(studioId).then(({ data, error }) => {
      if (cancelled) return;
      if (error || !data) {
        toast({ title: t("pages.settings.couldNotLoadYourStudio"), description: error?.message ?? "Try again in a moment.", variant: "destructive" });
        return;
      }
      applyRow(data);
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
    // applyRow and toast are stable for this purpose; reload only when the studio changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, studioId]);

  const handleSave = async () => {
    if (!live) {
      toast({ title: t("pages.featureSettings.settingsSaved"), description: t("pages.settings.demoModeNothingIsStored") });
      return;
    }
    if (!studioId) {
      toast({ title: t("pages.settings.noStudioYet"), description: t("pages.settings.finishStudioSetupFirstThenComeBackTo"), variant: "destructive" });
      return;
    }
    if (!loaded) {
      toast({ title: t("pages.settings.stillLoading"), description: t("pages.settings.yourStudioSettingsHaveNotLoadedYetTry"), variant: "destructive" });
      return;
    }
    const result = toPatch({
      name: studioName,
      slug: studioSlug,
      email: studioEmail,
      phone: studioPhone,
      website: studioWebsite,
      timezone,
      currency,
      primaryColor,
      secondaryColor,
      cancelMinutes,
      lateCancelFee,
      noShowFee,
      waitlistEnabled,
      maxWaitlist,
    });
    if (result.status === "invalid") {
      toast({ title: t("pages.settings.checkTheseFields"), description: result.errors.join(" "), variant: "destructive" });
      return;
    }
    setSaving(true);
    const { data, error } = await backendData.updateStudioSettings(studioId, result.patch);
    setSaving(false);
    if (error || !data) {
      toast({ title: t("shared.notSaved"), description: error?.message ?? "Try again in a moment.", variant: "destructive" });
      return;
    }
    applyRow(data);
    toast({ title: t("pages.featureSettings.settingsSaved"), description: t("pages.settings.yourStudioSettingsHaveBeenUpdated") });
  };

  /** Listing switches save immediately: an owner who unlists expects it to take effect now. */
  const saveSwitch = async (patch: { discoverable?: boolean; express_booking_enabled?: boolean; page_live?: boolean }) => {
    if (!live) {
      // Mirror the database rule: listing publishes the page, unpublishing unlists.
      if (patch.page_live !== undefined) {
        setPageLive(patch.page_live);
        if (!patch.page_live) setDiscoverable(false);
      }
      if (patch.discoverable !== undefined) {
        setDiscoverable(patch.discoverable);
        if (patch.discoverable) setPageLive(true);
      }
      if (patch.express_booking_enabled !== undefined) setExpressEnabled(patch.express_booking_enabled);
      return;
    }
    if (!studioId) {
      toast({ title: t("pages.settings.noStudioYet"), description: t("pages.settings.finishStudioSetupFirst"), variant: "destructive" });
      return;
    }
    const { data, error } = await backendData.updateStudioSettings(studioId, patch);
    if (error || !data) {
      toast({ title: t("shared.notSaved"), description: error?.message ?? "Try again in a moment.", variant: "destructive" });
      return;
    }
    // Only the switches: unsaved edits elsewhere in the form stay as typed.
    setDiscoverable(Boolean(data.discoverable));
    setPageLive(Boolean(data.page_live));
    setExpressEnabled(Boolean(data.express_booking_enabled));
    toast({ title: t("shared.saved") });
  };

  return (
    <ManageLayout>
      <div className="space-y-6 max-w-3xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("studioSettings")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("pages.settings.configureYourStudioPreferencesAndPolicies")}</p>
          {live && (
            <p className="text-xs text-muted-foreground mt-2">{t("pages.settings.everySettingOnThisPageSavesToYour")}</p>
          )}
        </div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="general" className="text-xs">
              <Building2 className="h-3.5 w-3.5 me-1.5" />
              General
            </TabsTrigger>
            {showSettingsTab("locations", live) && (
            <TabsTrigger value="locations" className="text-xs">
              <MapPin className="h-3.5 w-3.5 me-1.5" />{t("pages.settings.locations")}</TabsTrigger>
            )}
            <TabsTrigger value="policies" className="text-xs">
              <Shield className="h-3.5 w-3.5 me-1.5" />
              Policies
            </TabsTrigger>
            <TabsTrigger value="branding" className="text-xs">
              <Palette className="h-3.5 w-3.5 me-1.5" />{t("pages.onboarding.branding")}</TabsTrigger>
            {/* Payout setup is web only: the Studio app sells and sets up nothing about payments. */}
            {!nativeApp && (
            <TabsTrigger value="billing" className="text-xs">
              <CreditCard className="h-3.5 w-3.5 me-1.5" />{t("pages.memberDetail.billing")}</TabsTrigger>
            )}
            {showSettingsTab("notifications", live) && (
            <TabsTrigger value="notifications" className="text-xs">
              <Bell className="h-3.5 w-3.5 me-1.5" />{t("nav.notifications")}</TabsTrigger>
            )}
            {showSettingsTab("seo", live) && (
            <TabsTrigger value="seo" className="text-xs">
              <Search className="h-3.5 w-3.5 me-1.5" />
              SEO
            </TabsTrigger>
            )}
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general" className="space-y-6">
            {/* Booking page and Discover */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Booking page and Discover
                </CardTitle>
                <CardDescription>{t("pages.settings.yourOwnBookingPageWorksOnItsOwn")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium">{t("pages.settings.bookingPageLive")}</p>
                    <p className="text-xs text-muted-foreground">
                      Students can see your classes and book or buy at{" "}
                      <span className="font-mono">{(import.meta.env.VITE_APP_URL || "https://tandavastudio.com").replace(/^https?:\/\//, "")}/s/{studioSlug}</span>
                      . Turn off while you are still setting up.
                    </p>
                  </div>
                  <Switch aria-label={t("pages.settings.bookingPageLive")} checked={pageLive} onCheckedChange={(v) => saveSwitch({ page_live: v })} disabled={live && (studioLoading || !loaded)} />
                </div>
                <Separator className="my-4" />
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium">{t("pages.settings.listOnTandavaDiscover")}</p>
                    <p className="text-xs text-muted-foreground">{t("pages.settings.yourPublicClassesAlsoAppearWhereStudentsSearch")}</p>
                  </div>
                  <Switch aria-label={t("pages.settings.listOnTandavaDiscover")} checked={discoverable} onCheckedChange={(v) => saveSwitch({ discoverable: v })} disabled={live && (studioLoading || !loaded)} />
                </div>
                <Separator className="my-4" />
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium">{t("pages.settings.guestBookingNoAccountNeeded")}</p>
                    <p className="text-xs text-muted-foreground">{t("pages.settings.newStudentsBookAClassWithNameAnd")}</p>
                  </div>
                  <Switch aria-label={t("pages.settings.guestBooking")} checked={expressEnabled} onCheckedChange={(v) => saveSwitch({ express_booking_enabled: v })} disabled={live && (studioLoading || !loaded)} />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.manageSettings.studioInformation")}</CardTitle>
                <CardDescription>{t("pages.settings.basicDetailsAboutYourStudio")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="studioName">{t("pages.settings.studioName")}</Label>
                    <Input id="studioName" value={studioName} onChange={(e) => setStudioName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="studioSlug">{t("pages.settings.urlSlug")}</Label>
                    <Input id="studioSlug" value={studioSlug} readOnly={live} onChange={(e) => setStudioSlug(e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">{t("pages.settings.contactEmail")}</Label>
                    <Input id="email" type="email" value={studioEmail} onChange={(e) => setStudioEmail(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">{t("pages.settings.phone")}</Label>
                    <Input id="phone" value={studioPhone} onChange={(e) => setStudioPhone(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">{t("pages.settings.website")}</Label>
                  <Input id="website" value={studioWebsite} onChange={(e) => setStudioWebsite(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t("pages.onboarding.timezone")}</Label>
                    <Select value={timezone} onValueChange={setTimezone}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="America/New_York">{t("pages.settings.easternEt")}</SelectItem>
                        <SelectItem value="America/Chicago">{t("pages.settings.centralCt")}</SelectItem>
                        <SelectItem value="America/Denver">{t("pages.settings.mountainMt")}</SelectItem>
                        <SelectItem value="America/Los_Angeles">{t("pages.settings.pacificPt")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{t("pages.settings.currency")}</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STUDIO_CURRENCIES.map(([code, label]) => (
                          <SelectItem key={code} value={code}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end pt-2">
                  <Button onClick={handleSave} disabled={saving || (live && !loaded)}>
                    <Save className="h-4 w-4 me-2" />
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Locations */}
          {/* No backing store yet: shown in the demo only. */}
          {showSettingsTab("locations", live) && (
          <TabsContent value="locations" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{t("pages.settings.locations")}</CardTitle>
                    <CardDescription>{t("pages.settings.manageYourStudioLocations")}</CardDescription>
                  </div>
                  <Button size="sm" onClick={() => toast({ title: t("pages.settings.addLocation"), description: t("pages.settings.locationFormOpenedConfigureWithSupabaseForPersis") })}>
                    <MapPin className="h-4 w-4 me-2" />
                    Add Location
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-xl border border-border">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold">{t("pages.settings.somaLocation")}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{t("pages.settings.east6thStreetAustinTx")}</p>
                      <div className="flex gap-2 mt-2 text-xs text-muted-foreground">
                        <span>{t("pages.settings.s3Rooms")}</span>
                        <span>{t("pages.settings.mainStudioHotRoomMeditationRoom")}</span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">{t("shared.edit")}</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          )}

          {/* Policies */}
          <TabsContent value="policies" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.settings.cancellationNoShowPolicies")}</CardTitle>
                <CardDescription>{t("pages.settings.setTheRulesForClassCancellationsAndNo")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{t("pages.settings.cancellationWindowMinutesBeforeClass")}</Label>
                  <Input
                    type="number"
                    value={cancelMinutes}
                    onChange={(e) => setCancelMinutes(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Students must cancel at least {cancelMinutes} minutes before class to avoid a fee
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Late Cancel Fee ($)</Label>
                    <Input
                      type="number"
                      value={lateCancelFee}
                      onChange={(e) => setLateCancelFee(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>No-Show Fee ($)</Label>
                    <Input
                      type="number"
                      value={noShowFee}
                      onChange={(e) => setNoShowFee(e.target.value)}
                    />
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{t("pages.settings.waitlist")}</p>
                    <p className="text-xs text-muted-foreground">{t("pages.settings.allowStudentsToJoinAWaitlistWhenClasses")}</p>
                  </div>
                  <Switch checked={waitlistEnabled} onCheckedChange={setWaitlistEnabled} />
                </div>

                {waitlistEnabled && (
                  <div className="space-y-2">
                    <Label>{t("pages.settings.maxWaitlistSize")}</Label>
                    <Input
                      type="number"
                      value={maxWaitlist}
                      onChange={(e) => setMaxWaitlist(e.target.value)}
                    />
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <Button onClick={handleSave} disabled={saving || (live && !loaded)}>
                    <Save className="h-4 w-4 me-2" />
                    Save Policies
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Branding */}
          <TabsContent value="branding" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.settings.brandCustomization")}</CardTitle>
                <CardDescription>{t("pages.settings.customizeHowYourStudioAppearsToStudents")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t("pages.settings.primaryColor")}</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="w-12 h-10 p-1"
                      />
                      <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>{t("pages.settings.secondaryColor")}</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="color"
                        value={secondaryColor}
                        onChange={(e) => setSecondaryColor(e.target.value)}
                        className="w-12 h-10 p-1"
                      />
                      <Input value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} />
                    </div>
                  </div>
                </div>

                {/* Logo upload needs storage; demo only for now. */}
                {!live && (
                  <>
                <Separator />

                <div className="space-y-2">
                  <Label>{t("pages.settings.logo")}</Label>
                  <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                    <p className="text-sm text-muted-foreground">{t("pages.settings.dragAndDropYourLogoOrClickTo")}</p>
                    <p className="text-xs text-muted-foreground mt-1">{t("pages.settings.pngSvgOrJpg512x512pxRecommended")}</p>
                    <Button variant="outline" size="sm" className="mt-3" onClick={() => toast({ title: t("pages.onDemand.upload"), description: t("pages.settings.logoUploadRequiresSupabaseStorageConnection") })}>Upload Logo</Button>
                  </div>
                </div>
                  </>
                )}

                <div className="flex justify-end pt-2">
                  <Button onClick={handleSave} disabled={saving || (live && !loaded)}>
                    <Save className="h-4 w-4 me-2" />
                    Save Branding
                  </Button>
                </div>
              </CardContent>
            </Card>

          </TabsContent>

          {/* Billing / Stripe */}
          {!nativeApp && (
          <TabsContent value="billing" className="space-y-6">
            {live ? (
              <PayoutsCard />
            ) : (
              <>
            <Card>
              <CardHeader>
                <CardTitle>{t("payouts.title")}</CardTitle>
                <CardDescription>{t("pages.settings.setUpPayoutsSoStudentsCanPayYou")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-xl border-2 border-dashed border-border text-center">
                  <CreditCard className="h-8 w-8 text-muted-foreground mx-auto" />
                  <h3 className="text-sm font-semibold mt-3">{t("payouts.setUpPayouts")}</h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                    Students pay by card for memberships, class packs and drop-ins, and the money is paid out to your bank.
                    Payments are processed by Stripe.
                  </p>
                  <Button className="mt-4" onClick={() => toast({ title: t("payouts.title"), description: t("pages.onboarding.payoutSetupIsAvailableOnceABackendIs") })}>{t("payouts.setUpPayouts")}</Button>
                </div>
              </CardContent>
            </Card>
              </>
            )}
          </TabsContent>
          )}

          {/* Notifications */}
          {/* No backing store yet: shown in the demo only. */}
          {showSettingsTab("notifications", live) && (
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.settings.notificationPreferences")}</CardTitle>
                <CardDescription>{t("pages.settings.configureWhenAndHowStudentsAndStaffAre")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: "Booking confirmation", desc: "Send confirmation when a student books a class", enabled: true },
                  { label: "Class reminder", desc: "Remind students 2 hours before class", enabled: true },
                  { label: "Cancellation notice", desc: "Notify students when a class is cancelled", enabled: true },
                  { label: "Sub notification", desc: "Notify students when a teacher is subbed", enabled: true },
                  { label: "Waitlist promotion", desc: "Notify students when promoted from waitlist", enabled: true },
                  { label: "Membership expiring", desc: "Warn students 7 days before membership expires", enabled: false },
                  { label: "Pack running low", desc: "Notify students when they have 2 or fewer classes left", enabled: false },
                ].map((pref, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{pref.label}</p>
                      <p className="text-xs text-muted-foreground">{pref.desc}</p>
                    </div>
                    <Switch defaultChecked={pref.enabled} />
                  </div>
                ))}
                <div className="flex justify-end pt-2">
                  <Button onClick={handleSave} disabled={saving || (live && !loaded)}>
                    <Save className="h-4 w-4 me-2" />
                    Save Notifications
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          )}

          {/* SEO Settings */}
          {/* No backing store yet: shown in the demo only. */}
          {showSettingsTab("seo", live) && (
          <TabsContent value="seo" className="space-y-6">
            {/* SEO Score Card */}
            <Card className="border-primary/20">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Search className="h-5 w-5" />
                    SEO Health Score
                  </CardTitle>
                  <Badge className={seoScore >= 70 ? "bg-accent-sage/20 text-accent-sage" : seoScore >= 40 ? "bg-accent-gold/20 text-accent-gold" : "bg-accent-coral/20 text-accent-coral"}>
                    {seoScore}/100
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <Progress value={seoScore} className="h-2 mb-4" />
                <div className="grid grid-cols-2 gap-2">
                  {seoChecks.map((check, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      {check.pass ? (
                        <CheckCircle className="h-3 w-3 text-accent-sage" />
                      ) : (
                        <AlertCircle className="h-3 w-3 text-accent-coral" />
                      )}
                      <span className={check.pass ? "text-muted-foreground" : "text-foreground"}>
                        {check.name}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Meta Settings */}
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.settings.searchEngineOptimization")}</CardTitle>
                <CardDescription>{t("pages.settings.helpSearchEnginesAndAiAssistantsUnderstandYour")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="metaDesc">{t("pages.settings.metaDescription")}</Label>
                  <Textarea
                    id="metaDesc"
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    placeholder={t("pages.settings.describeYourStudioIn150160Characters")}
                    rows={3}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{t("pages.settings.appearsInGoogleSearchResults")}</span>
                    <span className={metaDescription.length > 160 ? "text-accent-coral" : ""}>
                      {metaDescription.length}/160
                    </span>
                  </div>
                </div>

                <Separator />

                {/* Google Search Console */}
                <div className="space-y-2">
                  <Label htmlFor="googleVerify">{t("pages.settings.googleSearchConsoleVerification")}</Label>
                  <Input
                    id="googleVerify"
                    value={googleVerification}
                    onChange={(e) => setGoogleVerification(e.target.value)}
                    placeholder={t("pages.settings.pasteVerificationMetaTagContent")}
                  />
                  <p className="text-xs text-muted-foreground">
                    Get this from{" "}
                    <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
                      Google Search Console <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </p>
                </div>

                <Separator />

                {/* Sitemap */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{t("pages.settings.autoGenerateSitemap")}</p>
                      <p className="text-xs text-muted-foreground">{t("pages.settings.automaticallyUpdateSitemapWhenContentChanges")}</p>
                    </div>
                    <Switch checked={sitemapAutoGenerate} onCheckedChange={setSitemapAutoGenerate} />
                  </div>

                  <div className="flex items-center gap-2 p-3 rounded-xl bg-secondary/30">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <code className="text-xs flex-1">https://{studioSlug}.tandava.yoga/sitemap.xml</code>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => {
                      navigator.clipboard.writeText(`https://${studioSlug}.tandava.yoga/sitemap.xml`);
                      toast({ title: t("pages.settings.copiedToClipboard") });
                    }}>
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button onClick={handleSave} disabled={saving || (live && !loaded)}>
                    <Save className="h-4 w-4 me-2" />
                    Save SEO Settings
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Analytics & Tracking */}
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.settings.analyticsTracking")}</CardTitle>
                <CardDescription>{t("pages.settings.connectTrackingToolsToMeasureYourMarketingPerfor")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="ga4">{t("pages.settings.googleAnalytics4Id")}</Label>
                  <Input
                    id="ga4"
                    value={googleAnalyticsId}
                    onChange={(e) => setGoogleAnalyticsId(e.target.value)}
                    placeholder={t("pages.settings.gXxxxxxxxxx")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fbPixel">{t("pages.settings.facebookPixelId")}</Label>
                  <Input
                    id="fbPixel"
                    value={facebookPixelId}
                    onChange={(e) => setFacebookPixelId(e.target.value)}
                    placeholder="1234567890"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gbp">{t("pages.settings.googleBusinessProfileId")}</Label>
                  <Input
                    id="gbp"
                    value={googleBusinessProfileId}
                    onChange={(e) => setGoogleBusinessProfileId(e.target.value)}
                    placeholder={t("pages.settings.accounts123Locations456")}
                  />
                  <p className="text-xs text-muted-foreground">{t("pages.settings.linksYourStudioToGoogleMapsAndLocal")}</p>
                </div>

                <div className="flex justify-end pt-2">
                  <Button onClick={handleSave} disabled={saving || (live && !loaded)}>
                    <Save className="h-4 w-4 me-2" />
                    Save Tracking
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* LLM GEO Info */}
            <Card className="border-accent-gold/30 bg-accent-gold/5">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Lightbulb className="h-5 w-5 text-accent-gold mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">{t("pages.settings.aiAssistantDiscovery")}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Tandava automatically optimizes your site for AI assistants like ChatGPT and Claude.
                      Your class schedules, pricing, and studio information are structured so AI can
                      answer questions about your studio accurately.
                    </p>
                    <a href="/docs/guides/llm-geo" className="text-xs text-primary hover:underline inline-flex items-center gap-1 mt-2">
                      Learn more about LLM GEO <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          )}
        </Tabs>
      </div>
    </ManageLayout>
  );
}
