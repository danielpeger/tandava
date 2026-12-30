import { useState } from "react";
import { TeachLayout } from "@/components/teach/TeachLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Repeat2,
  Calendar,
  Clock,
  MapPin,
  Users,
  DollarSign,
  Check,
  X,
  ChevronRight,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { useLocale } from "@/contexts/LocaleContext";

interface SubOpportunity {
  id: string;
  className: string;
  style: string;
  originalTeacher: string;
  date: string;
  dayOfWeek: string;
  time: string;
  endTime: string;
  room: string;
  location: string;
  capacity: number;
  booked: number;
  pay: number;
  postedAt: string;
  matchesQualification: boolean;
}

interface SubRequest {
  id: string;
  className: string;
  style: string;
  date: string;
  dayOfWeek: string;
  time: string;
  endTime: string;
  room: string;
  booked: number;
  status: "pending" | "claimed" | "cancelled";
  requestedAt: string;
  claimedBy?: string;
  reason?: string;
}

const mockOpportunities: SubOpportunity[] = [
  {
    id: "1",
    className: "Gentle Flow",
    style: "Hatha",
    originalTeacher: "Daniel Nguyen",
    date: "Feb 10",
    dayOfWeek: "Mon",
    time: "9:30 AM",
    endTime: "10:30 AM",
    room: "Main Studio",
    location: "SOMA",
    capacity: 20,
    booked: 14,
    pay: 75,
    postedAt: "2 hours ago",
    matchesQualification: true,
  },
  {
    id: "2",
    className: "Yin Restore",
    style: "Yin",
    originalTeacher: "Mei Tanaka",
    date: "Feb 14",
    dayOfWeek: "Fri",
    time: "4:30 PM",
    endTime: "5:45 PM",
    room: "Main Studio",
    location: "SOMA",
    capacity: 20,
    booked: 8,
    pay: 65,
    postedAt: "1 day ago",
    matchesQualification: false,
  },
  {
    id: "3",
    className: "Morning Vinyasa",
    style: "Vinyasa",
    originalTeacher: "Camila Reyes",
    date: "Feb 12",
    dayOfWeek: "Wed",
    time: "7:00 AM",
    endTime: "8:15 AM",
    room: "Main Studio",
    location: "SOMA",
    capacity: 25,
    booked: 19,
    pay: 75,
    postedAt: "3 days ago",
    matchesQualification: true,
  },
  {
    id: "4",
    className: "Hot Vinyasa",
    style: "Hot",
    originalTeacher: "Tasha Greene",
    date: "Feb 18",
    dayOfWeek: "Tue",
    time: "9:00 AM",
    endTime: "10:15 AM",
    room: "Hot Room",
    location: "SOMA",
    capacity: 30,
    booked: 22,
    pay: 85,
    postedAt: "5 hours ago",
    matchesQualification: true,
  },
];

const mockRequests: SubRequest[] = [
  {
    id: "1",
    className: "Morning Vinyasa",
    style: "Vinyasa",
    date: "Feb 12",
    dayOfWeek: "Wed",
    time: "7:00 AM",
    endTime: "8:15 AM",
    room: "Main Studio",
    booked: 19,
    status: "pending",
    requestedAt: "Feb 1",
    reason: "Doctor appointment",
  },
  {
    id: "2",
    className: "Evening Vinyasa",
    style: "Vinyasa",
    date: "Feb 5",
    dayOfWeek: "Wed",
    time: "6:00 PM",
    endTime: "7:15 PM",
    room: "Main Studio",
    booked: 15,
    status: "claimed",
    requestedAt: "Jan 28",
    claimedBy: "Daniel Nguyen",
  },
  {
    id: "3",
    className: "Community Flow",
    style: "Vinyasa",
    date: "Jan 25",
    dayOfWeek: "Sat",
    time: "11:00 AM",
    endTime: "12:15 PM",
    room: "Main Studio",
    booked: 20,
    status: "cancelled",
    requestedAt: "Jan 20",
    reason: "Personal emergency",
  },
];

