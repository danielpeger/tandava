/**
 * Hungarian UI copy for the hosted studio-owner pages. English in pages.ts
 * stays the source for prerendered HTML, llms.txt and marketing tests.
 */
import { STUDIO_APP, STUDIO_APP_LIVE } from "../../config/studioApp";
import { SUPPORT_EMAIL } from "./schema";
import {
  COMPETITOR_PRICES_CHECKED,
  type MarketingPage,
  homeContent,
  landingPageFor,
} from "./pages";

const betaLine = "Béta árazás: 29 dollár havonta helyszínenként, a befizetéseidből nem vonunk le jutalékot. A Stripe kártyadíja az egyetlen további költség.";
const betaContact = `Hónapról hónapra, kilépési díj nélkül. Ez az ár addig érvényes, amíg az első stúdiókat bevezetjük. Írj a ${SUPPORT_EMAIL} címre a kezdéshez.`;

export const WEB_FEATURES_HU = [
  "Heti órarend, oktatók és személyzet",
  "Alkalmi órák, bérletek és tagságok, kártyás fizetéssel a Stripe-on keresztül",
  "Online foglalás, várólisták, és óralemondás visszatérítéssel",
  "Megosztható foglalási oldal, és a saját oldaladra beágyazható órarend",
  "Bejelentkeztetés az óra névsorából",
  "Tagok importálása táblázatból (CSV)",
  "Követő e-mailek új tanulóknak, és hogy honnan jönnek a foglalásaid",
];

export const STUDIO_APP_FEATURES_HU = [
  "Olvasd be a tag bejelentkezési kódját a kamerával. Egy zöld kártya és egy rövid rezgés igazolja.",
  "Jelentkeztess a névsorból, ha valakinél nincs nála a kód.",
  "Lásd a mai órákat, és a következő két hét tanítását.",
  "Mozgass egy heti órát, vagy változtass árat laptop nélkül.",
  "Oszd meg a foglalási linkedet a telefon megosztó menüjéből.",
];

export const COMING_LINE_HU =
  "Következik: tagprofilok, bevételi jelentések, workshopok és események, recepciós kioszk.";

function appPhrase(live: boolean) {
  return live ? "iPhone-on és Androidon" : "iPhone-on";
}

function statusPhrase(live: boolean) {
  return live ? "elérhető az App Store-ban és a Google Playen" : "hamarosan az App Store-ban";
}

export function homeContentHu(live: boolean = STUDIO_APP_LIVE) {
  const en = homeContent(live);
  return {
    ...en,
    title: "Stúdiószoftver jóga- és pilatesstúdióknak",
    description: live
      ? "Állítsd be a jóga-, pilates- vagy barre stúdiódat a weben: órarend, bérletek, tagság és foglalás. A személyzet a Tandava Studio appal jelentkeztet."
      : "Állítsd be a jóga-, pilates- vagy barre stúdiódat a weben: órarend, bérletek, tagság és foglalás. Az iPhone-os bejelentkeztető app hamarosan jön.",
    eyebrow: "Jóga-, pilates- és mozgásstúdióknak",
    h1: "Állítsd be a stúdiódat a weben. Jelentkeztess a telefonodról.",
    intro: `A Tandava viszi az órarendet, a bérleteket, a tagságot és az online foglalást. Itt, a böngészőben állítod be. A recepció és az oktatók a ${STUDIO_APP.name} appal, ${appPhrase(live)}, jelentkeztetik a tagokat az ajtóban. Az app ${statusPhrase(live)}.`,
    finePrint: `A beállításhoz nem kell kártya. ${betaLine} ${betaContact}`,
    steps: [
      {
        title: "Hozd létre a stúdiódat a weben",
        body: "Regisztrálj az e-mail címeddel, majd add meg a neved, a helyszínt, az oktatókat és az óratípusokat. A beállító varázsló menet közben ment, így később folytathatod.",
      },
      {
        title: "Tedd közzé az órarendet",
        body: "Kapsz egy megosztható foglalási oldalt, és egy órarendet, amit a saját weboldaladra ágyazhatsz. A tanulók kártyával fizetnek foglaláskor. A banki adatokat egyszer adod meg, a fizetési partnerünk, a Stripe rövid űrlapján.",
      },
      {
        title: "Hívd meg a csapatodat",
        body: `A beállítás közben e-mailben add hozzá az oktatókat és a recepciót. Ezzel az e-maillel lépnek be a ${STUDIO_APP.name} appba, és az ajtóban jelentkeztetnek.`,
      },
    ],
    webCard: {
      heading: "A weben, a tulajdonosnak",
      body: "A stúdió működtetése itt él. Itt jön létre a stúdió is: az appban nincs regisztráció.",
    },
    appCard: {
      heading: "Az appban, az ajtónál",
      body: `A ${STUDIO_APP.name}${live ? " iPhone-ra és Androidra" : " iPhone-ra"} a tulajdonosoknak, a recepciónak és az oktatóknak szól. A személyzet azzal a fiókkal lép be, amire a stúdió meghívta.`,
    },
    pilot: {
      heading: "Néhány stúdióval kezdünk",
      body: `A Tandava új. Az első stúdiókat Austinban vezetjük be, és minden tulajdonossal közvetlenül dolgozunk, így ha valami még nyers, azzal beszélsz, aki meg tudja javítani. ${betaLine} ${betaContact}`,
    },
    openSource: {
      heading: "Nyílt forráskód, ha valaha kell",
      body: "A Tandava kódja nyilvános, AGPL-3.0 licenc alatt. Ehhez nem kell értened a használathoz: a hosztolt változat ugyanaz a kód, amit helyetted futtatunk. Azt viszont elolvashatod, hogyan tároljuk az adataidat. Ha van fejlesztőd, és inkább a saját példányodat futtatnád, itt kezdd.",
      linkLabel: "Saját szerver és a kód",
    },
    guides: [
      { to: "/studio-app", label: `${STUDIO_APP.name}, a bejelentkeztető app` },
      { to: "/yoga-studio-software", label: "Jógastúdió-szoftver kis stúdióknak" },
      { to: "/class-booking-software", label: "Online órafoglalás" },
      { to: "/tools/studio-calculator", label: "Ingyenes stúdió-nyereségesség számológép" },
    ],
  };
}

