#!/usr/bin/env node
/**
 * Human-quality fixes for hu locales (glossary, MT errors, code artifacts).
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const huDir = join(root, "public", "locales", "hu");
const enDir = join(root, "public", "locales", "en");
const cachePath = join(dirname(fileURLToPath(import.meta.url)), ".hu-translate-cache.json");

/** file|dot.path → Hungarian value */
const PATH_FIXES = {
  "manage.json|pages.onboarding.branding": "Arculat",
  "manage.json|pages.financials.activePacks": "Aktív bérletek",
  "manage.json|pages.campaigns.partnerYogaWorkshopPromotionWithEarlyBirdDiscoun":
    "Partner jóga workshop – korai foglalói kedvezmény",
  "manage.json|pages.campaigns.s24HourFlashSaleOn10ClassPacks":
    "24 órás villámakció 10 órás csomagokra",
  "manage.json|pages.events.manageWorkshopsTrainingsRetreatsSeriesAndSpecial":
    "Műhelyek, tréningek, elvonulások, sorozatok és különleges események kezelése",
  "manage.json|pages.events.virtualMeditationRetreat": "Virtuális meditációs elvonulás",
  "manage.json|pages.events.retreatMultiDayImmersive": "Elvonulás (többnapos, elmélyült)",
  "manage.json|pages.landingPages.yourBestPerformingPageNewStudentSpecialCould":
    "A legjobban teljesítő oldalad („New Student Special”) magasabbra rangsorolhatna egy olyan címmel, mint az „Első jóga óra ingyen | <stúdió neve>”, a jelenlegi általános cím helyett.",
  "manage.json|pages.landingPages.seoOptimizedPagesThatHelpNewStudentsDiscover":
    "SEO-optimalizált oldalak, amelyek segítenek az új tagoknak felfedezni a stúdiódat",
  "manage.json|pages.liveOfferings.offTakesItOffTheScheduleFutureClasses":
    "Kikapcsolva: a jövőbeli, még le nem foglalt órákat lemondjuk. A már lefoglalt órák továbbra is megmaradnak.",
  "manage.json|pages.liveSchedule.timeRange": "{{start}} – {{end}}",
  "manage.json|pages.liveSchedule.endsAt": "Vége: {{time}} ({{minutes}} perc)",
  "manage.json|pages.liveSchedule.editClassTime": "Óra időpontjának szerkesztése",
  "manage.json|pages.liveSchedule.fieldClass": "Óra",
  "manage.json|pages.liveSchedule.fallbackOfferingName": "Óra",
  "manage.json|pages.manageSettings.allowStudentsToLeaveReviewsForClassesAnd":
    "A tagok értékelhetik az órákat és a tanárokat. Csak az értékelhet, aki részt vett legalább egy órán.",
  "manage.json|pages.memberDetail.class": "Óra",
  "manage.json|pages.notificationSettings.rotatePlatforms": "Platformok felváltása",
  "manage.json|pages.notificationSettings.s1Class": "1 óra",
  "manage.json|pages.notificationSettings.s3Classes": "3 óra",
  "manage.json|pages.notificationSettings.s5Classes": "5 óra",
  "manage.json|pages.notificationSettings.s10Classes": "10 óra",
  "manage.json|pages.onboarding.selectAClass": "Óra kiválasztása",
  "manage.json|pages.promoCodes.onlyStudentsWhoHavenTBookedBefore":
    "Csak olyan tagok, akik korábban még nem foglaltak.",
  "manage.json|pages.scheduleManage.classCancelled": "Óra lemondva",
  "manage.json|pages.scheduleManage.classAdded": "Óra hozzáadva",
  "manage.json|pages.teachers.classesMo": "óra/hó",
  "manage.json|pages.teachers.avgStudentsClass": "Átl. tag / óra",
  "manage.json|pages.memberAnalytics.referralStudentsRetainSignificantlyBetterThanPro":
    "Az ajánlással érkező tagok jóval jobban maradnak, mint a promóciós vagy alkalmi vásárlások.",
  "manage.json|pages.reports.avgStudents": "Átl. tagok",
  "manage.json|pages.reports.dropInRevenue": "Alkalmi (drop-in) bevétel",
  "manage.json|pages.reports.topClassesByAttendance": "Legnépszerűbb órák részvétel szerint",
  "manage.json|pages.reports.payrollSummary": "Bérlista összesítő",
  "manage.json|pages.products.cleanMatRentalForDropInStudents":
    "Tiszta szőnyegbérlés alkalmi (drop-in) tagoknak",
  "manage.json|pages.promoCodes.searchPromoCodes": "Promóciós kódok keresése…",
  "manage.json|pages.promoCodes.createPromoCode": "Promóciós kód létrehozása",
  "manage.json|pages.promoCodes.promoCodeCreated": "Promóciós kód létrehozva",
  "manage.json|pages.campaigns.announcingTheNewHotPilatesClassStartingNext":
    "Az új Hot Pilates óra bejelentése a jövő hónapban",
  "manage.json|pages.campaigns.automatedReminder24HoursBeforeBookedClass":
    "Automatikus emlékeztető 24 órával a lefoglalt óra előtt",
  "schedule.json|pages.browse.inversionsWorkshopHeadstandHandstand":
    "Inverziós workshop: fejállás és kézenállás",
  "schedule.json|pages.browse.s7DayYogaAndSurfRetreat": "7 napos jóga- és szörftábor",
  "schedule.json|pages.browse.browseClassesWorkshopsAppointmentsAndRetreatsAcr":
    "Órák, műhelyek, időpontok és elvonulások böngészése az összes stúdióban",
  "schedule.json|pages.browse.deepHipOpeningOnDemand": "Mély csípőnyitás (igény szerinti)",
  "schedule.json|pages.browse.noClassesMatchYourFiltersTryAdjustingYour":
    "Nincs a szűrőknek megfelelő óra. Próbáld módosítani a keresési feltételeket.",
  "schedule.json|pages.browse.includeOnDemandClasses": "Igény szerinti órák is",
  "common.json|pages.instructorDetail.classSelected": "Óra kiválasztva",
  "common.json|pages.onDemand.selectAMembershipOrPassToAccessThis":
    "Válassz tagságot vagy bérletet az óra eléréséhez.",
  "common.json|pages.onDemand.s1Class": "1 óra",
  "common.json|pages.onDemand.singleClass": "Egyetlen óra",
  "common.json|pages.staff.staffCheckin.searchqueryNoMembersMatchYourSearchNoMembers":
    "Egyetlen tag sem felel meg a keresésnek.",
  "common.json|demo.pages.staff_checkin.description":
    "Jelentkeztess tagokat a mai órákra. Keresés név szerint, névsor megtekintése, jelenlét követése.",
  "common.json|demo.pages.studios.techNote":
    "Stúdiók és helyszínek táblái RLS-sel. Minden helyszínhez termek tartoznak.",
  "common.json|seo.defaultDescription":
    "Stúdiószoftver jóga-, pilates- és mozgásstúdióknak: menetrend, óracsomagok, tagság, online foglalás és bejelentkezés.",
  "common.json|tour.configs.owner.steps.1.body":
    "Hozd létre és kezeld az órarendedet ismétlődő szabályokkal, egyszeri módosításokkal és helyettesítésekkel. Minden óra valós időben mutatja a beiratkozást, a kapacitást és a várólista állapotát.",
  "booking.json|pages.expressBooking.loadingClassDetails": "Az óra részleteinek betöltése",
  "booking.json|pages.expressBooking.signInOrCreateAnAccountToBook":
    "Jelentkezz be vagy hozz létre fiókot az óra lefoglalásához. A foglalásaidat összegyűjtjük.",
};