export default function TeachSubs() {

  const { t } = useTranslation("common");
  const { getDayName } = useLocale();
  const weekdayIndex: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const demoDay = (value: string) =>
    value in weekdayIndex ? getDayName(weekdayIndex[value], "short") : value;
  const demoDate = (value: string) => {
    const map: Record<string, string> = {
      "Feb 5": "pages.teach.demo.feb5",
      "Feb 10": "pages.teach.demo.feb10",
      "Feb 12": "pages.teach.demo.feb12",
      "Feb 14": "pages.teach.demo.feb14",
      "Feb 18": "pages.teach.demo.feb18",
      "Jan 20": "pages.teach.demo.jan20",
      "Jan 25": "pages.teach.demo.jan25",
      "Jan 28": "pages.teach.demo.jan28",
      "Feb 1": "pages.teach.demo.feb1",
    };
    return map[value] ? t(map[value]) : value;
  };
  const demoRoom = (value: string) => {
    if (value === "Main Studio") return t("pages.teach.demo.mainStudio");
    if (value === "Hot Room") return t("pages.teach.demo.hotRoom");
    return value;
  };
  const demoPosted = (value: string) => {
    if (value === "2 hours ago") return t("pages.teach.demo.twoHoursAgo");
    if (value === "1 day ago") return t("pages.teach.demo.oneDayAgo");
    if (value === "3 days ago") return t("pages.teach.demo.threeDaysAgo");
    if (value === "5 hours ago") return t("pages.teach.demo.fiveHoursAgo");
    return value;
  };
  const demoReason = (value?: string) => {
    if (value === "Doctor appointment") return t("pages.teach.demo.doctorAppointment");
    if (value === "Personal emergency") return t("pages.teach.demo.personalEmergency");
    return value;
  };
  const [claimDialogOpen, setClaimDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] =
    useState<SubOpportunity | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<SubRequest | null>(
    null
  );
  const { toast } = useToast();

  const pendingRequests = mockRequests.filter((r) => r.status === "pending");
  const pastRequests = mockRequests.filter((r) => r.status !== "pending");

  const handleClaimSub = () => {
    if (!selectedOpportunity) return;
    toast({
      title: t("pages.teach.subs.subClaimed"),
      description: t("pages.teach.subs.claimedDesc", { name: selectedOpportunity.className, date: demoDate(selectedOpportunity.date), time: selectedOpportunity.time }),
    });
    setClaimDialogOpen(false);
    setSelectedOpportunity(null);
  };

  const handleCancelRequest = () => {
    if (!selectedRequest) return;
    toast({
      title: t("pages.teach.subs.requestCancelled"),
      description: t("pages.teach.subs.cancelledDesc", { name: selectedRequest.className }),
    });
    setCancelDialogOpen(false);
    setSelectedRequest(null);
  };

  const getStatusBadge = (status: SubRequest["status"]) => {
    switch (status) {
      case "pending":
        return (
          <Badge
            variant="outline"
            className="text-[10px] border-accent-gold/50 text-accent-gold"
          >{t("status.pending")}</Badge>
        );
      case "claimed":
        return (
          <Badge className="text-[10px] bg-accent-mint/30 text-foreground border-0">
            {t("pages.teach.subs.covered")}
          </Badge>
        );
      case "cancelled":
        return (
          <Badge variant="secondary" className="text-[10px]">{t("status.cancelled")}</Badge>
        );
      default:
        return null;
    }
  };

  return (
    <TeachLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("teachNav.subs")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("pages.teach.subs.findCoverageOrPickUpExtraClasses")}</p>
        </div>

        <Tabs defaultValue="opportunities" className="space-y-6">
          <TabsList>
            <TabsTrigger value="opportunities" className="gap-2">
              <Repeat2 className="h-4 w-4" />
              {t("pages.teach.subs.openOpportunities")}
              <Badge variant="secondary" className="ms-1 text-[10px]">
                {mockOpportunities.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="requests" className="gap-2">
              <Clock className="h-4 w-4" />
              {t("pages.teach.subs.myRequests")}
              {pendingRequests.length > 0 && (
                <Badge className="ms-1 text-[10px] bg-accent-gold/20 text-accent-gold border-0">
                  {pendingRequests.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Open Opportunities */}
          <TabsContent value="opportunities" className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{t("pages.teach.subs.classesThatNeedCoverageMatchingYourQualification")}</p>
            </div>

            {mockOpportunities.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Repeat2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">{t("pages.teach.subs.noOpenSubOpportunitiesRightNow")}</p>
                  <p className="text-xs text-muted-foreground mt-1">{t("pages.teach.subs.checkBackLaterForNewRequests")}</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {mockOpportunities.map((opp) => (
                  <Card
                    key={opp.id}
                    className={`transition-colors ${
                      opp.matchesQualification
                        ? "hover:border-foreground/30"
                        : "opacity-60"
                    }`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex gap-4 min-w-0">
                          {/* Date & Time */}
                          <div className="shrink-0 w-24 text-center p-3 rounded-xl bg-secondary/50">
                            <p className="text-xs text-muted-foreground">
                              {demoDay(opp.dayOfWeek)}
                            </p>
                            <p className="text-sm font-bold">{demoDate(opp.date)}</p>
                            <p className="text-xs font-medium mt-1">{opp.time}</p>
                          </div>

                          {/* Details */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-semibold">
                                {opp.className}
                              </h3>
                              <Badge variant="outline" className="text-[10px]">
                                {opp.style}
                              </Badge>
                              {!opp.matchesQualification && (
                                <Badge
                                  variant="secondary"
                                  className="text-[10px]"
                                >
                                  {t("pages.teach.subs.outsideQualifications")}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {t("pages.teach.subs.coveringFor", { teacher: opp.originalTeacher })}
                            </p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {demoRoom(opp.room)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {opp.time} - {opp.endTime}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {t("pages.teach.subs.bookedOfCapacity", { booked: opp.booked, capacity: opp.capacity })}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                              {t("pages.teach.subs.postedWhen", { when: demoPosted(opp.postedAt) })}
                            </p>
                          </div>
                        </div>

                        {/* Pay & Action */}
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <div className="flex items-center gap-1 text-lg font-bold text-foreground">
                            <DollarSign className="h-4 w-4" />
                            {opp.pay}
                          </div>
                          <Button
                            size="sm"
                            disabled={!opp.matchesQualification}
                            onClick={() => {
                              setSelectedOpportunity(opp);
                              setClaimDialogOpen(true);
                            }}
                          >
                            <Check className="h-3 w-3 me-1" />
                            {t("pages.teach.subs.claim")}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* My Requests */}
          <TabsContent value="requests" className="space-y-6">
            {/* Pending Requests */}
            {pendingRequests.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{t("pages.teach.subs.pendingRequests")}</h2>
                {pendingRequests.map((req) => (
                  <Card
                    key={req.id}
                    className="border-accent-gold/30 bg-accent-gold/5"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex gap-4 min-w-0">
                          {/* Date & Time */}
                          <div className="shrink-0 w-24 text-center p-3 rounded-xl bg-accent-gold/10">
                            <p className="text-xs text-muted-foreground">
                              {demoDay(req.dayOfWeek)}
                            </p>
                            <p className="text-sm font-bold">{demoDate(req.date)}</p>
                            <p className="text-xs font-medium mt-1">{req.time}</p>
                          </div>

                          {/* Details */}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-semibold">
                                {req.className}
                              </h3>
                              {getStatusBadge(req.status)}
                            </div>
                            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {demoRoom(req.room)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {t("pages.teach.subs.bookedCount", { count: req.booked })}
                              </span>
                            </div>
                            {req.reason && (
                              <p className="text-xs text-muted-foreground mt-2">
                                {t("pages.teach.subs.reasonLabel", { reason: demoReason(req.reason) })}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground mt-1">
                              {t("pages.teach.dashboard.requestedWhen", { when: demoDate(req.requestedAt) })}
                            </p>
                          </div>
                        </div>

                        {/* Action */}
                        <Button
                          variant="outline"
                          size="sm"
                          className="shrink-0 text-destructive border-destructive/30 hover:bg-destructive/10"
                          onClick={() => {
                            setSelectedRequest(req);
                            setCancelDialogOpen(true);
                          }}
                        >
                          <X className="h-3 w-3 me-1" />{t("actions.cancel")}</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Past Requests */}
            {pastRequests.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{t("pages.teach.subs.pastRequests")}</h2>
                {pastRequests.map((req) => (
                  <Card key={req.id} className="bg-secondary/30">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex gap-4 min-w-0">
                          {/* Date & Time */}
                          <div className="shrink-0 w-24 text-center p-3 rounded-xl bg-secondary/50">
                            <p className="text-xs text-muted-foreground">
                              {demoDay(req.dayOfWeek)}
                            </p>
                            <p className="text-sm font-bold">{demoDate(req.date)}</p>
                            <p className="text-xs font-medium mt-1">{req.time}</p>
                          </div>

                          {/* Details */}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-semibold">
                                {req.className}
                              </h3>
                              {getStatusBadge(req.status)}
                            </div>
                            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {demoRoom(req.room)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {t("pages.teach.subs.bookedCount", { count: req.booked })}
                              </span>
                            </div>
                            {req.claimedBy && (
                              <p className="text-xs text-foreground mt-2">
                                {t("pages.teach.subs.coveredBy", { name: req.claimedBy })}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground mt-1">
                              {t("pages.teach.dashboard.requestedWhen", { when: demoDate(req.requestedAt) })}
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {mockRequests.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">{t("pages.teach.subs.noSubRequestsYet")}</p>
                  <p className="text-xs text-muted-foreground mt-1">{t("pages.teach.subs.requestASubFromYourScheduleWhenYou")}</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Claim Sub Dialog */}
      <Dialog open={claimDialogOpen} onOpenChange={setClaimDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>{t("pages.teach.subs.claimThisSub")}</DialogTitle>
            <DialogDescription>
              {t("pages.teach.subs.confirmTeach")}
            </DialogDescription>
          </DialogHeader>
          {selectedOpportunity && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-secondary/50">
                <h3 className="text-sm font-semibold">
                  {selectedOpportunity.className}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {t("pages.teach.subs.coveringFor", { teacher: selectedOpportunity.originalTeacher })}
                </p>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {demoDay(selectedOpportunity.dayOfWeek)}, {demoDate(selectedOpportunity.date)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{selectedOpportunity.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{demoRoom(selectedOpportunity.room)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {t("pages.teach.subs.bookedCount", { count: selectedOpportunity.booked })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-accent-mint/10 border border-accent-mint/40">
                <span className="text-sm font-medium">{t("pages.teach.subs.compensation")}</span>
                <span className="text-lg font-bold text-foreground">
                  ${selectedOpportunity.pay}
                </span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setClaimDialogOpen(false)}>{t("actions.cancel")}</Button>
            <Button onClick={handleClaimSub}>
              <Check className="h-4 w-4 me-2" />
              {t("pages.teach.subs.confirmClaim")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Request Alert Dialog */}
      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("pages.teach.subs.cancelSubRequest")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("pages.teach.subs.cancelSubBody", { name: selectedRequest?.className ?? "", date: demoDate(selectedRequest?.date ?? "") })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("pages.teach.subs.keepRequest")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelRequest}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("pages.teach.subs.cancelRequest")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TeachLayout>
  );
}