export function landingPagesHu(live: boolean = STUDIO_APP_LIVE): MarketingPage[] {
  const status = statusPhrase(live);
  return [
    {
      route: "/studio-app",
      isAppPage: true,
      title: "Tandava Studio: bejelentkeztető app jógastúdióknak",
      description: live
        ? "Jelentkeztess az ajtóban a telefon kamerájával, a névsorból, és vezesd a mai órákat. Ingyenes a Tandavát használó stúdióknak."
        : "Jelentkeztess az ajtóban az iPhone kamerájával, a névsorból, és vezesd a mai órákat. Hamarosan az App Store-ban.",
      eyebrow: `${STUDIO_APP.name} ${live ? "iPhone-ra és Androidra" : "iPhone-ra"}`,
      h1: "Jelentkeztess a tagokat az ajtóban a telefonoddal.",
      intro: [
        `A ${STUDIO_APP.name} a Tandaván futó stúdiók személyzeti appja. Irányítsd a kamerát a tag bejelentkezési kódjára, és már bent is van. Nincs kód? Koppints a nevére a névsorban.`,
        live ? `Ingyenes, és ${status}.` : `Ingyenes, iPhone-ra készült, és ${status}.`,
      ],
      sections: [
        { heading: "Mit tud", bullets: STUDIO_APP_FEATURES_HU },
        {
          heading: "Hogyan jut el a csapatodhoz",
          steps: [
            { title: "Állítsd be a stúdiódat a weben", body: "A stúdiók a tandavastudio.com oldalon jönnek létre, nem az appban." },
            { title: "Hívd meg a csapatot e-mailben", body: "Az oktatók és a recepció e-mailes meghívót kapnak a stúdióhoz." },
            { title: "Telepítik az appot, és belépnek", body: "Ugyanaz az e-mail, ugyanaz a jelszó. A tulajdonosok is ezt használják." },
          ],
        },
        {
          heading: "Hol kapják meg a tagok a kódjukat",
          paragraphs: [
            `${live ? "A tagok" : "Amikor az app megjelenik, a tagok"} a weben megnyitják a Saját órarendet, és a lefoglalt óránál a Bejelentkezési kódra koppintanak. A bejelentkezés 60 perccel az óra előtt nyílik. Ugyanazt a kódot kétszer beolvasni semmit nem változtat, így egy forgalmas ajtónál a dupla olvasás ártalmatlan.`,
          ],
        },
        {
          heading: "A kamerád, a telefonod",
          paragraphs: [
            "A kamera csak a kód beolvasására szolgál, a telefonon. Fotót vagy videót nem tárolunk és nem küldünk. Az app sávot mutat, ha nincs kapcsolat, mert a bejelentkezés mentéséhez hálózat kell.",
          ],
        },
      ],
      faq: [
        {
          q: "Létrehozhatom a stúdiómat az appban?",
          a: "Nem. A stúdiót a weben hozod létre, aztán e-mailben meghívod a csapatot. Az app a belépésre és az ajtó működtetésére való.",
        },
        {
          q: "Van Androidos változat?",
          a: `Igen. A ${STUDIO_APP.name} elérhető a Google Playen${live ? " és az App Store-ban" : `, az iPhone-os változat pedig ${status}`}. Bármely más eszközön a személyzet a böngészőben, a névsorból is be tud jelentkeztetni.`,
        },
        {
          q: "Kell a tagoknak az app?",
          a: live
            ? "Nem. A tagok a weben, a telefon böngészőjében foglalnak, és ott kapják a bejelentkezési kódot. Az app a személyzeté."
            : "Nem. A tagok a weben, a telefon böngészőjében foglalnak, és az app megjelenésekor ott lesz a bejelentkezési kódjuk is. Az app a személyzeté.",
        },
        {
          q: "Mennyibe kerül?",
          a: "Az app ingyenes. A stúdió Tandava-fiókjával működik.",
        },
      ],
      related: [
        { to: "/", label: "Állítsd be a stúdiódat a weben" },
        { to: "/yoga-studio-software", label: "Jógastúdió-szoftver kis stúdióknak" },
        { to: "/class-booking-software", label: "Online órafoglalás" },
      ],
      ogImage: "/og-studio-app.png",
    },
    {
      route: "/yoga-studio-software",
      title: "Jógastúdió-szoftver kis, független stúdióknak",
      description:
        "Órarend, bérletek, tagság, online foglalás és bejelentkeztetés kis jógastúdióknak. A weben állítod be; a személyzet a telefonján jelentkeztet.",
      eyebrow: "Jógastúdió-szoftver",
      h1: "Jógastúdió-szoftver kis, független stúdióknak",
      intro: [
        "A Tandava egy-két termű stúdiónak készült, néhány oktatóval, és egy tulajdonossal, aki a korai órát is tartja. A napi óraszervezést lefedi, a többit kihagyja.",
      ],
      sections: [
        { heading: "Mit fed le", bullets: WEB_FEATURES_HU },
        { heading: "Az útiterven", paragraphs: [COMING_LINE_HU] },
        {
          heading: "Az órák köré épül",
          paragraphs: [
            "Egy órának van terme, oktatója, kapacitása és várólistája. A Tandava ezeket közvetlenül modellezi, így az alkalmi óra, a bérlet és a tagság ugyanabba az órába ugyanúgy foglal, és a jelenléti számaitok mindenhol ugyanazt jelentik.",
          ],
        },
        {
          heading: "Az ajtót a telefonodról viszed",
          paragraphs: [
            `A ${STUDIO_APP.name}, a tulajdonosok, a recepció és az oktatók appja, beolvassa a tagok bejelentkezési kódját, és a névsorból is bejelentkeztet. ${live ? "Elérhető" : "Hamarosan jön"}. ${live ? "Bármely más eszközön" : "Addig"} a bejelentkeztetés a böngészőben, a névsorból megy.`,
          ],
        },
        {
          heading: "Mennyibe kerül",
          paragraphs: [
            `${betaLine} ${betaContact}`,
            "A kód nyílt forráskódú, AGPL-3.0 alatt, így egy fejlesztővel rendelkező stúdió a saját példányát is futtathatja, és csak a tárhelyet fizeti.",
          ],
        },
      ],
      faq: [
        {
          q: "Pilates- és barre stúdióknak is működik?",
          a: "Igen, mindenre, ami órarend szerinti óra oktatóval és kapacitással: jóga, mat pilates, barre, meditáció, tánc.",
        },
        {
          q: "Le kell tölteniük a tanulóimnak egy appot?",
          a: "Nem. A foglalási oldaladon, a telefon böngészőjében foglalnak. Ha bekapcsolod az azonnali foglalást, egy első látogató névvel és e-maillel is foglalhat alkalmi órát.",
        },
        {
          q: "Megtarthatom a saját weboldalamat?",
          a: "Igen. Ágyazd be a Tandava órarendet, vagy linkeld a foglalási oldaladat.",
        },
        {
          q: "Ki készíti?",
          a: "A Purafield Studio, egy kis cég Austinban, Texasban. Írj a hello@purafieldstudio.com címre, és egy ember válaszol.",
        },
      ],
      related: [
        { to: "/", label: "Állítsd be a stúdiódat" },
        { to: "/studio-app", label: `${STUDIO_APP.name}, a bejelentkeztető app` },
        { to: "/class-booking-software", label: "Online órafoglalás" },
        { to: "/tools/studio-calculator", label: "Ingyenes stúdió-nyereségesség számológép" },
        { to: "/open-source", label: "Nyílt forráskódú stúdiószoftver" },
      ],
      ogImage: "/og-image.png",
    },
    {
      route: "/class-booking-software",
      title: "Órafoglaló szoftver kis stúdióknak",
      description:
        "Foglalási oldal, amit a tanulók telefonon használnak, várólisták, bérletek és tagság, és a saját oldaladra beágyazható órarend. Jóga-, pilates- és barre stúdióknak.",
      eyebrow: "Online órafoglalás",
      h1: "Online órafoglalás kis stúdióknak",
      intro: [
        "A tanulók egy perc alatt szeretnének órát választani és fizetni, a telefonjukon. A Tandava ad a stúdiónak egy ilyen foglalási oldalt, és egy órarendet, amit a saját weboldaladra tehetsz.",
      ],
      sections: [
        {
          heading: "Mit látnak a tanulók",
          bullets: [
            "Az órarendedet, a stúdió időzónájában",
            "Órafoglalás és kártyás fizetés a következő képernyőn",
            "Azonnali foglalás első látogatóknak: név és e-mail, fiók nélkül, ha bekapcsolod",
            "Várólista, ha az óra megtelt",
            "Az óra hozzáadása a naptárukhoz",
          ],
        },
        {
          heading: "Mit állítasz be",
          bullets: [
            "Alkalmi árak, bérletek és tagságok",
            "Kapacitás minden órához",
            "Él-e a foglalási oldalad",
            "Szerepelnek-e az óráid a Tandava Felfedezésben, ahol a tanulók órát keresnek",
          ],
        },
        {
          heading: "A saját weboldaladon",
          paragraphs: [
            "Másold ki a beállításokból az egy beágyazó kódot, és az élő órarended megjelenik az oldaladon, bármelyik oldalkészítőn, ahová egyéni kódot lehet illeszteni. Vagy csak linkeld a foglalási oldaladat.",
          ],
        },
        {
          heading: "Az ajtónál",
          paragraphs: [
            live
              ? `Minden foglaláshoz jár egy bejelentkezési kód. A személyzet a ${STUDIO_APP.name} appal, ${appPhrase(live)}, beolvassa, vagy a névsorból jelentkeztet.`
              : `Ma a személyzet a névsorból jelentkeztet. A ${STUDIO_APP.name} iPhone-os appal, amely ${status}, minden foglalás kap egy bejelentkezési kódot is, amit az ajtóban beolvasnak.`,
          ],
        },
      ],
      faq: [
        {
          q: "Kell fiók a tanulóknak a foglaláshoz?",
          a: "Egy alkalmi órához nem, ha az azonnali foglalás be van kapcsolva. A bérlethez és a tagsághoz kell fiók, mert később újra számláznak.",
        },
        {
          q: "Hogyan kapom meg a pénzt?",
          a: "A tanulók a Stripe-on keresztül kártyával fizetnek. A banki adatokat egyszer adod meg, és a kifizetés a számládra megy. Amíg az első stúdiókat bevezetjük, a fizetést veled együtt kapcsoljuk be, amikor a béta árazáson elindulsz.",
        },
        {
          q: "Melyik időzónát látják a tanulók?",
          a: "A stúdióét, szavakkal kiírva. Ha a tanuló telefonja más zónában van, a saját helyi idejét is látja.",
        },
      ],
      related: [
        { to: "/", label: "Állítsd be a stúdiódat" },
        { to: "/yoga-studio-software", label: "Jógastúdió-szoftver kis stúdióknak" },
        { to: "/studio-app", label: `${STUDIO_APP.name}, a bejelentkeztető app` },
      ],
      ogImage: "/og-image.png",
    },
    mindbodyAlternativesHu(),
  ];
}