function getPath(obj, path) {
  return path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
}

function setPath(obj, path, value) {
  const parts = path.split(".");
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (cur[parts[i]] == null) cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts.at(-1)] = value;
}

const ARTIFACT =
  /^(?:row\.|member\.bookings|classItem\.|booking\.teacher|classific\.|selectedClass\.|selectedclass|selectedOpportunity|def\.|post\.|ct\.|cls\.|c\.pilot|c\.openSource|entry\.|f\.|m\.|o\.|r\.|s\.|g\.|opp\.|op\.|req\.|tag\.|type\.|statusLabel|currentPeriod\.|formatTime|formatDay|formatMinutes|spotsLabel|selectClass\.|eventTeacher\.|instructorData\.|teacherProfile\.|loc\.|friend\.|item\.|doc\.|page\.|section\.|period\.|teacher\.profile|^TAG \[|^i \+ 1$|^[a-z]+\.[a-zA-Z[\]0-9.]+$)/i;

function isArtifactEn(en) {
  if (typeof en !== "string") return false;
  const t = en.trim();
  if (ARTIFACT.test(t)) return true;
  if (/searchQuery \?/.test(t)) return true;
  if (/^[a-z]+\.[a-z]/i.test(t) && t.length < 80 && !/\s{2,}/.test(t)) return true;
  return false;
}

function patchString(s) {
  if (typeof s !== "string") return s;
  let t = s;
  t = t.replace(/\bvisszavonulás/gi, (m) => (m[0] === "V" ? "Elvonulás" : "elvonulás"));
  t = t.replace(/\bvisszavonul\b/gi, (m) => (m[0] === "V" ? "Elvonul" : "elvonul"));
  t = t.replace(/\bAvg\b/g, "Átl.");
  t = t.replace(/\bÓrá\b/g, "Óra");
  t = t.replace(/\bórá\b(?![\w/])/g, "óra");
  t = t.replace(/SEO-\s+optimalizált/g, "SEO-optimalizált");
  return t;
}

function deepPatch(obj) {
  if (typeof obj === "string") return patchString(obj);
  if (Array.isArray(obj)) return obj.map(deepPatch);
  if (obj && typeof obj === "object") {
    const out = {};
    for (const k of Object.keys(obj)) out[k] = deepPatch(obj[k]);
    return out;
  }
  return obj;
}

function isArtifactHu(hu) {
  if (typeof hu !== "string") return false;
  const t = hu.trim();
  if (/^macska\.szám$/i.test(t)) return true;
  if (/kiválasztott[A-Z]/i.test(t)) return true;
  if (/^[a-záéíóöőúüű]+(\.[a-zA-Záéíóöőúüű_[\]0-9]+)+$/i.test(t)) return true;
  return false;
}

function walkSync(en, hu) {
  if (typeof en === "string" && typeof hu === "string") {
    if (isArtifactEn(en) || isArtifactHu(hu)) return en;
    return hu;
  }
  if (en && hu && typeof en === "object" && typeof hu === "object" && !Array.isArray(en)) {
    const out = {};
    for (const key of Object.keys(en)) {
      if (key in hu) out[key] = walkSync(en[key], hu[key]);
    }
    return out;
  }
  return hu;
}

const cache = JSON.parse(readFileSync(cachePath, "utf8"));
let pathApplied = 0;

for (const [key, value] of Object.entries(PATH_FIXES)) {
  const [file, path] = key.split("|");
  const huPath = join(huDir, file);
  const hu = JSON.parse(readFileSync(huPath, "utf8"));
  if (getPath(hu, path) === undefined) {
    console.warn("Missing path", key);
    continue;
  }
  setPath(hu, path, value);
  writeFileSync(huPath, `${JSON.stringify(hu, null, 2)}\n`);
  pathApplied++;
  const en = JSON.parse(readFileSync(join(enDir, file), "utf8"));
  const enVal = getPath(en, path);
  if (typeof enVal === "string") cache[enVal] = value;
}

for (const f of readdirSync(enDir).filter((x) => x.endsWith(".json"))) {
  const en = JSON.parse(readFileSync(join(enDir, f), "utf8"));
  const huPath = join(huDir, f);
  let hu = JSON.parse(readFileSync(huPath, "utf8"));
  hu = walkSync(en, hu);
  hu = deepPatch(hu);
  for (const [key, value] of Object.entries(PATH_FIXES)) {
    const [file, path] = key.split("|");
    if (file !== f) continue;
    setPath(hu, path, value);
  }
  writeFileSync(huPath, `${JSON.stringify(hu, null, 2)}\n`);
}

// Refresh cache entries for global replacements on known EN sources
for (const [en, hu] of Object.entries(cache)) {
  if (typeof en === "string" && typeof hu === "string") {
    const next = patchString(hu);
    if (next !== hu) cache[en] = next;
  }
}

writeFileSync(cachePath, `${JSON.stringify(cache, null, 2)}\n`);
console.log(`Applied ${pathApplied} path fixes + artifact sync + string patches.`);