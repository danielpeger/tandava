import { useState } from "react";
import { ManageLayout } from "@/components/manage/ManageLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Star,
  MessageSquare,
  Bell,
  Clock,
  Send,
  Link2,
  CheckCircle2,
  XCircle,
  Settings2,
  Smartphone,
  Key,
  Save,
  TestTube,
  ExternalLink,
  AlertCircle,
  Mail,
  Shield,
} from "lucide-react";
import type { EmailProviderType, SmsProviderType, PushProviderType } from "@/lib/notifications/types";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

// Mock review platform connections
const reviewPlatforms = [
  {
    id: "google",
    name: "Google Business",
    icon: "G",
    connected: true,
    lastSync: "2 hours ago",
    reviewCount: 127,
    avgRating: 4.8,
  },
  {
    id: "yelp",
    name: "Yelp",
    icon: "Y",
    connected: false,
    lastSync: null,
    reviewCount: 0,
    avgRating: 0,
  },
  {
    id: "facebook",
    name: "Facebook",
    icon: "f",
    connected: true,
    lastSync: "1 day ago",
    reviewCount: 45,
    avgRating: 4.9,
  },
];

// Mock SMS templates
const defaultSmsTemplates = [
  {
    id: "booking_confirm",
    name: "Booking Confirmation",
    template: "Hi {{first_name}}, your booking for {{class_name}} on {{date}} at {{time}} is confirmed! See you at {{studio_name}}.",
  },
  {
    id: "class_reminder",
    name: "Class Reminder",
    template: "Hi {{first_name}}! Reminder: {{class_name}} starts in {{time_until}} at {{studio_name}}. Reply CANCEL to cancel.",
  },
  {
    id: "review_request",
    name: "Review Request",
    template: "Hi {{first_name}}, thank you for practicing with us! We'd love your feedback: {{review_link}}",
  },
  {
    id: "waitlist_promoted",
    name: "Waitlist Promotion",
    template: "Great news {{first_name}}! A spot opened up in {{class_name}} on {{date}}. Book now to confirm your spot!",
  },
];

