import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { data as backendData } from "@/lib/backend";
import { toLocationForm, toLocationPatch, type StudioLocationForm } from "@/lib/hosted/studioLocation";
import { OXATL_LOCATIONS } from "@/data/demo/oxatl-yoga";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Save } from "lucide-react";

const emptyForm = (): StudioLocationForm => ({
  name: "", addressLine1: "", addressLine2: "", city: "", state: "", zip: "",
  country: "", phone: "", rooms: "", amenities: "",
});

const demoForm = (): StudioLocationForm => {
  const loc = OXATL_LOCATIONS[0];
  return {
    name: loc.name,
    addressLine1: loc.address_line1,
    addressLine2: loc.address_line2 ?? "",
    city: loc.city,
    state: loc.state,
    zip: loc.postal_code,
    country: loc.country,
    phone: loc.phone,
    rooms: loc.rooms.map((room) => room.name).join(", "),
    amenities: "",
  };
};

export function LocationSettingsCard({ live, studioId }: { live: boolean; studioId: string | null }) {
  const { t } = useTranslation("manage");
  const { toast } = useToast();
  const [form, setForm] = useState<StudioLocationForm>(live ? emptyForm() : demoForm());
  const [locationId, setLocationId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(!live);
  const [saving, setSaving] = useState(false);
  const [missing, setMissing] = useState(false);

  const setField = (key: keyof StudioLocationForm, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    if (!live || !studioId) return;
    let cancelled = false;
    backendData.getStudioLocation(studioId).then(({ data, error }) => {
      if (cancelled) return;
      if (error) {
        toast({ title: t("pages.settings.couldNotLoadYourLocation"), description: error.message, variant: "destructive" });
        return;
      }
      if (!data) {
        setMissing(true);
        setLoaded(true);
        return;
      }
      setLocationId(data.id);
      setForm(toLocationForm(data));
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [live, studioId, t, toast]);

  const handleSave = async () => {
    if (!live) {
      toast({ title: t("pages.featureSettings.settingsSaved"), description: t("pages.settings.demoModeNothingIsStored") });
      return;
    }
    if (!studioId) {
      toast({ title: t("pages.settings.noStudioYet"), description: t("pages.settings.finishStudioSetupFirst"), variant: "destructive" });
      return;
    }
    if (!loaded || !locationId) {
      toast({ title: t("pages.settings.stillLoading"), description: t("pages.settings.yourLocationHasNotLoadedYet"), variant: "destructive" });
      return;
    }
    const result = toLocationPatch(form);
    if (result.status === "invalid") {
      toast({ title: t("pages.settings.checkTheseFields"), description: t("pages.settings.locationNameIsRequired"), variant: "destructive" });
      return;
    }
    setSaving(true);
    const { data, error } = await backendData.updateStudioLocation(studioId, locationId, result.patch);
    setSaving(false);
    if (error || !data) {
      toast({ title: t("shared.notSaved"), description: error?.message ?? t("pages.settings.tryAgainInAMoment"), variant: "destructive" });
      return;
    }
    setForm(toLocationForm(data));
    toast({ title: t("pages.featureSettings.settingsSaved"), description: t("pages.settings.yourLocationHasBeenUpdated") });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("pages.settings.location")}</CardTitle>
        <CardDescription>{t("pages.settings.editYourStudioLocation")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {missing ? (
          <p className="text-sm text-muted-foreground">{t("pages.settings.noLocationYet")}</p>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="location-name">{t("pages.settings.locationName")}</Label>
              <Input id="location-name" value={form.name} onChange={(e) => setField("name", e.target.value)} disabled={live && !loaded} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location-address">{t("pages.settings.streetAddress")}</Label>
              <Input id="location-address" value={form.addressLine1} onChange={(e) => setField("addressLine1", e.target.value)} disabled={live && !loaded} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location-address2">{t("pages.settings.addressLine2")}</Label>
              <Input id="location-address2" value={form.addressLine2} onChange={(e) => setField("addressLine2", e.target.value)} disabled={live && !loaded} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location-city">{t("pages.settings.city")}</Label>
                <Input id="location-city" value={form.city} onChange={(e) => setField("city", e.target.value)} disabled={live && !loaded} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location-zip">{t("pages.settings.postalCode")}</Label>
                <Input id="location-zip" value={form.zip} onChange={(e) => setField("zip", e.target.value)} disabled={live && !loaded} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location-state">{t("pages.settings.stateOrCounty")}</Label>
                <Input id="location-state" value={form.state} onChange={(e) => setField("state", e.target.value)} disabled={live && !loaded} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location-country">{t("pages.settings.country")}</Label>
                <Input id="location-country" value={form.country} onChange={(e) => setField("country", e.target.value)} disabled={live && !loaded} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location-phone">{t("pages.settings.phone")}</Label>
              <Input id="location-phone" value={form.phone} onChange={(e) => setField("phone", e.target.value)} disabled={live && !loaded} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location-rooms">{t("pages.settings.roomsCommaSeparated")}</Label>
              <Input id="location-rooms" value={form.rooms} onChange={(e) => setField("rooms", e.target.value)} disabled={live && !loaded} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location-amenities">{t("pages.settings.amenitiesCommaSeparated")}</Label>
              <Input id="location-amenities" value={form.amenities} onChange={(e) => setField("amenities", e.target.value)} disabled={live && !loaded} />
            </div>
            <div className="flex justify-end pt-2">
              <Button onClick={() => void handleSave()} disabled={saving || (live && !loaded)}>
                <Save className="h-4 w-4 me-2" />
                {t("pages.settings.saveLocation")}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