function mindbodyAlternativesHu(): MarketingPage {
  const checked = "2026. december 18.";
  return {
    route: "/mindbody-alternatives",
    title: "Mindbody-alternatívák kis jógastúdióknak",
    description:
      "Elhagynád a Mindbodyt? Hasonlítsd össze a maradást, az Arketát, a Wallát vagy a Momence-t, vagy a Tandavát havi 29 dollárért helyszínenként. Az árakat 2026. december 18-án ellenőriztük.",
    eyebrow: "Váltás a Mindbodyról",
    h1: "Mindbody-alternatívák kis jógastúdióknak",
    intro: [
      `A Mindbodyt elhagyó kis jógastúdiók általában alacsonyabb havi díjat, a kártyás fizetésből levont jutalék nélküli rendszert, és a saját ügyféllistájukat akarják. ${checked} állapot szerint a Mindbody belépő csomagja havi 79 dollártól indul helyszínenként, és a Mindbody Payments tranzakciónként 0,10–0,30 dollárt tesz a kártyadíjra. A Tandava hosztolt bétája havi 29 dollár helyszínenként, nem von le jutalékot, és ma már be tudja olvasni a Mindbody ügyféllistáját egy CSV exportból.`,
    ],
    sections: [
      {
        heading: "A lehetőségeid, és kinek melyik való",
        bullets: [
          "Maradj a Mindbodyn, ha az új vendégek a Mindbody appon keresztül találnak rád. A fogyasztói piactere olyan embereket küld, akik még nem hallottak a stúdiódról, és a Tandavának ma nincs ilyesmije.",
          "Válts egy bejáratott platformra, például Arketára, Wallára, Momence-re vagy Mariana Tekre, ha érett terméket és hosszabb funkciólistát szeretnél. A mintánkban szereplő stúdiók ide mentek, amikor elhagyták a Mindbodyt.",
          "Válassz olcsóbb eszközt közzétett havi árral, például Punchpasst, ha az ár a legfontosabb, és értékesítési hívás előtt látni akarod.",
          "Próbáld ki a Tandavát, ha egy-két termet viszel, és órarend, bérlet, tagság, online foglalás, kártyás fizetés és bejelentkeztetés kell, havi 29 dollárért helyszínenként, a befizetéseidből levont jutalék nélkül.",
        ],
      },
      {
        heading: `Mennyibe kerülnek a lehetőségek, ${checked} állapot szerint`,
        paragraphs: [
          "Az alábbi számokat a szolgáltatók saját árazási oldaláról olvastuk le. Az árak változnak, ezért döntés előtt nézd meg a linkelt oldalt. Ahol a szolgáltató nem közöl számot, azt mondjuk, és nem ismétlünk értékelő oldalakról vett adatot.",
        ],
        bullets: [
          "Mindbody: a Starter havi 79 dollártól helyszínenként. Az Accelerate és az Ultimate árát értékesítési hívásban mondják meg. A Mindbody Payments tranzakciónként 0,10–0,30 dollárt tesz egy olyan díjra, amit az oldal nem sorol fel. Egy új vendég első vásárlása a Mindbody appon keresztül 20%, legfeljebb 30 dollár. Az adatok kivitele: az oldal szerint díj merülhet fel.",
          "Arketa: a Lite havi 59 dollár, a kártyadíj 5,9%-tól plusz 30 cent. A Core és a The Bundle árát demóban mondják meg, a kártyadíj 2,9%-tól plusz 30 cent.",
          "Walla: a Core havi 299 dollártól helyszínenként, egyéves minimum szerződéssel. A Pro 499 dollártól, a Scale 749 dollártól indul.",
          "Momence: nincs nyilvános ár. Az árazási oldal egyedi csomagot kér.",
          "Punchpass: a csomagok havi 59 dollártól, hónapról hónapra, extra feldolgozási díj nélkül.",
          "Tandava: a béta alatt havi 29 dollár helyszínenként, hónapról hónapra. Nincs platformjutalék. A kártyás fizetés a saját Stripe-fiókodon megy, így a Stripe saját díja az egyetlen további költség. Tájékoztatásul: a Stripe szokásos amerikai online kártyadíja 2,9% plusz 30 cent.",
        ],
        links: [
          { href: "https://www.mindbodyonline.com/business/pricing", label: "Mindbody árazás" },
          { href: "https://www.arketa.com/pricing", label: "Arketa árazás" },
          { href: "https://www.hellowalla.com/us/pricing", label: "Walla árazás" },
          { href: "https://momence.com/pricing", label: "Momence árazás" },
          { href: "https://punchpass.com/llms.txt", label: "Punchpass csomagok" },
          { href: "https://stripe.com/pricing", label: "Stripe árazás" },
        ],
      },
      {
        heading: "Hová mentek a Mindbodyt elhagyó stúdiók",
        paragraphs: [
          "2026 júniusában 301 független stúdió élő foglalási linkjét ellenőriztük. 12 dokumentált platformváltást találtunk. Kilenc hagyta el a Mindbodyt, három a WellnessLivinget. Egyik sem a Mindbody felé mozdult, és egyik sem a Tandavára.",
          "A 12 stúdió az Arketára (4), a Mariana Tekre (4), a Wallára (3) és a Momence-re (1) került. A tizenkettő alsó korlát, nem arány: csak azokat a váltásokat számolja, amelyek nyilvános nyomot hagytak.",
        ],
        links: [{ href: "/blog/studio-software-market-benchmark-2026", label: "A 301 stúdiós összevetés, minden váltással" }],
      },
      {
        heading: "Mi jön át ma a Tandavára",
        paragraphs: [
          "Az ügyféllistád. Exportáld a Mindbodyból CSV-ként, és importáld a Tandavába. Ugyanez az import olvassa a Momence, Walla, Arketa, WellnessLiving exportját, vagy bármilyen táblázatot.",
          "Még nem: jelenléti és tranzakciós előzmények, bérletegyenlegek, aktív tagságok a megújulási dátumokkal, marketinges hozzájárulások, és a tárolt kártyák. Ezek tervezettek, még nem élnek. Addig tervezd meg, hogyan viszed át azokat a tagokat, akiknek még van bérletegyenlegük vagy aktív tagságuk.",
          "A régi szolgáltató díjat kérhet az exportért, vagy értesítést a tárolt kártyák kiadásához. Kérdezd meg a Mindbodyt, mielőtt váltási dátumot tűzöl ki.",
        ],
      },
      {
        heading: "Mit tud a Mindbody, amit a Tandava nem",
        paragraphs: [
          "A Mindbody fogyasztói appja a közeli órát keresők elé teszi az óráidat. Egy stúdiónak, amely így tölti meg az órákat, a 20%-os első vásárlási díj, legfeljebb 30 dollár, megérheti. A Tandavának ma nincs ilyen piactere.",
        ],
      },
      {
        heading: "Mit fed le ma a Tandava",
        paragraphs: ["Ezek mindegyike működik a hosztolt terméken:"],
        bullets: WEB_FEATURES_HU,
      },
      {
        heading: "Mi jön még",
        paragraphs: [
          "A Tandava új. Az első stúdiókat Austinban vezetjük be, és minden tulajdonossal közvetlenül dolgozunk.",
          COMING_LINE_HU,
        ],
      },
      {
        heading: "Próbáld ki, mielőtt döntesz",
        paragraphs: [
          `Először nézz körül egy demó stúdióban. Ha készen állsz, állítsd be a stúdiódat a weben. ${betaLine} ${betaContact}`,
        ],
        links: [
          { href: "/demo", label: "Nézz körül egy demó stúdióban" },
          { href: "/yoga-studio-software", label: "Jógastúdió-szoftver kis stúdióknak" },
        ],
      },
    ],
    faq: [],
    related: [
      { to: "/blog/studio-software-pricing-and-what-the-cut-buys", label: "Mennyibe kerül a stúdiószoftver, és mit vesz a jutalék" },
      { to: "/blog/how-to-choose-studio-software", label: "Hogyan válassz stúdiószoftvert" },
      { to: "/blog/discovery-platforms-vs-your-own-funnel", label: "Felfedező platformok és a saját tölcséred" },
      { to: "/class-booking-software", label: "Online órafoglalás" },
    ],
    ogImage: "/og-image.png",
    updated: COMPETITOR_PRICES_CHECKED.iso,
  };
}

export function isHungarianUi(language: string | undefined) {
  return (language ?? "").toLowerCase().startsWith("hu");
}

export function homeContentForUi(language: string | undefined, live: boolean = STUDIO_APP_LIVE) {
  return isHungarianUi(language) ? homeContentHu(live) : homeContent(live);
}

export function landingPageForUi(route: string, language: string | undefined, live: boolean = STUDIO_APP_LIVE) {
  if (isHungarianUi(language)) return landingPagesHu(live).find((p) => p.route === route);
  return landingPageFor(route, live);
}