export default function NotificationSettings() {

  const { t } = useTranslation("manage");
  const { isDemoMode } = useAuth();
  const { toast } = useToast();

  // Review request automation settings
  const [reviewAutomationEnabled, setReviewAutomationEnabled] = useState(true);
  const [reviewDelayHours, setReviewDelayHours] = useState("2");
  const [reviewMinClasses, setReviewMinClasses] = useState("3");
  const [reviewPlatformPriority, setReviewPlatformPriority] = useState("google");
  const [reviewFrequencyDays, setReviewFrequencyDays] = useState("90");

  // SMS settings
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [smsProvider, setSmsProvider] = useState("twilio");
  const [twilioSid, setTwilioSid] = useState("");
  const [twilioToken, setTwilioToken] = useState("");
  const [twilioPhone, setTwilioPhone] = useState("");
  const [smsTemplates, setSmsTemplates] = useState(defaultSmsTemplates);
  const [editingTemplate, setEditingTemplate] = useState<string | null>(null);

  // Push notification settings
  const [pushEnabled, setPushEnabled] = useState(true);
  const [vapidPublicKey, setVapidPublicKey] = useState("");
  const [vapidPrivateKey, setVapidPrivateKey] = useState("");

  // Default reminder timing
  const [reminderTiming, setReminderTiming] = useState("2");
  const [secondReminder, setSecondReminder] = useState(true);
  const [secondReminderTiming, setSecondReminderTiming] = useState("24");

  const handleSave = (section: string) => {
    toast({
      title: t("pages.featureSettings.settingsSaved"),
      description: `${section} settings have been updated.`,
    });
  };

  const handleTestNotification = (type: string) => {
    toast({
      title: t("pages.notificationSettings.testNotificationSent"),
      description: `A test ${type} notification has been sent to your account.`,
    });
  };

  const handleConnectPlatform = (platform: string) => {
    toast({
      title: t("pages.notificationSettings.connectionInitiated"),
      description: `Connecting to ${platform}... (This is a demo)`,
    });
  };

  const handleDisconnectPlatform = (platform: string) => {
    toast({
      title: t("pages.notificationSettings.platformDisconnected"),
      description: `${platform} has been disconnected.`,
      variant: "destructive",
    });
  };

  const updateTemplate = (id: string, newTemplate: string) => {
    setSmsTemplates(templates =>
      templates.map(t => t.id === id ? { ...t, template: newTemplate } : t)
    );
  };

  return (
    <ManageLayout>
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("pages.notificationSettings.notificationSettings")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("pages.notificationSettings.configureAutomatedNotificationsSmsMessagingAndRe")}</p>
        </div>

        {/* Provider-agnostic info banner */}
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-3">
          <Shield className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium">{t("pages.notificationSettings.providerAgnosticNotifications")}</p>
            <p className="text-xs mt-0.5">
              Tandava supports multiple notification providers. You can switch providers anytime
              without changing your application code. All credentials are encrypted at rest.
            </p>
          </div>
        </div>

        <Tabs defaultValue="email" className="space-y-6">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="email" className="text-xs">
              <Mail className="h-3.5 w-3.5 me-1.5" />{t("pages.campaigns.email")}</TabsTrigger>
            <TabsTrigger value="sms" className="text-xs">
              <MessageSquare className="h-3.5 w-3.5 me-1.5" />{t("pages.campaigns.sms")}</TabsTrigger>
            <TabsTrigger value="push" className="text-xs">
              <Bell className="h-3.5 w-3.5 me-1.5" />{t("pages.campaigns.push")}</TabsTrigger>
            <TabsTrigger value="reviews" className="text-xs">
              <Star className="h-3.5 w-3.5 me-1.5" />
              Reviews
            </TabsTrigger>
            <TabsTrigger value="timing" className="text-xs">
              <Clock className="h-3.5 w-3.5 me-1.5" />
              Timing
            </TabsTrigger>
          </TabsList>

          {/* Email Provider Tab */}
          <TabsContent value="email" className="space-y-6">
            {!isDemoMode ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Email delivery
                </CardTitle>
                <CardDescription>
                  Tandava sends booking confirmations, receipts and reminders for you. There is nothing to set up.
                  Self-hosting? Email is configured with Edge Function secrets (EMAIL_PROVIDER, RESEND_API_KEY, EMAIL_FROM).
                </CardDescription>
              </CardHeader>
            </Card>
            ) : (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      Email Provider Configuration
                    </CardTitle>
                    <CardDescription>{t("pages.notificationSettings.configureYourEmailProviderForSendingNotification")}</CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                    <CheckCircle2 className="h-3 w-3 me-1" />
                    Connected
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{t("pages.notificationSettings.emailProvider")}</Label>
                  <Select defaultValue="sendgrid">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sendgrid">{t("pages.notificationSettings.sendgridHighDeliverabilityAnalytics")}</SelectItem>
                      <SelectItem value="resend">{t("pages.notificationSettings.resendModernEmailApi")}</SelectItem>
                      <SelectItem value="postmark">{t("pages.notificationSettings.postmarkFastTransactionalEmail")}</SelectItem>
                      <SelectItem value="ses">{t("pages.notificationSettings.amazonSesLowCostScalable")}</SelectItem>
                      <SelectItem value="mailgun">{t("pages.notificationSettings.mailgunEmailValidationRouting")}</SelectItem>
                      <SelectItem value="smtp">{t("pages.notificationSettings.customSmtpUseYourOwnServer")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="p-4 rounded-xl bg-secondary/50 space-y-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Key className="h-4 w-4" />
                    SendGrid Credentials
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="emailApiKey">{t("pages.notificationSettings.apiKey")}</Label>
                    <Input
                      id="emailApiKey"
                      type="password"
                      placeholder={t("pages.notificationSettings.sgXxxxxx")}
                      defaultValue="SG.****"
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium">Sender Settings</h4>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{t("pages.notificationSettings.fromName")}</Label>
                      <Input placeholder={t("pages.notificationSettings.oxatlYogaStudio")} defaultValue="Oxatl Yoga Studio" />
                    </div>
                    <div className="space-y-2">
                      <Label>{t("pages.notificationSettings.fromEmail")}</Label>
                      <Input placeholder={t("pages.notificationSettings.helloOxatlyogaCom")} defaultValue="hello@oxatlyoga.com" />
                    </div>
                    <div className="space-y-2">
                      <Label>{t("pages.notificationSettings.replyToEmail")}</Label>
                      <Input placeholder={t("pages.notificationSettings.supportOxatlyogaCom")} defaultValue="support@oxatlyoga.com" />
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-2">
                  <Button variant="outline" onClick={() => handleTestNotification("email")}>
                    <Send className="h-4 w-4 me-2" />
                    Send Test Email
                  </Button>
                  <Button onClick={() => handleSave("Email provider")}>
                    <Save className="h-4 w-4 me-2" />
                    Save Configuration
                  </Button>
                </div>
              </CardContent>
            </Card>
            )}

            {/* Email Notification Types */}
            <Card>
              <CardHeader>
                <CardTitle>{t("pages.notificationSettings.emailNotificationTypes")}</CardTitle>
                <CardDescription>{t("pages.notificationSettings.configureWhichEmailsAreSentAutomatically")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: "Booking Confirmation", desc: "When a class is booked", enabled: true },
                  { label: "Class Reminder", desc: "24h and 1h before class", enabled: true },
                  { label: "Cancellation Notice", desc: "When a class is cancelled", enabled: true },
                  { label: "Waitlist Promotion", desc: "When moved off waitlist", enabled: true },
                  { label: "Payment Receipt", desc: "After successful payment", enabled: true },
                  { label: "Payment Failed", desc: "When payment fails", enabled: true },
                  { label: "Membership Expiring", desc: "7 days before expiry", enabled: true },
                  { label: "Membership Renewed", desc: "After auto-renewal", enabled: true },
                  { label: "Welcome Email", desc: "When a new member signs up", enabled: true },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch defaultChecked={item.enabled} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Review Request Automation Tab */}
          <TabsContent value="reviews" className="space-y-6">
            {/* Review Automation Settings */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{t("pages.notificationSettings.reviewRequestAutomation")}</CardTitle>
                    <CardDescription>{t("pages.notificationSettings.automaticallyRequestReviewsFromMembersAfterClass")}</CardDescription>
                  </div>
                  <Switch
                    checked={reviewAutomationEnabled}
                    onCheckedChange={setReviewAutomationEnabled}
                  />
                </div>
              </CardHeader>
              {reviewAutomationEnabled && (
                <CardContent className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{t("pages.notificationSettings.delayAfterClassHours")}</Label>
                      <Select value={reviewDelayHours} onValueChange={setReviewDelayHours}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">{t("pages.notificationSettings.s1Hour")}</SelectItem>
                          <SelectItem value="2">{t("pages.notificationSettings.s2Hours")}</SelectItem>
                          <SelectItem value="4">{t("pages.notificationSettings.s4Hours")}</SelectItem>
                          <SelectItem value="24">{t("pages.notificationSettings.s24Hours")}</SelectItem>
                          <SelectItem value="48">{t("pages.notificationSettings.s48Hours")}</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">{t("pages.notificationSettings.waitThisLongAfterClassBeforeSendingRequest")}</p>
                    </div>
                    <div className="space-y-2">
                      <Label>{t("pages.notificationSettings.minimumClassesAttended")}</Label>
                      <Select value={reviewMinClasses} onValueChange={setReviewMinClasses}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">{t("pages.notificationSettings.s1Class")}</SelectItem>
                          <SelectItem value="3">{t("pages.notificationSettings.s3Classes")}</SelectItem>
                          <SelectItem value="5">{t("pages.notificationSettings.s5Classes")}</SelectItem>
                          <SelectItem value="10">{t("pages.notificationSettings.s10Classes")}</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">{t("pages.notificationSettings.onlyRequestReviewsFromMembersWhoHaveAttended")}</p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{t("pages.notificationSettings.preferredPlatform")}</Label>
                      <Select value={reviewPlatformPriority} onValueChange={setReviewPlatformPriority}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="google">{t("pages.notificationSettings.googleBusiness")}</SelectItem>
                          <SelectItem value="yelp">{t("pages.notificationSettings.yelp")}</SelectItem>
                          <SelectItem value="facebook">{t("pages.notificationSettings.facebook")}</SelectItem>
                          <SelectItem value="rotate">{t("pages.notificationSettings.rotatePlatforms")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>{t("pages.notificationSettings.requestFrequencyLimit")}</Label>
                      <Select value={reviewFrequencyDays} onValueChange={setReviewFrequencyDays}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="30">{t("pages.notificationSettings.oncePer30Days")}</SelectItem>
                          <SelectItem value="60">{t("pages.notificationSettings.oncePer60Days")}</SelectItem>
                          <SelectItem value="90">{t("pages.notificationSettings.oncePer90Days")}</SelectItem>
                          <SelectItem value="180">{t("pages.notificationSettings.oncePer6Months")}</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">{t("pages.notificationSettings.donTAskTheSameMemberMoreOften")}</p>
                    </div>
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => handleTestNotification("review request")}>
                      <TestTube className="h-4 w-4 me-2" />
                      Send Test Request
                    </Button>
                    <Button onClick={() => handleSave("Review automation")}>
                      <Save className="h-4 w-4 me-2" />
                      Save Settings
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Platform Connections */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link2 className="h-5 w-5" />
                  Review Platform Connections
                </CardTitle>
                <CardDescription>{t("pages.notificationSettings.connectYourBusinessProfilesToEnableReviewRequest")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {reviewPlatforms.map((platform) => (
                  <div
                    key={platform.id}
                    className="flex items-center justify-between p-4 rounded-xl border"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-white ${
                        platform.id === "google" ? "bg-blue-500" :
                        platform.id === "yelp" ? "bg-red-500" :
                        "bg-blue-600"
                      }`}>
                        {platform.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{platform.name}</h4>
                          {platform.connected ? (
                            <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                              <CheckCircle2 className="h-3 w-3 me-1" />
                              Connected
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-muted-foreground">
                              <XCircle className="h-3 w-3 me-1" />
                              Not connected
                            </Badge>
                          )}
                        </div>
                        {platform.connected ? (
                          <p className="text-sm text-muted-foreground">
                            {platform.reviewCount} reviews | {platform.avgRating} avg rating | Synced {platform.lastSync}
                          </p>
                        ) : (
                          <p className="text-sm text-muted-foreground">{t("pages.notificationSettings.connectToEnableReviewRequests")}</p>
                        )}
                      </div>
                    </div>
                    {platform.connected ? (
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                          <ExternalLink className="h-4 w-4 me-1" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDisconnectPlatform(platform.name)}
                        >
                          Disconnect
                        </Button>
                      </div>
                    ) : (
                      <Button onClick={() => handleConnectPlatform(platform.name)}>
                        Connect
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* SMS Settings Tab */}
          <TabsContent value="sms" className="space-y-6">
            {/* SMS Provider Configuration */}
            {!isDemoMode ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings2 className="h-5 w-5" />
                  Text messages
                </CardTitle>
                <CardDescription>{t("pages.notificationSettings.textRemindersAreNotSwitchedOnForHosted")}</CardDescription>
              </CardHeader>
            </Card>
            ) : (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Settings2 className="h-5 w-5" />
                      SMS Provider Configuration
                    </CardTitle>
                    <CardDescription>{t("pages.notificationSettings.configureYourSmsProviderForSendingNotifications")}</CardDescription>
                  </div>
                  <Switch checked={smsEnabled} onCheckedChange={setSmsEnabled} />
                </div>
              </CardHeader>
              {smsEnabled && (
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>{t("pages.notificationSettings.smsProvider")}</Label>
                    <Select value={smsProvider} onValueChange={setSmsProvider}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="twilio">{t("pages.notificationSettings.twilio")}</SelectItem>
                        <SelectItem value="messagebird">{t("pages.notificationSettings.messagebird")}</SelectItem>
                        <SelectItem value="vonage">{t("pages.notificationSettings.vonageNexmo")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  <div className="p-4 rounded-xl bg-secondary/50 space-y-4">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Key className="h-4 w-4" />
                      {smsProvider === "twilio" ? "Twilio" : smsProvider === "messagebird" ? "MessageBird" : "Vonage"} Credentials
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="sid">{t("pages.notificationSettings.accountSid")}</Label>
                        <Input
                          id="sid"
                          type="password"
                          placeholder={t("pages.notificationSettings.acxxxxxxxxxxxxxxxxx")}
                          value={twilioSid}
                          onChange={(e) => setTwilioSid(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="token">{t("pages.notificationSettings.authToken")}</Label>
                        <Input
                          id="token"
                          type="password"
                          placeholder={t("pages.notificationSettings.yourAuthToken")}
                          value={twilioToken}
                          onChange={(e) => setTwilioToken(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">{t("pages.notificationSettings.smsPhoneNumber")}</Label>
                      <Input
                        id="phone"
                        placeholder={t("pages.notificationSettings.s15550000000")}
                        value={twilioPhone}
                        onChange={(e) => setTwilioPhone(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">{t("pages.notificationSettings.thePhoneNumberThatWillSendSmsMessages")}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
                    <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                    <p className="text-sm text-amber-700 dark:text-amber-400">{t("pages.notificationSettings.smsCredentialsAreStoredSecurelyAndEncryptedAt")}</p>
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => handleTestNotification("SMS")}>
                      <Send className="h-4 w-4 me-2" />
                      Send Test SMS
                    </Button>
                    <Button onClick={() => handleSave("SMS provider")}>
                      <Save className="h-4 w-4 me-2" />
                      Save Configuration
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>
            )}

            {/* SMS Templates */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  SMS Templates
                </CardTitle>
                <CardDescription>{t("pages.notificationSettings.customizeTheMessageTemplatesForDifferentNotifica")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {smsTemplates.map((template) => (
                  <div key={template.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="font-medium">{template.name}</Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingTemplate(
                          editingTemplate === template.id ? null : template.id
                        )}
                      >
                        {editingTemplate === template.id ? "Done" : "Edit"}
                      </Button>
                    </div>
                    {editingTemplate === template.id ? (
                      <Textarea
                        value={template.template}
                        onChange={(e) => updateTemplate(template.id, e.target.value)}
                        rows={3}
                        className="font-mono text-sm"
                      />
                    ) : (
                      <div className="p-3 rounded-lg bg-secondary/50 text-sm font-mono">
                        {template.template}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Available variables: {`{{first_name}}, {{class_name}}, {{date}}, {{time}}, {{studio_name}}, {{review_link}}`}
                    </p>
                  </div>
                ))}

                <div className="flex justify-end pt-2">
                  <Button onClick={() => handleSave("SMS templates")}>
                    <Save className="h-4 w-4 me-2" />
                    Save Templates
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Push Notification Settings Tab */}
          <TabsContent value="push" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Smartphone className="h-5 w-5" />
                      Push Notification Settings
                    </CardTitle>
                    <CardDescription>{t("pages.notificationSettings.configureWebPushNotificationsForBrowsersAndMobil")}</CardDescription>
                  </div>
                  <Switch checked={pushEnabled} onCheckedChange={setPushEnabled} />
                </div>
              </CardHeader>
              {pushEnabled && (
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-xl bg-secondary/50 space-y-4">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Key className="h-4 w-4" />
                      VAPID Keys (Web Push)
                    </div>
                    <p className="text-xs text-muted-foreground">{t("pages.notificationSettings.vapidKeysAreRequiredForWebPushNotifications")}</p>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="vapidPublic">{t("pages.notificationSettings.publicKey")}</Label>
                        <Input
                          id="vapidPublic"
                          placeholder={t("pages.notificationSettings.bel62iuyguivxikv69yvieuibia")}
                          value={vapidPublicKey}
                          onChange={(e) => setVapidPublicKey(e.target.value)}
                          className="font-mono text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="vapidPrivate">{t("pages.notificationSettings.privateKey")}</Label>
                        <Input
                          id="vapidPrivate"
                          type="password"
                          placeholder={t("pages.notificationSettings.yourPrivateVapidKey")}
                          value={vapidPrivateKey}
                          onChange={(e) => setVapidPrivateKey(e.target.value)}
                          className="font-mono text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border space-y-3">
                    <h4 className="font-medium">Push notification types</h4>
                    <div className="space-y-3">
                      {[
                        { label: "Booking confirmations", desc: "Notify when a class is booked", enabled: true },
                        { label: "Class reminders", desc: "Remind members before class starts", enabled: true },
                        { label: "Waitlist updates", desc: "Notify when promoted from waitlist", enabled: true },
                        { label: "Cancellation notices", desc: "Notify when a class is cancelled", enabled: true },
                        { label: "Teacher substitutions", desc: "Notify when teacher changes", enabled: false },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">{item.label}</p>
                            <p className="text-xs text-muted-foreground">{item.desc}</p>
                          </div>
                          <Switch defaultChecked={item.enabled} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => handleTestNotification("push")}>
                      <Bell className="h-4 w-4 me-2" />
                      Send Test Push
                    </Button>
                    <Button onClick={() => handleSave("Push notification")}>
                      <Save className="h-4 w-4 me-2" />
                      Save Settings
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>
          </TabsContent>

          {/* Default Reminder Timing Tab */}
          <TabsContent value="timing" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Default Reminder Timing
                </CardTitle>
                <CardDescription>{t("pages.notificationSettings.setWhenMembersReceiveClassRemindersByDefault")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>{t("pages.notificationSettings.primaryReminder")}</Label>
                    <Select value={reminderTiming} onValueChange={setReminderTiming}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0.5">{t("pages.notificationSettings.s30MinutesBefore")}</SelectItem>
                        <SelectItem value="1">{t("pages.notificationSettings.s1HourBefore")}</SelectItem>
                        <SelectItem value="2">{t("pages.notificationSettings.s2HoursBefore")}</SelectItem>
                        <SelectItem value="3">{t("pages.notificationSettings.s3HoursBefore")}</SelectItem>
                        <SelectItem value="4">{t("pages.notificationSettings.s4HoursBefore")}</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">{t("pages.notificationSettings.thisIsWhenTheMainReminderNotificationIs")}</p>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{t("pages.notificationSettings.secondReminder")}</p>
                      <p className="text-sm text-muted-foreground">{t("pages.notificationSettings.sendAnEarlierReminderNotification")}</p>
                    </div>
                    <Switch checked={secondReminder} onCheckedChange={setSecondReminder} />
                  </div>

                  {secondReminder && (
                    <div className="space-y-2">
                      <Label>{t("pages.notificationSettings.secondReminderTiming")}</Label>
                      <Select value={secondReminderTiming} onValueChange={setSecondReminderTiming}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="6">{t("pages.notificationSettings.s6HoursBefore")}</SelectItem>
                          <SelectItem value="12">{t("pages.notificationSettings.s12HoursBefore")}</SelectItem>
                          <SelectItem value="24">{t("pages.notificationSettings.s24HoursBefore")}</SelectItem>
                          <SelectItem value="48">{t("pages.notificationSettings.s48HoursBefore")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="p-4 rounded-xl border space-y-3">
                  <h4 className="font-medium">Reminder delivery channels</h4>
                  <p className="text-xs text-muted-foreground">{t("pages.notificationSettings.selectWhichChannelsToUseForClassReminders")}</p>
                  <div className="space-y-3">
                    {[
                      { label: "Email", desc: "Send reminder via email", enabled: true },
                      { label: "SMS", desc: "Send reminder via text message", enabled: true },
                      { label: "Push notification", desc: "Send browser/app push notification", enabled: true },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">{item.label}</p>
                          <p className="text-xs text-muted-foreground">{item.desc}</p>
                        </div>
                        <Switch defaultChecked={item.enabled} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button onClick={() => handleSave("Reminder timing")}>
                    <Save className="h-4 w-4 me-2" />
                    Save Timing Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ManageLayout>
  );
}
